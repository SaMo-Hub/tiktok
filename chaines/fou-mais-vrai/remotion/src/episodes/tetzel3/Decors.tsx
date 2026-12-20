import React, { useMemo } from 'react';
import * as THREE from 'three';
import { place } from '../../three/Instanced';
import { dirtTex, grassTex, rand, stoneTex, tileTex } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { Ciel, Nuages } from '../jarre3/Ville';
import { InstancedSync } from '../loto3/objets';
import { Rue } from '../truie3/Decors';
import { Coffre, Etal, PanneauDons, Pierre } from './objets';

// Décors de l'épisode 18 (la légende de Tetzel, 1517). Unités : mètres, y en haut.
// - Marche : la rue médiévale de truie3 (maisons à colombages à |x| = 3,4, le long de z) avec l'étal du
//   moine au milieu (ETAL : table face à +z, coffre sur la droite, croix et bannière aux clefs).
//   Le moine derrière la table (TETZEL), le client devant (CLIENT), la file des gens vers +z.
// - Foret : chemin de terre le long de z (|x| < 1,8) dans une hêtraie-sapinière, matin doré.
//   `pierre` : la pierre à croix (Tetzelstein) au bord du chemin (PIERRE).
// - Eglise : église-halle blanche (Annaberg), piliers, hautes fenêtres, retable doré au fond (z = -12),
//   coffre exposé sur un socle au premier plan (COFFRE_EGLISE), cordons, panneau « DONS ».

const mat = (color: string, roughness = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; return c; };

// ===== Marché
export const ETAL: V3 = [0, 0, -2];
export const TETZEL: V3 = [-0.2, 0, -2.6];
export const CLIENT: V3 = [-0.35, 0, -1.15];
export const Marche: React.FC<{ frame: number; coffre?: boolean; fill?: number; open?: number }> = ({ frame, coffre = true, fill = 0.6, open = 1 }) => (
  <group>
    <Rue frame={frame} />
    <Etal at={ETAL} frame={frame} coffre={coffre} fill={fill} open={open} />
  </group>
);

// ===== Forêt
export const PIERRE: V3 = [1.9, 0, -3.2];
export const Foret: React.FC<{ frame: number; pierre?: boolean; brume?: string }> = ({ pierre = false, brume = '#c8d0b0' }) => {
  const m = useMemo(() => ({
    sol: new THREE.MeshStandardMaterial({ map: rep(grassTex(), 30, 30), roughness: 1, color: '#7a8a50' }),
    chemin: new THREE.MeshStandardMaterial({ map: rep(dirtTex(), 2, 30), roughness: 1, color: '#a08a60' }),
    tronc: mat('#5a4636', 0.95),
    hetre: mat('#8a9a8a', 0.9),
    f1: mat('#3e6a2e', 0.9, { flatShading: true }),
    f2: mat('#2e5a2a', 0.9, { flatShading: true }),
    sapin: mat('#24442a', 0.9, { flatShading: true }),
    buisson: mat('#4a7a34', 0.95, { flatShading: true }),
    feuilles: mat('#a8722a', 1),
  }), []);
  const arbres = useMemo(() => {
    const r = rand(23);
    const tr: THREE.Matrix4[] = [], tr2: THREE.Matrix4[] = [], fa: THREE.Matrix4[] = [], fb: THREE.Matrix4[] = [], sp: THREE.Matrix4[] = [], bu: THREE.Matrix4[] = [];
    for (let i = 0; i < 260; i++) {
      const side = r() < 0.5 ? -1 : 1;
      const x = side * (3.4 + Math.pow(r(), 1.4) * 34);
      const z = 12 - r() * 100;
      const h = 7 + r() * 7;
      if (r() < 0.3) {
        sp.push(place(x, h * 0.55, z, r() * 6, 1.6 + r() * 0.8, h * 0.7, 1.6 + r() * 0.8));
        tr.push(place(x, 1.2, z, 0, 0.25, 2.4, 0.25));
      } else {
        (r() < 0.5 ? tr : tr2).push(place(x, h / 2, z, 0, 0.22 + r() * 0.12, h, 0.22 + r() * 0.12));
        (r() < 0.5 ? fa : fb).push(place(x + (r() - 0.5), h + 0.8, z, r() * 6, 2.4 + r() * 1.6, 2.0 + r() * 1.2, 2.4 + r() * 1.6));
      }
    }
    for (let i = 0; i < 120; i++) {
      const side = r() < 0.5 ? -1 : 1;
      const x = side * (2.2 + r() * 10);
      const z = 10 - r() * 90;
      const s = 0.4 + r() * 0.6;
      bu.push(place(x, s * 0.4, z, r() * 6, s * 1.4, s, s * 1.2));
    }
    return { tr, tr2, fa, fb, sp, bu };
  }, []);
  const g = useMemo(() => ({ cyl: new THREE.CylinderGeometry(0.7, 1, 1, 8), ico: new THREE.IcosahedronGeometry(1, 0), cone: new THREE.ConeGeometry(1, 1, 7), boule: new THREE.IcosahedronGeometry(1, 0) }), []);
  const feuilles = useMemo(() => { const r = rand(41); return Array.from({ length: 80 }, () => [(r() - 0.5) * 3.2, 0.012, 8 - r() * 40, r() * 6, 0.05 + r() * 0.05] as const); }, []);
  return (
    <group>
      <Ciel top="#9ab8d0" mid="#d8e0d0" horizon="#f4e8c8" id="tetzel-foret" />
      <fog attach="fog" args={[brume, 12, 70]} />
      <hemisphereLight args={['#fff0d0', '#3a4a2a', 0.85]} />
      <directionalLight position={[-6, 10, 4]} intensity={2.4} color="#ffe2b0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-bias={-0.0004} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]} material={m.sol} receiveShadow><planeGeometry args={[120, 120]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -40]} material={m.chemin} receiveShadow><planeGeometry args={[3.6, 120]} /></mesh>
      {feuilles.map(([x, y, z, r, s], i) => <mesh key={i} position={[x, y, z]} rotation={[-Math.PI / 2, 0, r]} material={m.feuilles}><circleGeometry args={[s, 5]} /></mesh>)}
      <InstancedSync geo={g.cyl} mat={m.tronc} mats={arbres.tr} shadow />
      <InstancedSync geo={g.cyl} mat={m.hetre} mats={arbres.tr2} shadow />
      <InstancedSync geo={g.ico} mat={m.f1} mats={arbres.fa} shadow />
      <InstancedSync geo={g.ico} mat={m.f2} mats={arbres.fb} shadow />
      <InstancedSync geo={g.cone} mat={m.sapin} mats={arbres.sp} shadow />
      <InstancedSync geo={g.boule} mat={m.buisson} mats={arbres.bu} shadow />
      {pierre && <Pierre at={PIERRE} ry={-0.5} />}
    </group>
  );
};

