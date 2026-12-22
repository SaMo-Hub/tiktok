// Nuée de petits oiseaux qui traverse le ciel (créée pour « Dix pas », a55, 22/12/2026 ; générique). Trois maillages instanciés (corps,
// aile gauche, aile droite) : un seul appel de dessin par pièce, aucune géométrie ni matière créée pendant le rendu.
import React, {useLayoutEffect, useMemo} from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const fr = (x: number) => x - Math.floor(x);
const h1 = (i: number, s = 1) => fr(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

let GEO: {corps: THREE.BufferGeometry; aile: THREE.BufferGeometry} | null = null;
const geos = () => {
	if (GEO) return GEO;
	// corps : fuseau à 4 pans, bec vers +z
	const corps = new THREE.BufferGeometry();
	const P = [0, 0, 0.32, 0.07, 0, 0, 0, 0.06, 0, -0.07, 0, 0, 0, -0.05, 0, 0, 0.01, -0.34];
	corps.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
	corps.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, 5, 2, 1, 5, 3, 2, 5, 4, 3, 5, 1, 4]);
	corps.computeVertexNormals();
	// aile : pointe effilée vers +x, bord d'attaque arrondi vers l'avant
	const aile = new THREE.BufferGeometry();
	const A = [0, 0, 0.16, 0, 0, -0.12, 0.3, 0, 0.1, 0.58, 0, -0.06, 0.34, 0, -0.14];
	aile.setAttribute("position", new THREE.Float32BufferAttribute(A, 3));
	aile.setIndex([0, 1, 4, 0, 4, 2, 2, 4, 3]);
	aile.computeVertexNormals();
	GEO = {corps, aile};
	return GEO;
};
const MATS = new Map<string, THREE.MeshStandardMaterial>();
const matOiseau = (c: string) => {let m = MATS.get(c); if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: 0.9, side: THREE.DoubleSide}); MATS.set(c, m);} return m;};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _d = new THREE.Vector3(), _o = new THREE.Vector3(), _q3 = new THREE.Quaternion();
const Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);

/** Temps de vol effectif (s depuis `t0`) et visibilité d'une nuée qui s'efface à `efface` et réapparaît à `revient` au même endroit. */
export const tempsNuee = (t: number, t0 = 0, efface?: number, revient?: number): {tv: number; vu: boolean} => {
	if (efface === undefined || t < efface) return {tv: t - t0, vu: t >= t0};
	if (revient === undefined || t < revient) return {tv: efface - t0, vu: false};
	return {tv: efface - t0 + (t - revient), vu: true};
};
/** Centre de la nuée au temps `t` (même calcul que le composant), pour caler une caméra ou l'instant `efface`. */
export const centreNuee = (t: number, de: V3, vers: V3, duree: number, t0 = 0, efface?: number, revient?: number): V3 => {
	const u = cl(tempsNuee(t, t0, efface, revient).tv / duree);
	return [de[0] + (vers[0] - de[0]) * u, de[1] + (vers[1] - de[1]) * u + Math.sin(u * Math.PI) * 2, de[2] + (vers[2] - de[2]) * u];
};

/** @brique objets — nuée de `n` petits oiseaux (silhouettes sombres à ailes battantes, instanciés) qui traverse le ciel de `de` à `vers` en `duree` s à partir de `t0` ; nuage de forme vivante (`etale` = rayon), `s` = envergure ~1,2 × s, `c` couleur ; `efface` = instant où toute la nuée disparaît net (une image), `revient` = instant où elle réapparaît au même endroit et repart ; `centreNuee(t, …)` donne son centre (`three/objets/Nuee.tsx`) */
export const Nuee: React.FC<{t: number; de: V3; vers: V3; duree?: number; t0?: number; n?: number; s?: number; etale?: number; c?: string; efface?: number; revient?: number; graine?: number; battement?: number}> = ({
	t, de, vers, duree = 8, t0 = 0, n = 30, s = 1, etale = 5, c = "#2a2630", efface, revient, graine = 3, battement = 7}) => {
	const o = useMemo(() => {
		const g = geos(), m = matOiseau(c);
		const corps = new THREE.InstancedMesh(g.corps, m, n), ailes = new THREE.InstancedMesh(g.aile, m, n * 2);
		for (const x of [corps, ailes]) {x.frustumCulled = false; x.castShadow = false; x.receiveShadow = false;}
		return {corps, ailes};
	}, [n, c]);
	useLayoutEffect(() => () => {o.corps.dispose(); o.ailes.dispose();}, [o]);
	const {tv, vu} = tempsNuee(t, t0, efface, revient);
	useLayoutEffect(() => {
		const u = cl(tv / duree);
		_d.set(vers[0] - de[0], vers[1] - de[1], vers[2] - de[2]).normalize();
		_q.setFromUnitVectors(Z, _d);
		const cx = de[0] + (vers[0] - de[0]) * u, cy = de[1] + (vers[1] - de[1]) * u + Math.sin(u * Math.PI) * 2, cz = de[2] + (vers[2] - de[2]) * u;
		for (let i = 0; i < n; i++) {
			const a = h1(i, graine), b = h1(i, graine + 1), k = h1(i, graine + 2), ph = h1(i, graine + 3) * 6.28;
			// nuage aplati, étiré dans le sens du vol, qui respire
			_o.set((a - 0.5) * 2 * etale * (1 + 0.15 * Math.sin(tv * 0.9 + ph)), (b - 0.5) * etale * 0.55 + Math.sin(tv * 1.7 + ph) * 0.35, (k - 0.5) * 2.4 * etale + Math.cos(tv * 1.1 + ph) * 0.6);
			_o.applyQuaternion(_q);
			_p.set(cx + _o.x, cy + _o.y, cz + _o.z);
			const roulis = Math.sin(tv * 1.3 + ph) * 0.25, ss = s * (0.8 + 0.4 * h1(i, graine + 4));
			_e.set(Math.sin(tv * 2 + ph) * 0.12, 0, roulis); _q2.setFromEuler(_e).premultiply(_q);
			_s.set(ss, ss, ss); _m.compose(_p, _q2, _s); o.corps.setMatrixAt(i, _m);
			const bat = Math.sin(tv * battement * (0.85 + 0.3 * h1(i, graine + 5)) + ph) * 0.95 + 0.15;
			for (const cote of [1, -1]) {
				_e.set(0, 0, bat * cote); _q3.setFromEuler(_e);
				_m.compose(_p, _q3.premultiply(_q2), _s.set(ss * cote, ss, ss));
				o.ailes.setMatrixAt(i * 2 + (cote > 0 ? 0 : 1), _m);
			}
		}
		o.corps.instanceMatrix.needsUpdate = true; o.ailes.instanceMatrix.needsUpdate = true;
	});
	if (!vu) return null;
	return <><primitive object={o.corps} /><primitive object={o.ailes} /></>;
};
