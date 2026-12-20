import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../boulets3/objets';
import { std } from '../gage3/Decors';
import { Boeuf } from '../gage3/objets';
import { ChevalCourse, MONTURES } from '../miroir3/objets';

// Objets de l'épisode 35 (Legnano, 1176). Unités : mètres, y en haut.
// - Carroccio : le char de Milan, avant vers +z local (bœufs devant), plateau peint en rouge dont le dessus est à
//   CAR_Y, autel nappé, mât central surmonté d'une croix d'or, gonfalon blanc à croix rouge qui ondule, cloche dans
//   un portique à l'avant (`cloche` : balancement), quatre roues à rayons, deux paires de bœufs blancs (`marche`).
// - Cavalier : cheval (ChevalCourse sans jockey) et chevalier en volume (cotte, tabard, casque à nasal, bouclier,
//   lance couchée), tête vers +z local, `camp` 'empire' (jaune et noir) ou 'milan' (blanc à croix rouge).
//   `chute` 0 → 1 : le cheval s'effondre sur le flanc, le cavalier roule.
// - Fantassin : milicien en volume, grand bouclier à croix rouge devant, lance pointée vers +z local ;
//   `genou` : premier rang agenouillé. `Mur` : rangs de fantassins en arc autour d'un centre, tournés vers l'extérieur.

const BOIS = '#7A5A3A';
export const CAR_Y = 1.25; // dessus du plateau du carroccio
export const MAT_H = 9.2; // hauteur du mât au-dessus du sol (sommet)

const croixTex = () => canvasTex('leg-croix', 256, 192, (g) => {
  g.fillStyle = '#F4F1EA'; g.fillRect(0, 0, 256, 192);
  g.fillStyle = '#C8302A'; g.fillRect(104, 0, 48, 192); g.fillRect(0, 72, 256, 48);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 186);
});
const bouclierTex = (camp: 'milan' | 'empire') => canvasTex(`leg-bouclier-${camp}`, 128, 192, (g) => {
  g.clearRect(0, 0, 128, 192);
  g.beginPath(); g.moveTo(4, 4); g.lineTo(124, 4); g.lineTo(124, 90); g.quadraticCurveTo(120, 160, 64, 188); g.quadraticCurveTo(8, 160, 4, 90); g.closePath();
  g.fillStyle = camp === 'milan' ? '#F4F1EA' : '#E8B830'; g.fill();
  g.save(); g.clip();
  g.fillStyle = camp === 'milan' ? '#C8302A' : '#1E1A1E';
  if (camp === 'milan') { g.fillRect(52, 0, 24, 192); g.fillRect(0, 56, 128, 24); } else { g.beginPath(); g.moveTo(64, 30); g.lineTo(100, 70); g.lineTo(76, 74); g.lineTo(84, 140); g.lineTo(64, 120); g.lineTo(44, 140); g.lineTo(52, 74); g.lineTo(28, 70); g.closePath(); g.fill(); }
  g.restore();
  g.lineWidth = 7; g.strokeStyle = '#241726'; g.stroke();
});
const bouclierMat = new Map<string, THREE.MeshStandardMaterial>();
const matBouclier = (camp: 'milan' | 'empire') => {
  if (!bouclierMat.has(camp)) bouclierMat.set(camp, new THREE.MeshStandardMaterial({ map: bouclierTex(camp), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 }));
  return bouclierMat.get(camp)!;
};

// ---------------------------------------------------------------- gonfalon qui ondule (pend d'une traverse)
export const Gonfalon: React.FC<{ at: V3; f: number; w?: number; h?: number; ry?: number }> = ({ at, f, w = 2.2, h = 1.7, ry = 0 }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(w, h, 16, 8), [w, h]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const base = useMemo(() => Float32Array.from(pos.array as Float32Array), [pos]);
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1];
    const k = (h / 2 - y) / h; // 0 en haut (attaché), 1 en bas
    pos.setZ(i, Math.sin(x * 2.4 - f * 0.22) * 0.12 * (0.3 + k) + Math.sin(y * 3 - f * 0.17) * 0.05 * k);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: croixTex(), side: THREE.DoubleSide, roughness: 0.85 }), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 0.06, 0]} rotation={[0, 0, Math.PI / 2]} material={std('#5A3A22')}><cylinderGeometry args={[0.04, 0.04, w + 0.4, 8]} /></mesh>
      <mesh geometry={geo} material={mat} position={[0, -h / 2, 0]} castShadow />
    </group>
  );
};

