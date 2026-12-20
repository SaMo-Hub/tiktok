import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { rand, skyTex, stoneTex, tileTex } from '../../three/textures';

// La capitale des Han vue de la terrase du palais : grande avenue au tapis rouge, armée en rangs
// (milliers de soldats instanciés), remparts et tour de porte à toits superposés, maisons à toits
// de tuiles, montagnes au loin. Repère : la balustrade de la terrasse est en z = 0, la ville vers -z.

const RED = new THREE.MeshStandardMaterial({ color: '#a8261c', roughness: 0.6 });
const DARK = new THREE.MeshStandardMaterial({ color: '#2a1a12', roughness: 0.7 });
const SKIN = new THREE.MeshStandardMaterial({ color: '#f1ece2', roughness: 0.7 });
const STEEL = new THREE.MeshStandardMaterial({ color: '#8a93a0', metalness: 0.7, roughness: 0.35 });
const PLASTER = new THREE.MeshStandardMaterial({ color: '#e8dcc4', roughness: 0.9 });
const GOLD = new THREE.MeshStandardMaterial({ color: '#c99a3a', metalness: 1, roughness: 0.35 });

// --- Instances : une liste de matrices partagée par plusieurs maillages (un par matière)
const Instanced: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; shadow?: boolean }> = ({ geo, mat, mats, shadow = false }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    mats.forEach((m, i) => ref.current!.setMatrixAt(i, m));
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [mats]);
  return <instancedMesh ref={ref} args={[geo, mat, mats.length]} castShadow={shadow} receiveShadow={shadow} frustumCulled={false} />;
};

const at = (x: number, y: number, z: number, ry = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(s, s, s));

// --- Armée : blocs de soldats en rangs serrés, de part et d'autre de l'avenue
const SOLDIER = {
  body: new THREE.CapsuleGeometry(0.24, 0.6, 4, 10).translate(0, 0.55, 0),
  head: new THREE.SphereGeometry(0.22, 12, 10).translate(0, 1.2, 0),
  helmet: new THREE.ConeGeometry(0.25, 0.3, 10).translate(0, 1.42, 0),
  spear: new THREE.CylinderGeometry(0.015, 0.015, 2.4, 5).translate(0.3, 1.2, 0),
  tip: new THREE.ConeGeometry(0.04, 0.18, 5).translate(0.3, 2.45, 0),
};

export const Armee: React.FC<{ blocks: { x: number; z: number; cols: number; rows: number }[]; frame: number; march?: number }> = ({ blocks, frame, march = 0 }) => {
  const mats = useMemo(() => {
    const r = rand(42);
    const out: THREE.Matrix4[] = [];
    for (const b of blocks) for (let i = 0; i < b.cols; i++) for (let j = 0; j < b.rows; j++) {
      const bob = march ? Math.abs(Math.sin(frame / 4 + (i + j) * 0.6)) * 0.06 * march : 0;
      out.push(at(b.x + i * 0.95 + (r() - 0.5) * 0.08, bob, b.z - j * 1.05 + (r() - 0.5) * 0.08));
    }
    return out;
  }, [blocks, frame, march]);
  return (
    <group>
      <Instanced geo={SOLDIER.body} mat={RED} mats={mats} />
      <Instanced geo={SOLDIER.head} mat={SKIN} mats={mats} />
      <Instanced geo={SOLDIER.helmet} mat={STEEL} mats={mats} />
      <Instanced geo={SOLDIER.spear} mat={DARK} mats={mats} />
      <Instanced geo={SOLDIER.tip} mat={STEEL} mats={mats} />
    </group>
  );
};

