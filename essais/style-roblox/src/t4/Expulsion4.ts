// Mécanique d'une expulsion (a22 v5, 16/12/2026), relevée image par image sur « The Black Orb » (out/t4/ref/expulsion/) :
// 1. la prise (0,6-0,9 s) : deux gardes de part et d'autre saisissent les bras au-dessus du coude ; les bras partent d'un coup
//    vers l'extérieur et un peu en arrière (en 3 images), le corps encaisse une secousse (tassé puis tiré en arrière), tête
//    rejetée, yeux serrés ;
// 2. le traîné (~1,2 s) : le corps penche en arrière, les talons devant qui raclent le sol, les jambes pédalent pour résister,
//    le buste se tord de gauche à droite, la tête cherche derrière ; les gardes marchent vite, bras intérieur tendu vers lui ;
// 3. le jet (~0,6 s) : vu de dehors, caméra basse : il est lancé par la porte vers la caméra, fait un tour complet en l'air,
//    retombe à plat, rebondit, glisse ; puis il reste étendu (plan tenu 1 s et plus), les gardes immobiles dans l'encadrement.
// Toutes les fonctions rendent des `Angles4` bruts (à poser par `poser`, `enchainer`, ou à placer soi-même pour le vol).
import {Angles4} from "./Perso4";
import {combiner, pose, poser} from "./Poses4";

const S = Math.sin;
const k01 = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
const choc = (u: number, f = 9) => (u <= 0 ? 0 : Math.exp(-u * f) * S(u * 26));

/** Saisi par les bras (`u` = temps depuis la prise) : bras écartés et tirés en arrière, secousse, tête rejetée. */
export const saisi = (u: number): Angles4 => {
	const k = Math.min(1, k01(u, 0, 0.1) * 1.08), j = choc(u);
	const lutte = u > 0.25 ? S(u * 11) : 0;
	return {
		brasD: [72 * k + 6 * j, 52 * k, 28, 0, -22 * k], brasG: [70 * k - 6 * j, 50 * k, 30, 0, -22 * k],
		racine: [-0.12 * k + 0.06 * j, -9 * k + 5 * j, 4 * lutte],
		taille: [-6 * k, 0, 8 * lutte], cou: [-16 * k + 10 * j, 14 * lutte, 6 * j],
		jambeD: [-10 * k, 22 * k, 0, 6], jambeG: [6 * k, 16 * k, 0, 6],
	};
};

/** Traîné en arrière (`t` absolu pour le cycle) : penché en arrière, talons devant, jambes qui pédalent, buste qui se tord. */
export const traine = (t: number, force = 1): Angles4 => {
	const ph = t * 7.2, p1 = Math.max(0, S(ph)), p2 = Math.max(0, S(ph + Math.PI));
	return {
		racine: [0, -16 * force, 5 * S(t * 3.1)],
		jambeD: [-22 - 18 * p1, 10 + 40 * p1, 18, 6], jambeG: [-22 - 18 * p2, 10 + 40 * p2, 18, 6],
		brasD: [78, 48, 34 + 10 * S(t * 9), 0, -20], brasG: [76, 46, 36 + 10 * S(t * 9 + 1), 0, -20],
		taille: [-4, 0, 11 * S(t * 4.3)], cou: [16 + 6 * S(t * 5), 22 * S(t * 2.4), 6 * S(t * 3.7)],
	};
};

/** Garde qui tire (marche rapide, bras intérieur tendu et plié vers le bras du prisonnier). `cote` : +1 = garde à la droite du
 * prisonnier (vu du prisonnier), donc son bras gauche est le bras intérieur. */
export const gardeTire = (t: number, cote: 1 | -1, marche = true): Angles4 => {
	const base = marche ? pose("marcher", t, {vitesse: 1.35, force: 0.85, sol: false}) : pose("repos", t, {sol: false});
	const tire: Angles4 = cote > 0 ? {brasG: [58, -34, 52, 20, -10]} : {brasD: [58, -34, 52, 20, -10]};
	return {...combiner(base, tire, [cote > 0 ? "brasG" : "brasD"]), taille: [4, 0, -10 * cote], racine: [0, 6, 0]};
};

/** En l'air après le jet (`u` depuis le lâcher) : bras et jambes qui battent, corps groupé puis ouvert. */
export const vol = (u: number): Angles4 => ({
	brasD: [130 + 30 * S(u * 16), 60, 30, 0, 0], brasG: [110 + 30 * S(u * 16 + 2), 64, 40, 0, 0],
	jambeD: [-40 + 25 * S(u * 13), 50, 0, 10], jambeG: [-10 + 25 * S(u * 13 + 2), 30, 0, 10],
	taille: [10, 0, 0], cou: [-10, 0, 0],
});

/** Étendu sur le dos après la chute (à poser couché par une rotation du corps entier) : bras écartés au sol, une jambe pliée, souffle. */
export const etendu = (t: number): Angles4 => {
	const r = S(t * 2.2);
	return {brasD: [18, 78, 14, 0, 0], brasG: [30, 70, 24, 0, 0], jambeD: [-4, 6, 0, 8], jambeG: [-24, 38, 0, 6], taille: [2 * r, 0, 0], cou: [-4, 28, 0]};
};

/** Pose debout « gardée » au sol (raccourci). */
export const auSol = (a: Angles4) => poser(a);
