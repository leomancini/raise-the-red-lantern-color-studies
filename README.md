# Colour tributes

Nine full-screen colour studies — red, rose, amber, gold, grey, white, blue, purple, black —
each a generated background with blended type moving across it.

Live: https://rtrl-tribute.leo.gd

## Pages

- `index.html` — looping gallery of all nine as cards (swipe, drag, or arrow keys)
- `cycle.html` — full-screen slideshow, fading to black between pages
- `red.html`, `rose.html`, … — the individual pages (`?t=1`, `?t=2` pick the other text sets)
- `tribute.css`, `texts.js` — shared styles and the text for every page

## Images

- `source/bg-*.png` — the full-size generated backgrounds, bars cropped off
- `bg-*.webp` — compressed copies the site uses (about 0.9 MB for all nine)

## Process

1. Shots were pulled from the film's trailer and one frame per shot kept as a colour reference.
   Those frames are not in this repo.
2. `process/generate_backgrounds.py` sends one reference frame plus a written prompt to Gemini's
   image model and saves a new image to `source/`. The prompts are in the script.
   It needs `GEMINI_API_KEY` in the environment and `REFERENCE_STILLS` pointing at the frames.
3. Letterbox bars baked into the results were cropped off with ffmpeg.
4. `process/compress.sh` makes the WebP copies.
5. Each page takes its palette from its image and sets its own blend modes for the type.

Pushing to `main` deploys the site.

`process/accents.sh` cuts each image's key accent colour (a red lantern, a lit door) out of the full-size original into a see-through `accent-*.webp`. The pages lay it over the colour wash, so the wash tints everything but the accent.
