# Bible — « Le sac » (série A, saison 1, 8 épisodes, créneau 7 h 30)

## Prémisse
Tu as acheté un vieux sac de sport 15 € d'occasion, à un type pressé sur un parking (il n'a pas compté ta monnaie). Dedans :
2 millions d'euros en billets de 50 € **neufs, aux numéros qui se suivent**. L'annonce et le compte du vendeur (« J. ») ont disparu.
Il t'écrit d'un numéro inconnu — que tu ne lui as jamais donné — : « Il y a eu une erreur. Ce sac n'était pas à vendre. Je passe le
récupérer à 7 h. Ne l'ouvre pas. »

## Personnages
- **Toi** : héros sans nom (bonnet rouge, blouson vert), chambre en location bon marché, de nuit (`decors/Chambre.tsx`).
- **J., le vendeur** : silhouette en capuche, visage dans l'ombre ; depuis l'ép. 2 composant `persos/Vendeur.tsx` (`sourire` 0..1 =
  dents blanches dans le noir, `yeux` 0 = vu de dos, `pose` « tient » + `objet`, `marche`). Dans l'ép. 1 : `Parking` de `SacE01.tsx`.
- **Capitaine A. Ferrand** (ép. 2, vue dès l'ép. 4) : police judiciaire, brigade financière ; d'abord sa carte glissée sous ta porte
  (« Appelez-moi. Avant lui. »). **Une femme** d'une cinquantaine d'années : carré brun à mèche grise, trench beige au col relevé,
  col roulé sombre, regard en amande (`persos/Ferrand.tsx` : `regard`, `ouverture`, `sourcil` 0..1, `bouche` plat | parle | coin,
  `main` « carte »). Elle vouvoie. Doute laissé ouvert : elle savait quel train tu prenais, alors que tu ne l'avais dit à personne. Ce qu'on sait :
  pressé, il connaît ton numéro, il sait que le sac « ne devait pas être ouvert ». Qui il est reste un mystère jusqu'aux derniers épisodes.
- Fils ouverts à exploiter : pourquoi des billets neufs qui se suivent (sortis d'où ?), comment il a ton numéro, qui est le vrai
  propriétaire, pourquoi il a vendu ce sac par erreur.

## Jauges
- EN POCHE (vert, compteur en €) · SOUPÇON (rouge, %, barre). Fin de l'épisode 1 : 2 000 000 € · 80 %. Fin de l'épisode 2 :
  2 000 000 € (sous le matelas) · 99 %. Fin de l'épisode 3 : 2 000 000 € (dans le sac, sur le quai) · 100 %. Fin de l'épisode 4 :
  2 000 000 € (sur la tablette, voiture 6, sans balise) · 100 %. Fin de l'épisode 5 :
  2 000 000 € (sur tes genoux, voiture 6) · 100 % (80 % quand Ferrand s'en va, 90 % à « Bonne réponse »).

## Garde-fous
Aucun mode d'emploi réel : les faits montrent **pourquoi garder ou blanchir ne marche pas** (seuils, contrôles, peines). Billets
dessinés simplifiés (`Billet`, `Liasse`), jamais une reproduction.

## Réserve de faits (à vérifier avec deux sources avant usage)
- Objet trouvé : remise en mairie ou au commissariat ; le propriétaire peut le réclamer pendant 3 ans (code civil, art. 2276).
- Transport de plus de 10 000 € en liquide en entrant ou sortant de l'UE : déclaration obligatoire en douane.
- Vidéosurveillance : images conservées un mois au plus en général (CNIL).
- Garde à vue : 24 h, renouvelable (code de procédure pénale).
- Balise GPS posée à l'insu de quelqu'un : atteinte à la vie privée (géolocalisation sans consentement) — utile si J. est démasqué.
- Billets tachés d'encre par les systèmes antivol des transports de fonds (IBNS).
- Location de coffre-fort à la banque : ce qu'il faut déclarer, qui y a accès.

## Faits déjà utilisés
- Ép. 1 : 1 000 € max en liquide chez un commerçant (D112-3 CMF) ; > 10 000 € d'espèces/mois → Tracfin automatiquement
  (R561-31-2 CMF) ; garder l'argent d'autrui peut être un vol, jusqu'à 3 ans (C. pén. 311-1, 311-3) ; 40 000 billets (calcul).
- Ép. 2 : recel = détenir en sachant que ça vient d'un crime/délit, 5 ans et 375 000 € (C. pén. 321-1), amende jusqu'à la moitié
  de la valeur recelée (321-3) → « un million pour toi » (calcul) ; sources cabinetaci.com, kohenavocats.com.
- Ép. 3 : argent liquide ≥ 10 000 € vers/depuis un autre pays de l'UE (Belgique comprise) → déclaration en douane (CMF L152-1) ;
  dès 50 000 €, justificatif de provenance ; sinon amende jusqu'à 50 % + retenue (CMF L152-4) ; « 200 fois plus » et « 2 millions
  d'amendes possibles, pile le contenu du sac » (calculs) ; sources douane.gouv.fr, service-public.gouv.fr (F36501), selectra.info.
  (Running gag ouvert : « la moitié. Encore. » — la loi te reprend toujours la moitié.)
- Ép. 5 : garde à vue 24 h, prolongeable une fois (48 h) si la peine encourue est d'au moins un an, jusqu'à 96 h pour le trafic
  de stupéfiants (CPP 63 et 706-88) ; « quatre jours » (calcul) ; sources service-public.gouv.fr F14837, justice.fr.
- Ép. 4 : dans un train international, entre la frontière et le 1er arrêt au-delà de 20 km, contrôle d'identité possible même sans
  soupçon (CPP 78-2 ; justice.fr, service-public.gouv.fr F1036) ; sur la même portion, la douane peut visiter bagages et personnes
  « à toute heure » (C. douanes 60-1, loi du 18/12/2023 ; senat.fr PJL n° 766, circulaire justice.gouv.fr JUSD2321216C).

## Journal
- **Ép. 1** · 12/11/2026 · `2026-11-12-1-sac-e01` · « Ne l'ouvre pas » · vote posé : **AVOUER** (« tu lui rends tout ») /
  **MENTIR** (« le sac était vide ») ; `si_egalite` MENTIR. Fin : 3 h 02, il arrive à 7 h (4 h).
- **Ép. 2** · 14/11/2026 · `2026-11-14-1-sac-e02` · « Il savait » · vote reçu : **MENTIR** (1 seul vote, AVOUER, sous le minimum
  de 20 → `si_egalite`). 7 h pile : tu lui tends le sac vide (les 40 000 billets sont sous ton matelas depuis 6 h) ; il fouille la
  doublure, sourit (« Vide ? Alors tu n'as rien à craindre. ») et repart. Mais il s'assoit dans une berline sombre en bas et fixe ta
  fenêtre, puis écrit : « Les numéros se suivent. Dépense UN SEUL billet, et je saurai où tu es. » (il savait). Enfin une carte
  glisse sous ta porte : Capitaine A. Ferrand, police judiciaire, au dos « Appelez-moi. Avant lui. ».
  Jauges fin : 2 000 000 € · 99 %. Fait : recel (321-1, 321-3). Vote posé : **APPELER** (« tu rappelles la police », = avouer
  que tu as menti) / **FUIR** (« tu pars avec le sac », et lui en bas) ; `si_egalite` FUIR.
  Fils ouverts : comment il sait (caméra ? balise dans le sac ? il connaissait déjà ton numéro) ; pourquoi la police le surveille ;
  les numéros qui se suivent (billets traçables : sortis d'où ?) ; il attend en bas, il connaît ton adresse.
- **Ép. 3** · 15/11/2026 · `2026-11-15-1-sac-e03` · « La balise » · vote reçu : **FUIR** (0 vote, sous le minimum de 20 →
  `si_egalite`). Tu fuis par la fenêtre des toilettes (le sac passe, toi presque), atterris dans la cour : la berline fixe toujours
  ta fenêtre vide. À la gare, train pour Bruxelles (8 h 12, voie 3) dans 20 min → la douane (10 000 €, 200 fois plus, prouver
  l'origine, la moitié « encore », 2 millions d'amendes possibles). Puis il t'envoie une carte en position partagée : un point bleu,
  voie 3 — toi. Révélation : à 7 h, sur ton palier, sa main dans la doublure ne cherchait rien, elle **posait une balise GPS cousue
  dans le sac** ; il savait que tu remettrais les billets dedans. Le train entre en gare, dix secondes.
  Jauges fin : 2 000 000 € · 100 % (EN POCHE passe à « 0 € net » le temps des amendes). Fait : douane (L152-1, L152-4).
  Vote posé (forme : sacrifice) : **LÂCHER** (« tu laisses le sac sur le quai », libre et sans un euro) / **GARDER** (« tu montes avec,
  et la balise ») ; `si_egalite` GARDER.
  Fils ouverts : la balise (si GARDER : il suit le train, contrôle possible, arrivée à Bruxelles ; si LÂCHER : qui ramasse le sac ?
  Ferrand ? J. ?) ; Capitaine Ferrand toujours pas rappelée ; pourquoi J. joue avec toi au lieu de reprendre le sac (il te laisse
  le porter : tu es sa mule ?) ; billets aux numéros qui se suivent.
- **Ép. 4** · 16/11/2026 · `2026-11-16-1-sac-e04` · « Voiture deux » · vote reçu : **GARDER** (1 vote, LÂCHER, sous le minimum de
  20 → `si_egalite`). Train pour Bruxelles, voiture 6 : la dame d'en face remarque que ton sac clignote. Aux toilettes, tu arraches la
  balise (boîtier « GPS ») et la jettes dans la poubelle du train (la vitre ne s'ouvre pas) ; J. écrit « Tu l'as trouvée ? Bravo. »
  « Trop tard. ». Le contrôle à la frontière approche (identité, bagages ; ton justificatif : l'annonce à 15 €, effacée). La dame pose
  sa carte sur la tablette : Capitaine Ferrand (« Vous ne m'avez pas appelée. Alors je suis montée. ») — mais ce train, tu ne l'as
  dit à personne. « Il est dans ce train. Voiture deux. » Au bout du couloir, la capuche, le sourire.
  Jauges fin : 2 000 000 € · 100 % (60 % une fois la balise jetée). Décors ajoutés dans `SacE04.tsx` : `Compartiment` (vitre,
  `Paysage` qui défile, sièges face à face, tablette, `reflet`), `Toilettes`, `Couloir` (perspective jusqu'à la porte de la
  voiture 2, `dans`), `Balise`, `CartePolice` ; `SacBalise`, `Train`, `led` exportés de `SacE03.tsx`.
  Vote posé (forme : confiance en quelqu'un) : **DONNER** (« tu le confies à la capitaine ») / **REFUSER** (« tu gardes le sac,
  et lui à bord ») ; `si_egalite` REFUSER.
  Fils ouverts : comment Ferrand savait quel train (elle suit J.? la balise? elle travaille avec lui?) ; J. à quatre voitures, qui
  remonte le train ; la balise dans la poubelle de la voiture 6 (J. sait où elle est, pas forcément où tu es) ; le contrôle à la
  frontière (police / douane) qui arrive avant le premier arrêt belge ; les billets aux numéros qui se suivent.
- **Ép. 5** · 22/11/2026 · `2026-11-18-1-sac-e05` (dossier commencé le 18/11, fini le 22/11) · « Le contrôle » · vote reçu :
  **REFUSER** (0 vote, sous le minimum de 20 → `si_egalite`). Ferrand range sa carte et remonte le train jusqu'à la voiture 2 ;
  par la vitre de la porte, tu la vois s'asseoir en face de J. et lui **parler** (pas de menottes). J. t'écrit : « Tu as dit non ?
  Bonne réponse. » — ce « non », tu ne l'as dit qu'à elle. Haut-parleur : « Contrôle de police. » Les policiers fouillent la
  voiture 2, **saluent la capitaine**, et ne demandent rien à J. Ils remontent voiture 3, 4, 5 : plus qu'une porte, 30 secondes.
  Jauges fin : 2 000 000 € · 100 %. Figurants : `persos/Policier.tsx` (deux policiers, variantes `a`/`b`, `lampe`, `salut`),
  `Dormeur` (l'inconnu qui dort, voiture 6) dans `SacE05.tsx`, avec `PorteVitree` (porte entre deux voitures, vitre + numéro)
  et `PlanTrain` (les 6 voitures vues de dessus) — à exporter si un épisode les reprend.
  Vote posé (forme : cachette / dilemme) : **CACHER** (« au-dessus d'un inconnu qui dort », et prier) / **OUVRIR** (« tu leur dis
  tout, elle comprise ») ; `si_egalite` CACHER.
  Fils ouverts : Ferrand et J. complices ? (elle lui a répété ton « non », les policiers la saluent et l'ignorent, lui) ; le
  dormeur de la voiture 6 (si CACHER : il se réveille ? c'est son sac maintenant ?) ; si OUVRIR : les policiers te croient-ils
  contre une capitaine ? ; la balise toujours dans la poubelle de la voiture 6 ; les billets aux numéros qui se suivent ;
  premier arrêt belge à venir.
