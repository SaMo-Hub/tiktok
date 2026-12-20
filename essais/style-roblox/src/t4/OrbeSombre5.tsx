// L'orbe devenue sombre (a22 v6, 16/12/2026, retour de Sacha) : quand Milo pose la main, l'orbe prend la couleur de l'ombre.
// Pas un noir à 100 % : un noir profond où tournent lentement des volutes d'encre ou de fumée violet très sombre (rayons
// marchés dans la sphère, bruit 3D enroulé en tourbillon), un reflet violet sur le verre (panorama de la salle teinté), un
// liseré violet ; autour, la lumière baisse et les flammes proches se penchent vers elle (`CandelabresOrbe`). La salle croit
// que l'orbe est vide : rien ne brille, tout se joue dans les reflets et le mouvement.
// `VerreSombre` remplace la sphère de verre de l'orbe éteinte ; `sombre` 0…1 (0 = verre fumé gris, 1 = ombre pleine).
import React, {useMemo} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import type {V3} from "./Decor4";
import {matLumi, matUni} from "./Mat4";
import {cylindre} from "./Archi4";
import {halo} from "./Tex4";
import {ADDITIF} from "./Archi4";

const VS = /* glsl */ `
varying vec3 vObj; varying vec3 vN; varying vec3 vW;
void main() {
	vObj = position;
	vec4 w = modelMatrix * vec4(position, 1.0);
	vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
	gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FS = /* glsl */ `
