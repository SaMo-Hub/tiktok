// Traîneau du Père Noël et rennes (kit cubique t4, 18/12/2026, nés de « La boule à neige » v3, ville-absurde).
// Aucune dépendance à un fichier de chaîne : three + react seulement. Unités du monde t4 (un personnage fait ~5,2 de haut).
// Repère commun : avant vers +z, haut vers +y, sol (bas des patins, sabots) à y = 0.
//  - `TraineauNoel` : caisse laquée rouge à volute avant, liserés d'or, patins d'or recourbés, banquette, hotte de cadeaux.
//    `SIEGE_TRAINEAU` = point d'assise (Perso4 pose `assis` : pos = SIEGE - [0, 1.5, 0]).
//  - `Renne` : renne cubique (corps, cou, tête, bois ramifiés, collier à grelots) ; `galop` 0…1 (debout → galop volant), `t` (s),
//    `pince` 0…1 (aplati sur les côtés : passage dans une fente, gag), `regard` [lacet, tangage] de la tête en degrés.
//  - `AttelageNoel` : traîneau + `n` rennes en file (`rangs` 1) ou par deux (`rangs` 2), rênes tendues ; `t`, `galop`.
//  - `Rene` : une rêne (tube fin) entre deux points (pour un convoi posé élément par élément sur une trajectoire).
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type V3 = [number, number, number];
const rad = THREE.MathUtils.degToRad;
const cacheM = new Map<string, THREE.Material>();
const mat = (c: string, rough = 0.7, metal = 0, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => {
	const k = `${c}|${rough}|${metal}|${JSON.stringify(o)}`;
	let m = cacheM.get(k);
	if (!m) {m = new THREE.MeshPhysicalMaterial({color: c, roughness: rough, metalness: metal, ...o}); cacheM.set(k, m);}
	return m;
};
const cacheG = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.12) => {
	const k = `rb${w},${h},${d},${r}`;
	let g = cacheG.get(k);
	if (!g) {g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)); cacheG.set(k, g);}
	return g;
};
const tube = (pts: V3[], r: number, seg = 48, rs = 10) => {
	const k = `tb${pts.flat().join(",")}|${r}`;
	let g = cacheG.get(k);
	if (!g) {g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, rs, false); cacheG.set(k, g);}
	return g;
};

const ROUGE = "#b3161e", OR = "#e8b640", BOIS = "#5a3420", VELOURS = "#7a1020", SAC = "#8a5a32";
const laque = () => mat(ROUGE, 0.28, 0.05, {clearcoat: 1, clearcoatRoughness: 0.12});
const orM = () => mat(OR, 0.3, 0.85);

// ================================================================ le traîneau
/** Profil de la caisse (z, y) : fond plat, avant qui monte en volute, dossier haut à l'arrière. */
const PROFIL: [number, number][] = [[-3.3, 0.95], [2.2, 0.95], [3.05, 1.35], [3.45, 2.2], [3.35, 3.05], [2.95, 3.35], [2.6, 3.1], [2.7, 2.6], [2.35, 2.05],
	[1.2, 1.9], [-1.6, 1.95], [-2.35, 2.25], [-2.6, 3.4], [-2.95, 3.85], [-3.35, 3.6], [-3.3, 0.95]];
const geoFlanc = () => {
	const k = "flanc-traineau"; let g = cacheG.get(k);
	if (!g) {
		const s = new THREE.Shape(); PROFIL.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
		g = new THREE.ExtrudeGeometry(s, {depth: 0.22, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.06, bevelSegments: 2, curveSegments: 8});
		g.rotateY(-Math.PI / 2); g.translate(0.11, 0, 0); cacheG.set(k, g);
	}
	return g;
};
/** @brique objets — point d'assise de la banquette de `TraineauNoel` (repère du traîneau) ; Perso4 pose `assis` : pos = SIEGE − [0, 1,5 × taille, 0] */
export const SIEGE_TRAINEAU: V3 = [0, 2.05, -1.45];
/** @brique objets — bouts des rênes côté `TraineauNoel` (gauche, droite), repère du traîneau */
export const RENES_TRAINEAU: [V3, V3] = [[-0.9, 2.6, 2.6], [0.9, 2.6, 2.6]];

