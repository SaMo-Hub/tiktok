// Animation t4, couche 2 (a22 v6, 16/12/2026) : ce qui manquait à `Poses4` pour que personne ne soit jamais figé et qu'un
// pouvoir se lance avec tout le corps. Relevé image par image sur « The Black Orb » (out/t4/ref/anim-pouvoirs/) :
// - ouverture (Dg6Gv4eRhix 0-12 s) : chaque pouvoir est un métier de la ville, un plan de 0,6 à 1,2 s chacun ; la pose
//   d'arrivée est franche (bras haut, jambes écartées) et tenue avec une micro-animation ;
// - lancers : anticipation de 0,25 à 0,45 s (le corps se ramasse : genoux pliés, bras ramenés, épaules qui montent, la
//   main qui porte l'effet recule), action en 2 à 3 images (la pose finale arrive d'un coup, tout le corps s'engage : pied
//   qui avance, taille qui tourne, tête qui suit), l'effet naît à la dernière image de l'action, depuis la main ou le sol ;
//   impact = secousse et léger recul ; suivi = dépassement puis retour à une pose tenue qui vibre (foudre), ondule (eau)
//   ou tremble d'effort (terre) ;
// - foudre : poings serrés devant la poitrine 0,4 s (tension), puis bras jetés en bas et en dehors, poitrine en avant ;
//   terre : bras qui soulèvent, poings serrés, jambes écartées, le mur monte ; air : bras écartés puis poussée des deux
//   paumes ; lumière : la main monte à hauteur de tête paume en l'air, l'étoile naît quand la main arrive (i 714 → 720,
//   Dg63r) ; feu : bras armé bas derrière, la flamme s'allume dans la main pendant l'armé, puis le bras part (Dg8z53 i 321 → 333).
//
// Conventions d'angles : celles de `Angles4` (Perso4.tsx) et de `Poses4`. Tout ici renvoie des `Angles4` BRUTS (non posés au
// sol) ; poser par `poser` (Poses4) ou laisser `PersoVif4` le faire. Aucune API existante n'est modifiée.
import type {Angles4} from "./Perso4";
import {auSol, miroir, pose} from "./Poses4";

// ---------------------------------------------------------------- forme pleine, addition, mise à l'échelle
type N6 = [number, number, number, number, number, number];
type N4 = [number, number, number, number];
type N3 = [number, number, number];
type Plein = {cou: N3; brasD: N6; brasG: N6; jambeD: N4; jambeG: N4; buste: [number, number]; taille: N3; racine: N3; epaules: N3};
export type Partie = keyof Plein;
const PARTIES: Partie[] = ["cou", "brasD", "brasG", "jambeD", "jambeG", "buste", "taille", "racine", "epaules"];
const plein = (a: Angles4): Plein => {
	const b = (x?: number[]): N6 => [x?.[0] ?? 0, x?.[1] ?? 0, x?.[2] ?? 0, x?.[3] ?? 0, x?.[4] ?? 0, x?.[5] ?? 0];
	const j = (x?: number | number[]): N4 => (Array.isArray(x) ? [x[0] ?? 0, x[1] ?? 0, x[2] ?? 0, x[3] ?? 0] : [x ?? 0, 0, 0, 0]);
	return {cou: [a.cou?.[0] ?? 0, a.cou?.[1] ?? 0, a.cou?.[2] ?? 0], brasD: b(a.brasD), brasG: b(a.brasG), jambeD: j(a.jambeD), jambeG: j(a.jambeG),
		buste: [a.buste?.[0] ?? 0, a.buste?.[1] ?? 0], taille: [a.taille?.[0] ?? 0, a.taille?.[1] ?? 0, a.taille?.[2] ?? 0],
		racine: [a.racine?.[0] ?? 0, a.racine?.[1] ?? 0, a.racine?.[2] ?? 0], epaules: [a.epaules?.[0] ?? 0, a.epaules?.[1] ?? 0, a.epaules?.[2] ?? 0]};
};
const versA = (p: Plein): Angles4 => ({...p});
const zip = (a: Angles4, b: Angles4, f: (x: number, y: number) => number, parties: readonly Partie[] = PARTIES): Angles4 => {
	const A = plein(a), B = plein(b), R = plein(a) as unknown as Record<Partie, number[]>;
	for (const c of parties) R[c] = (A[c] as number[]).map((v, i) => f(v, (B[c] as number[])[i]));
	return versA(R as unknown as Plein);
};
/** a + b, composante par composante (couche additive : vie, secousse, tremblement). `parties` limite l'ajout. */
export const ajouter = (a: Angles4, b: Angles4, parties: readonly Partie[] = PARTIES): Angles4 => zip(a, b, (x, y) => x + y, parties);
/** a × k (amplitude d'une couche additive). */
export const echelle = (a: Angles4, k: number): Angles4 => zip(a, {}, (x) => x * k);
/** Mélange a → b (k peut sortir de [0, 1] : dépassement). */
export const mix = (a: Angles4, b: Angles4, k: number, parties: readonly Partie[] = PARTIES): Angles4 => zip(a, b, (x, y) => x + (y - x) * k, parties);
/** Remplace les parties `parties` de a par celles de b. */
export const prendre = (a: Angles4, b: Angles4, parties: readonly Partie[]): Angles4 => mix(a, b, 1, parties);
/** Après une couche additive sur une pose déjà posée au sol : corrige seulement la hauteur (le décalage que la couche
 *  a introduit), sans toucher au décalage voulu de la pose d'origine (assis sur une chaise, porté, en l'air). */
export const reposer = (avant: Angles4, apres: Angles4): Angles4 => {
	const p = plein(apres), d = auSol(apres) - auSol(avant);
	return {...apres, racine: [p.racine[0] + d, p.racine[1], p.racine[2]]};
};

// ---------------------------------------------------------------- courbes et ressorts
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const S = Math.sin, C = Math.cos, PI2 = Math.PI * 2;
/** Courbes d'accélération (x de 0 à 1). `doux` = lent-rapide-lent, `sortie` = départ franc et fin douce (arrivée d'une
 *  anticipation, caméra), `entree` = accélère jusqu'au bout (action qui frappe : la vitesse est maximale à l'impact),
 *  `claque` = entrée très raide (action en 2 images). */
export const COURBES = {
	lin: (x: number) => x,
	doux: (x: number) => x * x * (3 - 2 * x),
	sortie: (x: number) => 1 - Math.pow(1 - x, 3),
	entree: (x: number) => x * x * x,
	claque: (x: number) => x * x * x * x,
	douce2: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
} as const;
export type Courbe = keyof typeof COURBES | "ressort";
/** Ressort amorti 0 → 1 en temps réel (s) : fréquence `f` (Hz), amortissement `z` (0,3 ≈ 35 % de dépassement, 0,6 ≈ 5 %). */
export const ressortT = (s: number, f = 3.2, z = 0.35) => {
	if (s <= 0) return 0;
	const w = PI2 * f, wd = w * Math.sqrt(1 - z * z);
	return 1 - Math.exp(-z * w * s) * (C(wd * s) + (z * w / wd) * S(wd * s));
};
/** Secousse amortie (impact) : 0 au départ, oscille et s'éteint. */
export const choc = (u: number, f = 9, amort = 7) => (u <= 0 ? 0 : Math.exp(-u * amort) * S(u * PI2 * f * 0.5));
/** Bruit lisse déterministe (somme de sinus incommensurables), de -1 à 1 environ. */
export const bruit = (t: number, g = 0) => (S(t * 1.13 + g * 1.7) * 0.5 + S(t * 2.71 + g * 3.1) * 0.3 + S(t * 4.37 + g * 0.43) * 0.2);
/** Tremblement nerveux (foudre, effort) : bruit rapide. */
export const tremble = (t: number, g = 0, f = 1) => bruit(t * 9 * f, g) * 0.7 + S(t * 61 * f + g) * 0.3;
const hash = (n: number) => {const x = S(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x);};

export type Cle = {u: number; a: Angles4 | ((u: number) => Angles4); d?: number; c?: Courbe; f?: number; z?: number};
/** Enchaîne des poses-clés : la clé i commence sa transition à `u` (s), en `d` s le long de la courbe `c` (défaut `doux`
 *  sur 0,25 s), ou par un ressort (`c: "ressort"`, `f`, `z` : dépassement puis retour, durée libre). Fondu en cascade
 *  comme `enchainer` (les cycles de la clé précédente continuent pendant la transition) ; rien n'est posé au sol. */
export const cles = (u: number, liste: Cle[]): Angles4 => {
	const val = (k: Cle) => (typeof k.a === "function" ? k.a(u - k.u) : k.a);
	let a = val(liste[0]);
	for (let i = 1; i < liste.length; i++) {
		const k = liste[i];
		if (u < k.u) break;
		const x = k.c === "ressort" ? ressortT(u - k.u, k.f, k.z) : COURBES[k.c ?? "doux"](cl((u - k.u) / (k.d ?? 0.25)));
		a = mix(a, val(k), x);
	}
	return a;
};
/** Retards du chevauchement (s) : le bassin et les jambes mènent, la taille suit, puis les bras, la tête, enfin les poignets
 *  (le bout de la chaîne arrive le dernier et dépasse le plus : chevauchement et suivi). */
