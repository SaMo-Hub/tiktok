#!/usr/bin/env python3
"""Relevé quotidien des comptes TikTok et des vidéos publiées (aucun token, pages publiques).

Écrit, une fois par jour au plus (relancé toutes les 3 h par launchd) :
  suivi/comptes.jsonl  {date, heure, pseudo, id, abonnes, likes, videos, source}
  suivi/videos.jsonl   {date, video_id, pseudo, chaine, episode, publiee, vues, likes,
                        commentaires, partages, enregistrements, source}
  suivi/resume.json    synthèse par compte (objectifs, rythme, projection), via --rapport

Usage :
  releve.py               relevé du jour (ce qui manque seulement) puis rapport
  releve.py --importer    reprend les anciens relevés chaines/*/analyses/stats.jsonl
  releve.py --rapport     affiche la synthèse sans rien relever
Compatible Python 3.9 (interpréteur de launchd), bibliothèque standard seulement.
"""
import fcntl
import glob
import json
import os
import re
import statistics
import subprocess
import sys
import time
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
CONFIG = Path(__file__).resolve().parent / "comptes.json"
DOSSIER = RACINE / "suivi"
F_COMPTES = DOSSIER / "comptes.jsonl"
F_VIDEOS = DOSSIER / "videos.jsonl"
F_RESUME = DOSSIER / "resume.json"
F_ETAT = DOSSIER / ".etat.json"
F_VERROU = DOSSIER / ".verrou"
JOURNAL = Path.home() / ".tiktok-suivi.log"

UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/130.0 Safari/537.36")
PAUSE_S = 1.5            # entre deux pages, pour rester discret
ECHECS_MAX = 4           # pages vides d'affilée = blocage temporaire : on réessaiera au prochain passage
AGE_QUOTIDIEN_J = 60     # au-delà, une vidéo n'est relevée qu'une fois par semaine


def log(msg):
    ligne = f"{datetime.now():%Y-%m-%d %H:%M:%S} {msg}"
    print(ligne)
    try:
        with JOURNAL.open("a") as f:
            f.write(ligne + "\n")
    except OSError:
        pass


def notifier(titre, texte):
    texte = texte.replace('"', "'")
    subprocess.run(["osascript", "-e", f'display notification "{texte}" with title "{titre}"'],
                   capture_output=True)


def lire_jsonl(chemin):
    if not chemin.exists():
        return []
    lignes = []
    for l in chemin.read_text().splitlines():
        l = l.strip()
        if l:
            try:
                lignes.append(json.loads(l))
            except ValueError:
                pass
    return lignes


def ajouter(chemin, objets):
    if not objets:
        return
    with chemin.open("a") as f:
        for o in objets:
            f.write(json.dumps(o, ensure_ascii=False) + "\n")


def entier(v):
    try:
        return int(v)
    except (TypeError, ValueError):
        return None


def page(url):
    """Renvoie le __DEFAULT_SCOPE__ de la page, ou None (captcha, blocage, réseau)."""
    r = subprocess.run(["curl", "-sL", "--max-time", "30", "-A", UA,
                        "-H", "Accept-Language: fr-FR,fr;q=0.9", url],
                       capture_output=True, text=True, errors="ignore")
    m = re.search(r'<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>(.*?)</script>', r.stdout, re.S)
    if not m:
        return None
    try:
        return json.loads(m.group(1)).get("__DEFAULT_SCOPE__", {})
    except ValueError:
        return None


def charger_config():
    c = json.loads(CONFIG.read_text())
    alias = {}
    for compte in c["comptes"]:
        alias[compte["pseudo"]] = compte["pseudo"]
        for ancien in compte.get("anciens", []):
            alias[ancien] = compte["pseudo"]
    return c, alias


def videos_publiees(alias):
    """Vidéos publiées connues : meta.json des épisodes qui ont un lien TikTok."""
    res = []
    for f in sorted(glob.glob(str(RACINE / "chaines/*/episodes/*/meta.json"))):
        try:
            meta = json.loads(Path(f).read_text())
        except (OSError, ValueError):
            continue
        pub = meta.get("publication")
        if not isinstance(pub, dict):
            continue
        lien = pub.get("lien") or ""
        m = re.search(r"tiktok\.com/@([^/]+)/video/(\d+)", lien)
        if not m:
            continue
        p = Path(f)
        res.append({
            "video_id": m.group(2),
            "pseudo": alias.get(m.group(1), m.group(1)),
            "chaine": p.parents[2].name,
            "episode": p.parent.name,
            "publiee": (pub.get("publiee_le") or pub.get("prevue") or "")[:10] or None,
            "url": f"https://www.tiktok.com/@{m.group(1)}/video/{m.group(2)}",
        })
    return res


