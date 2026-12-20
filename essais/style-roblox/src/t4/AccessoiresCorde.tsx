// Accessoires des personnages de « La corde de lettres » (v09, ville-absurde, 19/12/2026).
// Repères : `extraTete` = centre de la tête (visage vers +z, rayon 0,6, haut à +0,6) ; `extraBuste` = buste (torse de y 0 à 2,
// face avant à z 0,5, pivot du cou en (0, 2, 0), centre de la tête en (0, 2,6, 0)) ; `objetD/G` = main (-y le long des doigts).
//  - `AncreTresse` (extraTete) + `TresseVivante` (extraBuste) : longue tresse à trois brins qui part du nœud de la coiffure `tresses`
//    (derrière l'oreille), passe sur l'épaule et tombe sur la poitrine. Elle vit dans le repère du buste (elle ne traverse jamais
//    le torse quand la tête tourne) et relit à chaque image la position de son ancre dans la tête : sa racine suit la tête.
//  - `BarretteSoleil` (extraTete), `Casquette` + `Sacoche` (facteur), `LunettesSoleil` (relevées sur le front), `Parapluie` (objet de main).
//  - Mathilde : `FauteuilBascule` (sans personne, `bascule` en degrés), `Aiguille` (objet de main), `BandeTricot` (ruban de papier
//    tressé entre deux points), `CorbeillePapiers`.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {useFrame} from "@react-three/fiber";
import {mat4} from "./Perso4";
import {striesDouces} from "./Cheveux4";
import {alea, toile} from "./Tex4";
import type {V3} from "./Decor4";

