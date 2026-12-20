import React, { useMemo } from 'react';
import * as THREE from 'three';
import { textTex } from '../../three/Instanced';
import { rand, stoneTex } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Ciel, Nuages } from '../jarre3/Ville';
import { Boulet, Canon, Caisse, Corde, Drapeau, FlagKind, Lanterne, Navire, Pile, Rouleau, Tonneau, canvasTex, plankTex, sailTex } from './objets';

// Décors de l'épisode 11 (boulets de canon des pirates). Unités : mètres.
// - Mer : ciel, nuages, soleil et mer animée, en trois ambiances (jour, soir doré, crépuscule).
// - Pont : le pont du navire pirate (ou du navire marchand avec `marchand`). Pont à y = 0, mer à y = -3.
//   Le navire est orienté le long de z (proue vers -z), bordés en x = ±3,2. Canons à tribord (+x) en
//   z = -4, 0, 4 (le canon héros en CANON_AT, tourné vers +x, vers la mer et le navire d'en face) et à
//   bâbord en z = ±2. Grand mât en (0 ; 0 ; -2), barre à roue en (0 ; 0 ; 5,5).
// - Entrepont : la batterie basse, éclairée aux lanternes, plafond à 1,9 m, x ∈ [-3 ; 3], z ∈ [-9 ; 9],
//   sabords ouverts sur le jour, râtelier à boulets le long de bâbord (RATELIER).
// - Fort : la batterie d'un fort côtier au crépuscule, parapet en z = -5 face à la mer (vers -z), trois
//   canons, four à boulets rouges en FOUR_AT (bouche vers +x). Plateau à y = 0, mer à y = -25.
// - Fond : le fond de la mer (sable, rayons). `epave` : l'épave de Barbe Noire ; `coque` : la coque du
//   navire marchand au-dessus, avec son trou.
// - Labo : le laboratoire de conservation (cuves, table, canon C19 sur la table), mur du fond en z = -3.

export type Amb = 'jour' | 'soir' | 'crepuscule';
const SKY: Record<Amb, [string, string, string]> = {
  jour: ['#2f6fc8', '#86bff0', '#e6f3ff'],
  soir: ['#3a4a8a', '#e8946a', '#ffd89a'],
  crepuscule: ['#1c1a48', '#8a3a6a', '#ff8a4a'],
};
const SUN: Record<Amb, { pos: V3; color: string; i: number; hemi: [string, string, number]; sea: string }> = {
  jour: { pos: [30, 45, 25], color: '#fff2dc', i: 2.6, hemi: ['#cfe6ff', '#5a4a3a', 0.9], sea: '#1f6aa8' },
  soir: { pos: [60, 18, -40], color: '#ffb070', i: 2.4, hemi: ['#ffcfa0', '#4a3040', 0.75], sea: '#2a4a7a' },
  crepuscule: { pos: [-40, 10, -80], color: '#ff8a50', i: 1.4, hemi: ['#a07ab0', '#20182a', 0.55], sea: '#1e2a5a' },
};