/** @brique objets — traîneau du Père Noël : caisse rouge laquée à volute, liserés et patins d'or recourbés, banquette de velours, hotte de cadeaux ; avant +z, ~7 × 3,4 ; `hotte` (bool), `cadeaux` 0…1 (hotte pleine → vide), `pince` 0…1 (aplati sur la largeur) */
export const TraineauNoel: React.FC<{p?: V3; r?: V3; s?: number; hotte?: boolean; cadeaux?: number; pince?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, hotte = true, cadeaux = 1, pince = 0}) => {
	const lq = laque(), or = orM(), bois = mat(BOIS, 0.6), velours = mat(VELOURS, 0.9), sac = mat(SAC, 0.95);
	// liseré d'or : le long du bord haut du profil, de chaque côté
	const bord: V3[] = useMemo(() => [[-3.3, 3.62, 0], [-2.95, 3.88, 0], [-2.6, 3.42, 0], [-2.35, 2.27, 0], [-1.6, 1.98, 0], [1.2, 1.93, 0], [2.35, 2.08, 0], [2.7, 2.62, 0], [2.6, 3.12, 0], [2.95, 3.38, 0], [3.36, 3.06, 0], [3.47, 2.2, 0]], []);
	const patin: V3[] = [[0, 0.12, -3.4], [0, 0.1, 0], [0, 0.12, 2.6], [0, 0.45, 3.55], [0, 1.15, 3.85], [0, 1.6, 3.55], [0, 1.35, 3.25]];
	const kx = 1 - 0.72 * Math.max(0, Math.min(1, pince));
	const W = 1.55;
	return (<group position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]} scale={[s * kx, s, s]}>
		{/* flancs */}
		{[-1, 1].map((k) => <mesh key={k} geometry={geoFlanc()} material={lq} position={[k * W, 0, 0]} castShadow receiveShadow />)}
		{bord.length > 0 && [-1, 1].map((k) => <mesh key={"b" + k} geometry={tube(bord.map(([z, y]) => [k * (W + 0.14), y, z] as V3), 0.075)} material={or} castShadow />)}
		{/* volutes d'or sur les flancs (spirale) */}
		{[-1, 1].map((k) => <mesh key={"v" + k} geometry={tube(Array.from({length: 18}, (_, i) => {const a = i * 0.55, rr = 0.55 * (1 - i / 22); return [k * (W + 0.15), 2.7 + Math.sin(a) * rr, 1.6 + Math.cos(a) * rr * 1.3] as V3;}), 0.05, 64, 8)} material={or} />)}
		{/* fond, avant, dossier, banquette */}
		<mesh geometry={rbox(2 * W, 0.24, 6.2, 0.08)} material={lq} position={[0, 1.0, -0.4]} receiveShadow />
		<mesh geometry={rbox(2 * W, 1.2, 0.24, 0.08)} material={lq} position={[0, 2.25, 2.55]} rotation={[rad(-18), 0, 0]} castShadow />
		<mesh geometry={rbox(2 * W, 2.3, 0.26, 0.1)} material={lq} position={[0, 2.55, -3.05]} rotation={[rad(10), 0, 0]} castShadow />
		<mesh geometry={rbox(2 * W - 0.1, 0.55, 1.7, 0.2)} material={velours} position={[0, 1.6, -1.6]} castShadow receiveShadow />
		<mesh geometry={rbox(2 * W - 0.1, 1.5, 0.35, 0.16)} material={velours} position={[0, 2.5, -2.75]} rotation={[rad(10), 0, 0]} castShadow />
		{/* patins d'or recourbés et montants */}
		{[-1, 1].map((k) => <group key={"p" + k} position={[k * (W - 0.15), 0, 0]}>
			<mesh geometry={tube(patin, 0.13, 64, 10)} material={or} castShadow />
			{[-2.4, -0.6, 1.3].map((z) => <mesh key={z} material={bois} position={[0, 0.55, z]} castShadow><cylinderGeometry args={[0.09, 0.09, 0.9, 8]} /></mesh>)}
		</group>)}
		{/* lanterne à l'avant gauche */}
		<group position={[-W - 0.2, 3.1, 2.7]}>
			<mesh material={or}><boxGeometry args={[0.32, 0.45, 0.32]} /></mesh>
			<mesh material={new THREE.MeshBasicMaterial({color: "#ffd88a", toneMapped: false})} position={[0, 0, 0]}><boxGeometry args={[0.26, 0.34, 0.34]} /></mesh>
		</group>
		{/* hotte de cadeaux à l'arrière, au-dessus du dossier */}
		{hotte && <group position={[0, 2.9, -2.35]}>
			<mesh material={sac} scale={[1.25, 1.1 * (0.55 + 0.45 * cadeaux), 1.0]} castShadow receiveShadow><sphereGeometry args={[1, 18, 14]} /></mesh>
			<mesh material={mat("#c8a060", 0.9)} position={[0, 1.15 * (0.55 + 0.45 * cadeaux), 0]} rotation={[rad(90), 0, 0]}><torusGeometry args={[0.38, 0.09, 8, 18]} /></mesh>
			{cadeaux > 0.3 && ([[-0.45, 1.25, 0.1, "#2a8a4a", "#f0c040"], [0.35, 1.35, -0.1, "#2a5ab0", "#e8e4dc"], [0, 1.55, 0.2, "#d02a3a", "#f0c040"]] as [number, number, number, string, string][]).map(([x, y, z, a, b], i) =>
				<group key={i} position={[x, y * (0.55 + 0.45 * cadeaux), z]} rotation={[0.2 * i, 0.6 * i, 0.1]}>
					<mesh geometry={rbox(0.7, 0.6, 0.7, 0.04)} material={mat(a, 0.6)} castShadow />
					<mesh material={mat(b, 0.4, 0.2)}><boxGeometry args={[0.72, 0.62, 0.14]} /></mesh>
					<mesh material={mat(b, 0.4, 0.2)}><boxGeometry args={[0.14, 0.62, 0.72]} /></mesh>
				</group>)}
		</group>}
	</group>);
};

