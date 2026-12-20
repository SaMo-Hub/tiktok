// ÉTALON VIDÉO — reproduction interne, plan par plan, des 30 premières secondes de la vidéo « vitesse » de TOI
// (references/toi/toi-vitesse-1080.mp4, coupes relevées par détection de scène), avec leur bande-son, pour comparer
// notre rendu au leur à l'identique. JAMAIS PUBLIÉ. Les plans portent le numéro de la planche references/toi/plans/.
import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles, Perso, Tenue, mat, usePret} from "./moteur/Perso";
import {toile} from "./moteur/Textures";
import {ArbreE, ETALON_HEROS, ETALON_RIVAL, Lumieres, MaisonE} from "./Etalon";
import {Camera, Effets} from "./Fiche";

type V3 = [number, number, number];
export const DUREE_ETALON = 30;
const COUPES = [0, 2.28, 3.36, 4.8, 6.48, 7.56, 10.76, 11.52, 14.08, 14.92, 16.56, 18.16, 19.36, 20.72, 21.96, 23.28, 26.4, 27.28, 28.4, 29.72];
const planA = (t: number) => {
	let n = 0;
	while (n + 1 < COUPES.length && COUPES[n + 1] <= t) n++;
	const fin = COUPES[n + 1] ?? DUREE_ETALON;
	return {n, dt: t - COUPES[n], k: Math.min(1, (t - COUPES[n]) / (fin - COUPES[n]))};
};
const ENCRE = "#2a1487";
const PROF: Tenue = {tete: "#ffffff", haut: "#1f9d4d", hautType: "chemise", bas: "#1f9d4d", chaussures: "#f1f1f6", cheveux: "#8d8f99", coiffure: "chauve", bonnet: ["#9a9ca6", "#ffffff"], carrure: 1.08};
const COIFS = ["carre", "brosse", "couettes", "chignon", "meche", "boucles", "carre", "meche", "brosse"] as const;
const TEINTES = ["#2a2430", "#5a3a26", "#7a4a2a", "#8a5a36", "#3a2a1e", "#b5651d", "#1f1b24", "#6b4a32", "#c8a04a"];
const ELEVE = (i: number): Tenue => ({tete: "#ffffff", haut: i % 3 === 2 ? "#7a5a9a" : "#8f9199", hautType: "tee", bas: "#3a3d48", basType: "short", chaussures: "#f1f1f6",
	cheveux: TEINTES[i % 9], coiffure: COIFS[i % 9], taille: 0.86 + (i % 4) * 0.04});
// couloirs : la ligne droite suit z, les coureurs regardent vers +z
const COULOIRS = [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5];
const XR = -1.1, XH = 1.1; // rival, héros
const CX = -27, DEMI = 30, RI = 20.4, RE = 33.6;

