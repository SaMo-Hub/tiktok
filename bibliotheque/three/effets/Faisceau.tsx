// Faisceau de lampe visible dans l'air (kit cubique t4, 19/12/2026, né de « La minute grise », ville-absurde : la lampe frontale
// de Lune dans l'air gris de la minute grise). Aucune dépendance à un fichier de chaîne : three + react seulement.
import React, {useMemo} from "react";
import * as THREE from "three";

/** Mélange additif qui ne touche pas l'alpha (le flou de profondeur ne floute pas toute l'image). */
const ADDITIF = {blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor} as const;
const V = /* glsl */ `varying vec3 vN; varying vec3 vV; varying float vH; varying float vD; varying vec3 vP;
void main() {vH = uv.y; vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vD = -mv.z; gl_Position = projectionMatrix * mv;}`;
// vH = 1 à la source, 0 au bout ; dense au centre (face au regard), nul sur les bords vus de biais ; s'efface près de la caméra (proche)
// et au bout ; quelques stries lentes (poussière) pour que ce ne soit pas un aplat
const F = /* glsl */ `uniform vec3 couleur; uniform float o; uniform float t; uniform float proche; varying vec3 vN; varying vec3 vV; varying float vH; varying float vD; varying vec3 vP;
void main() {
	float b = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 2.2);
	float h = clamp(vH, 0.0, 1.0);
	float l = pow(h, 1.3) * (1.0 - smoothstep(0.96, 1.0, h)) + 0.12 * h;
	float pres = smoothstep(proche, proche * 3.0 + 0.5, vD);
	float a = atan(vP.x, vP.y);
	float stries = 0.82 + 0.18 * sin(a * 7.0 + t * 0.6) * sin(vP.z * 1.2 - t * 0.8);
	gl_FragColor = vec4(couleur * o * b * l * pres * stries, 1.0);
}`;
/** @brique effets — faisceau de lampe visible dans l'air (cône additif ouvert, dense au centre et près de la source, qui s'efface au bout et près de la caméra, stries de poussière lentes) ; part de l'origine le long de +z (à poser devant une lentille) ; `long`, `r0` (rayon à la source), `r1` (au bout), `c`, `o` (force, 0,2-0,5 ; jamais d'aplat blanc), `proche` = distance caméra sous laquelle il disparaît, `t` (s) ; n'éclaire rien : la vraie lumière est un projecteur à part */
export const FaisceauLampe: React.FC<{long?: number; r0?: number; r1?: number; c?: string; o?: number; proche?: number; t?: number}> = ({long = 9, r0 = 0.08, r1 = 1.8, c = "#fff0d0", o = 0.3, proche = 1.5, t = 0}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: V, fragmentShader: F, uniforms: {couleur: {value: new THREE.Color()}, o: {value: 0}, t: {value: 0}, proche: {value: 1.5}},
		transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, ...ADDITIF}), []);
	m.uniforms.couleur.value.set(c); m.uniforms.o.value = o; m.uniforms.t.value = t; m.uniforms.proche.value = proche;
	// cylindre : haut (+y, uv.y = 1) = source ; couché le long de +z
	const g = useMemo(() => {const c = new THREE.CylinderGeometry(r0, r1, long, 40, 12, true); c.translate(0, -long / 2, 0); c.rotateX(-Math.PI / 2); return c;}, [r0, r1, long]);
	return o > 0.001 ? <mesh geometry={g} material={m} renderOrder={14} frustumCulled={false} /> : null;
};
