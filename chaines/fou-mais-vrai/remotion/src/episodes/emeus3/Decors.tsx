import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';
import { Ciel, Montagnes } from '../jarre3/Ville';

// Décors de l'épisode 27 (la guerre des émeus, district de Campion, Australie-Occidentale, 1932). Unités : mètres.
// - Campagne : piste de terre rouge le long de x (z ∈ [-1,2 ; 3]), clôture de fil de fer en z = CLOTURE_Z,
//   champ de blé au-delà (z < -2,2, de x = -30 à 30), ferme à toit de tôle et citerne en FERME, eucalyptus,
//   collines basses à l'horizon. Options :
//   `ble` : 0 = pas de blé (pâture sèche), 1 = blé mûr ; `ravage` 0 → 1 : blé couché et clairsemé ;
//   `casse` : x d'une section de clôture arrachée (poteaux couchés, fils pendants) ;
//   `dam` : point d'eau (mare de terre en DAM, talus) à la place du blé, sur une pâture ;
//   `ambiance` : 'jour' (midi d'été austral), 'soir' (doré, ombres longues).
// Le blé est fait de touffes en croix (texture à trous) instanciées, posées sur le calque normal (encré).

export const CLOTURE_Z = -1.8;
export const BLE_Z = -2.2;
export const FERME: V3 = [-8, 0, -22];
export const DAM: V3 = [0, 0, -9];
export const DAM_R = 6;

const bleTex = () => canvasTex('emeus-ble', 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  const r = rand(5);
  for (let i = 0; i < 26; i++) {
    const x = 10 + r() * 236, top = 30 + r() * 70, lean = (r() - 0.5) * 30;
    const c = r() < 0.5 ? '#D8B04A' : r() < 0.5 ? '#C89A38' : '#E6C462';
    g.strokeStyle = c; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x + lean * 0.3, 160, x + lean, top + 30); g.stroke();
    g.fillStyle = c;
    g.beginPath(); g.ellipse(x + lean, top + 12, 7, 24, lean / 120, 0, 7); g.fill();
    g.strokeStyle = 'rgba(90,60,20,0.6)'; g.lineWidth = 2;
    g.beginPath(); g.ellipse(x + lean, top + 12, 7, 24, lean / 120, 0, 7); g.stroke();
  }
});
const solTex = (key: string, base: string, specks: string[]) => canvasTex(key, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const r = rand(key.length * 7);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = specks[Math.floor(r() * specks.length)];
    g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 3);
  }
}, [1, 1]);
const tole = () => canvasTex('emeus-tole', 256, 256, (g) => {
  for (let x = 0; x < 256; x += 16) { g.fillStyle = '#A8ACAE'; g.fillRect(x, 0, 8, 256); g.fillStyle = '#82888C'; g.fillRect(x + 8, 0, 8, 256); }
  g.fillStyle = 'rgba(150,80,40,0.35)'; g.fillRect(0, 200, 256, 56);
});

