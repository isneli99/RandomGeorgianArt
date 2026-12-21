# Fading decorations

Cutout images (jewelry, coins, artwork...) fade in and out in the background of the page.

## Hook it up (once)
1. Put these into your repo, keeping the folders: `decor.js`, `decor.json`, `assets/decor/`, `scripts/add_decor.py`.
2. Add this line to `index.html`, just before `</body>`:
   ```html
   <script src="decor.js" defer></script>
   ```

## Add an image
Cutouts need a transparent background (PNG or WebP). From the repo root:

```
python3 scripts/add_decor.py my-cutout.png --credit some-credit-id --kind coin \
  --title "Name of the source photo" --author "Photographer" \
  --source-url "https://link-to-the-original-page" \
  --license "CC BY-SA 4.0" --license-url "https://creativecommons.org/licenses/by-sa/4.0/" \
  --note "cut out, background removed"
```

The title/author/source/license options are only needed the first time you use a new
`--credit` id. For more cutouts from a photo that is already credited, just give the id:

```
python3 scripts/add_decor.py another-ring.png --credit enamel-rings --kind jewelry
```

The script copies the image to `assets/decor/` and records it in `decor.json`.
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
