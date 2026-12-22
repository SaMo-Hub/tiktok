// Version « contour » de « La fille qui arrête la pluie », lot A : plans 1a à 17d (raccord 17d→18a compris). Jeu (plan-ac.md § 5), caméra et raccords (§ 6).
// Complète et remplace, plan par plan, les entrées de JEU_AC (JeuFillePluieAC.ts) et de PLAN_AC (PlanFillePluieAC.tsx).
import React from "react";
import {D3, JeuActeur, coup, pose1, vise} from "./JeuFillePluieAC";
import type {PlanAC} from "./PlanFillePluieAC";
import {T2C} from "./InstantsFillePluieAC";
import {FP} from "./LieuFillePluie";
import {PluieForte, colonneRayon} from "./FXFillePluie";
import type {V3} from "./Decor4";
import {Ctx, L, M, add, en, k01, mix3, mx, passe} from "./FillePluieCommun";
import {Raccord, Balayage, Cadre, EauBleue, Envahit, Ombre, Rond, Voile, VoletFlou, cloche, entreD} from "./RaccordsAC";

// ---------------------------------------------------------------- débuts de plans (mêmes formules que FillePluieA)
const T1B = M(1, "il") - 0.05, T3A = L(3) - 0.06, T4A = L(4) - 0.05, T4B = M(4, "qui") - 0.02, T4C = M(4, "les") - 0.04, T4D = M(4, "Gratuitement") - 0.06;
const T5A = L(5) - 0.05, T5B = M(5, "à") - 0.05, T6A = L(6) - 0.05, T6B = M(6, "Mais") - 0.05, T7B = M(7, "et") - 0.05, T7C = M(7, "caleçon") + 0.45;
const T9A = L(9) - 0.08, T10A = L(10) - 0.1, T11A = L(11) - 0.05, T12A = L(12) - 0.05, T12B = M(12, "Sora") - 0.05;
const T14A = L(14) - 0.06, T15A = L(15) - 0.05, T16A = L(16) - 0.06, T17A = L(17) - 0.06;
const T17B = M(17, "Vous") - 0.04, T17C = M(17, "des", 0, 1) - 0.04, T17D = M(17, "et") - 0.04, T18A = L(18) - 0.06;

// ---------------------------------------------------------------- jeu
const sin = Math.sin;
/** secousse brève et amortie (frisson, sanglot de rire) */
const frisson = (t: number, t0: number, d = 0.45, f = 34) => (t > t0 && t < t0 + d ? sin((t - t0) * f) * (1 - (t - t0) / d) : 0);
const rien: D3 = [0, 0, 0];
/** rebonds de rire ou de joie : tête et épaules */
const joie = (ph = 0, a = 3): JeuActeur => ({cou: (t) => [a * sin(t * 8 + ph), 0, a * 0.8 * sin(t * 4.3 + ph)], epaules: (t) => [0, 0.07 * Math.max(0, sin(t * 8 + ph)), 0]});
/** deux clignements lourds puis le sommeil */
const sommeil = () => {const a = M(12, "retour"), b = M(12, "premier");
	return {a, b, expr: [[0, "sourire"], [a, "fermes"], [a + 0.34, "endormi"], [b, "fermes"], [b + 0.4, "endormi"], [M(12, "client") + 0.1, "calme"]] as [number, "sourire" | "fermes" | "endormi" | "calme"][]};};

