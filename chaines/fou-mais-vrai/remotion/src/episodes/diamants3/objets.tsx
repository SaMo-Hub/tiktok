import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { std } from '../gage3/Decors';
import { segXf } from '../gage3/objets';

// Objets de l'épisode 36 (les diamants semés, 1872).
// - Gemme : diamant (octaèdre taillé, blanc bleuté), rubis, émeraude, saphir ; `glow` : éclat émissif. Échelle `s` : 1 = 4 cm.
// - Poignee : petit tas de gemmes mêlées (`kinds` : liste des sortes), à poser dans une main ou sur un bureau.
// - Pelle : manche entre deux points `a` (poignée) → `b` (lame).
// - Trou : trou de terre fraîche (disque sombre + bourrelet), `frais` : terre retournée plus foncée.
// - Oeuf : œuf en chocolat emballé de papier brillant.
// - Loupe : loupe de bijoutier, `at` = centre du verre, plan du verre face à +z (tourner avec `rot`).

export type Sorte = 'diamant' | 'rubis' | 'emeraude' | 'saphir';
const COUL: Record<Sorte, { c: string; e: string }> = {
  diamant: { c: '#E8F4FF', e: '#9CC8FF' },
  rubis: { c: '#E0203A', e: '#801020' },
  emeraude: { c: '#1FB860', e: '#0A6030' },
  saphir: { c: '#2050E0', e: '#102080' },
};
const gemCache = new Map<string, THREE.MeshStandardMaterial>();
const gemMat = (k: Sorte, glow: number) => {
  const key = `${k}-${glow.toFixed(2)}`;
  if (!gemCache.has(key)) gemCache.set(key, new THREE.MeshStandardMaterial({ color: COUL[k].c, emissive: COUL[k].e, emissiveIntensity: 0.25 + glow, roughness: 0.12, metalness: 0.25, flatShading: true }));
  return gemCache.get(key)!;
};
export const Gemme: React.FC<{ at: V3; kind?: Sorte; s?: number; rot?: V3; glow?: number }> = ({ at, kind = 'diamant', s = 1, rot = [0, 0, 0], glow = 0 }) => (
  <mesh position={at} rotation={rot} scale={kind === 'diamant' ? [s, s * 0.85, s] : [s * 0.9, s * 0.8, s * 0.9]} material={gemMat(kind, glow)} castShadow>
    {kind === 'diamant' ? <octahedronGeometry args={[0.02, 0]} /> : kind === 'rubis' ? <dodecahedronGeometry args={[0.018, 0]} /> : <icosahedronGeometry args={[0.018, 0]} />}
  </mesh>
);

export const Poignee: React.FC<{ at: V3; kinds?: Sorte[]; s?: number; n?: number; r?: number; glow?: number; seed?: number }> = ({ at, kinds = ['diamant'], s = 1, n = 9, r = 0.06, glow = 0.2, seed = 3 }) => {
  const pts = useMemo(() => {
    const rr = rand(seed);
    return Array.from({ length: n }, (_, i) => {
      const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * r;
      return { p: [Math.cos(a) * d, 0.012 + rr() * 0.02 * (1 - d / r), Math.sin(a) * d] as V3, rot: [rr() * 3, rr() * 3, rr() * 3] as V3, k: kinds[i % kinds.length], s: 0.7 + rr() * 0.5 };
    });
  }, [n, r, seed, kinds.join(',')]);
  return (
    <group position={at} scale={s}>
      {pts.map((p, i) => <Gemme key={i} at={p.p} rot={p.rot} kind={p.k} s={p.s} glow={glow} />)}
    </group>
  );
};

// Sac de toile ficelé (le sac des cousins)
export const Sac: React.FC<{ at: V3; s?: number; ry?: number; open?: number }> = ({ at, s = 1, ry = 0, open = 0 }) => (
  <group position={at} scale={s} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.11, 0]} scale={[1, 0.9, 0.85]} material={std('#B89A68', 1)} castShadow><sphereGeometry args={[0.13, 14, 10]} /></mesh>
    {open < 0.5 ? (
      <>
        <mesh position={[0, 0.25, 0]} material={std('#A88A58', 1)}><coneGeometry args={[0.05, 0.1, 10]} /></mesh>
        <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} material={std('#5A3A1A', 0.9)}><torusGeometry args={[0.045, 0.009, 6, 14]} /></mesh>
      </>
    ) : (
      <>
        <mesh position={[0, 0.2, 0]} material={std('#A88A58', 1)}><cylinderGeometry args={[0.1, 0.09, 0.06, 14, 1, true]} /></mesh>
        <Poignee at={[0, 0.2, 0]} kinds={['diamant', 'rubis', 'diamant', 'emeraude']} n={12} r={0.07} glow={0.35} />
      </>
    )}
  </group>
);

