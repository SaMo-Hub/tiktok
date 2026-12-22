// Lunettes de Nao pour la version « contour » : plus grandes (autour des yeux agrandis) et en aplat `MeshBasicMaterial`, que le
// contour ignore (avec un contour, la monture devenait un masque noir). Géométries et matériaux créés une seule fois.
import React from "react";
import * as THREE from "three";

const MONTURE = new THREE.MeshBasicMaterial({color: "#2a1a14", toneMapped: false});
const VERRE = new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0.05, depthWrite: false});
const R = 0.2, ECART = 0.228, Y = -0.1;
const CERCLE = new THREE.TorusGeometry(R, 0.0125, 8, 44), DISQUE = new THREE.CircleGeometry(R, 32);
const PONT = new THREE.TorusGeometry(0.03, 0.01, 6, 12, Math.PI), BRANCHE = new THREE.BoxGeometry(0.018, 0.022, 0.5);

export const LunettesAC: React.FC = () => {
	const az = Math.asin(ECART / 0.62), z = Math.cos(az) * 0.62 + 0.045;
	return (<group>
		{[-1, 1].map((k) => (<group key={k} position={[k * ECART, Y, z]} rotation={[0, k * az * 0.9, 0]}>
			<mesh geometry={CERCLE} material={MONTURE} /><mesh geometry={DISQUE} material={VERRE} />
		</group>))}
		<mesh geometry={PONT} material={MONTURE} position={[0, Y + 0.035, z + 0.02]} />
		{[-1, 1].map((k) => <mesh key={`b${k}`} geometry={BRANCHE} material={MONTURE} position={[k * 0.605, Y + 0.03, 0.17]} rotation={[0, k * 0.07, 0]} />)}
	</group>);
};
