"""Lay cut-outs on a dark ground, enlarged, to look for flaws. Usage: python art/tools/sheet.py out.png name:x0,y0,x1,y1[:scale] ..."""
import sys
from pathlib import Path

from PIL import Image

PEOPLE = Path(__file__).resolve().parent.parent.parent / "public" / "art" / "people"
tiles = []
for spec in sys.argv[2:]:
    name, box, *k = spec.split(":")
    im = Image.open(PEOPLE / f"{name}.webp").convert("RGBA")
    ground = Image.new("RGBA", im.size, (36, 25, 54, 255))
    ground.alpha_composite(im)
    part = ground.convert("RGB").crop(tuple(map(int, box.split(","))))
    scale = float(k[0]) if k else 1
    tiles.append(part.resize((round(part.width * scale), round(part.height * scale)), Image.LANCZOS))
sheet = Image.new("RGB", (sum(t.width + 8 for t in tiles), max(t.height for t in tiles)), (90, 90, 90))
x = 0
for t in tiles:
    sheet.paste(t, (x, 0))
    x += t.width + 8
sheet.save(sys.argv[1])
print(sheet.size)
