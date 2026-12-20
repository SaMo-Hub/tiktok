import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Cloche } from './objets';

// Un ring de boxe américain des années 1890 : estrade en toile, cordes, poteaux, lampes suspendues dans la
// fumée, foule en gradins tout autour, table du chronométreur avec sa cloche.
// Unités : mètres. Ring centré en (0 ; 0), plancher en y = RING_Y, côté 5,4 m (x, z ∈ [-2,7 ; 2,7]).
//   table du chronométreur au bord du ring, côté +x : (3,4 ; 0 ; 0,8) ; cloche en BELL

export const RING_Y = 0.9;
export const HALF = 2.7;
export const TABLE: V3 = [3.4, 0, 0.8];
export const BELL: V3 = [3.4, 1.38, 0.55];

const toileTex = () => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, 512, 512);
  const r = rand(4);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(90,70,40,${r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 3, 3); }
  for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(120,80,40,${0.06 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 60, 20 + r() * 40, r() * 3, 0, 6.3); g.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Foule en gradins : corps, têtes, chapeaux (instances)
const Foule: React.FC<{ frame: number }> = ({ frame }) => {
  const people = useMemo(() => {
    const r = rand(17);
    const out: { x: number; y: number; z: number; c: number; hat: boolean; p: number }[] = [];
    for (let row = 0; row < 7; row++) {
      const d = HALF + 1.6 + row * 0.85, y = row * 0.45;
      for (let a = 0; a < Math.PI * 2; a += 0.55 / (d * 0.5)) {
        const x = Math.cos(a) * d * 1.05, z = Math.sin(a) * d;
        if (x > HALF + 0.3 && Math.abs(z - TABLE[2]) < 1.2 && row < 2) continue; // table du chronométreur
        if (z > HALF && Math.abs(x) < 2.2 && row < 2) continue; // allée devant la caméra
        out.push({ x, y, z, c: Math.floor(r() * 4), hat: r() < 0.8, p: r() * 6 });
      }
    }
    return out;
  }, []);
  const geos = useMemo(() => ({ body: new THREE.CapsuleGeometry(0.22, 0.4, 4, 10), head: new THREE.SphereGeometry(0.14, 14, 10), hat: new THREE.CylinderGeometry(0.12, 0.13, 0.2, 12) }), []);
  const mats = useMemo(() => ({
    body: ['#3a3040', '#4a3a2a', '#2a3448', '#5a4a3a'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })),
    head: new THREE.MeshStandardMaterial({ color: '#9a8478', roughness: 0.9 }),
    hat: new THREE.MeshStandardMaterial({ color: '#1e1a1a', roughness: 0.8 }),
  }), []);
  const sets = useMemo(() => {
    const body: THREE.Matrix4[][] = [[], [], [], []], head: THREE.Matrix4[] = [], hat: THREE.Matrix4[] = [];
    for (const q of people) {
      const jump = Math.max(0, Math.sin(frame / 4 + q.p * 3)) * 0.08; // la foule s'agite
      const m = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z);
      body[q.c].push(m(q.x, q.y + 0.45 + jump, q.z));
      head.push(m(q.x, q.y + 1.0 + jump, q.z));
      if (q.hat) hat.push(m(q.x, q.y + 1.2 + jump, q.z));
    }
    return { body, head, hat };
  }, [people, frame]);
  return (
    <>
      {sets.body.map((m, i) => <Instanced key={i} geo={geos.body} mat={mats.body[i]} mats={m} />)}
      <Instanced geo={geos.head} mat={mats.head} mats={sets.head} />
      <Instanced geo={geos.hat} mat={mats.hat} mats={sets.hat} />
    </>
  );
};

// Gradins sous la foule
const Gradins: React.FC = () => (
  <>
    {Array.from({ length: 7 }, (_, row) => {
      const d = HALF + 1.6 + row * 0.85;
      return (
        <mesh key={row} position={[0, row * 0.45 - 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.05, 1, 1]}>
          <ringGeometry args={[d - 0.45, d + 0.45, 48]} />
          <meshStandardMaterial color="#4a3020" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      );
    })}
  </>
);

// Cône de lumière dans la fumée
const Cone: React.FC<{ at: V3; r: number; h: number; k?: number }> = ({ at, r, h, k = 1 }) => (
  <mesh position={[at[0], at[1] - h / 2, at[2]]}>
    <cylinderGeometry args={[0.15, r, h, 24, 1, true]} />
    <meshBasicMaterial color="#ffd9a0" transparent opacity={0.06 * k} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
  </mesh>
);

