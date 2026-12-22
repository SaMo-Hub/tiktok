// Fiches de la version « contour » de la v16 : chaque personnage avant / après (en pied et en gros plan, même cadrage, même lumière
// de studio) et les six expressions des trois héros. Compositions `PersoFPAC` (props {i, neuf, gros}) et `ExprFPAC` (props {i, e}).
import React from "react";
import {AbsoluteFill} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {ExprAnim} from "./VisageAnime";
import {FILLETTE, MALO, MAMIE, MARIE, MARIEE, NAO, PAPA, POSE_PARAPLUIE_FP, SAUVETEUR, SORA, figurantPluie, soraEau} from "./TroupeFillePluie";
import {persoAC} from "./PersosFillePluieAC";

const REPOS = {brasD: [0, 0], brasG: [0, 0]} as Perso4Props["a"];
export const PERSOS_FICHE: [string, () => Tenue4, Perso4Props["a"]?][] = [
	["Malo", () => MALO], ["Sora", () => SORA], ["Sora eau 0,6", () => soraEau(0.6, 1.2)], ["Nao", () => NAO], ["Mamie", () => MAMIE], ["Papa", () => PAPA],
	["Fillette", () => FILLETTE], ["Sauveteur", () => SAUVETEUR], ["Mariée", () => MARIEE], ["Marié", () => MARIE], ["Passant 1", () => figurantPluie(1), POSE_PARAPLUIE_FP], ["Passant 2", () => figurantPluie(2), POSE_PARAPLUIE_FP],
];
export const EXPR_FICHE: [string, () => Tenue4, ExprAnim[]][] = [
	["Malo", () => MALO, ["neutre", "surpris", "gene", "tendre", "triste", "determine"]],
	["Sora", () => SORA, ["calme", "tendre", "joie", "clin", "triste", "peur"]],
	["Nao", () => NAO, ["mepris", "colere", "cri", "surpris", "joie", "choque"]],
];
const Lumiere: React.FC = () => (<>
	<color attach="background" args={["#8b93a3"]} />
	<hemisphereLight args={["#fff6f0", "#b8b0b4", 1.35]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
const Prets: React.FC<{children: React.ReactNode}> = ({children}) => {const pret = usePret4(); return pret ? <>{children}</> : null;};
const Cadre: React.FC<{children: React.ReactNode; h: number}> = ({children, h}) => (
	<AbsoluteFill><ThreeCanvas width={540} height={h} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Prets>{children}</Prets></ThreeCanvas></AbsoluteFill>
);
/** 540 × 720 : en pied (`gros` faux) ou tête (`gros` vrai). */
export const PersoFPAC: React.FC<{i?: number; neuf?: boolean; gros?: boolean}> = ({i = 0, neuf, gros}) => {
	const [, f, a] = PERSOS_FICHE[i];
	const tn = neuf ? persoAC(f()) : f(), T = tn.taille ?? 1;
	return (<Cadre h={720}>
		<Lumiere />
		{gros ? <Cam4 v={{de: V(0, 4.6 * T, 40), vers: V(0, 4.6 * T, 0), fov: 3.7 * T}} k={0} t={0} /> : <Cam4 v={{de: V(0, 3.4, 46), vers: V(0, 2.9, 0), fov: 8.6}} k={0} t={0} />}
		<Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={gros ? 12 : 16} t={1.3} ampl={0} {...tn} a={a ?? REPOS} expr="neutre" />
	</Cadre>);
};
/** 540 × 540 : tête d'un héros en style contour, une expression. */
export const ExprFPAC: React.FC<{i?: number; e?: number}> = ({i = 0, e = 0}) => {
	const [, f, l] = EXPR_FICHE[i];
	const tn = persoAC(f()), T = tn.taille ?? 1;
	return (<Cadre h={540}>
		<Lumiere />
		<Cam4 v={{de: V(0, 4.56 * T, 40), vers: V(0, 4.56 * T, 0), fov: 2.5 * T}} k={0} t={0} />
		<Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={8} t={1.3} ampl={0} {...tn} a={REPOS} expr={l[e]} />
	</Cadre>);
};
