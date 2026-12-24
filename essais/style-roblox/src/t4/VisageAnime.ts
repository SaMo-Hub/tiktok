// Visages animés t4 (v2, 16/12/2026) : le visage-image Figma d'un personnage (`visageImage`) est recomposé à chaque état
// à partir des YEUX RECONSTRUITS (calques vectoriels propres, `Yeux5.ts`) : plus aucune déformation de pixels.
// L'œil de l'image est effacé, puis redessiné en vectoriel (même dessin, en calques) dans l'état voulu : paupières déplacées,
// iris déplacé dans le masque de l'ouverture, pupille fente ou point, yeux fermés tirés de la masse des cils de Sacha.
// Transitions : interpolation des réglages (même structure de chemins dans tous les états) ; clignement = réglage « fermé ».
// Bouches, sourcils fins, larmes, sueur, rougeurs, ombre : vectoriels aussi (traits fins, aplats nets), dessinés ici.
import {ETATS5, IrisRD, OptsOeilSimple, R5, ReglageOeil, YEUX5, dessinerOeil5, dessinerOeilSimple, goutte5, hautEncre, melangerReglages} from "./Yeux5";

/** Expressions des visages t4. Les 13 premières existent aussi pour les visages peints en code (`Visage4`). */
export type ExprAnim = "neutre" | "surpris" | "joie" | "calme" | "mepris" | "colere" | "douleur" | "vide" | "triste" | "peur" | "sourire" | "determine" | "malice"
	| "choque" | "horreur" | "malheureux" | "pleure" | "gene" | "moqueur" | "fermes" | "endormi" | "rire" | "cri" | "rage"
	/** a26 (18/12/2026) : sourire tendre aux yeux grands ouverts (paupière haute, sourcils relevés côté nez), et la même avec une larme. */
	| "tendre" | "emu"
	/** 19/12/2026 (Père Noël de « La boule à neige ») : vrai clin d'œil (œil gauche de l'image fermé en arc, l'autre ouvert, sourire en
	 *  coin) et soupir bref (yeux mi-clos, petite bouche en « o »). */
	| "clin" | "soupir" | "ravi"
	/** 22/12/2026 : choc sans bouche ouverte (narrateur en voix off : yeux et sourcils seulement). */
	| "choqueMuet";
/** Suite d'expressions dans le temps : [début en secondes, expression], triée. Le passage de l'une à l'autre se fait en 3 images. */
export type PisteExpr = [number, ExprAnim][];

type Bouche = "origine" | "serre" | "sourire" | "croissant" | "sourireCoin" | "bas" | "coin" | "vague" | "tremble" | "petitO" | "entrouverte" | "a" | "o" | "grandSourire" | "rire" | "grimace" | "dents" | "crie" | "crieBas" | "dentsBas";
type Sourcil = {dy: number; interieur: number; exterieur: number; courbe: number};
type Etat = {d: ReglageOeil; g: ReglageOeil; bouche: Bouche; /** (24/12/2026, a63) échelle de la bouche dessinée pour cette expression seulement (absent = 1, rendu inchangé) */ boucheK?: number; sourcil: Sourcil | null; sourcilG?: Sourcil; rougeur: number; larmes: number; coule: number; sueur: number; ombre: number; reflets: number; tremble: number; gene: number};

const SC = (dy: number, interieur: number, exterieur = 0, courbe = 0): Sourcil => ({dy, interieur, exterieur, courbe});
const E = (o: ReglageOeil, bouche: Bouche, x: Partial<Etat> = {}): Etat => ({d: o, g: o, bouche, sourcil: null, rougeur: 0, larmes: 0, coule: 0, sueur: 0, ombre: 0, reflets: 0, tremble: 0, gene: 0, ...x});

/** Réglages de chaque expression. Les yeux viennent des états nommés de `yeux5-etats.json` (mêmes noms que les variantes
 *  Figma « expression=… ») ; quelques expressions en dérivent. Sourcils fins seulement quand il le faut. */
