import React, { useMemo } from 'react';
import * as THREE from 'three';
import { bronzeTex } from '../../three/textures';

// L'intérieur de la jarre : paroi en bronze vue du dedans, lumière qui entre par les huit ouvertures
// des dragons, un lourd pendule suspendu au centre, huit tiges qui rayonnent vers les dragons.
// `swing` (0 → 1) incline le pendule vers l'ouest (dragon 6) ; `push` (0 → 1) fait avancer la tige touchée.

const GOLD = new THREE.MeshStandardMaterial({ color: '#d29a34', metalness: 1, roughness: 0.25 });
const IRON = new THREE.MeshStandardMaterial({ color: '#3a3430', metalness: 0.7, roughness: 0.45 });
const HOLE = new THREE.MeshStandardMaterial({ color: '#fff2c8', emissive: '#ffd27a', emissiveIntensity: 4 });

export const WEST = 6; // index du dragon de l'ouest
const R = 0.88;

export const Mecanisme: React.FC<{ swing: number; push: number; frame: number }> = ({ swing, push, frame }) => {
  const wall = useMemo(() => {
    const pts = [[0.82, 0], [0.86, 0.3], [0.95, 0.8], [0.98, 1.3], [0.96, 1.75], [0.92, 2.05], [0.86, 2.25], [0.74, 2.5], [0.56, 2.64], [0.3, 2.74], [0, 2.78]].map(([r, y]) => new THREE.Vector2(r, y));
    return new THREE.LatheGeometry(pts, 96);
  }, []);
  const mat = useMemo(() => {
    const t = bronzeTex().clone();
    t.repeat.set(3, 1);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, metalness: 0.3, roughness: 0.6, side: THREE.BackSide, color: '#c8a888' });
  }, []);
  // le pendule penche vers l'ouest (axe x négatif pour le dragon 6 : angle 270°)
  const a = (WEST / 8) * Math.PI * 2;
  const dir = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
  const tilt = swing * 0.32 + Math.sin(frame / 7) * 0.012;
  const axis = new THREE.Vector3(dir.z, 0, -dir.x); // perpendiculaire horizontale
  const q = new THREE.Quaternion().setFromAxisAngle(axis, tilt);
  return (
    <group>
      <color attach="background" args={['#0c0806']} />
      <hemisphereLight args={['#ffd9a0', '#2a1a10', 0.9]} />
      <pointLight position={[0, 2.3, 0]} intensity={4} color="#ffd9a0" distance={4} decay={2} castShadow />
      <pointLight position={[0.5, 0.4, 0.3]} intensity={1.5} color="#ffb070" distance={3} decay={2} />
      <mesh geometry={wall} material={mat} receiveShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}><circleGeometry args={[0.84, 64]} /><meshStandardMaterial color="#3a2a1c" roughness={0.9} /></mesh>
      {/* ouvertures lumineuses des dragons et rayons de lumière */}
      {Array.from({ length: 8 }, (_, k) => {
        const ak = (k / 8) * Math.PI * 2;
        return (
          <group key={k} position={[Math.sin(ak) * 0.95, 1.9, Math.cos(ak) * 0.95]} rotation={[0, ak, 0]}>
            <mesh material={HOLE}><circleGeometry args={[0.06, 20]} /></mesh>
            <spotLight position={[0, 0, 0.1]} target-position={[-Math.sin(ak) * 2, -1.5, -Math.cos(ak) * 2]} angle={0.35} penumbra={0.8} intensity={k === WEST ? 6 : 3} color="#ffd9a0" distance={3} decay={2} />
          </group>
        );
      })}
      {/* support du pendule au sommet */}
      <mesh position={[0, 2.62, 0]} material={IRON}><cylinderGeometry args={[0.12, 0.18, 0.12, 20]} /></mesh>
      {/* pendule : tige et masse, qui pivotent depuis le sommet */}
      <group position={[0, 2.6, 0]} quaternion={q}>
        <mesh position={[0, -0.85, 0]} material={IRON} castShadow><cylinderGeometry args={[0.025, 0.025, 1.7, 12]} /></mesh>
        <mesh position={[0, -1.8, 0]} material={GOLD} castShadow><sphereGeometry args={[0.24, 32, 24]} /></mesh>
        <mesh position={[0, -1.8, 0]} material={IRON}><torusGeometry args={[0.24, 0.02, 8, 40]} /></mesh>
        <mesh position={[0, -2.08, 0]} material={GOLD}><coneGeometry args={[0.1, 0.16, 16]} /></mesh>
      </group>
      {/* huit tiges sur leurs glissières, des abords du pendule vers chaque dragon */}
      {Array.from({ length: 8 }, (_, k) => {
        const ak = (k / 8) * Math.PI * 2;
        const p = k === WEST ? push : 0;
        const r0 = 0.32 + p * 0.22;
        const r1 = R - 0.02;
        const mid = (r0 + r1) / 2;
        return (
          <group key={`t${k}`}>
            <mesh position={[Math.sin(ak) * 0.6, 0.78, Math.cos(ak) * 0.6]} rotation={[0, ak, 0]} material={IRON}><boxGeometry args={[0.04, 0.03, 0.62]} /></mesh>
            <mesh position={[Math.sin(ak) * mid, 0.82, Math.cos(ak) * mid]} rotation={[Math.PI / 2, 0, -ak]} material={k === WEST && p > 0 ? GOLD : IRON}>
              <cylinderGeometry args={[0.018, 0.018, r1 - r0, 8]} />
            </mesh>
            <mesh position={[Math.sin(ak) * r0, 0.82, Math.cos(ak) * r0]} material={GOLD}><sphereGeometry args={[0.035, 12, 10]} /></mesh>
            {/* levier qui remonte vers la mâchoire du dragon */}
            <mesh position={[Math.sin(ak) * (R - 0.04), 1.35 + (k === WEST ? p * 0.12 : 0), Math.cos(ak) * (R - 0.04)]} material={IRON}><boxGeometry args={[0.03, 1.1, 0.03]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};
