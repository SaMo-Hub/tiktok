"""Planche « original | Moussa City | nous » pour les personnages du « Roi Démon » (a52, 21/12/2026).

Sources :
  - original : episodes/a52-roi-demon/reference/persos/t*.jpg (mêmes recadrages que outils/planche_roi_demon.py)
  - nous     : out/t4/roi-demon/rendu/element-NN.jpeg (vues cmp-* = les 5 dernières, rendues par planche_roi_demon.py)
  - Moussa   : images extraites par ffmpeg des vidéos docs/veille/moussa-2026-12-21/anim/src/<id>.mp4
               (7719894150568627495 = duel sous la pluie ; 7721401755442892071 = héros en pull jaune)
Sortie : out/t4/roi-demon/comparaison-moussa.jpg
Usage : /usr/bin/python3 outils/planche_comparaison_moussa.py
"""
import glob, os, re, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RACINE = os.path.abspath(os.path.join(ICI, "../.."))
OUT = os.path.join(ICI, "out/t4/roi-demon")
REF = os.path.join(ICI, "episodes/a52-roi-demon/reference/persos")
MOUSSA = os.path.join(RACINE, "docs/veille/moussa-2026-12-21/anim/src")
F = os.path.join(ICI, "public/Outfit-Black.ttf")
titre, nom_f, petite = (ImageFont.truetype(F, s) for s in (34, 30, 20))
FOND = (24, 25, 30)
H, W, G = 520, 416, 8
V_DUEL, V_HEROS = "7719894150568627495", "7721401755442892071"

# (ligne, extrait original, recadrage original, indice vue « nous », (vidéo, seconde, y0 du recadrage 1080 × 1350), légende Moussa)
LIGNES = [
    ("Haru", "t79.jpg", (0, 120, 720, 1020), 54, (V_HEROS, 22.5, 150), "garçon en pull jaune, gros plan"),
    ("Aiko", "t81.jpg", (0, 40, 720, 940), 55, (V_HEROS, 25.5, 380), "fille (chignon), gros plan 3/4"),
    ("Tenzo", "t57.jpg", (0, 60, 720, 960), 56, (V_DUEL, 40.5, 330), "vieux maître à chignon, face"),
    ("élève", "t63.jpg", (0, 120, 720, 1020), 57, (V_HEROS, 4.5, 200), "figurants / villageois en groupe"),
    ("paladin", "t60.5.jpg", (0, 120, 320, 520), 58, (V_DUEL, 10.5, 300), "samurai (pas d'armure), buste"),
]


def images(d):
    return sorted(glob.glob(os.path.join(d, "*.jpeg")), key=lambda p: int(re.findall(r"(\d+)\.jpeg$", p)[0]))


def moussa(video, t, y0, tmp):
    p = os.path.join(tmp, f"{video}-{t}.png")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", os.path.join(MOUSSA, video + ".mp4"), "-frames:v", "1", p], check=True)
    return Image.open(p).convert("RGB").crop((0, y0, 1080, y0 + 1350)).resize((W, H))


def main():
    rendu = images(os.path.join(OUT, "rendu"))
    LAB = 230
    S = Image.new("RGB", (LAB + 3 * (W + G) + 10, 150 + len(LIGNES) * (H + 40)), FOND)
    d = ImageDraw.Draw(S)
    d.text((14, 14), "« Le Roi Démon » (a52) : personnages de la vidéo d'origine, de Moussa City et de chez nous", font=titre, fill=(240, 236, 228))
    for k, c in enumerate(("original (framethesis.studio)", "Moussa City (style copié)", "nous (Anime Cube)")):
        d.text((LAB + k * (W + G), 100), c, font=petite, fill=(255, 240, 160))
    with tempfile.TemporaryDirectory() as tmp:
        for i, (nom, ref, box, idx, (v, t, y0), leg) in enumerate(LIGNES):
            y = 140 + i * (H + 40)
            a = Image.open(os.path.join(REF, ref)).crop(box).resize((W, H))
            b = moussa(v, t, y0, tmp)
            c = Image.open(rendu[idx]).convert("RGB").resize((W, H))
            d.text((14, y + 200), nom, font=nom_f, fill=(245, 240, 230))
            for k, im in enumerate((a, b, c)):
                S.paste(im, (LAB + k * (W + G), y))
            d.text((LAB + (W + G), y + H + 6), leg, font=petite, fill=(200, 196, 210))
    S.save(os.path.join(OUT, "comparaison-moussa.jpg"), quality=88)
    print(os.path.join(OUT, "comparaison-moussa.jpg"))


main()
