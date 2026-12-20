import React, { useMemo } from 'react';
import * as THREE from 'three';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';

// Objets de l'épisode 19 (le mancenillier). Unités : mètres.
// - Mancenillier : tronc gris-brun un peu penché, trois branches maîtresses, couronne basse et ronde de feuilles
//   vernissées, petites pommes vert-jaune sous la couronne et sur le sable. `croix` (0 → 1) : croix rouge peinte
//   sur la face +z du tronc (à TRONC_Y) ; `seve` (0 → 1) : sève laiteuse qui suinte d'une entaille (face +z, à SEVE_Y) ;
//   `pluie` : gouttes blanchies de sève qui tombent de la couronne.
// - Pomme (fruit, `croque` : bouchée), Iguane (noir, à crête, `mache` : la tête mâche), Fleche (`seve` : pointe
//   blanche), Arc, Piment, Verre de lait, Goutte, Peau (schéma de peau qui cloque), Berge (schéma des racines
//   qui retiennent le sable), Pinceau, Seau.

const std = (color: string, roughness = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
export const TRONC_Y = 1.15;
export const SEVE_Y = 1.0;
export const TRONC_R = 0.24;
const FRUIT = '#b9c94a';

export const Mancenillier: React.FC<{ at: V3; frame: number; croix?: number; fruits?: boolean; pluie?: boolean; seve?: number; vent?: number }> = ({ at, frame, croix = 0, fruits = true, pluie = false, seve = 0, vent = 0 }) => {
  const m = useMemo(() => ({
    tronc: std('#9a7e5e', 0.95),
    f1: std('#2e6a2a', 0.45, { flatShading: true }),
    f2: std('#3f8436', 0.45, { flatShading: true }),
    f3: std('#24562a', 0.5, { flatShading: true }),
    fruit: std(FRUIT, 0.5),
    rouge: std('#C8141C', 0.6),
    seve: std('#f6f4ec', 0.25),
    goutte: new THREE.MeshStandardMaterial({ color: '#f4f6f0', roughness: 0.2, transparent: true, opacity: 0.9 }),
  }), []);
  const crown = useMemo(() => {
    const r = rand(77);
    const blobs: { p: V3; s: V3; k: number }[] = [];
    for (let i = 0; i < 16; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 2.1;
      blobs.push({ p: [Math.cos(a) * d, 3.0 + r() * 0.9 - d * 0.18, Math.sin(a) * d], s: [1.0 + r() * 0.5, 0.65 + r() * 0.3, 1.0 + r() * 0.5], k: i % 3 });
    }
    const hang: V3[] = [];
    for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 0.6 + r() * 1.9; hang.push([Math.cos(a) * d, 2.35 + r() * 0.25, Math.sin(a) * d]); }
    const sol: V3[] = [];
    for (let i = 0; i < 12; i++) { const a = r() * Math.PI * 2, d = 0.6 + r() * 2.2; sol.push([Math.cos(a) * d, 0.04, Math.sin(a) * d]); }
    const drops = Array.from({ length: 40 }, () => [(r() - 0.5) * 4.2, r(), (r() - 0.5) * 4.2] as const);
    return { blobs, hang, sol, drops };
  }, []);
  const sway = Math.sin(frame / 25) * 0.02 + vent * Math.sin(frame / 3) * 0.04;
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const k1 = Math.min(1, croix * 2), k2 = Math.max(0, Math.min(1, croix * 2 - 1));
  return (
    <group position={at}>
      {/* tronc et branches */}
      <mesh position={[0, 1.35, 0]} rotation={[0, 0, 0.04]} material={m.tronc} castShadow receiveShadow><cylinderGeometry args={[TRONC_R * 0.8, TRONC_R * 1.25, 2.7, 10]} /></mesh>
      {/* couronne */}
      <group rotation={[sway, 0, sway * 0.7]}>
        {crown.blobs.map((b, i) => <mesh key={i} geometry={geo} position={b.p} scale={b.s} material={b.k === 0 ? m.f1 : b.k === 1 ? m.f2 : m.f3} castShadow receiveShadow />)}
        {fruits && crown.hang.map((p, i) => <mesh key={i} position={p} material={m.fruit}><sphereGeometry args={[0.045, 10, 8]} /></mesh>)}
      </group>
      {fruits && crown.sol.map((p, i) => <mesh key={i} position={p} material={m.fruit} castShadow><sphereGeometry args={[0.04, 10, 8]} /></mesh>)}
      {/* croix rouge peinte */}
      {croix > 0 && (
        <group position={[0, TRONC_Y, TRONC_R * 1.02 + 0.01]}>
          <mesh rotation={[0, 0, 0.7]} position={[0, 0, 0]} scale={[1, k1, 1]} material={m.rouge}><boxGeometry args={[0.07, 0.42, 0.02]} /></mesh>
          {k2 > 0 && <mesh rotation={[0, 0, -0.7]} scale={[1, k2, 1]} material={m.rouge}><boxGeometry args={[0.07, 0.42, 0.02]} /></mesh>}
        </group>
      )}
      {/* sève qui suinte d'une entaille */}
      {seve > 0 && (
        <group position={[0.02, SEVE_Y, TRONC_R * 1.04 + 0.005]}>
          <mesh rotation={[0, 0, 0.3]}><boxGeometry args={[0.12, 0.02, 0.02]} /><meshStandardMaterial color="#3a2a20" /></mesh>
          <mesh position={[0, -0.1 * seve, 0.01]} scale={[1, seve, 1]} material={m.seve}><capsuleGeometry args={[0.014, 0.2, 4, 8]} /></mesh>
          <mesh position={[0.005, -0.2 * seve - 0.015, 0.012]} material={m.seve} scale={seve}><sphereGeometry args={[0.026, 10, 8]} /></mesh>
        </group>
      )}
      {/* gouttes chargées de sève qui tombent de la couronne */}
      {pluie && crown.drops.map(([x, ph, z], i) => {
        const t = ((frame / 26 + ph) % 1);
        return <mesh key={i} position={[x, 2.3 - t * 2.3, z]} material={m.goutte} scale={[1, 1.6, 1]}><sphereGeometry args={[0.028, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

export const Pomme: React.FC<{ at: V3; s?: number; croque?: number; ry?: number; color?: string }> = ({ at, s = 1, croque = 0, ry = 0, color = FRUIT }) => (
  <group position={at} scale={s} rotation={[0, ry, 0]}>
    <mesh castShadow><sphereGeometry args={[0.045, 18, 14]} /><meshStandardMaterial color={color} roughness={0.45} /></mesh>
    <mesh position={[0, 0.045, 0]}><cylinderGeometry args={[0.003, 0.004, 0.02, 6]} /><meshStandardMaterial color="#5a4a2a" /></mesh>
    {croque > 0 && <mesh position={[0.03, 0.01, 0.02]} scale={croque}><sphereGeometry args={[0.03, 14, 10]} /><meshStandardMaterial color="#f0ecc8" roughness={0.7} /></mesh>}
  </group>
);

export const Iguane: React.FC<{ at: V3; ry?: number; s?: number; frame?: number; mache?: boolean }> = ({ at, ry = 0, s = 1, frame = 0, mache = false }) => {
  const m = useMemo(() => ({ peau: std('#4a5244', 0.6, { flatShading: true }), ventre: std('#6a6a58', 0.8), crete: std('#24261f', 0.7), oeil: std('#f2e8a0', 0.3), pupille: std('#101010', 0.3) }), []);
  const nod = mache ? Math.abs(Math.sin(frame / 3)) * 0.12 : Math.sin(frame / 20) * 0.04;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      {/* corps le long de +x (tête en +x) */}
      <mesh position={[0, 0.11, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.85]} material={m.peau} castShadow><capsuleGeometry args={[0.075, 0.26, 6, 10]} /></mesh>
      <mesh position={[-0.42, 0.07, 0]} rotation={[0, 0, Math.PI / 2 + 0.08]} material={m.peau} castShadow><coneGeometry args={[0.055, 0.6, 8]} /></mesh>
      <group position={[0.24, 0.15, 0]} rotation={[0, 0, -nod]}>
        <mesh position={[0.07, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[0.85, 1, 0.8]} material={m.peau} castShadow><coneGeometry args={[0.07, 0.2, 8]} /></mesh>
        <mesh position={[0.02, 0.0, 0]} material={m.peau}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
        {[-1, 1].map((k) => (
          <group key={k}>
            <mesh position={[0.05, 0.03, k * 0.05]} material={m.oeil}><sphereGeometry args={[0.018, 8, 6]} /></mesh>
            <mesh position={[0.058, 0.032, k * 0.064]} material={m.pupille}><sphereGeometry args={[0.009, 6, 5]} /></mesh>
          </group>
        ))}
      </group>
      {/* crête dorsale */}
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0.22 - i * 0.07, 0.19 - (i > 5 ? (i - 5) * 0.02 : 0), 0]} material={m.crete}><coneGeometry args={[0.014, 0.06, 4]} /></mesh>)}
      {/* pattes */}
      {[[0.14, 1], [0.14, -1], [-0.13, 1], [-0.13, -1]].map(([x, k], i) => (
        <mesh key={i} position={[x, 0.05, k * 0.09]} rotation={[k * 0.9, 0, 0]} material={m.peau}><cylinderGeometry args={[0.018, 0.022, 0.13, 6]} /></mesh>
      ))}
    </group>
  );
};

export const Fleche: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; seve?: number }> = ({ at, rot = [0, 0, 0], s = 1, seve = 0 }) => (
  <group position={at} rotation={rot} scale={s}>
    {/* le long de +x, pointe en +x */}
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.008, 0.008, 0.8, 6]} /><meshStandardMaterial color="#a88a5a" roughness={0.8} /></mesh>
    <mesh position={[0.43, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.022, 0.08, 6]} /><meshStandardMaterial color={seve > 0.5 ? '#f4f2ea' : '#5a5650'} roughness={0.4} /></mesh>
    {seve > 0 && <mesh position={[0.4, 0, 0]} scale={[1.2, seve, seve]}><sphereGeometry args={[0.024, 8, 6]} /><meshStandardMaterial color="#f6f4ec" roughness={0.25} /></mesh>}
    {[0, 1, 2].map((i) => <mesh key={i} position={[-0.36, 0, 0]} rotation={[(i * Math.PI * 2) / 3, 0, 0]}><boxGeometry args={[0.1, 0.05, 0.003]} /><meshStandardMaterial color="#d8d0c0" side={THREE.DoubleSide} /></mesh>)}
  </group>
);

