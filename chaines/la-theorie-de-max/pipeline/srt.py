"""Sous-titres SRT de la vidéo longue (à téléverser sur YouTube), depuis le texte exact et les bornes mot à mot.

Usage : python3 pipeline/srt.py episodes/<dossier>
Lit voix-brute.json (texte des paragraphes, avec ponctuation) et mots.json (bornes), écrit sous-titres.srt :
une ligne de 42 caractères au plus, deux lignes par sous-titre, coupée de préférence en fin de phrase.
"""
import json
import re
import sys
from pathlib import Path


def hms(s):
    ms = int(round(s * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main():
    ep = Path(sys.argv[1])
    paras = json.loads((ep / "voix-brute.json").read_text(encoding="utf-8"))
    mots = json.loads((ep / "mots.json").read_text(encoding="utf-8"))
    blocs, k = [], 0
    for n, p in enumerate(paras):
        jetons = []
        for j in p["texte"].split():
            if re.search(r"\w", j) or not jetons:
                jetons.append(j)
            else:
                jetons[-1] += "\u00a0" + j  # ponctuation isolée (« : », « ? ») rattachée au mot d'avant
        bornes = [m for m in mots if m["p"] == n]
        assert len(jetons) == len(bornes), (n, len(jetons), len(bornes))
        cur = []
        for j, b in zip(jetons, bornes):
            cur.append((j, b))
            texte = " ".join(x[0] for x in cur)
            fin_phrase = re.search(r"[.!?…»]$", j)
            if len(texte) > 70 or (fin_phrase and len(texte) > 30):
                blocs.append(cur)
                cur = []
        if cur:
            blocs.append(cur)
    out = []
    for i, b in enumerate(blocs, 1):
        texte = " ".join(x[0] for x in b)
        if len(texte) > 42:
            mots_b = texte.split()
            coupe = min(range(1, len(mots_b)), key=lambda c: abs(len(" ".join(mots_b[:c])) - len(texte) / 2))
            texte = " ".join(mots_b[:coupe]) + "\n" + " ".join(mots_b[coupe:])
        out.append(f"{i}\n{hms(b[0][1]['start'])} --> {hms(b[-1][1]['end'] + 0.15)}\n{texte}\n")
    (ep / "sous-titres.srt").write_text("\n".join(out), encoding="utf-8")
    print(f"sous-titres.srt : {len(blocs)} sous-titres")


if __name__ == "__main__":
    main()
