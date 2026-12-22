// « La maison la plus haute » (v19, 22/12/2026) : le manoir en or, son hall, et tout l'espace (Terre, Lune, tour à dôme, manoirs de
// l'espace, piscine qui flotte). Chaque pièce a son origine à sa base et regarde +z ; les positions dans le monde sont choisies par
// `LieuMaisonHaute.tsx` (repères `MH`). Tout est en cache (Lot fusionné par matière, géométries et textures mémoïsées).
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {ADDITIF, Lot, Maillages, Point, Rayon, cylindre} from "./Archi4";
import {argentTuiles, facadeFine, losange, marbre, orLisse, orTuiles, plafondCaissons, tapisRouge, uni} from "./MatMaisonHaute";
import {matLumi} from "./Mat4";
import {alea, toile} from "./Tex4";
import {texEtoile} from "../../../../bibliotheque/three/effets/Etincelles";
import {Piscine} from "../../../../bibliotheque/three/objets/ObjetsAltitude";
import {BullesEau} from "../../../../bibliotheque/three/objets/ObjetsAltitude";

const rad = THREE.MathUtils.degToRad;
const GC = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => {let g = GC.get(k); if (!g) {g = f(); GC.set(k, g);} return g;};
const demiSphere = (r: number, n = 32) => geo(`ds${r},${n}`, () => new THREE.SphereGeometry(r, n, Math.round(n / 2), 0, Math.PI * 2, 0, Math.PI / 2));
const torePlat = (R: number, r: number, n = 40) => geo(`tp${R},${r},${n}`, () => new THREE.TorusGeometry(R, r, 8, n).rotateX(Math.PI / 2));
const fronton = (w: number, h: number, ep: number) => geo(`fr${w},${h},${ep}`, () => {
	const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
	const g = new THREE.ExtrudeGeometry(s, {depth: ep, bevelEnabled: false}); g.translate(0, 0, -ep / 2); return g;
});
const SP = new Map<string, THREE.SpriteMaterial>();
const matScintille = () => {let m = SP.get("s"); if (!m) {m = new THREE.SpriteMaterial({map: texEtoile(), color: new THREE.Color("#fff6d8").multiplyScalar(1.6), transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending}); SP.set("s", m);} return m;};

// ================================================================ le manoir en or
export const MANOIR = {W: 64, D: 36, H: 24, Y0: 1.2, porteL: 12, porteH: 14.6, plinthe: [92, 44] as [number, number], zFacade: 18, zPortique: 21};
type Losange = {p: V3; n: "z" | "-z" | "x" | "-x"; k: number};
const losanges = (): Losange[] => {
	const a: Losange[] = [], Y = [8.2, 17.4];
	for (const y of Y) {
		for (const x of [-27, -19, -11]) {a.push({p: [x, y, 18.06], n: "z", k: a.length}); a.push({p: [-x, y, 18.06], n: "z", k: a.length});}
		for (const z of [-12, -3, 6, 14]) {a.push({p: [32.06, y, z], n: "x", k: a.length}); a.push({p: [-32.06, y, z], n: "-x", k: a.length});}
		for (const x of [-22, -8, 8, 22]) a.push({p: [x, y, -18.06], n: "-z", k: a.length});
	}
	return a;
};
const LOSANGES = losanges();
/** Palais doré à colonnes (64 × 36 × 24 + dômes à flèches ; façade +z) : murs en tuiles d'or, fenêtres en losanges de diamant qui scintillent,
 *  grandes portes à deux battants (`portes` 0…1, vers l'intérieur) d'où sort une lumière dorée. Base au sol (y 0), centre à l'origine. */
