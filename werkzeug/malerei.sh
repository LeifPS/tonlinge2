#!/bin/bash
# Malt Wolken- und Laubbilder (braucht gcc und python3 mit opencv)
cd "$(dirname "$0")/.." && gcc -O3 -march=native -ffast-math -o /tmp/malerei werkzeug/malerei.c -lm && /tmp/malerei && python3 - <<'P'
import numpy as np,cv2
def l(n,w,h): a=np.fromfile(n,np.uint8).reshape(h,w,4); return a[:,:,[2,1,0,3]]
cv2.imwrite('public/wolken.webp',l('/tmp/wolken.raw',2048,2048),[cv2.IMWRITE_WEBP_QUALITY,88])
z=np.zeros((1536,2048,4),np.uint8);z[:]=(128,128,128,0);z[:1024]=l('/tmp/laub.raw',2048,1024);z[1024:,:1024]=l('/tmp/laub2.raw',1024,512)
cv2.imwrite('public/laub.webp',cv2.resize(z,(1024,768),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,92])
P
