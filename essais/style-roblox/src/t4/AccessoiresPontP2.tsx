// Accessoires de « Le pont d'une seule fois » partie 2 (v11, 20/12/2026) : oreilles décollées de papa, cerises, écharpe entière de
// maman à 18 ans (un pan long dans le dos), écharpe nouée de maman et mamie (l. 16, couverture). Ajouts : rien des modules de la p1
// n'est modifié (seuls quelques helpers y sont exportés).
import React, {useMemo} from "react";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {mat4} from "./Perso4";
import {nuance} from "./Tex4";
import {matUni} from "./Mat4";
import {ECHARPE, matBrule, matRayee, rubanUV, tourUV} from "./AccessoiresPont";

const rad = THREE.MathUtils.degToRad;

// ================================================================ papa : les oreilles décollées
/** @brique persos — grandes oreilles rondes et décollées (couleur de peau), bien visibles de face : s'ouvrent vers l'extérieur
 *  (`ecart` degrés) ; repère de la tête (rayon 0,6, yeux vers y −0,1) ; `k` = échelle. */
export const OreillesDecollees: React.FC<{peau: string; k?: number; ecart?: number; y?: number}> = ({peau, k = 1, ecart = 52, y = -0.06}) => {
	const geo = useMemo(() => {const g = new THREE.SphereGeometry(1, 24, 18); g.scale(0.07, 0.31, 0.25); return g;}, []);
	const creux = useMemo(() => {const g = new THREE.CircleGeometry(0.17, 20); g.scale(0.7, 1.35, 1); return g;}, []);
	const m = mat4(peau, 0.6), mc = mat4(nuance(peau, 0.84, 24, -8, -8), 0.7);
	return (<group>{[1, -1].map((c) => (
		// charnière contre le crâne (x ±0,59, un peu en arrière des yeux), le pavillon s'ouvre vers l'avant et l'extérieur
		<group key={c} position={[0.585 * c, y, -0.1]} rotation={[0, c * rad(ecart), c * rad(-4)]}>
			<group position={[0, 0, 0.2 * k]} scale={k}>
				<mesh geometry={geo} material={m} castShadow receiveShadow />
				<mesh geometry={creux} material={mc} position={[c * 0.075, 0.02, 0.02]} rotation={[0, c * Math.PI / 2, 0]} />
				<mesh geometry={creux} material={mc} position={[-c * 0.075, 0.02, 0.02]} rotation={[0, -c * Math.PI / 2, 0]} />
			</group>
		</group>))}
	</group>);
};

// ================================================================ cerises
const geoCerise = (() => {const g = new THREE.SphereGeometry(1, 14, 10); return g;})();
/** @brique objets — une paire de cerises rouges reliées par leurs queues (repère : queue en haut, centre des queues à l'origine) ; `s` échelle. */
export const PaireCerises: React.FC<{p?: V3; s?: number; ry?: number; rx?: number}> = ({p = [0, 0, 0], s = 1, ry = 0, rx = 0}) => {
	const rouge = matUni("#c8182a", 0.35), tige = matUni("#4a7a2a", 0.8);
	return (<group position={p} rotation={[rad(rx), rad(ry), 0]} scale={s}>
		{[-1, 1].map((c) => (<group key={c}>
			<mesh geometry={geoCerise} material={rouge} position={[c * 0.2, -0.62, 0]} scale={0.2} castShadow />
			<mesh material={tige} position={[c * 0.1, -0.3, 0]} rotation={[0, 0, c * rad(-16)]} castShadow><cylinderGeometry args={[0.012, 0.012, 0.6, 5]} /></mesh>
		</group>))}
		<mesh geometry={geoCerise} material={tige} position={[0.05, 0, 0]} scale={[0.07, 0.025, 0.04]} rotation={[0, 0, rad(20)]} />
	</group>);
};
/** @brique objets — petit panier d'osier plein de cerises (tenu à la main : anse vers le haut) ; `n` cerises. */
export const PanierCerises: React.FC<{n?: number; s?: number}> = ({n = 14, s = 1}) => {
	const osier = matUni("#b8884a", 0.85), rouge = matUni("#c8182a", 0.35);
	const L = useMemo(() => Array.from({length: n}, (_, i) => {const a = i * 2.4, r = 0.1 + 0.2 * Math.sqrt((i % 7) / 7); return [Math.cos(a) * r, -0.02 + (i % 3) * 0.04, Math.sin(a) * r] as V3;}), [n]);
	return (<group scale={s}>
		<mesh material={osier} position={[0, -0.18, 0]} castShadow><cylinderGeometry args={[0.42, 0.3, 0.36, 14, 1, true]} /></mesh>
		<mesh material={osier} position={[0, -0.36, 0]}><cylinderGeometry args={[0.3, 0.3, 0.04, 14]} /></mesh>
		<mesh material={osier} position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.42, 0.03, 6, 20]} /></mesh>
		<mesh material={osier} position={[0, 0.1, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.4, 0.025, 6, 20, Math.PI]} /></mesh>
		{L.map((p, i) => <mesh key={i} geometry={geoCerise} material={rouge} position={p} scale={0.12} castShadow />)}
	</group>);
};

