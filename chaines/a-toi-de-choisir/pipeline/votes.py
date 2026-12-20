#!/usr/bin/env python3
"""Compte les votes en commentaire d'un épisode publié de « À toi de choisir ».

Usage (depuis le dossier de la chaîne, n'importe quel Python 3.9+ : bibliothèque standard + curl) :
    python3 pipeline/votes.py episodes/<dossier>              compte et écrit le résultat dans meta.json
    python3 pipeline/votes.py episodes/<dossier> --lecture    compte sans rien écrire
    python3 pipeline/votes.py --video <lien ou id> --options AVOUER MENTIR   test sur n'importe quelle vidéo

Le meta.json de l'épisode donne :
    "publication": {"lien": "https://www.tiktok.com/@flagrantdelire/video/<id>", ...}   (écrit par buffer_publier.py)
    "vote": {"options": ["AVOUER", "MENTIR"],                  les mots à commenter, dans l'ordre de l'écran (A, B…)
             "synonymes": {"AVOUER": ["avoue", "avoues"]},     facultatif : autres formes acceptées
             "si_egalite": "MENTIR",                           facultatif : option retenue en cas d'égalité ou de
                                                               trop peu de votes (défaut : la dernière option, B,
                                                               en principe la plus risquée, donc la plus dramatique)
             "minimum": 20}                                    facultatif : votes en dessous desquels on applique si_egalite

Règles de comptage :
- Source : l'API publique des commentaires de TikTok (sans connexion), commentaires de premier niveau seulement.
- Un commentaire vote pour une option s'il contient le mot (casse, accents, ponctuation, lettres répétées et 1-2 lettres finales ignorées :
  « MENTIIIIR !!! » compte, « mentir » dans une phrase compte). Il ne compte pas s'il cite deux options
  (« j'hésite entre avouer et mentir »).
- Un seul vote par compte : le plus récent l'emporte (on a le droit de changer d'avis).
- Écrit dans meta.json → "vote_resultat" : {"compte_le", "commentaires_lus", "commentaires_annonces", "votes",
  "pourcentages", "gagnant", "regle" ("majorité" | "égalité" | "trop peu de votes"), "phrase"}. "phrase" est la
  phrase à mettre en tête de la légende de l'épisode suivant (« 61 % d'entre vous ont dit MENTIR. »).
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
import unicodedata
from datetime import datetime

API = "https://www.tiktok.com/api/comment/list/?aid=1988&aweme_id={id}&count=50&cursor={cursor}"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"


def norme(s):
    s = unicodedata.normalize("NFKD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return re.sub(r"(.)\1{2,}", r"\1", s).strip()  # « mentiiiir » → « mentir »


def id_video(x):
    m = re.search(r"(\d{15,})", str(x))
    if not m:
        sys.exit(f"identifiant de vidéo introuvable dans « {x} »")
    return m.group(1)


def page(aweme, cursor, essais=4):
    for k in range(essais):
        r = subprocess.run(["curl", "-s", "--max-time", "20", "-A", UA, "-H", "Referer: https://www.tiktok.com/",
                            API.format(id=aweme, cursor=cursor)], capture_output=True, text=True)
        try:
            d = json.loads(r.stdout)
            if d.get("status_code", 0) == 0:
                return d
            raise ValueError(f"status_code {d.get('status_code')} {d.get('status_msg', '')}")
        except ValueError as e:
            if k == essais - 1:
                sys.exit(f"API des commentaires : réponse inutilisable ({e} ; début : {r.stdout[:160]!r})")
            time.sleep(2 + 3 * k)


def commentaires(aweme, plafond=None):
    out, cursor, annonce = [], 0, None
    while plafond is None or len(out) < plafond:
        d = page(aweme, cursor)
        annonce = d.get("total", annonce)
        for c in d.get("comments") or []:
            u = c.get("user") or {}
            out.append({"auteur": u.get("uid") or u.get("unique_id") or c.get("cid"), "texte": c.get("text", ""),
                        "date": c.get("create_time", 0)})
        if not d.get("has_more") or not d.get("comments"):
            return out, annonce
        cursor = d.get("cursor", cursor + 50)
        time.sleep(0.6)
    return out, annonce


def proche(mot, forme):
    """Même mot, ou forme voisine (« avoue » / « avouer », « frogs » / « frog ») : l'un commence par l'autre,
    2 lettres d'écart au plus, 4 lettres au moins en commun."""
    if mot == forme:
        return True
    court, long_ = sorted((mot, forme), key=len)
    return len(court) >= 4 and long_.startswith(court) and len(long_) - len(court) <= 2


