// « L'Ordre de Yomi » (a62) : la troupe animable en style anime. Un personnage = une `Fiche` (corps, tenue, visage) ; `<Acteur f={KAITO} … />` le joue.
// Visage vivant : une seule toile par acteur (`id`), repeinte quand le visage change (humeur, bouche, regard, clignement) : aucune texture accumulée.
// Les pompiers portent l'orange à bandes argent ; l'Ordre, le blanc à accent bleu (YomiChevaliers) ; les Kuroma sont d'encre noire à fissures violettes.
import React, {useLayoutEffect} from "react";
import * as THREE from "three";
import {BOUCHES, Bouche, Humeur, melerBouche} from "./EssaiDouxBouches";
import {sillons} from "./EssaiDouxPersos";
import {rond} from "./EssaiDouxRue";
import {geoCheveux, Meche} from "./EssaiDouxSdf";
import {Botte, etoffe, extr, M, plaqueVisage, uni, verni} from "./EssaiDouxTroupe";
import {Contour4} from "./Contour4";
import {CorpsP, mCheveux} from "./PompiersPersos";
import {Fusion} from "./YomiRendu";
import {OeilB, peindre, StyleP, VisageA, YeuxP} from "./PompiersStyle";
import {Forme, PoseS} from "./Silhouette";
import {lueur, memo, toile} from "./StylesEssai";
import {Cheveux, contour, Dessous, Etole, F as F0, geo, Guimpe, Manches, Porte, Surcot, T, tenues, v as v0, va as va0} from "./YomiChevaliers";
import {bande, morceau, P3, Profil, vetement} from "./TissuYomi";

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const anneau = (o: {K: Profil; r?: number}) => vetement({K: o.K, r: o.r ?? 0.2, n: 1, g: () => 0, d: () => 0});

// ---------------------------------------------------------------- jeu du visage
export type Mine = {ouvre: number; colere: number; triste: number; ferme: number; bas: number; pente: number; dy: number; r: number; bouche: Humeur; coin?: number; /** degrés de rotation de l'œil, coins extérieurs vers le bas */ tour?: number};
export const MINES = {
	calme: {ouvre: 0.6, colere: 0.12, triste: 0, ferme: 0, bas: 0, pente: 10, dy: 24, r: 1, bouche: "neutre"},
	fier: {ouvre: 0.7, colere: 0.3, triste: 0, ferme: 0.05, bas: 0.15, pente: 22, dy: 20, r: 1, bouche: "joie"},
	joie: {ouvre: 1.1, colere: 0, triste: 0.05, ferme: 0, bas: 0.25, pente: -4, dy: 34, r: 1.05, bouche: "joie"},
	rage: {ouvre: 0.8, colere: 0.9, triste: 0, ferme: 0, bas: 0.2, pente: 44, dy: 8, r: 0.92, bouche: "colere"},
	concentre: {ouvre: 0.3, colere: 0.55, triste: 0, ferme: 0.12, bas: 0.2, pente: 34, dy: 10, r: 0.96, bouche: "neutre"},
	choc: {ouvre: 1.7, colere: 0, triste: 0.1, ferme: 0, bas: 0, pente: -10, dy: 46, r: 0.72, bouche: "choc"},
	doute: {ouvre: 0.8, colere: 0.1, triste: 0.45, ferme: 0, bas: 0, pente: -18, dy: 30, r: 0.95, bouche: "mefiant"},
	triste: {ouvre: 0.7, colere: 0, triste: 0.9, ferme: 0.1, bas: 0.1, pente: -34, dy: 28, r: 1.05, bouche: "triste"},
	vide: {ouvre: 0.7, colere: 0, triste: 0, ferme: 0.1, bas: 0, pente: 0, dy: 30, r: 0.9, bouche: "neutre"},
	tendre: {ouvre: 0.5, colere: 0, triste: 0.35, ferme: 0.18, bas: 0.25, pente: -14, dy: 34, r: 1.08, bouche: "joie"},
	paix: {ouvre: 0, colere: 0, triste: 0.1, ferme: 1, bas: 0, pente: -4, dy: 26, r: 1, bouche: "neutre"},
	// mines douces (a70) : grands yeux dont les coins extérieurs tombent (`tour`, degrés), sourcils levés, jamais de V
	serein: {ouvre: 1.25, colere: -0.2, triste: 0.1, ferme: 0, bas: 0.05, pente: -10, dy: 44, r: 1.12, tour: 9, bouche: "neutre"},
	rieur: {ouvre: 1.35, colere: -0.2, triste: 0.1, ferme: 0, bas: 0.4, pente: -14, dy: 52, r: 1.14, tour: 11, bouche: "joie"},
	emu: {ouvre: 1.2, colere: -0.2, triste: 0.3, ferme: 0, bas: 0.15, pente: -30, dy: 46, r: 1.16, tour: 12, bouche: "joie"},
	peur: {ouvre: 1.75, colere: -0.2, triste: 0.2, ferme: 0, bas: 0, pente: -36, dy: 52, r: 0.76, tour: 10, bouche: "triste"},
} satisfies Record<string, Mine>;
export type NomMine = keyof typeof MINES;
export type Jeu = {/** mine, ou fondu [de, vers, 0-1] */ mine?: NomMine | [NomMine, NomMine, number]; /** énergie de la voix 0-1 (bouche.json) ; 0 ou absent = bouche fermée */ parle?: number; regard?: [number, number]; /** clignement 0-1 */ cligne?: number; larmes?: number; sueur?: boolean; /** bouche imposée */ bouche?: Bouche; /** secousse d'effort : dents serrées */ serre?: boolean};
/** Bouche ouverte selon l'énergie : fermée → entrouverte → grande ouverte, sans quitter l'humeur. */
const bouche = (h: Humeur, e: number, coin = 0): Bouche => {const B = BOUCHES[h], b = e < 0.02 ? B.fermee : e < 0.35 ? melerBouche(B.fermee, B.entr, e / 0.35) : melerBouche(B.entr, B.A, cl((e - 0.35) / 0.55)); return {...b, w: b.w * (h === "joie" ? 0.8 : 0.86), coin: b.coin + coin};};
const lireMine = (m: Jeu["mine"] = "calme", e = 0): {m: Mine; b: Bouche} => {
	if (typeof m === "string") {const a = MINES[m] as Mine; return {m: a, b: bouche(a.bouche, e, a.coin)};}
	const [x, y, k0] = m, k = cl(k0), a = MINES[x] as Mine, b = MINES[y] as Mine, r = {...b, tour: (a.tour ?? 0) + ((b.tour ?? 0) - (a.tour ?? 0)) * k}; for (const c of ["ouvre", "colere", "triste", "ferme", "bas", "pente", "dy", "r"] as const) r[c] = mix(a[c], b[c], k); return {m: r, b: melerBouche(bouche(a.bouche, e, a.coin), bouche(b.bouche, e, b.coin), k)};
};
/** Clignement naturel : toutes les 2,6 à 4 s selon l'acteur. */
export const cligner = (t: number, g = 0) => {const P = 2.7 + ((g * 0.37) % 1.3), x = (((t + g * 1.7) % P) + P) % P; return x < 0.07 ? x / 0.07 : x < 0.11 ? 1 : x < 0.22 ? 1 - (x - 0.11) / 0.11 : 0;};
const TOILES = new Map<string, {c: HTMLCanvasElement; t: THREE.CanvasTexture; m: THREE.MeshStandardMaterial; k: string}>();
const VisageVif: React.FC<{id: string; v: VisageA}> = ({id, v}) => {
	let e = TOILES.get(id); if (!e) {const c = document.createElement("canvas"); c.width = c.height = 1536; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; e = {c, t, m: new THREE.MeshStandardMaterial({map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}), k: ""}; e.m.userData.visage = true; TOILES.set(id, e);}
	const k = JSON.stringify(v), E = e; useLayoutEffect(() => {if (E.k === k) return; E.k = k; const g = E.c.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1536, 1536); g.scale(1.5, 1.5); peindre(g, v); E.t.needsUpdate = true;}, [k]);
	return <mesh geometry={plaqueVisage()} material={e.m} receiveShadow renderOrder={2} />;
};