export const ManoirOr: React.FC<{portes?: number; t?: number; echelle?: number; scintille?: boolean; dessous?: boolean}> = ({portes = 0, t = 0, echelle = 1, scintille = true, dessous = false}) => {
	const lot = useMemo(() => {
		const {W, D, H, Y0, porteL, porteH} = MANOIR, L = new Lot(), OR = orTuiles(), ORL = orLisse(), BL = uni("#f6f4ee", 0.45), MA = marbre(), TP = tapisRouge();
		L.box(MA, [0, 0.6, 0], [92, 1.2, 44]);
		for (let i = 0; i < 3; i++) {const h = 1.2 - (i + 1) * 0.3; L.box(MA, [0, h / 2, 23.1 + i * 2.2], [30, h, 2.2]);}
		for (let i = 0; i < 3; i++) L.box(TP, [0, 1.2 - (i + 1) * 0.3 + 0.03, 23.1 + i * 2.2], [9, 0.06, 2.2]);
		L.box(TP, [0, 1.26, 10], [9, 0.06, 16]); L.box(TP, [0, 1.26, 20], [9, 0.06, 4]);
		L.box(OR, [0, Y0 + H / 2, -7], [W, H, 22]);
		L.box(OR, [-19, Y0 + H / 2, 11], [26, H, 14]); L.box(OR, [19, Y0 + H / 2, 11], [26, H, 14]);
		L.box(OR, [0, Y0 + porteH + (H - porteH) / 2, 11], [porteL, H - porteH, 14]);
		// toit, balustrade
		L.box(ORL, [0, Y0 + H + 0.6, 0], [W + 2, 1.2, D + 2]);
		for (let i = 0; i < 20; i++) {const x = -31 + i * 3.26; for (const z of [-17.4, 17.4]) L.box(BL, [x, Y0 + H + 2.2, z], [0.7, 2, 0.7]);}
		for (let i = 0; i < 11; i++) {const z = -16 + i * 3.2; for (const x of [-31.4, 31.4]) L.box(BL, [x, Y0 + H + 2.2, z], [0.7, 2, 0.7]);}
		for (const z of [-17.4, 17.4]) L.box(BL, [0, Y0 + H + 3.4, z], [W + 1, 0.5, 0.9]); for (const x of [-31.4, 31.4]) L.box(BL, [x, Y0 + H + 3.4, 0], [0.9, 0.5, D - 1]);
		// portique
		const Z = 21;
		for (let i = 0; i < 10; i++) {
			const x = -24.3 + i * 5.4;
			L.add(BL, cylindre(1.1, 1.0, 19.6, 14), [x, 1.2 + 9.8 + 0.4, Z]); L.box(ORL, [x, 1.6, Z], [3, 0.8, 3]); L.box(ORL, [x, 21.4, Z], [3, 1, 3]);
		}
		L.box(ORL, [0, 23.2, Z], [58, 2.2, 5.4]); L.box(BL, [0, 21.9, Z - 0.1], [58, 0.5, 5.6]);
		L.add(ORL, fronton(58, 7.5, 5.4), [0, 24.3, Z]); L.add(BL, fronton(50, 6.0, 0.3), [0, 24.9, Z + 2.85]);
		L.box(ORL, [0, 24.4, Z + 2.8], [58, 0.5, 0.3]);
		// dôme central
		L.add(OR, cylindre(12, 12, 7, 36), [0, Y0 + H + 1.2 + 3.5, 0]); L.add(ORL, torePlat(12.1, 0.5), [0, Y0 + H + 1.2 + 7, 0]);
		L.add(ORL, demiSphere(12.4, 40), [0, Y0 + H + 1.2 + 7, 0]);
		L.add(ORL, cylindre(1.9, 1.9, 4, 16), [0, Y0 + H + 1.2 + 7 + 12.4 + 1.5, 0]); L.add(ORL, demiSphere(2.4, 16), [0, Y0 + H + 1.2 + 7 + 12.4 + 3.5, 0]);
		L.add(ORL, cylindre(0.05, 0.45, 12, 8), [0, Y0 + H + 1.2 + 7 + 12.4 + 9.5, 0]);
		// tours d'angle
		for (const sx of [-1, 1]) {
			const x = sx * 36.5;
			L.box(OR, [x, Y0 + 17, 0], [9, 34, 9]); L.box(ORL, [x, Y0 + 34.4, 0], [10.4, 0.8, 10.4]);
			L.add(ORL, demiSphere(5.2, 24), [x, Y0 + 34.8, 0]); L.add(ORL, cylindre(0.04, 0.35, 9, 8), [x, Y0 + 34.8 + 5.2 + 4.2, 0]);
			L.add(BL, cylindre(0.95, 0.95, 14, 12), [x - sx * 2.2, Y0 + 7.2, 5.4]); L.add(BL, cylindre(0.95, 0.95, 14, 12), [x + sx * 2.2, Y0 + 7.2, 5.4]);
			L.box(ORL, [x, Y0 + 14.6, 5.4], [6.2, 0.8, 1.8]);
		}
		// couloir derrière les portes : sol de tapis et parois dorées déjà posées ; fond lumineux
		L.box(matLumi("#ffe2a0", 1.5) as unknown as THREE.Material, [0, 1.2 + porteH / 2 - 0.02, 4.06], [porteL - 0.1, porteH - 0.1, 0.06]);
		return L.fusion();
	}, []);
	const lum = Math.min(1, portes * 1.6);
	return (
		<group scale={echelle}>
			<Maillages lot={lot} />
			{dessous && <>
				<mesh material={uni("#8a7656", 1, 0, 0.2)} position={[0, -17, 0]} scale={[1, 1, 0.55]} castShadow><cylinderGeometry args={[44, 9, 34, 6]} /></mesh>
				<mesh material={uni("#6e5c42", 1, 0, 0.2)} position={[0, -42, 2]} scale={[1, 1, 0.5]}><cylinderGeometry args={[16, 4, 24, 5]} /></mesh>
				{[[-34, -12, 8, 9], [30, -18, -4, 7], [0, -34, 6, 8], [-18, -28, -6, 6], [40, -10, 10, 6], [-48, -8, 0, 6]].map(([x, y, z, r], i) => <mesh key={i} material={uni(i % 2 ? "#a8967a" : "#7a6648", 1, 0, 0.2)} position={[x, y, z]} scale={[r, r * 0.9, r]}><icosahedronGeometry args={[1, 0]} /></mesh>)}
			</>}
			{/* battants : pivot sur les gonds, ouverts vers l'intérieur */}
			{[-1, 1].map((s) => <group key={s} position={[s * 6, 1.2, 17.6]} rotation={[0, -s * rad(100) * portes, 0]}>
				<mesh material={orLisse()} position={[-s * 3, 7.3, 0]} castShadow><boxGeometry args={[6, 14.6, 0.6]} /></mesh>
				<mesh material={orTuiles()} position={[-s * 3, 7.3, 0.34]}><boxGeometry args={[4.8, 12.8, 0.1]} /></mesh>
				<mesh material={uni("#fff0b0", 0.3, 0.3)} position={[-s * 5.2, 7, 0.5]}><torusGeometry args={[0.55, 0.14, 8, 16]} /></mesh>
			</group>)}
			{LOSANGES.map((d, i) => {
				const ry = d.n === "z" ? 0 : d.n === "-z" ? Math.PI : d.n === "x" ? Math.PI / 2 : -Math.PI / 2;
				return <group key={i} position={d.p} rotation={[0, ry, 0]}>
					<mesh material={losange()} rotation={[0, 0, Math.PI / 4]}><planeGeometry args={[3.6, 3.6]} /></mesh>
					{scintille && i % 2 === 0 && <sprite material={matScintille()} position={[0, 0, 0.35]} scale={Math.max(0.01, 5.5 * (0.25 + 0.75 * Math.max(0, Math.sin(t * 3.1 + d.k * 1.9)) ** 3))} />}
				</group>;
			})}
			{lum > 0 && <>
				<Point p={[0, 9, 14]} c="#ffd890" i={450 * lum} portee={70} />
				<Point p={[0, 6, 34]} c="#ffd890" i={1100 * lum} portee={110} />
				{[-3, 0, 3].map((x) => <Rayon key={x} de={[x * 0.6, 7, 17.5]} vers={[x * 3.2, 1.4, 52]} c="#ffd890" r0={1.6} r1={9} o={0.18 * lum} />)}
			</>}
		</group>
	);
};

