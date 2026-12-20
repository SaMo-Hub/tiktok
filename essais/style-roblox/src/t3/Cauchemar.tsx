// « Dans ce monde, les cauchemars n'entrent que dans les chambres sans lumière » (25/11/2026) : module commun aux
// parties 1 et 2 (CauchemarP1.tsx, CauchemarP2.tsx). La créature, la chambre de nuit (lapin-veilleuse, prise, armoire,
// porte), la rue qui s'éteint, le couloir, les pièces des gags, les dessins lumineux des histoires, et le moteur
// d'épisode (plans {t, lieu, lum, cam, jeu}, lumières de nuit lisibles, éclairs, sous-titres, carton, sons).
import React, {useMemo} from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import {DepthOfField, EffectComposer, N8AO, SMAA, Vignette} from "@react-three/postprocessing";
import * as THREE from "three";
import {mat, usePret} from "./Perso";
import {Ciel, Lumieres, Maison, Place, rbox} from "./Ville";
import {CHAMBRE, Lampe, Lit, Piece, Plaque, Table, affiche, carrelage, feutres, papierPeint, parquet} from "./Lieux";
import {plusClair, rnd, toile} from "./Textures";
import {Cam, Camera, razActeurs} from "./CouleurP1";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const k01 = (t: number, a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
export const doux = (x: number) => x * x * (3 - 2 * x);
export const lerp = THREE.MathUtils.lerp;
export const rad = THREE.MathUtils.degToRad;
const ECRIT = "Outfit, Arial Black, sans-serif";
type V3 = [number, number, number];
const arr = (v: THREE.Vector3) => v.toArray() as V3;

/** Point exprimé dans le repère d'un personnage (x = sa gauche, y = haut, z = devant), en coordonnées du monde. */
export const pt = (pos: THREE.Vector3, lacet: number, x: number, y: number, z: number, s = 1) => {
	const c = Math.cos(rad(lacet)), si = Math.sin(rad(lacet));
	return pos.clone().add(V((x * c + z * si) * s, y * s, (-x * si + z * c) * s));
};
/** Lacet pour regarder de a vers b. */
export const vers = (a: THREE.Vector3, b: THREE.Vector3) => THREE.MathUtils.radToDeg(Math.atan2(b.x - a.x, b.z - a.z));

// ---------------------------------------------------------------- la créature
const corps = new Map<string, THREE.Material>();
const matCorps = (c: string) => {
	let m = corps.get(c);
	if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: 0.85, emissive: plusClair(c, 1.6), emissiveIntensity: 0.32}); corps.set(c, m);}
	return m;
};
const blanc = new THREE.MeshBasicMaterial({color: "#ffffff", toneMapped: false});
const noir = new THREE.MeshBasicMaterial({color: "#0a0610"});
const rougeOeil = new THREE.MeshBasicMaterial({color: "#ffb4a8", toneMapped: false});
const gorge = new THREE.MeshBasicMaterial({color: "#3a0a1c"});
const dent = new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 0.3, emissive: "#ffffff", emissiveIntensity: 0.55});
const langue = new THREE.MeshStandardMaterial({color: "#e0405f", roughness: 0.5, emissive: "#e0405f", emissiveIntensity: 0.35});
const SPH = new THREE.SphereGeometry(1, 24, 18);
const CONE = new THREE.ConeGeometry(1, 1, 10);
const CAPS = new THREE.CapsuleGeometry(1, 1, 6, 14);
/** Touffes de poil posées sur le corps (fixes, déterministes). */
const TOUFFES = Array.from({length: 18}, (_, i) => {
	const a = rnd(i, 1) * Math.PI * 2, y = -0.8 + rnd(i, 2) * 1.6;
	const r = Math.sqrt(Math.max(0.15, 1 - y * y * 0.35));
	return {x: Math.cos(a) * 2.25 * r, y: 2.2 + y * 2.6, z: Math.sin(a) * 1.85 * r, s: 0.55 + rnd(i, 3) * 0.35, p: rnd(i, 4) * 6};
});
export type YeuxK = "rond" | "rire" | "colere" | "ferme" | "doux";
export type EtatK = {
	leve?: number; assis?: number; avance?: number; penche?: number; regard?: number; bouche?: number; langue?: boolean; yeux?: YeuxK;
	brasD?: [number, number]; brasG?: [number, number]; tient?: "verre" | "biscuits" | "chaussette" | "biscuit" | "papier"; fige?: boolean; danse?: boolean;
	pupille?: [number, number]; secoue?: number;
};
/** Le cauchemar : grand comme l'armoire (≈ 8,4 × s), violet-noir, yeux et dents blancs qui se voient dans le noir. Regarde vers +z local. */
export const Cauchemar: React.FC<{pos: THREE.Vector3; lacet: number; t: number; s?: number; e?: EtatK; couleur?: string; graine?: number}> = ({pos, lacet, t, s = 1, e = {}, couleur = "#2a1846", graine = 0}) => {
	const g = graine * 1.7;
	const vie = e.fige ? 0 : 1;
	const sway = Math.sin(t * 1.7 + g) * 3 * vie + (e.danse ? Math.sin(t * 7 + g) * 14 : 0);
	const souffle = 1 + Math.sin(t * 2.3 + g) * 0.025 * vie;
	const leve = e.leve ?? 1, assis = e.assis ?? 0, b = e.bouche ?? 0.12;
	const cligne = !e.fige && ((t * 0.37 + g) % 3.1) < 0.1;
	const yeux: YeuxK = cligne && (e.yeux ?? "rond") !== "rire" ? "ferme" : (e.yeux ?? "rond");
	const sec = e.secoue ? V(Math.sin(t * 61) * e.secoue, Math.sin(t * 53 + 1) * e.secoue * 0.5, 0) : V(0, 0, 0);
	const mc = matCorps(couleur);
	const brasD = e.danse ? [140 + Math.sin(t * 7 + g) * 25, 25] as [number, number] : (e.brasD ?? [8, 10]);
	const brasG = e.danse ? [140 - Math.sin(t * 7 + g) * 25, 25] as [number, number] : (e.brasG ?? [8, 10]);
	const Bras: React.FC<{cote: 1 | -1; a: [number, number]; tient?: EtatK["tient"]}> = ({cote, a, tient}) => (
		<group position={[2.15 * cote, 4.9 - 1.4, 0.1]} rotation={[rad(-a[0] + sway * cote * 0.5), 0, rad((a[1] + 6) * cote)]}>
			<mesh geometry={CAPS} material={mc} position={[0, -1.7, 0]} scale={[0.42, 1.3, 0.42]} castShadow />
			<mesh geometry={SPH} material={mc} position={[0, -3.25, 0]} scale={0.55} castShadow />
			{[-0.25, 0, 0.25].map((x, i) => <mesh key={i} geometry={CONE} material={dent} position={[x, -3.85, 0.15]} rotation={[Math.PI, 0, 0]} scale={[0.1, 0.42, 0.1]} />)}
			{tient && <group position={[0, -3.55, 0.55]} rotation={[rad(a[0]), 0, -rad((a[1] + 6) * cote)]}><Tenu quoi={tient} t={t} /></group>}
		</group>
	);
	const Jambe: React.FC<{cote: 1 | -1}> = ({cote}) => (
		<group position={[1.05 * cote, 1.4, 0]} rotation={[rad(-85 * assis), 0, 0]}>
			<mesh geometry={CAPS} material={mc} position={[0, -0.7, 0]} scale={[0.62, 0.45, 0.62]} castShadow />
			<mesh geometry={SPH} material={mc} position={[0, -1.2, 0.35]} scale={[0.72, 0.36, 0.95]} castShadow />
			{[-0.3, 0, 0.3].map((x, i) => <mesh key={i} geometry={CONE} material={dent} position={[x, -1.28, 1.25]} rotation={[Math.PI / 2, 0, 0]} scale={[0.09, 0.3, 0.09]} />)}
		</group>
	);
	// tête : pivot au cou (y 5.4 au-dessus du bassin abaissé), centre de la tête 1.2 au-dessus
	const hY = 1.2, mY = hY - 0.55, h = 0.12 + 0.62 * b;
	const dents = Array.from({length: 8}, (_, i) => -1.02 + i * (2.04 / 7));
	const zBord = (x: number) => 1.55 + 0.42 * Math.sqrt(Math.max(0, 1 - (x / 1.25) ** 2));
	const px = (e.pupille?.[0] ?? 0) * 0.16, py = (e.pupille?.[1] ?? 0) * 0.14;
	const oeil = (cote: 1 | -1) => {
		const sy = yeux === "ferme" ? 0.08 : yeux === "rire" ? 0.22 : yeux === "colere" ? 0.62 : 1.15;
		return (<group key={cote} position={[0.78 * cote, hY + 0.42, 1.5]}>
			<mesh geometry={SPH} material={yeux === "colere" ? rougeOeil : blanc} scale={[0.5, 0.5 * sy, 0.32]} />
			{(yeux === "rond" || yeux === "doux" || yeux === "colere") && <mesh geometry={SPH} material={noir} position={[px, py - (yeux === "colere" ? 0.05 : 0), 0.27]} scale={yeux === "doux" ? 0.3 : 0.2} />}
			{yeux === "doux" && <mesh geometry={SPH} material={blanc} position={[px + 0.1, py + 0.1, 0.5]} scale={0.07} />}
			{yeux === "colere" && <mesh geometry={rbox(0.9, 0.16, 0.2, 0.05)} material={noir} position={[0, 0.42, 0.25]} rotation={[0, 0, rad(-22 * cote)]} />}
		</group>);
	};
	const corpsY = 1.4 - 1.25 * assis;
	return (
		<group position={arr(pos.clone().add(sec))} rotation={[0, rad(lacet), 0]} scale={s}>
			<group scale={[lerp(1.2, 1, leve), Math.max(0.05, leve), lerp(1.2, 1, leve)]}>
				{leve > 0.25 && <Jambe cote={-1} />}
				{leve > 0.25 && <Jambe cote={1} />}
				<group position={[0, corpsY, 0]} rotation={[rad(e.avance ?? 0), 0, rad(sway * 0.4)]}>
					<mesh geometry={SPH} material={mc} position={[0, 2.2, 0]} scale={[2.4, 3.1 * souffle, 2.0]} castShadow receiveShadow />
					{TOUFFES.map((f, i) => <mesh key={i} geometry={SPH} material={mc} position={[f.x, f.y + Math.sin(t * 2 + f.p) * 0.05 * vie, f.z]} scale={f.s} castShadow />)}
					<Bras cote={-1} a={brasD as [number, number]} tient={e.tient} />
					<Bras cote={1} a={brasG as [number, number]} tient={e.tient === "biscuits" ? undefined : undefined} />
					<group position={[0, 4.0, 0]} rotation={[0, rad(e.regard ?? 0), rad((e.penche ?? 0) + sway * 0.6)]}>
						<mesh geometry={SPH} material={mc} position={[0, hY, 0]} scale={[2.2, 1.8, 1.9]} castShadow />
						{[-1, 1].map((c) => <mesh key={c} geometry={SPH} material={mc} position={[1.3 * c, hY + 1.55, -0.2]} scale={[0.45, 0.7, 0.4]} rotation={[0, 0, rad(-25 * c)]} castShadow />)}
						{leve >= 0.3 && oeil(-1)}{leve >= 0.3 && oeil(1)}
						{leve >= 0.3 && <mesh geometry={SPH} material={gorge} position={[0, mY, 1.52]} scale={[1.25, h, 0.42]} />}
						{leve >= 0.3 && dents.map((x, i) => <mesh key={"h" + i} geometry={CONE} material={dent} position={[x, mY + h * 0.82 - 0.13, zBord(x)]} rotation={[Math.PI, 0, 0]} scale={[0.13, 0.34, 0.1]} />)}
						{leve >= 0.3 && dents.map((x, i) => <mesh key={"b" + i} geometry={CONE} material={dent} position={[x + 0.13, mY - h * 0.82 + 0.13, zBord(x + 0.13)]} scale={[0.12, 0.3, 0.1]} />)}
						{(e.langue || b > 0.55) && (<group position={[0, mY - h * 0.45, e.langue ? 2.25 : 1.85]}>
							<mesh geometry={SPH} material={langue} scale={[0.55, 0.13, e.langue ? 0.95 : 0.6]} />
							{[-0.28, 0, 0.28].map((x, i) => <mesh key={i} geometry={CONE} material={dent} position={[x, 0.17, 0.2 + (i % 2) * 0.25]} scale={[0.09, 0.22, 0.09]} />)}
						</group>)}
					</group>
				</group>
			</group>
			{leve < 0.45 && [-1, 1].map((c) => <mesh key={c} geometry={SPH} material={blanc} position={[0.55 * c, 0.32, 1.0]} scale={[0.32, 0.36, 0.22]} />)}
		</group>
	);
};
/** Objet tenu par le cauchemar (posé au bout de sa main droite). */
const Tenu: React.FC<{quoi: EtatK["tient"]; t: number}> = ({quoi}) => {
	if (quoi === "verre") return (<group>
		<mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.42, 0.36, 1.2, 20, 1, true]} /><meshStandardMaterial color="#dff4ff" transparent opacity={0.45} roughness={0.1} side={THREE.DoubleSide} /></mesh>
		<mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.38, 0.35, 0.85, 20]} /><meshStandardMaterial color="#7fd0ff" emissive="#7fd0ff" emissiveIntensity={0.4} transparent opacity={0.75} /></mesh>
		<mesh material={mat("#ff5d8f", 0.4, 0.3)} position={[0.12, 1.15, 0]} rotation={[0, 0, rad(-12)]}><cylinderGeometry args={[0.06, 0.06, 1.7, 8]} /></mesh>
		<mesh material={mat("#ff5d8f", 0.4, 0.3)} position={[0.42, 1.95, 0]} rotation={[0, 0, rad(-70)]}><cylinderGeometry args={[0.06, 0.06, 0.5, 8]} /></mesh>
	</group>);
	if (quoi === "biscuits") return (<group>
		<mesh material={mat("#ffffff", 0.4)} position={[0, 0, 0]}><cylinderGeometry args={[1.0, 0.85, 0.12, 24]} /></mesh>
		{[[-0.35, 0.12, 0], [0.35, 0.12, 0.1], [0, 0.24, -0.25], [0, 0.12, 0.4]].map(([x, y, z], i) => <mesh key={i} material={mat("#d89a4e", 0.7, 0.15)} position={[x, y, z]} rotation={[0.2 * i, 0, 0.1]}><cylinderGeometry args={[0.36, 0.36, 0.12, 18]} /></mesh>)}
	</group>);
	if (quoi === "biscuit") return <mesh material={mat("#d89a4e", 0.7, 0.15)} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.4, 0.4, 0.13, 18]} /></mesh>;
	if (quoi === "chaussette") return (<group rotation={[0, 0, 0.3]}>
		<mesh geometry={rbox(0.5, 1.3, 0.4, 0.15)} material={mat("#9fb07a", 0.9)} position={[0, -0.5, 0]} />
		<mesh geometry={rbox(0.5, 0.4, 0.9, 0.15)} material={mat("#9fb07a", 0.9)} position={[0, -1.1, 0.25]} />
		<mesh geometry={rbox(0.52, 0.18, 0.42, 0.05)} material={mat("#c0453a", 0.8)} position={[0, -0.1, 0]} />
	</group>);
	if (quoi === "papier") return <Plaque pos={[0, 0.4, 0]} rot={[-10, 0, 0]} l={1.6} h={2.0} tex={affiche(["RÈGLEMENT", "INTÉRIEUR", "art. 1 … 214"], "#ffffff", "#1c1b22", 400, 500)} cle="reglement" ep={0.03} />;
	return null;
};
/** Petits nuages verts de mauvaise odeur qui montent en ondulant. */
export const Odeur: React.FC<{c: THREE.Vector3; t: number; n?: number}> = ({c, t, n = 7}) => (<group>
	{Array.from({length: n}, (_, i) => {
		const k = (t * 0.45 + i / n) % 1;
		return <mesh key={i} position={arr(c.clone().add(V(Math.sin(k * 9 + i) * 0.6, k * 3.2, Math.cos(i * 2) * 0.4)))} scale={0.28 + k * 0.35}>
			<sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#9be36a" emissive="#7bd04a" emissiveIntensity={0.7} transparent opacity={0.55 * (1 - k)} /></mesh>;
	})}
</group>);
/** Lettres Z qui montent (quelqu'un dort). */
export const Zzz: React.FC<{c: THREE.Vector3; t: number; rot?: number}> = ({c, t, rot = 0}) => (<group>
	{[0, 1, 2].map((i) => {const k = (t * 0.55 + i / 3) % 1; return <Plaque key={i} pos={arr(c.clone().add(V(k * 0.8, k * 2.2, 0)))} rot={[0, rot, 0]} l={0.45 + k * 0.35} h={0.45 + k * 0.35} tex={affiche(["Z"], "#e8f4ff", "#5b6fd6", 128, 128, false)} cle="z" ep={0.01} />;})}
</group>);

