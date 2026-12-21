#!/usr/bin/env python3
"""Downsample the interior art-direction plate onto a phone-readable pixel grid."""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = Path(
    "/Users/felixpang/.cursor/projects/Users-felixpang-merry-christmas/assets/"
    "image-624b78c4-fc7d-43fc-ae86-dc0c61f07cfe.png"
)
OUT = ROOT / "assets" / "interior.png"
WIDTH = 320
HEIGHT = 190


def main():
    src = Image.open(SRC).convert("RGB")
    plate = src.resize((WIDTH, HEIGHT), Image.NEAREST)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    plate.save(OUT)
    preview = plate.resize((WIDTH * 2, HEIGHT * 2), Image.NEAREST)
    preview_path = ROOT / ".audit" / "interior-320.png"
    preview_path.parent.mkdir(parents=True, exist_ok=True)
    preview.save(preview_path)
    shelf = plate.crop((248, 20, 320, 170)).resize((144, 300), Image.NEAREST)
    shelf.save(ROOT / ".audit" / "interior-shelf-4x.png")
    print(f"interior {plate.size} colours {len(plate.getcolors(500000) or [])}")


if __name__ == "__main__":
    main()
