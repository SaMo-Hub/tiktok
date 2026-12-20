import React, { useMemo } from 'react';
import * as THREE from 'three';
import { dirtTex, floorTex, rand, stoneTex } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../boulets3/objets';
import { ChineseRoof, Ciel, Montagnes, Nuages, TourPorte } from '../jarre3/Ville';
import { Bougie } from '../truie3/Decors';
import { Bouclier, Lance, Lattes, Pinceau } from './objets';

// Décors de l'épisode 20 (la lance et le bouclier). Unités : mètres, y en haut.
// - Marche : rue de marché d'une ville du royaume de Chu (IIIᵉ s. av. J.-C.), le long de z, de z = +6 vers
//   z = -34 (porte de la ville au fond). Maisons à murs de pisé et toits de tuiles relevés de part et d'autre
//   (|x| > 4,2), étals sur les côtés (|x| ≈ 2,8), et au milieu l'étal du marchand d'armes (ETAL) : table à nappe
//   rouge, râtelier de lances et de boucliers derrière lui, bannière « 矛 盾 ». `stock` : lances et boucliers
//   exposés ; `ambiance` : 'jour' | 'soir'. Le marchand se place en MARCHAND (derrière la table),
//   la foule devant, sur les côtés (FOULE), le passant en PASSANT.
// - Cabinet : cabinet de lettré de Han Fei, de nuit : bureau haut (BUREAU, plateau à BUREAU_Y), lattes de
//   bambou, bougies, mur de fond à fenêtre ajourée, rouleaux sur étagère.

export const ETAL: V3 = [0, 0, -2];
export const TABLE_Y = 0.86;
export const MARCHAND: V3 = [0, 0, -2.55];
export const PASSANT: V3 = [1.05, 0, 0.35];
export const FOULE: V3[] = [[-1.25, 0, -0.55], [-0.6, 0, 0.45], [1.6, 0, -0.5], [-1.75, 0, 0.6], [2.0, 0, 0.7]];

const PISE = new THREE.MeshStandardMaterial({ color: '#d8c49a', roughness: 0.95 });
const BOIS = new THREE.MeshStandardMaterial({ color: '#5a3420', roughness: 0.75 });
const ROUGE = new THREE.MeshStandardMaterial({ color: '#a8261c', roughness: 0.6 });
const NAPPE = new THREE.MeshStandardMaterial({ color: '#b8301e', roughness: 0.85 });

const banTex = () => canvasTex('lance-banniere', 256, 768, (g) => {
  g.fillStyle = '#E8D8A8'; g.fillRect(0, 0, 256, 768);
  g.strokeStyle = '#a8261c'; g.lineWidth = 16; g.strokeRect(12, 12, 232, 744);
  g.fillStyle = '#1a120c'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 190px "PingFang SC", "Hiragino Sans GB", serif';
  g.fillText('矛', 128, 230); g.fillText('盾', 128, 540);
});
const latticeTex = () => canvasTex('lance-treillis', 256, 256, (g) => {
  g.fillStyle = '#1a2a4a'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#6a3a22'; g.lineWidth = 14;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); }
  g.lineWidth = 8;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.strokeRect(i * 64 + 18, j * 64 + 18, 28, 28); }
});

