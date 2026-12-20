import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, place, textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';

// Objets de l'épisode 6 : machine de pachinko, tabouret, bacs de billes, plaque d'or sous plastique,
// billets, main qui sort du guichet, fauteuil roulant.

const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
};
const cache = new Map<string, THREE.CanvasTexture>();

// Façade d'une machine : plateau de clous, écran central, cadre doré. `win` : écran « 777 » du gros lot.
const machineTex = (variant: number, win: boolean) => tex(`pachi-${variant}-${win}`, 320, 512, (g) => {
  const hues = [[90, 40, 170], [20, 110, 190], [190, 40, 90], [30, 140, 90]][variant % 4];
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, `rgb(${hues[0] + 60},${hues[1] + 60},${hues[2] + 60})`);
  grd.addColorStop(1, `rgb(${hues[0] * 0.5},${hues[1] * 0.5},${hues[2] * 0.5})`);
  g.fillStyle = '#c9a23a'; g.fillRect(0, 0, 320, 512);
  g.fillStyle = grd; g.beginPath(); g.arc(160, 230, 150, 0, Math.PI * 2); g.fill();
  // clous
  const r = rand(variant * 7 + 3);
  g.fillStyle = '#eef2f6';
  for (let i = 0; i < 160; i++) {
    const a = r() * Math.PI * 2, d = 60 + r() * 85;
    g.beginPath(); g.arc(160 + Math.cos(a) * d, 230 + Math.sin(a) * d, 2.4, 0, Math.PI * 2); g.fill();
  }
  // écran central
  g.fillStyle = '#1a1a2a'; g.fillRect(90, 160, 140, 110);
  g.fillStyle = win ? '#fff6c0' : '#2a3a6a'; g.fillRect(98, 168, 124, 94);
  g.font = '900 64px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = win ? '#e0201a' : '#8ab0ff';
  g.fillText(win ? '777' : String(100 + variant * 137).slice(0, 3), 160, 218);
  // poche de départ et décor
  g.fillStyle = '#f5d33a'; g.fillRect(146, 320, 28, 18);
  g.fillStyle = '#ffffff';
  for (const [x, y] of [[60, 100], [260, 110], [50, 330], [270, 340]]) {
    g.beginPath();
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, rr = k % 2 ? 7 : 16; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.fill();
  }
  // plateau à billes en bas
  g.fillStyle = '#d8d8de'; g.fillRect(20, 410, 280, 80);
  g.fillStyle = '#9aa0a8';
  for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(40 + i * 10, 440 + (i % 2) * 8, 6, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 8; g.strokeRect(4, 4, 312, 504);
});

const ballTopTex = () => tex('dessus-billes', 256, 128, (g) => {
  g.fillStyle = '#5a5e66'; g.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 128; y += 9) for (let x = (y / 9) % 2 ? 4 : 0; x < 256; x += 9) {
    const grd = g.createRadialGradient(x + 2, y + 2, 0, x + 4, y + 4, 5);
    grd.addColorStop(0, '#ffffff'); grd.addColorStop(0.5, '#b8bec6'); grd.addColorStop(1, '#4a4e56');
    g.fillStyle = grd; g.beginPath(); g.arc(x + 4, y + 4, 4.6, 0, Math.PI * 2); g.fill();
  }
});

