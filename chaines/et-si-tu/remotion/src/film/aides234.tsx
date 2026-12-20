// Aides communes aux chapitres 2, 3 et 4 (15/12/2026) : acteurs de la troupe, caméras dans les lieux, accessoires 3D et inserts 2D.
import React from "react";
import {Tenue} from "../plat/Heros";
import {AGENT2, ENZO2, LINA2, MAIRE2, MAMAN2, PAPA2, PAPY2, PEAU, PROF2, TOI2} from "../plat/Troupe2D";
import {Acteur, Cam, V3, projeter} from "./Scene";
import {eleve} from "./Univers";
import {ENCRE, Texte, police, pop} from "./Ch1";
import {B, C, R, S} from "./lieux/Outils";
import {CAVE, CHAMBRE_FOND, COULOIR, SALON} from "./lieux/Maison";

export type {PlanFilm} from "./Chapitre1";
export {moyen, gros, large} from "./Chapitre1";
export {B, C, R, S, ENCRE, Texte, police, pop};

export const CH = (x: number, y: number, z: number): V3 => [CHAMBRE_FOND[0] + x, y, z];
export const CO = (x: number, y: number, z: number): V3 => [COULOIR[0] + x, y, z];
export const SA = (x: number, y: number, z: number): V3 => [SALON[0] + x, y, z];
export const CV = (x: number, y: number, z: number): V3 => [CAVE[0] + x, y, z];

type A = Partial<Acteur> & {pos: V3};
export const toi = (a: A): Acteur => ({nom: "toi", ...TOI2, peau: PEAU, ...a});
export const lina = (a: A): Acteur => ({nom: "lina", ...LINA2, peau: PEAU, ...a});
export const papy = (a: A): Acteur => ({nom: "papy", ...PAPY2, ...a});
export const maman = (a: A): Acteur => ({nom: "maman", ...MAMAN2, peau: PEAU, ...a});
export const papa = (a: A): Acteur => ({nom: "papa", ...PAPA2, peau: PEAU, ...a});
export const agent = (a: A): Acteur => ({nom: "agent", ...AGENT2, peau: PEAU, ...a});
export const enzo = (a: A): Acteur => ({nom: "enzo", ...ENZO2, peau: PEAU, ...a});
export const prof = (a: A): Acteur => ({nom: "prof", ...PROF2, peau: PEAU, ...a});
export const maire = (a: A): Acteur => ({nom: "maire", ...MAIRE2, peau: PEAU, ...a});
export const fig = (i: number, a: A): Acteur => ({nom: `f${i}`, ...eleve(i), ...a});
export const bebe = (a: A): Acteur => ({nom: "bebe", ...TOI2, peau: PEAU, s: 0.5, teteSeule: true, tour: 0.1, ...a});

/** Caméra : position, point visé, focale. */
export const cam = (pos: V3, vise: V3, fov = 40, extra: Partial<Cam> = {}): Cam => ({pos, vise, fov, ...extra});
export type Tn = Tenue & {s: number};

// ---------------------------------------------------------------- inserts 2D
export const Fond: React.FC<{fond: string; children?: React.ReactNode}> = ({fond, children}) =>
	<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><rect width={1920} height={1080} fill={fond} />{children}</svg>;
/** Insert « texte plein écran » : une ou deux lignes qui tombent en pop. */
export const EcranTexte = (fond: string, l1: string, l2?: string, c = "#fff", s = 230) => (dt: number) => (<Fond fond={fond}>
	<g transform={`translate(960 ${l2 ? 440 : 560}) scale(${0.6 + 0.4 * pop(dt)})`}><Texte x={0} y={0} t={l1} s={s} c={c} /></g>
	{l2 && <g transform={`translate(960 720) scale(${0.6 + 0.4 * pop(Math.max(0, dt - 0.18))})`}><Texte x={0} y={0} t={l2} s={s} c={c} /></g>}</Fond>);

