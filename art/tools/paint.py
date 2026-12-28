"""Draw something new into one part of a finished picture; every pixel outside the mask stays as it is.

Usage: python art/tools/paint.py <name> [takes]     Settings: art/paint.json     Server: COMFY_URL
Takes land in art/output/paint/<name>-<take>.png.
       python art/tools/paint.py <name> <take> --patch     covers small marks on a take with the flat colour beside them: <name>-final.png
"""
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
from faces import call, fetch, node, upload  # noqa: E402

ART = Path(__file__).resolve().parent.parent


def prepare(im, cfg):
    """Lay a rough start under the redraw: flat shapes over what must go, then cut-outs of figures the game already has."""
    big = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    for f in cfg.get("fill", []):
        ImageDraw.Draw(big).polygon([(x * 2, y * 2) for x, y in f["poly"]], fill=tuple(f["colour"]))
    for s in cfg.get("stick", []):
        cut = Image.open(ART.parent / "public" / "art" / "people" / s["figure"]).convert("RGBA")
        shape = Image.new("L", cut.size, 0)
        ImageDraw.Draw(shape).polygon([tuple(p) for p in s["poly"]], fill=255)
        if "skin" in s:  # a face drawn in flat studio light takes the tan of the people already in the picture
            px = np.asarray(cut).astype(np.float32).copy()
            warm = px[..., 0] - px[..., 2]
            hit = (px[..., 0] > 185) & (warm > 18) & (warm < 76) & (px[..., 1] < px[..., 0] - 8)
            px[hit, :3] *= np.array(s["skin"])
            cut = Image.fromarray(px.round().astype("uint8"), "RGBA")
        r, g, b, a = cut.split()
        r, g, b = (c.point(lambda v, t=t: round(v * t)) for c, t in zip((r, g, b), s.get("tint", (1, 1, 1))))
        cut = Image.merge("RGBA", (r, g, b, Image.composite(a, Image.new("L", a.size, 0), shape))).crop(shape.getbbox())
        k = s["scale"] * 2
        cut = cut.resize((round(cut.width * k), round(cut.height * k)), Image.LANCZOS)
        x, y = s["to"]
        big.paste(cut, (x * 2, y * 2), cut)
    # The tailgate and anything else in front goes back on top.
    out = big.resize(im.size, Image.LANCZOS)
    for poly in cfg.get("front", []):
        front = Image.new("L", im.size, 0)
        ImageDraw.Draw(front).polygon([tuple(p) for p in poly], fill=255)
        out.paste(im, (0, 0), front)
    return out


def patch(im, patches):
    """Small shapes in the exact colour of a point nearby, for flat areas where a redraw would be too much."""
    for p in patches:
        shape = Image.new("L", (im.width * 4, im.height * 4), 0)
        ImageDraw.Draw(shape).polygon([(x * 4, y * 4) for x, y in p["poly"]], fill=255)
        im.paste(im.getpixel(tuple(p["from"])), (0, 0), shape.resize(im.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(p.get("soft", .7))))
    return im


def main():
    name, takes = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 3
    cfg = json.loads((ART / "paint.json").read_text(encoding="utf8"))[name]
    if "--patch" in sys.argv:
        # Without a crop there was no redraw: the marks are covered on the drawing itself.
        out = ART / "output" / "paint"
        source = out / f"{name}-{takes}.png" if "crop" in cfg else ART / cfg["image"]
        patch(Image.open(source).convert("RGB"), cfg["patch"]).save(out / f"{name}-final.png")
        return
    im = Image.open(ART / cfg["image"]).convert("RGB")
    x, y, w, h = cfg["crop"]
    k = (1024 * 1024 / (w * h)) ** 0.5
    big = (round(w * k / 16) * 16, round(h * k / 16) * 16)
    crop = im.crop((x, y, x + w, y + h))
    start = prepare(im, cfg)
    start.save(ART / "output" / f"paint-{name}-start.png")
    if "--start" in sys.argv:
        return
    mask = Image.new("L", (w * 4, h * 4), 0)
    ImageDraw.Draw(mask).polygon([((px - x) * 4, (py - y) * 4) for px, py in cfg["mask"]], fill=255)
    picture = upload(start.crop((x, y, x + w, y + h)).resize(big, Image.LANCZOS), f"cwe-{name}.png")
    area = upload(mask.resize(big, Image.LANCZOS).convert("RGB"), f"cwe-{name}-mask.png")
    paste = mask.resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(cfg.get("feather", 2.5)))
    jobs = []
    for take in range(takes):
        graph = {
            "unet": node("UNETLoader", unet_name="anima-aesthetic-v1.1.safetensors", weight_dtype="default"),
            "clip": node("CLIPLoader", clip_name="qwen_3_06b_base.safetensors", type="stable_diffusion", device="default"),
            "vae": node("VAELoader", vae_name="qwen_image_vae.safetensors"),
            "image": node("LoadImage", image=picture),
            "mask": node("LoadImageMask", image=area, channel="red"),
            "pos": node("CLIPTextEncode", clip=["clip", 0], text=cfg["prompt"]),
            "neg": node("CLIPTextEncode", clip=["clip", 0], text=cfg["negative"]),
            "encoded": node("VAEEncode", pixels=["image", 0], vae=["vae", 0]),
            "latent": node("SetLatentNoiseMask", samples=["encoded", 0], mask=["mask", 0]),
            "sample": node("KSampler", model=["unet", 0], positive=["pos", 0], negative=["neg", 0], latent_image=["latent", 0],
                           seed=cfg.get("seed", 1) + take, steps=30, cfg=4.5, sampler_name="er_sde", scheduler="simple", denoise=cfg.get("denoise", 1)),
            "decode": node("VAEDecode", samples=["sample", 0], vae=["vae", 0]),
            "save": node("PreviewImage", images=["decode", 0]),
        }
        jobs.append(json.loads(call("/api/prompt", json.dumps({"prompt": graph, "front": True}).encode(), {"Content-Type": "application/json"}))["prompt_id"])
    out = ART / "output" / "paint"
    out.mkdir(parents=True, exist_ok=True)
    for take, job in enumerate(jobs, 1):
        done = im.copy()
        done.paste(Image.composite(fetch(job).resize((w, h), Image.LANCZOS), crop, paste), (x, y))
        done.save(out / f"{name}-{take}.png")
        print(f"{name}-{take}", flush=True)


if __name__ == "__main__":
    main()
