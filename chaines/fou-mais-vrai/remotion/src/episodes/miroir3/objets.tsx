import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';
import { NOINK } from '../../lib/ink';
import { cone, ellipsoid, sculptGeometry, smin, sphere, tube, unite } from '../../three/sculpt';
import { canvasTex } from '../hasard3/Decors';

// Objets de l'épisode 23 (le miroir des courses). Unités : mètres.

const noink = (o: THREE.Object3D) => o.layers.set(NOINK);

// ---------------------------------------------------------------- éclat de lumière (étoile à branches, additive)
const etoileTex = () => canvasTex('miroir-etoile', 256, 256, (g) => {
  const c = 128;
  const rg = g.createRadialGradient(c, c, 0, c, c, 128);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.12, 'rgba(255,250,220,0.95)');
  rg.addColorStop(0.35, 'rgba(255,230,150,0.35)');
  rg.addColorStop(1, 'rgba(255,220,120,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = 'lighter';
  for (const [w, a] of [[128, 0], [128, Math.PI / 2], [80, Math.PI / 4], [80, -Math.PI / 4]] as [number, number][]) {
    g.save(); g.translate(c, c); g.rotate(a);
    const lg = g.createLinearGradient(-w, 0, w, 0);
    lg.addColorStop(0, 'rgba(255,240,200,0)'); lg.addColorStop(0.5, 'rgba(255,255,240,0.95)'); lg.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = lg; g.fillRect(-w, -3, w * 2, 6);
    g.restore();
  }
});
export const Eclat: React.FC<{ at: V3; s?: number; k?: number; rot?: number; color?: string }> = ({ at, s = 1, k = 1, rot = 0, color = '#ffffff' }) => {
  const mat = useMemo(() => new THREE.SpriteMaterial({ map: etoileTex(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, fog: false }), [color]);
  mat.opacity = Math.max(0, Math.min(1, k));
  mat.rotation = rot;
  if (k <= 0.01) return null;
  return <sprite position={at} scale={[s, s, s]} material={mat} onUpdate={noink} />;
};

// Rayon de lumière entre deux points (cône très fin, additif)
export const Rayon: React.FC<{ a: V3; b: V3; k?: number; r0?: number; r1?: number; color?: string }> = ({ a, b, k = 1, r0 = 0.03, r1 = 0.6, color = '#FFF2C0' }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), [color]);
  mat.opacity = 0.7 * Math.max(0, Math.min(1, k));
  if (k <= 0.01) return null;
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const mid = va.clone().add(vb).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={q} material={mat} onUpdate={noink}>
      <cylinderGeometry args={[r1, r0, L, 16, 1, true]} />
    </mesh>
  );
};

// ---------------------------------------------------------------- miroir de poche (face vers +z local), poignée vers -y
export const Miroir: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; flash?: number }> = ({ at, rot = [0, 0, 0], s = 1, flash = 0 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 0.014, 28]} /><meshStandardMaterial color="#B8862E" metalness={0.8} roughness={0.3} /></mesh>
    <mesh position={[0, 0, 0.008]}><circleGeometry args={[0.058, 28]} /><meshStandardMaterial color="#DCE8F4" metalness={1} roughness={0.05} emissive="#FFF6D8" emissiveIntensity={0.15 + flash * 2.5} /></mesh>
    <mesh position={[0, -0.12, 0]} castShadow><cylinderGeometry args={[0.012, 0.015, 0.12, 10]} /><meshStandardMaterial color="#B8862E" metalness={0.8} roughness={0.3} /></mesh>
  </group>
);

