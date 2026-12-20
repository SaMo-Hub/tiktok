import React from "react";
import {ENCRE} from "./style";

/*
 * Visage v3 : expressions relevées une à une sur les gros plans de la référence
 * (ref/visages/c-*.png). Repère tête : centre (0,0), tête ≈ 236 × 264.
 * Les yeux sont gros (≈ 14 % de la largeur de la tête) et très écartés.
 */

const BOUCHE_SOMBRE = "#2c1a17";
const BOUCHE_SAUMON = "#d98a78";
const BOUCHE_CLAIRE = "#efe7e5";
const LANGUE = "#e0897a";
const BLANC = "#fbfaf8";

export type OeilV = "malin_" | "amande_" | "peur_" | "ovale" | "blase" | "renfrogne" | "fache" | "malin" | "rire" | "amande" | "peur" | "serre" | "mort" | "triste";
export type BoucheV = "trait" | "malin" | "rire" | "degout" | "moue" | "cri" | "fache" | "peur" | "o" | "mort" | "pleure" | "sourire";
export type ExprV = {yeux: OeilV; bouche: BoucheV; rides?: boolean; sueur?: boolean; larmes?: boolean; regardPupille?: number};

/** Catalogue : chaque entrée copie un gros plan de la référence. */
export const VISAGES: Record<string, ExprV & {ref?: string}> = {
	neutre: {yeux: "ovale", bouche: "trait"},
	malin: {yeux: "malin", bouche: "malin", ref: "grin"}, // 7:45, sourire carnassier, doigt au menton
	rire: {yeux: "rire", bouche: "rire", ref: "rire"}, // 14:45, éclat de rire
	degout: {yeux: "amande", bouche: "degout", rides: true, ref: "gene"}, // 14:45, recule, dégoûté
	renfrogne: {yeux: "renfrogne", bouche: "moue", rides: true, ref: "renfrogne"}, // 18:15, explorateur
	blase: {yeux: "blase", bouche: "trait", ref: "moqueur"}, // 16:45, regard en coin
	hurle: {yeux: "serre", bouche: "cri", rides: true, ref: "cri2"}, // 2:15, hurle
	fache: {yeux: "fache", bouche: "fache", rides: true, ref: "fache1"}, // 4:45, face à face
	peur: {yeux: "peur", bouche: "peur", sueur: true, regardPupille: -1, ref: "barbu"}, // 15:15
	mort: {yeux: "mort", bouche: "mort"},
	pleure: {yeux: "serre", bouche: "pleure", larmes: true, rides: true, ref: "roi"}, // 1:45, roi en pleurs
	sourire: {yeux: "ovale", bouche: "sourire"},
};

