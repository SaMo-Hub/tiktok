// Version « contour » de « La fille qui arrête la pluie », lot B : plans 18a à 36b. Jeu (plan-ac.md § 5), caméra et raccords (§ 6).
// Complète et remplace, plan par plan, les entrées de JEU_AC (JeuFillePluieAC.ts) et de PLAN_AC (PlanFillePluieAC.tsx).
// Tout est fonction pure de t ; aucune géométrie ni texture créée à l'image. Les plans d'origine (FillePluieB) ne sont pas modifiés.
import React from "react";
import {AbsoluteFill} from "remotion";
import type {JeuActeur, D3} from "./JeuFillePluieAC";
import {coup, pose1, vise} from "./JeuFillePluieAC";
import type {PlanAC} from "./PlanFillePluieAC";
import {M, Plan, Vue, add, k01, lis, mix3, mx, passe, visage} from "./FillePluieCommun";
import {
	PLANS_B, T18A, T18B, T19A, T19B, T20A, T20B, T21A, T21B, T22A, T22B, T23A, T24A, T25A, T25B, T27B, T28A, T28C, T28D, T29A, T30A, T31A, T31B, T32A, T32B, T32C, T33A, T_PLOUF, malo31b,
} from "./FillePluieB";
import {FP} from "./LieuFillePluie";
import {V3} from "./Decor4";
import {VISAGE_PERSO} from "./VisageAnime";
import {R5} from "./Yeux5";
import {EauBleue, FILTRE_IMPACT, Paupieres, Raccord, RideauEau} from "./RaccordsAC";

// ---------------------------------------------------------------- deux expressions propres à Sora, sur des noms qu'elle n'utilise pas
// « vide » = sourire triste (yeux ouverts et brillants) ; « soupir » = le sourire qui casse (larmes discrètes, yeux toujours ouverts).
const SC = (dy: number, interieur: number, exterieur = 0, courbe = 0) => ({dy, interieur, exterieur, courbe});
const YEUX = (o: object) => {const r = R5("neutre", o); return {d: r, g: r};};
VISAGE_PERSO.fpsora = {...VISAGE_PERSO.fpsora, expr: {...(VISAGE_PERSO.fpsora?.expr ?? {}),
	vide: {...YEUX({ferme: 0.14, ouvre: 1.0, pente: -0.55, bas: 0.12, iris: 1.12}), bouche: "sourire", sourcil: SC(-24, -54, 18, 0), ombre: 0, reflets: 1, rougeur: 0.25},
	soupir: {...YEUX({ferme: 0.08, ouvre: 1.06, pente: -0.6, bas: 0.1, iris: 1.12, regard: [0, -0.1]}), bouche: "bas", sourcil: SC(-26, -60, 22, 0), larmes: 0.55, coule: 0, reflets: 1},
}};

// ---------------------------------------------------------------- instants
const passent = M(18, "passent"), travers = M(18, "travers");
const cou = (x: number, y = 0, z = 0): D3 => [x, y, z];