// ================================================================ écharpe entière (maman à 18 ans)
/** @brique persos — écharpe rayée rouge et blanc ENTIÈRE portée au cou (repère du buste) : deux tours, nœud, un court pan devant et un
 *  long pan qui tombe dans le dos (`long`, que sa mère peut tenir) ; aucune brûlure. `devant` = longueur du pan de devant. */
export const EcharpeEntiere: React.FC<{long?: number; devant?: number}> = ({long = 1.9, devant = 0.9}) => {
	const {tours, pan, panDos} = useMemo(() => {
		const tours = [tourUV(0.78, 0.66, 1.84, 0.025, 0, 0.11), tourUV(0.74, 0.64, 1.93, -0.025, 1.7, 0.09)];
		const yb = 1.86 - devant, f = new THREE.Vector3(0, 0, 1);
		const pts = [new THREE.Vector3(0.34, 1.86, 0.68), new THREE.Vector3(0.4, 1.7, 0.63), new THREE.Vector3(0.46, (1.86 + yb) / 2, 0.62), new THREE.Vector3(0.5, yb, 0.62)];
		const {g} = rubanUV(pts, ECHARPE.larg, 0.07, f, 14, ECHARPE.periode, 0.96);
		const yd = 1.86 - long, d = new THREE.Vector3(0, 0, -1);
		const ptsD = [new THREE.Vector3(-0.3, 1.9, -0.66), new THREE.Vector3(-0.34, 1.6, -0.69), new THREE.Vector3(-0.38, (1.8 + yd) / 2, -0.72), new THREE.Vector3(-0.4, yd, -0.74)];
		const dos = rubanUV(ptsD, ECHARPE.larg, 0.07, d, 24, ECHARPE.periode, 0.96, 0.3);
		return {tours, pan: g, panDos: dos.g};
	}, [long, devant]);
	const m = matRayee();
	return (<group>
		{tours.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow receiveShadow />)}
		<mesh material={m} position={[0.34, 1.86, 0.66]} scale={[0.16, 0.13, 0.11]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
		<mesh geometry={pan} material={m} castShadow />
		<mesh geometry={panDos} material={m} castShadow />
	</group>);
};

// ================================================================ l'écharpe nouée de maman et mamie
/** @brique persos — UNE écharpe rayée qui passe derrière les deux nuques et revient devant chacune, nouée au milieu sous les mentons,
 *  les deux bouts calcinés qui dépassent du nœud. Repère du MONDE : `p` = milieu entre les deux cous (y du cou), `ry` = axe du couple
 *  (degrés, x local = la ligne qui joint les deux personnes), `d` = distance entre les deux cous, `k` = taille des personnages (≈ 1). */