// ── Yeux ──────────────────────────────────────────────────────────────────
// cote = -1 : œil à gauche de l'écran ; « intérieur » = vers le nez.
const Oeil: React.FC<{type: OeilV; x: number; y: number; cote: 1 | -1; t: number; pup?: number; id: string}> = ({type, x, y, cote, t, pup = 0, id}) => {
	const T = t * 1.5; // trait des paupières
	switch (type) {
		case "ovale":
			return <ellipse cx={x} cy={y} rx={14} ry={19} fill={ENCRE} />;
		case "blase": {
			// œil noir coupé à plat par la paupière, pupille poussée vers un côté
			const px = x + pup * 6;
			return (
				<g>
					<clipPath id={id}><rect x={x - 40} y={y - 4} width={80} height={40} /></clipPath>
					<ellipse cx={px} cy={y + 2} rx={19} ry={16} fill={ENCRE} clipPath={`url(#${id})`} />
					<path d={`M${x - 26},${y - 5} Q${x},${y - 9} ${x + 26},${y - 4}`} stroke={ENCRE} strokeWidth={T} fill="none" strokeLinecap="round" />
				</g>
			);
		}
		case "renfrogne": {
			// œil noir large sous une paupière en biais (côté nez plus bas), sourcil épais au-dessus
			const s = -cote; // pente : intérieur bas
			return (
				<g>
					<clipPath id={id}><path d={`M${x - 40},${y - 6 - 10 * s} L${x + 40},${y - 6 + 10 * s} L${x + 40},${y + 40} L${x - 40},${y + 40}Z`} /></clipPath>
					<ellipse cx={x} cy={y + 2} rx={20} ry={17} fill={ENCRE} clipPath={`url(#${id})`} />
					<path d={`M${x - 28},${y - 7 - 13 * s} L${x + 28},${y - 7 + 13 * s}`} stroke={ENCRE} strokeWidth={T} strokeLinecap="round" />
					<path d={`M${x - 26 * -cote},${y - 30 + 6} L${x + 30 * -cote},${y - 30 - 10}`} stroke={ENCRE} strokeWidth={t * 2.2} strokeLinecap="round" transform={`translate(0,${-2})`} opacity={0} />
					{/* sourcil : trait épais effilé, plus haut côté extérieur */}
					<path d={`M${x + 22 * -cote},${y - 26} Q${x},${y - 38} ${x + 30 * cote},${y - 44} Q${x + 2 * cote},${y - 30} ${x + 22 * -cote},${y - 18}Z`} fill={ENCRE} />
				</g>
			);
		}
		case "fache": {
			// coin noir : bord haut droit et très incliné vers le nez
			const s = -cote;
			return (
				<g>
					<path d={`M${x - 20},${y - 2 - 14 * s} L${x + 20},${y - 2 + 14 * s} Q${x + 16},${y + 16} ${x},${y + 16} Q${x - 16},${y + 16} ${x - 20},${y - 2 - 14 * s}Z`} fill={ENCRE} />
					<path d={`M${x - 30},${y - 16 - 18 * s} L${x + 30},${y - 12 + 18 * s}`} stroke={ENCRE} strokeWidth={t * 2.2} strokeLinecap="round" />
				</g>
			);
		}
		case "malin":
			return <g transform={`translate(${x},${y + 6}) scale(1.4) translate(${-x},${-y})`}><Oeil type="malin_" x={x} y={y} cote={cote} t={t / 1.4} id={id} /></g>;
		case "malin_":
			// demi-disque noir (arrondi en bas), fine paupière en arc au-dessus, sourcil fin plus haut
			return (
				<g>
					<path d={`M${x - 17},${y - 2} Q${x},${y - 6} ${x + 17},${y - 2} Q${x + 15},${y + 15} ${x},${y + 15} Q${x - 15},${y + 15} ${x - 17},${y - 2}Z`} fill={ENCRE} />
					<path d={`M${x - 22},${y - 4} Q${x},${y - 16} ${x + 22},${y - 4}`} stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round" />
					<path d={`M${x - 14},${y - 30} Q${x + 2},${y - 38} ${x + 16},${y - 30}`} stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round" />
				</g>
			);
		case "rire":
			// arc fermé (∩) avec petits cils aux deux bouts, sourcil arqué haut
			return (
				<g stroke={ENCRE} strokeLinecap="round" fill="none">
					<path d={`M${x - 22},${y + 6} Q${x},${y - 20} ${x + 22},${y + 6}`} strokeWidth={T} />
					<path d={`M${x - 22},${y + 6} l-7,3`} strokeWidth={t} />
					<path d={`M${x + 22},${y + 6} l7,3`} strokeWidth={t} />
					<path d={`M${x - 16},${y - 40} Q${x + 2},${y - 52} ${x + 18},${y - 40}`} strokeWidth={T} />
				</g>
			);
		case "amande":
			return <g transform={`translate(${x},${y}) scale(1.35) translate(${-x},${-y})`}><Oeil type="amande_" x={x} y={y} cote={cote} t={t / 1.35} id={id} /></g>;
		case "amande_":
			// œil blanc sans pupille, contour en amande, sourcil épais très incliné
			return (
				<g>
					<path d={`M${x - 20},${y + 2} Q${x - 4},${y - 16} ${x + 20},${y - 2} Q${x + 2},${y + 18} ${x - 20},${y + 2}Z`} fill={BLANC} stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
					<path d={`M${x - 26 * -cote},${y - 22} L${x + 24 * -cote},${y - 34}`} stroke={ENCRE} strokeWidth={t * 2} strokeLinecap="round" transform={`rotate(0)`} />
					<path d={`M${x + 28 * cote},${y - 6} l${8 * cote},-4 M${x + 28 * cote},${y + 4} l${9 * cote},2`} stroke={ENCRE} strokeWidth={t * 0.8} strokeLinecap="round" />
				</g>
			);
		case "peur":
			return <g transform={`translate(${x},${y}) scale(1.35) translate(${-x},${-y})`}><Oeil type="peur_" x={x} y={y} cote={cote} t={t / 1.35} pup={pup} id={id} /></g>;
		case "peur_":
			// œil blanc en amande, petite pupille collée sur le côté, sourcil relevé
			return (
				<g>
					<path d={`M${x - 24},${y + 2} Q${x},${y - 20} ${x + 24},${y + 2} Q${x},${y + 18} ${x - 24},${y + 2}Z`} fill={BLANC} stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
					<ellipse cx={x + pup * 12} cy={y + 1} rx={7} ry={9} fill={ENCRE} />
					<path d={`M${x - 22},${y - 30 + 6 * -cote} Q${x},${y - 40} ${x + 22},${y - 30 + 6 * cote}`} stroke={ENCRE} strokeWidth={T} fill="none" strokeLinecap="round" />
				</g>
			);
		case "serre":
			// yeux plissés en chevrons, rides autour
			return (
				<g stroke={ENCRE} strokeLinecap="round" strokeLinejoin="round" fill="none">
					<path d={`M${x - 20 * cote},${y - 12} L${x + 14 * cote},${y + 2} L${x - 20 * cote},${y + 12}`} strokeWidth={T} />
					<path d={`M${x - 26 * cote},${y - 24} q${10 * cote},-4 ${20 * cote},-14`} strokeWidth={t} />
					<path d={`M${x - 30 * cote},${y + 22} q${12 * cote},6 ${22 * cote},4`} strokeWidth={t} />
					<path d={`M${x + 26 * cote},${y - 26} L${x - 14 * cote},${y - 36}`} strokeWidth={t * 2} />
				</g>
			);
		case "mort":
			return (
				<g stroke={ENCRE} strokeWidth={T} strokeLinecap="round">
					<path d={`M${x - 14},${y - 14} L${x + 14},${y + 14} M${x + 14},${y - 14} L${x - 14},${y + 14}`} />
				</g>
			);
		case "triste":
			return (
				<g>
					<ellipse cx={x} cy={y + 3} rx={13} ry={17} fill={ENCRE} />
					<path d={`M${x - 22},${y - 26 + 10 * -cote} L${x + 22},${y - 26 - 10 * -cote}`} stroke={ENCRE} strokeWidth={t * 2} strokeLinecap="round" />
				</g>
			);
	}
};

