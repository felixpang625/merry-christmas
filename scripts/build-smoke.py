#!/usr/bin/env python3
"""Hand-authored 8-frame chimney smoke sheet on the world grid."""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "smoke.png"
PREVIEW = ROOT / ".audit" / "smoke-4x.png"

FRAME_W = 40
FRAME_H = 48
# Local chimney-pot origin. World blit uses the same lock.
ORIGIN = (12, 43)
SMOKE_X = 81  # 93 - 12, chimney mouth on the world plate

PAL = {
    "b": (0x8F, 0xB0, 0xC0, 255),
    "c": (0xC5, 0xD4, 0xDC, 255),
    "d": (0x12, 0x2A, 0x40, 255),
    "e": (0xE7, 0xEE, 0xF2, 255),
}

# Each frame is a list of hard-edged puffs: (cx, cy, radius).
# Small at the pot, wider as the column rises, locked to ORIGIN.
FRAMES = [
    # 0 still plume
    [(12, 43, 1), (12, 40, 2), (11, 36, 2), (12, 32, 3), (13, 27, 3), (12, 22, 4), (11, 16, 5), (13, 10, 6), (12, 5, 6)],
    # 1 rise
    [(12, 43, 1), (12, 40, 2), (12, 36, 2), (13, 31, 3), (12, 26, 4), (11, 20, 4), (12, 14, 5), (14, 8, 6), (13, 3, 5)],
    # 2 top breaks
    [(12, 43, 1), (12, 40, 2), (11, 36, 2), (12, 31, 3), (13, 26, 3), (12, 21, 4), (11, 15, 5), (13, 9, 5), (10, 4, 3), (16, 3, 2)],
    # 3 upper puffs separate
    [(12, 43, 1), (12, 40, 2), (12, 36, 2), (11, 31, 3), (12, 26, 3), (13, 21, 4), (12, 15, 4), (10, 9, 4), (15, 6, 3), (12, 2, 2)],
    # 4 lean and swell
    [(12, 43, 1), (12, 40, 2), (13, 36, 2), (13, 31, 3), (12, 26, 4), (11, 20, 4), (12, 14, 5), (14, 8, 6), (15, 3, 5)],
    # 5 top dissipates
    [(12, 43, 1), (12, 40, 2), (11, 36, 2), (12, 31, 3), (13, 26, 3), (12, 21, 4), (11, 15, 5), (13, 10, 4), (12, 5, 3)],
    # 6 new column climbs
    [(12, 43, 1), (12, 40, 2), (12, 36, 2), (11, 32, 3), (12, 27, 3), (13, 22, 4), (12, 16, 5), (11, 10, 5), (13, 6, 4)],
    # 7 settle
    [(12, 43, 1), (12, 40, 2), (11, 36, 2), (12, 32, 3), (13, 27, 3), (12, 22, 4), (11, 16, 5), (13, 10, 6), (12, 4, 6)],
]


def paint_puff(px, cx, cy, radius):
    r2 = radius * radius
    for y in range(cy - radius, cy + radius + 1):
        for x in range(cx - radius, cx + radius + 1):
            if not (0 <= x < FRAME_W and 0 <= y < FRAME_H):
                continue
            dx = x - cx
            dy = y - cy
            if dx * dx + dy * dy > r2:
                continue
            # Two-tone ramp: light on the upper-left, body elsewhere.
            if dx + dy < -radius // 2:
                px[x, y] = PAL["c"]
            else:
                px[x, y] = PAL["b"]


def paint_frame(puffs):
    im = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    px = im.load()
    for cx, cy, radius in puffs:
        paint_puff(px, cx, cy, radius)
    return lock_origin(im)


def lock_origin(im):
    px = im.load()
    bottoms = [
        x
        for y in range(FRAME_H - 1, -1, -1)
        for x in range(FRAME_W)
        if px[x, y][3]
    ]
    if not bottoms:
        raise SystemExit("empty smoke frame")
    # Use the lowest occupied row as the chimney stem.
    stem_y = max(y for y in range(FRAME_H) for x in range(FRAME_W) if px[x, y][3])
    stem_xs = [x for x in range(FRAME_W) if px[x, stem_y][3]]
    stem_x = stem_xs[len(stem_xs) // 2]
    dx = ORIGIN[0] - stem_x
    dy = ORIGIN[1] - stem_y
    if dx == 0 and dy == 0:
        return im
    shifted = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    shifted.paste(im, (dx, dy), im)
    return shifted


def main():
    if len(FRAMES) != 8:
        raise SystemExit("need 8 frames")
    sheet = Image.new("RGBA", (FRAME_W * 8, FRAME_H), (0, 0, 0, 0))
    frames = [paint_frame(rows) for rows in FRAMES]
    for i, frame in enumerate(frames):
        sheet.paste(frame, (i * FRAME_W, 0), frame)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(OUT)

    plate = Image.open(ROOT / "assets" / "plate.png").convert("RGBA")
    preview = Image.new("RGB", (FRAME_W * 8 * 4, FRAME_H * 4), (0x0A, 0x15, 0x26))
    for i, frame in enumerate(frames):
        comp = plate.copy()
        comp.paste(frame, (SMOKE_X, 0), frame)
        crop = comp.crop((70, 0, 150, 56)).resize((320, 224), Image.NEAREST)
        preview.paste(crop, (i * 320 if i < 4 else (i - 4) * 320, 0 if i < 4 else 224))
    # two-row preview
    preview = Image.new("RGB", (320 * 4, 224 * 2), (0x0A, 0x15, 0x26))
    for i, frame in enumerate(frames):
        comp = plate.copy()
        comp.paste(frame, (SMOKE_X, 0), frame)
        crop = comp.crop((70, 0, 150, 56)).resize((320, 224), Image.NEAREST)
        preview.paste(crop, ((i % 4) * 320, (i // 4) * 224))
    PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    preview.save(PREVIEW)
    print(f"wrote {OUT} {sheet.size}")
    print(f"origin {ORIGIN} world {(SMOKE_X + ORIGIN[0], ORIGIN[1])}")


if __name__ == "__main__":
    main()
