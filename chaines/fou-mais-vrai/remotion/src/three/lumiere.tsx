import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { NOINK } from '../lib/ink';
import type { GradeName } from '../lib/grade';

// Lumière du rendu v2 (03/11/2026), portée du dépôt claude-animated-shorts (licence MIT, Copyright (c) 2026 Mr omi :
// references/claude-animated-shorts/LICENSE), fichiers templates/bridge/lights.ts, shade.ts et cardshade.ts,
// valeurs de reports/lighting.md et depth.md (6.4, 6.5).
//
//  - <Lumiere preset="jour" | "dore" | "nuit" | "interieur" /> : soleil (seule source d'ombres) placé par rapport à la
//    caméra du plan et figé pour le plan, hémisphère, brouillard couleur d'horizon, ciel en dégradé sur le calque NOINK.
//    Par défaut, éteint les lumières directionnelles, hémisphères et ambiantes du décor (`garde` pour les conserver) ;
//    les lampes (pointLight, spotLight) restent.
//  - Ombrage bicolore (shade.ts) : albédo × mélange(couleur d'ombre, couleur éclairée, visibilité du soleil). Les
//    ombres deviennent bleu-violet au lieu de noires ou brunes. Il s'applique sans réécrire les décors : les
//    meshStandardMaterial / Lambert / Phong de la scène sont patchés par onBeforeCompile (`toonFrame`). Le soleil est
//    la 1re lumière directionnelle (celle qui porte l'ombre) ; les lampes s'ajoutent par-dessus.
//    En look v2, `Post` l'applique tout seul ; <Toon2Shade /> sert hors v2.
//  - Panneaux des personnages `rig: 'toon2'` : `cardShade` (pas d'émissif, teinte de la lumière, plancher clair,
//    dégradé latéral vers le soleil) et tache de contact bleu-violet (`blobMaterial`).

type C3 = [number, number, number];
export type Preset = {
  az: number; el: number; sunCol: string; sunI: number; // soleil : azimut par rapport à l'axe de la caméra (0 = contre-jour, +90 = à droite de l'image), élévation
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number; sat: number; bounce: C3; // bicolore (linéaire)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // panneaux toon2
  blob: C3; // multiplicateur de la tache de contact
  sky: { top: string; hor: string; curve: C3 } | null; // couleurs à l'écran (avant étalonnage)
  fog: { color: string; near: number; far: number } | null;
  hemi: { sky: string; ground: string; i: number }; // pour les matériaux non patchés
  bias: number; normalBias: number;
};

