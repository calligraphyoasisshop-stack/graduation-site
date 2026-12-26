#!/usr/bin/env python3
"""
Standardize every catalogue image to a 3:4 portrait frame without cropping.

For each JPEG under `public/images/products/` and
`public/images/stole_types/`:

  - Images already at 3:4 are left untouched.
  - Any other image is scaled to fit a 1200x1600 canvas (no part cropped) and
    centered over a blurred, cover-scaled copy of itself so the whole original
    product photo stays visible and sharp.

Run from the repository root:

    python3 scripts/standardize_images.py
"""

from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
IMAGE_DIRS = [
    ROOT / "public" / "images" / "products",
    ROOT / "public" / "images" / "stole_types",
]

TARGET_W, TARGET_H = 1200, 1600  # exactly 3:4 portrait
TARGET_RATIO = TARGET_W / TARGET_H
RATIO_TOLERANCE = 1e-3
JPEG_QUALITY = 90


def is_target_ratio(width: int, height: int) -> bool:
    return abs((width / height) - TARGET_RATIO) < RATIO_TOLERANCE


def standardize(image: Image.Image) -> Image.Image:
    image = image.convert("RGB")

    # Fit the full source inside the target frame without cropping.
    scale = min(TARGET_W / image.width, TARGET_H / image.height)
    new_size = (
        max(1, round(image.width * scale)),
        max(1, round(image.height * scale)),
    )
    foreground = image.resize(new_size, Image.LANCZOS)

    # Blurred, cover-scaled background fills the remaining frame area.
    bg_scale = max(TARGET_W / image.width, TARGET_H / image.height)
    bg_size = (
        max(TARGET_W, round(image.width * bg_scale)),
        max(TARGET_H, round(image.height * bg_scale)),
    )
    background = image.resize(bg_size, Image.LANCZOS)
    left = (background.width - TARGET_W) // 2
    top = (background.height - TARGET_H) // 2
    background = background.crop((left, top, left + TARGET_W, top + TARGET_H))
    background = background.filter(ImageFilter.GaussianBlur(radius=40))

    offset = (
        (TARGET_W - foreground.width) // 2,
        (TARGET_H - foreground.height) // 2,
    )
    background.paste(foreground, offset)
    return background


def main() -> int:
    files = sorted(
        path
        for directory in IMAGE_DIRS
        for path in directory.rglob("*.jpeg")
        if path.is_file()
    )
    if not files:
        print("ERROR: no JPEG images found", file=sys.stderr)
        return 1

    processed_count = 0
    skipped_count = 0
    for path in files:
        with Image.open(path) as source:
            width, height = source.size
            if is_target_ratio(width, height):
                skipped_count += 1
                print(f"  keep  {path.relative_to(ROOT)} ({width}x{height})")
                continue
            result = standardize(source)

        result.save(path, "JPEG", quality=JPEG_QUALITY, optimize=True)
        processed_count += 1
        print(f"  write {path.relative_to(ROOT)} ({width}x{height} -> {TARGET_W}x{TARGET_H})")

    failures = 0
    for path in files:
        with Image.open(path) as image:
            if not is_target_ratio(*image.size):
                failures += 1
                print(f"  FAIL  {path.relative_to(ROOT)} is {image.width}x{image.height}", file=sys.stderr)

    print(
        f"Standardized {processed_count} image(s), kept {skipped_count} already-3:4 image(s)."
    )
    if failures:
        print(f"{failures} image(s) failed the 3:4 ratio check", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
