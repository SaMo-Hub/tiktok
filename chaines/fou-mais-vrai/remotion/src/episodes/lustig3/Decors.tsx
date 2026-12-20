import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, place, textTex } from '../../three/Instanced';
import { floorTex, grassTex, rand, skyTex, stoneTex } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Chaise } from '../sieste3/objets';
import { Journal } from '../cloche3/objets';
import { Billets } from '../pachinko3/objets';
import { LivreCouv, Lustre, Siege, TourEiffel, Valise } from './objets';

// Décors de l'épisode 9 (Victor Lustig vend la tour Eiffel, 1925). Unités : mètres.
// - Piece : une pièce, en quatre versions (`kind`) :
//     crillon : le salon de l'hôtel de Crillon (boiseries crème et or, rideaux rouges, lustre, grande
//               table de réunion, la tour Eiffel au loin par les fenêtres) ;
//     poisson : l'appartement des Poisson (papier peint à fleurs, petite table, lampe) ;
//     vienne  : la chambre d'hôtel à Vienne, la nuit (papier vert, fauteuil, piles de journaux) ;
//     bureau  : un bureau (commissariat à Paris, ou bureau de l'agent américain via `enseigne`).
//   Pièce x ∈ [-4 ; 4], z ∈ [-4 ; 4], plafond à 3,6 m. Fenêtres dans le mur du fond (z = -4).
//   Table de réunion (crillon) : centrée en (0 ; 0 ; -1), le long de z, de z = -2,4 à 0,4, plateau à 0,76 m.
//   Victor se tient en bout de table (TETE) ; les ferrailleurs sont assis sur les côtés (PLACES).
// - Paris : le Champ-de-Mars de jour (ou au crépuscule), la tour à l'échelle réelle en TOUR_AT, immeubles.
// - Train : un train de nuit dans la campagne, wagon éclairé avec Victor à la fenêtre.
// - Mer : l'océan la nuit, un paquebot (`navire`) ou l'île d'Alcatraz (`ile`).

export const TABLE_Z = -1;
export const TOP = 0.76;
export const TETE: V3 = [0, 0, -2.85];
export const SEAT_Y = 0.02;
export const PLACES: V3[] = [[-0.85, SEAT_Y, -1.9], [0.85, SEAT_Y, -1.9], [-0.85, SEAT_Y, -0.9], [0.85, SEAT_Y, -0.9], [-0.85, SEAT_Y, 0.1]];

const papier = (key: string, base: string, motif: string, kind: 'fleur' | 'ovale' | 'boiserie' | 'uni') => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  if (kind === 'boiserie') {
    g.strokeStyle = motif; g.lineWidth = 6; g.strokeRect(28, 30, 200, 196);
    g.lineWidth = 2; g.strokeRect(40, 42, 176, 172);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(44, 46, 168, 164);
  } else if (kind === 'fleur') {
    g.fillStyle = motif;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const cx = x * 64 + (y % 2) * 32 + 16, cy = y * 64 + 32;
      for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(cx + Math.cos(p * 1.256) * 7, cy + Math.sin(p * 1.256) * 7, 5, 0, Math.PI * 2); g.fill(); }
    }
  } else if (kind === 'ovale') {
    g.fillStyle = motif;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const cx = x * 64 + (y % 2) * 32 + 16, cy = y * 64 + 32;
      g.beginPath(); g.ellipse(cx, cy, 8, 16, 0, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = 'rgba(0,0,0,0.08)';
    for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 3, 256);
  } else {
    g.fillStyle = motif; g.fillRect(0, 150, 256, 106);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 146, 256, 6);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export type PieceKind = 'crillon' | 'poisson' | 'vienne' | 'bureau';
export type PieceProps = { frame: number; kind?: PieceKind; enseigne?: string; tour?: boolean; table?: boolean; nuit?: boolean; journaux?: number; billets?: boolean; lustre?: number };

const KIND = {
  crillon: { wall: ['papier-crillon', '#efe3c8', '#c9a048', 'boiserie'], rep: [8, 3], tapis: '#7a1e26', rideau: '#8a1e26', sky: '#9ec8ea' },
  poisson: { wall: ['papier-poisson', '#e8d8b8', '#b8584a', 'fleur'], rep: [14, 6], tapis: '#3a4a6a', rideau: '#4a6a4a', sky: '#bcd4e8' },
  vienne: { wall: ['papier-vienne', '#3e5a4a', '#5a7a5a', 'ovale'], rep: [12, 5], tapis: '#5a2a22', rideau: '#5a1e2a', sky: '#1a2a5a' },
  bureau: { wall: ['papier-bureau', '#c8ccb4', '#6a7a6a', 'uni'], rep: [6, 1], tapis: '#4a4a44', rideau: '#3a4a3a', sky: '#bcd4e8' },
} as const;