// ---------------------------------------------------------------- fiches
type Corps = React.ComponentProps<typeof CorpsP>;
export type Fiche = {nom: string; F: Forme; taille: number; peau: string; va?: Partial<VisageA>; oeil: OeilB; iris: string; irisF?: string; sourcil?: string; noir?: boolean; c: Partial<Corps>; face?: React.ReactNode; dessus?: React.ReactNode};
export type ActeurP = Jeu & {f: Fiche; id?: string; pos: P3; lacet?: number; pose: PoseS; taille?: number; /** remplace des pièces de la tenue */ c?: Partial<Corps>};
export const Acteur: React.FC<ActeurP> = ({f, id, pos, lacet = 0, pose, taille, c, mine, parle = 0, regard = [0, 0], cligne = 0, larmes, sueur, bouche: bo, serre}) => {
	const {m, b} = lireMine(mine, parle), q = (x: number, p = 50) => Math.round(x * p) / p, S = serre ? {...BOUCHES.colere.entr, w: 120, serre: 1, haut: -42, bas: 36, coin: -24} as Bouche : bo ?? b;
	const V: VisageA = {...va0, peau: f.peau, iris: f.iris, irisF: f.irisF ?? "#1b1b2a", cSourcil: f.sourcil ?? "#2b2630", sourcil: [q(m.dy, 1), q(m.pente, 1), 15, 132], regard: [q(regard[0], 30), q(regard[1], 30)], larmes, sueur, ...f.va,
		bouche: Object.fromEntries(Object.entries(S).map(([k, x]) => [k, q(x as number, k === "serre" || k[0] === "f" ? 50 : 1)])) as unknown as Bouche,
		vb: {...f.oeil, tour: Math.round((f.oeil.tour ?? 0) + (m.tour ?? 0)), r: q((f.oeil.r ?? 1) * m.r), ouvre: q((f.oeil.ouvre ?? 0) + m.ouvre), colere: q((f.oeil.colere ?? 0) + m.colere), triste: q((f.oeil.triste ?? 0) + m.triste), bas: q(m.bas), ferme: q(cl(Math.max(m.ferme, cligne)))}};
	return <CorpsP corpsK={1} modele="ymCorps" manche="#26304a" bas="#26304a" main={f.peau} v={{...v0, peau: f.peau} as never} coiffe={null} buste={null} pied={null} {...f.c} {...c} pos={pos} lacet={lacet} pose={pose} taille={taille ?? f.taille} forme={f.F} {...(f.face ? {braise: f.face} : {face: <VisageVif id={id ?? f.nom} v={V} />})} />;
};
/** Enveloppe de style : aplats à deux tons, trait noir (humains) ou violet (Kuroma). `px` : 4 en plan large, 6 en gros plan. */
export const Anime: React.FC<{px?: number; noir?: boolean; children: React.ReactNode}> = ({px = 5, noir, children}) => <StyleP.Provider value="anime"><YeuxP.Provider value="ancien"><Fusion><Contour4 px={noir ? px : px + 1} monde={noir ? 0.02 : 0.017} pxMin={1.4} base={1920} c={noir ? "#8a4dff" : "#07070d"}>{children}</Contour4></Fusion></YeuxP.Provider></StyleP.Provider>;

