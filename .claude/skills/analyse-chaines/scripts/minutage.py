#!/usr/bin/env python3
"""Minutage narratif d'un épisode à partir des timings de la voix.

Donne, phrase par phrase, l'instant où elle commence et sa durée, puis les contrôles
de la grille : durée totale, fin de la 1re phrase (accroche), débit, plus long
silence, plus long passage sans phrase courte (« tunnel »), dernière phrase.

Usage : python3 minutage.py <dossier d'épisode> [--tunnel 12]

Formats lus (dans cet ordre) :
- lines.json : [{"text", "start", "end"}, ...]
- words.json ou timing.json : liste de mots [{"text", "start", "end"}] ou [{"w", "t0", "t1"}],
  ou objet {"words": [...], "duration"}
Sinon : durée de voice.mp3 via ffprobe seulement.
"""
import argparse
import json
import os
import re
import subprocess
import sys

FIN = re.compile(r"[.!?…]+[\s\u202f\u00a0]*[»\"')]*$")  # espace fine possible avant le guillemet fermant


def nettoie(t):
    return re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", t).strip()


def phrases_depuis_mots(mots):
    # mots sans ponctuation (certains alignements la retirent) : couper aux changements
    # de bloc (beat/scène) ou aux pauses de plus de 0,3 s
    ponctue = any(FIN.search(m["text"].strip()) for m in mots)
    out, cour = [], []
    for i, m in enumerate(mots):
        cour.append(m)
        suiv = mots[i + 1] if i + 1 < len(mots) else None
        if ponctue:
            coupe = bool(FIN.search(m["text"].strip()))
        else:
            coupe = suiv is not None and (suiv.get("bloc") != m.get("bloc") or suiv["start"] - m["end"] > 0.3)
        if coupe:
            out.append(cour)
            cour = []
    if cour:
        out.append(cour)
    return [{"text": " ".join(w["text"] for w in p), "start": p[0]["start"], "end": p[-1]["end"],
             "mots": len(p), "approx": not ponctue} for p in out]


def charger(dossier):
    lj = os.path.join(dossier, "lines.json")
    duree = None
    mots = None
    for nom in ("words.json", "timing.json"):
        wj = os.path.join(dossier, nom)
        if mots or not os.path.exists(wj):
            continue
        d = json.load(open(wj, encoding="utf-8"))
        if isinstance(d, dict):
            duree, mots = d.get("duration"), d.get("words")
        else:
            mots = d
    if mots:
        # deux schémas : {text, start, end} ou {w, t0, t1}
        mots = [{"text": m.get("text", m.get("w", "")), "start": m.get("start", m.get("t0", 0)),
                 "end": m.get("end", m.get("t1", 0)), "bloc": m.get("beat", m.get("scene"))} for m in mots]
        # découpe en phrases sur la ponctuation : plus fin que lines.json (une ligne peut contenir 2 phrases)
        phrases = phrases_depuis_mots(mots)
        return phrases, duree or phrases[-1]["end"], sum(p["mots"] for p in phrases)
    if os.path.exists(lj):
        lignes = json.load(open(lj, encoding="utf-8"))
        phrases = [{"text": nettoie(l["text"]), "start": l["start"], "end": l["end"],
                    "mots": len(nettoie(l["text"]).split())} for l in lignes]
        return phrases, phrases[-1]["end"], sum(p["mots"] for p in phrases)
    return None, None, None


def duree_mp3(dossier):
    f = os.path.join(dossier, "voice.mp3")
    if not os.path.exists(f):
        return None
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return None


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("dossier")
    p.add_argument("--tunnel", type=float, default=12.0, help="alerte si aucune phrase courte (≤ 6 mots) pendant N s")
    a = p.parse_args()

    phrases, duree, nmots = charger(a.dossier)
    mp3 = duree_mp3(a.dossier)
    if not phrases:
        print(f"Aucun timing lisible (lines.json / words.json). Durée de voice.mp3 : {mp3 or '?'} s")
        sys.exit(0)
    duree = mp3 or duree

    print(f"{'Début':>6}  {'Durée':>5}  Mots  Phrase")
    for ph in phrases:
        print(f"{ph['start']:6.1f}  {ph['end'] - ph['start']:5.1f}  {ph['mots']:4d}  {ph['text'][:110]}")

    print("\nContrôles")
    if phrases[0].get("approx"):
        print("(timings sans ponctuation : phrases reconstituées par blocs et pauses ; longueurs et tunnel indicatifs,"
              " relire le script pour les confirmer)")
    p1 = phrases[0]
    print(f"- Durée de la voix : {duree:.1f} s")
    print(f"- 1re phrase : commence à {p1['start']:.2f} s, finit à {p1['end']:.2f} s ({p1['mots']} mots)"
          + ("  ← ACCROCHE LONGUE (> 3 s)" if p1["end"] > 3 else ""))
    if p1["start"] > 0.3:
        print(f"  ← {p1['start']:.2f} s de silence avant le premier mot")
    debit = nmots / max(0.1, phrases[-1]["end"] - p1["start"])
    print(f"- Débit moyen : {debit:.1f} mots/s ({debit * 60:.0f} mots/min)")
    trous = [(phrases[i + 1]["start"] - phrases[i]["end"], phrases[i]["end"]) for i in range(len(phrases) - 1)]
    if trous:
        g, t = max(trous)
        print(f"- Plus long silence entre deux phrases : {g:.2f} s (à {t:.1f} s)" + ("  ← CREUX" if g > 0.8 else ""))
    longue = max(phrases, key=lambda x: x["end"] - x["start"])
    print(f"- Phrase la plus longue : {longue['end'] - longue['start']:.1f} s à {longue['start']:.1f} s"
          + ("  ← à couper (> 5 s)" if longue["end"] - longue["start"] > 5 else ""))
    # tunnel : longue suite de phrases longues sans respiration courte (souvent un passage d'explication)
    debut_tunnel = phrases[0]["start"]
    pire = (0, 0)
    for ph in phrases:
        if ph["mots"] <= 6:
            debut_tunnel = ph["end"]
        else:
            pire = max(pire, (ph["end"] - debut_tunnel, debut_tunnel))
    if pire[0] >= a.tunnel:
        print(f"- Tunnel : {pire[0]:.0f} s de phrases longues à partir de {pire[1]:.1f} s  ← relance ou phrase choc à insérer")
    print(f"- Dernière phrase (à {phrases[-1]['start']:.1f} s) : « {phrases[-1]['text'][:120]} »")
    print(f"- Première phrase : « {p1['text'][:120]} »")


if __name__ == "__main__":
    main()