export const Piece: React.FC<PieceProps> = ({ frame, kind = 'crillon', enseigne = 'COMMISSARIAT DE POLICE', tour = true, table = true, nuit = false, journaux = 0, billets = false, lustre = 1 }) => {
  const k = KIND[kind];
  const dark = nuit || kind === 'vienne';
  const mats = useMemo(() => {
    const w = papier(k.wall[0], k.wall[1], k.wall[2], k.wall[3] as 'fleur');
    w.repeat.set(k.rep[0], k.rep[1]);
    const f = floorTex().clone(); f.needsUpdate = true; f.repeat.set(8, 8);
    return {
      wall: new THREE.MeshStandardMaterial({ map: w, roughness: 0.85, side: THREE.DoubleSide }),
      floor: new THREE.MeshStandardMaterial({ map: f, roughness: 0.5 }),
      ceil: new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.9, side: THREE.DoubleSide }),
      gold: new THREE.MeshStandardMaterial({ color: '#c9a048', metalness: 0.7, roughness: 0.3 }),
      frame: new THREE.MeshStandardMaterial({ color: kind === 'crillon' ? '#f4ecd8' : '#4a3020', roughness: 0.6 }),
      rideau: new THREE.MeshStandardMaterial({ color: k.rideau, roughness: 0.95 }),
      tapis: new THREE.MeshStandardMaterial({ color: k.tapis, roughness: 1 }),
      wood: new THREE.MeshStandardMaterial({ color: '#4a2a18', roughness: 0.45 }),
      nappe: new THREE.MeshStandardMaterial({ color: kind === 'crillon' ? '#2e5a3e' : '#f0ead8', roughness: 0.9 }),
      glass: new THREE.MeshStandardMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1 }),
      enseigne: new THREE.MeshStandardMaterial({ map: textTex(`enseigne-${enseigne}`, 1024, 200, '#1e2e5a', [{ text: enseigne, size: 62, y: 104, color: '#f4eedc', weight: 900 }], '#c9a048'), roughness: 0.6 }),
      affiche: new THREE.MeshStandardMaterial({ map: textTex('affiche-recherche', 400, 560, '#efe2c4', [
        { text: 'AVIS DE', size: 60, y: 70, color: '#7a1a1a', weight: 900, font: 'Georgia, serif' },
        { text: 'RECHERCHE', size: 60, y: 140, color: '#7a1a1a', weight: 900, font: 'Georgia, serif' },
        { text: '?', size: 220, y: 330, color: '#3a3a3a', weight: 900 },
        { text: '~~~~~~~~~~~~', size: 30, y: 490, color: '#5a5048', weight: 400 },
      ], '#7a1a1a'), roughness: 0.8 }),
      lamp: new THREE.MeshStandardMaterial({ color: '#ffe8b0', emissive: '#ffb050', emissiveIntensity: 2.2, roughness: 0.6 }),
    };
  }, [kind, enseigne]);
  const W = 8, H = 3.6;
  const winX = kind === 'crillon' ? [-2, 2] : [-1.6];
  return (
    <group>
      <color attach="background" args={[dark ? '#0e1630' : k.sky]} />
      <hemisphereLight args={[dark ? '#6a70a0' : '#fff0d8', '#2a1a10', dark ? 0.35 : 0.75]} />
      <directionalLight position={[-3, 6, -14]} intensity={dark ? 0.5 : 2.2} color={dark ? '#8aa0ff' : '#ffe6c0'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0005} />
      {/* sol, tapis, plafond */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.floor} receiveShadow><planeGeometry args={[W, W]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -1]} material={mats.tapis} receiveShadow><planeGeometry args={[3.4, 4.4]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -1]}><ringGeometry args={[1.5, 1.6, 4, 1, Math.PI / 4]} /><meshStandardMaterial color="#d9a24a" /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0]} material={mats.ceil}><planeGeometry args={[W, W]} /></mesh>
      {/* mur du fond percé de fenêtres (1,3 m de large, de 0,7 à 3 m) */}
      {(() => {
        const segs: React.ReactNode[] = [];
        const xs = [-4, ...winX.flatMap((x) => [x - 0.65, x + 0.65]), 4];
        for (let i = 0; i < xs.length; i += 2) {
          const w = xs[i + 1] - xs[i];
          segs.push(<mesh key={`m${i}`} position={[(xs[i] + xs[i + 1]) / 2, H / 2, -4]} material={mats.wall}><planeGeometry args={[w, H]} /></mesh>);
        }
        for (const x of winX) {
          segs.push(<mesh key={`b${x}`} position={[x, 0.35, -4]} material={mats.wall}><planeGeometry args={[1.3, 0.7]} /></mesh>);
          segs.push(<mesh key={`h${x}`} position={[x, 3.3, -4]} material={mats.wall}><planeGeometry args={[1.3, 0.6]} /></mesh>);
          segs.push(<mesh key={`v${x}`} position={[x, 1.85, -4]} material={mats.glass}><planeGeometry args={[1.3, 2.3]} /></mesh>);
          for (const dx of [-0.65, 0, 0.65]) segs.push(<mesh key={`c${x}${dx}`} position={[x + dx, 1.85, -3.98]} material={mats.frame}><boxGeometry args={[0.06, 2.3, 0.08]} /></mesh>);
          for (const y of [0.7, 1.5, 2.3, 3.0]) segs.push(<mesh key={`t${x}${y}`} position={[x, y, -3.98]} material={mats.frame}><boxGeometry args={[1.36, 0.06, 0.08]} /></mesh>);
          for (const s of [-1, 1]) segs.push(<mesh key={`r${x}${s}`} position={[x + s * 0.85, 1.75, -3.9]} material={mats.rideau} castShadow><boxGeometry args={[0.4, 3.4, 0.12]} /></mesh>);
          segs.push(<mesh key={`p${x}`} position={[x, 3.45, -3.88]} material={kind === 'crillon' ? mats.gold : mats.rideau}><boxGeometry args={[2.1, 0.14, 0.14]} /></mesh>);
        }
        return segs;
      })()}
      {/* murs latéraux et de devant */}
      <mesh position={[-4, H / 2, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[W, H]} /></mesh>
      <mesh position={[4, H / 2, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[W, H]} /></mesh>
      <mesh position={[0, H / 2, 4]} rotation={[0, Math.PI, 0]} material={mats.wall}><planeGeometry args={[W, H]} /></mesh>
      {/* corniche et plinthes */}
      {kind === 'crillon' && <mesh position={[0, H - 0.1, -3.95]} material={mats.gold}><boxGeometry args={[W, 0.12, 0.1]} /></mesh>}
      <mesh position={[0, 0.08, -3.97]} material={mats.wood}><boxGeometry args={[W, 0.16, 0.04]} /></mesh>
      {/* vue par les fenêtres : la tour au loin, des toits */}
      {tour && !dark && <TourEiffel at={[-120, -20, -620]} ry={0.5} shadow={false} />}
      {!dark && <Toits z={-60} />}
      {dark && <mesh position={[1.5, 6, -40]}><circleGeometry args={[1.6, 32]} /><meshBasicMaterial color="#fff6d8" toneMapped={false} /></mesh>}
      {/* tableaux aux murs latéraux */}
      {[[-3.97, 1.9, -1.4], [3.97, 1.9, -0.6], [-3.97, 1.9, 1.4]].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh material={kind === 'crillon' ? mats.gold : mats.wood}><boxGeometry args={[1.0, 0.8, 0.05]} /></mesh>
          <mesh position={[0, 0, 0.03]}><planeGeometry args={[0.84, 0.64]} /><meshStandardMaterial color={['#5a6a4a', '#7a5a3a', '#4a5a7a'][i]} roughness={0.9} /></mesh>
        </group>
      ))}
      {kind === 'crillon' && lustre > 0 && <Lustre at={[0, 2.85, -1]} power={lustre} />}
      {kind === 'crillon' && table && <TableReunion />}
      {kind === 'poisson' && (
        <group>
          <mesh position={[0, TOP - 0.03, -1.6]} material={mats.nappe} castShadow receiveShadow><boxGeometry args={[1.4, 0.06, 0.9]} /></mesh>
          <mesh position={[0, 0.37, -1.6]} material={mats.wood}><cylinderGeometry args={[0.08, 0.2, 0.72, 12]} /></mesh>
          {/* buffet et lampe */}
          <mesh position={[2.4, 0.5, -3.7]} material={mats.wood} castShadow><boxGeometry args={[1.6, 1.0, 0.5]} /></mesh>
          <mesh position={[2.4, 1.25, -3.7]} material={mats.lamp}><cylinderGeometry args={[0.12, 0.22, 0.25, 16]} /></mesh>
          <pointLight position={[2.4, 1.2, -3.4]} intensity={2} distance={5} decay={2} color="#ffc070" />
          <pointLight position={[0, 2.6, -1]} intensity={5} distance={7} decay={2} color="#ffe0b0" />
          <mesh position={[0, 3.2, -1.5]} material={mats.lamp}><sphereGeometry args={[0.18, 16, 12]} /></mesh>
        </group>
      )}
      {kind === 'vienne' && (
        <group>
          <Siege at={[0.2, 0, -1.6]} velours="#4a5a3a" />
          <mesh position={[-0.75, 0.33, -1.4]} material={mats.wood} castShadow><cylinderGeometry args={[0.3, 0.3, 0.66, 16]} /></mesh>
          <mesh position={[-0.75, 0.9, -1.4]} material={mats.lamp}><cylinderGeometry args={[0.1, 0.18, 0.2, 16]} /></mesh>
          <pointLight position={[-0.6, 1.2, -1.1]} intensity={4} distance={5} decay={2} color="#ffb060" />
          <Piles n={journaux} />
          {billets && <Billets at={[-0.75, 0.67, -1.4]} rot={[-Math.PI / 2, 0, 0.3]} s={1.4} n={6} />}
          <Valise at={[1.3, 0, -2.6]} ry={-0.4} />
        </group>
      )}
      {kind === 'bureau' && (
        <group>
          <mesh position={[0, TOP - 0.03, -1.8]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[1.8, 0.06, 0.8]} /></mesh>
          <mesh position={[0, 0.37, -1.8]} material={mats.wood}><boxGeometry args={[1.7, 0.72, 0.7]} /></mesh>
          <mesh position={[0, 2.75, -3.96]} material={mats.enseigne}><planeGeometry args={[1.25, 0.25]} /></mesh>
          <mesh position={[2.2, 1.7, -3.96]} material={mats.affiche}><planeGeometry args={[0.7, 0.98]} /></mesh>
          {enseigne.startsWith('U.S.') && <LivreCouv at={[0.55, TOP + 0.016, -1.7]} rot={[-Math.PI / 2, 0, -0.3]} />}
          <pointLight position={[0, 2.4, -1]} intensity={4} distance={7} decay={2} color="#fff0d0" />
        </group>
      )}
      {journaux > 0 && kind !== 'vienne' && <Journal at={[0.35, TOP + 0.01, -0.2]} rot={[-Math.PI / 2, 0, 0.2]} name="LE MATIN" titre={'LA TOUR\nEIFFEL'} sous="coûte une fortune" />}
      {/* lumière d'ambiance chaude de la pièce */}
      {kind === 'crillon' && <pointLight position={[0, 2.2, 1.5]} intensity={3} distance={8} decay={2} color="#ffe0b0" />}
      {frame < -1 && null}
    </group>
  );
};

