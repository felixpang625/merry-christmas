#!/usr/bin/env python3
"""Static checks for checkpoint A. Run from the repo root."""

from __future__ import annotations

import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000"

REQUIRED = [
    "index.html",
    "styles.css",
    "app.js",
    "content.js",
    "world.js",
    "README.md",
]

FORBIDDEN_SNIPPETS = [
    "three.js",
    "three.min.js",
    "WebGLRenderer",
    "getContext('webgl",
    'getContext("webgl',
    "autoplay",
    "google-analytics",
    "gtag(",
    "document.cookie",
]


def fail(msg: str, failures: list[str]) -> None:
    failures.append(msg)
    print(f"FAIL  {msg}")


def ok(msg: str) -> None:
    print(f"OK    {msg}")


def fetch(path: str) -> tuple[int, bytes]:
    url = BASE.rstrip("/") + path
    try:
        with urllib.request.urlopen(url, timeout=5) as res:
            return res.status, res.read()
    except urllib.error.HTTPError as err:
        return err.code, err.read()
    except Exception as err:  # noqa: BLE001
        return 0, str(err).encode()


def main() -> int:
    failures: list[str] = []

    for name in REQUIRED:
        path = ROOT / name
        if path.is_file():
            ok(f"file {name}")
        else:
            fail(f"missing {name}", failures)

    index = (ROOT / "index.html").read_text() if (ROOT / "index.html").is_file() else ""
    styles = (ROOT / "styles.css").read_text() if (ROOT / "styles.css").is_file() else ""
    app = (ROOT / "app.js").read_text() if (ROOT / "app.js").is_file() else ""
    world = (ROOT / "world.js").read_text() if (ROOT / "world.js").is_file() else ""
    content = (ROOT / "content.js").read_text() if (ROOT / "content.js").is_file() else ""
    blob = "\n".join([index, styles, app, world, content])

    if 'id="world"' in index and "aria-hidden" in index:
        ok("canvas#world is aria-hidden")
    else:
        fail("canvas#world missing or not aria-hidden", failures)

    if "content.js" in index and "world.js" in index and "app.js" in index:
        ok("index loads content.js, world.js, app.js")
    else:
        fail("index does not load content.js, world.js, and app.js", failures)

    if "image-rendering" in styles and "pixelated" in styles:
        ok("CSS uses pixelated image-rendering")
    else:
        fail("styles.css missing pixelated image-rendering", failures)

    if "prefers-reduced-motion" in styles or "prefers-reduced-motion" in app or "prefers-reduced-motion" in world:
        ok("reduced motion is handled")
    else:
        fail("prefers-reduced-motion not handled", failures)

    if "debug=1" in app or "debug" in app:
        ok("debug flag is referenced in app.js")
    else:
        fail("app.js does not reference debug", failures)

    if "[TODO:" in content:
        ok("content.js contains TODO placeholders")
    else:
        fail("content.js has no [TODO: placeholders", failures)

    years = len(re.findall(r"year:\s*202[3-6]", content))
    if years == 4:
        ok("content.js lists four years")
    else:
        fail(f"content.js year entries: {years}, expected 4", failures)

    ornaments_block = re.search(r"ornaments:\s*\[(.*?)\n  \]", content, re.S)
    ornament_count = ornaments_block.group(1).count("title:") if ornaments_block else 0
    if ornament_count == 3:
        ok("content.js has exactly three ornaments")
    else:
        fail(f"ornament count {ornament_count}, expected 3", failures)

    if "firstChristmas" in content and "unlockDate" in content and "herName" in content:
        ok("content.js has required top-level fields")
    else:
        fail("content.js missing firstChristmas, unlockDate, or herName", failures)

    palette = re.search(r"PALETTE\s*=\s*\[(.*?)\]", world, re.S)
    if palette:
        colours = re.findall(r"#[0-9a-fA-F]{6}", palette.group(1))
        if 1 <= len(colours) <= 20:
            ok(f"world palette has {len(colours)} colours")
        else:
            fail(f"world palette has {len(colours)} colours, max 20", failures)
    else:
        fail("world.js has no PALETTE array", failures)

    for snippet in FORBIDDEN_SNIPPETS:
        if snippet.lower() in blob.lower():
            fail(f"forbidden snippet present: {snippet}", failures)
    if not any(s.lower() in blob.lower() for s in FORBIDDEN_SNIPPETS):
        ok("no forbidden snippets")

    supplied = {
        "Although we didn't spend christmas day together, we did spend christmas eve together "
        "and went to disneyland, this is when we frequented the happy valley playground! "
        "I also vividly remember getting a gingerbread man, and nothing went wrong!",
        "This year we did spend christmas day together, as we got dinner at AMC! However the highlight "
        "for me during this festive period had to be our trip to Phuket. I'm hoping we can revisit again "
        "soon as I had so much fun doing the many different activities together. (one of the most memorable "
        "parts had to be your mrs. claus cosplay!)",
        "2025 was sadly not a great year for us Christmas wise (as I don't have any photos, this is why I put "
        "a photo of hakone), however, we did spend Christmas with our respective familes! #lovetoseeit. "
        "No matter the case, I'm glad I get to celebrate the entire Christmas period with you, hopefully we "
        "can do something this year too!",
        "Although I do have an exam to take in the morning, I'm hoping to be able to get back to HK by the "
        "afternoon, I would love to take you on a Christmas date and spend time with you.",
    }
    memories = re.findall(r"memory:\s*\"([^\"]+)\"", content)
    unexpected = [m for m in memories if not m.startswith("[TODO:") and m not in supplied]
    missing = [m for m in supplied if m not in memories]
    if unexpected:
        fail(f"unexpected memory fields: {unexpected}", failures)
    elif missing:
        fail("a supplied year memory is missing", failures)
    else:
        ok("year memories are TODO placeholders or supplied copy")

    for path in ["/", "/index.html", "/styles.css", "/app.js", "/content.js", "/world.js"]:
        status, _ = fetch(path)
        if status == 200:
            ok(f"HTTP 200 {path}")
        else:
            fail(f"HTTP {status} {path}", failures)

    print()
    if failures:
        print(f"{len(failures)} failure(s)")
        return 1
    print("all static checks passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
