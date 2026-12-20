// Lieux de « Les lutins » (v03-v04, ville-absurde, 17/12/2026). Chaque lieu est posé à son origine `LUTINS.<lieu>.O` (registre
// `LIEUX` de Decors4 : `lutPlace`, `lutAtelier`, `lutBureau`, `lutSalon`) et a son réglage de lumière `ECL_LUTINS.<lieu>`.
//  - `PlaceLutins` : la place enneigée de « La montagne de cadeaux » SANS la montagne (`LieuMontagne montagne={false}`), la toise
//    géante en sucre d'orge devant le grand sapin (`LUTINS.place.toise`, on se fait mesurer en `dessous`) ; `nuit` = clair de lune
//    (plan 15a), `traineau` 0…1 = le grand traîneau qui décolle de la place (plan 6a) ; `lueur` = trait de la toise qui brille.
//  - `AtelierLutins` : halle immense en bois (60 × 170, faîtage à 34), fermes de charpente, hautes fenêtres sur la neige de nuit,
//    quatre rangées d'établis chargés de jouets à perte de vue, trois tapis roulants de jouets qui défilent (`t`), guirlandes,
//    suspensions, foule de lutins au loin (`foule`, InstancedMesh ; jamais à moins de `fouleZ` de l'entrée, pour y poser des Perso4),
//    escalier en colimaçon qui monte dans le noir (`LUTINS.atelier.escalier`), établi de papi (bonnet sur le tabouret, `bonnetPapi`),
//    établi du boulanger (peluches-croissants), petite toise (`toise`).
//  - `BureauPN` : bureau du Père Noël, petite pièce chaude (boiseries, papier peint rouge et vert, cheminée), bureau de chêne, miroir
//    sur pied (vrai reflet, `reflet`), fenêtre sur la neige, porte (`porte` 0…1 = fermée → ouverte, 0,22 = entrebâillée) sur un
//    palier sombre où arrive l'escalier ; GRAND FAUTEUIL ROUGE PIVOTANT (`pivot` en degrés : 0 = tourné vers la fenêtre, dos à la
//    porte, il cache entièrement qui est assis ; 180 = face à la porte), `occupant` = Perso4 assis, posé dans le repère du siège.
//  - `SalonLeo` : salon de la maison de Léo : sapin décoré, buffet avec la photo encadrée de mamie en lutin (`PhotoPortrait`, vraie
//    photo rendue par une seconde caméra), table de Noël avec la chaise de papi, porte d'entrée (la lettre passe dessous), fenêtre.
import React, {useMemo} from "react";
import * as THREE from "three";
import {createPortal, useFrame, useThree} from "@react-three/fiber";
import {Reflector} from "three/examples/jsm/objects/Reflector.js";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type {V3} from "./Decor4";
import type {Eclairage4Props} from "./Eclairage4";
import {ECL_MONT, LieuMontagne, MONT} from "./LieuMontagne";
import {ADDITIF, CielEtoile, Foule, Lot, Lune, Maillages, Place as PlaceFoule, Point, boite, cylindre} from "./Archi4";
import {alea, halo, nuance, toile} from "./Tex4";
import {bois2, matJeu, matLumi, matUni} from "./Mat4";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import type {Expr} from "./Visage4";
import {BonnetLutin, LitMaire, Lettre, PelucheCroissant, Toise, Traineau} from "./AccessoiresLutins";
import {MAMIE_LUTIN} from "./TroupeLutins";

type P = Partial<Eclairage4Props>;
const rad = THREE.MathUtils.degToRad;
/** Repères (coordonnées LOCALES de chaque lieu ; origine `O` en coordonnées monde). */
export const LUTINS = {
	/** place (repère local de LIEUX.montagne, origine MONT.O) : la toise regarde vers +z (la caméra vient du sud), son bras part vers
	 *  +x ; `dessous` = où se tenir pour être mesuré (sous le bras) ; `traineau` = traîneau posé sur la place (avant vers +x). */
	place: {O: MONT.O, toise: [4, 0, 116] as V3, dessous: [5.9, 0, 116.5] as V3, trottoir: [-14, 0, 128] as V3, traineau: [-14, 0, 112] as V3},
	/** atelier : entrée à z = 18, la halle file vers −z ; établis en rangées x = ±6, ±18 ; tapis roulants x = 0, ±12 */
	atelier: {O: [31000, 0, 0] as V3, X: 30, Z0: -152, Z1: 20, H: 22, faite: 34, rangs: [-18, -6, 6, 18], tapis: [-12, 0, 12],
		/** établi de papi (bonnet posé sur le tabouret devant, côté +z) et du boulanger ; plateau des établis à y 3 */
		etabliPapi: [6, 0, 2] as V3, tabouretPapi: [6, 0, 4.4] as V3, etabliBoulanger: [-6, 0, 2] as V3, placeBoulanger: [-6, 0, 4.2] as V3,
		/** escalier en colimaçon (axe), toise de l'atelier */ escalier: [24, 0, -6] as V3, toise: [-24, 0, 12] as V3, plateau: 3},
	/** bureau du Père Noël : pièce x ±7, z ±6, H 9 ; porte au mur z = +6 (x −3,5), palier dehors z 6 → 13 ; fenêtre au fond (z −6) */
	bureau: {O: [32000, 0, 0] as V3, X: 7, Z: 6, H: 9, porte: [-3.5, 0, 6] as V3, palier: [-3.5, 0, 9.5] as V3,
		fauteuil: [0, 0, -3.6] as V3, siege: 1.95, bureau: [0, 0, -1.2] as V3, miroir: [-4.0, 0, -2.0] as V3, devantMiroir: [-3.7, 0, 1.3] as V3, fenetre: [0, 4.6, -6] as V3},
	/** salon de Léo : pièce x ±10, z ±8, H 9,5 ; sapin au fond à gauche, buffet au fond à droite (photo), table au centre, porte d'entrée
	 *  au mur x = +10 (z 3,5), chaise de papi = `chaisePapi` (vide) */
	/** chambre du maire : pièce x ±8, z ±7, H 9 ; lit doré tête au mur du fond */
	chambre: {O: [34000, 0, 0] as V3, X: 8, Z: 7, H: 9, lit: [0.5, 0, -2.8] as V3},
	salon: {O: [33000, 0, 0] as V3, X: 10, Z: 8, H: 9.5, sapin: [-6.4, 0, -4.6] as V3, buffet: [5.2, 0, -7.0] as V3, photo: [5.6, 3.25, -7.25] as V3,
		table: [0.5, 0, 1.6] as V3, chaisePapi: [0.5, 0, -0.9] as V3, porte: [10, 0, 3.5] as V3, seuil: [9.2, 0.03, 3.5] as V3},
};

// ================================================================ matières communes
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
const parquet = () => matJeu("lut-parquet", bois2("lut-parquet", "#9a6a3e", 8, 512, false), 5, {rug: 0.65});
const planches = (c = "#8a5a34") => matJeu(`lut-planches-${c}`, bois2(`lut-planches-${c}`, c, 6, 512, true), 6, {rug: 0.85});
const poutre = () => matJeu("lut-poutre", bois2("lut-poutre", "#6a4226", 3, 512, false), 3, {rug: 0.85});
/** Vue de nuit enneigée derrière une fenêtre (toits, sapins, lune, flocons). */
const texNuitNeige = (cle: string, lune = true) => toile(`nuit-neige-${cle}`, 512, 640, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 640); d.addColorStop(0, "#0e1a44"); d.addColorStop(0.6, "#2a3f7a"); d.addColorStop(1, "#8aa0d0"); g.fillStyle = d; g.fillRect(0, 0, 512, 640);
	const r = alea(cle.length * 13);
	if (lune) {g.fillStyle = "#f4f2e4"; g.beginPath(); g.arc(380, 120, 42, 0, 7); g.fill(); g.fillStyle = "rgba(240,240,255,0.12)"; g.beginPath(); g.arc(380, 120, 90, 0, 7); g.fill();}
	for (let i = 0; i < 90; i++) {g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.fillRect(r() * 512, r() * 300, 2, 2);}
	// collines et sapins enneigés
	g.fillStyle = "#c8d4ec"; g.beginPath(); g.moveTo(0, 520); for (let x = 0; x <= 512; x += 32) g.lineTo(x, 500 - Math.sin(x * 0.012 + 1) * 40); g.lineTo(512, 640); g.lineTo(0, 640); g.fill();
	for (let i = 0; i < 14; i++) {const x = r() * 512, y = 470 + r() * 80, h = 40 + r() * 70; g.fillStyle = "#1e3a3a"; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - h * 0.35, y); g.lineTo(x + h * 0.35, y); g.fill(); g.fillStyle = "#e8eef8"; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x - h * 0.12, y - h * 0.6); g.lineTo(x + h * 0.12, y - h * 0.6); g.fill();}
	g.fillStyle = "#eef2fa"; g.fillRect(0, 600, 512, 40);
	for (let i = 0; i < 260; i++) {g.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; g.beginPath(); g.arc(r() * 512, r() * 640, 1 + r() * 2.6, 0, 7); g.fill();}
});
const matFenetre = (cle: string, force = 1.0, lune = true) => memoM(`fen-${cle}-${force}`, () => new THREE.MeshBasicMaterial({map: texNuitNeige(cle, lune), color: new THREE.Color(force, force, force * 1.05), toneMapped: false}));