// ---------------------------------------------------------------- le carroccio
export const Carroccio: React.FC<{ at: V3; ry?: number; f: number; marche?: number; cloche?: number; boeufs?: boolean }> = ({ at, ry = 0, f, marche = 0, cloche = 0, boeufs = true }) => {
  const rouge = std('#A8302A', 0.8);
  const blanc = std('#F2EEE4', 0.9);
  const or = std('#E0B040', 0.35, 0.6);
  const swing = Math.sin(f * 0.35) * 0.5 * cloche;
  const roue = (x: number, z: number) => (
    <group key={`${x}${z}`} position={[x, 0.72, z]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={std('#4A3020', 0.9)} castShadow><torusGeometry args={[0.66, 0.07, 6, 20]} /></mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} material={std('#4A3020')}><cylinderGeometry args={[0.13, 0.13, 0.22, 10]} /></mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} rotation={[(i * Math.PI) / 6, 0, 0]} material={std('#5A3A26')}><boxGeometry args={[0.05, 1.3, 0.06]} /></mesh>)}
    </group>
  );
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {/* plateau, bords peints, frise blanche */}
      <mesh position={[0, CAR_Y - 0.08, 0]} material={std(BOIS)} castShadow receiveShadow><boxGeometry args={[2.6, 0.16, 4.2]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 1.3, CAR_Y + 0.22, 0]} material={rouge} castShadow><boxGeometry args={[0.08, 0.5, 4.2]} /></mesh>)}
      {[-1, 1].map((k) => <mesh key={`f${k}`} position={[k * 1.35, CAR_Y + 0.22, 0]} material={blanc}><boxGeometry args={[0.02, 0.14, 4.0]} /></mesh>)}
      {[-1, 1].map((k) => <mesh key={`b${k}`} position={[0, CAR_Y + 0.22, k * 2.1]} material={rouge} castShadow><boxGeometry args={[2.6, 0.5, 0.08]} /></mesh>)}
      <mesh position={[0, CAR_Y - 0.25, 0]} material={rouge}><boxGeometry args={[2.62, 0.18, 4.22]} /></mesh>
      {roue(1.42, 1.35)}{roue(-1.42, 1.35)}{roue(1.42, -1.35)}{roue(-1.42, -1.35)}
      {/* autel nappé et croix */}
      <mesh position={[0, CAR_Y + 0.45, -1.15]} material={std('#C8B898', 0.9)} castShadow><boxGeometry args={[1.1, 0.9, 0.7]} /></mesh>
      <mesh position={[0, CAR_Y + 0.91, -1.15]} material={blanc}><boxGeometry args={[1.22, 0.03, 0.82]} /></mesh>
      <mesh position={[0, CAR_Y + 0.75, -0.73]} material={blanc}><boxGeometry args={[1.22, 0.32, 0.02]} /></mesh>
      <mesh position={[0, CAR_Y + 0.62, -0.715]} material={rouge}><boxGeometry args={[0.12, 0.3, 0.01]} /></mesh>
      <mesh position={[0, CAR_Y + 1.15, -1.25]} material={or}><boxGeometry args={[0.05, 0.42, 0.05]} /></mesh>
      <mesh position={[0, CAR_Y + 1.24, -1.25]} material={or}><boxGeometry args={[0.24, 0.05, 0.05]} /></mesh>
      {/* mât, croix d'or, traverse et gonfalon */}
      <mesh position={[0, (CAR_Y + MAT_H) / 2, 0.1]} material={std('#6A4A2A')} castShadow><cylinderGeometry args={[0.07, 0.11, MAT_H - CAR_Y, 10]} /></mesh>
      <mesh position={[0, MAT_H + 0.3, 0.1]} material={or}><boxGeometry args={[0.1, 0.8, 0.1]} /></mesh>
      <mesh position={[0, MAT_H + 0.42, 0.1]} material={or}><boxGeometry args={[0.5, 0.1, 0.1]} /></mesh>
      <Gonfalon at={[0, MAT_H - 0.7, 0.1]} f={f} ry={Math.PI / 2} />
      {/* cordages du mât */}
      {[[-1.2, 1.8], [1.2, 1.8], [-1.2, -1.8], [1.2, -1.8]].map(([x, z], i) => {
        const a = new THREE.Vector3(x, CAR_Y + 0.3, z), b = new THREE.Vector3(0, MAT_H - 1.2, 0.1);
        const m = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
        return <mesh key={i} position={m} quaternion={q} material={std('#3A2A1A')}><cylinderGeometry args={[0.012, 0.012, L, 4]} /></mesh>;
      })}
      {/* portique de la cloche, à l'avant */}
      {[-1, 1].map((k) => <mesh key={`p${k}`} position={[k * 0.45, CAR_Y + 0.75, 1.55]} material={std(BOIS)} castShadow><boxGeometry args={[0.1, 1.5, 0.1]} /></mesh>)}
      <mesh position={[0, CAR_Y + 1.52, 1.55]} material={std(BOIS)}><boxGeometry args={[1.05, 0.12, 0.12]} /></mesh>
      <group position={[0, CAR_Y + 1.45, 1.55]} rotation={[swing, 0, 0]}>
        <mesh position={[0, -0.28, 0]} material={std('#B08840', 0.35, 0.7)} castShadow><cylinderGeometry args={[0.12, 0.26, 0.42, 16, 1, true]} /></mesh>
        <mesh position={[0, -0.06, 0]} material={std('#B08840', 0.35, 0.7)}><sphereGeometry args={[0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0, -0.46, 0]} material={std('#3A2A1A')}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
      </group>
      {/* timon, jougs et bœufs blancs */}
      {boeufs && <>
        <mesh position={[0, 0.95, 3.6]} rotation={[Math.PI / 2, 0, 0]} material={std(BOIS)}><cylinderGeometry args={[0.05, 0.05, 3.2, 6]} /></mesh>
        {[3.5, 5.6].map((z) => <mesh key={z} position={[0, 1.42, z]} rotation={[0, 0, Math.PI / 2]} material={std(BOIS)}><cylinderGeometry args={[0.05, 0.05, 1.3, 8]} /></mesh>)}
        <mesh position={[0, 0.95, 5.6]} rotation={[Math.PI / 2, 0, 0]} material={std(BOIS)}><cylinderGeometry args={[0.04, 0.04, 2.0, 6]} /></mesh>
        <Boeuf at={[-0.45, 0, 3.9]} f={f} seed={0} robe="#E8E0D0" marche={marche} />
        <Boeuf at={[0.45, 0, 3.9]} f={f} seed={1.4} robe="#DCD2BC" marche={marche} />
        <Boeuf at={[-0.45, 0, 6.0]} f={f} seed={2.2} robe="#E2D8C4" marche={marche} />
        <Boeuf at={[0.45, 0, 6.0]} f={f} seed={3.1} robe="#E8E0D0" marche={marche} />
      </>}
    </group>
  );
};

