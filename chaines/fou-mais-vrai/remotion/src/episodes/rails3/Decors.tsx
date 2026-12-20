import React, { useMemo } from 'react';
import * as THREE from 'three';
import { grassTex, rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../boulets3/objets';
import { Ciel, Montagnes, Nuages } from '../jarre3/Ville';

// Décors de l'épisode 21 (pourquoi les rails parfaits ne marchent pas). Unités : mètres, y en haut.
// - Voie : voie ferrée droite le long de z (le train vient de -z vers +z), écartement normal (rails à x = ±G).
//   Ballast (dessus à BAL_Y), traverses en bois ou en béton, rails au vrai profil (patin, âme, champignon), dessus
//   brillant, flancs rouillés. Options :
//   `kink` : flambage latéral (« sun kink ») en S autour de z, amplitude a (m) ; rails et traverses suivent offAt(z) ;
//   `joints` : positions z des joints (plan B : tous les 18 m), `gap` : jeu (m), éclisses boulonnées ;
//   `blanc` : [z0, z1] portion de rails peinte en blanc (flancs, le dessus reste brillant) ;
//   `clips` : attaches sur traverses en béton, `clipManque` : z d'une traverse sans attache ;
//   `ambiance` : 'midi' (canicule), 'matin' (frais, bleuté), 'soir' (doré), 'floride' (palmiers) ;
//   `decor={false}` : seulement la voie entre zmin et zmax (pour le studio).
// - Rame : train de voyageurs (locomotive + voitures argentées), avant à z, `derail` 0 → 1 : les voitures sortent de
//   la voie en accordéon. Roues qui tournent selon la distance parcourue.

export const G = 0.7175; // demi-écartement (1,435 m)
export const BAL_Y = 0.32;
export const TRAV_TOP = 0.44;
export const RAIL_Y = 0.44; // base du rail
export const RAIL_H = 0.172;
export const RAIL_TOP = RAIL_Y + RAIL_H;
export const TRAV_PAS = 0.6;

export type Kink = { z: number; a: number; w?: number };
export const offAt = (z: number, k?: Kink) => {
  if (!k || Math.abs(k.a) < 1e-4) return 0;
  const u = (z - k.z) / (k.w ?? 5);
  return k.a * (Math.exp(-2 * u * u) - 0.42 * Math.exp(-2 * (u - 1.25) ** 2) - 0.42 * Math.exp(-2 * (u + 1.25) ** 2));
};
const slopeAt = (z: number, k?: Kink) => (offAt(z + 0.05, k) - offAt(z - 0.05, k)) / 0.1;

// profil du rail (u vers +x, v en haut), sens trigonométrique vu depuis +z
const PROFIL: [number, number][] = [
  [-0.075, 0], [0.075, 0], [0.075, 0.012], [0.012, 0.032], [0.009, 0.128], [0.036, 0.138], [0.036, 0.172],
  [-0.036, 0.172], [-0.036, 0.138], [-0.009, 0.128], [-0.012, 0.032], [-0.075, 0.012],
];
const TOP_EDGE = 6; // arête [0.036,0.172] → [-0.036,0.172] : le dessus du champignon
const C_TOP = new THREE.Color('#e4e2dc');
const C_RUST = new THREE.Color('#7a5440');
const C_BLANC = new THREE.Color('#f4f2ec');
const CAP_TRIS = (() => {
  const contour = PROFIL.map(([u, v]) => new THREE.Vector2(u, v));
  return THREE.ShapeUtils.triangulateShape(contour, []);
})();

// Un tronçon de rail de z0 à z1, centré sur x = xc (+ flambage)
const railGeom = (z0: number, z1: number, xc: number, k: Kink | undefined, blanc?: [number, number]) => {
  const zs: number[] = [];
  const fineA = k && Math.abs(k.a) > 1e-4 ? k.z - (k.w ?? 5) * 3.5 : Infinity;
  const fineB = k && Math.abs(k.a) > 1e-4 ? k.z + (k.w ?? 5) * 3.5 : -Infinity;
  let z = z0;
  while (z < z1) {
    zs.push(z);
    z += z > fineA && z < fineB ? 0.2 : blanc && z > blanc[0] - 3 && z < blanc[1] + 3 ? 0.25 : 2;
  }
  zs.push(z1);
  const rings = zs.map((zz) => {
    const x = xc + offAt(zz, k);
    const s = slopeAt(zz, k);
    const n = Math.hypot(s, 1);
    const nx = 1 / n;
    const nz = -s / n;
    return PROFIL.map(([u, v]) => new THREE.Vector3(x + nx * u, RAIL_Y + v, zz + nz * u));
  });
  const pos: number[] = [];
  const col: number[] = [];
  const push = (p: THREE.Vector3, c: THREE.Color) => { pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); };
  for (let s = 0; s < rings.length - 1; s++) {
    const zm = (zs[s] + zs[s + 1]) / 2;
    const painted = blanc && zm >= blanc[0] && zm <= blanc[1];
    for (let i = 0; i < PROFIL.length; i++) {
      const j = (i + 1) % PROFIL.length;
      const c = i === TOP_EDGE ? C_TOP : painted ? C_BLANC : C_RUST;
      const A = rings[s][i], B = rings[s][j], Cc = rings[s + 1][j], D = rings[s + 1][i];
      push(A, c); push(B, c); push(Cc, c);
      push(A, c); push(Cc, c); push(D, c);
    }
  }
  // bouts (visibles aux joints)
  const end = (ring: THREE.Vector3[], flip: boolean) => {
    for (const [a, b, c] of CAP_TRIS) {
      const t = flip ? [a, c, b] : [a, b, c];
      for (const idx of t) push(ring[idx], C_RUST);
    }
  };
  end(rings[0], true);
  end(rings[rings.length - 1], false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
};

const RAIL_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.42 });
const BOIS = new THREE.MeshStandardMaterial({ color: '#6a4a32', roughness: 0.9 });
const BETON = new THREE.MeshStandardMaterial({ color: '#b8b4aa', roughness: 0.85 });
const ACIER = new THREE.MeshStandardMaterial({ color: '#5a5a5e', metalness: 0.6, roughness: 0.45 });
const CLIP = new THREE.MeshStandardMaterial({ color: '#3a3a3e', metalness: 0.5, roughness: 0.5 });

