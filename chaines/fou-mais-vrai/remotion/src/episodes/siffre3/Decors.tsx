import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, place } from '../../three/Instanced';
import { grassTex, rand, skyTex, stoneTex } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Cable, Caisse, Lampe, PHONE_TOP, Table, Telephone, Tente } from './objets';

// Décors de l'épisode 8 (Michel Siffre, 1962). Unités : mètres.
// - Grotte : le fond du gouffre de Scarasson. Glacier (sol de glace), voûte de roche, stalactites de
//   glace, tente rouge, lampe, téléphone de campagne sur sa caisse, câble qui remonte dans le noir.
//   Michel se tient en MI ; téléphone en PHONE ; tente en TENTE (entrée vers +z).
// - Camp : l'entrée du gouffre en montagne (jour ou nuit) : table de l'équipe, téléphone, tableau des
//   relevés (ses couchers qui se décalent), tente, montagnes enneigées.
// - Coupe : la montagne tranchée (vue en coupe dessinée sur un plan z = 0) : puits, salle, glacier.

export const MI: V3 = [0, 0, 0.3];
export const CRATE: V3 = [0.6, 0, 0.25];
export const PHONE: V3 = [0.6, 0.42, 0.25];
export const PHONE_BELLS: V3 = [PHONE[0], PHONE[1] + PHONE_TOP, PHONE[2]];
export const TENTE: V3 = [-1.35, 0, -0.9];
export const LAMP: V3 = [-0.45, 0, 0.55];
export const CAL: V3 = [-0.4, 0.55, -1.36];

const roughSphere = (seed: number, amp: number) => {
  const g = new THREE.SphereGeometry(1, 64, 40);
  const r = rand(seed);
  const p = g.attributes.position as THREE.BufferAttribute;
  const ph = [r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = Math.sin(x * 5 + ph[0]) * Math.cos(y * 6 + ph[1]) + Math.sin(z * 7 + ph[2]) * 0.6 + Math.sin((x + z) * 13) * 0.25;
    const k = 1 + n * amp;
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  return g;
};

export type GrotteProps = { frame: number; ring?: number; lamp?: number; handset?: boolean; tent?: boolean };

export const Grotte: React.FC<GrotteProps> = ({ frame, ring = 0, lamp = 1, handset = true, tent = true }) => {
  const mats = useMemo(() => {
    const st = stoneTex('roche-gouffre', [96, 88, 82]).clone(); st.needsUpdate = true; st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(6, 4);
    return {
      rock: new THREE.MeshStandardMaterial({ map: st, color: '#8a8288', roughness: 0.95, side: THREE.BackSide }),
      rockF: new THREE.MeshStandardMaterial({ map: st, color: '#7a7480', roughness: 0.95 }),
      ice: new THREE.MeshStandardMaterial({ color: '#bfe0f0', roughness: 0.18, metalness: 0.05, emissive: '#203a50', emissiveIntensity: 0.35 }),
      iceBlock: new THREE.MeshStandardMaterial({ color: '#a8d8f0', roughness: 0.1, transparent: true, opacity: 0.85, emissive: '#2a5a80', emissiveIntensity: 0.4 }),
      puddle: new THREE.MeshStandardMaterial({ color: '#5a7a90', roughness: 0.02, metalness: 0.3 }),
    };
  }, []);
  const vault = useMemo(() => roughSphere(5, 0.08), []);
  const boulder = useMemo(() => roughSphere(9, 0.18), []);
  const coneG = useMemo(() => new THREE.ConeGeometry(1, 1, 7), []);
  const stal = useMemo(() => {
    const r = rand(17);
    const m: THREE.Matrix4[] = [];
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2, d = 1.2 + r() * 5;
      const x = Math.cos(a) * d, z = -1 + Math.sin(a) * d * 0.9;
      if (z > 2.6) continue;
      const len = 0.2 + r() * 0.9;
      const m4 = place(x, 4.6 - len / 2 - (d > 4 ? (d - 4) * 0.8 : 0), z, r() * 3, 0.05 + r() * 0.07, len, 0.05 + r() * 0.07);
      m4.multiply(new THREE.Matrix4().makeRotationX(Math.PI));
      m.push(m4);
    }
    return m;
  }, []);
  const icicles = useMemo(() => {
    const r = rand(23);
    const m: THREE.Matrix4[] = [];
    for (let i = 0; i < 40; i++) {
      const a = r() * Math.PI * 2, d = 3 + r() * 3;
      const x = Math.cos(a) * d, z = -1.5 + Math.sin(a) * d * 0.8;
      if (z > 1.5) continue;
      const h = 0.3 + r() * 1.4;
      m.push(place(x, h / 2, z, r() * 3, 0.15 + r() * 0.3, h, 0.15 + r() * 0.3));
    }
    return m;
  }, []);
  return (
    <group>
      <color attach="background" args={['#05070c']} />
      <fog attach="fog" args={['#070a12', 5, 14]} />
      <hemisphereLight args={['#4a6a9a', '#0a0e16', 0.35]} />
      <directionalLight position={[3, 5, 4]} intensity={0.25} color="#8ab0ff" />
      {/* voûte et parois */}
      <mesh geometry={vault} position={[0, 1.2, -1]} scale={[7, 4.2, 6.5]} material={mats.rock} receiveShadow />
      <mesh geometry={boulder} position={[-3.2, 0.3, -2.8]} scale={[1.4, 1.1, 1.2]} material={mats.rockF} castShadow receiveShadow />
      <mesh geometry={boulder} position={[3.0, 0.2, -3.2]} scale={[1.6, 1.3, 1.3]} material={mats.rockF} castShadow receiveShadow />
      <mesh geometry={boulder} position={[2.6, 0.0, 1.0]} scale={[0.7, 0.5, 0.6]} material={mats.rockF} castShadow receiveShadow />
      {/* glacier */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} material={mats.ice} receiveShadow><circleGeometry args={[9, 48]} /></mesh>
      <Instanced geo={coneG} mat={mats.iceBlock} mats={icicles} shadow />
      <Instanced geo={coneG} mat={mats.iceBlock} mats={stal} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.15, 0.004, 0.75]} material={mats.puddle}><circleGeometry args={[0.35, 24]} /></mesh>
      {/* le camp */}
      {tent && <Tente at={TENTE} ry={0.35} />}
      <Caisse at={CRATE} />
      <Telephone at={PHONE} ry={-0.25} ring={ring} frame={frame} handset={handset} />
      <Lampe at={LAMP} on={lamp} />
      <Cable a={[PHONE[0] + 0.05, PHONE[1] + 0.1, PHONE[2] - 0.08]} b={[1.6, 1.2, -1.8]} sag={0.2} />
      <Cable a={[1.6, 1.2, -1.8]} b={[2.6, 4.2, -3.5]} sag={0.1} n={6} />
      <Caisse at={[-0.4, 0, -1.4]} s={0.36} ry={0.4} />
      <Caisse at={[-0.05, 0, -1.6]} s={0.3} ry={-0.2} />
    </group>
  );
};

