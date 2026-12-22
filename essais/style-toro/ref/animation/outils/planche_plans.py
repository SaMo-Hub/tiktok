import json,sys,subprocess
from PIL import Image,ImageDraw
coupes=json.load(open(sys.argv[1])); vid=sys.argv[2]; out=sys.argv[3]; w=int(sys.argv[4]) if len(sys.argv)>4 else 80
id=vid.split('/')[-1][:-4]; c=coupes[id]["coupes"]
d=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",vid],capture_output=True,text=True).stdout)
b=[0]+c+[d]; h=w*16//9; cols=16; n=len(b)-1
P=Image.new("RGB",(cols*w,((n+cols-1)//cols)*h),(10,10,10)); D=ImageDraw.Draw(P)
for i in range(n):
    t=(b[i]+b[i+1])/2
    r=subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-ss",f"{t:.3f}","-i",vid,"-frames:v","1","-vf",f"scale={w}:{h}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    im=Image.frombytes("RGB",(w,h),r); x,y=(i%cols)*w,(i//cols)*h; P.paste(im,(x,y))
    D.rectangle([x,y,x+w,y+11],fill=(0,0,0)); D.text((x+1,y),f"{i} {b[i]:.1f} {b[i+1]-b[i]:.1f}",fill=(255,255,0))
P.save(out,quality=85); print(out,n)
