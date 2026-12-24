// Essai « lumière douce » (22/12/2026) : cinq personnages neufs de « Le dos » sur le corps Perso4 habituel (copie EssaiDouxPerso4).
//   Dresseur, Brute (hommes hostiles) ; Fille (chevalier de feu) ; Garcon (golem) ; Dame. Une main se détache toujours de la manche.
import React from "react";
import * as THREE from "three";
import {Angles4, Perso4} from "./EssaiDouxPerso4";
import {LAITON, rond} from "./EssaiDouxRue";
import {aReflet} from "./EssaiDouxRendu";
import {PoseMain, Meche, cone, geoCheveux, mailler, smax, smin} from "./EssaiDouxSdf";
import {Cheville, ME, BASE, Bassin, Botte, Bouton, COLROND, Chaine, Costume, DS, GALON, M, Main, Pied, SPH, Visage, dirs, etoffe, extr, lis, nappe, surfaceCape, tete, verni} from "./EssaiDouxTroupe";
import {MODELES_TENUE} from "./Tenues4";
import {G, alea} from "./Tex4";
import {BOUCHES, Bouche} from "./EssaiDouxBouches";
import {HOSTILES, Yeux} from "./EssaiDouxYeux";

type P3 = [number, number, number];
/** Tenue unie : à peine quelques creux plus sombres, aucun trait clair (le relief vient du tissu et des pièces cousues). */
const uni = (nom: string, haut: string, bas: string, bras = haut) => {
	const f = (c: string, gr: number) => (g: G, L = 256) => {const q = alea(gr); g.fillStyle = c; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 7; i++) {const x = q() * L, y = q() * 512, l = 60 + q() * 90; g.strokeStyle = "rgba(20,8,20,0.025)"; g.lineWidth = 12 + q() * 12; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y + l / 2, x + 8, y + l); g.stroke();}};
	MODELES_TENUE[nom] = {torse: (g) => f(haut, 1)(g, 512), cote: (g) => f(haut, 2)(g), manche: (g) => f(bras, 3)(g), jambe: (g) => f(bas, 4)(g)};
};
const G_ = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => {let g = G_.get(k); if (!g) {g = f(); G_.set(k, g);} return g;};
export const cheveux = (reflet: string, rug = 0.5) => new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: rug, sheen: 0.4, sheenRoughness: 0.4, sheenColor: new THREE.Color(reflet)});
const ARGENT = aReflet(new THREE.MeshStandardMaterial({color: "#b9c0cc", metalness: 0.9, roughness: 0.32}), 1.1);
export type PersoProps = {pos: P3; lacet?: number; a: Angles4; yeux?: Yeux; visage?: Partial<Visage>; /** extrait animé : rotation de chaque chaussure autour de la cheville (rad) */ chevD?: P3; chevG?: P3; /** vraie main gauche ouverte (plis, tour et flexion du poignet en degrés) ; absent = main cubique */ paumeG?: {pose: PoseMain; tourne?: number; poignet?: P3}};

/** (23/12/2026) Corps de remplacement (proportions plus humaines, `SilhouetteTroupe.tsx`) ; absent = corps habituel, rien ne change. */
export type CorpsProps = PersoProps & {v: Visage; coiffe: React.ReactNode; modele: string; manche: string; main: string; poignet?: THREE.Material; lisere?: THREE.Material; corpsK: number; taille: number; kx?: number; kz?: number; buste: React.ReactNode; bassin?: React.ReactNode; pied: React.ReactNode; bas: string; tientD?: React.ReactNode; jaugeMain?: number};
export const CorpsAlt = React.createContext<React.FC<CorpsProps> | null>(null);
/** Corps commun : `kx`/`kz` = carrure (tout le personnage), `corpsK` = corps par rapport à la tête (0,8 enfant … 1,1 adulte massif). */
export const Corps: React.FC<PersoProps & {v: Visage; coiffe: React.ReactNode; modele: string; manche: string; main: string; poignet?: THREE.Material; lisere?: THREE.Material; corpsK: number; taille: number; kx?: number; kz?: number; buste: React.ReactNode; bassin?: React.ReactNode; pied: React.ReactNode; bas: string; tientD?: React.ReactNode; jaugeMain?: number}> = (p) => {
	const Alt = React.useContext(CorpsAlt); if (Alt) return <Alt {...p} />;
	const mm = etoffe(p.main, 0.1, 0.62), v = {...p.v, ...(p.yeux ? {yeux: p.yeux} : {}), ...p.visage};
	return (<group position={p.pos} rotation={[0, THREE.MathUtils.degToRad(p.lacet ?? 0), 0]} scale={[p.kx ?? 1, 1, p.kz ?? 1]}>
		<Perso4 {...BASE} peau={v.peau} habit={{type: "mesure", modele: p.modele, c1: p.manche, gant: p.manche}} pos={[0, 0, 0]} lacet={0} taille={p.taille} corpsK={p.corpsK} manche={0.5} a={p.a}
			extraTete={tete(v, p.coiffe)} extraBuste={<>{p.buste}</>} extraBassin={<><Bassin c={p.bas} />{p.bassin}</>} jambeK={0.3} extraPiedD={<Cheville.Provider value={p.chevD ?? null}>{p.pied}</Cheville.Provider>} extraPiedG={<Cheville.Provider value={p.chevG ?? null}>{p.pied}</Cheville.Provider>}
			objetD={<Main droite m={mm} manchette={p.poignet} lisere={p.lisere}>{p.tientD}</Main>} objetG={<Main m={mm} manchette={p.poignet} lisere={p.lisere} doigts={!!p.paumeG} pose={p.paumeG?.pose} tourne={p.paumeG?.tourne} poignet={p.paumeG?.poignet} />} />
	</group>);
};
/** Point de la surface de la tête carrée dans la direction (azimut, site), à `k` fois la surface. */
const surf = (az: number, el: number, k: number): P3 => {const d = dirs(az, el), q = 0.6 / Math.pow(d.reduce((s, c) => s + Math.pow(Math.abs(c), 5), 0), 0.2); return [d[0] * q * k, d[1] * q * k, d[2] * q * k];};
const sousVisage = {oeil: "rond" as const, sansNez: true};

