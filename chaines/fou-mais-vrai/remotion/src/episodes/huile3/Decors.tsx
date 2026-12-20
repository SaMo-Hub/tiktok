import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { grassTex, rand } from '../../three/textures';
import { NOINK } from '../../lib/ink';
import { Ciel, Nuages } from '../jarre3/Ville';
import { canvasTex } from '../boulets3/objets';

// Décors de l'épisode 22 (l'huile contre les tempêtes). Unités : mètres, y en haut.
// - `Mer2` : surface d'eau VRAIMENT ondulée (géométrie déplacée à chaque image, sur le processeur) : houle longue
//   (qui passe toujours) + clapot court (que l'huile efface), écume sur les crêtes du clapot. `zones` = zones calmées
//   par l'huile : disque {x, z, r} ou bande {x, z, x2, z2, r} (sillage). Grille resserrée au centre (`warp`).
//   `hauteur(W, x, z, t, zones)` donne la hauteur et la pente en un point (pour poser un canot sur la houle).
// - `Nappe` : la tache d'huile elle-même (film brillant à reflets irisés au bord) posée sur la surface.
// - `Tempete` : nuit de tempête (ciel bas, brouillard, lune, éclair `flash`) ; `Ocean` : l'Atlantique de jour ;
//   `Etang` : l'étang de Clapham (pré, berges, arbres qui plient au vent, village au fond).
// - `Canot` : canot de sauvetage à avirons, coque blanche à liston bleu, avant vers +x, longueur 8 m.

// ---------------------------------------------------------------- vagues
type Onde = { a: number; kx: number; kz: number; w: number; p: number };
export type Zone = { x: number; z: number; r: number; x2?: number; z2?: number };
export type MerP = { swell: number; chop: number; lamSwell?: [number, number]; lamChop?: [number, number]; dir?: number; seed?: number; ecume?: number; vitesse?: number };
export type Vagues = { swell: Onde[]; chop: Onde[]; sA: number; cA: number; ecume: number; v: number };

