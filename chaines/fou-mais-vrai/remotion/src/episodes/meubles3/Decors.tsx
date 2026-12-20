import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';
import { dirtTex, grassTex, rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';
import { Ciel } from '../jarre3/Ville';
import { Biere, BoiteChaussures, BoitePizza, Canape, CanapeGonflable, Contravention, FauteuilAssorti, Inclinable, Lampadaire, MeubleTele, Papasan, PlancheRepasser, TableBasse } from './objets';

// Décors de l'épisode 14 (Lakewood, État de Washington, décembre 2014). Unités : mètres.
// - Immeuble : deux logements de plain-pied côte à côte, mur mitoyen en x = 0.
//   Appartement A (le voisin) : x ∈ [-5,5 ; 0] ; appartement B (le couple) : x ∈ [0 ; 5,5].
//   Façade en z = 3 (portes d'entrée côte à côte, fenêtres), mur du fond en z = -3,5, plafond à 2,6 m.
//   Plancher à y = 0 sur un vide sanitaire (sol de terre à y = -1,1, plots de béton, solives).
//   Une trappe dans le plancher de chaque logement, près du mur mitoyen (illustration).
//   Dehors : pelouse à y = -0,2, allée et perrons à y = 0, parking, voiture, sapins, mont Rainier au loin.
//   `coupe` : façade retirée et sol coupé devant l'immeuble, pour voir les deux salons et le vide sanitaire.
// - Alignement : le mur à toises d'une séance d'identification, pour les objets disparus.
// - Lac : le week-end du couple (ponton, deux chaises, sapins, montagne), au coucher du soleil.

export const H = 2.6;
export const ZF = 3;
export const ZB = -3.5;
export const XW = 5.5;
export const CRAWL = -1.1;
export const GRADE = -0.2;
export const DOOR_A = -1.0;
export const DOOR_B = 1.0;
const DOOR_W = 0.95;
const DOOR_H = 2.1;

// Salon du couple (B)
export const CANAPE_B: V3 = [2.9, 0, -2.85];
export const FAUTEUIL_B: V3 = [4.65, 0, -1.3];
export const TABLE_B: V3 = [2.9, 0, -1.55];
export const TELE_B: V3 = [0.4, 0, -1.6];
export const PAPASAN_B: V3 = [1.25, 0, -2.6];
export const PLANCHE_B: V3 = [5.0, 0, 0.9];
export const LAMPE_B: V3[] = [[1.95, 0, -3.1], [3.95, 0, -3.1]];
export const PIZZA_B: V3 = [2.3, 0.004, -0.55];
export const PV_B: V3 = [3.05, 0.452, -1.5]; // sur la table basse… quand elle est là ; sinon par terre
export const PV_SOL: V3 = [3.0, 0.006, -1.0];
// Salon du voisin (A)
export const INCLINABLE_A: V3 = [-2.9, 0, -2.7];
export const TELE_A: V3 = [-2.9, 0, -0.6];
export const HATCH_A: V3 = [-0.85, 0, 1.6];
export const HATCH_B: V3 = [0.85, 0, 1.6];
const HATCH = 0.7;

export const canvas = canvasTex;

type Hole = { x0: number; x1: number; y0: number; y1: number };
// Mur percé : plan (ShapeGeometry) dont les coordonnées de texture sont en mètres.
// `x0`/`x1` dans le repère du mur ; `flip` retourne le mur (face vers -z dans son repère).
const Mur: React.FC<{ x0: number; x1: number; h: number; holes?: Hole[]; mat: THREE.Material; pos: V3; ry?: number; y0?: number; shadow?: boolean }> = ({ x0, x1, h, holes = [], mat, pos, ry = 0, y0 = 0, shadow = true }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, h); s.lineTo(x0, h); s.lineTo(x0, y0);
    for (const o of holes) {
      const p = new THREE.Path();
      p.moveTo(o.x0, Math.max(o.y0, y0 + 0.001)); p.lineTo(o.x0, o.y1); p.lineTo(o.x1, o.y1); p.lineTo(o.x1, Math.max(o.y0, y0 + 0.001)); p.lineTo(o.x0, Math.max(o.y0, y0 + 0.001));
      s.holes.push(p);
    }
    return new THREE.ShapeGeometry(s);
  }, [x0, x1, h, y0, JSON.stringify(holes)]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh geometry={geo} material={mat} position={pos} rotation={[0, ry, 0]} castShadow={shadow} receiveShadow />;
};

const sidingTex = () => canvas('siding-lakewood', 256, 256, (g) => {
  g.fillStyle = '#9ab4c4'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, y, 256, 6);
    g.fillStyle = 'rgba(20,40,60,0.28)'; g.fillRect(0, y + 28, 256, 4);
  }
}, [1, 1]);
const carpetTex = (key: string, base: string, fleck: string) => canvas(key, 256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const r = rand(key.length * 13);
  for (let i = 0; i < 2600; i++) { g.fillStyle = fleck; g.globalAlpha = 0.08 + r() * 0.12; g.fillRect(r() * 256, r() * 256, 2, 2); }
  g.globalAlpha = 1;
}, [1, 1]);
const wallpaperTex = (key: string, base: string, stripe: string) => canvas(key, 256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.fillStyle = stripe; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 18, 256);
}, [1, 1]);
const perMeter = (t: THREE.Texture, mx: number, my = mx) => { const c = t.clone(); c.repeat.set(mx, my); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };

