// Décors et effets de « La deuxième vie » partie 2 (a29, Anime Cube, 19/12/2026). Même monde et même palette de série que
// LieuxDeuxiemeVie.tsx ; fabriqués en parallèle de l'épisode (src/t4/DeuxiemeVieP2.tsx) qui les branche. API, repères et caméras :
// episodes/a29-deuxieme-vie-p2/decors-dv2.md.
//  - `MaraisDV`   (dvMarais)  : marais au crépuscule vert-gris, passerelle de planches, cabane du fermier sur pilotis (fenêtre chaude,
//                               cheminée qui fume), eau sombre qui reflète (copie miroir + ciel), roseaux, brume en couches, arbres morts.
//  - `CuisineDV`  (dvCuisine) : cuisine du fermier, brun chaud, âtre à feu, `Chaudron` suspendu, table, lanterne, fenêtre sur le marais.
//  - `ForetDV`    (dvForet)   : clairière de nuit bleu lune, arbres low-poly à facettes, racines, herbe, rai de lune.
//  - `FeuillesTombent`, `feuillePos` : feuilles qui virevoltent, option « coupée en deux » à un instant donné.
//  - `CielRouge` : ciel du nord qui vire au rouge ; `YeuxBraiseBete` : les yeux de la Bête dans la fumée.
//  - `ECL_DV2` (lumières par lieu et par plan), `DV2` (repères et vues conseillées), `LIEUX_DV2` (registre, ajouté à `LIEUX`).
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {Flamme} from "./Decor4";
import {ADDITIF, Collines, Faisceau, Halo, Lot, Lune, Maillages, Nuages, Point, Poussiere, Rayon, CielEtoile, boite, cone, cylindre, murPerce, rad} from "./Archi4";
import {alea, toile} from "./Tex4";
import {bois2, enduit, matJeu, matLumi, matUni, pierre2, tuiles} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {Spr, Sprites} from "./FXDeuxiemeVie";

type P = Partial<Eclairage4Props>;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lis = (k: number) => {const x = cl(k); return x * x * (3 - 2 * x);};
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const nrm = (a: V3): V3 => {const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l];};

// ================================================================ repères
/** Chemin de la passerelle du marais (coordonnées locales, y = dessus des planches). */
const PASSERELLE: V3[] = [[0, 0.55, 34], [0, 0.55, 12], [2.8, 0.55, -2], [2.8, 0.55, -14], [0, 0.55, -24.6]];
/** Point et cap (lacet en degrés, 180 = vers -z) à la fraction `u` (0…1) de la passerelle : pour faire marcher Kael. */
export const passerellePas = (u: number): {p: V3; lacet: number} => {
	const L: number[] = []; let tot = 0;
	for (let i = 0; i < PASSERELLE.length - 1; i++) {const d = Math.hypot(PASSERELLE[i + 1][0] - PASSERELLE[i][0], PASSERELLE[i + 1][2] - PASSERELLE[i][2]); L.push(d); tot += d;}
	let s = cl(u) * tot;
	for (let i = 0; i < L.length; i++) {
		if (s <= L[i] || i === L.length - 1) {
			const a = PASSERELLE[i], b = PASSERELLE[i + 1], k = L[i] ? cl(s / L[i]) : 0;
			return {p: [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], lacet: Math.atan2(b[0] - a[0], b[2] - a[2]) * 180 / Math.PI};
		}
		s -= L[i];
	}
	return {p: PASSERELLE[0], lacet: 180};
};
export const DV2 = {
	marais: {O: [28000, 0, 0] as V3, passerelle: PASSERELLE, porche: [0, 2.4, -29.5] as V3, porte: [-2.4, 2.4, -33.1] as V3, fenetre: [2.4, 4.85, -32.9] as V3,
		cheminee: [3.8, 10.2, -37] as V3,
		vues: {large: {de: [-4, 5.2, 36] as V3, vers: [0.6, 4.6, -30] as V3, fov: 50}, cabane: {de: [5, 5, -8] as V3, vers: [0.4, 4.6, -33] as V3, fov: 44}}},
	cuisine: {O: [29000, 0, 0] as V3, X: 10, Z: 7.5, H: 9, atre: [-3.5, 0, -7.5] as V3, chaudron: [-3.5, 0.9, -5.9] as V3, table: [4, 0, -1.5] as V3, lanterne: [3, 6.4, 0.5] as V3,
		fermier: {pos: [-1.2, 0, -5.3] as V3, lacet: 20}, kael: {pos: [1.4, 0, -1.4] as V3, lacet: -140},
		vues: {large: {de: [3.5, 5.4, 6.2] as V3, vers: [-2, 3.4, -5] as V3, fov: 50}, touille: {de: [2.5, 5.2, 4.6] as V3, vers: [-2.2, 3.8, -5.3] as V3, fov: 40}, gpFermier: {de: [1.6, 5.0, 4.6] as V3, vers: [-1.2, 4.7, -5.3] as V3, fov: 32}}},
	foret: {O: [30000, 0, 0] as V3, rayon: 10, racine: [3.4, 0, 2.6] as V3, souche: [-5.6, 0, -3.2] as V3, lune: [-120, 175, -138] as V3,
		vues: {large: {de: [3, 6, 9] as V3, vers: [-0.6, 7.5, -3] as V3, fov: 58}, sol: {de: [6.5, 0.7, 8.5] as V3, vers: [3.4, 0.5, 2.6] as V3, fov: 44}}},
	/** Yeux de la Bête, repère de `VILLAGE_FEU` (à poser dans un groupe à `VILLAGE_FEU.O`). */
	bete: {p: [-1.5, 33, -50] as V3, s: 1},
	/** Mural de la chambre (mur x = 7, repère local de dvChambre). */
	chambre: {mural: {c: [6.97, 3.9, -1.7] as V3, larg: 5.4, haut: 3.6}, seau: [6.1, 0, 1.7] as V3},
};

// ================================================================ outils
const toileLibre = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => {
	const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!);
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
/** Environnement peint pour l'eau et les métaux (équirectangulaire) : ciel pâle à l'horizon, sol sombre. */
const envPeint = (cle: string, haut: string, horizon: string, bas: string, taches?: string) => {
	const T = toile("dv2-env-" + cle, 512, 256, (g) => {
		const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, haut); d.addColorStop(0.46, horizon); d.addColorStop(0.5, horizon); d.addColorStop(0.58, bas); d.addColorStop(1, bas);
		g.fillStyle = d; g.fillRect(0, 0, 512, 256);
		if (taches) {const r = alea(9); for (let i = 0; i < 22; i++) {const x = r() * 512, y = 20 + r() * 100, R = 8 + r() * 26, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, taches); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(x - R, y - R, 2 * R, 2 * R);}}
	});
	T.mapping = THREE.EquirectangularReflectionMapping; T.colorSpace = THREE.SRGBColorSpace;
	return T;
};
const metal = (c: string, rug = 0.35) => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: 0.75, envMap: envPeint("metal", "#cfd8e4", "#f4f0e8", "#4a3c30", "rgba(255,255,255,0.9)"), envMapIntensity: 0.9});
const geoIco = (sx: number, sy: number, sz: number) => new THREE.IcosahedronGeometry(1, 0).scale(sx, sy, sz);