// ================================================================ le hall du manoir
/** Hall (40 de large, 70 de profondeur, 26 de haut) : tapis rouge sur marbre, colonnes blanches à chapiteaux dorés, murs de tuiles d'or à losanges,
 *  lustres en anneaux (vraies lumières). Origine au centre du seuil (y 0, z 0), on entre vers −z ; `ecran` = repère du grand écran (centre) au fond. */
export const HALL = {L: 40, P: 70, H: 26, ecran: [0, 13.5, -69.4] as V3, ecranW: 28, ecranH: 15.75};
export const HallOr: React.FC<{t?: number; lustres?: number; lumiereExterieure?: boolean}> = ({t = 0, lustres = 1, lumiereExterieure = true}) => {
	const lot = useMemo(() => {
		const {L: W, P, H} = HALL, L = new Lot(), OR = orTuiles(), ORL = orLisse(), BL = uni("#f6f4ee", 0.4), MA = marbre(), TP = tapisRouge();
		L.box(MA, [0, -0.25, -P / 2], [W, 0.5, P]); L.box(TP, [0, 0.03, -P / 2 - 1], [9, 0.06, P - 2]);
		L.box(OR, [-W / 2 - 0.5, H / 2, -P / 2], [1, H, P]); L.box(OR, [W / 2 + 0.5, H / 2, -P / 2], [1, H, P]);
		L.box(OR, [0, H / 2, -P - 0.5], [W + 2, H, 1]);
		L.box(plafondCaissons(), [0, H + 0.5, -P / 2], [W + 2, 1, P + 2]);
		// façade d'entrée (derrière la caméra qui entre) : deux pans et un linteau
		L.box(OR, [-13, H / 2, 0.5], [14, H, 1]); L.box(OR, [13, H / 2, 0.5], [14, H, 1]); L.box(OR, [0, 15 + (H - 15) / 2, 0.5], [12, H - 15, 1]);
		L.box(uni("#8a1a2a", 0.9), [0, 0.03, 4], [9, 0.06, 8]);
		for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) {
			const x = sx * 12, z = -10 - i * 12;
			L.add(BL, cylindre(1.3, 1.2, 23.4, 16), [x, 0.4 + 11.7, z]); L.box(ORL, [x, 0.4, z], [3.4, 0.8, 3.4]); L.box(ORL, [x, 24.2, z], [3.6, 1.2, 3.6]); L.box(ORL, [x, 25.4, z], [4.4, 0.6, 4.4]);
			L.add(ORL, torePlat(1.35, 0.18, 16), [x, 20, z]);
		}
		for (const z of [-20, -38, -56]) { // lustres : anneau doré, chaînes, bougies
			L.add(ORL, torePlat(4.2, 0.35), [0, 20.5, z]); L.add(ORL, torePlat(2.4, 0.25), [0, 21.4, z]);
			for (const a of [0, 2.1, 4.2]) L.add(ORL, cylindre(0.08, 0.08, 6, 6), [Math.cos(a) * 3.2, 23.5, z + Math.sin(a) * 3.2], [Math.sin(a) * 0.1, 0, Math.cos(a) * 0.1]);
			for (let k = 0; k < 14; k++) {const a = (k / 14) * 6.283; L.box(matLumi("#fff0b8", 1.8) as unknown as THREE.Material, [Math.cos(a) * 4.2, 21.1, z + Math.sin(a) * 4.2], [0.3, 0.6, 0.3]);}
		}
		L.box(MA, [0, 0.4, -P + 3.5], [30, 0.8, 7]); L.box(MA, [0, 0.8, -P + 2.4], [26, 0.8, 4.8]); // estrade devant l'écran
		L.box(ORL, [0, H / 2, -P + 0.08], [HALL.ecranW + 3.4, HALL.ecranH + 3.4, 0.1]); // cadre doré derrière l'écran
		return L.fusion();
	}, []);
	const dl = useMemo(() => {const a: {p: V3; n: number}[] = []; for (const y of [10, 18]) for (const z of [-14, -28, -42, -56]) for (const sx of [-1, 1]) a.push({p: [sx * 20.04, y, z], n: a.length}); return a;}, []);
	return (
		<group>
			<Maillages lot={lot} ombre />
			{dl.map((d, i) => <mesh key={i} material={losange()} position={d.p} rotation={[0, d.p[0] > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI / 4]}><planeGeometry args={[3.4, 3.4]} /></mesh>)}
			{lustres > 0 && [-20, -38, -56].map((z, i) => <Point key={z} p={[0, 18.5, z]} c="#ffe2a8" i={650 * lustres} portee={56} />)}
			{lumiereExterieure && <mesh material={matLumi("#ffe9b0", 1.4) as THREE.Material} position={[0, 12, 40]} rotation={[0, Math.PI, 0]}><planeGeometry args={[140, 70]} /></mesh>}
			<group name="MH-ecran" position={HALL.ecran} />
		</group>
	);
};


