// Biscotte, le beagle de Léo (ville-absurde, « Les lutins », 17/12/2026) : chien en blocs arrondis dans le style t4 (même facture que
// les personnages R6 : volumes simples, couleurs franches, visage lisible de loin). Tricolore : dos noir, tête, oreilles et flancs
// feu, museau, liste, poitrail, pattes et bout de la queue blancs. Repère : pattes au sol (y 0), truffe vers +z ; ~1,4 unité au
// garrot (≈ 40 cm), 2,9 de long avec la tête.
//  <Biscotte p ry t pose expr tete queue marche bouche gueule oreilles />
//  - `pose` : "debout" | "assis" | "couche" | "renifle" (tête au sol, la truffe qui frémit) ;
//  - `expr` : "neutre" | "content" (yeux plissés, langue) | "indigne" (sourcils froncés en V, babines serrées) | "surpris" | "triste" ;
//  - `tete` [lacet, tangage] en degrés (+ = tourne vers sa gauche / lève le nez) ; `queue` 0…1 = remue ; `marche` = vitesse de marche
//    (0 = immobile, 1 = pas) ; `bouche` 0…1 ouvre la gueule ; `gueule` = objet tenu dans la gueule (chaussure, enveloppe) : repère
//    entre les mâchoires, +z vers l'avant ; `oreilles` 0…1 = dressées (« Biscotte dresse l'oreille »).
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mat4} from "./Perso4";
import type {V3} from "./Decor4";

const rad = THREE.MathUtils.degToRad;
const C = {feu: "#c47a36", feuF: "#9a5a26", noir: "#1e1a1a", blanc: "#f6f1e8", oreille: "#7a4622", truffe: "#141214", langue: "#e46a78", oeil: "#100c0c"};
const geo = new Map<string, THREE.BufferGeometry>();
const rb = (w: number, h: number, d: number, r = 0.1) => {const k = `${w},${h},${d},${r}`; let g = geo.get(k); if (!g) {g = new RoundedBoxGeometry(w, h, d, 3, r); geo.set(k, g);} return g;};
export type PoseChien = "debout" | "assis" | "couche" | "renifle";
export type ExprChien = "neutre" | "content" | "indigne" | "surpris" | "triste";
export type BiscotteProps = {p?: V3; ry?: number; t?: number; pose?: PoseChien; expr?: ExprChien; tete?: [number, number]; queue?: number; marche?: number; bouche?: number; gueule?: React.ReactNode; oreilles?: number; s?: number};

/** Une patte : pivot en haut (`y0`), longueur `l`, blanche avec chaussette feu en haut ; `a` = balancement (degrés). */
const Patte: React.FC<{x: number; y0: number; z: number; l: number; a?: number; ax?: number}> = ({x, y0, z, l, a = 0, ax = 0}) => (
	<group position={[x, y0, z]} rotation={[rad(a), 0, rad(ax)]}>
		<mesh geometry={rb(0.36, l, 0.38, 0.12)} material={mat4(C.blanc, 0.85)} position={[0, -l / 2, 0]} castShadow receiveShadow />
		<mesh geometry={rb(0.4, 0.34, 0.44, 0.12)} material={mat4(C.blanc, 0.85)} position={[0, -l + 0.12, 0.05]} castShadow />
	</group>
);

