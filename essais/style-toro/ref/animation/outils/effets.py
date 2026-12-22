import sys,subprocess,numpy as np
W,H=72,128
for path in sys.argv[1:]:
    id=path.split('/')[-1][:-4]
    r=subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-i",path,"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    a=np.frombuffer(r,np.uint8).reshape(-1,H,W,3).astype(np.float32)/255
    lum=a.mean(axis=(1,2,3)); mx=a.max(3); mn=a.min(3); sat=((mx-mn)/(mx+1e-3)).mean(axis=(1,2))
    n=len(lum); fl=[]
    for i in range(2,n-2):
        nb=np.median(np.r_[lum[max(0,i-6):i-1],lum[i+2:i+7]])
        if lum[i]>nb+0.18 and lum[i]>0.6: fl.append(i)
    fls=[]
    for i in fl:
        if not fls or i-fls[-1][-1]>2: fls.append([i])
        else: fls[-1].append(i)
    med=np.median(sat); des=sat<0.35*med
    seg=[];i=0
    while i<n:
        if des[i]:
            j=i
            while j<n and des[j]: j+=1
            if j-i>=3: seg.append((i/30,(j-i)/30))
            i=j
        else: i+=1
    print(f"{id}: flashs blancs={len(fls)} {[(round(f[0]/30,2),len(f)) for f in fls][:12]} | passages désaturés={len(seg)} {[(round(a,1),round(b,1)) for a,b in seg][:8]} | sat médiane {med:.2f} lum médiane {np.median(lum):.2f}")
