// Petit tyrannosaure cubique-mignon (kit cubique t4), fait pour « La maison la plus haute » (ville-absurde, v19, 22/12/2026), réutilisable partout.
// Aucune dépendance à un fichier de chaîne : three + react seulement. Unités du monde t4 (un personnage fait ~5 de haut ; le dinosaure ~3,1).
// Tout est en cache (géométries et matériaux) : aucun `new …Geometry/Material` dans le corps d'un rendu.
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type V3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lis = (k: number) => {const x = cl(k); return x * x * (3 - 2 * x);};
const cacheG = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.1) => {const k = `${w},${h},${d},${r}`; let g = cacheG.get(k); if (!g) {g = new RoundedBoxGeometry(w, h, d, 2, r); cacheG.set(k, g);} return g;};
const sph = (r: number) => {const k = `s${r}`; let g = cacheG.get(k); if (!g) {g = new THREE.SphereGeometry(r, 14, 10); cacheG.set(k, g);} return g;};
const cacheM = new Map<string, THREE.Material>();
const mat = (c: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => {
	const k = c + JSON.stringify(o); let m = cacheM.get(k);
	if (!m) {m = new THREE.MeshPhysicalMaterial({color: c, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.35, ...o}); cacheM.set(k, m);}
	return m;
};
const basic = (c: string) => {const k = "b" + c; let m = cacheM.get(k); if (!m) {m = new THREE.MeshBasicMaterial({color: c}); cacheM.set(k, m);} return m;};
const cligne = (t: number, g: number) => {const per = 2.4 + (g % 3) * 0.6, u = (t + g * 0.77) % per; return u < 0.14 ? Math.sin((u / 0.14) * Math.PI) : 0;};

/** @brique objets — petit tyrannosaure cubique-mignon (vert pomme, ventre crème, gros yeux ronds, joues roses, petits bras, queue en trois blocs, plaques dorsales) ; pieds à y 0, avant +z, ~3,1 de haut × `s` (0,6 d'un personnage de taille 1 à s = 1) ; `t` (s), `course` 0…1 (0 = debout qui respire, queue qui balance ; 1 = course qui sautille, queue qui fouette, bras qui battent ; la trajectoire est au parent), `vitesse` (foulées par s, 3,2 par défaut), `bouche` 0…1 (gueule ouverte), `regard` [x, y] −1…1, `joie` 0…1 (queue plus vive, joues), `graine` */
export const Dinosaure: React.FC<{p?: V3; ry?: number; s?: number; t?: number; course?: number; vitesse?: number; bouche?: number; regard?: [number, number]; joie?: number; graine?: number; c?: string; ventre?: string}> =
({p = [0, 0, 0], ry = 0, s = 1, t = 0, course = 0, vitesse = 3.2, bouche = 0, regard = [0, 0], joie = 0.5, graine = 0, c = "#7ed242", ventre = "#f6efc4"}) => {
	const M = useMemo(() => ({
		peau: mat(c), fonce: mat(new THREE.Color(c).multiplyScalar(0.72).getStyle()), ventre: mat(ventre, {clearcoat: 0.3}),
		plaque: mat("#f2c23a", {roughness: 0.4}), blanc: mat("#fbfaf0", {roughness: 0.2, clearcoat: 1}), iris: mat("#3a2a14", {roughness: 0.2, clearcoat: 1}),
		noir: mat("#120c08", {roughness: 0.15, clearcoat: 1}), joue: mat("#f58a8a", {roughness: 0.7, clearcoat: 0}), bouche: mat("#3a1a14", {roughness: 0.8, clearcoat: 0}),
		langue: mat("#e8606a", {roughness: 0.7, clearcoat: 0}), dent: mat("#fffdf2", {roughness: 0.3}), reflet: basic("#ffffff"),
	}), [c, ventre]);
	const k = cl(course), ph = t * vitesse * Math.PI * 2 + graine;
	const hop = k * 0.42 * Math.sin(ph) ** 2, resp = (1 - k) * Math.sin(t * 2.1 + graine) * 0.025;
	const jam = (cote: 1 | -1) => {const a = Math.sin(ph + (cote > 0 ? 0 : Math.PI)) * 0.9 * k; return a;};
	const queue = (Math.sin(t * (2.4 + 3 * joie) + graine) * (0.16 + 0.22 * joie) * (1 - k) + Math.sin(ph) * 0.3 * k);
	const bras = Math.sin(ph * 1) * 0.7 * k + Math.sin(t * 3 + graine) * 0.12 * (1 - k);
	const pp = cligne(t, graine), gr = bouche * 0.4;
	const rx = regard[0] * 0.05, ry2 = regard[1] * 0.04;
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			<group position={[0, hop, 0]} rotation={[k * 0.06 * Math.sin(ph * 2), 0, 0]}>
				{/* jambes */}
				{[1, -1].map((cote) => (
					<group key={cote} position={[cote * 0.5, 1.15, 0]} rotation={[jam(cote as 1 | -1), 0, 0]}>
						<mesh geometry={rbox(0.62, 0.95, 0.66, 0.2)} material={M.peau} position={[0, -0.48, 0]} castShadow />
						<mesh geometry={rbox(0.68, 0.22, 0.95, 0.1)} material={M.fonce} position={[0, -1.05, 0.14]} castShadow />
						{[-0.2, 0, 0.2].map((x) => <mesh key={x} geometry={rbox(0.14, 0.14, 0.16, 0.05)} material={M.dent} position={[x, -1.05, 0.64]} />)}
					</group>
				))}
				{/* corps, ventre, plaques dorsales */}
				<group position={[0, 1.75 + resp, -0.05]} rotation={[0.1, 0, 0]}>
					<mesh geometry={rbox(1.5, 1.35, 1.6, 0.35)} material={M.peau} castShadow receiveShadow />
					<mesh geometry={rbox(1.1, 1.0, 0.3, 0.14)} material={M.ventre} position={[0, -0.12, 0.72]} castShadow />
					{[0.55, 0.15, -0.25, -0.62].map((z, i) => <mesh key={i} geometry={rbox(0.26, 0.36 - i * 0.04, 0.3, 0.06)} material={M.plaque} position={[0, 0.78 - i * 0.07, z]} rotation={[0.2, 0, 0]} castShadow />)}
					{/* petits bras */}
					{[1, -1].map((cote) => (
						<group key={cote} position={[cote * 0.78, -0.05, 0.58]} rotation={[-0.5 + bras * cote * 0.5 + bras * 0.5, 0, cote * -0.35]}>
							<mesh geometry={rbox(0.22, 0.6, 0.24, 0.08)} material={M.peau} position={[0, -0.26, 0]} castShadow />
							<mesh geometry={rbox(0.26, 0.14, 0.28, 0.05)} material={M.dent} position={[0, -0.6, 0.02]} />
						</group>
					))}
					{/* queue : trois blocs qui s'amenuisent, balancement qui se propage */}
					<group position={[0, -0.12, -0.72]} rotation={[0.18, queue * 0.6, 0]}>
						<mesh geometry={rbox(0.95, 0.85, 0.95, 0.28)} material={M.peau} position={[0, 0, -0.35]} castShadow />
						<group position={[0, -0.04, -0.85]} rotation={[0.05, queue * 0.8, 0]}>
							<mesh geometry={rbox(0.7, 0.62, 0.9, 0.22)} material={M.peau} position={[0, 0, -0.2]} castShadow />
							<group position={[0, 0, -0.7]} rotation={[0, queue, 0]}>
								<mesh geometry={rbox(0.46, 0.42, 0.8, 0.16)} material={M.peau} position={[0, 0, -0.18]} castShadow />
								<mesh geometry={rbox(0.24, 0.24, 0.3, 0.08)} material={M.plaque} position={[0, 0, -0.66]} castShadow />
							</group>
						</group>
					</group>
					{/* tête : grosse, carrée arrondie, qui suit le mouvement */}
					<group position={[0, 0.82, 0.78]} rotation={[-0.1 - k * 0.1 * Math.sin(ph * 2 + 1) - ry2 * 0.5, rx, 0]}>
						<mesh geometry={rbox(1.4, 1.05, 1.2, 0.34)} material={M.peau} position={[0, -0.04, 0]} castShadow />
						<mesh geometry={rbox(1.1, 0.62 - gr * 0.1, 0.85, 0.2)} material={M.peau} position={[0, -0.16, 0.8]} castShadow />
						{[1, -1].map((cote) => <mesh key={cote} geometry={rbox(0.5, 0.14, 0.4, 0.05)} material={M.fonce} position={[cote * 0.42, 0.4, 0.46]} rotation={[0.25, 0, cote * -0.18]} castShadow />)}
						{/* mâchoire du bas qui s'ouvre */}
						<group position={[0, -0.34, 0.6]} rotation={[gr * 1.1, 0, 0]}>
							<mesh geometry={rbox(1.05, 0.26, 0.9, 0.1)} material={M.ventre} position={[0, -0.04, 0.1]} castShadow />
							<mesh geometry={rbox(0.7, 0.06, 0.5, 0.02)} material={M.langue} position={[0, 0.1, 0.12]} visible={bouche > 0.05} />
						</group>
						<mesh material={M.bouche} position={[0, -0.36, 1.23]} visible={bouche < 0.05}><boxGeometry args={[0.8, 0.04, 0.02]} /></mesh>
						{[1, -1].map((cote) => <mesh key={cote} material={M.bouche} position={[cote * 0.44, -0.32, 1.23]} rotation={[0, 0, cote * 0.55]} visible={bouche < 0.05}><boxGeometry args={[0.16, 0.04, 0.02]} /></mesh>)}
						{[-0.28, 0.28].map((x) => <mesh key={x} geometry={rbox(0.1, 0.12, 0.08, 0.03)} material={M.dent} position={[x, -0.4, 1.2]} />)}
						{[1, -1].map((cote) => <mesh key={cote} material={M.noir} position={[cote * 0.14, -0.02, 1.23]}><boxGeometry args={[0.07, 0.07, 0.02]} /></mesh>)}
						{/* gros yeux ronds amicaux */}
						{[1, -1].map((cote) => (
							<group key={cote} position={[cote * 0.46, 0.14, 0.5]}>
								<mesh geometry={sph(0.23)} material={M.blanc} scale={[1, 1 - pp * 0.8, 0.8]} />
								<mesh geometry={sph(0.15)} material={M.iris} position={[rx * 3 * 0.35 + cote * 0.0, ry2 * 2, 0.13]} scale={[1, 1 - pp * 0.8, 0.5]} />
								<mesh geometry={sph(0.08)} material={M.noir} position={[rx * 3 * 0.35, ry2 * 2, 0.18]} scale={[1, 1 - pp * 0.8, 0.5]} />
								<mesh geometry={sph(0.035)} material={M.reflet} position={[0.05 + rx * 3 * 0.35, 0.06 + ry2 * 2, 0.2]} visible={pp < 0.5} />
							</group>
						))}
						{[1, -1].map((cote) => <mesh key={cote} material={M.joue} position={[cote * 0.7, -0.2, 0.42]} rotation={[0, cote * 1.2, 0]}><circleGeometry args={[0.15 + 0.03 * joie, 12]} /></mesh>)}
											</group>
				</group>
			</group>
		</group>
	);
};

