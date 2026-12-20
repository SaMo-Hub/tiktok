import React, { useMemo } from 'react';
import * as THREE from 'three';
import { bumps, cone, cut, ellipsoid, sculptGeometry, smin, sphere, tube, unite, V } from '../../three/sculpt';
import { bronzeTex, scaleBump } from '../../three/textures';

// La jarre sismique de Zhang Heng, en vraie 3D : fût en bronze patiné (profil tourné),
// huit dragons dorés sculptés (cou, crâne, museau, cornes, crinière, mâchoire articulée),
// huit crapauds en bronze qui attendent gueule ouverte. Unités : mètres, origine au sol.

export const R_TOP = 0.92; // rayon du fût à hauteur des dragons
export const H_DRAGON = 1.85; // hauteur d'attache des dragons
const DRAGON_SCALE = 1.55;
const BALL_R = 0.075;
const BALL_IN_MOUTH = new THREE.Vector3(0, 0.075, 0.45); // bille entre les mâchoires (repère du dragon, avant échelle)
const BALL_LOCAL = BALL_IN_MOUTH.clone().multiplyScalar(DRAGON_SCALE);
const TOAD_SCALE = 1.45;
const TOAD_MOUTH: V = [0, 0.37, 0.17];
export const R_TOAD = R_TOP + BALL_LOCAL.z - TOAD_MOUTH[2] * TOAD_SCALE;

export const GOLD = new THREE.MeshStandardMaterial({ color: '#c48e2c', metalness: 1, roughness: 0.34 });
// or écaillé des dragons (relief d'écailles projeté)
const SCALED_GOLD = () => {
  const m = GOLD.clone();
  m.bumpMap = scaleBump();
  m.bumpScale = 1.6;
  m.roughness = 0.36;
  return m;
};
const TEETH = new THREE.MeshStandardMaterial({ color: '#f6efdc', roughness: 0.35 });
const AMBER = new THREE.MeshStandardMaterial({ color: '#ffc935', emissive: '#7a3c00', emissiveIntensity: 0.5, roughness: 0.2 });
const DARK = new THREE.MeshStandardMaterial({ color: '#160b05', roughness: 0.8 });
const WHITE = new THREE.MeshStandardMaterial({ color: '#fbf7ee', roughness: 0.3 });

// --- Dragon (sans la mâchoire inférieure). Tête orientée vers l'extérieur et vers le bas.
const dragonSDF = (x: number, y: number, z: number) => {
  const ax = Math.abs(x);
  const neck = tube(x, y, z, [[0, 0.36, -0.12], [0, 0.4, 0.04], [0, 0.35, 0.17], [0, 0.27, 0.26]], 0.09, 0.075);
  const skull = ellipsoid(x, y, z, [0, 0.25, 0.28], [0.1, 0.085, 0.11]);
  const snout = cone(x, y, z, [0, 0.222, 0.322], [0, 0.088, 0.528], 0.066, 0.046);
  const tip = ellipsoid(x, y, z, [0, 0.082, 0.54], [0.058, 0.04, 0.046]);
  const brows = ellipsoid(ax, y, z, [0.062, 0.312, 0.33], [0.048, 0.024, 0.046]);
  const cheeks = ellipsoid(ax, y, z, [0.078, 0.22, 0.31], [0.032, 0.034, 0.06]);
  const nose = sphere(ax, y, z, [0.03, 0.108, 0.552], 0.02);
  const horns = cone(ax, y, z, [0.05, 0.32, 0.26], [0.135, 0.48, 0.05], 0.026, 0.004);
  const hornTip = cone(ax, y, z, [0.11, 0.44, 0.09], [0.18, 0.47, 0.13], 0.011, 0.003);
  let d = unite(0.035, neck, skull, snout, tip);
  d = unite(0.018, d, brows, cheeks, nose);
  d = smin(d, Math.min(horns, hornTip), 0.015);
  // crinière en flammes et crête dorsale
  for (let i = 0; i < 7; i++) {
    const a = -1.1 + i * 0.37;
    const base: V = [Math.sin(a) * 0.075, 0.28 + Math.cos(a) * 0.055, 0.22];
    d = smin(d, cone(x, y, z, base, [Math.sin(a) * 0.19, 0.3 + Math.cos(a) * 0.14, 0.09], 0.028, 0.003), 0.012);
  }
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const b: V = [0, 0.46 - t * 0.1, -0.1 + t * 0.26];
    d = smin(d, cone(x, y, z, b, [0, b[1] + 0.09, b[2] - 0.05], 0.024, 0.003), 0.01);
  }
  // orbites, narines, palais creusé
  d = cut(d, sphere(ax, y, z, [0.066, 0.272, 0.36], 0.027), 0.01);
  d = cut(d, sphere(ax, y, z, [0.03, 0.112, 0.573], 0.01), 0.004);
  d = cut(d, ellipsoid(x, y, z, [0, 0.11, 0.44], [0.045, 0.032, 0.09]), 0.012);
  return d + bumps(x, y, z, 0.008, 0.0009);
};

