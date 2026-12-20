import React, {useId} from "react";
import {CHEVEUX, Cheveux, ENCRE, PEAU} from "./style";
import {ExprV, Visage, VISAGES} from "./Visage";

/*
 * Tête v3, mesurée sur les gros plans de la référence (ref/visages/c-*.png) :
 *  - tête presque ronde, mâchoire pleine ;
 *  - yeux AU-DESSUS du milieu (≈ -0,22 H), très écartés (≈ ±0,48 W) ;
 *  - bouche juste sous le milieu (≈ +0,28 H), jusqu'à la moitié de la largeur ;
 *  - trois-quarts : visage poussé vers le regard, œil lointain plus étroit ;
 *  - cheveux : masse côté nuque, frange irrégulière côté visage.
 * Repère : centre de la tête (0,0), y vers le bas. W = demi-largeur, H = demi-hauteur.
 */

export const W = 122;
export const H = 128;

export type FormeTete = "ronde" | "large" | "longue";
export type Coiffure = "boucles" | "court" | "lisse" | "chauve" | "meche" | "cotes";

/** Contour : superellipse douce, mâchoire un peu plus pleine que le crâne ; joue côté regard. */
export const teteContour = (forme: FormeTete, regard = 0) => {
	const n = forme === "large" ? 2.35 : 2.12;
	const w = forme === "large" ? W * 1.06 : forme === "longue" ? W * 0.92 : W;
	const h = forme === "longue" ? H * 1.08 : forme === "large" ? H * 0.94 : H;
	const pts: string[] = [];
	const N = 120;
	for (let i = 0; i < N; i++) {
		const t = (i / N) * Math.PI * 2;
		const c = Math.cos(t), s = Math.sin(t);
		const y = h * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
		const k = (y + h) / (2 * h);
		let x = w * (0.97 + 0.06 * k) * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
		if (regard !== 0 && Math.sign(x) === Math.sign(regard)) {
			x += Math.sign(regard) * Math.abs(regard) * 12 * Math.exp(-(((y - h * 0.3) / (h * 0.35)) ** 2));
		}
		pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
	}
	return `M${pts.join("L")}Z`;
};

const h1 = (n: number) => {
	const x = Math.sin(n * 91.7 + 13.1) * 43758.5453;
	return x - Math.floor(x);
};

/** Bord festonné : arcs entre points successifs (sens 1 = bombé vers l'extérieur en parcours horaire). */
const festons = (pts: [number, number][], sens: 0 | 1, gonfle = 1.15) => {
	let d = "";
	for (let i = 1; i < pts.length; i++) {
		const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
		const r = (Math.hypot(x1 - x0, y1 - y0) / 2) * gonfle;
		d += ` A${r.toFixed(1)},${r.toFixed(1)} 0 0 ${sens} ${x1.toFixed(1)},${y1.toFixed(1)}`;
	}
	return d;
};

const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number, jitter = 0, graine = 1): [number, number][] =>
	Array.from({length: n + 1}, (_, i) => {
		const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
		const j = 1 + (i > 0 && i < n ? (h1(i * 7 + graine) - 0.5) * jitter : 0);
		return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j] as [number, number];
	});

// ── Coiffures (dessinées regard vers la droite ; miroir sinon) ────────────
type DessinCheveux = {masse: string; reflets?: string[]; traits?: string[]};