// Toits de Paris vus par les fenêtres (immeubles crème, toits de zinc)
const Toits: React.FC<{ z: number }> = ({ z }) => {
  const { body, roof } = useMemo(() => {
    const r = rand(5);
    const body: THREE.Matrix4[] = [], roof: THREE.Matrix4[] = [];
    for (let i = 0; i < 26; i++) {
      const x = -60 + i * 4.8 + r() * 1.5, h = 12 + r() * 6, d = z - r() * 30;
      body.push(place(x, h / 2 - 8, d, 0, 4.5, h, 10));
      roof.push(place(x, h - 8 + 1.2, d, 0, 4.6, 2.4, 10.2));
    }
    return { body, roof };
  }, [z]);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const m1 = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e8dcc0', roughness: 0.9 }), []);
  const m2 = useMemo(() => new THREE.MeshStandardMaterial({ color: '#6a7480', roughness: 0.6, metalness: 0.2 }), []);
  return <><Instanced geo={geo} mat={m1} mats={body} /><Instanced geo={geo} mat={m2} mats={roof} /></>;
};

// Piles de journaux (Vienne) qui montent avec les semaines
const Piles: React.FC<{ n: number }> = ({ n }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: '#e8e0cc', roughness: 0.95 }), []);
  const piles: [number, number][] = [[0.9, -1.2], [1.25, -1.5], [-1.1, -0.8], [0.95, -1.9]];
  return (
    <>
      {piles.map(([x, z], i) => {
        const h = Math.max(0, Math.min(1, n * 4 - i)) * (0.25 + i * 0.08);
        return h > 0.01 ? <mesh key={i} position={[x, h / 2, z]} rotation={[0, i * 0.4, 0]} material={m} castShadow><boxGeometry args={[0.36, h, 0.5]} /></mesh> : null;
      })}
    </>
  );
};

