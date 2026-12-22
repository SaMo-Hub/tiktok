// Chien cubique (kit cubique t4, esprit R6 : blocs arrondis, pattes droites), fait pour « Le Roi Démon » (Anime Cube, a52,
// 21/12/2026 : « tous les chiens de la ville s'inclinent »), réutilisable partout. Aucune dépendance à un fichier de chaîne :
// three + react seulement. Unités du monde t4 (un personnage fait ~5 de haut) : le chien fait ~1,7 au garrot avec la tête, ~2,3 de long.
// Trois robes : `roux` (oreilles droites, queue en tortillon), `noir` (noir et feu, oreilles tombantes), `blanc` (blanc crème,
// oreilles tombantes beiges). Fourrure : texture peinte (traits de poils) + liseré clair, jamais d'aplat uni.
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type V3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lis = (k: number) => {const x = cl(k); return x * x * (3 - 2 * x);};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const cacheG = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.08) => {const k = `${w},${h},${d},${r}`; let g = cacheG.get(k); if (!g) {g = new RoundedBoxGeometry(w, h, d, 2, r); cacheG.set(k, g);} return g;};
const cacheM = new Map<string, THREE.Material>();
const alea = (g: number) => {let s = (g * 9301 + 49297) % 233280; return () => {s = (s * 9301 + 49297) % 233280; return s / 233280;};};

/** Texture de fourrure (gris neutre, teintée par la couleur du matériau) : traits de poils courts, mèches plus claires et plus sombres. */
const texPoil = () => {
	const k = "chien-poil"; const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, r = alea(17);
	g.fillStyle = "#c8c8c8"; g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 2600; i++) {
		const x = r() * 256, y = r() * 256, l = 4 + r() * 9, a = Math.PI / 2 + (r() - 0.5) * 0.7, v = r();
		g.strokeStyle = v < 0.5 ? `rgba(255,255,255,${0.12 + r() * 0.18})` : `rgba(40,40,40,${0.1 + r() * 0.16})`; g.lineWidth = 1 + r() * 1.4;
		g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
	}
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 1.5); t.anisotropy = 8; void k; return t;
};
let POIL: THREE.Texture | null = null;
const poil = (c: string) => {const k = "poil-" + c; let m = cacheM.get(k); if (!m) {POIL ??= texPoil(); m = new THREE.MeshStandardMaterial({color: c, map: POIL, roughness: 0.92}); cacheM.set(k, m);} return m;};
const uni = (c: string, roughness = 0.5, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => {const k = `u-${c}-${roughness}-${JSON.stringify(o)}`; let m = cacheM.get(k); if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness, ...o}); cacheM.set(k, m);} return m;};

export type RobeChien = "roux" | "noir" | "blanc";
/** @brique objets — couleurs des robes de `Chien` (`roux`, `noir`, `blanc`) : `corps`, `clair` (ventre, museau, pattes), `oreille`, `nez`, oreilles `droites`, queue `tortillon`, `collier` */
export const ROBES_CHIEN: Record<RobeChien, {corps: string; clair: string; oreille: string; nez: string; droites: boolean; tortillon: boolean; collier: string}> = {
	roux: {corps: "#d6873c", clair: "#f4e4c8", oreille: "#c27430", nez: "#1c1412", droites: true, tortillon: true, collier: "#2a62c8"},
	noir: {corps: "#2a2422", clair: "#b8743a", oreille: "#221c1a", nez: "#0e0a0a", droites: false, tortillon: false, collier: "#c8323a"},
	blanc: {corps: "#f0ebe0", clair: "#fbf8f0", oreille: "#c8a478", nez: "#2a1c18", droites: false, tortillon: false, collier: "#2a9a5a"},
};

