// AIDES DES CHAPITRES 8, 9 ET 10 (15/12/2026) — acteurs prêts à l'emploi, accessoires 3D (valises, piano, tartiflette…),
// sprites 2D (toi allongé, famille aplatie), inserts réutilisés (brique de jus, batterie…) et pyramide humaine.
import React from "react";
import {Bouche, Yeux} from "../plat/Heros";
import {CHAUFFEUR2, ENZO2, LINA2, MAMAN2, MONITEUR2, PAPA2, PAPY2, PEAU, PROF2, TOI2} from "../plat/Troupe2D";
import {Acteur, Cam, V3, projeter} from "./Scene";
import {eleve} from "./Univers";
import {ENCRE, Texte, pop} from "./Ch1";
import {ASSIS, CROISES, HANCHES, LEVE, elan} from "./Anim";
import {PlanFilm, large} from "./Chapitre1";
import {Plein} from "./Ch1";
import {B, C, R, S} from "./lieux/Outils";

type A = Partial<Acteur> & {pos: V3};
export const toi = (a: A): Acteur => ({nom: "toi", ...TOI2, peau: PEAU, ...a});
export const enzo = (a: A): Acteur => ({nom: "enzo", ...ENZO2, peau: PEAU, ...a});
export const lina = (a: A): Acteur => ({nom: "lina", ...LINA2, peau: PEAU, ...a});
export const papy = (a: A): Acteur => ({nom: "papy", ...PAPY2, ...a});
export const maman = (a: A): Acteur => ({nom: "maman", ...MAMAN2, peau: PEAU, ...a});
export const papa = (a: A): Acteur => ({nom: "papa", ...PAPA2, peau: PEAU, ...a});
export const prof = (a: A): Acteur => ({nom: "prof", ...PROF2, peau: PEAU, ...a});
export const moniteur = (a: A): Acteur => ({nom: "moniteur", ...MONITEUR2, peau: PEAU, ...a});
export const chauffeur = (a: A): Acteur => ({nom: "chauffeur", ...CHAUFFEUR2, peau: PEAU, ...a});
export const fig = (i: number, a: A): Acteur => ({nom: `f${i}`, ...eleve(i), ...a});
const DOUD = ["#e8343a", "#2f8fe0", "#ffd23a", "#58b84a", "#ff8a1f", "#b06cff", "#2fb7a6", "#f4f1ea"];
/** Un élève en montagne : doudoune de couleur, bonnet-capuche. */
export const mont = (i: number, a: A): Acteur => ({nom: `m${i}`, ...eleve(i), haut: DOUD[i % 8], hautType: "sweat", manches: undefined, capuche: i % 2 === 0, cordons: "#ffffff", bas: "#2b2f45", bande: undefined, logo: undefined, ...a});

// ---------------------------------------------------------------- inserts
export const pleinPlan = (l: number, fond: string, f: (dt: number) => React.ReactNode, mot?: string, occ?: number): PlanFilm =>
	({l, mot, occ, cam: large(0, 0), decor: () => null, insert: (dt) => <Plein fond={fond}>{f(dt)}</Plein>});
/** Voile de crépuscule (violet en haut, orange à l'horizon). */
export const Crepuscule: React.FC<{k?: number}> = ({k = 1}) => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
	<defs><linearGradient id="crep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1060" stopOpacity={0.62 * k} /><stop offset="0.6" stopColor="#a8407a" stopOpacity={0.35 * k} /><stop offset="1" stopColor="#ff8a3a" stopOpacity={0.3 * k} /></linearGradient></defs>
	<rect width={1920} height={1080} fill="url(#crep)" /></svg>);
