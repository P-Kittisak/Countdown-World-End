"""Small corrections painted by code on the chosen pictures: real Thai lettering where the drawing had scribbles.

Positions are in the coordinates of the 1344x768 drawings; a larger picture is scaled to match.
"""
import re
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage as nd

FONTS = Path(__file__).resolve().parent.parent.parent / "node_modules" / "@fontsource"
BASE = 1344


def font(size, bold=True):
    return ImageFont.truetype("C:/Windows/Fonts/leelawdb.ttf" if bold else "C:/Windows/Fonts/leelawad.ttf", size)


UPPER, TONES = "ัิีึืํ", "่้๊๋์"


def words(d, at, text, font, anchor="la", **style):
    """Thai with its marks in the right storey. Without this a tone mark lands inside the vowel below it: สี่ reads as สี."""
    text = re.sub(f"([{TONES}])ำ", r"ำ\1", text)  # น้ำ is written ring first, then the tone above it
    flat, lifted = "", []
    for ch in text:
        if ch in TONES and flat and flat[-1] in UPPER + "ำ":
            lifted.append((flat[:-1] if flat[-1] == "ำ" else flat, ch))
        else:
            flat += ch
    left = at[0] - {"l": 0, "m": .5}[anchor[0]] * font.getlength(flat)
    d.text((left, at[1]), flat, font=font, anchor="l" + anchor[1], **style)
    for before, tone in lifted:
        d.text((left + font.getlength(before), at[1] - font.size * .2), tone, font=font, anchor="l" + anchor[1], **style)


def place(im, patch, quad, soften=0.6):
    """Lay a flat patch over a tilted four-corner shape: top left, top right, bottom right, bottom left."""
    k = im.width / BASE
    quad = [(x * k, y * k) for x, y in quad]
    # Shrink most of the way first: otherwise the small marks of Thai letters fall between the pixels.
    side = lambda a, b: float(np.hypot(b[0] - a[0], b[1] - a[1]))
    shrink = min(patch.width / max(side(quad[0], quad[1]), side(quad[3], quad[2])), patch.height / max(side(quad[0], quad[3]), side(quad[1], quad[2])))
    if shrink > 1.4:
        patch = patch.resize((round(patch.width * 1.4 / shrink), round(patch.height * 1.4 / shrink)), Image.LANCZOS)
    w, h = patch.size
    rows, right = [], []
    for (x, y), (u, v) in zip(quad, [(0, 0), (w, 0), (w, h), (0, h)]):
        rows += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        right += [u, v]
    coeffs = np.linalg.solve(np.array(rows, float), np.array(right, float))
    layer = patch.transform(im.size, Image.PERSPECTIVE, coeffs, Image.BICUBIC, fillcolor=(255, 255, 255, 0) if patch.getpixel((0, 0)) == (255, 255, 255, 255) else None).filter(ImageFilter.GaussianBlur(soften))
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
    words(d, (20, 14), "ครูฟิสิกส์ไทยพบ", font=font(46), fill=ink)
    words(d, (20, 68), "ดาวเคราะห์น้อย", font=font(48), fill=ink)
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
    words(d, (150, 60), "อาสา", font=font(74), fill=(38, 30, 52, 255), anchor="mm")
    words(d, (150, 146), "ท่าดาว", font=font(74), fill=(38, 30, 52, 255), anchor="mm")
    return place(im, tag, [(1044, 467), (1075, 474), (1071, 503), (1037.5, 494)])


def number_plate(back=None):
    """The number a boy will still know by heart ten years later."""
    plate = Image.new("RGBA", (420, 230), back or (0, 0, 0, 0))
    d = ImageDraw.Draw(plate)
    d.rounded_rectangle((14, 14, 406, 216), 14, outline=(52, 60, 76, 235), width=6)
    words(d, (210, 96), "มล 6000", font=font(98), fill=(34, 38, 54, 245), anchor="mm")
    words(d, (210, 178), "กรุงเทพมหานคร", font=font(44), fill=(34, 38, 54, 235), anchor="mm")
    return plate


def yard(im):
    return place(im, number_plate(), [(132.5, 604.8), (185, 607.5), (184, 637), (133, 635.5)], 0.4)


def cross(im):
    return place(im, number_plate((206, 200, 200, 255)), [(166.6, 632), (216.4, 632.6), (216.2, 651.4), (166.8, 651.4)], 0.5)


def multiply(im, patch, quad):
    """Like place(), but as ink: the light and the shadows on the surface stay."""
    ink = place(Image.new("RGB", im.size, "white"), patch.convert("RGBA"), quad, 0.5)
    return Image.fromarray((np.asarray(im).astype(np.float32) * np.asarray(ink) / 255).round().astype("uint8"))


