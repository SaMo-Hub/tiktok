// « La flamme blanche » partie 5 : « La finale » (a26, 18/12/2026) — objets propres à l'épisode (additifs : a22-a25 inchangés).
//  - `CachotF` (lieu `cachot` : cellule de pierre noire, porte de fer qui s'ouvre, escalier qui monte, rai violet sous la porte) ;
//  - `YeuxCachot` (les six yeux de l'Orbe dans le noir) ; `Estrade` (podium de la directrice et de Côme) ;
//  - `Dragon` (serpent de flammes : chaîne de segments le long d'une courbe, tête à mâchoire, ailes) ;
//  - `OmbreGeante` (silhouette immense de l'ombre de Milo : six yeux, sourire, gueule) ;
//  - `GouttesDorees` (la lame qui fond), `PoingOmbre` (main d'ombre), `BrecheMur` (le mur de l'arène éclaté), `Chaise` (litière de la mère),
//    `Rubans` (onde noire et blanche) ; `VilleNuit` n'existe pas : la ville éteinte est `TerrasseNuit` (LieuNuit) avec sa fonction `lum`.
import React, {useMemo} from "react";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import type {V3} from "./Decor4";
import {ADDITIF, Halo, Lot, Maillages, Point, boite, cylindre} from "./Archi4";
import {Flamme} from "./Decor4";
import {alea, halo} from "./Tex4";
import {dalles3, matJeu, matLumi, matUni, pierre2} from "./Mat4";
import {Perso4, Tenue4, Angles4} from "./Perso4";
import {NoirPlat, PetitOeil} from "./ObjetsFoudre";
import type {Eclairage4Props} from "./Eclairage4";
import {texBruit} from "./FX5";
import {Sprites, Spr} from "./FXDeuxiemeVie";
import {VerreSombre} from "./OrbeSombre5";

const cl = THREE.MathUtils.clamp;
const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a), 0, 1);
const lis = (k: number) => k * k * (3 - 2 * k);
const mx = (a: number, b: number, s: number) => a + (b - a) * s;

// ---------------------------------------------------------------- cachot
export const CACHOT = {O: [37000, 0, 0] as V3};
/** Cellule de pierre noire (x ±6, z −7…12, haut 9), porte de fer en z 12,2 (charnière à x −2,2, s'ouvre vers +z), palier puis escalier qui monte vers +z
 *  (1 de haut pour 2 de long), torches rares. `porte` 0…1 ; `lueur` 0…1 = rai violet sous la porte (de l'autre côté : Zéphine). */
export const CachotF: React.FC<{t: number; porte?: number; lueur?: number; glisse?: number; grille?: boolean; fill?: number}> = ({t, porte = 0, lueur = 0, glisse = 0, grille = false, fill = 1}) => {
	const lot = useMemo(() => {
		const pi = matJeu("cachf-pierre", pierre2("cachf", ["#5a5666", "#686476", "#4c4858", "#767088"], "#1a1822", 6), 4, {relief: 1.1});
		const sol = matJeu("cachf-sol", dalles3("cachf", ["#46424e", "#524e5c", "#3c3846"], "#16141c", 5), 8, {rug: 0.9});
		const l = new Lot();
		l.box(sol, [0, -0.2, 2.5], [14, 0.4, 20]);
		l.box(pi, [0, 4.5, -7.4], [14, 9, 0.8]);
		for (const s of [-1, 1]) l.box(pi, [s * 6.6, 4.5, 2.6], [0.8, 9, 20]);
		l.box(pi, [0, 9.4, 2.5], [14, 0.8, 20]);
		for (const s of [-1, 1]) l.box(pi, [s * 4.4, 4.5, 12.2], [4.4, 9, 0.8]);
		l.box(pi, [0, 8.4, 12.2], [4.4, 2.0, 0.8]);
		// palier et escalier
		l.box(sol, [0, -0.2, 14.6], [9.6, 0.4, 4.0]);
		for (let n = 0; n < 20; n++) l.box(sol, [0, (n + 1) / 2, 17.6 + 2 * n], [9.6, n + 1, 2]);
		for (const s of [-1, 1]) l.box(pi, [s * 5.2, 20, 36], [0.8, 40, 46]);
		l.add(pi, boite(10.4, 0.8, 46), [0, 18.7, 37.2], [-0.4636, 0, 0]);
		l.box(pi, [0, 20, 60], [11, 40, 0.8]);
		// pierres du fond : quelques blocs en saillie pour que la paroi ne soit pas plate
		for (const [x, y, w, h] of [[-4.2, 6.4, 1.6, 1.0], [3.4, 2.2, 1.9, 1.2], [-1.0, 8.0, 2.4, 0.9], [5.0, 7.2, 1.3, 1.1]] as number[][]) l.box(pi, [x, y, -6.8], [w, h, 0.5]);
		return l.fusion();
	}, []);
	const fer = useMemo(() => matUni("#2a2832", 0.5, 0.75), []);
	const sol = useMemo(() => matUni("#bfa0ff", 1), []);
	void sol;
	const ang = -porte * 1.75;
	const glow = useMemo(() => new THREE.MeshBasicMaterial({map: halo(), color: new THREE.Color(1.5, 0.7, 2.6), transparent: true, depthWrite: false, toneMapped: false, ...ADDITIF}), []);
	const rai = useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color(3.2, 2.4, 4.4), toneMapped: false, transparent: true, ...ADDITIF}), []);
		glow.opacity = 0.45 * lueur * (1 - porte); rai.opacity = 0.8 * lueur * (1 - porte) * (0.85 + 0.15 * Math.sin(t * 61));
	return <group>
		<Maillages lot={lot} />
		{/* porte de fer, bandes et rivets (v5 : `grille` = porte à barreaux fins, vide au niveau de la tête d'un homme assis) */}
		{grille ? <group position={[-2.2, 0.35, 12.2]} rotation={[0, ang, 0]}>
			{[0.05, 4.35].map((x) => <mesh key={x} geometry={boite(0.2, 7.0, 0.2)} material={fer} position={[x, 3.5, 0]} castShadow />)}
			{[0.3, 5.5, 6.85].map((y) => <mesh key={y} geometry={boite(4.4, 0.2, 0.2)} material={fer} position={[2.2, y, 0]} castShadow />)}
			{[-1, 1].flatMap((sg) => [0.31, 0.93, 1.55].map((o) => <mesh key={sg + "-" + o} geometry={boite(0.1, 6.9, 0.1)} material={fer} position={[2.2 + sg * o, 3.5, 0]} castShadow />))}
			<mesh geometry={boite(0.7, 0.9, 0.3)} material={fer} position={[3.75, 3.2, 0.1]} castShadow />
		</group> : <group position={[-2.2, 0.35, 12.2]} rotation={[0, ang, 0]}>
			<mesh geometry={boite(4.4, 7.0, 0.3)} material={fer} position={[2.2, 3.5, 0]} castShadow />
			{[1.0, 3.5, 6.0].map((y) => <mesh key={y} geometry={boite(4.5, 0.4, 0.42)} material={fer} position={[2.2, y, 0]} />)}
			{[-1.9, -0.6, 0.7, 1.9].map((x) => [1.0, 3.5, 6.0].map((y) => <mesh key={x + "-" + y} geometry={boite(0.22, 0.22, 0.5)} material={fer} position={[2.2 + x, y, 0]} />))}
			<mesh geometry={boite(0.9, 0.9, 0.2)} material={fer} position={[3.7, 3.5, 0.3]} />
		</group>}
		{/* v5 : la lueur violette se voit entre les barreaux */}
		{grille && lueur > 0.01 && porte < 0.98 && <mesh material={glow} position={[0, 3.8, 12.9]} scale={[4.6, 7.0, 1]} renderOrder={3}><planeGeometry args={[1, 1]} /></mesh>}
		{/* rai violet : sur le sol dans la cellule, et la fente sous la porte fermée */}
		{lueur > 0.01 && porte < 0.98 && <>
			<mesh material={glow} position={[0, 0.06, 11.0]} rotation={[-Math.PI / 2, 0, 0]} scale={[4.2, 2.2, 1]} renderOrder={4}><planeGeometry args={[1, 1]} /></mesh>
			{glisse > 0.01 && (() => {const len = 15.4 * glisse, zc = 12.0 - len / 2; return <>
				<mesh material={rai} position={[0, 0.07, zc]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={5}><planeGeometry args={[0.5, len]} /></mesh>
				<mesh material={glow} position={[0, 0.06, zc]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.0, len, 1]} renderOrder={4}><planeGeometry args={[1, 1]} /></mesh>
				<pointLight position={[0, 0.5, 12.0 - len]} color="#b080ff" intensity={14 * glisse} distance={8} decay={1.6} />
			</>;})()}
			<mesh material={rai} position={[0, 0.2, 12.0]} renderOrder={5}><planeGeometry args={[4.3, 0.32]} /></mesh>
			<pointLight position={[0, 0.7, 10.6]} color="#b080ff" intensity={30 * lueur * (1 - porte)} distance={16} decay={1.6} />
		</>}
		{/* remplissage froid très faible : on lit la cellule et le visage sans que ce soit une pièce éclairée */}
		<pointLight position={[-2.5, 8.0, 0.5]} color="#7a88d8" intensity={24 * fill} distance={26} decay={1.3} />
		<pointLight position={[3.5, 3.0, 8.5]} color="#6a78c0" intensity={10 * fill} distance={16} decay={1.5} />
		{/* torches de l'escalier */}
		{([[4.2, 10.0, 27.6], [-4.2, 18.6, 43.6]] as V3[]).map((q, i) => <group key={i}>
			<mesh geometry={boite(0.4, 0.4, 1.0)} material={fer} position={[q[0], q[1] - 0.9, q[2]]} />
			<Flamme p={[q[0] * 0.9, q[1], q[2]]} s={1.5} t={t} g={i * 2 + 1} />
			<Point p={[q[0] * 0.8, q[1] + 0.4, q[2]]} c="#ff9440" i={(i === 0 ? 120 : 70) * fill} portee={26} />
		</group>)}
	</group>;
};
export const ECL_CACHOT: Partial<Eclairage4Props> = {
	amb: "nuit", ciel: "#05040a", brume: ["#06050a", 30, 120], hemi: ["#3a3a60", "#07060c", 0.22], soleil: {c: "#8090d0", i: 0.0, ombre: 20},
};

