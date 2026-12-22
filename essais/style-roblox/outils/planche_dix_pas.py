"""Planches de contrôle des personnages de « Dix pas » (a55, Anime Cube, 22/12/2026).

Rendu d'abord (entrée à part, toujours --frames, --concurrency=1, par silence.sh) :
  ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a55-fiche.tsx FicheDixPas out/t4/dix-pas/rendu --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --frames=0-87
  ../../outils/silence.sh ../../node_modules/.bin/remotion render src/index-a55-fiche.tsx FicheDixPasRang out/t4/dix-pas/rang --sequence --image-format=jpeg --concurrency=1 --timeout=120000 --frames=0-5
puis : /usr/bin/python3 outils/planche_dix_pas.py [suffixe]   (ou --coupes, après le rendu de FicheDixPasCoupes → coupes.jpg)
  → out/t4/dix-pas/fiche<suffixe>.jpg (une ligne par personnage, poses, nuit, puis les rangs) et fiche-visages<suffixe>.jpg
    (expressions). L'ordre des vues recopie `VUES_DP` et `RANGS_DP` de src/t4/FicheDixPas.tsx.
"""
import glob
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "out/t4/dix-pas")
SUF = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else ""
F = os.path.join(ICI, "public/Outfit-Black.ttf")
police, petite = ImageFont.truetype(F, 34), ImageFont.truetype(F, 20)
FOND = (24, 25, 30)

V6 = ["pied-face", "pied-34", "pied-profil", "pied-dos", "tete-face", "tete-34"]
V4 = ["pied-face", "pied-34", "pied-dos", "tete-face"]
E_NINO = ["neutre", "triste", "surpris", "choque", "determine", "fermes", "peur", "emu"]
E_TIMO = ["neutre", "malice", "sourire", "emu", "rage"]
E_GARDE = ["cri", "peur", "choque", "emu"]
VUES = []
VUES += [f"nino-{v}" for v in V6] + [f"nino6-{v}" for v in V4] + [f"timo-{v}" for v in V6] + [f"timo13-{v}" for v in V4]
VUES += [f"garde-{v}" for v in V6] + ["gardetete-pied-face", "gardetete-tete-34"]
for n in ("garde2", "homme", "mari", "femme"):
    VUES += [f"{n}-{v}" for v in V4]
VUES += [f"vieille-{v}" for v in V6] + [f"mere-{v}" for v in V4]
VUES += [f"nino-{e}" for e in E_NINO] + ["nino6-sourire", "nino6-triste"]
VUES += [f"timo-{e}" for e in E_TIMO] + ["timo13-malice", "timo13-sourire"]
VUES += [f"garde-{e}" for e in E_GARDE] + ["gardetete-emu", "mere-choque", "mere-emu", "vieille-sourire"]
VUES += ["timo-ballon", "nino-ballon", "nino-mains", "timo-charbon", "garde-mainyeux"]
VUES += ["nino-nuit-face", "nino-nuit-dos", "nino-nuit-tete", "timo-nuit-face"]
RANGS = ["foule de la ville (fouleVille 0-9)", "foule de dehors (fouleDehors 0-9)", "les deux âges : Nino 6 ans, Nino 12 ans, Timo 13 ans, Timo 19 ans",
         "distribution : second garde, garde, l'homme, le couple, la mère, la vieille dame", "nuit : dehors, Timo, Nino, vieille dame", "deux mondes : 4 de la ville, 4 de dehors"]

LIGNES = [
    ("Nino", "héros 12 ans · œil 191 · 0,85", [f"nino-{v}" for v in V6] + ["nino-ballon", "nino-mains", "nino-nuit-face", "nino-nuit-dos", "nino-nuit-tete"]),
    ("Nino 6 ans", "œil 191 (×1,3) · 0,62", [f"nino6-{v}" for v in V4] + ["nino6-sourire", "nino6-triste"]),
    ("Timo 19 ans", "dehors · œil 192 · 1,05", [f"timo-{v}" for v in V6] + ["timo-ballon", "timo-charbon", "timo-nuit-face"]),
    ("Timo 13 ans", "ville · œil 192 · 0,88", [f"timo13-{v}" for v in V4] + ["timo13-malice", "timo13-sourire"]),
    ("Le garde", "œil 193 · 1,1 · avec / sans casque", [f"garde-{v}" for v in V6] + ["gardetete-pied-face", "gardetete-tete-34", "garde-mainyeux"]),
    ("Garde 2 · l'homme", "œil 194 · œil 195", [f"garde2-{v}" for v in V4] + [f"homme-{v}" for v in V4]),
    ("Le couple", "œil 196 · œil 197", [f"mari-{v}" for v in V4] + [f"femme-{v}" for v in V4]),
    ("Vieille · mère", "œil 198 · œil 199", [f"vieille-{v}" for v in V6] + ["vieille-sourire"] + [f"mere-{v}" for v in V4] + ["mere-choque", "mere-emu"]),
]