// ================================================================ le renne
const RENNE = {poil: "#8a5a36", ventre: "#e2c49a", fonce: "#4a2e1c", bois: "#e8d8b8", sabot: "#2a1c14", collier: "#b3161e"};
/** Bois ramifiés (un côté) : tige qui monte vers l'arrière et l'extérieur, 3 andouillers. */
const geoBois = (cote: 1 | -1) => {
	const k = "bois" + cote; let g = cacheG.get(k);
	if (!g) {
		const parts: THREE.BufferGeometry[] = [];
		const tige: V3[] = [[0, 0, 0], [0.18 * cote, 0.45, -0.12], [0.42 * cote, 0.9, -0.28], [0.55 * cote, 1.35, -0.2], [0.5 * cote, 1.7, 0.05]];
		parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tige.map((p) => new THREE.Vector3(...p))), 20, 0.07, 6));
		for (const [u, dx, dy, dz] of [[0.35, 0.05, 0.42, 0.28], [0.6, 0.28, 0.38, 0.12], [0.82, -0.12, 0.4, 0.22]] as [number, number, number, number][]) {
			const c = new THREE.CatmullRomCurve3(tige.map((p) => new THREE.Vector3(...p))).getPoint(u);
			const b = new THREE.CatmullRomCurve3([c, c.clone().add(new THREE.Vector3(dx * cote * 0.5, dy * 0.6, dz * 0.5)), c.clone().add(new THREE.Vector3(dx * cote, dy, dz))]);
			parts.push(new THREE.TubeGeometry(b, 8, 0.05, 6));
		}
		// fusion simple
		const pos: number[] = [], nor: number[] = [], idx: number[] = [];
		let base = 0;
		for (const p of parts) {
			const q = p.getAttribute("position"), n = p.getAttribute("normal"), ix = p.getIndex()!;
			for (let i = 0; i < q.count; i++) {pos.push(q.getX(i), q.getY(i), q.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i));}
			for (let i = 0; i < ix.count; i++) idx.push(ix.getX(i) + base);
			base += q.count;
		}
		g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
		cacheG.set(k, g);
	}
	return g;
};
/** @brique objets — point du collier d'un `Renne` (attache des rênes), repère du renne */
export const COLLIER_RENNE: V3 = [0, 2.75, 1.55];

