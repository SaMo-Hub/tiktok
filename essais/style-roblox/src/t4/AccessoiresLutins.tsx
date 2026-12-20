// Accessoires de « Les lutins » (v03-v04, ville-absurde, 17/12/2026). Repères de Perso4 : `extraTete` (centre de la tête, visage
// vers +z, rayon 0,6, yeux vers y +0,17, bouche vers −0,36, menton −0,6), `extraBuste` (torse de y 0 à 2, x ±1, z ±0,5 ; le cou à
// y 2), `extraPiedD`/`extraPiedG` (semelle à y 0, pointe vers +z), objets tenus `objetD`/`objetG` (repère de la main : −y le long
// des doigts, +z devant quand le bras pend). Échelle : Léo (taille 1) mesure 1,52 m = 5,2 unités, donc 1 m ≈ 3,42 unités (`M_U`).
//  - lutin : `BonnetLutin` (feutre vert, revers rouge à dents, grelot), `OreillesLutin`, `ColLutin` (col à pointes rouge et vert),
//    `ChaussonLutin` (pointe recourbée), `Banane` (banane de cheveux du boulanger, `bonnet` = mini-bonnet de lutin dessus) ;
//  - Père Noël : `BonnetPereNoel`, `ColFourrure` (col et capuche du manteau trop grand), `BarbeCollee` (`decolle` 0…1 : un coin se décolle) ;
//  - `Lunettes` (mamie), `BonnetNuit` (le maire au lit), `ChaussureTalon` (vernie à talonnette énorme, `TALON_H`) ;
//  - effet `Pouf` (nuage + étincelles d'or, ~0,55 s) et `poufTenue` (bascule de tenue au cœur du nuage, `POUF_BASCULE`) ;
//  - `Toise` (sucre d'orge géant gradué, trait rouge à 1,50 m ; `geante={false}` = la petite de l'atelier), `toiseY(m)` ;
//  - objets : `Enveloppe`, `Lettre` (texte lisible), `AfficheElecteur`, `Tribune`, `SacCroquettes`, `PinceBarbecue`, `Cles`,
//    `PelucheCroissant`, `LitMaire`, `Traineau` (+ `TRAINEAU_PLACES`).
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mat4} from "./Perso4";
import {alea, nuance, toile} from "./Tex4";
import {normale} from "./Mat4";
import {ADDITIF} from "./Archi4";
import {Barbe} from "./AccessoiresVille";
import type {V3} from "./Decor4";

const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lisse = (x: number) => {const u = cl(x); return u * u * (3 - 2 * u);};
/** 1 m en unités du monde (Léo, taille 1, 5,2 unités = 1,52 m). */
export const M_U = 5.2 / 1.52;
/** Taille Perso4 (relative à Léo) d'un personnage de `m` mètres. */
export const tailleM = (m: number) => m / 1.52;

// ================================================================ matières
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
/** Feutre (bonnets de lutin) : grain fin, petites fibres, relief doux. */
const matFeutre = (c: string) => memoM(`feutre-${c}`, () => {
	const S = 128, r = alea(c.length * 7 + 3);
	const h = document.createElement("canvas"); h.width = h.height = S; const hg = h.getContext("2d")!; hg.fillStyle = "#808080"; hg.fillRect(0, 0, S, S);
	const col = toile(`feutre-${c}`, S, S, (g) => {
		g.fillStyle = c; g.fillRect(0, 0, S, S);
		for (let i = 0; i < 900; i++) {const x = r() * S, y = r() * S, a = r() * 3, l = 2 + r() * 5; g.strokeStyle = nuance(c, 0.85 + r() * 0.3); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
			hg.strokeStyle = r() < 0.5 ? "#9a9a9a" : "#666"; hg.beginPath(); hg.moveTo(x, y); hg.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); hg.stroke();}
	});
	col.wrapS = col.wrapT = THREE.RepeatWrapping; col.repeat.set(4, 4);
	const n = new THREE.CanvasTexture(normale(h, 1.2)); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(4, 4);
	return new THREE.MeshStandardMaterial({map: col, normalMap: n, roughness: 0.95});
});
/** Fourrure blanche (bonnet et col du Père Noël, pompons) : touffes en relief. */
const matFourrure = (c = "#f4f1ea") => memoM(`fourrure-${c}`, () => {
	const S = 128, r = alea(77);
	const h = document.createElement("canvas"); h.width = h.height = S; const hg = h.getContext("2d")!; hg.fillStyle = "#606060"; hg.fillRect(0, 0, S, S);
	const col = toile(`fourrure3d-${c}`, S, S, (g) => {
		g.fillStyle = nuance(c, 0.9); g.fillRect(0, 0, S, S);
		for (let i = 0; i < 260; i++) {const x = r() * S, y = r() * S, rr = 4 + r() * 7; g.fillStyle = nuance(c, 0.9 + r() * 0.14); g.beginPath(); g.ellipse(x, y, rr, rr * 0.7, r() * 3, 0, 7); g.fill();
			const d = hg.createRadialGradient(x, y, 0, x, y, rr); d.addColorStop(0, "#d0d0d0"); d.addColorStop(1, "rgba(96,96,96,0)"); hg.fillStyle = d; hg.beginPath(); hg.arc(x, y, rr, 0, 7); hg.fill();}
	});
	col.wrapS = col.wrapT = THREE.RepeatWrapping; col.repeat.set(5, 2);
	const n = new THREE.CanvasTexture(normale(h, 2.5)); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(5, 2);
	return new THREE.MeshStandardMaterial({map: col, normalMap: n, roughness: 1});
});
const matOr = () => mat4("#f0c445", 0.3, 0.75);
const matVernis = (c = "#121014") => memoM(`vernis-${c}`, () => new THREE.MeshPhysicalMaterial({color: c, roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08}));
const matToile = (cle: string, tx: () => THREE.Texture, rug = 0.8, double = false) => memoM(`toile-${cle}`, () => new THREE.MeshStandardMaterial({map: tx(), roughness: rug, side: double ? THREE.DoubleSide : THREE.FrontSide}));

// ================================================================ géométries
/** Tube balayé le long d'une courbe, rayon variable `r(u)` (u = 0 à la base, 1 au bout), bout fermé en pointe. */
const tubeVar = (pts: V3[], r: (u: number) => number, seg = 40, rad0 = 18) => {
	const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
	const g = new THREE.TubeGeometry(c, seg, 1, rad0, false), p = g.getAttribute("position") as THREE.BufferAttribute, v = new THREE.Vector3();
	for (let i = 0; i <= seg; i++) {const u = i / seg, ctr = c.getPointAt(u), k = r(u); for (let j = 0; j <= rad0; j++) {const n = i * (rad0 + 1) + j; v.fromBufferAttribute(p, n).sub(ctr).multiplyScalar(k).add(ctr); p.setXYZ(n, v.x, v.y, v.z);}}
	g.computeVertexNormals();
	return {g, c};
};
const POMPON = (() => {
	const g = new THREE.IcosahedronGeometry(1, 3), p = g.getAttribute("position") as THREE.BufferAttribute, r = alea(41);
	for (let i = 0; i < p.count; i++) {const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.88 + r() * 0.22); p.setXYZ(i, v.x, v.y, v.z);}
	g.computeVertexNormals(); return g;
})();
/** Grelot : boule d'or fendue, anneau. */
const Grelot: React.FC<{p: V3; s?: number}> = ({p, s = 0.13}) => (
	<group position={p} scale={s}>
		<mesh material={matOr()} castShadow><sphereGeometry args={[1, 18, 12]} /></mesh>
		<mesh material={mat4("#5a3a10", 0.6)} position={[0, -0.25, 0]} rotation={[0, 0, 0]} scale={[1.02, 0.14, 0.3]}><sphereGeometry args={[1, 14, 8]} /></mesh>
		<mesh material={matOr()} position={[0, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.32, 0.1, 6, 14]} /></mesh>
	</group>
);

// ================================================================ lutin
/** Revers à dents (bord du bonnet de lutin) : bande cylindrique dont le bas est découpé en pointes. */
const reversDents = (r: number, h: number, n = 12, dent = 0.12) => {
	const g = new THREE.CylinderGeometry(r, r + 0.02, h + dent, n * 4, 3, true), p = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), f = Math.abs(((a / (Math.PI * 2)) * n * 2 + 100) % 2 - 1); // 0 au creux, 1 à la pointe
		if (y < -h / 2 + 0.001 - dent / 2 + 0.01) p.setY(i, y + dent * (1 - f));
	}
	g.computeVertexNormals(); return g;
};
/** Bonnet de lutin : calotte et longue pointe de feutre qui retombe derrière (vers `cote` : 1 = sa gauche), revers à dents,
 *  grelot d'or au bout. `bas` = bas du revers (0,3 : juste au-dessus des sourcils) ; `long` allonge la pointe ; `penche` (degrés)
 *  bascule la pointe sur le côté. Recouvre le haut des coiffures ordinaires (prendre `court` ou `chauve` dessous). */
