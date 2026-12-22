// Objets de la ville de « Dix pas » (a55, Anime Cube, 22/12/2026) : grande porte à deux battants cloutés (pancarte « NE PAS OUVRIR.
// MÊME UN PEU. », plaque SORTIE barrée, poutre de barrage), dix dalles blanches usées, mur des noms (TIMO), fontaine, feu aux ballons,
// panneaux peints (règlement, agence « VUE SUR MUR », consignes du feu), chambre « vue sur mur » à volets intérieurs.
// Repères et assemblage : LieuxDixPasVille.tsx. Aucune géométrie, matière ni texture créée pendant le rendu (caches du module).
import React, {useMemo} from "react";
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type {V3} from "./Decor4";
import {Flamme} from "./Decor4";
import {Halo, Lot, Maillages, Point, boite, cylindre} from "./Archi4";
import {alea, nuance} from "./Tex4";
import {bois2, dalles2, enduit, matJeu, matLumi, matUni, normale, pierre2} from "./Mat4";
import {Feu5} from "./FX5";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const rad = THREE.MathUtils.degToRad;

// ================================================================ caches
const cacheT = new Map<string, THREE.CanvasTexture>();
/** Texture de canevas (une fois par clé). */
export const toileDP = (cle: string, W: number, H: number, dessin: (g: CanvasRenderingContext2D, r: () => number) => void, srgb = true) => {
	let t = cacheT.get(cle);
	if (!t) {
		const c = document.createElement("canvas"); c.width = W; c.height = H;
		let h = 7; for (const ch of cle) h = (Math.imul(h, 31) + ch.charCodeAt(0)) | 0;
		dessin(c.getContext("2d")!, alea(h >>> 0));
		t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cacheT.set(cle, t);
	}
	return t;
};
const cacheM = new Map<string, THREE.Material>();
export const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m as T;};
const cacheG = new Map<string, THREE.BufferGeometry>();
export const memoG = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
const matTex = (cle: string, t: THREE.Texture, o: {rug?: number; transparent?: boolean; double?: boolean; emissif?: number} = {}) => memoM(`mt-${cle}`, () => {
	const m = new THREE.MeshStandardMaterial({map: t, roughness: o.rug ?? 0.85, transparent: !!o.transparent, depthWrite: !o.transparent, side: o.double ? THREE.DoubleSide : THREE.FrontSide});
	if (o.emissif) {m.emissive.set("#ffffff"); m.emissiveMap = t; m.emissiveIntensity = o.emissif;}
	return m;
});

// ================================================================ matières communes de la ville (exportées pour LieuxDixPasVille)
export const PIERRE_MUR = ["#b9b2a4", "#c4bcac", "#aea696", "#cbc4b4", "#a69d8c", "#bdb6a6"];
export const MDP = {
	mur: () => matJeu("dp-mur", pierre2("dp-mur", PIERRE_MUR, "#7a7264", 6), 4.2, {rug: 0.92, relief: 1.4}),
	murClair: () => matJeu("dp-mur-clair", pierre2("dp-mur-clair", ["#d6cfbf", "#ddd6c6", "#cfc7b6", "#e2dccd"], "#9a917f", 5), 3.4, {rug: 0.9, relief: 1.2}),
	paves: () => matJeu("dp-paves", dalles2("dp-paves3", ["#c2b49a", "#cdc0a6", "#b6a88e", "#d4c8ae", "#b0a288", "#c8baa0"], "#776c58", 14, 1024, 0.06, 0.04), 6, {rug: 0.9, relief: 1.7}),
	dallesPlace: () => matJeu("dp-dalles-place", dalles2("dp-dalles-place", ["#e2d6be", "#eadfc8", "#d8ccb2", "#efe6d2"], "#9a8c74", 6, 1024, 0.18, 0.2), 8, {rug: 0.85, relief: 1.1}),
	bois: () => matJeu("dp-bois", bois2("dp-bois", "#6a4426", 5), 2.2, {rug: 0.8}),
	boisPorte: () => matJeu("dp-bois-porte", bois2("dp-bois-porte", "#5a3a22", 7), [4, 6], {rug: 0.82, relief: 1.6}),
	boisClair: () => matJeu("dp-bois-clair", bois2("dp-bois-clair", "#b07c48", 5), 2.2, {rug: 0.75}),
	fer: () => matUni("#24232a", 0.45, 0.65),
	clou: () => matUni("#3a3840", 0.35, 0.8),
	blanc: () => matUni("#f7f3ea", 0.6),
	eau: () => memoM("dp-eau", () => new THREE.MeshStandardMaterial({color: "#4ab0d0", roughness: 0.08, metalness: 0.2, emissive: "#1a6a8a", emissiveIntensity: 0.35, transparent: true, opacity: 0.88})),
	jet: () => memoM("dp-jet", () => new THREE.MeshStandardMaterial({color: "#cdefff", roughness: 0.1, emissive: "#8ad0ff", emissiveIntensity: 0.45, transparent: true, opacity: 0.55, depthWrite: false})),
	terre: () => matUni("#a8522e", 0.85),
	cendre: () => matUni("#2a2624", 0.95),
	braise: () => matUni("#ff6a1a", 0.6, 0, 2.2),
};