export const RETARDS = {taille: 0.012, bras: 0.035, cou: 0.06, poignet: 0.075};
/** Évalue un geste (fonction du temps) avec chevauchement des parties du corps. */
export const chevaucher = (geste: (u: number) => Angles4, u: number, r: Partial<typeof RETARDS> = {}): Angles4 => {
	const R = {...RETARDS, ...r};
	const P0 = plein(geste(u)), Pt = plein(geste(u - R.taille)), Pb = plein(geste(u - R.bras)), Pc = plein(geste(u - R.cou)), Pw = plein(geste(u - R.poignet));
	const bras = (k: "brasD" | "brasG"): N6 => [Pb[k][0], Pb[k][1], Pb[k][2], Pb[k][3], Pw[k][4], Pw[k][5]];
	return versA({...P0, taille: Pt.taille, buste: Pt.buste, epaules: Pb.epaules, brasD: bras("brasD"), brasG: bras("brasG"), cou: Pc.cou});
};

// ---------------------------------------------------------------- vivant : personne n'est jamais immobile
export type Humeur = "calme" | "attentif" | "nerveux" | "fier" | "las" | "joyeux" | "triste" | "tendu";
type ReglageHumeur = {amp: number; vit: number; regards: number; periode: number; poids: number; dos: number; menton: number; epaules: number; rebond: number; tremble: number};
const HUMEURS: Record<Humeur, ReglageHumeur> = {
	calme: {amp: 1, vit: 1, regards: 1, periode: 2.8, poids: 1, dos: 0, menton: 2, epaules: 0, rebond: 0, tremble: 0},
	attentif: {amp: 0.8, vit: 1.1, regards: 0.45, periode: 1.9, poids: 0.7, dos: 1, menton: 0, epaules: 0, rebond: 0, tremble: 0},
	nerveux: {amp: 1.25, vit: 1.6, regards: 1.3, periode: 1.3, poids: 1.2, dos: 2, menton: 3, epaules: 0.05, rebond: 0, tremble: 0.5},
	fier: {amp: 0.9, vit: 0.8, regards: 0.8, periode: 3.4, poids: 1.1, dos: -4, menton: -6, epaules: -0.02, rebond: 0, tremble: 0},
	las: {amp: 1.1, vit: 0.7, regards: 0.7, periode: 3.8, poids: 1.6, dos: 5, menton: 8, epaules: -0.05, rebond: 0, tremble: 0},
	joyeux: {amp: 1.2, vit: 1.25, regards: 1.1, periode: 2.2, poids: 1, dos: -2, menton: -2, epaules: 0, rebond: 1, tremble: 0},
	triste: {amp: 0.7, vit: 0.6, regards: 0.4, periode: 4, poids: 0.8, dos: 6, menton: 14, epaules: -0.04, rebond: 0, tremble: 0},
	tendu: {amp: 0.9, vit: 1.4, regards: 1.2, periode: 1.5, poids: 0.5, dos: 2, menton: 2, epaules: 0.07, rebond: 0, tremble: 1},
};
export const HUMEURS_LISTE = Object.keys(HUMEURS) as Humeur[];
/** Regard qui change de cible par saccades : cibles tirées au hasard (graine), passage en ~0,25 s avec dépassement. */
const cibles = (t: number, g: number, P: number, amp: number): {yaw: number; pitch: number; ex: number; ey: number} => {
	const tt = t + g * 1.37, k = Math.floor(tt / P), dans = tt - k * P;
	const cible = (n: number) => ({yaw: (hash(n * 3.1 + g) - 0.5) * 2 * 24 * amp, pitch: (hash(n * 5.7 + g * 2) - 0.5) * 2 * 7 * amp});
	const deb = hash(k * 1.9 + g * 0.7) * P * 0.45, a = cible(k - 1), b = cible(k);
	const kk = ressortT(dans - deb, 2.4, 0.42), ko = ressortT(dans - deb + 0.07, 3.5, 0.5);   // les yeux partent un peu avant la tête
	return {yaw: a.yaw + (b.yaw - a.yaw) * kk, pitch: a.pitch + (b.pitch - a.pitch) * kk, ex: (a.yaw + (b.yaw - a.yaw) * ko) / 34, ey: -(a.pitch + (b.pitch - a.pitch) * ko) / 20};
};
/** Couche « vivant » (additive) : respiration (taille, épaules), poids qui passe d'une jambe à l'autre (bassin qui bascule,
 *  genou libre qui plie, buste qui compense), tête qui regarde ailleurs par saccades (les yeux d'abord), épaules et bras qui
 *  suivent en retard, poignets, petits haussements (nerveux), tremblement (tendu). Subtile mais jamais nulle.
 *  `g` = graine (deux personnages n'ont jamais le même rythme), `humeur` règle amplitude, vitesse et posture.
 *  Renvoie l'ajout d'angles (`a`) et le regard des yeux (`regard`, à donner à Perso4 quand le plan n'en impose pas). */
export const vie4 = (t: number, g: number, humeur: Humeur = "calme", o: {amp?: number; regards?: number; poids?: number} = {}) => {
	const H = HUMEURS[humeur], A = H.amp * (o.amp ?? 1), v = H.vit;
	const tt = t * v + g * 3.3;
	// respiration (≈ 0,28 Hz au calme)
	const souffle = S(tt * PI2 * 0.28);
	// poids : créneau adouci (on tient sur une jambe, puis on bascule en ~0,6 s)
	const per = 4.6 + hash(g) * 2.4, ph = S((tt / per) * PI2 + g), w = Math.tanh(ph * 3.2) / Math.tanh(3.2) * H.poids * (o.poids ?? 1);
	const wl = Math.tanh(S(((tt - 0.18) / per) * PI2 + g) * 3.2) / Math.tanh(3.2) * H.poids * (o.poids ?? 1);   // bras en retard sur le bassin
	const libreG = Math.max(0, w), libreD = Math.max(0, -w);
	// tête
	const r = cibles(t * v, g, H.periode, A * H.regards * (o.regards ?? 1));
	const tr = H.tremble ? tremble(t, g, 1.2) * H.tremble : 0;
	const rebond = H.rebond ? Math.abs(S(tt * PI2 * 1.1)) * H.rebond : 0;
	const hausse = H.epaules > 0.04 ? Math.max(0, S(tt * 0.9 + g) - 0.85) * 4 : 0;
	const brasLibre = (c: number, sw: number): number[] => [2.5 + 2.2 * sw * c + 1.2 * bruit(tt * 0.7, g + c), 1.5 + 1.2 * bruit(tt * 0.5, g + 2 * c), 5 + 3 * bruit(tt * 0.6, g + 5 * c), 0, 4 + 5 * bruit(tt * 0.8, g + 7 * c)];
	const a: Angles4 = {
		racine: [-0.04 * rebond, 0.6 * souffle * A, -2.6 * w * A],
		jambeD: [-5 * libreD * A, 11 * libreD * A, 2 * libreD * A, -2.4 * w * A],
		jambeG: [-5 * libreG * A, 11 * libreG * A, 2 * libreG * A, 2.4 * w * A],
		taille: [H.dos + 1.1 * souffle * A + tr * 0.6, 3.4 * w * A, 2.2 * bruit(tt * 0.4, g + 9) * A],
		epaules: [0, (0.022 * (souffle * 0.5 + 0.5) + H.epaules + hausse * 0.06) * A, 0],
		cou: [H.menton + r.pitch - 0.8 * souffle * A + tr, r.yaw, 3 * bruit(tt * 0.35, g + 4) * A - 1.6 * w * A],
		brasD: brasLibre(-1, wl).map((x) => x * A) as Angles4["brasD"],
		brasG: brasLibre(1, -wl).map((x) => x * A) as Angles4["brasG"],
	};
	return {a, regard: [cl(r.ex, -0.8, 0.8), cl(r.ey, -0.5, 0.5)] as [number, number]};
};
/** Raccourci : seulement les angles de `vie4`. */
export const vivant = (t: number, g: number, humeur: Humeur = "calme", o?: Parameters<typeof vie4>[3]) => vie4(t, g, humeur, o).a;
/** Jeux de parties pour la couche vivante : debout (tout), assis (pas de jambes ni de bassin), haut (buste, bras, tête),
 *  tete (regards seulement), souffle (respiration seule, pendant un geste). */
export const VIF = {
	debout: PARTIES,
	assis: ["cou", "brasD", "brasG", "taille", "epaules"] as Partie[],
	haut: ["cou", "taille", "epaules"] as Partie[],
	tete: ["cou"] as Partie[],
	souffle: ["taille", "epaules"] as Partie[],
	marche: ["cou", "epaules"] as Partie[],
	/** Tout sauf les bras (a24 v4) : bassin, jambes, taille et tête vivent pendant que les bras jouent un geste. */
	corps: ["cou", "jambeD", "jambeG", "buste", "taille", "racine", "epaules"] as Partie[],
};

// ---------------------------------------------------------------- lancers de pouvoir
export type Element = "feu" | "eau" | "terre" | "foudre" | "lumiere" | "air";
export type OptionsLancer = {
	/** -1 = de la main gauche (miroir). */ cote?: 1 | -1;
	/** Pose de départ (repos par défaut). */ depart?: Angles4;
	/** Secondes après l'impact avant de revenir au départ (défaut : on tient). */ tenue?: number;
	/** Variante du geste (voir chaque lancer). */ variante?: string;
	/** Amplitude 0…1 (petits gestes du quotidien : 0,6). */ force?: number;
};
const REPOS: Angles4 = {brasD: [3, 3, 8, 0, 4], brasG: [3, 3, 8, 0, 4], cou: [2, 0, 0]};
/** Pose de départ de base d'un lancer. */
const dep = (o: OptionsLancer) => o.depart ?? REPOS;
/** Construit un lancer : clés (départ, anticipation, action, impact/ressort, tenue), retour éventuel, puis chevauchement,
 *  secousse d'impact et miroir. `u` = temps depuis l'impact (négatif pendant l'anticipation). */
