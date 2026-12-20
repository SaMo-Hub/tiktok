import React, { useMemo } from 'react';
import * as THREE from 'three';
import { rand, stoneTex } from '../../three/textures';
import { textTex } from '../../three/Instanced';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../hasard3/Decors';
import { Rue } from '../truie3/Decors';

// Décors de l'épisode 29 (l'épidémie de danse de Strasbourg, 1518). Unités : mètres, y en haut.
// - Strasbourg : la rue à colombages de truie3 (`paris` : enduits clairs ; maisons à |x| = 3,4 le long de z),
//   flèche de grès rose de la cathédrale au bout de la rue (z = -120). `estrade` : estrade de bois du marché aux
//   chevaux au milieu de la rue (ESTRADE, dessus à ESTRADE_Y), guirlandes rouge et blanc, banc des musiciens au fond.
// - Salle : salle de corporation à colombages (10 × 12 m, plafond à 5 m, plancher), bannières des tanneurs et des
//   charpentiers, fenêtres hautes à gauche, bancs le long des murs. `table` : la table du conseil (TABLE_Z, dessus à
//   TABLE_Y) avec registre et encrier ; `nuit` : fenêtres noires, torches allumées.
// - FouleDanse : foule instanciée qui sautille (corps, têtes, bras levés), recalculée à chaque image.

const mat = (color: string, roughness = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const rep = (t: THREE.Texture, x: number, y: number) => { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); c.wrapS = c.wrapT = THREE.RepeatWrapping; return c; };
const WOOD = mat('#6a4428', 0.7);
const WOOD_D = mat('#3a2416', 0.75);

// ===== Strasbourg : rue, cathédrale, estrade
export const ESTRADE: V3 = [0, 0, -5];
export const ESTRADE_Y = 0.75;
export const EST_W = 4.4; // largeur (x)
export const EST_D = 2.6; // profondeur (z)

const Cathedrale: React.FC = () => {
  const gres = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(stoneTex('danse-gres', [196, 132, 118]), 4, 10), roughness: 0.9 }), []);
  const fonce = useMemo(() => mat('#9a5a4e', 0.9), []);
  return (
    <group position={[1, 0, -112]} scale={1.35}>
      <mesh position={[0, 20, 0]} material={gres}><boxGeometry args={[26, 40, 10]} /></mesh>
      {/* rosace */}
      <mesh position={[0, 26, 5.05]} material={fonce}><circleGeometry args={[5, 24]} /></mesh>
      <mesh position={[0, 26, 5.1]}><ringGeometry args={[2, 4.4, 24]} /><meshStandardMaterial color="#d89a88" roughness={0.9} /></mesh>
      {/* tour nord et flèche */}
      <mesh position={[-8, 52, 0]} material={gres}><boxGeometry args={[9, 24, 9]} /></mesh>
      <mesh position={[-8, 70, 0]} material={gres}><cylinderGeometry args={[3.2, 4.4, 12, 8]} /></mesh>
      <mesh position={[-8, 92, 0]} material={gres}><coneGeometry args={[3.2, 32, 8]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 9, 4, 5.05]} material={fonce}><planeGeometry args={[4, 8]} /></mesh>)}
      <mesh position={[0, 5, 5.05]} material={fonce}><planeGeometry args={[6, 10]} /></mesh>
    </group>
  );
};

// Guirlande de fanions entre deux points
const Fanions: React.FC<{ a: V3; b: V3; n?: number; sag?: number }> = ({ a, b, n = 12, sag = 0.5 }) => {
  const m = useMemo(() => [mat('#C0242A', 0.8, { side: THREE.DoubleSide }), mat('#F4EEDC', 0.8, { side: THREE.DoubleSide })], []);
  const tri = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.13, -0.14, 0, 0.13, -0.14, 0, 0, 0.16, 0], 3));
    g.computeVertexNormals();
    return g;
  }, []);
  const pts = Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t] as V3;
  });
  const ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  return (
    <group>
      {pts.map((p, i) => (
        <mesh key={i} geometry={tri} position={[p[0], p[1] - 0.14, p[2]]} rotation={[0, ry, Math.PI]} material={m[i % 2]} />
      ))}
    </group>
  );
};

