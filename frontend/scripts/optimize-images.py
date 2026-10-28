#!/usr/bin/env python3
"""One-off image pipeline for Save My SPM.

- Finds every /images/... reference in the app sources.
- Converts referenced PNGs to WebP (max 1800px, quality 86).
- Rewrites the references to the new .webp paths.
- Moves unreferenced raster images out of public/images (so they are not
  shipped) and writes an image-dimension manifest for the Markdown renderer.

Run from frontend/:
    python scripts/optimize-images.py
"""

from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
IMAGES = ROOT / "public" / "images"
TEMP = Path(r"C:\Users\User\AppData\Local\Temp\save-my-spm-unused-images")
MANIFEST = SRC / "image-dimensions.json"
TEXT_SUFFIXES = {".js", ".jsx", ".json", ".md", ".css", ".html"}
MAX_DIM = 1800
QUALITY = 86

IMG_RE = re.compile(r"/images/[^\s)\"'<>\\]+")
SVG_RE = re.compile(r"<svg\b[^>]*>", re.IGNORECASE)
NUM_RE = r"[-+]?(?:\d+\.?\d*|\.\d+)"


def source_files() -> list[Path]:
    files = [p for p in SRC.rglob("*") if p.is_file() and p.suffix.lower() in TEXT_SUFFIXES]
    index = ROOT / "index.html"
    if index.exists():
        files.append(index)
    return files


def collect_references(files: list[Path]) -> dict[str, set[Path]]:
    refs: dict[str, set[Path]] = {}
    for file in files:
        try:
            text = file.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        for match in IMG_RE.finditer(text):
            ref = match.group(0).rstrip(".,;:")
            refs.setdefault(ref, set()).add(file)
    return refs


def actual_image_names() -> dict[str, str]:
    return {p.name.lower(): p.name for p in IMAGES.iterdir() if p.is_file()}


def svg_size(path: Path) -> tuple[int, int] | None:
    text = path.read_text(encoding="utf-8", errors="replace")[:4000]
    tag = SVG_RE.search(text)
    if not tag:
        return None
    attrs = tag.group(0)

    view_box = re.search(r"viewBox\s*=\s*[\"']([^\"']+)[\"']", attrs, re.IGNORECASE)
    if view_box:
        parts = [p for p in re.split(r"[\s,]+", view_box.group(1).strip()) if p]
        if len(parts) == 4:
            try:
                w, h = float(parts[2]), float(parts[3])
                if w > 0 and h > 0:
                    return round(w), round(h)
            except ValueError:
                pass

    width = re.search(rf"\bwidth\s*=\s*[\"']({NUM_RE})", attrs, re.IGNORECASE)
    height = re.search(rf"\bheight\s*=\s*[\"']({NUM_RE})", attrs, re.IGNORECASE)
    if width and height:
        try:
            return round(float(width.group(1))), round(float(height.group(1)))
        except ValueError:
            return None
    return None


def convert_png(src: Path, dst: Path) -> tuple[int, int]:
    with Image.open(src) as opened:
        image = ImageOps.exif_transpose(opened)
        has_alpha = "A" in image.getbands() or (
            image.mode == "P" and "transparency" in image.info
        )
        image = image.convert("RGBA" if has_alpha else "RGB")
        if max(image.size) > MAX_DIM:
            image.thumbnail((MAX_DIM, MAX_DIM), Image.Resampling.LANCZOS)
        image.save(dst, "WEBP", quality=QUALITY, method=6, optimize=True)
        return image.size


def main() -> None:
    files = source_files()
    refs = collect_references(files)
    names = actual_image_names()

    referenced_files: dict[str, Path] = {}
    missing: list[str] = []
    case_mismatch: list[tuple[str, str]] = []

    for ref in refs:
        rel = ref.lstrip("/")
        path = ROOT / "public" / rel
        actual = names.get(Path(rel).name.lower())
        if actual is None or not (IMAGES / actual).exists():
            missing.append(ref)
            continue
        if actual != Path(rel).name:
            case_mismatch.append((ref, actual))
            continue
        referenced_files[ref] = IMAGES / actual

    if missing:
        raise SystemExit(f"Missing referenced images:\n" + "\n".join(sorted(missing)))
    if case_mismatch:
        raise SystemExit(
            "Case-mismatched image references (fix these before deploying):\n"
            + "\n".join(f"{a} -> {b}" for a, b in sorted(case_mismatch))
        )

    png_refs = {ref: path for ref, path in referenced_files.items() if path.suffix.lower() == ".png"}
    svg_refs = {ref: path for ref, path in referenced_files.items() if path.suffix.lower() == ".svg"}

    print(f"References: {len(referenced_files)} ({len(png_refs)} PNG, {len(svg_refs)} SVG)")
    print(f"Converting {len(png_refs)} PNGs to WebP (max {MAX_DIM}px, q{QUALITY})...")

    conversions: dict[str, str] = {}
    before_bytes = 0
    after_bytes = 0
    for index, (ref, src) in enumerate(sorted(png_refs.items()), 1):
        dst = src.with_suffix(".webp")
        size = convert_png(src, dst)
        conversions[ref] = ref[:-4] + ".webp"
        before_bytes += src.stat().st_size
        after_bytes += dst.stat().st_size
        if index % 25 == 0 or index == len(png_refs):
            print(f"  {index}/{len(png_refs)}")

    # Rewrite references in every text source. The longest paths first avoids
    # accidental prefix matches (e.g. foo.png vs foo.png.webp).
    replaced = 0
    for file in files:
        try:
            text = file.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        original = text
        for old, new in sorted(conversions.items(), key=lambda item: len(item[0]), reverse=True):
            if old in text:
                replaced += text.count(old)
                text = text.replace(old, new)
        if text != original:
            file.write_text(text, encoding="utf-8")

    # Remove converted originals and move unconverted/unreferenced images out of
    # the deployable public tree. They stay recoverable in TEMP.
    referenced_paths = set(referenced_files.values())
    TEMP.mkdir(parents=True, exist_ok=True)
    moved = 0
    for path in sorted(IMAGES.iterdir()):
        if not path.is_file() or path.suffix.lower() not in {".png", ".svg"}:
            continue
        if path in referenced_paths and path.suffix.lower() == ".png":
            path.unlink()
            continue
        if path not in referenced_paths:
            target = TEMP / path.name
            shutil.move(str(path), str(target))
            moved += 1

    # Build the manifest from the final public/images set.
    manifest: dict[str, dict[str, int]] = {}
    for path in sorted(IMAGES.iterdir()):
        if not path.is_file():
            continue
        if path.suffix.lower() == ".webp":
            with Image.open(path) as image:
                w, h = image.size
        elif path.suffix.lower() == ".svg":
            size = svg_size(path)
            if not size:
                continue
            w, h = size
        else:
            continue
        manifest[f"/images/{path.name}"] = {"w": w, "h": h}

    MANIFEST.write_text(json.dumps(manifest, separators=(",", ":")), encoding="utf-8")

    print(f"Rewrote {replaced} references across {len(files)} files")
    print(f"Moved {moved} unreferenced images to {TEMP}")
    print(
        f"PNG payload: {before_bytes / 1024 / 1024:.1f} MB -> "
        f"{after_bytes / 1024 / 1024:.1f} MB WebP"
    )
    print(f"Manifest: {len(manifest)} entries -> {MANIFEST}")


if __name__ == "__main__":
    main()