export const Voile: React.FC<{c: string; o: number}> = ({c, o}) => <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}><rect width={1920} height={1080} fill={c} opacity={o} /></svg>;
/** Batterie dessinée : `niveau` de 0 à 1, centre (x, y), échelle s. */
export const Batterie: React.FC<{x: number; y: number; niveau: number; s?: number; c?: string; fond?: string}> = ({x, y, niveau, s = 1, c, fond = "#f6f3ea"}) => {
	const col = c ?? (niveau > 0.5 ? "#2fd05a" : niveau > 0.2 ? "#ffcc00" : "#e8343a");
	return (<g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-300} y={-150} width={560} height={300} rx={46} fill={fond} stroke={ENCRE} strokeWidth={16} /><rect x={260} y={-60} width={50} height={120} rx={14} fill={ENCRE} />
		{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-270 + i * 106} y={-120} width={92} height={240} rx={16} fill={niveau > i / 5 + 0.02 ? col : "#d9d4c4"} />)}</g>);
};
export const Brique: React.FC<{dt: number; tremble?: number; doigt?: boolean; ouvert?: boolean; mains?: boolean}> = ({dt, tremble = 0, doigt = false, ouvert = false, mains = true}) => {
	const j = Math.sin(dt * 45) * tremble;
	return (<g transform={`translate(${960 + j} ${560}) scale(${1.05 + 0.04 * pop(dt)})`} stroke={ENCRE} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
		<polygon points="-170,-300 -90,-370 250,-370 170,-300" fill="#ffffff" /><polygon points="170,-300 250,-370 250,230 170,300" fill="#ff9d2e" /><rect x={-170} y={-300} width={340} height={600} rx={10} fill="#ffffff" />
		<rect x={-170} y={-120} width={340} height={250} fill="#ff9d2e" stroke="none" /><line x1={-170} y1={-120} x2={170} y2={-120} /><line x1={-170} y1={130} x2={170} y2={130} />
		<circle cx={0} cy={5} r={92} fill="#ffcc33" /><path d="M -92 5 A 92 92 0 0 1 92 5 Z" fill="#ff7a00" stroke="none" /><circle cx={0} cy={5} r={92} fill="none" />{[-60, -20, 20, 60].map((x) => <line key={x} x1={x} y1={5} x2={x} y2={-70 + Math.abs(x) * 0.5} strokeWidth={5} />)}
		<path d="M -80 -230 Q -50 -250 0 -230 T 80 -230" fill="none" stroke="#ff7a00" strokeWidth={14} /><text x={0} y={235} textAnchor="middle" fontSize={44} fill={ENCRE} stroke="none" fontFamily="Outfit, sans-serif" fontWeight={900}>JUS D'ORANGE</text>
		{ouvert ? <path d="M 40 -300 L 90 -300 L 130 -345 L 70 -358 Z" fill="#cfd8e6" /> : <rect x={40} y={-322} width={60} height={22} rx={6} fill="#cfd8e6" />}
		{ouvert && <g><path d="M 100 -345 Q 330 -760 640 -470" fill="none" stroke="#ff9d2e" strokeWidth={34} pathLength={1} strokeDasharray={`${Math.min(1, Math.max(0, dt - 0.35) * 2.5)} 2`} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={560 + i * 55} cy={-440 + Math.max(0, dt - 0.7 - i * 0.05) * 700 * Math.max(0, dt - 0.7 - i * 0.05)} r={16} fill="#ff9d2e" stroke="none" opacity={dt > 0.7 + i * 0.05 ? 1 : 0} />)}</g>}
		{mains && [-1, 1].map((k) => (<g key={k} transform={`translate(${k * 210} 60) scale(${-k} 1)`}><rect x={-30} y={-110} width={130} height={240} rx={60} fill={PEAU} />{[-80, -20, 40].map((y) => <rect key={y} x={50} y={y} width={90} height={46} rx={23} fill={PEAU} />)}<rect x={-40} y={-90} width={80} height={110} rx={40} fill="#ff8a1f" stroke="none" opacity={0} /></g>))}
		{doigt && <g transform={`translate(70 ${-420 + 50 * Math.min(1, dt * 4)})`}><rect x={-26} y={-260} width={52} height={270} rx={26} fill={PEAU} /><rect x={-20} y={-200} width={40} height={44} fill="#e8b890" stroke="none" opacity={0} /></g>}
	</g>);
};