// ---------------------------------------------------------------- a) le Dresseur : maigre, long manteau prune, cheveux longs plaqués en arrière
/** Sillons d'un peigne : gros brins irréguliers + fins, le long de la direction où `a` (rad) est constant. */
export const sillons = (a: number, n: number, e = 0.02) => e * Math.cos(a * n + 0.7 * Math.sin(a * n * 0.37)) + e * 0.22 * Math.cos(a * n * 4.3);
const lisses = (): Meche[] => {
	const L: Meche[] = [];
	// longueurs, épaisseurs et courbures toutes différentes : une nuque coiffée, pas un peigne
	([[-0.6, -0.98, 0.13], [-0.46, -1.2, 0.15], [-0.3, -1.06, 0.13], [-0.14, -1.3, 0.16], [0.04, -1.14, 0.13], [0.2, -1.34, 0.15], [0.36, -1.1, 0.14], [0.5, -1.22, 0.14], [0.62, -0.94, 0.12]] as const).forEach(([x, y, r], i) => L.push({a: [x * 0.9, 0.56, -0.5], b: [x * 1.12, -0.3, -0.9 - 0.03 * (i % 3)], c: [x * 0.86 + 0.05 * Math.sin(i * 2.3), y, -0.74], r, ra: 0.03, lisse: true}));
	for (const s of [-1, 1]) for (const [k, z] of [-0.38, -0.54].entries()) L.push({a: [s * 0.62, 0.3, z], b: [s * (0.8 + 0.02 * k), -0.4, z - 0.02], c: [s * 0.62, -0.92 - 0.14 * k, z - 0.12], r: 0.13, ra: 0.08, lisse: true});
	L.push({a: [0.34, 0.62, 0.5], b: [0.68, 0.5, 0.82], c: [0.565, -0.02, 0.615], r: 0.042, ra: 0.03, lisse: true});
	return L;
};
const MAT_NOIR = cheveux("#6a659c", 0.56);
uni("edDresseur", "#221d42", "#17152a");
/** Demi-sourire en coin, bouche fermée. */
const RUSE: Bouche = {w: 112, coin: 12, haut: 26, bas: 26, fh: 0.45, fb: 0.45, biais: 34, trait: 1.1};
const PRUNE = "#221d42", CARMIN = "#a3263a";
const Canne: React.FC = () => <group rotation={[0, 0, 0]}><mesh material={verni("#17141c", 0.25, 1)} position={[0, 0.05, -1.5]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.075, 0.055, 3.1, 18]} /></mesh><mesh material={ARGENT} position={[0, 0.05, -2.98]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.2, 18]} /></mesh><mesh material={ARGENT} position={[0, 0.05, 0.6]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.1, 0.085, 0.3, 18]} /></mesh><M g={SPH} m={ARGENT} p={[0, 0.05, 0.82]} s={0.17} /></group>;
/** Pan de manteau ouvert devant (repère du bassin), doublure visible, bord galonné. */
const pans = (cle: string, An: [number, number, number, number][], N: number, ouv: [number, number], bord: THREE.Material, dehors: THREE.Material, dedans: THREE.Material) => {
	const S = surfaceCape(An, N, 1.1, 9), o = (v: number) => ouv[0] + (ouv[1] - ouv[0]) * v, S2 = ((th: number, v: number, d = 0) => {const u = (th - Math.PI) / (Math.PI * 2); return S(o(v) + u * (Math.PI * 2 - 2 * o(v)), v, d);}) as typeof S;
	return (<>{([["e", 0, dehors], ["i", -0.05, dedans]] as const).map(([k, d, m]) => <ME key={k} k={cle + k} g={geo(cle + k, () => nappe(S2, 0, 1, 300, 60, d))} m={DS(m)} />)}
		{[0, 1].map((k) => <ME key={k} k={cle + "b" + k} g={geo(cle + "b" + k, () => {const pts = Array.from({length: 24}, (_, i) => S2(Math.PI + k * Math.PI * 2, i / 23, -0.025)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 60, 0.03, 8);})} m={bord} />)}
		<ME k={cle + "bas"} g={geo(cle + "bas", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 200}, (_, i) => new THREE.Vector3(...S2(Math.PI + (i / 199) * Math.PI * 2, 1, -0.025)))), 500, 0.03, 8))} m={bord} /></>);
};
export const Dresseur: React.FC<PersoProps & {canne?: boolean}> = (p) => (<Corps {...p} corpsK={1.02} taille={0.375} kx={0.86} kz={0.9} modele="edDresseur" manche={PRUNE} main={CARMIN} poignet={etoffe("#37306a", 0.4)} lisere={ARGENT} bas="#17152a"
	v={{...sousVisage, peau: "#e9cdbd", iris: "#7fa9c9", sourcil: "#1d1722", encreSourcil: "#1d1722", bouche: RUSE, joues: 0.12, yeux: HOSTILES.deux, trait: [-160, 40, 27, 8], regard: [0, 0.05]}}
	coiffe={<M g={geoCheveux("dresseur", lisses, {front: (x) => 0.53 - 0.17 * Math.exp(-((x / 0.17) ** 2)) - 0.2 * Math.max(0, Math.abs(x) - 0.45), cote: -0.02, nuque: -0.55, ep: 0.1, bord: 0.07, racine: 0.085, peigne: (x, y) => sillons(Math.atan2(x, Math.max(0.4, y + 0.1)), 15, 0.017) * 0.95, bas: "#0b0912", haut: "#37335a", pas: 0.02, k: 0.022, strie: 0.005, brins: 9, ymin: -1.5})} m={MAT_NOIR} />}
	buste={<><Costume c={PRUNE} chemise="#04050d" revers="#04050d" />
		{/* col haut relevé, doublé de carmin */}
		<group>{pans("colD", [[1.86, 0.88, 0.56, 0], [2.05, 0.94, 0.62, 0], [2.42, 1.05, 0.76, 0]], 1, [0.95, 1.05], ARGENT, etoffe(PRUNE, 0.2), etoffe(CARMIN, 0.4))}</group>
		{[-1, 1].map((s) => <M key={s} g={rond(0.62, 0.12, 1.16, 0.05)} m={etoffe("#37306a", 0.4)} p={[s * 0.7, 2.03, 0]} />)}
		<M g={rond(2.12, 0.22, 1.3, 0.08)} m={verni("#12122a", 0.4, 0.6)} p={[0, 0.06, 0]} /><M g={rond(0.36, 0.26, 0.08, 0.04)} m={ARGENT} p={[0, 0.06, 0.67]} /></>}
	bassin={pans("jupD", [[2.1, 1.05, 0.62, 0], [1.75, 1.08, 0.66, 0.01], [1.0, 1.18, 0.8, 0.05], [0.42, 1.3, 0.95, 0.09]], 9, [0.22, 0.5], ARGENT, etoffe(PRUNE, 0.2), etoffe(CARMIN, 0.4))}
	pied={<Pied c="#17141c" pantalon="#17152a" />} tientD={p.canne === false ? undefined : <Canne />} />);