export const Estrade: React.FC<{ at?: V3 }> = ({ at = ESTRADE }) => {
  const planche = useMemo(() => new THREE.MeshStandardMaterial({ map: canvasTex('danse-planches', 256, 256, (g) => {
    g.fillStyle = '#9a6a3a'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#8a5c30' : '#a2723e'; g.fillRect(0, i * 32, 256, 30); g.fillStyle = '#4a2e18'; g.fillRect(0, i * 32 + 30, 256, 2); }
  }, [2, 1]), roughness: 0.8 }), []);
  const H = ESTRADE_Y;
  return (
    <group position={at}>
      <mesh position={[0, H - 0.04, 0]} material={planche} castShadow receiveShadow><boxGeometry args={[EST_W, 0.08, EST_D]} /></mesh>
      {/* jupe de planches et poteaux */}
      <mesh position={[0, (H - 0.08) / 2, EST_D / 2 - 0.02]} material={WOOD}><boxGeometry args={[EST_W, H - 0.08, 0.04]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * (EST_W / 2 - 0.02), (H - 0.08) / 2, 0]} material={WOOD}><boxGeometry args={[0.04, H - 0.08, EST_D]} /></mesh>)}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([kx, kz], i) => (
        <mesh key={i} position={[kx * (EST_W / 2 - 0.06), 1.8, kz * (EST_D / 2 - 0.06)]} material={WOOD_D} castShadow><boxGeometry args={[0.1, 3.6, 0.1]} /></mesh>
      ))}
      {/* marches devant */}
      {[0, 1].map((i) => <mesh key={i} position={[0, (H / 3) * (i + 0.5), EST_D / 2 + 0.25 - i * 0.22]} material={WOOD} castShadow receiveShadow><boxGeometry args={[1.2, (H / 3), 0.25]} /></mesh>)}
      {/* banc des musiciens au fond */}
      <mesh position={[0, H + 0.22, -EST_D / 2 + 0.3]} material={WOOD_D} castShadow><boxGeometry args={[2.4, 0.08, 0.35]} /></mesh>
      {/* guirlandes rouge et blanc */}
      <Fanions a={[-EST_W / 2 + 0.06, 3.55, EST_D / 2 - 0.06]} b={[EST_W / 2 - 0.06, 3.55, EST_D / 2 - 0.06]} n={14} sag={0.35} />
      <Fanions a={[-EST_W / 2 + 0.06, 3.55, -EST_D / 2 + 0.06]} b={[-EST_W / 2 + 0.06, 3.55, EST_D / 2 - 0.06]} n={8} sag={0.25} />
      <Fanions a={[EST_W / 2 - 0.06, 3.55, -EST_D / 2 + 0.06]} b={[EST_W / 2 - 0.06, 3.55, EST_D / 2 - 0.06]} n={8} sag={0.25} />
    </group>
  );
};

export const Strasbourg: React.FC<{ frame: number; estrade?: boolean }> = ({ frame, estrade = false }) => (
  <group>
    <Rue frame={frame} paris />
    <Cathedrale />
    {estrade && <Estrade />}
    {/* fanions en travers de la rue */}
    <Fanions a={[-3.3, 4.2, 2.5]} b={[3.3, 4.2, 2.5]} n={16} sag={0.6} />
    <Fanions a={[-3.3, 4.4, -12]} b={[3.3, 4.4, -12]} n={16} sag={0.6} />
  </group>
);

// ===== Salle de corporation
export const SALLE_W = 10;
export const TABLE_Z = -2.6;
export const TABLE_Y = 0.82;

const colombage = (key: string, enduit: string) => canvasTex(key, 512, 512, (g) => {
  g.fillStyle = enduit; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#4a2e1a';
  g.fillRect(0, 0, 512, 26); g.fillRect(0, 486, 512, 26); g.fillRect(0, 250, 512, 20);
  [0, 250, 492].forEach((x) => g.fillRect(x, 0, 20, 512));
  g.save(); g.lineWidth = 18; g.strokeStyle = '#4a2e1a';
  g.beginPath(); g.moveTo(20, 250); g.lineTo(250, 26); g.moveTo(270, 26); g.lineTo(492, 250); g.moveTo(20, 270); g.lineTo(250, 486); g.moveTo(270, 486); g.lineTo(492, 270); g.stroke();
  g.restore();
}, [1, 1]);

// Bannière de corporation : fond de couleur, emblème dessiné, nom
const banniereTex = (key: string, fond: string, nom: string, embleme: (g: CanvasRenderingContext2D) => void) => canvasTex(key, 256, 512, (g) => {
  g.fillStyle = fond; g.fillRect(0, 0, 256, 512);
  g.strokeStyle = '#E8B830'; g.lineWidth = 12; g.strokeRect(10, 10, 236, 492);
  g.save(); g.translate(128, 210); embleme(g); g.restore();
  g.fillStyle = '#F4EEDC'; g.font = '900 40px sans-serif'; g.textAlign = 'center'; g.fillText(nom, 128, 430);
});

