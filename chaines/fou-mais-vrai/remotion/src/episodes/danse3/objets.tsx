import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../hasard3/Decors';

// Objets de l'épisode 29 (l'épidémie de danse de Strasbourg, 1518). Unités : mètres.
// Tambour (à cordes et baguettes), Fifre, Viele (vièle à archet), Croix de bois, Souliers rouges marqués d'une croix,
// Thermometre (schéma « sang trop chaud »), et `danse` : jeu d'une marionnette qui danse.

const mat = (color: string, roughness = 0.7, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });

// Position monde d'un point de la marionnette (repère de tenue, unités de 385 pour la hauteur), panneau face à +z tourné de `face`
export const pt = (at: V3, h: number, p: { x: number; y: number }, fwd = 0.08, face = 0): V3 => {
  const k = h / 385;
  return [at[0] + p.x * k * Math.cos(face) + fwd * Math.sin(face), at[1] - p.y * k, at[2] - p.x * k * Math.sin(face) + fwd * Math.cos(face)];
};

// Jeu d'une marionnette qui danse : mains levées en alternance, pieds qui battent, tête et corps qui balancent, petit saut.
// `k` : 0 → 1 (intensité), `seed` décale la phase. Renvoie les champs d'Act à étaler et le saut (à ajouter à at[1]).
export const danse = (f: number, seed = 0, k = 1, vit = 1) => {
  const t = (f * vit) / 4.2 + seed * 1.7;
  const s = Math.sin(t), c = Math.cos(t);
  const q = (v: number) => Math.round(v / 4) * 4; // limite les redessins de texture
  return {
    hands: {
      l: { x: q(-70 - 30 * k - 14 * c * k), y: q(-200 - 150 * k * (0.5 + 0.5 * s)) },
      r: { x: q(70 + 30 * k + 14 * s * k), y: q(-200 - 150 * k * (0.5 - 0.5 * s)) },
    },
    feet: {
      l: { x: q(-30 - 10 * s * k), y: q(-5 - Math.max(0, s) * 34 * k) },
      r: { x: q(30 - 10 * s * k), y: q(-5 - Math.max(0, -s) * 34 * k) },
    },
    tilt: 14 * s * k,
    lean: 9 * c * k,
    hop: Math.abs(s) * 0.07 * k,
  };
};

// Tambour militaire à cordes, porté devant le ventre (axe vertical), baguettes en option
export const Tambour: React.FC<{ at: V3; s?: number; rx?: number; frappe?: number }> = ({ at, s = 1, rx = 0.25, frappe = 0 }) => {
  const m = useMemo(() => ({
    fut: mat('#B0242A', 0.6), cercle: mat('#E8DCC0', 0.6), peau: mat('#F2EAD6', 0.8), corde: mat('#E8D8B0', 0.9), bois: mat('#5a3a22', 0.7),
  }), []);
  const R = 0.2, H = 0.26;
  return (
    <group position={at} scale={s} rotation={[rx, 0, 0]}>
      <mesh material={m.fut} castShadow><cylinderGeometry args={[R, R, H, 24, 1, true]} /></mesh>
      <mesh position={[0, H / 2, 0]} material={m.cercle}><torusGeometry args={[R, 0.018, 8, 24]} /></mesh>
      <mesh position={[0, -H / 2, 0]} material={m.cercle}><torusGeometry args={[R, 0.018, 8, 24]} /></mesh>
      <mesh position={[0, H / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.peau}><circleGeometry args={[R, 24]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(a) * (R + 0.004), 0, Math.sin(a) * (R + 0.004)]} rotation={[0, -a, i % 2 ? 0.55 : -0.55]} material={m.corde}><boxGeometry args={[0.008, H * 1.15, 0.008]} /></mesh>;
      })}
      {[-1, 1].map((k) => (
        <mesh key={k} position={[k * 0.08, H / 2 + 0.1 + (k > 0 ? frappe : 1 - frappe) * 0.08, 0.05]} rotation={[0.9, 0, k * 0.4]} material={m.bois}><cylinderGeometry args={[0.008, 0.012, 0.36, 6]} /></mesh>
      ))}
    </group>
  );
};

// Fifre (flûte traversière de bois)
export const Fifre: React.FC<{ at: V3; rz?: number; s?: number }> = ({ at, rz = 0.25, s = 1 }) => (
  <group position={at} rotation={[0, 0, rz]} scale={s}>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.014, 0.014, 0.42, 10]} /><meshStandardMaterial color="#8a5a2a" roughness={0.5} /></mesh>
    {[-0.12, -0.06, 0, 0.06].map((x) => <mesh key={x} position={[x, 0.014, 0.004]}><sphereGeometry args={[0.005, 6, 4]} /><meshBasicMaterial color="#1a1010" /></mesh>)}
  </group>
);