// ---------------------------------------------------------------- b) la Brute : massif, crâne rasé, grande barbe, gilet vert et fourrure
/** `h` = demi-hauteur de l'ouverture (unité de tête) : la barbe s'écarte avec la bouche peinte derrière. */
const barbe = (h: number) => {
	const L: Meche[] = [], T: Meche[] = []; for (let i = 0; i < 11; i++) {const x = -0.6 + i * 0.12, b = 1 - Math.abs(x) * 0.9; L.push({a: [x * 0.95, -0.36, 0.56], b: [x * 0.98, -0.62, 0.68 + 0.05 * (i % 2)], c: [x * 0.62, -0.86 - 0.34 * b, 0.68 + 0.04 * (i % 2)], r: 0.125});}
	for (const s of [-1, 1]) for (let k = 1; k < 4; k++) L.push({a: [s * 0.62, 0.12 - k * 0.14, 0.18 + k * 0.1], b: [s * 0.66, -0.2 - k * 0.12, 0.26 + k * 0.1], c: [s * 0.58, -0.62 - k * 0.09, 0.4 + k * 0.08], r: 0.11});
	// moustache : deux gerbes de trois mèches qui partent sous le nez et passent par-dessus la bouche
	for (const s of [-1, 1]) for (const [k, [y, xb, yc, r]] of ([[-0.13, 0.3, -0.4, 0.075], [-0.18, 0.27, -0.47, 0.08], [-0.22, 0.16, -0.36, 0.06]] as const).entries()) T.push({a: [s * 0.03, y, 0.65 + 0.02 * k], b: [s * xb, y - 0.03, 0.8], c: [s * (k === 2 ? 0.3 : 0.52), yc, 0.72], r});
	const cb = new THREE.Color("#3a1a0e"), ch = new THREE.Color("#a8522a"), un = (x: number, y: number, z: number, A: Meche[], d0: number) => {let d = d0; for (const m of A) d = smin(d, smin(cone(x, y, z, m.a, m.b, m.r, m.r * 0.9), cone(x, y, z, m.b, m.c, m.r * 0.9, 0.012), 0.05) + 0.005 * Math.cos(x * 70 + y * 9), 0.03); return d;};
	return mailler((x, y, z) => {const d = un(x, y, z, L, 9), b = (Math.hypot(x / 0.2, (y + 0.3 + h) / h, (z - 0.8) / 0.32) - 1) * h; return un(x, y, z, T, smax(d, -b, 0.03));}, [-0.9, -1.4, 0], [0.9, 0.35, 1.05], 0.018, (x, y, z) => cb.clone().lerp(ch, Math.max(0, Math.min(1, (z - 0.45) * 2.2))).multiplyScalar(0.92 + 0.08 * Math.sin(x * 60 + y * 12)));
};
/** Bouche de la Brute : le même dessin que les autres, plus large que l'ouverture (on ne voit jamais la peau), dents sous la moustache. */
const bouchePoilue = (b: Bouche): [Bouche, number] => {const h = Math.round(Math.max(0.045, Math.min(0.13, (b.bas - b.haut) / 2 / 860)) / 0.02) * 0.02; return [{...b, w: 215, coin: 0, haut: 0, bas: h * 2 * 860 + 34, fh: 0.8, fb: 1, dh: 36, biais: 0, dy: 5}, h];};
const fourrure = () => mailler((x, y, z) => {const a = Math.atan2(x, z), R = Math.pow(Math.pow(Math.abs(x) / 0.98, 3) + Math.pow(Math.abs(z) / 0.64, 3), 1 / 3), t = Math.atan2(y, (R - 1) * 0.8), d = Math.hypot((R - 1) * 0.8, y) - 0.19 - 0.035 * Math.cos(a * 17 + t * 2.4) * Math.cos(t * 3 + a * 4) - 0.018 * Math.cos(a * 43 + t * 3), o = 0.42 - Math.abs(x) + 0.12 * Math.cos(y * 9); return z > 0 ? -smin(-d, -o, 0.12) : d;}, [-1.4, -0.4, -1.1], [1.4, 0.4, 1.1], 0.028);
uni("edBrute", "#cdb78e", "#57565e", "#bd8260");
const VERTC = "#3f7347", CUIR = "#4b2f20";
export const Brute: React.FC<PersoProps> = (p) => {const [bB, hB] = bouchePoilue(typeof p.visage?.bouche === "object" ? p.visage.bouche : BOUCHES.colere.entr); return (<Corps {...p} visage={{...p.visage, bouche: bB}} corpsK={1.12} taille={0.36} kx={1.1} kz={1.08} modele="edBrute" manche="#bd8260" main="#33262a" poignet={verni(CUIR, 0.5, 0.35)} lisere={LAITON} bas="#57565e"
	v={{...sousVisage, peau: "#bd8260", iris: "#c4502a", sourcil: "#4a2212", encreSourcil: "#4a2212", bouche: bB, joues: 0.3, cicatrice: true, yeux: HOSTILES.brute, trait: [-150, 52, 46, 2], regard: [0, 0]}}
	coiffe={<M g={geo("barbe" + hB, () => barbe(hB))} m={MAT_ROUX} />}
	buste={<>
		{[1, -1].map((s) => <group key={s} scale={[s, 1, 1]}><M g={geo("gv", () => extr([[0.3, 1.0], [0.36, 2.0], [0.98, 2.0], [1.0, 1.2], [1.02, -0.1], [0.34, -0.1]], 0.07, "gv"))} m={etoffe(VERTC, 0.4)} p={[0, 0, 0.53]} /><M g={rond(0.1, 2.05, 1.16, 0.045)} m={etoffe(VERTC, 0.4)} p={[1.003, 0.95, 0]} />{[1.35, 0.8].map((y) => <Bouton key={y} p={[0.48, y, 0.65]} r={0.09} />)}</group>)}
		<M g={rond(2.06, 2.1, 0.12, 0.05)} m={etoffe("#335e3a", 0.4)} p={[0, 0.95, -0.56]} />
		<M g={geo("fourrure", fourrure)} m={etoffe("#3b2a26", 0.9, 0.95)} p={[0, 2.02, 0]} />
		<M g={rond(2.12, 0.42, 1.28, 0.1)} m={verni(CUIR, 0.5, 0.35)} p={[0, 0.12, 0]} /><M g={rond(0.66, 0.5, 0.1, 0.05)} m={LAITON} p={[0, 0.12, 0.65]} /><M g={rond(0.36, 0.22, 0.12, 0.04)} m={verni(CUIR, 0.5, 0.35)} p={[0, 0.12, 0.665]} />
		<group scale={[1, 1, 1]} position={[0, 0, 0]}>{[0, 1].map((k) => <Chaine key={k} a={[-0.48, 1.3 - k * 0.55, 0.7]} b={[0.48, 1.3 - k * 0.55, 0.7]} n={19} />)}</group></>}
	pied={<Botte c="#3a2a24" bord={etoffe("#3b2a26", 0.9, 0.95)} />} />);};