/** Les six yeux de l'Orbe dans le noir : ouverts un par un (`o` = 0…1 chacun), qui se rapprochent (`k` 0…1) vers la caméra (+z). */
export const YeuxCachot: React.FC<{t0: number; t: number; k?: number; s?: number; centre?: V3}> = ({t0, t, k = 0, s = 1, centre = [0, 5.2, -6.7]}) => {
	centre = [centre[0], centre[1] + 1.7 * k, centre[2]];   // v4 : ils montent en approchant (le plus bas reste au-dessus des cheveux de Milo)
	const place: [number, number, number][] = [[-3.6, 1.8, 1.0], [-1.6, 2.9, 1.15], [1.7, 2.7, 1.1], [3.8, 1.5, 0.95], [-2.6, -0.5, 0.8], [2.6, -0.7, 0.85]];
	return <>{place.map(([x, y, sc], i) => <PetitOeil key={i} p={[centre[0] + x * (1 - 0.18 * k), centre[1] + y * (1 - 0.1 * k), centre[2] + 6.0 * k]} lacet={0} w={(1.7 + 1.6 * k) * sc * s} o={lis(k01(t, t0 + i * 0.22, t0 + i * 0.22 + 0.4)) * (0.92 + 0.08 * Math.sin(t * 7 + i))} />)}</>;
};

// ---------------------------------------------------------------- estrade
export const Estrade: React.FC<{p: V3; ry?: number; t: number; sansMats?: boolean}> = ({p, ry = 0, t, sansMats}) => {
	const pierre = useMemo(() => matJeu("estr-pierre", pierre2("estr", ["#b8aa8e", "#c6b898", "#a89a7e", "#d0c2a2"], "#5a5040", 4), 3, {relief: 0.8}), []);
	const or = useMemo(() => matUni("#d6a437", 0.32, 0.75), []);
	const toile = useMemo(() => matUni("#5a2a9a", 0.85, 0, 0, true), []);
	return <group position={p} rotation={[0, ry, 0]}>
		<mesh geometry={boite(11, 1.4, 6)} material={pierre} position={[0, 0.7, 0]} castShadow receiveShadow />
		<mesh geometry={boite(11.4, 0.3, 6.4)} material={or} position={[0, 1.45, 0]} castShadow />
		<mesh geometry={boite(5.6, 0.7, 1.6)} material={pierre} position={[0, 0.35, 3.8]} castShadow receiveShadow />
		<mesh position={[0, 0.9, 3.04 + 0.02 * Math.sin(t * 2)]}><planeGeometry args={[9.6, 0.9]} /><primitive object={toile} attach="material" /></mesh>
				{!sansMats && [-5.2, 5.2].map((x) => <group key={x}><mesh geometry={cylindre(0.1, 0.14, 7, 8)} material={or} position={[x, 5.0, 2.6]} castShadow /><mesh position={[x + (x > 0 ? -1.0 : 1.0), 7.6 + 0.12 * Math.sin(t * 3 + x), 2.6]}><planeGeometry args={[2.0, 1.4]} /><primitive object={toile} attach="material" /></mesh></group>)}
	</group>;
};

// ---------------------------------------------------------------- chaise à porteurs de la mère
/** Accoudoirs de la chaise (repère de la chaise) : à l'extérieur des bras de la mère, sous ses avant-bras. */
export const ACC_X = 1.62, ACC_Y = 2.1;
export const Chaise: React.FC<{p: V3; ry?: number; accoudoirs?: boolean}> = ({p, ry = 0, accoudoirs}) => {
	const bois = useMemo(() => matUni("#6a4224", 0.85), []), tissu = useMemo(() => matUni("#8a1a3a", 0.8), []);
	return <group position={p} rotation={[0, ry, 0]}>
		{accoudoirs && [-1, 1].map((c) => <group key={"ac" + c}>
			<mesh geometry={boite(0.34, 0.22, 1.9)} material={bois} position={[c * ACC_X, ACC_Y, -0.05]} castShadow />
			<mesh geometry={boite(0.24, ACC_Y - 0.6, 0.24)} material={bois} position={[c * ACC_X, (ACC_Y + 0.6) / 2, 0.78]} castShadow />
		</group>)}
		<mesh geometry={boite(2.2, 0.3, 2.2)} material={bois} position={[0, 0.5, 0]} castShadow />
		<mesh geometry={boite(1.9, 0.18, 1.9)} material={tissu} position={[0, 0.72, 0]} />
		<mesh geometry={boite(2.2, 2.2, 0.3)} material={bois} position={[0, 1.7, -1.05]} castShadow />
					{/* brancards sous le siège (v4 : plus jamais devant les jambes) */}
			{[-0.85, 0.55].map((z) => <mesh key={z} geometry={cylindre(0.1, 0.1, 7.2, 8)} material={bois} position={[0, 0.45, z]} rotation={[0, 0, Math.PI / 2]} castShadow />)}
		{[-1, 1].map((s) => [-1, 1].map((z) => <mesh key={s + "-" + z} geometry={boite(0.2, 0.5, 0.2)} material={bois} position={[s * 0.95, 0.2, z * 0.95]} />))}
	</group>;
};

// ---------------------------------------------------------------- dragon de feu
const texAile = (() => {let tt: THREE.CanvasTexture | null = null; return () => {
	if (tt) return tt;
	const c = document.createElement("canvas"); c.width = 256; c.height = 128; const g = c.getContext("2d")!;
	const gr = g.createLinearGradient(0, 64, 256, 64); gr.addColorStop(0, "rgba(255,240,170,0.95)"); gr.addColorStop(0.5, "rgba(255,150,40,0.8)"); gr.addColorStop(1, "rgba(255,80,10,0.0)");
	g.fillStyle = gr; g.beginPath(); g.moveTo(0, 54);
	const bout = [[256, 4], [226, 40], [256, 52], [214, 70], [256, 88], [200, 96], [250, 124], [150, 104], [70, 126]];
	for (const [x, y] of bout) g.lineTo(x, y);
	g.lineTo(0, 74); g.closePath(); g.fill();
	tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return tt;
};})();
const ICO = new THREE.IcosahedronGeometry(1, 0), CONE = new THREE.ConeGeometry(1, 1, 5);
const Q_Z = new THREE.Vector3(0, 0, 1);
const quatVers = (d: THREE.Vector3) => new THREE.Quaternion().setFromUnitVectors(Q_Z, d.clone().normalize());
/** Serpent de flammes : la tête suit `chemin(t)`, le corps `chemin(t − i·lag)` (il sort du point de départ). `s` = taille ; `bouche` 0…1 ; `ailes` 0…1 (ouverture) ;
 *  `lumiere` = intensité de la lumière portée par la tête (0 = aucune). `n` segments. */
export const Dragon: React.FC<{t: number; chemin: (t: number) => V3; n?: number; lag?: number; s?: number; bouche?: number; ailes?: number; lumiere?: number; o?: number; echelleCorps?: number; t0?: number; coupe?: {z: number; y: number}}> = ({t, chemin, n = 54, lag = 0.045, s = 1, bouche = 0.3, ailes = 1, lumiere = 1, o = 1, echelleCorps = 1, t0 = -1e9, coupe}) => {
	const mats = useMemo(() => Array.from({length: 7}, (_, i) => {
		const c = new THREE.Color().lerpColors(new THREE.Color("#ffb82a"), new THREE.Color("#e02a06"), i / 6), e = new THREE.Color().lerpColors(new THREE.Color("#ff8a14"), new THREE.Color("#d82000"), i / 6);
		return new THREE.MeshStandardMaterial({color: c, emissive: e, emissiveIntensity: 1.25, flatShading: true, roughness: 0.6});
	}), []);
	const coque = useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color(1.7, 0.5, 0.08), transparent: true, opacity: 0.07, depthWrite: false, toneMapped: false, ...ADDITIF}), []);
	const pointe = useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.3, 0.35), transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, ...ADDITIF}), []);
	const aile = useMemo(() => new THREE.MeshBasicMaterial({map: texAile(), color: new THREE.Color(1.5, 0.62, 0.16), alphaTest: 0.4, side: THREE.DoubleSide, toneMapped: false}), []);
	const pts = useMemo(() => Array.from({length: n + 1}, (_, i) => chemin(t - i * lag)), [t, n, lag, chemin]);
	const T = (i: number) => i / n;
	const tete = new THREE.Vector3(...pts[0]), dirT = tete.clone().sub(new THREE.Vector3(...pts[3])).normalize();
	const qT = quatVers(dirT);
	const iAile = Math.round(n * 0.12);
	const pa = new THREE.Vector3(...pts[iAile]), da = pa.clone().sub(new THREE.Vector3(...pts[iAile + 3])).normalize(), qa = quatVers(da);
	const bat = 0.55 * ailes * Math.sin(t * 7.5);
	return <group>
		{pts.slice(1).map((P, j) => {
			const i = j + 1, Pn = new THREE.Vector3(...pts[i - 1]), Pi = new THREE.Vector3(...P), d = Pn.clone().sub(Pi), len = d.length();
			if (len < 1e-4 || t - i * lag < t0 || (coupe && P[2] < coupe.z && P[1] > coupe.y)) return null;
			const r = s * echelleCorps * (1.5 * (1 - 0.6 * Math.pow(T(i), 0.9))) * (1 + 0.06 * Math.sin(t * 14 + i));
			const q = quatVers(d);
			return <group key={i} position={P} quaternion={q}>
				<mesh geometry={ICO} material={mats[Math.min(6, Math.floor(T(i) * 7))]} scale={[r, r * 0.92, r * 1.5]} castShadow={false} />
				<mesh geometry={ICO} material={coque} scale={[r * 1.5, r * 1.45, r * 1.9]} renderOrder={6} />
				{i % 2 === 0 && <mesh geometry={CONE} material={pointe} position={[0, r * 1.15, 0]} scale={[r * 0.5, r * 1.6, r * 0.5]} renderOrder={7} />}
				{i % 4 === 0 && <Halo p={[0, 0, 0]} c="#ff8a20" s={r * 5} o={0.3 * o} />}
			</group>;
		})}
		{/* tête : crâne, museau, mâchoire qui s'ouvre, cornes, yeux blancs */}
		<group position={pts[0]} quaternion={qT} scale={s * 1.25}>
			<mesh geometry={boite(2.4, 1.8, 3.0)} material={mats[0]} position={[0, 0, 0]} />
			<mesh geometry={boite(1.7, 1.0, 2.8)} material={mats[0]} position={[0, -0.1, 2.6]} />
			<group position={[0, -0.8, 1.0]} rotation={[bouche * 0.7, 0, 0]}><mesh geometry={boite(1.5, 0.5, 2.8)} material={mats[1]} position={[0, 0, 1.4]} /></group>
			{[-1, 1].map((c) => <group key={c}>
				<mesh geometry={CONE} material={mats[0]} position={[c * 0.95, 1.4, -1.1]} rotation={[-1.1, 0, c * 0.2]} scale={[0.4, 2.6, 0.4]} />
				<mesh geometry={boite(0.5, 0.4, 0.5)} material={matLumi("#ffffff", 3)} position={[c * 1.05, 0.45, 0.9]} />
				<mesh geometry={CONE} material={matLumi("#ffffff", 2.2)} position={[c * 0.5, -0.55, 3.4]} rotation={[Math.PI, 0, 0]} scale={[0.14, 0.5, 0.14]} />
			</group>)}
			<mesh geometry={ICO} material={coque} scale={[2.6, 2.2, 3.8]} position={[0, 0, 1]} renderOrder={6} />
			<Halo p={[0, 0, 1]} c="#ffc060" s={11} o={0.35 * o} />
		</group>
		{/* ailes */}
		<group position={pts[iAile]} quaternion={qa} scale={s}>
			{[-1, 1].map((c) => <group key={c} rotation={[0, 0, c * (0.25 + bat)]}>
				<mesh position={[c * 6.2, 0.4, -1.0]} rotation={[-Math.PI / 2, 0, c > 0 ? 0 : Math.PI]} scale={[ailes * 1, 1, 1]} material={aile} renderOrder={8}><planeGeometry args={[12, 6.5]} /></mesh>
			</group>)}
		</group>
		{lumiere > 0 && <pointLight position={pts[Math.round(n * 0.04)]} color="#ffb870" intensity={900 * lumiere * s} distance={140} decay={1.5} />}
	</group>;
};

