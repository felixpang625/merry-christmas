#!/usr/bin/env python3
"""Export the cleaned environment plate at 2048 wide, then downsample once."""

from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(
    "/Users/felixpang/.cursor/projects/Users-felixpang-merry-christmas/assets/"
    "environment-plate.jpg"
)
OUT_2048 = ROOT / "assets" / "plate-2048.png"
OUT_WORLD = ROOT / "assets" / "plate.png"

PALETTE = [
    (0x0A, 0x15, 0x26),
    (0x12, 0x2A, 0x40),
    (0xE7, 0xEE, 0xF2),
    (0xC5, 0xD4, 0xDC),
    (0x14, 0x34, 0x2A),
    (0x1F, 0x5A, 0x44),
    (0x6B, 0x4A, 0x32),
    (0x4A, 0x32, 0x24),
    (0x8F, 0x2B, 0x26),
    (0xC4, 0x48, 0x3A),
    (0xF7, 0xEF, 0xE0),
    (0xF2, 0xC8, 0x79),
    (0xC9, 0x9A, 0x4A),
    (0xE8, 0xB8, 0x92),
    (0x5A, 0x3A, 0x28),
    (0x3A, 0x24, 0x1C),
    (0xB4, 0x58, 0x2F),
    (0x8F, 0xB0, 0xC0),
]


def dist2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2


def nearest(rgb):
    best = PALETTE[0]
    best_d = dist2(rgb, best)
    for colour in PALETTE[1:]:
        d = dist2(rgb, colour)
        if d < best_d:
            best = colour
            best_d = d
    return best


def quantize(im):
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            px[x, y] = nearest(px[x, y])
    return im


def clear_chimney_smoke(im):
    """Remove the baked plume so the looping smoke sheet can sit on a clean plate."""
    px = im.load()
    sky = (0x0A, 0x15, 0x26)
    smoke = (0x8F, 0xB0, 0xC0)
    seeds = [(x, y) for y in range(0, 46) for x in range(76, 112) if px[x, y] == smoke]
    mask = set(seeds)
    for _ in range(2):
        grown = set()
        for x, y in mask:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                xx, yy = x + dx, y + dy
                if 76 <= xx <= 111 and 0 <= yy <= 42:
                    grown.add((xx, yy))
        mask |= grown
    for x, y in mask:
        if y < 43:
            px[x, y] = sky
    return im


def main():
    src = Image.open(SRC).convert("RGB")
    # 2048-wide master, nearest so the later downsample is the only reduction.
    plate_2048 = src.resize((2048, int(round(src.height * 2048 / src.width))), Image.NEAREST)
    plate_2048 = quantize(plate_2048)
    OUT_2048.parent.mkdir(parents=True, exist_ok=True)
    plate_2048.save(OUT_2048)

    # Crop island toward the edges and keep a short sky band with star and moon.
    w, h = plate_2048.size
    crop = plate_2048.crop((24, 48, w - 24, h - 16))
    world_w = 384
    world_h = max(1, round(crop.height * world_w / crop.width))
    world = crop.resize((world_w, world_h), Image.NEAREST)
    world = clear_chimney_smoke(world)
    world.save(OUT_WORLD)
    print(f"2048 plate {plate_2048.size} colours {len(plate_2048.getcolors(500000) or [])}")
    print(f"world plate {world.size} colours {len(world.getcolors(50000) or [])}")


if __name__ == "__main__":
    main()
