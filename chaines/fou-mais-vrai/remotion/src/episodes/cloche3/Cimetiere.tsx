import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Instanced, place } from '../../three/Instanced';
import { grassTex, rand, skyTex } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { PosteCloche } from './objets';

// Le cimetière (XIXe siècle) : tombes, croix, grille en fer, arbres nus, chapelle, de nuit (lune, brume
// bleue) ou de jour (ciel gris de 1822). `coupe` : le sol est tranché dans le plan z = 0 et l'on voit
// sous terre (vue en coupe : cercueil, tube, ficelles) ; `fosse` : la fosse ouverte de l'accroche.
// Unités : mètres. Tombe principale centrée en (0 ; 0), le long de x (tête du défunt vers +x).
//   cercueil enterré : fond en y = -1,7 ; tube en x = 0,55 jusqu'à la surface ; stèle en x = -1,35
//   allée libre devant la tombe : x ∈ [-2,5 ; 2,5], z ∈ [0,6 ; 6] (badauds, gardien, caméra)

export const GRAVE_Y = -1.7; // fond du cercueil enterré
export const TUBE_X = 0.55;
export const STELE: V3 = [-1.35, 0, -0.1];
export const FOSSE = { x0: -1.1, x1: 1.1, z0: -0.45, z1: 0.45, y: -1.2 };

