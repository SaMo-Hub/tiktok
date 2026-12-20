import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';

// Objets de l'épisode 37 (Violet Jessop). Unités : mètres, y en haut.
// - `Paquebot` : paquebot à quatre cheminées de la classe Olympic, à l'ÉCHELLE RÉELLE (269 m), avant vers +x, origine à la
//   ligne de flottaison au milieu du navire. `livree` : 'olympic' (coque noire, haut blanc, cheminées chamois à manchon
//   noir), 'hopital' (Britannic : coque blanche, bande verte, croix rouges), 'carpathia' (une seule cheminée rouge).
//   `nuit` : hublots et fenêtres allumés ; `trou` : brèche à tribord arrière (côté +z) ; `pitch` (rad, < 0 : l'avant
//   plonge) et `enfonce` (m) pour le naufrage ; `helices` : les hélices de l'arrière (tournent avec `frame`).
// - `Croiseur` (HMS Hawke, gris, éperon), `Iceberg`, `Mine` à antennes, `Helice`, `Bebe` (couverture), `Brosse` à dents.

const std = (color: string, roughness = 0.6, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });

export const L_NAV = 269;
export const B_NAV = 14; // demi-largeur
const halfW = (x: number, L = L_NAV, B = B_NAV) => {
  const xb = L / 2 - 60;
  if (x > xb) { const t = (x - xb) / 60; return B * (1 - t * t); }
  if (x < -L / 2 + 8) { const t = (-L / 2 + 8 - x) / 12; return B * Math.sqrt(Math.max(0, 1 - t * t)); }
  return B;
};
const coqueShape = (L: number, B: number, ram = false) => {
  const s = new THREE.Shape();
  s.moveTo(-L / 2 + 8, -B);
  s.lineTo(L / 2 - 60 * (L / L_NAV), -B);
  if (ram) s.lineTo(L / 2, -B * 0.25); else s.quadraticCurveTo(L / 2 - 10 * (L / L_NAV), -B, L / 2, 0);
  if (ram) s.lineTo(L / 2, B * 0.25); else s.quadraticCurveTo(L / 2 - 10 * (L / L_NAV), B, L / 2 - 60 * (L / L_NAV), B);
  s.lineTo(L / 2 - 60 * (L / L_NAV), B);
  s.lineTo(-L / 2 + 8, B);
  s.quadraticCurveTo(-L / 2 - 4, B, -L / 2 - 4, 0);
  s.quadraticCurveTo(-L / 2 - 4, -B, -L / 2 + 8, -B);
  return s;
};
const GEO = new Map<string, THREE.BufferGeometry>();
const extr = (key: string, L: number, B: number, h: number, ram = false) => {
  const k = `${key}-${L}-${B}-${h}-${ram}`;
  let g = GEO.get(k);
  if (!g) { g = new THREE.ExtrudeGeometry(coqueShape(L, B, ram), { depth: h, bevelEnabled: false, curveSegments: 10 }); GEO.set(k, g); }
  return g;
};
// Bloc extrudé posé de y0 à y0 + h (forme de coque, vue de dessus)
const Bloc: React.FC<{ L: number; B: number; y0: number; h: number; mat: THREE.Material; ram?: boolean; x?: number }> = ({ L, B, y0, h, mat, ram, x = 0 }) => (
  <mesh geometry={extr('c', L, B, h, ram)} material={mat} rotation={[-Math.PI / 2, 0, 0]} position={[x, y0, 0]} castShadow receiveShadow />
);

// Petites fenêtres instanciées sur un flanc : liste de points + normale (±z)
const Fenetres: React.FC<{ pts: V3[]; side: 1 | -1; w: number; h: number; mat: THREE.Material }> = ({ pts, side, w, h, mat }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(w, h), mat, pts.length);
    const o = new THREE.Object3D();
    pts.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(0, side > 0 ? 0 : Math.PI, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true;
    return m;
  }, [pts, side, w, h, mat]);
  return <primitive object={mesh} />;
};

