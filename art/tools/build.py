"""Turn the chosen drawings into the files the game loads.

Usage: python art/tools/build.py [people] [scenes] [events] [skies] [title] [any picture by name, such as cross or dean]     (no names = everything that exists)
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
    "nam": {"file": "nam/nam-2002.png", "pale": [(334, 165, 360, 300), (360, 165, 374, 284), (390, 274, 397, 286), (470, 274, 474, 286), (496, 165, 525, 288), (410, 66, 475, 88)], "gaps": [(363, 292), (499, 292)], "loose": 9, "peel": 0, "solid": [(396, 937), (477, 848)], "shadows": [(136, 1279), (240, 1282), (271, 1274), (229, 1291), (330, 1262), (440, 1265), (540, 1262), (634, 1267), (683, 1279), (707, 1250), (760, 1272)]},
    "soi": {"file": "soi/soi-1002.png", "gaps": [(529, 312), (523, 322), (552, 232), (497, 129)], "shadows": [(230, 1230)]},
    "arthit": {"file": "arthit/arthit-1002.png", "shadows": [(300, 1270)]},
    "arthit-book": {"file": "paint/arthit-seam-2.png", "shadows": [(300, 1270)]},
    "dean": {"file": "dean/dean-1001.png", "pale": [(316, 120, 366, 300), (366, 276, 392, 302), (392, 285, 408, 302), (500, 120, 560, 300), (468, 274, 500, 306), (376, 45, 480, 78)], "shadows": [(480, 1230)]},
    "dog": {"file": "dog/dog-1002.png", "shadows": []},
    "police": {"file": "police/police-1013.png", "shadows": [(451, 1287)]},
    "monk": {"file": "paint/monk-brows-final.png", "shadows": []},
    "one": {"file": "one/one-1011.png", "shadows": []},
    "chat": {"file": "chat/chat-1001.png"},
}
# The light a figure stands in, for every place it appears.
LIGHTS = {
    "nam": ("dusk", "dim", "night"), "soi": ("dusk", "night"), "arthit": ("dusk",), "arthit-book": ("dim", "night"), "police": ("dusk",), "dog": ("dusk",),
    "dean": ("night",), "one": ("dim", "night"), "monk": ("blue",),
}
# Two files: the second is the smaller original, used while the larger redraw is not there yet.
SCENES = {k: (f"{k}-hd/{k}-hd-1.png", f"{k}/{k}-{seed}.png") for k, seed in {
    "yard": 2002, "radio": 2001, "pier": 2003, "cross": 1001, "stand": 1001, "overpass": 1002, "alley": 1002, "transmit": 1002, "stairs": 1001, "roof": 1002,
    "lock": 1002, "control": 1001, "bank": 1012, "mats": 1002, "edge": 1002, "mast": 1001,
}.items()}
EVENTS = {"cg-kids": ("cg-kids-hd/cg-kids-hd-1.png", "paint/kan-1.png"), "cg-elders": ("cg-elders-hd/cg-elders-hd-1.png", "cg-elders/cg-elders-2001.png"), "cg-arthit": ("cg-arthit-hd/cg-arthit-hd-1.png", "cg-arthit/cg-arthit-2001.png"),
          "cg-stop": ("cg-stop-hd/cg-stop-hd-1.png", "paint/stop-nurse-3.png"), "cg-go": ("cg-go-hd/cg-go-hd-1.png", "paint/go-pickup-final.png"), "cg-send": ("cg-send-hd/cg-send-hd-1.png", "paint/send-chin-final.png", "cg-send/cg-send-1001.png"),
          **{k: (f"{k}-hd/{k}-hd-1.png", f"{k}/{k}-{seed}.png") for k, seed in {"cg-light": 1002, "cg-wait": 1003, "cg-shut": 1003, "cg-all": 1001}.items()},
          "cg-chat": ("cg-chat-hd/cg-chat-hd-1.png", "paint/chat-vest-final.png"), "cg-quiet": ("cg-quiet-hd/cg-quiet-hd-1.png", "paint/quiet-sky-final.png")}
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


# Colour of the light on the head and at the feet, colour of the rim, and how strong the rim is.
LIGHT = {
    "dusk": ((.93, .76, .70), (.60, .47, .56), (1, .62, .34), 1),       # the sunset behind them
    "dim": ((.60, .56, .70), (.36, .34, .50), (1, .74, .46), .7),       # one lamp and a violet window
    "blue": ((.58, .64, .86), (.36, .41, .62), (.55, .74, 1), .8),      # after sunset, beside the river
    "night": ((.52, .56, .76), (.66, .52, .48), (.62, .78, 1), .7),     # starlight above, candles on the ground
}


def lit(im, light):
    """The same figure standing in the light of a place, with a rim where that light catches it."""
    head, feet, edge, strength = LIGHT[light]
    a = np.asarray(im).astype(np.float32)
    rgb, alpha = a[..., :3] / 255, a[..., 3] / 255
    y = np.linspace(0, 1, a.shape[0])[:, None, None]
    tint = np.array(head) * (1 - y) + np.array(feet) * y
    shown = rgb ** 1.06 * tint
    solid = alpha > .5
    depth = nd.distance_transform_edt(solid)
    rim = np.clip(1 - (depth - 1.5) / 5, 0, 1) * solid * (1 - y[..., 0] * .75)
    # Light comes from beside and above, so undersides stay dark.
    up = nd.sobel(nd.gaussian_filter(alpha, 3), axis=0)
    rim *= np.clip(.75 + up * 1.5, .1, 1)
    shown = shown + rim[..., None] * np.array(edge) * (.30 + .35 * shown) * strength
    out = np.dstack([np.clip(shown, 0, 1) * 255, a[..., 3]])
    return Image.fromarray(out.round().astype("uint8"), "RGBA")


def save(im, path, quality):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, quality=quality, method=6)
    print(f"{path.relative_to(PUBLIC)}  {im.size[0]}x{im.size[1]}  {path.stat().st_size // 1024} KB", flush=True)


def cut(name):
    figure = person(name, PEOPLE[name])
    save(figure, PUBLIC / "people" / f"{name}.webp", 90)
    for light in LIGHTS.get(name, ()):
        save(lit(figure, light), PUBLIC / "people" / f"{name}-{light}.webp", 90)


PICTURES = {"scenes": (SCENES, "scenes", 86), "events": (EVENTS, "events", 88), "skies": (SKIES, "skies", 84), "title": (TITLES, ".", 88)}


def picture(job):
    group, name = job
    table, folder, quality = PICTURES[group]
    file = next((f for f in table[name] if (OUT / f).exists()), None)
    if not file:
        print("waiting for", table[name][0], flush=True)
        return
    im = Image.open(OUT / file).convert("RGB")
    save(TOUCH[name](im) if name in TOUCH else im, PUBLIC / folder / f"{name}.webp", quality)


def main():
    args = set(sys.argv[1:])
    known = {"people", *PEOPLE, *PICTURES, *(n for t, _, _ in PICTURES.values() for n in t)}
    if args - known:
        raise SystemExit(f"Nothing is called {', '.join(sorted(args - known))}")
    wanted = lambda group, name: not args or group in args or name in args
    people = [n for n in PEOPLE if wanted("people", n)]
    there = [n for n in people if (OUT / PEOPLE[n]["file"]).exists()]
    if len(there) < len(people):
        print("waiting for", *(n for n in people if n not in there))
    with ProcessPoolExecutor(4) as pool:
        jobs = pool.map(cut, there)
        list(pool.map(picture, [(g, n) for g, (t, _, _) in PICTURES.items() for n in t if wanted(g, n)]))
        list(jobs)


if __name__ == "__main__":
    main()