const lancer = (u: number, o: OptionsLancer, antic: number, liste: (base: Angles4) => Cle[], suivi?: (u: number) => Angles4, recul = 1): Angles4 => {
	const base = dep(o), F = o.force ?? 1;
	const geste = (x: number) => {
		const ks: Cle[] = [{u: -99, a: base}, ...liste(base)];
		if (o.tenue !== undefined) ks.push({u: o.tenue, a: base, c: "ressort", f: 2.2, z: 0.55});
		let a = cles(x, ks);
		if (suivi && x > 0 && (o.tenue === undefined || x < o.tenue + 0.3)) a = ajouter(a, echelle(suivi(x), o.tenue !== undefined ? 1 - cl((x - o.tenue) / 0.3) : 1));
		return F === 1 ? a : mix(base, a, F);
	};
	let a = u < -antic - 0.2 ? base : chevaucher(geste, u);
	// impact : recul du corps et de la tête (secousse amortie)
	if (u > 0 && u < 0.7) {const s = choc(u, 8, 7) * recul * F; a = ajouter(a, {racine: [0, -5 * s, 0], cou: [-6 * s, 0, 0], taille: [-3 * s, 0, 0]});}
	return o.cote === -1 ? miroir(a) : a;
};

/** Feu : bras droit armé bas derrière (la flamme s'allume dans la main), bras gauche qui vise, poids sur la jambe arrière,
 *  puis coup droit vers l'avant, paume ouverte, pied gauche qui avance, taille qui tourne, tête qui suit ; tenue bras tendu.
 *  Variante `forge` : le même geste vers le bas (dans un foyer), plus court. */
export const lancerFeu = (u: number, o: OptionsLancer = {}) => {
	const forge = o.variante === "forge";
	return lancer(u, o, 0.45, () => [
		{u: -0.45, d: 0.28, c: "sortie", a: forge
			? {brasD: [-24, 14, 80, 10, 30], brasG: [20, 20, 40], taille: [-4, 2, -18], racine: [0, -4, 0], jambeD: [8, 20, 0, 6], jambeG: [-16, 22, 0, 8], cou: [6, 14, 0]}
			: {brasD: [-32, 16, 78, 10, 28], brasG: [64, 6, 30, 0, 0], taille: [-3, 2, -22], racine: [0, -6, 0], jambeD: [10, 28, 0, 6], jambeG: [-24, 32, 0, 8], cou: [0, 18, 0], epaules: [0, 0.05, 0]}},
		{u: -0.16, d: 0.09, c: "doux", a: {...(forge ? {brasD: [-30, 14, 86, 10, 34], brasG: [22, 20, 44]} : {brasD: [-38, 18, 84, 10, 32], brasG: [66, 6, 28, 0, 0]}), taille: [-4, 2, -26], racine: [0, -7, 0], jambeD: [12, 32, 0, 6], jambeG: [-24, 34, 0, 8], cou: [0, 20, 0], epaules: [0, 0.07, 0]} as Angles4},
		{u: -0.07, d: 0.07, c: "entree", a: forge
			? {brasD: [48, -4, 18, 0, -30], brasG: [10, 30, 50], taille: [14, 0, 16], racine: [0, 10, 0], jambeD: [20, 8, 0, 6], jambeG: [-30, 34, 0, 8], cou: [10, -6, 0]}
			: {brasD: [94, -6, 2, 0, -52], brasG: [14, 36, 62], taille: [8, 0, 24], racine: [0, 10, 0], jambeD: [26, 4, 0, 6], jambeG: [-42, 30, 0, 8], cou: [-8, -10, 0]}},
		{u: 0, c: "ressort", f: 3.6, z: 0.32, a: forge
			? {brasD: [42, -4, 22, 0, -26], brasG: [12, 26, 46], taille: [12, 0, 12], racine: [0, 8, 0], jambeD: [18, 8, 0, 6], jambeG: [-28, 32, 0, 8], cou: [10, -4, 0]}
			: {brasD: [86, -4, 8, 0, -42], brasG: [18, 30, 58], taille: [5, 0, 17], racine: [0, 5, 0], jambeD: [22, 6, 0, 6], jambeG: [-38, 30, 0, 8], cou: [-5, -8, 0]}},
	], (x) => ({brasD: [1.2 * tremble(x, 1), 0.8 * tremble(x, 2), 0, 0, 2 * tremble(x, 3)], taille: [0, 0, 1.5 * S(x * 2.1)]}));
};
/** Eau : `vague` (défaut) = on se penche, bras bas derrière, puis les deux bras montent en arc devant (la vague monte avec
 *  eux), dos cambré, regard en haut ; tenue qui ondule. `verse` = une main tendue en avant vers le bas (remplir un seau,
 *  arroser), l'autre sur la hanche, le poignet qui ondule. */
export const lancerEau = (u: number, o: OptionsLancer = {}) => {
	if (o.variante === "verse") return lancer(u, o, 0.35, () => [
		{u: -0.35, d: 0.22, c: "sortie", a: {brasD: [34, 8, 70, 0, 30], brasG: [14, 30, 80, 70, 10], taille: [-2, -3, -8], cou: [6, 6, 0], jambeD: [-4, 6, 0, 4], jambeG: [6, 4, 0, 4]}},
		{u: -0.12, d: 0.14, c: "doux", a: {brasD: [64, -6, 12, 0, -34], brasG: [16, 30, 82, 70, 10], taille: [8, 0, 8], racine: [0, 5, 0], cou: [16, -4, 4], jambeD: [-14, 12, 0, 4], jambeG: [10, 6, 0, 4]}},
		{u: 0.02, c: "ressort", f: 2.4, z: 0.45, a: {brasD: [60, -6, 16, 0, -30], brasG: [16, 30, 82, 70, 10], taille: [7, 0, 6], racine: [0, 4, 0], cou: [18, -4, 6], jambeD: [-12, 12, 0, 4], jambeG: [8, 6, 0, 4]}},
	], (x) => ({brasD: [3 * S(x * 5.2), 2 * S(x * 3.1), 4 * S(x * 5.2 + 1), 0, 9 * S(x * 5.2 + 1.8)], taille: [0, 1.5 * S(x * 2.6), 0]}), 0.3);
	return lancer(u, o, 0.5, () => [
		{u: -0.5, d: 0.3, c: "sortie", a: {brasD: [-26, 24, 34, 0, -20], brasG: [-26, 24, 34, 0, -20], taille: [12, 0, 0], racine: [0, 6, 0], jambeD: [-18, 36, 0, 8], jambeG: [-6, 30, 0, 8], cou: [12, 0, 0], epaules: [0, -0.03, 0]}},
		{u: -0.2, d: 0.2, c: "douce2", a: {brasD: [128, 18, 20, 0, -40], brasG: [122, 22, 24, 0, -40], taille: [-9, 0, 0], racine: [0, -5, 0], jambeD: [-6, 4, 0, 6], jambeG: [4, 4, 0, 6], cou: [-20, 0, 0], epaules: [0, 0.05, 0]}},
		{u: 0, c: "ressort", f: 2.2, z: 0.4, a: {brasD: [112, 26, 30, 0, -30], brasG: [108, 28, 32, 0, -30], taille: [-6, 0, 0], racine: [0, -3, 0], jambeD: [-6, 6, 0, 6], jambeG: [4, 6, 0, 6], cou: [-13, 0, 0]}},
	], (x) => ({brasD: [6 * S(x * 5.6), 4 * S(x * 5.6 + 1), 6 * S(x * 5.6 + 2), 0, 10 * S(x * 5.6 + 2.6)], brasG: [-6 * S(x * 5.6), 4 * S(x * 5.6 + 2), 6 * S(x * 5.6 + 3), 0, 10 * S(x * 5.6 + 3.6)], taille: [1.5 * S(x * 2.8), 2 * S(x * 2.8 + 1), 0], cou: [0, 3 * S(x * 1.4), 0]}), 0.5);
};
/** Terre : `souleve` (défaut, le maçon) = accroupi jambes écartées, paumes vers le ciel au ras du sol, puis on se redresse
 *  en hissant les deux poings jusqu'au-dessus de la tête (le mur monte avec eux) ; tenue qui tremble d'effort.
 *  `frappe` = genou levé et poings en l'air, puis pied abattu et poings vers le sol (le sol se fend) ; grosse secousse. */