// ---------------------------------------------------------------- pigeon voyageur (bec vers +z local), billet à la patte
const pigeonSDF = (x: number, y: number, z: number) => {
  const body = ellipsoid(x, y, z, [0, 0.1, 0], [0.075, 0.07, 0.13]);
  const chest = ellipsoid(x, y, z, [0, 0.11, 0.06], [0.07, 0.075, 0.08]);
  const head = sphere(x, y, z, [0, 0.2, 0.12], 0.045);
  const beak = cone(x, y, z, [0, 0.195, 0.16], [0, 0.19, 0.2], 0.012, 0.003);
  const tail = cone(x, y, z, [0, 0.11, -0.1], [0, 0.09, -0.22], 0.04, 0.05);
  return smin(unite(0.05, body, chest, head), Math.min(beak, tail), 0.02);
};
export const Pigeon: React.FC<{ at: V3; ry?: number; s?: number; flap?: number; f?: number; billet?: boolean }> = ({ at, ry = 0, s = 1, flap = 0, f = 0, billet = true }) => {
  const geo = useMemo(() => sculptGeometry('pigeon', pigeonSDF, 0.3, [0, 0.12, 0], 56), []);
  const a = flap ? Math.sin(f * 1.4) * 0.9 * flap : 0.1;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh geometry={geo} castShadow><meshStandardMaterial color="#8A90A0" roughness={0.8} /></mesh>
      <mesh position={[0, 0.17, 0.09]}><sphereGeometry args={[0.04, 12, 10]} /><meshStandardMaterial color="#5A7A7A" roughness={0.6} metalness={0.3} /></mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 0.065, 0.13, -0.01]} rotation={[0, 0, sd * a]} castShadow>
          <boxGeometry args={[0.012, 0.06, 0.2]} /><meshStandardMaterial color="#6A7080" roughness={0.8} />
        </mesh>
      ))}
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.025, 0.205, 0.155]}><sphereGeometry args={[0.009, 8, 6]} /><meshBasicMaterial color="#1a1010" /></mesh>)}
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.03, 0.02, 0.01]}><cylinderGeometry args={[0.006, 0.006, 0.05, 6]} /><meshStandardMaterial color="#C85A4A" /></mesh>)}
      {billet && <mesh position={[0.03, 0.035, 0.01]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 0.05, 10]} /><meshStandardMaterial color="#F4EEDC" /></mesh>}
    </group>
  );
};

// ---------------------------------------------------------------- manipulateur télégraphique (bouton vers +z local)
export const Manipulateur: React.FC<{ at: V3; ry?: number; s?: number; down?: number }> = ({ at, ry = 0, s = 1, down = 0 }) => (
  <group position={at} rotation={[0, ry, 0]} scale={s}>
    <mesh position={[0, 0.012, 0]} castShadow><boxGeometry args={[0.12, 0.024, 0.2]} /><meshStandardMaterial color="#6A3A1E" roughness={0.6} /></mesh>
    <mesh position={[0, 0.04, -0.04]}><boxGeometry args={[0.03, 0.03, 0.03]} /><meshStandardMaterial color="#C89A3A" metalness={0.8} roughness={0.3} /></mesh>
    <group position={[0, 0.055, -0.04]} rotation={[-0.06 - down * 0.08, 0, 0]}>
      <mesh position={[0, 0, 0.07]}><boxGeometry args={[0.014, 0.012, 0.16]} /><meshStandardMaterial color="#C89A3A" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[0, 0.012, 0.14]}><cylinderGeometry args={[0.022, 0.022, 0.014, 18]} /><meshStandardMaterial color="#141010" roughness={0.4} /></mesh>
    </group>
  </group>
);

// ---------------------------------------------------------------- drapeau sur une hampe (tenu à la main), ondule
export const Drapeau: React.FC<{ at: V3; ry?: number; s?: number; color: string; f: number; tilt?: number }> = ({ at, ry = 0, s = 1, color, f, tilt = 0 }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(0.5, 0.34, 12, 4), []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const base = useMemo(() => Float32Array.from(pos.array as Float32Array), [pos]);
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3] + 0.25;
    pos.setZ(i, Math.sin(x * 9 - f * 0.5) * 0.04 * x * 2);
  }
  pos.needsUpdate = true;
  return (
    <group position={at} rotation={[0, ry, tilt]} scale={s}>
      <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.012, 0.012, 0.9, 8]} /><meshStandardMaterial color="#6A4A2A" /></mesh>
      <mesh geometry={geo} position={[0.26, 0.72, 0]}><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.8} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- parapluie / ombrelle (ouvert, manche vers -y)
