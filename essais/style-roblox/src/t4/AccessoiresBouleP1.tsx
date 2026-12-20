// Accessoires de « La boule à neige » partie 1 (v06, ville-absurde, 18/12/2026) : livre « L'ÉTÉ », visseuse et croissants vissés, statue
// dorée du maire et ceinture, médailles, pièce de la maison (soupe au plafond, cheminée aux chaussettes vides, armoire aux douze
// écharpes), cadeau, écharpe, fumée qui s'écrase contre le verre, grande lettre (signatures, patte, pages), agrafeuse, stylo, lettre
// roulée dans la bouche de Léo, lettre qui tombe dehors. Échelle de la ville : Léo = 5,2 unités. Visage vers +z.
import React, {useMemo} from "react";
import * as THREE from "three";
import {mat4} from "./Perso4";
import {alea, toile} from "./Tex4";
import type {V3} from "./Decor4";
import {hautVerre} from "./LieuBoule";

const rad = THREE.MathUtils.degToRad;
const cache = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cache.get(k) as T | undefined; if (!m) {m = f(); cache.set(k, m);} return m;};
const matTex = (cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void, rug = 0.85, double = false) =>
	memoM(`bp1-${cle}`, () => new THREE.MeshStandardMaterial({map: toile(`bp1-${cle}`, w, h, dessin), roughness: rug, side: double ? THREE.DoubleSide : THREE.FrontSide}));
const BOIS = "#7a4a28", BOIS_F = "#4a2c18";
const Bx: React.FC<{p?: V3; s: V3; m: THREE.Material; r?: V3; ombre?: boolean}> = ({p = [0, 0, 0], s, m, r = [0, 0, 0], ombre = true}) => (
	<mesh position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]} material={m} castShadow={ombre} receiveShadow><boxGeometry args={s} /></mesh>);

// ---------------------------------------------------------------- livre « L'ÉTÉ »
const texCouvertureEte = (g: CanvasRenderingContext2D) => {
	g.fillStyle = "#f6b838"; g.fillRect(0, 0, 256, 352);
	g.fillStyle = "#ffe36a"; g.beginPath(); g.arc(128, 150, 74, 0, 7); g.fill();
	g.strokeStyle = "#ffe36a"; g.lineWidth = 12; g.lineCap = "round";
	for (let i = 0; i < 12; i++) {const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 92, 150 + Math.sin(a) * 92); g.lineTo(128 + Math.cos(a) * 118, 150 + Math.sin(a) * 118); g.stroke();}
	g.fillStyle = "#e8541c"; g.beginPath(); g.arc(104, 138, 7, 0, 7); g.arc(152, 138, 7, 0, 7); g.fill();
	g.strokeStyle = "#e8541c"; g.lineWidth = 7; g.beginPath(); g.arc(128, 160, 30, 0.2, Math.PI - 0.2); g.stroke();
	g.fillStyle = "#b8280e"; g.font = "900 54px Outfit, sans-serif"; g.textAlign = "center"; g.fillText("L'ÉTÉ", 128, 318);
};
/** Livre d'enfant : fermé (cover vers +z, soleil) ou ouvert (`ouvert` 0…1 : dos bleu vers +z, pages vers -z). ~1,5 × 2,1. */
export const LivreEte: React.FC<{p?: V3; r?: V3; ouvert?: number; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], ouvert = 0, s = 1}) => {
	const cov = matTex("couv-ete", 256, 352, texCouvertureEte, 0.6), dos = mat4("#2f5a9a", 0.6), page = mat4("#f4ecd8", 0.9);
	const a = 78 * ouvert;
	return (<group position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]} scale={s}>
		{ouvert < 0.05 ? (<>
			<mesh material={[dos, dos, dos, dos, cov, dos]} castShadow><boxGeometry args={[1.5, 2.1, 0.22]} /></mesh>
			<Bx p={[0.05, 0, 0]} s={[1.38, 1.96, 0.2]} m={page} />
		</>) : [-1, 1].map((k) => (<group key={k} rotation={[0, rad(k * a), 0]}>
			<Bx p={[k * 0.76, 0, -0.02]} s={[1.5, 2.1, 0.06]} m={dos} />
			<Bx p={[k * 0.74, 0, -0.07]} s={[1.38, 1.96, 0.05]} m={page} />
		</group>))}
	</group>);
};