export const gravelTex = () => canvasTex('rails-ballast', 512, 512, (g) => {
  g.fillStyle = '#8a857c'; g.fillRect(0, 0, 512, 512);
  const r = rand(17);
  for (let i = 0; i < 2600; i++) {
    const x = r() * 512, y = r() * 512, s = 6 + r() * 14;
    const l = 90 + r() * 90;
    g.fillStyle = `rgb(${l},${l - 4},${l - 10})`;
    g.beginPath(); g.ellipse(x, y, s, s * (0.6 + r() * 0.4), r() * 3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(30,26,22,0.35)'; g.lineWidth = 2; g.stroke();
  }
}, [1, 1]);

const Ballast: React.FC<{ z0: number; z1: number }> = ({ z0, z1 }) => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-2.5, 0); sh.lineTo(2.5, 0); sh.lineTo(1.75, BAL_Y); sh.lineTo(-1.75, BAL_Y); sh.lineTo(-2.5, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: z1 - z0, bevelEnabled: false });
    return g;
  }, [z0, z1]);
  const mat = useMemo(() => {
    const t = gravelTex().clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1.3, 1.3);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
  }, []);
  return <mesh geometry={geo} material={mat} position={[0, 0, z0]} receiveShadow castShadow={false} />;
};

// Traverses (instanciées, suivent le flambage)
const Traverses: React.FC<{ z0: number; z1: number; k?: Kink; beton: boolean }> = ({ z0, z1, k, beton }) => {
  const n = Math.floor((z1 - z0) / TRAV_PAS);
  const mesh = useMemo(() => {
    const g = new THREE.BoxGeometry(beton ? 2.5 : 2.6, 0.2, beton ? 0.28 : 0.24);
    const m = new THREE.InstancedMesh(g, beton ? BETON : BOIS, n);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }, [n, beton]);
  const o = useMemo(() => new THREE.Object3D(), []);
  for (let i = 0; i < n; i++) {
    const z = z0 + (i + 0.5) * TRAV_PAS;
    o.position.set(offAt(z, k), TRAV_TOP - 0.1, z);
    o.rotation.set(0, Math.atan(slopeAt(z, k)), 0);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

// Attaches élastiques sur traverses béton (deux par rail et par traverse), près de la caméra seulement
const Attaches: React.FC<{ z0: number; z1: number; k?: Kink; manque?: number }> = ({ z0, z1, k, manque }) => {
  const n = Math.floor((z1 - z0) / TRAV_PAS);
  const mesh = useMemo(() => {
    const g = new THREE.TorusGeometry(0.045, 0.011, 6, 12, Math.PI);
    const m = new THREE.InstancedMesh(g, CLIP, n * 4);
    return m;
  }, [n]);
  const o = useMemo(() => new THREE.Object3D(), []);
  let c = 0;
  for (let i = 0; i < n; i++) {
    const z = z0 + (i + 0.5) * TRAV_PAS;
    const skip = manque !== undefined && Math.abs(z - manque) < TRAV_PAS / 2;
    for (const side of [-1, 1]) for (const dx of [-1, 1]) {
      o.position.set(side * G + offAt(z, k) + dx * 0.1, RAIL_Y + 0.01, z);
      o.rotation.set(0, dx > 0 ? 0 : Math.PI, 0);
      o.scale.setScalar(skip ? 0 : 1);
      o.updateMatrix();
      mesh.setMatrixAt(c++, o.matrix);
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  return <primitive object={mesh} />;
};

// Éclisse boulonnée de part et d'autre de l'âme, à un joint
export const Eclisse: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, RAIL_Y + 0.08, z]}>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.03, 0, 0]}>
        <mesh material={ACIER} castShadow><boxGeometry args={[0.018, 0.085, 0.62]} /></mesh>
        {[-0.22, -0.08, 0.08, 0.22].map((dz) => <mesh key={dz} position={[s * 0.02, 0, dz]} rotation={[0, 0, Math.PI / 2]} material={ACIER}><cylinderGeometry args={[0.016, 0.016, 0.03, 6]} /></mesh>)}
      </group>
    ))}
  </group>
);