// Maison de rue : murs de pisé, poteaux et porte de bois, toit de tuiles relevé. Façade vers -x si side = 1.
const Maison: React.FC<{ x: number; z: number; side: 1 | -1; len: number; h: number; seed: number; lanterne?: boolean }> = ({ x, z, side, len, h, seed, lanterne }) => {
  const r = rand(seed);
  const roof = ['#3a4a5a', '#4a3a32', '#34505a'][Math.floor(r() * 3)];
  const fx = -side * 1.6; // façade (côté rue)
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]} material={PISE} castShadow receiveShadow><boxGeometry args={[3.2, h, len]} /></mesh>
      {[-len / 2 + 0.1, len / 2 - 0.1].map((dz) => <mesh key={dz} position={[fx, h / 2, dz]} material={BOIS}><boxGeometry args={[0.16, h, 0.16]} /></mesh>)}
      <mesh position={[fx, h - 0.1, 0]} material={BOIS}><boxGeometry args={[0.16, 0.18, len]} /></mesh>
      <mesh position={[fx - side * 0.01, 1.0, -len * 0.2]} material={BOIS}><boxGeometry args={[0.06, 2.0, 1.1]} /></mesh>
      <mesh position={[fx - side * 0.01, 1.6, len * 0.25]}><boxGeometry args={[0.04, 0.8, 0.9]} /><meshStandardMaterial map={latticeTex()} roughness={0.8} /></mesh>
      <group rotation={[0, Math.PI / 2, 0]}><ChineseRoof w={len - 0.6} d={3.0} h={0.9} y={h} color={roof} /></group>
      {lanterne && [-1, 1].map((k) => (
        <group key={k} position={[fx - side * 0.35, h - 0.55, k * len * 0.32]}>
          <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.005, 0.005, 0.3, 4]} /><meshStandardMaterial color="#222" /></mesh>
          <mesh scale={[1, 1.15, 1]}><sphereGeometry args={[0.17, 14, 10]} /><meshStandardMaterial color="#e83a22" emissive="#ff4a20" emissiveIntensity={0.35} roughness={0.7} /></mesh>
          <mesh position={[0, -0.2, 0]}><cylinderGeometry args={[0.06, 0.06, 0.05, 8]} /><meshStandardMaterial color="#c99a3a" /></mesh>
        </group>
      ))}
    </group>
  );
};