export const lancerTerre = (u: number, o: OptionsLancer = {}) => {
	if (o.variante === "frappe") return lancer(u, o, 0.55, () => [
		{u: -0.55, d: 0.32, c: "sortie", a: {jambeD: [-66, 80, 10, 8], jambeG: [4, 14, 0, 8], brasD: [152, 22, 48, 0, 0], brasG: [146, 22, 52, 0, 0], taille: [-9, 4, 0], racine: [0, -4, 0], cou: [-8, 0, 0], epaules: [0, 0.06, 0]}},
		{u: -0.08, d: 0.08, c: "claque", a: {jambeD: [-26, 42, 0, 14], jambeG: [14, 38, 0, 12], brasD: [42, 14, 18, 0, 0], brasG: [38, 14, 20, 0, 0], taille: [18, 0, 0], racine: [0, 14, 0], cou: [-16, 0, 0]}},
		{u: 0, c: "ressort", f: 3.2, z: 0.4, a: {jambeD: [-24, 36, 0, 14], jambeG: [12, 34, 0, 12], brasD: [34, 22, 56, 10, 0], brasG: [30, 22, 58, 10, 0], taille: [10, 0, 0], racine: [0, 8, 0], cou: [-10, 0, 0]}},
	], (x) => ({brasD: [1.5 * tremble(x, 4), 0, 2 * tremble(x, 5)], brasG: [1.5 * tremble(x, 6), 0, 2 * tremble(x, 7)]}), 2.2);
	return lancer(u, o, 0.5, () => [
		{u: -0.5, d: 0.3, c: "sortie", a: {jambeD: [-34, 62, 0, 16], jambeG: [-34, 62, 0, 16], brasD: [24, 28, 46, 0, -48], brasG: [24, 28, 46, 0, -48], taille: [16, 0, 0], racine: [0, 4, 0], cou: [4, 0, 0], epaules: [0, -0.02, 0]}},
		{u: -0.16, d: 0.18, c: "douce2", a: {jambeD: [-12, 20, 0, 14], jambeG: [-12, 20, 0, 14], brasD: [146, 14, 46, 0, 6], brasG: [142, 14, 48, 0, 6], taille: [-8, 0, 0], racine: [0, -5, 0], cou: [-18, 0, 0], epaules: [0, 0.08, 0]}},
		{u: 0.02, c: "ressort", f: 2.8, z: 0.38, a: {jambeD: [-14, 24, 0, 14], jambeG: [-14, 24, 0, 14], brasD: [134, 16, 56, 0, 4], brasG: [130, 16, 58, 0, 4], taille: [-6, 0, 0], racine: [0, -3, 0], cou: [-14, 0, 0], epaules: [0, 0.06, 0]}},
	], (x) => ({brasD: [2 * tremble(x, 4, 0.8), 0.8 * tremble(x, 1), 2.5 * tremble(x, 5, 0.8)], brasG: [2 * tremble(x, 6, 0.8), 0.8 * tremble(x, 2), 2.5 * tremble(x, 7, 0.8)], taille: [1.2 * tremble(x, 8, 0.6), 0, 0]}), 1.4);
};
/** Foudre : `eclate` (défaut) = poings serrés devant la poitrine, coudes écartés, épaules montées, la tension vibre de plus
 *  en plus fort, puis les bras sont jetés en bas et en dehors, poitrine en avant, tête rejetée ; tenue qui crépite. */
export const lancerFoudre = (u: number, o: OptionsLancer = {}) => {
	const charge = u < 0 && u > -0.45 ? cl((u + 0.45) / 0.4) : 0;
	const vib = charge * 3.5 * tremble(u, 11, 1.6);
	const a = lancer(u, o, 0.45, () => [
		{u: -0.45, d: 0.22, c: "sortie", a: {brasD: [46, 34, 118, 24, 24], brasG: [46, 34, 118, 24, 24], epaules: [0.12, 0.1, 0.1], taille: [9, 0, 0], racine: [0, 4, 0], jambeD: [-12, 24, 0, 8], jambeG: [-8, 20, 0, 8], cou: [12, 0, 0]}},
		{u: -0.05, d: 0.05, c: "claque", a: {brasD: [30, 78, 6, 0, -14], brasG: [30, 78, 6, 0, -14], epaules: [0, -0.02, 0], taille: [-13, 0, 0], racine: [0, -6, 0], jambeD: [-6, 12, 0, 15], jambeG: [-4, 12, 0, 15], cou: [-20, 0, 0]}},
		{u: 0, c: "ressort", f: 4.6, z: 0.28, a: {brasD: [26, 70, 10, 0, -10], brasG: [26, 70, 10, 0, -10], taille: [-9, 0, 0], racine: [0, -4, 0], jambeD: [-6, 14, 0, 14], jambeG: [-4, 14, 0, 14], cou: [-14, 0, 0]}},
	], (x) => ({brasD: [2.4 * tremble(x, 1, 2), 2 * tremble(x, 2, 2), 3 * tremble(x, 3, 2)], brasG: [2.4 * tremble(x, 4, 2), 2 * tremble(x, 5, 2), 3 * tremble(x, 6, 2)], cou: [1.2 * tremble(x, 7, 2), 0, 1 * tremble(x, 8, 2)], taille: [0.8 * tremble(x, 9, 2), 0, 0]}), 0.6);
	return ajouter(a, {brasD: [vib, vib * 0.6, vib], brasG: [-vib, vib * 0.6, -vib], cou: [vib * 0.5, 0, vib * 0.4]});
};
/** Foudre en course (le livreur) : course rapide, corps penché, bras rejetés en arrière, tête en avant, crépitement. */
export const courseFoudre = (t: number, o: {phase?: number} = {}): Angles4 => {
	const c = pose("courir", t, {vitesse: 1.7, sol: false, phase: o.phase});
	return ajouter(prendre(c, {brasD: [-58, 18, 20, 0, 10], brasG: [-58, 18, 20, 0, 10], cou: [-16, 0, 0]}, ["brasD", "brasG", "cou"]),
		{racine: [0, 14, 0], brasD: [2 * tremble(t, 1, 2), 0, 3 * tremble(t, 2, 2)], brasG: [2 * tremble(t, 3, 2), 0, 3 * tremble(t, 4, 2)], cou: [tremble(t, 5, 2), 0, 0]});
};
/** Lumière : `paume` (défaut) = la main descend un peu, le poignet s'arme, puis la main monte à hauteur de tête, paume vers
 *  le ciel (l'étoile naît quand elle arrive), un coup d'œil vers elle ; `pichenette` = bras levé vers une lanterne, index
 *  armé, petit coup sec du poignet (l'allumeur) ; `offre` = paume ouverte devant la poitrine (Milo sur le toit). */
export const lancerLumiere = (u: number, o: OptionsLancer = {}) => {
	const v = o.variante ?? "paume";
	if (v === "pichenette") return lancer(u, o, 0.4, () => [
		{u: -0.4, d: 0.26, c: "sortie", a: {brasD: [132, -8, 34, 0, 36], brasG: [6, 8, 14], taille: [-3, 0, 6], cou: [-14, 8, 6], racine: [0, -2, 0]}},
		{u: -0.05, d: 0.05, c: "claque", a: {brasD: [140, -8, 18, 0, -44], brasG: [6, 8, 14], taille: [-2, 0, 8], cou: [-14, 8, 8], racine: [0, -1, 0]}},
		{u: 0, c: "ressort", f: 3.4, z: 0.4, a: {brasD: [136, -8, 22, 0, -28], brasG: [6, 8, 14], taille: [-2, 0, 7], cou: [-12, 8, 8]}},
	], undefined, 0.15);
	if (v === "offre") return lancer(u, o, 0.55, () => [
		{u: -0.55, d: 0.3, c: "sortie", a: {brasD: [30, -12, 96, 18, 40], brasG: [6, 6, 10], taille: [6, 0, 0], cou: [16, 0, 0], epaules: [0, 0.05, 0.03]}},
		{u: -0.1, d: 0.14, c: "doux", a: {brasD: [52, -18, 64, 18, -44], brasG: [6, 8, 12], taille: [-3, 0, 4], cou: [8, 0, 0], epaules: [0, 0, 0], racine: [0, -2, 0]}},
		{u: 0.04, c: "ressort", f: 2.6, z: 0.45, a: {brasD: [48, -16, 70, 18, -38], brasG: [6, 8, 12], taille: [-2, 0, 3], cou: [10, 0, 0]}},
	], (x) => ({brasD: [1.2 * S(x * 1.7), 0, 1.5 * S(x * 1.3), 0, 2 * S(x * 2.1)]}), 0.25);
	return lancer(u, o, 0.4, () => [
		{u: -0.4, d: 0.22, c: "sortie", a: {brasD: [-6, 10, 46, 10, 34], brasG: [6, 8, 12], taille: [3, 0, -4], racine: [0, 2, 0], cou: [8, -10, 0]}},
		{u: -0.12, d: 0.12, c: "sortie", a: {brasD: [62, 22, 112, 24, -58], brasG: [6, 8, 12], taille: [-3, 0, 6], racine: [0, -2, 0], cou: [-4, -14, 6]}},
		{u: 0, c: "ressort", f: 3, z: 0.4, a: {brasD: [58, 20, 108, 24, -50], brasG: [6, 8, 12], taille: [-2, 0, 5], cou: [-2, -12, 5]}},
	], (x) => ({brasD: [1.5 * S(x * 1.9), 0, 2 * S(x * 1.6), 0, 2.5 * S(x * 2.3)], cou: [0, 2 * S(x * 0.9), 0]}), 0.25);
};
/** Air : bras écartés et taille armée (le vent se lève), puis les deux paumes poussent vers l'avant, pied qui avance ;
 *  tenue = les bras tournent en cercle (ils entretiennent la tornade). */