export type VoieProps = {
  kink?: Kink; joints?: number[]; gap?: number; blanc?: [number, number]; beton?: boolean; clips?: boolean; clipManque?: number;
  zmin?: number; zmax?: number; usure?: boolean; eclisses?: boolean;
};
export const Voie: React.FC<VoieProps> = ({ kink, joints = [], gap = 0.02, blanc, beton = false, clips = false, clipManque, zmin = -420, zmax = 30, usure = false, eclisses = true }) => {
  const key = `${kink?.a.toFixed(3)}-${kink?.z}-${joints.join(',')}-${gap.toFixed(4)}-${blanc?.map((v) => v.toFixed(2)).join(',')}`;
  const geos = useMemo(() => {
    const cuts = [zmin, ...joints.filter((j) => j > zmin && j < zmax).sort((a, b) => a - b), zmax];
    const out: THREE.BufferGeometry[] = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < cuts.length - 1; i++) {
        const a = i === 0 ? cuts[i] : cuts[i] + gap / 2;
        const b = i === cuts.length - 2 ? cuts[i + 1] : cuts[i + 1] - gap / 2;
        out.push(railGeom(a, b, side * G, kink, blanc));
      }
    }
    return out;
  }, [key, zmin, zmax]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      <Ballast z0={zmin} z1={zmax} />
      <Traverses z0={zmin} z1={zmax} k={kink} beton={beton} />
      {clips && <Attaches z0={Math.max(zmin, -60)} z1={zmax} k={kink} manque={clipManque} />}
      {geos.map((g, i) => <mesh key={i} geometry={g} material={RAIL_MAT} castShadow receiveShadow />)}
      {eclisses && joints.filter((j) => j > -120 && j < zmax).map((j) => [-1, 1].map((s) => <Eclisse key={`${j}${s}`} x={s * G} z={j} />))}
      {usure && joints.filter((j) => j > -40 && j < zmax).map((j) => [-1, 1].map((s) => (
        // bouts écrasés : bavures sombres sur le champignon
        <group key={`u${j}${s}`}>
          {[-1, 1].map((d) => <mesh key={d} position={[s * G, RAIL_TOP + 0.001, j + d * (gap / 2 + 0.05)]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.08, 0.1]} /><meshStandardMaterial color="#2a2018" roughness={1} /></mesh>)}
        </group>
      )))}
    </group>
  );
};

