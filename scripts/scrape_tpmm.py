#!/usr/bin/env python3
"""Add or refresh the tpmm.ge (Georgian archives) entry in archives.json.

Usage, from the repo root:  python3 scripts/scrape_tpmm.py
The list has a "Load More" button. To include what it reveals, click it until it
is gone, save the page as HTML, and run:  python3 scripts/scrape_tpmm.py page.html
Needs only the Python standard library.
"""
import json
import re
import sys
import urllib.error
import urllib.request
import urllib.robotparser
from pathlib import Path

BASE_URL = "https://tpmm.ge/"
INDEX_URL = BASE_URL + "en/archives/georgia-"
ARCHIVE_ID = "tpmm"
ARCHIVE_NAME = "Tbilisi Photography & Multimedia Museum (tpmm.ge)"
ARCHIVES_FILE = Path(__file__).resolve().parent.parent / "archives.json"
UA = "random-georgian-art/1.0 (hobby link-index; contact via GitHub: isneli99)"
LINK_RE = re.compile(r'href=["\'](?:https?://(?:www\.)?tpmm\.ge)?/?(en/archives-item/[^"\'/?#\s]+)/?["\']')
SKIP = {"en/archives-item/20-june-"}  # listed with the artists, but not an artist's name


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", errors="replace")


def find_paths(page):
    return sorted(set(LINK_RE.findall(page)) - SKIP)


def main():
    try:
        robots = urllib.robotparser.RobotFileParser()
        robots.parse(fetch(BASE_URL + "robots.txt").splitlines())
        if not robots.can_fetch(UA, INDEX_URL):
            raise SystemExit("robots.txt disallows the artist list; nothing changed.")
    except urllib.error.HTTPError as e:
        print(f"Note: robots.txt returned status {e.code}; continuing without it.")

    saved = sys.argv[1] if len(sys.argv) > 1 else None
    page = Path(saved).read_text(encoding="utf-8", errors="replace") if saved else fetch(INDEX_URL)
    paths = find_paths(page)
    if not paths:
        raise SystemExit("No artist links found; the site layout may have changed.")

    data = json.loads(ARCHIVES_FILE.read_text(encoding="utf-8"))
    entry = next((a for a in data["archives"] if a["id"] == ARCHIVE_ID), None)
    if entry is None:
        entry = {"id": ARCHIVE_ID, "name": ARCHIVE_NAME, "baseUrl": BASE_URL, "paths": []}
        data["archives"].append(entry)
    if len(paths) < len(entry["paths"]) / 2:
        raise SystemExit(f"Only {len(paths)} links found, down from {len(entry['paths'])}; nothing changed.")
    entry["paths"] = paths
    ARCHIVES_FILE.write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {len(paths)} artist pages to {ARCHIVES_FILE.name}")


if __name__ == "__main__":
    main()
