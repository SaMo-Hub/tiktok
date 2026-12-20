import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';
import { Ciel } from '../jarre3/Ville';

// Décors de l'épisode 26 (le capitaine de Köpenick, Berlin, 1906). Unités : mètres.
// - Place : place pavée devant un grand bâtiment dont la façade est en z = FACADE_Z, tournée vers +z, centrée en x = 0.
//   `bat` : 'mairie' (hôtel de ville néogothique de briques rouges, tour centrale à flèche, portail en arc, perron),
//   'caserne' (longue caserne de briques jaunes, portail, guérite rayée noir-blanc-rouge), 'prison' (haut mur gris,
//   porte de fer). Maisons crépies de part et d'autre, rangée de maisons en z = +16 (contrechamp), arbres.
//   Perron de la mairie : trois marches devant le portail (de z = FACADE_Z à FACADE_Z + 1,5). `panneau` : affiche
//   clouée à côté du portail. `socle` : piédestal de statue devant le perron (STATUE). `nuit` : soir bleu.

export const FACADE_Z = -6;
export const PORTAIL: V3 = [0, 0, FACADE_Z];
export const PERRON_Y = 0.45;
export const STATUE: V3 = [2.6, 0, FACADE_Z + 3.2];
export const SOCLE_H = 1.1;
export type Bat = 'mairie' | 'caserne' | 'prison';

