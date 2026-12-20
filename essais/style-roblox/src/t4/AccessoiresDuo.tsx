// Accessoires du duo Kenzo et Ambre (nouvelle chaîne, 20/12/2026). Repères (comme AccessoiresLameRouge) :
//  - `extraBuste` = haut des hanches (torse de y 0 à 2, devant à z +0,5, largeur ±1 ; la tête repose sur y 2, centre à y 2,6, rayon 0,6) ;
//  - `extraMainD/G` = point de la paume (l'avant-bras monte vers +y, bloc du bras 1 × 1 ; poignet vers y 0,3).
// Contenu : `CheveuxDuo` (cheveux du duo avec leur propre matériau), `ChaineKenzo` (fine chaîne d'argent, petite plaque rectangulaire en pendentif : pas de croix), `CollierAmbre` (fin
// collier d'argent, perle), `BraceletPerles` (perles roses et blanches au poignet).
import React, {useMemo} from "react";
import * as THREE from "three";
import {Coif, coiffure} from "./Cheveux4";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};
/** Argent lisible sans carte d'environnement : métal modéré, un peu d'émissif (sinon il sort gris sale). */
const argent = (c = "#dfe3ea") => memoM(`duo-argent-${c}`, () => new THREE.MeshStandardMaterial({color: c, metalness: 0.45, roughness: 0.28, emissive: new THREE.Color(c), emissiveIntensity: 0.12}));

/** Chaîne fermée : arc posé sur le haut du torse derrière la tête (y 2,016), passe l'arête avant du torse, puis descend en V sur
 *  la poitrine (z 0,516) jusqu'à `bas` (y) ; `largeur` écarte les deux brins du V. */
const chaineGeo = (bas: number, largeur: number, r: number) => {
	// (v2) chaîne ouverte : ses deux bouts passent sous la tête (rayon 0,6) au lieu de faire le tour, sinon un anneau se voyait de dos
	const m = (2 + bas) / 2;
	const pts = [V(0.26, 2.06, 0.3), V(0.42, 2.022, 0.44), V(0.5, 2.014, 0.508), V(0.4 * largeur, 1.9, 0.516), V(0.2 * largeur, m - 0.04, 0.516), V(0, bas, 0.516),
		V(-0.2 * largeur, m - 0.04, 0.516), V(-0.4 * largeur, 1.9, 0.516), V(-0.5, 2.014, 0.508), V(-0.42, 2.022, 0.44), V(-0.26, 2.06, 0.3)];
	const c = new THREE.CatmullRomCurve3(pts, false, "centripetal");
	return new THREE.TubeGeometry(c, 160, r, 6, false);
};

/** Kenzo : fine chaîne d'argent, petite plaque rectangulaire (biseautée, gravure d'une ligne) en pendentif sur la chemise noire. */
export const ChaineKenzo: React.FC<{bas?: number}> = ({bas = 1.42}) => {
	const geo = useMemo(() => chaineGeo(bas, 1, 0.02), [bas]);
	const m = argent(), mF = argent("#9aa0aa");
	return (<group>
		<mesh geometry={geo} material={m} />
		<mesh material={m} position={[0, bas - 0.035, 0.522]}><torusGeometry args={[0.026, 0.008, 6, 14]} /></mesh>
		<group position={[0, bas - 0.17, 0.53]} rotation={[0.06, 0, 0]}>
			<mesh material={m}><boxGeometry args={[0.12, 0.22, 0.024]} /></mesh>
			<mesh material={mF} position={[0, 0, 0.013]}><boxGeometry args={[0.07, 0.15, 0.004]} /></mesh>
			<mesh material={m} position={[0, 0.02, 0.016]}><boxGeometry args={[0.012, 0.09, 0.004]} /></mesh>
		</group>
	</group>);
};

/** Ambre : fin collier d'argent plus court, une petite perle au milieu. */
export const CollierAmbre: React.FC<{bas?: number}> = ({bas = 1.74}) => {
	const geo = useMemo(() => chaineGeo(bas, 0.8, 0.016), [bas]);
	const m = argent("#c9d0dc"), perle = memoM("duo-perle", () => new THREE.MeshStandardMaterial({color: "#fbf6f0", roughness: 0.25, metalness: 0.1, emissive: new THREE.Color("#fbf6f0"), emissiveIntensity: 0.1}));
	return (<group>
		<mesh geometry={geo} material={m} />
		<mesh material={perle} position={[0, bas - 0.05, 0.54]}><sphereGeometry args={[0.055, 12, 10]} /></mesh>
	</group>);
};

/** Bracelet de perles roses et blanches au poignet (`extraMainG`) : rangée de perles autour du bloc du bras. */
export const BraceletPerles: React.FC<{y?: number; rose?: string; blanc?: string}> = ({y = 0.34, rose = "#f19ab8", blanc = "#fbf7f2"}) => {
	const pos = useMemo(() => {
		const p: [number, number, number][] = [], N = 30, R = 0.56, k = 0.12; // carré arrondi autour du bloc 1 × 1
		for (let i = 0; i < N; i++) {
			const a = (i / N) * Math.PI * 2, cx = Math.cos(a), sz = Math.sin(a), n = Math.pow(Math.pow(Math.abs(cx), 6) + Math.pow(Math.abs(sz), 6), 1 / 6);
			p.push([cx / n * R, y + Math.sin(a * 3) * 0.006, sz / n * R + 0 * k]);
		}
		return p;
	}, [y]);
	const mR = memoM(`duo-perle-${rose}`, () => new THREE.MeshStandardMaterial({color: rose, roughness: 0.3, emissive: new THREE.Color(rose), emissiveIntensity: 0.12}));
	const mB = memoM(`duo-perle-${blanc}`, () => new THREE.MeshStandardMaterial({color: blanc, roughness: 0.3, emissive: new THREE.Color(blanc), emissiveIntensity: 0.08}));
	return (<group>{pos.map((q, i) => <mesh key={i} material={i % 3 === 2 ? mB : mR} position={q}><sphereGeometry args={[0.065, 10, 8]} /></mesh>)}</group>);
};

/** Cheveux du duo (v2, 20/12/2026) : la géométrie d'une coupe de `Cheveux4` posée en `extraTete` (le personnage est `chauve`), avec
 *  un matériau propre au duo : lisse, sans stries (elles faisaient « pailles »), couleur rendue telle quelle (la géométrie porte la
 *  teinte ×≈2,6 en couleurs de sommets, d'où `color` 0,4) et un plancher de luminosité émissif : en lumière neutre, Kenzo se lit
 *  blanc et Ambre blond pâle chaud, jamais gris ni beige terne (`matCheveuxDoux` les tirait au gris ou au doré). */
export const CheveuxDuo: React.FC<{style: Coif; c: string; emissif?: number}> = ({style, c, emissif = 0.22}) => {
	const geo = useMemo(() => coiffure(style, c, c), [style, c]);
	const m = memoM(`duo-cheveux-${c}-${emissif}`, () => new THREE.MeshStandardMaterial({vertexColors: true, color: new THREE.Color(0.4, 0.4, 0.4), roughness: 0.62, metalness: 0,
		emissive: new THREE.Color(c), emissiveIntensity: emissif, side: THREE.DoubleSide}));
	return geo ? <mesh geometry={geo} material={m} scale={[0.99, 1, 0.99]} position={[0, 0.03, 0]} castShadow receiveShadow /> : null;
};