export type Livree = 'olympic' | 'hopital' | 'carpathia';
export const Paquebot: React.FC<{ at?: V3; ry?: number; livree?: Livree; nuit?: boolean; trou?: boolean; pitch?: number; enfonce?: number; frame?: number; helices?: boolean; s?: number; eteint?: boolean }> = ({ at = [0, 0, 0], ry = 0, livree = 'olympic', nuit = false, trou = false, pitch = 0, enfonce = 0, frame = 0, helices = false, s = 1, eteint = false }) => {
  const L = L_NAV, B = B_NAV;
  const hop = livree === 'hopital', carp = livree === 'carpathia';
  const mats = useMemo(() => ({
    coque: std(hop ? '#F2F0EA' : '#17171C', 0.55),
    haut: std('#F4F2EC', 0.5),
    pont: std('#C8B08A', 0.8),
    vert: std('#2E8A4A', 0.5),
    rouge: std('#D02A24', 0.5),
    antifouling: std('#8A2A20', 0.7),
    chem: std(carp ? '#C8401E' : '#D8A04A', 0.5),
    noir: std('#141414', 0.6),
    mat: std('#A88A60', 0.6),
    canot: std('#F4F2EC', 0.5),
    hublot: nuit && !eteint ? new THREE.MeshBasicMaterial({ color: '#FFD890', toneMapped: false, side: THREE.DoubleSide }) : std(hop ? '#4A5A6A' : '#B8BCC4', 0.3, { side: THREE.DoubleSide }),
    vitre: nuit && !eteint ? new THREE.MeshBasicMaterial({ color: '#FFE0A0', toneMapped: false, side: THREE.DoubleSide }) : std('#2A3A4A', 0.2, { side: THREE.DoubleSide }),
    trou: new THREE.MeshBasicMaterial({ color: '#050505', side: THREE.DoubleSide }),
  }), [hop, carp, nuit, eteint]);
  // hublots : 3 rangées sur la coque, 2 rangées de fenêtres sur les roufs
  const ports = useMemo(() => {
    const out: { side: 1 | -1; pts: V3[] }[] = [];
    for (const side of [1, -1] as const) {
      const pts: V3[] = [];
      const r = rand(side > 0 ? 3 : 4);
      for (const y of [3.2, 6.6, 10.0]) for (let x = -L / 2 + 12; x < L / 2 - 14; x += 2.6) if (r() > 0.12) pts.push([x, y, side * (halfW(x) + 0.06)]);
      out.push({ side, pts });
    }
    return out;
  }, [L]);
  const wins = useMemo(() => {
    const out: { side: 1 | -1; pts: V3[] }[] = [];
    for (const side of [1, -1] as const) {
      const pts: V3[] = [];
      for (let x = -92; x < 62; x += 3.2) pts.push([x, 15.0, side * (B - 1.94)]);
      for (let x = -78; x < 52; x += 3.6) pts.push([x, 18.6, side * (B - 4.94)]);
      out.push({ side, pts });
    }
    return out;
  }, [B]);
  const funnels = carp ? [6] : [52, 24, -4, -32];
  const boats = useMemo(() => { const xs: number[] = []; for (let x = -70; x <= 48; x += hop ? 7 : 11) if (Math.abs(x - 6) > 6 || hop) xs.push(x); return xs; }, [hop]);
  return (
    <group position={[at[0], at[1] - enfonce, at[2]]} rotation={[0, ry, 0]} scale={s}>
      <group rotation={[0, 0, pitch]}>
        {/* coque (le bas, sous l'eau, est caché par la mer) */}
        <Bloc L={L} B={B} y0={-12} h={10} mat={mats.antifouling} />
        <Bloc L={L} B={B} y0={-2} h={hop ? 13 : 11.5} mat={mats.coque} />
        {!hop && <Bloc L={L - 0.2} B={B + 0.02} y0={9.5} h={2} mat={mats.coque} />}
        <Bloc L={L - 2} B={B} y0={hop ? 11 : 9.5} h={hop ? 2 : 3.5} mat={hop ? mats.coque : mats.haut} />
        {hop && <Bloc L={L - 1} B={B + 0.08} y0={5.2} h={1.3} mat={mats.vert} />}
        {/* pont principal et roufs */}
        <mesh position={[-15, 13.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.pont}><planeGeometry args={[L - 40, 2 * B - 2]} /></mesh>
        <mesh position={[-15, 15, 0]} material={mats.haut} castShadow receiveShadow><boxGeometry args={[160, 4, 2 * B - 4]} /></mesh>
        <mesh position={[-13, 18.5, 0]} material={mats.haut} castShadow receiveShadow><boxGeometry args={[134, 3, 2 * B - 10]} /></mesh>
        {/* passerelle */}
        <mesh position={[60, 20.5, 0]} material={mats.haut} castShadow><boxGeometry args={[5, 3.2, 2 * B - 6]} /></mesh>
        <mesh position={[62.6, 20.8, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.vitre}><planeGeometry args={[2 * B - 9, 1.0]} /></mesh>
        {/* hublots et fenêtres */}
        {ports.map((p) => <Fenetres key={'p' + p.side} pts={p.pts} side={p.side} w={0.62} h={0.62} mat={mats.hublot} />)}
        {wins.map((p) => <Fenetres key={'w' + p.side} pts={p.pts} side={p.side} w={1.6} h={1.1} mat={mats.vitre} />)}
        {/* cheminées inclinées vers l'arrière, manchon noir */}
        {funnels.map((x) => (
          <group key={x} position={[x, 20, 0]} rotation={[0, 0, 0.09]}>
            <mesh position={[0, carp ? 13 : 11, 0]} scale={[1.18, 1, 0.82]} material={mats.chem} castShadow><cylinderGeometry args={[3.5, 3.6, carp ? 26 : 22, 20]} /></mesh>
            <mesh position={[0, carp ? 24 : 20, 0]} scale={[1.19, 1, 0.83]} material={mats.noir}><cylinderGeometry args={[3.52, 3.52, 4.2, 20]} /></mesh>
          </group>
        ))}
        {/* mâts */}
        {(carp ? [70, -60] : [92, -102]).map((x) => <mesh key={x} position={[x, 40, 0]} rotation={[0, 0, 0.06]} material={mats.mat}><cylinderGeometry args={[0.35, 0.6, 56, 6]} /></mesh>)}
        {/* canots de sauvetage le long du pont des embarcations */}
        {boats.map((x) => [1, -1].map((sd) => <mesh key={`${x}${sd}`} position={[x, 21.2, sd * (B - 3.6)]} material={mats.canot} castShadow><boxGeometry args={[8, 1.3, 2.2]} /></mesh>))}
        {/* Britannic : croix rouges sur les flancs */}
        {hop && [-62, 2, 70].map((x) => [1, -1].map((sd) => (
          <group key={`${x}${sd}`} position={[x, 7.8, sd * (B + 0.1)]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]}>
            <mesh material={mats.rouge}><planeGeometry args={[2.2, 7]} /></mesh>
            <mesh material={mats.rouge}><planeGeometry args={[7, 2.2]} /></mesh>
          </group>
        )))}
        {/* brèche à tribord arrière (collision du Hawke) */}
        {trou && (
          <group position={[-88, 3.5, B + 0.12]}>
            <mesh material={mats.trou}><shapeGeometry args={[(() => { const s = new THREE.Shape(); const r = rand(9); const n = 14; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; const rr = 1 + r() * 0.6; const p = [Math.cos(a) * 3.2 * rr, Math.sin(a) * 4.4 * rr]; if (i === 0) s.moveTo(p[0], p[1]); else s.lineTo(p[0], p[1]); } return s; })()]} /></mesh>
          </group>
        )}
        {/* hélices à l'arrière */}
        {helices && [-5.5, 0, 5.5].map((z, i) => <Helice key={z} at={[-L / 2 - (i === 1 ? 9 : 6), -6.5, z]} r={i === 1 ? 2.6 : 3.4} a={frame * (i === 1 ? 0.25 : 0.2) * (z < 0 ? -1 : 1)} />)}
      </group>
    </group>
  );
};

