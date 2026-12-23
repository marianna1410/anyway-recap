"""Gift ceremony and hub: turn raw Figma exports into app assets.

- stickers.svg (one row of 8, 72 px apart) → sticker-<name>.svg, 52 × 52 with room for the paper edge
- gift-sheet.svg → painted sky as a bitmap (its blur and grain filters are slow on phones) + the drawing
- painted headers → webp

Run: python3 scripts/split-gift-assets.py && npx svgo -f src/assets/figma
"""
import copy
import re
import shutil
import xml.etree.ElementTree as ET
from io import BytesIO
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "design" / "figma-export"
OUT = ROOT / "src" / "assets" / "figma"
BMP = ROOT / "src" / "assets" / "bitmaps"
SVG = "http://www.w3.org/2000/svg"
NS = "{%s}" % SVG
ET.register_namespace("", SVG)
ET.register_namespace("xlink", "http://www.w3.org/1999/xlink")

NAMES = ["smiley", "butterfly", "bow", "candy", "star", "heart", "pretzel", "flower"]
root = ET.parse(RAW / "stickers.svg").getroot()
buckets = {n: [] for n in NAMES}
for e in list(root)[1:]:  # 0 is the board behind the stickers
    if e.tag == NS + "defs":
        continue
    x = float(e.get("cx") or re.match(r"M\s*([\d.]+)", e.get("d")).group(1))
    buckets[NAMES[min(7, max(0, int((x - 16) // 72)))]].append(e)
for i, n in enumerate(NAMES):
    s = ET.Element(NS + "svg", {"width": "52", "height": "52", "viewBox": f"{26 + 72 * i} 24 52 52", "fill": "none"})
    s.extend(buckets[n])
    ET.ElementTree(s).write(OUT / f"sticker-{n}.svg", encoding="unicode")

for n in ["asset-map", "asset-gift", "week-strip", "tab-bar", "check-done", "check-todo", "confetti-corner", "gift-wrapped"]:
    shutil.copy(RAW / f"{n}.svg", OUT / f"{n}.svg")

# the evening scene: Figma drops the mask's blur in SVG, so the soft edge comes from .scene-mask in CSS
ev = ET.parse(RAW / "gift-evening.svg").getroot()
ev.remove(ev.find(NS + "mask"))
ev.find(NS + "g").attrib.pop("mask")
ET.ElementTree(ev).write(OUT / "gift-evening.svg", encoding="unicode")

# the sheet illustration: painted sky apart from the drawing
sheet = ET.parse(RAW / "gift-sheet.svg").getroot()
drawing = copy.deepcopy(sheet)
g = drawing.find(NS + "g")
g.remove(list(g)[1])
g.remove(list(g)[0])
ET.ElementTree(drawing).write(OUT / "gift-sheet.svg", encoding="unicode")
g = sheet.find(NS + "g")
for e in list(g)[2:]:
    g.remove(e)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    page = b.new_page(viewport={"width": 353, "height": 220}, device_scale_factor=2)
    page.set_content("<style>body{margin:0}</style>" + ET.tostring(sheet, encoding="unicode"))
    Image.open(BytesIO(page.screenshot())).convert("RGB").save(BMP / "gift-sheet-sky.webp", quality=88)
    b.close()

png = RAW / "png"
Image.open(png / "header-today.png").save(BMP / "header-today.webp", quality=85)
h = Image.open(png / "header-gift.png")
h.crop((0, 0, h.width, 480)).save(BMP / "header-gift.webp", quality=85)