const EXPR: Record<ExprAnim, Etat> = {
	neutre: E(R5("neutre"), "origine"),
	sourire: E(R5("sourire"), "sourire"),
	joie: E(R5("ferme_heureux"), "grandSourire", {rougeur: 0.7, sourcil: SC(-8, -10, 0, 6)}),
	rire: E(R5("ferme_heureux", {arc: 1.45}), "rire", {rougeur: 0.9, sourcil: SC(-14, -16, 0, 8)}),
	calme: E(R5("ferme", {arc: -0.7}), "sourire"),
	fermes: E(R5("ferme"), "origine"),
	endormi: E(R5("endormi"), "entrouverte"),
	surpris: E(R5("surpris"), "petitO", {sourcil: SC(-38, -36, -10, 10)}),
	choque: E(R5("choque"), "a", {sourcil: SC(-50, -52, -14, 12), sueur: 0.8}),
	horreur: E(R5("horreur"), "grimace", {sourcil: SC(-40, -60, 12, 6), ombre: 1, sueur: 1, tremble: 1}),
	peur: E(R5("peur"), "tremble", {sourcil: SC(-26, -48, 14, 0), sueur: 0.7, tremble: 0.6}),
	triste: E(R5("triste"), "bas", {sourcil: SC(-18, -42, 16, 0)}),
	malheureux: E(R5("malheureux"), "tremble", {sourcil: SC(-20, -46, 18, 0), larmes: 1, reflets: 1}),
	pleure: E(R5("douleur", {arc: 0.15, incl: 0.3}), "a", {sourcil: SC(-22, -52, 20, 0), larmes: 1, coule: 1}),
	colere: E(R5("colere"), "dents", {sourcil: SC(10, 46, -22, -4)}),
	/** a52 (22/12/2026) : cri (grande bouche ouverte à dents du « rire », sourcils froncés vers le centre) et grimace de rage (dents serrées, large). */
	cri: E(R5("colere"), "rire", {sourcil: SC(12, 52, -24, -4), sueur: 0.4}),
	rage: E(R5("colere"), "grimace", {sourcil: SC(14, 56, -26, -6), sueur: 0.3}),
	determine: E(R5("determine"), "serre", {sourcil: SC(4, 24, -10, 0)}),
	gene: E(R5("sourire", {ferme: 0, bas: 0.18, regard: [0.55, -0.35]}), "vague", {sourcil: SC(-14, -30, 8, 0), rougeur: 1, gene: 1, sueur: 0.6}),
	moqueur: E(R5("moqueur"), "coin", {sourcil: SC(-6, 6, -6, 4), sourcilG: SC(-34, -24, -16, 10)}),
	malice: E(R5("moqueur", {ferme: 0.3, bas: 0.24}), "coin", {sourcil: SC(-4, 8, -4, 4), sourcilG: SC(-30, -20, -14, 10), rougeur: 0.35}),
	mepris: E(R5("mepris"), "coin", {sourcil: SC(0, 10, -4, 0), sourcilG: SC(-28, -14, -18, 8)}),
	douleur: E(R5("douleur"), "grimace", {sourcil: SC(-10, -50, 18, 0), sueur: 0.9}),
	vide: E(R5("surpris", {ouvre: 0.45, iris: 0.82, pupille: 0, pale: 1}), "a", {ombre: 0.4}),
	// œil ouvert côté nez, coin externe à peine tombant (pente < 0 compense `ferme` côté nez) : la mère de a26, essais dans out/t4/flamme5/
	tendre: E(R5("neutre", {ferme: 0.24, ouvre: 0.95, pente: -0.3, bas: 0.1, iris: 1.12}), "grandSourire", {sourcil: SC(-16, -24, -2, 6), rougeur: 0.35}),
	emu: E(R5("neutre", {ferme: 0.24, ouvre: 0.95, pente: -0.3, bas: 0.1, iris: 1.12}), "grandSourire", {sourcil: SC(-16, -26, -2, 6), rougeur: 0.35, larmes: 1, coule: 0.8, reflets: 1}),
	choqueMuet: E(R5("choque"), "serre", {sourcil: SC(-50, -52, -14, 12), sueur: 0.8}),
	/** (22/12/2026) yeux grands ouverts avec reflets, petit sourire : écoute ravie (additif) */
	ravi: E(R5("neutre", {ferme: 0, ouvre: 1.12, pente: -0.2, bas: 0, iris: 1.14}), "sourire", {sourcil: SC(-22, -28, -4, 6), rougeur: 0.3, reflets: 1}),
	clin: E(R5("sourire"), "sourireCoin", {rougeur: 0.3}),
	soupir: E(R5("neutre", {ferme: 0.5, bas: 0.12, regard: [0, -0.2]}), "petitO", {sourcil: SC(-8, -26, 10, 0)}),
};
// asymétries : moqueur / malice / mépris = une paupière plus basse que l'autre (œil gauche de l'image moins fermé)
EXPR.moqueur.g = R5("neutre", {ferme: 0.12, bas: 0.08});
EXPR.malice.g = R5("neutre", {ferme: 0.1, bas: 0.1});
EXPR.mepris.g = R5("neutre", {ferme: 0.3, bas: 0.04, regard: [0, -0.15]});
EXPR.clin.g = R5("ferme_heureux", {arc: 1.2});

export const EXPRESSIONS_ANIM = Object.keys(EXPR) as ExprAnim[];

