"""Cut the timed words into short phrases, for the picture and for YouTube."""
import re

LIMIT = 44  # letters that fit on one row at the caption size in kit.js
SPLIT_BEFORE = {"and", "or", "for", "with", "to", "into", "in", "is"}


def _length(words):
    return len(" ".join(w["text"] for w in words))


def _halve(words):
    """Cut a long part near its middle, if possible before a small joining word."""
    if _length(words) <= LIMIT:
        return [words]
    middle = _length(words) / 2

    def cost(i):
        off = abs(_length(words[:i]) - middle)
        return off if words[i]["text"] in SPLIT_BEFORE else off + 12

    cut = min(range(1, len(words)), key=cost)
    return _halve(words[:cut]) + _halve(words[cut:])


def phrases(lines):
    """Break at commas and full stops, but keep short parts of a sentence together."""
    found = []
    for line in lines:
        part, sentence = [], []
        for word in line["words"]:
            part.append(word)
            if re.search(r"[.,?!]$", word["text"]):
                if sentence and _length(sentence + part) <= LIMIT:
                    sentence += part
                else:
                    found += _halve(sentence) if sentence else []
                    sentence = part
                part = []
                if word["text"][-1] in ".?!":
                    found += _halve(sentence)
                    sentence = []
        assert not part and not sentence, "a line must end with . ? or !"
    return found


def _stamp(s):
    return f"{int(s // 3600):02}:{int(s // 60 % 60):02}:{s % 60:06.3f}"


def write_vtt(parts, path):
    blocks = ["WEBVTT"]
    for i, words in enumerate(parts):
        end = words[-1]["end"] + 0.2
        if i + 1 < len(parts):
            end = min(end, parts[i + 1][0]["start"])
        text = " ".join(w["text"] for w in words)
        blocks.append(f"{_stamp(words[0]['start'])} --> {_stamp(end)}\n{text}")
    path.write_text("\n\n".join(blocks) + "\n")