// Cadre (chambranle) d'une ouverture, côté +z du repère local
const Cadre: React.FC<{ o: Hole; z: number; mat: THREE.Material }> = ({ o, z, mat }) => (
  <group>
    <mesh material={mat} position={[o.x0 - 0.04, (o.y0 + o.y1) / 2, z]}><boxGeometry args={[0.08, o.y1 - o.y0 + 0.08, 0.05]} /></mesh>
    <mesh material={mat} position={[o.x1 + 0.04, (o.y0 + o.y1) / 2, z]}><boxGeometry args={[0.08, o.y1 - o.y0 + 0.08, 0.05]} /></mesh>
    <mesh material={mat} position={[(o.x0 + o.x1) / 2, o.y1 + 0.04, z]}><boxGeometry args={[o.x1 - o.x0 + 0.16, 0.08, 0.05]} /></mesh>
    {o.y0 > 0.1 && <mesh material={mat} position={[(o.x0 + o.x1) / 2, o.y0 - 0.03, z + 0.03]}><boxGeometry args={[o.x1 - o.x0 + 0.2, 0.06, 0.12]} /></mesh>}
  </group>
);

// Fenêtre vitrée (vitre légèrement bleutée, croisillon)
const Vitre: React.FC<{ o: Hole; z: number; frame: THREE.Material; nuit: boolean }> = ({ o, z, frame, nuit }) => (
  <group>
    <mesh position={[(o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2, z]}><planeGeometry args={[o.x1 - o.x0, o.y1 - o.y0]} /><meshPhysicalMaterial color={nuit ? '#ffd890' : '#cfe6f4'} transparent opacity={nuit ? 0.55 : 0.18} roughness={0.05} side={THREE.DoubleSide} emissive={nuit ? '#ffb860' : '#000'} emissiveIntensity={nuit ? 0.35 : 0} depthWrite={false} /></mesh>
    <mesh material={frame} position={[(o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2, z]}><boxGeometry args={[0.04, o.y1 - o.y0, 0.04]} /></mesh>
    <mesh material={frame} position={[(o.x0 + o.x1) / 2, (o.y0 + o.y1) / 2, z]}><boxGeometry args={[o.x1 - o.x0, 0.04, 0.04]} /></mesh>
  </group>
);

// Porte d'entrée pivotant vers l'intérieur (charnière côté mitoyen), plaque de lettre
const Porte: React.FC<{ x: number; open: number; lettre: string; color: string }> = ({ x, open, lettre, color }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.45 }), [color]);
  const plaque = useMemo(() => new THREE.MeshStandardMaterial({ map: textTex(`plaque-${lettre}`, 128, 128, '#C9A048', [{ text: lettre, size: 96, y: 70, color: '#1a1a1a' }]), metalness: 0.5, roughness: 0.35 }), [lettre]);
  const hinge = x < 0 ? x + DOOR_W / 2 : x - DOOR_W / 2; // charnière près du mur mitoyen
  const side = x < 0 ? -1 : 1;
  return (
    <group position={[hinge, 0, ZF - 0.02]} rotation={[0, side * open * 1.6, 0]}>
      <mesh material={m} position={[side * DOOR_W / 2, DOOR_H / 2, 0]} castShadow><boxGeometry args={[DOOR_W - 0.02, DOOR_H - 0.01, 0.05]} /></mesh>
      {[0.55, 1.45].map((y) => <mesh key={y} position={[side * DOOR_W / 2, y, 0.027]}><planeGeometry args={[DOOR_W - 0.3, 0.6]} /><meshStandardMaterial color={new THREE.Color(color).multiplyScalar(0.85)} roughness={0.5} /></mesh>)}
      <mesh material={plaque} position={[side * DOOR_W / 2, 1.78, 0.03]}><planeGeometry args={[0.2, 0.2]} /></mesh>
      <mesh position={[side * (DOOR_W - 0.1), 1.0, 0.05]}><sphereGeometry args={[0.035, 12, 8]} /><meshStandardMaterial color="#C9A048" metalness={0.8} roughness={0.25} /></mesh>
      <mesh position={[side * (DOOR_W - 0.1), 1.0, -0.05]}><sphereGeometry args={[0.035, 12, 8]} /><meshStandardMaterial color="#C9A048" metalness={0.8} roughness={0.25} /></mesh>
    </group>
  );
};

// Sapin de Douglas stylisé (trois cônes)
const Sapin: React.FC<{ at: V3; s?: number; mat: THREE.Material; trunk: THREE.Material }> = ({ at, s = 1, mat, trunk }) => (
  <group position={at} scale={s}>
    <mesh material={trunk} position={[0, 0.6, 0]}><cylinderGeometry args={[0.12, 0.16, 1.2, 8]} /></mesh>
    {[[1.6, 1.5, 2.2], [1.25, 2.6, 2.0], [0.85, 3.6, 1.8]].map(([r, y, h], i) => <mesh key={i} material={mat} position={[0, y, 0]} castShadow><coneGeometry args={[r, h, 9]} /></mesh>)}
  </group>
);

// Voiture compacte (berline)
const Voiture: React.FC<{ at: V3; ry?: number; color?: string }> = ({ at, ry = 0, color = '#B0322A' }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[1.75, 0.55, 4.2]} /><meshStandardMaterial color={color} metalness={0.4} roughness={0.3} /></mesh>
    <mesh position={[0, 0.95, -0.2]} castShadow><boxGeometry args={[1.55, 0.5, 2.1]} /><meshStandardMaterial color={color} metalness={0.4} roughness={0.3} /></mesh>
    <mesh position={[0, 0.95, -0.2]}><boxGeometry args={[1.57, 0.36, 1.9]} /><meshStandardMaterial color="#2a3a4a" metalness={0.6} roughness={0.1} /></mesh>
    {[[-0.85, 1.3], [0.85, 1.3], [-0.85, -1.3], [0.85, -1.3]].map(([x, z], i) => <mesh key={i} position={[x, 0.32, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.32, 0.32, 0.22, 16]} /><meshStandardMaterial color="#1a1a1a" roughness={0.8} /></mesh>)}
  </group>
);