// ---------------------------------------------------------------- ombre géante
const texSourireG = (() => {let tt: THREE.CanvasTexture | null = null; return () => {
	if (tt) return tt;
	const c = document.createElement("canvas"); c.width = 512; c.height = 192; const g = c.getContext("2d")!;
	g.fillStyle = "#fbf6ff"; g.beginPath(); g.moveTo(14, 26); g.quadraticCurveTo(256, 230, 498, 26); g.quadraticCurveTo(256, 100, 14, 26); g.fill();
	g.fillStyle = "#12041e"; for (let i = 1; i < 11; i++) {const x = 14 + i * 44.4; g.fillRect(x - 2.2, 32 + Math.sin((i / 11) * Math.PI) * 52, 4.4, 26);}
	tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return tt;
};})();
const texGueule = (() => {let tt: THREE.CanvasTexture | null = null; return () => {
	if (tt) return tt;
	const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d")!;
	g.fillStyle = "#020104"; g.beginPath(); g.ellipse(256, 256, 236, 230, 0, 0, 7); g.fill();
	g.strokeStyle = "#a870ff"; g.lineWidth = 14; g.stroke();
	g.fillStyle = "#f4efff";
	for (let i = 0; i < 12; i++) {const a = Math.PI + (i + 0.5) * (Math.PI / 12), x = 256 + Math.cos(a) * 214, y = 256 + Math.sin(a) * 208; g.beginPath(); g.moveTo(x - 17, y); g.lineTo(x + 17, y); g.lineTo(256 + Math.cos(a) * 120, 256 + Math.sin(a) * 110); g.closePath(); g.fill();}
	for (let i = 0; i < 12; i++) {const a = (i + 0.5) * (Math.PI / 12), x = 256 + Math.cos(a) * 214, y = 256 + Math.sin(a) * 208; g.beginPath(); g.moveTo(x - 17, y); g.lineTo(x + 17, y); g.lineTo(256 + Math.cos(a) * 120, 256 + Math.sin(a) * 110); g.closePath(); g.fill();}
	tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; return tt;
};})();
const NOIR_G = new THREE.MeshBasicMaterial({color: "#05030a", side: THREE.DoubleSide});
/** L'ombre de Milo debout, immense (`s` ≈ 6 : 30 de haut) : silhouette noire plate, six yeux (`yeux[i]` 0…1), sourire (`sourire`) ou gueule (`bouche` 0…1 : s'ouvre),
 *  vrilles noires, bord liseré ; `k` 0 (enfouie) → 1 (debout). `lacet` : direction de son regard (0 = +z). */
export const OmbreGeante: React.FC<{tenue: Tenue4; p: V3; lacet: number; k: number; t: number; s?: number; a?: Angles4; yeux?: number[]; sourire?: number; bouche?: number; vrilles?: boolean; yeuxK?: number}> = ({tenue, p, lacet, k, t, s = 6, a, yeux = [1, 1, 1, 1, 1, 1], sourire = 0, bouche = 0, vrilles = true, yeuxK = 3}) => {
	const vr = useMemo(() => {const rr = alea(91); return Array.from({length: 9}, () => ({x: (rr() - 0.5) * 3.4, z: (rr() - 0.5) * 2.4, h: 4 + rr() * 6, ph: rr() * 6.28, f: 1.2 + rr()}));}, []);
	if (k <= 0.004) return null;
	const kk = 1 - Math.pow(1 - cl(k, 0, 1), 3), y = -(1 - kk) * 12 * s * 0.6;
	const la = lacet * Math.PI / 180, fw: V3 = [Math.sin(la), 0, Math.cos(la)], dr: V3 = [Math.cos(la), 0, -Math.sin(la)];
	const tete: V3 = [p[0], p[1] + y + 4.95 * s, p[2]];
	const au = (dx: number, dy: number, dz = 0.72): V3 => [tete[0] + dr[0] * dx * s + fw[0] * dz * s, tete[1] + dy * s, tete[2] + dr[2] * dx * s + fw[2] * dz * s];
	// v4 : yeux trois fois plus grands, remontés ; sourire descendu sur le haut du buste (plus jamais sur un œil, même en contre-plongée)
	const E: [number, number, number][] = [[-0.46, 1.1, 0.34], [0.46, 1.1, 0.34], [-0.5, 0.66, 0.34], [0.5, 0.66, 0.34], [-0.46, 0.22, 0.34], [0.46, 0.22, 0.34]];
	const sm = lis(sourire), bo = lis(bouche);
	return <group>
		<NoirPlat><Perso4 nom="OmbreG" {...tenue} silhouette silhouetteSansYeux pos={[p[0], p[1] + y, p[2]]} lacet={lacet} t={t} ampl={0.5} taille={s} a={a} /></NoirPlat>
		{E.map(([dx, dy, sc], i) => <PetitOeil key={i} p={au(dx, dy)} lacet={lacet} w={0.62 * s * sc * yeuxK} o={lis(yeux[i] ?? 0) * 0.92} />)}
		{sm > 0.02 && <mesh position={au(0, -0.9, 0.74)} rotation={[0, la, 0]} scale={[1.5 * s * (0.5 + 0.5 * sm), 0.55 * s * sm, 1]} renderOrder={9}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={texSourireG()} transparent opacity={sm} depthWrite={false} toneMapped={false} color={new THREE.Color(1.6, 1.5, 1.8)} /></mesh>}
		{bo > 0.005 && <GueuleVolume p={au(0, -0.3, 0.5)} la={la} s={s} bo={bo} />}
		{vrilles && vr.map((v, i) => {
			const base: V3 = [p[0] + v.x * s * 0.5, p[1] + 0.05, p[2] + v.z * s * 0.5];
					const H = v.h * s * kk * 0.32;   // v4 : vrilles plus courtes (elles faisaient des poteaux noirs au-dessus de la tête)
			return <mesh key={i} position={[base[0] + Math.sin(t * v.f * 2 + v.ph) * 0.4 * s, base[1] + H * 0.5, base[2]]} rotation={[0, v.ph, Math.sin(t * v.f + v.ph) * 0.25]} scale={[0.22 * s, H, 0.22 * s]} material={NOIR_G}><boxGeometry args={[1, 1, 1]} /></mesh>;
		})}
	</group>;
};

// ---------------------------------------------------------------- lame qui fond
/** Gouttes d'or qui tombent de la pointe : `pointe(t)` = position monde de la pointe ; actives de `t0` à `t1`, chacune tombe puis fait une flaque qui refroidit. */
export const GouttesDorees: React.FC<{t: number; pointe: (t: number) => V3; t0: number; t1: number; n?: number; sol?: number}> = ({t, pointe, t0, t1, n = 22, sol = 0.12}) => {
	const out: React.ReactNode[] = [];
	for (let i = 0; i < n; i++) {
		const ts = t0 + (i / n) * (t1 - t0) + 0.03 * Math.sin(i * 7.1);
		const dt = t - ts; if (dt < 0 || dt > 1.6) continue;
		const P = pointe(ts), vx = 0.35 * Math.sin(i * 2.3), vz = 0.35 * Math.cos(i * 3.1), g = 13;
		let y = P[1] - 0.5 * g * dt * dt; const tl = Math.sqrt(Math.max(0, 2 * (P[1] - sol) / g));
		const x = P[0] + vx * Math.min(dt, tl), z = P[2] + vz * Math.min(dt, tl);
		if (dt < tl) out.push(<group key={i} position={[x, y, z]}><mesh scale={[0.09, 0.09 + Math.min(0.16, dt * 0.7), 0.09]} position={[0, Math.min(0.16, dt * 0.7) * 0.5, 0]} material={matLumi("#ffc85a", 1.15)}><sphereGeometry args={[1, 10, 8]} /></mesh>					<Halo p={[0, 0, 0]} c="#ffb040" s={0.36} o={0.3} /></group>);
		else {const u = k01(dt, tl, tl + 1.2); out.push(<mesh key={i} position={[x, sol + 0.02, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.5 + 0.2 * (i % 3), 0.5 + 0.2 * (i % 3), 1]} material={matLumi(u < 0.5 ? "#ffc060" : "#a06a28", 3 * (1 - u) + 0.3)}><circleGeometry args={[1, 10]} /></mesh>); y = 0;}
	}
	return <>{out}</>;
};