// ---------------------------------------------------------------- dessins lumineux des histoires
export type Histoire = "chevalier" | "poule" | "cheval" | "epee" | "poulailler" | "dragon" | "sorciere" | "fuite";
const dessinHistoire = (q: Histoire) => toile(`hist-${q}`, 512, 512, (g) => {
	g.clearRect(0, 0, 512, 512);
	g.strokeStyle = "#fff6d0"; g.fillStyle = "#fff6d0"; g.lineWidth = 13; g.lineCap = g.lineJoin = "round";
	g.shadowColor = "#ffc94a"; g.shadowBlur = 26;
	const l = (pts: number[][]) => {g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();};
	const o = (x: number, y: number, r: number, f = false) => {g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (f) g.fill(); else g.stroke();};
	const poule = (x: number, y: number, s: number) => {
		g.save(); g.translate(x, y); g.scale(s, s);
		o(0, 0, 60); o(50, -55, 32); l([[78, -58], [108, -48], [78, -40]]); l([[38, -88], [48, -108], [58, -88], [68, -104], [72, -84]]);
		o(56, -60, 5, true); l([[-60, -10], [-100, -40], [-80, 0], [-104, 10]]); l([[-15, 58], [-20, 100]]); l([[15, 58], [20, 100]]);
		g.restore();
	};
	const chevalier = (x: number, y: number, s: number, peur = true) => {
		g.save(); g.translate(x, y); g.scale(s, s);
		g.strokeRect(-45, -170, 90, 85); l([[-45, -130], [45, -130]]); l([[0, -170], [10, -205], [40, -215]]);
		g.strokeRect(-55, -80, 110, 120); l([[-30, 40], [-40, 140]]); l([[30, 40], [40, 140]]);
		if (peur) {l([[55, -60], [110, -110], [130, -170]]); l([[118, -150], [145, -140]]); o(-75, -150, 8, true); o(-85, -120, 6, true); l([[-60, -60], [-110, -20]]);}
		else {l([[55, -60], [120, -60]]); l([[-55, -60], [-110, -20]]);}
		g.restore();
	};
	if (q === "chevalier") chevalier(256, 300, 1.15);
	else if (q === "poule") poule(256, 280, 1.6);
	else if (q === "fuite") {chevalier(160, 300, 0.95); poule(380, 330, 0.9); l([[30, 250], [60, 250]]); l([[20, 300], [60, 300]]); l([[30, 350], [60, 350]]);}
	else if (q === "epee") {l([[256, 60], [256, 380]]); l([[200, 380], [312, 380]]); l([[256, 380], [256, 460]]); o(256, 470, 14, true); l([[236, 80], [256, 50], [276, 80]]);}
	else if (q === "cheval") {
		l([[110, 260], [330, 260], [380, 170], [440, 160], [450, 210], [400, 230], [370, 300], [330, 320], [140, 320], [110, 260]]);
		l([[150, 320], [140, 430]]); l([[200, 320], [210, 430]]); l([[300, 320], [290, 430]]); l([[340, 315], [350, 430]]);
		l([[110, 270], [60, 330]]); l([[390, 165], [400, 120], [415, 165]]); o(420, 185, 6, true);
	} else if (q === "poulailler") {
		l([[110, 440], [110, 250], [256, 130], [402, 250], [402, 440], [110, 440]]); g.strokeRect(220, 330, 72, 110);
		[[160, 290], [350, 290], [256, 230]].forEach(([x, y]) => {o(x, y, 22); l([[x + 20, y - 5], [x + 36, y + 2], [x + 20, y + 8]]);});
	} else if (q === "dragon") {
		l([[80, 360], [180, 250], [300, 250], [360, 190], [430, 190], [450, 240], [380, 260], [330, 320], [200, 340], [80, 360]]);
		l([[220, 250], [250, 150], [300, 230]]); l([[250, 340], [240, 420]]); l([[300, 330], [310, 420]]); o(410, 210, 7, true);
		g.font = `900 46px ${ECRIT}`; g.shadowBlur = 18; g.fillText("ATCHOUM !", 230, 110);
		l([[460, 230], [490, 215]]); l([[462, 245], [496, 250]]);
	} else if (q === "sorciere") {
		l([[60, 380], [450, 300]]); l([[420, 306], [470, 270]]); l([[420, 306], [480, 300]]); l([[420, 306], [470, 335]]);
		g.strokeRect(200, 230, 80, 90); o(240, 195, 34); l([[190, 168], [240, 70], [290, 168]]); l([[170, 168], [310, 168]]);
		l([[200, 120], [160, 110]]); [[300, 200], [325, 195], [350, 205]].forEach(([x, y], i) => l([[x, y], [x + 10, y - 12 - i * 3], [x + 20, y]]));
		g.font = `900 40px ${ECRIT}`; g.shadowBlur = 14; g.fillText("BEURK", 320, 150);
	}
});
const matsDessin = new Map<string, THREE.Material>();
/** Un dessin d'histoire qui flotte dans l'air et éclaire un peu autour de lui. k : apparition (0 → 1). */
export const Dessin: React.FC<{q: Histoire; pos: THREE.Vector3; rot?: number; k: number; t: number; taille?: number; lumiere?: boolean}> = ({q, pos, rot = 0, k, t, taille = 2.6, lumiere = true}) => {
	if (k <= 0) return null;
	let m = matsDessin.get(q) as THREE.MeshBasicMaterial | undefined;
	if (!m) {m = new THREE.MeshBasicMaterial({map: dessinHistoire(q), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, color: "#ffe9a8"}); matsDessin.set(q, m);}
	const a = doux(Math.min(1, k));
	return (<group position={arr(pos.clone().add(V(0, Math.sin(t * 1.6 + pos.x) * 0.12, 0)))} rotation={[0, rad(rot), Math.sin(t * 1.1 + pos.z) * 0.05]} scale={taille * (0.6 + 0.4 * a)}>
		<mesh material={m}><planeGeometry args={[1, 1]} /></mesh>
		{lumiere && <pointLight color="#ffd27a" intensity={7 * a} distance={9} decay={1.6} position={[0, 0, 0.3]} />}
	</group>);
};

