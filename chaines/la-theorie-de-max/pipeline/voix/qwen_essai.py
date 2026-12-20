"""Essai de voix Qwen3-TTS (Apache 2.0) : crée une voix à partir d'une description et lit un texte.

Usage (venv dédié, hors des venvs partagés) :
  ../../../outils/python/.venv-qwen-tts/bin/python pipeline/voix/qwen_essai.py \
      --texte episodes/<dossier>/essais-voix/texte.txt --sortie episodes/<dossier>/essais-voix \
      [--voix narrateur-chaud] [--paragraphes 1]

Le texte est lu paragraphe par paragraphe (une génération par paragraphe, plus stable),
puis assemblé avec un court silence. Écrit <NN>-qwen-<voix>.wav et affiche le temps de calcul.
"""
import argparse
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

# Descriptions de voix (en anglais : le modèle suit mieux ses consignes dans cette langue).
VOIX = {
    "conteur-complice": "Young French man in his mid-twenties, warm and playful storyteller, natural Parisian accent, "
    "conversational and expressive, a slight smile in the voice, medium pace, like telling a story to a friend.",
    "narrateur-chaud": "French male narrator around thirty, deep warm voice, intimate and cinematic, builds suspense, "
    "clear articulation, natural French accent, like a popular YouTube storyteller.",
    "pote-energique": "Energetic young French man about twenty, friendly and complicit like a best friend telling a crazy "
    "true story, lively rhythm, very expressive intonation, natural French accent.",
    "conteuse": "French woman in her late twenties, warm, clear and mischievous storyteller voice, natural French accent, "
    "expressive and conversational, medium pace.",
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--texte", required=True)
    ap.add_argument("--sortie", required=True)
    ap.add_argument("--voix", action="append", help="clé de VOIX (répétable) ; toutes par défaut")
    ap.add_argument("--paragraphes", type=int, default=0, help="limiter aux N premiers paragraphes (0 = tout)")
    ap.add_argument("--modele", default="Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign")
    ap.add_argument("--dtype", default="bfloat16", choices=["bfloat16", "float16", "float32"])
    a = ap.parse_args()

    paras = [p.strip() for p in Path(a.texte).read_text(encoding="utf-8").split("\n\n") if p.strip()]
    if a.paragraphes:
        paras = paras[: a.paragraphes]
    sortie = Path(a.sortie)
    sortie.mkdir(parents=True, exist_ok=True)

    device = "mps" if torch.backends.mps.is_available() else "cpu"
    t0 = time.time()
    model = Qwen3TTSModel.from_pretrained(a.modele, device_map=device, dtype=getattr(torch, a.dtype))
    print(f"modèle chargé sur {device} en {time.time() - t0:.0f} s", flush=True)

    for i, cle in enumerate(a.voix or list(VOIX), start=1):
        t = time.time()
        morceaux, sr = [], None
        for p in paras:
            wavs, sr = model.generate_voice_design(text=p, language="French", instruct=VOIX[cle])
            morceaux.append(np.asarray(wavs[0], dtype=np.float32))
            morceaux.append(np.zeros(int(sr * 0.35), dtype=np.float32))
        audio = np.concatenate(morceaux)
        f = sortie / f"{10 + i:02d}-qwen-{cle}.wav"
        sf.write(f, audio, sr)
        duree = len(audio) / sr
        print(f"{f.name} : {duree:.1f} s d'audio en {time.time() - t:.0f} s de calcul", flush=True)


if __name__ == "__main__":
    main()