// ---------------------------------------------------------------- main d'ombre (poing du coup d'ombre)
const MAT_PO = new THREE.MeshBasicMaterial({color: "#030106", toneMapped: false});
const MAT_PL = new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 1.0, 5.0), side: THREE.BackSide, toneMapped: false});
/** Poing enveloppé d'ombre (en `objetG` d'un Perso4) : masse noire, liseré violet, vrilles qui montent. `k` 0…1. */
export const PoingOmbre: React.FC<{k: number; t: number}> = ({k, t}) => {
	if (k <= 0.01) return null;
	const v: [number, number, number, number][] = [[0, -0.35, 0.1, 0.95], [0.25, -0.1, -0.1, 0.7], [-0.25, -0.2, 0.2, 0.65], [0.1, -0.6, 0.0, 0.6]];
	return <group scale={k}>
		{v.map(([x, y, z, r], i) => <group key={i} position={[x, y, z]}>
			<mesh material={MAT_PO} scale={r}><icosahedronGeometry args={[1, 1]} /></mesh>
			<mesh material={MAT_PL} scale={r * 1.14}><icosahedronGeometry args={[1, 1]} /></mesh>
		</group>)}
		{[0, 1, 2, 3, 4].map((i) => <mesh key={i} material={MAT_PO} position={[Math.sin(t * 6 + i * 1.7) * 0.4, 0.5 + 0.5 * ((t * 1.3 + i * 0.2) % 1), Math.cos(t * 5 + i) * 0.3]} rotation={[0, i, 0.3 * Math.sin(t * 4 + i)]} scale={[0.12, 0.9 + 0.5 * (i % 3), 0.12]}><boxGeometry args={[1, 1, 1]} /></mesh>)}
		<pointLight position={[0, -0.3, 0.4]} color="#9a60ff" intensity={6 * k} distance={7} decay={1.6} />
	</group>;
};

// ---------------------------------------------------------------- brèche dans le mur du podium
const TRAIT = (() => {const s = new THREE.Shape(), r = alea(31), n = 16; for (let i = 0; i < n; i++) {const a = (i / n) * Math.PI * 2, R = 0.7 + r() * 0.45; const x = Math.cos(a) * R * 1.0, y = Math.sin(a) * R * 1.15; if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);} s.closePath(); return new THREE.ShapeGeometry(s);})();
/** Trou irrégulier dans le mur du podium (face intérieure en `z` ≈ 38 pour un mur du côté +z), gravats au pied, éclats projetés (`age` en s depuis le choc ; < 0 = rien). */
export const BrecheMur: React.FC<{p: V3; age: number; s?: number}> = ({p, age, s = 1}) => {
	const roc = useMemo(() => matUni("#8a7a64", 0.95), []), noir = useMemo(() => new THREE.MeshBasicMaterial({color: "#030204", side: THREE.DoubleSide}), []);
	const morceaux = useMemo(() => {const r = alea(44); return Array.from({length: 16}, () => ({vx: (r() - 0.5) * 14, vy: 2 + r() * 12, vz: -(3 + r() * 14), w: 0.3 + r() * 0.8, rot: r() * 6}));}, []);
	if (age < -0.02) return null;
	const a = Math.max(0, age);
	return <group position={p} scale={s}>
		<mesh geometry={TRAIT} material={noir} position={[0, 0, 0.04]} scale={[2.6, 2.2, 1]} rotation={[0, Math.PI, 0]} renderOrder={3} />
		{[...Array(9)].map((_, i) => <mesh key={i} geometry={boite(0.7 + (i % 3) * 0.3, 0.6, 0.6)} material={roc} position={[Math.cos(i * 0.7) * 2.5, -3.3 + 0.25 * (i % 2), -1.4 - 0.4 * (i % 4)]} rotation={[i, i * 0.6, 0]} castShadow />)}
		{morceaux.map((m, i) => {const y = Math.max(-3.4, 0 + m.vy * a - 0.5 * 24 * a * a); const vis = a < 1.5; return vis ? <mesh key={"p" + i} geometry={boite(m.w, m.w * 0.8, m.w)} material={roc} position={[m.vx * a, y, m.vz * a * (a < 0.6 ? 1 : 0.4)]} rotation={[m.rot + a * 6, a * 4, 0]} castShadow /> : null;})}
	</group>;
};

// ---------------------------------------------------------------- onde noire et blanche
/** Deux anneaux qui s'élargissent depuis `p` (au niveau du torse) : l'un blanc (additif), l'autre noir ; `age` en s depuis le coup. */
export const OndeDouble: React.FC<{p: V3; age: number; R?: number; vertical?: boolean}> = ({p, age, R = 22, vertical}) => {
	if (age < 0 || age > 0.8) return null;
	const k = 1 - Math.pow(1 - age / 0.8, 2.2), o = 1 - age / 0.8;
	if (vertical) return <group position={p}>
		<mesh scale={R * k} renderOrder={13}><ringGeometry args={[0.9, 1, 48]} /><meshBasicMaterial color={new THREE.Color(1.7, 1.6, 1.5)} transparent opacity={0.75 * o} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} {...ADDITIF} /></mesh>
		<mesh position={[0, 0, -0.2]} scale={R * 0.8 * k} renderOrder={14}><ringGeometry args={[0.86, 1, 48]} /><meshBasicMaterial color="#05020a" transparent opacity={0.8 * o} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} /></mesh>
	</group>;
	return <group position={p}>
		<mesh rotation={[-Math.PI / 2, 0, 0]} scale={R * k} renderOrder={13}><ringGeometry args={[0.86, 1, 48]} /><meshBasicMaterial color={new THREE.Color(2.6, 2.4, 2.2)} transparent opacity={0.9 * o} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} {...ADDITIF} /></mesh>
		<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]} scale={R * 0.8 * k} renderOrder={14}><ringGeometry args={[0.84, 1, 48]} /><meshBasicMaterial color="#05020a" transparent opacity={0.85 * o} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} /></mesh>
	</group>;
};

// ---------------------------------------------------------------- fumée de poussière (sprites doux, pas d'additif : lisible sur un fond clair)
/** Poussière qui jaillit de `p` et gonfle : `n` bouffées, rayon final `R`, `age` en s. */
export const Fumee: React.FC<{p: V3; age: number; n?: number; R?: number; dur?: number; c?: string; o?: number; seed?: number; haut?: number}> = ({p, age, n = 9, R = 4, dur = 2.2, c = "#bdae92", o = 0.55, seed = 3, haut = 1}) => {
	const r = useMemo(() => {const a = alea(seed * 17); return Array.from({length: n}, () => ({x: (a() - 0.5) * 2, y: a() * 0.8, z: (a() - 0.5) * 2, v: 0.6 + a() * 1.2, s: 0.5 + a() * 0.7}));}, [n, seed]);
	const mat = useMemo(() => new THREE.SpriteMaterial({map: halo(), color: c, transparent: true, depthWrite: false, toneMapped: false, fog: false}), [c]);
	if (age < 0 || age > dur) return null;
	const k = age / dur, g = 1 - Math.pow(1 - k, 2);
	return <group position={p}>{r.map((b, i) => <sprite key={i} material={mat} position={[b.x * R * g * b.v, (0.3 + b.y) * R * g * 0.5 * haut, b.z * R * g * b.v * 0.6]} scale={[R * b.s * (0.5 + g), R * b.s * (0.5 + g), 1]} renderOrder={9} />)}</group>;
};

// ---------------------------------------------------------------- trou à la forme de Côme dans le mur
const ORANGE_C = new THREE.MeshBasicMaterial({color: new THREE.Color(3.0, 1.6, 0.6), toneMapped: false, side: THREE.DoubleSide});
/** Silhouette plate d'un personnage plaquée contre un mur (le trou qu'il laisse) : la lumière du couchant passe par le trou (orange vif). */
export const TrouForme: React.FC<{tenue: Tenue4; p: V3; lacet: number; a: Angles4; k: number; t: number}> = ({tenue, p, lacet, a, k, t}) => {
	const ref = React.useRef<THREE.Group>(null);
	React.useLayoutEffect(() => {ref.current?.traverse((o) => {const m = o as THREE.Mesh; if (m.isMesh) {m.material = ORANGE_C; m.castShadow = false; m.receiveShadow = false;}});});
	if (k <= 0.01) return null;
	return <group position={p} scale={[1.08 * k, 1.08 * k, 0.03]}><group ref={ref}><Perso4 nom="TrouC" {...tenue} silhouette pos={[0, 0, 0]} lacet={lacet} t={t} ampl={0} a={a} ouverts /></group>
		<Halo p={[0, 4.6, 1.5]} c="#ffb060" s={6} o={0.3 * k} /></group>;
};

// ---------------------------------------------------------------- gueule en volume (mâchoires noires, dents blanches, liseré violet)
const DENT = new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 1.5, 1.8), toneMapped: false}), LISERE = new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 1.0, 5.0), toneMapped: false});
/** Plan des lèvres de la gueule (repère de la scène) : point milieu `m` et normale `n` vers l'extérieur ; ce qui est derrière est « avalé ».
 *  Mêmes cotes que `GueuleVolume` (dents du haut en (y −0,05, z 1,1), bord avant de la mâchoire du bas tourné de `bo × 0,95`). */
export const planBouche = (gp: V3, lacet: number, s: number, bo: number): {m: V3; n: V3} => {
	const a = bo * 0.95, uy = -0.05, uz = 1.1, ly = -0.02 + (-0.01 * Math.cos(a) - 1.15 * Math.sin(a)), lz = -0.01 * Math.sin(a) + 1.15 * Math.cos(a);
	let ny = -(uz - lz), nz = uy - ly; if (nz < 0) {ny = -ny; nz = -nz;}
	const l = Math.hypot(ny, nz) || 1, la = lacet * Math.PI / 180, my = (uy + ly) / 2, mz = (uz + lz) / 2;
	return {m: [gp[0] + Math.sin(la) * mz * s, gp[1] + my * s, gp[2] + Math.cos(la) * mz * s], n: [Math.sin(la) * nz / l, ny / l, Math.cos(la) * nz / l]};
};
/** Centre de la gueule de l'ombre géante (comme `au(0, −0,3, 0,5)` d'OmbreGeante, debout k = 1). */
export const centreGueule = (p: V3, lacet: number, s: number): V3 => {const la = lacet * Math.PI / 180; return [p[0] + Math.sin(la) * 0.5 * s, p[1] + 4.95 * s - 0.3 * s, p[2] + Math.cos(la) * 0.5 * s];};
const GueuleVolume: React.FC<{p: V3; la: number; s: number; bo: number}> = ({p, la, s, bo}) => {
	const ang = bo * 0.95, dents = Array.from({length: 7}, (_, i) => -0.66 + i * 0.22);
	return <group position={p} rotation={[0, la, 0]} scale={s}>
		<mesh material={NOIR_G} position={[0, 0.2, 0.55]}><boxGeometry args={[1.6, 0.3, 1.2]} /></mesh>
		<mesh material={LISERE} position={[0, 0.04, 1.14]}><boxGeometry args={[1.62, 0.04, 0.05]} /></mesh>
		{dents.map((x, i) => <mesh key={i} material={DENT} position={[x, -0.05, 1.08]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.07, 0.3, 4]} /></mesh>)}
		<group position={[0, -0.02, 0]} rotation={[ang, 0, 0]}>
			<mesh material={NOIR_G} position={[0, -0.16, 0.55]}><boxGeometry args={[1.5, 0.3, 1.2]} /></mesh>
			<mesh material={LISERE} position={[0, -0.01, 1.14]}><boxGeometry args={[1.52, 0.04, 0.05]} /></mesh>
			{dents.slice(0, 6).map((x, i) => <mesh key={i} material={DENT} position={[x + 0.11, 0.1, 1.05]}><coneGeometry args={[0.07, 0.3, 4]} /></mesh>)}
		</group>
	</group>;
};