const briqueTex = (key: string, base: [number, number, number], seed: number) => canvasTex(key, 256, 256, (g) => {
  const r = rand(seed);
  g.fillStyle = '#5a4a40'; g.fillRect(0, 0, 256, 256);
  const rows = 12, cols = 4, bh = 256 / rows, bw = 256 / cols;
  for (let y = 0; y < rows; y++) for (let x = -1; x < cols; x++) {
    const ox = (y % 2) * bw / 2;
    const k = 0.84 + r() * 0.26;
    g.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`;
    g.fillRect(x * bw + ox + 2, y * bh + 2, bw - 4, bh - 4);
  }
}, [1, 1]);
const paveTex = () => canvasTex('paves-kopenick', 256, 256, (g) => {
  const r = rand(31);
  g.fillStyle = '#34343a'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) {
    const k = 0.72 + r() * 0.36;
    g.fillStyle = `rgb(${128 * k | 0},${120 * k | 0},${112 * k | 0})`;
    g.beginPath(); g.roundRect(x * 48 + (y % 2) * 24 + 3, y * 32 + 3, 42, 26, 7); g.fill();
  }
}, [1, 1]);
const pierreTex = () => canvasTex('mur-prison', 256, 256, (g) => {
  const r = rand(5);
  g.fillStyle = '#4a4a50'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 6; y++) for (let x = -1; x < 4; x++) {
    const k = 0.8 + r() * 0.3;
    g.fillStyle = `rgb(${120 * k | 0},${120 * k | 0},${126 * k | 0})`;
    g.fillRect(x * 80 + (y % 2) * 40 + 3, y * 43 + 3, 74, 37);
  }
}, [1, 1]);

const M = (color: string, rough = 0.85) => new THREE.MeshStandardMaterial({ color, roughness: rough });

// Fenêtre plaquée sur une façade : encadrement clair, vitre sombre, croisillon ; `arc` : sommet en ogive
const Fenetre: React.FC<{ x: number; y: number; z: number; w?: number; h?: number; arc?: boolean; cadre?: string; nuit?: boolean; lit?: boolean }> = ({ x, y, z, w = 1.1, h = 1.9, arc = false, cadre = '#e8dcc0', nuit = false, lit = false }) => (
  <group position={[x, y, z]}>
    <mesh position={[0, 0, 0.02]}><boxGeometry args={[w + 0.24, h + 0.24, 0.06]} /><meshStandardMaterial color={cadre} roughness={0.8} /></mesh>
    <mesh position={[0, 0, 0.06]}><boxGeometry args={[w, h, 0.03]} /><meshStandardMaterial color={lit ? '#ffd890' : nuit ? '#1e2640' : '#5a7090'} emissive={lit ? '#ff9a40' : '#000'} emissiveIntensity={lit ? 0.8 : 0} roughness={0.15} metalness={0.2} /></mesh>
    {arc && <mesh position={[0, h / 2 + 0.02, 0.05]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[w * 0.72, w * 0.72, 0.05]} /><meshStandardMaterial color={cadre} roughness={0.8} /></mesh>}
    <mesh position={[0, 0, 0.085]}><boxGeometry args={[0.06, h, 0.02]} /><meshStandardMaterial color="#f0ece0" /></mesh>
    <mesh position={[0, h * 0.18, 0.085]}><boxGeometry args={[w, 0.06, 0.02]} /><meshStandardMaterial color="#f0ece0" /></mesh>
  </group>
);

// Pignon à redents (gothique de brique) au sommet d'un pan de façade
const Pignon: React.FC<{ x: number; y: number; z: number; w: number; mat: THREE.Material; pierre: THREE.Material }> = ({ x, y, z, w, mat, pierre }) => (
  <group position={[x, y, z]}>
    {[0, 1, 2, 3].map((i) => {
      const ww = w * (1 - i * 0.22);
      return (
        <group key={i}>
          <mesh position={[0, i * 0.9 + 0.45, 0]} material={mat} castShadow><boxGeometry args={[ww, 0.9, 0.5]} /></mesh>
          <mesh position={[0, i * 0.9 + 0.92, 0]} material={pierre}><boxGeometry args={[ww + 0.1, 0.08, 0.56]} /></mesh>
        </group>
      );
    })}
    <Fenetre x={0} y={1.5} z={0.25} w={0.6} h={1.0} arc />
  </group>
);

const Mairie: React.FC<{ nuit: boolean; panneau: boolean }> = ({ nuit, panneau }) => {
  const mats = useMemo(() => {
    const b = briqueTex('brique-mairie', [168, 64, 44], 11); b.repeat.set(10, 6);
    const b2 = briqueTex('brique-mairie2', [168, 64, 44], 12); b2.repeat.set(2, 6);
    return {
      brique: new THREE.MeshStandardMaterial({ map: b, roughness: 0.9 }),
      tour: new THREE.MeshStandardMaterial({ map: b2, roughness: 0.9 }),
      pierre: M('#e2d6bc'),
      toit: M('#3a4048', 0.6),
      fleche: new THREE.MeshStandardMaterial({ color: '#4a7a6a', roughness: 0.5, metalness: 0.3 }),
      porte: M('#4a2a18', 0.5),
      enseigne: new THREE.MeshStandardMaterial({ map: textTex('rathaus-koepenick', 1024, 180, '#e2d6bc', [{ text: 'RATHAUS', size: 120, y: 96, color: '#2a1a14', weight: 900, font: 'Georgia, serif' }]), roughness: 0.8 }),
      affiche: new THREE.MeshStandardMaterial({ map: textTex('affiche-passeports', 420, 560, '#f2ead2', [
        { text: 'PASSEPORTS', size: 54, y: 80, color: '#7a1a1a', weight: 900 },
        { text: 'PAS ICI', size: 78, y: 200, color: '#1a1a1a', weight: 900 },
        { text: '→ bureau du', size: 40, y: 320, color: '#3a3a3a', weight: 700 },
        { text: 'district de', size: 40, y: 380, color: '#3a3a3a', weight: 700 },
        { text: 'Teltow', size: 56, y: 460, color: '#1a1a1a', weight: 900 },
      ], '#7a1a1a'), roughness: 0.8 }),
    };
  }, []);
  const Z = FACADE_Z, W = 18, H = 9;
  return (
    <group>
      {/* corps principal et toit */}
      <mesh position={[0, H / 2, Z - 3]} material={mats.brique} castShadow receiveShadow><boxGeometry args={[W, H, 6]} /></mesh>
      <mesh position={[0, H, Z - 3]} rotation={[Math.PI / 4, 0, 0]} material={mats.toit} castShadow><boxGeometry args={[W, 4.2, 4.2]} /></mesh>
      {[3.0, 6.2].map((y) => <mesh key={y} position={[0, y, Z + 0.03]} material={mats.pierre}><boxGeometry args={[W, 0.16, 0.12]} /></mesh>)}
      <mesh position={[0, H, Z + 0.06]} material={mats.pierre}><boxGeometry args={[W + 0.2, 0.3, 0.2]} /></mesh>
      {/* fenêtres : rez-de-chaussée, 1er étage */}
      {[-7.4, -5.2, -3.0, 3.0, 5.2, 7.4].map((x) => <Fenetre key={x} x={x} y={1.55} z={Z} arc nuit={nuit} lit={nuit && x > 0} />)}
      {[-7.4, -5.2, -3.0, 3.0, 5.2, 7.4].map((x) => <Fenetre key={x} x={x} y={4.6} z={Z} arc nuit={nuit} lit={nuit && x < 0} />)}
      {[-7.4, -5.2, -3.0, 3.0, 5.2, 7.4].map((x) => <Fenetre key={x} x={x} y={7.6} z={Z} w={0.9} h={1.4} nuit={nuit} />)}
      <Pignon x={-6.2} y={H + 0.15} z={Z - 0.2} w={4.4} mat={mats.brique} pierre={mats.pierre} />
      <Pignon x={6.2} y={H + 0.15} z={Z - 0.2} w={4.4} mat={mats.brique} pierre={mats.pierre} />
      {/* tour centrale en avancée, portail, flèche */}
      <mesh position={[0, 8, Z + 0.3]} material={mats.tour} castShadow><boxGeometry args={[4, 16, 1.2]} /></mesh>
      <mesh position={[0, 16.4, Z - 0.2]} material={mats.tour} castShadow><boxGeometry args={[3.6, 1.6, 3.6]} /></mesh>
      <mesh position={[0, 20.6, Z - 0.2]} material={mats.fleche} castShadow><coneGeometry args={[2.3, 7, 8]} /></mesh>
      <mesh position={[0, 24.6, Z - 0.2]}><sphereGeometry args={[0.2, 10, 8]} /><meshStandardMaterial color="#d8b040" metalness={0.8} roughness={0.3} /></mesh>
      <mesh position={[0, 13.2, Z + 0.92]}><circleGeometry args={[0.9, 32]} /><meshStandardMaterial color="#f4eedc" roughness={0.5} /></mesh>
      <mesh position={[0, 13.2, Z + 0.93]} rotation={[0, 0, 0.6]}><boxGeometry args={[0.07, 0.7, 0.02]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
      <mesh position={[0, 13.2, Z + 0.93]} rotation={[0, 0, -1.9]}><boxGeometry args={[0.07, 0.5, 0.02]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
      <Fenetre x={0} y={9.8} z={Z + 0.9} w={1.2} h={2.4} arc nuit={nuit} />
      {/* portail en ogive : cadre de pierre, double porte en bois */}
      <mesh position={[0, 1.8, Z + 0.92]} material={mats.pierre}><boxGeometry args={[2.9, 3.6, 0.1]} /></mesh>
      <mesh position={[0, 3.55, Z + 0.92]} rotation={[0, 0, Math.PI / 4]} material={mats.pierre}><boxGeometry args={[2.05, 2.05, 0.1]} /></mesh>
      <mesh position={[0, 1.6 + PERRON_Y / 2, Z + 0.98]} material={mats.porte}><boxGeometry args={[2.2, 3.2 - PERRON_Y / 2, 0.06]} /></mesh>
      <mesh position={[0, 1.6 + PERRON_Y / 2, Z + 1.02]}><boxGeometry args={[0.05, 3.1, 0.02]} /><meshStandardMaterial color="#2a1608" /></mesh>
      <mesh position={[0, 5.1, Z + 0.96]} material={mats.enseigne}><planeGeometry args={[3.4, 0.6]} /></mesh>
      {/* perron : trois marches */}
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, (i + 0.5) * 0.15, Z + 1.5 - i * 0.4 + 0.2]} material={mats.pierre} receiveShadow castShadow><boxGeometry args={[5.4 - i * 0.6, 0.15, 1.6 - i * 0.4 + 0.4]} /></mesh>)}
      {panneau && <mesh position={[1.95, 1.95, Z + 0.98]} material={mats.affiche}><planeGeometry args={[0.84, 1.12]} /></mesh>}
    </group>
  );
};

const Caserne: React.FC<{ nuit: boolean }> = ({ nuit }) => {
  const mats = useMemo(() => {
    const b = briqueTex('brique-caserne', [208, 176, 112], 17); b.repeat.set(12, 4);
    return { brique: new THREE.MeshStandardMaterial({ map: b, roughness: 0.9 }), pierre: M('#d8ccb0'), toit: M('#5a3a2e', 0.7),
      enseigne: new THREE.MeshStandardMaterial({ map: textTex('kaserne', 1024, 180, '#d8ccb0', [{ text: 'KASERNE', size: 120, y: 96, color: '#2a1a14', weight: 900, font: 'Georgia, serif' }]), roughness: 0.8 }) };
  }, []);
  const Z = FACADE_Z;
  return (
    <group>
      <mesh position={[0, 4, Z - 4]} material={mats.brique} castShadow receiveShadow><boxGeometry args={[30, 8, 8]} /></mesh>
      <mesh position={[0, 8, Z - 4]} rotation={[Math.PI / 4, 0, 0]} material={mats.toit}><boxGeometry args={[30, 5.6, 5.6]} /></mesh>
      {[-12, -9.5, -7, -4.5, 4.5, 7, 9.5, 12].flatMap((x) => [1.6, 5].map((y) => <Fenetre key={`${x}${y}`} x={x} y={y} z={Z} w={1.0} h={1.6} nuit={nuit} cadre="#d8ccb0" />))}
      {/* avant-corps du portail */}
      <mesh position={[0, 4.5, Z + 0.4]} material={mats.brique} castShadow><boxGeometry args={[6, 9, 0.8]} /></mesh>
      <mesh position={[0, 1.6, Z + 0.82]}><boxGeometry args={[3, 3.2, 0.05]} /><meshStandardMaterial color="#2a2a2a" roughness={0.6} /></mesh>
      {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => <mesh key={x} position={[x, 1.6, Z + 0.86]}><boxGeometry args={[0.06, 3.2, 0.04]} /><meshStandardMaterial color="#5a5a5a" metalness={0.6} roughness={0.4} /></mesh>)}
      <mesh position={[0, 3.9, Z + 0.84]} material={mats.enseigne}><planeGeometry args={[3.6, 0.64]} /></mesh>
      {/* guérite rayée */}
      <group position={[2.6, 0, Z + 1.4]}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <mesh key={i} position={[0, 0.17 + i * 0.34, 0]} castShadow><boxGeometry args={[0.9, 0.34, 0.9]} /><meshStandardMaterial color={['#1a1a1a', '#f0ece0', '#b02020'][i % 3]} roughness={0.7} /></mesh>)}
        <mesh position={[0, 2.62, 0]}><coneGeometry args={[0.75, 0.6, 4]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
      </group>
    </group>
  );
};

const Prison: React.FC = () => {
  const mats = useMemo(() => {
    const p = pierreTex(); p.repeat.set(10, 3);
    return { mur: new THREE.MeshStandardMaterial({ map: p, roughness: 0.95 }), fer: new THREE.MeshStandardMaterial({ color: '#2e3036', metalness: 0.6, roughness: 0.5 }),
      enseigne: new THREE.MeshStandardMaterial({ map: textTex('gefaengnis', 1024, 180, '#bcbcc0', [{ text: 'GEFÄNGNIS', size: 116, y: 96, color: '#1a1a1a', weight: 900, font: 'Georgia, serif' }]), roughness: 0.8 }) };
  }, []);
  const Z = FACADE_Z;
  return (
    <group>
      <mesh position={[0, 3.5, Z - 0.5]} material={mats.mur} castShadow receiveShadow><boxGeometry args={[34, 7, 1]} /></mesh>
      <mesh position={[0, 7.1, Z - 0.5]}><boxGeometry args={[34, 0.3, 1.2]} /><meshStandardMaterial color="#6a6a70" /></mesh>
      {[-3, 3].map((x) => <mesh key={x} position={[x, 4.5, Z - 0.2]} material={mats.mur} castShadow><boxGeometry args={[1.6, 9, 1.6]} /></mesh>)}
      <mesh position={[0, 1.6, Z + 0.02]} material={mats.fer}><boxGeometry args={[2.6, 3.2, 0.1]} /></mesh>
      {[-1, -0.5, 0, 0.5, 1].flatMap((x) => [0.6, 1.6, 2.6].map((y) => <mesh key={`${x}${y}`} position={[x, y, Z + 0.09]}><sphereGeometry args={[0.04, 8, 6]} /><meshStandardMaterial color="#5a5a60" metalness={0.7} /></mesh>))}
      <mesh position={[0, 4.0, Z + 0.02]} material={mats.enseigne}><planeGeometry args={[3.6, 0.64]} /></mesh>
      {/* bâtiment cellulaire derrière le mur */}
      <mesh position={[0, 7, Z - 9]} castShadow><boxGeometry args={[24, 14, 8]} /><meshStandardMaterial color="#8a8478" roughness={0.9} /></mesh>
      {[-9, -6, -3, 0, 3, 6, 9].flatMap((x) => [8.5, 11.5].map((y) => <mesh key={`${x}${y}`} position={[x, y, Z - 4.98]}><planeGeometry args={[0.6, 0.9]} /><meshStandardMaterial color="#1a1a22" /></mesh>))}
    </group>
  );
};

// Maisons crépies (façade en z, tournée vers +z sauf `dos`)
const COULEURS = ['#e8d8b0', '#d8c0a0', '#c8d0c0', '#e8c8a8', '#d0c8d8'];
const Maisons: React.FC<{ x0: number; n: number; z: number; ry?: number; nuit: boolean; seed: number }> = ({ x0, n, z, ry = 0, nuit, seed }) => {
  const r = rand(seed);
  const hs = Array.from({ length: n }, () => 9 + Math.floor(r() * 3) * 1.6);
  return (
    <group position={[0, 0, z]} rotation={[0, ry, 0]}>
      {hs.map((h, i) => {
        const x = x0 + i * 6.2;
        const c = COULEURS[(i + seed) % COULEURS.length];
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, h / 2, -3]} castShadow receiveShadow><boxGeometry args={[6.1, h, 6]} /><meshStandardMaterial color={c} roughness={0.95} /></mesh>
            <mesh position={[0, h, -3]} rotation={[Math.PI / 4, 0, 0]}><boxGeometry args={[6.1, 4.2, 4.2]} /><meshStandardMaterial color="#8a4a34" roughness={0.8} /></mesh>
            <mesh position={[0, 0.5, 0.02]}><boxGeometry args={[6.1, 1, 0.06]} /><meshStandardMaterial color="#9a9088" roughness={0.9} /></mesh>
            {[-1.8, 0, 1.8].flatMap((dx) => [2.0, 4.8, 7.4].filter((y) => y < h - 1).map((y) => <Fenetre key={`${dx}${y}`} x={dx} y={y} z={0} w={0.9} h={1.5} nuit={nuit} lit={nuit && (i + dx + y) % 3 < 1} cadre="#f4eee0" />))}
          </group>
        );
      })}
    </group>
  );
};

const Tilleul: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 1.5, 0]} castShadow><cylinderGeometry args={[0.16, 0.22, 3, 8]} /><meshStandardMaterial color="#4a3a2a" roughness={0.9} /></mesh>
    <mesh position={[0, 4.0, 0]} castShadow><icosahedronGeometry args={[2.0, 1]} /><meshStandardMaterial color="#5a7a3a" roughness={0.9} flatShading /></mesh>
    <mesh position={[0.7, 4.8, 0.3]} castShadow><icosahedronGeometry args={[1.3, 1]} /><meshStandardMaterial color="#6a8a42" roughness={0.9} flatShading /></mesh>
  </group>
);

export const Socle: React.FC<{ at?: V3 }> = ({ at = STATUE }) => (
  <group position={at}>
    <mesh position={[0, SOCLE_H / 2, 0]} castShadow receiveShadow><boxGeometry args={[1.1, SOCLE_H, 1.1]} /><meshStandardMaterial color="#8a8680" roughness={0.8} /></mesh>
    <mesh position={[0, SOCLE_H + 0.05, 0]}><boxGeometry args={[1.3, 0.1, 1.3]} /><meshStandardMaterial color="#9a968e" roughness={0.8} /></mesh>
    <mesh position={[0, 0.06, 0]}><boxGeometry args={[1.5, 0.12, 1.5]} /><meshStandardMaterial color="#9a968e" roughness={0.8} /></mesh>
  </group>
);

export type PlaceProps = { frame: number; bat?: Bat; nuit?: boolean; panneau?: boolean; socle?: boolean; children?: React.ReactNode };
export const Place: React.FC<PlaceProps> = ({ bat = 'mairie', nuit = false, panneau = false, socle = false, children }) => {
  const pave = useMemo(() => { const t = paveTex(); t.repeat.set(30, 30); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }); }, []);
  const sky = nuit ? ['#0a1030', '#22306a', '#4a4a8a'] : ['#4a86d0', '#9ac8ee', '#eef2f4'];
  return (
    <group>
      <Ciel top={sky[0]} mid={sky[1]} horizon={sky[2]} id={`place-${nuit ? 'nuit' : 'jour'}`} />
      <fog attach="fog" args={[sky[2], 40, 220]} />
      <hemisphereLight args={[nuit ? '#5a6ab8' : '#dce8ff', '#3a3028', nuit ? 0.45 : 0.85]} />
      <directionalLight position={nuit ? [-10, 16, 12] : [14, 20, 12]} intensity={nuit ? 0.8 : 2.4} color={nuit ? '#8a9ae8' : '#fff2dc'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={18} shadow-camera-bottom={-18} shadow-bias={-0.0005} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]} receiveShadow material={pave}><planeGeometry args={[140, 80]} /></mesh>
      {bat === 'mairie' && <Mairie nuit={nuit} panneau={panneau} />}
      {bat === 'caserne' && <Caserne nuit={nuit} />}
      {bat === 'prison' && <Prison />}
      {bat !== 'caserne' && <Maisons x0={-28.2} n={3} z={FACADE_Z - 1} nuit={nuit} seed={1} />}
      {bat !== 'caserne' && <Maisons x0={15.8} n={3} z={FACADE_Z - 1} nuit={nuit} seed={4} />}
      <Maisons x0={-15.5} n={6} z={18} ry={Math.PI} nuit={nuit} seed={7} />
      {[-11, 11].map((x) => <Tilleul key={x} at={[x, 0, FACADE_Z + 4]} s={1.1} />)}
      {[-14, 14].map((x) => <Tilleul key={x} at={[x, 0, 6]} />)}
      {socle && <Socle />}
      {children}
    </group>
  );
};
