import React, { useMemo } from 'react';
import * as THREE from 'three';
import { textTex } from '../../three/Instanced';
import { floorTex, rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Ciel } from '../jarre3/Ville';
import { Carottes, Gobelet, LampeBureau, Ordinateur } from './objets';

// Décors de l'épisode 15 (Toronto, 2003). Unités : mètres.
// - Bureau : le bureau de Mohan (géostatisticien). Pièce x ∈ [-3 ; 3], z ∈ [-2,6 ; 3], plafond à 2,8 m.
//   Grande baie dans le mur du fond (z = -2,6) sur Toronto et la tour CN ; bureau (DESK) devant la baie,
//   ordinateur, lampe, carottes de roche ; étagère à classeurs à gauche, tableau en liège à droite.
//   `soir` : nuit sur la ville (fenêtres allumées), lampe de bureau allumée.
// - Station : la station-service au coin de la rue. Auvent sur quatre piliers (centre en x = 0, z = 0),
//   deux îlots de pompes, boutique (KIOSQUE) au fond, trottoir et rue devant (z > 6), Toronto en fond.
// - Skyline : silhouette de Toronto (tour CN), réutilisée par les deux décors.

export const DESK: V3 = [0, 0.76, -1.3]; // dessus du bureau (centre)
export const CHAISE: V3 = [0, 0, -0.55]; // Mohan assis/debout devant le bureau, face à la caméra si elle est dans la baie
export const KIOSQUE: V3 = [0, 0, -7]; // porte de la boutique de la station
export const POMPES: V3[] = [[-2.6, 0, 0], [2.6, 0, 0]];

const canvas = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.name = key;
  return t;
};

// Façades de tours : bandes de fenêtres, allumées au hasard la nuit
const tourTex = (seed: number, nuit: boolean, base: string) => canvas(`tour-${seed}-${nuit}-${base}`, 128, 256, (g) => {
  const r = rand(seed);
  g.fillStyle = nuit ? '#1a2238' : base; g.fillRect(0, 0, 128, 256);
  for (let y = 6; y < 256; y += 14) for (let x = 6; x < 128; x += 16) {
    const on = r() < (nuit ? 0.45 : 0);
    g.fillStyle = on ? '#ffd27a' : nuit ? '#2a3450' : 'rgba(40,70,110,0.55)';
    g.fillRect(x, y, 10, 8);
  }
});