// ---------------------------------------------------------------- temps : piste, transitions, clignement
const TRANS = 0.1; // 3 images
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpSc = (a: Sourcil | null, b: Sourcil | null, k: number): Sourcil | null => {
	if (!a && !b) return null;
	const z = SC(0, 0, 0, 0), A = a ?? z, B = b ?? z;
	return {dy: lerp(A.dy, B.dy, k), interieur: lerp(A.interieur, B.interieur, k), exterieur: lerp(A.exterieur, B.exterieur, k), courbe: lerp(A.courbe, B.courbe, k)};
};
/** Expression en cours à l'instant t. */
export const exprA = (e: ExprAnim | PisteExpr | undefined, t = 0): ExprAnim => {
	if (!e) return "neutre";
	if (typeof e === "string") return e;
	let x: ExprAnim = e[0]?.[1] ?? "neutre";
	for (const [d, n] of e) if (t >= d) x = n;
	return x;
};
/** Réglages d'une expression pour un personnage : ceux de EXPR, retouchés par `VISAGE_PERSO[nom]` (`expr`, `pupille`) s'il y en a. */
const exprDe = (nom: string | undefined, n: ExprAnim): Etat => {
	const base = EXPR[n] ?? EXPR.neutre, vp = nom ? VISAGE_PERSO[nom] : undefined;
	if (!vp || (!vp.expr && vp.pupille === undefined)) return base;
	const x = {...base, ...(vp.expr?.[n] ?? {})};
	if (vp.pupille !== undefined) {x.d = {...x.d, pupille: vp.pupille}; x.g = {...x.g, pupille: vp.pupille};}
	return x;
};
const etatA = (e: ExprAnim | PisteExpr | undefined, t: number, nom?: string): {etat: Etat; neutre: boolean} => {
	const EX = (n: ExprAnim) => exprDe(nom, n);
	if (!e || typeof e === "string") {const n = (e as ExprAnim) ?? "neutre"; return {etat: EX(n), neutre: n === "neutre"};}
	let i = -1;
	for (let j = 0; j < e.length; j++) if (t >= e[j][0]) i = j;
	if (i < 0) return {etat: EX(e[0]?.[1] ?? "neutre"), neutre: (e[0]?.[1] ?? "neutre") === "neutre"};
	const cur = EX(e[i][1]), k0 = (t - e[i][0]) / TRANS;
	if (i === 0 || k0 >= 1) return {etat: cur, neutre: e[i][1] === "neutre"};
	const prev = EX(e[i - 1][1]), k = Math.round(Math.min(1, Math.max(0, k0 + 1 / 3)) * 3) / 3; // 1/3, 2/3, 1
	const s = (a: number, b: number) => lerp(a, b, k);
	return {neutre: false, etat: {d: melangerReglages(prev.d, cur.d, k), g: melangerReglages(prev.g, cur.g, k), bouche: k >= 0.5 ? cur.bouche : prev.bouche, boucheK: k >= 0.5 ? cur.boucheK : prev.boucheK,
		sourcil: lerpSc(prev.sourcil, cur.sourcil, k), sourcilG: (prev.sourcilG || cur.sourcilG) ? lerpSc(prev.sourcilG ?? prev.sourcil, cur.sourcilG ?? cur.sourcil, k) ?? undefined : undefined,
		rougeur: s(prev.rougeur, cur.rougeur), larmes: s(prev.larmes, cur.larmes), coule: s(prev.coule, cur.coule), sueur: s(prev.sueur, cur.sueur),
		ombre: s(prev.ombre, cur.ombre), reflets: s(prev.reflets, cur.reflets), tremble: s(prev.tremble, cur.tremble), gene: s(prev.gene, cur.gene)}};
};
/** Clignement : fermé 3 images (0,1 s), une demi-paupière l'image d'avant et l'image d'après ; même rythme que `cligne` de Perso4
 *  (toutes les 2,4 à 4 s selon la graine). */
export const clignement = (t: number, g: number) => {
	const P = 2.4 + (g % 5) * 0.4, ph = (((t + g * 0.77) % P) + P) % P;
	if (ph < 0.1) return 1;
	if (ph < 0.134 || ph > P - 0.034) return 0.55;
	return 0;
};
/** Paupières pendant le clignement : le réglage glisse vers l'état « cligne » (fermé, ligne ∪ légère). */
const cligner = (s: ReglageOeil, bl: number): ReglageOeil => {
	if (!bl) return s;
	const c = ETATS5.cligne, k = bl >= 1 ? 1 : bl;
	const ferme = s.ferme + (1 - s.ferme) * k;
	return {...s, ferme, pente: s.pente * (1 - k), ouvre: s.ouvre * (1 - k), arc: s.ferme > 0.9 ? s.arc : lerp(s.arc, c.arc, k), incl: s.incl * (1 - k)};
};
/** Forme de la bouche qui parle, d'après l'énergie lissée de la voix (comme `levres()` de t3). */
const boucheParle = (e: number, repos: Bouche): Bouche => e < 0.14 ? repos : e < 0.4 ? "entrouverte" : e < 0.72 ? "a" : "o";

// ---------------------------------------------------------------- personnages
/** Nom de l'œil d'une tête : tete-milo-5 → milo (null si l'œil n'est pas reconstruit). */
export const oeilDeTete = (tete: string) => {const n = tete.replace(/^tete-/, "").replace(/-\d+$/, ""); return YEUX5[n] ? n : null;};
/** Plus d'images de calques à charger : les yeux sont vectoriels (src/t4/yeux5.json). Gardé pour compatibilité. */
export const CALQUES_A_CHARGER: string[] = [];