# ---------------------------------------------------------------- relevé

def relever(config, alias):
    aujourd = date.today().isoformat()
    heure = datetime.now(timezone.utc).isoformat(timespec="seconds")
    etat = json.loads(F_ETAT.read_text()) if F_ETAT.exists() else {}

    # Comptes
    faits = {(l["date"], l["pseudo"]) for l in lire_jsonl(F_COMPTES)}
    nouveaux = []
    for compte in config["comptes"]:
        pseudo = compte["pseudo"]
        if (aujourd, pseudo) in faits:
            continue
        scope = page(f"https://www.tiktok.com/@{pseudo}")
        time.sleep(PAUSE_S)
        if scope is None:
            log(f"compte @{pseudo} : page sans données, nouvel essai au prochain passage")
            continue
        det = scope.get("webapp.user-detail") or {}
        if det.get("statusCode") not in (0, None) or not det.get("userInfo"):
            log(f"compte @{pseudo} introuvable (statusCode {det.get('statusCode')}) : renommé ?")
            if etat.get("alerte_" + pseudo) != aujourd:
                notifier("Suivi TikTok", f"Compte @{pseudo} introuvable : renommé ? Mettre à jour outils/suivi/comptes.json")
                etat["alerte_" + pseudo] = aujourd
            continue
        ui = det["userInfo"]
        st = ui.get("statsV2") or ui.get("stats") or {}
        nouveaux.append({
            "date": aujourd, "heure": heure, "pseudo": pseudo,
            "id": ui.get("user", {}).get("id"),
            "abonnes": entier(st.get("followerCount")),
            "likes": entier(st.get("heartCount") or st.get("heart")),
            "videos": entier(st.get("videoCount")),
            "source": "profil",
        })
    ajouter(F_COMPTES, nouveaux)
    for n in nouveaux:
        log(f"compte @{n['pseudo']} : {n['abonnes']} abonnés, {n['videos']} vidéos")

    # Vidéos
    historique = lire_jsonl(F_VIDEOS)
    dernier = {}
    for l in historique:
        if l["video_id"] not in dernier or l["date"] > dernier[l["video_id"]]:
            dernier[l["video_id"]] = l["date"]
    seuil_age = (date.today() - timedelta(days=AGE_QUOTIDIEN_J)).isoformat()
    semaine = (date.today() - timedelta(days=7)).isoformat()
    indispo = etat.setdefault("indisponibles", {})     # supprimées ou privées : revues une fois par mois
    mois = (date.today() - timedelta(days=30)).isoformat()
    a_lire = []
    for v in videos_publiees(alias):
        vu = dernier.get(v["video_id"])
        if vu == aujourd or indispo.get(v["video_id"], "") > mois:
            continue
        recente = not v["publiee"] or v["publiee"] >= seuil_age
        if recente or vu is None or vu <= semaine:
            a_lire.append(v)

    echecs, lues = 0, []
    for v in a_lire:
        scope = page(v["url"])
        time.sleep(PAUSE_S)
        item = None
        if scope is not None:
            det = scope.get("webapp.video-detail") or {}
            item = (det.get("itemInfo") or {}).get("itemStruct")
            if scope and not item and det.get("statusCode") not in (0, None):
                log(f"vidéo {v['episode']} indisponible (statusCode {det.get('statusCode')})")
                indispo[v["video_id"]] = aujourd
                echecs = 0
                continue
        if not item:
            echecs += 1
            if echecs >= ECHECS_MAX:
                log(f"{ECHECS_MAX} pages vides d'affilée : arrêt, reprise au prochain passage")
                break
            continue
        echecs = 0
        indispo.pop(v["video_id"], None)
        st = item.get("statsV2") or item.get("stats") or {}
        cree = entier(item.get("createTime"))
        lues.append({
            "date": aujourd, "video_id": v["video_id"], "pseudo": v["pseudo"],
            "chaine": v["chaine"], "episode": v["episode"],
            "publiee": datetime.fromtimestamp(cree).date().isoformat() if cree else v["publiee"],
            "vues": entier(st.get("playCount")),
            "likes": entier(st.get("diggCount")),
            "commentaires": entier(st.get("commentCount")),
            "partages": entier(st.get("shareCount")),
            "enregistrements": entier(st.get("collectCount")),
            "source": "video",
        })
        if len(lues) % 20 == 0:          # écrire au fil de l'eau : rien de perdu si on est coupé
            ajouter(F_VIDEOS, lues[-20:])
    reste = len(lues) % 20
    if reste:
        ajouter(F_VIDEOS, lues[-reste:])
    log(f"vidéos : {len(lues)} relevées sur {len(a_lire)} à relever")
    F_ETAT.write_text(json.dumps(etat, ensure_ascii=False, indent=1))


