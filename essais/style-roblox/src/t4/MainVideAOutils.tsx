// « La main vide » (a54), lot A (plans 1-40) : cadrage, repères de la tête et des mains, flash, petits pouvoirs, main à doigts.
import React from "react";
import * as THREE from "three";
import {Perso4Props, Tenue4, repereMain4, squelette4} from "./Perso4";
import {propsVif} from "./PersoVif4";
import {Partie, VIF} from "./Anim4";
import type {V3} from "./Decor4";
import {Feu5, Foudre5, HaloFX} from "./FX5";
import type {Cam} from "./MainVideBase";

const R = THREE.MathUtils.degToRad;
/** Caméra donnée par ce qu'on voit : `h` = hauteur visible (unités) à la distance du sujet, `az` (0 = vers +z), `el` (° de plongée),
 *  `fy` = hauteur du point visé dans l'image (0 = haut, 1 = bas). */
export const cadre = (cible: V3, h: number, o: {az?: number; el?: number; fov?: number; fy?: number} & Partial<Cam> = {}): Cam => {
	const {az = 0, el = 0, fov = 34, fy = 0.4, ...reste} = o;
	const D = h / (2 * Math.tan(R(fov) / 2)), vers: V3 = [cible[0], cible[1] - (0.5 - fy) * h, cible[2]];
	return {av: 0.035, ...reste, fov, vers, de: [vers[0] + D * Math.cos(R(el)) * Math.sin(R(az)), vers[1] + D * Math.sin(R(el)), vers[2] + D * Math.cos(R(el)) * Math.cos(R(az))]};
};

// ---------------------------------------------------------------- repères (mêmes props que `Pj`)
export type Rep = {nom: string; tn: Tenue4; t: number; p: V3; lacet: number; a?: Perso4Props["a"]; vif?: number; parties?: readonly Partie[]};
const props = ({nom, tn, t, p, lacet, a, vif = 1.6, parties = VIF.debout}: Rep) => propsVif({...tn, nom, t, pos: p, lacet, a, ampl: 0.4, humeur: "attentif", vif, parties});
/** Main dans le repère du lieu (cote 1 = main gauche, -1 = droite). */
export const mainDe = (r: Rep, cote: 1 | -1): V3 => {const v = new THREE.Vector3().setFromMatrixPosition(repereMain4(props(r), cote)); return [v.x, v.y, v.z];};
/** Point exprimé dans le repère de la tête (x, y depuis son centre, z vers le nez), rendu dans le repère du lieu. */
export const teteDe = (r: Rep, x = 0, y = 0, z = 0): V3 => {
	const m = squelette4(props(r)).tete, k = r.tn.taille ?? 1;
	const c = new THREE.Vector3().setFromMatrixPosition(m), q = new THREE.Quaternion(), s = new THREE.Vector3();
	m.decompose(new THREE.Vector3(), q, s);
	const v = new THREE.Vector3(x, y, z).multiplyScalar(k).applyQuaternion(q).add(c);
	return [v.x, v.y, v.z];
};

// ---------------------------------------------------------------- flash blanc (1 image à 60 i/s), collé à l'écran
const MAT_FLASH = new THREE.ShaderMaterial({vertexShader: "void main(){gl_Position=vec4(position.xy*2.0,0.0,1.0);}", fragmentShader: "uniform float o;void main(){gl_FragColor=vec4(1.0,1.0,1.0,o);}",
	uniforms: {o: {value: 0.85}}, transparent: true, depthTest: false, depthWrite: false, toneMapped: false});
const PLAN_ECRAN = new THREE.PlaneGeometry(1, 1);
export const Flash: React.FC<{age: number}> = ({age}) => (age > -1e-4 && age < 1 / 60 - 1e-4 ? <mesh geometry={PLAN_ECRAN} material={MAT_FLASH} frustumCulled={false} renderOrder={1000} /> : null);