const ondes = (seed: number, n: number, lam: [number, number], amp: number, dir: number, spread: number): Onde[] => {
  const r = rand(seed);
  const out: Onde[] = [];
  for (let i = 0; i < n; i++) {
    const L = lam[0] + (lam[1] - lam[0]) * (i / Math.max(1, n - 1)) * (0.8 + r() * 0.4);
    const k = (2 * Math.PI) / L;
    const d = dir + (r() - 0.5) * spread;
    out.push({ a: amp * (0.6 + r() * 0.5) * Math.sqrt(L / lam[1]), kx: Math.cos(d) * k, kz: Math.sin(d) * k, w: Math.sqrt(9.81 * k), p: r() * Math.PI * 2 });
  }
  const tot = out.reduce((s, o) => s + o.a, 0);
  return out.map((o) => ({ ...o, a: (o.a / tot) * amp })); // la somme des amplitudes vaut `amp`
};
const CACHE = new Map<string, Vagues>();
export const vagues = (p: MerP): Vagues => {
  const key = JSON.stringify(p);
  const hit = CACHE.get(key);
  if (hit) return hit;
  const dir = p.dir ?? 0.3;
  const v: Vagues = {
    swell: ondes((p.seed ?? 3) * 7, 3, p.lamSwell ?? [35, 70], p.swell, dir, 0.5),
    chop: ondes((p.seed ?? 3) * 13 + 1, 7, p.lamChop ?? [2.5, 9], p.chop, dir + 0.2, 1.6),
    sA: p.swell, cA: p.chop, ecume: p.ecume ?? 1, v: p.vitesse ?? 1,
  };
  CACHE.set(key, v);
  return v;
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const calme = (zones: Zone[] | undefined, x: number, z: number) => {
  if (!zones) return 0;
  let c = 0;
  for (const zn of zones) {
    let d: number;
    if (zn.x2 === undefined || zn.z2 === undefined) d = Math.hypot(x - zn.x, z - zn.z);
    else {
      const ax = zn.x2 - zn.x, az = zn.z2 - zn.z;
      const t = Math.min(1, Math.max(0, ((x - zn.x) * ax + (z - zn.z) * az) / (ax * ax + az * az)));
      d = Math.hypot(x - zn.x - ax * t, z - zn.z - az * t);
    }
    c = Math.max(c, 1 - smooth(zn.r * 0.72, zn.r, d));
  }
  return c;
};

// Hauteur, pente et écume en un point. `fall` atténue le clapot (loin du centre de la grille).
export const hauteur = (W: Vagues, x: number, z: number, t: number, zones?: Zone[], fall = 1) => {
  const tt = t * W.v;
  let h = 0, dx = 0, dz = 0, s = 0, c = 0;
  for (const o of W.swell) {
    const th = o.kx * x + o.kz * z - o.w * tt + o.p;
    const sn = Math.sin(th), cs = Math.cos(th);
    h += o.a * sn; dx += o.a * o.kx * cs; dz += o.a * o.kz * cs; s += o.a * sn;
  }
  const m = (1 - calme(zones, x, z)) * fall;
  if (m > 0.001) {
    for (const o of W.chop) {
      const th = o.kx * x + o.kz * z - o.w * tt + o.p;
      // crête pointue (vague de vent) : sinus relevé
      const sn = Math.sin(th), cs = Math.cos(th);
      const pk = sn > 0 ? sn * sn : -sn * sn * 0.6;
      h += m * o.a * pk; dx += m * o.a * o.kx * cs * (sn > 0 ? 2 * sn : -1.2 * sn) ; dz += m * o.a * o.kz * cs * (sn > 0 ? 2 * sn : -1.2 * sn);
      c += o.a * pk;
    }
  }
  const foam = W.cA > 0 ? Math.min(1, Math.max(0, (c / W.cA - 0.32) * 3.2)) * m * W.ecume + (W.sA > 0 ? Math.max(0, (s / W.sA - 0.7) * 2) * m * 0.6 * W.ecume : 0) : 0;
  return { h, dx, dz, foam: Math.min(1, foam) };
};

type MerColors = { deep: string; light: string; foam: string };
export const Mer2: React.FC<{ frame: number; W: Vagues; zones?: Zone[]; center?: [number, number]; S?: number; N?: number; warp?: number; y?: number; colors: MerColors; rough?: number; nearFall?: number; ink?: boolean }> = ({ frame, W, zones, center = [0, 0], S = 80, N = 260, warp = 0.3, y = 0, colors, rough = 0.32, nearFall, ink = false }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = N + 1;
    const pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3);
    const idx: number[] = [];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    const gx = new Float32Array(n);
    for (let i = 0; i < n; i++) { const u = (i / N) * 2 - 1; gx[i] = S * (warp * u + (1 - warp) * u * u * u); }
    (g as THREE.BufferGeometry & { gx?: Float32Array }).gx = gx;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(center[0], y, center[1]), S * 2);
    return g;
  }, [N, S, warp, center[0], center[1], y]); // eslint-disable-line react-hooks/exhaustive-deps
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0.15 }), [rough]);
  const cD = useMemo(() => new THREE.Color(colors.deep), [colors.deep]);
  const cL = useMemo(() => new THREE.Color(colors.light), [colors.light]);
  const cF = useMemo(() => new THREE.Color(colors.foam), [colors.foam]);
  // mise à jour de la surface pour l'image courante
  const n = N + 1;
  const gx = (geo as THREE.BufferGeometry & { gx?: Float32Array }).gx!;
  const pos = geo.attributes.position as THREE.BufferAttribute, nor = geo.attributes.normal as THREE.BufferAttribute, col = geo.attributes.color as THREE.BufferAttribute;
  const t = frame / 30;
  const R0 = nearFall ?? S * 0.3;
  const amp = W.sA + W.cA || 1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * n + i;
    const x = center[0] + gx[i], z = center[1] + gx[j];
    const dc = Math.hypot(gx[i], gx[j]);
    const fall = dc < R0 ? 1 : Math.max(0.12, 1 - (dc - R0) / (R0 * 2));
    const H = hauteur(W, x, z, t, zones, fall);
    pos.setXYZ(k, x, y + H.h, z);
    const l = Math.hypot(H.dx, 1, H.dz);
    nor.setXYZ(k, -H.dx / l, 1 / l, -H.dz / l);
    const up = Math.min(1, Math.max(0, 0.5 + H.h / (2 * amp)));
    const r = cD.r + (cL.r - cD.r) * up, gg = cD.g + (cL.g - cD.g) * up, b = cD.b + (cL.b - cD.b) * up;
    col.setXYZ(k, r + (cF.r - r) * H.foam, gg + (cF.g - gg) * H.foam, b + (cF.b - b) * H.foam);
  }
  pos.needsUpdate = true; nor.needsUpdate = true; col.needsUpdate = true;
  return <mesh geometry={geo} material={mat} receiveShadow frustumCulled={false} onUpdate={(o) => { if (!ink) o.layers.set(NOINK); }} />;
};