// ── Bouches ───────────────────────────────────────────────────────────────
const crochets = (x: number, y: number, demi: number, t: number, haut = true) => (
	<g stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round">
		<path d={`M${x - demi - 2},${y} q-10,${haut ? -4 : 6} -12,${haut ? -14 : 14}`} />
		<path d={`M${x + demi + 2},${y} q10,${haut ? -4 : 6} 12,${haut ? -14 : 14}`} />
	</g>
);

const Ouverte: React.FC<{d: string; fond: string; id: string; t: number; children?: React.ReactNode}> = ({d, fond, id, t, children}) => (
	<g>
		<clipPath id={id}><path d={d} /></clipPath>
		<path d={d} fill={fond} />
		<g clipPath={`url(#${id})`}>{children}</g>
		<path d={d} fill="none" stroke={ENCRE} strokeWidth={t * 1.3} strokeLinejoin="round" />
	</g>
);

const BoucheV: React.FC<{type: BoucheV; x: number; y: number; t: number; parle: number; id: string}> = ({type, x, y, t, parle, id}) => {
	if (parle > 0.12 && (type === "trait" || type === "sourire")) {
		const h = 14 + parle * 40, w = 30 + parle * 10;
		const d = `M${x - w},${y - 4} Q${x},${y - 8} ${x + w},${y - 4} Q${x + w * 0.9},${y + h} ${x},${y + h} Q${x - w * 0.9},${y + h} ${x - w},${y - 4}Z`;
		return (
			<Ouverte d={d} fond={BOUCHE_SOMBRE} id={id} t={t}>
				<ellipse cx={x + 4} cy={y + h + 2} rx={w * 0.7} ry={h * 0.5} fill={LANGUE} />
			</Ouverte>
		);
	}
	switch (type) {
		case "trait":
			return (
				<g stroke={ENCRE} strokeWidth={t * 1.2} fill="none" strokeLinecap="round">
					<path d={`M${x - 20},${y} Q${x},${y + 4} ${x + 20},${y - 2}`} />
				</g>
			);
		case "sourire":
			return (
				<g stroke={ENCRE} strokeWidth={t * 1.2} fill="none" strokeLinecap="round">
					<path d={`M${x - 34},${y - 8} Q${x},${y + 20} ${x + 34},${y - 8}`} />
					<path d={`M${x - 38},${y - 4} l-6,-8 M${x + 38},${y - 4} l6,-8`} strokeWidth={t} />
				</g>
			);
		case "malin": {
			// grand sourire rectangulaire plein de dents, coins remontés en crochets
			const d = `M${x - 70},${y - 22} Q${x - 30},${y - 6} ${x + 70},${y - 26} Q${x + 66},${y + 30} ${x + 30},${y + 38} Q${x - 30},${y + 44} ${x - 62},${y + 16} Q${x - 72},${y} ${x - 70},${y - 22}Z`;
			return (
				<g>
					<Ouverte d={d} fond={BLANC} id={id} t={t}>
						<path d={`M${x - 70},${y + 6} Q${x},${y + 18} ${x + 70},${y + 2}`} stroke={ENCRE} strokeWidth={t * 1.1} fill="none" />
					</Ouverte>
					<g stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round">
						<path d={`M${x - 74},${y - 26} q-6,-4 -4,-14`} />
						<path d={`M${x + 74},${y - 30} q6,-4 4,-14`} />
					</g>
				</g>
			);
		}
		case "rire": {
			// bouche en D : haut presque droit, bas très rond, intérieur clair, langue rose
			const d = `M${x - 54},${y - 18} Q${x},${y - 12} ${x + 54},${y - 20} Q${x + 50},${y + 56} ${x},${y + 60} Q${x - 50},${y + 56} ${x - 54},${y - 18}Z`;
			return (
				<Ouverte d={d} fond={BOUCHE_CLAIRE} id={id} t={t}>
					<path d={`M${x - 54},${y - 18} Q${x},${y - 12} ${x + 54},${y - 20} L${x + 54},${y - 4} Q${x},${y + 6} ${x - 54},${y - 4}Z`} fill="#d9cfcd" />
					<ellipse cx={x + 6} cy={y + 60} rx={34} ry={26} fill={LANGUE} stroke={ENCRE} strokeWidth={t * 0.8} />
				</Ouverte>
			);
		}
		case "degout": {
			// grimace large et ondulée, dents serrées, coins en crochets
			const d = `M${x - 64},${y - 8} q14,-14 30,-6 q16,-12 34,-2 q16,-10 32,-4 q12,-4 20,6 q-8,22 -24,26 q-18,10 -36,4 q-18,10 -34,2 q-16,4 -22,-26Z`;
			return (
				<g>
					<Ouverte d={d} fond={BLANC} id={id} t={t}>
						<path d={`M${x - 64},${y + 6} q30,-8 64,-2 q30,4 62,-2`} stroke={ENCRE} strokeWidth={t} fill="none" />
					</Ouverte>
					{crochets(x, y - 6, 66, t, false)}
				</g>
			);
		}
		case "moue": {
			// moue ouverte de l'explorateur : bord haut en arche, intérieur saumon, plis du menton
			const d = `M${x - 58},${y + 22} Q${x - 30},${y - 18} ${x},${y - 18} Q${x + 30},${y - 18} ${x + 58},${y + 22} Q${x},${y + 8} ${x - 58},${y + 22}Z`;
			return (
				<g>
					<Ouverte d={d} fond={BOUCHE_SAUMON} id={id} t={t}>
						<path d={`M${x - 58},${y + 22} Q${x},${y + 4} ${x + 58},${y + 22} L${x + 58},${y + 40} L${x - 58},${y + 40}Z`} fill="#b86a5c" />
					</Ouverte>
					<g stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round">
						<path d={`M${x - 70},${y + 40} q4,8 12,8`} />
						<path d={`M${x + 70},${y + 40} q-4,8 -12,8`} />
					</g>
				</g>
			);
		}
		case "cri": {
			// énorme bouche sombre : bord haut droit et large, rangée de dents, langue
			const d = `M${x - 66},${y - 22} L${x + 66},${y - 28} Q${x + 62},${y + 58} ${x + 10},${y + 70} Q${x - 50},${y + 70} ${x - 66},${y - 22}Z`;
			return (
				<g transform={`translate(${x},${y + 8}) scale(1.3) translate(${-x},${-y})`}>
				<Ouverte d={d} fond={BOUCHE_SOMBRE} id={id} t={t / 1.3}>
					<path d={`M${x - 70},${y - 40} L${x + 70},${y - 46} L${x + 70},${y - 12} L${x - 70},${y - 6}Z`} fill={BLANC} stroke={ENCRE} strokeWidth={t} />
					<ellipse cx={x + 14} cy={y + 70} rx={40} ry={26} fill={LANGUE} />
				</Ouverte>
				</g>
			);
		}
		case "fache": {
			// bouche serrée en colère : contour en losange aplati, intérieur saumon foncé
			const d = `M${x - 52},${y + 10} Q${x - 20},${y - 14} ${x},${y - 12} Q${x + 24},${y - 14} ${x + 52},${y + 8} Q${x + 20},${y + 22} ${x},${y + 20} Q${x - 22},${y + 24} ${x - 52},${y + 10}Z`;
			return (
				<g>
					<Ouverte d={d} fond={BOUCHE_SAUMON} id={id} t={t}>
						<path d={`M${x - 52},${y + 4} Q${x},${y - 8} ${x + 52},${y + 2}`} stroke="#b86a5c" strokeWidth={10} fill="none" />
					</Ouverte>
					{crochets(x, y + 10, 54, t, false)}
				</g>
			);
		}
		case "peur": {
			// bouche tremblante avec dents (barbu inquiet)
			const d = `M${x - 46},${y + 4} q10,-12 22,-6 q12,-8 24,-2 q12,-8 24,-2 q10,-6 16,6 q-6,14 -20,14 q-12,6 -24,0 q-14,6 -26,0 q-12,4 -16,-10Z`;
			return (
				<g>
					<Ouverte d={d} fond={BLANC} id={id} t={t}>
						<path d={`M${x - 46},${y + 8} q22,-6 46,-2 q22,4 44,-2`} stroke={ENCRE} strokeWidth={t} fill="none" />
					</Ouverte>
					{crochets(x, y + 4, 48, t, false)}
				</g>
			);
		}
		case "o":
			return <ellipse cx={x} cy={y + 10} rx={18} ry={24} fill={BOUCHE_SOMBRE} stroke={ENCRE} strokeWidth={t * 1.2} />;
		case "mort":
			return <path d={`M${x - 20},${y + 6} q6,-10 12,0 t12,0 t12,0`} stroke={ENCRE} strokeWidth={t * 1.2} fill="none" strokeLinecap="round" />;
		case "pleure": {
			const d = `M${x - 44},${y - 10} Q${x},${y - 22} ${x + 44},${y - 10} Q${x + 34},${y + 40} ${x},${y + 40} Q${x - 34},${y + 40} ${x - 44},${y - 10}Z`;
			return (
				<Ouverte d={d} fond={BOUCHE_SOMBRE} id={id} t={t}>
					<path d={`M${x - 50},${y - 26} Q${x},${y - 36} ${x + 50},${y - 26} L${x + 50},${y - 2} Q${x},${y - 10} ${x - 50},${y - 2}Z`} fill={BLANC} stroke={ENCRE} strokeWidth={t} />
					<ellipse cx={x} cy={y + 42} rx={28} ry={18} fill={LANGUE} />
				</Ouverte>
			);
		}
	}
};

