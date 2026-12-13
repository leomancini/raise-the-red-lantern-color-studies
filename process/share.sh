#!/bin/sh
# Make the share pages: <name>/index.html for each colour, so https://rtrl-tribute.leo.gd/<name>
# is a real address with that colour's own link preview (title and picture). Link previewers
# never see the "#amber" part of an address, so a preview can't follow it; it can follow a path.
# A person who opens the page is sent straight on to the gallery, opened on that card.
# Usage: sh process/share.sh              (all pages, run from the repo root)
#        sh process/share.sh red blue     (only these)
set -e
cd "$(dirname "$0")/.."

if [ $# -gt 0 ]; then pages=$*; else
  pages=$(for f in bg-*.webp; do n=${f#bg-}; echo "${n%.webp}"; done)
fi

for n in $pages; do
  title="$(printf '%s' "$n" | cut -c1 | tr '[:lower:]' '[:upper:]')$(printf '%s' "$n" | cut -c2-)"
  mkdir -p "$n"
  cat > "$n/index.html" <<HTML
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>$title</title>
<link rel="icon" type="image/svg+xml" href="../favicon-$n.svg">
<meta property="og:type" content="website">
<meta property="og:title" content="$title">
<meta property="og:url" content="https://rtrl-tribute.leo.gd/$n">
<meta property="og:image" content="https://rtrl-tribute.leo.gd/og-$n.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<!-- Made by process/share.sh. The link preview for the gallery opened on this card. -->
<script>location.replace("../#$n");</script>
<style>html { background: #000; } a { color: #888; font: 14px sans-serif; }</style>
</head>
<body>
<noscript><a href="../#$n">$title</a></noscript>
</body>
</html>
HTML
  echo "$n/index.html"
done
