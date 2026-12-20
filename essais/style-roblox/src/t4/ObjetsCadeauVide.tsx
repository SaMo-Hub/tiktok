// Objets et effets de « Le cadeau vide » (Anime Cube, 18/12/2026 ; bible : episodes/serie-cadeau-vide.md).
//  - `BoiteRuban` : la boîte cadeau tenue à deux mains (ruban vert | bleu | or | blanc, couvercle `ouvert`, fond gravé « À toi de
//    remplir » `fondGrave`, fond qui s'allume en or `fondLumiere`) ; `PORTE_BOITE` (pose des bras) et `posBoite(props)` (point entre
//    les deux mains, repère monde) pour la poser dans les mains.
//  - `EtoilePia` (petite étoile dorée qui flotte, halo, paillettes), `GlacePouvoir` (cristaux bleus autour d'une main), `FilPouvoir`
//    (un pouvoir aspiré : filet de fumée colorée de la poitrine d'un personnage vers la main de l'Homme de suie).
//  - `Bocal` (l'étoile enfermée), `Lettre` (texte lisible), `Etiquette` (« Pour Anselme »), `SuieTombe` (suie qui tombe comme une neige sale).
// Positions : `p` dans le repère du parent (monde, ou `extraBuste` / `extraMainD` d'un Perso4). Lumières d'effet ≤ 12 près d'un visage.
import React, {useMemo} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import {Perso4Props, repereMain4} from "./Perso4";
import {alea, nuance, toile} from "./Tex4";
import {Sprites, Spr} from "./FXDeuxiemeVie";
import type {V3} from "./Decor4";

const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const k01 = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const lis = (k: number) => {const x = cl(k); return x * x * (3 - 2 * x);};
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k) as T | undefined; if (!m) {m = f(); cacheM.set(k, m);} return m;};

/** Couleurs des rubans (et des pouvoirs) : vert = la vie, bleu = la glace, or = l'étoile, blanc = Sam. */
export const RUBAN_C = {vert: "#2fa860", bleu: "#3a7ae0", or: "#e8b830", blanc: "#f4f2ee"} as const;
export type Ruban = keyof typeof RUBAN_C;
/** Couleur lumineuse d'un pouvoir (au-delà de 1 : brille) pour les effets. */
export const POUVOIR_C: Record<"vert" | "bleu" | "or", [number, number, number]> = {vert: [0.3, 1.5, 0.55], bleu: [0.35, 0.85, 1.8], or: [1.8, 1.25, 0.3]};

