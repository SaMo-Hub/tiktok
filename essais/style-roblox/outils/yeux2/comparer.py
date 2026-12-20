"""Original | reconstruction | écart, en grand. Usage : comparer.py NN sortie.png [x0 y0 x1 y1 z]"""
import sys
from lib import *
from PIL import ImageDraw
nn, out = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = [int(v) for v in sys.argv[3:7]] if len(sys.argv) > 6 else (30, 80, 560, 370)
z = float(sys.argv[7]) if len(sys.argv) > 7 else 2.5
fondc = sys.argv[8] if len(sys.argv) > 8 else "#f2d9cc"
a = rendre(open(f"{ICI}/originaux/oeil-{nn}.svg").read(), z, fondc)[..., :3]
b = rendre(open(f"{ICI}/modele/oeil-{nn}.svg").read(), z, fondc)[..., :3]
c = np.clip(np.abs(a - b).max(2, keepdims=True) * 3, 0, 1).repeat(3, 2)
cr = lambda im: Image.fromarray((im * 255).astype("uint8")).crop((int(x0 * z), int(y0 * z), int(x1 * z), int(y1 * z)))
A, B, Cc = cr(a), cr(b), cr(c)
pl = Image.new("RGB", (A.width, A.height * 3 + 20), (40, 40, 40))
pl.paste(A, (0, 0)); pl.paste(B, (0, A.height + 10)); pl.paste(Cc, (0, 2 * A.height + 20))
pl.save(out)
print("écart moyen", float(np.abs(a - b).mean()), "pixels > 0.25 :", int((np.abs(a - b).max(2) > 0.25).sum()))