// Tranche du sol vue de face : strates, cailloux, racines ; trous (transparents) pour la cavité
const PX = 220; // pixels par mètre
const SX0 = -4.5, SX1 = 4.5, SY0 = -3.2;
const coupeTex = () => {
  const w = Math.round((SX1 - SX0) * PX), h = Math.round(-SY0 * PX);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  const r = rand(77);
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#4a3020'); gr.addColorStop(0.08, '#5e3c24'); gr.addColorStop(0.35, '#7a5232');
  gr.addColorStop(0.6, '#8a6440'); gr.addColorStop(1, '#5a4030');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // strates ondulées
  for (let k = 0; k < 7; k++) {
    const y0 = (0.12 + k * 0.13) * h;
    g.strokeStyle = `rgba(${k % 2 ? 40 : 160},${k % 2 ? 24 : 120},${k % 2 ? 12 : 80},0.25)`;
    g.lineWidth = 6 + r() * 10;
    g.beginPath();
    for (let x = 0; x <= w; x += 40) g.lineTo(x, y0 + Math.sin(x / 140 + k) * 10);
    g.stroke();
  }
  // grains
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? 30 : 200},${r() > 0.5 ? 20 : 160},${r() > 0.5 ? 10 : 110},${0.08 + r() * 0.1})`; g.fillRect(r() * w, r() * h, 3, 3); }
  // cailloux
  for (let i = 0; i < 90; i++) {
    const x = r() * w, y = 60 + r() * (h - 60), rr = 6 + r() * 18;
    g.fillStyle = `rgb(${130 + r() * 50},${120 + r() * 40},${110 + r() * 30})`;
    g.beginPath(); g.ellipse(x, y, rr * 1.3, rr, r() * 3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(30,20,10,0.6)'; g.lineWidth = 3; g.stroke();
  }
  // racines près de la surface
  for (let i = 0; i < 26; i++) {
    let x = r() * w, y = 0;
    g.strokeStyle = 'rgba(60,36,20,0.85)'; g.lineWidth = 4 + r() * 4;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 50; y += 18 + r() * 26; g.lineTo(x, y); }
    g.stroke();
  }
  // herbe sur la tranche
  g.fillStyle = '#3e6a2a'; g.fillRect(0, 0, w, 14);
  for (let x = 0; x < w; x += 6) { g.fillStyle = r() > 0.5 ? '#5a8a3a' : '#2e5a22'; g.fillRect(x, 0, 4, 10 + r() * 16); }
  // cavités (cercueil, tube) : transparentes
  const hole = (x0: number, x1: number, y0: number, y1: number) => g.clearRect((x0 - SX0) * PX, -y1 * PX, (x1 - x0) * PX, (y1 - y0) * PX);
  hole(-1.02, 1.02, GRAVE_Y - 0.02, GRAVE_Y + 0.7);
  hole(TUBE_X - 0.12, TUBE_X + 0.12, GRAVE_Y + 0.7, 0.02);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

// Blocs de terre derrière la tranche (faces intérieures de la cavité)
type B6 = [number, number, number, number, number, number];
const SOIL: B6[] = [
  [-9, 9, -6, GRAVE_Y - 0.02, -6, 0],
  [-9, -1.02, GRAVE_Y - 0.02, 0, -6, 0],
  [1.02, 9, GRAVE_Y - 0.02, 0, -6, 0],
  [-1.02, 1.02, GRAVE_Y - 0.02, GRAVE_Y + 0.7, -6, -0.34],
  [-1.02, TUBE_X - 0.12, GRAVE_Y + 0.7, 0, -6, 0],
  [TUBE_X + 0.12, 1.02, GRAVE_Y + 0.7, 0, -6, 0],
  [TUBE_X - 0.12, TUBE_X + 0.12, GRAVE_Y + 0.7, 0, -6, -0.13],
];

// Tombes : stèles arrondies et croix, en rangées
const Tombes: React.FC<{ jour: boolean; skip: (x: number, z: number) => boolean }> = ({ jour, skip }) => {
  const sets = useMemo(() => {
    const r = rand(13);
    const slab: THREE.Matrix4[] = [], top: THREE.Matrix4[] = [], crossV: THREE.Matrix4[] = [], crossH: THREE.Matrix4[] = [], mound: THREE.Matrix4[] = [];
    for (let z = 4.5; z > -26; z -= 2.6) for (let x = -12; x <= 12; x += 2.2) {
      const px = x + (r() - 0.5) * 0.5, pz = z + (r() - 0.5) * 0.4;
      if (skip(px, pz) || r() < 0.12) continue;
      const ry = (r() - 0.5) * 0.25, lean = (r() - 0.5) * 0.12;
      if (r() < 0.62) {
        const h = 0.7 + r() * 0.5, w = 0.5 + r() * 0.2;
        slab.push(new THREE.Matrix4().compose(new THREE.Vector3(px, h / 2, pz - 0.9), new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, ry, 0)), new THREE.Vector3(w, h, 0.12)));
        top.push(new THREE.Matrix4().compose(new THREE.Vector3(px, h, pz - 0.9), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 + lean, ry, 0)), new THREE.Vector3(w / 2, 0.12, w / 2)));
      } else {
        const h = 1.0 + r() * 0.4;
        crossV.push(place(px, h / 2, pz - 0.9, ry, 0.1, h, 0.1));
        crossH.push(place(px, h * 0.72, pz - 0.9, ry, 0.5, 0.1, 0.1));
      }
      mound.push(place(px, 0.04, pz, ry, 0.8, 0.08, 1.6));
    }
    return { slab, top, crossV, crossH, mound };
  }, [skip]);
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const half = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 20, 1, false, 0, Math.PI), []);
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: jour ? '#a8a49c' : '#8a92a8', roughness: 0.85 }), [jour]);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: jour ? '#6a6660' : '#4a5064', roughness: 0.8 }), [jour]);
  const earth = useMemo(() => new THREE.MeshStandardMaterial({ color: jour ? '#5a4a34' : '#3a3440', roughness: 1 }), [jour]);
  return (
    <>
      <Instanced geo={box} mat={stone} mats={sets.slab} shadow />
      <Instanced geo={half} mat={stone} mats={sets.top} shadow />
      <Instanced geo={box} mat={dark} mats={sets.crossV} shadow />
      <Instanced geo={box} mat={dark} mats={sets.crossH} shadow />
      <Instanced geo={box} mat={earth} mats={sets.mound} />
    </>
  );
};

// Arbre nu (tronc et branches)
const Arbre: React.FC<{ at: V3; s?: number; seed: number; mat: THREE.Material }> = ({ at, s = 1, seed, mat }) => {
  const br = useMemo(() => {
    const r = rand(seed);
    return Array.from({ length: 7 }, (_, i) => ({ y: 1.6 + i * 0.35 + r() * 0.2, a: r() * 6.28, t: 0.6 + r() * 0.5, l: 0.8 + r() * 1.0 }));
  }, [seed]);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 1.6, 0]} material={mat} castShadow><cylinderGeometry args={[0.1, 0.22, 3.2, 8]} /></mesh>
      {br.map((b, i) => (
        <group key={i} position={[0, b.y, 0]} rotation={[0, b.a, b.t]}>
          <mesh position={[0, b.l / 2, 0]} material={mat}><cylinderGeometry args={[0.025, 0.07, b.l, 6]} /></mesh>
          <group position={[0, b.l * 0.8, 0]} rotation={[0, 0, -0.7]}><mesh position={[0, 0.25, 0]} material={mat}><cylinderGeometry args={[0.01, 0.025, 0.5, 5]} /></mesh></group>
        </group>
      ))}
    </group>
  );
};

// Brume au sol : quelques nappes additives
const Brume: React.FC<{ frame: number; color: string; k: number }> = ({ frame, color, k }) => {
  const nap = useMemo(() => {
    const r = rand(5);
    return Array.from({ length: 14 }, () => ({ x: -10 + r() * 20, z: -22 + r() * 22, s: 3 + r() * 4, p: r() * 6 }));
  }, []);
  return (
    <>
      {nap.map((n, i) => (
        <mesh key={i} position={[n.x + Math.sin(frame / 90 + n.p) * 0.6, 0.25 + (i % 3) * 0.12, n.z]} rotation={[-Math.PI / 2, 0, n.p]}>
          <circleGeometry args={[n.s, 24]} />
          <meshBasicMaterial color={color} transparent opacity={0.07 * k} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
};

export type CimetiereProps = { frame: number; jour?: boolean; coupe?: boolean; fosse?: boolean; cloches?: boolean; mound?: boolean; brume?: number; webs?: boolean };

export const Cimetiere: React.FC<CimetiereProps> = ({ frame, jour = false, coupe = false, fosse = false, cloches = false, mound = true, brume = 1, webs = false }) => {
  const mats = useMemo(() => {
    const g = grassTex().clone(); g.needsUpdate = true; g.repeat.set(24, 24);
    return {
      grass: new THREE.MeshStandardMaterial({ map: g, color: jour ? '#9ab07a' : '#5a6a8a', roughness: 1 }),
      dirt: new THREE.MeshStandardMaterial({ color: jour ? '#6a4a30' : '#3e3438', roughness: 1 }),
      soilIn: new THREE.MeshStandardMaterial({ color: '#4a3020', roughness: 1 }),
      coupe: new THREE.MeshStandardMaterial({ map: coupe ? coupeTex() : null, transparent: true, alphaTest: 0.5, roughness: 1, emissive: '#2a1a10', emissiveIntensity: jour ? 0.2 : 0.6 }),
      sky: new THREE.MeshBasicMaterial({ map: jour ? skyTex('ciel-1822', '#8a9cb0', '#b8c4cc', '#dcdcd0') : skyTex('ciel-nuit-tombes', '#0a1030', '#1a2a5a', '#3a4a7a'), side: THREE.BackSide, fog: false }),
      stone: new THREE.MeshStandardMaterial({ color: jour ? '#b8b0a4' : '#8a92a8', roughness: 0.85 }),
      roof: new THREE.MeshStandardMaterial({ color: jour ? '#4a4a52' : '#2a2e40', roughness: 0.8 }),
      iron: new THREE.MeshStandardMaterial({ color: '#1a1a1e', metalness: 0.6, roughness: 0.5 }),
      tree: new THREE.MeshStandardMaterial({ color: jour ? '#4a3a2e' : '#22202c', roughness: 0.9 }),
      win: new THREE.MeshBasicMaterial({ color: '#ffc870', toneMapped: false }),
      moon: new THREE.MeshBasicMaterial({ color: '#fff6dc', toneMapped: false, fog: false }),
    };
  }, [jour, coupe]);
  const skip = useMemo(() => (x: number, z: number) => (Math.abs(x) < 2.8 && z > -2.2) || (Math.abs(x) < 1.6 && z > -3.4), []);
  const fog = jour ? '#c8ccc8' : '#1a2448';
  // pieux de la grille du fond
  const pickets = useMemo(() => {
    const m: THREE.Matrix4[] = [];
    for (let x = -16; x <= 16; x += 0.18) m.push(place(x, 0.9, -24, 0, 0.03, 1.8, 0.03));
    for (let z = -24; z < 6; z += 0.18) { m.push(place(-14, 0.9, z, 0, 0.03, 1.8, 0.03)); m.push(place(14, 0.9, z, 0, 0.03, 1.8, 0.03)); }
    return m;
  }, []);
  const boxG = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  // cloches sur d'autres tombes (plan d'échelle)
  const autres = useMemo(() => {
    const r = rand(31);
    const out: V3[] = [];
    for (let z = -2.6; z > -20; z -= 2.6) for (let x = -10; x <= 10; x += 2.2) if (r() < 0.55 && !skip(x, z)) out.push([x + 0.5, 0, z + 0.1]);
    return out;
  }, [skip]);
  return (
    <group>
      <fog attach="fog" args={[fog, jour ? 12 : 8, jour ? 70 : 45]} />
      <hemisphereLight args={jour ? ['#dfe6ee', '#5a5a44', 0.9] : ['#6a80d8', '#1a1830', 0.9]} />
      <directionalLight position={jour ? [6, 12, 8] : [-10, 14, -6]} intensity={jour ? 1.6 : 1.5} color={jour ? '#f4f0e6' : '#9ab0ff'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.0005} />
      <mesh material={mats.sky}><sphereGeometry args={[400, 32, 16]} /></mesh>
      {!jour && (
        <group>
          <mesh position={[-60, 70, -220]} material={mats.moon}><sphereGeometry args={[11, 32, 16]} /></mesh>
          <mesh position={[-60, 70, -222]}><circleGeometry args={[30, 40]} /><meshBasicMaterial color="#8aa0e0" transparent opacity={0.18} fog={false} depthWrite={false} /></mesh>
        </group>
      )}
      {/* sol : plein, ou tranché en z = 0, ou percé de la fosse */}
      {coupe ? (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]} material={mats.grass} receiveShadow><planeGeometry args={[120, 80]} /></mesh>
          {SOIL.map(([x0, x1, y0, y1, z0, z1], i) => <mesh key={i} position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} material={mats.soilIn} receiveShadow><boxGeometry args={[x1 - x0, y1 - y0, z1 - z0]} /></mesh>)}
          <mesh position={[(SX0 + SX1) / 2, SY0 / 2, 0.002]} material={mats.coupe}><planeGeometry args={[SX1 - SX0, -SY0]} /></mesh>
          {mound && <mesh position={[0, 0.05, -0.25]} material={mats.dirt} receiveShadow><boxGeometry args={[2.1, 0.1, 0.5]} /></mesh>}
        </>
      ) : fosse ? (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40 + FOSSE.z0 / 2]} material={mats.grass} receiveShadow><planeGeometry args={[120, 80 + FOSSE.z0]} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (FOSSE.z1 + 40) / 2]} material={mats.grass} receiveShadow><planeGeometry args={[120, 40 - FOSSE.z1]} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(FOSSE.x0 - 60) / 2, 0, 0]} material={mats.grass} receiveShadow><planeGeometry args={[60 + FOSSE.x0, FOSSE.z1 - FOSSE.z0]} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(FOSSE.x1 + 60) / 2, 0, 0]} material={mats.grass} receiveShadow><planeGeometry args={[60 - FOSSE.x1, FOSSE.z1 - FOSSE.z0]} /></mesh>
          {/* parois et fond de la fosse */}
          <mesh position={[0, FOSSE.y / 2, FOSSE.z0]} material={mats.dirt}><planeGeometry args={[FOSSE.x1 - FOSSE.x0, -FOSSE.y]} /></mesh>
          <mesh position={[0, FOSSE.y / 2, FOSSE.z1]} rotation={[0, Math.PI, 0]} material={mats.dirt}><planeGeometry args={[FOSSE.x1 - FOSSE.x0, -FOSSE.y]} /></mesh>
          <mesh position={[FOSSE.x0, FOSSE.y / 2, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.dirt}><planeGeometry args={[FOSSE.z1 - FOSSE.z0, -FOSSE.y]} /></mesh>
          <mesh position={[FOSSE.x1, FOSSE.y / 2, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.dirt}><planeGeometry args={[FOSSE.z1 - FOSSE.z0, -FOSSE.y]} /></mesh>
          <mesh position={[0, FOSSE.y, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.dirt}><planeGeometry args={[FOSSE.x1 - FOSSE.x0, FOSSE.z1 - FOSSE.z0]} /></mesh>
          {/* tas de terre derrière la fosse */}
          <mesh position={[0.2, 0, -1.25]} scale={[1.7, 0.55, 0.7]} material={mats.dirt} castShadow receiveShadow><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        </>
      ) : (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} material={mats.grass} receiveShadow><planeGeometry args={[120, 120]} /></mesh>
          {mound && <mesh position={[0, 0.05, 0]} material={mats.dirt} receiveShadow castShadow><boxGeometry args={[2.1, 0.1, 0.9]} /></mesh>}
        </>
      )}
      {/* stèle de la tombe principale */}
      <group position={STELE}>
        <mesh position={[0, 0.5, 0]} material={mats.stone} castShadow><boxGeometry args={[0.14, 1.0, 0.7]} /></mesh>
        <mesh position={[0, 1.0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.stone} castShadow><cylinderGeometry args={[0.35, 0.35, 0.14, 24, 1, false, 0, Math.PI]} /></mesh>
        <mesh position={[0.075, 0.95, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.08, 0.3]} /><meshStandardMaterial color="#4a4a4a" /></mesh>
        <mesh position={[0.075, 0.95, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.24, 0.07]} /><meshStandardMaterial color="#4a4a4a" /></mesh>
      </group>
      <Tombes jour={jour} skip={skip} />
      {cloches && autres.map((p, i) => <PosteCloche key={i} at={p} roof web={webs && i % 2 === 0} />)}
      {/* grille en fer, pilastres */}
      <Instanced geo={boxG} mat={mats.iron} mats={pickets} />
      {[-16, 16].map((x) => <mesh key={x} position={[x, 1.6, -24]} material={mats.iron}><boxGeometry args={[32, 0.05, 0.05]} /></mesh>)}
      {[-3, 3].map((x) => <mesh key={x} position={[x, 1.2, -24]} material={mats.stone} castShadow><boxGeometry args={[0.6, 2.4, 0.6]} /></mesh>)}
      {/* chapelle au fond à droite, fenêtre éclairée la nuit */}
      <group position={[7.5, 0, -17]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 2.2, 0]} material={mats.stone} castShadow><boxGeometry args={[4, 4.4, 5]} /></mesh>
        <mesh position={[0, 4.4, 0]} rotation={[0, 0, Math.PI / 4]} material={mats.roof}><boxGeometry args={[2.95, 2.95, 5.3]} /></mesh>
        <mesh position={[0, 6.9, 2.2]} material={mats.stone}><boxGeometry args={[0.15, 1.2, 0.15]} /></mesh>
        <mesh position={[0, 7.1, 2.2]} material={mats.stone}><boxGeometry args={[0.6, 0.15, 0.15]} /></mesh>
        <mesh position={[0, 2.4, 2.51]} material={jour ? mats.roof : mats.win}><planeGeometry args={[0.8, 1.6]} /></mesh>
        {!jour && <pointLight position={[0, 2.4, 3.6]} intensity={4} distance={7} decay={2} color="#ffb860" />}
      </group>
      <Arbre at={[-5.2, 0, -5]} s={1.1} seed={3} mat={mats.tree} />
      <Arbre at={[4.6, 0, -8]} s={1.3} seed={8} mat={mats.tree} />
      <Arbre at={[-8, 0, -14]} s={1.5} seed={11} mat={mats.tree} />
      <Arbre at={[10, 0, -4]} s={1.2} seed={15} mat={mats.tree} />
      <Brume frame={frame} color={jour ? '#ffffff' : '#9ab0ff'} k={brume * (jour ? 0.6 : 1)} />
    </group>
  );
};
