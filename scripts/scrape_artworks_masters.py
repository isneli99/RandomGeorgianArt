#!/usr/bin/env python3
"""Refresh the Artworks.ge masters entry in archives.json.

Usage:  python3 scripts/scrape_artworks_masters.py
Needs only the Python standard library.

"names" runs parallel to "paths" (used by the artist of the day). Names already in
archives.json are kept, so hand corrections survive a refresh; new artists get a
name built from the page address.
"""
import json
import re
import urllib.request
from pathlib import Path

INDEX_URL = "https://artworks.ge/ka/masters"
BASE_URL = "https://artworks.ge/"
ARCHIVE_ID = "artworks-masters"
ARCHIVE_NAME = "Artworks.ge masters (artworks.ge)"
ARCHIVES_FILE = Path(__file__).resolve().parent.parent / "archives.json"


def find_slugs(html):
    found = re.findall(r'href="(?:https://artworks\.ge)?/ka/masters/([a-z0-9-]+)/?"', html)
    return list(dict.fromkeys(found))  # unique, in page order


def main():
    req = urllib.request.Request(INDEX_URL, headers={"User-Agent": "random-georgian-art/1.0"})
    html = urllib.request.urlopen(req, timeout=30).read().decode("utf-8")
    slugs = find_slugs(html)
    if not slugs:
        raise SystemExit("No artist links found; the site layout may have changed.")

    data = json.loads(ARCHIVES_FILE.read_text(encoding="utf-8"))
    archive = next((a for a in data["archives"] if a["id"] == ARCHIVE_ID), None)
    if archive is None:
        archive = {"id": ARCHIVE_ID, "name": ARCHIVE_NAME, "baseUrl": BASE_URL, "names": [], "paths": []}
        data["archives"].append(archive)

    known = dict(zip(archive["paths"], archive.get("names", [])))
    archive["paths"] = [f"ka/masters/{s}" for s in slugs]
    archive["names"] = [known.get(p) or p.rsplit("/", 1)[1].replace("-", " ").title() for p in archive["paths"]]

    ARCHIVES_FILE.write_text(json.dumps(data, indent=1), encoding="utf-8")
    print(f"Wrote {len(slugs)} artist pages to {ARCHIVES_FILE.name}")


if __name__ == "__main__":
    main()