export const BonnetLutin: React.FC<{c?: string; revers?: string; bas?: number; r?: number; long?: number; cote?: 1 | -1; penche?: number; grelot?: boolean}> = ({c = "#2f8a3e", revers = "#c8262a", bas = 0.3, r = 0.7, long = 1, cote = 1, penche = 0}) => {
	const {g, bout} = useMemo(() => {
		const L = long, s = cote;
		const pts: V3[] = [[0, bas + 0.05, -0.01], [0, bas + 0.45, -0.03], [0.04 * s, bas + 0.85 * L + 0.1, -0.2], [0.18 * s, bas + 1.08 * L + 0.1, -0.62 * L], [0.34 * s, bas + 0.92 * L + 0.1, -1.02 * L], [0.44 * s, bas + 0.55 * L + 0.1, -1.18 * L]];
		const {g, c: courbe} = tubeVar(pts, (u) => r * Math.pow(1 - u, 1.05) * (u < 0.12 ? 1 : 1 - (u - 0.12) * 0.05) + 0.045, 48, 24);
		return {g, bout: courbe.getPointAt(1).toArray() as V3};
	}, [bas, r, long, cote]);
	const dents = useMemo(() => reversDents(r + 0.05, 0.2, 11, 0.13), [r]);
	return (<group rotation={[0, 0, rad(penche)]}>
		<mesh geometry={g} material={matFeutre(c)} castShadow receiveShadow />
		<mesh geometry={dents} material={matFeutre(revers)} position={[0, bas + 0.16, -0.01]} scale={[1, 1, 1.04]} castShadow receiveShadow />
		<mesh material={matFeutre(revers)} position={[0, bas + 0.28, -0.01]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.04, 1]}><torusGeometry args={[r + 0.05, 0.035, 6, 40]} /></mesh>
		<Grelot p={[bout[0], bout[1] - 0.1, bout[2]]} s={0.14} />
	</group>);
};
/** Oreilles pointues de lutin (couleur de peau), qui sortent sous le revers du bonnet, pointe vers le haut et l'arrière. */
export const OreillesLutin: React.FC<{peau: string; k?: number}> = ({peau, k = 1}) => {
	const geo = useMemo(() => {
		// feuille épaisse : profil en amande, pointe effilée
		const s = new THREE.Shape(); s.moveTo(0, -0.17); s.bezierCurveTo(0.2, -0.16, 0.34, 0.1, 0.62, 0.36); s.bezierCurveTo(0.3, 0.18, 0.08, 0.2, 0, 0.17); s.closePath();
		const g = new THREE.ExtrudeGeometry(s, {depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 14}); g.translate(0, 0, -0.03); return g;
	}, []);
	const creux = useMemo(() => {const s = new THREE.Shape(); s.moveTo(0.05, -0.08); s.bezierCurveTo(0.2, -0.06, 0.3, 0.1, 0.5, 0.28); s.bezierCurveTo(0.26, 0.14, 0.1, 0.12, 0.04, 0.08); s.closePath(); return new THREE.ShapeGeometry(s, 10);}, []);
	return (<group>{[1, -1].map((c) => (
		<group key={c} position={[0.55 * c, 0.08, -0.06]} rotation={[0, c > 0 ? rad(-20) : rad(200), rad(4)]} scale={[k, k, k]}>
			<mesh geometry={geo} material={mat4(peau, 0.6)} castShadow receiveShadow />
			<mesh geometry={creux} material={mat4(nuance(peau, 0.86, 18, -6, -6), 0.65)} position={[0, 0, 0.065]} />
			<mesh geometry={creux} material={mat4(nuance(peau, 0.86, 18, -6, -6), 0.65)} position={[0, 0, -0.065]} rotation={[0, Math.PI, 0]} scale={[-1, 1, 1]} />
		</group>))}
	</group>);
};
/** Pointe de col drapée : part du cou, suit le dessus du torse puis retombe sur la poitrine, le dos ou l'épaule. */
const pointeCol = (az: number, L: number, w: number) => {
	const ex = 0.72, ez = 0.5, y0 = 2.03, o = new THREE.Vector3(Math.sin(az), 0, Math.cos(az)), B = new THREE.Vector3(Math.sin(az) * ex, y0, Math.cos(az) * ez);
	// distance horizontale avant le bord du torse (boîte x ±1, z ±0,5), prolongée un peu
	let d0 = 0; while (d0 < 2 && Math.abs(B.x + o.x * d0) < 1.02 && Math.abs(B.z + o.z * d0) < 0.53) d0 += 0.01;
	const tg = new THREE.Vector3(o.z, 0, -o.x), N = 8, pos: number[] = [], idx: number[] = [];
	const at = (s: number) => s < d0 ? B.clone().addScaledVector(o, s) : B.clone().addScaledVector(o, d0 + 0.03).add(new THREE.Vector3(0, -(s - d0), 0));
	for (let i = 0; i <= N; i++) {
		const s = (i / N) * L, p = at(s), ww = w * (1 - i / N) * 0.5 + 0.004;
		const a = p.clone().addScaledVector(tg, ww), b = p.clone().addScaledVector(tg, -ww);
		pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
		if (i < N) {const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);}
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
/** Col à pointes de lutin (extraBuste) : couronne de pointes rouges et vertes autour du cou ; les pointes de devant et de dos
 *  retombent sur la poitrine, celles des côtés restent sur le dessus des épaules (elles ne traversent pas les bras baissés). */
export const ColLutin: React.FC<{a?: string; b?: string; n?: number; grelots?: boolean; sousBarbe?: boolean}> = ({a = "#c8262a", b = "#2f8a3e", n = 12, grelots = true, sousBarbe = false}) => {
	// `sousBarbe` (18/12/2026, papi et le vieux lutin) : pas de pointes devant, où la barbe longue tombe (elles passaient entre les mèches)
	const pts = useMemo(() => Array.from({length: n}, (_, i) => {
		const az = (i / n) * Math.PI * 2 + Math.PI / n, cote = Math.abs(Math.sin(az));
		return {g: pointeCol(az, cote > 0.8 ? 0.42 : 0.66, cote > 0.8 ? 0.42 : 0.5), i, az};
	}).filter((p) => !sousBarbe || Math.cos(p.az) < 0.45), [n, sousBarbe]);
	return (<group>
		{pts.map(({g, i}) => <mesh key={i} geometry={g} material={memoM(`col-${i % 2 ? a : b}`, () => {const m = (matFeutre(i % 2 ? a : b) as THREE.MeshStandardMaterial).clone(); m.side = THREE.DoubleSide; return m;})} castShadow receiveShadow />)}
		<mesh material={matFeutre(b)} position={[0, 2.02, sousBarbe ? -0.08 : 0]} scale={[0.78, 0.1, sousBarbe ? 0.45 : 0.55]}><cylinderGeometry args={[1, 1, 1, 28]} /></mesh>
		{grelots && !sousBarbe && pts.filter((p) => Math.abs(Math.cos(p.az)) > 0.6 && Math.cos(p.az) > 0).map(({az, i}) => {
			// au bout des pointes de devant (pour une couleur sur deux)
			const z = 0.56, x = Math.sin(az) * 0.72 + Math.sin(az) * 0.05;
			return i % 2 ? <Grelot key={i} p={[x, 2.03 - (0.66 - (0.53 - Math.cos(az) * 0.5)) + 0.05, z]} s={0.07} /> : null;
		})}
	</group>);
};
/** Chausson de lutin (extraPiedD / extraPiedG) : feutre vert à pointe recourbée et grelot. */
export const ChaussonLutin: React.FC<{c?: string}> = ({c = "#1f6a2c"}) => {
	const pointe = useMemo(() => tubeVar([[0, 0.2, 0.3], [0, 0.18, 0.62], [0, 0.3, 0.92], [0, 0.6, 1.02], [0, 0.72, 0.86]], (u) => 0.32 * Math.pow(1 - u, 0.9) + 0.03, 24, 14).g, []);
	return (<group>
		<mesh geometry={useMemo(() => new RoundedBoxGeometry(1.1, 0.46, 1.16, 2, 0.12), [])} material={matFeutre(c)} position={[0, 0.22, 0.04]} castShadow receiveShadow />
		<mesh geometry={pointe} material={matFeutre(c)} castShadow />
		<Grelot p={[0, 0.66, 0.84]} s={0.07} />
	</group>);
};

// ================================================================ banane du boulanger
/** Banane de cheveux (gominée, brillante) qui part du front et s'enroule vers l'avant, au-dessus des yeux ; à porter avec
 *  `coiffure: "court"`. `bonnet` = mini-bonnet de lutin posé sur la banane (le gag du plan 1b). `k` = taille de la banane. */
export const Banane: React.FC<{c: string; bonnet?: boolean; k?: number}> = ({c, bonnet = false, k = 1}) => {
	const {g, sommet} = useMemo(() => {
		const pts: V3[] = [[0, 0.36, -0.45], [0, 0.78, -0.28], [0, 1.1, 0.05], [0, 1.12, 0.42], [0, 0.9, 0.66], [0, 0.66, 0.6]];
		const {g, c: cv} = tubeVar(pts, (u) => (0.34 + 0.18 * Math.sin(Math.min(1, u * 1.25) * Math.PI)) * (u > 0.85 ? 1 - (u - 0.85) * 4 : 1) + 0.04, 40, 22);
		g.scale(1.55, 1, 1);
		let best = new THREE.Vector3(); for (let i = 0; i <= 40; i++) {const p = cv.getPointAt(i / 40); if (p.y > best.y) best = p.clone();}
		return {g, sommet: [0, best.y + 0.4, best.z] as V3};
	}, []);
	const mat = memoM(`banane-${c}`, () => {
		const tx = toile(`stries-banane-${c}`, 256, 64, (gg) => {gg.fillStyle = c; gg.fillRect(0, 0, 256, 64); const r = alea(9); for (let i = 0; i < 26; i++) {const y = r() * 64; gg.fillStyle = r() < 0.5 ? nuance(c, 1.5) : nuance(c, 0.7); gg.fillRect(0, y, 256, 1 + r() * 2);}});
		return new THREE.MeshPhysicalMaterial({map: tx, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25});
	});
	return (<group scale={k}>
		<mesh geometry={g} material={mat} castShadow receiveShadow />
		{bonnet && <group position={sommet} scale={0.6}><BonnetLutin bas={-0.25} r={0.62} long={0.95} /></group>}
	</group>);
};

// ================================================================ mamie, Père Noël, le maire
/** Lunettes rondes (mamie) : cerclage doré fin, verres à peine visibles (ne voilent pas les yeux), branches jusqu'aux oreilles. */
export const Lunettes: React.FC<{c?: string; y?: number; r?: number; ecart?: number}> = ({c = "#c8a050", y = 0.15, r = 0.2, ecart = 0.27}) => {
	const m = mat4(c, 0.3, 0.7);
	const verre = memoM("verre-lunettes", () => new THREE.MeshPhysicalMaterial({color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.08, depthWrite: false}));
	return (<group>
		{[-1, 1].map((k) => {
			const x = k * ecart, z = Math.sqrt(0.36 - x * x) + 0.075;
			return (<group key={k} position={[x, y, z]} rotation={[0, k * rad(13), 0]}>
				<mesh material={m}><torusGeometry args={[r, 0.022, 8, 36]} /></mesh>
				<mesh material={verre}><circleGeometry args={[r, 28]} /></mesh>
				{/* branche vers l'oreille */}
				<mesh material={m} position={[k * (r + 0.02), 0.02, -0.28]} rotation={[0, k * rad(-20), 0]}><boxGeometry args={[0.03, 0.035, 0.56]} /></mesh>
			</group>);
		})}
		<mesh material={m} position={[0, y + 0.05, Math.sqrt(0.36) + 0.1]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.06, 0.018, 6, 12, Math.PI]} /></mesh>
	</group>);
};
/** Bonnet de Père Noël : feutre rouge qui retombe sur le côté, revers et pompon de fourrure. */
export const BonnetPereNoel: React.FC<{c?: string; bas?: number; r?: number; cote?: 1 | -1}> = ({c = "#b81c22", bas = 0.3, r = 0.72, cote = 1}) => {
	const {g, bout} = useMemo(() => {
		const s = cote;
		const {g, c: cv} = tubeVar([[0, bas + 0.1, -0.02], [0, bas + 0.5, -0.06], [0.1 * s, bas + 0.9, -0.2], [0.5 * s, bas + 0.95, -0.35], [0.85 * s, bas + 0.55, -0.4]], (u) => r * Math.pow(1 - u, 1.1) + 0.05, 40, 24);
		return {g, bout: cv.getPointAt(1).toArray() as V3};
	}, [bas, r, cote]);
	return (<group>
		<mesh geometry={g} material={matFeutre(c)} castShadow receiveShadow />
		<mesh material={matFourrure()} position={[0, bas + 0.13, -0.01]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.05, 1]} castShadow><torusGeometry args={[r + 0.04, 0.13, 10, 40]} /></mesh>
		<mesh geometry={POMPON} material={matFourrure()} position={[bout[0], bout[1] - 0.12, bout[2]]} scale={0.22} castShadow />
	</group>);
};
/** Col de fourrure et capuche du manteau du Père Noël porté trop grand (extraBuste) : col énorme qui déborde des épaules, capuche
 *  rouge bordée de fourrure qui pend dans le dos. */