// Vièle à archet, tenue à l'épaule ; `bow` : 0 → 1 position de l'archet
export const Viele: React.FC<{ at: V3; rz?: number; s?: number; bow?: number }> = ({ at, rz = 0.9, s = 1, bow = 0.5 }) => {
  const m = useMemo(() => ({ caisse: mat('#a8642a', 0.45), table: mat('#c8843e', 0.5), manche: mat('#3a2416', 0.6), archet: mat('#5a3a22', 0.6), crin: mat('#F2EAD6', 0.8) }), []);
  return (
    <group position={at} rotation={[0, 0, rz]} scale={s}>
      <mesh material={m.caisse} castShadow scale={[1, 1.45, 0.35]}><sphereGeometry args={[0.12, 16, 12]} /></mesh>
      <mesh position={[0, 0, 0.043]} material={m.table} scale={[1, 1.45, 1]}><circleGeometry args={[0.112, 20]} /></mesh>
      <mesh position={[0, 0.27, 0.01]} material={m.manche}><boxGeometry args={[0.04, 0.24, 0.03]} /></mesh>
      <mesh position={[0, 0.4, 0.01]} material={m.manche}><boxGeometry args={[0.07, 0.06, 0.04]} /></mesh>
      {/* archet en travers des cordes */}
      <group position={[(bow - 0.5) * 0.2, 0.02, 0.07]} rotation={[0, 0, -rz - 0.15]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={m.archet}><cylinderGeometry args={[0.006, 0.006, 0.5, 6]} /></mesh>
        <mesh position={[0, -0.025, 0]} rotation={[0, 0, Math.PI / 2]} material={m.crin}><boxGeometry args={[0.004, 0.46, 0.004]} /></mesh>
      </group>
    </group>
  );
};

// Petite croix de bois
export const Croix: React.FC<{ at: V3; s?: number; rz?: number; or?: boolean }> = ({ at, s = 1, rz = 0, or = false }) => {
  const m = useMemo(() => (or ? mat('#E8B830', 0.35, { metalness: 0.7, emissive: '#6a4a10', emissiveIntensity: 0.4 }) : mat('#7a4e2a', 0.7)), [or]);
  return (
    <group position={at} rotation={[0, 0, rz]} scale={s}>
      <mesh material={m} castShadow><boxGeometry args={[0.03, 0.22, 0.025]} /></mesh>
      <mesh position={[0, 0.04, 0]} material={m} castShadow><boxGeometry args={[0.13, 0.03, 0.025]} /></mesh>
    </group>
  );
};

// Soulier rouge à bout rond, croix peinte sur le dessus
const croixTex = () => canvasTex('danse-croix-soulier', 128, 128, (g) => {
  g.fillStyle = '#B0141E'; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#F4EEDC'; g.fillRect(56, 24, 16, 80); g.fillRect(34, 46, 60, 16);
});
export const Soulier: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => {
  const m = useMemo(() => ({ cuir: mat('#B0141E', 0.45), dessus: new THREE.MeshStandardMaterial({ map: croixTex(), roughness: 0.45 }), semelle: mat('#2a1a12', 0.8) }), []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[0, 0.012, 0]} material={m.semelle} scale={[1, 0.25, 1]}><capsuleGeometry args={[0.045, 0.16, 4, 12]} /></mesh>
      <mesh position={[0, 0.045, 0.01]} rotation={[Math.PI / 2, 0, 0]} material={m.cuir} scale={[1, 1, 0.65]} castShadow><capsuleGeometry args={[0.05, 0.15, 6, 14]} /></mesh>
      <mesh position={[0, 0.079, 0.055]} rotation={[-Math.PI / 2 + 0.25, 0, 0]} material={m.dessus}><circleGeometry args={[0.036, 16]} /></mesh>
      <mesh position={[0, 0.07, -0.07]} material={m.semelle}><cylinderGeometry args={[0.04, 0.04, 0.03, 14, 1, true]} /></mesh>
    </group>
  );
};

// Coussin de velours (pour présenter les souliers)
export const Coussin: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh scale={[1, 0.28, 0.8]} castShadow receiveShadow><sphereGeometry args={[0.3, 20, 12]} /><meshStandardMaterial color="#2E3E7A" roughness={0.9} /></mesh>
    {[[-0.24, -0.18], [0.24, -0.18], [-0.24, 0.18], [0.24, 0.18]].map(([x, z], i) => <mesh key={i} position={[x, 0.02, z]}><sphereGeometry args={[0.025, 8, 6]} /><meshStandardMaterial color="#E8B830" metalness={0.6} roughness={0.4} /></mesh>)}
  </group>
);

// Thermomètre géant de schéma : tube, bulbe, colonne rouge `level` 0 → 1, graduations
export const Thermometre: React.FC<{ at: V3; level: number; s?: number }> = ({ at, level, s = 1 }) => {
  const H = 1.6;
  const grad = useMemo(() => canvasTex('danse-thermo', 128, 512, (g) => {
    g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 128, 512);
    g.fillStyle = '#F4EEDC';
    for (let i = 0; i <= 10; i++) g.fillRect(i % 5 === 0 ? 0 : 50, 20 + i * 47, i % 5 === 0 ? 128 : 78, i % 5 === 0 ? 10 : 6);
  }), []);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, H / 2 + 0.2, 0]}><cylinderGeometry args={[0.1, 0.1, H, 20, 1, true]} /><meshStandardMaterial color="#e8f0ff" transparent opacity={0.35} roughness={0.1} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh position={[0, 0.2 + (H * level) / 2, 0]}><cylinderGeometry args={[0.055, 0.055, Math.max(0.01, H * level), 16]} /><meshStandardMaterial color="#E0201E" emissive="#a01010" emissiveIntensity={0.6} roughness={0.4} /></mesh>
      <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.17, 20, 14]} /><meshStandardMaterial color="#E0201E" emissive="#a01010" emissiveIntensity={0.6} roughness={0.3} /></mesh>
      <mesh position={[0.2, H / 2 + 0.2, 0.0]}><planeGeometry args={[0.16, H]} /><meshBasicMaterial map={grad} transparent toneMapped={false} /></mesh>
    </group>
  );
};