// ---------- le camp de l'équipe, à l'entrée du gouffre
export const TABLE: V3 = [0.3, 0, 0];
export const PHONE_UP: V3 = [0.65, 0.74, 0.02];
export const ENTREE: V3 = [-1.8, 0, -3.2];
export const TABLEAU: V3 = [-0.95, 0, -0.35];
export const TABLEAU_C: V3 = [TABLEAU[0], 1.25, TABLEAU[2] + 0.03];

// Tableau des relevés : une ligne par jour, la barre de sommeil glisse vers la droite (couchers plus tardifs)
const tableauTex = () => {
  const w = 900, h = 760;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = '#f6f1e2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#1a1a1a'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = '#1a1a1a'; g.font = '900 64px Nunito, sans-serif'; g.textAlign = 'center';
  g.fillText('SOMMEIL DE MICHEL', w / 2, 82);
  g.font = '800 32px Nunito, sans-serif';
  const x0 = 150, x1 = w - 40;
  ['20 h', '0 h', '4 h', '8 h', '12 h'].forEach((t, i) => {
    const x = x0 + ((x1 - x0) * i) / 4;
    g.fillStyle = '#6a6a6a'; g.fillText(t, x, 136);
    g.strokeStyle = '#d8d0bc'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 150); g.lineTo(x, h - 30); g.stroke();
  });
  const rows = 12;
  for (let i = 0; i < rows; i++) {
    const y = 172 + i * 46;
    g.fillStyle = '#3a3a3a'; g.textAlign = 'right'; g.font = '800 30px Nunito, sans-serif';
    g.fillText(`J ${i * 4 + 1}`, x0 - 18, y + 30);
    const start = 22 + i * 0.5 * 4 * 0.5; // heures (décalage ~ 30 min par jour, un jour sur quatre affiché… à l'échelle)
    const sx = x0 + ((start - 20) / 16) * (x1 - x0);
    g.fillStyle = '#2a5ab0';
    g.fillRect(sx, y + 6, ((9) / 16) * (x1 - x0), 30);
  }
  // flèche du décalage
  g.strokeStyle = '#d0302a'; g.lineWidth = 12; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0 + 70, 200); g.lineTo(x0 + 300, h - 70); g.stroke();
  g.beginPath(); g.moveTo(x0 + 300, h - 70); g.lineTo(x0 + 300, h - 125); g.moveTo(x0 + 300, h - 70); g.lineTo(x0 + 250, h - 90); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
