// CHAPITRE 2 (« La molette », lignes 14 à 36). Même structure que Ch1 : un plan = ancre sur la voix, caméra, décor 3D, acteurs 2D, objets 3D, insert 2D.
// Aucun temps en dur : tout se cale avec ancre() ; les animations dépendent de c.t / c.dt / c.k.
import React from "react";
import * as THREE from "three";
import {mat} from "../moteur/Perso";
import {rbox} from "../moteur/Ville";
import {ArbreE, Lumieres, MaisonE} from "../Etalon";
import {ChambreDuFond, Exterieur} from "../moteur/Decors";
import {Chaise, Piece, Plaque, Table, affiche, carrelage, papierPeint, parquet} from "../moteur/Lieux";
import {Cadre, Carton, Etagere, Lumiere, Plante, Tapis} from "../moteur/Habillage";
import {MAMAN2, PAPA2, PAPY2} from "../plat/Troupe2D";
import {Acteur, Cam, V3, ancre, camA, projeter} from "./Scene";
import {BRAS_LEVE, Ctx, ENCRE, Etiquette, PEAU, Plan, Plein, Texte, gros, police, pop, toi} from "./Ch1";

const t = (l: number, mot?: string, occ = 1) => ancre(l, mot, occ);
type A = Partial<Acteur> & {pos: V3};
const papy = (a: A): Acteur => ({nom: "papy", ...PAPY2, peau: PEAU, ...a});
const maman = (a: A): Acteur => ({nom: "maman", ...MAMAN2, peau: PEAU, ...a});
const papa = (a: A): Acteur => ({nom: "papa", ...PAPA2, peau: PEAU, ...a});
const AGENT = {s: 1.06, haut: "#2b2d42", bas: "#2b2d42", chaussures: "#101018", cheveux: "#2a1d14", coiffure: "carre" as const, peau: PEAU};
const agent = (a: A): Acteur => ({nom: "agent", ...AGENT, ...a});
const bebe = (a: A): Acteur => toi({nom: "bebe", s: 0.3, haut: "#ffd84a", capuche: false, cordons: undefined, yeux: "ouvert", bouche: "sourire", ...a});
const sub = (c: Ctx, a: number, b: number, v0: number, v1: number) => Math.round(v0 + (v1 - v0) * Math.min(1, Math.max(0, (c.t - a) / (b - a))));
const lisse = (x: number) => Math.min(1, Math.max(0, x));
const GRELOTTE = (c: Ctx, amp = 0.05) => ({dx: Math.sin(c.t * 47) * amp, buste: Math.sin(c.t * 41) * 2.5});
const CAM0: Cam = {pos: [0, 4, 30], vise: [0, 4, 0], fov: 30};
const FROID = "#d6e6f4";

// ---------------------------------------------------------------- caméras
const CAM_CH: Cam = {pos: [300, 5.5, 17], vise: [300, 5, -4], fov: 40};
const camMol = (fov = 30, dx = 0): Cam => ({pos: [298.4 + dx, 4.6, 0], vise: [298.4, 4.5, -8.85], fov, avance: 0.08});

// ---------------------------------------------------------------- objets 3D
const Barre: React.FC<{a: V3; b: V3; r: number; c: string; seg?: number}> = ({a, b, r, c, seg = 10}) => {
	const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} material={mat(c, 0.5)} castShadow><cylinderGeometry args={[r, r, L, seg]} /></mesh>;
};
const Tabouret: React.FC<{pos: V3}> = ({pos}) => (<group position={pos}>
	<mesh geometry={rbox(1.8, 0.14, 1.8, 0.05)} material={mat("#d9a066", 0.7)} position={[0, 0.93, 0]} castShadow />
	{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} geometry={rbox(0.16, 0.93, 0.16, 0.04)} material={mat("#b07a4c", 0.7)} position={[a * 0.72, 0.46, b * 0.72]} castShadow />)}