// ---------------------------------------------------------------- visseuse et croissants vissés
export const Visseuse: React.FC<{p?: V3; r?: V3; tourne?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], tourne = 0}) => (
	<group position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]}>
		<Bx p={[0, 0.05, 0]} s={[0.46, 0.34, 1.0]} m={mat4("#f0b020", 0.5)} />
		<Bx p={[0, -0.34, -0.22]} s={[0.4, 0.8, 0.3]} m={mat4("#1c1c20", 0.6)} r={[8, 0, 0]} />
		<Bx p={[0, 0.05, 0.62]} s={[0.22, 0.22, 0.3]} m={mat4("#a8acb4", 0.3, 0.85)} />
		<group position={[0, 0.05, 0.92]} rotation={[0, 0, rad(tourne * 360)]}>
			<mesh material={mat4("#d8dce4", 0.25, 0.9)} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.6, 6]} /></mesh>
			<Bx p={[0, 0, 0.3]} s={[0.16, 0.04, 0.04]} m={mat4("#8a8e96", 0.3, 0.9)} />
		</group>
	</group>);
/** Étal : plateau de bois (≈ 9 × 2,6 × 3) avec des croissants alignés, chacun cloué d'une grosse vis à tête fendue. */
export const EtalCroissants: React.FC<{p?: V3; ry?: number; vis?: number; n?: number}> = ({p = [0, 0, 0], ry = 0, vis = 1, n = 5}) => {
	const crois = useMemo(() => {const g = new THREE.TorusGeometry(0.5, 0.24, 8, 14, Math.PI * 1.25); g.rotateZ(-Math.PI * 0.125 - Math.PI / 2); g.rotateX(-Math.PI / 2); return g;}, []);
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<Bx p={[0, 1.2, 0]} s={[9, 2.4, 3]} m={mat4(BOIS_F, 0.7)} />
		<Bx p={[0, 2.5, 0]} s={[9.4, 0.22, 3.4]} m={mat4(BOIS, 0.6)} />
		<Bx p={[0, 3.55, -1.2]} s={[9.4, 0.14, 0.9]} m={mat4("#b8403a", 0.7)} r={[0, 0, 0]} />
		{Array.from({length: n}, (_, i) => {
			const x = -3.2 + i * 1.6;
			return (<group key={i} position={[x, 2.62, 0.2]}>
				<mesh geometry={crois} material={mat4("#d99a3c", 0.55)} position={[0, 0.24, 0]} castShadow />
				<mesh geometry={crois} material={mat4("#f0b858", 0.5)} position={[0, 0.3, 0]} scale={[0.92, 0.8, 0.92]} />
				{vis > 0 && <group position={[0, 0.5 + 0.3 * (1 - vis), 0]} rotation={[0, i * 1.3, 0]}>
					<mesh material={mat4("#c8ccd4", 0.3, 0.9)}><cylinderGeometry args={[0.17, 0.17, 0.1, 10]} /></mesh>
					<Bx p={[0, 0.06, 0]} s={[0.3, 0.03, 0.05]} m={mat4("#5a5e66", 0.4, 0.8)} />
				</group>}
			</group>);
		})}
	</group>);
};

