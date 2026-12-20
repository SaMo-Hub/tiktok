import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';
import { floorTex, rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';
import { Ciel } from '../jarre3/Ville';
import { Horloge } from '../reveil3/objets';
import { Lustre } from '../lustig3/objets';
import { Assiette, PupitreTimbres, Vitrine } from './objets';

// Décors de l'épisode 28 (le chien qui a retrouvé la Coupe du monde volée, Londres, 1966). Unités : mètres.
// - Hall : salle d'exposition (Methodist Central Hall, « Sport with Stamps », mars 1966) : parquet, murs crème
//   à pilastres, hautes fenêtres cintrées, rangées de pupitres de timbres, vitrine de la Coupe au centre (VITRINE).
//   `coupe` : la Coupe est dans la vitrine ; `rio` : version de nuit (siège de la fédération brésilienne, 1983),
//   vitrine au dos forcé, lumière bleue ; `banniere` : texte du bandeau.
// - Banlieue : rue de banlieue du sud de Londres (Beulah Hill) le long de x : chaussée en z ∈ [2,2 ; 7], trottoir
//   z ∈ [0,4 ; 2,2], haie de troènes taillée au fond du trottoir (face avant en z = HAIE_Z), jardins et maisons
//   jumelées derrière (façades en z = -7), voiture garée en VOITURE, réverbères, boîte aux lettres rouge,
//   commissariat à lanterne bleue en POSTE (`poste`). Ciel de printemps gris-bleu.
// - Interro : salle d'interrogatoire de nuit (murs vert pâle, table en INTERRO_TABLE, lampe suspendue, horloge `heure`).
// - Banquet : salle de banquet (murs rouges, lustres, longue table nappée le long de x en z = TABLE_Z, assiettes,
//   bandeau « CHAMPIONS DU MONDE 1966 »).

export const VITRINE: V3 = [0, 0, -2.2];
export const HAIE_Z = 0.1;
export const PAQUET: V3 = [0.25, 0.13, HAIE_Z + 0.32];
export const SOL = 0.12; // dessus du trottoir
export const VOITURE: V3 = [2.6, 0, 2.95];
export const POSTE_X = 52;
export const INTERRO_TABLE: V3 = [0, 0, -1.2];
export const TABLE_Y = 0.76;
export const TABLE_Z = -1.6;

const plain = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });

// ===== Hall d'exposition
const murTex = (key: string, base: string, line: string) => canvasTex(key, 256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const r = rand(key.length);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.04})`; g.fillRect(r() * 256, r() * 256, 4, 4); }
  g.fillStyle = line; g.fillRect(0, 200, 256, 10);
}, [6, 1]);

export type HallProps = { coupe?: boolean; rio?: boolean; banniere?: string; vitrineGlow?: number; vitrine?: boolean; children?: React.ReactNode };
export const Hall: React.FC<HallProps> = ({ coupe = true, rio = false, banniere = 'SPORT WITH STAMPS · 1966', vitrineGlow = 0, vitrine = true, children }) => {
  const sol = useMemo(() => new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.55, color: rio ? '#8a8a9a' : '#ffffff' }), [rio]);
  const mur = useMemo(() => new THREE.MeshStandardMaterial({ map: murTex(rio ? 'coupe-mur-rio' : 'coupe-mur', rio ? '#C8CCC0' : '#E8DCC0', rio ? '#6A7A6A' : '#8A5A3A'), roughness: 0.95 }), [rio]);
  const pil = useMemo(() => plain(rio ? '#B8BCB0' : '#D8C8A4'), [rio]);
  const vitre = useMemo(() => new THREE.MeshBasicMaterial({ color: rio ? '#2a3a6a' : '#E8F0F4', toneMapped: false }), [rio]);
  const ban = textTex(`coupe-ban-${banniere}`, 1400, 180, rio ? '#1E7A3A' : '#1E2E5A', [{ text: banniere, size: Math.min(110, 2400 / Math.max(10, banniere.length)), y: 96, color: rio ? '#F4D84A' : '#F4EEDC' }], rio ? '#F4D84A' : '#C8A048');
  const W = 12, D = 9, H = 6;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -D / 2 + 3]} material={sol} receiveShadow><planeGeometry args={[W, D + 6]} /></mesh>
      <mesh position={[0, H / 2, -D / 2 - 1]} material={mur} receiveShadow><planeGeometry args={[W, H]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * W / 2, H / 2, 0]} rotation={[0, -k * Math.PI / 2, 0]} material={mur} receiveShadow><planeGeometry args={[D + 6, H]} /></mesh>)}
      {/* pilastres et fenêtres cintrées du mur du fond */}
      {[-4.5, -1.5, 1.5, 4.5].map((x) => <mesh key={x} position={[x, H / 2, -D / 2 - 0.9]} material={pil} castShadow><boxGeometry args={[0.45, H, 0.2]} /></mesh>)}
      {[-3, 3].map((x) => (
        <group key={x} position={[x, 2.6, -D / 2 - 0.98]}>
          <mesh material={vitre}><planeGeometry args={[1.5, 2.6]} /></mesh>
          <mesh position={[0, 1.3, 0]} material={vitre}><circleGeometry args={[0.75, 20, 0, Math.PI]} /></mesh>
          {[-0.37, 0.37].map((dx) => <mesh key={dx} position={[dx, 0.3, 0.01]} material={pil}><boxGeometry args={[0.05, 3.2, 0.02]} /></mesh>)}
          {[-0.4, 0.4].map((dy) => <mesh key={dy} position={[0, dy, 0.01]} material={pil}><boxGeometry args={[1.5, 0.05, 0.02]} /></mesh>)}
        </group>
      ))}
      {/* bandeau */}
      <mesh position={[0, 4.55, -D / 2 - 0.75]}><planeGeometry args={[5.4, 0.7]} /><meshStandardMaterial map={ban} roughness={0.8} /></mesh>
      {/* pupitres de timbres (Londres) ou bureaux (Rio) */}
      {!rio && [[-3.2, -2.6], [3.2, -2.6], [-3.2, -0.2], [3.2, -0.2], [-3.2, 2.2], [3.2, 2.2]].map(([x, z]) => <PupitreTimbres key={`${x}${z}`} at={[x, 0, z]} ry={x < 0 ? Math.PI / 2 : -Math.PI / 2} w={1.8} />)}
      {rio && [[-3.4, -2.4], [3.4, -2.4]].map(([x, z]) => (
        <group key={x} position={[x, 0, z]}>
          <mesh position={[0, 0.74, 0]} material={plain('#5A3A24')} castShadow><boxGeometry args={[1.6, 0.06, 0.8]} /></mesh>
          {[-0.7, 0.7].map((dx) => <mesh key={dx} position={[dx, 0.37, 0]} material={plain('#4A2E1C')}><boxGeometry args={[0.08, 0.74, 0.7]} /></mesh>)}
        </group>
      ))}
      {/* cordons autour de la vitrine (Londres) */}
      {!rio && [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[VITRINE[0] + x, 0, VITRINE[2] + z]}>
          <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.03, 0.03, 0.9, 8]} /><meshStandardMaterial color="#C8A048" metalness={0.8} roughness={0.3} /></mesh>
          <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.14, 0.16, 0.04, 12]} /><meshStandardMaterial color="#C8A048" metalness={0.8} roughness={0.3} /></mesh>
        </group>
      ))}
      {vitrine && <Vitrine at={VITRINE} coupe={coupe} forcee={rio} glow={vitrineGlow} />}
      {/* lumière */}
      {rio ? (
        <group>
          <hemisphereLight args={['#5a6ac8', '#1a1a2a', 0.5]} />
          <directionalLight position={[-3, 5, -6]} intensity={1.2} color="#8aa0ff" castShadow shadow-mapSize={[2048, 2048]} />
          <pointLight position={[1.5, 1.6, 1.2]} intensity={4} distance={6} color="#ffd8a0" />
        </group>
      ) : (
        <group>
          <hemisphereLight args={['#fff4e0', '#8a6a4a', 0.9]} />
          <directionalLight position={[3, 7, 4]} intensity={2.2} color="#fff0d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} />
          <pointLight position={[0, 3.2, VITRINE[2] + 1]} intensity={6} distance={6} color="#fff0d0" />
        </group>
      )}
      {children}
    </group>
  );
};

// ===== Rue de banlieue (Beulah Hill)
const briqueTex = () => canvasTex('coupe-brique', 256, 256, (g) => {
  g.fillStyle = '#C8C0B0'; g.fillRect(0, 0, 256, 256);
  const r = rand(5);
  for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) {
    const t = 130 + r() * 40;
    g.fillStyle = `rgb(${t + 40},${t - 40},${t - 60})`;
    g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14);
  }
}, [3, 2]);
const crepiTex = () => canvasTex('coupe-crepi', 256, 256, (g) => {
  g.fillStyle = '#E4DCC8'; g.fillRect(0, 0, 256, 256);
  const r = rand(8);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${90 + r() * 60},${80 + r() * 50},60,${0.15 + r() * 0.2})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
}, [2, 2]);
const haieTex = () => canvasTex('coupe-haie', 256, 256, (g) => {
  g.fillStyle = '#3E6A2E'; g.fillRect(0, 0, 256, 256);
  const r = rand(11);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = r() < 0.5 ? '#2E5222' : r() < 0.5 ? '#5A8A3A' : '#4A7A30';
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 3 + r() * 4, 2 + r() * 2, r() * 3, 0, 7); g.fill();
  }
}, [8, 1]);
const asphalte = () => canvasTex('coupe-asphalte', 256, 256, (g) => {
  g.fillStyle = '#5A5C60'; g.fillRect(0, 0, 256, 256);
  const r = rand(2);
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? 30 : 120},${r() < 0.5 ? 30 : 120},${r() < 0.5 ? 34 : 124},0.25)`; g.fillRect(r() * 256, r() * 256, 2, 2); }
}, [40, 3]);
const dalles = () => canvasTex('coupe-dalles', 256, 256, (g) => {
  g.fillStyle = '#A8A49C'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#7A766E'; g.lineWidth = 4;
  for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(256, i * 128); g.stroke(); }
}, [40, 1]);

