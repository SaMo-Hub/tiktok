import React, {useId} from "react";
import {
	BOUCHE, CHEVEUX, Cheveux, DENTS, ENCRE, LANGUE, PEAU, PEAU_OMBRE, PEAU_OMBRE2, Tissu, TISSUS,
} from "./style";

/*
 * Personnage « cartoon d'histoire » en SVG pur.
 * Repère : origine au sol, entre les pieds ; y vers le bas ; hauteur totale ≈ 560 unités.
 * Ombrage : aplat gris du côté opposé à la lumière (copie décalée de la forme, découpée par elle).
 * Contour : trait brun-noir épais, joints ronds.
 */

export type Yeux = "point" | "content" | "ferme" | "plisse" | "mi_clos" | "grand" | "colere";
export type Sourcils = "aucun" | "neutre" | "colere" | "inquiet" | "leve" | "suffisant";
export type Bouche = "neutre" | "sourire" | "rire" | "cri" | "grimace" | "triste" | "o" | "moue" | "ondule" | "bave";
export type Main = "ouverte" | "poing" | "index" | "pouce";
export type Bras = {a: number; b: number; main?: Main; devant?: boolean};

export type Expression = {yeux: Yeux; sourcils: Sourcils; bouche: Bouche; sueur?: boolean; larmes?: boolean; rougeur?: boolean};

export const EXPRESSIONS: Record<string, Expression> = {
	neutre: {yeux: "point", sourcils: "neutre", bouche: "neutre"},
	content: {yeux: "content", sourcils: "leve", bouche: "rire"},
	sourire: {yeux: "point", sourcils: "neutre", bouche: "sourire"},
	colere: {yeux: "colere", sourcils: "colere", bouche: "grimace"},
	hurle: {yeux: "plisse", sourcils: "colere", bouche: "cri"},
	peur: {yeux: "grand", sourcils: "inquiet", bouche: "ondule", sueur: true},
	triste: {yeux: "ferme", sourcils: "inquiet", bouche: "triste"},
	pleure: {yeux: "plisse", sourcils: "inquiet", bouche: "cri", larmes: true},
	blase: {yeux: "mi_clos", sourcils: "aucun", bouche: "neutre"},
	suffisant: {yeux: "mi_clos", sourcils: "suffisant", bouche: "moue"},
	choc: {yeux: "grand", sourcils: "leve", bouche: "o"},
	reveur: {yeux: "ferme", sourcils: "leve", bouche: "bave", rougeur: true},
};

export const POSES: Record<string, {g: Bras; d: Bras}> = {
	repos: {g: {a: 12, b: 8}, d: {a: 12, b: 8}},
	pointe: {g: {a: 12, b: 6}, d: {a: 78, b: 88, main: "index"}},
	bras_croises: {g: {a: 20, b: -100, main: "poing", devant: true}, d: {a: 20, b: -100, main: "poing", devant: true}},
	victoire: {g: {a: 150, b: 168, main: "poing"}, d: {a: 150, b: 168, main: "poing"}},
	hausse: {g: {a: 38, b: 118}, d: {a: 38, b: 118}},
	hanches: {g: {a: 52, b: -42, main: "poing"}, d: {a: 52, b: -42, main: "poing"}},
	menton: {g: {a: 12, b: 8}, d: {a: 22, b: -150, main: "poing", devant: true}},
	desespoir: {g: {a: 138, b: -170, devant: true}, d: {a: 138, b: -170, devant: true}},
	presente: {g: {a: 12, b: 8}, d: {a: 55, b: 100}},
	pouce: {g: {a: 12, b: 8}, d: {a: 30, b: -120, main: "pouce", devant: true}},
};

export type PersoProps = {
	tissu?: Tissu;
	tissu2?: Tissu; // écharpe / bordure
	tenue?: "tunique" | "toge" | "robe";
	cape?: Tissu | null;
	cheveux?: "boucles" | "court" | "long" | "chauve" | "chignon";
	couleurCheveux?: Cheveux;
	barbe?: "aucune" | "longue" | "courte" | "moustache";
	chapeau?: "aucun" | "couronne" | "laurier" | "bandeau" | "casque";
	expression?: keyof typeof EXPRESSIONS | Expression;
	pose?: keyof typeof POSES | {g: Bras; d: Bras};
	regard?: number; // -1 (vers la gauche de l'écran) … 1 (vers la droite)
	inclinaison?: number; // degrés, tête
	parle?: number; // ouverture de bouche 0…1 (lip-sync)
	cligne?: boolean;
	lumiere?: number; // 1 : lumière à gauche (ombre à droite) ; -1 : inverse
	trait?: number; // épaisseur du contour
	echelleTete?: number;
	sansJambes?: boolean;
};

