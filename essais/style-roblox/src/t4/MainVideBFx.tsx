// « La main vide » (a54) : pièces propres au lot B (plans 41 à 88) : rendu d'un état de la simulation, flash blanc, lumière du
// pouvoir sur le bandage, nuée des 47 lumières, traits de vent, bandes qui tombent, main à doigts des inserts, aides de caméra.
import React, {useEffect, useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";
import {PersoVif4} from "./PersoVif4";
import {Contour4} from "./Contour4";
import {R5} from "./Yeux5";
import {VISAGE_PERSO} from "./VisageAnime";
import {VAINCU, VAINQUEUR, COSTAUD} from "./TroupeMainVide";
import type {Tenue4} from "./Perso4";
import {ECL_MV} from "./LieuxMainVide";
import {Lueurs} from "./ObjetsMainVide";
import {HaloFX, LumFX} from "./FX5";
import {Sprites, Spr} from "./FXDeuxiemeVie";
import type {V3} from "./Decor4";
import {cl, lis, P, S, k01} from "./MainVideBase";
import {Etat, TETE_ELI, brasNao, lueurBras, lumiere, propsDe, squel} from "./CombatMV";

export const rad = THREE.MathUtils.degToRad;
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const h1 = (i: number, s = 1) => {const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x);};

/** Caméra : point à la distance `d` de `v`, à l'azimut `az` (°, 0 = +z, 90 = +x), relevé de `dy`. */
export const orb = (v: V3, d: number, az: number, dy = 0): V3 => [v[0] + d * Math.sin(rad(az)), v[1] + dy, v[2] + d * Math.cos(rad(az))];
/** Lumière du Cercle avec le soleil du côté de la caméra. */
export const ecl = (az: number, flouFond: number, el = 42, plus: P = {}): P => ({...ECL_MV.cercleSol(az + 22, el), flouFond, ...plus});

/** Personnage d'un état de la simulation (écrasement-étirement autour des pieds). */
export const Acteur: React.FC<{e: Etat}> = ({e}) => {
	const l = 1 / Math.sqrt(e.sq);
	return (<group position={e.p} scale={[l, e.sq, l]}><PersoVif4 {...propsDe(e, [0, 0, 0])} /></group>);
};
/** Centre de la tête et direction du nez d'un état. */
export const tete = (e: Etat) => {
	const m = squel(e).tete, p = new THREE.Vector3().setFromMatrixPosition(m), x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3();
	m.extractBasis(x, y, z);
	return {p: p.toArray() as V3, avant: z.normalize().toArray() as V3, haut: y.normalize().toArray() as V3};
};

/** Figurant en gros plan : visage et yeux d'un personnage dessiné (les yeux de la foule sortent très pâles), tenue et coiffure du figurant. */
export const visageNet = (f: Tenue4, i: number): Tenue4 => {
	const v = [VAINQUEUR, VAINCU, COSTAUD][i % 3];
	// expression « gene » réécrite pour ces figurants : rire bouche grande ouverte, yeux OUVERTS
	const alias = VISAGE_PERSO[(v.visageImage ?? "").replace(/^tete-/, "").replace(/-\d+$/, "")];
	if (alias) alias.expr = {...alias.expr, gene: {d: R5("neutre", {ferme: 0.04}), g: R5("neutre", {ferme: 0.04}), bouche: "rire", sourcil: {dy: -13, interieur: -12, exterieur: 0, courbe: 6}}};
	return {...v, habit: f.habit, jupe: f.jupe, jupeModele: f.jupeModele, jupeLong: f.jupeLong, cheveux: f.cheveux, coiffure: f.coiffure, peau: f.peau, taille: f.taille, extraTete: undefined, extraBuste: undefined} as Tenue4;
};

// ---------------------------------------------------------------- flash blanc (2 images à 60 i/s), dessiné dans la scène
const geoF = new THREE.PlaneGeometry(2, 2);
const matF = new THREE.ShaderMaterial({transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: {uA: {value: 0}},
	vertexShader: "void main(){gl_Position = vec4(position.xy, 0.0, 1.0);}", fragmentShader: "uniform float uA; void main(){gl_FragColor = vec4(1.0, 1.0, 0.98, uA);}"});