// ---------------------------------------------------------------- stade
const anneau = (ri: number, re: number) => {
	const f = new THREE.Shape();
	f.moveTo(re, -DEMI); f.lineTo(re, DEMI); f.absarc(0, DEMI, re, 0, Math.PI, false); f.lineTo(-re, -DEMI); f.absarc(0, -DEMI, re, Math.PI, Math.PI * 2, false);
	const t = new THREE.Path();
	t.moveTo(ri, -DEMI); t.lineTo(ri, DEMI); t.absarc(0, DEMI, ri, 0, Math.PI, false); t.lineTo(-ri, -DEMI); t.absarc(0, -DEMI, ri, Math.PI, Math.PI * 2, false);
	f.holes.push(t);
	return new THREE.ShapeGeometry(f, 48);
};
const PISTE = anneau(RI, RE);
const LIGNES = Array.from({length: 7}, (_, i) => anneau(RI + i * 2.2 - 0.09, RI + i * 2.2 + 0.09));
const damier = () => toile("damier", 528, 64, (g) => {
	for (let x = 0; x < 24; x++) for (let y = 0; y < 3; y++) {g.fillStyle = (x + y) % 2 ? "#ffffff" : "#17151d"; g.fillRect(x * 22, y * 21.4, 22, 21.4);}
});
const numeros = () => toile("numeros", 528, 120, (g) => {
	g.fillStyle = "#ffffff"; g.font = "900 96px Outfit, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
	for (let i = 0; i < 6; i++) g.fillText(String(i + 1), 44 + i * 88, 64);
});
const rubanT = () => toile("ruban", 256, 16, (g) => {
	g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 16); g.fillStyle = "#e3262d";
	for (let i = 0; i < 8; i++) {g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 16, 0); g.lineTo(i * 32 + 8, 16); g.lineTo(i * 32 - 8, 16); g.fill();}
}, [10, 1]);
const Ruban: React.FC<{a: V3; b: V3}> = ({a, b}) => {
	const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = A.clone().add(B).multiplyScalar(0.5), d = B.clone().sub(A);
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.clone().normalize());
	return <mesh position={m} quaternion={q}><boxGeometry args={[d.length(), 0.34, 0.03]} /><meshBasicMaterial map={rubanT()} /></mesh>;
};
const College: React.FC<{pos: V3}> = ({pos}) => (<group position={pos}>
	<mesh position={[0, 6, 0]} material={mat("#f2f0ea", 0.9)} castShadow><boxGeometry args={[64, 12, 12]} /></mesh>
	{[0, 1, 2].map((e) => Array.from({length: 15}, (_, i) => <mesh key={`${e}${i}`} position={[-28 + i * 4, 2.4 + e * 3.6, 6.03]} material={mat("#4f8fd8", 0.5)}><planeGeometry args={[3.2, 2]} /></mesh>))}
	<mesh position={[18, 7.5, 7]} material={mat("#2f6fd0", 0.7)} castShadow><boxGeometry args={[9, 15, 3]} /></mesh>
</group>);
export const Stade: React.FC = () => (<>
	<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat("#43ac34", 1)}><planeGeometry args={[1400, 1400]} /></mesh>
	{/* bandes de tonte du terrain central */}
	{Array.from({length: 9}, (_, i) => <mesh key={i} position={[CX, 0.02, -24 + i * 6]} rotation={[-Math.PI / 2, 0, 0]} material={mat(i % 2 ? "#4ab83a" : "#3fa431", 1)} receiveShadow><planeGeometry args={[RI * 2 - 4, 6]} /></mesh>)}
	<group position={[CX, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
		<mesh geometry={PISTE} material={mat("#e2472b", 1)} receiveShadow />
		{LIGNES.map((g, i) => <mesh key={i} geometry={g} position={[0, 0, 0.012]} material={mat("#ffffff", 1)} />)}
	</group>
	{/* trottoir clair au bord extérieur, ligne d'arrivée en damier, numéros des couloirs */}
	<mesh position={[9.4, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat("#f6f0d6", 1)}><planeGeometry args={[5, 80]} /></mesh>
	<mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[13.2, 1.5]} /><meshBasicMaterial map={damier()} /></mesh>
	<mesh position={[0, 0.07, 3.4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[13.2, 3]} /><meshBasicMaterial map={numeros()} transparent /></mesh>
	{/* collines, bâtiments, arbres, barrière */}
	{[[-120, -300, 130, "#63c266"], [60, -330, 160, "#55b55c"], [230, -280, 120, "#6bc86b"], [330, 40, 150, "#58b860"], [-330, 60, 150, "#5cbb60"]].map(([x, z, r, c], i) =>
		<mesh key={i} position={[x as number, -(r as number) * 0.66, z as number]} scale={[1.7, 1, 1]} material={mat(c as string, 1)}><sphereGeometry args={[r as number, 40, 20]} /></mesh>)}
	<College pos={[26, 0, -112]} />
	<group position={[-70, 0, -98]}>
		<mesh position={[0, 6, 0]} material={mat("#eedcae", 0.95)} castShadow><boxGeometry args={[46, 12, 18]} /></mesh>
		<mesh position={[0, 12, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.5, 1, 1]} material={mat("#dfe8f4", 0.8)}><cylinderGeometry args={[9.2, 9.2, 46.6, 28, 1, false, 0, Math.PI]} /></mesh>
		<mesh position={[0, 0.9, 9.05]} material={mat("#e8782e", 0.8)}><planeGeometry args={[46, 1.8]} /></mesh>
	</group>
	{[[40, -20], [52, 6], [40, 30], [58, -48], [-96, 40], [-96, -30], [20, -150], [-30, -150]].map(([x, z], i) => <MaisonE key={i} pos={[x, 0, z]} l={14} h={8.5} p={10} mur={i % 2 ? "#efe7d2" : "#a4a2a8"} rot={x > 0 ? -Math.PI / 2 : Math.PI / 2} />)}
	{[[18, -22], [22, 6], [20, 26], [26, -52], [-12, -84], [8, -88], [-40, -84], [-66, -30], [-66, 20], [30, 60], [-20, 78], [44, -84]].map(([x, z], i) => <ArbreE key={i} pos={[x, 0, z]} s={1.3 + (i % 3) * 0.2} />)}
	{Array.from({length: 9}, (_, i) => <mesh key={i} position={[14.5, 1.25, -40 + i * 10]} material={mat("#b3b6be", 0.7)} castShadow><boxGeometry args={[0.34, 2.5, 0.34]} /></mesh>)}
	{[2.25, 1.2].map((y) => <mesh key={y} position={[14.5, y, 0]} material={mat("#b3b6be", 0.7)}><boxGeometry args={[0.2, 0.3, 84]} /></mesh>)}
	{/* poteau du drapeau à damier */}
	<group position={[-8.2, 0, 0]}>
		<mesh position={[0, 3.4, 0]} material={mat("#eceef4", 0.6)} castShadow><cylinderGeometry args={[0.12, 0.12, 6.8, 10]} /></mesh>
		<mesh position={[0, 0.12, 0]} material={mat("#c9ccd6", 0.6)}><cylinderGeometry args={[0.5, 0.5, 0.24, 16]} /></mesh>
		<mesh position={[0.8, 6.1, 0]}><planeGeometry args={[1.6, 1.3]} /><meshBasicMaterial map={damier()} side={THREE.DoubleSide} /></mesh>
	</group>
</>);

// ---------------------------------------------------------------- poses
const ACCROUPI: Angles = {buste: [58, 0], brasD: [78, 6, 0], brasG: [78, 6, 0], jambeD: [-70, 110], jambeG: [-10, 70], cou: [-40, 0, 0]};
const course = (t: number, v = 14): Angles => ({buste: [14, 0], brasD: [Math.sin(t * v) * 55, 6, 80], brasG: [-Math.sin(t * v) * 55, 6, 80],
	jambeD: [-Math.sin(t * v) * 45, 40 + Math.sin(t * v) * 30], jambeG: [Math.sin(t * v) * 45, 40 - Math.sin(t * v) * 30]});
const HANCHES: Angles = {brasD: [-24, 30, 100], brasG: [-24, 30, 100]};
/** Position sur le couloir 3 du tour de piste (u de 0 à 1, départ sur la ligne, vers +z). */
const tour = (u: number): [number, number, number] => {
	const r = RI + 6.6, L = 4 * DEMI + 2 * Math.PI * r;
	let d = ((u % 1) + 1) % 1 * L;
	if (d < DEMI) return [CX + r, d, 0];
	d -= DEMI;
	if (d < Math.PI * r) {const a = d / r; return [CX + Math.cos(a) * r, DEMI + Math.sin(a) * r, a];}
	d -= Math.PI * r;
	if (d < 2 * DEMI) return [CX - r, DEMI - d, Math.PI];
	d -= 2 * DEMI;
	if (d < Math.PI * r) {const a = Math.PI + d / r; return [CX + Math.cos(a) * r, -DEMI + Math.sin(a) * r, a];}
	d -= Math.PI * r;
	return [CX + r, -DEMI + d, 0];
};

// ---------------------------------------------------------------- inserts 2D
const police = {fontFamily: "Outfit, sans-serif", fontWeight: 900} as const;
const Bokeh: React.FC<{fond: [string, string]; children: React.ReactNode}> = ({fond, children}) => (
	<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
		<defs><linearGradient id="fb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={fond[0]} /><stop offset="1" stopColor={fond[1]} /></linearGradient></defs>
		<rect width={1920} height={1080} fill="url(#fb)" />
		{[[120, 80, 150], [760, 120, 110], [1480, 160, 120], [240, 620, 90], [1320, 860, 100]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.13} />)}
		{children}
	</svg>
);
const Chrono: React.FC<{x: number; y: number; s: number; children: React.ReactNode}> = ({x, y, s, children}) => (<g transform={`translate(${x} ${y}) scale(${s})`}>
	<rect x={-60} y={-470} width={120} height={120} rx={22} fill="#ffd23a" stroke={ENCRE} strokeWidth={10} />
	<rect x={230} y={-420} width={120} height={120} rx={22} fill="#ffd23a" stroke={ENCRE} strokeWidth={10} transform="rotate(38 290 -360)" />
	<circle r={380} fill="#2c3350" stroke={ENCRE} strokeWidth={12} /><circle r={322} fill="#fcc21f" />
	{children}
</g>);
const Inserts: React.FC<{n: number; dt: number}> = ({n, dt}) => {
	if (n === 2) return (<Bokeh fond={["#e8906a", "#c4583a"]}>
		<g stroke={ENCRE} strokeWidth={10} strokeLinejoin="round">
			<rect x={-40} y={250} width={520} height={610} rx={80} fill="#1f5fe8" /><rect x={-40} y={250} width={520} height={90} fill="#3f8bff" stroke="none" />
			<rect x={420} y={300} width={130} height={520} rx={40} fill="#1f5fe8" />
			<rect x={540} y={380} width={980} height={350} rx={150} fill="#eeecf9" />
			{[0, 1, 2, 3].map((i) => <rect key={i} x={1340 + (i === 0 || i === 3 ? -40 : 30)} y={372 + i * 92} width={330} height={92} rx={46} fill="#eeecf9" />)}
			<rect x={1180} y={730} width={300} height={100} rx={50} fill="#eeecf9" transform="rotate(34 1180 780)" />
			<rect x={660} y={300} width={520} height={520} rx={110} fill="#f08a1a" /><rect x={704} y={344} width={432} height={432} rx={78} fill="#211a52" />
		</g>
		<g transform="translate(920 420)"><rect x={-26} y={-6} width={52} height={44} rx={8} fill="#ffcc33" /><path d="M -15 -6 v -16 a 15 15 0 0 1 30 0 v 16" fill="none" stroke="#ffcc33" strokeWidth={9} /></g>
		<text x={920} y={610} textAnchor="middle" fontSize={170} fill="#fff6d8" {...police}>500</text>
		<text x={920} y={716} textAnchor="middle" fontSize={78} fill="#ffcc33" {...police}>km/h</text>
	</Bokeh>);
	if (n === 9) {const v = Math.min(52, Math.round(dt * 46)); return (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
		<Chrono x={500} y={600} s={0.92}><rect x={-270} y={-120} width={540} height={250} rx={40} fill="#dcebd2" stroke={ENCRE} strokeWidth={10} />
			<text y={62} textAnchor="middle" fontSize={210} fill="#1c2a22" {...police}>{v} s</text></Chrono>
	</svg>);}
	if (n === 16) return (<Bokeh fond={["#e8906a", "#c4583a"]}>
		<Chrono x={960} y={610} s={1.06}><rect x={-296} y={-190} width={592} height={380} rx={44} fill="#dcebd2" stroke={ENCRE} strokeWidth={10} /><line x1={-296} y1={0} x2={296} y2={0} stroke="#8fb08a" strokeWidth={6} />
			<text x={-250} y={-54} fontSize={120} fill="#b8301f" {...police}>1</text><text x={-178} y={-100} fontSize={52} fill="#b8301f" {...police}>er</text>
			<text x={270} y={-44} textAnchor="end" fontSize={150} fill="#1c2a22" {...police}>2,9 s</text>
			<text x={-250} y={136} fontSize={104} fill="#1c2a22" {...police}>2</text><text x={-186} y={92} fontSize={48} fill="#1c2a22" {...police}>e</text>
			<text x={270} y={146} textAnchor="end" fontSize={150} fill="#1c2a22" {...police}>52 s</text></Chrono>
	</Bokeh>);
	return null;
};

// ---------------------------------------------------------------- la scène
type Cam = {pos: V3; vise: V3; fov: number; net?: number};
const CAMS: Record<number, Cam> = {
	0: {pos: [0.4, 1.4, 17], vise: [0, 2.9, 0], fov: 40}, 1: {pos: [0.6, 1.9, 10.5], vise: [0, 3.1, 0], fov: 36},
	3: {pos: [-6.5, 3.4, 15], vise: [1.5, 1.4, -1], fov: 38}, 4: {pos: [-7.5, 1.1, 9.5], vise: [-0.5, 1.6, -0.5], fov: 38},
	5: {pos: [CX + 112, 96, 0], vise: [CX + 4, 0, 0], fov: 34}, 6: {pos: [3.4, 3.4, -8.5], vise: [1.4, 2.6, 6], fov: 40},
	7: {pos: [-9.5, 3.0, 12], vise: [-10.5, 2.6, 0], fov: 34}, 8: {pos: [0, 3.2, 20], vise: [0, 1.6, 0], fov: 42},
	9: {pos: [6.4, 3.1, 10.5], vise: [5.6, 2.9, 0], fov: 34}, 10: {pos: [-15, 3.0, 5.5], vise: [-1, 2.6, -1], fov: 38},
	11: {pos: [XR, 2.8, 10], vise: [XR, 3.3, 0], fov: 36}, 12: {pos: [-8.4, 5.6, 4.0], vise: [4.5, 3.0, 0.1], fov: 30, net: 16},
	13: {pos: [6.8, 3.0, 1.6], vise: [XR, 2.6, 1], fov: 32}, 14: {pos: [2.6, 3.7, 1.4], vise: [8.2, 3.55, 0.5], fov: 30, net: 5.7},
	15: {pos: [-3.0, 3.0, 3.0], vise: [-10.5, 2.6, 0], fov: 34}, 17: {pos: [4.2, 3.9, 1.6], vise: [XR, 3.75, 1], fov: 30, net: 5.4},
	18: {pos: [-2.6, 3.0, 4.2], vise: [-9.6, 2.5, 0], fov: 38}, 19: {pos: [5.4, 3.2, 1.6], vise: [XR, 2.9, 1], fov: 30, net: 6.6},
};
const Scene: React.FC<{t: number}> = ({t}) => {
	usePret();
	const {n, dt, k} = planA(t);
	const c = CAMS[n] ?? CAMS[n - 1] ?? CAMS[0];
	const pos = c.pos.map((v, i) => v + (c.vise[i] - v) * 0.05 * k) as V3;
	const depart = n <= 1, prets = n === 3 || n === 4, tourP = n === 5, apres = n >= 6;
	const posture: Angles = prets ? ACCROUPI : {};
	const yBas = prets ? -0.55 : 0;
	const u = tourP ? THREE.MathUtils.smootherstep(dt, 0.15, 3.0) : 0;
	const [hx, hz, ha] = tour(u);
	// le rival : il court vers la ligne (plan 10), lève les bras (11), puis reste planté face au héros
	const zr = n === 10 ? -9 + k * 9 : 0.9;
	return (<>
		<Lumieres cible={tourP ? [CX, 0, 0] : [0, 0, 0]} />
		<Camera pos={pos} vise={c.vise} fov={c.fov} />
		<Stade />
		{/* ---- les élèves : en ligne au départ, accroupis, puis loin devant (plan 6) */}
		{(depart || prets) && [0, 1, 4, 5].map((i) => <Perso key={i} nom={`e${i}`} {...ELEVE(i)} pos={[COULOIRS[i], yBas, 0]} lacet={0} t={t} yeux="blase" bouche="ligne" a={prets ? posture : {brasD: [0, 8, 10], brasG: [0, 8, 10]}} ampl={0.4} />)}
		{depart && [0, 1, 2, 3, 4].map((i) => <Perso key={`b${i}`} nom={`b${i}`} {...ELEVE(i + 5)} pos={[-4.4 + i * 2.2, 0, -2.6]} lacet={0} t={t} yeux="blase" bouche="ligne" a={{brasD: [0, 8, 10], brasG: [0, 8, 10]}} ampl={0.4} />)}
		{n === 6 && [0, 1, 2, 4, 5].map((i) => <Perso key={i} nom={`e${i}`} {...(i === 2 ? ETALON_RIVAL : ELEVE(i))} pos={[COULOIRS[i], 0, 9 + (i % 3) * 2.4 + dt * 5]} lacet={0} t={t} a={course(t + i)} ampl={0.2} />)}
		{/* ---- le rival */}
		{(depart || prets) && <Perso nom="rival" {...ETALON_RIVAL} pos={[XR, yBas, 0.2]} lacet={0} t={t} yeux="malin" bouche="malin" a={prets ? posture : HANCHES} ampl={0.3} />}
		{n >= 10 && <Perso nom="rival" {...ETALON_RIVAL} pos={[XR, 0, zr]} lacet={n <= 11 ? 0 : 84} t={t}
			yeux={n === 11 ? "rire" : n === 17 ? "surpris" : n === 19 ? "determine" : "malin"} bouche={n === 11 ? "rire" : n === 17 ? "o" : n === 19 ? "triste" : "malin"} regard={n === 19 ? "bas" : "centre"}
			a={n === 10 ? course(t) : n === 11 ? {brasD: [172, 18, 10], brasG: [172, 18, 10]} : n === 19 ? {brasD: [8, -12, 78], brasG: [8, -12, 78], poings: true, cou: [8, 0, 0]} : HANCHES} ampl={0.3} />}
		{/* ---- le héros */}
		{depart && <Perso nom="heros" {...ETALON_HEROS} pos={[XH, 0, 0.2]} lacet={-4} t={t} yeux="blase" bouche="malin" a={{brasG: [46, -22, 96], brasD: [0, 4, 6], cou: [8, 10, 0]}} ampl={0.3} />}
		{prets && <Perso nom="heros" {...ETALON_HEROS} pos={[XH, yBas, 0.2]} lacet={0} t={t} yeux="blase" bouche="malin" a={posture} ampl={0.3} />}
		{tourP && (<>
			<Perso nom="heros" {...ETALON_HEROS} pos={[hx, 0, hz]} lacet={(-ha * 180) / Math.PI} t={t} a={course(t, 30)} ampl={0.1} taille={1.6} />
			{Array.from({length: 46}, (_, i) => {const [x, z] = tour(Math.max(0, u - 0.004 - i * 0.006)); return u - i * 0.006 > 0.004 ? <mesh key={i} position={[x, 0.3, z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.7 - i * 0.02, 12]} /><meshBasicMaterial color="#2f8bff" transparent opacity={0.9 - i * 0.018} /></mesh> : null;})}
		</>)}
		{n === 6 && <Perso nom="heros" {...ETALON_HEROS} pos={[XH, 0, 1.2]} lacet={0} t={t} a={{brasD: [0, 4, 6], brasG: [0, 6, 8]}} ampl={0.3} />}
		{n === 8 && (<>
			<Perso nom="heros" {...ETALON_HEROS} pos={[8.2 - (1 - k) * 4, 0, 0.5 - (1 - k) * 10]} lacet={-20} t={t} a={course(t, 26)} ampl={0.1} />
			{Array.from({length: 14}, (_, i) => <mesh key={i} position={[8.2 - (1 - k) * 4 - i * 0.14, 2.4, -1.2 - (1 - k) * 10 - i * 1.1]}><planeGeometry args={[1.5, 2.4 - i * 0.1]} /><meshBasicMaterial color="#2f8bff" transparent opacity={0.5 - i * 0.034} /></mesh>)}
		</>)}
		{n >= 9 && <Perso nom="heros" {...ETALON_HEROS} pos={[8.2, 0, 0.5]} lacet={n === 9 ? -30 : -84} t={t} yeux={n === 9 ? "content" : "blase"} bouche="malin"
			a={n === 9 ? {brasD: [60, 10, 30], brasG: [0, 8, 8]} : {brasD: [0, 2, 8], brasG: [-4, 10, 14], cou: [0, 0, -4]}} ampl={0.25} />}
		{/* ---- le prof et le ruban d'arrivée */}
		{(prets) && <Perso nom="prof" {...PROF} pos={[9.6, 0, -3]} lacet={-30} t={t} yeux="blase" bouche="ligne" a={{brasD: [150, 10, 20]}} ampl={0.3} />}
		{n >= 7 && <Perso nom="prof" {...PROF} pos={[-10.5, 0, 0]} lacet={n === 7 ? 0 : 78} t={t} yeux={n === 7 ? "gene" : n === 18 ? "blase" : "blase"} bouche={n === 7 ? "vague" : "ligne"}
			regard={n === 15 ? "bas" : "centre"} energie={n === 15 || n === 18 ? 0.5 + 0.3 * Math.sin(t * 22) : 0}
			a={n === 7 ? {brasD: [50 + Math.sin(t * 9) * 12, -16, 96], brasG: [50 - Math.sin(t * 9) * 12, -16, 96]} : n === 15 ? {brasD: [40, -20, 110], brasG: [10, 30, 30], cou: [12, 0, 0]} : n === 18 ? {brasG: [10, 78, 10], brasD: [10, 8, 20]} : {brasG: [30, 20, 40]}} ampl={0.3} />}
		{n >= 8 && n <= 10 && <Ruban a={[-9.6, 2.6, 0.3]} b={[7.6, 2.6, 0.5]} />}
		{n === 11 && <Ruban a={[-9.6, 2.6, 0.9]} b={[7.6, 2.6, 0.9]} />}
		{n >= 12 && n <= 18 && (<><Ruban a={[-9.7, 2.3, 0.4]} b={[XR - 1.0, 2.0, 1.2]} /><Ruban a={[XR + 1.0, 2.0, 1.2]} b={[6.0, 0.1, 3.4]} /></>)}
		{n === 19 && <Ruban a={[XR - 4, 1.5, 2.2]} b={[XR + 4, 0.9, 2.6]} />}
		<Effets net={c.net} flou={3} />
	</>);
};
export const EtalonVideo: React.FC = () => {
	const t = useCurrentFrame() / 30, {n, dt} = planA(t);
	return (<AbsoluteFill style={{background: "#000"}}>
		<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 36}} gl={{antialias: false, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}><Scene t={t} /></ThreeCanvas>
		<Inserts n={n} dt={dt} />
		<Audio src={staticFile("ep/etalon-audio.mp3")} />
	</AbsoluteFill>);
};
/** Relecture : une image au milieu de chaque plan. */
export const N_ETALON = COUPES.length;
export const ApercuEtalon: React.FC = () => {
	const j = useCurrentFrame(), t = (COUPES[j] + (COUPES[j + 1] ?? DUREE_ETALON)) / 2, {n, dt} = planA(t);
	return (<AbsoluteFill style={{background: "#000"}}>
		<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 36}} gl={{antialias: false, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}><Scene t={t} /></ThreeCanvas>
		<Inserts n={n} dt={dt} />
	</AbsoluteFill>);
};
