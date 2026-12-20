import React, { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { textTex } from '../../three/Instanced';
import { canvasTex, Corde } from '../boulets3/objets';

// Objets de l'épisode 22 (l'huile contre les tempêtes). Unités : mètres.

const OR = '#E8B83A';
let HUILE: THREE.MeshStandardMaterial | null = null;
const huileMat = () => (HUILE ??= new THREE.MeshStandardMaterial({ color: OR, roughness: 0.1, metalness: 0.2, emissive: '#7a4a08', emissiveIntensity: 0.25 }));

// Fiole (burette à huile) : verre, huile dorée, bouchon de liège. Origine au fond.
export const Fiole: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; niveau?: number }> = ({ at, rot = [0, 0, 0], s = 1, niveau = 0.7 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0, 0.05, 0]}><sphereGeometry args={[0.05, 16, 12]} /><meshStandardMaterial color="#cfe8f0" transparent opacity={0.35} roughness={0.05} metalness={0.1} /></mesh>
    <mesh position={[0, 0.04 * niveau, 0]} scale={[0.86, 0.75 * niveau, 0.86]}><sphereGeometry args={[0.05, 14, 10]} /><primitive object={huileMat()} attach="material" /></mesh>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.014, 0.02, 0.07, 10]} /><meshStandardMaterial color="#cfe8f0" transparent opacity={0.4} roughness={0.05} /></mesh>
    <mesh position={[0, 0.165, 0]}><cylinderGeometry args={[0.016, 0.014, 0.025, 10]} /><meshStandardMaterial color="#a07040" roughness={0.9} /></mesh>
  </group>
);

// Cuillère à café en argent, cuilleron vers +x. `plein` : huile dans le cuilleron.
export const Cuillere: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; plein?: number }> = ({ at, rot = [0, 0, 0], s = 1, plein = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0.055, 0, 0]} scale={[1.4, 0.35, 1]}><sphereGeometry args={[0.022, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#d8dce0" metalness={0.9} roughness={0.2} side={THREE.DoubleSide} /></mesh>
    {plein > 0 && <mesh position={[0.055, -0.0005, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.4 * plein, plein, 1]}><circleGeometry args={[0.02, 16]} /><primitive object={huileMat()} attach="material" /></mesh>}
    <mesh position={[-0.02, 0.004, 0]} rotation={[0, 0, 0.12]}><boxGeometry args={[0.11, 0.004, 0.009]} /><meshStandardMaterial color="#d8dce0" metalness={0.9} roughness={0.2} /></mesh>
  </group>
);

// Gouttes d'huile qui tombent d'un point (t en images depuis le début de la chute)
export const Gouttes: React.FC<{ from: V3; t: number; n?: number; gap?: number; to?: number; r?: number }> = ({ from, t, n = 4, gap = 6, to = 0, r = 0.012 }) => {
  const mat = useMemo(() => huileMat(), []);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const tt = (t - i * gap) / 30;
        if (tt < 0) return null;
        const y = from[1] - 4.9 * tt * tt;
        if (y < to) return null;
        return <mesh key={i} position={[from[0], y, from[2]]} scale={[1, 1.5, 1]} material={mat}><sphereGeometry args={[r, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

// Sac à huile des canots : toile garnie d'étoupe, cordelette, gouttes qui suintent (`fuite` 0 → 1)
const toileTex = () => canvasTex('huile-toile', 256, 256, (g) => {
  g.fillStyle = '#c8b48a'; g.fillRect(0, 0, 256, 256);
  const r = rand(5);
  for (let i = 0; i < 256; i += 4) { g.fillStyle = `rgba(90,70,40,${0.06 + r() * 0.08})`; g.fillRect(i, 0, 2, 256); g.fillRect(0, i, 256, 2); }
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(150,100,30,${0.18 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * 256, 120 + r() * 136, 10 + r() * 30, 8 + r() * 20, 0, 0, Math.PI * 2); g.fill(); }
});
export const SacHuile: React.FC<{ at: V3; s?: number; fuite?: number; t?: number; trous?: number; corde?: V3 }> = ({ at, s = 1, fuite = 0, t = 0, trous = 0, corde }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: toileTex(), roughness: 0.95 }), []);
  const oil = useMemo(() => huileMat(), []);
  return (
    <group>
      <group position={at} scale={s}>
        <mesh position={[0, 0, 0]} scale={[0.2, 0.26, 0.17]} material={mat} castShadow><sphereGeometry args={[1, 18, 14]} /></mesh>
        <mesh position={[0, 0.27, 0]} material={mat}><coneGeometry args={[0.07, 0.12, 12]} /></mesh>
        <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.045, 0.012, 6, 16]} /><meshStandardMaterial color="#3a2a1a" /></mesh>
        {Array.from({ length: trous }, (_, i) => (
          <mesh key={i} position={[-0.08 + i * 0.05, -0.05 - (i % 2) * 0.06, 0.165 - Math.abs(-0.08 + i * 0.05) * 0.3]}><circleGeometry args={[0.008, 8]} /><meshBasicMaterial color="#2a1a08" /></mesh>
        ))}
        {fuite > 0 && Array.from({ length: 5 }, (_, i) => {
          const ph = ((t * 0.04 + i / 5) % 1);
          return <mesh key={i} position={[-0.06 + (i % 3) * 0.06, -0.24 - ph * 0.5, 0.05]} scale={[fuite, fuite * 1.5, fuite]} material={oil}><sphereGeometry args={[0.014, 8, 6]} /></mesh>;
        })}
      </group>
      {corde && <Corde a={[at[0], at[1] + 0.3 * s, at[2]]} b={corde} r={0.01} />}
    </group>
  );
};