export const PRESETS: Record<GradeName, Preset> = {
  // lights.ts « day » (après 4 tours de vérification) ; ciel et brouillard de depth.md 6.5. Soleil à 120° (devant, à
  // droite) et non 75° : à 75° il passe derrière les façades filmées de face, qui restent dans l'ombre. Ombre un peu
  // plus claire et moins bleue que le dépôt (les rouges viraient au magenta).
  jour: {
    az: 120, el: 48, sunCol: '#fff3e0', sunI: 2.8,
    lit: [1.58, 1.5, 1.33], shade: [0.34, 0.33, 0.4], lift: [0.03, 0.035, 0.08], lambert: 0.35, sideK: 0.84, term: 0.2, sat: 1.15, bounce: [0, 0, 0],
    charTint: [1.0, 0.94, 0.92], charShade: 0.86, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.92, 0.9, 0.96],
    blob: [0.6, 0.58, 0.7],
    sky: { top: '#3e7fd2', hor: '#b8d0ec', curve: [0.0, 0.5, 0.6] }, fog: { color: '#b8d0ec', near: 25, far: 300 },
    hemi: { sky: '#dcecff', ground: '#b49a78', i: 0.55 }, bias: -0.00025, normalBias: 0.015,
  },
  // lights.ts « golden » : soleil bas en contre-jour, ombres violet-bleu
  dore: {
    az: 6, el: 7, sunCol: '#ffab5e', sunI: 5.5,
    lit: [1.5, 0.68, 0.24], shade: [0.3, 0.24, 0.36], lift: [0.02, 0.03, 0.1], lambert: 0.35, sideK: 0.82, term: 0.07, sat: 1.15, bounce: [0.04, 0.02, 0.0],
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.8, 0.95],
    blob: [0.75, 0.74, 0.9],
    sky: { top: '#6a4f8c', hor: '#ffd08a', curve: [0.05, 0.6, 1.0] }, fog: { color: '#efb489', near: 50, far: 380 },
    hemi: { sky: '#d8b0b8', ground: '#8a6a60', i: 0.5 }, bias: -0.0006, normalBias: 0.03,
  },
  // nuit (extrapolée de lighting.md : têtes sous la lune #b1ace7, brouillard de nuit violet #877aea) : lune froide,
  // ombres bleu nuit relevées, les lampes du décor font les flaques chaudes
  nuit: {
    az: 60, el: 38, sunCol: '#9ab0ff', sunI: 0.9,
    lit: [0.36, 0.43, 0.86], shade: [0.1, 0.11, 0.26], lift: [0.008, 0.012, 0.04], lambert: 0.35, sideK: 0.86, term: 0.2, sat: 1.1, bounce: [0, 0, 0],
    charTint: [0.8, 0.82, 1.0], charShade: 0.88, charGrad: 0.08, bodyGrad: 0.2, sideTint: [0.86, 0.84, 0.98],
    blob: [0.6, 0.6, 0.8],
    sky: { top: '#141a3c', hor: '#3e4684', curve: [0.0, 0.45, 0.8] }, fog: { color: '#323a72', near: 18, far: 220 },
    hemi: { sky: '#5a6aa8', ground: '#1a1428', i: 0.35 }, bias: -0.0004, normalBias: 0.02,
  },
  // intérieur (lampe chaude, lighting.md : têtes #fcdfbd sous une lampe) : le soleil n'entre pas (plafond, murs), presque
  // tout est à l'« ombre » : couleur d'ombre neutre et haute (~1/2 de l'éclairé), les taches de soleil restent plus chaudes
  interieur: {
    az: 55, el: 42, sunCol: '#ffe6c4', sunI: 2.2,
    lit: [1.4, 1.3, 1.12], shade: [0.66, 0.6, 0.64], lift: [0.008, 0.008, 0.025], lambert: 0.45, sideK: 0.88, term: 0.25, sat: 1.15, bounce: [0.02, 0.01, 0],
    charTint: [1.0, 0.93, 0.85], charShade: 0.88, charGrad: 0.07, bodyGrad: 0.2, sideTint: [0.9, 0.88, 0.96],
    blob: [0.62, 0.58, 0.7],
    sky: null, fog: null,
    hemi: { sky: '#fff0dc', ground: '#6a5a6a', i: 0.5 }, bias: -0.0003, normalBias: 0.015,
  },
};

// ---------------- ombrage bicolore du décor (shade.ts) ----------------
// Uniformes partagés par tous les matériaux patchés ; chaque scène les règle à chaque image avant son rendu
// (plusieurs canevas peuvent coexister pendant un fondu). uOn = 0 : le matériau patché se comporte comme avant.
export const TONE = {
  uLitCol: { value: new THREE.Vector3(1.58, 1.5, 1.33) }, uShadeCol: { value: new THREE.Vector3(0.3, 0.29, 0.36) },
  uShadeLift: { value: new THREE.Vector3(0.05, 0.06, 0.11) }, uLambert: { value: 0.35 }, uSideK: { value: 0.84 }, uTerm: { value: 0.2 },
  uBounce: { value: new THREE.Vector3() }, uSat: { value: 1.08 }, uToonOn: { value: 0 },
};
export const CHAR = {
  uCharTint: { value: new THREE.Vector3(1, 0.94, 0.92) }, uCharShade: { value: 0.86 }, uGrad: { value: 0.07 },
  uBodyGrad: { value: 0.2 }, uSideTint: { value: new THREE.Vector3(0.92, 0.9, 0.96) },
};
export const BLOB = { uRatio: { value: new THREE.Color(0.6, 0.58, 0.7) } };

