import React, { useMemo } from 'react';
import * as THREE from 'three';
import { rand } from '../../three/textures';
import { Ciel } from '../jarre3/Ville';
import { Fauteuil } from './objets';

// L'atelier de Dalí au bord de la mer (murs chaulés, tomettes, grande baie sur la crique),
// un chevalet avec une toile, une montre molle qui coule du bord de la table.
// Unités : mètres. Pièce x ∈ [-4 ; 4], z ∈ [-3 ; 5], baie dans le mur du fond (z = -3).
// Fauteuil en (0 ; 0 ; 0,4) tourné vers +z.

export const DALI_CHAIR: [number, number, number] = [0, 0, 0.4];

const tomettes = () => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d')!;
  const r = rand(5);
  g.fillStyle = '#6a3018'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const t = 0.85 + r() * 0.25;
    g.fillStyle = `rgb(${186 * t},${92 * t},${52 * t})`;
    g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 8);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Toile sur le chevalet : désert, ciel jaune, montres qui coulent (dessin simple)
const toile = () => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 400;
  const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 400);
  gr.addColorStop(0, '#f0c060'); gr.addColorStop(0.55, '#f8e2a8'); gr.addColorStop(0.56, '#8a6a3a'); gr.addColorStop(1, '#5a3a1a');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 400);
  g.fillStyle = '#6a8ab0'; g.fillRect(0, 200, 512, 22);
  g.fillStyle = '#3a2a1a'; g.fillRect(90, 150, 14, 120); g.fillRect(90, 150, 90, 10);
  const montre = (x: number, y: number, s: number) => {
    g.fillStyle = '#d8dce8'; g.strokeStyle = '#2a2a2a'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x - 40 * s, y); g.quadraticCurveTo(x, y - 34 * s, x + 40 * s, y); g.quadraticCurveTo(x + 46 * s, y + 70 * s, x + 10 * s, y + 90 * s); g.quadraticCurveTo(x - 20 * s, y + 40 * s, x - 40 * s, y); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + 6 * s, y + 30 * s); g.stroke();
  };
  montre(160, 165, 1); montre(360, 270, 0.9);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Montre molle : disque dont la partie au-delà du bord de la table retombe
const MontreMolle: React.FC<{ at: [number, number, number]; frame: number }> = ({ at, frame }) => {
  const geo = useMemo(() => {
    const g = new THREE.CircleGeometry(0.2, 40, 0, Math.PI * 2);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      if (x > 0.06) {
        const d = x - 0.06;
        p.setX(i, 0.06 + Math.sin(d * 4) / 4);
        p.setY(i, -(1 - Math.cos(d * 4)) / 4 - d * 0.6);
      }
    }
    g.computeVertexNormals();
    return g;
  }, []);
  void frame;
  return (
    <group position={at}>
      <mesh geometry={geo} castShadow><meshStandardMaterial color="#dfe3ee" metalness={0.3} roughness={0.35} side={THREE.DoubleSide} /></mesh>
      <mesh position={[-0.05, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0.6]}><planeGeometry args={[0.012, 0.14]} /><meshBasicMaterial color="#222" /></mesh>
      <mesh position={[-0.05, 0.004, 0]}><torusGeometry args={[0.2, 0.012, 6, 40, Math.PI]} /><meshStandardMaterial color="#c99a3a" metalness={0.9} roughness={0.3} /></mesh>
    </group>
  );
};

