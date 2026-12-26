#!/bin/bash
# bl.sh ausgabe breite spalten bild...  -> legt Vorschaubilder zusammen
python3 - "$@" <<'P'
import sys,cv2,numpy as np
o,b,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);A=[cv2.imread(f) for f in sys.argv[4:]];A=[a for a in A if a is not None]
w=b//c;A=[cv2.resize(a,(w,round(a.shape[0]*w/a.shape[1])),interpolation=cv2.INTER_AREA) for a in A];h=max(a.shape[0] for a in A);A=[cv2.copyMakeBorder(a,0,h-a.shape[0],0,0,cv2.BORDER_CONSTANT) for a in A]
while len(A)%c:A.append(np.zeros_like(A[0]))
cv2.imwrite(o,np.vstack([np.hstack(A[i:i+c]) for i in range(0,len(A),c)]),[cv2.IMWRITE_JPEG_QUALITY,90])
P