// ---------------------------------------------------------------- main d'ombre ouverte (sans bras) : paume, quatre doigts, pouce, liseré violet
const BLOC_N = new THREE.MeshBasicMaterial({color: "#030106", toneMapped: false}), BLOC_V = new THREE.MeshBasicMaterial({color: new THREE.Color(2.4, 1.0, 5.0), side: THREE.BackSide, toneMapped: false});
const Bl: React.FC<{w: number; h: number; d: number; p: V3; r?: V3}> = ({w, h, d, p, r = [0, 0, 0]}) => <group position={p} rotation={r}><mesh geometry={boite(w, h, d)} material={BLOC_N} /><mesh geometry={boite(w, h, d)} material={BLOC_V} scale={1.18} /></group>;
/** Main d'ombre ouverte, doigts vers −y (dans le prolongement de l'avant-bras), paume vers +z ; `k` 0…1 grandit. */
export const MainOmbreOuverte: React.FC<{k: number; t: number}> = ({k, t}) => {
	if (k <= 0.01) return null;
	const fr = (i: number) => 0.06 * Math.sin(t * 9 + i * 1.7);
	return <group scale={k}>
		<Bl w={1.5} h={1.3} d={0.45} p={[0, -0.5, 0]} />
		{[-0.55, -0.18, 0.2, 0.57].map((x, i) => <group key={i} position={[x, -1.15, 0]} rotation={[0, 0, fr(i)]}><Bl w={0.3} h={0.95 + (i === 1 || i === 2 ? 0.25 : 0)} d={0.34} p={[0, -0.5, 0]} /></group>)}
		<Bl w={0.35} h={0.8} d={0.34} p={[0.95, -0.3, 0.05]} r={[0, 0, 0.8]} />
	</group>;
};

// ================================================================ dragon de FEU (a26 v4, 18/12/2026) : remplace `Dragon` (« serpent de carton »)
// Corps = tube à section variable (cou fin, poitrail, queue effilée) au shader de feu en 4 aplats (cœur crème ≈ 1,5, jaune, orange, rouge
// sombre sur les bords : la silhouette se lit sur le ciel clair), couvert de langues de flamme (`Sprites` « flamme » qui filent vers la
// queue, « langue » debout sur l'échine) ; ailes de chauve-souris en membrane de feu, langues sur le bord de fuite ; tête lisible : crâne,
// museau, mâchoire qui s'ouvre (dents), deux grandes cornes, arcades, yeux blancs, crinière de flammes. `coupe(p)` = vrai si le point est
// déjà avalé (disparaît). Tout est calculé depuis `chemin(t − i·lag)` (le corps suit la tête).
const VS_DF = /* glsl */ `
#include <clipping_planes_pars_vertex>
varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying vec3 vL;
void main() {
	vUv = uv; vL = position;
	vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
	vV = -mvPosition.xyz; vN = normalize(normalMatrix * normal);
	#include <clipping_planes_vertex>
	gl_Position = projectionMatrix * mvPosition;
}`;
const FS_DF = /* glsl */ `
uniform sampler2D uB; uniform float uT; uniform float uK; uniform float uMode; uniform float uSeuil;
uniform vec3 uC0; uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3;
varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying vec3 vL;
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 N = normalize(vN), Vd = normalize(vV);
	float f = clamp(abs(dot(N, Vd)), 0.0, 1.0);
	float k;
	if (uMode < 0.5) { // corps : cœur face caméra, flammes qui défilent vers la queue
		float n = texture2D(uB, vec2(vUv.x * 3.2 - uT * 1.4, vUv.y * 1.0 + uT * 0.15)).r;
		float n2 = texture2D(uB, vec2(vUv.x * 8.0 - uT * 2.3, vUv.y * 2.0 + 0.37)).b;
		k = f * 0.95 + (n - 0.5) * 0.5 + (n2 - 0.5) * 0.25 - clamp(vUv.x, 0.0, 1.0) * 0.18;
	} else if (uMode < 1.5) { // aile : racine claire, bord rouge, nervures qui défilent vers le bout
		float r = clamp(length(vL.xy) / 11.0, 0.0, 1.2);
		float n = texture2D(uB, vec2(r * 2.2 - uT * 1.1, atan(vL.y, vL.x) * 0.6 + 0.2)).r;
		float n2 = texture2D(uB, vec2(vL.x * 0.18 - uT * 0.9, vL.y * 0.18)).b;
				float nerf = 1.0 - smoothstep(0.0, 0.05, abs(fract(atan(vL.y, vL.x) * 1.6 + 0.15) - 0.5) - 0.42);
		k = 0.9 - r * 0.85 + (n - 0.5) * 0.55 + (n2 - 0.5) * 0.25 + (f - 0.5) * 0.2 - nerf * 0.25;
	} else { // tête : faces en aplats selon l'orientation (lisible), léger bruit
		float n = texture2D(uB, vec2(vL.x * 0.4 + uT * 0.3, vL.z * 0.4 - uT * 0.9)).r;
						k = f * 0.7 + (n - 0.5) * 0.25 - 0.02;
	}
	float fw = fwidth(k) * 0.8 + 0.003;
	vec3 c = uC3;
	c = mix(c, uC2, smoothstep(uSeuil + 0.0 - fw, uSeuil + 0.0 + fw, k));
	c = mix(c, uC1, smoothstep(uSeuil + 0.25 - fw, uSeuil + 0.25 + fw, k));
	c = mix(c, uC0, smoothstep(uSeuil + 0.5 - fw, uSeuil + 0.5 + fw, k));
	gl_FragColor = vec4(max(c * uK, vec3(0.0)), 1.0);
}`;
const C_DF = {c0: new THREE.Color(1.5, 1.38, 1.02), c1: new THREE.Color(1.45, 0.92, 0.22), c2: new THREE.Color(1.18, 0.42, 0.07), c3: new THREE.Color(0.62, 0.1, 0.03)};
const matDF = (mode: 0 | 1 | 2, seuil = 0.2) => new THREE.ShaderMaterial({vertexShader: VS_DF, fragmentShader: FS_DF, toneMapped: false, fog: false, side: mode === 1 ? THREE.DoubleSide : THREE.FrontSide, clipping: true,
	uniforms: {uB: {value: texBruit()}, uT: {value: 0}, uK: {value: 1}, uMode: {value: mode}, uSeuil: {value: seuil}, uC0: {value: C_DF.c0}, uC1: {value: C_DF.c1}, uC2: {value: C_DF.c2}, uC3: {value: C_DF.c3}}});
const FEU_DF = ["#bfb08e", "#ffc23a", "#ff6a12", "#d0300a", "#8a1a06"];
/** Rayon du corps (s = 1) le long du dragon, T = 0 (nuque) → 1 (bout de la queue). */
export const rayonDragon = (T: number) => (T < 0.16 ? mx(0.62, 1.32, lis(T / 0.16)) : 1.32 * Math.pow(Math.max(0, (1 - T) / 0.84), 1.2)) + 0.07;
/** Contour d'une aile droite (repère de l'aile : x = envergure, y = vers l'arrière). */
const AILE_PTS: [number, number][] = [[0, -0.5], [2.6, -1.3], [5.4, -1.6], [7.8, -1.1], [10.6, 0.2], [8.0, 1.6], [8.9, 4.0], [6.2, 3.3], [5.6, 6.2], [3.8, 3.9], [1.6, 4.4], [0, 2.8]];
const AILE_BORD: [number, number][] = [[10.6, 0.2], [8.0, 1.6], [8.9, 4.0], [6.2, 3.3], [5.6, 6.2], [3.8, 3.9], [1.6, 4.4], [0, 2.8]];
const GEO_AILE = (() => {const sh = new THREE.Shape(); AILE_PTS.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.closePath(); return new THREE.ShapeGeometry(sh, 6);})();
const bordAile = (u: number): [number, number] => {const L = AILE_BORD.length - 1, x = Math.min(L - 1e-6, Math.max(0, u * L)), i = Math.floor(x), k = x - i; return [mx(AILE_BORD[i][0], AILE_BORD[i + 1][0], k), mx(AILE_BORD[i][1], AILE_BORD[i + 1][1], k)];};
const UP = new THREE.Vector3(0, 1, 0);
/** Repère local le long du chemin : avant (vers la tête), haut (le plus proche de +y), droite. */
const repere = (avant: THREE.Vector3, hautPrec?: THREE.Vector3) => {
	let h = (hautPrec ?? UP).clone().sub(avant.clone().multiplyScalar((hautPrec ?? UP).dot(avant)));
	if (h.lengthSq() < 1e-4) h = new THREE.Vector3(0, 0, 1).sub(avant.clone().multiplyScalar(avant.z));
	h.normalize();
	const d = new THREE.Vector3().crossVectors(avant, h).normalize();
	return {av: avant, h, d};
};
const matriceRepere = (p: V3, r: {av: THREE.Vector3; h: THREE.Vector3; d: THREE.Vector3}) => new THREE.Matrix4().makeBasis(r.d.clone().negate(), r.h, r.av).setPosition(p[0], p[1], p[2]);
/** `plan` = lèvres d'une gueule qui l'avale (repère de la scène, `O` = origine du lieu dans le monde) : tout ce qui est derrière est coupé net
 *  (plans de découpe des matières) ; les langues de flamme disparaissent quand leur centre passe le plan. */
