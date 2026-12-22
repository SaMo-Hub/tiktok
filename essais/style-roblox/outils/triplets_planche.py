# planche compacte : avant / suspect / après pour une liste d'images, 4 triplets par ligne
# usage : python3 outils/triplets_planche.py <mp4> <sortie.jpg> <n,n,…>
import sys,subprocess,tempfile,glob,os
from PIL import Image,ImageDraw
v,o,L=sys.argv[1],sys.argv[2],[int(x) for x in sys.argv[3].split(",")]
F=sorted({n+d for n in L for d in (-1,0,1)})
T=tempfile.mkdtemp()
subprocess.run(["ffmpeg","-v","error","-i",v,"-vf","select="+"+".join("eq(n\\,%d)"%f for f in F)+",scale=162:288","-vsync","0",T+"/%04d.png"],check=True)
I=dict(zip(F,sorted(glob.glob(T+"/*.png"))))
im=Image.new("RGB",(4*496,((len(L)+3)//4)*292),(255,0,255)); d=ImageDraw.Draw(im)
for i,n in enumerate(L):
    x,y=(i%4)*496,(i//4)*292
    for k in range(3): im.paste(Image.open(I[n+k-1]),(x+k*163,y))
    d.rectangle([x,y,x+38,y+12],fill=(0,0,0)); d.text((x+2,y+1),str(n),fill=(255,255,255))
im.save(o,quality=85)