// ================================================================ place
export type PropsPlaceLutins = {t: number; nuit?: boolean; lueur?: number; neige?: boolean; traineau?: number};
/** Place enneigée sans la montagne, toise au centre (voir l'en-tête). Repère local de LIEUX.montagne. */
export const PlaceLutins: React.FC<PropsPlaceLutins> = ({t, nuit = false, lueur = 0, neige = true, traineau}) => (<group>
	<LieuMontagne t={t} montagne={false} pelleteuses={false} neige={neige} />
	<Toise p={LUTINS.place.toise} lueur={lueur} />
	{nuit && <><Lune p={[-160, 190, -320]} d={46} /><CielEtoile centre={[0, 0, 100]} r={600} n={220} t={t} /></>}
	{traineau !== undefined && (() => {
		// décollage : le traîneau avance vers +x, se cabre et monte
		const k = Math.max(0, traineau), x = k * 34, y = Math.pow(k, 1.6) * 22, P = LUTINS.place.traineau;
		return <Traineau p={[P[0] + x, P[1] + y, P[2]]} ry={90} rx={-Math.min(18, k * 30)} trainee={Math.min(1, k * 3)} t={t} />;
	})()}
</group>);

// ================================================================ atelier
const JOUETS_C = ["#c8262a", "#2f8a3e", "#2a5ab8", "#f0c445", "#e86a1e", "#8a3ab8", "#f4f1ea", "#3ab8a8"];
const ROUE = cylindre(0.16, 0.16, 0.1, 14), BALLE = new THREE.SphereGeometry(0.28, 14, 10), CUBE = new RoundedBoxGeometry(0.5, 0.5, 0.5, 2, 0.06);
/** Un établi : plateau épais, pieds, étagère basse, étau, outils et jouets posés (fusionnés dans `l`). */
const ajouteEtabli = (l: Lot, M: Record<string, THREE.Material>, x: number, z: number, r: () => number, jouets = true) => {
	l.add(M.plateau, boite(5.2, 0.4, 2.4), [x, 2.8, z]);
	for (const [dx, dz] of [[-2.3, -1], [2.3, -1], [-2.3, 1], [2.3, 1]]) l.add(M.pied, boite(0.35, 2.6, 0.35), [x + dx, 1.3, z + dz]);
	l.add(M.pied, boite(4.8, 0.2, 2.0), [x, 0.8, z]);
	l.add(M.fer, boite(0.5, 0.45, 0.6), [x - 2.0, 3.2, z + 0.7]);
	if (!jouets) return;
	for (let i = 0; i < 5; i++) {
		const jx = x - 1.8 + r() * 3.6, jz = z - 0.8 + r() * 1.4, c = M[`j${Math.floor(r() * JOUETS_C.length)}`], k = r();
		if (k < 0.35) l.add(c, CUBE, [jx, 3.25, jz], [0, r() * 3, 0]);
		else if (k < 0.6) l.add(c, BALLE, [jx, 3.28, jz]);
		else if (k < 0.85) {l.add(c, boite(0.9, 0.4, 0.45), [jx, 3.2, jz]); for (const dx of [-0.3, 0.3]) l.add(M.noir, ROUE, [jx + dx, 3.0, jz + 0.26], [Math.PI / 2, 0, 0]);}
		else {l.add(M.ours, BALLE, [jx, 3.3, jz], [0, 0, 0], [1.1, 1.2, 1]); l.add(M.ours, BALLE, [jx, 3.78, jz], [0, 0, 0], [0.8, 0.8, 0.8]);}
	}
	// marteaux, scies pendus au-dessus
	l.add(M.fer, boite(0.1, 0.9, 0.06), [x + 1.6, 3.55, z - 1.05]); l.add(M.pied, boite(0.5, 0.2, 0.12), [x + 1.6, 4.0, z - 1.05]);
};
const Tapis: React.FC<{x: number; z0: number; z1: number; t: number; graine: number}> = ({x, z0, z1, t, graine}) => {
	const L = z1 - z0, S = 2.4, n = Math.floor(L / S), off = (t * 1.6) % S;
	const geo = useMemo(() => {const l = new Lot(), r = alea(graine), M = JOUETS_C.map((c) => matUni(c, 0.45)); for (let i = 0; i < n; i++) {const z = z0 + i * S, k = r(), c = M[Math.floor(r() * M.length)]; if (k < 0.4) l.add(c, CUBE, [x, 2.65, z], [0, r() * 2, 0], [1.4, 1.4, 1.4]); else if (k < 0.7) l.add(c, BALLE, [x, 2.7, z], [0, 0, 0], [1.3, 1.3, 1.3]); else {l.add(c, boite(1.0, 0.6, 0.8), [x, 2.7, z]); l.add(matUni("#f4f1ea", 0.5), boite(1.04, 0.1, 0.84), [x, 2.75, z]);}} return l.fusion();}, [x, z0, n, graine]);
	return (<group>
		<mesh material={matUni("#24242a", 0.85)} position={[x, 2.15, (z0 + z1) / 2]} receiveShadow><boxGeometry args={[2.2, 0.3, L]} /></mesh>
		<mesh material={matUni("#6a6a74", 0.4, 0.6)} position={[x, 1.9, (z0 + z1) / 2]}><boxGeometry args={[2.5, 0.3, L]} /></mesh>
		{Array.from({length: Math.floor(L / 8)}, (_, i) => <mesh key={i} material={matUni("#4a4a52", 0.5, 0.5)} position={[x, 0.95, z0 + 4 + i * 8]}><boxGeometry args={[2.0, 1.9, 0.3]} /></mesh>)}
		<group position={[0, 0, off]}><Maillages lot={geo} recoit={false} /></group>
	</group>);
};
const Guirlande: React.FC<{z: number; X: number; y: number; t: number}> = ({z, X, y, t}) => {
	const pts = useMemo(() => Array.from({length: 41}, (_, i) => {const u = i / 40, x = -X + u * 2 * X; return [x, y - Math.sin(u * Math.PI) * 3.2, z] as V3;}), [z, X, y]);
	const fil = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 40, 0.04, 4), [pts]);
	return (<group>
		<mesh geometry={fil} material={matUni("#1e2a1e", 0.8)} />
		{pts.map((p, i) => i % 2 ? null : <mesh key={i} position={[p[0], p[1] - 0.2, p[2]]} material={matLumi(JOUETS_C[(i / 2) % 6], 1.6 + 0.4 * Math.sin(t * 3 + i))}><sphereGeometry args={[0.16, 8, 6]} /></mesh>)}
	</group>);
};
/** Escalier en colimaçon : marches en éventail autour d'un fût, rampe en hélice, monte de `h` jusque dans une trémie noire. */
export const Colimacon: React.FC<{p: V3; h?: number; r?: number; n?: number}> = ({p, h = 30, r = 4, n = 44}) => {
	const lot = useMemo(() => {
		const l = new Lot(), M = poutre(), dy = h / n;
		for (let i = 0; i < n; i++) {const a = i * rad(26), y = (i + 1) * dy; l.add(M, boite(r, 0.35, 1.7), [Math.sin(a) * r / 2, y, Math.cos(a) * r / 2], [0, a + Math.PI / 2, 0]);}
		return l.fusion();
	}, [h, r, n]);
	const rampe = useMemo(() => {const pts: THREE.Vector3[] = []; for (let i = 0; i <= n * 2; i++) {const a = (i / 2) * rad(26), y = ((i / 2) + 1) * (h / n) + 2.4; pts.push(new THREE.Vector3(Math.sin(a) * (r - 0.1), y, Math.cos(a) * (r - 0.1)));} return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 4, 0.09, 6);}, [h, r, n]);
	return (<group position={p}>
		<mesh material={poutre()} position={[0, h / 2 + 1, 0]} castShadow><cylinderGeometry args={[0.45, 0.5, h + 2, 16]} /></mesh>
		<Maillages lot={lot} />
		<mesh geometry={rampe} material={matUni("#3a2414", 0.6)} castShadow />
		{Array.from({length: n}, (_, i) => {const a = i * rad(26) + rad(13), y = (i + 1) * (h / n); return i % 2 ? null : <mesh key={i} material={matUni("#3a2414", 0.6)} position={[Math.sin(a) * (r - 0.1), y + 1.2, Math.cos(a) * (r - 0.1)]}><cylinderGeometry args={[0.05, 0.05, 2.4, 6]} /></mesh>;})}
	</group>);
};
export type PropsAtelier = {t: number; foule?: boolean; fouleZ?: number; bonnetPapi?: boolean; toise?: boolean};
export const AtelierLutins: React.FC<PropsAtelier> = ({t, foule = true, fouleZ = -14, bonnetPapi = true, toise = true}) => {
	const A = LUTINS.atelier;
	const {lots, foulePl} = useMemo(() => {
		const M: Record<string, THREE.Material> = {plateau: planches("#b07a44"), pied: poutre(), fer: matUni("#5a5a62", 0.45, 0.7), noir: matUni("#1a1a1e", 0.6), ours: matUni("#a86a3a", 1)};
		JOUETS_C.forEach((c, i) => {M[`j${i}`] = matUni(c, 0.45);});
		const l = new Lot(), r = alea(707), pl: PlaceFoule[] = [];
		for (const x of A.rangs) for (let z = 2; z > A.Z0 + 8; z -= 7) {
			const special = z === 2 && (x === 6 || x === -6);
			ajouteEtabli(l, M, x, z, r, !special);
			// tabourets
			for (const dz of [-2.2, 2.2]) {l.add(M.pied, cylindre(0.55, 0.55, 0.2, 12), [x - 1 + r() * 2, 1.9, z + dz]); l.add(M.pied, cylindre(0.12, 0.16, 1.8, 6), [x, 0.9, z + dz]);}
			if (z < A.Z1 + fouleZ - 20 || (z <= fouleZ && !special)) for (const dz of [-2.4, 2.4]) if (r() < 0.85) pl.push({x: x - 1.4 + r() * 2.8, y: 0, z: z + dz, lacet: dz < 0 ? 0 : 180});
		}
		// charpente : fermes tous les 10 (entrait, arbalétriers, poinçon, contrefiches)
		const W = A.X, Hm = A.H, Hf = A.faite, ang = Math.atan2(Hf - Hm, W), L = Math.hypot(W, Hf - Hm);
		for (let z = A.Z1 - 2; z > A.Z0; z -= 10) {
			l.add(M.pied, boite(2 * W, 0.9, 0.9), [0, Hm, z]);
			for (const k of [-1, 1]) l.add(M.pied, boite(L, 0.8, 0.8), [k * W / 2, (Hm + Hf) / 2, z], [0, 0, -k * ang]);
			l.add(M.pied, boite(0.7, Hf - Hm, 0.7), [0, (Hm + Hf) / 2, z]);
			for (const k of [-1, 1]) l.add(M.pied, boite(0.5, 6.5, 0.5), [k * W * 0.5, Hm + 3.2, z], [0, 0, k * 0.7]);
		}
		for (const k of [-1, 1]) l.add(M.pied, boite(0.6, 0.6, A.Z1 - A.Z0), [k * W * 0.5, (Hm + Hf) / 2 + 0.6, (A.Z0 + A.Z1) / 2]);
		return {lots: l.fusion(), foulePl: pl};
	}, []);
	const W = A.X, Hm = A.H, Hf = A.faite, ang = Math.atan2(Hf - Hm, W), L = Math.hypot(W, Hf - Hm), Zm = (A.Z0 + A.Z1) / 2, Lz = A.Z1 - A.Z0;
	const mur = planches("#7a4e2c");
	return (<group>
		<mesh material={matJeu("lut-sol-atelier", bois2("lut-sol-atelier", "#8a5a34", 8, 512, false), 6, {rug: 0.7})} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, Zm]} receiveShadow><planeGeometry args={[2 * W, Lz]} /></mesh>
		{[-1, 1].map((k) => <mesh key={k} material={mur} position={[k * W, Hm / 2, Zm]} rotation={[0, -k * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[Lz, Hm]} /></mesh>)}
		{[-1, 1].map((k) => <mesh key={`t${k}`} material={matJeu("lut-toit", bois2("lut-toit", "#5a3a22", 10, 512, false), 6, {rug: 0.9, double: true})} position={[k * W / 2, (Hm + Hf) / 2 + 0.5, Zm]} rotation={[0, 0, -k * ang]}><boxGeometry args={[L + 1, 0.2, Lz]} /></mesh>)}
		{/* pignons : fond de la halle et mur d'entrée */}
		{[A.Z0, A.Z1].map((z, i) => (<group key={i}>
			<mesh material={mur} position={[0, Hm / 2, z]} rotation={[0, i ? Math.PI : 0, 0]} receiveShadow><planeGeometry args={[2 * W, Hm]} /></mesh>
			<mesh material={mur} position={[0, Hm, z]} rotation={[0, i ? Math.PI : 0, 0]}><shapeGeometry args={[(() => {const s = new THREE.Shape(); s.moveTo(-W, 0); s.lineTo(W, 0); s.lineTo(0, Hf - Hm); s.closePath(); return s;})()]} /></mesh>
		</group>))}
		{/* hautes fenêtres sur la neige */}
		{[-1, 1].map((k) => Array.from({length: Math.floor(Lz / 16)}, (_, i) => {const z = A.Z1 - 9 - i * 16; return (<group key={`f${k}${i}`} position={[k * (W - 0.05), 13.5, z]} rotation={[0, -k * Math.PI / 2, 0]}>
			<mesh material={matFenetre(`atelier${(i + (k > 0 ? 1 : 0)) % 3}`, 1.15, i % 3 === 1)}><planeGeometry args={[6, 9]} /></mesh>
			{[[0, 0, 0.25, 9], [0, 1.2, 6, 0.25], [-3, 0, 0.4, 9.4], [3, 0, 0.4, 9.4], [0, 4.6, 6.4, 0.4], [0, -4.6, 6.6, 0.5]].map(([x, y, w, h], j) => <mesh key={j} material={matUni("#3a2414", 0.7)} position={[x, y, 0.12]}><boxGeometry args={[w, h, 0.25]} /></mesh>)}
			{/* neige sur l'appui */}
			<mesh material={matUni("#f0f4fa", 0.9)} position={[0, -4.25, 0.35]}><boxGeometry args={[6, 0.25, 0.45]} /></mesh>
		</group>);}))}
		<Maillages lot={lots} />
		{A.tapis.map((x, i) => <Tapis key={x} x={x} z0={A.Z0 + 6} z1={A.Z1 - 6} t={t} graine={i + 3} />)}
		{Array.from({length: 10}, (_, i) => <Guirlande key={i} z={A.Z1 - 6 - i * 15} X={W - 1} y={Hm - 0.5} t={t} />)}
		{/* suspensions au-dessus des établis */}
		{A.rangs.map((x) => Array.from({length: 10}, (_, i) => {const z = 2 - i * 14; return (<group key={`s${x}${i}`} position={[x, 9.5, z]}>
			<mesh material={matUni("#2a2a2a", 0.6)} position={[0, 6, 0]}><cylinderGeometry args={[0.03, 0.03, 12, 4]} /></mesh>
			<mesh material={matUni("#2f6a3a", 0.5, 0.2)}><coneGeometry args={[1.0, 0.8, 18, 1, true]} /></mesh>
			<mesh material={matLumi("#ffe2b0", 2.2)} position={[0, -0.3, 0]}><sphereGeometry args={[0.28, 10, 8]} /></mesh>
		</group>);}))}
		{A.rangs.map((x) => [2, -26, -54, -82].map((z, i) => <Point key={`p${x}${z}`} p={[x, 8.8, z]} c="#ffd8a0" i={i === 0 ? 70 : 55} portee={22} ombre={i === 0 && Math.abs(x) === 6} />))}
		{foule && <Foule places={foulePl} t={t} habits={["#2f8a3e", "#2f8a3e", "#c8262a", "#1f6a2c", "#2f8a3e", "#c8262a"]} echelle={0.85} ombre={false} seed={9} />}
		{/* établi de papi (vide, bonnet sur le tabouret) et du boulanger (peluches-croissants) */}
		{bonnetPapi && <group position={[A.tabouretPapi[0], 2.05, A.tabouretPapi[2]]} rotation={[rad(-90), 0, rad(20)]} scale={0.8}><group position={[0, 0.05, 0]} rotation={[rad(90), 0, 0]}><BonnetLutin bas={-0.35} long={0.8} penche={-60} /></group></group>}
		<mesh material={poutre()} position={[A.tabouretPapi[0], 0.95, A.tabouretPapi[2]]} castShadow><cylinderGeometry args={[0.14, 0.18, 1.9, 8]} /></mesh>
		<mesh material={poutre()} position={[A.tabouretPapi[0], 1.95, A.tabouretPapi[2]]} castShadow receiveShadow><cylinderGeometry args={[0.6, 0.6, 0.2, 14]} /></mesh>
		{[[-1.6, -0.4, 0.3], [-0.6, -0.6, -0.4], [0.6, -0.3, 0.2], [1.5, -0.6, -0.5], [0.0, 0.5, 2.8], [-1.0, 0.5, 2.0]].map(([dx, dz, a], i) => <PelucheCroissant key={i} p={[A.etabliBoulanger[0] + dx, 3.1, A.etabliBoulanger[2] + dz]} r={[0, a, 0]} />)}
		<Colimacon p={A.escalier} h={A.faite - 2} />
		{/* trémie noire au-dessus de l'escalier */}
		<mesh material={matUni("#050404", 1)} position={[A.escalier[0], Hm + 0.6, A.escalier[2]]}><boxGeometry args={[9.5, 0.2, 9.5]} /></mesh>
		{toise && <Toise p={A.toise} geante={false} ry={0} />}
		{/* lumière froide des fenêtres */}
		{[-1, 1].map((k) => <Point key={`fl${k}`} p={[k * (W - 3), 14, -10]} c="#8aa4ff" i={60} portee={30} />)}
	</group>);
};

