// Personnage cubique « fait maison » (23/11/2026) : proportions R6 de Roblox, mais blocs aux arêtes arrondies,
// vêtements texturés (maille, jean, poches, cordons), chaussures à semelle blanche, mains distinctes des manches,
// cheveux sculptés en touffes. Visages v7 validés par Sacha (calques PNG, public/three/visages).
// Membres d'un seul bloc (règle de Sacha : jamais de coude ni de genou plié).
import React, {useEffect, useState} from "react";
import {continueRender, delayRender, staticFile} from "remotion";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {Bas, Haut, plusClair, plusFonce, rnd, textureManche, texturesJambe, texturesTorse} from "./Textures";
import {Bouche, Expression, Regard, bouche as calqueBouche, levres, yeux as calqueYeux} from "./Visages";

const rad = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------- chargement (visages + fonte)
const CALQUES = ["yeux_s_normal", "yeux_s_cligne", "yeux_s_malin", "yeux_s_fermes", "yeux_s_surpris", "yeux_s_blase", "yeux_s_colere",
	"yeux_s_triste", "yeux_s_pleure", "yeux_s_peur", "yeux_s_sceptique", "yeux_s_regard_droite", "yeux_s_regard_gauche", "yeux_s_coeur",
	"bouche_s_smirk", "bouche_s_o", "bouche_s_grand_o", "bouche_s_mi", "bouche_s_ouverte", "bouche_s_sourire", "bouche_s_ligne",
	"bouche_s_petit_sourire", "bouche_s_rire", "bouche_s_triste", "bouche_s_dents", "bouche_s_vague"];
export const TEX: Record<string, THREE.Texture> = {};
let chargement: Promise<void> | null = null;
const charger = () => {
	if (!chargement) {
		const fonte = new FontFace("Outfit", `url(${staticFile("Outfit-Black.ttf")})`, {weight: "900"});
		chargement = Promise.all([
			fonte.load().then((f) => {document.fonts.add(f);}),
			...CALQUES.map((n) => new Promise<void>((ok, ko) => new THREE.TextureLoader().load(staticFile(`three/visages/${n}.png`),
				(t) => {t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; TEX[n] = t; ok();}, undefined, ko))),
		]).then(() => undefined);
	}
	return chargement;
};
/** À appeler une fois dans la scène : bloque le rendu jusqu'au chargement, puis force un redessin (Remotion ne
 * redessine le canevas qu'au changement d'image). */
export const usePret = () => {
	const [h] = useState(() => delayRender("visages et fonte"));
	const [pret, setPret] = useState(false);
	const {advance} = useThree();
	useEffect(() => {charger().then(() => setPret(true));}, []);
	useEffect(() => {if (pret) {advance(performance.now()); requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));}}, [pret, advance, h]);
	return pret;
};

// ---------------------------------------------------------------- géométries et matières partagées
const GEO = {
	tete: new RoundedBoxGeometry(1.3, 1.26, 1.26, 6, 0.24),
	torse: new RoundedBoxGeometry(2, 2, 1, 2, 0.045),
	manche: new RoundedBoxGeometry(0.98, 1.55, 0.98, 2, 0.04),
	mancheCourte: new RoundedBoxGeometry(1.0, 0.7, 1.0, 2, 0.04),
	bras: new RoundedBoxGeometry(0.96, 1.4, 0.96, 2, 0.04),
	main: new RoundedBoxGeometry(0.94, 0.5, 0.94, 2, 0.05),
	jambe: new RoundedBoxGeometry(1.0, 1.62, 1.0, 2, 0.04),
	tige: new RoundedBoxGeometry(1.02, 0.3, 1.12, 2, 0.06),
	semelle: new RoundedBoxGeometry(1.05, 0.14, 1.2, 2, 0.04),
	touffe: new RoundedBoxGeometry(1, 1, 1, 3, 0.16),
	plan: new THREE.PlaneGeometry(1, 1),
	capuche: new RoundedBoxGeometry(1.5, 0.42, 0.8, 4, 0.2),
};
const matieres = new Map<string, THREE.Material>();
export const mat = (couleur: string, rug = 0.75, emissif = 0) => {
	const cle = `${couleur}-${rug}-${emissif}`;
	let m = matieres.get(cle);
	if (!m) {m = new THREE.MeshStandardMaterial({color: couleur, roughness: rug, emissive: emissif ? couleur : "#000000", emissiveIntensity: emissif}); matieres.set(cle, m);}
	return m;
};
const matTex = (cle: string, map: THREE.Texture, rug = 0.85) => {
	let m = matieres.get(cle);
	if (!m) {m = new THREE.MeshStandardMaterial({map, roughness: rug}); matieres.set(cle, m);}
	return m;
};
const matTorse = (h: Haut) => texturesTorse(h).map((t, i) => matTex(`torse-${h.type}-${h.couleur}-${h.motif}-${h.couleur2}-${i}`, t));
const matJambe = (b: Bas) => texturesJambe(b).map((t, i) => matTex(`jambe-${b.type}-${b.couleur}-${i}`, t));
const matManche = (h: Haut) => matTex(`manche-${h.type}-${h.couleur}`, textureManche(h));