const coiffure = (type: Coiffure): DessinCheveux | null => {
	if (type === "boucles") {
		// contour extérieur : de la nuque (gauche, bas) par le haut jusqu'au front (droite)
		const dehors = arc(-8, -30, 144, 136, 150, 332, 8, 0.1, 3);
		// bord intérieur : du front vers la nuque, frange irrégulière
		const frange: [number, number][] = [
			dehors[8], [96, -72], [52, -80], [6, -76], [-40, -74], [-80, -50], [-104, -6], dehors[0],
		];
		const masse = `M${dehors[0][0]},${dehors[0][1]}` + festons(dehors, 1, 1.22) + festons(frange, 1, 1.28) + "Z";
		const traits = dehors.slice(2, 7).map(([x, y], i) => {
			const cx = x * 0.7, cy = y * 0.7 + 2;
			return `M${cx - 26},${cy + 4} q${16 + (i % 2) * 6},${18} ${38},${-6}`;
		});
		return {masse, traits, reflets: ["M-62,-106 q18,-20 44,-16", "M6,-124 q20,-10 40,0", "M62,-98 q14,-4 24,8", "M-104,-58 q2,-18 14,-28"]};
	}
	if (type === "cotes") {
		// crâne dégarni : touffes ondulées au-dessus des oreilles, des deux côtés
		const touffe = (s: number) =>
			`M${s * 96},-96 C${s * 136},-90 ${s * 150},-50 ${s * 140},-10 L${s * 128},-20 L${s * 132},8 L${s * 118},-6 ` +
			`C${s * 116},-40 ${s * 108},-70 ${s * 96},-96Z`;
		return {masse: touffe(-1) + touffe(1), reflets: ["M-128,-70 q8,14 6,30", "M126,-72 q8,14 6,30"]};
	}
	if (type === "court") {
		return {
			masse:
				"M-118,28 C-136,-40 -112,-118 -30,-136 C40,-150 112,-118 128,-52 " +
				"C118,-58 104,-60 92,-56 L104,-34 C84,-44 66,-52 50,-54 L56,-30 C38,-46 14,-56 -14,-60 " +
				"C-50,-58 -80,-40 -92,-8 L-96,34 C-104,38 -112,36 -118,28Z",
			reflets: ["M-70,-108 C-30,-130 30,-132 70,-112"],
			traits: ["M-40,-98 C-10,-92 20,-80 44,-62", "M-84,-70 C-70,-60 -60,-48 -56,-34"],
		};
	}
	if (type === "meche") {
		return {
			masse:
				"M-116,40 C-138,-40 -110,-126 -24,-140 C46,-150 110,-120 132,-60 C120,-50 110,-44 96,-42 " +
				"C110,-26 112,-8 104,6 C92,-22 70,-40 40,-48 C20,-30 -6,-26 -30,-40 C-60,-40 -86,-20 -96,10 L-98,44 C-106,48 -112,46 -116,40Z",
			reflets: ["M-60,-112 C-20,-132 40,-130 80,-104"],
			traits: ["M10,-104 C50,-90 80,-66 96,-42", "M-60,-84 C-40,-70 -20,-50 -8,-40"],
		};
	}
	if (type === "lisse") {
		return {
			masse:
				"M-126,60 L-112,34 L-122,24 C-138,-50 -110,-124 -24,-138 C50,-150 118,-118 132,-50 " +
				"L136,40 L120,18 L124,52 L104,16 C108,-30 92,-60 60,-70 C20,-80 -20,-80 -60,-70 C-92,-60 -104,-30 -102,10 L-108,44 Z",
			reflets: ["M-60,-112 C-20,-130 40,-130 80,-108"],
			traits: ["M-116,0 L-110,40", "M120,-10 L124,30", "M-40,-110 C-10,-104 20,-100 48,-90"],
		};
	}
	return null;
};

const CheveuxDessin: React.FC<{type: Coiffure; couleur: Cheveux; regard: number; t: number; id: string}> = ({type, couleur, regard, t, id}) => {
	const c = coiffure(type);
	if (!c) return null;
	const [col, ombre, clair] = CHEVEUX[couleur];
	return (
		<g transform={`scale(${regard < 0 ? -1 : 1},1)`}>
			<defs>
				<linearGradient id={`${id}g`} x1="0.8" y1="0" x2="0.1" y2="1">
					<stop offset="0" stopColor={col} />
					<stop offset="0.55" stopColor={col} />
					<stop offset="1" stopColor={ombre} />
				</linearGradient>
			</defs>
			<clipPath id={`${id}c`}><path d={c.masse} /></clipPath>
			<path d={c.masse} fill={ombre} />
			<g clipPath={`url(#${id}c)`} fill="none" strokeLinecap="round">
				<path d={c.masse} fill={`url(#${id}g)`} transform="translate(12,-12) scale(0.95)" />
				{(c.traits ?? []).map((d, i) => <path key={i} d={d} stroke={ENCRE} strokeWidth={t * 0.55} opacity={0.6} />)}
				{(c.reflets ?? []).map((d, i) => <path key={i} d={d} stroke={clair} strokeWidth={t * 1.1} opacity={0.85} />)}
			</g>
			<path d={c.masse} fill="none" stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
		</g>
	);
};

const OmbreCheveux: React.FC<{type: Coiffure; regard: number}> = ({type, regard}) => {
	const c = coiffure(type);
	if (!c) return null;
	return <path d={c.masse} fill="#b7b0b3" transform={`scale(${regard < 0 ? -1 : 1},1) translate(4,20)`} />;
};

