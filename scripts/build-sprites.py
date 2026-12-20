#!/usr/bin/env python3
"""Fit cleaned character art to 40x64 sprites, quantize, outline."""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
HER_SRC = Path(
    "/Users/felixpang/.cursor/projects/Users-felixpang-merry-christmas/assets/her-sprite-src.jpg"
)
HIM_SRC = Path(
    "/Users/felixpang/.cursor/projects/Users-felixpang-merry-christmas/assets/him-sprite-src.jpg"
)
OUT = ROOT / "assets"

CHAR_PAL = [
    (0x3A, 0x24, 0x1C),
    (0xF7, 0xEF, 0xE0),
    (0x8F, 0x2B, 0x26),
    (0xC4, 0x48, 0x3A),
    (0xE8, 0xB8, 0x92),
    (0xC9, 0x8F, 0x68),
    (0x5A, 0x3A, 0x28),
    (0x4A, 0x32, 0x24),
    (0xF2, 0xC8, 0x79),
    (0xC9, 0x9A, 0x4A),
    (0x12, 0x2A, 0x40),
    (0xE7, 0xEE, 0xF2),
    (0xB4, 0x58, 0x2F),
    (0x6B, 0x4A, 0x32),
]
OUTLINE = CHAR_PAL[0]


def dist2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2


def nearest(rgb):
    best = CHAR_PAL[0]
    best_d = dist2(rgb, best)
    for colour in CHAR_PAL[1:]:
        d = dist2(rgb, colour)
        if d < best_d:
            best = colour
            best_d = d
    return best


def is_mint(rgb):
    r, g, b = rgb
    return g > 140 and g > r + 20 and g > b + 10


def cut_character(path):
    src = Image.open(path).convert("RGBA")
    px = src.load()
    w, h = src.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if is_mint((r, g, b)):
                px[x, y] = (0, 0, 0, 0)
    bbox = src.getbbox()
    crop = src.crop(bbox)
    scale_h = 62
    scale_w = max(1, round(crop.width * scale_h / crop.height))
    if scale_w > 38:
        scale_w = 38
        scale_h = max(1, round(crop.height * scale_w / crop.width))
    fitted = crop.resize((scale_w, scale_h), Image.NEAREST)
    canvas = Image.new("RGBA", (40, 64), (0, 0, 0, 0))
    ox = (40 - scale_w) // 2
    oy = 64 - scale_h - 1
    canvas.paste(fitted, (ox, oy), fitted)
    return canvas


def quantize_and_outline(im):
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 128:
                px[x, y] = (0, 0, 0, 0)
                continue
            if r < 28 and g < 28 and b < 28:
                px[x, y] = OUTLINE + (255,)
            else:
                px[x, y] = nearest((r, g, b)) + (255,)
    src = im.copy()
    sp = src.load()
    for y in range(h):
        for x in range(w):
            if sp[x, y][3] >= 128:
                continue
            edge = False
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                xx, yy = x + dx, y + dy
                if 0 <= xx < w and 0 <= yy < h and sp[xx, yy][3] >= 128:
                    edge = True
                    break
            if edge:
                px[x, y] = OUTLINE + (255,)
    return im


def main():
    her = quantize_and_outline(cut_character(HER_SRC))
    him = quantize_and_outline(cut_character(HIM_SRC))
    OUT.mkdir(parents=True, exist_ok=True)
    her.save(OUT / "her.png")
    him.save(OUT / "him.png")
    sheet = Image.new("RGBA", (80, 64), (0, 0, 0, 0))
    sheet.paste(her, (0, 0), her)
    sheet.paste(him, (40, 0), him)
    sheet.save(OUT / "sprites.png")
    preview = Image.new("RGB", (88, 68), (0xC5, 0xD4, 0xDC))
    preview.paste(her, (2, 2), her)
    preview.paste(him, (46, 2), him)
    preview.resize((352, 272), Image.NEAREST).save(ROOT / ".audit" / "sprites-4x.png")
    print("her", her.size, "him", him.size)


if __name__ == "__main__":
    main()