export const EcharpeNouee: React.FC<{p: V3; ry?: number; d?: number; k?: number; drape?: number}> = ({p, ry = 0, d = 2.0, k = 1, drape = 0.22}) => {
	const {tours, pans, bouts} = useMemo(() => {
		const rx = d / 2 + 0.78 * k, rz = 0.66 * k;
		const tour = (y: number, inc: number, ph: number, r: number) => {
			const pts = Array.from({length: 24}, (_, i) => {const a = (i / 24) * Math.PI * 2; return new THREE.Vector3(Math.sin(a) * rx, y + Math.sin(a * 2 + ph) * inc - drape * k * Math.pow(Math.abs(Math.sin(a)), 3), Math.cos(a) * rz);});
			const curve = new THREE.CatmullRomCurve3(pts, true), t = new THREE.TubeGeometry(curve, 96, r, 10, true), L = curve.getLength();
			const uv = t.getAttribute("uv"); for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * L) / ECHARPE.periode);
			return t;
		};
		const tours = [tour(-0.02 * k, 0.03, 0, 0.11 * k), tour(0.07 * k, 0.03, 1.7, 0.09 * k)];
		const f = new THREE.Vector3(0, 0, 1);
		// les deux moitiés se rejoignent au nœud (devant, au milieu) puis ressortent chacune d'un côté : deux petits pans qui pendent
		const pans = [-1, 1].map((c) => rubanUV([new THREE.Vector3(c * 0.1, -0.08, rz + 0.04), new THREE.Vector3(c * 0.2, -0.3 * k, rz + 0.12), new THREE.Vector3(c * 0.3, -0.58 * k, rz + 0.1)], ECHARPE.larg * 0.9 * k, 0.07, f, 8, ECHARPE.periode, 0.96, c > 0 ? 0.3 : 0).g);
		const bouts = [-1, 1].map((c) => ({p0: new THREE.Vector3(c * 0.3, -0.58 * k, rz + 0.1), dir: new THREE.Vector3(c * 0.12, -1, 0.02).normalize()}));
		return {tours, pans, bouts};
	}, [d, k, drape]);
	const m = matRayee(), mb = matBrule();
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		{tours.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow receiveShadow />)}
		<mesh material={m} position={[0, 0, 0.66 * k + 0.02]} scale={[0.2 * k, 0.17 * k, 0.12 * k]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
		{pans.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow />)}
		{bouts.map((b, i) => <BoutCalcine key={i} p0={b.p0} dir={b.dir} k={k} mat={mb} />)}
	</group>);
};
/** Le dernier morceau calciné d'un pan (même ruban que l'écharpe brûlée de la p1). */
const BoutCalcine: React.FC<{p0: THREE.Vector3; dir: THREE.Vector3; k: number; mat: THREE.Material}> = ({p0, dir, k, mat}) => {
	const g = useMemo(() => rubanUV([p0, p0.clone().addScaledVector(dir, 0.13 * k), p0.clone().addScaledVector(dir, 0.26 * k)], ECHARPE.larg * 0.9 * k, 0.07, new THREE.Vector3(0, 0, 1), 6, 0.26 * k, 0.96).g, [p0, dir, k]);
	return <mesh geometry={g} material={mat} castShadow />;
};

// ================================================================ cheveux sous un bonnet (maman à 12 ans)
/** @brique persos — cheveux d'enfant visibles SOUS le bord d'un bonnet (rien au-dessus) : bande autour des tempes et de la nuque, petite frange devant, et deux couettes nouées derrière les
 *  oreilles qui pendent vers l'arrière et le bas (jamais sur la joue) ; avec la coupe `chauve` ; repère de la tête. */
