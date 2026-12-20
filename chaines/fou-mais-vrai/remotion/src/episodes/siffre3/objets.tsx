import React, { useMemo } from 'react';
import * as THREE from 'three';
import { textTex } from '../../three/Instanced';
import type { V3 } from '../../three/acting';

// Objets de l'épisode 8 : téléphone de campagne (sonnerie, combiné), caisse, tente, lampe de camp,
// chronomètre, calendrier à feuilles, feuilles qui s'envolent, horloge intérieure, fusée, cahier, table.

export const M = {
  wood: new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: 0.7 }),
  woodDark: new THREE.MeshStandardMaterial({ color: '#4a2c18', roughness: 0.75 }),
  crate: new THREE.MeshStandardMaterial({ color: '#a07a4a', roughness: 0.85 }),
  black: new THREE.MeshStandardMaterial({ color: '#161616', roughness: 0.45 }),
  bronze: new THREE.MeshStandardMaterial({ color: '#d4a040', metalness: 1, roughness: 0.25 }),
  steel: new THREE.MeshStandardMaterial({ color: '#b8bec4', metalness: 0.8, roughness: 0.3 }),
  cable: new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.6 }),
  tent: new THREE.MeshStandardMaterial({ color: '#c8402a', roughness: 0.8, side: THREE.DoubleSide }),
  tentIn: new THREE.MeshStandardMaterial({ color: '#e07040', roughness: 0.9, side: THREE.DoubleSide, emissive: '#7a2a10', emissiveIntensity: 0.25 }),
  lampGlass: new THREE.MeshStandardMaterial({ color: '#ffe8a0', emissive: '#ffc050', emissiveIntensity: 2.4, toneMapped: false }),
  lampOff: new THREE.MeshStandardMaterial({ color: '#5a5040', roughness: 0.4 }),
  paper: new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.9, side: THREE.DoubleSide }),
  red: new THREE.MeshStandardMaterial({ color: '#c8302a', roughness: 0.5 }),
  white: new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.5 }),
  bag: new THREE.MeshStandardMaterial({ color: '#2a6a8a', roughness: 0.75 }),
  flame: new THREE.MeshBasicMaterial({ color: '#ffd070', toneMapped: false }),
  flame2: new THREE.MeshBasicMaterial({ color: '#ff7a2a', toneMapped: false, transparent: true, opacity: 0.8 }),
  clockGlow: new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false, transparent: true, opacity: 0.35, depthWrite: false }),
};

// Fil (câble) entre deux points
export const Fil: React.FC<{ a: V3; b: V3; r?: number; mat?: THREE.Material }> = ({ a, b, r = 0.008, mat = M.cable }) => {
  const { pos, q, len } = useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const d = vb.clone().sub(va);
    const qq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return { pos: va.clone().add(vb).multiplyScalar(0.5), q: qq, len: d.length() };
  }, [a[0], a[1], a[2], b[0], b[1], b[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  return <mesh position={pos} quaternion={q} material={mat}><cylinderGeometry args={[r, r, len, 6]} /></mesh>;
};
// Câble qui pend en chaînette entre deux points
export const Cable: React.FC<{ a: V3; b: V3; sag?: number; n?: number }> = ({ a, b, sag = 0.3, n = 10 }) => {
  const pts: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t]);
  }
  return <>{pts.slice(1).map((p, i) => <Fil key={i} a={pts[i]} b={p} />)}</>;
};

// Combiné (tenu en main ou posé)
export const Combine: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh material={M.black}><boxGeometry args={[0.04, 0.2, 0.04]} /></mesh>
    <mesh position={[0, 0.1, 0.02]} material={M.black}><cylinderGeometry args={[0.035, 0.03, 0.05, 14]} /></mesh>
    <mesh position={[0, -0.1, 0.02]} material={M.black}><cylinderGeometry args={[0.035, 0.03, 0.05, 14]} /></mesh>
  </group>
);