// Mont Rainier : cône enneigé au loin
export const Montagne: React.FC<{ at: V3; s?: number; color?: string }> = ({ at, s = 1, color = '#7a8ab0' }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 45, 0]}><coneGeometry args={[150, 90, 24]} /><meshStandardMaterial color={color} roughness={1} fog={false} /></mesh>
    <mesh position={[0, 74, 0]}><coneGeometry args={[68, 34, 24]} /><meshStandardMaterial color="#f4f6fa" roughness={1} emissive="#ffffff" emissiveIntensity={0.15} fog={false} /></mesh>
    <mesh position={[-60, 22, 30]}><coneGeometry args={[90, 44, 18]} /><meshStandardMaterial color={new THREE.Color(color).multiplyScalar(0.85)} roughness={1} fog={false} /></mesh>
  </group>
);

export type Etat = 'avant' | 'apres';
export type ImmeubleProps = {
  frame: number;
  b?: Etat; // salon du couple
  a?: Etat; // salon du voisin
  nuit?: boolean;
  coupe?: boolean;
  porteA?: number;
  porteB?: number;
  plafond?: boolean;
  trappes?: number; // ouverture des trappes (0 → 1)
  traces?: boolean; // marques des meubles disparus sur la moquette du couple
  pv?: boolean; // la contravention par terre
  gyro?: boolean; // gyrophares de la police dehors
  ghosts?: number; // silhouettes du canapé et du fauteuil disparus
  sansCanape?: boolean; // le canapé du couple n'est pas dans le décor (il est porté)
  recline?: number; // repose-pieds du fauteuil inclinable (0 → 1)
  pizza?: { open: number; hl: number }; // la boîte du ticket de caisse
};

