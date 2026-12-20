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
    # The original plume drifted left of the chimney; keep the moon out of this box.
    seeds = [(x, y) for y in range(0, 46) for x in range(55, 112) if px[x, y] == smoke]
    mask = set(seeds)
    for _ in range(2):
        grown = set()
        for x, y in mask:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                xx, yy = x + dx, y + dy
                if 55 <= xx <= 111 and 0 <= yy <= 42:
                    grown.add((xx, yy))
        mask |= grown
    for x, y in mask:
        if y < 43:
            px[x, y] = sky
    # Mixed gold and brown flecks inside the leftover left plume.
    for y in range(0, 43):
        for x in range(55, 81):
            if px[x, y] != sky:
                px[x, y] = sky
    return im


def clear_sky_snow(im):
    """Remove baked sky specks so pixelfx snow can fall on a clean night plate."""
    px = im.load()
    w, h = im.size
    sky = (0x0A, 0x15, 0x26)
    night = (0x12, 0x2A, 0x40)
    snow = {(0xE7, 0xEE, 0xF2), (0xC5, 0xD4, 0xDC)}
    seen = set()
    clear = set()
    for y in range(h):
        for x in range(w):
            if (x, y) in seen or px[x, y] not in snow:
                continue
            stack = [(x, y)]
            seen.add((x, y))
            cells = []
            while stack:
                cx, cy = stack.pop()
                cells.append((cx, cy))
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        xx, yy = cx + dx, cy + dy
                        if 0 <= xx < w and 0 <= yy < h and (xx, yy) not in seen and px[xx, yy] in snow:
                            seen.add((xx, yy))
                            stack.append((xx, yy))
            if len(cells) > 8:
                continue
            sky_n = tot = 0
            for cx, cy in cells:
                for dy in range(-2, 3):
                    for dx in range(-2, 3):
                        xx, yy = cx + dx, cy + dy
                        if 0 <= xx < w and 0 <= yy < h:
                            tot += 1
                            if px[xx, yy] in (sky, night) or px[xx, yy] in snow:
                                sky_n += 1
            if tot and sky_n / tot >= 0.7:
                clear.update(cells)
    grown = set(clear)
    for x, y in list(clear):
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                xx, yy = x + dx, y + dy
                if not (0 <= xx < w and 0 <= yy < h):
                    continue
                if px[xx, yy] in (sky, night) or (xx, yy) in grown:
                    continue
                sky_n = tot = 0
                for oy in (-1, 0, 1):
                    for ox in (-1, 0, 1):
                        ax, ay = xx + ox, yy + oy
                        if 0 <= ax < w and 0 <= ay < h:
                            tot += 1
                            if px[ax, ay] in (sky, night) or (ax, ay) in clear:
                                sky_n += 1
                if tot and sky_n / tot >= 0.7:
                    grown.add((xx, yy))
    for x, y in grown:
        px[x, y] = sky
    for y in range(h):
        for x in range(w):
            if px[x, y] not in ((0x8F, 0xB0, 0xC0), (0xC5, 0xD4, 0xDC), (0xE7, 0xEE, 0xF2)):
                continue
            sky_n = tot = 0
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < w and 0 <= yy < h:
                        tot += 1
                        if px[xx, yy] == sky:
                            sky_n += 1
            if sky_n >= 18:
                px[x, y] = sky
    for y in range(h):
        for x in range(w):
            if px[x, y] == sky:
                continue
            sky_n = 0
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < w and 0 <= yy < h and px[xx, yy] == sky:
                        sky_n += 1
            if sky_n >= 20:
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
    world = clear_sky_snow(world)
    world.save(OUT_WORLD)
    print(f"2048 plate {plate_2048.size} colours {len(plate_2048.getcolors(500000) or [])}")
    print(f"world plate {world.size} colours {len(world.getcolors(50000) or [])}")


if __name__ == "__main__":
    main()
