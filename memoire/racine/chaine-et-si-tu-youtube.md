---
name: chaine-et-si-tu-youtube
description: 14/12/2026 — Sacha donne la priorité à YouTube long ; chaîne « Et si tu… » (chaines/et-si-tu) sur le modèle de TOI, pas de chaîne Roblox longue
metadata:
  type: project
---

Le 14/12/2026, à la reprise des vidéos, Sacha a décidé d'aller **en priorité sur YouTube** (« le marché n'est pas encore saturé ») et a envoyé 5 vidéos de référence (TOI, Miko, Hypo Room, Aphostic, Le Lore Oublié). Après analyse, il a tranché : **« on part sur la chaîne et si tu »** (dossier `chaines/et-si-tu/`, Three.js 16:9, personnage à tête ronde), et a demandé le pilote.

**Why:** TOI (français) fait ~18,7 M de vues en 23 jours avec des vidéos de 13-16 min ; Sacha a lui-même relevé que les références Roblox longues ont peu de vues (plafond ~200 k), donc pas de chaîne Roblox longue séparée.

**How to apply:** les propositions de titres partent des vidéos les plus vues de TOI, Miko et Hypo Room (pouvoir chiffré, entraînement extrême, chiffre caché, « dans cette ville »), histoire réécrite par nous. Sacha veut qu'on **regarde vraiment la vidéo** de référence (yt-dlp à jour), pas seulement miniatures et transcription. Voir [[youtube-long-jeremy-bearimy]] (ancien projet de chaîne longue en 2D, jugé trop lent), [[valider-image-avant-video]], [[pas-de-sport]].

**Suite du 14/12/2026 (décisions de Sacha sur le style)** : après un comparatif 2D / 3D sur la première minute, il retient **la 3D** (« plus plaisant à regarder ») mais juge notre qualité « pas bonne » : il demande de **regarder vraiment les vidéos de TOI et d'en faire une copie conforme**, qu'il modifiera ensuite pour créer notre propre style. Ses retours précédents le même jour : personnage trop petit/trapu, têtes blanches et non beiges, couleurs saturées, visages pas « basiques », contour régulier.

**How to apply:** travailler par étalon (planche référence / rendu côte à côte, cf. [[style-lowpoly-pixel]]) avant de produire ; l'étalon copié ne se publie jamais, la version dérivée oui.

14/12/2026 : Sacha abandonne la copie de TOI, on crée notre propre personnage (`remotion/src/plat/Heros.tsx`, dessin 2D sur décor 3D). Pour les yeux, il veut qu'on travaille aussi la **forme** de l'œil, pas seulement la pupille ; il a demandé de garder en mémoire le style 5 « gros yeux collés » (`styleYeux={5}` : deux gros yeux blancs qui se touchent, grosses pupilles noires) comme piste retenue, pas encore comme choix final.
