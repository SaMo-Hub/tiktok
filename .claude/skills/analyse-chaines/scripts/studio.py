#!/usr/bin/env python3
"""Rétention TikTok Studio : enregistre un relevé et montre où les gens décrochent, phrase par phrase.

Le relevé vient de TikTok Studio (lu dans Chrome, voir references/studio.md). On l'enregistre tel quel, daté,
dans suivi/studio.jsonl (une ligne par relevé, le dernier relevé d'une vidéo fait foi) :
  {"date", "video_id", "chaine", "episode", "vues", "temps_moyen_s", "duree_s", "vu_en_entier_pct",
   "nouveaux_abonnes", "spectateurs_abonnes_pct", "sources_pct": {"For You": %, "Personal Profile": %, "Search": %, …},
   "courbe_retention": [[seconde, % encore là], …], …}
  (le relevé Chrome peut donner "retention_pct_par_s": "100,80,69,…" : converti en courbe ; chaine et episode
   sont retrouvés par le lien de publication s'ils manquent)   (champs absents = non relevés ; on en ajoute si Studio en donne)

Usage (depuis la racine du dépôt) :
  python3 studio.py ajouter < releve.json            ajoute un relevé (un objet ou une liste d'objets)
  python3 studio.py decrochages chaines/<nom>/episodes/<dossier> [--n 5]
      rétention à 3 s, 10 s, mi-vidéo, fin, puis les n plus fortes pertes sur 2 s,
      avec la phrase dite à ce moment (transcription de suivi/analyse/<chaine>/asr/<dossier>.json)
"""
import json
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import courbes  # noqa: E402

R = courbes.R
F = R / "suivi" / "studio.jsonl"


def episode_de(video_id):
    """(chaine, episode) d'une vidéo, retrouvés par le lien de publication des meta.json."""
    for m in R.glob("chaines/*/episodes/*/meta.json"):
        try:
            lien = (json.load(m.open()).get("publication") or {}).get("lien") or ""
        except Exception:
            continue
        if f"/video/{video_id}" in lien:
            return m.parent.parent.parent.name, m.parent.name
    return None, None


def ajouter():
    data = json.load(sys.stdin)
    for r in data if isinstance(data, list) else [data]:
        if not r.get("video_id"):
            raise SystemExit("relevé sans video_id")
        r.setdefault("date", date.today().isoformat())
        # format compact du relevé Chrome : "100,80,69,…" = % encore là à 0 s, 1 s, 2 s…
        ret = r.pop("retention_pct_par_s", None)
        if ret and not r.get("courbe_retention"):
            vals = [float(x) for x in ret.split(",")] if isinstance(ret, str) else ret
            r["courbe_retention"] = [[i, v] for i, v in enumerate(vals)]
        if not r.get("episode"):
            r["chaine"], r["episode"] = episode_de(r["video_id"])
        with F.open("a") as f:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")
        print("ajouté :", r["video_id"], r.get("episode", ""))


def dernier(video_id=None, episode=None):
    if not F.exists():
        return None
    der = None
    for l in F.open():
        if l.strip():
            r = json.loads(l)
            if (video_id and r.get("video_id") == video_id) or (episode and r.get("episode") == episode):
                der = r
    return der


def a(courbe, t):
    """% encore là à la seconde t (interpolation linéaire)."""
    if not courbe:
        return None
    for (t0, p0), (t1, p1) in zip(courbe, courbe[1:]):
        if t0 <= t <= t1:
            return round(p0 + (p1 - p0) * (t - t0) / ((t1 - t0) or 1), 1)
    return courbe[-1][1] if t > courbe[-1][0] else courbe[0][1]


def phrase_a(segments, t):
    for s in segments:
        if s["start"] - 0.3 <= t <= s["end"] + 0.3:
            return s["text"].strip()
    return "(pas de voix)"


def decrochages(cible, n=5):
    ep_dir = (R / cible).resolve()
    chaine, ep = ep_dir.parent.parent.name, ep_dir.name
    r = dernier(episode=ep)
    if r is None:
        meta = json.load((ep_dir / "meta.json").open())
        lien = (meta.get("publication") or {}).get("lien", "")
        r = dernier(video_id=lien.split("/video/")[-1].split("?")[0])
    if not r or not r.get("courbe_retention"):
        raise SystemExit(f"pas de courbe de rétention pour {ep} dans suivi/studio.jsonl (la relever dans Studio)")
    c = sorted([float(t), float(p)] for t, p in r["courbe_retention"])
    duree = r.get("duree_s") or c[-1][0]
    asr = R / "suivi" / "analyse" / chaine / "asr" / f"{ep}.json"
    seg = json.load(asr.open()).get("segments", []) if asr.exists() else []
    print(f"{ep} (relevé Studio du {r['date']}) : temps moyen {r.get('temps_moyen_s', '-')} s sur {duree} s,"
          f" vue en entier {r.get('vu_en_entier_pct', '-')} %")
    print("  encore là : " + ", ".join(f"{lab} {a(c, t)} %" for lab, t in
                                        (("3 s", 3), ("10 s", 10), ("mi-vidéo", duree / 2), ("fin", duree - 1))))
    pertes = []
    t = 0.0
    while t + 2 <= duree - 3:          # les 3 dernières secondes (fin de la vidéo) ne comptent pas
        p0, p1 = a(c, t), a(c, t + 2)
        if p0 is not None and p1 is not None:
            pertes.append((round(p0 - p1, 1), t))
        t += 1
    pertes.sort(reverse=True)
    vus = []
    print(f"  plus fortes pertes (sur 2 s) :")
    for perte, t in pertes:
        if any(abs(t - x) < 3 for x in vus):
            continue
        vus.append(t)
        print(f"    {t:5.0f} s  -{perte:4.1f} pts   « {phrase_a(seg, t + 1)} »")
        if len(vus) >= n:
            break
    if not seg:
        print("  (transcription absente : lancer fiche.py --analyser sur l'épisode pour avoir les phrases)")


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "ajouter":
        ajouter()
    elif len(sys.argv) >= 3 and sys.argv[1] == "decrochages":
        decrochages(sys.argv[2], int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 5)
    else:
        print(__doc__)
