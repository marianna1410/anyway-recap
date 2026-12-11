"""Record the prototype in real time (Playwright screencast), crop to the phone screen, encode MP4.

Usage: python3 scripts/record.py <name> <url-query> <steps> [sheet-every-seconds]
  steps: "|"-separated — "w1.5" waits 1.5 s, "c:SELECTOR" clicks, "t:X,Y" taps at screen coords
Needs `npx vite preview --port 4173`. Output: design/motion/<name>.mp4 and <name>-sheet.jpg
"""
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "design" / "motion"
OUT.mkdir(parents=True, exist_ok=True)

name, query, script = sys.argv[1], sys.argv[2], sys.argv[3]
every = float(sys.argv[4]) if len(sys.argv) > 4 else 0.3
steps = [s for s in script.split("|") if s]
tmp = Path(tempfile.mkdtemp())
VW, VH = 500, 960

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    ctx = browser.new_context(viewport={"width": VW, "height": VH}, record_video_dir=str(tmp), record_video_size={"width": VW, "height": VH})
    t0 = time.monotonic()
    page = ctx.new_page()
    page.goto(f"http://localhost:4173/{query}")
    start = time.monotonic() - t0 - 0.1  # the app mounts on load: keep its first frames
    box = page.locator("[data-screen]").bounding_box()
    for s in steps:
        if s.startswith("w"):
            page.wait_for_timeout(float(s[1:]) * 1000)
        elif s.startswith("c:"):
            page.locator(s[2:]).first.click()
        elif s.startswith("t:"):
            x, y = (float(v) for v in s[2:].split(","))
            page.mouse.click(box["x"] + x, box["y"] + y)
    end = time.monotonic() - t0
    video = page.video.path()
    ctx.close()
    browser.close()

x, y, w, h = (int(round(v)) for v in (box["x"], box["y"], box["width"], box["height"]))
w -= w % 2
h -= h % 2
mp4 = OUT / f"{name}.mp4"
subprocess.run(
    ["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{start:.2f}", "-t", f"{end - start:.2f}", "-i", str(video),
     "-vf", f"crop={w}:{h}:{x}:{y}", "-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
     "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(mp4)],
    check=True,
)

# contact sheet: one frame every `every` seconds (max 12)
times = [round(i * every, 2) for i in range(12) if i * every < end - start]
thumbs = []
for k, t in enumerate(times):
    f = tmp / f"s{k}.png"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(t), "-i", str(mp4), "-frames:v", "1", str(f)], check=True)
    thumbs.append(Image.open(f).resize((262, int(262 * h / w))))
cols = 6
th = thumbs[0].height
sheet = Image.new("RGB", (cols * 266, ((len(thumbs) + cols - 1) // cols) * (th + 4)), "white")
for k, im in enumerate(thumbs):
    sheet.paste(im, ((k % cols) * 266, (k // cols) * (th + 4)))
sheet.save(OUT / f"{name}-sheet.jpg", quality=85)
print("video", mp4, f"{end - start:.1f}s", "sheet at", times)
