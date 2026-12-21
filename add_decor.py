#!/usr/bin/env python3
"""Add a cutout image to decor.json and copy it into assets/decor/.

Every image must point at a credit entry, so its source is always on record.

Existing credit (e.g. more cutouts from a photo already credited):
    python3 scripts/add_decor.py my-ring.png --credit enamel-rings --kind jewelry

New credit (a new source photo):
    python3 scripts/add_decor.py silver-brooch.png --credit silver-brooch-gnm --kind jewelry \\
        --title "Silver brooch" --author "Jane Doe" \\
        --source-url "https://commons.wikimedia.org/wiki/File:..." \\
        --license "CC BY-SA 4.0" --license-url "https://creativecommons.org/licenses/by-sa/4.0/" \\
        --note "cut out, background removed"

Run it from the repo root. It needs only the Python standard library
(if Pillow is installed it also warns when an image has no transparency).
"""
import argparse
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "decor.json"
IMG_DIR = ROOT / "assets" / "decor"
ALLOWED = {".png", ".webp", ".svg"}

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("image", type=Path, help="the cutout image (PNG/WebP/SVG with a transparent background)")
ap.add_argument("--credit", required=True, help="id of the credit entry (existing, or new if you also give the fields below)")
ap.add_argument("--kind", default="", help="optional label, e.g. jewelry, coin, artwork")
ap.add_argument("--title"); ap.add_argument("--author")
ap.add_argument("--source-url"); ap.add_argument("--license"); ap.add_argument("--license-url")
ap.add_argument("--note", default="")
a = ap.parse_args()

if not a.image.is_file():
    sys.exit(f"Can't find {a.image}")
if a.image.suffix.lower() not in ALLOWED:
    sys.exit(f"Use one of {sorted(ALLOWED)} (cutouts need a transparent background).")

data = json.loads(MANIFEST.read_text(encoding="utf-8")) if MANIFEST.exists() else {"credits": [], "items": []}
data.setdefault("credits", []); data.setdefault("items", [])
credits = {c["id"]: c for c in data["credits"]}

if a.credit in credits:
    if any([a.title, a.author, a.source_url, a.license, a.license_url]):
        print(f"Note: credit '{a.credit}' already exists, so the fields you gave were ignored.")
else:
    missing = [n for n, v in (("--title", a.title), ("--author", a.author), ("--source-url", a.source_url),
                              ("--license", a.license), ("--license-url", a.license_url)) if not v]
    if missing:
        sys.exit(f"'{a.credit}' is a new credit, so please also give: {', '.join(missing)}")
    entry = {"id": a.credit, "title": a.title, "author": a.author, "sourceUrl": a.source_url,
             "license": a.license, "licenseUrl": a.license_url}
    if a.note:
        entry["note"] = a.note
    data["credits"].append(entry)

name = re.sub(r"[^a-z0-9._-]+", "-", a.image.name.lower()).strip("-")
dest = IMG_DIR / name
src_rel = f"assets/decor/{name}"
if any(i.get("src") == src_rel for i in data["items"]):
    sys.exit(f"{src_rel} is already listed in decor.json.")

try:
    from PIL import Image
    if a.image.suffix.lower() in {".png", ".webp"}:
        im = Image.open(a.image)
        if im.mode not in ("RGBA", "LA") and "transparency" not in im.info:
            print("Warning: this image has no transparency, so it will show as a solid rectangle.")
except ImportError:
    pass

IMG_DIR.mkdir(parents=True, exist_ok=True)
shutil.copyfile(a.image, dest)
item = {"src": src_rel, "credit": a.credit}
if a.kind:
    item["kind"] = a.kind
data["items"].append(item)
MANIFEST.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(f"Added {src_rel} (credit: {a.credit}). decor.json now lists {len(data['items'])} images.")