/** Moustache effilochée en deux ailes, petit nez en trois boules au-dessus (explorateur). */
const Moustache: React.FC<{x: number; y: number; couleur: Cheveux; t: number}> = ({x, y, couleur, t}) => {
	const [c, o] = CHEVEUX[couleur];
	const aile = (s: number) =>
		`M${x},${y - 4} C${x + s * 20},${y - 22} ${x + s * 54},${y - 18} ${x + s * 76},${y + 8} L${x + s * 66},${y + 4} L${x + s * 70},${y + 14} ` +
		`L${x + s * 56},${y + 8} L${x + s * 56},${y + 18} C${x + s * 40},${y + 6} ${x + s * 18},${y + 6} ${x},${y + 12}Z`;
	return (
		<g>
			{[1, -1].map((s) => (
				<g key={s}>
					<path d={aile(s)} fill={c} stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
					<path d={`M${x + s * 12},${y + 2} C${x + s * 30},${y - 6} ${x + s * 48},${y - 2} ${x + s * 60},${y + 8}`} stroke={o} strokeWidth={t * 0.8} fill="none" strokeLinecap="round" />
				</g>
			))}
			<g fill={PEAU} stroke={ENCRE} strokeWidth={t * 0.8}>
				<circle cx={x - 13} cy={y - 14} r={8} />
				<circle cx={x + 13} cy={y - 14} r={8} />
				<circle cx={x} cy={y - 20} r={10} />
			</g>
		</g>
	);
};

/** Chapeau de brousse : calotte bombée, bord large, ruban sombre. */
const Chapeau: React.FC<{t: number; id: string}> = ({t, id}) => {
	const bord = "M-176,-42 C-150,-86 -90,-96 0,-96 C90,-96 150,-86 176,-42 C140,-58 80,-66 0,-66 C-80,-66 -140,-58 -176,-42Z";
	const calotte = "M-112,-74 C-116,-150 -60,-176 0,-176 C60,-176 116,-150 112,-74 C70,-86 -70,-86 -112,-74Z";
	return (
		<g>
			<clipPath id={`${id}k`}><path d={calotte} /></clipPath>
			<path d={calotte} fill="#c9ad86" stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
			<g clipPath={`url(#${id}k)`}>
				<path d={calotte} fill="#a88b66" transform="translate(150,10)" />
				<path d="M-116,-96 C-60,-110 60,-110 116,-96 L116,-74 C60,-88 -60,-88 -116,-74Z" fill="#7b5a3c" />
			</g>
			<path d={calotte} fill="none" stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
			<path d={bord} fill="#d8bf98" stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
			<path d="M-150,-58 C-90,-80 90,-80 150,-58" stroke="#a88b66" strokeWidth={t * 0.6} strokeDasharray="10 12" fill="none" strokeLinecap="round" />
		</g>
	);
};

export type TeteProps = {
	chapeau?: boolean;
	forme?: FormeTete;
	expression?: keyof typeof VISAGES | ExprV;
	cheveux?: Coiffure;
	couleurCheveux?: Cheveux;
	regard?: number;
	inclinaison?: number;
	lumiere?: number;
	trait?: number;
	parle?: number;
	moustache?: boolean;
};

export const Tete: React.FC<TeteProps> = ({
	forme = "ronde", expression = "neutre", cheveux = "boucles", couleurCheveux = "brun",
	regard = 0.25, inclinaison = 0, lumiere = 1, trait = 10, parle = 0, moustache = false, chapeau = false,
}) => {
	const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
	const ex = typeof expression === "string" ? VISAGES[expression] : expression;
	const d = teteContour(forme, regard);
	const L = lumiere >= 0 ? 1 : -1;
	const ti = trait * 0.72;
	return (
		<g transform={`rotate(${inclinaison})`}>
			<defs>
				<radialGradient id={`${uid}r`} cx={0.5 - 0.12 * L + regard * 0.08} cy={0.42} r={0.64}>
					<stop offset="0.48" stopColor={PEAU} />
					<stop offset="0.8" stopColor="#e2dcdd" />
					<stop offset="1" stopColor="#c4bdc0" />
				</radialGradient>
			</defs>
			<clipPath id={`${uid}c`}><path d={d} /></clipPath>
			<path d={d} fill={`url(#${uid}r)`} />
			<g clipPath={`url(#${uid}c)`}>
				<path d={d} fill="#b4adb1" opacity={0.85} transform={`translate(${(W * 2 - 64) * L},14)`} />
				<OmbreCheveux type={cheveux} regard={regard} />
			</g>
			<path d={d} fill="none" stroke={ENCRE} strokeWidth={trait} strokeLinejoin="round" />
			<CheveuxDessin type={cheveux} couleur={couleurCheveux} regard={regard} t={trait} id={`${uid}h`} />
			<Visage expr={ex} regard={regard} t={ti} parle={parle} id={uid} moustache={moustache} />
			{chapeau ? <Chapeau t={trait} id={uid} /> : null}
			{moustache ? <g transform={`translate(${regard * 34},16) scale(1.35)`}><Moustache x={0} y={0} couleur={couleurCheveux} t={ti / 1.35} /></g> : null}
		</g>
	);
};