export const ColFourrure: React.FC<{c?: string}> = ({c = "#b81c22"}) => (
	<group>
		<mesh material={matFourrure()} position={[0, 2.05, 0]} scale={[1.1, 0.75, 0.72]} castShadow receiveShadow><torusGeometry args={[0.72, 0.24, 12, 36]} /></mesh>
		<group position={[0, 1.55, -0.62]} rotation={[rad(-8), 0, 0]}>
			<mesh material={matFeutre(c)} scale={[0.75, 0.55, 0.22]} castShadow><sphereGeometry args={[1, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} /></mesh>
			<mesh material={matFourrure()} position={[0, 0.06, 0.02]} rotation={[rad(70), 0, 0]} scale={[0.75, 0.22, 1]}><torusGeometry args={[0.95, 0.12, 8, 30, Math.PI]} /></mesh>
		</group>
	</group>
);
/** Barbe blanche du Père Noël collée sur le visage (mamie, le maire) : la barbe fournie de papi, posée un peu plus bas ; `decolle`
 *  0…1 = le coin droit (côté −x) se décolle et pend (charnière sur la joue gauche), un morceau de scotch reste sur la joue gauche ;
 *  `travers` (degrés) = barbe de travers. */
export const BarbeCollee: React.FC<{decolle?: number; travers?: number; c?: string; plaquee?: boolean}> = ({decolle = 0, travers = 0, c = "#f8f6f0", plaquee = false}) => {
	// `plaquee` (18/12/2026, retour de Sacha sur la Mère Noël) : la barbe épouse le visage comme celle de papi (moustache sous le nez,
	// favoris sur les joues) au lieu d'être agrandie et avancée (la moustache flottait devant la bouche et glissait de 3/4) ; les mèches
	// du bas passent devant le col de fourrure (`devantZ`).
	const P: V3 = [0.5, -0.24, 0.42];
	if (plaquee) return (<group rotation={[0, 0, rad(travers)]}>
		<group position={P} rotation={[rad(-6 * decolle), rad(28 * decolle), rad(-14 * decolle)]}>
			<group position={[-P[0], -P[1], -P[2]]}><Barbe c={c} c2="#d8d4ce" devantZ={0.74} /></group>
		</group>
		<mesh material={memoM("scotch", () => new THREE.MeshStandardMaterial({color: "#f4ecc8", roughness: 0.3, transparent: true, opacity: 0.75}))} position={[0.5, -0.2, 0.36]} rotation={[0, rad(54), rad(-30)]}><planeGeometry args={[0.2, 0.08]} /></mesh>
	</group>);
	return (<group rotation={[0, 0, rad(travers)]}>
		<group position={P} rotation={[rad(-6 * decolle), rad(28 * decolle), rad(-14 * decolle)]}>
			<group position={[-P[0], -P[1], -P[2]]}>
				<group position={[0, -0.03, 0.04]} scale={[1.08, 1.05, 1.1]}><Barbe c={c} c2="#d8d4ce" /></group>
				{/* élastique invisible : la barbe est « collée » ; bande de colle sous le coin qui se décolle */}
			</group>
		</group>
		<mesh material={memoM("scotch", () => new THREE.MeshStandardMaterial({color: "#f4ecc8", roughness: 0.3, transparent: true, opacity: 0.75}))} position={[0.48, -0.12, 0.38]} rotation={[0, rad(52), rad(-30)]}><planeGeometry args={[0.2, 0.08]} /></mesh>
	</group>);
};
/** Bonnet de nuit rayé à pompon (le maire au lit) : long cône mou qui retombe sur le côté. */
export const BonnetNuit: React.FC<{a?: string; b?: string; bas?: number; r?: number}> = ({a = "#2a3a6a", b = "#e8e4dc", bas = 0.3, r = 0.7}) => {
	const {g, bout} = useMemo(() => {
		const {g, c: cv} = tubeVar([[0, bas + 0.05, -0.02], [0, bas + 0.5, -0.06], [-0.2, bas + 0.95, -0.15], [-0.75, bas + 0.85, -0.2], [-1.05, bas + 0.3, -0.18]], (u) => r * Math.pow(1 - u, 1.05) + 0.05, 40, 24);
		return {g, bout: cv.getPointAt(1).toArray() as V3};
	}, [bas, r]);
	const m = memoM(`bnuit-${a}-${b}`, () => new THREE.MeshStandardMaterial({roughness: 0.9, map: toile(`bnuit-${a}-${b}`, 64, 256, (gg) => {for (let x = 0; x < 64; x += 16) {gg.fillStyle = (x / 16) % 2 ? a : b; gg.fillRect(x, 0, 16, 256);}}, [6, 1])}));
	return (<group>
		<mesh geometry={g} material={m} castShadow receiveShadow />
		<mesh material={m} position={[0, bas + 0.1, -0.01]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.04, 1]}><torusGeometry args={[r + 0.02, 0.07, 8, 36]} /></mesh>
		<mesh geometry={POMPON} material={matFourrure("#e8e4dc")} position={[bout[0], bout[1] - 0.06, bout[2]]} scale={0.16} castShadow />
	</group>);
};
/** Hauteur de la talonnette (en unités, à ajouter à `pos[1]` × taille quand le personnage est debout dessus). */
export const TALON_H = 0.85;
/** Chaussure vernie à talonnette énorme (extraPiedD / extraPiedG, ou posée seule) : richelieu noir verni, semelle compensée de
 *  `TALON_H` (≈ 25 cm) avec un filet doré. La semelle est SOUS le pied : le personnage doit être relevé de TALON_H × taille. */