// ================================================================ bureau du Père Noël
const texPapierPN = () => toile("papier-pn", 256, 256, (g) => {
	g.fillStyle = "#8a1c22"; g.fillRect(0, 0, 256, 256);
	for (let x = 0; x < 256; x += 64) {g.fillStyle = "#7a161c"; g.fillRect(x + 28, 0, 8, 256); g.fillStyle = "#2a5a34"; g.fillRect(x + 30, 0, 4, 256);}
	g.fillStyle = "#e2b443"; g.font = "22px serif"; g.textAlign = "center"; for (let x = 0; x < 256; x += 64) for (let y = 0; y < 256; y += 64) g.fillText("✦", x + 64, y + 36 + ((x / 64) % 2) * 32);
}, [6, 2]);
const texCapitonne = () => toile("capitonne", 256, 256, (g) => {
	g.fillStyle = "#a8141c"; g.fillRect(0, 0, 256, 256);
	for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) {const ox = (y / 64) % 2 ? 32 : 0, cx = x + ox, cy = y + 32;
		const d = g.createRadialGradient(cx, cy, 2, cx, cy, 40); d.addColorStop(0, "#6a080e"); d.addColorStop(0.25, "#c42028"); d.addColorStop(1, "#9a1018"); g.fillStyle = d; g.beginPath(); g.moveTo(cx, cy - 34); g.lineTo(cx + 34, cy); g.lineTo(cx, cy + 34); g.lineTo(cx - 34, cy); g.fill();
		g.fillStyle = "#e2b443"; g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill();}
}, [2, 3]);
/** Grand fauteuil du Père Noël : velours rouge capitonné, dossier très haut à oreilles (cache entièrement qui est assis, vu de
 *  dos), accoudoirs roulés, clous dorés, pied central pivotant en bois tourné. Repère : pied au sol, le siège regarde vers +z
 *  (après rotation `pivot`). `occupant` est posé dans le repère du siège (assise à `LUTINS.bureau.siege`, dos du siège z −0,9). */
