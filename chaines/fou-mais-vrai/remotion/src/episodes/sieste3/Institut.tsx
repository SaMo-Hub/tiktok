import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, place, textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import { Ciel } from '../jarre3/Ville';
import { Fauteuil } from './objets';

// L'étude de 2021 : façade de l'Institut du cerveau (Paris), salle de sommeil (fauteuil inclinable,
// électroencéphalogramme, écran de l'exercice), studio du graphique, et la chambre de « toi ».

// --- Façade et parvis. Bâtiment en verre de x ∈ [-15 ; 15], façade en z = -6, entrée en x = 0.
export const Exterieur: React.FC = () => {
  const mats = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d')!;
    const r = rand(8);
    g.fillStyle = '#1c2a3a'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      g.fillStyle = r() < 0.6 ? `rgb(${230 + r() * 25},${190 + r() * 30},${120 + r() * 40})` : '#2a3a52';
      g.fillRect(x * 64 + 4, y * 64 + 4, 56, 56);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(12, 3);
    t.colorSpace = THREE.SRGBColorSpace;
    return {
      glass: new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.3 }),
      frame: new THREE.MeshStandardMaterial({ color: '#d8dade', roughness: 0.5 }),
      pave: new THREE.MeshStandardMaterial({ color: '#8a8478', roughness: 0.9 }),
      sign: new THREE.MeshStandardMaterial({ map: textTex('institut', 2048, 256, '#f4f1ea', [{ text: 'INSTITUT DU CERVEAU', size: 150, y: 132, color: '#1a2a4a' }]), emissive: '#ffffff', emissiveIntensity: 0.25 }),
      leaf: new THREE.MeshStandardMaterial({ color: '#3f6a3a', roughness: 1, flatShading: true }),
      trunk: new THREE.MeshStandardMaterial({ color: '#4a3a2a' }),
    };
  }, []);
  return (
    <group>
      <Ciel top="#1a2050" mid="#6a5a9a" horizon="#f0a070" id="paris-soir" />
      <hemisphereLight args={['#a0a8e0', '#4a3a3a', 0.7]} />
      <directionalLight position={[-20, 10, 15]} intensity={1.6} color="#ffb080" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10]} material={mats.pave} receiveShadow><planeGeometry args={[80, 50]} /></mesh>
      <mesh position={[0, 6, -6]} material={mats.glass}><boxGeometry args={[30, 12, 0.3]} /></mesh>
      <mesh position={[0, 6, -12]} material={mats.frame}><boxGeometry args={[30.4, 12.2, 12]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[-15 + i * 2, 6, -5.8]} material={mats.frame}><boxGeometry args={[0.15, 12, 0.15]} /></mesh>)}
      {[3, 6, 9].map((y) => <mesh key={y} position={[0, y, -5.8]} material={mats.frame}><boxGeometry args={[30, 0.2, 0.2]} /></mesh>)}
      <mesh position={[0, 12.6, -5.7]} material={mats.sign}><planeGeometry args={[12, 1.5]} /></mesh>
      {/* entrée : auvent et portes lumineuses */}
      <mesh position={[0, 3.2, -4.6]} material={mats.frame} castShadow><boxGeometry args={[6, 0.2, 2.6]} /></mesh>
      <mesh position={[0, 1.4, -5.8]}><planeGeometry args={[3.2, 2.8]} /><meshStandardMaterial color="#fff4dc" emissive="#ffe0a8" emissiveIntensity={1.4} /></mesh>
      <pointLight position={[0, 2.6, -3.6]} intensity={8} distance={10} decay={2} color="#ffe0b0" />
      {[[-9, 3], [9, 3], [-12, 9], [12, 9], [-6, 14], [6, 14]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1.2, 0]} material={mats.trunk}><cylinderGeometry args={[0.12, 0.18, 2.4, 8]} /></mesh>
          <mesh position={[0, 3.2, 0]} material={mats.leaf} castShadow><icosahedronGeometry args={[1.5, 1]} /></mesh>
        </group>
      ))}
      {/* réverbères */}
      {[-5, 5].map((x) => (
        <group key={x} position={[x, 0, 2]}>
          <mesh position={[0, 2, 0]}><cylinderGeometry args={[0.05, 0.07, 4, 8]} /><meshStandardMaterial color="#2a2a2a" /></mesh>
          <mesh position={[0, 4.05, 0]}><sphereGeometry args={[0.18, 12, 8]} /><meshStandardMaterial color="#fff" emissive="#ffe0a0" emissiveIntensity={3} /></mesh>
          <pointLight position={[0, 3.8, 0]} intensity={6} distance={9} decay={2} color="#ffd890" />
        </group>
      ))}
    </group>
  );
};

