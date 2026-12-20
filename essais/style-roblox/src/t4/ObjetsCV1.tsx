// Objets propres à « Le cadeau vide » partie 1 (a34, Anime Cube, 18/12/2026) : pousses et fleurs du ruban vert, fleur sur un bonnet,
// panneau de l'école des étoiles, bourse du garde, traînée de l'étoile de Pia, pelles de la voirie.
import React, {useMemo} from "react";
import * as THREE from "three";
import {alea} from "./Tex4";
import type {V3} from "./Decor4";
import {EtoilePia} from "./ObjetsCadeauVide";

const rad = THREE.MathUtils.degToRad;
const lis = (k: number) => k * k * (3 - 2 * k);
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const mat = (c: string, r = 0.7, e = 0) => new THREE.MeshStandardMaterial({color: c, roughness: r, emissive: c, emissiveIntensity: e});
const M_TIGE = mat("#2f9a48"), M_FEUILLE = mat("#3cc060"), M_CENTRE = mat("#ffd54a", 0.5, 0.25);
const M_PET = ["#ff6a8a", "#ffffff", "#ffb040", "#c070ff", "#ff5a4a"].map((c) => mat(c, 0.55, 0.12));

/** Une fleur (tige, deux feuilles, corolle de 6 pétales, cœur jaune) de hauteur `h`, pointant vers +y. */
const Fleur: React.FC<{h: number; c: number; ry: number}> = ({h, c, ry}) => (
	<group rotation={[0, ry, 0]}>
		<mesh material={M_TIGE} position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.05, 0.07, h, 6]} /></mesh>
		<mesh material={M_FEUILLE} position={[0.17, h * 0.35, 0]} rotation={[0, 0, rad(-50)]} scale={[0.32, 0.07, 0.16]}><sphereGeometry args={[1, 8, 5]} /></mesh>
		<mesh material={M_FEUILLE} position={[-0.17, h * 0.55, 0]} rotation={[0, 0, rad(50)]} scale={[0.3, 0.07, 0.15]}><sphereGeometry args={[1, 8, 5]} /></mesh>
		<group position={[0, h, 0]}>
			{Array.from({length: 6}, (_, i) => <mesh key={i} material={M_PET[c % 5]} position={[Math.cos((i / 6) * 6.283) * 0.2, 0, Math.sin((i / 6) * 6.283) * 0.2]} scale={[0.17, 0.07, 0.17]}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
			<mesh material={M_CENTRE} position={[0, 0.05, 0]} scale={[0.12, 0.1, 0.12]}><sphereGeometry args={[1, 8, 6]} /></mesh>
		</group>
	</group>
);
/** Pousses et fleurs qui percent la neige en cercle (centre `p`, rayon de 1,2 à `r`) : `age` = s depuis le flash, tout pousse en ~0,9 s avec un petit dépassement. */
export const Pousses: React.FC<{p: V3; age: number; r?: number; n?: number; h?: number}> = ({p, age, r = 2.8, n = 22, h = 1.1}) => {
	const items = useMemo(() => {const a = alea(77); return Array.from({length: n}, (_, i) => ({a: (i / n) * 6.283 + a() * 0.3, d: 1.2 + a() * (r - 1.2), h: h * (0.55 + a() * 0.7), c: i, ry: a() * 6, de: a() * 0.35}));}, [n, r, h]);
	if (age <= 0) return null;
	return <group position={p}>{items.map((q, i) => {const u = k01(age, q.de, q.de + 0.7), s = lis(u) * (1 + 0.18 * Math.sin(u * 3.14)); return s > 0.01 ? <group key={i} position={[Math.sin(q.a) * q.d, 0.04, Math.cos(q.a) * q.d]} scale={s}><Fleur h={q.h} c={q.c} ry={q.ry} /></group> : null;})}</group>;
};
/** Fleur qui pousse sur le dessus d'un bonnet (repère `extraTete`, y 0,98 = haut du bonnet) ; `age` en s. */
export const FleurBonnet: React.FC<{age: number}> = ({age}) => {
	const s = lis(k01(age, 0, 0.5)) * (1 + 0.2 * Math.sin(k01(age, 0, 0.5) * 3.14));
	return s > 0.01 ? <group position={[0.05, 1.12, 0]} scale={0.6 * s}><Fleur h={0.9} c={0} ry={0} /></group> : null;
};
/** Petite bourse de cuir (dans la paume, repère `extraMainD/G`) qui se balance et tinte. */
export const Bourse: React.FC<{t: number}> = ({t}) => (
	<group position={[0, -0.15, 0.25]} rotation={[0, 0, 0.12 * Math.sin(t * 9)]}>
		<mesh material={mat("#7a4a26", 0.8)} scale={[0.32, 0.36, 0.32]} castShadow><sphereGeometry args={[1, 12, 9]} /></mesh>
		<mesh material={mat("#d8b050", 0.4, 0.1)} position={[0, 0.34, 0]}><torusGeometry args={[0.15, 0.04, 6, 12]} /></mesh>
	</group>
);
/** Panneau « ÉCOLE DES ÉTOILES — RUBANS SEULEMENT » sur un poteau (face vers +z). */
export const PanneauEcole: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => {
	const tex = useMemo(() => {
		const c = document.createElement("canvas"); c.width = 1024; c.height = 640; const g = c.getContext("2d")!;
		g.fillStyle = "#1c2a58"; g.fillRect(0, 0, 1024, 640);
		g.strokeStyle = "#e8c85a"; g.lineWidth = 16; g.strokeRect(24, 24, 976, 592);
		g.fillStyle = "#e8c85a"; g.textAlign = "center";
		const etoile = (x: number, y: number, R: number) => {g.beginPath(); for (let i = 0; i < 10; i++) {const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R * 0.42 : R; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);} g.closePath(); g.fill();};
		etoile(512, 130, 80);
		g.font = "900 84px Outfit, sans-serif"; g.fillText("ÉCOLE DES ÉTOILES", 512, 300);
		g.fillStyle = "#ffffff"; g.font = "900 76px Outfit, sans-serif"; g.fillText("RUBANS SEULEMENT", 512, 440);
		g.strokeStyle = "#d8302a"; g.lineWidth = 22; g.beginPath(); g.moveTo(80, 500); g.lineTo(944, 590); g.stroke();
		const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
	}, []);
	return (
		<group position={p} rotation={[0, rad(ry), 0]} scale={s}>
			<mesh material={mat("#4a3a2a", 0.9)} position={[0, 3, 0]} castShadow><boxGeometry args={[0.35, 6, 0.35]} /></mesh>
			<mesh position={[0, 6.2, 0.1]} castShadow><boxGeometry args={[5.6, 3.5, 0.25]} /><meshStandardMaterial color="#1c2a58" roughness={0.8} /></mesh>
			<mesh position={[0, 6.2, 0.24]}><planeGeometry args={[5.4, 3.38]} /><meshStandardMaterial map={tex} roughness={0.6} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.25} /></mesh>
		</group>
	);
};
/** Traînée dorée de l'étoile : copies décalées dans le temps (`pos(t)` = position de l'étoile), de plus en plus petites, sans lumière. */
export const TraineeEtoile: React.FC<{pos: (t: number) => V3; t: number; n?: number; pas?: number; s?: number}> = ({pos, t, n = 7, pas = 0.045, s = 0.34}) => (
	<>{Array.from({length: n}, (_, i) => <EtoilePia key={i} p={pos(t - (i + 1) * pas)} t={t - (i + 1) * pas} force={1} s={s * (1 - (i + 1) / (n + 1))} lumiere={0} flotte={0} />)}</>
);

