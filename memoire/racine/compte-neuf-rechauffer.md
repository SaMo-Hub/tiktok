---
name: compte-neuf-rechauffer
description: "Un compte TikTok neuf n'est pas diffusé (2 vues, likes non enregistrés) : et-si-toi en pause de publication jusqu'au 01/11/2026 inclus"
metadata:
  node_type: memory
  type: project
  originSessionId: 4d18c84f-bc3d-44cb-857e-0b5b5a0f31ef
  modified: 2026-10-27T23:36:49.411Z
---

Le 28/10/2026, Sacha a cru que @etsitoivideo (chaîne et-si-toi) était shadowbanné à cause de la publication par Buffer : 2 vues en 5 h, et ses likes « s'enlèvent » à chaque fois.
Diagnostic : le compte avait été créé le 27/10 à 13 h 58 et a publié 5 h plus tard. Ses likes donnés restent à 0. La vidéo Flagrant Délire publiée le même jour par le même script faisait 411 vues, sur un compte de 2020. Buffer n'y est pour rien. TikTok se méfie d'un compte neuf qui publie aussitôt, depuis un appareil et un Wi-Fi qui gèrent déjà d'autres comptes.

Le 28/10 à 14 h, les likes d'et-si-toi s'enregistraient de nouveau, pas ceux de @foumaisvrai1 (créé le 27/10 à 17 h 10, aucune vidéo). Fou mais vrai a donc été mis en pause aussi, jusqu'au 01/11 inclus, avant même sa première vidéo.

Le 29/10, les likes tenaient sur les deux comptes : pauses levées (et-si-toi reprise le 29/10 à 19 h, fou-mais-vrai le 30/10 à 7 h 30). Il a suffi d'environ 48 h.

Mesure prise :
- `"pause_jusqu_au": "2026-11-01"` dans `outils/publication/config.json` ;
- les 3 posts programmés ont été supprimés de Buffer et sont repartis dans la file ;
- reprise le 02/11 à 7 h 30 ;
- la production continue.

Conseils donnés à Sacha :
- arrêter de liker pendant 24 à 48 h ;
- ajouter un numéro de téléphone, une photo et une bio ;
- passer par les données mobiles, sans VPN ;
- défiler normalement quelques jours ;
- signaler le problème de likes dans l'appli.

**Why:** les vidéos publiées pendant que le compte est jugé suspect partent à perte.

**How to apply:**
- Avant de supprimer `pause_jusqu_au`, demander à Sacha si les likes tiennent.
- Pour un futur compte neuf (ca-se-construit…), proposer la même pause avant la première publication.
- Voir [[rythme-publication]] et [[production-automatique]].