export const Salle: React.FC<{ frame: number; nuit?: boolean; table?: boolean }> = ({ frame, nuit = false, table = false }) => {
  const m = useMemo(() => ({
    mur: new THREE.MeshStandardMaterial({ map: rep(colombage('danse-mur', '#E2D2B2'), 4, 2), roughness: 0.9, side: THREE.DoubleSide }),
    sol: new THREE.MeshStandardMaterial({ map: canvasTex('danse-parquet', 256, 256, (g) => {
      g.fillStyle = '#7a5230'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#6e4a2a' : '#845a34'; g.fillRect(i * 32, 0, 30, 256); g.fillStyle = '#3a2416'; g.fillRect(i * 32 + 30, 0, 2, 256); }
    }, [6, 6]), roughness: 0.75 }),
    plafond: WOOD_D,
    win: new THREE.MeshBasicMaterial({ color: nuit ? '#1a2440' : '#dfefff', toneMapped: false }),
    tanneurs: new THREE.MeshStandardMaterial({ map: banniereTex('danse-ban-tan', '#2E4E9A', 'TANNEURS', (g) => {
      g.fillStyle = '#E8B830'; g.beginPath(); g.moveTo(-60, -80); g.lineTo(60, -80); g.lineTo(80, 40); g.lineTo(30, 90); g.lineTo(-30, 90); g.lineTo(-80, 40); g.closePath(); g.fill();
      g.strokeStyle = '#1a1a1a'; g.lineWidth = 8; g.stroke();
    }), roughness: 0.9 }),
    charp: new THREE.MeshStandardMaterial({ map: banniereTex('danse-ban-cha', '#9A1E22', 'CHARPENTIERS', (g) => {
      g.fillStyle = '#E8B830'; g.save(); g.rotate(0.6); g.fillRect(-12, -100, 24, 200); g.fillRect(-50, -100, 100, 36); g.restore();
      g.save(); g.rotate(-0.6); g.fillRect(-12, -100, 24, 200); g.fillRect(-50, -100, 100, 36); g.restore();
    }), roughness: 0.9 }),
  }), [nuit]);
  const W = SALLE_W, H = 5;
  return (
    <group>
      <color attach="background" args={['#1a140e']} />
      <hemisphereLight args={nuit ? ['#ffcf98', '#2a1a10', 0.35] : ['#ffe8c8', '#3a2a1a', 0.7]} />
      <directionalLight position={[-6, 7, 3]} intensity={nuit ? 0.25 : 1.7} color={nuit ? '#8aa0ff' : '#fff0d0'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-0.0005} />
      <pointLight position={[0, 3.4, 0.5]} intensity={nuit ? 9 : 4} distance={12} decay={2} color="#ffc888" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={m.sol} receiveShadow><planeGeometry args={[W, 12]} /></mesh>
      <mesh position={[0, H / 2, -6]} material={m.mur} receiveShadow><planeGeometry args={[W, H]} /></mesh>
      <mesh position={[0, H / 2, 6]} rotation={[0, Math.PI, 0]} material={m.mur}><planeGeometry args={[W, H]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * W / 2, H / 2, 0]} rotation={[0, -s * Math.PI / 2, 0]} material={m.mur} receiveShadow><planeGeometry args={[12, H]} /></mesh>)}
      <mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.plafond}><planeGeometry args={[W, 12]} /></mesh>
      {[-4, -1.5, 1, 3.5].map((z) => <mesh key={z} position={[0, H - 0.2, z]} material={WOOD} castShadow><boxGeometry args={[W, 0.3, 0.3]} /></mesh>)}
      {/* fenêtres hautes (mur de gauche) */}
      {[-3.5, -0.5, 2.5].map((z) => (
        <group key={z}>
          <mesh position={[-W / 2 + 0.02, 3.2, z]} rotation={[0, Math.PI / 2, 0]} material={m.win}><planeGeometry args={[0.9, 1.4]} /></mesh>
          <mesh position={[-W / 2 + 0.03, 3.2, z]} rotation={[0, Math.PI / 2, 0]} material={WOOD_D}><boxGeometry args={[0.06, 1.4, 0.04]} /></mesh>
        </group>
      ))}
      {/* bannières au mur du fond */}
      <mesh position={[-1.6, 3.0, -5.96]} material={m.tanneurs}><planeGeometry args={[1.2, 2.4]} /></mesh>
      <mesh position={[1.6, 3.0, -5.96]} material={m.charp}><planeGeometry args={[1.2, 2.4]} /></mesh>
      {/* bancs le long des murs */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * (W / 2 - 0.35), 0.24, 0]} material={WOOD} castShadow receiveShadow><boxGeometry args={[0.4, 0.48, 9]} /></mesh>)}
      {/* torches murales */}
      {[[-W / 2 + 0.12, -2], [W / 2 - 0.12, -2], [-W / 2 + 0.12, 2], [W / 2 - 0.12, 2]].map(([x, z], i) => (
        <group key={i} position={[x, 2.3, z]}>
          <mesh material={WOOD_D}><cylinderGeometry args={[0.04, 0.03, 0.5, 8]} /></mesh>
          {nuit && <mesh position={[0, 0.32, 0]}><sphereGeometry args={[0.09 + Math.sin(frame / 3 + i) * 0.01, 10, 8]} /><meshBasicMaterial color="#ffb040" toneMapped={false} /></mesh>}
          {nuit && <pointLight position={[x > 0 ? -0.4 : 0.4, 0.4, 0]} intensity={2.4} distance={6} decay={2} color="#ffa040" />}
        </group>
      ))}
      {table && (
        <group>
          <mesh position={[0, TABLE_Y - 0.03, TABLE_Z]} material={WOOD} castShadow receiveShadow><boxGeometry args={[3.2, 0.06, 1.0]} /></mesh>
          {[[-1.5, -0.4], [1.5, -0.4], [-1.5, 0.4], [1.5, 0.4]].map(([x, z], i) => <mesh key={i} position={[x, (TABLE_Y - 0.06) / 2, TABLE_Z + z]} material={WOOD_D}><boxGeometry args={[0.08, TABLE_Y - 0.06, 0.08]} /></mesh>)}
          <mesh position={[0, TABLE_Y - 0.3, TABLE_Z + 0.5]} material={mat('#C0242A', 0.85)}><boxGeometry args={[3.24, 0.5, 0.02]} /></mesh>
          <mesh position={[-0.7, TABLE_Y + 0.025, TABLE_Z]} rotation={[0, 0.2, 0]}><boxGeometry args={[0.5, 0.04, 0.36]} /><meshStandardMaterial color="#efe4c4" roughness={0.9} /></mesh>
          <mesh position={[0.8, TABLE_Y + 0.04, TABLE_Z - 0.1]} material={mat('#2a2a2e', 0.5, { metalness: 0.6 })}><cylinderGeometry args={[0.04, 0.05, 0.08, 10]} /></mesh>
        </group>
      )}
    </group>
  );
};

