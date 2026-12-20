// Architecture et accessoires des décors t4 (15/12/2026). Géométries à UV en unités du monde (les textures de
// Mat4 se répètent à la bonne échelle quelle que soit la taille de la pièce), murs percés d'ogives par extrusion,
// fusion des pièces par matériau (`Lot`) pour garder peu d'appels de dessin, sources de lumière qui éclairent vraiment.
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {Flamme, V3} from "./Decor4";
import {alea, halo, toile} from "./Tex4";
import {ardoises, banniere2, matJeu, matLumi, matUni, PAL, pierre2, Symbole} from "./Mat4";

const rad = THREE.MathUtils.degToRad;

// ---------------------------------------------------------------- géométries à UV « monde »
const cacheG = new Map<string, THREE.BufferGeometry>();
const memo = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
/** Boîte w × h × d dont les UV sont en unités (une face de 4 × 3 a des UV de 0 à 4 et 0 à 3). */
export const boite = (w: number, h: number, d: number) => memo(`b${w},${h},${d}`, () => {
	const g = new THREE.BoxGeometry(w, h, d), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	const tailles = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
	for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {const k = f * 4 + i; uv.setXY(k, uv.getX(k) * tailles[f][0], uv.getY(k) * tailles[f][1]);}
	return g;
});
/** Cylindre (ou tronc de cône) à UV en unités : u = périmètre, v = hauteur. */
export const cylindre = (r1: number, r2: number, h: number, n = 24, ouvert = false) => memo(`c${r1},${r2},${h},${n},${ouvert}`, () => {
	const g = new THREE.CylinderGeometry(r1, r2, h, n, 1, ouvert), uv = g.getAttribute("uv") as THREE.BufferAttribute, p = g.getAttribute("position");
	const per = Math.PI * (r1 + r2), lat = (n + 1) * 2;
	for (let i = 0; i < uv.count; i++) {if (i < lat) uv.setXY(i, uv.getX(i) * per, uv.getY(i) * h); else uv.setXY(i, p.getX(i), p.getZ(i));}
	return g;
});
export const cone = (r: number, h: number, n = 16) => memo(`k${r},${h},${n}`, () => {
	const g = new THREE.ConeGeometry(r, h, n, 1, true), uv = g.getAttribute("uv") as THREE.BufferAttribute, L = Math.hypot(r, h);
	for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.PI * r * 2, uv.getY(i) * L);
	return g;
});
/** Contour d'une ouverture en ogive (arc brisé) : largeur w, piédroits de hauteur h depuis y0, pointe = k × demi-largeur. */
export const pointsOgive = (cx: number, y0: number, w: number, h: number, k = 1.5, n = 10) => {
	const a = w / 2, p = Math.max(a * 1.001, k * a), c = (p * p - a * a) / (2 * a), R = a + c, th = Math.asin(p / R);
	const pts: THREE.Vector2[] = [new THREE.Vector2(cx - a, y0), new THREE.Vector2(cx + a, y0), new THREE.Vector2(cx + a, y0 + h)];
	for (let i = 1; i <= n; i++) {const u = (i / n) * th; pts.push(new THREE.Vector2(cx - c + Math.cos(u) * R, y0 + h + Math.sin(u) * R));}
	for (let i = n - 1; i >= 0; i--) {const u = (i / n) * th; pts.push(new THREE.Vector2(cx + c - Math.cos(u) * R, y0 + h + Math.sin(u) * R));}
	return pts;
};
export type Trou = {x: number; y: number; w: number; h: number; k?: number; rond?: boolean; carre?: boolean};
const rect = (t: Trou) => [new THREE.Vector2(t.x - t.w / 2, t.y), new THREE.Vector2(t.x + t.w / 2, t.y), new THREE.Vector2(t.x + t.w / 2, t.y + t.h), new THREE.Vector2(t.x - t.w / 2, t.y + t.h)];
/** Mur plein w × h × ep percé d'ouvertures en ogive (ou rondes) ; centré en x, posé sur y = 0, épaisseur centrée en z. */
export const murPerce = (w: number, h: number, ep: number, trous: Trou[] = []) => memo(`m${w},${h},${ep},${JSON.stringify(trous)}`, () => {
	// une ouverture qui part du sol (porte, arc) est une échancrure du contour, pas un trou (la triangulation échoue sinon)
	const bas = trous.find((t) => t.y <= 0 && !t.rond);
	const contour = [new THREE.Vector2(-w / 2, 0)];
	if (bas) {const o = bas.carre ? rect({...bas, y: 0}) : pointsOgive(bas.x, 0, bas.w, bas.h, bas.k ?? 1.5); contour.push(o[0], ...o.slice(2).reverse(), o[1]);}
	contour.push(new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2, h), new THREE.Vector2(-w / 2, h));
	const s = new THREE.Shape(contour);
	for (const t of trous) {
		if (t === bas) continue;
		if (t.rond) {const p = new THREE.Path(); p.absarc(t.x, t.y + t.w / 2, t.w / 2, 0, Math.PI * 2, true); s.holes.push(p);}
		else s.holes.push(new THREE.Path(t.carre ? rect(t) : pointsOgive(t.x, t.y, t.w, t.h, t.k ?? 1.5)));
	}
	const g = new THREE.ExtrudeGeometry(s, {depth: ep, bevelEnabled: false, curveSegments: 24});
	g.translate(0, 0, -ep / 2);
	return g;
});
/** Encadrement d'ogive (arc mouluré) : bande de largeur `larg` autour d'une ouverture w × h, épaisseur ep. */
export const cadreOgive = (w: number, h: number, k: number, larg: number, ep: number) => memo(`co${w},${h},${k},${larg},${ep}`, () => {
	const a = w / 2, p = k * a, A = a + larg, K = (p + larg * 1.2) / A;
	// bande en U (ouverte en bas) : contour extérieur puis intérieur à rebours, sans trou (un trou qui touche le bord casse la triangulation)
	const ext = pointsOgive(0, 0, w + 2 * larg, h, K), int = pointsOgive(0, 0, w, h, k);
	const s = new THREE.Shape([ext[0], int[0], ...int.slice(2).reverse(), int[1], ext[1], ...ext.slice(2)]);
	const g = new THREE.ExtrudeGeometry(s, {depth: ep, bevelEnabled: false});
	g.translate(0, 0, -ep / 2);
	return g;
});
/** Panneau plein en forme d'ogive (vitrail, porte, fond d'arcade) : UV 0…1 sur la largeur et la hauteur totale. */
export const panneauOgive = (w: number, h: number, k = 1.5) => memo(`po${w},${h},${k}`, () => {
	const pts = pointsOgive(0, 0, w, h, k), g = new THREE.ShapeGeometry(new THREE.Shape(pts), 16), p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	const H = h + (k * w) / 2;
	for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, p.getY(i) / H);
	return g;
});