def compter(comms, options, synonymes):
    formes = {o: {norme(o)} | {norme(s) for s in synonymes.get(o, [])} for o in options}
    par_auteur = {}
    for c in sorted(comms, key=lambda c: c["date"]):
        mots = set(norme(c["texte"]).split())
        cites = [o for o in options if any(proche(m, f) for m in mots for f in formes[o])]
        if len(cites) == 1:
            par_auteur[c["auteur"]] = cites[0]  # le plus récent gagne
    votes = {o: 0 for o in options}
    for o in par_auteur.values():
        votes[o] += 1
    return votes


def resultat(votes, options, si_egalite, minimum):
    total = sum(votes.values())
    pct = {o: (round(100 * v / total) if total else 0) for o, v in votes.items()}
    tri = sorted(options, key=lambda o: -votes[o])
    if total < minimum:
        gagnant, regle = si_egalite, "trop peu de votes"
    elif len(tri) > 1 and votes[tri[0]] == votes[tri[1]]:
        gagnant, regle = si_egalite, "égalité"
    else:
        gagnant, regle = tri[0], "majorité"
    if regle == "majorité":
        phrase = f"{pct[gagnant]} % d'entre vous ont dit {gagnant}."
    elif regle == "égalité":
        phrase = f"Égalité parfaite entre {' et '.join(tri[:2])} : on a tranché pour {gagnant}."
    else:
        phrase = f"Vous avez choisi {gagnant}."
    return {"votes": votes, "total_votes": total, "pourcentages": pct, "gagnant": gagnant, "regle": regle, "phrase": phrase}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("dossier", nargs="?")
    ap.add_argument("--video")
    ap.add_argument("--options", nargs="+")
    ap.add_argument("--lecture", action="store_true", help="ne rien écrire dans meta.json")
    ap.add_argument("--plafond", type=int, help="arrête après N commentaires (tests sur une grosse vidéo)")
    ap.add_argument("--montrer", type=int, default=0, help="affiche N commentaires lus (contrôle)")
    a = ap.parse_args()

    meta, chemin = {}, None
    if a.dossier:
        chemin = os.path.join(a.dossier.rstrip("/"), "meta.json")
        meta = json.load(open(chemin, encoding="utf-8"))
    vote = meta.get("vote", {})
    options = [o.upper() for o in (a.options or vote.get("options") or [])]
    if len(options) < 2:
        sys.exit("options de vote manquantes (meta.json → vote.options, ou --options A B)")
    lien = a.video or (meta.get("publication") or {}).get("lien")
    if not lien:
        sys.exit("lien de la vidéo publiée manquant (meta.json → publication.lien, ou --video)")
    aweme = id_video(lien)

    comms, annonce = commentaires(aweme, a.plafond)
    votes = compter(comms, options, {k.upper(): v for k, v in vote.get("synonymes", {}).items()})
    res = resultat(votes, options, (vote.get("si_egalite") or options[-1]).upper(), int(vote.get("minimum", 20)))
    res = {"compte_le": datetime.now().isoformat(timespec="minutes"), "video": aweme, "commentaires_lus": len(comms),
           "commentaires_annonces": annonce, **res}

    for c in comms[: a.montrer]:
        print("  ·", c["texte"][:100].replace("\n", " "))
    print(f"{len(comms)} commentaires lus (TikTok en annonce {annonce}, réponses comprises) · {res['total_votes']} votes")
    for o in options:
        print(f"  {o:<10} {votes[o]:>6}  {res['pourcentages'][o]:>3} %")
    print(f"→ {res['gagnant']} ({res['regle']}) · légende : « {res['phrase']} »")
    if chemin and not a.lecture:
        meta["vote_resultat"] = res
        json.dump(meta, open(chemin, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        print(f"écrit dans {chemin}")


if __name__ == "__main__":
    main()
