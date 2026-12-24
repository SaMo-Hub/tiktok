// « L'Ordre de Yomi » (a62, 24/12/2026, v3 : « un peu en chevalier du Moyen Âge stylisé ») : église de chevaliers. Une seule couleur pour tous, un emblème
// repris partout (porte d'église en ogive), une silhouette par rang. Pièces de vrais chevaliers : surcot fendu, mantelet dentelé, gambison matelassé,
// Rendu : style doux sans contour, yeux de l'ancien style. Tenues blanches, accent bleu (demande de Sacha du 24/12).
// épaulières à lames, gorgerin, gantelets, guimpe et étole. Dessins originaux. Images : 0 face, 1 dos, 2 trois quarts.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {BOUCHES} from "./EssaiDouxBouches";
import {sillons} from "./EssaiDouxPersos";
import {usePret4} from "./EssaiDouxPerso4";
import {LumDoux, Plan, RenduDoux} from "./EssaiDouxRendu";
import {Ciel, rond} from "./EssaiDouxRue";
import {boite, cone, geoCheveux, mailler, Meche, smax, smin} from "./EssaiDouxSdf";
import {Botte, etoffe, extr, M, uni, verni, Visage} from "./EssaiDouxTroupe";
import {Contour4} from "./Contour4";
import {CorpsP, mCheveux, PP} from "./PompiersPersos";
import {Cel, OeilB, StyleP, VisageA, YeuxP} from "./PompiersStyle";
import {Forme, PoseS} from "./Silhouette";
import {memo, toile} from "./StylesEssai";
import {BATTANT, ecailles, frise, GOUTTE, poser} from "./YomiLogo";
import {bande, coudre, jambe, lerp, liss, manche, morceau, P3, Pan, Piece, Profil, Surf, vetement} from "./TissuYomi";

export const geo = (k: string, f: () => THREE.BufferGeometry) => memo("ym" + k, f), piece = (k: string, f: () => Piece) => memo("ymP" + k, f);
// tenues blanches, accent bleu (l'eau) : doublures, galons, emblème et étole ; bleu nuit pour les dessous et les cuirs, acier clair
const BLANC = "#e9edf4", BLEU = "#2467b8", NUIT = "#26304a", LINGE = "#eff1f5", ACIER = "#b9c5d6", CUIR = "#33405e", PEAU = "#f6cbab", PANT = "#303b57", NOIR = NUIT;
export const mS = etoffe(BLANC, 0.3), mD = etoffe(BLEU, 0.3), mN = etoffe(NUIT, 0.2), mO = etoffe(LINGE, 0.3), mB = etoffe(BLEU, 0.2, 0.7), mP = etoffe(PANT, 0.2), mA = verni(ACIER, 0.28, 0.8), mAs = verni("#8794a8", 0.28, 0.8), mCuir = verni(CUIR, 0.4, 0.5);
uni("ymCorps", NOIR, NOIR);

/** Version « blason » : les morceaux du signe (YomiLogo) couvrent les tenues. */
export const Blason = React.createContext(false);
type Dessin = (g: CanvasRenderingContext2D, W: number, H: number) => void;
const peinte = (k: string, W: number, H: number, f: Dessin, fond = BLANC) => memo("ymPe" + k, () => {const m = (etoffe("#ffffff", 0.3) as THREE.MeshPhysicalMaterial).clone(); m.map = toile("ymPeT" + k, W, H, (g) => {g.fillStyle = fond; g.fillRect(0, 0, W, H); f(g, W, H);}); m.map.anisotropy = 8; return m;});
/** Motif du surcot : `y` = hauteur dans le repère du buste, `s` = demi-hauteur ; posé devant (à cheval sur la couture) et derrière. */
const PX = 740, surc = (bas: number) => ({W: 4096, H: Math.round((2.13 - bas) * SY * PX), y: (y: number) => (2.13 - y) * SY * PX});
/** Proportions Roblox d'origine (choix de Sacha, 24/12) : 3,7 têtes, bras aussi épais que les jambes. */
export const F: Forme = {jambe: 1.6, buste: 1.6, bras: 1.62, large: 1.6, prof: 0.8, ej: 0.78, eb: 0.76, main: 0.8, botte: 0.8}, SX = F.large / 2, SY = F.buste / 2, SZ = F.prof;
/** Passe du repère du buste aux unités du corps. */
export const Brut: React.FC<{children: React.ReactNode; bassin?: boolean}> = ({children, bassin}) => bassin ? <group scale={[1 / SX, 2 / F.jambe, 1 / SZ]} position={[0, 2, 0]}>{children}</group> : <group scale={[1 / SX, 1 / SY, 1 / SZ]}>{children}</group>;
export const T: React.FC<{k: string; S: () => Surf; m: THREE.Material; d?: THREE.Material | null; nu?: number; nv?: number; ep?: number; axe?: [number, number]}> = ({k, S, m, d = mD, nu = 200, nv = 60, ep = 0.045, axe}) => {const p = piece(k, () => coudre(S(), nu, nv, ep, axe)); return <><M g={p.ext} m={m} />{d && <M g={p.int} m={d} />}</>;};

