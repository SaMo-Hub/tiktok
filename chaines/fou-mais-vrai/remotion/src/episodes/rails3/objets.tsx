import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { G, RAIL_TOP, RAIL_Y } from './Decors';

// Objets de l'épisode 21 (rails). Unités : mètres.

const JAUNE = new THREE.MeshStandardMaterial({ color: '#F2B81E', roughness: 0.5, metalness: 0.2 });
const CHROME = new THREE.MeshStandardMaterial({ color: '#dfe2e6', roughness: 0.2, metalness: 0.9 });
const GRIS = new THREE.MeshStandardMaterial({ color: '#4a4c52', roughness: 0.6, metalness: 0.4 });
const TUYAU = new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.8 });

// Flèche (tige + pointe) de `from` vers `to`
export const Fleche: React.FC<{ from: V3; to: V3; color?: string; r?: number; k?: number }> = ({ from, to, color = '#FF4A2A', r = 0.04, k = 1 }) => {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const d = b.clone().sub(a);
  const L = d.length() * k;
  if (L < 0.01) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const head = Math.min(L * 0.45, r * 5);
  return (
    <group position={from} quaternion={q}>
      <mesh position={[0, (L - head) / 2, 0]}><cylinderGeometry args={[r, r, L - head, 10]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} /></mesh>
      <mesh position={[0, L - head / 2, 0]}><coneGeometry args={[r * 2.4, head, 14]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} /></mesh>
    </group>
  );
};

// Tendeur hydraulique à cheval sur un joint du rail de droite (x = +G) : deux mâchoires serrées sur les bouts,
// deux vérins jaunes de part et d'autre, tuyau vers la pompe posée sur le ballast. `gap` : jeu actuel entre les bouts.
export const Tendeur: React.FC<{ z: number; gap: number; x?: number }> = ({ z, gap, x = G }) => {
  const zA = z - gap / 2 - 0.45;
  const zB = z + gap / 2 + 0.45;
  const len = zB - zA;
  return (
    <group position={[x, 0, 0]}>
      {[zA, zB].map((zz) => (
        <mesh key={zz} position={[0, RAIL_Y + 0.1, zz]} material={GRIS} castShadow><boxGeometry args={[0.42, 0.24, 0.22]} /></mesh>
      ))}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.25, RAIL_Y + 0.12, 0]}>
          <mesh position={[0, 0, zA + 0.32]} rotation={[Math.PI / 2, 0, 0]} material={JAUNE} castShadow><cylinderGeometry args={[0.06, 0.06, 0.64, 14]} /></mesh>
          <mesh position={[0, 0, (zA + 0.64 + zB) / 2]} rotation={[Math.PI / 2, 0, 0]} material={CHROME}><cylinderGeometry args={[0.025, 0.025, Math.max(0.05, len - 0.64), 10]} /></mesh>
        </group>
      ))}
      {/* pompe et tuyau */}
      <mesh position={[0.9, 0.42, zA - 0.2]} material={JAUNE} castShadow><boxGeometry args={[0.35, 0.22, 0.3]} /></mesh>
      <mesh position={[0.9, 0.62, zA - 0.2]} rotation={[0, 0, -0.5]} material={GRIS}><cylinderGeometry args={[0.015, 0.015, 0.4, 6]} /></mesh>
      <mesh position={[0.55, 0.45, zA - 0.05]} rotation={[0.2, 0, 1.2]} material={TUYAU}><cylinderGeometry args={[0.014, 0.014, 0.7, 6]} /></mesh>
    </group>
  );
};

