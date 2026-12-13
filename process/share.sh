#!/bin/sh
# Make the share pages: share/<name>.html for each colour, served as
# https://rtrl-color-studies.leo.gd/gallery/<name> (see .htaccess). Each is index.html, the
# gallery, with that colour's title, icon and link preview in its head, so the address loads
# the gallery directly on that card and a shared link shows that card. Link previewers never
# see the "#amber" part of an address, so a preview can't follow it; it can follow a path.
# Run it again whenever index.html changes.
# Usage: sh process/share.sh              (all pages, run from the repo root)
#        sh process/share.sh red blue     (only these)
set -e
cd "$(dirname "$0")/.."

if [ $# -gt 0 ]; then pages=$*; else
  pages=$(for f in bg-*.webp; do n=${f#bg-}; echo "${n%.webp}"; done)
fi

mkdir -p share
for n in $pages; do
  title="$(printf '%s' "$n" | cut -c1 | tr '[:lower:]' '[:upper:]')$(printf '%s' "$n" | cut -c2-)"
  sed -e "s|<title>Red</title>|<title>$title</title>|" \
      -e "s|favicon-red.svg|favicon-$n.svg|" \
      -e "s|og:title\" content=\"[^\"]*\"|og:title\" content=\"$title\"|" \
      -e "s|og:url\" content=\"[^\"]*\"|og:url\" content=\"https://rtrl-color-studies.leo.gd/gallery/$n\"|" \
      -e "s|og-red.jpg|og-$n.jpg|" \
      -e "s|^<!-- On the site.*|<!-- Made by process/share.sh from index.html: the gallery, opened on this card. -->|" \
      index.html > "share/$n.html"
  echo "share/$n.html"
done
