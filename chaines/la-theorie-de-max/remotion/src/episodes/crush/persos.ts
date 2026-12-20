// Distribution du pilote : les récurrents (da/distribution) + les rôles propres à cet épisode.
import type {Perso2DProps} from '../../plat/Perso2D';
import {CHLOE, CLARA, HUGO, LENA, MAX, SAMI} from '../../da/distribution';

export {CHLOE, CLARA, HUGO, LENA, MAX, SAMI};
type App = Omit<Perso2DProps, 'expression' | 'regard' | 'brasG' | 'brasD' | 'inclin' | 'tenu'>;

// Yasmine, de la classe d'espagnol (cœur à moitié plein).
export const YASMINE: App = {
	peau: '#a8724c',
	haut: '#ff8a5b',
	motif: 'pois',
	motif2: '#ffd3a8',
	bas: '#2e3f66',
	cheveux: '#1d120c',
	coiffure: 'queue',
	accessoires: ['bandeau'],
	acc: '#ffd34d',
	capuche: false,
};

// La mère de Max.
export const MERE: App = {
	peau: '#f2c39b',
	haut: '#2fb3a6',
	motif: 'uni',
	bas: '#3b3550',
	cheveux: '#5b3a22',
	coiffure: 'carre',
	capuche: false,
	chaussures: '#e5484d',
};

// Le moniteur de ski.
export const MONITEUR: App = {
	peau: '#d9a07a',
	haut: '#e5484d',
	motif: 'bande',
	motif2: '#fffdf8',
	bas: '#1e2148',
	cheveux: '#2b2b33',
	coiffure: 'courts',
	accessoires: ['bonnet'],
	acc: '#e5484d',
	capuche: false,
};

// L'humoriste du plateau télé.
export const HUMORISTE: App = {
	peau: '#c98c62',
	haut: '#1e2148',
	motif: 'uni',
	bas: '#1e2148',
	cheveux: '#141414',
	coiffure: 'courts',
	accessoires: ['lunettes'],
	capuche: false,
};

// Figurants génériques (couleurs variées, à piocher pour les foules).
export const FIGURANTS: App[] = [
	{peau: '#f3cfb0', haut: '#3a7fd8', motif: 'uni', bas: '#2b2b33', cheveux: '#7a4a2a', coiffure: 'carre', capuche: true},
	{peau: '#8d5a3b', haut: '#f4a22d', motif: 'rayures', motif2: '#ffe7a3', bas: '#2e3f66', cheveux: '#141414', coiffure: 'boucles'},
	{peau: '#f6d2b5', haut: '#b79cf0', motif: 'uni', bas: '#3b3550', cheveux: '#e2b65c', coiffure: 'queue'},
	{peau: '#c98c62', haut: '#4fbf73', motif: 'pois', motif2: '#1f7a43', bas: '#2b2b33', cheveux: '#2a1a14', coiffure: 'courts'},
	{peau: '#a8724c', haut: '#e5484d', motif: 'uni', bas: '#1e2148', cheveux: '#1d120c', coiffure: 'rase', capuche: false},
	{peau: '#f2c39b', haut: '#2fb3a6', motif: 'etoiles', motif2: '#fff3a8', bas: '#3b3550', cheveux: '#9a4a24', coiffure: 'boucles'},
	{peau: '#6e4430', haut: '#ff8fb1', motif: 'uni', bas: '#2e3f66', cheveux: '#141414', coiffure: 'queue', accessoires: ['barrette'], acc: '#ffd34d'},
	{peau: '#f6d9c4', haut: '#9ad4ff', motif: 'rayures', motif2: '#3a7fd8', bas: '#2b2b33', cheveux: '#5b3a22', coiffure: 'courts', accessoires: ['lunettes']},
];

// Tenue de ski : même personne, veste et bonnet de ski (les couleurs gardent la personne reconnaissable).
export const enSki = (p: App, veste: string, bonnet: string): App => ({
	...p,
	haut: veste,
	motif: 'bande',
	motif2: '#fffdf8',
	bas: '#1e2148',
	capuche: false,
	accessoires: [...(p.accessoires ?? []).filter((a) => a === 'lunettes' || a === 'casque'), 'bonnet'],
	acc: bonnet,
});
