// Distribution récurrente : apparence de chaque personnage (le jeu — pose, expression — se règle par plan).
import type {PersoProps} from './Perso';

// Apparence seule (sans pose) : partagée par le personnage 3D et l'essai 2D.
export type Apparence = Pick<
	PersoProps,
	'peau' | 'haut' | 'motif' | 'motif2' | 'bas' | 'chaussures' | 'cheveux' | 'coiffure' | 'accessoires' | 'acc' | 'capuche'
>;

export const MAX: Apparence = {
	peau: '#f2c39b',
	haut: '#f4a22d',
	motif: 'bande',
	motif2: '#fff4dc',
	bas: '#2e3f66',
	cheveux: '#5b3a22',
	coiffure: 'max',
	accessoires: ['casque'],
	acc: '#ff5a3c',
};

// Léna, la fille de la table de la cantine.
export const LENA: Apparence = {
	peau: '#c98c62',
	haut: '#b79cf0',
	motif: 'etoiles',
	motif2: '#fff3a8',
	bas: '#3b3550',
	cheveux: '#2a1a14',
	coiffure: 'boucles',
	accessoires: ['barrette'],
	acc: '#ffd34d',
};

// Sami, le meilleur ami.
export const SAMI: Apparence = {
	peau: '#8d5a3b',
	haut: '#3a7fd8',
	motif: 'rayures',
	motif2: '#9fd0ff',
	bas: '#2b2b33',
	cheveux: '#141414',
	coiffure: 'rase',
	accessoires: ['casquette'],
	acc: '#e5484d',
	capuche: false,
};

// Clara, la discrète du bus.
export const CLARA: Apparence = {
	peau: '#f6d9c4',
	haut: '#2fb3a6',
	bas: '#3b3550',
	cheveux: '#9a4a24',
	coiffure: 'carre',
	accessoires: ['lunettes'],
	chaussures: '#ffd34d',
};

export const CHLOE: Apparence = {
	peau: '#f3cfb0',
	haut: '#e5484d',
	motif: 'fleurs',
	motif2: '#ffe3ee',
	bas: '#2e3f66',
	cheveux: '#e2b65c',
	coiffure: 'queue',
	accessoires: ['bandeau'],
	acc: '#ff8fb1',
	capuche: false,
};

export const HUGO: Apparence = {
	peau: '#f6d2b5',
	haut: '#4fbf73',
	motif: 'pois',
	motif2: '#1f7a43',
	bas: '#2b2b33',
	cheveux: '#141414',
	coiffure: 'courts',
};
