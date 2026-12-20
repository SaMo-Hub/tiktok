import React, { useMemo } from 'react';
import * as THREE from 'three';
import { place } from '../../three/Instanced';
import { dirtTex, grassTex, rand, stoneTex } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Ciel, Nuages } from '../jarre3/Ville';
import { canvasTex } from '../hasard3/Decors';
import { InstancedSync } from '../loto3/objets';

// Décors de l'épisode 13 (la truie de Falaise, 1386). Unités : mètres, y en haut.
// - Tribunal : grande salle de pierre du vicomte. Estrade au fond (z = -4 → -2,6, dessus à ESTRADE_Y),
//   haute table drapée de bleu à fleurs de lys (devant en z = TABLE_Z), tapisserie au mur du fond,
//   box de bois au centre (BOX), bancs du public vers +z. Fenêtres hautes à gauche.
// - Rue : rue de Falaise en terre battue le long de z, maisons à colombages à |x| = 3,4, donjon du
//   château au bout (z = -70). `paris` : même rue, autres enduits et bannières (Paris, 1131).
// - Maison : pièce basse de la famille, âtre à gauche, berceau (BERCEAU), porte ouverte au fond.
// - Gibet : butte d'herbe d'hiver hors de la ville, gibet de bois (GIBET), ciel gris, remparts au loin.
// - Archives : salle d'archives d'aujourd'hui, rayonnages de boîtes grises, bureau à lampe verte
//   (dessus à BUREAU_Y, centre en z = BUREAU_Z).

export const ESTRADE_Y = 0.5;
export const TABLE_Z = -2.75;
export const TABLE_TOP = ESTRADE_Y + 0.85;
export const VICOMTE: V3 = [0, ESTRADE_Y, -3.25];
export const BOX: V3 = [0, 0, -0.4];
export const HUISSIER: V3 = [-1.35, 0, -1.7];
export const BERCEAU: V3 = [0.55, 0, -0.9];
export const GIBET: V3 = [0, 0, -6];
export const BUREAU_Y = 0.76;
export const BUREAU_Z = -1.1;

const mat = (color: string, roughness = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const WOOD = mat('#5a3a22', 0.7);
const WOOD_D = mat('#3a2416', 0.75);
const IRON = mat('#2a2a2e', 0.5, { metalness: 0.6 });
const ROPE = mat('#b89a64', 0.9);

const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; };

// Tapisserie bleue à fleurs de lys d'or
const lysPath = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath();
  g.moveTo(0, -40); g.bezierCurveTo(14, -24, 12, -6, 0, 6); g.bezierCurveTo(-12, -6, -14, -24, 0, -40);
  g.moveTo(-4, 0); g.bezierCurveTo(-30, -10, -40, 10, -22, 22); g.bezierCurveTo(-26, 8, -14, 4, -4, 10);
  g.moveTo(4, 0); g.bezierCurveTo(30, -10, 40, 10, 22, 22); g.bezierCurveTo(26, 8, 14, 4, 4, 10);
  g.rect(-16, 8, 32, 7);
  g.moveTo(-5, 15); g.lineTo(5, 15); g.lineTo(0, 34); g.closePath();
  g.fill(); g.restore();
};
const tapisserieTex = () => canvasTex('truie-tapisserie', 512, 640, (g) => {
  g.fillStyle = '#1E3A7A'; g.fillRect(0, 0, 512, 640);
  g.fillStyle = '#E0B040';
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) lysPath(g, 64 + c * 128 + (r % 2) * 64 - 32, 70 + r * 104, 1.1);
  g.strokeStyle = '#E0B040'; g.lineWidth = 22; g.strokeRect(11, 11, 490, 618);
  g.strokeStyle = '#8A1A1A'; g.lineWidth = 8; g.strokeRect(30, 30, 452, 580);
});
const nappeTex = () => canvasTex('truie-nappe', 1024, 256, (g) => {
  g.fillStyle = '#23428A'; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = '#E0B040';
  for (let c = 0; c < 8; c++) lysPath(g, 64 + c * 128, 120, 1.3);
  g.fillRect(0, 226, 1024, 30);
  for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 16, 236); g.lineTo(x + 32, 256); g.fill(); }
});