// ================================================================ 1. MARAIS
const BRUME_TEX = () => toile("dv2-brume", 512, 512, (g) => {
	g.clearRect(0, 0, 512, 512); const r = alea(77);
	for (let i = 0; i < 26; i++) {const x = 90 + r() * 330, y = 90 + r() * 330, R = 50 + r() * 110, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(255,255,255,${0.22 + r() * 0.2})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);}
	const m = g.createRadialGradient(256, 256, 60, 256, 256, 256); m.addColorStop(0, "rgba(0,0,0,0)"); m.addColorStop(1, "rgba(0,0,0,1)");
	g.globalCompositeOperation = "destination-out"; g.fillStyle = m; g.fillRect(0, 0, 512, 512);
});
/** Brume basse : nappes horizontales superposées qui dérivent (alpha doux, jamais de bord franc). */
const BrumeBasse: React.FC<{t: number; couleur?: string; n?: number; etendue?: number; haut?: number; o?: number; seed?: number}> = ({t, couleur = "#b4c0a8", n = 22, etendue = 70, haut = 3.2, o = 0.5, seed = 5}) => {
	const nappes = useMemo(() => {const r = alea(seed * 31); return Array.from({length: n}, (_, i) => ({x: (r() - 0.5) * etendue * 1.6, z: (r() - 0.5) * etendue * 2.2 - 6, y: 0.3 + (i / n) * haut + r() * 0.3, s: 26 + r() * 34, ry: r() * 6.28, ph: r() * 6.28, v: 0.04 + r() * 0.06}));}, [n, etendue, haut, seed]);
	const map = BRUME_TEX();
	return (<group>
		{nappes.map((b, i) => <mesh key={i} position={[b.x + Math.sin(t * b.v + b.ph) * 4, b.y, b.z]} rotation={[-Math.PI / 2, 0, b.ry + t * 0.01]} renderOrder={4}>
			<planeGeometry args={[b.s, b.s]} /><meshBasicMaterial map={map} color={couleur} transparent opacity={o * (0.6 + 0.4 * Math.sin(t * 0.2 + b.ph))} depthWrite={false} toneMapped={false} fog={false} side={THREE.DoubleSide} /></mesh>)}
	</group>);
};
/** Roseaux en instances (cônes effilés qui se balancent) + quenouilles brunes au bout de quelques-uns. */
const Roseaux: React.FC<{places: {x: number; z: number; s: number; r: number}[]; t: number; couleurs?: string[]}> = ({places, t, couleurs = ["#5a6a3a", "#6a7a44", "#7a7a48", "#4a5a34", "#8a8a50"]}) => {
	const refs = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)];
	const info = useMemo(() => {const r = alea(808); return places.map(() => ({h: 1.5 + r() * 1.6, ph: r() * 6.28, tx: (r() - 0.5) * 0.3, tz: (r() - 0.5) * 0.3, c: new THREE.Color(couleurs[Math.floor(r() * couleurs.length)]), q: r() < 0.28, w: 0.9 + r() * 0.5}));}, [places, couleurs.join()]);
	const geoR = useMemo(() => new THREE.ConeGeometry(0.075, 1, 4).translate(0, 0.5, 0), []);
	const geoQ = useMemo(() => new THREE.CylinderGeometry(0.1, 0.1, 0.5, 5), []);
	useLayoutEffect(() => {
		const [a, b] = refs.map((x) => x.current!), o = new THREE.Object3D(); let nq = 0;
		places.forEach((p, i) => {
			const q = info[i], sw = Math.sin(t * 1.3 + q.ph + p.x * 0.2) * 0.06 * q.w, sw2 = Math.cos(t * 1.1 + q.ph) * 0.04;
			o.position.set(p.x, -0.05, p.z); o.rotation.set(q.tz + sw2, 0, q.tx + sw); o.scale.set(p.s, q.h * p.s, p.s); o.updateMatrix();
			a.setMatrixAt(i, o.matrix); a.setColorAt(i, q.c);
			if (q.q) {
				const hh = q.h * p.s, tx = q.tx + sw, tz = q.tz + sw2;
				o.position.set(p.x - Math.sin(tx) * hh * 0.86, hh * 0.86 - 0.05 + 0.1, p.z + Math.sin(tz) * hh * 0.86); o.rotation.set(tz, 0, tx); o.scale.set(p.s, p.s, p.s); o.updateMatrix();
				b.setMatrixAt(nq, o.matrix); b.setColorAt(nq, new THREE.Color("#5a3a22")); nq++;
			}
		});
		b.count = nq;
		for (const m of [a, b]) {m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere();}
	});
	const nQ = info.filter((q) => q.q).length;
	return (<group>
		<instancedMesh ref={refs[0]} args={[undefined, undefined, places.length]} geometry={geoR} castShadow><meshStandardMaterial roughness={0.9} flatShading side={THREE.DoubleSide} /></instancedMesh>
		<instancedMesh ref={refs[1]} args={[undefined, undefined, Math.max(1, nQ)]} geometry={geoQ}><meshStandardMaterial roughness={0.9} flatShading /></instancedMesh>
	</group>);
};
/** Arbre mort : fût qui penche, branches nues en deux étages (cylindres effilés). */
const arbreMort = (l: Lot, m: THREE.Material, p: V3, s: number, seed: number) => {
	const r = alea(seed), h = (6 + r() * 4) * s, pen = (r() - 0.5) * 0.25, pen2 = (r() - 0.5) * 0.2;
	l.add(m, cylindre(0.14 * s, 0.34 * s, h, 5), [p[0], p[1] + h / 2 - 1.2, p[2]], [pen2, 0, pen]);
	const base = new THREE.Vector3(p[0], p[1] - 1.2, p[2]), top = new THREE.Vector3(p[0] - Math.sin(pen) * h, p[1] - 1.2 + Math.cos(pen) * h, p[2] + Math.sin(pen2) * h);
	const nb = 4 + Math.floor(r() * 3);
	for (let i = 0; i < nb; i++) {
		const u = 0.38 + (i / nb) * 0.6, az = r() * 6.28 + i * 2.1, len = (2.6 + r() * 2.2) * s * (1.15 - u * 0.5), inc = 0.7 + r() * 0.5;
		const o = base.clone().lerp(top, u), dir = new THREE.Vector3(Math.sin(az) * Math.sin(inc), Math.cos(inc), Math.cos(az) * Math.sin(inc));
		const mid = o.clone().addScaledVector(dir, len / 2);
		const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), e = new THREE.Euler().setFromQuaternion(q, "YXZ");
		l.add(m, cylindre(0.03 * s, 0.1 * s, len, 4), [mid.x, mid.y, mid.z], [e.x, e.y, e.z]);
		if (r() < 0.7) { // brindille
			const o2 = o.clone().addScaledVector(dir, len * 0.7), d2 = new THREE.Vector3(Math.sin(az + 1.2) * 0.9, 0.6, Math.cos(az + 1.2) * 0.9).normalize(), l2 = len * 0.5;
			const m2 = o2.clone().addScaledVector(d2, l2 / 2), q2 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d2), e2 = new THREE.Euler().setFromQuaternion(q2, "YXZ");
			l.add(m, cylindre(0.02 * s, 0.05 * s, l2, 4), [m2.x, m2.y, m2.z], [e2.x, e2.y, e2.z]);
		}
	}
};
export const MaraisDV: React.FC<{t: number; kael?: boolean}> = ({t}) => {
	const {O, porche} = DV2.marais;
	void O;
	const lots = useMemo(() => {
		const planche = matJeu("dv2-ma-planche", bois2("dv2-ma-planche", "#6a5a46", 9, 512, false), [3, 3], {rug: 0.9});
		const pilotis = matJeu("dv2-ma-pilotis", bois2("dv2-ma-pilotis", "#4a3c2c", 4), [1, 3], {rug: 0.9});
		const mur = matJeu("dv2-ma-mur", bois2("dv2-ma-mur", "#5e4a34", 8), [3, 4], {rug: 0.9});
		const murClair = matJeu("dv2-ma-mur2", bois2("dv2-ma-mur2", "#7a6446", 8), [3, 4], {rug: 0.9});
		const toit = matJeu("dv2-ma-toit", tuiles("dv2-ma-toit", "#4c5240"), [4, 3], {rug: 0.95});
		const pierre = matJeu("dv2-ma-cheminee", pierre2("dv2-ma-chem", ["#6a6860", "#7a766a", "#5a5850"], "#2a2820", 5), 3);
		const corde = matUni("#a89868", 0.95), mort = matUni("#3c3a34", 0.95), fer = matUni("#2a2826", 0.5, 0.6);
		const l = new Lot(), a = new Lot();
		// passerelle : planches, longerons, poteaux et cordes
		for (let i = 0; i < PASSERELLE.length - 1; i++) {
			const A = PASSERELLE[i], B = PASSERELLE[i + 1], L = Math.hypot(B[0] - A[0], B[2] - A[2]), yaw = Math.atan2(B[0] - A[0], B[2] - A[2]);
			const dir: V3 = [Math.sin(yaw), 0, Math.cos(yaw)], lat: V3 = [Math.cos(yaw), 0, -Math.sin(yaw)], r = alea(i + 5);
			for (let s = 0; s < L + 0.3; s += 0.6) l.add(planche, boite(2.7 + (r() - 0.5) * 0.15, 0.13, 0.52), [A[0] + dir[0] * s, A[1] - 0.06 + (r() - 0.5) * 0.02, A[2] + dir[2] * s], [0, yaw + (r() - 0.5) * 0.05, 0]);
			for (const c of [-1, 1]) l.add(pilotis, boite(0.22, 0.26, L + 0.5), [A[0] + dir[0] * L / 2 + lat[0] * c * 1.1, A[1] - 0.32, A[2] + dir[2] * L / 2 + lat[2] * c * 1.1], [0, yaw, 0]);
			for (let s = 0.4; s < L; s += 3.4) for (const c of [-1, 1]) {
				const px = A[0] + dir[0] * s + lat[0] * c * 1.42, pz = A[2] + dir[2] * s + lat[2] * c * 1.42, hh = 3.6 + (r() - 0.5) * 0.5;
				l.add(pilotis, cylindre(0.1, 0.13, hh, 6), [px, A[1] + hh / 2 - 2.0, pz], [(r() - 0.5) * 0.06, 0, (r() - 0.5) * 0.06]);
				l.add(corde, cylindre(0.045, 0.045, 3.4, 5), [px + dir[0] * 1.7, A[1] + 0.95 + 0.03, pz + dir[2] * 1.7], [Math.PI / 2 + Math.atan2(0, 1), yaw, 0]);
			}
		}
		// perron : 7 marches de la passerelle au porche
		for (let i = 1; i <= 7; i++) l.add(planche, boite(2.9, 0.15, 0.72), [0, 0.55 + i * 0.264 - 0.07, -24.6 - (i - 0.5) * 0.7], [0, 0, 0]);
		for (const c of [-1, 1]) l.add(pilotis, boite(0.18, 0.3, 5.4), [c * 1.5, 1.45, -27.2], [-0.37, 0, 0]);
		// porche et cabane sur pilotis
		const Y = porche[1];
		l.add(planche, boite(11.4, 0.3, 4.6), [0, Y - 0.15, -31.3]);
		l.add(planche, boite(11.4, 0.3, 8.6), [0, Y - 0.15, -37.3]);
		for (const x of [-5.2, 5.2]) for (const z of [-29.4, -32.4, -36, -40.2]) l.add(pilotis, cylindre(0.3, 0.38, Y + 3.4, 7), [x, (Y - 3.4) / 2, z]);
		for (const x of [-5.2, 5.2]) l.add(pilotis, boite(0.2, 0.2, 11), [x, 0.2, -34.8]);
		for (const z of [-30.4, -36]) l.add(pilotis, boite(10.8, 0.2, 0.2), [0, 0.5, z]);
		l.add(pilotis, boite(0.18, 0.18, 4.4), [-5.2, 1.3, -31], [0.3, 0, 0]); l.add(pilotis, boite(0.18, 0.18, 4.4), [5.2, 1.3, -31], [-0.3, 0, 0]);
		// garde-corps du porche
		for (const c of [-1, 1]) {l.add(pilotis, boite(0.14, 0.14, 4.4), [c * 5.5, Y + 1.3, -31.3]); for (const z of [-29.3, -31.3, -33.2]) l.add(pilotis, boite(0.16, 1.3, 0.16), [c * 5.5, Y + 0.65, z]);}
		l.add(pilotis, boite(5.0, 0.14, 0.14), [-3.1, Y + 1.3, -29.2]); l.add(pilotis, boite(5.0, 0.14, 0.14), [3.1, Y + 1.3, -29.2]);
		// murs : façade percée (fenêtre + porte), côtés et fond
		const hm = 4.6, zf = -33.1;
		l.add(mur, murPerce(10.8, hm, 0.4, [{x: 2.4, y: 1.5, w: 2.4, h: 1.9, carre: true}, {x: -2.4, y: 0, w: 1.9, h: 3.3, carre: true}]), [0, Y, zf]);
		l.add(mur, boite(0.4, hm, 8.2), [-5.2, Y + hm / 2, -37.1]); l.add(mur, boite(0.4, hm, 8.2), [5.2, Y + hm / 2, -37.1]); l.add(mur, boite(10.8, hm, 0.4), [0, Y + hm / 2, -41.1]);
		for (const x of [-5.4, -1.6, 1.6, 5.4]) l.add(pilotis, boite(0.34, hm, 0.5), [x, Y + hm / 2, zf + 0.15]);
		l.add(pilotis, boite(10.9, 0.3, 0.5), [0, Y + hm, zf + 0.15]); l.add(pilotis, boite(10.9, 0.3, 0.5), [0, Y + 0.15, zf + 0.15]);
		l.add(murClair, boite(2.0, 0.16, 0.7), [2.4, Y + 1.42, zf + 0.35]); // appui de la fenêtre
		// toit à deux pentes + pignons + cheminée
		const pente = 0.5, demi = 4.9, Ls = demi / Math.cos(pente), ht = demi * Math.tan(pente), y0 = Y + hm + 0.1;
		for (const k of [-1, 1]) l.add(toit, boite(12.6, 0.34, Ls + 0.4), [0, y0 + ht / 2 + 0.15, -37.1 + k * demi / 2 * 1.0], [k * pente, 0, 0]);
		l.add(pilotis, boite(12.8, 0.3, 0.5), [0, y0 + ht + 0.15, -37.1]);
		const pig = new THREE.Shape([new THREE.Vector2(-4.3, 0), new THREE.Vector2(4.3, 0), new THREE.Vector2(0, ht * 0.92)]);
		for (const k of [-1, 1]) l.add(murClair, new THREE.ExtrudeGeometry(pig, {depth: 0.3, bevelEnabled: false}), [k * 5.35, y0, -37.1], [0, Math.PI / 2, 0]);
		l.add(pierre, boite(1.5, 6.0, 1.5), [3.8, y0 + 1.6, -38.2]); l.add(pierre, boite(1.9, 0.4, 1.9), [3.8, y0 + 4.7, -38.2]);
		l.add(fer, boite(1.1, 0.3, 1.1), [3.8, y0 + 4.95, -38.2]);
		// accessoires : barque amarrée, tonneau, caisse, filet suspendu
		l.add(planche, boite(2.0, 0.35, 5.2), [-8.4, 0.05, -29.4], [0, 0.15, 0.05]);
		for (const c of [-1, 1]) l.add(planche, boite(0.16, 0.7, 5.0), [-8.4 + c * 0.95, 0.35, -29.4], [0, 0.15, c * 0.12]);
		l.add(pilotis, cylindre(0.5, 0.55, 1.2, 9), [4.0, Y + 0.6, -30.4]); l.add(fer, cylindre(0.56, 0.56, 0.1, 9, true), [4.0, Y + 0.3, -30.4]); l.add(fer, cylindre(0.56, 0.56, 0.1, 9, true), [4.0, Y + 0.9, -30.4]);
		l.add(murClair, boite(1.3, 0.9, 1.1), [-4.4, Y + 0.45, -30.2], [0, 0.3, 0]);
		l.add(pilotis, boite(0.16, 2.6, 0.16), [-3.4, Y + 1.3, -29.2]);
		// arbres morts : près de la passerelle et en lointain
		const pl: [number, number, number, number][] = [[-9, 18, 1.1, 1], [8, 10, 1.25, 2], [-12, -6, 1.2, 3], [11, -14, 1.0, 4], [-18, 30, 1.4, 5], [16, 26, 1.3, 6], [-9, -22, 1.1, 7], [14, -30, 1.3, 8],
			[-24, 8, 1.5, 9], [24, -2, 1.5, 10], [-34, -24, 1.6, 11], [30, 14, 1.5, 12], [-46, 4, 1.8, 13], [44, -20, 1.8, 14], [-62, -40, 2.1, 15], [58, 10, 2.1, 16], [-20, -55, 2.0, 17], [22, -62, 2.2, 18]];
		for (const [x, z, s, sd] of pl) arbreMort(a, mort, [x, 0, z], s, sd * 7);
		return {obj: l.fusion(), arb: a.fusion()};
	}, []);
	// placement des roseaux : touffes de chaque côté de la passerelle (sans la recouvrir) et loin
	const roseaux = useMemo(() => {
		const r = alea(41), out: {x: number; z: number; s: number; r: number}[] = [];
		const touffe = (cx: number, cz: number, n: number, ray: number) => {for (let i = 0; i < n; i++) {const a = r() * 6.28, d = Math.sqrt(r()) * ray; out.push({x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d, s: 0.8 + r() * 0.5, r: r()});}};
		for (let z = 36; z > -30; z -= 3.4) for (const c of [-1, 1]) if (r() < 0.8) if (r() < 0.55) touffe(PASSERELLE.reduce((x, p, i, A) => (i && z <= A[i - 1][2] && z > p[2] ? A[i - 1][0] + (p[0] - A[i - 1][0]) * (A[i - 1][2] - z) / (A[i - 1][2] - p[2]) : x), 0) + c * (4.6 + r() * 5.5), z + r() * 2, 4 + Math.floor(r() * 4), 1.6);
		for (let i = 0; i < 34; i++) {const a = r() * 6.28, d = 14 + r() * 60; touffe(Math.cos(a) * d, Math.sin(a) * d - 10, 10, 2.4);}
		for (let i = 0; i < 8; i++) touffe(-7 + r() * 14, -43 - r() * 6, 8, 3);
		return out;
	}, []);
	const eau = useMemo(() => {
		const g = new THREE.PlaneGeometry(320, 320, 160, 160).rotateX(-Math.PI / 2), p = g.getAttribute("position"), r = alea(12);
		for (let i = 0; i < p.count; i++) p.setY(i, (r() - 0.5) * 0.09);
		return g.toNonIndexed();
	}, []);
	const matEau = useMemo(() => new THREE.MeshPhysicalMaterial({color: "#0a1614", roughness: 0.12, metalness: 0.1, clearcoat: 0.35, clearcoatRoughness: 0.1, flatShading: true, transparent: true, opacity: 0.9,
		envMap: envPeint("marais", "#3a4a46", "#a0a880", "#1a2220", "rgba(255,240,200,0.6)"), envMapIntensity: 0.55, depthWrite: true}), []);
	const nenu = useMemo(() => {const r = alea(6); return Array.from({length: 46}, () => ({x: (r() - 0.5) * 70, z: 30 - r() * 80, s: 0.5 + r() * 0.5, c: ["#4a6a30", "#5a7a38", "#3e5a2a"][Math.floor(r() * 3)]}));}, []);
	const fume: Spr[] = [];
	for (let j = 0; j < 22; j++) {
		const u = (t * 0.055 + j / 22) % 1, ch = DV2.marais.cheminee, sz = 1.4 + u * 6.2;
		fume.push({p: [ch[0] - 0.4 + Math.pow(u, 1.5) * 16 + Math.sin(u * 6 + j) * 0.6, ch[1] - 0.2 + u * 26, ch[2] - 1.2 + Math.sin(u * 4 + j * 2) * 0.8], w: sz, h: sz, rot: j * 1.9, c: [0.34 + u * 0.1, 0.39 + u * 0.1, 0.37 + u * 0.1],
			a: 0.9 * (1 - lis((u - 0.5) / 0.5)) * lis(u / 0.06), q: (1 - u) * 0.16, g: j * 0.37});
	}
	fume.reverse();
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.arb} />
			{/* reflet : copie miroir de la cabane, des arbres et de la passerelle sous l'eau (visible à travers l'eau sombre) */}
			<group scale={[1, -1, 1]}><Maillages lot={lots.obj} ombre={false} recoit={false} /><Maillages lot={lots.arb} ombre={false} recoit={false} /></group>
			<mesh geometry={eau} material={matEau} receiveShadow renderOrder={2} />
			{nenu.map((n, i) => <mesh key={i} position={[n.x, 0.06, n.z]} scale={n.s * 1.6} rotation={[-Math.PI / 2, 0, i]}><circleGeometry args={[1, 7]} /><meshStandardMaterial color={n.c} roughness={0.8} /></mesh>)}
			<Roseaux places={roseaux} t={t} />
			{/* fenêtre chaude : intérieur éclairé derrière le cadre, reflet orangé dans l'eau, lanterne du porche */}
			<mesh material={matLumi("#ffb454", 1.5)} position={[2.4, 4.85, -33.5]}><planeGeometry args={[2.4, 1.9]} /></mesh>
			<mesh geometry={boite(0.1, 1.9, 0.1)} material={matUni("#2c2218", 0.9)} position={[2.4, 4.85, -32.95]} />
			<mesh geometry={boite(2.4, 0.1, 0.1)} material={matUni("#2c2218", 0.9)} position={[2.4, 4.85, -32.95]} />
			<mesh geometry={boite(0.7, 0.9, 0.05)} material={matUni("#2a1a12", 0.9)} position={[3.1, 4.4, -33.3]} />
			<Halo p={[2.4, 5.5, -32.6]} c="#ffa840" s={9} o={0.5} />
			<Point p={[2.4, 5.4, -31.2]} c="#ffb256" i={140} portee={26} />
			<Point p={[2.4, 5.6, -35.2]} c="#ffa040" i={60} portee={10} />
			<Sprites forme="doux" t={t} melange="additif" emissif={1.1} items={[{p: [2.4, 0.2, -31.5], w: 3.6, h: 22, c: "#ff9a38", a: 0.45, rot: Math.PI / 2}, {p: [2.4, 0.2, -31.5], w: 1.4, h: 14, c: "#ffd070", a: 0.35, rot: Math.PI / 2}]} />
			<group position={[-3.6, 4.4, -32.2]}>
				<mesh geometry={boite(0.4, 0.55, 0.4)} material={matUni("#1e1b22", 0.5, 0.75)} />
				<mesh material={matLumi("#ffb454", 1.6)} position={[0, 0, 0.0]} scale={[0.26, 0.4, 0.26]}><boxGeometry args={[1, 1, 1]} /></mesh>
				<Halo p={[0, 0, 0.2]} c="#ffb050" s={4.4} o={0.45} />
				<Point p={[0, 0, 0.6]} c="#ffc070" i={40} portee={12} />
			</group>
			<Sprites forme="fumee" items={fume} t={t} melange="alpha" />
			<BrumeBasse t={t} />
			<BrumeBasse t={t + 20} couleur="#9aa890" n={10} etendue={160} haut={5} o={0.4} seed={9} />
			<Collines centre={[0, -0.3, 0]} r0={130} r1={620} haut={40} seed={4} couleurs={["#2a3a30", "#32443a", "#26362c", "#3a4a3c"]} />
			<Nuages centre={[0, 95, -240]} n={9} etendue={[420, 120]} seed={7} taille={1.6} couleur="#8a9c90" ombre="#4a5a54" />
		</group>
	);
};

