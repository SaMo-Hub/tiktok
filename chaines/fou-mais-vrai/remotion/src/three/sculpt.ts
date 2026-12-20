import * as THREE from 'three';
import { MarchingCubes } from 'three/examples/jsm/objects/MarchingCubes.js';

// Sculpture de formes organiques (dragons, crapauds, cheval…) par champ de distance signée :
// on décrit la forme par des volumes simples fusionnés en douceur (smin) ou creusés (cut),
// puis MarchingCubes en tire une surface lisse. Chaque forme est calculée une seule fois
// par onglet de rendu (cache par nom).

export type V = [number, number, number];
export type SDF = (x: number, y: number, z: number) => number;

const len = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);

// Fusion douce (rayon de raccord k, en mètres)
export const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
export const unite = (k: number, ...ds: number[]) => ds.reduce((a, b) => smin(a, b, k));
// Creusement doux de b dans a
export const cut = (a: number, b: number, k = 0.01) => -smin(-a, b, k);

export const sphere = (x: number, y: number, z: number, c: V, r: number) => len(x - c[0], y - c[1], z - c[2]) - r;

// Ellipsoïde (distance approchée, correcte près de la surface)
export const ellipsoid = (x: number, y: number, z: number, c: V, r: V) => {
  const px = (x - c[0]) / r[0];
  const py = (y - c[1]) / r[1];
  const pz = (z - c[2]) / r[2];
  const k0 = len(px, py, pz);
  const k1 = len(px / r[0], py / r[1], pz / r[2]);
  return k1 === 0 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};

// Capsule effilée : du point a (rayon ra) au point b (rayon rb)
export const cone = (x: number, y: number, z: number, a: V, b: V, ra: number, rb: number) => {
  const pax = x - a[0], pay = y - a[1], paz = z - a[2];
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const bb = bax * bax + bay * bay + baz * baz;
  const h = Math.min(1, Math.max(0, (pax * bax + pay * bay + paz * baz) / bb));
  return len(pax - bax * h, pay - bay * h, paz - baz * h) - (ra + (rb - ra) * h);
};

// Tube effilé le long d'une polyligne
export const tube = (x: number, y: number, z: number, pts: V[], r0: number, r1: number) => {
  let d = Infinity;
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    d = Math.min(d, cone(x, y, z, pts[i], pts[i + 1], r0 + ((r1 - r0) * i) / n, r0 + ((r1 - r0) * (i + 1)) / n));
  }
  return d;
};

// Courbe lissée (Catmull-Rom) échantillonnée, pour les tubes
export const smooth = (ctrl: V[], steps = 6): V[] => {
  const out: V[] = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let k = 0; k < steps; k++) {
      const t = k / steps, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]), f(p0[2], p1[2], p2[2], p3[2])]);
    }
  }
  out.push(ctrl[ctrl.length - 1]);
  return out;
};

// Petit relief (écailles, pustules) ajouté près de la surface
export const bumps = (x: number, y: number, z: number, size: number, depth: number) =>
  depth * Math.sin(x / size) * Math.sin(y / size * 1.13) * Math.sin(z / size * 0.91);

const cache = new Map<string, THREE.BufferGeometry>();

// Maillage d'une forme : cube centré en `center`, demi-côté `half` (mètres), résolution `res`
export const sculptGeometry = (key: string, sdf: SDF, half: number, center: V = [0, 0, 0], res = 96): THREE.BufferGeometry => {
  const hit = cache.get(key);
  if (hit) return hit;
  const mc = new MarchingCubes(res, new THREE.MeshBasicMaterial(), false, false, 600000);
  mc.isolation = 0;
  const field = mc.field as Float32Array;
  const h = res / 2;
  for (let k = 0; k < res; k++) {
    const z = center[2] + ((k - h) / h) * half;
    for (let j = 0; j < res; j++) {
      const y = center[1] + ((j - h) / h) * half;
      for (let i = 0; i < res; i++) {
        const x = center[0] + ((i - h) / h) * half;
        // positif à l'intérieur, borné pour des normales propres
        field[i + j * res + k * res * res] = Math.max(-1, Math.min(1, (-sdf(x, y, z) / half) * res * 0.25));
      }
    }
  }
  mc.update();
  const n = mc.count;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute((mc.geometry.getAttribute('position').array as Float32Array).slice(0, n * 3), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute((mc.geometry.getAttribute('normal').array as Float32Array).slice(0, n * 3), 3));
  // l'échelle est uniforme : les normales du champ restent justes
  geo.scale(half, half, half);
  geo.translate(center[0], center[1], center[2]);
  mc.geometry.dispose();
  addBoxUV(geo, 6);
  cache.set(key, geo);
  return geo;
};

// Coordonnées de texture par projection sur l'axe dominant de la normale (écailles, patine)
export const addBoxUV = (geo: THREE.BufferGeometry, density: number) => {
  const pos = geo.getAttribute('position');
  const nor = geo.getAttribute('normal');
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i));
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const [u, v] = nx >= ny && nx >= nz ? [z, y] : ny >= nz ? [x, z] : [x, y];
    uv[i * 2] = u * density;
    uv[i * 2 + 1] = v * density;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
};
