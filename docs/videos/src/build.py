"""Build one explainer video.

    cd docs/videos/src
    ./run build.py NAME --draft          speak, inspect, and draw one contact sheet
    ./run build.py NAME --draft 12,40.5  draw only these seconds, larger
    ./run build.py NAME                  make the video

NAME is a folder in src, or a path to a folder. --out DIR writes the video to
another place. Needs macOS with ffmpeg and Google Chrome. Everything runs on
this computer.

A video folder has two files:
    script.json   what is said: passages, and the lines inside them
    scene.js      what is drawn: window.scene(t) returns SVG for second t
The result is NAME.mp4, NAME.jpg (first picture) and NAME.vtt (captions for
YouTube; in the video itself they are part of the picture).
"""
import argparse
import json
import time
from pathlib import Path

from kit import captions, render, shared, voice

parser = argparse.ArgumentParser()
parser.add_argument("name")
parser.add_argument("--draft", nargs="?", const="", metavar="SECONDS")
parser.add_argument("--out", type=Path, default=shared.OUT)
args = parser.parse_args()

started = time.time()
source = shared.folder(args.name)
script = json.loads((source / "script.json").read_text())
work = shared.work_folder(source)
work.mkdir(parents=True, exist_ok=True)

# The voice comes first. Its word times decide when things move.
# It is spoken again only when the words or the sounds have changed.
said = {k: script.get(k) for k in ("voice", "speed", "lead", "sounds")}
said["passages"] = [[p["pause"], [[line["id"], line["text"]] for line in p["lines"]]] for p in script["passages"]]
said["kit"] = [shared.fingerprint(shared.SRC / "kit" / f) for f in ("voice.py", "sounds.json")]
stored = work / "lines.json"
old = json.loads(stored.read_text()) if stored.exists() else {}
if old.get("said") != said:
    lines, total = voice.speak(script, work)
    old = {"said": said, "lines": lines, "total": total}
    stored.write_text(json.dumps(old))
lines, total = old["lines"], old["total"]
parts = captions.phrases(lines)
stage = render.Stage(source / "scene.js", lines, parts, total)

if args.draft:
    stage.sheet([float(s) for s in args.draft.split(",")], work / "stills.png", columns=2)
    print(f"look at {work}/stills.png")
elif args.draft == "":
    found = stage.inspect(script)
    problems = found["layout"] + found["named"]
    if found["still"][0] > render.STILL:
        problems.append("nothing moves for {:.1f} s, from {:.1f} s".format(*found["still"]))
    if found["marks"] < 3:
        problems.append('mark at least 3 named parts with "shows"')
    stage.sheet(render.moments(lines), work / "draft.png")
    print(f"{total:.1f} s long, {len(problems)} problems", *problems[:15], sep="\n  ")
    print(f"look at {work}/draft.png")
else:
    args.out.mkdir(parents=True, exist_ok=True)
    out = args.out / source.name
    render.video(stage, work, out.with_suffix(".mp4"))
    stage.still(script["poster_at"], out.with_suffix(".jpg"))
    captions.write_vtt(parts, out.with_suffix(".vtt"))
    print(f"{out}.mp4: {total:.1f} s long, built in {time.time() - started:.0f} s")
stage.close()
