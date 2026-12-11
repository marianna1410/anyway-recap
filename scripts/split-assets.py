"""Split raw Figma SVG exports into animatable layers.

Figma exports SVG elements in layer order, so each layer is picked by its index
inside the exported group. Output: small SVG files in src/assets/figma/ and
geometry data (stars, sparkles, footprints) in src/scenes/sceneData.ts.

Run: python3 scripts/split-assets.py && npx svgo -f src/assets/figma
"""
import copy
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "design" / "figma-export"
OUT = ROOT / "src" / "assets" / "figma"
DATA = ROOT / "src" / "scenes" / "sceneData.ts"
OUT.mkdir(parents=True, exist_ok=True)

SVG = "http://www.w3.org/2000/svg"
XLINK = "http://www.w3.org/1999/xlink"
ET.register_namespace("", SVG)
ET.register_namespace("xlink", XLINK)
NS = "{%s}" % SVG


def load(name):
    return ET.parse(RAW / name).getroot()


def body_of(root):
    """Children that carry artwork: the masked/clipped <g> if present, else root."""
    groups = [c for c in root if c.tag == NS + "g"]
    if len(groups) == 1 and (groups[0].get("mask") or groups[0].get("clip-path")):
        return list(groups[0])
    return [c for c in root if c.tag != NS + "defs"]


def defs_of(root):
    d = root.find(NS + "defs")
    return copy.deepcopy(d) if d is not None else None


def write(name, root, items, viewbox=None, extra_attrs=None):
    w, h = root.get("width"), root.get("height")
    vb = viewbox or root.get("viewBox")
    svg = ET.Element(NS + "svg", {"width": w, "height": h, "viewBox": vb, "fill": "none"})
    if viewbox:
        x, y, vw, vh = viewbox.split()
        svg.set("width", vw)
        svg.set("height", vh)
    if extra_attrs:
        svg.attrib.update(extra_attrs)
    for it in items:
        svg.append(copy.deepcopy(it))
    d = defs_of(root)
    if d is not None:
        svg.append(d)
    ET.ElementTree(svg).write(OUT / name, xml_declaration=False, encoding="unicode")


def pick(children, *ranges):
    out = []
    for r in ranges:
        if isinstance(r, int):
            out.append(children[r])
        else:
            out.extend(children[r[0] : r[1] + 1])
    return out


def bbox_of_path(d, pad=1.0):
    nums = [float(n) for n in re.findall(r"-?\d*\.?\d+(?:e-?\d+)?", d)]
    xs, ys = nums[0::2], nums[1::2]
    return min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad


def f(v):
    return round(float(v), 2)


data = {}

# ---------- Intro: night road with a flashlight ----------
r = load("intro.svg")
c = body_of(r)
write("intro-sky.svg", r, pick(c, 0))                    # sky gradient
write("intro-land.svg", r, pick(c, (18, 20)))            # hills, ground, path
write("intro-beam.svg", r, pick(c, 21))                  # flashlight beam (blurred)
write("intro-pool.svg", r, pick(c, 22))                  # light pool on the path
write("intro-mascot.svg", r, pick(c, (37, 57)))          # mascot holding a flashlight
data["introStars"] = [
    {"cx": f(e.get("cx")), "cy": f(e.get("cy")), "r": f(e.get("r"))} for e in c[1:15]
]
sparkles = []
for i, e in enumerate(c[15:18]):
    x0, y0, x1, y1 = bbox_of_path(e.get("d"))
    name = f"intro-sparkle-{i + 1}.svg"
    write(name, r, [e], viewbox=f"{x0:.2f} {y0:.2f} {x1 - x0:.2f} {y1 - y0:.2f}")
    sparkles.append({"file": name, "x": f(x0), "y": f(y0), "w": f(x1 - x0), "h": f(y1 - y0)})
data["introSparkles"] = sparkles
data["introSteps"] = [
    {
        "cx": f(e.get("cx")), "cy": f(e.get("cy")), "rx": f(e.get("rx")), "ry": f(e.get("ry")),
        "lit": e.get("fill").upper() == "#E7DFCC",
    }
    for e in c[23:37]
]