export const lancerAir = (u: number, o: OptionsLancer = {}) => lancer(u, o, 0.45, () => [
	{u: -0.45, d: 0.28, c: "sortie", a: {brasD: [12, 82, 14, 0, 10], brasG: [12, 82, 14, 0, 10], taille: [-4, 0, -16], racine: [0, -4, 0], jambeD: [8, 24, 0, 8], jambeG: [-20, 28, 0, 8], cou: [0, 14, 0], epaules: [0, 0.04, 0]}},
	{u: -0.09, d: 0.09, c: "entree", a: {brasD: [96, 8, 10, 0, -52], brasG: [96, 8, 10, 0, -52], taille: [8, 0, 12], racine: [0, 9, 0], jambeD: [24, 6, 0, 8], jambeG: [-38, 28, 0, 8], cou: [-8, -4, 0]}},
	{u: 0, c: "ressort", f: 3.4, z: 0.36, a: {brasD: [100, 14, 18, 0, -40], brasG: [100, 14, 18, 0, -40], taille: [5, 0, 8], racine: [0, 6, 0], jambeD: [20, 8, 0, 8], jambeG: [-34, 28, 0, 8], cou: [-6, -2, 0]}},
], (x) => {const k = cl((x - 0.25) / 0.3), a = x * PI2 * 1.3; return {brasD: [9 * S(a) * k, 9 * C(a) * k, 0, 0, 4 * S(a) * k], brasG: [9 * S(a + Math.PI) * k, 9 * C(a + Math.PI) * k, 0, 0, 4 * S(a + Math.PI) * k], taille: [0, 0, 4 * S(a) * k]};}, 0.7);

/** Les lancers par élément, avec la durée d'anticipation (s) et d'où part l'effet : faire démarrer le geste à
 *  `t_impact - antic` (ou plus tôt : la pose de départ est tenue avant), faire naître l'effet à `t_impact`. */
export const LANCERS: Record<Element, {f: (u: number, o?: OptionsLancer) => Angles4; antic: number; source: "main" | "sol" | "corps" | "devant"; main: 1 | -1}> = {
	feu: {f: lancerFeu, antic: 0.45, source: "main", main: -1},
	eau: {f: lancerEau, antic: 0.5, source: "devant", main: -1},
	terre: {f: lancerTerre, antic: 0.5, source: "sol", main: -1},
	foudre: {f: lancerFoudre, antic: 0.45, source: "corps", main: -1},
	lumiere: {f: lancerLumiere, antic: 0.4, source: "main", main: -1},
	air: {f: lancerAir, antic: 0.45, source: "devant", main: -1},
};
/** Secousse de caméra conseillée à l'impact d'un élément (amplitude relative pour `chocs` des plans). */
export const SECOUSSE: Record<Element, number> = {feu: 0.7, eau: 0.3, terre: 1.2, foudre: 0.9, lumiere: 0, air: 0.5};

// ---------------------------------------------------------------- gestes de jeu (réactions, foule, dialogues)
/** Rire vivant, 3 manières selon la graine : `ventre` (mains sur le ventre, tête rejetée), `genou` (plié en avant, une main
 *  qui tape la cuisse), `pointe` (un bras pointe, l'autre tient le ventre). Secousses irrégulières, pas un sinus régulier. */
export const rireVif = (t: number, g: number, o: {manière?: "ventre" | "genou" | "pointe"; force?: number} = {}): Angles4 => {
	const m = o.manière ?? (["ventre", "genou", "pointe"] as const)[Math.floor(hash(g) * 3)], F = o.force ?? 1;
	const tt = t + g * 0.71, sac = Math.abs(S(tt * PI2 * 2.4)) * (0.6 + 0.4 * Math.abs(bruit(tt, g))), vague = S(tt * PI2 * 0.35 + g);
	let a: Angles4;
	if (m === "genou") a = {taille: [18 + 6 * vague + 4 * sac, 0, 6], racine: [0, 6, 0], brasD: [30 + 26 * Math.abs(S(tt * PI2 * 1.6)), 14, 30, 10, 10], brasG: [24, 16, 70, 70, 10], cou: [-26 + 5 * sac, 0, 6 * vague], jambeD: [-14, 18, 0, 6], jambeG: [-4, 12, 0, 6]};
	else if (m === "pointe") a = {taille: [-6 - 4 * sac, 0, 10], brasD: [84 + 3 * sac, 6, 4, 0, 4], brasG: [20 + 6 * sac, 18, 74, 80, 10], cou: [-18 + 5 * sac, -8, 4 * vague], jambeD: [-6, 8, 0, 6], jambeG: [4, 4, 0, 6]};
	else a = {taille: [-12 + 6 * sac + 3 * vague, 0, 3 * vague], brasD: [18 + 8 * sac, 18, 74, 80, 10], brasG: [18 + 8 * sac, 18, 74, 80, 10], cou: [-26 + 7 * sac, 0, 5 * vague], racine: [0, -3, 2 * vague], jambeD: [0, 6, 0, 6], jambeG: [-6, 8, 0, 6]};
	return F === 1 ? a : mix(REPOS, a, F);
};
/** Se lever d'un bond (foule qui s'enthousiasme) : on se ramasse 0,15 s, on saute presque, bras jetés en l'air en
 *  vague, puis on tient bras levés qui s'agitent. `u` = temps depuis le signal (+ retard propre à chacun). */
export const bondLeve = (u: number, g: number, depart: Angles4 = REPOS): Angles4 => {
	const agite = (x: number) => ({brasD: [150 + 10 * S(x * 9 + g), 16, 24 + 8 * S(x * 7 + g), 0, -10], brasG: [146 + 10 * S(x * 9 + g + 1.3), 16, 26 + 8 * S(x * 7 + g + 2), 0, -10], taille: [-6, 0, 3 * S(x * 4 + g)], cou: [-16, 6 * S(x * 2 + g), 0], jambeD: [-4, 6, 0, 6], jambeG: [-2, 4, 0, 6]} as Angles4);
	return chevaucher((x) => cles(x, [
		{u: -99, a: depart},
		{u: 0, d: 0.14, c: "sortie", a: {...depart, taille: [10, 0, 0], jambeD: [-20, 40, 0, 6], jambeG: [-20, 40, 0, 6], cou: [6, 0, 0], brasD: [-10, 10, 30], brasG: [-10, 10, 30]}},
		{u: 0.14, c: "ressort", f: 3, z: 0.35, a: agite},
	]), u);
};
/** Recul de surprise (élèves du premier rang) : on rentre la tête, on lève les bras devant soi, un pas en arrière, puis on
 *  reste penché en arrière, bras levés, qui tremblent un peu. */
export const recul = (u: number, g: number): Angles4 => chevaucher((x) => cles(x, [
	{u: -99, a: REPOS},
	{u: 0, d: 0.1, c: "claque", a: {racine: [0, -14, 0], brasD: [74, 12, 96, 20, 10], brasG: [64, 16, 104, 20, 10], cou: [-12, 0, 0], jambeD: [-26, 24, 0, 6], jambeG: [14, 10, 0, 6], taille: [-8, 0, 0], epaules: [0, 0.08, 0]}},
	{u: 0.1, c: "ressort", f: 2.6, z: 0.4, a: (y) => ({racine: [0, -9, 0], brasD: [62 + tremble(y, g), 14, 92, 20, 10], brasG: [56 + tremble(y, g + 1), 16, 98, 20, 10], cou: [-8, 0, 0], jambeD: [-20, 20, 0, 6], jambeG: [10, 8, 0, 6], taille: [-5, 0, 0], epaules: [0, 0.06, 0]} as Angles4)},
]), u);
/** Pointer du doigt avec anticipation (la main remonte d'abord, le bras part en 3 images, dépasse, la main tressaute)
 *  puis éclater de rire en gardant le bras tendu (Côme). `u` = temps depuis le geste. */
export const pointerRire = (u: number, g: number, tRire = 0.45): Angles4 => chevaucher((x) => cles(x, [
	{u: -99, a: REPOS},
	{u: -0.22, d: 0.16, c: "sortie", a: {brasD: [40, 10, 90, 10, 20], brasG: [6, 8, 14], taille: [-3, 0, -8], cou: [-6, 4, 0]}},
	{u: -0.06, d: 0.06, c: "entree", a: {brasD: [92, 6, 0, 0, 6], brasG: [10, 12, 20], taille: [4, 0, 14], racine: [0, 4, 0], cou: [-4, -10, 0], jambeD: [-14, 10, 0, 4]}},
	{u: 0, c: "ressort", f: 3.8, z: 0.32, a: {brasD: [86, 6, 2, 0, 4], brasG: [10, 12, 20], taille: [2, 0, 10], racine: [0, 2, 0], cou: [-2, -8, 0], jambeD: [-12, 8, 0, 4]}},
	{u: tRire, d: 0.2, c: "doux", a: (y) => prendre(rireVif(y, g, {manière: "pointe"}), {brasD: [86 + 4 * Math.abs(S(y * 14)), 6, 2, 0, 4]}, ["brasD"])},
]), u);
/** La directrice qui ordonne : menton qui se lève, inspiration (épaules), puis bras qui part vers la cible en 3 images
 *  avec dépassement ; l'autre main reste posée. `u` = temps depuis le geste (bras tendu à u = 0). */