// ---------------------------------------------------------------- lance (le long de +z local, pointe en +z)
export const LanceSimple: React.FC<{ at: V3; rot?: [number, number, number]; L?: number; fanion?: string; casse?: number }> = ({ at, rot = [0, 0, 0], L = 3.4, fanion, casse = 0 }) => {
  const L2 = casse > 0 ? L * 0.5 : L;
  return (
    <group position={at} rotation={rot}>
      <mesh position={[0, 0, L2 / 2 - L * 0.25]} rotation={[Math.PI / 2, 0, 0]} material={std('#8A6A44')} castShadow><cylinderGeometry args={[0.025, 0.03, L2, 6]} /></mesh>
      {casse <= 0 && <mesh position={[0, 0, L * 0.75 + 0.1]} rotation={[Math.PI / 2, 0, 0]} material={std('#B8BCC4', 0.3, 0.8)}><coneGeometry args={[0.045, 0.24, 6]} /></mesh>}
      {fanion && casse <= 0 && <mesh position={[0, 0.12, L * 0.62]} rotation={[0, Math.PI / 2, 0]} material={std(fanion, 0.8)}><planeGeometry args={[0.4, 0.2]} /></mesh>}
    </group>
  );
};

// ---------------------------------------------------------------- chevalier en volume (assis, repère du cheval)
const Chevalier3D: React.FC<{ camp: 'milan' | 'empire'; tabard?: string; lance?: boolean; levee?: number }> = ({ camp, tabard, lance = true, levee = 0 }) => {
  const tab = tabard ?? (camp === 'milan' ? '#F2EEE4' : '#E8B830');
  const maille = std('#8A8E98', 0.5, 0.5);
  return (
    <group>
      <mesh position={[0, 0.32, 0]} material={maille} castShadow><capsuleGeometry args={[0.19, 0.32, 4, 10]} /></mesh>
      <mesh position={[0, 0.3, 0]} scale={[1.08, 1, 1.12]} material={std(tab, 0.8)} castShadow><cylinderGeometry args={[0.2, 0.24, 0.5, 10]} /></mesh>
      {camp === 'milan' && <mesh position={[0, 0.32, 0.225]} material={std('#C8302A', 0.8)}><boxGeometry args={[0.09, 0.42, 0.01]} /></mesh>}
      <mesh position={[0, 0.72, 0]} material={maille} castShadow><sphereGeometry args={[0.15, 12, 10]} /></mesh>
      <mesh position={[0, 0.8, 0]} material={std('#A8ACB4', 0.35, 0.7)} castShadow><coneGeometry args={[0.16, 0.28, 10]} /></mesh>
      <mesh position={[0, 0.7, 0.15]} material={std('#A8ACB4', 0.35, 0.7)}><boxGeometry args={[0.03, 0.14, 0.02]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.3, -0.1, 0.1]} rotation={[0.5, 0, k * 0.1]} material={maille} castShadow><capsuleGeometry args={[0.075, 0.42, 4, 8]} /></mesh>)}
      {/* bouclier à gauche (-x), lance couchée à droite (+x) */}
      <mesh position={[-0.27, 0.3, 0.05]} rotation={[0, -Math.PI / 2 + 0.25, 0]} material={matBouclier(camp)} castShadow><planeGeometry args={[0.5, 0.75]} /></mesh>
      {lance && <LanceSimple at={[0.24, 0.32, 0.2]} rot={[0.06 - levee * 1.1, -0.04, 0]} L={3.6} fanion={camp === 'milan' ? '#C8302A' : '#1E1A1E'} />}
    </group>
  );
};