let TAB: THREE.Texture | null = null;

export type CampProps = { frame: number; nuit?: boolean; ring?: number; handset?: boolean; tableau?: boolean };
export const Camp: React.FC<CampProps> = ({ frame, nuit = false, ring = 0, handset = true, tableau = false }) => {
  const mats = useMemo(() => {
    const g = grassTex().clone(); g.needsUpdate = true; g.wrapS = g.wrapT = THREE.RepeatWrapping; g.repeat.set(30, 30);
    const st = stoneTex('roche-camp', [150, 140, 128]).clone(); st.needsUpdate = true; st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(3, 2);
    return {
      grass: new THREE.MeshStandardMaterial({ map: g, color: nuit ? '#4a5a7a' : '#a8b884', roughness: 1 }),
      rock: new THREE.MeshStandardMaterial({ map: st, color: nuit ? '#6a7088' : '#b8b0a4', roughness: 0.9 }),
      mount: new THREE.MeshStandardMaterial({ color: nuit ? '#2a3050' : '#7a8498', roughness: 1, flatShading: true }),
      snow: new THREE.MeshStandardMaterial({ color: nuit ? '#9aa8d0' : '#f4f6fa', roughness: 0.8, flatShading: true }),
      hole: new THREE.MeshBasicMaterial({ color: '#050505' }),
      sky: new THREE.MeshBasicMaterial({ map: nuit ? skyTex('ciel-nuit-alpes', '#050a24', '#101a44', '#2a3a6a') : skyTex('ciel-alpes', '#4a8ad0', '#8ab8e8', '#d8e8f0'), side: THREE.BackSide, fog: false }),
      board: new THREE.MeshStandardMaterial({ map: (TAB ??= tableauTex()), roughness: 0.9 }),
      stars: new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }),
    };
  }, [nuit]);
  const rockG = useMemo(() => roughSphere(31, 0.2), []);
  const coneG = useMemo(() => new THREE.ConeGeometry(1, 1, 9), []);
  const peaks = useMemo(() => {
    const r = rand(41);
    const out: { p: V3; s: [number, number, number] }[] = [];
    for (let i = 0; i < 14; i++) out.push({ p: [-60 + i * 9 + r() * 6, 0, -45 - r() * 25], s: [8 + r() * 6, 14 + r() * 14, 8 + r() * 6] });
    return out;
  }, []);
  const starM = useMemo(() => {
    const r = rand(5);
    const m: THREE.Matrix4[] = [];
    for (let i = 0; i < 260; i++) { const a = r() * Math.PI * 2, e = 0.15 + r() * 1.2; m.push(place(Math.cos(a) * Math.cos(e) * 300, Math.sin(e) * 300, Math.sin(a) * Math.cos(e) * 300, 0, 0.5 + r() * 0.8)); }
    return m;
  }, []);
  const sphG = useMemo(() => new THREE.SphereGeometry(1, 6, 4), []);
  return (
    <group>
      <fog attach="fog" args={[nuit ? '#101a3a' : '#c8d8e8', 25, 120]} />
      <hemisphereLight args={nuit ? ['#5a70c0', '#101020', 0.7] : ['#e6eef8', '#6a6a50', 1.0]} />
      <directionalLight position={nuit ? [-8, 12, 6] : [6, 12, 8]} intensity={nuit ? 0.9 : 1.8} color={nuit ? '#9ab0ff' : '#fff4e0'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
      <mesh material={mats.sky}><sphereGeometry args={[400, 32, 16]} /></mesh>
      {nuit && <Instanced geo={sphG} mat={mats.stars} mats={starM} />}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} material={mats.grass} receiveShadow><planeGeometry args={[160, 160]} /></mesh>
      {peaks.map((k, i) => (
        <group key={i} position={k.p}>
          <mesh position={[0, k.s[1] / 2, 0]} scale={k.s} material={mats.mount}><primitive object={coneG} attach="geometry" /></mesh>
          <mesh position={[0, k.s[1] * 0.83, 0]} scale={[k.s[0] * 0.34, k.s[1] * 0.34, k.s[2] * 0.34]} material={mats.snow}><primitive object={coneG} attach="geometry" /></mesh>
        </group>
      ))}
      {/* la roche de l'entrée du gouffre, avec sa bouche noire */}
      <mesh geometry={rockG} position={[ENTREE[0], 0.4, ENTREE[2] - 0.6]} scale={[2.6, 2.0, 1.6]} material={mats.rock} castShadow receiveShadow />
      <mesh position={[ENTREE[0], 0.55, ENTREE[2] + 0.75]} rotation={[-0.25, 0, 0]} scale={[0.75, 0.55, 1]} material={mats.hole}><circleGeometry args={[1, 32]} /></mesh>
      <mesh geometry={rockG} position={[3.2, 0.2, -2.6]} scale={[1.2, 0.8, 1]} material={mats.rock} castShadow receiveShadow />
      <mesh geometry={rockG} position={[-3.6, 0.1, 0.4]} scale={[0.8, 0.5, 0.7]} material={mats.rock} castShadow receiveShadow />
      <Tente at={[2.4, 0, -1.2]} ry={-0.6} w={1.7} h={1.3} d={2.2} />
      {/* la table de l'équipe : téléphone relié au gouffre */}
      <Table at={TABLE} />
      <Telephone at={PHONE_UP} ry={-0.3} ring={ring} frame={frame} handset={handset} />
      <Cable a={[PHONE_UP[0] - 0.05, PHONE_UP[1] + 0.1, PHONE_UP[2] - 0.08]} b={[0.2, 0.02, -0.8]} sag={0.05} n={6} />
      <Cable a={[0.2, 0.02, -0.8]} b={[ENTREE[0] + 0.2, 0.3, ENTREE[2] + 0.75]} sag={-0.02} n={6} />
      {/* tableau des relevés sur chevalet */}
      {tableau && <group position={TABLEAU} rotation={[0, 0.25, 0]}>
        <mesh position={[0, 1.25, 0.0]} material={mats.board}><boxGeometry args={[0.9, 0.76, 0.03]} /></mesh>
        {[-0.35, 0.35].map((x) => <mesh key={x} position={[x, 0.6, -0.12]} rotation={[0.08, 0, 0]}><boxGeometry args={[0.04, 1.3, 0.04]} /><meshStandardMaterial color="#5a3a22" /></mesh>)}
        <mesh position={[0, 0.65, -0.35]} rotation={[-0.45, 0, 0]}><boxGeometry args={[0.04, 1.4, 0.04]} /><meshStandardMaterial color="#5a3a22" /></mesh>
      </group>}
    </group>
  );
};

