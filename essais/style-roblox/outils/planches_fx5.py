#!/usr/bin/env python3
"""Planches comparées des effets FX5 (option 1) : en haut la référence « The Black Orb » (images extraites à 10 i/s dans
out/t4/ref/fx/<effet>/), en bas nos images aux mêmes moments de la vie de l'effet (naissance, pic, tenue, érosion, fin),
tirées des MP4 out/t4/fx5/<effet>.mp4. Sortie : out/t4/fx5/planches/<effet>.jpg.
Usage : python3 outils/planches_fx5.py"""
import os
import subprocess
import tempfile
from PIL import Image, ImageDraw, ImageFont

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.path.join(RACINE, "out/t4/ref/fx")
FX5 = os.path.join(RACINE, "out/t4/fx5")
SORTIE = os.path.join(FX5, "planches")
MOMENTS = ["naissance", "pic", "tenue", "érosion", "fin"]
# images de nos MP4 (30 i/s, effet né à 0,2 s) : naissance, pic du dépassement, tenue, début de l'érosion, fin de l'érosion
NOUS = [9, 12, 51, 84, 93]
# par effet : (dossier de référence, [fichiers aux 5 moments]) ; None = pas de référence (eau)
PLANCHES = {
	"feu-nappe": ("feu", ["Dg8z53ERZ3f-10.5-040", "Dg8z53ERZ3f-10.5-041", "Dg8z53ERZ3f-10.5-046", "Dg8z53ERZ3f-10.5-051", "Dg8z53ERZ3f-10.5-055"]),
	"feu-mur": ("feu", ["Dg8z53ERZ3f-10.5-007", "Dg8z53ERZ3f-10.5-009", "Dg8z53ERZ3f-10.5-015", "Dg8z53ERZ3f-10.5-020", "Dg8z53ERZ3f-10.5-023"]),
	"feu-tornade": ("air", ["Dg8GdiUR-lI-5.5-070", "Dg8GdiUR-lI-5.5-073", "Dg8GdiUR-lI-5.5-078", "../feu/Dg8GdiUR-lI-12.5-021", "../feu/Dg8GdiUR-lI-12.5-031"]),
	"glace": ("glace", ["Dg8GdiUR-lI-23.5-002", "Dg8GdiUR-lI-23.5-004", "Dg8GdiUR-lI-23.5-028", "Dg8GdiUR-lI-23.5-040", "Dg8GdiUR-lI-23.5-048"]),
	"terre": ("terre", ["Dg8GdiUR-lI-38.5-007", "Dg8GdiUR-lI-38.5-017", "Dg8GdiUR-lI-38.5-043", "Dg8GdiUR-lI-38.5-053", "Dg8GdiUR-lI-32.5-015"]),
	"eau-vague": (None, []),
	"eau-colonne": (None, []),
	"foudre-eclair": ("foudre", ["Dg8GdiUR-lI-51.5-009", "Dg8GdiUR-lI-51.5-011", "Dg8GdiUR-lI-51.5-021", "Dg6Gv4eRhix-65.5-011", "Dg6Gv4eRhix-65.5-021"]),
	"foudre-sphere": ("foudre", ["Dg8GdiUR-lI-67.5-006", "Dg8GdiUR-lI-67.5-008", "Dg8GdiUR-lI-67.5-012", "Dg8GdiUR-lI-67.5-018", "Dg8GdiUR-lI-67.5-024"]),
	"lumiere-etoile": ("lumiere", ["Dg63r-hxMMD-23.5-005", "Dg63r-hxMMD-23.5-007", "Dg63r-hxMMD-23.5-015", "Dg63r-hxMMD-23.5-040", "Dg63r-hxMMD-23.5-055"]),
	"lumiere-rayons": ("lumiere", ["Dg8GdiUR-lI-54.5-015", "Dg8GdiUR-lI-54.5-019", "Dg8GdiUR-lI-54.5-025", "Dg8GdiUR-lI-54.5-045", "Dg8GdiUR-lI-54.5-053"]),
	"air": ("air", ["Dg8GdiUR-lI-5.5-002", "Dg8GdiUR-lI-5.5-003", "Dg8GdiUR-lI-5.5-005", "Dg8GdiUR-lI-5.5-012", "Dg8GdiUR-lI-5.5-030"]),
}
TW, TH = 324, 576


def police(t):
	for f in ["/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/System/Library/Fonts/Helvetica.ttc"]:
		if os.path.exists(f):
			return ImageFont.truetype(f, t)
	return ImageFont.load_default()


def nos_images(effet):
	mp4 = os.path.join(FX5, effet + ".mp4")
	ims = []
	with tempfile.TemporaryDirectory() as d:
		for k, n in enumerate(NOUS):
			f = os.path.join(d, f"{k}.jpg")
			subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp4, "-vf", f"select=eq(n\\,{n})", "-frames:v", "1", f], check=True)
			ims.append(Image.open(f).convert("RGB").resize((TW, TH)))
	return ims


def main():
	os.makedirs(SORTIE, exist_ok=True)
	P, p2 = police(30), police(22)
	for effet, (dossier, refs) in PLANCHES.items():
		S = Image.new("RGB", (TW * 5, 56 + TH * 2 + 40), "#111")
		D = ImageDraw.Draw(S)
		D.text((12, 12), f"{effet} — haut : The Black Orb ; bas : FX5 option 1", fill="#fff", font=P)
		for k in range(5):
			x = k * TW
			if dossier:
				S.paste(Image.open(os.path.join(REF, dossier, refs[k] + ".jpg")).convert("RGB").resize((TW, TH)), (x, 56))
			else:
				D.text((x + 20, 56 + TH // 2), "pas d'eau dans la référence", fill="#888", font=p2)
		for k, im in enumerate(nos_images(effet)):
			S.paste(im, (k * TW, 56 + TH))
			D.text((k * TW + 12, 56 + TH * 2 + 8), MOMENTS[k], fill="#ffd860", font=p2)
		S.save(os.path.join(SORTIE, effet + ".jpg"), quality=88)
		print(os.path.join(SORTIE, effet + ".jpg"))


if __name__ == "__main__":
	main()