const Maison: React.FC<{ x: number; z: number; mur: THREE.Material; bas: THREE.Material; toit: THREE.Material; fen: THREE.Material; cadre: THREE.Material; porte: string }> = ({ x, z, mur, bas, toit, fen, cadre, porte }) => {
  const W = 6.4, D = 6, H = 5.4;
  const roof = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.3, 0); sh.lineTo(0, 2.6); sh.lineTo(W / 2 + 0.3, 0); sh.lineTo(-W / 2 - 0.3, 0);
    return new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false });
  }, []);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, H * 0.75, -D / 2]} material={mur} castShadow receiveShadow><boxGeometry args={[W, H / 2, D]} /></mesh>
      <mesh position={[0, H * 0.25, -D / 2]} material={bas} castShadow receiveShadow><boxGeometry args={[W, H / 2, D]} /></mesh>
      <mesh geometry={roof} position={[0, H, -D]} material={toit} castShadow />
      {/* bow-windows du rez-de-chaussée et fenêtres de l'étage */}
      {[-1.6, 1.6].map((dx) => (
        <group key={dx}>
          <mesh position={[dx, 1.45, 0.35]} material={bas} castShadow><boxGeometry args={[1.8, 2.0, 0.7]} /></mesh>
          <mesh position={[dx, 1.55, 0.71]} material={fen}><planeGeometry args={[1.5, 1.2]} /></mesh>
          <mesh position={[dx, 1.55, 0.72]} material={cadre}><boxGeometry args={[0.06, 1.2, 0.02]} /></mesh>
          <mesh position={[dx, 4.0, 0.01]} material={fen}><planeGeometry args={[1.3, 1.1]} /></mesh>
          <mesh position={[dx, 4.0, 0.02]} material={cadre}><boxGeometry args={[1.3, 0.06, 0.02]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.05, 0.02]}><planeGeometry args={[1.0, 2.1]} /><meshStandardMaterial color={porte} roughness={0.6} /></mesh>
      <mesh position={[0.32, 1.0, 0.05]}><sphereGeometry args={[0.04, 8, 6]} /><meshStandardMaterial color="#C8A048" metalness={0.8} roughness={0.3} /></mesh>
      {/* cheminée */}
      <mesh position={[W / 2 - 0.6, H + 2.2, -D / 2]} material={bas} castShadow><boxGeometry args={[0.6, 1.6, 0.8]} /></mesh>
    </group>
  );
};

