import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../boulets3/objets';
import { std } from '../gage3/Decors';

// Objets de l'épisode 34 (« La forme qui a sauvé les montagnes russes »). Unités : mètres, y en haut.
// - Géométrie des boucles : `loop2d(forme, H)` (cercle de 1895, ovale de 1901, clothoïde de 1976) et `makePath` :
//   rampe de départ + palier + boucle + sortie, le long de x, dans le plan x-y (dérive latérale en z dans la boucle).
//   `sample(path, s)` donne position, tangente T, normale intérieure N (vers le centre de la boucle) et côté B.
// - `Voie` : rails, traverses, planches (bois) ou poutre-caisson (acier), portique et poteaux.
// - `Wagon` (bois de 1895-1901, 2 ou 4 places) et `Train` (acier de 1976) posés sur la voie à l'abscisse `s`.
//   `riderAct` donne la position des pieds et l'inclinaison (lean) d'une marionnette assise dans le wagon.
// - `runS` : abscisse le long de la voie image par image (énergie : la vitesse baisse en haut de la boucle).
// - Studio : `TubeForme` (dessin lumineux d'une forme de boucle), `Osculateur` (cercle qui épouse la courbe),
//   `Volant`, `Balance` (pèse-personne à aiguille), `Bretelle` (bretelle d'autoroute en clothoïde vue de haut),
//   `Planche` (table à dessin, plan de la boucle), `Goutte` (goutte d'eau en volume).

export type Forme = 'cercle' | 'ovale' | 'clotho';
type P2 = { x: number; y: number; tx: number; ty: number; k: number };

// ---------------------------------------------------------------- boucles 2D (entrée en (x0, 0), vers +x)
const loopCache = new Map<string, P2[]>();
export const loop2d = (forme: Forme, H: number, N = 240): P2[] => {
  const key = `${forme}-${H}-${N}`;
  const hit = loopCache.get(key);
  if (hit) return hit;
  const out: P2[] = [];
  if (forme === 'cercle' || forme === 'ovale') {
    const b = H / 2, a = forme === 'cercle' ? b : b * 0.7;
    for (let i = 0; i <= N; i++) {
      const th = -Math.PI / 2 + (i / N) * Math.PI * 2;
      const dx = -a * Math.sin(th), dy = b * Math.cos(th);
      const n = Math.hypot(dx, dy);
      const k = (a * b) / Math.pow(a * a * Math.sin(th) ** 2 + b * b * Math.cos(th) ** 2, 1.5);
      out.push({ x: a * Math.cos(th), y: b + b * Math.sin(th), tx: dx / n, ty: dy / n, k });
    }
  } else {
    // clothoïde : courbure qui croît linéairement avec l'abscisse, du bas (rayon ≈ 1,35 H) au sommet (rayon ≈ 0,34 H),
    // puis décroît symétriquement : boucle plus haute que large, sommet serré, queues qui se croisent en bas
    const S = 1, r0 = 0.25;
    const kt = Math.PI / (S * (r0 + (1 - r0) / 2));
    const kap = (s: number) => { const u = Math.max(0, s <= S ? s : 2 * S - s); return kt * (r0 + ((1 - r0) * u) / S); };
    const M = N * 8, ds = (2 * S) / M;
    let x = 0, y = 0, th = 0;
    const raw: P2[] = [];
    for (let i = 0; i <= M; i++) {
      const s = i * ds;
      if (i % 8 === 0) raw.push({ x, y, tx: Math.cos(th), ty: Math.sin(th), k: kap(s) });
      const kk = kap(s + ds / 2);
      const thm = th + kk * ds / 2;
      x += Math.cos(thm) * ds; y += Math.sin(thm) * ds; th += kk * ds;
    }
    const maxY = Math.max(...raw.map((p) => p.y));
    const sc = H / maxY;
    const xe = raw[raw.length - 1].x * sc;
    for (const p of raw) out.push({ x: p.x * sc - xe / 2, y: p.y * sc, tx: p.tx, ty: p.ty, k: p.k / sc });
  }
  loopCache.set(key, out);
  return out;
};

