// MARIONNETTE — personnage 2D découpé (chaque pièce a son contour complet), à poser par-dessus le décor 3D.
// Essai du 14/12/2026 : étalon interne relevé sur la vidéo « vitesse » de TOI (references/toi/detail/), JAMAIS PUBLIÉ tel quel.
// Unités : R = 100 (rayon de la tête). Origine entre les pieds, y vers le bas (SVG). Hauteur totale ≈ 6,5 R.
import React from "react";

export const ENCRE = "#2a1487";
const PEAU = "#e9e5fb", PEAU_CLAIRE = "#f7f5ff", TETE = "#fdfcff", OMBRE_TETE = "#a7a2c6";
const T = 5.4; // épaisseur du contour (trait de 4,5 de chaque côté du bord)
const rad = (d: number) => (d * Math.PI) / 180;
type P = [number, number];
/** Angle 0 = vers le bas, positif = vers +x (l'avant, de profil ; la gauche de l'image pour un bras gauche vu de face). */
const bout = (o: P, ang: number, l: number): P => [o[0] + Math.sin(rad(ang)) * l, o[1] + Math.cos(rad(ang)) * l];
const chemin = (pts: P[]) => pts.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
/** Un trait épais à bouts ronds, doublé de son contour : la brique de tous les membres. */
const Boudin: React.FC<{pts: P[]; ep: number; couleur: string; reflet?: string; ombre?: number}> = ({pts, ep, couleur, reflet, ombre}) => (<g fill="none" strokeLinecap="round" strokeLinejoin="round">
	<path d={chemin(pts)} stroke={ENCRE} strokeWidth={ep + T} />
	<path d={chemin(pts)} stroke={couleur} strokeWidth={ep - T} />
	{ombre && <path d={chemin(pts)} stroke="#000" strokeOpacity={ombre} strokeWidth={(ep - T) * 0.5} style={{filter: "blur(3px)"}} />}
	{reflet && <path d={chemin(pts)} stroke={reflet} strokeWidth={(ep - T) * 0.34} transform="translate(-2 -3)" />}
</g>);

export type Membre = [number, number]; // [angle du haut, angle du bas]
export type PoseM = {lb?: [number, number]; brasG?: Membre; brasD?: Membre; jambeG?: Membre; jambeD?: Membre; buste?: number; tete?: number};
export type Yeux = "blase" | "ouvert" | "ferme" | "colere" | "surpris";
export type BoucheM = "malin" | "parle" | "ligne" | "o" | "rire";
export type TenueM = {haut: string; bande?: string; manches?: "courtes" | "longues"; bas: string; jambes?: "short" | "pantalon"; chaussures: string; rayures?: string;
	coiffure?: "plateau" | "chauve"; cheveux?: string; cordons?: string};
type Props = TenueM & {x: number; y: number; s: number; vue?: "face" | "profil"; miroir?: boolean; pose?: PoseM; yeux?: Yeux; bouche?: BoucheM; ouvre?: number;
	entre?: React.ReactNode; ombre?: boolean};

const Poing: React.FC<{ang: number}> = ({ang}) => (<g transform={`rotate(${-ang})`} stroke={ENCRE} strokeWidth={T * 0.62} strokeLinejoin="round" fill={PEAU_CLAIRE}>
	<ellipse cx={0} cy={6} rx={24} ry={22} />
	{[-17, -6, 5, 16].map((x, i) => <rect key={i} x={x - 6.5} y={2 + Math.abs(i - 1.5) * 2.4} width={13} height={25} rx={6.5} />)}
	<ellipse cx={-16} cy={0} rx={9} ry={12} transform="rotate(-28 -16 0)" />
</g>);
const Chaussure: React.FC<{c: string; r: string; dir: 1 | -1}> = ({c, r, dir}) => (<g transform={`scale(${dir} 1)`} strokeLinejoin="round">
	<path d="M -26 -16 L 14 -16 Q 62 -6 70 14 Q 72 24 60 24 L -24 24 Q -32 24 -32 14 L -32 -8 Q -32 -16 -26 -16 Z" fill={c} stroke={ENCRE} strokeWidth={T * 0.75} />
	{[[6, -13, 0, 22], [20, -11, 16, 22], [34, -6, 32, 22]].map(([a, b, c2, d], i) => <line key={i} x1={a} y1={b} x2={c2} y2={d} stroke={r} strokeWidth={5.5} strokeLinecap="round" />)}
</g>);

