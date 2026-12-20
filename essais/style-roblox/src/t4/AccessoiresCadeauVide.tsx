// Accessoires des personnages de « Le cadeau vide » (Anime Cube, 18/12/2026 ; bible : episodes/serie-cadeau-vide.md).
// Repères : `extraTete` = centre de la tête (visage vers +z, rayon 0,6, yeux vers y +0,17, haut du crâne à +0,6) ; `extraBuste` =
// haut des hanches (torse de y 0 à 2, devant à z +0,5) ; `extraBassin` = pieds à y 0, haut des hanches à y 2 ; `extraMainD/G` =
// point de la paume (repère du bras : −y le long des doigts, +z devant quand le bras pend ; la main occupe y −0,18…+0,27, le
// poignet est vers +0,35).
//  - Sam : `Moufle` (moufles dépareillées) ; Pia : `Macarons` ; la mère : `Pelle` ; ados de cérémonie : `Rosette`.
//  - L'Homme de suie (Anselme) : `HautDeFormeCheminee` (haut-de-forme en cheminée de briques qui fume), `YeuxBraise`, `DoigtsLongs`,
//    `RubanPoignet` (le ruban blanc usé, lisible en gros plan), `PansFumee` (bas du manteau qui part en fumée), `ManteauOuvert`
//    (manteau ouvert : des centaines de petites lumières vertes, bleues et or, qui s'éteignent une à une).
//  - `BonhommeSuie` : bonhomme de neige noir (trois boules de suie), yeux de braise, bras en branches calcinées.
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mat4} from "./Perso4";
import {alea, nuance, toile} from "./Tex4";
import {Sprites, Spr} from "./FXDeuxiemeVie";
import type {V3} from "./Decor4";

const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};

// ================================================================ laine (moufles, rosette)
const matTricot = (c: string) => memoM(`tricot-${c}`, () => {
	const t = toile(`tricot-cv-${c}`, 128, 128, (g) => {
		const r = alea(c.charCodeAt(1) * 7 + 3); g.fillStyle = c; g.fillRect(0, 0, 128, 128);
		for (let x = 0; x < 128; x += 16) for (let y = 0; y < 128; y += 8) for (const dx of [0, 8]) {g.fillStyle = nuance(c, 0.84 + r() * 0.14); g.beginPath(); g.ellipse(x + dx + 4, y + 4, 3.6, 4.6, dx ? 0.5 : -0.5, 0, 7); g.fill();}
		g.fillStyle = nuance(c, 1.25); g.fillRect(0, 96, 128, 10); // rayure tricotée
	}, [2, 2]);
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.95});
});
const MOUFLE = new RoundedBoxGeometry(1.0, 0.46, 1.0, 2, 0.15), POUCE = new RoundedBoxGeometry(0.2, 0.26, 0.24, 2, 0.08);
/** Moufle de laine qui enveloppe la main (repère `extraMainD/G`) ; `cote` 1 = main gauche du personnage, −1 = droite (pouce côté corps). */
export const Moufle: React.FC<{c: string; cote: 1 | -1; revers?: string}> = ({c, cote, revers}) => (
	<group>
		<mesh geometry={MOUFLE} material={matTricot(c)} position={[0, 0.0, 0]} castShadow receiveShadow />
		<mesh geometry={POUCE} material={matTricot(c)} position={[-cote * 0.3, 0.06, 0.42]} rotation={[rad(-20), 0, rad(cote * 12)]} castShadow />
		<mesh material={matTricot(revers ?? nuance(c, 0.8))} position={[0, 0.27, 0]} castShadow><boxGeometry args={[1.04, 0.1, 1.04]} /></mesh>
	</group>
);

