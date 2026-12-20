#!/usr/bin/env python3
"""Refresh the art.gov.ge entry in archives.json from the site's artist index.

Usage:  python3 scripts/scrape_art_gov_ge.py
Needs only the Python standard library.
"""
import json
import re
import urllib.request
from pathlib import Path

INDEX_URL = "https://art.gov.ge/en/artists/"
BASE_URL = "https://art.gov.ge/"
ARCHIVE_ID = "art-gov-ge"
ARCHIVES_FILE = Path(__file__).resolve().parent.parent / "archives.json"

req = urllib.request.Request(INDEX_URL, headers={"User-Agent": "random-georgian-art/1.0"})
html = urllib.request.urlopen(req, timeout=30).read().decode("utf-8")

slugs = re.findall(r'href="https://art\.gov\.ge/en/portfolio/([^"/]+)/"', html)
paths = sorted({f"en/portfolio/{s}/" for s in slugs})
if not paths:
    raise SystemExit("No artist links found; the site layout may have changed.")

data = json.loads(ARCHIVES_FILE.read_text(encoding="utf-8"))
for archive in data["archives"]:
    if archive["id"] == ARCHIVE_ID:
        archive["paths"] = paths
        break
else:
    data["archives"].append({
        "id": ARCHIVE_ID,
        "name": "Web Archive of Contemporary Georgian Visual Art (art.gov.ge)",
        "baseUrl": BASE_URL,
        "paths": paths,
    })

ARCHIVES_FILE.write_text(json.dumps(data, indent=1), encoding="utf-8")
print(f"Wrote {len(paths)} artist pages to {ARCHIVES_FILE.name}")
