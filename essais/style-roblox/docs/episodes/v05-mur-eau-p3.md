# « Le mur d'eau » partie 3 « 1526 » (v05, 18/12/2026) — fin de la série

Composition `MurEauP3` (+ `RelectureMurEauP3`, `outils/relecture_mureau_p3.py <jpg> <plans> [instants] --w 200 --par 2`), code `src/t4/MurEauP3.tsx` (helpers copiés de la p2 ; `MurEau` et `MurEauP2` inchangés). Données : `episodes/v05-mur-eau-p3/` (`script.json` 25 lignes : la ligne « Une goutte… Sur la voiture du maire » est coupée en deux pour le silence du gag ; `prononcer` : Bouchez → Bouché, « deux » → « deux, » ; `feuille.py` → `musique.json` → `outils/musique/compose.py` → `bruitages.mp3`, pas de musique). Sortie : `out/t4/mureau/mur-eau-p3-v1.mp4` ; chaîne : `chaines/ville-absurde/episodes/2026-12-19-mur-eau-p3/`.

## Modules nouveaux
- **Bibliothèque** : `bibliotheque/three/objets/ObjetsVille.tsx` (`Megaphone`, `VoitureAncienne` avec `k` = écrasée, `SacSable`, `BarriereChantier`, `ValveNacree` demi-coquille à lettre) et `effets/Eclaboussure.tsx` (`Eclaboussure`, `GoutteChute`).
- `LieuMurEau` : props `sansMur` (rue de 1526 : ni paroi, ni eau en volume, ni socle) et `sansCoeur` ; `texCoeur` exporté.
- `CartonFin` : props `suite` (« FIN… ? ») et `partie` nullable ; rendu par défaut inchangé.
- Dans `MurEauP3.tsx` : `Mur3` (feuille de la place, `top` = eau qui monte, `arc` = arche 6 × 10), `VilleEauDerriere`, `LumiereArche`, `PoissonsArche`, `Chaine` (chaînes de mains par IK), `Enfants` (Martin et Anaïs tirés par les familles, bras figés quand l'écart dépasse 3,4), `CoeurRocher` (cœur usé / neuf / L + N / dalle de la date), `Chantier` (maire au mégaphone, barrières, voiture, ouvriers, sacs), `ANAIS` / `MARTIN` (variantes de Nina et Léo).
- **Sépia** : filtre CSS sur le canevas (`sepiaDe`, `blancDe`), vignette, grain, fondu blanc ; bascule couleur pour le cœur usé (5b) et dissolution pendant la montée (7c).

## Pièges
- Une expression doit être dans `EXPR` de `VisageAnime.ts` (`ferme_heureux` n'en est pas une : utiliser `joie`) ; sinon crash au rendu.
- Caméras bouchées : gros rochers de la cachette autour du cœur (caméra de 1526 à (-3,9 ; 1,2 ; -162,2)), maisons de la place au-delà de z 16,5 et x < -55, palmiers à (-46, -12) et (-47, 13), valves vues de profil (tourner de 0,75 rad).
- `ValveNacree` : matière à couleurs de sommets, les oreilles ont leur propre matière (sinon noires).
- La relecture par `outils/silence.sh` cache l'erreur du rendu : relancer le rendu à la main pour la lire.

## v3 (19/12/2026)
- **Gouttes cartoon** (`bibliotheque/three/effets/Eclaboussure.tsx`, fiche `FicheGouttes` → `out/t4/mureau/p3/fiche-gouttes.png`) : larme à dégradé turquoise → bleu profond, liseré clair, reflet blanc en haricot tourné vers la caméra, `etire` (chute) et `ecrase` (impact) ; éclaboussure en couronne de gouttelettes nettes, grosses gouttes en arc, gerbe de trois gouttes, anneau. Piège : une `LatheGeometry` dont les points descendent a ses normales vers l'intérieur (inverser l'ordre).
- **Contrôle chiffré** : `outils/controle_mureau_p3.py <sortie.json> [plans] [--u …]` rend `RelectureMurEauP3` avec la prop `controle` ; chaque `Ac` écrit `CTRL {plan, t, nom, pos, taille, G, D}` (racine et paumes par `repereMain4`) par `console.warn`, lu dans le journal. Il signale (1) les couples dont les racines sont à moins de 2,4 × taille moyenne, (2) l'écart des paumes jointes au plan de la paroi (x = -40 ; x = 0 pour le flashback). `planche_dense_mureau_p3.py <jpg> <t0> <t1> --pas 0.25` = planches denses (prop `t0` de la relecture).
- **Mains sur la membrane** : `CoupleMur` (la paume du meneur est calée sur le plan par `palmeDe`, l'autre racine est symétrique, IK du second répétée et racine corrigée jusqu'à < 0,02, couche vivante réduite à la tête pour les deux) ; `LPX`/`NPX` = -41,7 / -38,3 ; `tendre` répète l'IK. Les cibles ponctuelles (boulanger, maire, valves) sont posées sur x = SX (valves à ±0,04).
- **Corps qui se traversent** : adultes de la séparation derrière les enfants (le signe était inversé : ils étaient entre eux), rangées de paires espacées de 2,8, chaînes à 3,4, habitants de l'eau écartés de la mère.