export const Flash: React.FC<{t: number; t0: number; a?: number}> = ({t, t0, a = 0.85}) => {
	const d = t - t0;
	if (d < -0.001 || d > 0.032) return null;
	matF.uniforms.uA.value = d < 0.02 ? a : a * 0.5;
	return <mesh geometry={geoF} material={matF} frustumCulled={false} renderOrder={1000} />;
};

/** Le pouvoir lancé : le bandage s'allume de sa couleur (halos le long du bras, une vraie lumière à la main). */
export const PouvoirBras: React.FC<{t: number}> = ({t}) => {
	const L = lueurBras(t);
	if (!L || L.k < 0.01) return null;
	const b = brasNao(t);
	const pts: V3[] = [0.2, 0.5, 0.8].map((u) => [b.epaule[0] + (b.coude[0] - b.epaule[0]) * u, b.epaule[1] + (b.coude[1] - b.epaule[1]) * u, b.epaule[2] + (b.coude[2] - b.epaule[2]) * u + 0.25]);
	pts.push(b.coude, [(b.coude[0] + b.main[0]) / 2, (b.coude[1] + b.main[1]) / 2, (b.coude[2] + b.main[2]) / 2 + 0.25]);
	const p = (1 + 0.18 * S(t * 37)) * (t < 86.8 ? 0.55 : 1);
	return (<>
		{pts.map((q, i) => <HaloFX key={i} p={q} c={L.c} s={0.75 * p} o={0.42 * L.k} />)}
		<HaloFX p={b.main} c={L.c} s={1.05 * p} o={0.5 * L.k} />
		<HaloFX p={b.main} c="#ffffff" s={0.45 * p} o={0.8 * L.k} />
		<LumFX p={[b.main[0], b.main[1], b.main[2] + 0.8]} c={L.c} i={34 * L.k} portee={12} />
	</>);
};

// ---------------------------------------------------------------- les 47 lumières (trajets : CombatMV.lumiere)
const geoL = new THREE.SphereGeometry(1, 12, 8);
const TRAINE = 7;
export const Nuee47: React.FC<{t: number; s?: number; lum?: number}> = ({t, s = 1, lum = 14}) => {
	const ref = useRef<THREE.InstancedMesh>(null);
	const mat = useMemo(() => new THREE.MeshBasicMaterial({color: "#ffffff", toneMapped: false, fog: false}), []);
	useEffect(() => () => mat.dispose(), [mat]);
	const E = Array.from({length: 47}, (_, i) => lumiere(i, t));
	useLayoutEffect(() => {
		const m = ref.current; if (!m) return;
		const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3(), Pv = new THREE.Vector3(), c = new THREE.Color(), blanc = new THREE.Color("#ffffff");
		E.forEach((e, i) => {const r = 0.14 * s * e.s; M.compose(Pv.set(...e.p), Q, Sc.set(r, r, r)); m.setMatrixAt(i, M); m.setColorAt(i, c.set(e.c).lerp(blanc, 0.25).multiplyScalar(2.2));});
		m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
	});
	const maj = (pos: Float32Array, col: Float32Array, ta: Float32Array) => {
		const c = new THREE.Color(); let j = 0;
		const met = (p: V3, a: number, taille: number, f: number) => {pos[j * 3] = p[0]; pos[j * 3 + 1] = p[1]; pos[j * 3 + 2] = p[2]; col[j * 4] = c.r * f; col[j * 4 + 1] = c.g * f; col[j * 4 + 2] = c.b * f; col[j * 4 + 3] = a; ta[j] = taille; j++;};
		for (let i = 0; i < 47; i++) {
			const e = E[i]; c.set(e.c);
			// près de la tête d'Eli : halo réduit, jamais de tache blanche sur le visage
			const pres = t > 110.6 && t < 117.45 ? cl((Math.hypot(e.p[0] - TETE_ELI[0], e.p[1] - TETE_ELI[1], e.p[2] - TETE_ELI[2]) - 1.2) / 1.8, 0.08, 1) : 1;
			met(e.p, 0.85 * e.s * pres, 1.25 * s * pres, 1.5);
			for (let q = 1; q <= TRAINE; q++) {const p = lumiere(i, t - q * 0.028), f = 1 - q / (TRAINE + 1); met(p.p, 0.7 * f * Math.min(e.s, p.s) * pres, 0.6 * s * f * pres, 1.4);}
			met(e.p, e.flash * 0.9, 3.4 * s * (2 - e.flash), 2);
		}
	};
	const L = [0, 1].map((h) => {
		const Pm = new THREE.Vector3(), Cm = new THREE.Color(0, 0, 0); let w = 0;
		E.forEach((e, i) => {if (i % 2 !== h || e.s <= 0.02) return; Pm.add(new THREE.Vector3(...e.p)); Cm.add(new THREE.Color(e.c)); w++;});
		return w ? {p: Pm.multiplyScalar(1 / w), c: Cm.multiplyScalar(1 / w).lerp(new THREE.Color("#ffffff"), 0.4), k: w / 23.5} : null;
	});
	return (
		<group>
			<instancedMesh ref={ref} args={[geoL, mat, 47]} frustumCulled={false} renderOrder={9} />
			<Lueurs n={47 * (TRAINE + 2)} maj={maj} dur={2.4} coeur={0.7} />
			{lum > 0 && L.map((l, i) => <pointLight key={i} position={l ? l.p : [0, -50, 0]} color={l ? l.c : "#000000"} intensity={l ? lum * l.k * (t > 114.8 && t < 117.8 ? 0.25 : 1) : 0} distance={16} decay={1.6} />)}
		</group>
	);
};

