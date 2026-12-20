import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { Ciel, Nuages } from '../jarre3/Ville';
import { canvasTex, plankTex } from '../boulets3/objets';
import { Canot, PLAT_BORD } from '../huile3/Decors';
import { textTex } from '../../three/Instanced';

// Décors de l'épisode 37 (Violet Jessop). Unités : mètres, y en haut.
// - `Large` : la pleine mer à l'échelle des paquebots (mer plate texturée à y = 0, ciel, brouillard lointain) ;
//   `amb` 'jour' | 'matin' (Carpathia, Britannic) | 'nuit' (étoiles, lune) | 'port' (côte de Southampton au fond).
// - `Pont` : le pont des embarcations d'un paquebot, en local : plancher à y = 0, rouf blanc à fenêtres en z = ROUF_Z,
//   bastingage en z = RAIL_Z, mer à y = -20 ; `canot` : canot de sauvetage pendu aux bossoirs juste derrière le
//   bastingage (repère `CANOT` ; plancher du canot à CANOT_SOL), numéroté `num`. `cheminee` : couleur de la base de
//   cheminée en fond (chamois White Star, rouge Cunard pour le Carpathia).
// - `Salle` : salle de malades du navire-hôpital (lits le long du mur percé de hublots `HUBLOTS`, `ouverts` 0 → 1).
// - `SousMer` : sous la coque (fond plat à y = FOND_Y, quille en z = 0 sous la coque), eau bleue, rayons de lumière.

export type AmbL = 'jour' | 'matin' | 'nuit' | 'port';
const SKY: Record<AmbL, { top: string; mid: string; hor: string; fog: [string, number, number]; sea: string; hemi: [string, string, number]; sun: { pos: V3; i: number; c: string } }> = {
  jour: { top: '#2f6fc8', mid: '#86bff0', hor: '#e6f3ff', fog: ['#d8eaf8', 400, 2600], sea: '#1f6aa8', hemi: ['#cfe6ff', '#3a4a5a', 0.95], sun: { pos: [300, 450, 250], i: 2.6, c: '#fff2dc' } },
  port: { top: '#3f78c0', mid: '#9cc4e8', hor: '#e8eef0', fog: ['#dfe8ee', 300, 2200], sea: '#2a6a8a', hemi: ['#d8e6f0', '#3a4a4a', 0.95], sun: { pos: [300, 400, 300], i: 2.4, c: '#fff4e0' } },
  matin: { top: '#3a6ab0', mid: '#c8b8c8', hor: '#ffd8a8', fog: ['#f0d8c0', 300, 2200], sea: '#2a5a8a', hemi: ['#ffe0c0', '#3a3a4a', 0.85], sun: { pos: [-400, 160, -300], i: 2.3, c: '#ffd8a0' } },
  nuit: { top: '#02040c', mid: '#0a1430', hor: '#1c2a4a', fog: ['#0c1428', 300, 1800], sea: '#0a1a30', hemi: ['#5a6a9a', '#05080f', 0.55], sun: { pos: [-200, 300, -400], i: 0.9, c: '#a8b8ff' } },
};
const seaTex = (amb: AmbL) => canvasTex('t3-mer-' + amb, 512, 512, (g) => {
  g.fillStyle = SKY[amb].sea; g.fillRect(0, 0, 512, 512);
  const r = rand(23);
  const a = amb === 'nuit' ? 0.12 : 0.22;
  for (let i = 0; i < 260; i++) {
    const x = r() * 512, y = r() * 512, w = 20 + r() * 70;
    g.strokeStyle = `rgba(255,255,255,${0.04 + r() * a})`; g.lineWidth = 2 + r() * 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke();
  }
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(0,20,60,${r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 40 + r() * 80, 6); }
}, [400, 400]);

