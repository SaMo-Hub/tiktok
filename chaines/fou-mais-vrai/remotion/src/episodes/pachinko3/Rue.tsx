import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, place, textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';

// La rue, la nuit : à gauche la façade de la salle de pachinko (néons, portes vitrées), et juste après
// le coin, une petite cabane avec une fenêtre dépolie : le guichet d'échange. En face : kiosque de loterie,
// distributeurs, affiche de courses. `ancien` : la même rue vers 1960 (ampoules, pas de distributeurs).
// Unités : mètres. Rue selon z (vers le fond = -z), trottoir gauche en x ∈ [-3,2 ; -1,6].
//   façade de la salle dans le plan x = -3,2, de z = -5 à z = 3 ; portes en z = 0
//   coin de la salle en z = -5 ; guichet : cabane en x = -3,6, z = -6,4, fenêtre tournée vers +x
//   (fenêtre centrée en (-2,93 ; 1,15 ; -6,4), 0,36 × 0,24 m)

export const DOORS: V3 = [-3.2, 0, 0];
export const WINDOW: V3 = [-2.93, 1.15, -6.4];
export const BOOTH: V3 = [-3.6, 0, -6.4];
export const KIOSK: V3 = [2.4, 0, -3];

const asphaltTex = () => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#23252c'; g.fillRect(0, 0, 256, 256);
  const r = rand(3);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},255,${0.03 + r() * 0.04})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 20); t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Immeubles du fond, fenêtres allumées (façades dans les plans x = ±3,3)
const Immeubles: React.FC = () => {
  const { box, wins } = useMemo(() => {
    const r = rand(21);
    const box: THREE.Matrix4[] = [], wins: THREE.Matrix4[] = [];
    for (const side of [-1, 1]) for (let z = -10; z > -60; z -= 4.2) {
      const h = 6 + r() * 14, w = 4 + r() * 2;
      box.push(place(side * (3.3 + w / 2), h / 2, z, 0, w, h, 4));
      for (let y = 1.5; y < h - 0.5; y += 1.4) for (let k = -1; k <= 1; k++) if (r() < 0.55) wins.push(place(side * 3.29, y, z + k * 1.1, -side * Math.PI / 2, 0.55, 0.7, 1));
    }
    return { box, wins };
  }, []);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const pl = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2e3e', roughness: 0.9 }), []);
  const mw = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffd89a' }), []);
  return <><Instanced geo={geo} mat={m} mats={box} /><Instanced geo={pl} mat={mw} mats={wins} /></>;
};

const Lampadaire: React.FC<{ at: V3; side: number; warm?: boolean }> = ({ at, side, warm }) => (
  <group position={at}>
    <mesh position={[0, 2.3, 0]}><cylinderGeometry args={[0.05, 0.06, 4.6, 10]} /><meshStandardMaterial color="#3a3e46" /></mesh>
    <mesh position={[side * 0.45, 4.55, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 0.9, 8]} /><meshStandardMaterial color="#3a3e46" /></mesh>
    <mesh position={[side * 0.85, 4.48, 0]}><boxGeometry args={[0.36, 0.08, 0.18]} /><meshBasicMaterial color={warm ? '#ffcf80' : '#eef4ff'} /></mesh>
    <pointLight position={[side * 0.85, 4.2, 0]} intensity={6} distance={9} decay={2} color={warm ? '#ffb860' : '#d8e4ff'} />
  </group>
);

export type RueProps = { frame: number; ancien?: boolean; windowGlow?: number };

