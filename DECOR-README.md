# Fading decorations

Cutout images (jewelry, coins, artwork...) fade in and out in the background of the page.

## Hook it up (once)
1. Put these into your repo, keeping the folders: `decor.js`, `decor.json`, `assets/decor/`, `scripts/add_decor.py`.
2. Add this line to `index.html`, just before `</body>`:
   ```html
   <script src="decor.js" defer></script>
   ```

## Add images
Cutouts need a transparent background (PNG or WebP). From the repo root, run (on Windows use `py` instead of `python3`):

```
python3 scripts/add_decor.py
```

It asks for the image file(s) and where the original photo came from. For a photo on
**Wikimedia Commons**, paste the page address and it fills in the title, author, license and
links itself, then shows you everything to confirm before saving. Several cutouts of the same
photo share one credit automatically. It also refuses licenses that forbid derivatives
(a cutout counts as one) and reminds you when a license is ShareAlike.

Shortcuts, if you'd rather skip the questions:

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

## Tweaking the look
Settings are at the top of `decor.js`: how many show at once, fade speed, size and opacity.
Images avoid the text column when there's room, and people with "reduce motion" turned on
see a few faint still images instead.