// ---------------------------------------------------------------- pièces
/** Emblème de l'Ordre : une porte d'église en ogive, deux battants entrouverts. */
const OGIVE: [number, number][] = [[0.07, -0.8], [0.5, -0.8], [0.5, 0.02], [0.45, 0.28], [0.32, 0.54], [0.07, 0.86]];
const CADRE = (): [number, number][] => {const e = (k: number): [number, number][] => [[0.5 + k, -0.8], [0.5 + k, 0.04], [0.44 + k * 0.95, 0.34], [0.28 + k * 0.7, 0.64], [0, 0.94 + k * 1.3]], m = (L: [number, number][]) => [...L, ...L.slice(0, -1).reverse().map(([x, y]) => [-x, y] as [number, number])]; return [...m(e(0.24)), ...m(e(0.12)).reverse()];};
export const contour = (d: string, n = 90): [number, number][] => {const e = document.createElementNS("http://www.w3.org/2000/svg", "path"); e.setAttribute("d", d); const L = e.getTotalLength(); return Array.from({length: n}, (_, i) => {const q = e.getPointAtLength((i / n) * L); return [q.x, q.y];});};
const Signe: React.FC<{p: P3; r?: P3; s: number; m: THREE.Material; brut?: boolean}> = ({p, r, s, m, brut}) => <group position={p} rotation={r} scale={brut ? s : [s / SX, s / SY, s / SZ]}>{[-1, 1].map((k) => <M key={k} g={geo("sigB", () => extr(contour(BATTANT), 0.07, ""))} m={m} s={[k, 1, 1]} />)}<M g={geo("sigG", () => extr(contour(GOUTTE, 50), 0.07, ""))} m={m} /></group>;
export const Porte: React.FC<{p: P3; r?: P3; s: number; m?: THREE.Material; brut?: boolean}> = ({p, r, s, m = mB, brut}) => React.useContext(Blason) ? <Signe p={p} r={r} s={s} m={m} brut={brut} /> : <group position={p} rotation={r} scale={brut ? s : [s / SX, s / SY, s / SZ]}><M g={geo("cad", () => extr(CADRE(), 0.05, ""))} m={m} />{[-1, 1].map((k) => <group key={k} position={[k * 0.5, 0, 0.02]} rotation={[0, k * 0.5, 0]} scale={[k, 1, 1]}><group position={[-0.5, 0, 0]}><M g={geo("ogv", () => extr(OGIVE, 0.04, ""))} m={m} /></group></group>)}</group>;
export const K0 = (bas: number, l: number, ep = 1.03): Profil => [[2.13, 0.6, 0.42, 0], [2.06, 0.9, 0.53, 0], [1.9, ep, 0.57, 0.002], [1.1, 1.04, 0.6, 0.01], [0.3, 1.07, 0.63, 0.018], [-0.6, lerp(1.08, l, 0.5), 0.78, 0.075], [bas, l, l * 0.78, 0.115]];
/** Surcot de chevalier : sans manches, fendu devant sous la ceinture, bordé d'os. */
export const Surcot: React.FC<{k: string; bas: number; l: number; n?: number; fente?: number; dents?: [number, number]; dessin?: Dessin | false}> = ({k, bas, l, n = 10, fente = 0.34, dents, dessin}) => {
	const o: Pan = {K: K0(bas, l), n, dents, g: (q) => 0.01 + fente * liss(0.48, 1, q), d: (q) => 0.01 + fente * liss(0.48, 1, q)}, S = vetement(o), m = dessin ? peinte(k, 4096, surc(bas).H, dessin) : mS;
	return <><T k={k} S={() => S} m={m} nu={300} nv={84} /><T k={k + "o"} S={() => morceau(S, 0.03, 0.97, 0.925, 0.945)} m={mB} d={null} nu={300} nv={4} ep={0.06} />{[[0.022, 0.03], [0.97, 0.978]].map(([a, b]) => <T key={a} k={k + "f" + a} S={() => morceau(S, a, b, 0.54, 0.945)} m={mB} d={null} nu={4} nv={50} ep={0.06} />)}</>;
};
/** Mantelet : couvre épaules et haut des bras, ourlet découpé en ogives. */
export const Mantelet: React.FC<{k: string; bas?: number; l?: number; dents?: [number, number]; m?: THREE.Material; bord?: THREE.Material}> = ({k, bas = 1.24, l = 2.34, dents = [14, 0.3], m, bord = mB}) => {const b = React.useContext(Blason), mm = m ?? (b ? peinte(k, 4096, 460, (g, W, H) => ecailles(g, 0, W, H * 0.36, H * 0.86, 24, BLEU, BLANC)) : mS), S = vetement({K: [[2.07, 0.66, 0.5, 0], [2.09, 1.12, 0.66, 0], [2.08, 2.0, 0.76, 0.005], [1.8, 2.22, 0.84, 0.02], [bas, l, 0.92, 0.055]], n: 9, r: 0.34, g: () => 0, d: () => 0, dents}); return <><T k={k} S={() => S} m={mm} nu={336} nv={50} /><T k={k + "o"} S={() => morceau(S, 0, 1, 0.84, 0.89)} m={bord} d={null} nu={336} nv={4} ep={0.06} /></>;};
export const Ceinture: React.FC<{k: string; y?: number; h?: number; w?: number; d?: number}> = ({k, y = 0.24, h = 0.24, w = 1.12, d = 0.68}) => <><T k={k} S={() => vetement({K: [[y + h / 2, w, d, 0], [y - h / 2, w + 0.01, d + 0.01, 0]], g: () => 0, d: () => 0, n: 1})} m={mCuir} d={mCuir} nu={120} nv={4} ep={0.05} /><M g={rond(0.42, h * 1.5, 0.12, 0.04)} m={mA} p={[0, y, d + 0.07]} /><M g={rond(0.2, h * 0.62, 0.14, 0.03)} m={mN} p={[0, y, d + 0.085]} /><M g={rond(0.17, 0.82, 0.06, 0.03)} m={mCuir} p={[0.34, y - 0.42, d + 0.14]} r={[-0.12, 0, 0.06]} /></>;
export const Manches: React.FC<{k: string; P: PoseS; o: Parameters<typeof manche>[3]; cotes?: (1 | -1)[]; bord?: boolean}> = ({k, P, o, cotes = [-1, 1], bord}) => {const b = React.useContext(Blason); return <Brut>{cotes.map((s) => {const a: [number, number] = [s * (F.large / 2 + F.eb * 0.7), 0], S = manche(F, P, s, o); return <React.Fragment key={s}><T k={`${k}m${s}`} S={() => S} m={b ? peinte("manche", 2048, 1200, (g, W, H) => ecailles(g, 0, W, H * 0.58, H * 0.86, 12, BLEU, BLANC)) : mS} nu={120} nv={50} ep={0.05} axe={a} />{bord && <T k={`${k}b${s}`} S={() => morceau(S, 0, 1, 0.88, 0.91)} m={mB} d={null} nu={120} nv={4} ep={0.066} axe={a} />}</React.Fragment>;})}</Brut>;};
const Pantalon: React.FC<{k: string; P: PoseS; K: Profil; n: number}> = ({k, P, K, n}) => <Brut bassin>{([-1, 1] as const).map((s) => <T key={s} k={`${k}j${s}`} S={() => jambe(F, P, s, {K, n, graine: s + 2})} m={mP} nu={130} nv={46} ep={0.04} axe={[s * F.large * 0.28, 0]} />)}</Brut>;
const DROIT: Profil = [[0, 0.41, 0.42, 0], [-0.84, 0.42, 0.43, 0.01]], BOUFFANT: Profil = [[0, 0.41, 0.42, 0], [-0.35, 0.43, 0.44, 0.01], [-0.62, 0.48, 0.5, 0.03], [-0.8, 0.42, 0.44, 0.02], [-0.92, 0.4, 0.42, 0]];
/** Manche matelassée (gambison) : losanges piqués. */
export const matelas = (c: string, trait: string) => memo("ymMat" + c, () => {const t = toile("ymMatT" + c, 256, 256, (g) => {g.fillStyle = c; g.fillRect(0, 0, 256, 256); g.strokeStyle = trait; g.lineWidth = 9; for (const s of [1, -1]) for (let i = -1; i <= 2; i++) {g.beginPath(); g.moveTo(i * 128, s > 0 ? 0 : 256); g.lineTo(i * 128 + 256, s > 0 ? 256 : 0); g.stroke();}}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 0.72, 1 / 0.72); return new THREE.MeshPhysicalMaterial({map: t, roughness: 0.9});});
/** Épaulière : dôme et lames qui se recouvrent, liserés d'os. */
const Epauliere: React.FC<{s: 1 | -1; n?: number; ec?: number; g?: number}> = ({s, n = 3, ec = 14, g = 1}) => <Brut><group position={[s * (F.large / 2 + F.eb * 0.5), F.buste - F.eb * 0.42, 0]} rotation={[0, 0, (s * ec * Math.PI) / 180]} scale={g}>
	{Array.from({length: n}, (_, i) => {const y = 0.1 - i * 0.24, w = 0.53 - i * 0.03, K: Profil = i ? [[y + 0.2, w - 0.08, w - 0.06, 0], [y, w + 0.04, w + 0.05, 0]] : [[0.5, 0.12, 0.12, 0], [0.46, 0.34, 0.34, 0], [0.3, 0.53, 0.53, 0], [0.02, 0.6, 0.6, 0]], S = vetement({K, r: 0.2, n: 1, g: () => 0, d: () => 0}); return <React.Fragment key={i}><T k={`ep${i}`} S={() => S} m={i % 2 ? mAs : mA} d={mN} nu={90} nv={16} ep={0.05} /><T k={`epo${i}`} S={() => morceau(S, 0, 1, i ? 0.62 : 0.82, i ? 0.78 : 0.88)} m={mB} d={null} nu={90} nv={3} ep={0.06} /></React.Fragment>;})}</group></Brut>;