// ---------------------------------------------------------------- objets de la chambre
/** La veilleuse en forme de lapin. */
export const Lapin: React.FC<{pos: THREE.Vector3; allume: boolean; s?: number; rot?: number; lumiere?: boolean}> = ({pos, allume, s = 1, rot = 0, lumiere = true}) => {
	const corps = allume ? mat("#fff0d0", 0.5, 1.1) : mat("#d6d0c8", 0.8);
	return (<group position={arr(pos)} rotation={[0, rad(rot), 0]} scale={s}>
		<mesh material={mat("#ff8fb1", 0.6)} position={[0, 0.12, 0]}><cylinderGeometry args={[0.6, 0.65, 0.24, 24]} /></mesh>
		<mesh material={mat("#ffffff", 0.4)} position={[0.35, 0.16, 0.42]}><cylinderGeometry args={[0.09, 0.09, 0.1, 12]} /></mesh>
		<mesh geometry={SPH} material={corps} position={[0, 0.68, 0]} scale={[0.5, 0.46, 0.44]} />
		<mesh geometry={SPH} material={corps} position={[0, 1.28, 0.05]} scale={0.36} />
		{[-1, 1].map((c) => <group key={c} position={[0.16 * c, 1.6, 0]} rotation={[0, 0, rad(-14 * c)]}>
			<mesh geometry={CAPS} material={corps} position={[0, 0.34, 0]} scale={[0.12, 0.3, 0.09]} />
			<mesh geometry={CAPS} material={mat("#ffb3c8", 0.6, allume ? 0.4 : 0)} position={[0, 0.34, 0.05]} scale={[0.06, 0.22, 0.06]} />
		</group>)}
		{[-1, 1].map((c) => <mesh key={c} geometry={SPH} material={noir} position={[0.13 * c, 1.34, 0.36]} scale={0.045} />)}
		<mesh geometry={SPH} material={mat("#ff6f9c", 0.5)} position={[0, 1.24, 0.4]} scale={0.05} />
		{allume && lumiere && <pointLight color="#ffc47a" intensity={34} distance={15} decay={1.5} position={[0, 1.1, 0.8]} />}
	</group>);
};
/** Prise murale, fil et fiche du lapin. `branche` : fiche dans la prise ; sinon elle traîne par terre. */
export const Fil: React.FC<{lapin: THREE.Vector3; prise: THREE.Vector3; branche: boolean}> = ({lapin, prise, branche}) => {
	const fin = branche ? prise.clone().add(V(0, 0, 0.35)) : prise.clone().add(V(1.1, -0.55, 1.5));
	const geo = useMemo(() => {
		const c = new THREE.CatmullRomCurve3([lapin.clone().add(V(0, 0.12, -0.55)), lapin.clone().add(V(0, -0.5, -0.95)), V(lapin.x, 0.07, lapin.z - 1.2),
			V(lapin.x + 0.2, 0.07, prise.z + 1.4), branche ? V(prise.x, 0.25, prise.z + 0.6) : V(fin.x - 0.4, 0.07, fin.z + 0.2), fin]);
		return new THREE.TubeGeometry(c, 60, 0.05, 8, false);
	}, [lapin.x, lapin.y, lapin.z, prise.x, prise.y, prise.z, branche]);
	return (<group>
		<mesh geometry={geo} material={mat("#f4f4f0", 0.5)} />
		<group position={arr(prise)}>
			<mesh geometry={rbox(0.9, 0.9, 0.12, 0.06)} material={mat("#ffffff", 0.4)} />
			{[-0.16, 0.16].map((x) => <mesh key={x} material={noir} position={[x, 0, 0.065]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.02, 10]} /></mesh>)}
		</group>
		<group position={arr(fin)} rotation={branche ? [0, 0, 0] : [rad(-90), 0, rad(35)]}>
			<mesh geometry={rbox(0.42, 0.42, 0.5, 0.08)} material={mat("#ffffff", 0.4)} position={[0, 0, 0.05]} />
			{!branche && [-0.16, 0.16].map((x) => <mesh key={x} material={mat("#c0c4cc", 0.25)} position={[x, 0, -0.38]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.36, 10]} /></mesh>)}
		</group>
	</group>);
};
const ecranTel = (etat: "1" | "torche" | "noir") => toile(`tel-${etat}`, 300, 560, (g) => {
	g.fillStyle = etat === "torche" ? "#fffbe8" : "#05060a"; g.fillRect(0, 0, 300, 560);
	if (etat === "1") {
		g.strokeStyle = "#ff3b3b"; g.lineWidth = 12; g.strokeRect(60, 200, 160, 80); g.fillStyle = "#ff3b3b"; g.fillRect(220, 222, 18, 36); g.fillRect(70, 210, 14, 60);
		g.font = `900 96px ${ECRIT}`; g.textAlign = "center"; g.fillText("1 %", 150, 400);
	}
});
/** Le téléphone de Lucas (écran : batterie à 1 %, lampe torche, éteint). */
export const Telephone: React.FC<{pos: THREE.Vector3; rot?: V3; etat: "1" | "torche" | "noir"}> = ({pos, rot = [0, 0, 0], etat}) => (
	<group position={arr(pos)} rotation={rot.map(rad) as V3}>
		<mesh geometry={rbox(0.62, 1.15, 0.09, 0.07)} material={mat("#1c1b22", 0.4)} />
		<mesh position={[0, 0, 0.05]}><planeGeometry args={[0.54, 1.02]} /><meshBasicMaterial map={ecranTel(etat)} toneMapped={false} /></mesh>
		{etat === "torche" && <pointLight color="#ffffff" intensity={60} distance={18} decay={1.4} position={[0, 0, 0.8]} />}
	</group>
);
/** Le livre « Il était une fois ». */
export const Livre: React.FC<{pos: THREE.Vector3; rot?: V3; ouvert?: boolean}> = ({pos, rot = [0, 0, 0], ouvert}) => (
	<group position={arr(pos)} rotation={rot.map(rad) as V3}>
		{ouvert ? (<>
			{[-1, 1].map((c) => <mesh key={c} geometry={rbox(0.95, 1.3, 0.06, 0.02)} material={mat("#5c5a66", 0.9)} position={[0.48 * c, 0, 0]} rotation={[0, rad(-12 * c), 0]} />)}
			<mesh geometry={rbox(2.0, 1.4, 0.04, 0.02)} material={mat("#ff9a3c", 0.7)} position={[0, 0, -0.06]} />
		</>) : (<>
			<mesh geometry={rbox(1.4, 1.8, 0.3, 0.05)} material={mat("#ff9a3c", 0.7)} />
			<Plaque pos={[0, 0.05, 0.16]} l={1.2} h={1.2} tex={affiche(["IL ÉTAIT", "UNE FOIS"], "#ff9a3c", "#ffffff", 320, 320, false)} cle="livre-k" ep={0.01} />
		</>)}
	</group>
);
const matFaisceau = new THREE.MeshBasicMaterial({color: "#fff3b0", transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false});
/** Lampe frontale posée sur une tête (centre de la tête, rotation de la tête en degrés). */
export const Frontale: React.FC<{tete: THREE.Vector3; rot: V3; allume: number; taille?: number}> = ({tete, rot, allume, taille = 1}) => (
	<group position={arr(tete)} rotation={rot.map(rad) as V3} scale={taille}>
		<mesh geometry={rbox(1.44, 0.2, 1.4, 0.08)} material={mat("#2a2d36", 0.6)} position={[0, 0.3, 0]} />
		<mesh geometry={rbox(0.55, 0.4, 0.3, 0.08)} material={mat("#ffd23a", 0.5)} position={[0, 0.32, 0.74]} />
		<mesh position={[0, 0.32, 0.9]}><circleGeometry args={[0.15, 18]} /><meshBasicMaterial color={allume > 0 ? "#ffffff" : "#555"} toneMapped={false} /></mesh>
		{allume > 0 && (<>
			<mesh material={matFaisceau} position={[0, 0.32, 0.9 + 3.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 1]}><coneGeometry args={[1.5, 7.2, 24, 1, true]} /></mesh>
			<pointLight color="#fff1c0" intensity={24 * allume} distance={12} decay={1.4} position={[0, 0.32, 2.2]} />
		</>)}
	</group>
);