// ---------------------------------------------------------------- coiffures (touffes sculptées)
export type Coiffure = "touffes" | "meche" | "court" | "queue" | "carre" | "chauve" | "bouclee" | "raie";
type Touffe = [number, number, number, number, number, number, number, number]; // x y z, sx sy sz, rotX rotZ (degrés)
const COIFFURES: Record<Coiffure, Touffe[]> = {
	// garçon : mèches en pointes sur le dessus, frange qui tombe sur le front
	touffes: [
		[0, 0.66, -0.06, 1.4, 0.26, 1.36, 0, 0], [0, 0.22, -0.6, 1.4, 0.96, 0.24, 0, 0],
		[-0.67, 0.34, -0.1, 0.16, 0.6, 1.16, 0, 0], [0.67, 0.34, -0.1, 0.16, 0.6, 1.16, 0, 0],
		[-0.4, 0.78, 0.12, 0.5, 0.3, 0.6, -12, 16], [0.02, 0.81, 0.2, 0.5, 0.32, 0.6, -16, -4], [0.42, 0.78, 0.08, 0.5, 0.3, 0.6, -10, -18],
		[-0.24, 0.8, -0.3, 0.52, 0.3, 0.6, 10, 10], [0.28, 0.8, -0.3, 0.52, 0.3, 0.6, 12, -12],
		[-0.38, 0.57, 0.6, 0.6, 0.24, 0.2, 18, 10], [0.12, 0.55, 0.62, 0.6, 0.26, 0.2, 22, -6], [0.48, 0.58, 0.58, 0.4, 0.22, 0.2, 18, -16],
	],
	// mèche balayée sur le côté
	meche: [
		[0, 0.62, -0.06, 1.42, 0.32, 1.38, 0, 0], [0, 0.18, -0.6, 1.44, 1.0, 0.26, 0, 0],
		[-0.68, 0.28, -0.08, 0.18, 0.75, 1.22, 0, 0], [0.68, 0.28, -0.08, 0.18, 0.75, 1.22, 0, 0],
		[0.18, 0.64, 0.48, 1.2, 0.28, 0.42, 20, -14], [0.5, 0.52, 0.62, 0.5, 0.26, 0.2, 26, -28],
		[-0.3, 0.78, 0.0, 0.8, 0.3, 0.9, 0, 10],
	],
	court: [
		[0, 0.68, -0.06, 1.36, 0.16, 1.3, 0, 0], [0, 0.34, -0.6, 1.36, 0.6, 0.16, 0, 0],
		[-0.66, 0.44, -0.2, 0.1, 0.36, 0.86, 0, 0], [0.66, 0.44, -0.2, 0.1, 0.36, 0.86, 0, 0],
		[0, 0.7, 0.5, 1.26, 0.18, 0.3, 12, 0], [-0.3, 0.8, 0.2, 0.5, 0.14, 0.5, 0, 6], [0.3, 0.8, 0.2, 0.5, 0.14, 0.5, 0, -6],
	],
	raie: [
		[0, 0.62, -0.04, 1.42, 0.3, 1.36, 0, 0], [0, 0.24, -0.6, 1.42, 0.86, 0.22, 0, 0],
		[-0.68, 0.32, -0.06, 0.18, 0.62, 1.18, 0, 0], [0.68, 0.32, -0.06, 0.18, 0.62, 1.18, 0, 0],
		[-0.32, 0.6, 0.58, 0.72, 0.28, 0.24, 18, 14], [0.36, 0.58, 0.58, 0.62, 0.24, 0.24, 18, -12],
	],
	// fille : cheveux longs, frange, queue de cheval haute
	queue: [
		[0, 0.62, -0.04, 1.44, 0.34, 1.38, 0, 0], [0, 0.0, -0.62, 1.46, 1.3, 0.26, 0, 0],
		[-0.7, 0.12, -0.04, 0.2, 1.1, 1.24, 0, 0], [0.7, 0.12, -0.04, 0.2, 1.1, 1.24, 0, 0],
		[-0.3, 0.57, 0.6, 0.66, 0.24, 0.22, 16, 8], [0.3, 0.57, 0.6, 0.66, 0.24, 0.22, 16, -8],
		[0, 0.62, -0.86, 0.46, 0.46, 0.46, 0, 0], [0, 0.2, -1.0, 0.42, 0.9, 0.38, -18, 0], [0, -0.35, -1.06, 0.34, 0.6, 0.32, -6, 0],
	],
	carre: [
		[0, 0.62, -0.04, 1.46, 0.36, 1.4, 0, 0], [0, 0.0, -0.62, 1.48, 1.3, 0.28, 0, 0],
		[-0.71, 0.05, 0.0, 0.22, 1.18, 1.3, 0, 0], [0.71, 0.05, 0.0, 0.22, 1.18, 1.3, 0, 0],
		[0, 0.5, 0.6, 1.36, 0.3, 0.22, 14, 0],
	],
	bouclee: Array.from({length: 22}, (_, i): Touffe => {
		const a = (i / 22) * Math.PI * 2 * 2.6, h = 0.35 + (i % 4) * 0.13, r = 0.55 + rnd(i, 4) * 0.12;
		return [Math.cos(a) * r, h + 0.18, Math.sin(a) * r * 0.95 - 0.05, 0.5, 0.48, 0.5, rnd(i, 1) * 30, rnd(i, 2) * 30];
	}).concat([[0, 0.66, -0.05, 1.3, 0.3, 1.24, 0, 0], [0, 0.2, -0.6, 1.4, 0.9, 0.26, 0, 0]] as Touffe[]),
	chauve: [
		[-0.68, 0.18, -0.25, 0.16, 0.42, 0.7, 0, 0], [0.68, 0.18, -0.25, 0.16, 0.42, 0.7, 0, 0], [0, 0.22, -0.62, 1.36, 0.42, 0.2, 0, 0],
	],
};
const Cheveux: React.FC<{style: Coiffure; couleur: string}> = ({style, couleur}) => (
	<group>
		{COIFFURES[style].map(([x, y, z, sx, sy, sz, rx, rz], i) => (
			<mesh key={i} geometry={GEO.touffe} material={mat(i % 3 === 1 ? plusClair(couleur, 1.1) : i % 3 === 2 ? plusFonce(couleur, 0.92) : couleur, 0.62)}
				position={[x, y, z]} scale={[sx, sy, sz]} rotation={[rad(rx), 0, rad(rz)]} castShadow receiveShadow />
		))}
	</group>
);