/** Cadran de 1 à 100, aiguille à la valeur v. */
export const Cadran: React.FC<{v: number; cx?: number; cy?: number; r?: number}> = ({v, cx = 960, cy = 540, r = 380}) => {
	const ang = (x: number) => (-150 + (x / 100) * 300) * Math.PI / 180;
	return (<g>
		<circle cx={cx} cy={cy} r={r + 40} fill="#2b2f55" stroke={ENCRE} strokeWidth={14} /><circle cx={cx} cy={cy} r={r} fill="#fffdf4" stroke={ENCRE} strokeWidth={10} />
		{Array.from({length: 21}, (_, i) => {const a = ang(i * 5), L = i % 2 === 0 ? 50 : 28;
			return <g key={i}><line x1={cx + Math.sin(a) * (r - 14)} y1={cy - Math.cos(a) * (r - 14)} x2={cx + Math.sin(a) * (r - 14 - L)} y2={cy - Math.cos(a) * (r - 14 - L)} stroke={ENCRE} strokeWidth={i % 2 === 0 ? 12 : 7} strokeLinecap="round" />
				{i % 2 === 0 && <text x={cx + Math.sin(a) * (r - 100)} y={cy - Math.cos(a) * (r - 100) + 22} textAnchor="middle" fontSize={62} fill={ENCRE} {...police}>{i * 5}</text>}</g>;})}
		<g transform={`rotate(${(ang(v) * 180) / Math.PI} ${cx} ${cy})`}><path d={`M ${cx - 14} ${cy} L ${cx} ${cy - r + 40} L ${cx + 14} ${cy} Z`} fill="#e8343a" stroke={ENCRE} strokeWidth={8} strokeLinejoin="round" /></g>
		<circle cx={cx} cy={cy} r={34} fill="#ffcc00" stroke={ENCRE} strokeWidth={8} /></g>);
};
/** Une plume. */
export const Plume: React.FC<{x: number; y: number; rot?: number; s?: number}> = ({x, y, rot = 0, s = 1}) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke={ENCRE} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
	<path d="M -140 40 Q -60 -140 150 -90 Q 100 40 -140 40 Z" fill="#f4f1ea" /><path d="M -140 40 L 150 -90" fill="none" /><path d="M -90 20 l 30 -60 M -30 10 l 40 -70 M 30 -10 l 40 -60" fill="none" strokeWidth={6} /></g>);
/** Une enclume. */
export const Enclume: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (<g transform={`translate(${x} ${y}) scale(${s})`} stroke={ENCRE} strokeWidth={12} strokeLinejoin="round">
	<path d="M -300 -120 L 340 -120 Q 260 -20 120 -10 L 120 40 L 200 120 L -200 120 L -120 40 L -120 -10 Q -240 -30 -300 -120 Z" fill="#4a4f5e" /><path d="M -300 -120 L 340 -120 L 330 -90 L -270 -90 Z" fill="#7a8194" />
	<text x={0} y={85} textAnchor="middle" fontSize={90} fill="#ffcc00" stroke="none" {...police}>100 T</text></g>);
