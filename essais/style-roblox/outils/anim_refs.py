#!/usr/bin/env python3
"""Extraits de référence du banc d'essai `TestAnim` (a22 v6) : chaque lancer de « The Black Orb » recalé pour que son impact
tombe à `IMPACT` s du début de l'extrait (images d'avant/après le plan figées), 720×1280, sans son, dans public/anim-ref/.
    python3 outils/anim_refs.py
"""
import subprocess
from pathlib import Path

R = Path(__file__).resolve().parents[1]
SRC = R / "references/black-orb"
OUT = R / "public/anim-ref"
IMPACT, DUREE = 1.2, 3.0
# élément : (vidéo, début du plan, fin du plan, instant de l'impact) — relevés dans out/t4/ref/anim-pouvoirs/
EXTRAITS = {
    "feu": ("Dg8z53ERZ3f", 10.85, 12.0, 11.1),        # Damien : bras armé bas, la flamme s'allume, le feu part (i 321 → 333)
    "eau": ("Dg6Gv4eRhix", 10.72, 12.1, 10.9),        # « Nature waters » : bras tendu vers les plantes
    "terre": ("Dg6Gv4eRhix", 8.38, 9.45, 8.62),       # « Earth builds castles » : poings qui hissent, le mur monte
    "foudre": ("Dg6Gv4eRhix", 7.08, 8.36, 7.6),       # « Lightning » : poings serrés, puis bras jetés (i 225 → 228)
    "lumiere": ("Dg63r-hxMMD", 22.8, 25.4, 24.0),     # la main monte, l'étoile naît à l'arrivée (i 714 → 720)
    "air": ("Dg6Gv4eRhix", 9.45, 10.7, 9.72),         # « Air sails ships » : bras écartés puis poussée
    "vivant": ("Dg6Gv4eRhix", 77.67, 80.4, 77.67),    # le héros debout qui écoute (respiration, tête, épaules)
}
OUT.mkdir(parents=True, exist_ok=True)
for nom, (vid, a, b, imp) in EXTRAITS.items():
    duree = 8.0 if nom == "vivant" else DUREE
    a2 = max(a, imp - IMPACT)
    avant = 0 if nom == "vivant" else max(0.0, IMPACT - (imp - a2))
    vf = f"scale=720:1280,tpad=start_duration={avant:.3f}:start_mode=clone,tpad=stop_duration={duree}:stop_mode=clone"
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(a2), "-to", str(b), "-i", str(SRC / f"{vid}.mp4"), "-vf", vf,
                    "-t", str(duree), "-an", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30", str(OUT / f"{nom}.mp4")], check=True)
    print(nom, vid, f"{a2:.2f}-{b:.2f}", "impact", imp)
