import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';

// Objets communs de l'épisode 5 : fauteuil, bille d'acier, assiette en métal, grosse clé,
// et le calcul qui place un objet 3D dans la main d'une marionnette assise.

// Marionnette toon assise : le bas du corps (y = -112 unités, 0,465 m pour 1,6 m) se pose sur l'assise.
// SEAT_DY : hauteur du panneau au-dessus du sol pour la chaise en bois (assise à 0,47 m) ;
// ARM_DY : idem pour un fauteuil club (coussin à 0,49 m).
export const SEAT_DY = 0.01;
export const ARM_DY = 0.03;
// Mains pendantes de part et d'autre de l'assise (unités de la marionnette, origine aux pieds)
export const NAP_HANDS = { l: { x: -100, y: -125 }, r: { x: 100, y: -125 } };

// Main de la marionnette → point du monde (panneau orienté `face`, objet un peu devant la main)
export const handWorld = (at: V3, h: number, face: number, hand: { x: number; y: number }, fwd = 0.06): V3 => {
  const k = h / 385;
  return [at[0] + hand.x * k * Math.cos(face) + fwd * Math.sin(face), at[1] - hand.y * k, at[2] - hand.x * k * Math.sin(face) + fwd * Math.cos(face)];
};

// Chute avec rebonds (hauteur au-dessus du point d'impact), t en secondes depuis le lâcher
export const chute = (y0: number, t: number, e = 0.32) => {
  if (t <= 0) return y0;
  const g = 9.8;
  const t0 = Math.sqrt((2 * y0) / g);
  if (t < t0) return y0 - 0.5 * g * t * t;
  let v = g * t0 * e;
  let tt = t - t0;
  for (let i = 0; i < 4; i++) {
    const tb = (2 * v) / g;
    if (tt < tb) return v * tt - 0.5 * g * tt * tt;
    tt -= tb;
    v *= e;
  }
  return 0;
};

const STEEL = new THREE.MeshStandardMaterial({ color: '#d9dde2', metalness: 1, roughness: 0.12 });
const TIN = new THREE.MeshStandardMaterial({ color: '#b9bec4', metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide });
const BRASS = new THREE.MeshStandardMaterial({ color: '#c99a3a', metalness: 0.9, roughness: 0.28 });

export const Bille: React.FC<{ at: V3; r?: number }> = ({ at, r = 0.055 }) => (
  <mesh position={at} material={STEEL} castShadow><sphereGeometry args={[r, 32, 20]} /></mesh>
);

// Assiette en fer-blanc, posée à plat (ou retournée, pour Dalí)
export const Assiette: React.FC<{ at: V3; r?: number; flip?: boolean; ring?: number }> = ({ at, r = 0.17, flip = false, ring = 0 }) => {
  const geo = useMemo(() => {
    const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(r * 0.7, 0), new THREE.Vector2(r * 0.78, 0.012), new THREE.Vector2(r, 0.03), new THREE.Vector2(r * 1.02, 0.032)];
    return new THREE.LatheGeometry(pts, 48);
  }, [r]);
  // vibration après l'impact
  const wob = ring > 0 ? Math.sin(ring * 40) * 0.05 * Math.exp(-ring * 4) : 0;
  return <mesh geometry={geo} material={TIN} position={at} rotation={[flip ? Math.PI + wob : wob, 0, wob * 0.7]} castShadow receiveShadow />;
};

// Grosse clé ancienne (laiton)
export const Cle: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh material={BRASS} position={[0, 0.07, 0]}><torusGeometry args={[0.045, 0.014, 12, 28]} /></mesh>
    <mesh material={BRASS} position={[0, -0.05, 0]}><cylinderGeometry args={[0.011, 0.011, 0.18, 12]} /></mesh>
    <mesh material={BRASS} position={[0.022, -0.12, 0]}><boxGeometry args={[0.035, 0.022, 0.012]} /></mesh>
    <mesh material={BRASS} position={[0.018, -0.09, 0]}><boxGeometry args={[0.026, 0.016, 0.012]} /></mesh>
  </group>
);

// Fauteuil club : assise, dossier arrondi, accoudoirs. Ouvert vers +z, centre au sol.
export const Fauteuil: React.FC<{ at: V3; ry?: number; color?: string; seam?: string }> = ({ at, ry = 0, color = '#7a2e22', seam = '#4a1a14' }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05 }), [color]);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: seam, roughness: 0.7 }), [seam]);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh material={mat} position={[0, 0.24, 0.02]} castShadow receiveShadow><boxGeometry args={[0.92, 0.42, 0.82]} /></mesh>
      <mesh material={dark} position={[0, 0.46, 0.06]}><boxGeometry args={[0.66, 0.06, 0.7]} /></mesh>
      <mesh material={mat} position={[0, 0.78, -0.36]} castShadow><boxGeometry args={[0.92, 1.0, 0.2]} /></mesh>
      <mesh material={mat} position={[0, 1.28, -0.36]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.1, 0.1, 0.92, 20]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.5, 0, 0]}>
          <mesh material={mat} position={[0, 0.38, 0.0]} castShadow><boxGeometry args={[0.16, 0.36, 0.84]} /></mesh>
          <mesh material={mat} position={[0, 0.58, 0.0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.1, 0.1, 0.84, 16]} /></mesh>
          {[-0.34, 0.34].map((z) => <mesh key={z} material={dark} position={[0, 0.03, z]}><cylinderGeometry args={[0.03, 0.025, 0.06, 10]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

// Chaise en bois à barreaux (celle d'Edison) : assise à 0,47 m, ouverte vers +z, centre au sol
export const Chaise: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#9a6232', roughness: 0.55 }), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh material={wood} position={[0, 0.45, 0]} castShadow receiveShadow><boxGeometry args={[0.46, 0.04, 0.42]} /></mesh>
      {[[-0.2, 0.18], [0.2, 0.18], [-0.2, -0.18], [0.2, -0.18]].map(([x, z], i) => (
        <mesh key={i} material={wood} position={[x, 0.22, z]} castShadow><cylinderGeometry args={[0.018, 0.016, 0.45, 10]} /></mesh>
      ))}
      {[-0.2, 0.2].map((x) => <mesh key={x} material={wood} position={[x, 0.76, -0.19]} castShadow><cylinderGeometry args={[0.02, 0.02, 0.62, 10]} /></mesh>)}
      {[0.66, 0.84, 1.02].map((y) => <mesh key={y} material={wood} position={[0, y, -0.19]} castShadow><boxGeometry args={[0.42, 0.06, 0.025]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={s} material={wood} position={[0, 0.14, s * 0.18]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.01, 0.01, 0.4, 8]} /></mesh>)}
    </group>
  );
};

// Ampoule à filament (verre lumineux + culot), allumée ou éteinte
export const Ampoule: React.FC<{ at: V3; on?: number; s?: number }> = ({ at, on = 1, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0, 0]}><sphereGeometry args={[0.06, 20, 14]} /><meshStandardMaterial color="#fff6d8" emissive="#ffc86a" emissiveIntensity={0.2 + on * 3} transparent opacity={0.85} roughness={0.1} /></mesh>
    <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.025, 0.028, 0.05, 12]} /><meshStandardMaterial color="#9a8a6a" metalness={0.8} roughness={0.35} /></mesh>
  </group>
);