export const Atelier: React.FC<{ frame: number }> = ({ frame }) => {
  const mats = useMemo(() => ({
    floor: new THREE.MeshStandardMaterial({ map: tomettes(), roughness: 0.75 }),
    wall: new THREE.MeshStandardMaterial({ color: '#f2ece0', roughness: 0.95, side: THREE.DoubleSide }),
    wood: new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.6 }),
    toile: new THREE.MeshStandardMaterial({ map: toile(), roughness: 0.9 }),
    sea: new THREE.MeshStandardMaterial({ color: '#2f7fb0', roughness: 0.15, metalness: 0.2, emissive: '#1a4a7a', emissiveIntensity: 0.4 }),
    hill: new THREE.MeshStandardMaterial({ color: '#a89a6a', roughness: 1, flatShading: true }),
  }), []);
  const t = frame / 30;
  return (
    <group>
      <Ciel top="#3f8ad8" mid="#8cc4ee" horizon="#f4ead2" id="cadaques" />
      <hemisphereLight args={['#eaf4ff', '#8a5a3a', 0.5]} />
      <directionalLight position={[3, 8, -12]} intensity={2.4} color="#fff2d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0005} />
      <pointLight position={[0, 2.6, 2.5]} intensity={1.2} distance={7} decay={2} color="#fff0d8" />
      {/* sol, plafond, murs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]} material={mats.floor} receiveShadow><planeGeometry args={[8, 8]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.2, 1]} material={mats.wall}><planeGeometry args={[8, 8]} /></mesh>
      {[-1.6, 0.4, 2.4].map((z) => <mesh key={z} position={[0, 3.1, z]} material={mats.wood}><boxGeometry args={[8, 0.16, 0.16]} /></mesh>)}
      <mesh position={[-4, 1.6, 1]} rotation={[0, Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[8, 3.2]} /></mesh>
      <mesh position={[4, 1.6, 1]} rotation={[0, -Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[8, 3.2]} /></mesh>
      <mesh position={[0, 1.6, 5]} rotation={[0, Math.PI, 0]} material={mats.wall}><planeGeometry args={[8, 3.2]} /></mesh>
      {/* mur du fond percé d'une grande baie */}
      <mesh position={[-3, 1.6, -3]} material={mats.wall}><planeGeometry args={[2, 3.2]} /></mesh>
      <mesh position={[3, 1.6, -3]} material={mats.wall}><planeGeometry args={[2, 3.2]} /></mesh>
      <mesh position={[0, 0.35, -3]} material={mats.wall}><planeGeometry args={[4, 0.7]} /></mesh>
      <mesh position={[0, 2.95, -3]} material={mats.wall}><planeGeometry args={[4, 0.5]} /></mesh>
      {[-2, 0, 2].map((x) => <mesh key={x} position={[x, 1.7, -3]}><boxGeometry args={[0.08, 2.0, 0.1]} /><meshStandardMaterial color="#3a6a8a" /></mesh>)}
      <mesh position={[0, 0.7, -3]}><boxGeometry args={[4, 0.08, 0.1]} /><meshStandardMaterial color="#3a6a8a" /></mesh>
      {/* la crique : mer, collines, barque */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, -60]} material={mats.sea}><planeGeometry args={[400, 120]} /></mesh>
      {[[-30, -40, 14], [-10, -70, 22], [25, -50, 16], [45, -80, 26]].map(([x, z, s], i) => <mesh key={i} position={[x, -2, z]} scale={[s * 1.6, s * 0.5, s]} material={mats.hill}><icosahedronGeometry args={[1, 1]} /></mesh>)}
      <group position={[-4, -1.9 + Math.sin(t) * 0.05, -22]} rotation={[0, 0.4, Math.sin(t * 0.8) * 0.04]}>
        <mesh><boxGeometry args={[2.4, 0.4, 0.8]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
        <mesh position={[0, 0.25, 0]}><boxGeometry args={[2.4, 0.1, 0.84]} /><meshStandardMaterial color="#c0302a" /></mesh>
      </group>
      {/* chevalet et toile */}
      <group position={[-1.7, 0, -1.0]} rotation={[0, 0.5, 0]}>
        {[-0.35, 0.35].map((x) => <mesh key={x} position={[x, 0.85, 0]} rotation={[0.08, 0, x > 0 ? -0.08 : 0.08]} material={mats.wood}><boxGeometry args={[0.05, 1.7, 0.05]} /></mesh>)}
        <mesh position={[0, 0.8, -0.35]} rotation={[-0.35, 0, 0]} material={mats.wood}><boxGeometry args={[0.05, 1.7, 0.05]} /></mesh>
        <mesh position={[0, 0.78, 0.04]} material={mats.wood}><boxGeometry args={[0.85, 0.05, 0.08]} /></mesh>
        <mesh position={[0, 1.2, 0.07]} rotation={[-0.08, 0, 0]} material={mats.toile} castShadow><boxGeometry args={[0.95, 0.75, 0.03]} /></mesh>
      </group>
      {/* table basse et montre molle */}
      <group position={[1.4, 0, -0.6]}>
        <mesh position={[0, 0.55, 0]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[0.8, 0.05, 0.6]} /></mesh>
        {[[-0.35, -0.25], [0.35, -0.25], [-0.35, 0.25], [0.35, 0.25]].map(([x, z], i) => <mesh key={i} position={[x, 0.27, z]} material={mats.wood}><boxGeometry args={[0.05, 0.54, 0.05]} /></mesh>)}
        <MontreMolle at={[0.34, 0.585, 0.05]} frame={frame} />
        {/* pinceaux dans un pot */}
        <mesh position={[-0.25, 0.65, -0.1]}><cylinderGeometry args={[0.06, 0.05, 0.16, 16]} /><meshStandardMaterial color="#3a6a8a" /></mesh>
        {[-0.03, 0, 0.03].map((d) => <mesh key={d} position={[-0.25 + d, 0.8, -0.1]} rotation={[0, 0, d * 4]}><cylinderGeometry args={[0.006, 0.006, 0.3, 6]} /><meshStandardMaterial color="#c0302a" /></mesh>)}
      </group>
      <Fauteuil at={DALI_CHAIR} color="#2f5f7a" seam="#1a3a4a" />
    </group>
  );
};