// ---- paysage
export type Ambiance = 'midi' | 'matin' | 'soir' | 'floride';
const AMB: Record<Ambiance, { sky: [string, string, string]; sun: V3; color: string; i: number; hemi: [string, string, number]; fog: string; sol: string }> = {
  midi: { sky: ['#4f8fd8', '#a8d0f0', '#fff4dc'], sun: [5, 14, 4], color: '#fff0d0', i: 3.0, hemi: ['#fff0d8', '#a08a5a', 0.95], fog: '#f4e8cc', sol: '#d8c27a' },
  matin: { sky: ['#5a7ab0', '#a8c0dc', '#e8eef4'], sun: [-8, 6, -6], color: '#dce8ff', i: 1.9, hemi: ['#c8d8ff', '#5a6a5a', 0.9], fog: '#c8d4e4', sol: '#8aa06a' },
  soir: { sky: ['#3a3a7a', '#e8946a', '#ffd6a0'], sun: [-9, 4, -12], color: '#ffb070', i: 2.4, hemi: ['#ffc8a0', '#5a4050', 0.8], fog: '#f0b890', sol: '#b8a060' },
  floride: { sky: ['#3f7fd0', '#9cc8ec', '#f4f0e0'], sun: [6, 12, 6], color: '#fff2d8', i: 2.8, hemi: ['#e0f0ff', '#7a8a5a', 0.9], fog: '#dde8e8', sol: '#8aa856' },
};

const Poteau: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 3.5, 0]} castShadow><cylinderGeometry args={[0.1, 0.13, 7, 7]} /><meshStandardMaterial color="#5a4030" roughness={0.9} /></mesh>
    <mesh position={[0, 6.6, 0]}><boxGeometry args={[1.4, 0.1, 0.1]} /><meshStandardMaterial color="#5a4030" /></mesh>
  </group>
);
const Arbre: React.FC<{ at: V3; s: number; c: string }> = ({ at, s, c }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 1, 0]}><cylinderGeometry args={[0.12, 0.18, 2, 6]} /><meshStandardMaterial color="#5a4030" /></mesh>
    <mesh position={[0, 2.6, 0]} castShadow><icosahedronGeometry args={[1.3, 0]} /><meshStandardMaterial color={c} roughness={0.9} flatShading /></mesh>
  </group>
);
const Palmier: React.FC<{ at: V3; h: number; seed: number }> = ({ at, h, seed }) => {
  const r = rand(seed);
  const lean = 0.15 + r() * 0.2;
  return (
    <group position={at} rotation={[0, r() * 6, lean]}>
      <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.13, 0.2, h, 7]} /><meshStandardMaterial color="#8a7458" roughness={0.9} /></mesh>
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[0, h, 0]} rotation={[0, (i / 7) * Math.PI * 2, 0]}>
          <mesh position={[1.1, -0.25, 0]} rotation={[0, 0, -0.45]} castShadow><boxGeometry args={[2.3, 0.04, 0.5]} /><meshStandardMaterial color="#3e7a32" roughness={0.8} /></mesh>
        </mesh>
      ))}
    </group>
  );
};

