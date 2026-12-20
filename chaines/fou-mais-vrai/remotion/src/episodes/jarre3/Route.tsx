import React, { useMemo } from 'react';
import * as THREE from 'three';
import { cone, ellipsoid, sculptGeometry, smin, sphere, tube, unite } from '../../three/sculpt';
import { dirtTex, grassTex, rand } from '../../three/textures';
import { Ciel, Montagnes, Nuages, Rempart, TourPorte } from './Ville';

// La route qui mène à la porte de la capitale, au petit matin : champs, arbres, poussière.
// Le messager arrive au galop vers la caméra. Repère : la route suit l'axe z, la porte en z = -90.

// --- Cheval sculpté (corps, encolure, tête, crinière, queue) ; les jambes sont animées à part
const horseSDF = (x: number, y: number, z: number) => {
  const ax = Math.abs(x);
  const body = ellipsoid(x, y, z, [0, 1.35, 0], [0.42, 0.48, 1.05]);
  const chest = ellipsoid(x, y, z, [0, 1.4, 0.75], [0.4, 0.5, 0.42]);
  const rump = ellipsoid(x, y, z, [0, 1.42, -0.75], [0.44, 0.5, 0.45]);
  const neck = cone(x, y, z, [0, 1.6, 0.9], [0, 2.25, 1.35], 0.32, 0.2);
  const head = cone(x, y, z, [0, 2.3, 1.4], [0, 1.95, 1.95], 0.2, 0.13);
  const muzzle = ellipsoid(x, y, z, [0, 1.92, 1.98], [0.14, 0.13, 0.16]);
  const ears = cone(ax, y, z, [0.09, 2.42, 1.38], [0.12, 2.65, 1.3], 0.05, 0.01);
  const tail = tube(x, y, z, [[0, 1.6, -1.15], [0, 1.45, -1.45], [0, 1.0, -1.6], [0, 0.7, -1.55]], 0.11, 0.05);
  let d = unite(0.25, body, chest, rump);
  d = unite(0.12, d, neck, head, muzzle);
  d = smin(d, Math.min(ears, tail), 0.05);
  // naseaux et yeux creusés
  d = Math.max(d, -sphere(ax, y, z, [0.07, 1.93, 2.12], 0.035));
  return d;
};
const maneSDF = (x: number, y: number, z: number) => {
  let d = Infinity;
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const base: [number, number, number] = [0, 1.75 + t * 0.6, 0.95 + t * 0.4];
    d = Math.min(d, cone(x, y, z, base, [0, base[1] + 0.12, base[2] - 0.35], 0.09, 0.01));
  }
  return d;
};

const BROWN = new THREE.MeshStandardMaterial({ color: '#8a5530', roughness: 0.7 });
const DARK = new THREE.MeshStandardMaterial({ color: '#2a1a12', roughness: 0.8 });
const RED = new THREE.MeshStandardMaterial({ color: '#b5302a', roughness: 0.6 });
const GOLD = new THREE.MeshStandardMaterial({ color: '#c99a3a', metalness: 1, roughness: 0.35 });

// Jambe : cuisse puis canon, articulées ; `phase` en radians (galop)
const Leg: React.FC<{ x: number; z: number; phase: number; front: boolean }> = ({ x, z, phase, front }) => {
  const a = Math.sin(phase) * 0.7;
  const b = (front ? 0.5 : -0.4) + Math.cos(phase) * 0.6;
  return (
    <group position={[x, 1.15, z]} rotation={[a, 0, 0]}>
      <mesh position={[0, -0.32, 0]} material={BROWN}><capsuleGeometry args={[0.12, 0.45, 4, 10]} /></mesh>
      <group position={[0, -0.62, 0]} rotation={[b * (front ? -1 : 1), 0, 0]}>
        <mesh position={[0, -0.3, 0]} material={BROWN}><capsuleGeometry args={[0.07, 0.48, 4, 8]} /></mesh>
        <mesh position={[0, -0.6, 0.02]} material={DARK}><cylinderGeometry args={[0.09, 0.1, 0.12, 10]} /></mesh>
      </group>
    </group>
  );
};

export const Cheval: React.FC<{ frame: number; speed?: number }> = ({ frame, speed = 1 }) => {
  const body = useMemo(() => sculptGeometry('horse', horseSDF, 1.75, [0, 1.4, 0.2], 90), []);
  const mane = useMemo(() => sculptGeometry('horse-mane', maneSDF, 0.6, [0, 2.1, 1.0], 48), []);
  const p = (frame / 30) * Math.PI * 2 * 2.2 * speed;
  const pitch = Math.sin(p * 2) * 0.05;
  return (
    <group rotation={[pitch, 0, 0]} position={[0, Math.abs(Math.sin(p)) * 0.18, 0]}>
      <mesh geometry={body} material={BROWN} castShadow />
      <mesh geometry={mane} material={DARK} castShadow />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.11, 2.15, 1.62]} material={DARK}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
        </group>
      ))}
      {/* selle et tapis rouge */}
      <mesh position={[0, 1.86, 0.1]} material={RED}><boxGeometry args={[0.95, 0.06, 0.9]} /></mesh>
      <mesh position={[0, 1.95, 0.05]} material={DARK}><boxGeometry args={[0.6, 0.18, 0.6]} /></mesh>
      <mesh position={[0, 2.1, 1.6]} rotation={[0.9, 0, 0]} material={GOLD}><torusGeometry args={[0.16, 0.02, 6, 20]} /></mesh>
      <Leg x={0.24} z={0.75} phase={p} front />
      <Leg x={-0.24} z={0.75} phase={p + 0.5} front />
      <Leg x={0.24} z={-0.75} phase={p + Math.PI} front={false} />
      <Leg x={-0.24} z={-0.75} phase={p + Math.PI + 0.5} front={false} />
    </group>
  );
};