// Hélice à trois pales, axe le long de x
export const Helice: React.FC<{ at: V3; r?: number; a?: number; ry?: number }> = ({ at, r = 3, a = 0, ry = 0 }) => {
  const m = useMemo(() => std('#B88A3A', 0.35, { metalness: 0.7 }), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <group rotation={[a, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={m}><cylinderGeometry args={[r * 0.18, r * 0.22, r * 0.5, 12]} /></mesh>
        {[0, 1, 2].map((k) => (
          <group key={k} rotation={[(k * Math.PI * 2) / 3, 0, 0]}>
            <mesh position={[0, r * 0.55, 0]} rotation={[0, 0.5, 0]} scale={[1, 1, 0.12]} material={m} castShadow><sphereGeometry args={[r * 0.5, 12, 8]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

// HMS Hawke : croiseur gris de 1891 (~110 m), éperon à l'avant (+x)
export const Croiseur: React.FC<{ at: V3; ry?: number; fumee?: boolean }> = ({ at, ry = 0 }) => {
  const L = 110, B = 5.2;
  const mats = useMemo(() => ({ gris: std('#6E747C', 0.6), clair: std('#9AA0A6', 0.6), noir: std('#1A1A1E', 0.6), bois: std('#B89A70', 0.8), canon: std('#3A3E44', 0.4, { metalness: 0.5 }) }), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <Bloc L={L} B={B} y0={-6} h={13} mat={mats.gris} ram />
      <mesh position={[0, 7.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.bois}><planeGeometry args={[L - 12, 2 * B - 1]} /></mesh>
      <mesh position={[8, 9, 0]} material={mats.clair} castShadow><boxGeometry args={[40, 4, 6]} /></mesh>
      <mesh position={[26, 12, 0]} material={mats.clair} castShadow><boxGeometry args={[6, 4, 7]} /></mesh>
      {[14, 0].map((x) => (
        <group key={x} position={[x, 11, 0]} rotation={[0, 0, 0.06]}>
          <mesh position={[0, 6, 0]} material={mats.gris} castShadow><cylinderGeometry args={[1.8, 1.8, 12, 14]} /></mesh>
          <mesh position={[0, 12, 0]} material={mats.noir}><cylinderGeometry args={[1.82, 1.82, 1.6, 14]} /></mesh>
        </group>
      ))}
      {[34, -30].map((x) => <mesh key={x} position={[x, 22, 0]} material={mats.noir}><cylinderGeometry args={[0.25, 0.4, 30, 6]} /></mesh>)}
      {/* tourelles */}
      {[40, -40].map((x) => (
        <group key={x} position={[x, 8.4, 0]} rotation={[0, x > 0 ? 0 : Math.PI, 0]}>
          <mesh material={mats.clair} castShadow><cylinderGeometry args={[2.2, 2.6, 2.6, 14]} /></mesh>
          <mesh position={[4, 0.3, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.canon}><cylinderGeometry args={[0.3, 0.35, 7, 8]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// Iceberg : rochers de glace à facettes (hauteur ≈ 14 m × s)
export const Iceberg: React.FC<{ at: V3; s?: number; nuit?: boolean }> = ({ at, s = 1, nuit = false }) => {
  const mats = useMemo(() => [std('#EEF6FF', 0.4, { flatShading: true, emissive: nuit ? '#3A5A7A' : '#000000', emissiveIntensity: 0.6 }), std('#BCD8EE', 0.4, { flatShading: true, emissive: nuit ? '#2A4A6A' : '#000000', emissiveIntensity: 0.6 })], [nuit]);
  const blocs = useMemo(() => { const r = rand(31); return Array.from({ length: 9 }, (_, i) => ({ p: [(r() - 0.5) * 22, -2 + r() * 6 + (i < 3 ? 6 : 0), (r() - 0.5) * 14] as V3, sc: [6 + r() * 7, 6 + r() * 8 + (i < 3 ? 5 : 0), 5 + r() * 6] as V3, rot: [r() * 3, r() * 3, r() * 3] as V3, m: i % 2 })); }, []);
  return (
    <group position={at} scale={s}>
      {blocs.map((b, i) => <mesh key={i} position={b.p} scale={b.sc} rotation={b.rot} material={mats[b.m]} castShadow><icosahedronGeometry args={[1, 0]} /></mesh>)}
    </group>
  );
};

// Mine marine à antennes, retenue par une chaîne
export const Mine: React.FC<{ at: V3; s?: number; chaine?: number }> = ({ at, s = 1, chaine = 6 }) => {
  const mats = useMemo(() => ({ corps: std('#2A2E30', 0.5, { metalness: 0.4 }), cuivre: std('#B8863A', 0.4, { metalness: 0.6 }), rouille: std('#5A3A2A', 0.9) }), []);
  const dirs: V3[] = [[0, 1, 0], [1, 0.2, 0], [-1, 0.2, 0], [0, 0.2, 1], [0, 0.2, -1], [0.6, 0.7, 0.6], [-0.6, 0.7, -0.6], [0.6, 0.7, -0.6], [-0.6, 0.7, 0.6]];
  return (
    <group position={at} scale={s}>
      <mesh material={mats.corps} castShadow><sphereGeometry args={[0.55, 20, 14]} /></mesh>
      {dirs.map((d, i) => {
        const v = new THREE.Vector3(...d).normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
        return (
          <group key={i} quaternion={q}>
            <mesh position={[0, 0.62, 0]} material={mats.cuivre}><cylinderGeometry args={[0.04, 0.07, 0.22, 8]} /></mesh>
          </group>
        );
      })}
      {Array.from({ length: Math.round(chaine / 0.25) }, (_, i) => <mesh key={i} position={[Math.sin(i * 0.4) * 0.03, -0.6 - i * 0.25, 0]} rotation={[0, i % 2 ? Math.PI / 2 : 0, 0]} material={mats.rouille}><torusGeometry args={[0.07, 0.02, 4, 8]} /></mesh>)}
    </group>
  );
};

// Bébé emmailloté (longueur ≈ 0,5 m × s), couché le long de x
export const Bebe: React.FC<{ at: V3; s?: number; rot?: [number, number, number] }> = ({ at, s = 1, rot = [0, 0, 0] }) => {
  const mats = useMemo(() => ({ lange: std('#F2EEE2', 0.9), bord: std('#F8E8EC', 0.9), peau: std('#F0C0A0', 0.7), noir: std('#2A1A12', 0.7) }), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={mats.lange} castShadow><capsuleGeometry args={[0.12, 0.3, 6, 12]} /></mesh>
      <mesh position={[0.22, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.bord}><torusGeometry args={[0.1, 0.035, 8, 16]} /></mesh>
      <mesh position={[0.24, 0.02, 0]} material={mats.peau}><sphereGeometry args={[0.085, 14, 10]} /></mesh>
      <mesh position={[0.3, 0.05, 0.035]} material={mats.noir}><sphereGeometry args={[0.012, 6, 6]} /></mesh>
      <mesh position={[0.3, 0.05, -0.035]} material={mats.noir}><sphereGeometry args={[0.012, 6, 6]} /></mesh>
    </group>
  );
};

// Brosse à dents (longueur ≈ 0,19 m × s), manche le long de x, poils vers +y
export const Brosse: React.FC<{ at: V3; s?: number; rot?: [number, number, number]; c?: string }> = ({ at, s = 1, rot = [0, 0, 0], c = '#E8E0C8' }) => {
  const mats = useMemo(() => ({ manche: std(c, 0.35), poils: std('#F8F8F8', 0.8), bleu: std('#4A8AD8', 0.8) }), [c]);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh material={mats.manche} castShadow><boxGeometry args={[0.19, 0.012, 0.016]} /></mesh>
      {Array.from({ length: 10 }, (_, i) => [-1, 1].map((sz) => <mesh key={`${i}${sz}`} position={[0.06 + i * 0.0035, 0.016, sz * 0.004]} material={i % 3 === 0 ? mats.bleu : mats.poils}><boxGeometry args={[0.003, 0.02, 0.006]} /></mesh>))}
    </group>
  );
};
