// Le cœur du pouvoir : il flotte au-dessus de la tête de quelqu'un qui a un crush sur toi.
// Coque translucide + remplissage lumineux coupé à la hauteur `plein` (0 à 1).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useLook} from './look';

const forme = (() => {
	const pts: THREE.Vector2[] = [];
	for (let i = 0; i < 64; i++) {
		const t = (i / 64) * Math.PI * 2;
		const x = 16 * Math.sin(t) ** 3;
		const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
		pts.push(new THREE.Vector2(x / 34, y / 34));
	}
	return new THREE.Shape(pts);
})();

const H = 0.92; // hauteur de la forme (≈ de -0.5 à +0.42 avant centrage)

export const Coeur: React.FC<{position: [number, number, number]; taille?: number; plein?: number; rotY?: number}> = ({
	position,
	taille = 0.22,
	plein = 1,
	rotY = 0,
}) => {
	const look = useLook();
	const geo = useMemo(() => {
		const g = new THREE.ExtrudeGeometry(forme, {
			depth: 0.18,
			bevelEnabled: true,
			bevelThickness: 0.12,
			bevelSize: 0.08,
			bevelSegments: look.flat ? 1 : 6,
			curveSegments: look.flat ? 4 : 16,
		});
		g.center();
		if (look.flat) return g.toNonIndexed();
		return g;
	}, [look.flat]);
	const yCoupe = position[1] - (H * taille) / 2 + plein * H * taille * 1.08;
	const plan = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, -1, 0), yCoupe)], [yCoupe]);
	return (
		<group position={position} rotation={[0, rotY, 0]} scale={taille}>
			{/* liseré blanc lumineux + coque de verre rose : on voit la forme même vide */}
			<mesh geometry={geo} scale={1.1}>
				<meshBasicMaterial color="#ffe3ee" side={THREE.BackSide} transparent opacity={0.9} toneMapped={false} />
			</mesh>
			<mesh geometry={geo}>
				<meshStandardMaterial color="#ffb3cb" transparent opacity={0.45} roughness={0.2} depthWrite={false} />
			</mesh>
			<mesh geometry={geo} scale={0.999}>
				<meshStandardMaterial
					color="#ff4f86"
					emissive="#ff3d7a"
					emissiveIntensity={0.6 + plein * 1.6}
					roughness={0.3}
					clippingPlanes={plan}
					flatShading={look.flat}
				/>
			</mesh>
			<pointLight color="#ff6b9a" intensity={plein * 1.2} distance={1.1} decay={2} />
		</group>
	);
};