// ---------------------------------------------------------------- tracé complet
export type PathPt = { p: THREE.Vector3; T: THREE.Vector3; N: THREE.Vector3; B: THREE.Vector3; s: number; k: number };
export type Path = { pts: PathPt[]; L: number; loopS0: number; loopS1: number; forme: Forme; H: number; Hd: number };
const pathCache = new Map<string, Path>();
export type PathSpec = { forme: Forme; H: number; Hd: number; drift?: number; flat?: number; ramp?: number; exit?: number };
export const makePath = (sp: PathSpec): Path => {
  const { forme, H, Hd, drift = 1.3, flat = 3, ramp = 12, exit = 14 } = sp;
  const key = JSON.stringify(sp);
  const hit = pathCache.get(key);
  if (hit) return hit;
  const lp = loop2d(forme, H);
  const x0 = lp[0].x, x1 = lp[lp.length - 1].x;
  const raw: { x: number; y: number; z: number; k: number }[] = [];
  // rampe de départ (demi-cosinus) puis palier
  const xr = x0 - flat - ramp;
  for (let i = 0; i <= 60; i++) { const u = i / 60; raw.push({ x: xr + u * ramp, y: Hd * (0.5 + 0.5 * Math.cos(Math.PI * u)), z: -drift / 2, k: 0 }); }
  for (let i = 1; i <= 12; i++) raw.push({ x: x0 - flat + (i / 12) * flat, y: 0, z: -drift / 2, k: 0 });
  // la boucle (dérive latérale de -drift/2 à +drift/2)
  let la = 0;
  const cum = [0];
  for (let i = 1; i < lp.length; i++) { la += Math.hypot(lp[i].x - lp[i - 1].x, lp[i].y - lp[i - 1].y); cum.push(la); }
  for (let i = 1; i < lp.length; i++) {
    const u = cum[i] / la;
    raw.push({ x: lp[i].x, y: lp[i].y, z: -drift / 2 + drift * (0.5 - 0.5 * Math.cos(Math.PI * u)), k: lp[i].k });
  }
  for (let i = 1; i <= 30; i++) raw.push({ x: x1 + (i / 30) * exit, y: 0, z: drift / 2, k: 0 });
  const pts: PathPt[] = [];
  let s = 0;
  let loopS0 = 0, loopS1 = 0;
  const nRamp = 61 + 12;
  for (let i = 0; i < raw.length; i++) {
    const p = new THREE.Vector3(raw[i].x, raw[i].y, raw[i].z);
    if (i > 0) s += p.distanceTo(pts[i - 1].p);
    if (i === nRamp - 1) loopS0 = s;
    if (i === nRamp - 1 + lp.length - 1) loopS1 = s;
    const a = raw[Math.max(0, i - 1)], b = raw[Math.min(raw.length - 1, i + 1)];
    const T = new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z).normalize();
    const N = new THREE.Vector3(-T.y, T.x, 0).normalize();
    const B = new THREE.Vector3().crossVectors(T, N).normalize();
    N.crossVectors(B, T).normalize();
    pts.push({ p, T, N, B, s, k: raw[i].k });
  }
  const path = { pts, L: s, loopS0, loopS1, forme, H, Hd };
  pathCache.set(key, path);
  return path;
};
export const sample = (path: Path, s: number): PathPt => {
  const pts = path.pts;
  if (s <= 0) return pts[0];
  if (s >= path.L) return pts[pts.length - 1];
  let lo = 0, hi = pts.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (pts[m].s <= s) lo = m; else hi = m; }
  const a = pts[lo], b = pts[hi];
  const t = (s - a.s) / Math.max(1e-6, b.s - a.s);
  const T = a.T.clone().lerp(b.T, t).normalize();
  const N = a.N.clone().lerp(b.N, t).normalize();
  const B = new THREE.Vector3().crossVectors(T, N).normalize();
  return { p: a.p.clone().lerp(b.p, t), T, N, B, s, k: a.k + (b.k - a.k) * t };
};

// Abscisse le long de la voie à l'image f : départ en s0 à la vitesse v0 (m/s), énergie conservée (frottement léger),
// `slow` ralentit le temps (0,3 = ralenti). Calculé pas à pas, mis en cache.
const runCache = new Map<string, number[]>();
export const runS = (path: Path, f: number, s0: number, v0: number, slow = 1): number => {
  const key = `${path.forme}-${path.H}-${path.Hd}-${s0}-${v0}-${slow}`;
  let arr = runCache.get(key);
  if (!arr) { arr = [s0]; runCache.set(key, arr); }
  const y0 = sample(path, s0).p.y;
  const E = v0 * v0 / 2 + 9.81 * y0;
  while (arr.length <= f) {
    const s = arr[arr.length - 1];
    const y = sample(path, s).p.y;
    const v = Math.sqrt(Math.max(0.6, 2 * (E - 9.81 * y)));
    arr.push(Math.min(path.L, s + (v * slow) / 30));
  }
  return arr[Math.max(0, f)];
};