// La grande table de réunion du salon (tapis vert), chaises et dossiers
export const TableReunion: React.FC = () => {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5a2e18', roughness: 0.35, metalness: 0.05 }), []);
  const feutre = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2e5a3e', roughness: 0.95 }), []);
  const verre = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f0f8ff', transparent: true, opacity: 0.4, roughness: 0.05 }), []);
  return (
    <group>
      <mesh position={[0, TOP - 0.035, TABLE_Z]} material={wood} castShadow receiveShadow><boxGeometry args={[1.2, 0.07, 2.9]} /></mesh>
      <mesh position={[0, TOP + 0.002, TABLE_Z]} material={feutre} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1.0, 2.7]} /></mesh>
      {[[-0.5, -2.3], [0.5, -2.3], [-0.5, 0.3], [0.5, 0.3]].map(([x, z], i) => (
        <mesh key={i} position={[x, (TOP - 0.07) / 2, z]} material={wood} castShadow><cylinderGeometry args={[0.04, 0.03, TOP - 0.07, 10]} /></mesh>
      ))}
      {PLACES.map(([x, , z], i) => <Chaise key={i} at={[x + (x < 0 ? -0.05 : 0.05), 0, z - 0.05]} ry={x < 0 ? Math.PI / 2 : -Math.PI / 2} />)}
      {/* verres et sous-mains devant chaque place */}
      {PLACES.map(([x, , z], i) => (
        <group key={i}>
          <mesh position={[x * 0.45, TOP + 0.05, z + 0.25]} material={verre}><cylinderGeometry args={[0.03, 0.025, 0.1, 12]} /></mesh>
          <mesh position={[x * 0.55, TOP + 0.004, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.24, 0.32]} /><meshStandardMaterial color="#f4eedc" roughness={0.9} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---------- Paris : le Champ-de-Mars, la tour à l'échelle réelle
export const TOUR_AT: V3 = [0, 0, -260];
export type ParisProps = { frame: number; soir?: boolean };
export const Paris: React.FC<ParisProps> = ({ soir = false }) => {
  const sky = useMemo(() => {
    const t = soir ? skyTex('ciel-paris-soir', '#3a4a8a', '#e88a6a', '#ffd0a0') : skyTex('ciel-paris', '#4a8ad8', '#9cc8ee', '#e8f2fa');
    return new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false });
  }, [soir]);
  const mats = useMemo(() => {
    const g = grassTex().clone(); g.needsUpdate = true; g.wrapS = g.wrapT = THREE.RepeatWrapping; g.repeat.set(60, 60);
    const s = stoneTex('gravier-paris', [214, 196, 160]).clone(); s.needsUpdate = true; s.wrapS = s.wrapT = THREE.RepeatWrapping; s.repeat.set(30, 60);
    return {
      grass: new THREE.MeshStandardMaterial({ map: g, color: '#a8c878', roughness: 1 }),
      gravel: new THREE.MeshStandardMaterial({ map: s, roughness: 1 }),
      leaf: new THREE.MeshStandardMaterial({ color: soir ? '#4a6a3a' : '#5a8a3a', roughness: 0.9 }),
      trunk: new THREE.MeshStandardMaterial({ color: '#4a3424', roughness: 0.9 }),
      body: new THREE.MeshStandardMaterial({ color: '#eadcc0', roughness: 0.9 }),
      roof: new THREE.MeshStandardMaterial({ color: '#6a7480', roughness: 0.6, metalness: 0.2 }),
      lamp: new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.5 }),
      glow: new THREE.MeshStandardMaterial({ color: '#ffe8b0', emissive: '#ffc060', emissiveIntensity: soir ? 3 : 0.3 }),
    };
  }, [soir]);
  const { trees, trunks, lamps, bodies, roofs } = useMemo(() => {
    const r = rand(11);
    const trees: THREE.Matrix4[] = [], trunks: THREE.Matrix4[] = [], lamps: THREE.Matrix4[] = [], bodies: THREE.Matrix4[] = [], roofs: THREE.Matrix4[] = [];
    for (let z = 40; z > -200; z -= 9) for (const x of [-34, -26, 26, 34]) {
      const s = 4 + r() * 1.5;
      trees.push(place(x + r(), 5 + s * 0.6, z + r() * 2, 0, s, s * 1.1, s));
      trunks.push(place(x, 2.5, z, 0, 0.35, 5, 0.35));
    }
    for (let z = 30; z > -200; z -= 18) for (const x of [-12, 12]) lamps.push(place(x, 0, z));
    for (let i = 0; i < 70; i++) {
      const side = i % 2 ? 1 : -1;
      const x = side * (55 + r() * 120), z = 60 - r() * 420;
      const h = 16 + r() * 8, w = 14 + r() * 16;
      bodies.push(place(x, h / 2, z, 0, w, h, 12 + r() * 10));
      roofs.push(place(x, h + 2, z, 0, w + 0.4, 4, 12 + r() * 10));
    }
    return { trees, trunks, lamps, bodies, roofs };
  }, []);
  const sph = useMemo(() => new THREE.SphereGeometry(1, 16, 12), []);
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const cyl = useMemo(() => new THREE.CylinderGeometry(0.06, 0.08, 3.6, 8).translate(0, 1.8, 0), []);
  const glo = useMemo(() => new THREE.SphereGeometry(0.22, 12, 10).translate(0, 3.75, 0), []);
  return (
    <group>
      <mesh material={sky} scale={1200}><sphereGeometry args={[1, 32, 16]} /></mesh>
      <fog attach="fog" args={[soir ? '#d8a890' : '#cfe0ee', 120, 1100]} />
      <hemisphereLight args={[soir ? '#ffc8a0' : '#dcecff', '#4a5a3a', soir ? 0.6 : 0.9]} />
      <directionalLight position={soir ? [-80, 40, -60] : [60, 120, 80]} intensity={soir ? 1.8 : 2.8} color={soir ? '#ffb070' : '#fff4e0'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-far={400} shadow-bias={-0.0005} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -200]} material={mats.grass} receiveShadow><planeGeometry args={[1400, 1400]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -120]} material={mats.gravel} receiveShadow><planeGeometry args={[20, 400]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, TOUR_AT[2]]} material={mats.gravel} receiveShadow><planeGeometry args={[150, 150]} /></mesh>
      <Instanced geo={sph} mat={mats.leaf} mats={trees} shadow />
      <Instanced geo={box} mat={mats.trunk} mats={trunks} />
      <Instanced geo={cyl} mat={mats.lamp} mats={lamps} />
      <Instanced geo={glo} mat={mats.glow} mats={lamps} />
      <Instanced geo={box} mat={mats.body} mats={bodies} />
      <Instanced geo={box} mat={mats.roof} mats={roofs} />
      <TourEiffel at={TOUR_AT} lights={soir ? 0.15 : 0} />
    </group>
  );
};