// ---------- la montagne en coupe (dessinée sur un plan, z = 0) : 1 m du plan = 10 m réels
const CW = 8, CH = 14, CY0 = -12; // le plan couvre x ∈ ±4, y ∈ [-12 ; 2]
export const SALLE: V3 = [0.6, -10.2, 0.05];
export const BOUCHE: V3 = [-0.6, 1.45, 0.05];
const coupeTex = () => {
  const PX = 110;
  const w = CW * PX, h = CH * PX;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  const X = (x: number) => (x + CW / 2) * PX, Y = (y: number) => (2 - y) * PX;
  const r = rand(51);
  // ciel (transparent : la scène dessine le vrai ciel) ; profil de la montagne
  const prof = (x: number) => 0.2 + Math.max(0, 1.6 - Math.abs(x + 0.2) * 0.55) + Math.sin(x * 2.2) * 0.12;
  g.beginPath(); g.moveTo(0, h);
  for (let x = -CW / 2; x <= CW / 2 + 0.01; x += 0.05) g.lineTo(X(x), Y(prof(x)));
  g.lineTo(w, h); g.closePath();
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#8a8478'); gr.addColorStop(0.5, '#6a645c'); gr.addColorStop(1, '#3a3632');
  g.fillStyle = gr; g.fill();
  g.save(); g.clip();
  // strates calcaires
  for (let k = 0; k < 18; k++) {
    const y0 = Y(1 - k * 0.75);
    g.strokeStyle = k % 2 ? 'rgba(40,34,30,0.35)' : 'rgba(200,190,170,0.18)';
    g.lineWidth = 8 + r() * 14;
    g.beginPath();
    for (let x = 0; x <= w; x += 30) g.lineTo(x, y0 + Math.sin(x / 120 + k) * 14 + x * 0.04);
    g.stroke();
  }
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? 20 : 220},${r() > 0.5 ? 20 : 210},${r() > 0.5 ? 20 : 190},0.08)`; g.fillRect(r() * w, r() * h, 4, 4); }
  // neige au sommet, herbe sur les pentes
  g.strokeStyle = '#5a7a3a'; g.lineWidth = 16; g.beginPath();
  for (let x = -CW / 2; x <= CW / 2 + 0.01; x += 0.05) g.lineTo(X(x), Y(prof(x)) + 6);
  g.stroke();
  g.restore();
  // le puits : un boyau qui serpente de la bouche à la salle (transparent : on voit les blocs derrière)
  g.globalCompositeOperation = 'destination-out';
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 0.42 * PX;
  g.beginPath();
  const path: [number, number][] = [[-0.6, 1.8], [-0.6, 0.35], [-0.5, -1.5], [-0.9, -3], [-0.3, -4.6], [-0.7, -6.2], [0.0, -7.8], [-0.3, -9.0], [0.2, -9.8]];
  path.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
  g.stroke();
  // la salle
  g.beginPath(); g.ellipse(X(0.6), Y(-10.3), 1.9 * PX, 0.9 * PX, 0, 0, Math.PI * 2); g.fill();
  g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
let COUPE: THREE.Texture | null = null;

export const Coupe: React.FC<{ frame: number; lamp?: number }> = ({ lamp = 1 }) => {
  const mats = useMemo(() => ({
    face: new THREE.MeshStandardMaterial({ map: (COUPE ??= coupeTex()), transparent: true, alphaTest: 0.5, roughness: 1, emissive: '#3a3028', emissiveIntensity: 0.35 }),
    back: new THREE.MeshStandardMaterial({ color: '#241e1a', roughness: 1 }),
    ice: new THREE.MeshStandardMaterial({ color: '#bfe4f8', roughness: 0.15, emissive: '#3a7ab0', emissiveIntensity: 0.6 }),
    sky: new THREE.MeshBasicMaterial({ map: skyTex('ciel-alpes', '#4a8ad0', '#8ab8e8', '#d8e8f0'), side: THREE.BackSide, fog: false }),
  }), []);
  return (
    <group>
      <hemisphereLight args={['#e6eef8', '#4a4030', 1.1]} />
      <directionalLight position={[4, 10, 8]} intensity={1.4} color="#fff4e0" />
      <mesh material={mats.sky}><sphereGeometry args={[400, 32, 16]} /></mesh>
      <mesh position={[0, CY0 + CH / 2, 0]} material={mats.face}><planeGeometry args={[CW, CH]} /></mesh>
      {/* fond du boyau et de la salle */}
      <mesh position={[0, CY0 + CH / 2 - 1, -0.4]} material={mats.back}><planeGeometry args={[CW, CH]} /></mesh>
      {/* glacier au fond de la salle */}
      <mesh position={[0.6, -10.95, -0.2]} scale={[1.6, 0.3, 0.25]} material={mats.ice}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Tente at={[0.05, -10.8, -0.25]} ry={0} w={0.32} h={0.26} d={0.3} />
      <pointLight position={[0.4, -10.3, 0.4]} intensity={2.5 * lamp} distance={3} decay={1.5} color="#ffbf70" />
      {/* câble du téléphone, le long du boyau */}
      <Cable a={[-0.6, 1.45, -0.1]} b={[-0.5, -1.5, -0.1]} sag={0} n={1} />
      {([[-0.5, -1.5], [-0.9, -3], [-0.3, -4.6], [-0.7, -6.2], [0.0, -7.8], [-0.3, -9.0], [0.2, -9.8], [0.5, -10.6]] as [number, number][]).slice(0, -1).map(([x, y], i, arr) => {
        const n = [[-0.9, -3], [-0.3, -4.6], [-0.7, -6.2], [0.0, -7.8], [-0.3, -9.0], [0.2, -9.8], [0.5, -10.6]][i];
        return <Cable key={i} a={[x, y, -0.1]} b={[n[0], n[1], -0.1]} sag={0} n={1} />;
      })}
      {/* l'équipe en haut : une petite tente au sommet */}
      <Tente at={[0.9, 1.27, -0.2]} ry={-0.4} w={0.45} h={0.36} d={0.5} />
    </group>
  );
};
