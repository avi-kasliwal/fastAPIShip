"""The list of all videos: which are done, and which is next.

    ./run progress.py            show the list
    ./run progress.py next       take the next open section, or say what is left
    ./run progress.py take ID    take this one, also when somebody left it half done
    ./run progress.py done ID    after check.py and place.py; removes the work files
    ./run progress.py open ID    give it back
"""
import json
import shutil
import sys
import time

from kit import shared

HOURS = 3  # a section that was taken longer ago was probably left behind
command, who = (sys.argv[1:] + ["", ""])[:2]


def save():
    rows = ",\n".join("  " + json.dumps(s) for s in sections)
    shared.write_whole(shared.PROGRESS, f"[\n{rows}\n]\n")


def take(s):
    folder = shared.SRC / s["video"]
    folder.mkdir(exist_ok=True)
    left = any(folder.iterdir())
    s.update(state="working", since=round(time.time()))
    save()
    print(f"{s['id']}: \"{s['title']}\"\nfolder: docs/videos/src/{s['video']}" + (" (has files already: continue there)" if left else ""))


def finish(s):
    folder, mp4 = shared.folder(s["video"]), shared.OUT / f"{s['video']}.mp4"
    passed = shared.work_folder(folder) / "passed"
    if not passed.exists() or passed.read_text() != shared.fingerprint(mp4):
        raise SystemExit("not done: check.py has not passed for this video")
    if f'videos/{s["video"]}.mp4"' not in shared.PAGE.read_text():
        raise SystemExit("not done: run place.py first")
    s.update(state="done", length=round(shared.seconds(mp4)))
    s.pop("since", None)
    save()
    shutil.rmtree(passed.parent)
    print(f"{s['id']} is done")


with shared.alone():
    sections = json.loads(shared.PROGRESS.read_text())
    mine = next((s for s in sections if s["id"] == who), None)
    if command in ("take", "done", "open") and not mine:
        raise SystemExit(f"no section called {who!r}")
    if command == "":
        for s in sections:
            print(f"{s['state']:8} {s['id']:9} {s['video']:28} {s.get('length', '')}")
    elif command == "next":
        old = [s for s in sections if s["state"] == "working" and time.time() - s["since"] > HOURS * 3600]
        free = old + [s for s in sections if s["state"] == "todo"]
        if free:
            take(free[0])
        else:
            print("nothing left to take")
    elif command == "take":
        take(mine)
    elif command == "done":
        finish(mine)
    elif command == "open":
        mine["state"] = "todo"
        mine.pop("since", None)
        save()
    else:
        raise SystemExit(__doc__)