def images(dossier):
    return sorted(glob.glob(os.path.join(dossier, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def tuile(chemin, nom, H):
    im = Image.open(chemin)
    if "pied" in nom or nom.endswith("-ballon") or nom.endswith("-mains") or nom == "garde-mainyeux" or nom.endswith("nuit-face") or nom.endswith("nuit-dos"):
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
    d.text((20, 18), "« Dix pas » (a55) — personnages de référence, style Anime Cube, jour et nuit (22/12/2026)", font=police, fill=(240, 236, 228))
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
    print(os.path.join(OUT, f"fiche{SUF}.jpg"), S.size)
    rangs = [[f"nino-{e}" for e in E_NINO] + ["nino6-sourire", "nino6-triste"], [f"timo-{e}" for e in E_TIMO] + ["timo13-malice", "timo13-sourire", "timo-charbon"],
             [f"garde-{e}" for e in E_GARDE] + ["gardetete-emu", "mere-choque", "mere-emu", "vieille-sourire"]]
    T = 380
    tw = round(T * 1080 / 1350)
    D = Image.new("RGB", (max(len(r) for r in rangs) * (tw + G) + 20, 70 + len(rangs) * (T + 30)), FOND)
    dd = ImageDraw.Draw(D)
    dd.text((20, 14), "Visages : Nino (fermes = yeux serrés de peur), Timo (malice, rage = effort), garde, mère, vieille dame", font=police, fill=(240, 236, 228))
    for j, r in enumerate(rangs):
        for k, n in enumerate(r):
            t = tuile(idx[n], n, T); cx, cy = 10 + k * (tw + G), 70 + j * (T + 30)
            D.paste(t, (cx, cy)); dd.text((cx + 4, cy + T + 2), n, font=petite, fill=(220, 216, 210))
    D.save(os.path.join(OUT, f"fiche-visages{SUF}.jpg"), quality=86)
    print(os.path.join(OUT, f"fiche-visages{SUF}.jpg"), D.size)



def coupes():
    """Planche comparative des coupes (22/12/2026) → out/t4/dix-pas/coupes.jpg."""
    cp = images(os.path.join(OUT, "coupes"))
    T, G, LAB = 330, 6, 560
    tw = round(T * 1080 / 1350)
    av = lambda n: os.path.join(OUT, "avant", n + ".jpeg")
    def tete(p, crop_pied=False):
        im = Image.open(p)
        if crop_pied:
            im = im.crop((240, 0, 840, 600))
        return im.resize((tw, T))
    lignes = [("Nino : ancienne", "animeNinoDP (en bataille)", [tete(p) for p in cp[0:4]]),
              ("Nino : variante 1", "animeNinoDP2 (raie au milieu, rideau court) : CHOISIE", [tete(p) for p in cp[4:8]]),
              ("Nino : variante 2", "animeNinoDP3 (raie au milieu, long, ébouriffé)", [tete(p) for p in cp[8:12]]),
              ("Timo : avant", "calotte lisse de face", [tete(av("timo-tete-face")), tete(av("timo-tete-34")), tete(av("timo-pied-profil"), True), tete(av("timo-pied-dos"), True)]),
              ("Timo 19 : après", "herisse 9 (pics au-dessus du bandana)", [tete(p) for p in cp[12:16]]),
              ("Timo 13 : après", "même coupe, bandana vif", [tete(p) for p in cp[16:20]])]
    rg = images(os.path.join(OUT, "rang"))
    RW = 4 * (tw + G)
    rh = round(RW * 1080 / 1920)
    W = LAB + RW + 20
    S = Image.new("RGB", (W, 70 + len(lignes) * (T + 30) + 2 * (rh + 40)), FOND)
    d = ImageDraw.Draw(S)
    d.text((20, 14), "« Dix pas » — coupes : face · 3/4 · profil · dos (22/12/2026)", font=police, fill=(240, 236, 228))
    y = 70
    for nom, info, ts in lignes:
        d.text((14, y + 120), nom, font=police, fill=(245, 240, 230)); d.text((14, y + 166), info, font=petite, fill=(190, 186, 200))
        for k, t in enumerate(ts):
            S.paste(t, (LAB + k * (tw + G), y))
        y += T + 30
    for k, lab in ((2, "Nino 6 · Nino 12 · Timo 13 · Timo 19"), (4, "nuit : dehors, Timo, Nino, vieille dame")):
        r = Image.open(rg[k]).resize((RW, rh)); S.paste(r, (LAB, y)); d.text((14, y + rh // 2), lab, font=petite, fill=(255, 240, 160)); y += rh + 40
    S.save(os.path.join(OUT, "coupes.jpg"), quality=86)
    print(os.path.join(OUT, "coupes.jpg"), S.size)


if "--coupes" in sys.argv:
    coupes()
else:
    fiche()