const rad = THREE.MathUtils.degToRad;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ================================================================ tresses
/** Ancre de la tresse dans la tête (point du nœud de la coiffure `tresses`, AE(±114°, −16°) à 0,07 de la tête). */
export const ANCRE_TRESSE: V3 = [0.612, -0.192, -0.273];
export const AncreTresse: React.FC = () => <>{[-1, 1].map((s) => <group key={s} name={`ancreTresse${s}`} position={[ANCRE_TRESSE[0] * s, ANCRE_TRESSE[1], ANCRE_TRESSE[2]]} />)}</>;
/** Matériau des cheveux lisses (même formule que `matCheveuxDoux` de Perso4, qui n'est pas exporté). */
const matsTresse = new Map<string, THREE.Material>();
export const matTresse = (couleur: string) => {
	let m = matsTresse.get(couleur);
	if (!m) {
		const c = new THREE.Color(couleur), hsl = {h: 0, s: 0, l: 0}; c.getHSL(hsl);
		const teinte = new THREE.Color().setHSL(hsl.h, Math.min(1, hsl.s * 1.5), 0.88);
		const spec = new THREE.Color().setHSL(hsl.h, Math.min(1, hsl.s + 0.1), 0.6);
		m = new THREE.MeshPhysicalMaterial({vertexColors: true, color: teinte, map: striesDouces(), roughness: 0.7, specularColor: spec, specularIntensity: 0.3});
		matsTresse.set(couleur, m);
	}
	return m;
};
/** Maille d'un maillon de tresse : sphère dont les bords (le long de sa largeur) sont assombris, pour que les maillons se détachent. */
const geoMaillon = (couleur: string) => {
	const g = new THREE.SphereGeometry(1, 14, 10), p = g.getAttribute("position"), col = new Float32Array(p.count * 3), base = new THREE.Color(couleur).multiplyScalar(2.05);
	for (let i = 0; i < p.count; i++) {
		const bord = Math.abs(p.getX(i)), k = 1 - 0.38 * Math.pow(bord, 3) - 0.18 * Math.pow(Math.abs(p.getY(i)), 4);
		col[i * 3] = base.r * k; col[i * 3 + 1] = base.g * k; col[i * 3 + 2] = base.b * k;
	}
	g.setAttribute("color", new THREE.BufferAttribute(col, 3));
	return g;
};
/** Points de passage de la tresse dans le repère du buste (côté +x ; `long` = où descend la pointe, y du buste). */
const parcours = (s: number, racine: THREE.Vector3, long: number) => [
	racine.clone(), V(0.69 * s, 2.16, -0.3), V(0.76 * s, 2.13, 0.16), V(0.77 * s, 1.94, 0.64), V(0.76 * s, 1.3, 0.68), V(0.73 * s, long, 0.66),
];
/** Normale « vers l'extérieur du corps » le long du parcours (u = 0…1) : rayon de la tête, puis +y sur l'épaule, puis +z sur la poitrine. */
const dehors = (s: number, u: number, p: THREE.Vector3) => {
	const rad0 = V(p.x, 0, p.z).normalize();
	if (u < 0.12) return rad0;
	if (u < 0.22) return rad0.lerp(V(0, 1, 0), (u - 0.12) / 0.1).normalize();
	if (u < 0.36) return V(0, 1, 0).lerp(V(0, 0, 1), (u - 0.22) / 0.14).normalize();
	return V(0.12 * s, 0, 1).normalize();
};
export type PropsTresse = {cote: 1 | -1; c: string; ruban?: string; /** y du buste où arrive la pointe (0,55 = taille) */ long?: number; /** ruban jaune noué près de la pointe */ noeud?: boolean};
/** Tresse vivante (extraBuste) : voir l'en-tête. Sans ancre trouvée (tête absente), la racine est la position de repos. */
export const TresseVivante: React.FC<PropsTresse> = ({cote: s, c, ruban = "#ffc21a", long = 0.6, noeud = true}) => {
	const grp = useRef<THREE.Group>(null);
	const N = 30;
	const im = useMemo(() => {const m = new THREE.InstancedMesh(geoMaillon(c), matTresse(c), N); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; return m;}, [c]);
	const bout = useRef<THREE.Group>(null);
	const poser = () => {
		const g = grp.current;
		let racine = V(ANCRE_TRESSE[0] * s, 2.6 + ANCRE_TRESSE[1], ANCRE_TRESSE[2]);
		const a = g?.parent?.getObjectByName(`ancreTresse${s}`);
		if (g && a) {a.updateWorldMatrix(true, false); g.updateWorldMatrix(true, false); racine = g.worldToLocal(a.getWorldPosition(new THREE.Vector3()));}
		const courbe = new THREE.CatmullRomCurve3(parcours(s, racine, long), false, "centripetal");
		const L = courbe.getLength(), o = new THREE.Object3D(), q = new THREE.Quaternion(), m = new THREE.Matrix4();
		const pas = (L - 0.32) / (N - 1);
		for (let i = 0; i < N; i++) {
			const u = Math.min(1, (i * pas) / L), p = courbe.getPointAt(u), t = courbe.getTangentAt(u).normalize();
			const n = dehors(s, u, p); n.sub(t.clone().multiplyScalar(n.dot(t))).normalize();
			const cote = t.clone().cross(n).normalize();
			const alt = i % 2 ? 1 : -1, ang = rad(34) * alt, fin = 1 - 0.32 * Math.pow(i / (N - 1), 1.5);
			// maillon : grand axe le long de la tresse penché de ±34°, décalé de côté
			const L1 = t.clone().multiplyScalar(Math.cos(ang)).add(cote.clone().multiplyScalar(Math.sin(ang))), W1 = n.clone().cross(L1).normalize();
			m.makeBasis(W1, L1, n); q.setFromRotationMatrix(m);
			o.position.copy(p).add(cote.clone().multiplyScalar(0.034 * alt * fin)).add(n.clone().multiplyScalar(0.01));
			o.quaternion.copy(q); o.scale.set(0.072 * fin, 0.1 * fin, 0.05 * fin); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
		}
		im.instanceMatrix.needsUpdate = true;
		if (bout.current) {
			const u = (L - 0.3) / L, p = courbe.getPointAt(u), t = courbe.getTangentAt(u).normalize(), n = dehors(s, u, p);
			n.sub(t.clone().multiplyScalar(n.dot(t))).normalize();
			m.makeBasis(t.clone().cross(n).normalize(), t.clone().negate(), n); bout.current.quaternion.setFromRotationMatrix(m); bout.current.position.copy(p);
		}
	};
	useLayoutEffect(poser); useFrame(poser);
	const mR = mat4(ruban, 0.55), mC = matTresse(c);
	const pointe = useMemo(() => geoMaillon(c), [c]);
	return (<group ref={grp}>
		<primitive object={im} />
		{/* bout : nœud de ruban jaune, puis la petite pointe libre (repère : y = vers la pointe, z = dehors) */}
		<group ref={bout}>
			{noeud && <group>
				<mesh material={mR} scale={[0.1, 0.05, 0.08]} castShadow><sphereGeometry args={[1, 12, 8]} /></mesh>
				{[-1, 1].map((k) => <mesh key={k} material={mR} position={[k * 0.13, 0.02, 0.03]} rotation={[0, 0, k * rad(20)]} scale={[0.12, 0.07, 0.03]} castShadow><torusGeometry args={[0.6, 0.35, 6, 14]} /></mesh>)}
				{[-1, 1].map((k) => <mesh key={`p${k}`} material={mR} position={[k * 0.06, 0.15, 0.05]} rotation={[0, 0, k * rad(14)]} castShadow><boxGeometry args={[0.07, 0.24, 0.015]} /></mesh>)}
			</group>}
			{[-0.03, 0, 0.03].map((x, i) => <mesh key={i} geometry={pointe} material={mC} position={[x, 0.14 + Math.abs(x), 0]} rotation={[0, 0, x * 4]} scale={[0.045, 0.14, 0.035]} castShadow />)}
		</group>
	</group>);
};

