"""Render the few bitmaps the prototype needs, using Figma's own SVG filters in Chrome.

- paper grain tile (Figma noise effect `grain/paper`, tileable via stitchTiles)
- painted sand header (blurred blobs from `header · painted`)
- soft-edge mask for the illustrations (Figma mask rect with layer blur 14)

Run: python3 scripts/render-bitmaps.py
"""
import io
import re
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "design" / "figma-export"
OUT = ROOT / "src" / "assets" / "bitmaps"
OUT.mkdir(parents=True, exist_ok=True)
DPR = 2


def noise_table(svg_text):
    return re.search(r'feFuncA type="discrete" tableValues="([^"]+)"', svg_text).group(1).strip()


paper_table = noise_table((RAW / "paper.svg").read_text())
TILE = 256

grain_svg = f"""
<svg xmlns="http://www.w3.org/2000/svg" width="{TILE}" height="{TILE}">
  <filter id="n" x="0" y="0" width="{TILE}" height="{TILE}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.90909087657928467" stitchTiles="stitch" numOctaves="3" seed="0" result="noise"/>
    <feColorMatrix in="noise" type="luminanceToAlpha" result="a"/>
    <feComponentTransfer in="a" result="mask"><feFuncA type="discrete" tableValues="{paper_table}"/></feComponentTransfer>
    <feFlood flood-color="rgb(36,28,20)" flood-opacity="0.1"/>
    <feComposite operator="in" in2="mask"/>
  </filter>
  <rect width="{TILE}" height="{TILE}" fill="#000" filter="url(#n)"/>
</svg>"""

header_raw = (RAW / "header.svg").read_text()
# drop the outer noise wrapper: the paper grain is applied once over the whole screen
header_svg = re.sub(r'<g filter="url\(#filter0_n_901_7136\)">', "<g>", header_raw, count=1)

mask_svg = """
<svg xmlns="http://www.w3.org/2000/svg" width="353" height="300">
  <filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
  <rect x="8" y="8" width="337" height="284" rx="28" fill="#fff" filter="url(#b)"/>
</svg>"""


def render(page, svg, w, h):
    page.set_viewport_size({"width": w, "height": h})
    page.set_content(f"<html><body style='margin:0;background:transparent'>{svg}</body></html>")
    png = page.screenshot(omit_background=True, clip={"x": 0, "y": 0, "width": w, "height": h})
    return Image.open(io.BytesIO(png)).convert("RGBA")


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    page = browser.new_page(device_scale_factor=DPR)
    grain = render(page, grain_svg, TILE, TILE)
    grain.save(OUT / "grain.png", optimize=False)
    # blurred artwork needs no retina pixels: render at 1x, the browser upscales smoothly
    page1x = browser.new_page(device_scale_factor=1)
    header = render(page1x, header_svg, 393, 344)
    header.save(OUT / "header.webp", quality=80, method=6)
    mask = render(page1x, mask_svg, 353, 300)
    # alpha-only mask: keep alpha, flatten colour to white, store as WebP to stay small
    mask.save(OUT / "scene-mask.png", optimize=True)
    browser.close()

for f in sorted(OUT.iterdir()):
    print(f.name, f.stat().st_size)