// ---------------------------------------------------------------- coiffures : une silhouette par personne
export type Coupe = {n?: number; frange: (x: number, v: number) => number; ecart?: number; cote: number; dos: number; vol?: number; haut?: number; pousse?: number; plus?: () => Meche[]; graine?: number; front?: (x: number) => number; ymin?: number; r?: number; raie?: number};
export const coupe = (o: Coupe) => (): Meche[] => {
	const L: Meche[] = [], N = o.n ?? 20, V = o.vol ?? 1, g = o.graine ?? 0; for (let i = 0; i < N; i++) {
		const a = (i / N) * Math.PI * 2 + 0.1 + g * 0.07, x = Math.sin(a), z = Math.cos(a), q = Math.pow(Math.max(Math.abs(x), Math.abs(z)), -0.75), av = z > 0.55, ar = z < -0.35, v = Math.sin(i * 2.7 + g), w = Math.cos(i * 4.1 + g);
		const bas = av ? o.frange(x, v) : ar ? o.dos + 0.13 * v : o.cote + 0.15 * v, l = ar ? 0.96 : av ? 0.77 : 0.84, dx = av ? (o.pousse ?? 0) + (o.raie !== undefined ? Math.sign(x - o.raie) * 0.2 : 0) : 0;
		L.push({a: [x * 0.14 + (o.raie ?? 0) * 0.5, 0.68, z * 0.14 - 0.05], b: [x * q * (ar ? 1.04 : 0.86) * V + 0.08 * w, ar ? 0.3 : (o.haut ?? 0.98), z * q * (ar ? 1.08 : 0.84) * V], c: [x * q * l + dx, bas, z * q * l], r: o.r ?? 0.2, ra: 0.13, lisse: true});
	}
	return [...L, ...(o.plus?.() ?? [])];
};
/** Mèches dressées : couronne de pointes. */
export const pics = (n: number, l: number, h: number, g: number, r = 0.2) => (): Meche[] => Array.from({length: n}, (_, i) => {const a = (i / n) * Math.PI * 2 + 0.4 + g, x = Math.sin(a), z = Math.cos(a), v = Math.sin(i * 3.3 + g); return {a: [x * 0.2, 0.52, z * 0.2], b: [x * 0.62, 0.88, z * 0.56], c: [x * l + 0.08, h + 0.2 * v, z * l * 0.85 - 0.14], r, ra: r * 0.8, lisse: true} as Meche;});
export type Ton = [string, string, string];
export const Coiffe: React.FC<{k: string; o: Coupe; ton: Ton; y?: number}> = ({k, o, ton: [a, b, c], y = 0.6}) => <M g={geoCheveux("yt" + k + b, coupe(o), {front: o.front ?? (() => 0.4), cote: o.cote > -0.2 ? 0 : -0.05, nuque: -0.5, ep: 0.1, bord: 0.05, racine: 0.05, peigne: (x, _y, z) => sillons(Math.atan2(x, z + 0.18), 12, 0.012), bas: b, haut: a, pas: 0.03, k: 0.02, ymin: o.ymin ?? -1.3})} m={mCheveux("yt" + k + b, c, b, a, y)} />;
/** Longue chevelure : pans droits qui tombent dans le dos (et devant les épaules). */
export const pans = (bas: number, devant: number, larg = 0.84) => (): Meche[] => {const L: Meche[] = []; for (let i = 0; i < 8; i++) {const x = -0.63 + i * 0.18; L.push({a: [x * 0.8, 0.3, -0.52], b: [x * 1.12, -0.3, -0.92], c: [x * 1.16, bas - 0.1 * (i % 2), -0.84], r: 0.19, ra: 0.13, lisse: true});} for (const s of [-1, 1]) L.push({a: [s * 0.5, 0.45, 0.2], b: [s * (larg + 0.08), 0.1, 0.34], c: [s * larg, devant, 0.42], r: 0.16, ra: 0.1, lisse: true}, {a: [s * 0.5, 0.45, -0.1], b: [s * (larg + 0.1), 0, 0], c: [s * larg, (devant + bas) / 2, -0.1], r: 0.18, ra: 0.12, lisse: true}); return L;};
export const chignon = (y: number, z: number, r: number) => (): Meche[] => [0, 1, 2, 3, 4].map((i) => {const a = (i / 5) * Math.PI * 2; return {a: [Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, z + 0.05], b: [Math.cos(a + 1) * r * 1.2, y + Math.sin(a + 1) * r * 1.2, z - r * 0.7], c: [Math.cos(a + 2.4) * r * 0.5, y + Math.sin(a + 2.4) * r * 0.5, z - r], r: r * 0.75, ra: r * 0.7, lisse: true} as Meche;});
const PETROLE: Ton = ["#2f8f9c", "#17505f", "#9ff0ff"], PRUNE: Ton = ["#b0476f", "#74244a", "#ffb3d0"], EBENE: Ton = ["#4a4152", "#231d2b", "#b9a9d0"], NOIX: Ton = ["#8a5a38", "#55331f", "#d9a878"], MIEL: Ton = ["#f2c878", "#dba347", "#fff0b8"], ARGENT: Ton = ["#cfd3da", "#9aa0ac", "#ffffff"], ARDOISE: Ton = ["#6d7d98", "#3d4a62", "#d5e4ff"], NEIGE: Ton = ["#f0f3f8", "#ccd4e0", "#ffffff"];

// ---------------------------------------------------------------- l'Ordre : même tenue, quatre visages (Sacha, 24/12 : « pour pas qu'ils se ressemblent autant »)
const [T1, T2, T3, T4] = tenues(false).map(([, x]) => x);
const ordre = (nom: string, x: (typeof T1), o: Omit<Fiche, "nom" | "F" | "taille" | "c"> & {coiffe?: React.ReactNode}): Fiche & {pose: PoseS} => {const {pose, ...c} = x, {coiffe, ...r} = o; return {nom, F: F0, taille: 0.44, ...r, c: {...c, main: c.main ?? o.peau, ...(coiffe ? {coiffe} : {})}, pose};};
export const SOLDAT = ordre("soldat", T1, {peau: "#e6b088", oeil: {nom: "milo", k: 1.24, haut: 1.3}, iris: "#2fae9a", sourcil: "#20222e"});
export const GENMA = ordre("genma", T2, {peau: "#fbdcc4", oeil: {nom: "come", k: 1.22, haut: 1.15, ouvre: -0.35, colere: 0.15}, iris: "#9fb6d0", irisF: "#32445e", sourcil: "#3d4a62",
	coiffe: <Coiffe k="genma" ton={ARDOISE} o={{frange: () => 0.72, cote: -0.35, dos: -1.05, haut: 0.92, front: () => 0.5, graine: 2, plus: () => [{a: [0.1, 0.6, 0.4], b: [0.34, 0.86, 0.9], c: [0.42, 0.02, 0.76], r: 0.1, ra: 0.06, lisse: true}]}} />});
export const REN = ordre("ren", T3, {peau: "#c98f63", oeil: {nom: "kael", k: 1.28, haut: 1.3, colere: 0.1}, iris: "#f0a62a", irisF: "#6a3408", sourcil: "#8f949e"});
export const SHIZUKA = ordre("shizuka", T4, {peau: "#fdeee6", oeil: {nom: "directrice", k: 1.3, haut: 1.25, ouvre: -0.2, triste: 0.1}, iris: "#a48be0", irisF: "#3b2a72", sourcil: "#a9adba", va: {levres: "#c86a7c"}});
/** Shizuka aux bras ouverts : la manche est recousue par palier (24 crans). */
export const manchesDe = (P: PoseS) => {const k = "ouv" + Math.round(P.bD.ec * 0.4) + "_" + Math.round(P.bD.av * 0.3); return k;};
export const robeShizuka = (P: PoseS): Partial<Corps> => ({buste: <><Dessous /><Surcot k="S4false" bas={-1.72} l={1.4} n={13} fente={0.05} dessin={false} /><Etole /><Manches k={"M4" + manchesDe(P)} P={P} bord o={{fin: 0.97, ample: 0.12, poche: 0.8}} /><Porte p={[0, -0.2, -0.86]} r={[0.12, Math.PI, 0]} s={0.8} /></>});