// ---------- le train de nuit Paris – Vienne
// Wagon le long de x, fenêtre éclairée centrée en (0 ; 1,6 ; 0), plaque au-dessus, Victor derrière en VIC_TRAIN.
export const VIC_TRAIN: V3 = [0.1, 0.55, -0.6];
export const Train: React.FC<{ frame: number }> = ({ frame }) => {
  const mats = useMemo(() => ({
    wagon: new THREE.MeshStandardMaterial({ color: '#2a4a3a', roughness: 0.5, metalness: 0.2 }),
    trim: new THREE.MeshStandardMaterial({ color: '#c9a048', metalness: 0.7, roughness: 0.3 }),
    dark: new THREE.MeshStandardMaterial({ color: '#141418', roughness: 0.6 }),
    inner: new THREE.MeshStandardMaterial({ color: '#7a3a2a', roughness: 0.9, side: THREE.BackSide }),
    win: new THREE.MeshStandardMaterial({ color: '#ffd890', emissive: '#ffb050', emissiveIntensity: 1.6 }),
    plaque: new THREE.MeshStandardMaterial({ map: textTex('plaque-vienne', 1024, 160, '#f4eedc', [{ text: 'PARIS — VIENNE', size: 96, y: 84, color: '#1a2a5a', weight: 900, font: 'Georgia, serif' }], '#c9a048'), roughness: 0.5 }),
    ground: new THREE.MeshStandardMaterial({ color: '#1a2a3a', roughness: 1 }),
    hill: new THREE.MeshStandardMaterial({ color: '#16243a', roughness: 1 }),
    tree: new THREE.MeshStandardMaterial({ color: '#0e1a24', roughness: 1 }),
    smoke: new THREE.MeshStandardMaterial({ color: '#c8ccd8', roughness: 1, transparent: true, opacity: 0.8 }),
  }), []);
  // arbres et poteaux qui défilent (le train roule vers -x)
  const scroll = (frame * 0.9) % 60;
  const { trees, poles } = useMemo(() => {
    const r = rand(3);
    const trees: [number, number, number][] = [], poles: number[] = [];
    for (let i = 0; i < 40; i++) trees.push([-60 + i * 3 + r() * 2, 5 + r() * 14, 0.8 + r() * 1.5]);
    for (let i = 0; i < 6; i++) poles.push(-60 + i * 20);
    return { trees, poles };
  }, []);
  const wrap = (x: number) => ((((x + scroll + 60) % 120) + 120) % 120) - 60;
  return (
    <group>
      <color attach="background" args={['#0c1630']} />
      <fog attach="fog" args={['#0c1630', 15, 70]} />
      <hemisphereLight args={['#5a6aa0', '#0a0e16', 0.4]} />
      <directionalLight position={[-10, 14, 8]} intensity={0.7} color="#9ab0ff" />
      <mesh position={[-8, 18, -60]}><circleGeometry args={[2.2, 32]} /><meshBasicMaterial color="#fff6d8" toneMapped={false} fog={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]} material={mats.ground}><planeGeometry args={[300, 300]} /></mesh>
      {[[-30, -40, 14], [10, -50, 18], [45, -45, 12]].map(([x, z, s], i) => <mesh key={i} position={[x, -2, z]} scale={[s * 2, s * 0.6, s]} material={mats.hill}><sphereGeometry args={[1, 24, 12]} /></mesh>)}
      {trees.map(([x, z, s], i) => (
        <mesh key={i} position={[wrap(x), -1.2 + s, -z]} material={mats.tree}><coneGeometry args={[s * 0.5, s * 2.2, 7]} /></mesh>
      ))}
      {poles.map((x, i) => <mesh key={i} position={[wrap(x), 1.5, -3.5]} material={mats.dark}><boxGeometry args={[0.15, 5.4, 0.15]} /></mesh>)}
      {/* le wagon : paroi percée d'une fenêtre (x ∈ [-0,6 ; 0,6], y ∈ [1,1 ; 2,1]) */}
      <group>
        <mesh position={[-3.3, 1.5, 0]} material={mats.wagon}><boxGeometry args={[5.4, 3, 0.1]} /></mesh>
        <mesh position={[3.3, 1.5, 0]} material={mats.wagon}><boxGeometry args={[5.4, 3, 0.1]} /></mesh>
        <mesh position={[0, 0.55, 0]} material={mats.wagon}><boxGeometry args={[1.2, 1.1, 0.1]} /></mesh>
        <mesh position={[0, 2.55, 0]} material={mats.wagon}><boxGeometry args={[1.2, 0.9, 0.1]} /></mesh>
        <mesh position={[0, 1.6, -1.2]} material={mats.inner}><boxGeometry args={[3, 3, 2.4]} /></mesh>
        <pointLight position={[0, 2.3, -0.8]} intensity={4} distance={4} decay={2} color="#ffc070" />
        {[-2.6, 2.6].map((x) => <mesh key={x} position={[x, 1.6, 0.03]} material={mats.win}><planeGeometry args={[1.0, 0.9]} /></mesh>)}
        {[-1.6, 1.6].map((x) => <mesh key={x} position={[x * 2.6, 1.6, 0.03]} material={mats.win}><planeGeometry args={[1.0, 0.9]} /></mesh>)}
        <mesh position={[0, 2.55, 0.07]} material={mats.plaque}><planeGeometry args={[1.6, 0.25]} /></mesh>
        <mesh position={[0, 3.05, 0]} material={mats.dark}><boxGeometry args={[12, 0.15, 3]} /></mesh>
        <mesh position={[0, 2.1, 0.06]} material={mats.trim}><boxGeometry args={[12, 0.04, 0.02]} /></mesh>
        <mesh position={[0, 1.08, 0.06]} material={mats.trim}><boxGeometry args={[12, 0.04, 0.02]} /></mesh>
        <mesh position={[0, -0.25, 0]} material={mats.dark}><boxGeometry args={[12, 0.5, 2.6]} /></mesh>
        {[-4.5, -3.3, 3.3, 4.5].map((x) => <mesh key={x} position={[x, -0.6, 0.2]} rotation={[Math.PI / 2, frame * 0.4, 0]} material={mats.dark}><cylinderGeometry args={[0.45, 0.45, 0.12, 16]} /></mesh>)}
      </group>
      {/* fumée qui passe */}
      {Array.from({ length: 6 }, (_, i) => {
        const t = ((frame * 0.02 + i / 6) % 1);
        return <mesh key={i} position={[6 - t * 14, 3.6 + t * 2, -0.5]} scale={0.6 + t * 1.6} material={mats.smoke}><sphereGeometry args={[1, 12, 10]} /></mesh>;
      })}
    </group>
  );
};