const Visage: React.FC<{vue: "face" | "profil"; yeux: Yeux; bouche: BoucheM; ouvre: number}> = ({vue, yeux, bouche, ouvre}) => {
	const trait = {stroke: ENCRE, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none"};
	const oeil = (x: number, y: number, l: number, pente: number, k: number) => {
		const y1 = y - pente, y2 = y + pente;
		if (yeux === "ferme") return <path d={`M ${x - l} ${y} Q ${x} ${y + 12} ${x + l} ${y}`} {...trait} strokeWidth={8} />;
		const r = 13.5 * k, haut = yeux === "surpris" ? 15 : yeux === "ouvert" ? 9 : 0;
		return (<g>
			<clipPath id={`o${x}${vue}`}><polygon points={`${x - l - 8},${y1 - haut} ${x + l + 8},${y2 - haut} ${x + l + 8},${y + 60} ${x - l - 8},${y + 60}`} /></clipPath>
			<g clipPath={`url(#o${x}${vue})`}>
				<ellipse cx={x + 3} cy={y + 2 - haut * 0.2} rx={r} ry={r * 1.12} fill={ENCRE} />
				<ellipse cx={x + 3 - r * 0.28} cy={y + r * 0.42} rx={r * 0.3} ry={r * 0.24} fill="#f3d9f0" />
			</g>
			{haut < 12 && <line x1={x - l} y1={y1 - haut} x2={x + l} y2={y2 - haut} {...trait} strokeWidth={8.5} />}
		</g>);
	};
	const bou = (x: number, y: number, k: number) => {
		if (bouche === "ligne") return <path d={`M ${x - 16 * k} ${y} L ${x + 16 * k} ${y - 2}`} {...trait} strokeWidth={7} />;
		if (bouche === "o") return <ellipse cx={x} cy={y} rx={10 * k} ry={13 * k} fill={ENCRE} />;
		const h = bouche === "parle" || bouche === "rire" ? 10 + ouvre * 26 : 0;
		if (h < 6) return <path d={`M ${x - 20 * k} ${y + 4} Q ${x - 2} ${y + 16} ${x + 20 * k} ${y - 12}`} {...trait} strokeWidth={7} />;
		// bouche ouverte en coin : une feuille sombre, la langue rose au fond
		return (<g>
			<path id={`b${x}`} d={`M ${x - 17 * k} ${y - 2} Q ${x - 2} ${y + 6} ${x + 19 * k} ${y - 20} Q ${x + 24 * k} ${y + h * 0.7} ${x + 2} ${y + h} Q ${x - 16 * k} ${y + h * 0.9} ${x - 17 * k} ${y - 2} Z`} fill="#3a1d96" stroke={ENCRE} strokeWidth={5} strokeLinejoin="round" />
			<clipPath id={`cb${x}`}><use href={`#b${x}`} /></clipPath>
			<ellipse cx={x + 2} cy={y + h + 2} rx={8 * k} ry={7} fill="#f08fc0" clipPath={`url(#cb${x})`} />
		</g>);
	};
	const colere = yeux === "colere" ? 10 : 0;
	if (vue === "profil") return (<g>
		<path d={`M 34 ${-24 + colere} Q 50 -34 66 ${-22 - colere}`} {...trait} strokeWidth={9.5} />
		{oeil(54, 6, 15, -1, 0.92)}
		<path d="M 70 42 Q 92 46 84 60 Q 74 66 70 42 Z" fill="#3a1d96" stroke={ENCRE} strokeWidth={4.5} strokeLinejoin="round" />
	</g>);
	return (<g>
		<path d={`M -56 ${-26 - colere} Q -30 -32 -6 ${-27 + colere}`} {...trait} strokeWidth={9.5} />
		<path d={`M 14 ${-44 + colere} Q 34 -62 58 ${-50 - colere}`} {...trait} strokeWidth={10.5} />
		{oeil(-27, 6, 23, -3.5, 1)}
		{oeil(40, -9, 22, 0.5, 1)}
		{bou(14, 50, 1)}
	</g>);
};

const Plateau: React.FC<{c: string}> = ({c}) => {
	// brosse haute : dessus crénelé, mèches au crayon
	const haut: P[] = Array.from({length: 19}, (_, i) => [-84 + i * 9.4, -124 - ((i * 7) % 5) * 2 - (i % 2) * 6] as P);
	const d = `M -84 -74 L -88 -116 ${haut.map((p) => `L ${p[0]} ${p[1]}`).join(" ")} L 88 -116 L 84 -74 Q 0 -92 -84 -74 Z`;
	return (<g transform="rotate(-6 0 -100)">
		<path d={d} fill={c} stroke={ENCRE} strokeWidth={T * 0.8} strokeLinejoin="round" />
		{Array.from({length: 15}, (_, i) => <line key={i} x1={-72 + i * 10.4} y1={-116 + (i % 3) * 4} x2={-70 + i * 10.4} y2={-92 - (i % 4) * 4} stroke="#8d8aa6" strokeWidth={2.2} strokeLinecap="round" opacity={0.55} />)}
	</g>);
};

export const Marionnette: React.FC<Props> = (p) => {
	const vue = p.vue ?? "face", pose = p.pose ?? {}, profil = vue === "profil";
	const [k1, k2] = pose.lb ?? [1, 1];
	const LJ = 118, LB1 = 94 * k1, LB2 = 112 * k2, EJ = 44, EB = 34, EM = 58;
	const yH = -262, yT = yH - 166, yE = yT + 34, lt = profil ? 118 : 146;
	const xE = profil ? 6 : lt / 2 + 4, xJ = profil ? 0 : 30;
	const short = (p.jambes ?? "short") === "short", courtes = (p.manches ?? "courtes") === "courtes";
	const jambe = (c: -1 | 1, m: Membre) => {
		const o: P = [c * xJ, yH + 6], g = bout(o, m[0], LJ), pied = bout(g, m[1], LJ);
		const dir = profil ? 1 : c;
		return (<g>
			<Boudin pts={[o, g, pied]} ep={EJ} couleur={short ? PEAU : p.bas} reflet={short ? PEAU_CLAIRE : undefined} />
			{short && (() => {const a = bout(g, m[1], LJ * 0.62); return (<g>
				<path d={chemin([a, pied])} stroke={ENCRE} strokeWidth={EJ + T + 3} strokeLinecap="butt" fill="none" />
				<path d={chemin([a, pied])} stroke="#ffffff" strokeWidth={EJ - T + 3} strokeLinecap="butt" fill="none" />
				{p.rayures && [0.22, 0.5].map((k) => {const q = bout(a, m[1], LJ * 0.38 * k), q2 = bout(q, m[1], 6); return <path key={k} d={chemin([q, q2])} stroke={p.rayures} strokeWidth={EJ - T + 3} fill="none" />;})}
			</g>);})()}
			<g transform={`translate(${pied[0]} ${pied[1] - 4}) rotate(${-m[1]})`}><Chaussure c={p.chaussures} r={p.rayures ?? "#c9cbd8"} dir={dir} /></g>
		</g>);
	};
	const bras = (c: -1 | 1, m: Membre) => {
		const o: P = [c * xE, yE], coude = bout(o, m[0] * (profil ? 1 : c), LB1), main = bout(coude, m[1] * (profil ? 1 : c), LB2);
		return (<g>
			<Boudin pts={[coude, main]} ep={EB} couleur={courtes ? PEAU : p.haut} reflet={courtes ? PEAU_CLAIRE : undefined} />
			<Boudin pts={[o, bout(o, m[0] * (profil ? 1 : c), LB1 * 0.56)]} ep={EM} couleur={p.haut} ombre={0.14} />
			{p.bande && (() => {const a = bout(o, m[0] * (profil ? 1 : c), LB1 * 0.6), n: P = [Math.cos(rad(m[0] * (profil ? 1 : c))) * (EM - T) / 2, -Math.sin(rad(m[0] * (profil ? 1 : c))) * (EM - T) / 2];
				return <line x1={a[0] - n[0]} y1={a[1] - n[1]} x2={a[0] + n[0]} y2={a[1] + n[1]} stroke={p.bande} strokeWidth={7} />;})()}
			<g transform={`translate(${main[0]} ${main[1]})`}><Poing ang={m[1] * (profil ? 1 : c)} /></g>
		</g>);
	};
	const jG = pose.jambeG ?? [profil ? 0 : 3, profil ? 0 : 3], jD = pose.jambeD ?? [profil ? 0 : 3, profil ? 0 : 3];
	const bG = pose.brasG ?? [8, 4], bD = pose.brasD ?? [8, 4];
	const torse = `M ${-lt / 2} ${yH + 10} L ${-lt / 2} ${yT + 44} Q ${-lt / 2} ${yT} ${-lt / 2 + 44} ${yT} L ${lt / 2 - 44} ${yT} Q ${lt / 2} ${yT} ${lt / 2} ${yT + 44} L ${lt / 2} ${yH + 10} Z`;
	const yTete = yT - 100 + 14;
	return (<g transform={`translate(${p.x} ${p.y}) scale(${p.miroir ? -p.s : p.s} ${p.s})`}>
		{p.ombre && <ellipse cx={20} cy={6} rx={150} ry={22} fill="#3a1410" opacity={0.32} style={{filter: "blur(5px)"}} />}
		{/* jambe et bras du fond d'abord (de profil), puis le corps, puis ceux de devant */}
		{jambe(-1, jD)}
		{profil && <g transform={`rotate(${pose.buste ?? 0} 0 ${yH})`}>{bras(-1, bD)}</g>}
		{jambe(1, jG)}
		<g transform={`rotate(${pose.buste ?? 0} 0 ${yH})`}>
			<path d={torse} fill={p.haut} stroke={ENCRE} strokeWidth={T} strokeLinejoin="round" />
			{p.bande && <rect x={-lt / 2 + T / 2} y={yT + 62} width={lt - T} height={40} fill={p.bande} />}
			{p.cordons && [-12, 12].map((x) => <line key={x} x1={x} y1={yT + 30} x2={x + (x > 0 ? 3 : -3)} y2={yT + 74} stroke={p.cordons} strokeWidth={6} strokeLinecap="round" />)}
			{/* le bas : short à revers ou pantalon, dessiné par-dessus le bas du torse */}
			<path d={`M ${-lt / 2 - 3} ${yH - 22} L ${lt / 2 + 3} ${yH - 22} L ${lt / 2 + 6} ${yH + 40} L ${-lt / 2 - 6} ${yH + 40} Z`} fill={p.bas} stroke={ENCRE} strokeWidth={T} strokeLinejoin="round" />
			{short && <path d={`M ${lt / 2 - 34} ${yH + 6} L ${lt / 2 - 8} ${yH + 36} M ${lt / 2 - 34} ${yH + 34} L ${lt / 2 - 10} ${yH + 8}`} stroke="#ffffff" strokeWidth={4} strokeLinecap="round" />}
			{p.entre}
			{!profil && bras(-1, bD)}
			{bras(1, bG)}
			<g transform={`translate(0 ${yTete}) rotate(${pose.tete ?? 0} 0 60)`}>
				<clipPath id={`t${vue}`}><circle r={100} /></clipPath>
				<circle r={100} fill={OMBRE_TETE} />
				<g clipPath={`url(#t${vue})`}>
					<circle cx={profil ? 26 : 22} cy={profil ? 20 : 16} r={102} fill={TETE} />
					{profil && <><circle cx={44} cy={36} r={104} fill="none" stroke="#d3cfe6" strokeWidth={16} opacity={0.0} /><circle cx={12} cy={8} r={101} fill="none" stroke="#cfcbe2" strokeWidth={14} /></>}
				</g>
				<circle r={100} fill="none" stroke={ENCRE} strokeWidth={T} />
				<Visage vue={vue} yeux={p.yeux ?? "blase"} bouche={p.bouche ?? "malin"} ouvre={p.ouvre ?? 0} />
				{p.coiffure === "plateau" && <Plateau c={p.cheveux ?? "#16131d"} />}
			</g>
		</g>
	</g>);
};