/** Gantelet : manchette évasée, plaque sur la main (repère de la main, y vers l'épaule). */
export const Gantelet: React.FC<{m?: THREE.Material}> = ({m = mA}) => <><T k="gan" S={() => vetement({K: [[0.98, 0.64, 0.64, 0], [0.78, 0.59, 0.59, 0], [0.42, 0.54, 0.54, 0]], r: 0.16, n: 1, g: () => 0, d: () => 0})} m={m} d={mN} nu={80} nv={12} /><T k="ganO" S={() => vetement({K: [[0.92, 0.635, 0.635, 0], [0.86, 0.62, 0.62, 0]], r: 0.16, n: 1, g: () => 0, d: () => 0})} m={mB} d={null} nu={80} nv={3} ep={0.06} /></>;
export const Botte2: React.FC<{acier?: boolean}> = ({acier}) => {const S = vetement({K: [[0.98, 0.67, 0.69, 0], [0.74, 0.62, 0.65, 0], [0.4, 0.57, 0.61, 0]], r: 0.2, n: 1, g: () => 0, d: () => 0}); return <><Botte c={acier ? "#7d8a9e" : CUIR} semelle="#1c2336" /><T k="bot" S={() => S} m={acier ? mA : mCuir} d={mN} nu={80} nv={14} /><T k="botO" S={() => morceau(S, 0, 1, 0.1, 0.18)} m={mB} d={null} nu={80} nv={3} ep={0.06} />{acier && <><M g={rond(0.62, 0.42, 0.24, 0.1)} m={mA} p={[0, 1.08, 0.66]} /><M g={rond(0.12, 0.44, 0.28, 0.05)} m={mO} p={[0, 1.08, 0.68]} /></>}</>;};
const Gorgerin: React.FC<{m?: THREE.Material}> = ({m = mA}) => {const S = vetement({K: [[2.12, 0.8, 0.7, 0], [2.0, 0.76, 0.64, 0], [1.93, 0.98, 0.69, 0], [1.7, 1.08, 0.74, 0]], r: 0.3, n: 1, g: () => 0, d: () => 0}); return <><T k="gor" S={() => S} m={m} d={mN} nu={120} nv={20} /><T k="gorO" S={() => morceau(S, 0, 1, 0.86, 0.93)} m={mB} d={null} nu={120} nv={4} ep={0.06} /></>;};
/** Capuche ronde qui retombe en plis dans le dos, ouverture en ogive. JAMAIS de pointe : blanche et pointue, elle évoque le Ku Klux Klan. */
export const Capuche: React.FC = () => {const f = (e: number) => (x: number, y: number, z: number) => {const b = liss(-0.35, -0.8, y), pl = 0.02 * Math.sin(Math.atan2(x, z) * 8 + y * 3) * liss(0.3, -0.5, y);
	let d = boite(x / (1 + 0.1 * b), y - 0.02, (z + 0.01) / (1 + 0.06 * b), 0.82, 0.84, 0.92, 0.36) + pl; d = smin(d, cone(x * 0.7, y, z, [0, 0.1, -0.6], [0, -0.45, -0.9], 0.44, 0.3), 0.36) - e;
	const h = Math.max(0, y - 0.1), o = Math.max(boite(x, y + 0.3, z - 0.95, 0.6, 1.02, 0.95, 0.12), (Math.abs(x) + h * 0.72 + h * h * 0.35 - 0.6) * 0.8); return smax(smax(smax(d, -boite(x, y + 0.2, z, 0.72, 0.94, 0.77, 0.26), 0.05), -(o + (e ? -0.0 : 0)), 0.06), -0.66 - y, 0.04);};
	return <M g={geo("chap", () => mailler(f(0), [-1.15, -0.85, -1.5], [1.15, 1.1, 1.1], 0.034))} m={mS} />;};