// Mâchoire inférieure, articulée en JAW_PIVOT, qui plonge plus bas que le museau
const JAW_PIVOT: V = [0, 0.2, 0.3];
const jawSDF = (x: number, y: number, z: number) => {
  const jaw = cone(x, y, z, [0, -0.03, 0.0], [0, -0.17, 0.15], 0.05, 0.033);
  const chin = ellipsoid(x, y, z, [0, -0.175, 0.155], [0.04, 0.026, 0.036]);
  const beard = cone(x, y, z, [0, -0.19, 0.12], [0, -0.31, 0.06], 0.022, 0.004);
  let d = unite(0.02, jaw, chin);
  d = smin(d, beard, 0.015);
  d = cut(d, ellipsoid(x, y, z, [0, -0.07, 0.1], [0.032, 0.022, 0.08]), 0.008);
  return d + bumps(x, y, z, 0.008, 0.0008);
};

export const Dragon: React.FC<{ open?: number; ball?: boolean }> = ({ open = 0, ball = true }) => {
  const head = useMemo(() => sculptGeometry('dragon-head-v2', dragonSDF, 0.36, [0, 0.22, 0.2], 120), []);
  const jaw = useMemo(() => sculptGeometry('dragon-jaw-v2', jawSDF, 0.2, [0, -0.13, 0.08], 72), []);
  const scaled = useMemo(SCALED_GOLD, []);
  return (
    <group scale={DRAGON_SCALE}>
      <mesh geometry={head} material={scaled} castShadow />
      <group position={JAW_PIVOT} rotation={[open * 0.45, 0, 0]}>
        <mesh geometry={jaw} material={scaled} castShadow />
        {[-0.024, 0.024].map((x) => <mesh key={x} position={[x, -0.15, 0.13]} rotation={[0.6, 0, 0]} material={TEETH}><coneGeometry args={[0.008, 0.03, 6]} /></mesh>)}
      </group>
      {/* crocs du haut */}
      {[-0.042, -0.018, 0.018, 0.042].map((x) => (
        <mesh key={x} position={[x, 0.07, 0.5 - Math.abs(x) * 1.2]} rotation={[Math.PI - 0.45, 0, 0]} material={TEETH}><coneGeometry args={[0.008, 0.036, 6]} /></mesh>
      ))}
      {/* yeux */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.066, 0.272, 0.358]}>
          <mesh material={AMBER}><sphereGeometry args={[0.023, 16, 12]} /></mesh>
          <mesh position={[s * 0.004, 0, 0.019]} scale={[0.32, 1, 0.4]} material={DARK}><sphereGeometry args={[0.014, 10, 8]} /></mesh>
        </group>
      ))}
      {ball && <mesh position={BALL_IN_MOUTH} material={GOLD}><sphereGeometry args={[BALL_R / DRAGON_SCALE, 24, 18]} /></mesh>}
    </group>
  );
};

// --- Crapaud assis, face à l'extérieur, gueule béante vers le ciel
const toadSDF = (x: number, y: number, z: number) => {
  const ax = Math.abs(x);
  const body = ellipsoid(x, y, z, [0, 0.16, -0.02], [0.22, 0.15, 0.24]);
  const head = ellipsoid(x, y, z, [0, 0.3, 0.1], [0.17, 0.11, 0.15]);
  const eyes = sphere(ax, y, z, [0.105, 0.4, 0.05], 0.058);
  const thigh = ellipsoid(ax, y, z, [0.2, 0.1, -0.08], [0.09, 0.085, 0.15]);
  const arm = cone(ax, y, z, [0.12, 0.19, 0.13], [0.145, 0.03, 0.21], 0.042, 0.034);
  const hand = ellipsoid(ax, y, z, [0.155, 0.016, 0.24], [0.065, 0.02, 0.055]);
  const foot = ellipsoid(ax, y, z, [0.25, 0.016, 0.06], [0.06, 0.02, 0.08]);
  let d = unite(0.06, body, head);
  d = unite(0.03, d, eyes, thigh, arm, hand, foot);
  // gueule béante (creusée vers le haut et l'avant)
  d = cut(d, ellipsoid(x, y, z, [0, 0.37, 0.17], [0.12, 0.07, 0.1]), 0.02);
  // orbites pour les yeux blancs
  d = cut(d, sphere(ax, y, z, [0.115, 0.415, 0.09], 0.036), 0.008);
  return d + bumps(x, y, z, 0.014, 0.004) + Math.max(0, bumps(x + 1, y, z, 0.03, 0.006));
};

// Bronze patiné vert-de-gris (même texture que la jarre, projetée sur la forme sculptée)
let TOAD_MAT: THREE.MeshStandardMaterial | null = null;
const toadMat = () => {
  if (!TOAD_MAT) {
    const tx = bronzeTex().clone();
    tx.repeat.set(0.35, 0.35);
    tx.needsUpdate = true;
    TOAD_MAT = new THREE.MeshStandardMaterial({ map: tx, color: '#b8b48c', metalness: 0.62, roughness: 0.48, bumpMap: scaleBump(), bumpScale: 0.6 });
  }
  return TOAD_MAT;
};

