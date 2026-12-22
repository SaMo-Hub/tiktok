#!/usr/bin/env python3
"""Courbes de vues et d'abonnés, à âge égal, lues dans les relevés de suivi/ (aucune connexion).

Une vidéo de 4 jours et une vidéo de 2 jours ne se comparent pas sur leur total : ce script donne les vues
à J+1, J+2, J+3 et J+7 après la publication, la vitesse des derniers jours, les ratios d'engagement
(pour 1 000 vues) et le rapport à la médiane du compte, avec une petite courbe en caractères.

Usage (depuis la racine du dépôt ou n'importe où dedans) :
  courbes.py                         comptes (abonnés, rythme) + 15 dernières vidéos de chaque compte
  courbes.py --chaine ville-absurde  vidéos d'une chaîne
  courbes.py --compte flagrantdelire vidéos d'un compte
  courbes.py --episodes 2026-12-17-mur-eau-p1,2026-12-20-boule-neige
  courbes.py --comptes               comptes seulement
  options : --depuis AAAA-MM-JJ, --n 30 (nombre de vidéos), --json
Compatible Python 3.9, bibliothèque standard seulement.
"""
import argparse
import json
import statistics
from collections import defaultdict
from datetime import date, datetime, timedelta
from pathlib import Path

try:
    from zoneinfo import ZoneInfo
    PARIS = ZoneInfo("Europe/Paris")
except Exception:  # pragma: no cover
    PARIS = None


def racine():
    p = Path(__file__).resolve()
    for q in [Path.cwd(), *Path.cwd().parents, *p.parents]:
        if (q / "suivi" / "videos.jsonl").exists():
            return q
    raise SystemExit("suivi/videos.jsonl introuvable : lancer depuis le dépôt Tiktok")


R = racine()
BARRES = "▁▂▃▄▅▆▇█"
JOURS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"]


def spark(vals):
    vals = [v for v in vals if v is not None]
    if not vals:
        return ""
    lo, hi = min(vals), max(vals)
    if hi == lo:
        return BARRES[0] * len(vals)
    return "".join(BARRES[int((v - lo) / (hi - lo) * 7)] for v in vals)


def d(s):
    return date.fromisoformat(s[:10])


def lire_jsonl(f):
    if not f.exists():
        return []
    return [json.loads(l) for l in f.open() if l.strip()]


def heure_publication(chaine, episode):
    """Jour et heure (Paris) de la publication, lus dans meta.json."""
    m = R / "chaines" / chaine / "episodes" / episode / "meta.json"
    if not m.exists():
        return None, {}
    meta = json.load(m.open())
    pub = meta.get("publication") or {}
    t = pub.get("publiee_le") or pub.get("prevue")
    if not t:
        return None, meta
    try:
        dt = datetime.fromisoformat(t.replace("Z", "+00:00"))
        if PARIS:
            dt = dt.astimezone(PARIS)
        return dt, meta
    except ValueError:
        return None, meta


_CONF = None


def rappel(chaine, meta):
    """Publiée en brouillon-rappel (son TikTok ajouté à la main) ? meta.json, sinon config de la chaîne."""
    global _CONF
    if "rappel" in meta:
        return bool(meta["rappel"])
    if (meta.get("publication") or {}).get("notification"):
        return True
    if _CONF is None:
        c = R / "outils" / "publication" / "config.json"
        _CONF = json.load(c.open()).get("chaines", {}) if c.exists() else {}
    return bool((_CONF.get(chaine) or {}).get("rappel"))


def releve_a(points, cible, tol=1):
    """Relevé le plus proche de la date cible (± tol jours), sinon None."""
    best = None
    for p in points:
        e = abs((d(p["date"]) - cible).days)
        if e <= tol and (best is None or e < best[0]):
            best = (e, p)
    return best[1] if best else None


def videos(args):
    lignes = lire_jsonl(R / "suivi" / "videos.jsonl")
    par = defaultdict(list)
    for r in lignes:
        if r.get("vues") is not None:      # None = vidéo supprimée ou privée ce jour-là
            par[r["episode"]].append(r)
    out = []
    for ep, pts in par.items():
        pts.sort(key=lambda r: r["date"])
        der = pts[-1]
        if args.chaine and der["chaine"] != args.chaine:
            continue
        if args.compte and der["pseudo"] != args.compte:
            continue
        if args.episodes and ep not in args.episodes:
            continue
        if args.depuis and der["publiee"] < args.depuis:
            continue
        pub = d(der["publiee"])
        dt, meta = heure_publication(der["chaine"], ep)
        j = {}
        for n in (1, 2, 3, 7):
            p = releve_a(pts, pub + timedelta(days=n))
            j[f"J+{n}"] = p["vues"] if p else None
        age = (d(der["date"]) - pub).days
        # vitesse récente : vues par jour entre les deux derniers relevés
        vit = None
        if len(pts) >= 2:
            a, b = pts[-2], pts[-1]
            nj = max(1, (d(b["date"]) - d(a["date"])).days)
            vit = round((b["vues"] - a["vues"]) / nj)
        v = der["vues"] or 0
        pm = lambda k: round(1000 * (der.get(k) or 0) / v, 1) if v else None
        out.append({
            "episode": ep, "chaine": der["chaine"], "compte": der["pseudo"], "publiee": der["publiee"],
            "jour_heure": f"{JOURS[dt.weekday()]} {dt.day:02d}/{dt.month:02d} {dt:%H:%M}" if dt else None,
            "rappel": rappel(der["chaine"], meta),
            "age_j": age, **j, "vues": v, "vues_par_jour_recent": vit,
            "likes_pm": pm("likes"), "comm_pm": pm("commentaires"), "partages_pm": pm("partages"),
            "enreg_pm": pm("enregistrements"), "dernier_releve": der["date"],
            "courbe": spark([p["vues"] for p in pts]), "titre": meta.get("titre"),
        })
    # rapport à la médiane du compte : vidéos publiées sur ce compte dans les 30 derniers jours
    # (toutes les vidéos du compte, pas seulement le filtre ; repli sur tout l'historique)
    med, med_tout = defaultdict(list), defaultdict(list)
    limite = (date.today() - timedelta(days=30)).isoformat()
    for ep, pts in par.items():
        der = max(pts, key=lambda r: r["date"])
        med_tout[der["pseudo"]].append(der["vues"])
        if der["publiee"] >= limite:
            med[der["pseudo"]].append(der["vues"])
    for k, v in med_tout.items():
        if len(med[k]) < 5:
            med[k] = v
    for o in out:
        m = statistics.median(med[o["compte"]]) if med[o["compte"]] else 0
        o["x_mediane"] = round(o["vues"] / m, 1) if m else None
    out.sort(key=lambda o: o["publiee"], reverse=True)
    if not args.episodes:
        if args.chaine or args.compte:
            out = out[: args.n]
        else:  # n dernières par compte
            garde, cpt = [], defaultdict(int)
            for o in out:
                if cpt[o["compte"]] < 15:
                    garde.append(o); cpt[o["compte"]] += 1
            out = garde
    return out


