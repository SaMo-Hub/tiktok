import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, place, textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import { Ciel } from '../jarre3/Ville';

// Le siège de l'entreprise, à Tokyo : un grand open space (vue sur la ville), un couloir,
// et la petite pièce vide avec sa porte à hublot. Unités : mètres, sol en y = 0, plafond en y = 3.
//   open space : x ∈ [-10 ; 12], z ∈ [-16 ; 6], baie vitrée en x = 12
//   couloir    : x ∈ [-12 ; -10]
//   la pièce   : x ∈ [-18 ; -12], z ∈ [-4,5 ; 0,5], porte en x = -12, z = -2

export type Heure = 'jour' | 'soir' | 'nuit';
export type V3 = [number, number, number];

export const ROOM_DOOR: V3 = [-12, 0, -2];
export const ROOM_DESK: V3 = [-16.2, 0, -2];
export const ISLANDS: [number, number][] = [];
for (const x of [-6, -1.5, 3, 7.5]) for (const z of [-12, -8, -4, 0]) ISLANDS.push([x, z]);
// Places assises (centre du poste) : 8 par îlot, en face à face
export const seats = (cx: number, cz: number) => [-1.5, 0, 1.5].flatMap((dx) => [-1, 1].map((s) => [cx + dx * 0.6, 0, cz + s * 0.85] as V3)).slice(0, 4);

const WHITE = new THREE.MeshStandardMaterial({ color: '#e8e6e0', roughness: 0.85, side: THREE.DoubleSide });
const GREY = new THREE.MeshStandardMaterial({ color: '#9aa0a6', roughness: 0.6 });
const DARK = new THREE.MeshStandardMaterial({ color: '#2a2e33', roughness: 0.5 });
const WOOD = new THREE.MeshStandardMaterial({ color: '#c9a77a', roughness: 0.55 });
const BLUE = new THREE.MeshStandardMaterial({ color: '#3b5f86', roughness: 0.7 });
const GLASS = new THREE.MeshPhysicalMaterial({ color: '#cfe6f5', transmission: 0, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1 });
const SCREEN = new THREE.MeshStandardMaterial({ color: '#0e1a28', emissive: '#6fb6ff', emissiveIntensity: 0.9 });

// Moquette en dalles, plafond en dalles
const tiles = (key: string, base: string, line: string, n: number) => {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d')!;
  const r = rand(key.length * 7);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.06})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
  g.strokeStyle = line; g.lineWidth = 3;
  for (let k = 0; k <= 256; k += 256 / n) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 256); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(256, k); g.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Fenêtres d'immeuble (façade la nuit ou le jour)