// ================================================================ textes peints
const ecrit = (g: CanvasRenderingContext2D, txt: string, x: number, y: number, police: string, c: string, maxW?: number, inc = 0) => {
	g.save(); g.translate(x, y); g.rotate(inc); g.font = police; g.fillStyle = c; g.textAlign = "center"; g.textBaseline = "middle";
	if (maxW) {const w = g.measureText(txt).width; if (w > maxW) g.scale(maxW / w, 1);}
	g.fillText(txt, 0, 0); g.restore();
};
const planches = (g: CanvasRenderingContext2D, W: number, H: number, base: string, r: () => number, n = 4) => {
	for (let i = 0; i < n; i++) {g.fillStyle = nuance(base, 0.9 + r() * 0.18); g.fillRect(0, (i * H) / n, W, H / n); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, ((i + 1) * H) / n - 3, W, 3);}
	for (let k = 0; k < 140; k++) {g.strokeStyle = `rgba(80,50,20,${0.05 + r() * 0.08})`; g.lineWidth = 1 + r() * 2; const y = r() * H; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + (r() - 0.5) * 10, W * 0.6, y + (r() - 0.5) * 10, W, y + (r() - 0.5) * 6); g.stroke();}
};
const clous = (g: CanvasRenderingContext2D, pts: [number, number][]) => {for (const [x, y] of pts) {g.fillStyle = "#3a3632"; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc(x - 3, y - 3, 3, 0, 7); g.fill();}};
const MAIN = "'Marker Felt', 'Chalkboard SE', 'Arial Rounded MT Bold', sans-serif";
const CAPS = "'Arial Black', 'Helvetica Neue', sans-serif";
/** Pancarte de la porte : « NE PAS OUVRIR. » peint au rouge, « MÊME UN PEU. » ajouté plus tard au noir, d'une autre main. */
export const texPancarte = () => toileDP("dp-pancarte", 1024, 560, (g, r) => {
	planches(g, 1024, 560, "#e8d6b0", r, 4);
	g.strokeStyle = "#a8241e"; g.lineWidth = 18; g.strokeRect(26, 26, 972, 508);
	ecrit(g, "NE PAS OUVRIR.", 512, 200, `900 150px ${CAPS}`, "#b0201a", 900, -0.015);
	ecrit(g, "MÊME UN PEU.", 540, 395, `bold 132px ${MAIN}`, "#1e1a18", 820, 0.035);
	g.strokeStyle = "#1e1a18"; g.lineWidth = 9; g.beginPath(); g.moveTo(200, 470); g.lineTo(880, 458); g.stroke();
	clous(g, [[60, 60], [964, 60], [60, 500], [964, 500]]);
});
/** Plaque émaillée « SORTIE → » barrée d'une croix peinte. */
export const texSortie = () => toileDP("dp-sortie", 512, 200, (g) => {
	g.fillStyle = "#f4f1e8"; g.fillRect(0, 0, 512, 200); g.fillStyle = "#1f4fa0"; g.fillRect(12, 12, 488, 176); g.strokeStyle = "#f4f1e8"; g.lineWidth = 6; g.strokeRect(24, 24, 464, 152);
	ecrit(g, "SORTIE →", 256, 102, `900 84px ${CAPS}`, "#f4f1e8", 420);
	g.strokeStyle = "#c8241e"; g.lineWidth = 26; g.lineCap = "round"; g.beginPath(); g.moveTo(60, 40); g.lineTo(452, 160); g.moveTo(452, 40); g.lineTo(60, 160); g.stroke();
});
/** Tableau du règlement de la ville (place de la porte). */
export const texReglement = () => toileDP("dp-reglement", 768, 1024, (g, r) => {
	planches(g, 768, 1024, "#5a3a22", r, 5);
	g.fillStyle = "#f2e8d0"; g.fillRect(50, 50, 668, 924); g.fillStyle = "rgba(120,90,50,0.15)"; for (let i = 0; i < 40; i++) g.fillRect(50 + r() * 640, 50 + r() * 900, 30 + r() * 60, 2);
	ecrit(g, "RÈGLEMENT", 384, 150, `900 92px ${CAPS}`, "#7a1a1a", 600); ecrit(g, "DE LA VILLE", 384, 240, `900 56px ${CAPS}`, "#7a1a1a", 600);
	const L = ["1. On ne sort pas.", "2. On n'ouvre pas.", "3. Les ballons :", "    au feu.", "4. Sans regarder."];
	L.forEach((s, i) => {g.font = `bold 62px ${MAIN}`; g.fillStyle = "#1e1a18"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(s, 90, 380 + i * 112);});
	ecrit(g, "— Le Maire", 470, 930, `italic 44px Georgia, serif`, "#3a2a1a");
	clous(g, [[384, 70]]);
});
/** Affiche de l'agence : « VUE SUR MUR », 980 000 €. */
export const texAgence = () => toileDP("dp-agence", 768, 1024, (g) => {
	g.fillStyle = "#fffaf0"; g.fillRect(0, 0, 768, 1024); g.fillStyle = "#e8402a"; g.fillRect(0, 0, 768, 190);
	ecrit(g, "AGENCE DU MUR", 384, 98, `900 78px ${CAPS}`, "#fffaf0", 700);
	ecrit(g, "À VENDRE", 384, 300, `900 96px ${CAPS}`, "#1e2a5a", 680);
	g.fillStyle = "#f6d24a"; g.beginPath(); g.ellipse(384, 520, 330, 120, -0.06, 0, 7); g.fill();
	ecrit(g, "VUE SUR MUR", 384, 520, `900 92px ${CAPS}`, "#c8241e", 600, -0.06);
	ecrit(g, "★ très rare ★", 384, 680, `bold 60px ${MAIN}`, "#1e2a5a", 600);
	ecrit(g, "980 000 €", 384, 840, `900 120px ${CAPS}`, "#1e1a18", 680);
	ecrit(g, "Mur à 20 cm", 384, 960, `bold 48px ${MAIN}`, "#6a6a6a", 600);
});
/** Panneau du feu : « BALLONS : AU FEU. SANS REGARDER. » et un œil barré. */
export const texFeu = () => toileDP("dp-feu", 768, 560, (g, r) => {
	planches(g, 768, 560, "#e6d2a8", r, 4);
	ecrit(g, "BALLONS :", 384, 110, `900 92px ${CAPS}`, "#1e1a18", 680); ecrit(g, "AU FEU.", 384, 220, `900 104px ${CAPS}`, "#c0241a", 680);
	ecrit(g, "SANS REGARDER.", 384, 340, `bold 76px ${MAIN}`, "#1e1a18", 700);
	g.strokeStyle = "#1e1a18"; g.lineWidth = 12; g.beginPath(); g.ellipse(384, 455, 90, 46, 0, 0, 7); g.stroke(); g.fillStyle = "#1e1a18"; g.beginPath(); g.arc(384, 455, 24, 0, 7); g.fill();
	g.strokeStyle = "#c0241a"; g.lineWidth = 16; g.beginPath(); g.moveTo(270, 400); g.lineTo(498, 510); g.stroke();
});
/** Tableau « VUE MER » accroché dans la chambre vue sur mur (rêve de paysage). */
export const texTableau = () => toileDP("dp-tableau", 512, 384, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 230); d.addColorStop(0, "#5aa8f0"); d.addColorStop(1, "#cfe8ff"); g.fillStyle = d; g.fillRect(0, 0, 512, 230);
	g.fillStyle = "#ffe07a"; g.beginPath(); g.arc(390, 90, 40, 0, 7); g.fill();
	g.fillStyle = "#2a7ac8"; g.fillRect(0, 230, 512, 154); g.fillStyle = "#f2e2b0"; g.beginPath(); g.moveTo(0, 384); g.lineTo(0, 300); g.quadraticCurveTo(220, 270, 512, 340); g.lineTo(512, 384); g.fill();
	g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 4; for (let i = 0; i < 9; i++) {g.beginPath(); g.moveTo(30 + i * 55, 250 + (i % 3) * 12); g.lineTo(60 + i * 55, 250 + (i % 3) * 12); g.stroke();}
});

