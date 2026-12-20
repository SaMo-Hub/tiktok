// Contrôle du rig t4 (16/12/2026) : taille, poignets, chevilles, cou et poses toutes faites de Poses4.ts, en mouvement.
// Cinq personnages (Milo en uniforme, Milo paysan, Côme, Naïa, un garde) jouent chaque pose 3 s : de face, puis de trois
// quarts, puis de profil ; les poses s'enchaînent par le ressort de `enchainer`.
// Rendu : remotion render src/index.ts TestRig out/t4/rig/poses.mp4 --concurrency=1
// Gros plan d'un personnage : --props='{"gros":{"k":0,"y":3.4,"d":16}}' (k = n° du personnage, y = hauteur visée, d = recul).
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {COME, GARDE4_A, MILO, MILO_MAGE, NAIA} from "./Troupe4";
import {enchainer, Etape, NomPose, pose} from "./Poses4";

export const SEQ_RIG: NomPose[] = ["garde", "coupDePoing", "lancerSort", "marcher", "courir", "pointer", "poingLeve", "penseur", "brasCroises", "rire", "epuise", "aGenoux", "unGenou", "assis", "chuteArriere"];
const DUREE = 3, FPS = 30;
export const N_TEST_RIG = SEQ_RIG.length * DUREE * FPS;
const PERSOS = [MILO_MAGE, MILO, COME, NAIA, GARDE4_A];
const ETAPES: Etape[] = SEQ_RIG.map((nom, i) => ({t: i * DUREE, pose: nom, raideur: nom === "chuteArriere" ? 220 : 150}));
/** Lacet pendant une pose : face (0-0,9 s), trois quarts (1,1-1,9 s), profil (2,1-3 s). */
const lacetDe = (u: number) => {const l = (a: number, b: number) => Math.min(1, Math.max(0, (u - a) / (b - a))), d = (x: number) => x * x * (3 - 2 * x);
	return 40 * d(l(0.9, 1.1)) + 50 * d(l(1.9, 2.1));};
const Boule: React.FC = () => <mesh position={[0, -0.42, 0.15]}><sphereGeometry args={[0.32, 20, 14]} /><meshBasicMaterial color="#ffe27a" /></mesh>;