export const Paysage: React.FC<{ ambiance?: Ambiance; soleil?: boolean }> = ({ ambiance = 'midi', soleil = false }) => {
  const A = AMB[ambiance];
  const ground = useMemo(() => {
    const t = grassTex().clone();
    t.repeat.set(60, 160);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: A.sol, roughness: 1 });
  }, [A.sol]);
  const deco = useMemo(() => {
    const r = rand(ambiance === 'floride' ? 31 : 13);
    const out: { x: number; z: number; s: number }[] = [];
    for (let i = 0; i < 46; i++) {
      const side = r() < 0.5 ? -1 : 1;
      out.push({ x: side * (7 + r() * 26), z: 20 - r() * 300, s: 0.7 + r() * 0.8 });
    }
    return out;
  }, [ambiance]);
  return (
    <group>
      <Ciel top={A.sky[0]} mid={A.sky[1]} horizon={A.sky[2]} id={'rails-' + ambiance} />
      <fog attach="fog" args={[A.fog, 60, 520]} />
      <hemisphereLight args={A.hemi} />
      <directionalLight position={A.sun} intensity={A.i} color={A.color} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-bias={-0.0004} />
      {soleil && <mesh position={[40, 150, -420]}><sphereGeometry args={[26, 24, 16]} /><meshBasicMaterial color="#fff6c8" toneMapped={false} /></mesh>}
      {ambiance !== 'midi' && <Nuages y={80} z={-200} spread={420} color={ambiance === 'soir' ? '#ffd8b8' : '#ffffff'} />}
      {ambiance !== 'floride' && <Montagnes z={-420} spread={800} seed={9} />}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -180]} material={ground} receiveShadow><planeGeometry args={[400, 460]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <Poteau key={i} at={[4.2, 0, 20 - i * 40]} />)}
      {deco.map((d, i) => ambiance === 'floride'
        ? <Palmier key={i} at={[d.x, 0, d.z]} h={6 + d.s * 3} seed={i + 3} />
        : <Arbre key={i} at={[d.x, 0, d.z]} s={d.s * 1.4} c={ambiance === 'midi' ? '#7a8a3a' : ambiance === 'soir' ? '#6a7a3a' : '#4a7a4a'} />)}
    </group>
  );
};

// ---- le train
const caisseTex = (loco: boolean) => canvasTex(`rails-caisse-${loco}`, 2048, 320, (g) => {
  g.fillStyle = '#c9ced6'; g.fillRect(0, 0, 2048, 320);
  g.fillStyle = '#b02a2a'; g.fillRect(0, 238, 2048, 18);
  g.fillStyle = '#2a4a9a'; g.fillRect(0, 262, 2048, 14);
  if (!loco) {
    for (let x = 60; x < 1990; x += 128) {
      g.fillStyle = '#1e2a3a'; g.fillRect(x, 70, 100, 92);
      g.fillStyle = 'rgba(160,200,240,0.35)'; g.fillRect(x + 6, 76, 40, 30);
    }
  } else {
    g.fillStyle = '#1e2a3a'; g.fillRect(1700, 60, 220, 100);
    g.fillStyle = '#9aa0aa'; for (let x = 200; x < 1500; x += 40) g.fillRect(x, 80, 20, 120);
  }
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 4; g.strokeRect(2, 2, 2044, 316);
}, [1, 1]);
const nezTex = () => canvasTex('rails-nez', 512, 512, (g) => {
  g.fillStyle = '#c9ced6'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#1e2a3a'; g.fillRect(70, 60, 372, 150);
  g.fillStyle = '#b02a2a'; g.fillRect(0, 380, 512, 26);
  g.fillStyle = '#2a4a9a'; g.fillRect(0, 414, 512, 20);
  g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(110, 320, 34, 0, 7); g.fill(); g.beginPath(); g.arc(402, 320, 34, 0, 7); g.fill();
});
const CAISSE = new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.55, roughness: 0.35 });
const SOMBRE = new THREE.MeshStandardMaterial({ color: '#2a2c30', roughness: 0.7 });
const ROUE = new THREE.MeshStandardMaterial({ color: '#4a4a4e', metalness: 0.7, roughness: 0.35 });