// ================================================================ panneaux posés
/** Boîte à UV 0…1 par face (une texture de texte couvre toute la face, contrairement à `boite` à UV monde). */
const boiteUV = (w: number, h: number, d: number) => memoG(`dp-buv${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
/** Panneau rectangulaire texturé (face +z), avec cadre de bois et deux clous ; `w` × `h`. */
export const Panneau: React.FC<{tex: () => THREE.Texture; cle: string; p: V3; ry?: number; rx?: number; rz?: number; w: number; h: number; cadre?: boolean}> = ({tex, cle, p, ry = 0, rx = 0, rz = 0, w, h, cadre = true}) => (
	<group position={p} rotation={[rx, ry, rz]}>
		<mesh geometry={boiteUV(w, h, 0.1)} material={[MDP.bois(), MDP.bois(), MDP.bois(), MDP.bois(), matTex(cle, tex()), MDP.bois()]} castShadow receiveShadow />
		{cadre && <>{[-1, 1].map((s) => <mesh key={s} geometry={boite(w + 0.2, 0.12, 0.16)} material={MDP.bois()} position={[0, s * (h / 2 + 0.04), 0]} />)}</>}
	</group>
);

// ================================================================ grande porte
export const PORTE = {
	/** charnières (monde) : battant gauche en x −4, droit en x +4, plan des battants z 46,35 ; ouverture 8 × 12 */
	charniere: 4, z: 46.35, h: 11.9, ep: 0.5,
	/** pancarte sur le battant gauche (face côté ville, −z) : centre monde porte fermée */
	pancarte: [-1.75, 7.2, 46.03] as V3,
	/** poutre de barrage en place (centre), et posée contre le mur quand on l'enlève */
	poutre: [0, 5.4, 45.75] as V3, poutreRangee: [7.4, 0.6, 44.6] as V3,
};
const lotBattant = (cote: -1 | 1) => {
	const l = new Lot(), W = 4, H = PORTE.h, e = PORTE.ep, s = -cote; // s = sens du battant depuis la charnière (gauche : +x)
	l.box(MDP.boisPorte(), [s * W / 2, H / 2, 0], [W - 0.04, H, e]);
	for (const y of [1.6, 5.4, 9.4, 11.1]) l.box(MDP.fer(), [s * W / 2, y, -e / 2 - 0.04], [W - 0.1, 0.42, 0.08]);
	for (const y of [1.6, 5.4, 9.4, 11.1]) l.box(MDP.fer(), [s * W / 2, y, e / 2 + 0.04], [W - 0.1, 0.42, 0.08]);
	// clous : lignes sur les bandes et grille sur le panneau, des deux côtés
	const geoClou = memoG("dp-clou", () => new THREE.SphereGeometry(0.075, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(-Math.PI / 2));
	for (const fz of [-1, 1]) {
		for (const y of [1.6, 5.4, 9.4, 11.1]) for (let k = 0; k < 9; k++) l.add(MDP.clou(), geoClou, [s * (0.25 + k * 0.44), y, fz * (e / 2 + 0.08)], [0, fz > 0 ? 0 : Math.PI, 0]);
		for (let yy = 2.6; yy < 10.8; yy += 0.95) for (let k = 0; k < 4; k++) if (Math.abs(yy - 5.4) > 0.5 && Math.abs(yy - 9.4) > 0.5) l.add(MDP.clou(), geoClou, [s * (0.6 + k * 0.95), yy, fz * (e / 2 + 0.01)], [0, fz > 0 ? 0 : Math.PI, 0]);
	}
	// anneau et heurtoir côté ville, gonds
	l.add(MDP.fer(), memoG("dp-anneau", () => new THREE.TorusGeometry(0.34, 0.06, 6, 16)), [s * 3.3, 4.6, -e / 2 - 0.12]);
	for (const y of [1.6, 9.4]) l.add(MDP.fer(), cylindre(0.13, 0.13, 0.9, 8), [0, y, 0]);
	return l.fusion();
};
const LOTS_BATTANTS: Record<string, {m: THREE.Material; g: THREE.BufferGeometry}[]> = {};
const battant = (c: -1 | 1) => (LOTS_BATTANTS[c] ??= lotBattant(c));

/** Les deux battants cloutés de la grande porte (monde), pancarte et plaque SORTIE, poutre de barrage ; `ouvert` 0…1 (1 = 92°, vers l'intérieur −z), `poutre` 0…1 (1 = en place, 0 = posée contre le mur), `pancarte`. */
export const PorteVilleDP: React.FC<{ouvert?: number; poutre?: number; pancarte?: boolean}> = ({ouvert = 0, poutre = 1, pancarte = true}) => {
	const a = rad(92) * cl(ouvert), P = PORTE;
	const pr = cl(poutre), pp: V3 = [P.poutreRangee[0] + (P.poutre[0] - P.poutreRangee[0]) * pr, P.poutreRangee[1] + (P.poutre[1] - P.poutreRangee[1]) * pr, P.poutreRangee[2] + (P.poutre[2] - P.poutreRangee[2]) * pr];
	return (
		<group>
			<group position={[-P.charniere, 0, P.z]} rotation={[0, a, 0]}>
				<Maillages lot={battant(-1)} />
				{pancarte && <Panneau tex={texPancarte} cle="pancarte" p={[P.pancarte[0] + P.charniere, P.pancarte[1], -P.ep / 2 - 0.07]} ry={Math.PI} rz={0.02} w={3.3} h={1.8} />}
			</group>
			<group position={[P.charniere, 0, P.z]} rotation={[0, -a, 0]}>
				<Maillages lot={battant(1)} />
				<Panneau tex={texSortie} cle="sortie" p={[-1.9, 4.2, -P.ep / 2 - 0.06]} ry={Math.PI} rz={-0.05} w={1.5} h={0.6} cadre={false} />
			</group>
			{/* supports de la poutre (fixés au mur de chaque côté de l'ouverture) et poutre */}
			{[-1, 1].map((s) => <mesh key={s} geometry={boite(0.6, 0.9, 0.8)} material={MDP.fer()} position={[s * 4.45, P.poutre[1], 45.75]} castShadow />)}
			<mesh geometry={boite(10.2, 0.75, 0.7)} material={MDP.bois()} position={pp} rotation={[0, pr < 1 ? 0.35 * (1 - pr) : 0, pr < 1 ? -1.35 * (1 - pr) : 0]} castShadow receiveShadow />
		</group>
	);
};

// ================================================================ dix dalles
export const DALLES = {z: (i: number) => 49 + 2.2 * i, cote: 1.6};
const texDalle = () => toileDP("dp-dalle", 512, 512, (g, r) => {
	g.fillStyle = "#eeebe2"; g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 2600; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "120,115,105" : "255,255,250"},${0.05 + r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4);}
	const usure = g.createRadialGradient(256, 270, 40, 256, 270, 250); usure.addColorStop(0, "rgba(150,140,120,0.22)"); usure.addColorStop(1, "rgba(150,140,120,0)"); g.fillStyle = usure; g.fillRect(0, 0, 512, 512);
	g.strokeStyle = "rgba(90,85,75,0.5)"; g.lineWidth = 2; for (let k = 0; k < 3; k++) {g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let j = 0; j < 6; j++) {x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y);} g.stroke();}
	g.fillStyle = "rgba(80,110,60,0.45)"; for (let i = 0; i < 90; i++) {const bord = r() < 0.5, x = bord ? r() * 512 : (r() < 0.5 ? r() * 30 : 482 + r() * 30), y = bord ? (r() < 0.5 ? r() * 30 : 482 + r() * 30) : r() * 512; g.beginPath(); g.arc(x, y, 3 + r() * 9, 0, 7); g.fill();}
});
/** Les dix dalles blanches dans l'herbe, dehors (monde) : centre de la dalle i en (0, 0, 49 + 2,2 i), côté 1,6, légèrement tournées et enfoncées. */
export const DallesDP: React.FC<{n?: number}> = ({n = 10}) => {
	const L = useMemo(() => {const r = alea(55); return Array.from({length: 10}, (_, i) => ({x: (r() - 0.5) * 0.18, ry: (r() - 0.5) * 0.12, y: 0.03 + r() * 0.03}));}, []);
	const m = matTex("dalle", texDalle(), {rug: 0.8});
	return <>{L.slice(0, n).map((d, i) => <mesh key={i} geometry={boiteUV(DALLES.cote, 0.14, DALLES.cote)} material={[MDP.murClair(), MDP.murClair(), m, MDP.murClair(), MDP.murClair(), MDP.murClair()]} position={[d.x, d.y, DALLES.z(i + 1)]} rotation={[0, d.ry, 0]} receiveShadow castShadow />)}</>;
};

// ================================================================ mur des noms
const NOMS = ["LÉON", "MARGOT", "BASILE", "ROSE", "JULES", "CAPUCINE", "OSCAR", "LOU", "ANATOLE", "ALICE", "MARIUS", "INÈS", "GASPARD", "JEANNE", "THÉO", "CLARA", "VICTOR", "ZOÉ", "ÉMILE", "LUCIE",
	"ARTHUR", "NORA", "FÉLIX", "ADÈLE", "HUGO", "IRIS", "LOUIS", "CHARLOTTE", "PAUL", "MAËLLE", "SIMON", "ÉLISE", "ANDRÉ", "LÉNA", "MAXIME", "OLGA", "ROBIN", "AGATHE", "NOÉ", "SUZANNE",
	"BRUNO", "CAMILLE", "AUGUSTIN", "MATHILDE", "ÉTIENNE", "HÉLOÏSE", "MARCEL", "JULIA", "SACHA", "PAULINE", "GABRIEL", "COLETTE", "ALBAN", "YVONNE", "LUCAS", "MARTHE", "ROMAIN", "LÉA",
	"ARMAND", "ODILE", "MILAN", "BERTHE", "TRISTAN", "SOLÈNE", "BENOÎT", "ÉVA", "RAPHAËL", "GINETTE", "NATHAN", "AURORE", "GUSTAVE", "MANON", "ÉLIOT", "BLANCHE", "FERNAND", "LISON", "ADRIEN", "NINA",
	"OCTAVE", "JUNE", "MAURICE", "AMÉLIE", "QUENTIN", "LISE", "GÉRARD", "TESSA", "HENRI", "MAÏA"];
/** Panneau des noms : dimensions (unités) et position de TIMO dans le panneau (u, v de 0 à 1, v depuis le bas). */
export const NOMS_DP = {w: 13, h: 7.2, y0: 0.7, timo: {u: 0.5, y: 3.0}};
const texNoms = () => toileDP("dp-noms", 2048, 1134, (g, r) => {
	g.clearRect(0, 0, 2048, 1134);
	const grave = (txt: string, x: number, y: number, px: number, frais = false) => {
		g.font = `bold ${px}px 'Copperplate', 'Trajan Pro', Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle";
		g.fillStyle = "rgba(255,248,232,0.5)"; g.fillText(txt, x + 2.5, y + 3);
		g.fillStyle = frais ? "rgba(48,40,32,0.95)" : "rgba(52,46,40,0.78)"; g.fillText(txt, x, y);
		if (frais) {g.fillStyle = "rgba(240,232,214,0.35)"; g.fillText(txt, x - 1, y - 1.5);}
	};
	grave("À NOS DISPARUS", 1024, 70, 92);
	g.fillStyle = "rgba(52,46,40,0.6)"; g.fillRect(560, 128, 928, 6);
	const yT = 1134 * (1 - (NOMS_DP.timo.y - NOMS_DP.y0) / NOMS_DP.h);
	let k = 0;
	for (let row = 0; row < 9; row++) {
		const y = 200 + row * 102; if (y > 1090) break;
		const n = 7 + (row % 2);
		for (let i = 0; i < n; i++) {
			const x = 110 + (i + (row % 2 ? 0.25 : 0.6)) * (1830 / n);
			if (Math.abs(y - yT) < 60 && Math.abs(x - 1024) < 190) continue;
			grave(NOMS[k++ % NOMS.length], x + (r() - 0.5) * 30, y + (r() - 0.5) * 10, 50 + Math.floor(r() * 14));
		}
	}
	grave("TIMO", 1024, yT, 92, true);
});
/** Bandeau de noms gravés sur la face intérieure courbe du mur (rayon 45,92), centré sur l'angle `a` (rad, 0 = +z) ; transparent hors des lettres. */
export const MurNomsDP: React.FC<{a: number}> = ({a}) => {
	const N = NOMS_DP, R = 45.92, th = N.w / R;
	const geo = memoG(`dp-noms-${a}`, () => {const g = new THREE.CylinderGeometry(R, R, N.h, 24, 1, true, a - th / 2, th); g.translate(0, N.y0 + N.h / 2, 0); return g;});
	const m = memoM("dp-noms-m", () => {const t = texNoms(); t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; return new THREE.MeshStandardMaterial({map: t, transparent: true, depthWrite: false, roughness: 0.9, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: -2});});
	return <mesh geometry={geo} material={m} receiveShadow />;
};