/** Guimpe : linge d'os qui encadre le visage et couvre le cou ; voile lie-de-vin par-dessus. */
export const Guimpe: React.FC = () => <><M g={geo("gui", () => mailler((x, y, z) => {const d = smin(boite(x, y - 0.02, z + 0.02, 0.75, 0.74, 0.74, 0.28), cone(x, y, z * 1.1, [0, -0.66, 0], [0, -0.82, 0.04], 0.56, 0.58), 0.12), o = boite(x, y + 0.03, z - 0.9, 0.56, 0.56, 0.8, 0.2); return smax(smax(smax(d, -boite(x, y - 0.05, z, 0.605, 0.6, 0.605, 0.1), 0.04), -o, 0.05), -0.95 - y, 0.04);}, [-1, -1.1, -1], [1, 0.95, 1], 0.033))} m={mO} /><M g={geo("voi", () => mailler((x, y, z) => {const b = liss(0.1, -1.4, y), d = boite(x / (1 + 0.24 * b), y + 0.42, (z + 0.12) / (1 + 0.15 * b), 0.84, 1.3, 0.82, 0.34) + 0.03 * Math.sin(Math.atan2(x, z) * 11) * liss(0.2, -1.2, y), o = boite(x, y + 1.0, z - 1.28, 1.6, 1.55, 1.0, 0.2); return smax(smax(smax(d, -boite(x / (1 + 0.24 * b), y + 0.62, (z + 0.1) / (1 + 0.15 * b), 0.76, 1.42, 0.74, 0.28), 0.04), -o, 0.05), -1.62 - y, 0.04);}, [-1.4, -1.8, -1.4], [1.4, 1.1, 1.0], 0.036))} m={mS} /><group position={[0, 0, -0.1]}><T k="cou" S={() => vetement({K: [[0.66, 0.84, 0.82, 0], [0.54, 0.84, 0.82, 0]], r: 0.34, n: 1, g: () => 0, d: () => 0})} m={mA} d={mA} nu={90} nv={3} /></group><Porte p={[0, 0.86, 0.8]} s={0.4} m={mA} brut /></>;
export const Etole: React.FC = () => {const b = React.useContext(Blason), m = b ? peinte("etole", 4096, 230, (g, W, H) => {for (let i = 0; i < 11; i++) {poser(g, "signe", 330 + i * 360, H / 2, H * 0.4, BLANC, 90); poser(g, "goutte", 510 + i * 360, H / 2, H * 0.36, BLANC, 90);}}, BLEU) : mD; return <>{[-1, 1].map((s) => {const A: P3[] = [[s * 0.2, -0.86, 0.98], [s * 0.21, -0.4, 0.86], [s * 0.24, 0.3, 0.73], [s * 0.34, 1.4, 0.68], [s * 0.5, 2.04, 0.62]], S = bande(A, A.map(([x, y, z]) => [x + s * 0.32, y, z] as P3)); return <React.Fragment key={s}><T k={"et" + s} S={() => S} m={m} d={mD} nu={60} nv={4} ep={0.05} />{!b && <Porte p={[s * 0.36, -0.62, 1.0]} r={[-0.2, 0, 0]} s={0.22} m={mO} />}</React.Fragment>;})}</>;};
const Epee: React.FC<{p: P3; l?: number}> = ({p, l = 2.2}) => <group position={p} scale={[1 / SX, 2 / F.jambe, 1 / SZ]}><group rotation={[-0.62, -0.12, 0]}><M g={rond(0.16, 0.34, l, 0.06)} m={mCuir} p={[0, 0, -l / 2]} /><M g={rond(0.2, 0.38, 0.4, 0.06)} m={mA} p={[0, 0, -l + 0.1]} /><M g={rond(0.18, 1.15, 0.16, 0.06)} m={mA} p={[0, 0, 0.08]} /><M g={rond(0.16, 0.18, 0.8, 0.06)} m={mN} p={[0, 0, 0.52]} /><M g={rond(0.26, 0.3, 0.24, 0.09)} m={mO} p={[0, 0, 1.0]} /></group></group>;
const Bandelettes: React.FC = () => <>{[0.5, 0.78, 1.06, 1.34].map((y, i) => <M key={y} g={rond(1.0, 0.3, 1.0, 0.09)} m={mO} p={[0, y, 0]} r={[i % 2 ? 0.07 : -0.05, 0, i % 2 ? -0.07 : 0.06]} />)}</>;

