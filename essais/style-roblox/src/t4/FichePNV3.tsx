// Fiche en gros plan du Père Noël et de la fille (« La boule à neige » v3, 19/12/2026) : face, 3/4, profil, expressions de l'épisode.
// Règle de la chaîne : on regarde chaque personnage de près avant de l'animer. Rendu : remotion render src/index-fiche-pn.tsx FichePNV3 <dossier> --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {FILLE, PERE_NOEL} from "./PersosBoule";
import {LEO} from "./TroupeVille";

type Vue = {nom: string; tn: Tenue4; lacet: number; expr: Perso4Props["expr"]};
// v3b (19/12/2026, retouche du visage : œil 36, bouche visible, `clin`, `soupir`) ; Léo et la fille en contrôle (inchangés)
export const VUES_PN: Vue[] = [
	{nom: "PN face sourire", tn: PERE_NOEL, lacet: 0, expr: "sourire"},
	{nom: "PN 3/4 sourire", tn: PERE_NOEL, lacet: 35, expr: "sourire"},
	{nom: "PN profil sourire", tn: PERE_NOEL, lacet: 90, expr: "sourire"},
	{nom: "PN 3/4 joie", tn: PERE_NOEL, lacet: 30, expr: "joie"},
	{nom: "PN 3/4 rire", tn: PERE_NOEL, lacet: -30, expr: "rire"},
	{nom: "PN 3/4 clin", tn: PERE_NOEL, lacet: 30, expr: "clin"},
	{nom: "PN face soupir", tn: PERE_NOEL, lacet: 0, expr: "soupir"},
	{nom: "PN face neutre", tn: PERE_NOEL, lacet: 0, expr: "neutre"},
	{nom: "FILLE 3/4 sourire", tn: FILLE, lacet: 30, expr: "sourire"},
	{nom: "LEO 3/4 sourire", tn: LEO, lacet: 30, expr: "sourire"},
];
export const N_FICHE_PN = VUES_PN.length;
const Scene: React.FC<{v: Vue}> = ({v}) => {
	const pret = usePret4(), k = v.tn.taille ?? 1;
	return (<>
		<color attach="background" args={["#1d1f24"]} />
		<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} /><directionalLight position={[6, 12, 20]} intensity={0.9} /><directionalLight position={[-8, 6, -14]} intensity={0.35} />
		<Cam4 v={{de: V(0, 4.7 * k, 40), vers: V(0, 4.55 * k, 0), fov: 4.2 * k}} k={0} t={0} />
		{pret && <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={v.lacet} t={1.3} ampl={0} {...v.tn} expr={v.expr} />}
	</>);
};
export const FichePNV3: React.FC = () => {
	const f = useCurrentFrame();
	return (<AbsoluteFill style={{backgroundColor: "#000"}}><ThreeCanvas width={1080} height={1080} dpr={1} shadows gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Scene v={VUES_PN[Math.min(f, N_FICHE_PN - 1)]} /></ThreeCanvas></AbsoluteFill>);
};