// Aiguille de voilier
export const Aiguille: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.004, 0.0015, 0.14, 8]} /><meshStandardMaterial color="#e8ecf0" metalness={0.95} roughness={0.15} /></mesh>
    <mesh position={[0, 0.145, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.005, 0.0015, 6, 10]} /><meshStandardMaterial color="#e8ecf0" metalness={0.95} roughness={0.15} /></mesh>
  </group>
);

// Seau de bois d'eau grasse (contenu brun), origine au fond. `pente` : basculé vers +x.
export const Seau: React.FC<{ at: V3; ry?: number; pente?: number; s?: number; plein?: boolean }> = ({ at, ry = 0, pente = 0, s = 1, plein = true }) => (
  <group position={at} rotation={[0, ry, -pente]} scale={s}>
    <mesh position={[0, 0.16, 0]} castShadow><cylinderGeometry args={[0.16, 0.13, 0.32, 16, 1, true]} /><meshStandardMaterial color="#8a6038" roughness={0.85} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.13, 16]} /><meshStandardMaterial color="#6a4628" /></mesh>
    {[0.06, 0.26].map((y) => <mesh key={y} position={[0, y, 0]}><torusGeometry args={[0.135 + y * 0.09, 0.008, 6, 20]} /><meshStandardMaterial color="#3a3a3a" metalness={0.6} roughness={0.4} /></mesh>)}
    {plein && <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.15, 16]} /><meshStandardMaterial color="#8a7a56" roughness={0.15} metalness={0.3} /></mesh>}
    <mesh position={[0, 0.34, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.16, 0.006, 6, 20, Math.PI]} /><meshStandardMaterial color="#3a3a3a" metalness={0.6} roughness={0.4} /></mesh>
  </group>
);

// Jet d'eau grasse lancé d'un point vers +x (parabole), t en images depuis le lancer
export const JetEau: React.FC<{ from: V3; t: number; v?: [number, number]; n?: number; dir?: number }> = ({ from, t, v = [2.2, 1.2], n = 26, dir = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b0a07a', transparent: true, opacity: 0.8, roughness: 0.1, metalness: 0.2 }), []);
  const r = useMemo(() => rand(8), []);
  const pts = useMemo(() => Array.from({ length: n }, () => [r() * 0.8, (r() - 0.5) * 0.25, (r() - 0.5) * 0.25, 0.03 + r() * 0.04] as const), [n, r]);
  const ca = Math.cos(dir), sa = Math.sin(dir);
  return (
    <group>
      {pts.map(([lag, dv, dz, rr], i) => {
        const tt = t / 30 - lag * 0.35;
        if (tt < 0 || tt > 1.4) return null;
        const d = (v[0] + dv) * tt, y = from[1] + (v[1] + dv) * tt - 4.9 * tt * tt;
        return <mesh key={i} position={[from[0] + ca * d - sa * dz, y, from[2] - sa * d + dz]} material={mat}><sphereGeometry args={[rr, 8, 6]} /></mesh>;
      })}
    </group>
  );
};

// Bidon d'huile (étiquette « HUILE »), origine au fond
export const Bidon: React.FC<{ at: V3; ry?: number; s?: number; label?: string }> = ({ at, ry = 0, s = 1, label = 'HUILE' }) => {
  const tex = useMemo(() => textTex('huile-bidon-' + label, 512, 256, '#F4EEDC', [{ text: label, size: label.length > 6 ? 70 : 110, y: 140, color: '#B0322A', weight: 900 }], '#1a1a1a'), [label]);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.4, 20]} /><meshStandardMaterial color="#5a6a4a" metalness={0.6} roughness={0.4} /></mesh>
      <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.1315, 0.1315, 0.2, 20, 1, true, -0.9, 1.8]} /><meshStandardMaterial map={tex} roughness={0.7} /></mesh>
      <mesh position={[0.06, 0.43, 0]}><cylinderGeometry args={[0.03, 0.03, 0.06, 10]} /><meshStandardMaterial color="#c8a040" metalness={0.8} roughness={0.3} /></mesh>
    </group>
  );
};