export const FauteuilPN: React.FC<{p?: V3; pivot?: number; occupant?: React.ReactNode}> = ({p = [0, 0, 0], pivot = 0, occupant}) => {
	const vel = memoM("fauteuil-velours", () => new THREE.MeshStandardMaterial({map: texCapitonne(), roughness: 0.7}));
	const velUni = memoM("fauteuil-uni", () => new THREE.MeshStandardMaterial({color: "#9a1018", roughness: 0.75}));
	const or = matUni("#e2b443", 0.3, 0.7), bois = poutre(), S = LUTINS.bureau.siege;
	const dos = useMemo(() => {const s = new THREE.Shape(); s.moveTo(-1.9, 0); s.lineTo(1.9, 0); s.lineTo(1.95, 3.6); s.bezierCurveTo(1.9, 5.1, 1.0, 5.6, 0, 5.7); s.bezierCurveTo(-1.0, 5.6, -1.9, 5.1, -1.95, 3.6); s.closePath();
		return new THREE.ExtrudeGeometry(s, {depth: 0.6, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3, curveSegments: 20});}, []);
	return (<group position={p} rotation={[0, rad(180 + pivot), 0]}>
		{/* pied pivotant */}
		<mesh material={bois} position={[0, 0.12, 0]} castShadow receiveShadow><cylinderGeometry args={[1.3, 1.5, 0.24, 24]} /></mesh>
		<mesh material={bois} position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.32, 0.45, 1.2, 16]} /></mesh>
		<mesh material={or} position={[0, 0.6, 0]}><torusGeometry args={[0.42, 0.06, 6, 20]} /></mesh>
		{/* assise, dossier à oreilles, accoudoirs */}
		<mesh geometry={useMemo(() => new RoundedBoxGeometry(3.8, 0.75, 3.2, 3, 0.25), [])} material={vel} position={[0, S - 0.35, 0.2]} castShadow receiveShadow />
		<mesh geometry={dos} material={vel} position={[0, S - 0.2, -1.55]} castShadow receiveShadow />
		{[-1, 1].map((k) => (<group key={k}>
			{/* oreilles du dossier */}
			<mesh material={velUni} position={[k * 1.85, S + 3.1, -0.95]} rotation={[0, k * rad(-28), 0]} castShadow><boxGeometry args={[0.35, 3.8, 1.3]} /></mesh>
			<mesh material={velUni} position={[k * 1.75, S + 0.65, 0.35]} castShadow receiveShadow><boxGeometry args={[0.55, 1.2, 2.9]} /></mesh>
			<mesh material={velUni} position={[k * 1.75, S + 1.3, 0.4]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.42, 0.42, 2.9, 16]} /></mesh>
			{Array.from({length: 7}, (_, i) => <mesh key={i} material={or} position={[k * 2.06, S + 0.2, -0.8 + i * 0.36]}><sphereGeometry args={[0.05, 6, 4]} /></mesh>)}
		</group>))}
		{/* liseré doré du dossier */}
		<mesh material={or} position={[0, S + 5.5, -1.0]} rotation={[0, 0, 0]}><boxGeometry args={[1.2, 0.12, 0.12]} /></mesh>
		<group position={[0, S, 0.1]}>{occupant}</group>
	</group>);
};
/** Miroir sur pied (psyché) : cadre ovale doré sur deux montants de chêne ; `reflet` = vrai reflet (Reflector), sinon verre argenté. */
const Psyche: React.FC<{p: V3; ry: number; reflet: boolean}> = ({p, ry, reflet}) => {
	const glace = useMemo(() => {
		if (!reflet) return null;
		const g = new THREE.CircleGeometry(1, 48); g.scale(1.1, 2.1, 1);
		const r = new Reflector(g, {textureWidth: 768, textureHeight: 1280, color: 0xd8d8d8, clipBias: 0.003}); return r;
	}, [reflet]);
	const bois = poutre(), or = matUni("#d8a83a", 0.3, 0.7);
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		{[-1, 1].map((k) => <mesh key={k} material={bois} position={[k * 1.55, 2.9, 0]} castShadow><boxGeometry args={[0.22, 5.8, 0.22]} /></mesh>)}
		{[-1, 1].map((k) => <mesh key={`p${k}`} material={bois} position={[k * 1.55, 0.1, 0]} castShadow><boxGeometry args={[0.3, 0.2, 1.6]} /></mesh>)}
		<group position={[0, 3.6, 0]} rotation={[rad(-4), 0, 0]}>
			<mesh material={or} scale={[1.1, 2.1, 1]} castShadow><torusGeometry args={[1.02, 0.07, 8, 48]} /></mesh>
			{glace ? <primitive object={glace} position={[0, 0, 0.01]} /> : <mesh material={matUni("#c8ccd4", 0.08, 1)} scale={[1.1, 2.1, 1]} position={[0, 0, 0.01]}><circleGeometry args={[1, 48]} /></mesh>}
			<mesh material={bois} position={[0, 0, -0.05]} scale={[1.1, 2.1, 1]}><circleGeometry args={[1.05, 48]} /></mesh>
		</group>
	</group>);
};
const Flammes: React.FC<{p: V3; t: number}> = ({p, t}) => (
	<group position={p}>
		{[0, 1, 2, 3, 4].map((i) => {const s = 0.8 + 0.25 * Math.sin(t * 9 + i * 1.7); return <mesh key={i} material={matLumi(i % 2 ? "#ffb040" : "#ff7a20", 2.2)} position={[-0.8 + i * 0.4, 0.5 * s, 0]} scale={[0.32, 1.0 * s, 0.32]}><coneGeometry args={[1, 1.4, 8]} /></mesh>;})}
		<sprite position={[0, 0.8, 0.3]} scale={[4, 3, 1]}><spriteMaterial map={halo()} color="#ff9a40" transparent opacity={0.45} depthWrite={false} toneMapped={false} {...ADDITIF} /></sprite>
	</group>
);
export type PropsBureau = {t: number; pivot?: number; occupant?: React.ReactNode; porte?: number; reflet?: boolean};
export const BureauPN: React.FC<PropsBureau> = ({t, pivot = 0, occupant, porte = 0.22, reflet = true}) => {
	const B = LUTINS.bureau, X = B.X, Z = B.Z, H = B.H;
	const papier = memoM("mur-pn", () => new THREE.MeshStandardMaterial({map: texPapierPN(), roughness: 0.85}));
	const lambris = planches("#6a3e22"), sol = parquet();
	const r = useMemo(() => alea(55), []);
	const livres = useMemo(() => {const l = new Lot(), rr = alea(3); for (let e = 0; e < 3; e++) {let x = -X + 0.8; while (x < -X + 5.6) {const w = 0.18 + rr() * 0.2, h = 0.9 + rr() * 0.5; l.add(matUni(["#7a1c22", "#2a4a2e", "#2a3a6a", "#6a4a22", "#3a2a3a"][Math.floor(rr() * 5)], 0.7), boite(w, h, 0.7), [x + w / 2, 4.3 + e * 1.6 + h / 2, -Z + 0.55]); x += w + 0.02;}} return l.fusion();}, []);
	void r;
	return (<group>
		{/* sol, plafond à poutres, murs (lambris bas + papier peint), mur de la porte percé */}
		<mesh material={sol} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2 * X, 2 * Z]} /></mesh>
		<mesh material={matUni("#e8d8c0", 0.9)} position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2 * X, 2 * Z]} /></mesh>
		{[-4, 0, 4].map((x) => <mesh key={x} material={poutre()} position={[x, H - 0.35, 0]}><boxGeometry args={[0.6, 0.7, 2 * Z]} /></mesh>)}
		{([[0, -Z, 0, 2 * X], [-X, 0, Math.PI / 2, 2 * Z], [X, 0, -Math.PI / 2, 2 * Z]] as [number, number, number, number][]).map(([x, z, ry, w], i) => (<group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
			<mesh material={papier} position={[0, H / 2, 0]} receiveShadow><planeGeometry args={[w, H]} /></mesh>
			<mesh material={lambris} position={[0, 1.75, 0.05]} receiveShadow><boxGeometry args={[w, 3.5, 0.1]} /></mesh>
			<mesh material={poutre()} position={[0, 3.55, 0.12]}><boxGeometry args={[w, 0.18, 0.22]} /></mesh>
		</group>))}
		{/* mur de la porte (z = +Z), percé à x −3,5 (2,6 × 6) */}
		{([[-X, -4.8], [-2.2, X]] as [number, number][]).map(([a, b], i) => (<group key={`m${i}`} position={[(a + b) / 2, 0, Z]} rotation={[0, Math.PI, 0]}>
			<mesh material={papier} position={[0, H / 2, 0]} receiveShadow><planeGeometry args={[b - a, H]} /></mesh>
			<mesh material={lambris} position={[0, 1.75, 0.05]}><boxGeometry args={[b - a, 3.5, 0.1]} /></mesh>
		</group>))}
		<mesh material={papier} position={[-3.5, 6 + (H - 6) / 2, Z]} rotation={[0, Math.PI, 0]}><planeGeometry args={[2.6, H - 6]} /></mesh>
		{/* dos du mur de la porte, vu du palier (côté +z), percé comme lui */}
		{([[-X, -4.8], [-2.2, X]] as [number, number][]).map(([a, b], i) => <mesh key={`d${i}`} material={planches("#3a2416")} position={[(a + b) / 2, H / 2, Z + 0.14]}><boxGeometry args={[b - a, H, 0.2]} /></mesh>)}
		<mesh material={planches("#3a2416")} position={[-3.5, 6 + (H - 6) / 2, Z + 0.14]}><boxGeometry args={[2.6, H - 6, 0.2]} /></mesh>
		{/* lueur chaude qui passe par l'entrebâillement */}
		{porte > 0.02 && <sprite position={[-4.4, 3.2, Z + 0.35]} scale={[1.2 + 3 * porte, 6.5, 1]}><spriteMaterial map={halo()} color="#ffb060" transparent opacity={0.55} depthWrite={false} toneMapped={false} {...ADDITIF} /></sprite>}
		{/* chambranle et porte (charnière à x −2,2, s'ouvre vers l'intérieur : l'entrebâillement est côté x −4,8) */}
		{[[-4.9, 3.1, 0.25, 6.2], [-2.1, 3.1, 0.25, 6.2], [-3.5, 6.15, 3.0, 0.3]].map(([x, y, w, h], i) => <mesh key={`c${i}`} material={poutre()} position={[x, y, Z + 0.05]}><boxGeometry args={[w, h, 0.5]} /></mesh>)}
		<group position={[-2.2, 0, Z - 0.05]} rotation={[0, rad(-80 * porte), 0]}>
			<mesh material={planches("#5a3018")} position={[-1.3, 3.0, 0]} castShadow receiveShadow><boxGeometry args={[2.6, 6.0, 0.18]} /></mesh>
			{[1.6, 4.4].map((y) => <mesh key={y} material={poutre()} position={[-1.3, y, 0.1]}><boxGeometry args={[2.2, 1.9, 0.06]} /></mesh>)}
			<mesh material={matUni("#e2b443", 0.3, 0.7)} position={[-2.3, 3.0, -0.15]}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
			<mesh material={matUni("#e2b443", 0.3, 0.7)} position={[-2.3, 3.0, 0.15]}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
		</group>
		{/* palier sombre devant la porte : plancher, murs, haut de la rampe du colimaçon */}
		<mesh material={planches("#4a2e1a")} position={[-3.5, -0.01, Z + 3.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 7]} /></mesh>
		{[-7.5, 0.5].map((x) => <mesh key={x} material={planches("#2e1c10")} position={[x, H / 2, Z + 3.5]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}><planeGeometry args={[7, H]} /></mesh>)}
		<mesh material={planches("#2e1c10")} position={[-3.5, H / 2, Z + 7]} rotation={[0, Math.PI, 0]}><planeGeometry args={[8, H]} /></mesh>
		<mesh material={matUni("#140c08", 1)} position={[-3.5, H, Z + 3.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[8, 7]} /></mesh>
		<mesh material={matUni("#3a2414", 0.6)} position={[-1.2, 2.2, Z + 3.5]} rotation={[0, 0, 0]}><boxGeometry args={[0.12, 0.12, 5]} /></mesh>
		{[1.5, 3.5, 5.5].map((dz) => <mesh key={dz} material={matUni("#3a2414", 0.6)} position={[-1.2, 1.1, Z + dz]}><cylinderGeometry args={[0.05, 0.05, 2.2, 6]} /></mesh>)}
		{/* fenêtre du fond sur la neige */}
		<group position={[0, B.fenetre[1], -Z + 0.04]}>
			<mesh material={matFenetre("bureau", 1.25)}><planeGeometry args={[4.2, 5.2]} /></mesh>
			{[[0, 0, 0.2, 5.2], [0, 0.4, 4.2, 0.2], [-2.15, 0, 0.35, 5.6], [2.15, 0, 0.35, 5.6], [0, 2.7, 4.6, 0.35], [0, -2.7, 4.8, 0.4]].map(([x, y, w, h], j) => <mesh key={j} material={poutre()} position={[x, y, 0.1]}><boxGeometry args={[w, h, 0.25]} /></mesh>)}
			<mesh material={matUni("#f0f4fa", 0.9)} position={[0, -2.45, 0.2]}><boxGeometry args={[4.2, 0.2, 0.3]} /></mesh>
			{[-1, 1].map((k) => <mesh key={k} material={memoM("rideau", () => new THREE.MeshStandardMaterial({color: "#2a5a34", roughness: 0.9}))} position={[k * 2.9, 0.2, 0.25]} castShadow><boxGeometry args={[1.2, 6.4, 0.2]} /></mesh>)}
		</group>
		{/* bureau de chêne : plateau, caissons, sous-main, lettres, lampe de banquier, encrier */}
		<group position={B.bureau}>
			<mesh material={matJeu("lut-chene", bois2("lut-chene", "#7a4a26", 5, 512, false), 3, {rug: 0.55})} position={[0, 2.85, 0]} castShadow receiveShadow><boxGeometry args={[6, 0.3, 2.6]} /></mesh>
			{[-1, 1].map((k) => <mesh key={k} material={poutre()} position={[k * 2.2, 1.35, 0]} castShadow receiveShadow><boxGeometry args={[1.5, 2.7, 2.4]} /></mesh>)}
			<mesh material={poutre()} position={[0, 1.6, 1.15]} receiveShadow><boxGeometry args={[2.9, 2.2, 0.1]} /></mesh>
			<mesh material={matUni("#2a4a2e", 0.8)} position={[0, 3.02, 0.1]}><boxGeometry args={[2.6, 0.04, 1.6]} /></mesh>
			<Lettre p={[0.2, 3.06, 0.2]} r={[-Math.PI / 2, 0, 0.2]} s={0.9} />
			{[[-1.8, 0.3, 0.3], [-1.6, -0.6, -0.2], [1.5, -0.5, 0.5]].map(([x, z, a], i) => <mesh key={i} material={matUni(i % 2 ? "#f4ecd8" : "#e8d8b0", 0.8)} position={[x, 3.02 + i * 0.02, z]} rotation={[0, a, 0]}><boxGeometry args={[0.7, 0.02, 0.5]} /></mesh>)}
			<group position={[2.1, 3.0, -0.6]}>
				<mesh material={matUni("#e2b443", 0.3, 0.7)} position={[0, 0.5, 0]}><cylinderGeometry args={[0.06, 0.2, 1, 10]} /></mesh>
				<mesh material={memoM("abat-jour", () => new THREE.MeshStandardMaterial({color: "#1e6a3a", roughness: 0.25, emissive: "#1e6a3a", emissiveIntensity: 0.4}))} position={[0, 1.05, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]}><cylinderGeometry args={[0.32, 0.32, 1.1, 16, 1, false, 0, Math.PI]} /></mesh>
				<mesh material={matLumi("#ffe0a8", 2.5)} position={[0, 0.92, 0]}><boxGeometry args={[0.9, 0.06, 0.4]} /></mesh>
			</group>
			<mesh material={matUni("#141220", 0.2)} position={[-0.9, 3.15, -0.6]}><cylinderGeometry args={[0.16, 0.2, 0.25, 12]} /></mesh>
			<mesh material={matUni("#f4f0e8", 0.8)} position={[-0.8, 3.5, -0.6]} rotation={[0, 0, rad(-20)]}><coneGeometry args={[0.08, 0.8, 6]} /></mesh>
		</group>
		<FauteuilPN p={B.fauteuil} pivot={pivot} occupant={occupant} />
		<Psyche p={B.miroir} ry={12} reflet={reflet} />
		{/* cheminée au mur de gauche */}
		<group position={[-X + 0.6, 0, 1.2]} rotation={[0, Math.PI / 2, 0]}>
			<mesh material={matUni("#8a7a6a", 0.85)} position={[0, 2.0, 0]} castShadow receiveShadow><boxGeometry args={[4.2, 4, 1.2]} /></mesh>
			<mesh material={matUni("#0c0806", 1)} position={[0, 1.3, 0.45]}><boxGeometry args={[2.6, 2.2, 0.4]} /></mesh>
			<mesh material={poutre()} position={[0, 4.1, 0.15]} castShadow><boxGeometry args={[4.8, 0.3, 1.5]} /></mesh>
			<Flammes p={[0, 0.3, 0.55]} t={t} />
			{[-1.4, 1.4].map((x) => <mesh key={x} material={matUni("#c8262a", 0.6)} position={[x, 3.4, 0.72]}><boxGeometry args={[0.7, 1.0, 0.1]} /></mesh>)}
		</group>
		<Point p={[-X + 2.2, 1.6, 1.2]} c="#ff9a40" i={30 + 6 * Math.sin(t * 7)} portee={14} />
		{/* bibliothèque au fond à gauche */}
		<mesh material={poutre()} position={[-X + 3.2, 4.6, -Z + 0.5]} castShadow receiveShadow><boxGeometry args={[5.2, 5.4, 0.9]} /></mesh>
		<Maillages lot={livres} />
		{/* lumières : lampe du bureau, plafonnier chaud, lumière de lune par la fenêtre */}
		<Point p={[B.bureau[0] + 2.1, 3.6, B.bureau[2] - 0.6]} c="#ffd8a0" i={14} portee={10} />
		<Point p={[0, H - 1.2, 1.5]} c="#ffd8b0" i={55} portee={20} ombre />
		<Point p={[0, 5, -Z + 1.5]} c="#9ab0ff" i={12} portee={9} />
		{/* lumière qui sort par l'entrebâillement sur le palier */}
		<Point p={[-3.0, 3.2, Z - 0.6]} c="#ffc880" i={10 + 60 * porte} portee={12} />
		<Point p={[-3.5, 7.5, Z + 3.5]} c="#ffb878" i={4} portee={9} />
	</group>);
};

