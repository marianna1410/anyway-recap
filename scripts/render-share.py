"""Render share assets: Open Graph image (1200 × 630), apple-touch-icon (180), PNG favicon (32).

Uses the Figma logo, the paper grain and a capture of the Intro scene (design/share/intro-scene.png,
taken from the running app at its final state). Output goes to public/.
"""
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
LOGO = (ROOT / "src/assets/figma/logo.svg").as_uri()
GRAIN = (ROOT / "src/assets/bitmaps/grain.png").as_uri()
HEADER = (ROOT / "src/assets/bitmaps/header.webp").as_uri()
SCENE = (ROOT / "design/share/intro-scene.png").as_uri()
MASK = (ROOT / "src/assets/bitmaps/scene-mask.png").as_uri()
FS = ROOT / "node_modules/@fontsource-variable"
SERIF = (FS / "roboto-serif/files/roboto-serif-latin-opsz-normal.woff2").as_uri()
SANS = (FS / "inter/files/inter-latin-wght-normal.woff2").as_uri()

BASE = f"""
<style>
@font-face {{ font-family: 'Roboto Serif'; src: url('{SERIF}') format('woff2'); font-weight: 100 900; }}
@font-face {{ font-family: 'Inter'; src: url('{SANS}') format('woff2'); font-weight: 100 900; }}
html, body {{ margin: 0; }}
.paper {{ background: url('{GRAIN}') 0 0 / 256px, #f3efe6; }}
</style>"""

OG = BASE + f"""
<div class="paper" style="position:relative;width:1200px;height:630px;overflow:hidden;font-family:Inter">
  <img src="{HEADER}" style="position:absolute;inset:0 auto auto 0;width:1200px;opacity:.9">
  <div style="position:absolute;left:80px;top:84px;width:470px">
    <img src="{LOGO}" width="88" height="88">
    <h1 style="font:600 68px/74px 'Roboto Serif';letter-spacing:-1px;color:#232123;margin:40px 0 20px">Weekly recap prototype</h1>
    <p style="font:400 26px/38px Inter;color:#5e554d;margin:0">A habit app looks back at your week and lights up the small wins.</p>
  </div>
  <p style="position:absolute;left:80px;bottom:52px;margin:0;font:600 22px/30px Inter;color:#756b5f">anyway-recap.vercel.app</p>
  <img src="{SCENE}" style="position:absolute;right:56px;top:72px;width:560px;-webkit-mask:url('{MASK}') 0 0/100% 100%;mask:url('{MASK}') 0 0/100% 100%">
</div>"""

ICON = BASE + """
<div class="__BG__" style="width:__S__px;height:__S__px;display:grid;place-items:center">
  <img src="__LOGO__" style="width:__L__px;height:__L__px">
</div>"""


def icon(bg, size, logo):
    return ICON.replace("__BG__", bg).replace("__S__", str(size)).replace("__L__", str(logo)).replace("__LOGO__", LOGO)

TMP = ROOT / "node_modules/.cache/share.html"
TMP.parent.mkdir(parents=True, exist_ok=True)


def shoot(page, html, path, w, h, transparent=False):
    TMP.write_text("<!doctype html><meta charset=utf-8>" + html)
    page.set_viewport_size({"width": w, "height": h})
    page.goto(TMP.as_uri())  # a file:// page may load the other local files
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(300)
    page.screenshot(path=str(path), omit_background=transparent)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--allow-file-access-from-files"])
    page = browser.new_page(device_scale_factor=1)
    shoot(page, OG, ROOT / "node_modules/.cache/og.png", 1200, 630)
    from PIL import Image
    Image.open(ROOT / "node_modules/.cache/og.png").convert("RGB").save(PUB / "og.jpg", quality=86, optimize=True, progressive=True)
    # iOS home screen icon: opaque paper square, the logo tile in the middle
    shoot(page, icon("paper", 180, 140), PUB / "apple-touch-icon.png", 180, 180)
    # browser tab: the tile alone on transparency
    shoot(page, icon("", 32, 32), PUB / "favicon-32.png", 32, 32, transparent=True)
    browser.close()

(PUB / "favicon.svg").write_text((ROOT / "src/assets/figma/logo.svg").read_text())
for f in sorted(PUB.iterdir()):
    print(f.name, f.stat().st_size)
