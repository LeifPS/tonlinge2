#!/bin/bash
# Bündelt das Spiel. Jede Datei bekommt ihren Fingerabdruck in die Adresse, damit nie alte und neue Teile gemischt werden.
cd "$(dirname "$0")/.." || exit 1
B=$(cat public/*.bin public/*.webp | md5sum | cut -c1-8)
for f in spiel schau; do [ -f src/$f.js ] && npx esbuild src/$f.js --bundle --format=esm --minify-syntax --minify-whitespace --define:BAU="\"$B\"" --outfile=public/$f.js --log-level=warning; done
V=$(cat public/spiel.js public/spiel.css | md5sum | cut -c1-8)
sed -i -E "s#(spiel\.css|src=\"spiel\.js)(\?v=[0-9a-f]+)?\"#\1?v=$V\"#g" public/index.html