// ---------------------------------------------------------------- accessoires 3D
export const Valise: React.FC<{p: V3; c: string; s?: V3; rot?: V3}> = ({p, c, s = [1.1, 0.8, 0.45], rot}) => (<group position={p} rotation={rot}>
	<R p={[0, s[1] / 2, 0]} s={s} c={c} a={0.14} r={0.55} />
	{[-0.3, 0.3].map((x) => <B key={x} p={[x * s[0], s[1] / 2, s[2] / 2 + 0.03]} s={[0.12, s[1] + 0.02, 0.05]} c="#3a2a1e" ombre={false} />)}
	<B p={[0, s[1] + 0.05, 0]} s={[0.7, 0.1, 0.12]} c="#22232b" /><B p={[0, s[1] / 2, s[2] / 2 + 0.05]} s={[0.16, 0.16, 0.05]} c="#e0b050" r={0.3} ombre={false} />
</group>);
export const VAL = ["#e8343a", "#2f6fb8", "#c98a50", "#3f8f5a", "#7a4a2a", "#ffcf2e", "#6b3a8a", "#2fb7a6"];
export const PianoBox: React.FC<{p: V3}> = ({p}) => (<group position={p} scale={[2.3 / 2.7, 2.7 / 2.3, 1]}>
	<R p={[0, 1.15, 0]} s={[2.7, 2.3, 1.2]} c="#3a2418" a={0.06} r={0.3} /><R p={[0, 1.2, 0.8]} s={[2.5, 0.16, 0.7]} c="#3a2418" a={0.04} r={0.3} /><B p={[0, 1.34, 0.85]} s={[2.3, 0.06, 0.5]} c="#f6f2e6" r={0.4} ombre={false} />
	{Array.from({length: 9}, (_, i) => <B key={i} p={[-1.0 + i * 0.25, 1.38, 0.85]} s={[0.04, 0.05, 0.3]} c="#141018" ombre={false} />)}
</group>);
/** Fumée grise d'un échappement ou de vapeur blanche. */
export const Vapeur: React.FC<{p: V3; t: number; c?: string; n?: number; s?: number}> = ({p, t, c = "#8a8794", n = 5, s = 1}) => (<group position={p} scale={s}>{Array.from({length: n}, (_, i) => {const a = (t * 0.5 + i / n) % 1;
	return <mesh key={i} position={[Math.sin(i * 2 + t * 2) * 0.4 + a * 0.9, a * 4.5, 0]} scale={0.45 + a * 1.2}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color={c} transparent opacity={0.8 * (1 - a)} /></mesh>;})}</group>);
export const Tartiflette: React.FC<{p: V3; t: number}> = ({p, t}) => (<group position={p}>
	<C p={[0, 0.1, 0]} r={0.42} rb={0.34} h={0.2} c="#f4f1e6" n={20} /><C p={[0, 0.21, 0]} r={0.37} h={0.05} c="#f2b93e" n={20} />
	{[[-0.2, 0.34, 0.1], [0.25, 0.34, -0.15], [0.05, 0.35, 0.28], [-0.3, 0.34, -0.25]].map(([x, y, z], i) => <S key={i} p={[x, y, z]} r={0.12} c={i % 2 ? "#e69a2a" : "#fff3b0"} />)}
	<Vapeur p={[0, 0.5, 0]} t={t} c="#ffffff" n={6} s={0.55} /></group>);
