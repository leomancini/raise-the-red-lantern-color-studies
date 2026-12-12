#!/bin/sh
# Make the Open Graph (link preview) images: a 1200x630 picture of each page as it looks in a
# browser, type and all -> og-*.jpg. Each page's <head> points at its own picture.
# Usage: sh process/og.sh                 (all pages, run from the repo root)
#        sh process/og.sh red blue        (only these)
# Needs Google Chrome and ffmpeg. Set CHROME if Chrome is somewhere else.
# Run it on a Mac: the pages use the system's Songti SC, PingFang SC and Avenir Next.
set -e
cd "$(dirname "$0")/.."
CHROME=${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

if [ $# -gt 0 ]; then pages=$*; else
  pages=$(for f in bg-*.webp; do n=${f#bg-}; echo "${n%.webp}"; done)
fi

for n in $pages; do
  # drawn at twice the size, then scaled down, so the type stays crisp
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$tmp/profile" \
    --window-size=1200,630 --force-device-scale-factor=2 --virtual-time-budget=4000 \
    --screenshot="$tmp/$n.png" "file://$PWD/$n.html?nofade" >/dev/null 2>&1
  ffmpeg -v error -y -i "$tmp/$n.png" -vf "scale=1200:630:flags=lanczos" -q:v 3 "og-$n.jpg"
  echo "og-$n.jpg"
done