// Bougie : cierge + flamme émissive + petite lumière
export const Bougie: React.FC<{ at: V3; f: number; h?: number; light?: number }> = ({ at, f, h = 0.22, light = 0.6 }) => {
  const fl = 1 + Math.sin(f * 0.9 + at[0] * 7) * 0.12;
  return (
    <group position={at}>
      <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.025, 0.028, h, 10]} /><meshStandardMaterial color="#F2E8CC" roughness={0.6} /></mesh>
      <mesh position={[0, h + 0.03, 0]} scale={[1, 1.6 * fl, 1]}><sphereGeometry args={[0.018, 8, 8]} /><meshBasicMaterial color="#FFD27A" toneMapped={false} /></mesh>
      {light > 0 && <pointLight position={[0, h + 0.08, 0]} intensity={light * fl} distance={3} decay={2} color="#ffb860" />}
    </group>
  );
};

// Banc de bois
const Banc: React.FC<{ at: V3; w?: number }> = ({ at, w = 2.4 }) => (
  <group position={at}>
    <mesh position={[0, 0.45, 0]} material={WOOD} castShadow receiveShadow><boxGeometry args={[w, 0.07, 0.4]} /></mesh>
    {[-w / 2 + 0.15, w / 2 - 0.15].map((x) => <mesh key={x} position={[x, 0.22, 0]} material={WOOD_D}><boxGeometry args={[0.07, 0.44, 0.34]} /></mesh>)}
  </group>
);

