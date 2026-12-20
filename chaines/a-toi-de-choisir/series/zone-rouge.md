# Bible — « Zone rouge » (série B, saison 1, 8 épisodes, créneau 19 h)

## Prémisse
6 h 12, un jour qui n'est pas « mercredi midi » : les sirènes sonnent la vraie alerte (3 × 1 min 41), FR-Alert hurle « Restez chez
vous ». Dans la rue, les gens marchent bras tendus et reniflent l'air. Tu es seul dans ton appartement d'un immeuble ancien, avec deux
paquets de pâtes et un fond de pâte à tartiner.

## Personnages et lieux
- **Toi** (bonnet rouge, blouson vert), à ta fenêtre du 4ᵉ (`Rue612` dans `ZoneRougeE01.tsx`, `decors/Ville.tsx`).
- **Mme Morel, du 2ᵉ** (`persos/Morel.tsx`) : chignon gris, lunettes rondes, robe de chambre mauve ; essoufflée, **une main dans la
  poche** qu'elle ne montre pas. Jure qu'elle n'est pas mordue. Vérité à décider selon les votes (la poche peut cacher une morsure,
  une clé, un objet utile… choisir ce qui rend la suite la plus forte, et s'y tenir).
- **Le voisin du 3ᵉ** : zombie en jogging violet (`Zombie variante="jogging"`), te disait bonjour tous les matins ; il renifle et s'est
  tourné vers ton immeuble.
- **Biscotte** (dès l'ép. 3, `persos/Carlin.tsx` : `Carlin`, `Gamelle`) : le carlin du voisin du 3ᵉ, fauve, masque noir, gros
  yeux dépareillés, pull rouge à rayures. C'est lui qui reniflait sous ton plancher. **Pas un zombie** (règle de la série : les
  animaux ne sont pas touchés). Affamé, collant, il **aboie au pire moment** (le bruit attire les zombies). Membre du groupe.
- Le voisin du 3ᵉ (zombie jogging) **rentre chez lui par habitude** (« comme tous les matins », retour de jogging) : ses
  habitudes de vivant lui restent, ressort comique et danger à réutiliser.
- Zombies : comiques, jamais gores (yeux dépareillés, sparadrap, bouche qui pend), attirés par le bruit et l'odeur.

## Jauges
- VIVRES (vert) · INFECTION (rouge, %) · GROUPE (bleu, nombre). Fin de l'épisode 1 : 1 jour · ? % · 1.

## Garde-fous
Pas de sang, pas de morsure montrée, pas de mort à l'écran (on suggère : un cri hors champ, une porte qui se ferme). Les faits sont
de vrais conseils de sécurité civile français, jamais détournés.

## Réserve de faits (à vérifier avec deux sources avant usage)
- Eau : quantité conseillée par personne et par jour dans le kit (guide « Tous responsables »).
- Groupe électrogène ou barbecue en intérieur : intoxication au monoxyde de carbone.
- Congélateur fermé : combien de temps il garde le froid pendant une coupure.
- 112, numéro d'urgence européen ; 114 par SMS pour les personnes sourdes ou malentendantes.
- Ne pas aller chercher les enfants à l'école pendant une alerte (consigne du signal national d'alerte).
- Fin d'alerte : son continu de 30 secondes.

## Faits déjà utilisés
- Ép. 4 : en danger et sans pouvoir parler, SMS au 114 (gratuit, 24 h/24 ; à l'origine pour les personnes sourdes et
  malentendantes) — service-public.gouv.fr (F12544, F33954) ; info.gouv.fr (violences faites aux femmes).
- Ép. 3 : pendant une alerte, l'État donne ses consignes à la radio (Radio France conventionnée : ici, ex-France Bleu, et France
  Info ; décret n° 2005-1269 ; préfecture de la Nièvre) ; poste à piles ou à manivelle (kit « Tous responsables »).
