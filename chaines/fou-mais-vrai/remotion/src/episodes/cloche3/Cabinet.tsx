import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, place, textTex } from '../../three/Instanced';
import { floorTex, rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Bougie, Cercueil, Treteaux } from './objets';

// Le cabinet d'un inventeur du XIXe siècle : papier peint, parquet, bureau couvert de plans, bibliothèque,
// fenêtre (jour ou nuit), bougies. Sert aussi de salle de présentation à Paris en 1897 (`paris` : papier
// peint rouge, lustre, affiche « LE KARNICE », cercueil sur tréteaux au centre).
// Unités : mètres. Pièce x ∈ [-3,5 ; 3,5], z ∈ [-3 ; 4], plafond en y = 3,2.
//   bureau centré en (0 ; 0 ; -1,5) le long de x, plateau à 0,78 m ; l'inventeur se tient derrière (z ≈ -2,1)
//   fenêtre dans le mur du fond (x = -1,9) ; bibliothèque à droite (x = 2) ; cercueil (paris) en (0 ; 0 ; -0,9)

export const DESK: V3 = [0, 0, -1.5];
export const DESK_TOP = 0.78;
export const COFFIN_P: V3 = [0, 0.78, -0.9];

const papier = (key: string, base: string, motif: string) => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.fillStyle = motif;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const cx = x * 64 + (y % 2) * 32 + 16, cy = y * 64 + 32;
    g.beginPath(); g.ellipse(cx, cy, 8, 16, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(cx, cy, 16, 6, 0, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = 'rgba(0,0,0,0.08)';
  for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 3, 256);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 4); t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Plan sur papier bleu : cercueil, tube, cloche et ficelles
export const planTex = (titre: string) => {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 720;
  const g = c.getContext('2d')!;
  g.fillStyle = '#1f4a8a'; g.fillRect(0, 0, 1024, 720);
  g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 1;
  for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 720); g.stroke(); }
  for (let y = 0; y < 720; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.strokeStyle = '#eef4ff'; g.lineWidth = 6;
  g.strokeRect(160, 470, 640, 150); // cercueil
  g.beginPath(); g.moveTo(170, 420); g.lineTo(860, 420); g.stroke(); // surface
  g.strokeRect(560, 220, 60, 250); // tube
  g.beginPath(); g.arc(590, 180, 40, Math.PI, 0); g.lineTo(640, 215); g.lineTo(540, 215); g.closePath(); g.stroke(); // cloche
  g.setLineDash([12, 10]); g.lineWidth = 4;
  for (const [x, y] of [[260, 560], [420, 540], [700, 545]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(590, 470); g.lineTo(590, 215); g.stroke(); }
  g.setLineDash([]);
  g.fillStyle = '#eef4ff'; g.font = '900 54px Georgia, serif'; g.textAlign = 'center';
  g.fillText(titre, 512, 80);
  g.font = '700 30px Georgia, serif';
  g.fillText('A', 590, 140); g.fillText('B', 650, 340); g.fillText('C', 480, 600);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

// Livres de la bibliothèque
const Livres: React.FC<{ x: number }> = ({ x }) => {
  const { sets } = useMemo(() => {
    const r = rand(9);
    const sets: THREE.Matrix4[][] = [[], [], [], []];
    for (const y of [0.42, 0.92, 1.42, 1.92, 2.42]) for (let px = x - 0.8; px < x + 0.8; px += 0.06 + r() * 0.03) {
      if (r() < 0.08) continue;
      const h = 0.28 + r() * 0.12;
      sets[Math.floor(r() * 4)].push(place(px, y + h / 2, -2.82, 0, 0.05, h, 0.24));
    }
    return { sets };
  }, [x]);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const mats = useMemo(() => ['#7a2a22', '#2a4a3a', '#3a3a6a', '#8a6a3a'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })), []);
  return <>{sets.map((m, i) => <Instanced key={i} geo={geo} mat={mats[i]} mats={m} />)}</>;
};

export type CabinetProps = { frame: number; nuit?: boolean; paris?: boolean; plan?: string; desk?: boolean; candles?: number };