// ── Formes de base ─────────────────────────────────────────────────────────
const TETE_W = 122;
const TETE_H = 124;
const tetePath = (w = TETE_W, h = TETE_H) =>
	`M0,${-h} C${w * 0.72},${-h} ${w},${-h * 0.62} ${w},${-h * 0.06} C${w},${h * 0.56} ${w * 0.6},${h} 0,${h} ` +
	`C${-w * 0.6},${h} ${-w},${h * 0.56} ${-w},${-h * 0.06} C${-w},${-h * 0.62} ${-w * 0.72},${-h} 0,${-h}Z`;

const propre = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, "");

/** Forme pleine avec aplat d'ombre et contour. */
const Forme: React.FC<{
	d: string; couleur: string; ombre: string; id: string; decal?: [number, number]; trait?: number; reflet?: string;
}> = ({d, couleur, ombre, id, decal = [-22, -10], trait = 7, reflet}) => (
	<g>
		<clipPath id={id}>
			<path d={d} />
		</clipPath>
		<path d={d} fill={ombre} />
		<g clipPath={`url(#${id})`}>
			<path d={d} fill={couleur} transform={`translate(${decal[0]},${decal[1]})`} />
			{reflet ? <path d={d} fill="none" stroke={reflet} strokeWidth={10} opacity={0.55} transform={`translate(${decal[0] * 0.9 + 8},${decal[1] + 8})`} /> : null}
		</g>
		<path d={d} fill="none" stroke={ENCRE} strokeWidth={trait} strokeLinejoin="round" strokeLinecap="round" />
	</g>
);

/** Union de cercles avec contour commun (cheveux, nuages, barbe). */
export const Boules: React.FC<{
	c: [number, number, number][]; couleur: string; ombre?: string; id: string; trait?: number; decal?: [number, number]; extra?: string;
}> = ({c, couleur, ombre, id, trait = 7, decal = [-14, -10], extra}) => (
	<g>
		{c.map(([x, y, r], i) => <circle key={`o${i}`} cx={x} cy={y} r={r + trait / 2} fill={ENCRE} />)}
		{extra ? <path d={extra} fill={ENCRE} stroke={ENCRE} strokeWidth={trait} strokeLinejoin="round" /> : null}
		<clipPath id={id}>
			{c.map(([x, y, r], i) => <circle key={`k${i}`} cx={x} cy={y} r={r - trait / 2 + 0.5} />)}
			{extra ? <path d={extra} /> : null}
		</clipPath>
		<g clipPath={`url(#${id})`}>
			<rect x={-2000} y={-2000} width={4000} height={4000} fill={ombre ?? couleur} />
			{c.map(([x, y, r], i) => <circle key={`f${i}`} cx={x + decal[0]} cy={y + decal[1]} r={r} fill={couleur} />)}
			{extra ? <path d={extra} fill={couleur} transform={`translate(${decal[0]},${decal[1]})`} /> : null}
		</g>
	</g>
);

/** Membre : segment arrondi rempli, contour par un trait plus large dessous. */
const Membre: React.FC<{x1: number; y1: number; x2: number; y2: number; l: number; couleur: string; trait: number}> = ({x1, y1, x2, y2, l, couleur, trait}) => (
	<g strokeLinecap="round">
		<line x1={x1} y1={y1} x2={x2} y2={y2} stroke={ENCRE} strokeWidth={l + trait * 2} />
		<line x1={x1} y1={y1} x2={x2} y2={y2} stroke={couleur} strokeWidth={l} />
	</g>
);