export const Arc: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    {/* bois courbé vers +x, corde verticale en x = 0,21 */}
    <mesh rotation={[0, 0, -Math.PI * 0.375]}><torusGeometry args={[0.55, 0.016, 6, 24, Math.PI * 0.75]} /><meshStandardMaterial color="#6a4a2a" roughness={0.8} /></mesh>
    <mesh position={[0.21, 0, 0]}><boxGeometry args={[0.005, 1.016, 0.005]} /><meshStandardMaterial color="#e8e0c8" /></mesh>
  </group>
);

export const Piment: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh rotation={[0, 0, Math.PI]} castShadow><coneGeometry args={[0.025, 0.14, 10]} /><meshStandardMaterial color="#d0201a" roughness={0.3} /></mesh>
    <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.006, 0.012, 0.04, 6]} /><meshStandardMaterial color="#2a7a2a" /></mesh>
  </group>
);

export const VerreLait: React.FC<{ at: V3; s?: number; niveau?: number }> = ({ at, s = 1, niveau = 0.8 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.04, 0.034, 0.12, 16, 1, true]} /><meshStandardMaterial color="#e8f4ff" transparent opacity={0.35} roughness={0.1} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.06 * niveau, 0]}><cylinderGeometry args={[0.037, 0.033, 0.12 * niveau, 16]} /><meshStandardMaterial color="#fbfaf4" roughness={0.4} /></mesh>
  </group>
);