export const Parapluie: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; color: string }> = ({ at, rot = [0, 0, 0], s = 1, color }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0, 0.42, 0]}><cylinderGeometry args={[0.01, 0.01, 0.84, 8]} /><meshStandardMaterial color="#3A2A1A" /></mesh>
    <mesh position={[0, 0.78, 0]} castShadow><coneGeometry args={[0.48, 0.2, 8, 1, true]} /><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.7} /></mesh>
    <mesh position={[0, 0.9, 0]}><sphereGeometry args={[0.02, 8, 6]} /><meshStandardMaterial color="#C89A3A" /></mesh>
  </group>
);

// ---------------------------------------------------------------- lampe électrique au sommet du haut-de-forme
export const Ampoule: React.FC<{ at: V3; on: number }> = ({ at, on }) => (
  <group position={at}>
    <mesh><sphereGeometry args={[0.035, 16, 12]} /><meshStandardMaterial color="#FFF4C0" emissive="#FFE070" emissiveIntensity={0.2 + on * 3} roughness={0.2} /></mesh>
    {on > 0.05 && <pointLight intensity={on * 1.2} distance={2.2} color="#FFE8A0" />}
    <Eclat at={[0, 0, 0.02]} s={0.9 * on} k={on} />
  </group>
);

// ---------------------------------------------------------------- pince coupante (fils), à la main
export const Pince: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; open?: number }> = ({ at, rot = [0, 0, 0], s = 1, open = 0 }) => (
  <group position={at} rotation={rot} scale={s}>
    {[-1, 1].map((sd) => (
      <group key={sd} rotation={[0, 0, sd * (0.08 + open * 0.25)]}>
        <mesh position={[0, -0.12, 0]}><boxGeometry args={[0.02, 0.24, 0.016]} /><meshStandardMaterial color="#C0302A" roughness={0.5} /></mesh>
        <mesh position={[0, 0.05, 0]}><boxGeometry args={[0.022, 0.1, 0.02]} /><meshStandardMaterial color="#6A6E78" metalness={0.8} roughness={0.3} /></mesh>
      </group>
    ))}
  </group>
);

// ---------------------------------------------------------------- poteau télégraphique avec ses fils (vers +x local)
export const Poteau: React.FC<{ at: V3; h?: number; fils?: number; coupe?: number; L?: number }> = ({ at, h = 7, fils = 4, coupe = 0, L = 30 }) => (
  <group position={at}>
    <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.1, 0.14, h, 8]} /><meshStandardMaterial color="#5A4232" roughness={0.9} /></mesh>
    <mesh position={[0, h - 0.4, 0]}><boxGeometry args={[0.1, 0.1, 1.6]} /><meshStandardMaterial color="#5A4232" /></mesh>
    {Array.from({ length: fils }, (_, i) => {
      const z = -0.7 + (i * 1.4) / Math.max(1, fils - 1);
      const tombe = coupe > 0;
      return (
        <group key={i}>
          <mesh position={[0, h - 0.32, z]}><cylinderGeometry args={[0.03, 0.03, 0.08, 8]} /><meshStandardMaterial color="#8ABAD8" roughness={0.2} /></mesh>
          {!tombe && <mesh position={[L / 2, h - 0.3 - 0.25, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.008, 0.008, L, 4]} /><meshStandardMaterial color="#1a1a1a" /></mesh>}
          {tombe && <mesh position={[0.2, h - 0.3 - coupe * (h - 0.6) / 2, z]} rotation={[0, 0, 0.12]}><cylinderGeometry args={[0.008, 0.008, Math.max(0.05, coupe * (h - 0.6)), 4]} /><meshStandardMaterial color="#1a1a1a" /></mesh>}
        </group>
      );
    })}
  </group>
);