// ================================================================ fontaine de la place
/** Fontaine ronde (vasque de pierre à rebord, eau, colonne, coupe haute, jets qui retombent en arcs) ; centre au sol. */
export const FontaineDP: React.FC<{p?: V3; t: number}> = ({p = [0, 0, 0], t}) => {
	const lot = useMemo(() => {
		const l = new Lot(), mc = MDP.murClair();
		l.add(mc, cylindre(3.6, 3.8, 1.0, 28), [0, 0.5, 0]); l.add(mc, cylindre(3.9, 3.9, 0.22, 28), [0, 1.08, 0]);
		l.add(mc, cylindre(0.7, 0.9, 3.4, 12), [0, 1.7, 0]); l.add(mc, cylindre(1.7, 0.6, 0.55, 16), [0, 3.5, 0]); l.add(mc, cylindre(0.32, 0.4, 1.4, 10), [0, 4.3, 0]);
		l.add(mc, cylindre(0.85, 0.3, 0.38, 14), [0, 5.05, 0]); l.add(matUni("#d8a83a", 0.35, 0.7), memoG("dp-boule-fontaine", () => new THREE.SphereGeometry(0.42, 14, 10)), [0, 5.6, 0]);
		return l.fusion();
	}, []);
	const jets = memoG("dp-jets", () => {
		const gs: THREE.BufferGeometry[] = [];
		for (let k = 0; k < 8; k++) {const a = (k / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); gs.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(c * 1.5, 3.65, s * 1.5), new THREE.Vector3(c * 2.6, 4.3, s * 2.6), new THREE.Vector3(c * 3.1, 0.9, s * 3.1)), 12, 0.07, 5));}
		gs.push(new THREE.CylinderGeometry(0.09, 0.05, 1.6, 6).translate(0, 6.5, 0));
		return mergeAll(gs);
	});
	return (
		<group position={p}>
			<Maillages lot={lot} />
			<mesh geometry={memoG("dp-eau-disque", () => new THREE.CircleGeometry(3.45, 28).rotateX(-Math.PI / 2))} material={MDP.eau()} position={[0, 0.88 + Math.sin(t * 2) * 0.01, 0]} />
			<mesh geometry={memoG("dp-eau-coupe", () => new THREE.CircleGeometry(1.55, 20).rotateX(-Math.PI / 2))} material={MDP.eau()} position={[0, 3.72, 0]} />
			<mesh geometry={jets} material={MDP.jet()} />
		</group>
	);
};
const mergeAll = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)), false)!;

