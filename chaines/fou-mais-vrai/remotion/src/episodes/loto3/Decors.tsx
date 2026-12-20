import React, { useMemo } from 'react';
import * as THREE from 'three';
import { place, textTex } from '../../three/Instanced';
import { floorTex, grassTex, rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Ciel } from '../jarre3/Ville';
import { Fauteuil } from '../sieste3/objets';
import { Feuille, InstancedSync as Instanced, Tele, Terminal, Verificateur, Ecran } from './objets';

// Décors de l'épisode 10 (vendeurs de loterie de l'Ontario, 2001-2007). Unités : mètres.
// - Depanneur : le petit magasin du village. Pièce x ∈ [-3,5 ; 3,5], z ∈ [-3 ; 4], plafond à 2,8 m.
//   Comptoir le long de x en z = -0,9 (dessus à 0,8 m), la caissière derrière (CAISSE), le client devant
//   (CLIENT). Terminal de loterie sur le comptoir, écran vers la caisse (2001) ou vers le client (`moderne`).
//   Mur du fond : présentoir à cigarettes et tickets, enseigne LOTO lumineuse, télé en hauteur.
//   Vitrine en z = 4 sur la rue (été). Rayonnages et frigo sur les côtés.
// - Village : la façade du magasin au bord de la route, pins, lac, ciel d'été.
// - Salle : une pièce générique en cinq versions (`kind`) : bureau (enseigne), tribunal, redaction
//   (salle de rédaction de la télé), labo (bureau du statisticien, tableau noir), salon (chez Bob).
//   Pièce x ∈ [-3,5 ; 3,5], z ∈ [-3 ; 3,5], plafond à 3 m. Mur du fond en z = -3.
// - Studio : sol quadrillé sombre et ciel de nuit, pour les graphiques (tickets, piles, ruban).

