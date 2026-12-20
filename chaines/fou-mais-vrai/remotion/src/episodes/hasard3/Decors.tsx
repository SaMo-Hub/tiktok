import React, { useMemo } from 'react';
import * as THREE from 'three';
import { place } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Ciel } from '../jarre3/Ville';
import { InstancedSync } from '../loto3/objets';

// Décors de l'épisode 12 (nombres « au hasard »). Unités : mètres.
// - Foire : le stand « LE DEVIN DES NOMBRES » d'une fête foraine, la nuit. Stand ouvert vers +z :
//   fond rayé en z = -2,4, côtés en x = ±1,8, comptoir le long de x en z = -0,9 (dessus à COMPTOIR_Y).
//   La foraine derrière (FORAINE), Hugo devant (HUGO). Fronton lumineux à ampoules au-dessus de
//   l'ouverture, tableau des nombres 1 à 10 sur le mur du fond. Derrière : allée de la fête, autres
//   stands éclairés, guirlandes, grande roue qui tourne au loin.
// Les autres lieux (salle de Yale, amphithéâtre de Hill, bureau et tribunal de l'Arizona, studio des
// graphiques) reprennent `Salle` et `Studio` de l'épisode 10 (loto3/Decors.tsx).

export const COMPTOIR_Y = 0.95;
export const COMPTOIR_Z = -0.9;
export const FORAINE: V3 = [0.3, 0, -1.6];
export const HUGO: V3 = [-0.35, 0, -0.2];
export const NUM_BOARD = { y: 1.75, z: -2.37 };

const cache = new Map<string, THREE.CanvasTexture>();
export const canvasTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
};