</group>);
const Berceau: React.FC<{pos: V3; ecrase?: number}> = ({pos, ecrase = 0}) => (<group position={pos} scale={[1, 1 - ecrase * 0.18, 1]}>
	<mesh geometry={rbox(3.6, 0.25, 2.2, 0.08)} material={mat("#d9a066", 0.7)} position={[0, 0.9, 0]} castShadow />
	<mesh geometry={rbox(3.2, 0.3, 1.8, 0.12)} material={mat("#ffffff", 0.9)} position={[0, 1.15, 0]} />
	{[-1, 1].map((s) => <mesh key={s} geometry={rbox(3.6, 0.9, 0.14, 0.05)} material={mat("#d9a066", 0.7)} position={[0, 1.55, s * 1.05]} castShadow />)}
	{[-1, 1].map((s) => <mesh key={`e${s}`} geometry={rbox(0.14, 1.1, 2.2, 0.05)} material={mat("#d9a066", 0.7)} position={[s * 1.75, 1.6, 0]} castShadow />)}
	{[[-1.6, -0.9], [1.6, -0.9], [-1.6, 0.9], [1.6, 0.9]].map(([x, z], i) => <mesh key={i} geometry={rbox(0.2, 0.9, 0.2, 0.05)} material={mat("#b07a4c", 0.7)} position={[x, 0.45, z]} />)}
</group>);
const Doudou: React.FC<{pos: V3; rot?: number}> = ({pos, rot = 0}) => (<group position={pos} rotation={[0, rot, 0]}>
	<mesh material={mat("#ff8fb1", 0.9)} position={[0, 0.7, 0]} scale={[1.25, 0.9, 1]} castShadow><sphereGeometry args={[0.85, 18, 14]} /></mesh>
	<mesh material={mat("#ff8fb1", 0.9)} position={[1.1, 1.05, 0]} castShadow><sphereGeometry args={[0.6, 18, 14]} /></mesh>
	{[-0.25, 0.25].map((z) => <mesh key={z} geometry={rbox(0.26, 0.9, 0.22, 0.1)} material={mat("#ff8fb1", 0.9)} position={[0.95, 1.8, z]} rotation={[z * 0.9, 0, -0.2]} castShadow />)}
	{[-0.22, 0.22].map((z) => <mesh key={`y${z}`} material={mat("#141018", 0.5)} position={[1.6, 1.15, z]}><sphereGeometry args={[0.08, 8, 8]} /></mesh>)}
	<mesh material={mat("#ffffff", 0.9)} position={[-1.1, 0.8, 0]}><sphereGeometry args={[0.32, 12, 10]} /></mesh>
</group>);
const Crayon: React.FC<{pos: V3; long?: number; r?: number; rot?: number}> = ({pos, long = 4, r = 0.3, rot = 0}) => (<group position={pos} rotation={[0, rot, 0]}>
	<mesh rotation={[0, 0, Math.PI / 2]} material={mat("#ffcf2a", 0.5)} castShadow><cylinderGeometry args={[r, r, long, 6]} /></mesh>
	<mesh position={[long / 2 + r * 0.9, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={mat("#e9c08a", 0.6)}><coneGeometry args={[r, r * 1.8, 6]} /></mesh>
	<mesh position={[long / 2 + r * 1.7, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={mat("#2a2630", 0.5)}><coneGeometry args={[r * 0.36, r * 0.7, 6]} /></mesh>
	<mesh position={[-long / 2 - r * 0.25, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mat("#ff7a9a", 0.7)}><cylinderGeometry args={[r * 1.02, r * 1.02, r * 0.6, 6]} /></mesh>
</group>);
const Oreiller: React.FC<{pos: V3; rot?: V3}> = ({pos, rot = [0, 0, 0]}) => (<group position={pos} rotation={rot}>
	<mesh geometry={rbox(3.4, 1.1, 2.3, 0.45)} material={mat("#fdfbf4", 0.95)} castShadow />
	<mesh geometry={rbox(3.42, 0.2, 2.32, 0.08)} material={mat("#7fd0ff", 0.9)} position={[0, 0.1, 0]} />
</group>);
const Cartable: React.FC<{pos: V3; rot?: V3}> = ({pos, rot = [0, 0, 0]}) => (<group position={pos} rotation={rot}>
	<mesh geometry={rbox(1.7, 1.4, 0.8, 0.25)} material={mat("#e8453c", 0.6)} position={[0, 0.7, 0]} castShadow />
	<mesh geometry={rbox(1.3, 0.6, 0.2, 0.1)} material={mat("#ffcf2a", 0.6)} position={[0, 0.5, 0.45]} />
	<mesh geometry={rbox(0.9, 0.12, 0.2, 0.05)} material={mat("#2a2630", 0.6)} position={[0, 1.4, 0]} />
	{[-0.6, 0.6].map((x) => <mesh key={x} geometry={rbox(0.14, 1.0, 0.12, 0.04)} material={mat("#2a2630", 0.6)} position={[x, 0.8, -0.42]} />)}
</group>);

// ---------------------------------------------------------------- décors
const C_MAISON: V3 = [-150, 0, 0];
const decorMaison = () => (<><Lumieres cible={C_MAISON} /><Exterieur route={false}>
	<mesh position={[-150, 0.04, 8]} rotation={[-Math.PI / 2, 0, 0]} material={mat("#e9dcc2", 0.95)} receiveShadow><planeGeometry args={[6, 30]} /></mesh>
	<MaisonE pos={[-150, 0, -16]} l={36} h={20} p={18} mur="#f3e2bd" />
	<MaisonE pos={[-182, 0, -12]} l={22} h={14} p={14} mur="#f6d3c2" />
	<MaisonE pos={[-118, 0, -12]} l={22} h={12} p={14} mur="#dfe9f4" />
	<mesh geometry={rbox(4.4, 7.2, 0.4, 0.15)} material={mat("#2f6fb8", 0.6)} position={[-150, 3.6, -6.9]} castShadow />
	{[-210, -196, -102, -88, -230].map((x, i) => <ArbreE key={x} pos={[x, 0, -4 - (i % 3) * 3]} s={1.2 + (i % 2) * 0.2} />)}
	<group position={[-141, 0, 15]}>
		<mesh position={[0, 1.8, 0]} material={mat("#8a5a34", 0.8)}><cylinderGeometry args={[0.14, 0.14, 3.6, 8]} /></mesh>
		<Plaque pos={[0, 4.0, 0.1]} l={4.4} h={1.9} tex={affiche(["À VENDRE"], "#e8343a", "#ffffff", 700, 300, false)} cle="avendre" ep={0.16} />
	</group>
</Exterieur></>);

const C_CH: V3 = [300, 0, 0];
const dCh = (v: number, trou = false, plus?: React.ReactNode) => (<><Lumiere ambiance="jour" cible={C_CH} /><ChambreDuFond valeur={Math.round(v)} trou={trou} />{plus}</>);

const C_SALON: V3 = [700, 0, 0];
const decorSalon = () => (<><Lumiere cible={C_SALON} /><Piece origine={C_SALON} l={26} p={16} mur={papierPeint("#f7dcc3", "#eec7a3")} murCle="pp-salon2" sol={parquet()} solCle="parquet" fenetre="jour">
	<Tapis pos={[0, 0, 0]} l={9} p={6} couleur="#e98a5a" bord="#f6d9b8" />
	<Etagere pos={[-12.2, 0, -2.5]} rot={90} l={4.6} h={6.4} />
	<Plante pos={[-10.6, 0, -7.4]} s={1.2} /><Plante pos={[11.4, 0, -6]} s={1.0} pot="#4fb3ff" />
	<Cadre pos={[3.6, 6.6, -7.85]} dessin={["☀"]} fond="#7fd0ff" encre="#ffd23a" />
	<Cadre pos={[6.2, 5.8, -7.85]} l={1.3} h={1.7} dessin={["♥"]} fond="#ffe3ec" encre="#e8473c" />
	<group position={[8.5, 0, -7.6]}>
		<mesh geometry={rbox(4.4, 3.4, 0.5, 0.12)} material={mat("#f4f4f0", 0.5)} position={[0, 2.1, 0]} castShadow />
		{[-1.5, -0.75, 0, 0.75, 1.5].map((x) => <mesh key={x} geometry={rbox(0.2, 2.8, 0.1, 0.04)} material={mat("#c9ccd6", 0.5)} position={[x, 2.1, 0.3]} />)}
	</group>
</Piece></>);

const C_CL: V3 = [900, 0, 0];
const decorCouloirLong = (panneau = false) => (<><Lumiere cible={C_CL} /><Piece origine={C_CL} l={8} p={40} h={13} mur={papierPeint("#f1e4cf", "#e2cba6")} murCle="pp-couloir" sol={parquet()} solCle="parquet">
	<mesh geometry={rbox(3.8, 6.8, 0.3, 0.12)} material={mat("#3f8fd8", 0.6)} position={[0, 3.4, -19.8]} />
	<mesh material={mat("#ffd23a", 0.4)} position={[1.2, 3.3, -19.55]}><sphereGeometry args={[0.22, 12, 10]} /></mesh>
	<Plaque pos={[0, 5.4, -19.6]} l={2.8} h={1.1} tex={affiche(["CHAMBRE"], "#ffd23a", "#3a2a8a", 600, 230)} cle="" ep={0.05} />
	{panneau && <Plaque pos={[0, 2.5, -19.6]} l={2.4} h={1.5} tex={affiche(["DANGER", "NE PAS ENTRER"], "#e8343a", "#ffffff", 600, 380)} cle="" ep={0.05} />}
	<Cadre pos={[-3.9, 6.2, -8]} rot={90} l={2.2} h={1.6} dessin={["MAMIE", "♥"]} fond="#fff4dc" encre="#c0453a" />
	<Cadre pos={[3.9, 6.2, -12]} rot={-90} l={2.2} h={1.6} dessin={["☀"]} fond="#7fd0ff" encre="#ffd23a" />
	<Cadre pos={[-3.9, 6.2, 4]} rot={90} l={1.6} h={2.0} dessin={["♥"]} fond="#ffe3ec" encre="#e8473c" />
	<Plante pos={[-2.8, 0, -14]} s={1.2} /><Plante pos={[2.8, 0, -2]} s={1.0} pot="#4fb3ff" />
</Piece></>);

const C_CC: V3 = [1100, 0, 0];
const decorCouloirCote = () => (<><Lumiere cible={C_CC} /><Piece origine={C_CC} l={36} p={10} h={11} mur={papierPeint("#f1e4cf", "#e2cba6")} murCle="pp-couloir" sol={parquet()} solCle="parquet">
	<mesh geometry={rbox(4.8, 7.6, 0.25, 0.08)} material={mat("#ffffff", 0.6)} position={[9, 3.8, -4.85]} />
	<mesh position={[9, 3.5, -4.7]} material={mat("#9cc08f", 0.8)}><planeGeometry args={[3.9, 6.9]} /></mesh>
	<Plaque pos={[9, 8.2, -4.8]} l={3.2} h={1.1} tex={affiche(["CHAMBRE"], "#ffd23a", "#3a2a8a", 600, 220)} cle="" ep={0.05} />
	<Cadre pos={[-6, 6.2, -4.85]} l={2.6} h={1.8} dessin={["☀"]} fond="#7fd0ff" encre="#ffd23a" />
	<Cadre pos={[-1.5, 6.4, -4.85]} l={1.6} h={2.0} dessin={["♥"]} fond="#ffe3ec" encre="#e8473c" />
	<Cadre pos={[3.5, 6.2, -4.85]} l={2.4} h={1.6} dessin={["MAMIE", "♥"]} fond="#fff4dc" encre="#c0453a" />
	<Plante pos={[-12, 0, -3.6]} s={1.2} /><Plante pos={[14, 0, -3.8]} s={1.0} pot="#4fb3ff" />
</Piece></>);

const C_CAVE: V3 = [1300, 0, 0];
const decorCave = () => (<><Lumiere ambiance="soir" cible={C_CAVE} /><Piece origine={C_CAVE} l={26} p={16} h={12} mur={carrelage("#8d929c", "#7f8490")} murCle="mur-cave" sol={carrelage("#9a9fa8", "#8a8f98")} solCle="sol-cave">
	<Etagere pos={[-9, 0, -7.2]} l={5} h={6} /><Carton pos={[8, 0, -6]} /><Carton pos={[9.8, 0, -5.4]} s={0.8} rot={30} /><Carton pos={[8.6, 1.2, -6]} s={0.7} rot={10} />
	<mesh position={[-1, 3, -7]} material={mat("#c9ccd6", 0.4)} castShadow><cylinderGeometry args={[1.6, 1.6, 6, 18]} /></mesh>
	<Plaque pos={[4.5, 6, -7.85]} l={3.2} h={1.1} tex={affiche(["CAVE"], "#1c1b22", "#ffd23a", 600, 200)} cle="" ep={0.05} />
	<pointLight color="#ffd9a0" intensity={90} distance={30} decay={1.6} position={[0, 9, 2]} />
</Piece></>);

// ---------------------------------------------------------------- inserts 2D
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>{children}</svg>;
const projC = (cam: Cam, c: Ctx, p: V3) => projeter(camA(cam, c.k, 0), p);
const Plume: React.FC<{x: number; y: number; s: number; rot?: number; fill?: string}> = ({x, y, s, rot = 0, fill = "#ffffff"}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke={ENCRE} strokeWidth={8 / s} strokeLinejoin="round" strokeLinecap="round">
		<path d="M 0 0 C 70 -70 80 -190 0 -300 C -80 -190 -70 -70 0 0 Z" fill={fill} />
		<path d="M 0 24 L 0 -280" fill="none" />
		<path d="M 0 -60 L 40 -90 M 0 -110 L 50 -145 M 0 -160 L 40 -195 M 0 -60 L -40 -90 M 0 -110 L -50 -145 M 0 -160 L -40 -195" fill="none" strokeWidth={5 / s} />
	</g>);
const Enclume: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`} stroke={ENCRE} strokeWidth={9 / s} strokeLinejoin="round">
		<path d="M -170 -80 H 150 Q 210 -70 230 -30 Q 140 -20 100 20 L 80 100 H 140 V 150 H -140 V 100 H -70 L -90 20 Q -160 10 -170 -80 Z" fill="#4a4f66" />
		<path d="M -150 -66 H 140" stroke="#8c93b8" strokeWidth={14 / s} fill="none" strokeLinecap="round" />
	</g>);
const Cadran: React.FC<{cx: number; cy: number; r: number; v: number}> = ({cx, cy, r, v}) => {
	const ang = (n: number) => Math.PI * 0.75 + (n / 100) * Math.PI * 1.5;
	const a = ang(v);
	return (<g>
		<circle cx={cx} cy={cy} r={r} fill="#fffaf0" stroke={ENCRE} strokeWidth={22} />
		{Array.from({length: 21}, (_, i) => {const n = i * 5, b = ang(n), r1 = n % 25 === 0 ? r * 0.72 : r * 0.82;
			return <line key={n} x1={cx + Math.cos(b) * r1} y1={cy + Math.sin(b) * r1} x2={cx + Math.cos(b) * r * 0.92} y2={cy + Math.sin(b) * r * 0.92} stroke={n >= 75 ? "#e8453c" : ENCRE} strokeWidth={n % 25 === 0 ? 14 : 7} strokeLinecap="round" />;})}
		{[1, 25, 50, 75, 100].map((n) => {const b = ang(n === 1 ? 0 : n);
			return <text key={n} x={cx + Math.cos(b) * r * 0.55} y={cy + Math.sin(b) * r * 0.55 + 22} textAnchor="middle" fontSize={r * 0.18} fill={ENCRE} {...police}>{n}</text>;})}
		<line x1={cx} y1={cy} x2={cx + Math.cos(a) * r * 0.78} y2={cy + Math.sin(a) * r * 0.78} stroke="#e8453c" strokeWidth={26} strokeLinecap="round" />
		<circle cx={cx} cy={cy} r={r * 0.11} fill={ENCRE} />
	</g>);
};
/** Le chat en unités du monde (≈ 3 de long) : à passer dans <g transform="translate(x y) scale(u)">. sx, sy = écrasement. */
const Chat: React.FC<{u: number; x: number; y: number; sx?: number; sy?: number; regarde?: number}> = ({u, x, y, sx = 1, sy = 1, regarde = 1}) => {
	const e = 5 / u;
	return (<g transform={`translate(${x} ${y}) scale(${u * regarde * sx} ${u * sy})`} stroke={ENCRE} strokeWidth={e / Math.max(0.3, sx)} strokeLinejoin="round" strokeLinecap="round">
		<path d="M -1.1 -1.2 C -2.0 -1.5 -2.1 -2.6 -1.5 -2.9" fill="none" stroke={ENCRE} strokeWidth={0.5} />
		<path d="M -1.1 -1.2 C -2.0 -1.5 -2.1 -2.6 -1.5 -2.9" fill="none" stroke="#ff9a3c" strokeWidth={0.32} />
		{[-0.8, -0.3, 0.7, 1.1].map((lx, i) => <rect key={i} x={lx - 0.17} y={-0.6} width={0.34} height={0.62} rx={0.15} fill="#ff9a3c" />)}
		<ellipse cx={0} cy={-1.1} rx={1.35} ry={0.8} fill="#ff9a3c" />
		<path d="M -0.6 -1.85 L -0.5 -1.3 M 0 -1.9 L 0 -1.3 M 0.6 -1.85 L 0.5 -1.3" fill="none" stroke="#d9701c" strokeWidth={0.12} />
		<path d="M 0.9 -2.0 L 1.0 -2.75 L 1.4 -2.3 L 1.9 -2.3 L 2.1 -2.75 L 2.25 -1.9 Z" fill="#ff9a3c" />
		<circle cx={1.6} cy={-1.7} r={0.6} fill="#ff9a3c" />
		<ellipse cx={1.45} cy={-1.8} rx={0.14} ry={0.2} fill="#ffffff" /><ellipse cx={1.9} cy={-1.8} rx={0.14} ry={0.2} fill="#ffffff" />
		<circle cx={1.47} cy={-1.78} r={0.07} fill={ENCRE} stroke="none" /><circle cx={1.92} cy={-1.78} r={0.07} fill={ENCRE} stroke="none" />
		<path d="M 1.6 -1.5 L 1.7 -1.45" stroke="#e8453c" strokeWidth={0.14} />
	</g>);
};
/** Toi qui dort : tête sur l'oreiller (unités du monde). */
const ToiDort: React.FC<{p: {x: number; y: number; u: number}; t: number}> = ({p, t}) => (
	<g transform={`translate(${p.x} ${p.y}) scale(${p.u})`} stroke={ENCRE} strokeWidth={5 / p.u} strokeLinejoin="round" strokeLinecap="round">
		<ellipse cx={0} cy={0} rx={1.15} ry={1.0} fill={PEAU} />
		<path d="M -1.15 -0.2 Q -1.0 -1.2 0 -1.05 Q 0.9 -1.2 1.15 -0.2 Q 0.5 -0.5 0 -0.45 Q -0.7 -0.5 -1.15 -0.2 Z" fill="#8a4f2a" />
		<path d="M -0.2 -1.05 Q 0 -1.7 0.4 -1.2" fill="#8a4f2a" />
		<path d="M -0.7 0.0 Q -0.45 0.2 -0.2 0.0 M 0.2 0.0 Q 0.45 0.2 0.7 0.0" fill="none" strokeWidth={7 / p.u} />
		<path d="M -0.25 0.5 Q 0 0.6 0.25 0.5" fill="none" />
		<g fill="#ffffff" stroke={ENCRE} fontSize={0.7} {...police} strokeWidth={0.06} transform={`translate(1.5 ${-1.0 - Math.sin(t * 2) * 0.1})`}><text>Z</text><text x={0.7} y={-0.6} fontSize={0.5}>z</text></g>
	</g>);
const PapaPlat: React.FC<{p: {x: number; y: number; u: number}; t: number}> = ({p, t}) => (
	<g transform={`translate(${p.x} ${p.y}) scale(${p.u})`} stroke={ENCRE} strokeWidth={5 / p.u} strokeLinejoin="round" strokeLinecap="round">
		<ellipse cx={0} cy={0.05} rx={4} ry={0.25} fill="#000000" opacity={0.25} stroke="none" />
		<rect x={-3.3} y={-0.95} width={0.8} height={0.9} rx={0.3} fill={PAPA2.chaussures} />
		<path d="M -2.5 -0.95 H -0.6 V -0.05 H -2.5 Z" fill={PAPA2.bas} />
		<path d="M -0.6 -1.15 H 1.6 Q 2.0 -1.15 2.0 -0.7 V -0.05 H -0.6 Z" fill={PAPA2.haut} />
		<path d="M 1.2 -0.4 H 3.5" fill="none" stroke={ENCRE} strokeWidth={0.5} /><path d="M 1.2 -0.4 H 3.5" fill="none" stroke={PEAU} strokeWidth={0.3} />
		<circle cx={2.45} cy={-0.85} r={0.82} fill={PEAU} />
		<path d="M 1.65 -0.95 Q 1.6 -1.75 2.5 -1.7 Q 3.3 -1.65 3.25 -0.9 Q 2.6 -1.2 1.65 -0.95 Z" fill={PAPA2.cheveux} />
		<path d="M 2.5 -0.95 L 2.9 -0.8 M 2.9 -0.95 L 2.5 -0.8" fill="none" strokeWidth={0.1} />
		<path d="M 2.6 -0.4 Q 2.85 -0.3 3.05 -0.45" fill="none" strokeWidth={0.1} />
		<g transform={`translate(0 ${-1.7 - Math.abs(Math.sin(t * 5)) * 0.15})`} stroke="none" fill="#ffffff"><circle cx={2.1} cy={0} r={0.07} /><circle cx={2.4} cy={-0.2} r={0.05} /></g>
	</g>);

// ---------------------------------------------------------------- les plans du chapitre 2 (lignes 14 à 36)
const Couffin: React.FC<{pos: V3}> = ({pos}) => <group position={pos} scale={0.6}><Berceau pos={[0, 0, 0]} /></group>;
const CAM_PAR = {pos: [-150, 4.2, 22] as V3, vise: [-150, 3.4, 6] as V3, fov: 32};
const CAM_VELO: Cam = {pos: [1103, 3.5, 12], vise: [1104, 2, -4], fov: 34};
const CAM_DORT: Cam = {pos: [303, 5.4, 15], vise: [303, 3.6, -3], fov: 36};
const CAM_PLAT: Cam = {pos: [300, 4.2, 13], vise: [300, 1.4, 0.5], fov: 38};
const CAM_CAVE: Cam = {pos: [1300, 5, 18], vise: [1300, 4, 0], fov: 40};
const PORTE_X = 1109;
const papyMol = (a: Partial<Acteur> = {}) => papy({pos: [296.3, 1.0, -7.6], tour: 1, yeux: "content", bouche: "sourire", pose: {brasDevant: [116, 112]}, ...a});

export const PLANS_CH2: Plan[] = [
	// 29 — 14 « L'année de ta naissance, tes parents ont acheté une maison. »
	{l: 14, cam: {pos: [-150, 5.5, 40], vise: [-150, 8, -8], fov: 40}, lieu: "maison", decor: decorMaison, objets: () => <Couffin pos={[-150, 0, 12]} />, acteurs: () => [
		bebe({pos: [-150, 0.78, 12], tour: 0.1, yeux: "content", bouche: "sourire", calme: true}),
		papa({pos: [-154, 0, 10], tour: 0.3, yeux: "content", bouche: "sourire", pose: BRAS_LEVE}),
		maman({pos: [-146, 0, 10], tour: 0.3, yeux: "content", bouche: "sourire", pose: {brasFond: [-110, -130]}})]},
	// 30 — « tes parents ont acheté une maison. » : Maman et le bébé
	{l: 14, mot: "tes", cam: CAM_PAR, lieu: "maison", decor: decorMaison, objets: () => <Couffin pos={[-155.6, 0, 6.6]} />, acteurs: (c) => [
		papa({pos: [-147, 0, 6], tour: 0.3, gauche: true, yeux: "content", bouche: "sourire", pose: {brasDevant: [-30, -60]}}),
		maman({pos: [-152, 0, 6], tour: 0.3, yeux: "content", bouche: "sourire", pose: {brasDevant: [-70, -50], brasFond: [-6, 3]}}),
		bebe({pos: [-155.6, 0.78 + Math.abs(Math.sin(c.t * 3)) * 0.05, 6.6], tour: 0.1, calme: true, pose: {brasDevant: [-100, -140]}})]},
	// 31 — « Très grande. » : contre-plongée
	{l: 14, mot: "Très", cam: {pos: [-150, 1.0, 32], vise: [-150, 15, -7], fov: 58, avance: 0.1}, lieu: "maison", decor: decorMaison},
	// 32 — « Et vraiment pas chère. » : insert panneau À VENDRE puis VENDU, prix ridicule
	{l: 14, mot: "Et", cam: CAM0, lieu: "aucun", insert: (c) => (<Plein fond="#7fd0ff">
		<g transform={`translate(960 330) scale(${0.9 + 0.1 * pop(c.dt)})`}><rect x={-640} y={-170} width={1280} height={340} rx={40} fill="#e8343a" stroke={ENCRE} strokeWidth={16} /><Texte x={0} y={70} t="À VENDRE" s={250} trait={0} /></g>
		<g transform={`translate(960 760) scale(${pop(Math.max(0, c.dt - 0.15))})`}>
			<rect x={-430} y={-180} width={860} height={360} rx={50} fill="#fffaf0" stroke={ENCRE} strokeWidth={14} /><circle cx={0} cy={-180} r={22} fill="#7fd0ff" stroke={ENCRE} strokeWidth={10} />
			<text x={-20} y={-60} textAnchor="middle" fontSize={96} fill="#8a8f98" {...police}>450 000 €</text><line x1={-360} y1={-95} x2={330} y2={-50} stroke="#e8343a" strokeWidth={20} strokeLinecap="round" />
			<Texte x={0} y={120} t="12 €" s={210} c="#2fb74a" trait={14} /></g>
		<g transform={`translate(1500 600) rotate(-14) scale(${pop(Math.max(0, c.dt - 0.55))})`}><rect x={-300} y={-100} width={600} height={200} rx={20} fill="none" stroke="#2fb74a" strokeWidth={22} /><Texte x={0} y={62} t="VENDU !" s={170} c="#2fb74a" trait={0} /></g></Plein>)},
	// 33 — 15 « L'agent immobilier avait juste dit : »
	{l: 15, cam: gros(1100, -2, 5.0, -0.4), lieu: "couloir", decor: decorCouloirCote, acteurs: () => [agent({pos: [1100, 0, -2], tour: 0.25, yeux: "content", bouche: "dents"})]},
	// 34 — « il y a un petit défaut dans la chambre du fond. » : l'agent parle
	{l: 15, mot: "il", cam: gros(1100, -2, 5.0, -0.4), lieu: "couloir", decor: decorCouloirCote, acteurs: () => [agent({pos: [1100, 0, -2], tour: 0.25, yeux: "content", parle: true, pose: {brasDevant: [-30, -70]}})]},
	// 35 — « … dans la chambre du fond. » : le couloir, la porte au fond
	{l: 15, mot: "chambre", cam: {pos: [900, 4.5, 9], vise: [900, 4.2, -19], fov: 30, avance: 0.1}, lieu: "couloir", decor: () => decorCouloirLong(false)},
	// 36 — 16 « Le petit défaut, c'est une molette. » : la chambre, plan large
	{l: 16, cam: CAM_CH, lieu: "chambre", decor: () => dCh(1)},
	// 37 — « une molette. Sur le mur. » : gros plan molette
	{l: 16, mot: "molette", cam: camMol(30), lieu: "chambre", decor: () => dCh(1)},
	// 38 — « Graduée de un à cent. » : insert cadran
	{l: 16, mot: "Graduée", cam: CAM0, lieu: "aucun", insert: (c) => (<Plein fond="#ffb347">
		<g transform={`translate(960 430) scale(${0.92 + 0.08 * pop(c.dt)})`}><Cadran cx={0} cy={0} r={340} v={1 + Math.sin(c.t * 30) * 0.5} /></g>
		<g transform={`translate(960 960) scale(${pop(Math.max(0, c.dt - 0.4))})`}><Texte x={0} y={0} t="DE 1 À 100" s={130} c="#ffffff" /></g></Plein>)},
	// 39 — 17 « Personne n'a jamais su à quoi elle servait. » : parents devant la molette, haussement d'épaules
	{l: 17, cam: {pos: [299, 4.8, 12], vise: [299, 3.8, -6], fov: 36}, lieu: "chambre", decor: () => dCh(1), acteurs: (c) => {
		const h = 6 * Math.max(0, Math.sin((c.dt - 0.2) * 5));
		return [papa({pos: [294.4, 0, -5.4], tour: 0.2, yeux: "ouvert", bouche: "o", pose: {brasDevant: [-62, -104], brasFond: [62, 104], saut: h}}),
			maman({pos: [302.4, 0, -5.4], tour: 0.2, yeux: "ouvert", bouche: "ligne", pose: {brasDevant: [-62, -104], brasFond: [62, 104], saut: h}})];}},
	// 40 — « Alors ils ont mis ton berceau juste en dessous. »
	{l: 17, mot: "Alors", cam: {pos: [298.8, 3.6, 6], vise: [298.4, 3.2, -7], fov: 34}, lieu: "chambre", decor: () => dCh(1), objets: () => <Berceau pos={[298.4, 0, -7.2]} />,
		acteurs: (c) => [bebe({pos: [298.4, 1.3, -7.0], tour: 0.1, yeux: c.dt > 1.2 ? "content" : "ouvert", bouche: "sourire", pose: {brasDevant: [-30, -70], brasFond: [30, 70]}})]},
	// 41 — 18 « Et puis il y a Papy René. »
	{l: 18, cam: gros(700, -2, 5.0, -0.4), lieu: "salon", decor: decorSalon, acteurs: () => [papy({pos: [700, 0, -2], tour: 0.25, yeux: "content", bouche: "sourire"})],
		insert: (c) => <Etiquette x={470} y={900} t="PAPY RENÉ" fond="#5d8a4a" dt={c.dt} l={600} />},
	// 42 — 19 « Papy René a toujours froid. »
	{l: 19, cam: {pos: [700, 3.8, 15], vise: [700, 3.0, 0], fov: 30}, lieu: "salon", decor: decorSalon, acteurs: (c) => {const g = GRELOTTE(c);
		return [papy({pos: [700 + g.dx, 0, 0], tour: 0, peau: FROID, yeux: "triste", bouche: "triste", pose: {brasDevant: [-8, 118], brasFond: [8, -118], buste: g.buste}})];}},
	// 43 — « Même en août. » : insert soleil + thermomètre
	{l: 19, mot: "Même", cam: CAM0, lieu: "aucun", insert: (c) => (<Plein fond="#ff8a3d">
		<g transform={`translate(560 460)`}>{Array.from({length: 12}, (_, i) => <line key={i} x1={0} y1={-300} x2={0} y2={-380} stroke="#ffe14a" strokeWidth={32} strokeLinecap="round" transform={`rotate(${i * 30 + c.t * 20})`} />)}
			<circle r={250} fill="#ffd23a" stroke={ENCRE} strokeWidth={14} /><path d="M -90 40 Q 0 120 90 40" fill="none" stroke={ENCRE} strokeWidth={14} strokeLinecap="round" /><circle cx={-85} cy={-40} r={22} fill={ENCRE} /><circle cx={85} cy={-40} r={22} fill={ENCRE} /></g>
		<g transform={`translate(1360 480) scale(${0.9 + 0.1 * pop(c.dt)})`}><rect x={-70} y={-340} width={140} height={600} rx={70} fill="#ffffff" stroke={ENCRE} strokeWidth={14} />
			<circle cx={0} cy={260} r={110} fill="#e8343a" stroke={ENCRE} strokeWidth={14} /><rect x={-34} y={-250 + 80 * (1 - lisse(c.dt * 1.2))} width={68} height={520 - 80 * (1 - lisse(c.dt * 1.2))} fill="#e8343a" />
			<Texte x={0} y={-380} t="38 °C" s={150} c="#ffffff" /></g>
		<g transform={`translate(960 960) scale(${pop(Math.max(0, c.dt - 0.3))})`}><Texte x={0} y={0} t="AOÛT" s={150} c="#ffffff" /></g></Plein>)},
	// 44 — « Même avec trois gilets. »
	{l: 19, mot: "Même", occ: 2, cam: gros(700, -2, 5.0, -0.4), lieu: "salon", decor: decorSalon, acteurs: (c) => {const g = GRELOTTE(c, 0.03);
		return [papy({pos: [700 + g.dx, 0, -2], s: 1.14, tour: 0.1, haut: "#d9902f", peau: FROID, yeux: "triste", bouche: "ligne", pose: {brasDevant: [-8, 118], brasFond: [8, -118], buste: g.buste}})];},
		insert: (c) => <Etiquette x={1450} y={880} t="3 GILETS" fond="#d9902f" dt={c.dt} l={560} />},
	// 45 — 20 « Le premier hiver, »
	{l: 20, cam: CAM_CH, lieu: "chambre", decor: () => dCh(1), objets: () => <Berceau pos={[298.4, 0, -7.2]} />, acteurs: () => [bebe({pos: [298.4, 1.3, -7.0], tour: 0.1, yeux: "content", bouche: "sourire", calme: true})],
		insert: (c) => <Etiquette x={420} y={190} t="1ER HIVER" fond="#4aa3ff" dt={c.dt} l={560} />},
	// 46 — « il est entré dans ta chambre. » : Papy entre
	{l: 20, mot: "il", cam: CAM_CH, lieu: "chambre", decor: () => dCh(1), objets: () => <Berceau pos={[298.4, 0, -7.2]} />, acteurs: (c) => [
		papy({pos: [290.5 + Math.min(c.dt, 1.6) * 3.4, 0, -2.5], tour: 1, marche: 9, yeux: "ouvert", bouche: "ligne"}),
		bebe({pos: [298.4, 1.3, -7.0], tour: 0.1, yeux: "ouvert", bouche: "sourire", calme: true})]},
	// 47 — « Il a vu la molette. »
	{l: 20, mot: "Il", occ: 2, cam: camMol(30), lieu: "chambre", decor: () => dCh(1)},
	// 48 — « Il a dit : »
	{l: 20, mot: "Il", occ: 3, cam: gros(297.5, -3, 4.9, -0.4), lieu: "chambre", decor: () => dCh(1), acteurs: () => [papy({pos: [297.5, 0, -3], tour: 0.3, yeux: "content", bouche: "sourire"})]},
	// 49 — « ah ! Le thermostat. »
	{l: 20, mot: "ah", cam: gros(297.5, -3, 4.9, -0.4), lieu: "chambre", decor: () => dCh(1), acteurs: () => [papy({pos: [297.5, 0, -3], tour: 0.3, yeux: "content", parle: true, pose: {brasDevant: [-20, -60]}})]},
	// 50 — 21 « Et il a tourné d'un cran. » : molette 1 → 2, main de Papy tendue
	{l: 21, cam: {pos: [297.8, 4.3, 3], vise: [297.6, 4.2, -8.85], fov: 32, avance: 0.04}, lieu: "chambre", decor: (c) => dCh(sub(c, t(21, "tourné"), t(21, "cran"), 1, 2)), objets: () => <Tabouret pos={[296.3, 0, -7.6]} />,
		acteurs: () => [papyMol()]},
	// 51 — 22 « Ce n'était pas le thermostat. »
	{l: 22, cam: CAM0, lieu: "aucun", insert: (c) => (<Plein fond="#12162a">
		<g transform={`translate(960 430) scale(${0.92 + 0.08 * pop(c.dt)})`}><Texte x={0} y={0} t="CE N'ÉTAIT PAS" s={170} c="#ffffff" trait={0} /></g>
		<g transform={`translate(960 690) scale(${pop(Math.max(0, c.dt - 0.35))})`}><Texte x={0} y={0} t="LE THERMOSTAT" s={175} c="#ffd23a" trait={0} /></g></Plein>)},
	// 52 — 23 « C'était la gravité de la pièce. » : tout s'affaisse
	{l: 23, cam: CAM_CH, lieu: "chambre", decor: () => dCh(2), dx: (c) => Math.sin(c.dt * 55) * 0.2 * Math.exp(-c.dt * 3),
		objets: (c) => <><Tabouret pos={[296.3, 0, -7.6]} /><Berceau pos={[298.4, 0, -7.2]} ecrase={1 - Math.exp(-c.dt * 6)} /></>,
		acteurs: (c) => {const e = 1 - Math.exp(-c.dt * 6);
			return [papyMol({pos: [296.3, 1.0 - 0.1 * e, -7.6], yeux: "surpris", bouche: "o", pose: {brasDevant: [116, 112], buste: 9 * e, tete: 6 * e}}),
				bebe({pos: [298.4, 1.3 - 0.25 * e, -7.0], tour: 0.1, yeux: "surpris", bouche: "o", calme: true, pose: {buste: 12 * e}})];},
		insert: (c) => {const k = c.t - t(23, "gravité"), sx = Math.sin(k * 60) * 8 * Math.exp(-Math.max(0, k) * 4);
			return k < 0 ? null : <Svg><g transform={`translate(${960 + sx} 360) scale(${pop(k)})`}><Texte x={0} y={0} t="GRAVITÉ" s={210} c="#ffffff" /></g>
				<g transform={`translate(${960 + sx} 600) scale(${pop(Math.max(0, k - 0.1))})`}><Texte x={0} y={0} t="×2" s={330} c="#ffd23a" trait={22} /></g></Svg>;}},
	// 53 — 24 « À un, tout pèse normal. » : une plume
	{l: 24, cam: CAM0, lieu: "aucun", insert: (c) => (<Plein fond="#4aa3ff">
		<g transform={`translate(0 ${Math.sin(c.t * 3) * 8})`}><Plume x={960} y={760} s={2.1} rot={-12 + Math.sin(c.t * 2) * 5} fill="#ffffff" /></g>
		<g transform={`translate(960 930) scale(${pop(Math.max(0, c.dt - 0.1))})`}><Texte x={0} y={0} t="×1 : NORMAL" s={140} /></g></Plein>)},
	// 54 — « tout pèse le double. » : les plumes font plier le plateau
	{l: 24, mot: "À", occ: 2, cam: CAM0, lieu: "aucun", insert: (c) => {const d = 90 * pop(c.dt);
		return (<Plein fond="#7b61e8"><g stroke={ENCRE} strokeWidth={14} strokeLinecap="round">
			<line x1={960} y1={330} x2={960} y2={880} /><line x1={500} y1={470 + d * 0.0} x2={1420} y2={470} strokeWidth={0} />
			<path d={`M 500 ${380 + d} L 1420 ${380 - d * 0.3}`} fill="none" /><path d={`M 380 ${870} H 1540`} strokeWidth={30} />
			<path d={`M 560 ${380 + d} L 460 ${560 + d} H 700 Z`} fill="#fffaf0" strokeWidth={10} strokeLinejoin="round" /><path d={`M 1360 ${380 - d * 0.3} L 1260 ${560 - d * 0.3} H 1500 Z`} fill="#fffaf0" strokeWidth={10} strokeLinejoin="round" /></g>
			<Plume x={540} y={500 + d} s={0.9} rot={-10} /><Plume x={620} y={500 + d} s={0.9} rot={10} fill="#ffe14a" />
			<g transform={`translate(960 960) scale(${pop(Math.max(0, c.dt - 0.4))})`}><Texte x={0} y={0} t="×2" s={170} c="#ffd23a" /></g>
			<Plume x={1380} y={500 - d * 0.3} s={0.9} rot={-10} />
			<g transform={`translate(960 160) scale(${pop(Math.max(0, c.dt - 0.1))})`}><Texte x={0} y={0} t="LE DOUBLE" s={150} c="#ffffff" /></g></Plein>);}},
	// 55 — « À cent… tu as compris. » : l'enclume
	{l: 24, mot: "À", occ: 3, cam: CAM0, lieu: "aucun", insert: (c) => {const k = pop(c.dt), sh = c.dt > 0.5 ? Math.sin(c.dt * 50) * 7 * Math.exp(-(c.dt - 0.5) * 5) : 0;
		return (<Plein fond="#e8343a"><g transform={`translate(${sh} 0)`}><Enclume x={960} y={-300 + 690 * Math.min(1, k)} s={2.3} /></g>
			<g transform={`translate(960 940) scale(${pop(Math.max(0, c.dt - 0.35))})`}><Texte x={0} y={0} t="×100" s={210} c="#ffd23a" trait={22} /></g></Plein>);}},
	// 56 — 25 « Chaque hiver, Papy trouvait qu'il faisait frisquet. »
	{l: 25, cam: {pos: [700, 3.8, 15], vise: [700, 3.0, 0], fov: 30}, lieu: "salon", decor: decorSalon, acteurs: (c) => {const g = GRELOTTE(c);
		return [papy({pos: [700 + g.dx, 0, 0], tour: 0.3, peau: FROID, yeux: "triste", bouche: "triste", pose: {brasDevant: [-8, 118], brasFond: [8, -118], buste: g.buste}})];}},
	// 57 — « frisquet. » : gros plan, les dents qui claquent
	{l: 25, mot: "frisquet", cam: gros(700, -2, 5.0, -0.4), lieu: "salon", decor: decorSalon, acteurs: (c) => {const g = GRELOTTE(c, 0.03);
		return [papy({pos: [700 + g.dx, 0, -2], tour: 0.1, peau: FROID, yeux: "triste", bouche: "dents", pose: {brasDevant: [-8, 118], brasFond: [8, -118], buste: g.buste}})];}},
	// 58 — « Et chaque hiver, » : la molette monte
	{l: 25, mot: "Et", cam: camMol(30), lieu: "chambre", decor: (c) => dCh(sub(c, t(25, "Et"), t(25, "remettait"), 2, 4))},
	// 59 — « il remettait quelques crans. »
	{l: 25, mot: "remettait", cam: camMol(30), lieu: "chambre", decor: (c) => dCh(sub(c, t(25, "remettait"), t(26, "à", 1), 4, 6))},
	// 60 — 26 « À trois ans, ta chambre était à dix. »
	{l: 26, cam: CAM_CH, lieu: "chambre", decor: () => dCh(10), acteurs: () => [toi({pos: [297, 0, -1], s: 0.45, tour: 0.4, yeux: "ouvert", bouche: "sourire"})],
		insert: (c) => <Etiquette x={420} y={200} t="3 ANS" fond="#ff8fb1" dt={c.dt} l={460} />},
	// 61 — « … à dix. » : gros plan molette
	{l: 26, mot: "dix", cam: camMol(30), lieu: "chambre", decor: () => dCh(10)},
	// 62 — « Ton doudou pesait le poids d'un cartable. » : toi traîne le doudou
	{l: 26, mot: "Ton", cam: {pos: [299, 3.6, 13], vise: [299, 2.4, -2], fov: 34}, lieu: "chambre", decor: () => dCh(10),
		objets: (c) => <Doudou pos={[295 + c.dt * 0.4, 0, -1]} rot={0} />,
		acteurs: (c) => [toi({pos: [298.2 + c.dt * 0.4, 0, -1], s: 0.45, tour: 1, marche: 4, yeux: "triste", bouche: "ligne", pose: {buste: 20, brasDevant: [-58, -66], brasFond: [-40, -60]}})]},
	// 63 — 27 « À sept ans, elle était à trente. »
	{l: 27, cam: CAM_CH, lieu: "chambre", decor: () => dCh(30), acteurs: () => [toi({pos: [297, 0, -1], s: 0.6, tour: 0.4, yeux: "ouvert", bouche: "sourire"})],
		insert: (c) => <Etiquette x={420} y={200} t="7 ANS" fond="#2fb7a6" dt={c.dt} l={460} />},
	// 64 — « Tu faisais tes devoirs avec un crayon de deux kilos. »
	{l: 27, mot: "Tu", cam: {pos: [297, 3.8, 13], vise: [297, 2.6, -3], fov: 34}, lieu: "chambre", decor: () => dCh(30), objets: () => <>
		<Table pos={[295.5, 0, -4.2]} l={5} p={2.6} h={2.6} couleur="#c99b68" /><Crayon pos={[295.2, 2.95, -4.1]} long={3.6} r={0.3} rot={0.15} /></>,
		acteurs: () => [toi({pos: [298.6, 0, -1.2], s: 0.6, tour: 0.7, gauche: true, yeux: "blase", bouche: "ligne", pose: {buste: 12, brasDevant: [-140, -128]}})]},
	// 65 — « … un crayon de deux kilos. » : gros plan sur le crayon
	{l: 27, mot: "crayon", cam: {pos: [296, 3.9, 2], vise: [295.4, 2.8, -4.1], fov: 30, avance: 0.1}, lieu: "chambre", decor: () => dCh(30), objets: () => <>
		<Table pos={[295.5, 0, -4.2]} l={5} p={2.6} h={2.6} couleur="#c99b68" /><Crayon pos={[295.2, 2.95, -4.1]} long={3.6} r={0.3} rot={0.15} /></>},
	// 66 — 28 « À douze ans, soixante-dix. »
	{l: 28, cam: CAM_CH, lieu: "chambre", decor: () => dCh(70), acteurs: () => [toi({pos: [297, 0, -1], s: 0.85, tour: 0.4, yeux: "blase", bouche: "ligne"})],
		insert: (c) => <Etiquette x={420} y={200} t="12 ANS" fond="#7b61e8" dt={c.dt} l={500} />},
	// 67 — « Ton oreiller pesait plus lourd… » : toi soulève l'oreiller d'une main
	{l: 28, mot: "Ton", cam: {pos: [297.5, 4.6, 14], vise: [297.5, 3.8, -1], fov: 38}, lieu: "chambre", decor: () => dCh(70),
		objets: (c) => <Oreiller pos={[296.1, 4.9 + Math.sin(c.t * 4) * 0.05, -1]} rot={[0, 0.4, 0.2]} />,
		acteurs: () => [toi({pos: [297, 0, -1], s: 0.85, tour: 0.3, yeux: "colere", bouche: "dents", pose: {brasDevant: [-160, -170], brasFond: [6, 4], buste: -4}})]},
	// 68 — « … plus lourd que ton père. » : insert balance
	{l: 28, mot: "plus", cam: CAM0, lieu: "aucun", insert: (c) => {const a = 17 * pop(c.dt);
		return (<Plein fond="#2fb7a6"><g transform={`translate(960 330)`}><path d="M -40 520 L 0 0 L 40 520 Z" fill="#ffffff" stroke={ENCRE} strokeWidth={14} strokeLinejoin="round" />
			<g transform={`rotate(${-a})`}><line x1={-520} y1={0} x2={520} y2={0} stroke={ENCRE} strokeWidth={26} strokeLinecap="round" />
				<g transform={`translate(-520 0) rotate(${a})`}><line x1={0} y1={0} x2={-110} y2={190} stroke={ENCRE} strokeWidth={8} /><line x1={0} y1={0} x2={110} y2={190} stroke={ENCRE} strokeWidth={8} />
					<rect x={-120} y={190} width={240} height={22} rx={10} fill="#8c93b8" stroke={ENCRE} strokeWidth={8} /><rect x={-150} y={110} width={300} height={90} rx={44} fill="#fdfbf4" stroke={ENCRE} strokeWidth={10} /><rect x={-148} y={150} width={296} height={22} fill="#7fd0ff" /></g>
				<g transform={`translate(520 0) rotate(${a})`}><line x1={0} y1={0} x2={-110} y2={190} stroke={ENCRE} strokeWidth={8} /><line x1={0} y1={0} x2={110} y2={190} stroke={ENCRE} strokeWidth={8} />
					<rect x={-120} y={190} width={240} height={22} rx={10} fill="#8c93b8" stroke={ENCRE} strokeWidth={8} />
					<g transform="translate(0 190) scale(0.52)" stroke={ENCRE} strokeWidth={14} strokeLinejoin="round"><rect x={-80} y={-200} width={160} height={150} rx={30} fill={PAPA2.haut} /><rect x={-60} y={-60} width={120} height={60} fill={PAPA2.bas} />
						<circle cx={0} cy={-270} r={74} fill={PEAU} /><path d="M -70 -290 Q -50 -360 0 -340 Q 60 -360 72 -290 Q 0 -320 -70 -290 Z" fill={PAPA2.cheveux} /></g></g></g></g>
			<g transform={`translate(960 960) scale(${pop(Math.max(0, c.dt - 0.3))})`}><Texte x={0} y={0} t="OREILLER > PAPA" s={120} c="#ffffff" /></g></Plein>);}},
	// 69 — 29 « Et le jour de tes quinze ans, »
	{l: 29, cam: CAM_CH, lieu: "chambre", decor: () => dCh(70), acteurs: () => [toi({pos: [297, 0, -1], tour: 0.4, yeux: "content", bouche: "sourire"})],
		insert: (c) => <Etiquette x={420} y={200} t="15 ANS" fond="#ff8a1f" dt={c.dt} l={500} />},
	// 70 — « Papy a soufflé dans ses mains, »
	{l: 29, mot: "Papy", cam: gros(700, -2, 5.0, -0.4), lieu: "salon", decor: decorSalon, acteurs: (c) => [papy({pos: [700, 0, -2], tour: 0, peau: FROID, yeux: "ouvert", bouche: "o", pose: {brasDevant: [96, 150], brasFond: [-96, -150], tete: -3}})],
		insert: (c) => {const cam = gros(700, -2, 5.0, -0.4), p = projC(cam, c, [700, 3.4, -2]);
			return <Svg>{[0, 1, 2].map((i) => {const a = (c.t * 1.4 + i / 3) % 1; return <circle key={i} cx={p.x + a * 60 - 10} cy={p.y - a * 50 + 20} r={14 + a * 26} fill="#ffffff" opacity={0.85 * (1 - a)} />;})}</Svg>;}},
	// 71 — « et il a tourné la molette à fond. » : 70 → 100
	{l: 29, mot: "et", occ: 2, cam: {pos: [297.8, 4.3, 3], vise: [297.6, 4.2, -8.85], fov: 32, avance: 0.04}, lieu: "chambre", decor: (c) => dCh(sub(c, t(29, "tourné"), t(29, "fond"), 70, 100)), objets: () => <Tabouret pos={[296.3, 0, -7.6]} />,
		acteurs: (c) => [papyMol({yeux: "colere", bouche: "dents", pose: {brasDevant: [116, 112 + Math.sin(c.t * 30) * 2]}})]},
	// 72 — 30 « Cent. » : très gros plan + « 100 » qui tape
	{l: 30, cam: camMol(20), lieu: "chambre", decor: () => dCh(100), dx: (c) => Math.sin(c.dt * 60) * 0.12 * Math.exp(-c.dt * 5),
		insert: (c) => <Svg><g transform={`translate(960 560) scale(${0.4 + 0.8 * pop(c.dt)}) rotate(${-6})`}><Texte x={0} y={0} t="100" s={620} c="#ffd23a" trait={34} /></g></Svg>},
	// 73 — 31 « Toi, tu n'as jamais rien remarqué. »
	{l: 31, cam: CAM_CH, lieu: "chambre", decor: () => dCh(100), acteurs: () => [toi({pos: [297, 0, 0.5], tour: 0.4, yeux: "blase", bouche: "ligne"})]},
	// 74 — « rien remarqué. » : gros plan, blasé
	{l: 31, mot: "rien", cam: gros(297.5, 0.5, 4.9, -0.5), lieu: "chambre", decor: () => dCh(100), acteurs: () => [toi({pos: [297.5, 0, 0.5], tour: 0.3, yeux: "blase", bouche: "ligne"})]},
	// 75 — « Quand tu grandis là-dedans, »
	{l: 31, mot: "Quand", cam: {pos: [305, 5, 16], vise: [298, 4.2, -3], fov: 38}, lieu: "chambre", decor: () => dCh(100), acteurs: (c) => [toi({pos: [299, 0, 1], tour: 0.6, yeux: "blase", bouche: "ligne", pose: {brasDevant: [-14, 14], brasFond: [14, -10], tete: Math.sin(c.t * 1.5) * 3}})]},
	// 76 — « … c'est juste ta chambre. »
	{l: 31, mot: "c'est", cam: gros(298.5, 1, 4.9, 0.5), lieu: "chambre", decor: () => dCh(100), acteurs: () => [toi({pos: [298.5, 0, 1], tour: 0.2, gauche: true, yeux: "blase", bouche: "malin"})]},
	// 77 — 32 « Les autres, si. » : la porte vue du couloir
	{l: 32, cam: {pos: [900, 3.6, 10], vise: [900, 3.4, -19], fov: 26, avance: 0.14}, lieu: "couloir", decor: () => decorCouloirLong(true)},
	// 78 — 33 « Ta mère n'y est plus entrée depuis tes quatre ans. »
	{l: 33, cam: {pos: [1100, 4.6, 14], vise: [1100, 3.6, -3], fov: 38}, lieu: "couloir", decor: decorCouloirCote, acteurs: (c) => [maman({pos: [1092, 0, -2.4], tour: 0.8, yeux: "triste", bouche: "ligne", pose: {brasDevant: [10, 112], brasFond: [-10, -112], buste: Math.sin(c.t * 3) * 1.5}})]},
	// 79 — « depuis tes quatre ans. »
	{l: 33, mot: "depuis", cam: gros(1093, -2.4, 4.9, -0.4), lieu: "couloir", decor: decorCouloirCote, acteurs: () => [maman({pos: [1093, 0, -2.4], tour: 0.3, yeux: "triste", bouche: "ligne"})],
		insert: (c) => <Etiquette x={1450} y={880} t="4 ANS" fond="#4aa3ff" dt={c.dt} l={460} />},
	// 80 — « Elle passe l'aspirateur depuis le couloir, » : le manche file vers la porte
	{l: 33, mot: "Elle", cam: {pos: [1100, 4, 14], vise: [1100, 3, -3], fov: 40}, lieu: "couloir", decor: decorCouloirCote,
		objets: () => <><Barre a={[1093.6, 3.0, -2.4]} b={[1108.2, 0.5, -4.4]} r={0.11} c="#8c93b8" /><mesh geometry={rbox(1.6, 0.3, 1.0, 0.1)} material={mat("#e8343a", 0.5)} position={[1108.9, 0.25, -4.4]} castShadow /></>,
		acteurs: (c) => [maman({pos: [1092, 0, -2.4], tour: 1, yeux: "ouvert", bouche: "ligne", pose: {brasDevant: [92, 90], brasFond: [96, 94], buste: Math.sin(c.t * 4) * 1.5}})]},
	// 81 — « … avec un manche de six mètres. »
	{l: 33, mot: "avec", cam: {pos: [1100, 5, 14], vise: [1100, 3.4, -3], fov: 48}, lieu: "couloir", decor: decorCouloirCote,
		objets: () => <><Barre a={[1093.6, 3.0, -2.4]} b={[1108.2, 0.5, -4.4]} r={0.11} c="#8c93b8" /><mesh geometry={rbox(1.6, 0.3, 1.0, 0.1)} material={mat("#e8343a", 0.5)} position={[1108.9, 0.25, -4.4]} castShadow /></>,
		acteurs: () => [maman({pos: [1092, 0, -2.4], tour: 1, yeux: "ouvert", bouche: "ligne", pose: {brasDevant: [92, 90], brasFond: [96, 94]}})],
		insert: (c) => <Etiquette x={1000} y={190} t="6 MÈTRES" fond="#8c93b8" dt={c.dt} l={560} />},
	// 82 — 34 « Ton père a voulu te border, une fois. » : Papa entre
	{l: 34, cam: CAM_DORT, lieu: "chambre", decor: () => dCh(100), acteurs: (c) => {const b = c.t > t(34, "une"), x = 291 + Math.min(c.dt, 1.4) * 3.9;
		return [papa({pos: [b ? 301.6 : x, 0, -0.5], tour: 1, marche: b ? undefined : 9, yeux: "content", bouche: "sourire", pose: b ? {buste: 18 + 14 * pop(c.t - t(34, "une")), brasDevant: [60, 90]} : undefined})];},
		insert: (c) => <Svg><ToiDort p={projC(CAM_DORT, c, [306, 2.95, -7.3])} t={c.t} /></Svg>},
	// 83 — « Il est resté collé à la moquette jusqu'au matin. » : à plat ventre
	{l: 34, mot: "Il", cam: CAM_PLAT, lieu: "chambre", decor: () => dCh(100), insert: (c) => <Svg><PapaPlat p={projC(CAM_PLAT, c, [299, 0.1, 1])} t={c.t} /></Svg>},
	// 84 — « jusqu'au matin. » : gros plan, nez dans la moquette
	{l: 34, mot: "jusqu'au", cam: {pos: [300, 1.7, 6.5], vise: [300.6, 0.7, 1], fov: 30, avance: 0.1}, lieu: "chambre", decor: () => dCh(100), insert: (c) => <Svg><PapaPlat p={projC({pos: [300, 1.7, 6.5], vise: [300.6, 0.7, 1], fov: 30, avance: 0.1}, c, [299.6, 0.1, 1])} t={c.t} /></Svg>},
	// 85 — 35 « Le chat est entré un jour. »
	{l: 35, cam: CAM_CH, lieu: "chambre", decor: () => dCh(100), insert: (c) => {const p = projC(CAM_CH, c, [289.5 + Math.min(c.dt, 1.9) * 3.8, Math.abs(Math.sin(c.t * 9)) * 0.1, -1.5]);
		return <Svg><Chat u={p.u} x={p.x} y={p.y} /></Svg>;}},
	// 86 — « Il est ressorti » : le chat sort, déjà aplati
	{l: 35, mot: "Il", cam: CAM_VELO, lieu: "couloir", decor: decorCouloirCote, insert: (c) => {const k = lisse(c.dt / 0.4), p = projC(CAM_VELO, c, [1108.2 - lisse(c.dt / 1.2) * 4.5, 0, -2.5]);
		return <Svg><Chat u={p.u} x={p.x} y={p.y} sx={1 + 0.5 * k} sy={1 - 0.78 * k} /></Svg>;}},
	// 87 — « Il a mis trois jours à regonfler. »
	{l: 35, mot: "Il", occ: 2, cam: CAM_VELO, lieu: "couloir", decor: decorCouloirCote, insert: (c) => {const p = projC(CAM_VELO, c, [1103.5, 0, -2.5]), e = lisse(c.k * 1.15);
		return <><Svg><Chat u={p.u} x={p.x} y={p.y} sx={1.5 - 0.5 * e} sy={0.22 + 0.78 * e + Math.sin(c.t * 8) * 0.03 * (1 - e)} /></Svg><Etiquette x={1450} y={200} t="3 JOURS" fond="#ff9a3c" dt={c.dt} l={520} /></>;}},
	// 88 — 36 « Et le plancher a été refait… » : le plancher rafistolé
	{l: 36, cam: {pos: [300, 3.4, 15], vise: [299, 0.8, 0], fov: 40}, lieu: "chambre", decor: () => dCh(100, true)},
	// 89 — « quatorze fois. » : compteur
	{l: 36, mot: "quatorze", cam: CAM0, lieu: "aucun", insert: (c) => {const n = Math.min(14, 1 + Math.floor(c.dt / 0.065)), fin = n === 14, sh = fin ? Math.sin(c.dt * 70) * 6 * Math.exp(-Math.max(0, c.dt - 0.9) * 6) : 0;
		return (<Plein fond="#231a3d"><g transform={`translate(${960 + sh} 300)`}><Texte x={0} y={0} t="PLANCHER N°" s={170} c="#ffffff" /></g>
			<g transform={`translate(${960 + sh} 800) scale(${fin ? 1 + 0.15 * Math.max(0, 1 - (c.dt - 0.9) * 5) : 1})`}><Texte x={0} y={0} t={String(n)} s={520} c={fin ? "#ffd23a" : "#4dff88"} trait={26} /></g></Plein>);}},
	// 90 — « Parce que quand tu poses ton cartable, » : il le lâche, il traverse le sol
	{l: 36, mot: "Parce", cam: {pos: [296.5, 4.4, 14], vise: [296.5, 3.0, 1], fov: 36}, lieu: "chambre", decor: () => dCh(100), objets: (c) => {const d = c.t - (t(36, "poses") + 0.15), y = d < 0 ? 0.9 : 0.9 - 9 * d * d, h = lisse((d - 0.3) * 5);
		return <><Cartable pos={[296.4, y, 2.6]} rot={[0, 0.3, 0.2 * Math.max(0, d)]} />
			<mesh position={[296.4, 0.07, 2.6]} rotation={[-Math.PI / 2, 0, 0]} scale={h}><circleGeometry args={[1.5, 9]} /><meshBasicMaterial color="#14101e" /></mesh></>;},
		acteurs: (c) => {const d = c.t - (t(36, "poses") + 0.15);
			return [toi({pos: [294.8, 0, 2.4], tour: 0.4, yeux: d > 0.35 ? "surpris" : "blase", bouche: d > 0.35 ? "o" : "ligne", pose: {brasDevant: [-6, 16], brasFond: [14, -28 + lisse(d * 3) * 30]}})];}},
	// 91 — « il descend dire bonjour à la cave. » : le cartable arrive dans la cave
	{l: 36, mot: "il", cam: CAM_CAVE, lieu: "cave", decor: decorCave, objets: (c) => {const d = Math.max(0, c.dt - 0.1), y = Math.max(0, 14 - 20 * d * d), r = d < 0.84 ? 0 : Math.abs(Math.sin((d - 0.84) * 9)) * 0.9 * Math.exp(-(d - 0.84) * 3);
		return <><Cartable pos={[1300, y + r, 2]} rot={[0.4 * (1 - Math.min(1, d)), 0.3, 0.2]} />
			{[0, 1, 2].map((i) => <mesh key={i} geometry={rbox(1.0, 0.1, 0.34, 0.03)} material={mat("#c99b68", 0.8)} position={[1298 + i * 1.7, Math.max(0.1, 13 - 16 * d * d + i), 1.5 - i]} rotation={[d * 3 + i, d * 2, 0.5]} />)}</>;},
		insert: (c) => {const p = projC(CAM_CAVE, c, [1300, 3.4, 2]), s = pop(Math.max(0, c.dt - 1.0));
			return <Svg><g transform={`translate(${p.x + 130} ${p.y - 60}) scale(${s})`}><path d="M -150 -80 H 150 Q 190 -80 190 -40 V 40 Q 190 80 150 80 H -20 L -90 150 L -80 80 H -150 Q -190 80 -190 40 V -40 Q -190 -80 -150 -80 Z" fill="#ffffff" stroke={ENCRE} strokeWidth={10} strokeLinejoin="round" /><Texte x={0} y={34} t="Bonjour !" s={90} c="#2f6fb8" trait={0} /></g></Svg>;}},
];
