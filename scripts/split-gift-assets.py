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

for n in ["asset-map", "asset-gift", "week-strip", "tab-bar", "check-done", "check-todo", "confetti-corner"]:
    shutil.copy(RAW / f"{n}.svg", OUT / f"{n}.svg")

def layers(name, parts):
    """Cut an illustration into full-size layers by element index, so parts can move on their own."""
    r = ET.parse(RAW / f"{name}.svg").getroot()
    g = next(e for e in r if e.tag == NS + "g")
    while len(list(g)) == 1:
        g = list(g)[0]
    items = list(g)
    for part, which in parts.items():
        picked = [items[i] for i in which] if isinstance(which, list) else items[which[0] : which[1] + 1]
        s = ET.Element(NS + "svg", {"width": r.get("width"), "height": r.get("height"), "viewBox": r.get("viewBox"), "fill": "none"})
        s.extend(copy.deepcopy(picked))
        s.append(copy.deepcopy(r.find(NS + "defs")))
        ET.ElementTree(s).write(OUT / f"{name}-{part}.svg", encoding="unicode")


layers("gift-sheet", {"back": (2, 18), "spark-1": (19, 19), "spark-2": (20, 20), "spark-3": (21, 21), "gift": (22, 28), "arm": (29, 29), "point": (30, 30), "head": [31, 32, 41], "eyes": (33, 38), "smile": (39, 40)})
# back stops before the fade rect: its flat colour left a visible line on the paper, CSS fades the road instead.
# The hands (28, 29) are left out: the mascot has no fingers anywhere else.
layers("gift-wrapped", {"back": (0, 11), "body": (13, 18), "gift": (19, 27), "spark-1": (30, 30), "spark-2": (31, 31), "spark-3": (32, 32), "head": (33, 43)})
# Figma drops the blur of the evening mask in SVG: the soft edge comes from .scene-mask in CSS
layers("gift-evening", {"sky": (0, 0), "stars-1": (1, 4), "stars-2": (5, 8), "land": (9, 16), "body": (17, 27), "head": (28, 30), "face": (31, 33)})

# box and lid seen from above, cropped to 224 px around their centre
for n in ["gift-box", "gift-lid"]:
    r = ET.parse(RAW / f"{n}.svg").getroot()
    r.set("viewBox", "84 118 224 224")
    r.set("width", "224")
    r.set("height", "224")
    ET.ElementTree(r).write(OUT / f"{n}.svg", encoding="unicode")

# the sheet's painted sky, as a bitmap
sheet = ET.parse(RAW / "gift-sheet.svg").getroot()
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