export const ordonner = (u: number): Angles4 => chevaucher((x) => cles(x, [
	{u: -99, a: {...REPOS, brasG: [24, 4, 80, 70, 10], brasD: [24, 4, 82, 70, 10]}},
	{u: -0.35, d: 0.25, c: "sortie", a: {brasG: [24, 4, 80, 70, 10], brasD: [34, -10, 70, 30, 10], cou: [-10, -8, 0], taille: [-4, 0, -6], epaules: [0, 0.06, 0]}},
	{u: -0.07, d: 0.07, c: "entree", a: {brasG: [22, 6, 80, 70, 10], brasD: [88, -26, 0, 0, 2], cou: [2, -20, 0], taille: [3, 0, 12], racine: [0, 3, 0]}},
	{u: 0, c: "ressort", f: 3.4, z: 0.35, a: {brasG: [22, 6, 80, 70, 10], brasD: [84, -26, 2, 0, 4], cou: [4, -18, 0], taille: [2, 0, 10], racine: [0, 2, 0]}},
]), u);
/** Couture (la mère) : l'aiguille plonge, puis le bras tire le fil en arc vers le haut et le côté (rapide), revient (lent) ;
 *  cycle de 1,5 s, la tête suit le fil. Angles de bras seulement (à prendre sur une pose assise). */
export const coudre = (t: number, g = 0): Angles4 => {
	const P = 1.5, x = ((t + g * 0.37) % P) / P;
	const tire = x < 0.3 ? COURBES.sortie(x / 0.3) : x < 0.45 ? 1 : 1 - COURBES.doux((x - 0.45) / 0.55);
	return {brasD: [34 + 34 * tire, -24 + 30 * tire, 46 + 30 * tire, 10, 10 - 20 * tire], brasG: [31 + 2 * S(t * 2), -24, 50, 12, 10], cou: [24 - 8 * tire, 6 * tire, 0], taille: [8 - 2 * tire, 0, 4 * tire]};
};
/** Petite marche lasse (le pauvre qui part aux champs) : marche lente, épaules tombantes, tête basse, outil sur l'épaule. */
export const marcheLasse = (t: number, o: {outil?: boolean; phase?: number} = {}): Angles4 => {
	const m = pose("marcher", t, {vitesse: 0.62, force: 0.7, sol: false, phase: o.phase});
	return ajouter(o.outil ? prendre(m, {brasD: [8 + 4 * S(t * 3.5), 4, 26, 0, 10]}, ["brasD"]) : m, {taille: [7, 0, 0], cou: [14 + 2 * S(t * 3.5), 0, 0], epaules: [0, -0.05, 0]});
};
/** Désigne la pose de base d'un personnage debout en `t`, avec sa couche vivante : raccourci pour les figurants. */
export const deboutVif = (t: number, g: number, humeur: Humeur = "calme", base: Angles4 = REPOS): Angles4 => ajouter(base, vivant(t, g, humeur));


// ---------------------------------------------------------------- combat et corps entier (a24 v4, 17/12/2026)
// Retour de Sacha sur a24 v3 : « les persos sont rigides, seuls les bras bougent ». Relevé sur « The Black Orb » (Dg8GdiUR 34-44 s,
// Dg63r 70-75 s, planches `out/t4/flamme3/v4/ref-*.jpg`) : on court penché, on saute jambes repliées, on roule (0,4 s), on se relève
// accroupi et on coupe dans la foulée ; chaque coup part des hanches (pas en avant, taille qui tourne, tête qui suit) ; un impact
// fait reculer tout le corps. Ces gestes renvoient des `Angles4` BRUTS (à poser par `poser`) et, pour ceux qui déplacent le
// corps, un décalage `d` = [côté, haut, avant] dans le repère du personnage (avant = direction du regard, côté + = vers sa droite).
export type Mouvement = {a: Angles4; d: [number, number, number]; tour?: number};
const doux01 = (x: number) => COURBES.doux(cl(x));
/** Sautillement de combattant (garde vivante) : genoux qui plient en rythme, poids d'un pied sur l'autre, taille qui tourne un
 *  peu, tête qui compense ; additif (à `ajouter` à une garde). */
export const sautille = (t: number, g = 0, amp = 1): Angles4 => {
	const b = 0.5 - 0.5 * C((t * 1.9 + g * 0.37) * PI2), w = S((t * 0.95 + g * 0.21) * PI2);
	return {jambeD: [-7 * b * amp - 3 * w * amp, 15 * b * amp + 5 * Math.max(0, w) * amp, 0, 0], jambeG: [-7 * b * amp + 3 * w * amp, 15 * b * amp + 5 * Math.max(0, -w) * amp, 0, 0],
		racine: [0, 2 * b * amp, -2.5 * w * amp], taille: [2 * b * amp, 2 * w * amp, 5 * S((t * 0.7 + g) * PI2) * amp], cou: [-1.5 * b * amp, -3 * S((t * 0.7 + g) * PI2) * amp, 1.5 * w * amp],
		brasD: [3 * b * amp, 0, 4 * b * amp], brasG: [3 * b * amp, 0, 4 * b * amp]};
};
/** Bastien frappe le sol de TOUT le corps : il se dresse (bras au-dessus de la tête, dos cambré, genou levé), tient une
 *  fraction de seconde qui vibre, puis s'abat (penché en avant, accroupi jambes écartées, deux poings dans le sol) ; rebond à
 *  l'impact, tenue accroupie qui tremble d'effort, remontée à `tenue`. `u` = temps depuis l'impact. */
export const frappeSol = (u: number, o: OptionsLancer = {}) => {
	const vib = u > -0.35 && u < -0.1 ? 2.5 * tremble(u, 3, 1.4) : 0;
	const a = lancer(u, o, 0.75, () => [
		{u: -0.75, d: 0.4, c: "sortie", a: {racine: [0, -10, 0], taille: [-12, 0, 0], brasD: [168, 22, 34, 0, 0], brasG: [164, 22, 36, 0, 0], jambeD: [-72, 78, 10, 10], jambeG: [6, 8, 0, 8], cou: [-16, 0, 0], epaules: [0, 0.09, 0]}},
		{u: -0.3, d: 0.18, c: "doux", a: {racine: [0, -13, 0], taille: [-15, 0, 0], brasD: [176, 26, 40, 0, 0], brasG: [172, 26, 42, 0, 0], jambeD: [-80, 86, 12, 10], jambeG: [8, 6, 0, 8], cou: [-20, 0, 0], epaules: [0, 0.11, 0]}},
		{u: -0.1, d: 0.1, c: "claque", a: {racine: [0, 34, 0], taille: [20, 0, 0], brasD: [22, 22, 8, 0, 0], brasG: [18, 22, 10, 0, 0], jambeD: [-58, 86, 0, 20], jambeG: [-36, 78, 0, 20], cou: [-34, 0, 0], epaules: [0, -0.02, 0]}},
		{u: 0, c: "ressort", f: 3.0, z: 0.38, a: {racine: [0, 26, 0], taille: [16, 0, 0], brasD: [28, 26, 22, 0, 0], brasG: [24, 26, 24, 0, 0], jambeD: [-52, 80, 0, 20], jambeG: [-32, 72, 0, 20], cou: [-28, 0, 0]}},
	], (x) => ({brasD: [2 * tremble(x, 4), 0, 3 * tremble(x, 5)], brasG: [2 * tremble(x, 6), 0, 3 * tremble(x, 7)], taille: [1.5 * tremble(x, 8, 0.7), 0, 0], racine: [0, 1.2 * tremble(x, 9, 0.5), 0]}), 1.6);
	return vib ? ajouter(a, {brasD: [vib, vib * 0.5, vib], brasG: [-vib, vib * 0.5, -vib], cou: [vib * 0.4, 0, 0]}) : a;
};
/** Lancer de rocher par-dessus l'épaule, avec l'élan des hanches : armé (épaule droite en arrière, rocher derrière la tête,
 *  jambe avant levée, bras gauche qui vise), fouetté (pas en avant, hanches puis épaules qui tournent, le bras part), lâcher à
 *  u = 0, accompagnement (penché en avant, bras qui croise, tête qui suit le rocher). `cote: -1` = main gauche. */
export const lancerRoc = (u: number, o: OptionsLancer = {}) => lancer(u, o, 0.55, () => [
	{u: -0.55, d: 0.3, c: "sortie", a: {brasD: [150, 34, 96, 0, 20], brasG: [84, -12, 14, 0, 0], taille: [-8, -4, -20], racine: [0, -7, 3], jambeD: [10, 34, 0, 8], jambeG: [-44, 54, 0, 8], cou: [-4, 18, 0], epaules: [0, 0.06, 0]}},
	{u: -0.22, d: 0.08, c: "doux", a: {brasD: [156, 38, 104, 0, 24], brasG: [80, -12, 16, 0, 0], taille: [-10, -5, -24], racine: [0, -9, 4], jambeD: [12, 38, 0, 8], jambeG: [-46, 58, 0, 8], cou: [-4, 20, 0], epaules: [0, 0.07, 0]}},
	{u: -0.12, d: 0.12, c: "entree", a: {brasD: [118, -6, 10, 0, -10], brasG: [14, 30, 64, 0, 0], taille: [12, 2, 22], racine: [0, 16, -2], jambeD: [26, 18, 0, 8], jambeG: [-38, 22, 0, 8], cou: [-10, -12, 0]}},
	{u: 0, c: "ressort", f: 2.6, z: 0.42, a: {brasD: [44, -26, 14, 0, 0], brasG: [10, 32, 58, 0, 0], taille: [18, 2, 26], racine: [0, 20, -2], jambeD: [30, 14, 0, 8], jambeG: [-40, 26, 0, 8], cou: [-16, -14, 0]}},
], undefined, 0.5);
/** Coup d'épée de tout le corps (épée dans la main droite) : `bas` = de haut à droite vers bas à gauche (le coup de a23),
 *  `revers` = de bas à gauche vers haut à droite, `horiz` = taille horizontale. Armé (0,3 s : bras, épaule et hanches tournés à
 *  l'opposé, poids sur la jambe arrière), coup en 3 images (pas en avant, hanches, épaules, bras, poignet), impact à u = 0,
 *  suivi qui dépasse puis revient en garde à `tenue`. `d` : le pas en avant (0,9 à `pas` 1). */
