import subprocess,sys,numpy as np
from PIL import Image,ImageDraw
v,out=sys.argv[1],sys.argv[2]; L=[int(x) for x in sys.argv[3].split(",")]
W,H=200,356
need=sorted({j for i in L for j in (i-1,i,i+1)})
sel="+".join(f"eq(n\\,{j})" for j in need)
p=subprocess.run(["ffmpeg","-loglevel","error","-i",v,"-vf",f"select='{sel}',scale={W}:{H}","-vsync","0","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True)
fr=np.frombuffer(p.stdout,np.uint8).reshape(-1,H,W,3); m={j:fr[k] for k,j in enumerate(need)}
per=3
o=Image.new("RGB",(W*9+20,H*((len(L)+per-1)//per)),"black"); d=ImageDraw.Draw(o)
for k,i in enumerate(L):
  x0=(k%per)*(3*W+10); y0=(k//per)*H
  for t,j in enumerate((i-1,i,i+1)): o.paste(Image.fromarray(m[j]),(x0+t*W,y0))
  d.text((x0+3,y0+3),f"{i} {i/30:.2f}",fill="yellow")
o.save(out)
