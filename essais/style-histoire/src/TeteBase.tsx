import React, {useId} from "react";

/*
 * Tête de base v4 — relevée sur « The Gulf Wars » (ref/golfe/tetes/, public/ref2/).
 * Seulement la tête et le visage : pas d'accessoire, une coiffure simple en option.
 *  - grosse boule blanche, plus large en bas ;
 *  - traits PETITS et groupés autour du milieu, grand menton blanc dessous ;
 *  - yeux de base : petit ovale sombre aplati, souvent sous une fine paupière ;
 *  - ombre : croissant gris le long du bas et du côté opposé à la lumière ;
 *  - contour brun-noir régulier, traits du visage fins.
 * Repère : centre (0,0), y vers le bas ; tête ≈ 268 × 256.
 */

export const ENCRE = "#2a1e1a";
const BLANC = "#fbfaf9";
const GRIS = "#cdc6c8";
const GRIS_CLAIR = "#e6e1e2";
const SOMBRE = "#2e221e";
const BOUCHE = "#4a2420";
const SAUMON = "#e0877a";

export const RX = 122;
export const RY = 142;

export const contourTete = (regard = 0) => {
	const n = 2.15;
	const pts: string[] = [];
	for (let i = 0; i < 120; i++) {
		const t = (i / 120) * Math.PI * 2;
		const c = Math.cos(t), s = Math.sin(t);
		const y = RY * Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
		const k = (y + RY) / (2 * RY);
		let x = RX * (0.9 + 0.16 * Math.sin(Math.min(1, k * 1.25) * Math.PI / 2)) * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
		// trois-quarts : la joue avance côté regard, en bas
		if (regard !== 0 && Math.sign(x) === Math.sign(regard)) {
			x += Math.sign(regard) * Math.abs(regard) * 14 * Math.exp(-(((y - RY * 0.35) / (RY * 0.35)) ** 2));
		}
		pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
	}
	return `M${pts.join("L")}Z`;
};

// ── Yeux ──────────────────────────────────────────────────────────────────
export type Oeil =
	| "trait" // petit ovale sombre aplati (neutre)
	| "paupiere" // fine paupière + demi-ovale sombre dessous (fier, blasé)
	| "ferme_haut" // arc ∩ (content)
	| "ferme_bas" // arc ∪ avec cil (calme)
	| "serre" // chevron > < (rire fort, clin)
	| "rond" // grand œil blanc, petite pupille (soupçon, surprise)
	| "vide" // ovale blanc vide sous paupière (inquiet, gêné)
	| "plisse"; // paupière basse très inclinée (pensif, méfiant)

type OeilProps = {type: Oeil; cote: 1 | -1; t: number; pup?: number; ang?: number};

