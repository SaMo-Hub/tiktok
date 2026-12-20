// Décors de « La deuxième vie » (Anime Cube, a28, 17/12/2026 ; bible : episodes/serie-deuxieme-vie.md). Même monde de fantasy
// que « La flamme blanche », mais d'autres repères et une autre palette (pas le même village ni la même salle) :
//  - `TroneDV`   : salle du trône du palais (flash-back du couronnement) : marbre crème et or, tapis cramoisi, colonnade, estrade à
//                  cinq marches, trône sous baldaquin, vitraux, nobles et gardes en or, GRAND CRISTAL suspendu (revient en partie 4).
//  - `ChambreDV` : chambre de Kael et Lina à l'aube : petite pièce chaulée, deux lits, lumière bleue froide par une lucarne,
//                  dessins au charbon de Lina sur le mur.
//  - `PlaceDV`   : place du cristal (cérémonie des rangs) : maisons à enduits roses et ocre et toits de tuiles, pavés chauds,
//                  cristal de rang géant sur socle (`couleur` neutre | gris | bleu | or, `k` = flash du verdict), fontaine, estrade,
//                  échoppe de la boulangère (balai), guirlandes aux couleurs des rangs, foule ; palais aux toits d'or au loin.
//  - `MineDV`, `CaserneDV`, `EscalierDV` : vignettes des trois rangs (gris, bleu, or).
// Chaque lieu est posé à son origine (`DV.<lieu>.O`), filmable sous tous les angles, et a son réglage de lumière `ECL_DV.<lieu>`.
// Contrôle : composition `TestDeuxiemeVie` (src/t4/TestDeuxiemeVie.tsx) → outils/planche_dv_decors.py → out/t4/deuxieme-vie/decors.jpg.
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Flamme, Vitrail} from "./Decor4";
import {ADDITIF, Banniere4, Collines, Faisceau, Foule, Halo, Lot, Maillages, Nuages, Place, Point, Poussiere, Rayon, Rosace4, Torche, Tour, boite, cadreOgive, cylindre, murPerce, rad} from "./Archi4";
import {alea} from "./Tex4";
import {bois2, damier2, dalles2, enduit, matJeu, matLumi, matUni, pierre2, rayure, tuiles} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {Perso4, usePret4} from "./Perso4";
import {gardeRoyal, mineur, soldat} from "./TroupeDeuxiemeVie";
import {figurant} from "./Troupe4";
import type {Expr} from "./Visage4";

type P = Partial<Eclairage4Props>;
/** Origines (repère monde) et repères utiles pour filmer (coordonnées LOCALES du lieu). */
export const DV = {
	trone: {O: [21000, 0, 0] as V3, X: 20, Z0: -48, Z1: 30, H: 34, estrade: 2.5, trone: [0, 2.5, -41.5] as V3, couronnement: [0, 2.5, -36] as V3, cristal: [0, 25, -8] as V3},
	chambre: {O: [22000, 0, 0] as V3, X: 7, Z: 5.5, H: 7.2, litKael: [-5, 0, -0.6] as V3, litLina: [5.2, 0, -1.4] as V3, lucarne: [-1.2, 3.6] as [number, number]},
	place: {O: [23000, 0, 0] as V3, cristal: [0, 0, -8] as V3, fontaine: [10, 0, 4] as V3, estrade: [0, 0, -21] as V3, echoppe: [-23, 0, 15] as V3, arene: 16},
	mine: {O: [24000, 0, 0] as V3, W: 7.5, H: 6.6},
	caserne: {O: [25000, 0, 0] as V3, table: [0, 0, -4] as V3},
	escalier: {O: [26000, 0, 0] as V3, marches: 24, giron: 1.3, haut: 0.5},
};
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// ================================================================ accessoires tenus (balai de la boulangère, pioche de mineur)
/** Balai de paille (à tenir en `objetD` : manche le long de l'avant-bras, paille vers le bas). */
export const Balai: React.FC<{p?: V3; r?: V3}> = ({p = [0, -0.4, 0], r = [0, 0, 0]}) => (
	<group position={p} rotation={r}>
		<mesh geometry={cylindre(0.07, 0.08, 5.2, 8)} material={matUni("#8a5a2e", 0.8)} position={[0, 0.6, 0]} castShadow />
		<mesh geometry={cylindre(0.16, 0.16, 0.25, 8)} material={matUni("#6a3a2a", 0.7)} position={[0, -1.95, 0]} castShadow />
		<mesh geometry={cylindre(0.2, 0.62, 1.3, 9)} material={matJeu("dv-paille", bois2("dv-paille", "#d8b25a", 14), [0.4, 1.3], {rug: 1})} position={[0, -2.7, 0]} castShadow />
	</group>
);
/** Pioche (fer gris, manche de bois). */
export const Pioche: React.FC<{p?: V3; r?: V3}> = ({p = [0, -0.4, 0], r = [0, 0, 0]}) => (
	<group position={p} rotation={r}>
		<mesh geometry={cylindre(0.07, 0.08, 3.4, 8)} material={matUni("#7a5230", 0.8)} position={[0, 0.4, 0]} castShadow />
		<mesh geometry={boite(2.2, 0.22, 0.22)} material={matUni("#5a5a62", 0.45, 0.7)} position={[0, 2.05, 0]} castShadow />
		{[-1, 1].map((k) => <mesh key={k} geometry={cylindre(0.01, 0.13, 0.6, 6)} material={matUni("#5a5a62", 0.45, 0.7)} position={[k * 1.35, 2.0, 0]} rotation={[0, 0, k * -Math.PI / 2 - k * 0.25]} />)}
	</group>
);

// ================================================================ cristal (taillé à facettes) : sert au cristal de rang et au cristal suspendu
const geoCristal = (r: number, h: number, n = 6) => {
	const pts = [[0, -h * 0.16], [r * 0.82, 0], [r, h * 0.62], [r * 0.7, h * 0.84], [0, h]].map(([x, y]) => new THREE.Vector2(x, y));
	const g = new THREE.LatheGeometry(pts, n).toNonIndexed(); g.computeVertexNormals(); return g;
};
export const COULEURS_RANG = {neutre: "#c4b8f4", gris: "#70707e", bleu: "#3c84ff", or: "#ffbe2e"} as const;
export type CouleurRang = keyof typeof COULEURS_RANG;
/** Reflet du ciel et de la place pour le verre (panorama peint) : ciel bleu en haut, horizon clair, toits et foule chauds en bas,
 *  quelques taches très claires (soleil, nuages) qui font briller les facettes. */
let ENV_CRISTAL: THREE.Texture | null = null;
const envCristal = () => {
	if (ENV_CRISTAL) return ENV_CRISTAL;
	const W = 512, Hc = 256, c = document.createElement("canvas"); c.width = W; c.height = Hc;
	const g = c.getContext("2d")!, d = g.createLinearGradient(0, 0, 0, Hc);
	d.addColorStop(0, "#3a6ad8"); d.addColorStop(0.42, "#a8c8f4"); d.addColorStop(0.5, "#f4ecdc"); d.addColorStop(0.56, "#b86a44"); d.addColorStop(0.75, "#8a7a68"); d.addColorStop(1, "#4a4038");
	g.fillStyle = d; g.fillRect(0, 0, W, Hc);
	const r = alea(5);
	for (let i = 0; i < 26; i++) {const x = r() * W, y = 20 + r() * 90, Rr = 6 + r() * 20, gr = g.createRadialGradient(x, y, 0, x, y, Rr); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x - Rr, y - Rr, 2 * Rr, 2 * Rr);}
	for (let i = 0; i < 40; i++) {g.fillStyle = ["#c84a2a", "#e8c070", "#2c64d8", "#f0e6d0"][i % 4]; g.fillRect(r() * W, 132 + r() * 30, 4 + r() * 10, 3 + r() * 8);}
	const T = new THREE.CanvasTexture(c); T.mapping = THREE.EquirectangularReflectionMapping; T.colorSpace = THREE.SRGBColorSpace;
	ENV_CRISTAL = T; return T;
};
/** Verre de cristal : teinte du rang, facettes plates qui reflètent le ciel (envCristal), translucide (le cœur lumineux se voit à
 *  travers), arêtes vives ; `e` = émission (0,1 au repos : le cristal n'est jamais un bloc blanc). */
const matCristal = (c: string, e: number) => {
	const corps = new THREE.Color(c).multiplyScalar(0.55);
	return new THREE.MeshPhysicalMaterial({color: corps, emissive: c, emissiveIntensity: e, roughness: 0.04, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.02,
		envMap: envCristal(), envMapIntensity: 1.25, iridescence: 0.35, iridescenceIOR: 1.6, flatShading: true, transparent: true, opacity: 0.68, depthWrite: false, side: THREE.DoubleSide});
};
/** Grappe de cristal : un grand prisme taillé, un cœur lumineux visible à travers, éclats secondaires. `e` = émission du verre,
 *  `coeur` = force du cœur (≤ 1,6 : au-delà, la couleur sort en aplat), `lumiere` = intensité de la lumière ponctuelle. */
const Grappe: React.FC<{c: string; h: number; r: number; e: number; coeur: number; lumiere: number; portee?: number; t: number; eclats?: number; pointe?: boolean; halo?: number}> = ({c, h, r, e, coeur, lumiere, portee = 40, t, eclats = 7, pointe = false, halo = 0.3}) => {
	const geo = useMemo(() => geoCristal(r, h), [r, h]);
	const geoC = useMemo(() => geoCristal(r * 0.45, h * 0.8), [r, h]);
	const mat = useMemo(() => matCristal(c, e), [c, e]);
	const ecl = useMemo(() => {const a = alea(11); return Array.from({length: eclats}, (_, i) => ({a: (i / eclats) * Math.PI * 2 + a() * 0.5, s: 0.28 + a() * 0.25, inc: 0.35 + a() * 0.35}));}, [eclats]);
	const pul = 1 + Math.sin(t * 2.4) * 0.04;
	return (
		<group rotation={pointe ? [Math.PI, 0, 0] : [0, 0, 0]}>
			<mesh geometry={geo} material={mat} castShadow renderOrder={2} />
			<mesh geometry={geoC} material={matLumi(c, coeur * pul)} position={[0, h * 0.06, 0]} />
			{ecl.map((u, i) => <mesh key={i} geometry={geo} material={mat} position={[Math.cos(u.a) * r * 0.75, -h * 0.02, Math.sin(u.a) * r * 0.75]} rotation={[Math.sin(u.a) * u.inc, 0, -Math.cos(u.a) * u.inc]} scale={u.s} castShadow />)}
			<Halo p={[0, h * 0.5, 0]} c={c} s={h * 1.6} o={halo} />
			{lumiere > 0 && <Point p={[0, h * 0.5, r * 1.6]} c={c} i={lumiere} portee={portee} />}
		</group>
	);
};

/** Cristal de rang sur son socle (place du cristal). `couleur` = état du verdict, `k` 0…1 = flash (le cristal s'embrase et la
 *  lumière colore toute la place ; à combiner avec `flashPlace` pour l'étalonnage). Repère : socle centré en p, cristal en haut. */