// ---------------------------------------------------------------- fusion par matériau
/** Accumule des pièces (géométrie + position/rotation) et les fusionne par matériau : un seul maillage par matière. */
export class Lot {
	private parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
	add(m: THREE.Material, g: THREE.BufferGeometry, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) {
		const c = g.index ? g.toNonIndexed() : g.clone();
		for (const n of Object.keys(c.attributes)) if (!["position", "normal", "uv"].includes(n)) c.deleteAttribute(n);
		if (!c.getAttribute("uv")) c.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(c.getAttribute("position").count * 2), 2));
		c.clearGroups();
		c.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, "YXZ")), new THREE.Vector3(...s)));
		const l = this.parts.get(m) ?? []; l.push(c); this.parts.set(m, l);
		return this;
	}
	/** Boîte à UV monde centrée en p. */
	box(m: THREE.Material, p: V3, s: V3, r?: V3) {return this.add(m, boite(...s), p, r);}
	fusion() {return [...this.parts].map(([m, gs]) => ({m, g: mergeGeometries(gs, false)!}));}
}
/** `nom` : préfixe des noms de maillages (`<nom>_<i>`), qui sert à la lumière cuite (Blender) pour retrouver chaque lot. */
export const Maillages: React.FC<{lot: {m: THREE.Material; g: THREE.BufferGeometry}[]; ombre?: boolean; recoit?: boolean; nom?: string}> = ({lot, ombre = true, recoit = true, nom}) => (
	<>{lot.map(({m, g}, i) => <mesh key={i} name={nom ? `${nom}_${i}` : undefined} geometry={g} material={m} castShadow={ombre} receiveShadow={recoit} />)}</>
);

// ---------------------------------------------------------------- sources de lumière du décor
/** Lumière ponctuelle réglée pour le décor : décroissance physique (carré), ombres douces optionnelles. */
export const Point: React.FC<{p: V3; c: string; i: number; portee?: number; ombre?: boolean; taille?: number; biais?: number}> = ({p, c, i, portee = 30, ombre = false, taille = 1024, biais = -0.004}) => {
	const L = useMemo(() => {const l = new THREE.PointLight(); l.decay = 2; return l;}, []);
	L.color.set(c); L.intensity = i; L.distance = portee; L.position.set(...p);
	L.castShadow = ombre;
	if (ombre) {L.shadow.mapSize.set(taille, taille); L.shadow.bias = biais; L.shadow.normalBias = 0.04; L.shadow.radius = 4; L.shadow.camera.near = 0.3; L.shadow.camera.far = portee;}
	return <primitive object={L} />;
};
/** Projecteur coloré (lumière d'un vitrail sur le sol, lumière d'une fenêtre). */
export const Faisceau: React.FC<{de: V3; vers: V3; c: string; i: number; angle?: number; portee?: number; ombre?: boolean; penombre?: number}> = ({de, vers, c, i, angle = 30, portee = 60, ombre = false, penombre = 0.7}) => {
	const L = useMemo(() => {const l = new THREE.SpotLight(); l.decay = 2; return l;}, []);
	L.color.set(c); L.intensity = i; L.distance = portee; L.angle = rad(angle); L.penumbra = penombre; L.position.set(...de);
	L.target.position.set(...vers); L.target.updateMatrixWorld(); L.castShadow = ombre;
	if (ombre) {L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.0008; L.shadow.normalBias = 0.04; L.shadow.camera.near = 0.5; L.shadow.camera.far = portee;}
	return <><primitive object={L} /><primitive object={L.target} /></>;
};
/** Mélange additif qui ne touche pas l'alpha de l'image : l'additif de three ajoute aussi à l'alpha, et le flou de profondeur
 * (DepthOfField) floute alors toute l'image dès qu'un rayon ou un halo couvre l'écran. À utiliser pour tout ce qui « brille dans l'air ». */
