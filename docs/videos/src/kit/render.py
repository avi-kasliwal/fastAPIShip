"""Draw frames in headless Chrome and join them with the voice in ffmpeg."""
import os
import shutil
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from playwright.sync_api import sync_playwright

from kit.shared import alone

FPS = 60
WORKERS = 6
STILL = 7  # the longest time in seconds without any movement
KIT = Path(__file__).parent


class Stage:
    """A browser page that can show the scene at any second."""

    def __init__(self, scene, lines, parts, total):
        self.made_from = (scene, lines, parts, total)
        self.total = total
        self.play = sync_playwright().start()
        self.browser = self.play.chromium.launch(channel="chrome")
        self.page = self.browser.new_page(viewport={"width": 1920, "height": 1080})
        self.page.set_content('<body style="margin:0;background:#fff"><div id="stage"></div></body>')
        self.page.evaluate("d => Object.assign(window, d)",
                           {"CUES": lines, "PHRASES": parts, "TOTAL": total})
        self.page.add_script_tag(path=KIT / "kit.js")
        self.page.add_script_tag(path=scene)

    def picture(self, t):
        return self.page.evaluate("t => frame(window.scene(t), caption(t))", t)

    def show(self, svg, path, **options):
        self.page.evaluate("s => { document.getElementById('stage').innerHTML = s }", svg)
        self.page.screenshot(path=path, **options)

    def still(self, t, path):
        t += self.total if t < 0 else 0  # below zero: counted from the end
        self.show(self.picture(t), path, **({"quality": 88} if path.suffix == ".jpg" else {}))

    def sheet(self, times, path, columns=4):
        """One picture with the frames at these seconds."""
        paper(self.browser, times, [self.picture(t) for t in times], path, columns)

    def inspect(self, script):
        """What is wrong in the picture: see inspect.js."""
        self.page.add_script_tag(path=KIT / "inspect.js")
        shows = [[line["id"], said, shown] for passage in script["passages"]
                 for line in passage["lines"] for said, shown in line.get("shows", {}).items()]
        return {**self.page.evaluate("s => inspectScene(s)", shows), "marks": len(shows)}

    def close(self):
        self.browser.close()
        self.play.stop()


def paper(browser, times, pictures, path, columns):
    """Put pictures (SVG or img tags) on one sheet, with the second above each."""
    width = 1920 // columns
    cells = "".join(f"<div><p>{t:.1f} s</p>{p}</div>" for t, p in zip(times, pictures))
    page = browser.new_page(viewport={"width": columns * (width + 8) + 8, "height": 400})
    page.set_content(
        f"<style>body{{margin:8px;background:#bbb;display:grid;gap:8px;grid-template-columns:repeat({columns},{width}px)}}"
        "p{margin:0;font:15px Helvetica}svg,img{display:block;width:100%;height:auto}</style>" + cells)
    page.screenshot(path=path, full_page=True)
    page.close()


def _draw(job):
    """Draw frames first..last as numbered pictures."""
    made_from, first, last, folder = job
    stage = Stage(*made_from)
    before = None
    for n in range(first, last):
        svg, path = stage.picture(n / FPS), folder / f"{n:06}.png"
        if svg == before:  # nothing moved: the same picture again
            os.link(folder / f"{n - 1:06}.png", path)
        else:
            stage.show(svg, path)
        before = svg
    stage.close()


def video(stage, work, out):
    # one at a time: a build uses most of the computer
    with alone("render"):
        _video(stage, work / "frames", work / "voice.wav", out)


def _video(stage, folder, voice, out):
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir()
    frames = round(stage.total * FPS)
    edges = [round(frames * i / WORKERS) for i in range(WORKERS + 1)]
    with ThreadPoolExecutor(WORKERS) as pool:
        list(pool.map(_draw, [(stage.made_from, a, b, folder) for a, b in zip(edges, edges[1:])]))
    # one encoding for the whole video, so there are no joins in it
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", folder / "%06d.png",
         "-i", voice,
         "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-pix_fmt", "yuv420p",
         "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
         "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-tune", "animation",
         "-c:a", "aac", "-b:a", "128k", "-t", f"{frames / FPS:.4f}",
         "-movflags", "+faststart", out],
        check=True,
    )
    shutil.rmtree(folder)


def moments(lines, most=24):
    """The seconds for a contact sheet: the end of each spoken line."""
    ends = [line["end"] - 0.1 for line in lines]
    step = max(1, len(ends) / most)
    return [ends[int(i * step)] for i in range(min(most, len(ends)))]
