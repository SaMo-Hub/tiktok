"""Planche de nos visages seuls (sans référence), lisible sur téléphone.
Usage : PY -I outils/planche_visages.py v14  ->  planches/visages-v14.jpg"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
v = sys.argv[1]
ORDRE = [('neutre', 'neutre'), ('neutre_b', 'neutre 2'), ('blase', 'blasé'), ('blase_b', 'blasé 2'),
         ('heureux', 'heureux'), ('joie', 'joie'), ('inquiet', 'inquiet'), ('triste', 'triste'),
         ('peur', 'peur'), ('pleurs', 'pleurs'), ('colere', 'colère'), ('agace', 'agacé')]
C, T, M, H = 4, 520, 70, 60
F = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 40)
FT = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 46)
L = (len(ORDRE) + C - 1) // C
im = Image.new('RGB', (C * T, H + 20 + L * (T + M)), (236, 232, 226))
d = ImageDraw.Draw(im)
d.text((24, 14), f'Visages, style Historically ({v}) : une seule tête, seule l\'expression change', fill=(30, 24, 22), font=FT)
for i, (e, nom) in enumerate(ORDRE):
    x, y = (i % C) * T, H + 20 + (i // C) * (T + M)
    p = Image.open(f'briques/visage/{v}/{e}.png').convert('RGBA')
    bb = (185, 143, 839, 797) if v.endswith('f') else p.getbbox()   # fiche : même cadre pour toutes (tête de base)
    p = p.crop(bb)
    s = (T - 60) / max(p.size); p = p.resize((int(p.width * s), int(p.height * s)), Image.LANCZOS)
    im.paste(p, (x + (T - p.width) // 2, y + M + (T - 20 - p.height) // 2), p)
    w = d.textlength(nom, font=F); d.text((x + (T - w) / 2, y + 14), nom, fill=(30, 24, 22), font=F)
out = f'planches/visages-{v}.jpg'; im.save(out, quality=92); print(os.path.abspath(out), im.size)
