// Contrôle de l'option `flouFond` d'Eclairage4 (21/12/2026, Anime Cube) : trois plans dans la cour de « La lame rouge »
// (image 0 = gros plan de visage, 1 = plan moyen à deux personnages à des distances différentes, 2 = plan large).
// Rendu (entrée réduite) : ../../node_modules/.bin/remotion render src/index-flou-fond.ts TestFlouFond out/t4/flou-fond/avant --sequence --image-format=png --concurrency=1
// puis la même chose avec --props='{"flouFond":5}' dans out/t4/flou-fond/apres ; `{"repere":true}` = disque magenta sur les têtes (masques).
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V3} from "./Decor4";
import {Eclairage4} from "./Eclairage4";
import {LIEUX} from "./Decors4";
import {figurant} from "./Troupe4";
import {placesRangs} from "./LieuxLameRouge";

type Acteur = {tenue: Tenue4; pos: V3; lacet: number; expr?: Perso4Props["expr"]; sujet?: boolean};
type Cas = {nom: string; de: V3; vers: V3; fov: number; acteurs: Acteur[]; rayon: number};
const FIG = (g: number) => figurant(g, {maison: "village"});
const T = 4.7;
const CAS: Cas[] = [
	{nom: "gros", de: [0.5, 4.9, 15.8], vers: [0, 4.6, 6], fov: 32, rayon: 2.6, acteurs: [{tenue: FIG(12), pos: [0, 0, 6], lacet: 3, expr: "determine", sujet: true}]},
	{nom: "moyen", de: [0.6, 5.2, 20], vers: [0.4, 4.2, 3], fov: 40, rayon: 3,
		acteurs: [{tenue: FIG(12), pos: [-1.8, 0, 6], lacet: 10, expr: "sourire", sujet: true}, {tenue: FIG(7), pos: [2.4, 0, 0], lacet: -12, expr: "surpris", sujet: true}]},
	{nom: "large", de: [14, 15, 34], vers: [0, 5, -14], fov: 52, rayon: 8,
		acteurs: [{tenue: FIG(7), pos: [0, 0, -3], lacet: 0, sujet: true}, ...placesRangs(6).map((q, i) => ({tenue: figurant(i + 40, {maison: "village"}), pos: [q.x, 0, q.z] as V3, lacet: q.lacet}))]},
];
export const N_TEST_FLOU_FOND = CAS.length;

const Scene: React.FC<{c: Cas; flouFond?: number; repere?: boolean}> = ({c, flouFond, repere}) => {
	const pret = usePret4(), t = 1.3, L = LIEUX.lrCour, O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const Lieu = L.Comp as React.FC<Record<string, unknown>>;
	const sujets = c.acteurs.filter((a) => a.sujet).map((a) => new THREE.Vector3(...w([a.pos[0], T, a.pos[2]])));
	return (
		<>
			<Cam4 v={{de: new THREE.Vector3(...w(c.de)), vers: new THREE.Vector3(...w(c.vers)), fov: c.fov}} k={0} t={t} />
			<Eclairage4 amb="jour" {...L.ecl} cible={w(c.vers)} sujets={sujets} rayon={c.rayon} {...(flouFond !== undefined ? {flouFond} : {})} />
			<group position={O}><Lieu t={t} /></group>
			{pret && c.acteurs.map((a, i) => <Perso4 key={i} nom={"F" + i} ouverts pos={w(a.pos)} lacet={a.lacet} t={t} ampl={0} {...a.tenue} expr={a.expr ?? "neutre"} />)}
			{repere && sujets.map((s, i) => <mesh key={"r" + i} position={s} renderOrder={99}><sphereGeometry args={[0.6, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh>)}
		</>
	);
};
export const TestFlouFond: React.FC = () => {
	const f = useCurrentFrame(), ip = getInputProps() as {flouFond?: number; repere?: boolean};
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
				<Scene c={CAS[Math.min(f, CAS.length - 1)]} flouFond={ip.flouFond} repere={ip.repere} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