// ---------------------------------------------------------------- statue du maire et ceinture
export const StatueDoree: React.FC<{p?: V3; ry?: number}> = ({p = [0, 0, 0], ry = 0}) => {
	const or = mat4("#f0c040", 0.22, 0.9), pierre = mat4("#9a968c", 0.85);
	return (<group position={p} rotation={[0, rad(ry), 0]}>
		<Bx p={[0, 0.7, 0]} s={[5.4, 1.4, 4.6]} m={pierre} />
		<Bx p={[0, 1.5, 0]} s={[4.6, 0.2, 3.8]} m={mat4("#b8b4a8", 0.8)} />
		<group position={[0, 1.6, 0]}>
			{[-1, 1].map((k) => <Bx key={k} p={[k * 0.55, 1.35, 0]} s={[0.9, 2.7, 0.9]} m={or} />)}
			<Bx p={[0, 3.85, 0]} s={[2.4, 2.4, 1.3]} m={or} />
			{[-1, 1].map((k) => <Bx key={k} p={[k * 1.6, 3.9, 0]} s={[0.8, 2.2, 0.8]} m={or} r={[0, 0, k * 14]} />)}
			<mesh position={[0, 5.5, 0]} material={or} castShadow><sphereGeometry args={[0.95, 18, 14]} /></mesh>
			<mesh position={[0, 6.2, 0]} material={or}><sphereGeometry args={[0.78, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
			<mesh position={[0, 6.0, 0]} material={or}><cylinderGeometry args={[1.1, 1.1, 0.1, 18]} /></mesh>
			<Bx p={[0, 5.32, 0.88]} s={[1.3, 0.14, 0.2]} m={or} />
		</group>
	</group>);
};
/** Ceinture de sécurité sur un personnage debout (repère du personnage : face vers +z, pieds en y 0) : sangle en diagonale + boucle ;
 *  `pend` > 0 = la sangle n'est pas attachée et traîne par terre (longueur 0…1). */
export const Ceinture: React.FC<{p: V3; lacet: number; pend?: number; s?: number}> = ({p, lacet, pend = 0, s = 1}) => {
	const sangle = mat4("#16161a", 0.7);
	return (<group position={p} rotation={[0, rad(lacet), 0]} scale={s}>
		{pend <= 0 ? (<>
			<Bx p={[0, 3.55, 0.62]} s={[0.26, 2.9, 0.07]} m={sangle} r={[0, 0, 42]} ombre={false} />
			<Bx p={[0.62, 2.4, 0.62]} s={[0.7, 0.2, 0.07]} m={sangle} ombre={false} />
			<Bx p={[0.7, 2.4, 0.67]} s={[0.26, 0.3, 0.06]} m={mat4("#d8dce4", 0.3, 0.9)} ombre={false} />
		</>) : (<>
			<Bx p={[-0.62, 3.9, -0.1]} s={[0.26, 0.3, 0.07]} m={sangle} ombre={false} />
			<Bx p={[-0.9, 2.4, 0.5]} s={[0.26, 3.7, 0.06]} m={sangle} r={[0, 0, -6]} ombre={false} />
			<Bx p={[-1.0, 0.06, 1.5]} s={[0.28, 0.05, 2.6 * pend + 0.4]} m={sangle} ombre={false} />
			<Bx p={[-1.0, 0.1, 1.2 + 2.6 * pend]} s={[0.3, 0.12, 0.34]} m={mat4("#d8dce4", 0.3, 0.9)} ombre={false} />
		</>)}
	</group>);
};
/** Quatre médailles (disque d'or + ruban rouge) sur la poitrine, qui tintent (t en s). */
export const Medailles: React.FC<{p: V3; lacet: number; t: number; tinte?: number}> = ({p, lacet, t, tinte = 0}) => (
	<group position={p} rotation={[0, rad(lacet), 0]}>
		{[-0.75, -0.25, 0.25, 0.75].map((x, i) => (<group key={i} position={[x * 0.8, 3.65 - (i % 2) * 0.35, 0.68]} rotation={[0, 0, Math.sin(t * 22 + i * 2) * 0.35 * tinte]}>
			<Bx p={[0, 0.3, -0.02]} s={[0.2, 0.55, 0.04]} m={mat4("#c8202a", 0.6)} ombre={false} />
			<mesh material={mat4("#ffd24a", 0.2, 0.95)} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}><cylinderGeometry args={[0.2, 0.2, 0.06, 14]} /></mesh>
		</group>))}
	</group>);

// ---------------------------------------------------------------- pièce de la maison (repère local : sol en y 0, mur du fond en z -10)
const texCarreaux = (g: CanvasRenderingContext2D) => {g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#b8a888"; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) {g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke();}};
const texPapier = (g: CanvasRenderingContext2D) => {
	g.fillStyle = "#d8c8a0"; g.fillRect(0, 0, 256, 256);
	g.strokeStyle = "#c0a878"; g.lineWidth = 2; for (let x = 16; x < 256; x += 64) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();}
	g.fillStyle = "#c4a070"; for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) {g.beginPath(); g.arc(x + 32, y + 32, 7, 0, 7); g.fill();}
};
const BRIQUE = (cle: string, tuile: number) => matTex(`brique-${cle}`, 256, 256, (g) => {
	g.fillStyle = "#4a3a34"; g.fillRect(0, 0, 256, 256);
	const r = alea(11);
	for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) {g.fillStyle = ["#a84a30", "#b85a38", "#984028", "#c06a40"][Math.floor(r() * 4)]; g.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28);}
}, 0.9);
const FRAISE = "#4a8a4a";
/** Rayures d'écharpe : vert et rouge (identiques pour les douze). */
const matEcharpe = () => matTex("echarpe", 64, 128, (g) => {for (let i = 0; i < 8; i++) {g.fillStyle = i % 2 ? "#c8302a" : "#2f7a3e"; g.fillRect(0, i * 16, 64, 16);} g.fillStyle = "#f4efe4"; g.fillRect(0, 60, 64, 4);}, 0.95);
/** Une écharpe qui pend (≈ 0,6 × `l`) ou posée (`r`). */
export const Echarpe: React.FC<{p?: V3; r?: V3; l?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], l = 3}) => (
	<group position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]}>
		<mesh material={matEcharpe()} position={[0, -l / 2, 0]} castShadow><boxGeometry args={[0.62, l, 0.14]} /></mesh>
		{[-0.24, -0.08, 0.08, 0.24].map((x, i) => <Bx key={i} p={[x, -l - 0.12, 0]} s={[0.06, 0.28, 0.04]} m={mat4("#f4efe4", 0.9)} ombre={false} />)}
	</group>);
