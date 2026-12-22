import json,sys,statistics as st
for f in sys.argv[1:]:
    j=json.load(open(f)); W=[]
    for s in j["segments"]:
        if s["end"]-s["start"]<0.05: continue
        for w in s.get("words",[]):
            if w["end"]>w["start"] and (not W or w["start"]>=W[-1]["start"]): W.append(w)
    if not W: continue
    tot=W[-1]["end"]-W[0]["start"]
    gaps=[W[i+1]["start"]-W[i]["end"] for i in range(len(W)-1)]
    sil=[g for g in gaps if g>0.35]
    speech=tot-sum(sil)
    print(f"{f}: mots={len(W)} premier_mot={W[0]['start']:.2f}s dernier={W[-1]['end']:.2f}s debit_brut={len(W)/tot:.2f} m/s debit_parole={len(W)/speech:.2f} m/s pauses>0.35s={len(sil)} med_pause={st.median(sil) if sil else 0:.2f} max_pause={max(sil) if sil else 0:.2f} pauses>1s={sum(1 for g in sil if g>1)}")
    print("   debut:", " ".join(f"{w['word'].strip()}({w['start']:.1f})" for w in W[:14]))
    print("   fin:", " ".join(f"{w['word'].strip()}({w['start']:.1f})" for w in W[-12:]))
