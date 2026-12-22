import cv2,numpy as np,json,sys,math
coupes=json.load(open(sys.argv[1])); vdir=sys.argv[2]; out={}
orb=cv2.ORB_create(800)
def tf(a,b,mask):
    k1,d1=orb.detectAndCompute(a,mask); k2,d2=orb.detectAndCompute(b,mask)
    if d1 is None or d2 is None or len(k1)<12 or len(k2)<12: return None
    m=cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True).match(d1,d2)
    if len(m)<12: return None
    p1=np.float32([k1[x.queryIdx].pt for x in m]); p2=np.float32([k2[x.trainIdx].pt for x in m])
    M,inl=cv2.estimateAffinePartial2D(p1,p2,method=cv2.RANSAC,ransacReprojThreshold=3)
    if M is None or inl.sum()<10: return None
    s=math.hypot(M[0,0],M[1,0]); r=math.degrees(math.atan2(M[1,0],M[0,0]))
    return s,r,M[0,2],M[1,2]
for id,c in coupes.items():
    if id not in sys.argv[3:]: continue
    cap=cv2.VideoCapture(f"{vdir}/{id}.mp4"); F=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        F.append(cv2.cvtColor(cv2.resize(f,(360,640)),cv2.COLOR_BGR2GRAY))
    H,W=640,360; mask=np.full((H,W),255,np.uint8); mask[int(.60*H):int(.82*H)]=0
    b=[0]+[round(t*30) for t in c["coupes"]]+[len(F)]
    shots=[]
    for i in range(len(b)-1):
        a0,a1=b[i]+1,b[i+1]-2
        if a1-a0<6: shots.append({"t":b[i]/30,"d":(b[i+1]-b[i])/30,"ok":False}); continue
        steps=list(range(a0,a1,3))+[a1]; S_=1;R=0;TX=0;TY=0;curve=[];okn=0
        for x,y in zip(steps[:-1],steps[1:]):
            r=tf(F[x],F[y],mask)
            if r is None: continue
            okn+=1; s,rr,tx,ty=r
            # remove scale-induced translation around center
            tx_c=tx-(1-s)*(W/2)*(-1); 
            S_*=s;R+=rr;TX+=tx-(W/2)*(1-s);TY+=ty-(H/2)*(1-s); curve.append(round(s,4))
        dur=(a1-a0)/30
        shots.append({"t":round(b[i]/30,2),"d":round((b[i+1]-b[i])/30,2),"ok":okn>0,"zoom":round(S_,3),"zoom_par_s":round(S_**(1/max(dur,.1)),3),"rot":round(R,1),"tx%":round(100*TX/W,1),"ty%":round(100*TY/H,1),"maxstep":max(curve) if curve else 1,"minstep":min(curve) if curve else 1})
    out[id]=shots
json.dump(out,open(sys.argv[1].replace("coupes2.json","camera.json"),"w"),indent=0)