export const DragonFeu: React.FC<{t: number; chemin: (t: number) => V3; n?: number; lag?: number; s?: number; bouche?: number; ailes?: number; lumiere?: number; t0?: number; repli?: number; plan?: {m: V3; n: V3; O: V3}}> =
	({t, chemin, n = 44, lag = 0.022, s = 1, bouche = 0.3, ailes = 1, lumiere = 1, t0 = -1e9, repli = 0, plan}) => {
	const gl = useThree((st) => st.gl);
	gl.localClippingEnabled = true;
	const mats = useMemo(() => ({corps: matDF(0, 0.36), aile: matDF(1, 0.3), tete: matDF(2, 0.3),
		dent: new THREE.MeshBasicMaterial({color: new THREE.Color("#fff6e8").multiplyScalar(1.5), toneMapped: false, fog: false}), oeil: new THREE.MeshBasicMaterial({color: new THREE.Color(1.8, 1.8, 1.8), toneMapped: false, fog: false})}), []);
	for (const m of [mats.corps, mats.aile, mats.tete]) m.uniforms.uT.value = t;
	const coupe = plan ? (p: V3) => (p[0] - plan.m[0]) * plan.n[0] + (p[1] - plan.m[1]) * plan.n[1] + (p[2] - plan.m[2]) * plan.n[2] < 0 : undefined;
	const clip = plan ? [new THREE.Plane(new THREE.Vector3(...plan.n), -((plan.m[0] + plan.O[0]) * plan.n[0] + (plan.m[1] + plan.O[1]) * plan.n[1] + (plan.m[2] + plan.O[2]) * plan.n[2]))] : null;
	for (const m of Object.values(mats)) m.clippingPlanes = clip;
	const lg = lag * (0.35 + 0.65 * Math.min(1, s));
	// points du corps (repère local de la scène) ; un point né avant t0 n'existe pas encore (le dragon sort des mains)
	const pts: (V3 | null)[] = [];
	for (let i = 0; i <= n; i++) {const tt = t - i * lg; pts.push(tt < t0 ? null : chemin(tt));}
	const vis = (i: number) => {const p = pts[i]; return !!p && !(coupe && coupe(p));};
	const dist = (q: V3) => plan ? (q[0] - plan.m[0]) * plan.n[0] + (q[1] - plan.m[1]) * plan.n[1] + (q[2] - plan.m[2]) * plan.n[2] : 1e9;
	/** gardé pour les maillages (coupés net par le plan) tant qu'il n'est pas loin derrière */
	const garde = (i: number, marge: number) => {const p = pts[i]; return !!p && dist(p) > -marge;};
	// repères transportés le long du corps
	const reps: ({av: THREE.Vector3; h: THREE.Vector3; d: THREE.Vector3} | null)[] = [];
	let hPrec: THREE.Vector3 | undefined;
	for (let i = 0; i <= n; i++) {
		const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)];
		if (!pts[i] || !a || !b) {reps.push(null); continue;}
		const av = new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
		if (av.lengthSq() < 1e-8) {reps.push(reps[i - 1] ?? null); continue;}
		const r = repere(av.normalize(), hPrec); hPrec = r.h; reps.push(r);
	}
	// tube : un anneau par point visible
	const RAD = 10;
	const geo = useMemo(() => {const g = new THREE.BufferGeometry(); const N = (n + 1) * (RAD + 1);
		g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(N * 2), 2));
		const idx: number[] = []; for (let i = 0; i < n; i++) for (let j = 0; j < RAD; j++) {const a = i * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, b, a + 1, b, b + 1, a + 1);} g.setIndex(idx); return g;}, [n]);
	const P = geo.getAttribute("position") as THREE.BufferAttribute, Nn = geo.getAttribute("normal") as THREE.BufferAttribute, U = geo.getAttribute("uv") as THREE.BufferAttribute;
	const okI = pts.map((_, i) => garde(i, 3.5 * s) && !!reps[i]);
	const proche = (i: number): V3 => {for (let d = 1; d <= n; d++) {if (i - d >= 0 && okI[i - d]) return pts[i - d]!; if (i + d <= n && okI[i + d]) return pts[i + d]!;} return pts[i] ?? [0, -50, 0];};
	for (let i = 0; i <= n; i++) {
		const p = pts[i], r = reps[i], ok = okI[i];
		const T = i / n, R = ok ? s * rayonDragon(T) * (1 + 0.05 * Math.sin(t * 13 + i * 0.9)) : 0;
		const q = ok ? p! : proche(i);
		for (let j = 0; j <= RAD; j++) {
			const a = (j / RAD) * Math.PI * 2, k = i * (RAD + 1) + j;
			if (!ok || !r) {P.setXYZ(k, q[0], q[1], q[2]); Nn.setXYZ(k, 0, 1, 0); U.setXY(k, T, j / RAD); continue;}
			const nx = r.h.x * Math.cos(a) + r.d.x * Math.sin(a), ny = r.h.y * Math.cos(a) + r.d.y * Math.sin(a), nz = r.h.z * Math.cos(a) + r.d.z * Math.sin(a);
			const ry = 0.92; // section un peu aplatie
			P.setXYZ(k, q[0] + (r.h.x * Math.cos(a) * ry + r.d.x * Math.sin(a)) * R, q[1] + (r.h.y * Math.cos(a) * ry + r.d.y * Math.sin(a)) * R, q[2] + (r.h.z * Math.cos(a) * ry + r.d.z * Math.sin(a)) * R);
			Nn.setXYZ(k, nx, ny, nz); U.setXY(k, T, j / RAD);
		}
	}
	P.needsUpdate = true; Nn.needsUpdate = true; U.needsUpdate = true; geo.computeBoundingSphere();
	// langues de flamme le long du corps (vers la queue) et sur l'échine (debout)
	const rr = alea(77);
	const flammes: Spr[] = [], langues: Spr[] = [];
	for (let i = 1; i <= n; i++) {
		const p = pts[i], r = reps[i]; if (!p || !r || !vis(i)) continue;
		const T = i / n, R = s * rayonDragon(T);
		for (let q = 0; q < 2; q++) {
			const g = rr(), a = (q === 0 ? 0.9 : -0.9) + (rr() - 0.5) * 1.6 + Math.sin(t * 3 + i) * 0.2;
			const off = r.h.clone().multiplyScalar(Math.cos(a) * R * 0.75).add(r.d.clone().multiplyScalar(Math.sin(a) * R * 0.75));
			const back = r.av.clone().multiplyScalar(-1).add(r.h.clone().multiplyScalar(0.35 + 0.2 * Math.sin(t * 6 + i))).normalize();
			flammes.push({p: [p[0] + off.x, p[1] + off.y, p[2] + off.z], w: R * (2.6 + 0.8 * g), h: R * (1.4 + 0.5 * g), dir: [-back.x, -back.y, -back.z], g: g * 9 + i * 0.37, q: 0.15 + 0.3 * T});
		}
		if (i % 2 === 0 && T < 0.85) {const up = r.h.clone().multiplyScalar(1).add(r.av.clone().multiplyScalar(-0.55)).normalize(), b = r.h.clone().multiplyScalar(R * 0.8);
			langues.push({p: [p[0] + b.x, p[1] + b.y, p[2] + b.z], w: R * (2.2 + 0.9 * Math.abs(Math.sin(t * 7 + i))), h: R * 1.1, dir: [up.x, up.y, up.z], g: i * 0.71, q: 0.2, ancre: 1});}
	}
	// tête
	const p0 = pts[0], r0 = reps[0] ?? reps[1];
	const teteVis = !!p0 && !!r0 && garde(0, 6 * s);
	const iA = Math.round(n * 0.17), pa = pts[iA], ra = reps[iA];
	const bat = (0.5 * Math.sin(t * 6.2) + 0.12) * ailes * (1 - repli), plie = repli;
	return <group>
		<mesh geometry={geo} material={mats.corps} frustumCulled={false} renderOrder={5} />
		<Sprites forme="flamme" items={flammes} t={t} teintes={FEU_DF} ordre={6} />
		<Sprites forme="langue" items={langues} t={t} teintes={FEU_DF} ordre={6} />
		{teteVis && <group matrixAutoUpdate={false} matrix={matriceRepere(p0!, r0!)}>
			<group scale={s * 1.15}>
				{/* crâne, museau, arcades */}
				<mesh geometry={boite(1.7, 1.3, 2.0)} material={mats.tete} position={[0, 0.15, -0.1]} />
				<mesh geometry={boite(1.15, 0.72, 2.3)} material={mats.tete} position={[0, 0.05, 1.9]} />
				<mesh geometry={boite(0.9, 0.3, 0.5)} material={mats.tete} position={[0, 0.42, 2.85]} rotation={[0.25, 0, 0]} />
				{[-1, 1].map((c) => <group key={c}>
					<mesh geometry={boite(0.55, 0.28, 0.9)} material={mats.tete} position={[c * 0.6, 0.86, 0.55]} rotation={[0.35, c * 0.25, c * 0.35]} />
					<mesh geometry={boite(0.38, 0.13, 0.12)} material={mats.oeil} position={[c * 0.72, 0.55, 0.92]} rotation={[0, c * 0.5, c * -0.3]} />
					{/* deux grandes cornes vers l'arrière, deux petites sur les côtés */}
					<mesh geometry={CONE} material={mats.tete} position={[c * 0.52, 1.0, -1.3]} rotation={[-2.05, 0, c * 0.28]} scale={[0.3, 2.7, 0.3]} />
					<mesh geometry={CONE} material={mats.tete} position={[c * 0.95, 0.35, -0.7]} rotation={[-1.9, c * -0.9, 0]} scale={[0.18, 1.3, 0.18]} />
					{/* dents du haut */}
					{[0.9, 1.5, 2.1, 2.7].map((z) => <mesh key={z} geometry={CONE} material={mats.dent} position={[c * 0.46, -0.42, z]} rotation={[Math.PI, 0, 0]} scale={[0.09, 0.36, 0.09]} />)}
				</group>)}
				{/* mâchoire du bas (s'ouvre) */}
				<group position={[0, -0.32, 0.2]} rotation={[0.08 + bouche * 0.8, 0, 0]}>
					<mesh geometry={boite(1.0, 0.34, 2.6)} material={mats.tete} position={[0, -0.12, 1.4]} />
					{[-1, 1].map((c) => [0.9, 1.5, 2.1].map((z) => <mesh key={c + "-" + z} geometry={CONE} material={mats.dent} position={[c * 0.38, 0.14, z]} scale={[0.08, 0.3, 0.08]} />))}
				</group>
				{/* crinière de flammes */}
				{dist(p0!) > 1 && <Sprites forme="flamme" local items={[[-0.5, 0.9, -1.0], [0.5, 0.9, -1.0], [0, 0.8, -1.6], [-0.75, 0.2, -1.1], [0.75, 0.2, -1.1], [0, -0.5, -0.9]].map(([x, y, z], i) => ({p: [x, y, z] as V3, w: 2.4 + 0.4 * Math.sin(t * 9 + i), h: 1.0, dir: [0, 0.25 + 0.1 * (i % 2), 1] as V3, g: i * 1.3, q: 0.2}))} t={t} teintes={FEU_DF} ordre={7} />}
			</group>
		</group>}
		{/* ailes de chauve-souris en membrane de feu, langues sur le bord de fuite */}
		{pa && ra && garde(iA, 12 * s) && <group matrixAutoUpdate={false} matrix={matriceRepere(pa, ra)}>
			{[-1, 1].map((c) => <group key={c} position={[c * 0.7 * s, 0.55 * s, 0]} rotation={[0, 0, c * (0.18 + bat) - c * plie * 0.9]} scale={[c * s * (1 - 0.55 * plie), s, s]}>
				<group rotation={[-Math.PI / 2, 0, 0]}>
					<mesh geometry={GEO_AILE} material={mats.aile} renderOrder={5} />
					{dist(pa) > 7 * s && <Sprites forme="flamme" local items={Array.from({length: 14}, (_, i) => {const [x, y] = bordAile((i + 0.5) / 14); return {p: [x, y, 0] as V3, w: 1.9 + 0.5 * Math.sin(t * 8 + i * 1.7), h: 0.95, dir: [-0.15 + 0.3 * (x / 11), -1, 0] as V3, g: i * 0.83 + c, q: 0.3};})} t={t} teintes={FEU_DF} ordre={7} />}
				</group>
			</group>)}
		</group>}
		{lumiere > 0 && pts[3] && <pointLight position={pts[3]!} color="#ffb070" intensity={lumiere} distance={160} decay={1.4} />}
	</group>;
};

