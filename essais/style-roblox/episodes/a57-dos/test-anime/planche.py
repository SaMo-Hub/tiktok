"""Planche : planche.py <sortie.jpg> <colonnes> <largeur> <dossier d'images | video.mp4> <t1,t2,… | cadence par s> [recadrage x,y,l,h en fractions]"""
import io, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
out, col, w, src, tt = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], sys.argv[5]
rec = [float(x) for x in sys.argv[6].split(",")] if len(sys.argv) > 6 else None
if Path(src).is_dir():
    F = sorted(Path(src).glob("*.jpeg"), key=lambda p: int(re.findall(r"\d+", p.stem)[-1])); I = [Image.open(f).convert("RGB") for f in F]; T = tt.split(",")
else:
    if "," in tt: T = tt.split(",")
    else:
        d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], capture_output=True, text=True).stdout); T = [f"{i / float(tt):.2f}" for i in range(int(d * float(tt)))]
    I = [Image.open(io.BytesIO(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(float(t) + 0.002), "-i", src, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"], capture_output=True).stdout)).convert("RGB") for t in T]
if rec: I = [im.crop((int(rec[0] * im.width), int(rec[1] * im.height), int((rec[0] + rec[2]) * im.width), int((rec[1] + rec[3]) * im.height))) for im in I]
h = int(w * I[0].height / I[0].width); P = Image.new("RGB", (col * (w + 4), -(-len(I) // col) * (h + 4)), "#111"); f = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", max(13, w // 14)); d = ImageDraw.Draw(P)
for i, im in enumerate(I):
    x, y = i % col * (w + 4), i // col * (h + 4); P.paste(im.resize((w, h), Image.LANCZOS), (x, y)); d.text((x + 5, y + 4), T[i], fill="white", font=f, stroke_width=2, stroke_fill="black")
P.save(out, quality=88)
