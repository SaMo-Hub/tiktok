import sys,subprocess,numpy as np,json,statistics as st
W,H=72,128
res={}
for path in sys.argv[1:]:
    id=path.split('/')[-1][:-4]
    r=subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-i",path,"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    a=np.frombuffer(r,np.uint8).reshape(-1,H,W,3).astype(np.float32)
    n=len(a)
    d=np.abs(a[1:]-a[:-1]).mean(axis=(1,2,3))  # d[i]= diff between frame i and i+1
    # histogram distance too
    cuts=[]
    for i in range(len(d)):
        nb=np.concatenate([d[max(0,i-4):i],d[i+1:i+5]])
        base=np.median(nb) if len(nb) else 0
        if d[i]>12 and d[i]>2.5*base+4:
            cuts.append(i+1)
    # merge within 4 frames
    m=[]
    for c in cuts:
        if not m or c-m[-1]>4: m.append(c)
    ts=[c/30 for c in m]
    dur=n/30
    b=[0]+ts+[dur]; L=[b[i+1]-b[i] for i in range(len(b)-1)]
    Ls=sorted(L); q=lambda p:Ls[int(p*(len(Ls)-1))]
    hist=[sum(1 for x in L if lo<=x<hi) for lo,hi in [(0,.4),(.4,.7),(.7,1),(1,1.5),(1.5,2.5),(2.5,99)]]
    print(f"{id} d={dur:.1f} plans={len(L)} moy={st.mean(L):.2f} med={st.median(L):.2f} p10={q(.1):.2f} p90={q(.9):.2f} max={max(L):.2f} hist(<.4,.4-.7,.7-1,1-1.5,1.5-2.5,>2.5)={hist}")
    res[id]={"coupes":ts,"d":d.round(2).tolist()}
json.dump(res,open(sys.argv[0].replace("coupes.py","coupes2.json"),"w"))