const Voiture: React.FC<{ at: V3; ry?: number; c?: string }> = ({ at, ry = 0, c = '#6A8AA8' }) => {
  const caisse = useMemo(() => plain(c, { roughness: 0.35, metalness: 0.3 }), [c]);
  const vitre = useMemo(() => plain('#24303c', { roughness: 0.1, metalness: 0.4 }), []);
  const pneu = useMemo(() => plain('#18181a'), []);
  const chrome = useMemo(() => plain('#D8D8DC', { metalness: 0.9, roughness: 0.2 }), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, 0.55, 0]} material={caisse} castShadow receiveShadow><boxGeometry args={[3.8, 0.6, 1.55]} /></mesh>
      <mesh position={[-0.1, 1.08, 0]} material={caisse} castShadow><boxGeometry args={[1.9, 0.5, 1.4]} /></mesh>
      <mesh position={[-0.1, 1.08, 0.705]} material={vitre}><planeGeometry args={[1.7, 0.38]} /></mesh>
      <mesh position={[-0.1, 1.08, -0.705]} rotation={[0, Math.PI, 0]} material={vitre}><planeGeometry args={[1.7, 0.38]} /></mesh>
      {[-1.9, 1.9].map((x) => <mesh key={x} position={[x, 0.45, 0]} material={chrome}><boxGeometry args={[0.08, 0.12, 1.6]} /></mesh>)}
      {[[-1.25, 0.72], [1.25, 0.72], [-1.25, -0.72], [1.25, -0.72]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.32, z]} rotation={[Math.PI / 2, 0, 0]} material={pneu} castShadow><cylinderGeometry args={[0.32, 0.32, 0.22, 16]} /></mesh>)}
      {[-0.5, 0.5].map((z) => <mesh key={z} position={[1.91, 0.62, z]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.1, 12]} /><meshBasicMaterial color="#fff6d8" /></mesh>)}
    </group>
  );
};

const Reverbere: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 2.5, 0]}><cylinderGeometry args={[0.06, 0.09, 5, 8]} /><meshStandardMaterial color="#3A4048" roughness={0.6} /></mesh>
    <mesh position={[0, 5.0, 0.35]} rotation={[0.4, 0, 0]}><boxGeometry args={[0.12, 0.08, 0.8]} /><meshStandardMaterial color="#3A4048" /></mesh>
    <mesh position={[0, 4.9, 0.7]}><boxGeometry args={[0.3, 0.1, 0.5]} /><meshStandardMaterial color="#E8E4D8" emissive="#fff0c8" emissiveIntensity={0.2} /></mesh>
  </group>
);