export const ADDITIF = {blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor} as const;
/** Rayon visible dans l'air (lumière volumétrique simulée) : cône additif de `de` (rayon r0) vers `vers` (rayon r1),
 * plus dense au centre et près de la source, nul sur les bords vus de biais. N'éclaire rien : à poser sur un vrai Faisceau. */
const RAYON_V = /* glsl */ `varying vec3 vN; varying vec3 vV; varying float vH;
varying float vD;
void main() {vH = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vD = -mv.z; gl_Position = projectionMatrix * mv;}`;
const RAYON_F = /* glsl */ `uniform vec3 couleur; uniform float o; varying vec3 vN; varying vec3 vV; varying float vH; varying float vD;
void main() {float b = pow(abs(dot(normalize(vN), normalize(vV))), 3.0) * smoothstep(3.0, 18.0, vD); float l = pow(vH, 1.4) * smoothstep(1.0, 0.9, vH); gl_FragColor = vec4(couleur * o * b * l, 1.0);}`;
export const Rayon: React.FC<{de: V3; vers: V3; c: string; r0?: number; r1?: number; o?: number}> = ({de, vers, c, r0 = 0.6, r1 = 3, o = 0.25}) => {
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: RAYON_V, fragmentShader: RAYON_F, uniforms: {couleur: {value: new THREE.Color()}, o: {value: 0}},
		transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, ...ADDITIF}), []);
	mat.uniforms.couleur.value.set(c); mat.uniforms.o.value = o;
	const a = new THREE.Vector3(...de), b = new THREE.Vector3(...vers), d = b.clone().sub(a), h = d.length();
	const geo = useMemo(() => new THREE.CylinderGeometry(r0, r1, 1, 32, 1, true), [r0, r1]);
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
	return <mesh geometry={geo} material={mat} position={a.clone().addScaledVector(d, 0.5).toArray()} quaternion={q} scale={[1, h, 1]} renderOrder={5} />;
};
/** Poussière en suspension dans un volume (grains lumineux additifs, qui dérivent lentement). */
export const Poussiere: React.FC<{centre: V3; etendue: V3; n?: number; c?: string; t: number; taille?: number; o?: number}> = ({centre, etendue, n = 160, c = "#ffe8c0", t, taille = 0.09, o = 0.7}) => {
	const base = useMemo(() => {const r = alea(n * 13 + Math.round(centre[0] + centre[2])); return Array.from({length: n}, () => [r() - 0.5, r() - 0.5, r() - 0.5, r() * 6.28]);}, [n, centre]);
	const geo = useMemo(() => new THREE.BufferGeometry(), []);
	const pos = new Float32Array(n * 3);
	base.forEach(([x, y, z, g], i) => {pos[i * 3] = centre[0] + x * etendue[0] + Math.sin(t * 0.3 + g) * 0.4; pos[i * 3 + 1] = centre[1] + y * etendue[1] + Math.sin(t * 0.21 + g * 2) * 0.3; pos[i * 3 + 2] = centre[2] + z * etendue[2] + Math.cos(t * 0.25 + g) * 0.4;});
	geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
	return <points geometry={geo} renderOrder={6}><pointsMaterial map={halo()} color={c} size={taille} sizeAttenuation transparent opacity={o} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></points>;
};
/** Halo additif autour d'une source (la flamme « bave » dans l'air). */
export const Halo: React.FC<{p: V3; c: string; s: number; o?: number}> = ({p, c, s, o = 0.5}) => (
	<sprite position={p} scale={[s, s, 1]}><spriteMaterial map={halo()} color={c} transparent opacity={o} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite>
);
const FER = () => matUni("#1e1b22", 0.5, 0.75);
/** Torche murale : support de fer, coupe, flamme vivante, halo et vraie lumière (ombres si `ombre`). Regarde vers +z. */
export const Torche: React.FC<{p: V3; ry?: number; t: number; g?: number; i?: number; ombre?: boolean; portee?: number; allume?: number}> = ({p, ry = 0, t, g = 0, i = 26, ombre = false, portee = 22, allume = 1}) => {
	const vac = 1 + Math.sin(t * 11 + g * 2.3) * 0.06 + Math.sin(t * 17.3 + g) * 0.04;
	return (
		<group position={p} rotation={[0, ry, 0]}>
			<mesh geometry={boite(0.35, 0.9, 0.18)} material={FER()} position={[0, 0, 0.09]} castShadow />
			<mesh geometry={boite(0.16, 0.16, 0.9)} material={FER()} position={[0, -0.1, 0.5]} rotation={[rad(-25), 0, 0]} castShadow />
			<mesh geometry={cylindre(0.32, 0.18, 0.45, 8)} material={FER()} position={[0, 0.25, 0.9]} castShadow />
			<mesh geometry={cylindre(0.12, 0.1, 0.9, 6)} material={matUni("#4a2c16", 0.9)} position={[0, -0.05, 0.85]} castShadow />
			{allume > 0.02 && <Flamme p={[0, 0.35, 0.9]} s={2.6 * allume} t={t} g={g} couleur="#ff9a30" />}
			<Point p={[0, 1.3, 1.3]} c="#ff9440" i={i * vac * allume} portee={portee} ombre={ombre} />
		</group>
	);
};
/** Brasero sur colonne (arène) : vasque de fer, grosses flammes, lumière. */
export const Brasero: React.FC<{p: V3; t: number; g?: number; i?: number; lumiere?: boolean}> = ({p, t, g = 0, i = 40, lumiere = true}) => (
	<group position={p}>
		<mesh geometry={cylindre(0.9, 0.45, 0.7, 10)} material={FER()} position={[0, 0.35, 0]} castShadow />
		<mesh geometry={cylindre(0.95, 0.95, 0.12, 10)} material={matUni("#c79a3a", 0.35, 0.7)} position={[0, 0.72, 0]} />
		{[0, 1, 2].map((k) => <Flamme key={k} p={[Math.cos(k * 2.1) * 0.3, 0.7, Math.sin(k * 2.1) * 0.3]} s={3.2 - k * 0.5} t={t} g={g + k} couleur="#ff9a30" />)}
		{lumiere && <Point p={[0, 2.2, 0]} c="#ff9440" i={i * (1 + Math.sin(t * 9 + g) * 0.05)} portee={26} />}
	</group>
);
/** Réverbère à globe lumineux (cour de l'académie). */
export const Reverbere: React.FC<{p: V3; c?: string; i?: number; t: number; ombre?: boolean; portee?: number}> = ({p, c = "#ffc070", i = 30, t, ombre = false, portee = 24}) => (
	<group position={p}>
		<mesh geometry={cylindre(0.55, 0.7, 0.5, 8)} material={FER()} position={[0, 0.25, 0]} castShadow />
		<mesh geometry={cylindre(0.13, 0.16, 6.4, 8)} material={FER()} position={[0, 3.4, 0]} castShadow />
		<mesh geometry={cylindre(0.4, 0.25, 0.3, 8)} material={FER()} position={[0, 6.6, 0]} />
		<mesh material={matLumi(c, 2.2)} position={[0, 7.2, 0]}><sphereGeometry args={[0.55, 16, 12]} /></mesh>
		<mesh geometry={cylindre(0.15, 0.4, 0.25, 8)} material={FER()} position={[0, 7.85, 0]} />
		<Halo p={[0, 7.2, 0]} c={c} s={4.5} o={0.55} />
		<Point p={[0, 7.2, 0]} c={c} i={i * (1 + Math.sin(t * 5) * 0.02)} portee={portee} ombre={ombre} />
	</group>
);

