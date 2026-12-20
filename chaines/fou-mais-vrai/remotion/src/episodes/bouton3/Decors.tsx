import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { dirtTex, grassTex, rand } from '../../three/textures';
import { textTex } from '../../three/Instanced';
import { NOINK } from '../../lib/ink';
import { Ciel, Nuages } from '../jarre3/Ville';
import { canvasTex, plankTex } from '../boulets3/objets';
import { FumeeContinue } from '../reveil3/objets';
import { Mer2, Vagues } from '../huile3/Decors';
import { Barque, Lit, Moule, N_HOLES, Rayons, SCIE_TABLE, Scie, Tas, Valve } from './objets';

// Décors de l'épisode 24 (Muscatine, Iowa : la ville du bouton de nacre). Unités : mètres, y en haut.
// - `Fleuve` : le Mississippi vu de l'eau, la rive de Muscatine en face (côté -z, berge à z = BERGE_Z). `ville` :
//   0 = rive sauvage (arbres), 1 = la cabane-atelier de 1891 seule, 2 = la ville des usines à boutons (cheminées,
//   enseignes, tas de coquilles percées), `eteinte` : usines fermées (pas de fumée, fenêtres condamnées).
//   `bateaux` : barques de pêcheurs de moules sur l'eau. Personnage dans l'eau jusqu'aux genoux : y = GUE_Y.
// - `Fond` : le fond du fleuve sous l'eau (vase, banc de moules de densité `densite`, coquilles vides `vides`).
// - `Atelier` : pièce en planches, en quatre versions (`hambourg` : atelier allemand à coquillages de mer,
//   `atelier` : l'atelier d'une seule pièce de 1891, `usine` : salle des machines, `station` : station fédérale
//   des moules à bassins). Établi et perceuse à SCIE (x = 0, z = SCIE_Z).

const noink = (o: THREE.Object3D) => o.layers.set(NOINK);

export const EAU_FLEUVE = { deep: '#3e4e3a', light: '#7a8a66', foam: '#d8dcc8' };
export const BERGE_Z = -10;
export const GUE_Y = -0.55; // pieds d'un personnage qui patauge (eau aux genoux)