const seaTex = (amb: Amb) => canvasTex('mer-' + amb, 512, 512, (g) => {
  g.fillStyle = SUN[amb].sea; g.fillRect(0, 0, 512, 512);
  const r = rand(17);
  for (let i = 0; i < 260; i++) {
    const x = r() * 512, y = r() * 512, w = 20 + r() * 70;
    g.strokeStyle = `rgba(255,255,255,${0.06 + r() * 0.18})`; g.lineWidth = 2 + r() * 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 6, x + w, y); g.stroke();
  }
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(0,20,60,${r() * 0.15})`; g.fillRect(r() * 512, r() * 512, 40 + r() * 80, 6); }
}, [160, 160]);

export const Mer: React.FC<{ frame: number; y?: number; amb?: Amb; shadowSize?: number; sun?: boolean }> = ({ frame, y = -3, amb = 'jour', shadowSize = 9, sun = true }) => {
  const sea = useMemo(() => {
    const t = seaTex(amb).clone();
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.22, metalness: 0.25, color: '#ffffff' });
  }, [amb]);
  sea.map!.offset.set(frame * 0.0006, frame * 0.0011);
  const S = SUN[amb];
  const [top, mid, hor] = SKY[amb];
  const sunDir = new THREE.Vector3(...S.pos).normalize();
  return (
    <group>
      <color attach="background" args={[mid]} />
      <fog attach="fog" args={[hor, 120, 900]} />
      <hemisphereLight args={S.hemi} />
      <directionalLight position={S.pos} intensity={S.i} color={S.color} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-shadowSize} shadow-camera-right={shadowSize} shadow-camera-top={shadowSize} shadow-camera-bottom={-shadowSize} shadow-camera-far={200} shadow-bias={-0.0005} />
      <Ciel top={top} mid={mid} horizon={hor} id={'mer-' + amb} />
      <Nuages y={60} z={-250} spread={700} seed={3} color={amb === 'jour' ? '#ffffff' : amb === 'soir' ? '#ffd0b0' : '#c07a8a'} />
      {sun && <mesh position={[sunDir.x * 560, Math.max(14, sunDir.y * 560), sunDir.z * 560]}><circleGeometry args={[amb === 'jour' ? 14 : 22, 40]} /><meshBasicMaterial color={amb === 'jour' ? '#fffbe8' : '#ffd890'} toneMapped={false} fog={false} side={THREE.DoubleSide} /></mesh>}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} material={sea} receiveShadow><planeGeometry args={[3000, 3000]} /></mesh>
    </group>
  );
};

// ---------- le pont
export const CANON_AT: V3 = [2.0, 0, 0];
export const CANONS_TRIBORD: V3[] = [[2.0, 0, -4], [2.0, 0, 4]];
export const MAT: V3 = [0, 0, -2];
export const BARRE: V3 = [0, 0, 5.5];
export const RAIL_Y = 1.05;
const PORTS_T = [-4, 0, 4];
const PORTS_B = [-2, 2];

const Pavois: React.FC<{ x: number; ports: number[]; mat: THREE.Material; cap: THREE.Material; z0: number; z1: number }> = ({ x, ports, mat, cap, z0, z1 }) => {
  const segs: [number, number][] = [];
  let z = z0;
  for (const p of ports) { segs.push([z, p - 0.38]); z = p + 0.38; }
  segs.push([z, z1]);
  return (
    <group>
      {segs.map(([a, b], i) => <mesh key={i} position={[x, RAIL_Y / 2, (a + b) / 2]} material={mat} castShadow receiveShadow><boxGeometry args={[0.16, RAIL_Y, b - a]} /></mesh>)}
      {ports.map((p) => (
        <group key={p}>
          <mesh position={[x, 0.15, p]} material={mat}><boxGeometry args={[0.16, 0.3, 0.76]} /></mesh>
          <mesh position={[x, 0.96, p]} material={mat}><boxGeometry args={[0.16, 0.18, 0.76]} /></mesh>
        </group>
      ))}
      <mesh position={[x, RAIL_Y + 0.04, (z0 + z1) / 2]} material={cap} castShadow><boxGeometry args={[0.26, 0.08, z1 - z0]} /></mesh>
    </group>
  );
};

export type PontProps = { frame: number; amb?: Amb; marchand?: boolean; recul?: number; flash?: number; dechire?: boolean; flag?: FlagKind | null; flagY?: number; pile?: boolean; canons?: boolean; voiles?: boolean };
export const Pont: React.FC<PontProps> = ({ frame, amb = 'jour', marchand = false, recul = 0, flash = 0, dechire = false, flag = 'pirate', flagY = 24, pile = true, canons = true, voiles = true }) => {
  const mats = useMemo(() => {
    const deck = new THREE.MeshStandardMaterial({ map: plankTex(marchand ? 'pont-m' : 'pont-p', marchand ? [190, 150, 105] : [165, 120, 80], [8, 3]), roughness: 0.8 });
    const pav = new THREE.MeshStandardMaterial({ map: plankTex(marchand ? 'pavois-m' : 'pavois-p', marchand ? [140, 90, 50] : [70, 50, 40], [6, 1], 4), roughness: 0.8 });
    return {
      deck, pav,
      cap: new THREE.MeshStandardMaterial({ color: marchand ? '#d8a840' : '#8a1e1e', roughness: 0.6 }),
      outer: new THREE.MeshStandardMaterial({ map: plankTex(marchand ? 'coque-m' : 'coque-p', marchand ? [120, 76, 40] : [52, 40, 34], [10, 2], 10), roughness: 0.7 }),
      mast: new THREE.MeshStandardMaterial({ color: '#8a6038', roughness: 0.7 }),
      sail: new THREE.MeshStandardMaterial({ map: sailTex((marchand ? 'pont-voile-marchand' : 'pont-voile-pirate') + (dechire ? '-trous' : ''), marchand ? '#f2ead6' : '#c8bda4', dechire), side: THREE.DoubleSide, roughness: 0.95, alphaTest: 0.5 }),
      rope: new THREE.MeshStandardMaterial({ color: '#3a2a1a', roughness: 1 }),
      brass: new THREE.MeshStandardMaterial({ color: '#c89a40', metalness: 0.8, roughness: 0.3 }),
      wheel: new THREE.MeshStandardMaterial({ color: '#6a3a1a', roughness: 0.6 }),
    };
  }, [marchand, dechire]);
  const sailGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 10, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, -Math.cos(p.getX(i) * Math.PI) * 0.22 * (0.5 + 0.5 * Math.cos(p.getY(i) * Math.PI)));
    g.computeVertexNormals();
    return g;
  }, []);
  const sway = Math.sin(frame / 40) * 0.006;
  const mastAt = (z: number, h: number, sails: [number, number, number][]) => (
    <group key={z} position={[0, 0, z]}>
      <mesh position={[0, h / 2, 0]} material={mats.mast} castShadow><cylinderGeometry args={[0.2, 0.32, h, 14]} /></mesh>
      {voiles && sails.map(([y, w, hh], i) => (
        <group key={i}>
          <mesh position={[0, y + hh / 2 + 0.1, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.mast}><cylinderGeometry args={[0.12, 0.12, w * 1.1, 8]} /></mesh>
          <mesh position={[0, y, -0.25]} scale={[w, hh, 4]} geometry={sailGeo} material={mats.sail} castShadow />
        </group>
      ))}
      {/* râtelier à cabillots autour du pied de mât */}
      <mesh position={[0, 0.8, 0]} material={mats.wheel}><boxGeometry args={[1.3, 0.08, 1.3]} /></mesh>
      {[[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].map(([x, zz], i) => <mesh key={i} position={[x, 0.4, zz]} material={mats.wheel}><boxGeometry args={[0.1, 0.8, 0.1]} /></mesh>)}
      {[-0.4, -0.15, 0.15, 0.4].map((x) => <mesh key={x} position={[x, 0.9, 0.62]} material={mats.mast}><cylinderGeometry args={[0.02, 0.025, 0.25, 6]} /></mesh>)}
      {/* haubans vers les pavois */}
      {[-1, 1].map((sx) => [-0.6, -0.2, 0.2, 0.6].map((dz) => <Corde key={`${sx}${dz}`} a={[sx * 3.15, RAIL_Y + 0.05, dz]} b={[sx * 0.25, 14, 0]} r={0.025} mat={mats.rope} />))}
    </group>
  );
  return (
    <group rotation={[0, 0, sway]}>
      <Mer frame={frame} amb={amb} />
      {/* pont et coque */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0, -1]} material={mats.deck} receiveShadow><planeGeometry args={[24, 6.6]} /></mesh>
      <Pavois x={3.2} ports={PORTS_T} mat={mats.pav} cap={mats.cap} z0={-13} z1={11} />
      <Pavois x={-3.2} ports={PORTS_B} mat={mats.pav} cap={mats.cap} z0={-13} z1={11} />
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 3.29, -1.35, -1]} rotation={[0, sx * Math.PI / 2, 0]} material={mats.outer}><planeGeometry args={[24, 3.3]} /></mesh>)}
      {/* proue (pavois en pointe) et gaillard arrière */}
      <mesh position={[0, RAIL_Y / 2, -13]} material={mats.pav}><boxGeometry args={[6.6, RAIL_Y, 0.16]} /></mesh>
      <mesh position={[0, 0.6, 10.2]} material={mats.pav} castShadow receiveShadow><boxGeometry args={[6.4, 1.2, 1.6]} /></mesh>
      <mesh position={[0, 1.22, 10.2]} material={mats.deck}><boxGeometry args={[6.4, 0.04, 1.6]} /></mesh>
      {[-2.6, -1.3, 1.3, 2.6].map((x) => <mesh key={x} position={[x, 1.6, 9.5]} material={mats.cap}><cylinderGeometry args={[0.05, 0.05, 0.8, 8]} /></mesh>)}
      <mesh position={[0, 2.0, 9.5]} material={mats.cap}><boxGeometry args={[6.2, 0.08, 0.12]} /></mesh>
      {mastAt(MAT[2], 30, [[6, 12, 6], [13, 9, 5]])}
      {mastAt(-10, 26, [[5.5, 10, 5], [11.5, 8, 4.5]])}
      {mastAt(8.5, 20, [[5.5, 7, 4.5]])}
      {flag && <Drapeau at={[0.25, flagY, MAT[2] + 0.1]} kind={flag} frame={frame} w={3.0} h={2.0} ry={0.35} />}
      {flag && <Corde a={[0.22, 1.0, MAT[2] + 0.3]} b={[0.22, 25, MAT[2]]} r={0.012} mat={mats.rope} />}
      {/* barre à roue */}
      <group position={BARRE}>
        <mesh position={[0, 0.55, 0]} material={mats.wheel}><boxGeometry args={[0.3, 1.1, 0.4]} /></mesh>
        <group position={[0, 1.15, -0.25]}>
          <mesh material={mats.wheel}><torusGeometry args={[0.45, 0.04, 8, 28]} /></mesh>
          {Array.from({ length: 8 }, (_, i) => <mesh key={i} rotation={[0, 0, (i / 8) * Math.PI]} material={mats.wheel}><boxGeometry args={[1.2, 0.04, 0.04]} /></mesh>)}
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.brass}><cylinderGeometry args={[0.08, 0.08, 0.1, 12]} /></mesh>
        </group>
      </group>
      {/* canons */}
      {canons && !marchand && (
        <>
          <Canon at={CANON_AT} recul={recul} flash={flash} />
          {CANONS_TRIBORD.map((p, i) => <Canon key={i} at={p} />)}
          {PORTS_B.map((z) => <Canon key={z} at={[-2.0, 0, z]} ry={Math.PI} />)}
        </>
      )}
      {marchand && (
        <>
          <Canon at={[2.0, 0, 4]} s={0.8} />
          {[[-1.9, 0, -5], [-1.3, 0, -5.4], [-1.6, 0.6, -5.2], [1.6, 0, -6], [2.2, 0, -6.4], [-2.2, 0, 3.4]].map((p, i) => <Caisse key={i} at={p as V3} s={0.6} ry={i * 0.4} />)}
          <Tonneau at={[1.9, 0, -2.6]} /><Tonneau at={[2.4, 0, -3.2]} /><Tonneau at={[-2.4, 0, 1.0]} />
        </>
      )}
      {/* accessoires du pont */}
      {pile && !marchand && <Pile at={[1.35, 0, -1.25]} n={4} />}
      {!marchand && <><Tonneau at={[-2.5, 0, -5.0]} label="POUDRE" ry={0.2} /><Tonneau at={[-2.4, 0, -5.7]} ry={0.4} /><Tonneau at={[-2.6, 0, 4.4]} ry={2} /></>}
      <Rouleau at={[-1.1, 0, 1.8]} />
      <Rouleau at={[1.0, 0, 7.2]} s={0.8} />
      <mesh position={[1.3, 0.15, 2.3]} castShadow><cylinderGeometry args={[0.16, 0.13, 0.3, 14, 1, true]} /><meshStandardMaterial color="#6a4a2a" side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

// ---------- l'entrepont (batterie basse)
export const RATELIER: V3 = [-2.55, 0.62, 0]; // centre du râtelier le long de bâbord (z de -3 à 3)
export const TONNEAU_A: V3 = [1.0, 0, 1.6];   // tonneau du boulet enchaîné
export const TONNEAU_B: V3 = [-0.9, 0, 3.2];  // tonneau de la mitraille
export const CAISSE_VIDE: V3 = [1.3, 0, 4.4];
export const PLAF = 1.9;
export const Entrepont: React.FC<{ frame: number; rame?: boolean; vide?: boolean }> = ({ frame, rame = true, vide = false }) => {
  const mats = useMemo(() => ({
    floor: new THREE.MeshStandardMaterial({ map: plankTex('entrepont', [130, 90, 55], [6, 3]), roughness: 0.85 }),
    wall: new THREE.MeshStandardMaterial({ map: plankTex('entrepont-mur', [110, 72, 42], [6, 1], 6), roughness: 0.85, side: THREE.DoubleSide }),
    beam: new THREE.MeshStandardMaterial({ color: '#4a2e18', roughness: 0.8 }),
    port: new THREE.MeshBasicMaterial({ color: '#cfe8ff', toneMapped: false }),
    ray: new THREE.MeshBasicMaterial({ color: '#fff4d8', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }),
    rack: new THREE.MeshStandardMaterial({ color: '#6a4020', roughness: 0.7 }),
    hamac: new THREE.MeshStandardMaterial({ color: '#c8b896', roughness: 1, side: THREE.DoubleSide }),
    red: new THREE.MeshStandardMaterial({ color: '#8a2a1e', roughness: 0.7 }),
  }), []);
  const ports = [-6, -3, 0, 3, 6];
  return (
    <group>
      <color attach="background" args={['#0c0806']} />
      <fog attach="fog" args={['#1a1008', 5, 16]} />
      <hemisphereLight args={['#ffd8a0', '#2a1a10', 0.35]} />
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={mats.floor} receiveShadow><planeGeometry args={[18, 6]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, Math.PI / 2]} position={[0, PLAF, 0]} material={mats.wall}><planeGeometry args={[18, 6]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => <mesh key={i} position={[0, PLAF - 0.08, -8.4 + i * 1.12]} material={mats.beam} castShadow><boxGeometry args={[6, 0.16, 0.18]} /></mesh>)}
      <mesh position={[0, PLAF - 0.12, 0]} material={mats.beam}><boxGeometry args={[0.3, 0.2, 18]} /></mesh>
      {[-1, 1].map((sx) => (
        <group key={sx}>
          {/* murs avec sabords ouverts sur le jour */}
          {[[-9, -6.4], [-5.6, -3.4], [-2.6, -0.4], [0.4, 2.6], [3.4, 5.6], [6.4, 9]].map(([a, b], i) => <mesh key={i} position={[sx * 3, PLAF / 2, (a + b) / 2]} rotation={[0, -sx * Math.PI / 2, 0]} material={mats.wall} receiveShadow><planeGeometry args={[b - a, PLAF]} /></mesh>)}
          {ports.map((z) => (
            <group key={z}>
              <mesh position={[sx * 3, 0.25, z]} rotation={[0, -sx * Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[0.8, 0.5]} /></mesh>
              <mesh position={[sx * 3, 1.45, z]} rotation={[0, -sx * Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[0.8, 0.9]} /></mesh>
              <mesh position={[sx * 3.05, 0.75, z]} rotation={[0, -sx * Math.PI / 2, 0]} material={mats.port}><planeGeometry args={[0.8, 0.5]} /></mesh>
              <mesh position={[sx * 2.1, 0.5, z]} rotation={[0, 0, sx * 0.5]} material={mats.ray}><boxGeometry args={[1.9, 0.45, 0.75]} /></mesh>
              <pointLight position={[sx * 2.7, 0.8, z]} intensity={1.6} distance={3} decay={2} color="#dfefff" />
              {!(sx === -1 && Math.abs(z) < 3.1) && <Canon at={[sx * 2.0, 0, z]} ry={sx > 0 ? 0 : Math.PI} />}
            </group>
          ))}
        </group>
      ))}
      {/* râtelier à boulets ramés et boulets pleins, le long de bâbord */}
      <mesh position={[RATELIER[0], RATELIER[1] - 0.04, 0]} material={mats.rack} castShadow receiveShadow><boxGeometry args={[0.5, 0.08, 6]} /></mesh>
      {[-2.8, 0, 2.8].map((z) => <mesh key={z} position={[RATELIER[0], RATELIER[1] / 2, z]} material={mats.rack}><boxGeometry args={[0.45, RATELIER[1], 0.08]} /></mesh>)}
      {!vide && Array.from({ length: 14 }, (_, i) => <Boulet key={i} at={[RATELIER[0] + 0.12, RATELIER[1] + 0.07, -2.8 + i * 0.2]} />)}
      {rame && !vide && Array.from({ length: 6 }, (_, i) => <BarShot key={i} z={-1.0 + i * 0.4} />)}
      {/* hamacs et lanternes à l'arrière, tonneaux */}
      {[5.2, 6.4, 7.6].map((z, i) => <mesh key={z} position={[i % 2 ? 0.8 : -0.6, 1.45, z]} rotation={[0, 0, Math.PI]} material={mats.hamac}><cylinderGeometry args={[0.32, 0.32, 1.7, 14, 1, true, -Math.PI / 2, Math.PI]} /></mesh>)}
      {[-5, -1.2, 2.5, 6.5].map((z, i) => <Lanterne key={z} at={[0.3 * (i % 2 ? 1 : -1), 1.55, z]} power={1.2 + Math.sin(frame / 7 + i) * 0.08} />)}
      <Tonneau at={TONNEAU_A} ry={0.5} />
      <Tonneau at={TONNEAU_B} ry={1.4} />
      <Tonneau at={[-2.2, 0, -6.8]} label="POUDRE" ry={1.5} />
      <Caisse at={CAISSE_VIDE} s={0.5} ry={0.3} />
      <mesh position={[0, 0.002, -4.2]} rotation={[-Math.PI / 2, 0, 0]} material={mats.red}><planeGeometry args={[1.0, 1.4]} /></mesh>
    </group>
  );
};
// boulets ramés couchés sur le râtelier (le long de x)
const BarShot: React.FC<{ z: number }> = ({ z }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2c30', metalness: 0.75, roughness: 0.38, side: THREE.DoubleSide }), []);
  const x = RATELIER[0] - 0.08, y = RATELIER[1] + 0.07;
  return (
    <group position={[x, y, z]} rotation={[0, Math.PI / 2, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={mat}><cylinderGeometry args={[0.02, 0.02, 0.32, 8]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.16, 0, 0]} rotation={[0, 0, -s * Math.PI / 2]} material={mat} castShadow><sphereGeometry args={[0.07, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
    </group>
  );
};

// ---------- le fort côtier
export const FOUR_AT: V3 = [-4.5, 0, 2.5];
export const FORT_CANONS: V3[] = [[-3.5, 0, -3.6], [0.5, 0, -3.6], [4.5, 0, -3.6]];
export const Fort: React.FC<{ frame: number; flashes?: number[]; four?: boolean }> = ({ frame, flashes = [0, 0, 0], four = true }) => {
  const mats = useMemo(() => ({
    pierre: new THREE.MeshStandardMaterial({ map: stoneTex('pierre-fort', [170, 150, 120]), roughness: 0.95 }),
    dalle: new THREE.MeshStandardMaterial({ map: stoneTex('dalle-fort', [150, 135, 115]), roughness: 0.9 }),
    brique: new THREE.MeshStandardMaterial({ map: canvasTex('brique', 256, 256, (g) => {
      g.fillStyle = '#5a2a1a'; g.fillRect(0, 0, 256, 256);
      const r = rand(8);
      for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { const k = 0.8 + r() * 0.35; g.fillStyle = `rgb(${150 * k},${70 * k},${45 * k})`; g.fillRect(x * 34 + (y % 2) * 17 + 2, y * 16 + 2, 30, 12); }
    }, [2, 2]), roughness: 0.9 }),
    mouth: new THREE.MeshBasicMaterial({ color: '#ff7a20', toneMapped: false }),
    roche: new THREE.MeshStandardMaterial({ map: canvasTex('roche-falaise', 512, 512, (g) => {
      g.fillStyle = '#6a5a52'; g.fillRect(0, 0, 512, 512);
      const r = rand(44);
      for (let i = 0; i < 160; i++) { const k = 0.7 + r() * 0.5; g.fillStyle = `rgba(${130 * k},${112 * k},${100 * k},0.55)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 10 + r() * 30, r() * 3, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = 'rgba(30,20,20,0.45)'; g.lineWidth = 3;
      for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 80, y + 20 + r() * 60); g.stroke(); }
    }, [4, 2]), roughness: 1 }),
    bois: new THREE.MeshStandardMaterial({ color: '#4a2a14', roughness: 0.8 }),
  }), []);
  const flick = 1 + Math.sin(frame * 0.9) * 0.1 + Math.sin(frame * 2.3) * 0.05;
  return (
    <group>
      <Mer frame={frame} y={-25} amb="crepuscule" shadowSize={12} />
      {/* rocher et plateau */}
      <mesh position={[0, -13, 2]} material={mats.roche} receiveShadow><boxGeometry args={[60, 26, 16]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 1]} material={mats.dalle} receiveShadow><planeGeometry args={[20, 12]} /></mesh>
      {/* parapet à embrasures face à la mer */}
      {[-8.5, -5.5, -1.5, 2.5, 6.5, 9].map((x, i) => <mesh key={i} position={[x, 0.75, -5]} material={mats.pierre} castShadow receiveShadow><boxGeometry args={[i === 0 || i === 5 ? 3 : 2.4, 1.5, 1.2]} /></mesh>)}
      {FORT_CANONS.map((p) => <mesh key={p[0]} position={[p[0], 0.25, -5]} material={mats.pierre}><boxGeometry args={[1.6, 0.5, 1.2]} /></mesh>)}
      <mesh position={[0, -2.5, -5.62]} material={mats.pierre}><boxGeometry args={[20, 5, 0.1]} /></mesh>
      {FORT_CANONS.map((p, i) => <Canon key={i} at={p} ry={Math.PI / 2} L={2.3} flash={flashes[i]} />)}
      {/* le four à boulets : bouche en arc vers +x, cheminée */}
      {four && (
        <group position={FOUR_AT}>
          <mesh position={[0, 0.9, 0]} material={mats.brique} castShadow receiveShadow><boxGeometry args={[2.2, 1.8, 2.4]} /></mesh>
          <mesh position={[0, 1.9, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brique} castShadow><cylinderGeometry args={[1.1, 1.1, 2.4, 20, 1, false, 0, Math.PI]} /></mesh>
          <mesh position={[-0.4, 3.4, 0.4]} material={mats.brique} castShadow><boxGeometry args={[0.6, 2.2, 0.6]} /></mesh>
          <mesh position={[1.105, 0.75, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.mouth}><planeGeometry args={[0.8, 0.6]} /></mesh>
          <mesh position={[1.105, 1.05, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.mouth}><circleGeometry args={[0.4, 20, 0, Math.PI]} /></mesh>
          {/* grille devant la bouche : les boulets rougis qu'on vient de sortir */}
          <mesh position={[1.4, 0.5, 0]}><boxGeometry args={[0.45, 0.04, 0.8]} /><meshStandardMaterial color="#2a2420" metalness={0.6} roughness={0.5} /></mesh>
          {[0.4, 0.5].map((y, i) => <mesh key={y} position={[1.4 + (i ? 0.2 : -0.2), y / 2, 0]}><boxGeometry args={[0.04, y, 0.8]} /><meshStandardMaterial color="#2a2420" metalness={0.6} /></mesh>)}
          {[-0.25, 0, 0.25].map((z) => <Boulet key={z} at={[1.4, 0.59, z]} rouge={1} light={false} />)}
          <pointLight position={[1.8, 0.9, 0]} intensity={8 * flick} distance={7} decay={2} color="#ff7a30" />
          <mesh position={[0, 0.06, 1.6]} material={mats.bois}><boxGeometry args={[1.4, 0.12, 0.6]} /></mesh>
        </group>
      )}
      {/* braseros */}
      {[[-7.5, 0, -3.8], [7.5, 0, -3.8]].map((p, i) => (
        <group key={i} position={p as V3}>
          <mesh position={[0, 0.5, 0]} material={mats.bois}><cylinderGeometry args={[0.06, 0.08, 1, 8]} /></mesh>
          <mesh position={[0, 1.05, 0]}><cylinderGeometry args={[0.28, 0.16, 0.2, 12]} /><meshStandardMaterial color="#2a2420" metalness={0.5} /></mesh>
          <mesh position={[0, 1.25, 0]}><coneGeometry args={[0.22, 0.5 * flick, 10]} /><meshBasicMaterial color="#ffa030" toneMapped={false} /></mesh>
          <pointLight position={[0, 1.4, 0]} intensity={5 * flick} distance={7} decay={2} color="#ff9a40" />
        </group>
      ))}
      <Pile at={[2.5, 0, 1.2]} n={4} />
      <Tonneau at={[6.5, 0, 2.5]} label="POUDRE" ry={-0.8} />
    </group>
  );
};

// ---------- le fond de la mer
export const SURFACE = 14;
export const Fond: React.FC<{ frame: number; epave?: boolean; coque?: boolean }> = ({ frame, epave = false, coque = false }) => {
  const mats = useMemo(() => ({
    sable: new THREE.MeshStandardMaterial({ map: canvasTex('sable', 512, 512, (g) => {
      g.fillStyle = '#c8b88a'; g.fillRect(0, 0, 512, 512);
      const r = rand(6);
      for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '255,250,230' : '90,80,60'},${r() * 0.18})`; g.fillRect(r() * 512, r() * 512, 3 + r() * 6, 2); }
      g.strokeStyle = 'rgba(120,100,70,0.25)'; g.lineWidth = 4;
      for (let y = 0; y < 512; y += 28) { g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x / 40 + y) * 6); g.stroke(); }
    }, [12, 12]), roughness: 1 }),
    surface: new THREE.MeshBasicMaterial({ color: '#4ab4dc', transparent: true, opacity: 0.7, side: THREE.DoubleSide, toneMapped: false }),
    ray: new THREE.MeshBasicMaterial({ color: '#bff0ff', transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    bois: new THREE.MeshStandardMaterial({ color: '#3a3020', roughness: 1 }),
    pierre: new THREE.MeshStandardMaterial({ color: '#7a7a70', roughness: 1 }),
    algue: new THREE.MeshStandardMaterial({ color: '#3a7a4a', roughness: 1, side: THREE.DoubleSide }),
  }), []);
  const rays = useMemo(() => { const r = rand(21); return Array.from({ length: 9 }, () => ({ x: (r() - 0.5) * 30, z: -r() * 30, w: 0.6 + r() * 1.6 })); }, []);
  const stones = useMemo(() => { const r = rand(33); return Array.from({ length: 40 }, () => ({ p: [(r() - 0.5) * 6, 0.05, -2 - r() * 7] as V3, s: 0.08 + r() * 0.16 })); }, []);
  return (
    <group>
      <color attach="background" args={['#0a3a5a']} />
      <fog attach="fog" args={['#0a3a5a', 3, 30]} />
      <hemisphereLight args={['#8ad8f0', '#0a2a3a', 0.8]} />
      <directionalLight position={[4, 20, 6]} intensity={1.4} color="#d8f4ff" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.sable} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, SURFACE, 0]} material={mats.surface}><planeGeometry args={[400, 400]} /></mesh>
      {rays.map((r, i) => <mesh key={i} position={[r.x + Math.sin(frame / 30 + i) * 0.3, SURFACE / 2, r.z]} rotation={[0, 0, 0.2]} material={mats.ray}><boxGeometry args={[r.w, SURFACE + 4, r.w]} /></mesh>)}
      {[[-3, -4], [2.5, -6], [-1, -9], [4, -3]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          {[0, 1, 2].map((k) => <mesh key={k} position={[k * 0.12 - 0.12, 0.4 + Math.sin(frame / 15 + k + i) * 0.03, 0]} rotation={[0, k, Math.sin(frame / 20 + k) * 0.15]} material={mats.algue}><planeGeometry args={[0.12, 0.8 + k * 0.2]} /></mesh>)}
        </group>
      ))}
      {epave && (
        <group>
          {/* membrures de la coque et lest */}
          {Array.from({ length: 7 }, (_, i) => (
            <group key={i} position={[-3 + i * 1.0, -0.2, -5]} rotation={[0, Math.PI / 2, 0]}>
              <mesh rotation={[0, 0, 0]} material={mats.bois}><torusGeometry args={[1.6 - Math.abs(i - 3) * 0.12, 0.09, 6, 16, Math.PI * 0.55]} /></mesh>
            </group>
          ))}
          <mesh position={[0, 0.06, -5]} material={mats.bois}><boxGeometry args={[7.4, 0.14, 0.3]} /></mesh>
          {stones.map((s, i) => <mesh key={i} position={s.p} material={mats.pierre} scale={[s.s * 1.4, s.s, s.s]}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
          <Canon at={[-1.4, 0.18, -2.5]} ry={0.5} affut={false} rust L={1.9} tilt={0.06} />
          <Canon at={[1.6, 0.18, -3.4]} ry={2.4} affut={false} rust L={1.7} />
          <Canon at={[0.2, 0.18, -6.5]} ry={-0.3} affut={false} rust L={2.0} />
          <Canon at={[-2.6, 0.18, -7]} ry={1.6} affut={false} rust L={1.8} />
          {/* ancre */}
          <group position={[3.2, 0.1, -6]} rotation={[-Math.PI / 2 + 0.1, 0, 0.6]}>
            <mesh material={mats.pierre}><cylinderGeometry args={[0.07, 0.07, 2.4, 8]} /></mesh>
            <mesh position={[0, -1.1, 0]} rotation={[0, 0, Math.PI]} material={mats.pierre}><torusGeometry args={[0.6, 0.07, 6, 16, Math.PI]} /></mesh>
          </group>
        </group>
      )}
      {coque && <Navire at={[0, SURFACE, -6]} ry={0} frame={frame} kind="marchand" trou voiles={false} />}
    </group>
  );
};

// ---------- le laboratoire de conservation
export const TABLE_Y = 0.9;
export const LABO_CANON: V3 = [-0.2, TABLE_Y + 0.12, -1.0];
export const PLATEAU: V3 = [0.75, TABLE_Y + 0.01, -0.75];
export const Labo: React.FC<{ frame: number }> = () => {
  const mats = useMemo(() => ({
    wall: new THREE.MeshStandardMaterial({ color: '#d8e2e6', roughness: 0.9 }),
    floor: new THREE.MeshStandardMaterial({ map: canvasTex('labo-sol', 256, 256, (g) => { g.fillStyle = '#9aa4a8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(0,0,0,0.15)'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } }, [6, 6]), roughness: 0.4 }),
    table: new THREE.MeshStandardMaterial({ color: '#c8ccd0', metalness: 0.6, roughness: 0.3 }),
    cuve: new THREE.MeshStandardMaterial({ color: '#4ab0d8', transparent: true, opacity: 0.55, roughness: 0.1 }),
    cuveBord: new THREE.MeshStandardMaterial({ color: '#2a5a7a', roughness: 0.5 }),
    tube: new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#f0faff', emissiveIntensity: 2 }),
    bois: new THREE.MeshStandardMaterial({ color: '#8a6a40', roughness: 0.8 }),
    plateau: new THREE.MeshStandardMaterial({ color: '#2a3a4a', roughness: 0.6 }),
    affiche: new THREE.MeshStandardMaterial({ map: textTex('affiche-qar', 768, 512, '#1a2a3a', [
      { text: "QUEEN ANNE'S REVENGE", size: 64, y: 150, color: '#F5D33A' },
      { text: 'Barbe Noire · 1718', size: 52, y: 250, color: '#F4F1EA' },
      { text: 'Caroline du Nord', size: 44, y: 340, color: '#9ac8e0' },
    ], '#F5D33A'), roughness: 0.6 }),
    etagere: new THREE.MeshStandardMaterial({ color: '#7a8a94', metalness: 0.4, roughness: 0.5 }),
    objet: new THREE.MeshStandardMaterial({ color: '#6a5a48', roughness: 0.95 }),
  }), []);
  const H = 3;
  return (
    <group>
      <color attach="background" args={['#d8e2e6']} />
      <hemisphereLight args={['#f4fbff', '#6a7a80', 0.9]} />
      <directionalLight position={[2, 2.8, 2.5]} intensity={1.0} color="#ffffff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0005} />
      <pointLight position={[0, 2.6, -0.8]} intensity={5} distance={7} decay={2} color="#f4faff" />
      {[-1.2, 1.2].map((x) => <mesh key={x} position={[x, H - 0.03, -0.8]} material={mats.tube}><boxGeometry args={[0.16, 0.04, 1.4]} /></mesh>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} material={mats.floor} receiveShadow><planeGeometry args={[8, 8]} /></mesh>
      <mesh position={[0, H / 2, -3]} material={mats.wall} receiveShadow><planeGeometry args={[8, H]} /></mesh>
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 4, H / 2, 0.5]} rotation={[0, -sx * Math.PI / 2, 0]} material={mats.wall}><planeGeometry args={[8, H]} /></mesh>)}
      <mesh position={[0, H, 0.5]} rotation={[Math.PI / 2, 0, 0]} material={mats.wall}><planeGeometry args={[8, 8]} /></mesh>
      {/* affiche du navire, étagère d'objets, cuves de conservation */}
      <mesh position={[-1.2, 1.9, -2.98]} material={mats.affiche}><planeGeometry args={[1.5, 1.0]} /></mesh>
      <group position={[1.5, 0, -2.75]}>
        {[0.5, 1.1, 1.7].map((y) => <mesh key={y} position={[0, y, 0]} material={mats.etagere}><boxGeometry args={[1.6, 0.04, 0.4]} /></mesh>)}
        {[0, 1.6].map((x) => <mesh key={x} position={[x - 0.8, 1.0, 0]} material={mats.etagere}><boxGeometry args={[0.04, 2, 0.4]} /></mesh>)}
        {[[-0.5, 0.56], [0, 0.56], [0.5, 0.56], [-0.4, 1.16], [0.3, 1.16], [-0.1, 1.76], [0.5, 1.76]].map(([x, y], i) => <mesh key={i} position={[x, y + 0.07, 0]} material={mats.objet}>{i % 2 ? <sphereGeometry args={[0.08, 12, 10]} /> : <boxGeometry args={[0.22, 0.14, 0.16]} />}</mesh>)}
      </group>
      {[-2.6, 2.7].map((x, i) => (
        <group key={x} position={[x, 0, i ? 0.6 : -1.6]}>
          <mesh position={[0, 0.4, 0]} material={mats.cuve}><boxGeometry args={[1.0, 0.8, 2.0]} /></mesh>
          <mesh position={[0, 0.81, 0]} material={mats.cuveBord}><boxGeometry args={[1.06, 0.04, 2.06]} /></mesh>
          <Canon at={[0, 0.2, 0]} ry={Math.PI / 2} affut={false} rust L={1.5} s={0.6} />
        </group>
      ))}
      {/* table de travail, le canon C19 posé sur deux cales */}
      <mesh position={[0.2, TABLE_Y - 0.02, -1.0]} material={mats.table} castShadow receiveShadow><boxGeometry args={[2.8, 0.04, 1.1]} /></mesh>
      {[[-1.1, -0.5], [1.5, -0.5], [-1.1, -1.5], [1.5, -1.5]].map(([x, z], i) => <mesh key={i} position={[x, TABLE_Y / 2, z]} material={mats.table}><boxGeometry args={[0.06, TABLE_Y, 0.06]} /></mesh>)}
      {[-0.65, 0.05].map((x) => <mesh key={x} position={[x, TABLE_Y + 0.05, -1.0]} material={mats.bois}><boxGeometry args={[0.12, 0.1, 0.4]} /></mesh>)}
      <Canon at={LABO_CANON} ry={0} affut={false} rust L={1.1} s={0.7} />
      <mesh position={[PLATEAU[0], PLATEAU[1], PLATEAU[2]]} material={mats.plateau} receiveShadow><boxGeometry args={[0.6, 0.02, 0.4]} /></mesh>
    </group>
  );
};