// ================================================================ la boîte au ruban
const texPapierBoite = () => toile("boite-cv-papier", 256, 256, (g) => {
	const r = alea(3); g.fillStyle = "#6e1a24"; g.fillRect(0, 0, 256, 256);
	for (let i = 0; i < 1800; i++) {g.fillStyle = r() < 0.5 ? `rgba(255,220,200,${0.05 * r()})` : `rgba(0,0,0,${0.08 * r()})`; g.fillRect(r() * 256, r() * 256, 2, 2);}
	g.strokeStyle = "rgba(232,184,72,0.55)"; g.lineWidth = 3; g.strokeRect(6, 6, 244, 244); // filet doré aux bords de chaque face
}, undefined);
/** Fond de la boîte : bois clair ; gravure « À toi de remplir » (lettres creusées : ombre en haut à gauche, lumière en bas à droite). */
const texFond = (grave: boolean, lum: boolean) => toile(`boite-cv-fond-${grave}-${lum}`, 1024, 820, (g) => {
	const r = alea(11);
	if (lum) {g.fillStyle = "#1a1208"; g.fillRect(0, 0, 1024, 820);}
	else {
		g.fillStyle = "#c9a06a"; g.fillRect(0, 0, 1024, 820);
		for (let i = 0; i < 70; i++) {const y = r() * 820; g.strokeStyle = `rgba(110,70,30,${0.08 + r() * 0.12})`; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6); g.stroke();}
		const d = g.createRadialGradient(512, 410, 100, 512, 410, 620); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(1, "rgba(40,20,5,0.45)"); g.fillStyle = d; g.fillRect(0, 0, 1024, 820);
	}
	if (!grave) {if (lum) {g.fillStyle = "#4a3410"; g.fillRect(0, 0, 1024, 820);} return;}
	g.font = 'italic 700 92px "Baskerville", "Georgia", serif'; g.textAlign = "center"; g.textBaseline = "middle";
	const T = "À toi de remplir", Y = 430;
	if (lum) {
		g.fillStyle = "#3a2a0c"; g.fillRect(0, 0, 1024, 820);
		g.shadowColor = "#ffd060"; g.shadowBlur = 24; g.fillStyle = "#fff0b0"; g.fillText(T, 512, Y); g.shadowBlur = 0;
		return;
	}
	g.fillStyle = "rgba(255,240,210,0.9)"; g.fillText(T, 515, Y + 4); // arête éclairée du bas
	g.fillStyle = "#2e1806"; g.fillText(T, 510, Y - 1); // creux
	g.fillStyle = "rgba(30,15,5,0.6)"; g.fillText(T, 508, Y - 3);
	// petit filet gravé autour
	g.strokeStyle = "#5a3818"; g.lineWidth = 4; g.strokeRect(150, 330, 724, 200); g.strokeStyle = "rgba(255,236,200,0.5)"; g.lineWidth = 2; g.strokeRect(153, 333, 724, 200);
});
const matRuban = (c: string) => memoM(`ruban-cv-${c}`, () => new THREE.MeshStandardMaterial({color: c, roughness: 0.32, metalness: c === RUBAN_C.or ? 0.55 : 0.12}));
const geoBoucle = (() => {const g = new THREE.TorusGeometry(0.17, 0.045, 6, 18); g.scale(1.25, 1, 0.5); return g;})();
/** Nœud du ruban : deux boucles, le nœud central, deux pans. */
const Noeud: React.FC<{m: THREE.Material; s?: number}> = ({m, s = 1}) => (
	<group scale={s}>
		{[-1, 1].map((k) => <mesh key={k} geometry={geoBoucle} material={m} position={[k * 0.19, 0.12, 0]} rotation={[0, 0, k * rad(-28)]} castShadow />)}
		<mesh material={m} position={[0, 0.07, 0]} castShadow><boxGeometry args={[0.14, 0.12, 0.14]} /></mesh>
		{[-1, 1].map((k) => <mesh key={`p${k}`} material={m} position={[k * 0.12, 0.02, 0.16]} rotation={[rad(-70), 0, k * rad(30)]} castShadow><boxGeometry args={[0.1, 0.34, 0.015]} /></mesh>)}
	</group>
);
/** Boîte cadeau (origine = milieu du fond extérieur ; devant vers +z ; charnière du couvercle à l'arrière). `ruban` vert | bleu | or |
 *  blanc ; `ouvert` 0…1 (couvercle basculé vers l'arrière, 115°) ; `fondGrave` = « À toi de remplir » gravé dans le fond ; `fondLumiere`
 *  0…1 = le fond s'allume en or (lettres d'abord, puis tout le fond, halo, poussière d'or qui monte, vraie lumière ≤ 12) ; `t` ; `s` échelle
 *  (1 = 1,5 × 1,0 × 1,2 : tenue à deux mains). `lumiere` = intensité max de la lumière du fond. */
