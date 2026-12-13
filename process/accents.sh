#!/bin/sh
# Cut out each image's key accent colour (the red of a lantern, a lit door) as a see-through layer:
# source/bg-*.png -> accent-*.webp. The pages lay this over the colour wash, so the wash tints
# everything except the accent, which stays vivid.
# Usage: sh process/accents.sh            (run from the repo root; needs ffmpeg with libwebp)
# Each entry is name:threshold — how much redder than green/blue a pixel must be to count as accent.
set -e
cd "$(dirname "$0")/.."
for job in gold:85 grey:22 white:26 blue:30 black:30 umber:75 jade:45; do
  n=${job%%:*}; t=${job##*:}
  m="clip((r(X,Y)-max(g(X,Y),b(X,Y))-$t)*255/40,0,255)"
  ffmpeg -v error -y -i "source/bg-$n.png" -filter_complex \
    "[0]format=gbrp,split[c][k];[k]geq=r='$m':g='$m':b='$m',format=gray,gblur=sigma=1.5[a];[c]eq=saturation=1.3[v];[v][a]alphamerge" \
    -c:v libwebp -quality 86 -compression_level 6 "accent-$n.webp"
  echo "accent-$n.webp"
done
