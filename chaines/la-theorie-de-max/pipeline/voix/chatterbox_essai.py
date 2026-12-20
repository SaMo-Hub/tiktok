"""Essai de voix Chatterbox Multilingual (MIT, Resemble AI ; filigrane audio inaudible « Perth » ajouté par le modèle).

Reprend une voix à partir d'un court échantillon (ici une voix créée par Qwen3-TTS, donc aucune voix réelle)
et lit le texte en français, par blocs de ≤ 250 caractères (le modèle décroche sur les longs passages).

Usage :
  ../../../outils/python/.venv-chatterbox/bin/python pipeline/voix/chatterbox_essai.py \
      --texte episodes/<dossier>/essais-voix/texte.txt --reference <echantillon.wav> --sortie <fichier.wav> \
      [--paragraphes 1] [--exageration 0.5] [--cfg 0.5]
"""
import argparse
import re
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS


def blocs(texte: str, maxi=250):
    phrases = re.split(r"(?<=[.!?…»])\s+", texte)
    cur = ""
    for p in phrases:
        if cur and len(cur) + len(p) + 1 > maxi:
            yield cur
            cur = p
        else:
            cur = f"{cur} {p}".strip()
    if cur:
        yield cur


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--texte", required=True)
    ap.add_argument("--reference", required=True)
    ap.add_argument("--sortie", required=True)
    ap.add_argument("--paragraphes", type=int, default=0)
    ap.add_argument("--exageration", type=float, default=0.5)
    ap.add_argument("--cfg", type=float, default=0.5)
    a = ap.parse_args()

    paras = [p.strip() for p in Path(a.texte).read_text(encoding="utf-8").split("\n\n") if p.strip()]
    if a.paragraphes:
        paras = paras[: a.paragraphes]

    device = "mps" if torch.backends.mps.is_available() else "cpu"
    t0 = time.time()
    model = ChatterboxMultilingualTTS.from_pretrained(device=device)
    print(f"modèle chargé sur {device} en {time.time() - t0:.0f} s", flush=True)

    t = time.time()
    morceaux = []
    for p in paras:
        for b in blocs(p):
            wav = model.generate(b, language_id="fr", audio_prompt_path=a.reference, exaggeration=a.exageration, cfg_weight=a.cfg)
            morceaux.append(wav.squeeze(0).cpu().numpy().astype(np.float32))
            morceaux.append(np.zeros(int(model.sr * 0.12), dtype=np.float32))
        morceaux.append(np.zeros(int(model.sr * 0.3), dtype=np.float32))
    audio = np.concatenate(morceaux)
    sf.write(a.sortie, audio, model.sr)
    print(f"{Path(a.sortie).name} : {len(audio) / model.sr:.1f} s d'audio en {time.time() - t:.0f} s de calcul", flush=True)


if __name__ == "__main__":
    main()
