"""Échantillons de voix Chatterbox Multilingual à plusieurs niveaux d'émotion.

Usage : pipeline/.venv-chatterbox/bin/python pipeline/chatterbox_essai.py <dossier de sortie> [calme,enjoue,surjoue] [voix.wav]
Venv supprimé le 27/10/2026 (1,4 Go, essai non retenu) : `uv venv --python 3.11 pipeline/.venv-chatterbox && uv pip install --python pipeline/.venv-chatterbox/bin/python chatterbox-tts` pour le recréer.

Sans voix de référence, le modèle utilise sa voix par défaut.
`exaggeration` = intensité de l'émotion (0,5 neutre, > 1 surjoué) ;
`cfg_weight` bas = débit plus libre, qui suit mieux l'émotion.
"""

import sys
from pathlib import Path

import torch
import torchaudio

from chatterbox.mtl_tts import ChatterboxMultilingualTTS

# Une phrase par appel : au-delà d'une phrase, une émotion forte fait dérailler le modèle
SENTENCES = [
    "Deux cartographes viennent de dessiner une ville… qui n'existe pas !",
    "Et des années plus tard… ils ouvrent la carte d'un concurrent. Agloe est dessus !",
    "Pris la main dans le sac !",
]
LEVELS = {"calme": (0.5, 0.5), "enjoue": (1.0, 0.35), "surjoue": (1.4, 0.3)}
GAP = 0.3  # silence entre deux phrases (s)


def main() -> None:
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    names = sys.argv[2].split(",") if len(sys.argv) > 2 else list(LEVELS)
    ref = sys.argv[3] if len(sys.argv) > 3 else None
    device = "mps" if torch.backends.mps.is_available() else "cpu"
    model = ChatterboxMultilingualTTS.from_pretrained(device=device)
    for name in names:
        exaggeration, cfg = LEVELS[name]
        parts = []
        for text in SENTENCES:
            parts.append(model.generate(text, language_id="fr", audio_prompt_path=ref, exaggeration=exaggeration, cfg_weight=cfg).cpu())
            parts.append(torch.zeros(1, int(GAP * model.sr)))
        wav = torch.cat(parts[:-1], dim=-1)
        path = out / (f"essai-{name}-{Path(ref).stem}.wav" if ref else f"essai-{name}.wav")
        torchaudio.save(str(path), wav, model.sr)
        print(f"{path} ({wav.shape[-1] / model.sr:.1f} s, exaggeration={exaggeration})")


if __name__ == "__main__":
    main()