// ================================================================ ombre de Milo qui traverse la piste et MONTE sur les gradins (a26 v4)
// Ruban noir pur posé sur le relief de l'arène (piste, mur du podium, corniche, marches), découpé à la silhouette de Milo (canvas) ;
// la silhouette s'élargit avec la distance (lumière ponctuelle : le dragon). Repère local de l'arène, axe vers −z depuis Milo (x = 0).
// `dansOmbreArene(x, y, z, k)` dit si un point (figurant, flamme) est sous l'ombre.
const PROFIL: [number, number][] = (() => {
	const p: [number, number][] = [[-6.4, 0.04], [37.94, 0.04], [37.94, 6.94], [36.24, 6.94], [36.24, 7.64], [41.01, 7.64]];
	for (let k = 1; k <= 9; k++) {const r = 39.25 + 1.8 * k - 0.04, y = 7.6 + 1.25 * k + 0.04; p.push([r, y], [r + 1.8, y]);}
	return p;
})();
const PROFIL_S = (() => {const s = [0]; for (let i = 1; i < PROFIL.length; i++) s.push(s[i - 1] + Math.hypot(PROFIL[i][0] - PROFIL[i - 1][0], PROFIL[i][1] - PROFIL[i - 1][1])); return s;})();
/** Longueur déroulée totale de l'ombre (des pieds de Milo à sa tête sur les marches). */
export const OMBRE_LONG = 76;
const surProfil = (s: number): [number, number] => {
	const S = PROFIL_S;
	if (s <= 0) return PROFIL[0];
	for (let i = 1; i < S.length; i++) if (s <= S[i]) {const k = (s - S[i - 1]) / Math.max(1e-6, S[i] - S[i - 1]); return [mx(PROFIL[i - 1][0], PROFIL[i][0], k), mx(PROFIL[i - 1][1], PROFIL[i][1], k)];}
	return PROFIL[PROFIL.length - 1];
};
const largeurOmbre = (s: number) => 3.2 + 0.42 * s;   // v4 : la taille de l'arène (≈ 19 de large à 38, 35 au bout)
/** Axe de l'ombre : part de Milo vers −z, écarté de `OMBRE_DEV` pour monter à côté de la loge (qui est à −z). */
export const OMBRE_DEV = -0.42;
const S_PIED_MUR = PROFIL_S[1];
type AxeOmbre = {M: [number, number]; d: [number, number]; q: [number, number]; sw: number; thw: number};
const axeOmbre = (xM: number, zM: number): AxeOmbre => {
	const th = Math.PI + OMBRE_DEV, d: [number, number] = [Math.sin(th), Math.cos(th)], q: [number, number] = [Math.cos(th), -Math.sin(th)];
	// abscisse où l'axe touche le mur (|M + s d| = 37,94)
	const b = xM * d[0] + zM * d[1], c = xM * xM + zM * zM - 37.94 * 37.94, sw = -b + Math.sqrt(Math.max(0, b * b - c));
	const W = [xM + sw * d[0], zM + sw * d[1]];
	return {M: [xM, zM], d, q, sw, thw: Math.atan2(W[0], W[1])};
};
/** Point de l'ombre (abscisse déroulée s, écart v) → (x, y, z) dans le repère de l'arène. */
const pointOmbre = (A: AxeOmbre, s: number, v: number): V3 => {
	const gx = A.M[0] + s * A.d[0] + v * A.q[0], gz = A.M[1] + s * A.d[1] + v * A.q[1];
	if (s < A.sw - 9) return [gx, 0.3, gz];
	const [rho, y] = s < A.sw ? [Math.hypot(A.M[0] + s * A.d[0], A.M[1] + s * A.d[1]), 0.3] : surProfil(S_PIED_MUR + (s - A.sw));
	const thc = s < A.sw ? Math.atan2(A.M[0] + s * A.d[0], A.M[1] + s * A.d[1]) : A.thw, th = thc + v / Math.max(rho, 1);
	const px = rho * Math.sin(th), pz = rho * Math.cos(th), b = s < A.sw ? lis(k01(s, A.sw - 9, A.sw - 1)) : 1;
	return [mx(gx, px, b), s < A.sw ? 0.3 : y, mx(gz, pz, b)];
};
const masqueOmbre = (() => {let c: HTMLCanvasElement | null = null, d: Uint8ClampedArray | null = null, tex: THREE.CanvasTexture | null = null; return () => {
	if (c && d && tex) return {c, d, tex};
	c = document.createElement("canvas"); c.width = 256; c.height = 1024; const g = c.getContext("2d")!;
	// repère : x de 0 à 256 = largeur de la rangée, y de 0 (pieds, bas du canvas) à 1 (haut des cheveux, haut du canvas)
	const X = (x: number) => 128 + x * 256, Y = (y: number) => 1024 - y * 1024;
	g.fillStyle = "#fff";
	const rect = (x0: number, y0: number, x1: number, y1: number) => g.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1));
	const poly = (pts: [number, number][]) => {g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.fill();};
	poly([[-0.2, 0.0], [-0.02, 0.0], [-0.03, 0.37], [-0.21, 0.37]]); poly([[0.02, 0.0], [0.2, 0.0], [0.21, 0.37], [0.03, 0.37]]);  // jambes
	rect(-0.23, 0.35, 0.23, 0.64);                                                                       // torse
	poly([[-0.23, 0.64], [-0.33, 0.62], [-0.46, 0.4], [-0.38, 0.37], [-0.24, 0.55]]);                    // bras écartés
	poly([[0.23, 0.64], [0.33, 0.62], [0.46, 0.4], [0.38, 0.37], [0.24, 0.55]]);
	rect(-0.06, 0.63, 0.06, 0.67);                                                                       // cou
	g.beginPath(); g.ellipse(X(0), Y(0.76), 0.16 * 256, 0.1 * 1024, 0, 0, Math.PI * 2); g.fill();         // tête
	poly([[-0.17, 0.78], [-0.28, 0.86], [-0.12, 0.84], [-0.16, 0.95], [-0.04, 0.86], [0.0, 0.99], [0.05, 0.86], [0.17, 0.94], [0.12, 0.83], [0.27, 0.85], [0.17, 0.76]]);  // mèches en pointes
	d = g.getImageData(0, 0, 256, 1024).data;
	tex = new THREE.CanvasTexture(c); tex.flipY = true; tex.needsUpdate = true;
	return {c, d, tex};
};})();
/** Coordonnées de l'ombre (s déroulée, v écart) d'un point de l'arène ; null s'il est devant Milo. */
const versOmbre = (A: AxeOmbre, x: number, y: number, z: number): [number, number] | null => {
	const rx = x - A.M[0], rz = z - A.M[1], sg = rx * A.d[0] + rz * A.d[1], vg = rx * A.q[0] + rz * A.q[1], r = Math.hypot(x, z);
	if (sg < 0) return null;
	if (r < 37.9) return [sg, vg];
	// gradins : écart angulaire autour du point où l'axe touche le mur, abscisse sur le palier de marche le plus proche de la hauteur du point
	let dth = Math.atan2(x, z) - A.thw; while (dth > Math.PI) dth -= 2 * Math.PI; while (dth < -Math.PI) dth += 2 * Math.PI;
	let s = A.sw + (r - 37.94), best = 1e9;
	for (let i = 1; i < PROFIL.length; i++) {const [r0, y0] = PROFIL[i - 1], [r1, y1] = PROFIL[i]; if (Math.abs(y1 - y0) < 0.01 && r >= Math.min(r0, r1) - 0.2 && r <= Math.max(r0, r1) + 0.2 && Math.abs(y - y0) < best) {best = Math.abs(y - y0); s = A.sw + PROFIL_S[i - 1] - S_PIED_MUR + Math.abs(r - r0);}}
	return [s, dth * r];
};
/** 0…1 : le point (repère de l'arène) est-il dans l'ombre déployée à `k` (0…1 de sa longueur) ? `marge` élargit la silhouette (flammes). */
export const dansOmbreArene = (x: number, y: number, z: number, k: number, xMilo = 0, zMilo = 6.4, marge = 0): number => {
	if (k <= 0.01) return 0;
	const sv = versOmbre(axeOmbre(xMilo, zMilo), x, y, z); if (!sv) return 0;
	const [s, v] = sv, L = OMBRE_LONG * k, u = s / L; if (u > 1 + marge / Math.max(L, 1)) return 0;
	const w = largeurOmbre(s);
	if (marge > 0) return Math.abs(v) < w * 0.5 + marge ? 1 : 0;
	const q = v / w; if (Math.abs(q) > 0.5) return 0;
	const {d} = masqueOmbre(), px = Math.round(128 + q * 256), py = Math.round(1023 - Math.min(1, u) * 1023);
	return d[(Math.min(1023, Math.max(0, py)) * 256 + Math.min(255, Math.max(0, px))) * 4] > 127 ? 1 : 0;
};
const MAT_OMBRE_A = new THREE.MeshBasicMaterial({color: "#000000", toneMapped: false, fog: false, alphaTest: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2});
export const OmbreArene: React.FC<{k: number; t: number; xMilo?: number; zMilo?: number; ondule?: number}> = ({k, t, xMilo = 0, zMilo = 6.4, ondule = 1}) => {
	const NU = 320, NV = 20;
	const geo = useMemo(() => {const g = new THREE.BufferGeometry(); const N = (NU + 1) * (NV + 1);
		g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(N * 2), 2));
		const idx: number[] = []; for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1);} g.setIndex(idx); return g;}, []);
	const mat = useMemo(() => {const m = MAT_OMBRE_A.clone(); m.map = masqueOmbre().tex; m.alphaMap = masqueOmbre().tex; return m;}, []);
	if (k <= 0.01) return null;
	const A = axeOmbre(xMilo, zMilo), L = OMBRE_LONG * k, P = geo.getAttribute("position") as THREE.BufferAttribute, U = geo.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i <= NU; i++) {
		const s = (i / NU) * L, w = largeurOmbre(s), wob = ondule * 0.35 * Math.sin(s * 0.23 - t * 3.1) * Math.min(1, s / 6);
		for (let j = 0; j <= NV; j++) {
			const q = j / NV - 0.5, n = i * (NV + 1) + j, pt = pointOmbre(A, s, q * w + wob);
			P.setXYZ(n, pt[0], pt[1], pt[2]); U.setXY(n, 0.5 + q, i / NU);
		}
	}
	P.needsUpdate = true; U.needsUpdate = true; geo.computeBoundingSphere();
	return <mesh geometry={geo} material={mat} renderOrder={2} frustumCulled={false} />;
};