// ---------------------------------------------------------------- sourcils, bouche, extras (repère du visage 1800 × 1800)
const TRAIT = "#1d1416";
const K = 900 / 576; // repère de la variante Figma (576 × 384) → visage plat (l'œil fait 900 × 600 px)
/** Sourcil fin et effilé au-dessus d'un œil (repère de l'œil droit en px : x = 0 côté nez, 900 côté tempe ; miroir pour l'autre). */
const sourcil = (g: CanvasRenderingContext2D, ox: number, oy: number, cote: 1 | -1, s: Sourcil, nom: string) => {
	const top = (xp: number) => hautEncre(nom, xp / K) * K;
	const xi = 150, xo = 720;
	const yi = top(260) - 64 + s.dy + s.interieur, yo = top(640) - 70 + s.dy + s.exterieur;
	const P = (x: number, y: number): [number, number] => [ox + cote * x, oy + y];
	const n = 24, haut: [number, number][] = [], bas: [number, number][] = [];
	for (let i = 0; i <= n; i++) {
		const u = i / n, x = lerp(xi, xo, u), y = lerp(yi, yo, u) - s.courbe * Math.sin(Math.PI * u) - 10 * Math.sin(Math.PI * u);
		const ep = 15 * (VISAGE_PERSO[nom]?.sourcilEp ?? 1) * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.85 + 0.08)), 0.6);
		haut.push(P(x, y - ep * 0.5)); bas.push(P(x, y + ep * 0.5));
	}
	g.beginPath(); haut.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); bas.reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath();
	// (21/12/2026, Tenzo de a52) sourcils de couleur (blancs d'un vieil homme), cernés d'un trait fin pour rester lisibles sur la peau
	const sc = VISAGE_PERSO[nom]?.sourcilC;
	if (sc) {g.fillStyle = sc; g.fill(); g.strokeStyle = "rgba(110,96,90,0.75)"; g.lineWidth = 3; g.stroke();} else {g.fillStyle = TRAIT; g.fill();}
};
const BOUCHE_TRAIT = "#5b3f44", BOUCHE_FOND = "#4a1c24", LANGUE = "#c25a64";
/** Particularités d'un visage, par nom d'œil (18/12/2026, « La boule à neige » v3 ; absent = rendu d'origine) : `trou` = une dent de
 *  devant manquante (x du trou en px du visage plat, 0 = milieu) : les bouches souriantes (`sourire`, `grandSourire`, `rire`) montrent
 *  alors une vraie rangée de dents du haut avec un trou noir ; `joues` 0…1 = joues rouges permanentes (rondes, sans hachures). */
export type VisagePerso = {trou?: number; joues?: number; /** échelle des bouches dessinées (pas celle du dessin d'origine) */ bouche?: number;
	/** décalage vertical des bouches dessinées, en px du visage plat (+ = plus bas) */ boucheDy?: number;
	/** pupille imposée dans toutes les expressions (0 = fente, 1 = point rond) */ pupille?: number;
	/** pattes d'oie (0…1) au coin externe des yeux quand il sourit ; les joues (`joues`) remontent alors aussi */ pattes?: number;
	/** expressions retouchées pour ce personnage seulement (champs remplacés) */ expr?: Partial<Record<ExprAnim, Partial<Etat>>>;
	/** (20/12/2026, Hulk de a49) épaisseur des sourcils dessinés (× ; absent = 1, rendu d'origine) */ sourcilEp?: number;
	/** (21/12/2026, Tenzo de a52) couleur des sourcils dessinés (absent = trait sombre d'origine) */ sourcilC?: string;
	/** (21/12/2026, essai Moussa City) œil (et son sourcil) mis à l'échelle `k` autour du centre de l'œil, puis décalé de `dx` (px du
	 *  visage plat, + = vers la tempe) et `dy` (+ = plus bas) : mêmes calques, dessin inchangé, seulement plus grand. Absent = rendu d'origine. */
	oeil?: {k: number; dx?: number; dy?: number};
	/** (21/12/2026, essai Moussa City) œil simplifié (`dessinerOeilSimple` de Yeux5 : blanc, iris en aplat, pupille, un reflet, trait de
	 *  paupière épais) à la place des calques détaillés ; mêmes paupières et expressions. Absent = rendu d'origine. */
	oeilSimple?: OptsOeilSimple;
	/** (21/12/2026, a52 « Le Roi Démon ») iris et pupille façon Kuro (`IrisRD` de Yeux5) à la place des calques d'iris ; forme de l'œil
	 *  inchangée. Absent = rendu d'origine. */
	irisRD?: IrisRD;
	/** (21/12/2026, a52 variante C) sans le pli de paupière au-dessus de l'œil. Absent = rendu d'origine. */
	sansPli?: boolean};
/** Père Noël (19/12/2026, retour de Sacha : air endormi, bouche jamais visible) : œil 36 rond et ouvert, pupille ronde, bouches
 *  pleines et plus grandes (lisibles dans la barbe blanche), sourire même au neutre, pattes d'oie et joues qui remontent. */