export const Couettes: React.FC<{c: string; c2?: string; lien?: string}> = ({c, c2 = c, lien = "#c8262a"}) => {
	const m = mat4(c, 0.75), m2 = mat4(c2, 0.75), ml = mat4(lien, 0.6);
	// (20/12/2026) plus de bandes plates : des mèches ARRONDIES (ellipsoïdes) dans la silhouette du crâne : aux tempes, à la nuque, devant les couettes
	const L: [number, number, number, number, number, number][] = [[0.6, 0.09, 0.12, 0.07, 0.2, 0.15], [0.61, -0.05, -0.04, 0.07, 0.24, 0.17], [0.6, -0.1, -0.24, 0.07, 0.22, 0.17]];
	return (<group>
		{[1, -1].map((s) => (<group key={s}>
			{L.map(([x, y, z, sx, sy, sz], i) => <mesh key={i} material={i % 2 ? m2 : m} position={[s * x, y, z]} scale={[sx, sy, sz]} castShadow><sphereGeometry args={[1, 12, 10]} /></mesh>)}
			<mesh material={ml} position={[s * 0.6, -0.13, -0.3]} scale={[0.09, 0.07, 0.09]} castShadow><sphereGeometry args={[1, 8, 6]} /></mesh>
			<mesh material={m} position={[s * 0.64, -0.33, -0.4]} rotation={[0.35, 0, s * 0.1]} scale={[0.14, 0.27, 0.14]} castShadow><sphereGeometry args={[1, 12, 10]} /></mesh>
			<mesh material={m2} position={[s * 0.66, -0.6, -0.52]} rotation={[0.45, 0, s * 0.12]} scale={[0.12, 0.27, 0.12]} castShadow><sphereGeometry args={[1, 12, 10]} /></mesh>
			<mesh material={m} position={[s * 0.34, -0.06, -0.57]} scale={[0.24, 0.27, 0.08]} castShadow><sphereGeometry args={[1, 12, 10]} /></mesh>
		</group>))}
		<mesh material={m2} position={[0, 0.02, -0.6]} scale={[0.46, 0.3, 0.07]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
	</group>);
};

// ================================================================ ruban d'écharpe tendu entre deux points (la déchirure)
/** @brique objets — ruban d'écharpe rayé rouge et blanc tendu de `a` à `b` (repère du monde du lieu), qui s'affaisse (`sag`) ; `brule` = le bout `b` est calciné (noir, dentelé). */
export const Ruban: React.FC<{a: V3; b: V3; sag?: number; brule?: boolean; larg?: number}> = ({a, b, sag = 0.05, brule = false, larg = ECHARPE.larg}) => {
	const {g, fin, dir} = useMemo(() => {
		const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), M = A.clone().add(B).multiplyScalar(0.5); M.y -= sag;
		const pts = [A, A.clone().lerp(M, 0.5), M, M.clone().lerp(B, 0.5), B];
		const r = rubanUV(pts, larg, 0.07, new THREE.Vector3(0, 0, 1), 16, ECHARPE.periode, 0.96);
		const c = new THREE.CatmullRomCurve3(pts); return {g: r.g, fin: c.getPoint(1), dir: c.getTangent(1).normalize()};
	}, [a[0], a[1], a[2], b[0], b[1], b[2], sag, larg]);
	const gb = useMemo(() => rubanUV([fin.clone().addScaledVector(dir, -0.26), fin.clone().addScaledVector(dir, -0.13), fin], larg, 0.07, new THREE.Vector3(0, 0, 1), 6, 0.26, 0.96).g, [fin, dir, larg]);
	return (<group><mesh geometry={g} material={matRayee()} castShadow />{brule && <mesh geometry={gb} material={matBrule()} castShadow />}</group>);
};

