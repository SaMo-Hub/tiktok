import re, sys, os
from PIL import Image, ImageDraw, ImageFont
racine = "/Users/smoricet/Documents/PERSO/Tiktok/essais/style-roblox"
brut = f"{racine}/episodes/v08-pont-p1/fiches/brut"; sortie = f"{racine}/episodes/v08-pont-p1/fiches"
src = open(f"{racine}/src/t4/FichePont.tsx").read()
princ = ["lou", "leo-ete", "leo-pull", "maman-ete", "maire-ski", "boulanger-ete"]
studio = [f"{n}-{k}" for n in princ for k in ["face", "34", "profil", "pied"]] + ["boulanger-origine-profil", "lou-dos", "maman-dos", "leo-pull-dos", "fig-hiver", "fig-ete-1", "fig-ete-2", "fig-ete-3"]
vues = re.findall(r'\{nom: "([^"]+)", de:', src.split("export const VUES")[1])
noms = studio + vues
fichiers = sorted(os.listdir(brut))
assert len(fichiers) == len(noms), (len(fichiers), len(noms))
img = {n: f"{brut}/{f}" for n, f in zip(noms, fichiers)}
try: police = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 26)
except Exception: police = ImageFont.load_default()
def etiquette(im, t):
    d = ImageDraw.Draw(im); d.rectangle([0, 0, im.width, 34], fill=(0, 0, 0)); d.text((8, 4), t, fill=(255, 230, 120), font=police)
def tete(n):
    im = Image.open(img[n]).convert("RGB"); w, h = im.size; c = im.crop((90, 330, 990, 1230)).resize((450, 450)); etiquette(c, n); return c
def pied(n, H=450):
    im = Image.open(img[n]).convert("RGB"); c = im.crop((0, 160, 1080, 1760)).resize((int(1080 * H / 1600), H)); etiquette(c, n); return c
def planche_persos(liste, nom):
    rangs = [[tete(f"{p}-face"), tete(f"{p}-34"), tete(f"{p}-profil"), pied(f"{p}-pied")] for p in liste]
    W = sum(i.width for i in rangs[0]) + 10 * 5; H = 460 * len(rangs) + 10
    P = Image.new("RGB", (W, H), (30, 30, 34)); y = 10
    for r in rangs:
        x = 10
        for i in r: P.paste(i, (x, y)); x += i.width + 10
        y += 460
    P.save(f"{sortie}/{nom}", quality=88); print(nom, P.size)
planche_persos(["lou", "leo-ete", "leo-pull"], "persos-1.jpg")
planche_persos(["maman-ete", "maire-ski", "boulanger-ete"], "persos-2.jpg")
autres = [tete("boulanger-origine-profil").resize((413, 413))] + [pied(n, 620) for n in ["lou-dos", "maman-dos", "leo-pull-dos", "fig-hiver", "fig-ete-1", "fig-ete-2", "fig-ete-3"]]
W = 4 * (autres[0].width + 10) + 10; P = Image.new("RGB", (W, 2 * 630 + 10), (30, 30, 34))
for i, a in enumerate(autres): P.paste(a, (10 + (i % 4) * (a.width + 10), 10 + (i // 4) * 630))
P.save(f"{sortie}/persos-3.jpg", quality=88); print("persos-3.jpg", P.size)
# décor : 4 × 3 par planche
for k in range(0, len(vues), 12):
    lot = vues[k:k + 12]; P = Image.new("RGB", (4 * 370 + 10, 3 * 650 + 10), (30, 30, 34))
    for i, n in enumerate(lot):
        im = Image.open(img[n]).convert("RGB").resize((360, 640)); etiquette(im, n); P.paste(im, (10 + (i % 4) * 370, 10 + (i // 4) * 650))
    P.save(f"{sortie}/decor-{k // 12 + 1}.jpg", quality=88); print(f"decor-{k // 12 + 1}.jpg", lot)