const MAT = {
  cab: new THREE.MeshStandardMaterial({ color: '#2a2630', roughness: 0.5 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#d8dce2', metalness: 1, roughness: 0.18 }),
  gold: new THREE.MeshStandardMaterial({ color: '#d9a83a', metalness: 1, roughness: 0.22, emissive: '#5a3a08', emissiveIntensity: 0.3 }),
  steel: new THREE.MeshStandardMaterial({ color: '#e2e6ea', metalness: 1, roughness: 0.1 }),
  box: new THREE.MeshStandardMaterial({ color: '#e8a21a', roughness: 0.35 }),
  stool: new THREE.MeshStandardMaterial({ color: '#b0202a', roughness: 0.5 }),
  dark: new THREE.MeshStandardMaterial({ color: '#141418', roughness: 0.6 }),
};

// Machine de pachinko, façade vers +z local, posée sur son meuble. `win` : clignote (gros lot).
export const Machine: React.FC<{ at: V3; ry: number; variant?: number; win?: boolean; frame?: number }> = ({ at, ry, variant = 0, win = false, frame = 0 }) => {
  const face = useMemo(() => {
    const t = machineTex(variant, win);
    return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: win ? 0.9 : 0.55, roughness: 0.4 });
  }, [variant, win]);
  const lampOn = win ? (Math.floor(frame / 4) % 2 ? 3.5 : 1.2) : 1;
  const lampColor = ['#ff3a6a', '#3ad0ff', '#ffd23a', '#7aff5a'][variant % 4];
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh material={MAT.cab} position={[0, 0.38, -0.05]} castShadow receiveShadow><boxGeometry args={[0.6, 0.76, 0.5]} /></mesh>
      <mesh material={MAT.cab} position={[0, 1.25, -0.2]} castShadow><boxGeometry args={[0.6, 1.0, 0.36]} /></mesh>
      <mesh material={face} position={[0, 1.24, -0.015]}><planeGeometry args={[0.52, 0.84]} /></mesh>
      {/* cadre chromé */}
      {[[0, 1.68, 0.6, 0.04], [0, 0.8, 0.6, 0.04]].map(([x, y, w, h], i) => <mesh key={i} material={MAT.chrome} position={[x, y, 0]}><boxGeometry args={[w, h, 0.04]} /></mesh>)}
      {[-0.28, 0.28].map((x) => <mesh key={x} material={MAT.chrome} position={[x, 1.24, 0]}><boxGeometry args={[0.04, 0.9, 0.04]} /></mesh>)}
      {/* plateau à billes et poignée */}
      <mesh material={MAT.chrome} position={[0, 0.84, 0.1]} castShadow><boxGeometry args={[0.5, 0.06, 0.2]} /></mesh>
      <mesh material={MAT.dark} position={[0.22, 0.8, 0.14]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.08, 16]} /></mesh>
      {/* lampe du dessus et compteur */}
      <mesh position={[0, 1.82, -0.15]}><sphereGeometry args={[0.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={lampOn} /></mesh>
      <mesh position={[0, 2.0, -0.15]} material={MAT.dark}><boxGeometry args={[0.44, 0.18, 0.12]} /></mesh>
      <mesh position={[0, 2.0, -0.088]}><planeGeometry args={[0.38, 0.12]} /><meshBasicMaterial color={win ? '#ff4030' : '#ff8a30'} /></mesh>
    </group>
  );
};

// Tabouret rouge (assise à 0,5 m)
export const Tabouret: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh material={MAT.stool} position={[0, 0.47, 0]} castShadow><cylinderGeometry args={[0.2, 0.2, 0.08, 24]} /></mesh>
    <mesh material={MAT.chrome} position={[0, 0.22, 0]}><cylinderGeometry args={[0.03, 0.03, 0.44, 10]} /></mesh>
    <mesh material={MAT.chrome} position={[0, 0.01, 0]}><cylinderGeometry args={[0.18, 0.2, 0.02, 20]} /></mesh>
  </group>
);

// Pile de bacs pleins de billes (n bacs, posés à partir de `at`)
export const Bacs: React.FC<{ at: V3; n: number; ry?: number; cols?: number }> = ({ at, n, ry = 0, cols = 1 }) => {
  const top = useMemo(() => new THREE.MeshStandardMaterial({ map: ballTopTex(), metalness: 0.7, roughness: 0.25 }), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const col = i % cols, lvl = Math.floor(i / cols);
        return (
          <group key={i} position={[col * 0.38, lvl * 0.15, 0]}>
            <mesh material={MAT.box} position={[0, 0.07, 0]} castShadow receiveShadow><boxGeometry args={[0.36, 0.14, 0.26]} /></mesh>
            <mesh material={top} position={[0, 0.142, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.33, 0.23]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// Pluie de billes (devant la caméra, dans la machine) : chute en boucle dans un volume
export const PluieBilles: React.FC<{ frame: number; box: [V3, V3]; n?: number; speed?: number }> = ({ frame, box, n = 60, speed = 1 }) => {
  const seeds = useMemo(() => { const r = rand(77); return Array.from({ length: n }, () => [r(), r(), r(), r()]); }, [n]);
  const geo = useMemo(() => new THREE.SphereGeometry(1, 20, 14), []);
  const [a, b] = box;
  const mats = useMemo(() => seeds.map(([u, v, w, p]) => {
    const h = b[1] - a[1];
    const y = b[1] - ((p * h + (frame / 30) * speed * (1.4 + w)) % h);
    return place(a[0] + u * (b[0] - a[0]) + Math.sin(frame / 5 + p * 9) * 0.01, y, a[2] + v * (b[2] - a[2]), 0, 0.011);
  }), [seeds, frame, a, b, speed]);
  return <Instanced geo={geo} mat={MAT.steel} mats={mats} />;
};

// Clous du plateau (vus de l'intérieur de la machine)
export const Clous: React.FC<{ center: V3; ry: number; w: number; h: number }> = ({ center, ry, w, h }) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(0.0025, 0.0025, 0.03, 6).rotateX(Math.PI / 2), []);
  const mats = useMemo(() => {
    const r = rand(5);
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < 90; i++) {
      const lx = (r() - 0.5) * w, ly = (r() - 0.5) * h;
      const m = new THREE.Matrix4().compose(new THREE.Vector3(center[0] + lx * Math.cos(ry), center[1] + ly, center[2] - lx * Math.sin(ry)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(1, 1, 1));
      out.push(m);
    }
    return out;
  }, [center, ry, w, h]);
  return <Instanced geo={geo} mat={MAT.chrome} mats={mats} />;
};

// Plaque d'or dans son étui en plastique (le « lot spécial »)
const plaqueTex = () => tex('plaque-or', 256, 384, (g) => {
  g.fillStyle = '#eef4f6'; g.fillRect(0, 0, 256, 384);
  g.fillStyle = '#1a3a6a'; g.fillRect(0, 0, 256, 70);
  g.fillStyle = '#fff'; g.font = '900 44px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('GOLD', 128, 36);
  g.fillStyle = '#1a3a6a'; g.font = '800 30px Nunito, sans-serif'; g.fillText('0,3 g', 128, 336);
});
export const Plaque: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; shine?: number }> = ({ at, rot = [0, 0, 0], s = 1, shine = 0 }) => {
  const card = useMemo(() => new THREE.MeshStandardMaterial({ map: plaqueTex(), roughness: 0.3 }), []);
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f2c14a', metalness: 1, roughness: 0.15, emissive: '#a06a10', emissiveIntensity: 0.4 + shine * 2 }), [shine]);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh material={card} castShadow><boxGeometry args={[0.054, 0.08, 0.004]} /></mesh>
      <mesh material={gold} position={[0, 0.002, 0.0025]}><boxGeometry args={[0.024, 0.034, 0.002]} /></mesh>
      <mesh position={[0, 0, 0.004]}><boxGeometry args={[0.056, 0.082, 0.001]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.18} roughness={0.05} /></mesh>
    </group>
  );
};

