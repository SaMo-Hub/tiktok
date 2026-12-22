// Accessoires portés de « Le jour et la nuit » (v18, ville-absurde, 22/12/2026) : taches de rousseur de Lila (petits disques posés sur la
// peau, repère `extraTete`), objets tenus à la main (repère de la main, origine au point `MAIN_Y` de la paume).
import React, {useMemo} from "react";
import * as THREE from "three";
import {alea} from "./Tex4";
import {EtoilePapier, Miche, Caillou} from "../../../../bibliotheque/three/objets/ObjetsBoulangerie";

const rad = THREE.MathUtils.degToRad;
const cache = <T,>(f: () => T) => {let v: T | null = null; return () => v ?? (v = f());};
const geoTache = cache(() => new THREE.CircleGeometry(1, 8));
const matTache = cache(() => new THREE.MeshBasicMaterial({color: "#c99a80", transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}));
// azimuts (°, 0 = devant, + = côté gauche de l'image), hauteurs et tailles : haut des joues, bien sous les yeux (centre des yeux y -0,08, bouche -0,385)
const TACHES: [number, number, number][] = [[-27, -0.235, 0.8], [-21, -0.275, 0.6], [-33, -0.275, 0.6], [27, -0.235, 0.8], [21, -0.275, 0.6], [33, -0.275, 0.6]];
/** Taches de rousseur discrètes sur le haut des joues (6 petits disques, couleur peau un peu plus foncée à 50 %). */
export const TachesRousseur: React.FC<{y?: number}> = ({y = 0}) => (<group>
	{TACHES.map(([az, hy, s], i) => {const a = rad(az), r = 0.607;
		return <mesh key={i} geometry={geoTache()} material={matTache()} position={[Math.sin(a) * r, hy + y, Math.cos(a) * r]} rotation={[0, a, 0]} scale={0.012 * s + 0.004} />;})}
</group>);

// ---------------------------------------------------------------- écharpe fine posée sur le col (repère `extraBuste`, haut du torse y ~2)
const geoTour = cache(() => {const g = new THREE.TorusGeometry(1, 0.075, 8, 30); g.rotateX(Math.PI / 2); return g;});
const geoPan = cache(() => new THREE.BoxGeometry(0.2, 0.7, 0.05));
const geoFr = cache(() => new THREE.BoxGeometry(0.2, 0.08, 0.04));
const matsEch = new Map<string, THREE.MeshStandardMaterial>();
const mEch = (c: string) => {let m = matsEch.get(c); if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: 0.95}); matsEch.set(c, m);} return m;};
/** Écharpe fine : un tour qui repose sur le col (bord haut sous le menton, bouche dégagée) et un pan court sur la poitrine ; `c` couleur, `cote` ±1 (côté du pan). */
export const EcharpeFine: React.FC<{c: string; cote?: 1 | -1; y?: number}> = ({c, cote = 1, y = 1.92}) => (<group>
	<mesh geometry={geoTour()} material={mEch(c)} position={[0, y, 0]} scale={[0.69, 1, 0.58]} castShadow receiveShadow />
	<mesh geometry={geoPan()} material={mEch(c)} position={[0.3 * cote, y - 0.4, 0.55]} rotation={[0.06, 0, 0.05 * cote]} castShadow />
	<mesh geometry={geoFr()} material={mEch("#e9dcc0")} position={[0.3 * cote + 0.0175 * cote, y - 0.78, 0.56]} rotation={[0.06, 0, 0.05 * cote]} />
</group>);

/** Étoile en papier tenue par la main (plan de l'étoile face au spectateur devant la paume, pointe vers le haut) : `objetD` / `objetG` d'un Perso4. */
export const EtoileEnMain: React.FC<{s?: number; lumiere?: number; decale?: [number, number, number]; rot?: [number, number, number]}> = ({s = 2, lumiere = 0, decale = [0, 0.1, 0.55], rot = [0, 0, 0]}) => (
	<group position={decale} rotation={rot.map(rad) as [number, number, number]}><EtoilePapier s={s} lumiere={lumiere} /></group>);