export const Cadeau: React.FC<{p?: V3; s?: number; ouvert?: number}> = ({p = [0, 0, 0], s = 1, ouvert = 0}) => (
	<group position={p} scale={s}>
		<Bx p={[0, 0.6, 0]} s={[1.5, 1.2, 1.5]} m={mat4("#2a6ab8", 0.6)} />
		<group position={[0, 1.2 + ouvert * 0.2, 0]} rotation={[0, 0, rad(ouvert * 50)]}><Bx p={[0, 0.12, 0]} s={[1.62, 0.26, 1.62]} m={mat4("#2a6ab8", 0.6)} /></group>
		<Bx p={[0, 0.6, 0]} s={[0.26, 1.24, 1.54]} m={mat4("#f0d040", 0.5)} /><Bx p={[0, 0.6, 0]} s={[1.54, 1.24, 0.26]} m={mat4("#f0d040", 0.5)} />
		<Bx p={[-0.22, 1.5, 0]} s={[0.4, 0.2, 0.2]} m={mat4("#f0d040", 0.5)} r={[0, 0, 30]} /><Bx p={[0.22, 1.5, 0]} s={[0.4, 0.2, 0.2]} m={mat4("#f0d040", 0.5)} r={[0, 0, -30]} />
	</group>);
/** Chaussette de Noël (rouge, haut blanc) qui pend vide, un peu flasque. */
const Chaussette: React.FC<{p: V3; a?: number}> = ({p, a = 0}) => (
	<group position={p} rotation={[0, 0, rad(a)]}>
		<Bx p={[0, -0.7, 0]} s={[0.8, 1.4, 0.3]} m={mat4("#c8202a", 0.85)} />
		<Bx p={[0.22, -1.5, 0]} s={[0.8, 0.5, 0.3]} m={mat4("#c8202a", 0.85)} r={[0, 0, 12]} />
		<Bx p={[0, 0.05, 0]} s={[0.92, 0.34, 0.34]} m={mat4("#f4efe4", 0.95)} />
	</group>);