const MAT_ROUX = cheveux("#ffb27a", 0.62);

// ---------------------------------------------------------------- c) la fille au chevalier de feu : grandes tresses, robe-salopette vermillon
export const raie = (): Meche[] => {
	const L: Meche[] = []; for (const s of [-1, 1]) L.push({a: [s * 0.07, 0.6, 0.66], b: [s * 0.56, 0.6, 0.8], c: [s * 0.625, 0.0, 0.6], r: 0.08, ra: 0.05, lisse: true}, {a: [s * 0.58, 0.28, 0.68], b: [s * 0.7, 0.0, 0.7], c: [s * 0.59, -0.27, 0.615], r: 0.036, ra: 0.02, lisse: true});
	return L;
};
/** Vraie tresse à trois brins (repère de la tête, côté s = 1) : chaque brin serpente d'un bord à l'autre et passe tour à tour dessus puis dessous.
 *  Elle descend sur la poitrine, loin du bras, et s'affine vers le bas. `k` = numéro du brin. */
const AXE_TRESSE = new THREE.CatmullRomCurve3([[0.6, -0.04, 0.06], [0.76, -0.24, 0.36], [0.68, -0.6, 0.7], [0.56, -1.0, 0.78], [0.5, -1.36, 0.76]].map((q) => new THREE.Vector3(...q)));
const brinTresse = (k: number) => {
	const N = 220, Q = 28, TOURS = 2.5, pos: number[] = [], col: number[] = [], idx: number[] = [], cb = new THREE.Color("#28120d"), ch = new THREE.Color("#6c3423");
	const pt = (t: number) => {const c = AXE_TRESSE.getPoint(t), T = AXE_TRESSE.getTangent(t), av = new THREE.Vector3(0.18, 0.1, 1).normalize(), lat = new THREE.Vector3().crossVectors(T, av).normalize(), dev = new THREE.Vector3().crossVectors(lat, T).normalize(), th = (t * TOURS + k / 3) * Math.PI * 2, e = 1 - 0.42 * t; return c.addScaledVector(lat, 0.098 * e * Math.sin(th)).addScaledVector(dev, 0.05 * e * Math.sin(2 * th));};
	for (let i = 0; i <= N; i++) {
		const t = i / N, p = pt(t), d = pt(Math.min(1, t + 0.004)).sub(pt(Math.max(0, t - 0.004))).normalize(), av = new THREE.Vector3(0.18, 0.1, 1).normalize(), u = new THREE.Vector3().crossVectors(d, av).normalize(), v = new THREE.Vector3().crossVectors(u, d).normalize(), e = (1 - 0.42 * t) * Math.min(1, 0.55 + t * 9);
		for (let j = 0; j < Q; j++) {const a = (j / Q) * Math.PI * 2, st = 1 + 0.045 * Math.cos(a * 7), x = p.clone().addScaledVector(u, Math.cos(a) * 0.092 * e * st).addScaledVector(v, Math.sin(a) * 0.062 * e * st); pos.push(x.x, x.y, x.z); const c = cb.clone().lerp(ch, Math.max(0, Math.min(1, 0.45 + 0.55 * Math.sin(a) * (0.6 + 0.4 * Math.abs(Math.sin(a)))))).multiplyScalar(0.93 + 0.07 * Math.cos(a * 7)); col.push(c.r, c.g, c.b);}
	}
	for (let i = 0; i < N; i++) for (let j = 0; j < Q; j++) {const a = i * Q + j, b = i * Q + ((j + 1) % Q); idx.push(a, a + Q, b, b, a + Q, b + Q);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
/** Pinceau de cheveux sous l'élastique : quatre mèches souples. */
const pinceau = () => {const cb = new THREE.Color("#2b130e"), ch = new THREE.Color("#7d4229"), L: [P3, P3, P3][] = [[[0.5, -1.36, 0.76], [0.4, -1.52, 0.8], [0.43, -1.7, 0.76]], [[0.5, -1.36, 0.76], [0.47, -1.56, 0.84], [0.5, -1.78, 0.78]], [[0.5, -1.36, 0.76], [0.55, -1.54, 0.82], [0.57, -1.73, 0.77]], [[0.5, -1.36, 0.76], [0.5, -1.55, 0.72], [0.53, -1.74, 0.72]]];
	return mailler((x, y, z) => {let d = 9; for (const [a, b, c] of L) d = smin(d, smin(cone(x, y, z, a, b, 0.035, 0.058), cone(x, y, z, b, c, 0.058, 0.01), 0.03) + 0.004 * Math.cos((x + z * 0.4) * 110), 0.02); return d;}, [0.3, -1.85, 0.6], [0.7, -1.28, 0.95], 0.013, (x, y) => cb.clone().lerp(ch, 0.75).multiplyScalar(0.9 + 0.1 * Math.cos(x * 110 + y * 8)));};
const MAT_CHOCO = cheveux("#ff9a6a", 0.5);
uni("edFille", "#f6ead2", "#3c4a6b"); const VERM = "#e2532b";
export const Fille: React.FC<PersoProps> = (p) => (<Corps {...p} corpsK={0.8} taille={0.315} modele="edFille" manche="#f6ead2" main="#a87352" poignet={etoffe(VERM, 0.15)} lisere={GALON} bas="#3c4a6b"
	v={{...sousVisage, peau: "#a87352", iris: "#d99a1e", sourcil: "#2a1512", encreSourcil: "#2a1512", bouche: BOUCHES.joie.A, joues: 0.9, yeux: {genre: "propre", forme: 3, ouvre: 0.12, cils: 2}, trait: [-212, -4, 22, 24], regard: [0.1, 0.05]}}
	coiffe={<><M g={geoCheveux("fille", raie, {front: (x) => 0.5 - 0.75 * x * x, cote: -0.14, nuque: -0.42, ep: 0.105, bord: 0.07, racine: 0.08, peigne: (x, y, z) => sillons(Math.atan2(z - 0.1 - Math.max(0, Math.min(1, (-0.4 - z) / 0.25)) * (0.75 - Math.min(0.75, Math.abs(x))), y + 0.15), 15, 0.016) + 0.04 * Math.exp(-((x / 0.025) ** 2)) * (z < -0.4 || y > 0.3 ? 1 : 0), bas: "#26120e", haut: "#6e3a26", pas: 0.02, k: 0.022, strie: 0.0055, brins: 9})} m={MAT_CHOCO} />
		{[1, -1].map((s) => <group key={s} scale={[s, 1, 1]}>{[0, 1, 2].map((k) => <M key={k} g={geo("brin" + k, () => brinTresse(k))} m={MAT_CHOCO} />)}<M g={geo("pinceau", pinceau)} m={MAT_CHOCO} />{([[0.075, 0.112, 0.042], [0.985, 0.07, 0.032]] as const).map(([t, r, e], i) => <mesh key={i} position={AXE_TRESSE.getPoint(t)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), AXE_TRESSE.getTangent(t))} geometry={geo("elast" + i, () => new THREE.TorusGeometry(r, e, 14, 32))} material={etoffe("#f2b632", 0.4)} castShadow receiveShadow />)}</group>)}</>}
	buste={<><M g={geo("bav", () => extr([[-0.6, 0.1], [-0.6, 1.3], [0.6, 1.3], [0.6, 0.1]], 0.05, "bav"))} m={etoffe(VERM, 0.15)} p={[0, 0, 0.53]} /><M g={geo("lbav", () => lis([[-0.62, 0.2, 0.61], [-0.62, 1.32, 0.61], [0.62, 1.32, 0.61], [0.62, 0.2, 0.61]], 0.026))} m={GALON} />
		<M g={rond(0.62, 0.42, 0.08, 0.035)} m={etoffe("#c94322", 0.4)} p={[0, 0.78, 0.63]} />
		{[-1, 1].map((s) => <group key={s}><M g={rond(0.24, 1.0, 0.09, 0.04)} m={etoffe(VERM, 0.15)} p={[s * 0.5, 1.58, 0.545]} /><M g={rond(0.24, 0.1, 1.16, 0.045)} m={etoffe(VERM, 0.15)} p={[s * 0.5, 2.03, 0]} /><M g={rond(0.24, 2.0, 0.09, 0.04)} m={etoffe(VERM, 0.15)} p={[s * 0.5, 1.05, -0.545]} /><Bouton p={[s * 0.5, 1.2, 0.64]} r={0.1} /></group>)}
		<M g={COLROND()} m={etoffe("#fff6e4")} p={[0, 2.0, 0]} s={[0.98, 0.7, 0.92]} /><M g={rond(2.2, 0.22, 1.34, 0.07)} m={etoffe("#c94322", 0.4)} p={[0, 0.1, 0]} /></>}
	bassin={(() => {const S = () => surfaceCape([[2.16, 1.03, 0.55, 0], [1.95, 1.08, 0.62, 0.012], [1.5, 1.24, 0.82, 0.06], [1.12, 1.38, 0.98, 0.1]], 11, 0.4, 9); return <><M g={geo("jupF", () => nappe(S(), 0, 1, 360, 60))} m={DS(etoffe(VERM, 0.15))} /><M g={geo("jupFb", () => nappe(S(), 0.86, 0.93, 360, 4, 0.025))} m={DS(etoffe("#f2b632", 0.4))} /></>;})()}
	pied={<Botte c="#8a4a2a" bord={etoffe("#f6ead2", 0.6)} />} />);