/** Barrette en forme de petit soleil (extraTete), sur la gauche de la raie (côté −x du personnage = droite de l'image de face). */
export const BarretteSoleil: React.FC<{c?: string}> = ({c = "#ffcc1e"}) => {
	const geo = useMemo(() => {
		const s = new THREE.Shape(), n = 10;
		for (let i = 0; i <= n * 2; i++) {const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 0.095 : 0.15; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);}
		return new THREE.ExtrudeGeometry(s, {depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1});
	}, []);
	const d = V(-Math.sin(rad(40)) * Math.cos(rad(30)), Math.sin(rad(30)), Math.cos(rad(40)) * Math.cos(rad(30))).normalize();
	const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d);
	return (<group position={d.clone().multiplyScalar(0.78).toArray()} quaternion={q} scale={1.1}>
		<mesh geometry={geo} material={mat4(c, 0.35, 0.15)} castShadow />
		<mesh material={mat4("#ffe680", 0.3, 0.1)} position={[0, 0, 0.05]} scale={[0.075, 0.075, 0.03]}><sphereGeometry args={[1, 14, 8]} /></mesh>
	</group>);
};

// ================================================================ le facteur d'en haut
/** Casquette de facteur : calotte bleu marine, bandeau jaune, visière noire vernie, petit insigne d'or. */
export const Casquette: React.FC<{c?: string; bande?: string}> = ({c = "#1e2a4e", bande = "#f2c230"}) => {
	// visière : demi-galette plate dont le bord intérieur suit l'avant du bandeau (ellipse 0,645 × 0,675) et qui dépasse de 0,26 devant
	const geoVisiere = useMemo(() => {
		const sh = new THREE.Shape(), n = 24, A = rad(64);
		for (let i = 0; i <= n; i++) {const a = -A + (2 * A * i) / n, c = Math.cos(a); const x = Math.sin(a) * 0.66, z = c * 0.675 + 0.26 * Math.pow(c, 1.6); i ? sh.lineTo(x, z) : sh.moveTo(x, z);}
		for (let i = n; i >= 0; i--) {const a = -A + (2 * A * i) / n; sh.lineTo(Math.sin(a) * 0.62, Math.cos(a) * 0.64);}
		sh.closePath();
		const g = new THREE.ExtrudeGeometry(sh, {depth: 0.045, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 1, curveSegments: 4});
		g.rotateX(Math.PI / 2); // forme dans le plan xz (y du dessin → +z), épaisseur vers le bas
		// pente de 15° vers le bas à partir du bord du bandeau (le bord collé ne bouge pas : pas de bout qui remonte sur les côtés)
		const p = g.getAttribute("position");
		for (let i = 0; i < p.count; i++) {const x = p.getX(i), z = p.getZ(i), e = Math.max(0, z - 0.64 * Math.sqrt(Math.max(0, 1 - (x / 0.62) ** 2))); p.setY(i, p.getY(i) - e * Math.tan(rad(15)));}
		g.computeVertexNormals();
		return g;
	}, []);
	return (<group>
		{/* calotte plate un peu évasée, bandeau doré qui couvre le haut du front (les cheveux restent dessous), visière noire vernie */}
		<mesh material={mat4(c, 0.78)} position={[0, 0.66, -0.02]} scale={[0.76, 0.2, 0.8]} castShadow><cylinderGeometry args={[1, 0.86, 1, 28]} /></mesh>
		<mesh material={mat4(c, 0.78)} position={[0, 0.77, -0.02]} scale={[0.76, 0.03, 0.8]}><cylinderGeometry args={[1, 1, 1, 28]} /></mesh>
		<mesh material={mat4(bande, 0.5, 0.3)} position={[0, 0.47, -0.02]} scale={[0.655, 0.2, 0.685]} castShadow><cylinderGeometry args={[1, 1, 1, 28, 1, true]} /></mesh>
		<mesh material={mat4(c, 0.78, 0, 0)} position={[0, 0.47, -0.02]} scale={[0.645, 0.2, 0.675]}><cylinderGeometry args={[1, 1, 1, 28]} /></mesh>
		{/* collée sous le bord avant du bandeau (y 0,37-0,39), pente de 15° vers le bas au-delà du bandeau */}
		<mesh geometry={geoVisiere} material={mat4("#0c0c10", 0.22, 0.2)} position={[0, 0.39, -0.02]} castShadow />
		<mesh material={mat4("#f0c445", 0.3, 0.7)} position={[0, 0.62, 0.79]} scale={[0.11, 0.11, 0.03]}><sphereGeometry args={[1, 12, 8]} /></mesh>
	</group>);
};
/** Cheveux courts rentrés sous une casquette (extraTete, tête `chauve`) : coque sombre sur la nuque et les tempes seulement. */
export const NuqueCourte: React.FC<{c?: string}> = ({c = "#2a1e18"}) => (
	<mesh material={mat4(c, 0.85)} position={[0, 0.16, 0]} castShadow><cylinderGeometry args={[0.615, 0.615, 0.62, 28, 1, true, rad(62), rad(236)]} /></mesh>
);
const texEnveloppe = () => toile("enveloppe-corde", 128, 96, (g) => {
	g.fillStyle = "#f6efe0"; g.fillRect(0, 0, 128, 96); g.strokeStyle = "#cbbf9f"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 46); g.lineTo(128, 0); g.stroke();
	g.fillStyle = "#c8302a"; g.fillRect(100, 8, 18, 22); g.strokeStyle = "rgba(40,50,120,0.6)"; g.lineWidth = 2; for (const y of [60, 70, 80]) {g.beginPath(); g.moveTo(30, y); g.lineTo(96, y); g.stroke();}
});
/** Grosse sacoche de cuir en bandoulière (extraBuste) : courroie de l'épaule gauche à la hanche droite, sac sur la hanche droite,
 *  rabat ouvert, enveloppes qui débordent. `vide` 0…1 = la sacoche se vide (les enveloppes rentrent). */
