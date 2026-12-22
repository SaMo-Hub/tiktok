"""Planches de contrôle des personnages, de l'effacement et des objets de « Le jour et la nuit » (v18, 22/12/2026).

Rendus d'abord (src/index-v18-fiche.tsx, une section par dossier, voir src/t4/FicheJourNuit.tsx), puis :
  /usr/bin/python3 outils/planche_jour_nuit.py
→ episodes/v18-jour-nuit-p1/fiches/gros-plans-1.jpg, gros-plans-2.jpg (face · 3/4 · 3/4 · profil), expressions.jpg, groupe.jpg, effacement.jpg, objets.jpg
"""
import glob, os, re
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOS = os.path.join(ICI, "episodes/v18-jour-nuit-p1/fiches")
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)
GP = ["GARCON · œil 151", "LILA · œil 152", "BOULANGER · œil 153", "BOULANGER_JEUNE · œil 153", "VIEILLE · œil 154", "HOMME_NUIT · œil 155"]
ANGLES = ["face", "3/4", "3/4 autre côté", "profil"]
EXPR = ["pensif", "surpris", "sourire", "rire", "émerveillé", "triste", "choqué", "malice", "curieuse", "émerveillée", "déterminée", "yeux fermés"]


def images(dossier):
    l = glob.glob(os.path.join(DOS, dossier, "*.jpeg"))
    return sorted(l, key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def grille(fichiers, titre, sortie, cols, C, legendes):
    rangs = (len(fichiers) + cols - 1) // cols
    S = Image.new("RGB", (cols * C, rangs * C + 64), (24, 25, 30)); d = ImageDraw.Draw(S); d.text((18, 14), titre, font=police, fill=(240, 236, 228))
    for i, p in enumerate(fichiers):
        x, y = (i % cols) * C, 64 + (i // cols) * C
        S.paste(Image.open(p).resize((C, C)), (x, y)); d.text((x + 8, y + 6), legendes[i], font=petite, fill=(255, 230, 120))
    S.save(sortie, quality=88); print(sortie)


if __name__ == "__main__":
    gp = images("brut-gp")
    if len(gp) >= 24:
        for n, idx in ((1, range(0, 3)), (2, range(3, 6))):
            fs = [f for k in idx for f in gp[k * 4:k * 4 + 4]]
            grille(fs, "« Le jour et la nuit » — " + " / ".join(GP[k].split(" ·")[0] for k in idx) + " : face · 3/4 · 3/4 · profil", os.path.join(DOS, f"gros-plans-{n}.jpg"), 4, 520,
                   [f"{GP[k]} — {ANGLES[j]}" if False else ANGLES[j] for k in idx for j in range(4)])
    e = images("brut-expr")
    if e: grille(e, "Expressions : garçon (7) puis Lila (5)", os.path.join(DOS, "expressions.jpg"), 4, 520, EXPR)
    ef = images("brut-effacement")
    if ef: grille(ef, "Effacement : « part » (garçon, doré) 0 · 25 · 50 · 75 · 100 %, puis « vient » (homme de la nuit, bleu argent)", os.path.join(DOS, "effacement.jpg"), 5, 430,
                  [f"part {p}%" for p in (0, 25, 50, 75, 100)] + [f"vient {p}%" for p in (0, 25, 50, 75, 100)])
    o = images("brut-objets")
    if o: grille(o, "Objets : étoile en papier (en main de Lila, seule), miche entière · part à moitié sortie · part découpée, caillou", os.path.join(DOS, "objets.jpg"), 4, 520,
                 ["étoile en main (Lila)", "étoile seule", "étoile (dessous)", "miche entière", "miche entame 0,5", "miche entame 1", "caillou"])
    g = images("brut-groupe")
    if g:
        W = 1920; S = Image.new("RGB", (W, 540 * len(g) + 64), (24, 25, 30)); d = ImageDraw.Draw(S)
        d.text((18, 14), "Groupe : les 6 principaux, puis 8 figurants jour et 8 nuit", font=police, fill=(240, 236, 228))
        for i, p in enumerate(g): S.paste(Image.open(p).crop((0, 270, W, 810)), (0, 64 + i * 540))
        out = os.path.join(DOS, "groupe.jpg"); S.save(out, quality=88); print(out)