// Téléphone de campagne en bois : deux timbres, manivelle, combiné sur son crochet (`ring` : il sonne)
export const PHONE_TOP = 0.3;
export const Telephone: React.FC<{ at: V3; ry?: number; ring?: number; frame?: number; handset?: boolean }> = ({ at, ry = 0, ring = 0, frame = 0, handset = true }) => {
  const j = ring ? Math.sin(frame * 2.6) * 0.012 * ring : 0;
  const tilt = ring ? Math.sin(frame * 3.1) * 0.06 * ring : 0;
  return (
    <group position={at} rotation={[0, ry, tilt * 0.3]}>
      <mesh position={[j, 0.13, 0]} material={M.wood} castShadow><boxGeometry args={[0.26, 0.26, 0.16]} /></mesh>
      <mesh position={[j, 0.13, 0.081]} material={M.woodDark}><boxGeometry args={[0.2, 0.2, 0.004]} /></mesh>
      {[-0.06, 0.06].map((x) => (
        <group key={x} position={[x + j, 0.29, 0.03]} rotation={[0, 0, tilt * (x > 0 ? 1 : -1) * 4]}>
          <mesh material={M.bronze}><sphereGeometry args={[0.045, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        </group>
      ))}
      <mesh position={[0.15 + j, 0.13, 0]} rotation={[0, 0, Math.PI / 2]} material={M.steel}><cylinderGeometry args={[0.012, 0.012, 0.04, 8]} /></mesh>
      <mesh position={[0.17 + j, 0.09, 0]} material={M.steel}><boxGeometry args={[0.01, 0.09, 0.012]} /></mesh>
      <mesh position={[0.17 + j, 0.04, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={M.black}><cylinderGeometry args={[0.012, 0.012, 0.05, 8]} /></mesh>
      {handset && <Combine at={[-0.17 + j, 0.14 + Math.abs(j) * 3, 0.02]} rot={[0, 0, tilt * 6]} s={0.9} />}
    </group>
  );
};

export const Caisse: React.FC<{ at: V3; s?: number; ry?: number }> = ({ at, s = 0.42, ry = 0 }) => (
  <group position={[at[0], at[1] + s / 2, at[2]]} rotation={[0, ry, 0]}>
    <mesh material={M.crate} castShadow receiveShadow><boxGeometry args={[s, s, s]} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[0, k * s * 0.32, s / 2 + 0.003]} material={M.woodDark}><boxGeometry args={[s, 0.03, 0.006]} /></mesh>)}
  </group>
);

// Tente canadienne : entrée vers +z (repère de `at`)
export const Tente: React.FC<{ at: V3; ry?: number; w?: number; h?: number; d?: number; mat?: THREE.Material }> = ({ at, ry = 0, w = 1.5, h = 1.15, d = 2.0, mat = M.tent }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.lineTo(w / 2 - 0.04, 0); s.lineTo(0, h - 0.05); s.lineTo(-w / 2 + 0.04, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    return g;
  }, [w, h, d]);
  const back = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath();
    return new THREE.ShapeGeometry(s);
  }, [w, h]);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      <mesh geometry={back} position={[0, 0, -d / 2]} material={M.tentIn} />
      {/* rabats ouverts */}
      <mesh position={[-w * 0.36, h * 0.3, d / 2 + 0.05]} rotation={[0, 0.5, 0.55]} material={M.tentIn}><planeGeometry args={[w * 0.24, h * 0.65]} /></mesh>
      <mesh position={[w * 0.36, h * 0.3, d / 2 + 0.05]} rotation={[0, -0.5, -0.55]} material={M.tentIn}><planeGeometry args={[w * 0.24, h * 0.65]} /></mesh>
    </group>
  );
};

// Lampe de camp posée (`on` : 0 → 1)
export const Lampe: React.FC<{ at: V3; on?: number; power?: number }> = ({ at, on = 1, power = 1 }) => (
  <group position={at}>
    <mesh position={[0, 0.03, 0]} material={M.black}><cylinderGeometry args={[0.07, 0.08, 0.06, 16]} /></mesh>
    <mesh position={[0, 0.13, 0]} material={on > 0.5 ? M.lampGlass : M.lampOff}><cylinderGeometry args={[0.05, 0.05, 0.14, 16]} /></mesh>
    <mesh position={[0, 0.22, 0]} material={M.black}><cylinderGeometry args={[0.03, 0.07, 0.04, 16]} /></mesh>
    <mesh position={[0, 0.27, 0]} material={M.steel}><torusGeometry args={[0.05, 0.006, 6, 16, Math.PI]} /></mesh>
    {on > 0 && <pointLight position={[0, 0.2, 0.15]} intensity={5 * on * power} distance={7} decay={1.6} color="#ffbf70" castShadow shadow-mapSize={[1024, 1024]} />}
  </group>
);

// Sac de couchage (boudin) pour un personnage assis
export const Duvet: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.16, 0.2]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.75]} material={M.bag} castShadow><capsuleGeometry args={[0.22, 0.6, 8, 16]} /></mesh>
  </group>
);

// Cadran (chronomètre, horloge) : texture des graduations + aiguilles
const dialTex = (key: string, nums: boolean) => {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#f8f4e8'; g.beginPath(); g.arc(256, 256, 250, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#1a1a1a';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, big = i % 5 === 0;
    g.lineWidth = big ? 10 : 4;
    g.beginPath(); g.moveTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); g.lineTo(256 + Math.sin(a) * (big ? 196 : 216), 256 - Math.cos(a) * (big ? 196 : 216)); g.stroke();
  }
  if (nums) {
    g.fillStyle = '#1a1a1a'; g.font = '900 64px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillText(String(i), 256 + Math.sin(a) * 158, 256 - Math.cos(a) * 158); }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.name = key;
  return t;
};
let DIALS: { chrono: THREE.Texture; horloge: THREE.Texture } | null = null;
const dials = () => (DIALS ??= { chrono: dialTex('chrono', false), horloge: dialTex('horloge', true) });