// ---------------------------------------------------------------- bannières
const geoBan = (w: number, h: number, forme: "pointe" | "fourche" | "droite") => memo(`ban${w},${h},${forme}`, () => {
	const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, -h);
	if (forme === "pointe") s.lineTo(0, -h + w * 0.5); else if (forme === "fourche") {s.lineTo(0, -h + w * 0.45); s.lineTo(-w / 2, -h);} else s.lineTo(w / 2, -h);
	if (forme === "pointe") s.lineTo(-w / 2, -h); else if (forme === "droite") s.lineTo(-w / 2, -h);
	s.closePath();
	const g = new THREE.ShapeGeometry(s), p = g.getAttribute("position"), uv = g.getAttribute("uv") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, 1 + p.getY(i) / h);
	// léger pli vertical (vagues)
	const q = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin((q.getX(i) / w) * Math.PI * 2) * 0.06 * w);
	g.computeVertexNormals();
	return g;
});
/** Bannière à emblème : toile tissée, bordure d'or, symbole, tringle. Regarde vers +z. */
export const Banniere4: React.FC<{p: V3; ry?: number; c: string; sym?: Symbole | null; w?: number; h?: number; forme?: "pointe" | "fourche" | "droite"; t?: number; bord?: string}> = ({p, ry = 0, c, sym = null, w = 2.4, h = 6, forme = "pointe", t = 0, bord}) => {
	const m = matJeu(`ban-${c}-${sym}-${bord}`, banniere2(c, sym, bord), [1, 1], {rug: 0.85, double: true});
	(m.map!.repeat).set(1, 1); (m.normalMap!.repeat).set(1, 1);
	return (
		<group position={p} rotation={[rad(Math.sin(t * 1.1 + p[0] * 0.3) * 1.2), ry, 0]}>
			<mesh geometry={geoBan(w, h, forme)} material={m} castShadow receiveShadow />
			<mesh geometry={cylindre(0.08, 0.08, w + 0.5, 8)} material={matUni("#c79a3a", 0.35, 0.7)} position={[0, 0.05, 0]} rotation={[0, 0, Math.PI / 2]} />
			{[-1, 1].map((k) => <mesh key={k} material={matUni("#c79a3a", 0.35, 0.7)} position={[k * (w / 2 + 0.3), 0.05, 0]}><sphereGeometry args={[0.14, 10, 8]} /></mesh>)}
		</group>
	);
};
/** Drapeau sur hampe (sommet des tours). */
export const Drapeau: React.FC<{p: V3; c: string; t: number; s?: number}> = ({p, c, t, s = 1}) => {
	const geo = useMemo(() => new THREE.PlaneGeometry(2.4, 1.4, 8, 1), []);
	const q = geo.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < q.count; i++) {const x = q.getX(i) + 1.2; q.setZ(i, Math.sin(x * 2.2 - t * 6 + p[0]) * 0.18 * x);}
	q.needsUpdate = true; geo.computeVertexNormals();
	return (
		<group position={p} scale={s}>
			<mesh geometry={cylindre(0.07, 0.07, 4, 6)} material={matUni("#3a3036", 0.6, 0.4)} position={[0, 2, 0]} />
			<mesh geometry={geo} material={matUni(c, 0.85, 0, 0, true)} position={[1.25, 3.3, 0]} castShadow />
		</group>
	);
};