// ---------- l'océan de nuit : le paquebot ou Alcatraz
export const Mer: React.FC<{ frame: number; navire?: boolean; ile?: boolean }> = ({ frame, navire = false, ile = false }) => {
  const mats = useMemo(() => ({
    sea: new THREE.MeshStandardMaterial({ color: '#16305a', roughness: 0.25, metalness: 0.3 }),
    hull: new THREE.MeshStandardMaterial({ color: '#141418', roughness: 0.5 }),
    hullRed: new THREE.MeshStandardMaterial({ color: '#8a1e1e', roughness: 0.6 }),
    white: new THREE.MeshStandardMaterial({ color: '#e8e4da', roughness: 0.6 }),
    funnel: new THREE.MeshStandardMaterial({ color: '#d8862a', roughness: 0.5 }),
    black: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.5 }),
    hublots: new THREE.MeshStandardMaterial({ map: textTex('hublots', 1024, 64, '#141418', [{ text: '● ● ● ● ● ● ● ● ● ● ● ● ● ● ● ● ● ● ●', size: 34, y: 34, color: '#ffd080' }]), emissive: '#ffffff', emissiveMap: textTex('hublots', 1024, 64, '#141418', [{ text: '● ● ● ● ● ● ● ● ● ● ● ● ● ● ● ● ● ● ●', size: 34, y: 34, color: '#ffd080' }]), emissiveIntensity: 1.4 }),
    rock: new THREE.MeshStandardMaterial({ map: stoneTex('roche-alcatraz', [110, 104, 96]), color: '#8a8478', roughness: 0.95 }),
    prison: new THREE.MeshStandardMaterial({ map: textTex('prison-fenetres', 1024, 256, '#c8c0b0', [
      { text: '▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮', size: 46, y: 70, color: '#2a3040' },
      { text: '▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮', size: 46, y: 140, color: '#2a3040' },
      { text: '▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮ ▮', size: 46, y: 210, color: '#2a3040' },
    ]), roughness: 0.85 }),
    phare: new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: '#ffe0a0', emissiveIntensity: 3, toneMapped: false }),
    beam: new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }),
  }), []);
  const swell = Math.sin(frame / 18) * 0.15;
  return (
    <group>
      <color attach="background" args={['#0a1430']} />
      <fog attach="fog" args={['#14204a', 40, 420]} />
      <hemisphereLight args={['#5a6aa0', '#0a0e16', 0.5]} />
      <directionalLight position={[40, 60, -80]} intensity={0.9} color="#9ab0ff" castShadow />
      <mesh position={[30, 70, -380]}><circleGeometry args={[12, 40]} /><meshBasicMaterial color="#fff6d8" toneMapped={false} fog={false} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.sea} receiveShadow><planeGeometry args={[2000, 2000]} /></mesh>
      {/* reflet de lune */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[20, 0.05, -150]}><planeGeometry args={[8, 300]} /><meshBasicMaterial color="#c8d4ff" transparent opacity={0.18} /></mesh>
      {navire && (
        <group position={[0, swell, -60]} rotation={[0, 0.35, swell * 0.05]}>
          <mesh position={[0, 3, 0]} material={mats.hull} castShadow><boxGeometry args={[60, 8, 8]} /></mesh>
          <mesh position={[31, 3, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.hull}><boxGeometry args={[5.6, 8, 5.6]} /></mesh>
          <mesh position={[0, -0.5, 0]} material={mats.hullRed}><boxGeometry args={[60.2, 1.4, 8.1]} /></mesh>
          <mesh position={[0, 5.2, 4.02]} material={mats.hublots}><planeGeometry args={[56, 1.2]} /></mesh>
          <mesh position={[-2, 9, 0]} material={mats.white} castShadow><boxGeometry args={[44, 4, 7]} /></mesh>
          <mesh position={[-2, 9.5, 3.52]} material={mats.hublots}><planeGeometry args={[42, 1.4]} /></mesh>
          <mesh position={[-4, 12, 0]} material={mats.white}><boxGeometry args={[32, 2, 6]} /></mesh>
          {[-16, -6, 4, 14].map((x) => (
            <group key={x} position={[x, 16, 0]}>
              <mesh material={mats.funnel}><cylinderGeometry args={[1.8, 1.8, 7, 20]} /></mesh>
              <mesh position={[0, 3.2, 0]} material={mats.black}><cylinderGeometry args={[1.82, 1.82, 1.2, 20]} /></mesh>
            </group>
          ))}
          {Array.from({ length: 5 }, (_, i) => {
            const t = (frame * 0.015 + i / 5) % 1;
            return <mesh key={i} position={[14 - t * 25, 20 + t * 8, 0]} scale={2 + t * 4}><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#8a8ea0" transparent opacity={0.7 * (1 - t)} roughness={1} /></mesh>;
          })}
        </group>
      )}
      {ile && (
        <group position={[0, 0, -120]}>
          <mesh position={[0, -4, 0]} scale={[60, 16, 28]} material={mats.rock} castShadow receiveShadow><sphereGeometry args={[1, 32, 20]} /></mesh>
          <mesh position={[0, 15, -2]} material={mats.prison} castShadow><boxGeometry args={[46, 10, 14]} /></mesh>
          <mesh position={[0, 20.5, -2]} material={mats.white}><boxGeometry args={[46.5, 1, 14.5]} /></mesh>
          <mesh position={[-28, 10, 6]} material={mats.prison}><boxGeometry args={[12, 8, 10]} /></mesh>
          {/* phare et château d'eau */}
          <mesh position={[18, 28, 4]} material={mats.white}><cylinderGeometry args={[1.2, 1.8, 16, 12]} /></mesh>
          <mesh position={[18, 37, 4]} material={mats.phare}><cylinderGeometry args={[1.4, 1.4, 2, 12]} /></mesh>
          <pointLight position={[18, 37, 6]} intensity={300} distance={120} decay={2} color="#ffe0a0" />
          <group position={[18, 37, 4]} rotation={[0, frame * 0.05, Math.PI / 2]}>
            <mesh position={[0, 60, 0]} material={mats.beam}><coneGeometry args={[8, 120, 24, 1, true]} /></mesh>
          </group>
          <group position={[-14, 24, 10]}>
            <mesh material={mats.hull}><cylinderGeometry args={[3, 3, 5, 16]} /></mesh>
            {[[-2, -2], [2, -2], [-2, 2], [2, 2]].map(([x, z], i) => <mesh key={i} position={[x, -6, z]} material={mats.hull}><boxGeometry args={[0.4, 8, 0.4]} /></mesh>)}
          </group>
        </group>
      )}
    </group>
  );
};
