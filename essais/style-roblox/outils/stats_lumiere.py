# Compare référence et rendu TestLumiere (images 0-7) : couleur moyenne, luminance, saturation, part de noirs.
import sys, os
from PIL import Image
import numpy as np
NOMS = ["bougies", "salle", "jour", "nuit", "pouvoir", "crepuscule", "grosplan", "vide"]
def st(f):
    im = Image.open(f).convert("RGB").resize((270, 480))
    a = np.asarray(im).astype(float) / 255; h = np.asarray(im.convert("HSV")).astype(float) / 255; L = a.mean(2)
    m = (a.reshape(-1, 3).mean(0) * 255).astype(int)
    return f"rgb {m[0]:3d} {m[1]:3d} {m[2]:3d}  lum {L.mean():.2f}  p95 {np.percentile(L,95):.2f}  sat {h[...,1].mean():.2f}  noirs {(L<0.06).mean()*100:3.0f}%"
for i, n in enumerate(NOMS):
    print(f"{n:11s} ref  {st(f'out/t4/ref/lumiere/ref-{n}.jpg')}\n{'':11s} nous {st(max([f for f in (f'out/t4/lumiere/element-{i}.jpeg', f'out/t4/lumiere/element-{i:02d}.jpeg') if os.path.exists(f)], key=os.path.getmtime))}")
