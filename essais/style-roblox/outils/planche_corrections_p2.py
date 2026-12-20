import os, re
from PIL import Image, ImageDraw, ImageFont
d="/tmp/cor"; out="/Users/smoricet/Documents/PERSO/Tiktok/essais/style-roblox/episodes/v11-pont-p2/fiches/corrections-1.jpg"
src=open("/Users/smoricet/Documents/PERSO/Tiktok/essais/style-roblox/src/t4/FichePontP2.tsx").read().split("export const COR")[1].split("export const NOMS_COR")[0]
noms=re.findall(r'nom: "(c-[^"]+)"', src)+re.findall(r'"(c-maman12-[^"]+)"', src)
noms=[]; 
for m in re.finditer(r'(?:nom: |, )"(c-[a-z0-9-]+)"', src): noms.append(m.group(1))
fs=sorted(os.listdir(d)); assert len(fs)==len(noms),(len(fs),noms)
f=ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf",24)
tiles=[]
for n,fn in zip(noms,fs):
    im=Image.open(f"{d}/{fn}").convert("RGB")
    if n.startswith("c-maman12"): im=im.crop((90,330,990,1230)).resize((360,360))
    else: im=im.resize((360,640))
    dr=ImageDraw.Draw(im); dr.rectangle([0,0,im.width,30],fill=(0,0,0)); dr.text((6,3),n,fill=(255,230,120),font=f); tiles.append(im)
W=4*370+10; rows=[tiles[:3]+[tiles[3]], tiles[4:8], tiles[8:12], tiles[12:]]
H=sum(max(i.height for i in r)+10 for r in rows)+10; P=Image.new("RGB",(W,H),(30,30,34)); y=10
for r in rows:
    x=10
    for i in r: P.paste(i,(x,y)); x+=i.width+10
    y+=max(i.height for i in r)+10
P.save(out,quality=88); print(P.size, noms)