// ===== Église (Annaberg, aujourd'hui)
export const COFFRE_EGLISE: V3 = [0, 0.3, 0];
export const Eglise: React.FC<{ frame: number; dons?: boolean; coffre?: boolean }> = ({ dons = true, coffre = true }) => {
  const m = useMemo(() => ({
    sol: new THREE.MeshStandardMaterial({ map: rep(tileTex('tetzel-dalles', '#b8ac98'), 8, 10), roughness: 0.7 }),
    mur: mat('#EFE8DA', 0.9, { side: THREE.DoubleSide }),
    voute: mat('#E4DCCB', 0.9, { side: THREE.DoubleSide }),
    pilier: new THREE.MeshStandardMaterial({ map: rep(stoneTex('tetzel-pilier', [214, 204, 184]), 1, 4), roughness: 0.9 }),
    nervure: mat('#C8B898', 0.85),
    verre: new THREE.MeshStandardMaterial({ color: '#f4f0e0', emissive: '#fff4d8', emissiveIntensity: 1.1, roughness: 0.4 }),
    plomb: mat('#3a3a40', 0.6),
    retable: new THREE.MeshStandardMaterial({ color: '#E8B830', emissive: '#8a5a10', emissiveIntensity: 0.55, metalness: 0.7, roughness: 0.35 }),
    retableFond: mat('#2E3E7A', 0.6),
    socle: mat('#9a9080', 0.85),
    banc: mat('#6a4428', 0.7),
    laiton: mat('#c8a040', 0.35, { metalness: 0.8 }),
    cordon: mat('#9A1E22', 0.7),
  }), []);
  const H = 10;
  const piliers: [number, number][] = [];
  for (const x of [-2.6, 2.6]) for (const z of [-2.4, -6.4, -10.4]) piliers.push([x, z]);
  return (
    <group>
      <color attach="background" args={['#d8d0c0']} />
      <hemisphereLight args={['#fff8ec', '#8a7a68', 1.0]} />
      <directionalLight position={[-6, 9, 2]} intensity={1.8} color="#fff0d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} />
      <pointLight position={[0, 4, 1.5]} intensity={6} distance={12} decay={2} color="#ffe8c8" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={m.sol} receiveShadow><planeGeometry args={[11, 20]} /></mesh>
      {/* murs */}
      {[-1, 1].map((k) => <mesh key={k} position={[k * 5.5, H / 2, -4]} rotation={[0, -k * Math.PI / 2, 0]} material={m.mur}><planeGeometry args={[20, H]} /></mesh>)}
      <mesh position={[0, H / 2, -13]} material={m.mur}><planeGeometry args={[11, H]} /></mesh>
      <mesh position={[0, H / 2, 6]} rotation={[0, Math.PI, 0]} material={m.mur}><planeGeometry args={[11, H]} /></mesh>
      <mesh position={[0, H, -4]} rotation={[Math.PI / 2, 0, 0]} material={m.voute}><planeGeometry args={[11, 20]} /></mesh>
      {/* hautes fenêtres en arc brisé */}
      {[-1, 1].map((k) => [-0.4, -4.4, -8.4].map((z) => (
        <group key={`${k}${z}`} position={[k * 5.48, 5.2, z]} rotation={[0, -k * Math.PI / 2, 0]}>
          <mesh material={m.verre}><planeGeometry args={[1.3, 5]} /></mesh>
          <mesh position={[0, 2.5, 0]} material={m.verre}><circleGeometry args={[0.65, 16, 0, Math.PI]} /></mesh>
          {[-0.2, 0.2].map((x) => <mesh key={x} position={[x, 0.3, 0.01]} material={m.plomb}><boxGeometry args={[0.03, 5.6, 0.01]} /></mesh>)}
          {[-1.5, 0, 1.5].map((y) => <mesh key={y} position={[0, y, 0.01]} material={m.plomb}><boxGeometry args={[1.3, 0.03, 0.01]} /></mesh>)}
        </group>
      )))}
      {/* piliers et nervures de la voûte */}
      {piliers.map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, H / 2, 0]} material={m.pilier} castShadow receiveShadow><cylinderGeometry args={[0.36, 0.42, H, 8]} /></mesh>
          {[0.6, -0.6, 2.2, -2.2].map((r, i) => <mesh key={i} position={[0, H - 0.6, 0]} rotation={[0, r, 0.6]} material={m.nervure}><boxGeometry args={[0.1, 2.6, 0.1]} /></mesh>)}
        </group>
      ))}
      {/* retable doré au fond */}
      <group position={[0, 0, -12.6]}>
        <mesh position={[0, 0.5, 0.4]} material={m.socle}><boxGeometry args={[3, 1, 1.2]} /></mesh>
        <mesh position={[0, 3.2, 0]} material={m.retableFond}><boxGeometry args={[3.4, 4.4, 0.2]} /></mesh>
        {[-1.2, 0, 1.2].map((x) => <mesh key={x} position={[x, 3.2, 0.12]} material={m.retable}><boxGeometry args={[0.9, 3.6, 0.1]} /></mesh>)}
        <mesh position={[0, 5.8, 0.05]} material={m.retable}><coneGeometry args={[1.7, 1.4, 4]} /></mesh>
      </group>
      {/* bancs */}
      {[-3.2, -4.6, -6.0, -7.4, -8.8].map((z) => [-1, 1].map((k) => (
        <group key={`${z}${k}`} position={[k * 1.6, 0, z]}>
          <mesh position={[0, 0.45, 0]} material={m.banc} castShadow><boxGeometry args={[2.2, 0.06, 0.42]} /></mesh>
          <mesh position={[0, 0.8, -0.2]} material={m.banc}><boxGeometry args={[2.2, 0.6, 0.05]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 1.05, 0.4, 0]} material={m.banc}><boxGeometry args={[0.06, 0.8, 0.45]} /></mesh>)}
        </group>
      )))}
      {/* le coffre exposé */}
      <mesh position={[0, 0.15, 0]} material={m.socle} castShadow receiveShadow><boxGeometry args={[1.3, 0.3, 0.9]} /></mesh>
      {coffre && <Coffre at={COFFRE_EGLISE} open={0} fill={0} />}
      {dons && <PanneauDons at={[0.1, 0.77, 0.2]} />}
      {/* cordons */}
      {[[-0.95, 0.75], [0.95, 0.75], [-0.95, -0.75], [0.95, -0.75]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.45, 0]} material={m.laiton}><cylinderGeometry args={[0.025, 0.025, 0.9, 8]} /></mesh>
          <mesh position={[0, 0.02, 0]} material={m.laiton}><cylinderGeometry args={[0.12, 0.14, 0.04, 14]} /></mesh>
          <mesh position={[0, 0.92, 0]} material={m.laiton}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
        </group>
      ))}
      {[[-0.95, 0], [0.95, 0]].map(([x], i) => <mesh key={i} position={[x, 0.78, 0]} material={m.cordon}><boxGeometry args={[0.03, 0.03, 1.5]} /></mesh>)}
    </group>
  );
};

// Ciel et nuages réexportés pour les plans extérieurs du studio
export { Ciel, Nuages };