// ================================================================ feu aux ballons
/** Ballons crevés et noircis autour du feu (lambeaux de caoutchouc), positions locales autour du foyer. */
const lotCreves = () => {
	const l = new Lot(), r = alea(77), cols = ["#3a1a1a", "#2a2220", "#5a1a1e", "#1e1a1a", "#4a2a20"];
	for (let i = 0; i < 16; i++) {
		const a = r() * Math.PI * 2, d = 2.1 + r() * 2.6, s = 0.25 + r() * 0.25;
		l.add(matUni(cols[i % cols.length], 0.5), memoG(`dp-creve-${i % 4}`, () => {const g = new THREE.IcosahedronGeometry(1, 1); const p = g.getAttribute("position") as THREE.BufferAttribute, q = alea(i % 4 + 3); for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (0.7 + q() * 0.6), p.getY(k) * 0.3, p.getZ(k) * (0.7 + q() * 0.6)); g.computeVertexNormals(); return g;}), [Math.cos(a) * d, s * 0.25, Math.sin(a) * d], [0, r() * 6, 0], [s, s, s]);
		l.add(matUni("#d8d0c0", 0.9), boite(0.03, 0.03, 0.6 + r() * 0.8), [Math.cos(a) * (d + 0.3), 0.02, Math.sin(a) * (d + 0.3)], [0, r() * 6, 0]);
	}
	return l.fusion();
};
let LOT_CREVES: ReturnType<typeof lotCreves> | null = null;
/** Foyer où l'on brûle les ballons : cercle de pierres noircies, bûches, braises, flammes vivantes (`Feu5` colonne + flammes), lumière chaude ;
 *  ballons crevés noircis tout autour ; seau de sable. Origine au centre du foyer, au sol. `allume` 0…1, `lumiere` (intensité de la vraie lumière). */
