#!/usr/bin/env python3
"""Add cutout images to decor.json (and copy them into assets/decor/).

Easiest way, from the repo root (Windows: use `py` instead of `python3`):

    python3 scripts/add_decor.py

It asks which image files to add and where the original photo came from. For photos
on Wikimedia Commons you just paste the page address and it fills in the title, author,
license and links for you. Everything is shown for you to confirm before anything is saved.

Shortcuts (skip the questions):

    python3 scripts/add_decor.py ring1.png ring2.png --commons "https://commons.wikimedia.org/wiki/File:..." --kind jewelry

    # a source that is not on Commons: give the details yourself
    python3 scripts/add_decor.py coin.png --title "Silver coin" --author "Jane Doe" \\
        --source-url "https://example.org/coin" --license "CC BY 4.0" \\
        --license-url "https://creativecommons.org/licenses/by/4.0/"

Needs only the Python standard library (Pillow, if installed, is used to warn about
images without transparency). Every image is recorded with its credit, so the page can
always show where it came from.
"""
import argparse
import html
import json
import os
import re
import shlex
import shutil
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "decor.json"
IMG_DIR = ROOT / "assets" / "decor"
ALLOWED = {".png", ".webp", ".svg"}
UA = "random-georgian-art-decor/1.0 (https://github.com/isneli99/RandomGeorgianArt)"
DEFAULT_NOTE = "cut out, background removed"


# ---------- small helpers ----------------------------------------------------
def slug(text, limit=40):
    s = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return (s[:limit].strip("-")) or "source"


def strip_html(value):
    value = re.sub(r"<br\s*/?>", ", ", value or "", flags=re.I)
    value = re.sub(r"<[^>]+>", "", value)
    return " ".join(html.unescape(value).split())


def norm_url(u):
    return (u or "").strip().rstrip("/").lower()


def ask(prompt, default=""):
    suffix = f" [{default}]" if default else ""
    try:
        answer = input(f"{prompt}{suffix}: ").strip()
    except EOFError:
        answer = ""
    return answer or default


# ---------- Wikimedia Commons lookup -----------------------------------------
def commons_title(url):
    """'https://commons.wikimedia.org/wiki/File:Some_name.jpg' -> 'File:Some name.jpg'"""
    path = urllib.parse.urlparse(url).path
    m = re.search(r"/wiki/(File:.+)$", path, flags=re.I)
    if not m:
        raise ValueError("That doesn't look like a Commons file page (it should contain /wiki/File:...).")
    return urllib.parse.unquote(m.group(1)).replace("_", " ")


