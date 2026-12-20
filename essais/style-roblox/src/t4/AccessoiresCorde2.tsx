// Accessoires de visage de « La corde de lettres » partie 2 (v12, 20/12/2026), posés dans le repère de la tête (`extraTete` : centre de la
// tête, rayon 0,6, visage vers +z ; yeux y ≈ -0,06, nez ≈ -0,2, moustache y -0,262, bouche y ≈ -0,36) :
//  - `Langue` : petit bout de langue rose au coin de la bouche (papi qui écrit, concentré) ; `cote` 1 = côté gauche du spectateur ;
//  - `GouttesMoustache` : moustache trempée de larmes (`t` en s) : gouttes qui perlent le long des deux moitiés, une grosse au bout de chaque pointe qui
//    grossit puis tombe, en boucle ; `k` 0…1 = intensité ;
//  - `LarmesJoues` : filets et gouttes qui coulent sur les joues (copie de celle de PontP1, qui n'est pas exportée) ;
//  - `Epi` : mèche rebelle qui se dresse au sommet du crâne (le maire à 18 ans).
import React, {useMemo} from "react";
import * as THREE from "three";

const rad = THREE.MathUtils.degToRad;
const surface = (x: number, y: number, ecart = 0.012) => Math.sqrt(Math.max(0.01, 0.36 - x * x)) + ecart;

export const Langue: React.FC<{cote?: 1 | -1; y?: number; x?: number; sortie?: number}> = ({cote = 1, y = -0.402, x = 0.075, sortie = 0.6}) => {
	const m = useMemo(() => ({langue: new THREE.MeshStandardMaterial({color: "#d85a72", roughness: 0.45}), pli: new THREE.MeshStandardMaterial({color: "#b03a54", roughness: 0.5})}), []);
	const X = x * cote, z = surface(X, y) - 0.002;
	return (<group position={[X, y, z]} rotation={[rad(22), rad(-12 * cote), rad(-8 * cote)]} scale={sortie}>
		<mesh material={m.langue} position={[0.045 * cote, -0.012, 0.03]} scale={[0.115, 0.05, 0.075]}><sphereGeometry args={[1, 12, 8]} /></mesh>
		<mesh material={m.pli} position={[0.045 * cote, -0.012, 0.075]} scale={[0.07, 0.006, 0.02]}><sphereGeometry args={[1, 8, 6]} /></mesh>
	</group>);
};

/** Larmes bleutées translucides au bout de la moustache : 2 gouttes par pointe (une qui grossit puis tombe, une qui pend) + un léger reflet humide ; `k` 0…1 */
export const GouttesMoustache: React.FC<{t?: number; k?: number; ecart?: number}> = ({t = 0, k = 1, ecart = 0.34}) => {
	const m = useMemo(() => ({eau: new THREE.MeshStandardMaterial({color: "#9fd2f8", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.62}), reflet: new THREE.MeshBasicMaterial({color: "#e8f6ff", transparent: true, opacity: 0.28, toneMapped: false})}), []);
	if (k <= 0) return null;
	return (<group>{[-1, 1].map((sd) => {
		const phase = sd > 0 ? 0 : 0.43, u = (t * 0.7 + phase) % 1, xT = sd * (ecart + 0.03), yT = -0.2, zT = surface(xT, yT, 0.03), g = Math.min(1, u * 1.8), chute = u > 0.55 ? (u - 0.55) ** 2 * 1.8 : 0;
		return <group key={sd}>
			<mesh material={m.reflet} position={[sd * 0.17, -0.268, surface(sd * 0.17, -0.268, 0.012)]} scale={[0.11, 0.012, 0.01]}><sphereGeometry args={[1, 8, 6]} /></mesh>
			<mesh material={m.eau} position={[sd * (ecart - 0.1), -0.27, surface(sd * (ecart - 0.1), -0.27, 0.025)]} scale={[0.016 * k, 0.026 * k, 0.014 * k]}><sphereGeometry args={[1, 8, 6]} /></mesh>
			<mesh material={m.eau} position={[xT, yT - 0.04 - 0.05 * g - chute, zT]} scale={[0.022 * k * (0.5 + 0.7 * g), 0.034 * k * (0.5 + 0.7 * g) * (u > 0.55 ? 1.4 : 1), 0.02 * k]}><sphereGeometry args={[1, 8, 6]} /></mesh>
		</group>;
	})}</group>);
};

/** Larmes bleu clair translucides : une coulée sous chaque œil, descendant sur la joue, et une goutte qui roule ; `k` 0…1 */
export const LarmesJoues: React.FC<{t?: number; k?: number; ecart?: number}> = ({t = 0, k = 1, ecart = 0.27}) => {
	const m = useMemo(() => ({goutte: new THREE.MeshStandardMaterial({color: "#8ec8f4", roughness: 0.05, transparent: true, opacity: 0.6}), filet: new THREE.MeshStandardMaterial({color: "#a8d8f8", roughness: 0.1, transparent: true, opacity: 0.42})}), []);
	if (k <= 0) return null;
	return <group>{[-1, 1].map((sd) => {
		const x = sd * ecart, z = surface(x, 0);
		return <group key={sd}>
			<mesh material={m.filet} position={[x, -0.27, z]} scale={[0.032, 0.15 * k, 0.012]}><sphereGeometry args={[1, 8, 6]} /></mesh>
			{[0, 1].map((i) => {const u = (t * 0.8 + i * 0.5 + (sd > 0 ? 0.25 : 0)) % 1; return <mesh key={i} material={m.goutte} position={[x + sd * 0.01, -0.2 - 0.3 * u, z + 0.012]} scale={[0.03 * k, 0.05 * k, 0.018]}><sphereGeometry args={[1, 8, 6]} /></mesh>;})}
		</group>;
	})}</group>;
};

export const Epi: React.FC<{c: string; x?: number}> = ({c, x = 0.1}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({color: c, roughness: 0.85}), [c]);
	return (<group position={[x, 0.56, 0.12]} rotation={[rad(-18), 0, rad(-14)]}>
		<mesh material={m} position={[0, 0.1, 0]}><coneGeometry args={[0.1, 0.3, 6]} /></mesh>
		<mesh material={m} position={[0.05, 0.08, -0.02]} rotation={[0, 0, rad(-30)]}><coneGeometry args={[0.07, 0.24, 5]} /></mesh>
	</group>);
};
