#!/usr/bin/env python3
"""Generate 1000px-wide WebP variants for responsive note images.

The raw note images are up to 1800px on their long edge, which is right for a
retina desktop but wasteful on a 412px phone (the note column is about 380px
wide, so ~1000 physical pixels is enough). This script creates a `-1000.webp`
sibling and records it in src/image-dimensions.json; the Markdown renderer
uses it through srcset/sizes.

Run from frontend/:
    python scripts/responsive-images.py
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
IMAGES = ROOT / "public" / "images"
MANIFEST = ROOT / "src" / "image-dimensions.json"
WIDTH = 1000
QUALITY = 84


def main() -> None:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    made = 0
    before = 0
    after = 0

    for url, meta in manifest.items():
        if not url.endswith(".webp"):
            continue
        width = int(meta.get("w") or 0)
        if width <= WIDTH:
            continue

        src = ROOT / "public" / url.lstrip("/")
        if not src.exists():
            continue
        dst = src.with_name(f"{src.stem}-{WIDTH}.webp")

        if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
            with Image.open(src) as opened:
                has_alpha = "A" in opened.getbands()
                image = opened.convert("RGBA" if has_alpha else "RGB")
                image.thumbnail((WIDTH, 100000), Image.Resampling.LANCZOS)
                image.save(dst, "WEBP", quality=QUALITY, method=6, optimize=True)
                meta["s"] = f"/images/{dst.name}"
                meta["sw"] = image.width
                made += 1
        else:
            meta.setdefault("s", f"/images/{dst.name}")
            meta.setdefault("sw", WIDTH)

        before += src.stat().st_size
        after += dst.stat().st_size

    MANIFEST.write_text(json.dumps(manifest, separators=(",", ":")), encoding="utf-8")
    print(
        f"Responsive variants: {made} written, "
        f"{before / 1024 / 1024:.1f} MB -> {after / 1024 / 1024:.1f} MB"
    )


if __name__ == "__main__":
    main()
