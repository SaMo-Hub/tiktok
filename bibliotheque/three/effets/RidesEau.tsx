// Ronds qui courent à la surface d'une eau calme (rire, caillou, écho) : anneaux fins additifs posés à plat.
// Aucune dépendance à un fichier de chaîne : three + react seulement. Géométrie et matières en cache (rien de recréé par image).
import React, {useMemo} from "react";
import * as THREE from "three";

let GEO: THREE.RingGeometry | null = null;
const geo = () => (GEO ??= new THREE.RingGeometry(0.965, 1, 96));

/** @brique effets — ronds sur l'eau : `n` anneaux fins additifs posés à plat (plan xz) qui partent de `p`, s'élargissent jusqu'à `r` et s'effacent (un tous les `pas` s) ; `age` en s depuis l'impact (< 0 : rien), `duree` d'un anneau, `c` couleur claire, `force` 0…1 (`three/effets/RidesEau.tsx`) */
export const RidesEau: React.FC<{p?: [number, number, number]; age: number; n?: number; r?: number; pas?: number; duree?: number; c?: string; force?: number}> = ({p = [0, 0, 0], age, n = 4, r = 14, pas = 0.22, duree = 1.6, c = "#cfe0ff", force = 0.8}) => {
	const mats = useMemo(() => Array.from({length: 8}, () => new THREE.MeshBasicMaterial({color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide})), [c]);
	return (
		<group position={p}>
			{mats.slice(0, Math.min(8, n)).map((m, i) => {
				const u = (age - i * pas) / duree, vu = u > 0 && u < 1;
				m.opacity = vu ? force * (1 - u) ** 1.4 * Math.min(1, u * 8) : 0;
				const s = vu ? r * (0.08 + 0.92 * Math.sqrt(u)) : 0.001;
				return <mesh key={i} visible={vu} geometry={geo()} material={m} rotation={[-Math.PI / 2, 0, 0]} scale={[s, s, 1]} />;
			})}
		</group>
	);
};