/** Une balance à deux plateaux : `inclin` > 0 = le plateau gauche descend. */
export const Balance: React.FC<{inclin: number; gauche: React.ReactNode; droite: React.ReactNode; bras?: number}> = ({inclin, gauche, droite, bras = 330}) => {
	const a = inclin * 16, dy = Math.sin((a * Math.PI) / 180) * bras, dx = Math.cos((a * Math.PI) / 180) * bras;
	return (<g stroke={ENCRE} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round">
		<path d="M 960 940 L 960 330" fill="none" strokeWidth={26} /><path d="M 820 960 L 1100 960" fill="none" strokeWidth={30} /><circle cx={960} cy={320} r={34} fill="#ffcc00" />
		<g transform={`rotate(${a} 960 320)`}><path d={`M ${960 - bras} 320 L ${960 + bras} 320`} fill="none" strokeWidth={22} /></g>
		{[[960 - dx, 320 + dy, gauche], [960 + dx, 320 - dy, droite]].map(([x, y, c], i) => <g key={i}>
			<path d={`M ${x as number} ${y as number} l -150 260 M ${x as number} ${y as number} l 150 260`} fill="none" strokeWidth={8} />
			<path d={`M ${(x as number) - 190} ${(y as number) + 260} h 380 q 0 70 -190 70 q -190 0 -190 -70 z`} fill="#c9ccd6" />
			<g transform={`translate(${x as number} ${(y as number) + 255})`}>{c as React.ReactNode}</g></g>)}</g>);
};
/** Thermomètre vertical, mercure à `niveau` (0..1). */
export const Thermo: React.FC<{x: number; y: number; niveau: number; s?: number}> = ({x, y, niveau, s = 1}) => (<g transform={`translate(${x} ${y}) scale(${s})`} stroke={ENCRE} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round">
	<rect x={-40} y={-300} width={80} height={520} rx={40} fill="#fffdf4" /><circle cx={0} cy={240} r={70} fill="#fffdf4" /><circle cx={0} cy={240} r={46} fill="#e8343a" stroke="none" />
	<rect x={-16} y={200 - 480 * niveau} width={32} height={50 + 480 * niveau} fill="#e8343a" stroke="none" />
	{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M 60 ${-240 + i * 80} h ${i % 2 ? 30 : 50}`} fill="none" strokeWidth={8} />)}</g>);
/** Soleil dessiné. */
export const SoleilD: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 150, rot = 0}) => (<g transform={`translate(${x} ${y}) rotate(${rot})`} stroke={ENCRE} strokeWidth={12} strokeLinecap="round">
	{Array.from({length: 12}, (_, i) => <path key={i} d={`M ${Math.cos((i * Math.PI) / 6) * (r + 30)} ${Math.sin((i * Math.PI) / 6) * (r + 30)} L ${Math.cos((i * Math.PI) / 6) * (r + 90)} ${Math.sin((i * Math.PI) / 6) * (r + 90)}`} fill="none" />)}
	<circle r={r} fill="#ffcc00" /><path d="M -60 20 q 60 70 120 0" fill="none" /><circle cx={-55} cy={-30} r={12} fill={ENCRE} stroke="none" /><circle cx={55} cy={-30} r={12} fill={ENCRE} stroke="none" /></g>);

// ---------------------------------------------------------------- accessoires 3D
export const Bille: React.FC<{p: V3; r?: number}> = ({p, r = 0.5}) => (<group position={p}><S p={[0, 0, 0]} r={r} c="#3fa8ff" rug={0.15} /><S p={[r * 0.3, r * 0.3, r * 0.6]} r={r * 0.28} c="#e8f6ff" rug={0.2} e={0.3} /></group>);
/** Long manche d'aspirateur le long de z, de `a` à `b`. */
export const Manche: React.FC<{a: V3; b: V3}> = ({a, b}) => {
	const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
	const ry = Math.atan2(b[0] - a[0], b[2] - a[2]), rx = -Math.asin((b[1] - a[1]) / L);
	return (<group><group position={m} rotation={[rx, ry, 0]}><C p={[0, 0, 0]} r={0.1} h={L} c="#c9ccd6" n={8} rot={[Math.PI / 2, 0, 0]} rug={0.3} />
		{[0.25, 0.5, 0.75].map((k) => <C key={k} p={[0, 0, (k - 0.5) * L]} r={0.13} h={0.18} c="#e8343a" n={8} rot={[Math.PI / 2, 0, 0]} />)}</group>
		<group position={b}><R p={[0, 0.2, 0]} s={[1.6, 0.4, 0.9]} c="#e8343a" a={0.12} /><B p={[0, 0.05, 0.45]} s={[1.4, 0.1, 0.06]} c="#1c1b22" /></group></group>);
};
/** Place un dessin 2D à l'écran en suivant un point du monde (la caméra est supposée fixe : `avance: 0`). */
export const Colle: React.FC<{cam: Cam; p: V3; dx?: number; dy?: number; k?: number; children?: React.ReactNode; echelle?: number}> = ({cam: c, p, dx = 0, dy = 0, k = 1, children, echelle = 1}) => {
	const q = projeter(c, p);
	return <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><g transform={`translate(${q.x + dx} ${q.y + dy}) scale(${(q.u / 168) * k * echelle})`}>{children}</g></svg>;
};