const facadeTex = (lit: boolean) => {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 256;
  const g = c.getContext('2d')!;
  const r = rand(lit ? 3 : 4);
  g.fillStyle = lit ? '#1c2434' : '#8fa6bc';
  g.fillRect(0, 0, 128, 256);
  for (let y = 6; y < 256; y += 16) for (let x = 6; x < 128; x += 16) {
    const on = r() < (lit ? 0.55 : 0.2);
    g.fillStyle = lit ? (on ? '#ffd98a' : '#2a3448') : (on ? '#e8f2ff' : '#6f8aa4');
    g.fillRect(x, y, 10, 11);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// La ville derrière la baie : centaines d'immeubles instanciés, tour de Tokyo au loin
export const Tokyo: React.FC<{ heure: Heure; x0?: number }> = ({ heure, x0 = 26 }) => {
  const lit = heure !== 'jour';
  const mat = useMemo(() => {
    const t = facadeTex(lit);
    t.repeat.set(1, 3);
    return new THREE.MeshStandardMaterial({ map: t, emissiveMap: lit ? t : null, emissive: lit ? '#ffffff' : '#000000', emissiveIntensity: lit ? 1.1 : 0, roughness: 0.6 });
  }, [lit]);
  const mats = useMemo(() => {
    const r = rand(17);
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < 420; i++) {
      const x = x0 + r() * 420, z = -260 + r() * 520;
      const h = 15 + r() * r() * 140;
      out.push(new THREE.Matrix4().compose(new THREE.Vector3(x, h / 2 - 30, z), new THREE.Quaternion(), new THREE.Vector3(10 + r() * 14, h, 10 + r() * 14)));
    }
    return out;
  }, [x0]);
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const red = heure === 'jour' ? '#d8452e' : '#ff6a3a';
  return (
    <group>
      <Instanced geo={box} mat={mat} mats={mats} />
      {/* sol de la ville (rues) sous les immeubles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x0 + 210, -30, 0]}><planeGeometry args={[900, 900]} /><meshStandardMaterial color={lit ? '#1a1e28' : '#6a7480'} emissive={lit ? '#3a2a1a' : '#000'} emissiveIntensity={lit ? 0.6 : 0} roughness={1} /></mesh>
      {/* tour rouge et blanche à l'horizon */}
      <group position={[x0 + 230, -30, 60]}>
        <mesh position={[0, 80, 0]}><coneGeometry args={[22, 160, 4]} /><meshStandardMaterial color={red} emissive={lit ? red : '#000'} emissiveIntensity={lit ? 0.8 : 0} wireframe /></mesh>
        <mesh position={[0, 90, 0]}><boxGeometry args={[10, 4, 10]} /><meshStandardMaterial color="#f2f2f2" emissive={lit ? '#ffeec8' : '#000'} emissiveIntensity={lit ? 1 : 0} /></mesh>
      </group>
    </group>
  );
};

// Porte à hublot : panneau extrudé avec un trou rond vitré ; `open` (0 → 1) la fait pivoter
const Door: React.FC<{ open: number; plate: 'salle' | 'carriere' | 'oidashi'; plateK?: number }> = ({ open, plate }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(0.92, 0); s.lineTo(0.92, 2.1); s.lineTo(0, 2.1); s.lineTo(0, 0);
    const hole = new THREE.Path();
    hole.absarc(0.46, 1.45, 0.2, 0, Math.PI * 2, true);
    s.holes.push(hole);
    return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
  }, []);
  const plateTex = useMemo(() => {
    if (plate === 'carriere') return textTex('plate-carriere', 1024, 256, '#f4f1ea', [{ text: 'SALLE DE CONCEPTION', size: 96, y: 92 }, { text: 'DE CARRIÈRE', size: 96, y: 186 }], '#2a2e33');
    if (plate === 'oidashi') return textTex('plate-oidashi', 1024, 256, '#f4f1ea', [{ text: '追い出し部屋', size: 150, y: 132, font: '"Hiragino Sans", sans-serif' }], '#2a2e33');
    return textTex('plate-salle', 1024, 256, '#f4f1ea', [{ text: 'SALLE 4B', size: 140, y: 132 }], '#2a2e33');
  }, [plate]);
  return (
    <group>
      {/* la porte pivote autour de son bord côté z négatif ; elle s'ouvre vers le couloir */}
      <group position={[0, 0, -0.46]} rotation={[0, -open * 1.4, 0]}>
        <mesh geometry={geo} rotation={[0, Math.PI / 2, 0]} position={[0.02, 0, 0.92]}><meshStandardMaterial color="#7d8792" metalness={0.4} roughness={0.45} /></mesh>
        <mesh position={[0.05, 1.45, 0.46]} rotation={[0, Math.PI / 2, 0]} material={GLASS}><circleGeometry args={[0.2, 32]} /></mesh>
        <mesh position={[0.08, 1.45, 0.46]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.2, 0.025, 8, 32]} /><meshStandardMaterial color="#c8ced4" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0.1, 1.0, 0.82]}><boxGeometry args={[0.05, 0.04, 0.18]} /><meshStandardMaterial color="#d8dde2" metalness={0.9} roughness={0.2} /></mesh>
      </group>
      {/* plaque à côté de la porte, côté couloir */}
      <mesh position={[0.03, 1.55, -0.95]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={plate === 'carriere' ? [0.9, 0.24] : [0.6, 0.16]} />
        <meshStandardMaterial map={plateTex} roughness={0.5} />
      </mesh>
    </group>
  );
};

// Horloge murale : aiguilles qui tournent (vitesse x pour le temps qui passe)
export const Horloge: React.FC<{ frame: number; speed?: number }> = ({ frame, speed = 1 }) => {
  const m = (frame / 30) * speed * Math.PI * 2 / 60;
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.24, 0.24, 0.05, 40]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.24, 0.025, 8, 40]} /><meshStandardMaterial color="#2a2e33" /></mesh>
      {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[Math.sin((i / 12) * Math.PI * 2) * 0.19, Math.cos((i / 12) * Math.PI * 2) * 0.19, 0.03]}><boxGeometry args={[0.012, 0.03, 0.01]} /><meshBasicMaterial color="#2a2e33" /></mesh>)}
      <group position={[0, 0, 0.035]} rotation={[0, 0, -m]}><mesh position={[0, 0.08, 0]}><boxGeometry args={[0.016, 0.17, 0.01]} /><meshBasicMaterial color="#2a2e33" /></mesh></group>
      <group position={[0, 0, 0.04]} rotation={[0, 0, -m / 12]}><mesh position={[0, 0.055, 0]}><boxGeometry args={[0.024, 0.12, 0.01]} /><meshBasicMaterial color="#2a2e33" /></mesh></group>
      <mesh position={[0, 0, 0.045]}><circleGeometry args={[0.015, 12]} /><meshBasicMaterial color="#c0302a" /></mesh>
    </group>
  );
};