// --- Écran de l'électroencéphalogramme : tracés selon l'état (veille, N1, N2)
export type Stade = 'veille' | 'n1' | 'n2';
const eegTex = (stade: Stade) => {
  const key = `eeg-${stade}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 512; c.height = 320;
  const g = c.getContext('2d')!;
  g.fillStyle = '#081420'; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = 'rgba(80,140,180,0.25)'; g.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 320); g.stroke(); }
  const colors = ['#6af0a0', '#6ad0ff', '#f0d86a', '#ff8a8a'];
  const r = rand(stade.length * 31);
  for (let k = 0; k < 4; k++) {
    g.strokeStyle = colors[k]; g.lineWidth = 2.5; g.beginPath();
    const y0 = 50 + k * 72;
    for (let x = 0; x <= 512; x += 2) {
      let y = 0;
      if (stade === 'veille') y = Math.sin(x * 0.45 + k) * 8 + (r() - 0.5) * 12;
      if (stade === 'n1') y = Math.sin(x * 0.12 + k) * 16 + (r() - 0.5) * 6;
      if (stade === 'n2') y = Math.sin(x * 0.07 + k) * 10 + (x > 180 && x < 240 ? Math.sin(x * 0.9) * 14 : 0) + (x > 330 && x < 370 ? -Math.sin((x - 330) / 40 * Math.PI) * 30 : 0);
      if (x === 0) g.moveTo(x, y0 + y); else g.lineTo(x, y0 + y);
    }
    g.stroke();
  }
  g.fillStyle = '#e8f0f8'; g.font = '900 30px Nunito, sans-serif';
  g.fillText(stade === 'veille' ? 'ÉVEIL' : stade === 'n1' ? 'N1 · SOMNOLENCE' : 'N2 · SOMMEIL', 16, 310);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t);
  return t;
};
const texCache = new Map<string, THREE.CanvasTexture>();

// --- Écran de l'exercice : une suite de chiffres, et l'astuce cachée surlignée
const exoTex = (astuce: boolean) =>
  textTex(`exo-${astuce}`, 1024, 640, '#f4f6f8', [
    { text: 'SUITE N° 17', size: 52, y: 70, color: '#5a6a7a', weight: 800 },
    { text: '1  4  4  9  9  1  9  1', size: 96, y: 230, color: '#1a2a3a' },
    { text: astuce ? '→ 9   9   1   9   1' : '?', size: astuce ? 84 : 120, y: 400, color: astuce ? '#d08a10' : '#c0302a' },
    { text: astuce ? 'la réponse était déjà là !' : 'réponse finale', size: 52, y: 540, color: astuce ? '#d08a10' : '#5a6a7a', weight: 800 },
  ]);

export const EXO_SCREEN: [number, number, number] = [-1.6, 1.16, -1.25];

// --- Salle de sommeil. Pièce x ∈ [-4 ; 4], z ∈ [-3 ; 7], hauteur 2,8. Fauteuil en (0 ; 0 ; 0).
export const Salle: React.FC<{ lights?: number; stade?: Stade; astuce?: boolean; chair?: boolean }> = ({ lights = 1, stade = 'veille', astuce = false, chair = true }) => {
  const mats = useMemo(() => ({
    floor: new THREE.MeshStandardMaterial({ color: '#7a8a96', roughness: 0.6 }),
    wall: new THREE.MeshStandardMaterial({ color: '#c8d2da', roughness: 0.9, side: THREE.DoubleSide }),
    panel: new THREE.MeshStandardMaterial({ color: '#3e5a78', roughness: 1 }),
    desk: new THREE.MeshStandardMaterial({ color: '#e8eaec', roughness: 0.5 }),
    dark: new THREE.MeshStandardMaterial({ color: '#22282e', roughness: 0.5 }),
    ceil: new THREE.MeshStandardMaterial({ color: '#eef0f2', roughness: 0.9, side: THREE.DoubleSide }),
  }), []);
  const eeg = eegTex(stade);
  const exo = exoTex(astuce);
  const panels = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    for (let x = -3.4; x <= 3.4; x += 0.85) for (const y of [1.0, 1.9]) out.push(place(x, y, -2.97, 0, 0.75, 0.8, 0.06));
    return out;
  }, []);
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  return (
    <group>
      <hemisphereLight args={['#dfe8f0', '#3a4048', 0.25 + lights * 0.55]} />
      {lights > 0.05 && <pointLight position={[0, 2.6, 0.8]} intensity={9 * lights} distance={9} decay={2} color="#f4f8ff" castShadow />}
      {/* veilleuse bleue quand la lumière baisse */}
      <pointLight position={[1.6, 0.6, 0.6]} intensity={3 * (1 - lights)} distance={5} decay={2} color="#5a8aff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} material={mats.floor} receiveShadow><planeGeometry args={[8, 10]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.8, 2]} material={mats.ceil}><planeGeometry args={[8, 10]} /></mesh>
      <mesh position={[0, 2.79, 0.8]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[1.4, 0.6]} /><meshStandardMaterial color="#fff" emissive="#f4f8ff" emissiveIntensity={0.1 + lights * 1.6} /></mesh>
      <mesh position={[0, 1.4, -3]} material={mats.wall}><planeGeometry args={[8, 2.8]} /></mesh>
      <Instanced geo={box} mat={mats.panel} mats={panels} />
      <mesh position={[-4, 1.4, 2]} rotation={[0, Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[10, 2.8]} /></mesh>
      <mesh position={[4, 1.4, 2]} rotation={[0, -Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[10, 2.8]} /></mesh>
      <mesh position={[0, 1.4, 7]} rotation={[0, Math.PI, 0]} material={mats.wall}><planeGeometry args={[8, 2.8]} /></mesh>
      {/* chariot de l'EEG à droite du fauteuil */}
      <group position={[1.3, 0, -0.3]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.5, 0]} material={mats.desk} castShadow><boxGeometry args={[0.6, 1.0, 0.5]} /></mesh>
        <mesh position={[0, 1.35, 0]} material={mats.dark} castShadow><boxGeometry args={[0.72, 0.48, 0.05]} /></mesh>
        <mesh position={[0, 1.35, 0.03]}><planeGeometry args={[0.68, 0.43]} /><meshStandardMaterial map={eeg} emissiveMap={eeg} emissive="#ffffff" emissiveIntensity={1.1} /></mesh>
      </group>
      {/* bureau de l'exercice à gauche */}
      <group position={[-1.6, 0, -1.5]}>
        <mesh position={[0, 0.74, 0]} material={mats.desk} castShadow receiveShadow><boxGeometry args={[1.4, 0.05, 0.7]} /></mesh>
        {[-0.65, 0.65].map((x) => <mesh key={x} position={[x, 0.37, 0]} material={mats.desk}><boxGeometry args={[0.05, 0.74, 0.65]} /></mesh>)}
        <mesh position={[0, 1.16, 0.2]} material={mats.dark} castShadow><boxGeometry args={[0.8, 0.5, 0.04]} /></mesh>
        <mesh position={[0, 1.16, 0.225]}><planeGeometry args={[0.76, 0.46]} /><meshStandardMaterial map={exo} emissiveMap={exo} emissive="#ffffff" emissiveIntensity={0.3} /></mesh>
        <mesh position={[0, 0.78, 0.4]} material={mats.dark}><boxGeometry args={[0.5, 0.02, 0.16]} /></mesh>
      </group>
      {chair && <Fauteuil at={[0, 0, 0]} color="#5a6a7a" seam="#3a4652" />}
      {/* fils de l'EEG du chariot vers le fauteuil */}
      {chair && [0, 1, 2].map((i) => (
        <mesh key={i} position={[0.65, 1.05 - i * 0.04, -0.2]} rotation={[0, 0, 1.2 + i * 0.05]}><cylinderGeometry args={[0.006, 0.006, 1.0, 4]} /><meshStandardMaterial color={['#3a6aaa', '#aa3a3a', '#3aaa6a'][i]} /></mesh>
      ))}
    </group>
  );
};

// --- Studio du graphique : trois colonnes qui montent. Colonnes en x = -1,1 / 0 / 1,1, sol en y = 0.
export const BAR_X = [-1.1, 0, 1.1];
export const BAR_H = (pct: number) => (pct / 100) * 2.6;
export const BARS = [
  { pct: 83, color: '#4fbf6a', label: 'SOMNOLENCE' },
  { pct: 30, color: '#9aa4ae', label: 'ÉVEILLÉS' },
  { pct: 14, color: '#7a5ad8', label: 'SOMMEIL PROFOND' },
];
// Pourcentage au-dessus d'une colonne, dessiné dans la scène : en HTML par-dessus le canvas, Chrome l'oubliait sur certaines images du rendu
const pctCache = new Map<string, THREE.CanvasTexture>();
const pctTex = (v: number, color: string) => {
  const key = `${v}-${color}`;
  const hit = pctCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = 640; c.height = 280;
  const g = c.getContext('2d')!;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 170px Nunito, sans-serif';
  g.lineJoin = 'round';
  g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillText(`${v} %`, 320, 152);
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 30; g.strokeText(`${v} %`, 320, 138);
  g.fillStyle = color; g.fillText(`${v} %`, 320, 138);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  pctCache.set(key, t);
  return t;
};

export const Graphique: React.FC<{ grow: [number, number, number]; frame: number; labelOn?: [boolean, boolean, boolean]; pk?: [number, number, number] }> = ({ grow, frame, labelOn = [true, true, true], pk = [0, 0, 0] }) => {
  const labels = useMemo(() => BARS.map((b) => textTex(`bar-${b.label}`, 512, 160, 'rgba(0,0,0,0)', [{ text: b.label, size: b.label.length > 12 ? 50 : 64, y: 80, color: '#f4f1ea' }])), []);
  const grid = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = '#141a3a'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(120,150,255,0.35)'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(30, 30);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group>
      <Ciel top="#05081a" mid="#141a40" horizon="#2a2a6a" id="studio" />
      <hemisphereLight args={['#b0c0ff', '#101020', 0.6]} />
      <directionalLight position={[3, 6, 5]} intensity={2.6} color="#ffffff" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-3, 2, 2]} intensity={6} distance={10} decay={2} color="#7a6aff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><meshStandardMaterial map={grid} roughness={0.4} metalness={0.2} /></mesh>
      {BARS.map((b, i) => {
        const h = Math.max(0.001, BAR_H(b.pct) * grow[i]);
        const pulse = grow[i] >= 1 ? 1 + Math.sin(frame / 6) * 0.04 : 1;
        // colonne pas encore annoncée : ni socle plat, ni étiquette
        if (grow[i] <= 0) return null;
        return (
          <group key={i} position={[BAR_X[i], 0, 0]}>
            <mesh position={[0, h / 2, 0]} castShadow><boxGeometry args={[0.8, h, 0.8]} /><meshStandardMaterial color={b.color} roughness={0.35} emissive={b.color} emissiveIntensity={0.25 * pulse} /></mesh>
            {pk[i] > 0 && (
              <mesh position={[0, h + 0.36, 0.2]} scale={[pk[i], pk[i], 1]} renderOrder={3}>
                <planeGeometry args={[1.5, 0.656]} />
                <meshBasicMaterial map={pctTex(Math.round(b.pct * Math.min(1, grow[i])), b.color)} transparent depthWrite={false} depthTest={false} toneMapped={false} />
              </mesh>
            )}
            {labelOn[i] && <mesh position={[0, 0.01, 0.75]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.1, 0.34]} /><meshBasicMaterial map={labels[i]} transparent depthWrite={false} /></mesh>}
          </group>
        );
      })}
    </group>
  );
};

// --- La chambre de « toi », la nuit. Bureau contre le mur z = -2, lampe, ordinateur, boulettes de papier.
export const CHAMBRE_DESK: [number, number, number] = [0, 0, -1.4];
export const Chambre: React.FC = () => {
  const mats = useMemo(() => ({
    wall: new THREE.MeshStandardMaterial({ color: '#3a4a6a', roughness: 0.95, side: THREE.DoubleSide }),
    floor: new THREE.MeshStandardMaterial({ color: '#6a4a3a', roughness: 0.8 }),
    desk: new THREE.MeshStandardMaterial({ color: '#c9a77a', roughness: 0.55 }),
    paper: new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.9, flatShading: true }),
    dark: new THREE.MeshStandardMaterial({ color: '#22262e', roughness: 0.5 }),
  }), []);
  const boules = useMemo(() => {
    const r = rand(12);
    return Array.from({ length: 9 }, () => [(r() - 0.5) * 1.4, r() < 0.5 ? 0.82 : 0.06, -1.4 + (r() - 0.5) * 0.5 + (r() < 0.5 ? 0 : 0.8)] as [number, number, number]);
  }, []);
  return (
    <group>
      <hemisphereLight args={['#6a7aaa', '#1a1a2a', 0.35]} />
      <pointLight position={[0.75, 1.3, -1.5]} intensity={2.2} distance={4} decay={2} color="#ffc070" castShadow />
      <pointLight position={[-0.55, 1.0, -1.1]} intensity={0.8} distance={2} decay={2} color="#8ab8ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mats.floor} receiveShadow><planeGeometry args={[6, 6]} /></mesh>
      <mesh position={[0, 1.4, -2]} material={mats.wall}><planeGeometry args={[6, 2.8]} /></mesh>
      <mesh position={[-2.5, 1.4, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[6, 2.8]} /></mesh>
      <mesh position={[2.5, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[6, 2.8]} /></mesh>
      {/* fenêtre avec la lune */}
      <mesh position={[-1.4, 1.75, -1.99]}><planeGeometry args={[0.9, 0.9]} /><meshBasicMaterial color="#0c1430" /></mesh>
      <mesh position={[-1.25, 1.9, -1.98]}><circleGeometry args={[0.1, 24]} /><meshBasicMaterial color="#f4f0d8" /></mesh>
      {[-0.45, 0, 0.45].map((d) => <mesh key={d} position={[-1.4 + d, 1.75, -1.97]}><boxGeometry args={[0.04, 0.9, 0.03]} /><meshStandardMaterial color="#e8e6e0" /></mesh>)}
      {/* bureau */}
      <group position={CHAMBRE_DESK}>
        <mesh position={[0, 0.76, 0]} material={mats.desk} castShadow receiveShadow><boxGeometry args={[1.6, 0.05, 0.75]} /></mesh>
        {[-0.75, 0.75].map((x) => <mesh key={x} position={[x, 0.38, 0]} material={mats.desk}><boxGeometry args={[0.05, 0.76, 0.7]} /></mesh>)}
        <mesh position={[0.6, 1.0, -0.2]} material={mats.dark}><cylinderGeometry args={[0.012, 0.012, 0.45, 6]} /></mesh>
        <mesh position={[0.55, 1.22, -0.12]} rotation={[0.6, 0, 0]}><coneGeometry args={[0.1, 0.14, 20, 1, true]} /><meshStandardMaterial color="#e0b040" side={THREE.DoubleSide} emissive="#ffb040" emissiveIntensity={0.6} /></mesh>
        <mesh position={[-0.55, 0.79, 0.12]} material={mats.dark}><boxGeometry args={[0.5, 0.02, 0.34]} /></mesh>
        <mesh position={[-0.55, 0.95, -0.06]} rotation={[-0.25, 0.5, 0]} material={mats.dark}><boxGeometry args={[0.5, 0.32, 0.02]} /></mesh>
        <mesh position={[-0.545, 0.95, -0.048]} rotation={[-0.25, 0.5, 0]}><planeGeometry args={[0.46, 0.28]} /><meshStandardMaterial color="#d8e8ff" emissive="#8ab8ff" emissiveIntensity={0.5} /></mesh>
      </group>
      {boules.map((p, i) => <mesh key={i} position={p} material={mats.paper} castShadow><icosahedronGeometry args={[0.05, 0]} /></mesh>)}
    </group>
  );
};
