"""Side-by-side check: Figma frame (left) vs the built prototype (right).

Usage: python3 scripts/compare.py [screen ...]   (needs `npx vite preview --port 4173` running)
Writes design/compare/<screen>.png. Uses ?frame=figma so the content zone matches the mockup 1:1.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
REF = ROOT / "design" / "figma-ref"
OUT = ROOT / "design" / "compare"
OUT.mkdir(parents=True, exist_ok=True)

SCREENS = {
    "intro": ("intro", "intro"),
    "active": ("active", "active"),
    "quiet": ("quiet", "quiet"),
    "journal": ("journal", "journal"),
    "scroll": ("scroll", "scrolls"),
    "opened": ("opened&advice=0", "opened"),
    "opened6": ("opened&advice=2", "opened6"),
    "outro": ("outro", "outro"),
    "today": ("today", "today"),
    "sheet": ("sheet", "sheet"),
    "card": ("card", "card"),
    "wrapped": ("wrapped", "wrapped"),
    "gift": ("gift", "gift"),
    "road": ("road", "road"),
}

names = sys.argv[1:] or list(SCREENS)
font = ImageFont.load_default(size=16)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome")
    page = browser.new_page(viewport={"width": 760, "height": 960}, device_scale_factor=1, reduced_motion="reduce")
    for name in names:
        query, ref_name = SCREENS[name]
        page.goto(f"http://localhost:4173/?screen={query}&frame=figma")
        page.wait_for_load_state("networkidle")
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(1500)
        shot = page.locator("[data-screen]").screenshot()
        ours = Image.open(__import__("io").BytesIO(shot)).convert("RGB")
        ref = Image.open(REF / f"{ref_name}.png").convert("RGB")
        gap = 24
        canvas = Image.new("RGB", (ref.width + ours.width + gap * 3, max(ref.height, ours.height) + 56), "#ffffff")
        canvas.paste(ref, (gap, 44))
        canvas.paste(ours, (ref.width + gap * 2, 44))
        d = ImageDraw.Draw(canvas)
        d.text((gap, 14), "Figma", fill="#232123", font=font)
        d.text((ref.width + gap * 2, 14), "Prototype", fill="#232123", font=font)
        canvas.save(OUT / f"{name}.png")
        print("saved", name)
    browser.close()
