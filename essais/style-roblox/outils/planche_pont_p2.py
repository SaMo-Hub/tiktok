import re, sys, os
from PIL import Image, ImageDraw, ImageFont
racine = "/Users/smoricet/Documents/PERSO/Tiktok/essais/style-roblox"
brut = f"{racine}/episodes/v11-pont-p2/fiches/brut"; sortie = f"{racine}/episodes/v11-pont-p2/fiches"
src = open(f"{racine}/src/t4/FichePontP2.tsx").read()
cand = [f"cand-{i}" for i in range(1, 8)]
princ = ["papa", "papa12", "maman12", "maman18", "mamie-hiver", "mamie45"]
extras = ["papa-dos", "maman18-dos", "mamie-dos", "mamie-echarpe", "nouee-face", "nouee-34g", "nouee-34d", "nouee-dos", "nouee-gros"]
studio = cand + [f"{n}-{k}" for n in princ for k in ["face", "34", "profil", "pied"]] + extras
vues = re.findall(r'\{nom: "([^"]+)", de:', src.split("export const VUES")[1])
noms = studio + vues
fichiers = sorted(os.listdir(brut))
assert len(fichiers) == len(noms), (len(fichiers), len(noms))
img = {n: f"{brut}/{f}" for n, f in zip(noms, fichiers)}
police = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 26)
def etiquette(im, t):
    d = ImageDraw.Draw(im); d.rectangle([0, 0, im.width, 34], fill=(0, 0, 0)); d.text((8, 4), t, fill=(255, 230, 120), font=police)
def tete(n, S=450):
    im = Image.open(img[n]).convert("RGB"); c = im.crop((90, 330, 990, 1230)).resize((S, S)); etiquette(c, n); return c
def pied(n, H=450):
    im = Image.open(img[n]).convert("RGB"); c = im.crop((0, 160, 1080, 1760)).resize((int(1080 * H / 1600), H)); etiquette(c, n); return c
def coller(lignes, nom, fond=(30, 30, 34)):
    W = max(sum(i.width + 10 for i in r) + 10 for r in lignes); H = sum(max(i.height for i in r) + 10 for r in lignes) + 10
    P = Image.new("RGB", (W, H), fond); y = 10
    for r in lignes:
        x = 10
        for i in r: P.paste(i, (x, y)); x += i.width + 10
        y += max(i.height for i in r) + 10
    P.save(f"{sortie}/{nom}", quality=88); print(nom, P.size)
coller([[tete(c, 300) for c in cand[:4]], [tete(c, 300) for c in cand[4:]]], "persos-candidates.jpg")
for k in range(0, len(princ), 3):
    coller([[tete(f"{p}-face"), tete(f"{p}-34"), tete(f"{p}-profil"), pied(f"{p}-pied")] for p in princ[k:k + 3]], f"persos-{k // 3 + 1}.jpg")
coller([[pied(n, 620) for n in extras[:4]], [pied(n, 620) for n in extras[4:8]]], "persos-3.jpg")
coller([[tete("nouee-gros", 600)]], "persos-4.jpg")
for k in range(0, len(vues), 12):
    lot = vues[k:k + 12]; P = Image.new("RGB", (4 * 370 + 10, 3 * 650 + 10), (30, 30, 34))
    for i, n in enumerate(lot):
        im = Image.open(img[n]).convert("RGB").resize((360, 640)); etiquette(im, n); P.paste(im, (10 + (i % 4) * 370, 10 + (i // 4) * 650))
    P.save(f"{sortie}/decor-{k // 12 + 1}.jpg", quality=88); print(f"decor-{k // 12 + 1}.jpg", lot)
