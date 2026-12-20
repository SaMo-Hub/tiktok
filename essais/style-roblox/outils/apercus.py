"""Aperçus sans HTTP : Studio affiche une suite de vues marquées 1700, 1701… (2,5 s chacune, lancées par
execute_luau) ; ce script capture la fenêtre en boucle et enregistre chaque vue lue deux fois de suite.
Usage : python3 outils/apercus.py <dossier> <nom1> <nom2> …   (nom i ↔ marqueur 1700 + i - 1)
Écrit <dossier>/<nom>.jpg (540 × 960) et <dossier>/planche.jpg."""
import os, sys, time
ICI = os.path.dirname(os.path.abspath(__file__))
sys.argv = [sys.argv[0], os.path.join(ICI, "..", "etalon", "tournage", "images")] + sys.argv[1:]
src = open(os.path.join(ICI, "capture.py")).read().split('print("fenêtre", WID')[0]
exec(src.replace("ICI = os.path.dirname(os.path.abspath(__file__))", f"ICI = {ICI!r}"))
from PIL import Image

dossier, noms = sys.argv[2], sys.argv[3:]
os.makedirs(dossier, exist_ok=True)
vus, prec, t0, parti = set(), None, time.time(), False
while len(vus) < len(noms) and time.time() - t0 < 30 + 6 * len(noms):
    im, m = capture_rapide()
    if m == 1700:
        parti = True          # une vue restée affichée d'un aperçu précédent ne compte pas
    if parti and m is not None and m == prec and 1700 <= m < 1700 + len(noms) and m not in vus:
        im.resize((540, 960), Image.LANCZOS).save(os.path.join(dossier, noms[m - 1700] + ".jpg"), quality=90)
        vus.add(m)
    prec = m
ims = [Image.open(os.path.join(dossier, n + ".jpg")) for n in noms if os.path.exists(os.path.join(dossier, n + ".jpg"))]
if ims:
    P = Image.new("RGB", (270 * len(ims), 480), "white")
    for i, im in enumerate(ims):
        P.paste(im.resize((270, 480)), (270 * i, 0))
    P.save(os.path.join(dossier, "planche.jpg"), quality=88)
print(len(vus), "/", len(noms), "manquants :", [noms[i] for i in range(len(noms)) if 1700 + i not in vus])