// ---------------------------------------------------------------- lieux
export const CH = (x: number, z: number, y = 0) => V(CHAMBRE[0] + x, y, z);
export const RUE: V3 = [1200, 0, 0], COULOIR: V3 = [1300, 0, 0], SALON: V3 = [1100, 0, 0], CH_PRINC: V3 = [1000, 0, 0], CH_HUGO: V3 = [1400, 0, 0], CH_BOUL: V3 = [1500, 0, 0], CH_JUM: V3 = [1600, 0, 0];
const en = (o: V3) => (x: number, z: number, y = 0) => V(o[0] + x, y, z);
export const RU = en(RUE), CO = en(COULOIR), SA = en(SALON), PR = en(CH_PRINC), HU = en(CH_HUGO), BO = en(CH_BOUL), JU = en(CH_JUM);
// chambre de Lucas et Clémence : lit de Lucas à x = -5.5, de Clémence à x = 5.5 (de z = -6.2 à 2.2)
export const LAPIN = CH(2.3, -5.4, 1.85), PRISE = CH(2.3, -8.93, 0.75);
export const CLEM_ASSISE = CH(5.5, -3.0, 0.55), CLEM_COUCHEE = CH(5.5, -1.35, 2.45), LUC_COUCHE = CH(-5.5, -1.35, 2.45);
export const ARMOIRE = CH(9.0, -8.05), PORTE = CH(10.9, 5.6);
export type EtatChambre = {lampe?: boolean; lapin?: boolean; branche?: boolean; heure?: string; flash?: number; porte?: number};
export const ChambreK: React.FC<EtatChambre & {fenetre: "jour" | "nuit"}> = ({fenetre, lampe = false, lapin = false, branche = true, heure = "", flash = 0, porte = 0}) => (<>
	<Piece origine={CHAMBRE} l={22} p={18} mur={papierPeint("#bfe3f5", "#d9f0fb")} murCle="pp-chambre" sol={parquet()} solCle="parquet" fenetre={fenetre}>
		<Lit pos={[-5.5, 0, -2]} couleur="#7b61e8" />
		<Lit pos={[5.5, 0, -2]} couleur="#ff8fb1" />
		<Table pos={[-1.2, 0, -7.4]} l={4.0} p={2.4} h={2.6} couleur="#e0b27c" />
		<Lampe pos={[-0.2, 2.75, -7.6]} allumee={lampe} />
		<Plaque pos={[-2.2, 2.86, -7.1]} rot={[-90, 0, 0]} l={1.6} h={0.8} tex={feutres()} cle="feutres" ep={0.04} />
		<Plaque pos={[-4.2, 6.6, -8.9]} l={2.8} h={2.2} tex={affiche(["★", "LUCAS"], "#ffd23a", "#3a2a8a", 600, 420)} cle="poster" />
		<Plaque pos={[4.6, 6.8, -8.9]} l={2.6} h={2.2} tex={affiche(["♥", "CLÉMENCE"], "#ff8fb1", "#ffffff", 500, 400)} cle="clem-mur-k" />
		{/* table de nuit de Clémence (le lapin), réveil de Lucas */}
		<mesh geometry={rbox(1.6, 1.8, 1.6, 0.08)} material={mat("#e0b27c", 0.7)} position={[2.3, 0.9, -5.4]} castShadow receiveShadow />
		<group position={[-9.2, 2.2, -5.5]}>
			<mesh geometry={rbox(1.6, 2.2, 1.6, 0.08)} material={mat("#e0b27c", 0.7)} position={[0, -1.1, 0]} castShadow />
			<mesh geometry={rbox(1.3, 0.8, 0.4, 0.06)} material={mat("#1c1b22", 0.4)} position={[0, 0.45, 0]} rotation={[rad(-15), 0, 0]} />
			{heure && <Plaque pos={[0, 0.48, 0.2]} rot={[-15, 0, 0]} l={1.2} h={0.7} tex={affiche([heure], "#1c1b22", "#ff4a4a", 400, 240, false)} cle={"rev" + heure} ep={0.01} emis={0.7} />}
		</group>
		{/* armoire */}
		<group position={[9.0, 0, -8.05]}>
			<mesh geometry={rbox(3.4, 7.6, 1.8, 0.12)} material={mat("#a06a3e", 0.75)} position={[0, 3.8, 0]} castShadow receiveShadow />
			<mesh geometry={rbox(0.06, 7.0, 0.06, 0.02)} material={mat("#6a4428", 0.8)} position={[0, 3.9, 0.92]} />
			{[-0.3, 0.3].map((x) => <mesh key={x} geometry={SPH} material={mat("#e5b94a", 0.3)} position={[x, 3.9, 0.98]} scale={0.12} />)}
		</group>
		{/* porte (mur de droite), avec un jour en bas */}
		<group position={[10.9, 0, 5.6]} rotation={[0, rad(-90), 0]}>
			<mesh geometry={rbox(3.8, 7.4, 0.2, 0.06)} material={mat("#ffffff", 0.6)} position={[0, 3.7, 0]} />
			<group position={[-1.6, 0, 0.12]} rotation={[0, rad(porte), 0]}>
				<mesh geometry={rbox(3.2, 6.7, 0.18, 0.05)} material={mat("#c99b68", 0.7)} position={[1.6, 3.75, 0]} castShadow />
				<mesh geometry={SPH} material={mat("#e5b94a", 0.3)} position={[2.8, 3.4, 0.15]} scale={0.14} />
			</group>
			<mesh position={[0, 0.2, 0.05]}><planeGeometry args={[3.2, 0.4]} /><meshBasicMaterial color="#05050a" /></mesh>
		</group>
		{flash > 0 && <mesh position={[-10.75, 5.6, -3]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[3.8, 3.4]} /><meshBasicMaterial color="#eef3ff" toneMapped={false} transparent opacity={flash} /></mesh>}
	</Piece>
	<Lapin pos={LAPIN} allume={lapin} rot={-30} />
	<Fil lapin={LAPIN} prise={PRISE} branche={branche} />
</>);
const nuit = (f: "jour" | "nuit") => f;
/** Pièce simple pour les gags (sans plafond, fenêtre de nuit). */
const PieceGag: React.FC<{o: V3; mur: string; motif: string; fenetre: "jour" | "nuit"; children?: React.ReactNode}> = ({o, mur, motif, fenetre, children}) => (
	<Piece origine={o} l={20} p={16} mur={papierPeint(mur, motif)} murCle={`pp-${mur}`} sol={parquet()} solCle="parquet" fenetre={nuit(fenetre)}>{children}</Piece>
);
/** Lampadaire de rue (allumé ou non) ; `vole` : il ne reste que le socle. */
export const Reverbere: React.FC<{pos: THREE.Vector3; on: number; vole?: boolean}> = ({pos, on, vole}) => (
	<group position={arr(pos)}>
		<mesh material={mat("#2c3340", 0.4)} position={[0, 0.25, 0]}><cylinderGeometry args={[0.35, 0.42, 0.5, 10]} /></mesh>
		{!vole && (<>
			<mesh material={mat("#2c3340", 0.4)} position={[0, 3, 0]} castShadow><cylinderGeometry args={[0.12, 0.18, 6, 10]} /></mesh>
			<mesh geometry={rbox(0.7, 0.9, 0.7, 0.12)} material={on > 0.5 ? mat("#ffe9a8", 0.3, 1.6) : mat("#6f6a5a", 0.5)} position={[0, 6.3, 0]} />
			<mesh material={mat("#2c3340", 0.4)} position={[0, 6.95, 0]}><coneGeometry args={[0.6, 0.45, 4]} /></mesh>
		</>)}
		<pointLight color="#ffd08a" intensity={vole ? 0 : 55 * on} distance={16} decay={1.5} position={[0, 5.9, 0.6]} />
	</group>
);
export const SalonDecor: React.FC<{fenetre: "jour" | "nuit"}> = ({fenetre}) => (
	<PieceGag o={SALON} mur="#f2d9b8" motif="#e8c99c" fenetre={fenetre}>
		<mesh geometry={rbox(9, 0.1, 6, 0.04)} material={mat("#c0453a", 0.9)} position={[0, 0.05, 0.5]} receiveShadow />
		<Plaque pos={[-5, 6.8, -7.85]} l={3.4} h={2.4} tex={affiche(["ALLEZ", "LES BLEUS"], "#2f5aa8", "#ffffff", 600, 420)} cle="bleus" />
	</PieceGag>
);
/** Fauteuil (assise à 1.9 de haut), tourné vers `lacet`. */
export const Fauteuil: React.FC<{pos: THREE.Vector3; lacet: number; couleur?: string}> = ({pos, lacet, couleur = "#7a5a9a"}) => (
	<group position={arr(pos)} rotation={[0, rad(lacet), 0]}>
		<mesh geometry={rbox(3.0, 1.4, 2.8, 0.25)} material={mat(couleur, 0.9)} position={[0, 0.9, 0.1]} castShadow receiveShadow />
		<mesh geometry={rbox(3.0, 3.2, 0.8, 0.3)} material={mat(couleur, 0.9)} position={[0, 2.4, -1.2]} castShadow />
		{[-1, 1].map((c) => <mesh key={c} geometry={rbox(0.6, 1.0, 2.8, 0.2)} material={mat(couleur, 0.9)} position={[1.5 * c, 2.0, 0.1]} castShadow />)}
	</group>
);
const ecranTv = (etat: "foot" | "noir" | "mitemps") => toile(`tv-${etat}`, 640, 400, (g) => {
	if (etat === "noir") {g.fillStyle = "#07080c"; g.fillRect(0, 0, 640, 400); return;}
	g.fillStyle = "#3fae4f"; g.fillRect(0, 0, 640, 400);
	g.fillStyle = "#4cbf5c"; for (let x = 0; x < 640; x += 80) g.fillRect(x, 0, 40, 400);
	g.strokeStyle = "#ffffff"; g.lineWidth = 6; g.strokeRect(20, 20, 600, 360); g.beginPath(); g.moveTo(320, 20); g.lineTo(320, 380); g.stroke(); g.beginPath(); g.arc(320, 200, 60, 0, 7); g.stroke();
	[[200, 150, "#2f5aa8"], [260, 260, "#2f5aa8"], [420, 180, "#e8473c"], [470, 290, "#e8473c"], [350, 120, "#2f5aa8"]].forEach(([x, y, c]) => {g.fillStyle = c as string; g.beginPath(); g.arc(x as number, y as number, 16, 0, 7); g.fill();});
	g.fillStyle = "#ffffff"; g.beginPath(); g.arc(330, 220, 8, 0, 7); g.fill();
	g.fillStyle = "rgba(10,10,30,0.85)"; g.fillRect(20, 20, etat === "mitemps" ? 300 : 210, 56); g.fillStyle = "#ffffff"; g.font = `900 38px ${ECRIT}`; g.fillText(etat === "mitemps" ? "MI-TEMPS 1-1" : "FRA 1-1 ITA", 34, 62);
});
/** Télévision sur son meuble (écran : match, mi-temps, éteinte). */
export const Tele: React.FC<{pos: THREE.Vector3; lacet: number; etat: "foot" | "noir" | "mitemps"}> = ({pos, lacet, etat}) => (
	<group position={arr(pos)} rotation={[0, rad(lacet), 0]}>
		<mesh geometry={rbox(4.0, 1.6, 1.6, 0.1)} material={mat("#6a4428", 0.7)} position={[0, 0.8, 0]} castShadow receiveShadow />
		<mesh geometry={rbox(4.6, 2.9, 0.3, 0.08)} material={mat("#1c1b22", 0.4)} position={[0, 3.2, 0]} castShadow />
		<mesh position={[0, 3.2, 0.16]}><planeGeometry args={[4.3, 2.6]} /><meshBasicMaterial map={ecranTv(etat)} toneMapped={false} /></mesh>
		<pointLight color="#bfe0ff" intensity={etat === "noir" ? 0 : 38} distance={14} decay={1.5} position={[0, 3.2, 1.6]} />
	</group>
);
export const PrincipalDecor: React.FC<{fenetre: "jour" | "nuit"}> = ({fenetre}) => (
	<PieceGag o={CH_PRINC} mur="#dfe6ee" motif="#cfd8e3" fenetre={fenetre}>
		<Lit pos={[0, 0, -3]} couleur="#3a4a8a" />
		<Plaque pos={[-4.8, 6.6, -7.85]} l={3.6} h={2.6} tex={affiche(["RÈGLEMENT", "INTÉRIEUR", "art. 1 à 214"], "#ffffff", "#c0392b", 600, 440)} cle="regl-mur" />
	</PieceGag>
);
export const HugoDecor: React.FC<{fenetre: "jour" | "nuit"}> = ({fenetre}) => (
	<PieceGag o={CH_HUGO} mur="#e9d6f4" motif="#dcc4ec" fenetre={fenetre}>
		<Lit pos={[0, 0, -2]} couleur="#d6403a" />
		<mesh geometry={rbox(1.6, 1.8, 1.6, 0.08)} material={mat("#e0b27c", 0.7)} position={[3.3, 0.9, -5.4]} castShadow receiveShadow />
		<Plaque pos={[-4.6, 6.6, -7.85]} l={3.0} h={2.2} tex={affiche(["HUGO", "★★★"], "#d6403a", "#ffffff", 500, 360)} cle="hugo-mur" />
	</PieceGag>
);
export const BoulangerDecor: React.FC<{fenetre: "jour" | "nuit"}> = ({fenetre}) => (
	<PieceGag o={CH_BOUL} mur="#fff0d6" motif="#f6e2be" fenetre={fenetre}>
		<Lit pos={[0, 0, -2]} couleur="#7fb8e8" />
		<mesh geometry={rbox(1.6, 1.8, 1.6, 0.08)} material={mat("#e0b27c", 0.7)} position={[-3.6, 0.9, -5.4]} castShadow receiveShadow />
		<Plaque pos={[4.6, 6.6, -7.85]} l={3.2} h={2.2} tex={affiche(["PAIN", "FRAIS"], "#ffe7b3", "#c0453a", 500, 340)} cle="pain-mur" />
	</PieceGag>
);
export const JumellesDecor: React.FC<{fenetre: "jour" | "nuit"}> = ({fenetre}) => (
	<PieceGag o={CH_JUM} mur="#ffe0ec" motif="#ffcadd" fenetre={fenetre}>
		<Lit pos={[-5.5, 0, -2.5]} couleur="#ffd23a" />
		<Lit pos={[5.5, 0, -2.5]} couleur="#ffd23a" />
		<Plaque pos={[0, 6.8, -7.85]} l={4.6} h={2.2} tex={affiche(["♪ KARAOKÉ ♪"], "#b98bff", "#ffffff", 700, 330)} cle="karaoke" />
	</PieceGag>
);
export const CouloirDecor: React.FC<{lumiere: boolean}> = ({lumiere}) => (
	<Piece origine={COULOIR} l={18} p={12} mur={papierPeint("#e8d9c0", "#dccbb0")} murCle="pp-couloir" sol={carrelage("#d8c8b0", "#cbb89c")} solCle="sol-couloir">
		{[-4.5, 4.5].map((x, i) => (<group key={x} position={[x, 0, -5.88]}>
			<mesh geometry={rbox(3.8, 7.4, 0.2, 0.06)} material={mat("#ffffff", 0.6)} position={[0, 3.7, 0]} />
			<mesh geometry={rbox(3.2, 6.6, 0.18, 0.05)} material={mat(i ? "#8fb0d8" : "#c99b68", 0.7)} position={[0, 3.75, 0.12]} castShadow />
			<mesh geometry={SPH} material={mat("#e5b94a", 0.3)} position={[1.2, 3.4, 0.28]} scale={0.14} />
			<mesh position={[0, 0.22, 0.13]}><planeGeometry args={[3.2, 0.42]} /><meshBasicMaterial color={lumiere && i === 0 ? "#ffd27a" : "#07070c"} toneMapped={false} /></mesh>
			{lumiere && i === 0 && (<>
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.3]}><planeGeometry args={[3.4, 2.4]} /><meshBasicMaterial color="#ffc46a" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
				<pointLight color="#ffc46a" intensity={22} distance={7} decay={1.6} position={[0, 0.4, 0.8]} />
			</>)}
			{i === 0 && <Plaque pos={[0, 5.6, 0.25]} l={1.6} h={0.9} tex={affiche(["🐰 DODO"], "#ffffff", "#ff6f9c", 360, 200)} cle="porte-dodo" ep={0.03} />}
		</group>))}
		<Plaque pos={[0, 6.4, -5.85]} l={2.4} h={1.8} tex={affiche(["☾"], "#1d2a5c", "#fff6c8", 300, 220)} cle="couloir-lune" ep={0.05} />
	</Piece>
);
// ---------------------------------------------------------------- la rue de nuit (fenêtres qui s'éteignent)
const MAISONS = [
	{x: -26, h: 10, c: "#c7d7ff", toit: "#e2885a", porte: "#3d63b8", volets: "#ffffff"},
	{x: -13, h: 11.5, c: "#ffd9a8", toit: "#7a5cc7", porte: "#c0453a"},
	{x: 0, h: 10.5, c: "#b9e3c9", toit: "#d85f4f", porte: "#4f9d6b", volets: "#4f9d6b"},
	{x: 13, h: 12, c: "#f4b6c9", toit: "#4f9d6b", porte: "#5b6fd6"},
	{x: 26, h: 10.2, c: "#ffe78c", toit: "#5c86d6", porte: "#d0594a", volets: "#3d63b8"},
];
export const FENETRES = MAISONS.flatMap((m, i) => [[-2.75, 2.9], [2.75, 2.9], [-2.75, 8.0], [2.75, 8.0]].map(([x, y], j) => ({x: m.x + x, y, i: i * 4 + j, maison: i})));
const vitreOn = new THREE.MeshBasicMaterial({color: "#ffd27a", toneMapped: false});
const vitreOff = new THREE.MeshBasicMaterial({color: "#141a33"});
export type EtatRue = {fenetres?: number; lampes?: number; vole?: boolean; pluie?: boolean; flash?: number; eteintes?: number[]; etoiles?: boolean};
const etoiles = (() => {
	const p = new Float32Array(240 * 3);
	for (let i = 0; i < 240; i++) {const a = rnd(i, 1) * Math.PI - Math.PI / 2 - 0.3, h = 0.12 + rnd(i, 2) * 0.6; p[i * 3] = Math.sin(a) * 250; p[i * 3 + 1] = h * 200; p[i * 3 + 2] = -Math.cos(a) * 250;}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g;
})();
const eclairTex = () => toile("eclair", 256, 512, (g) => {
	g.clearRect(0, 0, 256, 512); g.strokeStyle = "#f4f6ff"; g.lineWidth = 10; g.shadowColor = "#bcd0ff"; g.shadowBlur = 30; g.lineJoin = "round";
	g.beginPath(); [[140, 0], [110, 120], [150, 150], [90, 300], [130, 320], [70, 512]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
});
export const RueDecor: React.FC<{e: EtatRue; t: number; jour?: boolean}> = ({e, t, jour}) => {
	const nf = e.fenetres ?? 1, nl = e.lampes ?? 1;
	return (<group position={RUE}>
		<mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 120]} /><meshStandardMaterial color="#3a3f4c" roughness={0.9} /></mesh>
		<mesh geometry={rbox(80, 0.3, 4, 0.08)} material={mat("#b8b2a6", 0.9)} position={[0, 0.15, -6]} receiveShadow />
		{[-30, -18, -6, 6, 18, 30].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, 2]} material={mat("#e8e4d8", 0.6)}><planeGeometry args={[5, 0.35]} /></mesh>)}
		{MAISONS.map((m, i) => <Maison key={i} pos={[m.x, 0, -8]} l={11} h={m.h} p={8} couleur={m.c} toit={m.toit} etages={2} porte={m.porte} volets={m.volets} />)}
		{FENETRES.map((f) => <mesh key={f.i} position={[f.x, f.y, -8 + 0.28]} material={f.i / FENETRES.length < nf && !jour && !(e.eteintes ?? []).includes(f.i) ? vitreOn : vitreOff}><planeGeometry args={[1.5, 2.0]} /></mesh>)}
		{[-19.5, -6.5, 6.5, 19.5].map((x, i) => <Reverbere key={x} pos={V(x, 0, -4.8)} on={jour ? 0 : (i / 4 < nl ? 1 : 0)} vole={e.vole && i === 2} />)}
		{!jour && e.etoiles !== false && <points geometry={etoiles} position={[0, 0, -40]}><pointsMaterial color="#ffffff" size={2} sizeAttenuation={false} /></points>}
		{!jour && e.etoiles !== false && <mesh position={[38, 52, -150]}><circleGeometry args={[7, 32]} /><meshBasicMaterial color="#fff6c8" toneMapped={false} /></mesh>}
		{(e.flash ?? 0) > 0.2 && <mesh position={[-25, 45, -120]}><planeGeometry args={[18, 36]} /><meshBasicMaterial map={eclairTex()} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} opacity={e.flash} /></mesh>}
		{e.pluie && <Pluie t={t} />}
	</group>);
};
const matPluie = new THREE.MeshBasicMaterial({color: "#b8c8ff", transparent: true, opacity: 0.35, depthWrite: false});
const Pluie: React.FC<{t: number}> = ({t}) => (<group>
	{Array.from({length: 160}, (_, i) => {
		const y = 22 - (((t * 26 + rnd(i, 3) * 22) % 22));
		return <mesh key={i} material={matPluie} position={[(rnd(i, 1) - 0.5) * 70, y, -6 + rnd(i, 2) * 26]} rotation={[0, 0, 0.12]}><boxGeometry args={[0.04, 1.4, 0.04]} /></mesh>;
	})}
</group>);

