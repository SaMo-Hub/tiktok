"""Synthèse de phrases avec la voix commune (Qwen3-TTS Base, reprise de `voix/<nom>/reference.wav` ;
`<nom>` = clé `voix` de la requête, « sacha » par défaut ; `voix/<nom>/reglages.json` donne son débit `cars_par_s`,
à défaut il est mesuré sur la référence).

Lancé par `client.py` avec `outils/python/.venv-qwen-tts/bin/python -u`. Lit une requête JSON
`{"lignes": [{"cle": "<hash>", "texte": "..."}]}` et écrit `<cache>/<cle>.wav` (24 kHz) pour chaque
ligne absente du cache.

- Verrou global (`~/.tiktok-voix.lock`) : une seule synthèse à la fois sur le Mac, même si deux chaînes
  produisent en parallèle (le modèle occupe ~4 Go de mémoire GPU).
- Garde-fous (07/11/2026, un premier passage sans limite a saturé la mémoire du Mac) : longueur générée
  bornée selon le texte, mémoire GPU vidée après chaque ligne, prise refaite (3 essais) si sa durée
  sort de 0,55 à 1,6 fois l'attendu.
"""
import fcntl
import gc
import json
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

RACINE = Path(__file__).resolve().parents[2]
MODELE = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
CARS_PAR_S = 14.5  # débit de Max ; chaque voix peut donner le sien dans reglages.json (`cars_par_s`)
JETONS_PAR_S = 12
VERROU = Path.home() / ".tiktok-voix.lock"


def debit_reference(ref):
    """Débit par défaut d'une voix sans `cars_par_s` (ex. voix ElevenLabs du 16/12/2026) : caractères de reference.txt
    par seconde de reference.wav (pauses comprises, comme les valeurs mesurées à la main) ; 14,5 si illisible."""
    try:
        d = sf.info(str(ref / "reference.wav")).duration
        n = len((ref / "reference.txt").read_text(encoding="utf-8").strip())
        return n / d if d > 1 and n > 10 else CARS_PAR_S
    except Exception:
        return CARS_PAR_S


def main():
    req = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    cache = Path(sys.argv[2])
    # « nina:chuchote » (18/12/2026) = voix `nina`, référence de l'émotion `voix/nina/emotions/chuchote.wav` + `.txt`
    # (une référence par émotion : le clone reprend le ton de sa référence) ; réglages de la voix de base
    nom, _, emotion = req.get("voix", "sacha").partition(":")
    ref = RACINE / "voix" / nom
    reglages = json.loads((ref / "reglages.json").read_text(encoding="utf-8")) if (ref / "reglages.json").exists() else {}
    ref_wav, ref_txt = ref / "reference.wav", ref / "reference.txt"
    if emotion:
        ref_wav, ref_txt = ref / "emotions" / f"{emotion}.wav", ref / "emotions" / f"{emotion}.txt"
        if not ref_wav.exists():
            sys.exit(f"émotion inconnue : {ref_wav}")
    cars_par_s = reglages.get("cars_par_s") or debit_reference(ref)
    cache.mkdir(parents=True, exist_ok=True)
    lignes = [l for l in req["lignes"] if not (cache / f"{l['cle']}.wav").exists()]
    if not lignes:
        return
    with open(VERROU, "w") as v:
        t_att = time.time()
        fcntl.flock(v, fcntl.LOCK_EX)
        if time.time() - t_att > 1:
            print(f"verrou obtenu après {time.time() - t_att:.0f} s d'attente", flush=True)
        device = "mps" if torch.backends.mps.is_available() else "cpu"
        # précision par voix (`reglages.json` → "precision": "float32") : en float16, les clones des voix ElevenLabs (nina, mere)
        # sonnaient robotiques ; float32 choisi à l'oreille par Sacha le 18/12/2026 (plus lent, ~7 Go)
        dtype = torch.float32 if reglages.get("precision") == "float32" else torch.float16
        model = Qwen3TTSModel.from_pretrained(MODELE, device_map=device, dtype=dtype)
        invite = model.create_voice_clone_prompt(ref_audio=str(ref_wav), ref_text=ref_txt.read_text(encoding="utf-8").strip())
        t0 = time.time()
        for n, l in enumerate(lignes, 1):
            texte = l["texte"]
            prevu = len(texte) / cars_par_s
            plafond = int((prevu * 1.8 + 4) * JETONS_PAR_S)
            meilleur, sr = None, 24000
            for _ in range(3):
                wavs, sr = model.generate_voice_clone(text=texte, language="French", voice_clone_prompt=invite, max_new_tokens=plafond)
                w = np.asarray(wavs[0], dtype=np.float32)
                d = len(w) / sr
                if meilleur is None or abs(d - prevu) < abs(len(meilleur) / sr - prevu):
                    meilleur = w
                if device == "mps":
                    torch.mps.empty_cache()
                gc.collect()
                if 0.55 * prevu <= d <= 1.6 * prevu + 2:
                    break
            sf.write(cache / f"{l['cle']}.wav", meilleur, sr)
            print(f"{n}/{len(lignes)} {len(meilleur) / sr:.1f} s — {time.time() - t0:.0f} s", flush=True)


if __name__ == "__main__":
    main()
