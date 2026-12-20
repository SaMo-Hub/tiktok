"""Voix de la chaîne avec Qwen3-TTS Base (Apache 2.0) : reprend la voix de référence de Max
(`assets/voix/max-reference.wav` + son texte exact), créée le 06/11/2026 par VoiceDesign (« pote énergique »).

Le texte est lu paragraphe par paragraphe (paragraphes séparés par une ligne vide). Chaque paragraphe est
enregistré dès qu'il est prêt dans `<sortie>-parties/NNN.wav` : relancer la commande reprend là où elle
s'est arrêtée. À la fin, les parties sont assemblées (court silence entre deux) dans le WAV de sortie,
avec un JSON des paragraphes (début, fin, texte).

Garde-fous (07/11/2026 : un premier passage sur 36 paragraphes a saturé la mémoire et le swap du Mac) :
- un paragraphe à la fois, mémoire du GPU vidée après chacun ;
- longueur générée bornée selon la longueur du texte (par défaut le modèle peut produire ~170 s par appel) ;
- une prise anormalement longue ou courte est refaite (jusqu'à 3 essais), sinon signalée.

Usage (depuis le dossier de la chaîne) :
  ../../outils/python/.venv-qwen-tts/bin/python -u pipeline/voix/qwen_voix.py --texte <texte.txt> --sortie <voix.wav>
"""
import argparse
import gc
import json
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

ICI = Path(__file__).resolve().parents[2]
# 14/12/2026 : voix de Sacha partout (voix/sacha/ à la racine) ; l'ancienne voix reste dans assets/voix/max-reference.*
REF_WAV = ICI.parents[1] / "voix/sacha/reference.wav"
REF_TXT = ICI.parents[1] / "voix/sacha/reference.txt"
MODELE = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
PAUSE = 0.35  # silence entre deux paragraphes (s)
CARS_PAR_S = 21  # débit de la voix de Sacha (~4 mots/s) ; Max : 14.5
JETONS_PAR_S = 12  # le modèle produit 12 trames audio par seconde


def attendu(texte: str) -> float:
    return len(texte) / CARS_PAR_S


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--texte", required=True)
    ap.add_argument("--sortie", required=True)
    ap.add_argument("--paragraphes", type=int, default=0)
    a = ap.parse_args()

    paras = [p.strip() for p in Path(a.texte).read_text(encoding="utf-8").split("\n\n") if p.strip()]
    if a.paragraphes:
        paras = paras[: a.paragraphes]
    sortie = Path(a.sortie)
    parties = sortie.with_name(sortie.stem + "-parties")
    parties.mkdir(parents=True, exist_ok=True)

    a_faire = [i for i in range(len(paras)) if not (parties / f"{i:03d}.wav").exists()]
    if a_faire:
        device = "mps" if torch.backends.mps.is_available() else "cpu"
        t0 = time.time()
        model = Qwen3TTSModel.from_pretrained(MODELE, device_map=device, dtype=torch.float16)
        invite = model.create_voice_clone_prompt(ref_audio=str(REF_WAV), ref_text=REF_TXT.read_text(encoding="utf-8").strip())
        print(f"modèle chargé sur {device} en {time.time() - t0:.0f} s ; {len(a_faire)}/{len(paras)} paragraphes à faire", flush=True)

        t = time.time()
        for i in a_faire:
            p = paras[i]
            prevu = attendu(p)
            plafond = int((prevu * 1.8 + 4) * JETONS_PAR_S)
            meilleur = None
            for essai in range(3):
                wavs, sr = model.generate_voice_clone(text=p, language="French", voice_clone_prompt=invite, max_new_tokens=plafond)
                w = np.asarray(wavs[0], dtype=np.float32)
                duree = len(w) / sr
                ok = 0.55 * prevu <= duree <= 1.6 * prevu + 2
                if meilleur is None or abs(duree - prevu) < abs(len(meilleur) / sr - prevu):
                    meilleur = w
                if device == "mps":
                    torch.mps.empty_cache()
                gc.collect()
                if ok:
                    break
                print(f"  ¶{i + 1} : {duree:.1f} s pour ~{prevu:.1f} s attendues, essai {essai + 2}", flush=True)
            sf.write(parties / f"{i:03d}.wav", meilleur, sr)
            print(f"  ¶{i + 1}/{len(paras)} : {len(meilleur) / sr:.1f} s (attendu ~{prevu:.1f} s) — {time.time() - t:.0f} s écoulées", flush=True)

    # assemblage
    morceaux, segments, pos, sr = [], [], 0.0, None
    for i, p in enumerate(paras):
        w, sr = sf.read(parties / f"{i:03d}.wav", dtype="float32")
        segments.append({"debut": round(pos, 3), "fin": round(pos + len(w) / sr, 3), "texte": p})
        morceaux += [w, np.zeros(int(sr * PAUSE), dtype=np.float32)]
        pos += len(w) / sr + PAUSE
    audio = np.concatenate(morceaux)
    sf.write(sortie, audio, sr)
    sortie.with_suffix(".json").write_text(json.dumps(segments, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{sortie.name} : {len(audio) / sr:.1f} s d'audio", flush=True)


if __name__ == "__main__":
    main()