const Tete: React.FC<{expr: ExprChien; bouche: number; oreilles: number; t: number; gueule?: React.ReactNode; renifle: boolean}> = ({expr, bouche, oreilles, t, gueule, renifle}) => {
	const sourcil = expr === "indigne" ? 24 : expr === "triste" ? -22 : expr === "surpris" ? -8 : 0, sy = expr === "surpris" ? 0.07 : expr === "indigne" ? -0.03 : 0;
	const paupiere = expr === "content" ? 0.75 : expr === "indigne" ? 0.42 : expr === "triste" ? 0.35 : expr === "surpris" ? 0 : 0.12;
	const oeilS = expr === "surpris" ? 1.25 : 1;
	const flap = Math.sin(t * 3.1) * 3, dresse = oreilles;
	const nez = renifle ? Math.sin(t * 22) * 0.012 : 0;
	return (<group>
		{/* crâne feu, liste blanche, joues */}
		<mesh geometry={rb(0.84, 0.76, 0.82, 0.22)} material={mat4(C.feu, 0.8)} castShadow receiveShadow />
		<mesh geometry={rb(0.2, 0.5, 0.2, 0.08)} material={mat4(C.blanc, 0.85)} position={[0, 0.16, 0.34]} rotation={[rad(-18), 0, 0]} />
		{/* museau blanc, truffe, bouche */}
		<group position={[0, -0.14, 0.46]}>
			<mesh geometry={rb(0.52, 0.4, 0.56, 0.16)} material={mat4(C.blanc, 0.85)} position={[0, 0.02, 0.12]} castShadow />
			<mesh material={mat4(C.truffe, 0.25)} position={[0, 0.14 + nez, 0.42]} scale={[1.25, 0.85, 0.8]}><sphereGeometry args={[0.1, 16, 10]} /></mesh>
			{/* mâchoire du bas : s'ouvre autour de l'arrière */}
			<group position={[0, -0.14, -0.1]} rotation={[rad(24 * bouche), 0, 0]}>
				<mesh geometry={rb(0.44, 0.14, 0.5, 0.06)} material={mat4(C.blanc, 0.85)} position={[0, -0.04, 0.24]} castShadow />
				{(expr === "content" || bouche > 0.3) && <mesh material={mat4(C.langue, 0.5)} position={[0, 0.02, 0.32]} scale={[0.14, 0.04, 0.18]}><sphereGeometry args={[1, 12, 8]} /></mesh>}
			</group>
			<mesh material={mat4("#3a2a26", 0.7)} position={[0, -0.12, 0.38]} scale={[0.2, 0.014, 0.02]}><sphereGeometry args={[1, 8, 6]} /></mesh>
			{gueule && <group position={[0, -0.16, 0.42]}>{gueule}</group>}
		</group>
		{/* yeux : bille noire brillante, paupière couleur feu qui descend, sourcil */}
		{[-1, 1].map((k) => (<group key={k} position={[k * 0.21, 0.08, 0.41]}>
			<mesh material={mat4(C.oeil, 0.15)} scale={[oeilS, oeilS, 0.6]}><sphereGeometry args={[0.085, 16, 12]} /></mesh>
			<mesh material={mat4("#ffffff", 0.2, 0, 0.6)} position={[k * -0.02 + 0.02, 0.03, 0.05]}><sphereGeometry args={[0.022, 8, 6]} /></mesh>
			{paupiere > 0 && <mesh material={mat4(C.feu, 0.8)} position={[0, 0.095 - paupiere * 0.09, 0.01]} rotation={[0, 0, k * rad(expr === "indigne" ? 14 : expr === "triste" ? -12 : 0)]} scale={[0.115, 0.05 + paupiere * 0.04, 0.07]}><sphereGeometry args={[1, 14, 8]} /></mesh>}
			{expr === "content" && <mesh material={mat4(C.oeil, 0.5)} position={[0, 0.0, 0.055]} rotation={[0, 0, 0]}><torusGeometry args={[0.06, 0.014, 6, 12, Math.PI]} /></mesh>}
			<mesh material={mat4(C.feuF, 0.8)} position={[k * 0.01, 0.17 + sy, 0.02]} rotation={[0, 0, k * rad(sourcil)]} scale={[1, 1, 1]}><boxGeometry args={[0.16, 0.04, 0.04]} /></mesh>
		</group>))}
		{/* oreilles longues et tombantes (feu foncé) */}
		{[-1, 1].map((k) => (<group key={`o${k}`} position={[k * 0.42, 0.24, -0.06]} rotation={[rad(-6 + flap * 0.3 - 30 * dresse), 0, k * rad(8 + flap + 50 * dresse)]}>
			<mesh geometry={rb(0.12, 0.78, 0.44, 0.06)} material={mat4(C.oreille, 0.85)} position={[k * 0.06, -0.36, 0]} castShadow receiveShadow />
		</group>))}
	</group>);
};

