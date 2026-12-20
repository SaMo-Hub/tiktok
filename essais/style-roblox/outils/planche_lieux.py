#!/usr/bin/env python3
"""Planche par lieu : en haut nos images (un ou plusieurs dossiers RelectureFlamme pas 0,5), en bas la référence du lieu.
  python3 outils/planche_lieux.py <sortie.jpg> <lieu> <dossier>[,<dossier2>] <i1,i2,…> [refs séparées par des virgules]"""
import sys, os, glob
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
import contraste as C
sortie, lieu, dossiers, idx = sys.argv[1:5]
refs = sys.argv[5].split(",") if len(sys.argv) > 5 else sorted(C.REF_LIEUX[lieu])[:4]
w, h = 216, 384
rows = []
for d in dossiers.split(","):
    fs = sorted(f for f in os.listdir(d) if f.endswith((".jpeg", ".jpg", ".png")))
    rows.append([os.path.join(d, fs[int(i)]) for i in idx.split(",")])
rows.append(refs)
n = max(len(r) for r in rows)
P = Image.new("RGB", (n * w, len(rows) * h), "#202020")
for y, r in enumerate(rows):
    for x, f in enumerate(r): P.paste(Image.open(f).convert("RGB").resize((w, h)), (x * w, y * h))
P.save(sortie, quality=85)
