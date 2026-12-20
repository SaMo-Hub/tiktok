// Accessoires de la troupe « style Toro » (nouvelle chaîne, 20/12/2026) : seulement les cheveux (aucune pièce de costume en 3D).
import React, {useMemo} from "react";
import * as THREE from "three";
import {Coif, coiffure} from "./Cheveux4";

const MATS = new Map<string, THREE.Material>();
/** Cheveux posés en `extraTete` d'un personnage `chauve` : la géométrie d'une coupe de `Cheveux4` (`animeToro`, `animeMia`,
 *  `animeJade`) avec un matériau propre, comme `CheveuxDuo` (couleurs de sommets ×≈2,6, d'où `color` 0,4 ; plancher émissif pour
 *  un blanc ou un blond pâle lumineux) plus un `sheen` coloré : reflets bordeaux de Jade, lustre doux du blanc de Toro. */
export const CheveuxToro: React.FC<{style: Coif; c: string; emissif?: number; reflet?: string; sheen?: number; rugosite?: number; /** volume (× par axe) */ echelle?: [number, number, number]}> = ({style, c, emissif = 0.2, reflet, sheen = 0, rugosite = 0.6, echelle = [1, 1, 1]}) => {
	const geo = useMemo(() => coiffure(style, c, c), [style, c]);
	const cle = `${c}-${emissif}-${reflet}-${sheen}-${rugosite}`;
	let m = MATS.get(cle);
	if (!m) {
		m = new THREE.MeshPhysicalMaterial({vertexColors: true, color: new THREE.Color(0.4, 0.4, 0.4), roughness: rugosite, metalness: 0,
			emissive: new THREE.Color(c), emissiveIntensity: emissif, side: THREE.DoubleSide,
			sheen, sheenColor: new THREE.Color(reflet ?? c), sheenRoughness: 0.35});
		MATS.set(cle, m);
	}
	return geo ? <mesh geometry={geo} material={m} scale={[0.99 * echelle[0], echelle[1], 0.99 * echelle[2]]} position={[0, 0.03, 0]} castShadow receiveShadow /> : null;
};
