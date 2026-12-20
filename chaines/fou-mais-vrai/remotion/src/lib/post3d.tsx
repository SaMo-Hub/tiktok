import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { getInputProps } from 'remotion';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FAR, NEAR } from './rig3d';
import {
  BloomEffect, BrightnessContrastEffect, DepthOfFieldEffect, Effect, EffectAttribute, EffectComposer, EffectPass, HueSaturationEffect,
  KernelSize, NoiseEffect, RenderPass, ToneMappingEffect, ToneMappingMode, VignetteEffect, BlendFunction,
} from 'postprocessing';
import { InkPass, NOINK, noInkFallback } from './ink';
import { LensBlur } from './lensblur';
import { GradeEffect, GradeName, GRADES_V2 } from './grade';
import { TONE, toonFrame } from '../three/lumiere';

// Trait encré du rendu « 3D cartoon » (STYLE.md §1) : contour sombre là où la profondeur
// change brutalement (silhouettes des objets), mesuré en relatif pour rester fin au loin.
const INK = `
uniform vec3 ink;
uniform float thickness;
uniform float strength;
void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  vec2 o = texelSize * thickness;
  float z = -getViewZ(depth);
  float zl = -getViewZ(readDepth(uv - vec2(o.x, 0.0)));
  float zr = -getViewZ(readDepth(uv + vec2(o.x, 0.0)));
  float zu = -getViewZ(readDepth(uv + vec2(0.0, o.y)));
  float zd = -getViewZ(readDepth(uv - vec2(0.0, o.y)));
  float d = max(max(abs(zl - z), abs(zr - z)), max(abs(zu - z), abs(zd - z))) / max(z, 0.001);
  float edge = smoothstep(0.03, 0.09, d) * strength;
  outputColor = vec4(mix(inputColor.rgb, ink, edge), inputColor.a);
}
`;

export class InkEffect extends Effect {
  constructor({ color = '#1a0d08', thickness = 1.5, strength = 0.85 } = {}) {
    super('InkEffect', INK, {
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map<string, THREE.Uniform>([
        ['ink', new THREE.Uniform(new THREE.Color(color))],
        ['thickness', new THREE.Uniform(thickness)],
        ['strength', new THREE.Uniform(strength)],
      ]),
    });
  }
}

// Post-traitement des scènes 3D (halo, profondeur de champ, étalonnage, vignette, grain).
// Le composant <EffectComposer> de @react-three/postprocessing rend noir dans ThreeCanvas
// (composer dimensionné avant le canvas) : on le monte ici à la main, en taille fixe.

export type PostSettings = {
  bloom?: number; // intensité du halo sur les sources lumineuses
  bloomThreshold?: number;
  focus?: number; // distance de mise au point (mètres, depuis la caméra) ; absent = pas de flou
  focusRange?: number;
  bokeh?: number;
  vignette?: number;
  saturation?: number; // -1 → 1
  contrast?: number; // -1 → 1
  grain?: number;
  ink?: number; // épaisseur du trait encré en pixels (0 = sans trait) ; en v2 : facteur des largeurs (1 = 5,1 → 3,3 px)
  // ---- rendu v2 (03/11/2026, réglages mesurés sur RicksClips par le dépôt claude-animated-shorts) ----
  // trait encré par normales + profondeur (#030303, ~5 px de près → 3 px au loin à 1080, avant le flou), flou d'objectif
  // à lentille mince, halo des seuls émissifs (seuil 1, intensité `halo`), tone mapping NEUTRAL, étalonnage par
  // préréglage, ombrage bicolore du décor (ombres bleu-violet). En v2, bloom / bloomThreshold / saturation / contrast /
  // vignette / grain / bokeh / focusRange sont ignorés.
  look?: 'v2';
  grade?: GradeName; // préréglage d'étalonnage et d'ombrage ; défaut : celui de <Lumiere>, sinon deviné (fond sombre → nuit, orangé → doré, sinon jour)
  cInf?: number; // v2 : rayon du flou (px à 1080) à l'infini, 0 = net ; défaut 10 si `focus` est donné, 0 sinon
  halo?: number; // v2 : intensité du halo des émissifs (défaut 0,5)
  shade?: boolean; // v2 : ombrage bicolore du décor (défaut true)
};

// Surcharge pour un sous-arbre (bancs d'essai) : <PostOverride.Provider value={{ look: 'v2' }}>.
export const PostOverride = createContext<Partial<PostSettings> | null>(null);
// Surcharge globale pour les essais : `--props='{"look":"v2"}'` (et `"grade":"nuit"`…) passe tous les plans en v2.
const inputOverride = (): Partial<PostSettings> => {
  const ip = getInputProps() as { look?: string; grade?: GradeName };
  return ip.look === 'v2' ? { look: 'v2', ...(ip.grade ? { grade: ip.grade } : {}) } : {};
};

// Préréglage deviné d'après la lumière principale du décor (anciens épisodes passés en v2 sans réglage) :
// lumière directionnelle la plus forte faible → nuit ; chaude et basse → doré ; aucune → intérieur ; sinon jour.
const guessGrade = (scene: THREE.Scene): GradeName => {
  let key: THREE.DirectionalLight | null = null;
  scene.traverse((o) => {
    const l = o as THREE.DirectionalLight;
    if (l.isDirectionalLight && l.visible && (!key || l.intensity > key.intensity)) key = l;
  });
  const k = key as THREE.DirectionalLight | null;
  if (!k) return 'interieur';
  if (k.intensity < 0.9) return 'nuit';
  const d = k.position.clone().sub(k.target.position).normalize();
  if (k.color.r > k.color.b * 1.6 && d.y < 0.42) return 'dore';
  return 'jour';
};

