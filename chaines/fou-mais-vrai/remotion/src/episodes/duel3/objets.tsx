import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';

// Objets de l'épisode 17 (Bohr et les duels de western). Unités : mètres.

// Revolver (canon le long de +x local, crosse vers le bas), `jouet` : couleurs de pistolet d'enfant.
// `yaw` oriente le canon (rotation autour de y), `pitch` le relève.
export const Revolver: React.FC<{ at: V3; yaw?: number; pitch?: number; s?: number; jouet?: boolean; flip?: boolean }> = ({ at, yaw = 0, pitch = 0, s = 1, jouet = false, flip = false }) => {
  const mats = useMemo(() => ({
    acier: new THREE.MeshStandardMaterial({ color: jouet ? '#C8A040' : '#4A4E58', metalness: jouet ? 0.3 : 0.7, roughness: 0.35 }),
    crosse: new THREE.MeshStandardMaterial({ color: jouet ? '#E8E0CC' : '#6A3A1E', roughness: 0.6 }),
    rouge: new THREE.MeshStandardMaterial({ color: '#C0302A', roughness: 0.5 }),
  }), [jouet]);
  return (
    <group position={at} rotation={[0, yaw, pitch]} scale={[s * (flip ? -1 : 1), s, s]}>
      <mesh position={[0.1, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.acier} castShadow><cylinderGeometry args={[0.016, 0.016, 0.2, 10]} /></mesh>
      <mesh position={[-0.01, 0.015, 0]} rotation={[0, 0, Math.PI / 2]} material={jouet ? mats.rouge : mats.acier}><cylinderGeometry args={[0.032, 0.032, 0.06, 8]} /></mesh>
      <mesh position={[-0.05, 0.02, 0]} material={mats.acier}><boxGeometry args={[0.06, 0.05, 0.03]} /></mesh>
      <mesh position={[-0.08, -0.04, 0]} rotation={[0, 0, -0.35]} material={mats.crosse} castShadow><boxGeometry args={[0.04, 0.11, 0.032]} /></mesh>
      <mesh position={[-0.02, -0.025, 0]} material={mats.acier}><torusGeometry args={[0.018, 0.005, 5, 10]} /></mesh>
    </group>
  );
};

// Bouffée de fumée au bout du canon (t de 0 à 1)
export const Fumee: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => {
  if (t <= 0 || t >= 1) return null;
  const k = Math.sin(t * Math.PI);
  return (
    <group position={[at[0], at[1] + t * 0.15 * s, at[2]]}>
      {[[0, 0, 0], [0.05, 0.04, 0.02], [-0.04, 0.05, -0.02], [0.02, 0.09, 0]].map((p, i) => (
        <mesh key={i} position={[p[0] * s * (1 + t), p[1] * s * (1 + t), p[2]]} scale={(0.05 + t * 0.09) * s}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial color="#f4f0e8" transparent opacity={0.85 * k} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

// Éclair de départ du coup (étoile jaune), face caméra via `ry`
export const Eclair: React.FC<{ at: V3; on: boolean; ry?: number; s?: number }> = ({ at, on, ry = 0, s = 1 }) => {
  if (!on) return null;
  return (
    <mesh position={at} rotation={[0, ry, 0]} scale={s}>
      <circleGeometry args={[0.09, 7]} />
      <meshBasicMaterial color="#FFE24A" toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

// Boîtier à trois boutons (expérience de Birmingham) : socle, trois boutons sur une ligne (le long de x) ; `lit` : bouton allumé
export const Boitier: React.FC<{ at: V3; lit?: number; ry?: number; couleur?: string }> = ({ at, lit = -1, ry = 0, couleur = '#E8762A' }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.03, 0]} castShadow receiveShadow><boxGeometry args={[0.7, 0.06, 0.22]} /><meshStandardMaterial color="#2A2E38" roughness={0.6} /></mesh>
    {[-0.24, 0, 0.24].map((x, i) => (
      <mesh key={i} position={[x, 0.075 - (lit === i ? 0.012 : 0), 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.04, 20]} />
        <meshStandardMaterial color={lit === i ? '#FFE24A' : couleur} emissive={lit === i ? '#FFD020' : '#000'} emissiveIntensity={lit === i ? 1.2 : 0} roughness={0.4} />
      </mesh>
    ))}
  </group>
);

// Barre d'un chronogramme (studio) : de x0 sur une longueur `len` (m), hauteur h, couleur, étiquette posée dessus
export const Barre: React.FC<{ at: V3; len: number; h?: number; color: string; texte?: string; glow?: number }> = ({ at, len, h = 0.42, color, texte, glow = 0.15 }) => {
  const L = Math.max(0.001, len);
  const tex = useMemo(() => (texte ? textTex(`barre-${texte}-${color}`, 640, 160, color, [{ text: texte, size: Math.min(110, Math.floor(600 / (texte.length * 0.62))), y: 86, color: '#F4F1EA' }]) : null), [texte, color]);
  return (
    <group position={at}>
      <mesh position={[L / 2, 0, 0]} castShadow><boxGeometry args={[L, h, 0.25]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.45} /></mesh>
      {tex && L > 0.8 && <mesh position={[L / 2, 0, 0.13]}><planeGeometry args={[Math.min(L - 0.1, h * 4), Math.min(L - 0.1, h * 4) / 4]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>}
    </group>
  );
};

// Feu tricolore (face vers +z) ; `etat` : 'rouge' | 'vert'
export const Feu: React.FC<{ at: V3; etat: 'rouge' | 'vert'; s?: number }> = ({ at, etat, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.06, 0.07, 2.6, 10]} /><meshStandardMaterial color="#2A2E38" /></mesh>
    <mesh position={[0, 3.0, 0]} castShadow><boxGeometry args={[0.42, 1.15, 0.3]} /><meshStandardMaterial color="#1E2028" roughness={0.6} /></mesh>
    {[['#FF3A2A', 3.35, etat === 'rouge'], ['#FFB020', 3.0, false], ['#3AE07A', 2.65, etat === 'vert']].map(([c, y, on], i) => (
      <mesh key={i} position={[0, y as number, 0.16]}>
        <circleGeometry args={[0.13, 20]} />
        <meshStandardMaterial color={on ? (c as string) : '#3a3a40'} emissive={on ? (c as string) : '#000'} emissiveIntensity={on ? 2.2 : 0} toneMapped={!on} />
      </mesh>
    ))}
  </group>
);

// Petite voiture cartoon (avant vers +x)
export const Voiture: React.FC<{ at: V3; color: string; s?: number }> = ({ at, color, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[2.2, 0.55, 1.1]} /><meshStandardMaterial color={color} roughness={0.35} /></mesh>
    <mesh position={[-0.15, 0.9, 0]} castShadow><boxGeometry args={[1.2, 0.45, 1.0]} /><meshStandardMaterial color={color} roughness={0.35} /></mesh>
    {[0.56, -0.56].map((z) => <mesh key={z} position={[-0.15, 0.92, z * 0.92]}><boxGeometry args={[1.0, 0.32, 0.02]} /><meshStandardMaterial color="#2A3A52" roughness={0.1} /></mesh>)}
    {[-0.7, 0.7].map((x) => [-0.55, 0.55].map((z) => <mesh key={`${x}${z}`} position={[x, 0.22, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.24, 0.24, 0.16, 16]} /><meshStandardMaterial color="#1E1A1E" /></mesh>))}
    <mesh position={[1.11, 0.5, 0.35]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.08, 12]} /><meshStandardMaterial color="#fff6d0" emissive="#fff0b0" emissiveIntensity={0.6} /></mesh>
    <mesh position={[1.11, 0.5, -0.35]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.08, 12]} /><meshStandardMaterial color="#fff6d0" emissive="#fff0b0" emissiveIntensity={0.6} /></mesh>
  </group>
);

// Cornet de pop-corn (tenu au cinéma)
export const PopCorn: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.08, 0.055, 0.18, 12, 1, true]} /><meshStandardMaterial color="#F4F1EA" side={THREE.DoubleSide} /></mesh>
    {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0, 0.06 + k * 0.035, 0]}><cylinderGeometry args={[0.081, 0.081, 0.018, 12, 1, true]} /><meshStandardMaterial color="#C0302A" side={THREE.DoubleSide} /></mesh>)}
    {[[0, 0.2, 0], [0.04, 0.19, 0.02], [-0.04, 0.19, -0.01], [0.02, 0.22, -0.03], [-0.02, 0.21, 0.03]].map((p, i) => <mesh key={i} position={p as V3}><sphereGeometry args={[0.025, 6, 5]} /><meshStandardMaterial color="#F8E8B0" /></mesh>)}
  </group>
);