// ---------------------------------------------------------------- matériaux
const bois = () => canvasTex('loop-bois', 256, 256, (g) => {
  g.fillStyle = '#B88A56'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(90,60,30,${0.08 + (i % 5) * 0.03})`; g.fillRect(0, i * 6.4, 256, 2); }
  for (let x = 0; x < 256; x += 64) { g.fillStyle = 'rgba(60,40,20,0.5)'; g.fillRect(x, 0, 3, 256); }
}, [1, 6]);
const boisMat = new Map<string, THREE.MeshStandardMaterial>();
const woodMat = (tint: string) => {
  if (!boisMat.has(tint)) boisMat.set(tint, new THREE.MeshStandardMaterial({ map: bois(), color: tint, roughness: 0.9, side: THREE.DoubleSide }));
  return boisMat.get(tint)!;
};

// ruban le long du tracé : à la distance `off` le long de N, largeur w le long de B
const ribbon = (path: Path, off: number, w: number, s0 = 0, s1 = Infinity) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  let n = 0;
  for (const q of path.pts) {
    if (q.s < s0 || q.s > s1) continue;
    for (const side of [-1, 1]) {
      const v = q.p.clone().addScaledVector(q.N, off).addScaledVector(q.B, (side * w) / 2);
      pos.push(v.x, v.y, v.z); uv.push(side < 0 ? 0 : 1, q.s / 2);
    }
    if (n > 0) { const a = (n - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    n++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const tube = (path: Path, offN: number, offB: number, r: number, s0 = 0, s1 = Infinity) => {
  const v = path.pts.filter((q) => q.s >= s0 && q.s <= s1).map((q) => q.p.clone().addScaledVector(q.N, offN).addScaledVector(q.B, offB));
  const curve = new THREE.CatmullRomCurve3(v);
  return new THREE.TubeGeometry(curve, Math.max(8, v.length * 2), r, 8, false);
};
const basis = (q: PathPt, offN = 0) => {
  const m = new THREE.Matrix4().makeBasis(q.T, q.N, q.B);
  m.setPosition(q.p.clone().addScaledVector(q.N, offN));
  return m;
};

// ---------------------------------------------------------------- la voie
export const RAIL_W = 0.7; // écartement des rails (le long de B)
export const Voie: React.FC<{ path: Path; acier?: boolean; rail?: string; tint?: string; support?: string; portique?: boolean; s0?: number }> = ({ path, acier = false, rail, tint = '#E8C890', support, portique = true, s0 = 0 }) => {
  const geo = useMemo(() => {
    const rails = [-1, 1].map((sd) => tube(path, acier ? 0.06 : 0.05, (sd * RAIL_W) / 2, acier ? 0.065 : 0.045, s0));
    const planche = acier ? null : ribbon(path, -0.02, 1.15, s0);
    const spine = acier ? tube(path, -0.28, 0, 0.17, s0) : null;
    const ties: THREE.Matrix4[] = [];
    for (let s = s0 + 0.2; s < path.L; s += acier ? 0.9 : 0.38) ties.push(basis(sample(path, s), acier ? -0.08 : 0.0));
    return { rails, planche, spine, ties };
  }, [path, acier, s0]);
  const tieGeo = useMemo(() => new THREE.BoxGeometry(acier ? 0.12 : 0.14, acier ? 0.12 : 0.07, acier ? 0.85 : 1.2), [acier]);
  const tieMat = acier ? std(support ?? '#E8E8EC', 0.5, 0.3) : woodMat('#8A6440');
  const tieMesh = useMemo(() => {
    const m = new THREE.InstancedMesh(tieGeo, tieMat, geo.ties.length);
    geo.ties.forEach((mx, i) => m.setMatrixAt(i, mx));
    m.castShadow = true;
    m.instanceMatrix.needsUpdate = true;
    return m;
  }, [geo, tieGeo, tieMat]);
  // poteaux de la rampe et du palier, portique de la boucle
  const posts = useMemo(() => {
    const out: { a: V3; b: V3 }[] = [];
    for (let s = s0 + 0.6; s < path.loopS0 - 0.5; s += acier ? 3.2 : 1.6) {
      const q = sample(path, s);
      if (q.p.y < 0.4) continue;
      for (const sd of acier ? [0] : [-1, 1]) {
        const top = q.p.clone().addScaledVector(q.N, acier ? -0.4 : -0.06).addScaledVector(q.B, sd * 0.5);
        out.push({ a: [top.x, 0, top.z], b: [top.x, top.y, top.z] });
      }
    }
    return out;
  }, [path, acier, s0]);
  const lp = loop2d(path.forme, path.H);
  const xmin = Math.min(...lp.map((p) => p.x)), xmax = Math.max(...lp.map((p) => p.x));
  const mat = acier ? std(support ?? '#E8E8EC', 0.5, 0.3) : woodMat('#9A7048');
  const railMat = std(rail ?? (acier ? '#C83A2A' : '#5A5A62'), 0.35, acier ? 0.3 : 0.7);
  const Post: React.FC<{ a: V3; b: V3; r?: number }> = ({ a, b, r = acier ? 0.16 : 0.11 }) => {
    const h = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] as V3;
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize());
    const e = new THREE.Euler().setFromQuaternion(q);
    return acier
      ? <mesh position={m} rotation={e} material={mat} castShadow><cylinderGeometry args={[r, r * 1.15, h, 10]} /></mesh>
      : <mesh position={m} rotation={e} material={mat} castShadow><boxGeometry args={[r * 2, h, r * 2]} /></mesh>;
  };
  const top = path.H + 0.5;
  const zf = 1.2;
  return (
    <group>
      {geo.rails.map((g, i) => <mesh key={i} geometry={g} material={railMat} castShadow />)}
      {geo.planche && <mesh geometry={geo.planche} material={woodMat(tint)} castShadow receiveShadow />}
      {geo.spine && <mesh geometry={geo.spine} material={std(rail ?? '#C83A2A', 0.4, 0.3)} castShadow />}
      <primitive object={tieMesh} />
      {posts.map((p, i) => <Post key={i} a={p.a} b={p.b} />)}
      {portique && !acier && (
        <group>
          {[xmin - 0.55, xmax + 0.55].map((x) => [-zf, zf].map((z) => <Post key={`${x}${z}`} a={[x, 0, z]} b={[x, top + 0.2, z]} r={0.14} />))}
          {[-zf, zf].map((z) => <Post key={z} a={[xmin - 0.7, top, z]} b={[xmax + 0.7, top, z]} r={0.13} />)}
          {[xmin - 0.55, xmax + 0.55].map((x) => <Post key={x} a={[x, top, -zf]} b={[x, top, zf]} r={0.1} />)}
          {/* croisillons de chaque montant */}
          {[xmin - 0.55, xmax + 0.55].map((x) => [0, 1, 2].map((j) => <Post key={`${x}-${j}`} a={[x, j * (top / 3), -zf]} b={[x, (j + 1) * (top / 3), zf]} r={0.06} />))}
          {/* suspentes vers le sommet de la boucle */}
          {[-0.45, 0.45].map((z) => <Post key={z} a={[0, top, z]} b={[0, path.H + 0.05, z]} r={0.05} />)}
          {/* jambes de force vers les flancs */}
          {[[xmin, path.H * 0.5], [xmax, path.H * 0.5]].map(([x, y], i) => <Post key={i} a={[x + (i ? 0.55 : -0.55), y, 0]} b={[x + (i ? 0.08 : -0.08), y, 0]} r={0.08} />)}
        </group>
      )}
      {acier && (
        <group>
          {/* colonnes extérieures vers les flancs de la boucle */}
          {[xmin, xmax].map((x, i) => {
            const sd = i ? 1 : -1;
            return <group key={i}>
              <Post a={[x + sd * 2.2, 0, 0]} b={[x + sd * 0.25, path.H * 0.5, 0]} />
              <Post a={[x + sd * 2.2, 0, 1.4]} b={[x + sd * 0.25, path.H * 0.5, 0]} />
            </group>;
          })}
        </group>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- wagons
export const SEAT_DN = -0.06; // pieds des passagers sous le plancher (le long de N)
// Marionnette assise dans un wagon : pieds (`at`) et inclinaison (degrés) pour que la tête suive N
export const riderAct = (path: Path, s: number, along: number, side = 0): { at: V3; lean: number } => {
  const q = sample(path, s);
  const p = q.p.clone().addScaledVector(q.T, along).addScaledVector(q.N, SEAT_DN).addScaledVector(q.B, side);
  const lean = (Math.atan2(q.N.x, q.N.y) * 180) / Math.PI;
  return { at: [p.x, p.y, p.z], lean };
};
export const Wagon: React.FC<{ path: Path; s: number; places?: 2 | 4; color?: string; trim?: string }> = ({ path, s, places = 2, color = '#C8302A', trim = '#E8B848' }) => {
  const q = sample(path, s);
  const m = basis(q, 0.12);
  const L = places === 2 ? 1.7 : 1.9, W = places === 2 ? 0.95 : 1.25, Hh = 0.6;
  const p = new THREE.Vector3(), r = new THREE.Quaternion(), sc = new THREE.Vector3();
  m.decompose(p, r, sc);
  return (
    <group position={p} quaternion={r}>
      {/* plancher et caisse ouverte */}
      <mesh position={[0, 0.06, 0]} material={std('#5A3A22')} castShadow><boxGeometry args={[L, 0.1, W]} /></mesh>
      <mesh position={[0, Hh / 2, W / 2]} material={std(color, 0.55)} castShadow><boxGeometry args={[L, Hh, 0.06]} /></mesh>
      <mesh position={[0, Hh / 2, -W / 2]} material={std(color, 0.55)} castShadow><boxGeometry args={[L, Hh, 0.06]} /></mesh>
      <mesh position={[L / 2, Hh / 2 + 0.06, 0]} material={std(color, 0.55)} castShadow><boxGeometry args={[0.08, Hh + 0.12, W]} /></mesh>
      <mesh position={[-L / 2, Hh / 2, 0]} material={std(color, 0.55)} castShadow><boxGeometry args={[0.08, Hh, W]} /></mesh>
      {[W / 2 + 0.035, -W / 2 - 0.035].map((z) => <mesh key={z} position={[0, Hh - 0.05, z]} material={std(trim, 0.4, 0.5)}><boxGeometry args={[L + 0.02, 0.07, 0.02]} /></mesh>)}
      {[W / 2 + 0.035].map((z) => <mesh key={z} position={[0, Hh * 0.45, z]} material={std(trim, 0.4, 0.5)}><boxGeometry args={[L * 0.7, 0.05, 0.02]} /></mesh>)}
      {/* roues */}
      {[-L * 0.32, L * 0.32].map((x) => [-RAIL_W / 2, RAIL_W / 2].map((z) => (
        <mesh key={`${x}${z}`} position={[x, -0.02, z * 1.05]} rotation={[Math.PI / 2, 0, 0]} material={std('#2A2A2E', 0.5, 0.6)}><cylinderGeometry args={[0.1, 0.1, 0.08, 12]} /></mesh>
      )))}
    </group>
  );
};
// Train de 1976 : voitures en fibre de verre à barre de sécurité, la première à l'abscisse s
export const CAR_GAP = 1.75;
export const Train: React.FC<{ path: Path; s: number; n?: number; colors?: string[] }> = ({ path, s, n = 3, colors = ['#F0A030', '#2A9AD0', '#E84A6A'] }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const q = sample(path, s - i * CAR_GAP);
      const m = basis(q, 0.18);
      const p = new THREE.Vector3(), r = new THREE.Quaternion(), sc = new THREE.Vector3();
      m.decompose(p, r, sc);
      const c = colors[i % colors.length];
      return (
        <group key={i} position={p} quaternion={r}>
          <mesh position={[0, 0.08, 0]} material={std('#2A2A30', 0.5, 0.5)} castShadow><boxGeometry args={[1.5, 0.14, 0.9]} /></mesh>
          <mesh position={[0, 0.34, 0.47]} material={std(c, 0.3, 0.1)} castShadow><boxGeometry args={[1.5, 0.5, 0.06]} /></mesh>
          <mesh position={[0, 0.34, -0.47]} material={std(c, 0.3, 0.1)} castShadow><boxGeometry args={[1.5, 0.5, 0.06]} /></mesh>
          <mesh position={[0.72, 0.42, 0]} material={std(c, 0.3, 0.1)} castShadow><boxGeometry args={[0.1, 0.66, 0.96]} /></mesh>
          {i === 0 && <mesh position={[0.82, 0.25, 0]} material={std(c, 0.3, 0.1)} castShadow><sphereGeometry args={[0.32, 16, 10, 0, Math.PI]} /></mesh>}
          {/* barre de sécurité */}
          <mesh position={[0.15, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]} material={std('#D8D8DC', 0.3, 0.8)}><cylinderGeometry args={[0.03, 0.03, 0.9, 8]} /></mesh>
          {[-0.6, 0.6].map((x) => [-RAIL_W / 2, RAIL_W / 2].map((z) => (
            <mesh key={`${x}${z}`} position={[x, -0.04, z * 1.05]} rotation={[Math.PI / 2, 0, 0]} material={std('#3A3A40', 0.5, 0.6)}><cylinderGeometry args={[0.09, 0.09, 0.1, 12]} /></mesh>
          )))}
        </group>
      );
    })}
  </group>
);

// ---------------------------------------------------------------- studio
// Dessin lumineux d'une forme de boucle (dans le plan x-y, base au sol en `at`), `draw` 0 → 1 trace la courbe
export const TubeForme: React.FC<{ forme: Forme; at: V3; H: number; color?: string; draw?: number; r?: number; glow?: number; z?: number }> = ({ forme, at, H, color = '#5AD8FF', draw = 1, r = 0.07, glow = 0.8 }) => {
  const geo = useMemo(() => {
    const lp = loop2d(forme, H);
    const pts = [new THREE.Vector3(lp[0].x - H * 0.45, 0, 0), ...lp.map((p, i) => new THREE.Vector3(p.x, p.y, -0.3 + (0.6 * i) / lp.length)), new THREE.Vector3(lp[lp.length - 1].x + H * 0.45, 0, 0.3)];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, r, 10, false);
  }, [forme, H, r]);
  const n = geo.index ? geo.index.count : 0;
  geo.setDrawRange(0, Math.floor((n * Math.max(0, Math.min(1, draw))) / 6) * 6);
  return (
    <mesh geometry={geo} position={at} castShadow>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.35} toneMapped={false} />
    </mesh>
  );
};
// Cercle osculateur : rayon 1/k au point d'abscisse u (0 → 1) de la boucle seule
export const Osculateur: React.FC<{ forme: Forme; at: V3; H: number; u: number; color?: string }> = ({ forme, at, H, u, color = '#FF5A3A' }) => {
  const lp = loop2d(forme, H);
  const q = lp[Math.max(0, Math.min(lp.length - 1, Math.round(u * (lp.length - 1))))];
  const R = Math.min(30, 1 / Math.max(1e-3, q.k));
  const c: V3 = [at[0] + q.x - q.ty * R, at[1] + q.y + q.tx * R, at[2] + 0.35];
  return (
    <group>
      <mesh position={c}><torusGeometry args={[R, 0.035, 8, 96]} /><meshBasicMaterial color={color} toneMapped={false} transparent opacity={0.9} /></mesh>
      <mesh position={[at[0] + q.x, at[1] + q.y, at[2] + 0.4]}><sphereGeometry args={[0.13, 14, 10]} /><meshBasicMaterial color="#FFFFFF" toneMapped={false} /></mesh>
    </group>
  );
};
export const Volant: React.FC<{ at: V3; rot: number; s?: number; rx?: number }> = ({ at, rot, s = 1, rx = 0 }) => (
  <group position={at} rotation={[rx, 0, 0]} scale={s}>
    <group rotation={[0, 0, rot]}>
      <mesh material={std('#22222A', 0.45)} castShadow><torusGeometry args={[0.36, 0.05, 12, 40]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={std('#C8C8D0', 0.3, 0.6)}><cylinderGeometry args={[0.09, 0.09, 0.08, 16]} /></mesh>
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((a) => <mesh key={a} position={[Math.sin(a) * 0.18, -Math.cos(a) * 0.18, 0]} rotation={[0, 0, a]} material={std('#3A3A44', 0.5)}><boxGeometry args={[0.05, 0.36, 0.03]} /></mesh>)}
      <mesh position={[0, 0.36, 0.03]} material={std('#E8402A', 0.5)}><boxGeometry args={[0.06, 0.08, 0.06]} /></mesh>
    </group>
  </group>
);
const cadranTex = () => canvasTex('loop-cadran', 512, 512, (g) => {
  g.fillStyle = '#F4EEDC'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.lineWidth = 14; g.strokeStyle = '#241726'; g.stroke();
  g.font = '900 64px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i <= 6; i++) {
    const a = -Math.PI * 0.75 + (i / 6) * Math.PI * 1.5;
    g.fillStyle = i >= 5 ? '#E8402A' : '#241726';
    g.fillText(i === 0 ? '0' : `×${i}`, 256 + Math.sin(a) * 175, 256 - Math.cos(a) * 175);
    g.fillRect(256 + Math.sin(a) * 222 - 4, 256 - Math.cos(a) * 222 - 4, 8, 8);
  }
});
// Pèse-personne géant (cadran tourné vers +z), aiguille de 0 à 6 (fois le poids)
export const Balance: React.FC<{ at: V3; v: number }> = ({ at, v }) => {
  const a = -Math.PI * 0.75 + (Math.max(0, Math.min(6.3, v)) / 6) * Math.PI * 1.5;
  return (
    <group position={at}>
      <mesh position={[0, 0.09, 0]} material={std('#E8E8EC', 0.4)} castShadow receiveShadow><boxGeometry args={[1.3, 0.18, 1.1]} /></mesh>
      <mesh position={[0, 0.19, 0]} material={std('#3A3A44', 0.7)}><boxGeometry args={[1.1, 0.02, 0.8]} /></mesh>
      {/* cadran sur un pied, à droite du plateau */}
      <group position={[0.82, 1.0, 0.35]} rotation={[0, -0.3, 0]}>
        <mesh material={std('#C8C8D0', 0.3, 0.5)} position={[0, -0.7, -0.05]}><boxGeometry args={[0.1, 1.0, 0.08]} /></mesh>
        <mesh><circleGeometry args={[0.42, 48]} /><meshStandardMaterial map={cadranTex()} roughness={0.6} /></mesh>
        <group position={[0, 0, 0.02]} rotation={[0, 0, -a]}>
          <mesh position={[0, 0.17, 0]} material={std('#E8402A', 0.5)}><boxGeometry args={[0.03, 0.34, 0.02]} /></mesh>
        </group>
        <mesh position={[0, 0, 0.03]} material={std('#241726', 0.5)}><cylinderGeometry args={[0.04, 0.04, 0.03, 12]} /></mesh>
      </group>
    </group>
  );
};
// Bretelle d'autoroute en clothoïde, posée au sol (vue de haut) : autoroute le long de x, bretelle qui s'en écarte
export const bretellePts = (n = 120): [number, number, number][] => {
  // clothoïde : courbure k = s / A², angle θ = s² / (2A²) ; on va jusqu'à θ = 1,6 rad
  const A = 3.2, Smax = Math.sqrt(2 * 1.6) * A;
  const out: [number, number, number][] = [];
  let x = 0, z = 0;
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * Smax;
    const th = (s * s) / (2 * A * A);
    out.push([x, z, th]);
    const ds = Smax / n;
    x += Math.cos(th) * ds; z -= Math.sin(th) * ds;
  }
  return out;
};
const routeTex = () => canvasTex('loop-route', 64, 256, (g) => {
  g.fillStyle = '#4A4A52'; g.fillRect(0, 0, 64, 256);
  g.fillStyle = '#F4F1EA'; g.fillRect(2, 0, 4, 256); g.fillRect(58, 0, 4, 256);
}, [1, 1]);
export const Bretelle: React.FC<{ at: V3; draw?: number }> = ({ at, draw = 1 }) => {
  const geo = useMemo(() => {
    const pts = bretellePts();
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    pts.forEach(([x, z, th], i) => {
      const nx = -Math.sin(th), nz = -Math.cos(th);
      for (const sd of [-1, 1]) { pos.push(x + nx * sd * 0.45, 0, z + nz * sd * 0.45); uv.push(sd < 0 ? 0 : 1, i / 8); }
      if (i > 0) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, []);
  const n = geo.index ? geo.index.count : 0;
  geo.setDrawRange(0, Math.floor((n * draw) / 6) * 6);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: routeTex(), roughness: 0.9, side: THREE.DoubleSide }), []);
  return (
    <group position={at}>
      {/* autoroute droite */}
      <mesh position={[0, 0.015, 1.0]} rotation={[-Math.PI / 2, 0, 0]} material={std('#4A4A52', 0.9)} receiveShadow><planeGeometry args={[40, 1.6]} /></mesh>
      {[-12, -8, -4, 0, 4, 8, 12].map((x) => <mesh key={x} position={[x, 0.02, 1.0]} rotation={[-Math.PI / 2, 0, 0]} material={std('#F4F1EA', 0.9)}><planeGeometry args={[1.6, 0.08]} /></mesh>)}
      <mesh position={[0, 0.03, 0]} geometry={geo} material={mat} receiveShadow />
    </group>
  );
};
// Table à dessin inclinée avec le plan de la boucle (forme dessinée à l'encre bleue)
const planTex = (forme: Forme) => canvasTex(`loop-plan-${forme}`, 768, 512, (g) => {
  g.fillStyle = '#F2F4F0'; g.fillRect(0, 0, 768, 512);
  g.strokeStyle = 'rgba(80,120,180,0.25)'; g.lineWidth = 2;
  for (let x = 0; x < 768; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y < 512; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(768, y); g.stroke(); }
  const lp = loop2d(forme, 1);
  g.strokeStyle = '#1A4AA8'; g.lineWidth = 9; g.beginPath();
  g.moveTo(384 + (lp[0].x - 0.6) * 380, 470);
  lp.forEach((p) => g.lineTo(384 + p.x * 380, 470 - p.y * 400));
  g.lineTo(384 + (lp[lp.length - 1].x + 0.6) * 380, 470);
  g.stroke();
  g.fillStyle = '#1A4AA8'; g.font = '900 40px Nunito, sans-serif'; g.fillText(forme === 'clotho' ? 'CLOTHOÏDE' : 'BOUCLE', 30, 54);
});
export const Planche: React.FC<{ at: V3; ry?: number; forme?: Forme }> = ({ at, ry = 0, forme = 'clotho' }) => (
  <group position={at} rotation={[0, ry, 0]}>
    {[-0.6, 0.6].map((x) => <mesh key={x} position={[x, 0.45, 0]} material={std('#3A3A44', 0.5, 0.5)} castShadow><boxGeometry args={[0.06, 0.9, 0.06]} /></mesh>)}
    <group position={[0, 1.0, 0]} rotation={[-0.75, 0, 0]}>
      <mesh material={std('#E8E2D0', 0.7)} castShadow><boxGeometry args={[1.5, 1.0, 0.04]} /></mesh>
      <mesh position={[0, 0, 0.025]}><planeGeometry args={[1.38, 0.9]} /><meshStandardMaterial map={planTex(forme)} roughness={0.8} /></mesh>
      <mesh position={[0, -0.47, 0.06]} material={std('#2A2A30', 0.5, 0.5)}><boxGeometry args={[1.5, 0.03, 0.04]} /></mesh>
    </group>
  </group>
);
// Goutte d'eau en volume (pointe en haut), hauteur `h`
export const Goutte: React.FC<{ at: V3; h: number; k?: number; opacity?: number }> = ({ at, h, k = 1, opacity = 0.75 }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40; // 0 = bas, 1 = pointe
      const a = t * Math.PI;
      const r = Math.sin(a) * Math.pow(1 - t, 1.25) * 0.75;
      pts.push(new THREE.Vector2(Math.max(0.0001, r), -Math.cos(a) * 0.5 + 0.5 + t * 0.35));
    }
    return new THREE.LatheGeometry(pts, 40);
  }, []);
  if (k <= 0) return null;
  return (
    <mesh geometry={geo} position={at} scale={[h * k, h * k * 0.75, h * k * 0.5]}>
      <meshStandardMaterial color="#4AB8FF" emissive="#2A88E8" emissiveIntensity={0.35} roughness={0.08} metalness={0.1} transparent opacity={opacity} toneMapped={false} />
    </mesh>
  );
};