export const Pelle: React.FC<{ a: V3; b: V3 }> = ({ a, b }) => {
  const m = useMemo(() => segXf(a, b), [a.join(), b.join()]);
  return (
    <group position={m.pos} rotation={m.rot}>
      <mesh scale={[1, m.len, 1]} material={std('#9A7448', 0.9)} castShadow><cylinderGeometry args={[0.016, 0.016, 1, 8]} /></mesh>
      <mesh position={[0, m.len / 2 + 0.12, 0]} material={std('#6A6E74', 0.5, 0.6)} castShadow><boxGeometry args={[0.2, 0.26, 0.015]} /></mesh>
      <mesh position={[0, -m.len / 2, 0]} rotation={[0, 0, Math.PI / 2]} material={std('#9A7448', 0.9)}><cylinderGeometry args={[0.018, 0.018, 0.13, 8]} /></mesh>
    </group>
  );
};

export const Trou: React.FC<{ at: V3; r?: number; frais?: boolean }> = ({ at, r = 0.35, frais = true }) => (
  <group position={at}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={std('#2A1A12', 1)}><circleGeometry args={[r, 20]} /></mesh>
    <mesh position={[0, 0, 0]} scale={[1, 0.18, 1]} material={std(frais ? '#7A4A2E' : '#A86A44', 1)} receiveShadow castShadow>
      <torusGeometry args={[r * 1.15, r * 0.32, 8, 20]} />
    </mesh>
  </group>
);
// Tache de terre retournée (vue de haut : plus sombre que le sol)
export const Retournee: React.FC<{ at: V3; r?: number; seed?: number }> = ({ at, r = 0.6, seed = 1 }) => (
  <mesh rotation={[-Math.PI / 2, 0, seed]} position={[at[0], 0.012, at[2]]} scale={[1, 0.75, 1]} material={std('#6A3E26', 1)} receiveShadow><circleGeometry args={[r, 9]} /></mesh>
);

const OEUF_C = ['#E8402A', '#F5C83A', '#3A8AE8', '#9A4AD8', '#3AB860'];
export const Oeuf: React.FC<{ at: V3; s?: number; c?: number; rot?: V3 }> = ({ at, s = 1, c = 0, rot = [0, 0, 0] }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0, 0.045, 0]} scale={[1, 1.3, 1]} material={std(OEUF_C[c % OEUF_C.length], 0.25, 0.55)} castShadow><sphereGeometry args={[0.035, 16, 12]} /></mesh>
    <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={std('#F4EEDC', 0.3, 0.5)}><torusGeometry args={[0.035, 0.005, 6, 18]} /></mesh>
  </group>
);

export const Loupe: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh material={std('#C8A040', 0.3, 0.8)}><torusGeometry args={[0.06, 0.008, 8, 24]} /></mesh>
    <mesh><circleGeometry args={[0.058, 24]} /><meshStandardMaterial color="#CFE8FF" transparent opacity={0.25} roughness={0.05} /></mesh>
    <mesh position={[0, -0.13, 0]} material={std('#3A2418', 0.6)}><cylinderGeometry args={[0.012, 0.014, 0.14, 8]} /></mesh>
  </group>
);

// Tente de prospecteur (toile en A)
export const Tente: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => (
  <group position={at} rotation={[0, ry, 0]} scale={s}>
    {[-1, 1].map((k) => (
      <mesh key={k} position={[k * 0.55, 0.62, 0]} rotation={[0, 0, k * -0.72]} material={std('#E6DCC0', 1)} castShadow receiveShadow><boxGeometry args={[0.02, 1.6, 2.0]} /></mesh>
    ))}
    <mesh position={[0, 0.6, 1.0]} rotation={[0, 0, 0]} material={std('#5A3A22', 1)}><cylinderGeometry args={[0.02, 0.02, 1.2, 6]} /></mesh>
  </group>
);