// ================================================================ 2. CUISINE
/** Lanterne de fer et de verre, suspendue à une chaîne (lumière chaude avec ombres). */
const LanterneDV: React.FC<{p: V3; t: number; i?: number}> = ({p, t, i = 46}) => {
	const fer = matUni("#1e1b22", 0.5, 0.75), fl = 1 + Math.sin(t * 7.3) * 0.04 + Math.sin(t * 13) * 0.03;
	return (<group position={p}>
		<mesh geometry={cylindre(0.025, 0.025, 2.4, 4)} material={fer} position={[0, 1.7, 0]} />
		<mesh geometry={cylindre(0.4, 0.2, 0.25, 6)} material={fer} position={[0, 0.65, 0]} />
		<mesh geometry={cylindre(0.2, 0.34, 0.25, 6)} material={fer} position={[0, -0.7, 0]} />
		{[0, 1, 2, 3].map((k) => <mesh key={k} geometry={boite(0.05, 1.2, 0.05)} material={fer} position={[Math.cos(k * 1.571 + 0.78) * 0.3, 0, Math.sin(k * 1.571 + 0.78) * 0.3]} />)}
		<mesh material={matLumi("#ffc070", 1.15 * fl)} scale={[0.26, 0.5, 0.26]}><sphereGeometry args={[1, 8, 6]} /></mesh>
		<Flamme p={[0, -0.35, 0]} s={1.1} t={t} g={3} />
		<Halo p={[0, 0, 0]} c="#ffc070" s={6} o={0.35} />
		<Point p={[0, -0.2, 0]} c="#ffc474" i={i * fl} portee={24} ombre />
	</group>);
};
/** Chaudron de fonte (marmite) : ventre à facettes, bord épais, anse, trois pieds ; soupe verdâtre à bulles, vapeur qui monte.
 *  `p` = base des pieds (sol de l'âtre), bord supérieur à p.y + 2,2 (à hauteur de taille quand p.y ≈ 0,5). `suspendu` = sans pieds (chaîne). */