// Calendrier mural (mois / année)
const Calendrier: React.FC<{ mois: string; annee: string }> = ({ mois, annee }) => {
  const tex = useMemo(() => textTex(`cal-${mois}-${annee}`, 256, 320, '#f4f1ea', [{ text: mois, size: 44, y: 40, color: '#f4f1ea' }, { text: annee, size: 92, y: 190 }], '#2a2e33'), [mois, annee]);
  return (
    <group>
      <mesh position={[0, 0.17, 0.003]}><planeGeometry args={[0.36, 0.1]} /><meshBasicMaterial color="#c0302a" /></mesh>
      <mesh><planeGeometry args={[0.36, 0.45]} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh>
    </group>
  );
};

// Store vénitien : lames horizontales, lumière qui passe entre elles
const Store: React.FC<{ w: number; h: number; heure: Heure }> = ({ w, h, heure }) => (
  <group>
    <mesh position={[-0.02, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial color={heure === 'jour' ? '#fff4dc' : heure === 'soir' ? '#ffb070' : '#2a3a6a'} />
    </mesh>
    {Array.from({ length: Math.floor(h / 0.06) }, (_, i) => (
      <mesh key={i} position={[0.02, -h / 2 + 0.03 + i * 0.06, 0]} rotation={[0, 0, 0.35]}><boxGeometry args={[0.005, 0.045, w]} /><meshStandardMaterial color="#d8d4cc" roughness={0.6} /></mesh>
    ))}
  </group>
);

// Mobilier de l'open space (instancié) et postes de travail
const Postes: React.FC<{ empty?: [number, number][] }> = () => {
  const geos = useMemo(() => ({
    top: new THREE.BoxGeometry(1.4, 0.04, 0.78),
    leg: new THREE.BoxGeometry(0.04, 0.72, 0.7),
    panel: new THREE.BoxGeometry(2.9, 0.42, 0.04),
    mon: new THREE.BoxGeometry(0.58, 0.36, 0.03),
    scr: new THREE.PlaneGeometry(0.54, 0.32),
    seat: new THREE.BoxGeometry(0.5, 0.08, 0.5),
    back: new THREE.BoxGeometry(0.5, 0.55, 0.06),
    paper: new THREE.BoxGeometry(0.3, 0.04, 0.22),
  }), []);
  const m = useMemo(() => {
    const top: THREE.Matrix4[] = [], leg: THREE.Matrix4[] = [], panel: THREE.Matrix4[] = [], mon: THREE.Matrix4[] = [], scr: THREE.Matrix4[] = [], seat: THREE.Matrix4[] = [], back: THREE.Matrix4[] = [], paper: THREE.Matrix4[] = [];
    const r = rand(9);
    for (const [cx, cz] of ISLANDS) {
      panel.push(place(cx, 0.95, cz));
      for (const dx of [-0.72, 0.72]) for (const s of [-1, 1]) {
        const x = cx + dx, z = cz + s * 0.42;
        top.push(place(x, 0.74, z));
        leg.push(place(x - 0.66, 0.37, z), place(x + 0.66, 0.37, z));
        mon.push(place(x, 0.98, cz + s * 0.12));
        scr.push(new THREE.Matrix4().compose(new THREE.Vector3(x, 0.98, cz + s * 0.142), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s > 0 ? 0 : Math.PI, 0)), new THREE.Vector3(1, 1, 1)));
        seat.push(place(x, 0.48, z + s * 0.7));
        back.push(place(x, 0.8, z + s * 0.97));
        if (r() < 0.6) paper.push(place(x + (r() - 0.5) * 0.8, 0.78, z + s * 0.15, r()));
      }
    }
    return { top, leg, panel, mon, scr, seat, back, paper };
  }, []);
  return (
    <group>
      <Instanced geo={geos.top} mat={WOOD} mats={m.top} shadow />
      <Instanced geo={geos.leg} mat={GREY} mats={m.leg} />
      <Instanced geo={geos.panel} mat={BLUE} mats={m.panel} />
      <Instanced geo={geos.mon} mat={DARK} mats={m.mon} />
      <Instanced geo={geos.scr} mat={SCREEN} mats={m.scr} />
      <Instanced geo={geos.seat} mat={DARK} mats={m.seat} />
      <Instanced geo={geos.back} mat={DARK} mats={m.back} />
      <Instanced geo={geos.paper} mat={WHITE} mats={m.paper} />
    </group>
  );
};