export const COMPTOIR_Y = 0.8;
export const COMPTOIR_Z = -0.9;
export const CAISSE: V3 = [0.3, 0, -1.6];
export const CLIENT: V3 = [-0.45, 0, -0.2];
export const TERM: V3 = [-0.05, COMPTOIR_Y, -1.0];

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
const lino = () => canvas('lino', 256, 256, (g) => {
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#d8d2c4' : '#efeadf'; g.fillRect(x * 128, y * 128, 128, 128); }
  const r = rand(3);
  for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(90,80,60,${r() * 0.12})`; g.fillRect(r() * 256, r() * 256, 3, 3); }
}, [14, 14]);

// Rayonnages remplis de produits colorés (boîtes, paquets, conserves)
const Rayon: React.FC<{ x: number; z0: number; z1: number; face: 1 | -1; seed: number }> = ({ x, z0, z1, face, seed }) => {
  const { boxes, colors } = useMemo(() => {
    const r = rand(seed);
    const pal = ['#D8342A', '#F5B83A', '#2E7AC0', '#3AA05A', '#E86A2A', '#8A4AA8', '#F4F1EA', '#2A2A3A'];
    const boxes: THREE.Matrix4[][] = pal.map(() => []);
    for (const y of [0.35, 0.8, 1.25, 1.7]) {
      for (let z = z0 + 0.1; z < z1 - 0.1; z += 0.13 + r() * 0.04) {
        const k = Math.floor(r() * pal.length);
        const h = 0.18 + r() * 0.16;
        boxes[k].push(place(x + face * 0.05, y + h / 2, z, 0, 0.18, h, 0.1));
      }
    }
    return { boxes, colors: pal };
  }, [x, z0, z1, face, seed]);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const mats = useMemo(() => colors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 })), [colors]);
  return (
    <group>
      <mesh position={[x - face * 0.05, 1.05, (z0 + z1) / 2]}><boxGeometry args={[0.1, 2.1, z1 - z0]} /><meshStandardMaterial color="#e8e4da" roughness={0.6} /></mesh>
      {[0.33, 0.78, 1.23, 1.68, 2.1].map((y) => <mesh key={y} position={[x + face * 0.1, y, (z0 + z1) / 2]} receiveShadow><boxGeometry args={[0.4, 0.03, z1 - z0]} /><meshStandardMaterial color="#cfcac0" roughness={0.6} /></mesh>)}
      {boxes.map((m, i) => <Instanced key={i} geo={geo} mat={mats[i]} mats={m} />)}
    </group>
  );
};

export type DepProps = { frame: number; ecran?: Ecran; blink?: boolean; moderne?: boolean; nuit?: boolean; tele?: boolean; teleTitre?: string };

export const Depanneur: React.FC<DepProps> = ({ frame, ecran = 'veille', blink = false, moderne = false, nuit = false, tele = true, teleTitre }) => {
  const mats = useMemo(() => {
    const wall = new THREE.MeshStandardMaterial({ color: '#efe2b8', roughness: 0.9, side: THREE.DoubleSide });
    return {
      wall,
      floor: new THREE.MeshStandardMaterial({ map: lino(), roughness: 0.35 }),
      ceil: new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.9, side: THREE.DoubleSide }),
      counter: new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.6 }),
      top: new THREE.MeshStandardMaterial({ color: '#d8d0c0', roughness: 0.3 }),
      front: new THREE.MeshStandardMaterial({ map: textTex('comptoir-loto', 1024, 256, '#1E5AA8', [{ text: '★ LOTO ★ 6/49 ★ LOTO ★', size: 110, y: 132, color: '#F5D33A' }]), roughness: 0.5 }),
      tube: new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#f4fbff', emissiveIntensity: nuit ? 0.15 : 2.0 }),
      enseigne: new THREE.MeshStandardMaterial({ map: textTex('enseigne-loto', 512, 192, '#D8342A', [{ text: 'LOTO', size: 150, y: 100, color: '#FFF4C0' }], '#F5D33A'), emissive: '#ffffff', emissiveMap: textTex('enseigne-loto', 512, 192, '#D8342A', [{ text: 'LOTO', size: 150, y: 100, color: '#FFF4C0' }], '#F5D33A'), emissiveIntensity: 0.9 }),
      frigo: new THREE.MeshStandardMaterial({ color: '#dff4ff', emissive: '#bfe8ff', emissiveIntensity: nuit ? 0.4 : 0.9, roughness: 0.1 }),
      metal: new THREE.MeshStandardMaterial({ color: '#9aa0a8', metalness: 0.6, roughness: 0.35 }),
      verre: new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.25, roughness: 0.05 }),
      exterieur: new THREE.MeshBasicMaterial({ color: nuit ? '#0e1a3a' : '#9fd0f0' }),
      arbre: new THREE.MeshStandardMaterial({ color: '#2f6a3a', roughness: 0.9 }),
      horloge: new THREE.MeshStandardMaterial({ map: textTex('horloge-dep', 256, 256, '#F4F1EA', [{ text: '12', size: 40, y: 40 }, { text: '3', size: 40, y: 128 }, { text: '·', size: 60, y: 128 }], '#1a1a1a') }),
    };
  }, [nuit]);
  const cartes = useMemo(() => {
    const r = rand(77);
    const pal = ['#F5D33A', '#D8342A', '#3AA05A', '#2E7AC0', '#E86A2A', '#C04AA8'];
    return Array.from({ length: 40 }, (_, i) => ({ x: -1.5 + (i % 10) * 0.32, y: 1.2 + Math.floor(i / 10) * 0.24, c: pal[Math.floor(r() * pal.length)] }));
  }, []);
  const H = 2.8;
  return (
    <group>
      <color attach="background" args={[nuit ? '#0e1a3a' : '#9fd0f0']} />
      <hemisphereLight args={[nuit ? '#5a6aa0' : '#fff6e8', '#5a4a3a', nuit ? 0.25 : 0.85]} />
      <directionalLight position={[2, 2.6, 3]} intensity={nuit ? 0.2 : 1.2} color="#fff4e0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0005} />
      {/* néons du plafond : la source de lumière visible */}
      {[-1.6, 0.4, 2.4].map((z) => [-1.2, 1.2].map((x) => (
        <mesh key={`${x}${z}`} position={[x, H - 0.03, z]} material={mats.tube}><boxGeometry args={[0.18, 0.04, 1.2]} /></mesh>
      )))}
      <pointLight position={[0, 2.5, -1]} intensity={nuit ? 0.6 : 5} distance={7} decay={2} color="#f0f6ff" />
      <pointLight position={[0, 2.5, 2]} intensity={nuit ? 0.4 : 4} distance={7} decay={2} color="#f0f6ff" />
      {/* sol, plafond, murs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} material={mats.floor} receiveShadow><planeGeometry args={[7, 7]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0.5]} material={mats.ceil}><planeGeometry args={[7, 7]} /></mesh>
      <mesh position={[0, H / 2, -3]} material={mats.wall} receiveShadow><planeGeometry args={[7, H]} /></mesh>
      <mesh position={[-3.5, H / 2, 0.5]} rotation={[0, Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[7, H]} /></mesh>
      <mesh position={[3.5, H / 2, 0.5]} rotation={[0, -Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[7, H]} /></mesh>
      {/* vitrine (z = 4) : allège, grande vitre, porte ; la rue derrière */}
      <mesh position={[0, 0.3, 4]} rotation={[0, Math.PI, 0]} material={mats.wall}><planeGeometry args={[7, 0.6]} /></mesh>
      <mesh position={[0, 2.6, 4]} rotation={[0, Math.PI, 0]} material={mats.wall}><planeGeometry args={[7, 0.4]} /></mesh>
      <mesh position={[0, 1.5, 4]} material={mats.verre}><planeGeometry args={[7, 1.8]} /></mesh>
      {[-3, -1.5, 0, 1.5, 3].map((x) => <mesh key={x} position={[x, 1.5, 3.98]} material={mats.metal}><boxGeometry args={[0.06, 1.8, 0.06]} /></mesh>)}
      <mesh position={[0, 0, 14]} rotation={[0, Math.PI, 0]} material={mats.exterieur}><planeGeometry args={[60, 30]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 8]}><planeGeometry args={[60, 8]} /><meshStandardMaterial color={nuit ? '#1a1e2a' : '#5a5e66'} /></mesh>
      {!nuit && [-6, -3.5, 2.5, 5.5, 8].map((x, i) => (
        <group key={x} position={[x, 0, 12 + (i % 2)]}>
          <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.12, 0.15, 1.6, 8]} /><meshStandardMaterial color="#6a4a2a" /></mesh>
          <mesh position={[0, 2.8, 0]} material={mats.arbre}><coneGeometry args={[1.3, 3.4, 10]} /></mesh>
        </group>
      ))}
      {/* comptoir (devant, côté client : bandeau LOTO) */}
      <mesh position={[0, COMPTOIR_Y / 2 - 0.02, COMPTOIR_Z]} material={mats.counter} castShadow receiveShadow><boxGeometry args={[2.8, COMPTOIR_Y - 0.04, 0.6]} /></mesh>
      <mesh position={[0, COMPTOIR_Y - 0.02, COMPTOIR_Z]} material={mats.top} castShadow receiveShadow><boxGeometry args={[2.9, 0.04, 0.66]} /></mesh>
      <mesh position={[0, 0.45, COMPTOIR_Z + 0.302]} material={mats.front}><planeGeometry args={[2.6, 0.5]} /></mesh>
      {/* terminal et caisse */}
      <Terminal at={TERM} ry={moderne ? 0 : Math.PI} screen={ecran} blink={blink} frame={frame} />
      {moderne && <Verificateur at={[1.15, COMPTOIR_Y, -0.8]} ry={0} />}
      <group position={[0.8, COMPTOIR_Y, -1.05]}>
        <mesh position={[0, 0.08, 0]} castShadow><boxGeometry args={[0.4, 0.16, 0.36]} /><meshStandardMaterial color="#2a2a2e" roughness={0.5} /></mesh>
        <mesh position={[0, 0.22, -0.06]} rotation={[-0.4, 0, 0]}><boxGeometry args={[0.3, 0.14, 0.03]} /><meshStandardMaterial color="#1a1a1e" emissive="#3aff6a" emissiveIntensity={0.2} /></mesh>
      </group>
      {/* présentoir de tickets à gratter sur le comptoir */}
      <group position={[-1.15, COMPTOIR_Y, -0.85]}>
        <mesh position={[0, 0.2, 0]} rotation={[-0.25, 0, 0]} castShadow><boxGeometry args={[0.4, 0.4, 0.05]} /><meshStandardMaterial color="#1E5AA8" /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[-0.12 + i * 0.12, 0.22, 0.03]} rotation={[-0.25, 0, 0]}><planeGeometry args={[0.1, 0.3]} /><meshStandardMaterial color={['#F5D33A', '#D8342A', '#3AA05A'][i]} emissive={['#F5D33A', '#D8342A', '#3AA05A'][i]} emissiveIntensity={0.15} /></mesh>)}
      </group>
      {/* mur du fond : présentoir de cartes à gratter, enseigne LOTO, horloge, télé */}
      <mesh position={[0, 1.55, -2.97]}><boxGeometry args={[3.4, 1.1, 0.04]} /><meshStandardMaterial color="#1a2a4a" /></mesh>
      {cartes.map((c, i) => <mesh key={i} position={[c.x, c.y, -2.94]}><planeGeometry args={[0.26, 0.2]} /><meshStandardMaterial color={c.c} emissive={c.c} emissiveIntensity={0.18} roughness={0.5} /></mesh>)}
      <mesh position={[0, 2.4, -2.94]} material={mats.enseigne}><planeGeometry args={[1.2, 0.45]} /></mesh>
      <pointLight position={[0, 2.3, -2.5]} intensity={1.5} distance={3} decay={2} color="#ff8060" />
      <mesh position={[2.2, 2.2, -2.96]} material={mats.horloge}><circleGeometry args={[0.18, 32]} /></mesh>
      {/* étagère basse derrière la caissière */}
      <mesh position={[0, 0.5, -2.75]} castShadow receiveShadow><boxGeometry args={[3.2, 1.0, 0.45]} /><meshStandardMaterial color="#6a4a2a" roughness={0.7} /></mesh>
      {tele && <group><mesh position={[-2.35, 1.9, -2.75]}><boxGeometry args={[0.8, 0.04, 0.5]} /><meshStandardMaterial color="#5a5048" /></mesh><Tele at={[-2.35, 2.17, -2.7]} ry={0.25} titre={teleTitre} frame={frame} s={teleTitre ? 1 : 0.999} /></group>}
      {/* rayonnages latéraux et frigo */}
      <Rayon x={-3.4} z0={-1.0} z1={3.4} face={1} seed={11} />
      <group position={[3.38, 0, 1.2]}>
        <mesh position={[0, 1.0, 0]}><boxGeometry args={[0.2, 2.0, 2.4]} /><meshStandardMaterial color="#d8dce0" roughness={0.4} /></mesh>
        {[-0.8, 0, 0.8].map((z) => <mesh key={z} position={[-0.11, 1.0, z]} rotation={[0, -Math.PI / 2, 0]} material={mats.frigo}><planeGeometry args={[0.74, 1.8]} /></mesh>)}
        <pointLight position={[-0.6, 1.2, 0]} intensity={nuit ? 0.6 : 1.2} distance={2.5} decay={2} color="#bfe8ff" />
      </group>
      <Rayon x={2.0} z0={1.2} z1={3.0} face={-1} seed={23} />
      <Rayon x={1.6} z0={1.2} z1={3.0} face={1} seed={29} />
    </group>
  );
};

// --- Le village : façade du magasin (planches peintes), route, pins, lac, ciel d'été.
// Façade en z = 0, x ∈ [-5 ; 5], magasin vers -z. Route le long de x en z ≈ 6.
export const Village: React.FC<{ soir?: boolean }> = ({ soir = false }) => {
  const mats = useMemo(() => ({
    siding: new THREE.MeshStandardMaterial({ map: canvas('siding', 256, 256, (g) => {
      g.fillStyle = '#e8e0cc'; g.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(0, y + 28, 256, 4); }
    }, [4, 2]), roughness: 0.8 }),
    roof: new THREE.MeshStandardMaterial({ color: '#4a3a3a', roughness: 0.8 }),
    trim: new THREE.MeshStandardMaterial({ color: '#2E5A3E', roughness: 0.6 }),
    sign: new THREE.MeshStandardMaterial({ map: textTex('village-sign', 1024, 200, '#2E5A3E', [{ text: 'VARIETY · LOTTO', size: 110, y: 104, color: '#F4F1EA' }], '#F5D33A'), roughness: 0.6 }),
    vitre: new THREE.MeshStandardMaterial({ color: '#3a5a7a', emissive: '#fff0c0', emissiveIntensity: soir ? 0.8 : 0.15, roughness: 0.1 }),
    road: new THREE.MeshStandardMaterial({ color: '#4a4c52', roughness: 0.95 }),
    grass: new THREE.MeshStandardMaterial({ map: grassTex(), roughness: 1 }),
    water: new THREE.MeshStandardMaterial({ color: '#3a7ab0', roughness: 0.1, metalness: 0.3 }),
    pin: new THREE.MeshStandardMaterial({ color: '#2a5a32', roughness: 0.9 }),
    tronc: new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.9 }),
    loto: new THREE.MeshStandardMaterial({ map: textTex('vitre-loto', 512, 256, '#D8342A', [{ text: 'LOTO', size: 140, y: 110, color: '#F5D33A' }, { text: '6/49', size: 60, y: 210, color: '#ffffff' }]), emissive: '#ff6040', emissiveIntensity: 0.3 }),
  }), [soir]);
  const pins = useMemo(() => {
    const r = rand(31);
    const m: THREE.Matrix4[] = [], t: THREE.Matrix4[] = [];
    for (let i = 0; i < 90; i++) {
      const a = r() * Math.PI * 2, d = 12 + r() * 50;
      const x = Math.cos(a) * d, z = Math.sin(a) * d - 8;
      if (z > 2 && Math.abs(x) < 30) continue; // la route et le devant du magasin restent dégagés
      if (x > 14 && z > -30 && z < 30) continue; // le lac
      const s = 0.8 + r() * 0.8;
      m.push(place(x, 3.5 * s, z, 0, s));
      t.push(place(x, 0.6 * s, z, 0, s));
    }
    return { m, t };
  }, []);
  const coneGeo = useMemo(() => new THREE.ConeGeometry(1.6, 6, 10), []);
  const trGeo = useMemo(() => new THREE.CylinderGeometry(0.2, 0.25, 1.2, 8), []);
  return (
    <group>
      <Ciel top={soir ? '#2a3a7a' : '#3a7ad0'} mid={soir ? '#a07ab0' : '#8ac0ea'} horizon={soir ? '#f0b080' : '#e8f4ff'} id={soir ? 'coboconk-soir' : 'coboconk'} />
      <hemisphereLight args={[soir ? '#b0a0d0' : '#dff0ff', '#4a5a3a', soir ? 0.6 : 1.0]} />
      <directionalLight position={[-12, 18, 14]} intensity={soir ? 1.2 : 2.6} color={soir ? '#ffb080' : '#fff4e0'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.0005} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.grass} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 6]} material={mats.road} receiveShadow><planeGeometry args={[200, 5]} /></mesh>
      {[-40, -30, -20, -10, 0, 10, 20, 30, 40].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, 6]}><planeGeometry args={[3, 0.15]} /><meshStandardMaterial color="#F5D33A" /></mesh>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 1.8]}><planeGeometry args={[11, 3.4]} /><meshStandardMaterial color="#8a8680" roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[40, 0.03, 0]} material={mats.water}><circleGeometry args={[26, 48]} /></mesh>
      {/* le magasin */}
      <group>
        <mesh position={[0, 2, -4]} material={mats.siding} castShadow receiveShadow><boxGeometry args={[10, 4, 8]} /></mesh>
        <mesh position={[0, 4.6, -4]} rotation={[0, 0, 0]} material={mats.roof} castShadow><boxGeometry args={[10.6, 1.2, 8.6]} /></mesh>
        <mesh position={[0, 3.55, 0.06]} material={mats.sign}><planeGeometry args={[6.5, 1.0]} /></mesh>
        {[-3, 3].map((x) => <mesh key={x} position={[x, 1.5, 0.02]} material={mats.vitre}><planeGeometry args={[2.6, 1.8]} /></mesh>)}
        <mesh position={[-3, 1.4, 0.04]} material={mats.loto}><planeGeometry args={[1.0, 0.5]} /></mesh>
        <mesh position={[0, 1.15, 0.03]} material={mats.trim}><planeGeometry args={[1.2, 2.3]} /></mesh>
        <mesh position={[0, 1.25, 0.05]} material={mats.vitre}><planeGeometry args={[0.8, 1.2]} /></mesh>
        {/* auvent */}
        <mesh position={[0, 2.75, 0.7]} rotation={[0.35, 0, 0]} castShadow><boxGeometry args={[9, 0.06, 1.6]} /><meshStandardMaterial color="#B0322A" /></mesh>
        {[-4.3, 4.3].map((x) => <mesh key={x} position={[x, 1.25, 1.3]} castShadow><cylinderGeometry args={[0.06, 0.06, 2.5, 8]} /><meshStandardMaterial color="#e8e4da" /></mesh>)}
        {soir && <pointLight position={[0, 2.4, 1.5]} intensity={6} distance={8} decay={2} color="#ffd8a0" />}
      </group>
      {/* boîte aux lettres, poteau */}
      <mesh position={[5.6, 0.55, 3.8]} castShadow><boxGeometry args={[0.1, 1.1, 0.1]} /><meshStandardMaterial color="#5a3a22" /></mesh>
      <mesh position={[5.6, 1.2, 3.8]} castShadow><boxGeometry args={[0.3, 0.25, 0.5]} /><meshStandardMaterial color="#B0322A" /></mesh>
      {/* pins */}
      <Instanced geo={coneGeo} mat={mats.pin} mats={pins.m} shadow />
      <Instanced geo={trGeo} mat={mats.tronc} mats={pins.t} />
    </group>
  );
};

// --- Salle générique
export type SalleKind = 'bureau' | 'tribunal' | 'redaction' | 'labo' | 'salon';
export type SalleProps = { frame: number; kind: SalleKind; enseigne?: string; tableau?: string[]; tableauColor?: string; soir?: boolean; tvTitre?: string; dossier?: string | null };
export const BUREAU_Z = -1.4; // bureau (meuble) : centre du plateau en z
export const BUREAU_Y = 0.76;
export const BANC_Y = 0.45; // estrade du tribunal
export const TABLEAU = { x: 0, y: 2.1, z: -2.97, w: 2.2, h: 1.2 };

const tableauTex = (lines: string[], color = '#F4F1EA') => {
  const n = Math.max(1, lines.length);
  const maxLen = Math.max(1, ...lines.map((l) => l.length));
  const size = n === 1 ? Math.min(80, Math.floor(460 / (maxLen * 0.58))) : Math.min(110, Math.floor(820 / (maxLen * 0.58)), Math.floor(430 / (n * 1.2)));
  const step = size * 1.25;
  return textTex(`tableau-${lines.join('|')}-${color}`, 880, 480, '#24382c', lines.map((t, i) => ({
    text: t, size, y: 240 - ((n - 1) * step) / 2 + i * step, color: i === n - 1 ? color : '#F4F1EA', weight: 800, font: '"Comic Sans MS", Nunito, sans-serif',
  })), '#7a5a3a');
};

export const Salle: React.FC<SalleProps> = ({ frame, kind, enseigne = '', tableau = [], tableauColor, soir = false, tvTitre = 'LOTO :\nLES CHIFFRES', dossier = 'B. EDMONDS' }) => {
  const mats = useMemo(() => {
    const col = { bureau: '#c8d0d4', tribunal: '#6a4a30', redaction: '#2a3242', labo: '#d8ccb0', salon: '#d8c0a0' }[kind];
    const floor = floorTex().clone(); floor.needsUpdate = true; floor.repeat.set(7, 7);
    return {
      wall: new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, side: THREE.DoubleSide }),
      floor: kind === 'redaction' || kind === 'bureau' ? new THREE.MeshStandardMaterial({ color: kind === 'redaction' ? '#3a3e4a' : '#6a7078', roughness: 0.95 }) : new THREE.MeshStandardMaterial({ map: floor, roughness: 0.5 }),
      ceil: new THREE.MeshStandardMaterial({ color: '#efeae0', roughness: 0.9, side: THREE.DoubleSide }),
      wood: new THREE.MeshStandardMaterial({ color: kind === 'tribunal' ? '#4a2e1a' : '#7a5232', roughness: 0.5 }),
      metal: new THREE.MeshStandardMaterial({ color: '#8a9098', metalness: 0.5, roughness: 0.4 }),
      enseigne: new THREE.MeshStandardMaterial({ map: textTex(`ens-${enseigne}`, 1400, 220, '#1E3A6A', [{ text: enseigne, size: Math.min(104, Math.floor(1300 / (Math.max(1, enseigne.length) * 0.62))), y: 114, color: '#F4F1EA' }], '#C9A048'), roughness: 0.6 }),
      win: new THREE.MeshBasicMaterial({ color: soir ? '#2a3a6a' : '#a8d4f0' }),
      lamp: new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff6e0', emissiveIntensity: 1.6 }),
      screen: new THREE.MeshStandardMaterial({ color: '#1a3a6a', emissive: '#4a8ad8', emissiveIntensity: 0.8 }),
      tableau: new THREE.MeshStandardMaterial({ map: tableauTex(tableau, tableauColor), roughness: 0.95 }),
      livres: ['#8a2a22', '#2a4a7a', '#3a6a3a', '#C9A048', '#5a3a6a', '#e8e0cc'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })),
    };
  }, [kind, enseigne, tableau, tableauColor, soir]);
  const H = 3;
  const livres = useMemo(() => {
    const r = rand(5);
    const out: { x: number; y: number; w: number; h: number; c: number }[] = [];
    for (const y of [0.45, 0.95, 1.45, 1.95]) for (let x = 0; x < 1.4;) { const w = 0.04 + r() * 0.05; out.push({ x, y, w, h: 0.25 + r() * 0.12, c: Math.floor(r() * 6) }); x += w + 0.005; }
    return out;
  }, []);
  return (
    <group>
      <color attach="background" args={[soir ? '#1a2240' : '#a8d4f0']} />
      <hemisphereLight args={[soir ? '#8a80b0' : '#fff6e8', '#3a2a20', soir ? 0.35 : 0.75]} />
      <directionalLight position={[-3, 5, 4]} intensity={soir ? 0.4 : 1.4} color={soir ? '#ffc890' : '#fff0d8'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0005} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.25]} material={mats.floor} receiveShadow><planeGeometry args={[7, 6.5]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0.25]} material={mats.ceil}><planeGeometry args={[7, 6.5]} /></mesh>
      <mesh position={[0, H / 2, -3]} material={mats.wall} receiveShadow><planeGeometry args={[7, H]} /></mesh>
      <mesh position={[-3.5, H / 2, 0.25]} rotation={[0, Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[6.5, H]} /></mesh>
      <mesh position={[3.5, H / 2, 0.25]} rotation={[0, -Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[6.5, H]} /></mesh>
      <mesh position={[0, H / 2, 3.5]} rotation={[0, Math.PI, 0]} material={mats.wall}><planeGeometry args={[7, H]} /></mesh>
      {/* plafonnier : source visible */}
      {kind !== 'salon' && [-1.5, 1.5].map((x) => <mesh key={x} position={[x, H - 0.03, -0.5]} material={mats.lamp}><boxGeometry args={[0.9, 0.04, 0.3]} /></mesh>)}
      <pointLight position={[0, 2.6, 0]} intensity={kind === 'salon' ? 0.8 : 4.5} distance={8} decay={2} color="#fff2dc" />
      {/* fenêtre sur le mur de gauche */}
      {kind !== 'tribunal' && (
        <group position={[-3.48, 1.6, -0.6]} rotation={[0, Math.PI / 2, 0]}>
          <mesh material={mats.win}><planeGeometry args={[1.6, 1.3]} /></mesh>
          {[-0.8, 0, 0.8].map((x) => <mesh key={x} position={[x, 0, 0.02]} material={mats.wood}><boxGeometry args={[0.06, 1.36, 0.04]} /></mesh>)}
          {[-0.65, 0.65].map((y) => <mesh key={y} position={[0, y, 0.02]} material={mats.wood}><boxGeometry args={[1.66, 0.06, 0.04]} /></mesh>)}
        </group>
      )}

      {kind === 'bureau' && (
        <group>
          <mesh position={[0, BUREAU_Y - 0.03, BUREAU_Z]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[1.8, 0.06, 0.8]} /></mesh>
          <mesh position={[0, 0.37, BUREAU_Z]} material={mats.wood}><boxGeometry args={[1.7, 0.72, 0.7]} /></mesh>
          <mesh position={[0.3, 2.5, -2.97]} material={mats.enseigne}><planeGeometry args={[1.5, 0.236]} /></mesh>
          {[2.4, 2.9].map((x) => <mesh key={x} position={[x, 0.65, -2.7]} material={mats.metal} castShadow><boxGeometry args={[0.46, 1.3, 0.55]} /></mesh>)}
          <mesh position={[-0.55, BUREAU_Y + 0.17, BUREAU_Z - 0.2]} material={mats.screen}><boxGeometry args={[0.45, 0.3, 0.03]} /></mesh>
          {dossier !== null && <Feuille at={[0.35, BUREAU_Y + 0.004, BUREAU_Z + 0.1]} rot={[-Math.PI / 2, 0, 0.2]} titre="DOSSIER" sous={dossier} />}
          {/* pile de dossiers */}
          {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.7, BUREAU_Y + 0.02 + i * 0.035, BUREAU_Z - 0.15]} rotation={[0, i * 0.1, 0]}><boxGeometry args={[0.32, 0.03, 0.24]} /><meshStandardMaterial color={['#C9A048', '#d8c890', '#b8a070', '#e0d4a0'][i]} /></mesh>)}
        </group>
      )}
      {kind === 'tribunal' && (
        <group>
          {/* estrade et pupitre de la juge, armoiries */}
          <mesh position={[0, BANC_Y / 2, -2.3]} material={mats.wood} receiveShadow><boxGeometry args={[3.6, BANC_Y, 1.4]} /></mesh>
          <mesh position={[0, BANC_Y + 0.5, -1.65]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[3.0, 1.0, 0.2]} /></mesh>
          <mesh position={[0, BANC_Y + 1.02, -1.75]} material={mats.wood}><boxGeometry args={[3.1, 0.05, 0.45]} /></mesh>
          <mesh position={[0, 2.35, -2.96]}><circleGeometry args={[0.38, 40]} /><meshStandardMaterial color="#C9A048" metalness={0.6} roughness={0.3} /></mesh>
          <mesh position={[0, 2.35, -2.95]}><circleGeometry args={[0.28, 40]} /><meshStandardMaterial color="#8a1e26" /></mesh>
          {[-2.6, 2.6].map((x) => <mesh key={x} position={[x, H / 2, -2.95]}><planeGeometry args={[0.9, H]} /><meshStandardMaterial color="#8a1e26" roughness={0.95} /></mesh>)}
          {/* tables des parties */}
          {[-0.6, 0.6].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.74, 0.25]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[0.95, 0.05, 0.55]} /></mesh>
              <mesh position={[x, 0.37, 0.5]} material={mats.wood}><boxGeometry args={[0.9, 0.7, 0.04]} /></mesh>
            </group>
          ))}
          {/* bancs du public */}
          {[1.6, 2.4].map((z) => <mesh key={z} position={[0, 0.45, z]} material={mats.wood}><boxGeometry args={[5, 0.9, 0.12]} /></mesh>)}
          <pointLight position={[0, 2.4, -1.2]} intensity={3} distance={5} decay={2} color="#ffe0b0" />
        </group>
      )}
      {kind === 'redaction' && (
        <group>
          {/* mur d'écrans */}
          {[-1.2, 0, 1.2].map((x) => [1.4, 2.2].map((y) => (
            <mesh key={`${x}${y}`} position={[x, y, -2.95]}><planeGeometry args={[1.1, 0.7]} /><meshStandardMaterial color="#1a2a5a" emissive="#3a6ac8" emissiveIntensity={0.6 + 0.2 * Math.sin(frame / 9 + x + y)} /></mesh>
          )))}
          <Tele at={[0, 1.8, -2.75]} titre={tvTitre} frame={frame} s={2.6} />
          {/* bureaux en open space */}
          {[[-1.5, -0.6], [1.5, -0.6], [-1.5, 1.2], [1.5, 1.2]].map(([x, z], i) => (
            <group key={i} position={[x, 0, z]}>
              <mesh position={[0, 0.74, 0]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[1.3, 0.05, 0.7]} /></mesh>
              <mesh position={[0, 0.37, -0.3]} material={mats.metal}><boxGeometry args={[1.2, 0.7, 0.04]} /></mesh>
              <mesh position={[0, 1.0, -0.2]} material={mats.screen}><boxGeometry args={[0.5, 0.36, 0.04]} /></mesh>
              {[0, 1, 2].map((k) => <mesh key={k} position={[0.4, 0.78 + k * 0.025, 0.1]} rotation={[0, k * 0.2, 0]}><boxGeometry args={[0.22, 0.02, 0.3]} /><meshStandardMaterial color="#f4f1ea" /></mesh>)}
            </group>
          ))}
          {/* tableau de liège de l'enquête : photo de Bob, fils rouges, point d'interrogation */}
          <group position={[3.47, 1.6, 0.4]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh><planeGeometry args={[1.8, 1.2]} /><meshStandardMaterial map={textTex('liege', 720, 480, '#b8864a', [{ text: '?', size: 300, y: 250, color: '#B0322A' }], '#6a4a2a')} roughness={1} /></mesh>
            {[[-0.6, 0.3], [0.6, 0.35], [-0.5, -0.3], [0.55, -0.32]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.01]}><planeGeometry args={[0.32, 0.38]} /><meshStandardMaterial color={['#F4F1EA', '#F5D33A', '#F4F1EA', '#cfe0ff'][i]} /></mesh>)}
          </group>
          <pointLight position={[0, 2.0, -1.8]} intensity={2.5} distance={4} decay={2} color="#6a9aff" />
        </group>
      )}
      {kind === 'labo' && (
        <group>
          {/* tableau noir */}
          <mesh position={[TABLEAU.x, TABLEAU.y, TABLEAU.z]} material={mats.tableau}><boxGeometry args={[TABLEAU.w, TABLEAU.h, 0.04]} /></mesh>
          <mesh position={[TABLEAU.x, TABLEAU.y - TABLEAU.h / 2 - 0.03, TABLEAU.z + 0.06]} material={mats.wood}><boxGeometry args={[TABLEAU.w, 0.04, 0.1]} /></mesh>
          {/* bibliothèque à droite */}
          <group position={[2.0, 0, -2.75]}>
            <mesh position={[0.7, 1.15, -0.05]} material={mats.wood}><boxGeometry args={[1.5, 2.3, 0.35]} /></mesh>
            {livres.map((b, i) => <mesh key={i} position={[b.x + b.w / 2, b.y + b.h / 2 - 0.15, 0.15]} material={mats.livres[b.c]}><boxGeometry args={[b.w, b.h, 0.25]} /></mesh>)}
          </group>
          {/* bureau avec lampe et calculatrice */}
          <mesh position={[-1.9, BUREAU_Y - 0.03, -1.6]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[1.4, 0.06, 0.8]} /></mesh>
          <mesh position={[-1.9, 0.37, -1.6]} material={mats.wood}><boxGeometry args={[1.3, 0.72, 0.7]} /></mesh>
          <mesh position={[-2.3, BUREAU_Y + 0.25, -1.8]}><cylinderGeometry args={[0.06, 0.12, 0.12, 16]} /><meshStandardMaterial color="#2E7A4E" emissive="#ffe8a0" emissiveIntensity={0.3} /></mesh>
          <pointLight position={[-2.2, 1.2, -1.5]} intensity={1.5} distance={3} decay={2} color="#ffd890" />
          {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-1.6 + i * 0.03, BUREAU_Y + 0.01 + i * 0.012, -1.5]} rotation={[0, 0.3 * i, 0]}><boxGeometry args={[0.21, 0.01, 0.29]} /><meshStandardMaterial color="#f8f6f0" /></mesh>)}
          <pointLight position={[0, 2.3, -1.6]} intensity={2} distance={4} decay={2} color="#fff4dc" />
        </group>
      )}
      {kind === 'salon' && (
        <group>
          {/* papier peint, fauteuil, lampe, petite table, cadres */}
          <mesh position={[0, 1.4, -2.98]}><planeGeometry args={[7, 2.8]} /><meshStandardMaterial map={textTex('salon-papier', 256, 256, '#d8c0a0', [{ text: '❀', size: 60, y: 64, color: '#b8946a' }, { text: '❀', size: 60, y: 192, color: '#b8946a' }])} roughness={0.9} /></mesh>
          <Fauteuil at={[0, 0, -1.6]} color="#6a8a5a" seam="#3a5a3a" />
          <group position={[0.95, 0, -1.7]}>
            <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.25, 0.25, 0.6, 20]} /><meshStandardMaterial color="#6a4a2a" /></mesh>
            <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.02, 0.02, 0.5, 8]} /><meshStandardMaterial color="#C9A048" metalness={0.6} /></mesh>
            <mesh position={[0, 1.15, 0]}><cylinderGeometry args={[0.13, 0.22, 0.24, 20, 1, true]} /><meshStandardMaterial color="#f4e8c8" emissive="#ffc870" emissiveIntensity={1.2} side={THREE.DoubleSide} /></mesh>
            <pointLight position={[0, 1.05, 0.1]} intensity={3.5} distance={4} decay={2} color="#ffb860" />
          </group>
          {[[-1.6, 1.8], [1.9, 1.9]].map(([x, y], i) => (
            <group key={i} position={[x, y, -2.95]}>
              <mesh><boxGeometry args={[0.6, 0.45, 0.04]} /><meshStandardMaterial color="#6a4a2a" /></mesh>
              <mesh position={[0, 0, 0.025]}><planeGeometry args={[0.5, 0.35]} /><meshStandardMaterial color={['#7aa0c0', '#a0b07a'][i]} /></mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};

// --- Studio des graphiques : sol quadrillé, ciel de nuit, lumière violette
export const Studio: React.FC<{ children?: React.ReactNode; light?: number }> = ({ children, light = 1 }) => {
  const grid = useMemo(() => canvas('studio-grid', 128, 128, (g) => {
    g.fillStyle = '#141a3a'; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(120,150,255,0.35)'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128);
  }, [60, 60]), []);
  return (
    <group>
      <Ciel top="#05081a" mid="#141a40" horizon="#2a2a6a" id="studio-loto" />
      <hemisphereLight args={['#b0c0ff', '#101020', 0.6 * light]} />
      <directionalLight position={[3, 7, 5]} intensity={2.4 * light} color="#ffffff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
      <pointLight position={[-3, 2, 2]} intensity={6 * light} distance={12} decay={2} color="#7a6aff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial map={grid} roughness={0.4} metalness={0.2} /></mesh>
      {children}
    </group>
  );
};