export const BoiteRuban: React.FC<{/** côté de la charnière du couvercle : "avant" (défaut, +z = loin du porteur : le couvercle bascule vers l'avant et pend devant la boîte) ou "arriere" (boîte posée, caméra devant : couvercle rabattu derrière) */ charniere?: "avant" | "arriere"; ruban?: Ruban; ouvert?: number; fondGrave?: boolean; fondLumiere?: number; t?: number; s?: number; lumiere?: number; p?: V3; ry?: number; rx?: number}> = ({charniere = "avant", ruban = "blanc", ouvert = 0, fondGrave = false, fondLumiere = 0, t = 0, s = 1, lumiere = 10, p = [0, 0, 0], ry = 0, rx = 0}) => {
	const W = 1.5, H = 1.0, D = 1.2, e = 0.06, rb = 0.17;
	const mPap = useMemo(() => new THREE.MeshStandardMaterial({map: texPapierBoite(), roughness: 0.6}), []);
	const mDed = memoM("boite-cv-dedans", () => new THREE.MeshStandardMaterial({color: "#e8dcc4", roughness: 0.85}));
	const mFond = useMemo(() => new THREE.MeshStandardMaterial({map: texFond(fondGrave, false), roughness: 0.8, emissive: new THREE.Color("#ffc850"), emissiveMap: texFond(fondGrave, true), emissiveIntensity: 0}), [fondGrave]);
	mFond.emissiveIntensity = 2.4 * lis(fondLumiere);
	const mR = matRuban(RUBAN_C[ruban]);
	const avant = charniere === "avant", ang = rad(172) * lis(ouvert), angAv = rad(268) * lis(ouvert), decolle = 0.24 * lis(k01(ouvert, 0.45, 1)), echelleLong = 1 - 0.1 * lis(ouvert); // « arriere » : couvercle rabattu derrière (172°) ; « avant » : basculé vers +z (loin du porteur) à 245°, il pend devant la boîte (18/12/2026, retour de Sacha : le couvercle s'ouvrait sur la tête du porteur)
	const kL = lis(fondLumiere);
	const R = useMemo(() => {const r = alea(19); return Array.from({length: 90}, () => r());}, []);
	const motes: Spr[] = [];
	if (kL > 0.01) for (let i = 0; i < 26; i++) {const L = 1.6 + R[i] * 0.8, a = (t + R[i + 30] * L) % L, k = a / L; motes.push({p: [(R[i + 60] - 0.5) * W * 0.8, 0.15 + a * 1.4, (R[i + 2] - 0.5) * D * 0.7], w: 0.07, h: 0.07, c: [1.9, 1.4, 0.5], a: (1 - k) * kL});}
	const lueur: Spr[] = kL > 0.01 ? [{p: [0, 0.5, 0], w: 3.2 * kL, h: 3.2 * kL, c: [1.6, 1.15, 0.4], a: 0.55 * kL}] : [];
	return (
		<group position={p} rotation={[rad(rx), rad(ry), 0]} scale={s}>
			{/* fond et parois (papier bordeaux dehors, carton crème dedans) */}
			<mesh material={mPap} position={[0, e / 2, 0]} castShadow receiveShadow><boxGeometry args={[W, e, D]} /></mesh>
			<mesh material={mFond} position={[0, e + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[W - 2 * e, D - 2 * e]} /></mesh>
			{[[0, D / 2 - e / 2, W, e], [0, -D / 2 + e / 2, W, e], [W / 2 - e / 2, 0, e, D - 2 * e], [-W / 2 + e / 2, 0, e, D - 2 * e]].map(([x, z, w, d], i) => (
				<group key={i}>
					<mesh material={mPap} position={[x, H / 2, z]} castShadow receiveShadow><boxGeometry args={[w, H, d]} /></mesh>
					<mesh material={mDed} position={[x - Math.sign(x) * 0.002 * (i > 1 ? 1 : 0), H / 2 + 0.01, z - Math.sign(z) * 0.002 * (i < 2 ? 1 : 0)]} scale={[i < 2 ? 0.995 : 1.02, 0.99, i < 2 ? 1.02 : 0.995]}><boxGeometry args={[w, H, d]} /></mesh>
				</group>
			))}
			{/* ruban qui fait le tour des parois (croix) */}
			<mesh material={mR} position={[0, H / 2, D / 2 + 0.004]}><boxGeometry args={[rb, H, 0.01]} /></mesh>
			<mesh material={mR} position={[0, H / 2, -D / 2 - 0.004]}><boxGeometry args={[rb, H, 0.01]} /></mesh>
			<mesh material={mR} position={[W / 2 + 0.004, H / 2, 0]}><boxGeometry args={[0.01, H, rb]} /></mesh>
			<mesh material={mR} position={[-W / 2 - 0.004, H / 2, 0]}><boxGeometry args={[0.01, H, rb]} /></mesh>
			{/* couvercle à charnière arrière */}
			<group position={[0, H, avant ? D / 2 + decolle : -D / 2]} rotation={[avant ? angAv : -ang, 0, 0]}>
				<group position={[0, 0, avant ? -D / 2 * echelleLong : D / 2]} scale={[1, 1, avant ? echelleLong : 1]}>
					<mesh material={mPap} position={[0, 0.06, 0]} castShadow receiveShadow><boxGeometry args={[W + 0.08, 0.12, D + 0.08]} /></mesh>
					<mesh material={mPap} position={[0, -0.05, 0]} castShadow><boxGeometry args={[W + 0.09, 0.14, D + 0.09]} /></mesh>
					<mesh material={avant ? mPap : mDed} position={[0, -0.125, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W, D]} /></mesh>
					{avant && <><mesh material={mR} position={[0, -0.129, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[rb, D]} /></mesh><mesh material={mR} position={[0, -0.129, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W, rb]} /></mesh></>}
					<mesh material={mR} position={[0, 0.125, 0]}><boxGeometry args={[rb, 0.01, D + 0.1]} /></mesh>
					<mesh material={mR} position={[0, 0.125, 0]}><boxGeometry args={[W + 0.1, 0.01, rb]} /></mesh>
					<mesh material={mR} position={[0, 0.0, D / 2 + 0.05]}><boxGeometry args={[rb, 0.26, 0.01]} /></mesh>
					<mesh material={mR} position={[W / 2 + 0.05, 0.0, 0]}><boxGeometry args={[0.01, 0.26, rb]} /></mesh>
					<mesh material={mR} position={[-W / 2 - 0.05, 0.0, 0]}><boxGeometry args={[0.01, 0.26, rb]} /></mesh>
					<group position={[0, 0.13, 0]}><Noeud m={mR} s={1.0} /></group>
				</group>
			</group>
			{kL > 0.01 && (<>
				<Sprites forme="doux" melange="additif" items={lueur} t={t} emissif={1.2} />
				<Sprites forme="etoile" items={motes} t={t} emissif={1.3} />
				<pointLight position={[0, 0.9, 0.2]} color="#ffc860" intensity={lumiere * kL} distance={6} decay={2} />
			</>)}
		</group>
	);
};
/** Pose des deux bras qui tiennent la boîte devant la poitrine (à étaler dans `a`). */
export const PORTE_BOITE = {brasD: [34, -16, 52, 12, 10, 0] as [number, number, number, number, number, number], brasG: [34, -16, 52, 12, 10, 0] as [number, number, number, number, number, number]};
/** Point monde entre les deux paumes (un peu vers l'avant) et lacet du porteur : `<BoiteRuban p={b.p} ry={b.ry} s={…} />`. La boîte
 *  est posée par son fond : `bas` = combien le fond descend sous les paumes (0,35 × s). */
export const posBoite = (pp: Perso4Props, s = 1, bas = 0.35): {p: V3; ry: number} => {
	const a = new THREE.Vector3().setFromMatrixPosition(repereMain4(pp, -1)), b = new THREE.Vector3().setFromMatrixPosition(repereMain4(pp, 1));
	const m = a.add(b).multiplyScalar(0.5), ry = pp.lacet, f = new THREE.Vector3(Math.sin(rad(ry)), 0, Math.cos(rad(ry)));
	m.addScaledVector(f, 0.15 * s); m.y -= bas * s;
	return {p: [m.x, m.y, m.z], ry};
};

// ================================================================ l'étoile de Pia
const geoEtoile5 = (() => {
	const sh = new THREE.Shape(); for (let i = 0; i <= 10; i++) {const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.43 : 1; i ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r);}
	const g = new THREE.ExtrudeGeometry(sh, {depth: 0.22, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2}); g.translate(0, 0, -0.11); return g;
})();
/** Petite étoile dorée qui flotte (balancement, rotation), halo, paillettes qui tombent ; `force` 1…2+ (« deux fois plus fort » : plus
 *  grande, plus brillante), `s` taille de base (0,3), `lumiere` = intensité de sa lumière (≤ 12 près d'un visage). */
export const EtoilePia: React.FC<{p: V3; t: number; force?: number; s?: number; lumiere?: number; flotte?: number}> = ({p, t, force = 1, s = 0.3, lumiere = 6, flotte = 1}) => {
	const R = useMemo(() => {const r = alea(23); return Array.from({length: 60}, () => r());}, []);
	const k = 1 + (force - 1) * 0.7, q: V3 = [p[0] + Math.sin(t * 1.3) * 0.12 * flotte, p[1] + Math.sin(t * 2.1) * 0.15 * flotte, p[2] + Math.cos(t * 1.1) * 0.08 * flotte];
	const pail: Spr[] = [];
	for (let i = 0; i < 12; i++) {const L = 1.2 + R[i] * 0.6, a = (t + R[i + 12] * L) % L, kk = a / L; pail.push({p: [q[0] + (R[i + 24] - 0.5) * 0.5 * k, q[1] - a * 0.7, q[2] + (R[i + 36] - 0.5) * 0.4], w: 0.09 * k, h: 0.09 * k, c: [1.8, 1.4, 0.5], a: 1 - kk});}
	const halo: Spr[] = [{p: q, w: 1.9 * s * k * (1 + 0.5 * (force - 1)), h: 1.9 * s * k * (1 + 0.5 * (force - 1)), c: [1.6, 1.2, 0.45], a: 0.55 + 0.15 * (force - 1)}];
	const e = 1 + 0.4 * (force - 1);
	return (
		<group>
			<group position={q} rotation={[0, Math.sin(t * 1.4) * 0.5, Math.sin(t * 1.7) * 0.2]} scale={s * k}>
				<mesh geometry={geoEtoile5}><meshBasicMaterial color={[2.2 * e, 1.6 * e, 0.45 * e]} toneMapped={false} /></mesh>
				<mesh geometry={geoEtoile5} scale={[0.55, 0.55, 1.15]}><meshBasicMaterial color={[3.2 * e, 2.9 * e, 1.8 * e]} toneMapped={false} /></mesh>
			</group>
			<Sprites forme="doux" melange="additif" items={halo} t={t} emissif={1.1} />
			<Sprites forme="etoile" items={pail} t={t} emissif={1.3} />
			{lumiere > 0 && <pointLight position={q} color="#ffcc66" intensity={lumiere * k} distance={6} decay={2} />}
		</group>
	);
};

// ================================================================ la glace de Gaspard
const geoCristal = (() => {const g = new THREE.OctahedronGeometry(1, 0); g.scale(0.11, 0.5, 0.11); g.translate(0, 0.42, 0); return g;})();
/** Cristaux de glace bleus en couronne autour d'une main (repère `extraMainD` ou monde) : `k` 0…1 = pousse, `t` = rotation lente,
 *  givre qui scintille, lumière bleue ≤ 6. */
export const GlacePouvoir: React.FC<{p: V3; t: number; k?: number; s?: number; lumiere?: number}> = ({p, t, k = 1, s = 1, lumiere = 4}) => {
	const R = useMemo(() => {const r = alea(29); return Array.from({length: 80}, () => r());}, []);
	const m = memoM("glace-cv", () => new THREE.MeshStandardMaterial({color: "#b8e6ff", emissive: "#3a9aff", emissiveIntensity: 0.9, roughness: 0.12, metalness: 0.1, flatShading: true, transparent: true, opacity: 0.88}));
	const kk = lis(k), givre: Spr[] = [];
	for (let i = 0; i < 14; i++) {const th = R[i] * 6.28 + t * 0.8, rr = 0.6 + R[i + 14] * 0.5; givre.push({p: [Math.cos(th) * rr, (R[i + 28] - 0.5) * 0.8, Math.sin(th) * rr], w: 0.12, h: 0.12, c: [0.7, 1.2, 2.0], a: kk * (0.5 + 0.5 * Math.sin(t * 7 + i))});}
	return (
		<group position={p} scale={s}>
			<group rotation={[0, t * 0.6, 0]}>
				{Array.from({length: 11}, (_, i) => {
					const th = (i / 11) * Math.PI * 2, el = (R[i + 40] - 0.5) * 1.4, l = (0.6 + R[i + 55] * 0.7) * kk;
					return <mesh key={i} geometry={geoCristal} material={m} position={[Math.cos(th) * 0.22, (R[i + 66] - 0.5) * 0.3, Math.sin(th) * 0.22]} rotation={[0, -th, -Math.PI / 2 + el]} scale={[1, l + 0.001, 1]} castShadow />;
				})}
			</group>
			<Sprites forme="etoile" items={givre} t={t} emissif={1.2} />
			{lumiere > 0 && kk > 0.01 && <pointLight color="#6ab8ff" intensity={lumiere * kk} distance={5} decay={2} />}
		</group>
	);
};

// ================================================================ un pouvoir aspiré
/** Filet de fumée colorée qui sort de la poitrine d'un personnage (`de`) et file en arc vers la main de l'Homme de suie (`vers`) ;
 *  `k` 0…1 = la tête du filet (0 : rien n'est encore sorti, 1 : le filet touche la main) ; `fin` 0…1 = la queue quitte la poitrine
 *  (le pouvoir est parti) ; `couleur` vert | bleu | or ; `arc` = hauteur de la courbe ; `t`. Lumière colorée incluse (≤ 8). */
export const FilPouvoir: React.FC<{de: V3; vers: V3; k: number; t: number; couleur?: "vert" | "bleu" | "or"; fin?: number; arc?: number; largeur?: number; lumiere?: number; graine?: number}> = ({de, vers, k, t, couleur = "bleu", fin = 0, arc = 1.4, largeur = 1, lumiere = 6, graine = 1}) => {
	const R = useMemo(() => {const r = alea(graine * 41 + 3); return Array.from({length: 240}, () => r());}, [graine]);
	const c = POUVOIR_C[couleur];
	const A = new THREE.Vector3(...de), B = new THREE.Vector3(...vers), M = A.clone().lerp(B, 0.5).add(new THREE.Vector3(0, arc, 0));
	const d = B.clone().sub(A), lat = new THREE.Vector3(-d.z, 0, d.x).normalize();
	const pt = (s: number, w: number): V3 => {const a = A.clone().multiplyScalar((1 - s) * (1 - s)).add(M.clone().multiplyScalar(2 * s * (1 - s))).add(B.clone().multiplyScalar(s * s)); a.addScaledVector(lat, w); a.y += w * 0.4; return [a.x, a.y, a.z];};
	const tete = cl(k), queue = cl(fin);
	const puffs: Spr[] = [], coeur: Spr[] = [], lueurs: Spr[] = [];
	if (tete > queue) {
		for (let i = 0; i < 34; i++) {
			const s = ((i / 34) + t * 0.45 + R[i] * 0.03) % 1;
			if (s > tete || s < queue) continue;
			const ond = Math.sin(s * 11 - t * 5 + R[i + 40] * 6) * 0.16 * largeur * Math.sin(Math.PI * s);
			const sz = (0.32 + 0.3 * R[i + 80]) * largeur * (1 - 0.35 * s) * Math.min(1, 0.35 + s * 2.5);
			puffs.push({p: pt(s, ond), w: sz, h: sz, rot: i + t, c: [c[0] * 0.42, c[1] * 0.42, c[2] * 0.42], a: 0.55 * Math.min(1, (tete - s) * 8, (s - queue) * 8 + (queue === 0 ? 1 : 0)), q: 0, g: i * 0.31});
		}
		for (let i = 0; i < 60; i++) {
			const s = queue + (tete - queue) * (i / 59);
			const ond = Math.sin(s * 11 - t * 5) * 0.1 * largeur * Math.sin(Math.PI * s);
			coeur.push({p: pt(s, ond), w: 0.16 * largeur, h: 0.16 * largeur, c, a: 0.85});
			if (i % 6 === 0) lueurs.push({p: pt(s, ond), w: 0.9 * largeur, h: 0.9 * largeur, c, a: 0.16});
		}
		lueurs.push({p: de, w: 1.0 * largeur, h: 1.0 * largeur, c, a: 0.22 * (1 - queue)});
		lueurs.push({p: pt(tete, 0), w: 1.0 * largeur, h: 1.0 * largeur, c, a: 0.3});
	}
	const lp = pt((tete + queue) / 2, 0);
	return (
		<group>
			<Sprites forme="fumee" melange="alpha" items={puffs} t={t} />
			<Sprites forme="braise" items={coeur} t={t} emissif={1.25} />
			<Sprites forme="doux" melange="additif" items={lueurs} t={t} emissif={1.1} />
			{lumiere > 0 && tete > queue && <pointLight position={lp} color={new THREE.Color(c[0], c[1], c[2]).multiplyScalar(0.55)} intensity={lumiere} distance={8} decay={2} />}
		</group>
	);
};

// ================================================================ le bocal
/** Bocal de verre au couvercle de fer-blanc, ficelle ; `etoile` = l'étoile de Pia enfermée (elle se cogne au verre), `t`, `s`. */
export const Bocal: React.FC<{p: V3; t: number; s?: number; etoile?: boolean; ry?: number}> = ({p, t, s = 1, etoile = true, ry = 0}) => {
	const verre = memoM("bocal-verre", () => new THREE.MeshStandardMaterial({color: "#d8ecff", roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide}));
	const bord = memoM("bocal-bord", () => new THREE.MeshStandardMaterial({color: "#e8f4ff", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55, depthWrite: false}));
	const bx = Math.sin(t * 5.3) * 0.12, by = Math.abs(Math.sin(t * 3.1)) * 0.18;
	return (
		<group position={p} rotation={[0, rad(ry), 0]} scale={s}>
			{etoile && <EtoilePia p={[bx, 0.42 + by, 0]} t={t} s={0.16} lumiere={3} flotte={0} />}
			<mesh material={verre} position={[0, 0.44, 0]} renderOrder={9}><cylinderGeometry args={[0.42, 0.44, 0.88, 28, 1, true]} /></mesh>
			<mesh material={verre} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={9}><circleGeometry args={[0.44, 28]} /></mesh>
			<mesh material={bord} position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={9}><torusGeometry args={[0.37, 0.035, 6, 28]} /></mesh>
			<mesh material={bord} position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={9}><torusGeometry args={[0.43, 0.025, 6, 28]} /></mesh>
			{/* couvercle de fer-blanc strié et ficelle */}
			<mesh position={[0, 0.98, 0]} castShadow><cylinderGeometry args={[0.4, 0.4, 0.14, 28]} /><meshStandardMaterial color="#9aa0a8" roughness={0.35} metalness={0.8} /></mesh>
			<mesh position={[0, 1.055, 0]}><cylinderGeometry args={[0.36, 0.4, 0.02, 28]} /><meshStandardMaterial color="#b8bcc4" roughness={0.3} metalness={0.8} /></mesh>
			<mesh position={[0, 0.86, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.385, 0.02, 4, 28]} /><meshStandardMaterial color="#c8a070" roughness={0.9} /></mesh>
		</group>
	);
};

// ================================================================ la lettre et l'étiquette
export const TEXTE_LETTRE = ["Sam.", "Celui qui posait les cadeaux", "est parti cette année.", "Il n'y a plus personne.", "", "Ta boîte n'est pas vide.", "C'est toi qui les remplis."];
const MAIN_ECRITE = '"Bradley Hand", "Noteworthy", "Segoe Print", cursive';
const texLettre = (lignes: string[]) => toile(`lettre-cv-${lignes.join("|")}`, 900, 1160, (g) => {
	const r = alea(7); g.fillStyle = "#efe2c4"; g.fillRect(0, 0, 900, 1160);
	for (let i = 0; i < 2500; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "120,90,50" : "255,250,235"},${0.05 * r()})`; g.fillRect(r() * 900, r() * 1160, 3, 3);}
	// bords jaunis, plis de la lettre
	const d = g.createRadialGradient(450, 580, 300, 450, 580, 820); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(1, "rgba(120,80,30,0.45)"); g.fillStyle = d; g.fillRect(0, 0, 900, 1160);
	for (const y of [386, 773]) {g.fillStyle = "rgba(90,60,30,0.18)"; g.fillRect(0, y, 900, 3); g.fillStyle = "rgba(255,250,235,0.35)"; g.fillRect(0, y + 3, 900, 2);}
	g.fillStyle = "#2a2240"; g.textBaseline = "alphabetic";
	let y = 150;
	lignes.forEach((l, i) => {g.font = `${i === 0 ? 92 : 66}px ${MAIN_ECRITE}`; g.textAlign = "left"; g.fillText(l, i === 0 ? 80 : 70, y); y += i === 0 ? 120 : l ? 104 : 60;});
	// petite étoile d'or en signature
	g.save(); g.translate(760, 1050); g.fillStyle = "#c8962a"; g.beginPath(); for (let i = 0; i <= 10; i++) {const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 16 : 40; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);} g.fill(); g.restore();
});
/** Lettre manuscrite (papier jauni, deux plis) ; `lignes` = texte (défaut : la lettre de la bible) ; posée à plat si `aPlat`.
 *  Taille 1,2 × 1,55 × `s` ; face vers +z (ou vers le haut à plat). */
export const Lettre: React.FC<{p?: V3; ry?: number; rx?: number; s?: number; lignes?: string[]; aPlat?: boolean}> = ({p = [0, 0, 0], ry = 0, rx = 0, s = 1, lignes = TEXTE_LETTRE, aPlat = false}) => {
	const geo = useMemo(() => {const g = new THREE.PlaneGeometry(1.2, 1.55, 6, 12), q = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) {const y = q.getY(i); q.setZ(i, Math.abs(((y + 0.775) % 0.517) - 0.258) * 0.06);} g.computeVertexNormals(); return g;}, []);
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texLettre(lignes), roughness: 0.9, side: THREE.DoubleSide}), [lignes.join("|")]);
	return <group position={p} rotation={[0, rad(ry), 0]} scale={s}><group rotation={[rad(rx) + (aPlat ? -Math.PI / 2 : 0), 0, 0]}><mesh geometry={geo} material={m} castShadow receiveShadow /></group></group>;
};
const texEtiquette = (texte: string) => toile(`etiquette-cv-${texte}`, 700, 380, (g) => {
	g.fillStyle = "#c8a878"; g.beginPath(); g.moveTo(90, 0); g.lineTo(700, 0); g.lineTo(700, 380); g.lineTo(90, 380); g.lineTo(0, 290); g.lineTo(0, 90); g.closePath(); g.fill();
	const r = alea(3); for (let i = 0; i < 1200; i++) {g.fillStyle = `rgba(90,60,30,${0.08 * r()})`; g.fillRect(r() * 700, r() * 380, 3, 3);}
	g.strokeStyle = "#8a6a3a"; g.lineWidth = 6; g.strokeRect(118, 22, 560, 336);
	g.fillStyle = "#f4ead4"; g.beginPath(); g.arc(60, 190, 28, 0, 7); g.fill(); g.fillStyle = "#3a2a18"; g.beginPath(); g.arc(60, 190, 15, 0, 7); g.fill();
	g.fillStyle = "#2a2240"; g.font = `86px ${MAIN_ECRITE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(texte, 398, 200);
});
/** Étiquette de cadeau en carton (« Pour Anselme ») et sa ficelle rouge ; face vers +z ; `s` (1 = 0,9 de large). */
export const Etiquette: React.FC<{p?: V3; ry?: number; rx?: number; rz?: number; s?: number; texte?: string; ficelle?: boolean}> = ({p = [0, 0, 0], ry = 0, rx = 0, rz = 0, s = 1, texte = "Pour Anselme", ficelle = true}) => {
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texEtiquette(texte), roughness: 0.9, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}), [texte]);
	return (
		<group position={p} rotation={[rad(rx), rad(ry), rad(rz)]} scale={s}>
			<mesh material={m} castShadow><planeGeometry args={[0.9, 0.49]} /></mesh>
			{ficelle && <mesh position={[-0.55, 0.12, 0]} rotation={[0, 0, rad(60)]}><cylinderGeometry args={[0.012, 0.012, 0.42, 5]} /><meshStandardMaterial color="#b02a2a" roughness={0.8} /></mesh>}
		</group>
	);
};

