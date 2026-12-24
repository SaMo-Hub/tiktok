// « Le sourire du démon » (a58) : les dix personnages, sur le corps cubique validé (`Silhouette`). Chaque visage a deux versions : `v` (style
// actuel, peint par VisagePeint) et `va` (anime, VisageAnimePeint) ; `StyleP` choisit. Emblème : une flamme à nous, jamais celui de l'œuvre.
import React, {useContext, useEffect, useMemo} from "react";
import * as THREE from "three";
import {BOUCHES} from "./EssaiDouxBouches";
import {Perso4} from "./EssaiDouxPerso4";
import {cheveux, CorpsProps, PersoProps, sillons} from "./EssaiDouxPersos";
import {LAITON, rond} from "./EssaiDouxRue";
import {cone, geoCheveux, mailler, Meche, smin} from "./EssaiDouxSdf";
import {BASE, Botte, Bouton, COLROND, DS, etoffe, extr, GALON, M, Main, nappe, Pied, SPH, surfaceCape, uni, verni, Visage, VisagePeint} from "./EssaiDouxTroupe";
import {corps, Forme, orienter, PoseS} from "./Silhouette";
import {formeDe} from "./SilhouetteTroupe";
import {memo, toile} from "./StylesEssai";
import {cheveuxCel, Crocs, CrocsPeints, StyleP, VisageA, VisageAnimePeint, YeuxP, OeilB} from "./PompiersStyle";

type P3 = [number, number, number];
const geo = (k: string, f: () => THREE.BufferGeometry) => memo("po" + k, f), rad = THREE.MathUtils.degToRad;
const borne = (x: number) => Math.min(1, Math.max(0, x));

// ---------------------------------------------------------------- le corps (copie locale de CorpsS : matières des membres, visage selon le style)
type CP = Omit<CorpsProps, "a"> & {pose: PoseS; va?: VisageA; /** œil de l'ancien style (banque `yeux`), pour YeuxP = "ancien" */ vb?: OeilB; crocs?: Crocs; braise?: React.ReactNode; /** visage fourni par l'appelant */ face?: React.ReactNode; mBras?: THREE.Material; mJambe?: THREE.Material; mTorse?: THREE.Material; /** bras gauche différent (épaule nue) */ mBrasG?: THREE.Material; tientG?: React.ReactNode; /** proportions imposées (sinon formeDe(corpsK, kx, kz)) */ forme?: Forme};
export type PP = {pos: P3; lacet?: number; pose: PoseS; humeur?: string};
export const CorpsP: React.FC<CP> = (p) => {
	const st = useContext(StyleP), yx = useContext(YeuxP), yb = yx === "ancien" || (yx === "melange" && !!p.vb?.mel), kx = p.kx ?? 1, kz = p.kz ?? 1, F = p.forme ?? formeDe(p.corpsK, kx, kz), P = p.pose, c = useMemo(() => corps(F, P, false), [F, P]);
	useEffect(() => () => [c.jD.g, c.jG.g, c.bD.g, c.bG.g].forEach((g) => g.dispose()), [c]);
	const v = p.v, mm = p.mBras && p.braise ? p.mBras : etoffe(p.main, 0.1, 0.62), man = p.mBras ?? etoffe(p.manche, 0.3), bas = p.mJambe ?? etoffe(p.bas, 0, 0.92), tor = p.mTorse ?? etoffe(p.manche, 0.3), bz = Math.min(c.jD.fin.y, c.jG.fin.y);
	const main = (b: typeof c.bD, droite: boolean) => <><M g={b.g} m={droite ? man : p.mBrasG ?? man} /><group position={b.fin} quaternion={orienter(b.f.clone().negate(), b.cF)} scale={F.eb / 0.9}><Main droite={droite} m={mm} manchette={p.poignet} lisere={p.lisere} dy={0.24}>{droite ? p.tientD : p.tientG}</Main></group></>;
	const pied = (j: typeof c.jD, s: number, a: {av: number; g: number}) => {const l = borne((j.fin.y - bz + (P.saut ?? 0)) / 0.3); return <group position={j.fin} rotation={[rad(-(a.av - a.g) * 0.75 * l), rad(s * 4), 0]}><group scale={F.botte} position={[0, -F.botte * 0.5, 0]}>{p.pied}</group></group>;};
	const face = p.face ?? p.braise ?? (st === "anime" && p.va ? <VisageAnimePeint v={yb && p.vb ? {...p.va, vb: p.vb} : p.va} /> : <><VisagePeint v={{...v, sansBouche: !!p.crocs}} />{p.crocs && <CrocsPeints c={p.crocs} />}</>);
	return (<group position={p.pos} rotation={[0, rad(p.lacet ?? 0), 0]} scale={p.taille}><group position={[0, c.hy, 0]}>
		<M g={c.jD.g} m={bas} /><M g={c.jG.g} m={bas} />{pied(c.jD, -1, P.jD)}{pied(c.jG, 1, P.jG)}
		{p.bassin && <group rotation={[rad((P.penche ?? 0) * 0.5), rad((P.tourne ?? 0) * 0.6), 0]}><group position={[0, -F.jambe, 0]} scale={[F.large / 2, F.jambe / 2, F.prof]}>{p.bassin}</group></group>}
		<group rotation={[rad(P.penche ?? 0), rad(P.tourne ?? 0), 0]}><M g={rond(F.large + 0.02, 0.42, F.prof + 0.02, 0.05, 3)} m={bas} p={[0, 0.02, 0]} /><M g={rond(F.large, c.H - 0.1, F.prof, 0.06, 4)} m={tor} p={[0, c.H / 2 + 0.05, 0]} />
			<group scale={[F.large / 2, c.H / 2, F.prof]}>{p.buste}</group>{main(c.bD, true)}{main(c.bG, false)}
			<group position={[0, c.H, 0]} scale={[kx, 1, kz]}><Perso4 {...BASE} teteSeule peau={v.peau} habit={{type: "mesure", modele: p.modele, c1: p.manche, gant: p.manche}} pos={[0, 0.6, 0]} lacet={0} a={{cou: P.cou} as never}
				extraTete={<>{face}{p.coiffe}{[-1, 1].map((s) => <mesh key={s} geometry={rond(0.13, 0.3, 0.24, 0.06)} material={etoffe(v.peau, 0, 0.62)} position={[s * 0.62, -0.02, 0]} castShadow receiveShadow />)}</>} /></group>
		</group></group></group>);
};
/** Hauteur du milieu du visage (pour les gros plans). */
export const hauteurTete = (K: number, taille: number) => {const F = formeDe(K); return taille * (F.jambe + F.buste + 0.62);};