export const FeuBallonsDP: React.FC<{p: V3; t: number; allume?: number; lumiere?: number; creves?: boolean}> = ({p, t, allume = 1, lumiere = 60, creves = true}) => {
	const lot = useMemo(() => {
		const l = new Lot(), r = alea(31);
		for (let i = 0; i < 14; i++) {const a = (i / 14) * Math.PI * 2, s = 0.55 + r() * 0.2; l.add(matUni(nuance("#5a5652", 0.8 + r() * 0.4), 0.95), memoG(`dp-galet-${i % 3}`, () => new THREE.IcosahedronGeometry(1, 0)), [Math.cos(a) * 1.55, s * 0.4, Math.sin(a) * 1.55], [r(), r() * 6, r()], [s, s * 0.7, s]);}
		l.add(MDP.cendre(), cylindre(1.3, 1.3, 0.12, 16), [0, 0.06, 0]);
		for (let i = 0; i < 6; i++) {const a = (i / 6) * Math.PI * 2; l.add(MDP.bois(), cylindre(0.16, 0.2, 2.2, 7), [Math.cos(a) * 0.45, 0.6, Math.sin(a) * 0.45], [Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6 + Math.PI / 2 * 0]);}
		for (let i = 0; i < 9; i++) l.add(MDP.braise(), memoG("dp-braise", () => new THREE.IcosahedronGeometry(0.18, 0)), [(r() - 0.5) * 1.6, 0.16, (r() - 0.5) * 1.6]);
		// seau de sable et pelle
		l.add(matUni("#7a2a20", 0.5, 0.4), cylindre(0.42, 0.34, 0.8, 12), [3.4, 0.4, -1.6]); l.add(matUni("#d8c08a", 0.95), cylindre(0.38, 0.38, 0.05, 12), [3.4, 0.76, -1.6]);
		return l.fusion();
	}, []);
	LOT_CREVES ??= lotCreves();
	const vac = 1 + Math.sin(t * 9) * 0.06 + Math.sin(t * 15.7) * 0.04;
	return (
		<group position={p}>
			<Maillages lot={lot} />
			{creves && <Maillages lot={LOT_CREVES} />}
			{allume > 0.02 && <>
				<Feu5 p={[0, 0.2, 0]} age={4 + t} dur={1e5} forme="colonne" s={0.38 * allume} long={4} seed={3} lumiere={0} />
				{[0, 1, 2, 3].map((k) => <Flamme key={k} p={[Math.cos(k * 1.7) * 0.4, 0.4, Math.sin(k * 1.7) * 0.4]} s={3.4 - k * 0.5} t={t} g={k * 1.3} couleur="#ff9a30" />)}
				<Halo p={[0, 1.6, 0]} c="#ff9040" s={5.5 * allume} o={0.4} />
				<Point p={[0, 2.6, 0]} c="#ff8a3a" i={lumiere * allume * vac} portee={24} />
			</>}
		</group>
	);
};