export const Sacoche: React.FC<{vide?: number; cuir?: string}> = ({vide = 0, cuir = "#7a4a26"}) => {
	const env = useMemo(() => new THREE.MeshStandardMaterial({map: texEnveloppe(), roughness: 0.9}), []);
	const items = useMemo(() => {const r = alea(77); return Array.from({length: 9}, () => ({x: (r() - 0.5) * 0.7, z: (r() - 0.5) * 0.25, ry: (r() - 0.5) * 0.6, rz: (r() - 0.5) * 0.7, h: 0.1 + r() * 0.25}));}, []);
	const mC = mat4(cuir, 0.6);
	return (<group>
		{/* courroie : de l'épaule gauche (+x) devant la poitrine vers la hanche droite, et dans le dos */}
		<mesh material={mC} position={[0.05, 1.05, 0.53]} rotation={[0, 0, rad(-42)]} castShadow><boxGeometry args={[0.16, 2.6, 0.04]} /></mesh>
		<mesh material={mC} position={[0.05, 1.05, -0.53]} rotation={[0, 0, rad(42)]} castShadow><boxGeometry args={[0.16, 2.6, 0.04]} /></mesh>
		<mesh material={mC} position={[0.88, 2.02, 0]} castShadow><boxGeometry args={[0.18, 0.05, 1.1]} /></mesh>
		<group position={[-1.12, 0.12, 0.25]} rotation={[0, rad(-80), 0]}>
			<mesh material={mC} castShadow receiveShadow><boxGeometry args={[1.2, 0.85, 0.42]} /></mesh>
			<mesh material={mat4("#5e3418", 0.6)} position={[0, 0.38, 0.24]} rotation={[rad(-35), 0, 0]} castShadow><boxGeometry args={[1.22, 0.06, 0.5]} /></mesh>
			<mesh material={mat4("#d8b050", 0.3, 0.7)} position={[0, 0.1, 0.22]}><boxGeometry args={[0.14, 0.12, 0.03]} /></mesh>
			{items.map((e, i) => <mesh key={i} material={env} position={[e.x, 0.42 + e.h * (1 - vide) - 0.2 * vide, e.z]} rotation={[0, e.ry, e.rz]} castShadow><boxGeometry args={[0.36, 0.26, 0.015]} /></mesh>)}
		</group>
	</group>);
};
/** Lunettes de soleil relevées sur le front (extraTete). */
export const LunettesSoleil: React.FC<{c?: string; verre?: string}> = ({c = "#f2f0ea", verre = "#2a2a3a"}) => {
	const mV = mat4(verre, 0.1, 0.3), mM = mat4(c, 0.4);
	return (<group position={[0, 0.48, 0.46]} rotation={[rad(-38), 0, 0]}>
		{[-1, 1].map((k) => <group key={k} position={[k * 0.22, 0, 0]}>
			<mesh material={mV} scale={[0.17, 0.12, 0.03]}><sphereGeometry args={[1, 14, 8]} /></mesh>
			<mesh material={mM} scale={[0.18, 0.13, 0.02]} position={[0, 0, -0.01]}><torusGeometry args={[1, 0.12, 6, 18]} /></mesh>
		</group>)}
		<mesh material={mM} position={[0, 0.02, 0]}><boxGeometry args={[0.12, 0.03, 0.03]} /></mesh>
	</group>);
};
/** Parapluie ouvert tenu à la main (objetD/G) : crosse de bois dans la main, manche, dôme à 8 pans tendus entre 8 baleines, embout.
 *  `rx`/`rz` (degrés, repère de la main) orientent le manche selon la pose (`POSE_PARAPLUIE` de TroupeCorde : rx 105, rz −13 → manche
 *  presque vertical, penché vers la tête) ; `long` = longueur du manche jusqu'au dôme ; `ouvert` 0…1 ; `R` = rayon du dôme. */