export const CristalRang: React.FC<{p: V3; couleur?: CouleurRang; k?: number; t: number}> = ({p, couleur = "neutre", k = 0, t}) => {
	const c = COULEURS_RANG[couleur], kk = cl(k);
	const pierre = matJeu("dv-socle", pierre2("dv-socle", ["#b8aa98", "#c6b8a4", "#a89a88", "#d0c2ac"], "#4a4034", 3), 2, {relief: 1.2});
	const or = matUni("#d6a437", 0.3, 0.8);
	return (
		<group position={p}>
			{/* trois marches rondes, liserés d'or, trois gemmes des rangs */}
			{[[6.2, 0.5], [4.8, 1.0], [3.4, 1.5]].map(([r, y], i) => <React.Fragment key={i}>
				<mesh geometry={cylindre(r, r + 0.15, 0.5, 32)} material={pierre} position={[0, y - 0.25, 0]} castShadow receiveShadow />
				<mesh material={or} position={[0, y + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r - 0.25, r - 0.12, 48]} /></mesh>
			</React.Fragment>)}
			{(["gris", "bleu", "or"] as CouleurRang[]).map((g, i) => {const a = -Math.PI / 2 + (i - 1) * 0.55; return <mesh key={g} material={matLumi(COULEURS_RANG[g], g === couleur ? 1.2 + kk : 0.6)} position={[Math.cos(a) * 5.5, 1.02, Math.sin(a) * 5.5 * -1]} scale={[0.4, 0.2, 0.4]}><octahedronGeometry args={[1, 0]} /></mesh>;})}
			{/* pilier : fût à pans, bague d'or, griffes qui tiennent le cristal */}
			<mesh geometry={cylindre(1.5, 1.9, 2.6, 8)} material={pierre} position={[0, 2.8, 0]} castShadow receiveShadow />
			<mesh geometry={cylindre(2.0, 1.6, 0.4, 8)} material={or} position={[0, 4.2, 0]} castShadow />
			{Array.from({length: 4}, (_, i) => {const a = (i / 4) * Math.PI * 2 + 0.4; return <mesh key={i} geometry={boite(0.25, 2.2, 0.45)} material={or} position={[Math.cos(a) * 1.55, 5.0, Math.sin(a) * 1.55]} rotation={[0, -a, rad(-18)]} castShadow />;})}
			<group position={[0, 4.6, 0]}>
				<Grappe c={c} h={9 + kk * 0.3} r={1.7} e={0.1 + (couleur === "gris" ? 0.35 : couleur === "or" ? 0.45 : 0.7) * kk} coeur={0.75 + (couleur === "gris" ? 0.2 : couleur === "or" ? 0.3 : 0.6) * kk} lumiere={40 + (couleur === "gris" ? 400 : couleur === "or" ? 650 : 1000) * kk * kk} portee={60} t={t} halo={0.14 + (couleur === "or" ? 0.0 : 0.2) * kk} />
			</group>
			{kk > 0.02 && <><Halo p={[0, 9, 0]} c={c} s={22 * kk} o={(couleur === "gris" ? 0.12 : couleur === "or" ? 0.07 : 0.28) * kk} /><Rayon de={[0, 24, 0]} vers={[0, 4.6, 0]} c={c} r0={1.2} r1={2.4} o={(couleur === "gris" ? 0.3 : 0.7) * kk} /></>}
		</group>
	);
};
/** Grand cristal suspendu (salle du trône, partie 4) : prisme pointe en bas, couronne d'or et chaînes jusqu'au plafond. `k` = éveil. */
export const CristalSuspendu: React.FC<{p: V3; k?: number; t: number; plafond?: number}> = ({p, k = 0, t, plafond = 34}) => {
	const or = matUni("#d6a437", 0.3, 0.8), c = "#cbb8ff", hc = plafond - p[1];
	return (
		<group position={p}>
			<group position={[0, 4.6, 0]}><Grappe c={c} h={9} r={1.9} e={0.3 + 0.8 * k} coeur={0.9 + 0.6 * k} lumiere={30 + 300 * k} portee={40} t={t} eclats={9} pointe halo={0.2 + 0.2 * k} /></group>
			<mesh material={or} position={[0, 4.8, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[2.2, 0.28, 8, 24]} /></mesh>
			{Array.from({length: 6}, (_, i) => {const a = (i / 6) * Math.PI * 2; return <mesh key={i} geometry={boite(0.2, 1.6, 0.2)} material={or} position={[Math.cos(a) * 2.0, 5.4, Math.sin(a) * 2.0]} rotation={[Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]} />;})}
			{[0, 2, 4].map((i) => {const a = (i / 6) * Math.PI * 2, x = Math.cos(a) * 2.0, z = Math.sin(a) * 2.0, L = Math.hypot(hc - 5, 3); return <mesh key={i} geometry={cylindre(0.08, 0.08, L, 5)} material={or} position={[x * 0.5, 5 + (hc - 5) / 2, z * 0.5]} rotation={[-Math.atan2(z, hc - 5) * 0.5, 0, Math.atan2(x, hc - 5) * 0.5]} />;})}
		</group>
	);
};
/** Étalonnage du flash du verdict sur la place (à étaler par plan) : la couleur du rang teinte lumières et ombres. */
export const flashPlace = (couleur: CouleurRang, k: number, base: P = ECL_DV.place): P => {
	const c = COULEURS_RANG[couleur], kk = cl(k);
	return {...base, etal: {...base.etal, lumieres: [c, 0.05 + 0.16 * kk], ombres: [c, 0.03 + 0.07 * kk], sat: couleur === "gris" ? 0.24 - 0.5 * kk : 0.24 + 0.1 * kk}};
};

// ================================================================ guirlande (copie de LieuVillage, aux couleurs des rangs)
const Guirlande: React.FC<{a: V3; b: V3; t: number; n?: number; seed?: number; cols?: string[]; creux?: number}> = ({a, b, t, n = 14, seed = 1, cols = ["#9a9aa6", "#2c64d8", "#f0b82a", "#f4efe2", "#c8202a"], creux = 1.6}) => {
	const geo = useMemo(() => {const s = new THREE.Shape(); s.moveTo(-0.42, 0); s.lineTo(0.42, 0); s.lineTo(0, -1.0); s.closePath(); return new THREE.ShapeGeometry(s);}, []);
	const pts = Array.from({length: 24}, (_, i) => {const u = i / 23; return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * creux, a[2] + (b[2] - a[2]) * u);});
	const corde = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.035, 4), [a.join(), b.join()]);
	const ry = Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.PI / 2;
	return (<>
		<mesh geometry={corde} material={matUni("#3a3030", 0.9)} />
		{Array.from({length: n}, (_, i) => {const u = (i + 0.5) / n, y = a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * creux; return <mesh key={i} geometry={geo} material={matUni(cols[(i + seed) % cols.length], 0.8, 0, 0, true)} position={[a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u]} rotation={[Math.sin(t * 2.2 + i + seed) * 0.15, ry, 0]} castShadow />;})}
	</>);
};
/** Arbre à facettes (houppier d'automne doré, autre essence que le village de « La flamme blanche »). */
const Arbre: React.FC<{p: V3; s?: number; cols?: string[]}> = ({p, s = 1, cols = ["#c8962a", "#d8a83a", "#b07a22", "#e0b84a"]}) => (
	<group position={p} scale={s}>
		<mesh geometry={cylindre(0.35, 0.5, 3.4, 7)} material={matUni("#4a3222", 0.9)} position={[0, 1.7, 0]} castShadow />
		{[[0, 4.4, 0, 2.2], [1.2, 3.8, 0.4, 1.6], [-1.1, 3.9, -0.3, 1.7], [0.2, 5.6, 0.2, 1.5]].map(([x, y, z, r], i) =>
			<mesh key={i} material={matUni(cols[i % cols.length], 0.9)} position={[x, y, z]} scale={r} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /></mesh>)}
	</group>
);

