"""Avant / après des retouches de « Le cadeau vide » (moufles de Sam, macarons de Pia, cheveux d'Anselme vieux). Usage : /usr/bin/python3 outils/planche_retouches_cv.py"""
import os
from PIL import Image, ImageDraw, ImageFont
D = "out/t4/cadeau-vide"
def im(dos, n):
    for f in ("element-%02d.jpeg" % n, "element-%03d.jpeg" % n):
        p = os.path.join(D, dos, f)
        if os.path.exists(p): return Image.open(p)
F = ImageFont.truetype("public/Outfit-Black.ttf", 30)
cells = [("Sam 3/4", 1*4+1, (170,0,910,1080)), ("Sam tête", 28+1*4+1, None), ("Sam boîte", 88, None),
         ("Pia 3/4", 2*4+1, (170,0,910,1080)), ("Pia profil", 2*4+2, (170,0,910,1080)), ("Pia tête", 28+2*4+1, None),
         ("Anselme 3/4", 6*4+1, (170,0,910,1080)), ("Anselme tête", 28+6*4+1, None)]
W, H = 330, 400
S = Image.new("RGB", (W*len(cells)//1, 2*H+90), (24,25,30)); d = ImageDraw.Draw(S)
for k, (nom, n, c) in enumerate(cells):
    d.text((k*W+8, 6), nom, font=F, fill=(240,236,228))
    for r, dos in enumerate(["rendu-avant", "rendu"]):
        i = im(dos, n); i = i.crop(c) if c else i
        S.paste(i.resize((W-6, H-6)) if not c else i.resize((int(i.width*(H-6)/i.height), H-6)).crop((0,0,W-6,H-6)), (k*W, 50+r*H))
d.text((8, 2*H+55), "ligne haute : avant, ligne basse : après", font=F, fill=(200,200,210))
S.save(D+"/retouches.jpg", quality=88)