export const Immeuble: React.FC<ImmeubleProps> = ({ frame, b = 'avant', a = 'avant', nuit = false, coupe = false, porteA = 0, porteB = 0, plafond = true, trappes = 0, traces = true, pv = true, gyro = false, ghosts = 0, sansCanape = false, recline = 0, pizza = { open: 0, hl: 0 } }) => {
  const m = useMemo(() => {
    const siding = perMeter(sidingTex(), 1.2, 1.2);
    const wallB = perMeter(wallpaperTex('papier-b', '#a8c4a0', '#9ab894'), 1.6, 1);
    const wallA = perMeter(wallpaperTex('papier-a', '#e0cc96', '#d4bc84'), 1.6, 1);
    const carpetB = perMeter(carpetTex('moquette-b', '#c8b494', '#6a5a40'), 1, 1);
    const carpetA = perMeter(carpetTex('moquette-a', '#7a8494', '#2a3040'), 1, 1);
    const dirt = dirtTex().clone(); dirt.wrapS = dirt.wrapT = THREE.RepeatWrapping; dirt.repeat.set(6, 3); dirt.needsUpdate = true;
    const grass = grassTex().clone(); grass.wrapS = grass.wrapT = THREE.RepeatWrapping; grass.repeat.set(90, 90); grass.needsUpdate = true;
    return {
      siding: new THREE.MeshStandardMaterial({ map: siding, roughness: 0.8, side: THREE.DoubleSide }),
      wallB: new THREE.MeshStandardMaterial({ map: wallB, roughness: 0.9 }),
      wallA: new THREE.MeshStandardMaterial({ map: wallA, roughness: 0.9 }),
      carpetB: new THREE.MeshStandardMaterial({ map: carpetB, roughness: 1 }),
      carpetA: new THREE.MeshStandardMaterial({ map: carpetA, roughness: 1 }),
      ceil: new THREE.MeshStandardMaterial({ color: '#f2eee6', roughness: 0.95, side: THREE.DoubleSide }),
      trim: new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.5 }),
      beton: new THREE.MeshStandardMaterial({ color: '#a8a49a', roughness: 0.95 }),
      bois: new THREE.MeshStandardMaterial({ color: '#b8915a', roughness: 0.8 }),
      dirt: new THREE.MeshStandardMaterial({ map: dirt, color: '#9a7a5a', roughness: 1 }),
      grass: new THREE.MeshStandardMaterial({ map: grass, color: nuit ? '#5a7a6a' : '#ffffff', roughness: 1 }),
      asphalte: new THREE.MeshStandardMaterial({ color: '#4a4c52', roughness: 0.95 }),
      toit: new THREE.MeshStandardMaterial({ color: '#4a4e5a', roughness: 0.85, side: THREE.DoubleSide }),
      sapin: new THREE.MeshStandardMaterial({ color: nuit ? '#1e3a34' : '#2e5a3e', roughness: 0.9 }),
      tronc: new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.9 }),
      trappe: new THREE.MeshStandardMaterial({ color: '#8a6a44', roughness: 0.7 }),
      noir: new THREE.MeshBasicMaterial({ color: '#0a0806' }),
      trace: new THREE.MeshBasicMaterial({ color: '#e8dcc4', transparent: true, opacity: 0.55, depthWrite: false }),
    };
  }, [nuit]);

  const winY0 = 0.9, winY1 = 2.0;
  const frontHolesA: Hole[] = [{ x0: DOOR_A - DOOR_W / 2, x1: DOOR_A + DOOR_W / 2, y0: 0, y1: DOOR_H }, { x0: -4.4, x1: -3.2, y0: winY0, y1: winY1 }];
  const frontHolesB: Hole[] = [{ x0: DOOR_B - DOOR_W / 2, x1: DOOR_B + DOOR_W / 2, y0: 0, y1: DOOR_H }, { x0: 3.2, x1: 4.4, y0: winY0, y1: winY1 }];
  const backHolesA: Hole[] = [{ x0: -4.7, x1: -3.5, y0: winY0, y1: winY1 }];
  const backHolesB: Hole[] = [{ x0: 3.5, x1: 4.7, y0: winY0, y1: winY1 }];
  const mirror = (hs: Hole[]) => hs.map((o) => ({ ...o, x0: -o.x1, x1: -o.x0 }));
  const hatchHole = (c: V3): Hole => ({ x0: c[0] - HATCH / 2, x1: c[0] + HATCH / 2, y0: c[2] - HATCH / 2, y1: c[2] + HATCH / 2 });
  const sky = nuit ? { top: '#04081e', mid: '#0e1a44', horizon: '#2a3a6a' } : { top: '#3a7ad0', mid: '#7ab4e8', horizon: '#d8ecf8' };
  const blink = gyro ? (Math.floor(frame / 5) % 2 === 0 ? 1 : 0) : 0;
  const floorY = 0;

  const sapins = useMemo(() => {
    const r = rand(42);
    const out: { at: V3; s: number }[] = [];
    for (let i = 0; i < 26; i++) out.push({ at: [(r() - 0.5) * 60, GRADE, -7 - r() * 30], s: 1.6 + r() * 1.6 });
    for (let i = 0; i < 10; i++) { const side = i % 2 ? 1 : -1; out.push({ at: [side * (9 + r() * 10), GRADE, -2 + r() * 5], s: 1.4 + r() * 1.4 }); }
    return out;
  }, []);

  return (
    <group>
      <color attach="background" args={[sky.horizon]} />
      <Ciel {...sky} id={nuit ? 'lakewood-nuit' : 'lakewood-jour'} />
      <hemisphereLight args={[nuit ? '#5a6aa8' : '#e8f0ff', nuit ? '#1a1410' : '#4a3a2a', nuit ? 0.35 : 0.85]} />
      <directionalLight position={nuit ? [-8, 14, 12] : [-10, 16, 14]} intensity={nuit ? 0.45 : 2.0} color={nuit ? '#9ab0ff' : '#fff2dc'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.0005} />
      <Montagne at={[50, -10, -460]} s={1.3} color={nuit ? '#2a3458' : '#8494bc'} />

      {/* ---- dehors */}
      {!coupe && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GRADE, 0]} material={m.grass} receiveShadow><planeGeometry args={[160, 160]} /></mesh>
          {/* allées et perrons devant les deux portes */}
          {[DOOR_A, DOOR_B].map((x) => (
            <group key={x}>
              <mesh material={m.beton} position={[x, (GRADE + floorY) / 2, ZF + 0.5]} receiveShadow castShadow><boxGeometry args={[1.3, floorY - GRADE, 1.0]} /></mesh>
              <mesh material={m.beton} position={[x, GRADE + 0.01, ZF + 3.5]} receiveShadow><boxGeometry args={[1.0, 0.02, 5]} /></mesh>
            </group>
          ))}
          <mesh material={m.asphalte} position={[0, GRADE + 0.012, ZF + 10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 8]} /></mesh>
          {[-6, -3, 0, 3, 6].map((x) => <mesh key={x} position={[x + 1.5, GRADE + 0.02, ZF + 10]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.1, 5]} /><meshBasicMaterial color="#e8e4d8" /></mesh>)}
          <Voiture at={[2.6, GRADE, ZF + 10]} color="#2E6AA8" />
          <Voiture at={[-3.4, GRADE, ZF + 10]} color="#8a8a92" />
          {gyro && (
            <group>
              <Voiture at={[-0.2, GRADE, ZF + 10.5]} ry={0.2} color="#f4f4f4" />
              <mesh position={[-0.35, GRADE + 1.3, ZF + 10.3]}><boxGeometry args={[0.35, 0.12, 0.22]} /><meshStandardMaterial color="#ff2a2a" emissive="#ff2a2a" emissiveIntensity={blink * 4} /></mesh>
              <mesh position={[0.05, GRADE + 1.3, ZF + 10.4]}><boxGeometry args={[0.35, 0.12, 0.22]} /><meshStandardMaterial color="#2a5aff" emissive="#2a5aff" emissiveIntensity={(1 - blink) * 4} /></mesh>
              <pointLight position={[-0.2, GRADE + 1.6, ZF + 9.6]} intensity={14} distance={14} decay={2} color={blink ? '#ff3030' : '#3060ff'} />
            </group>
          )}
          {/* fondation devant le vide sanitaire, avec grille d'aération */}
          <mesh material={m.beton} position={[0, (GRADE - 0.05 + floorY) / 2 - 0.02, ZF + 0.02]}><boxGeometry args={[XW * 2 + 0.2, floorY - GRADE + 0.1, 0.18]} /></mesh>
          {[-3.2, 3.2].map((x) => <mesh key={x} position={[x, -0.1, ZF + 0.12]}><planeGeometry args={[0.4, 0.12]} /><meshStandardMaterial color="#2a2a2a" /></mesh>)}
          {/* boîtes aux lettres */}
          {[DOOR_A - 0.75, DOOR_B + 0.75].map((x, i) => <mesh key={x} position={[x, 1.25, ZF + 0.1]}><boxGeometry args={[0.28, 0.32, 0.12]} /><meshStandardMaterial color={['#3a3a42', '#3a3a42'][i]} metalness={0.4} roughness={0.4} /></mesh>)}
        </group>
      )}
      {sapins.filter((p) => !coupe || p.at[2] < ZB - 1).map((p, i) => <Sapin key={i} at={p.at} s={p.s} mat={m.sapin} trunk={m.tronc} />)}

      {/* ---- sol coupé (vue en coupe) */}
      {coupe && (
        <group>
          <mesh material={m.dirt} position={[0, CRAWL - 3, -20]}><boxGeometry args={[80, 6, 46.2]} /></mesh>
          {[-1, 1].map((k) => <mesh key={k} material={m.dirt} position={[k * (XW + 0.3 + 20), (GRADE + CRAWL - 0.1) / 2, -20]}><boxGeometry args={[40, GRADE - CRAWL + 0.1, 46.2]} /></mesh>)}
          <mesh material={m.dirt} position={[0, (GRADE + CRAWL) / 2, ZB - 0.3 - 20]}><boxGeometry args={[XW * 2 + 0.6, GRADE - CRAWL, 40]} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GRADE, -42]} material={m.grass}><planeGeometry args={[160, 76]} /></mesh>
          {[-1, 1].map((k) => <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[k * (XW + 0.3 + 40), GRADE + 0.001, -20]} material={m.grass}><planeGeometry args={[80, 46.2]} /></mesh>)}
          {/* herbe sur la tranche */}
          {[-1, 1].map((k) => <mesh key={k} position={[k * (XW + 20.3), GRADE + 0.02, ZF + 0.12]}><boxGeometry args={[40, 0.08, 0.06]} /><meshStandardMaterial color="#4a8a3a" /></mesh>)}
        </group>
      )}

      {/* ---- vide sanitaire : sol de terre, plots, solives, fondations latérales */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, CRAWL, (ZF + ZB) / 2]} material={m.dirt} receiveShadow><planeGeometry args={[XW * 2, ZF - ZB]} /></mesh>
      {[-XW - 0.1, XW + 0.1].map((x) => <mesh key={x} material={m.beton} position={[x, (CRAWL + floorY) / 2, (ZF + ZB) / 2]}><boxGeometry args={[0.2, -CRAWL, ZF - ZB + 0.2]} /></mesh>)}
      <mesh material={m.beton} position={[0, (CRAWL + floorY) / 2, ZB - 0.1]}><boxGeometry args={[XW * 2 + 0.4, -CRAWL, 0.2]} /></mesh>
      {[-3.8, -1.8, 1.8, 3.8].map((x) => [-2.2, 0.2].map((z) => <mesh key={`${x}${z}`} material={m.beton} position={[x, (CRAWL - 0.25) / 2, z]} castShadow><boxGeometry args={[0.3, -CRAWL - 0.25, 0.3]} /></mesh>))}
      {/* poutre maîtresse sous le mur mitoyen et solives */}
      <mesh material={m.bois} position={[0, -0.18, (ZF + ZB) / 2]}><boxGeometry args={[0.25, 0.26, ZF - ZB]} /></mesh>
      {Array.from({ length: 19 }, (_, i) => -XW + 0.3 + i * 0.6).filter((x) => Math.abs(x) > 0.25).map((x) => <mesh key={x} material={m.bois} position={[x, -0.15, (ZF + ZB) / 2]}><boxGeometry args={[0.06, 0.2, ZF - ZB]} /></mesh>)}
      <mesh position={[0, -0.42, -1.2]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, XW * 2, 10]} /><meshStandardMaterial color="#8a5a3a" metalness={0.6} roughness={0.4} /></mesh>
      {/* dessous du plancher (visible du vide sanitaire), percé des trappes */}
      <group position={[0, -0.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <Mur x0={-XW} x1={XW} y0={ZB} h={ZF} holes={[hatchHole(HATCH_A), hatchHole(HATCH_B)]} mat={m.bois} pos={[0, 0, 0]} shadow={false} />
      </group>

      {/* ---- plancher et moquettes (percés des trappes) */}
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <group scale={[1, -1, 1]}>
          <Mur x0={-XW} x1={0} y0={ZB} h={ZF} holes={[hatchHole(HATCH_A)]} mat={m.carpetA} pos={[0, 0, 0.001]} shadow={false} />
          <Mur x0={0} x1={XW} y0={ZB} h={ZF} holes={[hatchHole(HATCH_B)]} mat={m.carpetB} pos={[0, 0, 0.001]} shadow={false} />
        </group>
      </group>
      {/* bords des trappes et couvercles relevés */}
      {[HATCH_A, HATCH_B].map((c, i) => (
        <group key={i}>
          {[[0, HATCH / 2], [0, -HATCH / 2]].map(([dx, dz], k) => <mesh key={k} material={m.noir} position={[c[0] + dx, -0.13, c[2] + dz]}><boxGeometry args={[HATCH, 0.26, 0.02]} /></mesh>)}
          {[[HATCH / 2, 0], [-HATCH / 2, 0]].map(([dx, dz], k) => <mesh key={k} material={m.noir} position={[c[0] + dx, -0.13, c[2] + dz]}><boxGeometry args={[0.02, 0.26, HATCH]} /></mesh>)}
          <group position={[c[0], 0.01, c[2] - HATCH / 2]} rotation={[-trappes * 1.75, 0, 0]}>
            <mesh material={m.trappe} position={[0, 0.012, HATCH / 2]} castShadow><boxGeometry args={[HATCH - 0.02, 0.024, HATCH - 0.02]} /></mesh>
            <mesh position={[0, 0.03, HATCH * 0.8]}><torusGeometry args={[0.04, 0.008, 6, 16]} /><meshStandardMaterial color="#888" metalness={0.8} /></mesh>
          </group>
        </group>
      ))}

      {/* ---- murs */}
      {!coupe && (
        <group>
          <Mur x0={-XW} x1={0} h={H} holes={frontHolesA} mat={m.siding} pos={[0, 0, ZF + 0.075]} />
          <Mur x0={0} x1={XW} h={H} holes={frontHolesB} mat={m.siding} pos={[0, 0, ZF + 0.075]} />
          {/* faces intérieures de la façade (tournées vers -z) */}
          <Mur x0={0} x1={XW} h={H} holes={mirror(frontHolesA)} mat={m.wallA} pos={[0, 0, ZF - 0.075]} ry={Math.PI} />
          <Mur x0={-XW} x1={0} h={H} holes={mirror(frontHolesB)} mat={m.wallB} pos={[0, 0, ZF - 0.075]} ry={Math.PI} />
          {/* tranche de la façade autour des ouvertures */}
          {[...frontHolesA, ...frontHolesB].map((o, i) => <Cadre key={i} o={o} z={ZF + 0.09} mat={m.trim} />)}
          <mesh material={m.trim} position={[0, H + 0.05, ZF + 0.1]}><boxGeometry args={[XW * 2 + 0.3, 0.12, 0.06]} /></mesh>
        </group>
      )}
      {/* portes (dessinées même en coupe) */}
      {!coupe && <Porte x={DOOR_A} open={porteA} lettre="A" color="#5a7a5a" />}
      {!coupe && <Porte x={DOOR_B} open={porteB} lettre="B" color="#8a3a2e" />}
      {!coupe && [...frontHolesA, ...frontHolesB].filter((o) => o.y0 > 0).map((o, i) => <Vitre key={i} o={o} z={ZF} frame={m.trim} nuit={nuit} />)}
      {/* mur du fond, murs latéraux, mur mitoyen */}
      <Mur x0={-XW} x1={0} h={H} holes={backHolesA} mat={m.wallA} pos={[0, 0, ZB]} />
      <Mur x0={0} x1={XW} h={H} holes={backHolesB} mat={m.wallB} pos={[0, 0, ZB]} />
      {[...backHolesA, ...backHolesB].map((o, i) => <group key={i}><Vitre o={o} z={ZB} frame={m.trim} nuit={nuit} /><Cadre o={o} z={ZB + 0.03} mat={m.trim} /></group>)}
      <mesh material={m.siding} position={[0, H / 2, ZB - 0.1]}><boxGeometry args={[XW * 2 + 0.3, H, 0.06]} /></mesh>
      <mesh material={m.wallA} position={[-XW, H / 2, (ZF + ZB) / 2]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[ZF - ZB, H]} /></mesh>
      <mesh material={m.wallB} position={[XW, H / 2, (ZF + ZB) / 2]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[ZF - ZB, H]} /></mesh>
      <mesh material={m.siding} position={[-XW - 0.1, H / 2, (ZF + ZB) / 2]}><boxGeometry args={[0.06, H, ZF - ZB + 0.2]} /></mesh>
      <mesh material={m.siding} position={[XW + 0.1, H / 2, (ZF + ZB) / 2]}><boxGeometry args={[0.06, H, ZF - ZB + 0.2]} /></mesh>
      <mesh position={[0, H / 2, (ZF + ZB) / 2]} castShadow receiveShadow material={[m.wallB, m.wallA, m.trim, m.trim, m.trim, m.trim]}><boxGeometry args={[0.12, H, ZF - ZB]} /></mesh>
      {/* plinthes */}
      {[[-XW / 2, -1], [XW / 2, 1]].map(([x]) => <mesh key={x} material={m.trim} position={[x, 0.05, ZB + 0.01]}><boxGeometry args={[XW, 0.1, 0.02]} /></mesh>)}
      {plafond && (
        <group>
          <mesh material={m.ceil} position={[0, H, (ZF + ZB) / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[XW * 2, ZF - ZB]} /></mesh>
          {/* toit à deux pans */}
          {[-1, 1].map((k) => (
            <mesh key={k} material={m.toit} position={[0, H + 0.75, (ZF + ZB) / 2 + k * 1.75]} rotation={[k * 0.4, 0, 0]} castShadow><boxGeometry args={[XW * 2 + 0.8, 0.08, 3.85]} /></mesh>
          ))}
          {[-XW - 0.1, XW + 0.1].map((x) => (
            <mesh key={x} material={m.siding} position={[x, H, (ZF + ZB) / 2]} rotation={[0, Math.PI / 2, 0]}>
              <shapeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(-3.25, 0); s.lineTo(3.25, 0); s.lineTo(0, 1.4); s.lineTo(-3.25, 0); return s; })()]} />
            </mesh>
          ))}
          {/* plafonniers */}
          {[-2.75, 2.75].map((x) => <mesh key={x} position={[x, H - 0.04, -0.3]}><cylinderGeometry args={[0.22, 0.22, 0.06, 20]} /><meshStandardMaterial color="#fff" emissive="#fff4dc" emissiveIntensity={nuit ? 0.2 : 1.2} /></mesh>)}
        </group>
      )}
      {/* lumières intérieures */}
      <pointLight position={[2.75, 2.2, -0.5]} intensity={nuit ? 0.45 : 5} distance={9} decay={2} color="#fff0d8" />
      <pointLight position={[-2.75, 2.2, -0.5]} intensity={nuit ? 2.4 : 4} distance={9} decay={2} color={nuit ? '#ffb870' : '#fff0d8'} />
      {nuit && <pointLight position={[2.75, 2.0, 0.5]} intensity={1.2} distance={8} decay={2} color="#6a80d8" />}
      {/* vue en coupe : lumière d'appoint dans le vide sanitaire */}
      {coupe && <pointLight position={[0, -0.55, 3.2]} intensity={6} distance={9} decay={2} color="#ffd8a0" />}
      {coupe && <pointLight position={[-2.5, -0.6, 2.4]} intensity={3} distance={5} decay={2} color="#9ab0ff" />}
      {/* appliques de nuit près des portes */}
      {nuit && !coupe && [DOOR_A - 0.75, DOOR_B + 0.75].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.0, ZF + 0.12]}><boxGeometry args={[0.14, 0.2, 0.1]} /><meshStandardMaterial color="#ffe0a0" emissive="#ffc870" emissiveIntensity={2.5} /></mesh>
          <pointLight position={[x, 1.95, ZF + 0.5]} intensity={3} distance={6} decay={2} color="#ffc070" />
        </group>
      ))}

      {/* ---- salon du couple (B) */}
      {b === 'avant' ? (
        <group>
          {!sansCanape && <Canape at={CANAPE_B} />}
          <FauteuilAssorti at={FAUTEUIL_B} ry={-1.25} />
          <TableBasse at={TABLE_B} />
          <Papasan at={PAPASAN_B} ry={0.5} />
          <PlancheRepasser at={PLANCHE_B} ry={-1.3} />
          {LAMPE_B.map((p, i) => <Lampadaire key={i} at={p} on={nuit ? 0 : 0.6} light={false} />)}
          <TableBasse at={[4.9, 0, -2.9]} s={0.55} color="#6a4a2a" />
        </group>
      ) : (
        <group>
          <Inclinable at={[2.9, 0, -2.6]} pop={recline} />
          <MeubleTele at={TELE_B} ry={Math.PI / 2} />
          {traces && (
            <group>
              {/* moquette plus claire là où étaient les meubles */}
              <mesh material={m.trace} position={[CANAPE_B[0], 0.004, CANAPE_B[2]]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.5, 0.75]} /></mesh>
              <mesh material={m.trace} position={[FAUTEUIL_B[0], 0.004, FAUTEUIL_B[2]]} rotation={[-Math.PI / 2, 0, 1.25]}><planeGeometry args={[0.9, 0.85]} /></mesh>
              <mesh material={m.trace} position={[TABLE_B[0], 0.004, TABLE_B[2]]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.0, 0.55]} /></mesh>
            </group>
          )}
          {ghosts > 0 && <group><Canape at={CANAPE_B} ghost={ghosts} /><FauteuilAssorti at={FAUTEUIL_B} ry={-1.25} ghost={ghosts} /></group>}
          {/* bouteilles et boîtes de pizza par terre */}
          <BoitePizza at={PIZZA_B} ry={0.3} recu open={pizza.open} hl={pizza.hl} />
          <BoitePizza at={[1.75, 0.004, -0.15]} ry={-0.5} open={0.6} />
          <BoitePizza at={[1.75, 0.054, -0.15]} ry={-0.2} />
          {([[2.0, -0.95, 0], [2.7, -0.2, 0], [3.3, -0.75, Math.PI / 2], [1.4, -0.7, 0], [2.95, -0.45, 0], [3.6, -0.1, Math.PI / 2]] as [number, number, number][]).map(([x, z, lay], i) => (
            <Biere key={i} at={[x, lay ? 0.034 : 0.004, z]} rot={[0, i, lay ? Math.PI / 2 : 0]} />
          ))}
          {pv && <Contravention at={PV_SOL} rot={[-Math.PI / 2, 0, 0.4]} s={1.2} />}
        </group>
      )}

      {/* ---- salon du voisin (A) */}
      {a === 'avant' ? (
        <group>
          <Inclinable at={INCLINABLE_A} />
          <MeubleTele at={TELE_A} ry={Math.PI} tv />
          <BoitePizza at={[-2.2, 0.004, -1.6]} ry={0.4} open={0.8} />
          {[[-3.4, -1.8], [-3.6, -1.5], [-2.0, -2.2]].map(([x, z], i) => <Biere key={i} at={[x, 0.004, z]} />)}
          <Lampadaire at={[-4.6, 0, -3.1]} on={1} light={nuit} />
        </group>
      ) : (
        <group>
          <Canape at={[-1.75, 0, -2.85]} />
          <FauteuilAssorti at={[-4.65, 0, -1.4]} ry={1.25} />
          <TableBasse at={[-1.75, 0, -1.6]} />
          <Papasan at={[-3.6, 0, -2.6]} ry={0.4} />
          <PlancheRepasser at={[-4.9, 0, 0.9]} ry={1.3} />
          <CanapeGonflable at={[-2.6, 0, 0.3]} ry={Math.PI} />
          <BoiteChaussures at={[-1.0, 0, -0.6]} ry={0.4} open={0.4} />
          {[[-1.95, -3.1], [-3.95, -3.1], [-4.6, -2.6]].map(([x, z], i) => <Lampadaire key={i} at={[x, 0, z]} on={i === 2 ? 1 : 0.5} light={i === 2 && nuit} />)}
          <MeubleTele at={[-0.5, 0, -1.6]} ry={-Math.PI / 2} s={0.0001} />
        </group>
      )}
    </group>
  );
};