export const Parapluie: React.FC<{c?: string; rx?: number; rz?: number; ouvert?: number; long?: number; R?: number}> = ({c = "#2a2c34", rx = 0, rz = 0, ouvert = 1, long = 2.9, R = 1.75}) => {
	const dome = useMemo(() => {
		// profil : quart d'ellipse (bord à y 0, sommet à y H), pans creusés entre les baleines, ourlet festonné
		const H = 0.72, n = 10, prof = Array.from({length: n + 1}, (_, i) => {const a = (i / n) * Math.PI / 2; return new THREE.Vector2(Math.cos(a), Math.sin(a) * H);});
		prof[n].x = 0.001;
		const g = new THREE.LatheGeometry(prof, 64), p = g.getAttribute("position");
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i), y = p.getY(i), z = p.getZ(i), th = Math.atan2(x, z), entre = Math.abs(Math.sin(4 * th));
			const k = 1 - 0.07 * entre * (1 - y / H);
			p.setXYZ(i, x * k, y + 0.07 * entre * (1 - y / H) ** 3, z * k);
		}
		g.computeVertexNormals(); return g;
	}, []);
	const baleines = useMemo(() => Array.from({length: 8}, (_, k) => {
		const th = (k / 8) * Math.PI * 2, pts = Array.from({length: 9}, (_, i) => {const a = (i / 8) * Math.PI / 2; return new THREE.Vector3(Math.sin(th) * Math.cos(a) * 1.005, Math.sin(a) * 0.72 + 0.004, Math.cos(th) * Math.cos(a) * 1.005);});
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.012, 4);
	}), []);
	const s = 0.35 + 0.65 * ouvert, toile = useMemo(() => new THREE.MeshStandardMaterial({color: c, roughness: 0.6, side: THREE.DoubleSide}), [c]), fer = mat4("#2a2a2e", 0.35, 0.6), boisM = mat4("#5a3420", 0.5);
	return (<group rotation={[rad(rx), 0, rad(rz)]}>
		{/* crosse dans la main (le crochet passe sous le poing), manche */}
		<mesh material={boisM} position={[0.12, -0.32, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.12, 0.045, 8, 14, Math.PI]} /></mesh>
		<mesh material={boisM} position={[0, -0.05, 0]}><cylinderGeometry args={[0.05, 0.05, 0.55, 8]} /></mesh>
		<mesh material={fer} position={[0, long / 2 + 0.2, 0]}><cylinderGeometry args={[0.028, 0.028, long + 0.4, 6]} /></mesh>
		<group position={[0, long, 0]} scale={[R * s, R * (0.55 + 0.45 * ouvert), R * s]}>
			<mesh geometry={dome} material={toile} castShadow receiveShadow />
			{baleines.map((g, i) => <mesh key={i} geometry={g} material={fer} />)}
		</group>
		<mesh material={fer} position={[0, long + R * (0.55 + 0.45 * ouvert) * 0.72 + 0.15, 0]}><cylinderGeometry args={[0.012, 0.03, 0.3, 6]} /></mesh>
	</group>);
};