export const JEU_A: Record<string, Record<string, JeuActeur>> = {
	// 2a : le passant baisse son parapluie sous la rafale
	"2a": {Passant1: {
		brasD: (t) => {const k = coup(t, L(2) + 0.15, 0.9); return [34 * k, 0, -18 * k];},
		taille: (t) => [9 * coup(t, L(2) + 0.1, 1.0), 0, 0],
		cou: (t) => [12 * coup(t, L(2) + 0.12, 1.0), 0, 0],
	}},
	// 2b : paupières closes, elle ouvre les yeux sur « une », petit sourire
	"2b": {Sora: {expr: [[0, "fermes"], [M(2, "une") - 0.05, "sourire"]], cou: (t) => [-3 * pose1(t, M(2, "une") - 0.02), 0, 3 * pose1(t, M(2, "une"))]}},
	// 2c : Malo jette un œil, est surpris, détourne le regard (même rotation que l'ancienne version : la capuche ne cache pas le visage)
	"2c": {Malo: {
		expr: [[0, "neutre"], [T2C + 0.14, "surpris"], [M(2, "amoureux") - 0.05, "gene"]],
		regard: (t) => vise(t, M(2, "amoureux") - 0.14, [0, 0.05], [0.75, -0.25]),
		cou: (t) => [0, mx(4, 72, pose1(t, M(2, "amoureux") - 0.04, 2.15, 0.6)) - mx(4, 72, passe(t, T2C + 0.25, M(2, "amoureux") + 0.2)), -4 * coup(t, T2C + 0.1, 0.45)],
	}},
	// 3a : il frissonne, relève les yeux une fois
	"3a": {Malo: {
		regard: (t) => vise(t, M(3, "fugué") - 0.1, [0, -0.45], [0, 0.35 * (1 - passe(t, M(3, "jusqu'ici") + 0.1, M(3, "jusqu'ici") + 0.3))]),
		cou: (t) => [-13 * coup(t, M(3, "fugué") - 0.02, 0.9), 0, 3 * (frisson(t, T3A + 0.25) + frisson(t, M(3, "jusqu'ici")))],
		epaules: (t) => [0, 0.09 * Math.abs(frisson(t, T3A + 0.25) + frisson(t, M(3, "jusqu'ici"))), 0],
	}},
	// 3b : les pièces, les sourcils tombent sur « douze »
	"3b": {Malo: {
		expr: [[0, "neutre"], [M(3, "douze") - 0.05, "triste"]],
		regard: (t) => vise(t, M(3, "douze") - 0.12, [-0.15, -0.55], [-0.3, -0.8]),
		cou: (t) => [5 * pose1(t, M(3, "douze")), 0, 0],
		epaules: (t) => [0, -0.1 * pose1(t, M(3, "douze")), 0],
	}},
	// 3c : le sac tangue plus
	"3c": {Malo: {taille: (t) => [2 * sin(t * 4.4), 0, 5 * sin(t * 5.2)]}},
	// 4a : il ouvre, s'arrête net (dépassement), yeux ronds
	"4a": {Malo: {
		expr: [[0, "neutre"], [M(4, "fille") - 0.04, "surpris"]],
		taille: (t) => [11 * coup(t, T4A + 0.92, 0.42) - 4 * pose1(t, M(4, "fille")), 0, 0],
		cou: (t) => [7 * coup(t, T4A + 0.95, 0.4), 0, 0],
	}},
	// 4b : Sora se penche vers lui sur « proposé », joie
	"4b": {
		Sora: {taille: (t) => [7 * pose1(t, M(4, "proposé") - 0.1) - 7 * pose1(t, M(4, "les") + 0.05), 0, 0]},
		Malo: {expr: [[0, "surpris"], [M(4, "proposé") + 0.2, "gene"]], regard: (t) => vise(t, M(4, "proposé") - 0.1, [0, 0], [0.25, 0.15])},
	},
	// 4d : il recule d'un coup sur « Gratuitement », puis petit doute
	"4d": {Malo: {
		expr: [[0, "neutre"], [M(4, "Gratuitement") - 0.02, "surpris"], [M(4, "Gratuitement") + 0.5, "neutre"]],
		taille: (t) => [-11 * pose1(t, M(4, "Gratuitement") - 0.02, 4, 0.4) + 4 * pose1(t, M(4, "Gratuitement") + 0.5), 0, 0],
		cou: (t) => [-7 * coup(t, M(4, "Gratuitement") - 0.02, 0.45), 0, 8 * pose1(t, M(4, "Gratuitement") + 0.45)],
	}},
	// 5a : elle pince le linge sur « habits » et rit ; il sourit et la suit des yeux
	"5a": {
		Sora: {expr: [[0, "sourire"], [M(5, "habits") + 0.05, "rire"]], cou: (t) => [3.5 * frisson(t, M(5, "habits") + 0.05, 0.6, 26), 0, 0], epaules: (t) => [0, 0.1 * Math.abs(frisson(t, M(5, "habits") + 0.05, 0.6, 13)), 0]},
		Malo: {expr: [[0, "neutre"], [M(5, "tes") - 0.02, "sourire"]], regard: (t) => [-0.4 + 0.12 * sin((t - T5A) * 2.2), 0.1 + 0.2 * passe(t, M(5, "étendu") - 0.2, M(5, "étendu") + 0.2) - 0.25 * passe(t, M(5, "habits"), M(5, "habits") + 0.25)]},
	},
	// 6b : la flaque d'abord, puis la tête qui monte, la goutte dans l'œil
	"6b": {Malo: {
		expr: [[0, "neutre"], [M(6, "tête") + 0.12, "soupir"], [M(6, "pleuvait") + 0.08, "douleur"]],
		regard: (t) => vise(t, M(6, "tu") - 0.2, [0, -0.85], [0, 0.8]),
		cou: (t) => [9 * (1 - passe(t, M(6, "tu") - 0.1, M(6, "tête"))) + 6 * coup(t, M(6, "pleuvait") + 0.06, 0.3), 0, 5 * frisson(t, M(6, "pleuvait") + 0.08, 0.4)],
	}},
	// 7a : tendre, puis concentrée (yeux clos, sourcils froncés) sur « mains »
	"7a": {Sora: {expr: [[0, "tendre"], [M(7, "mains") - 0.04, "rage"]], cou: (t) => [5 * pose1(t, M(7, "mains") - 0.02), 0, 0]}},
	// 7c : choqué, puis les yeux fuient, les épaules au cou
	"7c": {Malo: {
		expr: [[0, "choque"], [T7C + 0.22, "gene"]],
		regard: (t) => vise(t, T7C + 0.28, [0, 0], [-0.75, -0.45]),
		epaules: (t) => [0, 0.2 * pose1(t, T7C + 0.3, 3, 0.4), 0],
		cou: (t) => [-6 * coup(t, T7C, 0.3) + 4 * pose1(t, T7C + 0.35), 0, 0],
	}},
	// 8a : il plisse, le sourcil monte sur « question »
	"8a": {Nao: {
		expr: [[0, "mepris"], [M(8, "question") - 0.05, "moqueur"]],
		regard: (t) => vise(t, M(8, "question") - 0.15, [0.35, -0.2], [0, 0.05]),
		cou: (t) => [-6 * pose1(t, M(8, "question") - 0.02), 0, 5 * pose1(t, M(8, "question"))],
	}},
	// 9a : colère, cri sur « loyer » (yeux ouverts, bouche grande), puis dents serrées
	"9a": {Nao: {
		// sur « loyer … retard » : les syllabes fortes montrent la grande bouche de l'expression « cri » (la bouche qui parle ne s'ouvre qu'en petit « o »)
		gain: (t) => (t > M(9, "loyer") - 0.04 && t < M(9, "retard") + 0.26 ? (en("nao", t) > 0.3 ? 0 : 1) : 1.3),
		expr: [[0, "colere"], [M(9, "loyer") - 0.04, "cri"], [M(9, "retard") + 0.26, "rage"]],
		regard: (t) => vise(t, M(9, "loyer") - 0.14, [0.25, -0.15], [0, 0.1]),
		cou: (t) => [-8 * coup(t, M(9, "loyer"), 0.45), 7 * sin((t - M(9, "loyer")) * 11) * Math.exp(-Math.max(0, t - M(9, "loyer")) * 2.2) * passe(t, M(9, "loyer"), M(9, "loyer") + 0.1), 0],
		taille: (t) => [6 * pose1(t, M(9, "loyer") - 0.05), 0, 0],
	}},
	// 9b : surprise, sourire coupable, regard qui fuit
	"9b": {Sora: {
		expr: [[0, "surpris"], [M(9, "toi") - 0.04, "sourire"], [M(9, "gratuitement") + 0.05, "gene"]],
		regard: (t) => vise(t, M(9, "gratuitement") - 0.08, [0, 0], [0.8, -0.35]),
		epaules: (t) => [0, 0.12 * pose1(t, M(9, "gratuitement")), 0],
	}},
	// 10a : Malo concentré puis fier ; Sora joie, Nao méfiant puis impressionné, décalés de 0,2 s
	"10a": {
		Malo: {expr: [[0, "determine"], [M(10, "site") - 0.03, "sourire"]], regard: (t) => vise(t, M(10, "site") - 0.1, [0, -0.6], [0, -0.05]), cou: (t) => [-6 * pose1(t, M(10, "site")), 0, 4 * pose1(t, M(10, "site") + 0.05)]},
		Sora: {expr: [[0, "surpris"], [M(10, "site") + 0.17, "joie"]], cou: (t) => [-5 * pose1(t, M(10, "site") + 0.17), 0, 0], epaules: (t) => [0, 0.12 * coup(t, M(10, "site") + 0.17, 0.5), 0]},
		Nao: {expr: [[0, "mepris"], [M(10, "site") + 0.37, "surpris"]], cou: (t) => [-7 * pose1(t, M(10, "site") + 0.37), 0, 0]},
	},
	// 12a : elle lutte contre le sommeil
	"12a": {Sora: {expr: sommeil().expr, ouverts: false, cou: (t) => [7 * coup(t, sommeil().a, 0.5) + 9 * coup(t, sommeil().b, 0.6) + 4 * pose1(t, sommeil().b + 0.4), 0, 0]}},
	// 12b : il se fige, yeux ronds, puis sourit
	"12b": {Malo: {expr: [[0, "neutre"], [M(12, "épaule") - 0.04, "surpris"], [M(12, "tienne") - 0.02, "sourire"]], ouverts: false, regard: (t) => vise(t, M(12, "épaule") - 0.12, [-0.1, 0], [-0.6, -0.3])}},
	// 13a : les yeux descendent, inquiet sur « gelés »
	"13a": {Malo: {expr: [[0, "neutre"], [M(13, "gelés") - 0.04, "triste"]], regard: (t) => vise(t, M(13, "doigts") - 0.05, [-0.35, -0.2], [-0.3, -0.85]), cou: (t) => [3.5 * pose1(t, M(13, "gelés")), 0, 0]}},
	// 13c : il hésite, puis tendre
	"13c": {Malo: {
		expr: [[0, "gene"], [M(13, "pas") - 0.1, "tendre"]],
		regard: (t) => (t < M(13, "ne") ? vise(t, M(13, "pour"), [-0.6, -0.2], [0.25, -0.1]) : vise(t, M(13, "ne"), [0.25, -0.1], [-0.6, -0.25])),
		cou: (t) => [3 * pose1(t, M(13, "pas")), 3.5 * coup(t, M(13, "pour") - 0.05, 0.5), 0],
	}},
	// 14a : un œil s'ouvre avant l'autre, puis joie et tendresse (espiègle et gentille)
	"14a": {
		Sora: {
			expr: [[0, "fermes"], [M(14, "raté") - 0.3, "clin"], [M(14, "raté") + 0.2, "joie"], [M(14, "hein") - 0.08, "tendre"]],
			regard: (t) => vise(t, M(14, "raté") - 0.22, [0, 0], [0.4, 0.25]),
			cou: (t) => [-3 * pose1(t, M(14, "raté") - 0.1), 2 * pose1(t, M(14, "raté") - 0.1) + 1.5 * coup(t, M(14, "hein"), 0.4), 0],
		},
		Malo: {
			expr: [[0, "surpris"], [M(14, "arrêt"), "gene"]],
			regard: (t) => vise(t, M(14, "raté") + 0.05, [-0.65, -0.3], [-0.2, 0.3]),
			cou: (t) => [3.5 * pose1(t, M(14, "raté") + 0.2), 0, 1.5 * sin(t * 2.1)],
		},
	},
	// 15a : surpris, gêné, rouge
	"15a": {Malo: {
		expr: [[0, "surpris"], [M(15, "combien") - 0.05, "gene"]],
		regard: (t) => vise(t, M(15, "combien") - 0.12, [-0.2, 0.05], [0.55, -0.3]),
	}},
	// 16a : clin d'œil sur « jamais », puis tendre
	"16a": {Sora: {expr: [[0, "fermes"], [M(16, "jamais") - 0.05, "clin"], [M(16, "endormie") + 0.15, "tendre"]], cou: (t) => [2.5 * pose1(t, M(16, "jamais")), 0, 3.5 * pose1(t, M(16, "jamais") - 0.02)]}},
	// 17a-d : joie franche ; mamie rit
	"17a": {Sora: {expr: [[0, "joie"], [M(17, "prenez") + 0.1, "rire"], [M(17, "plus"), "joie"]], ...joie(0, 2.5)}, Malo: {expr: [[0, "joie"], [M(17, "chemin"), "rire"]], ...joie(1.7, 2.5)}},
	"17b": {Mariee: {expr: [[0, "rire"]], ...joie(0.4, 2.5)}, Marie: {expr: [[0, "joie"]], ...joie(2.1, 2.5)}},
	"17c": {Malo: {expr: [[0, "joie"], [M(17, "kermesses"), "rire"]], ...joie(0, 3)}},
	"17d": {Mamie: {expr: [[0, "joie"], [M(17, "mamie") - 0.05, "rire"]], cou: (t) => [5 * frisson(t, M(17, "mamie") - 0.05, 0.6, 26), 0, 0], epaules: (t) => [0, 0.14 * Math.abs(frisson(t, M(17, "mamie") - 0.05, 0.6, 13)), 0]}},
};

