#!/usr/bin/env python3
"""Add or refresh the Art Caucasus (artcaucasus.org) entry in archives.json,
leaving out artists described as non-Georgian, musicians and non-artist entries.

Usage, from the repo root:  python3 scripts/scrape_artcaucasus.py
Needs only the Python standard library.
"""
import json
import re
import sys
import urllib.error
import urllib.request
import urllib.robotparser
from pathlib import Path

BASE_URL = "https://artcaucasus.org/"
INDEX_URL = BASE_URL + "artists"
ARCHIVE_ID = "artcaucasus"
ARCHIVE_NAME = "Art Caucasus, Beyond Gallery artists (artcaucasus.org)"
ARCHIVES_FILE = Path(__file__).resolve().parent.parent / "archives.json"
UA = "random-georgian-art/1.0 (hobby link-index; contact via GitHub: isneli99)"
CARD_RE = re.compile(r'<a\b[^>]*?href="(?:https://artcaucasus\.org)?/artists/([a-z0-9-]+)"[^>]*>(.*?)</a>', re.S)

# Edit these lists as the site changes.
OTHER_NATIONALITY = {
    "adil-aubekerov", "anna-voda", "ichiro-kikuta", "inna-kostina", "ishizuka-hideki",
    "masha-ershova", "qiao-qi", "roman-ermakov", "sasha-frolova", "shakhnaz-aghaeva",
    "the-sea-by-museib-amirov", "vera-reiner",
}
NOT_AN_ARTIST = {  # work titles and second entries for the same person
    "apple", "apple-green", "unknown", "luca-lazar-black", "luca-lazar-red",
    "luka-lazar-white", "mari-ataneli-ii",
}
REVIEW = {  # kept, but no nationality was seen on the list
    "andrea-abderhalden", "ira-lavrinenko", "lera-loskutova", "natali-do",
    "roberto-muffoletto", "teyo",
}
GEORGIAN = re.compile(r"Georgia|Tbilisi|Batumi|Kutaisi")
FOREIGN = re.compile(r"\b(Armenian|Azerbaijani?|Chinese|French|German|Italian|Japanese|Kazakh|Russian|"
                     r"Swiss|Turkish|Ukrainian|American|born in (Moscow|Saint Petersburg|Baku|Kyiv))\b")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", errors="replace")


def find_paths(page):
    paths = set()
    for slug, inner in CARD_RE.findall(page):
        text = re.sub(r"<[^>]+>", " ", inner)
        if slug in OTHER_NATIONALITY or slug in NOT_AN_ARTIST or re.search(r"Musician\s*\u00b7", text):
            continue
        if FOREIGN.search(text) and not GEORGIAN.search(text):
            print(f"Skipped (described as non-Georgian): {slug}")
            continue
        if slug in REVIEW:
            print(f"Please check: {BASE_URL}artists/{slug}")
        paths.add(f"artists/{slug}")
    return sorted(paths)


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