// Chronomètre de poche (face vers +z) ; `sec` : secondes écoulées
export const Chrono: React.FC<{ at: V3; rot?: [number, number, number]; s?: number; sec?: number }> = ({ at, rot = [0, 0, 0], s = 1, sec = 0 }) => {
  const t = dials().chrono;
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={M.steel}><cylinderGeometry args={[0.06, 0.06, 0.02, 32]} /></mesh>
      <mesh position={[0, 0, 0.0105]}><circleGeometry args={[0.053, 32]} /><meshStandardMaterial map={t} roughness={0.4} /></mesh>
      <mesh position={[0, 0.072, 0]} material={M.steel}><cylinderGeometry args={[0.01, 0.01, 0.02, 10]} /></mesh>
      <mesh position={[0, 0.088, 0]} material={M.steel}><torusGeometry args={[0.014, 0.004, 6, 14]} /></mesh>
      <group position={[0, 0, 0.012]} rotation={[0, 0, -(sec / 60) * Math.PI * 2]}>
        <mesh position={[0, 0.02, 0]} material={M.red}><boxGeometry args={[0.003, 0.045, 0.002]} /></mesh>
      </group>
      <group position={[0, 0, 0.012]} rotation={[0, 0, -(sec / 1800) * Math.PI * 2]}>
        <mesh position={[0, 0.013, 0]} material={M.black}><boxGeometry args={[0.005, 0.028, 0.002]} /></mesh>
      </group>
    </group>
  );
};

// Horloge murale (face vers +z) ; `h` : heures (aiguilles)
export const Horloge: React.FC<{ at: V3; r?: number; h?: number; glow?: boolean; rot?: [number, number, number] }> = ({ at, r = 0.3, h = 0, glow = false, rot = [0, 0, 0] }) => {
  const t = dials().horloge;
  return (
    <group position={at} rotation={rot}>
      {glow && <mesh position={[0, 0, -0.01]} material={M.clockGlow}><circleGeometry args={[r * 1.6, 40]} /></mesh>}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={M.red}><cylinderGeometry args={[r * 1.08, r * 1.08, r * 0.15, 40]} /></mesh>
      <mesh position={[0, 0, r * 0.076]}><circleGeometry args={[r, 40]} /><meshBasicMaterial map={t} toneMapped={false} /></mesh>
      <group position={[0, 0, r * 0.09]} rotation={[0, 0, -(h / 12) * Math.PI * 2]}><mesh position={[0, r * 0.25, 0]} material={M.black}><boxGeometry args={[r * 0.07, r * 0.5, 0.004]} /></mesh></group>
      <group position={[0, 0, r * 0.1]} rotation={[0, 0, -h * Math.PI * 2]}><mesh position={[0, r * 0.38, 0]} material={M.black}><boxGeometry args={[r * 0.045, r * 0.76, 0.004]} /></mesh></group>
      <mesh position={[0, 0, r * 0.11]} material={M.black}><circleGeometry args={[r * 0.06, 16]} /></mesh>
    </group>
  );
};

// Feuille de calendrier (jour + mois)
export const pageTex = (jour: string, mois: string) =>
  textTex(`cal-${jour}-${mois}`, 256, 300, '#f8f4e8', [
    { text: mois, size: 40, color: '#f8f4e8', y: 34 },
    { text: jour, size: 150, color: '#1a1a1a', y: 172 },
  ]);
const CAL_HEAD = new THREE.MeshStandardMaterial({ color: '#c8302a', roughness: 0.6 });
export const Calendrier: React.FC<{ at: V3; jour: string; mois: string; s?: number; rot?: [number, number, number] }> = ({ at, jour, mois, s = 1, rot = [0, 0, 0] }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0, 0, -0.02]} material={M.woodDark}><boxGeometry args={[0.3, 0.36, 0.03]} /></mesh>
    <mesh position={[0, -0.015, 0.0]}><planeGeometry args={[0.256, 0.3]} /><meshStandardMaterial map={pageTex(jour, mois)} roughness={0.9} /></mesh>
    <mesh position={[0, 0.123, 0.002]} material={CAL_HEAD}><planeGeometry args={[0.256, 0.054]} /></mesh>
    <mesh position={[0, 0.123, 0.004]}><planeGeometry args={[0.256, 0.054]} /><meshBasicMaterial map={textTex(`calh-${mois}`, 256, 54, 'rgba(0,0,0,0)', [{ text: mois, size: 36, color: '#f8f4e8', y: 29 }])} transparent /></mesh>
  </group>
);