// ---------------------------------------------------------------- matières
export const NUIT = "#23232e", GRIS_U = "#4a4b59", CYAN = "#6fe4fb", ARGENT = "#c9ccd2";
/** Bandes qui renvoient la lumière : cyan entre deux filets crème. */
const lumiere = (c: string, k: number) => memo("poLu" + c, () => {const m = new THREE.MeshPhysicalMaterial({color: c, emissive: c, emissiveIntensity: k, roughness: 0.5}); m.userData.lueur = 0.35; return m;});
const mCyan = () => lumiere(CYAN, 0.42), mArg = () => lumiere(ARGENT, 0.16);
/** Membre à bandes : v = 0 en haut, 1 au bout ; `L` = longueur du membre (unité du corps). */
const membreBandes = (k: string, base: string, L: number, B: [number, number][]) => memo("poMb" + k, () => {
	const f = (fond: string, a: string, c: string) => (g: CanvasRenderingContext2D) => {g.fillStyle = fond; g.fillRect(0, 0, 16, 1024); for (const [v, h] of B) {const y = (1 - v) * 1024, e = h * 1024; g.fillStyle = c; g.fillRect(0, y - e / 2, 16, e); g.fillStyle = a; g.fillRect(0, y - e * 0.17, 16, e * 0.34);}};
	const t = toile("poMbT" + k, 16, 1024, f(base, ARGENT, CYAN)), l = toile("poMbL" + k, 16, 1024, f("#000", "#26282c", "#2f7a88")); for (const q of [t, l]) {q.wrapS = q.wrapT = THREE.RepeatWrapping; q.repeat.set(1, 1 / L);}
	const m = new THREE.MeshPhysicalMaterial({map: t, emissiveMap: l, emissive: "#ffffff", emissiveIntensity: 0.9, roughness: 0.88, sheen: 0.25, sheenRoughness: 0.55, sheenColor: new THREE.Color("#8088b0")}); m.userData.lueur = 0.7; return m;
});
/** Manche ou pantalon court : deux couleurs, coupées net à `v`. */
export const membreDeux = (k: string, haut: string, bas: string, v: number, L: number) => memo("poMd" + k, () => {const t = toile("poMdT" + k, 8, 512, (g) => {g.fillStyle = bas; g.fillRect(0, 0, 8, 512); g.fillStyle = haut; g.fillRect(0, (1 - v) * 512, 8, 512);}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1 / L); return new THREE.MeshPhysicalMaterial({map: t, roughness: 0.85});});
/** Charbon craquelé de braise. */
const charbon = (k: string, fond: string, n: number, rx: number, ry: number) => memo("poCh" + k, () => {
	const S = 1024; let q = 7 + n; const al = () => (q = (q * 16807) % 2147483647) / 2147483647, P = Array.from({length: n}, () => [al() * S, al() * S]);
	const L = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {let a = 1e9, b = 1e9; for (const [u, w] of P) {let dx = Math.abs(x - u), dy = Math.abs(y - w); if (dx > S / 2) dx = S - dx; if (dy > S / 2) dy = S - dy; const d = dx * dx + dy * dy; if (d < a) {b = a; a = d;} else if (d < b) b = d;} L[y * S + x] = Math.sqrt(b) - Math.sqrt(a);}
	const peint = (lum: boolean) => (g: CanvasRenderingContext2D) => {const im = g.createImageData(S, S), c0 = new THREE.Color(lum ? "#000000" : fond), tons = ["#ffe27a", "#ff8a1e", "#b8240c"].map((h) => new THREE.Color(h)); for (let i = 0; i < S * S; i++) {const d = L[i], c = d < 6 ? tons[0] : d < 13 ? tons[1] : d < 20 ? tons[2] : c0; const h = c.getHex(THREE.SRGBColorSpace); im.data.set([h >> 16, (h >> 8) & 255, h & 255, 255], i * 4);} g.putImageData(im, 0, 0);};
	const t = toile("poChT" + k, S, S, peint(false)), l = toile("poChL" + k, S, S, peint(true)); for (const x of [t, l]) {x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(rx, ry);}
	const m = new THREE.MeshPhysicalMaterial({map: t, emissiveMap: l, emissive: "#ffffff", emissiveIntensity: 1.1, roughness: 0.8}); m.userData.lueur = 0.9; return m;
});
export const mCheveux = (k: string, reflet: string, base: string, clair: string, y?: number) => memo("poChv" + k, () => {const m = cheveux(reflet, 0.5); m.userData.cel = () => cheveuxCel(base, clair, y); return m;});
const flat = (c: string, cote: THREE.Side = THREE.FrontSide) => memo(`poFl${c}${cote}`, () => new THREE.MeshBasicMaterial({color: c, side: cote, toneMapped: false}));
const dent = (c: string) => verni(c, 0.4, 0.5);

// ---------------------------------------------------------------- feu : langues pleines, trois tons emboîtés
type Langue = [P3, P3, P3, number];
const langues = (cle: string, L: () => Langue[], b0: P3, b1: P3, d: number, pas = 0.04) => geo(`lan${cle}${d}`, () => {const T = L(); return mailler((x, y, z) => {let e = 9; for (const [a, b, c, r] of T) e = smin(e, smin(cone(x, y, z, a, b, r, r * 0.66), cone(x, y, z, b, c, r * 0.66, 0.004), 0.1), 0.05); return e - d;}, b0, b1, pas);});
const vifs = (c: string, cote: THREE.Side, k: number) => memo(`poVf${c}${cote}${k}`, () => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(k), side: cote, toneMapped: false}));
const Feu: React.FC<{cle: string; L: () => Langue[]; b0: P3; b1: P3; e?: number}> = ({cle, L, b0, b1, e = 0.07}) => {const ct = useContext(StyleP) === "contour", k = ct ? 1.5 : 1; return <><mesh geometry={langues(cle, L, b0, b1, e * 1.7, 0.05)} material={vifs("#e8340c", THREE.BackSide, k)} /><mesh geometry={langues(cle, L, b0, b1, e * 0.8, 0.05)} material={vifs(ct ? "#ff6a06" : "#ff9214", THREE.BackSide, k)} /><mesh geometry={langues(cle, L, b0, b1, 0)} material={vifs(ct ? "#ffb80c" : "#ffe23e", THREE.FrontSide, ct ? 1.7 : 1)} /></>;};
const couronneFeu = (R: number, h: number, n: number, r: number, y: number) => (): Langue[] => Array.from({length: n}, (_, i) => {const a = (i / n) * Math.PI * 2 + 0.3, x = Math.sin(a), z = Math.cos(a), k = h * (0.45 + 0.75 * Math.abs(Math.sin(i * 2.3 + 0.7))), t = (0.1 + 0.16 * h) * Math.sin(i * 3.1); return [[x * R, y, z * R], [x * R * 1.3 + t, y + k * 0.5, z * R * 1.25], [x * R * 1.05 - t, y + k, z * R], r] as Langue;});

// ---------------------------------------------------------------- pièces d'uniforme
const FLAMME = (s: number): [number, number][] => ([[0, 1], [0.2, 0.62], [0.32, 0.72], [0.5, 0.2], [0.46, -0.2], [0.26, -0.48], [0, -0.55], [-0.26, -0.48], [-0.46, -0.2], [-0.42, 0.18], [-0.26, 0.42], [-0.16, 0.3]] as [number, number][]).map(([x, y]) => [x * s, y * s]);
const Embleme: React.FC<{p: P3; r?: P3; s?: number}> = ({p, r, s = 1}) => <group position={p} rotation={r} scale={s}><M g={geo("embA", () => extr(FLAMME(0.42), 0.02, ""))} m={etoffe("#ff6a1e", 0, 0.7)} /><M g={geo("embB", () => extr(FLAMME(0.2), 0.02, ""))} m={mArg()} p={[0, -0.07, 0.05]} /></group>;
const Bande: React.FC<{y: number; h?: number; l?: number; pr?: number}> = ({y, h = 0.36, l = 2.1, pr = 1.18}) => <><M g={rond(l, h, pr, 0.03)} m={mCyan()} p={[0, y, 0]} /><M g={rond(l + 0.03, h * 0.34, pr + 0.03, 0.03)} m={mArg()} p={[0, y, 0]} /></>;
/** Grand col rabattu vers l'extérieur, comme une corolle carrée ; `h` = longueur, `o` = ouverture (rad). */
const Col: React.FC<{c: string; h?: number; o?: number; ep?: number}> = ({c, h = 0.62, o = 0.62}) => {const m = etoffe(c, 0.3); return <>{[1, -1].map((s) => <group key={s}><group position={[s * 0.82, 1.9, 0]} rotation={[0, 0, -s * o]}><M g={rond(0.13, h, 1.3, 0.05)} m={m} p={[0, h / 2, 0]} /></group>
	<group position={[s * 0.62, 1.88, 0.5]} rotation={[o * 1.05, 0, -s * 0.42]}><M g={geo(`colP${h}`, () => extr([[-0.3, 0], [0.42, 0], [0.56, h * 0.95], [0.0, h * 1.02], [-0.34, h * 0.42]], 0.05, ""))} m={m} s={[s, 1, 1]} /></group></group>)}
	<group position={[0, 1.9, -0.5]} rotation={[-o * 0.8, 0, 0]}><M g={rond(2.0, h, 0.13, 0.05)} m={m} p={[0, h / 2, 0]} /></group></>;};
/** Protège-cou en métal percé de trous. */
const Gorgerin: React.FC = () => <><M g={rond(1.4, 0.44, 1.22, 0.14)} m={verni("#8d93a3", 0.35, 0.7)} p={[0, 1.9, 0]} />{[[-0.4, 1.98], [0, 1.98], [0.4, 1.98], [-0.2, 1.83], [0.2, 1.83]].map(([x, y], i) => <M key={i} g={geo("trou", () => new THREE.CylinderGeometry(0.058, 0.058, 0.03, 20).rotateX(Math.PI / 2))} m={etoffe("#15151d", 0)} p={[x, y, 0.62]} />)}</>;
/** Rabat de poitrine boulonné. */
const Rabat: React.FC = () => <><M g={rond(0.86, 0.78, 0.1, 0.05)} m={etoffe("#383945", 0.3)} p={[0, 1.28, 0.6]} />{[[-0.32, 1.54], [0.32, 1.54], [-0.32, 1.02], [0.32, 1.02]].map(([x, y], i) => <M key={i} g={SPH} m={verni("#8d93a3", 0.35, 0.7)} p={[x, y, 0.66]} s={[0.055, 0.055, 0.035]} />)}<M g={rond(0.05, 1.1, 0.07, 0.02)} m={etoffe("#14141b", 0.2)} p={[0.24, 0.52, 0.6]} /></>;
/** Pans d'un manteau, ouverts devant : `bas` = hauteur de l'ourlet (hanche à 2, sol à 0). */
const surfPans = (bas: number, l: number, ouv: number) => {const S = surfaceCape([[2.12, 1.05, 0.58, 0], [1.8, 1.09, 0.66, 0.012], [(1.9 + bas) / 2, (1.1 + l) / 2 + 0.03, 0.86, 0.06], [bas, l, l * 0.76, 0.1]], 8, 1.1, 6), o = (v: number) => ouv * (0.35 + 0.65 * v); return ((th: number, v: number, d = 0) => {const u = (th - Math.PI) / (Math.PI * 2); return S(o(v) + u * (Math.PI * 2 - 2 * o(v)), v, d);}) as typeof S;};
export const Pans: React.FC<{cle: string; bas: number; l: number; ouv: number; m: THREE.Material; doub: THREE.Material; bandes?: [number, number][]; bord?: THREE.Material}> = ({cle, bas, l, ouv, m, doub, bandes = [], bord}) => {const S = () => surfPans(bas, l, ouv); return <><M g={geo(cle, () => nappe(S(), 0, 1, 260, 44))} m={DS(m)} /><M g={geo(cle + "i", () => nappe(S(), 0, 1, 200, 30, -0.05))} m={DS(doub)} />
	{bandes.map(([v, h], i) => <group key={i}><M g={geo(`${cle}a${i}`, () => nappe(S(), v - h / 2, v + h / 2, 260, 4, 0.02))} m={DS(mCyan())} /><M g={geo(`${cle}c${i}`, () => nappe(S(), v - h * 0.17, v + h * 0.17, 260, 3, 0.035))} m={DS(mArg())} /></group>)}{bord && <M g={geo(cle + "o", () => nappe(S(), 0.94, 1, 260, 3, 0.02))} m={DS(bord)} />}</>;};
