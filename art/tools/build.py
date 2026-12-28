"""Turn the chosen drawings into the files the game loads.

Usage: python art/tools/build.py [people] [scenes] [events] [skies] [title]     (no names = everything that exists)
Which drawing is used for what is listed here, so the game's pictures can always be rebuilt.
"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from matte import backdrop, matte  # noqa: E402
from touchup import TOUCH  # noqa: E402

ART = Path(__file__).resolve().parent.parent
OUT = ART / "output"
PUBLIC = ART.parent / "public" / "art"

# name in the game -> drawing. gaps and solid correct the cut-out by hand (see matte.py).
# pale: boxes where everything pale is backdrop, such as the loops of loose hair. shadows: a point in each pool under the feet.
KHIM = {"solid": [(451, 598)], "pale": [(290, 0, 362, 420), (290, 0, 610, 60), (556, 60, 700, 460), (362, 300, 412, 372), (500, 335, 560, 385)]}
PEOPLE = {
    "khim-neutral": {"file": "khim/khim-2002.png", **KHIM},
    "khim-serious": {"file": "khim-faces/serious-1.png", **KHIM},
    "khim-worried": {"file": "khim-faces/worried-2.png", "spots": [(450, 341, 5)], **KHIM},
    "khim-smile": {"file": "khim-faces/smile-1.png", **KHIM},
    "khim-surprised": {"file": "khim-faces/surprised-2.png", "spots": [(450, 343, 4)], **KHIM},
    "nam": {"file": "nam/nam-2002.png", "loose": 9, "peel": 0, "solid": [(396, 937), (477, 848)], "shadows": [(136, 1279), (240, 1282), (271, 1274), (229, 1291), (330, 1262), (440, 1265), (540, 1262), (634, 1267), (683, 1279), (707, 1250), (760, 1272)]},
    "soi": {"file": "soi/soi-1002.png", "shadows": [(230, 1230)]},
    "arthit": {"file": "arthit/arthit-1002.png", "shadows": [(300, 1270)]},
}
# Two files: the second is the smaller original, used while the larger redraw is not there yet.
SCENES = {"yard": ("yard-hd/yard-hd-1.png", "yard/yard-2002.png"), "radio": ("radio-hd/radio-hd-1.png", "radio/radio-2001.png"), "pier": ("pier-hd/pier-hd-1.png", "pier/pier-2003.png")}
EVENTS = {"cg-kids": ("cg-kids-hd/cg-kids-hd-1.png", "paint/kan-1.png"), "cg-elders": ("cg-elders-hd/cg-elders-hd-1.png", "cg-elders/cg-elders-2001.png"), "cg-arthit": ("cg-arthit-hd/cg-arthit-hd-1.png", "cg-arthit/cg-arthit-2001.png")}
SKIES = {k: (f"{k}/{k}-{seed}.png",) for k, seed in {"col-thai": 1002, "col-japan": 1001, "col-usa": 1002, "col-europe": 1001, "col-orbit": 1002, "col-after": 1001}.items()}
TITLES = {"title": ("title-hd/title-hd-1.png", "title/title-1002.png"), "title-tall": ("title-tall-hd/title-tall-hd-1.png", "title-tall/title-tall-1002.png")}


def clean(rgb, x, y, r):
    """Lift a stray mark off the skin: the spot takes the colour of the skin around it."""
    a = np.asarray(rgb).astype(np.float32).copy()
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
    far = np.hypot(xx - x, yy - y)
    around = np.median(a[(far > r + 2) & (far < r + 5)], axis=0)
    cover = np.clip((r + 1.5 - far) / 2, 0, 1)[..., None]
    return Image.fromarray((a * (1 - cover) + around * cover).round().astype("uint8"))


def unshadow(rgb, points):
    """Paint the grey pools under the feet back to backdrop. Outlines of shoes and stools stop the fill."""
    a = np.asarray(rgb).astype(np.float32).copy()
    back = backdrop(a)
    for x, y in points:
        dark = np.median(a[y - 2:y + 3, x - 2:x + 3].reshape(-1, 3), axis=0)
        way = dark - back
        if np.abs(way).max() < 8:
            print("  no shadow at", x, y)
            continue
        t = np.clip(((a - back) @ way) / (way @ way), 0, 1.15)[..., None]
        near = np.abs(a - (back + t * way)).max(-1) < 11
        near[:y - 90] = False
        parts, _ = nd.label(near & (t[..., 0] > .12))
        if not parts[y, x]:
            print("  the point is not in the pool", x, y, dark.round(), back.round())
            continue
        pool = parts == parts[y, x]
        # The soft rim between pool and backdrop belongs to the pool as well.
        pool |= nd.binary_dilation(pool, iterations=2) & near
        a[pool] = back
    return Image.fromarray(a.round().astype("uint8"))


def person(name, spec):
    rgb = Image.open(OUT / spec["file"]).convert("RGB")
    for spot in spec.get("spots", ()):
        rgb = clean(rgb, *spot)
    if "shadows" in spec:
        rgb = unshadow(rgb, spec["shadows"])
    colour, alpha = matte(rgb, **{k: spec[k] for k in ("gaps", "solid", "pale", "loose", "peel") if k in spec})
    colour.putalpha(alpha)
    # Every expression of a character must keep the same frame, so only standing figures are trimmed.
    if "shadows" in spec:
        x0, y0, x1, y1 = alpha.point(lambda v: 255 if v > 30 else 0).getbbox()
        colour = colour.crop((max(0, x0 - 4), max(0, y0 - 4), min(rgb.width, x1 + 4), y1))
    return colour


def dusk(im):
    """The same figure standing with the sunset behind: warm and dim, with a rim of light."""
    a = np.asarray(im).astype(np.float32)
    rgb, alpha = a[..., :3] / 255, a[..., 3] / 255
    y = np.linspace(0, 1, a.shape[0])[:, None, None]
    tint = np.array([.93, .76, .70]) * (1 - y) + np.array([.60, .47, .56]) * y
    lit = rgb ** 1.06 * tint
    solid = alpha > .5
    depth = nd.distance_transform_edt(solid)
    rim = np.clip(1 - (depth - 1.5) / 5, 0, 1) * solid * (1 - y[..., 0] * .75)
    # Light comes from beside and above, so undersides stay dark.
    up = nd.sobel(nd.gaussian_filter(alpha, 3), axis=0)
    rim *= np.clip(.75 + up * 1.5, .1, 1)
    lit = lit + rim[..., None] * np.array([1, .62, .34]) * (.30 + .35 * lit)
    out = np.dstack([np.clip(lit, 0, 1) * 255, a[..., 3]])
    return Image.fromarray(out.round().astype("uint8"), "RGBA")


def save(im, path, quality):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, quality=quality, method=6)
    print(f"{path.relative_to(PUBLIC)}  {im.size[0]}x{im.size[1]}  {path.stat().st_size // 1024} KB", flush=True)


def cut(name):
    figure = person(name, PEOPLE[name])
    save(figure, PUBLIC / "people" / f"{name}.webp", 90)
    if not name.startswith("khim"):
        save(dusk(figure), PUBLIC / "people" / f"{name}-dusk.webp", 90)


def pictures(table, folder, quality):
    for name, files in table.items():
        file = next((f for f in files if (OUT / f).exists()), None)
        if not file:
            print("waiting for", files[0])
            continue
        im = Image.open(OUT / file).convert("RGB")
        im = TOUCH[name](im) if name in TOUCH else im
        save(im, PUBLIC / folder / f"{name}.webp", quality)


def main():
    want = sys.argv[1:] or ["people", "scenes", "events", "skies", "title"]
    if "people" in want:
        there = [n for n, spec in PEOPLE.items() if (OUT / spec["file"]).exists()]
        print("waiting for", [n for n in PEOPLE if n not in there] or "nothing")
        with ProcessPoolExecutor(4) as pool:
            list(pool.map(cut, there))
    if "scenes" in want:
        pictures(SCENES, "scenes", 86)
    if "events" in want:
        pictures(EVENTS, "events", 88)
    if "skies" in want:
        pictures(SKIES, "skies", 84)
    if "title" in want:
        pictures(TITLES, ".", 88)


if __name__ == "__main__":
    main()