// Liasse de billets de 10 000 yens en éventail
const billetTex = () => tex('billet', 256, 128, (g) => {
  g.fillStyle = '#d9cfa8'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#8a7a4a'; g.lineWidth = 5; g.strokeRect(6, 6, 244, 116);
  g.fillStyle = '#6a5a3a'; g.font = '900 40px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('10000', 90, 64);
  g.fillStyle = '#c0a878'; g.beginPath(); g.ellipse(196, 64, 34, 42, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#a0402a'; g.beginPath(); g.arc(40, 30, 10, 0, Math.PI * 2); g.fill();
});
export const Billets: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; n?: number; spread?: number }> = ({ at, rot = [0, 0, 0], s = 1, n = 4, spread = 1 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ map: billetTex(), roughness: 0.7, side: THREE.DoubleSide }), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} material={m} position={[0, 0, i * 0.001]} rotation={[0, 0, (i - (n - 1) / 2) * 0.22 * spread]}>
          <planeGeometry args={[0.16, 0.076]} />
        </mesh>
      ))}
    </group>
  );
};

// Main qui sort du guichet : manche et main ronde noire (comme les marionnettes)
export const Main: React.FC<{ at: V3; dir: V3; out: number; sleeve?: string }> = ({ at, dir, out, sleeve = '#26222A' }) => {
  const len = 0.05 + out * 0.3;
  const yaw = Math.atan2(dir[0], dir[2]);
  return (
    <group position={at} rotation={[0, yaw, 0]}>
      <mesh position={[0, 0, len / 2 - 0.05]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.05, len, 16]} /><meshStandardMaterial color={sleeve} roughness={0.8} /></mesh>
      <mesh position={[0, 0, len - 0.03]}><sphereGeometry args={[0.05, 20, 14]} /><meshStandardMaterial color="#141414" roughness={0.4} /></mesh>
    </group>
  );
};

// Fauteuil roulant simple, ouvert vers +z
export const FauteuilRoulant: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => (
  <group position={at} rotation={[0, ry, 0]}>
    {[-1, 1].map((s) => (
      <group key={s}>
        <mesh material={MAT.chrome} position={[s * 0.28, 0.3, -0.05]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.28, 0.02, 10, 40]} /></mesh>
        <mesh material={MAT.dark} position={[s * 0.22, 0.07, 0.3]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.06, 0.02, 8, 20]} /></mesh>
      </group>
    ))}
    <mesh material={MAT.dark} position={[0, 0.48, 0]}><boxGeometry args={[0.48, 0.05, 0.44]} /></mesh>
    <mesh material={MAT.dark} position={[0, 0.78, -0.22]}><boxGeometry args={[0.48, 0.55, 0.04]} /></mesh>
  </group>
);

export { MAT as OBJ_MAT, textTex };