// ---------------------------------------------------------------- le personnage
export type Tenue = {peau: string; haut: Haut; bas: Bas; chaussures: string; cheveux: string; coiffure: Coiffure;
	manches?: "longues" | "courtes"; taille?: number; joues?: boolean; lunettes?: boolean; moustache?: string; toque?: boolean};
export type Angles = {cou?: [number, number, number]; brasD?: [number, number]; brasG?: [number, number]; jambeD?: number; jambeG?: number; buste?: [number, number]};
export type PersoProps = Tenue & {
	nom: string; pos: THREE.Vector3 | [number, number, number]; lacet: number; t: number;
	yeux?: Expression; bouche?: Bouche; regard?: Regard; ouverts?: boolean; energie?: number; a?: Angles; ampl?: number; ombre?: boolean; teteSeule?: boolean; couche?: boolean; dort?: boolean;
	/** Ombre vivante (25/11/2026) : tout le corps noir mat, deux yeux blancs, bouche blanche quand elle parle. */
	silhouette?: boolean;
	/** Personnage aplati (décalcomanie) : visage décollé de la tête pour rester visible une fois écrasé. */
	plat?: boolean;
};
export const graine = (nom: string) => [...nom].reduce((s, c) => s + c.charCodeAt(0), 0) % 23;
const cligne = (t: number, g: number) => ((t + g * 0.77) % (2.6 + (g % 5) * 0.35)) < 0.12;
export const Perso: React.FC<PersoProps> = (p) => {
	const g = graine(p.nom);
	const am = p.ampl ?? 1, t = p.t, e = p.energie ?? 0;
	const a = p.a ?? {};
	// vie : respiration, balancement, tête qui bouge (plus quand il parle)
	const cou = [(a.cou?.[0] ?? 0) + Math.sin(t * 2.7 + g * 3) * 3 * am + e * 5, (a.cou?.[1] ?? 0) + Math.sin(t * 1.1 + g) * 6 * am + Math.sin(t * 2.6 + g) * 5 * e,
		(a.cou?.[2] ?? 0) + Math.sin(t * 1.9 + g * 1.5) * 3 * am];
	const buste = [(a.buste?.[0] ?? 0) + Math.sin(t * 2.1 + g) * 1.6 * am, (a.buste?.[1] ?? 0) + Math.sin(t * 0.9 + g * 2) * 3 * am];
	const balance = Math.sin(t * 2.1 + g) * 3 * am;
	const souffle = 1 + Math.sin(t * 2.2 + g) * 0.012 * am;
	const ferme = !!p.dort || (!p.ouverts && cligne(t, g));
	const texYeux = calqueYeux(p.yeux ?? "neutre", p.regard ?? "centre", ferme, !!p.joues);
	const texBouche = calqueBouche(e > 0 ? levres(t, e, p.bouche ?? "ferme") : (p.bouche ?? "ferme"));
	const S = p.silhouette ? mat("#17151d", 0.92) : null;
	const peau = S ?? mat(p.peau, 0.55);
	const courtes = p.manches === "courtes";
	const ombre = p.ombre !== false;
	const Bras: React.FC<{cote: 1 | -1; ang: [number, number]}> = ({cote, ang}) => (
		<group position={[1.5 * cote, 1.84, 0]} rotation={[rad(-ang[0] + balance * cote), 0, rad((ang[1] + 2) * cote)]}>
			{courtes ? (<>
				<mesh geometry={GEO.mancheCourte} material={S ?? matManche(p.haut)} position={[0, -0.2, 0]} castShadow={ombre} receiveShadow />
				<mesh geometry={GEO.bras} material={peau} position={[0, -1.1, 0]} castShadow={ombre} receiveShadow />
			</>) : (<>
				<mesh geometry={GEO.manche} material={S ?? matManche(p.haut)} position={[0, -0.62, 0]} castShadow={ombre} receiveShadow />
				<mesh geometry={GEO.main} material={peau} position={[0, -1.6, 0]} castShadow={ombre} receiveShadow />
			</>)}
		</group>
	);
	const Jambe: React.FC<{cote: 1 | -1; ang: number}> = ({cote, ang}) => (
		<group position={[0.5 * cote, 2, 0]} rotation={[rad(ang), 0, 0]}>
			<mesh geometry={GEO.jambe} material={S ?? matJambe(p.bas)} position={[0, -0.82, 0]} castShadow={ombre} receiveShadow />
			<mesh geometry={GEO.tige} material={S ?? mat(p.chaussures, 0.5)} position={[0, -1.72, 0.06]} castShadow={ombre} receiveShadow />
			<mesh geometry={GEO.semelle} material={S ?? mat("#f7f7f4", 0.5)} position={[0, -1.93, 0.07]} castShadow={ombre} receiveShadow />
		</group>
	);
	const pos = Array.isArray(p.pos) ? new THREE.Vector3(...p.pos) : p.pos;
	const tete = (
				<group position={[0, 2, 0]} rotation={[rad(cou[0]), rad(cou[1]), rad(cou[2])]}>
					<group position={[0, 0.66, 0]}>
						<mesh geometry={GEO.tete} material={peau} castShadow={ombre} receiveShadow />
						{!p.silhouette && [texYeux, texBouche].map((m, i) => <mesh key={i} geometry={GEO.plan} position={[0, -0.03, (p.plat ? 0.7 : 0.634) + i * 0.001]} scale={[1.36, 1.36, 1]}>
							<meshBasicMaterial map={m} transparent depthWrite={false} toneMapped={false} /></mesh>)}
						{p.silhouette && (<group position={[0, 0, 0.64]}>
							{[-0.27, 0.27].map((x) => <mesh key={x} position={[x, 0.08, 0]} scale={[0.12, ferme ? 0.02 : 0.18, 1]}><circleGeometry args={[1, 24]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>)}
							{e > 0.05 ? <mesh position={[0, -0.3, 0]} scale={[0.17, 0.03 + 0.13 * e, 1]}><circleGeometry args={[1, 20]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
								: (p.bouche === "sourire" || p.bouche === "grand_sourire") && <mesh position={[0, -0.2, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.15, 0.03, 6, 16, Math.PI]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>}
						</group>)}
						{p.lunettes && (<group position={[0, 0.08, 0.66]}>
							{[-0.3, 0.3].map((x) => <mesh key={x} position={[x, 0, 0]}><torusGeometry args={[0.2, 0.035, 8, 24]} /><meshStandardMaterial color="#1b1b1f" roughness={0.4} /></mesh>)}
							<mesh><boxGeometry args={[0.22, 0.04, 0.04]} /><meshStandardMaterial color="#1b1b1f" /></mesh>
						</group>)}
						{p.moustache && <mesh geometry={GEO.touffe} material={S ?? mat(p.moustache, 0.7)} position={[0, -0.075, 0.66]} scale={[0.5, 0.1, 0.1]} />}
						{p.toque ? (<group position={[0, 0.72, 0]}>
							<mesh material={S ?? mat("#ffffff", 0.9)} position={[0, 0, 0]} castShadow><cylinderGeometry args={[0.66, 0.66, 0.36, 24]} /></mesh>
							{[[-0.3, 0.38, 0], [0.3, 0.38, 0], [0, 0.46, 0.25], [0, 0.42, -0.25], [0, 0.56, 0]].map(([x, y, z], i) =>
								<mesh key={i} material={S ?? mat("#ffffff", 0.9)} position={[x, y, z]} castShadow><sphereGeometry args={[0.42, 20, 14]} /></mesh>)}
						</group>) : <Cheveux style={p.coiffure} couleur={p.silhouette ? "#17151d" : p.cheveux} />}
					</group>
				</group>
	);
	if (p.teteSeule) return <group position={pos} rotation={[0, rad(p.lacet), 0]}><group position={[0, -4.66, 0]}>{tete}</group></group>;
	return (
		<group position={pos} rotation={[p.couche ? -Math.PI / 2 : 0, rad(p.lacet), 0]} rotation-order="YXZ" scale={p.taille ?? 1}>
			<Jambe cote={-1} ang={a.jambeD ?? 0} />
			<Jambe cote={1} ang={a.jambeG ?? 0} />
			<group position={[0, 2, 0]} rotation={[rad(buste[0]), rad(buste[1]), 0]}>
				<mesh geometry={GEO.torse} material={S ?? matTorse(p.haut)} position={[0, 1, 0]} scale={[1, souffle, 1]} castShadow={ombre} receiveShadow />
				{p.haut.type === "sweat" && <mesh geometry={GEO.capuche} material={S ?? mat(plusFonce(p.haut.couleur, 0.85), 0.9)} position={[0, 2.02, -0.32]} castShadow={ombre} />}
				<Bras cote={-1} ang={a.brasD ?? [0, 0]} />
				<Bras cote={1} ang={a.brasG ?? [0, 0]} />
				{tete}
			</group>
		</group>
	);
};