// ---------------------------------------------------------------- têtes : même visage, cheveux naturels
const mi = (long: boolean, frange = false) => (): Meche[] => {
	const L: Meche[] = []; for (const [x, y] of [[-0.44, 0.02], [-0.2, 0.16], [0.08, 0.2], [0.34, 0.06], [0.54, -0.08]] as const) L.push({a: [x * 0.6 - 0.06, 0.62, 0.3], b: [x * 0.95, 0.66, 0.84], c: [x * 1.12, y, 0.68], r: 0.115, ra: 0.07, lisse: true});
	if (frange) return L.map((m) => ({...m, b: [m.b[0] * 0.92, 0.57, 0.75] as P3}));
	const b = long ? -1.15 : -0.36; for (const s of [-1, 1]) L.push({a: [s * 0.46, 0.52, 0.3], b: [s * 0.78, 0.3, 0.44], c: [s * 0.68, long ? -0.95 : -0.22, 0.44], r: 0.11, ra: 0.07, lisse: true}, {a: [s * 0.5, 0.5, 0], b: [s * 0.84, 0.2, 0.06], c: [s * 0.74, b, 0.1], r: 0.14, ra: 0.08, lisse: true}, {a: [s * 0.5, 0.4, -0.3], b: [s * 0.84, 0.1, -0.36], c: [s * 0.7, b, -0.42], r: 0.15, ra: 0.08, lisse: true});
	for (let i = 0; i < 6; i++) {const x = -0.5 + i * 0.2; L.push({a: [x * 0.85, 0.3, -0.52], b: [x * 1.1, 0, -0.82], c: [x * 1.12, (long ? -1.3 : -0.5) - 0.07 * (i % 2), -0.74], r: 0.15, ra: 0.09, lisse: true});} return L;
};
/** Coiffures à volume : mèches épaisses qui partent du sommet. `epis` = seconde couche dressée. */
export const masse = (epis: boolean) => (): Meche[] => {
	const L: Meche[] = [], N = 20; for (let i = 0; i < N; i++) {
		const a = (i / N) * Math.PI * 2 + 0.1, x = Math.sin(a), z = Math.cos(a), q = Math.pow(Math.max(Math.abs(x), Math.abs(z)), -0.75), av = z > 0.55, ar = z < -0.35, v = Math.sin(i * 2.7), w = Math.cos(i * 4.1);
		const bas = av ? 0.2 + 0.17 * v : ar ? -0.92 + 0.14 * v : -0.5 + 0.16 * v, l = ar ? 0.96 : av ? 0.77 : 0.84;
		L.push({a: [x * 0.14, 0.68, z * 0.14 - 0.05], b: [x * q * (ar ? 1.06 : 0.86) + 0.08 * w, ar ? 0.3 : 0.98, z * q * (ar ? 1.1 : 0.84)], c: [x * q * l + (av ? 0.13 * (epis ? -1 : 1) : 0), bas, z * q * l], r: 0.2, ra: 0.13, lisse: true});
	}
	const n = epis ? 11 : 9; for (let i = 0; i < n; i++) {const a = (i / n) * Math.PI * 2 + 0.4, x = Math.sin(a), z = Math.cos(a), v = Math.sin(i * 3.3); L.push(epis ? {a: [x * 0.2, 0.55, z * 0.2], b: [x * 0.6, 0.86, z * 0.55], c: [x * 1.02 + 0.08, 0.98 + 0.2 * v, z * 0.85 - 0.12], r: 0.2, ra: 0.16, lisse: true} : {a: [x * 0.1 - 0.12, 0.7, z * 0.1], b: [x * 0.5, 1.06, z * 0.5], c: [x * 1.0 + 0.1, 0.52 + 0.2 * v, z * 0.98], r: 0.18, ra: 0.12, lisse: true});}
	return L;
};
export const Volume: React.FC<{epis?: boolean; ton: [string, string, string]}> = ({epis = false, ton: [a, b, c]}) => <M g={geoCheveux("ymVol" + epis + b, masse(epis), {front: () => 0.4, cote: 0, nuque: -0.5, ep: 0.1, bord: 0.05, racine: 0.05, peigne: (x, y, z) => sillons(Math.atan2(x, z + 0.18), 12, 0.012), bas: b, haut: a, pas: 0.028, k: 0.02, ymin: -1.2})} m={mCheveux("ymV" + b, c, b, a, 0.62)} />;
export const Cheveux: React.FC<{long?: boolean; frange?: boolean; ton: [string, string, string]}> = ({long = false, frange = false, ton: [a, b, c]}) => <M g={geoCheveux("ymCh" + long + frange + b, mi(long, frange), {front: (x) => 0.4 - 0.06 * Math.abs(x), cote: -0.1, nuque: -0.42, ep: 0.09, bord: 0.05, racine: 0.05, peigne: (x, y, z) => sillons(Math.atan2(x, z + 0.18), 14, 0.011), bas: b, haut: a, pas: 0.027, k: 0.03, ymin: long ? -1.55 : -0.8})} m={mCheveux("ym" + b, c, b, a, 0.5)} />;
const BRUN: [string, string, string] = ["#9a6644", "#6b412b", "#b08f80"], GRIS: [string, string, string] = ["#f0f3f8", "#ccd4e0", "#ffffff"], ENCRE: [string, string, string] = ["#3a4058", "#171a28", "#77727f"];
export const v: Visage = {oeil: "rond", sansNez: true, peau: PEAU, iris: "#3f8fd6", sourcil: "#332e35", encreSourcil: "#332e35", joues: 0, bouche: {...BOUCHES.neutre.fermee, w: 70, coin: -6}, yeux: {genre: "propre", forme: 2, ouvre: 0}, trait: [-168, 14, 20, 10], regard: [0, 0], ombre: 0.26} as Visage;
export const va: VisageA = {peau: PEAU, ex: 0.292, ey: -0.05, w: 112, h: 118, b: 70, tilt: 28, iris: "#4a9ae0", irisF: "#163a70", r: 60, sourcil: [22, 24, 15, 138], cSourcil: "#332e35", nez: "rien", bouche: {...BOUCHES.neutre.fermee, w: 70, coin: -6}};
const vb: OeilB = {nom: "come", k: 1.3, haut: 1.5, ouvre: 1.05, colere: 0.22, iris: "gemme"};