const TEINTES_VENT = ["#ffffff", "#f2fffa", "#c8fae6", "#a0ecd0", "#88d8c0"];
/** Traits de vent qui filent vers `dir` dans une boîte (rafale). */
export const Vent: React.FC<{t: number; t0: number; dur: number; de: V3; long: number; large?: number; haut?: number; n?: number}> = ({t, t0, dur, de, long, large = 3, haut = 4.5, n = 46}) => {
	const age = t - t0;
	if (age < 0 || age > dur) return null;
	const k = lis(k01(age, 0, 0.12)) * (1 - lis(k01(age, dur - 0.3, dur)));
	const items: Spr[] = Array.from({length: n}, (_, i) => {
		const u = (age * (1.7 + h1(i, 2)) + h1(i, 3)) % 1;
		return {p: [de[0] + u * long, de[1] + 0.3 + h1(i, 4) * haut + 0.25 * S(u * 9 + i), de[2] + (h1(i, 5) - 0.5) * large], w: 2 + 2.4 * h1(i, 6), h: 0.08 + 0.08 * h1(i, 7), c: i % 3 ? "#ffffff" : "#7cf0c0", a: k * (0.35 + 0.65 * S(Math.PI * u)), dir: [1, 0.05, 0] as V3, g: h1(i, 8)};
	});
	return <Sprites items={items} t={t} forme="tiret" melange="alpha" teintes={TEINTES_VENT} />;
};

// ---------------------------------------------------------------- bandes qui se déroulent (plan 81b) : longs rubans qui glissent au sol
const matR = new THREE.MeshStandardMaterial({color: "#b9a983", roughness: 1, side: THREE.DoubleSide});
const NR = 40;
const Ruban: React.FC<{t: number; t0: number; de: V3; i: number}> = ({t, t0, de, i}) => {
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry(), idx: number[] = [];
		g.setAttribute("position", new THREE.BufferAttribute(new Float32Array((NR + 1) * 6), 3));
		for (let k = 0; k < NR; k++) {const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);}
		g.setIndex(idx);
		return g;
	}, []);
	useEffect(() => () => geo.dispose(), [geo]);
	const u = k01(t, t0, t0 + 1.0);
	const L = 3.4 * (1 - (1 - u) ** 2);
	const P = geo.getAttribute("position") as THREE.BufferAttribute;
	const cote = i % 2 ? 1 : -1;
	// trajet : part du bras, tombe au sol, puis serpente en s'éloignant
	const point = (s: number): V3 => {
		const chute = cl(s / 1.1), y = Math.max(0.05 + 0.012 * i, de[1] * (1 - chute * chute) + 0.25 * S(Math.PI * chute) * (1 - u));
		return [de[0] + (h1(i, 2) - 0.5) * 0.7 * s + 0.11 * S(s * 2.4 + i * 1.7) * cl(s - 0.4), y, de[2] + 0.3 * cl(s / 0.5) + s * (0.55 + 0.25 * h1(i, 3)) + 0.05 * cote * S(s * 3 + i)];
	};
	for (let k = 0; k <= NR; k++) {
		const s = (k / NR) * L, p = point(s), q = point(s + 0.05);
		const dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1, vr = 0.17 * Math.cos(s * 4 + i);
		const nx = (dz / l) * 0.17, nz = (-dx / l) * 0.17;
		P.setXYZ(k * 2, p[0] + nx, p[1] + Math.abs(vr) * 0.25, p[2] + nz);
		P.setXYZ(k * 2 + 1, p[0] - nx, p[1], p[2] - nz);
	}
	P.needsUpdate = true;
	geo.computeVertexNormals();
	return u > 0 ? <mesh geometry={geo} material={matR} frustumCulled={false} receiveShadow castShadow /> : null;
};
export const Rubans: React.FC<{t: number; t0: number; de: V3; vers: V3; n?: number}> = ({t, t0, de, vers, n = 5}) => (
	<group>
		{Array.from({length: n}, (_, i) => <Ruban key={i} i={i} t={t} t0={t0 + i * 0.16} de={[de[0] + (vers[0] - de[0]) * ((i + 0.5) / n), de[1] + (vers[1] - de[1]) * ((i + 0.5) / n), de[2] + (vers[2] - de[2]) * ((i + 0.5) / n)]} />)}
	</group>
);