export const Skyline: React.FC<{ nuit?: boolean; at?: V3; s?: number }> = ({ nuit = false, at = [0, 0, -120], s = 1 }) => {
  const tours = useMemo(() => {
    const r = rand(15);
    const cols = ['#9ab4d0', '#c8d2dc', '#b0a898', '#8ca0b8', '#d8d0c0'];
    return Array.from({ length: 22 }, (_, i) => ({ x: -110 + i * 10 + r() * 4, h: 18 + r() * 55 + (Math.abs(i - 11) < 4 ? 30 : 0), w: 6 + r() * 5, d: 6 + r() * 4, c: cols[i % 5], seed: i + 1 }));
  }, []);
  return (
    <group position={at} scale={s}>
      {tours.map((t, i) => (
        <mesh key={i} position={[t.x, t.h / 2, (i % 3) * -6]}>
          <boxGeometry args={[t.w, t.h, t.d]} />
          <meshStandardMaterial map={tourTex(t.seed, nuit, t.c)} emissiveMap={nuit ? tourTex(t.seed, true, t.c) : null} emissive={nuit ? '#ffffff' : '#000000'} emissiveIntensity={nuit ? 0.9 : 0} roughness={0.6} />
        </mesh>
      ))}
      {/* tour CN : fût effilé, nacelle, antenne */}
      <group position={[18, 0, -8]}>
        <mesh position={[0, 55, 0]}><cylinderGeometry args={[1.2, 3.4, 110, 3]} /><meshStandardMaterial color={nuit ? '#5a6278' : '#d8d4cc'} roughness={0.5} /></mesh>
        <mesh position={[0, 112, 0]}><cylinderGeometry args={[5.5, 4.2, 7, 24]} /><meshStandardMaterial color={nuit ? '#3a4258' : '#c8c4bc'} emissive={nuit ? '#ff6a3a' : '#000'} emissiveIntensity={nuit ? 0.6 : 0} roughness={0.5} /></mesh>
        <mesh position={[0, 122, 0]}><cylinderGeometry args={[2.2, 2.6, 4, 16]} /><meshStandardMaterial color={nuit ? '#3a4258' : '#c8c4bc'} roughness={0.5} /></mesh>
        <mesh position={[0, 150, 0]}><cylinderGeometry args={[0.35, 0.9, 52, 8]} /><meshStandardMaterial color={nuit ? '#8a3a3a' : '#e8e4dc'} emissive={nuit ? '#ff3a2a' : '#000'} emissiveIntensity={nuit ? 0.5 : 0} /></mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- bureau
export const Bureau: React.FC<{ frame: number; soir?: boolean; ecran?: 'carte' | 'code'; children?: React.ReactNode }> = ({ soir = false, ecran = 'carte', children }) => {
  const mats = useMemo(() => {
    const moquette = canvas('moquette-bleue', 128, 128, (g) => {
      g.fillStyle = '#3a4a6a'; g.fillRect(0, 0, 128, 128);
      const r = rand(4); for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '20,30,50' : '90,110,150'},0.35)`; g.fillRect(r() * 128, r() * 128, 2, 2); }
    }, [10, 10]);
    const mur = canvas('mur-creme', 64, 64, (g) => { g.fillStyle = '#e8dcc4'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(160,130,90,0.08)'; g.fillRect(0, 0, 64, 32); }, [8, 4]);
    const bois = floorTex().clone(); bois.needsUpdate = true; bois.repeat.set(1, 1);
    return { moquette, mur, bois };
  }, []);
  const liege = textTex('liege-carte', 512, 384, '#b8865a', [
    { text: 'CARTE GÉOLOGIQUE', size: 34, y: 50, color: '#241726', weight: 800 },
  ], '#6a4a2a');
  return (
    <group>
      <Ciel top={soir ? '#060a1e' : '#3e7fd2'} mid={soir ? '#1a2048' : '#7aaee6'} horizon={soir ? '#4a3a6a' : '#b8d0ec'} id={soir ? 'bureau-nuit' : 'bureau-jour'} />
      <Skyline nuit={soir} at={[0, -30, -140]} />
      {soir ? (
        <>
          <hemisphereLight args={['#6a7ab8', '#1a1430', 0.35]} />
          <directionalLight position={[-3, 6, -8]} intensity={0.5} color="#7a8ad8" />
          <pointLight position={[1.6, 2.6, 1.5]} intensity={1.2} distance={6} decay={2} color="#ffb870" />
        </>
      ) : (
        <>
          <hemisphereLight args={['#cfe2ff', '#5a4a6a', 0.8]} />
          <directionalLight position={[-4, 7, -10]} intensity={2.6} color="#fff0d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0005} />
          <directionalLight position={[3, 3, 6]} intensity={0.5} color="#a8b8ff" />
        </>
      )}
      {/* sol, plafond, murs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.2]} receiveShadow><planeGeometry args={[6, 5.6]} /><meshStandardMaterial map={mats.moquette} roughness={0.95} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.8, 0.2]}><planeGeometry args={[6, 5.6]} /><meshStandardMaterial color="#efe8da" roughness={0.9} /></mesh>
      {[-3, 3].map((x) => <mesh key={x} position={[x, 1.4, 0.2]} rotation={[0, -Math.sign(x) * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[5.6, 2.8]} /><meshStandardMaterial map={mats.mur} roughness={0.9} /></mesh>)}
      {/* mur du fond percé d'une grande baie (allège + linteau + montants) */}
      <mesh position={[0, 0.4, -2.6]} receiveShadow><boxGeometry args={[6, 0.8, 0.12]} /><meshStandardMaterial map={mats.mur} roughness={0.9} /></mesh>
      <mesh position={[0, 2.55, -2.6]}><boxGeometry args={[6, 0.5, 0.12]} /><meshStandardMaterial map={mats.mur} roughness={0.9} /></mesh>
      {[-2.75, -0.9, 0.9, 2.75].map((x) => <mesh key={x} position={[x, 1.55, -2.6]}><boxGeometry args={[x === -2.75 || x === 2.75 ? 0.5 : 0.1, 1.5, 0.14]} /><meshStandardMaterial color="#8a8e98" roughness={0.5} metalness={0.4} /></mesh>)}
      <mesh position={[0, 0.82, -2.5]}><boxGeometry args={[5.6, 0.04, 0.3]} /><meshStandardMaterial color="#cfc6b0" roughness={0.6} /></mesh>
      {/* bureau en bois */}
      <group>
        <mesh position={[DESK[0], DESK[1] - 0.025, DESK[2]]} castShadow receiveShadow><boxGeometry args={[1.9, 0.05, 0.85]} /><meshStandardMaterial map={mats.bois} color="#c89a6a" roughness={0.6} /></mesh>
        {[-0.85, 0.85].map((x) => <mesh key={x} position={[x, 0.37, DESK[2]]} castShadow><boxGeometry args={[0.12, 0.74, 0.8]} /><meshStandardMaterial color="#8a5a32" roughness={0.7} /></mesh>)}
        <mesh position={[0.55, 0.37, DESK[2] + 0.02]} castShadow><boxGeometry args={[0.5, 0.7, 0.75]} /><meshStandardMaterial color="#9a6a3a" roughness={0.7} /></mesh>
        {[0.2, 0.45].map((y) => <mesh key={y} position={[0.55, y, DESK[2] + 0.4]}><boxGeometry args={[0.12, 0.025, 0.02]} /><meshStandardMaterial color="#d8c08a" metalness={0.7} roughness={0.3} /></mesh>)}
      </group>
      <Ordinateur at={[-0.45, DESK[1], DESK[2] - 0.12]} ry={0.25} s={1} ecran={ecran} glow={soir ? 1.4 : 0.8} />
      <LampeBureau at={[0.62, DESK[1], DESK[2] - 0.15]} ry={2.6} on={soir} />
      <Carottes at={[0.35, DESK[1], DESK[2] - 0.3]} ry={0.1} />
      <Gobelet at={[0.82, DESK[1], DESK[2] + 0.2]} s={0.9} />
      {/* étagère à classeurs (gauche) */}
      <group position={[-2.75, 0, 0.6]}>
        <mesh position={[0, 1.0, 0]} castShadow><boxGeometry args={[0.4, 2.0, 1.6]} /><meshStandardMaterial color="#9a6a3a" roughness={0.7} /></mesh>
        {[0.35, 0.85, 1.35, 1.8].map((y, j) => Array.from({ length: 9 }, (_, i) => (
          <mesh key={`${j}-${i}`} position={[0.12, y + 0.17, -0.7 + i * 0.16]}>
            <boxGeometry args={[0.25, 0.34, 0.08]} />
            <meshStandardMaterial color={['#2E5AA8', '#C0302A', '#2E8A4A', '#E8B83A', '#5a5e68'][(i + j) % 5]} roughness={0.6} />
          </mesh>
        )))}
      </group>
      {/* tableau en liège (droite) */}
      <group position={[2.94, 1.6, 0.2]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh><boxGeometry args={[1.4, 1.0, 0.04]} /><meshStandardMaterial map={liege} roughness={0.9} /></mesh>
        {[[-0.35, 0.1, '#7CBB48'], [0.3, -0.15, '#E8B83A'], [0.1, 0.25, '#8fc4fa']].map(([x, y, c], i) => (
          <mesh key={i} position={[x as number, y as number, 0.025]} rotation={[0, 0, (i - 1) * 0.1]}><planeGeometry args={[0.45, 0.32]} /><meshStandardMaterial color={c as string} roughness={0.8} /></mesh>
        ))}
      </group>
      {/* plafonnier */}
      <mesh position={[0, 2.78, 0.6]}><boxGeometry args={[1.2, 0.04, 0.4]} /><meshStandardMaterial color="#fff" emissive="#fff6e0" emissiveIntensity={soir ? 0.2 : 0.8} /></mesh>
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- station-service
const Pompe: React.FC<{ at: V3 }> = ({ at }) => {
  const affiche = textTex('pompe-affiche', 256, 256, '#1a1a1e', [{ text: '00,00', size: 70, y: 100, color: '#7aff9a', weight: 800, font: 'monospace' }, { text: 'ESSENCE', size: 36, y: 190, color: '#F4F1EA', weight: 800 }]);
  return (
    <group position={at}>
      <mesh position={[0, 0.1, 0]} receiveShadow><boxGeometry args={[1.0, 0.2, 2.4]} /><meshStandardMaterial color="#cfc8b8" roughness={0.8} /></mesh>
      {[-0.6, 0.6].map((z) => (
        <group key={z} position={[0, 0.2, z]}>
          <mesh position={[0, 0.8, 0]} castShadow><boxGeometry args={[0.6, 1.6, 0.45]} /><meshStandardMaterial color="#D8342A" roughness={0.5} /></mesh>
          <mesh position={[0, 1.1, 0.23]}><planeGeometry args={[0.4, 0.4]} /><meshStandardMaterial map={affiche} emissiveMap={affiche} emissive="#fff" emissiveIntensity={0.6} /></mesh>
          <mesh position={[0, 1.62, 0]}><boxGeometry args={[0.64, 0.06, 0.5]} /><meshStandardMaterial color="#F4F1EA" roughness={0.5} /></mesh>
          <mesh position={[0.33, 0.7, 0]} rotation={[0, 0, 0.2]}><torusGeometry args={[0.18, 0.02, 8, 20, Math.PI]} /><meshStandardMaterial color="#1a1a1e" /></mesh>
        </group>
      ))}
    </group>
  );
};

export const Station: React.FC<{ frame: number; soir?: boolean; children?: React.ReactNode }> = ({ soir = false, children }) => {
  const mats = useMemo(() => ({
    bitume: canvas('bitume', 256, 256, (g) => {
      g.fillStyle = '#4a4a52'; g.fillRect(0, 0, 256, 256);
      const r = rand(9); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,30,36' : '120,120,128'},0.4)`; g.fillRect(r() * 256, r() * 256, 2, 2); }
    }, [16, 16]),
    dalle: canvas('dalle-beton', 128, 128, (g) => {
      g.fillStyle = '#c8c2b4'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(60,50,40,0.35)'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128);
    }, [10, 10]),
  }), []);
  const enseigne = textTex('station-enseigne', 1024, 256, '#C0302A', [{ text: 'DÉPANNEUR · LOTERIE', size: 96, y: 132, color: '#F5D33A', weight: 1000 }], '#241726');
  const affiche = textTex('station-affiche', 512, 640, '#F5D33A', [{ text: 'MORPION', size: 96, y: 200, color: '#D8342A', weight: 1000 }, { text: 'GRATTEZ', size: 60, y: 330, color: '#241726', weight: 900 }, { text: 'ET GAGNEZ !', size: 60, y: 410, color: '#241726', weight: 900 }], '#D8342A');
  return (
    <group>
      <Ciel top={soir ? '#2a2a6a' : '#3e7fd2'} mid={soir ? '#c86a6a' : '#7aaee6'} horizon={soir ? '#ffc47c' : '#b8d0ec'} id={soir ? 'station-soir' : 'station-jour'} />
      <fog attach="fog" args={[soir ? '#d89a8a' : '#b8d0ec', 40, 320]} />
      <Skyline nuit={false} at={[-30, 0, -150]} />
      <hemisphereLight args={[soir ? '#ffb88a' : '#cfe2ff', soir ? '#3a2a5a' : '#5a5a7a', soir ? 0.5 : 0.85]} />
      <directionalLight position={soir ? [-14, 4, -10] : [8, 12, 6]} intensity={soir ? 1.8 : 2.6} color={soir ? '#ffb36b' : '#fff0d8'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.0005} />
      {/* sol : rue, trottoir, dalle de la station */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial map={mats.bitume} roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -1]} receiveShadow><planeGeometry args={[18, 16]} /><meshStandardMaterial map={mats.dalle} roughness={0.9} /></mesh>
      <mesh position={[0, 0.07, 7.6]} receiveShadow><boxGeometry args={[60, 0.14, 2.4]} /><meshStandardMaterial color="#b8b2a4" roughness={0.9} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-30 + i * 5.5, 0.005, 12]}><planeGeometry args={[2.6, 0.15]} /><meshStandardMaterial color="#F5D33A" /></mesh>)}
      {/* auvent */}
      <mesh position={[0, 4.6, 0]} castShadow><boxGeometry args={[11, 0.5, 6]} /><meshStandardMaterial color="#F4F1EA" roughness={0.6} /></mesh>
      <mesh position={[0, 4.6, 3.01]}><boxGeometry args={[11, 0.5, 0.02]} /><meshStandardMaterial color="#C0302A" roughness={0.5} /></mesh>
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * 4.6, 2.2, sz * 2.2]} castShadow><boxGeometry args={[0.3, 4.4, 0.3]} /><meshStandardMaterial color="#cfc8b8" roughness={0.6} /></mesh>))}
      {[-3, 0, 3].map((x) => <mesh key={x} position={[x, 4.34, 0]}><boxGeometry args={[1.2, 0.03, 0.6]} /><meshStandardMaterial color="#fff" emissive="#fff6e0" emissiveIntensity={soir ? 2.2 : 0.6} /></mesh>)}
      {soir && <pointLight position={[0, 3.8, 0]} intensity={8} distance={14} decay={2} color="#fff0d0" />}
      {POMPES.map((p, i) => <Pompe key={i} at={p} />)}
      {/* boutique */}
      <group position={[0, 0, -8.5]}>
        <mesh position={[0, 1.6, 0]} castShadow receiveShadow><boxGeometry args={[9, 3.2, 3]} /><meshStandardMaterial color="#e8dcc4" roughness={0.8} /></mesh>
        <mesh position={[0, 3.45, 1.4]}><boxGeometry args={[7, 0.7, 0.2]} /><meshStandardMaterial map={enseigne} emissiveMap={enseigne} emissive="#fff" emissiveIntensity={soir ? 0.9 : 0.15} /></mesh>
        <mesh position={[-2.2, 1.3, 1.51]}><planeGeometry args={[3, 1.8]} /><meshStandardMaterial color={soir ? '#ffe2a0' : '#8fb4d8'} emissive={soir ? '#ffcf80' : '#000'} emissiveIntensity={soir ? 0.8 : 0} roughness={0.1} metalness={0.3} /></mesh>
        <mesh position={[2.6, 1.3, 1.51]}><planeGeometry args={[2.4, 1.8]} /><meshStandardMaterial color={soir ? '#ffe2a0' : '#8fb4d8'} emissive={soir ? '#ffcf80' : '#000'} emissiveIntensity={soir ? 0.8 : 0} roughness={0.1} metalness={0.3} /></mesh>
        <mesh position={[-2.9, 1.2, 1.53]}><planeGeometry args={[0.8, 1.0]} /><meshStandardMaterial map={affiche} roughness={0.6} /></mesh>
        <mesh position={[0.4, 1.1, 1.51]}><planeGeometry args={[1.1, 2.2]} /><meshStandardMaterial color="#5a6a7a" roughness={0.2} metalness={0.4} /></mesh>
        <mesh position={[0.4, 2.25, 1.52]}><boxGeometry args={[1.3, 0.1, 0.05]} /><meshStandardMaterial color="#8a8e98" /></mesh>
      </group>
      {/* immeubles bas de part et d'autre */}
      {[[-16, 6, '#b0705a'], [-25, 9, '#c8b088'], [16, 7, '#8a9ab0'], [25, 11, '#c09070']].map(([x, h, c], i) => (
        <mesh key={i} position={[x as number, (h as number) / 2, -10]} castShadow><boxGeometry args={[8, h as number, 8]} /><meshStandardMaterial map={tourTex(40 + i, false, c as string)} roughness={0.8} /></mesh>
      ))}
      {children}
    </group>
  );
};
