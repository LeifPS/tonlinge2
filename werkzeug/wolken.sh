#!/bin/bash
cd "$(dirname "$0")/.." && node werkzeug/wolken.mjs && python3 -c "
import cv2;b=cv2.imread('/tmp/boden_wolken.png');cv2.imwrite('public/boden_wolken.webp',b,[cv2.IMWRITE_WEBP_QUALITY,84])"