export type TribunalProps = { frame: number; nuit?: boolean };
export const Tribunal: React.FC<TribunalProps> = ({ frame }) => {
  const m = useMemo(() => ({
    floor: new THREE.MeshStandardMaterial({ map: rep(stoneTex('truie-dalles', [150, 140, 128]), 6, 6), roughness: 0.75 }),
    wall: new THREE.MeshStandardMaterial({ map: rep(stoneTex('truie-mur', [176, 160, 132]), 5, 3), roughness: 0.9, side: THREE.DoubleSide }),
    tapis: new THREE.MeshStandardMaterial({ map: tapisserieTex(), roughness: 0.9 }),
    nappe: new THREE.MeshStandardMaterial({ map: nappeTex(), roughness: 0.85 }),
    win: new THREE.MeshBasicMaterial({ color: '#dfefff', toneMapped: false }),
    shaft: new THREE.MeshBasicMaterial({ color: '#fff2d0', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }),
  }), []);
  const H = 5;
  return (
    <group>
      <color attach="background" args={['#1a140e']} />
      <hemisphereLight args={['#ffe8c8', '#3a2a1a', 0.55]} />
      <directionalLight position={[-6, 7, 2]} intensity={1.6} color="#fff0d0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0005} />
      <pointLight position={[0, 3.2, 0]} intensity={3} distance={10} decay={2} color="#ffd8a0" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} material={m.floor} receiveShadow><planeGeometry args={[9, 10]} /></mesh>
      <mesh position={[0, H / 2, -4]} material={m.wall} receiveShadow><planeGeometry args={[9, H]} /></mesh>
      <mesh position={[0, H / 2, 5.5]} rotation={[0, Math.PI, 0]} material={m.wall}><planeGeometry args={[9, H]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 4.5, H / 2, 0.75]} rotation={[0, -s * Math.PI / 2, 0]} material={m.wall} receiveShadow><planeGeometry args={[9.5, H]} /></mesh>)}
      {/* charpente */}
      <mesh position={[0, H, 0.75]} rotation={[Math.PI / 2, 0, 0]} material={WOOD_D}><planeGeometry args={[9, 9.5]} /></mesh>
      {[-3, -1, 1, 3].map((z) => <mesh key={z} position={[0, H - 0.2, z]} material={WOOD} castShadow><boxGeometry args={[9, 0.3, 0.3]} /></mesh>)}
      {/* fenêtres hautes et rais de lumière (mur de gauche) */}
      {[-2.2, 0.6, 3.2].map((z) => (
        <group key={z}>
          <mesh position={[-4.48, 3.4, z]} rotation={[0, Math.PI / 2, 0]} material={m.win}><planeGeometry args={[0.7, 1.4]} /></mesh>
          <mesh position={[-4.47, 4.12, z]} rotation={[0, Math.PI / 2, 0]} material={m.win}><circleGeometry args={[0.35, 16, 0, Math.PI]} /></mesh>
          <mesh position={[-2.6, 2.1, z + 0.3]} rotation={[0, 0, -0.75]} material={m.shaft}><planeGeometry args={[0.7, 5]} /></mesh>
        </group>
      ))}
      {/* estrade, tapisserie, haute table du vicomte */}
      <mesh position={[0, ESTRADE_Y / 2, -3.3]} material={WOOD_D} receiveShadow castShadow><boxGeometry args={[6, ESTRADE_Y, 1.4]} /></mesh>
      <mesh position={[0, 2.9, -3.97]} material={m.tapis}><planeGeometry args={[2.6, 3.25]} /></mesh>
      <mesh position={[0, ESTRADE_Y + 0.42, TABLE_Z]} material={WOOD} castShadow><boxGeometry args={[3.2, 0.84, 0.6]} /></mesh>
      <mesh position={[0, TABLE_TOP - 0.24, TABLE_Z + 0.305]} material={m.nappe}><planeGeometry args={[3.24, 0.62]} /></mesh>
      {/* fauteuil à haut dossier */}
      <mesh position={[0, ESTRADE_Y + 1.25, -3.75]} material={WOOD_D} castShadow><boxGeometry args={[1.0, 2.5, 0.12]} /></mesh>
      <mesh position={[0, ESTRADE_Y + 2.55, -3.75]} material={WOOD_D}><coneGeometry args={[0.55, 0.4, 4]} /></mesh>
      {/* sur la table : registre, encrier, bougies */}
      <mesh position={[-0.9, TABLE_TOP + 0.02, TABLE_Z]} rotation={[0, 0.2, 0]}><boxGeometry args={[0.45, 0.04, 0.32]} /><meshStandardMaterial color="#efe4c4" roughness={0.9} /></mesh>
      <mesh position={[0.8, TABLE_TOP + 0.04, TABLE_Z]} material={IRON}><cylinderGeometry args={[0.04, 0.05, 0.08, 10]} /></mesh>
      {[-1.4, 1.4].map((x) => <Bougie key={x} at={[x, TABLE_TOP, TABLE_Z - 0.1]} f={frame} light={0.8} />)}
      {/* box de l'accusée : barrière de bois */}
      <group position={BOX}>
        {[[-0.75, 0, 0.02, 1.25], [0.75, 0, 0.02, 1.25]].map(([x, , , d], i) => (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, 0.88, 0]} material={WOOD} castShadow><boxGeometry args={[0.07, 0.07, d]} /></mesh>
            {[-0.55, 0, 0.55].map((z) => <mesh key={z} position={[0, 0.45, z]} material={WOOD_D} castShadow><boxGeometry args={[0.07, 0.9, 0.07]} /></mesh>)}
          </group>
        ))}
        <group position={[0, 0, -0.6]}>
          <mesh position={[0, 0.88, 0]} material={WOOD} castShadow><boxGeometry args={[1.57, 0.07, 0.07]} /></mesh>
          {[-0.5, 0, 0.5].map((x) => <mesh key={x} position={[x, 0.45, 0]} material={WOOD_D}><boxGeometry args={[0.07, 0.9, 0.07]} /></mesh>)}
        </group>
        <mesh position={[0, 0.03, 0]} material={WOOD_D} receiveShadow><boxGeometry args={[1.5, 0.06, 1.2]} /></mesh>
        {/* paille */}
        <mesh position={[0, 0.07, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.55, 20]} /><meshStandardMaterial color="#d8b860" roughness={1} /></mesh>
      </group>
      {/* bancs du public */}
      {[1.4, 2.3, 3.2, 4.1].map((z) => [-2, 2].map((x) => <Banc key={`${x}${z}`} at={[x, 0, z]} />))}
      {/* torchères murales */}
      {[[-4.35, -1], [4.35, -1], [4.35, 2.5]].map(([x, z], i) => (
        <group key={i} position={[x, 2.4, z]}>
          <mesh material={IRON}><cylinderGeometry args={[0.04, 0.03, 0.4, 8]} /></mesh>
          <mesh position={[0, 0.28, 0]} scale={[1, 1.5 + Math.sin(frame * 0.7 + i) * 0.15, 1]}><coneGeometry args={[0.07, 0.18, 8]} /><meshBasicMaterial color="#ffb040" toneMapped={false} /></mesh>
          <pointLight position={[x > 0 ? -0.3 : 0.3, 0.3, 0]} intensity={1.6} distance={5} decay={2} color="#ff9a40" />
        </group>
      ))}
    </group>
  );
};

