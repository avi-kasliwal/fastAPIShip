"""Check a finished video. Prints one line for each check, and PASS or FAIL.

    ./run check.py NAME [--out DIR]     (the same values as for build.py)
"""
import argparse
import base64
import json
import re
import subprocess
import warnings
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

from kit import captions, render, shared, voice

warnings.filterwarnings("ignore")
parser = argparse.ArgumentParser()
parser.add_argument("name")
parser.add_argument("--out", type=Path, default=shared.OUT)
args = parser.parse_args()

source = shared.folder(args.name)
script = json.loads((source / "script.json").read_text())
work = shared.work_folder(source)
mp4 = args.out / f"{source.name}.mp4"
if not (work / "lines.json").exists() or not mp4.exists():
    raise SystemExit("run build.py first")
stored = json.loads((work / "lines.json").read_text())
lines, total = stored["lines"], stored["total"]
voice.add_sounds(script)


def ffmpeg(*options, **more):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *options], capture_output=True, check=True, **more)


def files():
    probe = json.loads(subprocess.run(
        ["ffprobe", "-v", "error", "-show_streams", "-of", "json", mp4],
        capture_output=True, text=True, check=True).stdout)["streams"]
    v, a = (next(s for s in probe if s["codec_type"] == kind) for kind in ("video", "audio"))
    size = mp4.stat().st_size / 1e6
    old = [f for f in ("script.json", "scene.js") if (source / f).stat().st_mtime > mp4.stat().st_mtime]
    good = (v["codec_name"], v["width"], v["height"], v["pix_fmt"], a["codec_name"]) == ("h264", 1920, 1080, "yuv420p", "aac")
    return [
        ("file", good and size < 25 and not old,
         f"{v['codec_name']} {v['width']}x{v['height']}, {a['codec_name']}, {size:.1f} MB" + (f", older than {old}: build again" if old else "")),
        ("length", abs(float(v["duration"]) - float(a["duration"])) < 0.05 and abs(float(v["duration"]) - total) < 0.05,
         f"picture {float(v['duration']):.2f} s, sound {float(a['duration']):.2f} s"),
    ]


def frames():
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "packet=pts_time",
                          "-of", "csv=p=0", mp4], capture_output=True, text=True, check=True).stdout
    gaps = np.diff(sorted(float(x.strip(",")) for x in out.split()))
    uneven = int((np.abs(gaps - 1 / render.FPS) > 0.0002).sum())
    return [("frame rate", uneven == 0, f"{1 / np.median(gaps):.0f} per second, {uneven} uneven")]


def loudness():
    report = ffmpeg("-i", mp4, "-af", "ebur128=peak=true:framelog=quiet", "-vn", "-f", "null", "-", text=True).stderr
    level = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", report)[-1])
    peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", report)[-1])
    return [("loudness", abs(level - voice.LOUDNESS) <= 1 and peak <= -0.8, f"{level} LUFS, highest peak {peak} dB")]


def timing():
    """A second model finds each word in the sound. It knows letters only."""
    import torch
    from torchaudio import functional, pipelines

    raw = ffmpeg("-i", mp4, "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-").stdout
    sound = torch.from_numpy(np.frombuffer(raw, np.float32).copy())[None]
    bundle = pipelines.WAV2VEC2_ASR_BASE_960H
    model, labels = bundle.get_model().eval(), bundle.get_labels()
    number = {c: i for i, c in enumerate(labels)}

    def listen(a, b):
        part = sound[:, max(0, int(a * 16000)):int(b * 16000)]
        with torch.inference_mode():
            return torch.log_softmax(model((part - part.mean()) / part.std())[0], -1), part.shape[1] / 16000

    late, odd = [], []
    for i, line in enumerate(lines):
        a = (line["start"] + lines[i - 1]["end"]) / 2 - 0.02 if i else 0
        b = (line["end"] + lines[i + 1]["start"]) / 2 + 0.1 if i + 1 < len(lines) else line["end"] + 0.15
        a = max(a, 0)
        chances, length = listen(a, b)
        words = [voice.heard(w["text"]).replace(" ", "|") for w in line["words"]]
        target = torch.tensor([[number[c] for c in "|".join(words)]])
        path, score = functional.forced_align(chances, target)
        spans, step, k = functional.merge_tokens(path[0], score[0].exp()), length / chances.shape[1], 0
        for w, letters in zip(line["words"], words):
            mine = spans[k:k + len(letters)]
            k += len(letters) + 1
            late.append((mine[0].start * step + a - w["start"], w))
            odd.append((float(np.mean([s.score for s in mine])), w))
    off = np.array([abs(x) for x, _ in late])
    worst = sorted(late, key=lambda x: -abs(x[0]))[:3]
    result = [("word timing", np.median(off) <= 0.05 and np.quantile(off, 0.95) <= 0.12 and off.max() <= 0.25,
               f"typical error {np.median(off):.3f} s, worst " + ", ".join(f"{w['text']} {x:+.2f}" for x, w in worst))]

    # special words, cut out and heard alone. Only you can judge this line
    special, found = {}, []
    for score, w in sorted(odd, key=lambda x: x[0])[:4]:
        special.setdefault(w["text"].strip(".,?!"), w)
    for w in (w for line in lines for w in line["words"]):
        core = w["text"].strip(".,?!")
        if voice._entry(core) or re.search(r"\d|[A-Z].*[A-Z]", core):
            special.setdefault(core, w)
    for core, w in special.items():
        best = listen(w["start"] - 0.04, w["end"] + 0.08)[0][0].argmax(-1)
        letters = "".join(labels[i] for i in torch.unique_consecutive(best))
        found.append(f"{core}={letters.replace('-', '').replace('|', ' ').strip()}")
    return result + [("heard alone", None, ", ".join(found))]


def pictures(stage):
    found = stage.inspect(script)
    still, since = found["still"]
    times = render.moments(lines)
    images = [base64.b64encode(ffmpeg("-ss", f"{t:.2f}", "-i", mp4, "-frames:v", "1", "-vf", "scale=960:-1",
                                      "-c:v", "mjpeg", "-q:v", "3", "-f", "image2pipe", "-").stdout).decode() for t in times]
    render.paper(stage.browser, times, [f'<img src="data:image/jpeg;base64,{i}">' for i in images], work / "sheet.png", 4)
    return [
        ("layout", not found["layout"], "\n    ".join(found["layout"][:12]) or "all text and shapes in place"),
        ("named parts", not found["named"] and found["marks"] >= 3,
         "\n    ".join(found["named"]) or f"{found['marks']} marked words" + ("" if found["marks"] >= 3 else ", mark at least 3 with \"shows\"")),
        ("movement", still <= render.STILL, f"longest time without movement {still:.1f} s, from {since:.1f} s"),
    ]


stage = render.Stage(source / "scene.js", lines, captions.phrases(lines), total)
with ThreadPoolExecutor() as pool:
    waiting = [pool.submit(f) for f in (files, frames, loudness, timing)]
    results = pictures(stage)
    stage.close()
    results = [r for w in waiting for r in w.result()] + results
for name, good, detail in results:
    print({True: "pass", False: "FAIL", None: "info"}[None if good is None else bool(good)], f"{name}: {detail}")
passed = all(good is None or good for _, good, _ in results)
(work / "passed").write_text(shared.fingerprint(mp4) if passed else "")
print("PASS" if passed else "FAIL", f"- look at {work}/sheet.png")
raise SystemExit(not passed)