// Feuilles qui s'envolent (t : 0 → 1)
export const Envol: React.FC<{ at: V3; t: number; n?: number; seed?: number }> = ({ at, t, n = 8, seed = 1 }) => (
  <>
    {Array.from({ length: n }).map((_, i) => {
      const k = Math.max(0, Math.min(1, t * 1.6 - i * 0.08));
      if (k <= 0) return null;
      const a = i * 2.39 + seed;
      return (
        <mesh key={i} position={[at[0] + Math.cos(a) * k * 0.9, at[1] + k * (0.6 + (i % 3) * 0.25) - k * k * 0.3, at[2] + Math.sin(a) * k * 0.5 + k * 0.3]} rotation={[k * 4 + i, k * 3, k * 5 + i]}>
          <planeGeometry args={[0.2, 0.24]} />
          <meshStandardMaterial map={pageTex(String(((i * 7) % 28) + 1), 'AOÛT')} side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      );
    })}
  </>
);

// Table pliante avec cahier
export const Table: React.FC<{ at: V3; ry?: number; w?: number }> = ({ at, ry = 0, w = 1.2 }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.72, 0]} material={M.wood} castShadow receiveShadow><boxGeometry args={[w, 0.04, 0.6]} /></mesh>
    {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => <mesh key={`${a}${b}`} position={[a * (w / 2 - 0.06), 0.36, b * 0.24]} material={M.steel}><cylinderGeometry args={[0.015, 0.015, 0.72, 8]} /></mesh>)}
  </group>
);
export const Cahier: React.FC<{ at: V3; ry?: number }> = ({ at, ry = 0 }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.006, 0]} material={M.paper}><boxGeometry args={[0.34, 0.012, 0.24]} /></mesh>
    <mesh position={[0, 0.013, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.32, 0.22]} />
      <meshStandardMaterial map={textTex('cahier-siffre', 320, 220, '#f4efe2', [
        { text: 'RÉVEIL  8 h 12', size: 30, y: 40, color: '#2a3a8a' },
        { text: 'REPAS  9 h 40', size: 30, y: 90, color: '#2a3a8a' },
        { text: 'COUCHER  23 h 05', size: 30, y: 140, color: '#2a3a8a' },
        { text: 'POULS 54', size: 30, y: 190, color: '#2a3a8a' },
      ])} roughness={0.9} />
    </mesh>
  </group>
);

// Montre-bracelet (tenue par la sangle)
export const Montre: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={M.steel}><cylinderGeometry args={[0.03, 0.03, 0.012, 24]} /></mesh>
    <mesh position={[0, 0, 0.0065]}><circleGeometry args={[0.026, 24]} /><meshBasicMaterial map={dials().horloge} toneMapped={false} /></mesh>
    <mesh position={[0, 0.06, -0.002]} material={M.woodDark}><boxGeometry args={[0.03, 0.07, 0.006]} /></mesh>
    <mesh position={[0, -0.06, -0.002]} material={M.woodDark}><boxGeometry args={[0.03, 0.07, 0.006]} /></mesh>
  </group>
);

// Fusée (années 1960) et sa flamme
export const Fusee: React.FC<{ at: V3; s?: number; frame?: number; fire?: boolean }> = ({ at, s = 1, frame = 0, fire = true }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 1.6, 0]} material={M.white}><cylinderGeometry args={[0.25, 0.25, 2.6, 20]} /></mesh>
    <mesh position={[0, 3.25, 0]} material={M.white}><coneGeometry args={[0.25, 0.7, 20]} /></mesh>
    <mesh position={[0, 2.4, 0]} material={M.black}><cylinderGeometry args={[0.255, 0.255, 0.18, 20]} /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.sin(i * Math.PI / 2) * 0.3, 0.5, Math.cos(i * Math.PI / 2) * 0.3]} rotation={[0, i * Math.PI / 2, 0]} material={M.red}><boxGeometry args={[0.04, 0.6, 0.3]} /></mesh>)}
    {fire && (
      <>
        <mesh position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]} scale={[1, 1 + Math.sin(frame * 1.7) * 0.15, 1]} material={M.flame}><coneGeometry args={[0.2, 0.8, 16]} /></mesh>
        <mesh position={[0, -0.5, 0]} rotation={[Math.PI, 0, 0]} scale={[1, 1 + Math.sin(frame * 2.3) * 0.2, 1]} material={M.flame2}><coneGeometry args={[0.3, 1.4, 16]} /></mesh>
        <pointLight position={[0, -0.6, 0]} intensity={30} distance={30} decay={1.5} color="#ffa040" />
      </>
    )}
  </group>
);