// ---- Alignement d'identification : mur à toises, objets disparus en rang
const toiseTex = () => canvas('toise-alignement', 512, 1024, (g) => {
  g.fillStyle = '#c8ccd2'; g.fillRect(0, 0, 512, 1024);
  g.textAlign = 'left'; g.textBaseline = 'middle';
  for (let i = 0; i <= 10; i++) {
    const y = 1024 - i * 100;
    g.fillStyle = '#1a1a1e'; g.fillRect(0, y - 3, 512, 6);
    if (i > 0 && i % 2 === 0) { g.font = '900 44px Nunito, sans-serif'; g.fillText(`${(i * 0.25).toFixed(1).replace('.', ',')} m`, 12, y + 26); }
  }
}, [1, 1]);
const Spot: React.FC<{ at: V3; target: V3; power: number; color: string }> = ({ at, target, power, color }) => {
  const l = useMemo(() => new THREE.SpotLight(color, power, 8, 0.42, 0.6, 2), [color, power]);
  return <group><primitive object={l} position={at} /><primitive object={l.target} position={target} /></group>;
};
export const ALIGN_X = [-3.0, -1.5, 0, 1.5, 3.0];
export const Alignement: React.FC<{ lit?: number; children?: React.ReactNode }> = ({ lit = -1, children }) => {
  const mats = useMemo(() => {
    const t = toiseTex().clone(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(12 / 2.5, 1); t.needsUpdate = true;
    return { mur: new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), sol: new THREE.MeshStandardMaterial({ color: '#3a3e48', roughness: 0.8 }) };
  }, []);
  return (
    <group>
      <color attach="background" args={['#0c0e14']} />
      <hemisphereLight args={['#c8d0ff', '#202020', 0.45]} />
      <directionalLight position={[2, 6, 6]} intensity={1.2} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <mesh material={mats.mur} position={[0, 1.25, -0.8]} receiveShadow><planeGeometry args={[12, 2.5]} /></mesh>
      <mesh position={[0, 3.75, -0.8]}><planeGeometry args={[12, 2.5]} /><meshStandardMaterial color="#9aa0aa" roughness={0.9} /></mesh>
      <mesh material={mats.sol} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow><planeGeometry args={[14, 6]} /></mesh>
      {ALIGN_X.map((x, i) => (
        <group key={i}>
          <Spot at={[x, 3.4, 1.6]} target={[x, 0, -0.2]} power={i === lit ? 30 : 6} color={i === lit ? '#fff4d0' : '#9aa8d8'} />
        </group>
      ))}
      {children}
    </group>
  );
};

