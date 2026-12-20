import React, { useMemo } from 'react';
import * as THREE from 'three';
import { floorTex } from '../../three/textures';

// Un observatoire sismologique moderne, la nuit : bureau, sismographe à tambour qui tourne et
// dont l'aiguille trace les secousses, écrans d'ondes, planisphère. `quake` (0 → 1) fait trembler l'aiguille.

const METAL = new THREE.MeshStandardMaterial({ color: '#4a5560', metalness: 0.6, roughness: 0.35 });
const PAPER = new THREE.MeshStandardMaterial({ color: '#cfc8ba', roughness: 1 });

const waveTex = () => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#04121e'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = 'rgba(80,200,255,0.25)'; g.lineWidth = 1;
  for (let x = 0; x < 512; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.strokeStyle = '#4fd8ff'; g.lineWidth = 3; g.beginPath();
  for (let x = 0; x < 512; x++) {
    const amp = x > 220 && x < 360 ? 90 * Math.sin(((x - 220) / 140) * Math.PI) : 6;
    g.lineTo(x, 128 + Math.sin(x * 0.45) * amp * Math.sin(x * 0.07));
  }
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export const Labo: React.FC<{ frame: number; quake: number }> = ({ frame, quake }) => {
  const screen = useMemo(() => { const t = waveTex(); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 1.2 }); }, []);
  const desk = useMemo(() => new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.5, color: '#c8c0b8' }), []);
  // tracé de l'aiguille sur le tambour : spirale qui avance avec le temps
  const trace = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const n = 400;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const ang = -t * Math.PI * 1.6;
      const burst = t > 0.55 && t < 0.8 ? Math.sin(((t - 0.55) / 0.25) * Math.PI) : 0;
      const off = Math.sin(i * 1.7) * (0.004 + burst * 0.05);
      pts.push(new THREE.Vector3(Math.sin(ang) * 0.205, 0.0 + off + t * 0.0, Math.cos(ang) * 0.205));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.0025, 5, false);
  }, []);
  const turn = frame * 0.01;
  const needle = Math.sin(frame * 1.9) * (0.004 + quake * 0.045);
  return (
    <group>
      <color attach="background" args={['#0a1220']} />
      <hemisphereLight args={['#a8c4ff', '#202838', 1.1]} />
      <directionalLight position={[1.5, 2.5, 2]} intensity={1.2} color="#dfe8ff" />
      <pointLight position={[-0.6, 1.4, 0.6]} intensity={2.2} color="#ffd59a" distance={4} decay={2} castShadow />
      <pointLight position={[0.8, 1.2, -0.8]} intensity={4} color="#5fd0ff" distance={4} decay={2} />
      {/* bureau, mur, planisphère */}
      <mesh position={[0, 0.72, 0]} material={desk} receiveShadow><boxGeometry args={[2.4, 0.06, 1.2]} /></mesh>
      <mesh position={[0, 1.6, -1.2]}><planeGeometry args={[6, 3.6]} /><meshStandardMaterial color="#1a2a3c" /></mesh>
      <mesh position={[0.2, 1.95, -1.18]}><planeGeometry args={[1.8, 0.95]} /><meshStandardMaterial color="#2c4660" emissive="#1c3a58" emissiveIntensity={0.6} /></mesh>
      {[-0.7, 0.75].map((x, i) => (
        <group key={i} position={[x, 1.08, -0.38]} rotation={[0, i ? -0.25 : 0.25, 0]}>
          <mesh material={METAL}><boxGeometry args={[0.62, 0.4, 0.04]} /></mesh>
          <mesh position={[0, 0, 0.022]} material={screen}><planeGeometry args={[0.56, 0.34]} /></mesh>
          <mesh position={[0, -0.28, 0]} material={METAL}><boxGeometry args={[0.06, 0.18, 0.06]} /></mesh>
        </group>
      ))}
      {/* sismographe à tambour */}
      <group position={[0, 0.75, 0.15]}>
        <mesh position={[0, 0.06, 0]} material={METAL} castShadow><boxGeometry args={[0.9, 0.12, 0.5]} /></mesh>
        <group position={[0, 0.34, 0]} rotation={[0, 0, Math.PI / 2]}>
          <group rotation={[0, turn, 0]}>
            <mesh material={PAPER} castShadow><cylinderGeometry args={[0.2, 0.2, 0.62, 48]} /></mesh>
            <mesh geometry={trace}><meshBasicMaterial color="#c0302a" /></mesh>
            <mesh geometry={trace} position={[0, 0.12, 0]}><meshBasicMaterial color="#c0302a" /></mesh>
            <mesh geometry={trace} position={[0, -0.12, 0]}><meshBasicMaterial color="#c0302a" /></mesh>
            {Array.from({ length: 6 }, (_, i) => (
              <mesh key={i} position={[0, -0.25 + i * 0.1, 0]}><torusGeometry args={[0.201, 0.0015, 4, 64]} /><meshBasicMaterial color="#9ab0c0" /></mesh>
            ))}
          </group>
          {[-0.33, 0.33].map((y) => <mesh key={y} position={[0, y, 0]} material={METAL}><cylinderGeometry args={[0.05, 0.05, 0.04, 16]} /></mesh>)}
        </group>
        {/* bras et aiguille */}
        <mesh position={[0.05, 0.62, -0.05]} material={METAL}><boxGeometry args={[0.04, 0.5, 0.04]} /></mesh>
        <group position={[0.05, 0.62, -0.05]} rotation={[0, 0, needle * 6]}>
          <mesh position={[0, -0.03, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={METAL}><cylinderGeometry args={[0.006, 0.006, 0.26, 6]} /></mesh>
          <mesh position={[0, -0.06, 0.24]} material={new THREE.MeshStandardMaterial({ color: '#c0302a' })}><sphereGeometry args={[0.012, 8, 6]} /></mesh>
        </group>
      </group>
      {/* lampe de bureau */}
      <group position={[-0.85, 0.75, 0.2]}>
        <mesh position={[0, 0.25, 0]} material={METAL}><cylinderGeometry args={[0.012, 0.012, 0.5, 6]} /></mesh>
        <mesh position={[0.08, 0.5, 0]} rotation={[0, 0, -0.8]} material={METAL}><coneGeometry args={[0.08, 0.12, 16, 1, true]} /></mesh>
        <mesh position={[0.12, 0.46, 0]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color="#fff0c0" emissive="#ffd59a" emissiveIntensity={6} /></mesh>
      </group>
    </group>
  );
};