// ================================================================ marteau, clou, planches, porte du garage
/** @brique objets — marteau qui frappe un clou dans une planche : `t` seconde, `t0` début des coups (un coup toutes les 0,5 s) ; repère : planche à plat centrée à l'origine (long 2,4 sur x). */
export const MarteauClou: React.FC<{t: number; t0?: number}> = ({t, t0 = 0}) => {
	const u = Math.max(0, t - t0), ph = (u % 0.5) / 0.5, frappe = ph < 0.55 ? Math.pow(ph / 0.55, 2.2) : 1 - (ph - 0.55) / 0.45, ang = -62 + 70 * frappe;
	const n = Math.floor(u / 0.5), enfonce = Math.min(0.2, 0.04 * n + (ph > 0.55 ? 0.04 : 0));
	const bois = matUni("#a8784a", 0.85), fer = matUni("#7a8088", 0.35, 0.8), manche = matUni("#8a5a2a", 0.8);
	return (<group>
		<mesh material={bois} castShadow receiveShadow><boxGeometry args={[2.4, 0.14, 0.7]} /></mesh>
		<mesh material={fer} position={[0.3, 0.07 + 0.22 - enfonce, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 0.44, 6]} /></mesh>
		<mesh material={fer} position={[0.3, 0.07 + 0.45 - enfonce, 0]}><cylinderGeometry args={[0.07, 0.07, 0.03, 8]} /></mesh>
		{/* marteau : pivote autour du poignet (à droite), la tête frappe le clou */}
		<group position={[1.35, 0.55, 0]} rotation={[0, 0, THREE.MathUtils.degToRad(ang)]}>
			<mesh material={manche} position={[-0.55, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.05, 0.06, 1.1, 8]} /></mesh>
			<mesh material={fer} position={[-1.1, 0, 0]} castShadow><boxGeometry args={[0.16, 0.3, 0.18]} /></mesh>
			{/* la main de Léo qui serre le manche, la manche jaune du t-shirt derrière */}
			<mesh material={matUni("#eebf94", 0.6)} position={[-0.12, 0, 0]} castShadow><boxGeometry args={[0.36, 0.34, 0.34]} /></mesh>
			<mesh material={matUni("#f2c636", 0.7)} position={[0.55, 0, 0]} castShadow><boxGeometry args={[0.9, 0.46, 0.46]} /></mesh>
		</group>
	</group>);
};
/** @brique objets — la porte du garage : grande porte sectionnelle blanc cassé à panneaux horizontaux rainurés, une rangée de petites fenêtres, une poignée ; `long` sur x, `larg` sur z. */
export const PorteGarage: React.FC<{long?: number; larg?: number}> = ({long = 6, larg = 3.3}) => (<group>
	<mesh material={matUni("#ece8dc", 0.6)} castShadow receiveShadow><boxGeometry args={[long, 0.16, larg]} /></mesh>
	{Array.from({length: 7}, (_, i) => <mesh key={i} material={matUni("#b4ae9e", 0.8)} position={[-long / 2 + (i + 0.5) * (long / 7), 0.085, 0]}><boxGeometry args={[0.07, 0.03, larg]} /></mesh>)}
	{[0.3, 0.55, 0.8].map((x, i) => <mesh key={i} material={matUni("#9ec4dc", 0.2)} position={[long * (x - 0.5), 0.095, -larg * 0.25 + 0.0]}><boxGeometry args={[long * 0.1, 0.03, larg * 0.2]} /></mesh>)}
	<mesh material={matUni("#8a9098", 0.3, 0.6)} position={[0, 0.12, larg * 0.3]}><boxGeometry args={[0.5, 0.06, 0.12]} /></mesh>
</group>);
/** Planche de bois (insert, porté sur l'épaule) : `long` sur x. */
export const Planche: React.FC<{long?: number; c?: string; p?: V3; ry?: number; rz?: number}> = ({long = 2.6, c = "#c8a46a", p = [0, 0, 0], ry = 0, rz = 0}) => (
	<mesh material={matUni(c, 0.85)} position={p} rotation={[0, rad(ry), rad(rz)]} castShadow><boxGeometry args={[long, 0.14, 0.7]} /></mesh>);

/** Écharpe nouée autour de DEUX cous réels (v11 v3, 20/12/2026) : `a`, `b` = bases des cous (bas des têtes, repère du parent), le tour
 *  passe à `rho` autour de chaque cou (stade : deux demi-cercles reliés devant et derrière), posé sur les épaules, nœud devant au
 *  milieu, deux pans qui pendent avec leurs bouts brûlés. Le côté « devant » est celui de `devant` (direction horizontale). Sans effet
 *  sur `EcharpeNouee`. */
