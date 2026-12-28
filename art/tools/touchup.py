"""Small corrections painted by code on the chosen pictures: real Thai lettering where the drawing had scribbles.

Positions are in the coordinates of the 1344x768 drawings; a larger picture is scaled to match.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONTS = Path(__file__).resolve().parent.parent.parent / "node_modules" / "@fontsource"
BASE = 1344


def font(size, bold=True):
    return ImageFont.truetype("C:/Windows/Fonts/leelawdb.ttf" if bold else "C:/Windows/Fonts/leelawad.ttf", size)


def place(im, patch, quad, soften=0.6):
    """Lay a flat patch over a tilted four-corner shape: top left, top right, bottom right, bottom left."""
    k = im.width / BASE
    quad = [(x * k, y * k) for x, y in quad]
    w, h = patch.size
    rows, right = [], []
    for (x, y), (u, v) in zip(quad, [(0, 0), (w, 0), (w, h), (0, h)]):
        rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        right += [u, v]
    coeffs = np.linalg.solve(np.array(rows, float), np.array(right, float))
    layer = patch.transform(im.size, Image.PERSPECTIVE, coeffs, Image.BICUBIC).filter(ImageFilter.GaussianBlur(soften))
    out = im.convert("RGBA")
    out.alpha_composite(layer)
    return out.convert("RGB")


def scribble(d, x, y, w, colour, rng, width=4):
    """A line of writing seen from far away."""
    at = x
    while at < x + w - 8:
        n = int(rng.integers(12, 40))
        d.line([(at, y + rng.integers(-1, 2)), (min(at + n, x + w), y + rng.integers(-1, 2))], fill=colour, width=width)
        at += n + int(rng.integers(6, 14))


def radio(im):
    rng = np.random.default_rng(7)
    # The old newspaper page: yellowed, with the headline the story talks about.
    page = Image.new("RGBA", (368, 660), (196, 164, 112, 255))
    d = ImageDraw.Draw(page)
    ink = (58, 42, 38, 255)
    d.text((20, 14), "ครูฟิสิกส์ไทยพบ", font=font(46), fill=ink)
    d.text((20, 68), "ดาวเคราะห์น้อย", font=font(48), fill=ink)
    d.rectangle((22, 146, 346, 366), fill=(74, 66, 84, 255))
    d.rectangle((22, 316, 346, 366), fill=(46, 38, 50, 255))
    for _ in range(26):
        x, y = rng.integers(28, 340), rng.integers(150, 300)
        d.ellipse((x, y, x + 3, y + 3), fill=(214, 200, 176, 255))
    d.line([(214, 330), (268, 222)], fill=(24, 19, 28, 255), width=26)  # the school telescope
    d.line([(236, 300), (206, 366)], fill=(24, 19, 28, 255), width=7)
    d.line([(236, 300), (268, 366)], fill=(24, 19, 28, 255), width=7)
    for x, top, wide in ((104, 206, 50), (162, 222, 42)):  # the teacher and his daughter
        d.ellipse((x - 17, top, x + 17, top + 36), fill=(30, 24, 32, 255))
        d.rounded_rectangle((x - wide // 2, top + 38, x + wide // 2, 372), 16, fill=(30, 24, 32, 255))
    for row in range(9):
        y = 392 + row * 28
        scribble(d, 22, y, 152, (86, 66, 56, 230), rng)
        scribble(d, 196, y, 152, (86, 66, 56, 230), rng)
    # The room's own light falls across the page.
    shade = Image.new("L", page.size, 0)
    ImageDraw.Draw(shade).rectangle((0, 0, 368, 150), fill=70)
    shade = shade.filter(ImageFilter.GaussianBlur(90))
    dark = Image.new("RGBA", page.size, (40, 30, 34, 255))
    dark.putalpha(shade)
    page.alpha_composite(dark)
    im = place(im, page, [(214.5, -2), (304, -2), (305, 164), (215.5, 165)])

    # Headings on the yellow notes: plain strokes instead of near-letters.
    note = Image.new("RGBA", (260, 40), (190, 143, 66, 255))
    scribble(ImageDraw.Draw(note), 10, 20, 236, (74, 52, 34, 255), rng, 7)
    im = place(im, note, [(888, 102), (957, 97), (957.5, 108), (888.5, 113)])
    foot = Image.new("RGBA", (260, 40), (186, 146, 88, 255))
    scribble(ImageDraw.Draw(foot), 10, 20, 236, (110, 80, 52, 255), rng, 5)
    im = place(im, foot, [(845, 260), (913, 259), (913, 269), (845, 270)])

    # The helmet's sticker.
    tag = Image.new("RGBA", (300, 210), (178, 166, 162, 255))
    d = ImageDraw.Draw(tag)
    d.text((150, 60), "อาสา", font=font(74), fill=(38, 30, 52, 255), anchor="mm")
    d.text((150, 146), "ท่าดาว", font=font(74), fill=(38, 30, 52, 255), anchor="mm")
    return place(im, tag, [(1044, 467), (1075, 474), (1071, 503), (1037.5, 494)])


def yard(im):
    # The number a boy will still know by heart ten years later.
    plate = Image.new("RGBA", (420, 230), (0, 0, 0, 0))
    d = ImageDraw.Draw(plate)
    d.rounded_rectangle((14, 14, 406, 216), 14, outline=(52, 60, 76, 235), width=6)
    d.text((210, 96), "มล 6000", font=font(98), fill=(34, 38, 54, 245), anchor="mm")
    d.text((210, 178), "กรุงเทพมหานคร", font=font(44), fill=(34, 38, 54, 235), anchor="mm")
    return place(im, plate, [(132.5, 604.8), (185, 607.5), (184, 637), (133, 635.5)], 0.4)


TOUCH = {"radio": radio, "yard": yard}