/** @brique objets — renne cubique t4 (corps, cou, tête à museau clair, bois ramifiés, collier rouge à grelots d'or) ; avant +z, ~3,6 de long, 4,6 avec les bois ; `t` (s), `galop` 0…1 (debout → galop volant, pattes repliées), `pince` 0…1 (aplati sur les côtés), `regard` [lacet, tangage]°, `nez` (couleur du nez, sombre par défaut), `graine` (décalage de phase) */
export const Renne: React.FC<{p?: V3; r?: V3; s?: number; t?: number; galop?: number; pince?: number; regard?: [number, number]; nez?: string; graine?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, t = 0, galop = 0, pince = 0, regard = [0, 0], nez = "#1c1210", graine = 0}) => {
	const poil = mat(RENNE.poil, 0.85), ventre = mat(RENNE.ventre, 0.9), fonce = mat(RENNE.fonce, 0.85), bois = mat(RENNE.bois, 0.6), sabot = mat(RENNE.sabot, 0.6);
	const collier = mat(RENNE.collier, 0.5), or = orM(), noir = mat("#0c0a0a", 0.3), blanc = mat("#ffffff", 0.2);
	const ph = t * 7.5 + graine * 1.7, g = Math.max(0, Math.min(1, galop));
	// galop volant : pattes avant tendues vers l'avant, arrière vers l'arrière, en alternance ; debout : immobile, légère respiration
	const avant = rad(g * (35 + 28 * Math.sin(ph))), arriere = rad(-g * (35 - 28 * Math.sin(ph + 0.6)));
	const plieAv = rad(g * (40 + 30 * Math.max(0, Math.sin(ph + 1.2)))), plieAr = rad(-g * (30 + 25 * Math.max(0, Math.sin(ph + 2.2))));
	const bob = g * 0.12 * Math.sin(ph * 2), tang = rad(g * 4 * Math.sin(ph));
	const kx = 1 - 0.7 * Math.max(0, Math.min(1, pince));
	const Patte: React.FC<{x: number; z: number; a: number; b: number; front: boolean}> = ({x, z, a, b, front}) => (
		<group position={[x, 1.75, z]} rotation={[a, 0, 0]}>
			<mesh geometry={rbox(0.42, 0.95, 0.46, 0.12)} material={poil} position={[0, -0.42, 0]} castShadow />
			<group position={[0, -0.85, 0]} rotation={[b, 0, 0]}>
				<mesh geometry={rbox(0.28, 0.8, 0.3, 0.08)} material={front ? poil : poil} position={[0, -0.38, 0]} castShadow />
				<mesh geometry={rbox(0.32, 0.18, 0.36, 0.05)} material={sabot} position={[0, -0.82, 0.03]} castShadow />
			</group>
		</group>
	);
	return (<group position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]} scale={[s * kx, s, s]}>
		<group position={[0, bob, 0]} rotation={[tang, 0, 0]}>
			{/* corps, ventre clair, croupe, queue blanche */}
			<mesh geometry={rbox(1.15, 1.15, 2.7, 0.35)} material={poil} position={[0, 2.25, 0]} castShadow receiveShadow />
			<mesh geometry={rbox(0.95, 0.35, 2.2, 0.15)} material={ventre} position={[0, 1.72, 0.05]} />
			<mesh geometry={rbox(0.5, 0.42, 0.3, 0.14)} material={mat("#f4efe6", 0.9)} position={[0, 2.62, -1.42]} rotation={[rad(-30), 0, 0]} />
			{/* pattes */}
			<Patte x={-0.32} z={0.95} a={avant} b={plieAv} front />
			<Patte x={0.32} z={0.95} a={g ? avant * 0.8 + rad(10 * g) : 0} b={plieAv * 0.8} front />
			<Patte x={-0.32} z={-0.95} a={arriere} b={plieAr} front={false} />
			<Patte x={0.32} z={-0.95} a={g ? arriere * 0.85 - rad(8 * g) : 0} b={plieAr * 0.8} front={false} />
			{/* cou, collier à grelots, tête */}
			<group position={[0, 2.55, 1.15]} rotation={[rad(-38 + g * 8), 0, 0]}>
				<mesh geometry={rbox(0.72, 1.25, 0.8, 0.25)} material={poil} position={[0, 0.5, 0]} castShadow />
				<mesh geometry={rbox(0.62, 0.9, 0.3, 0.12)} material={ventre} position={[0, 0.35, 0.33]} />
				<mesh material={collier} position={[0, 0.2, 0]} rotation={[rad(90), 0, 0]} scale={[1, 1.15, 1]}><torusGeometry args={[0.45, 0.1, 8, 20]} /></mesh>
				{[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => <mesh key={i} material={or} position={[x, 0.08 - Math.abs(x) * 0.25, 0.42 - Math.abs(x) * 0.35]} castShadow><sphereGeometry args={[0.1, 10, 8]} /></mesh>)}
				<group position={[0, 1.15, 0.05]} rotation={[rad(38 - g * 8 + regard[1]), rad(regard[0]), 0]}>
					<mesh geometry={rbox(0.78, 0.72, 0.9, 0.26)} material={poil} position={[0, 0.1, 0.1]} castShadow />
					<mesh geometry={rbox(0.62, 0.5, 0.55, 0.2)} material={ventre} position={[0, -0.02, 0.62]} castShadow />
					<mesh material={mat(nez, 0.35)} position={[0, 0.12, 0.9]}><sphereGeometry args={[0.13, 12, 10]} /></mesh>
					{/* yeux : grands, noirs, reflet blanc (lisibles de loin) */}
					{[-1, 1].map((k) => <group key={k} position={[k * 0.3, 0.3, 0.42]}>
						<mesh material={noir} scale={[0.7, 1, 0.6]}><sphereGeometry args={[0.11, 12, 10]} /></mesh>
						<mesh material={blanc} position={[k * 0.01, 0.04, 0.06]}><sphereGeometry args={[0.03, 8, 6]} /></mesh>
					</group>)}
					{/* oreilles */}
					{[-1, 1].map((k) => <mesh key={"o" + k} geometry={rbox(0.14, 0.42, 0.22, 0.06)} material={fonce} position={[k * 0.48, 0.42, -0.08]} rotation={[0, 0, k * rad(-55)]} />)}
					{/* bois */}
					{[-1, 1].map((k) => <mesh key={"b" + k} geometry={geoBois(k as 1 | -1)} material={bois} position={[k * 0.2, 0.42, -0.08]} castShadow />)}
				</group>
			</group>
			{/* sangle du harnais sur le dos */}
			<mesh material={collier} position={[0, 2.25, 0.4]}><boxGeometry args={[1.2, 1.2, 0.2]} /></mesh>
			<mesh material={or} position={[0, 2.88, 0.4]}><sphereGeometry args={[0.12, 10, 8]} /></mesh>
		</group>
	</group>);
};