export const coupLame = (u: number, o: OptionsLancer & {sens?: "bas" | "revers" | "horiz"; pas?: number} = {}): Mouvement => {
	const sens = o.sens ?? "bas";
	const arme: Record<string, Angles4> = {
		bas: {brasD: [164, 36, 64, 0, 10], brasG: [40, -8, 60, 0, 0], taille: [-6, -3, -16], racine: [0, -5, 2], jambeD: [8, 30, 0, 8], jambeG: [-26, 40, 0, 8], cou: [-6, 12, 0], epaules: [0, 0.06, 0]},
		revers: {brasD: [44, -44, 96, 40, 10], brasG: [24, 20, 50, 0, 0], taille: [4, 2, 18], racine: [0, 6, 0], jambeD: [-20, 46, 0, 8], jambeG: [6, 30, 0, 8], cou: [6, -14, 0], epaules: [0, 0.05, 0]},
		horiz: {brasD: [92, 70, 40, 0, 10], brasG: [60, -20, 60, 0, 0], taille: [-4, 0, -22], racine: [0, -2, 0], jambeD: [10, 30, 0, 8], jambeG: [-30, 40, 0, 8], cou: [0, 16, 0], epaules: [0, 0.05, 0]},
	};
	const frappe: Record<string, Angles4> = {
		bas: {brasD: [28, -36, 6, 0, -6], brasG: [16, 34, 60, 0, 0], taille: [16, 2, 22], racine: [0, 18, -2], jambeD: [28, 12, 0, 8], jambeG: [-52, 52, 0, 8], cou: [8, -10, 0]},
		revers: {brasD: [150, 66, 8, 0, -10], brasG: [20, 30, 70, 0, 0], taille: [-8, -2, -20], racine: [0, -4, 4], jambeD: [24, 14, 0, 8], jambeG: [-46, 46, 0, 8], cou: [-14, 12, 0]},
		horiz: {brasD: [90, -56, 6, 0, -6], brasG: [20, 40, 60, 0, 0], taille: [8, 0, 26], racine: [0, 12, 0], jambeD: [28, 12, 0, 8], jambeG: [-50, 50, 0, 8], cou: [0, -16, 0]},
	};
	const suivi: Record<string, Angles4> = {
		bas: {brasD: [14, -46, 16, 0, 0], brasG: [14, 36, 56, 0, 0], taille: [20, 2, 26], racine: [0, 20, -2], jambeD: [30, 10, 0, 8], jambeG: [-54, 56, 0, 8], cou: [10, -12, 0]},
		revers: {brasD: [160, 74, 12, 0, -14], brasG: [18, 30, 70, 0, 0], taille: [-10, -2, -24], racine: [0, -6, 4], jambeD: [26, 12, 0, 8], jambeG: [-48, 48, 0, 8], cou: [-16, 14, 0]},
		horiz: {brasD: [86, -70, 10, 0, -6], brasG: [20, 40, 60, 0, 0], taille: [8, 0, 30], racine: [0, 12, 0], jambeD: [28, 12, 0, 8], jambeG: [-50, 50, 0, 8], cou: [0, -18, 0]},
	};
	const a = lancer(u, o, 0.32, () => [
		{u: -0.32, d: 0.22, c: "sortie", a: arme[sens]},
		{u: -0.09, d: 0.09, c: "entree", a: frappe[sens]},
		{u: 0, c: "ressort", f: 3.2, z: 0.38, a: suivi[sens]},
	], undefined, 0.35);
	const P = o.pas ?? 1, k = COURBES.sortie(cl((u + 0.09) / 0.16)) - (o.tenue !== undefined ? COURBES.doux(cl((u - o.tenue) / 0.4)) * 0.3 : 0);
	return {a, d: [0, 0, 0.9 * P * k]};
};
/** Saut d'esquive sur le côté (`dist` > 0 vers sa droite) : ramassé 0,12 s, envol jambes repliées, bras écartés, corps penché
 *  vers le côté de la fuite, réception accroupie qui amortit (ressort), relevé en garde. `u` = temps depuis l'envol. */
export const sautEsquive = (u: number, o: {dist?: number; h?: number; dur?: number; avant?: number} = {}): Mouvement => {
	const D = o.dist ?? 3.5, H = o.h ?? 1.6, T = o.dur ?? 0.5, sg = Math.sign(D) || 1;
	const s = cl(u / T), vol = u > 0 && u < T;
	const a = cles(u, [
		{u: -99, a: {brasD: [40, 10, 60], brasG: [40, 10, 60], jambeD: [-10, 16, 0, 6], jambeG: [-10, 16, 0, 6]}},
		{u: -0.14, d: 0.12, c: "sortie", a: {brasD: [-20, 20, 40], brasG: [-20, 20, 40], jambeD: [-34, 62, 0, 8], jambeG: [-34, 62, 0, 8], racine: [0, 14, 0], taille: [10, 0, 0], cou: [-10, 0, 0]}},
		{u: 0, d: 0.1, c: "sortie", a: {brasD: [70 + 30 * sg, 60, 30], brasG: [70 - 30 * sg, 60, 30], jambeD: [-64, 96, 0, 10], jambeG: [-52, 84, 0, 10], racine: [0, 8, -18 * sg], taille: [6, -8 * sg, 10 * sg], cou: [-6, 14 * sg, 8 * sg]}},
		{u: T - 0.02, c: "ressort", f: 2.8, z: 0.45, a: {brasD: [50, 30, 50], brasG: [56, 30, 50], jambeD: [-58, 92, 0, 14], jambeG: [-46, 88, 0, 14], racine: [0, 22, 6 * sg], taille: [12, 0, 0], cou: [-16, 0, 0]}},
		{u: T + 0.3, d: 0.35, c: "doux", a: {brasD: [42, 12, 70, 10, 0], brasG: [40, 12, 76, 10, 0], jambeD: [-22, 30, 0, 8], jambeG: [-6, 24, 0, 8], racine: [0, 8, 0], taille: [6, 0, 0], cou: [-6, 0, 0]}},
	]);
	return {a, d: [D * COURBES.douce2(s), vol ? H * 4 * s * (1 - s) : 0, (o.avant ?? 0) * COURBES.doux(s)]};
};
/** Roulade avant (0,45 s au sol, comme la référence) : plongeon penché, corps en boule qui fait un tour complet autour du
 *  bassin, relevé accroupi un genou presque au sol, prêt à couper. `d.avant` = `dist`. */
export const roulade = (u: number, o: {dist?: number; dur?: number} = {}): Mouvement => {
	const T = o.dur ?? 0.45, D = o.dist ?? 4, s = cl(u / T);
	const boule: Angles4 = {jambeD: [-118, 132, 0, 6], jambeG: [-112, 128, 0, 6], brasD: [96, 10, 100, 30, 0], brasG: [90, 10, 104, 30, 0], taille: [26, 0, 0], cou: [36, 0, 0]};
	const tour = 360 * COURBES.douce2(s);
	const a0 = cles(u, [
		{u: -99, a: {brasD: [30, 10, 80], brasG: [30, 10, 80], jambeD: [-30, 40, 0, 6], jambeG: [6, 30, 0, 6], racine: [0, 18, 0], taille: [8, 0, 0], cou: [-10, 0, 0]}},
		{u: -0.12, d: 0.12, c: "sortie", a: {brasD: [120, 10, 30], brasG: [114, 10, 30], jambeD: [-50, 70, 0, 6], jambeG: [10, 20, 0, 6], racine: [0, 40, 0], taille: [14, 0, 0], cou: [-4, 0, 0]}},
		{u: 0, d: 0.1, c: "sortie", a: boule},
		{u: T - 0.08, d: 0.16, c: "sortie", a: {jambeD: [-70, 80, 0, 10], jambeG: [6, 100, -30, 10], brasD: [60, 20, 60], brasG: [50, 24, 70], racine: [0, 16, 0], taille: [14, 0, 0], cou: [-14, 0, 0]}},
		{u: T + 0.25, c: "ressort", f: 2.4, z: 0.5, a: {jambeD: [-40, 50, 0, 10], jambeG: [-2, 60, 0, 10], brasD: [44, 12, 70, 10, 0], brasG: [40, 14, 76, 10, 0], racine: [0, 10, 0], taille: [8, 0, 0], cou: [-8, 0, 0]}},
	]);
	// le tour complet est rendu à part (`tour`, à ajouter à racine[1] : 360° ≡ 0°, sinon le fondu vers la clé suivante déroulerait le tour)
	return {a: a0, d: [0, 0, D * COURBES.sortie(s)], tour: s > 0 && s < 1 ? tour : 0};
};
/** Glissade sur les genoux (sous un rocher, en coupant) : dernière foulée, chute sur les genoux, buste renversé en arrière,
 *  le corps file et ralentit (`dist` en `dur` s), bras de l'épée armé haut, puis on se redresse sur un genou. */