// ================================================================ manoirs qui se détachent de leurs tours (30a) et chute du manoir en or (19a)
/** Villa moderne blanche à baies vitrées et piscine sur le toit (3 volumes empilés en porte-à-faux), base à l'origine, façade +z. */
export const ManoirVilla: React.FC = () => {
	const lot = useMemo(() => {
		const L = new Lot(), BL = uni("#f4f2ea", 0.5), GL = uni("#3a86d8", 0.15, 0.1, 0.3), BO = uni("#c8a070", 0.7), EAU = uni("#2ad0e0", 0.2, 0.1, 0.4), GR = uni("#e0e4ea", 0.5);
		L.box(GR, [0, 0.7, 0], [46, 1.4, 40]);
		L.box(BL, [-4, 7, -2], [34, 12, 24]); L.box(GL, [-4, 7, 10.1], [30, 9, 0.3]); L.box(BO, [-4, 13.4, -2], [36, 0.8, 26]);
		L.box(BL, [4, 18.5, 0], [30, 10, 22]); L.box(GL, [4, 18.5, 11.1], [26, 7.4, 0.3]); L.box(BO, [4, 24.2, 0], [32, 0.8, 24]);
		L.box(BL, [-8, 29, -2], [20, 8, 16]); L.box(GL, [-8, 29, 6.1], [16, 5.6, 0.3]); L.box(GR, [-8, 33.4, -2], [22, 0.8, 18]);
		L.box(BL, [14, 25.6, 8], [10, 1.2, 14]); L.box(EAU, [14, 26.3, 8], [8.6, 0.2, 12.6]);
		for (const x of [-18, -2, 14]) L.add(BL, cylindre(0.7, 0.7, 13, 10), [x, 7.5, 12]);
		L.box(uni("#4a9a4a", 0.9), [-20, 2.2, 14], [4, 2.4, 4]);
		return L.fusion();
	}, []);
	return <Maillages lot={lot} />;
};
/** Morceau de tour arraché sous un manoir : fût blanc à fenêtres bleues, bout cassé en dents (les barres d'acier qui pendent). Haut à l'origine, descend vers -y. */
export const SocleBrise: React.FC<{h?: number; w?: number}> = ({h = 70, w = 16}) => {
	const lot = useMemo(() => {
		const L = new Lot(), BL = uni("#e4eaf2", 0.6), GR = uni("#8a929c", 0.4, 0.4);
		const dents: [number, number, number, number][] = [[-5, 0, 5, 7], [-1, -4, 4, 6], [4, 2, 5, 9], [-6, -8, 3, 5], [2, -3, 3, 4]];
		for (const [x, z, s, d] of dents) L.box(BL, [x * w / 16, -h - d * 0.3, z * w / 16 * 0.6], [s, d, s], [0.12 * x, 0.3 * z, 0.1]);
		for (const [x, z] of [[-3, 2], [3, -2], [0, 5], [-6, -4]]) L.box(GR, [x, -h - 7, z], [0.5, 14 + x, 0.5], [0.15 * z, 0, 0.1 * x]);
		return L.fusion();
	}, [h, w]);
	return <group><TourEspace p={[0, 0, 0]} y0={-h} y1={0} w={w} /><Maillages lot={lot} /></group>;
};
/** Un manoir de l'espace qui s'est détaché de sa tour : le bâtiment (`k`) sur sa plate-forme, le tronçon de tour cassé dessous, une lueur de moteur orange. Base du bâtiment à l'origine. */
export const ManoirDetache: React.FC<{k: "argent" | "dome" | "palais" | "villa"}> = ({k}) => (
	<group>
		{k === "dome" ? <ManoirDome /> : k === "palais" ? <ManoirPalais /> : k === "villa" ? <ManoirVilla /> : <ManoirArgent />}
		<group position={[0, -1.4, k === "dome" ? 0 : -2]}><SocleBrise h={k === "dome" ? 50 : 70} /></group>
		<mesh position={[0, -3, 0]} rotation={[Math.PI / 2, 0, 0]}><ringGeometry args={[7, 14, 24]} /><meshBasicMaterial color="#ff9a2a" transparent opacity={0.55} depthWrite={false} toneMapped={false} fog={false} blending={THREE.AdditiveBlending} /></mesh>
	</group>
);
/** Remous de nuages autour du manoir qui tombe : un anneau de gros nuages poussés vers l'extérieur (`k` 0…1 = avancement de la chute) et une traînée blanc doré derrière (au-dessus). */
export const RemousChute: React.FC<{k: number}> = ({k}) => {
	const N = 26;
	const st = useMemo(() => Array.from({length: N}, (_, i) => ({a: (i / N) * 6.283 + (i % 3) * 0.2, r: 95 + (i * 37 % 29), y: -30 + (i * 53 % 90), s: 8 + (i * 29 % 9)})), []);
	const mat = useMemo(() => new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 1, flatShading: true, emissive: "#8a98b8", emissiveIntensity: 0.35}), []);
	const im = useMemo(() => {const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat, N); m.frustumCulled = false; return m;}, [mat]);
	const o = new THREE.Object3D(), ecart = 1 + 0.8 * (1 - k);
	st.forEach((u, i) => {o.position.set(Math.cos(u.a) * u.r * ecart, u.y + 40 * (1 - k), Math.sin(u.a) * u.r * 0.7 * ecart); o.scale.set(u.s, u.s * 0.7, u.s); o.rotation.set(0, i, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix);});
	im.instanceMatrix.needsUpdate = true;
	return <group>
		<primitive object={im} />
		<Rayon de={[0, 30, 0]} vers={[0, 520, 0]} c="#ffe6a8" r0={50} r1={6} o={0.22} />
		<Rayon de={[0, 30, 0]} vers={[0, 380, 0]} c="#ffffff" r0={26} r1={3} o={0.3} />
	</group>;
};