const briqueTex = (key: string, base: [number, number, number], seed: number) => canvasTex(key, 256, 256, (g) => {
  const r = rand(seed);
  g.fillStyle = '#5a4a40'; g.fillRect(0, 0, 256, 256);
  const rows = 16, cols = 5, bh = 256 / rows, bw = 256 / cols;
  for (let y = 0; y < rows; y++) for (let x = -1; x < cols; x++) {
    const ox = (y % 2) * bw / 2;
    const k = 0.82 + r() * 0.3;
    g.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`;
    g.fillRect(x * bw + ox + 2, y * bh + 2, bw - 4, bh - 4);
  }
}, [1, 1]);
const fenetresTex = (key: string, eteinte: boolean) => canvasTex(key, 512, 256, (g) => {
  g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 512, 256);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 6; x++) {
    const X = 24 + x * 82, Y = 30 + y * 110;
    g.fillStyle = '#e8e0c8'; g.fillRect(X - 6, Y - 6, 62, 82);
    g.fillStyle = eteinte ? '#5a4030' : '#2a3a4a'; g.fillRect(X, Y, 50, 70);
    if (eteinte) { g.strokeStyle = '#8a6a40'; g.lineWidth = 9; g.beginPath(); g.moveTo(X, Y + 10); g.lineTo(X + 50, Y + 60); g.moveTo(X + 50, Y + 10); g.lineTo(X, Y + 60); g.stroke(); }
    else { g.strokeStyle = '#e8e0c8'; g.lineWidth = 4; g.beginPath(); g.moveTo(X + 25, Y); g.lineTo(X + 25, Y + 70); g.moveTo(X, Y + 35); g.lineTo(X + 50, Y + 35); g.stroke(); }
  }
});
const enseigneTex = (txt: string, bg = '#F2E8D0', fg = '#2A1E18') => {
  const size = Math.min(110, Math.floor(1700 / Math.max(6, txt.length)));
  return textTex('bouton-ens-' + txt + bg, 1024, 160, bg, [{ text: txt, size, y: 92, color: fg, weight: 900 }], fg);
};

// ---------------------------------------------------------------- arbres et collines
const Arbre: React.FC<{ at: V3; s?: number; c?: string }> = ({ at, s = 1, c = '#3e6a34' }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 1.6, 0]} castShadow><cylinderGeometry args={[0.18, 0.28, 3.2, 7]} /><meshStandardMaterial color="#5a4030" roughness={0.9} flatShading /></mesh>
    {[[0, 4.4, 0, 1.9], [0.9, 3.9, 0.3, 1.3], [-0.9, 4.0, -0.2, 1.4], [0.2, 5.4, 0.1, 1.3]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow><icosahedronGeometry args={[r, 0]} /><meshStandardMaterial color={c} roughness={0.9} flatShading /></mesh>
    ))}
  </group>
);

// ---------------------------------------------------------------- usines et maisons de Muscatine
const Usine: React.FC<{ at: V3; w: number; h: number; d?: number; nom: string; mats: Record<string, THREE.Material>; f: number; eteinte: boolean; seed: number; chem?: number }> = ({ at, w, h, d = 9, nom, mats, f, eteinte, seed, chem = 1 }) => {
  const fen = useMemo(() => new THREE.MeshStandardMaterial({ map: fenetresTex('bouton-fen-' + (eteinte ? 1 : 0), eteinte), transparent: true, alphaTest: 0.3, roughness: 0.8 }), [eteinte]);
  const ens = useMemo(() => new THREE.MeshStandardMaterial({ map: enseigneTex(nom), roughness: 0.8 }), [nom]);
  return (
    <group position={at}>
      <mesh position={[0, h / 2, 0]} material={seed % 2 ? mats.brique : mats.brique2} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>
      {/* toit en dents de scie */}
      {Array.from({ length: Math.max(2, Math.round(w / 4)) }, (_, i) => i).map((i, _, arr) => (
        <mesh key={i} position={[-w / 2 + (i + 0.5) * (w / arr.length), h + 0.8, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.toit} castShadow>
          <cylinderGeometry args={[w / arr.length / 2, w / arr.length / 2, d, 3, 1]} />
        </mesh>
      ))}
      <mesh position={[0, h * 0.5, d / 2 + 0.02]} material={fen}><planeGeometry args={[w * 0.92, h * 0.62]} /></mesh>
      <mesh position={[0, h - 0.9, d / 2 + 0.06]} material={ens}><planeGeometry args={[Math.min(w * 0.9, 16), Math.min(w * 0.9, 16) * 0.156]} /></mesh>
      {Array.from({ length: chem }, (_, k) => {
        const cx = w / 2 - 1.5 - k * 4;
        return (
          <group key={k}>
            <mesh position={[cx, h + 6, -d / 2 + 1.2]} material={mats.chem} castShadow><cylinderGeometry args={[0.7, 1.0, 12, 10]} /></mesh>
            <mesh position={[cx, h + 12.1, -d / 2 + 1.2]} material={mats.toit}><cylinderGeometry args={[0.85, 0.85, 0.5, 10]} /></mesh>
            {!eteinte && <group onUpdate={(o) => o.traverse(noink)}><FumeeContinue at={[cx, h + 12.6, -d / 2 + 1.2]} t={(f + seed * 23 + k * 40) / 30} s={2.6} color="#8a8690" n={8} drift={[-0.6, 1.1, 0.1]} /></group>}
          </group>
        );
      })}
    </group>
  );
};
const Maison: React.FC<{ at: V3; w?: number; c: string; toit?: string }> = ({ at, w = 5, c, toit = '#5a3a34' }) => (
  <group position={at}>
    <mesh position={[0, 2.6, 0]} castShadow receiveShadow><boxGeometry args={[w, 5.2, 5]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>
    <mesh position={[0, 6.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[w * 0.78, 2.4, 4]} /><meshStandardMaterial color={toit} roughness={0.9} flatShading /></mesh>
    {[-w / 4, w / 4].map((x) => <mesh key={x} position={[x, 3.2, 2.51]}><planeGeometry args={[0.9, 1.3]} /><meshStandardMaterial color="#2a3a4a" roughness={0.3} /></mesh>)}
  </group>
);
// La cabane-atelier de 1891, vue de l'extérieur
const Cabane: React.FC<{ at: V3; mats: Record<string, THREE.Material> }> = ({ at, mats }) => {
  const ens = useMemo(() => new THREE.MeshStandardMaterial({ map: enseigneTex('BOEPPLE BUTTON CO.'), roughness: 0.8 }), []);
  return (
    <group position={at}>
      <mesh position={[0, 1.6, 0]} material={mats.planche} castShadow receiveShadow><boxGeometry args={[5, 3.2, 4]} /></mesh>
      <mesh position={[0, 3.9, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]} material={mats.toit} castShadow><cylinderGeometry args={[3.0, 3.0, 4.4, 3, 1]} /></mesh>
      <mesh position={[0, 3.0, 2.03]} material={ens}><planeGeometry args={[4.4, 0.69]} /></mesh>
      <mesh position={[-1.2, 1.1, 2.02]}><planeGeometry args={[1, 2.1]} /><meshStandardMaterial color="#3a2a1e" /></mesh>
      <mesh position={[1.1, 1.6, 2.02]}><planeGeometry args={[1.1, 0.9]} /><meshStandardMaterial color="#2a3a4a" roughness={0.3} /></mesh>
      <mesh position={[0, 4.6, -1]} material={mats.chem}><cylinderGeometry args={[0.15, 0.15, 1.6, 8]} /></mesh>
    </group>
  );
};

export type FleuveProps = { frame: number; W: Vagues; ville?: 0 | 1 | 2; eteinte?: boolean; bateaux?: V3[]; soir?: boolean; tas?: boolean; center?: [number, number] };
export const Fleuve: React.FC<FleuveProps> = ({ frame, W, ville = 2, eteinte = false, bateaux = [], soir = false, tas = true, center = [0, 6] }) => {
  const mats = useMemo(() => {
    const grass = grassTex().clone(); grass.wrapS = grass.wrapT = THREE.RepeatWrapping; grass.repeat.set(60, 20); grass.needsUpdate = true;
    const mud = dirtTex().clone(); mud.wrapS = mud.wrapT = THREE.RepeatWrapping; mud.repeat.set(40, 2); mud.needsUpdate = true;
    return {
      herbe: new THREE.MeshStandardMaterial({ map: grass, color: '#b8c890', roughness: 1 }),
      vase: new THREE.MeshStandardMaterial({ map: mud, color: '#9a8a6a', roughness: 1 }),
      quai: new THREE.MeshStandardMaterial({ color: '#8a8478', roughness: 0.95 }),
      brique: new THREE.MeshStandardMaterial({ map: briqueTex('bouton-brique', [158, 78, 52], 3), roughness: 0.9 }),
      brique2: new THREE.MeshStandardMaterial({ map: briqueTex('bouton-brique2', [176, 112, 72], 5), roughness: 0.9 }),
      toit: new THREE.MeshStandardMaterial({ color: '#3e3a40', roughness: 0.8, flatShading: true }),
      chem: new THREE.MeshStandardMaterial({ map: briqueTex('bouton-brique3', [140, 66, 46], 8), roughness: 0.9 }),
      planche: new THREE.MeshStandardMaterial({ map: plankTex('bouton-cabane', [150, 112, 72], [2, 1], 10), roughness: 0.9 }),
      colline: new THREE.MeshStandardMaterial({ color: soir ? '#6a7a4a' : '#5f8a48', roughness: 1, flatShading: true }),
    };
  }, [soir]);
  const trees = useMemo(() => {
    const r = rand(31);
    return Array.from({ length: 40 }, (_, i) => ({ at: [-70 + i * 3.6 + r() * 2, 0.8, BERGE_Z - 4 - r() * 14] as V3, s: 0.9 + r() * 0.7, c: i % 3 ? '#3e6a34' : '#56803e' }));
  }, []);
  const usines = [
    { x: -34, w: 16, h: 8, nom: 'PEARL BUTTON CO.' }, { x: -15, w: 14, h: 10, nom: 'MUSCATINE BUTTON WORKS' },
    { x: 3, w: 15, h: 9, nom: 'PIONEER PEARL BUTTON' }, { x: 21, w: 13, h: 11, nom: 'NACRE & CO.' }, { x: 39, w: 16, h: 8, nom: 'RIVER BUTTON CO.' },
  ];
  return (
    <group>
      <color attach="background" args={[soir ? '#e8b888' : '#a8c4dc']} />
      <Ciel top={soir ? '#6a6a9a' : '#4a78b0'} mid={soir ? '#e8a878' : '#a8c4dc'} horizon={soir ? '#f8d8a8' : '#e8ecea'} id={'bouton-fleuve' + (soir ? '-s' : '')} />
      <fog attach="fog" args={[soir ? '#e8c8a0' : '#d0dce0', 60, 320]} />
      <hemisphereLight args={[soir ? '#ffd8b0' : '#dce8f4', '#4a5a3a', 0.9]} />
      <directionalLight position={soir ? [-40, 18, -30] : [-20, 34, 18]} intensity={soir ? 2.0 : 2.4} color={soir ? '#ffb070' : '#fff4e0'} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-far={200} shadow-bias={-0.0005} />
      <Nuages y={50} z={-170} spread={500} seed={14} color={soir ? '#f8d0b0' : '#f2f4f6'} />
      {/* fond de l'eau, sous la surface (vu à travers les creux) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]}><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#2a3020" /></mesh>
      <Mer2 frame={frame} W={W} center={center} S={60} N={200} warp={0.4} y={0} colors={EAU_FLEUVE} rough={0.2} nearFall={40} />
      {/* rive d'en face : talus de vase, prairie, collines */}
      <mesh position={[0, -0.1, BERGE_Z - 1.2]} rotation={[-0.55, 0, 0]} material={mats.vase} receiveShadow><planeGeometry args={[400, 3.2]} /></mesh>
      <mesh position={[0, 0.8, BERGE_Z - 152]} rotation={[-Math.PI / 2, 0, 0]} material={mats.herbe} receiveShadow><planeGeometry args={[400, 300]} /></mesh>
      {[[-90, 18, -110, 40], [-30, 22, -130, 45], [40, 20, -120, 42], [100, 16, -105, 38]].map(([x, h, z, r], i) => (
        <mesh key={i} position={[x, 0, z]} scale={[r, h, r * 0.6]} material={mats.colline}><sphereGeometry args={[1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      ))}
      {ville === 0 && trees.map((t, i) => <Arbre key={i} at={t.at} s={t.s} c={t.c} />)}
      {ville === 1 && (
        <group>
          <Cabane at={[1.5, 0.8, BERGE_Z - 5]} mats={mats} />
          {trees.filter((_, i) => i % 2 === 0 && Math.abs(-70 + i * 3.6 - 1.5) > 6).map((t, i) => <Arbre key={i} at={t.at} s={t.s} c={t.c} />)}
        </group>
      )}
      {ville === 2 && (
        <group>
          {/* quai de pierre */}
          <mesh position={[0, 0.5, BERGE_Z - 2.5]} material={mats.quai} receiveShadow castShadow><boxGeometry args={[200, 1.0, 5]} /></mesh>
          {usines.map((u, i) => <Usine key={i} at={[u.x, 0.8, BERGE_Z - 11]} w={u.w} h={u.h} nom={u.nom} mats={mats} f={frame} eteinte={eteinte} seed={i} chem={u.w > 14 ? 2 : 1} />)}
          {Array.from({ length: 14 }, (_, i) => <Maison key={i} at={[-50 + i * 7.5, 0.8 + (i % 3) * 1.2 + 5, BERGE_Z - 30 - (i % 2) * 6]} c={['#d8c8a8', '#c8a888', '#e0d0b8', '#b89878'][i % 4]} />)}
          {/* clocher */}
          <group position={[12, 6, BERGE_Z - 40]}>
            <mesh position={[0, 6, 0]} castShadow><boxGeometry args={[4, 12, 4]} /><meshStandardMaterial color="#c8b8a0" /></mesh>
            <mesh position={[0, 15, 0]}><coneGeometry args={[2.6, 7, 4]} /><meshStandardMaterial color="#4a4a54" flatShading /></mesh>
          </group>
          {tas && <><Tas at={[-6, 1.0, BERGE_Z - 3.2]} r={1.6} h={1.1} n={70} seed={3} /><Tas at={[10, 1.0, BERGE_Z - 3.4]} r={1.4} h={0.9} n={55} seed={8} /></>}
        </group>
      )}
      {bateaux.map((b, i) => <Barque key={i} at={b} ry={i % 2 ? 0.3 : -0.2} f={frame} prises={0.7} />)}
    </group>
  );
};

// ---------------------------------------------------------------- le fond du fleuve
export const Fond: React.FC<{ frame: number; densite?: number; vides?: number; surface?: number; children?: React.ReactNode }> = ({ frame, densite = 1, vides = 0, surface = 4.2, children }) => {
  const mats = useMemo(() => {
    const t = canvasTex('bouton-vase', 512, 512, (g) => {
      const r = rand(12);
      g.fillStyle = '#6a5e40'; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? 'rgba(40,34,20,0.25)' : 'rgba(150,140,100,0.25)'; g.lineWidth = 8 + r() * 10; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.bezierCurveTo(170, y + 30, 340, y - 30, 512, y); g.stroke(); }
      for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${90 + r() * 80},${80 + r() * 60},${50 + r() * 40},0.6)`; g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 5, 0, Math.PI * 2); g.fill(); }
    }, [8, 8]);
    return { vase: new THREE.MeshStandardMaterial({ map: t, roughness: 1 }) };
  }, []);
  const debris = useMemo(() => {
    const r = rand(44);
    return Array.from({ length: vides }, (_, i) => ({ at: [(r() - 0.5) * 9, 0.04, -1 - r() * 9] as V3, rot: [(r() - 0.5) * 0.4, r() * 6.28, (r() - 0.5) * 0.4] as V3, s: 0.5 + r() * 0.2, t: 5 + (i % (N_HOLES - 4)) }));
  }, [vides]);
  const specks = useMemo(() => {
    const r = rand(9);
    return Array.from({ length: 50 }, () => [(r() - 0.5) * 10, r() * 3.5, -r() * 10] as V3);
  }, []);
  return (
    <group>
      <color attach="background" args={['#2e4e44']} />
      <fog attach="fog" args={['#36564a', 1.5, 16]} />
      <hemisphereLight args={['#b8e0c8', '#2a2a18', 1.1]} />
      <directionalLight position={[2, 10, 3]} intensity={1.8} color="#e0f4d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0005} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.vase} receiveShadow><planeGeometry args={[60, 60]} /></mesh>
      {/* cailloux */}
      {[[-2.4, -3], [1.8, -5], [3.2, -2.2], [-3.6, -6], [0.6, -8]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.05, z]} scale={[0.35 + (i % 2) * 0.2, 0.2, 0.3]} castShadow><icosahedronGeometry args={[1, 0]} /><meshStandardMaterial color="#7a7468" roughness={0.9} flatShading /></mesh>
      ))}
      {/* surface vue de dessous */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, surface, -4]} onUpdate={noink}><planeGeometry args={[80, 80]} /><meshBasicMaterial color="#a8d0b8" transparent opacity={0.85} fog={false} /></mesh>
      {densite > 0 && <Lit n={1100} densite={densite} w={18} d={16} at={[0, 0, -5]} />}
      {debris.map((d, i) => <Valve key={i} at={d.at} rot={d.rot} s={d.s} trous={d.t} />)}
      <Rayons f={frame} y={surface} z={-6} spread={12} />
      {specks.map((p, i) => (
        <mesh key={i} position={[p[0] + Math.sin(frame / 40 + i) * 0.1, p[1] + ((frame / 90 + i * 0.37) % 1) * 0.3, p[2]]} onUpdate={noink}>
          <sphereGeometry args={[0.012, 5, 4]} /><meshBasicMaterial color="#d8e8c8" transparent opacity={0.5} />
        </mesh>
      ))}
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- l'atelier
export type AtelierKind = 'hambourg' | 'atelier' | 'usine' | 'station';
export const SCIE_Z = -1.55;
export const SCIE_AT: V3 = [0, 0, SCIE_Z];
export const PLATEAU = SCIE_TABLE;
const ROOM = { x: 3.4, zb: -2.6, h: 3.2 };
export const Atelier: React.FC<{ frame: number; kind?: AtelierKind; scie?: number; spin?: number; panneau?: boolean }> = ({ frame, kind = 'atelier', scie = 0, spin, panneau = true }) => {
  const mats = useMemo(() => {
    const base: [number, number, number] = kind === 'hambourg' ? [200, 190, 170] : kind === 'station' ? [190, 200, 190] : [150, 108, 70];
    return {
      mur: new THREE.MeshStandardMaterial({ map: plankTex('bouton-mur-' + kind, base, [3, 1], 14), roughness: 0.9 }),
      sol: new THREE.MeshStandardMaterial({ map: plankTex('bouton-sol', [120, 88, 58], [3, 3], 10), roughness: 0.9 }),
      poutre: new THREE.MeshStandardMaterial({ color: '#5a4028', roughness: 0.9 }),
      bois: new THREE.MeshStandardMaterial({ color: '#8a6038', roughness: 0.8 }),
      verre: new THREE.MeshStandardMaterial({ color: '#a8d8e8', transparent: true, opacity: 0.35, roughness: 0.1 }),
      eau: new THREE.MeshStandardMaterial({ color: '#4a7a6a', transparent: true, opacity: 0.6, roughness: 0.2 }),
      bocal: new THREE.MeshStandardMaterial({ color: '#d8e8f0', transparent: true, opacity: 0.45, roughness: 0.1 }),
      boutons: new THREE.MeshStandardMaterial({ color: '#f0eaf2', roughness: 0.3, emissive: '#302a34' }),
    };
  }, [kind]);
  const nom = kind === 'hambourg' ? 'KNÖPFE · BOEPPLE' : kind === 'station' ? 'STATION FÉDÉRALE DES MOULES' : kind === 'usine' ? 'PIONEER PEARL BUTTON CO.' : 'BOEPPLE BUTTON CO. — 1891';
  const ens = useMemo(() => new THREE.MeshStandardMaterial({ map: enseigneTex(nom), roughness: 0.8 }), [nom]);
  const sp = spin ?? frame * 0.5;
  return (
    <group>
      <color attach="background" args={['#2a2420']} />
      <hemisphereLight args={['#fff0dc', '#4a3a2a', 0.8]} />
      <directionalLight position={[2.5, 4, 4]} intensity={1.6} color="#fff0d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0005} />
      <pointLight position={[1.6, 2.2, ROOM.zb + 0.6]} intensity={4} distance={6} decay={2} color="#cfe0ff" />
      {/* sol, murs, poutres */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.sol} receiveShadow><planeGeometry args={[ROOM.x * 2, 9]} /></mesh>
      <mesh position={[0, ROOM.h / 2, ROOM.zb]} material={mats.mur} receiveShadow><planeGeometry args={[ROOM.x * 2, ROOM.h]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * ROOM.x, ROOM.h / 2, 1]} rotation={[0, -k * Math.PI / 2, 0]} material={mats.mur} receiveShadow><planeGeometry args={[7.2, ROOM.h]} /></mesh>)}
      {[-1.8, 0, 1.8].map((z) => <mesh key={z} position={[0, ROOM.h - 0.1, z]} material={mats.poutre}><boxGeometry args={[ROOM.x * 2, 0.16, 0.18]} /></mesh>)}
      {/* fenêtre du mur du fond (lumière du jour) */}
      <group position={[1.9, 1.75, ROOM.zb + 0.01]}>
        <mesh><planeGeometry args={[1.1, 1.0]} /><meshBasicMaterial color={kind === 'hambourg' ? '#b8d4ec' : '#d8ecf4'} toneMapped={false} /></mesh>
        <mesh position={[0, 0, 0.02]} material={mats.poutre}><boxGeometry args={[1.2, 0.06, 0.04]} /></mesh>
        <mesh position={[0, 0, 0.02]} material={mats.poutre}><boxGeometry args={[0.06, 1.1, 0.04]} /></mesh>
      </group>
      {panneau && <mesh position={[-1.3, 2.45, ROOM.zb + 0.02]} material={ens}><planeGeometry args={[2.3, 0.36]} /></mesh>}
      {/* établi du fond (étagère à bocaux de boutons) */}
      <mesh position={[-1.9, 1.5, ROOM.zb + 0.2]} material={mats.bois}><boxGeometry args={[1.8, 0.05, 0.3]} /></mesh>
      {[-2.5, -2.1, -1.7, -1.3].map((x, i) => (
        <group key={x} position={[x, 1.65, ROOM.zb + 0.2]}>
          <mesh material={mats.bocal}><cylinderGeometry args={[0.1, 0.1, 0.24, 14]} /></mesh>
          <mesh position={[0, -0.04 + i * 0.01, 0]} material={mats.boutons}><cylinderGeometry args={[0.085, 0.085, 0.12 + i * 0.03, 14]} /></mesh>
        </group>
      ))}
      {(kind === 'atelier' || kind === 'hambourg') && <Scie at={SCIE_AT} t={scie} spin={sp} />}
      {kind === 'usine' && [-2.2, 0, 2.2].map((x) => <Scie key={x} at={[x, 0, SCIE_Z]} t={(Math.sin(frame / 6 + x) + 1) / 2} spin={sp + x} />)}
      {kind === 'usine' && <mesh position={[0, ROOM.h - 0.45, SCIE_Z - 0.1]} rotation={[0, 0, Math.PI / 2]} material={mats.poutre}><cylinderGeometry args={[0.05, 0.05, ROOM.x * 2, 10]} /></mesh>}
      {kind === 'atelier' && <Tas at={[-2.4, 0, -1.4]} r={0.7} h={0.55} n={30} seed={5} />}
      {kind === 'usine' && <><Tas at={[-2.8, 0, 0.6]} r={0.6} h={0.5} n={24} seed={6} /><Tas at={[2.9, 0, 0.5]} r={0.6} h={0.5} n={24} seed={7} /></>}
      {kind === 'hambourg' && (
        <group>
          {/* coquillages de mer (nacre) sur une table */}
          <mesh position={[-2.0, 0.42, -1.3]} material={mats.bois} castShadow><boxGeometry args={[1.2, 0.84, 0.7]} /></mesh>
          {[[-2.3, -1.4], [-1.95, -1.15], [-1.65, -1.45]].map(([x, z], i) => <Valve key={i} at={[x, 0.86, z]} rot={[0, i * 1.3, 0]} s={0.55} />)}
        </group>
      )}
      {kind === 'station' && (
        <group>
          {[-2.1, 0, 2.1].map((x) => (
            <group key={x} position={[x, 0, SCIE_Z]}>
              <mesh position={[0, 0.4, 0]} material={mats.bois} castShadow><boxGeometry args={[1.6, 0.8, 0.8]} /></mesh>
              <mesh position={[0, 1.05, 0]} material={mats.verre}><boxGeometry args={[1.5, 0.5, 0.7]} /></mesh>
              <mesh position={[0, 1.0, 0]} material={mats.eau}><boxGeometry args={[1.46, 0.38, 0.66]} /></mesh>
              {[-0.5, -0.2, 0.15, 0.45].map((dx, i) => <Moule key={i} at={[dx, 0.86, (i % 2 ? 0.1 : -0.12)]} rot={[0, i, 1.2]} s={0.4} />)}
            </group>
          ))}
        </group>
      )}
    </group>
  );
};