// ================================================================ photo encadrée (rendue par une seconde caméra)
/** Photo encadrée d'un personnage (« photo de mamie en lutin ») : le personnage est rendu à part (fond uni, lumière de studio
 *  douce) dans une texture, collée sous verre dans un cadre doré posé sur un chevalet. Repère : pied du cadre en (0, 0, 0), face
 *  vers +z ; `w` × `h` = taille de la photo ; `sepia` 0…1 = teinte ancienne. */
export const PhotoPortrait: React.FC<{tenue: Tenue4; expr?: Expr; w?: number; h?: number; lacet?: number; fond?: string; sepia?: number; p?: V3; ry?: number; incline?: number}> = ({tenue, expr = "sourire", w = 1.3, h = 1.65, lacet = 12, fond = "#d8c8a8", sepia = 0.25, p = [0, 0, 0], ry = 0, incline = 12}) => {
	const {gl} = useThree(), pret = usePret4();
	const scene = useMemo(() => {const s = new THREE.Scene(); s.background = new THREE.Color(fond); return s;}, [fond]);
	const T = tenue.taille ?? 1;
	const cam = useMemo(() => {const c = new THREE.PerspectiveCamera(6.2, w / h, 1, 200); c.position.set(0, 4.4 * T, 40); c.lookAt(0, 3.9 * T, 0); return c;}, [w, h, T]);
	const rt = useMemo(() => {const r = new THREE.WebGLRenderTarget(512, Math.round(512 * h / w), {samples: 4}); r.texture.colorSpace = THREE.SRGBColorSpace; return r;}, [w, h]);
	useFrame(() => {const avant = gl.getRenderTarget(), ot = gl.outputColorSpace; gl.setRenderTarget(rt); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(avant); gl.outputColorSpace = ot;});
	const mat = useMemo(() => new THREE.MeshStandardMaterial({map: rt.texture, roughness: 0.45, color: new THREE.Color(1, 1 - 0.08 * sepia, 1 - 0.25 * sepia)}), [rt, sepia]);
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		{createPortal(<>
			<hemisphereLight args={["#fff4e8", "#b89a80", 1.6]} />
			<directionalLight position={[5, 8, 20]} intensity={1.2} />
			{pret && <Perso4 nom="photo" ouverts pos={[0, 0, 0]} lacet={lacet} t={1.3} ampl={0} {...tenue} expr={expr} />}
		</>, scene)}
		<group position={[0, h / 2 + 0.2, 0]} rotation={[rad(-incline), 0, 0]}>
			<mesh material={mat}><planeGeometry args={[w, h]} /></mesh>
			<mesh material={memoM("verre-photo", () => new THREE.MeshPhysicalMaterial({color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false}))} position={[0, 0, 0.02]}><planeGeometry args={[w, h]} /></mesh>
			{[[0, h / 2 + 0.09, w + 0.36, 0.18], [0, -h / 2 - 0.09, w + 0.36, 0.18], [-w / 2 - 0.09, 0, 0.18, h], [w / 2 + 0.09, 0, 0.18, h]].map(([x, y, ww, hh], i) => <mesh key={i} material={matUni("#d8a83a", 0.3, 0.7)} position={[x, y, 0.02]} castShadow><boxGeometry args={[ww, hh, 0.12]} /></mesh>)}
			<mesh material={poutre()} position={[0, 0, -0.05]}><boxGeometry args={[w + 0.3, h + 0.3, 0.06]} /></mesh>
			<mesh material={poutre()} position={[0, -0.25, -0.4]} rotation={[rad(-20 + incline), 0, 0]}><boxGeometry args={[0.12, h * 0.8, 0.06]} /></mesh>
		</group>
	</group>);
};