// ---------------------------------------------------------------- la nappe d'huile
const nappeTex = () => canvasTex('huile-nappe', 512, 8, (g) => {
  const gr = g.createLinearGradient(0, 0, 512, 0);
  gr.addColorStop(0, 'rgba(90,76,40,0.5)');
  gr.addColorStop(0.62, 'rgba(110,92,50,0.52)');
  gr.addColorStop(0.72, 'rgba(220,90,210,0.68)');
  gr.addColorStop(0.79, 'rgba(250,210,70,0.72)');
  gr.addColorStop(0.86, 'rgba(80,220,140,0.68)');
  gr.addColorStop(0.92, 'rgba(70,130,250,0.55)');
  gr.addColorStop(1, 'rgba(70,120,240,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 8);
});
export const Nappe: React.FC<{ frame: number; W: Vagues; zone: Zone; zones?: Zone[]; y?: number; k?: number; seg?: number }> = ({ frame, W, zone, zones, y = 0, k = 0.92, seg = 72 }) => {
  const strip = zone.x2 !== undefined && zone.z2 !== undefined;
  const RINGS = 14;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const cols = strip ? 48 : seg;
    const n = (RINGS + 1) * (cols + 1);
    const uv = new Float32Array(n * 2);
    const idx: number[] = [];
    for (let r = 0; r <= RINGS; r++) for (let s = 0; s <= cols; s++) {
      const q = r * (cols + 1) + s;
      uv[q * 2] = strip ? Math.abs(r / RINGS * 2 - 1) : r / RINGS; uv[q * 2 + 1] = 0.5;
      if (r < RINGS && s < cols) { const a = q, b = q + 1, c = q + cols + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    (g as THREE.BufferGeometry & { cols?: number }).cols = cols;
    return g;
  }, [strip, seg]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: nappeTex(), transparent: true, depthWrite: false, roughness: 0.05, metalness: 0.55, envMapIntensity: 2.2, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide }), []);
  const cols = (geo as THREE.BufferGeometry & { cols?: number }).cols!;
  const pos = geo.attributes.position as THREE.BufferAttribute, nor = geo.attributes.normal as THREE.BufferAttribute;
  const t = frame / 30;
  const R = zone.r * k;
  for (let r = 0; r <= RINGS; r++) for (let s = 0; s <= cols; s++) {
    const q = r * (cols + 1) + s;
    let x: number, z: number;
    if (strip) {
      const ax = zone.x2! - zone.x, az = zone.z2! - zone.z, L = Math.hypot(ax, az) || 1;
      const u = s / cols, w = (r / RINGS * 2 - 1) * R;
      x = zone.x + ax * u - (az / L) * w; z = zone.z + az * u + (ax / L) * w;
    } else {
      const a = (s / cols) * Math.PI * 2, rr = (r / RINGS) * R;
      x = zone.x + Math.cos(a) * rr; z = zone.z + Math.sin(a) * rr;
    }
    const H = hauteur(W, x, z, t, zones ?? [zone]);
    pos.setXYZ(q, x, y + H.h + 0.03, z);
    const l = Math.hypot(H.dx, 1, H.dz);
    nor.setXYZ(q, -H.dx / l, 1 / l, -H.dz / l);
  }
  pos.needsUpdate = true; nor.needsUpdate = true;
  geo.computeBoundingSphere();
  return <mesh geometry={geo} material={mat} frustumCulled={false} onUpdate={(o) => o.layers.set(NOINK)} />;
};

// ---------------------------------------------------------------- ambiances
export const MER_NUIT: MerColors = { deep: '#0c1a2a', light: '#2c4a62', foam: '#dfe8ee' };
export const MER_JOUR: MerColors = { deep: '#14507e', light: '#3f86b8', foam: '#f2f6f8' };
export const EAU_ETANG: MerColors = { deep: '#2e4a40', light: '#5a7a6a', foam: '#c8d4cc' };

export const Tempete: React.FC<{ flash?: number }> = ({ flash = 0 }) => (
  <group>
    <color attach="background" args={['#1a2232']} />
    <Ciel top="#070a14" mid="#162030" horizon="#344052" id="huile-tempete" />
    <fog attach="fog" args={['#26303e', 14, 85]} />
    <hemisphereLight args={['#8a9ab8', '#0a1018', 0.75 + flash * 2.5]} />
    <directionalLight position={[-12, 18, -10]} intensity={1.3 + flash * 4} color="#b8c8ff" castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.0005} />
    <Nuages y={30} z={-80} spread={300} seed={9} color="#3a4456" />
  </group>
);

