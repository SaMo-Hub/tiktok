import React, { useMemo } from 'react';
import * as THREE from 'three';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../boulets3/objets';
import { std } from '../gage3/Decors';
import { Ciel, Montagnes, Nuages } from '../jarre3/Ville';

// Décor de l'épisode 35 : la plaine de Legnano, un matin de fin mai 1176. Unités : mètres, y en haut.
// Le carroccio est à l'origine (avant vers -x : les bœufs regardent vers la gauche de l'image vue depuis +z).
// L'armée impériale arrive de +x. Herbe de printemps, terre piétinée autour du char (rayon ~16 m), rangées de
// peupliers et de mûriers, village à clocher au loin (Legnano, vers -x, z ≈ -140), Alpes au fond (z ≈ -420).
// `ambiance` : 'jour' (matin) ou 'soir' (fin de bataille, lumière dorée).

const herbe = () => canvasTex('leg-herbe', 512, 512, (g) => {
  const r = rand(5);
  g.fillStyle = '#6E9A44'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    const x = r() * 512, y = r() * 512, rr = 10 + r() * 40;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, `rgba(${80 + r() * 60},${120 + r() * 50},${40 + r() * 20},0.45)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(40,80,25,${0.3 + r() * 0.4})`; g.fillRect(r() * 512, r() * 512, 2, 6); }
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? '#F2E25A' : '#F4F1EA'; g.fillRect(r() * 512, r() * 512, 3, 3); }
}, [40, 40]);
const terre = () => canvasTex('leg-terre', 512, 512, (g) => {
  const r = rand(17);
  const gr0 = g.createRadialGradient(256, 256, 60, 256, 256, 256);
  gr0.addColorStop(0, 'rgba(130,100,64,0.95)'); gr0.addColorStop(0.7, 'rgba(130,100,64,0.75)'); gr0.addColorStop(1, 'rgba(130,100,64,0)');
  g.fillStyle = gr0; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(80,60,36,${0.2 + r() * 0.3})`; const a = r() * 6.28, d = r() * 230; g.fillRect(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 3, 3); }
  for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(90,120,50,0.5)'; const a = r() * 6.28, d = 120 + r() * 130; g.fillRect(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, 2, 7); }
});

const Peuplier: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 1.2, 0]} material={std('#5A4630')}><cylinderGeometry args={[0.12, 0.18, 2.4, 6]} /></mesh>
    <mesh position={[0, 5.2, 0]} scale={[1.1, 4.2, 1.1]} material={std('#5E8A36')} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>
  </group>
);
const Murier: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 1, 0]} material={std('#5A4630')}><cylinderGeometry args={[0.15, 0.22, 2, 6]} /></mesh>
    <mesh position={[0, 2.8, 0]} scale={[2.0, 1.5, 2.0]} material={std('#4E7A30')} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>
  </group>
);
const Village: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    {[[-14, 0], [-6, 4], [3, -2], [10, 3], [18, -1], [-20, -4]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <mesh position={[0, 2.5, 0]} material={std('#D8C4A0')}><boxGeometry args={[7, 5, 5]} /></mesh>
        <mesh position={[0, 5.8, 0]} rotation={[0, 0, Math.PI / 4]} scale={[1, 1, 1]} material={std('#A8502E')}><boxGeometry args={[5.2, 5.2, 5.4]} /></mesh>
      </group>
    ))}
    <mesh position={[2, 9, -6]} material={std('#C8A880')}><boxGeometry args={[4, 18, 4]} /></mesh>
    <mesh position={[2, 20, -6]} material={std('#A8502E')}><coneGeometry args={[3.2, 5, 4]} /></mesh>
  </group>
);

export type Ambiance = 'jour' | 'soir';
export const Plaine: React.FC<{ ambiance?: Ambiance; children?: React.ReactNode; terrain?: boolean }> = ({ ambiance = 'jour', children, terrain = true }) => {
  const sol = useMemo(() => new THREE.MeshStandardMaterial({ map: herbe(), roughness: 1 }), []);
  const dirt = useMemo(() => new THREE.MeshStandardMaterial({ map: terre(), transparent: true, depthWrite: false, roughness: 1 }), []);
  const arbres = useMemo(() => {
    const r = rand(23);
    const out: { x: number; z: number; s: number; k: number }[] = [];
    // rangées de peupliers (bords de champs) et mûriers épars, loin du centre
    for (const z of [-46, -78, -120]) for (let x = -160; x <= 160; x += 7 + r() * 5) out.push({ x, z: z + r() * 3, s: 0.9 + r() * 0.4, k: 0 });
    for (let i = 0; i < 40; i++) {
      const a = r() * Math.PI * 2, d = 34 + r() * 60;
      out.push({ x: Math.cos(a) * d, z: Math.sin(a) * d * 0.8 - 6, s: 0.8 + r() * 0.5, k: 1 });
    }
    return out;
  }, []);
  const soir = ambiance === 'soir';
  return (
    <group>
      <Ciel top={soir ? '#3E5A9A' : '#3A78C8'} mid={soir ? '#E8A870' : '#96C4EC'} horizon={soir ? '#FFD49A' : '#EEF2E0'} id={`leg-${ambiance}`} />
      <fog attach="fog" args={[soir ? '#E8C49A' : '#DDE6E0', 90, 520]} />
      <hemisphereLight args={[soir ? '#FFE0B8' : '#F4F8FF', '#5A6A3A', 0.85]} />
      <directionalLight position={soir ? [-10, 7, 9] : [9, 15, 8]} intensity={soir ? 2.6 : 3.0} color={soir ? '#FFC890' : '#FFF4E0'} castShadow shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={26} shadow-camera-bottom={-26} shadow-camera-far={90} shadow-bias={-0.0004} />
      <Montagnes z={-420} spread={1000} seed={21} n={14} />
      <Nuages y={70} z={-200} spread={500} seed={4} color={soir ? '#FFE2C0' : '#FFFFFF'} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} material={sol} receiveShadow><planeGeometry args={[800, 600]} /></mesh>
      {terrain && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2, 0.01, 0]} material={dirt} receiveShadow><planeGeometry args={[36, 32]} /></mesh>}
      {arbres.map((a, i) => a.k === 0 ? <Peuplier key={i} at={[a.x, 0, a.z]} s={a.s} /> : <Murier key={i} at={[a.x, 0, a.z]} s={a.s} />)}
      <Village at={[-70, 0, -150]} />
      {children}
    </group>
  );
};