/** Miche tenue (entière, ou entamée `entame`). */
export const MicheEnMain: React.FC<{s?: number; entame?: number; decale?: [number, number, number]}> = ({s = 1.6, entame = 0, decale = [0, 0.2, 0.2]}) => (
	<group position={decale}><Miche s={s} entame={entame} /></group>);
/** Caillou tenu. */
export const CaillouEnMain: React.FC<{s?: number}> = ({s = 2}) => <group position={[0, 0.05, 0.3]}><Caillou s={s} /></group>;

// ---------------------------------------------------------------- moustache « brosse » du vieux boulanger (23/12/2026)
/** Moustache blanche touffue en brosse (construite comme `MoustacheGuidon` d'AccessoiresVille : mèches posées sur la surface de la tête,
 *  normale radiale, rien qui dépasse en profil) : deux moitiés de ~24 mèches fines qui partent sous le nez (rangées étagées), s'écartent
 *  vers les joues en s'effilant et retombent un peu ; la bouche (y -0,385 dans le repère de ces têtes) reste dégagée dessous.
 *  `y` = haut de la brosse (sous les yeux, y -0,08), `large` = demi-largeur (rad), `haut` = hauteur de la brosse. */
export const MoustacheBrosse: React.FC<{c: string; y?: number; large?: number; haut?: number}> = ({c, y = -0.245, large = 0.44, haut = 0.1}) => {
	const geo = useMemo(() => {
		const pos: number[] = [], col: number[] = [], idx: number[] = [], C1 = new THREE.Color(c), r = alea(9181);
		let base = 0;
		const surf = (az: number, yy: number) => {const rr = yy < -0.3 ? 0.3 + Math.sqrt(Math.max(0, 0.09 - (yy + 0.3) ** 2)) : 0.6; return {p: new THREE.Vector3(Math.sin(az) * rr, yy, Math.cos(az) * rr)};};
		const meche = (pts: [number, number][], larg: number, decal: number, teinte: THREE.Color) => {
			const S = 14, N = 6, cv = new THREE.CatmullRomCurve3(pts.map(([a, yy]) => surf(a, yy).p));
			for (let j = 0; j <= S; j++) {
				const u = j / S, q = cv.getPoint(u), tg = cv.getTangent(u), az = Math.atan2(q.x, q.z), n = new THREE.Vector3(Math.sin(az), 0, Math.cos(az));
				const lat = new THREE.Vector3().crossVectors(n, tg).normalize();
				const w = larg * (1 - 0.93 * Math.pow(u, 1.25)), ep = w * 0.85;
				const centre = q.clone().addScaledVector(n, ep * 0.5 + decal);
				for (let k = 0; k < N; k++) {const th = (k / N) * Math.PI * 2, v = centre.clone().addScaledVector(lat, Math.cos(th) * w).addScaledVector(n, Math.sin(th) * ep);
					pos.push(v.x, v.y, v.z); const cc = teinte.clone().multiplyScalar(0.9 + 0.14 * Math.max(0, Math.sin(th)) - 0.1 * u); col.push(cc.r, cc.g, cc.b);}
				if (j < S) for (let k = 0; k < N; k++) {const a0 = base + j * N + k, a1 = base + j * N + ((k + 1) % N); idx.push(a0, a0 + N, a1, a1, a0 + N, a1 + N);}
			}
			base += (S + 1) * N;
		};
		for (const k of [-1, 1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) {
			const a0 = k * (0.012 + (i + r() * 0.5) * large / 9.5), yr = y - 0.004 - row * haut * 0.3 - r() * 0.012;
			const reach = (0.1 + 0.07 * r()) * (1 - 0.25 * i / 8) + (i > 4 ? 0.05 : 0), drop = haut * (0.3 + 0.35 * r()) * (0.4 + 0.6 * i / 8);
			meche([[a0, yr], [a0 + k * reach * 0.45, yr - drop * 0.25], [a0 + k * reach, yr - drop]], 0.025 + 0.009 * r(), 0.003 + row * 0.005 + r() * 0.003,
				C1.clone().multiplyScalar(0.9 + 0.12 * r()));
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
		return g;
	}, [c, y, large, haut]);
	const m = useMemo(() => new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.85, side: THREE.DoubleSide}), []);
	return <mesh geometry={geo} material={m} castShadow receiveShadow />;
};