const BEGIN = THREE.ShaderChunk.lights_fragment_begin;
// visibilité du soleil (lumière directionnelle 0) capturée dans la boucle des lumières de three ; part des lumières
// directionnelles mise de côté pour être remplacée par le bicolore (les lampes restent)
const DIR_IF = '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )';
const RECT_IF = '#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )';
const SHADOW_A = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]';
const SHADOW_B = 'vDirectionalShadowCoord[ i ] ) : 1.0;';
export const LFB = BEGIN
  .replace(DIR_IF, 'vec3 t2Pre = reflectedLight.directDiffuse;\n' + DIR_IF)
  .replace(RECT_IF, 'vec3 t2Dir = reflectedLight.directDiffuse - t2Pre;\n' + RECT_IF)
  .replace(SHADOW_A, 't2Sh = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]')
  .replace(SHADOW_B, SHADOW_B + '\n\t\tdirectLight.color *= t2Sh;\n\t\tif ( UNROLLED_LOOP_INDEX == 0 ) sunVis = t2Sh;');
// si three change ce chunk, on ne patche rien (plutôt que de casser le rendu des épisodes)
const LFB_OK = LFB.includes('sunVis = t2Sh') && LFB.includes('t2Dir') && LFB.includes('t2Pre');
if (!LFB_OK) console.warn('lumiere.tsx : lights_fragment_begin de three a changé, ombrage bicolore désactivé');

