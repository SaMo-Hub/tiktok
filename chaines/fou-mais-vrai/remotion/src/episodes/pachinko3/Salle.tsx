import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, place, textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Bacs, Machine, Tabouret } from './objets';

// La salle de pachinko : une allée (axe z) bordée de deux rangées de machines qui se font face,
// néons, moquette à motifs, et au fond le comptoir des lots.
// Unités : mètres, sol en y = 0, plafond en y = 3,2.
//   rangée droite : machines en x = +0,9, façade vers -x ; rangée gauche en x = -0,9, façade vers +x
//   machines tous les 0,64 m de z = -5,1 à z = +4,5 ; la machine de Kenji est à droite, en z = 0
//   comptoir des lots en z = -6,6 (x ∈ [-1,6 ; 1,6]), étagères de lots contre le mur z = -7,6
//   portes vitrées de sortie dans le mur z = +5,4

export const ROW_X = 0.9;
export const MZ = Array.from({ length: 16 }, (_, i) => -5.12 + i * 0.64);
export const KENJI_M: V3 = [ROW_X, 0, 0];
export const KENJI_SEAT: V3 = [0.3, 0.03, 0];
export const COUNTER_Z = -6.6;

const carpetTex = () => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#2a1640'; g.fillRect(0, 0, 256, 256);
  const cols = ['#c0304a', '#e0a83a', '#3a7ac0'];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const x = i * 64 + 32, y = j * 64 + 32;
    g.strokeStyle = cols[(i + j) % 3]; g.lineWidth = 6;
    g.beginPath(); g.arc(x, y, 20, 0, Math.PI * 2); g.stroke();
    g.fillStyle = cols[(i + j + 1) % 3]; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 8, y); g.lineTo(x, y + 8); g.lineTo(x - 8, y); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 16); t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Étagères de lots : boîtes colorées (friandises, peluches, cigarettes)
const Lots: React.FC = () => {
  const { geo, sets } = useMemo(() => {
    const r = rand(13);
    const sets: THREE.Matrix4[][] = [[], [], [], [], []];
    for (const y of [1.0, 1.5, 2.0, 2.5]) for (let x = -2.3; x < 2.3; x += 0.2 + r() * 0.1) {
      const h = 0.14 + r() * 0.24;
      sets[Math.floor(r() * 5)].push(place(x, y + h / 2, -7.4, (r() - 0.5) * 0.3, 0.12 + r() * 0.08, h, 0.16));
    }
    return { geo: new THREE.BoxGeometry(1, 1, 1), sets };
  }, []);
  const mats = useMemo(() => ['#e0402a', '#f5d33a', '#3ab0e0', '#e070b0', '#6ad06a'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: c, emissiveIntensity: 0.1 })), []);
  return <>{sets.map((m, i) => <Instanced key={i} geo={geo} mat={mats[i]} mats={m} />)}</>;
};

export type SalleProps = { frame: number; win?: boolean; seats?: boolean; bacs?: number };