// ---------------------------------------------------------------- les quatre tenues
const calme: PoseS = {bD: {av: 4, ec: 7, c: 14}, bG: {av: -2, ec: 7, c: 18}, jD: {av: 3, ec: 6, g: 2}, jG: {av: -3, ec: 6, g: 2}, cou: [2, 0, 0]}, jointes: PoseS = {...calme, bD: {av: 20, ec: 24, c: 60, r: 46}, bG: {av: 20, ec: 24, c: 60, r: 46}}, garde: PoseS = {...calme, bD: {av: 4, ec: 8, c: 20}, bG: {av: 6, ec: 9, c: 34}};
type X = Partial<React.ComponentProps<typeof CorpsP>> & {pose: PoseS};
export const Dessous: React.FC<{m?: THREE.Material}> = ({m = mN}) => <><M g={rond(2.02, 1.98, 1.06, 0.07)} m={m} p={[0, 1.02, 0]} /><M g={rond(1.34, 0.3, 1.2, 0.12)} m={mN} p={[0, 2.02, 0]} /></>;
/** Grand signe devant (la fente du surcot ouvre la porte) et derrière. */
const devantDos = (bas: number, y: number, h: number, dos = true): Dessin => (g, W) => {const q = surc(bas), s = h * SY * PX; for (const x of [0, W, ...(dos ? [W / 2] : [])]) poser(g, "signe", x, q.y(y), s, BLEU);};
/** Mi-parti : un côté blanc à battant bleu, un côté bleu à battant blanc. */
const miParti = (bas: number, y: number, h: number): Dessin => (g, W, H) => {const q = surc(bas), s = h * SY * PX; g.fillStyle = BLEU; g.fillRect(0, 0, W / 2, H); poser(g, "battant", 0, q.y(y), s, BLANC); poser(g, "battantG", W, q.y(y), s, BLEU); poser(g, "battantG", W / 2, q.y(y), s, BLANC); poser(g, "battant", W / 2, q.y(y), s, BLEU);};
const pretre = (bas: number): Dessin => (g, W, H) => {const q = surc(bas); frise(g, 0, W, H - 260, 330, 18, BLEU); poser(g, "triple", W / 2, q.y(-0.5), 0.4 * SY * PX, BLEU);};
export const tenues = (b: boolean): [string, X][] => [
	["Le soldat", {pose: calme, main: CUIR, mBras: matelas("#3a4768", "#273150"), coiffe: <><Cheveux frange ton={ENCRE} /><Capuche /></>, pied: <Botte2 />, tientD: <Gantelet m={mCuir} />, tientG: <Gantelet m={mCuir} />,
		buste: <><Dessous /><Surcot k={"S1" + b} bas={-1.02} l={1.24} dessin={b && devantDos(-1.02, -0.42, 0.56)} />{!b && <><Porte p={[0, 0.46, 0.69]} s={0.33} /><Porte p={[0, 0.46, -0.69]} r={[0, Math.PI, 0]} s={0.35} /></>}<Ceinture k="B1" /><Mantelet k="Ma1" /></>,
		bassin: <Pantalon k="J1" P={calme} K={DROIT} n={5} />}],
	["Le chevalier", {pose: garde, main: ACIER, mBras: matelas("#3a4768", "#273150"), coiffe: <Volume ton={BRUN} />, pied: <Botte2 acier />, tientD: <Gantelet />, tientG: <Gantelet />,
		buste: <><Dessous /><Surcot k={"S2" + b} bas={-1.12} l={1.3} fente={0.44} dessin={b && devantDos(-1.12, 0.32, 1.32, false)} />{!b && <Porte p={[0, 0.85, 0.67]} s={0.54} />}<Ceinture k="B2" /><T k="cape" S={() => vetement({K: [[2.0, 0.95, 0.64, 0], [1.5, 1.12, 0.8, 0.03], [0.4, 1.36, 1.0, 0.08], [-1.5, 1.75, 1.35, 0.13]], n: 9, r: 0.3, g: () => 1.62, d: () => 1.62})} m={b ? peinte("cape", 1600, 1900, (g, W, H) => {ecailles(g, 0, W, H * 0.8, H * 0.955, 10, BLEU, BLANC); poser(g, "signe", W / 2, H * 0.43, H * 0.32, BLEU);}) : mS} d={mD} nu={300} nv={80} />{!b && <Porte p={[0, 0.5, -1.06]} r={[0.14, Math.PI, 0]} s={0.86} />}<Gorgerin /><Epauliere s={-1} ec={8} g={0.95} /><Epauliere s={1} ec={9} g={0.95} /></>,
		bassin: <><Pantalon k="J2" P={garde} K={DROIT} n={5} /><Epee p={[1.14, 1.92, 0.3]} /></>}],
	["Le bagarreur", {pose: garde, mBras: matelas("#3a4768", "#273150"), mBrasG: etoffe(PEAU, 0, 0.62), coiffe: <Volume epis ton={GRIS} />, pied: <Botte2 />, tientD: <Gantelet />, tientG: <Bandelettes />,
		buste: <><Dessous /><Surcot k={"S3" + b} bas={-0.72} l={1.26} n={8} dents={[9, 0.5]} fente={0.2} dessin={b && miParti(-0.72, 0.62, 1.04)} />{!b && <><Porte p={[0.42, 1.0, 0.67]} r={[0, 0, -0.08]} s={0.36} /><Porte p={[0, 0.85, -0.67]} r={[0, Math.PI, 0]} s={0.56} /></>}<Ceinture k="B3" /><T k="bau" S={() => bande([[-0.98, 1.72, 0.64], [-0.2, 1.08, 0.7], [0.7, 0.36, 0.74]], [[-0.98, 1.48, 0.64], [-0.34, 0.92, 0.7], [0.5, 0.26, 0.74]])} m={mCuir} d={mCuir} nu={40} nv={4} /><Gorgerin m={mCuir} /><Epauliere s={-1} ec={8} n={4} g={0.98} /></>,
		bassin: <Pantalon k="J3" P={garde} K={BOUFFANT} n={6} />}],
	["La prêtresse", {pose: jointes, coiffe: <><Cheveux frange ton={GRIS} /><Guimpe /></>, pied: <Botte c={CUIR} semelle="#1c2336" />, manche: NOIR, mBras: mS,
		buste: <><Dessous /><Surcot k={"S4" + b} bas={-1.72} l={1.4} n={13} fente={0.05} dessin={b && pretre(-1.72)} /><Etole /><Ceinture k="B4" h={0.18} /><Manches k="M4" P={jointes} bord o={{fin: 0.97, ample: 0.12, poche: 0.8}} />{!b && <Porte p={[0, -0.2, -0.86]} r={[0.12, Math.PI, 0]} s={0.8} />}</>,
		bassin: <Pantalon k="J4" P={jointes} K={DROIT} n={5} />}],
];
export const Perso: React.FC<Omit<PP, "pose"> & {x: X}> = ({x, ...p}) => <CorpsP {...p} coiffe={null} buste={null} pied={null} corpsK={1} taille={0.44} forme={F} modele="ymCorps" manche={NOIR} bas={PANT} main={PEAU} v={v} va={va} vb={vb} {...x} />;
// soleil presque blanc : avec le soleil orangé de LUM_A, les tenues blanches viraient au beige rosé
const LUM: LumDoux = {soleil: {c: "#fff0de", i: 4.5, dir: [-0.52, 0.76, 0.6], angle: 1.8}, ciel: {zenith: "#8fb4e0", horizon: "#e6ecf2", i: 0.95}, rebond: ["#a8b0bc", "#b4bcc8", 0.95]};
const plan = (i: number): Plan => i < 3 ? {de: [0, 1.6, 17], vers: [0, 1.2, 0], fov: 10.2} : {de: [i === 3 ? -1.74 : 1.74, 1.8, 17], vers: [i === 3 ? -1.74 : 1.74, 1.8, 0], fov: 5.3};
const ETAL = {expo: 1.3, contraste: 1.24, sat: 1.22, ombres: "#0c0c22", halo: 0.18, vignette: 0.14, grain: 0.008};
const Camera: React.FC<{p: Plan}> = ({p}) => {const {camera} = useThree(); React.useLayoutEffect(() => {const c = camera as THREE.PerspectiveCamera; c.position.set(...p.de); c.fov = p.fov; c.near = 0.1; c.far = 200; c.lookAt(...p.vers); c.updateProjectionMatrix();}); return null;};
type St = "doux" | "anime";
/** Images : 0 face, 1 dos, 2 trois quarts, 3 et 4 visages (deux par image). */
const Vue: React.FC<{b: boolean; st: St}> = ({b, st}) => {
	const pret = usePret4(), i = useCurrentFrame(), {n = 48} = getInputProps() as {n?: number}; if (!pret) return null; const cap = [-10, 170, 32, 14, -14][i], p = plan(i);
	const sol = <mesh geometry={geo("sol", () => new THREE.CircleGeometry(60, 64))} material={etoffe(st === "doux" ? "#8fa9bd" : "#a9bfd0", 0, 0.95)} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />;
	const L = <Blason.Provider value={b}>{tenues(b).map(([k, x], j) => <Perso key={k} x={x} pos={[(j - 1.5) * 1.74, 0, 0]} lacet={cap + (i < 3 ? (1.5 - j) * 5 : 0)} />)}</Blason.Provider>;
	return <StyleP.Provider value="anime"><YeuxP.Provider value="ancien">{st === "doux" ? <RenduDoux n={n} planFond={p} lumFond={LUM} brume={["#c8d4de", 30, 200]} ombreFond={{demi: 5, centre: [0, 1, 0]}} objectif={{r: 0.004, f: 17}} objectifSurFond etal={ETAL} fond={<>{sol}<Ciel haut="#5f8fc0" milieu="#8db4d4" bas="#bcd3e0" />{L}</>} />
		: <><Camera p={p} /><color attach="background" args={["#b9cfde"]} /><ambientLight color="#c6cdec" intensity={1.8} /><directionalLight color="#fff8ee" intensity={2.4} position={[-5.5, 8.4, 9]} castShadow shadow-mapSize={[4096, 4096]} shadow-radius={0.5} shadow-bias={-0.0006} shadow-normalBias={0.02} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-camera-near={1} shadow-camera-far={30} /><Cel>{sol}<Contour4 px={i < 3 ? 4 : 6} monde={0.012} pxMin={1.2} base={1920} c="#10131f">{L}</Contour4></Cel></>}</YeuxP.Provider></StyleP.Provider>;
};
export const YomiChevaliers: React.FC<{blason?: boolean; st?: St}> = ({blason = false, st = "doux"}) => <AbsoluteFill><ThreeCanvas key={st} width={2600} height={1080} shadows flat={st === "anime"} gl={{antialias: st === "anime", preserveDrawingBuffer: true}}><Vue b={blason} st={st} /></ThreeCanvas></AbsoluteFill>;