// ================================================================ 1. salle du trône
/** Trône royal : grand dossier doré en ogive, velours cramoisi, couronne sculptée au sommet. Regarde vers +z. */
const TroneRoyal: React.FC<{p: V3}> = ({p}) => {
	const or = matUni("#dcaa3c", 0.28, 0.85), velours = matJeu("dv-velours", enduit("dv-velours", "#8a1022"), 2, {rug: 0.95});
	return (
		<group position={p}>
			<mesh geometry={boite(3.6, 2.4, 3.0)} material={or} position={[0, 1.2, 0]} castShadow receiveShadow />
			<mesh geometry={boite(3.1, 0.55, 2.7)} material={velours} position={[0, 2.65, 0.1]} castShadow />
			<mesh geometry={cadreOgive(3.0, 6.4, 1.4, 0.45, 0.55)} material={or} position={[0, 2.4, -1.3]} castShadow />
			<mesh geometry={boite(2.6, 6.6, 0.3)} material={velours} position={[0, 5.9, -1.25]} />
			<mesh geometry={boite(3.8, 9.6, 0.45)} material={or} position={[0, 4.8, -1.65]} castShadow />
			{[-1, 1].map((k) => <React.Fragment key={k}>
				<mesh geometry={boite(0.5, 1.3, 2.8)} material={or} position={[k * 1.75, 3.3, 0]} castShadow />
				<mesh material={or} position={[k * 1.75, 4.1, 1.2]}><sphereGeometry args={[0.32, 10, 8]} /></mesh>
				<mesh material={or} position={[k * 1.7, 10.3, -1.6]} castShadow><coneGeometry args={[0.3, 1.5, 6]} /></mesh>
			</React.Fragment>)}
			{/* couronne au sommet du dossier */}
			<mesh geometry={cylindre(1.0, 0.9, 0.7, 10, true)} material={or} position={[0, 10.2, -1.6]} />
			{Array.from({length: 5}, (_, i) => <mesh key={i} material={or} position={[-0.8 + i * 0.4, 10.85, -1.6 + (i % 2 ? -0.3 : 0.3) * 0]}><coneGeometry args={[0.16, 0.7, 4]} /></mesh>)}
			<mesh material={matLumi("#e8303a", 1.1)} position={[0, 10.2, -0.95]} scale={[0.22, 0.3, 0.1]}><octahedronGeometry args={[1, 0]} /></mesh>
		</group>
	);
};
/** Couleurs ternes de village pour le fond de la foule (silhouettes). */
const FOULE_TERNE = ["#5a4e44", "#4a4a50", "#6a5a46", "#3e4450", "#5c4a3c", "#545048", "#463e3a", "#6a6258"];
const NOBLES = ["#7a1a2a", "#4a1a5a", "#1a3a5a", "#2a4a2a", "#b8902a", "#5a2a1a", "#2a2a4a", "#8a5a1a", "#e8dcc0"];
export const TroneDV: React.FC<{t: number; cristalK?: number; gardes?: boolean; foule?: boolean}> = ({t, cristalK = 0, gardes = true, foule = true}) => {
	const {X, Z0, Z1, H, estrade: E} = DV.trone, Pz = Z1 - Z0, ZC = (Z0 + Z1) / 2;
	const COL = [-40, -30, -20, -10, 0, 10, 20];
	const lots = useMemo(() => {
		const mur = matJeu("dv-tr-mur", pierre2("dv-tr-mur", ["#d8ccb4", "#e2d6c0", "#cfc2a8", "#e8dcc6", "#c8bba0"], "#8a7a5a", 6), 6, {relief: 1.0});
		const marbre = matJeu("dv-tr-marbre", pierre2("dv-tr-marbre", ["#f0ead8", "#e8e0cc", "#f6f0e2", "#e2d8c2"], "#b8a888", 2), 3, {rug: 0.35});
		const or = matUni("#d6a437", 0.3, 0.8), bord = matUni("#6a1220", 0.85);
		const plafond = matJeu("dv-tr-plafond", bois2("dv-tr-plafond", "#5a1a1e", 6, 512, false), 6, {rug: 0.9});
		const l = new Lot(), env = new Lot();
		for (const c of [-1, 1]) env.box(mur, [c * (X + 0.6), H / 2, ZC], [1.2, H, Pz]);
		env.add(mur, murPerce(2 * X, H, 1.2), [0, 0, Z0 - 0.6]);
		env.add(mur, murPerce(2 * X, H, 1.2, [{x: 0, y: 0, w: 9, h: 12, k: 1.4}]), [0, 0, Z1 + 0.6]);
		// plafond à caissons : panneaux cramoisis, poutres d'or croisées
		env.add(plafond, boite(2 * X, 0.6, Pz), [0, H, ZC]);
		for (let x = -X + 5; x < X; x += 5) env.box(or, [x, H - 0.6, ZC], [0.6, 0.8, Pz]);
		for (let z = Z0 + 5; z < Z1; z += 5) env.box(or, [0, H - 0.6, z], [2 * X, 0.8, 0.6]);
		// corniche d'or et frise sous le plafond, plinthe
		for (const c of [-1, 1]) {env.box(or, [c * (X - 0.3), H - 3, ZC], [0.6, 0.6, Pz]); l.box(bord, [c * (X - 0.25), 0.6, ZC], [0.5, 1.2, Pz]);}
		// colonnade de marbre (base, fût, chapiteau d'or) à x = ±13, pilastres contre les murs
		for (const z of COL) for (const c of [-1, 1]) {
			l.add(marbre, boite(3.2, 1.2, 3.2), [c * 13, 0.6, z]); l.add(marbre, cylindre(1.15, 1.25, H - 6, 16), [c * 13, (H - 6) / 2 + 1.2, z]);
			l.add(or, cylindre(1.7, 1.2, 1.4, 16), [c * 13, H - 4.1, z]); l.add(or, boite(3.4, 0.6, 3.4), [c * 13, H - 3.1, z]); l.add(or, cylindre(1.4, 1.4, 0.3, 16), [c * 13, 1.35, z]);
			l.box(marbre, [c * (X - 0.4), H / 2, z], [0.8, H, 2.4]);
		}
		// architraves d'or entre les colonnes
		for (const c of [-1, 1]) l.box(or, [c * 13, H - 2.6, ZC - 9], [1.6, 0.9, 62]);
		// estrade à cinq marches, tapis qui la monte
		for (let i = 0; i < 5; i++) l.box(marbre, [0, (i + 0.5) * (E / 5), -38 - i * 0.6 + 3], [26 - i * 2, E / 5, 16 - i * 1.6 + 6]);
		for (let i = 0; i < 5; i++) l.box(or, [0, (i + 1) * (E / 5) + 0.01, -38 - i * 0.6 + 3 + (16 - i * 1.6 + 6) / 2 - 0.05], [26 - i * 2, 0.04, 0.12]);
		// baldaquin : 4 poteaux d'or, ciel de lit cramoisi frangé d'or
		for (const [x, z] of [[-4.2, -44.5], [4.2, -44.5], [-4.2, -38.8], [4.2, -38.8]]) l.add(or, cylindre(0.28, 0.32, 13, 10), [x, E + 6.5, z]);
		l.box(bord, [0, E + 13.4, -41.6], [9.6, 1.0, 6.8]); l.box(or, [0, E + 12.85, -41.6], [9.9, 0.25, 7.1]); l.box(or, [0, E + 14.0, -41.6], [10, 0.3, 7.2]);
		return {obj: l.fusion(), env: env.fusion()};
	}, []);
	const sol = matJeu("dv-tr-sol", damier2("dv-tr-sol", "#b88a3a", "#f0e6d0"), 5, {rug: 0.3, relief: 0.6});
	const tapis = matJeu("dv-tr-tapis", enduit("dv-tr-tapis", "#9a1424"), 3, {rug: 0.95}), or = matUni("#d6a437", 0.3, 0.8);
	const placesNobles = useMemo(() => {
		const r = alea(41), pl: Place[] = [];
		for (const c of [-1, 1]) for (let z = -28; z < 24; z += 1.9) for (let k = 0; k < 3; k++) {if (r() < 0.12) continue; pl.push({x: c * (6.6 + k * 1.9 + (r() - 0.5) * 0.4), y: 0, z: z + (r() - 0.5) * 0.6, lacet: -c * Math.PI / 2 + (r() - 0.5) * 0.6});}
		for (const c of [-1, 1]) for (let z = -34; z < 24; z += 2.0) for (let k = 0; k < 3; k++) {if (r() < 0.3) continue; pl.push({x: c * (15 + k * 1.8), y: 0, z: z + (r() - 0.5), lacet: -c * Math.PI / 2 + (r() - 0.5) * 0.4});}
		return pl;
	}, []);
	const pret = usePret4();
	const zTapis0 = -31.5, zTapis1 = Z1;
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.env} ombre={false} />
			<mesh geometry={boite(2 * X, 0.2, Pz)} material={sol} position={[0, -0.1, ZC]} receiveShadow />
			<mesh geometry={boite(6, 0.06, zTapis1 - zTapis0)} material={tapis} position={[0, 0.03, (zTapis0 + zTapis1) / 2]} receiveShadow />
			{[-1, 1].map((c) => <mesh key={c} geometry={boite(0.35, 0.07, zTapis1 - zTapis0)} material={or} position={[c * 3.1, 0.035, (zTapis0 + zTapis1) / 2]} receiveShadow />)}
			<TroneRoyal p={DV.trone.trone} />
			{/* tentures derrière le trône, bannières à couronne aux piliers */}
			<Banniere4 p={[0, 30, Z0 + 0.8]} c="#8a1020" sym="couronne" w={10} h={22} forme="droite" t={t} bord="#e8b83a" />
			{[-1, 1].map((c) => <Banniere4 key={c} p={[c * 9, 27, Z0 + 0.8]} c="#8a1020" sym="couronne" w={4} h={14} t={t} bord="#e8b83a" />)}
			{COL.map((z, i) => [-1, 1].map((c) => <Banniere4 key={`${z}${c}`} p={[c * (X - 1.0), 25, z + 5]} ry={-c * Math.PI / 2} c={i % 2 ? "#8a1020" : "#d6a43a"} sym="couronne" w={2.6} h={8} t={t} bord={i % 2 ? "#e8b83a" : "#8a1020"} />))}
			{/* vitraux hauts des côtés et rosace au-dessus du trône */}
			<Rosace4 p={[0, 26, Z0 + 0.2]} d={11} force={1.5} cadre={or} />
			{COL.slice(0, -1).map((z, i) => [-1, 1].map((c) => <Vitrail key={`${z}${c}`} p={[c * (X - 0.05), 9, z + 5]} ry={-c * Math.PI / 2} w={3.2} h={13} cle={`dvtr${i}${c}`} force={1.55} />))}
			{/* grand cristal suspendu */}
			<CristalSuspendu p={DV.trone.cristal} k={cristalK} t={t} plafond={H} />
			{/* nobles en blocs le long de l'allée, gardes en or (vrais personnages) au bord du tapis */}
			{foule && <Foule places={placesNobles} t={t} seed={9} habits={NOBLES} echelle={0.95} />}
			{pret && gardes && Array.from({length: 12}, (_, i) => {const c = i % 2 ? 1 : -1, z = 20 - Math.floor(i / 2) * 8.4; return <Perso4 key={i} nom={"G" + i} ouverts {...gardeRoyal(i)} pos={[c * 4.4, 0, z]} lacet={-c * 90} t={t + i * 0.3} ampl={0.2} expr="neutre" a={{brasD: [8, 8], brasG: [6, 8]}} />;})}
			{/* lustres d'or à bougies (flaques chaudes), torches des colonnes, lumière des vitraux */}
			{[-26, 8, 20].map((z, i) => <group key={z} position={[0, 20, z]}>
				<mesh material={or} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[3.2, 0.22, 8, 24]} /></mesh>
				<mesh geometry={cylindre(0.08, 0.08, H - 20, 5)} material={or} position={[0, (H - 20) / 2, 0]} />
				{Array.from({length: 10}, (_, k) => {const a = (k / 10) * Math.PI * 2; return <group key={k} position={[Math.cos(a) * 3.2, 0.2, Math.sin(a) * 3.2]}><mesh geometry={cylindre(0.1, 0.1, 0.5, 6)} material={matUni("#f3ead0", 0.6)} position={[0, 0.25, 0]} /><Flamme p={[0, 0.55, 0]} s={0.8} t={t} g={k + i * 3} /></group>;})}
				<Point p={[0, -0.5, 0]} c="#ffc884" i={90} portee={26} />
				<Halo p={[0, 0.5, 0]} c="#ffc070" s={8} o={0.3} />
			</group>)}
			{COL.map((z, i) => [-1, 1].map((c) => <Torche key={`${z}${c}`} p={[c * 11.8, 9, z]} ry={-c * Math.PI / 2} t={t} g={i * 2 + c} i={50} portee={16} />))}
			{[-1, 1].map((c) => <React.Fragment key={c}>
				<Faisceau de={[c * (X + 4), 22, -22]} vers={[c * 4, 0, -14]} c="#ffe2a8" i={1200} angle={14} portee={60} penombre={0.5} />
				<Rayon de={[c * (X - 0.5), 16, -25]} vers={[c * 4, 0, -14]} c="#ffe8b8" r0={1.2} r1={4} o={0.5} />
				<Faisceau de={[c * (X + 4), 22, 6]} vers={[c * 3, 0, 14]} c={c < 0 ? "#ffd07a" : "#ffb8a0"} i={800} angle={14} portee={60} penombre={0.5} />
			</React.Fragment>)}
			<Faisceau de={[0, 30, Z0 + 3]} vers={[0, E, -38]} c="#fff0d0" i={260} angle={12} portee={50} penombre={0.5} ombre />
			<Rayon de={[0, 26, Z0 + 1]} vers={[0, E, -36]} c="#ffe8c0" r0={2.5} r1={5} o={0.55} />
			<Poussiere centre={[0, 12, -14]} etendue={[30, 20, 60]} n={300} t={t} taille={0.1} o={0.45} />
			<Point p={[0, 14, Z1 - 6]} c="#ffc890" i={120} portee={30} />
			<Point p={[0, 16, -26]} c="#ffd8a0" i={60} portee={24} />
			{/* au-delà de la porte : cour ensoleillée */}
			<mesh position={[0, 12, Z1 + 12]}><planeGeometry args={[60, 40]} /><meshBasicMaterial color={new THREE.Color("#ffe6b8").multiplyScalar(0.95)} toneMapped={false} side={THREE.DoubleSide} /></mesh>
		</group>
	);
};