// ================================================================ salon de Léo
const texPapierSalon = () => toile("papier-salon", 256, 256, (g) => {
	g.fillStyle = "#e8d4b0"; g.fillRect(0, 0, 256, 256);
	for (let x = 0; x < 256; x += 64) {g.fillStyle = "#d8c098"; g.fillRect(x + 24, 0, 16, 256);}
	g.fillStyle = "#b8504a"; for (let x = 0; x < 256; x += 64) for (let y = 0; y < 256; y += 64) {g.beginPath(); g.arc(x + 32 + ((y / 64) % 2) * 0, y + 32, 6, 0, 7); g.fill(); g.fillStyle = "#5a8a5a"; g.fillRect(x + 30, y + 38, 4, 10); g.fillStyle = "#b8504a";}
}, [6, 3]);
/** Sapin de Noël décoré : étages de branches, guirlande lumineuse en hélice, boules, étoile d'or, cadeaux au pied. */
export const SapinNoel: React.FC<{p: V3; h?: number; t: number}> = ({p, h = 8, t}) => {
	const etages = [0, 1, 2, 3, 4];
	const boules = useMemo(() => {const r = alea(31); return Array.from({length: 46}, () => {const y = 0.6 + r() * (h - 2.2), rr = (1 - y / h) * h * 0.36 + 0.1, a = r() * Math.PI * 2; return {p: [Math.sin(a) * rr, y + 0.8, Math.cos(a) * rr] as V3, c: ["#c8262a", "#e2b443", "#2a5ab8", "#f4f1ea", "#c8262a"][Math.floor(r() * 5)]};});}, [h]);
	const ampoules = useMemo(() => Array.from({length: 70}, (_, i) => {const u = i / 70, y = 0.9 + u * (h - 2.4), rr = (1 - y / h) * h * 0.37 + 0.15, a = u * Math.PI * 2 * 5; return [Math.sin(a) * rr, y + 0.6, Math.cos(a) * rr] as V3;}), [h]);
	return (<group position={p}>
		<mesh material={poutre()} position={[0, 0.6, 0]}><cylinderGeometry args={[0.3, 0.35, 1.2, 10]} /></mesh>
		<mesh material={matUni("#a8241c", 0.6)} position={[0, 0.45, 0]}><cylinderGeometry args={[0.9, 0.7, 0.9, 16]} /></mesh>
		{etages.map((i) => {const y = 1.2 + i * (h - 2) / 5, r = (5 - i) * h * 0.085 + 0.4; return <mesh key={i} material={matUni(i % 2 ? "#1f5a34" : "#24643a", 0.85)} position={[0, y + r * 0.6, 0]} castShadow receiveShadow><coneGeometry args={[r, r * 1.5, 14]} /></mesh>;})}
		{boules.map((b, i) => <mesh key={i} material={matUni(b.c, 0.25, 0.4)} position={b.p}><sphereGeometry args={[0.17, 10, 8]} /></mesh>)}
		{ampoules.map((a, i) => <mesh key={`a${i}`} material={matLumi(["#ffd890", "#ff8a6a", "#9ad8ff"][i % 3], 1.8 + 0.6 * Math.sin(t * 4 + i * 1.3))} position={a}><sphereGeometry args={[0.07, 6, 4]} /></mesh>)}
		<mesh material={matLumi("#ffd860", 2.2)} position={[0, h + 0.3, 0]}><octahedronGeometry args={[0.42, 0]} /></mesh>
		{[[1.4, 0.45, 0.9, "#c8262a"], [-1.2, 0.35, 1.2, "#2a5ab8"], [0.2, 0.55, 1.7, "#e2b443"], [-1.8, 0.4, -0.2, "#2f8a3e"]].map(([x, s, z, c], i) => (<group key={`c${i}`} position={[x as number, (s as number), z as number]}>
			<mesh material={matUni(c as string, 0.5)} castShadow><boxGeometry args={[(s as number) * 2.4, (s as number) * 2, (s as number) * 2.2]} /></mesh>
			<mesh material={matUni("#f4f1ea", 0.5)}><boxGeometry args={[(s as number) * 2.45, (s as number) * 2.05, 0.12]} /></mesh>
		</group>))}
		<Point p={[0, h * 0.5, 1.6]} c="#ffcf8a" i={10} portee={8} />
	</group>);
};
const Chaise: React.FC<{p: V3; ry: number}> = ({p, ry}) => {
	const b = matJeu("lut-chaise", bois2("lut-chaise", "#8a5a34", 4, 256, true), 1, {rug: 0.7});
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<mesh material={b} position={[0, 1.95, 0]} castShadow receiveShadow><boxGeometry args={[1.8, 0.2, 1.7]} /></mesh>
		{[[-0.75, -0.7], [0.75, -0.7], [-0.75, 0.7], [0.75, 0.7]].map(([x, z], i) => <mesh key={i} material={b} position={[x, 0.95, z]} castShadow><boxGeometry args={[0.18, 1.9, 0.18]} /></mesh>)}
		<mesh material={b} position={[0, 3.4, -0.78]} castShadow><boxGeometry args={[1.8, 2.8, 0.16]} /></mesh>
		<mesh material={matUni("#a8241c", 0.85)} position={[0, 2.1, 0.02]}><boxGeometry args={[1.6, 0.14, 1.5]} /></mesh>
	</group>);
};
export type PropsSalon = {t: number; photo?: boolean; lettre?: number};
export const SalonLeo: React.FC<PropsSalon> = ({t, photo = true}) => {
	const S = LUTINS.salon, X = S.X, Z = S.Z, H = S.H;
	const papier = memoM("mur-salon", () => new THREE.MeshStandardMaterial({map: texPapierSalon(), roughness: 0.9}));
	const bois = matJeu("lut-buffet", bois2("lut-buffet", "#6a4226", 5, 512, true), 2, {rug: 0.6});
	return (<group>
		<mesh material={parquet()} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2 * X, 2 * Z]} /></mesh>
		<mesh material={matUni("#f2ece2", 0.9)} position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2 * X, 2 * Z]} /></mesh>
		{([[0, -Z, 0, 2 * X], [-X, 0, Math.PI / 2, 2 * Z], [X, 0, -Math.PI / 2, 2 * Z], [0, Z, Math.PI, 2 * X]] as [number, number, number, number][]).map(([x, z, ry, w], i) => (<group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
			<mesh material={papier} position={[0, H / 2, 0]} receiveShadow><planeGeometry args={[w, H]} /></mesh>
			<mesh material={matUni("#f4ece0", 0.7)} position={[0, 0.3, 0.06]}><boxGeometry args={[w, 0.6, 0.12]} /></mesh>
		</group>))}
		{/* tapis */}
		<mesh material={matUni("#8a2a2a", 0.95)} position={[0.5, 0.02, 1.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[11, 8]} /></mesh>
		{/* fenêtre (mur du fond, au milieu) */}
		<group position={[-0.5, 5.0, -Z + 0.05]}>
			<mesh material={matFenetre("salon", 1.1, false)}><planeGeometry args={[3.8, 4.4]} /></mesh>
			{[[0, 0, 0.18, 4.4], [0, 0.5, 3.8, 0.18], [-1.95, 0, 0.3, 4.8], [1.95, 0, 0.3, 4.8], [0, 2.3, 4.2, 0.3], [0, -2.3, 4.4, 0.35]].map(([x, y, w, h], j) => <mesh key={j} material={matUni("#f4f0e8", 0.6)} position={[x, y, 0.08]}><boxGeometry args={[w, h, 0.2]} /></mesh>)}
		</group>
		<SapinNoel p={S.sapin} t={t} />
		{/* buffet, photo de mamie en lutin, bougeoir, napperon */}
		<group position={S.buffet}>
			<mesh material={bois} position={[0, 1.6, 0]} castShadow receiveShadow><boxGeometry args={[6, 3.2, 1.6]} /></mesh>
			{[-1.5, 1.5].map((x) => <mesh key={x} material={poutre()} position={[x, 1.5, 0.82]}><boxGeometry args={[2.6, 2.4, 0.06]} /></mesh>)}
			{[-1.5, 1.5].map((x) => <mesh key={`b${x}`} material={matUni("#d8a83a", 0.3, 0.7)} position={[x + (x < 0 ? 1 : -1), 1.6, 0.9]}><sphereGeometry args={[0.07, 8, 6]} /></mesh>)}
			<mesh material={matUni("#f4f0e4", 0.9)} position={[0.3, 3.22, 0]}><cylinderGeometry args={[1.1, 1.1, 0.02, 24]} /></mesh>
			<mesh material={matUni("#d8a83a", 0.3, 0.7)} position={[-2.0, 3.5, 0]}><cylinderGeometry args={[0.12, 0.25, 0.6, 10]} /></mesh>
			<mesh material={matUni("#f4f0e4", 0.7)} position={[-2.0, 4.1, 0]}><cylinderGeometry args={[0.09, 0.09, 0.7, 8]} /></mesh>
			<mesh material={matLumi("#ffc060", 2.5)} position={[-2.0, 4.55, 0]} scale={[0.6, 1, 0.6]}><coneGeometry args={[0.08, 0.22, 8]} /></mesh>
		</group>
		{photo && <PhotoPortraitMamie p={[S.photo[0], 3.25, S.photo[2] + 0.1]} />}
		<Point p={[S.buffet[0] - 2, 4.6, S.buffet[2] + 0.5]} c="#ffc070" i={6} portee={5} />
		{/* table de Noël : nappe rouge, assiettes, chandelier ; chaises (celle de papi au fond, vide) */}
		<group position={S.table}>
			<mesh material={poutre()} position={[0, 2.85, 0]} castShadow receiveShadow><boxGeometry args={[6.4, 0.25, 3.6]} /></mesh>
			<mesh material={matUni("#a8141c", 0.85)} position={[0, 3.0, 0]} receiveShadow><boxGeometry args={[6.6, 0.06, 3.8]} /></mesh>
			{[[-2.9, -1.5], [2.9, -1.5], [-2.9, 1.5], [2.9, 1.5]].map(([x, z], i) => <mesh key={i} material={poutre()} position={[x, 1.4, z]} castShadow><boxGeometry args={[0.25, 2.8, 0.25]} /></mesh>)}
			{[[0, -1.1], [0, 1.1], [-2.3, 0], [2.3, 0]].map(([x, z], i) => (<group key={`a${i}`} position={[x, 3.06, z]}>
				<mesh material={matUni("#f8f6f0", 0.3)}><cylinderGeometry args={[0.5, 0.42, 0.06, 20]} /></mesh>
				<mesh material={matUni("#d8d8de", 0.3, 0.8)} position={[0.65, 0.01, 0]}><boxGeometry args={[0.08, 0.02, 0.8]} /></mesh>
			</group>))}
			<mesh material={matUni("#d8a83a", 0.3, 0.7)} position={[0, 3.4, 0]}><cylinderGeometry args={[0.15, 0.3, 0.7, 10]} /></mesh>
			<mesh material={matLumi("#ffc060", 2.5)} position={[0, 3.95, 0]} scale={[0.6, 1, 0.6]}><coneGeometry args={[0.1, 0.26, 8]} /></mesh>
		</group>
		<Chaise p={S.chaisePapi} ry={0} />
		<Chaise p={[S.table[0], 0, S.table[2] + 2.5]} ry={180} />
		<Chaise p={[S.table[0] - 3.9, 0, S.table[2]]} ry={90} />
		<Chaise p={[S.table[0] + 3.9, 0, S.table[2]]} ry={-90} />
		{/* porte d'entrée (mur x = +X), fente lumineuse dessous, paillasson */}
		<group position={[X - 0.08, 0, S.porte[2]]} rotation={[0, -Math.PI / 2, 0]}>
			<mesh material={matJeu("lut-porte", bois2("lut-porte", "#7a3a22", 4, 256, true), 1, {rug: 0.6})} position={[0, 3.15, 0]} castShadow receiveShadow><boxGeometry args={[3, 6.0, 0.2]} /></mesh>
			{[1.6, 4.4].map((y) => <mesh key={y} material={matUni("#6a3018", 0.6)} position={[0, y, 0.12]}><boxGeometry args={[2.4, 2.0, 0.06]} /></mesh>)}
			<mesh material={matUni("#d8a83a", 0.3, 0.7)} position={[1.1, 3.1, 0.2]}><sphereGeometry args={[0.12, 10, 8]} /></mesh>
			<mesh material={matLumi("#ffe8c0", 1.6)} position={[0, 0.07, 0.02]}><boxGeometry args={[2.8, 0.1, 0.05]} /></mesh>
			{[[-1.65, 3.2, 0.3, 6.6], [1.65, 3.2, 0.3, 6.6], [0, 6.4, 3.6, 0.3]].map(([x, y, w, h], i) => <mesh key={i} material={matUni("#f4f0e8", 0.6)} position={[x, y, 0.1]}><boxGeometry args={[w, h, 0.3]} /></mesh>)}
			<mesh material={matUni("#6a4a2a", 1)} position={[0, 0.03, 1.4]}><boxGeometry args={[2.6, 0.06, 1.4]} /></mesh>
		</group>
		{/* fauteuil de papi près du sapin (rappel) et lampadaire */}
		<group position={[-7.6, 0, 3.6]} rotation={[0, rad(60), 0]}>
			<mesh material={matUni("#4a5a3a", 0.9)} position={[0, 1.3, 0]} castShadow receiveShadow><boxGeometry args={[3, 1.4, 2.6]} /></mesh>
			<mesh material={matUni("#4a5a3a", 0.9)} position={[0, 3.0, -1.1]} castShadow><boxGeometry args={[3, 2.6, 0.6]} /></mesh>
			{[-1, 1].map((k) => <mesh key={k} material={matUni("#4a5a3a", 0.9)} position={[k * 1.35, 2.3, 0]} castShadow><boxGeometry args={[0.5, 1.2, 2.6]} /></mesh>)}
		</group>
		<group position={[X - 1.4, 0, -Z + 1.4]}>
			<mesh material={matUni("#2a2a2e", 0.5, 0.5)} position={[0, 3, 0]}><cylinderGeometry args={[0.06, 0.06, 6, 8]} /></mesh>
			<mesh material={memoM("abat-salon", () => new THREE.MeshStandardMaterial({color: "#f0dcb0", roughness: 0.8, emissive: "#ffd890", emissiveIntensity: 0.6, side: THREE.DoubleSide}))} position={[0, 6.2, 0]}><cylinderGeometry args={[0.6, 0.9, 1.0, 18, 1, true]} /></mesh>
		</group>
		<Point p={[X - 1.4, 6.0, -Z + 1.4]} c="#ffd090" i={30} portee={16} />
		<Point p={[0.5, H - 1, 1.5]} c="#ffe2c0" i={55} portee={22} ombre />
	</group>);
};
const PhotoPortraitMamie: React.FC<{p: V3}> = ({p}) => {
	return <PhotoPortrait tenue={MAMIE_LUTIN} p={p} ry={-8} expr="sourire" />;
};

