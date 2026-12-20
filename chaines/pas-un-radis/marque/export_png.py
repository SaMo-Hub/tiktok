"""Rend chaque SVG de svg/ en PNG détouré (fond transparent) dans png/, avec le Chrome installé.

python3 export_png.py
"""
import re
import subprocess
import tempfile
from pathlib import Path

ICI = Path(__file__).parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
SORTIE = ICI / "png"
SORTIE.mkdir(exist_ok=True)


def taille_cible(nom, w, h):
    if nom.startswith("avatar"):
        return 800, 800, False
    if nom.startswith("logo"):
        L = 3000
        return L, round(L * h / w), True
    H = 2000
    return round(H * w / h), H, True


for svg in sorted((ICI / "svg").glob("*.svg")):
    contenu = svg.read_text(encoding="utf-8")
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', contenu).group(1).split()]
    W, H, transparent = taille_cible(svg.stem, vb[2], vb[3])
    page = (f'<!doctype html><html><head><meta charset="utf-8"><style>html,body{{margin:0;background:transparent}}'
            f'svg{{display:block;width:{W}px;height:{H}px}}</style></head><body>{contenu}</body></html>')
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as f:
        f.write(page)
    cible = SORTIE / f"{svg.stem}.png"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--default-background-color=00000000", f"--window-size={W},{H}",
                    f"--screenshot={cible}", f"file://{f.name}"],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    Path(f.name).unlink()
    print(f"{cible.name}  {W}×{H}")
