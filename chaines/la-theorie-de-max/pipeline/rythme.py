"""Rythme d'une vidéo rendue : coupes par minute, durée des plans, débit de parole.

    python3 pipeline/rythme.py <video.mp4> [mots.json | sous-titres.vtt] [limite_s]

Coupes = changements d'image détectés par le score de scène de ffmpeg (seuil 0,30, 10 images/s) :
même méthode que pour les chaînes de référence (references/analyse-rythme.md), donc comparable.
Sort un JSON et, à la fin, le verdict par rapport aux cibles de la chaîne.
"""
import json, re, subprocess, sys, statistics as st
from pathlib import Path

def duree(p):
    return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)

def scores(p):
    out = subprocess.run(['ffmpeg','-v','error','-i',p,'-an','-vf',"fps=10,scale=160:90,select='gte(scene,0)',metadata=print:file=-",'-f','null','-'],capture_output=True,text=True).stdout
    t=None; res=[]
    for l in out.splitlines():
        m=re.search(r'pts_time:([\d.]+)',l)
        if m: t=float(m.group(1))
        m=re.search(r'lavfi.scene_score=([\d.]+)',l)
        if m and t is not None: res.append((t,float(m.group(1))))
    return res

def coupes(sc, seuil=0.30, ecart=0.4):
    c=[]
    for t,s in sc:
        if s>=seuil and (not c or t-c[-1]>=ecart): c.append(t)
    return c

def mots_vtt(p):
    txt=Path(p).read_text(errors='ignore')
    mots=[]
    # lignes avec horodatage par mot : <00:00:01.234><c> mot</c>
    for bloc in re.split(r'\n\n+',txt):
        m=re.match(r'(\d+):(\d+):([\d.]+) -->',bloc.strip())
        if not m or '<c>' not in bloc: continue
        t0=int(m.group(1))*3600+int(m.group(2))*60+float(m.group(3))
        ligne=[l for l in bloc.split('\n') if '<c>' in l][0]
        prem=re.match(r'([^<]+)<',ligne)
        if prem and prem.group(1).strip():
            for w in prem.group(1).split(): mots.append((t0,w))
        for tt,w in re.findall(r'<(\d+:\d+:[\d.]+)><c>\s*([^<]+)</c>',ligne):
            h,mi,s=tt.split(':'); mots.append((int(h)*3600+int(mi)*60+float(s),w.strip()))
    if not mots:  # sous-titres manuels : texte par réplique
        for bloc in re.split(r'\n\n+',txt):
            m=re.match(r'(\d+):(\d+):([\d.]+) --> (\d+):(\d+):([\d.]+)',bloc.strip())
            if not m: continue
            t0=int(m.group(1))*3600+int(m.group(2))*60+float(m.group(3))
            t1=int(m.group(4))*3600+int(m.group(5))*60+float(m.group(6))
            ws=' '.join(bloc.strip().split('\n')[1:]); ws=re.sub(r'<[^>]+>','',ws).split()
            for i,w in enumerate(ws): mots.append((t0+(t1-t0)*i/max(1,len(ws)),w))
    mots.sort(); return mots

def analyser(video, sous_titres=None, mots_json=None, limite=None):
    D=duree(video)
    if limite: D=min(D,limite)
    sc=[x for x in scores(video) if x[0]<=D]
    c=coupes(sc)
    bornes=[0]+c+[D]; plans=[b-a for a,b in zip(bornes,bornes[1:])]
    mouv=st.median([s for _,s in sc]) if sc else 0
    actif=sum(1 for _,s in sc if s>0.02)/max(1,len(sc))
    mots=[]
    if mots_json:
        mots=[(w['debut'] if 'debut' in w else w['start'], w.get('mot') or w.get('texte') or w.get('text') or w.get('word','')) for w in json.load(open(mots_json))]
    elif sous_titres:
        mots=mots_vtt(sous_titres)
    mots=[m for m in mots if m[0]<=D]
    r={'video':Path(video).name,'duree_s':round(D,1),'coupes':len(c),
       'coupes_par_min':round(len(c)/D*60,1),
       'plan_median_s':round(st.median(plans),2),'plan_moyen_s':round(D/len(plans),2),
       'plans_plus_de_6s_pct':round(100*sum(p for p in plans if p>6)/D),
       'coupes_1re_min':sum(1 for t in c if t<60),
       'coupes_par_min_apres':round(sum(1 for t in c if t>=60)/max(1,(D-60))*60,1),
       'mouvement_median':round(mouv,4),'images_qui_bougent_pct':round(100*actif)}
    if mots:
        parole=mots[-1][0]-mots[0][0]
        gaps=[b[0]-a[0] for a,b in zip(mots,mots[1:])]
        r.update({'mots':len(mots),'mots_par_min':round(len(mots)/parole*60),
                  'silences_sup_1s':sum(1 for g in gaps if g>1.0),
                  'silence_total_s':round(sum(g-0.35 for g in gaps if g>1.0),1),
                  'debut_parole_s':round(mots[0][0],2),
                  'accroche_15s':' '.join(w for t,w in mots if t<15)})
    # coupes par minute, minute par minute
    r['coupes_par_minute']=[sum(1 for t in c if i*60<=t<(i+1)*60) for i in range(int(D//60)+1)]
    return r

def verdict(r):
    cibles = [("coupes_par_min", r["coupes_par_min"] >= 15, ">= 15"),
              ("plan_median_s", r["plan_median_s"] <= 3.0, "<= 3,0 s"),
              ("coupes_1re_min", r["coupes_1re_min"] >= 20, ">= 20"),
              ("plans_plus_de_6s_pct", r["plans_plus_de_6s_pct"] <= 25, "<= 25 % du temps")]
    return [("OK        " if ok else "TROP LENT ") + f"{k} = {r[k]} (cible {c})" for k, ok, c in cibles]

if __name__=="__main__":
    a=sys.argv[1:]
    r=analyser(a[0], sous_titres=a[1] if len(a)>1 and a[1].endswith('.vtt') else None,
               mots_json=a[1] if len(a)>1 and a[1].endswith('.json') else None,
               limite=float(a[2]) if len(a)>2 else None)
    print(json.dumps(r, ensure_ascii=False))
    print('\n'.join(verdict(r)), file=sys.stderr)
