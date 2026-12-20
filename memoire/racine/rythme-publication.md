---
name: rythme-publication
description: "Sacha publie 2 vidéos par jour et par chaîne TikTok (une le matin, une le soir), créneaux FR fixés le 27/10/2026"
metadata:
  node_type: memory
  type: project
  originSessionId: 4d18c84f-bc3d-44cb-857e-0b5b5a0f31ef
  modified: 2026-10-27T13:34:18.820Z
---

Rythme décidé le 27/10/2026 : **2 vidéos par jour et par chaîne** (6 chaînes, soit 12 vidéos par jour).
Sacha est d'abord parti sur 3 par jour, puis est redescendu à 2 le même jour.
Créneaux : **7 h 30 et 19 h** en semaine, **10 h et 19 h** le week-end. La vidéo la plus forte du jour va le soir.

**Why:** Sacha tient à une vidéo le matin, pour toucher les gens au réveil. L'étude Buffer va dans son sens (créneaux de 6 h-7 h forts le mardi, le mercredi et le jeudi ; 9 h le dimanche). Le soir reste le pic d'audience.

**How to apply:** dimensionner le pipeline pour 2 épisodes par jour et par chaîne. Publication : Buffer gratuit (3 chaînes, API) + Cloudinary gratuit pour héberger les vidéos, via `outils/publication/buffer_publier.py` (choisi le 27/10/2026 plutôt qu'Upload-Post payant et que R2, qui demande une carte bancaire). Varier l'accroche et le gabarit entre les deux vidéos du jour. Voir [[projet-chaines-tiktok]].