// ---------------------------------------------------------------- ciel et lumières de nuit
const cielNuit = (k: number) => toile(`ciel-nuit-${k}`, 4, 512, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 512);
	d.addColorStop(0, k ? "#7a86c8" : "#070b24"); d.addColorStop(0.6, k ? "#9aa8e0" : "#1a2458"); d.addColorStop(1, k ? "#b8c4f0" : "#2c3a78");
	g.fillStyle = d; g.fillRect(0, 0, 4, 512);
});
const CielNuit: React.FC<{flash: number}> = ({flash}) => {
	const {scene} = useThree();
	scene.background = cielNuit(flash > 0.35 ? 1 : 0);
	scene.fog = new THREE.Fog("#141c44", 90, 300);
	return null;
};
const CielAube: React.FC = () => {
	const {scene} = useThree();
	scene.background = toile("ciel-aube", 4, 512, (g) => {const d = g.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, "#7fb6ff"); d.addColorStop(0.7, "#ffc8a0"); d.addColorStop(1, "#ffe2b8"); g.fillStyle = d; g.fillRect(0, 0, 4, 512);});
	scene.fog = new THREE.Fog("#ffd8b8", 120, 320);
	return null;
};
/** Clair de lune bleuté fort (par la fenêtre de gauche des pièces), ciel et sol bleus, et l'éclair. */
const LumNuit: React.FC<{cible: V3; lune: number; flash: number}> = ({cible, lune, flash}) => {
	const d = useMemo(() => {
		const l = new THREE.DirectionalLight("#a9bcff", 1);
		l.position.set(cible[0] - 32, 34, cible[2] + 14); l.target.position.set(...cible);
		l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
		const s = l.shadow.camera as THREE.OrthographicCamera; s.left = -40; s.right = 40; s.top = 40; s.bottom = -40; s.near = 1; s.far = 160;
		l.shadow.bias = -0.0004; l.shadow.normalBias = 0.03; return l;
	}, [cible]);
	d.intensity = lune + flash * 4;
	return (<>
		<primitive object={d} /><primitive object={d.target} />
		<hemisphereLight args={["#8c9cff", "#2a2450", 0.95 + flash * 2]} />
		<ambientLight color="#5a68c0" intensity={0.55 + flash * 1.5} />
		<directionalLight color="#c8b8ff" intensity={0.5} position={[cible[0] + 20, 18, cible[2] + 40]} />
	</>);
};