// Terrain de foot réduit (1:10, 10,5 × 6,8 m) posé au sol ; `quart` 0 → 1 : le quart couvert d'huile s'étend
const terrainTex = () => canvasTex('huile-terrain', 1024, 664, (g) => {
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#3f8a3a' : '#4a9a42'; g.fillRect(i * (1024 / 12), 0, 1024 / 12 + 1, 664); }
  g.strokeStyle = '#f4f4f0'; g.lineWidth = 7;
  g.strokeRect(14, 14, 996, 636);
  g.beginPath(); g.moveTo(512, 14); g.lineTo(512, 650); g.stroke();
  g.beginPath(); g.arc(512, 332, 90, 0, Math.PI * 2); g.stroke();
  g.strokeRect(14, 332 - 196, 160, 392); g.strokeRect(1010 - 160, 332 - 196, 160, 392);
  g.strokeRect(14, 332 - 90, 54, 180); g.strokeRect(1010 - 54, 332 - 90, 54, 180);
});
export const TERRAIN = { w: 10.5, h: 6.8 };
export const Terrain: React.FC<{ at: V3; quart?: number; s?: number }> = ({ at, quart = 0, s = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: terrainTex(), roughness: 0.85 }), []);
  const oil = useMemo(() => new THREE.MeshStandardMaterial({ color: '#E8B83A', transparent: true, opacity: 0.62, roughness: 0.05, metalness: 0.5, emissive: '#6a4a08', emissiveIntensity: 0.35 }), []);
  const qw = (TERRAIN.w / 2) * quart, qh = (TERRAIN.h / 2) * quart;
  return (
    <group position={at} scale={s}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={mat} receiveShadow><planeGeometry args={[TERRAIN.w, TERRAIN.h]} /></mesh>
      {quart > 0 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-TERRAIN.w / 2 + qw / 2, 0.04, -TERRAIN.h / 2 + qh / 2]} material={oil}><planeGeometry args={[qw, qh]} /></mesh>}
      {/* buts */}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * (TERRAIN.w / 2), 0, 0]}>
          {[-0.37, 0.37].map((z) => <mesh key={z} position={[0, 0.12, z]}><cylinderGeometry args={[0.02, 0.02, 0.24, 6]} /><meshStandardMaterial color="#ffffff" /></mesh>)}
          <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.02, 0.02, 0.76, 6]} /><meshStandardMaterial color="#ffffff" /></mesh>
        </group>
      ))}
    </group>
  );
};