// ---------------------------------------------------------------- cheval de course monté (tête vers +z local), galop
const horseSDF = (x: number, y: number, z: number) => {
  const ax = Math.abs(x);
  const body = ellipsoid(x, y, z, [0, 1.35, 0], [0.38, 0.44, 1.05]);
  const chest = ellipsoid(x, y, z, [0, 1.4, 0.75], [0.37, 0.46, 0.42]);
  const rump = ellipsoid(x, y, z, [0, 1.42, -0.75], [0.4, 0.46, 0.45]);
  const neck = cone(x, y, z, [0, 1.6, 0.9], [0, 2.2, 1.45], 0.3, 0.18);
  const head = cone(x, y, z, [0, 2.25, 1.5], [0, 1.95, 2.05], 0.19, 0.12);
  const muzzle = ellipsoid(x, y, z, [0, 1.92, 2.07], [0.13, 0.12, 0.15]);
  const ears = cone(ax, y, z, [0.08, 2.37, 1.48], [0.11, 2.6, 1.4], 0.05, 0.01);
  const tail = tube(x, y, z, [[0, 1.6, -1.15], [0, 1.55, -1.5], [0, 1.4, -1.85], [0, 1.25, -2.05]], 0.1, 0.05);
  let d = unite(0.25, body, chest, rump);
  d = unite(0.12, d, neck, head, muzzle);
  d = smin(d, Math.min(ears, tail), 0.05);
  d = Math.max(d, -sphere(ax, y, z, [0.07, 1.93, 2.2], 0.035));
  return d;
};
const maneSDF = (x: number, y: number, z: number) => {
  let d = Infinity;
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const base: [number, number, number] = [0, 1.75 + t * 0.55, 0.95 + t * 0.5];
    d = Math.min(d, cone(x, y, z, base, [0, base[1] + 0.1, base[2] - 0.38], 0.08, 0.01));
  }
  return d;
};
const ROBES: Record<string, string> = { bai: '#8A5530', alezan: '#B0682E', noir: '#2E2622', gris: '#A8A4A0' };
const matCache = new Map<string, THREE.Material>();
const std = (c: string, rough = 0.7) => {
  const k = `${c}-${rough}`;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough }));
  return matCache.get(k)!;
};
const Jambe: React.FC<{ x: number; z: number; phase: number; front: boolean; mat: THREE.Material; amp: number }> = ({ x, z, phase, front, mat, amp }) => {
  const a = Math.sin(phase) * 0.75 * amp;
  const b = ((front ? 0.5 : -0.4) + Math.cos(phase) * 0.6) * amp;
  return (
    <group position={[x, 1.15, z]} rotation={[a, 0, 0]}>
      <mesh position={[0, -0.32, 0]} material={mat} castShadow><capsuleGeometry args={[0.11, 0.45, 4, 10]} /></mesh>
      <group position={[0, -0.62, 0]} rotation={[b * (front ? -1 : 1), 0, 0]}>
        <mesh position={[0, -0.3, 0]} material={mat} castShadow><capsuleGeometry args={[0.065, 0.48, 4, 8]} /></mesh>
        <mesh position={[0, -0.6, 0.02]} material={std('#1e1612', 0.8)}><cylinderGeometry args={[0.08, 0.09, 0.12, 10]} /></mesh>
      </group>
    </group>
  );
};
export type Monture = { robe: keyof typeof ROBES; soie: string; soie2: string; n: string };
export const ChevalCourse: React.FC<{ at: V3; ry?: number; s?: number; f: number; m: Monture; speed?: number; seed?: number; galop?: number; nu?: boolean }> = ({ at, ry = 0, s = 0.72, f, m, speed = 1, seed = 0, galop = 1, nu = false }) => {
  const body = useMemo(() => sculptGeometry('horse-course', horseSDF, 1.9, [0, 1.4, 0.1], 90), []);
  const mane = useMemo(() => sculptGeometry('horse-course-mane', maneSDF, 0.7, [0, 2.0, 1.1], 48), []);
  const mat = std(ROBES[m.robe]);
  const p = (f / 30) * Math.PI * 2 * 2.3 * speed + seed * 1.7;
  const pitch = Math.sin(p * 2) * 0.05 * galop;
  const num = useMemo(() => textTex(`num-${m.n}-${m.soie}`, 128, 128, '#F4F1EA', [{ text: m.n, size: 96, color: '#1a1a1a', y: 70 }]), [m.n, m.soie]);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <group rotation={[pitch, 0, 0]} position={[0, Math.abs(Math.sin(p)) * 0.16 * galop, 0]}>
        <mesh geometry={body} material={mat} castShadow />
        <mesh geometry={mane} material={std('#1e1612', 0.8)} castShadow />
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.11, 2.12, 1.72]} material={std('#0e0a08', 0.4)}><sphereGeometry args={[0.04, 10, 8]} /></mesh>)}
        {!nu && <>{/* tapis de selle numéroté, des deux côtés */}
        <mesh position={[0, 1.66, 0.05]} material={std('#F4F1EA', 0.8)}><boxGeometry args={[0.84, 0.36, 0.8]} /></mesh>
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[sd * 0.425, 1.62, 0.05]} rotation={[0, sd * Math.PI / 2, 0]}><planeGeometry args={[0.3, 0.3]} /><meshStandardMaterial map={num} /></mesh>
        ))}
        {/* jockey penché sur l'encolure */}
        <group position={[0, 2.0, 0.35]} rotation={[0.95, 0, 0]}>
          <mesh position={[0, 0.25, 0]} material={std(m.soie, 0.6)} castShadow><capsuleGeometry args={[0.2, 0.32, 4, 10]} /></mesh>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.2, 0.18, 0.12]} rotation={[0.9, 0, sd * 0.1]} material={std(m.soie2, 0.6)} castShadow><capsuleGeometry args={[0.07, 0.34, 4, 8]} /></mesh>)}
          <mesh position={[0, 0.66, 0.06]} material={std('#F0C8A0', 0.6)} castShadow><sphereGeometry args={[0.16, 16, 12]} /></mesh>
          <mesh position={[0, 0.72, 0.04]} material={std(m.soie2, 0.5)}><sphereGeometry args={[0.17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          <mesh position={[0, 0.72, 0.17]} rotation={[-0.3, 0, 0]} material={std(m.soie2, 0.5)}><boxGeometry args={[0.22, 0.02, 0.14]} /></mesh>
        </group>
        {/* jambes du jockey (bottes) */}
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.4, 1.85, 0.25]} rotation={[0.6, 0, 0]} material={std('#F4F1EA', 0.7)} castShadow><capsuleGeometry args={[0.08, 0.36, 4, 8]} /></mesh>)}
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.42, 1.62, 0.42]} material={std('#1a1210', 0.5)}><capsuleGeometry args={[0.07, 0.16, 4, 8]} /></mesh>)}</>}
        <Jambe x={0.22} z={0.75} phase={p} front mat={mat} amp={galop} />
        <Jambe x={-0.22} z={0.75} phase={p + 0.5} front mat={mat} amp={galop} />
        <Jambe x={0.22} z={-0.75} phase={p + Math.PI} front={false} mat={mat} amp={galop} />
        <Jambe x={-0.22} z={-0.75} phase={p + Math.PI + 0.5} front={false} mat={mat} amp={galop} />
      </group>
    </group>
  );
};
export const MONTURES: Monture[] = [
  { robe: 'bai', soie: '#C0302A', soie2: '#F4F1EA', n: '1' },
  { robe: 'alezan', soie: '#2E6AB0', soie2: '#E8B830', n: '2' },
  { robe: 'noir', soie: '#E8B830', soie2: '#1a1a1a', n: '3' },
  { robe: 'gris', soie: '#3A8A4A', soie2: '#F4F1EA', n: '4' },
  { robe: 'bai', soie: '#8A3A8A', soie2: '#E8B830', n: '5' },
  { robe: 'alezan', soie: '#F07A2A', soie2: '#1E2E5A', n: '6' },
];

