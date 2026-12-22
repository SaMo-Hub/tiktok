#!/usr/bin/env python3
"""Statistiques publiques des vidéos TikTok d'une chaîne, pour le diagnostic.

Lit la page publique de chaque vidéo (sans connexion) : vues, likes, partages,
commentaires, enregistrements, durée, date. Les rapproche de l'épisode (titre,
première phrase narrée, créneau) et calcule les ratios utiles au diagnostic.

Usage :
    python3 stats_tiktok.py chaines/<nom>                # toutes les vidéos publiées de la chaîne
    python3 stats_tiktok.py chaines/<nom>/episodes/<dossier>
    python3 stats_tiktok.py https://www.tiktok.com/@compte/video/123...
    options : --json (sortie brute), --historique <fichier.jsonl> (ajoute un relevé daté)

Une chaîne = un dossier qui contient `episodes/*/meta.json` avec `publication.lien`
(écrit par l'outil de publication Buffer). Compatible Python 3.9 (/usr/bin/python3).
Les pages sont lues avec `curl` : le Python de python.org n'a pas de magasin de certificats.
"""
import argparse
import glob
import json
import os
import re
import statistics
import subprocess
import sys
import time
from datetime import datetime, timezone

UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/130.0 Safari/537.36")


def lire_page(url):
    """Renvoie l'itemStruct de la vidéo, ou lève RuntimeError."""
    url = url.replace("https://tiktok.com/", "https://www.tiktok.com/")
    r = subprocess.run(["curl", "-sL", "--max-time", "30", "-A", UA,
                        "-H", "Accept-Language: fr-FR,fr;q=0.9", url],
                       capture_output=True, text=True, errors="ignore")
    m = re.search(r'<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>(.*?)</script>', r.stdout, re.S)
    if not m:
        raise RuntimeError("page sans données (captcha ou blocage temporaire : réessayer plus tard)")
    scope = json.loads(m.group(1)).get("__DEFAULT_SCOPE__", {})
    det = scope.get("webapp.video-detail") or {}
    if det.get("statusCode") not in (0, None):
        raise RuntimeError(f"vidéo indisponible (statusCode {det.get('statusCode')} {det.get('statusMsg', '')})")
    item = (det.get("itemInfo") or {}).get("itemStruct")
    if not item:
        raise RuntimeError("itemStruct absent (vidéo privée, supprimée ou en cours d'examen ?)")
    return item


def nombre(v):
    try:
        return int(v)
    except (TypeError, ValueError):
        return 0


def premiere_phrase(dossier):
    """Première ligne narrée du script.md (accroche réellement dite)."""
    chemin = os.path.join(dossier, "script.md")
    if not os.path.exists(chemin):
        return ""
    texte = open(chemin, encoding="utf-8").read()
    m = re.search(r"^##+ *Texte narr[ée].*?$(.*?)(?=^## |\Z)", texte, re.S | re.M | re.I)
    bloc = m.group(1) if m else texte
    code = re.search(r"```[^\n]*\n(.*?)```", bloc, re.S)
    if code:
        bloc = code.group(1)
    for ligne in bloc.splitlines():
        ligne = ligne.strip()
        if not ligne or ligne.startswith(("#", "-", "*", ">", "|")) or ligne.lower().startswith("une ligne"):
            continue
        return re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", ligne)
    return ""


def episodes(cible):
    """Liste de (dossier ou None, meta, url)."""
    if cible.startswith("http"):
        return [(None, {}, cible)]
    metas = sorted(glob.glob(os.path.join(cible, "episodes", "*", "meta.json")))
    if not metas and os.path.exists(os.path.join(cible, "meta.json")):
        metas = [os.path.join(cible, "meta.json")]
    out = []
    for f in metas:
        meta = json.load(open(f, encoding="utf-8"))
        pub = meta.get("publication") or {}
        if pub.get("lien"):
            out.append((os.path.dirname(f), meta, pub["lien"]))
    return out


JOURS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"]


def penalite_visible(ctx):
    """penaltyContext est présent sur toutes les vidéos (status 102 = normal).
    Ne signaler que ce qui indique une restriction affichée."""
    if not ctx:
        return None
    signes = {k: ctx.get(k) for k in ("display_penalty_type", "display_ui_type", "display_policy")
              if str(ctx.get(k, "0")) not in ("0", "", "None")}
    return signes or None


