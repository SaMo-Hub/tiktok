# Lumière cuite dans Blender (essai, coupée par défaut)

Texte déplacé tel quel depuis le `CLAUDE.md` de l'essai (allègement du 17/12/2026). Les pièges généraux sont aussi résumés dans la section « Pièges relevés » du `CLAUDE.md`.

  **Lumière cuite (Blender)** : `Cuisson4.tsx` (`MaillagesCuits` : remplace la géométrie des lots par celle du GLB cuit, lightMap +
  aoMap sur l'UV1, intensité = facteur × 683 × π × `force`), `ExportLieu4.tsx` (composition `ExportLieu4`, envoie le GLB à
  `python3 outils/cuisson/serveur.py`), `outils/cuisson/cuire.py` (soudure, arêtes vives, UV intelligentes, cuisson Cycles de l'indirect
  et de l'occlusion, débruitage, `public/cuisson/<lieu>.*`). Chaîne : serveur, puis `remotion still src/index.ts ExportLieu4 out/t4/export.png
  --props='{"lieu":"chaumiere","sansCuisson":true,"export":true}'`, puis `Blender -b --factory-startup -P outils/cuisson/cuire.py --
  chaumiere ch_ 1024 1024 4` (≈ 4 min). Essai sur la chaumière : **pas nettement mieux** que les rebonds simulés (`out/t4/lumiere-v3/
  planches/chaumiere-cuisson.jpg`), coupée par défaut (`CUISSON_CHAUMIERE.actif`, `--props='{"cuisson":true}'`). Pièges : l'échantillonnage
  adaptatif de Cycles ignore le nombre d'échantillons en cuisson (le couper) ; plafond éclairé seulement en indirect = taches basses
  fréquences sous 1 000 échantillons ; un `delayRender` posé dans un effet laisse partir la 1re image sans la lumière cuite, et après un
  chargement asynchrone il faut `advance()` avant `continueRender`. Planches v3 : `out/t4/lumiere-v3/planches/` (avant = rendus d'avant la v2).