// Soudure aluminothermique sur un joint : moule de sable autour du joint, creuset sur trépied, coulée et étincelles.
// `t` : 0 avant, 0 → 1 coulée ; `frame` pour les étincelles.
export const Soudure: React.FC<{ x: number; z: number; t: number; frame: number }> = ({ x, z, t, frame }) => {
  const sparks = useMemo(() => {
    const r = rand(21);
    return Array.from({ length: 70 }, () => ({ a: r() * Math.PI * 2, v: 1.2 + r() * 2.2, up: 1.5 + r() * 2.5, ph: r() * 30, life: 14 + r() * 14 }));
  }, []);
  const hot = Math.min(1, t * 1.4);
  const yC = RAIL_TOP + 0.55;
  return (
    <group position={[x, 0, z]}>
      {/* moule */}
      <mesh position={[0, RAIL_Y + 0.09, 0]} castShadow><boxGeometry args={[0.3, 0.26, 0.26]} /><meshStandardMaterial color="#c8b48a" emissive="#ff6a10" emissiveIntensity={hot * 0.9} roughness={0.95} /></mesh>
      {/* trépied et creuset */}
      {[0, 2.1, 4.2].map((a) => (
        <mesh key={a} position={[Math.cos(a) * 0.32, (yC) / 2, Math.sin(a) * 0.32]} rotation={[Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]} material={GRIS}><cylinderGeometry args={[0.015, 0.015, yC + 0.1, 6]} /></mesh>
      ))}
      <mesh position={[0, yC, 0]} castShadow><cylinderGeometry args={[0.2, 0.11, 0.34, 16]} /><meshStandardMaterial color="#5a5048" roughness={0.8} emissive="#ff5a10" emissiveIntensity={t > 0 ? 0.25 : 0} /></mesh>
      {t > 0 && t < 1 && (
        <mesh position={[0, (yC - 0.17 + RAIL_TOP + 0.04) / 2, 0]}><cylinderGeometry args={[0.022, 0.03, yC - 0.17 - RAIL_TOP - 0.04, 8]} /><meshBasicMaterial color="#ffb040" toneMapped={false} /></mesh>
      )}
      {t > 0 && <pointLight position={[0.3, RAIL_TOP + 0.4, 0.4]} intensity={(2 + Math.sin(frame * 1.7) * 0.6) * hot} distance={3} decay={2} color="#ff9a40" />}
      {t > 0 && t < 1.05 && sparks.map((s, i) => {
        const age = (frame + s.ph) % s.life;
        const u = age / 30;
        const px = Math.cos(s.a) * s.v * u;
        const pz = Math.sin(s.a) * s.v * u;
        const py = RAIL_TOP + 0.12 + s.up * u - 4.9 * u * u;
        if (py < RAIL_Y) return null;
        return <mesh key={i} position={[px, py, pz]}><sphereGeometry args={[0.012, 5, 4]} /><meshBasicMaterial color={i % 3 ? '#ffd27a' : '#fff4c8'} toneMapped={false} /></mesh>;
      })}
    </group>
  );
};

// Attache élastique isolée (pour le plan où on la pose), au-dessus du patin
export const Attache: React.FC<{ at: V3; drop?: number }> = ({ at, drop = 0 }) => (
  <mesh position={[at[0], at[1] + drop, at[2]]} castShadow>
    <torusGeometry args={[0.07, 0.018, 8, 16, Math.PI]} />
    <meshStandardMaterial color="#2a6a3a" metalness={0.4} roughness={0.5} />
  </mesh>
);

// Lit et drap : `plis` 0 (tendu) → 1 (froissé)
export const Lit: React.FC<{ at?: V3; plis: number }> = ({ at = [0, 0, 0], plis }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1.7, 2.2, 48, 60), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1];
    const w = 0.05 * Math.sin(9 * x + 4 * y) + 0.035 * Math.sin(13 * y - 6 * x + 1) + 0.025 * Math.sin(21 * x + 17 * y + 2);
    pos.setZ(i, Math.max(0, w + 0.02) * plis);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <group position={at}>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow><boxGeometry args={[1.6, 0.3, 2.1]} /><meshStandardMaterial color="#7a5232" roughness={0.8} /></mesh>
      <mesh position={[0, 0.5, -1.08]} castShadow><boxGeometry args={[1.7, 1.0, 0.08]} /><meshStandardMaterial color="#7a5232" roughness={0.8} /></mesh>
      <mesh position={[0, 0.47, 0]}><boxGeometry args={[1.5, 0.22, 2.0]} /><meshStandardMaterial color="#f4f1ea" roughness={0.9} /></mesh>
      <mesh position={[0, 0.66, -0.82]} castShadow><boxGeometry args={[1.0, 0.12, 0.38]} /><meshStandardMaterial color="#ffffff" roughness={0.9} /></mesh>
      <mesh geometry={geo} position={[0, 0.59, 0.05]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#9cc0ea" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// Rouleau de peinture posé sur le rail, manche vers la main
export const Rouleau: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.22, 12]} /><meshStandardMaterial color="#f8f8f4" roughness={0.9} /></mesh>
    <mesh position={[0.4, 0.45, 0]} rotation={[0, 0, 0.75]} castShadow><cylinderGeometry args={[0.015, 0.015, 1.25, 6]} /><meshStandardMaterial color="#c83a2a" /></mesh>
  </group>
);

// Panneau de vitesse au bord de la voie
export const PanneauVitesse: React.FC<{ at: V3; tex: THREE.Texture; ry?: number }> = ({ at, tex, ry = 0 }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh position={[0, 1.1, 0]}><cylinderGeometry args={[0.04, 0.04, 2.2, 8]} /><meshStandardMaterial color="#8a8a8a" metalness={0.5} /></mesh>
    <mesh position={[0, 2.25, 0.03]}><planeGeometry args={[0.8, 0.8]} /><meshStandardMaterial map={tex} roughness={0.6} /></mesh>
  </group>
);