export const Goutte: React.FC<{ at: V3; s?: number; color?: string }> = ({ at, s = 1, color = '#f6f4ec' }) => (
  <group position={at} scale={s}>
    <mesh><sphereGeometry args={[0.05, 14, 10]} /><meshStandardMaterial color={color} roughness={0.2} /></mesh>
    <mesh position={[0, 0.05, 0]}><coneGeometry args={[0.035, 0.08, 12]} /><meshStandardMaterial color={color} roughness={0.2} /></mesh>
  </group>
);

// Schéma : une plaque de peau (vue de dessus inclinée) ; `t` 0 → 1 : les cloques gonflent autour du point d'impact
export const Peau: React.FC<{ at: V3; t: number; s?: number }> = ({ at, t, s = 1 }) => {
  const cl = useMemo(() => { const r = rand(12); return Array.from({ length: 9 }, (_, i) => ({ x: (r() - 0.5) * 0.9, z: (r() - 0.5) * 0.6, r: 0.11 + r() * 0.09, d: i * 0.07 })); }, []);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, -0.05, 0]} castShadow receiveShadow><boxGeometry args={[1.6, 0.1, 1.1]} /><meshStandardMaterial color="#E8A888" roughness={0.7} /></mesh>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 1]}><circleGeometry args={[0.55 * Math.min(1, t * 1.5), 32]} /><meshStandardMaterial color="#E0605A" roughness={0.6} transparent opacity={0.8} /></mesh>
      {cl.map((c, i) => {
        const k = Math.max(0, Math.min(1, (t - c.d) * 2.2));
        return k > 0 && <mesh key={i} position={[c.x, 0, c.z]} scale={[k, k * 0.7, k]}><sphereGeometry args={[c.r, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#F6E4C8" roughness={0.2} transparent opacity={0.92} /></mesh>;
      })}
    </group>
  );
};