// ---------------------------------------------------------------- v2 (18/12/2026) : toit de la ruelle sud, colonne de fumée, pièces
import {Sprites, Spr} from "./FXDeuxiemeVie";
/** Géométrie du toit de `ToitSuie` (repère local du lieu) : faîtage à (y 14, z 58), gouttière à (y 9, z 50), pente vers −z (face à la place). */
export const TOIT = {p: [0, 0, 48] as V3, yF: 14, zF: 52, yG: 9, zG: 44, cheminees: [-3.6, -1.2, 1.2, 3.6]};
/** Maison de la ruelle sud : corps bleu nuit à fenêtres allumées, toit de neige clair incliné de 32°, quatre cheminées de briques, ampoules à la gouttière ;
 *  `traces` = traînées noires laissées sur la neige par les bonshommes qui glissent (`x`, `g` 0…1 = avancement le long de la pente). */
export const ToitSuie: React.FC<{traces?: {x: number; g: number}[]}> = ({traces = []}) => {
	const th = rad(-32), P = TOIT.p;
	return (
		<group position={P}>
			<mesh position={[0, 4.5, 0]} castShadow receiveShadow material={mat("#1c2442", 0.9)}><boxGeometry args={[14, 9, 7.4]} /></mesh>
			{[-4.4, 0, 4.4].flatMap((x) => [2.6, 6.2].map((y) => <mesh key={x + "_" + y} position={[x, y, -3.72]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1.5, 2]} /><meshStandardMaterial color="#ffd890" emissive="#ffd890" emissiveIntensity={1.4} /></mesh>))}
			<group position={[0, 11.5, 0]} rotation={[th, 0, 0]}>
				<mesh castShadow receiveShadow><boxGeometry args={[15, 0.5, 9.6]} /><meshStandardMaterial color="#f4f8ff" roughness={0.85} emissive="#9ab4e0" emissiveIntensity={0.16} /></mesh>
				{traces.map((q, i) => {const Lh = Math.max(0.01, 9.4 * q.g); return q.g > 0.02 ? <mesh key={i} position={[q.x, 0.27, 4.7 - Lh / 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.95, Lh]} /><meshStandardMaterial color="#17141c" roughness={1} /></mesh> : null;})}
			</group>
			{TOIT.cheminees.map((x) => <mesh key={x} position={[x, 14.9, 3.5]} castShadow material={mat("#8a3a2a", 0.9)}><boxGeometry args={[1.3, 2.4, 1.3]} /></mesh>)}
			{Array.from({length: 14}, (_, i) => <mesh key={i} position={[-6.5 + i, 9.15, -4.3]}><sphereGeometry args={[0.15, 8, 6]} /><meshStandardMaterial color="#ffd890" emissive={["#ffd890", "#ff8a6a", "#9ad0ff", "#a0ff9a"][i % 4]} emissiveIntensity={1.6} /></mesh>)}
		</group>
	);
};
/** Colonne de fumée de suie : bouffées noires qui descendent de `de` (haut) et s'amassent au sol en `vers` ; `k` 0…1 = épaisseur (apparition). */
export const ColonneSuie: React.FC<{de: V3; vers: V3; t: number; k?: number}> = ({de, vers, t, k = 1}) => {
	const R = useMemo(() => {const r = alea(515); return Array.from({length: 600}, () => r());}, []);
	const items: Spr[] = [];
	const N = 90;
	for (let i = 0; i < N; i++) {
		const s = ((i / N) + t * 0.32 + R[i] * 0.02) % 1, e = Math.pow(s, 1.15), sw = Math.sin(s * 9 + i) * 0.7 * (1 - 0.6 * s);
		const a = Math.min(1, s * 6) * Math.min(1, k * 1.5 - s * 0.4);
		items.push({p: [de[0] + (vers[0] - de[0]) * e + sw, de[1] + (vers[1] - de[1]) * e, de[2] + (vers[2] - de[2]) * e + Math.cos(s * 7 + i) * 0.5], w: (1.7 + 1.6 * R[i + 100]) * (0.75 + 0.7 * s), h: (1.7 + 1.6 * R[i + 100]) * (0.75 + 0.7 * s), rot: i + t * 0.6, c: [0.012, 0.012, 0.02], a: 0.96 * Math.max(0, a), q: 0, g: i * 0.31});
	}
	for (let i = 0; i < 46; i++) {
		const an = R[i + 200] * 6.283, d = Math.sqrt(R[i + 250]) * 2.0 * Math.min(1, 0.5 + k), h = R[i + 300] * 3.2 * k;
		items.push({p: [vers[0] + Math.cos(an) * d, vers[1] + 0.3 + h, vers[2] + Math.sin(an) * d], w: 1.5 + R[i + 350], h: 1.5 + R[i + 350], rot: i + t * 0.4, c: [0.012, 0.012, 0.02], a: 0.95 * Math.min(1, k * 2), q: 0, g: i * 0.57});
	}
	return <Sprites forme="fumee" melange="alpha" items={items} t={t} />;
};
/** Pièces d'or autour d'un point (bourse remise) : brillent et tournent. */
export const Pieces: React.FC<{p: V3; t: number; k?: number}> = ({p, t, k = 1}) => (
	<group position={p}>{Array.from({length: 7}, (_, i) => {const a = i * 0.9 + t * 2.4, r = 0.55 + 0.25 * (i % 3);
		return <mesh key={i} position={[Math.cos(a) * r, 0.2 + 0.5 * Math.sin(t * 3 + i * 1.7), Math.sin(a) * r * 0.6]} rotation={[a, t * 4, 0]} scale={k}><cylinderGeometry args={[0.13, 0.13, 0.03, 12]} /><meshStandardMaterial color="#ffd24a" emissive="#ffc030" emissiveIntensity={1.1} metalness={0.5} roughness={0.35} /></mesh>;})}</group>
);