def comptes():
    lignes = lire_jsonl(R / "suivi" / "comptes.jsonl")
    par = defaultdict(list)
    for r in lignes:
        par[r["pseudo"]].append(r)
    res = []
    for ps, pts in par.items():
        pts.sort(key=lambda r: r["date"])
        der = pts[-1]
        def gain(n):
            ref = [p for p in pts if d(p["date"]) <= d(der["date"]) - timedelta(days=n)]
            if not ref:
                return None
            a = ref[-1]
            nj = (d(der["date"]) - d(a["date"])).days or 1
            return round((der["abonnes"] - a["abonnes"]) / nj, 1)
        res.append({"compte": ps, "abonnes": der["abonnes"], "date": der["date"], "par_jour_7j": gain(7),
                    "par_jour_30j": gain(30), "courbe": spark([p["abonnes"] for p in pts[-30:]])})
    resume = R / "suivi" / "resume.json"
    if resume.exists():
        rs = {c["pseudo"]: c for c in json.load(resume.open()).get("comptes", [])}
        for r in res:
            c = rs.get(r["compte"], {})
            r["vues_30j"] = c.get("vues_30j")
            r["abo_pour_1000_vues"] = c.get("abonnes_pour_1000_vues_30j")
            r["10k_le"] = c.get("objectif_abonnes_le_rythme_7j")
    return sorted(res, key=lambda r: -r["abonnes"])


def f(v, w=7):
    return ("-" if v is None else str(v)).rjust(w)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--chaine"); ap.add_argument("--compte"); ap.add_argument("--episodes")
    ap.add_argument("--depuis"); ap.add_argument("--n", type=int, default=30)
    ap.add_argument("--comptes", action="store_true"); ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    a.episodes = set(a.episodes.split(",")) if a.episodes else None
    data = {}
    if not (a.chaine or a.episodes or a.compte):
        data["comptes"] = comptes()
    if not a.comptes:
        data["videos"] = videos(a)
    if a.json:
        print(json.dumps(data, ensure_ascii=False, indent=1)); return
    if "comptes" in data:
        print("## Comptes (abonnés)")
        print(f"{'compte':20}{'abonnés':>9}{'/j 7j':>8}{'/j 30j':>8}{'vues 30j':>10}{'abo/1k':>8}  10 k le      courbe 30 j")
        for c in data["comptes"]:
            print(f"{c['compte']:20}{f(c['abonnes'],9)}{f(c['par_jour_7j'],8)}{f(c['par_jour_30j'],8)}"
                  f"{f(c.get('vues_30j'),10)}{f(c.get('abo_pour_1000_vues'),8)}  {str(c.get('10k_le') or '-'):12} {c['courbe']}")
        print(f"(dernier relevé : {max(c['date'] for c in data['comptes'])})\n")
    if "videos" in data:
        print("## Vidéos (vues à âge égal ; ‰ = pour 1 000 vues ; ×méd = vues / médiane du compte)")
        print(f"{'épisode':34}{'publiée':>19}{'J+1':>8}{'J+3':>8}{'J+7':>8}{'vues':>9}{'/j réc.':>8}"
              f"{'×méd':>7}{'like‰':>7}{'part‰':>7}{'enr‰':>6}{'com‰':>6}  courbe")
        for v in data["videos"]:
            pub = (v["jour_heure"] or v["publiee"][5:]) + ("*" if v["rappel"] else "")
            print(f"{v['episode'][:34]:34}{pub:>19}{f(v['J+1'],8)}{f(v['J+3'],8)}{f(v['J+7'],8)}{f(v['vues'],9)}"
                  f"{f(v['vues_par_jour_recent'],8)}{f(v['x_mediane'],7)}{f(v['likes_pm'],7)}{f(v['partages_pm'],7)}"
                  f"{f(v['enreg_pm'],6)}{f(v['comm_pm'],6)}  {v['courbe']}")
        print("(* = publiée en brouillon-rappel, son ajouté à la main dans TikTok ; '-' = pas de relevé ce jour-là :"
              " les relevés ne sont quotidiens que depuis le 18/12/2026)")


if __name__ == "__main__":
    main()