const OeilDessin: React.FC<OeilProps> = ({type, cote, t, pup = 0, ang = 0}) => {
	const c = cote; // -1 : œil gauche de l'écran
	const g = <T,>(el: T) => el;
	switch (type) {
		case "trait":
			return <ellipse cx={0} cy={0} rx={14} ry={7.5} fill={SOMBRE} />;
		case "paupiere":
			return g(
				<g transform={`rotate(${ang * -c})`}>
					<path d="M-14,-1 Q0,-3 14,-1 Q12,8 0,8 Q-12,8 -14,-1Z" fill={SOMBRE} />
					<path d="M-20,-4 Q0,-10 20,-3" stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round" />
					<path d={`M${20 * -c},-3 l${-8 * c},${-5}`} stroke={ENCRE} strokeWidth={t * 0.8} strokeLinecap="round" opacity={0} />
				</g>,
			);
		case "ferme_haut":
			return <path d="M-15,4 Q0,-10 15,4" stroke={SOMBRE} strokeWidth={t * 2.2} fill="none" strokeLinecap="round" />;
		case "ferme_bas":
			return (
				<g stroke={ENCRE} strokeWidth={t * 1.2} fill="none" strokeLinecap="round">
					<path d="M-18,-4 Q0,8 18,-4" />
					<path d={`M${18 * c * -1 * -1},-4 l${6 * c},-4`} strokeWidth={t * 0.9} />
				</g>
			);
		case "serre":
			return <path d={`M${-12 * c},-11 L${12 * c},0 L${-12 * c},11`} stroke={SOMBRE} strokeWidth={t * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
		case "rond":
			return (
				<g>
					<ellipse cx={0} cy={0} rx={22} ry={20} fill={BLANC} stroke={ENCRE} strokeWidth={t * 1.2} />
					<circle cx={pup * 12} cy={1} r={5} fill={SOMBRE} />
				</g>
			);
		case "vide":
			return (
				<g>
					<ellipse cx={0} cy={2} rx={15} ry={10} fill={BLANC} stroke={ENCRE} strokeWidth={t * 1.1} />
					<path d="M-20,-8 Q0,-14 20,-8" stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round" />
				</g>
			);
		case "plisse":
			return (
				<g transform={`rotate(${(ang || 10) * -c})`}>
					<path d="M-13,1 Q0,-1 13,1 Q10,7 0,7 Q-10,7 -13,1Z" fill={SOMBRE} />
					<path d="M-20,-1 Q0,-5 20,0" stroke={ENCRE} strokeWidth={t * 1.1} fill="none" strokeLinecap="round" />
				</g>
			);
	}
};

// ── Bouches (petites, sous le centre) ─────────────────────────────────────
export type Bouche = "trait" | "sourire" | "pincee" | "ouverte" | "rire" | "o" | "moue" | "cri";

const BoucheDessin: React.FC<{type: Bouche; t: number; id: string}> = ({type, t, id}) => {
	const ouverte = (d: string, langue: [number, number, number, number]) => (
		<g>
			<clipPath id={id}><path d={d} /></clipPath>
			<path d={d} fill={BOUCHE} />
			<ellipse cx={langue[0]} cy={langue[1]} rx={langue[2]} ry={langue[3]} fill={SAUMON} clipPath={`url(#${id})`} />
			<path d={d} fill="none" stroke={ENCRE} strokeWidth={t * 1.1} strokeLinejoin="round" />
		</g>
	);
	switch (type) {
		case "trait":
			return <path d="M-11,0 Q0,2 11,-1" stroke={ENCRE} strokeWidth={t * 1.1} fill="none" strokeLinecap="round" />;
		case "sourire":
			return <path d="M-14,-3 Q0,9 14,-3" stroke={ENCRE} strokeWidth={t * 1.1} fill="none" strokeLinecap="round" />;
		case "pincee":
			return (
				<g stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round">
					<path d="M-12,0 q6,-3 12,0 t12,0" />
					<path d="M-6,6 l4,-2 M4,7 l4,-2" strokeWidth={t * 0.7} />
				</g>
			);
		case "ouverte":
			return ouverte("M-14,-4 Q0,-7 14,-4 Q12,16 0,16 Q-12,16 -14,-4Z", [2, 16, 10, 7]);
		case "rire":
			return ouverte("M-24,-6 Q0,-10 24,-6 Q20,26 0,28 Q-20,26 -24,-6Z", [2, 28, 16, 10]);
		case "o":
			return <ellipse cx={0} cy={4} rx={7} ry={9} fill={BOUCHE} stroke={ENCRE} strokeWidth={t} />;
		case "moue":
			// petite bouche ouverte de côté (calme qui parle)
			return ouverte("M-10,-2 L14,-6 Q12,8 2,9 Q-8,8 -10,-2Z", [4, 10, 8, 5]);
		case "cri":
			return ouverte("M-16,-8 Q0,-12 16,-8 Q18,30 0,34 Q-18,30 -16,-8Z", [0, 34, 13, 10]);
	}
};

// ── Expressions de base (chacune relevée sur une image de public/ref2) ─────
export type Expr = {
	g: Oeil; d: Oeil; bouche: Bouche;
	pup?: number; angG?: number; angD?: number;
	sourcils?: "aucun" | "inquiet" | "fronce" | "arque_d" | "stress";
	rides?: boolean;
};

export const BASE: Record<string, Expr & {ref: string}> = {
	neutre: {g: "trait", d: "trait", bouche: "trait", ref: "neutre"},
	fier: {g: "paupiere", d: "paupiere", bouche: "trait", angG: -6, angD: -6, rides: true, ref: "fier"},
	content: {g: "ferme_haut", d: "ferme_haut", bouche: "sourire", ref: "content"},
	rire: {g: "paupiere", d: "paupiere", bouche: "rire", angG: -10, angD: -10, ref: "rire"},
	soupcon: {g: "rond", d: "rond", bouche: "pincee", pup: 1, sourcils: "stress", ref: "soupcon"},
	pensif: {g: "plisse", d: "paupiere", bouche: "pincee", angG: 14, sourcils: "fronce", rides: true, ref: "pensif"},
	crie: {g: "vide", d: "serre", bouche: "cri", sourcils: "fronce", ref: "crie"},
	clin: {g: "serre", d: "paupiere", bouche: "rire", ref: "clin"},
	sceptique: {g: "plisse", d: "trait", bouche: "trait", sourcils: "arque_d", ref: "sceptique"},
	calme: {g: "ferme_bas", d: "ferme_bas", bouche: "moue", rides: true, ref: "calme"},
	inquiet: {g: "vide", d: "vide", bouche: "o", sourcils: "inquiet", ref: "inquiet"},
};

// ── Cheveux : calotte lisse à raie (dessinée regard à droite, miroir sinon) ─
// lisière en biais : haute devant (côté visage), basse vers la nuque, patte derrière
// suit le crâne (≈ 14 au-dessus), avant arrondi qui rejoint la tempe, lisière en biais, patte vers la nuque
const RAIE =
	"M-128,42 C-142,-30 -136,-112 -72,-150 C-22,-174 58,-170 100,-136 C124,-114 128,-90 112,-70 " +
	"C82,-88 42,-94 4,-86 C-30,-78 -60,-56 -74,-28 C-84,-8 -88,14 -90,40 L-100,60 C-112,60 -122,54 -128,42Z";
const RAIE_STRIES = [
	"M-40,-156 C10,-152 60,-138 96,-110",
	"M-92,-122 C-40,-124 20,-114 60,-96",
	"M-118,-60 C-100,-70 -80,-74 -60,-70",
];

export const CheveuxRaie: React.FC<{couleur?: [string, string, string]; regard: number; t: number; id: string}> = ({
	couleur = ["#5c4031", "#3e2b21", "#7d5c47"], regard, t, id,
}) => {
	const [c, o, l] = couleur;
	return (
		<g transform={`scale(${regard < 0 ? -1 : 1},1)`}>
			<clipPath id={id}><path d={RAIE} /></clipPath>
			<path d={RAIE} fill={o} />
			<g clipPath={`url(#${id})`}>
				<path d={RAIE} fill={c} transform="translate(10,-14) scale(0.96)" />
				{RAIE_STRIES.map((d, i) => <path key={i} d={d} stroke={l} strokeWidth={t * 0.9} fill="none" strokeLinecap="round" />)}
			</g>
			<path d={RAIE} fill="none" stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
		</g>
	);
};

// ── Tête complète ─────────────────────────────────────────────────────────
export type TeteBaseProps = {
	expression?: keyof typeof BASE | Expr;
	regard?: number; // -1 … 1
	inclinaison?: number;
	lumiere?: number; // 1 : lumière à gauche
	cheveux?: boolean;
	trait?: number;
};

export const TeteBase: React.FC<TeteBaseProps> = ({expression = "neutre", regard = 0.3, inclinaison = 0, lumiere = 1, cheveux = true, trait = 7}) => {
	const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
	const e = typeof expression === "string" ? BASE[expression] : expression;
	const d = contourTete(regard);
	const L = lumiere >= 0 ? 1 : -1;
	const ti = trait * 0.7;
	// traits groupés autour du milieu, poussés vers le regard
	const fx = regard * 46;
	const yeuxY = 0;
	const ec = 50;
	const xg = fx - ec * (1 + 0.08 * regard), xd = fx + ec * (1 - 0.08 * regard);
	const sg = regard < 0 ? 1 - 0.3 * -regard : 1, sd = regard > 0 ? 1 - 0.3 * regard : 1;
	const by = 56;
	return (
		<g transform={`rotate(${inclinaison})`}>
			<clipPath id={`${uid}c`}><path d={d} /></clipPath>
			{/* ombre : croissant gris le long du bas et du côté à l'ombre, transition douce */}
			<path d={d} fill={GRIS} />
			<g clipPath={`url(#${uid}c)`}>
				<path d={d} fill={GRIS_CLAIR} transform={`translate(${-10 * L},-12)`} />
				<path d={d} fill={BLANC} transform={`translate(${-16 * L},-22) scale(0.99)`} />
			</g>
			<path d={d} fill="none" stroke={ENCRE} strokeWidth={trait} strokeLinejoin="round" />
			{cheveux ? <CheveuxRaie regard={regard} t={trait} id={`${uid}h`} /> : null}
			{/* sourcils et rides */}
			<g stroke={ENCRE} strokeWidth={ti * 1.1} fill="none" strokeLinecap="round">
				{e.sourcils === "inquiet" ? (<><path d={`M${xg - 16},${yeuxY - 22} L${xg + 14},${yeuxY - 30}`} /><path d={`M${xd + 16},${yeuxY - 22} L${xd - 14},${yeuxY - 30}`} /></>) : null}
				{e.sourcils === "fronce" ? (<><path d={`M${xg - 16},${yeuxY - 30} L${xg + 16},${yeuxY - 20}`} /><path d={`M${xd + 16},${yeuxY - 30} L${xd - 16},${yeuxY - 20}`} /></>) : null}
				{e.sourcils === "arque_d" ? <path d={`M${xd - 18},${yeuxY - 16} Q${xd},${yeuxY - 40} ${xd + 18},${yeuxY - 18}`} strokeWidth={ti * 1.6} /> : null}
				{e.sourcils === "stress"
					? [-1, 1].map((s) => {
							const x = s < 0 ? xg : xd;
							return (
								<g key={s}>
									<path d={`M${x - 22 * s},${yeuxY - 34} L${x + 16 * s},${yeuxY - 22}`} strokeWidth={ti * 1.6} />
									<path d={`M${x - 20 * s},${yeuxY - 44} L${x + 6 * s},${yeuxY - 36}`} />
									<path d={`M${x - 16 * s},${yeuxY - 52} L${x + 2 * s},${yeuxY - 46}`} />
								</g>
							);
						})
					: null}
				{e.rides ? (<><path d={`M${xg - 26},${yeuxY - 6} q-6,4 -8,10`} /><path d={`M${xd + 26},${yeuxY - 6} q6,4 8,10`} /></>) : null}
			</g>
			<g transform={`translate(${xg},${yeuxY}) scale(${sg * 1.6},1.6)`}><OeilDessin type={e.g} cote={-1} t={ti / 1.6} pup={e.pup ?? regard} ang={e.angG ?? 0} /></g>
			<g transform={`translate(${xd},${yeuxY}) scale(${sd * 1.6},1.6)`}><OeilDessin type={e.d} cote={1} t={ti / 1.6} pup={e.pup ?? regard} ang={e.angD ?? 0} /></g>
			<g transform={`translate(${fx + regard * 6},${by}) scale(${1.45 * (1 - 0.15 * Math.abs(regard))},1.45)`}><BoucheDessin type={e.bouche} t={ti / 1.45} id={`${uid}b`} /></g>
		</g>
	);
};
