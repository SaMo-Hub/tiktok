// Corps cubique aux proportions plus humaines (23/12/2026, demande de Sacha : « la silhouette actuelle, mais avec des proportions plus
// humaines » : jambes et buste plus longs, bras plus fins ; pas d'arrondis, pas de corps en V). Même tête, visage et tenue que `Nomade`.
// Tout est en blocs droits à arêtes vives ; coudes et genoux pliés en onglet. Unité : 1,2 = hauteur de la tête (comme Perso4).
import React, {useEffect, useMemo} from "react";
import * as THREE from "three";
import {NAEL_3B} from "./EssaiDoux";
import {Perso4} from "./EssaiDouxPerso4";
import {BASE, Botte, CheveuxAnatole, COLROND, DS, etoffe, M, tete, Visage} from "./EssaiDouxTroupe";
import {rond} from "./EssaiDouxRue";
import {ACIER, BRUN, CREME, CUIR, Lunettes, matRay, ruban, rubanGeo} from "./StylesMonde";
import {memo} from "./StylesEssai";

type V3 = [number, number, number];
export type Forme = {jambe: number; buste: number; bras: number; large: number; prof: number; ej: number; eb: number; main: number; botte: number};
/** Actuel, pour mémoire (mêmes unités) : jambe 1,6, buste 1,6, bras 1,6, large 1,6, prof 0,8, jambe et bras épais de 0,8. */
export const FORME: Forme = {jambe: 2.45, buste: 1.95, bras: 2.1, large: 1.5, prof: 0.78, ej: 0.7, eb: 0.56, main: 0.6, botte: 0.76};
export type AB = {av: number; ec: number; c: number; r?: number}; type AJ = {av: number; ec: number; g: number};
export type PoseS = {bD: AB; bG: AB; jD: AJ; jG: AJ; penche?: number; tourne?: number; cou?: V3; saut?: number; vole?: number; /** bras allongés pour cette pose (bras croisés d'un corps trapu) */ brasK?: number};
export const POSES: Record<"repos" | "course" | "dos", PoseS> = {
	repos: {bD: {av: 4, ec: 12, c: 16}, bG: {av: -8, ec: 30, c: 74, r: 62}, jD: {av: 6, ec: 7, g: 8}, jG: {av: -2, ec: 8, g: 3}, tourne: -4, cou: [-2, -4, 6]},
	course: {bD: {av: 32, ec: 14, c: 78, r: 14}, bG: {av: -46, ec: 18, c: 78, r: 6}, jD: {av: -26, ec: 3, g: 42}, jG: {av: 42, ec: 4, g: 46}, penche: 13, tourne: 9, cou: [-12, -5, 3], saut: 0.12, vole: 1},
	dos: {bD: {av: -4, ec: 13, c: 14}, bG: {av: -4, ec: 13, c: 14}, jD: {av: 3, ec: 8, g: 4}, jG: {av: -2, ec: 8, g: 3}, cou: [-24, 4, 0]},
};
const rad = THREE.MathUtils.degToRad, v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** Membre en bloc droit, plié en onglet au milieu : quatre faces planes, arêtes à peine cassées. `av` = longueur avant le pivot. */
const membre = (o: THREE.Vector3, U: THREE.Euler, F: THREE.Euler, l1: number, l2: number, e: number, av: number) => {
	const u = v3(0, -1, 0).applyEuler(U), f = v3(0, -1, 0).applyEuler(F), q = new THREE.Quaternion().setFromUnitVectors(u, f), E = o.clone().addScaledVector(u, l1), W = E.clone().addScaledVector(f, l2);
	const c1 = v3(1, 0, 0).applyEuler(U), d1 = v3(0, 0, 0).crossVectors(c1, u), c2 = c1.clone().applyQuaternion(q), n = u.clone().add(f).normalize(), r = 0.055, h = e / 2;
	const prof: [number, number][] = [[0, -h]]; for (const [sx, sy, a0] of [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]]) for (let i = 0; i <= 4; i++) {const a = rad(a0 + i * 22.5); prof.push([sx * (h - r) + r * Math.cos(a), sy * (h - r) + r * Math.sin(a)]);} prof.push([0, -h]);
	const m = prof.length, L: THREE.Vector3[][] = [], off = (k: number) => prof.map(([x, y]) => c1.clone().multiplyScalar(x * k).addScaledVector(d1, y * k)), O = off(1);
	const bout = (P: THREE.Vector3, dir: THREE.Vector3, fin: boolean) => {const R: THREE.Vector3[][] = []; for (let i = 0; i <= 4; i++) {const a = rad(i * 22.5), k = (h - r + r * Math.sin(a)) / h; R.push(off(k).map((w) => (fin ? w.applyQuaternion(q) : w).add(P).addScaledVector(dir, r * (1 - Math.cos(a)))));} return R;};
	L.push(...bout(o.clone().addScaledVector(u, -av), u, false));
	const t = O.map((w) => Math.min(0.85 * h, -w.dot(n) / u.dot(n))), b = 0.05, A = O.map((w, j) => E.clone().add(w).addScaledVector(u, t[j] - b)), B = O.map((w, j) => E.clone().add(w.clone().applyQuaternion(q)).addScaledVector(f, -t[j] + b));
	L.push(A, O.map((w, j) => {const x = E.clone().add(w).addScaledVector(u, t[j]), y = E.clone().add(w.clone().applyQuaternion(q)).addScaledVector(f, -t[j]); return x.add(y).multiplyScalar(0.5).lerp(A[j].clone().add(B[j]).multiplyScalar(0.5), 0.4);}), B); L.push(...bout(W, f.clone().negate(), true).reverse());
	const pos: number[] = [], uv: number[] = [], ix: number[] = []; let lo = 0;
	L.forEach((R, i) => {if (i) lo += R[0].distanceTo(L[i - 1][0]); let pe = 0; R.forEach((p, j) => {if (j) pe += O[j].distanceTo(O[j - 1]); pos.push(p.x, p.y, p.z); uv.push(pe, lo);});});
	for (let i = 0; i < L.length - 1; i++) for (let j = 0; j < m - 1; j++) {const a = i * m + j, c = a + m; ix.push(a, a + 1, c, c, a + 1, c + 1);}
	for (const [R, fin] of [[L[0], false], [L[L.length - 1], true]] as const) {const k0 = pos.length / 3, g = R.slice(0, -1).reduce((s, p) => s.add(p), v3(0, 0, 0)).multiplyScalar(1 / (m - 1)); [g, ...R].forEach((p) => {pos.push(p.x, p.y, p.z); uv.push(p.x, p.z);}); for (let j = 1; j < m; j++) fin ? ix.push(k0, k0 + j, k0 + j + 1) : ix.push(k0, k0 + j + 1, k0 + j);}
	let vol = 0; const X = v3(0, 0, 0), Y = v3(0, 0, 0), Z = v3(0, 0, 0); for (let i = 0; i < ix.length; i += 3) {X.fromArray(pos, ix[i] * 3).sub(o); Y.fromArray(pos, ix[i + 1] * 3).sub(o); Z.fromArray(pos, ix[i + 2] * 3).sub(o); vol += X.dot(Y.cross(Z));} if (vol < 0) for (let i = 0; i < ix.length; i += 3) {const k = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = k;}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return {g, fin: W, f, cF: c2};
};
export const orienter = (y: THREE.Vector3, x: THREE.Vector3) => {const Y = y.clone().normalize(), X = x.clone().addScaledVector(Y, -x.dot(Y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, v3(0, 0, 0).crossVectors(X, Y)));};