export const ChaussureTalon: React.FC<{p?: V3; r?: V3}> = ({p = [0, 0, 0], r = [0, 0, 0]}) => {
	const dessus = useMemo(() => new RoundedBoxGeometry(1.12, 0.5, 1.3, 3, 0.18), []);
	const semelle = useMemo(() => new RoundedBoxGeometry(1.16, TALON_H, 1.34, 2, 0.06), []);
	return (<group position={p} rotation={r}>
		<mesh geometry={dessus} material={matVernis()} position={[0, 0.2, 0.1]} castShadow receiveShadow />
		<mesh material={matVernis()} position={[0, 0.3, 0.6]} scale={[0.56, 0.24, 0.24]} castShadow><sphereGeometry args={[1, 16, 10]} /></mesh>
		{/* lacets */}
		{[0.2, 0.36].map((z) => <mesh key={z} material={mat4("#1a1a1e", 0.6)} position={[0, 0.46, z]}><boxGeometry args={[0.42, 0.03, 0.05]} /></mesh>)}
		<mesh geometry={semelle} material={matVernis("#1c1a1e")} position={[0, -TALON_H / 2 - 0.04, 0.08]} castShadow receiveShadow />
		<mesh material={matOr()} position={[0, -0.12, 0.08]}><boxGeometry args={[1.18, 0.05, 1.36]} /></mesh>
		<mesh material={matOr()} position={[0, -TALON_H + 0.02, 0.08]}><boxGeometry args={[1.18, 0.04, 1.36]} /></mesh>
	</group>);
};

// ================================================================ effet « pouf »
/** Instant de la bascule de tenue (s depuis le début du pouf) : le nuage couvre alors tout le personnage. */
export const POUF_BASCULE = 0.14;
/** Durée du nuage (les étincelles durent un peu plus, ~0,9 s). */
export const POUF_DUREE = 0.55;
/** Tenue à montrer pendant un pouf commencé il y a `age` s : `avant` jusqu'à la bascule, puis `apres` (qui porte déjà sa taille réduite). */
export const poufTenue = <T,>(avant: T, apres: T, age: number): T => (age < POUF_BASCULE ? avant : apres);
/** Petit rebond d'échelle autour de la bascule (multiplie la taille : 1 → 0,94 → 1,04 → 1) ; 1 hors du pouf. */
export const poufRebond = (age: number) => (age < POUF_BASCULE - 0.06 || age > 0.5 ? 1 : age < POUF_BASCULE ? 1 - (age - POUF_BASCULE + 0.06) : 1 + 0.06 * Math.sin(((age - POUF_BASCULE) / 0.36) * Math.PI) * Math.exp(-(age - POUF_BASCULE) * 4));
const PUFF = (() => {
	const g = new THREE.IcosahedronGeometry(1, 3), p = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {const v = new THREE.Vector3().fromBufferAttribute(p, i); const n = 1 + 0.08 * Math.sin(v.x * 5 + v.y * 3) * Math.sin(v.z * 4 + 1); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z);}
	g.computeVertexNormals(); return g;
})();
const texEtincelle = () => toile("etincelle-pouf", 64, 64, (g) => {
	g.clearRect(0, 0, 64, 64);
	const d = g.createRadialGradient(32, 32, 0, 32, 32, 30); d.addColorStop(0, "rgba(255,255,240,1)"); d.addColorStop(0.25, "rgba(255,220,120,0.9)"); d.addColorStop(1, "rgba(255,180,40,0)");
	g.fillStyle = d; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill();
	g.fillStyle = "rgba(255,250,220,1)"; g.beginPath(); g.moveTo(32, 0); g.lineTo(35, 29); g.lineTo(64, 32); g.lineTo(35, 35); g.lineTo(32, 64); g.lineTo(29, 35); g.lineTo(0, 32); g.lineTo(29, 29); g.closePath(); g.fill();
}, undefined, true);
/** Pouf : nuage blanc qui gonfle d'un coup (0,12 s, dépassement), tient, puis fond en s'éparpillant vers le haut ; éclair blanc au
 *  départ ; une gerbe d'étincelles dorées qui jaillit et retombe en scintillant. `p` = pied du personnage (le nuage est centré à
 *  `h` × 0,5 au-dessus), `age` en secondes depuis le début (rien avant 0), `s` = échelle (1 = un personnage de taille 1),
 *  `lumiere` = intensité d'une lumière dorée brève (0 = aucune ; ~20 en extérieur). */
export const Pouf: React.FC<{p: V3; age: number; s?: number; h?: number; graine?: number; lumiere?: number}> = ({p, age, s = 1, h = 5.2, graine = 1, lumiere = 0}) => {
	const puffs = useMemo(() => {const r = alea(graine * 17 + 5); return Array.from({length: 16}, (_, i) => {
		const a = (i / 16) * Math.PI * 2 + r() * 0.4, el = (r() - 0.5) * 2.2, dir = new THREE.Vector3(Math.cos(a) * Math.cos(el * 0.6), Math.sin(el * 0.7) * 1.3, Math.sin(a) * Math.cos(el * 0.6));
		return {dir, R: 1.0 + r() * 0.75, d: r() * 0.05, vy: 0.6 + r() * 1.2, ph: r() * 6};
	});}, [graine]);
	const etin = useMemo(() => {const r = alea(graine * 31 + 9); return Array.from({length: 46}, () => {
		const a = r() * Math.PI * 2, el = 0.2 + r() * 1.1, v = 4 + r() * 7;
		return {v: new THREE.Vector3(Math.cos(a) * Math.cos(el) * v, Math.sin(el) * v, Math.sin(a) * Math.cos(el) * v), y0: 0.8 + r() * 0.5, d: 0.03 + r() * 0.08, vie: 0.55 + r() * 0.4, ph: r() * 6, t: 0.16 + r() * 0.2};
	});}, [graine]);
	const mNuage = memoM("pouf-nuage", () => new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 1, emissive: "#e8ecff", emissiveIntensity: 0.38}));
	const mEt = memoM("pouf-etincelle", () => new THREE.SpriteMaterial({map: texEtincelle(), color: new THREE.Color(2.2, 1.8, 1.0), transparent: true, depthWrite: false, toneMapped: false, ...ADDITIF}));
	if (age < 0 || age > 1.2) return null;
	const C = new THREE.Vector3(0, h * 0.5, 0);
	const gonfle = (u: number) => (u <= 0 ? 0 : u < 1 ? 1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * 0.25 : 1);
	return (<group position={p} scale={s}>
		{age < POUF_DUREE + 0.25 && puffs.map((q, i) => {
			const a = age - q.d, g0 = gonfle(a / 0.12), fond = lisse((a - 0.28) / (POUF_DUREE - 0.28 + 0.2));
			const sc = q.R * g0 * (1 - fond) * (1 + 0.04 * Math.sin(age * 20 + q.ph));
			if (sc <= 0.01) return null;
			const pos = C.clone().addScaledVector(q.dir, 1.2 + 1.0 * g0 + 1.4 * fond).add(new THREE.Vector3(0, q.vy * fond * 1.6, 0));
			return <mesh key={i} geometry={PUFF} material={mNuage} position={pos} scale={sc} />;
		})}
		{/* éclair blanc du départ */}
		{age < 0.14 && <sprite position={C.toArray()} scale={[7 * (0.5 + age * 6), 7 * (0.5 + age * 6), 1]}><spriteMaterial map={texEtincelle()} color={new THREE.Color(2.6, 2.4, 2.0).multiplyScalar(1 - age / 0.14)} transparent depthWrite={false} toneMapped={false} {...ADDITIF} /></sprite>}
		{etin.map((e, i) => {
			const a = age - e.d; if (a < 0 || a > e.vie) return null;
			const tr = 1 - Math.exp(-a * 3.2), pos = new THREE.Vector3(e.v.x * tr / 3.2, C.y * e.y0 + e.v.y * tr / 3.2 - 4.5 * a * a, e.v.z * tr / 3.2);
			const sc = 0.34 * (1 - a / e.vie) * (0.65 + 0.35 * Math.sin(a * 40 + e.ph));
			return <sprite key={i} material={mEt} position={pos} scale={[sc, sc, 1]} />;
		})}
		{lumiere > 0 && age < 0.6 && <pointLight position={C.toArray()} color="#ffd890" intensity={lumiere * (1 - age / 0.6)} distance={14} decay={2} />}
	</group>);
};