def stand(im):
    """The map on the board is the one the player solves: same places, same alleys, read from the game itself."""
    im = cleared(im, [(-2, 66), (404, 157), (404, 527), (-2, 616)], 17)

    source = (Path(__file__).resolve().parents[2] / "src/story/thadao-map.ts").read_text(encoding="utf8")
    places = {n: (t, int(x), int(y)) for n, t, x, y in re.findall(r"(\w+): \{ name: '([^']+)', wide: \[(\d+), (\d+)\]", source)}
    roads = re.findall(r"a: '(\w+)', b: '(\w+)'(, shuts)?", source)
    paper = Image.new("RGB", (2000, 1160), "white")
    d = ImageDraw.Draw(paper)
    ink, red = (44, 58, 120), (196, 60, 46)
    d.line([(1920, 0), (1880, 300), (1930, 640), (1890, 1160)], fill=(120, 170, 196), width=34)
    for a_, b_, shuts in roads:
        (ax, ay), (bx, by) = ((places[p][1] * 2, places[p][2] * 2) for p in (a_, b_))
        if shuts:
            d.line([(ax, ay), (bx, by)], fill=ink, width=9)
        else:
            for t in np.arange(0, 1, .09):
                d.line([(ax + (bx - ax) * t, ay + (by - ay) * t), (ax + (bx - ax) * (t + .05), ay + (by - ay) * (t + .05))], fill=red, width=9)
    for name, x, y in places.values():
        d.ellipse((2 * x - 21, 2 * y - 21, 2 * x + 21, 2 * y + 21), fill="white", outline=ink, width=8)
        words(d, (2 * x, 2 * y + 62), name, font=font(58), fill=ink, anchor="mm", stroke_width=9, stroke_fill="white")
    return multiply(im, paper, [(2, 86), (398, 176), (398, 508), (2, 588)])


def control(im):
    """Enamel letters that many hands have wiped."""
    sign = Image.new("RGBA", (800, 460), (0, 0, 0, 0))
    d = ImageDraw.Draw(sign)
    for y, line in ((110, "น้ำสองข้างเท่ากัน"), (270, "บานถึงจะขยับ")):
        words(d, (400, y), line, font=font(104), fill=(46, 58, 92, 225), anchor="mm")
    d.line([(250, 384), (550, 384)], fill=(150, 62, 48, 200), width=9)
    rng = np.random.default_rng(3)
    a = np.asarray(sign).astype(np.float32).copy()
    worn = nd.gaussian_filter(rng.standard_normal(a.shape[:2]), 5)
    a[..., 3] *= np.clip(1.15 - np.clip(worn / worn.std() - .7, 0, 1) * .9, 0, 1)
    return place(im, Image.fromarray(a.round().astype("uint8"), "RGBA"), [(634, 170), (798, 170), (798, 264), (634, 264)], 0.5)


def edge(im):
    """No brand on the bottle: a blue band with a jasmine flower."""
    label = Image.new("RGBA", (420, 330), (0, 0, 0, 0))
    d = ImageDraw.Draw(label)
    d.rectangle((0, 26, 420, 304), fill=(38, 150, 206, 255))
    d.rectangle((0, 26, 60, 304), fill=(30, 122, 178, 255))
    d.rectangle((330, 26, 420, 304), fill=(74, 184, 228, 255))
    for turn in range(5):
        angle = np.radians(turn * 72 - 90)
        x, y = 200 + 46 * np.cos(angle), 165 + 46 * np.sin(angle)
        d.ellipse((x - 33, y - 33, x + 33, y + 33), fill=(240, 250, 255, 255))
    d.ellipse((180, 145, 220, 185), fill=(255, 224, 150, 255))
    label = label.filter(ImageFilter.GaussianBlur(5))
    return place(im, label, [(403.4, 611.5), (443.2, 611.5), (443.2, 643.5), (403.4, 643.5)], 0.6)