def fetch_commons(title):
    """Ask the Commons API for a file's author, license and page address."""
    params = urllib.parse.urlencode({
        "action": "query", "titles": title, "prop": "imageinfo",
        "iiprop": "extmetadata|url", "format": "json", "formatversion": "2",
    })
    req = urllib.request.Request(f"https://commons.wikimedia.org/w/api.php?{params}", headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    page = data["query"]["pages"][0]
    if page.get("missing") or "imageinfo" not in page:
        raise ValueError(f"Commons has no file called '{title}'.")
    info = page["imageinfo"][0]
    meta = info.get("extmetadata", {})
    val = lambda k: strip_html(meta.get(k, {}).get("value", ""))
    name = val("ObjectName") or re.sub(r"\.[A-Za-z0-9]+$", "", title.split(":", 1)[1])
    return {
        "title": name,
        "author": val("Artist") or val("Attribution"),
        "sourceUrl": info.get("descriptionurl", ""),
        "license": val("LicenseShortName"),
        "licenseUrl": val("LicenseUrl"),
    }


def check_license(license_name):
    low = (license_name or "").lower()
    if re.search(r"\bnd\b", low):
        sys.exit(f"The license '{license_name}' forbids derivative works, and a cutout is a derivative. Please don't use this photo.")
    if re.search(r"\bnc\b", low):
        print(f"Warning: '{license_name}' is NonCommercial. Make sure your site fits that.")
    if "sa" in re.findall(r"[a-z]+", low) and "cc" in low:
        print("Reminder: this license is ShareAlike, so your cutouts must also be shared under the same license.")


# ---------- manifest ----------------------------------------------------------
def load_manifest():
    if MANIFEST.exists():
        data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    else:
        data = {}
    data.setdefault("credits", [])
    data.setdefault("items", [])
    return data


def find_credit(data, source_url):
    for c in data["credits"]:
        if source_url and norm_url(c.get("sourceUrl")) == norm_url(source_url):
            return c
    return None


def unique_id(data, base):
    ids = {c["id"] for c in data["credits"]}
    cid, n = base, 2
    while cid in ids:
        cid, n = f"{base}-{n}", n + 1
    return cid


def parse_paths(line):
    parts = shlex.split(line, posix=(os.name != "nt"))
    return [Path(p.strip("\"'")) for p in parts if p.strip("\"'")]


def has_transparency(path):
    try:
        from PIL import Image
    except ImportError:
        return True
    if path.suffix.lower() not in {".png", ".webp"}:
        return True
    im = Image.open(path)
    return im.mode in ("RGBA", "LA") or "transparency" in im.info


# ---------- main ---------------------------------------------------------------
def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("images", nargs="*", type=Path, help="cutout image(s) with transparent backgrounds")
    ap.add_argument("--commons", help="Wikimedia Commons file page address (fills in the credit automatically)")
    ap.add_argument("--kind", help="optional label, e.g. jewelry, coin, artwork")
    ap.add_argument("--title"); ap.add_argument("--author")
    ap.add_argument("--source-url"); ap.add_argument("--license"); ap.add_argument("--license-url")
    ap.add_argument("--note", help=f'what you changed (default: "{DEFAULT_NOTE}")')
    ap.add_argument("--yes", action="store_true", help="don't ask for confirmation")
    a = ap.parse_args(argv)
    interactive = not a.images

    # 1. which images
    images = list(a.images)
    if interactive:
        print("Add cutout images to the site's fading decoration.\n")
        line = ask("Image file(s) (type or drag them in; separate several with spaces)")
        images = parse_paths(line)
    if not images:
        sys.exit("No images given.")
    for p in images:
        if not p.is_file():
            sys.exit(f"Can't find {p}")
        if p.suffix.lower() not in ALLOWED:
            sys.exit(f"{p.name}: use PNG, WebP or SVG (cutouts need a transparent background).")

    # 2. where did the original come from
    data = load_manifest()
    credit = None
    commons = a.commons
    manual = any([a.title, a.author, a.source_url, a.license, a.license_url])
    if interactive and not manual and not commons:
        print("\nWhere is the original photo from?")
        commons = ask("Paste its Wikimedia Commons page address (or press Enter to type the details yourself)")

    if commons:
        try:
            fields = fetch_commons(commons_title(commons))
        except (ValueError, urllib.error.URLError, KeyError, IndexError) as e:
            sys.exit(f"Couldn't read the Commons page: {e}")
    else:
        fields = {"title": a.title or "", "author": a.author or "", "sourceUrl": a.source_url or "",
                  "license": a.license or "", "licenseUrl": a.license_url or ""}
        if interactive or not all([fields["title"], fields["author"], fields["sourceUrl"], fields["license"]]):
            if not interactive:
                print("Some source details are missing, so please fill them in:")
            fields["title"] = fields["title"] or ask("Title of the original work")
            fields["author"] = fields["author"] or ask("Author / photographer")
            fields["sourceUrl"] = fields["sourceUrl"] or ask("Web address of the original")
            fields["license"] = fields["license"] or ask("License (e.g. CC BY-SA 4.0, Public domain)")
            fields["licenseUrl"] = fields["licenseUrl"] or ask("License web address (optional)")
    # anything Commons could not give us
    for key, label in (("title", "Title"), ("author", "Author / photographer"), ("license", "License")):
        if not fields[key]:
            fields[key] = ask(f"{label} (not found automatically)")
        if not fields[key]:
            sys.exit(f"{label} is required, so the source can be credited.")
    if not fields["sourceUrl"]:
        sys.exit("A web address for the original is required.")
    check_license(fields["license"])

    credit = find_credit(data, fields["sourceUrl"])
    is_new = credit is None
    if is_new:
        note = a.note if a.note is not None else (ask("What did you change?", DEFAULT_NOTE) if interactive else DEFAULT_NOTE)
        credit = {"id": unique_id(data, slug(fields["title"])), "title": fields["title"], "author": fields["author"],
                  "sourceUrl": fields["sourceUrl"], "license": fields["license"]}
        if fields["licenseUrl"]:
            credit["licenseUrl"] = fields["licenseUrl"]
        if note:
            credit["note"] = note
    kind = a.kind if a.kind is not None else (ask("Kind (jewelry, coin, artwork... optional)") if interactive else "")

    # 3. work out what will be added
    existing = {i.get("src") for i in data["items"]}
    to_add = []
    for p in images:
        name = re.sub(r"[^a-z0-9._-]+", "-", p.name.lower()).strip("-")
        rel = f"assets/decor/{name}"
        if rel in existing:
            print(f"Skipping {p.name}: {rel} is already listed.")
            continue
        if not has_transparency(p):
            print(f"Warning: {p.name} has no transparency, so it will show as a solid rectangle.")
        to_add.append((p, rel))
    if not to_add:
        sys.exit("Nothing new to add.")

    print("\n--- About to add ---")
    print(f"Credit ({'new' if is_new else 'existing: ' + credit['id']}): \u201c{credit['title']}\u201d by {credit['author']}, {credit['license']}")
    print(f"  source: {credit['sourceUrl']}")
    if is_new and credit.get("note"):
        print(f"  change note: {credit['note']}")
    for _, rel in to_add:
        print(f"  image: {rel}" + (f"  [{kind}]" if kind else ""))
    if not a.yes and (interactive or commons):
        if ask("\nLooks right? (Y/n)", "Y").lower().startswith("n"):
            sys.exit("Cancelled. Nothing was changed.")

    # 4. write
    IMG_DIR.mkdir(parents=True, exist_ok=True)
    if is_new:
        data["credits"].append(credit)
    for p, rel in to_add:
        shutil.copyfile(p, ROOT / rel)
        item = {"src": rel, "credit": credit["id"]}
        if kind:
            item["kind"] = kind
        data["items"].append(item)
    MANIFEST.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\nAdded {len(to_add)} image(s). decor.json now lists {len(data['items'])} images.")
    print("Next: upload decor.json and the new files in assets/decor/ to GitHub and commit.")


if __name__ == "__main__":
    main()