// ---------------------------------------------------------------- d) le garçon au golem : coupe au bol, gros pull bleu
export const bol = (): Meche[] => {
	// frange balayée vers sa gauche : mèches larges qui se chevauchent, longueurs inégales ; pattes devant les oreilles ; pointes sur la nuque
	// tout part du crâne : racines dans la tête, corps des mèches au ras des tempes, pointes posées sur la peau
	const L: Meche[] = ([[-0.6, 0.17, 0.105], [-0.42, 0.24, 0.125], [-0.2, 0.19, 0.12], [0.04, 0.27, 0.135], [0.25, 0.2, 0.12], [0.4, 0.13, 0.105]] as const).map(([x, y, r]) => ({a: [x * 0.7 - 0.1, 0.62, 0.36], b: [x - 0.04, 0.64, 0.8], c: [x + 0.19, y, 0.612], r, ra: 0.06, lisse: true}));
	for (const s of [-1, 1]) L.push(
		{a: [s * 0.55, 0.52, 0.44], b: [s * 0.7, 0.3, 0.42], c: [s * 0.607, 0.0, 0.4], r: 0.085, ra: 0.05, lisse: true}, // tempe
		{a: [s * 0.55, 0.5, 0.26], b: [s * 0.7, 0.2, 0.27], c: [s * 0.607, -0.17, 0.24], r: 0.085, ra: 0.05, lisse: true}, // patte devant l'oreille
		{a: [s * 0.54, 0.52, 0.06], b: [s * 0.74, 0.34, 0.04], c: [s * 0.66, 0.1, 0.02], r: 0.095, ra: 0.05, lisse: true}, // au-dessus de l'oreille
		{a: [s * 0.55, 0.45, -0.18], b: [s * 0.72, 0.1, -0.2], c: [s * 0.607, -0.27, -0.2], r: 0.095, ra: 0.05, lisse: true}, // derrière l'oreille
		{a: [s * 0.54, 0.42, -0.4], b: [s * 0.74, 0.04, -0.42], c: [s * 0.6, -0.36, -0.42], r: 0.11, ra: 0.05, lisse: true});
	for (let i = 0; i < 6; i++) {const x = -0.48 + i * 0.19; L.push({a: [x * 0.85, 0.42, -0.52], b: [x, 0.0, -0.8], c: [x * 1.02 + 0.05, -0.33 - 0.06 * ((i * 2) % 3), -0.612], r: 0.115, ra: 0.05, lisse: true});}
	L.push({a: [-0.1, 0.6, -0.3], b: [0.12, 0.82, -0.2], c: [0.42, 0.64, 0.05], r: 0.08, ra: 0.05, lisse: true}, {a: [0.05, 0.6, -0.34], b: [-0.2, 0.8, -0.3], c: [-0.46, 0.62, -0.12], r: 0.08, ra: 0.05, lisse: true});
	return L;
};
const MAT_BLOND = cheveux("#fff0c0", 0.52);
uni("edGarcon", "#2f66c4", "#b99a6e"); const BLEU = "#2f66c4";
export const colRoule = () => mailler((x, y, z) => {const a = Math.atan2(x, z), R = Math.pow(Math.pow(Math.abs(x) / 0.72, 3.4) + Math.pow(Math.abs(z) / 0.62, 3.4), 1 / 3.4); return Math.hypot((R - 1) * 0.66, y * 0.8) - 0.16 - 0.014 * Math.cos(a * 34);}, [-1.1, -0.35, -1.0], [1.1, 0.35, 1.0], 0.022);
export const Garcon: React.FC<PersoProps> = (p) => (<Corps {...p} corpsK={0.82} taille={0.32} kx={1.04} modele="edGarcon" manche={BLEU} main="#f3c6a4" poignet={etoffe("#f4e8d0", 0.4)} bas="#b99a6e"
	v={{...sousVisage, peau: "#f3c6a4", iris: "#3f7fd0", sourcil: "#a8742e", encreSourcil: "#a8742e", bouche: {...BOUCHES.neutre.fermee, w: 100, coin: 22, haut: 20, bas: 20}, ombre: 0.34, joues: 1.2, taches: true, yeux: {genre: "propre", forme: 3, ouvre: 0.3, pli: 0.55, r: 1.02}, trait: [-206, 0, 24, 18], regard: [-0.1, 0.05]}}
	coiffe={<M g={geoCheveux("bol", bol, {front: (x) => 0.34 - 0.08 * x, cote: 0.02, nuque: -0.16, ep: 0.075, bord: 0.05, racine: 0.07, peigne: (x, y, z) => sillons(Math.atan2(x, z + 0.18) - 0.5 * (0.7 - y), 17, 0.012), bas: "#a8742e", haut: "#f0c869", pas: 0.02, k: 0.03, ymin: -0.7})} m={MAT_BLOND} />}
	buste={<><M g={rond(2.03, 1.95, 1.12, 0.13)} m={etoffe(BLEU, 0.12, 0.95)} p={[0, 1.04, 0]} /><M g={rond(2.05, 0.3, 1.15, 0.1)} m={etoffe("#f4e8d0", 0.5)} p={[0, 1.18, 0]} /><M g={rond(2.055, 0.12, 1.16, 0.05)} m={etoffe("#e2532b", 0.5)} p={[0, 0.9, 0]} />
		<M g={rond(2.08, 0.26, 1.2, 0.1)} m={etoffe("#2856a8", 0.5)} p={[0, 0.1, 0]} /><M g={geo("colr", colRoule)} m={etoffe("#2856a8", 0.6, 0.95)} p={[0, 2.06, 0]} /></>}
	pied={<Pied c="#c23a2c" pantalon="#b99a6e" />} />);