// ================================================================ l'espace
export const ESP = {
	terre: {c: [0, -4300, -600] as V3, R: 4000}, lune: {c: [-2700, 1500, -1500] as V3, R: 700},
	tourDome: [0, 100, -250] as V3, palais: [-120, 70, -430] as V3, argent: [100, 86, -340] as V3, vide: [186, 86, -340] as V3,
	piscine: [330, 40, -950] as V3,
};
const noise2 = (seed: number) => {
	const h = (x: number, y: number) => {let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 2246822519); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296;};
	return (x: number, y: number, per: number) => {
		const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
		const g = (a: number, b: number) => h(((a % per) + per) % per, b);
		return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v;
	};
};
const texTerre = () => toile("mh-terre-monde", 1024, 512, (g) => {
	const im = g.createImageData(1024, 512), n1 = noise2(3), n2 = noise2(9);
	const fbm = (n: (x: number, y: number, p: number) => number, x: number, y: number, o: number) => {let s = 0, a = 0.5, f = 1, nrm = 0; for (let i = 0; i < o; i++) {s += a * n(x * f, y * f, Math.round(6 * f)); nrm += a; a *= 0.5; f *= 2;} return s / nrm;};
	for (let j = 0; j < 512; j++) for (let i = 0; i < 1024; i++) {
		const u = i / 1024 * 6, v = j / 512 * 3, lat = Math.abs(j / 512 - 0.5) * 2;
		const e = fbm(n1, u, v, 5), nu = fbm(n2, u * 1.4 + 3, v * 2.6, 4);
		let r: number, gg: number, b: number;
		if (e > 0.5) {const k = Math.min(1, (e - 0.5) * 4); r = 70 + k * 80; gg = 150 - k * 30; b = 60 + k * 20; if (e > 0.62) {r = 160; gg = 138; b = 96;} if (lat > 0.78 + (e - 0.5)) {r = gg = b = 240;}}
		else {const k = Math.max(0, (e - 0.38) * 8); r = 14 + k * 22; gg = 60 + k * 64; b = 150 + k * 70; if (lat > 0.88) {r = gg = b = 236;}}
		const c = Math.max(0, Math.min(1, (nu - 0.5) * 4.2)) * 0.9; r += (255 - r) * c; gg += (255 - gg) * c; b += (255 - b) * c;
		const o = (j * 1024 + i) * 4; im.data[o] = r; im.data[o + 1] = gg; im.data[o + 2] = b; im.data[o + 3] = 255;
	}
	g.putImageData(im, 0, 0);
});
const texLune = () => toile("mh-lune", 1024, 512, (g) => {
	const r = alea(41);
	g.fillStyle = "#c4c2bc"; g.fillRect(0, 0, 1024, 512);
	for (let i = 0; i < 7; i++) {g.fillStyle = "rgba(120,120,122,0.4)"; g.beginPath(); g.ellipse(r() * 1024, 80 + r() * 350, 50 + r() * 90, 30 + r() * 60, r(), 0, 7); g.fill();}
	for (let i = 0; i < 220; i++) {
		const x = r() * 1024, y = r() * 512, s = 4 + r() * r() * 40;
		const d = g.createRadialGradient(x, y, s * 0.2, x, y, s); d.addColorStop(0, "rgba(90,90,94,0.55)"); d.addColorStop(0.85, "rgba(110,110,114,0.35)"); d.addColorStop(1, "rgba(235,235,230,0.55)");
		g.fillStyle = d; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill();
	}
});
const ATMO_V = `varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`;
const ATMO_F = `varying vec3 vN; varying vec3 vP; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(-vP))), 3.2); gl_FragColor = vec4(vec3(0.32,0.62,1.0) * 1.5, f * 0.85); }`;
export const TerreMH: React.FC<{p?: V3; R?: number}> = ({p = ESP.terre.c, R = ESP.terre.R}) => {
	const atm = useMemo(() => new THREE.ShaderMaterial({vertexShader: ATMO_V, fragmentShader: ATMO_F, transparent: true, side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false, ...ADDITIF}), []);
	return <group position={p}>
		<mesh rotation={[0.6, 2.2, 0]}><sphereGeometry args={[R, 96, 64]} /><meshStandardMaterial map={texTerre()} roughness={0.85} emissive="#12306a" emissiveIntensity={0.25} emissiveMap={texTerre()} /></mesh>
		<mesh material={atm}><sphereGeometry args={[R * 1.035, 64, 48]} /></mesh>
	</group>;
};
export const LuneMH: React.FC<{p?: V3; R?: number; sansBrume?: boolean}> = ({p = ESP.lune.c, R = ESP.lune.R, sansBrume}) => (
	<mesh position={p} rotation={[0.2, 2.4, 0]}><sphereGeometry args={[R, 80, 56]} /><meshStandardMaterial map={texLune()} roughness={1} emissive="#8a8a90" emissiveIntensity={sansBrume ? 0.45 : 0.12} emissiveMap={texLune()} fog={!sansBrume} /></mesh>
);