// ── Mains (moufles blanches) dessinées pointe vers +y depuis le poignet ────
const MainDessin: React.FC<{type: Main; trait: number; miroir: boolean}> = ({type, trait, miroir}) => {
	const s = miroir ? -1 : 1;
	const t = trait;
	const doigt = (x: number, y: number, l: number, ang: number, r = 8.5) => {
		const rad = (ang * Math.PI) / 180;
		return {x1: x, y1: y, x2: x + Math.sin(rad) * l, y2: y + Math.cos(rad) * l, r};
	};
	let doigts: ReturnType<typeof doigt>[] = [];
	if (type === "ouverte") doigts = [doigt(-11, 22, 20, -18), doigt(-2, 24, 23, -4), doigt(8, 23, 21, 10), doigt(15, 18, 16, 28, 7.5), doigt(-17, 8, 18, -70, 8)];
	if (type === "index") doigts = [doigt(-2, 22, 30, 0), doigt(-17, 10, 14, -60, 8)];
	if (type === "pouce") doigts = [doigt(-14, 4, 24, -150, 8.5)];
	return (
		<g transform={`scale(${s},1)`}>
			{/* passe contour */}
			<ellipse cx={0} cy={16} rx={20 + t / 2} ry={19 + t / 2} fill={ENCRE} />
			{doigts.map((d, i) => <line key={`o${i}`} x1={d.x1} y1={d.y1} x2={d.x2} y2={d.y2} stroke={ENCRE} strokeWidth={d.r * 2 + t} strokeLinecap="round" />)}
			{/* passe remplissage */}
			<ellipse cx={0} cy={16} rx={20 - t / 2 + 1} ry={19 - t / 2 + 1} fill={PEAU} />
			{doigts.map((d, i) => <line key={`f${i}`} x1={d.x1} y1={d.y1} x2={d.x2} y2={d.y2} stroke={PEAU} strokeWidth={d.r * 2 - t + 2} strokeLinecap="round" />)}
			{/* plis des doigts repliés */}
			{type !== "ouverte" ? (
				<g stroke={ENCRE} strokeWidth={t * 0.55} strokeLinecap="round" fill="none">
					<path d="M-12,28 q5,-6 9,0" />
					<path d="M-2,30 q5,-6 9,0" />
					<path d="M8,27 q4,-5 8,0" />
				</g>
			) : null}
			{/* ombre de la paume */}
			<path d="M8,4 q14,10 6,28 q-6,4 -10,2 q10,-14 4,-30z" fill={PEAU_OMBRE} opacity={0.8} />
		</g>
	);
};

// ── Visage ────────────────────────────────────────────────────────────────
const Oeil: React.FC<{type: Yeux; x: number; y: number; cote: 1 | -1; trait: number; cligne?: boolean}> = ({type, x, y, cote, trait, cligne}) => {
	if (cligne && type !== "content" && type !== "ferme" && type !== "plisse") type = "ferme";
	switch (type) {
		case "point":
			return <ellipse cx={x} cy={y} rx={8.5} ry={13} fill={ENCRE} />;
		case "content":
			return <path d={`M${x - 15},${y + 6} Q${x},${y - 14} ${x + 15},${y + 6}`} stroke={ENCRE} strokeWidth={trait} fill="none" strokeLinecap="round" />;
		case "ferme":
			return <path d={`M${x - 14},${y} Q${x},${y + 10} ${x + 14},${y}`} stroke={ENCRE} strokeWidth={trait} fill="none" strokeLinecap="round" />;
		case "plisse":
			return <path d={`M${x - 13 * cote},${y - 11} L${x + 11 * cote},${y} L${x - 13 * cote},${y + 10}`} stroke={ENCRE} strokeWidth={trait} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
		case "mi_clos":
			return (
				<g>
					<path d={`M${x - 10},${y} A10,11 0 0 0 ${x + 10},${y}Z`} fill={ENCRE} />
					<path d={`M${x - 15},${y - 1} L${x + 15},${y - 2}`} stroke={ENCRE} strokeWidth={trait * 0.9} strokeLinecap="round" />
				</g>
			);
		case "grand":
			return (
				<g>
					<ellipse cx={x} cy={y} rx={17} ry={21} fill={DENTS} stroke={ENCRE} strokeWidth={trait * 0.8} />
					<circle cx={x + 2 * cote} cy={y + 2} r={5.5} fill={ENCRE} />
				</g>
			);
		case "colere":
			return <path d={`M${x - 10},${y - 3 + 5 * cote} L${x + 10},${y - 3 - 5 * cote} A10,10 0 0 1 ${x - 10},${y - 3 + 5 * cote}Z`} fill={ENCRE} transform={`rotate(${cote * 0},${x},${y})`} />;
	}
};

const Sourcil: React.FC<{type: Sourcils; x: number; y: number; cote: 1 | -1; trait: number}> = ({type, x, y, cote, trait}) => {
	if (type === "aucun") return null;
	// cote = -1 : sourcil gauche de l'écran ; angle positif = extrémité intérieure plus basse
	const ang = {neutre: 0, colere: 24, inquiet: -20, leve: -6, suffisant: cote === -1 ? 10 : -14}[type];
	const dy = {neutre: 0, colere: 6, inquiet: -4, leve: -12, suffisant: cote === -1 ? 2 : -8}[type];
	const l = 19;
	return (
		<line
			x1={x - l} y1={y + dy} x2={x + l} y2={y + dy}
			stroke={ENCRE} strokeWidth={trait * 1.45} strokeLinecap="round"
			transform={`rotate(${ang * -cote},${x},${y + dy})`}
		/>
	);
};

