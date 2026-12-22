import cv2,numpy as np,json,sys,math
exec(open(sys.argv[0].replace("camera2.py","camera.py")).read().split("for id,c in coupes.items():")[0].replace("coupes=json.load(open(sys.argv[1])); vdir=sys.argv[2]; out={}",""))
coupes=json.load(open(sys.argv[1])); vdir=sys.argv[2]
for id in sys.argv[3:]:
    c=coupes[id]; cap=cv2.VideoCapture(f"{vdir}/{id}.mp4"); F=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        F.append(cv2.cvtColor(cv2.resize(f,(360,640)),cv2.COLOR_BGR2GRAY))
    H,W=640,360; mask=np.full((H,W),255,np.uint8); mask[int(.60*H):int(.82*H)]=0
    b=[0]+[round(t*30) for t in c["coupes"]]+[len(F)]
    rows=[]
    for i in range(len(b)-1):
        a0,a1=b[i]+1,b[i+1]-2
        if a1-a0<8: continue
        r=tf(F[a0],F[a1],mask)
        # profile: scale at 1/3 and 2/3
        m1=tf(F[a0],F[a0+(a1-a0)//3],mask); m2=tf(F[a0],F[a0+2*(a1-a0)//3],mask)
        if r and m1 and m2:
            rows.append((b[i]/30,(a1-a0)/30,r[0],m1[0],m2[0],r[1]))
    zs=[x[2] for x in rows]; zs_in=sorted(z for z in zs if z>1.01); zs_out=sorted(z for z in zs if z<0.99)
    rot=sorted(abs(x[5]) for x in rows)
    print(id,"n",len(rows),"in",len(zs_in),"out",len(zs_out),"stable",len(zs)-len(zs_in)-len(zs_out),"med zoom_in",round(zs_in[len(zs_in)//2],3) if zs_in else None,"p25/p75",[round(zs_in[len(zs_in)//4],3),round(zs_in[3*len(zs_in)//4],3)] if zs_in else None,"med out",round(zs_out[len(zs_out)//2],3) if zs_out else None,"rot med",round(rot[len(rot)//2],1),"rot>3:",sum(1 for r in rot if r>3))
    # easing: fraction of zoom done at 1/3 and 2/3 for zoom-in shots > 1.05
    fr=[( math.log(x[3])/math.log(x[2]), math.log(x[4])/math.log(x[2])) for x in rows if x[2]>1.05]
    if fr: print("   part du zoom faite à 1/3 et 2/3 du plan (médiane):",round(sorted(f[0] for f in fr)[len(fr)//2],2),round(sorted(f[1] for f in fr)[len(fr)//2],2))
