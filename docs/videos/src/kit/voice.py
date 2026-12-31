"""Turn a script into speech with Kokoro, a neural voice that runs on this Mac.

The model (Kokoro-82M) is downloaded once from Hugging Face into
~/.cache/huggingface. The text is never sent anywhere.

The voice engine also tells when each word starts and ends. The captions and
the animation both use those times.
"""
import json
import re
import subprocess
import warnings
from pathlib import Path

import numpy as np
import soundfile

RATE = 24000
LOUDNESS = -16  # LUFS, a common level for speech on the web
# The engine reports each word slightly early. Measured against the sound itself.
LATE = 0.05

# How to say words that the engine gets wrong. For a word as it is written:
#   say    its sounds, in the engine's alphabet
#          (A = "ay" in day, I = "eye", O = "oh", W = "ow", ʤ = j, ˈ = stress next)
#   words  other words to speak in its place
#   heard  its letters as they sound, for the timing check in check.py
SOUNDS = json.loads((Path(__file__).parent / "sounds.json").read_text())


def add_sounds(script):
    """A script can bring sounds of its own, in the same form."""
    SOUNDS.update(script.get("sounds", {}))


def _entry(word):
    return SOUNDS.get(word) or SOUNDS.get(word.lower()) or {}


def _spoken(word):
    core = word.strip(".,?!")
    return word.replace(core, _entry(core).get("words", core))


def heard(word):
    """The letters of a word as it sounds: 200 is TWO HUNDRED."""
    from num2words import num2words

    parts = []
    for part in _spoken(word).strip(".,?!").split():
        part = _entry(part).get("heard", part)
        part = re.sub(r"\d[\d,]*(\.\d+)?", lambda m: f" {num2words(m[0].replace(',', ''))} ", part)
        parts += re.sub(r"[^A-Z']", " ", part.upper()).split()
    return " ".join(parts)


def _speak(pipeline, passage, script):
    """Say one passage in one go. Return the sound and [word, start, end]."""
    words = [w for line in passage["lines"] for w in line["text"].split()]
    for word in words:
        assert not re.search(r"[:;()\"“”—–]", word), f"use only . , ? ! as marks: {word}"
    _, tokens = pipeline.g2p(" ".join(map(_spoken, words)))
    for token in tokens:
        token.phonemes = _entry(token.text).get("say", token.phonemes)
    results = list(pipeline.generate_from_tokens(
        tokens, voice=script["voice"], speed=script["speed"]))
    assert len(results) == 1, "passage too long: split it in script.json"

    # one written word can be several tokens: "layers" and ".", or "slash" and "shipment"
    left = list(results[0].tokens)
    timed = []
    for word in words:
        rest = _spoken(word)
        parts = []
        while rest:
            token = left.pop(0)
            assert rest.startswith(token.text), (word, token.text)
            rest = rest[len(token.text):].strip()
            if re.search(r"\w", token.text):
                parts.append(token)
        timed.append([word, parts[0].start_ts, parts[-1].end_ts])
    return results[0].audio.numpy(), timed


def _trim(sound, words):
    """Remove the silence around a passage, so only our own pauses are left."""
    loud = np.flatnonzero(np.abs(sound) > 0.004)
    a = max(0, loud[0] - int(0.03 * RATE))
    b = min(len(sound), loud[-1] + int(0.12 * RATE))
    sound = sound[a:b].copy()
    fade = int(0.02 * RATE)
    sound[:fade] *= np.linspace(0, 1, fade)
    sound[-fade:] *= np.linspace(1, 0, fade)
    shift = LATE - a / RATE
    return sound, [[w, s + shift, e + shift] for w, s, e in words]


def speak(script, work):
    """Write work/voice.wav. Return (lines with timed words, total seconds)."""
    warnings.filterwarnings("ignore")
    import torch
    from kokoro import KPipeline

    torch.manual_seed(0)  # the same script always gives the same sound

    pipeline = KPipeline(lang_code=script["voice"][0], repo_id="hexgrad/Kokoro-82M")
    guess, guessed = pipeline.g2p.fallback, {}

    def note(token):  # the engine calls this for a word that it does not know
        sound = guess(token)
        guessed[token.text] = sound[0]
        return sound

    pipeline.g2p.fallback = note
    add_sounds(script)
    pieces = [np.zeros(int(script["lead"] * RATE), np.float32)]
    lines = []
    for passage in script["passages"]:
        begin = sum(map(len, pieces)) / RATE
        sound, words = _trim(*_speak(pipeline, passage, script))
        for line in passage["lines"]:
            count = len(line["text"].split())
            mine, words = words[:count], words[count:]
            timed = [{"text": w, "start": begin + s, "end": begin + e} for w, s, e in mine]
            lines.append({"id": line["id"], "start": timed[0]["start"],
                          "end": timed[-1]["end"], "words": timed})
        pieces += [sound, np.zeros(int(passage["pause"] * RATE), np.float32)]
    for word, sound in guessed.items():
        if not _entry(word).get("say"):
            print(f"  guessed: {word} = {sound}")
    voice = np.concatenate(pieces)
    soundfile.write(work / "raw.wav", voice, RATE)
    _level(work / "raw.wav", work / "voice.wav")
    return lines, len(voice) / RATE


def _level(raw, out):
    """One fixed volume change for the whole voice, so the level never jumps."""
    report = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", raw, "-af", "ebur128=framelog=quiet",
         "-f", "null", "-"], capture_output=True, text=True, check=True).stderr
    now = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", report)[-1])
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
         f"volume={LOUDNESS - now:.2f}dB,aresample=48000,"
         "alimiter=limit=0.84:level=false:attack=2:release=40", out], check=True)
