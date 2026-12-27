#!/usr/bin/env python3
"""Add an artist's personal page to the "artist-pages" entry in archives.json.

Usage, from the repo root (Windows: use `py` instead of `python3`):
    python3 scripts/add_artist.py
    python3 scripts/add_artist.py "Artist Name" https://example.com/
"""
import json
import sys
from pathlib import Path

ARCHIVES_FILE = Path(__file__).resolve().parent.parent / "archives.json"

args = sys.argv[1:]
if len(args) not in (0, 2):
    sys.exit('Usage: add_artist.py ["Artist Name" https://example.com/]')
name, url = args or (input("Artist name: "), input("Page address: "))
name, url = name.strip(), url.strip()

if not name:
    sys.exit("A name is required.")
if not url.lower().startswith(("http://", "https://")) or " " in url:
    sys.exit("The address must start with http:// or https:// and have no spaces.")

data = json.loads(ARCHIVES_FILE.read_text(encoding="utf-8"))
entry = next((a for a in data["archives"] if a["id"] == "artist-pages"), None)
if entry is None:
    sys.exit('No "artist-pages" entry found in archives.json.')
if url.rstrip("/").lower() in (p.rstrip("/").lower() for p in entry["paths"]):
    sys.exit("That page is already listed.")

entry["paths"].append(url)
entry.setdefault("names", []).append(name)
ARCHIVES_FILE.write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")
print(f"Added {name}. There are now {len(entry['paths'])} artist pages.")