export const VISAGE_PERSO: Record<string, VisagePerso> = {fille: {trou: -22, bouche: 1.5},
	perenoel: {joues: 0.85, bouche: 1.35, boucheDy: 0, pupille: 1, pattes: 1, expr: {
		neutre: {d: R5("neutre", {bas: 0.1}), g: R5("neutre", {bas: 0.1}), bouche: "sourire"},
		sourire: {bouche: "croissant"},
		joie: {d: R5("ferme_heureux", {arc: 1.25}), g: R5("ferme_heureux", {arc: 1.25})},
		rire: {d: R5("ferme_heureux", {arc: 1.4}), g: R5("ferme_heureux", {arc: 1.4})},
		clin: {g: R5("ferme_heureux", {arc: 1.25})},
		// « malice » (plans déjà montés de BouleP1) = le vrai clin d'œil chez lui
		malice: {...EXPR.clin, g: R5("ferme_heureux", {arc: 1.25})},
		triste: {bouche: "bas"},
	}},
	// Lune (« La minute grise », 19/12/2026) : héroïne curieuse et douce par défaut : paupières plus ouvertes, pupille ronde,
	// sourcils un peu relevés, petit sourire au neutre
	lune: {pupille: 1, bouche: 1.1, expr: {
		neutre: {d: R5("neutre", {ouvre: 0.45, iris: 1.1, bas: 0.06}), g: R5("neutre", {ouvre: 0.45, iris: 1.1, bas: 0.06}), bouche: "sourire", sourcil: SC(-14, -16, -2, 6)},
		sourire: {d: R5("sourire", {ouvre: 0.25}), g: R5("sourire", {ouvre: 0.25}), sourcil: SC(-12, -14, -2, 6)},
	}}};