export const Chaudron: React.FC<{p?: V3; t: number; s?: number; soupe?: boolean; vapeur?: number; suspendu?: boolean}> = ({p = [0, 0, 0], t, s = 1, soupe = true, vapeur = 1, suspendu = false}) => {
	const geo = useMemo(() => {const pts = [[0, 0.35], [0.8, 0.38], [1.28, 0.95], [1.4, 1.4], [1.3, 1.9], [1.34, 2.1], [1.2, 2.2]].map(([x, y]) => new THREE.Vector2(x, y)); const g = new THREE.LatheGeometry(pts, 10).toNonIndexed(); g.computeVertexNormals(); return g;}, []);
	const interieur = useMemo(() => {const pts = [[1.2, 2.2], [1.1, 2.1], [1.1, 1.4], [0.7, 0.55], [0, 0.5]].map(([x, y]) => new THREE.Vector2(x, y)); const g = new THREE.LatheGeometry(pts, 10).toNonIndexed(); g.computeVertexNormals(); return g;}, []);
	const fonte = useMemo(() => new THREE.MeshStandardMaterial({color: "#1c1a1e", roughness: 0.55, metalness: 0.6, flatShading: true, envMap: envPeint("fonte", "#8a8090", "#d8d0c8", "#2a2420", "rgba(255,255,255,0.7)"), envMapIntensity: 0.7}), []);
	const matSoupe = useMemo(() => new THREE.MeshStandardMaterial({map: toileLibre(256, 256, (g) => {
		g.fillStyle = "#6a7a2e"; g.fillRect(0, 0, 256, 256); const r = alea(33);
		for (let i = 0; i < 70; i++) {g.fillStyle = ["#7c9234", "#586a24", "#8aa03c", "#9a8a38", "#4a5a22"][Math.floor(r() * 5)]; g.beginPath(); g.arc(r() * 256, r() * 256, 5 + r() * 26, 0, 7); g.fill();}
		for (let i = 0; i < 24; i++) {g.strokeStyle = "rgba(255,240,170,0.5)"; g.lineWidth = 3; g.beginPath(); g.arc(r() * 256, r() * 256, 4 + r() * 12, 0, 7); g.stroke();}
	}), roughness: 0.25, emissive: "#3a5a10", emissiveIntensity: 0.35}), []);
	const bul = useMemo(() => {const r = alea(15); return Array.from({length: 7}, () => ({a: r() * 6.28, d: Math.sqrt(r()) * 0.95, ph: r() * 5, v: 0.7 + r() * 0.8}));}, []);
	const vap: Spr[] = [];
	for (let j = 0; j < 12; j++) {
		const u = (t * 0.4 * vapeur + j / 12) % 1, sz = 0.7 + u * 2.2;
		vap.push({p: [u * 2.4 + Math.sin(j * 2.4 + u * 3) * 0.4 * (0.3 + u), 2.45 + u * 4.6, Math.cos(j * 1.7) * 0.5 * (0.3 + u)], w: sz, h: sz, rot: j * 1.3, c: [0.74, 0.82, 0.62], a: 0.3 * (1 - lis((u - 0.35) / 0.65)) * lis(u / 0.1) * cl(vapeur), q: 0.0, g: j * 0.41});
	}
	vap.reverse();
	return (<group position={p} scale={s}>
		<mesh geometry={geo} material={fonte} castShadow receiveShadow />
		<mesh geometry={interieur} material={fonte} />
		<mesh material={fonte} position={[0, 2.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.26, 0.09, 5, 10]} /></mesh>
		{soupe && <mesh material={matSoupe} position={[0, 1.98, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.12, 12]} /></mesh>}
		{soupe && bul.map((b, i) => {const k = (t * b.v + b.ph) % 1; return <mesh key={i} position={[Math.cos(b.a) * b.d, 2.0 + k * 0.1, Math.sin(b.a) * b.d]} scale={[0.1 + k * 0.1, 0.05 + k * 0.05, 0.1 + k * 0.1]} rotation={[0, 0, 0]}><sphereGeometry args={[1, 7, 5]} /><meshStandardMaterial color="#c8d878" roughness={0.2} transparent opacity={0.8 * (1 - k * 0.7)} /></mesh>;})}
		{[-1, 1].map((c) => <mesh key={c} material={fonte} position={[c * 1.32, 2.0, 0]}><sphereGeometry args={[0.14, 6, 5]} /></mesh>)}
		<mesh material={fonte} position={[0, 2.0, 0]} rotation={[0, 0, 0]}><torusGeometry args={[1.32, 0.05, 4, 10, Math.PI]} /></mesh>
		{!suspendu && [0, 1, 2].map((k) => {const a = k * 2.094 + 0.5; return <mesh key={k} geometry={cylindre(0.1, 0.16, 0.5, 5)} material={fonte} position={[Math.cos(a) * 0.85, 0.2, Math.sin(a) * 0.85]} rotation={[Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]} castShadow />;})}
		{soupe && <Sprites forme="doux" items={vap} t={t} melange="alpha" teintes={["#ffffff", "#f4f8ea", "#f4f8ea", "#eef2e0", "#e8ecd8"]} />}
	</group>);
};
export const CuisineDV: React.FC<{t: number; chaudron?: boolean; feu?: number; vapeur?: number}> = ({t, chaudron = true, feu = 1, vapeur = 1}) => {
	const {X, Z, H, atre} = DV2.cuisine;
	const lots = useMemo(() => {
		const mur = matJeu("dv2-cu-mur", bois2("dv2-cu-mur", "#8a5c34", 7), [3, 3], {rug: 0.85});
		const sol = matJeu("dv2-cu-sol", bois2("dv2-cu-sol", "#5a3a22", 9, 512, false), [4, 4], {rug: 0.8});
		const poutre = matJeu("dv2-cu-poutre", bois2("dv2-cu-poutre", "#3a2414", 3), 2, {rug: 0.85});
		const plafond = matJeu("dv2-cu-plafond", bois2("dv2-cu-plafond", "#5a3a22", 8, 512, false), [4, 4], {rug: 0.9});
		const pierre = matJeu("dv2-cu-pierre", pierre2("dv2-cu-pierre", ["#8a8478", "#9a9488", "#7a746a", "#6a665c"], "#2a2620", 5), 3);
		const suie = matUni("#14100e", 0.95), meuble = matJeu("dv2-cu-meuble", bois2("dv2-cu-meuble", "#8a5a32", 4), 2, {rug: 0.75}), fer = matUni("#1e1b22", 0.5, 0.75);
		const cuivre = matUni("#b8763a", 0.35, 0.7), toile = matUni("#c8b890", 0.95), paille = matUni("#c8a850", 0.9);
		const l = new Lot(), env = new Lot();
		// enveloppe : fond percé de l'âtre (mur plein + cadre de pierre), côtés, face ; plancher, plafond, solives
		env.add(mur, boite(2 * X, H, 0.5), [0, H / 2, -Z - 0.25]);
		env.add(mur, boite(2 * X, H, 0.5), [0, H / 2, Z + 0.25]);
		env.add(mur, murPerce(2 * Z, H, 0.5, [{x: 0, y: 2.6, w: 3.4, h: 3.6, carre: true}]), [X + 0.25, 0, 0], [0, -Math.PI / 2, 0]);
		env.add(mur, murPerce(2 * Z, H, 0.5, [{x: 3.2, y: 0, w: 2.8, h: 6.0, carre: true}]), [-X - 0.25, 0, 0], [0, Math.PI / 2, 0]);
		env.add(sol, boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
		env.add(plafond, boite(2 * X, 0.3, 2 * Z), [0, H + 0.15, 0]);
		for (let x = -X + 1.6; x < X; x += 3.3) env.box(poutre, [x, H - 0.4, 0], [0.5, 0.8, 2 * Z]);
		for (const z of [-3.5, 3.5]) env.box(poutre, [0, H - 1.1, z], [2 * X, 0.7, 0.6]);
		for (const x of [-X + 0.3, X - 0.3]) for (const z of [-Z + 0.3, Z - 0.3]) env.box(poutre, [x, H / 2, z], [0.5, H, 0.5]);
		// âtre : plaque de fond noircie, jambages et linteau de pierre, hotte conique, dalle d'âtre avancée
		const ax = atre[0], w = 7.4;
		l.add(suie, boite(w, 6.4, 0.3), [ax, 3.2, -Z + 0.2]);
		for (const c of [-1, 1]) l.add(pierre, boite(1.5, 6.8, 2.0), [ax + c * (w / 2 + 0.75), 3.4, -Z + 1.0]);
		l.add(pierre, boite(w + 3.6, 1.2, 2.1), [ax, 7.1, -Z + 1.05]); l.add(poutre, boite(w + 3.9, 0.55, 0.9), [ax, 6.5, -Z + 2.2]);
		l.add(pierre, boite(w + 2.8, 3.0, 1.6), [ax, 8.4, -Z + 0.8]);
		l.add(pierre, boite(w + 3.8, 0.7, 2.7), [ax, 0.35, -Z + 1.35]);
		// crémaillère : potence de fer, bras et chaîne
		l.add(fer, cylindre(0.13, 0.13, 6.2, 6), [ax - w / 2 + 0.3, 3.2 + 0.2, -Z + 2.1]);
		l.add(fer, boite(3.3, 0.18, 0.18), [ax - w / 2 + 1.9, 6.0, -Z + 2.1]);
		l.add(fer, cylindre(0.04, 0.04, 2.9, 4), [ax, 4.5, -Z + 2.1]);
		// table et bancs, tabouret, coffre, tonneau, sacs, étagères
		const tb = DV2.cuisine.table;
		l.box(meuble, [tb[0], 3.1, tb[2]], [6.4, 0.3, 2.8]); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) l.box(meuble, [tb[0] + a * 2.9, 1.5, tb[2] + b * 1.1], [0.35, 3.0, 0.35]); l.box(meuble, [tb[0], 0.9, tb[2]], [5.6, 0.2, 0.2]);
		l.box(meuble, [tb[0], 1.8, tb[2] + 2.5], [6.0, 0.3, 1.0]); for (const a of [-1, 1]) l.box(meuble, [tb[0] + a * 2.4, 0.85, tb[2] + 2.5], [0.35, 1.7, 0.8]);
		l.add(meuble, cylindre(0.8, 0.8, 0.25, 10), [-6.8, 2.0, 2.4]); for (let k = 0; k < 3; k++) {const a = k * 2.1; l.box(meuble, [-6.8 + Math.cos(a) * 0.5, 0.95, 2.4 + Math.sin(a) * 0.5], [0.2, 1.9, 0.2], [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12]);}
		l.box(meuble, [8.4, 1.0, 4.8], [2.8, 2.0, 1.8]); l.box(poutre, [8.4, 2.05, 4.8], [2.9, 0.18, 1.9]);
		l.add(meuble, cylindre(0.9, 0.9, 2.4, 12), [8.6, 1.2, -5.6]); for (const y of [0.4, 2.0]) l.add(fer, cylindre(0.93, 0.93, 0.14, 12, true), [8.6, y, -5.6]);
		l.add(toile, geoIco(0.95, 1.1, 0.8), [6.6, 1.0, -6.4], [0, 0.4, 0]); l.add(toile, geoIco(0.85, 1.0, 0.75), [7.6, 0.9, -6.1], [0, -0.3, 0.1]);
		l.box(meuble, [X - 0.5, 5.6, -2.8], [0.9, 0.2, 6.4]); l.box(meuble, [X - 0.5, 7.2, -2.8], [0.9, 0.2, 6.4]);
		l.box(meuble, [ax + 7.8, 5.2, -Z + 0.5], [2.6, 0.2, 0.9]);
		// casseroles de cuivre accrochées près de l'âtre, bouquets d'herbes et ail sous les solives, balai
		for (let k = 0; k < 4; k++) {l.add(cuivre, cylindre(0.55 - k * 0.04, 0.48 - k * 0.04, 0.5, 9), [ax + 6.3 + k * 1.15, 5.3, -Z + 0.5], [Math.PI / 2, 0, 0]); l.add(fer, boite(0.14, 0.14, 0.9), [ax + 6.3 + k * 1.15, 4.6, -Z + 0.45]);}
		for (let k = 0; k < 5; k++) l.add(k % 2 ? paille : matUni("#4a6a30", 0.9), cone(0.35, 1.2, 6), [-7.4 + k * 3.3, H - 2.0 - (k % 3) * 0.2, 1.5 + (k % 2) * 2.0], [Math.PI, 0, 0]);
		l.add(paille, boite(0.14, 5.0, 0.14), [-9.4, 2.5, -2.4]); l.add(paille, cylindre(0.1, 0.4, 1.1, 7), [-9.4, 0.5, -2.4]);
		return {obj: l.fusion(), env: env.fusion()};
	}, []);
	// vaisselle et aliments sur la table
	const tb = DV2.cuisine.table, pots = useMemo(() => {const r = alea(21); return Array.from({length: 7}, (_, i) => ({x: DV2.cuisine.X - 0.55, y: i < 4 ? 5.9 : 7.5, z: -5.5 + (i % 4) * 1.5, h: 0.5 + r() * 0.5, r: 0.22 + r() * 0.12, c: ["#8a5a3a", "#c8b48a", "#5a6a5a", "#a0503a", "#d8cdb0"][Math.floor(r() * 5)]}));}, []);
	const fl = 1 + Math.sin(t * 8.2) * 0.1 + Math.sin(t * 13.7) * 0.07;
	const langues: Spr[] = [], braises: Spr[] = [];
	for (let i = 0; i < 6; i++) {const hh = (2.2 + (i % 3) * 0.7) * feu * (1 + 0.12 * Math.sin(t * 9 + i * 2)); langues.push({p: [atre[0] - 2.4 + i * 0.95, 0.75, atre[2] + 1.6 + (i % 2) * 0.5], w: hh, h: hh * 0.7, dir: nrm([0.06 * (i - 2.5), 1, 0]), ancre: 1, g: i * 0.43, q: 0.15, biais: 0.04});}
	for (let j = 0; j < 14; j++) {const L = 2 + (j % 5) * 0.5, u = ((t + j * 0.37) % L) / L; braises.push({p: [atre[0] - 2.4 + (j % 7) * 0.8 + Math.sin(u * 8 + j) * 0.3, 1.2 + u * 5, atre[2] + 1.5 + Math.cos(j) * 0.5], w: 0.32, h: 0.09, dir: [0.1, 1, 0], c: j % 2 ? "#ffc040" : "#ff6a18", a: (1 - u) * (0.6 + 0.4 * Math.sin(t * 12 + j) ** 2)});}
	return (
		<group>
			<Maillages lot={lots.obj} />
			<Maillages lot={lots.env} ombre={false} />
			{/* bûches et lit de braises, flammes, lumière de l'âtre */}
			{[0, 1, 2].map((k) => <mesh key={k} geometry={cylindre(0.28, 0.3, 4.2, 7)} material={matUni(k === 1 ? "#2a1a10" : "#3a2616", 0.95)} position={[atre[0] - 0.6 + k * 0.5, 0.95 + (k === 1 ? 0.5 : 0), atre[2] + 1.9]} rotation={[0.05, k * 1.1 + 0.3, Math.PI / 2]} castShadow />)}
			<mesh material={matLumi("#ff5a14", 1.5)} position={[atre[0], 0.72, atre[2] + 1.9]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.4, 9]} /></mesh>
			<Sprites forme="langue" items={langues} t={t} />
			<Sprites forme="braise" items={braises} t={t} emissif={2.2} />
			<Point p={[atre[0], 1.5, atre[2] + 1.5]} c="#ff9a44" i={48 * fl * feu} portee={22} ombre />
			<Point p={[atre[0] - 0.5, 2.4, atre[2] + 4.0]} c="#ff8a3a" i={14 * fl} portee={10} />
			<Halo p={[atre[0], 2.6, atre[2] + 2.2]} c="#ff8a3a" s={9} o={0.35} />
			{chaudron && <><Chaudron p={DV2.cuisine.chaudron} t={t} suspendu vapeur={vapeur} />
				<mesh geometry={cylindre(0.03, 0.03, 1.3, 4)} material={matUni("#1e1b22", 0.5, 0.75)} position={[atre[0], 5.5, atre[2] + 2.1]} /></>}
			{/* fenêtre du côté du marais (droite) : dehors vert-gris, rayon froid sur la table */}
			<mesh position={[X + 0.6, 4.4, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[7, 4]} /><meshBasicMaterial map={toileLibre(256, 256, (g) => {const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "#5a7068"); d.addColorStop(0.6, "#9ab09a"); d.addColorStop(1, "#4a5e4a"); g.fillStyle = d; g.fillRect(0, 0, 256, 256); g.fillStyle = "#2c3a2c"; const r = alea(3); for (let i = 0; i < 40; i++) g.fillRect(r() * 256, 170 + r() * 80, 4, 40 + r() * 40);})} toneMapped={false} /></mesh>
			<mesh geometry={boite(0.2, 3.6, 0.2)} material={matUni("#3a2414", 0.85)} position={[X - 0.1, 4.4, 0]} /><mesh geometry={boite(0.2, 0.2, 3.4)} material={matUni("#3a2414", 0.85)} position={[X - 0.1, 4.4, 0]} />
			<mesh geometry={boite(0.9, 0.2, 3.9)} material={matUni("#3a2414", 0.85)} position={[X - 0.4, 2.55, 0]} />
			<Faisceau de={[X + 7, 9, 3]} vers={[tb[0] - 1, 3, tb[2]]} c="#8cb4a4" i={120} angle={16} portee={34} penombre={0.6} />
			{/* vaisselle et vivres */}
			{pots.map((q, i) => <mesh key={i} geometry={cylindre(q.r, q.r * 1.2, q.h, 9)} material={matUni(q.c, 0.6)} position={[q.x, q.y + q.h / 2 + 0.1, q.z]} castShadow />)}
			<mesh geometry={cylindre(0.55, 0.35, 0.35, 10)} material={matUni("#9a6a44", 0.6)} position={[tb[0] - 1.8, 3.42, tb[2] + 0.2]} castShadow />
			<mesh geometry={cylindre(0.55, 0.35, 0.35, 10)} material={matUni("#8a6a4a", 0.6)} position={[tb[0] + 0.4, 3.42, tb[2] - 0.5]} castShadow />
			<mesh material={matUni("#c8883a", 0.8)} position={[tb[0] + 1.8, 3.55, tb[2] + 0.3]} scale={[0.9, 0.38, 0.5]} castShadow><sphereGeometry args={[1, 10, 7]} /></mesh>
			{[0, 1, 2].map((k) => <mesh key={k} material={matUni(["#d8c07a", "#b88a4a", "#8a3a2a"][k], 0.7)} position={[tb[0] - 0.4 + k * 0.45, 3.4, tb[2] + 0.9]} scale={0.22} castShadow><icosahedronGeometry args={[1, 0]} /></mesh>)}
			<LanterneDV p={DV2.cuisine.lanterne} t={t} />
			<Poussiere centre={[0, 4.5, -1]} etendue={[16, 7, 12]} n={90} t={t} o={0.35} taille={0.07} />
		</group>
	);
};