// Coupe de l'eau (schéma du studio) : bloc d'eau translucide, surface à COUPE_Y. `rides` : amplitude des rides
// (0 → 1) qui naissent sous le vent ; `huile` (0 → 1) : couche de molécules étalée de gauche à droite (tête rouge dans
// l'eau, queue jaune en l'air) ; avec l'huile, la surface est plate.
export const COUPE_Y = 1.0;
export const COUPE_W = 4.2;
const COUPE_D = 1.4;
export const Coupe: React.FC<{ frame: number; rides?: number; huile?: number; zoom?: number }> = ({ frame, rides = 0, huile = 0, zoom = 1 }) => {
  const surf = useMemo(() => new THREE.PlaneGeometry(COUPE_W, COUPE_D, 140, 10).rotateX(-Math.PI / 2), []);
  const front = useMemo(() => new THREE.PlaneGeometry(COUPE_W, 1, 140, 1), []);
  const water = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a8ad0', transparent: true, opacity: 0.55, roughness: 0.15, metalness: 0.1, side: THREE.DoubleSide }), []);
  const top = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6ab4ec', roughness: 0.12, metalness: 0.2 }), []);
  const xOil = -COUPE_W / 2 + COUPE_W * huile;
  const t = frame / 30;
  const hAt = (x: number) => {
    if (x < xOil) return 0;
    const g = Math.min(1, (x + COUPE_W / 2) / COUPE_W + 0.25);
    return rides * 0.05 * g * (Math.sin(x * 9 - t * 7) * 0.7 + Math.sin(x * 15.3 - t * 10) * 0.3) * (x > xOil + 0.15 ? 1 : (x - xOil) / 0.15);
  };
  const p = surf.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, COUPE_Y + hAt(p.getX(i)));
  p.needsUpdate = true; surf.computeVertexNormals();
  const fp = front.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); if (fp.getY(i) > 0) fp.setY(i, COUPE_Y + hAt(x)); else fp.setY(i, 0.02); }
  fp.needsUpdate = true; front.computeVertexNormals();
  // molécules
  const mol = useMemo(() => {
    const geoH = new THREE.SphereGeometry(0.04, 12, 8), geoT = new THREE.CylinderGeometry(0.014, 0.014, 0.13, 6);
    const n = 30 * 5;
    const H = new THREE.InstancedMesh(geoH, new THREE.MeshStandardMaterial({ color: '#E0503A', roughness: 0.4 }), n);
    const T = new THREE.InstancedMesh(geoT, new THREE.MeshStandardMaterial({ color: '#F5D33A', roughness: 0.4 }), n);
    H.frustumCulled = false; T.frustumCulled = false;
    return { H, T, n };
  }, []);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
  const r = rand(4);
  let k = 0;
  for (let ix = 0; ix < 30; ix++) for (let iz = 0; iz < 5; iz++) {
    const x = -COUPE_W / 2 + 0.07 + ix * (COUPE_W / 30), z = -COUPE_D / 2 + 0.14 + iz * (COUPE_D / 5);
    const tl = (r() - 0.5) * 0.35 + Math.sin(t * 3 + ix) * 0.05;
    const show = x < xOil ? 1 : 0;
    v.set(x, COUPE_Y + 0.01, z); m4.compose(v, q.identity(), sc.setScalar(show)); mol.H.setMatrixAt(k, m4);
    e.set(0, 0, tl); q.setFromEuler(e);
    v.set(x - Math.sin(tl) * 0.08, COUPE_Y + 0.01 + Math.cos(tl) * 0.08, z); m4.compose(v, q, sc.setScalar(show)); mol.T.setMatrixAt(k, m4);
    k++;
  }
  mol.H.instanceMatrix.needsUpdate = true; mol.T.instanceMatrix.needsUpdate = true;
  return (
    <group scale={zoom}>
      <mesh geometry={surf} material={top} receiveShadow />
      <mesh geometry={front} material={water} position={[0, 0, COUPE_D / 2]} />
      <mesh geometry={front} material={water} position={[0, 0, -COUPE_D / 2]} />
      <mesh position={[0, COUPE_Y / 2, 0]} scale={[COUPE_W * 0.998, COUPE_Y * 0.98, COUPE_D * 0.99]} material={water}><boxGeometry args={[1, 1, 1]} /></mesh>
      <primitive object={mol.H} />
      <primitive object={mol.T} />
    </group>
  );
};

// Savonnette rose (et bulles)
export const Savon: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(0.16, 0.06, 0.1, 4, 0.03), []);
  return <mesh geometry={geo} position={at} rotation={rot} scale={s} castShadow><meshStandardMaterial color="#F49AC0" roughness={0.12} metalness={0.05} /></mesh>;
};
export const Bulles: React.FC<{ at: V3; t: number; n?: number; seed?: number; spread?: number }> = ({ at, t, n = 10, seed = 3, spread = 0.5 }) => {
  const b = useMemo(() => { const r = rand(seed); return Array.from({ length: n }, () => [(r() - 0.5) * spread, r() * 0.4, (r() - 0.5) * spread * 0.4, 0.015 + r() * 0.035, 0.4 + r() * 0.6] as const); }, [n, seed, spread]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.35, roughness: 0.02, metalness: 0.3, envMapIntensity: 2 }), []);
  return (
    <group>
      {b.map(([x, y, z, rr, sp], i) => <mesh key={i} position={[at[0] + x + Math.sin(t / 10 + i) * 0.03, at[1] + y + ((t * sp * 0.01) % 0.6), at[2] + z]} material={mat}><sphereGeometry args={[rr, 12, 8]} /></mesh>)}
    </group>
  );
};

// Ancre flottante (cône de toile au bout d'un filin)
export const AncreFlottante: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => (
  <group position={at} rotation={[0, ry, Math.PI / 2]}>
    <mesh><coneGeometry args={[0.3, 0.8, 14, 1, true]} /><meshStandardMaterial color="#c8b48a" side={THREE.DoubleSide} roughness={0.95} /></mesh>
  </group>
);
