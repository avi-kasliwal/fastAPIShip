"""Put a finished video into the learning document.

    ./run place.py ID            ID is the id of the heading, for example request
    ./run place.py ID --folder DIR --out DIR --page FILE     for a test build

The video goes after the heading, and after the small line with file names if
there is one. Running it again replaces the figure. Nothing else changes.
"""
import argparse
import html
import json
import re
from pathlib import Path

from kit import shared

parser = argparse.ArgumentParser()
parser.add_argument("id")
parser.add_argument("--folder")
parser.add_argument("--out", type=Path, default=shared.OUT)
parser.add_argument("--page", type=Path, default=shared.PAGE)
args = parser.parse_args()

section = next((s for s in json.loads(shared.PROGRESS.read_text()) if s["id"] == args.id), None)
if not section:
    raise SystemExit(f"{args.id} is not in progress.json")
source = shared.folder(args.folder or section["video"])
name = source.name
length = round(shared.seconds(args.out / f"{name}.mp4"))
about = html.escape(json.loads((source / "script.json").read_text())["about"])
said = f"{length // 60} min {length % 60} s" if length >= 60 else f"{length} s"
figure = f'''<figure class="video">
<video controls preload="metadata" playsinline width="1920" height="1080" poster="videos/{name}.jpg" aria-label="Video: {about}">
<source src="videos/{name}.mp4" type="video/mp4">
</video>
<figcaption>Video, {said}. The voice is computer-made. The captions are part of the picture.</figcaption>
</figure>
'''

with shared.alone():
    page = args.page.read_text()
    heading = re.search(rf'<h([23]) id="{re.escape(args.id)}">.*?</h\1>\n(\n?<p class="file">.*?</p>\n)?', page)
    if not heading:
        raise SystemExit(f"no heading with the id {args.id}")
    rest = page[heading.end():]
    there = re.match(r'\n?<figure class="video">.*?</figure>\n', rest, re.S)
    if there:
        rest = rest[there.end():]
    new = page[:heading.end()] + "\n" + figure + rest
    if new != page:
        shared.write_whole(args.page, new)
print(f"{name} ({said}) {'replaced' if there else 'placed'} under {args.id}")
