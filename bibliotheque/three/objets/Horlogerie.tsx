// Horlogerie générique (kit cubique t4) : roue dentée, balancier, cloche de clocher. Faits pour le mécanisme de la tour de
// « La minute grise » (ville-absurde, 19/12/2026), réutilisables pour toute horloge, moulin ou machine.
// Aucune dépendance à un fichier de chaîne : three + react seulement. Unités du monde t4 (un personnage fait ~5 de haut).
import React, {useMemo} from "react";
import * as THREE from "three";

const std = (color: string, roughness = 0.5, metalness = 0.6) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const cacheG = new Map<string, THREE.BufferGeometry>();
const memo = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};

/** Profil d'une roue dentée : `dents` dents trapézoïdales, jante, moyeu percé, `rayons` bras (0 = disque plein). */
const geoRoue = (r: number, dents: number, ep: number, rayons: number) => memo(`roue${r},${dents},${ep},${rayons}`, () => {
	const h = Math.min(0.18 * r, 0.32), s = new THREE.Shape();
	for (let i = 0; i < dents; i++) {
		const a0 = (i / dents) * Math.PI * 2, da = (Math.PI * 2) / dents;
		const pts: [number, number][] = [[a0, r - h], [a0 + da * 0.18, r], [a0 + da * 0.5, r], [a0 + da * 0.68, r - h]];
		pts.forEach(([a, rr], j) => (i === 0 && j === 0 ? s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)));
	}
	s.closePath();
	const moyeu = Math.max(0.08, r * 0.09);
	if (rayons > 0) {
		// évidements entre les bras : secteurs entre la jante (r − h − jante) et le moyeu (2,2 × moyeu)
		const ri = r - h - Math.max(0.1, r * 0.12), ro = moyeu * 2.4, larg = Math.max(0.06, r * 0.07);
		for (let k = 0; k < rayons; k++) {
			const a = (k / rayons) * Math.PI * 2, b = ((k + 1) / rayons) * Math.PI * 2, ea = larg / ro, eb = larg / ri;
			const p = new THREE.Path(); p.moveTo(Math.cos(a + ea) * ro, Math.sin(a + ea) * ro);
			p.absarc(0, 0, ri, a + eb, b - eb, false); p.lineTo(Math.cos(b - ea) * ro, Math.sin(b - ea) * ro); p.absarc(0, 0, ro, b - ea, a + ea, true);
			s.holes.push(p);
		}
	}
	const trou = new THREE.Path(); trou.absarc(0, 0, moyeu, 0, Math.PI * 2, true); s.holes.push(trou);
	const g = new THREE.ExtrudeGeometry(s, {depth: ep, bevelEnabled: true, bevelSize: Math.min(0.03, ep * 0.2), bevelThickness: Math.min(0.03, ep * 0.2), bevelSegments: 1, curveSegments: 10});
	g.translate(0, 0, -ep / 2); return g;
});

/** @brique objets — roue dentée (laiton ou fer) : `r` rayon, `dents`, `ep` épaisseur, `rayons` bras (0 = pleine), `angle` en radians autour de son axe (+z), `c` couleur ; moyeu et axe inclus */
export const Engrenage: React.FC<{r?: number; dents?: number; ep?: number; rayons?: number; angle?: number; c?: string; axe?: number}> = ({r = 1, dents = 24, ep = 0.16, rayons = 4, angle = 0, c = "#d8a43a", axe = 0.6}) => {
	const m = useMemo(() => std(c, 0.38, 0.75), [c]), fer = useMemo(() => std("#3a3a40", 0.45, 0.7), []);
	const moyeu = Math.max(0.08, r * 0.09);
	return <group>
		<mesh geometry={geoRoue(r, dents, ep, rayons)} material={m} rotation={[0, 0, angle]} castShadow receiveShadow />
		<mesh material={m} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[moyeu * 1.9, moyeu * 1.9, ep * 1.6, 16]} /></mesh>
		{axe > 0 && <mesh material={fer} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[moyeu * 0.95, moyeu * 0.95, axe, 10]} /></mesh>}
	</group>;
};

/** @brique objets — balancier d'horloge : tige de fer pendue à son point d'attache (origine), lentille dorée en bas ; `long`, `r` (lentille), `angle` en radians (oscillation dans le plan x-y), `c` */
export const Balancier: React.FC<{long?: number; r?: number; angle?: number; c?: string}> = ({long = 4, r = 0.55, angle = 0, c = "#e0b04a"}) => {
	const m = useMemo(() => std(c, 0.3, 0.8), [c]), fer = useMemo(() => std("#2e2e34", 0.45, 0.7), []);
	return <group rotation={[0, 0, angle]}>
		<mesh material={fer} position={[0, -long / 2, 0]} castShadow><boxGeometry args={[0.08, long, 0.05]} /></mesh>
		<mesh material={m} position={[0, -long, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.28, 1]} castShadow><cylinderGeometry args={[r, r, 1, 28]} /></mesh>
		<mesh material={fer} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.2, 10]} /></mesh>
	</group>;
};

/** @brique objets — cloche de bronze (profil tourné, lèvre évasée, battant) suspendue à son joug (origine = haut) ; `h` hauteur, `balance` en radians autour de x, `c` */
export const Cloche: React.FC<{h?: number; balance?: number; c?: string}> = ({h = 3, balance = 0, c = "#b8873a"}) => {
	const m = useMemo(() => std(c, 0.35, 0.85), [c]), bois = useMemo(() => std("#5a3a22", 0.85, 0), []), fer = useMemo(() => std("#2a2a30", 0.5, 0.6), []);
	const geo = useMemo(() => {
		const pr: [number, number][] = [[0, 0], [0.22, 0.01], [0.3, -0.06], [0.33, -0.25], [0.36, -0.5], [0.42, -0.72], [0.52, -0.88], [0.56, -0.95], [0.5, -0.97], [0.45, -0.93], [0.34, -0.78], [0.28, -0.5], [0.25, -0.2], [0.18, -0.05], [0, -0.04]];
		return new THREE.LatheGeometry(pr.map(([x, y]) => new THREE.Vector2(x * h, y * h)), 32);
	}, [h]);
	return <group rotation={[balance, 0, 0]}>
		<mesh material={bois} position={[0, 0.18 * h, 0]} castShadow><boxGeometry args={[1.5 * h, 0.22 * h, 0.3 * h]} /></mesh>
		<mesh geometry={geo} material={m} castShadow receiveShadow />
		<group rotation={[-balance * 0.6, 0, 0]}>
			<mesh material={fer} position={[0, -0.45 * h, 0]}><cylinderGeometry args={[0.03 * h, 0.03 * h, 0.8 * h, 8]} /></mesh>
			<mesh material={fer} position={[0, -0.86 * h, 0]}><sphereGeometry args={[0.08 * h, 12, 10]} /></mesh>
		</group>
	</group>;
};