# ---------- Outro: morning road, mascot waves ----------
r = load("outro.svg")
c = body_of(r)
write("outro-sky.svg", r, pick(c, 0))                    # sky gradient
write("outro-sun.svg", r, pick(c, 1))                    # blurred sun, sits behind the hills
write("outro-land.svg", r, pick(c, (2, 4)))              # hills, ground, path
write("outro-shadow.svg", r, pick(c, 19))
write("outro-leg-back.svg", r, pick(c, 20, 22))
write("outro-leg-front.svg", r, pick(c, 21, 23))
write("outro-torso.svg", r, pick(c, (24, 36)))           # body, arm front, head
write("outro-arm.svg", r, pick(c, 37))                   # waving arm
write("outro-marks.svg", r, pick(c, 38))                 # wave marks
data["outroSteps"] = [
    {"cx": f(e.get("cx")), "cy": f(e.get("cy")), "rx": f(e.get("rx")), "ry": f(e.get("ry"))}
    for e in c[5:19]
]


# ---------- Mascot avatars (welcome 96px, quiet note 48px) ----------
def split_avatar(src, prefix, raised_arm=None):
    """raised_arm: path for a waving arm drawn as one soft arc with a round tip, like the
    mascot's raised arm on the Outro. It stays inside the avatar circle, so nothing is cut."""
    r = load(src)
    c = body_of(r)
    arms = c[13]
    d = arms.get("d")
    # arms = two cubic segments that meet at the shoulder: split them
    m = re.match(r"M([\d.]+) ([\d.]+)C(.+?)C(.+)$", d)
    p1 = [float(x) for x in m.group(3).split()]
    sx, sy = p1[-2], p1[-1]
    left = copy.deepcopy(arms)
    left.set("d", f"M{m.group(1)} {m.group(2)}C{m.group(3)}")
    right = copy.deepcopy(arms)
    right.set("d", f"M{sx} {sy}C{m.group(4)}")
    write(f"{prefix}-bg.svg", r, pick(c, 0))
    write(f"{prefix}-head.svg", r, pick(c, 1, 2, (9, 11)))   # face without eyes
    write(f"{prefix}-eyes.svg", r, pick(c, (3, 8)))
    write(f"{prefix}-body.svg", r, [c[12], left])
    write(f"{prefix}-arm.svg", r, [right])
    if raised_arm:
        up = copy.deepcopy(arms)
        up.set("d", raised_arm)
        write(f"{prefix}-arm-raised.svg", r, [up])
    return {"shoulder": [sx, sy]}


# The welcome mascot waves. Its raised arm is an arc from the shoulder (49, 86) to mouth level
# beside the face (85, 57), bowing outward like the waving arm on the Outro.
data["welcomeMascot"] = split_avatar("mascot-welcome.svg", "mascot-welcome", raised_arm="M49 86Q78 84 85 57")
data["quietMascot"] = split_avatar("mascot-quiet.svg", "mascot-quiet")

# ---------- Footprints for habit screens ----------
for src, name, count in [("footprints-active.svg", "steps-active", 4), ("footprints-quiet.svg", "steps-quiet", 2)]:
    r = load(src)
    g = [x for x in r if x.tag == NS + "g"][0]
    paths = list(g)
    for i in range(count):
        write(f"{name}-{i + 1}.svg", r, paths[i * 2 : i * 2 + 2])
    data[name.replace("-", "_") + "_opacity"] = float(g.get("opacity"))

# ---------- Badge rosette (text stays live) ----------
r = load("badge.svg")
c = body_of(r)
write("badge-rosette.svg", r, c[:2])

# ---------- Scroll (one asset reused three times) ----------
r = load("scroll.svg")
c = body_of(r)
write("scroll-body.svg", r, pick(c, (0, 6)))            # paper, lip, roll end (+mask), spiral
write("scroll-cord.svg", r, pick(c, 7))
write("scroll-loop-left.svg", r, pick(c, 8))
write("scroll-loop-right.svg", r, pick(c, 9))
write("scroll-knot.svg", r, pick(c, 10))
write("scroll-tails.svg", r, pick(c, 11))

# ---------- Logo, icons ----------
for n in ["logo.svg", "icon-arrow.svg", "icon-close.svg", "status-bar.svg"]:
    (OUT / n).write_text((RAW / n).read_text())

DATA.parent.mkdir(parents=True, exist_ok=True)
DATA.write_text(
    "// Generated by scripts/split-assets.py from Figma exports. Do not edit by hand.\n"
    + "".join(f"export const {k} = {json.dumps(v)} as const;\n" for k, v in data.items())
)
print("ok", sorted(p.name for p in OUT.iterdir()))
