// « Le jour et la nuit » (v18) : plan 1a, la carte postale (première image). Une seule ville au coucher du soleil ; la règle se lit sans le
// son : sur le belvédère, les gens du jour s'effacent en étincelles dorées pendant que ceux de la nuit apparaissent en étincelles bleu
// argent ; le garçon et Lila, assis de dos sur la balustrade, regardent le soleil à moitié dans le lac. Coordonnées LOCALES de LieuJourNuit.
import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {pose} from "./Poses4";
import {ECL_JN, JN, LieuJourNuit} from "./LieuJourNuit";
import {GARCON, LILA, figurantJour, figurantNuitJN} from "./TroupeJourNuit";
import {EFFACE_VIE, Effacement, effaceK} from "../../../../bibliotheque/three/effets/Effacement";

/** durée du plan d'essai (s) */
export const DUREE_CARTE_JN = 3;
export const CARTE_JN = {de: [-51.5, 9, 32] as V3, vers: [-51.5, 6.5, 0] as V3, fov: 57, soleil: 0.5, phareX: 19};
/** fondu lent (s) : la disparition doit se voir sur tout le plan */
const DUR = 2.3;
const W = (p: V3): V3 => [p[0] + JN.O[0], p[1] + JN.O[1], p[2] + JN.O[2]];

export type Passant = {tn: Tenue4; x: number; z: number; lacet: number; sens?: "part" | "vient"; /** âge de l'effacement à t = 0 */ age?: number; marche?: boolean; /** échelle (défaut 0,8) */ k?: number};
/** six passants entiers sur le quai, hors du garçon, de Lila et du soleil : deux du jour qui s'effacent (le bas déjà parti), deux de la nuit qui se forment, deux qui marchent */
const MI = EFFACE_VIE + DUR * 0.65;
export const PASSANTS: Passant[] = [
	// devant, têtes sous la balustrade : ils ne cachent ni le garçon, ni Lila, ni le soleil
	{tn: figurantJour(8, {genre: "garcon"}), x: -54.5, z: 15.0, lacet: 122, sens: "part", age: DUR * 0.45},
	{tn: figurantNuitJN(3, {genre: "fille"}), x: -52.4, z: 12.8, lacet: 236, sens: "vient", age: MI},
	{tn: figurantJour(5, {genre: "fille"}), x: -50.4, z: 15.4, lacet: 128, marche: true},
	{tn: figurantNuitJN(6, {genre: "garcon"}), x: -47.9, z: 14.0, lacet: 242, sens: "vient", age: MI - 0.1},
	// plus loin, sur les côtés seulement
	{tn: figurantJour(3, {genre: "fille"}), x: -45.3, z: 8.0, lacet: 112, sens: "part", age: DUR * 0.4},
	{tn: figurantNuitJN(5, {genre: "garcon"}), x: -57.0, z: 9.8, lacet: 70, marche: true},
];
/** assis sur la balustrade (assise = dessus de la lisse, y 2,4), de dos, sans se toucher */
const ASSIS: {tn: Tenue4; nom: string; x: number; cou: V3}[] = [{tn: GARCON, nom: "garcon", x: -54.9, cou: [2, -12, 0]}, {tn: LILA, nom: "lila", x: -50.1, cou: [5, 14, 0]}];

const Perso: React.FC<Partial<Perso4Props> & {tn: Tenue4; t: number; nom: string}> = ({tn, ...o}) => <Perso4 ouverts ampl={0} expr="neutre" {...tn} {...(o as Perso4Props)} />;
/** points éclairés de la carte (repère du lieu), repris par l'épisode (plan 1a) */
export const SUJETS_CARTE: V3[] = [...ASSIS.map((p) => [p.x, 5, 1] as V3), ...PASSANTS.map((p) => [p.x, 4, p.z] as V3)];
/** débouchage chaud des deux maisons du belvédère (colombages lisibles à contre-jour) */
const FACADES: V3[] = [[-61, 9, 19], [-41.5, 9, 19]];

export const Facades: React.FC = () => <>{FACADES.map((p, i) => <pointLight key={i} position={W(p)} color="#ffc890" intensity={230} distance={34} decay={2} />)}</>;
/** Les personnages et les étincelles du plan (à poser à côté de `LieuJourNuit`, en coordonnées monde). */
export const GensCarte: React.FC<{t: number; passants?: Passant[]}> = ({t, passants = PASSANTS}) => {
	const pret = usePret4();
	if (!pret) return null;
	return (<>
		<Facades />
		{ASSIS.map((p) => {const T = p.tn.taille ?? 1, a = pose("assis", t); return <Perso key={p.nom} nom={p.nom} tn={p.tn} t={t} pos={W([p.x, 2.42 - 1.42 * T, 1.05])} lacet={180} a={{...a, cou: p.cou, brasD: [8, 3, 26], brasG: [8, 3, 26]}} />;})}
		{passants.map((p, i) => {
			const T = (p.tn.taille ?? 1) * (p.k ?? 0.8), h = 5.3 * T, c = p.sens === "part" ? "#ffc23c" : "#7ab0ff", tot = DUR + EFFACE_VIE;
			const age = (p.age ?? 0) + t, k = p.sens === "part" ? effaceK(age, DUR) : effaceK(age - EFFACE_VIE, DUR);
			const a = p.marche ? pose("marcher", t * 0.7 + i * 0.4) : pose("repos", t + i);
			const pos = W([p.x, 0.06, p.z]);
			return (<group key={i}>
				<Perso nom={"passant" + i} tn={p.tn} taille={T} t={t} pos={pos} lacet={p.lacet} a={a} efface={p.sens ? {k, sens: p.sens, y0: 0.06, h, c, bande: p.sens === "part" ? 0.14 : 0.9} : undefined} />
				{p.sens && <Effacement p={pos} age={age >= 0 && age < tot ? age : -1} sens={p.sens} c={c} h={h} n={46} graine={3 + i} taille={0.34} duree={DUR} />}
			</group>);
		})}
	</>);
};

export const CarteJourNuit: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, u = t / DUREE_CARTE_JN;
	const de: V3 = [CARTE_JN.de[0], CARTE_JN.de[1] - 0.3 * u, CARTE_JN.de[2] - 2 * u], vers = CARTE_JN.vers;
	const sujets = [...ASSIS.map((p) => V(...W([p.x, 5, 1]))), ...PASSANTS.map((p) => V(...W([p.x, 4, p.z])))];
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Cam4 v={{de: V(...W(de)), vers: V(...W(vers)), fov: CARTE_JN.fov - 2 * u, near: 0.1, far: 2600}} k={0} t={0} />
				<Eclairage4 amb="crepuscule" {...ECL_JN.crep(CARTE_JN.soleil, 0)} cible={W([-51.5, 4, 10])} sujets={sujets} rayon={4} flou={0} net={new THREE.Vector3(...W([-51.5, 4, 10]))} />
				<group position={JN.O}><LieuJourNuit t={t + 1.3} lum="crep" soleil={CARTE_JN.soleil} phare={0.7} phareX={CARTE_JN.phareX} /></group>
				<GensCarte t={t} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