// ================================================================ 3. FORÊT
const TERRAIN_FORET = (x: number, z: number) => {const d = Math.hypot(x, z); return d < 13 ? 0 : Math.min(4.5, (d - 13) * 0.05) * (0.6 + 0.4 * Math.sin(x * 0.11 + 1) * Math.cos(z * 0.09)) + (d > 40 ? (d - 40) * 0.12 : 0);};
const arbreFacettes = (l: Lot, M: {ecorce: THREE.Material; f: THREE.Material[]; racine: THREE.Material; liseret: THREE.Material}, x: number, z: number, s: number, seed: number, racines = true) => {
	const r = alea(seed), h = (8.5 + r() * 5) * s, rb = (0.85 + r() * 0.25) * s, pen = (r() - 0.5) * 0.08;
	const y0 = TERRAIN_FORET(x, z) - 0.2;
	l.add(M.liseret, boite(0.16 * s, h * 0.96, 0.16 * s), [x - rb * 0.62, y0 + h * 0.48, z + rb * 0.5], [0, 0, pen]);
	l.add(M.ecorce, cylindre(rb * 0.55, rb, h, 7), [x, y0 + h / 2, z], [0, r() * 3, pen]);
	if (racines) for (let i = 0; i < 6; i++) {
		const a = (i / 6) * 6.28 + r() * 0.6, len = (2.6 + r() * 1.6) * s, ra = rb * 0.45 * (0.7 + r() * 0.5);
		l.add(M.racine, cylindre(ra * 0.25, ra, len, 5), [x + Math.cos(a) * (rb + len * 0.28), y0 + 0.28 * s, z + Math.sin(a) * (rb + len * 0.28)], [Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15]);
	}
	const nb = 4 + Math.floor(r() * 3);
	for (let i = 0; i < nb; i++) {
		const a = (i / nb) * 6.28 + r(), d = (1.2 + r() * 2.0) * s, hy = h - 0.5 * s + (i % 3) * 1.1 * s + r() * 1.2 * s, R = (2.6 + r() * 1.8) * s;
		l.add(M.f[(i + Math.floor(r() * 3)) % M.f.length], geoIco(R * 1.05, R * 0.85, R * 1.05), [x + Math.cos(a) * d, y0 + hy, z + Math.sin(a) * d], [r() * 3, r() * 3, r() * 3]);
	}
	l.add(M.f[3 % M.f.length], geoIco(2.2 * s, 1.9 * s, 2.2 * s), [x, y0 + h + 1.6 * s, z], [r(), r(), r()]);
};
export const ForetDV: React.FC<{t: number; rayon?: boolean}> = ({t, rayon = true}) => {
	const {racine, souche, lune} = DV2.foret;
	const lots = useMemo(() => {
		const ecorce = matJeu("dv2-fo-ecorce", bois2("dv2-fo-ecorce", "#7a6a5e", 5), [1, 3], {rug: 0.95});
		const racM = matJeu("dv2-fo-racine", bois2("dv2-fo-racine", "#6a5a50", 3), [1, 2], {rug: 0.95});
		const f = ["#2a5a48", "#346a52", "#2a4c46", "#3e7a5c", "#2c5e50"].map((c) => matUni(c, 0.9));
		const M = {ecorce, f, racine: racM, liseret: matLumi("#9ab8ff", 0.75)}, l = new Lot(), r = alea(1313);
		for (let i = 0; i < 20; i++) {const a = (i / 20) * 6.28 + (r() - 0.5) * 0.28, d = 11.5 + r() * 5.5; arbreFacettes(l, M, Math.cos(a) * d, Math.sin(a) * d, 0.95 + r() * 0.35, 100 + i);}
		for (let i = 0; i < 18; i++) {const a = (i / 18) * 6.28 + r() * 0.3, d = 21 + r() * 12; arbreFacettes(l, M, Math.cos(a) * d, Math.sin(a) * d, 1.1 + r() * 0.5, 300 + i);}
		for (let i = 0; i < 34; i++) {const a = r() * 6.28, d = 38 + r() * 55; arbreFacettes(l, M, Math.cos(a) * d, Math.sin(a) * d, 1.3 + r() * 0.8, 500 + i, false);}
		// la racine qui fait trébucher, une souche, des rochers moussus
		const rt = new THREE.CatmullRomCurve3([new THREE.Vector3(racine[0] - 1.9, -0.3, racine[2] - 1.5), new THREE.Vector3(racine[0] - 0.8, 0.5, racine[2] - 0.5), new THREE.Vector3(racine[0] + 0.5, 0.78, racine[2] + 0.5), new THREE.Vector3(racine[0] + 1.6, 0.4, racine[2] + 1.5), new THREE.Vector3(racine[0] + 2.6, -0.35, racine[2] + 2.5)]);
		l.add(racM, new THREE.TubeGeometry(rt, 14, 0.34, 5), [0, 0, 0]);
		l.add(ecorce, cylindre(0.95, 1.15, 1.5, 7), [souche[0], 0.7, souche[2]]); l.add(matUni("#8a7a68", 0.9), cylindre(0.9, 0.9, 0.06, 7), [souche[0], 1.47, souche[2]]);
		for (const [x, z, s] of [[-7.5, 5.2, 1.0], [8.6, -4.8, 0.8], [-3.0, -8.0, 0.7], [2.0, -9.2, 1.1], [9.6, 6.2, 0.6]]) l.add(matUni("#4a5a5e", 0.95), geoIco(1.4 * s, 0.9 * s, 1.2 * s), [x, 0.2 * s, z], [0.3, x, 0.2]);
		return l.fusion();
	}, []);
	const sol = useMemo(() => {
		const g = new THREE.CircleGeometry(150, 72, 0, Math.PI * 2), rr = alea(5), cols: number[] = [], P = ["#2a5a4a", "#306450", "#3a6e58", "#24504a", "#437a60"].map((c) => new THREE.Color(c));
		g.rotateX(-Math.PI / 2);
		const p = g.getAttribute("position");
		for (let i = 0; i < p.count; i++) p.setY(i, TERRAIN_FORET(p.getX(i), p.getZ(i)));
		const ng = g.toNonIndexed(), pp = ng.getAttribute("position");
		for (let i = 0; i < pp.count; i += 3) {const c = P[Math.floor(rr() * P.length)].clone().multiplyScalar(0.85 + rr() * 0.3); for (let k = 0; k < 3; k++) cols.push(c.r, c.g, c.b);}
		ng.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); ng.computeVertexNormals();
		return ng;
	}, []);
	const herbes = useMemo(() => {const r = alea(88); return Array.from({length: 1800}, () => {const a = r() * 6.28, d = Math.sqrt(r()) * 20; return {x: Math.cos(a) * d, z: Math.sin(a) * d, h: 0.3 + r() * 0.45, ph: r() * 6.28, c: new THREE.Color(["#4a8a64", "#5a9a6c", "#3e7a5c", "#6aaa74", "#4a8a70"][Math.floor(r() * 5)]), q: r()}; }).filter((h) => Math.hypot(h.x, h.z) > 4 || h.q < 0.4);}, []);
	const refH = useRef<THREE.InstancedMesh>(null);
	const geoH = useMemo(() => new THREE.ConeGeometry(0.06, 1, 3).translate(0, 0.5, 0), []);
	useLayoutEffect(() => {
		const m = refH.current!, o = new THREE.Object3D();
		herbes.forEach((h, i) => {o.position.set(h.x, TERRAIN_FORET(h.x, h.z) - 0.05, h.z); o.rotation.set(Math.cos(t * 1.1 + h.ph) * 0.07, h.ph, Math.sin(t * 1.4 + h.ph) * 0.1); o.scale.set(1, h.h, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, h.c);});
		m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere();
	});
	return (
		<group>
			<Maillages lot={lots} />
			<mesh geometry={sol} receiveShadow><meshStandardMaterial vertexColors flatShading roughness={1} /></mesh>
			<instancedMesh ref={refH} args={[undefined, undefined, herbes.length]} geometry={geoH}><meshStandardMaterial roughness={0.95} flatShading side={THREE.DoubleSide} /></instancedMesh>
			<CielEtoile centre={[0, 0, 0]} r={420} n={200} seed={11} t={t} />
			<Lune p={lune} d={40} />
			<Collines centre={[0, -0.5, 0]} r0={120} r1={420} haut={46} seed={21} couleurs={["#12203a", "#182848", "#0e1a30", "#1c2e50"]} />
			<BrumeBasse t={t} couleur="#4a6aa8" n={14} etendue={40} haut={1.6} o={0.32} seed={3} />
			<Faisceau de={[-30, 48, -34]} vers={[0, 0, 0]} c="#a8c0ff" i={950} angle={11} portee={110} penombre={0.55} ombre />
			{rayon && <><Rayon de={[-22, 40, -26]} vers={[0.5, 0, 0.5]} c="#8aa8ff" r0={1.4} r1={5.4} o={0.5} /><Rayon de={[-26, 44, -10]} vers={[-3.4, 0, 1.4]} c="#8aa8ff" r0={0.8} r1={3.2} o={0.2} /></>}
			<Poussiere centre={[0, 4, 0]} etendue={[18, 8, 18]} n={140} c="#bcd0ff" t={t} taille={0.09} o={0.55} />
			<Point p={[0, 14, 0]} c="#6a88e8" i={0} portee={1} />
		</group>
	);
};