// ================================================================ 2. chambre de Kael et Lina (aube)
let TEX_DESSINS: THREE.CanvasTexture | null = null;
/** Dessins au charbon de Lina (fond transparent) : épée, couronne, soleil, Kael et Lina main dans la main, maison, étoiles, bâtons du calendrier. */
const texDessins = () => {
	if (TEX_DESSINS) return TEX_DESSINS;
	const W = 1024, Hc = 640, c = document.createElement("canvas"); c.width = W; c.height = Hc;
	const g = c.getContext("2d")!; g.clearRect(0, 0, W, Hc);
	const r = alea(7);
	g.lineCap = "round"; g.lineJoin = "round";
	const trait = (pts: number[][], w = 7) => {g.lineWidth = w + r() * 2; g.strokeStyle = `rgba(28,24,26,${0.8 + r() * 0.15})`; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x + (r() - 0.5) * 3, y + (r() - 0.5) * 3) : g.moveTo(x, y))); g.stroke();};
	const rond = (x: number, y: number, R: number, w = 7) => {g.lineWidth = w; g.strokeStyle = "rgba(28,24,26,0.85)"; g.beginPath(); g.ellipse(x, y, R, R * 0.95, 0, 0, Math.PI * 2); g.stroke();};
	// soleil
	rond(140, 120, 50); for (let i = 0; i < 10; i++) {const a = (i / 10) * Math.PI * 2; trait([[140 + Math.cos(a) * 66, 120 + Math.sin(a) * 66], [140 + Math.cos(a) * 96, 120 + Math.sin(a) * 96]], 6);}
	// épée
	trait([[330, 60], [330, 290]], 9); trait([[290, 230], [370, 230]], 9); trait([[330, 290], [330, 330]], 12); trait([[316, 60], [330, 30], [344, 60]], 6);
	// couronne
	trait([[450, 230], [450, 140], [490, 190], [530, 120], [570, 190], [610, 140], [610, 230], [450, 230]], 8);
	rond(530, 205, 10, 5);
	// Kael (grand) et Lina (petite) main dans la main
	rond(720, 120, 34); trait([[720, 154], [720, 280]]); trait([[720, 280], [690, 360]]); trait([[720, 280], [750, 360]]); trait([[720, 190], [680, 240]]); trait([[720, 190], [790, 230]]);
	trait([[700, 100], [710, 80], [725, 98], [738, 78], [745, 102]], 6);
	rond(830, 190, 26); trait([[830, 216], [830, 300]]); trait([[830, 300], [810, 360]]); trait([[830, 300], [850, 360]]); trait([[830, 240], [790, 230]]); trait([[830, 240], [870, 270]]);
	trait([[804, 180], [792, 200]], 6); trait([[856, 180], [868, 200]], 6);
	// maison et arbre
	trait([[110, 520], [110, 420], [190, 360], [270, 420], [270, 520], [110, 520]]); trait([[170, 520], [170, 470], [210, 470], [210, 520]], 6);
	trait([[360, 520], [360, 450]], 9); rond(360, 420, 44);
	// étoiles
	const etoile = (x: number, y: number, R: number) => {const p: number[][] = []; for (let i = 0; i <= 10; i++) {const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, d = i % 2 ? R * 0.45 : R; p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);} trait(p, 5);};
	etoile(520, 420, 40); etoile(620, 480, 26); etoile(950, 90, 30);
	// bâtons du calendrier (jours comptés)
	for (let i = 0; i < 14; i++) trait([[700 + i * 20 + (i % 5 === 4 ? -80 : 0), 450 + (i % 5 === 4 ? 30 : 0)], [700 + i * 20 + (i % 5 === 4 ? 0 : 0), 520]], 5);
	// gribouillis d'enfant
	trait([[880, 420], [920, 440], [900, 480], [960, 500], [930, 540]], 5);
	TEX_DESSINS = new THREE.CanvasTexture(c); TEX_DESSINS.colorSpace = THREE.SRGBColorSpace; TEX_DESSINS.anisotropy = 8;
	return TEX_DESSINS;
};
/** Village à l'aube vu par la lucarne : toits de tuiles en silhouette, quelques fenêtres encore allumées, collines bleues. */
const AubeDehors: React.FC<{t: number}> = ({t}) => {
	const maisons = useMemo(() => {const r = alea(19), m: {p: V3; w: number; h: number; c: string}[] = []; for (let i = 0; i < 18; i++) m.push({p: [-60 + i * 7.5 + (r() - 0.5) * 3, 0, -22 - (i % 3) * 14 - r() * 6], w: 6 + r() * 3, h: 5 + r() * 6, c: ["#5a6488", "#4e587c", "#66709a"][i % 3]}); return m;}, []);
	const toit = matJeu("dv-ch-toit", tuiles("dv-aube", "#4a4060"), 4);
	return (
		<group>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6, -60]}><circleGeometry args={[200, 24]} /><meshStandardMaterial color="#2a3460" roughness={1} /></mesh>
			{maisons.map((m, i) => <group key={i} position={[m.p[0], -6, m.p[2]]}>
				<mesh geometry={boite(m.w, m.h, 6)} material={matJeu(`dv-ch-m-${m.c}`, enduit(`dv-aube-${m.c}`, m.c), 4)} position={[0, m.h / 2, 0]} />
				{[-1, 1].map((k) => <mesh key={k} geometry={boite(m.w + 1, 0.4, 4)} material={toit} position={[0, m.h + 1.3, k * 1.4]} rotation={[k * 0.72, 0, 0]} />)}
				{i % 3 === 0 && <mesh material={matLumi("#ffc070", 1.4)} position={[m.w * 0.2, m.h * 0.55, 3.05]}><planeGeometry args={[1.1, 1.4]} /></mesh>}
			</group>)}
			<Tour p={[30, -6, -120]} r={5} h={40} t={t} ardoise={["#3a3a68", "#44447a", "#32325a"]} pierreM={matJeu("dv-ch-tour", pierre2("dv-aube-tour", ["#5a5e86", "#64688e", "#50547a"], "#262840", 6), 6)} />
			<Collines centre={[0, -7, 0]} r0={90} r1={420} haut={36} couleurs={["#3a4a8a", "#44549a", "#34427a"]} />
		</group>
	);
};
export const ChambreDV: React.FC<{t: number}> = ({t}) => {
	const {X, Z, H, litKael, litLina, lucarne} = DV.chambre, [fx, fy] = lucarne, FW = 1.8, FH = 2.0;
	const lots = useMemo(() => {
		const chaux = matJeu("dv-ch-chaux", enduit("dv-ch-chaux", "#d4cfc4"), 4, {rug: 0.95, relief: 1.3});
		const poutre = matJeu("dv-ch-poutre", bois2("dv-ch-poutre", "#4a3222", 3), 2, {rug: 0.85});
		const plancher = matJeu("dv-ch-sol", bois2("dv-ch-plancher", "#8a5e3a", 8, 512, false), 4, {rug: 0.8});
		const pierreM = matJeu("dv-ch-pierre", pierre2("dv-ch-soubas", ["#8a8478", "#9a9488", "#7a746a"], "#3a362e", 4), 3);
		const meuble = matJeu("dv-ch-meuble", bois2("dv-ch-meuble", "#7a5232", 4), 2, {rug: 0.75});
		const l = new Lot(), env = new Lot();
		env.add(chaux, murPerce(2 * X, H, 0.5, [{x: fx, y: fy, w: FW, h: FH, carre: true}]), [0, 0, -Z - 0.25]);
		env.add(chaux, murPerce(2 * X, H, 0.5, [{x: -3.5, y: 0, w: 2.4, h: 5.2, carre: true}]), [0, 0, Z + 0.25]);
		for (const c of [-1, 1]) env.add(chaux, murPerce(2 * Z, H, 0.5), [c * (X + 0.25), 0, 0], [0, Math.PI / 2, 0]);
		env.add(plancher, boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
		env.add(matJeu("dv-ch-plafond", bois2("dv-ch-plafond", "#5a3a26", 7, 512, false), 3, {rug: 0.9}), boite(2 * X, 0.3, 2 * Z), [0, H + 0.15, 0]);
		// solives, entrait, poteaux d'angle, sablières, soubassement
		for (let x = -X + 1.2; x < X; x += 2.0) env.box(poutre, [x, H - 0.25, 0], [0.4, 0.5, 2 * Z]);
		env.box(poutre, [0, H - 0.8, -0.8], [2 * X, 0.6, 0.55]);
		for (const [x, z] of [[-X + 0.25, -Z + 0.25], [X - 0.25, -Z + 0.25], [-X + 0.25, Z - 0.25], [X - 0.25, Z - 0.25], [fx - FW / 2 - 0.35, -Z + 0.2], [fx + FW / 2 + 0.35, -Z + 0.2]]) l.box(poutre, [x, H / 2, z], [0.45, H, 0.4]);
		for (const c of [-1, 1]) l.box(poutre, [0, 1.0, c * (Z - 0.12)], [2 * X, 0.3, 0.3]);
		l.box(pierreM, [0, 0.4, -Z + 0.1], [2 * X, 0.8, 0.25]); for (const c of [-1, 1]) l.box(pierreM, [c * (X - 0.1), 0.4, 0], [0.25, 0.8, 2 * Z]);
		// lucarne : croisillons, appui profond
		l.box(poutre, [fx, fy + FH / 2, -Z - 0.1], [0.14, FH, 0.14]); l.box(poutre, [fx, fy + FH * 0.5, -Z - 0.1], [FW, 0.14, 0.14]);
		l.box(poutre, [fx, fy - 0.12, -Z + 0.1], [FW + 0.6, 0.22, 0.8]); l.box(poutre, [fx, fy + FH + 0.12, -Z + 0.05], [FW + 0.6, 0.26, 0.6]);
		// lit de Kael (adulte) et lit de Lina (petit), coffres, tabouret, étagère
		const lit = (p: V3, w: number, L: number) => {l.box(meuble, [p[0], 0.75, p[2]], [w, 0.5, L]); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) l.box(meuble, [p[0] + a * (w / 2 - 0.15), 0.55, p[2] + b * (L / 2 - 0.15)], [0.3, 1.1, 0.3]); l.box(meuble, [p[0], 1.5, p[2] - L / 2 + 0.1], [w, 2.0, 0.25]);};
		lit(litKael, 2.6, 5.6); lit(litLina, 2.0, 4.2);
		l.box(meuble, [-1.2, 0.6, -Z + 0.8], [2.0, 1.2, 1.1]); l.box(meuble, [-1.2, 1.25, -Z + 0.8], [2.1, 0.12, 1.2]);
		l.add(meuble, cylindre(0.5, 0.5, 0.18, 10), [1.8, 1.3, 1.2]); for (let k = 0; k < 3; k++) {const a = k * 2.1; l.box(meuble, [1.8 + Math.cos(a) * 0.3, 0.62, 1.2 + Math.sin(a) * 0.3], [0.14, 1.25, 0.14]);}
		l.box(meuble, [X - 0.4, 4.6, 2.4], [0.7, 0.16, 2.6]); l.box(meuble, [-X + 0.4, 4.4, 2.2], [0.7, 0.16, 3.0]);
		// patère et cape de Kael
		l.box(poutre, [-3.5 + 2.0, 4.6, Z - 0.2], [1.6, 0.18, 0.2]);
		return {obj: l.fusion(), env: env.fusion()};
	}, []);
	const couvK = matJeu("dv-ch-couvK", rayure("#3a4a7a", "#d8d0bc", 10), [1.3, 1.3], {rug: 1});
	const couvL = matJeu("dv-ch-couvL", rayure("#b8566a", "#efe4cc", 12), [1, 1], {rug: 1});
	const dessins = useMemo(() => new THREE.MeshStandardMaterial({map: texDessins(), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}), []);
	const r = alea(3);
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.env} ombre={false} />
			{/* literie : matelas, couverture rayée, oreiller (lit de Kael défait, Lina a déjà sauté du sien) */}
			<mesh geometry={boite(2.4, 0.45, 5.2)} material={matUni("#e8e0cc", 0.95)} position={[litKael[0], 1.2, litKael[2] + 0.1]} castShadow receiveShadow />
			<mesh geometry={boite(2.5, 0.3, 3.4)} material={couvK} position={[litKael[0], 1.5, litKael[2] + 0.9]} rotation={[0.04, 0.05, 0.03]} castShadow receiveShadow />
			<mesh material={matUni("#f0eadc", 0.95)} position={[litKael[0], 1.62, litKael[2] - 2.1]} scale={[0.95, 0.28, 0.55]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
			<mesh geometry={boite(1.8, 0.4, 3.8)} material={matUni("#e8e0cc", 0.95)} position={[litLina[0], 1.18, litLina[2] + 0.1]} castShadow receiveShadow />
			<mesh geometry={boite(1.9, 0.26, 2.2)} material={couvL} position={[litLina[0] - 0.1, 1.46, litLina[2] + 1.3]} rotation={[0.1, -0.25, 0.06]} castShadow receiveShadow />
			<mesh material={matUni("#f0eadc", 0.95)} position={[litLina[0], 1.55, litLina[2] - 1.5]} scale={[0.7, 0.24, 0.45]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
			{/* doudou de Lina, bâtons de charbon et dessins au charbon sur le mur au-dessus de son lit */}
			<mesh material={matUni("#a07a52", 0.95)} position={[litLina[0] + 0.3, 1.75, litLina[2] - 0.9]} scale={[0.3, 0.35, 0.25]} castShadow><sphereGeometry args={[1, 10, 8]} /></mesh>
			<mesh material={dessins} position={[X - 0.02, 3.7, litLina[2] + 0.3]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[5.6, 3.5]} /></mesh>
			{[0, 1, 2].map((i) => <mesh key={i} geometry={boite(0.09, 0.09, 0.5)} material={matUni("#141214", 0.9)} position={[1.8 + (i - 1) * 0.2, 1.43, 1.2 + (r() - 0.5) * 0.2]} rotation={[0, i * 0.7, 0]} castShadow />)}
			{/* objets : cruche et bol sur le coffre, pots sur l'étagère, cape suspendue, chaussures */}
			<mesh geometry={cylindre(0.3, 0.38, 0.8, 10)} material={matUni("#a8603a", 0.6)} position={[-1.6, 1.71, -Z + 0.8]} castShadow />
			<mesh geometry={cylindre(0.42, 0.25, 0.25, 12)} material={matUni("#8aa0b0", 0.5)} position={[-0.7, 1.44, -Z + 0.8]} castShadow />
			{[0, 1, 2, 3].map((i) => <mesh key={i} geometry={cylindre(0.2, 0.24, 0.45 + (i % 2) * 0.25, 8)} material={matUni(["#7a5a3a", "#c8b48a", "#5a6a7a", "#9a4a3a"][i], 0.6)} position={[X - 0.4, 4.9 + (i % 2) * 0.12, 1.4 + i * 0.65]} castShadow />)}
			<mesh geometry={boite(1.1, 2.6, 0.25)} material={matUni("#5a3a2a", 0.9)} position={[-1.5, 3.4, Z - 0.35]} rotation={[0, 0, 0.04]} castShadow />
			{/* l'aube : ciel derrière la lucarne, lumière bleue froide qui tombe sur le lit de Kael, rayon visible et poussière */}
			<group position={[0, 0, -Z]}><AubeDehors t={t} /></group>
			<Faisceau de={[fx + 1.5, fy + 9, -Z - 10]} vers={[litKael[0] + 1.2, 1.2, litKael[2] + 0.8]} c="#8aa8ff" i={260} angle={11} portee={30} penombre={0.35} ombre />
			<Rayon de={[fx, fy + FH * 0.6, -Z - 0.3]} vers={[litKael[0] + 1.4, 0.8, litKael[2] + 1.2]} c="#a8c0ff" r0={0.9} r1={1.8} o={0.7} />
			<Poussiere centre={[(fx + litKael[0]) / 2, 2.6, -1.8]} etendue={[5, 3.5, 4]} n={140} t={t} c="#cfdcff" taille={0.05} o={0.6} />
			{/* rebonds froids sans ombre (le reste de la pièce reste lisible) + braise du foyer de la pièce voisine sous la porte */}
			<Point p={[0, H - 1.2, 0]} c="#7a90e0" i={22} portee={16} />
			<Point p={[-4.5, H - 0.8, -1]} c="#8aa0f0" i={10} portee={8} />
			<Point p={[2.5, 2.5, 2.5]} c="#7a8ad8" i={12} portee={12} />
			<Point p={[-3.5, 0.6, Z + 1.2]} c="#ff9a4a" i={10} portee={6} />
		</group>
	);
};