// ---------------------------------------------------------------- e) la dame : chignon argenté, longue redingote framboise
const chignonHaut = (): Meche[] => {
	const L: Meche[] = []; for (const s of [-1, 1]) L.push({a: [s * 0.46, 0.54, 0.58], b: [s * 0.76, 0.2, 0.76], c: [s * 0.592, -0.36, 0.615], r: 0.044, ra: 0.045, lisse: true});
	// de dos : tout remonte de la nuque et des tempes vers le chignon
	for (const [i, x] of [-0.58, -0.4, -0.2, 0, 0.2, 0.4, 0.58].entries()) L.push({a: [x * 0.88, -0.42 + 0.1 * Math.abs(x), -0.53], b: [x * 1.12, 0.3, -0.93 - 0.015 * (i % 2)], c: [x * 0.3, 0.86, -0.46], r: 0.125, ra: 0.05, lisse: true});
	for (const s of [-1, 1]) for (const [y, z] of [[0.16, 0.16], [-0.02, -0.16], [-0.24, -0.4]]) L.push({a: [s * 0.54, y, z], b: [s * 0.94, 0.46, z - 0.14], c: [s * 0.2, 0.82, -0.42], r: 0.115, ra: 0.03, lisse: true});
	return L;
};
/** Chignon d'une pièce : une boule un peu aplatie, torsadée, posée au creux des cheveux relevés. */
const chignonBoule = () => {const cb = new THREE.Color("#7f7686"), ch = new THREE.Color("#f3ecec"), sp = (x: number, y: number, z: number) => Math.atan2(x, z) + y * 3.4 + 0.5 * Math.hypot(x, z), d = (x: number, y: number, z: number) => (Math.hypot(x / 0.4, y / 0.32, z / 0.4) - 1) * 0.33 - 0.035 * Math.pow(Math.abs(Math.cos(sp(x, y, z) * 2.5)), 0.6) - 0.004 * Math.cos(sp(x, y, z) * 25);
	return mailler(d, [-0.55, -0.45, -0.55], [0.55, 0.45, 0.55], 0.018, (x, y, z) => cb.clone().lerp(ch, 0.25 + 0.75 * Math.pow(Math.abs(Math.cos(sp(x, y, z) * 2.5)), 0.5)).multiplyScalar(0.95 + 0.05 * Math.cos(sp(x, y, z) * 25)));};