// ---------------------------------------------------------------- moteur d'épisode
export type LieuK = "chambre" | "rue" | "couloir" | "principal" | "salon" | "hugo" | "boulanger" | "jumelles" | "place";
export type Lum = "jour" | "nuit" | "panne" | "aube";
export type PlanK = {t: number; lieu: LieuK; lum: Lum; cam: (d: number, k: number, t: number) => Cam; jeu: (t: number, d: number, k: number) => React.ReactNode; r?: number;
	ch?: EtatChambre; rue?: (t: number) => EtatRue; couloirLumiere?: boolean; blanc?: number};
const CENTRES: Record<LieuK, V3> = {chambre: CHAMBRE, rue: RUE, couloir: COULOIR, principal: CH_PRINC, salon: SALON, hugo: CH_HUGO, boulanger: CH_BOUL, jumelles: CH_JUM, place: [0, 0, -4]};
export type Episode = {slug: string; plans: PlanK[]; fin: number; eclairs: number[]; emotion: number; couleurs: Record<string, string>;
	carton: React.ReactNode; sousCarton: string; mots: {mot: string; debut: number; fin: number}[];
	sons: {f: string; t: number; v: number}[]; coupe: [number, number, number]; flashs?: number[]};
export const flashA = (t: number, eclairs: number[]) => {
	let f = 0;
	for (const e of eclairs) {
		if (t >= e && t < e + 0.5) f = Math.max(f, Math.pow(1 - (t - e) / 0.5, 2) * (t - e < 0.08 || (t - e > 0.16 && t - e < 0.26) ? 1 : 0.45));
	}
	return f;
};
export const planA = (ep: Episode, t: number) => {
	let i = 0;
	for (let j = 0; j < ep.plans.length; j++) if (t >= ep.plans[j].t) i = j;
	const fin = i + 1 < ep.plans.length ? ep.plans[i + 1].t : ep.fin;
	return {i, k: k01(t, ep.plans[i].t, fin), d: t - ep.plans[i].t};
};
const Decor: React.FC<{plan: PlanK; t: number; flash: number}> = ({plan, t, flash}) => {
	const fen = plan.lum === "jour" || plan.lum === "aube" ? "jour" : "nuit";
	switch (plan.lieu) {
		case "chambre": return <ChambreK fenetre={fen} {...(plan.ch ?? {})} flash={fen === "nuit" ? flash : 0} />;
		case "rue": return <RueDecor e={{...(plan.rue ? plan.rue(t) : {}), flash}} t={t} jour={plan.lum === "jour"} />;
		case "couloir": return <CouloirDecor lumiere={!!plan.couloirLumiere} />;
		case "principal": return <PrincipalDecor fenetre={fen} />;
		case "salon": return <SalonDecor fenetre={fen} />;
		case "hugo": return <HugoDecor fenetre={fen} />;
		case "boulanger": return <BoulangerDecor fenetre={fen} />;
		case "jumelles": return <JumellesDecor fenetre={fen} />;
		default: return <Place />;
	}
};
const Scene: React.FC<{ep: Episode; t: number}> = ({ep, t}) => {
	const pret = usePret();
	const tt = Math.min(t, ep.fin - 0.01);
	const {i, k, d} = planA(ep, tt);
	const plan = ep.plans[i];
	const brut = plan.cam(d, k, tt), r = plan.r ?? 1.0;
	const cam: Cam = {...brut, pos: brut.cible.clone().add(brut.pos.clone().sub(brut.cible).multiplyScalar(r)), fov: brut.fov + 4};
	const sombre = plan.lum === "nuit" || plan.lum === "panne";
	const flash = sombre ? flashA(tt, ep.eclairs) : 0;
	razActeurs();
	return (<>
		{sombre ? <CielNuit flash={flash} /> : plan.lum === "aube" ? <CielAube /> : <Ciel />}
		{sombre ? <LumNuit cible={CENTRES[plan.lieu]} lune={plan.lum === "panne" ? 1.7 : 1.3} flash={flash} /> : <Lumieres cible={CENTRES[plan.lieu]} force={plan.lum === "aube" ? 0.85 : 1} />}
		{plan.lum === "aube" && <directionalLight color="#ffb070" intensity={1.2} position={[CENTRES[plan.lieu][0] - 30, 12, 30]} />}
		<Camera c={cam} />
		{sombre && <pointLight position={cam.pos.toArray()} color="#f2e4f4" intensity={1.15} decay={0} />}
		<Decor plan={plan} t={tt} flash={flash} />
		{pret && plan.jeu(tt, d, k)}
		<EffectComposer multisampling={0}>
			<N8AO aoRadius={1.6} intensity={sombre ? 1.4 : 2.2} distanceFalloff={0.6} quality="high" />
			<DepthOfField target={cam.cible} focalLength={0.05} bokehScale={cam.flou ?? 0} />
			<SMAA />
			<Vignette offset={0.35} darkness={sombre ? 0.45 : 0.35} />
		</EffectComposer>
	</>);
};
const norme = (s: string) => s.toLowerCase().replace(/[^a-zà-ÿ0-9%]/g, "");
const SousTitres: React.FC<{ep: Episode; f: number}> = ({ep, f}) => {
	const {fps} = useVideoConfig();
	const t = f / fps;
	let m: Episode["mots"][number] | null = null;
	for (const x of ep.mots) if (t >= x.debut - 0.03) m = x; else break;
	if (!m || t > m.fin + 0.6 || t > ep.fin) return null;
	const s = interpolate(spring({frame: Math.round((t - m.debut) * fps), fps, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.75, 1]);
	const c = t < ep.emotion ? ep.couleurs[norme(m.mot)] : undefined;
	return (<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: 1180}}>
		<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 98, lineHeight: 1, color: c ?? "#ffffff",
			WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{m.mot}</div>
	</AbsoluteFill>);
};
const Carton: React.FC<{ep: Episode; t: number}> = ({ep, t}) => {
	const {fps} = useVideoConfig();
	if (t < ep.fin) return null;
	const pop = spring({frame: Math.round((t - ep.fin) * fps), fps, config: {damping: 11, stiffness: 200, mass: 0.6}});
	return (<AbsoluteFill style={{justifyContent: "center", alignItems: "center", backgroundColor: "rgba(10,8,20,0.74)"}}>
		<div style={{transform: `scale(${interpolate(pop, [0, 1], [0.6, 1])})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 108, lineHeight: 1.12, color: "#ffffff",
			WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textAlign: "center", maxWidth: 980, textShadow: "0 8px 0 rgba(0,0,0,0.4)"}}>{ep.carton}</div>
		<div style={{position: "absolute", bottom: 330, fontFamily: "Outfit", fontWeight: 900, fontSize: 66, color: "#ffd93b", WebkitTextStroke: "10px #0d0d10", paintOrder: "stroke fill",
			opacity: interpolate(t - ep.fin, [0.5, 0.9], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>{ep.sousCarton}</div>
	</AbsoluteFill>);
};
const Toile: React.FC<{ep: Episode; t: number}> = ({ep, t}) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08}}>
		<Scene ep={ep} t={t} />
	</ThreeCanvas>
);
const Blanc: React.FC<{ep: Episode; t: number}> = ({ep, t}) => {
	const f = (ep.flashs ?? []).reduce((m, e) => Math.max(m, t >= e && t < e + 0.4 ? 1 - (t - e) / 0.4 : 0), 0);
	return f > 0 ? <AbsoluteFill style={{backgroundColor: `rgba(255,255,255,${0.9 * f})`}} /> : null;
};
export const fabrique = (ep: Episode) => {
	const volume = (f: number) => {
		const t = f / 30, [a, b, c] = ep.coupe;
		if (t >= a && t < b) return 0;
		if (t >= b) return interpolate(t, [b, c], [0, 0.85], {extrapolateRight: "clamp"});
		return 1;
	};
	const Ep: React.FC = () => {
		const f = useCurrentFrame();
		const {fps} = useVideoConfig();
		const t = f / fps;
		return (<AbsoluteFill style={{backgroundColor: "#0b1030"}}>
			<AbsoluteFill style={{filter: t >= ep.fin ? "blur(6px)" : "none"}}><Toile ep={ep} t={t} /></AbsoluteFill>
			<Blanc ep={ep} t={t} />
			<SousTitres ep={ep} f={f} />
			<Carton ep={ep} t={t} />
			<Audio src={staticFile(`ep/${ep.slug}/voice.mp3`)} />
			<Audio src={staticFile(`ep/${ep.slug}/musique.mp3`)} volume={volume} />
			{ep.sons.map((s, j) => <Sequence key={j} from={Math.round(s.t * fps)} durationInFrames={90}><Audio src={staticFile(`sfx/${s.f}.wav`)} volume={s.v} /></Sequence>)}
		</AbsoluteFill>);
	};
	const Apercu: React.FC = () => {
		const f = useCurrentFrame();
		const j = Math.min(f, ep.plans.length - 1);
		const fin = j + 1 < ep.plans.length ? ep.plans[j + 1].t : ep.fin;
		const t = (ep.plans[j].t + fin) / 2;
		return (<AbsoluteFill style={{backgroundColor: "#0b1030"}}>
			<Toile ep={ep} t={t} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 70, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{j}</div>
		</AbsoluteFill>);
	};
	return {Ep, Apercu, n: ep.plans.length};
};