export type PropsPiece = {t: number; soupe?: number; armoire?: number};
/** Pièce de la maison : mur du fond avec cheminée de brique (x −8, chaussettes vides) et armoire (x 8, `armoire` 0…1 = portes ouvertes,
 *  douze écharpes identiques), table au centre avec la soupe collée au plafond (`soupe`), fenêtre de nuit. Sol y 0, plafond y 11, mur z −10. */
export const PieceMaison: React.FC<PropsPiece> = ({t, soupe = 1, armoire = 0}) => {
	const mur = matTex("mur-piece", 256, 256, texPapier, 0.95, false);
	const sol = memoM("sol-piece", () => {const m = new THREE.MeshStandardMaterial({map: toile("bp1-sol", 256, 256, texCarreaux, undefined), roughness: 0.8}); (m.map as THREE.Texture).wrapS = (m.map as THREE.Texture).wrapT = THREE.RepeatWrapping; (m.map as THREE.Texture).repeat.set(8, 6); return m;});
	const bois = mat4(BOIS, 0.55), bq = BRIQUE("c", 1);
	return (<group>
		<mesh position={[0, -0.2, 3]} material={sol} receiveShadow><boxGeometry args={[40, 0.4, 28]} /></mesh>
		<Bx p={[0, 5.5, -10.25]} s={[40, 11.4, 0.5]} m={mur} /><Bx p={[-20.25, 5.5, 3]} s={[0.5, 11.4, 28]} m={mur} /><Bx p={[20.25, 5.5, 3]} s={[0.5, 11.4, 28]} m={mur} />
		<Bx p={[0, 11.2, 3]} s={[40, 0.4, 28]} m={mat4("#efe6d2", 0.9)} />
		<Bx p={[0, 0.3, -9.9]} s={[40, 0.6, 0.2]} m={mat4("#f4efe4", 0.7)} ombre={false} />
		{/* cheminée de brique */}
		<group position={[-8, 0, -9.2]}>
			<Bx p={[0, 3.4, 0]} s={[7.6, 6.8, 1.6]} m={bq} />
			<Bx p={[0, 1.6, 0.85]} s={[4.6, 3.2, 0.2]} m={mat4("#0a0706", 0.9)} />
			<Bx p={[0, 1.1, 0.7]} s={[4.2, 0.1, 1.0]} m={mat4("#2a2420", 0.9)} />
			<Bx p={[0, 3.75, 0.85]} s={[8.4, 0.4, 2.4]} m={bois} />
			{[-2.2, -0.7, 0.8, 2.3].map((x, i) => <Chaussette key={i} p={[x, 3.6, 1.7]} a={i * 4 - 4} />)}
			<Bx p={[0, 7.4, 0]} s={[5, 3.6, 1.2]} m={bq} />
		</group>
		{/* armoire */}
		<group position={[8, 0, -8.4]}>
			<Bx p={[0, 4.6, -1.1]} s={[7.6, 9.2, 0.4]} m={mat4("#3a2414", 0.8)} />
			<Bx p={[-3.7, 4.6, 0]} s={[0.4, 9.2, 2.6]} m={mat4(BOIS_F, 0.6)} /><Bx p={[3.7, 4.6, 0]} s={[0.4, 9.2, 2.6]} m={mat4(BOIS_F, 0.6)} />
			<Bx p={[0, 9.0, 0]} s={[7.6, 0.4, 2.6]} m={mat4(BOIS_F, 0.6)} /><Bx p={[0, 0.2, 0]} s={[7.6, 0.4, 2.6]} m={mat4(BOIS_F, 0.6)} />
			<Bx p={[0, 7.6, 0]} s={[6.9, 0.14, 0.14]} m={mat4("#b8bcc4", 0.3, 0.8)} />
			{Array.from({length: 12}, (_, i) => <Echarpe key={i} p={[-3.05 + i * 0.555, 7.5, 0]} l={3.3} r={[0, 0, 0]} />)}
			{[-1, 1].map((k) => (<group key={k} position={[k * 3.8, 4.6, 1.3]} rotation={[0, rad(-k * (armoire * 112)), 0]}>
				<Bx p={[-k * 1.9, 0, 0.06]} s={[3.8, 8.8, 0.22]} m={mat4(BOIS, 0.5)} />
				<Bx p={[-k * 1.9, 0, 0.2]} s={[3.0, 7.8, 0.06]} m={mat4("#8a5a34", 0.5)} />
				<Bx p={[-k * 0.5, 0, 0.3]} s={[0.2, 0.9, 0.18]} m={mat4("#d8b050", 0.3, 0.8)} />
			</group>))}
		</group>
		{/* fenêtre de nuit */}
		<Bx p={[0, 6.4, -9.9]} s={[5, 4.6, 0.1]} m={mat4("#10183a", 0.5, 0, 0.5)} ombre={false} />
		{[-1, 1].map((k) => <Bx key={k} p={[k * 2.65, 6.4, -9.8]} s={[0.35, 5, 0.2]} m={bois} />)}
		<Bx p={[0, 6.4, -9.8]} s={[5, 0.25, 0.2]} m={bois} />
		{/* table et soupe au plafond */}
		<group position={[0, 0, 2]}>
			<Bx p={[0, 2.5, 0]} s={[8, 0.35, 4.6]} m={bois} />
			{[-3.4, 3.4].map((x) => [-1.8, 1.8].map((z) => <Bx key={`${x}${z}`} p={[x, 1.2, z]} s={[0.45, 2.4, 0.45]} m={bois} />))}
			<Bx p={[-1.4, 2.8, 0.2]} s={[1.2, 0.35, 1.2]} m={mat4("#f4efe4", 0.4)} />
		</group>
		<group position={[0, 11, 2]}>
			<mesh material={mat4("#1f4a9a", 0.35)} position={[0, -1.1, 0]} castShadow><sphereGeometry args={[2.3, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
			<mesh material={mat4("#ff8a1e", 0.3, 0, 0.35)} position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[2.28, 20]} /></mesh>
			{[0.9, -1.2, 1.6].map((x, i) => <mesh key={i} material={mat4("#ff8a1e", 0.3, 0, 0.3)} position={[x, -2.3 - (0.9 + 0.7 * Math.sin(t * 3 + i * 2)) * soupe, 0.3 * i]} scale={[0.26, 1.1, 0.26]}><sphereGeometry args={[1, 8, 8]} /></mesh>)}
		</group>
		<pointLight position={[0, 9, 4]} color="#ffd9a8" intensity={150} distance={50} decay={2} castShadow={false} />
		<pointLight position={[6, 6, 2]} color="#ffe2b8" intensity={160} distance={30} decay={2} />
		<pointLight position={[-8, 2, -4]} color="#ff9a50" intensity={40 * 3} distance={26} decay={2} />
	</group>);
};
void FRAISE;

// ---------------------------------------------------------------- fumée des cheminées qui s'écrase contre le verre (repère de la ville)
const CHEMINEES: [number, number, number][] = [[-40, 15, 30], [-18, 16, 44], [22, 15, 46], [44, 14, 28], [56, 14, -8], [-58, 15, -14], [10, 16, -52], [-62, 14, 8]];
export const FumeeCheminees: React.FC<{t: number; s?: number}> = ({t, s = 1}) => {
	const mat = useMemo(() => new THREE.MeshStandardMaterial({color: "#aaa5a0", roughness: 1, transparent: true, opacity: 0.34, depthWrite: false, emissive: "#6a6660", emissiveIntensity: 0.35}), []);
	const brique = mat4("#6a3a2c", 0.9);
	return (<group>
		{CHEMINEES.map(([x, y, z], ci) => <mesh key={`c${ci}`} material={brique} position={[x, y - 1.2, z]} castShadow><boxGeometry args={[1.8, 3.2, 1.8]} /></mesh>)}
		{CHEMINEES.flatMap(([x, y0, z], ci) => Array.from({length: 64}, (_, i) => {
			const ph = ((t * 0.17 + i / 64 + ci * 0.37) % 1), r0 = Math.hypot(x, z), an = Math.atan2(z, x);
			const mont = Math.min(1, ph / 0.66), cl = Math.max(0, (ph - 0.66) / 0.34);
			const r = Math.min(r0 + cl * 46, 98), yT = hautVerre(r) - 3.4;
			const y = cl > 0 ? yT : y0 + 0.6 + mont * (hautVerre(r0) - 3.4 - y0);
			const jx = Math.sin(i * 12.9 + ci * 4.1) * (0.5 + mont * 2.2), jz = Math.cos(i * 7.7 + ci * 2.3) * (0.5 + mont * 2.2);
			const sz = (1.1 + mont * 3.4 + cl * 3.2) * s, aplat = 1 - 0.7 * cl;
			return <mesh key={`${ci}-${i}`} material={mat} position={[Math.cos(an) * r + jx + Math.sin(t * 1.3 + i) * 0.6 * mont, y, Math.sin(an) * r + jz]} scale={[sz, sz * aplat, sz]}><sphereGeometry args={[1, 10, 8]} /></mesh>;
		}))}
	</group>);
};

// ---------------------------------------------------------------- grande lettre, signatures, patte, pages, agrafeuse, stylo
const texLettreVille = (nbSign: number, patte: boolean) => (g: CanvasRenderingContext2D) => {
	g.fillStyle = "#f2e8cc"; g.fillRect(0, 0, 512, 768);
	g.fillStyle = "#3a2c20"; g.font = "700 34px Outfit, sans-serif"; g.textAlign = "center"; g.fillText("Cher Père Noël,", 256, 70);
	g.strokeStyle = "#8a7a5a"; g.lineWidth = 2; for (let y = 110; y < 330; y += 30) {g.beginPath(); g.moveTo(48, y); g.lineTo(464, y); g.stroke();}
	const r = alea(77);
	g.lineWidth = 3.5; g.strokeStyle = "#1a2a6a"; g.lineCap = "round";
	for (let i = 0; i < nbSign; i++) {
		const x0 = 44 + (i % 3) * 142, y0 = 380 + Math.floor(i / 3) * 44;
		g.beginPath(); g.moveTo(x0, y0);
		for (let k = 1; k < 7; k++) g.quadraticCurveTo(x0 + k * 17 - 6, y0 + (r() - 0.5) * 36, x0 + k * 17, y0 + (r() - 0.5) * 12);
		g.stroke();
	}
	if (patte) {
		g.fillStyle = "#1a1a1a"; g.beginPath(); g.ellipse(380, 650, 38, 32, 0, 0, 7); g.fill();
		[[-40, -42], [-14, -58], [16, -58], [42, -42]].forEach(([dx, dy]) => {g.beginPath(); g.ellipse(380 + dx, 650 + dy, 13, 17, dx / 60, 0, 7); g.fill();});
	}
};
/** La grande lettre signée, posée à plat sur une table (≈ 8 × 5,5) ; `signatures` 0…15, `patte` (empreinte de Biscotte). Repère : dessus de la table en y 0. */
export const LettreVille: React.FC<{p?: V3; ry?: number; signatures?: number; patte?: boolean; s?: number}> = ({p = [0, 0, 0], ry = 0, signatures = 9, patte = false, s = 1}) => {
	const m = matTex(`lettre-ville-${signatures}-${patte}`, 512, 768, texLettreVille(signatures, patte), 0.9);
	return (<group position={p} rotation={[0, rad(ry), 0]} scale={s}>
		<mesh material={m} rotation={[-Math.PI / 2, 0, rad(-90)]} position={[0, 0.06, 0]} receiveShadow><planeGeometry args={[5.4, 8]} /></mesh>
	</group>);
};
export const TableLettre: React.FC<{p?: V3; ry?: number}> = ({p = [0, 0, 0], ry = 0}) => (
	<group position={p} rotation={[0, rad(ry), 0]}>
		<Bx p={[0, 2.3, 0]} s={[9.4, 0.4, 6.2]} m={mat4(BOIS, 0.55)} />
		{[-4.2, 4.2].map((x) => [-2.7, 2.7].map((z) => <Bx key={`${x}${z}`} p={[x, 1.05, z]} s={[0.5, 2.1, 0.5]} m={mat4(BOIS_F, 0.7)} />))}
	</group>);
/** Trois pages agrafées (feuilles de couleurs différentes) posées sur le dessus d'une table ; `n` = nombre de pages visibles (0…3). */
export const PagesListe: React.FC<{p?: V3; ry?: number; n?: number; agrafes?: number}> = ({p = [0, 0, 0], ry = 0, n = 3, agrafes = 0}) => (
	<group position={p} rotation={[0, rad(ry), 0]}>
		{["#f8f4e8", "#e8f0f8", "#f8ecd8"].slice(0, n).map((c, i) => <Bx key={i} p={[i * 0.04, 0.1 + i * 0.04, i * 0.06]} s={[3.4, 0.04, 4.4]} m={mat4(c, 0.9)} r={[0, i * 2 - 2, 0]} />)}
		{Array.from({length: Math.min(3, agrafes)}, (_, i) => <Bx key={i} p={[-1.5, 0.3, -1.8 + i * 0.5]} s={[0.04, 0.03, 0.32]} m={mat4("#c8ccd4", 0.3, 0.9)} />)}
	</group>);
/** Agrafeuse (noire et chrome) ; `abaisse` 0…1 = la tête s'abaisse. ≈ 2 × 0,5 × 0,6. */
export const Agrafeuse: React.FC<{p?: V3; r?: V3; abaisse?: number; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], abaisse = 0, s = 1}) => (
	<group position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]} scale={s}>
		<Bx p={[0, 0.12, 0]} s={[2.0, 0.24, 0.6]} m={mat4("#c8ccd4", 0.3, 0.9)} />
		<group position={[-0.9, 0.3, 0]} rotation={[0, 0, rad(-14 * (1 - abaisse) - 2)]}>
			<Bx p={[0.9, 0.18, 0]} s={[2.0, 0.34, 0.5]} m={mat4("#1c1c20", 0.5)} />
		</group>
	</group>);