export const Visage: React.FC<{expr: ExprV; regard: number; t: number; parle?: number; id: string; moustache?: boolean}> = ({
	expr, regard, t, parle = 0, id, moustache = false,
}) => {
	// Proportions mesurées sur la référence (tête W = 122, H = 128) :
	// yeux à -28 (au-dessus du milieu), écart ±58, bouche à +34 ; traits agrandis ×1,2.
	const k = 1.2;
	const tt = t / k;
	const fx = regard * 34;
	const ey = -28 / k, ec = 58 / k, by = (moustache ? 48 : 34) / k;
	const r = regard;
	const xg = -ec * (1 + 0.1 * r), xd = ec * (1 - 0.1 * r);
	const sg = r < 0 ? 1 - 0.28 * -r : 1, sd = r > 0 ? 1 - 0.28 * r : 1; // œil lointain plus étroit
	return (
		<g transform={`translate(${fx},0) scale(${k})`}>
			{expr.rides ? (
				<g stroke={ENCRE} strokeWidth={tt * 0.8} fill="none" strokeLinecap="round">
					<path d={`M-8,${ey - 44} l-6,-10 M8,${ey - 44} l6,-10`} />
					<path d={`M${xg - 26},${by - 20} q-8,12 -4,26`} />
					<path d={`M${xd + 26},${by - 20} q8,12 4,26`} />
				</g>
			) : null}
			<g transform={`translate(${xg},${ey}) scale(${sg},1)`}>
				<Oeil type={expr.yeux} x={0} y={0} cote={-1} t={tt} pup={expr.regardPupille ?? r} id={`${id}og`} />
			</g>
			<g transform={`translate(${xd},${ey}) scale(${sd},1)`}>
				<Oeil type={expr.yeux} x={0} y={0} cote={1} t={tt} pup={expr.regardPupille ?? r} id={`${id}od`} />
			</g>
			<g transform={`translate(0,${by}) scale(${1 - 0.12 * Math.abs(r)},1)`}>
				<BoucheV type={expr.bouche} x={0} y={0} t={tt} parle={parle} id={`${id}b`} />
			</g>
			{expr.sueur ? (
				<g fill="#8fd3f0" stroke={ENCRE} strokeWidth={tt * 0.8}>
					<path d={`M${xd + 34},${ey - 40} q-14,26 -6,36 q12,6 16,-8 q0,-12 -10,-28z`} />
					<path d={`M${xg - 40},${ey - 10} q-10,18 -4,26 q9,4 12,-6 q0,-9 -8,-20z`} />
				</g>
			) : null}
			{expr.larmes ? (
				<g fill="#7cc4ee" stroke={ENCRE} strokeWidth={tt * 0.7}>
					<path d={`M${xg - 6},${ey + 14} q-14,40 -6,84 q14,6 18,-6 q-4,-40 -12,-78z`} />
					<path d={`M${xd + 6},${ey + 14} q14,40 6,84 q-14,6 -18,-6 q4,-40 12,-78z`} />
				</g>
			) : null}
		</g>
	);
};