// ================================================================ feuilles qui tombent
type OptFeuilles = {n: number; zone: {c: V3; r: number; haut: number}; chute: number; seed: number; boucle: boolean; couleurs?: string[]};
const feuilleParams = (i: number, o: OptFeuilles) => {
	const r = alea(o.seed * 977 + i * 131 + 7), a = r() * 6.28, d = Math.sqrt(r()) * o.zone.r;
	return {x0: o.zone.c[0] + Math.cos(a) * d, z0: o.zone.c[2] + Math.sin(a) * d, t0: r() * o.chute * 1.3, dur: o.chute * (0.8 + r() * 0.5), A: 0.6 + r() * 0.9, w: 2.5 + r() * 2.5, ph: r() * 6.28, ph2: r() * 6.28, spin: (r() - 0.5) * 6, taille: 0.6 + r() * 0.35};
};
/** État d'une feuille à l'instant `t` : position, rotation (euler), `u` 0…1 d'avancement de la chute (1 = posée). */
const feuilleEtat = (i: number, t: number, o: OptFeuilles) => {
	const q = feuilleParams(i, o), cycle = q.dur + 1.5;
	let tt = t - q.t0; if (o.boucle) tt = ((tt % cycle) + cycle) % cycle; else tt = Math.max(0, tt);
	const u = cl(tt / q.dur), sol = o.zone.c[1] + 0.05;
	const vir = Math.sin(u * q.w + q.ph) * q.A * (1 - u * 0.6);
	const x = q.x0 + vir, z = q.z0 + Math.cos(u * q.w * 0.8 + q.ph2) * q.A * 0.8 * (1 - u * 0.6), y = u >= 1 ? sol : sol + (o.zone.haut) * (1 - u * u * 0.35 - u * 0.65) + 0;
	const flot = 1 - u;
	const rx = u >= 1 ? -Math.PI / 2 : Math.sin(u * q.w * 1.2 + q.ph) * 1.0 * flot - Math.PI / 2 * (1 - flot), rz = u >= 1 ? 0 : Math.cos(u * q.w + q.ph2) * 0.9 * flot, ry = q.spin * u + q.ph;
	return {p: [x, Math.max(y, sol), z] as V3, r: [rx, ry, rz] as V3, u, taille: q.taille, vx: (Math.cos(u * q.w + q.ph) * q.A * q.w) * 0.1};
};
/** Position (monde, repère du groupe parent) de la feuille `i` à l'instant `t` : pour viser avec la lame. */
export const feuillePos = (i: number, t: number, zone: {c: V3; r: number; haut: number} = {c: [0, 0, 0], r: 4, haut: 10}, chute = 4, seed = 1, boucle = true): V3 =>
	feuilleEtat(i, t, {n: 0, zone, chute, seed, boucle}).p;