// --- Maisons : murs blancs, toits de tuiles en croupe, quelques murs rouges
const HOUSE = {
  wall: new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
  roof: new THREE.ConeGeometry(0.85, 0.7, 4, 1).rotateY(Math.PI / 4).scale(1.25, 1, 1.05).translate(0, 1.35, 0),
};
export const Maisons: React.FC<{ spots: { x: number; z: number; w: number; d: number; h: number; ry: number }[]; roof?: string }> = ({ spots, roof = '#33506a' }) => {
  const roofMat = useMemo(() => new THREE.MeshStandardMaterial({ map: tileTex('tiles-' + roof, roof), roughness: 0.6 }), [roof]);
  const walls = useMemo(() => spots.map((s) => new THREE.Matrix4().compose(new THREE.Vector3(s.x, 0, s.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.ry, 0)), new THREE.Vector3(s.w, s.h, s.d))), [spots]);
  const roofs = useMemo(() => spots.map((s) => new THREE.Matrix4().compose(new THREE.Vector3(s.x, (s.h - 1) * 1.0, s.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.ry, 0)), new THREE.Vector3(s.w, 1, s.d))), [spots]);
  return (
    <group>
      <Instanced geo={HOUSE.wall} mat={PLASTER} mats={walls} />
      <Instanced geo={HOUSE.roof} mat={roofMat} mats={roofs} />
    </group>
  );
};

// Quartier de maisons sur une zone rectangulaire (graine fixe)
export const quartier = (seed: number, x0: number, x1: number, z0: number, z1: number, n: number) => {
  const r = rand(seed);
  return Array.from({ length: n }, () => ({
    x: x0 + r() * (x1 - x0), z: z0 + r() * (z1 - z0), w: 3 + r() * 4, d: 3 + r() * 3, h: 2.2 + r() * 2.5, ry: (Math.floor(r() * 4) * Math.PI) / 2 + (r() - 0.5) * 0.1,
  }));
};

// --- Toit chinois à bords relevés (profil incurvé extrudé sur la longueur)
export const ChineseRoof: React.FC<{ w: number; d: number; h: number; color?: string; y: number }> = ({ w, d, h, color = '#2f4f6a', y }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-d / 2 - 0.6, 0.25);
    s.quadraticCurveTo(-d / 4, 0.05, 0, h);
    s.quadraticCurveTo(d / 4, 0.05, d / 2 + 0.6, 0.25);
    s.lineTo(d / 2 + 0.6, 0);
    s.quadraticCurveTo(d / 4, -0.15, 0, h - 0.25);
    s.quadraticCurveTo(-d / 4, -0.15, -d / 2 - 0.6, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: w + 1.2, bevelEnabled: false });
    g.translate(0, 0, -(w + 1.2) / 2);
    g.rotateY(Math.PI / 2);
    return g;
  }, [w, d, h]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tileTex('roof-' + color, color), roughness: 0.55, side: THREE.DoubleSide }), [color]);
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={geo} material={mat} castShadow />
      <mesh position={[0, h + 0.05, 0]} material={GOLD}><boxGeometry args={[w + 1.4, 0.18, 0.25]} /></mesh>
    </group>
  );
};

// --- Tour de porte : base en pierre percée, deux étages de bois rouge, deux toits relevés
export const TourPorte: React.FC<{ x?: number; z?: number; scale?: number; open?: boolean }> = ({ x = 0, z = 0, scale = 1, open = true }) => {
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ map: stoneTex('rampart', [168, 150, 124]), roughness: 0.9 }), []);
  return (
    <group position={[x, 0, z]} scale={scale}>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 4.5, 3.5, 0]} material={stone} castShadow receiveShadow><boxGeometry args={[6, 7, 6]} /></mesh>)}
      <mesh position={[0, 6, 0]} material={stone} castShadow><boxGeometry args={[3, 2, 6]} /></mesh>
      {!open && <mesh position={[0, 2.5, 2.6]} material={RED}><boxGeometry args={[3, 5, 0.3]} /></mesh>}
      <mesh position={[0, 2.5, -0.5]} material={DARK}><boxGeometry args={[3, 5, 5]} /></mesh>
      <mesh position={[0, 8.6, 0]} material={RED} castShadow><boxGeometry args={[11, 3.2, 4.5]} /></mesh>
      {[-4.5, -1.5, 1.5, 4.5].map((px) => <mesh key={px} position={[px, 8.6, 2.3]} material={GOLD}><boxGeometry args={[0.25, 3.2, 0.1]} /></mesh>)}
      <ChineseRoof w={12} d={6} h={1.8} y={10.2} />
      <mesh position={[0, 12.4, 0]} material={RED}><boxGeometry args={[8, 2.2, 3.4]} /></mesh>
      <ChineseRoof w={9} d={4.6} h={1.6} y={13.5} />
    </group>
  );
};

