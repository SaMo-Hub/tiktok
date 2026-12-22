"""Planches de contrôle des fiches de « La maison la plus haute » (v19) : assemble episodes/v19-maison-haute-p1/fiches/brut-<section>/ en <section>.jpg + groupe.jpg."""
import glob, os
from PIL import Image, ImageDraw, ImageFont
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ICI, "episodes/v19-maison-haute-p1/fiches")
ANG = ["face", "3/4", "3/4 autre côté", "profil"]
SEC = {
	"leo": ("LÉO d'en bas", ANG + ["neutre", "sourire", "blasé", "gêné", "surpris", "choqué", "émerveillé"], 4),
	"sami": ("SAMI (œil 161)", ANG + ["dos", "dos 3/4", "sourire", "rire", "coucou", "gêné"], 4),
	"vigile": ("VIGILE (œil 162, lunettes noires)", ANG + ["froid", "mépris"], 4),
	"milliardaire": ("MILLIARDAIRE (œil 163)", ANG + ["content", "choqué"], 4),
	"figurants": ("FIGURANTS : 4 enfants riches, 4 habitants d'en bas", [f"enfant {i}" for i in range(1, 5)] + [f"habitant {i}" for i in range(1, 5)], 4),
	"corps": ("BUSTES : Léo, Sami, vigile, milliardaire, enfants, habitant, Sami de dos", ["Léo", "Sami", "vigile", "milliardaire", "enfant G", "enfant F", "habitant", "Sami dos"], 4),
	"objets": ("Objets", ["clé en main (Léo)", "montre de Sami", "coupe du milliardaire", "clé debout", "clé posée", "dino debout", "dino court (3/4)", "dino court (profil)", "échelle cassée", "cabine fermée", "cabine ouverte", "écran éteint", "écran allumé", "écran visage", "écran alerte"], 5),
}
F = lambda n: ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", n)
for nom, (titre, noms, cols) in SEC.items():
	fs = sorted(glob.glob(f"{D}/brut-{nom}/element-*.jp*g"))
	if not fs: continue
	t = 520 if nom != "objets" else 430
	imgs = [Image.open(f).convert("RGB").resize((t, t)) for f in fs[:len(noms)]]
	rows = (len(imgs) + cols - 1) // cols
	P = Image.new("RGB", (cols * t, rows * t + 64), (24, 25, 30)); d = ImageDraw.Draw(P); d.text((18, 14), titre, font=F(34), fill=(255, 255, 255))
	for i, im in enumerate(imgs):
		x, y = (i % cols) * t, 64 + (i // cols) * t; P.paste(im, (x, y)); d.text((x + 8, y + 6), noms[i], font=F(22), fill=(255, 220, 90))
	P.save(f"{D}/{nom}.jpg", quality=88)
gs = sorted(glob.glob(f"{D}/brut-groupe/element-*.jp*g"))
if gs:
	ims = [Image.open(f).convert("RGB").crop((0, 280, 1920, 800)) for f in gs]
	P = Image.new("RGB", (1920, 64 + 520 * len(ims)), (24, 25, 30)); d = ImageDraw.Draw(P)
	d.text((18, 14), "Fiche de groupe en pied : Léo, Sami + dinosaure, vigile devant la cabine, milliardaire, enfants · habitants d'en bas", font=F(34), fill=(255, 255, 255))
	for i, im in enumerate(ims): P.paste(im, (0, 64 + 520 * i))
	P.save(f"{D}/groupe.jpg", quality=88)
print("ok")
