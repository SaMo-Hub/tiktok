# Dépôt « tiktok-studio-base » de Maël (lu le 01/12/2026)

Archive `~/Downloads/tiktok-studio-base.zip`, envoyée par Sacha : la **base générique** du studio de Maël, dont un compte a
passé les 10 000 abonnés. Lue sans rien exécuter. Elle ne contient **ni ses vrais comptes, ni ses bibles de séries, ni
ses scénarios** (`docs/scenarios/` vide, données de démo) : on y lit sa méthode et ses formats, pas ses chiffres.

## Ce qu'il fait

- Remotion + voix ElevenLabs, sous-titres mot à mot, mastering −14 LUFS, rendu plan par plan avec cache.
- Une app web sur Cloudflare (« Publisher ») : sujets proposés tous les 2 jours et notés de 1 à 5 d'après les stats,
  validation de chaque finale depuis le téléphone (« Valider » ou « Refaire » avec un commentaire, gardé dans une
  **mémoire du compte**), file par créneau, stats toutes les 5 min, relevé des revenus.
- Un agent sur son PC prend les tâches et lance `claude -p` (comme notre production du matin).
- Publication : l'API TikTok envoie la vidéo dans la **boîte de réception** 20 min avant le créneau ; il ajoute un
  **son TikTok** et colle la légende depuis son téléphone.

## Ses formats

- **« Dans ce monde »** est son format principal (« beaucoup de légendes commencent par "Dans ce monde," »). Titres
  relevés dans ses tests : « Dans ce monde, ce que tu écris sur ton bras apparaît sur celui à qui tu penses »,
  « Dans ce monde : l'Égoïste », « le Tricheur », « les billes de Mamie », « le Coffre-fort ». Une règle du monde
  appliquée à **un type de personne** nommé par un surnom.
- Chaque vidéo est **reprise en YouTube Short** (titre « Dans ce monde : … », `#danscemonde #shorts`, description
  « Une histoire "Dans ce monde" à la fois. Abonne-toi pour ne pas rater la suivante. »).
- **Séries participatives** :
  - « L'île des abonnés » et « Ville Lune » : une ville qui part de zéro. **Le nombre d'habitants = le vrai nombre
    d'abonnés**, relevé juste avant la voix. Les **pseudos des commentateurs** deviennent des habitants. Un vote A/B
    chaque jour choisit la construction suivante. Sans vote, la mascotte tranche à pile ou face.
  - « Je note ton fit » : les tenues envoyées en commentaire sont notées le lendemain.
  - Une saga écrite d'avance, sans vote (« Le Lycée des Vergers »).

## Ses règles de style (leçons de son studio)

1. **Avant 10 000 abonnés, 30 à 45 s**, des vidéos regardées jusqu'au bout. Plus de 60 s seulement une fois le seuil
   passé.
2. L'image 0 montre déjà le sujet en mouvement : le gros du décrochage arrive à 0:01.
3. Aucun plan fixe de plus de 1,5 s, une coupe toutes les 1,5 à 2,5 s calée sur la voix.
4. **Pas de musique dans le fichier** : le son TikTok s'ajoute à la publication.
5. **Appel à s'abonner au milieu** (40 à 55 %, après une relance, avant le climax) : une phrase de 2,5 s au plus et un
   cartouche « ABONNE-TOI », variés à chaque vidéo, jamais de promesse en échange.
6. Fin sur un choix binaire ou une question (« Toi, tu aurais fait quoi ? »).
7. Une relance toutes les 15 à 20 s, la réponse gardée jusqu'au dernier quart.
8. Textes de 44 px au moins (70 px pour un message clé) sur un cartouche sombre, sous-titres au-dessus des 25 % du bas.

Outils utiles : détecteur de scintillement, écart voix/bruitages mesuré réplique par réplique (≥ 14 dB), planches de
9 images, lecture des commentaires de TikTok Studio par Claude in Chrome.

## Ce que ça change pour nous

- Nos épisodes Roblox durent 65 à 130 s, alors qu'aucun compte n'est éligible : c'est l'écart le plus net.
- Nos vidéos ont une musique composée dans le fichier ; pas lui.
- Aucun appel à s'abonner au milieu chez nous.
- Rien ne repart sur YouTube Shorts.
- Une série où le compteur est le vrai nombre d'abonnés transforme chaque abonnement en contenu : c'est le levier le
  plus direct vers les 10 000.