// ---------------------------------------------------------------- la main à doigts des inserts (paume vers +z, doigts vers +y, poignet à l'origine)
const bt = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const G = {paume: bt(0.92, 0.82, 0.34), d1: bt(0.205, 0.44, 0.27), d2: bt(0.195, 0.36, 0.25), p1: bt(0.3, 0.42, 0.3), p2: bt(0.26, 0.34, 0.28), bras: bt(0.8, 1.9, 0.5), bande: bt(0.84, 0.17, 0.54), manche: bt(0.96, 0.9, 0.64)};
const mat = (c: string, emi: number) => new THREE.MeshStandardMaterial({color: c, roughness: 0.72, emissive: c, emissiveIntensity: emi});
const M = {peau: mat("#f6c9ad", 0.05), ligne: mat("#c98e74", 0), bande: mat("#d8c49a", 0), bande2: mat("#bfa878", 0), manche: mat("#d8581c", 0.02)};
export const MainDoigts: React.FC<{p: V3; rot?: [number, number, number]; s?: number; ferme?: number; t: number; ecart?: number; long?: number}> = ({p, rot = [0, 0, 0], s = 1, ferme = 0, t, ecart = 0, long = 1}) => (
	<group position={p} rotation={rot} scale={s}>
		<Contour4 px={5}>
			<mesh geometry={G.bras} material={M.peau} position={[0, -0.95, 0]} castShadow receiveShadow />
			{[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={G.bande} material={i % 2 ? M.bande2 : M.bande} position={[0, -0.34 - i * 0.2, 0]} rotation={[0, 0, (i % 2 ? 1 : -1) * 0.05]} castShadow />)}
			<mesh geometry={G.manche} material={M.manche} position={[0, -1.9, 0]} castShadow />
			<mesh geometry={G.paume} material={M.peau} position={[0, 0.4, 0]} castShadow receiveShadow />
			{[0, 1, 2, 3].map((i) => {
				const k = cl(ferme * 1.25 - (3 - i) * 0.07), a1 = 0.06 + k * 1.5 + 0.03 * S(t * 3.2 + i), a2 = 0.1 + k * 1.65;
				return (
					<group key={i} position={[-0.345 + i * 0.23, 0.8, 0]} rotation={[a1, 0, (i - 1.5) * -(0.035 + ecart) * (1 - k)]} scale={[1, long, 1]}>
						<mesh geometry={G.d1} material={M.peau} position={[0, 0.2, 0]} castShadow receiveShadow />
						<group position={[0, 0.41, 0]} rotation={[a2, 0, 0]}><mesh geometry={G.d2} material={M.peau} position={[0, 0.17, 0]} castShadow receiveShadow /></group>
					</group>
				);
			})}
			<group position={[0.43, 0.04, 0.04]} rotation={[0.1 + cl(ferme) * 0.75, -cl(ferme) * 0.8, -0.61 + cl(ferme) * 1.3]}>
				<mesh geometry={G.p1} material={M.peau} position={[0, 0.18, 0]} castShadow receiveShadow />
				<group position={[0, 0.38, 0]} rotation={[cl(ferme) * 0.5, 0, cl(ferme) * 0.75]}><mesh geometry={G.p2} material={M.peau} position={[0, 0.15, 0]} castShadow receiveShadow /></group>
			</group>
		</Contour4>
	</group>
);