// ================================================================ toise en sucre d'orge
/** Hauteur (unités, au-dessus du sol) d'une graduation de `m` mètres. */
export const toiseY = (m: number) => m * M_U;
const texSucreOrge = () => toile("sucre-orge", 128, 256, (g) => {
	g.fillStyle = "#fbf6ee"; g.fillRect(0, 0, 128, 256);
	g.fillStyle = "#d4202a"; for (let k = -2; k < 6; k++) {g.beginPath(); g.moveTo(0, k * 64); g.lineTo(128, k * 64 + 64); g.lineTo(128, k * 64 + 96); g.lineTo(0, k * 64 + 32); g.closePath(); g.fill();}
	g.fillStyle = "#2f8a3e"; for (let k = -2; k < 6; k++) {g.beginPath(); g.moveTo(0, k * 64 + 40); g.lineTo(128, k * 64 + 104); g.lineTo(128, k * 64 + 110); g.lineTo(0, k * 64 + 46); g.closePath(); g.fill();}
	const d = g.createLinearGradient(0, 0, 128, 0); d.addColorStop(0, "rgba(0,0,0,0.12)"); d.addColorStop(0.45, "rgba(255,255,255,0.15)"); d.addColorStop(1, "rgba(0,0,0,0.12)");
}, [2, 6]);
const matSucre = (rep: [number, number]) => memoM(`sucre-${rep}`, () => {const t = texSucreOrge().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return new THREE.MeshPhysicalMaterial({map: t, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.15});});
/** Réglette graduée (de 0 à `max` m) : traits tous les 5 cm, nombres tous les 10 cm, trait rouge épais à 1,50 m. */
const texReglette = (max: number) => toile(`reglette-${max}`, 256, 2048, (g) => {
	const H = 2048, py = (m: number) => H - (m / max) * H;
	g.fillStyle = "#f6efe0"; g.fillRect(0, 0, 256, H);
	g.strokeStyle = "#c8b898"; g.lineWidth = 6; g.strokeRect(3, 3, 250, H - 6);
	for (let cm = 5; cm < max * 100; cm += 5) {const y = py(cm / 100), dix = cm % 10 === 0; g.fillStyle = "#3a2a1e"; g.fillRect(0, y - (dix ? 3 : 2), dix ? 110 : 60, dix ? 6 : 4);
		if (dix && cm % 20 === 0 && cm !== 150) {g.font = '900 34px Outfit, "Arial Black", sans-serif'; g.textBaseline = "middle"; g.fillText((cm / 100).toFixed(2).replace(".", ","), 118, y);}}
	const y = py(1.5); g.fillStyle = "#d4161e"; g.fillRect(0, y - 9, 256, 18);
	g.fillStyle = "#d4161e"; g.font = '900 46px Outfit, "Arial Black", sans-serif'; g.textBaseline = "bottom"; g.fillText("1,50", 112, y - 14);
});
/** Toise en sucre d'orge : poteau torsadé rouge et blanc (filet vert) à crosse, réglette graduée devant (0 → 2 m, trait rouge à
 *  1,50 m), bras rouge horizontal à 1,50 m sous lequel on passe (vers +x, longueur `bras`), socle enneigé. `lueur` 0…1 fait
 *  briller le trait (au moment d'un pouf). `geante` (défaut) = la toise de la place (crosse à ~2,8 m) ; false = la petite de
 *  l'atelier (fine, sur un socle de bois). Le pied est en `p`, réglette face à +z. */
export const Toise: React.FC<{p?: V3; ry?: number; geante?: boolean; bras?: number; lueur?: number; neige?: boolean}> = ({p = [0, 0, 0], ry = 0, geante = true, bras, lueur = 0, neige = true}) => {
	const R = geante ? 0.34 : 0.17, H = geante ? toiseY(2.62) : toiseY(2.05), B = bras ?? (geante ? 3.6 : 2.2), Y = toiseY(1.5), max = 2;
	const crosse = useMemo(() => new THREE.TorusGeometry(geante ? 1.1 : 0.55, R, 16, 40, Math.PI), [geante, R]);
	const mTrait = memoM("trait-toise", () => new THREE.MeshPhysicalMaterial({color: "#d4161e", roughness: 0.2, clearcoat: 1, emissive: "#ff2a1a", emissiveIntensity: 0}));
	(mTrait as THREE.MeshPhysicalMaterial).emissiveIntensity = 0.25 + lueur * 1.6;
	const reg = memoM(`reglette-${max}`, () => new THREE.MeshStandardMaterial({map: texReglette(max), roughness: 0.6}));
	const RW = geante ? 0.95 : 0.6, RH = toiseY(max);
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		{/* poteau et crosse */}
		<mesh material={matSucre([1, H / (R * 9)])} position={[0, H / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[R, R, H, 28]} /></mesh>
		<mesh geometry={crosse} material={matSucre([10, 1])} position={[-(geante ? 1.1 : 0.55), H, 0]} castShadow />
		<mesh material={matSucre([1, 2])} position={[-(geante ? 2.2 : 1.1), H - (geante ? 0.6 : 0.3), 0]} castShadow><cylinderGeometry args={[R, R, geante ? 1.2 : 0.6, 24]} /></mesh>
		<mesh material={matSucre([1, 1])} position={[-(geante ? 2.2 : 1.1), H - (geante ? 1.2 : 0.6), 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[R, 20, 12]} /></mesh>
		{/* réglette graduée devant le poteau */}
		<mesh material={reg} position={[0, RH / 2, R + 0.06]} receiveShadow><boxGeometry args={[RW, RH, 0.1]} /></mesh>
		<mesh material={mat4("#c8a868", 0.5)} position={[0, RH + 0.04, R + 0.06]}><boxGeometry args={[RW + 0.08, 0.08, 0.14]} /></mesh>
		{/* bras du trait à 1,50 m, et son embout */}
		<mesh material={mTrait} position={[B / 2 + R * 0.5, Y, R * 0.4]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[geante ? 0.11 : 0.07, geante ? 0.11 : 0.07, B, 16]} /></mesh>
		<mesh material={mTrait} position={[B + R * 0.5, Y, R * 0.4]}><sphereGeometry args={[geante ? 0.16 : 0.1, 16, 10]} /></mesh>
		<mesh material={mTrait} position={[0, Y, R * 0.4]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R + 0.04, 0.07, 8, 28]} /></mesh>
		{lueur > 0 && <sprite position={[B / 2, Y, R * 0.4 + 0.1]} scale={[B * 1.6, 1.4 * lueur + 0.2, 1]}><spriteMaterial map={texEtincelle()} color={new THREE.Color(2.4, 0.5, 0.3).multiplyScalar(lueur)} transparent depthWrite={false} toneMapped={false} {...ADDITIF} /></sprite>}
		{/* socle */}
		{geante ? (<group>
			<mesh material={matSucre([8, 1])} position={[0, 0.2, 0]} castShadow receiveShadow><cylinderGeometry args={[1.25, 1.4, 0.4, 32]} /></mesh>
			{neige && <mesh material={mat4("#f2f6fa", 0.9)} position={[0, 0.42, 0]} scale={[1, 0.22, 1]}><sphereGeometry args={[1.2, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>}
		</group>) : (
			<mesh material={mat4("#8a5a34", 0.7)} position={[0, 0.12, 0]} castShadow receiveShadow><boxGeometry args={[1.4, 0.24, 1.2]} /></mesh>
		)}
	</group>);
};

// ================================================================ papiers
/** Enveloppe dorée (lettre du 20 décembre) : papier d'or, rabat fermé par un sceau de cire rouge à l'étoile. Couchée dans le plan
 *  xz (face vers +y), 0,9 × 0,62. `ouverte` 0…1 = rabat relevé. */
export const Enveloppe: React.FC<{p?: V3; r?: V3; ouverte?: number; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], ouverte = 0, s = 1}) => {
	const papier = memoM("env-or", () => new THREE.MeshPhysicalMaterial({color: "#e8b844", roughness: 0.35, metalness: 0.55, clearcoat: 0.4, side: THREE.DoubleSide}));
	const rabat = useMemo(() => {const sh = new THREE.Shape(); sh.moveTo(-0.45, 0); sh.lineTo(0.45, 0); sh.lineTo(0, -0.36); sh.closePath(); return new THREE.ShapeGeometry(sh);}, []);
	return (<group position={p} rotation={r} scale={s}>
		<mesh material={papier} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow><boxGeometry args={[0.9, 0.62, 0.02]} /></mesh>
		<group position={[0, 0.012, -0.31]} rotation={[-Math.PI / 2 - rad(170 * ouverte), 0, 0]}>
			<mesh geometry={rabat} material={papier} position={[0, 0, 0.001]} />
		</group>
		{ouverte < 0.3 && <group position={[0, 0.03, -0.02]}>
			<mesh material={mat4("#a8141c", 0.4)} scale={[1, 0.35, 1]}><cylinderGeometry args={[0.09, 0.1, 0.1, 18]} /></mesh>
			<mesh material={mat4("#d42a2a", 0.35)} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.05, 5]} /></mesh>
		</group>}
	</group>);
};
const texLettre = () => toile("lettre-commande", 1024, 1400, (g) => {
	const d = g.createLinearGradient(0, 0, 1024, 1400); d.addColorStop(0, "#fbf0cc"); d.addColorStop(1, "#f0d898"); g.fillStyle = d; g.fillRect(0, 0, 1024, 1400);
	g.strokeStyle = "#c89a2a"; g.lineWidth = 14; g.strokeRect(30, 30, 964, 1340); g.lineWidth = 3; g.strokeRect(52, 52, 920, 1296);
	g.fillStyle = "#c89a2a"; for (const [x, y] of [[52, 52], [972, 52], [52, 1348], [972, 1348]]) {g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill();}
	g.textAlign = "center"; g.fillStyle = "#7a1414";
	g.font = '900 86px Outfit, "Arial Black", sans-serif'; g.fillText("COMMANDE", 512, 230); g.fillText("SPÉCIALE", 512, 330);
	g.fillStyle = "#3a2410"; g.font = '700 66px Georgia, serif'; g.fillText("Un million de cadeaux.", 512, 520);
	g.font = '700 62px Georgia, serif'; g.fillText("Les lutins rentreront", 512, 660);
	g.fillStyle = "#c8161e"; g.font = '900 120px Outfit, "Arial Black", sans-serif'; g.fillText("EN MARS.", 512, 800);
	g.fillStyle = "#3a2410"; g.font = 'italic 54px Georgia, serif'; g.fillText("Signé : le Maire", 512, 980);
	// signature à grand paraphe
	g.strokeStyle = "#1a2a6a"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(250, 1150); g.bezierCurveTo(300, 1030, 340, 1040, 330, 1150); g.bezierCurveTo(360, 1060, 420, 1060, 410, 1150);
	g.bezierCurveTo(440, 1080, 500, 1080, 520, 1130); g.bezierCurveTo(560, 1190, 640, 1100, 700, 1120); g.bezierCurveTo(780, 1150, 820, 1200, 600, 1215); g.bezierCurveTo(420, 1225, 300, 1200, 260, 1210); g.stroke();
	// tampon de la mairie
	g.save(); g.translate(800, 1200); g.rotate(-0.25); g.strokeStyle = "rgba(180,20,30,0.75)"; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 95, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 70, 0, 7); g.stroke();
	g.fillStyle = "rgba(180,20,30,0.75)"; g.font = '900 30px Outfit, "Arial Black", sans-serif'; g.fillText("MAIRIE", 0, 10); g.restore();
});
/** La lettre dépliée (A4 doré, ~0,72 × 0,98 unités × `s`), lisible : « COMMANDE SPÉCIALE / Un million de cadeaux. / Les lutins
 *  rentreront / EN MARS. / Signé : le Maire », signature et tampon. Face vers +z. */