const geoFeuille = (moitie: 0 | 1 | -1) => {
	// feuille de 1,4 de long, nervure centrale légèrement pliée, bords à facettes ; moitie -1 = gauche, 1 = droite, 0 = entière
	const V: [number, number, number][] = [[0, 0, -0.7], [-0.36, 0.05, -0.3], [-0.5, 0.06, 0.1], [-0.28, 0.04, 0.45], [0, 0, 0.75], [0.28, 0.04, 0.45], [0.5, 0.06, 0.1], [0.36, 0.05, -0.3], [0, 0.0, 0.0]];
	const tri: number[][] = [[0, 1, 8], [1, 2, 8], [2, 3, 8], [3, 4, 8], [0, 8, 7], [7, 8, 6], [6, 8, 5], [5, 8, 4]];
	const pos: number[] = [];
	const garde = tri.filter((t) => moitie === 0 || (moitie === -1 ? t.every((k) => V[k][0] <= 0) : t.every((k) => V[k][0] >= 0)));
	for (const t of garde) for (const k of t) {pos.push(V[k][0], V[k][1], V[k][2]);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
};
/** Feuilles qui tombent en virevoltant (InstancedMesh). `zone` = disque de départ (centre au sol, rayon, hauteur de lâcher) ;
 *  `chute` = durée d'une chute (s ; plus long = ralenti) ; `boucle` = elles repartent d'en haut (sinon elles se posent et restent) ;
 *  `coupees` = [{i, t}] : la feuille `i` est coupée en deux moitiés à l'instant `t` (là où elle est) ; les moitiés s'écartent, continuent
 *  de tomber en tournant en sens inverse, puis se posent. `grosses` = facteur de taille des feuilles coupées. */
export const FeuillesTombent: React.FC<{t: number; n?: number; zone?: {c: V3; r: number; haut: number}; chute?: number; seed?: number; boucle?: boolean; coupees?: {i: number; t: number}[]; grosses?: number; couleurs?: string[]}> = ({t, n = 24, zone = {c: [0, 0, 0], r: 4, haut: 10}, chute = 4, seed = 1, boucle = true, coupees = [], grosses = 1.8, couleurs = ["#b4d070", "#d8d070", "#8cc070", "#e0b860", "#a0c878"]}) => {
	const refs = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)];
	const o: OptFeuilles = {n, zone, chute, seed, boucle};
	const G = useMemo(() => [geoFeuille(0), geoFeuille(-1), geoFeuille(1)], []);
	const cols = useMemo(() => Array.from({length: n}, (_, i) => new THREE.Color(couleurs[(i * 7 + seed) % couleurs.length])), [n, seed, couleurs.join()]);
	useLayoutEffect(() => {
		const [ent, gau, dro] = refs.map((r) => r.current!), ob = new THREE.Object3D(); let nc = 0;
		const cut = new Map(coupees.map((c) => [c.i, c.t]));
		for (let i = 0; i < n; i++) {
			const tc = cut.get(i), e = feuilleEtat(i, t, o), S = e.taille * (tc !== undefined ? grosses : 1);
			if (tc === undefined || t < tc) {
				ob.position.set(...e.p); ob.rotation.set(...e.r, "YXZ"); ob.scale.setScalar(S); ob.updateMatrix(); ent.setMatrixAt(i, ob.matrix); ent.setColorAt(i, cols[i]);
				ob.scale.setScalar(0); ob.updateMatrix(); gau.setMatrixAt(nc, ob.matrix); dro.setMatrixAt(nc, ob.matrix); nc++;
			} else {
				ob.scale.setScalar(0); ob.updateMatrix(); ent.setMatrixAt(i, ob.matrix);
				const ec = feuilleEtat(i, tc, o), tau = t - tc, ecart = 0.55 * S * (1 - Math.exp(-tau * 5)), dvx = 0.45 * (1 - Math.exp(-tau * 2));
				for (const c of [-1, 1]) {
					// la moitié `c` s'écarte le long de l'axe local x de la feuille, tombe comme l'entière, tourne en sens inverse
					const lat = new THREE.Vector3(c * ecart, 0, 0).applyEuler(new THREE.Euler(...ec.r, "YXZ"));
					const fin = e.u >= 1, tomb = e.p;
					ob.position.set(tomb[0] + lat.x + c * dvx, tomb[1] + (fin ? 0.02 : 0), tomb[2] + lat.z);
					ob.rotation.set(e.r[0] + c * 0.5 * (1 - Math.exp(-tau * 3)) * (fin ? 0.4 : 1), e.r[1] + c * tau * 0.6, e.r[2] + c * 0.7 * (1 - Math.exp(-tau * 3)) * (fin ? 0.3 : 1), "YXZ");
					ob.scale.setScalar(S); ob.updateMatrix();
					(c < 0 ? gau : dro).setMatrixAt(nc, ob.matrix); (c < 0 ? gau : dro).setColorAt(nc, cols[i]);
				}
				nc++;
			}
		}
		gau.count = nc; dro.count = nc;
		for (const m of [ent, gau, dro]) {m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.computeBoundingSphere();}
	});
	const mat = <meshStandardMaterial roughness={0.7} emissive="#4a6a30" emissiveIntensity={0.28} side={THREE.DoubleSide} flatShading />;
	return (<group>
		<instancedMesh ref={refs[0]} args={[undefined, undefined, n]} geometry={G[0]} castShadow frustumCulled={false}>{mat}</instancedMesh>
		<instancedMesh ref={refs[1]} args={[undefined, undefined, n]} geometry={G[1]} castShadow frustumCulled={false}>{mat}</instancedMesh>
		<instancedMesh ref={refs[2]} args={[undefined, undefined, n]} geometry={G[2]} castShadow frustumCulled={false}>{mat}</instancedMesh>
	</group>);
};

// ================================================================ ciel rouge et Bête
/** Ciel du nord qui vire au rouge (repère du lieu : à poser dans le groupe de dvPlace). `k` 0…1 = progression (0 : rien),
 *  `dir` = azimut en degrés (180 = vers -z, le palais), lueurs qui pulsent, étoiles qui s'éteignent. Nappe sphérique additive au-delà des collines. */