export const EcharpeNoueeCous: React.FC<{a: V3; b: V3; devant?: V3; k?: number; rho?: number}> = ({a, b, devant = [0, 0, 1], k = 1, rho = 0.72}) => {
	const q = (v: V3) => v.map((x) => Math.round(x * 200) / 200).join(",");
	const cle = `${q(a)}|${q(b)}|${q(devant)}|${k}|${rho}`;
	const {tours, pans, bouts, noeud} = useMemo(() => {
		const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
		const u = new THREE.Vector3(B.x - A.x, 0, B.z - A.z).normalize();
		let n = new THREE.Vector3(-u.z, 0, u.x); if (n.dot(new THREE.Vector3(...devant)) < 0) n.negate();
		const R = rho * k;
		// stade : demi-cercle autour de A (côté −u), demi-cercle autour de B (côté +u) ; y suit chaque cou
		const tour = (dy: number, inc: number, ph: number, r: number) => {
			const pts: THREE.Vector3[] = [];
			const N = 14;
			for (let i = 0; i <= N; i++) {const g = Math.PI / 2 + (i / N) * Math.PI; const d = n.clone().multiplyScalar(Math.sin(g)).addScaledVector(u, Math.cos(g)); pts.push(A.clone().addScaledVector(d, R).add(new THREE.Vector3(0, dy + inc * Math.sin(i * 0.9 + ph) - 0.05 * k * Math.abs(Math.cos(g)), 0)));}
			for (let i = 0; i <= N; i++) {const g = -Math.PI / 2 + (i / N) * Math.PI; const d = n.clone().multiplyScalar(Math.sin(g)).addScaledVector(u, Math.cos(g)); pts.push(B.clone().addScaledVector(d, R).add(new THREE.Vector3(0, dy + inc * Math.sin(i * 0.9 + ph + 2) - 0.05 * k * Math.abs(Math.cos(g)), 0)));}
			const curve = new THREE.CatmullRomCurve3(pts, true), t = new THREE.TubeGeometry(curve, 120, r, 10, true), L = curve.getLength();
			const uv = t.getAttribute("uv"); for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) * L) / ECHARPE.periode);
			return t;
		};
		const tours = [tour(-0.02 * k, 0.02, 0, 0.11 * k), tour(0.13 * k, 0.02, 1.7, 0.09 * k)];
		const M = A.clone().lerp(B, 0.5), N0 = M.clone().addScaledVector(n, R + 0.08 * k).add(new THREE.Vector3(0, 0.05 * k, 0));
		const pans = [-1, 1].map((c) => rubanUV([N0.clone().addScaledVector(u, c * 0.1).add(new THREE.Vector3(0, -0.06, 0)), N0.clone().addScaledVector(u, c * 0.2).addScaledVector(n, 0.08).add(new THREE.Vector3(0, -0.3 * k, 0)), N0.clone().addScaledVector(u, c * 0.3).addScaledVector(n, 0.06).add(new THREE.Vector3(0, -0.58 * k, 0))], ECHARPE.larg * 0.9 * k, 0.07, n, 8, ECHARPE.periode, 0.96, c > 0 ? 0.3 : 0).g);
		const bouts = [-1, 1].map((c) => ({p0: N0.clone().addScaledVector(u, c * 0.3).addScaledVector(n, 0.06).add(new THREE.Vector3(0, -0.58 * k, 0)), dir: u.clone().multiplyScalar(c * 0.12).add(new THREE.Vector3(0, -1, 0)).normalize()}));
		return {tours, pans, bouts, noeud: N0};
	}, [cle]);   // eslint-disable-line react-hooks/exhaustive-deps
	const m = matRayee(), mb = matBrule();
	return (<group>
		{tours.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow receiveShadow />)}
		<mesh material={m} position={noeud} scale={[0.2 * k, 0.17 * k, 0.12 * k]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
		{pans.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow />)}
		{bouts.map((b, i) => <BoutCalcine key={i} p0={b.p0} dir={b.dir} k={k} mat={mb} />)}
	</group>);
};
/** Points du tour de `EcharpeNoueeCous` (contrôle chiffré : distance aux têtes). */
export const tourEcharpeCous = (a: V3, b: V3, devant: V3 = [0, 0, 1], k = 1, rho = 0.72): {p: THREE.Vector3; r: number}[] => {
	const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), u = new THREE.Vector3(B.x - A.x, 0, B.z - A.z).normalize();
	let n = new THREE.Vector3(-u.z, 0, u.x); if (n.dot(new THREE.Vector3(...devant)) < 0) n.negate();
	const R = rho * k, out: {p: THREE.Vector3; r: number}[] = [];
	for (const [C, s] of [[A, 1], [B, -1]] as [THREE.Vector3, number][]) for (let i = 0; i <= 14; i++) {
		const g = (s > 0 ? Math.PI / 2 : -Math.PI / 2) + (i / 14) * Math.PI, d = n.clone().multiplyScalar(Math.sin(g)).addScaledVector(u, Math.cos(g));
		for (const [dy, r] of [[-0.02, 0.11], [0.13, 0.09]]) out.push({p: C.clone().addScaledVector(d, R).add(new THREE.Vector3(0, dy * k - 0.05 * k * Math.abs(Math.cos(g)), 0)), r: r * k});
	}
	return out;
};