export const corps = (F: Forme, P: PoseS, tabard = true) => {
	const H = F.buste, L = F.large / 2, D = F.prof / 2, ph = F.eb * 0.42;
	const jambe = (j: AJ, s: number) => membre(v3(s * F.large * 0.25, -0.02, 0), new THREE.Euler(rad(-j.av), 0, rad(s * j.ec), "ZXY"), new THREE.Euler(rad(-(j.av - j.g)), 0, rad(s * j.ec * 0.55), "ZXY"), F.jambe * 0.5, F.jambe * 0.5 - F.botte * 0.45, F.ej, 0.1);
	const jD = jambe(P.jD, -1), jG = jambe(P.jG, 1), sol = Math.min(jD.fin.y, jG.fin.y), hy = -sol + F.botte * 0.5 + (P.saut ?? 0);
	const bras = (b: AB, s: number) => membre(v3(s * (L + F.eb * 0.53), H - ph - 0.05, 0), new THREE.Euler(rad(-b.av), 0, rad(s * b.ec), "ZXY"), new THREE.Euler(rad(-(b.av + b.c)), 0, rad(s * (b.ec - (b.r ?? 0))), "ZXY"), F.bras * 0.46 - ph, F.bras * 0.42, F.eb, ph);
	// tabard : pan de tissu posé sur le buste, qui tombe sous la ceinture
	const pan = (s: number) => {
		const w = L * 0.78, y0 = H - 0.1, y1 = -F.jambe * 0.2 - 0.12, nx = 24, ny = 60, pos: number[] = [], uv: number[] = [], ix: number[] = [], n1 = nx + 1, ep = 0.05;
		// le tissu se pose sur la cuisse levée (mélange doux entre les deux jambes)
		const leve = (X: number, y: number) => {const b = Math.max(0, -y);
			const z = (a: number, c: number) => {const t = rad(Math.min(64, Math.max(0, s * (a + (P.penche ?? 0))))), k = Math.min(1, Math.max(0, 1 - Math.max(0, -c * X) / 0.4)); return (b * Math.tan(t) + (F.ej / 2) / Math.cos(t) - D + 0.05 + Math.abs(X) * Math.sin(rad(Math.abs(P.tourne ?? 0)))) * k * k * (3 - 2 * k);};
			return Math.max(0, z(P.jD.av, -1), z(P.jG.av, 1)) * Math.min(1, Math.max(0, (0.16 - y) / 0.1));
		};
		const pt = (x: number, y: number, d: number): V3 => {const X = x * w, z = D + 0.02, q = Math.max(0, -y) / -y1, vol = (P.vole ?? 0) * (s > 0 ? 0.55 : 0.5) * q * q + 0.1 * q, cu = leve(X * s, y); return [X * s, y, s * (z + d + Math.max(vol, cu) + 0.025 * q * Math.sin(x * 6))];};
		for (const d of [ep, 0]) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {pos.push(...pt((i / nx) * 2 - 1, y0 + (y1 - y0) * (j / ny), d)); uv.push(i / nx, 1 - j / ny);}
		const B = n1 * (ny + 1), q4 = (a: number, b: number, c: number, d: number) => ix.push(a, b, c, c, b, d);
		for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {const a = j * n1 + i, b = a + n1; q4(a, b, a + 1, b + 1); q4(a + B, a + 1 + B, b + B, b + 1 + B);}
		// tranches (sommets propres, pour une arête franche)
		const tranche = (L: number[]) => {const o = pos.length / 3; for (const k of L) for (const g of [k, k + B]) {pos.push(pos[g * 3], pos[g * 3 + 1], pos[g * 3 + 2]); uv.push(uv[g * 2], uv[g * 2 + 1]);} for (let k = 0; k < L.length - 1; k++) q4(o + k * 2, o + k * 2 + 1, o + k * 2 + 2, o + k * 2 + 3);};
		tranche(Array.from({length: n1}, (_, i) => ny * n1 + i)); tranche(Array.from({length: n1}, (_, i) => nx - i)); tranche(Array.from({length: ny + 1}, (_, j) => j * n1)); tranche(Array.from({length: ny + 1}, (_, j) => (ny - j) * n1 + nx));
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
		const nf = Math.max(9, Math.round(w * 22)); return {g, fr: Array.from({length: nf}, (_, i) => pt(((i + 0.5) / nf) * 2 - 1, y1 - 0.05, ep / 2)), r: (P.vole ?? 0) * -0.7 * s};
	};
	return {jD, jG, hy, H, D, bD: bras(P.bD, -1), bG: bras(P.bG, 1), pans: tabard ? [pan(1), pan(-1)] : []};
};
/** Naël du désert sur un corps réglable. `taille` = mètres par unité (0,315 = même tête que la troupe). */
export const NomadeS: React.FC<{F?: Forme; P: PoseS; pos: V3; lacet: number; taille?: number; visage?: Partial<Visage>; vent?: 1 | -1; /** écharpe animée : points de la courbe */ echarpe?: V3[]}> = ({F = FORME, P, pos, lacet, taille = 0.315, visage, vent = 1, echarpe}) => {
	const c = useMemo(() => corps(F, P), [F, P]), ech = useMemo(() => echarpe ? rubanGeo(echarpe, 0.52) : null, [echarpe]);
	// une pose par image : les géométries de l'image précédente sont libérées (et leur contour avec)
	useEffect(() => () => {[c.jD.g, c.jG.g, c.bD.g, c.bG.g, ...c.pans.map((p) => p.g)].forEach((g) => g?.dispose());}, [c]); useEffect(() => () => ech?.dispose(), [ech]);
	const v = {peau: "#e8ab7f", sourcil: "#7a4c28", oeil: "rond", taches: true, ...NAEL_3B, iris: "#12a89f", ...visage} as Visage, peau = etoffe("#e8ab7f", 0, 0.62), creme = etoffe(CREME, 0.35), brun = etoffe(BRUN, 0.2), cap = etoffe("#ff6a3c", 0.5), pan = memo("panS", () => {const m = (matRay() as THREE.MeshPhysicalMaterial).clone(); m.side = THREE.DoubleSide; m.shadowSide = THREE.DoubleSide; return m;});
	const bras = (b: typeof c.bD) => <><M g={b.g} m={creme} /><group position={b.fin} quaternion={orienter(b.f.clone().negate(), b.cF)}><M g={rond(F.eb * 1.12, F.eb * 0.5, F.eb * 1.12, 0.05, 3)} m={CUIR()} p={[0, F.eb * 0.22, 0]} /><M g={rond(F.main, F.main * 0.88, F.main, 0.08, 5)} m={peau} p={[0, -F.main * 0.42, 0]} /></group></>;
	const pied = (j: typeof c.jD, s: number, a: AJ) => {const h = j.fin.y - Math.min(c.jD.fin.y, c.jG.fin.y) + (P.saut ?? 0), leve = Math.min(1, Math.max(0, h) / 0.3); return <group position={j.fin} rotation={[rad(-(a.av - a.g) * 0.75 * leve), rad(s * 9), 0]}><group scale={F.botte} position={[0, -F.botte * 0.5, 0]}><Botte c="#5e3524" bord={etoffe("#d9b98a", 0.8)} semelle="#2e1a16" /></group></group>;};
	return (<group position={pos} rotation={[0, rad(lacet), 0]} scale={taille}><group position={[0, c.hy, 0]}>
		<M g={c.jD.g} m={brun} /><M g={c.jG.g} m={brun} />{pied(c.jD, -1, P.jD)}{pied(c.jG, 1, P.jG)}
		<group rotation={[rad(P.penche ?? 0), rad(P.tourne ?? 0), 0]}><M g={rond(F.large + 0.02, 0.42, F.prof + 0.02, 0.05, 3)} m={brun} p={[0, 0.02, 0]} /><M g={rond(F.large, c.H - 0.1, F.prof, 0.06, 4)} m={creme} p={[0, c.H / 2 + 0.05, 0]} /><M g={rond(F.large + 0.12, 0.2, F.prof + 0.2, 0.05, 3)} m={CUIR()} p={[0, 0.26, 0]} /><M g={rond(0.26, 0.22, 0.07, 0.035)} m={ACIER()} p={[0, 0.26, c.D + 0.12]} /><M g={rond(0.32, 0.33, 0.17, 0.05)} m={CUIR()} p={[F.large * 0.3, 0.18, c.D + 0.12]} />
			{c.pans.map((p, i) => <group key={i}><mesh geometry={p.g} material={pan} castShadow receiveShadow />{p.fr.map((q, k) => <mesh key={k} geometry={rond(0.045, 0.18, 0.045, 0.02, 2)} material={creme} position={q} rotation={[p.r, 0, 0.12 * Math.sin(k * 2.1)]} castShadow />)}</group>)}
			{bras(c.bD)}{bras(c.bG)}
			<group position={[0, c.H + 0.0, 0]} scale={[0.92, 0.92, 0.92]}><M g={COLROND()} m={cap} /><M g={ech ?? ruban("echS" + vent, [[0.35 * vent, 0, -0.6], [1.2 * vent, 0.1, -1.0], [2.2 * vent, 0.45, -0.9], [3.2 * vent, 0.3, -1.2], [4.3 * vent, 0.75, -1.0]], 0.52)} m={DS(cap)} p={[0, 0, 0]} /></group>
			<group position={[0, c.H, 0]}><Perso4 {...BASE} teteSeule peau={v.peau} habit={{type: "mesure", modele: "esNomade", c1: CREME, gant: CREME}} pos={[0, 0.6, 0]} lacet={0} a={{cou: P.cou}} extraTete={tete(v, <><CheveuxAnatole /><Lunettes /></>)} /></group>
		</group></group></group>);
};