export const Lettre: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1}) => (
	<group position={p} rotation={r} scale={s}>
		<mesh material={matToile("lettre", texLettre, 0.65)} castShadow receiveShadow><boxGeometry args={[0.72, 0.98, 0.006]} /></mesh>
	</group>
);
const texAffiche = () => toile("affiche-electeur", 768, 1080, (g) => {
	g.fillStyle = "#1f3a8a"; g.fillRect(0, 0, 768, 1080);
	g.fillStyle = "#f4efe4"; g.fillRect(0, 0, 256, 1080); g.fillStyle = "#c8161e"; g.fillRect(512, 0, 256, 1080);
	g.fillStyle = "rgba(255,255,255,0.92)"; g.fillRect(40, 40, 688, 1000);
	// portrait du maire : melon, moustache en guidon, écharpe
	g.fillStyle = "#eebc98"; g.beginPath(); g.ellipse(384, 380, 150, 170, 0, 0, 7); g.fill();
	g.fillStyle = "#26222c"; g.fillRect(214, 190, 340, 40); g.beginPath(); g.ellipse(384, 190, 130, 110, 0, Math.PI, 0); g.fill();
	g.strokeStyle = "#3e2c22"; g.lineWidth = 22; g.lineCap = "round"; g.beginPath(); g.moveTo(290, 430); g.quadraticCurveTo(384, 390, 478, 430); g.stroke();
	g.beginPath(); g.moveTo(290, 430); g.quadraticCurveTo(260, 420, 262, 390); g.moveTo(478, 430); g.quadraticCurveTo(508, 420, 506, 390); g.stroke();
	g.fillStyle = "#1a1a1e"; g.beginPath(); g.arc(330, 340, 14, 0, 7); g.arc(438, 340, 14, 0, 7); g.fill();
	g.strokeStyle = "#1a1a1e"; g.lineWidth = 8; g.beginPath(); g.arc(384, 470, 40, 0.2, Math.PI - 0.2); g.stroke();
	g.textAlign = "center"; g.fillStyle = "#c8161e"; g.font = '900 104px Outfit, "Arial Black", sans-serif'; g.fillText("UN CADEAU", 384, 700);
	g.fillStyle = "#1f3a8a"; g.font = '900 92px Outfit, "Arial Black", sans-serif'; g.fillText("PAR", 384, 800); g.fillText("ÉLECTEUR", 384, 900);
	g.fillStyle = "#3a3a44"; g.font = '700 40px Georgia, serif'; g.fillText("Votez pour votre Maire", 384, 990);
});
/** Affiche de campagne « UN CADEAU PAR ÉLECTEUR » (portrait du maire), sur panneau de bois. Face vers +z, largeur `w`. */
export const AfficheElecteur: React.FC<{p?: V3; ry?: number; w?: number; pied?: boolean}> = ({p = [0, 0, 0], ry = 0, w = 3.2, pied = true}) => {
	const h = w * 1080 / 768;
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<mesh material={matToile("affiche", texAffiche, 0.7)} position={[0, (pied ? 2.2 : 0) + h / 2, 0.06]} castShadow receiveShadow><boxGeometry args={[w, h, 0.02]} /></mesh>
		<mesh material={mat4("#7a4e2c", 0.8)} position={[0, (pied ? 2.2 : 0) + h / 2, 0]} castShadow><boxGeometry args={[w + 0.3, h + 0.3, 0.1]} /></mesh>
		{pied && [-1, 1].map((k) => <mesh key={k} material={mat4("#6a4226", 0.8)} position={[k * w * 0.35, 1.2 + h / 4, -0.1]} castShadow><boxGeometry args={[0.2, 2.4 + h / 2, 0.2]} /></mesh>)}
	</group>);
};
/** Tribune du maire : estrade de bois drapée de bleu-blanc-rouge, pupitre, micro doré. Face vers +z ; le maire se place à (0, 1.2, -0.9). */
export const Tribune: React.FC<{p?: V3; ry?: number}> = ({p = [0, 0, 0], ry = 0}) => {
	const drape = memoM("drape-tricolore", () => new THREE.MeshStandardMaterial({roughness: 0.85, map: toile("drape-tricolore", 384, 128, (g) => {for (let i = 0; i < 3; i++) {g.fillStyle = ["#1f3a8a", "#f4efe4", "#c8161e"][i]; g.fillRect(i * 128, 0, 128, 128);} for (let x = 0; x < 384; x += 24) {g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(x, 0, 6, 128);}})}));
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<mesh material={mat4("#8a5a34", 0.75)} position={[0, 0.6, -1]} castShadow receiveShadow><boxGeometry args={[6, 1.2, 4]} /></mesh>
		<mesh material={drape} position={[0, 0.62, 1.02]} castShadow><boxGeometry args={[6.04, 1.1, 0.04]} /></mesh>
		<mesh material={mat4("#6a4226", 0.7)} position={[0, 2.6, 0.4]} castShadow receiveShadow><boxGeometry args={[2.2, 2.8, 1]} /></mesh>
		<mesh material={drape} position={[0, 2.6, 0.92]}><boxGeometry args={[1.9, 2.2, 0.04]} /></mesh>
		<mesh material={matOr()} position={[0, 4.3, 0.5]} rotation={[rad(-30), 0, 0]}><cylinderGeometry args={[0.03, 0.03, 1, 8]} /></mesh>
		<mesh material={mat4("#2a2a30", 0.5, 0.4)} position={[0, 4.78, 0.76]}><sphereGeometry args={[0.13, 14, 10]} /></mesh>
	</group>);
};

// ================================================================ objets du quotidien
const texSac = () => toile("sac-croquettes", 512, 768, (g) => {
	g.fillStyle = "#e86a1e"; g.fillRect(0, 0, 512, 768); g.fillStyle = "#c84e12"; g.fillRect(0, 0, 512, 60); g.fillRect(0, 708, 512, 60);
	g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(256, 300, 170, 150, 0, 0, 7); g.fill();
	// tête de beagle dessinée
	g.fillStyle = "#c88a4a"; g.beginPath(); g.ellipse(256, 300, 90, 100, 0, 0, 7); g.fill(); g.fillStyle = "#7a4a22"; g.beginPath(); g.ellipse(170, 320, 40, 80, 0.2, 0, 7); g.ellipse(342, 320, 40, 80, -0.2, 0, 7); g.fill();
	g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(256, 340, 46, 60, 0, 0, 7); g.fill(); g.fillStyle = "#1a1a1e"; g.beginPath(); g.ellipse(256, 320, 20, 14, 0, 0, 7); g.arc(222, 270, 10, 0, 7); g.arc(290, 270, 10, 0, 7); g.fill();
	g.textAlign = "center"; g.fillStyle = "#ffffff"; g.font = '900 84px Outfit, "Arial Black", sans-serif'; g.fillText("CROQUETTES", 256, 530);
	g.fillStyle = "#ffd84a"; g.font = '900 120px Outfit, "Arial Black", sans-serif'; g.fillText("10 KG", 256, 660);
	g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(430, 120, 50, 22, 0, 0, 7); g.fill(); for (const [x, y] of [[380, 108], [380, 132], [480, 108], [480, 132]]) {g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill();}
});
/** Sac de croquettes de 10 kg (orange, tête de beagle, « CROQUETTES 10 KG ») : ~2 × 2,8 × 0,8 unités, face vers +z, posé sur sa
 *  base. `ecrase` 0…1 : le sac s'avachit (posé sur une tête, il s'aplatit et déborde). */