export const JEU_B: Record<string, Record<string, JeuActeur>> = {
	// ------------------------------------------------ train (plans à contact : visage, cou et regard, ≤ 4°)
	"18a": {
		Malo: {
			expr: [[0, "neutre"], [M(18, "prends") - 0.08, "sourire"], [M(18, "Sora") + 0.1, "gene"]],
			// il la regarde, puis cherche sa main des yeux
			regard: (t) => t < M(18, "Sora") ? vise(t, M(18, "prends") - 0.12, [0.55, 0], [0.35, -0.65]) : vise(t, M(18, "Sora"), [0.35, -0.65], [0.6, -0.15]),
			cou: (t) => cou(3 * pose1(t, M(18, "main") - 0.1) - 2 * pose1(t, M(18, "Sora") + 0.05), 0, 1.5 * Math.sin(t * 1.9)),
		},
		Sora: {
			expr: [[0, "calme"], [M(18, "main") + 0.05, "sourire"]],
			regard: (t) => vise(t, M(18, "main") - 0.05, [0, -0.1], [-0.55, -0.05]),
			cou: (t) => cou(0, -3 * pose1(t, M(18, "Sora") - 0.1), 2.5 * pose1(t, M(18, "Sora") - 0.1)),
		},
	},
	"18b": {
		Sora: {
			expr: [[0, "sourire"], [M(18, "doigts") + 0.1, "triste"]],
			regard: (t) => vise(t, passent - 0.12, [-0.35, 0.05], [-0.1, -0.75]),
			cou: (t) => cou(3.5 * passe(t, passent, passent + 0.3), 0, 0),
		},
		Malo: {
			expr: [[0, "sourire"], [passent + 0.04, "surpris"], [travers, "choque"]],
			regard: (t) => vise(t, passent - 0.14, [0.6, -0.05], [0.4, -0.75]),
			cou: (t) => cou(3 * passe(t, passent - 0.04, passent + 0.2) - 4 * pose1(t, travers, 4, 0.35), 0, 0),
		},
	},
	"19a": {Sora: {
		expr: [[0, "triste"], [M(19, "change") - 0.05, "malheureux"]],
		// elle regarde sa main d'eau ; les yeux remontent un instant puis retombent sur « eau »
		regard: (t) => t < M(19, "eau") - 0.1 ? vise(t, M(19, "moi") - 0.1, [0.1, -0.75], [0.05, -0.5]) : vise(t, M(19, "eau") - 0.1, [0.05, -0.5], [0.15, -0.8]),
		cou: (t) => cou(-4 + 1.5 * pose1(t, M(19, "eau") - 0.05) - 1.5 * coup(t, M(19, "prie"), 0.45), 0, 2 * Math.sin(t * 2.1)),
	}},
	"19b": {
		Sora: {
			expr: [[0, "triste"], [M(19, "Malo") - 0.12, "soupir"]],
			// elle relève des yeux brillants vers lui sur « Malo »
			regard: (t) => t < M(19, "Malo") - 0.14 ? vise(t, M(19, "quoi") - 0.1, [0.1, -0.7], [-0.15, -0.55]) : vise(t, M(19, "Malo") - 0.14, [-0.15, -0.55], [-0.4, 0.15]),
			cou: (t) => cou(-3.5 * pose1(t, M(19, "Malo") - 0.06), 0, 2 * pose1(t, M(19, "Malo") - 0.06)),
		},
		Malo: {
			expr: [[0, "triste"], [M(19, "Malo") + 0.12, "surpris"]],
			regard: (t) => vise(t, M(19, "quoi"), [0.25, -0.5], [0.6, 0]),
		},
	},
	"20b": {
		Sora: {
			expr: [[0, "triste"], [M(20, "jamais") + 0.1, "soupir"]],
			// elle baisse les yeux, puis acquiesce et les relève vers lui
			regard: (t) => t < M(20, "jamais") - 0.12 ? vise(t, M(20, "promettre") - 0.1, [-0.35, 0], [-0.1, -0.75]) : vise(t, M(20, "jamais") - 0.12, [-0.1, -0.75], [-0.35, -0.05]),
			cou: (t) => cou(3 * coup(t, M(20, "prier"), 0.5), 0, 0),
		},
		Malo: {
			expr: [[0, "determine"], [M(20, "jamais") - 0.05, "triste"]],
			regard: (t) => vise(t, M(20, "plus") - 0.1, [0.45, -0.1], [0.55, 0.05]),
			cou: (t) => cou(3 * coup(t, M(20, "plus"), 0.45), 0, 0),
		},
	},
	// ------------------------------------------------ la pluie, l'inondation
	"22a": {
		Malo: {
			expr: [[0, "surpris"], [M(22, "descendre") - 0.05, "peur"]],
			cou: (t) => cou(9 * passe(t, M(22, "descendre") - 0.15, T22B + 0.2) - 6 * (1 - pose1(t, T22A - 0.04)), 0, 0),
		},
		Sora: {
			expr: [[0, "triste"], [M(22, "papa") - 0.05, "peur"], [M(22, "descendre") + 0.1, "malheureux"]],
			cou: (t) => cou(10 * passe(t, M(22, "descendre") - 0.05, T22B + 0.3), 0, 0),
		},
		Papa: {expr: [[0, "peur"], [M(22, "descendre") - 0.05, "determine"]]},
		Fillette: {expr: [[0, "surpris"], [M(22, "descendre"), "peur"]], cou: (t) => cou(6 * passe(t, M(22, "descendre") - 0.1, T22B), 0, 0)},
	},
	"22b": {
		Sauveteur: {
			expr: [[0, "determine"], [M(22, "secours") + 0.05, "sourire"]],
			regard: (t) => vise(t, M(22, "dans"), [0, 0.55], [0.1, 0.3]),
			cou: (t) => cou(-3 * pose1(t, M(22, "dans") - 0.1), 0, 2 * Math.sin(t * 2.2)),
		},
		Fillette: {expr: [[0, "peur"], [M(22, "bateau") - 0.05, "surpris"]], regard: (t) => vise(t, M(22, "bateau") - 0.15, [0.1, -0.75], [-0.3, -0.45])},
		Papa: {expr: [[0, "peur"]], regard: (t) => vise(t, M(22, "bateau"), [0, -0.6], [-0.15, -0.4])},
	},
	"23a": {Sora: {
		// elle ne le regarde pas, puis lève les yeux vers lui sur « disparu »
		expr: [[0, "triste"], [M(23, "passé") - 0.1, "peur"], [M(23, "chacune") - 0.05, "triste"], [M(23, "disparu") - 0.1, "soupir"]],
		regard: (t) => t < M(23, "disparu") - 0.14 ? vise(t, M(23, "jour") - 0.1, [0.6, -0.5], [0.35, -0.7]) : vise(t, M(23, "disparu") - 0.14, [0.35, -0.7], [-0.3, 0.1]),
		cou: (t) => cou(-7 * (1 - pose1(t, M(23, "disparu") - 0.08, 2.6, 0.55)), 16 * (1 - pose1(t, M(23, "disparu") - 0.05, 2.6, 0.55)) - 8, 0),
	}},
	"24a": {Malo: {
		// la tête se tourne d'un coup, yeux ronds
		expr: [[0, "neutre"], [T24A + 0.03, "choque"], [M(24, "Quoi") + 0.45, "peur"]],
		regard: (t) => vise(t, T24A - 0.02, [-0.6, -0.1], [0.25, 0.1]),
		cou: (t) => cou(5 * (1 - pose1(t, T24A, 3, 0.45)), -30 * (1 - pose1(t, T24A + 0.02, 2.7, 0.45)) + 6 * pose1(t, T24A + 0.02, 2.7, 0.45), -4 * coup(t, T24A + 0.05, 0.4)),
		taille: (t) => cou(-5 * coup(t, T24A + 0.05, 0.5), 0, 0),
	}},
	"25b": {Sora: {
		expr: [[0, "vide"], [M(25, "disparaîtrai") - 0.04, "soupir"]],
		regard: (t) => t < M(25, "moi") - 0.12 ? vise(t, M(25, "tant") - 0.1, [0, -0.15], [0.05, -0.45]) : vise(t, M(25, "moi") - 0.12, [0.05, -0.45], [-0.1, 0.05]),
		cou: (t) => cou(2.5 * coup(t, M(25, "disparaîtrai") - 0.02, 0.7), 0, 2.5 * passe(t, M(25, "disparaîtrai"), M(25, "moi"))),
	}},
	// ------------------------------------------------ la nuit, le matin
	"27a": {
		Sora: {
			expr: [[0, "triste"], [M(27, "côté") + 0.1, "vide"], [M(27, "pour") - 0.1, "fermes"]],
			cou: (t) => cou(2 * coup(t, M(27, "tiens"), 0.6), 0, 0),
		},
		Malo: {
			expr: [[0, "determine"], [M(27, "qui") - 0.05, "triste"], [M(27, "prier") - 0.1, "sourire"]],
			regard: (t) => t < M(27, "main") - 0.1 ? vise(t, M(27, "tiens") - 0.15, [0.6, 0], [0.4, -0.65]) : vise(t, M(27, "prier") - 0.2, [0.4, -0.65], [0.55, -0.15]),
			cou: (t) => cou(3 * pose1(t, M(27, "prier") - 0.1), 0, 0),
		},
	},
	"28a": {Malo: {
		expr: [[0, "fermes"], [M(28, "tu") - 0.02, "endormi"], [M(28, "réveilles") - 0.06, "surpris"]],
		ouverts: true,
		regard: (t) => vise(t, M(28, "réveilles"), [0, -0.1], [0.75, 0.1]),
		cou: (t) => cou(-9 * pose1(t, M(28, "réveilles") - 0.08, 4.2, 0.35), 0, 0),
		taille: (t) => cou(-6 * pose1(t, M(28, "réveilles") - 0.08, 4.2, 0.35), 0, 0),
	}},
	"28c": {Malo: {
		expr: [[0, "surpris"], [M(28, "remplit") - 0.05, "peur"]],
		// il cherche d'un côté puis de l'autre, le regard part avant la tête
		regard: (t) => t < M(28, "pièce") - 0.1 ? vise(t, T28C + 0.02, [-0.2, 0], [-0.75, 0.1]) : vise(t, M(28, "pièce") - 0.1, [-0.75, 0.1], [0.75, 0.15]),
		cou: (t) => cou(0, -18 * pose1(t, T28C + 0.1) + 36 * pose1(t, M(28, "pièce"), 3, 0.5), 0),
	}},
	// 28d : remplace la base (tête moins baissée, yeux visibles sous la frange, jamais fermés)
	"28d": {Malo: {
		expr: [[0, "surpris"], [M(28, "vide") - 0.05, "choque"], [M(28, "dégouline") + 0.25, "peur"]],
		regard: (t) => t < M(28, "main") - 0.22 ? vise(t, M(28, "Et") - 0.02, [0.75, 0.1], [0.55, 0.05]) : vise(t, M(28, "main") - 0.22, [0.55, 0.05], [-0.25, -0.6]),
		cou: (t) => cou(-12 - 3 * (1 - pose1(t, M(28, "main") - 0.12)), 30 * (1 - pose1(t, M(28, "main") - 0.12, 2.8, 0.5)), 3 * coup(t, M(28, "vide"), 0.6)),
	}},
	// ------------------------------------------------ le toit
	"29a": {Nao: {
		expr: [[0, "surpris"], [M(29, "Malo"), "cri"], [M(29, "trouvée") + 0.32, "joie"]],
		// essoufflé : le buste pompe après le cri
		taille: (t) => cou(4 * Math.sin((t - T29A) * 13) * passe(t, M(29, "l'ai"), M(29, "trouvée")), 0, 0),
		cou: (t) => cou(-6 * coup(t, M(29, "trouvée"), 0.4), 0, 3 * Math.sin((t - T29A) * 6.5)),
	}},
	"30a": {
		Nao: {
			expr: [[0, "surpris"], [M(30, "même") - 0.1, "peur"]],
			// il pointe la flaque des yeux
			regard: (t) => t < M(30, "à", 0, 1) - 0.25 ? [0, -0.8] : t < M(30, "flaque") - 0.15 ? vise(t, M(30, "à", 0, 1) - 0.25, [0, -0.8], [0.6, 0.05]) : vise(t, M(30, "flaque") - 0.15, [0.6, 0.05], [0.05, -0.85]),
		},
		Malo: {
			expr: [[0, "determine"], [T30A + 1.3, "surpris"], [M(30, "portail") - 0.05, "peur"]],
			regard: (t) => vise(t, T30A + 1.35, [0, 0], [0.1, -0.65]),
			taille: (t) => cou(9 * coup(t, T30A + 1.2, 0.6), 0, 0),
			cou: (t) => cou(8 * pose1(t, T30A + 1.45), 0, 0),
		},
	},
	"31b": {Malo: {
		expr: [[0, "choque"], [T31B + 0.34, "emu"], [T31B + 0.82, "determine"]],
		regard: (t) => [0, mx(-0.6, -0.05, passe(t, T31B + 0.62, T31B + 0.72))],
	}},
	"32a": {
		Malo: {
			expr: [[0, "surpris"], [M(32, "plonges") - 0.05, "determine"], [T_PLOUF - 0.3, "fermes"]],
			regard: (t) => vise(t, T32A + 0.05, [0, 0], [0, -0.7]),
		},
		Nao: {expr: [[0, "surpris"], [M(32, "tête") - 0.05, "peur"], [T_PLOUF - 0.05, "choque"]]},
	},
	"32b": {Malo: {
		// yeux ronds, puis plissés par le vent
		expr: [[0, "fermes"], [T32B + 0.16, "choque"], [M(32, "respirer") + 0.05, "douleur"]],
	}},
	"32c": {
		Malo: {expr: [[0, "douleur"], [M(32, "kilomètres") - 0.08, "surpris"], [M(32, "nuages") - 0.25, "determine"]], regard: (t) => vise(t, M(32, "nuages") - 0.35, [0, 0.1], [0.1, -0.5])},
		Sora: {expr: [[0, "triste"], [M(32, "kilomètres") + 0.1, "surpris"]]},
	},
	// ------------------------------------------------ au-dessus des nuages
	"33a": {Sora: {
		// elle se retourne, surprise puis inquiète
		expr: [[0, "surpris"], [M(33, "tu") - 0.05, "peur"]],
		regard: (t) => vise(t, T33A - 0.05, [0.7, 0], [0, 0.2]),
		cou: (t) => cou(0, 34 * (1 - pose1(t, T33A + 0.02, 3, 0.45)), 0),
	}},
	"34a": {Malo: {
		expr: [[0, "determine"], [M(34, "ramener") - 0.05, "sourire"]],
		regard: (t) => vise(t, M(34, "ramener") - 0.12, [0, -0.3], [0, -0.05]),
		cou: (t) => cou(4 * coup(t, M(34, "te") - 0.05, 0.4), 0, 5 * pose1(t, M(34, "ramener"))),
	}},
	"35a": {Sora: {
		// sourire triste ; le regard tombe sur « pleuvoir »
		expr: [[0, "vide"], [M(35, "il") - 0.1, "triste"], [M(35, "jamais") - 0.05, "soupir"]],
		regard: (t) => t < M(35, "pleuvoir") - 0.14 ? vise(t, M(35, "reviens") - 0.1, [0, 0.35], [-0.35, -0.2]) : vise(t, M(35, "pleuvoir") - 0.14, [-0.35, -0.2], [0, -0.75]),
		cou: (t) => cou(-12 * passe(t, M(35, "si") - 0.1, M(35, "reviens") + 0.1) * (1 - passe(t, M(35, "il") - 0.2, M(35, "s'arrêtera") + 0.2)) + 5 * pose1(t, M(35, "pleuvoir") - 0.06), 0, 3 * pose1(t, M(35, "si") - 0.1)),
	}},
	// 36a : remplace la base (Malo yeux ouverts et doux ; Sora surprise puis larmes de joie 0,3 s après)
	"36a": {
		Malo: {
			expr: [[0, "determine"], [M(36, "veux") - 0.05, "sourire"]],
			regard: (t) => vise(t, M(36, "veux") - 0.1, [0.2, -0.1], [0.3, 0.05]),
			cou: (t) => cou(2 * pose1(t, M(36, "veux")), 4, 2 * Math.sin(t * 1.8)),
		},
		Sora: {
			expr: [[0, "triste"], [M(36, "veux") + 0.02, "surpris"], [M(36, "veux") + 0.32, "emu"]],
			regard: (t) => vise(t, M(36, "Je"), [-0.2, -0.2], [-0.2, 0.2]),
			cou: (t) => cou(-3.5 * pose1(t, M(36, "veux") + 0.15), 0, 0),
		},
	},
};

