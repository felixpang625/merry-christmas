#!/usr/bin/env python3
"""Paint the baked fireplace flames out of the interior plate so the campfire can sit in the hearth."""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "assets" / "interior.png"
OUT = ROOT / "assets" / "interior.png"
BACKUP = ROOT / ".audit" / "interior-with-fire.png"

# Inner opening, inside the brick jambs and above the grate.
X0, X1 = 128, 191
Y0, Y1 = 103, 133
HEARTH = (72, 8, 10)


def is_flame(rgb):
    r, g, b = rgb
    # Hot cores and the cooler red wash on the back wall.
    return r > 90 and r > g + 20 and r > b + 20


def main():
    plate = Image.open(SRC).convert("RGB")
    BACKUP.parent.mkdir(parents=True, exist_ok=True)
    if not BACKUP.exists():
        plate.save(BACKUP)
    px = plate.load()
    cleared = 0
    for y in range(Y0, Y1 + 1):
        for x in range(X0, X1 + 1):
            if is_flame(px[x, y]) or (px[x, y][0] > 180 and px[x, y][1] > 80):
                px[x, y] = HEARTH
                cleared += 1
    plate.save(OUT)
    preview = plate.crop((110, 78, 204, 156)).resize((376, 312), Image.NEAREST)
    preview.save(ROOT / ".audit" / "hearth-cleared-4x.png")
    print(f"cleared {cleared} flame pixels")


if __name__ == "__main__":
    main()
