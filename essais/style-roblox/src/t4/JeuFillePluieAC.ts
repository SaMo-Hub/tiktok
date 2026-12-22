// Table du jeu de la version « contour » (plan-ac.md § 5) : `JEU_AC[plan][nom]`. Tout est fonction pure de t (secondes).
//  - `expr` : piste [[instant, expression]] qui REMPLACE celle du plan (le changement tombe sur le mot) ;
//  - `regard` : remplace le regard ; il part ~0,1 s avant la tête ;
//  - `cou`, `taille`, `racine`, `epaules` : angles AJOUTÉS à la pose du plan (avant `tendre` : les mains gardent leurs contacts) ;
//  - `ouverts` : coupe ou rend le clignement.
// Plans à contact (14a, 18b, 36a…) : visage, cou et regard seulement, additifs ≤ 4°.
// Lot en cours : 1a, 2c, 9a, 14a, 18b, 26a, 28d, 36a (les autres plans gardent le jeu d'origine).
import type {PisteExpr} from "./VisageAnime";
import {M, k01, mx, passe} from "./FillePluieCommun";
import {T2C, T_MAINS_36} from "./InstantsFillePluieAC";
import {ressortT} from "./Anim4";

export type D3 = [number, number, number];
export type JeuActeur = {expr?: PisteExpr; regard?: (t: number) => [number, number]; cou?: (t: number) => D3; taille?: (t: number) => D3; racine?: (t: number) => D3; epaules?: (t: number) => D3; ouverts?: boolean; /** additifs sur les bras (pas sur les plans à contact) */ brasD?: (t: number) => D3; brasG?: (t: number) => D3; /** force de la bouche (fixe ou selon t ; 0 = la bouche de l'expression) */ gain?: number | ((t: number) => number)};

/** 0 → 1 avec dépassement puis pose (ressort), à partir de t0. */
export const pose1 = (t: number, t0: number, f = 3.4, z = 0.45) => ressortT(t - t0, f, z);
/** aller-retour bref (0 → 1 → 0) */
export const coup = (t: number, t0: number, d = 0.35) => Math.sin(Math.PI * k01(t, t0, t0 + d));
/** regard qui glisse de `a` à `b` en 0,08 s à partir de t0 */
export const vise = (t: number, t0: number, a: [number, number], b: [number, number]): [number, number] => {const k = passe(t, t0, t0 + 0.08); return [mx(a[0], b[0], k), mx(a[1], b[1], k)];};

const fille = () => M(1, "fille"), amoureux = () => M(2, "amoureux"), loyer = () => M(9, "loyer"), rate = () => M(14, "raté");
const passent = () => M(18, "passent"), travers = () => M(18, "travers");

