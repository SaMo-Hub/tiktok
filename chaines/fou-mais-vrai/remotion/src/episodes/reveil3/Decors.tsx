import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';
import { floorTex, rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';
import { Ciel } from '../jarre3/Ville';
import { FumeeContinue, Horloge, Reveil } from './objets';

// Décors de l'épisode 16 (les knocker-ups, Grande-Bretagne industrielle). Unités : mètres.
// - Rue : rue ouvrière de maisons mitoyennes en briques, le long de l'axe x.
//   Rangée A (celle qu'on filme) : façade en z = 0 tournée vers +z, maisons de 4,6 m de large centrées en x = i × 4,6
//   (i de -5 à 5). Rez-de-chaussée 0-2,8 m (porte à gauche, fenêtre à droite), étage 2,8-5,6 m (deux fenêtres).
//   Les fenêtres de la rangée A sont de vrais trous, avec une petite pièce derrière : un personnage posé dans
//   la pièce (étage : y = 2,8) apparaît à la fenêtre. Trottoir z ∈ [0 ; 1,6], pavés jusqu'à z = 7,4, rangée B
//   (façades peintes) en z = 9 tournée vers -z. Réverbères à gaz en z = 1,3. Au bout de la rue (x ≈ 36) :
//   la filature, son horloge et sa haute cheminée, avec la grille d'entrée dans l'axe de la rue (z = 4,5).
//   `amb` : 'nuit' (lune, réverbères), 'aube' (ciel orangé), 'soir' (crépuscule rose).
//   `lit` : fenêtres allumées (clé `${maison}${'g'|'d'|'r'}` : étage gauche / droite, rez-de-chaussée).
// - Chambre : la chambre d'un ouvrier (lit contre le mur du fond, table de nuit, fenêtre à guillotine sur la rue).

export const W = 4.6; // largeur d'une maison
export const ETAGE = 2.8;
export const FEN_Y = [3.4, 4.75]; // fenêtres de l'étage (bas, haut)
export const FEN_W = 0.95;
export const FENG = (i: number) => i * W - 1.15; // centre x de la fenêtre gauche de l'étage de la maison i
export const FEND = (i: number) => i * W + 0.95; // centre x de la fenêtre droite de l'étage
export const FEN_C = (FEN_Y[0] + FEN_Y[1]) / 2;
export const PORTE = (i: number) => i * W - 1.15; // centre x de la porte
export const TROTTOIR = 0.12;
export const RUE_Z = 4.5; // axe de la chaussée
export const USINE_X = 36;
export const REVERBERES: V3[] = [-3, -1, 1, 3, 5].map((k) => [k * 4.6 + 2.3, 0, 1.3] as V3);
const MAISONS = Array.from({ length: 13 }, (_, i) => i - 5); // x de -25,3 à 34,5
const XA0 = -5 * 4.6 - 2.3, XA1 = 7 * 4.6 + 2.3;
type Mats = { brique: THREE.MeshStandardMaterial; brique2: THREE.MeshStandardMaterial; pave: THREE.MeshStandardMaterial; ardoise: THREE.Texture };
const ROOM_D = 1.1; // profondeur des pièces derrière les fenêtres

const briqueTex = (key: string, base: [number, number, number], seed: number) => canvasTex(key, 256, 256, (g) => {
  const r = rand(seed);
  g.fillStyle = '#5a4a40'; g.fillRect(0, 0, 256, 256);
  const rows = 12, cols = 4, bh = 256 / rows, bw = 256 / cols;
  for (let y = 0; y < rows; y++) for (let x = -1; x < cols; x++) {
    const ox = (y % 2) * bw / 2;
    const k = 0.82 + r() * 0.3;
    g.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`;
    g.fillRect(x * bw + ox + 2, y * bh + 2, bw - 4, bh - 4);
  }
}, [1, 1]);
const paveTex = () => canvasTex('paves-rue', 256, 256, (g) => {
  const r = rand(21);
  g.fillStyle = '#2a2a30'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) {
    const k = 0.7 + r() * 0.4;
    g.fillStyle = `rgb(${110 * k | 0},${104 * k | 0},${100 * k | 0})`;
    g.beginPath(); g.roundRect(x * 48 + (y % 2) * 24 + 3, y * 32 + 3, 42, 26, 7); g.fill();
  }
}, [1, 1]);
const ardoiseTex = () => canvasTex('ardoises', 128, 128, (g) => {
  g.fillStyle = '#3a3e4a'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) {
    g.fillStyle = (x + y) % 3 === 0 ? '#464a58' : '#40444f';
    g.fillRect(x * 26 + (y % 2) * 13, y * 16, 24, 14);
  }
}, [1, 1]);

// Plan percé (coordonnées de texture en mètres), comme `Mur` de meubles3
type Hole = { x0: number; x1: number; y0: number; y1: number };
export const Mur: React.FC<{ x0: number; x1: number; h: number; holes?: Hole[]; mat: THREE.Material; pos: V3; ry?: number; y0?: number }> = ({ x0, x1, h, holes = [], mat, pos, ry = 0, y0 = 0 }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, h); s.lineTo(x0, h); s.lineTo(x0, y0);
    for (const o of holes) {
      const p = new THREE.Path();
      p.moveTo(o.x0, o.y0); p.lineTo(o.x0, o.y1); p.lineTo(o.x1, o.y1); p.lineTo(o.x1, o.y0); p.lineTo(o.x0, o.y0);
      s.holes.push(p);
    }
    return new THREE.ShapeGeometry(s);
  }, [x0, x1, h, y0, JSON.stringify(holes)]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={geo} material={mat} position={pos} rotation={[0, ry, 0]} castShadow receiveShadow />;
};

// Fenêtre à guillotine : cadre blanc, croisillons, appui de pierre ; `on` : vitre éclairée de l'intérieur
const Guillotine: React.FC<{ x: number; y0: number; y1: number; w?: number; z?: number; on?: number; vitre?: number; nuit?: boolean }> = ({ x, y0, y1, w = FEN_W, z = 0, on = 0, vitre = 0.35, nuit = true }) => {
  const h = y1 - y0, yc = (y0 + y1) / 2;
  const frame = '#EDE6D6';
  return (
    <group position={[x, yc, z]}>
      {vitre > 0 && (
        <mesh position={[0, 0, -0.04]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial color={on > 0 ? '#ffd88a' : nuit ? '#1a2238' : '#8fa8c0'} emissive={on > 0 ? '#ffb85a' : '#000'} emissiveIntensity={on * 0.9} transparent opacity={on > 0 ? 0.35 + vitre * 0.4 : vitre} roughness={0.1} metalness={0.3} depthWrite={false} />
        </mesh>
      )}
      {[[0, h / 2, w + 0.08, 0.07], [0, -h / 2, w + 0.08, 0.07], [0, 0.02, w, 0.06]].map(([px, py, sw, sh], k) => (
        <mesh key={k} position={[px, py, -0.02]}><boxGeometry args={[sw, sh, 0.08]} /><meshStandardMaterial color={frame} roughness={0.6} /></mesh>
      ))}
      {[-w / 2, w / 2, 0].map((px, k) => (
        <mesh key={`v${k}`} position={[px, 0, -0.02]}><boxGeometry args={[k === 2 ? 0.035 : 0.07, h, 0.08]} /><meshStandardMaterial color={frame} roughness={0.6} /></mesh>
      ))}
      <mesh position={[0, -h / 2 - 0.07, 0.06]}><boxGeometry args={[w + 0.24, 0.08, 0.2]} /><meshStandardMaterial color="#b8b0a0" roughness={0.9} /></mesh>
      <mesh position={[0, h / 2 + 0.1, 0.02]}><boxGeometry args={[w + 0.2, 0.14, 0.1]} /><meshStandardMaterial color="#c8bca8" roughness={0.9} /></mesh>
    </group>
  );
};

// Petite pièce derrière une fenêtre (ouverte vers +z) : mur du fond papier peint, plancher, lueur si allumée
const Piece: React.FC<{ x: number; y: number; w: number; h: number; on: number; papier: string }> = ({ x, y, w, h, on, papier }) => (
  <group position={[x, y, 0]}>
    <mesh position={[0, h / 2, -ROOM_D]}><planeGeometry args={[w, h]} /><meshStandardMaterial color={papier} emissive={on > 0 ? '#ff9a4a' : '#000'} emissiveIntensity={on * 0.35} roughness={0.9} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[(s * w) / 2, h / 2, -ROOM_D / 2]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[ROOM_D, h]} /><meshStandardMaterial color={papier} roughness={0.9} /></mesh>)}
    <mesh position={[0, 0.001, -ROOM_D / 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, ROOM_D]} /><meshStandardMaterial color="#4a3020" roughness={0.9} /></mesh>
    <mesh position={[0, h, -ROOM_D / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[w, ROOM_D]} /><meshStandardMaterial color="#d8ccb8" roughness={0.9} /></mesh>
    {on > 0 && <pointLight position={[0, h * 0.7, -ROOM_D * 0.6]} intensity={1.6 * on} distance={3} decay={2} color="#ffb060" />}
  </group>
);

const PORTES = ['#2E4A6A', '#6A2A2A', '#2E5A3A', '#3A3A3E', '#7A5A2A'];
const PAPIERS = ['#8a6a5a', '#6a7a6a', '#7a6a8a', '#8a7a5a'];

// Rangée A, percée, avec pièces derrière les fenêtres
const RangeeA: React.FC<{ lit: Record<string, number>; nuit: boolean; mats: Mats }> = ({ lit, nuit, mats }) => {
  const holes: Hole[] = [];
  for (const i of MAISONS) {
    for (const x of [FENG(i), FEND(i)]) holes.push({ x0: x - FEN_W / 2, x1: x + FEN_W / 2, y0: FEN_Y[0], y1: FEN_Y[1] });
    holes.push({ x0: FEND(i) - 0.6, x1: FEND(i) + 0.6, y0: 0.9, y1: 2.2 });
  }
  const x0 = XA0, x1 = XA1;
  return (
    <group>
      <Mur x0={x0} x1={x1} h={5.6} holes={holes} mat={mats.brique} pos={[0, 0, 0]} />
      {/* bandeau de pierre entre les étages, corniche */}
      <mesh position={[(x0 + x1) / 2, ETAGE, 0.05]}><boxGeometry args={[x1 - x0, 0.14, 0.1]} /><meshStandardMaterial color="#c8bca8" roughness={0.9} /></mesh>
      <mesh position={[(x0 + x1) / 2, 5.62, 0.1]}><boxGeometry args={[x1 - x0, 0.16, 0.24]} /><meshStandardMaterial color="#2a2a30" roughness={0.6} /></mesh>
      {/* toit d'ardoises et souches de cheminée */}
      <mesh position={[(x0 + x1) / 2, 6.4, -1.5]} rotation={[0.5, 0, 0]}><planeGeometry args={[x1 - x0, 3.4]} /><meshStandardMaterial map={mats.ardoise} color="#ffffff" roughness={0.7} side={THREE.DoubleSide} /></mesh>
      {MAISONS.map((i) => (
        <group key={i} position={[i * W + W / 2, 0, 0]}>
          <mesh position={[0, 7.2, -1.6]} castShadow><boxGeometry args={[0.7, 1.6, 0.6]} /><meshStandardMaterial map={mats.brique.map} roughness={0.9} /></mesh>
          {[-0.18, 0.18].map((dx) => <mesh key={dx} position={[dx, 8.12, -1.6]}><cylinderGeometry args={[0.1, 0.12, 0.3, 8]} /><meshStandardMaterial color="#a8582e" roughness={0.8} /></mesh>)}
        </group>
      ))}
      {MAISONS.map((i) => {
        const k = ((i % 5) + 5) % 5;
        const on = (key: string) => lit[`${i}${key}`] ?? 0;
        return (
          <group key={i}>
            <Guillotine x={FENG(i)} y0={FEN_Y[0]} y1={FEN_Y[1]} on={on('g')} nuit={nuit} vitre={0.18} />
            <Guillotine x={FEND(i)} y0={FEN_Y[0]} y1={FEN_Y[1]} on={on('d')} nuit={nuit} vitre={0.18} />
            <Guillotine x={FEND(i)} y0={0.9} y1={2.2} w={1.2} on={on('r')} nuit={nuit} vitre={0.18} />
            <Piece x={FENG(i)} y={ETAGE} w={1.6} h={2.6} on={on('g')} papier={PAPIERS[k % 4]} />
            <Piece x={FEND(i)} y={ETAGE} w={1.6} h={2.6} on={on('d')} papier={PAPIERS[(k + 1) % 4]} />
            <Piece x={FEND(i)} y={0} w={1.8} h={2.7} on={on('r')} papier={PAPIERS[(k + 2) % 4]} />
            {/* porte, imposte, marche */}
            <mesh position={[PORTE(i), 1.05, 0.02]}><boxGeometry args={[0.95, 2.1, 0.06]} /><meshStandardMaterial color={PORTES[k]} roughness={0.5} /></mesh>
            {[0.6, 1.5].map((y) => <mesh key={y} position={[PORTE(i), y, 0.06]}><boxGeometry args={[0.7, 0.6, 0.02]} /><meshStandardMaterial color={PORTES[k]} roughness={0.4} /></mesh>)}
            <mesh position={[PORTE(i) + 0.3, 1.05, 0.08]}><sphereGeometry args={[0.04, 10, 8]} /><meshStandardMaterial color="#d8b860" metalness={0.8} roughness={0.3} /></mesh>
            <mesh position={[PORTE(i), 1.45, 0.07]}><boxGeometry args={[0.24, 0.1, 0.04]} /><meshStandardMaterial color="#c8a050" metalness={0.8} roughness={0.3} /></mesh>
            <mesh position={[PORTE(i), 2.32, 0.03]}><boxGeometry args={[0.95, 0.3, 0.04]} /><meshStandardMaterial color={nuit ? '#2a3048' : '#9ab0c8'} roughness={0.2} /></mesh>
            <mesh position={[PORTE(i), 0.06, 0.3]}><boxGeometry args={[1.2, 0.12, 0.6]} /><meshStandardMaterial color="#b8b0a0" roughness={0.9} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// Rangée B (en face) : façades peintes, sans trous
const RangeeB: React.FC<{ mats: Mats; nuit: boolean; litB: number }> = ({ mats, nuit, litB }) => (
  <group position={[0, 0, 9]} rotation={[0, Math.PI, 0]}>
    {/* repère tourné de 180° : x local = -x monde */}
    <mesh position={[-(XA0 + XA1) / 2, 2.8, -0.15]}><boxGeometry args={[XA1 - XA0, 5.6, 0.3]} /><meshStandardMaterial map={mats.brique2.map} roughness={0.9} /></mesh>
    {MAISONS.map((i) => -i).map((i) => (
      <group key={i}>
        {[FENG(i), FEND(i)].map((x, j) => <Guillotine key={j} x={x} y0={FEN_Y[0]} y1={FEN_Y[1]} z={0.06} nuit={nuit} on={(Math.abs(i) * 7 + j * 3 + 20) % 5 < litB ? 1 : 0} vitre={0.9} />)}
        <Guillotine x={FEND(i)} y0={0.9} y1={2.2} w={1.2} z={0.06} nuit={nuit} vitre={0.9} />
        <mesh position={[PORTE(i), 1.05, 0.04]}><boxGeometry args={[0.95, 2.1, 0.06]} /><meshStandardMaterial color={PORTES[(Math.abs(i) + 2) % 5]} roughness={0.5} /></mesh>
      </group>
    ))}
    <mesh position={[-(XA0 + XA1) / 2, 6.4, -1.6]} rotation={[0.5, 0, 0]}><planeGeometry args={[XA1 - XA0, 3.4]} /><meshStandardMaterial color="#3a3e4a" roughness={0.7} side={THREE.DoubleSide} /></mesh>
  </group>
);

// Réverbère à gaz (lanterne vitrée sur un fût de fonte) ; `on` : allumé
export const Reverbere: React.FC<{ at: V3; on?: number; light?: boolean }> = ({ at, on = 1, light = false }) => (
  <group position={at}>
    <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.14, 0.18, 0.3, 10]} /><meshStandardMaterial color="#1e2a26" roughness={0.5} metalness={0.4} /></mesh>
    <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.05, 0.08, 3, 8]} /><meshStandardMaterial color="#1e2a26" roughness={0.5} metalness={0.4} /></mesh>
    <mesh position={[0, 2.95, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 0.6, 6]} /><meshStandardMaterial color="#1e2a26" metalness={0.4} /></mesh>
    <mesh position={[0, 3.3, 0]}><cylinderGeometry args={[0.24, 0.14, 0.5, 4]} /><meshStandardMaterial color={on > 0 ? '#ffe2a0' : '#3a4048'} emissive={on > 0 ? '#ffb850' : '#000'} emissiveIntensity={on * 2.2} roughness={0.2} /></mesh>
    <mesh position={[0, 3.62, 0]}><coneGeometry args={[0.3, 0.2, 4]} /><meshStandardMaterial color="#1e2a26" metalness={0.4} roughness={0.5} /></mesh>
    {light && on > 0 && <pointLight position={[0, 3.2, 0.3]} intensity={5 * on} distance={9} decay={2} color="#ffb860" />}
  </group>
);

// Filature : grand bâtiment de briques au bout de la rue (façade tournée vers -x), horloge, grille, cheminée
const Filature: React.FC<{ nuit: boolean; heure: [number, number]; grille: number; f: number; fumee: boolean; mats: Mats }> = ({ nuit, heure, grille, f, fumee, mats }) => {
  const enseigne = textTex('filature-enseigne', 1024, 160, '#1e1a1e', [{ text: 'FILATURE', size: 110, y: 112, color: '#E8D8A8', weight: 900 }]);
  const fen = useMemo(() => canvasTex(`filature-fen-${nuit}`, 256, 256, (g) => {
    const r = rand(5);
    g.fillStyle = '#8a4a32'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      g.fillStyle = nuit ? (r() < 0.75 ? '#ffc870' : '#2a3048') : '#5a6a80';
      g.fillRect(x * 64 + 14, y * 64 + 10, 36, 46);
    }
  }, [6, 2]), [nuit]);
  return (
    <group position={[USINE_X, 0, RUE_Z]}>
      {/* corps : 4 étages, façade en x = 0 du groupe */}
      <mesh position={[4, 7, 0]}><boxGeometry args={[8, 14, 24]} /><meshStandardMaterial map={fen} emissiveMap={nuit ? fen : null} emissive={nuit ? '#ffffff' : '#000'} emissiveIntensity={nuit ? 0.55 : 0} roughness={0.9} /></mesh>
      {/* pignon central avec l'horloge */}
      <mesh position={[-0.2, 9, 0]}><boxGeometry args={[0.6, 18, 7]} /><meshStandardMaterial map={mats.brique.map} roughness={0.9} /></mesh>
      <Horloge at={[-0.55, 10.6, 0]} ry={-Math.PI / 2} r={1.5} h={heure[0]} m={heure[1]} on={nuit ? 1 : 0.3} />
      <mesh position={[-0.52, 8.3, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[5.5, 0.86]} /><meshStandardMaterial map={enseigne} roughness={0.7} /></mesh>
      {/* porche et grille */}
      <mesh position={[-0.55, 2, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[4, 4]} /><meshStandardMaterial color="#120e10" roughness={1} /></mesh>
      {[-2.4, 2.4].map((z) => <mesh key={z} position={[-1.2, 2.2, z]}><boxGeometry args={[0.8, 4.4, 0.8]} /><meshStandardMaterial map={mats.brique.map} roughness={0.9} /></mesh>)}
      {[-1, 1].map((s) => (
        <group key={s} position={[-1.2, 0, s * 2]} rotation={[0, s * grille * 1.3, 0]}>
          {Array.from({ length: 9 }, (_, k) => <mesh key={k} position={[0, 1.6, -s * (0.1 + k * 0.22)]}><boxGeometry args={[0.05, 3.2, 0.05]} /><meshStandardMaterial color="#1a1a1e" metalness={0.6} roughness={0.4} /></mesh>)}
          {[0.4, 2.9].map((y) => <mesh key={y} position={[0, y, -s * 1]}><boxGeometry args={[0.06, 0.08, 2]} /><meshStandardMaterial color="#1a1a1e" metalness={0.6} /></mesh>)}
        </group>
      ))}
      {/* cheminée */}
      <mesh position={[9, 17, -8]}><cylinderGeometry args={[1.1, 1.9, 34, 12]} /><meshStandardMaterial map={mats.brique.map} roughness={0.9} /></mesh>
      <mesh position={[9, 34.3, -8]}><cylinderGeometry args={[1.4, 1.2, 0.8, 12]} /><meshStandardMaterial color="#2a2226" roughness={0.8} /></mesh>
      {fumee && <FumeeContinue at={[9, 35.5, -8]} t={f / 30} s={3} n={10} color={nuit ? '#5a5a6a' : '#b8a8a8'} />}
    </group>
  );
};

export type Amb = 'nuit' | 'aube' | 'soir';
export type RueProps = { frame: number; amb?: Amb; lit?: Record<string, number>; gaz?: number[]; lumGaz?: number[]; heure?: [number, number]; grille?: number; litB?: number; children?: React.ReactNode };

export const Rue: React.FC<RueProps> = ({ frame, amb = 'nuit', lit = {}, gaz = [1, 1, 1, 1, 1], lumGaz = [1, 2], heure = [5, 40], grille = 0, litB = 1, children }) => {
  const mats = useMemo((): Mats => {
    const b1 = briqueTex('brique-rouge', [150, 70, 50], 3);
    const b2 = briqueTex('brique-brune', [120, 72, 56], 7);
    const pv = paveTex(); pv.repeat.set(0.5, 0.5);
    return {
      brique: new THREE.MeshStandardMaterial({ map: b1, roughness: 0.9 }),
      brique2: new THREE.MeshStandardMaterial({ map: b2, roughness: 0.9 }),
      pave: new THREE.MeshStandardMaterial({ map: pv, roughness: 0.85 }),
      ardoise: ardoiseTex(),
    };
  }, []);
  const nuit = amb === 'nuit';
  const sky = amb === 'nuit' ? ['#05081e', '#121a44', '#2a2a5a'] : amb === 'aube' ? ['#1a2050', '#6a5a8a', '#f0a070'] : ['#2a2a6a', '#b06a8a', '#ffb07a'];
  return (
    <group>
      <Ciel top={sky[0]} mid={sky[1]} horizon={sky[2]} id={`rue-${amb}`} />
      <fog attach="fog" args={[sky[2], 30, 160]} />
      {nuit && <mesh position={[-60, 70, -150]}><circleGeometry args={[7, 32]} /><meshBasicMaterial color="#f4f0d8" fog={false} /></mesh>}
      <hemisphereLight args={[nuit ? '#5a6ab8' : amb === 'aube' ? '#c8a8c8' : '#ffb8a8', '#1a1426', nuit ? 0.45 : 0.7]} />
      <directionalLight position={nuit ? [-12, 18, 14] : [30, 6, 10]} intensity={nuit ? 0.9 : 1.6} color={nuit ? '#8a9ae8' : amb === 'aube' ? '#ffb87a' : '#ff9a6a'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-bias={-0.0005} />
      {/* sol : trottoirs et pavés */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4.5]} receiveShadow material={mats.pave}><planeGeometry args={[120, 60]} /></mesh>
      <mesh position={[5, TROTTOIR / 2, 0.8]} receiveShadow><boxGeometry args={[62, TROTTOIR, 1.6]} /><meshStandardMaterial color="#8a8680" roughness={0.9} /></mesh>
      <mesh position={[5, TROTTOIR / 2, 8.2]} receiveShadow><boxGeometry args={[62, TROTTOIR, 1.6]} /><meshStandardMaterial color="#8a8680" roughness={0.9} /></mesh>
      <RangeeA lit={lit} nuit={nuit} mats={mats} />
      <RangeeB mats={mats} nuit={nuit} litB={litB} />
      {REVERBERES.map((p, k) => <Reverbere key={k} at={[p[0], TROTTOIR, p[2]]} on={gaz[k] ?? 1} light={lumGaz.includes(k)} />)}
      <Filature nuit={amb !== 'soir' ? nuit : false} heure={heure} grille={grille} f={frame} fumee mats={mats} />
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- chambre
// Pièce x ∈ [-2,2], z ∈ [-1,8 ; 2,5], plafond à 2,6 m. Fenêtre à guillotine dans le mur du fond (x = FEN_CH),
// lit le long du mur du fond (tête vers +x, LIT_TETE), table de nuit sous la fenêtre (TABLE_NUIT).
export const FEN_CH = 1.15;
export const LIT_Y = 0.56; // dessus du matelas
export const LIT_Z = -1.15;
export const COUCHE: V3 = [-1.45, LIT_Y + 0.26, LIT_Z - 0.08]; // pieds d'un personnage couché (lean 90 : tête vers +x)
export const TABLE_NUIT: V3 = [0.95, 0.62, -1.45]; // dessus de la table de nuit

export const Lit: React.FC<{ at?: V3; drap?: string }> = ({ at = [0, 0, 0], drap = '#C8D8EE' }) => (
  <group position={at}>
    <mesh position={[-0.6, 0.38, LIT_Z]} castShadow receiveShadow><boxGeometry args={[2.0, 0.36, 0.95]} /><meshStandardMaterial color="#F4F1EA" roughness={0.9} /></mesh>
    <mesh position={[-0.6, 0.18, LIT_Z]}><boxGeometry args={[2.04, 0.08, 0.98]} /><meshStandardMaterial color="#5a3a22" roughness={0.7} /></mesh>
    {[-1.62, 0.42].map((x, k) => (
      <group key={x} position={[x, 0, LIT_Z]}>
        <mesh position={[0, k ? 0.6 : 0.42, 0]}><boxGeometry args={[0.06, k ? 1.2 : 0.84, 1.0]} /><meshStandardMaterial color="#3a3a42" metalness={0.6} roughness={0.4} /></mesh>
        {[-0.48, 0.48].map((z) => <mesh key={z} position={[0, k ? 0.62 : 0.44, z]}><cylinderGeometry args={[0.035, 0.035, k ? 1.24 : 0.88, 8]} /><meshStandardMaterial color="#c8a050" metalness={0.8} roughness={0.3} /></mesh>)}
        {[-0.48, 0.48].map((z) => <mesh key={`b${z}`} position={[0, k ? 1.26 : 0.9, z]}><sphereGeometry args={[0.06, 10, 8]} /><meshStandardMaterial color="#d8b060" metalness={0.8} roughness={0.3} /></mesh>)}
      </group>
    ))}
    {/* oreiller (côté tête, +x) */}
    <mesh position={[0.1, LIT_Y + 0.08, LIT_Z - 0.2]} scale={[0.5, 0.2, 0.5]}><sphereGeometry args={[0.5, 16, 10]} /><meshStandardMaterial color="#FBF8F0" roughness={0.9} /></mesh>
    {/* édredon : couvre le corps jusqu'aux épaules, devant le panneau */}
    <mesh position={[-0.98, LIT_Y + 0.2, LIT_Z + 0.2]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1.25]} castShadow><capsuleGeometry args={[0.24, 1.0, 6, 16]} /><meshStandardMaterial color={drap} roughness={0.9} /></mesh>
    <mesh position={[-0.98, LIT_Y + 0.05, LIT_Z + 0.1]} castShadow><boxGeometry args={[1.3, 0.12, 0.98]} /><meshStandardMaterial color={drap} roughness={0.9} /></mesh>
    <mesh position={[-0.36, LIT_Y + 0.22, LIT_Z + 0.2]}><boxGeometry args={[0.1, 0.36, 0.7]} /><meshStandardMaterial color="#F4F1EA" roughness={0.9} /></mesh>
  </group>
);

export type ChambreProps = { frame: number; jour?: boolean; bougie?: number; reveil?: { ring: number; h?: number; m?: number; s?: number } | null; lune?: boolean; children?: React.ReactNode };
export const Chambre: React.FC<ChambreProps> = ({ frame, jour = false, bougie = 0, reveil = null, lune = true, children }) => {
  const mats = useMemo(() => {
    const papier = canvasTex('papier-peint-chambre', 128, 128, (g) => {
      g.fillStyle = '#7a8a6a'; g.fillRect(0, 0, 128, 128);
      g.fillStyle = 'rgba(240,230,190,0.35)';
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16 + 8, y * 32 + 16, 6, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = 'rgba(60,70,50,0.4)'; for (let x = 0; x < 128; x += 32) g.fillRect(x, 0, 3, 128);
    }, [1, 1]);
    const plancher = floorTex().clone(); plancher.needsUpdate = true; plancher.repeat.set(2, 2);
    return { mur: new THREE.MeshStandardMaterial({ map: papier, roughness: 0.9 }), plancher };
  }, []);
  const holes: Hole[] = [{ x0: FEN_CH - 0.5, x1: FEN_CH + 0.5, y0: 1.0, y1: 2.25 }];
  return (
    <group>
      {/* dehors : ciel et façades d'en face vus par la fenêtre */}
      <mesh position={[FEN_CH, 1.6, -4]}><planeGeometry args={[6, 4]} /><meshBasicMaterial color={jour ? '#f0c890' : '#141a3a'} /></mesh>
      {!jour && lune && <mesh position={[FEN_CH + 0.3, 2.1, -3.9]}><circleGeometry args={[0.16, 24]} /><meshBasicMaterial color="#f4f0d8" /></mesh>}
      <mesh position={[FEN_CH - 0.4, 0.8, -3.5]}><boxGeometry args={[3, 2, 0.2]} /><meshStandardMaterial color={jour ? '#a86a4a' : '#2a1e2a'} roughness={0.9} /></mesh>
      {jour ? (
        <>
          <hemisphereLight args={['#ffe0c0', '#5a4a4a', 0.9]} />
          <directionalLight position={[FEN_CH + 1.5, 3.2, -5]} intensity={2.4} color="#ffd8a0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0005} />
        </>
      ) : (
        <>
          <hemisphereLight args={['#5a6ab8', '#1a1426', 0.5]} />
          <directionalLight position={[FEN_CH + 1, 3, -5]} intensity={0.9} color="#8a9ae8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0005} />
          <pointLight position={[0, 2.2, 1.5]} intensity={0.8} distance={6} decay={2} color="#6a7ad8" />
        </>
      )}
      {bougie > 0 && <pointLight position={[TABLE_NUIT[0] - 0.15, TABLE_NUIT[1] + 0.4, TABLE_NUIT[2] + 0.3]} intensity={2.2 * bougie} distance={4} decay={2} color="#ffa850" />}
      {/* sol, plafond, murs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.35]} receiveShadow><planeGeometry args={[4, 4.3]} /><meshStandardMaterial map={mats.plancher} color="#b88a5a" roughness={0.8} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.6, 0.35]}><planeGeometry args={[4, 4.3]} /><meshStandardMaterial color="#d8ccb8" roughness={0.9} /></mesh>
      <Mur x0={-2} x1={2} h={2.6} holes={holes} mat={mats.mur} pos={[0, 0, -1.8]} />
      {[-2, 2].map((x) => <mesh key={x} position={[x, 1.3, 0.35]} rotation={[0, -Math.sign(x) * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[4.3, 2.6]} /><meshStandardMaterial map={(mats.mur as THREE.MeshStandardMaterial).map} roughness={0.9} /></mesh>)}
      <mesh position={[0, 0.06, -1.78]}><boxGeometry args={[4, 0.12, 0.03]} /><meshStandardMaterial color="#4a3020" roughness={0.8} /></mesh>
      <Guillotine x={FEN_CH} y0={1.0} y1={2.25} w={1.0} z={-1.78} nuit={!jour} vitre={0.12} />
      {/* rideaux */}
      {[-1, 1].map((s) => <mesh key={s} position={[FEN_CH + s * 0.68, 1.55, -1.72]}><boxGeometry args={[0.32, 1.6, 0.05]} /><meshStandardMaterial color="#8a3a3a" roughness={0.9} /></mesh>)}
      <Lit />
      {/* table de nuit, bougeoir */}
      <group position={[TABLE_NUIT[0], 0, TABLE_NUIT[2]]}>
        <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.46, 0.6, 0.4]} /><meshStandardMaterial color="#6a4228" roughness={0.7} /></mesh>
        <mesh position={[0, 0.61, 0]}><boxGeometry args={[0.5, 0.03, 0.44]} /><meshStandardMaterial color="#7a5232" roughness={0.6} /></mesh>
        <group position={[-0.14, 0.63, 0.06]}>
          <mesh position={[0, 0.01, 0]}><cylinderGeometry args={[0.07, 0.08, 0.02, 14]} /><meshStandardMaterial color="#c8a050" metalness={0.8} roughness={0.3} /></mesh>
          <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.02, 0.02, 0.14, 10]} /><meshStandardMaterial color="#F4EEDC" roughness={0.8} /></mesh>
          {bougie > 0 && <mesh position={[0, 0.19, 0]} scale={[1, 1.8 + Math.sin(frame * 0.7) * 0.2, 1]}><sphereGeometry args={[0.018, 10, 8]} /><meshStandardMaterial color="#ffe0a0" emissive="#ffb040" emissiveIntensity={3 * bougie} /></mesh>}
        </group>
      </group>
      {reveil && <Reveil at={[TABLE_NUIT[0] + 0.08, TABLE_NUIT[1], TABLE_NUIT[2] + 0.06]} s={reveil.s ?? 1} ry={-0.25} ring={reveil.ring} f={frame} h={reveil.h ?? 3} m={reveil.m ?? 45} />}
      {/* chaise et vêtements */}
      <group position={[-1.5, 0, 0.6]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0.45, 0]}><boxGeometry args={[0.42, 0.04, 0.42]} /><meshStandardMaterial color="#6a4228" roughness={0.7} /></mesh>
        {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([x, z], k) => <mesh key={k} position={[x, 0.22, z]}><boxGeometry args={[0.04, 0.45, 0.04]} /><meshStandardMaterial color="#5a3820" /></mesh>)}
        <mesh position={[0, 0.72, -0.19]}><boxGeometry args={[0.42, 0.5, 0.04]} /><meshStandardMaterial color="#6a4228" roughness={0.7} /></mesh>
        <mesh position={[0, 0.62, -0.15]}><boxGeometry args={[0.46, 0.5, 0.06]} /><meshStandardMaterial color="#4a4a5a" roughness={0.9} /></mesh>
      </group>
      {children}
    </group>
  );
};
