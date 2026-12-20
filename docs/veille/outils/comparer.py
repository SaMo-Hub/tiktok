"""Tableau comparatif de dossiers d'analyse (sortie de analyse_videos.py) : rythme de voix, coupes, accroche, fond sonore.
Usage : python3 comparer.py <dossier> [<dossier>…]   → une ligne par vidéo, puis la médiane par dossier."""
import glob, json, os, statistics as st, sys


def ligne(d, i):
    a = json.load(open(f"{d}/asr/{i}.json"))
    c = json.load(open(f"{d}/coupes/{i}.json")) if os.path.exists(f"{d}/coupes/{i}.json") else []
    s = json.load(open(f"{d}/son/{i}.json")) if os.path.exists(f"{d}/son/{i}.json") else {}
    dur = a["duree"]; mots = a.get("mots", []); seg = a.get("segments", [])
    plans = len(c) + 1
    prem = seg[0] if seg else {"end": 0, "text": ""}
    return {
        "id": i, "duree": round(dur), "mots_s": round(len(mots) / dur, 2) if dur else 0,
        "plan_moy_s": round(dur / plans, 1), "coupe_1ere_s": c[0] if c else None,
        "accroche_s": round(prem["end"], 1), "accroche": prem["text"][:90],
        "fin": (seg[-1]["text"][:90] if seg else ""), "voix_fond_db": round(s.get("ecart_voix_fond_db", 0), 1),
        "parole": round(s.get("parole_part", 0), 2), "chocs": len(s.get("chocs", [])), "silences": len(s.get("silences", [])),
    }


for d in sys.argv[1:]:
    L = [ligne(d, os.path.basename(f)[:-5]) for f in sorted(glob.glob(f"{d}/asr/*.json"))]
    print(f"\n## {d}")
    for r in L:
        print(" | ".join(str(r[k]) for k in ("id", "duree", "mots_s", "plan_moy_s", "coupe_1ere_s", "accroche_s", "voix_fond_db", "parole", "chocs", "silences")))
        print("   accroche :", r["accroche"]); print("   fin      :", r["fin"])
    for k in ("duree", "mots_s", "plan_moy_s", "accroche_s", "voix_fond_db", "parole", "chocs", "silences"):
        v = [r[k] for r in L if r[k] is not None]
        print(f"   médiane {k} = {st.median(v) if v else '-'}")