export const Toad: React.FC<{ ball?: boolean; look?: number }> = ({ ball = false, look = 0 }) => {
  const geo = useMemo(() => sculptGeometry('toad', toadSDF, 0.34, [0, 0.22, 0.05], 80), []);
  return (
    <group scale={TOAD_SCALE}>
      <mesh geometry={geo} material={toadMat()} castShadow receiveShadow />
      <mesh position={[0, 0.355, 0.17]} rotation={[-Math.PI / 2 + 0.5, 0, 0]} material={DARK}><circleGeometry args={[0.09, 24]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.115, 0.415, 0.09]}>
          <mesh material={WHITE}><sphereGeometry args={[0.034, 16, 12]} /></mesh>
          <mesh position={[s * 0.004 + look * 0.01, 0.006, 0.03]} material={DARK}><sphereGeometry args={[0.014, 10, 8]} /></mesh>
        </group>
      ))}
      {ball && <mesh position={[0, 0.37, 0.17]} material={GOLD}><sphereGeometry args={[BALL_R / TOAD_SCALE, 20, 16]} /></mesh>}
    </group>
  );
};

// --- Fût : profil tourné, frises dorées, couvercle en dôme et bouton
const profile = () => {
  const p: [number, number][] = [
    [0, 0], [0.82, 0], [0.84, 0.06], [0.8, 0.12], [0.86, 0.3], [0.95, 0.8], [0.98, 1.3], [0.96, 1.75], [0.92, 2.05], [0.86, 2.25],
    [0.88, 2.3], [0.84, 2.36], [0.74, 2.5], [0.56, 2.64], [0.34, 2.72], [0.16, 2.75], [0.12, 2.8], [0.17, 2.88], [0.12, 2.98], [0, 3.0],
  ];
  return p.map(([r, y]) => new THREE.Vector2(r, y));
};

const Band: React.FC<{ y: number; r: number; t?: number }> = ({ y, r, t = 0.028 }) => (
  <mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={GOLD}><torusGeometry args={[r, t, 10, 120]} /></mesh>
);

export const Jarre: React.FC<{ drops?: number[]; open?: number[]; turn?: number; empty?: number[] }> = ({ drops = [], open = [], turn = 0, empty = [] }) => {
  const lathe = useMemo(() => new THREE.LatheGeometry(profile(), 128), []);
  const bronze = useMemo(() => {
    const t = bronzeTex().clone();
    t.repeat.set(3, 1);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, metalness: 0.5, roughness: 0.55, color: '#c9b597' });
  }, []);
  return (
    <group rotation={[0, turn, 0]}>
      <mesh geometry={lathe} material={bronze} castShadow receiveShadow />
      <Band y={0.12} r={0.81} t={0.035} />
      <Band y={0.62} r={0.94} />
      <Band y={1.6} r={0.975} />
      <Band y={2.3} r={0.885} t={0.035} />
      <Band y={2.5} r={0.75} />
      {Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2;
        const drop = drops[k] ?? 0;
        // la bille quitte la gueule et tombe (accélération) dans la gueule du crapaud
        const out = R_TOP + BALL_LOCAL.z;
        const fromY = H_DRAGON + BALL_LOCAL.y;
        const toY = TOAD_MOUTH[1] * TOAD_SCALE;
        const y = fromY + (toY - fromY) * drop * drop;
        return (
          <group key={k}>
            <group position={[Math.sin(a) * R_TOP, H_DRAGON, Math.cos(a) * R_TOP]} rotation={[0, a, 0]}>
              <Dragon open={Math.max(open[k] ?? 0, drop > 0 ? 1 : 0)} ball={drop <= 0 && !empty.includes(k)} />
            </group>
            <group position={[Math.sin(a) * R_TOAD, 0, Math.cos(a) * R_TOAD]} rotation={[0, a, 0]}>
              <Toad ball={drop >= 1} />
            </group>
            {drop > 0 && drop < 1 && <mesh position={[Math.sin(a) * out, y, Math.cos(a) * out]} material={GOLD}><sphereGeometry args={[BALL_R, 24, 18]} /></mesh>}
          </group>
        );
      })}
    </group>
  );
};

// Position monde d'un dragon et de son crapaud (pour cadrer la caméra)
export const dragonAt = (k: number, turn = 0): [number, number, number] => {
  const a = (k / 8) * Math.PI * 2 + turn;
  const r = R_TOP + 0.45;
  return [Math.sin(a) * r, H_DRAGON + 0.35, Math.cos(a) * r];
};
export const toadAt = (k: number, turn = 0): [number, number, number] => {
  const a = (k / 8) * Math.PI * 2 + turn;
  return [Math.sin(a) * R_TOAD, 0.35, Math.cos(a) * R_TOAD];
};

// Position monde de la bille d'un dragon (tant qu'elle est dans sa gueule)
export const ballAt = (k: number, turn = 0): [number, number, number] => {
  const a = (k / 8) * Math.PI * 2 + turn;
  const r = R_TOP + BALL_LOCAL.z;
  return [Math.sin(a) * r, H_DRAGON + BALL_LOCAL.y, Math.cos(a) * r];
};
