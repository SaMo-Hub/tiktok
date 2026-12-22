"""Planches de contrôle des personnages du « Roi Démon » (a52, Anime Cube, 21/12/2026).

Rendu d'abord (entrée à part, toujours --frames) :
  ../../node_modules/.bin/remotion render src/index-a52-fiche.tsx FicheRoiDemon out/t4/roi-demon/rendu --sequence --image-format=jpeg --concurrency=2 --frames=0-53
  ../../node_modules/.bin/remotion render src/index-a52-fiche.tsx FicheRoiDemonRang out/t4/roi-demon/rang --sequence --image-format=jpeg --concurrency=1 --frames=0-4
puis : /usr/bin/python3 outils/planche_roi_demon.py [suffixe]
  → out/t4/roi-demon/fiche<suffixe>.jpg (une ligne par personnage ou groupe de variantes, puis les rangs) + fiche-visages<suffixe>.jpg
    (gros plans seulement). L'ordre des vues recopie `VUES` et `RANGS` de src/t4/FicheRoiDemon.tsx.
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "out/t4/roi-demon")
SUF = sys.argv[1] if len(sys.argv) > 1 else ""
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 20)
REF = os.path.join(ICI, "episodes/a52-roi-demon/reference/persos")
# comparaison : [vue, image de l'original, recadrage (x0, y0, x1, y1) dans l'image 720 × 1280, légende]
COMPARAISON = [("cmp-haru", "t79.jpg", (0, 120, 720, 1020), "Haru (Kuro)"), ("cmp-aiko", "t81.jpg", (0, 40, 720, 940), "Aiko (Leah)"),
               ("cmp-tenzo", "t57.jpg", (0, 60, 720, 960), "Tenzo (Malvar)"), ("cmp-eleve", "t63.jpg", (0, 120, 720, 1020), "élève"),
               ("cmp-paladin", "t60.5.jpg", (0, 120, 320, 520), "paladin")]
FOND = (24, 25, 30)

EXPR6 = ["neutre", "sourire", "surpris", "peur", "determine", "triste"]
VUES = []
for n in ("haru", "aiko", "tenzo"):
    VUES += [f"{n}-pied-face", f"{n}-pied-34", f"{n}-pied-dos", f"{n}-tete-face", f"{n}-tete-34"]
VUES += [f"haru-{e}" for e in EXPR6] + [f"aiko-{e}" for e in EXPR6]
VUES += ["tenzo-aimable", "tenzo-dur", "tenzo-dur-34", "tenzo-profil", "tenzo-tete-dos",
         "haru-lunettes", "haru-lunettes-34", "haru-lunettes-profil", "haru-lunettes-lueur", "haru-rouge", "haru-rouge-yeux", "haru-yeux",
         "aiko-buste-dos", "aiko-profil", "aiko-medaille",
         "moqueur-pied", "moqueur-tete", "moqueur-34", "moqueur-rire",
         "prof-pied", "prof-tete", "prof-34", "prof-profil",
         "paladin-a", "paladin-b", "paladin-a-tete", "paladin-dos",
         "cmp-haru", "cmp-aiko", "cmp-tenzo", "cmp-eleve", "cmp-paladin"]
RANGS = ["eleves (8)", "eleves de dos", "villageois", "escorte : paladins, Tenzo, prof, moqueur, Haru, Aiko", "le Roi Démon d'il y a 500 ans (taille 3,2) et Haru"]

LIGNES = [
    ("Haru", "héros · œil 141", [f"haru-{v}" for v in ("pied-face", "pied-34", "pied-dos", "tete-face", "tete-34")] + [f"haru-{e}" for e in EXPR6]),
    ("Haru (variantes)", "lunettes · lueur · yeux rouges", ["haru-lunettes", "haru-lunettes-34", "haru-lunettes-profil", "haru-lunettes-lueur", "haru-rouge", "haru-rouge-yeux", "haru-yeux"]),
    ("Aiko", "œil 142 · tête v1", [f"aiko-{v}" for v in ("pied-face", "pied-34", "pied-dos", "tete-face", "tete-34")] + [f"aiko-{e}" for e in EXPR6]),
    ("Aiko (détails)", "dos · profil · médaille", ["aiko-buste-dos", "aiko-profil", "aiko-medaille"]),
    ("Tenzo", "Grand Prêtre v1 · œil 143", [f"tenzo-{v}" for v in ("pied-face", "pied-34", "pied-dos", "tete-face", "tete-34", "aimable", "dur", "dur-34", "profil", "tete-dos")]),
    ("Moqueur · prof", "œil 144 · œil 145", ["moqueur-pied", "moqueur-tete", "moqueur-34", "moqueur-rire", "prof-pied", "prof-tete", "prof-34", "prof-profil"]),
    ("Paladins", "escorte de Tenzo", ["paladin-a", "paladin-b", "paladin-a-tete", "paladin-dos"]),
]


def images(dossier):
    return sorted(glob.glob(os.path.join(dossier, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def tuile(chemin, nom, H):
    im = Image.open(chemin)
    if "pied" in nom or nom.startswith("paladin-") and "tete" not in nom:
        im = im.crop((200, 0, 880, 1350))
    w = round(im.width * H / im.height)
    return im.resize((w, H))


def fiche():
    im = images(os.path.join(OUT, "rendu"))
    assert len(im) >= len(VUES), f"rendu incomplet : {len(im)} images pour {len(VUES)} vues"
    idx = {n: im[i] for i, n in enumerate(VUES)}
    H, LAB, G = 400, 300, 6
    larg = [LAB + sum(tuile(idx[n], n, H).width + G for n in vs) for _, _, vs in LIGNES]
    rg = images(os.path.join(OUT, "rang"))
    RW = 1240
    W = max(max(larg), 2 * RW + 30)
    HAUT = 80 + len(LIGNES) * (H + 34) + ((len(rg) + 1) // 2) * (round(RW * 1080 / 1920) + 40) + 20
    S = Image.new("RGB", (W, HAUT), FOND)
    d = ImageDraw.Draw(S)
    d.text((20, 18), "« Le Roi Démon » (a52) — personnages de référence, style Anime Cube, jour (21/12/2026)", font=police, fill=(240, 236, 228))
    y = 80
    for nom, info, vs in LIGNES:
        d.text((14, y + 150), nom, font=police, fill=(245, 240, 230)); d.text((14, y + 196), info, font=petite, fill=(190, 186, 200))
        x = LAB
        for n in vs:
            t = tuile(idx[n], n, H); S.paste(t, (x, y)); d.text((x + 6, y + H + 4), n, font=petite, fill=(220, 216, 210)); x += t.width + G
        y += H + 34
    for k, p in enumerate(rg):
        r = Image.open(p).resize((RW, round(RW * 1080 / 1920)))
        cx, cy = 10 + (k % 2) * (RW + 10), y + (k // 2) * (r.height + 40)
        S.paste(r, (cx, cy)); d.text((cx + 6, cy + r.height + 4), RANGS[k] if k < len(RANGS) else "", font=petite, fill=(255, 240, 160))
    S.save(os.path.join(OUT, f"fiche{SUF}.jpg"), quality=86)
    print(os.path.join(OUT, f"fiche{SUF}.jpg"))
    # gros plans seulement : 6 par ligne
    tetes = [n for n in VUES if "pied" not in n and not n.startswith("cmp-") and n not in ("paladin-a", "paladin-b", "paladin-dos", "aiko-buste-dos", "aiko-medaille")]
    T, C = 360, 7
    D = Image.new("RGB", (C * (round(T * 1080 / 1350) + G) + 20, 70 + ((len(tetes) + C - 1) // C) * (T + 30)), FOND)
    dd = ImageDraw.Draw(D)
    dd.text((20, 14), "Visages : gros plans (face, 3/4, profil, expressions, variantes)", font=police, fill=(240, 236, 228))
    for k, n in enumerate(tetes):
        t = tuile(idx[n], n, T); cx, cy = 10 + (k % C) * (t.width + G), 70 + (k // C) * (T + 30)
        D.paste(t, (cx, cy)); dd.text((cx + 4, cy + T + 2), n, font=petite, fill=(220, 216, 210))
    D.save(os.path.join(OUT, f"fiche-visages{SUF}.jpg"), quality=86)
    print(os.path.join(OUT, f"fiche-visages{SUF}.jpg"))

    # comparaison à la vidéo d'origine : original | nous, même cadrage
    T, PW = 640, 512
    C = Image.new("RGB", (3 * (2 * PW + 40) + 20, 80 + 2 * (T + 44)), FOND)
    dc = ImageDraw.Draw(C)
    dc.text((20, 18), "Comparaison : vidéo d'origine (framethesis.studio) | notre rendu (tête carrée, corps 0,82), même cadrage", font=police, fill=(240, 236, 228))
    for k, (vue, ref, box, leg) in enumerate(COMPARAISON):
        cx, cy = 10 + (k % 3) * (2 * PW + 40), 80 + (k // 3) * (T + 44)
        a = Image.open(os.path.join(REF, ref)).crop(box).resize((PW, T)); b = Image.open(idx[vue]).resize((PW, T))
        C.paste(a, (cx, cy)); C.paste(b, (cx + PW + 6, cy))
        dc.text((cx + 4, cy + T + 6), f"{leg} — original | nous", font=petite, fill=(255, 240, 160))
    C.save(os.path.join(OUT, f"comparaison-original{SUF}.jpg"), quality=86)
    print(os.path.join(OUT, f"comparaison-original{SUF}.jpg"))


fiche()