export const Jupe: React.FC<{cle: string; bas: number; l: number; m: THREE.Material; bord?: THREE.Material; n?: number}> = ({cle, bas, l, m, bord, n = 10}) => {const S = () => surfaceCape([[2.16, 1.03, 0.56, 0], [1.9, 1.08, 0.64, 0.012], [(2 + bas) / 2, (1.05 + l) / 2 + 0.05, 0.84, 0.07], [bas, l, l * 0.76, 0.11]], n, 0.7, 7); return <><M g={geo(cle, () => nappe(S(), 0, 1, 280, 50))} m={DS(m)} />{bord && <M g={geo(cle + "b", () => nappe(S(), 0.92, 0.97, 280, 3, 0.025))} m={DS(bord)} />}</>;};
/** Cape dans le dos (repère du buste) : de l'épaule à `bas`. */
const capeDos = (l: number, bas: number, d: number, recul = 0.75) => {
	const nx = 90, ny = 60, pos: number[] = [], ix: number[] = [];
	for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {const u = (i / nx) * 2 - 1, v = j / ny, w = 1.12 + (l - 1.12) * Math.pow(v, 0.8), pli = 0.13 * v * Math.cos(u * 11 + 0.6 * Math.sin(v * 3)); pos.push(u * w, 2.06 + (bas - 2.06) * v, -0.66 - recul * Math.pow(v, 1.3) + pli + 0.3 * Math.pow(Math.abs(u), 4) * (1 - 0.3 * v) - d);}
	for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {const a = j * (nx + 1) + i, b = a + nx + 1; ix.push(a, a + 1, b, b, a + 1, b + 1);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(pos.filter((_, i) => i % 3 < 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
export const Cape: React.FC<{cle: string; l: number; bas: number; m: THREE.Material; doub: THREE.Material}> = ({cle, l, bas, m, doub}) => <><M g={geo("cape" + cle, () => capeDos(l, bas, 0.05))} m={DS(m)} /><M g={geo("capeI" + cle, () => capeDos(l * 0.985, bas + 0.03, 0))} m={DS(doub)} /></>;
/** Pied nu : talon, plante, cinq orteils cubiques. */
const PiedNu: React.FC<{c: string; feu?: boolean}> = ({c, feu}) => {const m = etoffe(c, 0, 0.62); return <><M g={rond(0.72, 0.8, 0.72, 0.12)} m={m} p={[0, 0.6, -0.08]} /><M g={rond(0.82, 0.36, 1.18, 0.14)} m={m} p={[0, 0.2, 0.18]} />{[-0.31, -0.13, 0.04, 0.19, 0.32].map((x, i) => <M key={i} g={rond(i ? 0.15 : 0.22, 0.2, 0.28, 0.06)} m={m} p={[x, 0.13, 0.85 - 0.04 * i]} />)}{feu && <Feu cle="pied" L={() => couronneFeu(0.62, 0.95, 9, 0.12, 0.05)().filter((q) => q[0][2] < 0.35)} b0={[-1.2, -0.3, -1.2]} b1={[1.2, 1.5, 1.0]} e={0.05} />}</>;};

// ---------------------------------------------------------------- 1 et 2. le héros, 17 ans puis 5 ans
const PEAU = "#f6c9a4", ENCRE = "#15131d", ENCRE_H = "#3b3a5c";
/** Épis noirs : frange en pointes inégales, mèches qui remontent vers l'arrière. */
const epis = (): Meche[] => {
	const L: Meche[] = ([[-0.56, 0.2], [-0.38, 0.1], [-0.2, 0.24], [-0.02, 0.12], [0.16, 0.25], [0.34, 0.13], [0.53, 0.22]] as const).map(([x, y], i) => ({a: [x * 0.8, 0.6, 0.34], b: [x * 1.04, 0.58, 0.82], c: [x + (i % 2 ? 0.05 : -0.03), y, 0.67], r: 0.105, ra: 0.075, lisse: true}));
	for (const [n, R, h, r0, d] of [[8, 0.5, 0.2, 0.16, 0], [6, 0.3, 0.3, 0.16, 0.5], [3, 0.1, 0.34, 0.14, 0.2]] as const) for (let i = 0; i < n; i++) {const a = ((i + d) / n) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a), k = h * (0.75 + 0.5 * Math.abs(Math.sin(i * 2.1 + n))); L.push({a: [x * R * 0.6, 0.52, z * R * 0.6], b: [x * R * 1.05, 0.72, z * R * 1.05], c: [x * R * 1.55 + 0.1, 0.72 + k, z * R * 1.35 - 0.12], r: r0, ra: 0.14, lisse: true});}
	for (const s of [-1, 1]) L.push({a: [s * 0.54, 0.46, 0.34], b: [s * 0.7, 0.2, 0.38], c: [s * 0.62, -0.12, 0.4], r: 0.07, ra: 0.05, lisse: true}, {a: [s * 0.52, 0.5, 0.08], b: [s * 0.76, 0.42, 0.02], c: [s * 0.86, 0.12, 0.0], r: 0.11, ra: 0.08, lisse: true}, {a: [s * 0.52, 0.4, -0.25], b: [s * 0.76, 0.24, -0.3], c: [s * 0.82, -0.08, -0.36], r: 0.12, ra: 0.08, lisse: true});
	for (let i = 0; i < 6; i++) {const x = -0.5 + i * 0.2; L.push({a: [x * 0.8, 0.36, -0.5], b: [x * 1.05, 0.02, -0.78], c: [x * 1.15, -0.32 - 0.06 * (i % 2), -0.72], r: 0.12, ra: 0.06, lisse: true}, {a: [x * 0.8, 0.6, -0.36], b: [x * 1.1, 0.5, -0.8], c: [x * 1.25, 0.2, -0.92], r: 0.12, ra: 0.06, lisse: true});}
	return L;
};
const EPIS = () => <M g={geoCheveux("poEpis", epis, {front: () => 0.4, cote: 0.02, nuque: -0.3, ep: 0.085, bord: 0.05, racine: 0.06, peigne: (x, y, z) => sillons(Math.atan2(x, z + 0.18), 15, 0.012), bas: ENCRE, haut: ENCRE_H, pas: 0.022, k: 0.026, ymin: -0.8})} m={mCheveux("noir", "#7078c0", "#1b1926", "#8d8fd0", 0.5)} />;
const CROCS: Crocs = {w: 205, h: 100, coin: 74}, GUEULE: Crocs = {w: 150, h: 128, coin: 20, ouvert: true};
uni("poHeros", NUIT, NUIT);
const sousV = {oeil: "rond" as const, sansNez: true};
const vHeros: Visage = {...sousV, peau: PEAU, iris: "#e81f4a", sourcil: ENCRE, encreSourcil: ENCRE, bouche: {...BOUCHES.mefiant.fermee}, joues: 0.6, yeux: {genre: "propre", forme: 3, ouvre: 0.02, colere: 0.22, r: 0.82, pente: 2, epais: 1.1}, trait: [-176, 30, 30, 10], regard: [0, 0], ombre: 0.24};
const vaHeros: VisageA = {peau: PEAU, w: 122, h: 86, b: 72, tilt: 34, dur: 0.42, iris: "#ff2f62", irisF: "#8c0a30", r: 46, blanche: false, sourcil: [18, 32, 17, 124], nez: "hachures", bouche: {...BOUCHES.mefiant.fermee, w: 92}, plis: false, trait: 24};
const HUM_H: Record<string, [Partial<Visage>, Partial<VisageA>, Crocs?]> = {
	neutre: [{}, {}],
	// il rit malgré lui : bouche à dents pointues, yeux écarquillés, larmes
	nerveux: [{yeux: {genre: "propre", forme: 3, ouvre: 0.42, r: 0.7, pente: 10}, trait: [-206, -50, 28, 6], coulee: 1, sansBouche: true}, {h: 104, b: 84, dur: 0.06, tilt: 18, r: 38, petite: 0.34, sourcil: [26, -30, 15, 118], crocs: CROCS, larmes: 1, sueur: true, plis: true, rouge: 0.6}, CROCS],
	colere: [{yeux: {genre: "propre", forme: 3, ouvre: 0.16, colere: 0.6, r: 0.7, pente: -2, epais: 1.15}, trait: [-150, 60, 36, 4], bouche: BOUCHES.colere.A}, {dur: 0.62, h: 92, r: 40, sourcil: [2, 58, 22, 128], crocs: GUEULE, rouge: 0.5}, GUEULE],
};
const OEIL_H: Record<string, OeilB> = {neutre: {mel: true, nom: "kael", k: 1, haut: 1.16, ouvre: 0.35, colere: 0.2, iris: "chat"}, nerveux: {nom: "kael", k: 0.98, haut: 1.34, ouvre: 1.3, r: 0.7, triste: 0.3, iris: "chat"}, colere: {mel: true, nom: "kael", k: 1, haut: 1.16, ouvre: 0.35, colere: 0.9, r: 0.9, iris: "chat"}};
export const Heros: React.FC<PP & {feu?: boolean}> = ({humeur = "nerveux", feu = true, ...p}) => {const [hv, ha, cr] = HUM_H[humeur], n = etoffe(NUIT, 0.3), F = formeDe(0.98, 1.06, 1.06); return <CorpsP {...p} corpsK={0.98} taille={0.345} kx={1.06} kz={1.06} modele="poHeros" manche={NUIT} bas={GRIS_U} main="#1a1a22" poignet={mCyan()} v={{...vHeros, ...hv}} va={{...vaHeros, ...ha}} vb={OEIL_H[humeur]} crocs={cr}
	mBras={membreBandes("hB", NUIT, F.bras * 0.88, [[0.4, 0.17], [0.87, 0.17]])} mJambe={membreBandes("hJ", GRIS_U, F.jambe * 0.86, [[0.86, 0.16]])} coiffe={<EPIS />}
	buste={<><M g={rond(2.07, 1.98, 1.14, 0.07)} m={n} p={[0, 1.02, 0]} /><Bande y={0.66} h={0.34} /><Rabat /><Gorgerin /><Col c={GRIS_U} /><Embleme p={[0.72, 1.3, 0.6]} s={0.52} /><Embleme p={[0, 1.3, -0.57]} r={[0, Math.PI, 0]} s={1.05} /></>}
	bassin={<Pans cle="pansH" bas={1.18} l={1.2} ouv={0.1} m={n} doub={etoffe(GRIS_U, 0.2)} bandes={[[0.74, 0.26]]} />} pied={<PiedNu c={PEAU} feu={feu} />} />;};
/** 5 ans : tee-shirt bleu, short beige, cape rouge nouée : il voulait être un héros. */
const BLEU = "#3a86d8", BEIGE = "#cdb58a", ROUGE = "#d8264e";
uni("poEnfant", BLEU, BEIGE);
export const Enfant: React.FC<PP> = ({humeur = "joie", ...p}) => {const pl = humeur === "nerveux", F = formeDe(0.66), cr: Crocs = {w: 150, h: 78, coin: 58}; return <CorpsP {...p} corpsK={0.66} taille={0.3} modele="poEnfant" manche={BLEU} bas={BEIGE} main={PEAU} mBras={membreDeux("eB", BLEU, PEAU, 0.42, F.bras * 0.88)} mJambe={membreDeux("eJ", BEIGE, PEAU, 0.55, F.jambe * 0.86)} coiffe={<EPIS />} crocs={pl ? cr : undefined}
	v={{...vHeros, iris: "#a82a3c", joues: 1.5, yeux: {genre: "propre", forme: 3, ouvre: 0.36, r: pl ? 0.84 : 1.12, pente: pl ? 10 : 2, large: 1.04}, trait: pl ? [-216, -36, 24, 8] : [-222, -6, 24, 20], coulee: pl ? 0.85 : 0, bouche: BOUCHES.joie.A}}
	vb={{nom: "nina", k: 0.98, haut: 1.5, ouvre: pl ? 1.15 : 1, triste: pl ? 0.7 : 0.35, r: pl ? 0.9 : 1.08, cils: 0}} va={{...vaHeros, iris: "#a8283e", irisF: "#4a0c1c", w: 112, h: 108, b: 92, tilt: 20, dur: 0.06, r: 80, sourcil: [26, pl ? -32 : 12, 15, 100], nez: "point", rouge: 0.8, plis: false, ey: -0.02, bouche: {...BOUCHES.joie.A, w: 120}, ...(pl ? {crocs: cr, larmes: 0.8, r: 60} : {})}}
	buste={<><M g={rond(2.06, 1.98, 1.12, 0.09)} m={etoffe(BLEU, 0.4)} p={[0, 1.02, 0]} />{[1, -1].map((s) => <M key={s} g={geo("oeilT", () => extr([[0.12, 0.62], [0.62, 0.98], [0.56, 0.6], [0.3, 0.46]], 0.01, ""))} m={etoffe("#ffd23a", 0.2)} p={[0, 0, 0.56]} s={[s, 1, 1]} />)}
		<Cape cle="E" l={1.7} bas={-1.7} m={etoffe(ROUGE, 0.4)} doub={etoffe("#8c1836", 0.3)} /><M g={COLROND()} m={etoffe(ROUGE, 0.5)} p={[0, 1.94, 0]} s={[1.05, 1.0, 1.12]} />{[1, -1].map((s) => <M key={s} g={geo("noeud", () => extr([[0.03, 0.05], [0.52, 0.26], [0.58, -0.2], [0.03, -0.06]], 0.06, ""))} m={etoffe(ROUGE, 0.5)} p={[0, 1.76, 0.86]} s={[s, 1, 1]} />)}<M g={rond(0.2, 0.2, 0.16, 0.06)} m={etoffe("#b01c40", 0.4)} p={[0, 1.76, 0.9]} /></>}
	pied={<Pied c="#4a9ad0" />} />;};

// ---------------------------------------------------------------- 3. le petit frère, 13 ans : tenue blanche de la secte, sabre
const BLANC = "#f4f3f1", CREME = "#ecd9a8", PALE = "#fdeee6", GRISB = "#c9ccda", SOMBRE = "#34323f";
const lisses = (): Meche[] => {
	const L: Meche[] = ([[-0.52, -0.02, 0.12], [-0.3, 0.1, 0.13], [-0.08, 0.02, 0.13], [0.16, 0.14, 0.13], [0.4, 0.04, 0.12]] as const).map(([x, y, r]) => ({a: [x * 0.6 + 0.08, 0.64, 0.3], b: [x * 1.05 + 0.04, 0.62, 0.84], c: [x * 1.12 - 0.04, y, 0.69], r, ra: 0.08, lisse: true}));
	for (const s of [-1, 1]) L.push({a: [s * 0.5, 0.5, 0.36], b: [s * 0.82, 0.1, 0.44], c: [s * 0.62, -0.46, 0.52], r: 0.13, ra: 0.07, lisse: true}, {a: [s * 0.5, 0.5, 0], b: [s * 0.9, 0.2, 0], c: [s * 0.78, -0.34, 0.1], r: 0.15, ra: 0.08, lisse: true}, {a: [s * 0.5, 0.4, -0.3], b: [s * 0.88, 0.1, -0.4], c: [s * 0.8, -0.42, -0.4], r: 0.15, ra: 0.08, lisse: true});
	L.push({a: [0.02, 0.55, 0], b: [0.02, 0.84, -0.02], c: [0.24, 0.92, 0.04], r: 0.07, ra: 0.09, lisse: true}, {a: [-0.2, 0.55, -0.1], b: [-0.26, 0.76, -0.12], c: [-0.52, 0.8, -0.2], r: 0.11, ra: 0.1, lisse: true}, {a: [0.3, 0.55, -0.1], b: [0.36, 0.76, -0.12], c: [0.6, 0.76, -0.2], r: 0.11, ra: 0.1, lisse: true});
	for (let i = 0; i < 6; i++) {const x = -0.5 + i * 0.2; L.push({a: [x * 0.8, 0.42, -0.5], b: [x * 1.1, 0.05, -0.86], c: [x * 1.2, -0.44 - 0.05 * (i % 2), -0.74], r: 0.14, ra: 0.06, lisse: true});}
	return L;
};
const Sabre: React.FC = () => <group position={[0, -0.42, 0]} rotation={[1.02, -0.42, 0]}><M g={rond(0.2, 0.24, 1.5, 0.07)} m={etoffe("#8c1f2a", 0.2)} p={[0, 0, -0.1]} /><M g={rond(0.62, 0.7, 0.1, 0.04)} m={GALON} p={[0, 0, 0.68]} /><M g={geo("lame", () => {const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(4.1, 0.24); s.lineTo(4.5, 0.54); s.quadraticCurveTo(2.2, 0.42, 0, 0.32); const g = new THREE.ExtrudeGeometry(s, {depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2}); g.translate(0, -0.16, -0.025); g.rotateY(-Math.PI / 2); return g;})} m={verni("#eaf2fb", 0.2, 1)} p={[0, 0, 0.72]} /></group>;
uni("poFrere", BLANC, BLANC);
/** Courte cape à deux pans sur les épaules, large bord crème. */
const Pelerine: React.FC = () => <>{[1, -1].map((s) => <group key={s} scale={[s, 1, 1]}><M g={geo("pelA", () => extr([[0.2, 2.02], [1.28, 2.02], [1.44, 1.2], [1.3, 0.86], [0.78, 0.8], [0.4, 1.2]], 0.05, ""))} m={etoffe(CREME, 0.3)} p={[0, 0, 0.62]} /><M g={geo("pelB", () => extr([[0.36, 2.04], [1.26, 2.04], [1.32, 1.26], [1.2, 1.0], [0.82, 0.96], [0.52, 1.28]], 0.05, ""))} m={etoffe(BLANC, 0.3)} p={[0, 0, 0.68]} /><M g={rond(0.62, 0.18, 1.5, 0.08)} m={etoffe(BLANC, 0.3)} p={[1.06, 2.02, 0]} /><M g={rond(0.12, 0.98, 1.44, 0.05)} m={etoffe(BLANC, 0.3)} p={[1.4, 1.56, 0]} r={[0, 0, 0.1]} /><M g={rond(0.14, 0.16, 1.48, 0.05)} m={etoffe(CREME, 0.3)} p={[1.45, 1.06, 0]} r={[0, 0, 0.1]} /></group>)}</>;
const Soleil: React.FC<{p: P3; r?: P3; s?: number}> = ({p, r, s = 1}) => <group position={p} rotation={r} scale={s}><M g={geo("sol", () => extr(Array.from({length: 24}, (_, i) => {const a = (i / 24) * Math.PI * 2, q = i % 2 ? 0.27 : 0.46; return [Math.sin(a) * q, Math.cos(a) * q] as [number, number];}), 0.03, ""))} m={GALON} /><M g={geo("sol2", () => new THREE.CylinderGeometry(0.17, 0.17, 0.05, 28).rotateX(Math.PI / 2))} m={etoffe("#fff7e6", 0)} p={[0, 0, 0.08]} /></group>;
export const Frere: React.FC<PP> = ({humeur = "froid", ...p}) => {const pl = humeur === "pleurs", F = formeDe(0.88, 0.95); return <CorpsP {...p} corpsK={0.88} taille={0.325} kx={0.95} modele="poFrere" manche={SOMBRE} bas={BLANC} main={PALE} poignet={etoffe(CREME, 0.3)} mBras={membreDeux("fB", SOMBRE, CREME, 0.5, F.bras * 0.88)} tientD={pl ? undefined : <Sabre />}
	v={{...sousV, peau: PALE, iris: "#f0286e", sourcil: "#a9abc0", encreSourcil: "#9a9cb4", joues: pl ? 1.2 : 0.1, bouche: pl ? BOUCHES.triste.entr : {...BOUCHES.neutre.fermee, w: 66, coin: 0}, yeux: {genre: "propre", forme: 2, ouvre: pl ? 0.3 : -0.08, colere: pl ? 0 : 0.18, r: 1.0, pente: pl ? 10 : 0, cils: 2}, trait: pl ? [-206, -44, 22, 8] : [-168, 14, 20, 10], regard: [0, 0], ombre: 0.26, coulee: pl ? 1 : 0}}
	vb={{mel: true, nom: "nina", k: 0.96, haut: pl ? 1.22 : 1.08, ouvre: pl ? 0.7 : 0.1, triste: pl ? 0.55 : 0}} va={{peau: PALE, w: 112, h: pl ? 98 : 80, b: 72, tilt: 24, dur: pl ? 0 : 0.2, iris: "#ff2f86", irisF: "#a00c48", r: 66, petite: 0.4, blanche: true, sourcil: pl ? [28, -34, 8, 100] : [30, 14, 8, 108], cSourcil: "#8a8ca6", nez: "hachures", bouche: pl ? BOUCHES.triste.entr : {...BOUCHES.neutre.fermee, w: 62, coin: 0}, cils: 2, cilsBas: 4, larmes: pl ? 1 : 0, rouge: pl ? 0.8 : 0}}
	coiffe={<M g={geoCheveux("poFrere", lisses, {front: (x) => 0.36 + 0.03 * Math.cos(x * 9), cote: -0.1, nuque: -0.36, ep: 0.09, bord: 0.05, racine: 0.05, peigne: (x, y, z) => sillons(Math.atan2(x, z + 0.18), 14, 0.011), bas: "#c6cade", haut: "#ffffff", pas: 0.022, k: 0.026, ymin: -0.9})} m={mCheveux("blanc", "#ffffff", "#f0f1fa", "#ffffff", 0.5)} />}
	buste={<><M g={rond(2.07, 1.98, 1.14, 0.07)} m={etoffe(BLANC, 0.3)} p={[0, 1.02, 0]} /><M g={rond(0.42, 1.96, 0.08, 0.03)} m={etoffe("#8c1f2c", 0.3)} p={[0, 1.0, 0.58]} /><Soleil p={[0, 1.02, 0.63]} s={0.66} /><M g={rond(1.34, 0.42, 1.22, 0.16)} m={etoffe(SOMBRE, 0.3)} p={[0, 2.0, 0]} />
		<M g={rond(2.13, 0.2, 1.2, 0.09)} m={etoffe("#d8bf8e", 0.6)} p={[0, 0.16, 0]} />{[0.14, 0.3].map((x) => <M key={x} g={rond(0.11, 0.7, 0.1, 0.045)} m={etoffe("#d8bf8e", 0.6)} p={[x - 0.6, -0.16, 0.66]} />)}<Cape cle="F" l={1.95} bas={-2.1} m={etoffe(BLANC, 0.3)} doub={etoffe("#d9d6e2", 0.3)} /><Pelerine /><Soleil p={[0, 1.5, -0.93]} r={[0.1, Math.PI, 0]} s={0.9} /></>}
	bassin={<Pans cle="pansF" bas={1.1} l={1.18} ouv={0.26} m={etoffe(BLANC, 0.3)} doub={etoffe(GRISB, 0.2)} bord={etoffe(CREME, 0.3)} />} pied={<Botte c="#e4dcc8" bord={etoffe(CREME, 0.3)} />} />;};

// ---------------------------------------------------------------- 4 et 5. la mère, puis la mère-démon (même silhouette de cheveux)
const longs = (l: number, frange: boolean) => (): Meche[] => {
	const L: Meche[] = [], chaine = (x: number, z: number, sx: number, r: number) => {let a: P3 = [x * 0.75, 0.4, z * 0.75]; const n = Math.ceil(l / 0.55); for (let i = 0; i < n; i++) {const y0 = 0.2 - (i * l) / n, c: P3 = [x * (1.02 + 0.06 * i) + sx * 0.05 * (i % 2 ? 1 : -1), y0 - l / n, z * (1 - 0.05 * i)]; L.push({a, b: [x * 1.12, y0, z * 1.06], c, r, ra: i ? r * 0.98 : r * 0.6, ...(i < n - 1 ? {} : {lisse: true})}); a = [c[0], c[1] + 0.14, c[2]];}};
	for (const s of [-1, 1]) {chaine(s * 0.7, 0.34, s, 0.13); chaine(s * 0.76, 0.02, -s, 0.15); chaine(s * 0.72, -0.34, s, 0.15);}
	for (const x of [-0.5, -0.25, 0, 0.25, 0.5]) chaine(x, -0.72, x > 0 ? 1 : -1, 0.15);
	if (frange) L.push({a: [0.18, 0.62, 0.35], b: [-0.12, 0.72, 0.86], c: [-0.56, 0.12, 0.66], r: 0.15, ra: 0.09, lisse: true}, {a: [0.18, 0.62, 0.4], b: [-0.3, 0.6, 0.8], c: [-0.66, -0.12, 0.54], r: 0.13, ra: 0.08, lisse: true}, {a: [0.2, 0.62, 0.35], b: [0.42, 0.7, 0.8], c: [0.62, 0.1, 0.62], r: 0.13, ra: 0.08, lisse: true}, {a: [0.14, 0.62, 0.4], b: [0.02, 0.62, 0.86], c: [-0.2, 0.2, 0.7], r: 0.11, ra: 0.07, lisse: true});
	return L;
};
const chLongs = (k: string, l: number, bas: string, haut: string, frange = true) => geoCheveux("poL" + k, longs(l, frange), {front: (x) => 0.4 - 0.05 * Math.abs(x), cote: -0.2, nuque: -0.5, ep: 0.1, bord: 0.05, racine: 0.05, peigne: (x, y, z) => sillons(Math.atan2(x - 0.1, z + 0.18), 13, 0.012), bas, haut, pas: 0.026, k: 0.04, ymin: -0.35 - l});
const JPALE = "#f4e59c", ROSE = "#ee7f9c", JEAN = "#5b84b8";
uni("poMere", JPALE, JEAN);
export const Mere: React.FC<PP> = (p) => <CorpsP {...p} corpsK={1.0} taille={0.335} kx={0.88} modele="poMere" manche={JPALE} bas={JEAN} main="#f9ddc6" poignet={etoffe("#e6d27c", 0.5)}
	v={{...sousV, peau: "#f9ddc6", iris: "#a83c44", sourcil: "#4a2836", encreSourcil: "#4a2836", joues: 1.2, levres: "#d8757a", bouche: {...BOUCHES.neutre.fermee, w: 104, coin: 26, haut: 0, bas: 0}, yeux: {genre: "propre", forme: 3, ouvre: 0.18, r: 1.06, pente: 6, cils: 2}, trait: [-196, -14, 18, 18], regard: [0, 0], ombre: 0.27}}
	vb={{nom: "directrice", k: 0.96, haut: 1.42, ouvre: 0.95, triste: 0.5, iris: "gemme"}} va={{peau: "#f9ddc6", w: 104, h: 92, b: 78, tilt: 10, iris: "#b8444e", irisF: "#54141e", r: 66, sourcil: [36, -8, 9, 108], cSourcil: "#4a2836", nez: "point", bouche: {...BOUCHES.neutre.fermee, w: 104, coin: 26, haut: 0, bas: 0}, levres: "rgba(216,110,120,0.28)", cils: 3, cilsBas: 2, rouge: 0.6}}
	coiffe={<M g={chLongs("mere", 1.0, "#38202c", "#6e4256")} m={mCheveux("prune", "#c08aa0", "#4c2a3a", "#a8788c", 0.48)} />}
	buste={<><M g={rond(2.05, 1.98, 1.12, 0.1)} m={etoffe(JPALE, 0.5)} p={[0, 1.02, 0]} /><M g={rond(1.5, 0.16, 1.2, 0.07)} m={etoffe("#e6d27c", 0.5)} p={[0, 1.99, 0]} />{/* tablier rose */}<M g={geo("bav", () => extr([[-0.74, 0.0], [-0.6, 1.56], [0.6, 1.56], [0.74, 0.0]], 0.04, ""))} m={etoffe(ROSE, 0.4)} p={[0, 0, 0.56]} />{[1, -1].map((s) => <M key={s} g={rond(0.17, 0.6, 1.26, 0.05)} m={etoffe(ROSE, 0.4)} p={[s * 0.52, 1.76, 0]} />)}<M g={rond(2.12, 0.18, 1.2, 0.05)} m={etoffe("#d8627e", 0.4)} p={[0, 0.1, 0]} /><M g={rond(0.62, 0.36, 0.06, 0.03)} m={etoffe("#f5a0b6", 0.4)} p={[0, 0.62, 0.64]} /><group position={[0, 0.12, -0.64]}>{[1, -1].map((s) => <M key={s} g={rond(0.44, 0.3, 0.1, 0.05)} m={etoffe(ROSE, 0.4)} p={[s * 0.26, 0, 0]} r={[0, 0, s * 0.3]} />)}</group></>}
	bassin={<Pans cle="tabl" bas={0.95} l={1.2} ouv={2.55} m={etoffe(ROSE, 0.4)} doub={etoffe("#d8627e", 0.3)} />} pied={<Pied c="#f2ece4" />} />;
/** Corne enroulée, annelée. */
export const corne = () => {
	const N = 150, Q = 20, pos: number[] = [], ix: number[] = [], C = (t: number) => {return new THREE.Vector3(0.62 * Math.sin(t * 2.5), 1.32 * t, 0.1 - 0.42 * Math.sin(t * 2.2));};
	for (let i = 0; i <= N; i++) {const t = i / N, p = C(t), d = C(Math.min(1, t + 0.01)).sub(C(Math.max(0, t - 0.01))).normalize(), u = new THREE.Vector3().crossVectors(d, new THREE.Vector3(1, 0, 0.01)).normalize(), v = new THREE.Vector3().crossVectors(u, d), r = 0.23 * Math.pow(1 - t, 0.62) * (1 + 0.09 * Math.abs(Math.sin(t * 34))) + 0.004; for (let j = 0; j < Q; j++) {const a = (j / Q) * Math.PI * 2, q = p.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r); pos.push(q.x, q.y, q.z);}}
	for (let i = 0; i < N; i++) for (let j = 0; j < Q; j++) {const a = i * Q + j, b = i * Q + ((j + 1) % Q); ix.push(a, b, a + Q, b, b + Q, a + Q);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
// ---------------------------------------------------------------- 6. le capitaine : un géant, un seul œil
const arriere = (): Meche[] => {
	const L: Meche[] = [];
	for (const s of [-1, 1]) L.push({a: [s * 0.56, 0.4, 0.3], b: [s * 0.74, 0.44, 0.0], c: [s * 0.7, 0.3, -0.66], r: 0.11, ra: 0.08, lisse: true}, {a: [s * 0.58, 0.2, 0.14], b: [s * 0.76, -0.1, 0.06], c: [s * 0.72, -0.72, 0.16], r: 0.09, ra: 0.06, lisse: true}, {a: [s * 0.58, 0.2, -0.2], b: [s * 0.78, -0.1, -0.26], c: [s * 0.76, -0.8, -0.2], r: 0.12, ra: 0.08, lisse: true});
	for (let i = 0; i < 6; i++) {const x = -0.5 + i * 0.2; L.push({a: [x, 0.5, -0.5], b: [x * 1.05, 0.0, -0.8], c: [x * 1.1, -0.62 - 0.08 * (i % 2), -0.7], r: 0.13, ra: 0.1, lisse: true});}
	return L;
};
const CARB = "#dcb28f";
uni("poCap", NUIT, NUIT);
/** Une coque de manteau en plaques droites (dos, flancs, deux devants) entre deux hauteurs ; `o` = demi-ouverture du devant, `e` = épaisseur en plus. */
const Coque: React.FC<{y0: number; y1: number; o: number; m: THREE.Material; e?: number; l?: number; pr?: number}> = ({y0, y1, o, m, e = 0, l = 2.1, pr = 1.2}) => {const h = y1 - y0, y = (y0 + y1) / 2, b = 0.12 + e, d = l / 2 - o; return <><M g={rond(l + e, h, b, 0.03)} m={m} p={[0, y, -pr / 2]} />{[1, -1].map((s) => <group key={s}><M g={rond(b, h, pr + e, 0.03)} m={m} p={[s * (l / 2 - 0.02), y, 0]} /><M g={rond(d + e, h, b, 0.03)} m={m} p={[s * (o + d / 2), y, pr / 2]} /></group>)}</>;};
/** Grand col relevé d'une seule pièce : il part du bas du revers, monte jusqu'à la mâchoire et s'évase tout autour de la nuque. */
const colLarge = () => {
	const n = 120, q = 12, R = 2 * q + 2, pos: number[] = [], uv: number[] = [], ix: number[] = [], a0 = 0.72, sup = (a: number, rx: number, rz: number): [number, number] => {const x = Math.sin(a), z = Math.cos(a), f = 1 / Math.pow(Math.pow(Math.abs(x), 4.5) + Math.pow(Math.abs(z), 4.5), 1 / 4.5); return [x * f * rx, z * f * rz];};
	// une seule peau fermée : l'extérieur monte, le bord s'arrondit, l'intérieur redescend (le contour noir n'en suit donc que le bord)
	for (let j = 0; j < R; j++) for (let i = 0; i <= n; i++) {const ext = j <= q, k = ext ? j / q : (R - 1 - j) / q, d = ext ? 0 : 0.09, t = i / n, a = a0 + t * (Math.PI * 2 - 2 * a0), u = Math.min(1, Math.sin(Math.PI * t) * 2.6), c = u * u * (3 - 2 * u), [x0, z0] = sup(a, 0.95 - d, 0.62 - d), [x1, z1] = sup(a, 0.98 + 0.2 * c - d, 0.64 + 0.2 * c - d), g = Math.pow(k, 1.2); pos.push(x0 + (x1 - x0) * g, 1.92 + (0.12 + 0.62 * c) * k, z0 + (z1 - z0) * g); uv.push(t * 5, k);}
	for (let j = 0; j < R - 1; j++) for (let i = 0; i < n; i++) {const a = j * (n + 1) + i, b = a + n + 1; ix.push(a, a + 1, b, b, a + 1, b + 1);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
const CACHE = () => {const n = verni("#17161d", 0.5, 0.5); return <><M g={geo("cacheO", () => extr([[-0.21, 0.2], [0.2, 0.17], [0.19, -0.14], [0.12, -0.2], [-0.13, -0.18], [-0.21, -0.12]], 0.02, ""))} m={n} p={[-0.23, 0.05, 0.6]} />{([[0.29, 0.17, 0.615, 0.66, -0.03], [0.27, -0.2, 0.615, 0.72, -0.2], [-0.53, 0.2, 0.615, 0.18, 0]] as const).map(([x, y, z, l, a], i) => <M key={i} g={rond(l, 0.055, 0.03, 0.014)} m={n} p={[x, y, z]} r={[0, 0, a]} />)}{([[1, 0.16], [1, -0.28], [-1, 0.2]] as const).map(([s, y], i) => <M key={i} g={rond(0.03, 0.055, 0.9, 0.014)} m={n} p={[s * 0.615, y, 0.16]} />)}</>;};
export const Capitaine: React.FC<PP> = (p) => {const n = etoffe(NUIT, 0.3), F = formeDe(1.26, 1.16), REV = etoffe("#5b5650", 0.3), CH = etoffe("#f4f4f8", 0.2), PAN = "#2c2b38"; return <CorpsP {...p} corpsK={1.26} taille={0.37} kx={1.16} modele="poCap" manche={NUIT} bas={PAN} main={CARB} poignet={mCyan()} mBras={membreBandes("cB", NUIT, F.bras * 0.88, [[0.4, 0.15], [0.87, 0.15]])} mTorse={CH}
	v={{...sousV, peau: CARB, iris: "#1fa08e", sourcil: "#b9b6bc", encreSourcil: "#a5a2aa", joues: 0.2, ride: true, bouche: {...BOUCHES.neutre.fermee, w: 118, coin: -8, trait: 1.2}, yeux: {genre: "biblio", nom: "come", k: 1.0, haut: 1.05, ouvre: 0.5, colere: 0.3}, trait: [-140, 30, 40, 6], regard: [0, 0]}}
	va={{peau: CARB, w: 112, h: 62, b: 50, tilt: 20, dur: 0.4, iris: "#22b8a0", irisF: "#0c4a44", r: 42, ex: 0.24, ey: 0.02, sourcil: [16, 22, 20, 124], cSourcil: "#8f8c96", nez: "trait", bouche: {...BOUCHES.neutre.fermee, w: 120, coin: -6, trait: 1.1}, rides: true, cache: true, barbe: "#c3bdbd"}} vb={{mel: true, nom: "kael", k: 0.9, haut: 1.05, ouvre: 0.1, colere: 0.25, iris: "sobre"}}
	coiffe={<><M g={geoCheveux("poCap2", arriere, {front: (x) => 0.45 - 0.05 * Math.max(0, 1 - Math.abs(x) * 6) + 0.03 * Math.abs(x), cote: 0.02, nuque: -0.45, ep: 0.1, bord: 0.05, racine: 0.08, peigne: (x) => sillons(x * 1.6, 13, 0.008), bas: "#9d9aa2", haut: "#f2eff0", pas: 0.024, k: 0.03, ymin: -1.0})} m={mCheveux("acier", "#ffffff", "#d3ced2", "#ffffff", 0.66)} /><CACHE /></>}
	buste={<>{/* chemise blanche ouverte au col, boutons, ceinture */}
		<M g={rond(1.9, 1.96, 1.06, 0.06)} m={CH} p={[0, 1.02, 0]} /><M g={geo("peauC2", () => extr([[-0.3, 1.98], [0.3, 1.98], [0, 1.34]], 0.01, ""))} m={etoffe(CARB, 0, 0.62)} p={[0, 0, 0.5]} /><M g={rond(0.13, 1.2, 0.03, 0.01)} m={etoffe("#e2e2ec", 0.2)} p={[0.02, 0.72, 0.545]} />{[1.12, 0.84, 0.56, 0.3].map((y) => <M key={y} g={SPH} m={etoffe("#8f8f9e", 0)} p={[0.02, y, 0.57]} s={[0.034, 0.034, 0.02]} />)}
		{[1, -1].map((s) => <M key={s} g={geo("colC2", () => extr([[0.07, 1.6], [0.32, 2.03], [0.56, 2.03], [0.56, 1.72], [0.36, 1.4]], 0.02, ""))} m={etoffe("#ffffff", 0.2)} p={[0, 0, 0.555]} s={[s, 1, 1]} />)}
		<M g={rond(1.94, 0.2, 1.1, 0.03)} m={etoffe("#17161d", 0)} p={[0, 0.1, 0]} /><M g={rond(0.26, 0.17, 0.05, 0.02)} m={verni("#b9bcc6", 0.3, 0.8)} p={[0, 0.1, 0.56]} />
		{/* manteau porté ouvert */}
		<Coque y0={0.02} y1={2.02} o={0.6} m={n} /><Coque y0={0.42} y1={0.78} o={0.6} m={mCyan()} e={0.03} /><Coque y0={0.54} y1={0.66} o={0.6} m={mArg()} e={0.05} />
		{[1, -1].map((s) => <M key={s} g={geo("revers", () => extr([[0.6, 1.98], [1.0, 1.98], [1.02, 1.5], [0.86, 1.42], [0.9, 1.3], [0.62, 0.92]], 0.03, ""))} m={REV} p={[0, 0, 0.66]} s={[s, 1, 1]} />)}
		<M g={geo("colL", colLarge)} m={DS(REV)} />
		<Embleme p={[0.86, 1.06, 0.68]} s={0.3} /><Embleme p={[0, 1.3, -0.68]} r={[0, Math.PI, 0]} s={0.95} /></>}
	bassin={<><Coque y0={0.95} y1={2.06} o={0.68} m={n} l={2.16} pr={1.26} /><Coque y0={1.06} y1={1.36} o={0.68} m={mCyan()} e={0.03} l={2.16} pr={1.26} /><Coque y0={1.16} y1={1.26} o={0.68} m={mArg()} e={0.05} l={2.16} pr={1.26} /></>} pied={<Pied c="#17161d" pantalon={PAN} />} />;};

// ---------------------------------------------------------------- 7. la femme de la secte ; 8. l'homme en blanc
uni("poFemme", BLANC, BLANC);
/** Couronne d'or portée trop bas : elle lui cache les yeux. */
const Couronne = () => {const m = verni("#f7dc3c", 0.22, 1), D: [number, number][] = [[-0.74, -0.2], [0.74, -0.2], [0.74, 0.3], [0.5, 0.14], [0.27, 0.36], [0, 0.15], [-0.27, 0.36], [-0.5, 0.14], [-0.74, 0.3]]; return <group position={[0, 0.16, 0]} rotation={[0.1, 0, 0.09]}>{[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}><M g={geo("cour", () => extr(D, 0.03, ""))} m={m} p={[0, 0, 0.7]} /><M g={rond(1.54, 0.07, 0.06, 0.02)} m={verni("#8f7414", 0.3, 0.8)} p={[0, -0.18, 0.75]} /></group>)}</group>;};
const chignonFou = (): Meche[] => {const L: Meche[] = []; for (let i = 0; i < 9; i++) {const a = (i / 9) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); L.push({a: [x * 0.1, 0.6, z * 0.1 - 0.05], b: [x * 0.38, 1.0 + 0.08 * (i % 3), z * 0.36 - 0.05], c: [x * (0.46 + 0.12 * (i % 2)), 0.8 + 0.2 * (i % 3), z * 0.5 - 0.05], r: 0.13, ra: 0.08, lisse: true});} for (const s of [-1, 1]) L.push({a: [s * 0.56, 0.2, 0.4], b: [s * 0.7, -0.1, 0.5], c: [s * 0.6, -0.62, 0.54], r: 0.06, ra: 0.04, lisse: true}); return L;};
const LAIT = "#fdeee8", ROBE = "#dfe5f4";
export const Femme: React.FC<PP> = (p) => {const F = formeDe(1.08, 0.84); return <CorpsP {...p} corpsK={1.08} taille={0.35} kx={0.84} modele="poFemme" manche={LAIT} bas={LAIT} main={LAIT} poignet={etoffe(BLANC, 0.4)} mBras={membreDeux("gB", LAIT, ROBE, 0.44, F.bras * 0.88)}
	v={{...sousV, peau: LAIT, iris: "#c89a1e", sourcil: LAIT, encreSourcil: LAIT, joues: 0.2, bouche: BOUCHES.joie.A, yeux: {genre: "biblio", nom: "directrice", k: 0.6, haut: 1, ouvre: 0.4}, trait: [0, 0, 0, 0], regard: [0, 0]}}
	va={{peau: LAIT, w: 60, h: 30, b: 20, tilt: 0, iris: "#000", irisF: "#000", r: 10, sourcil: [0, 0, 2, 40], nez: "point", bouche: {...BOUCHES.joie.A, w: 190}, encre: "#1a1626"}}
	coiffe={<><M g={geoCheveux("poFemme", chignonFou, {front: () => 0.42, cote: 0.0, nuque: -0.3, ep: 0.06, bord: 0.05, racine: 0.05, peigne: (x, y, z) => sillons(Math.atan2(x, z), 13, 0.012), bas: "#c9c2c8", haut: "#fffdf8", pas: 0.026, k: 0.03, ymin: -0.95})} m={mCheveux("lait", "#ffffff", "#f1ecec", "#ffffff", 1.1)} /><Couronne /></>}
	buste={<><M g={geo("robeF", () => extr([[-1.02, 0], [1.02, 0], [1.02, 1.1], [0.62, 2.0], [-0.62, 2.0], [-1.02, 1.1]], 1.12, "").translate(0, 0, -0.56))} m={etoffe(ROBE, 0.3)} p={[0, 0.02, 0]} /><M g={rond(1.3, 0.2, 1.24, 0.08)} m={etoffe(ROBE, 0.3)} p={[0, 1.94, 0]} /><M g={rond(1.34, 0.07, 1.28, 0.03)} m={GALON} p={[0, 1.84, 0]} /><Soleil p={[0.3, 0.6, 0.63]} s={1.1} />{[1, -1].map((s) => <group key={s} position={[s * 1.22, 0.78, 0]} rotation={[0, 0, s * 0.12]}><M g={rond(0.78, 0.36, 1.2, 0.16)} m={etoffe(ROBE, 0.4)} /></group>)}<M g={rond(2.08, 0.14, 1.18, 0.05)} m={GALON} p={[0, 0.06, 0]} /></>}
	bassin={<Jupe cle="jFem" bas={0.12} l={1.56} m={etoffe(ROBE, 0.3)} bord={GALON} n={11} />} pied={<Pied c="#c8a040" />} />;};
const capuche = () => mailler((x, y, z) => {
	const b = (dx: number, dy: number, dz: number, a: number, h: number, r: number) => {const q = [Math.abs(dx) - a + r, Math.abs(dy) - h + r, Math.abs(dz) - a + r]; return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(q[0], q[1], q[2]), 0) - r;};
	const ext = b(x, y - 0.06, z + 0.04, 0.83, 0.9, 0.5) + 0.014 * Math.cos(Math.atan2(x, z) * 9 + y * 2) * borne(-y * 1.6) * borne((0.3 - z) * 3);
	const creux = b(x, y + 0.1, z, 0.7, 0.82, 0.3), trou = b(x, y + 0.16, z - 0.9, 0.53 - 0.12 * borne(y * 1.6), 0.62, 0.32);
	return Math.max(ext, -Math.min(creux, trou), -0.8 - y);
}, [-1.0, -0.95, -1.0], [1.0, 1.1, 1.0], 0.026);
uni("poHomme", BLANC, BLANC);
export const Homme: React.FC<PP> = (p) => <CorpsP {...p} corpsK={1.14} taille={0.35} modele="poHomme" manche={BLANC} bas={BLANC} main="#e9e4ea" poignet={GALON}
	v={{...sousV, peau: "#241c33", iris: "#8fe0ff", sourcil: "#241c33", encreSourcil: "#241c33", joues: 0, bouche: {...BOUCHES.neutre.fermee, w: 96, coin: -6}, sansBouche: true, yeux: {genre: "biblio", nom: "fig7", k: 1.0, haut: 1.0, ouvre: 0.4, colere: 0.3}, trait: [-140, 24, 26, 4], regard: [0, 0]}}
	va={{peau: "#1f1830", w: 96, h: 46, b: 36, tilt: 22, dur: 0.45, iris: "#aef0ff", irisF: "#3aa0e0", r: 34, blanche: true, sourcil: [0, 0, 1, 20], encre: "#1f1830", cSourcil: "#1f1830", nez: "rien"}}
	coiffe={<><M g={geo("capuche", capuche)} m={etoffe(BLANC, 0.4)} /></>}
	buste={<><M g={rond(2.07, 1.98, 1.14, 0.09)} m={etoffe(BLANC, 0.3)} p={[0, 1.02, 0]} /><M g={rond(0.5, 1.4, 0.08, 0.03)} m={etoffe(GRISB, 0.3)} p={[0, 0.8, 0.57]} /><M g={rond(2.36, 0.44, 1.56, 0.12)} m={etoffe(BLANC, 0.3)} p={[0, 1.84, 0.02]} /><M g={rond(2.4, 0.08, 1.6, 0.03)} m={GALON} p={[0, 1.64, 0.02]} /><Soleil p={[0, 0.98, 0.63]} s={0.95} /><M g={rond(2.12, 0.18, 1.2, 0.05)} m={GALON} p={[0, 0.1, 0]} /></>}
	bassin={<Jupe cle="jHom" bas={0.12} l={1.5} m={etoffe(BLANC, 0.3)} bord={GALON} n={8} />} pied={<Pied c="#3a3548" />} />;

// ---------------------------------------------------------------- 9. la voisine ; 10. le monstre
uni("poVois", "#fff2dc", "#5a5470");
const chignon = (): Meche[] => [-0.42, -0.14, 0.14, 0.42].map((x) => ({a: [x * 0.4, 0.62, 0.42], b: [x * 1.2, 0.78, 0.74], c: [x * 1.5, 0.3, 0.6], r: 0.13, ra: 0.08, lisse: true}));
export const Voisine: React.FC<PP> = (p) => <CorpsP {...p} corpsK={0.95} taille={0.33} kx={1.08} modele="poVois" manche="#fff2dc" bas="#e8b795" main="#e8b795" poignet={etoffe("#f0dcb8", 0.3)}
	v={{...sousV, peau: "#e8b795", iris: "#4a8a5a", sourcil: "#8a8290", encreSourcil: "#7a7280", joues: 1, ride: true, levres: "#b85a5a", bouche: BOUCHES.mefiant.fermee, yeux: {genre: "biblio", nom: "milo", k: 1.0, haut: 1.05, ouvre: 0.55, colere: 0.35, pente: -4, cils: 0.6}, trait: [-160, 34, 22, 12], regard: [0.25, 0]}}
	va={{peau: "#e8b795", w: 92, h: 62, b: 46, tilt: 14, dur: 0.35, iris: "#4fae6a", irisF: "#1c4a30", r: 44, regard: [0.25, 0], sourcil: [24, 30, 12, 104], cSourcil: "#7a7280", nez: "trait", bouche: BOUCHES.mefiant.fermee, levres: "rgba(184,70,80,0.6)", cils: 1, rides: true, plis: true}}
	coiffe={<><M g={geoCheveux("poVois", chignon, {front: (x) => 0.42 - 0.08 * Math.abs(x), cote: 0.0, nuque: -0.28, ep: 0.09, bord: 0.05, racine: 0.06, peigne: (x, y, z) => sillons(Math.atan2(x, y + 0.2), 12, 0.013), bas: "#8a8496", haut: "#d6d2dc", pas: 0.026, k: 0.035})} m={mCheveux("gris", "#ffffff", "#aaa4b6", "#f2eef6", 0.5)} /><M g={geo("chig", () => mailler((x, y, z) => Math.hypot(x, y, z * 1.1) - 0.36 - 0.02 * Math.cos(Math.atan2(y, x) * 3 + Math.hypot(x, y) * 22), [-0.5, -0.5, -0.5], [0.5, 0.5, 0.5], 0.03))} m={etoffe("#b4aec0", 0.3)} p={[0, 0.98, -0.3]} />{[-1, 1].map((s) => <M key={s} g={SPH} m={LAITON} p={[s * 0.68, -0.22, 0.04]} s={0.07} />)}</>}
	buste={<><M g={rond(1.3, 1.94, 0.1, 0.04)} m={etoffe("#fff2dc", 0.2)} p={[0, 1.02, 0.5]} />{[1, -1].map((s) => <group key={s} scale={[s, 1, 1]}><M g={geo("gilV", () => extr([[0.16, 0.0], [0.16, 0.8], [0.58, 2.0], [0.97, 2.0], [1.0, 1.2], [1.02, 0.0]], 0.06, ""))} m={etoffe("#7a4aa0", 0.4)} p={[0, 0, 0.53]} /><M g={rond(0.1, 2.0, 1.18, 0.045)} m={etoffe("#7a4aa0", 0.4)} p={[1.003, 1.0, 0]} /></group>)}{[0.64, 0.24].map((y) => <Bouton key={y} p={[0, y, 0.64]} r={0.08} />)}<M g={rond(2.08, 2.0, 0.12, 0.05)} m={etoffe("#7a4aa0", 0.4)} p={[0, 1.0, -0.56]} /><M g={rond(1.44, 0.3, 1.24, 0.12)} m={etoffe("#fff2dc", 0.4)} p={[0, 1.98, 0]} /><M g={rond(0.3, 0.26, 0.12, 0.05)} m={verni("#c04a5a", 0.3, 0.8)} p={[0, 1.9, 0.64]} /></>}
	bassin={<Jupe cle="jVoi" bas={0.55} l={1.28} m={etoffe("#5a5470", 0.3)} />} pied={<Pied c="#4a3a34" />} />;