// ---------------------------------------------------------------- les pompiers : orange franc, bandes argent, pétrole
const ORANGE = "#ef7f1f", ORF = "#c85a10", PETR = "#1f4a58", PETF = "#163642", BANDE = "#e6ebf0", JAUNE = "#ffd447", LAITON = "#d9a441", CYANV = "#58e6ff";
uni("ymCorps", "#26304a", "#26304a");
export const membre = (k: string, fond: string, bandes: [number, number, string][]) => memo("ytMb" + k, () => {const t = toile("ytMbT" + k, 8, 512, (g) => {g.fillStyle = fond; g.fillRect(0, 0, 8, 512); for (const [a, b, c] of bandes) {g.fillStyle = c; g.fillRect(0, (1 - b) * 512, 8, (b - a) * 512);}}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1 / 1.62); return new THREE.MeshStandardMaterial({map: t});});
const mOr = etoffe(ORANGE, 0.2), mOrF = etoffe(ORF, 0.2), mPe = etoffe(PETR, 0.2), mPeF = etoffe(PETF, 0.2), mBa = etoffe(BANDE, 0), mJa = etoffe(JAUNE, 0), mLa = verni(LAITON), mCuir = verni("#4a3426", 0.4, 0.5), mBl = etoffe("#f4f6fa", 0.2), mCy = lueur(CYANV, 1);
const GOUTTE62 = "M0 -1 C 0.5 -0.35 0.66 0 0.66 0.3 A 0.66 0.66 0 0 1 -0.66 0.3 C -0.66 0 -0.5 -0.35 0 -1 Z";
/** Insigne de la caserne : une goutte dans un anneau (dessin à nous). */
export const Insigne: React.FC<{p: P3; r?: P3; s: number; m?: THREE.Material}> = ({p, r, s, m = mBl}) => <group position={p} rotation={r} scale={[s, s, s]}><M g={geo("insG", () => extr(contour(GOUTTE62, 60).map(([x, y]) => [x * 0.62, -y * 0.62] as [number, number]), 0.06, ""))} m={m} /><M g={geo("insA", () => {const g = new THREE.TorusGeometry(0.95, 0.1, 8, 40); g.scale(1, 1, 0.5); return g;})} m={m} /></group>;
/** Veste de feu courte : col montant, ouverte devant, deux bandes argent. */
const Veste: React.FC<{k: string; bas?: number; l?: number; ouv?: number; m?: THREE.Material; manches?: boolean}> = ({k, bas = -0.02, l = 1.12, ouv = 0.26, m = mOr}) => {
	const S = vetement({K: [[2.12, 0.8, 0.6, 0], [2.04, 0.98, 0.62, 0], [1.6, 1.07, 0.63, 0], [0.8, 1.08, 0.65, 0.01], [bas, l, 0.7, 0.02]], n: 6, r: 0.22, g: (q) => ouv + 0.06 * q, d: (q) => ouv + 0.06 * q});
	const col = vetement({K: [[2.24, 0.94, 0.84, 0], [2.12, 0.86, 0.74, 0], [2.0, 0.94, 0.66, 0]], n: 1, r: 0.3, g: () => ouv + 0.22, d: () => ouv + 0.22});
	return <><T k={k} S={() => S} m={m} d={mPeF} nu={220} nv={50} /><T k={k + "c"} S={() => col} m={mPe} d={mOrF} nu={120} nv={12} ep={0.06} />{([[0.47, 0.57, mBa], [0.8, 0.9, mBa], [0.505, 0.535, mJa], [0.835, 0.865, mJa]] as const).map(([a, b, x], i) => <T key={i} k={k + "b" + i} S={() => morceau(S, 0, 1, a, b)} m={x} d={null} nu={220} nv={4} ep={i < 2 ? 0.055 : 0.065} />)}</>;
};
const CeintureP: React.FC<{k: string; w?: number; d?: number}> = ({k, w = 1.12, d = 0.7}) => <><T k={k} S={() => anneau({K: [[0.2, w, d, 0], [-0.06, w + 0.01, d + 0.01, 0]]})} m={mCuir} d={mCuir} nu={100} nv={4} ep={0.05} /><M g={geo("raccord", () => {const g = new THREE.CylinderGeometry(0.24, 0.24, 0.16, 8); g.rotateX(Math.PI / 2); return g;})} m={mLa} p={[0, 0.07, d + 0.08]} /><M g={geo("raccord2", () => {const g = new THREE.CylinderGeometry(0.12, 0.12, 0.2, 16); g.rotateX(Math.PI / 2); return g;})} m={mPeF} p={[0, 0.07, d + 0.09]} />{[-1, 1].map((s) => <M key={s} g={rond(0.3, 0.42, 0.2, 0.05)} m={mCuir} p={[s * 0.72, -0.04, d + 0.06]} />)}</>;
/** Haut près du corps sous la veste. */
export const Haut: React.FC<{m?: THREE.Material}> = ({m = mPe}) => <><M g={rond(2.03, 1.98, 1.06, 0.07)} m={m} p={[0, 1.02, 0]} /><M g={rond(1.34, 0.26, 1.2, 0.12)} m={m} p={[0, 2.0, 0]} /></>;
const jambeP = membre("jP", PETR, [[0.36, 0.43, BANDE], [0.38, 0.41, JAUNE], [0.56, 1, "#33302f"]]), brasP = membre("bP", ORANGE, [[0.22, 0.32, BANDE], [0.25, 0.29, JAUNE]]);
const BotteP: React.FC<{c?: string}> = ({c = "#33302f"}) => <Botte c={c} bord={mBa} semelle="#17161a" />;
/** Bottes de Kaito : manchon de laiton et buses sous la semelle, d'où sort l'eau. */
export const BotteKaito: React.FC<{jet?: React.ReactNode}> = ({jet}) => <>{jet}<Botte c="#2c2a30" bord={mLa} semelle="#17161a" /><T k="bkA" S={() => anneau({K: [[1.36, 0.66, 0.68, 0], [1.1, 0.6, 0.62, 0]]})} m={mOr} d={mPeF} nu={70} nv={6} /><T k="bkB" S={() => anneau({K: [[0.42, 0.59, 0.66, 0], [0.22, 0.6, 0.68, 0]]})} m={mLa} d={null} nu={70} nv={4} ep={0.06} />{[-1, 1].map((s) => <M key={s} g={geo("buse", () => {const g = new THREE.CylinderGeometry(0.17, 0.22, 0.3, 10); return g;})} m={mLa} p={[s * 0.62, 0.3, -0.1]} />)}<M g={geo("jauge", () => {const g = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16); g.rotateX(Math.PI / 2); return g;})} m={mCy} p={[0, 0.8, 0.56]} /></>;
const Echarpe: React.FC<{k: string; m?: THREE.Material}> = ({k, m = mBl}) => <><T k={k} S={() => anneau({K: [[2.12, 0.86, 0.8, 0], [2.0, 0.98, 0.88, 0.02], [1.84, 0.98, 0.78, 0]], r: 0.36})} m={m} d={m} nu={90} nv={10} ep={0.08} /><T k={k + "p"} S={() => bande([[0.2, 2.0, 0.8], [0.3, 1.5, 0.8], [0.26, 1.0, 0.78]], [[0.56, 2.02, 0.76], [0.66, 1.5, 0.76], [0.64, 0.96, 0.76]])} m={m} d={m} nu={20} nv={6} ep={0.06} /></>;
/** Chrono de poignet (repère de la main). */
export const Chrono: React.FC = () => <><T k="chr" S={() => anneau({K: [[0.94, 0.57, 0.57, 0], [0.74, 0.57, 0.57, 0]]})} m={mPeF} d={null} nu={60} nv={3} ep={0.06} /><M g={rond(0.46, 0.36, 0.14, 0.05)} m={mLa} p={[0, 0.84, 0.62]} /><M g={rond(0.34, 0.24, 0.16, 0.03)} m={mCy} p={[0, 0.84, 0.63]} /></>;
export const G: Forme = {...F0, jambe: 1.55, buste: 1.9, bras: 1.95, large: 2.1, prof: 1.02, ej: 0.98, eb: 1.02, main: 1, botte: 1};
export const FINE: Forme = {...F0, large: 1.46, eb: 0.7, ej: 0.72, main: 0.74, botte: 0.76};
export const KAITO: Fiche = {nom: "kaito", F: F0, taille: 0.44, peau: "#f8cfae", oeil: {nom: "milo", k: 1.28, haut: 1.42}, iris: "#ff9d2e", irisF: "#7a3206", sourcil: "#17505f", c: {bas: PETR, mJambe: jambeP, mBras: brasP, main: "#2c2a30", pied: <BotteKaito />, tientG: <Chrono />,
	coiffe: <Coiffe k="kaito" ton={PETROLE} o={{frange: (x, v) => 0.12 + 0.16 * v + 0.1 * x, cote: -0.3, dos: -0.72, pousse: 0.16, haut: 1.02, graine: 1, plus: pics(10, 1.08, 1.12, 0.2)}} />,
	buste: <><Haut /><Veste k="vK" /><Echarpe k="ecK" /><CeintureP k="ceK" /><Insigne p={[0, 1.24, -0.71]} r={[0, Math.PI, 0]} s={0.34} /></>}};
