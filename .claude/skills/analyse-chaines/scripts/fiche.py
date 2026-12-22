#!/usr/bin/env python3
"""Fiches comparables, côte à côte : nos épisodes et des vidéos de veille, mêmes mesures pour tous.

Cibles (autant qu'on veut, mélangées) :
  chaines/<nom>/episodes/<dossier>     un de nos épisodes publiés (meta.json + render.mp4)
  docs/veille/<dossier>:<id>           une vidéo de veille déjà passée par analyse_videos.py

Pour chaque cible : contexte (compte, jour et heure, rappel ou auto, musique, série et partie, couverture),
chiffres (vues à J+1/J+3, ratios pour 1 000 vues, rapport à la médiane, via courbes.py), rétention Studio si
relevée (suivi/studio.jsonl), et mesures de la vidéo elle-même : durée, débit de voix, durée moyenne d'un plan,
première coupe, fin de la première phrase, texte de la première phrase et de la dernière, écart voix / fond,
silences, chocs sonores. Les mesures de nos vidéos sont calculées une fois avec les outils de veille
(docs/veille/outils/analyse_videos.py), dans suivi/analyse/<chaine>/ (même format que la veille).

Usage (depuis la racine du dépôt) :
  python3 fiche.py <cible> [<cible>…]            tableau côte à côte (une colonne par vidéo)
  options : --analyser (lance l'analyse des vidéos qui n'en ont pas encore ; Whisper, ~30 s par vidéo),
            --json
"""
import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import courbes  # noqa: E402

R = courbes.R
PY_ANALYSE = R / "outils" / "python" / ".venv-qwen-tts" / "bin" / "python"
OUTILS = R / "docs" / "veille" / "outils"


def mesures(dossier, vid):
    """Mesures d'une vidéo analysée (format de analyse_videos.py), ou None."""
    asr = Path(dossier) / "asr" / f"{vid}.json"
    if not asr.exists():
        return None
    a = json.load(asr.open())
    c = json.load((Path(dossier) / "coupes" / f"{vid}.json").open()) if (Path(dossier) / "coupes" / f"{vid}.json").exists() else []
    s = json.load((Path(dossier) / "son" / f"{vid}.json").open()) if (Path(dossier) / "son" / f"{vid}.json").exists() else {}
    dur = a["duree"]; mots = a.get("mots", []); seg = a.get("segments", [])
    prem = seg[0] if seg else {"end": None, "text": ""}
    # temps où la « règle » est posée : premier segment qui contient « dans ce(tte) monde/ville » ou « in this »
    regle = next((x["end"] for x in seg if any(k in x["text"].lower() for k in
                  ("dans cette ville", "dans ce monde", "in this world", "in this city", "in this town"))), None)
    return {
        "duree_s": round(dur, 1), "mots_par_s": round(len(mots) / dur, 2) if dur else None,
        "plan_moyen_s": round(dur / (len(c) + 1), 1), "coupes_par_min": round(60 * len(c) / dur, 1) if dur else None,
        "premiere_coupe_s": c[0] if c else None, "fin_1re_phrase_s": prem["end"], "regle_dite_a_s": regle,
        "voix_moins_fond_db": round(s["ecart_voix_fond_db"], 1) if "ecart_voix_fond_db" in s else None,
        "part_parole": round(s["parole_part"], 2) if "parole_part" in s else None, "silences": len(s.get("silences", [])), "chocs": len(s.get("chocs", [])),
        "1re_phrase": prem["text"].strip()[:110], "derniere_phrase": (seg[-1]["text"].strip()[:110] if seg else ""),
        "planche": str(Path(dossier) / "planches" / f"{vid}.jpg"),
    }


