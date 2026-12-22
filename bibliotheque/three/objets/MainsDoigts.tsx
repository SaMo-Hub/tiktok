import React from "react";
import * as THREE from "three";

const boite = new THREE.BoxGeometry(1, 1, 1);
const mats = new Map<string, THREE.MeshStandardMaterial>();
const mat = (c: string) => {let m = mats.get(c); if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: 0.85, flatShading: true}); mats.set(c, m);} return m;};
const B: React.FC<{p: [number, number, number]; s: [number, number, number]; c: string}> = ({p, s, c}) => <mesh geometry={boite} material={mat(c)} position={p} scale={s} castShadow receiveShadow />;
export type MainDoigts = {peau: string; manche: string; poignet?: string};
const Main: React.FC<MainDoigts & {pli: number}> = ({peau, manche, poignet, pli}) => (<>
	<B p={[-2.85, 0, 0]} s={[4.2, 0.78, 0.7]} c={manche} />
	<B p={[-0.72, 0, 0]} s={[0.22, 0.86, 0.78]} c={poignet ?? manche} />
	<B p={[-0.3, 0, 0]} s={[0.66, 0.66, 0.3]} c={peau} />
	{[0.245, 0.082, -0.082, -0.245].map((y, i) => (
		<group key={i} position={[0.02, y, 0]} rotation={[0, -0.75 * pli, (1 - pli) * (1.5 - i) * 0.11]}>
			<B p={[0.19, 0, 0]} s={[0.42, 0.145, 0.19]} c={peau} />
			<group position={[0.38, 0, 0]} rotation={[0, -1.35 * pli - 0.12, 0]}><B p={[0.15, 0, 0]} s={[0.34, 0.14, 0.175]} c={peau} /></group>
		</group>
	))}
	<group position={[-0.34, 0.34, 0.06]} rotation={[0, -0.3 * pli, 0.75 - 0.6 * pli]}><B p={[0.2, 0, 0]} s={[0.46, 0.17, 0.2]} c={peau} /></group>
</>);
/** @brique objets — gros plan de deux mains à doigts articulés qui se tiennent (vues de profil, face +z), manches comprises (elles sortent du cadre) : `ouvre` 0 = serrées, 0…0,5 les doigts s'ouvrent, 0,5…1 les mains s'écartent et retombent. Environ 1,4 de large pour la prise, à mettre à l'échelle. */
export const MainsQuiSeTiennent: React.FC<{gauche: MainDoigts; droite: MainDoigts; ouvre?: number; decale?: number; ecart?: number}> = ({gauche, droite, ouvre = 0, decale = -0.02, ecart = 0.2}) => {
	const lis = (a: number, b: number) => {const k = Math.min(1, Math.max(0, (ouvre - a) / (b - a))); return k * k * (3 - 2 * k);};
	const pli = 1 - lis(0, 0.55), e = lis(0.35, 1);
	return (<>
		<group position={[-0.02 - 0.75 * e, -0.35 * e, -ecart]} rotation={[0, 0, -0.22 * e]}><Main {...gauche} pli={pli} /></group>
		<group position={[0.02 + 0.75 * e, decale - 0.35 * e, ecart]} rotation={[0, Math.PI, -0.22 * e]}><Main {...droite} pli={pli} /></group>
	</>);
};
/** @brique objets — une seule main à doigts articulés et sa manche (paume à l'origine, doigts vers +x, ~0,7 devant l'origine) : `pli` 0 = tendue, 1 = refermée ; pour tendre, pincer ou prendre un objet en gros plan (miroir : tourner de π autour de y). */
export const MainDoigtsSeule = Main;