// ---------------------------------------------------------------- petits pouvoirs d'ados (aucune vraie lumière : halos)
export const GENRES = ["feu", "glace", "foudre", "eau", "lumiere", "plante", "air"] as const;
export type Genre = (typeof GENRES)[number];
const COUL: Record<Genre, string> = {feu: "#ff8a1a", glace: "#7fe4ff", foudre: "#b060ff", eau: "#2a8cff", lumiere: "#ffe25a", plante: "#4ad83a", air: "#d8fff4"};
const COEUR = new Map<string, THREE.MeshBasicMaterial>();
const coeur = (c: string) => {let m = COEUR.get(c); if (!m) {m = new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(2.4), toneMapped: false}); COEUR.set(c, m);} return m;};
const BOULE = new THREE.SphereGeometry(1, 16, 12), OCTA = new THREE.OctahedronGeometry(1, 0), TORE = new THREE.TorusGeometry(1, 0.06, 6, 40), CUBE = new THREE.BoxGeometry(1, 1, 1);
/** Petit pouvoir qui vit au-dessus d'une main : `age` = depuis son apparition (jaillit avec un dépassement), `s` = échelle. */
export const Pouvoir: React.FC<{p: V3; g: Genre; age: number; t: number; s?: number; seed?: number}> = ({p, g, age, t, s = 1, seed = 0}) => {
	if (age < 0) return null;
	const c = COUL[g], k = s * Math.min(1.5, Math.max(0, 1 - Math.exp(-age * 11) * Math.cos(age * 17))), tt = t + seed;
	const puls = 1 + 0.14 * Math.sin(tt * 11) + 0.08 * Math.sin(tt * 23);
	return (<group position={p}>
		<HaloFX p={[0, 0, 0]} c={c} s={1.7 * k * puls} o={0.75} />
		{g === "feu" ? <group position={[0, -0.15, 0]}><Feu5 p={[0, 0, 0]} age={0.2 + tt % 2} dur={99} s={0.16 * k} lumiere={0} seed={seed + 1} /></group> : null}
		{g === "foudre" ? <><mesh geometry={BOULE} material={coeur(c)} scale={0.14 * k * puls} /><Foudre5 p={[0, 0, 0]} age={0.1 + (tt % 0.35)} dur={2} forme="sphere" r={0.42 * k} seed={seed + 2} lumiere={0} /></> : null}
		{g === "glace" ? [0, 1, 2, 3].map((i) => <mesh key={i} geometry={OCTA} material={coeur(i ? c : "#e8fbff")} position={i ? [Math.cos(tt * 4 + i * 2.1) * 0.34 * k, 0.1 * Math.sin(tt * 6 + i), Math.sin(tt * 4 + i * 2.1) * 0.34 * k] : [0, 0.05, 0]} scale={[0.09 * k * (i ? 0.8 : 1.6), 0.18 * k * (i ? 0.9 : 1.8), 0.09 * k * (i ? 0.8 : 1.6)]} rotation={[0, tt * 3 + i, 0.2]} />) : null}
		{g === "eau" || g === "lumiere" ? <><mesh geometry={g === "eau" ? BOULE : OCTA} material={coeur(c)} scale={0.2 * k * puls} rotation={[tt * 2, tt * 3, 0]} />{[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={BOULE} material={coeur(c)} position={[Math.cos(tt * 5 + i * 1.26) * 0.4 * k, 0.22 * Math.sin(tt * 4 + i * 2) * k, Math.sin(tt * 5 + i * 1.26) * 0.4 * k]} scale={0.055 * k} />)}</> : null}
		{g === "air" ? [0, 1, 2].map((i) => <mesh key={i} geometry={TORE} material={coeur(c)} position={[0, (i - 1) * 0.16 * k, 0]} rotation={[Math.PI / 2 + 0.25 * Math.sin(tt * 7 + i), 0.2 * Math.cos(tt * 5 + i), tt * 9]} scale={k * (0.2 + 0.09 * i)} />) : null}
		{g === "plante" ? [0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} geometry={CUBE} material={coeur(i % 2 ? c : "#9aff5a")} position={[Math.cos(tt * 3 + i) * 0.22 * k, ((i * 0.13 + tt * 0.4) % 0.65) - 0.2, Math.sin(tt * 3 + i) * 0.22 * k]} rotation={[tt * 2 + i, i, tt]} scale={[0.14 * k, 0.04 * k, 0.09 * k]} />) : null}
	</group>);
};

/** Petites billes de lumière qui jaillissent (macros : `Etincelles5` y fait des carrés énormes). */
const GRAIN = new THREE.SphereGeometry(1, 8, 6);
export const Grains: React.FC<{p: V3; age: number; c: string; n?: number; r?: number; dur?: number; s?: number; seed?: number}> = ({p, age, c, n = 14, r = 0.6, dur = 0.55, s = 0.03, seed = 1}) => {
	if (age < 0 || age > dur) return null;
	const k = age / dur, u = 1 - (1 - k) * (1 - k);
	return <group position={p}>{Array.from({length: n}, (_, i) => {
		const a = i * 2.4 + seed, b = Math.sin(i * 7.3 + seed * 3), d = r * u * (0.45 + 0.55 * Math.abs(Math.sin(i * 3.1 + seed)));
		return <mesh key={i} geometry={GRAIN} material={coeur(c)} position={[Math.cos(a) * d, b * d * 0.8, Math.sin(a) * d * 0.4 + 0.1]} scale={s * (1 - k)} />;
	})}</group>;
};