// Étal de légumes, de poteries ou de tissus (sur les côtés de la rue)
const Etal: React.FC<{ at: V3; ry: number; color: string; seed: number }> = ({ at, ry, color, seed }) => {
  const r = rand(seed);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 0.78, 0]} material={BOIS} castShadow><boxGeometry args={[1.8, 0.08, 0.8]} /></mesh>
      {[-0.8, 0.8].map((x) => [-0.32, 0.32].map((z) => <mesh key={`${x}${z}`} position={[x, 1.05, z]} material={BOIS}><cylinderGeometry args={[0.035, 0.035, 2.1, 6]} /></mesh>))}
      <mesh position={[0, 2.12, 0.08]} rotation={[0.22, 0, 0]} castShadow><boxGeometry args={[2.1, 0.04, 1.2]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>
      {[-0.55, 0, 0.55].map((x, i) => (
        <mesh key={x} position={[x, 0.93, 0]} castShadow>
          {i === 1 ? <sphereGeometry args={[0.16, 12, 8]} /> : <cylinderGeometry args={[0.2, 0.15, 0.22, 12]} />}
          <meshStandardMaterial color={['#c9a060', '#a85a32', '#7cbf52', '#d8732a', '#e8d8b8'][Math.floor(r() * 5)]} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};

export type Ambiance = 'jour' | 'soir';
const AMB: Record<Ambiance, { sky: [string, string, string]; sun: V3; color: string; i: number; hemi: [string, string, number]; fog: string }> = {
  jour: { sky: ['#3f7fd0', '#8ec1ef', '#eef4f7'], sun: [6, 12, 7], color: '#fff2d8', i: 2.6, hemi: ['#d8ecff', '#a08a6a', 0.9], fog: '#cfe0ec' },
  soir: { sky: ['#3a3a7a', '#e8946a', '#ffd6a0'], sun: [-8, 4, -10], color: '#ffb070', i: 2.2, hemi: ['#ffc8a0', '#5a4050', 0.8], fog: '#f0b890' },
};

export const Marche: React.FC<{ frame: number; stock?: boolean; ambiance?: Ambiance }> = ({ frame, stock = true, ambiance = 'jour' }) => {
  const A = AMB[ambiance];
  const ground = useMemo(() => {
    const t = dirtTex().clone();
    t.repeat.set(10, 30);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
  }, []);
  const maisons = useMemo(() => {
    const out: { x: number; z: number; side: 1 | -1; len: number; h: number; seed: number; lanterne: boolean }[] = [];
    for (const side of [-1, 1] as const) {
      let z = 6;
      let k = 0;
      while (z > -30) {
        const len = 4 + ((k * 7 + (side > 0 ? 3 : 0)) % 3) * 0.8;
        out.push({ x: side * 5.9, z: z - len / 2, side, len: len - 0.2, h: 2.8 + (k % 2) * 0.6, seed: k * 3 + (side > 0 ? 1 : 2), lanterne: k % 2 === 0 });
        z -= len;
        k++;
      }
    }
    return out;
  }, []);
  return (
    <group>
      <Ciel top={A.sky[0]} mid={A.sky[1]} horizon={A.sky[2]} id={'lance-' + ambiance} />
      <fog attach="fog" args={[A.fog, 30, 380]} />
      <hemisphereLight args={A.hemi} />
      <directionalLight position={A.sun} intensity={A.i} color={A.color} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0004} />
      <Nuages y={70} z={-160} spread={360} color={ambiance === 'soir' ? '#ffd8b8' : '#ffffff'} />
      <Montagnes z={-300} spread={700} seed={5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12]} material={ground} receiveShadow><planeGeometry args={[60, 120]} /></mesh>
      {maisons.map((m, i) => <Maison key={i} {...m} />)}
      <TourPorte z={-38} scale={0.75} />
      <mesh position={[-9, 3, -38]} material={PISE}><boxGeometry args={[8, 6, 3]} /></mesh>
      <mesh position={[9, 3, -38]} material={PISE}><boxGeometry args={[8, 6, 3]} /></mesh>
      {/* étals des autres marchands */}
      <Etal at={[-2.9, 0, -5.5]} ry={0.35} color="#3a6a9a" seed={1} />
      <Etal at={[2.9, 0, -7]} ry={-0.35} color="#d8b03a" seed={2} />
      <Etal at={[-2.9, 0, -11]} ry={0.3} color="#5a8a4a" seed={3} />
      <Etal at={[2.9, 0, -14]} ry={-0.3} color="#8a3a6a" seed={4} />
      <Etal at={[-2.9, 0, -18]} ry={0.3} color="#c86a2a" seed={5} />
      {/* l'étal du marchand d'armes */}
      <group position={ETAL}>
        <mesh position={[0, TABLE_Y - 0.04, 0]} material={BOIS} castShadow receiveShadow><boxGeometry args={[1.9, 0.08, 0.75]} /></mesh>
        <mesh position={[0, TABLE_Y / 2 - 0.02, 0.38]} material={NAPPE}><boxGeometry args={[1.94, TABLE_Y - 0.06, 0.02]} /></mesh>
        {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, TABLE_Y / 2 - 0.02, 0]} material={NAPPE}><boxGeometry args={[0.02, TABLE_Y - 0.06, 0.76]} /></mesh>)}
        {/* râtelier derrière le marchand */}
        <mesh position={[0, 1.15, -1.25]} material={BOIS}><boxGeometry args={[2.4, 0.08, 0.1]} /></mesh>
        <mesh position={[0, 0.35, -1.25]} material={BOIS}><boxGeometry args={[2.4, 0.08, 0.1]} /></mesh>
        {[-1.15, 1.15].map((x) => <mesh key={x} position={[x, 1.0, -1.25]} material={BOIS}><boxGeometry args={[0.1, 2.0, 0.1]} /></mesh>)}
        {stock && [-0.95, -0.7, 0.7, 0.95].map((x, i) => <Lance key={x} at={[x, 0.02, -1.32]} rot={[0.04, 0, (i - 1.5) * 0.02]} L={2.5} frame={frame + i * 7} />)}
        {stock && [-0.32, 0.32].map((x) => <Bouclier key={x} at={[x, 0.66, -1.18]} rot={[-0.08, 0, 0]} s={1.05} />)}
        {/* bannière « 矛 盾 » */}
        <mesh position={[1.25, 1.6, -0.4]} material={BOIS}><cylinderGeometry args={[0.035, 0.04, 3.2, 8]} /></mesh>
        <mesh position={[1.25, 2.95, -0.2]} material={BOIS}><boxGeometry args={[0.04, 0.04, 0.5]} /></mesh>
        <mesh position={[1.26, 2.25, -0.2]} rotation={[0, -Math.PI / 2 + 0.25 + Math.sin(frame / 20) * 0.05, 0]}><planeGeometry args={[0.42, 1.3]} /><meshStandardMaterial map={banTex()} side={THREE.DoubleSide} roughness={0.8} /></mesh>
        {/* auvent */}
        {[-1.05, 1.05].map((x) => [-0.45, -1.4].map((z) => <mesh key={`${x}${z}`} position={[x, 1.2, z]} material={BOIS}><cylinderGeometry args={[0.04, 0.04, 2.4, 6]} /></mesh>))}
        <mesh position={[0, 2.45, -0.9]} rotation={[0.18, 0, 0]} material={ROUGE} castShadow><boxGeometry args={[2.4, 0.04, 1.5]} /></mesh>
      </group>
    </group>
  );
};