const Ble: React.FC<{ ravage: number; zones: [number, number, number, number][] }> = ({ ravage, zones }) => {
  const mesh = useMemo(() => {
    const p1 = new THREE.PlaneGeometry(0.9, 1.0).translate(0, 0.5, 0);
    const p2 = p1.clone().rotateY(Math.PI / 2);
    const geo = new THREE.BufferGeometry();
    const merge = (a: THREE.BufferGeometry, b: THREE.BufferGeometry) => {
      const pos = new Float32Array([...a.attributes.position.array, ...b.attributes.position.array]);
      const uv = new Float32Array([...a.attributes.uv.array, ...b.attributes.uv.array]);
      const nor = new Float32Array([...a.attributes.normal.array, ...b.attributes.normal.array]);
      const ia = Array.from(a.index!.array), off = a.attributes.position.count;
      const idx = [...ia, ...Array.from(b.index!.array).map((v) => v + off)];
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geo.setIndex(idx);
    };
    merge(p1, p2);
    geo.attributes.normal.array.fill(0);
    for (let i = 1; i < geo.attributes.normal.array.length; i += 3) (geo.attributes.normal.array as Float32Array)[i] = 1;
    const mat = new THREE.MeshStandardMaterial({ map: bleTex(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 });
    const r = rand(17);
    const pts: THREE.Matrix4[] = [];
    const o = new THREE.Object3D();
    for (const [x0, x1, z0, z1] of zones) {
      for (let z = z1; z > z0; z -= z > -14 ? 0.42 : 0.8) {
        for (let x = x0; x < x1; x += z > -14 ? 0.42 : 0.8) {
          const keep = ravage > 0 && r() < ravage * 0.7;
          const sx = x + (r() - 0.5) * 0.35, sz = z + (r() - 0.5) * 0.35;
          const h = keep ? 0.35 + r() * 0.2 : 0.8 + r() * 0.3;
          o.position.set(sx, 0, sz);
          o.rotation.set(keep ? (r() - 0.5) * 1.2 : (r() - 0.5) * 0.1, r() * 3, keep ? (r() - 0.5) * 1.2 : 0);
          o.scale.set(1, h, 1);
          o.updateMatrix();
          pts.push(o.matrix.clone());
        }
      }
    }
    const m = new THREE.InstancedMesh(geo, mat, pts.length);
    pts.forEach((p, i) => m.setMatrixAt(i, p));
    m.castShadow = false; m.receiveShadow = true;
    return m;
  }, [ravage, zones]);
  return <primitive object={mesh} />;
};

const Poteau: React.FC<{ at: V3; tilt?: number }> = ({ at, tilt = 0 }) => (
  <mesh position={[at[0], 0.6, at[2]]} rotation={[tilt, 0, tilt * 0.4]} castShadow>
    <cylinderGeometry args={[0.06, 0.07, 1.3, 6]} /><meshStandardMaterial color="#6A5238" roughness={0.95} />
  </mesh>
);
const FIL = new THREE.MeshStandardMaterial({ color: '#9A9EA2', metalness: 0.6, roughness: 0.4 });
const Cloture: React.FC<{ casse?: number }> = ({ casse }) => {
  const posts: number[] = [];
  for (let x = -42; x <= 42; x += 3) posts.push(x);
  const broken = (x: number) => casse !== undefined && Math.abs(x - casse) < 2;
  return (
    <group>
      {posts.map((x) => <Poteau key={x} at={[x, 0, CLOTURE_Z]} tilt={broken(x) ? (x < casse! ? -1.0 : 1.1) : 0} />)}
      {[0.45, 0.8, 1.1].map((y) => (casse === undefined
        ? <mesh key={y} position={[0, y, CLOTURE_Z]} rotation={[0, 0, Math.PI / 2]} material={FIL}><cylinderGeometry args={[0.006, 0.006, 84, 4]} /></mesh>
        : (
          <group key={y}>
            <mesh position={[(-42 + casse - 3) / 2, y, CLOTURE_Z]} rotation={[0, 0, Math.PI / 2]} material={FIL}><cylinderGeometry args={[0.006, 0.006, casse - 3 + 42, 4]} /></mesh>
            <mesh position={[(42 + casse + 3) / 2, y, CLOTURE_Z]} rotation={[0, 0, Math.PI / 2]} material={FIL}><cylinderGeometry args={[0.006, 0.006, 42 - casse - 3, 4]} /></mesh>
            {[-1, 1].map((k) => <mesh key={k} position={[casse + k * 2.2, y * 0.5, CLOTURE_Z + 0.3]} rotation={[0.4, 0, Math.PI / 2 + k * (0.6 - y * 0.3)]} material={FIL}><cylinderGeometry args={[0.006, 0.006, 1.6, 4]} /></mesh>)}
          </group>
        )))}
    </group>
  );
};

export const Eucalyptus: React.FC<{ at: V3; s?: number; seed?: number }> = ({ at, s = 1, seed = 1 }) => {
  const r = rand(seed);
  const blobs = Array.from({ length: 5 }, () => [(r() - 0.5) * 3, 5 + r() * 2.5, (r() - 0.5) * 3, 1.1 + r() * 0.8] as const);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 2.6, 0]} rotation={[0, 0, (r() - 0.5) * 0.2]} castShadow><cylinderGeometry args={[0.16, 0.3, 5.2, 7]} /><meshStandardMaterial color="#D8D0C0" roughness={0.8} /></mesh>
      <mesh position={[0.6, 4.4, 0]} rotation={[0, 0, -0.7]} castShadow><cylinderGeometry args={[0.08, 0.12, 2.2, 6]} /><meshStandardMaterial color="#C8C0B0" roughness={0.8} /></mesh>
      {blobs.map(([x, y, z, rr], i) => <mesh key={i} position={[x, y, z]} castShadow><icosahedronGeometry args={[rr, 0]} /><meshStandardMaterial color={i % 2 ? '#7A8A62' : '#6A7A58'} roughness={0.9} flatShading /></mesh>)}
    </group>
  );
};