export const Salle: React.FC<SalleProps> = ({ frame, win = false, bacs = 6 }) => {
  const mats = useMemo(() => ({
    floor: new THREE.MeshStandardMaterial({ map: carpetTex(), roughness: 0.9 }),
    ceil: new THREE.MeshStandardMaterial({ color: '#1a1424', roughness: 0.9 }),
    wall: new THREE.MeshStandardMaterial({ color: '#3a1a4a', roughness: 0.8 }),
    panel: new THREE.MeshBasicMaterial({ color: '#fff4e0' }),
    counter: new THREE.MeshStandardMaterial({ color: '#f2f0ea', roughness: 0.3 }),
    red: new THREE.MeshStandardMaterial({ color: '#c3202a', roughness: 0.4 }),
    signL: new THREE.MeshBasicMaterial({ map: textTex('enseigne-lots', 1024, 256, '#c3202a', [{ text: '景品カウンター', size: 120, y: 128, color: '#fff6d0', weight: 900 }]), toneMapped: false }),
    strip: new THREE.MeshBasicMaterial({ map: textTex('bandeau-777', 1024, 128, '#1a0a2a', [{ text: '★ 大当り ★ 777 ★ 大当り ★ 777 ★', size: 84, y: 66, color: '#ffd23a', weight: 900 }]), toneMapped: false }),
    door: new THREE.MeshBasicMaterial({ color: '#ffe8c0' }),
  }), []);
  const flash = win ? (Math.floor(frame / 5) % 2 ? 1 : 0.4) : 0.7;
  return (
    <group>
      <hemisphereLight args={['#ffe0f0', '#402040', 0.9]} />
      <directionalLight position={[3, 8, 4]} intensity={1.6} color="#fff0e0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0005} />
      {[-4, -1, 2, 4.5].map((z) => <pointLight key={z} position={[0, 2.8, z]} intensity={3} distance={6} decay={2} color="#ffe6c8" />)}
      <pointLight position={[0, 2.4, COUNTER_Z + 0.6]} intensity={4} distance={5} decay={2} color="#fff0d0" />
      {/* sol, plafond, murs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} material={mats.floor} receiveShadow><planeGeometry args={[6, 14]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.2, -1]} material={mats.ceil}><planeGeometry args={[6, 14]} /></mesh>
      {[-3, -1.5, 0, 1.5, 3, 4.5, -4.5, -6].map((z) => <mesh key={z} position={[0, 3.18, z]} rotation={[Math.PI / 2, 0, 0]} material={mats.panel}><planeGeometry args={[1.2, 0.5]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 2.6, 1.6, -1]} rotation={[0, -s * Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[14, 3.2]} /></mesh>)}
      {/* rangées de machines, cloison et bandeau lumineux au-dessus */}
      {[-1, 1].map((s) => (
        <group key={s}>
          {MZ.map((z, i) => <Machine key={z} at={[s * ROW_X, 0, z]} ry={-s * Math.PI / 2} variant={(i + (s > 0 ? 1 : 3)) % 4} win={win && s > 0 && Math.abs(z) < 0.01} frame={frame} />)}
          <mesh position={[s * (ROW_X + 0.42), 2.5, -0.3]} material={mats.wall}><boxGeometry args={[0.1, 1.4, 10.4]} /></mesh>
          <mesh position={[s * (ROW_X + 0.36), 2.35, -0.3]} rotation={[0, -s * Math.PI / 2, 0]} material={mats.strip}><planeGeometry args={[10.2, 0.32]} /></mesh>
          {MZ.map((z, i) => <Tabouret key={`t${z}`} at={[s * 0.3, 0, z]} />)}
        </group>
      ))}
      {/* la machine de Kenji : gros lot, lampe qui clignote, bacs empilés derrière lui */}
      {win && <pointLight position={[0.6, 1.8, 0]} intensity={1.2 * flash} distance={2.5} decay={2} color="#ffcc66" />}
      {bacs > 0 && <Bacs at={[-0.04, 0, 0.36]} n={bacs} cols={2} ry={-Math.PI / 2} />}
      {/* comptoir des lots */}
      <mesh position={[0, 0.52, COUNTER_Z]} material={mats.counter} castShadow receiveShadow><boxGeometry args={[3.4, 1.04, 0.6]} /></mesh>
      <mesh position={[0, 1.06, COUNTER_Z]} material={mats.red}><boxGeometry args={[3.5, 0.05, 0.66]} /></mesh>
      <mesh position={[0, 2.95, COUNTER_Z - 0.2]} material={mats.signL}><planeGeometry args={[2.4, 0.6]} /></mesh>
      <mesh position={[0, 1.6, -7.6]} material={mats.wall}><planeGeometry args={[6, 3.2]} /></mesh>
      {[1.0, 1.5, 2.0, 2.5].map((y) => <mesh key={y} position={[0, y - 0.02, -7.4]} material={mats.counter}><boxGeometry args={[4.8, 0.04, 0.36]} /></mesh>)}
      <Lots />
      {/* portes de sortie */}
      <mesh position={[0, 1.6, 5.4]} rotation={[0, Math.PI, 0]} material={mats.wall}><planeGeometry args={[6, 3.2]} /></mesh>
      <mesh position={[0, 1.15, 5.38]} rotation={[0, Math.PI, 0]} material={mats.door}><planeGeometry args={[1.8, 2.3]} /></mesh>
    </group>
  );
};
