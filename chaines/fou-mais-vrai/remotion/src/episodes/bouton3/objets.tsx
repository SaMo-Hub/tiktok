import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { NOINK } from '../../lib/ink';
import { canvasTex } from '../boulets3/objets';

// Objets de l'épisode 24 (Muscatine, la ville du bouton de nacre). Unités : mètres, y en haut.
// - `Valve` : demi-coquille de moule de rivière, creux vers le haut (+y), longueur 1 (x) × largeur 0,56 (z) à l'échelle
//   `s` ; dedans en nacre irisée, dehors brun-olive à stries de croissance ; `trous` = ronds découpés (la coquille
//   « percée » des usines de boutons, vraies ouvertures) ; `cut` = un rond en train d'être découpé (anneau sombre).
// - `Moule` : moule vivante fermée, plantée debout dans la vase ; `Lit` : banc de moules instancié (densité 0 → 1).
// - `Bouton` : bouton à quatre trous, en nacre ou en plastique (`couleur`) ; `Rond` : rond de nacre brut, sans trou.
// - `Scie` : perceuse à scie-cloche (bâti, poulie, tube denté qui descend `t` 0 → 1).
// - `Barre` : barre à crochets des pêcheurs (« crowfoot bar ») : perche, lignes et grappes de crochets, moules accrochées.
// - `Barque` : barque à fond plat des pêcheurs de moules, avec ses deux barres sur chevalets.
// - `Tirelire` : cochon rose qui se vide (`vide` 0 → 1) ; `Tas` : tas de coquilles percées (instancié).

const noink = (o: THREE.Object3D) => o.layers.set(NOINK);

