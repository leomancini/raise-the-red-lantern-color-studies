# Color studies

Nine full-screen color studies — red, rose, amber, gold, grey, white, blue, purple, black —
each a generated background with blended type moving across it.

Live: https://rtrl-color-studies.leo.gd

## Pages

- `index.html` — looping gallery of all nine as cards (swipe, drag, or arrow keys)
- `gallery.css`, `gallery.js` — the gallery's styles and script
- `share/amber.html`, … — copies of `index.html` with one card's title and link preview, made by
  `process/share.sh`; run it again whenever `index.html` changes
- `cycle.html` — full-screen slideshow, fading to black between pages
- `red.html`, `rose.html`, … — the individual pages (`?t=1`, `?t=2` pick the other text sets)
- `random.html` — opens one of the pages, picked at random each time
- `color-studies.css`, `texts.js` — shared styles and the text for every page

Addresses on the site (mapped to the files by `.htaccess`):

- `/gallery` — the gallery (`/` goes there)
- `/gallery/amber` — the gallery on one card, with that card's link preview; the address bar
  follows the card as you swipe, starting on `/gallery/red`
- `/amber`, `/cycle` — the pages on their own, full screen
- `/random` — goes to a random page

## Images

- `source/bg-*.png` — the full-size generated backgrounds, bars cropped off
- `bg-*.webp` — compressed copies the site uses (about 0.9 MB for all nine)
- `og-*.jpg` — 1200×630 link-preview (Open Graph) images, one per page

## Process

1. Shots were pulled from the film's trailer and one frame per shot kept as a colour reference.
   Those frames are not in this repo.
2. `process/generate_backgrounds.py` sends one reference frame plus a written prompt to Gemini's
   image model and saves a new image to `source/`. The prompts are in the script.
   It needs `GEMINI_API_KEY` in the environment and `REFERENCE_STILLS` pointing at the frames.
3. Letterbox bars baked into the results were cropped off with ffmpeg.
4. `process/compress.sh` makes the WebP copies.
5. Each page takes its palette from its image and sets its own blend modes for the type.
6. `process/og.sh` makes the link-preview images: it opens each page in headless Chrome and saves
   a 1200×630 picture of it, type included, as `og-*.jpg`.

Pushing to `main` deploys the site.

`process/accents.sh` cuts each image's key accent colour (a red lantern, a lit door) out of the full-size original into a see-through `accent-*.webp`. The pages lay it over the colour wash, so the wash tints everything but the accent.

## Adding a new scene

1. Add its prompt to `process/generate_backgrounds.py` and generate `source/bg-<name>.png`;
   crop off any letterbox bars.
2. Run `sh process/compress.sh` for `bg-<name>.webp`. If the image has a key accent colour,
   add a `<name>:<threshold>` entry to `process/accents.sh` and run it.
3. Copy an existing page to `<name>.html`; set its title, palette, wash, blend modes and `--bg`.
   Add `favicon-<name>.svg` and its text sets in `texts.js`.
4. Add the name to the page lists in `gallery.js`, `cycle.html` and `random.html`.
5. Make its Open Graph image: point the `og:title`, `og:url` and `og:image` tags in the page's
   `<head>` at `<name>`, then run `sh process/og.sh <name>` to make `og-<name>.jpg`.
   Run it again whenever the page's look or first text set changes.
6. Run `sh process/share.sh <name>` to make its share page, `share/<name>.html`.

`process/luma.sh` writes `luma.js`, a small brightness map of each background. The pages use it to place every small line of text on a shared 4-column grid, in the free cell where the picture behind it is calmest and contrasts most with the ink.