// ---------------------------------------------------------------- caméra
const plan = (n: string): Plan => {const p = PLANS_B.find((q) => q.n === n); if (!p) throw new Error(`plan absent : ${n}`); return p;};
const vueDe = (n: string): Vue => plan(n).vue as Vue;
/** même arrivée, départ `k` fois plus loin d'elle sur le même axe : avec `moussa`, la caméra part vite et se pose */
const pousse = (n: string, k: number): Vue => {const v = vueDe(n); return {...v, de: mix3(v.a!, v.de, k)};};

/** 21a : à la fin, la caméra file vers la fenêtre et passe dedans (21b : on est dehors) */
const vue21a = (): ((t: number, d: number, dur: number) => Vue) => {
	const v = vueDe("21a"), S = FP.salon.O, F: V3 = add(S, [-3.4, 4.4, -5.6]);
	return (t, d, dur) => {
		const k = k01(d, dur - 0.3, dur), e = k * k * k;
		return {de: mix3(mix3(v.de, v.a!, k01(d, 0, dur)), F, 0.96 * e), vers: mix3(v.vers, add(F, [0, 0, -1]), lis(k)), fov: v.fov};
	};
};
/** 25b : très gros plan, avance lente et régulière */
const vue25b = (t: number, d: number, dur: number): Vue => {
	const v = vueDe("25b");
	return {de: mix3(v.de, v.a!, k01(d, 0, dur)), vers: add(v.vers, [0, -0.08, 0]), fov: 26};
};
/** 31a : la caméra quitte la flaque en remontant (le visage suit en 31b) */
const vue31a = (t: number, d: number, dur: number): Vue => {
	const v = vueDe("31a"), k = lis(k01(d, 0, dur - 0.22)), u = k01(d, dur - 0.22, dur), e = u * u;
	return {de: add(mix3(v.de, v.a!, k), [0, 0.6 * e, 0]), vers: add(v.vers, [0, 0.6 * e, -7 * e]), fov: v.fov};
};
/** 31b : arrive d'en bas (de la flaque) et se pose sur le visage, très gros plan */
const vue31b = (t: number, d: number, dur: number): Vue => {
	const v = visage(malo31b(T31B + 0.5), -0.06), a = 1 - Math.pow(1 - k01(d, 0, 0.24), 3), k = lis(k01(d, -0.2, dur));
	const r = mx(5.6, 4.7, k), bas = 1 - a;
	return {de: [v.c[0] + 0.35, v.c[1] - 0.45 + 1.5 * bas, v.c[2] - r], vers: [v.c[0], v.c[1] - 0.24 - 1.5 * bas, v.c[2]], fov: 23};
};