const BoiteRouge: React.FC<{ at: V3 }> = ({ at }) => {
  const tex = textTex('coupe-gpo', 256, 128, '#C8241E', [{ text: 'POST OFFICE', size: 34, y: 64, color: '#F4D84A' }]);
  return (
    <group position={at}>
      <mesh position={[0, 0.7, 0]} castShadow><cylinderGeometry args={[0.28, 0.3, 1.4, 16]} /><meshStandardMaterial color="#C8241E" roughness={0.4} /></mesh>
      <mesh position={[0, 1.46, 0]} castShadow><cylinderGeometry args={[0.34, 0.3, 0.12, 16]} /><meshStandardMaterial color="#C8241E" roughness={0.4} /></mesh>
      <mesh position={[0, 1.15, 0.285]}><planeGeometry args={[0.36, 0.1]} /><meshBasicMaterial color="#141414" /></mesh>
      <mesh position={[0, 0.9, 0.292]}><planeGeometry args={[0.4, 0.2]} /><meshStandardMaterial map={tex} /></mesh>
    </group>
  );
};

// Commissariat : façade de briques, porte, lanterne bleue « POLICE »
const Poste: React.FC<{ x: number; nuit?: boolean }> = ({ x, nuit = false }) => {
  const brique = useMemo(() => new THREE.MeshStandardMaterial({ map: briqueTex(), roughness: 0.9 }), []);
  const lant = textTex('coupe-police', 256, 128, '#1E3A8A', [{ text: 'POLICE', size: 64, y: 66, color: '#F4F8FF' }]);
  return (
    <group position={[x, 0, -1.5]}>
      <mesh position={[0, 4, -1.5]} material={brique} castShadow receiveShadow><boxGeometry args={[12, 8, 3]} /></mesh>
      <mesh position={[0, 0.15, 0.4]}><boxGeometry args={[3, 0.3, 1.2]} /><meshStandardMaterial color="#9A968E" /></mesh>
      <mesh position={[0, 1.4, 0.01]}><planeGeometry args={[1.4, 2.5]} /><meshStandardMaterial color="#1E2A44" roughness={0.5} /></mesh>
      {[-3.5, 3.5].map((dx) => <mesh key={dx} position={[dx, 2.0, 0.01]}><planeGeometry args={[1.4, 1.6]} /><meshBasicMaterial color={nuit ? '#ffe0a0' : '#2a3442'} toneMapped={false} /></mesh>)}
      <group position={[0, 3.3, 0.45]}>
        <mesh position={[0, 0.0, -0.3]}><boxGeometry args={[0.06, 0.06, 0.6]} /><meshStandardMaterial color="#202020" /></mesh>
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.sin((i * Math.PI) / 2) * 0.18, -0.25, Math.cos((i * Math.PI) / 2) * 0.18]} rotation={[0, (i * Math.PI) / 2, 0]}><planeGeometry args={[0.34, 0.32]} /><meshBasicMaterial map={lant} toneMapped={false} /></mesh>)}
        <mesh position={[0, 0.0, 0]}><coneGeometry args={[0.28, 0.16, 4]} /><meshStandardMaterial color="#202020" /></mesh>
        {nuit && <pointLight position={[0, -0.25, 0.4]} intensity={3} distance={5} color="#6a8aff" />}
      </group>
    </group>
  );
};

