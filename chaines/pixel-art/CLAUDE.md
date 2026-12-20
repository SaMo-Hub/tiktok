# Chaîne TikTok — Pixel art

Chaîne TikTok automatisée de vidéos verticales narrées, entièrement en **pixel art**. Sujet : **fun facts et informations** expliqués simplement. Ce dossier est un projet autonome : ne jamais lire ni référencer d'autres dossiers de `chaines/`.

> Statut : **en pause** depuis le 2026-10-24 (décision de Sacha). Direction artistique **Encyclo-RPG** choisie (piste B de `references/directions.html`), détaillée dans `STYLE.md`. Projet Remotion pas encore initialisé.

## Stack

- **Remotion** (React + TypeScript) dans `remotion/`. Skills : `npx skills add remotion-dev/skills` (puis `/remotion-best-practices`, `/remotion-render`, `/remotion-captions`).
- **Voix** : ElevenLabs `with-timestamps`, modèle multilingue avec une **voix française native** (audio + timings → sous-titres mot à mot). Fallback local : Piper (voix FR). Si Whisper sert un jour, prendre un modèle sans suffixe `.en`.
- **Sprites et décors** : PixelLab (API REST ou MCP) pour personnages, animations (idle, marche, action) et tilesets. Sinon, sprites dessinés en code.
- **Publication** : Upload-Post (API). Clés dans `.env` (voir `.env.example`).

## Règles de rendu pixel art

- Composition interne en **135×240** agrandie **×8** en 1080×1920, 30 fps. Le texte de la boîte de dialogue est rendu en vrai texte haute résolution par-dessus.
- `image-rendering: pixelated` partout. Aucun flou, anti-aliasing, ombre CSS ni transform à valeur non entière : arrondir les positions au pixel logique.
- Animer en **pas** (12 images par seconde pour les sprites), pas en interpolation lisse. Caméra en pixels entiers.
- Palette **Sweetie 16 exclusive** et police **Pixelify Sans** (voir `STYLE.md`, source de vérité visuelle et narrative).

## Arborescence

```
remotion/          projet Remotion (compositions, composants, src/)
pipeline/          scripts d'orchestration : tts, assets, render, publish
assets/            fonts, sfx, music (libres de droits), characters (sprites), backgrounds (tilesets/décors)
episodes/<AAAA-MM-JJ-slug>/
  script.md        texte narré + accroche
  scenes.json      plan de scènes (durée, décor, sprites, actions, texte)
  voice.mp3        voix
  words.json       timings mot à mot
  render.mp4       rendu final
  meta.json        légende, hashtags, statut de publication
idees/backlog.md   idées de sujets à traiter
references/        inspirations et analyses
.claude/skills/    skills propres à la chaîne (ex. nouvelle-video, publier)
STYLE.md           charte visuelle de la chaîne
```

## Pipeline d'un épisode

idée (`idees/backlog.md`) → `script.md` → `scenes.json` → voix + `words.json` → sprites manquants → rendu Remotion → QA (extraire quelques images avec ffmpeg et les vérifier) → publication → mise à jour de `meta.json`.

## Conventions

- **Langue : français** (voix, sous-titres, titres, légendes, hashtags). Typographie française dans les textes (espace avant `? ! :`, guillemets « »). Les références anglophones s'adaptent, elles ne se traduisent pas mot à mot.
- Format 9:16, 1080×1920, 30 fps. Viser **61 s ou plus** (seuil de Creator Rewards).
- Accroche dans les 2 premières secondes. Sous-titres mot à mot toujours visibles, hors des zones d'interface TikTok (environ 15 % en bas et 10 % à droite).
- Musique et SFX libres de droits uniquement.
- Ne jamais committer `.env`.

## Maintenance de ce fichier

Garde ce CLAUDE.md à jour. Dès qu'une nouvelle fonctionnalité, dépendance, partie d'architecture, convention ou commande importante apparaît ou change, mets à jour la section concernée du fichier. N'ajoute que des informations utiles et durables, jamais de détails éphémères.
