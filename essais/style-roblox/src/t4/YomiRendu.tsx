// « L'Ordre de Yomi » (a62) : style « fusion » (Sacha, 24/12/2026) = la lumière douce et les volumes du style doux + le contour noir du Roi Démon.
// `Fusion` garde les vraies matières (tissu, cuir) et leur ajoute un liseré froid ; `Finition` = ombre de contact, halo sur l'eau et l'encre, flou léger du fond.
import React, {useLayoutEffect, useRef} from "react";
import {useFrame, useThree} from "@react-three/fiber";
import {Bloom, DepthOfField, EffectComposer, N8AO} from "@react-three/postprocessing";
import * as THREE from "three";
import {Effect} from "postprocessing";
import {continueRender, delayRender} from "remotion";
const DOUX = new WeakMap<THREE.Material, THREE.Material>();
/** Matière fusion : dégradé doux, ombre qui vire au violet, liseré de contre-jour sur les bords tournés vers le haut. */
const doux = (m0: THREE.Material): THREE.Material => {
	const deja = DOUX.get(m0); if (deja) return deja;
	const s = m0 as THREE.MeshStandardMaterial, m = s.clone(), avant = m0.onBeforeCompile, cle = m0.customProgramCacheKey?.bind(m0), l = m0.userData.lueur as number | undefined;
	m.roughness = Math.max(0.55, s.roughness ?? 0.8); m.metalness = Math.min(0.35, s.metalness ?? 0);
	if (m0.userData.visage) {m.emissive = new THREE.Color("#ffffff"); m.emissiveMap = s.map; m.emissiveIntensity = 0.2;}
	if (l) {m.emissive = s.emissiveMap ? new THREE.Color("#ffffff") : s.color.clone(); m.emissiveMap = s.emissiveMap ?? null; m.emissiveIntensity = l * 1.5;}
	m.onBeforeCompile = (sh, r) => {
		avant?.call(m0, sh, r);
		sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", `{float ndv = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0); vec3 nw = inverseTransformDirection(normalize(normal), viewMatrix);
			float bord = smoothstep(0.52, 0.12, ndv) * smoothstep(-0.25, 0.7, nw.y + 0.35 * abs(nw.x)); outgoingLight += bord * vec3(0.20, 0.26, 0.42) * (0.35 + diffuseColor.rgb);
			float lu = dot(outgoingLight, vec3(0.299, 0.587, 0.114)); outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.90, 0.88, 1.16) , smoothstep(0.34, 0.03, lu) * 0.8);}
			#include <opaque_fragment>`);
	};
	m.customProgramCacheKey = () => "fusion" + (cle ? cle() : "") + String(avant).length; DOUX.set(m0, m); DOUX.set(m, m); return m;
};
export const Fusion: React.FC<{children: React.ReactNode}> = ({children}) => {
	const ref = useRef<THREE.Group>(null), f = () => ref.current?.traverse((o) => {const m = o as THREE.Mesh, x = m.material as THREE.Material; if (!m.isMesh || m.userData.coqueContour4 || Array.isArray(x) || !(x as THREE.MeshStandardMaterial).isMeshStandardMaterial) return; m.material = doux(x);});
	useLayoutEffect(f); useFrame(f); return <group ref={ref}>{children}</group>;
};
/** Un seul pixel invalide (NaN, infini) suffit au halo pour noircir toute l'image : on le remplace avant tout effet (testé sur les bits, `isnan` est retiré à l'optimisation). */
class Garde extends Effect {constructor() {super("Garde", `bool ko(float x){return (floatBitsToUint(x) & 0x7f800000u) == 0x7f800000u;} void mainImage(const in vec4 i, const in vec2 uv, out vec4 o){o = ko(i.r) || ko(i.g) || ko(i.b) || ko(i.a) ? vec4(0.05, 0.03, 0.1, 1.0) : vec4(clamp(i.rgb, 0.0, 60.0), i.a);}`);}}
/** Effets d'image. `net` = distance de la caméra au sujet (m), `flou` = force du flou de fond (0 = net partout ; l'effet reste monté). */
export const Finition: React.FC<{net?: number; flou?: number; ao?: number; halo?: number}> = ({net = 6, flou = 0, ao = 2.2, halo = 0.55}) => {
	const {advance} = useThree(), garde = React.useMemo(() => new Garde(), []), dof = useRef<any>(null), but = React.useMemo(() => new THREE.Vector3(), []), [h] = React.useState(() => delayRender("premier rendu composé"));
	React.useEffect(() => {let n = 0; const f = () => {advance(performance.now()); if (++n < 3) requestAnimationFrame(f); else continueRender(h);}; requestAnimationFrame(f);}, [advance, h]);
	useFrame(({camera}) => {but.set(0, 0, -net).applyMatrix4(camera.matrixWorld); if (dof.current) {dof.current.target = but; dof.current.bokehScale = flou;}});
	return <EffectComposer multisampling={4} frameBufferType={THREE.HalfFloatType}><primitive object={garde} /><N8AO aoRadius={0.9} intensity={ao} distanceFalloff={0.8} quality="medium" color="#241a4a" /><DepthOfField ref={dof} target={but} worldFocusRange={5} bokehScale={0} /><Bloom intensity={halo} luminanceThreshold={0.92} luminanceSmoothing={0.25} mipmapBlur radius={0.62} /></EffectComposer>;
};
