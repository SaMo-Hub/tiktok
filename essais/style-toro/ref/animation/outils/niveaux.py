import json,sys,subprocess,numpy as np
for id in sys.argv[1:]:
    r=subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-i",f"video/{id}.mp4","-vn","-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
    x=np.frombuffer(r,np.float32); hop=1600
    rms=np.array([np.sqrt(np.mean(x[i:i+hop]**2))+1e-9 for i in range(0,len(x)-hop,hop)]); db=20*np.log10(rms)
    j=json.load(open(f"audio/{id}.json")); W=[]
    for s in j["segments"]:
        if s["end"]-s["start"]<0.05: continue
        for w in s.get("words",[]):
            if w["end"]>w["start"] and (not W or w["start"]>=W[-1]["start"]): W.append(w)
    sp=np.zeros(len(db),bool)
    for w in W: sp[int(w["start"]*10):int(w["end"]*10)+1]=True
    gaps=[(W[i]["end"]+0.1,W[i+1]["start"]-0.1) for i in range(len(W)-1) if W[i+1]["start"]-W[i]["end"]>0.5]
    g=np.zeros(len(db),bool)
    for a,b in gaps: g[int(a*10):int(b*10)]=True
    print(f"{id}: voix med {np.median(db[sp]):.1f} dB | pauses>0.5s ({len(gaps)}) med {np.median(db[g]) if g.any() else float('nan'):.1f} dB min {db[g].min() if g.any() else 0:.1f} | global p10 {np.percentile(db,10):.1f}")
