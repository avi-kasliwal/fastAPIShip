"""Paths, and safe writing when several agents work at the same time."""
import fcntl
import hashlib
import os
import subprocess
import tempfile
from contextlib import contextmanager
from pathlib import Path

SRC = Path(__file__).parent.parent
OUT = SRC.parent
PAGE = OUT.parent / "backend-for-data-engineers.html"
PROGRESS = SRC / "progress.json"


@contextmanager
def alone(name="files"):
    """Only one process at a time gets past this line. Others wait."""
    lock = os.open(Path(__file__).parent / {"files": "shared.py", "render": "render.py"}[name], os.O_RDONLY)
    try:
        fcntl.flock(lock, fcntl.LOCK_EX)
        yield
    finally:
        os.close(lock)


def write_whole(path, text):
    """Replace a file in one step, so nobody can read a half-written one."""
    path = Path(path)
    new = path.with_name(f".{path.name}.{os.getpid()}")
    new.write_text(text)
    new.chmod(path.stat().st_mode)
    os.replace(new, path)


def folder(target):
    """A video folder: a name inside src, or a path to any other folder."""
    for path in (SRC / target, Path(target)):
        if (path / "script.json").exists():
            return path.resolve()
    raise SystemExit(f"no script.json in {target}")


def work_folder(video):
    """Temporary files of one video. The same folder every time."""
    key = hashlib.sha1(str(video).encode()).hexdigest()[:8]
    return Path(tempfile.gettempdir()) / f"explainer-video-{video.name}-{key}"


def seconds(mp4):
    return float(subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4],
        capture_output=True, text=True, check=True).stdout)


def fingerprint(path):
    return hashlib.sha1(Path(path).read_bytes()).hexdigest()