// ================================================================ Mathilde : fauteuil à bascule, tricot de papier, corbeille
const BOIS = "#6e4428";
/** Fauteuil à bascule en bois (repère : pieds au sol, assise à `assise`, avant vers +z). `bascule` en degrés (+ = vers l'avant).
 *  `largeur` intérieure entre les accoudoirs (un R6 a les bras à ±2 × taille). Les enfants (la personne assise) basculent avec lui. */
export const FauteuilBascule: React.FC<{bascule?: number; assise?: number; largeur?: number; children?: React.ReactNode}> = ({bascule = 0, assise = 1.32, largeur = 3.8, children}) => {
	const m = mat4(BOIS, 0.6), mC = mat4("#8a3a40", 0.9);
	const R = 7, W = largeur / 2;
	const patin = useMemo(() => {const g = new THREE.TorusGeometry(R, 0.09, 6, 40, rad(34)); g.rotateZ(-Math.PI / 2 - rad(17)); g.rotateY(Math.PI / 2); g.translate(0, R, 0.4); g.scale(1, 1, 1); return g;}, []);
	const th = rad(bascule);
	return (<group position={[0, 0, 0.4 + R * th]}>
		<group position={[0, R, 0]} rotation={[th, 0, 0]}><group position={[0, -R, -0.4]}>
			{[-W + 0.2, W - 0.2].map((x) => <mesh key={x} geometry={patin} material={m} position={[x, 0, 0]} castShadow receiveShadow />)}
			{/* pieds */}
			{[-W + 0.2, W - 0.2].flatMap((x) => [-0.7, 1.3].map((z) => <mesh key={`${x}${z}`} material={m} position={[x, (assise - 0.12) / 2 + 0.06, z]} castShadow><boxGeometry args={[0.16, assise - 0.12, 0.16]} /></mesh>))}
			{/* assise et coussin */}
			<mesh material={m} position={[0, assise - 0.08, 0.3]} castShadow receiveShadow><boxGeometry args={[largeur, 0.12, 2.3]} /></mesh>
			<mesh material={mC} position={[0, assise + 0.02, 0.3]} castShadow receiveShadow><boxGeometry args={[largeur - 0.5, 0.1, 2.0]} /></mesh>
			{/* dossier incliné à barreaux */}
			<group position={[0, assise, -0.78]} rotation={[rad(-12), 0, 0]}>
				{[-W + 0.2, W - 0.2].map((x) => <mesh key={x} material={m} position={[x, 1.6, 0]} castShadow><boxGeometry args={[0.18, 3.2, 0.18]} /></mesh>)}
				<mesh material={m} position={[0, 3.2, 0]} castShadow><boxGeometry args={[largeur + 0.1, 0.36, 0.2]} /></mesh>
				<mesh material={m} position={[0, 1.0, 0]}><boxGeometry args={[largeur - 0.2, 0.14, 0.12]} /></mesh>
				{Array.from({length: 7}, (_, i) => <mesh key={i} material={m} position={[-W + 0.55 + i * ((largeur - 1.1) / 6), 2.1, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 2.1, 6]} /></mesh>)}
			</group>
			{/* accoudoirs */}
			{[-W - 0.05, W + 0.05].map((x) => <group key={x}>
				<mesh material={m} position={[x, assise + 1.05, 0.25]} castShadow><boxGeometry args={[0.24, 0.12, 2.1]} /></mesh>
				<mesh material={m} position={[x, assise + 0.5, 1.15]} castShadow><boxGeometry args={[0.13, 1.0, 0.13]} /></mesh>
			</group>)}
			{children}
		</group></group>
	</group>);
};
/** Aiguille à tricoter (objet de main) : tige de métal le long des doigts, petite boule au bout. */
export const Aiguille: React.FC<{long?: number; rx?: number; rz?: number}> = ({long = 1.9, rx = 0, rz = 0}) => (
	<group rotation={[rad(rx), 0, rad(rz)]}>
		<mesh material={mat4("#eef0f6", 0.22, 0.35)} position={[0, -long / 2 + 0.45, 0]} castShadow><cylinderGeometry args={[0.04, 0.022, long, 8]} /></mesh>
		<mesh material={mat4("#e04a5a", 0.4)} position={[0, 0.47, 0]}><sphereGeometry args={[0.08, 10, 8]} /></mesh>
	</group>
);
/** Texture de la bande de papier tricotée : mailles de papier crème, lignes d'écriture penchée. */
const texBande = () => {
	const t = toile("bande-papier-corde", 128, 512, (g) => {
		g.fillStyle = "#efe4c8"; g.fillRect(0, 0, 128, 512);
		const r = alea(91);
		for (let y = 0; y < 512; y += 32) for (let x = 0; x < 128; x += 32) {g.fillStyle = `rgba(150,120,70,${0.1 + r() * 0.12})`; g.beginPath(); g.moveTo(x + 16, y); g.lineTo(x + 32, y + 16); g.lineTo(x + 16, y + 32); g.lineTo(x, y + 16); g.fill();}
		g.strokeStyle = "rgba(50,70,140,0.55)"; g.lineWidth = 2;
		for (let y = 10; y < 512; y += 14) {g.beginPath(); for (let x = 6; x < 122; x += 3) g.lineTo(x, y + Math.sin(x * 0.7 + y) * 2.2); g.stroke();}
	});
	t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** Bande de papier tricotée : ruban plat qui passe par `pts` (repère du parent), largeur `w`. */
export const BandeTricot: React.FC<{pts: V3[]; w?: number}> = ({pts, w = 0.36}) => {
	const geo = useMemo(() => {
		const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), n = 40, pos: number[] = [], uv: number[] = [], idx: number[] = [], L = c.getLength();
		for (let i = 0; i <= n; i++) {
			const u = i / n, p = c.getPointAt(u), t = c.getTangentAt(u), s = V(1, 0, 0).sub(t.clone().multiplyScalar(t.x)).normalize();
			pos.push(p.x - s.x * w / 2, p.y - s.y * w / 2, p.z - s.z * w / 2, p.x + s.x * w / 2, p.y + s.y * w / 2, p.z + s.z * w / 2);
			uv.push(0, u * L / 1.2, 1, u * L / 1.2);
			if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
	}, [JSON.stringify(pts), w]);
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: texBande(), roughness: 0.92, side: THREE.DoubleSide}), []);
	return <mesh geometry={geo} material={m} castShadow receiveShadow />;
};
/** Corbeille d'osier pleine de feuilles pliées (au sol). */
export const CorbeillePapiers: React.FC<{p?: V3; s?: number}> = ({p = [0, 0, 0], s = 1}) => {
	const feuilles = useMemo(() => {const r = alea(123); return Array.from({length: 14}, () => ({x: (r() - 0.5) * 0.9, z: (r() - 0.5) * 0.6, y: 0.62 + r() * 0.22, ry: r() * 3, rx: (r() - 0.5) * 0.9, c: ["#f2ead6", "#e8dcc0", "#f6f0e2", "#ddd0b0"][Math.floor(r() * 4)]}));}, []);
	return (<group position={p} scale={s}>
		<mesh material={mat4("#a87a44", 0.9)} position={[0, 0.35, 0]} castShadow receiveShadow><cylinderGeometry args={[0.72, 0.56, 0.7, 16, 1, true]} /></mesh>
		<mesh material={mat4("#8e6436", 0.9)} position={[0, 0.02, 0]}><cylinderGeometry args={[0.56, 0.56, 0.04, 16]} /></mesh>
		<mesh material={mat4("#8e6436", 0.9)} position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.72, 0.05, 6, 20]} /></mesh>
		{feuilles.map((f, i) => <mesh key={i} material={mat4(f.c, 0.95)} position={[f.x, f.y, f.z]} rotation={[f.rx, f.ry, 0]} castShadow><boxGeometry args={[0.42, 0.03, 0.3]} /></mesh>)}
	</group>);
};