export const MIO: Fiche = {nom: "mio", F: FINE, taille: 0.42, peau: "#fbe0cd", oeil: {nom: "nina", k: 1.3, haut: 1.4}, iris: "#46c65a", irisF: "#14521f", sourcil: "#74244a", va: {levres: "#d8707e"}, c: {bas: PETF, mJambe: membre("jM", PETF, [[0.36, 0.4, CYANV], [0.56, 1, "#3a2430"]]), mBras: membre("bM", "#f4f6fa", [[0.2, 0.26, ORANGE]]), main: "#fbe0cd", pied: <BotteP c="#3a2430" />, tientD: <Bobine />, tientG: <Bobine />,
	coiffe: <Coiffe k="mio" ton={PRUNE} o={{frange: (_x, v) => 0.14 + 0.05 * v, cote: -0.72, dos: -0.7, haut: 0.92, graine: 3, plus: () => [...[0, 1, 2, 3, 4].map((i) => ({a: [0.1 + 0.06 * i, 0.82, -0.42], b: [0.5 + 0.12 * i, 1.42 - 0.1 * i, -0.95], c: [0.62 + 0.14 * i, 0.02 - 0.16 * i, -1.12 + 0.06 * i], r: 0.17, ra: 0.12, lisse: true} as Meche))]}} />,
	buste: <><Haut m={mBl} /><Veste k="vM" bas={0.55} l={1.1} ouv={0.34} /><CeintureP k="ceM" /><Insigne p={[0, 1.36, -0.7]} r={[0, Math.PI, 0]} s={0.3} /></>}};
function Bobine() {return <><T k="bob" S={() => anneau({K: [[0.98, 0.64, 0.64, 0], [0.86, 0.56, 0.56, 0], [0.7, 0.56, 0.56, 0], [0.58, 0.64, 0.64, 0]]})} m={mLa} d={null} nu={60} nv={12} /><T k="bobF" S={() => anneau({K: [[0.86, 0.6, 0.6, 0], [0.7, 0.6, 0.6, 0]]})} m={mCy} d={null} nu={60} nv={3} /></>;}
export const GORO: Fiche = {nom: "goro", F: G, taille: 0.5, peau: "#a9683f", oeil: {nom: "kael", k: 1.12, haut: 1.15, ouvre: -0.1}, iris: "#8a5a2a", irisF: "#3a200c", sourcil: "#231d2b", va: {barbe: "#2b222b"}, c: {bas: PETR, mJambe: jambeP, mBras: etoffe("#a9683f", 0, 0.62), main: "#33302f", pied: <BotteP />,
	coiffe: <><Coiffe k="goro" ton={EBENE} o={{n: 16, frange: () => 0.62, cote: 0.42, dos: 0.2, haut: 0.8, r: 0.13, front: () => 0.44, plus: chignon(0.98, -0.18, 0.26)}} /></>,
	buste: <><Haut m={mBl} /><Veste k="vG" ouv={0.36} /><Echarpe k="ecG" m={mJa} /><CeintureP k="ceG" /><Insigne p={[0, 1.24, -0.71]} r={[0, Math.PI, 0]} s={0.36} /></>}};
export const AYAME: Fiche = {nom: "ayame", F: {...FINE, jambe: 1.78}, taille: 0.45, peau: "#f3cdb0", oeil: {nom: "directrice", k: 1.26, haut: 1.25, colere: 0.12}, iris: "#7fd6e8", irisF: "#1c5a70", sourcil: "#231d2b", va: {levres: "#b8505e"}, c: {bas: PETF, mJambe: jambeP, mBras: membre("bA", ORANGE, [[0, 0.24, PETF], [0.3, 0.4, BANDE], [0.33, 0.37, JAUNE]]), main: "#f4f6fa", pied: <BotteP c="#26242a" />,
	coiffe: <Coiffe k="ayame" ton={EBENE} o={{frange: (x, v) => (Math.abs(x + 0.15) < 0.25 ? 0.42 : -0.02) + 0.05 * v, cote: -0.6, dos: -1.0, raie: -0.15, haut: 0.92, graine: 4, ymin: -1.95, plus: pans(-1.75, -0.85)}} />,
	buste: <><Haut m={mOr} /><CeintureP k="ceA" /><T k="capA" S={() => vetement({K: [[2.1, 0.92, 0.66, 0], [1.98, 1.5, 0.78, 0], [1.7, 2.06, 0.94, 0.01], [0.6, 2.24, 1.1, 0.05], [-1.2, 2.34, 1.32, 0.09]], n: 9, r: 0.32, g: () => 0.86, d: () => 0.86})} m={mPe} d={mOr} nu={280} nv={70} /><T k="capAo" S={() => morceau(vetement({K: [[2.1, 0.92, 0.66, 0], [1.98, 1.5, 0.78, 0], [1.7, 2.06, 0.94, 0.01], [0.6, 2.24, 1.1, 0.05], [-1.2, 2.34, 1.32, 0.09]], n: 9, r: 0.32, g: () => 0.86, d: () => 0.86}), 0, 1, 0.86, 0.91)} m={mBa} d={null} nu={280} nv={4} ep={0.065} /><T k="capAc" S={() => vetement({K: [[2.26, 0.96, 0.86, 0], [2.12, 0.86, 0.74, 0], [2.0, 0.98, 0.68, 0]], n: 1, r: 0.3, g: () => 0.6, d: () => 0.6})} m={mPe} d={mOr} nu={110} nv={12} ep={0.06} />{[-1, 1].map((s) => <M key={s} g={rond(0.2, 0.2, 0.1, 0.05)} m={mLa} p={[s * 0.98, 1.86, 0.74]} />)}<Insigne p={[0, 0.9, -1.2]} r={[0.12, Math.PI, 0]} s={0.5} /></>}};