const MAT_ARGENT = cheveux("#ffffff", 0.42);
uni("edDame", "#b02f62", "#7d1f45"); const FRAMB = "#b02f62", FONCE = "#7d1f45", CREME = "#f8ecd8";
export const Dame: React.FC<PersoProps> = (p) => (<Corps {...p} corpsK={1.0} taille={0.35} kx={0.92} modele="edDame" manche={FRAMB} main={CREME} poignet={etoffe(FONCE, 0.5)} lisere={GALON} bas={FONCE}
	v={{...sousVisage, peau: "#e3ab86", iris: "#8a5fc4", sourcil: "#6d5d66", encreSourcil: "#5c4450", bouche: {...BOUCHES.neutre.fermee, w: 84, coin: 18, haut: 18, bas: 18, trait: 1.15}, levres: "#a82848", joues: 0.7, yeux: {genre: "propre", forme: 3, large: 1.12, ouvre: -0.35, r: 0.9, pente: 9, cils: 3}, trait: [-198, -2, 18, 30], regard: [0.05, 0.05]}}
	coiffe={<><M g={geoCheveux("dame", chignonHaut, {front: (x) => 0.48 - 0.35 * x * x, cote: 0.08, nuque: -0.34, ep: 0.11, bord: 0.07, racine: 0.085, galbe: (_x, y, z) => 0.075 * Math.max(0, Math.min(1, (0.2 - y) / 0.5)) * Math.max(0, Math.min(1, (0.35 - z) * 3)), peigne: (x, y, z) => sillons(Math.atan2(x, (z + 0.2) * (z < -0.2 ? Math.max(1, (1.1 - y) / 0.5) : 1)), 19) - 0.05 * Math.max(0, y - 0.5) * Math.max(0, 1 - Math.abs(x)), bas: "#7f7686", haut: "#f3ecec", pas: 0.02, k: 0.022, strie: 0.005, brins: 9})} m={MAT_ARGENT} />{[-1, 1].map((s) => <group key={s} position={[s * 0.68, -0.24, 0.05]}><M g={SPH} m={LAITON} s={0.045} /><M g={SPH} m={verni("#fbf3ea", 0.2, 1)} p={[0, -0.12, 0]} s={0.085} /></group>)}<M g={geo("boule", chignonBoule)} m={MAT_ARGENT} p={[0, 0.95, -0.22]} /><M g={rond(1.1, 0.05, 0.05, 0.02)} m={GALON} p={[0, 1.0, -0.12]} r={[0, 0.35, 0.3]} /><M g={SPH} m={verni("#5a3a9a", 0.15, 1)} p={[0.5, 1.155, -0.3]} s={0.07} /></>}
	buste={<>{[1, -1].map((s) => <group key={s} scale={[s, 1, 1]}><M g={geo("rd", () => extr([[0.0, 1.05], [0.42, 2.0], [0.97, 2.0], [1.0, 1.2], [0.94, 0.1], [0.0, 0.1]], 0.05, "rd"))} m={etoffe(FRAMB, 0.15)} p={[0, 0, 0.53]} /><M g={geo("rv", () => extr([[0.02, 1.05], [0.3, 1.45], [0.66, 1.5], [0.6, 1.95], [0.44, 1.98]], 0.04, "rv"))} m={etoffe(FONCE, 0.5)} p={[0, 0, 0.62]} /><M g={rond(0.1, 1.9, 1.16, 0.045)} m={etoffe(FRAMB, 0.15)} p={[1.003, 1.02, 0]} />{[0.82, 0.5].map((y) => <Bouton key={y} p={[0.2, y, 0.64]} r={0.075} />)}</group>)}
		<M g={rond(2.06, 1.95, 0.12, 0.05)} m={etoffe(FRAMB, 0.15)} p={[0, 1.02, -0.56]} />
		<M g={geo("jabot", () => mailler((x, y, z) => {const w = 0.185 + 0.16 * y; let d = 9; for (const k of [0, 1, 2]) {const yy = y - 0.28 + k * 0.24; d = smin(d, (Math.hypot(x / (w + 0.02 * k), yy / 0.15, (z - 0.02 * Math.cos(x * 26 + k)) / 0.1) - 1) * 0.09, 0.03);} return d;}, [-0.5, -0.5, -0.2], [0.5, 0.55, 0.25], 0.018))} m={etoffe(CREME, 0.5)} p={[0, 1.52, 0.6]} /><M g={SPH} m={verni("#5a3a9a", 0.15, 1)} p={[0, 1.88, 0.87]} s={[0.1, 0.12, 0.06]} />
		<M g={COLROND()} m={etoffe(CREME, 0.5)} p={[0, 2.02, 0]} s={[0.96, 0.8, 0.9]} />
		<M g={rond(2.06, 0.24, 1.14, 0.09)} m={etoffe(FONCE, 0.5)} p={[0, 0.12, 0]} /><M g={rond(0.3, 0.24, 0.08, 0.04)} m={GALON} p={[0, 0.12, 0.58]} /></>}
	bassin={(() => {const S = () => surfaceCape([[2.16, 1.03, 0.55, 0], [1.95, 1.07, 0.61, 0.01], [1.3, 1.22, 0.8, 0.05], [0.7, 1.4, 1.0, 0.09], [0.26, 1.54, 1.14, 0.12]], 10, 0.9, 9); return <><ME k="jupE" g={geo("jupE", () => nappe(S(), 0, 1, 360, 90))} m={DS(etoffe(FRAMB, 0.15))} /><ME k="jupEb" g={geo("jupEb", () => nappe(S(), 0.93, 1, 360, 6, 0.03))} m={DS(etoffe(FONCE, 0.5))} /><ME k="jupEg" g={geo("jupEg", () => nappe(S(), 0.905, 0.925, 360, 3, 0.035))} m={DS(GALON)} /></>;})()}
	pied={<Botte c="#4a1a2e" />} />);