// ================================================================ chambre « vue sur mur »
/** Volet intérieur à persiennes (panneau 1,1 × 2,4) peint ; charnière à l'origine, s'étend vers `sens` x. */
const matPersienne = (c: string) => memoM(`dp-pers-${c}`, () => matJeu(`dp-persienne-${c}`, {couleur: persienneCv(c), relief: normale(persienneCv("#808080", true), 2)}, [1.1, 2.4], {rug: 0.7}));
const persCache = new Map<string, HTMLCanvasElement>();
const persienneCv = (c: string, relief = false) => {
	const k = c + relief; let cv = persCache.get(k);
	if (!cv) {cv = document.createElement("canvas"); cv.width = 128; cv.height = 280; const g = cv.getContext("2d")!; g.fillStyle = relief ? "#909090" : c; g.fillRect(0, 0, 128, 280);
		for (let y = 22; y < 262; y += 14) {g.fillStyle = relief ? "#505050" : nuance(c, 0.7); g.fillRect(14, y, 100, 4); g.fillStyle = relief ? "#c8c8c8" : nuance(c, 1.15); g.fillRect(14, y - 4, 100, 3);}
		g.fillStyle = relief ? "#d0d0d0" : nuance(c, 0.85); g.fillRect(0, 0, 12, 280); g.fillRect(116, 0, 12, 280); g.fillRect(0, 0, 128, 14); g.fillRect(0, 266, 128, 14); g.fillRect(0, 134, 128, 12);
		persCache.set(k, cv);}
	return cv;
};
export const VUE_MUR = {
	/** repère local de l'immeuble (origine au pied du mur, +z vers le centre de la ville, x le long du mur) : chambre x ±3,3, z 0,95…7,25, plancher y 5, plafond y 10,6 ;
	 *  fenêtre au mur du fond (z 0,6–0,95, vers le mur de la ville) x ±1,1, appui y 6,3, haut y 9,3 ; façade côté rue à z 7,6 (agence, porte). */
	plancher: 5, plafond: 10.6, X: 3.3, z0: 0.95, z1: 7.25, fenetre: {w: 2.2, y0: 6.3, y1: 9.3},
	/** place du couple (local) devant la fenêtre, et caméra sûre de la chambre */
	couple: [[-1.5, 5, 2.4], [1.5, 5, 2.4]] as V3[], camera: [0, 9.7, 7.1] as V3,
};
/** Intérieur de la chambre (repère local de l'immeuble) : papier peint, parquet, plafond, plafonnier, canapé, plante, longue-vue pointée sur le
 *  mur, tableau « mer », volets intérieurs à persiennes `volets` 0…1 (1 = ouverts à 100°), vitre claire. */