// ---------------------------------------------------------------- textures
const drawNacre = (g: CanvasRenderingContext2D, W: number, H: number, seed = 3) => {
  const r = rand(seed);
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, '#f6eef2'); gr.addColorStop(0.3, '#e4ecf6'); gr.addColorStop(0.55, '#f4e2ea'); gr.addColorStop(0.8, '#e2f2ec'); gr.addColorStop(1, '#f2ecdc');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) {
    const c = ['rgba(190,170,240,0.22)', 'rgba(160,230,220,0.2)', 'rgba(250,190,210,0.22)', 'rgba(255,255,255,0.35)'][i % 4];
    g.strokeStyle = c; g.lineWidth = 6 + r() * 16;
    g.beginPath();
    const y0 = r() * H;
    g.moveTo(0, y0);
    g.bezierCurveTo(W * 0.3, y0 + (r() - 0.5) * H * 0.5, W * 0.6, y0 + (r() - 0.5) * H * 0.5, W, y0 + (r() - 0.5) * H * 0.3);
    g.stroke();
  }
};
// Position des trous d'une valve (repère du disque [-1, 1]², x le long de la coquille)
const HOLES: [number, number][] = [];
for (const y of [-0.3, 0.3]) for (const x of [-0.66, -0.33, 0, 0.33, 0.66]) HOLES.push([x + (y > 0 ? 0.08 : 0), y]);
export const N_HOLES = HOLES.length;
const HOLE_R = 0.065; // rayon d'un trou en mètres (s = 1)
const RX = (HOLE_R / 0.5) * 256, RY = (HOLE_R / 0.28) * 256; // le même trou en pixels de texture (disque étiré)
// u = (x + 1) / 2, v = (z + 1) / 2 (repère du disque)
const toPx = (x: number, z: number, S: number): [number, number] => [((x + 1) / 2) * S, (1 - (z + 1) / 2) * S];
const nacreTex = (trous: number, cut: boolean) => canvasTex(`bouton-nacre-${trous}-${cut ? 1 : 0}`, 512, 512, (g) => {
  drawNacre(g, 512, 512, 3);
  // liseré violacé au bord (la « bordure » des moules de rivière)
  const rg = g.createRadialGradient(256, 256, 170, 256, 256, 256);
  rg.addColorStop(0, 'rgba(120,90,140,0)'); rg.addColorStop(0.85, 'rgba(120,90,140,0.25)'); rg.addColorStop(1, 'rgba(90,70,110,0.75)');
  g.fillStyle = rg; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < trous; i++) {
    const [px, py] = toPx(HOLES[i][0], HOLES[i][1], 512);
    g.fillStyle = 'rgba(80,60,60,0.55)'; g.beginPath(); g.ellipse(px, py, RX + 7, RY + 9, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(px, py, RX, RY, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  if (cut) {
    const [px, py] = toPx(HOLES[trous]?.[0] ?? 0, HOLES[trous]?.[1] ?? 0, 512);
    g.strokeStyle = 'rgba(60,40,40,0.9)'; g.lineWidth = 8; g.beginPath(); g.ellipse(px, py, RX, RY, 0, 0, Math.PI * 2); g.stroke();
  }
});
const dehorsTex = (trous: number) => canvasTex(`bouton-dehors-${trous}`, 512, 512, (g) => {
  g.fillStyle = '#5a5634'; g.fillRect(0, 0, 512, 512);
  // stries de croissance concentriques autour du crochet (umbo), décalé vers -x
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = i % 3 === 0 ? 'rgba(30,26,14,0.55)' : i % 3 === 1 ? 'rgba(120,110,60,0.45)' : 'rgba(70,60,30,0.4)';
    g.lineWidth = 5 + (i % 4) * 2;
    g.beginPath(); g.ellipse(150, 256, 30 + i * 15, 18 + i * 10, 0, 0, Math.PI * 2); g.stroke();
  }
  for (let i = 0; i < trous; i++) {
    const [px, py] = toPx(HOLES[i][0], HOLES[i][1], 512);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(px, py, RX, RY, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
});

// Disque déformé en coupelle : grille carrée envoyée sur le disque, creux de profondeur `d`
let valveGeo: THREE.BufferGeometry | null = null;
const coupelle = () => {
  if (valveGeo) return valveGeo;
  const g = new THREE.PlaneGeometry(2, 2, 40, 40);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i);
    const x = a * Math.sqrt(1 - (b * b) / 2), z = b * Math.sqrt(1 - (a * a) / 2);
    uv.setXY(i, (x + 1) / 2, (z + 1) / 2);
    const r2 = x * x + z * z;
    // forme de moule : plus large côté +x, crochet (umbo) côté -x
    const X = x * 0.5, Z = z * 0.28 * (1 + 0.12 * x);
    p.setXYZ(i, X, -0.11 * (1 - r2), -Z);
  }
  g.computeVertexNormals();
  valveGeo = g;
  return g;
};
export const Valve: React.FC<{ at: V3; rot?: V3; s?: number; trous?: number; cut?: boolean }> = ({ at, rot = [0, 0, 0], s = 1, trous = 0, cut = false }) => {
  const geo = coupelle();
  const mats = useMemo(() => ({
    in: new THREE.MeshStandardMaterial({ map: nacreTex(trous, cut), roughness: 0.18, metalness: 0.15, side: THREE.FrontSide, alphaTest: 0.5, emissive: '#3a3440', emissiveIntensity: 0.25 }),
    out: new THREE.MeshStandardMaterial({ map: dehorsTex(trous), roughness: 0.7, side: THREE.BackSide, alphaTest: 0.5 }),
  }), [trous, cut]);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh geometry={geo} material={mats.in} castShadow receiveShadow />
      <mesh geometry={geo} position={[0, -0.012, 0]} material={mats.out} castShadow />
    </group>
  );
};
// Position (repère de la valve, avant `s`) du trou n° i, pour y poser la scie ou faire sortir un rond
export const holeAt = (i: number): V3 => {
  const [x, z] = HOLES[i];
  return [x * 0.5, -0.11 * (1 - x * x - z * z), -z * 0.28 * (1 + 0.12 * x)];
};
export const HOLE_RADIUS = HOLE_R;