export const Stylo: React.FC<{p?: V3; r?: V3}> = ({p = [0, 0, 0], r = [0, 0, 0]}) => (
	<group position={p} rotation={[rad(r[0]), rad(r[1]), rad(r[2])]}>
		<mesh material={mat4("#1a2a6a", 0.4)} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 1.5, 8]} /></mesh>
		<mesh material={mat4("#f4f4f8", 0.4)} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.9]}><cylinderGeometry args={[0.015, 0.07, 0.3, 8]} /></mesh>
	</group>);

// ---------------------------------------------------------------- lettre roulée (dans la bouche de Léo) et lettre qui tombe dehors
/** Rouleau de papier tenu entre les dents, posé par `extraTete` (repère de la tête : bouche y −0,36, visage vers +z, rayon 0,6). */
export const RouleauDents: React.FC = () => (
	<group position={[0, -0.36, 0.55]}>
		<mesh material={mat4("#f2e8cc", 0.85)} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 1.5, 12]} /></mesh>
		<mesh material={mat4("#c8202a", 0.6)} rotation={[0, 0, Math.PI / 2]} position={[0.2, 0, 0]}><cylinderGeometry args={[0.115, 0.115, 0.1, 12]} /></mesh>
		<mesh material={mat4("#e8dcc0", 0.9)} rotation={[0, 0, Math.PI / 2]} position={[0.76, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.04, 10]} /></mesh>
	</group>);
/** Lettre roulée, vue de dehors (exagérée : ~11 unités) qui tourne en tombant. */
export const LettreRoulee: React.FC<{p: V3; t: number; s?: number}> = ({p, t, s = 1}) => (
	<group position={p} rotation={[t * 2.2, t * 0.9, t * 3.1]} scale={s}>
		<mesh material={mat4("#f2e8cc", 0.85)} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[1.1, 1.1, 11, 12]} /></mesh>
		<mesh material={mat4("#c8202a", 0.6)} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[1.25, 1.25, 1.2, 12]} /></mesh>
	</group>);
