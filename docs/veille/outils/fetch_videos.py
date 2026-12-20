"""Statistiques publiques d'une liste de vidéos TikTok (lignes ou mots « compte|id »).
Usage : /usr/bin/python3 -I fetch_videos.py ids.lst sortie.json
Champs : vues, likes, partages, enregistrements, commentaires, durée, date, texte, hashtags,
abonnés et nombre de vidéos du compte, pays de création, musique (titre, auteur, son original ou non)."""
import sys,re,json,subprocess
from concurrent.futures import ThreadPoolExecutor
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"
def get(url):
    return subprocess.run(["curl","-s","-L","-m","25","-A",UA,url],capture_output=True,text=True).stdout
def data(h):
    m=re.search(r'__UNIVERSAL_DATA_FOR_REHYDRATION__" type="application/json">(.*?)</script>',h)
    return json.loads(m.group(1))["__DEFAULT_SCOPE__"] if m else {}
def vid(line):
    u,i=line.strip().split('|')[:2]
    d=data(get(f"https://www.tiktok.com/@{u}/video/{i}")).get("webapp.video-detail",{}).get("itemInfo",{}).get("itemStruct",{})
    if not d: return {"u":u,"id":i,"err":1}
    s=d.get("statsV2") or d.get("stats",{}); a=d.get("authorStatsV2") or d.get("authorStats",{})
    f=lambda k:int(s.get(k,0) or 0); mu=d.get("music",{}) or {}
    return {"u":u,"id":i,"vues":f("playCount"),"likes":f("diggCount"),"partages":f("shareCount"),"enreg":f("collectCount"),"comm":f("commentCount"),
      "duree":d.get("video",{}).get("duration"),"date":int(d.get("createTime",0)),"desc":d.get("desc","")[:160],
      "hashtags":[t.get("hashtagName") for t in d.get("textExtra",[]) if t.get("hashtagName")],
      "pays":d.get("locationCreated"),"langue":d.get("textLanguage"),
      "abonnes":int(a.get("followerCount",0) or 0),"nb_videos":int(a.get("videoCount",0) or 0),
      "musique":{"titre":mu.get("title"),"auteur":mu.get("authorName"),"original":mu.get("original"),"duree":mu.get("duration")},
      "ia":d.get("IsAigc") or d.get("aigcLabelType")}
L=[x for x in open(sys.argv[1]).read().split() if '|' in x]
L=list(dict.fromkeys(L))
with ThreadPoolExecutor(8) as ex: R=list(ex.map(vid,L))
json.dump(R,open(sys.argv[2],"w"),ensure_ascii=False)
print(len(R),"vidéos,",sum(1 for r in R if r.get("err")),"erreurs")