// Plantes en pot (taches de vert)
const Plante: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.22, 0.17, 0.5, 16]} /><meshStandardMaterial color="#e8e6e0" /></mesh>
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.sin(i * 1.3) * 0.15, 0.8 + i * 0.12, Math.cos(i * 1.3) * 0.15]}><icosahedronGeometry args={[0.28, 1]} /><meshStandardMaterial color={i % 2 ? '#3f8a44' : '#4fa04e'} flatShading /></mesh>)}
  </group>
);

export type SiegeProps = {
  heure?: Heure;
  frame: number;
  door?: number; // ouverture de la porte de la pièce (0 → 1)
  plate?: 'salle' | 'carriere' | 'oidashi';
  roomItems?: ('journal' | 'pc' | 'livre' | 'rapport' | 'tasse' | 'carton')[];
  clockSpeed?: number;
  cal?: [string, string];
  flicker?: boolean;
  lightsOff?: boolean;
};

export const Siege: React.FC<SiegeProps> = ({ heure = 'jour', frame, door = 0, plate = 'salle', roomItems = [], clockSpeed = 1, cal = ['OCT.', '2010'], flicker = false, lightsOff = false }) => {
  const mats = useMemo(() => {
    const carpet = tiles('carpet', '#5d6a78', 'rgba(0,0,0,0.12)', 4); carpet.repeat.set(11, 11);
    const ceil = tiles('ceil', '#eceae4', 'rgba(0,0,0,0.18)', 4); ceil.repeat.set(11, 11);
    const roomFloor = tiles('room', '#8a8e92', 'rgba(0,0,0,0.15)', 4); roomFloor.repeat.set(2, 2.5);
    return {
      carpet: new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.95 }),
      ceil: new THREE.MeshStandardMaterial({ map: ceil, roughness: 0.9 }),
      roomFloor: new THREE.MeshStandardMaterial({ map: roomFloor, roughness: 0.9 }),
      roomWall: new THREE.MeshStandardMaterial({ color: '#a9b2ad', roughness: 0.9, side: THREE.DoubleSide }),
      panelLight: new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#f4f8ff', emissiveIntensity: lightsOff ? 0.1 : 1.6 }),
      board: new THREE.MeshStandardMaterial({ map: textTex('tableau', 512, 320, '#ffffff', [{ text: 'OBJECTIFS T3', size: 46, y: 50, color: '#2a4f86' }, { text: '↗ +12 %', size: 70, y: 170, color: '#2e8a4a' }, { text: 'Réunion lundi 9 h', size: 34, y: 270, color: '#c0302a', weight: 700 }]) }),
    };
  }, [lightsOff]);
  const tubeOn = !flicker || Math.sin(frame * 1.7) * Math.sin(frame * 0.37) > -0.6;
  const sky = heure === 'jour' ? ['#5c9bd8', '#a9cdee', '#e8f0f6'] : heure === 'soir' ? ['#3a3f7a', '#e0786a', '#ffc98a'] : ['#050a1e', '#101a3a', '#28305a'];
  return (
    <group>
      <Ciel top={sky[0]} mid={sky[1]} horizon={sky[2]} id={`tokyo-${heure}`} />
      <Tokyo heure={heure} />
      <hemisphereLight args={[heure === 'jour' ? '#eef4ff' : heure === 'soir' ? '#ffc89a' : '#4a5a9a', '#3a3530', heure === 'nuit' ? 0.35 : 0.8]} />
      {heure === 'jour' && <directionalLight position={[40, 30, -10]} intensity={2.4} color="#fff6e6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} />}
      {heure === 'soir' && <directionalLight position={[40, 8, 10]} intensity={3} color="#ff9a5a" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} />}
      {/* sol, plafond, panneaux lumineux de l'open space */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, 0, -5]} material={mats.carpet} receiveShadow><planeGeometry args={[22, 22]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[1, 3, -5]} material={mats.ceil}><planeGeometry args={[22, 22]} /></mesh>
      {ISLANDS.map(([x, z]) => <mesh key={`p${x}${z}`} rotation={[Math.PI / 2, 0, 0]} position={[x, 2.99, z]} material={mats.panelLight}><planeGeometry args={[1.2, 0.6]} /></mesh>)}
      {!lightsOff && [[-1.5, -8], [7.5, -8], [-1.5, 0], [7.5, 0]].map(([x, z]) => <pointLight key={`l${x}${z}`} position={[x, 2.7, z]} intensity={heure === 'nuit' ? 3 : 5} distance={10} decay={2} color="#f4f8ff" />)}
      <Postes />
      {/* baie vitrée */}
      {Array.from({ length: 12 }, (_, i) => <mesh key={`m${i}`} position={[12, 1.5, -16 + i * 2]}><boxGeometry args={[0.12, 3, 0.1]} /><meshStandardMaterial color="#3a3f46" metalness={0.5} /></mesh>)}
      <mesh position={[12, 1.5, -5]} rotation={[0, -Math.PI / 2, 0]} material={GLASS}><planeGeometry args={[22, 3]} /></mesh>
      <mesh position={[12, 0.05, -5]}><boxGeometry args={[0.3, 0.1, 22]} /><meshStandardMaterial color="#3a3f46" /></mesh>
      {/* murs : fond (z = -16), entrée (z = 6), mur du couloir (x = -10) */}
      <mesh position={[1, 1.5, -16]} material={WHITE}><planeGeometry args={[22, 3]} /></mesh>
      <mesh position={[1, 1.5, 6]} rotation={[0, Math.PI, 0]} material={WHITE}><planeGeometry args={[22, 3]} /></mesh>
      <mesh position={[-10, 1.5, -5]} rotation={[0, Math.PI / 2, 0]} material={WHITE}><planeGeometry args={[22, 3]} /></mesh>
      <mesh position={[-9.98, 1.6, -11]} rotation={[0, Math.PI / 2, 0]} material={mats.board}><planeGeometry args={[1.6, 1]} /></mesh>
      {[[-9.2, 0, 4.8], [11.2, 0, -15.2], [11.2, 0, 5.2], [-9.2, 0, -15.2]].map((p, i) => <Plante key={i} at={p as V3} />)}
      {[-4, 4].map((x) => [-10, -2].map((z) => <mesh key={`c${x}${z}`} position={[x + 0.25, 1.5, z]}><boxGeometry args={[0.5, 3, 0.5]} /><meshStandardMaterial color="#d8d6d0" /></mesh>))}

      {/* couloir : mur côté pièce (x = -12) percé de la porte, plafond, néons */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-11, 0.002, -5]} receiveShadow><planeGeometry args={[2, 22]} /><meshStandardMaterial color="#7d858c" roughness={0.6} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[-11, 2.8, -5]} material={mats.ceil}><planeGeometry args={[2, 22]} /></mesh>
      {[-12, -6, 0, 4].map((z) => <mesh key={`n${z}`} position={[-11, 2.78, z]}><boxGeometry args={[0.18, 0.04, 1.2]} /><meshStandardMaterial color="#fff" emissive="#f4f8ff" emissiveIntensity={1.4} /></mesh>)}
      {[-12, 0].map((z) => <pointLight key={`cl${z}`} position={[-11, 2.5, z]} intensity={3} distance={8} decay={2} color="#f4f8ff" />)}
      <mesh position={[-12, 1.5, -9.23]} rotation={[0, Math.PI / 2, 0]} material={mats.roomWall}><planeGeometry args={[13.54, 3]} /></mesh>
      <mesh position={[-12, 1.5, 2.23]} rotation={[0, Math.PI / 2, 0]} material={mats.roomWall}><planeGeometry args={[7.54, 3]} /></mesh>
      <mesh position={[-12, 2.55, -2]} rotation={[0, Math.PI / 2, 0]} material={mats.roomWall}><planeGeometry args={[0.92, 0.9]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[-11.98, 1.05, -2 + s * 0.49]}><boxGeometry args={[0.06, 2.1, 0.05]} /><meshStandardMaterial color="#5a6066" /></mesh>)}
      <group position={ROOM_DOOR}><Door open={door} plate={plate} /></group>

      {/* la petite pièce */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-15, 0.001, -2]} material={mats.roomFloor} receiveShadow><planeGeometry args={[6, 5]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[-15, 2.8, -2]} material={mats.roomWall}><planeGeometry args={[6, 5]} /></mesh>
      <mesh position={[-15, 1.4, 0.5]} rotation={[0, Math.PI, 0]} material={mats.roomWall}><planeGeometry args={[6, 2.8]} /></mesh>
      <mesh position={[-15, 1.4, -4.5]} material={mats.roomWall}><planeGeometry args={[6, 2.8]} /></mesh>
      {/* mur du fond (x = -18) avec la fenêtre à stores */}
      {[-3.8, -0.2].map((zc) => <mesh key={zc} position={[-18, 1.4, zc]} rotation={[0, Math.PI / 2, 0]} material={mats.roomWall}><planeGeometry args={[1.4, 2.8]} /></mesh>)}
      <mesh position={[-18, 0.45, -2]} rotation={[0, Math.PI / 2, 0]} material={mats.roomWall}><planeGeometry args={[2.2, 0.9]} /></mesh>
      <mesh position={[-18, 2.55, -2]} rotation={[0, Math.PI / 2, 0]} material={mats.roomWall}><planeGeometry args={[2.2, 0.5]} /></mesh>
      <group position={[-17.97, 1.6, -2]}><Store w={2.2} h={1.4} heure={heure} /></group>
      <pointLight position={[-17.4, 1.7, -2]} intensity={heure === 'nuit' ? 0.6 : 3} distance={4} decay={2} color={heure === 'jour' ? '#fff4dc' : heure === 'soir' ? '#ffa060' : '#6a7aff'} />
      {/* néon de la pièce (peut grésiller) */}
      <mesh position={[-15, 2.76, -2]}><boxGeometry args={[1.2, 0.05, 0.14]} /><meshStandardMaterial color="#fff" emissive="#eef6ff" emissiveIntensity={tubeOn && !lightsOff ? 1.8 : 0.05} /></mesh>
      {tubeOn && !lightsOff && <pointLight position={[-15, 2.5, -2]} intensity={heure === 'soir' ? 1.4 : 3.2} distance={6} decay={2} color="#eef4ff" castShadow />}
      <group position={[-15.6, 2.1, 0.48]} rotation={[0, Math.PI, 0]}><Horloge frame={frame} speed={clockSpeed} /></group>
      <group position={[-17.0, 1.6, 0.48]} rotation={[0, Math.PI, 0]}><Calendrier mois={cal[0]} annee={cal[1]} /></group>
      {/* bureau seul, chaise */}
      <group position={ROOM_DESK}>
        <mesh position={[0, 0.74, 0]} material={WOOD} castShadow receiveShadow><boxGeometry args={[0.8, 0.04, 1.4]} /></mesh>
        {[[-0.36, -0.66], [-0.36, 0.66], [0.36, -0.66], [0.36, 0.66]].map(([x, z], i) => <mesh key={i} position={[x, 0.37, z]} material={GREY}><boxGeometry args={[0.04, 0.72, 0.04]} /></mesh>)}
        <mesh position={[-0.55, 0.48, 0]} material={DARK}><boxGeometry args={[0.5, 0.08, 0.5]} /></mesh>
        {roomItems.includes('pc') && <group position={[0.15, 0.95, 0]} rotation={[0, -Math.PI / 2, 0]}><mesh material={DARK}><boxGeometry args={[0.58, 0.36, 0.03]} /></mesh><mesh position={[0, 0, -0.018]} rotation={[0, Math.PI, 0]} material={SCREEN}><planeGeometry args={[0.54, 0.32]} /></mesh></group>}
        {roomItems.includes('livre') && <mesh position={[-0.05, 0.8, 0.25]} rotation={[0, 0.3, 0]}><boxGeometry args={[0.3, 0.08, 0.22]} /><meshStandardMaterial color="#2f6b4a" /></mesh>}
        {roomItems.includes('rapport') && <mesh position={[-0.05, 0.765, -0.2]} rotation={[0, -0.2, 0]} material={WHITE}><boxGeometry args={[0.3, 0.01, 0.21]} /></mesh>}
        {roomItems.includes('tasse') && <mesh position={[0.2, 0.81, -0.5]}><cylinderGeometry args={[0.045, 0.04, 0.1, 16]} /><meshStandardMaterial color="#f4f1ea" /></mesh>}
        {roomItems.includes('carton') && <mesh position={[0.05, 0.92, 0.35]}><boxGeometry args={[0.4, 0.32, 0.32]} /><meshStandardMaterial color="#b8925a" roughness={0.9} /></mesh>}
      </group>
    </group>
  );
};
