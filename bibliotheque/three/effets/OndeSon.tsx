// Onde de son visible (kit cubique t4, 20/12/2026, « La lame rouge » : le forgeron aveugle qui fait « chanter » une lame).
// Anneaux fins additifs, toujours face caméra, qui s'élargissent et s'effacent ; utilisable pour toute cloche, lame, cri, gong.
// Aucune dépendance à un fichier de chaîne : three + react seulement.
import React, {useMemo} from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const VS = /* glsl */ `
uniform float uS;
varying vec2 vQ;
void main() {
	vec3 c = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
	float sc = length(modelMatrix[0].xyz);
	vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), U = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
	vQ = position.xy * 2.0;
	gl_Position = projectionMatrix * viewMatrix * vec4(c + (R * position.x + U * position.y) * uS * sc, 1.0);
}`;
const FS = /* glsl */ `
uniform vec3 uC; uniform float uO; uniform float uW; uniform float uFente;
varying vec2 vQ;
void main() {
	float r = length(vQ);
	float e = (r - 0.9) / uW;
	float a = exp(-e * e) * (1.0 - smoothstep(0.97, 1.0, r));
	// anneau en arcs (onde « dessinée ») : quelques coupures régulières
	float ang = atan(vQ.y, vQ.x);
	a *= mix(1.0, smoothstep(0.15, 0.4, abs(sin(ang * 3.0))), uFente);
	gl_FragColor = vec4(uC * uO, a * uO);
}`;
const PLAN = new THREE.PlaneGeometry(1, 1);
// mélange additif qui ne touche pas l'alpha (sinon le flou de profondeur floute toute l'image)
const ADD = {blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor} as const;

/** @brique effets — onde de son visible : `n` anneaux fins additifs face caméra qui partent de `p`, s'élargissent jusqu'à `r` et s'effacent (un tous les `pas` s) ; `age` en s depuis le son (< 0 : rien), `c` couleur (claire), `force`, `fente` 0…1 = anneaux coupés en arcs (style dessiné), `duree` d'un anneau */
export const OndeSon: React.FC<{p?: V3; age: number; c?: string; n?: number; r?: number; pas?: number; duree?: number; force?: number; fente?: number}> = ({p = [0, 0, 0], age, c = "#fff2d8", n = 3, r = 1.6, pas = 0.16, duree = 0.7, force = 1, fente = 0.6}) => {
	const mats = useMemo(() => Array.from({length: 6}, () => new THREE.ShaderMaterial({vertexShader: VS, fragmentShader: FS, toneMapped: false, fog: false, transparent: true, depthWrite: false, ...ADD,
		uniforms: {uS: {value: 1}, uC: {value: new THREE.Color()}, uO: {value: 1}, uW: {value: 0.05}, uFente: {value: 0.6}}})), []);
	if (age < 0) return null;
	return (
		<group position={p}>
			{mats.slice(0, Math.min(6, n)).map((m, i) => {
				const u = (age - i * pas) / duree;
				if (u <= 0 || u >= 1) return null;
				const e = 1 - Math.pow(1 - u, 2.2);
				m.uniforms.uS.value = 2 * r * (0.12 + 0.88 * e); m.uniforms.uO.value = force * Math.pow(1 - u, 1.4) * 1.6;
				m.uniforms.uW.value = 0.07 - 0.04 * u; m.uniforms.uFente.value = fente; (m.uniforms.uC.value as THREE.Color).set(c);
				return <mesh key={i} geometry={PLAN} material={m} renderOrder={11} frustumCulled={false} />;
			})}
		</group>
	);
};