// Halo des seules sources émissives (depth.md 6.4) : seuil 1, chaîne de mip toujours calée sur 1920 de haut.
const makeBloom = (intensity: number) => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwdV = new THREE.Vector3();

const PostV2: React.FC<{ width: number; height: number; s: PostSettings }> = ({ width, height, s }) => {
  const { gl, scene, camera } = useThree();
  const sRef = useRef(s);
  sRef.current = s;
  const fx = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.near = NEAR;
    cam.far = FAR;
    cam.updateProjectionMatrix();
    cam.layers.enable(NOINK);
    const c = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
    c.addPass(new RenderPass(scene, camera));
    const k = s.ink ?? 1;
    // le trait passe avant le flou : il se floute avec le décor qu'il entoure
    const ink = k > 0 ? new InkPass(scene, cam, { widthNear: 5.1 * k, widthFar: 3.3 * k }) : null;
    if (ink) c.addPass(ink);
    const lens = new LensBlur({ maxCoC: 24, nearScale: 1.2 });
    c.addPass(new EffectPass(camera, lens.pre));
    c.addPass(new EffectPass(camera, lens.main));
    const grade = new GradeEffect(GRADES_V2.jour, 1);
    c.addPass(new EffectPass(camera, makeBloom(s.halo ?? 0.5), new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade));
    c.setSize(width, height);
    return { c, lens, grade, ink, guess: null as GradeName | null };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera, width, height]);
  useEffect(() => () => fx.c.dispose(), [fx]);
  useFrame((_, delta) => {
    const st = sRef.current;
    if (!fx.guess) fx.guess = guessGrade(scene);
    const name: GradeName = st.grade ?? (scene.userData.lumiere as GradeName | undefined) ?? fx.guess;
    const tag = fx.grade as unknown as { _g?: string };
    if (tag._g !== name) { fx.grade.set(GRADES_V2[name]); tag._g = name; }
    if (st.shade !== false) toonFrame(scene, name);
    else TONE.uToonOn.value = 0;
    // personnages, ciel, fumées : jamais encrés
    noInkFallback(scene);
    // mise au point : distance le long de l'axe de visée (focus est une distance à la caméra)
    const cam = camera as THREE.PerspectiveCamera;
    cam.getWorldDirection(fwdV);
    fx.lens.focus = Math.max(0.3, st.focus ?? 10);
    fx.lens.cInf = st.cInf ?? (st.focus !== undefined ? 10 : 0);
    fx.c.render(delta);
  }, 1);
  return null;
};

export const Post: React.FC<{ width: number; height: number; s: PostSettings }> = ({ width, height, s }) => {
  const o = useContext(PostOverride);
  const merged = o || inputOverride().look ? { ...s, ...inputOverride(), ...(o ?? {}) } : s;
  return merged.look === 'v2' ? <PostV2 width={width} height={height} s={merged} /> : <PostV1 width={width} height={height} s={s} />;
};

const PostV1: React.FC<{ width: number; height: number; s: PostSettings }> = ({ width, height, s }) => {
  const { gl, scene, camera } = useThree();
  const dofRef = useRef<DepthOfFieldEffect | null>(null);
  const sRef = useRef(s);
  sRef.current = s;
  const composer = useMemo(() => {
    // les effets lisent near/far à leur création : on les règle comme CamRig avant tout
    const cam = camera as THREE.PerspectiveCamera;
    cam.near = NEAR;
    cam.far = FAR;
    cam.updateProjectionMatrix();
    const c = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
    c.addPass(new RenderPass(scene, camera));
    // le trait passe avant le flou : il se floute avec le décor qu'il entoure
    if ((s.ink ?? 0) > 0) c.addPass(new EffectPass(camera, new InkEffect({ thickness: s.ink })));
    const effects = [];
    if (s.focus !== undefined) {
      dofRef.current = new DepthOfFieldEffect(camera, { focusDistance: s.focus, focusRange: s.focusRange ?? 1.2, bokehScale: s.bokeh ?? 4, resolutionScale: 0.75 });
      effects.push(dofRef.current);
    }
    effects.push(new BloomEffect({ intensity: s.bloom ?? 1, luminanceThreshold: s.bloomThreshold ?? 0.7, luminanceSmoothing: 0.25, mipmapBlur: true, kernelSize: KernelSize.LARGE }));
    // compression des tons d'abord : saturation et contraste attendent des valeurs entre 0 et 1
    effects.push(new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }));
    effects.push(new HueSaturationEffect({ saturation: s.saturation ?? 0.1 }));
    effects.push(new BrightnessContrastEffect({ contrast: s.contrast ?? 0.08 }));
    effects.push(new VignetteEffect({ offset: 0.28, darkness: s.vignette ?? 0.7 }));
    const noise = new NoiseEffect({ premultiply: true });
    noise.blendMode.opacity.value = s.grain ?? 0.04;
    effects.push(noise);
    c.addPass(new EffectPass(camera, ...effects));
    c.setSize(width, height);
    return c;
    // les réglages sont figés pour la durée du plan
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera, width, height]);
  useEffect(() => () => composer.dispose(), [composer]);
  useFrame((_, delta) => {
    // la caméra est réglée par CamRig après la création de l'effet : on recopie near/far
    if (dofRef.current) {
      dofRef.current.cocMaterial.adoptCameraSettings(camera);
      if (sRef.current.focus !== undefined) dofRef.current.cocMaterial.focusDistance = sRef.current.focus;
      if (sRef.current.focusRange !== undefined) dofRef.current.cocMaterial.focusRange = sRef.current.focusRange;
    }
    // matériaux patchés par l'ombrage bicolore (rendu v2) : neutres ici, sauf si la scène a son <Toon2Shade />
    if (!scene.userData.toon2) TONE.uToonOn.value = 0;
    composer.render(delta);
  }, 1);
  return null;
};