export const Ring: React.FC<{ frame: number; bellSwing?: number }> = ({ frame, bellSwing = 0 }) => {
  const mats = useMemo(() => ({
    toile: new THREE.MeshStandardMaterial({ map: toileTex(), roughness: 0.95 }),
    apron: new THREE.MeshStandardMaterial({ color: '#7a1e1e', roughness: 0.8 }),
    post: new THREE.MeshStandardMaterial({ color: '#d8c8a0', roughness: 0.5 }),
    rope: new THREE.MeshStandardMaterial({ color: '#efe6d0', roughness: 0.7 }),
    floor: new THREE.MeshStandardMaterial({ color: '#2a2018', roughness: 1 }),
    wall: new THREE.MeshStandardMaterial({ color: '#2a2228', roughness: 1, side: THREE.DoubleSide }),
    wood: new THREE.MeshStandardMaterial({ color: '#5a3420', roughness: 0.6 }),
    iron: new THREE.MeshStandardMaterial({ color: '#2a2a2e', metalness: 0.6, roughness: 0.5 }),
    lamp: new THREE.MeshBasicMaterial({ color: '#ffe2a0', toneMapped: false }),
  }), []);
  const flick = 1 + Math.sin(frame * 0.7) * 0.03;
  return (
    <group>
      <fog attach="fog" args={['#2a1e18', 4, 15]} />
      <hemisphereLight args={['#ffd8a8', '#1a1010', 0.45]} />
      <directionalLight position={[2, 9, 3]} intensity={1.4} color="#ffdcae" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0005} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.floor} receiveShadow><planeGeometry args={[40, 40]} /></mesh>
      <mesh position={[0, 6, 0]}><cylinderGeometry args={[14, 14, 12, 32, 1, true]} /><meshStandardMaterial color="#1e1a1e" side={THREE.BackSide} /></mesh>
      <Gradins />
      <Foule frame={frame} />
      {/* estrade, toile, jupe rouge */}
      <mesh position={[0, RING_Y / 2, 0]} material={mats.apron} castShadow receiveShadow><boxGeometry args={[HALF * 2 + 0.4, RING_Y, HALF * 2 + 0.4]} /></mesh>
      <mesh position={[0, RING_Y + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.toile} receiveShadow><planeGeometry args={[HALF * 2 + 0.4, HALF * 2 + 0.4]} /></mesh>
      {/* poteaux et cordes */}
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => (
        <mesh key={`${a}${b}`} position={[a * HALF, RING_Y + 0.65, b * HALF]} material={mats.post} castShadow><cylinderGeometry args={[0.07, 0.08, 1.3, 12]} /></mesh>
      ))}
      {[0.45, 0.8, 1.15].map((h) => (
        <group key={h}>
          {[-1, 1].map((s) => <mesh key={`x${s}`} position={[0, RING_Y + h, s * HALF]} rotation={[0, 0, Math.PI / 2]} material={mats.rope}><cylinderGeometry args={[0.025, 0.025, HALF * 2, 8]} /></mesh>)}
          {[-1, 1].map((s) => <mesh key={`z${s}`} position={[s * HALF, RING_Y + h, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.rope}><cylinderGeometry args={[0.025, 0.025, HALF * 2, 8]} /></mesh>)}
        </group>
      ))}
      {/* lampes suspendues au-dessus du ring */}
      {[[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 4.4, z]}>
          <mesh position={[0, 0.8, 0]} material={mats.iron}><cylinderGeometry args={[0.01, 0.01, 1.6, 4]} /></mesh>
          <mesh material={mats.iron}><coneGeometry args={[0.35, 0.25, 16, 1, true]} /></mesh>
          <mesh position={[0, -0.08, 0]} material={mats.lamp}><sphereGeometry args={[0.12, 12, 8]} /></mesh>
          <Cone at={[0, -0.1, 0]} r={1.4} h={3.4} />
        </group>
      ))}
      <pointLight position={[0, 4, 0]} intensity={18 * flick} distance={12} decay={2} color="#ffcf8a" />
      {/* table du chronométreur et sa cloche */}
      <group position={TABLE}>
        <mesh position={[0, 0.74, 0]} material={mats.wood} castShadow><boxGeometry args={[0.8, 0.05, 1.2]} /></mesh>
        {[[-0.35, -0.55], [0.35, -0.55], [-0.35, 0.55], [0.35, 0.55]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.37, z]} material={mats.wood}><boxGeometry args={[0.05, 0.74, 0.05]} /></mesh>)}
        <mesh position={[0, 1.08, -0.25]} material={mats.iron}><boxGeometry args={[0.04, 0.62, 0.04]} /></mesh>
        <mesh position={[0, 1.38, -0.12]} material={mats.iron}><boxGeometry args={[0.04, 0.04, 0.3]} /></mesh>
      </group>
      <Cloche at={[BELL[0], BELL[1] + 0.02, BELL[2] + 0.1]} swing={bellSwing} s={1.8} />
    </group>
  );
};