uniform float uT; uniform float uS; uniform vec3 uCam; uniform vec3 uCamW; uniform sampler2D uEnv; uniform float uEnvK;
varying vec3 vObj; varying vec3 vN; varying vec3 vW;
float h(vec3 p) {p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z));}
float n3(vec3 x) {
	vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
	return mix(mix(mix(h(i), h(i + vec3(1, 0, 0)), f.x), mix(h(i + vec3(0, 1, 0)), h(i + vec3(1, 1, 0)), f.x), f.y),
		mix(mix(h(i + vec3(0, 0, 1)), h(i + vec3(1, 0, 1)), f.x), mix(h(i + vec3(0, 1, 1)), h(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float fbm(vec3 p) {float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) {s += a * n3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5;} return s;}
// tourbillon : rotation autour de l'axe vertical qui dépend du rayon et de la hauteur (bras d'encre enroulés), dérive lente
vec3 tourne(vec3 q, float t) {
	float r = length(q.xz), a = t * 0.38 + r * 2.6 - q.y * 1.1;
	float c = cos(a), s = sin(a);
	return vec3(c * q.x - s * q.z, q.y + 0.1 * sin(t * 0.6 + r * 3.0), s * q.x + c * q.z);
}
void main() {
	vec3 p = normalize(vObj), d = normalize(vObj - uCam);
	float L = max(0.0, -2.0 * dot(p, d));
	vec3 acc = vec3(0.0); float tr = 1.0;
	for (int i = 0; i < 14; i++) {
		float f = (float(i) + 0.5) / 14.0;
		vec3 q = p + d * L * f;
		vec3 w = tourne(q, uT);
		float n = fbm(w * 2.1 + vec3(0.0, -uT * 0.1, 0.0));
		float fil = smoothstep(0.56, 0.7, n) * (1.0 - smoothstep(0.6, 1.0, length(q)));
		float dens = fil * 0.3 * uS;
		vec3 col = mix(vec3(0.03, 0.006, 0.07), vec3(0.24, 0.07, 0.46), smoothstep(0.64, 0.82, n));
		acc += tr * dens * col; tr *= 1.0 - dens * 0.55;
	}
	vec3 V = normalize(uCamW - vW), N = normalize(vN);
	float fr = pow(1.0 - max(dot(N, V), 0.0), 2.4);
	vec3 R = reflect(-V, N);
	vec2 uv = vec2(atan(R.z, R.x) / 6.2831853 + 0.5, asin(clamp(R.y, -1.0, 1.0)) / 3.14159265 + 0.5);
	vec3 env = texture2D(uEnv, uv).rgb;
	vec3 base = mix(vec3(0.075, 0.06, 0.1), vec3(0.005, 0.002, 0.01), uS);
	vec3 refl = env * mix(vec3(1.0), vec3(0.5, 0.36, 0.85), uS) * mix(0.18 + 0.85 * fr, 0.04 + 0.5 * fr, uS) * uEnvK;
	vec3 Ld = normalize(vec3(-0.4, 0.75, 0.5));
	vec3 spec = vec3(0.9, 0.8, 1.0) * pow(max(dot(R, Ld), 0.0), 90.0) * 1.2;
	vec3 rim = vec3(0.32, 0.1, 0.75) * pow(fr, 1.6) * 0.35 * uS;
	gl_FragColor = vec4(base + acc * 1.5 + refl + rim + spec, 1.0);
}`;
/** Verre de l'orbe sombre (rayon 1 dans son repère : mettre `scale`). `env` = panorama de la salle (reflets). */
export const VerreSombre: React.FC<{p: V3; r: number; t: number; sombre: number; env: THREE.Texture; envK?: number}> = ({p, r, t, sombre, env, envK = 1}) => {
	const {camera} = useThree();
	const ref = React.useRef<THREE.Mesh>(null);
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: VS, fragmentShader: FS, toneMapped: false, fog: false,
		uniforms: {uT: {value: 0}, uS: {value: 0}, uCam: {value: new THREE.Vector3()}, uCamW: {value: new THREE.Vector3()}, uEnv: {value: env}, uEnvK: {value: envK}}}), [env]);
	m.uniforms.uT.value = t; m.uniforms.uS.value = sombre; m.uniforms.uEnvK.value = envK;
	const maj = () => {
		const me = ref.current; if (!me) return;
		me.updateWorldMatrix(true, false);
		m.uniforms.uCamW.value.copy(camera.position);
		m.uniforms.uCam.value.copy(camera.position).applyMatrix4(me.matrixWorld.clone().invert());
	};
	React.useLayoutEffect(maj);
	return <mesh ref={ref} material={m} position={p} scale={r} onBeforeRender={maj}><sphereGeometry args={[1, 64, 40]} /></mesh>;
};

/** Flamme qui se penche vers un point (`vers`, repère du parent) quand `aspire` > 0 : elle s'étire, s'amincit, vacille plus
 *  vite et pâlit (aspirée par l'orbe). */
const FlammePenchee: React.FC<{p: V3; vers: V3; aspire: number; t: number; g: number}> = ({p, vers, aspire, t, g}) => {
	const dx = vers[0] - p[0], dz = vers[2] - p[2], L = Math.hypot(dx, dz) || 1;
	const vac = Math.sin(t * (9 + 10 * aspire) + g * 2.1) * (0.08 + 0.12 * aspire) + Math.sin(t * 17.3 + g) * 0.05;
	const ang = THREE.MathUtils.degToRad(aspire * (34 + 10 * Math.sin(t * 6.3 + g))) ;
	const az = Math.atan2(dx / L, dz / L);
	const k = 1 + vac, e = 1 + 0.5 * aspire, mince = 1 - 0.3 * aspire, pal = 1 - 0.35 * aspire;
	return (
		<group position={p} rotation={[0, az, 0]}>
			<group rotation={[ang, 0, 0]}>
				<group scale={[mince, k * e, mince]}>
					<mesh material={matLumi("#ffb347", 2.4 * pal)} position={[0, 0.2, 0]} scale={[0.11, 0.24, 0.11]}><sphereGeometry args={[1, 10, 8]} /></mesh>
					<mesh material={matLumi("#fff6d0", 3.2 * pal)} position={[0, 0.14, 0]} scale={[0.06, 0.13, 0.06]}><sphereGeometry args={[1, 8, 6]} /></mesh>
				</group>
				<sprite scale={[1.5 * pal, 1.5 * pal, 1]} position={[0, 0.22, 0]}><spriteMaterial map={halo()} color="#ffb347" transparent opacity={0.45 * pal} depthWrite={false} {...ADDITIF} toneMapped={false} /></sprite>
			</group>
		</group>
	);
};
/** Deux candélabres de fer devant l'orbe (accessoires de la salle, trois bougies chacun), leurs flammes se penchent vers
 *  l'orbe quand `aspire` > 0 ; lumière chaude qui baisse avec `aspire`. `orbe` = centre de l'orbe (repère du parent). */
export const CandelabresOrbe: React.FC<{orbe: V3; t: number; aspire?: number; r?: number}> = ({orbe, t, aspire = 0, r = 5.6}) => {
	const fer = matUni("#1e1b22", 0.5, 0.7), cire = matUni("#f3ead0", 0.55);
	const ang = [-1.2, 1.2];
	return <>{ang.map((a, i) => {
		const x = orbe[0] + Math.sin(a) * r, z = orbe[2] + Math.cos(a) * r;
		const bras = [[-0.55, 3.7], [0, 4.25], [0.55, 3.7]] as [number, number][];
		return <group key={i} position={[x, 0, z]}>
			<mesh geometry={cylindre(0.45, 0.6, 0.18, 10)} material={fer} position={[0, 0.09, 0]} castShadow />
			<mesh geometry={cylindre(0.07, 0.09, 3.6, 8)} material={fer} position={[0, 1.9, 0]} castShadow />
			<mesh geometry={cylindre(0.7, 0.7, 0.08, 12)} material={fer} position={[0, 3.45, 0]} rotation={[0, 0, 0]} />
			{bras.map(([dx, y], j) => <group key={j}>
				<mesh geometry={cylindre(0.11, 0.11, y - 3.45, 8)} material={cire} position={[dx, 3.45 + (y - 3.45) / 2, 0]} />
				<FlammePenchee p={[dx, y, 0]} vers={[orbe[0] - x, 0, orbe[2] - z]} aspire={aspire * (0.85 + 0.15 * Math.sin(i * 2.3 + j))} t={t} g={i * 3 + j} />
			</group>)}
			<pointLight position={[0, 4.4, 0]} color="#ffb060" intensity={(26 * (1 - 0.6 * aspire)) * (1 + Math.sin(t * (9 + 8 * aspire) + i) * (0.05 + 0.1 * aspire))} distance={11} decay={1.6} />
		</group>;
	})}</>;
};