// ================================================================ chambre du maire (plan 3a)
const texPapierMaire = () => toile("papier-maire", 256, 256, (g) => {
	g.fillStyle = "#6a1424"; g.fillRect(0, 0, 256, 256);
	g.strokeStyle = "#c8a040"; g.lineWidth = 3; for (let x = 0; x < 256; x += 64) for (let y = 0; y < 256; y += 64) {g.beginPath(); g.moveTo(x + 32, y + 8); g.lineTo(x + 56, y + 32); g.lineTo(x + 32, y + 56); g.lineTo(x + 8, y + 32); g.closePath(); g.stroke();}
	g.fillStyle = "#e2b443"; g.font = "bold 22px Georgia, serif"; g.textAlign = "center"; for (let x = 0; x < 256; x += 64) for (let y = 0; y < 256; y += 64) g.fillText("M", x + 32, y + 40);
}, [6, 3]);
/** Chambre du maire : papier peint bordeaux à « M » dorés, parquet, lit doré (`LitMaire`, chaussures qui dépassent), son portrait
 *  au mur, table de nuit et lampe, fenêtre sur la nuit enneigée. Pièce x ±8, z ±7, H 9 ; lit tête au mur du fond (`LUTINS.chambre.lit`). */
export const ChambreMaire: React.FC<{t: number; pieds?: boolean}> = ({pieds = true}) => {
	const C = LUTINS.chambre, X = C.X, Z = C.Z, H = C.H;
	const papier = memoM("mur-maire", () => new THREE.MeshStandardMaterial({map: texPapierMaire(), roughness: 0.8}));
	return (<group>
		<mesh material={parquet()} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2 * X, 2 * Z]} /></mesh>
		<mesh material={matUni("#efe4d0", 0.9)} position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2 * X, 2 * Z]} /></mesh>
		{([[0, -Z, 0, 2 * X], [-X, 0, Math.PI / 2, 2 * Z], [X, 0, -Math.PI / 2, 2 * Z], [0, Z, Math.PI, 2 * X]] as [number, number, number, number][]).map(([x, z, ry, w], i) => (<group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
			<mesh material={papier} position={[0, H / 2, 0]} receiveShadow><planeGeometry args={[w, H]} /></mesh>
			<mesh material={matUni("#e2b443", 0.35, 0.6)} position={[0, 0.3, 0.05]}><boxGeometry args={[w, 0.6, 0.1]} /></mesh>
		</group>))}
		<LitMaire p={C.lit} pieds={pieds} couette={1.12} />
		<group position={[C.lit[0] + 4.2, 0, C.lit[2] - 2.2]}>
			<mesh material={poutre()} position={[0, 1.2, 0]} castShadow receiveShadow><boxGeometry args={[1.8, 2.4, 1.6]} /></mesh>
			<mesh material={matUni("#e2b443", 0.3, 0.7)} position={[0, 3.0, 0]}><cylinderGeometry args={[0.1, 0.3, 1.2, 10]} /></mesh>
			<mesh material={memoM("abat-maire", () => new THREE.MeshStandardMaterial({color: "#f0d8a8", roughness: 0.8, emissive: "#ffcf80", emissiveIntensity: 0.7, side: THREE.DoubleSide}))} position={[0, 3.8, 0]}><cylinderGeometry args={[0.4, 0.65, 0.7, 16, 1, true]} /></mesh>
		</group>
		<group position={[-4.5, 4.6, -Z + 0.05]}>
			<mesh material={matFenetre("chambre-maire", 1.1)}><planeGeometry args={[3.2, 4.2]} /></mesh>
			{[[0, 0, 0.18, 4.2], [0, 0.4, 3.2, 0.18], [-1.65, 0, 0.3, 4.6], [1.65, 0, 0.3, 4.6], [0, 2.2, 3.6, 0.3], [0, -2.2, 3.8, 0.35]].map(([x, y, w, h], j) => <mesh key={j} material={matUni("#e2b443", 0.4, 0.5)} position={[x, y, 0.08]}><boxGeometry args={[w, h, 0.2]} /></mesh>)}
		</group>
		<Point p={[C.lit[0] + 4.2, 4.2, C.lit[2] - 1.6]} c="#ffc878" i={26} portee={14} ombre />
		<Point p={[0, H - 1, 2]} c="#ffd8b0" i={18} portee={18} />
	</group>);
};

