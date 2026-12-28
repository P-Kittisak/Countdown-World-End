"""Put screenshots side by side on one sheet. Usage: python art/tools/look.py out.jpg columns shot.jpg ..."""
import sys

from PIL import Image

cols = int(sys.argv[2])
ims = [Image.open(p).convert("RGB") for p in sys.argv[3:]]
w, h = max(i.width for i in ims), max(i.height for i in ims)
rows = -(-len(ims) // cols)
sheet = Image.new("RGB", (cols * (w + 8), rows * (h + 8)), (120, 120, 120))
for n, im in enumerate(ims):
    sheet.paste(im, (n % cols * (w + 8), n // cols * (h + 8)))
sheet.thumbnail((2000, 2000), Image.LANCZOS)
sheet.save(sys.argv[1], quality=88)
print(sheet.size)