export type BanlieueProps = { poste?: boolean; nuit?: boolean; voiture?: boolean; children?: React.ReactNode };
export const Banlieue: React.FC<BanlieueProps> = ({ poste = false, nuit = false, voiture = true, children }) => {
  const m = useMemo(() => ({
    route: new THREE.MeshStandardMaterial({ map: asphalte(), roughness: 0.95 }),
    trottoir: new THREE.MeshStandardMaterial({ map: dalles(), roughness: 0.95 }),
    bordure: plain('#8A8680'),
    haie: new THREE.MeshStandardMaterial({ map: haieTex(), roughness: 1 }),
    gazon: plain('#5A8A3A', { roughness: 1 }),
    brique: new THREE.MeshStandardMaterial({ map: briqueTex(), roughness: 0.9 }),
    crepi: new THREE.MeshStandardMaterial({ map: crepiTex(), roughness: 1 }),
    toit: plain('#6A3A2E', { roughness: 0.9, flatShading: true }),
    fen: new THREE.MeshBasicMaterial({ color: nuit ? '#ffd890' : '#4a5a6a', toneMapped: false }),
    cadre: plain('#F4F0E8'),
    tronc: plain('#5A4030'),
    feuille: plain('#6A9A4A', { flatShading: true }),
  }), [nuit]);
  const portes = ['#2A4A7A', '#7A2A2A', '#2A6A4A', '#E8E0C8', '#3A3A3A', '#8A6A2A', '#2A4A7A', '#6A2A5A'];
  const arbres = useMemo(() => { const r = rand(19); return Array.from({ length: 10 }, (_, i) => ({ x: -36 + i * 8 + r() * 3, z: -3.5 - r() * 2, s: 0.8 + r() * 0.5 })); }, []);
  return (
    <group>
      <Ciel top={nuit ? '#0a1028' : '#7a9ac0'} mid={nuit ? '#1a2448' : '#b8cce0'} horizon={nuit ? '#3a4068' : '#e4e8ea'} id={`coupe-${nuit ? 'nuit' : 'jour'}`} />
      <fog attach="fog" args={[nuit ? '#1a2040' : '#dfe4e8', 30, 140]} />
      <hemisphereLight args={[nuit ? '#4a5aa0' : '#f0f4ff', nuit ? '#1a1a2a' : '#6a7a5a', nuit ? 0.45 : 0.95]} />
      <directionalLight position={nuit ? [-6, 10, 6] : [7, 14, 10]} intensity={nuit ? 0.7 : 2.4} color={nuit ? '#8aa0ff' : '#fff6e4'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.0004} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4.6]} material={m.route} receiveShadow><planeGeometry args={[200, 4.8]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, 1.3]} material={m.trottoir} receiveShadow><planeGeometry args={[200, 1.8]} /></mesh>
      <mesh position={[0, 0.06, 2.2]} material={m.bordure} receiveShadow><boxGeometry args={[200, 0.12, 0.14]} /></mesh>
      <mesh position={[0, 0.055, 1.3]} material={m.bordure}><boxGeometry args={[200, 0.11, 1.78]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, -6]} material={m.gazon} receiveShadow><planeGeometry args={[200, 12]} /></mesh>
      {/* trottoir d'en face */}
      <mesh position={[0, 0.06, 7.9]} material={m.trottoir}><boxGeometry args={[200, 0.12, 1.8]} /></mesh>
      {/* haie taillée, interrompue par les portails */}
      {[-40, -26, -12, 2, 16, 30].map((x0, i) => (
        <mesh key={i} position={[x0 + 5.5, 0.72, HAIE_Z - 0.35]} material={m.haie} castShadow receiveShadow><boxGeometry args={[11, 1.25, 0.7]} /></mesh>
      ))}
      {[-40, -26, -12, 2, 16, 30].map((x0, i) => [x0 - 0.05, x0 + 11.05].map((px) => <mesh key={`${i}${px}`} position={[px, 0.65, HAIE_Z - 0.35]} material={m.bordure} castShadow><boxGeometry args={[0.3, 1.3, 0.3]} /></mesh>))}
      {[-3, -2, -1, 0, 1, 2, 3, 4].map((i) => <Maison key={i} x={i * 7 - 2} z={-7} mur={i % 2 ? m.crepi : m.brique} bas={m.brique} toit={m.toit} fen={m.fen} cadre={m.cadre} porte={portes[(i + 3) % portes.length]} />)}
      {arbres.map((a, i) => (
        <group key={i} position={[a.x, 0, a.z]} scale={a.s}>
          <mesh position={[0, 1.6, 0]} material={m.tronc} castShadow><cylinderGeometry args={[0.14, 0.2, 3.2, 7]} /></mesh>
          <mesh position={[0, 4.0, 0]} material={m.feuille} castShadow><icosahedronGeometry args={[1.8, 1]} /></mesh>
        </group>
      ))}
      {[-14, 0, 14].map((x) => <Reverbere key={x} at={[x - 5, 0.12, 2.0]} />)}
      <BoiteRouge at={[-3.2, 0.12, 1.85]} />
      {voiture && <Voiture at={VOITURE} />}
      <Voiture at={[-9, 0, 3.0]} c="#C8B890" />
      {poste && <Poste x={POSTE_X} nuit={nuit} />}
      {children}
    </group>
  );
};