/** @brique objets — porte-clés dinosaure : figurine cubique d'un petit tyrannosaure DE PROFIL (vert pomme, ventre crème, museau, queue en trois blocs, petits bras, deux pattes, plaques dorsales dorées, œil rond), pendue à un anneau par une chaînette ; origine = anneau d'attache en haut, la figurine pend le long de -y, regarde vers +x (profil lisible de face caméra sur l'axe z) ; ~1,1 de long × `s` ; `balance` en radians = inclinaison de la figurine (au parent de la faire osciller) */
export const PorteClesDino: React.FC<{s?: number; balance?: number; c?: string; chaine?: boolean}> = ({s = 1, balance = 0, c = "#7ed242", chaine = true}) => {
	const M = useMemo(() => ({peau: mat(c), fonce: mat(new THREE.Color(c).multiplyScalar(0.75).getStyle()), ventre: mat("#f6efc4", {clearcoat: 0.3}), noir: mat("#120c08", {roughness: 0.2}), blanc: mat("#fbfaf0", {roughness: 0.2}), or: mat("#e8b838", {metalness: 0.85, roughness: 0.22, clearcoat: 0.6}), plaque: mat("#f2c23a")}), [c]);
	return (
		<group scale={s}>
			<mesh material={M.or} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.2, 0.04, 8, 24]} /></mesh>
			{chaine && [0, 1, 2, 3].map((i) => <mesh key={i} material={M.or} position={[0, -0.26 - i * 0.12, 0]} rotation={[i % 2 ? 0 : Math.PI / 2, 0, 0]} scale={[1, 1.5, 1]}><torusGeometry args={[0.05, 0.016, 6, 10]} /></mesh>)}
			<group position={[0, -0.98, 0]} rotation={[0, 0, balance]} scale={1.3}>
				<mesh geometry={rbox(0.12, 0.1, 0.1, 0.035)} material={M.or} position={[0, 0.27, 0]} />
				{/* corps, ventre */}
				<mesh geometry={rbox(0.56, 0.42, 0.34, 0.1)} material={M.peau} position={[-0.02, 0, 0]} castShadow />
				<mesh geometry={rbox(0.4, 0.2, 0.355, 0.06)} material={M.ventre} position={[0.06, -0.09, 0]} />
				{/* tête : crâne, museau avancé, mâchoire, un œil de chaque côté */}
				<mesh geometry={rbox(0.36, 0.34, 0.34, 0.1)} material={M.peau} position={[0.36, 0.17, 0]} castShadow />
				<mesh geometry={rbox(0.3, 0.2, 0.28, 0.07)} material={M.peau} position={[0.6, 0.13, 0]} castShadow />
				<mesh geometry={rbox(0.26, 0.07, 0.24, 0.03)} material={M.ventre} position={[0.6, 0.015, 0]} />
				{[1, -1].map((k) => <group key={k} position={[0.4, 0.26, k * 0.175]}><mesh geometry={sph(0.075)} material={M.blanc} scale={[1, 1, 0.5]} /><mesh geometry={sph(0.04)} material={M.noir} position={[0.015, 0, k * 0.03]} scale={[1, 1, 0.5]} /></group>)}
				{/* queue en trois blocs qui s'effilent */}
				<mesh geometry={rbox(0.3, 0.26, 0.26, 0.08)} material={M.peau} position={[-0.38, -0.02, 0]} />
				<mesh geometry={rbox(0.26, 0.18, 0.2, 0.06)} material={M.peau} position={[-0.6, 0.0, 0]} />
				<mesh geometry={rbox(0.22, 0.11, 0.13, 0.04)} material={M.peau} position={[-0.78, 0.04, 0]} />
				{/* petits bras (un de chaque côté, devant) et pattes */}
				{[1, -1].map((k) => <mesh key={k} geometry={rbox(0.16, 0.07, 0.07, 0.025)} material={M.fonce} position={[0.26, -0.03, k * 0.2]} />)}
				{[1, -1].map((k) => <mesh key={k} geometry={rbox(0.2, 0.26, 0.15, 0.06)} material={M.fonce} position={[-0.02, -0.32, k * 0.11]} />)}
				{/* plaques dorsales dorées */}
				{[0.1, -0.14, -0.36].map((x, i) => <mesh key={i} geometry={rbox(0.1, 0.09 - i * 0.015, 0.06, 0.02)} material={M.plaque} position={[x, 0.225 - i * 0.005, 0]} />)}
			</group>
		</group>
	);
};