// ---------------------------------------------------------------- caméra et décor
/** pluie de l'ancien plan, sauf sur la ligne de vue des visages (les traits flous de premier plan ne les cachent plus) */
const degagee = (visages: V3[], sol: number, force = 1) => ({t}: Ctx, de: V3) => <PluieForte t={t} force={force} sol={sol} rideaux colonnes={visages.map((v) => colonneRayon(de, mix3(de, v, 1.05), 1.5))} />;
const T = FP.toit, LAV = FP.laverie.O, R = FP.rue.O;

export const PLAN_A: Record<string, Partial<PlanAC>> = {
	"2b": {moussa: true},
	"3b": {moussa: true},
	// 3c : découvre de bas en haut, le sac reste cadré
	"3c": {moussa: true, vue: {de: add(R, [2.2, 1.7, 6.8]), a: add(R, [1.9, 2.4, 6.4]), vers: add(R, [1.0, 1.7, 0]), aVers: add(R, [1.0, 2.35, 0]), fov: 31}},
	"4a": {moussa: true},
	"4b": {moussa: true},
	"4d": {moussa: true, zooms: [[M(4, "Gratuitement"), 0.13]]},
	"5a": {moussa: true},
	// 5b : à la fin, la caméra bascule vite vers le sol (la flaque)
	"5b": {vue: (t, d, dur) => {const k = Math.pow(k01(d, dur - 0.2, dur), 2), u = k01(d, 0, dur);
		return {de: add(T.portail, [0, mx(1.0, 2.2, u) + 2.5 * k, mx(12.4, 11.6, u)]), vers: add(T.portail, [0, mx(3.9, 4.6, u) - 7.5 * k, 0]), fov: 58};}},
	// 6a : arrive dans le même mouvement
	"6a": {vue: (t, d, dur) => {const k = k01(d, 0, dur), a = 1 - Math.pow(1 - k01(d, 0, 0.3), 3);
		return {de: add(T.flaque, [0, mx(8, 6.8, k), 0.05]), vers: add(T.flaque, [0, 0, -3.2 * (1 - a)]), fov: 50, penche: mx(-9, 9, k)};}},
	// 6b : la montée vers le ciel plus vive ; aucune goutte floue sur son visage
	"6b": {lieu: {pluie: 0.001}, decor: (c, de) => degagee([add(T.O, [0.6, 4.65, -0.6])], -26)(c, de), vue: (t) => {const c = add(T.O, [0.6, 4.65, -0.6]), u = passe(t, M(6, "il") - 0.05, M(6, "il") + 0.42);
		return {de: [c[0] + 1.6, c[1] - 0.9, c[2] + 6.2 - 0.6 * passe(t, T6B, M(6, "il"))] as V3, vers: mix3(c, add(c, [-1.5, 21, -11]), u), fov: mx(33, 56, u)};}},
	"7a": {moussa: true},
	"7b": {moussa: true},
	"7c": {moussa: true},
	"8a": {moussa: true},
	"9a": {moussa: true},
	"9b": {moussa: true, lieu: {pluie: 0.001}, decor: (c, de) => degagee([add(T.O, [-4.0, 4.6, 1.0]), add(T.O, [-7.9, 4.0, -2.3])], -26)(c, de)},
	"10a": {moussa: true},
	"11a": {moussa: true},
	"12b": {moussa: true},
	"13a": {moussa: true},
	"13c": {moussa: true},
	"14a": {moussa: true},
	// 15a : très gros plan
	"15a": {zooms: [[T15A, 0.11]]},
	"16a": {moussa: true},
	"17b": {moussa: true},
	"17c": {moussa: true},
	"17d": {moussa: true},
};

