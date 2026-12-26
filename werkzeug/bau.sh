#!/bin/bash
cd "$(dirname "$0")/.." && for f in spiel schau; do [ -f src/$f.js ] && npx esbuild src/$f.js --bundle --format=esm --minify-syntax --minify-whitespace --outfile=public/$f.js --log-level=warning; done
