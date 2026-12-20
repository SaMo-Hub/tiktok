import React, { useMemo } from 'react';
import * as THREE from 'three';
import { place, textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Ciel, Nuages } from '../jarre3/Ville';
import { InstancedSync } from '../loto3/objets';
import { canvasTex } from '../boulets3/objets';
import { Feu, Fumee, Navire } from '../boulets3/objets';
import { Mancenillier } from './objets';

// Décors de l'épisode 19 (le mancenillier, « Cet arbre te déteste »). Unités : mètres, y en haut.
// - Plage : plage de sable des Caraïbes, mer vers -z (ligne d'eau à z = MER_Z), cocotiers sur les côtés
//   (|x| > 3,5), le mancenillier au milieu (ARBRE). Ambiances `meteo` : 'soleil' (midi), 'pluie' (ciel gris,
//   averse animée), 'soir' (coucher de soleil). Options : `croix` (0 → 1 : croix rouge peinte sur le tronc),
//   `panneau` (panneau d'avertissement), `feu` (feu de camp en FEU), `navire` (caravelle au mouillage,
//   1521), `fruits` (pommes tombées sur le sable).
// - Les personnages à l'ombre se placent sous la couronne (rayon ≈ 2,6 m autour de l'arbre).

export const ARBRE: V3 = [0, 0, -2.2];
export const MER_Z = -9;
export const FEU: V3 = [1.4, 0, 0.6];
export type Meteo = 'soleil' | 'pluie' | 'soir';

const SKY: Record<Meteo, [string, string, string]> = {
  soleil: ['#2f7ad8', '#8fd0f4', '#e8f8ff'],
  pluie: ['#4a5260', '#7a8492', '#a8b0b8'],
  soir: ['#3a3a7a', '#e88a6a', '#ffd49a'],
};
const LIGHT: Record<Meteo, { sun: V3; color: string; i: number; hemi: [string, string, number]; sea: string; fog: string }> = {
  soleil: { sun: [8, 14, 6], color: '#fff4dc', i: 2.7, hemi: ['#d8f0ff', '#c8a878', 0.95], sea: '#18a8b8', fog: '#d8f0f8' },
  pluie: { sun: [4, 14, 4], color: '#c8d0dc', i: 1.0, hemi: ['#a8b4c4', '#5a5a5a', 1.0], sea: '#3a6a78', fog: '#8a94a0' },
  soir: { sun: [-14, 5, -20], color: '#ffb070', i: 2.2, hemi: ['#ffc8a0', '#5a4050', 0.8], sea: '#2a6a8a', fog: '#f0b890' },
};

const sandTex = () => canvasTex('mance-sable', 512, 512, (g) => {
  g.fillStyle = '#ead8a8'; g.fillRect(0, 0, 512, 512);
  const r = rand(5);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '160,130,80' : '255,250,230'},${0.1 + r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(170,140,90,0.18)'; g.lineWidth = 3; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y - 10, 340, y + 12, 512, y); g.stroke(); }
}, [24, 24]);
const seaTex = (m: Meteo) => canvasTex('mance-mer-' + m, 512, 512, (g) => {
  g.fillStyle = LIGHT[m].sea; g.fillRect(0, 0, 512, 512);
  const r = rand(19);
  for (let i = 0; i < 240; i++) {
    const x = r() * 512, y = r() * 512, w = 20 + r() * 60;
    g.strokeStyle = `rgba(255,255,255,${0.08 + r() * 0.2})`; g.lineWidth = 2 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 5, x + w, y); g.stroke();
  }
}, [80, 80]);

// Cocotier : tronc courbé en tronçons, palmes retombantes
const Cocotier: React.FC<{ at: V3; h?: number; lean?: number; ry?: number; seed?: number; mats: Record<string, THREE.Material> }> = ({ at, h = 6, lean = 0.25, ry = 0, seed = 1, mats }) => {
  const segs = 7;
  const pts = Array.from({ length: segs + 1 }, (_, i) => { const t = i / segs; return [Math.sin(t * 1.3) * lean * h * 0.5, t * h] as [number, number]; });
  const top = pts[segs];
  const r = rand(seed);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {pts.slice(0, -1).map(([x, y], i) => {
        const [x2, y2] = pts[i + 1];
        const len = Math.hypot(x2 - x, y2 - y);
        return <mesh key={i} position={[(x + x2) / 2, (y + y2) / 2, 0]} rotation={[0, 0, -Math.atan2(x2 - x, y2 - y)]} material={mats.coco} castShadow><cylinderGeometry args={[0.13 - i * 0.008, 0.16 - i * 0.008, len * 1.04, 7]} /></mesh>;
      })}
      <group position={[top[0], top[1], 0]}>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2 + r() * 0.3;
          const droop = 0.35 + r() * 0.35;
          return (
            <group key={i} rotation={[0, a, 0]}>
              <group rotation={[0, 0, -droop]}>
                <mesh position={[1.1, 0, 0]} material={i % 2 ? mats.palme : mats.palme2} castShadow scale={[1, 1, 1]}><boxGeometry args={[2.2, 0.03, 0.42]} /></mesh>
                <group position={[2.1, 0, 0]} rotation={[0, 0, -0.6]}><mesh position={[0.45, 0, 0]} material={mats.palme2}><boxGeometry args={[0.9, 0.03, 0.3]} /></mesh></group>
              </group>
            </group>
          );
        })}
        {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2.1) * 0.16, -0.12, Math.sin(i * 2.1) * 0.16]} material={mats.noix}><sphereGeometry args={[0.1, 8, 6]} /></mesh>)}
      </group>
    </group>
  );
};

