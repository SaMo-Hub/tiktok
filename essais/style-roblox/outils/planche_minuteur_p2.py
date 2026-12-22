# Assemble les images de relecture (3 par plan) : python3 outils/planche_minuteur_p2.py <dossier> <sortie.jpg> [plans par ligne] [premier] [dernier]
import sys, glob, re
from PIL import Image
f = sorted(glob.glob(sys.argv[1] + "/*.jpeg"), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))
n = int(sys.argv[3]) if len(sys.argv) > 3 else 4
if len(sys.argv) > 5: f = f[int(sys.argv[4]) * 3:int(sys.argv[5]) * 3]
w, h = Image.open(f[0]).size
g = 10
lig = (len(f) // 3 + n - 1) // n
out = Image.new("RGB", (n * (3 * w + g), lig * (h + g)), (255, 255, 255))
for i, p in enumerate(f):
    q = i // 3
    out.paste(Image.open(p), ((q % n) * (3 * w + g) + (i % 3) * w, (q // n) * (h + g)))
out.save(sys.argv[2], quality=86)
print(out.size)
