# Random Georgian Art

Live site: https://isneli99.github.io/RandomGeorgianArt/

A static site with one button: press it and you land on a random page from an archive of Georgian art.

## Languages
Georgian is the default (`index.html`, `suggest/`, `random/`); English is under `en/`.
Change fixed page text in both HTML files. Wording set by scripts is in `js/i18n.js`.

## Add another archive
Add an object to `archives.json`:

```json
{
  "id": "my-archive",
  "name": "Name shown in the footer",
  "baseUrl": "https://example.org/",
  "paths": ["artworks/1/", "artworks/2/"]
}
```

The page joins `baseUrl` + each path.

## Add artist page
Run add_artist.py script from repo root.

Asks the artist's name and page link, adds both to artist-pages in archives.json. You can also pass them directly: 

python3 scripts/add_artist.py "Artist Name" https://example.com/.

Refuses links that don't start with http and ones already listed. Commit and push new archives.json file at end.

## Refresh/rescrape
Running any of the scraping scripts will refresh archives.json.

## Build Requirements
Python 3.8 or newer; standard library.

# Fading decorations

Cutouts (jewelry, coins, artwork...) fade in and out in the background of the page.

## Add images
Cutouts need a transparent background (PNG or WebP). From the repo root, run (on Windows use `py` instead of `python3`):

```
python3 scripts/add_decor.py
```

Script asks for image file(s) and where the original photo came from. If a photo is on
**Wikimedia Commons**, there is a special procedure: paste the page address and it fills in the 
title, author, license and links itself, then shows you everything to confirm before saving. 
Several cutouts of the same photo share one credit automatically. It also refuses licenses 
that forbid derivatives (a cutout counts as one) and reminds you when a license is ShareAlike.

Shortcut, if you'd rather skip the questions:

```
python3 scripts/add_decor.py ring1.png ring2.png --commons "https://commons.wikimedia.org/wiki/File:..." --kind jewelry
```

For a source that isn't on Commons, give the details yourself (or leave them out and it will ask):

```
python3 scripts/add_decor.py coin.png --title "Silver coin" --author "Jane Doe" \
  --source-url "https://example.org/coin" --license "CC BY 4.0" \
  --license-url "https://creativecommons.org/licenses/by/4.0/" --kind coin
```

Afterwards, upload `decor.json` and the new files in `assets/decor/` to GitHub and commit.
(You can also edit `decor.json` by hand: `credits` lists sources, `items` lists images.)

## How credits work
- Every image in `decor.json` must name a credit id. An image without a valid credit is skipped.
- The page shows an "Image credits" dropdown in the footer, listing every source in use.
- Licenses like CC BY-SA require credit and that your edited copies stay under the same
  license: keep the license and "changes made" note accurate for each credit.

## Tweaking decor effects
Settings are at the top of `decor.js`. They allow you to modify: how many show at once, fade speed, 
size, and opacity. Images avoid the text column when there's room, and users with "reduce motion" enabled
see a few faint still images instead.