// --- Arbre (tronc + houppier en boules)
const Arbre: React.FC<{ x: number; z: number; s: number; seed: number }> = ({ x, z, s, seed }) => {
  const r = rand(seed);
  const blobs = Array.from({ length: 6 }, () => [(r() - 0.5) * 2.4, 3.6 + r() * 1.8, (r() - 0.5) * 2.4, 1.2 + r() * 0.8]);
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 1.6, 0]} material={DARK} castShadow><cylinderGeometry args={[0.18, 0.3, 3.2, 8]} /></mesh>
      {blobs.map(([bx, by, bz, br], i) => (
        <mesh key={i} position={[bx, by, bz]} castShadow>
          <icosahedronGeometry args={[br, 1]} />
          <meshStandardMaterial color={i % 2 ? '#3f7a34' : '#4f8f3e'} roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
};

// Étal de marché : planches, auvent de toile, paniers
const Etal: React.FC<{ x: number; z: number; color: string }> = ({ x, z, color }) => (
  <group position={[x, 0, z]} rotation={[0, x < 0 ? 0.3 : -0.3, 0]}>
    <mesh position={[0, 0.8, 0]} material={DARK} castShadow><boxGeometry args={[2.2, 0.1, 1]} /></mesh>
    {[-1, 1].map((s) => [-0.4, 0.4].map((dz) => <mesh key={`${s}${dz}`} position={[s * 1, 1.1, dz]} material={DARK}><cylinderGeometry args={[0.04, 0.04, 2.2, 6]} /></mesh>))}
    <mesh position={[0, 2.25, 0.1]} rotation={[0.25, 0, 0]}><boxGeometry args={[2.5, 0.05, 1.4]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
    {[-0.6, 0, 0.6].map((dx, i) => <mesh key={dx} position={[dx, 0.95, 0]}><cylinderGeometry args={[0.22, 0.16, 0.22, 12]} /><meshStandardMaterial color={['#c9a060', '#d8732a', '#7cbf52'][i]} roughness={0.9} /></mesh>)}
  </group>
);

// Nuage de poussière soulevé par les sabots
export const Poussiere: React.FC<{ x: number; z: number; frame: number; amount?: number }> = ({ x, z, frame, amount = 1 }) => (
  <group position={[x, 0, z]}>
    {Array.from({ length: 10 }, (_, i) => {
      const t = ((frame / 25 + i / 10) % 1);
      return (
        <mesh key={i} position={[Math.sin(i * 2.3) * (0.4 + t), 0.3 + t * 1.2, -t * 3.5]} scale={(0.4 + t * 1.4) * amount}>
          <sphereGeometry args={[0.6, 12, 10]} />
          <meshStandardMaterial color="#d8c39a" transparent opacity={0.45 * (1 - t)} depthWrite={false} roughness={1} />
        </mesh>
      );
    })}
  </group>
);

export const Route: React.FC<{ frame: number }> = ({ frame }) => {
  const grass = useMemo(() => new THREE.MeshStandardMaterial({ map: grassTex(), roughness: 1 }), []);
  const dirt = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtTex(), roughness: 1 }), []);
  const trees = useMemo(() => {
    const r = rand(77);
    return Array.from({ length: 26 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (7 + r() * 18), z: 10 - i * 4 - r() * 3, s: 0.8 + r() * 0.5, seed: i + 1 }));
  }, []);
  return (
    <group>
      <Ciel top="#f2a35a" mid="#ffd29a" horizon="#fff1d6" id="aube" />
      <fog attach="fog" args={['#f6d9b0', 30, 260]} />
      <hemisphereLight args={['#ffe0b0', '#6a5a3a', 0.9]} />
      <directionalLight position={[-40, 25, -80]} intensity={3} color="#ffd29a" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} />
      <mesh position={[-60, 45, -400]} material={new THREE.MeshBasicMaterial({ color: '#fff4d0', fog: false })}><circleGeometry args={[22, 40]} /></mesh>
      <Nuages y={70} z={-200} spread={400} color="#ffe6c8" />
      <Montagnes z={-320} spread={700} seed={5} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -100]} material={grass} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -40]} material={dirt} receiveShadow><planeGeometry args={[7, 140]} /></mesh>
      {trees.map((t, i) => <Arbre key={i} {...t} />)}
      {[[-4.6, -14], [4.8, -26], [-4.9, -38], [4.6, -52]].map(([x, z], i) => <Etal key={`e${i}`} x={x} z={z} color={['#c8281c', '#2f6b9a', '#d9a845', '#2f6b4f'][i]} />)}
      <Rempart x0={-120} x1={-9} z={-90} h={10} />
      <Rempart x0={9} x1={120} z={-90} h={10} />
      <TourPorte z={-90} scale={1.5} />
    </group>
  );
};