/** Tour fine blanche à fenêtres bleues de la base `y0` au sommet `y1` (carrée, côté `w`). */
export const TourEspace: React.FC<{p: V3; y0: number; y1: number; w?: number}> = ({p, y0, y1, w = 14}) => {
	const h = y1 - y0;
	return <mesh material={facadeFine(0)} position={[p[0], y0 + h / 2, p[2]]} castShadow receiveShadow geometry={geo(`te${w},${h}`, () => {
		const g = new THREE.BoxGeometry(w, h, w), uv = g.getAttribute("uv") as THREE.BufferAttribute, T = [[w, h], [w, h], [w, w], [w, w], [w, h], [w, h]];
		for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {const k = f * 4 + i; uv.setXY(k, uv.getX(k) * T[f][0], uv.getY(k) * T[f][1]);}
		return g;
	})} />;
};
/** Manoir à dôme de l'espace (comme l'original) : soucoupe bleu marine à jonc doré, tambour blanc à fenêtres, dôme blanc, coupole de verre et antenne ; base à l'origine (sommet de la tour). */
export const ManoirDome: React.FC = () => {
	const lot = useMemo(() => {
		const L = new Lot(), NAV = uni("#1c3a8a", 0.5, 0.1), BL = uni("#eef0f4", 0.5), OR = orLisse(), VER = uni("#4a8ed8", 0.15, 0.1, 0.25, {transparent: true, opacity: 0.7});
		L.add(NAV, cylindre(7, 24, 5, 32), [0, 2.5, 0]); L.add(OR, torePlat(24.1, 0.7), [0, 5, 0]); L.add(OR, cylindre(22, 22, 0.8, 32), [0, 5.2, 0]);
		L.add(BL, cylindre(17, 17, 5.2, 32), [0, 8.2, 0]);
		for (let k = 0; k < 12; k++) {const a = (k / 12) * 6.283; L.box(uni("#2a6ad0", 0.2, 0.1, 0.3), [Math.cos(a) * 17.1, 8.2, Math.sin(a) * 17.1], [3, 3.2, 0.3], [0, -a + Math.PI / 2, 0]);}
		L.add(OR, torePlat(17.2, 0.45), [0, 10.9, 0]); L.add(BL, demiSphere(17, 40), [0, 10.8, 0]);
		L.add(OR, torePlat(10.5, 0.3), [0, 10.8 + 13, 0]);
		L.add(VER, demiSphere(4.6, 20), [0, 10.8 + 16.2, 0]); L.add(OR, cylindre(0.05, 0.3, 9, 6), [0, 10.8 + 21.5, 0]);
		L.box(BL, [0, 8.2, 20], [10, 6, 6]); L.box(OR, [0, 11.4, 20], [11, 0.7, 7]);
		return L.fusion();
	}, []);
	return <Maillages lot={lot} />;
};
/** Petit palais blanc et or de l'espace (colonnes dorées, toit plat, dôme doré). */
export const ManoirPalais: React.FC = () => {
	const lot = useMemo(() => {
		const L = new Lot(), BL = uni("#f4f2ea", 0.5), OR = orLisse(), O2 = orTuiles();
		L.box(BL, [0, 0.7, 0], [46, 1.4, 34]); L.box(BL, [0, 8.4, 0], [32, 14, 22]); L.box(OR, [0, 15.8, 0], [34, 1.2, 24]);
		for (let i = 0; i < 6; i++) L.add(OR, cylindre(1, 1, 13.6, 12), [-12.5 + i * 5, 8.2, 12.2]);
		L.box(OR, [0, 15.2, 12.2], [32, 0.8, 2.6]);
		L.add(O2, cylindre(7.5, 7.5, 3.4, 24), [0, 18.2, 0]); L.add(OR, demiSphere(7.5, 24), [0, 19.9, 0]); L.add(OR, cylindre(0.05, 0.3, 6, 6), [0, 30, 0]);
		for (const x of [-14, 14]) {L.box(O2, [x, 19.6, -6], [4, 5, 4]); L.add(OR, demiSphere(2.6, 14), [x, 22.1, -6]);}
		for (let i = 0; i < 3; i++) for (const s of [-1, 1]) L.box(uni("#2a6ad0", 0.2, 0.1, 0.3), [s * 16.06, 8.4, -6 + i * 6], [0.2, 6, 3]);
		return L.fusion();
	}, []);
	return <Maillages lot={lot} />;
};
/** Manoir argenté du maire : tuiles d'argent, colonnes d'acier, dôme argent ; la plate-forme a une rambarde arrachée du côté +x (poteaux tordus, lisse qui pend). Base à l'origine. */
export const ManoirArgent: React.FC = () => {
	const lot = useMemo(() => {
		const L = new Lot(), AG = argentTuiles(), BL = uni("#e6ebf0", 0.35, 0.3), PL = uni("#f4f6fa", 0.55), GR = uni("#9aa4b0", 0.5, 0.3);
		L.box(PL, [0, 0.7, 0], [44, 1.4, 44]);
		L.box(AG, [0, 7.9, -2], [28, 13, 20]); L.box(BL, [0, 14.8, -2], [30, 1.2, 22]);
		for (let i = 0; i < 6; i++) L.add(BL, cylindre(0.9, 0.9, 12.6, 12), [-11.5 + i * 4.6, 7.7, 10.2]);
		L.box(BL, [0, 14.2, 10.2], [28, 0.7, 2.4]);
		L.add(AG, cylindre(6.5, 6.5, 3, 24), [0, 16.9, -2]); L.add(BL, demiSphere(6.5, 24), [0, 18.4, -2]); L.add(BL, cylindre(0.05, 0.3, 6, 6), [0, 27, -2]);
		L.box(uni("#7a8aa0", 0.2, 0.2, 0.2), [0, 6, 8.06], [7, 10.4, 0.2]);
		// rambarde : tout le tour sauf une brèche côté +x
		const ps = 20.4;
		for (let i = 0; i <= 12; i++) {const x = -20.4 + i * 3.4; L.box(BL, [x, 2.4, ps], [0.6, 2, 0.6]); L.box(BL, [x, 2.4, -ps], [0.6, 2, 0.6]);}
		L.box(BL, [0, 3.5, ps], [41, 0.4, 0.5]); L.box(BL, [0, 3.5, -ps], [41, 0.4, 0.5]);
		for (let i = 0; i <= 12; i++) {const z = -20.4 + i * 3.4; L.box(BL, [-ps, 2.4, z], [0.6, 2, 0.6]);}
		L.box(BL, [-ps, 3.5, 0], [0.5, 0.4, 41]);
		const brecheDe = -4, brecheA = 12.4; // z de la brèche côté +x : poteaux manquants
		for (let i = 0; i <= 12; i++) {const z = -20.4 + i * 3.4; if (z < brecheDe || z > brecheA) L.box(BL, [ps, 2.4, z], [0.6, 2, 0.6]);}
		L.box(BL, [ps, 3.5, -12.2], [0.5, 0.4, 16.4]); L.box(BL, [ps, 3.5, 16.4], [0.5, 0.4, 7.8]);
		L.box(GR, [ps + 0.6, 1.9, -2.6], [0.6, 2.6, 0.6], [0, 0, rad(-52)]); L.box(GR, [ps + 0.3, 2.0, 3.2], [0.6, 2.2, 0.6], [0, 0, rad(38)]); L.box(GR, [ps + 0.2, 1.6, 9.4], [0.6, 1.4, 0.6], [0, 0, rad(-25)]);
		L.box(BL, [ps + 1.9, 0.9, 7.4], [0.4, 0.4, 5], [rad(8), 0, rad(-68)]); // une lisse arrachée qui pend
		return L.fusion();
	}, []);
	return <Maillages lot={lot} />;
};
/** Plate-forme vide à côté du manoir argenté : même dalle, pas de rambarde, quatre boulons et l'empreinte d'un bâtiment parti (indice de la partie 2). */
export const PlateformeVide: React.FC = () => {
	const lot = useMemo(() => {
		const L = new Lot(), PL = uni("#f4f6fa", 0.55), GR = uni("#aab2bc", 0.5, 0.3), EM = uni("#d4dae2", 0.7);
		L.box(PL, [0, 0.7, 0], [44, 1.4, 44]); L.box(EM, [0, 1.43, -2], [30, 0.06, 22]);
		for (const [x, z] of [[-14, -12], [14, -12], [-14, 8], [14, 8]]) L.add(GR, cylindre(0.7, 0.7, 0.6, 8), [x, 1.7, z]);
		return L.fusion();
	}, []);
	return <Maillages lot={lot} />;
};
/** Piscine ronde qui flotte sans support (cuvette blanche, margelle, eau qui scintille, bulles d'eau en apesanteur autour) ; `p` = niveau de la margelle, rayon 20. */
export const PiscineLune: React.FC<{p?: V3; t?: number}> = ({p = [0, 0, 0], t = 0}) => (
	<group position={p}>
		<Piscine w={40} rond t={t} />
		<mesh material={uni("#f4f6fa", 0.55)} position={[0, -3.5, 0]} castShadow><cylinderGeometry args={[21.4, 11, 6, 40]} /></mesh>
		<mesh material={uni("#e8c860", 0.4, 0.3)} position={[0, -6.8, 0]}><cylinderGeometry args={[11, 5, 1, 32]} /></mesh>
		<BullesEau p={[0, 6, 0]} r0={14} r1={34} n={40} t={t} taille={1.3} />
	</group>
);
/** Tout l'espace autour d'une origine `O` : la Terre en courbe sous la tour, la Lune, la tour à dôme, deux autres manoirs, la plate-forme vide, la piscine qui flotte. */
export const EspaceMH: React.FC<{O?: V3; t?: number}> = ({O = [0, 0, 0], t = 0}) => (
	<group position={O}>
		<TerreMH /><LuneMH />
		<TourEspace p={ESP.tourDome} y0={-520} y1={ESP.tourDome[1]} />
		<group position={ESP.tourDome}><ManoirDome /></group>
		<TourEspace p={ESP.palais} y0={-520} y1={ESP.palais[1]} /><group position={ESP.palais}><ManoirPalais /></group>
		<TourEspace p={ESP.argent} y0={-520} y1={ESP.argent[1] - 1.4} w={16} /><group position={[ESP.argent[0], ESP.argent[1] - 1.4, ESP.argent[2]]}><ManoirArgent /></group>
		<TourEspace p={ESP.vide} y0={-520} y1={ESP.vide[1] - 1.4} w={16} /><group position={[ESP.vide[0], ESP.vide[1] - 1.4, ESP.vide[2]]}><PlateformeVide /></group>
		<PiscineLune p={ESP.piscine} t={t} />
	</group>
);