// ---- Le week-end : lac au coucher du soleil, ponton, deux chaises
export const PONTON_Z = 0;
export const Lac: React.FC<{ frame: number }> = ({ frame }) => {
  const m = useMemo(() => ({
    eau: new THREE.MeshStandardMaterial({ color: '#3a5a9a', roughness: 0.12, metalness: 0.6 }),
    bois: new THREE.MeshStandardMaterial({ color: '#9a6a3a', roughness: 0.8 }),
    sapin: new THREE.MeshStandardMaterial({ color: '#2a4a3a', roughness: 0.9 }),
    tronc: new THREE.MeshStandardMaterial({ color: '#4a3020', roughness: 0.9 }),
    chaise: new THREE.MeshStandardMaterial({ color: '#E8B83A', roughness: 0.6 }),
    rive: new THREE.MeshStandardMaterial({ color: '#4a6a3a', roughness: 1 }),
  }), []);
  const rive = useMemo(() => {
    const r = rand(9);
    return Array.from({ length: 40 }, (_, i) => ({ at: [-60 + i * 3 + r() * 2, -0.3, -38 - r() * 8] as V3, s: 1.5 + r() * 1.5 }));
  }, []);
  return (
    <group>
      <color attach="background" args={['#f0a070']} />
      <Ciel top="#3a4a9a" mid="#d87a7a" horizon="#ffc070" id="lac-soir" />
      <hemisphereLight args={['#ffc8a0', '#2a2a4a', 0.7]} />
      <directionalLight position={[-6, 5, -20]} intensity={2.2} color="#ffb070" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
      <mesh position={[-30, 22, -300]}><circleGeometry args={[18, 32]} /><meshBasicMaterial color="#ffe8a0" fog={false} /></mesh>
      <Montagne at={[60, -8, -420]} color="#8a7aa8" />
      <mesh material={m.eau} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3 + Math.sin(frame / 20) * 0.005, -20]} receiveShadow><planeGeometry args={[300, 120]} /></mesh>
      <mesh material={m.rive} position={[0, -0.25, -44]}><boxGeometry args={[160, 0.3, 14]} /></mesh>
      {rive.map((p, i) => <Sapin key={i} at={p.at} s={p.s} mat={m.sapin} trunk={m.tronc} />)}
      {/* ponton */}
      <mesh material={m.bois} position={[0, -0.05, 1]} castShadow receiveShadow><boxGeometry args={[2.4, 0.1, 9]} /></mesh>
      {[-1.1, 1.1].map((x) => [-3, -0.5, 2, 4.5].map((z) => <mesh key={`${x}${z}`} material={m.bois} position={[x, -0.5, z]}><cylinderGeometry args={[0.08, 0.08, 1, 8]} /></mesh>))}
      {Array.from({ length: 18 }, (_, i) => <mesh key={i} position={[0, 0.001, -3.3 + i * 0.5]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.4, 0.02]} /><meshBasicMaterial color="#6a4a2a" /></mesh>)}
      {/* deux chaises Adirondack, dos à la caméra, face au lac */}
      {[-0.5, 0.5].map((x) => (
        <group key={x} position={[x, 0, -1.6]}>
          <mesh material={m.chaise} position={[0, 0.35, 0]} castShadow><boxGeometry args={[0.6, 0.05, 0.55]} /></mesh>
          <mesh material={m.chaise} position={[0, 0.65, -0.32]} rotation={[-0.35, 0, 0]} castShadow><boxGeometry args={[0.6, 0.7, 0.04]} /></mesh>
          {[-0.33, 0.33].map((ax) => <mesh key={ax} material={m.chaise} position={[ax, 0.55, 0]}><boxGeometry args={[0.1, 0.03, 0.6]} /></mesh>)}
          {[-0.25, 0.25].map((ax) => [-0.22, 0.22].map((az) => <mesh key={`${ax}${az}`} material={m.chaise} position={[ax, 0.17, az]}><boxGeometry args={[0.04, 0.34, 0.04]} /></mesh>))}
        </group>
      ))}
    </group>
  );
};
