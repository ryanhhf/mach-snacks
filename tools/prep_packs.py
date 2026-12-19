#!/usr/bin/env python3
"""
Offline pack texture preparation pipeline for Mach Crunch Experience.

Usage:
    python tools/prep_packs.py --input raw_packs/ --output public/packs/

Requires Pillow (`pip install pillow numpy`).
Cleans raw pack photos/shots into flat 1024x1536 JPG textures with
background removal, pillow unwarping, and crimped top/bottom seal strips
matching the 3D geometry in `src/three/bag.js`.
"""

import argparse
from pathlib import Path

try:
    from PIL import Image, ImageOps, ImageFilter
    import numpy as np
except ImportError:
    Image = None
    np = None

TARGET_W = 1024
TARGET_H = 1536
SEAL_PX = 84


def remove_white_backdrop(img: "Image.Image", threshold: int = 240) -> "Image.Image":
    rgba = img.convert("RGBA")
    arr = np.array(rgba)
    rgb = arr[:, :, :3]
    mask = (rgb[:, :, 0] > threshold) & (rgb[:, :, 1] > threshold) & (rgb[:, :, 2] > threshold)
    arr[mask, 3] = 0
    bbox = Image.fromarray(arr).getbbox()
    if bbox:
        return Image.fromarray(arr).crop(bbox)
    return Image.fromarray(arr)


def unwarp_pillow_pack(img: "Image.Image") -> "Image.Image":
    # Resize to target interior dimensions and blend edge-to-edge seal bands
    interior_h = TARGET_H - SEAL_PX * 2
    body = img.convert("RGB").resize((TARGET_W, interior_h), Image.Resampling.LANCZOS)

    canvas = Image.new("RGB", (TARGET_W, TARGET_H))
    canvas.paste(body, (0, SEAL_PX))

    # Mirror top & bottom edges into crimped seal margins
    top_strip = body.crop((0, 0, TARGET_W, SEAL_PX))
    top_strip = ImageOps.flip(top_strip).filter(ImageFilter.GaussianBlur(1.5))
    bot_strip = body.crop((0, interior_h - SEAL_PX, TARGET_W, interior_h))
    bot_strip = ImageOps.flip(bot_strip).filter(ImageFilter.GaussianBlur(1.5))

    canvas.paste(top_strip, (0, 0))
    canvas.paste(bot_strip, (0, TARGET_H - SEAL_PX))
    return canvas


def process_folder(input_dir: Path, output_dir: Path) -> None:
    if Image is None or np is None:
        raise SystemExit("Please install pillow and numpy: pip install pillow numpy")

    output_dir.mkdir(parents=True, exist_ok=True)
    exts = {".jpg", ".jpeg", ".png", ".webp"}
    files = [p for p in sorted(input_dir.iterdir()) if p.suffix.lower() in exts]
    if not files:
        print(f"No images found in {input_dir}")
        return

    for path in files:
        img = Image.open(path)
        if "shot" in path.stem.lower():
            img = remove_white_backdrop(img)
        flat = unwarp_pillow_pack(img)
        out_path = output_dir / f"{path.stem.replace('-shot', '').replace('-photo', '')}.jpg"
        flat.save(out_path, quality=92, optimize=True)
        print(f"Exported {out_path} ({TARGET_W}x{TARGET_H})")


def main() -> None:
    parser = argparse.ArgumentParser(description="Prepare 1024x1536 Mach pack textures.")
    parser.add_argument("--input", type=Path, default=Path("raw_packs"))
    parser.add_argument("--output", type=Path, default=Path("public/packs"))
    args = parser.parse_args()
    process_folder(args.input, args.output)


if __name__ == "__main__":
    main()
