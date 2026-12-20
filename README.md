# Random Georgian Art

A one-button static site: press it and you land on a random page from an archive of Georgian art.

## Publish on GitHub Pages
1. Create a repo and push these files to the `main` branch.
2. Settings → Pages → Deploy from a branch → `main` / root.
3. Your site appears at `https://<username>.github.io/<repo>/`.

To preview locally: `python3 -m http.server`, then open http://localhost:8000
(opening `index.html` directly won't work, because browsers block `fetch` on `file://`).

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

The page joins `baseUrl` + each path. Every page across all archives has equal odds.

## Refresh the art.gov.ge list
`python3 scripts/scrape_art_gov_ge.py` re-reads the site's artist index and updates `archives.json`.

## Note
art.gov.ge only has pages per artist (each shows that artist's works), not per artwork, so the button opens a random artist page.