// ---------------------------------------------------------------- les mariés, sa mère, les invités
const mNoirC = etoffe("#2a2733", 0.2), mIv = etoffe("#fbf3e6", 0.3), mRose = etoffe("#f2a6b4", 0.2), mVert = etoffe("#5d8a5a", 0.1), mBordeaux = etoffe("#8d3350", 0.3);
/** Costume : veste à revers, plastron, nœud papillon, boutonnière blanche. */
export const Costume: React.FC<{k: string; m: THREE.Material; noeud?: THREE.Material; fleur?: boolean; bas?: number}> = ({k, m, noeud, fleur, bas = -0.42}) => <><M g={rond(2.02, 1.98, 1.06, 0.07)} m={mBl} p={[0, 1.02, 0]} /><M g={rond(1.34, 0.26, 1.2, 0.12)} m={mBl} p={[0, 2.02, 0]} /><T k={k} S={() => vetement({K: [[2.1, 0.86, 0.6, 0], [1.95, 1.04, 0.62, 0], [0.8, 1.07, 0.64, 0.004], [bas, 1.13, 0.72, 0.012]], n: 5, r: 0.22, g: (q) => 0.34 * (1 - liss0(q * 1.9)) + 0.02 + 0.3 * cl(q - 0.75), d: (q) => 0.34 * (1 - liss0(q * 1.9)) + 0.02 + 0.3 * cl(q - 0.75)})} m={m} d={m} nu={200} nv={50} />{noeud && [-1, 1].map((s) => <M key={s} g={geo("noeud" + s, () => extr([[0, -0.05], [s * 0.3, -0.16], [s * 0.3, 0.16], [0, 0.05]], 0.1, ""))} m={noeud} p={[0, 1.88, 0.62]} />)}{fleur && <Fleur p={[0.62, 1.42, 0.7]} s={0.2} />}</>;
const liss0 = (x: number) => {const t = cl(x); return t * t * (3 - 2 * t);};
export const Fleur: React.FC<{p: P3; s: number; m?: THREE.Material}> = ({p, s, m = mBl}) => <group position={p} scale={s}>{[0, 1, 2, 3, 4].map((i) => <M key={i} g={geo("petale", () => {const g = new THREE.SphereGeometry(0.55, 10, 8); g.scale(1, 0.75, 0.4); return g;})} m={m} p={[Math.cos(i * 1.2566) * 0.6, Math.sin(i * 1.2566) * 0.6, 0]} />)}<M g={geo("coeurF", () => new THREE.SphereGeometry(0.34, 10, 8))} m={mJa} p={[0, 0, 0.18]} /></group>;
export const Robe: React.FC<{k: string; m: THREE.Material; bas: number; l: number; n?: number; ceint?: THREE.Material}> = ({k, m, bas, l, n = 11, ceint}) => <><M g={rond(2.03, 1.98, 1.06, 0.07)} m={m} p={[0, 1.02, 0]} /><T k={k} S={() => vetement({K: [[1.96, 1.02, 0.56, 0], [1.2, 1.05, 0.6, 0.004], [0.3, 1.06, 0.62, 0.01], [-0.5, (1.1 + l) / 2, 0.9, 0.07], [bas, l, l * 0.8, 0.11]], n, r: 0.3, g: () => 0, d: () => 0})} m={m} d={m} nu={260} nv={60} />{ceint && <T k={k + "ce"} S={() => anneau({K: [[0.42, 1.1, 0.67, 0], [0.18, 1.11, 0.68, 0]]})} m={ceint} d={null} nu={90} nv={3} ep={0.05} />}</>;
const Lunettes: React.FC = () => <>{[-1, 1].map((s) => <M key={s} g={geo("lun", () => new THREE.TorusGeometry(0.17, 0.022, 8, 28))} m={mLa} p={[s * 0.27, -0.06, 0.66]} />)}<M g={rond(0.16, 0.03, 0.03, 0.01)} m={mLa} p={[0, -0.04, 0.67]} /></>;
export const soulier = (c: string) => <Botte c={c} semelle="#17161a" />;
export const DAICHI: Fiche = {nom: "daichi", F: F0, taille: 0.44, peau: "#f2c49d", oeil: {nom: "milo", k: 1.22, haut: 1.3, ouvre: -0.1}, iris: "#8a5a30", irisF: "#3a1f0c", sourcil: "#55331f", c: {bas: "#2a2733", mJambe: mNoirC, mBras: mNoirC, main: "#f2c49d", pied: soulier("#1d1b24"),
	coiffe: <Coiffe k="daichi" ton={NOIX} o={{frange: (x) => 0.34 - 0.18 * x, cote: 0.16, dos: -0.4, pousse: 0.2, haut: 0.98, graine: 5}} />, buste: <Costume k="cosD" m={mNoirC} noeud={etoffe("#2458a8", 0.2)} fleur />}};
export const HANA: Fiche = {nom: "hana", F: FINE, taille: 0.42, peau: "#fde3d0", oeil: {nom: "nina", k: 1.3, haut: 1.42, triste: 0.08}, iris: "#5aa0d8", irisF: "#1e4a78", sourcil: "#b57d2c", va: {levres: "#e0707c"}, c: {bas: "#fbf3e6", mJambe: mIv, mBras: membre("bH", "#fbf3e6", [[0.62, 1.7, "#fbf3e6"]]), main: "#fde3d0", pied: soulier("#e9dcc6"),
	coiffe: <><Coiffe k="hana" ton={MIEL} o={{frange: (x, v) => (Math.abs(x) < 0.3 ? 0.34 : -0.1) + 0.05 * v, cote: -0.42, dos: -0.3, raie: 0.1, haut: 0.95, graine: 6, plus: chignon(0.3, -0.86, 0.34)}} />{[-0.62, -0.36, -0.1, 0.16, 0.42, 0.66].map((x, i) => <Fleur key={x} p={[x * 1.12, 0.98 - x * x * 0.4, 0.66 - Math.abs(x) * 0.34]} s={0.19} m={i % 2 ? mRose : mBl} />)}</>,
	buste: <><Robe k="roH" m={mIv} bas={-1.76} l={1.72} n={14} ceint={mRose} /></>}};
export const MERE: Fiche = {nom: "mere", F: FINE, taille: 0.41, peau: "#eec3a2", oeil: {nom: "directrice", k: 1.16, haut: 1.2, triste: 0.25}, iris: "#7a5a3a", irisF: "#3a2412", sourcil: "#9aa0ac", va: {rides: true}, c: {bas: "#8d3350", mJambe: mBordeaux, mBras: mBordeaux, main: "#eec3a2", pied: soulier("#4a2030"),
	coiffe: <><Coiffe k="mere" ton={ARGENT} o={{frange: (x) => 0.36 - 0.1 * x, cote: -0.25, dos: -0.25, raie: -0.2, haut: 0.95, graine: 7, plus: chignon(0.62, -0.72, 0.32)}} /><Lunettes /></>, buste: <Robe k="roM" m={mBordeaux} bas={-1.5} l={1.42} ceint={mLa} />}};