// ---- Rue de Falaise (ou de Paris) : maisons à colombages
const colombageTex = (enduit: string, bois: string, seed: number) => canvasTex(`colombage-${enduit}-${seed}`, 256, 512, (g) => {
  g.fillStyle = enduit; g.fillRect(0, 0, 256, 512);
  const r = rand(seed);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; g.beginPath(); g.arc(r() * 256, r() * 512, 10 + r() * 30, 0, 7); g.fill(); }
  g.fillStyle = bois;
  for (const y of [0, 248, 492]) g.fillRect(0, y, 256, 20);
  for (const x of [0, 120, 236]) g.fillRect(x, 0, 20, 512);
  g.lineWidth = 16; g.strokeStyle = bois;
  g.beginPath(); g.moveTo(10, 258); g.lineTo(128, 10); g.moveTo(246, 258); g.lineTo(128, 10); g.moveTo(10, 502); g.lineTo(128, 266); g.moveTo(246, 502); g.lineTo(128, 266); g.stroke();
});
const ENDUITS = ['#E8DCC0', '#E4CFA8', '#D8C8B0', '#EADBB8'];
const ENDUITS_PARIS = ['#D8D0C4', '#CFC2AE', '#E0D6C6', '#C8BCA8'];

const Maison: React.FC<{ x: number; z: number; side: 1 | -1; seed: number; paris: boolean }> = ({ x, z, side, seed, paris }) => {
  const r = rand(seed);
  const w = 3.4 + r() * 1.2;
  const h1 = 2.6, h2 = 2.4;
  const m = useMemo(() => {
    const e = (paris ? ENDUITS_PARIS : ENDUITS)[seed % 4];
    return {
      bas: new THREE.MeshStandardMaterial({ map: stoneTex('truie-socle', [160, 146, 120]), roughness: 0.9 }),
      haut: new THREE.MeshStandardMaterial({ map: colombageTex(e, '#4a2e1a', seed % 4), roughness: 0.85 }),
      toit: mat(paris ? '#5a5048' : ['#7a3a28', '#6a4030', '#5a3a2a'][seed % 3], 0.85),
    };
  }, [seed, paris]);
  const door = r() > 0.4;
  return (
    <group position={[x, 0, z]} rotation={[0, side === 1 ? -Math.PI / 2 : Math.PI / 2, 0]}>
      <mesh position={[0, h1 / 2, -1.4]} material={m.bas} castShadow receiveShadow><boxGeometry args={[w, h1, 2.8]} /></mesh>
      {/* étage en encorbellement */}
      <mesh position={[0, h1 + h2 / 2, -1.2]} material={m.haut} castShadow><boxGeometry args={[w, h2, 3.2]} /></mesh>
      <mesh position={[0, h1 + h2 + 1.0, -1.2]} scale={[w / 2.8, 1, 1.25]} material={m.toit} castShadow><coneGeometry args={[2.0, 2.0, 4, 1, false, Math.PI / 4]} /></mesh>
      {door && <mesh position={[-w * 0.2, 1.0, 0.01]} material={WOOD_D}><planeGeometry args={[0.95, 2.0]} /></mesh>}
      <mesh position={[w * 0.22, 1.5, 0.01]} material={mat('#2a2018', 0.9)}><planeGeometry args={[0.7, 0.6]} /></mesh>
      {[-0.8, 0.8].map((dx) => <mesh key={dx} position={[dx, h1 + 1.2, 0.41]} material={mat('#3a2a1a', 0.9)}><planeGeometry args={[0.55, 0.7]} /></mesh>)}
    </group>
  );
};

export const Donjon: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => {
  const st = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(stoneTex('truie-donjon', [190, 176, 150]), 3, 4), roughness: 0.9 }), []);
  const rock = useMemo(() => mat('#7a7468', 1, { flatShading: true }), []);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 5, 0]} material={rock}><icosahedronGeometry args={[14, 1]} /></mesh>
      <mesh position={[0, 24, 0]} material={st} castShadow><boxGeometry args={[12, 20, 10]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 9, 20, 2]} material={st}><cylinderGeometry args={[2.6, 2.8, 16, 12]} /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-5 + i * 2, 34.6, 5]} material={st}><boxGeometry args={[1.1, 1.2, 0.8]} /></mesh>)}
      <mesh position={[-14, 14, 4]} material={st}><boxGeometry args={[14, 6, 2]} /></mesh>
    </group>
  );
};