// ---------------------------------------------------------------- raccords (§ 6) : calques à cheval sur la coupe, coupe inchangée
/** instant de la coupe calé comme le montage (caler60 : 1/60 s) */
const coupe = (x: number) => Math.round(x * 60) / 60;
const alea = (i: number, g: number) => {const s = Math.sin(i * 127.1 + g * 311.7) * 43758.5453; return s - Math.floor(s);};
/** la pluie sur la vitre : gouttes pointues vers le haut, certaines coulent en laissant une traînée ; `o` = part de la vitre couverte */
const PluieVitre: React.FC<{o: number; t: number}> = ({o, t}) => o <= 0 ? null : (
	<AbsoluteFill style={{background: `rgba(96, 128, 176, ${0.42 * o})`}}><svg width={1080} height={1920}>{Array.from({length: Math.round(190 * o)}, (_, i) => {
		const r = 9 + alea(i, 1) ** 3 * 46, coule = alea(i, 2) > 0.72, v = coule ? 500 + 900 * alea(i, 3) : 22;
		const x = alea(i, 4) * 1080, y = ((alea(i, 5) * 1920 + t * v) % 2040) - 60;
		return <g key={i} transform={`translate(${x} ${y})`}>
			{coule && <path d={`M ${-r * 0.3} 0 L 0 ${-r * 9} L ${r * 0.3} 0 Z`} fill="#dcebff" opacity={0.4} />}
			<path d={`M 0 ${-r * 1.7} C ${r * 0.35} ${-r * 0.8} ${r} ${-r * 0.35} ${r} ${r * 0.15} A ${r} ${r} 0 1 1 ${-r} ${r * 0.15} C ${-r} ${-r * 0.35} ${-r * 0.35} ${-r * 0.8} 0 ${-r * 1.7} Z`} fill="#8fb4e2" fillOpacity={0.7} stroke="#1f3760" strokeWidth={2.5} strokeOpacity={0.55} />
			<ellipse cx={-r * 0.35} cy={-r * 0.1} rx={r * 0.18} ry={r * 0.3} fill="#ffffff" opacity={0.9} />
		</g>;
	})}</svg></AbsoluteFill>);