const BoucheDessin: React.FC<{type: Bouche; x: number; y: number; parle: number; trait: number}> = ({type, x, y, parle, trait}) => {
	const t = trait;
	// lip-sync : les bouches fermées s'ouvrent selon `parle`
	if (parle > 0.12 && (type === "neutre" || type === "triste" || type === "moue" || type === "ondule")) {
		const h = 10 + parle * 34;
		const w = 26 + parle * 8;
		return (
			<g>
				<path d={`M${x - w},${y - 4} Q${x},${y - 10} ${x + w},${y - 4} Q${x + w * 0.8},${y + h} ${x},${y + h} Q${x - w * 0.8},${y + h} ${x - w},${y - 4}Z`} fill={BOUCHE} stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
				<path d={`M${x - w * 0.55},${y + h - 2} Q${x},${y + h * 0.45} ${x + w * 0.55},${y + h - 2}`} fill={LANGUE} />
			</g>
		);
	}
	switch (type) {
		case "neutre":
			return <path d={`M${x - 16},${y} Q${x},${y + 5} ${x + 16},${y - 1}`} stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round" />;
		case "sourire":
			return <path d={`M${x - 26},${y - 6} Q${x},${y + 18} ${x + 26},${y - 6}`} stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round" />;
		case "rire": {
			const h = 42 + parle * 10;
			return (
				<g>
					<clipPath id={`br${Math.round(x)}${Math.round(y)}`}>
						<path d={`M${x - 40},${y - 10} Q${x},${y - 4} ${x + 40},${y - 10} Q${x + 34},${y + h} ${x},${y + h} Q${x - 34},${y + h} ${x - 40},${y - 10}Z`} />
					</clipPath>
					<path d={`M${x - 40},${y - 10} Q${x},${y - 4} ${x + 40},${y - 10} Q${x + 34},${y + h} ${x},${y + h} Q${x - 34},${y + h} ${x - 40},${y - 10}Z`} fill={BOUCHE} />
					<g clipPath={`url(#br${Math.round(x)}${Math.round(y)})`}>
						<rect x={x - 45} y={y - 14} width={90} height={16} fill={DENTS} />
						<ellipse cx={x + 4} cy={y + h + 6} rx={26} ry={20} fill={LANGUE} />
					</g>
					<path d={`M${x - 40},${y - 10} Q${x},${y - 4} ${x + 40},${y - 10} Q${x + 34},${y + h} ${x},${y + h} Q${x - 34},${y + h} ${x - 40},${y - 10}Z`} fill="none" stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
				</g>
			);
		}
		case "cri": {
			const h = 64 + parle * 14;
			const d = `M${x - 30},${y - 14} Q${x},${y - 22} ${x + 30},${y - 14} Q${x + 44},${y + h * 0.6} ${x + 22},${y + h} Q${x},${y + h + 6} ${x - 22},${y + h} Q${x - 44},${y + h * 0.6} ${x - 30},${y - 14}Z`;
			return (
				<g>
					<clipPath id={`bc${Math.round(x)}${Math.round(y)}`}><path d={d} /></clipPath>
					<path d={d} fill={BOUCHE} />
					<g clipPath={`url(#bc${Math.round(x)}${Math.round(y)})`}>
						<rect x={x - 50} y={y - 26} width={100} height={22} fill={DENTS} />
						<ellipse cx={x} cy={y + h + 2} rx={30} ry={22} fill={LANGUE} />
					</g>
					<path d={d} fill="none" stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
				</g>
			);
		}
		case "grimace": {
			const d = `M${x - 34},${y - 8} Q${x},${y - 14} ${x + 34},${y - 8} L${x + 30},${y + 22} Q${x},${y + 28} ${x - 30},${y + 22}Z`;
			return (
				<g>
					<path d={d} fill={DENTS} stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
					<path d={`M${x - 32},${y + 8} Q${x},${y + 4} ${x + 32},${y + 8}`} stroke={ENCRE} strokeWidth={t * 0.6} fill="none" />
					{[-16, 0, 16].map((dx) => <line key={dx} x1={x + dx} y1={y - 9} x2={x + dx} y2={y + 24} stroke={ENCRE} strokeWidth={t * 0.5} />)}
				</g>
			);
		}
		case "triste":
			return <path d={`M${x - 20},${y + 8} Q${x},${y - 10} ${x + 20},${y + 8}`} stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round" />;
		case "o":
			return <ellipse cx={x} cy={y + 8} rx={13 + parle * 4} ry={17 + parle * 8} fill={BOUCHE} stroke={ENCRE} strokeWidth={t} />;
		case "moue":
			return <path d={`M${x - 18},${y + 2} Q${x + 2},${y + 6} ${x + 20},${y - 10}`} stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round" />;
		case "ondule":
			return <path d={`M${x - 24},${y + 4} q6,-8 12,0 t12,0 t12,0 t12,0`} stroke={ENCRE} strokeWidth={t} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
		case "bave":
			return (
				<g>
					<path d={`M${x - 22},${y - 4} Q${x},${y + 22} ${x + 22},${y - 4}Z`} fill={BOUCHE} stroke={ENCRE} strokeWidth={t} strokeLinejoin="round" />
					<path d={`M${x + 12},${y + 4} q4,16 0,22 q-5,-4 0,-22z`} fill="#bfe3f2" stroke={ENCRE} strokeWidth={t * 0.5} />
				</g>
			);
	}
};