// ---------------------------------------------------------------- moule vivante et banc de moules
const mouleTex = () => canvasTex('bouton-moule', 256, 256, (g) => {
  g.fillStyle = '#4a4a2a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 18; i++) {
    g.strokeStyle = i % 2 ? 'rgba(20,18,8,0.5)' : 'rgba(110,100,50,0.5)'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(0, i * 15); g.lineTo(256, i * 15); g.stroke();
  }
});
let mouleGeo: THREE.BufferGeometry | null = null;
const geoMoule = () => {
  if (mouleGeo) return mouleGeo;
  const g = new THREE.SphereGeometry(1, 14, 10);
  g.scale(0.16, 0.09, 0.055); // longueur 32 cm (moule de dessin, grossie), épaisseur 11 cm
  mouleGeo = g;
  return g;
};
export const Moule: React.FC<{ at: V3; rot?: V3; s?: number; ouverte?: number }> = ({ at, rot = [0, 0, 0], s = 1, ouverte = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: mouleTex(), roughness: 0.6, flatShading: true }), []);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh geometry={geoMoule()} material={mat} castShadow scale={[1, 1, 0.5 + ouverte * 0.4]} />
    </group>
  );
};
// Banc de moules : moules plantées debout dans la vase, plus ou moins nombreuses
export const Lit: React.FC<{ n?: number; densite?: number; w?: number; d?: number; at?: V3; seed?: number }> = ({ n = 900, densite = 1, w = 16, d = 16, at = [0, 0, 0], seed = 4 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: mouleTex(), roughness: 0.6, flatShading: true }), []);
  const mats = useMemo(() => {
    const r = rand(seed);
    const out: THREE.Matrix4[] = [];
    const total = Math.round(n * densite);
    for (let i = 0; i < n; i++) {
      const x = (r() - 0.5) * w, z = (r() - 0.5) * d;
      const keep = r() < densite;
      const sc = 0.75 + r() * 0.5, ry = r() * Math.PI, tilt = (r() - 0.5) * 0.6;
      if (!keep || out.length >= total + 40) continue;
      const m = new THREE.Matrix4().compose(new THREE.Vector3(at[0] + x, at[1] + 0.03, at[2] + z), new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, ry, 1.15 + tilt * 0.5)), new THREE.Vector3(sc, sc, sc));
      out.push(m);
    }
    return out;
  }, [n, densite, w, d, at[0], at[1], at[2], seed]);
  useLayoutEffect(() => {
    if (!ref.current) return;
    mats.forEach((m, i) => ref.current!.setMatrixAt(i, m));
    ref.current.instanceMatrix.needsUpdate = true;
  }, [mats]);
  if (!mats.length) return null;
  return <instancedMesh key={mats.length} ref={ref} args={[geoMoule(), mat, mats.length]} castShadow receiveShadow frustumCulled={false} />;
};