export const LONG_VOITURE = 20;
const R_ROUE = 0.46;
export const Bogie: React.FC<{ z: number; dist: number }> = ({ z, dist }) => (
  <group position={[0, 0, z]}>
    <mesh position={[0, 0.5, 0]} material={SOMBRE} castShadow><boxGeometry args={[2.0, 0.32, 2.9]} /></mesh>
    {[-1.25, 1.25].map((dz) => [-1, 1].map((s) => (
      <group key={`${dz}${s}`} position={[s * G, R_ROUE, dz]} rotation={[dist / R_ROUE, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={ROUE} castShadow><cylinderGeometry args={[R_ROUE, R_ROUE, 0.13, 20]} /></mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[-s * 0.07, 0, 0]} material={ROUE}><cylinderGeometry args={[R_ROUE + 0.03, R_ROUE + 0.03, 0.025, 20]} /></mesh>
        <mesh position={[s * 0.08, 0.3, 0]} material={SOMBRE}><boxGeometry args={[0.03, 0.12, 0.12]} /></mesh>
      </group>
    )))}
    <mesh position={[0, R_ROUE, -1.25]} rotation={[0, 0, Math.PI / 2]} material={SOMBRE}><cylinderGeometry args={[0.07, 0.07, 1.6, 8]} /></mesh>
    <mesh position={[0, R_ROUE, 1.25]} rotation={[0, 0, Math.PI / 2]} material={SOMBRE}><cylinderGeometry args={[0.07, 0.07, 1.6, 8]} /></mesh>
  </group>
);

const Voiture: React.FC<{ loco: boolean; dist: number }> = ({ loco, dist }) => {
  const side = caisseTex(loco);
  return (
    <group>
      <mesh position={[0, 2.6, 0]} material={CAISSE} castShadow receiveShadow><boxGeometry args={[2.95, 3.2, LONG_VOITURE]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.48, 2.6, 0]} rotation={[0, s * Math.PI / 2, 0]}><planeGeometry args={[LONG_VOITURE, 3.2]} /><meshStandardMaterial map={side} metalness={0.4} roughness={0.4} /></mesh>
      ))}
      <mesh position={[0, 4.28, 0]} material={CAISSE}><boxGeometry args={[2.5, 0.18, LONG_VOITURE - 0.4]} /></mesh>
      <mesh position={[0, 0.85, 0]} material={SOMBRE}><boxGeometry args={[2.5, 0.45, LONG_VOITURE - 6]} /></mesh>
      {loco && (
        <group position={[0, 0, LONG_VOITURE / 2]}>
          <mesh position={[0, 2.6, 0.01]}><planeGeometry args={[2.95, 3.2]} /><meshStandardMaterial map={nezTex()} metalness={0.3} roughness={0.4} /></mesh>
          {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 1.8, 0.03]}><circleGeometry args={[0.1, 16]} /><meshBasicMaterial color="#fff8d0" toneMapped={false} /></mesh>)}
        </group>
      )}
      <Bogie z={-LONG_VOITURE / 2 + 3.2} dist={dist} />
      <Bogie z={LONG_VOITURE / 2 - 3.2} dist={dist} />
    </group>
  );
};

// Rame : avant à z, `dist` = distance parcourue (roues), `derail` 0 → 1
export const Rame: React.FC<{ z: number; n?: number; derail?: number; k?: Kink; dist?: number }> = ({ z, n = 5, derail = 0, k, dist = 0 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const zc = z - LONG_VOITURE / 2 - i * (LONG_VOITURE + 1);
      const s = i === 0 ? 0.3 : i % 2 ? 1 : -1;
      const d = Math.max(0, Math.min(1, derail * 1.6 - i * 0.12));
      const x = offAt(zc, k) + d * s * (0.8 + i * 0.5);
      const yaw = Math.atan(slopeAt(zc, k)) + d * s * 0.32;
      const roll = d * s * (i % 3 === 2 ? 1.2 : 0.22);
      return (
        <group key={i} position={[x, RAIL_TOP - d * 0.35, zc]} rotation={[0, yaw, -roll]}>
          <Voiture loco={i === 0} dist={dist} />
          {i > 0 && <mesh position={[0, 2.4, LONG_VOITURE / 2 + 0.5]} material={SOMBRE}><boxGeometry args={[2.2, 2.6, 1.0]} /></mesh>}
        </group>
      );
    })}
  </group>
);
