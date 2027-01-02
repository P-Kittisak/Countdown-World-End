"""Shows the small portraits exactly as the game crops them, from src/story/cast.ts. Usage: python art/tools/busts.py out.png"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
BOX = 300
cast = re.findall(r"(\w+): \{ name: '([^']+)'(?:, art: '([\w-]+)')?.*?bust: \[(\d+), (-?\d+), (-?\d+)\]", (ROOT / "src/story/cast.ts").read_text(encoding="utf8"))
sheet = Image.new("RGB", (6 * (BOX + 10), -(-len(cast) // 6) * (BOX + 30)), "white")
for n, (who, _, art, width, x, y) in enumerate(cast):
    file = ROOT / "public/art/people" / f"{art or who + '-neutral'}.webp"
    if not file.exists():
        print("waiting for", file.name)
        continue
    im = Image.open(file).convert("RGBA")
    w = BOX * int(width) / 100
    im = im.resize((round(w), round(im.height * w / im.width)), Image.LANCZOS)
    tile = Image.new("RGB", (BOX, BOX), (75, 58, 92))
    tile.paste(im, (round((BOX - im.width) * int(x) / 100), round((BOX - im.height) * int(y) / 100)), im)
    at = (n % 6 * (BOX + 10), n // 6 * (BOX + 30))
    sheet.paste(tile, at)
    ImageDraw.Draw(sheet).text((at[0] + 4, at[1] + BOX + 6), f"{who} {width} {x} {y}", fill="black")
sheet.save(sys.argv[1])