- Ép. 2 : 6 L d'eau par personne pour tenir 72 h (guide « Tous responsables », SGDSN 2025).
- Ép. 1 : essai le 1er mercredi du mois à midi, un cycle ; vraie alerte 3 × 1 min 41 (arrêté du 23/03/2007) ; FR-Alert (2022)
  sonne en silencieux ; kit pour tenir 72 h (eau, conserves, radio, lampe, trousse) ; consigne : fermer, écouter la radio, ne pas sortir.

## Journal
- **Ép. 1** · 12/11/2026 · `2026-11-12-2-zone-rouge-e01` · « 6 h 12 » · vote posé : **OUVRIR** (« elle entre, vous êtes deux ») /
  **LAISSER** (« la porte reste fermée ») ; `si_egalite` OUVRIR.
- **Ép. 2** · produit le 16/11/2026 (bloqué le 15/11, repris) · `2026-11-15-2-zone-rouge-e02` · « Pas de chat » · 71,7 s. Vote reçu :
  **OUVRIR** (recompté le 16/11 : 2 votes, 1-1, sous le minimum → `si_egalite`). Résumé : tu ouvres, sa main sort de sa poche — pas
  une morsure, un **trousseau de 40 clés** (Mme Morel arrose les plantes de tout l'immeuble, elle a les doubles de tout le monde) ; chez
  le voisin du 3ᵉ (le zombie en jogging, **dehors** dans la rue), un **placard plein** (packs d'eau, conserves) ; toi, **0 bouteille**,
  et ton **robinet est coupé** (« une goutte, puis plus rien ») ; sous ton plancher, au 3ᵉ, **quelque chose renifle** — or le voisin est
  dehors : **qui est chez lui ?** (fil ouvert, deux petits yeux dans le noir). Mme Morel te tend la clé : **pansement tout neuf au
  poignet**, « C'est le chat. » Elle n'a pas de chat, elle n'en a jamais eu.
  Vérité (secrète) : elle est descendue au 3ᵉ vers 6 h 20 chercher de l'eau, une main l'a **griffée** par la porte entrebâillée (pas
  mordue) ; dans cette série, une griffure contamine lentement (fièvre au bout d'environ 24 h) : la jauge INFECTION monte d'épisode en
  épisode. Ce qui renifle au 3ᵉ reste à révéler (jamais gore).
  Jauges en fin d'épisode : VIVRES ½ jour · INFECTION 50 % · GROUPE 2. Fait : 6 L d'eau par personne pour 72 h (guide « Tous
  responsables », SGDSN 2025 ; selectra.info, rci.fm), à deux 12 L = 8 bouteilles de 1,5 L (calcul). Vote posé (qui se sacrifie /
  confiance) : **DESCENDRE** (« tu y vas toi-même ») / **ENVOYER** (« Mme Morel y va, avec les clés ») ; `si_egalite` DESCENDRE.
  Décors ajoutés : `decors/Immeuble.tsx` (coupe, placard plein, évier), `Palier` et la porte du 3ᵉ dans `ZoneRougeE02.tsx`.
- **Ép. 3** · 19/11/2026 · `2026-11-19-2-zone-rouge-e03` · « Biscotte » · 77,7 s. Vote reçu : **DESCENDRE** (2 votes, 2-0, sous le
  minimum → `si_egalite`, qui est aussi l'option en tête). Résumé : tu descends seul au 3ᵉ ; ce qui reniflait fonce sur toi : **Biscotte,
  un carlin en pull**, affamé, pas zombie. Le placard est plein (eau, conserves) : sac rempli, **5 jours** de vivres ; au fond, une
  **radio à manivelle** qui grésille un message en boucle : « Personnes griffées : fièvre en 24 heures. Isolez-les. » → Mme Morel,
  griffée, t'attend **chez toi** (au 4ᵉ). Biscotte aboie, la porte de l'immeuble claque : le voisin zombie remonte l'escalier, il
  **rentre de son jogging, chez lui**, là où tu es.
  Jauges en fin d'épisode : VIVRES 5 jours · INFECTION 75 % · GROUPE 3 (toi, Mme Morel, Biscotte). Fait : consignes de l'État à la
  radio (ici / France Info) + poste à piles ou à manivelle (sources ci-dessus). Message radio « fièvre en 24 h » = fiction.
  Vote posé (fuite / cachette) : **MONTER** (« tu cours au 4ᵉ… il suit ton odeur » jusqu'à ta porte, où est Mme Morel) / **CACHER**
  (« tu restes dans le noir, chez lui », avec le carlin qui peut aboyer) ; `si_egalite` CACHER.
  Fils ouverts : Mme Morel ne sait pas encore que la radio la désigne (et elle ment depuis l'ép. 2) ; le sac plein et la radio sont
  avec toi au 3ᵉ ; le voisin garde des habitudes de vivant (clé ? il tourne la poignée) ; Biscotte = bruit incontrôlable.
  Décors ajoutés : `persos/Carlin.tsx` ; dans `ZoneRougeE03.tsx` : `Chez3` (l'appartement du 3ᵉ), `Porte3` (la porte du 3ᵉ qui s'ouvre),
  l'escalier de profil (plan « jogging »), la porte vue de l'intérieur (plan « chez-lui ») ; à exporter si un épisode les reprend.
- **Ép. 4** · 20/11/2026 · `2026-11-20-2-zone-rouge-e04` · « Dix centimètres » · 82,6 s. Vote reçu : **CACHER** (compté le 20/11 :
  0 commentaire, sous le minimum → `si_egalite`). Résumé : tu te caches dans le placard que tu viens de vider, Biscotte sur les genoux ;
  le voisin zombie rentre et refait sa **routine de vivant** (clés au crochet, baskets, lait au goulot) ; Biscotte sort et se fait
  **gratter la tête par habitude** (le chien reste fidèle à son maître : GROUPE « 2 ? ») ; impossible d'appeler → **SMS au 114**
  (réponse fictive : « Restez caché. Aucun bruit. ») ; le voisin s'assoit **dos contre ton placard** et fait ses étirements, son souffle
  à 10 cm ; Mme Morel écrit « J'ai chaud. Tu es où ? Je descends. » (la fièvre annoncée par la radio) ; la porte du 4ᵉ s'ouvre, il lève
  le nez.
  Jauges en fin d'épisode : VIVRES 5 jours · INFECTION 90 % · GROUPE « 2 ? ». Fait : SMS au 114 (sources ci-dessus).
  Vote posé (sacrifice / prévenir quelqu'un) : **PRÉVENIR** (« tu lui écris… ton écran brille à 10 cm de lui ») / **SILENCE** (« tu la
  laisses venir… il ira vers elle, et toi tu files ») ; `si_egalite` PRÉVENIR.
  Fils ouverts : le sac plein (5 jours) et la radio sont avec toi dans le placard ; Biscotte est dehors, près du voisin (il peut aboyer
  ou t'aider) ; Mme Morel, fiévreuse, descend l'escalier vers le 3ᵉ ; le voisin garde ses habitudes de vivant (il répond à son chien,
  il a sa routine : prochaine habitude exploitable, p. ex. la douche, la télé, ressortir courir) ; le 114 a ton message.
  Décors ajoutés (dans `ZoneRougeE04.tsx`) : `VueLattes` (vue de l'intérieur du placard, exportée), `DansPlacard`, `PlacardCache`,
  `PortePlacard` (porte persienne avec tes yeux dans la fente), `NuqueZombie` (le voisin de dos, bras levés pour les étirements),
  `Frigo`, `Lait`, `Thermometre` ; `Chez3`, `Cle`, `Onomato`, `PiluleHaut` sont maintenant exportés de `ZoneRougeE03.tsx`.
