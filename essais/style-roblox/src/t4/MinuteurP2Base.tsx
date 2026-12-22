// « Le minuteur » partie 2 (v20) : horloge de la voix, acteurs, IK des mains, caméra, petits objets propres à la partie 2.
import React from "react";
import * as THREE from "three";
import {useFrame, useThree} from "@react-three/fiber";
import {Angles4, Perso4Props, Tenue4, repereMain4, squelette4} from "./Perso4";
import {Vif} from "./PersoVif4";
import {PersoVifDoux, propsVifDoux} from "./VifDoux";
import {Partie, VIF} from "./Anim4";
import {V3} from "./Decor4";
import {Bx, Cy, Sp, emi, memoG, memoM, std} from "./BriquesMinuteur";
import mots from "../../episodes/v20-minuteur-p2/mots.json";
import lignesVoix from "../../episodes/v20-minuteur-p2/lignes.json";
import bouches from "../../episodes/v20-minuteur-p2/bouche.json";

export const rad = THREE.MathUtils.degToRad;
export const cl = THREE.MathUtils.clamp;
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
export const lis = (k: number) => k * k * (3 - 2 * k);
export const mx = (a: number, b: number, s: number) => a + (b - a) * s;
export const L3 = (a: V3, b: V3, s: number): V3 => [mx(a[0], b[0], s), mx(a[1], b[1], s), mx(a[2], b[2], s)];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const V = (q: V3) => new THREE.Vector3(...q);
export const A3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];

