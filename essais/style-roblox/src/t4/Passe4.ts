// Compteur de « passes » pour les caches du kit t4 (22/12/2026, fuite mémoire du Roi Démon).
// Une passe = le rendu d'une image : React rend tout l'arbre d'un trait, puis la boucle d'événements se libère avant l'image
// suivante. Le compteur avance dans un setTimeout planifié au premier appel de la passe.
// Sert à ne JAMAIS libérer (dispose) une géométrie ou une texture lue pendant la passe en cours ou la précédente : three.js
// recharge sur la carte graphique une ressource libérée encore affichée, et comme elle n'est plus dans le cache, plus rien ne la
// libère ensuite (fuite d'environ 11 Mo par membre plié avant cette correction).
let passe = 0, planifiee = false;
export const passeCourante = (): number => {
	if (!planifiee) {planifiee = true; setTimeout(() => {planifiee = false; passe++;}, 0);}
	return passe;
};
/** Entrée récente = lue pendant la passe en cours ou la précédente : on ne la libère pas. */
export const recente = (p: number) => p >= passeCourante() - 1;