/** @brique objets — rêne : tube fin en cuir rouge entre deux points (repère du parent) ; `mou` = flèche au milieu (vers le bas) */
export const Rene: React.FC<{a: V3; b: V3; mou?: number; r?: number; c?: string}> = ({a, b, mou = 0.15, r = 0.045, c = "#7a1018"}) => {
	const g = useMemo(() => {
		const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), M = A.clone().lerp(B, 0.5).add(new THREE.Vector3(0, -mou, 0));
		return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, M, B), 16, r, 5);
	}, [a[0], a[1], a[2], b[0], b[1], b[2], mou, r]);
	return <mesh geometry={g} material={mat(c, 0.6)} />;
};

/** @brique objets — places des rennes d'un attelage (repère du traîneau, avant +z) : `rangs` 1 = file indienne, 2 = par deux ; `ecart` entre rangs */
export const placesRennes = (n: number, rangs: 1 | 2 = 2, ecart = 4.3): V3[] =>
	Array.from({length: n}, (_, i) => rangs === 1 ? [0, 0, 6.2 + i * ecart] as V3 : [((i % 2) * 2 - 1) * 1.0, 0, 6.2 + Math.floor(i / 2) * ecart] as V3);

/** @brique objets — attelage du Père Noël : `TraineauNoel` + `n` rennes (`rangs` 1 = en file, 2 = par deux) et rênes ; avant +z ; `t`, `galop` 0…1, `pince` 0…1, `vague` = les rennes de tête montent plus haut en vol (arc) */
export const AttelageNoel: React.FC<{p?: V3; r?: V3; s?: number; t?: number; n?: number; rangs?: 1 | 2; galop?: number; pince?: number; vague?: number; hotte?: boolean; children?: React.ReactNode}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, t = 0, n = 4, rangs = 2, galop = 0, pince = 0, vague = 0, hotte = true, children}) => {
	const places = placesRennes(n, rangs).map(([x, y, z], i) => [x, y + vague * (i + 1) * 0.6 + galop * 0.25 * Math.sin(t * 7.5 + i * 1.7), z] as V3);
	return (<group position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]} scale={s}>
		<TraineauNoel hotte={hotte} pince={pince} />
		{places.map((q, i) => <Renne key={i} p={q} t={t} galop={galop} pince={pince} graine={i} />)}
		{/* rênes : du traîneau au collier de chaque renne de tête de rang */}
		{places.map((q, i) => {
			const c: V3 = [q[0] + COLLIER_RENNE[0], q[1] + COLLIER_RENNE[1] - 0.2, q[2] + COLLIER_RENNE[2] - 0.6];
			const de = rangs === 1 ? (i === 0 ? RENES_TRAINEAU[0] : [places[i - 1][0], places[i - 1][1] + 2.4, places[i - 1][2] + 1.2] as V3) : RENES_TRAINEAU[i % 2];
			return <Rene key={"r" + i} a={de} b={c} mou={0.25} />;
		})}
		{children}
	</group>);
};