// ================================================================ lumières et registre
export const ECL_LUTINS = {
	place: ECL_MONT.jour,
	placeProche: ECL_MONT.jourProche,
	/** place au clair de lune (15a, traîneau du soir) : bleu nuit, réverbères chauds, visages débouchés */
	placeNuit: {amb: "nuit", ciel: [[0, "#060c28"], [0.6, "#14244e"], [1, "#2a3a6a"]], brume: ["#1a2448", 90, 520], hemi: ["#7a8ad8", "#2a3050", 0.9],
		soleil: {c: "#b8c8ff", i: 1.4, dir: [-30, 30, 40], ombre: 40}, face: {c: "#c8d0ff", i: 1.6, az: 0, el: 8}, etal: {expo: 1.2, sat: 0.1}} as P,
	/** atelier : halle chaude (suspensions), fenêtres bleues, profondeur dans une brume dorée */
	atelier: {amb: "salle", ciel: "#1a100a", brume: ["#4a2e1a", 40, 160], hemi: ["#ffe0b8", "#5a3a22", 0.8], soleil: {c: "#a8b8ff", i: 0.6, dir: [-10, 14, 4], ombre: 30},
		face: {c: "#fff0e0", i: 2.2, az: 0, el: 8}, etal: {expo: 1.15, sat: 0.22, balance: "#fff4e8"}} as P,
	/** bureau : lampe, cheminée, plafonnier ; ombres chaudes */
	bureau: {amb: "salle", ciel: "#140a06", brume: ["#2a1810", 30, 90], hemi: ["#ffd8b0", "#5a2a1a", 0.6], soleil: {c: "#9ab0ff", i: 0.5, dir: [0, 10, -12], ombre: 14},
		face: {c: "#ffe8d0", i: 1.8, az: 0, el: 8}, etal: {expo: 1.15, sat: 0.25, balance: "#fff2e4"}} as P,
	/** palier sombre devant la porte du bureau (22a-22b) : la lumière vient de l'entrebâillement */
	palier: {amb: "bougies", ciel: "#050302", brume: ["#0a0604", 16, 50], hemi: ["#ffb880", "#2a1408", 0.45], soleil: {i: 0, dir: [0, 10, 0], ombre: 10},
		face: {c: "#ffd0a0", i: 1.2, az: 0, el: 6}, etal: {expo: 1.25, sat: 0.2, vignette: 0.45}} as P,
	/** salon de Léo : lampe chaude, jour d'hiver bleuté par la fenêtre */
	salon: ECL_MONT.interieur,
	/** chambre du maire : nuit, lampe de chevet chaude */
	chambre: {amb: "salle", ciel: "#100808", brume: ["#2a1410", 30, 90], hemi: ["#ffd0b0", "#4a1a1a", 0.55], soleil: {c: "#9ab0ff", i: 0.6, dir: [-6, 10, -12], ombre: 14},
		face: {c: "#ffe0c8", i: 1.8, az: 0, el: 8}, etal: {expo: 1.15, sat: 0.22}} as P,
} satisfies Record<string, P>;
const PlaceLieu: React.FC<{t: number}> = ({t}) => <PlaceLutins t={t} />;
/** Registre (ajouté à `LIEUX` de Decors4). */
export const LIEUX_LUTINS = {
	lutPlace: {O: LUTINS.place.O, Comp: PlaceLieu, ecl: ECL_LUTINS.place},
	lutAtelier: {O: LUTINS.atelier.O, Comp: AtelierLutins as React.FC<{t: number}>, ecl: ECL_LUTINS.atelier},
	lutBureau: {O: LUTINS.bureau.O, Comp: BureauPN as React.FC<{t: number}>, ecl: ECL_LUTINS.bureau},
	lutSalon: {O: LUTINS.salon.O, Comp: SalonLeo as React.FC<{t: number}>, ecl: ECL_LUTINS.salon},
	lutChambreMaire: {O: LUTINS.chambre.O, Comp: ChambreMaire as React.FC<{t: number}>, ecl: ECL_LUTINS.chambre},
};