# ---------------------------------------------------------------- import des anciens relevés

def importer(alias):
    comptes_faits = {(l["date"], l["pseudo"]) for l in lire_jsonl(F_COMPTES)}
    videos_faites = {(l["date"], l["video_id"]) for l in lire_jsonl(F_VIDEOS)}
    nc, nv = [], []
    for f in sorted(glob.glob(str(RACINE / "chaines/*/analyses/stats.jsonl"))):
        chaine = Path(f).parents[1].name
        for releve in lire_jsonl(Path(f)):
            jour = releve.get("releve", "")[:10]
            if not jour:
                continue
            for v in releve.get("videos", []):
                m = re.search(r"tiktok\.com/@([^/]+)/video/(\d+)", v.get("url", ""))
                if not m:
                    continue
                pseudo = alias.get(m.group(1), m.group(1))
                if v.get("abonnes_compte") is not None and (jour, pseudo) not in comptes_faits:
                    comptes_faits.add((jour, pseudo))
                    nc.append({"date": jour, "heure": releve["releve"], "pseudo": pseudo, "id": None,
                               "abonnes": entier(v["abonnes_compte"]), "likes": None, "videos": None,
                               "source": "stats_tiktok"})
                if (jour, m.group(2)) not in videos_faites:
                    videos_faites.add((jour, m.group(2)))
                    nv.append({"date": jour, "video_id": m.group(2), "pseudo": pseudo, "chaine": chaine,
                               "episode": v.get("episode"), "publiee": (v.get("publiee") or "")[:10] or None,
                               "vues": entier(v.get("vues")), "likes": entier(v.get("likes")),
                               "commentaires": entier(v.get("commentaires")),
                               "partages": entier(v.get("partages")),
                               "enregistrements": entier(v.get("enregistrements")),
                               "source": "stats_tiktok"})
    ajouter(F_COMPTES, nc)
    ajouter(F_VIDEOS, nv)
    log(f"import : {len(nc)} points de compte, {len(nv)} points de vidéo repris des anciens relevés")


# ---------------------------------------------------------------- synthèse

def rythme(points, jours, aujourd):
    """Gain d'abonnés par jour sur `jours` jours (ou sur l'historique disponible s'il est plus court)."""
    if len(points) < 2:
        return None, 0
    fin_d, fin_v = points[-1]
    limite = fin_d - timedelta(days=jours)
    avant = [p for p in points if p[0] <= limite]
    debut_d, debut_v = avant[-1] if avant else points[0]
    ecart = (fin_d - debut_d).days
    if ecart < 1:
        return None, 0
    return (fin_v - debut_v) / ecart, ecart


def projection(actuel, objectif, par_jour, aujourd):
    if actuel is None or par_jour is None:
        return None
    if actuel >= objectif:
        return "atteint"
    if par_jour <= 0:
        return None
    return (aujourd + timedelta(days=round((objectif - actuel) / par_jour))).isoformat()


