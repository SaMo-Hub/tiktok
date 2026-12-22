// Nuages en volume (kit t4, 22/12/2026, nés de « La maison la plus haute ») : grappes de sphères blanches douces, ombrées dessous,
// une seule instance de maillage par couche. Tout est calculé depuis `t` (s) : rendu image par image sûr. Aucune dépendance à une chaîne.
import React, {useMemo} from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const alea = (s: number) => {let a = s >>> 0; return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};};
let GEO: THREE.IcosahedronGeometry | null = null;
const geoPuff = () => (GEO ??= new THREE.IcosahedronGeometry(1, 2));
const MATS = new Map<string, THREE.MeshStandardMaterial>();
const matNuage = (emi: string, k: number) => {
	const cle = emi + k; let m = MATS.get(cle);
	if (!m) {m = new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 1, emissive: emi, emissiveIntensity: k}); MATS.set(cle, m);}
	return m;
};

/** @brique decors — couche de nuages en volume (cumulus : grappes de sphères douces, dessus blanc, dessous bleu-gris, plus plats en bas) qui dérivent lentement ; `centre` (milieu de la couche), `etendue` [x, z], `epaisseur` (y), `n` nuages, `taille` (largeur d'un nuage ~ 150 × taille), `seed`, `t` (s) + `vitesse` (unités/s le long de x), `ombre` = teinte du dessous, `lueur` = teinte propre (évite les dessous noirs) ; `trous` = zones [x, z, rayon] sans nuage (axe d'une tour filmée de près) */
export const NuagesVolume: React.FC<{centre?: V3; etendue?: [number, number]; epaisseur?: number; n?: number; taille?: number; seed?: number; t?: number; vitesse?: number; ombre?: string; lueur?: string; trous?: V3[]}> =
({centre = [0, 0, 0], etendue = [1400, 1400], epaisseur = 60, n = 40, taille = 1, seed = 7, t = 0, vitesse = 1.2, ombre = "#9fb4dc", lueur = "#dfe8ff", trous = []}) => {
	const im = useMemo(() => {
		const r = alea(seed), pf: {p: V3; s: V3; c: THREE.Color}[] = [], cb = new THREE.Color("#ffffff"), co = new THREE.Color(ombre);
		for (let i = 0; i < n; i++) {
			const cx = (r() - 0.5) * etendue[0], cz = (r() - 0.5) * etendue[1], cy = (r() - 0.5) * epaisseur;
			if (trous.some(([x, z, rr]) => Math.hypot(cx - x, cz - z) < rr)) continue;
			const w = (100 + r() * 110) * taille, np = 12 + Math.floor(r() * 9), haut = w * (0.16 + r() * 0.1);
			for (let k = 0; k < np; k++) {
				const u = (k + r() * 0.8) / np, arc = Math.sin(Math.PI * u), rad = w * (0.07 + 0.13 * arc) * (0.75 + r() * 0.5);
				const y = cy + haut * arc * (0.25 + r() * 0.75), x = cx + (u - 0.5) * w, z = cz + (r() - 0.5) * w * 0.28;
				const hh = THREE.MathUtils.clamp((y - cy) / (haut + 1) + 0.15, 0, 1);
				pf.push({p: [x, y, z], s: [rad, rad * 0.72, rad], c: co.clone().lerp(cb, 0.35 + 0.65 * hh)});
			}
			for (let k = 0; k < 3; k++) { // socle plat sous la grappe
				const x = cx + (r() - 0.5) * w * 0.7, z = cz + (r() - 0.5) * w * 0.25, rad = w * (0.12 + r() * 0.07);
				pf.push({p: [x, cy, z], s: [rad, rad * 0.45, rad * 0.9], c: co.clone().lerp(cb, 0.25)});
			}
		}
		const m = new THREE.InstancedMesh(geoPuff(), matNuage(lueur, 0.3), Math.max(1, pf.length)), o = new THREE.Object3D();
		pf.forEach((a, i) => {o.position.set(...a.p); o.scale.set(...a.s); o.rotation.set(0, i * 1.7, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, a.c);});
		m.count = pf.length; m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false;
		return m;
	}, [centre[0], centre[1], centre[2], etendue[0], etendue[1], epaisseur, n, taille, seed, ombre, lueur, JSON.stringify(trous)]);
	return <group position={[centre[0] + t * vitesse, centre[1], centre[2]]}><primitive object={im} /></group>;
};