export const Rue: React.FC<{ frame: number; paris?: boolean }> = ({ frame, paris = false }) => {
  const ground = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(dirtTex(), 3, 18), roughness: 1, color: paris ? '#c8bca8' : '#b0a080' }), [paris]);
  const houses = useMemo(() => {
    const out: { x: number; z: number; side: 1 | -1; seed: number }[] = [];
    let k = 0;
    for (const side of [-1, 1] as const) for (let z = 6; z > -60; z -= 4.4) out.push({ x: side * 3.4, z, side, seed: (k++ * 7 + (side > 0 ? 3 : 0)) });
    return out;
  }, []);
  // flaques de boue
  const flaques = useMemo(() => { const r = rand(4); return Array.from({ length: 10 }, () => [(r() - 0.5) * 4, 6 - r() * 50, 0.4 + r() * 0.8] as const); }, []);
  return (
    <group>
      <Ciel top={paris ? '#7aa8d8' : '#8ab4dc'} mid="#c8dcec" horizon="#f2ead8" id={paris ? 'paris1131' : 'falaise'} />
      <fog attach="fog" args={['#e8e0d0', 25, 140]} />
      <hemisphereLight args={['#fff4e0', '#6a5a40', 0.95]} />
      <directionalLight position={[8, 14, 6]} intensity={2.6} color="#fff0d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.0004} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -25]} material={ground} receiveShadow><planeGeometry args={[30, 80]} /></mesh>
      {flaques.map(([x, z, r], i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, z]} scale={[1.4, 1, 1]}><circleGeometry args={[r, 16]} /><meshStandardMaterial color="#6a5232" roughness={0.25} metalness={0.1} /></mesh>)}
      {houses.map((h) => <Maison key={`${h.side}${h.z}`} {...h} paris={paris} />)}
      {!paris && <Donjon at={[0, 0, -95]} s={1.2} />}
      {paris && (
        <group position={[0, 0, -75]}>
          {/* clocher d'église au bout de la rue */}
          <mesh position={[0, 10, 0]} material={mat('#cfc4b0', 0.9)}><boxGeometry args={[8, 20, 8]} /></mesh>
          <mesh position={[0, 24, 0]} material={mat('#5a5048', 0.85)}><coneGeometry args={[6, 9, 4]} /></mesh>
        </group>
      )}
      <Nuages y={45} z={-120} spread={220} color="#ffffff" />
      {/* tonneaux, paille, enseigne */}
      {[[-2.4, -3], [2.3, -9], [-2.5, -15]].map(([x, z], i) => <mesh key={i} position={[x, 0.42, z]} material={WOOD} castShadow><cylinderGeometry args={[0.32, 0.32, 0.84, 14]} /></mesh>)}
      {[[2.2, 1.5], [-2.0, -6.5]].map(([x, z], i) => <mesh key={i} position={[x, 0.15, z]} scale={[1.4, 0.45, 1]}><sphereGeometry args={[0.5, 12, 8]} /><meshStandardMaterial color="#d8b860" roughness={1} /></mesh>)}
      <group position={[2.6, 3.2, -4]}>
        <mesh material={IRON}><boxGeometry args={[0.9, 0.05, 0.05]} /></mesh>
        <mesh position={[-0.2, -0.4, 0]} rotation={[0, 0, Math.sin(frame / 20) * 0.05]} material={mat(paris ? '#8a2a22' : '#2E4A8A', 0.7)}><boxGeometry args={[0.6, 0.7, 0.04]} /></mesh>
      </group>
    </group>
  );
};

