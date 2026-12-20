import React, { useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Salle du trône des Han en 3D : parquet ciré, piliers laqués rouges cerclés d'or, mur du fond
// à claustras lumineuses, estrade et paravent, lanternes rouges suspendues et lampes de bronze.
// Toutes les lumières sont de vraies sources : elles éclairent la jarre et se reflètent dans le bronze.

const LACQUER = new THREE.MeshStandardMaterial({ color: '#8e1d18', roughness: 0.35, metalness: 0.05 });
const BEAM = new THREE.MeshStandardMaterial({ color: '#2e140c', roughness: 0.6 });
const GOLD_TRIM = new THREE.MeshStandardMaterial({ color: '#d9b45a', metalness: 1, roughness: 0.3 });
const WALL = new THREE.MeshStandardMaterial({ color: '#5a1612', roughness: 0.8 });
const PAPER = new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffb860', emissiveIntensity: 1.6, roughness: 1 });
const LANTERN = new THREE.MeshStandardMaterial({ color: '#d8321e', emissive: '#ff5a24', emissiveIntensity: 2.2, roughness: 0.6 });
const FLAME = new THREE.MeshStandardMaterial({ color: '#ffe2a0', emissive: '#ffb04a', emissiveIntensity: 6 });

// Parquet : lames de bois dessinées dans une texture (répétée), vernis brillant
const floorTexture = () => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  for (let i = 0; i < 8; i++) {
    const tone = 44 + ((i * 37) % 18);
    g.fillStyle = `rgb(${tone + 28},${tone},${tone - 20})`;
    g.fillRect(i * 64, 0, 64, 512);
    g.fillStyle = 'rgba(0,0,0,0.5)';
    g.fillRect(i * 64, 0, 3, 512);
    g.fillRect(i * 64, ((i * 173) % 512), 64, 3);
    for (let k = 0; k < 14; k++) {
      g.strokeStyle = `rgba(20,10,4,${0.12 + (k % 3) * 0.05})`;
      g.beginPath();
      const x = i * 64 + 6 + ((k * 13) % 54);
      g.moveTo(x, 0);
      g.bezierCurveTo(x + 6, 170, x - 6, 340, x + 3, 512);
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 6);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

// Environnement pour les reflets métalliques (calculé localement, sans fichier HDR)
const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.35;
    return () => env.dispose();
  }, [gl, scene]);
  return null;
};

const Pillar: React.FC<{ x: number; z: number; h?: number }> = ({ x, z, h = 6 }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, h / 2, 0]} material={LACQUER} castShadow>
      <cylinderGeometry args={[0.32, 0.34, h, 32]} />
    </mesh>
    {[0.25, h - 0.6].map((y) => (
      <mesh key={y} position={[0, y, 0]} material={GOLD_TRIM}>
        <cylinderGeometry args={[0.37, 0.37, 0.16, 32]} />
      </mesh>
    ))}
    <mesh position={[0, 0.06, 0]} material={BEAM}><cylinderGeometry args={[0.46, 0.5, 0.12, 32]} /></mesh>
  </group>
);

const Lattice: React.FC<{ x: number; y: number; z: number; w: number; h: number }> = ({ x, y, z, w, h }) => (
  <group position={[x, y, z]}>
    <mesh material={PAPER}><planeGeometry args={[w, h]} /></mesh>
    {Array.from({ length: 7 }, (_, i) => (
      <mesh key={`v${i}`} position={[-w / 2 + (w / 6) * i, 0, 0.02]} material={BEAM}><boxGeometry args={[0.05, h, 0.04]} /></mesh>
    ))}
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={`h${i}`} position={[0, -h / 2 + (h / 8) * i, 0.02]} material={BEAM}><boxGeometry args={[w, 0.05, 0.04]} /></mesh>
    ))}
    <pointLight position={[0, 0, 0.6]} color="#ffb860" intensity={6} distance={6} decay={2} />
  </group>
);

const Lantern: React.FC<{ x: number; y: number; z: number; intensity?: number }> = ({ x, y, z, intensity = 9 }) => (
  <group position={[x, y, z]}>
    <mesh position={[0, 1.2, 0]} material={BEAM}><cylinderGeometry args={[0.01, 0.01, 2.2, 6]} /></mesh>
    <mesh scale={[1, 1.25, 1]} material={LANTERN}><sphereGeometry args={[0.28, 24, 18]} /></mesh>
    {[-0.34, 0.34].map((dy) => <mesh key={dy} position={[0, dy, 0]} material={GOLD_TRIM}><cylinderGeometry args={[0.13, 0.13, 0.06, 20]} /></mesh>)}
    <pointLight color="#ff7a3a" intensity={intensity} distance={9} decay={2} />
  </group>
);