const TENUES_INV: [string, string, Ton, boolean][] = [["#3e5a86", "#3a4152", NOIX, false], ["#c98a3a", "#c98a3a", EBENE, true], ["#4f7a5c", "#33413a", MIEL, false], ["#7a5a94", "#7a5a94", NOIX, true], ["#5a5f6c", "#3a3d48", ARGENT, false], ["#c8707a", "#c8707a", EBENE, true]];
/** Invités humains (avant, ou sauvés) : six silhouettes. */
export const INVITES: Fiche[] = TENUES_INV.map(([c, b, ton, robe], i) => ({nom: "inv" + i, F: robe ? FINE : F0, taille: 0.42, peau: ["#f2c49d", "#c98f63", "#fbdcc4", "#8a5638", "#e6b088", "#f8cfae"][i], oeil: {nom: ["milo", "nina", "kael", "nina", "come", "directrice"][i], k: 1.18, haut: 1.25}, iris: ["#5a7ab0", "#7a4a20", "#4a8a5a", "#4a2a18", "#6a6a72", "#8a5ab0"][i], sourcil: ton[1], c: {bas: b, mJambe: etoffe(b, 0.2), mBras: etoffe(c, 0.2), pied: soulier("#2a2430"),
	coiffe: <Coiffe k={"inv" + i} ton={ton} o={robe ? {frange: (x, v) => 0.18 + 0.06 * v + 0.1 * x, cote: -0.7, dos: -0.95, graine: 8 + i, haut: 0.94} : {frange: (x, v) => 0.3 + 0.08 * v - 0.1 * x, cote: 0.16, dos: -0.38, graine: 8 + i, pousse: i % 2 ? -0.14 : 0.14}} />, buste: robe ? <Robe k={"roI" + i} m={etoffe(c, 0.2)} bas={-1.3} l={1.4} ceint={etoffe(b, 0.2)} /> : <Costume k={"coI" + i} m={etoffe(c, 0.2)} noeud={mNoirC} />}}));

// ---------------------------------------------------------------- les Kuroma : encre noire durcie, fissures violettes, un nom sur la poitrine
const VIO = "#a34dff", ENC = "#17121f";
const fissures = (k: string, g0: number) => memo("ytFi" + k, () => {const f = (fond: string) => (g: CanvasRenderingContext2D) => {g.fillStyle = fond; g.fillRect(0, 0, 512, 512); g.lineCap = "round"; g.lineJoin = "round"; let s = g0 * 9301 + 7; const a = () => {s = (s * 16807 + 11) % 2147483647; return (s % 10007) / 10007;}; for (let i = 0; i < 7; i++) {let x = a() * 512, y = a() * 512, d = a() * 6.28; for (const [w, c] of [[9, "#6a1fd0"], [4, "#d9a6ff"]] as const) {let X = x, Y = y, D = d; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(X, Y); for (let j = 0; j < 6; j++) {D += (((i * 37 + j * 53) % 17) / 17 - 0.5) * 1.9; X += Math.cos(D) * 42; Y += Math.sin(D) * 42; g.lineTo(X, Y);} g.stroke();}}};
	const m = new THREE.MeshStandardMaterial({color: "#ffffff", map: toile("ytFiA" + k, 512, 512, f(ENC)), emissiveMap: toile("ytFiB" + k, 512, 512, f("#07040c"))}); m.map!.wrapS = m.map!.wrapT = m.emissiveMap!.wrapS = m.emissiveMap!.wrapT = THREE.RepeatWrapping; m.userData.lueur = 0.9; return m;});