// Schéma : deux blocs de plage en coupe. À gauche, des racines retiennent le sable ; à droite, sans arbre, la vague
// emporte le sable (`t` 0 → 1).
export const Berge: React.FC<{ at: V3; t: number; s?: number; frame: number }> = ({ at, t, s = 1, frame }) => {
  const m = useMemo(() => ({ sable: std('#e6cf98', 0.95), racine: std('#7a5a3a', 0.9), eau: new THREE.MeshStandardMaterial({ color: '#3ab0c8', transparent: true, opacity: 0.7, roughness: 0.2 }), tronc: std('#9a7e5e', 0.95), f: std('#2e6a2a', 0.5, { flatShading: true }) }), []);
  const roots = useMemo(() => { const r = rand(8); return Array.from({ length: 9 }, () => ({ a: (r() - 0.5) * 2.2, l: 0.4 + r() * 0.5, tilt: 0.4 + r() * 0.8 })); }, []);
  const lost = Math.min(1, t) * 0.75;
  const wave = Math.sin(frame / 6) * 0.04;
  return (
    <group position={at} scale={s}>
      {/* bloc gauche, avec l'arbre */}
      <mesh position={[-0.9, 0.3, 0]} material={m.sable} castShadow receiveShadow><boxGeometry args={[1.4, 0.6, 1.0]} /></mesh>
      <mesh position={[-0.9, 0.95, 0]} material={m.tronc} castShadow><cylinderGeometry args={[0.06, 0.08, 0.7, 8]} /></mesh>
      <mesh position={[-0.9, 1.4, 0]} scale={[0.55, 0.35, 0.55]} material={m.f} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>
      {roots.map((r, i) => (
        <group key={i} position={[-0.9, 0.6, 0.505]} rotation={[0, 0, r.a]}>
          <mesh position={[0, -r.l / 2, 0]} rotation={[0, 0, 0]} material={m.racine}><boxGeometry args={[0.025, r.l, 0.01]} /></mesh>
        </group>
      ))}
      {/* bloc droit, sans arbre : il fond */}
      <mesh position={[0.75 - lost * 0.25, 0.3 * (1 - lost * 0.6), 0]} scale={[1 - lost * 0.5, 1 - lost * 0.6, 1]} material={m.sable} castShadow receiveShadow><boxGeometry args={[1.4, 0.6, 1.0]} /></mesh>
      {/* l'eau qui monte */}
      <mesh position={[0.2, 0.18 + wave, 0]} material={m.eau}><boxGeometry args={[3.3, 0.36, 1.02]} /></mesh>
    </group>
  );
};

export const Pinceau: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh><cylinderGeometry args={[0.012, 0.012, 0.22, 6]} /><meshStandardMaterial color="#c89a5a" /></mesh>
    <mesh position={[0, 0.14, 0]}><boxGeometry args={[0.045, 0.07, 0.015]} /><meshStandardMaterial color="#C8141C" /></mesh>
  </group>
);
export const Seau: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.13, 0.11, 0.24, 14]} /><meshStandardMaterial color="#d8d8d0" roughness={0.5} metalness={0.4} /></mesh>
    <mesh position={[0, 0.235, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.12, 14]} /><meshStandardMaterial color="#C8141C" /></mesh>
  </group>
);
