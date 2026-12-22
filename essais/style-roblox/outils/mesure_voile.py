import sys, numpy as np
from PIL import Image
for f in sys.argv[1:]:
    a=np.asarray(Image.open(f).convert("RGB").resize((270,480)),float)/255
    a=a[:int(480*0.95)]
    Y=a@[0.2126,0.7152,0.0722]; mx=a.max(2); S=np.where(mx>0,(mx-a.min(2))/np.maximum(mx,1e-6),0)
    y=np.sort(Y.ravel()); n=len(y)
    print(f"{f.split('/')[-1]:28s} lum {Y.mean():.3f}  ecart {Y.std():.3f}  sat {S.mean():.3f}  sombres30 {y[:int(n*.3)].mean():.3f}  p5 {y[int(n*.05)]:.3f}  p95 {y[int(n*.95)]:.3f}")