// ---------------------------------------------------------------- calèche (barouche) attelée, vers +z local
export const Caleche: React.FC<{ at: V3; ry?: number; f: number; roule?: number }> = ({ at, ry = 0, f, roule = 0 }) => {
  const rot = (f / 30) * roule * 2.5;
  const roue = (x: number, z: number, r: number) => (
    <group position={[x, r, z]} rotation={[rot, 0, 0]}>
      <mesh rotation={[0, Math.PI / 2, 0]} castShadow><torusGeometry args={[r, 0.035, 8, 28]} /><meshStandardMaterial color="#C8A040" roughness={0.6} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} rotation={[(i * Math.PI) / 6, 0, 0]}><boxGeometry args={[0.03, r * 2, 0.03]} /><meshStandardMaterial color="#C8A040" /></mesh>)}
    </group>
  );
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 0.95, -0.2]} castShadow><boxGeometry args={[1.3, 0.55, 2.0]} /><meshStandardMaterial color="#2A1E3A" roughness={0.5} /></mesh>
      <mesh position={[0, 1.25, -0.75]} castShadow><boxGeometry args={[1.3, 0.5, 0.25]} /><meshStandardMaterial color="#2A1E3A" roughness={0.5} /></mesh>
      <mesh position={[0, 1.24, -0.55]}><boxGeometry args={[1.2, 0.12, 0.6]} /><meshStandardMaterial color="#8A2A2A" roughness={0.8} /></mesh>
      {/* siège du cocher à l'avant */}
      <mesh position={[0, 1.45, 0.75]} castShadow><boxGeometry args={[1.0, 0.12, 0.5]} /><meshStandardMaterial color="#2A1E3A" /></mesh>
      <mesh position={[0, 1.1, 0.75]}><boxGeometry args={[0.9, 0.6, 0.4]} /><meshStandardMaterial color="#1E1628" /></mesh>
      {roue(0.72, -0.8, 0.62)}{roue(-0.72, -0.8, 0.62)}{roue(0.66, 0.75, 0.45)}{roue(-0.66, 0.75, 0.45)}
      {/* brancards */}
      {[-0.45, 0.45].map((x) => <mesh key={x} position={[x, 0.95, 1.9]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, 2.2, 6]} /><meshStandardMaterial color="#3A2A1A" /></mesh>)}
    </group>
  );
};