export const Biscotte: React.FC<BiscotteProps & {/** écharpe vert et rouge autour du cou (« La boule à neige », 18/12/2026) */ echarpe?: boolean}> = ({p = [0, 0, 0], ry = 0, t = 0, pose = "debout", expr = "neutre", tete = [0, 0], queue = 0.5, marche = 0, bouche = 0, gueule, oreilles = 0, s = 1, echarpe = false}) => {
	const souffle = Math.sin(t * 4.2) * 0.012, ph = t * 7 * marche, pas = marche ? 24 : 0;
	const qa = Math.sin(t * 14) * 28 * queue;
	const renifle = pose === "renifle";
	const corpsRot = pose === "assis" ? -34 : pose === "renifle" ? 6 : 0;
	const yCorps = pose === "couche" ? 0.62 : 1.5;
	const teteRot: [number, number] = renifle ? [tete[0] + Math.sin(t * 2.5) * 10, -40 + Math.sin(t * 6) * 4] : tete;
	// assis : le corps pivote autour des hanches (arrière), posées bas ; les pattes avant restent tendues jusqu'au sol
	const hanche: V3 = pose === "assis" ? [0, 0.62, -0.75] : [0, yCorps, -0.75];
	const corps = useMemo(() => new THREE.Matrix4(), []);
	corps.compose(new THREE.Vector3(...hanche), new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(corpsRot), 0, 0)), new THREE.Vector3(1, 1, 1));
	const epaule = new THREE.Vector3(0, -0.15, 1.5).applyMatrix4(corps); // repère : hanches à z 0, épaules à z 1,5
	return (<group position={p} rotation={[0, rad(ry), 0]} scale={s}>
		<group matrixAutoUpdate={false} matrix={corps}>
			<group scale={[1, 1 + souffle, 1]}>
				{/* corps feu, selle noire, ventre et poitrail blancs */}
				<mesh geometry={rb(1.1, 0.98, 2.3, 0.3)} material={mat4(C.feu, 0.8)} position={[0, 0, 0.75]} castShadow receiveShadow />
				<mesh geometry={rb(1.16, 0.5, 1.6, 0.22)} material={mat4(C.noir, 0.75)} position={[0, 0.3, 0.55]} castShadow />
				<mesh geometry={rb(0.86, 0.36, 1.9, 0.16)} material={mat4(C.blanc, 0.85)} position={[0, -0.36, 0.8]} />
				<mesh geometry={rb(0.8, 0.8, 0.3, 0.2)} material={mat4(C.blanc, 0.85)} position={[0, -0.12, 1.84]} />
			</group>
			{/* queue dressée, bout blanc */}
			<group position={[0, 0.32, -0.32]} rotation={[rad(-35 + (pose === "assis" ? 50 : 0)), rad(qa), 0]}>
				<mesh material={mat4(C.feu, 0.8)} position={[0, 0.0, -0.36]} rotation={[rad(-60), 0, 0]} castShadow><cylinderGeometry args={[0.07, 0.11, 0.8, 10]} /></mesh>
				<mesh material={mat4(C.blanc, 0.85)} position={[0, 0.3, -0.56]} rotation={[rad(-60), 0, 0]} castShadow><capsuleGeometry args={[0.08, 0.2, 4, 10]} /></mesh>
			</group>
			{/* pattes arrière (sauf couché/assis : repliées) */}
			{pose === "debout" || pose === "renifle" ? [-1, 1].map((k) => <Patte key={k} x={k * 0.34} y0={-0.2} z={0.05} l={1.28} a={Math.sin(ph + (k > 0 ? Math.PI : 0)) * pas} />)
				: [-1, 1].map((k) => (<group key={k} position={[k * 0.42, -0.3, 0.2]} rotation={[rad(pose === "assis" ? 34 : 0), 0, 0]}>
					<mesh geometry={rb(0.38, 0.5, 1.0, 0.16)} material={mat4(C.feu, 0.8)} position={[0, -0.05, 0.15]} castShadow />
					<mesh geometry={rb(0.38, 0.28, 0.6, 0.1)} material={mat4(C.blanc, 0.85)} position={[0, -0.25, 0.55]} castShadow />
				</group>))}
			{/* couché : pattes avant allongées devant le poitrail (dans le repère du corps) */}
			{pose === "couche" && [-1, 1].map((k) => <mesh key={`pa${k}`} geometry={rb(0.36, 0.32, 1.3, 0.12)} material={mat4(C.blanc, 0.85)} position={[k * 0.32, -0.32, 2.05]} castShadow receiveShadow />)}
			{echarpe && (<group position={[0, 0.5, 1.72]} rotation={[rad(-62 + corpsRot * 0.2), 0, 0]}>
				<mesh material={mat4("#c8302a", 0.9)}><torusGeometry args={[0.55, 0.17, 8, 18]} /></mesh>
				<mesh material={mat4("#2f7a3e", 0.9)} position={[0, 0, 0.1]}><torusGeometry args={[0.56, 0.1, 8, 18]} /></mesh>
				<mesh material={mat4("#c8302a", 0.9)} position={[0.22, -0.2, 0.52]} rotation={[0.3, 0, 0.2]}><boxGeometry args={[0.3, 0.62, 0.1]} /></mesh>
			</group>)}
			{/* tête au bout du cou */}
			<group position={[0, 0.52, 1.9]} rotation={[rad(-corpsRot * 0.7), 0, 0]}>
				<group rotation={[rad(-teteRot[1]), rad(teteRot[0]), 0]} rotation-order="YXZ">
					<group position={[0, 0.25, 0.15]}><Tete expr={expr} bouche={bouche} oreilles={oreilles} t={t} gueule={gueule} renifle={renifle} /></group>
				</group>
			</group>
		</group>
		{/* pattes avant : de l'épaule au sol (debout, assis, renifle), allongées devant (couché) */}
		{pose === "couche" ? null : [-1, 1].map((k) => <Patte key={k} x={k * 0.34} y0={epaule.y} z={epaule.z} l={epaule.y + 0.02} a={Math.sin(ph + (k > 0 ? 0 : Math.PI)) * pas} />)}
	</group>);
};