// ================================================================ la suie qui tombe
const texFlocon = () => toile("suie-flocon-cv", 64, 64, (g) => {const r = alea(5); g.fillStyle = "rgba(0,0,0,0)"; g.clearRect(0, 0, 64, 64); g.fillStyle = "#ffffff"; g.beginPath(); for (let i = 0; i < 9; i++) {const a = (i / 9) * Math.PI * 2, rr = 14 + r() * 16; g.lineTo(32 + Math.cos(a) * rr, 32 + Math.sin(a) * rr);} g.fill();});
/** Suie qui tombe comme de la neige sale autour de `p` (cylindre de rayon `r`, hauteur `h`) : flocons noirs irréguliers qui tournent,
 *  quelques cendres grises ; `k` 0…1 = densité ; `t`. */
export const SuieTombe: React.FC<{p: V3; t: number; k?: number; r?: number; h?: number; n?: number; taille?: number}> = ({p, t, k = 1, r = 4, h = 8, n = 500, taille = 0.16}) => {
	const base = useMemo(() => {const a = alea(91); return Array.from({length: n}, () => [a(), a(), a(), 0.5 + a() * 0.8, a() * 6.28, a()]);}, [n]);
	const geo = useMemo(() => new THREE.BufferGeometry(), []), geo2 = useMemo(() => new THREE.BufferGeometry(), []);
	const mat = useMemo(() => new THREE.PointsMaterial({map: texFlocon(), size: taille, sizeAttenuation: true, alphaTest: 0.4, color: "#1a1618"}), [taille]);
	const mat2 = useMemo(() => new THREE.PointsMaterial({map: texFlocon(), size: taille * 0.7, sizeAttenuation: true, alphaTest: 0.4, color: "#6a625c"}), [taille]);
	const P1: number[] = [], P2: number[] = [];
	base.forEach(([a, b, c, v, g, w], i) => {
		if (i / n > k) return;
		const th = a * 6.28, rr = Math.sqrt(b) * r, y = (((c * h - t * 0.9 * v) % h) + h) % h;
		const x = p[0] + Math.cos(th) * rr + Math.sin(t * 0.8 + g) * 0.4, z = p[2] + Math.sin(th) * rr + Math.cos(t * 0.6 + g) * 0.4;
		(w < 0.8 ? P1 : P2).push(x, p[1] + y, z);
	});
	geo.setAttribute("position", new THREE.Float32BufferAttribute(P1, 3)); geo.computeBoundingSphere();
	geo2.setAttribute("position", new THREE.Float32BufferAttribute(P2, 3)); geo2.computeBoundingSphere();
	return (<group><points geometry={geo} material={mat} frustumCulled={false} /><points geometry={geo2} material={mat2} frustumCulled={false} /></group>);
};
void useThree; void nuance;