const rayures = (a: string, b: string, n: number) => canvasTex(`rayures-${a}-${b}-${n}`, 512, 64, (g) => {
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect((i * 512) / n, 0, 512 / n + 1, 64); }
});
// Lambrequin festonné (bord du auvent) : rayures + festons, transparence par alphaTest
const lambrequin = () => canvasTex('lambrequin', 1024, 128, (g) => {
  const n = 12;
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? '#F4ECD8' : '#C8202A';
    const x = (i * 1024) / n;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 1024 / n, 0); g.lineTo(x + 1024 / n, 70);
    g.quadraticCurveTo(x + 512 / n, 128, x, 70); g.closePath(); g.fill();
  }
  g.strokeStyle = '#E8B83A'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 6); g.lineTo(1024, 6); g.stroke();
});
const enseigneTex = () => canvasTex('devin-enseigne', 1400, 300, (g) => {
  g.fillStyle = '#2A1240'; g.fillRect(0, 0, 1400, 300);
  g.strokeStyle = '#E8B83A'; g.lineWidth = 14; g.strokeRect(10, 10, 1380, 280);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 64px Nunito, sans-serif'; g.fillStyle = '#F4ECD8'; g.fillText('★ LE DEVIN DES NOMBRES ★', 700, 92);
  g.font = '900 112px Nunito, sans-serif';
  g.strokeStyle = '#1a0a20'; g.lineWidth = 16; g.strokeText('JE DEVINE TON NOMBRE', 700, 200);
  g.fillStyle = '#FFD84A'; g.fillText('JE DEVINE TON NOMBRE', 700, 200);
});
const panneauTex = () => canvasTex('devin-panneau', 512, 512, (g) => {
  g.fillStyle = '#F4ECD8'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = '#C8202A'; g.lineWidth = 18; g.strokeRect(9, 9, 494, 494);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2A1240';
  g.font = '900 70px Nunito, sans-serif'; g.fillText('TU PERDS ?', 256, 120);
  g.font = '900 150px Nunito, sans-serif'; g.fillStyle = '#C8202A'; g.fillText('10 €', 256, 280);
  g.font = '800 56px Nunito, sans-serif'; g.fillStyle = '#2A1240'; g.fillText('pour moi !', 256, 420);
});
export const numTex = (n: number | string, on = false) => canvasTex(`num-${n}-${on}`, 256, 320, (g) => {
  g.fillStyle = on ? '#FFE27A' : '#F4ECD8'; g.fillRect(0, 0, 256, 320);
  g.strokeStyle = '#2A1240'; g.lineWidth = 14; g.strokeRect(7, 7, 242, 306);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${String(n).length > 1 ? 150 : 200}px Nunito, sans-serif`;
  g.fillStyle = on ? '#C8202A' : '#2A1240'; g.fillText(String(n), 128, 172);
});

// Ampoules (guirlandes) : sphères émissives répétées
const Ampoules: React.FC<{ pts: V3[]; color: string; r?: number; intensity?: number }> = ({ pts, color, r = 0.035, intensity = 2.2 }) => {
  const geo = useMemo(() => new THREE.SphereGeometry(1, 10, 8), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: color, emissiveIntensity: intensity, toneMapped: false }), [color, intensity]);
  const mats = useMemo(() => pts.map((p) => place(p[0], p[1], p[2], 0, r)), [pts, r]);
  return <InstancedSync geo={geo} mat={mat} mats={mats} />;
};

// Grande roue : jante, rayons, nacelles, ampoules ; tourne lentement
export const GrandeRoue: React.FC<{ at: V3; r?: number; frame: number }> = ({ at, r = 9, frame }) => {
  const rot = frame * 0.004;
  const pts = useMemo(() => Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, 0] as V3; }), [r]);
  return (
    <group position={at}>
      {/* pieds */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * r * 0.35, r * 0.55, -0.6]} rotation={[0, 0, s * 0.33]}><boxGeometry args={[0.35, r * 1.2, 0.35]} /><meshStandardMaterial color="#4a4a6a" /></mesh>)}
      <group position={[0, r + 1, 0]} rotation={[0, 0, rot]}>
        <mesh><torusGeometry args={[r, 0.12, 8, 64]} /><meshStandardMaterial color="#6a6a9a" emissive="#ff5a8a" emissiveIntensity={0.25} /></mesh>
        {Array.from({ length: 16 }, (_, i) => (
          <mesh key={i} rotation={[0, 0, (i / 16) * Math.PI]}><boxGeometry args={[r * 2, 0.06, 0.06]} /><meshStandardMaterial color="#5a5a8a" /></mesh>
        ))}
        <Ampoules pts={pts} color="#ffd06a" r={0.14} intensity={3} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0.3]} rotation={[0, 0, -rot]}>
              <mesh position={[0, -0.6, 0]}><boxGeometry args={[0.9, 0.7, 0.7]} /><meshStandardMaterial color={['#E84A5A', '#3A8AE8', '#F5C83A', '#4AC88A'][i % 4]} emissive={['#E84A5A', '#3A8AE8', '#F5C83A', '#4AC88A'][i % 4]} emissiveIntensity={0.35} /></mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
};

// Stand d'arrière-plan : boîte, toit rayé, fronton lumineux
const Baraque: React.FC<{ at: V3; ry: number; c: string; seed: number }> = ({ at, ry, c, seed }) => {
  const pts = useMemo(() => Array.from({ length: 14 }, (_, i) => [-1.6 + i * 0.25, 2.85, 1.26] as V3), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 1.3, 0]}><boxGeometry args={[3.4, 2.6, 2.4]} /><meshStandardMaterial color="#3a2a4a" /></mesh>
      <mesh position={[0, 1.1, 1.21]}><planeGeometry args={[2.6, 1.4]} /><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.9} /></mesh>
      <mesh position={[0, 2.85, 1.25]}><boxGeometry args={[3.4, 0.5, 0.06]} /><meshStandardMaterial map={rayures(c, '#F4ECD8', 10)} emissive="#ffffff" emissiveMap={rayures(c, '#F4ECD8', 10)} emissiveIntensity={0.35} /></mesh>
      <Ampoules pts={pts} color={seed % 2 ? '#ffd06a' : '#ff8ad0'} r={0.05} />
      <pointLight position={[0, 1.4, 2.2]} intensity={4} distance={6} decay={2} color={c} />
    </group>
  );
};

export type FoireProps = { frame: number; lit?: number | null };

export const Foire: React.FC<FoireProps> = ({ frame, lit = null }) => {
  const mats = useMemo(() => ({
    sol: new THREE.MeshStandardMaterial({ color: '#3a3440', roughness: 0.95 }),
    toile: new THREE.MeshStandardMaterial({ map: rayures('#C8202A', '#F4ECD8', 16), roughness: 0.85, side: THREE.DoubleSide }),
    toileCote: new THREE.MeshStandardMaterial({ map: rayures('#C8202A', '#F4ECD8', 8), roughness: 0.85, side: THREE.DoubleSide }),
    bois: new THREE.MeshStandardMaterial({ color: '#6a3a1e', roughness: 0.55 }),
    dessus: new THREE.MeshStandardMaterial({ color: '#2A6A4A', roughness: 0.6 }),
    dore: new THREE.MeshStandardMaterial({ color: '#E8B83A', metalness: 0.6, roughness: 0.3 }),
    enseigne: new THREE.MeshStandardMaterial({ map: enseigneTex(), emissive: '#ffffff', emissiveMap: enseigneTex(), emissiveIntensity: 0.55, roughness: 0.6 }),
    lambrequin: new THREE.MeshStandardMaterial({ map: lambrequin(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }),
    panneau: new THREE.MeshStandardMaterial({ map: panneauTex(), roughness: 0.7 }),
  }), []);
  // ampoules du fronton (cadre) et des montants
  const bulbs = useMemo(() => {
    const p: V3[] = [];
    for (let i = 0; i <= 26; i++) { const x = -1.95 + i * 0.15; p.push([x, 3.35, -0.5], [x, 2.55, -0.5]); }
    for (let i = 0; i <= 14; i++) { const y = 0.25 + i * 0.16; p.push([-1.86, y, -0.52], [1.86, y, -0.52]); }
    return p;
  }, []);
  // guirlandes au-dessus de l'allée
  const garl = useMemo(() => {
    const p: V3[] = [];
    for (const z of [3, 7, 11]) for (let i = 0; i <= 30; i++) { const x = -9 + i * 0.6; p.push([x, 4.4 - Math.sin((i / 30) * Math.PI) * 0.7, z]); }
    return p;
  }, []);
  const blink = Math.floor(frame / 6) % 2;
  const fig = useMemo(() => {
    const r = rand(11);
    return Array.from({ length: 30 }, () => [(r() - 0.5) * 22, 0, 6 + r() * 16] as V3);
  }, []);
  return (
    <group>
      <Ciel top="#04061a" mid="#151646" horizon="#5a2a6a" id="foire-nuit" />
      <fog attach="fog" args={['#1a1238', 18, 60]} />
      <hemisphereLight args={['#6a6ab8', '#2a1a2a', 0.55]} />
      <directionalLight position={[-4, 9, 6]} intensity={0.45} color="#9ab0ff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0005} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.sol} receiveShadow><planeGeometry args={[120, 120]} /></mesh>

      {/* --- le stand : fond, côtés, toit */}
      <mesh position={[0, 1.4, -2.4]} material={mats.toile} receiveShadow><planeGeometry args={[3.7, 2.8]} /></mesh>
      {[-1.85, 1.85].map((x) => <mesh key={x} position={[x, 1.4, -1.45]} rotation={[0, Math.PI / 2, 0]} material={mats.toileCote}><planeGeometry args={[1.9, 2.8]} /></mesh>)}
      <mesh position={[0, 2.8, -1.45]} rotation={[Math.PI / 2, 0, 0]} material={mats.toile}><planeGeometry args={[3.7, 1.9]} /></mesh>
      {[-1.88, 1.88].map((x) => <mesh key={x} position={[x, 1.45, -0.52]} material={mats.dore} castShadow><boxGeometry args={[0.1, 2.9, 0.1]} /></mesh>)}
      {/* fronton et enseigne */}
      <mesh position={[0, 2.95, -0.52]} material={mats.enseigne}><boxGeometry args={[3.9, 0.84, 0.06]} /></mesh>
      <mesh position={[0, 2.5, -0.48]} material={mats.lambrequin}><planeGeometry args={[3.7, 0.3]} /></mesh>
      <Ampoules pts={bulbs} color={blink ? '#ffd06a' : '#ffe8a8'} r={0.03} intensity={2.6} />
      {/* comptoir */}
      <mesh position={[0, COMPTOIR_Y / 2, COMPTOIR_Z]} material={mats.bois} castShadow receiveShadow><boxGeometry args={[3.5, COMPTOIR_Y, 0.42]} /></mesh>
      <mesh position={[0, COMPTOIR_Y + 0.015, COMPTOIR_Z]} material={mats.dessus} receiveShadow><boxGeometry args={[3.6, 0.03, 0.5]} /></mesh>
      <mesh position={[0, COMPTOIR_Y * 0.55, COMPTOIR_Z + 0.215]}><planeGeometry args={[3.4, 0.5]} /><meshStandardMaterial map={rayures('#E8B83A', '#2A1240', 14)} roughness={0.7} /></mesh>
      {/* panneau « 10 € » sur le côté du comptoir */}
      <mesh position={[1.25, COMPTOIR_Y + 0.32, COMPTOIR_Z - 0.05]} rotation={[0, -0.25, 0]} material={mats.panneau} castShadow><boxGeometry args={[0.55, 0.55, 0.03]} /></mesh>
      {/* tableau des nombres 1 à 10 (le 7 s'allume avec `lit`) */}
      <mesh position={[0, NUM_BOARD.y, NUM_BOARD.z - 0.02]}><boxGeometry args={[2.5, 1.0, 0.03]} /><meshStandardMaterial color="#2A1240" /></mesh>
      {Array.from({ length: 10 }, (_, i) => {
        const n = i + 1;
        const on = lit === n;
        return (
          <mesh key={n} position={[-1.0 + (i % 5) * 0.5, NUM_BOARD.y + (i < 5 ? 0.24 : -0.24), NUM_BOARD.z]}>
            <planeGeometry args={[0.34, 0.42]} />
            <meshStandardMaterial map={numTex(n, on)} emissive="#ffffff" emissiveMap={numTex(n, on)} emissiveIntensity={on ? 0.8 : 0.15} />
          </mesh>
        );
      })}
      {/* lumière du stand */}
      <pointLight position={[0, 2.35, -1.2]} intensity={7} distance={6} decay={2} color="#ffd8a0" />
      <pointLight position={[0, 1.9, 0.8]} intensity={3.5} distance={5} decay={2} color="#ffc890" />

      {/* --- l'allée : autres stands, guirlandes, grande roue, promeneurs en silhouettes */}
      <Baraque at={[-6.5, 0, 6]} ry={Math.PI / 2} c="#3A8AE8" seed={1} />
      <Baraque at={[6.5, 0, 6]} ry={-Math.PI / 2} c="#E84A8A" seed={2} />
      <Baraque at={[-6.5, 0, 12]} ry={Math.PI / 2} c="#F5A83A" seed={3} />
      <Baraque at={[6.5, 0, 12]} ry={-Math.PI / 2} c="#4AC88A" seed={4} />
      <Baraque at={[-5.5, 0, -4]} ry={0.4} c="#9A5AE8" seed={5} />
      <Baraque at={[5.5, 0, -4.5]} ry={-0.4} c="#E8C83A" seed={6} />
      <Ampoules pts={garl} color="#ffd06a" r={0.06} intensity={3} />
      <GrandeRoue at={[7, 0, -22]} r={9} frame={frame} />
      {fig.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, 0.55, 0]}><capsuleGeometry args={[0.22, 0.6, 4, 10]} /><meshStandardMaterial color="#1a1430" /></mesh>
          <mesh position={[0, 1.3, 0]}><sphereGeometry args={[0.28, 12, 10]} /><meshStandardMaterial color="#1a1430" /></mesh>
        </group>
      ))}
    </group>
  );
};