export const glissadeGenoux = (u: number, o: {dist?: number; dur?: number} = {}): Mouvement => {
	const T = o.dur ?? 0.6, D = o.dist ?? 4.5, s = cl(u / T);
	const a = cles(u, [
		{u: -99, a: {brasD: [40, 14, 70], brasG: [-30, 14, 40], jambeD: [-40, 50, 0, 6], jambeG: [24, 30, 0, 6], racine: [0, 16, 0], taille: [6, 0, 0], cou: [-10, 0, 0]}},
		{u: -0.1, d: 0.1, c: "sortie", a: {brasD: [120, 30, 50, 0, 0], brasG: [30, 40, 30], jambeD: [-6, 96, -30, 10], jambeG: [-4, 100, -30, 10], racine: [0, -24, 0], taille: [-14, 0, 0], cou: [-22, 0, 0]}},
		{u: T * 0.6, d: T * 0.5, c: "doux", a: {brasD: [96, 40, 40, 0, 0], brasG: [40, 50, 30], jambeD: [-4, 100, -30, 10], jambeG: [-2, 104, -30, 10], racine: [0, -12, 0], taille: [-8, 0, 0], cou: [-14, 0, 0]}},
		{u: T + 0.15, c: "ressort", f: 2.4, z: 0.5, a: {jambeD: [6, 96, -30, 6], jambeG: [-64, 66, 0, 6], brasD: [44, 20, 60, 10, 0], brasG: [40, 14, 76, 10, 0], racine: [0, 10, 0], taille: [8, 0, 0], cou: [-8, 0, 0]}},
	]);
	return {a, d: [0, 0, D * COURBES.sortie(s)]};
};
/** Réception d'un saut (ou d'un coup reçu) : genoux qui plient à fond, buste qui plonge, bras qui amortissent, puis relevé en
 *  ressort ; `u` = temps depuis le contact. `super` = réception « héros » (un genou et une main au sol). */
export const reception = (u: number, o: {super?: boolean; releve?: number} = {}): Angles4 => cles(u, [
	{u: -99, a: {jambeD: [-40, 60, 0, 10], jambeG: [-30, 50, 0, 10], brasD: [110, 40, 30], brasG: [110, 40, 30], racine: [0, 0, 0], cou: [-10, 0, 0]}},
	{u: 0, d: 0.08, c: "sortie", a: o.super
		? {jambeD: [8, 104, -30, 8], jambeG: [-70, 76, 0, 8], brasD: [40, 20, 20, 0, 0], brasG: [-6, 30, 30], racine: [0, 30, 0], taille: [18, 0, 0], cou: [-30, 0, 0]}
		: {jambeD: [-70, 110, 0, 12], jambeG: [-62, 104, 0, 12], brasD: [40, 30, 40], brasG: [40, 30, 40], racine: [0, 26, 0], taille: [16, 0, 0], cou: [-24, 0, 0]}},
	{u: 0.08, c: "ressort", f: 2.2, z: 0.5, a: o.super
		? {jambeD: [6, 100, -30, 8], jambeG: [-66, 72, 0, 8], brasD: [34, 20, 24, 0, 0], brasG: [0, 30, 30], racine: [0, 24, 0], taille: [14, 0, 0], cou: [-22, 0, 0]}
		: {jambeD: [-60, 96, 0, 12], jambeG: [-52, 90, 0, 12], brasD: [36, 28, 50], brasG: [36, 28, 50], racine: [0, 20, 0], taille: [12, 0, 0], cou: [-18, 0, 0]}},
	{u: o.releve ?? 0.7, d: 0.5, c: "doux", a: {jambeD: [-6, 12, 0, 8], jambeG: [-4, 10, 0, 8], brasD: [8, 10, 20], brasG: [8, 10, 20], racine: [0, 2, 0], taille: [-2, 0, 0], cou: [-4, 0, 0]}},
]);
/** Encaisser un choc de face : projeté en arrière (racine renversée, bras jetés en avant puis en l'air, jambes qui
 *  décollent), puis corps qui se ramasse. `u` = temps depuis le choc. */
export const encaisse = (u: number): Angles4 => cles(u, [
	{u: -99, a: {brasD: [96, 40, 40], brasG: [90, 40, 40], jambeD: [-6, 96, -30, 6], jambeG: [-4, 100, -30, 6], racine: [0, -10, 0], cou: [-10, 0, 0]}},
	{u: 0, d: 0.07, c: "sortie", a: {brasD: [130, 50, 20], brasG: [140, 56, 24], jambeD: [-50, 40, 0, 10], jambeG: [-30, 20, 0, 10], racine: [0, -34, 4], taille: [-14, 0, 0], cou: [24, 0, 0], epaules: [0, 0.1, 0]}},
	{u: 0.07, c: "ressort", f: 2, z: 0.55, a: {brasD: [110, 40, 40], brasG: [116, 44, 44], jambeD: [-60, 70, 0, 10], jambeG: [-40, 60, 0, 10], racine: [0, -26, 4], taille: [-6, 0, 0], cou: [16, 0, 0]}},
]);
/** Supporter dans les tribunes : bras qui pompent (alternés ou les deux), petits sauts, buste qui se penche, tête qui crie ;
 *  `force` 0…1 (0,3 = on suit, 1 = on exulte). Angles bruts. */
export const encourager = (t: number, g = 0, force = 1): Angles4 => {
	const m = Math.floor(hash(g + 0.5) * 3), f = 1.6 + hash(g) * 0.8, ph = (t * f + g) * PI2, b = Math.abs(S(ph)), F = force;
	const p = m === 0 ? {brasD: [150 + 14 * S(ph), 18, 30 + 26 * b, 0, -10], brasG: [150 + 14 * S(ph + 0.6), 18, 30 + 26 * b, 0, -10]}
		: m === 1 ? {brasD: [140 + 26 * S(ph), 10, 40 + 40 * Math.max(0, S(ph)), 0, -8], brasG: [40 + 20 * S(ph + 2), 20, 80, 30, 0]}
		: {brasD: [96 + 50 * Math.max(0, S(ph)), 14, 60 - 30 * Math.max(0, S(ph)), 0, -6], brasG: [96 + 50 * Math.max(0, S(ph + Math.PI)), 14, 60 - 30 * Math.max(0, S(ph + Math.PI)), 0, -6]};
	const a: Angles4 = {...p, jambeD: [-10 * b, 20 * b, 0, 6], jambeG: [-10 * b, 20 * b, 0, 6], taille: [-6 + 4 * b, 0, 6 * S(ph * 0.5)], racine: [0, 3 * b, 2 * S(ph * 0.5)], cou: [-14 + 6 * b, 8 * S(ph * 0.3 + g), 0]} as Angles4;
	return F === 1 ? a : mix(REPOS, a, F);
};
/** Tomber à genoux (vaincu) : les genoux lâchent (0,3 s), on s'affaisse sur les talons, buste qui plonge puis se tasse, bras
 *  ballants, tête basse ; souffle court qui secoue les épaules. `u` = temps depuis le début de la chute. */
export const tombeGenoux = (u: number): Angles4 => {
	const a = cles(u, [
		{u: -99, a: {brasD: [10, 12, 20], brasG: [10, 12, 20], jambeD: [-6, 10, 0, 6], jambeG: [-6, 10, 0, 6], racine: [0, -2, 0], cou: [-6, 0, 0], taille: [-2, 0, 0]}},
		{u: 0, d: 0.32, c: "entree", a: {brasD: [20, 20, 30], brasG: [22, 20, 30], jambeD: [-30, 90, -20, 6], jambeG: [-26, 86, -20, 6], racine: [0, 14, 2], taille: [16, 0, 0], cou: [20, 0, 0]}},
		{u: 0.32, c: "ressort", f: 1.8, z: 0.5, a: {brasD: [6, 14, 16, 0, 10], brasG: [8, 14, 18, 0, 10], jambeD: [4, 120, -40, 6], jambeG: [4, 120, -40, 6], racine: [0, 8, 3], taille: [18, 3, 0], cou: [26, 0, 6]}},
	]);
	return u > 0.3 ? ajouter(a, {taille: [2 * Math.abs(S(u * 7)), 0, 0], epaules: [0, 0.03 * Math.abs(S(u * 7)), 0], cou: [1.5 * S(u * 7), 0, 0]}) : a;
};
/** Marche fière (Côme) : la marche, menton levé, poitrine sortie, épaules qui roulent, bras qui balancent peu ; `regard`
 *  (degrés) tourne la tête sans casser le pas. Angles bruts. */
export const marcheFiere = (t: number, o: {vitesse?: number; phase?: number; regard?: number} = {}): Angles4 => {
	const m = pose("marcher", t, {vitesse: o.vitesse ?? 0.9, force: 0.85, sol: false, phase: o.phase});
	const s = S((t + (o.phase ?? 0)) * (o.vitesse ?? 0.9) * PI2 * 0.9);
	return ajouter(m, {taille: [-5, 0, 4 * s], racine: [0, -2, 2.5 * s], cou: [-9, (o.regard ?? 0) - 3 * s, -2 * s], epaules: [0, 0.03, 0], brasD: [-6, 4, 8], brasG: [-6, 4, 8]});
};