// ---------------------------------------------------------------- raccords (plan-ac.md § 6) : d = t − instant de la coupe
const flouBref = (d: number, avant: number, apres: number, px: number) => {const k = cloche(d, avant, apres); return k > 0.03 ? `blur(${(px * k * k).toFixed(1)}px)` : undefined;};

export const RACCORDS_A: Raccord[] = [
	// 2c→3a : un parapluie sombre passe devant l'objectif (trois mois plus tôt)
	{t: T3A, avant: 0.16, apres: 0.17, rendu: (d) => <VoletFlou p={0.5 + d / 0.33} objet="parapluie" taille={0.92} y={0.5} flou={18} rot={-8} />},
	// 3c→4a : le sac plein cadre, puis le battant de la porte
	{t: T4A, avant: 0.18, apres: 0.22, rendu: (d) => d < 0 ? <VoletFlou p={0.5 * (1 + d / 0.18)} objet="sac" taille={0.8} y={0.55} flou={16} rot={-6} /> : <VoletFlou p={0.5 + 0.5 * (d / 0.22)} objet="battant" taille={0.7} y={0.52} flou={16} />},
	// 4b→4c : l'iris se ferme en rond de hublot ; 4c→4d : le rond devient les yeux ronds de Malo
	{t: T4C, avant: 0.14, apres: 0.14, rendu: (d) => <Rond r={d < 0 ? mx(1150, 460, entreD(d, -0.14, 0)) : mx(460, 1150, entreD(d, 0, 0.14))} y={0.5} />},
	{t: T4D, avant: 0.13, apres: 0.14, rendu: (d) => <Rond r={d < 0 ? mx(1150, 430, entreD(d, -0.13, 0)) : mx(430, 1150, entreD(d, 0, 0.14))} y={d < 0 ? 0.5 : 0.4} />},
	// 5b→6a : bascule rapide (la caméra découvre la flaque)
	{t: T6A, avant: 0.18, apres: 0.2, filtre: (d) => flouBref(d, 0.18, 0.2, 14)},
	// 6a→6b : on s'enfonce dans le bleu de la flaque, on ressort sous le ciel gris
	{t: T6B, avant: 0.18, apres: 0.16, transforme: (d) => (d < 0 ? `scale(${1 + 1.6 * entreD(d, -0.22, 0) ** 2})` : `scale(${1 + 0.25 * (1 - entreD(d, 0, 0.2))})`),
		rendu: (d, t) => <EauBleue o={d < 0 ? entreD(d, -0.1, -0.01) : 1 - entreD(d, 0, 0.12)} t={t} />},
	// 7a→7b : la lumière du rayon envahit l'image puis retombe sur le caleçon
	{t: T7B, avant: 0.14, apres: 0.18, rendu: (d) => <Envahit o={0.88 * (d < 0 ? entreD(d, -0.14, 0) : 1 - entreD(d, 0, 0.18))} x={0.5} y={d < 0 ? 0.3 : 0.45} />},
	// 9b→10a : l'ombre monte, la nuit est tombée
	{t: T10A, avant: 0.18, apres: 0.2, rendu: (d) => d < 0 ? <Ombre haut={-0.3 + 1.6 * k01(d, -0.18, 0)} /> : <Ombre bas={-0.3 + 1.6 * k01(d, 0, 0.2)} haut={1.6} />},
	// 10a→11a : on avance dans l'écran du portable
	{t: T11A, avant: 0.24, apres: 0.14, transforme: (d) => (d < 0 ? `scale(${1 + 1.5 * entreD(d, -0.24, 0) ** 2}) translate(0px, ${-560 * entreD(d, -0.24, 0)}px)` : undefined),
		rendu: (d) => <Envahit c="#7fc4ff" coeur="#f4fbff" mi="#cfe9ff" o={d < 0 ? 0.9 * entreD(d, -0.1, 0) : 0.85 * (1 - entreD(d, 0, 0.14))} y={0.55} />},
	// 11a→12a : le rectangle de l'écran s'ouvre sur la rame
	{t: T12A, avant: 0.01, apres: 0.26, rendu: (d) => d < 0 ? null : <Cadre w={mx(720, 1250, entreD(d, 0.03, 0.26))} h={mx(1220, 2150, entreD(d, 0.03, 0.26))} />},
	// 16a→17a : un balayage de lumière chaude
	{t: T17A, avant: 0.2, apres: 0.25, rendu: (d) => <><Balayage p={(d + 0.2) / 0.45} /><Envahit c="#ffdc96" o={0.32 * cloche(d, 0.14, 0.18)} x={0.55} y={0.4} /></>},
	// 17a→b→c→d : des volets (un parapluie qui se ferme, puis deux ballons)
	{t: T17B, avant: 0.17, apres: 0.17, rendu: (d) => <VoletFlou p={0.5 + d / 0.34} objet="parapluieFerme" taille={0.82} y={0.56} flou={12} rot={-22} />},
	{t: T17C, avant: 0.16, apres: 0.17, rendu: (d) => <VoletFlou p={0.5 + d / 0.33} objet="ballon" taille={0.82} y={0.5} sens={-1} flou={14} rot={8} />},
	{t: T17D, avant: 0.16, apres: 0.17, rendu: (d) => <VoletFlou p={0.5 + d / 0.33} objet="ballonJaune" taille={0.82} y={0.55} flou={14} rot={-8} />},
	// 17d→18a : la lumière s'éteint d'un cran, retour à la nuit
	{t: T18A, avant: 0.22, apres: 0.3, rendu: (d) => <Voile o={d < 0 ? 0.62 * entreD(d, -0.22, -0.1) : 0.62 * (1 - entreD(d, 0.03, 0.3))} />},
];
