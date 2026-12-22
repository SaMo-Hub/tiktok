import cv2,numpy as np,json,sys
C=json.load(open(sys.argv[1]))
for id in sys.argv[3:]:
    cap=cv2.VideoCapture(f"{sys.argv[2]}/{id}.mp4"); F=[]
    while True:
        ok,f=cap.read()
        if not ok: break
        g=cv2.cvtColor(cv2.resize(f,(180,320)),cv2.COLOR_BGR2GRAY).astype(np.float32); F.append(g[20:180])  # zone haute, sans sous-titres
    win=cv2.createHanningWindow((180,160),cv2.CV_32F)
    b=[0]+[round(t*30) for t in C[id]["coupes"]]+[len(F)]
    sh=[];whip=[]
    for i in range(len(b)-1):
        dx=[];dy=[]
        for k in range(b[i]+1,b[i+1]-1):
            (x,y),r=cv2.phaseCorrelate(F[k],F[k+1],win); dx.append(x);dy.append(y)
        if len(dx)<6: continue
        dx=np.array(dx);dy=np.array(dy)
        # jitter = composante haute fréquence (écart à une moyenne glissante de 5)
        k5=np.ones(5)/5; hx=dx-np.convolve(dx,k5,'same'); hy=dy-np.convolve(dy,k5,'same')
        j=np.sqrt(np.mean(hx[2:-2]**2+hy[2:-2]**2)) if len(dx)>6 else 0
        if j>1.2: sh.append((round(b[i]/30,1),round(j/180*100,1)))
        sp=np.abs(dx)/180*30  # largeurs d'écran par seconde
        if sp.max()>1.5: whip.append(round(b[i]/30,1))
    print(id,"plans avec secousse:",len(sh),sh[:10],"| plans avec filé rapide (>1,5 écran/s):",len(whip),whip[:10])