export const Ocean: React.FC = () => (
  <group>
    <color attach="background" args={['#86bff0']} />
    <Ciel top="#2f6fc8" mid="#86bff0" horizon="#e6f3ff" id="huile-ocean" />
    <fog attach="fog" args={['#d8eaf8', 120, 700]} />
    <hemisphereLight args={['#cfe6ff', '#3a4a5a', 0.9]} />
    <directionalLight position={[30, 45, 25]} intensity={2.6} color="#fff2dc" castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={200} shadow-bias={-0.0005} />
    <Nuages y={60} z={-250} spread={700} seed={3} color="#ffffff" />
  </group>
);

// ---------------------------------------------------------------- l'étang de Clapham
// Étang elliptique centré en (0 ; ETANG_Z), demi-axes ETANG_RX × ETANG_RZ ; eau à y = EAU_Y ; berge de Franklin côté +z.
export const ETANG_Z = -9;
export const ETANG_RX = 16;
export const ETANG_RZ = 9;
export const EAU_Y = -0.18;
const shapeEllipse = (rx: number, rz: number, cz: number, n = 64) => {
  const p = new THREE.Path();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.cos(a) * rx, z = cz + Math.sin(a) * rz;
    if (i === 0) p.moveTo(x, -z); else p.lineTo(x, -z);
  }
  return p;
};
const Arbre: React.FC<{ at: V3; s?: number; frame: number; seed: number; c?: string }> = ({ at, s = 1, frame, seed, c = '#3e6a34' }) => {
  const sway = Math.sin(frame / 9 + seed) * 0.05 + 0.06;
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 1.6, 0]} castShadow><cylinderGeometry args={[0.18, 0.28, 3.2, 7]} /><meshStandardMaterial color="#5a4030" roughness={0.9} flatShading /></mesh>
      <group position={[0, 3.0, 0]} rotation={[0, 0, -sway]}>
        {[[0, 1.4, 0, 1.9], [0.9, 0.9, 0.3, 1.3], [-0.9, 1.0, -0.2, 1.4], [0.2, 2.4, 0.1, 1.3]].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow><icosahedronGeometry args={[r, 0]} /><meshStandardMaterial color={c} roughness={0.9} flatShading /></mesh>
        ))}
      </group>
    </group>
  );
};
const Maison: React.FC<{ at: V3; ry?: number; w?: number; c?: string }> = ({ at, ry = 0, w = 6, c = '#c8b090' }) => (
  <group position={at} rotation={[0, ry, 0]}>
    <mesh position={[0, 2.5, 0]} castShadow receiveShadow><boxGeometry args={[w, 5, 5]} /><meshStandardMaterial color={c} roughness={0.9} /></mesh>
    <mesh position={[0, 5.9, 0]} rotation={[0, 0, 0]} castShadow><cylinderGeometry args={[0.01, 3.7, 2.8, 4, 1]} /><meshStandardMaterial color="#6a4034" roughness={0.9} flatShading /></mesh>
    {[-w / 4, w / 4].map((x) => <mesh key={x} position={[x, 2.8, 2.51]}><planeGeometry args={[0.9, 1.3]} /><meshStandardMaterial color="#2a3a4a" roughness={0.3} /></mesh>)}
    <mesh position={[w / 2 - 1, 6.4, 0]}><boxGeometry args={[0.6, 1.6, 0.6]} /><meshStandardMaterial color="#8a5040" /></mesh>
  </group>
);
export const Etang: React.FC<{ frame: number; W: Vagues; zones?: Zone[] }> = ({ frame, W, zones }) => {
  const ground = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-200, -200); sh.lineTo(200, -200); sh.lineTo(200, 200); sh.lineTo(-200, 200); sh.lineTo(-200, -200);
    sh.holes.push(shapeEllipse(ETANG_RX, ETANG_RZ, ETANG_Z));
    const g = new THREE.ShapeGeometry(sh, 48);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 4, p.getY(i) / 4);
    return g;
  }, []);
  const grass = useMemo(() => { const t = grassTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t; }, []);
  const berge = useMemo(() => {
    const sh = new THREE.Shape(shapeEllipse(ETANG_RX + 1.2, ETANG_RZ + 1.0, ETANG_Z).getPoints());
    sh.holes.push(shapeEllipse(ETANG_RX, ETANG_RZ, ETANG_Z));
    return new THREE.ShapeGeometry(sh, 64);
  }, []);
  const trees = useMemo(() => {
    const r = rand(21);
    const out: { at: V3; s: number; seed: number }[] = [];
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (1.05 + r() * 0.9); // derrière l'étang (côté -z)
      const rr = 1.0 + 0.25 + r() * 0.5;
      out.push({ at: [Math.cos(a) * (ETANG_RX + 4) * rr, 0, ETANG_Z + Math.sin(a) * (ETANG_RZ + 4) * rr], s: 0.9 + r() * 0.8, seed: i });
    }
    for (let i = 0; i < 6; i++) out.push({ at: [(i % 2 ? 1 : -1) * (22 + r() * 10), 0, 4 + r() * 8], s: 1 + r() * 0.5, seed: 40 + i });
    return out;
  }, []);
  return (
    <group>
      <color attach="background" args={['#9fb4c8']} />
      <Ciel top="#5a7290" mid="#9fb4c8" horizon="#dfe4e2" id="huile-etang" />
      <fog attach="fog" args={['#d4dcdc', 40, 260]} />
      <hemisphereLight args={['#dce6f0', '#5a6a3a', 0.95]} />
      <directionalLight position={[-14, 20, 10]} intensity={2.2} color="#fff4e0" castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={24} shadow-camera-bottom={-24} shadow-bias={-0.0005} />
      <Nuages y={45} z={-160} spread={500} seed={12} color="#e8ecf0" />
      <mesh geometry={ground} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><meshStandardMaterial map={grass} color="#b8d098" roughness={1} /></mesh>
      <mesh geometry={berge} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow><meshStandardMaterial color="#6a5a40" roughness={1} /></mesh>
      {/* talus sous l'eau (bord de l'étang) */}
      <mesh position={[0, EAU_Y - 0.6, ETANG_Z]} scale={[ETANG_RX, 1, ETANG_RZ]}><cylinderGeometry args={[1, 1, 1.2, 48, 1, true]} /><meshStandardMaterial color="#3a3a2a" side={THREE.BackSide} roughness={1} /></mesh>
      <mesh position={[0, EAU_Y - 1.1, ETANG_Z]} rotation={[-Math.PI / 2, 0, 0]} scale={[ETANG_RX, ETANG_RZ, 1]}><circleGeometry args={[1, 48]} /><meshStandardMaterial color="#2a3020" /></mesh>
      <Mer2 frame={frame} W={W} zones={zones} center={[0, ETANG_Z]} S={ETANG_RX + 1} N={230} warp={0.55} y={EAU_Y} colors={EAU_ETANG} rough={0.18} nearFall={30} />
      {trees.map((t, i) => <Arbre key={i} at={t.at} s={t.s} frame={frame} seed={t.seed} c={i % 3 === 0 ? '#4f7a3a' : '#3e6a34'} />)}
      {/* le village de Clapham au fond */}
      <Maison at={[-30, 0, -48]} ry={0.2} /><Maison at={[-20, 0, -52]} w={8} c="#b89a7a" /><Maison at={[8, 0, -55]} c="#d0c0a0" />
      <Maison at={[22, 0, -50]} ry={-0.3} w={7} c="#a88a6a" />
      <group position={[-5, 0, -60]}>
        <mesh position={[0, 4, 0]} castShadow><boxGeometry args={[4, 8, 4]} /><meshStandardMaterial color="#b0a490" /></mesh>
        <mesh position={[0, 11, 0]}><coneGeometry args={[2.4, 6, 4]} /><meshStandardMaterial color="#5a5a64" flatShading /></mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- le canot de sauvetage
const hullTexCanot = (orange: boolean) => canvasTex('canot-coque-' + (orange ? 'o' : 'b'), 256, 256, (g) => {
  // v = 0 en bas de la coque, v = 1 au plat-bord (canvas : y = 256 - v·256)
  g.fillStyle = orange ? '#F07A1A' : '#F2EFE6'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = orange ? '#F4F1EA' : '#2A5AA8'; g.fillRect(0, 18, 256, 26);
  g.fillStyle = orange ? '#3a3a3a' : '#B0322A'; g.fillRect(0, 196, 256, 60);
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2;
  for (let y = 50; y < 196; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
});
let canotGeo: THREE.BufferGeometry | null = null;
const coqueCanot = () => {
  if (canotGeo) return canotGeo;
  const b = new THREE.BoxGeometry(8, 1.1, 2.4, 28, 4, 10);
  const p = b.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const tx = x / 4, ty = (y + 0.55) / 1.1;
    const w = (1 - Math.pow(Math.abs(tx), 2.3) * 0.96) * (0.28 + 0.72 * Math.pow(ty, 0.55));
    p.setXYZ(i, x, y + ty * 0.38 * tx * tx, z * w);
  }
  b.computeVertexNormals();
  canotGeo = b;
  return b;
};
export const PLAT_BORD = 0.55; // hauteur du plat-bord au milieu, repère du canot
export const Canot: React.FC<{ orange?: boolean; avirons?: number; bache?: boolean }> = ({ orange = false, avirons = 0, bache = false }) => {
  const mats = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ map: hullTexCanot(orange), roughness: 0.55, side: THREE.DoubleSide });
    const hide = new THREE.MeshBasicMaterial({ visible: false });
    return { hull: [side, side, hide, side, side, side], wood: new THREE.MeshStandardMaterial({ color: '#9a7048', roughness: 0.8 }), oar: new THREE.MeshStandardMaterial({ color: '#c8a070', roughness: 0.7 }), inside: new THREE.MeshStandardMaterial({ color: '#8a6a48', roughness: 0.9 }), canopy: new THREE.MeshStandardMaterial({ color: '#F07A1A', roughness: 0.6 }), canopyW: new THREE.MeshStandardMaterial({ color: '#F4F1EA', roughness: 0.6 }) };
  }, [orange]);
  return (
    <group>
      <mesh geometry={coqueCanot()} material={mats.hull} castShadow receiveShadow />
      {/* plancher et bancs de nage */}
      <mesh position={[0, -0.2, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.inside}><planeGeometry args={[6.2, 1.5]} /></mesh>
      {[-2.2, -0.8, 0.6, 2.0].map((x) => <mesh key={x} position={[x, 0.2, 0]} material={mats.wood} castShadow><boxGeometry args={[0.3, 0.06, 2.0 * (1 - Math.pow(Math.abs(x / 4), 2.3))]} /></mesh>)}
      {/* plat-bord */}
      {[-1, 1].map((sz) => <mesh key={sz} position={[0, PLAT_BORD + 0.02, sz * 1.18]} material={mats.wood}><boxGeometry args={[5.6, 0.08, 0.1]} /></mesh>)}
      {/* avirons */}
      {[-1.5, 0.0, 1.4].map((x, i) => [-1, 1].map((sz) => (
        <group key={`${x}${sz}`} position={[x, PLAT_BORD + 0.05, sz * 1.2]} rotation={[sz * (0.35 + Math.sin(avirons + i) * 0.12), Math.sin(avirons + i) * 0.35 * sz, 0]}>
          <mesh position={[0, 0, sz * 1.6]} rotation={[Math.PI / 2, 0, 0]} material={mats.oar}><cylinderGeometry args={[0.035, 0.035, 3.6, 6]} /></mesh>
          <mesh position={[0, 0, sz * 3.3]} material={mats.oar}><boxGeometry args={[0.04, 0.18, 0.6]} /></mesh>
        </group>
      )))}
      {bache && (
        <group>
          <mesh position={[0, PLAT_BORD, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]} material={mats.canopy} castShadow>
            <cylinderGeometry args={[1.1, 1.1, 5.4, 20, 1, false, 0, Math.PI]} />
          </mesh>
          {[-1.6, 0, 1.6].map((x) => <mesh key={x} position={[x, PLAT_BORD + 0.7, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.canopyW}><circleGeometry args={[0.28, 16]} /></mesh>)}
        </group>
      )}
    </group>
  );
};

// Pose d'un canot sur la houle : position, tangage et roulis à partir de la pente
export const surHoule = (W: Vagues, x: number, z: number, t: number, ry = 0, zones?: Zone[]) => {
  const H = hauteur(W, x, z, t, zones);
  // pente moyennée sur la longueur du canot : on échantillonne à ±3 m et ±1 m
  const ca = Math.cos(ry), sa = Math.sin(ry);
  const hF = hauteur(W, x + ca * 3, z - sa * 3, t, zones).h, hB = hauteur(W, x - ca * 3, z + sa * 3, t, zones).h;
  const hL = hauteur(W, x - sa * 1, z - ca * 1, t, zones).h, hR = hauteur(W, x + sa * 1, z + ca * 1, t, zones).h;
  const y = (H.h * 2 + hF + hB) / 4;
  const pitch = Math.atan2(hF - hB, 6), roll = Math.atan2(hR - hL, 2) * 0.6;
  return { y, pitch, roll };
};