// ── Cheveux, barbes, chapeaux (repère tête) ──────────────────────────────
const bouclesTete = (): [number, number, number][] => {
	const c: [number, number, number][] = [];
	for (let i = 0; i <= 12; i++) {
		const t = Math.PI * (0.92 + (i / 12) * 1.16);
		c.push([Math.cos(t) * 112, Math.sin(t) * 104 - 20, 36 + (i % 2) * 6]);
	}
	for (let i = 0; i < 6; i++) c.push([-78 + i * 31, -40 + (i % 2) * 8, 26]);
	c.push([0, -70, 70], [-50, -60, 50], [50, -60, 50]);
	return c;
};

const Coiffure: React.FC<{type: NonNullable<PersoProps["cheveux"]>; couleur: Cheveux; id: string; trait: number; arriere?: boolean}> = ({type, couleur, id, trait, arriere}) => {
	const [c, o, r] = CHEVEUX[couleur];
	if (type === "chauve") return null;
	if (type === "long") {
		const d = arriere
			? "M-118,-40 C-140,40 -130,150 -100,190 L100,190 C130,150 140,40 118,-40 C100,-130 -100,-130 -118,-40Z"
			: "M-122,10 C-128,-90 -60,-132 0,-130 C60,-132 128,-90 122,10 C110,-40 70,-78 0,-80 C-70,-78 -110,-40 -122,10Z";
		return <Forme d={d} couleur={c} ombre={o} id={id} trait={trait} decal={[-16, -6]} />;
	}
	if (arriere) {
		if (type === "chignon") return <Boules c={[[60, -96, 44]]} couleur={c} ombre={o} id={id} trait={trait} />;
		return null;
	}
	if (type === "boucles") {
		return (
			<g>
				<Boules c={bouclesTete()} couleur={c} ombre={o} id={id} trait={trait} decal={[-18, -14]} />
				{/* reflets en croissant */}
				<g stroke={r} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.9}>
					<path d="M-80,-92 q14,-14 30,-10" /><path d="M-20,-118 q16,-10 32,-2" /><path d="M-96,-40 q4,-14 16,-20" /><path d="M10,-80 q12,-8 26,-2" />
				</g>
			</g>
		);
	}
	if (type === "court") {
		const d = "M-120,-10 C-126,-96 -64,-130 0,-128 C64,-130 126,-96 120,-10 C112,-44 92,-58 66,-62 C40,-48 10,-56 -6,-70 C-30,-52 -80,-52 -120,-10Z";
		return <Forme d={d} couleur={c} ombre={o} id={id} trait={trait} decal={[-14, -8]} />;
	}
	if (type === "chignon") {
		const d = "M-121,0 C-128,-96 -64,-130 0,-128 C64,-130 128,-96 121,0 C106,-62 60,-80 0,-78 C-60,-80 -106,-62 -121,0Z";
		return <Forme d={d} couleur={c} ombre={o} id={id} trait={trait} decal={[-14, -8]} />;
	}
	return null;
};

