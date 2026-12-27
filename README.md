# Random Georgian Art

Live site: https://isneli99.github.io/RandomGeorgianArt/

A static site with one button: press it and you land on a random page from an archive of Georgian art.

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

## Refresh/rescrape
Running any of the scraping scripts will refresh archives.json.

## Build Requirements
Python 3.8 or newer; standard library.