// ---------------------------------------------------------------- tours, nuages, collines, lune
/** Tour ronde à toit conique d'ardoise : mâchicoulis, petites fenêtres éclairées (la nuit), drapeau. */
export const Tour: React.FC<{p: V3; r?: number; h?: number; pierreM?: THREE.Material; ardoise?: string[]; drapeau?: string; t: number; fenetres?: string | null; cristal?: string; allume?: number}> = ({p, r = 4, h = 26, pierreM, ardoise = PAL.ardoise, drapeau, t, fenetres = null, cristal, allume = 1}) => {
	const fq = Math.round(allume * 10) / 10;
	const pm = pierreM ?? matJeu("tour-bleue", pierre2("bleue", PAL.bleue, "#262836", 6), 6);
	const toit = matJeu(`ardoise-${ardoise.join()}`, ardoises(ardoise.join(), ardoise), [Math.max(3, r * 1.3), 3], {rug: 0.6});
	const hc = r * 2.6;
	return (
		<group position={p}>
			<mesh geometry={cylindre(r, r * 1.08, h, 20)} material={pm} position={[0, h / 2, 0]} castShadow receiveShadow />
			<mesh geometry={cylindre(r * 1.22, r * 1.02, 1.4, 20)} material={pm} position={[0, h + 0.7, 0]} castShadow receiveShadow />
			{Array.from({length: 10}, (_, i) => {const a = (i / 10) * Math.PI * 2; return <mesh key={i} geometry={boite(0.5, 0.9, 0.6)} material={pm} position={[Math.cos(a) * r * 1.08, h - 0.35, Math.sin(a) * r * 1.08]} rotation={[0, -a, 0]} castShadow />;})}
			<mesh geometry={cone(r * 1.32, hc, 20)} material={toit} position={[0, h + 1.4 + hc / 2, 0]} castShadow receiveShadow />
			<mesh material={matUni("#c79a3a", 0.35, 0.7)} position={[0, h + 1.4 + hc + 0.2, 0]}><sphereGeometry args={[0.3, 10, 8]} /></mesh>
			{drapeau && <Drapeau p={[0, h + 1.4 + hc + 0.3, 0]} c={drapeau} t={t} s={Math.max(1, r / 3.2)} />}
			{cristal && <><mesh material={fq > 0 ? matLumi(cristal, 2.4 * fq) : matUni("#2a3048", 0.4)} position={[0, h + 1.4 + hc + 1.6, 0]} scale={[0.5, 1.2, 0.5]}><octahedronGeometry args={[1, 0]} /></mesh><Halo p={[0, h + 1.4 + hc + 1.6, 0]} c={cristal} s={5} o={0.5 * fq} /></>}
			{fenetres && [0.35, 0.62, 0.84].map((k, i) => {const a = 1.2 + i * 2.1; return <mesh key={i} geometry={panneauOgive(0.9, 1.3, 1.4)} material={fq > 0 ? matLumi(fenetres, 1.6 * fq) : matUni("#12121c", 0.8)} position={[Math.cos(a) * (r * 1.06 + 0.05), h * k, Math.sin(a) * (r * 1.06 + 0.05)]} rotation={[0, Math.PI / 2 - a, 0]} />;})}
		</group>
	);
};
/** Nuages en boules à facettes (cumulus de la référence), un peu aplatis dessous. */
export const Nuages: React.FC<{centre: V3; n?: number; etendue?: [number, number]; seed?: number; couleur?: string; ombre?: string; taille?: number}> = ({centre, n = 10, etendue = [260, 80], seed = 4, couleur = "#ffffff", ombre = "#c8d4f0", taille = 1}) => {
	const ns = useMemo(() => {const r = alea(seed); return Array.from({length: n}, () => ({x: (r() - 0.5) * etendue[0], y: (r() - 0.5) * 18, z: -r() * etendue[1], s: (0.7 + r() * 0.8) * taille, b: Array.from({length: 6 + Math.floor(r() * 5)}, () => [(r() - 0.5) * 22, r() * 5, (r() - 0.5) * 6, 3 + r() * 4.5])}));}, [n, seed]);
	const mH = useMemo(() => new THREE.MeshStandardMaterial({color: couleur, roughness: 1, flatShading: true, emissive: ombre, emissiveIntensity: 0.35}), [couleur, ombre]);
	return <group position={centre}>{ns.map((u, i) => <group key={i} position={[u.x, u.y, u.z]} scale={u.s}>{u.b.map(([x, y, z, r], k) => <mesh key={k} material={mH} position={[x, y, z]} scale={[r, r * 0.75, r]}><icosahedronGeometry args={[1, 1]} /></mesh>)}</group>)}</group>;
};
/** Anneau de collines à facettes autour d'un lieu (sol jusqu'à l'horizon) ; couleurs par sommet. */
export const Collines: React.FC<{centre: V3; r0: number; r1: number; haut?: number; couleurs?: string[]; seed?: number; lueur?: string}> = ({centre, r0, r1, haut = 22, couleurs = ["#2f6a2a", "#3d7d32", "#4f8f3a", "#2a5a2a"], seed = 3, lueur = "#000000"}) => {
	const geo = useMemo(() => {
		const g = new THREE.RingGeometry(r0, r1, 96, 14), p = g.getAttribute("position") as THREE.BufferAttribute, r = alea(seed);
		const ph = Array.from({length: 6}, () => r() * 6.28), cols: number[] = [], C = couleurs.map((c) => new THREE.Color(c));
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), d = Math.hypot(x, y), u = (d - r0) / (r1 - r0);
			const z = (Math.sin(a * 5 + ph[0]) * 0.5 + Math.sin(a * 11 + ph[1]) * 0.3 + Math.sin(a * 23 + ph[2]) * 0.15 + 0.6) * haut * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (0.6 + 0.4 * Math.sin(u * 7 + ph[3]));
			p.setZ(i, Math.max(0, z));
			const c = C[Math.floor(r() * C.length)].clone().multiplyScalar(0.85 + r() * 0.3); cols.push(c.r, c.g, c.b);
		}
		g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
		const ng = g.toNonIndexed(); ng.computeVertexNormals();
		return ng;
	}, [r0, r1, haut, seed, couleurs.join()]);
	return <mesh geometry={geo} position={centre} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><meshStandardMaterial vertexColors flatShading roughness={1} emissive={lueur} /></mesh>;
};
const texLune = () => toile("lune4", 512, 512, (g) => {
	g.clearRect(0, 0, 512, 512);
	const d = g.createRadialGradient(230, 230, 20, 256, 256, 250); d.addColorStop(0, "#ffffff"); d.addColorStop(1, "#e4e8ff");
	g.fillStyle = d; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
	for (const [x, y, r] of [[170, 160, 42], [320, 140, 26], [300, 300, 58], [180, 330, 30], [380, 250, 22], [240, 230, 18], [130, 260, 16], [360, 380, 20]]) {g.fillStyle = "#a8b4ec"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "#c8d0f6"; g.beginPath(); g.arc(x + r * 0.15, y + r * 0.15, r * 0.7, 0, 7); g.fill();}
});
/** Lune ronde à cratères (dessinée face caméra), avec halo. */
export const Lune: React.FC<{p: V3; d?: number}> = ({p, d = 30}) => (
	<group position={p}>
		<sprite scale={[d, d, 1]}><spriteMaterial map={texLune()} color={new THREE.Color(1.7, 1.7, 1.75)} toneMapped={false} fog={false} /></sprite>
		<sprite scale={[d * 2.6, d * 2.6, 1]}><spriteMaterial map={halo()} color="#8aa0ff" transparent opacity={0.35} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite>
	</group>
);
/** Ciel étoilé : étoiles fines à 4 branches (grandes) et points (petites) sur une demi-sphère. */
export const CielEtoile: React.FC<{centre: V3; r?: number; n?: number; seed?: number; t?: number}> = ({centre, r = 400, n = 140, seed = 5, t = 0}) => {
	const es = useMemo(() => {const a = alea(seed); return Array.from({length: n}, () => {const th = a() * Math.PI * 2, ph = 0.08 + Math.pow(a(), 0.7) * 1.3; return {p: [Math.cos(th) * Math.cos(ph) * r, Math.sin(ph) * r, Math.sin(th) * Math.cos(ph) * r] as V3, s: a() < 0.15 ? 2.5 + a() * 3 : 0.6 + a() * 0.9, g: a() * 9};});}, [n, r, seed]);
	return (
		<group position={centre}>
			{es.map((e, i) => e.s > 2 ? (
				<group key={i} position={e.p} scale={e.s * (1 + Math.sin(t * 2 + e.g) * 0.15)}>
					<sprite scale={[1.4, 1.4, 1]}><spriteMaterial map={etoile4()} color={new THREE.Color(2.2, 2.2, 2.4)} transparent depthWrite={false} toneMapped={false} fog={false} /></sprite>
				</group>
			) : <sprite key={i} position={e.p} scale={[e.s, e.s, 1]}><spriteMaterial map={halo()} color={new THREE.Color(1.6, 1.6, 2)} transparent depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite>)}
		</group>
	);
};
const etoile4 = () => toile("etoile4", 128, 128, (g) => {
	g.clearRect(0, 0, 128, 128); g.fillStyle = "#fff"; g.beginPath();
	const P = [[64, 2], [72, 56], [126, 64], [72, 72], [64, 126], [56, 72], [2, 64], [56, 56]]; P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
});

