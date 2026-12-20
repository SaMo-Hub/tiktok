import sys
from lib import *
from PIL import ImageDraw
nn, out = sys.argv[1], sys.argv[2]
x0,y0,x1,y1 = [int(v) for v in sys.argv[3:7]] if len(sys.argv)>6 else (40,80,560,370)
z = float(sys.argv[7]) if len(sys.argv)>7 else 3
src = sys.argv[8] if len(sys.argv)>8 else f"{ICI}/originaux/oeil-{nn}.svg"
A = rendre(open(src).read(), z, fond="#7a8a7a")
im = Image.fromarray((A[...,:3]*255).astype("uint8")).crop((int(x0*z),int(y0*z),int(x1*z),int(y1*z)))
d = ImageDraw.Draw(im)
for x in range((x0//20+1)*20, x1, 20):
    d.line([((x-x0)*z,0),((x-x0)*z,im.height)], fill=(255,0,0) if x%100==0 else (255,160,160), width=1)
    if x%100==0: d.text(((x-x0)*z+2,2), str(x), fill=(255,255,0))
for y in range((y0//20+1)*20, y1, 20):
    d.line([(0,(y-y0)*z),(im.width,(y-y0)*z)], fill=(0,0,255) if y%100==0 else (150,150,255), width=1)
    d.text((2,(y-y0)*z+2), str(y), fill=(255,255,0))
im.save(out)