const Barbe: React.FC<{type: NonNullable<PersoProps["barbe"]>; couleur: Cheveux; id: string; trait: number; rx: number}> = ({type, couleur, id, trait, rx}) => {
	const [c, o, r] = CHEVEUX[couleur];
	if (type === "aucune") return null;
	const moustache = `M${rx - 46},${52} C${rx - 40},${30} ${rx - 12},${30} ${rx},${40} C${rx + 12},${30} ${rx + 40},${30} ${rx + 46},${52} C${rx + 34},${48} ${rx + 14},${50} ${rx},${54} C${rx - 14},${50} ${rx - 34},${48} ${rx - 46},${52}Z`;
	if (type === "moustache") return <Forme d={moustache} couleur={c} ombre={o} id={id} trait={trait} decal={[-6, -6]} />;
	const bas = type === "longue" ? 205 : 150;
	const d = `M-112,20 C-100,90 -60,${bas - 40} ${rx},${bas} C60,${bas - 40} 100,90 112,20 C96,56 70,64 ${rx + 40},62 C${rx + 20},44 ${rx - 20},44 ${rx - 40},62 C-70,64 -96,56 -112,20Z`;
	return (
		<g>
			<Forme d={d} couleur={c} ombre={o} id={id} trait={trait} decal={[-16, -10]} />
			<g stroke={o} strokeWidth={trait * 0.7} strokeLinecap="round" fill="none">
				<path d={`M${rx - 50},100 q8,30 4,56`} /><path d={`M${rx + 46},96 q-6,30 -2,52`} /><path d={`M${rx},120 q2,30 0,${bas - 140}`} />
			</g>
			<path d={`M-70,80 q10,24 26,34`} stroke={r} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8} />
			<Forme d={moustache} couleur={c} ombre={o} id={`${id}m`} trait={trait} decal={[-6, -6]} />
		</g>
	);
};

const Chapeau: React.FC<{type: NonNullable<PersoProps["chapeau"]>; id: string; trait: number}> = ({type, id, trait}) => {
	if (type === "aucun") return null;
	if (type === "couronne") {
		const [c, o, r] = ["#e6b93a", "#b48a24", "#f8de7e"];
		const d = "M-86,-104 L-92,-176 L-56,-140 L-30,-196 L0,-146 L30,-196 L56,-140 L92,-176 L86,-104 Q0,-86 -86,-104Z";
		return (
			<g transform="rotate(-6,0,-120)">
				<Forme d={d} couleur={c} ombre={o} id={id} trait={trait} decal={[-12, -6]} />
				<path d="M-82,-118 Q0,-102 82,-118" stroke={r} strokeWidth={7} fill="none" strokeLinecap="round" />
				{[[-92, -180], [-30, -200], [30, -200], [92, -180]].map(([x, y], i) => (
					<circle key={i} cx={x} cy={y} r={11} fill={c} stroke={ENCRE} strokeWidth={trait} />
				))}
				<circle cx={0} cy={-118} r={11} fill="#c93a32" stroke={ENCRE} strokeWidth={trait * 0.8} />
			</g>
		);
	}
	if (type === "laurier") {
		const feuilles: React.ReactNode[] = [];
		for (let i = 0; i < 7; i++) {
			for (const s of [-1, 1]) {
				const t = Math.PI * (1.05 + i * 0.065) ;
				const x = s * Math.cos(t) * -112;
				const y = Math.sin(t) * 100 - 18;
				feuilles.push(<ellipse key={`${i}${s}`} cx={x} cy={y} rx={9} ry={19} fill="#6e9a48" stroke={ENCRE} strokeWidth={trait * 0.7} transform={`rotate(${s * (60 - i * 9)},${x},${y})`} />);
			}
		}
		return <g>{feuilles}</g>;
	}
	if (type === "bandeau") {
		return <path d="M-121,-46 Q0,-80 121,-46" stroke={ENCRE} strokeWidth={22 + trait} fill="none" strokeLinecap="round" />;
	}
	if (type === "casque") {
		const d = "M-128,-20 C-136,-110 -70,-150 0,-150 C70,-150 136,-110 128,-20 L104,-30 C100,-70 60,-92 0,-92 C-60,-92 -100,-70 -104,-30Z";
		return (
			<g>
				<path d="M-6,-150 C-20,-200 30,-230 70,-206 C30,-200 20,-180 18,-148Z" fill="#c9372c" stroke={ENCRE} strokeWidth={trait} strokeLinejoin="round" />
				<Forme d={d} couleur="#c9ccd2" ombre="#8e939c" id={id} trait={trait} decal={[-16, -6]} reflet="#eef0f4" />
			</g>
		);
	}
	return null;
};