// ================================================================ 3. place du cristal
type Maison = {x: number; z: number; ry: number; w: number; h1: number; h2: number; d: number; enduit: string; seed: number};
/** Maison de la place : rez de pierre, étage à colombages clairs sur enduit rose ou ocre, toit de tuiles orangées, volets turquoise. */
const ajouteMaison = (l: Lot, m: Maison, mats: Record<string, THREE.Material>) => {
	const r = alea(m.seed), c = Math.cos(m.ry), s = Math.sin(m.ry);
	const P = (x: number, y: number, z: number): V3 => [m.x + x * c + z * s, y, m.z - x * s + z * c];
	const R = (rx = 0, rz = 0): V3 => [rx, m.ry, rz];
	const {w, h1, h2, d} = m, mur = mats["enduit-" + m.enduit], bois = mats.poutre;
	l.add(mats.soubas, boite(w, h1, d), P(0, h1 / 2, 0), R());
	l.add(mur, boite(w + 0.6, h2, d + 0.6), P(0, h1 + h2 / 2, 0), R());
	l.add(bois, boite(w + 0.8, 0.35, d + 0.8), P(0, h1 + 0.17, 0), R());
	const zf = d / 2 + 0.35, n = Math.max(3, Math.round(w / 2.2));
	for (let i = 0; i <= n; i++) l.add(bois, boite(0.28, h2, 0.18), P(-w / 2 - 0.3 + (i * (w + 0.6)) / n, h1 + h2 / 2, zf), R());
	l.add(bois, boite(w + 0.6, 0.25, 0.2), P(0, h1 + h2 - 0.12, zf + 0.01), R());
	// arcades du rez (boutiques) et fenêtres de l'étage
	const na = Math.max(2, Math.floor(w / 3.2));
	for (let i = 0; i < na; i++) {
		const x = -w / 2 + ((i + 0.5) * w) / na;
		l.add(i === 0 ? mats.porte : mats.vitre, boite(1.7, 2.6, 0.12), P(x, 1.3, d / 2 + 0.03), R());
		l.add(mats.pierreClaire, boite(2.2, 0.35, 0.3), P(x, 2.75, d / 2 + 0.1), R());
		const y = h1 + h2 * 0.6;
		l.add(r() < 0.25 ? mats.vitreChaude : mats.vitre, boite(1.1, 1.4, 0.1), P(x, y, zf + 0.05), R());
		for (const k of [-1, 1]) l.add(mats["volet" + (m.seed % 3)], boite(0.55, 1.5, 0.1), P(x + k * 0.85, y, zf + 0.08), R());
		l.add(bois, boite(1.4, 0.16, 0.35), P(x, y - 0.8, zf + 0.12), R());
		if (r() < 0.5) l.add(mats["fleur" + (i % 2)], boite(1.2, 0.35, 0.4), P(x, y - 0.55, zf + 0.3), R());
	}
	// toit de tuiles (faîtage parallèle à la façade), pignons, cheminée
	const pente = rad(40), demi = (d + 1.4) / 2, L = demi / Math.cos(pente), ht = demi * Math.tan(pente), y0 = h1 + h2;
	for (const k of [-1, 1]) l.add(mats.tuile, boite(w + 1.4, 0.35, L + 0.2), P(0, y0 + ht / 2, k * demi / 2), R(k * pente));
	const pig = new THREE.Shape([new THREE.Vector2(-(d + 0.6) / 2, 0), new THREE.Vector2((d + 0.6) / 2, 0), new THREE.Vector2(0, ht * 0.95)]);
	const gp = new THREE.ExtrudeGeometry(pig, {depth: 0.3, bevelEnabled: false});
	for (const k of [-1, 1]) l.add(mur, gp, P(k * (w / 2 + 0.15), y0, 0), [0, m.ry + Math.PI / 2, 0]);
	l.add(mats.soubas, boite(0.9, 2.6, 0.9), P(w * 0.25 * (r() < 0.5 ? 1 : -1), y0 + ht * 0.7, -d * 0.15), R());
};
/** Fontaine de la place : bassin octogonal à margelle (assez grand pour y tomber), colonne à deux vasques, jets, eau qui scintille. */
const Fontaine: React.FC<{p: V3; t: number}> = ({p, t}) => {
	const pierre = matJeu("dv-fontaine", pierre2("dv-fontaine", ["#c8c0b0", "#d4ccbc", "#b8b0a0", "#ddd4c4"], "#5a5448", 3), 1.5, {relief: 1.2});
	const eau = useMemo(() => new THREE.MeshPhysicalMaterial({color: "#4aa8d8", emissive: "#1a6a9a", emissiveIntensity: 0.25, roughness: 0.05, metalness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85}), []);
	const jet = matLumi("#cfeaff", 1.05, true);
	return (
		<group position={p}>
			<mesh geometry={cylindre(4.3, 4.5, 1.2, 8)} material={pierre} position={[0, 0.6, 0]} castShadow receiveShadow />
			<mesh geometry={cylindre(3.75, 3.75, 0.05, 8)} material={eau} position={[0, 0.95 + Math.sin(t * 2) * 0.015, 0]} />
			<mesh geometry={cylindre(4.55, 4.55, 0.25, 8, true)} material={pierre} position={[0, 1.25, 0]} />
			<mesh geometry={cylindre(0.55, 0.75, 4.2, 8)} material={pierre} position={[0, 2.6, 0]} castShadow />
			<mesh geometry={cylindre(2.0, 0.7, 0.6, 12)} material={pierre} position={[0, 3.2, 0]} castShadow receiveShadow />
			<mesh geometry={cylindre(1.8, 1.8, 0.04, 12)} material={eau} position={[0, 3.48, 0]} />
			<mesh geometry={cylindre(1.1, 0.45, 0.45, 12)} material={pierre} position={[0, 5.0, 0]} castShadow />
			<mesh geometry={cylindre(0.3, 0.45, 1.2, 8)} material={pierre} position={[0, 4.3, 0]} />
			<mesh material={pierre} position={[0, 5.6, 0]} castShadow><sphereGeometry args={[0.45, 10, 8]} /></mesh>
			{/* filets d'eau qui tombent des vasques (rideau) et jet central */}
			{Array.from({length: 10}, (_, i) => {const a = (i / 10) * Math.PI * 2; return <mesh key={i} geometry={cylindre(0.05, 0.12, 2.3, 5)} material={jet} position={[Math.cos(a) * 1.95, 2.25, Math.sin(a) * 1.95]} />;})}
			{Array.from({length: 6}, (_, i) => {const a = (i / 6) * Math.PI * 2; return <mesh key={i} geometry={cylindre(0.04, 0.08, 1.5, 5)} material={jet} position={[Math.cos(a) * 1.1, 4.4, Math.sin(a) * 1.1]} />;})}
			<mesh geometry={cylindre(0.04, 0.1, 1.4, 6)} material={jet} position={[0, 6.4 + Math.sin(t * 5) * 0.05, 0]} />
			{Array.from({length: 14}, (_, i) => {const a = (i / 14) * Math.PI * 2 + t * 0.6; return <mesh key={`r${i}`} material={matLumi("#ffffff", 1.1, true)} position={[Math.cos(a) * 1.95, 1.0, Math.sin(a) * 1.95]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.15, 0.22 + 0.1 * Math.abs(Math.sin(t * 3 + i)), 12]} /></mesh>;})}
		</group>
	);
};
/** Échoppe de la boulangère : auvent rayé, comptoir, pains, paniers, enseigne au pain, balai appuyé. Regarde vers +z. */
const Echoppe: React.FC<{p: V3; ry?: number; t: number; balai?: boolean}> = ({p, ry = 0, t, balai = true}) => {
	const bois = matJeu("dv-ech-bois", bois2("dv-ech-bois", "#8a5a32", 5), 1.5), auvent = matJeu("dv-ech-auvent", rayure("#c8382a", "#f4ead8", 8), [3, 3], {rug: 0.95, double: true});
	const pain = matUni("#c8823a", 0.85), croute = matUni("#a85e22", 0.85);
	const pains = useMemo(() => {const r = alea(5); return Array.from({length: 14}, (_, i) => ({x: -2.4 + (i % 7) * 0.8 + (r() - 0.5) * 0.15, z: -0.3 + Math.floor(i / 7) * 0.6, s: 0.25 + r() * 0.12, long: r() < 0.5}));}, []);
	return (
		<group position={p} rotation={[0, ry, 0]}>
			{[[-3.2, -1.4], [3.2, -1.4], [-3.2, 1.2], [3.2, 1.2]].map(([x, z], i) => <mesh key={i} geometry={boite(0.28, 5.2, 0.28)} material={bois} position={[x, 2.6, z]} castShadow />)}
			<mesh geometry={boite(6.8, 2.2, 1.6)} material={bois} position={[0, 1.1, -0.1]} castShadow receiveShadow />
			<mesh geometry={boite(7.0, 0.16, 1.9)} material={matJeu("dv-ech-plateau", bois2("dv-ech-plateau", "#b08454", 6, 512, false), 1.5)} position={[0, 2.25, -0.1]} receiveShadow castShadow />
			<mesh geometry={boite(7.4, 0.12, 3.8)} material={auvent} position={[0, 5.3, 0.2]} rotation={[rad(14), 0, 0]} castShadow />
			{Array.from({length: 9}, (_, i) => <mesh key={i} material={matUni(i % 2 ? "#c8382a" : "#f4ead8", 0.9, 0, 0, true)} position={[-3.3 + i * 0.82, 4.62, 2.1]} rotation={[rad(14), 0, 0]}><circleGeometry args={[0.42, 12, 0, Math.PI]} /></mesh>)}
			{pains.map((b, i) => <mesh key={i} material={i % 3 ? pain : croute} position={[b.x, 2.33 + b.s * 0.55, b.z]} scale={b.long ? [b.s * 2.2, b.s * 0.8, b.s] : [b.s * 1.2, b.s, b.s * 1.2]} castShadow><sphereGeometry args={[1, 12, 8]} /></mesh>)}
			{[-1.6, 1.7].map((x) => <group key={x} position={[x, 0, 1.6]}><mesh geometry={cylindre(0.7, 0.55, 0.9, 12)} material={matUni("#b8904a", 0.95)} position={[0, 0.45, 0]} castShadow />{[0, 1, 2].map((k) => <mesh key={k} material={pain} position={[(k - 1) * 0.35, 1.0, (k % 2) * 0.2]} scale={[0.32, 0.22, 0.28]}><sphereGeometry args={[1, 10, 8]} /></mesh>)}</group>)}
			{/* enseigne : planche et pain doré */}
			<mesh geometry={boite(2.4, 1.0, 0.15)} material={bois} position={[0, 6.4, -1.3]} castShadow />
			<mesh material={matUni("#e0a040", 0.6, 0.3)} position={[0, 6.4, -1.18]} scale={[0.8, 0.32, 0.1]}><sphereGeometry args={[1, 14, 8]} /></mesh>
			{/* sacs de farine, balai appuyé contre le comptoir */}
			{[[-4.2, 0.6], [-4.0, -0.8]].map(([x, z], i) => <mesh key={i} material={matUni("#e8e0cc", 0.95)} position={[x, 0.65, z]} scale={[0.6, 0.65, 0.5]} castShadow><sphereGeometry args={[1, 10, 8]} /></mesh>)}
			{balai && <group position={[3.9, 2.95, 0.9]} rotation={[0, 0, rad(-12)]}><Balai p={[0, 0, 0]} /></group>}
			<Flamme p={[-3.0, 2.5, -0.6]} s={0.001} t={t} />
		</group>
	);
};
/** Estrade de la cérémonie : plancher, marches, tenture cramoisie et or, sièges des notables, mâts à oriflammes des trois rangs. Regarde vers +z. */
const Estrade: React.FC<{p: V3; t: number}> = ({p, t}) => {
	const planche = matJeu("dv-est-planche", bois2("dv-est-planche", "#7a4e2e", 8, 512, false), 2.5), bois = matJeu("dv-ech-bois", bois2("dv-ech-bois", "#8a5a32", 5), 1.5);
	const or = matUni("#d6a437", 0.3, 0.8), drap = matJeu("dv-est-drap", enduit("dv-est-drap", "#8a1424"), 2, {rug: 0.95});
	return (
		<group position={p}>
			<mesh geometry={boite(18, 1.6, 7)} material={planche} position={[0, 0.8, 0]} castShadow receiveShadow />
			<mesh geometry={boite(18.2, 1.3, 0.2)} material={drap} position={[0, 0.75, 3.55]} />
			{[0, 1, 2].map((i) => <mesh key={i} geometry={boite(5, 0.53, 0.9)} material={planche} position={[0, 0.27 + i * 0.53 - 0.53 * 0, 4.5 - i * 0.9 + 0.9]} castShadow receiveShadow />)}
			<mesh geometry={boite(18, 9, 0.3)} material={drap} position={[0, 6.1, -3.4]} castShadow />
			<mesh geometry={boite(18.4, 0.5, 0.5)} material={or} position={[0, 10.7, -3.3]} />
			{[-1, 1].map((c) => <mesh key={c} geometry={boite(0.5, 10.8, 0.5)} material={or} position={[c * 9.1, 5.4, -3.3]} castShadow />)}
			<Banniere4 p={[0, 10.2, -3.1]} c="#8a1424" sym="couronne" w={4} h={6.5} t={t} bord="#e8b83a" />
			{[-6, -3.4, 3.4, 6].map((x) => <group key={x} position={[x, 1.6, -1.8]}>
				<mesh geometry={boite(1.6, 0.4, 1.4)} material={bois} position={[0, 1.2, 0]} castShadow />
				<mesh geometry={boite(1.6, 2.4, 0.25)} material={matJeu("dv-velours2", enduit("dv-velours2", "#3a2a5a"), 2)} position={[0, 2.4, -0.6]} castShadow />
				{[-1, 1].map((k) => <mesh key={k} geometry={boite(0.2, 1.1, 1.3)} material={bois} position={[k * 0.75, 0.55, 0]} />)}
			</group>)}
			{([["#9a9aa6", -11, "montagne"], ["#2c64d8", 11, "eclair"], ["#e8b02a", 13.5, "couronne"], ["#9a9aa6", -13.5, "montagne"]] as [string, number, "montagne" | "eclair" | "couronne"][]).map(([c, x, s], i) => <group key={i} position={[x, 0, -1]}>
				<mesh geometry={cylindre(0.15, 0.18, 14, 8)} material={matUni("#3a2a22", 0.7)} position={[0, 7, 0]} castShadow />
				<mesh material={or} position={[0, 14.2, 0]}><sphereGeometry args={[0.3, 10, 8]} /></mesh>
				<Banniere4 p={[0, 13.2, 0.2]} c={c} sym={s} w={2.4} h={6.5} t={t + i} bord={c === "#e8b02a" ? "#f4eedc" : "#e8b83a"} />
			</group>)}
		</group>
	);
};
/** Palais royal au loin : courtine, donjon, tours aux toits d'or, haute flèche couronnée d'un cristal. Regarde vers +z. */
const PalaisLoin: React.FC<{p: V3; t: number; s?: number}> = ({p, t, s = 1}) => {
	const pm = matJeu("dv-palais", pierre2("dv-palais", ["#e4dccc", "#efe8da", "#d8cebc", "#f2ecde"], "#8a806e", 6), 8);
	const OR = ["#d8a83a", "#e8b84a", "#c8962a", "#f0c860"];
	return (
		<group position={p} scale={s}>
			<mesh geometry={boite(80, 18, 10)} material={pm} position={[0, 9, 18]} castShadow receiveShadow />
			{Array.from({length: 20}, (_, i) => <mesh key={i} geometry={boite(2, 2, 10)} material={pm} position={[-38 + i * 4, 19, 18]} />)}
			<mesh geometry={boite(40, 34, 22)} material={pm} position={[0, 17, 0]} castShadow receiveShadow />
			<mesh material={matUni("#d6a437", 0.35, 0.7)} position={[0, 40, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[25, 14, 4]} /></mesh>
			{[-12, -4, 4, 12].map((x) => <mesh key={x} geometry={boite(2.6, 8, 0.4)} material={matLumi("#ffd890", 0.9)} position={[x, 20, 11.1]} />)}
			{([[-40, 18, 5, 34], [40, 18, 5, 34], [-22, -6, 5, 48], [22, -6, 5, 48], [-30, -14, 3.5, 40], [30, -14, 3.5, 40]] as number[][]).map(([x, z, r, h], i) => <Tour key={i} p={[x, 0, z]} r={r} h={h} pierreM={pm} ardoise={OR} t={t} drapeau={i < 2 ? "#e8b02a" : undefined} />)}
			<Tour p={[0, 30, -4]} r={6} h={44} pierreM={pm} ardoise={OR} t={t} cristal="#d8c8ff" />
		</group>
	);
};
export const PlaceDV: React.FC<{t: number; couleur?: CouleurRang; k?: number; foule?: boolean; figurants?: boolean; exalte?: number; balai?: boolean}> = ({t, couleur = "neutre", k = 0, foule = true, figurants = true, exalte = 0.15, balai = true}) => {
	const lots = useMemo(() => {
		const mats: Record<string, THREE.Material> = {
			poutre: matJeu("dv-pl-poutre", bois2("dv-pl-poutre", "#5a3a26", 3), 2, {rug: 0.85}),
			soubas: matJeu("dv-pl-soubas", pierre2("dv-pl-soubas", ["#b0a08a", "#bcad96", "#a29280", "#c8b8a0"], "#4a3e32", 4), 3),
			pierreClaire: matUni("#d8ccb4", 0.9),
			porte: matJeu("dv-pl-porte", bois2("dv-pl-porte", "#5a2e1a", 5), [1.7, 2.6]),
			vitre: matUni("#2a4a6a", 0.15, 0.3), vitreChaude: matLumi("#ffcf70", 1.1),
			volet0: matUni("#2a8a8a", 0.8), volet1: matUni("#3a6a9a", 0.8), volet2: matUni("#6a8a3a", 0.8),
			fleur0: matUni("#d8405a", 0.8), fleur1: matUni("#e8a030", 0.8),
			tuile: matJeu("dv-pl-tuile", tuiles("dv-pl", "#c0562e"), 3),
		};
		const ENDUITS = ["#e8b8a0", "#e6c690", "#f0e0c8", "#d8a088", "#e8d0a8"];
		for (const e of ENDUITS) mats["enduit-" + e] = matJeu(`dv-pl-enduit-${e}`, enduit(`dv-pl-${e}`, e), 4, {rug: 0.95});
		const l = new Lot(), r = alea(57), R = 37;
		// quatre côtés de maisons face au centre, chacun percé d'une rue au milieu
		for (let cote = 0; cote < 4; cote++) {
			const ry = cote * Math.PI / 2;
			let u = -R - 2;
			while (u < R + 2) {
				const w = 7 + Math.floor(r() * 4);
				if (Math.abs(u + w / 2) < 4.5) {u += 9; continue;}
				const d = 9, cx = u + w / 2, cz = -(R + d / 2);
				const x = cx * Math.cos(ry) + cz * Math.sin(ry), z = -cx * Math.sin(ry) + cz * Math.cos(ry);
				ajouteMaison(l, {x, z, ry, w, h1: 4.4 + r() * 1.0, h2: 4.8 + r() * 3.0, d, enduit: ENDUITS[Math.floor(r() * ENDUITS.length)], seed: Math.floor(r() * 1000)}, mats);
				u += w + 0.3;
			}
		}
		// rues qui partent de la place : deux rangées de maisons de chaque côté
		for (let cote = 0; cote < 4; cote++) {
			const ry = cote * Math.PI / 2;
			for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
				const cx = s * 9.5, cz = -(R + 14 + i * 11), w = 10;
				const x = cx * Math.cos(ry) + cz * Math.sin(ry), z = -cx * Math.sin(ry) + cz * Math.cos(ry);
				ajouteMaison(l, {x, z, ry: ry - s * Math.PI / 2, w, h1: 4.4, h2: 5 + r() * 3, d: 8, enduit: ENDUITS[Math.floor(r() * ENDUITS.length)], seed: Math.floor(r() * 1000)}, mats);
			}
		}
		return l.fusion();
	}, []);
	const pave = matJeu("dv-pl-pave", dalles2("dv-pl-pave", ["#a89480", "#b4a08a", "#9a8672", "#bcaa92", "#8e7c6a"], "#4a3a2e", 10, 1024, 0.12, 0.05), 6, {rug: 0.9, relief: 1.4});
	const dallesC = matJeu("dv-pl-dalle", dalles2("dv-pl-dalle", ["#d0c4b0", "#dccfba", "#c4b8a2"], "#6a5e4e", 4, 1024, 0.2, 0.2), 4, {rug: 0.85, relief: 1.0});
	const or = matUni("#d6a437", 0.3, 0.8);
	const C = DV.place.cristal;
	/** Hors de la foule : estrade, échoppe, fontaine (premiers rangs seulement). */
	const libre = (x: number, z: number, d: number) => (z < -16.5 && Math.abs(x) < 12) || Math.hypot(x - DV.place.echoppe[0], z - DV.place.echoppe[2]) < 6.5 || (d < 21.5 && Math.hypot(x - DV.place.fontaine[0], z - DV.place.fontaine[2]) < 5.6) || Math.abs(x) > 33 || Math.abs(z) > 33;
	/** Arrière de la foule : silhouettes en blocs, couleurs ternes de village (une masse sombre, pas des bonbons). */
	const placesFoule = useMemo(() => {
		const r = alea(77), pl: Place[] = [];
		for (let i = 0; i < 520; i++) {
			const a = r() * Math.PI * 2, d = 20.8 + r() * 7, x = C[0] + Math.cos(a) * d, z = C[2] + 4 + Math.sin(a) * d;
			if (libre(x, z, d)) continue;
			pl.push({x, y: 0, z, lacet: Math.atan2(C[0] - x, C[2] + 4 - z)});
		}
		return pl;
	}, []);
	/** Deux premiers rangs (~90) : vrais figurants t4 du village, en quinconce, tournés vers le cristal (à ±20°). */
	const rangs = useMemo(() => {
		const r = alea(91), out: {p: V3; l: number; g: number; bras: number}[] = [];
		[17.1, 19.2].forEach((d, k) => {
			const n = Math.round((2 * Math.PI * d) / 2.3);
			for (let i = 0; i < n; i++) {
				const a = ((i + (k % 2) * 0.5) / n) * Math.PI * 2 + (r() - 0.5) * 0.04, dd = d + (r() - 0.5) * 0.5;
				const x = C[0] + Math.cos(a) * dd, z = C[2] + 4 + Math.sin(a) * dd;
				if (libre(x, z, dd) || r() < 0.06) continue;
				out.push({p: [x, 0, z], l: (Math.atan2(C[0] - x, C[2] + 4 - z) * 180) / Math.PI + (r() - 0.5) * 40, g: out.length, bras: r()});
			}
		});
		return out;
	}, []);
	const pret = usePret4();
	const guirl = useMemo(() => {const r = alea(8), g: {a: V3; b: V3}[] = []; for (let i = 0; i < 10; i++) {const a0 = (i / 10) * Math.PI * 2, a1 = a0 + Math.PI * (0.55 + r() * 0.3); g.push({a: [Math.cos(a0) * 34, 14 + r() * 2, Math.sin(a0) * 34], b: [Math.cos(a1) * 34, 14 + r() * 2, Math.sin(a1) * 34]});} return g;}, []);
	return (
		<group>
			<Maillages lot={lots} />
			<mesh geometry={boite(240, 0.2, 240)} material={pave} position={[0, -0.1, 0]} receiveShadow />
			{/* cercle de dalles claires autour du cristal (l'aire de la cérémonie et du duel), liseré d'or */}
			<mesh material={dallesC} position={[C[0], 0.02, C[2] + 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[DV.place.arene, 64]} /></mesh>
			<mesh material={or} position={[C[0], 0.035, C[2] + 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[DV.place.arene - 0.3, DV.place.arene, 64]} /></mesh>
			<CristalRang p={C} couleur={couleur} k={k} t={t} />
			<Fontaine p={DV.place.fontaine} t={t} />
			<Estrade p={DV.place.estrade} t={t} />
			<Echoppe p={DV.place.echoppe} ry={rad(55)} t={t} balai={balai} />
			{/* guirlandes de fanions aux couleurs des rangs, bannières aux façades */}
			{guirl.map((g, i) => <Guirlande key={i} a={g.a} b={g.b} t={t} seed={i} n={22} creux={3} />)}
			{Array.from({length: 12}, (_, i) => {const cote = i % 4, ry = cote * Math.PI / 2, u = -24 + Math.floor(i / 4) * 24 + (cote % 2 ? 6 : 0), z0 = -36.2; const x = u * Math.cos(ry) + z0 * Math.sin(ry), z = -u * Math.sin(ry) + z0 * Math.cos(ry); return <Banniere4 key={i} p={[x, 10, z]} ry={ry} c={["#9a9aa6", "#2c64d8", "#e8b02a"][i % 3]} sym={(["montagne", "eclair", "couronne"] as const)[i % 3]} w={2.4} h={6} t={t + i} />;})}
			{/* foule en blocs autour de l'aire, premier rang de vrais personnages */}
			{foule && <Foule places={placesFoule} t={t} exalte={exalte * 0.6} seed={3} echelle={1} habits={FOULE_TERNE} />}
			{pret && figurants && rangs.map((u) => {const leve = exalte > 0.2 && u.bras < exalte * 0.7; const l = leve ? 120 + 40 * Math.sin(t * 6 + u.g) : 6 + (u.g % 3) * 4;
				return <Perso4 key={u.g} nom={"F" + u.g} ouverts {...figurant(700 + u.g, {maison: "village"})} pos={u.p} lacet={u.l} t={t + u.g * 0.37} ampl={0.3} expr={(["neutre", "sourire", "surpris", "joie", "calme", "neutre"] as Expr[])[u.g % 6]} a={{brasD: [l, 12], brasG: [u.g % 2 && leve ? l - 10 : 6, 10]}} />;})}
			{/* lointain : palais aux toits d'or sur la colline, arbres d'automne, collines dorées, nuages */}
			<mesh position={[0, -40, -250]} scale={[170, 70, 80]} receiveShadow><sphereGeometry args={[1, 18, 10]} /><meshStandardMaterial color="#8aa03e" roughness={1} flatShading /></mesh>
			<PalaisLoin p={[0, 28, -250]} t={t} s={1.2} />
			{[[-60, -70], [62, -66], [-70, 60], [66, 70], [-48, -110], [52, -120], [0, 90], [-100, 0], [100, 10]].map(([x, z], i) => <Arbre key={i} p={[x, 0, z]} s={2.4 + (i % 3) * 0.5} />)}
			<Collines centre={[0, -1, 0]} r0={150} r1={650} haut={60} seed={9} couleurs={["#8a9a3a", "#a0a442", "#7a8a34", "#b0a84a"]} />
			<Nuages centre={[0, 105, -200]} n={11} etendue={[460, 160]} seed={31} taille={1.7} />
			<Nuages centre={[0, 105, 220]} n={9} etendue={[460, 160]} seed={32} taille={1.7} />
			<Point p={[0, 3, 20]} c="#ffe0b0" i={0} portee={1} />
		</group>
	);
};

// ================================================================ 4. vignettes des rangs
/** Mine (rang F, gris) : galerie étayée, rails, wagonnet de minerai, lanternes, poussière grise, mineurs. Galerie le long de -z. */
export const MineDV: React.FC<{t: number; mineurs?: boolean}> = ({t, mineurs = true}) => {
	const {W, H} = DV.mine;
	const roc = matJeu("dv-mine-roc", pierre2("dv-mine-roc", ["#5a5a62", "#66666e", "#4e4e56", "#72727a", "#45454c"], "#1e1e24", 3), 3, {relief: 1.8, rug: 0.95});
	const bois = matJeu("dv-mine-bois", bois2("dv-mine-bois", "#6a6660", 3), 1.5, {rug: 0.9}), fer = matUni("#3a3a40", 0.4, 0.8);
	const rochers = useMemo(() => {const r = alea(13), out: {p: V3; s: V3; r: V3}[] = []; for (let i = 0; i < 160; i++) {const z = 12 - r() * 90, c = r() < 0.5 ? -1 : 1, y = r() * (H - 1.4); out.push({p: [c * (W / 2 + 0.2 + r() * 0.7), y, z], s: [0.8 + r() * 1.6, 0.6 + r() * 1.2, 0.8 + r() * 1.6], r: [r() * 3, r() * 3, r() * 3]});} for (let i = 0; i < 60; i++) out.push({p: [(r() - 0.5) * W, H + 1.0, 12 - r() * 90], s: [1 + r() * 1.5, 0.35 + r() * 0.25, 1 + r() * 1.5], r: [r() * 3, r() * 3, r() * 3]}); return out;}, []);
	const lots = useMemo(() => {
		const l = new Lot();
		l.add(roc, boite(W + 3, 0.4, 100), [0, -0.2, -38]);
		for (const c of [-1, 1]) l.add(roc, boite(1.4, H + 2, 100), [c * (W / 2 + 0.9), H / 2, -38]);
		l.add(roc, boite(W + 3, 1.2, 100), [0, H + 0.8, -38]);
		// étais tous les 4 : deux poteaux, chapeau, jambes de force
		for (let z = 10; z > -80; z -= 4) {for (const c of [-1, 1]) l.add(bois, boite(0.45, H, 0.45), [c * (W / 2 - 0.3), H / 2, z], [0, 0, c * 0.04]); l.add(bois, boite(W + 0.4, 0.5, 0.5), [0, H - 0.2, z]); for (const c of [-1, 1]) l.add(bois, boite(1.6, 0.25, 0.3), [c * (W / 2 - 0.9), H - 0.9, z], [0, 0, -c * 0.7]);}
		// rails et traverses
		for (let z = 12; z > -80; z -= 1.1) l.add(bois, boite(2.4, 0.15, 0.35), [0, 0.08, z]);
		for (const c of [-1, 1]) l.add(fer, boite(0.14, 0.16, 92), [c * 0.75, 0.24, -34]);
		// galerie latérale (trou noir à gauche) et étai
		return l.fusion();
	}, []);
	const pret = usePret4();
	return (
		<group>
			<Maillages lot={lots} />
			{rochers.map((u, i) => <mesh key={i} material={roc} position={u.p} rotation={u.r} scale={u.s} castShadow receiveShadow><icosahedronGeometry args={[1, 0]} /></mesh>)}
			{/* wagonnet de minerai */}
			<group position={[0, 0.3, -7]}>
				<mesh geometry={boite(2.0, 1.5, 3.0)} material={matJeu("dv-mine-wag", bois2("dv-mine-wag", "#55524e", 6), 1)} position={[0, 1.1, 0]} castShadow receiveShadow />
				{[-1, 1].map((c) => [-1, 1].map((d) => <mesh key={`${c}${d}`} geometry={cylindre(0.38, 0.38, 0.2, 12)} material={fer} position={[c * 0.75, 0.3, d * 1.0]} rotation={[0, 0, Math.PI / 2]} castShadow />))}
				{[0.5, 1.7].map((y) => <mesh key={y} geometry={boite(2.06, 0.12, 3.06)} material={fer} position={[0, y, 0]} />)}
				{Array.from({length: 9}, (_, i) => <mesh key={i} material={roc} position={[(i % 3 - 1) * 0.55, 1.95 + (i % 2) * 0.15, (Math.floor(i / 3) - 1) * 0.8]} scale={0.45} castShadow><icosahedronGeometry args={[1, 0]} /></mesh>)}
			</group>
			{/* pioches et seaux contre la paroi, tas de pierres */}
			{[-12, -26].map((z) => <group key={z} position={[-W / 2 + 0.7, 0, z]} rotation={[0, 0, 0.25]}><Pioche p={[0, 1.7, 0]} /></group>)}
			{/* lanternes accrochées aux étais : seules lumières chaudes dans le gris */}
			{[6, -10, -26, -42, -58].map((z, i) => <group key={z} position={[i % 2 ? 3.1 : -3.1, H - 1.2, z]}>
				<mesh geometry={boite(0.5, 0.7, 0.5)} material={matLumi("#ffe0b0", 1.2)} />
				<mesh geometry={boite(0.6, 0.12, 0.6)} material={fer} position={[0, 0.42, 0]} />
				<Point p={[0, -0.3, 0]} c="#f0e4d4" i={60} portee={18} ombre={i < 2} />
				<Halo p={[0, 0, 0]} c="#ffb060" s={2.2} o={0.35} />
			</group>)}
			<Poussiere centre={[0, 3, -12]} etendue={[W, H, 40]} n={500} t={t} c="#c8c8d0" taille={0.08} o={0.5} />
			{/* fond de galerie : lueur de la taille au loin */}
			<Point p={[0, 3, -70]} c="#d8d4cc" i={60} portee={20} />
			{pret && mineurs && [[-2.0, -4.5, 40], [2.0, -17, -30], [-1.6, -21, 10], [1.8, -34, -20]].map(([x, z, l], i) => <Perso4 key={i} nom={"M" + i} ouverts {...mineur(i)} pos={[x, 0, z]} lacet={l} t={t + i} ampl={0.3} expr={(["malheureux", "triste", "neutre", "malheureux"] as Expr[])[i] ?? "neutre"} a={{brasD: [30, 10, 40], brasG: [6, 8]}} objetD={i % 2 ? <Pioche p={[0, -0.3, 0.2]} r={[Math.PI / 2, 0, 0]} /> : undefined} />)}
		</group>
	);
};
/** Sac de pièces noué. */
const Sac: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
	<group position={p} scale={s}>
		<mesh material={matUni("#8a6a42", 0.95)} position={[0, 0.45, 0]} scale={[0.55, 0.5, 0.5]} castShadow><sphereGeometry args={[1, 12, 9]} /></mesh>
		<mesh geometry={cylindre(0.14, 0.3, 0.35, 8)} material={matUni("#7a5a36", 0.95)} position={[0, 1.0, 0]} castShadow />
		<mesh geometry={cylindre(0.16, 0.16, 0.08, 8)} material={matUni("#2c4f8c", 0.8)} position={[0, 0.98, 0]} />
	</group>
);
/** Caserne (rang B, bleu) : cour fermée de remparts gris-bleu, oriflammes bleues, table de solde (sacs de pièces, piles d'écus,
 *  registre), file de soldats, râtelier de lances, mannequins d'entraînement. Table au centre, file le long de +z. */
export const CaserneDV: React.FC<{t: number; soldats?: boolean}> = ({t, soldats = true}) => {
	const pm = matJeu("dv-cas-mur", pierre2("dv-cas-mur", ["#7a8294", "#868ea0", "#6e7688", "#929aac"], "#2a2e3a", 6), 6, {relief: 1.1});
	const sol = matJeu("dv-cas-sol", dalles2("dv-cas-sol", ["#9a9a96", "#a6a6a0", "#8c8c88", "#b0b0aa"], "#3a3a38", 7, 1024, 0.15, 0.1), 5, {rug: 0.9, relief: 1.2});
	const bois = matJeu("dv-cas-bois", bois2("dv-cas-bois", "#6a4a2e", 5), 1.5), drap = matJeu("dv-cas-drap", enduit("dv-cas-drap", "#2c4f8c"), 2, {rug: 0.95});
	const lots = useMemo(() => {
		const l = new Lot();
		for (const c of [-1, 1]) {l.add(pm, boite(2, 12, 60), [c * 26, 6, -5]); for (let z = -34; z < 26; z += 3) l.add(pm, boite(2.2, 1.4, 1.5), [c * 26, 12.7, z]);}
		l.add(pm, murPerce(54, 12, 2, [{x: 0, y: 0, w: 7, h: 8, k: 1.3}]), [0, 0, -35]);
		for (let x = -26; x < 27; x += 3) l.add(pm, boite(1.5, 1.4, 2.2), [x, 12.7, -35]);
		l.add(pm, boite(54, 12, 2), [0, 6, 26]);
		// bâtiment de la garnison au fond (étage, fenêtres)
		for (const x of [-16, 16]) l.add(pm, boite(14, 20, 10), [x, 10, -42]);
		return l.fusion();
	}, []);
	const pret = usePret4(), T = DV.caserne.table;
	const piles = useMemo(() => {const r = alea(4); return Array.from({length: 10}, () => ({x: (r() - 0.5) * 5, z: (r() - 0.5) * 1.2, h: 0.15 + r() * 0.5}));}, []);
	return (
		<group>
			<Maillages lot={lots} />
			<mesh geometry={boite(120, 0.2, 120)} material={sol} position={[0, -0.1, -5]} receiveShadow />
			{[-16, 16].map((x) => <Tour key={x} p={[x, 20, -42]} r={4.5} h={10} t={t} drapeau="#2c4f8c" pierreM={pm} />)}
			{[-18, -6, 6, 18].map((x, i) => <Banniere4 key={x} p={[x, 11, -33.9]} c="#2c4f8c" sym="eclair" w={3} h={7.5} t={t + i} bord="#c8d0dc" />)}
			{[-20, -8, 4, 16].map((z, i) => [-1, 1].map((c) => <Banniere4 key={`${z}${c}`} p={[c * 24.9, 10.5, z]} ry={-c * Math.PI / 2} c="#2c4f8c" sym="eclair" w={2.4} h={6} t={t + i + c} bord="#c8d0dc" />))}
			{/* table de solde : tréteaux, nappe bleue, sacs de pièces, piles d'écus, registre et plume, coffre ouvert */}
			<group position={T}>
				<mesh geometry={boite(9, 0.25, 2.6)} material={bois} position={[0, 2.9, 0]} castShadow receiveShadow />
				<mesh geometry={boite(9.2, 1.2, 2.7)} material={drap} position={[0, 2.25, 0.01]} />
				{[-3.8, 3.8].map((x) => <mesh key={x} geometry={boite(0.3, 2.8, 2.2)} material={bois} position={[x, 1.4, 0]} castShadow />)}
				{[-3.2, -2.2, 2.6, 3.4, -1.4].map((x, i) => <Sac key={x} p={[x, 3.02, (i % 2 - 0.5) * 0.7]} s={0.8 + (i % 3) * 0.12} />)}
				{piles.map((u, i) => <mesh key={i} geometry={cylindre(0.22, 0.22, u.h, 12)} material={matUni("#e0b040", 0.3, 0.85)} position={[u.x * 0.5, 3.02 + u.h / 2, u.z]} castShadow />)}
				<mesh geometry={boite(1.4, 0.15, 1.0)} material={matUni("#e8dcc0", 0.9)} position={[1.0, 3.1, 0.3]} rotation={[0, 0.2, 0]} castShadow />
				<mesh geometry={boite(1.5, 1.0, 1.0)} material={bois} position={[5.4, 0.5, 0.4]} castShadow />
				{Array.from({length: 6}, (_, i) => <mesh key={i} material={matUni("#e0b040", 0.3, 0.85)} position={[5.2 + (i % 3) * 0.25, 1.05, 0.3 + Math.floor(i / 3) * 0.3]} scale={[0.25, 0.08, 0.25]}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
				<mesh geometry={boite(1.6, 1.4, 1.4)} material={bois} position={[0, 0.7, -2]} castShadow />
			</group>
			{/* râtelier de lances, mannequins de paille */}
			<group position={[-20, 0, 8]}>
				<mesh geometry={boite(0.3, 3, 6)} material={bois} position={[0, 1.5, 0]} castShadow />
				{Array.from({length: 8}, (_, i) => <mesh key={i} geometry={cylindre(0.06, 0.06, 7, 6)} material={matUni("#6a4a2e", 0.8)} position={[0.35, 3.5, -2.6 + i * 0.75]} rotation={[0, 0, 0.12]} castShadow />)}
			</group>
			{[[18, 6], [18, 14], [12, 20]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>
				<mesh geometry={cylindre(0.12, 0.12, 4.5, 6)} material={bois} position={[0, 2.25, 0]} castShadow />
				<mesh material={matUni("#d8b25a", 1)} position={[0, 3.3, 0]} scale={[0.8, 1.1, 0.6]} castShadow><sphereGeometry args={[1, 10, 8]} /></mesh>
				<mesh geometry={boite(2.4, 0.3, 0.3)} material={bois} position={[0, 3.6, 0]} castShadow />
			</group>)}
			<Collines centre={[0, -1, 0]} r0={80} r1={500} haut={45} seed={12} couleurs={["#5a8a4a", "#6a9a52", "#4a7a42"]} />
			<Nuages centre={[0, 90, -160]} n={10} etendue={[400, 140]} seed={8} taille={1.5} />
			{pret && soldats && Array.from({length: 8}, (_, i) => <Perso4 key={i} nom={"S" + i} ouverts {...soldat(i)} pos={[(i % 2 ? 0.6 : -0.6) + (i === 0 ? 0 : 0), 0, T[2] + 3.6 + i * 2.6]} lacet={180} t={t + i * 0.4} ampl={0.3} expr={(["sourire", "neutre", "joie", "neutre"] as Expr[])[i % 4] ?? "neutre"} a={{brasD: [8, 8], brasG: [6, 8]}} />)}
			{pret && soldats && <Perso4 nom="Tresorier" ouverts {...soldat(42)} pos={[T[0], 0, T[2] - 2.2]} lacet={0} t={t} ampl={0.3} expr="neutre" a={{brasD: [40, 10, 60], brasG: [6, 8]}} />}
		</group>
	);
};
/** Escalier d'honneur du palais (rang S, or) : marches de marbre blanc, tapis cramoisi, balustres, gardes royaux en or de part et
 *  d'autre, façade à colonnes et portes d'or en haut. Bas de l'escalier en z = 0, montée vers -z. */
export const EscalierDV: React.FC<{t: number; gardes?: boolean}> = ({t, gardes = true}) => {
	const {marches: N, giron: G, haut: Hm} = DV.escalier, top = N * Hm, zTop = -N * G;
	const marbre = matJeu("dv-esc-marbre", pierre2("dv-esc-marbre", ["#f2ecde", "#e8e0d0", "#f6f2e8", "#e0d8c6"], "#b0a48a", 2), 3, {rug: 0.35});
	const pm = matJeu("dv-palais", pierre2("dv-palais", ["#e4dccc", "#efe8da", "#d8cebc", "#f2ecde"], "#8a806e", 6), 8);
	const or = matUni("#d6a437", 0.3, 0.8), tapis = matJeu("dv-tr-tapis", enduit("dv-tr-tapis", "#9a1424"), 3, {rug: 0.95});
	const lots = useMemo(() => {
		const l = new Lot();
		for (let i = 0; i < N; i++) l.add(marbre, boite(18, Hm, G + 0.02), [0, (i + 0.5) * Hm, -(i + 0.5) * G]);
		l.add(marbre, boite(18, top, 2), [0, top / 2, zTop - 1]);
		l.add(marbre, boite(60, top, 20), [0, top / 2, zTop - 11]);
		// limons et balustrades
		for (const c of [-1, 1]) {
			for (let i = 0; i < N; i += 1) l.add(marbre, boite(1.2, Hm * (i + 1) + 1.4, G), [c * 9.6, (Hm * (i + 1) + 1.4) / 2, -(i + 0.5) * G]);
			for (let i = 0; i < N; i += 2) l.add(marbre, cylindre(0.18, 0.24, 1.3, 8), [c * 9.6, Hm * (i + 1) + 1.4 + 0.65, -(i + 0.5) * G]);
		}
		// façade à colonnes du palais, fronton
		for (let x = -26; x <= 26; x += 6.5) {l.add(marbre, cylindre(1.0, 1.1, 18, 16), [x, top + 9, zTop - 5]); l.add(or, boite(2.6, 0.8, 2.6), [x, top + 18.4, zTop - 5]);}
		l.add(pm, boite(64, 30, 4), [0, top + 15, zTop - 12]);
		l.add(marbre, boite(62, 2.4, 6), [0, top + 19.8, zTop - 5]);
		return l.fusion();
	}, []);
	const pret = usePret4();
	return (
		<group>
			<Maillages lot={lots} />
			{[-1, 1].map((c) => <mesh key={c} geometry={boite(0.4, 0.4, Math.hypot(N * G, N * Hm) + 2)} material={or} position={[c * 9.6, N * Hm / 2 + 2.3, zTop / 2]} rotation={[Math.atan2(N * Hm, N * G), 0, 0]} castShadow />)}
			{Array.from({length: N}, (_, i) => <mesh key={i} geometry={boite(5, 0.06, G + 0.02)} material={tapis} position={[0, (i + 1) * Hm + 0.03, -(i + 0.5) * G]} receiveShadow />)}
			{Array.from({length: N}, (_, i) => <mesh key={`v${i}`} geometry={boite(5, Hm, 0.04)} material={tapis} position={[0, (i + 0.5) * Hm, -i * G + 0.01]} />)}
			<mesh geometry={boite(60, 0.2, 80)} material={matJeu("dv-esc-parvis", dalles2("dv-esc-parvis", ["#d8ccb4", "#e2d6c0", "#ccc0a8"], "#7a6e5a", 6, 1024, 0.1, 0.1), 5, {rug: 0.6})} position={[0, -0.1, 30]} receiveShadow />
			{/* portes d'or, vitraux, bannières or et cramoisi */}
			<mesh geometry={boite(8, 12, 0.4)} material={matUni("#d8a83a", 0.25, 0.9)} position={[0, top + 6, zTop - 9.9]} castShadow />
			<mesh geometry={boite(0.3, 12, 0.5)} material={matUni("#6a4a1a", 0.5, 0.6)} position={[0, top + 6, zTop - 9.6]} />
			{[-1, 1].map((c) => <Vitrail key={c} p={[c * 13, top + 6, zTop - 9.9]} w={3} h={10} cle={`dvesc${c}`} force={1.3} />)}
			{[-20, -9.75, 9.75, 20].map((x, i) => <Banniere4 key={x} p={[x, top + 17, zTop - 6.2]} c={i % 3 ? "#d6a43a" : "#8a1020"} sym="couronne" w={3} h={9} t={t + i} bord={i % 3 ? "#8a1020" : "#e8b83a"} />)}
			{/* braseros dorés au pied et en haut */}
			{[[-11, 1.5, 2], [11, 1.5, 2], [-11, top, zTop - 2], [11, top, zTop - 2]].map(([x, y, z], i) => <group key={i} position={[x, y, z]}>
				<mesh geometry={cylindre(0.9, 0.4, 1.0, 10)} material={or} position={[0, 2.5, 0]} castShadow />
				<mesh geometry={cylindre(0.2, 0.3, 2.0, 8)} material={or} position={[0, 1.0, 0]} castShadow />
				<Flamme p={[0, 3.0, 0]} s={2.2} t={t} g={i} />
				<Point p={[0, 4, 0]} c="#ffb060" i={40} portee={14} />
			</group>)}
			{/* palais au-delà de la façade : tours aux toits d'or */}
			{[[-34, zTop - 14], [34, zTop - 14]].map(([x, z], i) => <Tour key={i} p={[x, top, z]} r={6} h={36} t={t} pierreM={pm} ardoise={["#d8a83a", "#e8b84a", "#c8962a", "#f0c860"]} drapeau="#e8b02a" />)}
			<Tour p={[0, top + 30, zTop - 20]} r={5} h={20} t={t} pierreM={pm} ardoise={["#d8a83a", "#e8b84a", "#c8962a", "#f0c860"]} cristal="#d8c8ff" />
			<Collines centre={[0, -1, 0]} r0={90} r1={500} haut={40} seed={14} couleurs={["#8a9a3a", "#a0a442", "#7a8a34"]} />
			<Nuages centre={[0, 100, -150]} n={10} etendue={[400, 140]} seed={18} taille={1.6} />
			{pret && gardes && Array.from({length: 10}, (_, i) => {const c = i % 2 ? 1 : -1, k = 2 + Math.floor(i / 2) * 5; return <Perso4 key={i} nom={"E" + i} ouverts {...gardeRoyal(10 + i)} pos={[c * 4.0, (k + 1) * Hm, -(k + 0.5) * G]} lacet={-c * 90} t={t + i * 0.3} ampl={0.2} expr="neutre" a={{brasD: [8, 8], brasG: [6, 8]}} />;})}
		</group>
	);
};

// ================================================================ lumières
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
export const ECL_DV = {
	/** Salle du trône : or chaud, ombres brun-rouge claires, vitraux et lustres en accents. Pas de balance bleue (≠ grande salle). */
	trone: {amb: "salle", ciel: "#1a0e08", brume: ["#3a2214", 70, 200], hemi: ["#ffe0b0", "#6a3a1a", 0.7], soleil: {c: "#ffe0a8", i: 2.4, dir: [-14, 26, 10], ombre: 40},
		face: face("#ffe0c0", 0.6), etal: {expo: 1.15, sat: 0.36, balance: "#fff2dc", ombres: ["#5a2a1a", 0.03], lumieres: ["#ffd890", 0.06], pastel: 0.14}} as P,
	/** Chambre à l'aube : bleu froid, peu de lumière, clé bleue pâle par la lucarne. */
	chambre: {amb: "nuit", ciel: [[0, "#1a2a78"], [0.55, "#4a6ad0"], [0.85, "#a8b8f0"], [1, "#f0c8b8"]], brume: ["#3a4ab0", 60, 260], hemi: ["#8a9ae0", "#2a2a50", 0.55],
		soleil: {c: "#b0c4ff", i: 0.8, dir: [6, 12, -18], ombre: 14}, face: face("#c4ccff", 1.2), etal: {expo: 1.3, sat: 0.05, contraste: 0.04}} as P,
	/** Place du cristal de jour (fête) : soleil doré mi-haut, ombres bleutées claires. */
	place: {amb: "jour", ciel: [[0, "#2a6ad8"], [0.55, "#78b4f4"], [0.9, "#e0ecf6"], [1, "#fae4c4"]], brume: ["#ecdcc8", 160, 700], hemi: ["#a8c4ff", "#c09070", 1.5],
		soleil: {c: "#ffd49a", i: 4.0, dir: [-22, 26, 18], ombre: 45}, face: face("#d4dcff", 4), ombreSoleil: true, etal: {expo: 1.2}} as P,
	/** Mine : gris désaturé, seules les lanternes sont chaudes. */
	mine: {amb: "bougies", ciel: "#2a2a30", brume: ["#5a5a62", 14, 80], hemi: ["#b8b8c4", "#3a3a40", 1.3], soleil: {i: 0},
		face: face("#d0d0dc", 1.2), etal: {expo: 1.7, sat: -0.55, noirs: 0.005, ombres: ["#2a2c34", 0.05], lumieres: ["#dcdce0", 0.05], balance: "#dfe6ff"}} as P,
	/** Caserne : matin clair et froid, dominante bleue. */
	caserne: {amb: "jour", ciel: [[0, "#2458c8"], [0.6, "#6a9ae8"], [1, "#d8e4f4"]], brume: ["#c8d4ec", 120, 500], hemi: ["#a0b8ff", "#7a7a8a", 1.6],
		soleil: {c: "#f0f0ff", i: 3.2, dir: [-18, 22, 20], ombre: 40}, face: face("#d0dcff", 3), ombreSoleil: true, etal: {expo: 1.15, ombres: ["#1a3a9a", 0.06], lumieres: ["#dce8ff", 0.05]}} as P,
	/** Escalier d'honneur : plein soleil doré, dominante or. */
	escalier: {amb: "jour", ciel: [[0, "#3a74d8"], [0.6, "#8ab8f0"], [0.9, "#f0e4c8"], [1, "#ffd8a0"]], brume: ["#f0dcb8", 140, 600], hemi: ["#c8d0ff", "#c8a070", 1.4],
		soleil: {c: "#ffcc80", i: 4.2, dir: [-18, 20, 22], ombre: 45}, face: face("#ffe8d0", 3.5), ombreSoleil: true, etal: {expo: 1.18, lumieres: ["#ffd890", 0.06], ombres: ["#6a4a2a", 0.03]}} as P,
};

/** Registre (ajouté à `LIEUX` de Decors4). */
export const LIEUX_DV = {
	dvTrone: {O: DV.trone.O, Comp: TroneDV, ecl: ECL_DV.trone},
	dvChambre: {O: DV.chambre.O, Comp: ChambreDV, ecl: ECL_DV.chambre},
	dvPlace: {O: DV.place.O, Comp: PlaceDV, ecl: ECL_DV.place},
	dvMine: {O: DV.mine.O, Comp: MineDV, ecl: ECL_DV.mine},
	dvCaserne: {O: DV.caserne.O, Comp: CaserneDV, ecl: ECL_DV.caserne},
	dvEscalier: {O: DV.escalier.O, Comp: EscalierDV, ecl: ECL_DV.escalier},
};
void ADDITIF;
