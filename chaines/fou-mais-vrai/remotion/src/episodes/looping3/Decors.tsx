import React, { useMemo } from 'react';
import * as THREE from 'three';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../boulets3/objets';
import { Ciel, Nuages } from '../jarre3/Ville';
import { textTex } from '../../three/Instanced';
import { std } from '../gage3/Decors';
import { Path, Voie, loop2d } from './objets';

// Décors de l'épisode 34 (le looping). Unités : mètres, y en haut, caméra côté +z. La voie court le long de x
// (rampe de départ à gauche, depuis la tour de la gare `TOUR`, boucle centrée en x = 0, sortie vers +x).
// - Parc `epoque` 1895 / 1901 : Coney Island, sable, promenade de planches devant (z ∈ [4 ; 8]), mer au fond
//   (z < -34), pavillons à toits rayés, tour métallique au loin, fanions, réverbères, palissade derrière la voie,
//   arche d'entrée à enseigne `enseigne` (en `ARCHE`), `ferme` : planches clouées en croix et pancarte FERMÉ.
// - Parc 1976 : Californie, asphalte, herbe sèche, collines, palmiers, gare moderne, voie d'acier rouge.

const sableTex = () => canvasTex('loop-sable', 512, 512, (g) => {
  const r = rand(11);
  g.fillStyle = '#E4CE9A'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 220; i++) {
    const x = r() * 512, y = r() * 512, rr = 10 + r() * 40;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, 'rgba(200,170,110,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (let i = 0; i < 1500; i++) { g.fillStyle = 'rgba(140,110,70,0.35)'; g.fillRect(r() * 512, r() * 512, 2, 2); }
}, [30, 30]);
const planchesTex = () => canvasTex('loop-promenade', 256, 256, (g) => {
  g.fillStyle = '#A8835A'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(70,45,20,0.55)'; g.fillRect(x, 0, 3, 256); }
  const r = rand(4);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(60,40,20,${r() * 0.18})`; g.fillRect(r() * 256, r() * 256, 2, 24); }
}, [40, 2]);
const herbeSecheTex = () => canvasTex('loop-herbe', 512, 512, (g) => {
  const r = rand(5);
  g.fillStyle = '#C8AC6A'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${150 + r() * 60},${130 + r() * 40},${60 + r() * 30},0.4)`; g.beginPath(); g.arc(r() * 512, r() * 512, 6 + r() * 26, 0, 7); g.fill(); }
}, [50, 50]);
const asphalteTex = () => canvasTex('loop-asphalte', 256, 256, (g) => {
  const r = rand(9);
  g.fillStyle = '#8C8A86'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${60 + r() * 80},${60 + r() * 80},${60 + r() * 80},0.4)`; g.fillRect(r() * 256, r() * 256, 2, 2); }
}, [30, 30]);
const rayTex = (a: string, b: string) => canvasTex(`loop-ray-${a}-${b}`, 128, 64, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 16, 0, 16, 64); }
}, [3, 1]);

// --- éléments
const Pavillon: React.FC<{ at: V3; w: number; h: number; d: number; c: string; toit: [string, string]; ry?: number; tour?: boolean }> = ({ at, w, h, d, c, toit, ry = 0, tour = false }) => {
  const roof = useMemo(() => new THREE.MeshStandardMaterial({ map: rayTex(toit[0], toit[1]), roughness: 0.8 }), [toit]);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, h / 2, 0]} material={std(c, 0.85)} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>
      {/* fenêtres cintrées */}
      {Array.from({ length: Math.max(2, Math.floor(w / 1.6)) }, (_, i) => (
        <mesh key={i} position={[(i - (Math.max(2, Math.floor(w / 1.6)) - 1) / 2) * 1.5, h * 0.55, d / 2 + 0.01]} material={std('#3A4A6A', 0.4)}><planeGeometry args={[0.7, h * 0.35]} /></mesh>
      ))}
      <mesh position={[0, h * 0.18, d / 2 + 0.02]} material={std('#F4F1EA', 0.6)}><planeGeometry args={[w, 0.25]} /></mesh>
      <mesh position={[0, h + h * 0.28, 0]} rotation={[0, Math.PI / 4, 0]} material={roof} castShadow><coneGeometry args={[Math.max(w, d) * 0.78, h * 0.56, 4]} /></mesh>
      {tour && (
        <group position={[w / 2 - 0.6, 0, d / 2 - 0.6]}>
          <mesh position={[0, h + 1.2, 0]} material={std(c, 0.85)} castShadow><cylinderGeometry args={[0.7, 0.7, 2.4, 10]} /></mesh>
          <mesh position={[0, h + 3.3, 0]} material={roof} castShadow><coneGeometry args={[1.0, 1.8, 10]} /></mesh>
          <mesh position={[0, h + 4.6, 0]} material={std('#3A3A3A')}><cylinderGeometry args={[0.03, 0.03, 1.2, 6]} /></mesh>
          <mesh position={[0.35, h + 4.95, 0]} material={std('#D83A2A')}><boxGeometry args={[0.7, 0.4, 0.02]} /></mesh>
        </group>
      )}
    </group>
  );
};
const Fanion: React.FC<{ at: V3; h?: number; c: string; f: number; ph?: number }> = ({ at, h = 6, c, f, ph = 0 }) => (
  <group position={at}>
    <mesh position={[0, h / 2, 0]} material={std('#F4F1EA', 0.6)}><cylinderGeometry args={[0.05, 0.06, h, 6]} /></mesh>
    <mesh position={[0.55, h - 0.35, 0]} rotation={[0, Math.sin(f / 9 + ph) * 0.35, -Math.PI / 2]} material={std(c, 0.7)}><coneGeometry args={[0.32, 1.1, 3]} /></mesh>
  </group>
);
const Reverbere: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 1.6, 0]} material={std('#2A3A2E', 0.5, 0.4)} castShadow><cylinderGeometry args={[0.05, 0.08, 3.2, 8]} /></mesh>
    <mesh position={[0, 3.35, 0]} material={std('#F8F0D0', 0.3)}><sphereGeometry args={[0.2, 12, 10]} /></mesh>
  </group>
);
const Palmier: React.FC<{ at: V3; h?: number; seed?: number }> = ({ at, h = 8, seed = 1 }) => {
  const r = rand(seed);
  const lean = (r() - 0.5) * 0.3;
  return (
    <group position={at} rotation={[0, r() * 6, lean]}>
      <mesh position={[0, h / 2, 0]} material={std('#8A6A4A', 0.9)} castShadow><cylinderGeometry args={[0.16, 0.26, h, 7]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} position={[0, h, 0]} rotation={[0, (i / 8) * Math.PI * 2, 0]}>
          <mesh position={[1.1, -0.35, 0]} rotation={[0, 0, -0.5]} material={std('#4A8A3A', 0.8)} castShadow><boxGeometry args={[2.4, 0.06, 0.5]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- PARC
export type Epoque = 1895 | 1901 | 1976;
export const ARCHE_Z = 4.2;
export const Parc: React.FC<{ epoque: Epoque; path: Path; f: number; enseigne: string; ferme?: boolean; children?: React.ReactNode }> = ({ epoque, path, f, enseigne, ferme = false, children }) => {
  const moderne = epoque === 1976;
  const sol = useMemo(() => new THREE.MeshStandardMaterial({ map: moderne ? herbeSecheTex() : sableTex(), roughness: 1 }), [moderne]);
  const asph = useMemo(() => new THREE.MeshStandardMaterial({ map: asphalteTex(), roughness: 0.95 }), []);
  const prom = useMemo(() => new THREE.MeshStandardMaterial({ map: planchesTex(), roughness: 0.9 }), []);
  const p0 = path.pts[0].p;
  const xT = p0.x - 0.6; // tour de la gare (départ de la rampe)
  const Hd = path.Hd;
  const lp = loop2d(path.forme, path.H);
  const xmax = Math.max(...lp.map((p) => p.x));
  const enseigneTex = useMemo(() => textTex(`loop-ens2-${enseigne}`, 1024, 256, moderne ? '#1E2A44' : '#F4E8C8', [{ text: enseigne, size: Math.min(150, Math.floor(1060 / (enseigne.length * 0.66))), color: moderne ? '#FFB03A' : '#B8302A', y: 135 }], moderne ? '#FFB03A' : '#3A2414'), [enseigne, moderne]);
  const fermeTex = useMemo(() => textTex('loop-ferme', 512, 256, '#F4F1EA', [{ text: 'FERMÉ', size: 150, color: '#C8302A', y: 135 }], '#241726'), []);
  const ens = enseigne.length;
  const pav = useMemo(() => {
    const r = rand(epoque);
    const cols = ['#F4EEDC', '#F2E2C4', '#E8F0F4', '#F4E4E0'];
    const toits: [string, string][] = epoque === 1895 ? [['#C8302A', '#F4F1EA'], ['#2A5AA8', '#F4F1EA'], ['#2A8A5A', '#F4E8C8']] : [['#E8902A', '#F4F1EA'], ['#7A3A9A', '#F4F1EA'], ['#C8302A', '#F4E8C8']];
    return Array.from({ length: 9 }, (_, i) => ({ x: -44 + i * 11 + r() * 3, z: -18 - r() * 8, w: 5 + r() * 3, h: 3.5 + r() * 2.5, d: 4 + r() * 2, c: cols[i % 4], t: toits[i % 3], tour: r() < 0.5 }));
  }, [epoque]);
  const palms = useMemo(() => {
    const r = rand(31);
    return Array.from({ length: 16 }, (_, i) => ({ x: -46 + i * 6 + r() * 3, z: -9 - r() * 14, h: 7 + r() * 4, seed: i + 2 }));
  }, []);
  return (
    <group>
      {moderne ? <Ciel top="#3A78C8" mid="#9AC6EA" horizon="#F4E2C0" id="loop-cali" /> : <Ciel top="#3F7FD0" mid="#A6CCEE" horizon="#EAF2F4" id="loop-coney" />}
      <fog attach="fog" args={[moderne ? '#EAD8B8' : '#DCEAF2', 60, 380]} />
      <hemisphereLight args={['#FFF4E0', '#8A7A5A', 0.85]} />
      <directionalLight position={[8, 14, 10]} intensity={2.7} color="#FFF0D8" castShadow shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={26} shadow-camera-bottom={-26} shadow-camera-far={80} shadow-bias={-0.0004} />
      <Nuages y={70} z={-170} spread={420} seed={moderne ? 9 : 5} />
      {/* sol */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, moderne ? -60 : -2]} material={sol} receiveShadow><planeGeometry args={[400, moderne ? 260 : 64]} /></mesh>
      {moderne
        ? <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 4]} material={asph} receiveShadow><planeGeometry args={[120, 14]} /></mesh>
        : <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 6]} material={prom} receiveShadow><planeGeometry args={[160, 4.5]} /></mesh>}
      {!moderne && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -34]} material={sol}><planeGeometry args={[400, 10]} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -250]}><planeGeometry args={[1200, 420]} /><meshStandardMaterial color="#3A7EB8" roughness={0.25} metalness={0.2} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -41]}><planeGeometry args={[1200, 0.8]} /><meshStandardMaterial color="#F4F8FA" roughness={0.6} /></mesh>
          {/* tour métallique au loin */}
          <group position={[34, 0, -46]}>
            {[[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].map(([x, z], i) => <mesh key={i} position={[x * 0.6, 14, z * 0.6]} rotation={[z * 0.035, 0, -x * 0.035]} material={std('#5A5A66', 0.6, 0.4)}><boxGeometry args={[0.3, 28, 0.3]} /></mesh>)}
            <mesh position={[0, 28.5, 0]} material={std('#C8302A')}><coneGeometry args={[1.6, 2.4, 4]} /></mesh>
            {[7, 14, 21].map((y) => <mesh key={y} position={[0, y, 0]} material={std('#5A5A66', 0.6, 0.4)}><boxGeometry args={[2.8 - y * 0.05, 0.2, 2.8 - y * 0.05]} /></mesh>)}
          </group>
        </group>
      )}
      {moderne && (
        <group>
          {[[-120, -200, 70, 14], [-40, -220, 90, 18], [60, -205, 80, 15], [150, -215, 90, 17], [-200, -190, 80, 12]].map(([x, z, w, h], i) => (
            <mesh key={i} position={[x, 0, z]} scale={[w, h, 40]} material={new THREE.MeshStandardMaterial({ color: i % 2 ? '#A8A472' : '#98946A', roughness: 1, flatShading: true })}><sphereGeometry args={[1, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          ))}
          {palms.map((p, i) => Math.abs(p.x) < 9 && p.z > -12 ? null : <Palmier key={i} at={[p.x, 0, p.z]} h={p.h} seed={p.seed} />)}
          <Palmier at={[xmax + 6, 0, 2.6]} h={8} seed={40} />
          <Palmier at={[xT - 4.5, 0, 2.8]} h={9} seed={41} />
        </group>
      )}
      {/* pavillons du fond */}
      {!moderne && pav.map((p, i) => <Pavillon key={i} at={[p.x, 0, p.z]} w={p.w} h={p.h} d={p.d} c={p.c} toit={p.t} tour={p.tour} />)}
      {moderne && [[-30, -24, '#F4E8D4'], [26, -26, '#E8EEF4'], [44, -20, '#F4E0D0']].map(([x, z, c], i) => (
        <group key={i} position={[x as number, 0, z as number]}>
          <mesh position={[0, 2.5, 0]} material={std(c as string, 0.8)} castShadow><boxGeometry args={[12, 5, 7]} /></mesh>
          <mesh position={[0, 4.4, 3.52]} material={std('#E8702A', 0.6)}><planeGeometry args={[12, 0.5]} /></mesh>
          <mesh position={[0, 3.8, 3.52]} material={std('#F0B030', 0.6)}><planeGeometry args={[12, 0.4]} /></mesh>
        </group>
      ))}
      {/* fanions et réverbères (ancien), lampadaires (moderne) */}
      {!moderne && [-24, -18, 14, 20, 26].map((x, i) => <Fanion key={x} at={[x, 0, -6 - (i % 2) * 2]} c={['#C8302A', '#2A5AA8', '#F0B030'][i % 3]} f={f} ph={i} />)}
      {!moderne && [-34, -28, 28, 34].map((x) => <Reverbere key={x} at={[x, 0, 8.6]} />)}
      {/* palissade derrière la voie */}
      {!moderne && (
        <group>
          {Array.from({ length: 40 }, (_, i) => <mesh key={i} position={[-26 + i * 1.3, 0.6, -4.2]} material={std('#F4F1EA', 0.7)} castShadow><boxGeometry args={[0.12, 1.2, 0.06]} /></mesh>)}
          <mesh position={[0, 0.9, -4.2]} material={std('#F4F1EA', 0.7)}><boxGeometry args={[52, 0.1, 0.05]} /></mesh>
        </group>
      )}
      {/* la gare : tour de départ à plateforme (ancien), quai couvert (moderne) */}
      <group position={[xT - 1.4, 0, 0]}>
        {[[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].map(([x, z], i) => (
          <mesh key={i} position={[x, (Hd + 2.6) / 2, z]} material={moderne ? std('#E8E8EC', 0.5, 0.3) : std('#8A6440', 0.85)} castShadow><boxGeometry args={[0.22, Hd + 2.6, 0.22]} /></mesh>
        ))}
        <mesh position={[0.6, Hd - 0.1, 0]} material={moderne ? std('#D8D4CC', 0.7) : std('#A87A4A', 0.85)} castShadow receiveShadow><boxGeometry args={[4.4, 0.2, 3.2]} /></mesh>
        <mesh position={[0, Hd + 2.75, 0]} rotation={[0, Math.PI / 4, 0]} material={std(moderne ? '#E8702A' : '#C8302A', 0.7)} castShadow><coneGeometry args={[2.6, 1.4, 4]} /></mesh>
        {!moderne && [1, 2, 3].map((j) => <mesh key={j} position={[0, (Hd / 4) * j, 1.3]} rotation={[0, 0, j % 2 ? 0.9 : -0.9]} material={std('#8A6440', 0.85)}><boxGeometry args={[3.2, 0.12, 0.1]} /></mesh>)}
        {/* escalier */}
        <mesh position={[-2.6, Hd / 2, 0.4]} rotation={[0, 0, -Math.atan2(Hd, 4)]} material={std(moderne ? '#B8B8C0' : '#7A5A3A', 0.8)} castShadow><boxGeometry args={[Math.hypot(Hd, 4), 0.18, 1.0]} /></mesh>
        {/* enseigne sur la tour */}
        <mesh position={[0, Hd + 1.2, 1.42]}><planeGeometry args={[ens > 14 ? 5.4 : 4.4, (ens > 14 ? 5.4 : 4.4) / 4]} /><meshStandardMaterial map={enseigneTex} roughness={0.7} /></mesh>
      </group>
      {/* arche d'entrée devant la tour, sur la promenade */}
      <group position={[xT - 1.4, 0, ARCHE_Z]}>
        {[-1.9, 1.9].map((x) => <mesh key={x} position={[x, 1.7, 0]} material={moderne ? std('#E8E8EC', 0.5, 0.3) : std('#F4F1EA', 0.7)} castShadow><boxGeometry args={[0.3, 3.4, 0.3]} /></mesh>)}
        <mesh position={[0, 3.75, 0]} material={std(moderne ? '#1E2A44' : '#3A2414', 0.7)} castShadow><boxGeometry args={[4.6, 1.2, 0.18]} /></mesh>
        <mesh position={[0, 3.75, 0.1]}><planeGeometry args={[4.4, 1.1]} /><meshStandardMaterial map={enseigneTex} roughness={0.7} /></mesh>
        {ferme && (
          <group position={[0, 1.6, 0.25]}>
            <mesh rotation={[0, 0, 0.55]} material={std('#9A7048', 0.9)} castShadow><boxGeometry args={[4.2, 0.28, 0.06]} /></mesh>
            <mesh rotation={[0, 0, -0.55]} position={[0, 0, 0.05]} material={std('#9A7048', 0.9)} castShadow><boxGeometry args={[4.2, 0.28, 0.06]} /></mesh>
            <mesh position={[0, 0, 0.12]} rotation={[0, 0, -0.06]}><planeGeometry args={[1.8, 0.9]} /><meshStandardMaterial map={fermeTex} roughness={0.7} /></mesh>
          </group>
        )}
      </group>
      <Voie path={path} acier={moderne} />
      {children}
    </group>
  );
};