// ---------------------------------------------------------------- horloge : la voix
export const LG = lignesVoix as unknown as {debut: number; fin: number; qui: string; texte: string}[];
export type Mot = {mot: string; debut: number; fin: number; ligne: number; fp?: boolean};
export const MT: Mot[] = (mots as {mots: Mot[]}).mots.map((m) => ({...m}));
LG.forEach((l, i) => {
	const mw = MT.filter((m) => m.ligne === i); let k = -1;
	for (const t of l.texte.split(/\s+/)) {
		if (/[\p{L}\p{N}]/u.test(t)) {k++; if (mw[k] && /[.?!…:,]["»”]*$/.test(t)) mw[k].fp = true;}
		else if (k >= 0 && /[.?!…:]/.test(t) && mw[k]) mw[k].fp = true;
	}
});
export const L = (i: number) => LG[i].debut;
export const M = (i: number, m: string, n = 0) => {const w = MT.filter((q) => q.ligne === i && q.mot === m)[n]; if (!w) throw new Error(`mot absent : ${i} ${m}`); return w.debut;};
const B = bouches as unknown as Record<string, string>;
/** Ouverture de la bouche (voix en 30 Hz). */
export const bouche = (qui: string, t: number) => Number(B[qui]?.[Math.round(t * 30)] ?? 0) / 9;

// ---------------------------------------------------------------- acteurs
export type Cote = "brasD" | "brasG";
export type AcT = Omit<Perso4Props, "nom"> & Vif & {nom: string; tenus?: Cote[]};
export const ac = (nom: string, tn: Tenue4, t: number, o: Partial<AcT> = {}): AcT => ({nom, t, ...tn, pos: [0, 0, 0], lacet: 0, expr: "neutre", regard: [0, 0], ...o} as AcT);
export const argsAc = ({vif, humeur, parties, tenus, ...p}: AcT): Perso4Props & Vif => {
	let pa: readonly Partie[] = parties ?? VIF.debout;
	if (tenus) pa = pa.filter((x) => !tenus.includes(x as Cote));
	return {ampl: 0.6, parties: pa, vif: vif ?? 1.35, humeur: humeur ?? "calme", ...p, parle: p.parle ?? 0} as Perso4Props & Vif;
};
export const Ac: React.FC<AcT> = (p) => <PersoVifDoux {...argsAc(p)} />;
export const squel = (a: AcT) => squelette4(propsVifDoux(argsAc(a)));
/** Centre de la tête (monde). */
export const teteDe = (a: AcT): V3 => A3(new THREE.Vector3().setFromMatrixPosition(squel(a).tete));
export const matMain = (a: AcT, cote: 1 | -1) => repereMain4(propsVifDoux(argsAc(a)), cote);
/** Paume : `cote` 1 = main gauche (brasG), -1 = droite (brasD). */
export const paume = (a: AcT, cote: 1 | -1) => new THREE.Vector3().setFromMatrixPosition(matMain(a, cote));
/** Cadran du minuteur (poignet gauche) : centre, normale, haut du texte (monde). */
export const cadran = (a: AcT) => {
	const m = matMain(a, 1);
	return {c: new THREE.Vector3(0, 0.45, 0.67).applyMatrix4(m), n: new THREE.Vector3(0, 0, 1).transformDirection(m), haut: new THREE.Vector3(0, 1, 0).transformDirection(m), x: new THREE.Vector3(1, 0, 0).transformDirection(m)};
};

// ---------------------------------------------------------------- IK continue de la paume (Gauss-Newton amorti, départ = pose du plan)
const resoudre = (f: AcT, cote: 1 | -1, T: THREE.Vector3, tol: number, maxIt: number): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", a0 = (f.a?.[cle] as number[]) ?? [60, 6, 40];
	const mk = (q: number[]): AcT => ({...f, a: {...f.a, [cle]: [q[0], q[1], q[2], a0[3] ?? 0, a0[4] ?? 0, a0[5] ?? 0]} as Angles4});
	let q = [a0[0], a0[1], cl(a0[2] ?? 0, 6, 150)], P = paume(mk(q), cote), e = T.clone().sub(P), lam = 1e-3;
	for (let it = 0; it < maxIt && e.length() > tol; it++) {
		const J = [0, 1, 2].map((k) => {const q2 = q.slice(); q2[k] += 1; return paume(mk(q2), cote).sub(P);});
		const Am = [0, 1, 2].map((r) => [0, 1, 2].map((c) => J[r].dot(J[c]) + (r === c ? lam : 0))), bv = J.map((j) => j.dot(e));
		const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
		const D = det(Am), dl = [0, 1, 2].map((c) => det(Am.map((row, r) => row.map((v, cc) => (cc === c ? bv[r] : v)))) / D);
		const qn = q.map((v, k) => v + cl(dl[k], -20, 20)); qn[0] = cl(qn[0], -150, 172); qn[1] = cl(qn[1], -125, 125); qn[2] = cl(qn[2], 6, 150);
		const Pn = paume(mk(qn), cote), en = T.clone().sub(Pn);
		if (en.length() < e.length()) {q = qn; P = Pn; e = en; lam = Math.max(lam / 3, 1e-6);} else lam *= 4;
	}
	return mk(q);
};
const cacheIK = new Map<string, number[]>();
/** La paume `cote` de `f0` vient sur `T` (continuation en 8 pas depuis la pose déclarée : aucune bascule). Le bras tendu n'a plus de couche vivante. */
export const tendre = (f0: AcT, cote: 1 | -1, T: THREE.Vector3): AcT => {
	const cle: Cote = cote < 0 ? "brasD" : "brasG", d0 = (f0.a?.[cle] as number[] | undefined) ?? [60, 6, 40];
	const q0: AcT = {...f0, tenus: [...(f0.tenus ?? []), cle], a: {...f0.a, [cle]: [d0[0], d0[1], d0[2] ?? 0, d0[3] ?? 0, d0[4] ?? 0, d0[5] ?? 0]} as Angles4};
	const k = `${f0.nom}|${cote}|${f0.t.toFixed(4)}|${T.x.toFixed(4)},${T.y.toFixed(4)},${T.z.toFixed(4)}|${JSON.stringify(f0.a)}|${JSON.stringify(f0.pos)}|${f0.lacet}`;
	const c = cacheIK.get(k);
	if (c) return {...q0, a: {...q0.a, [cle]: c} as Angles4};
	let q = q0; const P0 = paume(q, cote);
	for (let i = 1; i <= 8; i++) q = resoudre(q, cote, P0.clone().lerp(T, i / 8), i === 8 ? 0.004 : 0.02, 12);
	if (paume(q, cote).distanceTo(T) > 0.02) q = resoudre(q, cote, T, 0.004, 30);
	if (cacheIK.size > 400) cacheIK.clear();
	cacheIK.set(k, q.a![cle] as number[]);
	return q;
};

// ---------------------------------------------------------------- caméra (position, visée, champ, haut)
export type Vue = {de: V3; vers: V3; fov: number; up?: V3; penche?: number};
export const Camera: React.FC<{v: Vue}> = ({v}) => {
	const {camera} = useThree();
	const poser = () => {
		const c = camera as THREE.PerspectiveCamera;
		c.position.set(...v.de);
		if (v.up) c.up.set(...v.up); else c.up.set(Math.sin(rad(v.penche ?? 0)), Math.cos(rad(v.penche ?? 0)), 0);
		c.lookAt(V(v.vers)); c.fov = v.fov; c.near = 0.3; c.far = 3000; c.updateProjectionMatrix();
	};
	poser(); useFrame(poser);
	return null;
};
/** Travelling : de0→de1, vers0→vers1, fov0→fov1 à la progression `k`. */
export const mv = (k: number, de0: V3, de1: V3, v0: V3, v1: V3, f0: number, f1 = f0): Vue => ({de: L3(de0, de1, k), vers: L3(v0, v1, k), fov: mx(f0, f1, k)});
/** Gros plan : caméra à `d` du point, côté `az` (0 = +z), qui s'approche de `pas` ; `tourne` = orbite pendant le plan. */
export const gros = (c: V3, az: number, d: number, fov: number, k: number, o: {dy?: number; pas?: number; tourne?: number; vy?: number; penche?: number} = {}): Vue => {
	const a = rad(az + (o.tourne ?? 0) * k), dd = d - (o.pas ?? 0.7) * k, vers: V3 = [c[0], c[1] + (o.vy ?? 0), c[2]];
	return {de: [c[0] + Math.sin(a) * dd, c[1] + (o.dy ?? 0.2), c[2] + Math.cos(a) * dd], vers, fov, penche: o.penche};
};
/** Insert du minuteur : face au cadran, texte droit. `d` à l'échelle 1 (réduit avec la taille). */
export const insert = (a: AcT, k: number, o: {d?: number; fov?: number; biais?: number; pas?: number; dec?: number} = {}): Vue => {
	const {c, n, haut, x} = cadran(a), T = (a.taille ?? 1), d = ((o.d ?? 7.2) - (o.pas ?? 0.8) * k) * Math.max(0.8, T);
	const de = c.clone().addScaledVector(n, d).addScaledVector(x, (o.biais ?? 0.7)).addScaledVector(haut, -0.5);
	const vers = c.clone().addScaledVector(haut, o.dec ?? -0.1);
	return {de: A3(de), vers: A3(vers), fov: o.fov ?? 24, up: A3(haut)};
};

// ---------------------------------------------------------------- petits objets de la partie 2
/** Petit doigt tendu de la paume `de` jusqu'à la paume commune `a` (monde), crochet au bout (`s` = +1 / -1). */
export const Doigt: React.FC<{de: THREE.Vector3; a: THREE.Vector3; peau: string; s: number}> = ({de, a, peau, s}) => {
	const d = a.clone().sub(de), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	const mil = de.clone().addScaledVector(d, 0.5), m = std(peau, 0.6);
	return (<group>
		<mesh geometry={memoG("p2-doigt", () => new THREE.CylinderGeometry(0.1, 0.12, 1, 10))} material={m} position={mil} quaternion={q} scale={[1, len, 1]} castShadow />
		<mesh geometry={memoG("p2-crochet", () => new THREE.TorusGeometry(0.15, 0.085, 10, 20, Math.PI * 1.35))} material={m} position={[a.x, a.y, a.z + s * 0.02]} rotation={[0, 0, s > 0 ? -0.6 : Math.PI - 0.6]} castShadow />
	</group>);
};
/** Ongles roses : quatre plaquettes sur le dessus (+z) de la main (à passer en `objetG` / `objetD`). `n` = 0…4 ongles peints. */
export const Ongles: React.FC<{n?: number}> = ({n = 4}) => (<group>{[-0.3, -0.1, 0.1, 0.3].map((x, i) => <Bx key={x} p={[x, -0.02, 0.53]} s={[0.15, 0.24, 0.05]} r={0.03} m={i < n ? emi("#ff4f9e", 0.95) : std("#e8b498", 0.5)} />)}</group>);
/** Pinceau à vernis du point `de` (paume) au point `a` (ongle). */
export const Pinceau: React.FC<{de: THREE.Vector3; a: THREE.Vector3}> = ({de, a}) => {
	const d = a.clone().sub(de), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
	return (<group>
		<mesh geometry={memoG("p2-manche", () => new THREE.CylinderGeometry(0.075, 0.075, 1, 12))} material={std("#24242c", 0.3)} position={de.clone().addScaledVector(d, 0.4)} quaternion={q} scale={[1, len * 0.8, 1]} />
		<mesh geometry={memoG("p2-poils", () => new THREE.ConeGeometry(0.06, 1, 10))} material={emi("#ff4f9e", 1)} position={de.clone().addScaledVector(d, 0.9)} quaternion={q} scale={[1, len * 0.2, 1]} />
	</group>);
};
/** Vélo d'enfant : avant vers +z, roues au sol ; `a` = angle de rotation des roues (rad). */
export const Velo: React.FC<{p: V3; ry?: number; a?: number}> = ({p, ry = 0, a = 0}) => {
	const pneu = std("#22242a", 0.8), cadre = std("#e8485a", 0.35, 0.4), metal = std("#c8ccd4", 0.3, 0.8);
	const roue = (z: number) => (<group position={[0, 0.95, z]} rotation={[a, 0, 0]}>
		<mesh geometry={memoG("p2-pneu", () => new THREE.TorusGeometry(0.85, 0.11, 10, 32))} material={pneu} rotation={[0, Math.PI / 2, 0]} castShadow />
		{[0, 1, 2, 3].map((i) => <Cy key={i} p={[0, 0, 0]} r={0.025} h={1.65} m={metal} rot={[i * Math.PI / 4, 0, 0]} />)}
		<Cy p={[0, 0, 0]} r={0.12} h={0.3} m={metal} rot={[0, 0, Math.PI / 2]} />
	</group>);
	const barre = (y0: number, z0: number, y1: number, z1: number, i: number) => <Cy key={i} p={[0, (y0 + y1) / 2, (z0 + z1) / 2]} r={0.09} h={Math.hypot(y1 - y0, z1 - z0)} m={cadre} rot={[Math.atan2(z1 - z0, y1 - y0), 0, 0]} />;
	return (<group position={p} rotation={[0, ry, 0]}>
		{roue(-1.4)}{roue(1.5)}
		{[[0.95, -1.4, 2.0, -0.6], [2.0, -0.6, 1.0, 0.1], [1.0, 0.1, 0.95, -1.4], [2.0, -0.6, 2.25, 1.0], [1.0, 0.1, 2.25, 1.0], [0.95, 1.5, 2.9, 0.95]].map((b, i) => barre(b[0], b[1], b[2], b[3], i))}
		<Bx p={[0, 2.12, -0.65]} s={[0.55, 0.2, 0.9]} c="#2a2c34" r={0.1} />
		<Cy p={[0, 2.92, 0.95]} r={0.07} h={1.9} m={metal} rot={[0, 0, Math.PI / 2]} />{[-0.9, 0.9].map((x) => <Cy key={x} p={[x, 2.92, 0.95]} r={0.11} h={0.4} c="#2a2c34" rot={[0, 0, Math.PI / 2]} />)}
		<Bx p={[0, 2.75, 1.45]} s={[0.7, 0.5, 0.55]} c="#f2d06a" r={0.12} />
		{[-1, 1].map((k) => <group key={k} position={[k * 0.3, 1.0 + Math.sin(a * 0.6 + (k > 0 ? 0 : Math.PI)) * 0.3, 0.1 + Math.cos(a * 0.6 + (k > 0 ? 0 : Math.PI)) * 0.3]}><Bx p={[0, 0, 0]} s={[0.4, 0.12, 0.25]} c="#2a2c34" /></group>)}
	</group>);
};
/** Petite voiture décapotable (avant vers +z) : caisse ouverte, sièges, volant. Le conducteur s'assoit à (0, ~0.3, -0.2). */
export const Cabriolet: React.FC<{p: V3; a?: number}> = ({p, a = 0}) => {
	const c = "#4aa6d8";
	return (<group position={p}>
		<Bx p={[0, 0.85, 0]} s={[4.6, 0.5, 8]} c={c} r={0.22} rug={0.3} />
		{[-2.1, 2.1].map((x) => <Bx key={x} p={[x, 1.65, -0.2]} s={[0.45, 1.35, 6]} c={c} r={0.2} rug={0.3} />)}
		<Bx p={[0, 1.75, 2.95]} s={[4.6, 1.5, 2.0]} c={c} r={0.45} rug={0.3} /><Bx p={[0, 1.6, -3.3]} s={[4.6, 1.4, 1.5]} c={c} r={0.45} rug={0.3} />
		<Bx p={[0, 2.6, 1.9]} s={[4.1, 0.14, 0.18]} c="#e8eaee" />{[-2.0, 2.0].map((x) => <Bx key={x} p={[x, 2.2, 1.95]} s={[0.14, 0.9, 0.18]} c="#e8eaee" />)}
		<Bx p={[0, 2.0, -1.7]} s={[3.6, 1.9, 0.4]} c="#c86a4a" r={0.18} />
		<mesh geometry={memoG("p2-volant", () => new THREE.TorusGeometry(0.6, 0.09, 10, 32))} material={std("#22242a", 0.6)} position={[0, 2.55, 1.35]} rotation={[-0.5, 0, Math.sin(a * 0.35) * 0.12]} />
		{[-2.35, 2.35].flatMap((x) => [-2.6, 2.6].map((z) => <group key={`${x}${z}`} position={[x, 0.8, z]} rotation={[a, 0, 0]}><Cy p={[0, 0, 0]} r={0.8} h={0.55} c="#1c1c20" rot={[0, 0, Math.PI / 2]} n={24} /><Cy p={[0, 0, 0]} r={0.42} h={0.6} c="#c8ccd2" rot={[0, 0, Math.PI / 2]} n={12} /><Bx p={[0, 0, 0]} s={[0.62, 0.62, 0.1]} c="#8a9098" /></group>))}
		{[-1.5, 1.5].map((x) => <Sp key={x} p={[x, 1.75, 3.98]} r={0.28} m={emi("#fff4d8", 1.2)} />)}
	</group>);
};
/** Couloir d'hôpital (origine au sol, on regarde vers -z). */
export const CouloirHopital: React.FC = () => (<group>
	<Bx p={[0, -0.25, -6]} s={[10, 0.5, 30]} c="#b8c2cc" ombre={false} />
	{Array.from({length: 9}, (_, i) => <Bx key={i} p={[0, 0.02, 7 - i * 3]} s={[10, 0.02, 0.07]} c="#9aa4b0" ombre={false} />)}
	{[-5, 5].map((x) => <group key={x}>
		<Bx p={[x, 5.5, -6]} s={[0.4, 11, 30]} c="#c9dcde" ombre={false} /><Bx p={[x * 0.95, 2.6, -6]} s={[0.2, 0.3, 30]} c="#7aa8b0" ombre={false} />
		{[-13, -6, 1].map((z, i) => <group key={z} position={[x * 0.955, 3.4, z + (x > 0 ? 2 : 0)]}><Bx p={[0, 0, 0]} s={[0.14, 6.8, 3.2]} c="#8fb6c4" /><Bx p={[x > 0 ? -0.1 : 0.1, 1.6, 0]} s={[0.04, 1.6, 1.4]} m={emi(i % 2 ? "#ffe2a8" : "#8ab0e8", 0.8)} ombre={false} /></group>)}
	</group>)}
	<Bx p={[0, 5.5, -21]} s={[10, 11, 0.4]} c="#b4c8d0" ombre={false} /><Bx p={[0, 6, -20.7]} s={[3.6, 3.6, 0.1]} m={emi("#2a3a7a", 1)} ombre={false} />
	{[-16, -9, -2].map((z) => <Bx key={z} p={[0, 10.6, z]} s={[2.4, 0.2, 1]} m={emi("#f4f8ff", 1.1)} ombre={false} />)}
	<Bx p={[3.9, 1.0, -9]} s={[1.3, 0.3, 4]} c="#5a8a9a" />{[-10.6, -7.4].map((z) => <Cy key={z} p={[3.9, 0.45, z]} r={0.12} h={0.9} c="#8a929c" />)}
</group>);
/** Manche qui glisse sur le minuteur (repère de la main) : `k` 0 = remontée, 1 = couvre le cadran. */
export const Manchette: React.FC<{k: number; c?: string}> = ({k, c = "#12402c"}) => (<group position={[0, mx(1.32, 0.56, k), 0]}>
	<Bx p={[0, 0, 0]} s={[1.14, 0.68, 1.42]} c={c} r={0.1} rug={0.9} />
	<Bx p={[0, -0.34, 0]} s={[1.16, 0.12, 1.44]} c="#0c2e20" r={0.05} />
</group>);
/** Grains de lumière qui flottent (lucioles, pétales) autour de `c`. */
export const Flottants: React.FC<{t: number; c: V3; n?: number; r?: V3; couleur?: string; k?: number; chute?: number; s?: number}> = ({t, c, n = 24, r = [5, 3, 4], couleur = "#ffe890", k = 1.8, chute = 0, s = 0.05}) => (<group position={c}>
	{Array.from({length: n}, (_, i) => {const h = (q: number) => {const x = Math.sin(i * 91.7 + q * 37.3) * 43758.5453; return x - Math.floor(x);}; const y = chute ? r[1] - ((h(2) * 2 * r[1] + t * chute * (0.6 + h(4))) % (2 * r[1])) : (h(2) - 0.5) * 2 * r[1] + Math.sin(t * 0.9 + i) * 0.3;
		return <mesh key={i} geometry={memoG("p2-grain", () => new THREE.SphereGeometry(1, 8, 6))} material={emi(couleur, k)} position={[(h(1) - 0.5) * 2 * r[0] + Math.sin(t * 0.7 + i * 2) * 0.35, y, (h(3) - 0.5) * 2 * r[2]]} scale={s * (0.6 + h(5) * 0.8)} />;})}
</group>);
export const blanc = () => memoM("p2-blanc", () => new THREE.MeshBasicMaterial({color: "#ffffff"}));

// ---------------------------------------------------------------- viser le cadran (corrections B)
const cacheV = new Map<string, number[]>();
/** Cherche le bras gauche qui amène le cadran en `C`, face tournée vers `N` (descente par coordonnées, 3 départs, résultat en cache ;
 *  la pose est calculée à t = 0 sans couche vivante : aucun saut d'une image à l'autre). */
export const viser = (a: AcT, C: THREE.Vector3, N: THREE.Vector3, cle: string): AcT => {
	const base: AcT = {...a, t: 0, tenus: [...(a.tenus ?? []), "brasG"]};
	const mk = (q: number[]): AcT => ({...base, a: {...a.a, brasG: q as never} as Angles4});
	let best = cacheV.get(cle);
	if (!best) {
		const n = N.clone().normalize();
		const cout = (q: number[]) => {const c = cadran(mk(q)); return c.c.distanceTo(C) + 2.2 * (1 - c.n.dot(n));};
		const lim = [[-60, 170], [-70, 120], [0, 140], [-180, 180], [-50, 50], [-40, 40]];
		let s0 = 1e9;
		for (const depart of [[40, 10, 60, 0, 0, 0], [90, -20, 40, 90, 0, 0], [60, 30, 90, -90, 0, 0]]) {
			let q = depart.slice(), s = cout(q);
			for (let pas = 24; pas > 1; pas *= 0.62) for (let it = 0; it < 4; it++) for (let k = 0; k < 6; k++) for (const sg of [1, -1]) {
				const q2 = q.slice(); q2[k] = cl(q2[k] + sg * pas, lim[k][0], lim[k][1]); const s2 = cout(q2); if (s2 < s) {q = q2; s = s2;}
			}
			if (s < s0) {s0 = s; best = q;}
		}
		cacheV.set(cle, best!);
	}
	return {...a, tenus: base.tenus, a: {...a.a, brasG: best as never} as Angles4};
};
/** Rotation de l'écran (°) pour que les chiffres soient droits vus par une caméra placée en `de` regardant `vers`. */
export const droit = (a: AcT, de: THREE.Vector3, vers: THREE.Vector3) => {
	const f = vers.clone().sub(de).normalize(), droite = f.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), {x, haut} = cadran(a);
	return (Math.atan2(droite.dot(haut), droite.dot(x)) * 180) / Math.PI;
};
/** Déplace l'acteur pour que le centre de sa tête soit en `H`. */
export const posee = (a: AcT, H: THREE.Vector3): AcT => {const h = teteDe(a), p = a.pos as V3; return {...a, pos: [p[0] + H.x - h[0], p[1] + H.y - h[1], p[2] + H.z - h[2]]};};