export const SacCroquettes: React.FC<{p?: V3; r?: V3; ecrase?: number; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], ecrase = 0, s = 1}) => {
	const geo = useMemo(() => new RoundedBoxGeometry(2, 2.8, 0.8, 4, 0.3), []);
	const m = useMemo(() => {const t = texSac(); return [mat4("#d85a14", 0.6), mat4("#d85a14", 0.6), mat4("#c84e12", 0.6), mat4("#c84e12", 0.6), new THREE.MeshStandardMaterial({map: t, roughness: 0.45}), new THREE.MeshStandardMaterial({map: t, roughness: 0.45})];}, []);
	return (<group position={p} rotation={r} scale={s}>
		<mesh geometry={geo} material={m} position={[0, 1.4 * (1 - 0.45 * ecrase), 0]} scale={[1 + 0.25 * ecrase, 1 - 0.45 * ecrase, 1 + 0.5 * ecrase]} castShadow receiveShadow />
		{/* couture du haut */}
		<mesh material={mat4("#b8420e", 0.6)} position={[0, 2.8 * (1 - 0.45 * ecrase) + 0.02, 0]} scale={[1 + 0.25 * ecrase, 1, 1 + 0.5 * ecrase]}><boxGeometry args={[1.9, 0.14, 0.5]} /></mesh>
	</group>);
};
/** Trousseau de clés (anneau, trois clés, porte-clés pompon rouge), suspendu par l'anneau en (0, 0, 0). */
export const Cles: React.FC<{p?: V3; r?: V3}> = ({p = [0, 0, 0], r = [0, 0, 0]}) => {
	const met = mat4("#c8ccd4", 0.3, 0.85), laiton = mat4("#d8b860", 0.3, 0.8);
	return (<group position={p} rotation={r}>
		<mesh material={met}><torusGeometry args={[0.1, 0.018, 6, 18]} /></mesh>
		{[-0.5, 0, 0.5].map((a, i) => (<group key={i} position={[0, -0.1, 0]} rotation={[0, 0, a]}>
			<mesh material={i === 1 ? laiton : met} position={[0, -0.1, 0]}><cylinderGeometry args={[0.07, 0.07, 0.03, 14]} /></mesh>
			<mesh material={i === 1 ? laiton : met} position={[0, -0.3, 0]}><boxGeometry args={[0.04, 0.32, 0.02]} /></mesh>
			<mesh material={i === 1 ? laiton : met} position={[0.03, -0.38, 0]}><boxGeometry args={[0.05, 0.05, 0.02]} /></mesh>
		</group>))}
		<mesh geometry={POMPON} material={mat4("#c8262a", 0.95)} position={[0.12, -0.24, 0]} scale={0.1} />
	</group>);
};
/** Pince à barbecue (à tenir en `objetD`/`objetG` : poignée dans la main, bras le long de −y) ; `ouvre` 0…1 écarte les mâchoires ;
 *  `cles` = trousseau pincé au bout. Longueur ~1,6 unités (≈ 45 cm). */
export const PinceBarbecue: React.FC<{ouvre?: number; cles?: boolean; p?: V3; r?: V3}> = ({ouvre = 0, cles = true, p = [0, 0.1, 0.12], r = [0, 0, 0]}) => {
	const inox = mat4("#b8bcc4", 0.28, 0.85), a = rad(2 + 7 * ouvre);
	return (<group position={p} rotation={r}>
		<mesh material={mat4("#2a2a2e", 0.6)} position={[0, -0.05, 0]}><boxGeometry args={[0.16, 0.5, 0.2]} /></mesh>
		{[-1, 1].map((k) => (<group key={k} rotation={[k * a, 0, 0]}>
			<mesh material={inox} position={[0, -0.95, k * 0.06]} castShadow><boxGeometry args={[0.12, 1.5, 0.03]} /></mesh>
			<mesh material={inox} position={[0, -1.72, k * 0.035]} rotation={[k * rad(-12), 0, 0]}><boxGeometry args={[0.2, 0.18, 0.03]} /></mesh>
		</group>))}
		{cles && <Cles p={[0, -1.78, 0]} />}
	</group>);
};
/** Peluche en forme de croissant (gag de l'atelier) : corps en croissant doré à bourrelets cousus, deux yeux en boutons, sourire
 *  brodé ; `aiguille` = aiguille et fil qui sortent du dos (en train d'être cousue). ~1 unité de long, face vers +z. */
export const PelucheCroissant: React.FC<{p?: V3; r?: V3; s?: number; aiguille?: boolean}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, aiguille = false}) => {
	const geo = useMemo(() => {
		const pts: V3[] = []; for (let i = 0; i <= 8; i++) {const a = rad(-70 + (140 * i) / 8); pts.push([Math.sin(a) * 0.5, -Math.cos(a) * 0.32 + 0.3, 0]);}
		return tubeVar(pts, (u) => 0.08 + 0.2 * Math.pow(Math.sin(u * Math.PI), 0.8), 48, 20).g;
	}, []);
	const m = memoM("croissant-peluche", () => new THREE.MeshStandardMaterial({roughness: 1, map: toile("croissant-peluche", 256, 64, (g) => {
		g.fillStyle = "#e0a24a"; g.fillRect(0, 0, 256, 64);
		for (let x = 0; x < 256; x += 32) {const d = g.createLinearGradient(x, 0, x + 32, 0); d.addColorStop(0, "#b8742a"); d.addColorStop(0.4, "#f0c070"); d.addColorStop(1, "#c8823a"); g.fillStyle = d; g.fillRect(x, 0, 32, 64); g.strokeStyle = "#7a4a1a"; g.setLineDash([4, 4]); g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke();}
		const r = alea(5); for (let i = 0; i < 400; i++) {g.fillStyle = `rgba(255,240,200,${r() * 0.15})`; g.fillRect(r() * 256, r() * 64, 2, 2);}
	})}));
	return (<group position={p} rotation={r} scale={s}>
		<mesh geometry={geo} material={m} castShadow receiveShadow />
		{[-0.1, 0.1].map((x) => <mesh key={x} material={mat4("#141214", 0.2)} position={[x, 0.03, 0.2]}><sphereGeometry args={[0.04, 12, 8]} /></mesh>)}
		<mesh material={mat4("#6a2a1a", 0.6)} position={[0, -0.04, 0.2]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.05, 0.012, 6, 12, Math.PI]} /></mesh>
		{aiguille && (<group position={[0.12, 0.2, -0.1]} rotation={[rad(-30), 0, rad(-40)]}>
			<mesh material={mat4("#d8dce4", 0.2, 0.9)} position={[0, 0.25, 0]}><cylinderGeometry args={[0.008, 0.008, 0.5, 6]} /></mesh>
			<mesh material={mat4("#c8262a", 0.8)} position={[0.1, 0.55, 0]} rotation={[0, 0, rad(-60)]}><cylinderGeometry args={[0.006, 0.006, 0.4, 5]} /></mesh>
		</group>)}
	</group>);
};

// ================================================================ lit du maire
/** Lit du maire : tête de lit dorée à couronne et « M », couette de velours bordeaux bombée, oreillers, et, au pied, les deux
 *  chaussures à talonnette qui dépassent de la couette (`pieds`). Lit de 4,4 × 7, tête vers −z ; l'oreiller est en `LIT_MAIRE.tete`
 *  (y du matelas : `LIT_MAIRE.matelas`). Le maire s'y couche sous la couette (seule la tête et le bonnet dépassent). */