export const JEU_AC: Record<string, Record<string, JeuActeur>> = {
	"1a": {Sora: {
		expr: [[0, "fermes"], [fille() - 0.05, "calme"]],
		// les épaules montent (déjà parties à la 1re image) puis se posent sur « fille » ; souffle
		epaules: (t) => [0, 0.2 * (0.45 + 0.55 * passe(t, -0.1, fille() - 0.25)) * (1 - pose1(t, fille() - 0.12, 2.4, 0.5)) + 0.028 * Math.sin(t * 2.7), 0],
		cou: (t) => [-4 * (1 - pose1(t, fille() - 0.12)) + 3 * passe(t, fille(), fille() + 0.5), 0, 2.5 * Math.sin(t * 1.3)],
	}},
	"2c": {Malo: {
		expr: [[0, "neutre"], [T2C + 0.14, "surpris"], [amoureux() - 0.05, "gene"]],
		regard: (t) => vise(t, amoureux() - 0.14, [0, 0.05], [0.75, -0.25]),
		// le plan d'origine tourne la tête lentement : ici elle reste sur Sora puis se détourne d'un coup sur « amoureux »
		cou: (t) => [0, mx(4, 48, pose1(t, amoureux() - 0.04, 2.6, 0.55)) - mx(4, 72, passe(t, T2C + 0.25, amoureux() + 0.2)), -4 * coup(t, T2C + 0.1, 0.45)],
	}},
	"9a": {Nao: {
		expr: [[0, "colere"], [loyer(), "cri"], [M(9, "retard") + 0.22, "rage"]],
		regard: (t) => vise(t, loyer() - 0.12, [0.25, -0.15], [0, 0.1]),
		cou: (t) => [-8 * coup(t, loyer(), 0.45), 7 * Math.sin((t - loyer()) * 11) * Math.exp(-Math.max(0, t - loyer()) * 2.2) * passe(t, loyer(), loyer() + 0.1), 0],
		taille: (t) => [6 * pose1(t, loyer() - 0.05), 0, 0],
	}},
	"14a": {
		Sora: {
			// un œil s'ouvre (clin), puis les deux, malice
			expr: [[0, "fermes"], [rate() - 0.3, "clin"], [rate() + 0.12, "malice"]],
			regard: (t) => vise(t, rate() - 0.22, [0, 0], [0.45, 0.3]),
			cou: (t) => [-3 * pose1(t, rate() - 0.1), 2 * pose1(t, rate() - 0.1), 0],
		},
		Malo: {
			expr: [[0, "surpris"], [M(14, "arrêt"), "gene"]],
			regard: (t) => vise(t, rate() + 0.05, [-0.65, -0.3], [-0.2, 0.3]),
			cou: (t) => [3.5 * pose1(t, rate() + 0.2), 0, 1.5 * Math.sin(t * 2.1)],
		},
	},
	"18b": {
		Sora: {
			expr: [[0, "sourire"], [M(18, "doigts") + 0.1, "triste"]],
			regard: (t) => vise(t, passent() - 0.12, [0.35, 0.1], [0, -0.75]),
			cou: (t) => [3.5 * passe(t, passent(), passent() + 0.3), 0, 0],
		},
		Malo: {
			expr: [[0, "sourire"], [passent() + 0.04, "surpris"], [travers(), "choque"]],
			regard: (t) => vise(t, passent() - 0.14, [-0.6, -0.05], [-0.25, -0.75]),
			cou: (t) => [3 * passe(t, passent() - 0.04, passent() + 0.2) - 4 * pose1(t, travers(), 4, 0.35), 0, 0],
		},
	},
	"26a": {Malo: {
		expr: [[0, "choque"], [M(26, "Je") + 0.04, "determine"], [M(26, "faire") - 0.05, "colere"]],
		regard: (t) => vise(t, M(26, "Je") - 0.1, [0.15, -0.35], [0.15, 0.15]),
		taille: (t) => [11 * pose1(t, M(26, "laisserai") - 0.06), 0, 0],
		cou: (t) => [-6 * pose1(t, M(26, "laisserai") - 0.04) + 4 * coup(t, M(26, "pas"), 0.3), 0, 0],
	}},
	"28d": {Malo: {
		expr: [[0, "surpris"], [M(28, "vide") - 0.05, "choque"], [M(28, "dégouline") + 0.25, "douleur"]],
		// il cherche (tête et regard de côté), puis sa main
		regard: (t) => t < M(28, "main") - 0.22 ? vise(t, M(28, "Et") - 0.02, [0.75, 0.1], [0.55, 0.05]) : vise(t, M(28, "main") - 0.22, [0.55, 0.05], [-0.3, -0.8]),
		cou: (t) => [-6 * (1 - pose1(t, M(28, "main") - 0.12)) + 5 * pose1(t, M(28, "d'eau") - 0.1), 34 * (1 - pose1(t, M(28, "main") - 0.12, 2.8, 0.5)), 0],
	}},
	"36a": {
		Malo: {
			expr: [[0, "determine"], [M(36, "veux") - 0.05, "tendre"], [T_MAINS_36 + 0.25, "sourire"]],
			cou: (t) => [3 * pose1(t, M(36, "veux")), 0, 2 * Math.sin(t * 1.8)],
		},
		Sora: {
			// sa réaction arrive 0,3 s après : surprise, puis larmes de joie
			expr: [[0, "triste"], [M(36, "veux") + 0.02, "surpris"], [M(36, "veux") + 0.25, "emu"]],
			regard: (t) => vise(t, M(36, "Je"), [-0.2, -0.2], [-0.2, 0.2]),
			cou: (t) => [-3.5 * pose1(t, M(36, "veux") + 0.15), 0, 0],
		},
	},
};