/** le soleil rond de 25a devient l'œil de Sora : disque qui grandit, puis anneau doré qui se resserre sur l'iris */
const SoleilOeil: React.FC<{d: number}> = ({d}) => {
	const monte = passe(d, -0.3, -0.02), part = passe(d, 0, 0.22);
	const r = d < 0 ? 118 * monte : mx(118, 62, part), x = 576, y = 1062;
	return <AbsoluteFill><svg width={1080} height={1920}>
		{d < 0 ? <><circle cx={x} cy={y} r={r * 1.6} fill="#ffd463" opacity={0.35 * monte} /><circle cx={x} cy={y} r={r} fill="#ffcf4a" stroke="#fff6cf" strokeWidth={14} opacity={Math.min(1, monte * 3)} /></>
			: <><circle cx={x} cy={y} r={r} fill="#ffcf4a" opacity={0.85 * (1 - passe(d, 0, 0.1))} /><circle cx={x} cy={y} r={r} fill="none" stroke="#ffdc6a" strokeWidth={16 * (1 - 0.6 * part)} opacity={1 - part} /></>}
	</svg></AbsoluteFill>;
};

export const RACCORDS_B: Raccord[] = [
	// 20b → 21a : gouttes qui couvrent la vitre
	{t: coupe(T21A), avant: 0.2, apres: 0.22, rendu: (d, t) => <PluieVitre o={d < 0 ? passe(d, -0.2, -0.02) : 1 - passe(d, 0, 0.22)} t={t} />},
	// 25a → 25b : le soleil rond → l'œil de Sora
	{t: coupe(T25B), avant: 0.3, apres: 0.22, rendu: (d) => <SoleilOeil d={d} />},
	// 22b → 23a : rideau d'eau (court après la coupe : Sora parle 0,06 s plus tard)
	{t: coupe(T23A), avant: 0.18, apres: 0.13, rendu: (d, t) => <RideauEau p={d < 0 ? d / 0.18 : d / 0.13} t={t} />},
	// 27b → 28a : paupières qui se ferment, puis s'ouvrent sur le soleil
	{t: coupe(T28A), avant: 0.24, apres: 0.28, rendu: (d) => <Paupieres ferme={d < 0 ? passe(d, -0.24, -0.02) : 1 - passe(d, 0.02, 0.28)} />},
	// 32a → 32b : eau bleue plein cadre, on ressort au-dessus des nuages
	{t: coupe(T32B), avant: 0.22, apres: 0.26, rendu: (d, t) => <EauBleue o={d < 0 ? passe(d, -0.22, -0.03) : 1 - passe(d, 0.03, 0.26)} t={t} />},
];