export const Cabinet: React.FC<CabinetProps> = ({ frame, nuit = false, paris = false, plan = 'BREVET', desk = true, candles = 1 }) => {
  const mats = useMemo(() => {
    const f = floorTex().clone(); f.needsUpdate = true; f.repeat.set(7, 7);
    return {
      floor: new THREE.MeshStandardMaterial({ map: f, roughness: 0.6 }),
      wall: new THREE.MeshStandardMaterial({ map: paris ? papier('papier-paris', '#8a2a2a', '#b8483a') : papier('papier-cabinet', '#3e5a4a', '#5a7a5a'), roughness: 0.9, side: THREE.DoubleSide }),
      ceil: new THREE.MeshStandardMaterial({ color: '#e8dcc4', roughness: 0.9, side: THREE.DoubleSide }),
      wood: new THREE.MeshStandardMaterial({ color: '#5a3420', roughness: 0.55 }),
      dark: new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.6 }),
      brass: new THREE.MeshStandardMaterial({ color: '#c99a3a', metalness: 0.9, roughness: 0.3 }),
      sky: new THREE.MeshBasicMaterial({ color: nuit ? '#1a2a5a' : '#cfe0ee' }),
      plan: new THREE.MeshStandardMaterial({ map: planTex(plan), roughness: 0.8 }),
      affiche: new THREE.MeshStandardMaterial({ map: textTex('affiche-karnice', 512, 720, '#efe2c4', [
        { text: 'LE KARNICE', size: 82, y: 120, color: '#7a1a1a', weight: 900, font: 'Georgia, serif' },
        { text: 'appareil de sauvetage', size: 40, y: 200, color: '#2a2a2a', weight: 700, font: 'Georgia, serif' },
        { text: 'des personnes', size: 40, y: 250, color: '#2a2a2a', weight: 700, font: 'Georgia, serif' },
        { text: 'enterrées vivantes', size: 40, y: 300, color: '#2a2a2a', weight: 700, font: 'Georgia, serif' },
        { text: '— brevet du comte —', size: 36, y: 470, color: '#7a1a1a', weight: 700, font: 'Georgia, serif' },
        { text: 'PARIS · 1897', size: 54, y: 650, color: '#7a1a1a', weight: 900, font: 'Georgia, serif' },
      ], '#7a1a1a'), roughness: 0.8 }),
      cadre: new THREE.MeshStandardMaterial({ color: '#6a5a3a', roughness: 0.8 }),
      tableau: new THREE.MeshStandardMaterial({ color: paris ? '#4a5a3a' : '#7a6a4a', roughness: 0.9 }),
      lustre: new THREE.MeshBasicMaterial({ color: '#ffe0a0', toneMapped: false }),
    };
  }, [nuit, paris, plan]);
  return (
    <group>
      <hemisphereLight args={[nuit ? '#6a70a0' : '#fff0d8', '#2a1a10', nuit ? 0.3 : 0.6]} />
      <directionalLight position={[-6, 6, -8]} intensity={nuit ? 0.4 : 2.0} color={nuit ? '#8aa0ff' : '#ffe2b0'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0005} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} material={mats.floor} receiveShadow><planeGeometry args={[7, 7]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.2, 0.5]} material={mats.ceil}><planeGeometry args={[7, 7]} /></mesh>
      {/* tapis */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -0.6]} receiveShadow><planeGeometry args={[3.6, 2.6]} /><meshStandardMaterial color={paris ? '#3a2a5a' : '#7a3a22'} roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -0.6]}><ringGeometry args={[0.9, 1.0, 4, 1, Math.PI / 4]} /><meshStandardMaterial color="#d9a24a" /></mesh>
      {/* mur du fond (z = -3) percé d'une fenêtre (x ∈ [-2,5 ; -1,3], y ∈ [0,9 ; 2,5]) */}
      <mesh position={[0.6, 1.6, -3]} material={mats.wall}><planeGeometry args={[3.8, 3.2]} /></mesh>
      <mesh position={[-3.1, 1.6, -3]} material={mats.wall}><planeGeometry args={[1.2, 3.2]} /></mesh>
      <mesh position={[-1.9, 0.45, -3]} material={mats.wall}><planeGeometry args={[1.2, 0.9]} /></mesh>
      <mesh position={[-1.9, 2.85, -3]} material={mats.wall}><planeGeometry args={[1.2, 0.7]} /></mesh>
      <mesh position={[-1.9, 1.7, -3.3]} material={mats.sky}><planeGeometry args={[1.4, 1.8]} /></mesh>
      {[-2.5, -1.9, -1.3].map((x) => <mesh key={x} position={[x, 1.7, -2.98]} material={mats.dark}><boxGeometry args={[0.06, 1.6, 0.06]} /></mesh>)}
      {[0.9, 1.7, 2.5].map((y) => <mesh key={y} position={[-1.9, y, -2.98]} material={mats.dark}><boxGeometry args={[1.2, 0.06, 0.06]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={s} position={[-1.9 + s * 0.75, 1.75, -2.9]} material={mats.tableau}><boxGeometry args={[0.3, 2.3, 0.05]} /></mesh>)}
      {/* murs latéraux et de devant */}
      <mesh position={[-3.5, 1.6, 0.5]} rotation={[0, Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[7, 3.2]} /></mesh>
      <mesh position={[3.5, 1.6, 0.5]} rotation={[0, -Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[7, 3.2]} /></mesh>
      <mesh position={[0, 1.6, 4]} rotation={[0, Math.PI, 0]} material={mats.wall}><planeGeometry args={[7, 3.2]} /></mesh>
      {/* plinthes */}
      <mesh position={[0, 0.08, -2.98]} material={mats.dark}><boxGeometry args={[7, 0.16, 0.04]} /></mesh>
      {/* bibliothèque */}
      <mesh position={[2, 1.4, -2.85]} material={mats.wood} castShadow><boxGeometry args={[1.8, 2.8, 0.36]} /></mesh>
      {[0.4, 0.9, 1.4, 1.9, 2.4].map((y) => <mesh key={y} position={[2, y, -2.66]} material={mats.dark}><boxGeometry args={[1.76, 0.04, 0.04]} /></mesh>)}
      <Livres x={2} />
      {/* tableaux aux murs */}
      {[[-3.47, 1.9, -0.8], [3.47, 1.9, 0.6]].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh material={mats.cadre}><boxGeometry args={[0.9, 0.7, 0.05]} /></mesh>
          <mesh position={[0, 0, 0.03]} material={mats.tableau}><planeGeometry args={[0.76, 0.56]} /></mesh>
        </group>
      ))}
      {paris && <mesh position={[0.6, 1.75, -2.97]} material={mats.affiche}><planeGeometry args={[0.85, 1.2]} /></mesh>}
      {/* bureau couvert de plans */}
      {desk && (
        <group position={DESK}>
          <mesh position={[0, DESK_TOP - 0.03, 0]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[1.7, 0.06, 0.85]} /></mesh>
          {[[-0.78, -0.36], [0.78, -0.36], [-0.78, 0.36], [0.78, 0.36]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, (DESK_TOP - 0.06) / 2, z]} material={mats.dark}><boxGeometry args={[0.07, DESK_TOP - 0.06, 0.07]} /></mesh>)}
          <mesh position={[0.05, DESK_TOP + 0.002, 0.05]} rotation={[-Math.PI / 2, 0, 0.08]} material={mats.plan}><planeGeometry args={[0.9, 0.63]} /></mesh>
          <mesh position={[-0.6, DESK_TOP + 0.05, -0.2]} material={mats.dark}><cylinderGeometry args={[0.04, 0.05, 0.1, 12]} /></mesh>
          <mesh position={[-0.58, DESK_TOP + 0.16, -0.2]} rotation={[0, 0, -0.3]}><cylinderGeometry args={[0.004, 0.006, 0.22, 4]} /><meshStandardMaterial color="#f4f0e6" /></mesh>
          {candles > 0 && <Bougie at={[0.65, DESK_TOP, -0.25]} frame={frame} light={candles * (nuit ? 1.4 : 0.5)} />}
        </group>
      )}
      {paris && (
        <group>
          <Treteaux at={[0, 0, COFFIN_P[2]]} />
          <Cercueil at={COFFIN_P} lid={false} />
          {/* lustre */}
          <group position={[0, 2.7, -0.6]}>
            <mesh position={[0, 0.3, 0]} material={mats.brass}><cylinderGeometry args={[0.01, 0.01, 0.6, 4]} /></mesh>
            <mesh material={mats.brass}><torusGeometry args={[0.4, 0.02, 8, 32]} /></mesh>
            {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.785) * 0.4, 0.08, Math.sin(i * 0.785) * 0.4]} material={mats.lustre}><sphereGeometry args={[0.035, 8, 6]} /></mesh>)}
            <pointLight position={[0, -0.1, 0]} intensity={6} distance={7} decay={2} color="#ffd090" />
          </group>
        </group>
      )}
      {nuit && <pointLight position={[0.65, 1.4, -1.0]} intensity={1.2 * candles} distance={4} decay={2} color="#ffb060" />}
    </group>
  );
};