// ---- Maison de la famille (intérieur)
export const Interieur: React.FC<{ frame: number }> = ({ frame }) => {
  const m = useMemo(() => ({
    wall: new THREE.MeshStandardMaterial({ map: colombageTex('#D8C8A8', '#4a2e1a', 9), roughness: 0.9, side: THREE.DoubleSide }),
    floor: new THREE.MeshStandardMaterial({ map: rep(dirtTex(), 2, 2), color: '#9a8a6a', roughness: 1 }),
    stone: new THREE.MeshStandardMaterial({ map: stoneTex('truie-atre', [140, 128, 110]), roughness: 0.9 }),
    day: new THREE.MeshBasicMaterial({ color: '#fff6dc', toneMapped: false }),
  }), []);
  const fl = 1 + Math.sin(frame * 0.8) * 0.1 + Math.sin(frame * 1.9) * 0.06;
  return (
    <group>
      <color attach="background" args={['#120c08']} />
      <hemisphereLight args={['#ffe0b8', '#2a1a10', 0.35]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={m.floor} receiveShadow><planeGeometry args={[6, 6]} /></mesh>
      <mesh position={[0, 1.4, -2.5]} material={m.wall} receiveShadow><planeGeometry args={[6, 2.8]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 2.4, 1.4, 0]} rotation={[0, -s * Math.PI / 2, 0]} material={m.wall} receiveShadow><planeGeometry args={[6, 2.8]} /></mesh>)}
      <mesh position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]} material={WOOD_D}><planeGeometry args={[6, 6]} /></mesh>
      {[-1.5, 0, 1.5].map((z) => <mesh key={z} position={[0, 2.68, z]} material={WOOD} castShadow><boxGeometry args={[5, 0.2, 0.2]} /></mesh>)}
      {/* porte ouverte au fond, sur la lumière du jour */}
      <mesh position={[-0.9, 1.0, -2.49]} material={m.day}><planeGeometry args={[0.95, 2.0]} /></mesh>
      <mesh position={[-1.55, 1.0, -2.2]} rotation={[0, 1.1, 0]} material={WOOD_D} castShadow><boxGeometry args={[0.95, 2.0, 0.05]} /></mesh>
      <spotLight position={[-0.9, 1.9, -3.4]} target-position={[-0.4, 0, 0]} angle={0.6} penumbra={0.6} intensity={30} distance={8} decay={2} color="#fff2d8" castShadow />
      {/* âtre et feu à gauche */}
      <group position={[-2.1, 0, 0.6]}>
        <mesh position={[0, 0.6, 0]} material={m.stone} castShadow><boxGeometry args={[0.6, 1.2, 1.4]} /></mesh>
        <mesh position={[0.2, 0.35, 0]} material={mat('#140a06', 1)}><boxGeometry args={[0.3, 0.6, 0.9]} /></mesh>
        {[-0.2, 0, 0.2].map((z, i) => <mesh key={z} position={[0.32, 0.2, z]} scale={[1, fl * (1 + i * 0.1), 1]}><coneGeometry args={[0.1, 0.35, 8]} /><meshBasicMaterial color={i === 1 ? '#ffd060' : '#ff8a30'} toneMapped={false} /></mesh>)}
        <pointLight position={[0.7, 0.6, 0]} intensity={4 * fl} distance={6} decay={2} color="#ff9a48" castShadow />
      </group>
      {/* table, écuelles */}
      <mesh position={[1.6, 0.72, 0.9]} material={WOOD} castShadow><boxGeometry args={[0.8, 0.06, 1.3]} /></mesh>
      {[[1.3, 0.4], [1.9, 0.4], [1.3, 1.4], [1.9, 1.4]].map(([x, z], i) => <mesh key={i} position={[x, 0.36, z]} material={WOOD_D}><boxGeometry args={[0.06, 0.72, 0.06]} /></mesh>)}
      <Berceau at={BERCEAU} />
    </group>
  );
};

// Berceau de bois à bascule, drap blanc (vide : l'enfant n'est jamais montré)
export const Berceau: React.FC<{ at: V3; ry?: number; rock?: number }> = ({ at, ry = -0.4, rock = 0 }) => (
  <group position={at} rotation={[0, ry, rock]}>
    <mesh position={[0, 0.38, 0]} material={WOOD} castShadow><boxGeometry args={[0.5, 0.3, 0.85]} /></mesh>
    <mesh position={[0, 0.54, 0]} material={mat('#F2EDE0', 0.9)}><boxGeometry args={[0.42, 0.04, 0.77]} /></mesh>
    <mesh position={[0, 0.62, -0.4]} material={WOOD}><boxGeometry args={[0.5, 0.5, 0.05]} /></mesh>
    {[-0.34, 0.34].map((z) => <mesh key={z} position={[0, 0.12, z]} rotation={[0, Math.PI / 2, 0]} material={WOOD_D}><torusGeometry args={[0.3, 0.025, 6, 16, Math.PI]} /></mesh>)}
  </group>
);