// ---------------------------------------------------------------- boutons
const boutonTex = (couleur: string | null) => canvasTex('bouton-face-' + (couleur ?? 'nacre'), 256, 256, (g) => {
  if (couleur) { g.fillStyle = couleur; g.fillRect(0, 0, 256, 256); } else drawNacre(g, 256, 256, 9);
  const dark = couleur ? 'rgba(0,0,0,0.3)' : 'rgba(110,90,120,0.45)';
  g.strokeStyle = dark; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(100, 90, 40, 22, -0.6, 0, Math.PI * 2); g.fill();
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.fillStyle = '#1e1a1e'; g.beginPath(); g.arc(128 + x * 26, 128 + y * 26, 13, 0, Math.PI * 2); g.fill();
  }
});
export const Bouton: React.FC<{ at: V3; rot?: V3; r?: number; couleur?: string | null; trous?: boolean }> = ({ at, rot = [0, 0, 0], r = 0.05, couleur = null, trous = true }) => {
  const mats = useMemo(() => ({
    face: new THREE.MeshStandardMaterial({ map: trous ? boutonTex(couleur) : null, color: trous ? '#ffffff' : couleur ?? '#efe8f0', roughness: couleur ? 0.35 : 0.15, metalness: couleur ? 0 : 0.1, emissive: couleur ? '#000000' : '#2a2630' }),
    side: new THREE.MeshStandardMaterial({ color: couleur ?? '#d8d0dc', roughness: 0.4 }),
  }), [couleur, trous]);
  const h = r * 0.22;
  return (
    <group position={at} rotation={rot}>
      <mesh material={mats.side} castShadow><cylinderGeometry args={[r, r, h, 28, 1, true]} /></mesh>
      <mesh material={mats.face} position={[0, h / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r, 28]} /></mesh>
      <mesh material={mats.side} position={[0, -h / 2, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[r, 28]} /></mesh>
    </group>
  );
};
export const PLASTIQUES = ['#E8402A', '#2A7AE0', '#F2C21A', '#2AAA5A', '#E05AA0', '#1E1E24'];

// ---------------------------------------------------------------- la perceuse à scie-cloche
export const SCIE_TABLE = 0.92; // hauteur du plateau (où l'on pose la valve)
export const Scie: React.FC<{ at: V3; ry?: number; t?: number; spin?: number }> = ({ at, ry = 0, t = 0, spin = 0 }) => {
  const mats = useMemo(() => ({
    fonte: new THREE.MeshStandardMaterial({ color: '#2e3a34', roughness: 0.55, metalness: 0.4 }),
    acier: new THREE.MeshStandardMaterial({ color: '#c8ccd2', roughness: 0.25, metalness: 0.85 }),
    bois: new THREE.MeshStandardMaterial({ color: '#8a6038', roughness: 0.8 }),
    cuir: new THREE.MeshStandardMaterial({ color: '#4a2a18', roughness: 0.8 }),
  }), []);
  const drop = t * 0.33;
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {/* établi */}
      <mesh position={[0, SCIE_TABLE - 0.05, 0]} material={mats.bois} castShadow receiveShadow><boxGeometry args={[1.0, 0.1, 0.7]} /></mesh>
      {[[-0.42, -0.28], [0.42, -0.28], [-0.42, 0.28], [0.42, 0.28]].map(([x, z], i) => (
        <mesh key={i} position={[x, (SCIE_TABLE - 0.1) / 2, z]} material={mats.bois} castShadow><boxGeometry args={[0.08, SCIE_TABLE - 0.1, 0.08]} /></mesh>
      ))}
      {/* colonne et tête */}
      <mesh position={[0, SCIE_TABLE + 0.45, -0.24]} material={mats.fonte} castShadow><boxGeometry args={[0.12, 0.9, 0.12]} /></mesh>
      <mesh position={[0, SCIE_TABLE + 0.78, -0.1]} material={mats.fonte} castShadow><boxGeometry args={[0.16, 0.16, 0.4]} /></mesh>
      {/* poulie et courroie qui monte au plafond */}
      <group position={[0, SCIE_TABLE + 0.92, -0.1]} rotation={[0, 0, spin]}>
        <mesh rotation={[0, 0, 0]} material={mats.fonte}><cylinderGeometry args={[0.13, 0.13, 0.06, 16]} /></mesh>
        <mesh position={[0.07, 0.035, 0]} material={mats.acier}><boxGeometry args={[0.1, 0.01, 0.02]} /></mesh>
      </group>
      <mesh position={[0.11, SCIE_TABLE + 1.6, -0.1]} material={mats.cuir}><boxGeometry args={[0.03, 1.3, 0.04]} /></mesh>
      <mesh position={[-0.11, SCIE_TABLE + 1.6, -0.1]} material={mats.cuir}><boxGeometry args={[0.03, 1.3, 0.04]} /></mesh>
      {/* broche et scie-cloche (tube à dents) */}
      <group position={[0, SCIE_TABLE + 0.42 - drop, 0.04]} rotation={[0, spin * 3, 0]}>
        <mesh position={[0, 0.16, 0]} material={mats.acier}><cylinderGeometry args={[0.018, 0.018, 0.34, 10]} /></mesh>
        <mesh position={[0, -0.04, 0]} material={mats.acier}><cylinderGeometry args={[0.04, 0.04, 0.1, 20, 1, true]} /></mesh>
        <mesh position={[0, -0.095, 0]} material={mats.acier}><torusGeometry args={[0.04, 0.007, 4, 20]} /></mesh>
      </group>
      {/* bac à copeaux */}
      <mesh position={[0.32, SCIE_TABLE + 0.06, 0.12]} material={mats.bois}><boxGeometry args={[0.24, 0.1, 0.24]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- barre à crochets et barque
const Grappe: React.FC<{ at: V3; s?: number; mat: THREE.Material }> = ({ at, s = 1, mat }) => (
  <group position={at} scale={s}>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} rotation={[0, (i * Math.PI) / 2, 0.9]} position={[Math.cos((i * Math.PI) / 2) * 0.03, -0.02, Math.sin((i * Math.PI) / 2) * 0.03]} material={mat}>
        <cylinderGeometry args={[0.006, 0.006, 0.09, 5]} />
      </mesh>
    ))}
  </group>
);
// `L` longueur de la perche (le long de x), `lignes` nombre de lignes, `prises` : fraction des grappes qui portent une moule
export const Barre: React.FC<{ at: V3; rot?: V3; L?: number; lignes?: number; prises?: number; drop?: number; f?: number }> = ({ at, rot = [0, 0, 0], L = 3, lignes = 12, prises = 0, drop = 0.7, f = 0 }) => {
  const mats = useMemo(() => ({
    bois: new THREE.MeshStandardMaterial({ color: '#7a5a34', roughness: 0.8 }),
    fer: new THREE.MeshStandardMaterial({ color: '#4a4a50', roughness: 0.5, metalness: 0.6 }),
    corde: new THREE.MeshStandardMaterial({ color: '#c8b890', roughness: 0.9 }),
  }), []);
  const r = rand(17);
  const items = Array.from({ length: lignes }, (_, i) => ({ x: -L / 2 + (i + 0.5) * (L / lignes), dl: drop * (0.75 + r() * 0.5), prise: r() < prises, sw: r() * 6 }));
  return (
    <group position={at} rotation={rot}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={mats.bois} castShadow><cylinderGeometry args={[0.035, 0.035, L, 10]} /></mesh>
      {items.map((it, i) => {
        const sway = Math.sin(f / 9 + it.sw) * 0.08;
        return (
          <group key={i} position={[it.x, 0, 0]} rotation={[sway, 0, 0]}>
            <mesh position={[0, -it.dl / 2, 0]} material={mats.corde}><cylinderGeometry args={[0.005, 0.005, it.dl, 4]} /></mesh>
            <Grappe at={[0, -it.dl, 0]} s={1.4} mat={mats.fer} />
            {it.prise && <Moule at={[0, -it.dl - 0.04, 0]} rot={[0.3, it.sw, 1.3]} s={0.55} />}
          </group>
        );
      })}
    </group>
  );
};
export const Barque: React.FC<{ at: V3; ry?: number; f?: number; prises?: number; barres?: boolean }> = ({ at, ry = 0, f = 0, prises = 0.6, barres = true }) => {
  const mats = useMemo(() => ({
    coque: new THREE.MeshStandardMaterial({ color: '#6a7a6a', roughness: 0.8 }),
    bord: new THREE.MeshStandardMaterial({ color: '#4a3a28', roughness: 0.8 }),
    bois: new THREE.MeshStandardMaterial({ color: '#8a6a40', roughness: 0.8 }),
  }), []);
  const roll = Math.sin(f / 16 + at[0]) * 0.02;
  return (
    <group position={at} rotation={[roll, ry, 0]}>
      {/* coque à fond plat (avant vers +x) */}
      <mesh position={[0, 0.12, 0]} material={mats.coque} castShadow><boxGeometry args={[4.4, 0.4, 1.4]} /></mesh>
      <mesh position={[2.45, 0.2, 0]} rotation={[0, 0, 0.5]} material={mats.coque}><boxGeometry args={[0.7, 0.3, 1.4]} /></mesh>
      <mesh position={[0, 0.33, 0]} material={mats.bord}><boxGeometry args={[4.42, 0.04, 1.44]} /></mesh>
      <mesh position={[0, 0.3, 0]} material={mats.bois}><boxGeometry args={[4.2, 0.02, 1.2]} /></mesh>
      {/* tas de moules au fond */}
      {[[-0.6, 0.2], [-0.2, -0.3], [0.3, 0.1], [-1.1, -0.1]].map(([x, z], i) => <Moule key={i} at={[x, 0.36, z]} rot={[0, i, 1.4]} s={0.6} />)}
      {barres && [-1, 1].map((k) => (
        <group key={k}>
          {/* chevalets */}
          {[-1.6, 1.6].map((x) => <mesh key={x} position={[x, 0.75, k * 0.62]} material={mats.bois}><boxGeometry args={[0.06, 0.8, 0.06]} /></mesh>)}
          <Barre at={[0, 1.15, k * 0.95]} L={3.6} lignes={11} prises={prises} drop={0.8} f={f} />
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- tas de coquilles percées
export const Tas: React.FC<{ at: V3; r?: number; h?: number; n?: number; seed?: number }> = ({ at, r = 1.2, h = 0.8, n = 140, seed = 2 }) => {
  const items = useMemo(() => {
    const rr = rand(seed);
    return Array.from({ length: n }, () => {
      const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * r;
      const y = h * (1 - (d / r) ** 2) * (0.6 + rr() * 0.4);
      return { p: [at[0] + Math.cos(a) * d, at[1] + y, at[2] + Math.sin(a) * d] as V3, rot: [(rr() - 0.5) * 1.6, rr() * 6.28, (rr() - 0.5) * 1.6] as V3, s: 0.35 + rr() * 0.15, t: 6 + Math.floor(rr() * 6) };
    });
  }, [at[0], at[1], at[2], r, h, n, seed]);
  return (
    <group>
      <mesh position={[at[0], at[1] + h * 0.35, at[2]]} scale={[r * 0.95, h * 0.6, r * 0.95]}><sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#8a8070" roughness={0.9} /></mesh>
      {items.map((it, i) => <Valve key={i} at={it.p} rot={it.rot} s={it.s} trous={Math.min(it.t, N_HOLES)} />)}
    </group>
  );
};

// ---------------------------------------------------------------- la tirelire
export const Tirelire: React.FC<{ at: V3; ry?: number; rz?: number; s?: number }> = ({ at, ry = 0, rz = 0, s = 1 }) => {
  const mats = useMemo(() => ({
    rose: new THREE.MeshStandardMaterial({ color: '#F29AB0', roughness: 0.35 }),
    fonce: new THREE.MeshStandardMaterial({ color: '#D86A8A', roughness: 0.4 }),
    noir: new THREE.MeshStandardMaterial({ color: '#1e1418', roughness: 0.4 }),
  }), []);
  return (
    <group position={at} rotation={[0, ry, rz]} scale={s}>
      <mesh material={mats.rose} scale={[1.25, 1, 1]} castShadow><sphereGeometry args={[0.3, 24, 18]} /></mesh>
      <mesh material={mats.fonce} position={[0.38, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.11, 0.08, 20]} /></mesh>
      {[-0.035, 0.035].map((z) => <mesh key={z} material={mats.noir} position={[0.425, 0.02, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.018, 0.018, 0.01, 10]} /></mesh>)}
      {[-0.12, 0.12].map((z) => <mesh key={z} material={mats.fonce} position={[0.22, 0.26, z]} rotation={[0.3 * Math.sign(z), 0, -0.4]}><coneGeometry args={[0.07, 0.13, 4]} /></mesh>)}
      {[0.08, -0.08].map((z) => <mesh key={z} material={mats.noir} position={[0.3, 0.12, z * 1.3]}><sphereGeometry args={[0.025, 10, 8]} /></mesh>)}
      {[[-0.2, -0.13], [0.2, -0.13], [-0.2, 0.13], [0.2, 0.13]].map(([x, z], i) => <mesh key={i} material={mats.fonce} position={[x, -0.29, z]}><cylinderGeometry args={[0.055, 0.06, 0.12, 12]} /></mesh>)}
      <mesh material={mats.noir} position={[-0.02, 0.3, 0]}><boxGeometry args={[0.16, 0.012, 0.035]} /></mesh>
      <mesh material={mats.fonce} position={[-0.39, 0.06, 0]} rotation={[0, 0, 0.6]}><torusGeometry args={[0.04, 0.012, 6, 12, 4]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- rayons de lumière sous l'eau (additifs, non encrés)
export const Rayons: React.FC<{ f: number; n?: number; y?: number; spread?: number; z?: number }> = ({ f, n = 7, y = 4, spread = 10, z = -4 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#d8f0d0', transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), []);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const x = -spread / 2 + (i + 0.5) * (spread / n) + Math.sin(f / 30 + i) * 0.3;
        return <mesh key={i} position={[x, y / 2, z + (i % 3) * 2]} rotation={[0, 0, 0.25]} material={mat} onUpdate={noink}><planeGeometry args={[0.5 + (i % 2) * 0.4, y * 1.6]} /></mesh>;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- petit nuage rouge dans l'eau (la coupure)
export const Nuage: React.FC<{ at: V3; k: number }> = ({ at, k }) => (
  <group position={at}>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[Math.sin(i * 2.3) * 0.06 * k, 0.03 * i * k, Math.cos(i * 1.7) * 0.06 * k]} scale={0.04 + k * 0.08} onUpdate={noink}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshBasicMaterial color="#B0302A" transparent opacity={0.45 * (1 - k * 0.4)} depthWrite={false} />
      </mesh>
    ))}
  </group>
);
