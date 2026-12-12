#!/bin/sh
# Make the web copies of the backgrounds: source/bg-*.png (full size, lossless) -> bg-*.webp (site).
# Usage: sh process/compress.sh            (run from the repo root; needs ffmpeg with libwebp)
set -e
cd "$(dirname "$0")/.."
for f in source/bg-*.png; do
  n=$(basename "$f" .png)
  ffmpeg -v error -y -i "$f" -c:v libwebp -quality 84 -compression_level 6 "$n.webp"
  echo "$n.webp"
done