// ---- Le gibet de Falaise, hors de la ville, un jour d'hiver
export const Gibet: React.FC<{ frame: number; corde?: number }> = ({ frame, corde = 0 }) => {
  const m = useMemo(() => ({
    grass: new THREE.MeshStandardMaterial({ map: rep(grassTex(), 30, 30), color: '#a8a890', roughness: 1 }),
    mur: new THREE.MeshStandardMaterial({ map: rep(stoneTex('truie-rempart', [170, 160, 140]), 20, 1), roughness: 0.95 }),
  }), []);
  const crowd = useMemo(() => {
    const r = rand(21);
    const out: THREE.Matrix4[] = [];
    for (let i = 0; i < 70; i++) {
      const a = -Math.PI * 0.85 + r() * Math.PI * 0.7;
      const d = 7 + r() * 6;
      out.push(place(GIBET[0] + Math.cos(a) * d * 1.2, 0, GIBET[2] - 2.5 + Math.sin(a) * d * 0.7, 0, 1, 0.9 + r() * 0.3));
    }
    return out;
  }, []);
  const bodyGeo = useMemo(() => { const g = new THREE.CapsuleGeometry(0.26, 0.7, 4, 10); g.translate(0, 0.62, 0); return g; }, []);
  const headGeo = useMemo(() => { const g = new THREE.SphereGeometry(0.28, 14, 10); g.translate(0, 1.45, 0); return g; }, []);
  const coats = useMemo(() => [mat('#6a4a3a'), mat('#4a5a6a'), mat('#7a6a4a')], []);
  const skin = useMemo(() => mat('#f2d2b4', 0.7), []);
  const swing = Math.sin(frame / 18) * 0.06;
  return (
    <group>
      <Ciel top="#7a8494" mid="#aab2bc" horizon="#d8dad8" id="hiver" />
      <fog attach="fog" args={['#c8ccd0', 20, 160]} />
      <hemisphereLight args={['#dfe6f0', '#5a5a48', 1.0]} />
      <directionalLight position={[-10, 12, 8]} intensity={1.4} color="#eef2ff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-bias={-0.0004} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} material={m.grass} receiveShadow><planeGeometry args={[220, 220]} /></mesh>
      {/* butte sous le gibet */}
      <mesh position={[GIBET[0], -1.7, GIBET[2]]} scale={[1, 0.25, 1]} material={m.grass} receiveShadow><sphereGeometry args={[7.5, 32, 16]} /></mesh>
      {/* gibet : deux poteaux, traverse, échelle, corde */}
      <group position={[GIBET[0], 0.15, GIBET[2]]}>
        {[-1.3, 1.3].map((x) => <mesh key={x} position={[x, 2.1, 0]} material={WOOD_D} castShadow><boxGeometry args={[0.24, 4.2, 0.24]} /></mesh>)}
        <mesh position={[0, 4.15, 0]} material={WOOD_D} castShadow><boxGeometry args={[3.3, 0.24, 0.26]} /></mesh>
        {[-1, 1].map((k) => <mesh key={k} position={[k * 1.0, 3.75, 0]} rotation={[0, 0, k * 0.8]} material={WOOD_D}><boxGeometry args={[0.12, 0.8, 0.12]} /></mesh>)}
        <group position={[0.35, 4.03, 0]} rotation={[swing, 0, swing * 0.5]}>
          <mesh position={[0, -0.55 - corde * 0.3, 0]} material={ROPE}><cylinderGeometry args={[0.022, 0.022, 1.1 + corde * 0.6, 6]} /></mesh>
          <mesh position={[0, -1.2 - corde * 0.6, 0]} material={ROPE}><torusGeometry args={[0.15, 0.025, 6, 16]} /></mesh>
        </group>
        <group position={[-0.7, 0, 0.6]} rotation={[-0.3, 0.2, 0]}>
          {[-0.22, 0.22].map((x) => <mesh key={x} position={[x, 1.6, 0]} material={WOOD}><boxGeometry args={[0.06, 3.3, 0.06]} /></mesh>)}
          {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[0, 0.3 + i * 0.38, 0]} material={WOOD}><boxGeometry args={[0.44, 0.04, 0.05]} /></mesh>)}
        </group>
      </group>
      {/* foule lointaine (silhouettes) */}
      {coats.map((c, k) => <InstancedSync key={k} geo={bodyGeo} mat={c} mats={crowd.filter((_, i) => i % 3 === k)} shadow />)}
      <InstancedSync geo={headGeo} mat={skin} mats={crowd} />
      {/* remparts et donjon de Falaise au loin */}
      <mesh position={[0, 3, -60]} material={m.mur}><boxGeometry args={[160, 6, 2]} /></mesh>
      {[-40, -10, 22, 55].map((x) => <mesh key={x} position={[x, 5, -59]} material={m.mur}><cylinderGeometry args={[3, 3.2, 10, 12]} /></mesh>)}
      <Donjon at={[-18, 0, -78]} s={1} />
      {/* arbres nus */}
      {[[-14, -18], [12, -24], [18, -10], [-20, -6]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 2, 0]} material={WOOD_D}><cylinderGeometry args={[0.12, 0.22, 4, 6]} /></mesh>
          {[0.6, -0.7, 1.4].map((a, j) => <mesh key={j} position={[Math.sin(a) * 0.6, 3.6 + j * 0.3, Math.cos(a) * 0.3]} rotation={[0.3, a, 0.7 * Math.sign(a)]} material={WOOD_D}><cylinderGeometry args={[0.03, 0.07, 1.8, 5]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

// ---- Salle d'archives (aujourd'hui)
export const Archives: React.FC<{ frame: number }> = () => {
  const m = useMemo(() => ({
    wall: mat('#c8c4b8', 0.9, { side: THREE.DoubleSide }),
    floor: mat('#7a7468', 0.6),
    shelf: mat('#6a7078', 0.4, { metalness: 0.5 }),
    box: mat('#9a948a', 0.9),
    box2: mat('#b8a888', 0.9),
    lampe: mat('#2e6a4a', 0.35, { metalness: 0.3 }),
    bulb: new THREE.MeshBasicMaterial({ color: '#fff4d0', toneMapped: false }),
    desk: mat('#6a4a2e', 0.5),
  }), []);
  const boxes = useMemo(() => {
    const r = rand(31);
    const a: THREE.Matrix4[] = [], b: THREE.Matrix4[] = [];
    for (const z of [-2.6]) for (let x = -2.8; x < 2.8; x += 0.36) for (const y of [0.3, 0.85, 1.4, 1.95, 2.5]) {
      if (r() < 0.08) continue;
      (r() < 0.3 ? b : a).push(place(x, y + 0.17, z, (r() - 0.5) * 0.06));
    }
    for (const x of [-2.9, 2.9]) for (let z = -2.2; z < 1.5; z += 0.36) for (const y of [0.3, 0.85, 1.4, 1.95, 2.5]) {
      if (r() < 0.08) continue;
      (r() < 0.3 ? b : a).push(place(x, y + 0.17, z, Math.PI / 2 + (r() - 0.5) * 0.06));
    }
    return { a, b };
  }, []);
  const boxGeo = useMemo(() => new THREE.BoxGeometry(0.32, 0.34, 0.42), []);
  return (
    <group>
      <color attach="background" args={['#2a2a2a']} />
      <hemisphereLight args={['#f4f0e8', '#3a3630', 0.8]} />
      <directionalLight position={[2, 5, 4]} intensity={1.0} color="#f0f4ff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0005} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.floor} receiveShadow><planeGeometry args={[7, 7]} /></mesh>
      <mesh position={[0, 1.6, -2.95]} material={m.wall}><planeGeometry args={[7, 3.2]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 3.2, 1.6, 0]} rotation={[0, -s * Math.PI / 2, 0]} material={m.wall}><planeGeometry args={[7, 3.2]} /></mesh>)}
      {/* rayonnages */}
      {[0.3, 0.85, 1.4, 1.95, 2.5].map((y) => (
        <group key={y}>
          <mesh position={[0, y, -2.6]} material={m.shelf}><boxGeometry args={[6, 0.03, 0.5]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 2.9, y, -0.35]} material={m.shelf}><boxGeometry args={[0.5, 0.03, 4]} /></mesh>)}
        </group>
      ))}
      <InstancedSync geo={boxGeo} mat={m.box} mats={boxes.a} shadow />
      <InstancedSync geo={boxGeo} mat={m.box2} mats={boxes.b} shadow />
      {/* tubes du plafond */}
      {[-1, 1].map((x) => <mesh key={x} position={[x, 3.1, -0.5]} material={m.bulb}><boxGeometry args={[0.12, 0.04, 1.6]} /></mesh>)}
      <pointLight position={[0, 2.8, 0]} intensity={3} distance={8} decay={2} color="#f4f0ff" />
      {/* bureau, lampe verte */}
      <mesh position={[0, BUREAU_Y - 0.03, BUREAU_Z]} material={m.desk} castShadow receiveShadow><boxGeometry args={[1.8, 0.06, 0.9]} /></mesh>
      {[[-0.8, -0.38], [0.8, -0.38], [-0.8, 0.38], [0.8, 0.38]].map(([x, z], i) => <mesh key={i} position={[x, (BUREAU_Y - 0.06) / 2, BUREAU_Z + z]} material={m.desk}><boxGeometry args={[0.06, BUREAU_Y - 0.06, 0.06]} /></mesh>)}
      <group position={[0.6, BUREAU_Y, BUREAU_Z - 0.2]}>
        <mesh position={[0, 0.02, 0]} material={m.lampe}><cylinderGeometry args={[0.09, 0.1, 0.04, 16]} /></mesh>
        <mesh position={[0, 0.2, 0]} material={IRON}><cylinderGeometry args={[0.012, 0.012, 0.36, 8]} /></mesh>
        <mesh position={[-0.08, 0.4, 0.05]} rotation={[0, 0, 1.5708]} material={m.lampe}><cylinderGeometry args={[0.07, 0.07, 0.34, 16, 1, true]} /></mesh>
        <pointLight position={[-0.1, 0.32, 0.1]} intensity={1.2} distance={2.2} decay={2} color="#ffe6b0" />
      </group>
    </group>
  );
};