type Gros = {k: number; y: number; d: number; x?: number; lacet?: number; f?: number; a?: Angles4; nom?: NomPose; tp?: number; fov?: number};
type Props = {gros?: Gros};
const iDe = (nom: NomPose, u: number) => Math.round((SEQ_RIG.indexOf(nom) * DUREE + u) * FPS);
/** k = -1 : vue d'ensemble (caméra de la vidéo) avec la pose et le lacet donnés. Gros plans de contrôle (composition TestRigGros) : taille, poignet, cou, capes, sous des angles choisis. */
export const GROS_RIG: Gros[] = [
	{f: iDe("epuise", 1.5), k: 0, y: 2.6, d: 18, lacet: 90}, {f: iDe("epuise", 1.5), k: 2, y: 2.6, d: 18, lacet: 140}, {f: iDe("epuise", 1.5), k: 3, y: 2.6, d: 18, lacet: 30},
	{f: iDe("coupDePoing", 0.35), k: 0, y: 3.4, d: 18, lacet: 0}, {f: iDe("coupDePoing", 0.35), k: 2, y: 3.4, d: 18, lacet: 180}, {f: iDe("coupDePoing", 0.35), k: 4, y: 3.4, d: 18, lacet: 60},
	{f: iDe("lancerSort", 1.5), k: 0, y: 3.6, d: 16, lacet: 90}, {f: iDe("lancerSort", 1.5), k: 3, y: 3.6, d: 16, lacet: 50},
	{f: iDe("rire", 1.5), k: 0, y: 4, d: 14, lacet: 60}, {f: iDe("rire", 1.5), k: 1, y: 4, d: 14, lacet: 90}, {f: iDe("rire", 1.5), k: 2, y: 4, d: 14, lacet: 20},
	{f: iDe("aGenoux", 1.5), k: 1, y: 2.6, d: 18, lacet: 90}, {f: iDe("aGenoux", 1.5), k: 3, y: 2.6, d: 18, lacet: 30},
	{f: iDe("assis", 1.5), k: 0, y: 2.4, d: 22, lacet: 60}, {f: iDe("assis", 1.5), k: 4, y: 2.4, d: 18, lacet: 90},
	{f: iDe("penseur", 1.5), k: 0, y: 4, d: 14, lacet: 30}, {f: iDe("courir", 0.4), k: 0, y: 2.8, d: 18, lacet: 90}, {f: iDe("courir", 0.4), k: 3, y: 2.8, d: 18, lacet: 30},
	{f: iDe("chuteArriere", 2), k: 0, y: 0.8, d: 20, lacet: 60}, {f: iDe("poingLeve", 1.5), k: 2, y: 4, d: 18, lacet: 40},
	// plis seuls (20-31) : taille en avant 60°, en arrière 30°, de côté 30°, torsion 45°, cou penché / rejeté, poignets
	...([0, 1, 2] as const).flatMap((k) => [
		{k, y: 3, d: 26, lacet: 90, a: {taille: [60, 0, 0]}}, {k, y: 3, d: 26, lacet: 120, a: {taille: [-30, 0, 0], cou: [-30, 0, 0]}},
		{k, y: 3, d: 26, lacet: 0, a: {taille: [0, 30, 0], cou: [0, 0, 25]}}, {k, y: 3, d: 26, lacet: 200, a: {taille: [0, 0, 45], brasD: [90, 0, 0, 0, 45], brasG: [90, 0, 0, 0, -40, 30]}},
	] as Gros[]),
	// gros plans serrés (32-39) : taille de Milo en uniforme (cape, mantelet), poignet
	{k: 0, y: 2.8, d: 13, lacet: 90, a: {taille: [60, 0, 0]}}, {k: 0, y: 2.8, d: 13, lacet: 150, a: {taille: [60, 0, 0]}}, {k: 0, y: 2.8, d: 13, lacet: 45, a: {taille: [35, 20, 25]}},
	{k: 0, y: 2.8, d: 13, lacet: 200, a: {taille: [-30, 0, 0]}}, {k: 2, y: 2.8, d: 13, lacet: 60, a: {taille: [30, -25, -30]}},
	{k: 0, y: 3.4, d: 11, x: -1.5, lacet: 90, a: {brasD: [90, 0, 0, 0, 45]}}, {k: 0, y: 3.4, d: 11, x: -1.5, lacet: 30, a: {brasD: [90, 0, 0, 0, -40, 30]}}, {k: 1, y: 2.6, d: 11, lacet: 70, a: {brasD: [20, 0, 40, 0, 45], brasG: [10, 0, 0, 0, -45]}},
	...([[22, -24, 134, 80, 30]] as [number, number, number, number, number][]).flatMap((b) => [0, 50].map((lacet) => ({k: 0, y: 3.6, d: 16, lacet, a: {brasD: b, brasG: [40, -26, 96, 90], taille: [8, 0, 0], cou: [14, -6, 8]}} as Gros))),
];
const Scene: React.FC<{f: number} & Props> = ({f, gros}) => {
	if (gros?.f !== undefined) f = gros.f;
	const pret = usePret4();
	const t = f / FPS, i = Math.min(SEQ_RIG.length - 1, Math.floor(t / DUREE)), u = t - i * DUREE, nom = SEQ_RIG[i];
	const a = gros?.a ?? (gros?.nom ? pose(gros.nom, gros.tp ?? 0) : enchainer(ETAPES, t)), lacet = gros?.lacet ?? lacetDe(u);
	const X = (k: number) => (k - 2) * 6.2; // assez d'écart pour qu'aucun bras voisin n'entre dans le cadre d'un autre
	const cam = gros && gros.k >= 0 ? {de: V(X(gros.k) + (gros.x ?? 0), gros.y + 0.6, gros.d), vers: V(X(gros.k) + (gros.x ?? 0), gros.y, 0), fov: gros.fov ?? 18} : {de: V(0, 5, 66), vers: V(0, 2.8, 0), fov: 16};
	return (
		<>
			<color attach="background" args={["#1d1f24"]} />
			<hemisphereLight args={["#fff6f0", "#a89890", 1.4]} />
			<directionalLight position={[8, 14, 20]} intensity={1.1} />
			<directionalLight position={[-10, 6, -8]} intensity={0.35} />
			<mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 40]} /><meshStandardMaterial color="#3a3c44" roughness={1} /></mesh>
			<Cam4 v={cam} k={0} t={0} />
			{pret && PERSOS.map((tenue, k) => (
				<group key={k}>
					{nom === "assis" && <mesh position={[X(k) + Math.sin(THREE.MathUtils.degToRad(lacet)) * 0.5 * (tenue.taille ?? 1), 0.27 * (tenue.taille ?? 1), Math.cos(THREE.MathUtils.degToRad(lacet)) * 0.5 * (tenue.taille ?? 1)]} rotation={[0, THREE.MathUtils.degToRad(lacet), 0]} scale={tenue.taille ?? 1}><boxGeometry args={[2.3, 0.54, 1.6]} /><meshStandardMaterial color="#6a4a2e" roughness={0.8} /></mesh>}
					<Perso4 nom={"R" + k} ouverts pos={[X(k), 0, 0]} lacet={lacet} t={t} ampl={0.3} {...tenue} expr={nom === "rire" ? "joie" : nom === "epuise" || nom === "chuteArriere" ? "peur" : "determine"} a={a} objetD={nom === "lancerSort" && k === 0 ? <Boule /> : undefined} />
				</group>
			))}
		</>
	);
};
export const TestRig: React.FC<Props> = (props) => {
	const f = useCurrentFrame();
	const i = Math.min(SEQ_RIG.length - 1, Math.floor(f / (DUREE * FPS)));
	return (
		<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
			<ThreeCanvas width={1920} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
				<Scene f={f} {...props} />
			</ThreeCanvas>
			{!props.gros && <div style={{position: "absolute", left: 40, top: 30, color: "#fff", fontFamily: "Outfit", fontWeight: 900, fontSize: 54}}>{SEQ_RIG[i]}</div>}
		</AbsoluteFill>
	);
};

export const N_TEST_RIG_GROS = GROS_RIG.length;
/** Une image par gros plan de GROS_RIG : remotion render src/index.ts TestRigGros out/t4/rig/gros --sequence --image-format=jpeg */
export const TestRigGros: React.FC<{liste?: Gros[]}> = ({liste}) => {
	const f = useCurrentFrame(), L = liste ?? GROS_RIG;
	return <TestRig gros={L[Math.min(f, L.length - 1)]} />;
};