export type Camp = 'milan' | 'empire';
export const Cavalier: React.FC<{ at: V3; ry?: number; f: number; camp: Camp; tabard?: string; seed?: number; galop?: number; speed?: number; lance?: boolean; levee?: number; chute?: number; robe?: number }> = ({ at, ry = 0, f, camp, tabard, seed = 0, galop = 1, speed = 1, lance = true, levee = 0, chute = 0, robe }) => {
  const s = 0.72;
  const p = (f / 30) * Math.PI * 2 * 2.3 * speed + seed * 1.7;
  const bob = Math.abs(Math.sin(p)) * 0.16 * galop * s * (1 - chute);
  const m = MONTURES[(robe ?? Math.floor(seed * 7)) % 4];
  const roll = chute * 1.45;
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <group rotation={[0, 0, roll]} position={[chute * 0.9, 0, 0]}>
        <ChevalCourse at={[0, 0, 0]} s={s} f={f} m={m} seed={seed} galop={galop * (1 - chute)} speed={speed} nu />
        {/* tapis de selle aux couleurs du camp */}
        <mesh position={[0, 1.22 + bob, 0.04]} material={std(camp === 'milan' ? '#F2EEE4' : '#E8B830', 0.8)}><boxGeometry args={[0.66, 0.22, 0.62]} /></mesh>
      </group>
      <group position={[chute * 1.6, 1.32 + bob - chute * 1.1, 0.02]} rotation={[0, 0, chute * 1.3]}>
        <Chevalier3D camp={camp} tabard={tabard} lance={lance && chute <= 0} levee={levee} />
      </group>
    </group>
  );
};

// Escadron : rangées de cavaliers qui avancent vers +z local
export const Escadron: React.FC<{ at: V3; ry?: number; f: number; camp: Camp; rows: number; cols: number; dx?: number; dz?: number; v?: number; t0?: number; galop?: number; seed?: number; skip?: (r: number, c: number) => boolean; tabards?: string[] }> = ({ at, ry = 0, f, camp, rows, cols, dx = 1.9, dz = 3.4, v = 0, t0 = 0, galop = 1, seed = 1, skip, tabards }) => {
  const z = v * (f - t0) / 30;
  const list = [] as React.ReactNode[];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (skip?.(r, c)) continue;
      const jx = Math.sin(r * 12.9 + c * 78.2 + seed) * 0.35, jz = Math.sin(r * 39.3 + c * 11.1 + seed) * 0.8;
      const tb = tabards ? tabards[(r * cols + c) % tabards.length] : undefined;
      list.push(<Cavalier key={`${r}-${c}`} at={[(c - (cols - 1) / 2) * dx + jx, 0, -r * dz + jz + z]} f={f} camp={camp} tabard={tb} seed={r * 3.1 + c * 1.7 + seed} galop={galop} speed={0.9 + ((r + c) % 3) * 0.08} robe={(r + c * 2) % 4} />);
    }
  }
  return <group position={at} rotation={[0, ry, 0]}>{list}</group>;
};