export const CielRouge: React.FC<{k: number; t: number; dir?: number; pulse?: number}> = ({k, t, dir = 180, pulse = 1}) => {
	const kk = cl(k);
	const tex = useMemo(() => toileLibre(64, 512, (g) => {
		const d = g.createLinearGradient(0, 512, 0, 0);
		d.addColorStop(0, "rgba(255,140,50,1)"); d.addColorStop(0.1, "rgba(250,70,26,0.95)"); d.addColorStop(0.28, "rgba(200,26,28,0.72)"); d.addColorStop(0.55, "rgba(120,10,30,0.34)"); d.addColorStop(1, "rgba(40,4,20,0)");
		g.fillStyle = d; g.fillRect(0, 0, 64, 512);
	}), []);
	const pul = 1 + 0.18 * pulse * Math.sin(t * 2.3) + 0.1 * pulse * Math.sin(t * 5.1 + 1);
	const nuages = useMemo(() => {const r = alea(14); return Array.from({length: 11}, (_, i) => ({a: (i / 11 - 0.5) * 1.5 + (r() - 0.5) * 0.12, y: 80 + r() * 190, s: 190 + r() * 210, ph: r() * 6, c: r()}));}, []);
	const an = rad(dir), R = 760;
	const fum: Spr[] = nuages.map((n, i) => ({p: [Math.sin(an + n.a) * R, n.y, Math.cos(an + n.a) * R], w: n.s * 1.4, h: n.s, rot: i * 0.9, c: [0.16 + n.c * 0.05, 0.04, 0.05], a: 0.9 * kk, q: 0.75 * kk * (1 - n.y / 330) * (0.8 + 0.2 * Math.sin(t * 1.7 + n.ph)), g: i * 0.61}));
	const lueurs: Spr[] = nuages.map((n, i) => ({p: [Math.sin(an + n.a) * (R - 40), n.y * 0.7, Math.cos(an + n.a) * (R - 40)], w: n.s * 2.2, h: n.s * 1.5, c: i % 3 ? "#ff3a1a" : "#ff7a28", a: (0.28 + 0.2 * Math.sin(t * (1.6 + (i % 4) * 0.5) + n.ph)) * kk * pul}));
	lueurs.push({p: [Math.sin(an) * (R - 60), 30, Math.cos(an) * (R - 60)], w: 900, h: 260, c: "#ff4a18", a: 0.55 * kk * pul});
	return (<group>
		<mesh rotation={[0, an, 0]} renderOrder={1}>
			<sphereGeometry args={[R + 30, 40, 16, Math.PI / 2 - 1.05, 2.1, 0.62, 0.95]} />
			<meshBasicMaterial map={tex} transparent opacity={kk * pul * 0.85} depthWrite={false} toneMapped={false} fog={false} side={THREE.BackSide} {...ADDITIF} />
		</mesh>
		<Sprites forme="doux" items={lueurs} t={t} melange="additif" emissif={1.2} />
		<Sprites forme="fumee" items={fum} t={t} melange="alpha" teintes={["#ffffff", "#ff7a30", "#ff4a1a", "#c02010", "#701008"]} />
	</group>);
};
const OEIL_BRAISE = () => toileLibre(256, 128, (g) => {
	g.clearRect(0, 0, 256, 128);
	const c = (r0: number, r1: number, col: string, a: number) => {const d = g.createRadialGradient(128, 64, r0, 128, 64, r1); d.addColorStop(0, col); d.addColorStop(1, "rgba(255,60,10,0)"); g.globalAlpha = a; g.fillStyle = d; g.fillRect(0, 0, 256, 128); g.globalAlpha = 1;};
	c(10, 126, "rgba(255,70,16,0.55)", 0.6);
	g.beginPath(); g.moveTo(6, 70); g.quadraticCurveTo(70, 8, 128, 12); g.quadraticCurveTo(190, 8, 250, 58); g.quadraticCurveTo(190, 112, 128, 116); g.quadraticCurveTo(60, 112, 6, 70); g.closePath();
	const d = g.createRadialGradient(128, 64, 4, 128, 64, 118); d.addColorStop(0, "#fff6d0"); d.addColorStop(0.2, "#ffd23a"); d.addColorStop(0.55, "#ff7414"); d.addColorStop(1, "#c8240c"); g.fillStyle = d; g.fill();
	g.fillStyle = "#1a0606"; g.beginPath(); g.moveTo(128, 14); g.quadraticCurveTo(140, 64, 128, 114); g.quadraticCurveTo(116, 64, 128, 14); g.fill();
	g.strokeStyle = "rgba(60,8,4,0.9)"; g.lineWidth = 7; g.beginPath(); g.moveTo(6, 70); g.quadraticCurveTo(70, 8, 128, 12); g.quadraticCurveTo(190, 8, 250, 58); g.stroke();
});
const MASSE_BETE = () => toileLibre(512, 512, (g) => {
	g.clearRect(0, 0, 512, 512);
	g.fillStyle = "#0a0405"; g.beginPath(); g.moveTo(40, 470); g.lineTo(70, 250); g.lineTo(30, 120); g.lineTo(110, 190); g.lineTo(150, 40); g.lineTo(210, 150); g.lineTo(256, 90); g.lineTo(302, 150); g.lineTo(362, 40); g.lineTo(402, 190); g.lineTo(482, 120); g.lineTo(442, 250); g.lineTo(472, 470); g.closePath(); g.fill();
	const e = g.createRadialGradient(256, 256, 120, 256, 256, 256); e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(1, "rgba(0,0,0,1)"); g.globalCompositeOperation = "destination-out"; g.fillStyle = e; g.fillRect(0, 0, 512, 512);
	g.globalCompositeOperation = "source-atop"; const r = g.createLinearGradient(0, 0, 0, 200); r.addColorStop(0, "rgba(255,60,20,0.35)"); r.addColorStop(1, "rgba(255,60,20,0)"); g.fillStyle = r; g.fillRect(0, 0, 512, 200);
});
/** Les deux yeux de braise de la Bête dans la fumée, avec sa masse sombre à peine devinée (jamais entière). `p` = centre entre les yeux
 *  (repère du parent), `s` = échelle (1 : yeux de 6,4 de large, écartés de 14, lisibles à ~75 de distance), `ouvre` 0…1 = paupières
 *  (0 : fermés, rien ne brille ; 1 : grands ouverts), `t` en s. Volutes de fumée devant et autour. */
export const YeuxBraiseBete: React.FC<{p?: V3; s?: number; ouvre?: number; t: number}> = ({p = DV2.bete.p, s = 1, ouvre = 1, t}) => {
	const oeil = useMemo(() => OEIL_BRAISE(), []), masse = useMemo(() => MASSE_BETE(), []);
	const k = lis(ouvre), pul = 1 + 0.07 * Math.sin(t * 3.1) + 0.04 * Math.sin(t * 7.3);
	const fum: Spr[] = [];
	for (let j = 0; j < 16; j++) {const a = j * 2.4, sz = (7 + (j % 5) * 2.4) * s; fum.push({p: [p[0] + (j % 2 ? 1 : -1) * (14 + (j % 4) * 3) * s + Math.sin(t * 0.3 + j) * 1.2, p[1] + Math.sin(a * 1.3) * 9 * s + Math.sin(t * 0.25 + j * 2) * 0.8, p[2] - 2], w: sz, h: sz, rot: j * 1.7, c: [0.09 + (j % 3) * 0.02, 0.05, 0.05], a: 0.7, q: 0.7 * (0.6 + 0.4 * Math.sin(t * 2 + j)), g: j * 0.3});}
	fum.reverse();
	return (<group>
		<sprite position={[p[0], p[1] - 3 * s, p[2] - 3]} scale={[46 * s, 46 * s, 1]} renderOrder={3}><spriteMaterial map={masse} transparent depthWrite={false} toneMapped={false} fog={false} opacity={0.92} /></sprite>
		<Sprites forme="doux" t={t} melange="additif" emissif={1.1} items={[{p: [p[0], p[1], p[2] + 0.4], w: 52 * s, h: 26 * s, c: "#ff3a14", a: 0.32 * k * pul}, ...[-1, 1].map((c) => ({p: [p[0] + c * 7 * s, p[1], p[2] + 0.5] as V3, w: 20 * s, h: 14 * s, c: "#ff6a20", a: 0.55 * k * pul}))]} />
		{[-1, 1].map((c) => <sprite key={c} position={[p[0] + c * 6.4 * s, p[1] + (1 - k) * 0.6 * s, p[2] + 0.8]} scale={[9 * s * (1 + 0.04 * pul), Math.max(0.05, 4.4 * s * k), 1]} renderOrder={9} center={[0.5, 0.5]}>
			<spriteMaterial map={oeil} transparent depthWrite={false} toneMapped={false} fog={false} color={new THREE.Color(1.5 * k, 1.35 * k, 1.2 * k)} rotation={c * 0.09} /></sprite>)}
		<Sprites forme="fumee" items={fum} t={t} melange="alpha" teintes={["#ffffff", "#ff7a30", "#ff4a1a", "#c02010", "#701008"]} />
	</group>);
};

// ================================================================ lumières
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
export const ECL_DV2 = {
	/** Marais au crépuscule : vert-gris, brume dense, soleil bas derrière la cabane (liseré), clé froide de face pour les visages. */
	marais: {amb: "jour", ciel: [[0, "#26383a"], [0.5, "#58746c"], [0.82, "#a4b088"], [1, "#d6c88c"]], brume: ["#7a8c78", 28, 230], hemi: ["#8aa49c", "#2a3a30", 1.15],
		soleil: {c: "#ffd9a0", i: 1.7, dir: [-26, 10, -48], ombre: 60}, face: face("#c4d4d0", 2.2), etal: {expo: 1.22, sat: -0.1, ombres: ["#1a3030", 0.04], lumieres: ["#f0e0a8", 0.04], balance: "#f4f6ee", contraste: 0.04}} as P,
	/** Cuisine du fermier : brun chaud, âtre et lanterne (lumières du lieu), pas de soleil. */
	cuisine: {amb: "bougies", ciel: "#1a1008", brume: ["#2a1a10", 40, 120], hemi: ["#ffb878", "#2a1a10", 0.5], soleil: {i: 0}, face: face("#ffac3c", 0.4),
		etal: {expo: 1.25, sat: 0.02, ombres: ["#3a2418", 0.04], lumieres: ["#ffd8a0", 0.04], balance: "#fff0e0"}} as P,
	/** Clairière de nuit : bleu lune, peau lavande, clé de lune de face. */
	foret: {amb: "nuit", ciel: [[0, "#050a24"], [0.5, "#0e1c52"], [1, "#2a4a8a"]], brume: ["#10204a", 60, 280], hemi: ["#7a98e8", "#24386a", 1.7],
		soleil: {c: "#a8c0ff", i: 2.6, dir: [-26, 38, -30], ombre: 42}, face: face("#b0c4ff", 2.8), etal: {expo: 1.55, sat: 0.08, contraste: 0.03}} as P,
	/** Place la nuit, ciel neutre (29a) : lune froide, ville bleu nuit. */
	placeNuit: {amb: "nuit", ciel: [[0, "#060a26"], [0.55, "#101e58"], [1, "#2c4a8c"]], brume: ["#14224e", 90, 520], hemi: ["#6a80d0", "#2a2a50", 1.1],
		soleil: {c: "#a8bcff", i: 1.8, dir: [-18, 30, 20], ombre: 45}, face: face("#b4c4ff", 2.4), etal: {expo: 1.3, sat: 0.05}} as P,
	/** Place la nuit sous le ciel rouge (29b, 30a) : hémisphère et soleil rouges venus du nord, visages teintés mais lisibles (clé de face chaude). */
	placeNuitRouge: {amb: "nuit", ciel: [[0, "#14040e"], [0.5, "#4a0a1c"], [0.85, "#a8201c"], [1, "#e85a22"]], brume: ["#5a1418", 90, 520], hemi: ["#d85a48", "#3a1020", 1.25],
		soleil: {c: "#ff6a3c", i: 2.6, dir: [-8, 18, -40], ombre: 45}, face: face("#ff9a78", 3.2), etal: {expo: 1.28, sat: 0.12, ombres: ["#3a0a14", 0.06], lumieres: ["#ff9a70", 0.07]}} as P,
	/** Chambre de nuit (24-27) : lune bleue par la lucarne, une bougie (à poser par le plan). */
	chambreNuit: {amb: "nuit", ciel: [[0, "#04081c"], [0.6, "#0e1a50"], [1, "#2a4488"]], brume: ["#101c4c", 60, 260], hemi: ["#5a74c8", "#14183a", 0.7],
		soleil: {c: "#a8c0ff", i: 1.4, dir: [6, 12, -18], ombre: 14}, face: face("#b0c0ff", 1.6), etal: {expo: 1.4, sat: 0.05, contraste: 0.04}} as P,
};

/** Registre (ajouté à `LIEUX` de Decors4). */
export const LIEUX_DV2 = {
	dvMarais: {O: DV2.marais.O, Comp: MaraisDV, ecl: ECL_DV2.marais},
	dvCuisine: {O: DV2.cuisine.O, Comp: CuisineDV, ecl: ECL_DV2.cuisine},
	dvForet: {O: DV2.foret.O, Comp: ForetDV, ecl: ECL_DV2.foret},
};
void lis; void add; void metal; void nrm;