// ---------------------------------------------------------------- foule de figurants
/** Visage de figurant : deux yeux noirs et une petite bouche sur fond blanc (la teinte de peau vient de la couleur d'instance). */
const texFigurant = () => toile("figurant4", 64, 64, (g) => {
	g.fillStyle = "#fff"; g.fillRect(0, 0, 64, 64);
	g.fillStyle = "#16121c"; g.fillRect(17, 22, 8, 13); g.fillRect(39, 22, 8, 13);
	g.fillStyle = "#fff"; g.fillRect(19, 24, 3, 3); g.fillRect(41, 24, 3, 3);
	g.fillStyle = "#7a3a3a"; g.fillRect(26, 44, 12, 4);
});
export type Place = {x: number; y: number; z: number; lacet: number};
const PEAUX = ["#f1cfae", "#c88a62", "#8a5a3c", "#f4d6bb", "#e9bf98", "#5a3a28", "#fbe0c8"];
const HABITS = ["#b3202a", "#23348c", "#1f6a3a", "#6a2a9a", "#d9a63a", "#2a7a8a", "#8a4a2a", "#444a5a", "#e8e2d0", "#c8562a", "#27247a", "#f0bc1c"];
const CHEVEUX = ["#1e1a22", "#5a3a22", "#a8421c", "#d8c06a", "#3a2a22", "#151318", "#7a4a2a"];
/** Foule de figurants en blocs (tête cubique à visage, cheveux, torse, bras) en InstancedMesh : des milliers sans coût.
 * `exalte` 0…1 = bras levés qui rebondissent ; `habits` = palette des vêtements (uniformes d'une maison…). */