const SOURIANTES = new Set<Bouche>(["sourire", "croissant", "sourireCoin", "grandSourire", "rire"]);
const bouche = (g: CanvasRenderingContext2D, forme: Bouche, mx: number, my: number, t: number, trou?: number) => {
	g.save(); g.translate(mx, my); g.lineCap = "round"; g.lineJoin = "round";
	const ligne = (pts: [number, number][], ep: number) => {g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = BOUCHE_TRAIT; g.lineWidth = ep; g.stroke();};
	const courbe = (w: number, f: (u: number) => number, ep = 13) => {const p: [number, number][] = []; for (let i = 0; i <= 30; i++) {const u = i / 30; p.push([lerp(-w, w, u), f(u)]);} ligne(p, ep);};
	const ouverte = (path: () => void, dents = 0, langue = true) => {
		g.save(); path(); g.fillStyle = BOUCHE_FOND; g.fill(); g.clip();
		if (langue) {g.fillStyle = LANGUE; g.beginPath(); g.ellipse(0, 70, 90, 46, 0, 0, 7); g.fill();}
		if (dents && trou !== undefined) {
			// rangée de dents du haut bien visible, une dent de devant manquante (trou noir) et les joints entre les dents
			const bas = 18 + dents * 2.2, L = 42;
			g.fillStyle = "#fbf6f2"; g.fillRect(-400, -200, 800, 200 + bas);
			g.fillStyle = "rgba(190,170,170,0.55)"; g.fillRect(-400, bas - 5, 800, 5);
			g.strokeStyle = "#cdbcbc"; g.lineWidth = 4;
			for (let k = -4; k <= 4; k++) {if (k === 0) continue; const x = trou + Math.sign(k) * L / 2 + (k - Math.sign(k)) * L * 0.92; g.beginPath(); g.moveTo(x, -60); g.lineTo(x, bas); g.stroke();}
			g.fillStyle = BOUCHE_FOND; g.beginPath(); g.moveTo(trou - L / 2, -200); g.lineTo(trou + L / 2, -200); g.lineTo(trou + L / 2, bas - 6);
			g.quadraticCurveTo(trou, bas + 4, trou - L / 2, bas - 6); g.closePath(); g.fill();
		} else if (dents) {g.fillStyle = "#fbf6f2"; g.fillRect(-400, -200, 800, 200 + dents);}
		g.restore(); path(); g.strokeStyle = BOUCHE_TRAIT; g.lineWidth = 9; g.stroke();
	};
	switch (forme) {
		case "serre": courbe(115, () => 0, 12); break;
		case "sourire":
			if (trou !== undefined) {g.scale(0.9, 0.78); ouverte(() => {g.beginPath(); g.moveTo(-112, -18); g.quadraticCurveTo(0, -2, 112, -18); g.quadraticCurveTo(88, 74, 0, 80); g.quadraticCurveTo(-88, 74, -112, -18); g.closePath();}, 1);}
			else courbe(150, (u) => 14 * Math.sin(Math.PI * u) - 6, 12);
			break;
		case "croissant": ouverte(() => {g.beginPath(); g.moveTo(-120, -14); g.quadraticCurveTo(0, 18, 120, -14); g.quadraticCurveTo(70, 70, 0, 72); g.quadraticCurveTo(-70, 70, -120, -14); g.closePath();}, 0, true); break;
		case "sourireCoin": ouverte(() => {g.beginPath(); g.moveTo(-100, -2); g.quadraticCurveTo(10, 22, 124, -34); g.quadraticCurveTo(80, 50, 0, 50); g.quadraticCurveTo(-70, 46, -100, -2); g.closePath();}, 0, true); break;
		case "bas": courbe(130, (u) => -14 * Math.sin(Math.PI * u) + 6, 12); break;
		case "coin": courbe(140, (u) => u < 0.55 ? 2 : 2 - 30 * ((u - 0.55) / 0.45) ** 1.6, 12); break;
		case "vague": courbe(110, (u) => 6 * Math.sin(u * Math.PI * 4), 10); break;
		case "tremble": courbe(120, (u) => 7 * Math.sin(u * Math.PI * 5 + t * 30) - 4 * Math.sin(Math.PI * u), 10); break;
		case "petitO": ouverte(() => {g.beginPath(); g.ellipse(0, 4, 26, 32, 0, 0, 7);}, 0, false); break;
		case "entrouverte": ouverte(() => {g.beginPath(); g.moveTo(-80, 0); g.quadraticCurveTo(0, -12, 80, 0); g.quadraticCurveTo(0, 26, -80, 0); g.closePath();}, 0, false); break;
		case "a": ouverte(() => {g.beginPath(); g.moveTo(-78, -6); g.quadraticCurveTo(0, -18, 78, -6); g.quadraticCurveTo(70, 74, 0, 80); g.quadraticCurveTo(-70, 74, -78, -6); g.closePath();}); break;
		case "o": ouverte(() => {g.beginPath(); g.ellipse(0, 22, 56, 68, 0, 0, 7);}); break;
		case "grandSourire": ouverte(() => {g.beginPath(); g.moveTo(-105, -16); g.quadraticCurveTo(0, -4, 105, -16); g.quadraticCurveTo(84, 78, 0, 84); g.quadraticCurveTo(-84, 78, -105, -16); g.closePath();}, 2); break;
		case "rire": ouverte(() => {g.beginPath(); g.moveTo(-125, -22); g.quadraticCurveTo(0, -8, 125, -22); g.quadraticCurveTo(102, 112, 0, 120); g.quadraticCurveTo(-102, 112, -125, -22); g.closePath();}, 6); break;
		/** a52 plan 60 : cri accusateur, trapèze (haut droit, coins qui tombent), rangée de dents du haut, langue. */
		case "crie": ouverte(() => {g.beginPath(); g.moveTo(-122, -16); g.lineTo(122, -16); g.quadraticCurveTo(112, 20, 84, 96); g.quadraticCurveTo(0, 124, -84, 96); g.quadraticCurveTo(-112, 20, -122, -16); g.closePath();}, 22); break;
		/** v16 contour (22/12/2026) : cri de colère bouche grande ouverte, coins tirés vers le bas, dents du haut. */
		case "crieBas": ouverte(() => {g.beginPath(); g.moveTo(-98, 62); g.quadraticCurveTo(-62, -26, 0, -22); g.quadraticCurveTo(62, -26, 98, 62); g.quadraticCurveTo(0, 96, -98, 62); g.closePath();}, 12); break;
		/** v16 contour : dents serrées, coins tirés vers le bas (la « grimace » droite faisait un sourire). */
		case "dentsBas": {
			const p = () => {g.beginPath(); g.moveTo(-100, 40); g.quadraticCurveTo(0, -36, 100, 40); g.quadraticCurveTo(0, 44, -100, 40); g.closePath();};
			g.save(); p(); g.fillStyle = "#fbf6f2"; g.fill(); g.clip(); g.strokeStyle = "#b9a8a8"; g.lineWidth = 4;
			for (let i = -3; i <= 3; i++) {g.beginPath(); g.moveTo(i * 24, -40); g.lineTo(i * 24, 60); g.stroke();}
			g.restore(); p(); g.strokeStyle = BOUCHE_TRAIT; g.lineWidth = 9; g.stroke(); break;
		}
		case "grimace": case "dents": {
			const w = forme === "grimace" ? 160 : 120, h = forme === "grimace" ? 64 : 40, b = forme === "grimace" ? 0 : 10;
			const p = () => {g.beginPath(); g.moveTo(-w, b); g.quadraticCurveTo(0, -h * 0.55, w, b); g.quadraticCurveTo(w + 4, h * 0.55 + b, 0, h * 0.6 + b); g.quadraticCurveTo(-w - 4, h * 0.55 + b, -w, b); g.closePath();};
			g.save(); p(); g.fillStyle = "#fbf6f2"; g.fill(); g.clip();
			g.strokeStyle = "#b9a8a8"; g.lineWidth = 4; g.beginPath(); g.moveTo(-w, b + 4); g.quadraticCurveTo(0, b - 8, w, b + 4); g.stroke();
			for (let i = -3; i <= 3; i++) {g.beginPath(); g.moveTo(i * w / 4, -h); g.lineTo(i * w / 4 * 1.04, h + b); g.stroke();}
			g.restore(); p(); g.strokeStyle = BOUCHE_TRAIT; g.lineWidth = 9; g.stroke(); break;
		}
		default: break;
	}
	g.restore();
};

/** Pattes d'oie : trois plis fins en éventail au coin externe d'un œil (repère de l'œil : x grand = tempe), couleur de peau foncée. */
const pattesOie = (g: CanvasRenderingContext2D, nom: string, ey: number, cote: 1 | -1, k: number) => {
	const Y = YEUX5[nom]; if (!Y) return;
	const n = Y.xs.length, xc = Y.xs[n - 1], yc = (Y.U[n - 1] + Y.L[n - 1]) / 2;
	g.save(); g.translate(900, ey); g.scale(cote * K, K);
	g.strokeStyle = `rgba(150,80,70,${0.75 * k})`; g.lineWidth = 6; g.lineCap = "round";
	for (const [a, l] of [[-0.5, 44], [0, 52], [0.5, 44]] as const) {
		const x0 = xc + 22, y0 = yc + 10 + a * 22;
		g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + l * 0.6, y0 + a * l * 0.5 - 4, x0 + l, y0 + a * l * 0.9); g.stroke();
	}
	g.restore();
};