export const LIT_MAIRE = {tete: [0, 2.5, -2.4] as V3, matelas: 1.6, pieds: [0, 2.0, 3.0] as V3};
export const LitMaire: React.FC<{p?: V3; ry?: number; pieds?: boolean; couette?: number}> = ({p = [0, 0, 0], ry = 0, pieds = true, couette = 1}) => {
	const velours = memoM("velours-maire", () => new THREE.MeshStandardMaterial({color: "#7a1428", roughness: 0.75, map: toile("velours-maire", 128, 128, (g) => {g.fillStyle = "#7a1428"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#e2b443"; g.lineWidth = 3; for (let x = 0; x < 128; x += 32) for (let y = 0; y < 128; y += 32) {g.beginPath(); g.moveTo(x + 16, y + 4); g.lineTo(x + 28, y + 16); g.lineTo(x + 16, y + 28); g.lineTo(x + 4, y + 16); g.closePath(); g.stroke();}}, [5, 6])}));
	const couetteGeo = useMemo(() => {const g = new RoundedBoxGeometry(4.6, 1.2, 5.2, 4, 0.5), q = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) {const x = q.getX(i), y = q.getY(i), z = q.getZ(i); if (y > 0) q.setY(i, y + 0.35 * Math.cos((x / 2.3) * Math.PI / 2) * Math.cos((z / 2.6) * Math.PI / 2));} g.computeVertexNormals(); return g;}, []);
	const bois = mat4("#5a3220", 0.55);
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<mesh material={bois} position={[0, 0.6, 0]} castShadow receiveShadow><boxGeometry args={[4.6, 1.0, 7.2]} /></mesh>
		<mesh material={mat4("#f4f0e6", 0.9)} position={[0, 1.25, 0]} receiveShadow><boxGeometry args={[4.4, 0.5, 7]} /></mesh>
		{/* tête de lit dorée */}
		<mesh material={matOr()} position={[0, 2.8, -3.55]} castShadow><boxGeometry args={[4.8, 4.4, 0.3]} /></mesh>
		<mesh material={velours} position={[0, 2.9, -3.38]}><boxGeometry args={[3.8, 3.2, 0.06]} /></mesh>
		<mesh material={matOr()} position={[0, 5.3, -3.55]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.7, 0.7, 0.3, 24, 1, false, -Math.PI / 2, Math.PI]} /></mesh>
		{[-1.6, -0.8, 0, 0.8, 1.6].map((x, i) => <mesh key={i} material={matOr()} position={[x * 0.4, 5.75 + (i === 2 ? 0.25 : 0), -3.55]}><coneGeometry args={[0.12, 0.5, 4]} /></mesh>)}
		<mesh material={matToile("m-lit", () => toile("m-lit", 128, 128, (g) => {g.clearRect(0, 0, 128, 128); g.fillStyle = "#f0c445"; g.font = 'bold 110px Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("M", 64, 70);}), 0.4)} position={[0, 3.2, -3.34]}><planeGeometry args={[1.2, 1.2]} /></mesh>
		{[-1, 1].map((k) => <mesh key={k} material={matOr()} position={[k * 2.3, 1.6, 3.5]} castShadow><cylinderGeometry args={[0.16, 0.16, 2.2, 12]} /></mesh>)}
		{/* oreillers */}
		{[-1, 1].map((k) => <mesh key={k} material={mat4("#f8f4ec", 0.9)} position={[k * 1.05, 1.75, -2.6]} scale={[0.95, 0.32, 0.6]} castShadow receiveShadow><sphereGeometry args={[1, 20, 12]} /></mesh>)}
		{/* couette */}
		<mesh geometry={couetteGeo} material={velours} position={[0, 1.95, 0.85]} scale={[1, couette, 1]} castShadow receiveShadow />
		<mesh material={mat4("#f4ecd8", 0.85)} position={[0, 2.36, -1.72]} rotation={[rad(-8), 0, 0]} scale={[1, 1, 1]} castShadow><boxGeometry args={[4.5, 0.24, 0.5]} /></mesh>
		{pieds && [-1, 1].map((k) => <ChaussureTalon key={k} p={[k * 0.75, LIT_MAIRE.pieds[1], 3.65]} r={[rad(-92), 0, k * rad(6)]} />)}
	</group>);
};

// ================================================================ traîneau des lutins
/** Places assises du traîneau (repère local : pieds des lutins posés sur le plancher, face vers +z = l'avant). */
export const TRAINEAU_PLACES: V3[] = [[-2.4, 1.6, 4.5], [0, 1.6, 4.5], [2.4, 1.6, 4.5], [-2.4, 1.6, 1.2], [0, 1.6, 1.2], [2.4, 1.6, 1.2], [-2.4, 2.2, -2.2], [0, 2.2, -2.2], [2.4, 2.2, -2.2], [-2.4, 2.8, -5.4], [0, 2.8, -5.4], [2.4, 2.8, -5.4]];
/** Grand traîneau des lutins : caisse rouge laquée à volutes d'or, bancs étagés, patins recourbés à l'avant, lanternes ; `trainee`
 *  0…1 = traînée d'étincelles dorées sous les patins (quand il vole), `t` fait scintiller. Avant vers +z, ~8 × 16. */
export const Traineau: React.FC<{p?: V3; ry?: number; rx?: number; trainee?: number; t?: number}> = ({p = [0, 0, 0], ry = 0, rx = 0, trainee = 0, t = 0}) => {
	const laque = memoM("traineau-laque", () => new THREE.MeshPhysicalMaterial({color: "#b0141c", roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1}));
	const patin = useMemo(() => tubeVar([[0, 0.2, -8], [0, 0.1, 0], [0, 0.2, 5], [0, 1.2, 7.6], [0, 2.8, 7.4], [0, 3.2, 6.2]], () => 0.18, 60, 10).g, []);
	const flanc = useMemo(() => {
		const s = new THREE.Shape(); s.moveTo(-7.5, 1.2); s.lineTo(5.5, 1.2); s.bezierCurveTo(7.2, 1.4, 7.4, 3.2, 6.2, 4.4); s.bezierCurveTo(5.6, 5.0, 4.8, 4.2, 5.4, 3.6); s.lineTo(3.0, 3.0); s.lineTo(-4.5, 4.0); s.bezierCurveTo(-6.5, 4.6, -7.0, 6.8, -8.0, 6.6); s.bezierCurveTo(-8.6, 6.4, -8.4, 5.6, -7.8, 5.4); s.closePath();
		const g = new THREE.ExtrudeGeometry(s, {depth: 0.3, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2, curveSegments: 24}); g.rotateY(-Math.PI / 2); return g;
	}, []);
	const r = alea(5);
	return (<group position={p} rotation={[rad(rx), rad(ry), 0]}>
		{[-1, 1].map((k) => <mesh key={k} geometry={flanc} material={laque} position={[k * 4 - (k > 0 ? 0.3 : 0), 0, 0]} castShadow receiveShadow />)}
		{[-1, 1].map((k) => <mesh key={`v${k}`} material={matOr()} position={[k * 4.05 + (k > 0 ? 0.05 : -0.05), 2.4, 0]}><boxGeometry args={[0.08, 0.2, 12.5]} /></mesh>)}
		<mesh material={laque} position={[0, 1.3, -1]} castShadow receiveShadow><boxGeometry args={[7.8, 0.3, 13]} /></mesh>
		<mesh material={laque} position={[0, 3.0, -7.7]} castShadow><boxGeometry args={[7.8, 3.6, 0.3]} /></mesh>
		<mesh material={laque} position={[0, 2.4, 5.6]} castShadow><boxGeometry args={[7.8, 2.2, 0.3]} /></mesh>
		{/* bancs étagés (dossiers dorés) */}
		{[[4.5, 1.6], [1.2, 1.6], [-2.2, 2.2], [-5.4, 2.8]].map(([z, y], i) => (<group key={i}>
			<mesh material={mat4("#2a5a34", 0.8)} position={[0, y - 0.25, z - 0.3]} castShadow receiveShadow><boxGeometry args={[7.6, 0.5 + (y - 1.6), 1.6]} /></mesh>
			<mesh material={matOr()} position={[0, y + 0.6, z - 1.15]}><boxGeometry args={[7.6, 0.14, 0.14]} /></mesh>
		</group>))}
		{[-1, 1].map((k) => <mesh key={`p${k}`} geometry={patin} material={matOr()} position={[k * 3.2, -0.6, 0]} castShadow />)}
		{[-1, 1].map((k) => [-5, 0, 4].map((z) => <mesh key={`m${k}${z}`} material={matOr()} position={[k * 3.2, 0.3, z]}><cylinderGeometry args={[0.1, 0.1, 1.4, 8]} /></mesh>))}
		{/* lanternes à l'avant */}
		{[-1, 1].map((k) => <group key={`l${k}`} position={[k * 3.9, 4.2, 5.6]}>
			<mesh material={matOr()}><boxGeometry args={[0.45, 0.65, 0.45]} /></mesh>
			<mesh material={memoM("lanterne-tr", () => new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.7, 0.9), toneMapped: false}))}><boxGeometry args={[0.36, 0.5, 0.36]} /></mesh>
		</group>)}
		{trainee > 0 && Array.from({length: 60}, (_, i) => {
			const u = i / 60, z = -8 - u * 26, x = (r() - 0.5) * 6 * (1 + u), y = -0.5 - u * 6 + (r() - 0.5) * 2, sc = (0.5 + 0.5 * Math.sin(t * 18 + i)) * 0.7 * (1 - u) * trainee;
			return <sprite key={`s${i}`} position={[x, y, z]} scale={[sc, sc, 1]}><spriteMaterial map={texEtincelle()} color={new THREE.Color(2.2, 1.8, 0.9)} transparent depthWrite={false} toneMapped={false} {...ADDITIF} /></sprite>;
		})}
	</group>);
};