const mEnc = etoffe(ENC, 0.1), mEncV = etoffe("#2c1c48", 0.1);
/** Visage de Kuroma : yeux taillés, gueule en dents de scie, lueur violette. `o` = ouverture de la gueule 0-1 (4 crans). */
const FaceK: React.FC<{type: number; o?: number; marie?: boolean}> = ({type, o = 0.3, marie}) => {const q = Math.round(cl(o) * 4) / 4, k = `fk${type}${q}${marie}`; const m = memo("ytM" + k, () => new THREE.MeshBasicMaterial({map: toile(k, 1024, 1024, (g) => {
	const C = 512, U = 620 * (marie ? 1.7 : 1.8), trait = (P: [number, number][], c: string) => {g.fillStyle = c; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(C + x * U, C - y * U) : g.moveTo(C + x * U, C - y * U))); g.closePath(); g.fill();};
	g.shadowColor = VIO; for (const s of [-1, 1]) {const e: [number, number][] = marie ? [[s * 0.1, 0.02], [s * 0.42, 0.17], [s * 0.4, 0.05], [s * 0.24, -0.06]] : [[[s * 0.12, 0.0], [s * 0.4, 0.13], [s * 0.36, -0.06], [s * 0.2, -0.08]], [[s * 0.16, 0.08], [s * 0.36, 0.08], [s * 0.38, -0.08], [s * 0.18, -0.1]], [[s * 0.1, 0.05], [s * 0.44, 0.1], [s * 0.3, -0.02]]][type % 3] as [number, number][]; g.shadowBlur = 34; trait(e, VIO); g.shadowBlur = 10; const cx = e.reduce((a, p) => a + p[0], 0) / e.length, cy = e.reduce((a, p) => a + p[1], 0) / e.length; trait(e.map(([x, y]) => [cx + (x - cx) * 0.62, cy + (y - cy) * 0.58]), "#fff3ff"); if (marie) {g.shadowBlur = 0; g.fillStyle = "#3b0a80"; g.beginPath(); g.arc(C + cx * U, C - cy * U, 17, 0, 7); g.fill();}}
	const w = marie ? 0.42 : 0.34, h = 0.05 + 0.2 * q, n = 8, H: [number, number][] = [], B: [number, number][] = []; for (let i = 0; i <= n; i++) {const x = -w + (2 * w * i) / n, a = 1 - Math.pow(x / w, 2), y0 = -0.24 + 0.07 * (1 - a); H.push([x, y0 + h * 0.32 * a - (i % 2 ? 0.055 + 0.05 * q : 0)]); B.push([x, y0 - h * a + (i % 2 ? 0 : 0.05 + 0.05 * q) - 0.03]);} g.shadowBlur = 30; trait([...H, ...B.reverse()], VIO); g.shadowBlur = 0; trait([...H, ...B].map(([x, y]) => [x * 0.9, -0.27 + (y + 0.27) * 0.55]), "#f0d9ff");
}), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2})); return <mesh geometry={plaqueVisage()} material={m} renderOrder={3} />;};
/** Nom gravé sur la poitrine, en lettres de lumière. */
export const NomK: React.FC<{nom: string; p: P3; s: number; k?: number}> = ({nom, p, s, k = 1}) => {const m = memo("ytNom" + nom, () => new THREE.MeshBasicMaterial({map: toile("ytNomT" + nom, 1024, 384, (g) => {g.font = "900 250px Outfit, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = VIO; g.shadowBlur = 46; g.lineWidth = 26; g.strokeStyle = VIO; g.strokeText(nom, 512, 200, 940); g.strokeText(nom, 512, 200, 940); g.shadowBlur = 0; g.fillStyle = "#fff6ff"; g.fillText(nom, 512, 200, 940);}), transparent: true, depthWrite: false, toneMapped: false})); return <mesh position={p} scale={[s * (0.98 + 0.05 * k), s * 0.375, 1]} material={m} renderOrder={4} geometry={geo("nomP", () => new THREE.PlaneGeometry(1, 1))} />;};
const pic = (l: number, r: number) => geo(`pic${l}${r}`, () => {const g = new THREE.ConeGeometry(r, l, 5); g.translate(0, l / 2, 0); return g;});
const Pics: React.FC<{L: [P3, P3, number, number][]; m?: THREE.Material}> = ({L, m = mEnc}) => <>{L.map(([p, r, l, e], i) => <M key={i} g={pic(l, e)} m={m} p={p} r={r} />)}</>;
const Griffes: React.FC<{l?: number}> = ({l = 0.5}) => <Pics L={[-0.32, 0, 0.32].map((x) => [[x, -0.36, 0.2], [Math.PI - 0.25, 0, 0], l, 0.13])} m={mEncV} />;
const flammes = (n: number, h: number, g: number) => (): Meche[] => [...pics(n, 0.86, h, g, 0.24)(), ...pics(6, 0.3, h + 0.22, g + 1, 0.26)()];
const TeteK: React.FC<{k: string; h: number; g: number}> = ({k, h, g}) => <M g={geoCheveux("ytK" + k, flammes(9, h, g), {front: () => 0.36, cote: -0.1, nuque: -0.6, ep: 0.1, bord: 0.05, racine: 0.05, bas: ENC, haut: "#3a1f66", pas: 0.036, k: 0.05, ymin: -0.9})} m={mCheveux("ytK" + k, VIO, ENC, "#7a35e0", 0.72)} />;
const NOMS = ["SORA", "KENJI", "AKIRA", "YUMI", "TARO", "NAO", "RIKU", "EMI"];
/** Kuroma d'invité : `i` choisit la silhouette (trapu, long, large), le visage et le nom. */
export const kuroma = (i: number, gueule = 0.3): Fiche => {const t = i % 3, q = Math.round(cl(gueule) * 4) / 4; return memo(`ytKu${i % 24}${q}`, () => ({nom: "ku" + i, F: [{...F0, eb: 0.92, main: 1, bras: 1.8}, {...F0, jambe: 1.9, bras: 2.2, large: 1.4, eb: 0.7, ej: 0.66}, {...F0, large: 2.1, buste: 1.85, prof: 1.05, eb: 1.05, main: 1.15, ej: 0.95, botte: 0.95, bras: 1.9}][t], taille: 0.55 + 0.03 * (i % 4), peau: ENC, oeil: {nom: "milo"}, iris: VIO, noir: true, face: <FaceK type={i} o={q} />,
	c: {bas: ENC, main: ENC, manche: ENC, mTorse: fissures("t" + (i % 4), i % 4), mBras: fissures("b" + (i % 3), 5 + (i % 3)), mJambe: fissures("j" + (i % 3), 9 + (i % 3)), coiffe: <TeteK k={"k" + t} h={[1.05, 1.35, 0.9][t]} g={t} />, pied: <M g={rond(1, 0.6, 1.2, 0.12)} m={mEnc} p={[0, 0.3, 0.08]} />, tientD: <Griffes />, tientG: <Griffes />,
		buste: <><NomK nom={NOMS[i % NOMS.length]} p={[0, 1.3, 0.56]} s={1.7} /><Pics L={[[[-0.95, 1.95, 0], [0, 0, 0.7], 0.7, 0.24], [[0.95, 1.95, 0], [0, 0, -0.7], 0.7, 0.24], [[-0.7, 2.0, -0.3], [-0.5, 0, 0.3], 0.55, 0.2], [[0.7, 2.0, -0.3], [-0.5, 0, -0.3], 0.55, 0.2]]} /></>}} as Fiche));};
/** Le marié-Kuroma : deux fois et demie un homme, cornes, queue-de-pie en lambeaux, boutonnière blanche. */
export const mariek = (gueule = 0.3): Fiche => {const q = Math.round(cl(gueule) * 4) / 4; return memo("ytMK" + q, () => ({nom: "mariek", F: {jambe: 1.6, buste: 2.0, bras: 2.35, large: 2.35, prof: 1.12, ej: 1.0, eb: 1.12, main: 1.3, botte: 1.05}, taille: 0.92, peau: ENC, oeil: {nom: "milo"}, iris: VIO, noir: true, face: <FaceK type={0} o={q} marie />,
	c: {bas: ENC, main: ENC, manche: ENC, mTorse: fissures("mt", 21), mBras: fissures("mb", 22), mJambe: fissures("mj", 23), pied: <M g={rond(1, 0.6, 1.25, 0.12)} m={mEnc} p={[0, 0.3, 0.1]} />, tientD: <Griffes l={0.62} />, tientG: <Griffes l={0.62} />,
		coiffe: <><TeteK k="mk" h={1.1} g={4} />{[-1, 1].map((s) => <M key={s} g={geo("corneK" + s, () => {const c = new THREE.CatmullRomCurve3([[0, 0, 0], [0.42, 0.12, 0], [0.72, 0.5, 0.05], [0.62, 1.1, 0.2]].map(([x, y, z]) => new THREE.Vector3(s * x, y, z))), g = new THREE.TubeGeometry(c, 30, 0.2, 8, false), P = g.getAttribute("position"); for (let i = 0; i <= 30; i++) {const o = c.getPoint(i / 30), r = Math.max(0.02, 1 - Math.pow(i / 30, 1.4)); for (let j = 0; j <= 8; j++) {const n = i * 9 + j; P.setXYZ(n, o.x + (P.getX(n) - o.x) * r, o.y + (P.getY(n) - o.y) * r, o.z + (P.getZ(n) - o.z) * r);}} g.computeVertexNormals(); return g;})} m={mEncV} p={[s * 0.52, 0.5, 0]} />)}</>,
		buste: <><NomK nom="ISAO" p={[0, 1.22, 0.74]} s={1.75} /><T k="queue" S={() => vetement({K: [[2.06, 0.9, 0.6, 0], [1.9, 1.08, 0.64, 0], [0.6, 1.1, 0.68, 0.01], [-1.1, 1.3, 1.0, 0.07]], n: 8, r: 0.22, g: (v) => 0.72 + 0.5 * v, d: (v) => 0.72 + 0.5 * v, dents: [9, 0.5]})} m={mEncV} d={etoffe("#5a22a8", 0.1)} nu={260} nv={60} /><Fleur p={[0.78, 1.72, 0.76]} s={0.19} /><Pics L={[[[-1.0, 1.98, 0], [0, 0, 0.75], 0.95, 0.28], [[1.0, 1.98, 0], [0, 0, -0.75], 0.95, 0.28], [[-0.7, 2.02, -0.3], [-0.6, 0, 0.3], 0.75, 0.24], [[0.7, 2.02, -0.3], [-0.6, 0, -0.3], 0.75, 0.24]]} /></>}} as Fiche));};
export {Cheveux, Guimpe, NEIGE};