// ===== Foule instanciée qui sautille
const PEAU = ['#F2C8A0', '#E8B890', '#D8A47C', '#F6D2B0'];
const HABITS = ['#B0482E', '#2E5A8A', '#6A7A3A', '#8A4A6A', '#A87A3A', '#4A4E6A', '#C07A2A', '#7A5A3A', '#3A6A5A', '#9A2A3A'];
export const FouleDanse: React.FC<{ frame: number; n: number; x: [number, number]; z: [number, number]; seed?: number; s?: number; exclude?: (x: number, z: number) => boolean }> = ({ frame, n, x, z, seed = 7, s = 1, exclude }) => {
  const gens = useMemo(() => {
    const r = rand(seed);
    const out: { x: number; z: number; ph: number; sp: number; c: number; p: number; h: number }[] = [];
    let guard = 0;
    while (out.length < n && guard++ < n * 20) {
      const px = x[0] + r() * (x[1] - x[0]);
      const pz = z[0] + r() * (z[1] - z[0]);
      if (exclude && exclude(px, pz)) continue;
      out.push({ x: px, z: pz, ph: r() * 6.28, sp: 0.8 + r() * 0.5, c: Math.floor(r() * HABITS.length), p: Math.floor(r() * PEAU.length), h: 0.9 + r() * 0.2 });
    }
    return out;
  }, [n, x, z, seed, exclude]);
  const geo = useMemo(() => ({
    corps: new THREE.CapsuleGeometry(0.2, 0.55, 4, 10),
    tete: new THREE.SphereGeometry(0.19, 14, 10),
    bras: new THREE.CapsuleGeometry(0.05, 0.42, 3, 6),
  }), []);
  const mats = useMemo(() => ({
    corps: new THREE.MeshStandardMaterial({ roughness: 0.85 }),
    tete: new THREE.MeshStandardMaterial({ roughness: 0.7 }),
    bras: new THREE.MeshStandardMaterial({ roughness: 0.85 }),
  }), []);
  const meshes = useMemo(() => {
    const mk = (g: THREE.BufferGeometry, m: THREE.Material, k: number) => { const im = new THREE.InstancedMesh(g, m, gens.length * k); im.frustumCulled = false; im.castShadow = true; return im; };
    const c = mk(geo.corps, mats.corps, 1), t = mk(geo.tete, mats.tete, 1), b = mk(geo.bras, mats.bras, 2);
    const col = new THREE.Color();
    gens.forEach((g, i) => {
      c.setColorAt(i, col.set(HABITS[g.c]));
      t.setColorAt(i, col.set(PEAU[g.p]));
      b.setColorAt(2 * i, col.set(HABITS[g.c])); b.setColorAt(2 * i + 1, col.set(HABITS[g.c]));
    });
    [c, t, b].forEach((im) => { if (im.instanceColor) im.instanceColor.needsUpdate = true; });
    return { c, t, b };
  }, [gens, geo, mats]);
  const M = useMemo(() => new THREE.Matrix4(), []);
  const Q = useMemo(() => new THREE.Quaternion(), []);
  const E = useMemo(() => new THREE.Euler(), []);
  const V = useMemo(() => new THREE.Vector3(), []);
  const S = useMemo(() => new THREE.Vector3(), []);
  gens.forEach((g, i) => {
    const t = frame / 4.5 * g.sp + g.ph;
    const hop = Math.abs(Math.sin(t)) * 0.16 * s;
    const sway = Math.sin(t * 0.5) * 0.18;
    const hh = g.h * s;
    E.set(0, 0, sway); Q.setFromEuler(E);
    M.compose(V.set(g.x, (0.48 + hop) * hh, g.z), Q, S.set(hh, hh, hh)); meshes.c.setMatrixAt(i, M);
    M.compose(V.set(g.x - Math.sin(sway) * 0.55 * hh, (1.05 + hop) * hh, g.z), Q, S.set(hh, hh, hh)); meshes.t.setMatrixAt(i, M);
    for (const k of [-1, 1]) {
      const up = 0.5 + 0.5 * Math.sin(t + (k > 0 ? 0 : 1.6));
      E.set(0, 0, sway + k * (0.5 + up * 0.9)); Q.setFromEuler(E);
      M.compose(V.set(g.x + k * 0.2 * hh, (0.88 + hop + up * 0.06) * hh, g.z), Q, S.set(hh, hh, hh));
      // décale le bras pour qu'il parte de l'épaule
      const dx = -Math.sin(sway + k * (0.5 + up * 0.9)) * 0.24 * hh, dy = Math.cos(sway + k * (0.5 + up * 0.9)) * 0.24 * hh;
      M.setPosition(g.x + k * 0.2 * hh + dx, (0.88 + hop) * hh + dy, g.z);
      meshes.b.setMatrixAt(2 * i + (k > 0 ? 1 : 0), M);
    }
  });
  meshes.c.instanceMatrix.needsUpdate = true; meshes.t.instanceMatrix.needsUpdate = true; meshes.b.instanceMatrix.needsUpdate = true;
  return (
    <group>
      <primitive object={meshes.c} />
      <primitive object={meshes.t} />
      <primitive object={meshes.b} />
    </group>
  );
};

// Panneau de texte posé dans la scène (affiche du conseil, plaque)
export const Affiche: React.FC<{ at: V3; ry?: number; lines: string[]; w?: number; h?: number; id: string }> = ({ at, ry = 0, lines, w = 0.9, h = 1.2, id }) => {
  const tex = useMemo(() => {
    const W = 512, Hh = Math.round(512 * h / w);
    const size = Math.min(84, Math.floor(W / Math.max(...lines.map((l) => l.length)) * 1.25));
    return textTex(`danse-affiche-${id}`, W, Hh, '#EFE4C4', lines.map((t, i) => ({ text: t, size, y: Hh / 2 + (i - (lines.length - 1) / 2) * size * 1.3, color: i === 0 ? '#9A1E22' : '#241726', weight: 900 })), '#4a2e1a');
  }, [lines, w, h, id]);
  return (
    <mesh position={at} rotation={[0, ry, 0]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
  );
};
