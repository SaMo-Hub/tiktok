#!/usr/bin/env python3
"""Images de « La minute grise » p1 avec des caméras de débogage (coordonnées locales du lieu ; intérieurs : origine absolue).
    python3 outils/vue_minute.py <sortie.jpg> <plan> <instant 0..1> '[{"de":[x,y,z],"vers":[x,y,z],"fov":36}, …]' [--w 360] [--sans-texte]
Une image par caméra, côte à côte (même plan, même instant)."""
import json, os, subprocess, sys, shutil, glob
from PIL import Image
sortie, plan, u, vues = sys.argv[1:5]
w = int(sys.argv[sys.argv.index("--w") + 1]) if "--w" in sys.argv else 360
vues = json.loads(vues); vues = vues if isinstance(vues, list) else [vues]
props = {"liste": [[plan, float(u)]] * len(vues), "vueDebug": vues, "sansTexte": "--sans-texte" in sys.argv}
d = os.path.join(os.environ.get("TMPDIR", "/tmp"), f"vue-minute-{os.getpid()}"); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
r = subprocess.run(["../../node_modules/.bin/remotion", "render", "src/index-v07.tsx", "RelectureMinuteGrise", d, "--sequence", "--image-format=jpeg", f"--frames=0-{len(vues) - 1}", "--concurrency=1", "--props=" + json.dumps(props)], capture_output=True, text=True)
if r.returncode: print(r.stderr[-2000:]); raise SystemExit(1)
fs = sorted(glob.glob(d + "/*.jp*g"), key=lambda f: int(f.rsplit("-", 1)[1].split(".")[0]))
h = w * 16 // 9; P = Image.new("RGB", (w * len(fs), h))
for i, f in enumerate(fs): P.paste(Image.open(f).convert("RGB").resize((w, h)), (i * w, 0))
P.save(sortie, quality=85); shutil.rmtree(d, ignore_errors=True); print(sortie)