/** `assombrir(x, y, z)` (a26 v4, additif) : 0…1, les figurants concernés virent au noir (pris dans une ombre géante). Absent = rendu d'origine. */
export const Foule: React.FC<{places: Place[]; t: number; exalte?: number; seed?: number; habits?: string[]; echelle?: number; ombre?: boolean; vague?: number; assombrir?: (x: number, y: number, z: number) => number}> = ({places, t, exalte = 0, seed = 1, habits = HABITS, echelle = 1, ombre = true, vague = 0, assombrir}) => {
	const n = places.length, refs = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)];
	const info = useMemo(() => {const r = alea(seed * 131 + 7); return places.map(() => ({peau: new THREE.Color(PEAUX[Math.floor(r() * PEAUX.length)]), hab: new THREE.Color(habits[Math.floor(r() * habits.length)]), che: new THREE.Color(CHEVEUX[Math.floor(r() * CHEVEUX.length)]), g: r() * 9, ph: r() * 6, leve: r(), coupe: r()}));}, [n, seed, habits]);
	const mats = useMemo(() => {
		const f = new THREE.MeshStandardMaterial({map: texFigurant(), roughness: 0.75}), s = new THREE.MeshStandardMaterial({roughness: 0.75});
		return {tete: [s, s, s, s, f, s], corps: new THREE.MeshStandardMaterial({roughness: 0.85}), che: new THREE.MeshStandardMaterial({roughness: 0.7})};
	}, []);
	useLayoutEffect(() => {
		const o = new THREE.Object3D(), [tete, corps, brasG, brasD, che] = refs.map((r) => r.current!);
		places.forEach((pl, i) => {
			// `vague` (a24 v4, additif) : une ola qui fait le tour des gradins (bras levés et saut au passage), en plus de l'exaltation
			const vg = vague > 0 ? Math.pow(Math.max(0, Math.sin(Math.atan2(pl.x, pl.z) * 2 - t * 4.2 + info[i].g * 0.05)), 3) * vague : 0;
			const q = info[i], up = exalte * (0.5 + 0.5 * Math.sin(t * 7 + q.ph)) + vg * 1.4, saut = up * 0.35 * echelle, bras = (exalte > 0 && q.leve < 0.75) || vg > 0.25 ? 1 : 0;
			const base = new THREE.Matrix4().compose(new THREE.Vector3(pl.x, pl.y + saut + Math.sin(t * 1.7 + q.g) * 0.03, pl.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, pl.lacet, 0)), new THREE.Vector3(echelle, echelle, echelle));
			const pose = (m: THREE.InstancedMesh, x: number, y: number, z: number, sx: number, sy: number, sz: number, rz = 0, couleur?: THREE.Color) => {
				o.position.set(x, y, z); o.rotation.set(0, 0, rz); o.scale.set(sx, sy, sz); o.updateMatrix();
				m.setMatrixAt(i, base.clone().multiply(o.matrix)); if (couleur) m.setColorAt(i, couleur);
			};
			const nr = assombrir ? assombrir(pl.x, pl.y, pl.z) : 0, C = (c: THREE.Color) => (nr > 0 ? c.clone().multiplyScalar(1 - nr) : c);
			pose(corps, 0, 1.0, 0, 1.6, 1.6, 0.8, 0, C(q.hab));
			pose(tete, 0, 2.3, 0, 1.0, 1.0, 1.0, 0, C(q.peau));
			pose(che, 0, 2.78 + (q.coupe > 0.6 ? 0.1 : 0), -0.08, 1.08, q.coupe > 0.6 ? 0.45 : 0.3, 1.0, 0, C(q.che));
			const lev = bras * (1.6 + Math.sin(t * 7 + q.ph) * 0.35 * exalte);
			pose(brasG, -1.05, 1.55 + lev * 0.55, 0, 0.55, 1.5, 0.55, -lev * 0.25 * 0 + (bras ? 0.15 : 0), C(q.hab));
			pose(brasD, 1.05, 1.55 + lev * 0.55, 0, 0.55, 1.5, 0.55, bras ? -0.15 : 0, C(q.hab));
		});
		for (const r of refs) {r.current!.instanceMatrix.needsUpdate = true; if (r.current!.instanceColor) r.current!.instanceColor.needsUpdate = true; r.current!.computeBoundingSphere();}
	});
	return (
		<group>
			<instancedMesh ref={refs[0]} args={[undefined, undefined, n]} material={mats.tete} castShadow={ombre} receiveShadow><boxGeometry args={[1, 1, 1]} /></instancedMesh>
			<instancedMesh ref={refs[1]} args={[undefined, undefined, n]} material={mats.corps} castShadow={ombre} receiveShadow><boxGeometry args={[1, 1, 1]} /></instancedMesh>
			<instancedMesh ref={refs[2]} args={[undefined, undefined, n]} material={mats.corps} castShadow={ombre} receiveShadow><boxGeometry args={[1, 1, 1]} /></instancedMesh>
			<instancedMesh ref={refs[3]} args={[undefined, undefined, n]} material={mats.corps} castShadow={ombre} receiveShadow><boxGeometry args={[1, 1, 1]} /></instancedMesh>
			<instancedMesh ref={refs[4]} args={[undefined, undefined, n]} material={mats.che} castShadow={ombre} receiveShadow><boxGeometry args={[1, 1, 1]} /></instancedMesh>
		</group>
	);
};
/** Rosace de vitrail saturée : quartiers en trois anneaux sertis de plomb, cœur doré, rayons de pierre. Regarde vers +z. */
const texRosace = () => toile("rosace4", 1024, 1024, (g) => {
	const C = 512, r = alea(12), pal = ["#e8202a", "#ffb01a", "#ffe02a", "#20b848", "#1aa0ff", "#2a48ff", "#8a2aff", "#ff4ab0", "#20d8e0"];
	g.clearRect(0, 0, 1024, 1024); g.fillStyle = "#181424"; g.beginPath(); g.arc(C, C, 510, 0, 7); g.fill();
	const anneaux: [number, number, number][] = [[500, 360, 20], [350, 210, 14], [200, 90, 8]];
	anneaux.forEach(([R1, R0, n], k) => {
		for (let i = 0; i < n; i++) {
			const a0 = (i / n) * Math.PI * 2 + 0.025 + k * 0.1, a1 = ((i + 1) / n) * Math.PI * 2 - 0.025 + k * 0.1, c = pal[Math.floor(r() * pal.length)];
			const d = g.createRadialGradient(C, C, R0, C, C, R1); d.addColorStop(0, c); d.addColorStop(0.5, "#ffffff"); d.addColorStop(0.55, c); d.addColorStop(1, c);
			g.fillStyle = c; g.beginPath(); g.arc(C, C, R1 - 6, a0, a1); g.arc(C, C, R0 + 6, a1, a0, true); g.closePath(); g.fill();
			// losange central de chaque quartier
			const am = (a0 + a1) / 2, rm = (R0 + R1) / 2, s = (R1 - R0) * 0.18; g.fillStyle = pal[Math.floor(r() * pal.length)];
			g.save(); g.translate(C + Math.cos(am) * rm, C + Math.sin(am) * rm); g.rotate(am); g.beginPath(); g.moveTo(-s, 0); g.lineTo(0, -s * 0.7); g.lineTo(s, 0); g.lineTo(0, s * 0.7); g.closePath(); g.fill(); g.restore();
		}
	});
	g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(C, C, 80, 0, 7); g.fill(); g.fillStyle = "#ff8a1a"; g.beginPath(); g.arc(C, C, 40, 0, 7); g.fill();
	g.strokeStyle = "#181424"; g.lineWidth = 6; for (const R of [500, 355, 205, 85]) {g.beginPath(); g.arc(C, C, R, 0, 7); g.stroke();}
});
export const Rosace4: React.FC<{p: V3; d?: number; ry?: number; force?: number; cadre?: THREE.Material}> = ({p, d = 12, ry = 0, force = 1, cadre}) => (
	<group position={p} rotation={[0, ry, 0]}>
		<mesh material={matUni("#1a1622", 0.95)} position={[0, 0, -0.08]}><circleGeometry args={[d / 2 + 0.3, 64]} /></mesh>
		<mesh><circleGeometry args={[d / 2, 64]} /><meshBasicMaterial map={texRosace()} color={new THREE.Color(force, force, force)} toneMapped={false} fog={false} /></mesh>
		{Array.from({length: 10}, (_, i) => <mesh key={i} geometry={boite(0.18, d / 2 - 0.8, 0.25)} material={cadre ?? matUni("#3a3240", 0.8)} position={[Math.cos((i / 10) * Math.PI * 2) * (d / 4 + 0.4), Math.sin((i / 10) * Math.PI * 2) * (d / 4 + 0.4), 0.1]} rotation={[0, 0, (i / 10) * Math.PI * 2 - Math.PI / 2]} />)}
		<mesh material={cadre ?? matUni("#3a3240", 0.8)} position={[0, 0, 0.12]}><torusGeometry args={[d / 2, 0.45, 10, 72]} /></mesh>
		<mesh material={cadre ?? matUni("#3a3240", 0.8)} position={[0, 0, 0.1]}><torusGeometry args={[d * 0.3, 0.18, 8, 64]} /></mesh>
		<Halo p={[0, 0, 0.6]} c="#ffd8b0" s={d * 1.9} o={0.12} />
	</group>
);
export {rad};