// --- Cabinet de lettré (Han Fei), de nuit
export const BUREAU: V3 = [0, 0, -1.3];
export const BUREAU_Y = 0.86;
export const LETTRE: V3 = [0, 0, -1.85];
export const Cabinet: React.FC<{ frame: number; n?: number }> = ({ frame, n = 0.6 }) => {
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.7 }), []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: stoneTex('lance-mur', [206, 186, 150]), roughness: 0.95 }), []);
  return (
    <group>
      <hemisphereLight args={['#6a7ab0', '#2a1a12', 0.55]} />
      <directionalLight position={[2, 5, 4]} intensity={0.9} color="#a8b8ff" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[0.5, 1.4, -1.0]} intensity={3.5} distance={6} decay={2} color="#ffb860" castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[8, 8]} /></mesh>
      <mesh position={[0, 2, -3]} material={wall} receiveShadow><boxGeometry args={[8, 4, 0.2]} /></mesh>
      <mesh position={[-3.2, 2, 0]} material={wall}><boxGeometry args={[0.2, 4, 8]} /></mesh>
      <mesh position={[3.2, 2, 0]} material={wall}><boxGeometry args={[0.2, 4, 8]} /></mesh>
      {/* fenêtre ajourée, nuit derrière */}
      <mesh position={[1.4, 1.9, -2.88]}><planeGeometry args={[1.2, 1.2]} /><meshStandardMaterial map={latticeTex()} emissive="#24345a" emissiveIntensity={0.4} /></mesh>
      {[-1.6, 1.6].map((x) => <mesh key={x} position={[x, 2, -2.8]} material={BOIS}><boxGeometry args={[0.18, 4, 0.18]} /></mesh>)}
      <mesh position={[0, 3.3, -2.8]} material={BOIS}><boxGeometry args={[6.4, 0.2, 0.2]} /></mesh>
      {/* étagère à rouleaux */}
      <group position={[-1.7, 0, -2.6]}>
        {[0.6, 1.2, 1.8].map((y) => <mesh key={y} position={[0, y, 0]} material={BOIS}><boxGeometry args={[1.4, 0.05, 0.4]} /></mesh>)}
        {[0.6, 1.2, 1.8].map((y, j) => [-0.5, -0.25, 0, 0.25, 0.5].map((x, i) => (
          <mesh key={`${y}${x}`} position={[x, y + 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.32, 10]} /><meshStandardMaterial color={(i + j) % 2 ? '#c8b07a' : '#b89a62'} roughness={0.8} /></mesh>
        )))}
      </group>
      {/* bureau haut, lattes, pinceau, encrier, bougies */}
      <group position={BUREAU}>
        <mesh position={[0, BUREAU_Y - 0.03, 0]} material={BOIS} castShadow receiveShadow><boxGeometry args={[1.4, 0.06, 0.7]} /></mesh>
        {[-0.62, 0.62].map((x) => [-0.28, 0.28].map((z) => <mesh key={`${x}${z}`} position={[x, (BUREAU_Y - 0.06) / 2, z]} material={BOIS}><boxGeometry args={[0.07, BUREAU_Y - 0.06, 0.07]} /></mesh>))}
        <Lattes at={[-0.05, BUREAU_Y, 0.05]} n={n} s={1.1} />
        <Pinceau at={[0.48, BUREAU_Y + 0.02, 0.12]} rot={[Math.PI / 2 - 0.2, 0, 0.6]} s={1.2} />
        <mesh position={[0.45, BUREAU_Y + 0.02, -0.15]}><cylinderGeometry args={[0.05, 0.05, 0.03, 12]} /><meshStandardMaterial color="#111" /></mesh>
        <Bougie at={[-0.55, BUREAU_Y, -0.2]} f={frame} light={0} />
        <Bougie at={[0.58, BUREAU_Y, -0.22]} f={frame} light={0} />
      </group>
    </group>
  );
};