// ---------------------------------------------------------------- composition du visage plat (1800 × 1800)
const toileVide = (w: number, h: number) => {const c = document.createElement("canvas"); c.width = w; c.height = h; return c;};
const FACE = toileVide(1800, 1800);
export type OptsAnim = {image: HTMLImageElement; calque?: HTMLImageElement; nom: string; yeuxY: number; boucheY: number;
	expr?: ExprAnim | PisteExpr; t?: number; graine: number; ouverts?: boolean; ferme?: boolean; parle: number; regard: [number, number];
	/** Toujours recomposer (contrôle). Sans effet depuis la v2 : le visage est toujours recomposé en vectoriel. */
	force?: boolean};
/** Clé de l'état (quantifié) : sert de clé de cache des textures. */
export const etatVisage = (o: OptsAnim) => {
	const {etat} = etatA(o.expr, o.t ?? 0, o.nom);
	const bl = o.ouverts ? 0 : o.t !== undefined ? clignement(o.t, o.graine) : o.ferme ? 1 : 0;
	const parle = o.parle ?? 0, b = boucheParle(parle, etat.bouche);
	const rg: [number, number] = [Math.round((o.regard?.[0] ?? 0) * 10) / 10, Math.round((o.regard?.[1] ?? 0) * 10) / 10];
	const q = (v: number) => Math.round(v * 40) / 40;
	const oe = (s: ReglageOeil) => [s.ferme, s.pente, s.ouvre, s.bas, s.arc, s.incl, s.tasse, s.iris, s.pupille, s.regard[0], s.regard[1], s.bas_op, s.plis, s.pale].map(q).join(",");
	const cle = ["v3", o.nom, oe(etat.d), oe(etat.g), b, bl, rg.join("_"), etat.sourcil ? Object.values(etat.sourcil).map(Math.round).join(",") : "", etat.sourcilG ? Object.values(etat.sourcilG).map(Math.round).join(",") : "",
		[etat.rougeur, etat.larmes, etat.coule, etat.sueur, etat.ombre, etat.reflets, etat.tremble, etat.gene].map(q).join(","),
		etat.tremble > 0.05 || b === "tremble" ? Math.round((o.t ?? 0) * 30) : 0].join("|");
	return {etat, bl, bouche: b, regard: rg, cle};
};
/** Recompose le visage plat d'un personnage dans l'état donné (repère de l'image Figma à l'échelle 3). */
export const composerVisage = (o: OptsAnim, s: ReturnType<typeof etatVisage>): HTMLCanvasElement => {
	const g = FACE.getContext("2d", {willReadFrequently: true})!, img = o.image, Hh = img.height;
	g.setTransform(1, 0, 0, 1, 0, 0);
	g.clearRect(0, 0, 1800, 1800); g.drawImage(img, 0, 0, 1800, 1800);
	const pk = g.getImageData(900, Math.round(Hh * 0.3 * 1800 / Hh), 1, 1).data, opaque = pk[3] >= 128;
	const efface = (x: number, y: number, w: number, h: number) => {if (opaque) {g.fillStyle = `rgb(${pk[0]},${pk[1]},${pk[2]})`; g.fillRect(x, y, w, h);} else g.clearRect(x, y, w, h);};
	const dyE = Math.round(o.yeuxY * 1800), dyB = Math.round(o.boucheY * 1800);
	// bande des yeux et bande de la bouche effacées (mêmes bandes que `visageImage`)
	// yeux fermés : la bande effacée monte avec les yeux (l'encre de l'aile d'origine dépassait au-dessus de la ligne fermée)
	const hautBande = s.etat.d.ferme > 0.8 || s.etat.g.ferme > 0.8 || s.bl >= 1 ? 648 + Math.min(0, Math.round(o.yeuxY * 1800)) : 648;
	efface(0, hautBande, 1800, 1368 - hautBande);
	efface(540, 1368, 720, 306);
	const {etat} = s, t = o.t ?? 0, ey = 771 + dyE;
	// ombre de l'horreur (sous les yeux : elle descend du front)
	if (etat.ombre > 0.05) {
		const d = g.createLinearGradient(0, 250, 0, 860 + dyE);
		d.addColorStop(0, `rgba(70,60,150,${0.6 * etat.ombre})`); d.addColorStop(0.5, `rgba(90,80,170,${0.3 * etat.ombre})`); d.addColorStop(1, "rgba(90,80,170,0)");
		g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = d; g.fillRect(0, 0, 1800, 1100 + dyE);
		g.strokeStyle = `rgba(40,30,100,${0.55 * etat.ombre})`; g.lineWidth = 6; g.lineCap = "round";
		for (const x of [560, 640, 720, 800, 1000, 1080, 1160, 1240]) {g.beginPath(); g.moveTo(x, 330 + (x % 3) * 30); g.lineTo(x, 560 + (x % 4) * 40 + dyE * 0.5); g.stroke();}
		g.restore();
	}
	// rougeurs (joie, gêne) : ovales roses nets + trois hachures fines
	if (etat.rougeur > 0.05) for (const cote of [1, -1] as const) {
		const x = 900 + cote * 540, y = 1290 + dyE * 0.6;
		g.save(); g.globalAlpha = Math.min(1, etat.rougeur);
		g.fillStyle = "rgba(255,120,140,0.42)"; g.beginPath(); g.ellipse(x, y, 150, 62, 0, 0, 7); g.fill();
		g.strokeStyle = "rgba(220,70,95,0.75)"; g.lineWidth = 7; g.lineCap = "round";
		for (const k of [-60, 0, 60]) {g.beginPath(); g.moveTo(x + k - 16, y + 26); g.lineTo(x + k + 16, y - 26); g.stroke();}
		g.restore();
	}
	// joues rouges permanentes (VISAGE_PERSO) : disques roses fondus, sans hachures
	const vp = VISAGE_PERSO[o.nom], jp = vp?.joues ?? 0;
	const rit = vp?.pattes ? (SOURIANTES.has(s.bouche) ? 1 : 0) : 0;
	if (jp > 0) for (const cote of [1, -1] as const) {
		const x = 900 + cote * 520, y = 1250 + dyE * 0.6 - 55 * rit, d = g.createRadialGradient(x, y, 10, x, y, 170);
		d.addColorStop(0, `rgba(232,70,80,${0.62 * jp})`); d.addColorStop(0.55, `rgba(238,96,100,${0.36 * jp})`); d.addColorStop(1, "rgba(240,110,110,0)");
		g.save(); g.fillStyle = d; g.beginPath(); g.ellipse(x, y, 180, 130, 0, 0, 7); g.fill(); g.restore();
	}
	// yeux vectoriels : l'œil d'origine à l'écran à droite, son miroir à gauche
	const oe = vp?.oeil, Yo = oe ? YEUX5[o.nom] : undefined;
	for (const cote of [1, -1] as const) {
		const st = cligner(cote === 1 ? etat.d : etat.g, s.bl);
		// (21/12/2026) œil agrandi : toute la paire œil + sourcil est dessinée dans un repère mis à l'échelle autour du centre de l'œil
		if (oe && Yo) {
			const n = Yo.xs.length, cx = 900 + cote * K * (Yo.xs[0] + Yo.xs[n - 1]) / 2, cy = ey + K * (Math.min(...Yo.U) + Math.max(...Yo.L)) / 2;
			g.save(); g.translate(cx + cote * (oe.dx ?? 0), cy + (oe.dy ?? 0)); g.scale(oe.k, oe.k); g.translate(-cx, -cy);
		}
		g.save();
		g.translate(900, ey); g.scale(cote * K, K);
		if (vp?.oeilSimple) dessinerOeilSimple(g, o.nom, st, cote, s.regard, vp.oeilSimple);
		else dessinerOeil5(g, o.nom, st, cote, s.regard, {larmes: etat.larmes, coule: etat.coule, reflets: etat.reflets, tremble: etat.tremble, t, irisRD: vp?.irisRD, sansPli: vp?.sansPli});
		g.restore();
		if (rit && vp?.pattes) pattesOie(g, o.nom, ey, cote, vp.pattes);
		const sc = cote === -1 && etat.sourcilG ? etat.sourcilG : etat.sourcil;
		if (sc) sourcil(g, 900, ey, cote, sc, o.nom);
		if (oe && Yo) g.restore();
	}
	// traits de gêne : trois petits traits verticaux sur la joue
	if (etat.gene > 0.05) {
		g.save(); g.globalAlpha = etat.gene; g.strokeStyle = "rgba(120,60,90,0.8)"; g.lineWidth = 6; g.lineCap = "round";
		for (const k of [0, 34, 68]) {g.beginPath(); g.moveTo(330 + k, 1150 + dyE * 0.6 + k * 0.2); g.lineTo(318 + k, 1210 + dyE * 0.6 + k * 0.2); g.stroke();}
		g.restore();
	}
	// sueur : goutte à la tempe (côté gauche de l'image)
	if (etat.sueur > 0.05) {g.save(); g.globalAlpha = Math.min(1, etat.sueur); goutte5(g, 300, 640 + dyE * 0.5 + Math.sin(t * 2) * 4, 34, "#bfe6ff", "#4a86c0"); g.restore();}
	// bouche : celle du dessin (trait fin de Sacha) ou une forme dessinée
	if (s.bouche === "origine") g.drawImage(img, 540 * img.width / 1800, 1368 * Hh / 1800, 720 * img.width / 1800, 306 * Hh / 1800, 540, 1368 + dyB, 720, 306);
	else {
		const ke = s.bouche === etat.bouche ? etat.boucheK ?? 1 : 1, kb = (vp?.bouche ?? 1) * ke, bdy = (vp?.boucheDy ?? 0) - 45 * (ke - 1);
		if (kb === 1 && !bdy) bouche(g, s.bouche, 900, 1524 + dyB, t, vp?.trou);
		else {g.save(); g.translate(900, 1524 + dyB - 20 * (kb - 1) + bdy); g.scale(kb, kb); bouche(g, s.bouche, 0, 0, t, VISAGE_PERSO[o.nom]?.trou); g.restore();}
	}
	return FACE;
};