const flouMouvement = (px: number) => (px > 0.5 ? `blur(${px.toFixed(1)}px)` : undefined);
const IMPACT = coupe(travers); // image d'impact : deux images à 30 i/s, sur « travers »

export const PLAN_B: Record<string, Partial<PlanAC>> = {
	"18a": {moussa: true, vue: pousse("18a", 2)},
	"18b": {filtre: (c) => (c.t >= IMPACT - 0.001 && c.t < IMPACT + 2 / 30 - 0.002 ? FILTRE_IMPACT : undefined)},
	"19a": {moussa: true, vue: pousse("19a", 1.5)},
	"19b": {moussa: true, vue: pousse("19b", 1.6)},
	"20a": {moussa: true, vue: pousse("20a", 1.5)},
	"20b": {moussa: true, vue: pousse("20b", 1.8)},
	"21a": {vue: vue21a() as unknown as Vue},
	"22a": {moussa: true},
	"23a": {moussa: true},
	"24a": {moussa: true, vue: pousse("24a", 1.3)},
	"25b": {vue: vue25b as unknown as Vue},
	"27a": {moussa: true},
	"28a": {moussa: true, vue: pousse("28a", 1.3)},
	"28b": {moussa: true},
	"28c": {moussa: true},
	"29a": {zooms: [[M(29, "trouvée") - 0.04, 0.18]]},
	"30a": {moussa: true, vue: pousse("30a", 1.3)},
	"31a": {vue: vue31a as unknown as Vue, filtre: (c) => flouMouvement(9 * k01(c.d, c.dur - 0.12, c.dur))},
	"31b": {vue: vue31b as unknown as Vue, filtre: (c) => flouMouvement(9 * (1 - k01(c.d, 0, 0.14)))},
	"32a": {moussa: true, vue: pousse("32a", 1.4)},
	"33a": {moussa: true, vue: pousse("33a", 1.7)},
	"35a": {moussa: true, vue: pousse("35a", 1.3)},
};