// --- Rempart crénelé (le long de x)
export const Rempart: React.FC<{ x0: number; x1: number; z: number; h?: number }> = ({ x0, x1, z, h = 6 }) => {
  const stone = useMemo(() => {
    const t = stoneTex('rampart', [168, 150, 124]).clone();
    t.repeat.set((x1 - x0) / 6, h / 4);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  }, [x0, x1, h]);
  const merlons = Math.floor((x1 - x0) / 1.6);
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, h / 2, z]} material={stone} castShadow receiveShadow><boxGeometry args={[x1 - x0, h, 3]} /></mesh>
      {Array.from({ length: merlons }, (_, i) => <mesh key={i} position={[x0 + 0.8 + i * 1.6, h + 0.45, z + 1.3]} material={stone}><boxGeometry args={[0.9, 0.9, 0.4]} /></mesh>)}
    </group>
  );
};

// --- Montagnes lointaines (cônes bosselés, sommets enneigés)
export const Montagnes: React.FC<{ seed?: number; z: number; spread: number; n?: number }> = ({ seed = 3, z, spread, n = 9 }) => {
  const peaks = useMemo(() => {
    const r = rand(seed);
    return Array.from({ length: n }, (_, i) => ({ x: -spread / 2 + (i + r() * 0.6) * (spread / n), h: 40 + r() * 70, w: 50 + r() * 50, dz: r() * 60 }));
  }, [seed, spread, n]);
  const rock = useMemo(() => new THREE.MeshStandardMaterial({ color: '#7d8fa8', roughness: 1, flatShading: true }), []);
  const snow = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f2f5fa', roughness: 0.9, flatShading: true }), []);
  return (
    <group>
      {peaks.map((p, i) => (
        <group key={i} position={[p.x, 0, z - p.dz]}>
          <mesh material={rock} position={[0, p.h / 2, 0]}><coneGeometry args={[p.w, p.h, 7, 3]} /></mesh>
          <mesh material={snow} position={[0, p.h * 0.83, 0]}><coneGeometry args={[p.w * 0.36, p.h * 0.34, 7, 1]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// --- Ciel (grande sphère dégradée) et nuages (amas de sphères aplaties)
export const Ciel: React.FC<{ top: string; mid: string; horizon: string; id: string }> = ({ top, mid, horizon, id }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: skyTex('sky-' + id, top, mid, horizon), side: THREE.BackSide, fog: false, depthWrite: false }), [top, mid, horizon, id]);
  return <mesh material={mat} scale={[1, 1, 1]}><sphereGeometry args={[600, 32, 16, 0, Math.PI * 2, 0, Math.PI / 1.9]} /></mesh>;
};
export const Nuages: React.FC<{ seed?: number; y: number; z: number; spread: number; color?: string }> = ({ seed = 7, y, z, spread, color = '#ffffff' }) => {
  const puffs = useMemo(() => {
    const r = rand(seed);
    return Array.from({ length: 10 }, () => ({ x: (r() - 0.5) * spread, y: y + r() * 30, z: z - r() * 120, s: 8 + r() * 12 }));
  }, [seed, y, z, spread]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 1, emissive: color, emissiveIntensity: 0.35, fog: false }), [color]);
  return (
    <group>
      {puffs.map((p, i) => (
        <group key={i} position={[p.x, p.y, p.z]} scale={[p.s * 1.8, p.s * 0.6, p.s]}>
          {[[-0.7, 0], [0, 0.3], [0.7, 0], [0.3, -0.1], [-0.3, -0.1]].map(([dx, dy], k) => <mesh key={k} material={mat} position={[dx, dy, 0]}><sphereGeometry args={[0.55, 14, 10]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

// --- Bannière rouge sur mât
export const Banniere: React.FC<{ x: number; z: number; h?: number; frame: number; phase?: number }> = ({ x, z, h = 7, frame, phase = 0 }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, h / 2, 0]} material={DARK}><cylinderGeometry args={[0.07, 0.09, h, 8]} /></mesh>
    <mesh position={[0.6, h - 1.6, 0]} rotation={[0, Math.sin(frame / 12 + phase) * 0.25, 0]} material={RED}><boxGeometry args={[1.2, 2.8, 0.04]} /></mesh>
    <mesh position={[0, h + 0.15, 0]} material={GOLD}><sphereGeometry args={[0.16, 10, 8]} /></mesh>
  </group>
);

// --- La scène complète de la capitale
export const Ville: React.FC<{ frame: number }> = ({ frame }) => {
  const balust = useMemo(() => new THREE.MeshStandardMaterial({ map: stoneTex('balustre', [226, 220, 206]), roughness: 0.8 }), []);
  const ground = useMemo(() => {
    const tx = stoneTex('pave', [196, 182, 160]).clone();
    tx.repeat.set(60, 64);
    tx.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95 });
  }, []);
  const houses = useMemo(() => [...quartier(1, -160, -40, -60, -260, 140), ...quartier(2, 40, 160, -60, -260, 140), ...quartier(3, -150, 150, -270, -380, 160)], []);
  const blocks = useMemo(() => {
    const out = [];
    for (let k = 0; k < 4; k++) {
      out.push({ x: -34, z: -30 - k * 32, cols: 26, rows: 26 });
      out.push({ x: 9, z: -30 - k * 32, cols: 26, rows: 26 });
    }
    return out;
  }, []);
  return (
    <group>
      <Ciel top="#3f7fd0" mid="#8ec1ef" horizon="#e9f1f7" id="jour" />
      <fog attach="fog" args={['#bcd6ec', 120, 760]} />
      <hemisphereLight args={['#cfe6ff', '#7a6a4a', 0.65]} />
      <directionalLight position={[90, 70, 10]} intensity={4} color="#fff4dc" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-80} shadow-camera-right={80} shadow-camera-top={80} shadow-camera-bottom={-80} />
      <Nuages y={110} z={-260} spread={500} />
      <Montagnes z={-420} spread={900} />
      {/* la ville est 12 m plus bas que la terrasse du palais */}
      <group position={[0, -12, 0]}>
      {/* esplanade pavée, avenue et tapis rouge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -200]} material={ground} receiveShadow><planeGeometry args={[400, 420]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -140]} material={RED}><planeGeometry args={[5, 280]} /></mesh>
      <Armee blocks={blocks} frame={frame} />
      {[-30, -60, -90, -120].map((z) => [-6.5, 6.5].map((x) => <Banniere key={`${x}${z}`} x={x} z={z} frame={frame} phase={z} />))}
      <Rempart x0={-200} x1={-8} z={-190} h={9} />
      <Rempart x0={8} x1={200} z={-190} h={9} />
      <TourPorte z={-190} scale={1.4} />
      <Maisons spots={houses} />
      </group>
      {/* terrasse du palais : sol, balustrade, vases */}
      <mesh position={[0, -0.5, 6]} material={balust} receiveShadow><boxGeometry args={[30, 1, 14]} /></mesh>
      <mesh position={[0, 0.9, -0.3]} material={balust} castShadow><boxGeometry args={[30, 0.25, 0.6]} /></mesh>
      {Array.from({ length: 40 }, (_, i) => <mesh key={i} position={[-14.6 + i * 0.75, 0.42, -0.3]} material={balust}><cylinderGeometry args={[0.12, 0.16, 0.85, 10]} /></mesh>)}
    </group>
  );
};