const TWO_TONE = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
if ( uToonOn > 0.5 ) {
  vec3 sunV = directionalLights[ 0 ].direction;
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float ndl = max( dot( geometryNormal, sunV ), 0.0 );
  float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl );
  float skyK = mix( uSideK, 1.0, 0.5 + 0.5 * dot( geometryNormal, upV ) );
  vec3 lit = uLitCol * mix( 1.0, ndl, uLambert );
  float facing = max( dot( geometryNormal, geometryViewDir ), 0.0 );
  vec3 alb0 = material.diffuseColor;
  vec3 alb = max( mix( vec3( dot( alb0, vec3( 0.2126, 0.7152, 0.0722 ) ) ), alb0, uSat ), 0.0 );
  vec3 tt = alb * ( mix( uShadeCol, lit, sunTerm ) * skyK + uBounce * facing * clamp( 1.0 - dot( geometryNormal, upV ), 0.0, 1.0 ) * ( 1.0 - sunTerm ) )
    + uShadeLift * ( 1.0 - sunTerm );
  reflectedLight.directDiffuse = reflectedLight.directDiffuse - t2Dir + tt;   // lampes gardées, soleil et appoints remplacés
  reflectedLight.indirectDiffuse = vec3( 0.0 );                              // hémisphère / ambiance / reflets diffus remplacés
  reflectedLight.indirectSpecular *= 0.5;
}
#endif
`;
const DECL = '#include <common>\nuniform vec3 uLitCol; uniform vec3 uShadeCol; uniform vec3 uShadeLift; uniform float uLambert; uniform float uSideK; uniform float uTerm; uniform vec3 uBounce; uniform float uSat; uniform float uToonOn;\nfloat t2Sh = 1.0;';

type Patchable = THREE.MeshStandardMaterial | THREE.MeshLambertMaterial | THREE.MeshPhongMaterial;
const defaultOBC = THREE.Material.prototype.onBeforeCompile;
const patchable = (m: THREE.Material): m is Patchable =>
  ((m as THREE.MeshStandardMaterial).isMeshStandardMaterial || (m as THREE.MeshLambertMaterial).isMeshLambertMaterial || (m as THREE.MeshPhongMaterial).isMeshPhongMaterial) === true;

/** Patche un matériau (une seule fois). Sans effet tant que TONE.uToonOn vaut 0. */
export function twoTone(m: THREE.Material) {
  if (!LFB_OK || m.userData.t2 || m.userData.noToon || !patchable(m)) return;
  if (m.onBeforeCompile !== defaultOBC) return; // matériau déjà personnalisé : on n'y touche pas
  m.userData.t2 = true;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TONE);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', DECL)
      .replace('#include <lights_fragment_begin>', 'float sunVis = 1.0;\n' + LFB)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + TWO_TONE);
  };
  const prev = m.customProgramCacheKey.bind(m);
  m.customProgramCacheKey = () => prev() + '|t2v1';
  m.needsUpdate = true;
}

const onNoInk = (o: THREE.Object3D) => o.layers.mask === 1 << NOINK;

/** Règle les uniformes d'un préréglage (décor, panneaux, taches de contact). */
export function applyPreset(p: Preset) {
  TONE.uLitCol.value.set(...p.lit); TONE.uShadeCol.value.set(...p.shade); TONE.uShadeLift.value.set(...p.lift);
  TONE.uLambert.value = p.lambert; TONE.uSideK.value = p.sideK; TONE.uTerm.value = p.term; TONE.uSat.value = p.sat;
  TONE.uBounce.value.set(...p.bounce);
  CHAR.uCharTint.value.set(...p.charTint); CHAR.uCharShade.value = p.charShade; CHAR.uGrad.value = p.charGrad;
  CHAR.uBodyGrad.value = p.bodyGrad; CHAR.uSideTint.value.set(...p.sideTint);
  BLOB.uRatio.value.setRGB(...p.blob);
}

/** Une image : patche les matériaux du décor pas encore vus, règle les uniformes et active le bicolore. */
export function toonFrame(scene: THREE.Scene, preset: GradeName) {
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    if (!m || onNoInk(o) || !(o as THREE.Mesh).isMesh) return;
    if (Array.isArray(m)) m.forEach(twoTone); else twoTone(m);
  });
  applyPreset(PRESETS[preset]);
  TONE.uToonOn.value = 1;
}

/** Ombrage bicolore hors look v2 (en v2, Post le fait lui-même). */
export const Toon2Shade: React.FC<{ preset?: GradeName }> = ({ preset }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.userData.toon2 = true;
    return () => { delete scene.userData.toon2; };
  }, [scene]);
  useFrame(() => toonFrame(scene, preset ?? (scene.userData.lumiere as GradeName | undefined) ?? 'jour'), -1);
  return null;
};

// ---------------- inversion du tone mapping NEUTRAL (shade.ts) ----------------
// Le ciel et le brouillard sont écrits de sorte qu'après le tone mapping NEUTRAL ils tombent sur la couleur visée.
const neutral = (c: number[]) => {
  const x = Math.min(c[0], c[1], c[2]), off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  const v = c.map((k) => k - off), peak = Math.max(v[0], v[1], v[2]), S = 0.76;
  if (peak < S) return v;
  const d = 1 - S, np = 1 - (d * d) / (peak + d - S), g = 1 - 1 / (0.15 * (peak - np) + 1);
  return v.map((k) => (k * np) / peak * (1 - g) + np * g);
};
export const untone = (target: THREE.ColorRepresentation, out = new THREE.Color()) => {
  const t = new THREE.Color(target);
  const tt = [t.r, t.g, t.b].map((k) => Math.min(k, 0.985));
  let c = tt.slice();
  for (let i = 0; i < 60; i++) { const y = neutral(c); c = c.map((k, j) => Math.max(0, k + (tt[j] - y[j]))); }
  return out.setRGB(c[0], c[1], c[2]);
};

// ---------------- ciel en dégradé (depth.md 6.5) ----------------
const SKY_VERT = 'varying vec3 vP; void main(){ vP = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }';
const SKY_FRAG = `uniform vec3 top; uniform vec3 hor; uniform vec3 curve; varying vec3 vP;
void main(){ float h = clamp(vP.y, 0.0, 1.0);
  float k = pow(clamp((h - curve.x) / (curve.y - curve.x), 0.0, 1.0), curve.z);
  gl_FragColor = vec4(mix(hor, top, k), 1.0); }`;

export type LumiereProps = {
  preset: GradeName;
  az?: number; el?: number; // remplace l'azimut / l'élévation du préréglage (degrés, par rapport à la caméra du plan)
  dir?: [number, number, number]; // direction absolue vers le soleil (monde), à la place d'az/el
  centre?: [number, number, number]; // centre de la zone d'ombres (défaut : point visé au sol)
  rayon?: number; // demi-largeur de la zone d'ombres (m)
  intensite?: number; // multiplie l'intensité du soleil (matériaux non patchés)
  ciel?: boolean; // dégradé de ciel (défaut : selon le préréglage)
  brouillard?: boolean; // brouillard couleur d'horizon (défaut : selon le préréglage)
  garde?: boolean; // garde les lumières directionnelles / hémisphères / ambiantes du décor
};

const fwd = new THREE.Vector3();

export const Lumiere: React.FC<LumiereProps> = (p) => {
  const { scene, camera } = useThree();
  const P = PRESETS[p.preset];
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight(P.sunCol, P.sunI * (p.intensite ?? 1));
    l.castShadow = true;
    l.shadow.mapSize.set(4096, 4096);
    l.userData.lumiere = true;
    return l;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const hemi = useMemo(() => { const h = new THREE.HemisphereLight(); h.userData.lumiere = true; return h; }, []);
  const sky = useMemo(() => {
    const m = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false,
      uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, curve: { value: new THREE.Vector3() } },
    });
    const s = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), m);
    s.layers.set(NOINK);
    s.renderOrder = -1000;
    s.frustumCulled = false;
    return s;
  }, []);
  const fog = useMemo(() => new THREE.Fog('#ffffff', 25, 300), []);
  const frozen = useRef<{ dir: THREE.Vector3; centre: THREE.Vector3; R: number } | null>(null);
  useLayoutEffect(() => {
    scene.userData.lumiere = p.preset;
    camera.layers.enable(NOINK); // le ciel est sur le calque NOINK
    return () => { delete scene.userData.lumiere; if (scene.fog === fog) scene.fog = null; };
  }, [scene, camera, fog, p.preset]);
  useLayoutEffect(() => () => { sun.dispose(); hemi.dispose(); sky.geometry.dispose(); (sky.material as THREE.Material).dispose(); }, [sun, hemi, sky]);

  // soleil figé pour le plan : calculé une fois avec la caméra de la 1re image
  if (!frozen.current) {
    const cam = camera as THREE.PerspectiveCamera;
    cam.getWorldDirection(fwd);
    let fx = fwd.x, fz = fwd.z;
    const fn = Math.hypot(fx, fz) || 1; fx /= fn; fz /= fn;
    const az = THREE.MathUtils.degToRad(p.az ?? P.az), el = THREE.MathUtils.degToRad(p.el ?? P.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    const dir = p.dir ? new THREE.Vector3(...p.dir).normalize() : new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el));
    let centre: THREE.Vector3;
    if (p.centre) centre = new THREE.Vector3(...p.centre);
    else {
      const t = fwd.y < -0.05 ? Math.min(cam.position.y / -fwd.y, 30) : 10;
      centre = cam.position.clone().addScaledVector(fwd, t).setY(0);
    }
    const d = centre.distanceTo(cam.position);
    frozen.current = { dir, centre, R: p.rayon ?? THREE.MathUtils.clamp(d * 1.15 + 7, 10, 60) };
  }

  useFrame(() => {
    const F = frozen.current!;
    // le soleil
    sun.color.set(P.sunCol); sun.intensity = P.sunI * (p.intensite ?? 1);
    sun.position.copy(F.centre).addScaledVector(F.dir, 200);
    sun.target.position.copy(F.centre);
    sun.target.updateMatrixWorld();
    const sc = sun.shadow.camera as THREE.OrthographicCamera;
    const R = p.preset === 'dore' ? Math.max(F.R, 16) : F.R;
    if (sc.right !== R) { sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 1; sc.far = 400; sc.updateProjectionMatrix(); }
    sun.shadow.bias = P.bias; sun.shadow.normalBias = P.normalBias * (R / 12);
    hemi.color.set(P.hemi.sky); hemi.groundColor.set(P.hemi.ground); hemi.intensity = P.hemi.i;
    // ciel, brouillard, fond
    const wantSky = (p.ciel ?? !!P.sky) && !!P.sky;
    sky.visible = wantSky;
    if (P.sky) {
      const u = (sky.material as THREE.ShaderMaterial).uniforms;
      untone(P.sky.top, u.top.value); untone(P.sky.hor, u.hor.value); u.curve.value.set(...P.sky.curve);
    }
    sky.position.copy(camera.position);
    if ((p.brouillard ?? !!P.fog) && P.fog) {
      untone(P.fog.color, fog.color); fog.near = P.fog.near; fog.far = P.fog.far;
      if (scene.fog !== fog) scene.fog = fog;
    }
    const bg = P.sky ? untone(P.sky.hor) : P.fog ? untone(P.fog.color) : null;
    if (bg) scene.background = bg;
    // une seule lumière qui porte l'ombre : on éteint celles du décor (sauf lampes)
    if (!p.garde) {
      scene.traverse((o) => {
        const l = o as THREE.Light;
        if (!l.isLight || l.userData.lumiere) return;
        if ((l as THREE.DirectionalLight).isDirectionalLight || (l as THREE.HemisphereLight).isHemisphereLight || (l as THREE.AmbientLight).isAmbientLight) l.visible = false;
      });
    }
    applyPreset(P);
  }, -2);

  return (
    <>
      <primitive object={sun} />
      <primitive object={sun.target} />
      <primitive object={hemi} />
      <primitive object={sky} />
    </>
  );
};

// ---------------- panneaux des personnages toon2 (cardshade.ts) ----------------
// Zones de la carte en UV (v = 1 en haut) pour notre panneau (VB de BeanBoard : y de -600 à 80, x de -320 à 320) et la
// tête de Toon v2 (centre y -330, demi-hauteur 54,5, demi-largeur 58) : menton v ≈ 0,523, centre 0,603, demi-hauteur 0,08 ;
// demi-largeur de tête 0,09 en u, du torse ≈ 0,07.
const CARD = /* glsl */ `
vec3 tintK = mix( vec3( 1.0 ), uCharTint, uTintK );
tintK /= pow( max( dot( tintK, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.2 ), uNorm );
vec3 outgoingLight = diffuseColor.rgb * tintK;
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float side = sign( sunV.x ) * smoothstep( 0.0, 0.35, abs( sunV.x ) );
  float head = smoothstep( 0.51, 0.535, vMapUv.y );
  float hw = mix( 0.07, 0.09, head );
  float uu = clamp( ( vMapUv.x - 0.5 ) / hw, -1.0, 1.0 ) * sign( dFdx( vMapUv.x ) + 1e-7 );
  float t = uu * side;
  float g = mix( uBodyGrad * uGradKB, min( uGrad * uGradK, 0.4 ), head );
  float dark = smoothstep( -0.15, 0.9, -t );
  vec3 sideK = mix( vec3( 1.0 ), uSideTint, dark * clamp( g / max( min( uGrad * uGradK, 0.4 ), 1e-3 ), 0.0, 1.5 ) * 0.5 );
  float top = 1.0 + 0.05 * clamp( ( vMapUv.y - 0.603 ) / 0.08, -1.0, 1.0 ) * clamp( dot( sunV, upV ) * 2.0, 0.0, 1.0 ) * head;
  float lift = 1.0 + 0.04 * smoothstep( 0.0, 0.9, t );
  outgoingLight *= mix( uCharShade, 1.0, sunVis ) * ( 1.0 - g * dark ) * sideK * top * lift * uGain;
  #ifdef USE_MAP
  {
    // liseré chaud intérieur, soleil doré seulement (jamais une copie décalée à l'extérieur)
    float warm = smoothstep( 0.2, 0.4, 1.0 - uCharTint.b );
    float sl = length( sunV.xy );
    vec2 d2 = sunV.xy / max( sl, 1e-4 );
    vec2 duv = 2.0 * uPx * ( d2.x * dFdx( vMapUv ) + d2.y * dFdy( vMapUv ) );
    float edge = step( texture2D( map, vMapUv + duv ).a, 0.5 );
    vec2 dirU = normalize( duv + vec2( 1e-9 ) );
    vec4 c1 = texture2D( map, vMapUv - dirU * vec2( 0.025, 0.0235 ) );
    vec4 c2 = texture2D( map, vMapUv - dirU * vec2( 0.0625, 0.059 ) );
    float skin = step( 0.5, c1.a ) * step( 0.3, c1.r ) * step( c1.b + 0.12, c1.r ) * step( c1.g, c1.r + 0.02 );
    float torso = step( 0.3, vMapUv.y ) * step( vMapUv.y, 0.52 ) * step( 0.5, c1.a ) * step( 0.5, c2.a ) * step( 0.04, max( c1.r, max( c1.g, c1.b ) ) );
    float rim = warm * smoothstep( 0.1, 0.4, sl ) * edge * max( skin * head, torso ) * mix( 0.6, 1.0, sunVis );
    outgoingLight += vec3( 0.95, 0.52, 0.16 ) * rim;
  }
  #endif
}
#endif
`;
const CARD_DECL = '#include <common>\nuniform vec3 uCharTint; uniform float uCharShade; uniform float uGrad; uniform float uBodyGrad; uniform vec3 uSideTint;'
  + ' uniform float uGradK; uniform float uGradKB; uniform float uTintK; uniform float uNorm; uniform float uGain; uniform float uPx;\nfloat t2Sh = 1.0;';
export const CARD_K = { uGradK: { value: 5.5 }, uGradKB: { value: 1.6 }, uTintK: { value: 0.55 }, uNorm: { value: 0.7 }, uGain: { value: 1.03 }, uPx: { value: 1 } };
const LAMBERT_OUT = 'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;';

/** MeshLambertMaterial → panneau éclairé : pas d'émissif, teinte de la scène, plancher clair, dégradé vers le soleil. */
export function cardShade(m: THREE.MeshLambertMaterial) {
  if (!LFB_OK) return m;
  m.emissive.set(0x000000); m.emissiveIntensity = 0; m.emissiveMap = null;
  m.userData.noToon = true;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CHAR, CARD_K);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', CARD_DECL)
      .replace('#include <lights_fragment_begin>', 'float sunVis = 1.0;\n' + LFB)
      .replace(LAMBERT_OUT, CARD);
  };
  m.customProgramCacheKey = () => 'card-fmv1';
  return m;
}

/** Tache de contact : multiplie ce qui est déjà dessiné (le sol) par BLOB.uRatio, bord doux. */
export const blobMaterial = () => new THREE.ShaderMaterial({
  uniforms: BLOB,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uRatio; varying vec2 vUv; void main(){ float r = length(vUv * 2.0 - 1.0); float m = 1.0 - smoothstep(0.55, 1.0, r); gl_FragColor = vec4(mix(vec3(1.0), uRatio, m), 1.0); }',
  transparent: false, depthWrite: false, fog: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide,
});