const Ferme: React.FC = () => {
  const toit = useMemo(() => { const t = tole().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, metalness: 0.5, roughness: 0.45 }); }, []);
  return (
    <group position={FERME}>
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow><boxGeometry args={[9, 3, 6]} /><meshStandardMaterial color="#E8DCC4" roughness={0.9} /></mesh>
      <mesh position={[0, 3.6, 0]} rotation={[0, 0, 0]} material={toit} castShadow><cylinderGeometry args={[0.01, 5.2, 1.6, 4, 1]} /></mesh>
      <mesh position={[0, 2.9, 3.6]} rotation={[0.2, 0, 0]} material={toit} castShadow><boxGeometry args={[9.6, 0.06, 1.8]} /></mesh>
      {[-4.4, -1.5, 1.5, 4.4].map((x) => <mesh key={x} position={[x, 1.4, 4.4]} castShadow><cylinderGeometry args={[0.07, 0.07, 2.8, 6]} /><meshStandardMaterial color="#F4F0E6" /></mesh>)}
      {[-2.6, 2.6].map((x) => <mesh key={x} position={[x, 1.7, 3.02]}><boxGeometry args={[1.1, 1.1, 0.05]} /><meshStandardMaterial color="#3A4A5A" roughness={0.2} /></mesh>)}
      <mesh position={[0, 1.1, 3.02]}><boxGeometry args={[1.0, 2.1, 0.05]} /><meshStandardMaterial color="#6A3A2A" /></mesh>
      <group position={[6.2, 0, 1]}>
        <mesh position={[0, 1.2, 0]} castShadow><boxGeometry args={[1.6, 2.4, 1.6]} /><meshStandardMaterial color="#5A4A3A" /></mesh>
        <mesh position={[0, 3.2, 0]} material={toit} castShadow><cylinderGeometry args={[1.1, 1.1, 1.6, 16]} /></mesh>
      </group>
    </group>
  );
};

const Dam: React.FC = () => {
  const eau = useMemo(() => new THREE.MeshStandardMaterial({ color: '#7A6A48', roughness: 0.12, metalness: 0.25 }), []);
  const talus = useMemo(() => new THREE.MeshStandardMaterial({ map: solTex('emeus-terre', '#A4583A', ['#8A4A30', '#B86A48', '#7A4028']), roughness: 1 }), []);
  return (
    <group position={DAM}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} material={eau} receiveShadow><circleGeometry args={[DAM_R, 48]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={talus} receiveShadow><ringGeometry args={[DAM_R - 0.05, DAM_R + 1.4, 48]} /></mesh>
      <mesh position={[0, 0.05, -DAM_R - 2.2]} scale={[1, 0.22, 0.35]} material={talus} castShadow receiveShadow><sphereGeometry args={[DAM_R + 3, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    </group>
  );
};

export type Ambiance = 'jour' | 'soir';
export type CampagneProps = { ble?: number; ravage?: number; casse?: number; dam?: boolean; ambiance?: Ambiance; ferme?: boolean };
export const Campagne: React.FC<CampagneProps> = ({ ble = 1, ravage = 0, casse, dam = false, ambiance = 'jour', ferme = true }) => {
  const piste = useMemo(() => { const t = solTex('emeus-piste2', '#9A5A40', ['#8A4E36', '#A86A4E', '#7A4630', '#B48468']).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 3); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); }, []);
  const pature = useMemo(() => { const t = solTex('emeus-pature', '#B89A5A', ['#A88A4A', '#C8AA6A', '#9A7A44', '#8A8A52']).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); }, []);
  const champ = useMemo(() => new THREE.MeshStandardMaterial({ color: '#C8A04A', roughness: 1 }), []);
  const soir = ambiance === 'soir';
  const sky = soir ? ['#4a4a8a', '#e8a070', '#ffd8a8'] : ['#3a7ad0', '#8ec0ec', '#f4ecd8'];
  const trees = useMemo(() => {
    const r = rand(23);
    return Array.from({ length: 22 }, (_, i) => ({ x: (r() - 0.5) * 120, z: -30 - r() * 70, s: 0.8 + r() * 0.6, seed: i + 2 }));
  }, []);
  const zones = useMemo<[number, number, number, number][]>(() => (dam ? [] : [[-30, 30, -40, BLE_Z]]), [dam]);
  return (
    <group>
      <Ciel top={sky[0]} mid={sky[1]} horizon={sky[2]} id={`emeus-${ambiance}`} />
      <fog attach="fog" args={[sky[2], 50, 260]} />
      <hemisphereLight args={[soir ? '#ffc8a0' : '#fff0d8', '#8a5a3a', soir ? 0.7 : 0.95]} />
      <directionalLight position={soir ? [-14, 6, -6] : [8, 18, 9]} intensity={soir ? 2.2 : 2.8} color={soir ? '#ffb070' : '#fff0d0'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={18} shadow-camera-bottom={-18} shadow-bias={-0.0004} />
      <Montagnes z={-330} spread={700} seed={12} n={7} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -60]} material={pature} receiveShadow><planeGeometry args={[400, 260]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0.9]} material={piste} receiveShadow><planeGeometry args={[200, 4.4]} /></mesh>
      {ble > 0 && !dam && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -21.1]} material={champ} receiveShadow><planeGeometry args={[60, 37.8]} /></mesh>}
      {ble > 0 && <Ble ravage={ravage} zones={zones} />}
      {!dam && <Cloture casse={casse} />}
      {dam && <Dam />}
      {ferme && !dam && <Ferme />}
      {trees.map((t, i) => <Eucalyptus key={i} at={[t.x, 0, t.z]} s={t.s} seed={t.seed} />)}
      <Eucalyptus at={[14, 0, -12]} s={1.1} seed={41} />
      <Eucalyptus at={[-16, 0, 4]} s={1.0} seed={43} />
    </group>
  );
};