/** @brique objets — chien cubique t4 (blocs arrondis à fourrure peinte, pattes droites, gros yeux noirs à reflet, museau, collier) ; pattes à y 0, avant +z, ~2,3 de long × `s` ; `robe` "roux" (oreilles droites, queue en tortillon) | "noir" (noir et feu, oreilles tombantes) | "blanc" ; `incline` 0…1 = s'incline : 0,5 révérence (poitrail au sol, croupe haute, tête basse), 1 aplati tout du long, tête posée entre les pattes, yeux fermés, oreilles couchées ; `t` (s) = souffle et queue, `queue` 0…1 (remue), `regard` [x, y] −1…1, `tete` [lacet, tangage]°, `assis` 0…1, `graine` */
export const Chien: React.FC<{p?: V3; ry?: number; s?: number; robe?: RobeChien; incline?: number; t?: number; queue?: number; regard?: [number, number]; tete?: [number, number]; assis?: number; graine?: number; collier?: boolean}> = ({p = [0, 0, 0], ry = 0, s = 1, robe = "roux", incline = 0, t = 0, queue = 0.5, regard = [0, 0], tete = [0, 0], assis = 0, graine = 0, collier = true}) => {
	const R = ROBES_CHIEN[robe];
	const M = useMemo(() => ({
		corps: poil(R.corps), clair: poil(R.clair), oreille: poil(R.oreille), nez: uni(R.nez, 0.25),
		oeil: uni("#0c0a0a", 0.15, {metalness: 0.1}), reflet: new THREE.MeshBasicMaterial({color: "#ffffff"}), bouche: uni("#2a1614", 0.8),
		langue: uni("#e8707a", 0.45), collier: uni(R.collier, 0.55), medaille: uni("#e0b040", 0.3, {metalness: 0.7, emissive: "#3a2a00", emissiveIntensity: 0.4}),
	}), [robe]);
	const k1 = lis(incline / 0.5), k2 = lis((incline - 0.5) / 0.5), ka = lis(assis) * (1 - k1);
	const ph = graine * 1.7, souffle = Math.sin(t * 2.4 + ph) * 0.012;
	// corps : révérence = avant qui plonge (pivot aux hanches), aplati = tout le corps au sol
	const pitch = mix(0, 0.42, k1) * (1 - k2) - ka * 0.5;
	const corpsY = mix(mix(1.15, 1.0, k1), 0.42, k2) + mix(0, 0.12, ka);
	const corpsZ = mix(0, 0.12, k1) * (1 - k2) - ka * 0.2;
	// pattes (angles en radians autour de x : + = la patte part vers l'arrière)
	const avant = mix(-mix(0, 1.05, k1), -1.45, k2) + ka * 0.5, arriere = mix(mix(0, 0.25, k1), 1.42, k2) - ka * 1.35;
	// tête : tangage (+ = baisse), hauteur
	const teteRx = THREE.MathUtils.degToRad(tete[1]) + mix(0, 0.55, k1) * (1 - k2) + k2 * 0.05 - ka * 0.25, teteRy = THREE.MathUtils.degToRad(tete[0]) * (1 - k2);
	const teteY = mix(0.55, 0.36, k1) * (1 - k2) + k2 * 0.12, teteZ = mix(0.92, 1.0, k1) * (1 - k2) + k2 * 1.05;
	const fermes = k2 > 0.6 ? 1 : 0;
	const queueA = Math.sin(t * mix(9, 3, k2) + ph) * 0.45 * queue * (1 - 0.7 * k2);
	const oreilleA = mix(0, 0.9, Math.max(k1 * 0.6, k2));
	const patte = (x: number, z: number, a: number, devant: boolean) => (
		<group position={[x, -0.28, z]} rotation={[a, 0, 0]}>
			<mesh geometry={rbox(0.27, 0.62, 0.3, 0.08)} material={M.corps} position={[0, -0.28, 0]} castShadow />
			<mesh geometry={rbox(0.3, 0.26, 0.36, 0.09)} material={robe === "roux" || robe === "noir" ? M.clair : M.corps} position={[0, -0.66, devant ? 0.04 : 0.02]} castShadow />
		</group>
	);
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			<group position={[0, corpsY, corpsZ]}>
				{/* pivot aux hanches : on bascule l'avant vers le bas */}
				<group position={[0, 0, -0.62]} rotation={[pitch, 0, 0]}><group position={[0, 0, 0.62]}>
					<mesh geometry={rbox(0.9, 0.74, 1.72, 0.2)} material={M.corps} scale={[1, 1 + souffle, 1]} castShadow receiveShadow />
					<mesh geometry={rbox(0.7, 0.3, 1.3, 0.12)} material={M.clair} position={[0, -0.26, 0.12]} castShadow />
					<mesh geometry={rbox(0.82, 0.62, 0.5, 0.18)} material={robe === "blanc" ? M.corps : M.clair} position={[0, 0.02, 0.7]} castShadow />
					{patte(0.3, 0.58, avant, true)}{patte(-0.3, 0.58, avant, true)}
					{patte(0.3, -0.6, arriere, false)}{patte(-0.3, -0.6, arriere, false)}
					{/* queue */}
					<group position={[0, 0.25, -0.86]} rotation={[R.tortillon ? -0.2 : mix(-0.6, 0.9, k2), queueA, 0]}>
						{R.tortillon
							? <mesh material={M.corps} position={[0, 0.22, -0.08]} rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[0.2, 0.1, 6, 10, Math.PI * 1.6]} /></mesh>
							: <mesh geometry={rbox(0.15, 0.15, 0.7, 0.06)} material={M.corps} position={[0, 0.2, -0.3]} rotation={[-0.6, 0, 0]} castShadow />}
					</group>
					{collier && <group position={[0, 0.2, 0.86]}>
						<mesh geometry={rbox(0.84, 0.13, 0.36, 0.05)} material={M.collier} rotation={[0.5, 0, 0]} />
						<mesh material={M.medaille} position={[0, -0.18, 0.18]}><cylinderGeometry args={[0.07, 0.07, 0.03, 10]} /></mesh>
					</group>}
					{/* tête */}
					<group position={[0, teteY, teteZ]} rotation={[teteRx, teteRy, 0]}>
						<mesh geometry={rbox(0.78, 0.7, 0.74, 0.2)} material={M.corps} castShadow receiveShadow />
						<mesh geometry={rbox(0.48, 0.34, 0.44, 0.12)} material={M.clair} position={[0, -0.14, 0.48]} castShadow />
						{robe === "noir" && [-1, 1].map((c) => <mesh key={c} geometry={rbox(0.14, 0.07, 0.04, 0.02)} material={M.clair} position={[c * 0.18, 0.2, 0.37]} />)}
						<mesh geometry={rbox(0.2, 0.13, 0.1, 0.05)} material={M.nez} position={[0, -0.02, 0.7]} />
						<mesh material={M.bouche} position={[0, -0.24, 0.705]}><boxGeometry args={[0.03, 0.1, 0.01]} /></mesh>
						{[-1, 1].map((c) => <mesh key={c} material={M.bouche} position={[c * 0.07, -0.29, 0.69]} rotation={[0, 0, c * 0.9]}><boxGeometry args={[0.13, 0.025, 0.01]} /></mesh>)}
						{/* yeux : gros points noirs à reflet (fermés = trait) */}
						{[-1, 1].map((c) => <group key={c} position={[c * 0.2 + regard[0] * 0.03, 0.09 + regard[1] * 0.02, 0.375]}>
							{fermes
								? <mesh material={M.oeil} rotation={[0, 0, c * 0.15]}><boxGeometry args={[0.16, 0.035, 0.02]} /></mesh>
								: <><mesh material={M.oeil} scale={[1, 1.12, 0.5]}><sphereGeometry args={[0.085, 12, 10]} /></mesh>
									<mesh material={M.reflet} position={[0.03, 0.035, 0.04]}><circleGeometry args={[0.026, 8]} /></mesh></>}
						</group>)}
						{/* oreilles */}
						{[-1, 1].map((c) => R.droites
							? <group key={c} position={[c * 0.26, 0.34, -0.06]} rotation={[-oreilleA, 0, -c * (0.12 + oreilleA * 0.6)]}>
								<mesh material={M.oreille} position={[0, 0.2, 0]} scale={[1, 1, 0.45]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[0.2, 0.42, 4]} /></mesh>
								<mesh material={M.clair} position={[0, 0.17, 0.05]} scale={[0.6, 0.7, 0.25]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.2, 0.42, 4]} /></mesh>
							</group>
							: <group key={c} position={[c * 0.42, 0.24, -0.02]} rotation={[-oreilleA * 0.5, 0, c * (0.18 + oreilleA * 0.4)]}>
								<mesh geometry={rbox(0.12, 0.5, 0.34, 0.05)} material={M.oreille} position={[0, -0.2, 0]} castShadow />
							</group>)}
					</group>
				</group></group>
			</group>
		</group>
	);
};