// ================================================================ gant d'ombre : la main de Milo DEVIENT de l'ombre (enveloppe le poing, griffes, liseré violet)
/** En `objetG`/`objetD` d'un Perso4 : bloc noir plus grand que le poing (le poing disparaît dedans), quatre griffes dans le prolongement,
 *  pouce, liseré violet (faces arrière agrandies), vrilles qui montent. `k` 0…1 grandit depuis le poignet. */
export const GantOmbre: React.FC<{k: number; t: number}> = ({k, t}) => {
	if (k <= 0.01) return null;
	const fr = (i: number) => 0.08 * Math.sin(t * 9 + i * 1.7);
	return <group position={[0, 0.25, 0]} scale={[mx(0.6, 1, k), k, mx(0.6, 1, k)]}>
				<Bl w={1.12} h={1.2} d={1.12} p={[0, -0.4, 0]} />
		{[-0.42, -0.14, 0.14, 0.42].map((x, i) => <group key={i} position={[x, -1.1, 0.1]} rotation={[0.25 + fr(i), 0, x * 0.25]}><Bl w={0.24} h={0.85 + (i === 1 || i === 2 ? 0.2 : 0)} d={0.26} p={[0, -0.42, 0]} /></group>)}
		<Bl w={0.28} h={0.7} d={0.28} p={[0.78, -0.55, 0.2]} r={[0.3, 0, 0.7]} />
		{[0, 1, 2].map((i) => <mesh key={"v" + i} material={BLOC_N} position={[Math.sin(t * 5 + i * 2.1) * 0.35, 0.35 + 0.45 * ((t * 1.4 + i * 0.33) % 1), Math.cos(t * 4 + i) * 0.3]} rotation={[0, i, 0.3 * Math.sin(t * 4 + i)]} scale={[0.1, 0.7 + 0.3 * (i % 2), 0.1]}><boxGeometry args={[1, 1, 1]} /></mesh>)}
	</group>;
};


// ---------------------------------------------------------------- v5 : intro (cachot)
/** Ombre de Milo posée à plat sur le mur du fond de la cellule (silhouette noire aplatie, mêmes angles que lui), agrandie par `sx` / `sy` :
 *  la règle du monde (« plus ta lumière est forte, plus ton ombre est grande ») : de 1 à 2,8 en hauteur, elle monte jusqu'au plafond. */
export const OmbreMurCachot: React.FC<{tenue: Tenue4; a: Angles4; t: number; x?: number; sx?: number; sy?: number; z?: number; ondule?: number}> = ({tenue, a, t, x = 0, sx = 1, sy = 1, z = -6.9, ondule = 0}) => {
	const w = 1 + ondule * 0.05 * Math.sin(t * 5.3);
	return <group position={[x, 0, z]} scale={[sx * w, sy * (1 + ondule * 0.04 * Math.sin(t * 3.7 + 1)), 0.02]}>
		<Perso4 nom="ombreMur" {...tenue} silhouette pos={[0, 0, 0]} lacet={0} t={t} ampl={0.3} a={a} ouverts />
	</group>;
};
/** Poussière qui tombe du plafond (plus grosse, plus dense et plus claire que `SableTombant`), pour une cellule sombre. */
export const PoussiereCachot: React.FC<{t: number; x0: number; x1: number; z0: number; z1: number; y?: number; n?: number; o?: number}> = ({t, x0, x1, z0, z1, y = 9, n = 60, o = 1}) => {
	const mat = useMemo(() => new THREE.MeshBasicMaterial({color: "#f4d49c", transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, toneMapped: false}), []);
	const g = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
	const gs = useMemo(() => {const r = alea(77); return Array.from({length: n}, () => ({x: mx(x0, x1, r()), z: mx(z0, z1, r()), v: 1.6 + r() * 2.6, ph: r() * 9, h: 0.07 + r() * 0.13, w: 0.05 + r() * 0.06}));}, [n, x0, x1, z0, z1]);
	mat.opacity = 0.75 * o;
	return <>{gs.map((q, i) => {const yy = y - ((t * q.v + q.ph) % (y + 0.5)); return <mesh key={i} geometry={g} material={mat} position={[q.x + 0.12 * Math.sin(t * 1.7 + i), yy, q.z]} scale={[q.w, q.h, 1]} />;})}</>;
};
let ENV_INSERT: THREE.Texture | null = null;
/** Panorama minuscule pour le reflet de l'orbe : nuit violette, bandes chaudes (torches) et une fenêtre pâle. */
const envInsert = () => {
	if (ENV_INSERT) return ENV_INSERT;
	const W = 512, H = 256, c = document.createElement("canvas"); c.width = W; c.height = H;
	const g = c.getContext("2d")!;
	const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, "#1a1030"); f.addColorStop(0.5, "#3a2458"); f.addColorStop(1, "#08060e");
	g.fillStyle = f; g.fillRect(0, 0, W, H);
	for (const [x, y, w, h, col] of [[60, 90, 26, 80, "#ffb070"], [200, 80, 18, 90, "#ffd9a0"], [330, 100, 40, 60, "#b8a0ff"], [440, 85, 22, 85, "#ff9a58"], [270, 40, 120, 14, "#e8dcff"]] as [number, number, number, number, string][]) {g.fillStyle = col; g.fillRect(x, y, w, h);}
	const T = new THREE.CanvasTexture(c); T.mapping = THREE.EquirectangularReflectionMapping; T.colorSpace = THREE.SRGBColorSpace;
	ENV_INSERT = T; return T;
};
/** Insert de l'orbe sombre (volutes d'encre violettes dans le verre) sur son socle, avec six petits yeux blancs à peine visibles qui s'entrouvrent
 *  dedans (`yeux` 0…1). Posée hors de la cellule (fond noir) ; le centre du verre est en p + (0, 3,95, 0). */
export const OrbeInsert: React.FC<{p: V3; t: number; yeux?: number}> = ({p, t, yeux = 0}) => {
	const env = envInsert();
	const pierre = useMemo(() => matUni("#7a7388", 0.75), []), or = useMemo(() => matUni("#d6a437", 0.32, 0.75), []);
	const place: [number, number][] = [[-0.5, 0.34], [0.02, 0.5], [0.5, 0.32], [-0.36, -0.14], [0.14, -0.05], [0.54, -0.18]];
	return <group position={p}>
		<mesh geometry={cylindre(1.9, 2.2, 0.6, 24)} material={pierre} position={[0, 0.3, 0]} />
		<mesh geometry={cylindre(0.85, 1.4, 2.0, 24)} material={pierre} position={[0, 1.6, 0]} />
		<mesh geometry={cylindre(1.15, 0.9, 0.25, 24)} material={or} position={[0, 2.72, 0]} />
		{Array.from({length: 4}, (_, i) => {const a = (i / 4) * Math.PI * 2 + 0.4; return <mesh key={i} geometry={boite(0.16, 1.0, 0.3)} material={or} position={[Math.cos(a) * 0.95, 3.15, Math.sin(a) * 0.95]} rotation={[0, -a, -0.38]} />;})}
		<VerreSombre p={[0, 3.95, 0]} r={1.15} t={t} sombre={1} env={env} envK={1.6} />
		{place.map(([x, y], i) => <PetitOeil key={i} p={[x * 1.15, 3.95 + y * 1.15, Math.sqrt(Math.max(0.05, 1 - x * x - y * y)) * 1.15 + 0.02]} lacet={0} w={0.22} o={0.42 * lis(k01(yeux, i * 0.1, i * 0.1 + 0.4))} />)}
		<Point p={[-1.6, 4.9, 2.6]} c="#8a5cff" i={26} portee={14} />
		<Point p={[2.6, 3.2, 2.2]} c="#ffb070" i={14} portee={12} />
		<Point p={[0, 6.4, -1.8]} c="#b8a0ff" i={10} portee={10} />
	</group>;
};
/** Tache de lumière sur le mur du fond de la cellule (reflet de la torche du couloir ou lueur froide), avec en option l'ombre des barreaux de la grille
 *  (bandes sombres en biais) : c'est sur cette tache que se découpe `OmbreMurCachot`. */
export const LueurMur: React.FC<{c: string; o: number; x?: number; z?: number; barreaux?: boolean}> = ({c, o, x = 0, z = -6.93, barreaux = false}) => {
	const mat = useMemo(() => new THREE.MeshBasicMaterial({map: halo(), color: c, transparent: true, depthWrite: false, toneMapped: false, ...ADDITIF}), [c]);
	const noir = useMemo(() => new THREE.MeshBasicMaterial({color: "#000000", transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false}), []);
	mat.opacity = o; noir.opacity = 0.55 * Math.min(1, o * 1.6);
	return <group position={[x, 5.0, z]}>
		<mesh material={mat} scale={[14, 11, 1]} renderOrder={3}><planeGeometry args={[1, 1]} /></mesh>
		{barreaux && [-5.2, -2.6, 0, 2.6, 5.2].map((bx) => <mesh key={bx} material={noir} position={[bx, 0, 0.005]} rotation={[0, 0, 0.06]} scale={[0.8, 12, 1]} renderOrder={4}><planeGeometry args={[1, 1]} /></mesh>)}
	</group>;
};