def lock(im):
    """The monk's boat, small and far, waiting outside the gate."""
    boat = Image.new("RGBA", (720, 420), (0, 0, 0, 0))
    glow = Image.new("RGBA", boat.size, (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse((430, 20, 690, 280), fill=(255, 214, 140, 90))
    g.polygon([(520, 262), (600, 262), (618, 410), (500, 410)], fill=(255, 208, 130, 120))
    boat.alpha_composite(glow.filter(ImageFilter.GaussianBlur(26)))
    d = ImageDraw.Draw(boat)
    d.ellipse((60, 246, 640, 330), fill=(20, 34, 78, 110))
    d.polygon([(40, 190), (170, 236), (470, 236), (660, 176), (600, 278), (130, 284)], fill=(38, 28, 44, 255))
    for x, size in ((210, 26), (270, 26), (330, 26), (410, 36)):  # three novices and one old monk
        d.pieslice((x - size, 236 - size * 3, x + size, 236 + size * 3), 180, 360, fill=(206, 108, 44, 255))
        d.ellipse((x - size * .58, 236 - size * 4, x + size * .58, 236 - size * 2.8), fill=(178, 128, 104, 255))
    d.line([(560, 210), (560, 136)], fill=(30, 24, 38, 255), width=8)
    d.ellipse((542, 112, 578, 148), fill=(255, 238, 186, 255))
    return place(im, boat, [(182, 438), (250, 438), (250, 477.7), (182, 477.7)], 0.5)


def cleared(im, board, size):
    """Thin dark marks inside a four-cornered area vanish; large stains, light and shade stay."""
    k = im.width / BASE
    shape = Image.new("L", im.size, 0)
    ImageDraw.Draw(shape).polygon([(x * k, y * k) for x, y in board], fill=255)
    a, wide = np.asarray(im), round(size * k)
    y, x = np.ogrid[-(wide // 2):wide // 2 + 1, -(wide // 2):wide // 2 + 1]
    round_ = x * x + y * y <= (wide / 2) ** 2  # square brushes leave square edges on stains
    clean = np.stack([nd.grey_closing(a[..., c], footprint=round_) for c in range(3)], -1)
    return Image.composite(Image.fromarray(clean).filter(ImageFilter.GaussianBlur(1.2 * k)), im, shape.filter(ImageFilter.GaussianBlur(k)))


def bank(im):
    """A gauge that can be read: the river stands a metre and a half above the canal. And the line of the great flood."""
    im = cleared(im, [(177, 118), (362, 202), (362, 549), (179, 625)], 13)
    face = Image.new("RGB", (520, 1300), "white")
    d = ImageDraw.Draw(face)
    ink, red = (36, 44, 60), (184, 58, 46)
    level = lambda metres: 1180 - metres * 360  # three metres on the board
    d.line([(70, level(3)), (70, level(0))], fill=ink, width=8)
    for n in range(31):
        y = level(n / 10)
        d.line([(70, y), (70 + (64 if n % 5 == 0 else 32), y)], fill=ink, width=8 if n % 5 == 0 else 5)
        if n % 5 == 0 and n:
            words(d, (150, y), f"{n / 10:.1f}", font=font(74), fill=ink, anchor="lm")
    for name, metres in (("แม่น้ำ", 2), ("คลอง", .5)):
        y = level(metres)
        d.polygon([(300, y), (344, y - 30), (344, y + 30)], fill=red)
        d.line([(70, y), (300, y)], fill=red, width=7)
        words(d, (356, y), name, font=font(66), fill=red, anchor="lm")
    im = multiply(im, face, [(181, 124), (357, 206), (357, 540), (184, 616)])

    # Faded paint along the wall, running to where the wall ends.
    k, end = im.width / BASE, (719, 419)
    line = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(line)
    at = lambda x: 275.5 + (end[1] - 275.5) * x / end[0]
    for x0, x1 in ((0, 169), (366, 690)):
        thick = lambda x: 5.2 * (1 - x / end[0])
        d.polygon([(x * k, (at(x) + s * thick(x)) * k) for x, s in ((x0, -1), (x1, -1), (x1, 1), (x0, 1))], fill=(158, 200, 226, 190))
    a = np.asarray(line).astype(np.float32).copy()
    worn = nd.gaussian_filter(np.random.default_rng(5).standard_normal(a.shape[:2]), 2.4 * k)
    a[..., 3] *= np.clip(1.1 - np.clip(worn / worn.std() - .2, 0, 1), .12, 1)
    out = im.convert("RGBA")
    out.alpha_composite(Image.fromarray(a.round().astype("uint8"), "RGBA").filter(ImageFilter.GaussianBlur(.5 * k)))
    label = Image.new("RGBA", (1000, 150), (170, 208, 230, 0))
    words(ImageDraw.Draw(label), (0, 78), "ระดับน้ำ คืนน้ำท่วมใหญ่", font=font(96), fill=(170, 208, 230, 200), anchor="lm")
    x0, x1 = 376, 556
    high = lambda x: 31 * (1 - x / end[0]) / (1 - x0 / end[0])
    return place(out.convert("RGB"), label, [(x0, at(x0) - high(x0) - 4), (x1, at(x1) - high(x1) - 3), (x1, at(x1) - 3), (x0, at(x0) - 4)], 0.5)


def quiet(im):
    """A stray dash that the larger redraw left on the orange band."""
    if im.width == BASE:
        return im
    im.paste(im.getpixel((704, 602)), (687, 605, 723, 614))     # the seam's own outline starts at 614
    return im


TOUCH = {"cg-quiet": quiet, "bank": bank, "radio": radio, "yard": yard, "cross": cross, "stand": stand, "control": control, "edge": edge, "lock": lock}