def analyser(dossier):
    subprocess.run([str(PY_ANALYSE), "-I", str(OUTILS / "analyse_videos.py"), str(dossier)],
                   check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def studio(video_id):
    """Dernier relevé Studio de la vidéo, résumé en quelques chiffres comparables."""
    import studio as st
    r = st.dernier(video_id=video_id) if video_id else None
    if not r:
        return {}
    src = r.get("sources_pct") or {}
    c = sorted([float(t), float(p)] for t, p in r.get("courbe_retention") or [])
    return {k: v for k, v in {
        "relevé": r.get("date"), "temps_moyen_s": r.get("temps_moyen_s"), "vu_entier_%": r.get("vu_en_entier_pct"),
        "là_à_2s_%": st.a(c, 2), "là_à_10s_%": st.a(c, 10), "là_mi-vidéo_%": st.a(c, (r.get("duree_s") or 0) / 2) if c else None,
        "pour_toi_%": src.get("For You"), "profil_%": src.get("Personal Profile"),
        "nouveaux_abonnés": r.get("nouveaux_abonnes"),
    }.items() if v is not None}


def fiche_episode(cible, faire_analyse):
    ep_dir = (R / cible).resolve()
    chaine = ep_dir.parent.parent.name
    ep = ep_dir.name
    meta = json.load((ep_dir / "meta.json").open())
    pub = meta.get("publication") or {}
    lien = pub.get("lien") or ""
    vid = lien.split("/video/")[-1].split("?")[0] if "/video/" in lien else None
    # chiffres à âge égal
    a = argparse.Namespace(chaine=None, compte=None, episodes={ep}, depuis=None, n=1)
    v = (courbes.videos(a) or [{}])[0]
    # mesures de la vidéo
    dossier = R / "suivi" / "analyse" / chaine
    m = mesures(dossier, ep)
    if m is None and faire_analyse and (ep_dir / "render.mp4").exists():
        (dossier / "videos").mkdir(parents=True, exist_ok=True)
        lien_mp4 = dossier / "videos" / f"{ep}.mp4"
        if not lien_mp4.exists():
            os.symlink(ep_dir / "render.mp4", lien_mp4)
        analyser(dossier)
        m = mesures(dossier, ep)
    texte = meta.get("texte_tiktok") or meta.get("legende") or ""
    return {
        "nom": ep, "type": "nous", "compte": v.get("compte"), "publiée": v.get("jour_heure"),
        "mode": ("rappel (son TikTok à la main)" if v.get("rappel") else "auto") + (" + musique" if meta.get("musique") else ""),
        "série": meta.get("serie"), "titre": meta.get("titre"),
        "couverture_s": (meta.get("couverture") or {}).get("image_s"),
        "texte_couverture": (meta.get("couverture") or {}).get("texte_a_ajouter_dans_l_appli"),
        "légende": texte.split("\n")[0][:110],
        "vues": v.get("vues"), "J+1": v.get("J+1"), "J+3": v.get("J+3"), "×médiane": v.get("x_mediane"),
        "like‰": v.get("likes_pm"), "partage‰": v.get("partages_pm"), "enreg‰": v.get("enreg_pm"), "comm‰": v.get("comm_pm"),
        **{f"studio:{k}": x for k, x in studio(vid).items()},
        **(m or {"mesures": "pas encore analysée (--analyser)"}),
    }


def fiche_veille(cible):
    dossier, vid = cible.rsplit(":", 1)
    d = (R / dossier).resolve()
    m = mesures(d, vid) or {"mesures": "pas d'analyse (lancer analyse_videos.py sur ce dossier)"}
    out = {"nom": vid, "type": "veille", "compte": None}
    # chiffres publics éventuels : un .json de fetch_videos.py dans le dossier ou à côté
    for j in list(d.glob("*.json")) + list(d.parent.glob(f"{d.name}*.json")):
        try:
            data = json.load(j.open())
        except Exception:
            continue
        items = data if isinstance(data, list) else data.get("videos", []) if isinstance(data, dict) else []
        for it in items:
            if isinstance(it, dict) and str(it.get("id")) == vid:
                out.update({"compte": it.get("compte") or it.get("auteur"), "vues": it.get("vues"),
                            "like‰": round(1000 * it["likes"] / it["vues"], 1) if it.get("vues") and it.get("likes") else None,
                            "partage‰": round(1000 * it.get("partages", 0) / it["vues"], 1) if it.get("vues") else None,
                            "enreg‰": round(1000 * it.get("enregistrements", 0) / it["vues"], 1) if it.get("vues") else None,
                            "légende": (it.get("texte") or "")[:110]})
    out.update(m)
    return out


ORDRE = ["type", "compte", "publiée", "mode", "série", "couverture_s", "texte_couverture", "légende",
         "vues", "J+1", "J+3", "×médiane", "like‰", "partage‰", "enreg‰", "comm‰"]
MESURES = ["duree_s", "fin_1re_phrase_s", "regle_dite_a_s", "premiere_coupe_s", "plan_moyen_s", "coupes_par_min",
           "mots_par_s", "voix_moins_fond_db", "part_parole", "silences", "chocs", "1re_phrase", "derniere_phrase",
           "planche", "mesures"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("cibles", nargs="+")
    ap.add_argument("--analyser", action="store_true")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    fiches = [fiche_veille(c) if ":" in c else fiche_episode(c, a.analyser) for c in a.cibles]
    if a.json:
        print(json.dumps(fiches, ensure_ascii=False, indent=1)); return
    st_cles = []
    for f in fiches:
        st_cles += [k for k in f if k.startswith("studio:") and k not in st_cles]
    cles = ORDRE + st_cles + MESURES
    largeur = 34
    print(" " * 24 + "".join(f["nom"][:largeur - 2].ljust(largeur) for f in fiches))
    for k in cles:
        vals = [f.get(k) for f in fiches]
        if all(v is None for v in vals):
            continue
        if k in ("1re_phrase", "derniere_phrase", "légende", "planche", "texte_couverture", "mesures"):
            print(f"{k}:")
            for f, v in zip(fiches, vals):
                if v is not None:
                    print(f"   {f['nom'][:28]:28} {v}")
        else:
            print(f"{k:24}" + "".join(str("-" if v is None else v)[:largeur - 2].ljust(largeur) for v in vals))


if __name__ == "__main__":
    main()