def analyser(dossier, meta, url):
    item = lire_page(url)
    st = item.get("statsV2") or item.get("stats") or {}
    vues = nombre(st.get("playCount"))
    likes, parts = nombre(st.get("diggCount")), nombre(st.get("shareCount"))
    comms, enreg = nombre(st.get("commentCount")), nombre(st.get("collectCount"))
    cree = datetime.fromtimestamp(nombre(item.get("createTime")), timezone.utc)
    age_h = (datetime.now(timezone.utc) - cree).total_seconds() / 3600
    auteur = item.get("authorStatsV2") or item.get("authorStats") or {}

    def pour_mille(n):
        return round(1000 * n / vues, 1) if vues else None

    return {
        "episode": os.path.basename(dossier) if dossier else "",
        "titre": meta.get("titre") or (item.get("desc") or "")[:80],
        "accroche": premiere_phrase(dossier) if dossier else "",
        "url": url,
        "publiee": cree.astimezone().strftime("%Y-%m-%d %H:%M"),
        "jour": JOURS[cree.astimezone().weekday()],
        "age_h": round(age_h, 1),
        "duree_s": nombre((item.get("video") or {}).get("duration")),
        "vues": vues, "likes": likes, "partages": parts, "commentaires": comms, "enregistrements": enreg,
        "likes_pct": round(100 * likes / vues, 2) if vues else None,
        "partages_pm": pour_mille(parts), "commentaires_pm": pour_mille(comms), "enregistrements_pm": pour_mille(enreg),
        "abonnes_compte": nombre(auteur.get("followerCount")),
        "etiquette_ia": bool(item.get("IsAigc")),
        "penalite": penalite_visible(item.get("penaltyContext")),
        "en_examen": bool(item.get("isReviewing")),
        "categories": item.get("diversificationLabels") or [],
    }


def palier(v):
    if v < 50:
        return "BLOQUÉE"      # quasi pas distribuée : compte, modération, doublon
    if v < 600:
        return "1er lot"      # premier groupe test, pas reprise
    if v < 3000:
        return "2e vague"
    if v < 20000:
        return "poussée"
    return "virale"


def tableau(lignes):
    vues = [l["vues"] for l in lignes if "erreur" not in l]
    med = statistics.median(vues) if vues else 0
    print(f"{len(lignes)} vidéo(s) — vues médianes : {med:,.0f}".replace(",", " "))
    print()
    print("| Publiée | Âge (h) | Durée | Vues | ×médiane | Palier | Likes % | Partages ‰ | Comm. ‰ | Enreg. ‰ | Titre |")
    print("|---|---|---|---|---|---|---|---|---|---|---|")
    for l in lignes:
        if "erreur" in l:
            print(f"| ? | | | | | ERREUR | | | | | {l['episode']} : {l['erreur']} |")
            continue
        x = f"{l['vues'] / med:.1f}" if med else "–"
        print(f"| {l['publiee']} {l['jour']} | {l['age_h']:.0f} | {l['duree_s']} s | {l['vues']} | {x} | {palier(l['vues'])} "
              f"| {l['likes_pct']} | {l['partages_pm']} | {l['commentaires_pm']} | {l['enregistrements_pm']} | {l['titre'][:60]} |")
    print()
    for l in lignes:
        if l.get("accroche"):
            print(f"- {l['episode']} — accroche : « {l['accroche'][:140]} »")
    alertes = [l for l in lignes if l.get("penalite") or l.get("en_examen") or l.get("etiquette_ia")]
    for l in alertes:
        print(f"! {l['episode']} : penalite={l.get('penalite')} en_examen={l.get('en_examen')} etiquette_ia={l.get('etiquette_ia')}")
    jeunes = [l for l in lignes if "erreur" not in l and l["age_h"] < 48]
    if jeunes:
        print(f"\nNote : {len(jeunes)} vidéo(s) de moins de 48 h, chiffres encore provisoires.")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("cibles", nargs="+", help="dossier de chaîne, dossier d'épisode ou URL TikTok")
    p.add_argument("--json", action="store_true", help="sortie JSON brute")
    p.add_argument("--historique", help="fichier .jsonl auquel ajouter ce relevé daté")
    a = p.parse_args()

    lignes = []
    todo = [e for c in a.cibles for e in episodes(c)]
    if not todo:
        sys.exit("Aucune vidéo publiée trouvée (meta.json sans publication.lien).")
    for i, (dossier, meta, url) in enumerate(todo):
        if i:
            time.sleep(1.5)  # ne pas déclencher la protection anti-robot
        try:
            lignes.append(analyser(dossier, meta, url))
        except Exception as e:  # une vidéo illisible n'arrête pas le relevé
            lignes.append({"episode": os.path.basename(dossier or url), "url": url, "erreur": str(e)})

    if a.historique:
        releve = {"releve": datetime.now(timezone.utc).isoformat(timespec="seconds"), "videos": lignes}
        with open(a.historique, "a", encoding="utf-8") as f:
            f.write(json.dumps(releve, ensure_ascii=False) + "\n")
    if a.json:
        print(json.dumps(lignes, ensure_ascii=False, indent=2))
    else:
        tableau(lignes)


if __name__ == "__main__":
    main()