// Pluie : traits fins qui tombent (calque NOINK : matériau sans écriture de profondeur)
export const Pluie: React.FC<{ frame: number; at?: V3; w?: number; d?: number; n?: number; seed?: number }> = ({ frame, at = [0, 0, -1], w = 10, d = 14, n = 900, seed = 4 }) => {
  const drops = useMemo(() => { const r = rand(seed); return Array.from({ length: n }, () => [(r() - 0.5) * w, r() * 7, (r() - 0.5) * d, 0.8 + r() * 0.4] as const); }, [n, w, d, seed]);
  const geo = useMemo(() => new THREE.BoxGeometry(0.008, 0.32, 0.008), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#dfe8f4', transparent: true, opacity: 0.55, depthWrite: false }), []);
  const mesh = useMemo(() => { const im = new THREE.InstancedMesh(geo, mat, drops.length); im.frustumCulled = false; return im; }, [geo, mat, drops]);
  const tmp = useMemo(() => new THREE.Matrix4(), []);
  drops.forEach(([x, y0, z, sp], i) => {
    const y = ((y0 - frame * 0.32 * sp) % 7 + 7) % 7;
    mesh.setMatrixAt(i, tmp.makeTranslation(at[0] + x, at[1] + y, at[2] + z));
  });
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

// Panneau d'avertissement sur piquet
export const Panneau: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => {
  const tex = useMemo(() => textTex('mance-panneau', 640, 420, '#F4D23A', [
    { text: '⚠ DANGER', size: 92, y: 110, color: '#B0121A', weight: 900 },
    { text: 'ARBRE TOXIQUE', size: 66, y: 210, color: '#1a1a1a', weight: 900 },
    { text: 'NE PAS S\'ABRITER', size: 54, y: 290, color: '#1a1a1a', weight: 800 },
    { text: 'MÊME S\'IL PLEUT', size: 54, y: 360, color: '#1a1a1a', weight: 800 },
  ], '#1a1a1a'), []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[0, 0.7, -0.02]} castShadow><boxGeometry args={[0.08, 1.4, 0.06]} /><meshStandardMaterial color="#7a5a3a" roughness={0.9} /></mesh>
      <mesh position={[0, 1.35, 0.02]} castShadow><boxGeometry args={[0.92, 0.62, 0.03]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
      <mesh position={[0, 1.35, 0.036]}><planeGeometry args={[0.88, 0.58]} /><meshStandardMaterial map={tex} roughness={0.6} /></mesh>
    </group>
  );
};

export type PlageProps = {
  frame: number; meteo?: Meteo; croix?: number; panneau?: boolean; feu?: boolean; fumee?: number; navire?: boolean;
  fruits?: boolean; pluie?: boolean; arbre?: boolean; seve?: number; vent?: number; fumeeS?: number;
};
export const Plage: React.FC<PlageProps> = ({ frame, meteo = 'soleil', croix = 0, panneau = false, feu = false, fumee = 0, navire = false, fruits = true, pluie, arbre = true, seve = 0, vent = 0, fumeeS = 1.1 }) => {
  const L = LIGHT[meteo];
  const m = useMemo(() => ({
    sable: new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 1, color: meteo === 'pluie' ? '#c8bca0' : '#ffffff' }),
    mouille: new THREE.MeshStandardMaterial({ color: meteo === 'pluie' ? '#8a8068' : '#c8b088', roughness: 0.5 }),
    mer: new THREE.MeshStandardMaterial({ map: seaTex(meteo), roughness: 0.2, metalness: 0.2 }),
    ecume: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, transparent: true, opacity: 0.85 }),
    coco: new THREE.MeshStandardMaterial({ color: '#8a7058', roughness: 0.95 }),
    palme: new THREE.MeshStandardMaterial({ color: '#4a9a3a', roughness: 0.8, flatShading: true }),
    palme2: new THREE.MeshStandardMaterial({ color: '#3a8030', roughness: 0.8, flatShading: true }),
    noix: new THREE.MeshStandardMaterial({ color: '#5a4020', roughness: 0.8 }),
    rocher: new THREE.MeshStandardMaterial({ color: '#8a8070', roughness: 0.95, flatShading: true }),
    buisson: new THREE.MeshStandardMaterial({ color: '#3e7a2e', roughness: 0.9, flatShading: true }),
    bois: new THREE.MeshStandardMaterial({ color: '#6a4a30', roughness: 0.9 }),
    pierre: new THREE.MeshStandardMaterial({ color: '#7a7268', roughness: 0.95, flatShading: true }),
  }), [meteo]);
  (m.mer.map as THREE.Texture).offset.set(frame * 0.0004, frame * 0.0009);
  const deco = useMemo(() => {
    const r = rand(31);
    const bu: THREE.Matrix4[] = [], ro: THREE.Matrix4[] = [];
    for (let i = 0; i < 40; i++) { const side = r() < 0.5 ? -1 : 1; const s = 0.5 + r() * 0.9; bu.push(place(side * (6 + r() * 14), s * 0.35, 6 - r() * 13, r() * 6, s * 1.6, s, s * 1.3)); }
    for (let i = 0; i < 14; i++) { const side = r() < 0.5 ? -1 : 1; const s = 0.3 + r() * 0.6; ro.push(place(side * (4 + r() * 12), s * 0.2, MER_Z + 1 - r() * 2, r() * 6, s * 1.4, s * 0.7, s)); }
    return { bu, ro };
  }, []);
  const g = useMemo(() => ({ ico: new THREE.IcosahedronGeometry(1, 0), dode: new THREE.DodecahedronGeometry(1, 0) }), []);
  const swell = Math.sin(frame / 20) * 0.25;
  const [top, mid, hor] = SKY[meteo];
  const rains = pluie ?? meteo === 'pluie';
  return (
    <group>
      <color attach="background" args={[mid]} />
      <Ciel top={top} mid={mid} horizon={hor} id={'mance-' + meteo} />
      <fog attach="fog" args={[L.fog, 40, 420]} />
      <Nuages y={50} z={-200} spread={600} seed={meteo === 'pluie' ? 9 : 3} color={meteo === 'pluie' ? '#9aa2ae' : meteo === 'soir' ? '#ffd0b0' : '#ffffff'} />
      {meteo === 'soir' && <mesh position={[-160, 30, -420]}><circleGeometry args={[18, 40]} /><meshBasicMaterial color="#ffd890" toneMapped={false} fog={false} /></mesh>}
      <hemisphereLight args={L.hemi} />
      <directionalLight position={L.sun} intensity={L.i} color={L.color} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.0004} />
      {/* sable, sable mouillé, écume, mer */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} material={m.sable} receiveShadow><planeGeometry args={[120, 60]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, MER_Z + 1.2]} material={m.mouille} receiveShadow><planeGeometry args={[120, 3]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, MER_Z + 0.25 + swell]} material={m.ecume}><planeGeometry args={[120, 0.5]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, MER_Z - 300]} material={m.mer} receiveShadow><planeGeometry args={[1200, 600]} /></mesh>
      {/* cocotiers */}
      <Cocotier at={[-4.2, 0, -3.5]} h={6.5} lean={0.5} ry={0.3} seed={2} mats={m} />
      <Cocotier at={[-6.5, 0, 0.5]} h={7.5} lean={0.3} ry={2.6} seed={3} mats={m} />
      <Cocotier at={[4.6, 0, -4.5]} h={7} lean={0.45} ry={2.9} seed={4} mats={m} />
      <Cocotier at={[6.8, 0, 1.0]} h={6} lean={0.35} ry={0.2} seed={5} mats={m} />
      <Cocotier at={[-10, 0, -6]} h={8} lean={0.4} ry={0.8} seed={6} mats={m} />
      <Cocotier at={[11, 0, -5]} h={7.5} lean={0.5} ry={2.2} seed={7} mats={m} />
      <InstancedSync geo={g.ico} mat={m.buisson} mats={deco.bu} shadow />
      <InstancedSync geo={g.dode} mat={m.rocher} mats={deco.ro} shadow />
      {arbre && <Mancenillier at={ARBRE} frame={frame} croix={croix} fruits={fruits} pluie={rains} seve={seve} vent={vent} />}
      {panneau && <Panneau at={[-1.7, 0, -0.6]} ry={0.35} />}
      {feu && (
        <group>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <mesh key={i} position={[FEU[0] + Math.cos(i) * 0.42, 0.06, FEU[2] + Math.sin(i) * 0.42]} material={m.pierre}><dodecahedronGeometry args={[0.1, 0]} /></mesh>)}
          {[0, 1.1, 2.2].map((a) => <mesh key={a} position={[FEU[0], 0.08, FEU[2]]} rotation={[0, a, Math.PI / 2 - 0.25]} material={m.bois}><cylinderGeometry args={[0.05, 0.06, 0.8, 7]} /></mesh>)}
          <Feu at={[FEU[0], 0.05, FEU[2]]} frame={frame} s={0.5} light={meteo === 'soir' ? 0.8 : 0.4} />
          {fumee > 0 && <Fumee at={[FEU[0], 0.6, FEU[2]]} t={fumee} s={fumeeS} color="#b8b4ac" n={9} drift={[-0.5, 0.9, 0.5]} />}
        </group>
      )}
      {navire && <Navire at={[10, 0.02, -40]} ry={0.4} frame={frame} kind="marchand" flag={null} s={0.8} />}
      {rains && <Pluie frame={frame} />}
    </group>
  );
};