// ── Personnage complet ────────────────────────────────────────────────────
export const Perso: React.FC<PersoProps> = ({
	tissu = "rouge", tissu2 = "creme", tenue = "tunique", cape = null, cheveux = "boucles", couleurCheveux = "brun",
	barbe = "aucune", chapeau = "aucun", expression = "neutre", pose = "repos", regard = 0, inclinaison = 0,
	parle = 0, cligne = false, lumiere = 1, trait = 7, echelleTete = 1, sansJambes = false,
}) => {
	const uid = propre(useId());
	const ex = typeof expression === "string" ? EXPRESSIONS[expression] : expression;
	const po = typeof pose === "string" ? POSES[pose] : pose;
	const [tc, to, tr] = TISSUS[tissu];
	const [t2c, t2o] = TISSUS[tissu2];
	const L = lumiere >= 0 ? 1 : -1;
	const decal: [number, number] = [-30 * L, -8];

	// Corps
	const epY = -262;
	const ourlet = tenue === "robe" ? -14 : -70;
	const corps = tenue === "robe"
		? `M-52,${epY} C-82,${epY + 20} -100,-150 -108,${ourlet} Q0,${ourlet + 16} 108,${ourlet} C100,-150 82,${epY + 20} 52,${epY} Q0,${epY - 12} -52,${epY}Z`
		: `M-50,${epY} C-78,${epY + 14} -84,-170 -100,${ourlet + 6} Q-96,${ourlet + 16} -80,${ourlet + 14} Q0,${ourlet + 26} 80,${ourlet + 14} Q96,${ourlet + 16} 100,${ourlet + 6} C84,-170 78,${epY + 14} 50,${epY} Q0,${epY - 14} -50,${epY}Z`;

	// Bras : a = angle du bras (0 bas, + vers l'extérieur), b = angle de l'avant-bras
	const bras = (cote: -1 | 1, br: Bras) => {
		const sx = cote;
		const ex0 = sx * 60, ey0 = epY + 26;
		const ra = (br.a * Math.PI) / 180, rb = (br.b * Math.PI) / 180;
		const ex1 = ex0 + sx * Math.sin(ra) * 64, ey1 = ey0 + Math.cos(ra) * 64;
		const ex2 = ex1 + sx * Math.sin(rb) * 58, ey2 = ey1 + Math.cos(rb) * 58;
		const angMain = (Math.atan2(ex2 - ex1, ey2 - ey1) * 180) / Math.PI;
		return (
			<g key={cote}>
				<Membre x1={ex1} y1={ey1} x2={ex2} y2={ey2} l={28} couleur={PEAU} trait={trait} />
				<Membre x1={ex0} y1={ey0} x2={ex1} y2={ey1} l={36} couleur={tc} trait={trait} />
				<line x1={ex0 + 6} y1={ey0} x2={ex1 + 6 * -sx * 0} y2={ey1} stroke={to} strokeWidth={10} strokeLinecap="round" opacity={cote === L ? 0.9 : 0} />
				<g transform={`translate(${ex2},${ey2}) rotate(${-angMain})`}>
					<MainDessin type={br.main ?? "ouverte"} trait={trait} miroir={sx === 1} />
				</g>
			</g>
		);
	};

	const jambes = sansJambes || tenue === "robe" ? null : (
		<g>
			{[-1, 1].map((s) => (
				<g key={s}>
					<Membre x1={s * 32} y1={-80} x2={s * 36} y2={-26} l={36} couleur={PEAU} trait={trait} />
					<line x1={s * 32 + 9} y1={-76} x2={s * 36 + 9} y2={-30} stroke={PEAU_OMBRE} strokeWidth={9} strokeLinecap="round" opacity={s === L ? 1 : 0} />
					<path d={`M${s * 36 - 24},-14 Q${s * 36 - 24},-34 ${s * 36},-34 Q${s * 36 + 30 * s},-34 ${s * 36 + 34 * s},-12 Q${s * 36},-4 ${s * 36 - 24},-14Z`} fill="#8a5a36" stroke={ENCRE} strokeWidth={trait} strokeLinejoin="round" />
					<path d={`M${s * 36 - 16},-30 L${s * 36 + 18 * s},-50`} stroke="#6b4428" strokeWidth={6} strokeLinecap="round" />
				</g>
			))}
		</g>
	);

	const teteY = epY - 100;
	const fx = regard * 20; // décalage des traits du visage (trois-quarts)
	return (
		<g>
			{/* ombre au sol */}
			<ellipse cx={0} cy={0} rx={120} ry={16} fill="#000" opacity={0.18} />
			{/* cape derrière le corps */}
			{cape ? (
				<Forme
					d={`M-58,${epY + 4} C-120,${epY + 60} -150,-120 -170,-40 Q-80,-62 0,-60 Q80,-62 170,-40 C150,-120 120,${epY + 60} 58,${epY + 4}Z`}
					couleur={TISSUS[cape][0]} ombre={TISSUS[cape][1]} id={`${uid}cape`} trait={trait} decal={decal}
				/>
			) : null}
			{/* bras de derrière */}
			{po.g.devant === false ? bras(-1, po.g) : null}
			{po.d.devant === false ? bras(1, po.d) : null}
			{jambes}
			<Forme d={corps} couleur={tc} ombre={to} id={`${uid}corps`} trait={trait} decal={decal} />
			{/* détails de tenue */}
			{tenue === "toge" ? (
				<Forme d={`M-50,${epY + 2} C-10,${epY + 40} 40,-200 70,-110 L96,-104 C80,-170 40,${epY + 30} 20,${epY - 4}Z`} couleur={t2c} ombre={t2o} id={`${uid}echarpe`} trait={trait} decal={decal} />
			) : null}
			{tenue === "tunique" ? (
				<g>
					<path d={`M-90,-128 Q0,-112 90,-128`} stroke={ENCRE} strokeWidth={22 + trait} fill="none" />
					<path d={`M-90,-128 Q0,-112 90,-128`} stroke={TISSUS.brun[0]} strokeWidth={22} fill="none" />
					<path d={`M-30,${epY + 30} Q-10,-210 -24,-170`} stroke={to} strokeWidth={5} fill="none" strokeLinecap="round" />
				</g>
			) : null}
			{tenue === "robe" ? (
				<g>
					<path d={`M-104,-34 Q0,-18 104,-34`} stroke={TISSUS.or[0]} strokeWidth={16} fill="none" />
					<path d={`M-34,${epY - 4} L0,-150 L34,${epY - 4}`} stroke={TISSUS.or[0]} strokeWidth={12} fill="none" strokeLinejoin="round" />
					<path d={`M-40,-200 Q-46,-120 -60,-40`} stroke={to} strokeWidth={6} fill="none" strokeLinecap="round" />
				</g>
			) : null}
			{/* tête */}
			<g transform={`translate(0,${teteY}) rotate(${inclinaison},0,96) scale(${echelleTete})`}>
				<Coiffure type={cheveux} couleur={couleurCheveux} id={`${uid}chA`} trait={trait} arriere />
				{/* ombre portée de la tête sur le cou */}
				<ellipse cx={0} cy={118} rx={60} ry={14} fill={PEAU_OMBRE2} opacity={0.6} />
				<Forme d={tetePath()} couleur={PEAU} ombre={PEAU_OMBRE} id={`${uid}tete`} trait={trait} decal={[-38 * L, -22]} />
				<Coiffure type={cheveux} couleur={couleurCheveux} id={`${uid}chF`} trait={trait} />
				{/* visage */}
				<g>
					{ex.rougeur ? <g fill="#f08a8a" opacity={0.55}><ellipse cx={fx - 62} cy={34} rx={20} ry={10} /><ellipse cx={fx + 62} cy={34} rx={20} ry={10} /></g> : null}
					<Oeil type={ex.yeux} x={fx - 40} y={2} cote={-1} trait={trait} cligne={cligne} />
					<Oeil type={ex.yeux} x={fx + 40} y={2} cote={1} trait={trait} cligne={cligne} />
					<Sourcil type={ex.sourcils} x={fx - 42} y={-34} cote={-1} trait={trait} />
					<Sourcil type={ex.sourcils} x={fx + 42} y={-34} cote={1} trait={trait} />
					<Barbe type={barbe} couleur={couleurCheveux === "blond" ? "brun" : couleurCheveux} id={`${uid}barbe`} trait={trait} rx={fx} />
					<BoucheDessin type={ex.bouche} x={fx} y={barbe === "longue" || barbe === "courte" ? 72 : 58} parle={parle} trait={trait} />
					{ex.larmes ? (
						<g fill="#7cc4ee" stroke={ENCRE} strokeWidth={trait * 0.6}>
							<path d={`M${fx - 56},14 q-10,30 -4,70 q10,6 14,-4 q-4,-34 -10,-66z`} />
							<path d={`M${fx + 56},14 q10,30 4,70 q-10,6 -14,-4 q4,-34 10,-66z`} />
						</g>
					) : null}
					{ex.sueur ? <path d={`M${fx + 98},-60 q-14,24 -6,34 q12,6 16,-8 q0,-12 -10,-26z`} fill="#9fd6f2" stroke={ENCRE} strokeWidth={trait * 0.7} /> : null}
				</g>
				<Chapeau type={chapeau} id={`${uid}chap`} trait={trait} />
			</g>
			{/* bras de devant */}
			{po.g.devant !== false ? bras(-1, po.g) : null}
			{po.d.devant !== false ? bras(1, po.d) : null}
		</g>
	);
};
