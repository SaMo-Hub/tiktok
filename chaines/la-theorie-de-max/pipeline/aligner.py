"""Bornes mot à mot de la voix d'un épisode long (aligneur MMS, texte connu).

Usage (venv outils/python/.venv-align) :
    python pipeline/aligner.py episodes/<dossier>
Lit `voix-brute.json` (paragraphes : debut, fin, texte) et `voix-brute-parties/NNN.wav`, aligne chaque
paragraphe sur son texte et écrit `mots.json` = [{"p": n° de paragraphe, "text", "start", "end"}] en
secondes sur la piste complète. Un mot sans lettre (« 19/20 ») reçoit des bornes interpolées.
"""
import json
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RACINE / "outils/voix"))
import torch  # noqa: E402
from alignement import MMS_FA, SR, lire, mots, romaniser  # noqa: E402


def main():
    ep = Path(sys.argv[1])
    paras = json.loads((ep / "voix-brute.json").read_text(encoding="utf-8"))
    model = MMS_FA.get_model(with_star=False)
    aligneur = MMS_FA.get_aligner()
    tok = MMS_FA.get_tokenizer()
    sortie = []
    for n, p in enumerate(paras):
        onde = lire(ep / "voix-brute-parties" / f"{n:03d}.wav", SR)
        duree = onde.size(1) / SR
        liste = mots(p["texte"])
        rom = [romaniser(m) for m in liste]
        ok = [i for i, r in enumerate(rom) if r]
        bornes = [None] * len(liste)
        with torch.inference_mode():
            emission, _ = model(onde)
        spans = aligneur(emission[0], tok([rom[i] for i in ok]))
        ratio = onde.size(1) / emission.size(1) / SR
        for i, sp in zip(ok, spans):
            bornes[i] = (sp[0].start * ratio, sp[-1].end * ratio)
        for i in range(len(liste)):
            if bornes[i] is None:
                av = next((bornes[j][1] for j in range(i - 1, -1, -1) if bornes[j]), 0.0)
                ap = next((bornes[j][0] for j in range(i + 1, len(liste)) if bornes[j]), duree)
                bornes[i] = (av, max(av, ap))
        for m, (s, e) in zip(liste, bornes):
            sortie.append({"p": n, "text": m, "start": round(p["debut"] + s, 3), "end": round(p["debut"] + e, 3)})
        print(f"¶{n} : {len(liste)} mots, {duree:.1f} s", flush=True)
    (ep / "mots.json").write_text(json.dumps(sortie, ensure_ascii=False), encoding="utf-8")
    print(f"mots.json : {len(sortie)} mots")


if __name__ == "__main__":
    main()