export const Rue: React.FC<RueProps> = ({ frame, ancien = false, windowGlow = 1 }) => {
  const mats = useMemo(() => ({
    road: new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: 0.35, metalness: 0.2 }),
    walk: new THREE.MeshStandardMaterial({ color: ancien ? '#6a6058' : '#5a5e66', roughness: 0.8 }),
    facade: new THREE.MeshStandardMaterial({ color: ancien ? '#5a4632' : '#2a1a3a', roughness: 0.7 }),
    booth: new THREE.MeshStandardMaterial({ color: ancien ? '#6a5a44' : '#8a8478', roughness: 0.85 }),
    trim: new THREE.MeshStandardMaterial({ color: '#2a2a2e', roughness: 0.6 }),
    glass: new THREE.MeshBasicMaterial({ color: '#d8b8a0' }),
    frost: new THREE.MeshStandardMaterial({ color: '#f4eedc', emissive: '#ffe2a8', emissiveIntensity: 0.55 * windowGlow, roughness: 0.3 }),
    neonV: new THREE.MeshBasicMaterial({ map: textTex(`neon-v-${ancien}`, 256, 1024, ancien ? '#3a2a1a' : '#14081e', [
      ...'パチンコ'.split('').map((ch, i) => ({ text: ch, size: 200, y: 140 + i * 240, color: ancien ? '#ffd890' : ['#ff3a7a', '#ffd23a', '#3ad8ff', '#7aff6a'][i], weight: 900 })),
    ], ancien ? '#ffd890' : '#ff3a7a'), toneMapped: false }),
    neonH: new THREE.MeshBasicMaterial({ map: textTex(`neon-h-${ancien}`, 1024, 256, ancien ? '#3a2a1a' : '#14081e', [
      { text: ancien ? 'パチンコ  大阪' : 'PACHINKO  777', size: 150, y: 132, color: ancien ? '#ffe0a0' : '#ffd23a', weight: 900 },
    ], ancien ? '#ffd890' : '#3ad8ff'), toneMapped: false }),
    boothSign: new THREE.MeshBasicMaterial({ map: textTex('enseigne-guichet', 256, 96, '#e8e0cc', [{ text: '交換所', size: 64, y: 50, color: '#2a2a2a', weight: 900 }]) }),
    kiosk: new THREE.MeshStandardMaterial({ map: textTex('kiosque-loterie', 512, 256, '#e8302a', [{ text: '宝くじ', size: 120, y: 90, color: '#ffffff', weight: 900 }, { text: 'LOTERIE', size: 56, y: 200, color: '#ffe86a', weight: 900 }]), emissive: '#ffffff', emissiveIntensity: 0.35 }),
    keiba: new THREE.MeshStandardMaterial({ map: textTex('affiche-keiba', 256, 384, '#2a7a3a', [{ text: '競馬', size: 110, y: 110, color: '#ffffff', weight: 900 }, { text: 'COURSES', size: 40, y: 340, color: '#ffe86a', weight: 900 }]), emissive: '#ffffff', emissiveIntensity: 0.2 }),
    vend: new THREE.MeshStandardMaterial({ color: '#e8eef4', emissive: '#bfe0ff', emissiveIntensity: 0.6, roughness: 0.3 }),
    vend2: new THREE.MeshStandardMaterial({ color: '#e04040', emissive: '#ff8080', emissiveIntensity: 0.4, roughness: 0.3 }),
    sky: new THREE.MeshBasicMaterial({ color: ancien ? '#2a2a3a' : '#141a3a' }),
  }), [ancien, windowGlow]);
  const blink = ancien ? 1 : 0.75 + 0.25 * Math.sin(frame / 3);
  return (
    <group>
      <hemisphereLight args={[ancien ? '#c8b090' : '#6a7ac8', '#1a1420', 0.55]} />
      <directionalLight position={[6, 10, 6]} intensity={0.5} color={ancien ? '#ffcf90' : '#8aa0ff'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.0005} />
      {/* ciel, chaussée, trottoirs */}
      <mesh position={[0, 20, -70]} material={mats.sky}><planeGeometry args={[200, 60]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -25]} material={mats.road} receiveShadow><planeGeometry args={[12, 80]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 2.4, 0.06, -25]} material={mats.walk} receiveShadow><boxGeometry args={[1.6, 0.12, 80]} /></mesh>)}
      <Immeubles />
      {/* façade de la salle */}
      <mesh position={[-3.25, 4, -1]} rotation={[0, Math.PI / 2, 0]} material={mats.facade}><planeGeometry args={[8, 8]} /></mesh>
      <mesh position={[-5.25, 4, -5]} material={mats.facade}><planeGeometry args={[4, 8]} /></mesh>
      <mesh position={[-3.22, 1.3, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.glass}><planeGeometry args={[2.4, 2.5]} /></mesh>
      <mesh position={[-3.2, 1.3, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.trim}><boxGeometry args={[0.08, 2.6, 0.06]} /></mesh>
      <pointLight position={[-2.4, 1.6, 0]} intensity={2.5 * blink} distance={4} decay={2} color={ancien ? '#ffc070' : '#ffc8d8'} />
      <mesh position={[-3.0, 4.6, -4.7]} rotation={[0, Math.PI / 4, 0]} material={mats.neonV}><boxGeometry args={[0.7, 2.8, 0.12]} /></mesh>
      <pointLight position={[-2.4, 4.6, -4.2]} intensity={6 * blink} distance={6} decay={2} color={ancien ? '#ffcf80' : '#ff4a8a'} />
      <mesh position={[-3.18, 3.1, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.neonH}><planeGeometry args={[4.4, 1.1]} /></mesh>
      <pointLight position={[-2.2, 3.1, 0]} intensity={4 * blink} distance={5} decay={2} color={ancien ? '#ffcf80' : '#3ad8ff'} />
      {/* le guichet d'échange, juste après le coin */}
      <group position={BOOTH}>
        <mesh position={[0, 1.15, 0]} material={mats.booth} castShadow receiveShadow><boxGeometry args={[1.3, 2.3, 1.4]} /></mesh>
        <mesh position={[0, 2.36, 0]} material={mats.trim}><boxGeometry args={[1.5, 0.1, 1.6]} /></mesh>
        <mesh position={[0.655, 1.15, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.frost}><planeGeometry args={[0.36, 0.24]} /></mesh>
        <mesh position={[0.66, 1.15, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.trim}><ringGeometry args={[0.2, 0.23, 4, 1, Math.PI / 4]} /></mesh>
        <mesh position={[0.72, 0.98, 0]} material={mats.trim}><boxGeometry args={[0.14, 0.03, 0.42]} /></mesh>
        <mesh position={[0.66, 1.55, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.boothSign}><planeGeometry args={[0.36, 0.13]} /></mesh>
      </group>
      <mesh position={[-5.5, 3, -7.5]} rotation={[0, Math.PI / 2, 0]} material={mats.facade}><planeGeometry args={[5, 6]} /></mesh>
      <pointLight position={[WINDOW[0] + 0.5, WINDOW[1], WINDOW[2]]} intensity={0.6 * windowGlow} distance={2.5} decay={2} color="#ffe2a8" />
      {/* poteaux électriques et fils */}
      {[-1, 1].map((s) => [2, -8, -18].map((z) => (
        <group key={`${s}${z}`}>
          <mesh position={[s * 3.0, 4, z]}><cylinderGeometry args={[0.1, 0.12, 8, 10]} /><meshStandardMaterial color="#6a6660" /></mesh>
          <mesh position={[s * 3.0, 7.2, z]}><boxGeometry args={[1.2, 0.08, 0.08]} /><meshStandardMaterial color="#3a3a3a" /></mesh>
        </group>
      )))}
      {[-1, 1].map((s) => [-0.5, 0.5].map((d) => <mesh key={`${s}${d}`} position={[s * 3.0 + d, 7.1, -8]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.01, 0.01, 20, 4]} /><meshStandardMaterial color="#111" /></mesh>))}
      <Lampadaire at={[2.9, 0, -1]} side={-1} warm={ancien} />
      <Lampadaire at={[-2.9, 0, -9]} side={1} warm={ancien} />
      <Lampadaire at={[2.9, 0, -15]} side={-1} warm={ancien} />
      {/* en face : kiosque de loterie, affiche de courses, distributeurs (sauf vers 1960) */}
      {!ancien && (
        <group>
          <group position={KIOSK}>
            <mesh position={[0, 1.2, 0]} castShadow><boxGeometry args={[1.0, 2.4, 1.6]} /><meshStandardMaterial color="#f2f0ea" /></mesh>
            <mesh position={[-0.505, 1.9, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.kiosk}><planeGeometry args={[1.5, 0.75]} /></mesh>
            <pointLight position={[-1.0, 1.9, 0]} intensity={1.5} distance={3} decay={2} color="#ffd0c0" />
          </group>
          <mesh position={[3.18, 1.7, 0.6]} rotation={[0, -Math.PI / 2, 0]} material={mats.keiba}><planeGeometry args={[0.7, 1.05]} /></mesh>
          <mesh position={[3.25, 1.6, 3]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[4, 3.2]} /><meshStandardMaterial color="#4a4250" /></mesh>
          {[1.6, 2.4].map((z, i) => <mesh key={z} position={[2.9, 0.92, z]} material={i ? mats.vend2 : mats.vend} castShadow><boxGeometry args={[0.7, 1.84, 0.75]} /></mesh>)}
          <pointLight position={[2.2, 1.2, 2]} intensity={2} distance={3} decay={2} color="#cfe6ff" />
          {/* vitrine éclairée entre l'affiche et le kiosque */}
          <mesh position={[3.22, 1.35, -1.1]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.8, 1.5]} /><meshBasicMaterial color="#e8b878" /></mesh>
          <mesh position={[3.2, 2.35, -1.1]} rotation={[0, -Math.PI / 2, 0]} material={mats.kiosk}><planeGeometry args={[1.9, 0.4]} /></mesh>
          <pointLight position={[2.4, 1.4, -1.1]} intensity={2} distance={3.5} decay={2} color="#ffd0a0" />
        </group>
      )}
      <mesh position={[3.25, 3, -4]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[10, 6]} /><meshStandardMaterial color={ancien ? '#5a4a3a' : '#3a3440'} /></mesh>
    </group>
  );
};