// ---------------------------------------------------------------- fantassin milanais en volume (tourné vers +z local)
export const Fantassin: React.FC<{ at: V3; ry?: number; genou?: boolean; seed?: number; recul?: number; lance?: boolean }> = ({ at, ry = 0, genou = false, seed = 0, recul = 0, lance = true }) => {
  const dy = genou ? -0.5 : 0;
  const gamb = std(['#B8A888', '#A89878', '#9A8A70'][Math.abs(Math.round(seed * 3)) % 3], 0.9);
  return (
    <group position={[at[0], at[1], at[2]]} rotation={[0, ry, 0]}>
      <group position={[0, 0, -recul]}>
        {!genou && [-1, 1].map((k) => <mesh key={k} position={[k * 0.1, 0.4, 0]} material={std('#5A4A3A')} castShadow><capsuleGeometry args={[0.07, 0.6, 4, 8]} /></mesh>)}
        {genou && <mesh position={[0.1, 0.2, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={std('#5A4A3A')}><capsuleGeometry args={[0.07, 0.4, 4, 8]} /></mesh>}
        <mesh position={[0, 1.2 + dy, 0]} material={gamb} castShadow><capsuleGeometry args={[0.21, 0.42, 4, 10]} /></mesh>
        <mesh position={[0, 1.18 + dy, 0]} scale={[1.05, 1, 1.1]} material={std('#F2EEE4', 0.85)}><cylinderGeometry args={[0.21, 0.24, 0.55, 10]} /></mesh>
        <mesh position={[0, 1.66 + dy, 0]} material={std('#E8B898', 0.7)} castShadow><sphereGeometry args={[0.14, 12, 10]} /></mesh>
        <mesh position={[0, 1.75 + dy, 0]} material={std('#8A8E96', 0.4, 0.6)} castShadow><sphereGeometry args={[0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0, 1.72 + dy, 0]} material={std('#7A7E86', 0.4, 0.6)}><cylinderGeometry args={[0.27, 0.27, 0.02, 14]} /></mesh>
        {/* grand bouclier devant, lance entre les boucliers */}
        <mesh position={[0, 1.0 + dy, 0.3]} material={matBouclier('milan')} castShadow><planeGeometry args={[0.72, 1.08]} /></mesh>
        {lance && <LanceSimple at={[0.3, 1.15 + dy, 0.1]} rot={[0.12 + Math.sin(seed * 9) * 0.05, Math.sin(seed * 5) * 0.06, 0]} L={3.8} />}
      </group>
    </group>
  );
};

// Mur de boucliers : rangs en arc autour de `centre`, de l'angle a0 à a1 (radians, 0 = +z), tournés vers l'extérieur
export const Mur: React.FC<{ centre?: V3; r0: number; rangs?: number; a0: number; a1: number; pas?: number; recul?: (x: number, z: number) => number; exclude?: (x: number, z: number) => boolean }> = ({ centre = [0, 0, 0], r0, rangs = 3, a0, a1, pas = 0.78, recul, exclude }) => {
  const list = [] as React.ReactNode[];
  for (let k = 0; k < rangs; k++) {
    const r = r0 - k * 0.85;
    const n = Math.max(2, Math.round(((a1 - a0) * r) / pas));
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * (i + (k % 2) * 0.5)) / n;
      if (a > a1) continue;
      const x = centre[0] + Math.sin(a) * r, z = centre[2] + Math.cos(a) * r;
      if (exclude?.(x, z)) continue;
      list.push(<Fantassin key={`${k}-${i}`} at={[x, 0, z]} ry={a} genou={k === 0} seed={k * 7.3 + i * 1.9} recul={recul?.(x, z) ?? 0} />);
    }
  }
  return <>{list}</>;
};