def rapport(config):
    aujourd = date.today()
    obj_ab = config.get("objectif_abonnes", 10000)
    obj_vues = config.get("objectif_vues_30j", 100000)
    comptes = lire_jsonl(F_COMPTES)
    videos = lire_jsonl(F_VIDEOS)
    il_y_a_30 = aujourd - timedelta(days=30)

    par_video = {}
    for l in videos:
        if l.get("vues") is not None:
            par_video.setdefault(l["video_id"], []).append(l)
    for lst in par_video.values():
        lst.sort(key=lambda l: l["date"])

    resume = {"genere": datetime.now(timezone.utc).isoformat(timespec="seconds"),
              "objectif_abonnes": obj_ab, "objectif_vues_30j": obj_vues, "comptes": []}
    for compte in config["comptes"]:
        pseudo = compte["pseudo"]
        jours = {}
        for l in comptes:
            if l["pseudo"] == pseudo and l.get("abonnes") is not None:
                jours[l["date"]] = l["abonnes"]          # le dernier point du jour l'emporte
        points = [(date.fromisoformat(d), v) for d, v in sorted(jours.items())]
        actuel = points[-1][1] if points else None
        r7, e7 = rythme(points, 7, aujourd)
        r30, e30 = rythme(points, 30, aujourd)

        vids = {vid: lst for vid, lst in par_video.items() if lst[-1]["pseudo"] == pseudo}
        exact = bool(vids) and min(lst[0]["date"] for lst in vids.values()) <= il_y_a_30.isoformat()
        vues_30 = 0
        for lst in vids.values():
            derniere = lst[-1]["vues"]
            pub = lst[-1].get("publiee")
            if pub and pub >= il_y_a_30.isoformat():
                vues_30 += derniere                          # publiée dans les 30 jours : tout compte
            else:
                avant = [l for l in lst if l["date"] <= il_y_a_30.isoformat()]
                vues_30 += derniere - (avant[-1]["vues"] if avant else lst[0]["vues"])
        dernieres = [lst[-1] for lst in vids.values()]
        mediane = statistics.median([l["vues"] for l in dernieres]) if dernieres else None
        vues_tot = sum(l["vues"] for l in dernieres)

        gain_30 = None
        if len(points) >= 2:
            avant = [p for p in points if p[0] <= il_y_a_30]
            gain_30 = actuel - (avant[-1][1] if avant else points[0][1])
        ab_1000 = round(gain_30 / vues_30 * 1000, 2) if gain_30 is not None and vues_30 > 0 else None

        top = sorted(dernieres, key=lambda l: -l["vues"])[:5]
        resume["comptes"].append({
            "pseudo": pseudo, "publie": compte.get("publie"),
            "abonnes": actuel, "dernier_releve": points[-1][0].isoformat() if points else None,
            "gain_par_jour_7j": round(r7, 1) if r7 is not None else None, "sur_jours_7j": e7,
            "gain_par_jour_30j": round(r30, 1) if r30 is not None else None, "sur_jours_30j": e30,
            "objectif_abonnes_le_rythme_7j": projection(actuel, obj_ab, r7, aujourd),
            "objectif_abonnes_le_rythme_30j": projection(actuel, obj_ab, r30, aujourd),
            "vues_30j": vues_30, "vues_30j_exactes": exact,
            "abonnes_pour_1000_vues_30j": ab_1000,
            "videos_suivies": len(vids), "vues_totales": vues_tot, "mediane_vues": mediane,
            "alertes": [{"episode": l["episode"], "chaine": l["chaine"], "vues": l["vues"],
                         "ratio_mediane": round(l["vues"] / mediane, 1)}
                        for l in dernieres
                        if mediane and l["vues"] > 5 * mediane
                        and (l.get("publiee") or "") >= (aujourd - timedelta(days=7)).isoformat()],
            "top": [{"episode": l["episode"], "chaine": l["chaine"], "vues": l["vues"]} for l in top],
            "courbe_abonnes": [[d.isoformat(), v] for d, v in points],
        })
    F_RESUME.write_text(json.dumps(resume, ensure_ascii=False, indent=1))

    def f(x, suffixe=""):
        return "—" if x is None else f"{x}{suffixe}"
    print(f"\nObjectif : {obj_ab} abonnés et {obj_vues} vues sur 30 jours par compte\n")
    for c in resume["comptes"]:
        print(f"@{c['pseudo']} ({c['publie']})")
        print(f"  abonnés   {f(c['abonnes'])} / {obj_ab}   relevé du {f(c['dernier_releve'])}")
        print(f"  rythme    {f(c['gain_par_jour_7j'], '/j')} (sur {c['sur_jours_7j']} j) → {f(c['objectif_abonnes_le_rythme_7j'])}"
              f"   |   {f(c['gain_par_jour_30j'], '/j')} (sur {c['sur_jours_30j']} j) → {f(c['objectif_abonnes_le_rythme_30j'])}")
        print(f"  vues 30 j {c['vues_30j']} / {obj_vues}{'' if c['vues_30j_exactes'] else ' (estimation)'}"
              f"   abonnés/1000 vues {f(c['abonnes_pour_1000_vues_30j'])}   médiane {f(c['mediane_vues'])}")
        for a in c["alertes"]:
            print(f"  ★ {a['episode']} : {a['vues']} vues, {a['ratio_mediane']}× la médiane")
    print(f"\nSynthèse : {F_RESUME}")


def main():
    DOSSIER.mkdir(exist_ok=True)
    config, alias = charger_config()
    verrou = F_VERROU.open("w")
    try:
        fcntl.flock(verrou, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        log("un relevé tourne déjà")
        return
    if "--importer" in sys.argv:
        importer(alias)
    elif "--rapport" not in sys.argv:
        relever(config, alias)
    rapport(config)


if __name__ == "__main__":
    main()