export const Neige: React.FC<{p: V3; r?: number}> = ({p, r = 0.5}) => <mesh position={p}><sphereGeometry args={[r, 16, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>;
/** Secousse du monde : décale tout le décor, les personnages restent en place. */
export const Secousse: React.FC<{dt: number; a?: number; children?: React.ReactNode}> = ({dt, a = 0.3, children}) => <group position={[Math.sin(dt * 47) * a, Math.sin(dt * 61) * a * 0.7, 0]}>{children}</group>;

// ---------------------------------------------------------------- toi allongé (sprite 2D posé au sol, centré sur `pos`)
const oeil = (type: Yeux | undefined, cx: number, cy: number) => {
	if (type === "content") return <path d={`M ${cx - 0.17} ${cy + 0.04} Q ${cx} ${cy - 0.18} ${cx + 0.17} ${cy + 0.04}`} fill="none" strokeWidth={0.05} />;
	const h = type === "surpris" ? 0.24 : type === "blase" ? 0.12 : 0.2;
	return (<g><ellipse cx={cx} cy={cy} rx={0.17} ry={h} fill="#fff" strokeWidth={0.035} /><circle cx={cx + 0.02} cy={cy + 0.02} r={0.07} fill={ENCRE} stroke="none" />{type === "blase" && <line x1={cx - 0.2} y1={cy - 0.1} x2={cx + 0.2} y2={cy - 0.1} strokeWidth={0.06} />}</g>);
};
export const Allonge: React.FC<{cam: Cam; pos: V3; dt: number; yeux?: Yeux; bouche?: Bouche; s?: number; haut?: string; bas?: string; cheveux?: string; ecrase?: number}> = ({cam, pos, dt, yeux = "blase", bouche = "ligne", s = 1, haut = TOI2.haut, bas = TOI2.bas, cheveux = TOI2.cheveux, ecrase = 1}) => {
	const p = projeter(cam, pos), k = p.u * s, ouv = bouche === "parle" ? 0.5 + 0.5 * Math.abs(Math.sin(dt * 13)) : 0;
	return (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
		<g transform={`translate(${p.x} ${p.y}) scale(${k} ${k * ecrase})`} stroke={ENCRE} strokeWidth={0.04} strokeLinejoin="round" strokeLinecap="round" style={{filter: `drop-shadow(0.03px 0.04px 0 ${ENCRE})`}}>
			<rect x={0.2} y={-0.62} width={1.2} height={0.62} rx={0.28} fill={bas} /><ellipse cx={1.62} cy={-0.3} rx={0.3} ry={0.28} fill="#f4f1ea" />
			<rect x={-0.9} y={-0.98} width={1.25} height={0.98} rx={0.34} fill={haut} /><rect x={-0.7} y={-0.68} width={1.0} height={0.3} rx={0.15} fill={haut} />
			<circle cx={-0.2} cy={-0.5} r={0.17} fill={PEAU} /><circle cx={0.2} cy={-0.42} r={0.17} fill={PEAU} />
			<path d="M -2.18 -0.9 L -2.55 -1.0 L -2.1 -1.2 Z" fill={cheveux} /><circle cx={-1.55} cy={-0.66} r={0.66} fill={cheveux} /><circle cx={-1.46} cy={-0.66} r={0.6} fill={PEAU} />
			{oeil(yeux, -1.62, -0.78)}{oeil(yeux, -1.26, -0.78)}
			{bouche === "parle" || bouche === "o" ? <ellipse cx={-1.44} cy={-0.38} rx={0.1} ry={0.05 + 0.1 * ouv} fill={ENCRE} /> : bouche === "ligne" || bouche === "triste" ? <line x1={-1.55} y1={-0.4} x2={-1.33} y2={-0.4} strokeWidth={0.05} /> : <path d="M -1.58 -0.46 Q -1.44 -0.28 -1.3 -0.46" fill="none" strokeWidth={0.05} />}
		</g></svg>);
};

// ---------------------------------------------------------------- toi, la pyramide et les élèves
/** Position dans le monde d'un point local d'un groupe posé en `p`, tourné de `ry` degrés autour de y. */
export const loc = (p: V3, ry: number, l: V3): V3 => {const a = (ry * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [p[0] + l[0] * c + l[2] * s, p[1] + l[1], p[2] - l[0] * s + l[2] * c];};
/** Un corps aplati contre une surface (face vers −z local), bras et jambes en étoile ; la tête est un acteur à part (`teteColle`). */
export const Colle: React.FC<{p: V3; ry?: number; haut: string; bas: string; chaussures: string; peau?: string}> = ({p, ry = 0, haut, bas, chaussures, peau = PEAU}) => (<group position={p} rotation={[0, (ry * Math.PI) / 180, 0]}>
	<R p={[0, 1.7, 0]} s={[1.3, 1.5, 0.14]} c={haut} a={0.05} />
	<R p={[-1.35, 2.1, 0]} s={[1.7, 0.42, 0.12]} c={haut} a={0.05} rot={[0, 0, 0.35]} /><R p={[1.35, 2.1, 0]} s={[1.7, 0.42, 0.12]} c={haut} a={0.05} rot={[0, 0, -0.35]} />
	<S p={[-2.2, 2.45, 0]} r={0.26} c={peau} s={[1, 1, 0.3]} /><S p={[2.2, 2.45, 0]} r={0.26} c={peau} s={[1, 1, 0.3]} />
	<R p={[-0.6, 0.45, 0]} s={[0.55, 1.5, 0.12]} c={bas} a={0.04} rot={[0, 0, -0.28]} /><R p={[0.6, 0.45, 0]} s={[0.55, 1.5, 0.12]} c={bas} a={0.04} rot={[0, 0, 0.28]} />
	<R p={[-0.98, -0.3, 0]} s={[0.62, 0.3, 0.14]} c={chaussures} a={0.05} /><R p={[0.98, -0.3, 0]} s={[0.62, 0.3, 0.14]} c={chaussures} a={0.05} />
</group>);
/** Tête d'un personnage collé : à poser avec `loc` au-dessus de son corps `Colle`. */
export const teteColle = (a: Acteur, p: V3, ry: number, dx = 0, dy = 3.3): Acteur => ({...a, teteSeule: true, pos: loc(p, ry, [dx, dy, -1.0]), tour: 0.15});

const SEAT_E = 1.68;
export type Etat = {etage: number; dt: number; h?: number; dort?: boolean; cx: number; cz: number; debout?: boolean; arrivee?: number; ventre?: number};
/** Toi allongé sur le dos (vrai personnage couché), tête vers la gauche ; `cx` = milieu du corps. */
export const toiCouche = (cx: number, cz: number, a: Partial<Acteur> = {}, sol = 0): Acteur => toi({pos: [cx + 1.6, sol + 0.35, cz], couche: -90, tour: 0.5, calme: true, yeux: "blase", bouche: "ligne", ...a});
/** Les rangs de la pyramide : [hauteur, abscisses] ; la prof est dans le 2ᵉ rang (x = 0,75), Enzo au milieu du 1ᵉʳ. */
const RANGS: [number, number[]][] = [[0, [-3, -1.5, 1.5, 3]], [2.6, [-2.25, -0.75, 2.25]], [5.2, [-1.5, 0, 1.5]], [7.8, [-0.75, 0.75]]];
/** Les personnages de la pyramide humaine : toi dessous, Enzo sur ton ventre, la prof sur son épaule, puis (étage 4) les rangs 4-3-3-2 serrés. */
export const pyramideActeurs = ({etage, dt, h = 0, dort, cx, cz, debout, arrivee = 1, ventre = 1.05}: Etat): Acteur[] => {
	const yeux: Yeux = dort ? "content" : "surpris", bouche: Bouche = dort ? "sourire" : "o", siege = ventre + h, out: Acteur[] = [];
	if (debout) out.push(toi({pos: [cx, 0, cz - 0.1], tour: 0.2, pose: LEVE, calme: true, yeux: dort ? "content" : "blase", bouche: dort ? "sourire" : "ligne"}));
	else out.push(toiCouche(cx, cz - 0.1, dort ? {yeux: "content", bouche: "sourire"} : {}));
	out.push(enzo({pos: [cx, siege - SEAT_E + (1 - elan(arrivee)) * 4, cz], tour: 0.5, pose: {...ASSIS, brasDevant: [-30, 70]}, yeux: "content", bouche: dort ? "sourire" : "dents", calme: !!dort}));
	if (etage >= 1) out.push(prof({pos: [cx + 0.75, siege + 1.55, cz - 0.4], tour: 0.15, pose: LEVE, yeux, bouche, calme: !!dort}));
	if (etage >= 4) {
		let n = 0;
		RANGS.forEach(([y, xs], r) => xs.forEach((x) => {
			const i = n++, k = elan(arrivee * 1.3 - r * 0.15 - i * 0.02);
			out.push(mont(i + 2, {pos: [cx + x, y + h + (1 - k) * 6, cz - 0.55 - 0.25 * r], tour: 0.15 + (i % 3) * 0.08, gauche: x > 0, yeux, bouche: dort ? "sourire" : "sourire", pose: i % 2 ? CROISES : HANCHES, calme: !!dort}));
		}));
	}
	return out;
};
/** Les objets 3D de la pyramide : valises (étage 2) et piano (étage 3) sur la prof, puis montés tout en haut contre le plafond (étage 4). */
export const pyramideObjets = ({etage, h = 0, cx, cz, arrivee = 1}: Etat): React.ReactNode => {
	const bas = 1.05 + h + 1.55 + 4.0, haut = 10.7 + h, e = etage >= 4 ? elan(arrivee) : 0, yv = bas + (haut - bas) * e, x = cx + 0.75 * (1 - e), tomb = (1 - elan(arrivee)) * 9;
	return (<>
		{etage >= 2 && <><Valise p={[x - 0.6, yv + (etage === 2 ? tomb : 0), cz - 0.9]} c={VAL[0]} /><Valise p={[x + 0.6, yv + (etage === 2 ? tomb : 0), cz - 0.9]} c={VAL[1]} /></>}
		{etage >= 3 && <PianoBox p={[x, yv + 0.85 + (etage === 3 ? tomb : 0), cz - 0.9]} />}
	</>);
};
/** Caméra de la pyramide : plus proche et plus basse, la pyramide remplit ≈ 80 % de la hauteur ; `etage` 1-3 = pyramide en construction (plus petite, caméra plus près). */
export const CAM_PYR = (cx: number, h = 0, etage = 4): Cam => {
	// le groupe va du bas de l'image (à 5 %) jusqu'à 8 % du haut : caméra à mi-hauteur du groupe, regard horizontal
	const haut = [0, 5.8, 7.5, 10.3, 14.4][etage] + h, V = haut / 0.87, y = 0.45 * V, fov = 40;
	return {pos: [cx, y, 8 + V / (2 * Math.tan((fov / 2) * Math.PI / 180))], vise: [cx, y, 8], fov, avance: 0};
};