export const ChambreVueMurDP: React.FC<{volets?: number; t: number; lampe?: number; lunette?: boolean}> = ({volets = 1, t, lampe = 1, lunette = true}) => {
	const V = VUE_MUR, F = V.fenetre;
	const lot = useMemo(() => {
		const l = new Lot(), pp = matJeu("dp-papier", {couleur: papierCv(), relief: normale(papierCv(true), 1)}, [1.6, 1.6], {rug: 0.9}), par = matJeu("dp-parquet", bois2("dp-parquet", "#b8844e", 8, 512, false), 2.4, {rug: 0.6});
		const H = V.plafond - V.plancher, W = 2 * V.X, D = V.z1 - V.z0, yc = V.plancher + H / 2, zc = (V.z0 + V.z1) / 2;
		l.box(par, [0, V.plancher + 0.02, zc], [W, 0.04, D]);
		l.box(matUni("#f4efe4", 0.9), [0, V.plafond - 0.02, zc], [W, 0.04, D]);
		l.box(pp, [-V.X + 0.02, yc, zc], [0.04, H, D]); l.box(pp, [V.X - 0.02, yc, zc], [0.04, H, D]); l.box(pp, [0, yc, V.z1 - 0.02], [W, H, 0.04]);
		// mur du fond percé de la fenêtre (4 morceaux)
		const zf = V.z0 + 0.02;
		l.box(pp, [-(V.X + F.w / 2) / 2, yc, zf], [V.X - F.w / 2, H, 0.04]); l.box(pp, [(V.X + F.w / 2) / 2, yc, zf], [V.X - F.w / 2, H, 0.04]);
		l.box(pp, [0, (V.plancher + F.y0) / 2, zf], [F.w, F.y0 - V.plancher, 0.04]); l.box(pp, [0, (F.y1 + V.plafond) / 2, zf], [F.w, V.plafond - F.y1, 0.04]);
		// encadrement, appui, croisillons
		const bl = MDP.blanc();
		l.box(bl, [0, F.y0 - 0.06, V.z0 + 0.12], [F.w + 0.5, 0.12, 0.34]); l.box(bl, [0, F.y1 + 0.06, V.z0 + 0.06], [F.w + 0.3, 0.12, 0.14]);
		for (const s of [-1, 1]) l.box(bl, [s * (F.w / 2 + 0.06), (F.y0 + F.y1) / 2, V.z0 + 0.06], [0.12, F.y1 - F.y0, 0.14]);
		l.box(bl, [0, (F.y0 + F.y1) / 2, V.z0 - 0.15], [0.07, F.y1 - F.y0, 0.07]); l.box(bl, [0, F.y0 + (F.y1 - F.y0) * 0.62, V.z0 - 0.15], [F.w, 0.07, 0.07]);
		// plinthes
		for (const s of [-1, 1]) l.box(bl, [s * (V.X - 0.06), V.plancher + 0.2, zc], [0.08, 0.4, D]);
		// canapé (contre le mur de gauche), table basse, plante, longue-vue sur trépied pointée vers la fenêtre
		const tissu = matUni("#d8584a", 0.9);
		l.box(tissu, [-2.4, V.plancher + 0.55, 4.6], [1.5, 1.1, 3.4]); l.box(tissu, [-3.0, V.plancher + 1.3, 4.6], [0.5, 1.6, 3.4]);
		for (const s of [-1, 1]) l.box(tissu, [-2.4, V.plancher + 0.95, 4.6 + s * 1.6], [1.5, 0.9, 0.35]);
		l.box(matUni("#f2d24a", 0.9), [-2.5, V.plancher + 1.3, 3.8], [0.6, 0.6, 0.3], [0, 0, 0.3]);
		l.box(MDP.boisClair(), [-0.6, V.plancher + 0.75, 5.0], [1.6, 0.1, 1.0]); for (const s of [-1, 1]) for (const u of [-1, 1]) l.box(MDP.bois(), [-0.6 + s * 0.7, V.plancher + 0.35, 5.0 + u * 0.4], [0.08, 0.7, 0.08]);
		l.add(MDP.terre(), cylindre(0.4, 0.3, 0.8, 10), [2.6, V.plancher + 0.4, 5.9]);
		for (let i = 0; i < 9; i++) {const a = i * 0.7; l.add(matUni(i % 2 ? "#3a8a3a" : "#4aa04a", 0.8), memoG("dp-feuille", () => new THREE.ConeGeometry(0.22, 1.6, 4)), [2.6 + Math.cos(a) * 0.2, V.plancher + 1.5, 5.9 + Math.sin(a) * 0.2], [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5]);}
		for (let k = 0; lunette && k < 3; k++) {const a = k * 2.1; l.add(MDP.fer(), cylindre(0.03, 0.03, 1.9, 5), [1.9 + Math.cos(a) * 0.35, V.plancher + 0.9, 2.8 + Math.sin(a) * 0.35], [Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2]);}
		if (lunette) l.add(matUni("#c8a040", 0.3, 0.8), cylindre(0.12, 0.17, 1.4, 12), [1.9, V.plancher + 1.95, 2.55], [Math.PI / 2 - 0.12, 0, 0]);
		return l.fusion();
	}, [lunette]);
	const vitre = memoM("dp-vitre-claire", () => new THREE.MeshStandardMaterial({color: "#d8ecff", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.14, depthWrite: false}));
	const a = rad(100) * cl(volets), mp = matPersienne("#3a74c0");
	return (
		<group>
			<Maillages lot={lot} />
			<mesh geometry={boite(F.w, F.y1 - F.y0, 0.03)} material={vitre} position={[0, (F.y0 + F.y1) / 2, V.z0 - 0.15]} />
			{[-1, 1].map((s) => <group key={s} position={[s * F.w / 2, (F.y0 + F.y1) / 2, V.z0 + 0.1]} rotation={[0, s * a, 0]}>
				<mesh geometry={boite(F.w / 2 - 0.02, F.y1 - F.y0 - 0.04, 0.06)} material={mp} position={[-s * (F.w / 4), 0, 0.04]} castShadow />
				<mesh geometry={boite(0.06, 0.18, 0.1)} material={matUni("#d8b040", 0.3, 0.8)} position={[-s * (F.w / 2 - 0.15), 0, 0.12]} />
			</group>)}
			<Panneau tex={texTableau} cle="tableau" p={[V.X - 0.08, V.plancher + 2.6, 4.4]} ry={-Math.PI / 2} w={1.9} h={1.4} />
			<mesh geometry={cylindre(0.45, 0.2, 0.35, 14)} material={matUni("#f6e8c8", 0.5, 0, 0.9)} position={[0, V.plafond - 0.45, 4.1]} />
			<Point p={[0, V.plafond - 0.9, 4.2]} c="#ffd6a0" i={9 * lampe} portee={10} />
		</group>
	);
};
const papierCache: Record<string, HTMLCanvasElement> = {};
const papierCv = (relief = false) => {
	const k = relief ? "r" : "c"; if (papierCache[k]) return papierCache[k];
	const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d")!;
	g.fillStyle = relief ? "#808080" : "#f3e2b8"; g.fillRect(0, 0, 256, 256);
	if (!relief) {g.fillStyle = "#e8c98a"; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 18, 256); g.fillStyle = "#d86a5a"; for (let y = 32; y < 256; y += 64) for (let x = 41; x < 256; x += 64) {g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill();}}
	papierCache[k] = cv; return cv;
};
// enduit réexporté pour les façades de l'immeuble
export {enduit, matLumi};