const Etoiles: React.FC = () => {
  const geo = useMemo(() => {
    const r = rand(77);
    const pts: number[] = [];
    for (let i = 0; i < 900; i++) {
      const th = r() * Math.PI * 2, ph = 0.08 + r() * 1.3;
      pts.push(Math.cos(th) * Math.cos(ph) * 560, Math.sin(ph) * 560, Math.sin(th) * Math.cos(ph) * 560);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return <points geometry={geo}><pointsMaterial color="#ffffff" size={1.6} sizeAttenuation={false} fog={false} toneMapped={false} /></points>;
};

export const Large: React.FC<{ frame: number; amb?: AmbL; mer?: number; children?: React.ReactNode; flash?: number }> = ({ frame, amb = 'jour', mer = 0, children, flash = 0 }) => {
  const S = SKY[amb];
  const sea = useMemo(() => {
    const t = seaTex(amb).clone(); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: amb === 'nuit' ? 0.35 : 0.22, metalness: 0.25 });
  }, [amb]);
  sea.map!.offset.set(frame * 0.0004, frame * 0.0008);
  const nuit = amb === 'nuit';
  return (
    <group>
      <color attach="background" args={[S.mid]} />
      <Ciel top={S.top} mid={S.mid} horizon={S.hor} id={'t3-' + amb} />
      <fog attach="fog" args={S.fog} />
      <hemisphereLight args={[S.hemi[0], S.hemi[1], S.hemi[2] + flash * 2]} />
      <directionalLight position={S.sun.pos} intensity={S.sun.i + flash * 3} color={S.sun.c} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-160} shadow-camera-right={160} shadow-camera-top={160} shadow-camera-bottom={-160} shadow-camera-far={1400} shadow-bias={-0.0004} />
      {nuit ? <><Etoiles /><mesh position={[-180, 260, -480]}><circleGeometry args={[14, 32]} /><meshBasicMaterial color="#f4f0dc" toneMapped={false} fog={false} /></mesh></>
        : <Nuages y={160} z={-900} spread={2400} seed={amb === 'matin' ? 5 : 3} color={amb === 'matin' ? '#ffd8c0' : '#ffffff'} />}
      {amb === 'port' && (
        <group position={[0, 0, -1300]}>
          <mesh position={[0, 0, 0]} scale={[1, 0.07, 0.3]}><sphereGeometry args={[900, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#7A9A7A" roughness={1} /></mesh>
        </group>
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, mer, 0]} material={sea} receiveShadow><planeGeometry args={[7000, 7000]} /></mesh>
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- le pont des embarcations
export const ROUF_Z = -3.6;
export const RAIL_Z = 3.0;
export const CANOT: V3 = [0, 0.42, 4.6];      // origine du canot (plat-bord à CANOT[1] + PLAT_BORD)
export const CANOT_SOL = CANOT[1] - 0.2;      // pieds d'un personnage debout dans le canot
const numTex = (n: string) => textTex('t3-num-' + n, 256, 128, 'rgba(0,0,0,0)', [{ text: n, size: 96, color: '#1A1A1A', y: 70, weight: 900 }]);

export const Pont: React.FC<{ frame: number; amb?: AmbL; canot?: boolean; canotY?: number; num?: string; cheminee?: string; children?: React.ReactNode; couvertures?: boolean }> = ({ frame, amb = 'jour', canot = false, canotY = 0, num = '16', cheminee = '#D8A04A', children, couvertures = false }) => {
  const S = SKY[amb];
  const nuit = amb === 'nuit';
  const mats = useMemo(() => ({
    pont: new THREE.MeshStandardMaterial({ map: plankTex('t3-pont', [196, 168, 126], [6, 2], 10), roughness: 0.85 }),
    blanc: new THREE.MeshStandardMaterial({ color: '#F2F0E8', roughness: 0.55 }),
    vitre: nuit ? new THREE.MeshBasicMaterial({ color: '#FFDA98', toneMapped: false }) : new THREE.MeshStandardMaterial({ color: '#3A4A5A', roughness: 0.15, metalness: 0.3 }),
    bois: new THREE.MeshStandardMaterial({ color: '#8A5A34', roughness: 0.6 }),
    fer: new THREE.MeshStandardMaterial({ color: '#E8E6E0', roughness: 0.5 }),
    corde: new THREE.MeshStandardMaterial({ color: '#C8B080', roughness: 0.9 }),
    chem: new THREE.MeshStandardMaterial({ color: cheminee, roughness: 0.5 }),
    noir: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.6 }),
    lampe: new THREE.MeshBasicMaterial({ color: '#FFE8B0', toneMapped: false }),
    couv: new THREE.MeshStandardMaterial({ color: '#7A6A5A', roughness: 1 }),
  }), [nuit, cheminee]);
  const sea = useMemo(() => { const t = seaTex(amb).clone(); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.25, metalness: 0.2 }); }, [amb]);
  sea.map!.offset.set(frame * 0.0004, frame * 0.0008);
  return (
    <group>
      <color attach="background" args={[S.mid]} />
      <Ciel top={S.top} mid={S.mid} horizon={S.hor} id={'t3p-' + amb} />
      <fog attach="fog" args={[S.fog[0], 60, 900]} />
      <hemisphereLight args={[S.hemi[0], S.hemi[1], S.hemi[2] + (nuit ? 0.25 : 0)]} />
      <directionalLight position={nuit ? [-6, 14, 8] : [8, 14, 10]} intensity={nuit ? 1.0 : 2.4} color={nuit ? '#b8c4ff' : S.sun.c} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0005} />
      {nuit && <Etoiles />}
      {/* mer loin en dessous */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -20, 0]} material={sea}><planeGeometry args={[4000, 4000]} /></mesh>
      {/* plancher */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.3]} material={mats.pont} receiveShadow><planeGeometry args={[40, 7.8]} /></mesh>
      {/* rouf blanc, fenêtres, porte, lampes */}
      <mesh position={[0, 1.5, ROUF_Z - 0.2]} material={mats.blanc} receiveShadow castShadow><boxGeometry args={[40, 3, 0.4]} /></mesh>
      {[-15, -11, -7, -3, 3, 7, 11, 15].map((x) => <mesh key={x} position={[x, 1.75, ROUF_Z + 0.01]} material={mats.vitre}><planeGeometry args={[1.2, 0.9]} /></mesh>)}
      <mesh position={[0, 1.1, ROUF_Z + 0.02]} material={mats.bois}><planeGeometry args={[1.1, 2.1]} /></mesh>
      {nuit && [-9, 0, 9].map((x) => (
        <group key={x}>
          <mesh position={[x + 1.2, 2.6, ROUF_Z + 0.1]} material={mats.lampe}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
          <pointLight position={[x + 1.2, 2.5, ROUF_Z + 0.6]} intensity={5} distance={9} decay={2} color="#ffd8a0" />
        </group>
      ))}
      {/* base de cheminée derrière le rouf */}
      <group position={[-7, 0, ROUF_Z - 7]} rotation={[0, 0, 0.09]}>
        <mesh position={[0, 12, 0]} scale={[1.18, 1, 0.82]} material={mats.chem}><cylinderGeometry args={[3.5, 3.6, 24, 24]} /></mesh>
        <mesh position={[0, 23, 0]} scale={[1.19, 1, 0.83]} material={mats.noir}><cylinderGeometry args={[3.52, 3.52, 4, 24]} /></mesh>
      </group>
      {/* bastingage */}
      <mesh position={[0, 1.02, RAIL_Z]} material={mats.bois}><boxGeometry args={[40, 0.08, 0.14]} /></mesh>
      {[0.35, 0.68].map((y) => <mesh key={y} position={[0, y, RAIL_Z]} material={mats.fer}><boxGeometry args={[40, 0.03, 0.03]} /></mesh>)}
      {Array.from({ length: 27 }, (_, i) => -19.5 + i * 1.5).map((x) => <mesh key={x} position={[x, 0.5, RAIL_Z]} material={mats.fer}><boxGeometry args={[0.05, 1.0, 0.05]} /></mesh>)}
      {/* couvertures entassées (Carpathia) */}
      {couvertures && [[-4, 0.15, -2.6], [-3, 0.12, -2.9], [4.5, 0.15, -2.7]].map((p, i) => <mesh key={i} position={p as V3} scale={[1, 0.35, 0.6]} material={mats.couv}><sphereGeometry args={[0.6, 10, 8]} /></mesh>)}
      {/* canot pendu aux bossoirs */}
      {canot && (
        <group>
          {[-3.3, 3.3].map((x) => (
            <group key={x} position={[x, 0, RAIL_Z - 0.3]}>
              <mesh position={[0, 1.6, 0]} material={mats.fer}><cylinderGeometry args={[0.07, 0.09, 3.2, 8]} /></mesh>
              <mesh position={[0, 3.2, 0.9]} rotation={[0, Math.PI / 2, 0]} material={mats.fer}><torusGeometry args={[0.9, 0.07, 6, 12, Math.PI / 2]} /></mesh>
              <mesh position={[0, 3.2 - (3.2 - (CANOT[1] + canotY + PLAT_BORD)) / 2, 1.8]} material={mats.corde}><cylinderGeometry args={[0.02, 0.02, 3.2 - (CANOT[1] + canotY + PLAT_BORD), 5]} /></mesh>
            </group>
          ))}
          <group position={[CANOT[0], CANOT[1] + canotY, CANOT[2]]} scale={[0.95, 1, 0.95]}>
            <Canot />
          </group>
          <mesh position={[3.4, CANOT[1] + canotY + 0.15, CANOT[2] - 1.16]} material={new THREE.MeshBasicMaterial({ map: numTex(num), transparent: true, side: THREE.DoubleSide })} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.7, 0.35]} /></mesh>
        </group>
      )}
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- la salle de malades du Britannic
export const SALLE_Z = -2.6; // mur des hublots
export const HUBLOTS: V3[] = [-4.2, -1.4, 1.4, 4.2].map((x) => [x, 1.75, SALLE_Z + 0.02]);
export const LITS: V3[] = [-4.2, -1.4, 1.4, 4.2].map((x) => [x, 0, SALLE_Z + 1.05]);
export const Salle: React.FC<{ ouverts?: number; eau?: number; children?: React.ReactNode }> = ({ ouverts = 0, eau = 0, children }) => {
  const mats = useMemo(() => ({
    mur: new THREE.MeshStandardMaterial({ color: '#E8E4D6', roughness: 0.7 }),
    sol: new THREE.MeshStandardMaterial({ map: canvasTex('t3-lino', 256, 256, (g) => { g.fillStyle = '#9A7A5A'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#B89A72'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) g.fillRect(i * 64, j * 64, 64, 64); }, [10, 5]), roughness: 0.6 }),
    laiton: new THREE.MeshStandardMaterial({ color: '#C8A048', roughness: 0.3, metalness: 0.7 }),
    vitre: new THREE.MeshStandardMaterial({ color: '#BFE4FF', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    ciel: new THREE.MeshBasicMaterial({ color: '#9CD0F4', toneMapped: false }),
    fer: new THREE.MeshStandardMaterial({ color: '#F4F4F0', roughness: 0.4 }),
    drap: new THREE.MeshStandardMaterial({ color: '#FAFAF6', roughness: 0.9 }),
    couv: new THREE.MeshStandardMaterial({ color: '#B83A34', roughness: 0.95 }),
    lampe: new THREE.MeshBasicMaterial({ color: '#FFF2D0', toneMapped: false }),
    eau: new THREE.MeshStandardMaterial({ color: '#3A7A9A', roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.8 }),
  }), []);
  return (
    <group>
      <color attach="background" args={['#E8E4D6']} />
      <hemisphereLight args={['#fff8ec', '#8a7a6a', 0.9]} />
      <directionalLight position={[2, 6, 5]} intensity={1.6} color="#fff4e0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0005} />
      <pointLight position={[0, 2.6, 0.5]} intensity={6} distance={12} decay={2} color="#fff0d0" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.sol} receiveShadow><planeGeometry args={[16, 10]} /></mesh>
      <mesh position={[0, 2.9, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.mur}><planeGeometry args={[16, 10]} /></mesh>
      {/* mur des hublots, percé (ShapeGeometry à trous) */}
      <mesh position={[0, 0, SALLE_Z]} material={mats.mur} receiveShadow>
        <shapeGeometry args={[(() => { const s = new THREE.Shape(); s.moveTo(-8, 0); s.lineTo(8, 0); s.lineTo(8, 2.9); s.lineTo(-8, 2.9); s.closePath(); HUBLOTS.forEach((h) => { const p = new THREE.Path(); p.absarc(h[0], h[1], 0.24, 0, Math.PI * 2, true); s.holes.push(p); }); return s; })()]} />
      </mesh>
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 7.5, 1.45, 0]} rotation={[0, -sx * Math.PI / 2, 0]} material={mats.mur}><planeGeometry args={[10, 2.9]} /></mesh>)}
      {HUBLOTS.map((h, i) => (
        <group key={i} position={h}>
          <mesh material={mats.laiton}><torusGeometry args={[0.26, 0.04, 8, 24]} /></mesh>
          <mesh position={[0, 0, -0.3]} material={mats.ciel}><planeGeometry args={[0.7, 0.7]} /></mesh>
          {/* vitre à charnière : s'ouvre vers la salle */}
          <group position={[-0.26, 0, 0.04]} rotation={[0, -ouverts * 1.9, 0]}>
            <mesh position={[0.26, 0, 0]} material={mats.vitre}><circleGeometry args={[0.24, 20]} /></mesh>
            <mesh position={[0.26, 0, 0]} material={mats.laiton}><torusGeometry args={[0.24, 0.025, 6, 20]} /></mesh>
          </group>
        </group>
      ))}
      {/* lits de fer, draps, couvertures rouges */}
      {LITS.map((p, i) => (
        <group key={i} position={p}>
          {[[-0.95, -0.42], [0.95, -0.42], [-0.95, 0.42], [0.95, 0.42]].map(([x, z], k) => <mesh key={k} position={[x, 0.3, z]} material={mats.fer}><cylinderGeometry args={[0.025, 0.025, 0.6, 6]} /></mesh>)}
          <mesh position={[-1.0, 0.65, 0]} material={mats.fer}><boxGeometry args={[0.05, 0.5, 0.9]} /></mesh>
          <mesh position={[0, 0.5, 0]} material={mats.drap} castShadow><boxGeometry args={[1.9, 0.14, 0.86]} /></mesh>
          <mesh position={[0.3, 0.585, 0]} material={mats.couv}><boxGeometry args={[1.3, 0.04, 0.9]} /></mesh>
          <mesh position={[-0.75, 0.62, 0]} scale={[0.5, 0.25, 1]} material={mats.drap}><sphereGeometry args={[0.36, 10, 8]} /></mesh>
        </group>
      ))}
      {[-3, 3].map((x) => <mesh key={x} position={[x, 2.8, 0.3]} material={mats.lampe}><sphereGeometry args={[0.14, 12, 8]} /></mesh>)}
      {eau > 0 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01 + eau, 0]} material={mats.eau}><planeGeometry args={[16, 10]} /></mesh>}
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- sous la coque
export const FOND_Y = 6;     // dessous plat de la coque
export const QUILLE_Y = 5.4; // bas de la quille
export const SousMer: React.FC<{ frame: number; coqueX?: number; children?: React.ReactNode; fond?: boolean }> = ({ frame, coqueX = 0, children, fond = false }) => {
  const mats = useMemo(() => ({
    coque: new THREE.MeshStandardMaterial({ color: '#7A2A22', roughness: 0.8 }),
    quille: new THREE.MeshStandardMaterial({ color: '#4A1A16', roughness: 0.8 }),
    surface: new THREE.MeshBasicMaterial({ color: '#7ad0f0', transparent: true, opacity: 0.6, side: THREE.DoubleSide, toneMapped: false }),
    ray: new THREE.MeshBasicMaterial({ color: '#bff0ff', transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    sable: new THREE.MeshStandardMaterial({ color: '#4a6a6a', roughness: 1 }),
  }), []);
  const rays = useMemo(() => { const r = rand(41); return Array.from({ length: 10 }, () => ({ x: (r() - 0.5) * 30, z: -r() * 20 - 2, w: 0.5 + r() * 1.4 })); }, []);
  return (
    <group>
      <color attach="background" args={['#0a3a5a']} />
      <fog attach="fog" args={['#0a3a5a', 2, 34]} />
      <hemisphereLight args={['#8ad8f0', '#0a2a3a', 1.0]} />
      <directionalLight position={[4, 30, 8]} intensity={1.2} color="#d8f4ff" />
      <pointLight position={[0, 2, 4]} intensity={4} distance={14} decay={2} color="#a8e8ff" />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 16, 0]} material={mats.surface}><planeGeometry args={[400, 400]} /></mesh>
      {rays.map((r, i) => <mesh key={i} position={[r.x + Math.sin(frame / 30 + i) * 0.3, 8, r.z]} rotation={[0, 0, 0.2]} material={mats.ray}><boxGeometry args={[r.w, 20, r.w]} /></mesh>)}
      {/* coque vue de dessous : fond plat, flancs, quille */}
      <group position={[coqueX, 0, 0]}>
        <mesh position={[0, FOND_Y + 5, -8]} material={mats.coque}><boxGeometry args={[120, 10, 16]} /></mesh>
        <mesh position={[0, (FOND_Y + QUILLE_Y) / 2, -0.2]} material={mats.quille}><boxGeometry args={[120, FOND_Y - QUILLE_Y + 0.02, 0.8]} /></mesh>
      </group>
      {fond && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -12, 0]} material={mats.sable}><planeGeometry args={[300, 300]} /></mesh>}
      {children}
    </group>
  );
};
