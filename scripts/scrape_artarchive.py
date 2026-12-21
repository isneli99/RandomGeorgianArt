#!/usr/bin/env python3
"""Add the Contemporary Art Archive (contemporary.artarchive.network) to archives.json.

How it works
------------
The archive has artist pages  (/en/artist/works/<id>/<name>)
and artwork pages             (/en/artist/artwork/<id>/<title>).
The home page only shows a few dozen items and loads the rest with JavaScript, so
instead of guessing at that, this script visits artist pages by ID and collects every
artwork link it finds there. If an artist page lists no artworks, the artist page
itself is kept so the artist is still reachable.

Usage (standard library only):
    python3 scripts/scrape_artarchive.py              # IDs 1-400, ~0.6s between requests
    python3 scripts/scrape_artarchive.py --max-id 600
    python3 scripts/scrape_artarchive.py --dump       # save the first artist page's HTML to
                                                      # scripts/sample_artist_page.html

Run it from the repo root, then commit the updated archives.json.
"""
import argparse
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser
from pathlib import Path

BASE = "https://contemporary.artarchive.network/"
ARCHIVE_ID = "contemporary-art-archive"
ARCHIVE_NAME = "Contemporary Art Archive, Tbilisi (contemporary.artarchive.network)"
ARCHIVES_FILE = Path(__file__).resolve().parent.parent / "archives.json"
UA = "random-georgian-art/1.0 (hobby link-index; contact via GitHub: isneli99)"

ARTWORK_RE = re.compile(r'/en/artist/artwork/(\d+)(?:/([^"\'\s<>#?]*))?')


def fetch(url, retries=3):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.status, resp.read().decode("utf-8", errors="replace")
        except urllib.error.HTTPError as e:
            if e.code in (404, 410):
                return e.code, ""
            if e.code in (429, 500, 502, 503, 504) and attempt < retries - 1:
                time.sleep(3 * (attempt + 1))
                continue
            return e.code, ""
        except (urllib.error.URLError, TimeoutError):
            if attempt < retries - 1:
                time.sleep(3 * (attempt + 1))
                continue
            return 0, ""
    return 0, ""


def clean(path):
    """Normalise a path: no leading slash, non-ASCII percent-encoded."""
    path = path.lstrip("/")
    return urllib.parse.quote(urllib.parse.unquote(path), safe="/%-_.~")


def artwork_paths(html):
    found = {}
    for m in ARTWORK_RE.finditer(html):
        art_id, slug = m.group(1), m.group(2) or ""
        found[art_id] = clean(f"en/artist/artwork/{art_id}/{slug}".rstrip("/"))
    return found


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--min-id", type=int, default=1)
    ap.add_argument("--max-id", type=int, default=400)
    ap.add_argument("--delay", type=float, default=0.6, help="seconds between requests")
    ap.add_argument("--dump", action="store_true", help="save the first artist page found, for debugging")
    args = ap.parse_args()

    # Fetch robots.txt with our own User-Agent (urllib's built-in reader sends Python's
    # default one, which some sites answer with 403, and it then treats that as "disallow all").
    robots = None
    r_status, r_text = fetch(BASE + "robots.txt")
    if r_status == 200:
        robots = urllib.robotparser.RobotFileParser()
        robots.parse(r_text.splitlines())
    else:
        print(f"Note: robots.txt returned status {r_status}; continuing without it.")

    artworks = {}       # artwork id -> path
    artist_pages = {}   # artist id -> path (only used when an artist lists no artworks)
    dumped = False
    ok = 0

    for artist_id in range(args.min_id, args.max_id + 1):
        url = f"{BASE}en/artist/works/{artist_id}"
        if robots and not robots.can_fetch(UA, url):
            print(f"robots.txt disallows {url}; stopping.")
            break
        status, html = fetch(url)
        time.sleep(args.delay)
        if status != 200 or not html:
            continue
        ok += 1
        if args.dump and not dumped:
            out = Path(__file__).resolve().parent / "sample_artist_page.html"
            out.write_text(html, encoding="utf-8")
            print(f"Saved {url} to {out}")
            dumped = True
        found = artwork_paths(html)
        if found:
            artworks.update(found)
        else:
            artist_pages[artist_id] = f"en/artist/works/{artist_id}"
        if artist_id % 25 == 0:
            print(f"  checked up to artist {artist_id}: {ok} pages, {len(artworks)} artworks so far")

    paths = sorted(set(artworks.values()) | set(artist_pages.values()))
    if not paths:
        raise SystemExit(
            "Nothing found. The site may block scripts or have changed. "
            "Re-run with --dump and send me scripts/sample_artist_page.html."
        )

    data = json.loads(ARCHIVES_FILE.read_text(encoding="utf-8"))
    for archive in data["archives"]:
        if archive["id"] == ARCHIVE_ID:
            archive["paths"] = paths
            break
    else:
        data["archives"].append({
            "id": ARCHIVE_ID,
            "name": ARCHIVE_NAME,
            "baseUrl": BASE,
            "paths": paths,
        })
    ARCHIVES_FILE.write_text(json.dumps(data, indent=1), encoding="utf-8")
    print(f"Done: {ok} artist pages read, {len(artworks)} artwork links, "
          f"{len(artist_pages)} artist-only pages. {len(paths)} paths written to {ARCHIVES_FILE.name}.")


if __name__ == "__main__":
    main()
