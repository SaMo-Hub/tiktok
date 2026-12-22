"""Planches de contrôle des personnages de « La main vide » (a54, Anime Cube, 22/12/2026).

Rendu d'abord (entrée à part, toujours --frames, --concurrency=1, par silence.sh) :
  ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54-fiche.tsx FicheMainVide out/t4/main-vide/rendu --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --frames=0-70
  ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a54-fiche.tsx FicheMainVideRang out/t4/main-vide/rang --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --frames=0-2
puis : /usr/bin/python3 outils/planche_main_vide.py [suffixe]
  → out/t4/main-vide/fiche<suffixe>.jpg (une ligne par personnage, le bras de Nao, puis les rangs) et fiche-visages<suffixe>.jpg
    (expressions d'Eli, Nao et la gamine). L'ordre des vues recopie `VUES_MV` et `RANGS_MV` de src/t4/FicheMainVide.tsx.
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "out/t4/main-vide")
SUF = sys.argv[1] if len(sys.argv) > 1 else ""
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 20)
FOND = (24, 25, 30)

V6 = ["pied-face", "pied-34", "pied-profil", "pied-dos", "tete-face", "tete-34"]
V4 = ["pied-face", "pied-34", "pied-dos", "tete-face"]
E_ELI = ["neutre", "sourire", "determine", "surpris", "triste", "douleur", "colere"]
E_NAO = ["neutre", "sourire", "malice", "calme", "determine", "surpris", "triste", "douleur", "colere"]
E_GAM = ["neutre", "moqueur", "rire", "surpris", "emu"]
BRAS = ["nao-bras-v0", "nao-bras-v05", "nao-bras-v1", "nao-bras-coude", "nao-bras-sortie", "nao-bras-tombe", "nao-bras-gueri", "nao-bras-dos"]
VUES = []
for n in ("eli", "nao", "gamine", "costaud", "vieille"):
    VUES += [f"{n}-{v}" for v in V6]
for n in ("vainqueur", "vaincu"):
    VUES += [f"{n}-{v}" for v in V4]
VUES += [f"eli-{e}" for e in E_ELI] + [f"nao-{e}" for e in E_NAO] + [f"gamine-{e}" for e in E_GAM]
VUES += ["costaud-rire", "vieille-emu", "vaincu-vide"] + BRAS + ["gamine-lueur"]
RANGS = ["ados du tournoi (adoMV 0-8)", "foule des gradins (fouleMV 0-7)", "distribution : vainqueur, vaincu, costaud, Nao, Eli, gamine, vieille dame"]

LIGNES = [
    ("Eli", "héros · œil 171 · 0,92", [f"eli-{v}" for v in V6] + [f"eli-{e}" for e in E_ELI]),
    ("Nao", "grand frère · œil 172 · 1,05", [f"nao-{v}" for v in V6] + [f"nao-{e}" for e in E_NAO]),
    ("Nao : le bras", "veines 0 / 0,5 / 1 · coude · sortie · tombe · guéri · dos", BRAS),
    ("La gamine", "œil 173 · 0,75", [f"gamine-{v}" for v in V6] + [f"gamine-{e}" for e in E_GAM] + ["gamine-lueur"]),
    ("Costaud · vieille", "œil 174 · œil 175", [f"costaud-{v}" for v in V6] + ["costaud-rire"] + [f"vieille-{v}" for v in V6] + ["vieille-emu"]),
    ("Vainqueur · vaincu", "ouverture (têtes de figurants)", [f"vainqueur-{v}" for v in V4] + [f"vaincu-{v}" for v in V4] + ["vaincu-vide"]),
]


def images(dossier):
    return sorted(glob.glob(os.path.join(dossier, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def tuile(chemin, nom, H):
    im = Image.open(chemin)
    if "pied" in nom:
        im = im.crop((200, 0, 880, 1350))
    return im.resize((round(im.width * H / im.height), H))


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
    d.text((20, 18), "« La main vide » (a54) — personnages de référence, style Anime Cube, jour (22/12/2026)", font=police, fill=(240, 236, 228))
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
    # gros plans des expressions : Eli, Nao, la gamine (une ligne chacun)
    rangs = [[f"eli-{e}" for e in E_ELI], [f"nao-{e}" for e in E_NAO], [f"gamine-{e}" for e in E_GAM] + ["gamine-lueur"]]
    T = 380
    tw = round(T * 1080 / 1350)
    D = Image.new("RGB", (max(len(r) for r in rangs) * (tw + G) + 20, 70 + len(rangs) * (T + 30)), FOND)
    dd = ImageDraw.Draw(D)
    dd.text((20, 14), "Visages : expressions d'Eli, de Nao (malice = sourire en coin, calme = las) et de la gamine", font=police, fill=(240, 236, 228))
    for j, r in enumerate(rangs):
        for k, n in enumerate(r):
            t = tuile(idx[n], n, T); cx, cy = 10 + k * (tw + G), 70 + j * (T + 30)
            D.paste(t, (cx, cy)); dd.text((cx + 4, cy + T + 2), n, font=petite, fill=(220, 216, 210))
    D.save(os.path.join(OUT, f"fiche-visages{SUF}.jpg"), quality=86)
    print(os.path.join(OUT, f"fiche-visages{SUF}.jpg"))


fiche()
