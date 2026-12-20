// Contrat d'un plan du film (chaque chapitre exporte `PLANS: Plan[]`).
import type React from 'react';

/** Bruitages disponibles (public/crush/sfx/<nom>.wav, fabriqués par pipeline/bruitages.py). */
export type Son =
	| 'pop' // apparition d'un cœur, d'une bulle
	| 'plus' // le compteur monte
	| 'moins' // le compteur descend
	| 'ding' // idée, révélation, bonne note
	| 'whoosh' // passage rapide, objet qui vole
	| 'boum' // choc sourd, chute
	| 'craque' // la plaque de neige se fend
	| 'grondement' // avalanche (long, ~6 s)
	| 'coeur' // battement de cœur
	| 'clic' // déclic d'appareil, apparition d'un schéma
	| 'vibre' // téléphone qui vibre / notification
	| 'helico' // hélicoptère (long, ~6 s)
	| 'rire' // la salle éclate de rire (court)
	| 'tic' // tic-tac d'horloge, chrono
	| 'glisse' // glissade
	| 'souffle'; // vent, silence de montagne (long, ~6 s)

export type Plan = {
	/** Début du plan en secondes absolues sur la piste de voix (le plan dure jusqu'au début du suivant). */
	de: number;
	/** Composant du plan. Il lit le temps avec useAbs() (secondes absolues). */
	C: React.FC;
	/**
	 * 'scene' (défaut) : dessin 1920×1080 ; en vertical, le film en montre une bande de ~770 u de large centrée sur
	 * `focus`. 'plein' : le composant se met en page lui-même dans le cadre réel (useCadre() : 1920×1080 ou 1080×1512).
	 */
	type?: 'scene' | 'plein';
	/** Centre horizontal (x de scène) du cadrage vertical, fixe ou par clés [temps absolu, x]. Défaut 960. */
	focus?: number | [number, number][];
	/** Compteur ♥ affiché en surimpression (défaut : oui pour une scène, non pour un plan plein). */
	compteur?: boolean;
	/** Bruitages : [temps absolu, son, volume relatif (défaut 1)]. */
	sfx?: [number, Son, number?][];
	/** Nom court (débogage). */
	nom?: string;
};
