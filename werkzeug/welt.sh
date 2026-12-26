#!/bin/bash
# Weltkarten neu rechnen und das Bodenbild als WebP ablegen
cd "$(dirname "$0")/.." && node werkzeug/welt.mjs && python3 -c "
import cv2;b=cv2.imread('/tmp/boden_welt.png');cv2.imwrite('public/boden_welt.webp',b,[cv2.IMWRITE_WEBP_QUALITY,86])"
