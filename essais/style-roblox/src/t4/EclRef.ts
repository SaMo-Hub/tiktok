// Lumière v5 (16/12/2026) : préréglages par lieu calés image contre image sur « The Black Orb » (outils/contraste.py).
// Usage dans un plan : `ecl: {...ECL_REF.villeSoir, forcePerso: 1.5}` (ne pas remettre d'`etal.expo` par plan : l'exposition
// fait partie du préréglage) ; les lieux sans préréglage propre (salle de jour, chaumière, cour, vide) prennent déjà le bon réglage
// par `LIEUX[lieu].ecl`. Voir CLAUDE.md, « Lumière v5 : contraste de la référence ».
import type {Eclairage4Props} from "./Eclairage4";
import type {V3} from "./Decor4";
import {ECL_SALLE} from "./LieuSalle";
import {ECL_CHAUMIERE} from "./LieuChaumiere";
import {ECL_COUR, ECL_TERRASSE} from "./LieuNuit";
import {ECL_VILLAGE} from "./LieuVillage";
import {ECL_VILLAGE_SOIR} from "./Ville5";

type P = Partial<Eclairage4Props>;
/** Clé chaude fixe des plans de rue au soir (la source auto serait le soleil rasant, trop orange). */
const CLE_SOIR = {c: "#ffcf9a", i: 3.2, az: 28, el: 16};
/** Lumière v6 (contre-jour lisible, 16/12/2026) : débouchage frontal coloré qui suit la caméra (az 0, un peu au-dessus de l'œil).
 * Il lève le côté ombre du visage sans toucher au décor (projecteur coupé autour du sujet) ; la clé le compte dans le plafond. */
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
/** Peau foncée à contre-jour : plafond du visage et débouchage frontal × 3 (par plan : `ecl: {...ECL_REF.villeJour, ...PEAU_FONCEE}`). */
export const PEAU_FONCEE: P = {peau: 3};

export const ECL_REF = {
	/** Grande salle de jour (= LIEUX.salle.ecl) : lumière neutre, ombres lavande claires, bougies en accents. */
	salleJour: {...ECL_SALLE, face: face("#d4ccff", 0.5)} as P,
	/** Grande salle quand l'orbe s'assombrit : k = 0…1 (sombreA(t)), violet, ombres lisibles. Se combine à salleJour. */
	salleSombre: (k: number): P => ({etal: {sat: 0.32, ombres: ["#3a1a7a", 0.06], expo: 1.2 - 0.08 * k}}),
	/** Chaumière à la bougie (= LIEUX.chaumiere.ecl + expo 1,28 de a22) : reste sombre et chaude comme la référence. */
	bougie: {...ECL_CHAUMIERE, face: face("#8a7cff", 0.15), etal: {expo: 1.28}} as P,
	/** Rue du village en plein jour (= LIEUX.village.ecl) + exposition des plans de personnage. */
	villeJour: {face: face("#d4dcff", 4), ombreSoleil: true, etal: {expo: 1.2}} as P,
	/** Rue au soir (allumeur, champs) : heure dorée, clé chaude fixe, ombres bleutées claires. */
	villeSoir: {...ECL_VILLAGE_SOIR, cleAuto: false, cle: CLE_SOIR, face: face("#dcd4ff", 4), ombreSoleil: true, etal: {expo: 1.18}} as P,
	/** Toit / terrasse de nuit avec la ville en contrebas : lune forte, brume bleue proche (la ville éteinte se lit en silhouettes). */
	toitNuit: {...ECL_TERRASSE, brume: ["#2c3ca4", 15, 320], hemi: ["#8a94e8", "#222a5a", 1.2], soleil: {c: "#c4ceff", i: 4.6, dir: [-10, 16, 12], ombre: 30}, face: face("#a8b0ff", 0.5)} as P,
	/** Cour de l'académie la nuit (= LIEUX.cour.ecl). */
	cour: {...ECL_COUR, face: face("#b0b4ff", 0.5)} as P,
};

/** Lumière de l'orbe qui s'allume (couleur du pouvoir) : 14 × k (22 en v7 teintait tout le visage voisin). */
export const orbeSource = (p: V3, c: string, k: number): P => ({source: {p, c, i: 14 * Math.min(k, 1.6), portee: 12}});