// ===== Salle d'interrogatoire (nuit)
export const Interro: React.FC<{ heure?: [number, number]; children?: React.ReactNode }> = ({ heure = [2, 30], children }) => {
  const mur = useMemo(() => new THREE.MeshStandardMaterial({ map: murTex('coupe-mur-interro', '#9AAA94', '#5A6A54'), roughness: 0.95 }), []);
  const sol = useMemo(() => plain('#5A5048'), []);
  const bois = useMemo(() => plain('#6A4A30', { roughness: 0.6 }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={sol} receiveShadow><planeGeometry args={[8, 8]} /></mesh>
      <mesh position={[0, 1.6, -3]} material={mur} receiveShadow><planeGeometry args={[8, 3.2]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 3, 1.6, 0]} rotation={[0, -k * Math.PI / 2, 0]} material={mur} receiveShadow><planeGeometry args={[8, 3.2]} /></mesh>)}
      {/* table et chaises */}
      <group position={INTERRO_TABLE}>
        <mesh position={[0, TABLE_Y - 0.03, 0]} material={bois} castShadow receiveShadow><boxGeometry args={[1.5, 0.06, 0.8]} /></mesh>
        {[[-0.68, -0.34], [0.68, -0.34], [-0.68, 0.34], [0.68, 0.34]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, TABLE_Y / 2, z]} material={bois}><boxGeometry args={[0.06, TABLE_Y, 0.06]} /></mesh>)}
        {/* cendrier et tasse */}
        <mesh position={[0.45, TABLE_Y + 0.02, 0.1]}><cylinderGeometry args={[0.07, 0.06, 0.03, 12]} /><meshStandardMaterial color="#7a7a80" metalness={0.6} roughness={0.4} /></mesh>
        <mesh position={[-0.5, TABLE_Y + 0.05, 0.15]}><cylinderGeometry args={[0.04, 0.035, 0.09, 12]} /><meshStandardMaterial color="#F4F0E8" /></mesh>
      </group>
      {/* fenêtre à barreaux, nuit */}
      <group position={[1.6, 2.1, -2.98]}>
        <mesh><planeGeometry args={[0.9, 0.7]} /><meshBasicMaterial color="#1a2448" /></mesh>
        {[-0.3, -0.1, 0.1, 0.3].map((x) => <mesh key={x} position={[x, 0, 0.01]}><boxGeometry args={[0.03, 0.7, 0.03]} /><meshStandardMaterial color="#2a2a2a" /></mesh>)}
      </group>
      <Horloge at={[-1.3, 2.35, -2.95]} r={0.9} h={heure[0]} m={heure[1]} />
      {/* lampe suspendue */}
      <group position={[INTERRO_TABLE[0], 2.25, INTERRO_TABLE[2]]}>
        <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.008, 0.008, 1, 4]} /><meshStandardMaterial color="#202020" /></mesh>
        <mesh><coneGeometry args={[0.25, 0.18, 16, 1, true]} /><meshStandardMaterial color="#2A4A3A" side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -0.05, 0]}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color="#fff4d0" toneMapped={false} /></mesh>
        <pointLight position={[0, -0.2, 0]} intensity={9} distance={5} color="#ffe8b8" castShadow />
      </group>
      <hemisphereLight args={['#8aa0c8', '#2a2420', 0.35]} />
      {children}
    </group>
  );
};

