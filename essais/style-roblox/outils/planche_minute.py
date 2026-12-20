"""Planches de contrôle des personnages, animaux et objets de « La minute grise » (v07, 19/12/2026).

Rendus d'abord (src/index-v07-fiche.tsx, une section par dossier, voir src/t4/FicheMinuteGrise.tsx), puis :
  /usr/bin/python3 outils/planche_minute.py
→ episodes/v07-minute-grise-p1/fiches/gros-plans-<nom>.png (face · 3/4 · 3/4 · profil), lune-nuit.png, papi-cle.png, groupe.png,
  animaux-objets.png
"""
import glob, os, re
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOS = os.path.join(ICI, "episodes/v07-minute-grise-p1/fiches")
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 22)
GP = [("lune", "LUNE (lampe éteinte) · œil 37"), ("lune-lampe", "LUNE_LAMPE (allumée, faisceau)"), ("mamie-fenetre", "MAMIE_FENETRE · mèche blanche"),
      ("maman-meche", "MAMAN_MECHE · même mèche"), ("papi-cle", "PAPI_CLE"), ("maire-fiches", "MAIRE_FICHES"), ("enfant-masque", "ENFANT_MASQUE"),
      ("enfant-masque-front", "enfantMasque(front)"), ("monsieur-chapeau", "MONSIEUR_CHAPEAU"), ("figurant-nuit-3", "figurantNuit(3)"), ("figurant-nuit-8", "figurantNuit(8)")]
ANGLES = ["face", "3/4", "3/4 autre côté", "profil"]


def images(dossier):
    l = glob.glob(os.path.join(DOS, dossier, "*.jpeg")) + glob.glob(os.path.join(DOS, dossier, "*.png"))
    return sorted(l, key=lambda p: int(re.findall(r"(\d+)\.(?:jpeg|png)$", p)[0]))


def bandeau(w, h, txt):
    S = Image.new("RGB", (w, h + 64), (24, 25, 30)); ImageDraw.Draw(S).text((18, 14), txt, font=police, fill=(240, 236, 228)); return S


def ligne(fichiers, titre, sortie, C=540, legendes=None):
    S = bandeau(C * len(fichiers), C, titre); d = ImageDraw.Draw(S)
    for i, p in enumerate(fichiers):
        S.paste(Image.open(p).resize((C, C)), (i * C, 64))
        if legendes: d.text((i * C + 10, 70), legendes[i], font=petite, fill=(255, 230, 120))
    S.save(sortie); print(sortie)


def grille(fichiers, titre, sortie, cols=4, C=480, legendes=None):
    rangs = (len(fichiers) + cols - 1) // cols
    S = bandeau(cols * C, rangs * C, titre); d = ImageDraw.Draw(S)
    for i, p in enumerate(fichiers):
        x, y = (i % cols) * C, 64 + (i // cols) * C
        S.paste(Image.open(p).resize((C, C)), (x, y)); d.text((x + 8, y + 6), legendes[i] if legendes else str(i), font=petite, fill=(255, 230, 120))
    S.save(sortie); print(sortie)


if __name__ == "__main__":
    gp = images("brut-gp")
    for k, (nom, titre) in enumerate(GP):
        if len(gp) >= (k + 1) * 4: ligne(gp[k * 4:k * 4 + 4], f"« La minute grise » — {titre} : face · 3/4 · 3/4 · profil", os.path.join(DOS, f"gros-plans-{nom}.png"), legendes=ANGLES)
    n = images("brut-nuit")
    if n: ligne(n, "Lune sous la lumière de nuit (Eclairage4 nuit) : éteinte · faisceau tourné · projecteur · en pied", os.path.join(DOS, "lune-nuit.png"))
    b = images("brut-bustes")
    if b: grille(b, "Papi à la clé (face, 3/4, 3/4, profil, penché, couché, paume, pantoufles) · le maire et ses deux fiches", os.path.join(DOS, "papi-cle.png"), cols=4, C=480,
                 legendes=["face", "3/4", "3/4", "profil", "penché 30°", "couché", "clé dans la paume", "pantoufles mouillées", "maire : fiches", "maire : mains"])
    g = images("brut-groupe")
    if g:
        W = 1920; S = bandeau(W, 1080 * len(g) // 2, "Groupe à la même échelle : Léo · Lune · papi à la clé · maman à la mèche · mamie de la fenêtre · le maire")
        for i, p in enumerate(g): S.paste(Image.open(p).crop((0, 270, W, 810)), (0, 64 + i * 540))
        out = os.path.join(DOS, "groupe.png"); S.save(out); print(out)
    a, o = images("brut-animaux"), images("brut-objets")
    if a or o: grille(a + o, "Animaux (pigeon : marche, s'endort et bascule ; coq : gonfle, toile, paupières) et objets", os.path.join(DOS, "animaux-objets.png"), cols=6, C=400)