// ================================================================ Pia : deux macarons (chignons enroulés au-dessus des oreilles, sous le bonnet)
const geoMacaron = (() => {
	// boule tressée : spirale de tore enroulée sur une sphère aplatie
	const parts: THREE.BufferGeometry[] = [];
	const s = new THREE.SphereGeometry(1, 20, 14); s.scale(1, 1, 0.8); parts.push(s);
	for (let i = 0; i < 3; i++) {const t = new THREE.TorusGeometry(0.62 + i * 0.16, 0.2, 8, 24); t.translate(0, 0, 0.55 - i * 0.16); parts.push(t);}
	const out = parts.map((g) => {const n = g.index ? g.toNonIndexed() : g; for (const a of Object.keys(n.attributes)) if (a !== "position" && a !== "normal") n.deleteAttribute(a); return n;});
	const pos: number[] = [], nor: number[] = [];
	for (const g of out) {pos.push(...(g.getAttribute("position").array as Float32Array)); nor.push(...(g.getAttribute("normal").array as Float32Array));}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); return g;
})();
/** Deux macarons noirs, sur les côtés de la tête au-dessus des oreilles (dépassent sous le revers du bonnet) ; élastique de couleur. */
export const Macarons: React.FC<{c?: string; lien?: string}> = ({c = "#1c1820", lien = "#c8302a"}) => (
	<group>
		{[-1, 1].map((s) => (
			<group key={s} position={[s * 0.7, 0.62, -0.12]} rotation={[0, s * rad(80), 0]} scale={0.15}>
				<mesh geometry={geoMacaron} material={memoM(`macaron-${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.42, metalness: 0.05}))} castShadow />
				<mesh material={mat4(lien, 0.6)} position={[0, 0, -0.9]}><torusGeometry args={[0.55, 0.14, 6, 18]} /></mesh>
			</group>
		))}
	</group>
);

// ================================================================ la pelle de la mère
/** Pelle à neige tenue dans la main (repère `extraMainD/G`) : manche à poignée en D qui passe dans le poing, large pelle orange
 *  au ras du sol quand le bras pend (lame vers l'avant). */
export const Pelle: React.FC<{long?: number}> = ({long = 2.45}) => (
	<group>
		<mesh material={mat4("#a87848", 0.8)} position={[0, 0.35 - long / 2, 0.05]} castShadow><cylinderGeometry args={[0.08, 0.08, long + 0.7, 8]} /></mesh>
		<mesh material={mat4("#2a2a2e", 0.6)} position={[0, 0.78, 0.05]} castShadow><torusGeometry args={[0.2, 0.05, 6, 14, Math.PI]} /></mesh>
		<group position={[0, -long + 0.05, 0.32]} rotation={[rad(-18), 0, 0]}>
			<mesh material={mat4("#e0641c", 0.55)} castShadow receiveShadow><boxGeometry args={[1.5, 1.0, 0.07]} /></mesh>
			<mesh material={mat4("#c8ccd0", 0.35, 0.6)} position={[0, -0.52, 0]} castShadow><boxGeometry args={[1.52, 0.08, 0.1]} /></mesh>
			<mesh material={mat4("#b8501a", 0.6)} position={[0, 0.0, 0.05]}><boxGeometry args={[0.12, 0.9, 0.06]} /></mesh>
			<mesh material={mat4("#e8eef4", 0.9)} position={[0.1, -0.3, 0.06]} scale={[0.5, 0.18, 0.1]}><sphereGeometry args={[1, 10, 6]} /></mesh>
		</group>
	</group>
);

/** Moustache blanche tombante du vieil homme (repère `extraTete`, au-dessus de la bouche : y −0,26 ; deux mèches effilées posées sur la face). */
export const MoustacheVieux: React.FC<{c?: string}> = ({c = "#e8e8ec"}) => (
	<group position={[0, -0.27, 0.6]} scale={0.8}>
		{[-1, 1].map((s) => <group key={s} position={[s * 0.1, 0, -0.012]} rotation={[0, s * rad(14), s * rad(-28)]}>
			<mesh material={mat4(c, 0.8)} position={[s * 0.1, -0.02, 0]} scale={[0.17, 0.055, 0.05]}><sphereGeometry args={[1, 10, 6]} /></mesh>
			<mesh material={mat4(c, 0.8)} position={[s * 0.24, -0.06, -0.01]} rotation={[0, 0, s * rad(-30)]} scale={[0.09, 0.035, 0.035]}><sphereGeometry args={[1, 8, 5]} /></mesh>
		</group>)}
	</group>
);
/** Rosette de ruban (ados de cérémonie, poitrine gauche ; repère `extraBuste`). */
export const Rosette: React.FC<{c: string}> = ({c}) => (
	<group position={[-0.55, 1.45, 0.53]}>
		{Array.from({length: 8}, (_, i) => <mesh key={i} material={mat4(c, 0.45)} rotation={[0, 0, (i / 8) * Math.PI * 2]} position={[Math.cos((i / 8) * Math.PI * 2) * 0.1, Math.sin((i / 8) * Math.PI * 2) * 0.1, 0]}><boxGeometry args={[0.22, 0.1, 0.03]} /></mesh>)}
		<mesh material={mat4("#f2d270", 0.35, 0.5)} position={[0, 0, 0.03]}><cylinderGeometry args={[0.07, 0.07, 0.04, 12]} /></mesh>
		{[-1, 1].map((s) => <mesh key={s} material={mat4(c, 0.45)} position={[s * 0.06, -0.22, 0]} rotation={[0, 0, s * rad(12)]}><boxGeometry args={[0.09, 0.3, 0.02]} /></mesh>)}
	</group>
);

// ================================================================ l'Homme de suie
const texBriques = () => toile("briques-chapeau-cv", 256, 384, (g) => {
	const r = alea(17); g.fillStyle = "#3a2a24"; g.fillRect(0, 0, 256, 384);
	const H = 24, W = 56;
	for (let y = 0, k = 0; y < 384; y += H, k++) for (let x = -(k % 2) * W / 2; x < 256; x += W) {
		const suie = cl(1 - y / 260) * 0.75; // le haut est noirci par la fumée
		const base = ["#8a3a2a", "#7a3226", "#9a4630", "#6e2c22"][Math.floor(r() * 4)];
		g.fillStyle = nuance(base, 1 - suie * 0.8 + (r() - 0.5) * 0.12); g.fillRect(x + 2, y + 2, W - 4, H - 4);
		g.fillStyle = `rgba(255,220,190,${0.08 * (1 - suie)})`; g.fillRect(x + 2, y + 2, W - 4, 3);
	}
});
/** Haut-de-forme en forme de cheminée de briques (repère `extraTete`) : bord noir, fût de briques un peu de guingois, chaperon de
 *  pierre, fumée noire qui sort en continu (`t`), braises à l'intérieur. `fumee` 0…1. */
export const HautDeFormeCheminee: React.FC<{t: number; fumee?: number; graine?: number}> = ({t, fumee = 1, graine = 1}) => {
	const mB = useMemo(() => new THREE.MeshStandardMaterial({map: texBriques(), roughness: 0.95}), []);
	const R = useMemo(() => {const r = alea(graine * 31 + 5); return Array.from({length: 80}, () => r());}, [graine]);
	const H = 1.35, Y0 = 0.6;
	const puffs: Spr[] = [], braises: Spr[] = [];
	for (let i = 0; i < 12 * fumee; i++) {
		const L = 2.4 + R[i] * 0.8, a = (t + R[i + 20] * L) % L, k = a / L, sz = 0.5 + 1.5 * Math.sqrt(k);
		puffs.push({p: [(R[i + 40] - 0.5) * 0.3 + k * 1.1 + Math.sin(t * 1.3 + i) * 0.12, H + 0.1 + a * 1.2, (R[i + 60] - 0.5) * 0.3 - k * 0.4], w: sz, h: sz, rot: i + t * 0.3,
			c: [0.13 + 0.07 * k, 0.12 + 0.07 * k, 0.135 + 0.075 * k], a: (1 - k) * cl(k * 6) * 0.9, q: 0.06 * (1 - k), g: i * 0.37});
	}
	for (let j = 0; j < 5 * fumee; j++) {
		const L = 1.1 + R[j + 70] * 0.4, a = (t * 1.2 + R[j + 5] * L) % L, k = a / L;
		braises.push({p: [(R[j + 9] - 0.5) * 0.4 + k * 0.3, H + 0.1 + a * 0.9, (R[j + 13] - 0.5) * 0.4], w: 0.09, h: 0.05, dir: [0.2, 1, 0], c: R[j] < 0.5 ? "#ffb040" : "#ff6a1a", a: 1 - k});
	}
	return (
		<group position={[0, Y0 - 0.06, -0.02]} rotation={[rad(-6), rad(8), rad(4)]}>
			{/* bord du chapeau (feutre noir) et ruban de suie */}
			<mesh material={mat4("#141114", 0.85)} position={[0, 0.03, 0]} castShadow><cylinderGeometry args={[0.98, 0.98, 0.07, 28]} /></mesh>
			<mesh material={mat4("#0c0a0c", 0.9)} position={[0, 0.14, 0]} castShadow><boxGeometry args={[1.0, 0.2, 1.0]} /></mesh>
			{/* fût de briques et chaperon */}
			<mesh material={mB} position={[0, 0.2 + H / 2, 0]} castShadow receiveShadow><boxGeometry args={[0.94, H, 0.94]} /></mesh>
			<mesh material={mat4("#4a4440", 0.9)} position={[0, 0.2 + H + 0.06, 0]} castShadow><boxGeometry args={[1.14, 0.14, 1.14]} /></mesh>
			<mesh material={mat4("#050404", 1)} position={[0, 0.2 + H + 0.135, 0]}><boxGeometry args={[0.74, 0.02, 0.74]} /></mesh>
			<mesh position={[0, 0.2 + H + 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.6, 0.6]} /><meshBasicMaterial color={[1.6, 0.5, 0.12]} toneMapped={false} /></mesh>
			<group position={[0, 0.2, 0]}>
				<Sprites forme="fumee" melange="alpha" items={puffs} t={t} />
				<Sprites forme="braise" items={braises} t={t} emissif={1.6} />
			</group>
		</group>
	);
};
/** Amande de braise (forme d'œil inquiétante : coin externe relevé). */
const geoAmande = (() => {
	const s = new THREE.Shape(); s.moveTo(-1, -0.05); s.quadraticCurveTo(-0.2, 0.75, 1, 0.42); s.quadraticCurveTo(0.2, -0.62, -1, -0.05);
	return new THREE.ShapeGeometry(s, 12);
})();
/** Deux braises orange pour yeux sur un visage noir (repère `extraTete`) : amande orange, cœur jaune, halo ; `k` = intensité, `t` = vacillement. */
export const YeuxBraise: React.FC<{t: number; k?: number; y?: number}> = ({t, k = 1, y = 0.1}) => {
	const f = k * (0.9 + 0.1 * Math.sin(t * 13) + 0.06 * Math.sin(t * 31 + 1));
	return (
		<group>
			{[-1, 1].map((s) => {
				const x = s * 0.23, z = Math.sqrt(0.6 * 0.6 - x * x) + 0.012;
				return (<group key={s} position={[x, y, z]} rotation={[0, Math.asin(x / 0.6), 0]} scale={[s * 0.15, 0.13, 1]}>
					<mesh geometry={geoAmande}><meshBasicMaterial color={[2.2 * f, 0.55 * f, 0.08 * f]} toneMapped={false} /></mesh>
					<mesh geometry={geoAmande} position={[0.05, 0.1, 0.004]} scale={[0.55, 0.45, 1]}><meshBasicMaterial color={[3.2 * f, 2.2 * f, 0.7 * f]} toneMapped={false} /></mesh>
				</group>);
			})}
		</group>
	);
};
/** Longs doigts noirs (repère `extraMainD/G`) : quatre doigts effilés de 1,1 qui prolongent la main, un peu crochus, et le pouce. */
export const DoigtsLongs: React.FC<{cote: 1 | -1; crochu?: number; c?: string}> = ({cote, crochu = 25, c = "#141216"}) => (
	<group>
		{[-0.33, -0.11, 0.11, 0.33].map((x, i) => {
			const L = [0.85, 1.0, 1.05, 0.9][i];
			return (<group key={i} position={[x, -0.12, 0.05]} rotation={[0, 0, rad(x * 18)]}>
				<mesh material={mat4(c, 0.55)} position={[0, -L * 0.28, 0]} castShadow><boxGeometry args={[0.17, L * 0.56, 0.19]} /></mesh>
				<group position={[0, -L * 0.56, 0]} rotation={[rad(crochu), 0, 0]}>
					<mesh material={mat4(c, 0.55)} position={[0, -L * 0.22, 0]} castShadow><boxGeometry args={[0.15, L * 0.44, 0.17]} /></mesh>
					<mesh material={mat4(c, 0.55)} position={[0, -L * 0.46, 0]} rotation={[rad(20), 0, 0]} castShadow><coneGeometry args={[0.08, 0.22, 4]} /></mesh>
				</group>
			</group>);
		})}
		<mesh material={mat4(c, 0.55)} position={[-cote * 0.52, -0.05, 0.3]} rotation={[rad(-30), 0, rad(cote * 30)]} castShadow><boxGeometry args={[0.16, 0.6, 0.18]} /></mesh>
	</group>
);
const texRuban = (c: string) => toile(`ruban-use-${c}`, 256, 64, (g) => {
	const r = alea(5); g.fillStyle = c; g.fillRect(0, 0, 256, 64);
	for (let i = 0; i < 40; i++) {g.fillStyle = `rgba(60,55,50,${0.08 + r() * 0.16})`; g.beginPath(); g.ellipse(r() * 256, r() * 64, 6 + r() * 26, 3 + r() * 8, 0, 0, 7); g.fill();}
	g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(0, 6, 256, 3); g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 56, 256, 3);
	for (let x = 0; x < 256; x += 3 + r() * 5) {g.fillStyle = "rgba(40,36,32,0.5)"; g.fillRect(x, 0, 1, 2 + r() * 4); g.fillRect(x + 1, 64 - 2 - r() * 4, 1, 6);} // bords effilochés
}, [2, 1]);
/** Le ruban blanc usé, grisâtre, noué au poignet (repère `extraMainD/G`, au-dessus de la main) : bande qui fait le tour de la manche,
 *  nœud côté extérieur, deux pans effilochés qui pendent et bougent (`t`). `c` = blanc grisâtre (Anselme), blanc pur pour Sam. */
export const RubanPoignet: React.FC<{cote: 1 | -1; t?: number; c?: string; y?: number}> = ({cote, t = 0, c = "#cbc5b8", y = 0.4}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texRuban(c), roughness: 0.85, side: THREE.DoubleSide}), [c]);
	const E = 0.565, H = 0.21, e = 0.035;
	return (
		<group position={[0, y, 0]}>
			{[[0, E, 1.13, e], [0, -E, 1.13, e], [E, 0, e, 1.13], [-E, 0, e, 1.13]].map(([x, z, w, d], i) => <mesh key={i} material={m} position={[x, 0, z]} castShadow><boxGeometry args={[w, H, d]} /></mesh>)}
			{/* nœud côté extérieur + deux pans */}
			<group position={[cote * (E - 0.05), 0, E + 0.04]} rotation={[0, cote * Math.PI / 4, 0]}>
				<mesh material={m} castShadow><boxGeometry args={[0.16, 0.16, 0.1]} /></mesh>
				{[-1, 1].map((s) => <mesh key={s} material={m} position={[s * 0.15, 0.03, 0]} rotation={[0, 0, s * rad(25)]} castShadow><boxGeometry args={[0.2, 0.13, 0.06]} /></mesh>)}
				{[-1, 1].map((s) => <mesh key={`p${s}`} material={m} position={[s * 0.08, -0.27, 0.02]} rotation={[rad(8 + 6 * Math.sin(t * 2.3 + s)), 0, s * rad(12 + 4 * Math.sin(t * 1.7 + s * 2))]} castShadow><boxGeometry args={[0.11, 0.48, 0.02]} /></mesh>)}
			</group>
		</group>
	);
};
/** Masque d'alpha du bas du manteau : opaque en haut, langues irrégulières qui s'effilochent en fumée vers le bas. */
const texPans = () => toile("pans-fumee-cv", 512, 512, (g) => {
	const r = alea(41); g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
	const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "#fff"); d.addColorStop(0.74, "#fff"); d.addColorStop(1, "#000");
	g.fillStyle = d; g.fillRect(0, 0, 512, 512);
	g.globalCompositeOperation = "destination-out";
	for (let x = 0; x < 512; x += 10 + r() * 20) {const w = 5 + r() * 14, h = 50 + r() * 150; g.fillStyle = "#000"; g.beginPath(); g.moveTo(x - w, 512); g.quadraticCurveTo(x + (r() - 0.5) * 30, 512 - h * 0.6, x + (r() - 0.5) * 20, 512 - h); g.quadraticCurveTo(x + w * 0.4, 512 - h * 0.5, x + w, 512); g.fill();}
	g.globalCompositeOperation = "source-over";
}, [3, 1]);
const geoPans = (() => {
	const g = new THREE.CylinderGeometry(1, 1, 2.1, 32, 10, true), p = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {const y = p.getY(i), k = (1.05 - y) / 2.1; p.setX(i, p.getX(i) * (1.16 + 0.42 * k)); p.setZ(i, p.getZ(i) * (0.66 + 0.36 * k));}
	g.computeVertexNormals(); g.translate(0, 1.07, 0); return g;
})();
/** Bas du long manteau qui part en fumée (repère `extraBassin`) : jupe noire évasée, découpée en langues qui ondulent, et fumée de suie
 *  qui s'en échappe au ras du sol (`t`, `fumee` 0…1). */
export const PansFumee: React.FC<{t: number; fumee?: number; c?: string; graine?: number}> = ({t, fumee = 1, c = "#141216", graine = 2}) => {
	const m = useMemo(() => {const a = texPans(); return new THREE.MeshStandardMaterial({color: c, roughness: 0.95, alphaMap: a, alphaTest: 0.45, side: THREE.DoubleSide});}, [c]);
	const am = m.alphaMap!; am.offset.set((t * 0.03) % 1, 0); am.wrapS = THREE.RepeatWrapping;
	const R = useMemo(() => {const r = alea(graine * 17 + 1); return Array.from({length: 120}, () => r());}, [graine]);
	const puffs: Spr[] = [];
	for (let i = 0; i < 26 * fumee; i++) {
		const L = 2.6 + R[i] * 1.2, a = (t + R[i + 30] * L) % L, k = a / L, th = R[i + 60] * Math.PI * 2, rr = 1.3 + k * 1.2;
		const sz = 0.5 + 1.0 * Math.sqrt(k);
		puffs.push({p: [Math.cos(th) * rr * 1.1, 0.25 + a * 0.55 + R[i + 90] * 0.4, Math.sin(th) * rr * 0.8], w: sz, h: sz, rot: i + t * 0.2, c: [0.06 + 0.04 * k, 0.055 + 0.04 * k, 0.065 + 0.045 * k], a: (1 - k) * cl(k * 5) * 0.9, q: 0, g: i * 0.41});
	}
	return (<group>
		<mesh geometry={geoPans} material={m} castShadow receiveShadow />
		<Sprites forme="fumee" melange="alpha" items={puffs} t={t} />
	</group>);
};
const COUL_POUVOIRS: [number, number, number][] = [[0.25, 1.6, 0.55], [0.35, 0.8, 1.8], [1.8, 1.25, 0.3]];
/** Manteau ouvert (repère `extraBuste`) : deux pans qui s'écartent (`ouvert` 0…1) et, dedans, des centaines de petites lumières
 *  vertes, bleues et or ; `eteintes` 0…1 = part déjà éteinte (elles vacillent puis s'éteignent une à une). */
export const ManteauOuvert: React.FC<{t: number; ouvert: number; eteintes?: number; n?: number; c?: string; lumiere?: number}> = ({t, ouvert, eteintes = 0, n = 320, c = "#16141a", lumiere = 6}) => {
	const R = useMemo(() => {const r = alea(77); return Array.from({length: n * 5}, () => r());}, [n]);
	if (ouvert <= 0.001) return null;
	const cores: Spr[] = [], lueurs: Spr[] = [];
	let allumees = 0;
	for (let i = 0; i < n; i++) {
		const seuil = R[i * 5], marge = seuil - eteintes;
		if (marge < 0) continue;
		const vac = marge < 0.05 ? 0.35 + 0.65 * Math.abs(Math.sin(t * 23 + i)) : 0.85 + 0.15 * Math.sin(t * 3 + i);
		const col = COUL_POUVOIRS[Math.floor(R[i * 5 + 1] * 3) % 3], x = (R[i * 5 + 2] - 0.5) * 1.8, y = 0.15 + R[i * 5 + 3] * 1.75;
		const s = 0.05 + R[i * 5 + 4] * 0.06;
		cores.push({p: [x, y, 0.56], w: s, h: s, c: col, a: vac * cl(ouvert * 2)});
		if (i % 3 === 0) lueurs.push({p: [x, y, 0.58], w: s * 6, h: s * 6, c: col, a: 0.35 * vac * cl(ouvert * 2)});
		allumees++;
	}
	const ang = ouvert * 105;
	return (
		<group>
			<mesh position={[0, 1.02, 0.515]}><planeGeometry args={[1.98, 1.96]} /><meshStandardMaterial color="#07060a" roughness={1} /></mesh>
			{[-1, 1].map((s) => (
				<group key={s} position={[s * 1.0, 1.02, 0.53]} rotation={[0, s * rad(ang), 0]}>
					<mesh material={mat4(c, 0.9)} position={[-s * 0.5, 0, 0.03]} castShadow><boxGeometry args={[1.0, 1.98, 0.06]} /></mesh>
					<mesh material={mat4("#2a1e2e", 0.9)} position={[-s * 0.5, 0, -0.005]}><planeGeometry args={[0.98, 1.94]} /></mesh>
				</group>
			))}
			<Sprites forme="braise" items={cores} t={t} emissif={2.2} />
			<Sprites forme="doux" melange="additif" items={lueurs} t={t} emissif={1.3} />
			{lumiere > 0 && allumees > 0 && <pointLight position={[0, 1.1, 1.6]} color="#9ae0c0" intensity={lumiere * (allumees / n) * cl(ouvert * 2)} distance={7} decay={2} />}
		</group>
	);
};

// ================================================================ bonhomme de suie
const geoBoule = (seed: number) => {
	const g = new THREE.IcosahedronGeometry(1, 3), p = g.getAttribute("position") as THREE.BufferAttribute, r = alea(seed);
	const bosses = Array.from({length: 9}, () => [new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), 0.05 + r() * 0.08] as [THREE.Vector3, number]);
	for (let i = 0; i < p.count; i++) {
		const v = new THREE.Vector3().fromBufferAttribute(p, i), n = v.clone().normalize();
		let k = 1 + (r() - 0.5) * 0.03; for (const [b, h] of bosses) k += h * Math.max(0, n.dot(b) - 0.7) * 3;
		v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z);
	}
	g.computeVertexNormals(); return g;
};
const texSuie = () => toile("suie-boule-cv", 256, 256, (g) => {
	const r = alea(9); g.fillStyle = "#1a1719"; g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 900; i++) {g.fillStyle = r() < 0.7 ? `rgba(0,0,0,${0.3 * r()})` : `rgba(90,80,80,${0.25 * r()})`; g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 5, 0, 7); g.fill();}
});
/** Bonhomme de neige noir (trois boules de suie), yeux de braise, sourire de charbons rougeoyants, bras en branches calcinées au
 *  bout rouge ; il perd de la suie (`t`). `p` pieds, `ry` lacet, `s` échelle (1 ≈ 4,3 de haut), `graine`, `bras` 0…1 = bras levés,
 *  `penche` (°) = buste penché en avant. */
export const BonhommeSuie: React.FC<{p: V3; ry?: number; s?: number; t: number; graine?: number; bras?: number; penche?: number; yeux?: number}> = ({p, ry = 0, s = 1, t, graine = 1, bras = 0, penche = 0, yeux = 1}) => {
	const geos = useMemo(() => [geoBoule(graine * 3 + 1), geoBoule(graine * 3 + 2), geoBoule(graine * 3 + 3)], [graine]);
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texSuie(), color: "#ffffff", roughness: 1, metalness: 0}), []);
	const R = useMemo(() => {const r = alea(graine * 13 + 7); return Array.from({length: 40}, () => r());}, [graine]);
	const bal = Math.sin(t * 2.2 + graine) * 3;
	const f = yeux * (0.9 + 0.1 * Math.sin(t * 11 + graine));
	const chute: Spr[] = [];
	for (let i = 0; i < 10; i++) {const L = 1.6 + R[i] * 0.8, a = (t + R[i + 10] * L) % L, k = a / L; chute.push({p: [(R[i + 20] - 0.5) * 1.6, 2.6 - a * 1.6, (R[i + 30] - 0.5) * 1.2], w: 0.12, h: 0.12, rot: i + t, c: [0.06, 0.055, 0.06], a: 1 - k, g: i});}
	const branche = (cote: 1 | -1) => (
		<group position={[cote * 0.6, 3.05, 0]} rotation={[0, 0, cote * rad(-70 + bras * 95 + Math.sin(t * 3 + cote) * 4)]}>
			<mesh material={mat4("#2a1c14", 0.95)} position={[0, 0.75, 0]} castShadow><cylinderGeometry args={[0.05, 0.08, 1.5, 5]} /></mesh>
			<group position={[0, 1.2, 0]} rotation={[0, 0, cote * rad(35)]}><mesh material={mat4("#2a1c14", 0.95)} position={[0, 0.25, 0]}><cylinderGeometry args={[0.03, 0.045, 0.5, 4]} /></mesh></group>
			<group position={[0, 0.9, 0]} rotation={[0, 0, -cote * rad(40)]}><mesh material={mat4("#2a1c14", 0.95)} position={[0, 0.22, 0]}><cylinderGeometry args={[0.025, 0.04, 0.45, 4]} /></mesh></group>
			<mesh position={[0, 1.52, 0]}><sphereGeometry args={[0.06, 6, 4]} /><meshBasicMaterial color={[1.6, 0.4, 0.08]} toneMapped={false} /></mesh>
		</group>
	);
	return (
		<group position={p} rotation={[0, ry, 0]} scale={s}>
			<mesh geometry={geos[0]} material={m} position={[0, 0.92, 0]} scale={[1.05, 0.92, 1.05]} castShadow receiveShadow />
			<group position={[0, 1.7, 0]} rotation={[rad(penche), 0, rad(bal)]}><group position={[0, -1.7, 0]}>
				<mesh geometry={geos[1]} material={m} position={[0, 2.45, 0]} scale={0.74} castShadow receiveShadow />
				{branche(1)}{branche(-1)}
				<group position={[0, 3.55, 0]} rotation={[0, 0, rad(-bal * 0.6)]}>
					<mesh geometry={geos[2]} material={m} scale={0.54} castShadow receiveShadow />
					{[-1, 1].map((sx) => <group key={sx} position={[sx * 0.19, 0.1, 0.48]} rotation={[0, sx * rad(20), 0]} scale={[sx * 0.11, 0.09, 1]}>
						<mesh geometry={geoAmande}><meshBasicMaterial color={[2.2 * f, 0.55 * f, 0.08 * f]} toneMapped={false} /></mesh>
						<mesh geometry={geoAmande} position={[0.05, 0.1, 0.004]} scale={[0.55, 0.45, 1]}><meshBasicMaterial color={[3.2 * f, 2.2 * f, 0.7 * f]} toneMapped={false} /></mesh>
					</group>)}
					{[-0.22, -0.11, 0, 0.11, 0.22].map((x, i) => <mesh key={i} position={[x, -0.2 + Math.abs(x) * 0.5, 0.5 - Math.abs(x) * 0.2]}><boxGeometry args={[0.06, 0.06, 0.04]} /><meshBasicMaterial color={[1.1 * f, 0.28 * f, 0.05 * f]} toneMapped={false} /></mesh>)}
				</group>
			</group></group>
			<Sprites forme="fumee" melange="alpha" items={chute} t={t} />
		</group>
	);
};