const Lamp: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.7, 0]} material={GOLD_TRIM}><cylinderGeometry args={[0.04, 0.08, 1.4, 12]} /></mesh>
    <mesh position={[0, 1.42, 0]} material={GOLD_TRIM}><cylinderGeometry args={[0.22, 0.08, 0.1, 20]} /></mesh>
    <mesh position={[0, 1.56, 0]} scale={[1, 1.8, 1]} material={FLAME}><sphereGeometry args={[0.06, 12, 10]} /></mesh>
    <pointLight position={[0, 1.6, 0]} color="#ffb04a" intensity={7} distance={7} decay={2} />
  </group>
);

export const Salle3D: React.FC<{ night?: number }> = ({ night = 0 }) => {
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({ map: floorTexture(), roughness: 0.22, metalness: 0.15 }), []);
  return (
    <group>
      <Env />
      <color attach="background" args={[night > 0.5 ? '#05070f' : '#120806']} />
      <fog attach="fog" args={[night > 0.5 ? '#0b1020' : '#2a120a', 7, 26]} />
      <ambientLight intensity={0.12 + 0.1 * (1 - night)} color={night > 0.5 ? '#6a7cff' : '#ffcf9a'} />
      <hemisphereLight args={['#ffd9a8', '#2a120a', 0.25 * (1 - night)]} />
      {/* parquet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={floorMat} receiveShadow>
        <planeGeometry args={[30, 34]} />
      </mesh>
      {/* tapis rouge vers le trône */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -6]}>
        <planeGeometry args={[2.2, 14]} />
        <meshStandardMaterial color="#7a1a16" roughness={0.9} />
      </mesh>
      {/* mur du fond, poutres, claustras */}
      <mesh position={[0, 4, -12]} material={WALL}><planeGeometry args={[30, 10]} /></mesh>
      <Lattice x={-5} y={2.6} z={-11.9} w={3} h={3.2} />
      <Lattice x={5} y={2.6} z={-11.9} w={3} h={3.2} />
      {[5.6, 6.3].map((y) => <mesh key={y} position={[0, y, -11.8]} material={BEAM}><boxGeometry args={[30, 0.35, 0.4]} /></mesh>)}
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[-13 + i * 2, 5.95, -11.55]} material={GOLD_TRIM}><sphereGeometry args={[0.09, 12, 10]} /></mesh>)}
      {/* estrade, trône et paravent */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.15 + i * 0.3, -9.4 - i * 0.5]} material={BEAM} receiveShadow castShadow>
          <boxGeometry args={[6 - i * 0.8, 0.3, 2 - i * 0.4]} />
        </mesh>
      ))}
      <mesh position={[0, 2.5, -11.2]} material={LACQUER}><boxGeometry args={[4.4, 3.2, 0.12]} /></mesh>
      <mesh position={[0, 2.5, -11.12]} material={GOLD_TRIM}><boxGeometry args={[4.6, 3.4, 0.04]} /></mesh>
      <mesh position={[0, 2.5, -11.08]}><planeGeometry args={[4.2, 3]} /><meshStandardMaterial color="#2a120a" roughness={0.7} /></mesh>
      {[-1.2, 0, 1.2].map((x, i) => (
        <mesh key={x} position={[x, 2.2 + i * 0.3, -11.05]} material={GOLD_TRIM}><torusGeometry args={[0.28, 0.035, 8, 32, Math.PI * 1.5]} /></mesh>
      ))}
      <mesh position={[0, 1.35, -10.4]} material={LACQUER} castShadow><boxGeometry args={[1.4, 1.3, 0.9]} /></mesh>
      <mesh position={[0, 2.1, -10.8]} material={GOLD_TRIM}><boxGeometry args={[1.6, 0.9, 0.12]} /></mesh>
      {/* piliers */}
      {[-6.5, -3.2, 3.2, 6.5].map((x) => [-2.5, -7].map((z) => <Pillar key={`${x}${z}`} x={x} z={z} />))}
      {/* poutres du plafond */}
      {[-2.5, -7].map((z) => <mesh key={z} position={[0, 6, z]} material={BEAM}><boxGeometry args={[16, 0.45, 0.5]} /></mesh>)}
      {/* lumières : lanternes suspendues, lampes de bronze */}
      <Lantern x={-2.2} y={3.6} z={-1.5} />
      <Lantern x={2.4} y={3.8} z={-3} />
      <Lantern x={-3.6} y={4} z={-6.5} intensity={7} />
      <Lantern x={3.4} y={4.1} z={-8} intensity={7} />
      <Lamp x={-2.3} z={1.2} />
      <Lamp x={2.6} z={-0.6} />
      <Lamp x={-1.6} z={-8.2} />
      <Lamp x={1.6} z={-8.2} />
      {/* lumière clé chaude qui sculpte la jarre, contre-jour froid pour détacher les bords */}
      <spotLight position={[2.5, 5, 4]} angle={0.5} penumbra={0.8} intensity={60 * (1 - night * 0.6)} color="#ffd9a0" distance={14} decay={2} castShadow />
      <spotLight position={[-3, 4, -4]} angle={0.6} penumbra={1} intensity={night > 0.5 ? 50 : 25} color={night > 0.5 ? '#8aa8ff' : '#ffb070'} distance={12} decay={2} />
    </group>
  );
};