// ===== Salle de banquet
export const Banquet: React.FC<{ banniere?: string; murs?: [string, string]; children?: React.ReactNode }> = ({ banniere = 'CHAMPIONS 1966', murs, children }) => {
  const mur = useMemo(() => new THREE.MeshStandardMaterial({ map: murs ? murTex(`coupe-mur-banquet-${murs[0]}`, murs[0], murs[1]) : murTex('coupe-mur-banquet', '#8A2A2E', '#C8A048'), roughness: 0.9 }), [murs?.[0], murs?.[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  const sol = useMemo(() => new THREE.MeshStandardMaterial({ map: floorTex(), roughness: 0.5 }), []);
  const nappe = useMemo(() => plain('#F6F2EA', { roughness: 0.95 }), []);
  const ban = textTex(banniere === 'CHAMPIONS 1966' ? 'coupe-champions2' : `coupe-ban-${banniere}`, 900, 180, '#F4EEDC', [{ text: banniere, size: banniere === 'CHAMPIONS 1966' ? 110 : Math.min(110, Math.floor(1500 / banniere.length)), y: 96, color: '#B0322A' }], '#1E2E5A');
  const places = [-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={sol} receiveShadow><planeGeometry args={[14, 12]} /></mesh>
      <mesh position={[0, 2.5, -4.5]} material={mur} receiveShadow><planeGeometry args={[14, 5]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 6, 2.5, 0]} rotation={[0, -k * Math.PI / 2, 0]} material={mur}><planeGeometry args={[12, 5]} /></mesh>)}
      <mesh position={[0, 2.95, -4.45]}><planeGeometry args={[3.6, 0.72]} /><meshStandardMaterial map={ban} roughness={0.8} /></mesh>
      {/* longue table nappée */}
      <mesh position={[0, TABLE_Y - 0.03, TABLE_Z]} material={nappe} castShadow receiveShadow><boxGeometry args={[6.4, 0.06, 1.2]} /></mesh>
      <mesh position={[0, TABLE_Y / 2, TABLE_Z + 0.6]} material={nappe} receiveShadow><boxGeometry args={[6.4, TABLE_Y - 0.06, 0.02]} /></mesh>
      <mesh position={[0, TABLE_Y / 2, TABLE_Z - 0.6]} material={nappe}><boxGeometry args={[6.4, TABLE_Y - 0.06, 0.02]} /></mesh>
      {places.map((x) => (
        <group key={x}>
          <Assiette at={[x, TABLE_Y + 0.012, TABLE_Z + 0.3]} restes={0.7} />
          <mesh position={[x + 0.2, TABLE_Y + 0.09, TABLE_Z + 0.1]}><cylinderGeometry args={[0.03, 0.025, 0.16, 10]} /><meshStandardMaterial color="#e8f4ff" transparent opacity={0.5} roughness={0.05} /></mesh>
        </group>
      ))}
      {[-2, 2].map((x) => <mesh key={x} position={[x, TABLE_Y + 0.15, TABLE_Z - 0.2]}><cylinderGeometry args={[0.02, 0.02, 0.3, 8]} /><meshStandardMaterial color="#F4F0E8" emissive="#fff0c8" emissiveIntensity={0.3} /></mesh>)}
      <Lustre at={[-1.6, 3.6, -1.2]} s={0.8} />
      <Lustre at={[1.6, 3.6, -1.2]} s={0.8} />
      <hemisphereLight args={['#fff0d8', '#5a3020', 0.8]} />
      <directionalLight position={[2, 6, 5]} intensity={1.6} color="#ffe8c8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <pointLight position={[0, 2.6, 0.5]} intensity={6} distance={7} color="#ffd8a0" />
      {children}
    </group>
  );
};