// ---------------------------------------------------------------- ticket de pari
export const Ticket: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; n?: string; faux?: boolean }> = ({ at, rot = [0, 0, 0], s = 1, n = '4', faux = false }) => {
  const tex = useMemo(() => textTex(`ticket-${n}-${faux}`, 256, 128, '#F2E6C0', [
    { text: 'PARI', size: 30, color: '#8A2A22', y: 28 },
    { text: `N° ${n}`, size: 62, color: '#1a1a1a', y: 82 },
  ], '#8A2A22'), [n, faux]);
  return <mesh position={at} rotation={rot} scale={s} castShadow><planeGeometry args={[0.2, 0.1]} /><meshStandardMaterial map={tex} side={THREE.DoubleSide} /></mesh>;
};

void sphere;

// ---------------------------------------------------------------- éclair en zigzag (plan vertical, face +z)
export const Foudre: React.FC<{ at: V3; s?: number; k?: number }> = ({ at, s = 1, k = 1 }) => {
  const geo = useMemo(() => {
    const pts: [number, number][] = [[0.1, 1.6], [0.45, 1.6], [0.15, 0.55], [0.5, 0.55], [-0.25, -1.4], [0.0, 0.1], [-0.35, 0.1], [-0.05, 1.6]];
    const sh = new THREE.Shape();
    pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    return new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false });
  }, []);
  if (k <= 0.01) return null;
  return (
    <group position={at} scale={s}>
      <mesh geometry={geo}><meshStandardMaterial color="#FFF2A0" emissive="#FFE24A" emissiveIntensity={2.2 * k} /></mesh>
      <pointLight position={[0, 0, 1]} intensity={30 * k} distance={10} color="#E8F0FF" />
    </group>
  );
};
