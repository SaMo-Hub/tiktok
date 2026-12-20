// Ouvrière de chantier low-poly : notre propre personnage, pas une copie des vidéos de référence.
//   cheveux lavande, frange balayée et queue de cheval qui sort du casque ; casque blanc à pastille orange ;
//   veste « bleu de travail » cintrée, manches retroussées, bandes réfléchissantes, crayon dans la poche ;
//   pantalon anthracite à poches, genouillères, gants et lacets orange ; taches de rousseur et pansement.
// Volumes lissés (ombrage doux, silhouette encore polygonale) et textures pixel peintes en code.
// Pièces rigides articulées (pas de peau) ; géométries et matériaux partagés au niveau du module.
import React from "react";
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {Expr, goutte, speckle, tex} from "./tex";

type V3 = [number, number, number];
const V = THREE.Vector3;
type Vec = THREE.Vector3;

// ------------------------------------------------------------------ outils de géométrie
/** Maillage d'anneaux : chaque anneau a n + 1 points (le dernier double le premier, pour la couture des UV). */
const anneaux = (rings: Vec[][], vs: number[], bas?: Vec, haut?: Vec) => {
  const n = rings[0].length - 1;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  rings.forEach((r, j) => r.forEach((p, i) => (pos.push(p.x, p.y, p.z), uv.push(i / n, vs[j]))));
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  if (bas) {
    const k = pos.length / 3;
    pos.push(bas.x, bas.y, bas.z), uv.push(0.5, 0);
    for (let i = 0; i < n; i++) idx.push(i + 1, i, k);
  }
  if (haut) {
    const k = pos.length / 3, o = (rings.length - 1) * (n + 1);
    pos.push(haut.x, haut.y, haut.z), uv.push(0.5, 1);
    for (let i = 0; i < n; i++) idx.push(o + i, o + i + 1, k);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // couture lisse : moyenne des normales des deux points confondus
  const no = g.attributes.normal;
  for (let j = 0; j < rings.length; j++) {
    const a = j * (n + 1), b = a + n;
    const x = no.getX(a) + no.getX(b), y = no.getY(a) + no.getY(b), z = no.getZ(a) + no.getZ(b), l = Math.hypot(x, y, z) || 1;
    no.setXYZ(a, x / l, y / l, z / l);
    no.setXYZ(b, x / l, y / l, z / l);
  }
  return g;
};

/** Section elliptique : demi-largeur rx, profondeur avant zf et arrière zb, centre décalé (ox, oz). */
type Sec = {y: number; rx: number; zf: number; zb?: number; ox?: number; oz?: number};
/** Volume à sections elliptiques le long de y ; u = 0,5 devant, v = 0 en bas → 1 en haut. */
const loft = (secs: Sec[], n = 14) => {
  const s = [...secs].sort((a, b) => a.y - b.y);
  const y0 = s[0].y, y1 = s[s.length - 1].y;
  const rings = s.map((q) =>
    Array.from({length: n + 1}, (_, i) => {
      const a = (i / n - 0.5) * 2 * Math.PI, cz = Math.cos(a);
      return new V((q.ox ?? 0) + Math.sin(a) * q.rx, q.y, (q.oz ?? 0) + cz * (cz > 0 ? q.zf : q.zb ?? q.zf));
    }),
  );
  const c = (q: Sec) => new V(q.ox ?? 0, q.y, q.oz ?? 0);
  return anneaux(rings, s.map((q) => (q.y - y0) / (y1 - y0)), c(s[0]), c(s[s.length - 1]));
};

/** Gélule qui pend depuis son sommet (doigts). */
const doigt = (r: number, l: number) => {
  const g = new THREE.CapsuleGeometry(r, l, 3, 6);
  g.translate(0, -l / 2, 0);
  return g;
};

// ------------------------------------------------------------------ tête
/** Pivot de la tête (haut du cou), dans le repère du torse ; centre de la tête 0,12 au-dessus. */
const TETE_PIVOT = 0.575;
const TETE_LX = 0.094, TETE_LY = 0.12, TETE_LZ = 0.104;
/** Visage projeté de face : 0,20 × 0,26 m ↔ texture 96 × 124 (texels carrés). */
const FACE_W = 0.2, FACE_H = 0.26, TW = 96, TH = 124;

const TETE = (() => {
  const g = new THREE.SphereGeometry(1, 20, 16);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * TETE_LX, y = p.getY(i) * TETE_LY, z = p.getZ(i) * TETE_LZ;
    if (y < 0) {
      // mâchoire fine et menton pointu, un peu avancé
      const k = (-y / TETE_LY) ** 1.8;
      x *= 1 - 0.42 * k;
      z *= 1 - (z > 0 ? 0.2 : 0.35) * k;
      if (z > 0) z += 0.012 * k * k;
      y *= 1 - 0.1 * k;
    }
    if (z < 0) z *= 1.06; // crâne un peu plus profond à l'arrière
    if (z > 0 && Math.abs(y) < TETE_LY * 0.6) z *= 0.95; // visage plus plat
    p.setXYZ(i, x, y + 0.12, z);
    const devant = z > -0.015;
    uv.setXY(i, devant ? THREE.MathUtils.clamp(0.5 + x / FACE_W, 0.001, 0.999) : x >= 0 ? 0.999 : 0.001, 0.5 + y / FACE_H);
  }
  g.computeVertexNormals();
  return g;
})();

// ------------------------------------------------------------------ cheveux : mèches posées sur un ellipsoïde
const HC = new V(0, 0.126, -0.004), HE = new V(0.105, 0.134, 0.117);
const gradient = (p: Vec) => new V((p.x - HC.x) / HE.x ** 2, (p.y - HC.y) / HE.y ** 2, (p.z - HC.z) / HE.z ** 2).normalize();
/** Repousse un point hors de l'ellipsoïde des cheveux (agrandi de `marge`). */
const dehors = (p: Vec, marge: number) => {
  const q = p.clone().sub(HC);
  const k = Math.hypot(q.x / (HE.x * marge), q.y / (HE.y * marge), q.z / (HE.z * marge));
  if (k < 1) p.copy(HC).addScaledVector(q, 1 / k);
  return p;
};

/** Mèche : base à l'azimut th (0 devant, + vers la gauche du perso) et à l'élévation ph sur l'ellipsoïde. */
type Meche = {th: number; ph: number; l: number; w: number; d?: number; ecart?: number; boucle?: number; derive?: number};

/** Tube à section en losange aplati, le long d'un chemin, posé « à plat » selon les normales données. */
const ruban = (pts: Vec[], nors: Vec[], w: (s: number) => number, d: (s: number) => number) => {
  const K = pts.length - 1;
  const rings = pts.map((p, k) => {
    const t = pts[Math.min(k + 1, K)].clone().sub(pts[Math.max(k - 1, 0)]).normalize();
    const n = nors[k].clone().addScaledVector(t, -nors[k].dot(t)).normalize();
    const s = new V().crossVectors(t, n).normalize();
    const ww = w(k / K), dd = d(k / K);
    const r = [n.clone().multiplyScalar(dd), s.clone().multiplyScalar(ww), n.clone().multiplyScalar(-0.3 * dd), s.clone().multiplyScalar(-ww)];
    return [...r, r[0].clone()].map((o) => o.add(p));
  });
  return anneaux(rings, pts.map((_, k) => k / K), undefined, undefined);
};

const mecheGeo = (m: Meche) => {
  const K = 10, pas = m.l / K;
  const base = new V(
    HC.x + HE.x * Math.cos(m.ph) * Math.sin(m.th),
    HC.y + HE.y * Math.sin(m.ph),
    HC.z + HE.z * Math.cos(m.ph) * Math.cos(m.th),
  );
  const bas = new V(0, -1, 0);
  let n = gradient(base);
  let dir = bas.clone().addScaledVector(n, -n.dot(bas)).normalize();
  const p = base.clone().addScaledVector(n, -0.004);
  const pts = [p.clone()], nors = [n.clone()];
  for (let k = 1; k <= K; k++) {
    const s = k / K;
    const cote = new V().crossVectors(dir, n).normalize();
    dir.lerp(bas, 0.22)
      .addScaledVector(n, (m.ecart ?? 0) * 0.35 + (s > 0.6 ? (m.boucle ?? 0) : 0))
      .addScaledVector(cote, (m.derive ?? 0) * 0.3 * (1 - s))
      .normalize();
    const prev = p.clone();
    p.addScaledVector(dir, pas);
    dehors(p, 1 + 0.03 * s);
    dir = p.clone().sub(prev).normalize();
    // sous l'équateur, la mèche pend : sa « face » regarde vers l'extérieur, à l'horizontale
    const g = gradient(p);
    if (p.y < HC.y) g.y *= 0.25;
    if (g.lengthSq() > 1e-6) n = g.normalize();
    pts.push(p.clone());
    nors.push(n.clone());
  }
  const d0 = m.d ?? m.w * 0.5;
  return ruban(pts, nors, (s) => m.w * Math.min(1, 0.75 + 1.4 * s) * (1 - s) ** 0.85, (s) => d0 * (1 - 0.6 * s));
};

const FRANGE: Meche[] = [
  {th: -0.6, ph: 0.6, l: 0.08, w: 0.042, derive: -0.4},
  {th: -0.3, ph: 0.67, l: 0.105, w: 0.05, derive: -0.8},
  {th: 0.0, ph: 0.7, l: 0.115, w: 0.052, derive: -0.8},
  {th: 0.3, ph: 0.67, l: 0.1, w: 0.05, derive: -0.6},
  {th: 0.6, ph: 0.6, l: 0.082, w: 0.042, derive: -0.3},
];
const COTES: Meche[] = [-1, 1].flatMap((s) => [
  {th: s * 0.88, ph: 0.55, l: 0.17, w: 0.042, boucle: 0.04 * s},
  {th: s * 1.2, ph: 0.48, l: 0.19, w: 0.05, ecart: 0.03},
  {th: s * 1.55, ph: 0.42, l: 0.15, w: 0.055, ecart: 0.04},
]);
const NUQUE: Meche[] = Array.from({length: 7}, (_, i) => {
  const th = Math.PI + (i - 3) * 0.4;
  return {th, ph: 0.4, l: 0.12 + 0.02 * Math.cos(i * 2.1), w: 0.065, ecart: 0.03, boucle: -0.04};
});

const CHEVEUX = (() => {
  const calotte = new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6);
  calotte.scale(HE.x * 0.99, HE.y * 0.99, HE.z * 0.99);
  calotte.rotateX(-0.55); // ouverture tournée vers le visage
  calotte.translate(HC.x, HC.y, HC.z);
  return mergeGeometries([calotte, ...[...FRANGE, ...COTES, ...NUQUE].map(mecheGeo)].map((g) => (g.index ? g.toNonIndexed() : g)));
})();
CHEVEUX.computeVertexNormals();

/** Queue de cheval : six mèches qui partent de l'élastique et tombent dans le dos (repère : l'élastique). */
const QUEUE = (() => {
  const geos = Array.from({length: 6}, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    const o = new V(Math.cos(a) * 0.012, Math.sin(a) * 0.012, 0);
    const pts: Vec[] = [], nors: Vec[] = [];
    const dir = new V(Math.cos(a) * 0.3, -0.7, -1).normalize();
    const p = o.clone();
    for (let k = 0; k <= 10; k++) {
      pts.push(p.clone());
      nors.push(new V(Math.cos(a), Math.sin(a) * 0.3, -0.6).normalize());
      dir.lerp(new V(Math.cos(a) * 0.12, -1, -0.15), 0.32).normalize();
      p.addScaledVector(dir, 0.027 + 0.002 * Math.cos(i * 1.7));
    }
    return ruban(pts, nors, (s) => 0.036 * Math.min(1, 0.8 + 1.2 * s) * (1 - s) ** 0.8, (s) => 0.02 * (1 - 0.5 * s));
  });
  const g = mergeGeometries(geos.map((x) => x.toNonIndexed()));
  g.computeVertexNormals();
  return g;
})();

// ------------------------------------------------------------------ casque
const CASQUE = {
  dome: (() => {
    const g = new THREE.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(0.123, 0.11, 0.136);
    return g;
  })(),
  nervure: (() => {
    const g = new THREE.SphereGeometry(1, 8, 7, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(0.024, 0.12, 0.146);
    return g;
  })(),
  /** Bord : étroit sur les côtés, visière en avant, légèrement tombant. */
  bord: (() => {
    const n = 28, RX = 0.122, RZ = 0.134;
    const ring = (dehorsK: number, dy: number) =>
      Array.from({length: n + 1}, (_, i) => {
        const a = (i / n) * Math.PI * 2, avant = Math.max(0, Math.cos(a)) ** 2;
        const w = dehorsK * (0.012 + 0.05 * avant);
        return new V(Math.sin(a) * (RX + w), dy - dehorsK * (0.004 + 0.012 * avant), Math.cos(a) * (RZ + w));
      });
    return anneaux([ring(0, 0.004), ring(1, 0.004), ring(1, -0.006), ring(0, -0.006)], [0, 0.33, 0.66, 1]);
  })(),
  pastille: new THREE.CircleGeometry(0.021, 16),
};
// pastille posée sur le dôme, côté gauche du front
const PASTILLE_POS = new V(0.058, 0.045, 0.0);
PASTILLE_POS.z = 0.136 * Math.sqrt(1 - (PASTILLE_POS.x / 0.123) ** 2 - (PASTILLE_POS.y / 0.11) ** 2) + 0.002;
const PASTILLE_ROT = new THREE.Euler().setFromQuaternion(
  new THREE.Quaternion().setFromUnitVectors(new V(0, 0, 1), new V(PASTILLE_POS.x / 0.123 ** 2, PASTILLE_POS.y / 0.11 ** 2, PASTILLE_POS.z / 0.136 ** 2).normalize()),
);

// ------------------------------------------------------------------ corps (repère : hanche pour le bassin, torse sinon)
const G = {
  tete: TETE,
  cou: new THREE.CylinderGeometry(0.029, 0.034, 0.13, 10),
  bassin: loft([
    {y: -0.135, rx: 0.045, zf: 0.04},
    {y: -0.11, rx: 0.115, zf: 0.068, zb: 0.088},
    {y: -0.06, rx: 0.15, zf: 0.08, zb: 0.102, oz: -0.004},
    {y: 0, rx: 0.152, zf: 0.087, zb: 0.098},
    {y: 0.05, rx: 0.142, zf: 0.083, zb: 0.088},
    {y: 0.1, rx: 0.128, zf: 0.077, zb: 0.077},
  ]),
  ceinture: loft([
    {y: 0.035, rx: 0.147, zf: 0.089, zb: 0.094},
    {y: 0.07, rx: 0.145, zf: 0.088, zb: 0.092},
  ], 16),
  veste: loft([
    {y: 0.07, rx: 0.14, zf: 0.09, zb: 0.092},
    {y: 0.1, rx: 0.13, zf: 0.082, zb: 0.083},
    {y: 0.16, rx: 0.118, zf: 0.076, zb: 0.072},
    {y: 0.22, rx: 0.133, zf: 0.087, zb: 0.075},
    {y: 0.29, rx: 0.145, zf: 0.104, zb: 0.081, oz: 0.003},
    {y: 0.35, rx: 0.152, zf: 0.103, zb: 0.084},
    {y: 0.41, rx: 0.155, zf: 0.088, zb: 0.084},
    {y: 0.45, rx: 0.152, zf: 0.077, zb: 0.079},
    {y: 0.495, rx: 0.13, zf: 0.066, zb: 0.07},
    {y: 0.525, rx: 0.068, zf: 0.052, zb: 0.054},
    {y: 0.565, rx: 0.05, zf: 0.043, zb: 0.045},
  ], 18),
  // bras (repère : épaule), manche de veste retroussée au coude
  epaule: new THREE.SphereGeometry(0.05, 14, 10),
  manche: loft([
    {y: -0.005, rx: 0.03, zf: 0.03},
    {y: -0.02, rx: 0.049, zf: 0.048},
    {y: -0.08, rx: 0.05, zf: 0.048},
    {y: -0.2, rx: 0.044, zf: 0.043},
    {y: -0.25, rx: 0.043, zf: 0.042},
  ], 12),
  retrousse: loft([
    {y: -0.228, rx: 0.046, zf: 0.045},
    {y: -0.24, rx: 0.054, zf: 0.053},
    {y: -0.285, rx: 0.055, zf: 0.054},
    {y: -0.3, rx: 0.046, zf: 0.045},
  ], 12),
  avantBras: loft([
    {y: 0.02, rx: 0.032, zf: 0.032},
    {y: 0, rx: 0.039, zf: 0.037},
    {y: -0.08, rx: 0.037, zf: 0.034},
    {y: -0.19, rx: 0.029, zf: 0.027},
    {y: -0.22, rx: 0.028, zf: 0.026},
  ], 10),
  manchette: loft([
    {y: -0.19, rx: 0.033, zf: 0.031},
    {y: -0.2, rx: 0.037, zf: 0.035},
    {y: -0.25, rx: 0.041, zf: 0.039},
    {y: -0.258, rx: 0.036, zf: 0.034},
  ], 10),
  // main gantée (repère : poignet), paume tournée vers la cuisse : large en z, fine en x
  paume: loft([
    {y: 0.005, rx: 0.019, zf: 0.028},
    {y: -0.025, rx: 0.022, zf: 0.038},
    {y: -0.06, rx: 0.019, zf: 0.039},
    {y: -0.072, rx: 0.013, zf: 0.033},
  ], 10),
  doigts: [0.042, 0.05, 0.047, 0.038].map((l) => doigt(0.0088, l)),
  pouce: doigt(0.0098, 0.034),
  // jambes (repère : hanche puis genou)
  cuisse: loft([
    {y: 0.05, rx: 0.055, zf: 0.055},
    {y: 0.02, rx: 0.084, zf: 0.084},
    {y: -0.06, rx: 0.087, zf: 0.087, zb: 0.092},
    {y: -0.18, rx: 0.077, zf: 0.077, zb: 0.08},
    {y: -0.3, rx: 0.064, zf: 0.064},
    {y: -0.4, rx: 0.055, zf: 0.056},
    {y: -0.43, rx: 0.045, zf: 0.045},
  ], 14),
  poche: new THREE.BoxGeometry(0.016, 0.085, 0.072),
  rabat: new THREE.BoxGeometry(0.02, 0.022, 0.078),
  genou: new THREE.SphereGeometry(0.054, 12, 8),
  genouillere: (() => {
    const g = new THREE.SphereGeometry(1, 12, 8, -Math.PI / 2, Math.PI);
    g.scale(0.054, 0.066, 0.03);
    return g;
  })(),
  sangle: new THREE.CylinderGeometry(0.058, 0.058, 0.014, 14, 1, true),
  tibia: loft([
    {y: 0.03, rx: 0.048, zf: 0.048},
    {y: 0, rx: 0.053, zf: 0.053},
    {y: -0.08, rx: 0.051, zf: 0.045, zb: 0.06, oz: -0.004},
    {y: -0.2, rx: 0.045, zf: 0.042, zb: 0.05},
    {y: -0.3, rx: 0.04, zf: 0.04},
    {y: -0.36, rx: 0.039, zf: 0.039},
  ], 12),
  // chaussure (repère : cheville, sol à −0,07)
  tige: loft([
    {y: -0.05, rx: 0.046, zf: 0.05},
    {y: 0.09, rx: 0.049, zf: 0.051},
    {y: 0.1, rx: 0.053, zf: 0.055},
    {y: 0.115, rx: 0.052, zf: 0.054},
  ], 12),
  pied: (() => {
    // section le long de z (talon → pointe) : après rotation, zf part vers le bas, zb vers le haut
    const g = loft([
      {y: -0.065, rx: 0.04, zf: 0.03, zb: 0.03, oz: 0.035},
      {y: -0.045, rx: 0.046, zf: 0.035, zb: 0.045, oz: 0.035},
      {y: 0.02, rx: 0.048, zf: 0.04, zb: 0.04, oz: 0.03},
      {y: 0.09, rx: 0.047, zf: 0.033, zb: 0.026, oz: 0.037},
      {y: 0.135, rx: 0.039, zf: 0.026, zb: 0.016, oz: 0.044},
      {y: 0.158, rx: 0.022, zf: 0.018, zb: 0.008, oz: 0.052},
    ], 12);
    g.rotateX(Math.PI / 2);
    return g;
  })(),
  semelle: (() => {
    const g = loft([
      {y: -0.07, rx: 0.043, zf: 0.009, oz: 0.065},
      {y: -0.05, rx: 0.05, zf: 0.009, oz: 0.065},
      {y: 0.09, rx: 0.052, zf: 0.009, oz: 0.065},
      {y: 0.14, rx: 0.044, zf: 0.009, oz: 0.065},
      {y: 0.166, rx: 0.024, zf: 0.009, oz: 0.065},
    ], 12);
    g.rotateX(Math.PI / 2);
    return g;
  })(),
  // accessoires
  boucle: new THREE.BoxGeometry(0.036, 0.03, 0.01),
  metre: new THREE.BoxGeometry(0.026, 0.052, 0.052),
  metreFace: new THREE.CylinderGeometry(0.016, 0.016, 0.004, 12),
  crayon: new THREE.CylinderGeometry(0.0055, 0.0055, 0.075, 6),
  gomme: new THREE.CylinderGeometry(0.0058, 0.0058, 0.012, 6),
  elastique: new THREE.TorusGeometry(0.017, 0.007, 6, 12),
  goutte: new THREE.PlaneGeometry(0.045, 0.068),
};

// ------------------------------------------------------------------ couleurs et textures du personnage
const C = {
  peau: "#f7d4b8", peauOmbre: "#eab899",
  cheveux: "#9a84dc", cheveuxSombre: "#6e5ab2", cheveuxClair: "#c9baf6", cheveuxRacine: "#5d4b9c",
  bleu: "#2f5fc4", bleuSombre: "#244c9e", bleuClair: "#3d6fd6",
  refl: "#e8edf1", reflOmbre: "#a9b4bc",
  orange: "#ff7a1f", orangeSombre: "#e0620e", orangeClair: "#ff9445",
  anthracite: "#4a4f5c", anthraciteSombre: "#3c414c", anthraciteClair: "#575d6b",
  cuir: "#3a3431", cuirClair: "#4a423e", gomme: "#c08d57",
  blanc: "#eeece6",
};
type Ctx = CanvasRenderingContext2D;
const px = (c: Ctx, x: number, y: number, w: number, h: number, col: string) => {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
};
type Pix = (x: number, y: number) => boolean;
/** Peint chaque pixel dont le centre vérifie f (formes nettes, sans anticrénelage). */
const remplir = (c: Ctx, f: Pix, col: string, x0 = 0, y0 = 0, x1 = TW, y1 = TH) => {
  c.fillStyle = col;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (f(x + 0.5, y + 0.5)) c.fillRect(x, y, 1, 1);
};
const ell = (cx: number, cy: number, rx: number, ry: number): Pix => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const etoffe = (cols: string[], wts = [70, 18, 12]) => (c: Ctx, r: () => number, w: number, h: number) => speckle(c, r, w, h, cols, wts);

/** Expressions, clignement, et bouche ouverte (« -o ») pour parler. */
type Visage = Expr | "cligne" | "normal-o" | "gene-o";
const OEIL_Y = 66;

const visage = (e: Visage) => tex(`visage3-${e}`, TW, TH, (c) => {
  // yeux : ceux de l'expression ; bouche : ouverte pour les variantes « -o »
  const ex = e.endsWith("-o") ? e.slice(0, -2) : e;
  px(c, 0, 0, TW, TH, C.peau);
  const CILS = "#1c1424";
  const oeil = (cx: number, o: number) => {
    const cy = OEIL_Y;
    const ix = cx + (ex === "gene" ? 2.5 * o : 0);
    if (ex === "content" || ex === "cligne") {
      // fermé : ∩ content, ‿ cligné
      const f: Pix = ex === "content"
        ? (x, y) => Math.abs(x - cx) < 7.5 && Math.abs(y - (cy + 3 - 5 * (1 - ((x - cx) / 7.5) ** 2))) < 1.2
        : (x, y) => Math.abs(x - cx) < 8 && Math.abs(y - (cy + 1 + 2 * (1 - ((x - cx) / 8) ** 2))) < 1.2;
      remplir(c, f, CILS, cx - 9, cy - 6, cx + 9, cy + 6);
      px(c, o > 0 ? cx + 7 : cx - 9, cy - (ex === "content" ? 1 : 0), 2, 2, CILS);
      return;
    }
    const haut = ex === "surpris" ? cy - 9 : ex === "gene" ? cy - 2 : cy - 6;
    const ry = ex === "surpris" ? 8.5 : 7.2;
    // paupière : courbe du cil supérieur (plus basse aux coins)
    const lid = (x: number) => haut + 3.2 * ((x - cx) / 8.5) ** 2;
    const blanc: Pix = (x, y) => ell(cx, cy + 0.5, 7.6, ry)(x, y) && y > lid(x) + 1;
    remplir(c, blanc, "#fdfaf6", cx - 9, cy - 12, cx + 9, cy + 10);
    remplir(c, (x, y) => blanc(x, y) && y < lid(x) + 3, "#d9d0ea", cx - 9, cy - 12, cx + 9, cy + 10);
    // iris dégradé, cerclé de sombre
    const irx = ex === "surpris" ? 3.8 : 5.2, iry = ex === "surpris" ? 4.8 : 6.5;
    const iris: Pix = (x, y) => blanc(x, y) && ell(ix, cy + 1, irx, iry)(x, y);
    remplir(c, (x, y) => iris(x, y) && y < cy - 1.5, "#1e3842", cx - 9, cy - 12, cx + 9, cy + 10);
    remplir(c, (x, y) => iris(x, y) && y >= cy - 1.5 && y < cy + 3, "#22807e", cx - 9, cy - 12, cx + 9, cy + 10);
    remplir(c, (x, y) => iris(x, y) && y >= cy + 3, "#5ccdb2", cx - 9, cy - 12, cx + 9, cy + 10);
    remplir(c, (x, y) => iris(x, y) && !ell(ix, cy + 1, irx - 1, iry - 1)(x, y), "#163038", cx - 9, cy - 12, cx + 9, cy + 10);
    remplir(c, (x, y) => blanc(x, y) && ell(ix, cy + 0.5, ex === "surpris" ? 1.4 : 2.2, ex === "surpris" ? 2 : 3)(x, y), "#0d1a20", cx - 9, cy - 12, cx + 9, cy + 10);
    // reflets
    const hy = Math.max(Math.ceil(lid(ix - 3)) + 2, cy - 4);
    px(c, Math.round(ix - 3.5), hy, 3, 3, "#ffffff");
    px(c, Math.round(ix + 1.5), cy + 4, 2, 1, "#ffffff");
    // cil supérieur épais, aile vers l'extérieur
    remplir(c, (x, y) => Math.abs(x - cx) <= 8.6 && y > lid(x) - 2.2 && y <= lid(x) + 1 - (Math.abs(x - cx) > 7 ? 1 : 0), CILS, cx - 10, cy - 14, cx + 10, cy + 4);
    const ext = (dx: number, dy: number, w = 2, h = 2) => px(c, Math.round(cx + o * dx - (o < 0 ? w - 1 : 0)), Math.round(haut + dy), w, h, CILS);
    ext(8, 0, 2, 3);
    ext(10, -1);
    ext(11.5, -2.5, 2, 1);
    // pli de paupière et cil inférieur (moitié extérieure)
    remplir(c, (x, y) => (x - cx) * o > -3 && Math.abs(x - cx) < 8 && Math.abs(y - (lid(x) - 4)) < 0.6, "#dba08b", cx - 10, cy - 16, cx + 10, cy);
    remplir(c, (x, y) => (x - cx) * o > 0 && (x - cx) * o < 7.5 && Math.abs(y - (cy + ry - 0.3 - 0.06 * ((x - cx) * o) ** 2)) < 0.55, "#7a4f5c", cx - 9, cy, cx + 9, cy + 12);
    // sourcil fin
    const sy = ex === "surpris" ? cy - 19 : ex === "gene" ? cy - 15 : cy - 16;
    const pente = ex === "gene" ? -0.28 * o : 0; // inquiet : relevé côté intérieur
    remplir(c, (x, y) => Math.abs(x - cx + 0.5 * o) < 7 && Math.abs(y - (sy + pente * (x - cx) + 0.06 * (x - cx) ** 2)) < 0.8, "#6a55ad", cx - 9, cy - 26, cx + 9, cy - 8);
  };
  oeil(30, -1);
  oeil(66, 1);
  // rougeurs hachurées
  const rouge = ex === "gene" ? "#ef8e90" : "#f4a9a2";
  for (const cx of [25, 71]) remplir(c, (x, y) => ell(cx, 80, 7.5, 2.8)(x, y) && (Math.floor(x) + Math.floor(y)) % (ex === "gene" ? 2 : 3) === 0, rouge, cx - 9, 76, cx + 9, 84);
  // taches de rousseur
  for (const [x, y] of [[36, 78], [39, 80], [42, 78], [54, 78], [57, 80], [60, 78], [33, 81], [63, 81]]) px(c, x, y, 1, 1, "#d49478");
  // nez
  px(c, 48, 84, 1, 1, "#e3a487");
  px(c, 49, 85, 1, 1, "#e9b092");
  // pansement sur la joue gauche (à droite de l'image)
  const ca = Math.cos(0.5), sa = Math.sin(0.5);
  const pan = (lu: number, lv: number): Pix => (x, y) => {
    const dx = x - 73, dy = y - 89, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
    return Math.abs(u) < lu && Math.abs(v) < lv;
  };
  remplir(c, pan(7, 2.6), "#d6ad78", 60, 78, 86, 100);
  remplir(c, pan(6.2, 1.8), "#f3d8ab", 60, 78, 86, 100);
  remplir(c, pan(2.2, 1.6), "#e6bf8b", 60, 78, 86, 100);
  // bouche
  const B = 48, BY = 95;
  if (e === "normal" || e === "cligne") {
    px(c, B - 3, BY, 7, 1, "#a44a56");
    px(c, B - 4, BY - 1, 1, 1, "#a44a56");
    px(c, B + 4, BY - 1, 1, 1, "#a44a56");
  }
  if (e === "surpris") {
    remplir(c, ell(B + 0.5, BY + 0.5, 2.6, 3.4), "#5a1f2a");
    remplir(c, ell(B + 0.5, BY + 2.4, 1.6, 1.2), "#d0606e");
  }
  if (e === "content") {
    const sourire: Pix = (x, y) => Math.abs(x - B - 0.5) < 6 && y > BY - 2 && y < BY - 2 + 6 * Math.sqrt(Math.max(0, 1 - ((x - B - 0.5) / 6) ** 2));
    remplir(c, sourire, "#5a1f2a");
    remplir(c, (x, y) => sourire(x, y) && y > BY + 1.5, "#e2717f");
    remplir(c, (x, y) => sourire(x, y) && y < BY - 1, "#fdfaf6");
  }
  if (e === "normal-o") {
    remplir(c, ell(B + 0.5, BY + 0.5, 3.2, 2.4), "#5a1f2a");
    remplir(c, ell(B + 0.5, BY + 2, 2, 1), "#d0606e");
  }
  if (e === "gene-o") {
    remplir(c, ell(B + 0.5, BY + 0.5, 2.4, 1.7), "#5a1f2a");
    px(c, B - 4, BY, 2, 1, "#8a3d48");
    px(c, B + 4, BY, 2, 1, "#8a3d48");
  }
  if (e === "gene") [[-5, 0], [-4, -1], [-3, -1], [-2, 0], [-1, 0], [0, -1], [1, -1], [2, 0], [3, 0], [4, -1]].forEach(([dx, dy]) => px(c, B + dx, BY + dy, 1, 1, "#8a3d48"));
});

const T = {
  peau: () => tex("peau3", 16, 16, etoffe([C.peau, "#f2ccae", "#f9dbc3"], [80, 12, 8])),
  cou: () => tex("cou3", 16, 16, (c, r, w, h) => {
    speckle(c, r, w, h, [C.peau, "#f2ccae"], [85, 15]);
    px(c, 0, 0, 16, 4, C.peauOmbre); // ombre sous le menton
  }),
  cheveux: () => tex("cheveux4", 16, 32, (c) => {
    // v = 0 (racine) en bas de l'image : racine sombre, reflet en anneau, pointe un peu plus sombre
    for (let y = 0; y < 32; y++)
      for (let x = 0; x < 16; x++) {
        let col = y >= 29 ? C.cheveuxRacine : y >= 19 && y <= 20 ? C.cheveuxClair : y < 3 ? C.cheveuxSombre : C.cheveux;
        if (x % 4 === 0 && y < 29) col = C.cheveuxSombre; // arêtes de la mèche
        px(c, x, y, 1, 1, col);
      }
  }),
  casque: () => tex("casque3", 16, 16, etoffe([C.blanc, "#e4e1da", "#f6f4ef"], [75, 15, 10])),
  pastille: () => tex("pastille3", 16, 16, (c) => {
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d < 7.6) px(c, x, y, 1, 1, d > 6.4 ? C.orangeSombre : C.orange);
      }
    // smiley
    px(c, 5, 5, 2, 3, "#ffffff");
    px(c, 9, 5, 2, 3, "#ffffff");
    [[4, 10], [5, 11], [6, 11], [7, 11], [8, 11], [9, 11], [10, 11], [11, 10]].forEach(([x, y]) => px(c, x, y, 1, 1, "#ffffff"));
  }),
  /** Veste 64 × 64 : v = 0 à l'ourlet (y 0,07), 1 au col (y 0,565) ; u = 0,5 devant. */
  veste: () => tex("veste3", 64, 64, (c, r, w, h) => {
    speckle(c, r, w, h, [C.bleu, "#2c5abb", "#3264c9"], [80, 12, 8]);
    const ligne = (y: number) => Math.round((1 - (y - 0.07) / 0.495) * 64);
    // coutures de côté, d'épaule et de dos
    for (const x of [16, 47]) px(c, x, 0, 1, 64, C.bleuSombre);
    // bande réfléchissante de poitrine, tout autour
    const b0 = ligne(0.285), b1 = ligne(0.255);
    px(c, 0, b0, 64, b1 - b0, C.refl);
    px(c, 0, b1 - 1, 64, 1, C.reflOmbre);
    // ourlet côtelé et col
    for (let x = 0; x < 64; x++) px(c, x, 59, 1, 5, x % 2 ? C.bleuSombre : "#2a55b0");
    px(c, 0, 0, 64, ligne(0.505), C.bleuSombre);
    px(c, 0, ligne(0.505), 64, 1, "#1d3f86");
    px(c, 0, 0, 64, 1, C.bleuClair);
    // fermeture éclair au centre devant
    for (let y = 0; y < 59; y++) {
      px(c, 31, y, 2, 1, "#1d3a7a");
      if (y % 2 === 0) px(c, y % 4 ? 31 : 32, y, 1, 1, "#c9ced6");
    }
    px(c, 31, ligne(0.5), 2, 3, "#c9ced6"); // tirette
    // poche de poitrine gauche (côté u > 0,5) avec rabat
    const p0 = ligne(0.37), p1 = ligne(0.3);
    px(c, 35, p0, 7, p1 - p0, C.bleuSombre);
    px(c, 36, p0 + 1, 5, p1 - p0 - 2, C.bleu);
    px(c, 35, p0, 7, 2, "#22489a");
    px(c, 38, p0 + 2, 1, 1, "#c9ced6");
    // dos : petite étiquette réfléchissante
    px(c, 0, ligne(0.44), 4, 3, C.refl);
    px(c, 60, ligne(0.44), 4, 3, C.refl);
  }),
  /** Manche : bande réfléchissante sur le haut du bras (v = 0 en y −0,25, 1 en y 0,05). */
  manche: () => tex("manche3", 16, 32, (c, r, w, h) => {
    speckle(c, r, w, h, [C.bleu, "#2c5abb", "#3264c9"], [80, 12, 8]);
    const l = (y: number) => Math.round((1 - (y + 0.25) / 0.3) * 32);
    px(c, 0, l(-0.06), 16, l(-0.085) - l(-0.06), C.refl);
    px(c, 0, l(-0.085) - 1, 16, 1, C.reflOmbre);
    px(c, 0, 0, 16, 1, C.bleuSombre);
  }),
  retrousse: () => tex("retrousse3", 16, 8, (c, r, w, h) => {
    speckle(c, r, w, h, [C.bleuClair, C.bleu, "#4a7be0"], [60, 25, 15]);
    px(c, 0, 3, 16, 1, C.bleuSombre);
    px(c, 0, 7, 16, 1, C.bleuSombre);
  }),
  gant: () => tex("gant3", 16, 16, etoffe([C.orange, C.orangeSombre, C.orangeClair])),
  manchette: () => tex("manchette3", 16, 8, (c, r, w, h) => {
    speckle(c, r, w, h, [C.orange, C.orangeSombre, C.orangeClair], [70, 18, 12]);
    px(c, 0, 4, 16, 2, "#4a4f5c");
  }),
  pantalon: () => tex("pantalon4", 16, 16, etoffe([C.anthracite, "#464b57", "#4f5461"], [80, 12, 8]), [3, 3]),
  poche: () => tex("poche3", 8, 8, (c, r, w, h) => speckle(c, r, w, h, [C.anthraciteSombre, "#363a44"], [70, 30])),
  noir: () => tex("noir3", 16, 16, etoffe(["#2a2c31", "#222429", "#33363c"])),
  ceinture: () => tex("ceinture3", 32, 4, (c, r, w, h) => {
    speckle(c, r, w, h, ["#3a2c24", "#33261f", "#45352b"], [70, 18, 12]);
    for (let x = 0; x < 32; x += 3) px(c, x, 0, 1, 1, "#5a463a"); // piqûres
  }),
  /** Tige de chaussure : lacets orange devant (u = 0,5). */
  tige: () => tex("tige3", 16, 16, (c, r, w, h) => {
    speckle(c, r, w, h, [C.cuir, "#332e2b", C.cuirClair], [70, 18, 12]);
    for (let y = 2; y < 15; y += 3) {
      px(c, 6, y, 4, 1, C.orange);
      px(c, 7, y + 1, 2, 1, C.orangeSombre);
    }
    px(c, 0, 0, 16, 2, "#2a2523"); // rembourrage du haut
    px(c, 0, 0, 2, 4, C.orange); // tirette à l'arrière
  }),
  /** Pied : le dessus est en u = 0 / 1 (côté zb après rotation) ; v = 0 au talon. */
  pied: () => tex("pied3", 16, 16, (c, r, w, h) => {
    speckle(c, r, w, h, [C.cuir, "#332e2b", C.cuirClair], [70, 18, 12]);
    for (let y = 6; y < 12; y += 2) {
      px(c, 0, y, 2, 1, C.orange);
      px(c, 14, y, 2, 1, C.orange);
    }
    px(c, 0, 0, 16, 4, "#2f2a28"); // bout renforcé
  }),
  semelle: () => tex("semelle3", 16, 4, (c, r, w, h) => {
    speckle(c, r, w, h, [C.gomme, "#b07f4c", "#cc9a64"], [70, 18, 12]);
    px(c, 0, 0, 16, 1, "#2a2523");
  }),
  metal: () => tex("metal3", 4, 4, etoffe(["#c9ccd2", "#b5b9c0", "#dde0e4"])),
  jaune: () => tex("jaune3", 8, 8, etoffe(["#f2c230", "#e3b020", "#f8d24c"])),
  rose: () => tex("rose3", 4, 4, etoffe(["#f08aa0", "#e57a92"])),
};

/** Lambert lissé + un peu d'émission : les ombres restent lisibles, comme dans un jeu indé. */
const lam = (map: THREE.Texture, o: THREE.MeshLambertMaterialParameters = {}) =>
  new THREE.MeshLambertMaterial({map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.16, ...o});

let M: ReturnType<typeof makeMats> | null = null;
const makeMats = () => {
  const face = (e: Visage) => {
    const t = visage(e);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return lam(t, {emissiveIntensity: 0.3});
  };
  return {
    visages: Object.fromEntries((["normal", "surpris", "gene", "content", "cligne", "normal-o", "gene-o"] as Visage[]).map((e) => [e, face(e)])) as unknown as Record<Visage, THREE.Material>,
    peau: lam(T.peau()),
    cou: lam(T.cou()),
    cheveux: lam(T.cheveux(), {emissiveIntensity: 0.2}),
    casque: new THREE.MeshPhongMaterial({map: T.casque(), shininess: 50, specular: "#5a5a5a", emissive: "#ffffff", emissiveMap: T.casque(), emissiveIntensity: 0.08}),
    bordCasque: new THREE.MeshPhongMaterial({map: T.casque(), shininess: 50, specular: "#5a5a5a", side: THREE.DoubleSide}),
    pastille: new THREE.MeshLambertMaterial({map: T.pastille(), transparent: true, alphaTest: 0.5, emissive: "#ffffff", emissiveMap: T.pastille(), emissiveIntensity: 0.2}),
    veste: lam(T.veste()),
    manche: lam(T.manche()),
    retrousse: lam(T.retrousse()),
    gant: lam(T.gant()),
    manchette: lam(T.manchette()),
    pantalon: lam(T.pantalon()),
    poche: lam(T.poche()),
    noir: lam(T.noir()),
    ceinture: lam(T.ceinture()),
    tige: lam(T.tige()),
    pied: lam(T.pied()),
    semelle: lam(T.semelle()),
    metal: lam(T.metal()),
    jaune: lam(T.jaune()),
    rose: lam(T.rose()),
    elastique: lam(T.gant()),
    goutte: new THREE.MeshBasicMaterial({map: goutte, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}),
  };
};
const mats = () => (M ??= makeMats());

// ------------------------------------------------------------------ pièces
const P: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; p?: V3; r?: V3 | THREE.Euler; s?: V3}> = ({g, m, p, r, s}) => (
  <mesh geometry={g} material={m} position={p} rotation={r} scale={s} castShadow receiveShadow />
);

const Casque: React.FC = () => {
  const m = mats();
  return (
    <group position={[0, 0.194, 0.003]} rotation={[-0.12, 0, 0]}>
      <P g={CASQUE.dome} m={m.casque} />
      <P g={CASQUE.nervure} m={m.casque} />
      <P g={CASQUE.bord} m={m.bordCasque} />
      <mesh geometry={CASQUE.pastille} material={m.pastille} position={PASTILLE_POS} rotation={PASTILLE_ROT} />
    </group>
  );
};

const Tete: React.FC<{visage: Visage; ry: number; rz: number; goutte: number; t: number}> = ({visage, ry, rz, goutte, t}) => {
  const m = mats();
  // la queue de cheval suit la tête avec du retard : petit balancement
  const qx = 0.1 * Math.sin(t * 1.9 - 0.6) - 0.15 * ry * 0, qz = 0.08 * Math.sin(t * 1.3) - 0.6 * rz;
  return (
    <group position={[0, TETE_PIVOT, 0]} rotation={[0.04, ry, rz]}>
      <P g={G.tete} m={m.visages[visage]} />
      <P g={CHEVEUX} m={m.cheveux} />
      <group position={[0, 0.125, -0.122]} rotation={[-0.2 + qx, 0, qz]}>
        <P g={G.elastique} m={m.elastique} />
        <P g={QUEUE} m={m.cheveux} />
      </group>
      <Casque />
      {goutte > 0 && (
        <mesh geometry={G.goutte} material={m.goutte} position={[0.13, 0.19 - 0.012 * Math.abs(Math.sin(t * 5)), 0.04]} scale={goutte} />
      )}
    </group>
  );
};

/** Main : position des doigts. */
export type Main = "detendue" | "poing" | "index" | "ouverte" | "quatre";
/** Bras : rotation de l'épaule, torsion autour du bras (oriente le pli du coude), coude, poignet, main. */
export type BrasPose = {epaule: V3; torsion?: number; coude: number; poignet?: V3; main?: Main};

/** Pli de chaque doigt (de l'index à l'auriculaire) vers la paume. */
const PLIS: Record<Main, number[]> = {
  detendue: [0.25, 0.31, 0.37, 0.43],
  poing: [1.75, 1.8, 1.85, 1.9],
  index: [0.02, 1.75, 1.8, 1.85],
  ouverte: [0.04, 0.06, 0.08, 0.1],
  quatre: [0.02, 0.02, 0.03, 0.05],
};

/** Écartement des doigts en éventail. */
const ECART: Record<Main, number> = {detendue: 0.04, poing: 0, index: 0, ouverte: 0.14, quatre: 0.26};

const Bras: React.FC<{s: number; b: BrasPose; haut: number}> = ({s, b, haut}) => {
  const m = mats();
  const main = b.main ?? "detendue";
  const poing = main === "poing" || main === "index" || main === "quatre";
  return (
    <group position={[s * 0.158, 0.437 + haut, 0]} rotation={b.epaule}>
      <group rotation={[0, b.torsion ?? 0, 0]}>
        <P g={G.epaule} m={m.veste} s={[1, 0.95, 1]} />
        <P g={G.manche} m={m.manche} />
        <P g={G.retrousse} m={m.retrousse} />
        <group position={[0, -0.262, 0]} rotation={[-b.coude, 0, 0]}>
          <P g={G.avantBras} m={m.peau} />
          <P g={G.manchette} m={m.manchette} />
          <group position={[0, -0.248, 0]} rotation={b.poignet ?? [0, 0, -s * 0.08]}>
            <P g={G.paume} m={m.gant} />
            {G.doigts.map((g, i) => (
              <P key={i} g={g} m={m.gant} p={[0, -0.064, 0.027 - i * 0.018]} r={[(i - 1.5) * ECART[main], 0, -s * PLIS[main][i]]} />
            ))}
            <P g={G.pouce} m={m.gant} p={[-s * (poing ? 0.014 : 0.006), -0.022, 0.034]} r={poing ? [-1.2, 0, -s * 0.9] : [-0.75, 0, -s * 0.35]} />
          </group>
        </group>
      </group>
    </group>
  );
};

const Jambe: React.FC<{s: number; hanche: number; genou: number}> = ({s, hanche, genou}) => {
  const m = mats();
  return (
    <group position={[s * 0.084, 0, 0]} rotation={[-hanche, 0, s * 0.025]}>
      <P g={G.cuisse} m={m.pantalon} />
      <P g={G.poche} m={m.poche} p={[s * 0.074, -0.2, -0.006]} r={[0, 0, s * 0.1]} />
      <P g={G.rabat} m={m.pantalon} p={[s * 0.077, -0.156, -0.006]} r={[0, 0, s * 0.1]} />
      <group position={[0, -0.41, 0]} rotation={[genou, 0, 0]}>
        <P g={G.genou} m={m.pantalon} />
        <P g={G.tibia} m={m.pantalon} />
        <P g={G.genouillere} m={m.noir} p={[0, -0.006, 0.042]} />
        <P g={G.sangle} m={m.manchette} p={[0, 0.03, -0.002]} s={[0.98, 1, 0.98]} />
        <P g={G.sangle} m={m.manchette} p={[0, -0.05, -0.002]} s={[0.94, 1, 0.98]} />
        <group position={[0, -0.38, 0]}>
          <P g={G.tige} m={m.tige} />
          <P g={G.pied} m={m.pied} />
          <P g={G.semelle} m={m.semelle} />
        </group>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ gestes
/** Gestes tout faits, pour chaque côté (s = −1 bras droit, +1 bras gauche) ; null = bras au repos. */
export type Geste = "hanches" | "index" | "quatre" | "haussement" | "menton" | "montre" | "surprise";
const GESTES: Record<Geste, {bras: (s: number) => BrasPose | null; epaules?: number}> = {
  // poings sur les hanches, coudes écartés
  hanches: {bras: (s) => ({epaule: [0.2, 0, s * 0.72], torsion: -s * 1.35, coude: 1.95, poignet: [0, 0, s * 0.35], main: "poing"})},
  // index levé du bras droit, l'autre au repos
  index: {bras: (s) => (s < 0 ? {epaule: [-0.35, 0, s * 0.42], torsion: s * 0.25, coude: 2.25, poignet: [0.2, 0, 0], main: "index"} : null)},
  // quatre doigts levés, paume vers l'avant
  quatre: {bras: (s) => (s < 0 ? {epaule: [-0.3, 0, s * 0.38], torsion: s * 0.2, coude: 2.25, poignet: [0.15, s * 1.45, 0], main: "quatre"} : null)},
  // haussement d'épaules, paumes vers le ciel
  haussement: {bras: (s) => ({epaule: [-0.2, 0, s * 0.16], torsion: s * 0.75, coude: 1.5, poignet: [0, s * 0.6, s * 0.3], main: "ouverte"}), epaules: 1},
  // main droite au menton, bras gauche en travers du ventre
  menton: {bras: (s) => (s < 0
    ? {epaule: [-0.6, 0, s * -0.1], torsion: -s * 0.55, coude: 2.5, poignet: [0, 0, s * 0.3], main: "poing"}
    : {epaule: [-0.25, 0, s * 0.12], torsion: -s * 1.45, coude: 1.5, poignet: [0, 0, 0], main: "detendue"})},
  // bras droit tendu, paume ouverte : « ça, c'est… »
  montre: {bras: (s) => (s < 0 ? {epaule: [-1.0, 0, s * 0.55], torsion: s * 1.2, coude: 0.2, poignet: [0, 0, 0], main: "ouverte"} : null)},
  // mains levées devant soi, surprise
  surprise: {bras: (s) => ({epaule: [-0.35, 0, s * 0.32], torsion: s * 0.35, coude: 1.75, poignet: [0.3, 0, 0], main: "ouverte"}), epaules: 0.7},
};

const {lerp} = THREE.MathUtils;
const melange = (a: BrasPose, b: BrasPose, k: number): BrasPose => ({
  epaule: a.epaule.map((v, i) => lerp(v, b.epaule[i], k)) as V3,
  torsion: lerp(a.torsion ?? 0, b.torsion ?? 0, k),
  coude: lerp(a.coude, b.coude, k),
  poignet: (a.poignet ?? [0, 0, 0]).map((v, i) => lerp(v, (b.poignet ?? [0, 0, 0])[i], k)) as V3,
  main: k < 0.5 ? a.main : b.main,
});

// ------------------------------------------------------------------ personnage
export type Pose = {
  pos: V3;
  ry: number;
  expr: Expr;
  /** 0 debout → 1 assis */
  assis?: number;
  /** 0 → 1 : bras droit levé qui fait coucou ; phase de l'avant-bras */
  coucou?: number;
  phase?: number;
  teteY?: number;
  teteZ?: number;
  goutte?: number;
  /** gestes appliqués l'un après l'autre, chacun avec son poids 0 → 1 (fondus enchaînés) */
  gestes?: [Geste, number][];
  /** marche : phase du pas (radians) et amplitude 0 → 1 */
  marche?: number;
  marcheK?: number;
  /** parle : la bouche s'ouvre et se ferme */
  parle?: boolean;
};

/** Hauteur du centre de la tête, debout (sert à cadrer les gros plans). */
export const TETE_Y = 0.86 + TETE_PIVOT + 0.12;
const HANCHE = 0.86;

/** Clignement toutes les ~3,3 s (yeux ouverts seulement). */
const cligne = (t: number) => (t + 0.9) % 3.3 > 3.18;

export const Perso: React.FC<{pose: Pose; t: number}> = ({pose, t}) => {
  const m = mats();
  const a = pose.assis ?? 0, c = pose.coucou ?? 0;
  const souffle = 0.012 * Math.sin(t * 2.4);
  // marche : jambes et bras en opposition, petit rebond à chaque pas
  const mk = pose.marcheK ?? (pose.marche === undefined ? 0 : 1), ph = pose.marche ?? 0;
  const pas = Math.sin(ph);
  const rebond = -0.022 * mk * Math.abs(pas);
  const genou = (q: number) => mk * (0.12 + 0.65 * Math.max(0, Math.sin(q + 1.3)));
  // déhanché léger debout, immobile assis ou en marche
  const balance = (1 - a) * (1 - mk) * 0.025 * Math.sin(t * 1.1) + mk * 0.03 * pas;
  let brasD: BrasPose = {
    epaule: [-0.5 * a * (1 - c) + 0.38 * mk * pas, 0, -lerp(0.15, 2.6, c)],
    coude: lerp(0.28 + 0.5 * a, 0.0, c) + c * (0.5 + 0.35 * Math.sin(pose.phase ?? 0)) + 0.25 * mk,
  };
  let brasG: BrasPose = {epaule: [-0.5 * a + 0.04 - 0.38 * mk * pas, 0, 0.15], coude: 0.28 + 0.5 * a + 0.25 * mk};
  let epaules = 0;
  for (const [nom, k] of pose.gestes ?? []) {
    if (k <= 0) continue;
    const g = GESTES[nom];
    const d = g.bras(-1), gg = g.bras(1);
    brasD = melange(brasD, d ?? {epaule: [0, 0, -0.15], coude: 0.28}, k);
    brasG = melange(brasG, gg ?? {epaule: [0.04, 0, 0.15], coude: 0.28}, k);
    epaules = lerp(epaules, g.epaules ?? 0, k);
  }
  const yeuxOuverts = pose.expr === "normal" || pose.expr === "gene";
  const bouche = pose.parle && Math.sin(t * 19) + 0.6 * Math.sin(t * 31 + 1) > 0.15;
  const v: Visage = yeuxOuverts && cligne(t) ? "cligne" : bouche && yeuxOuverts ? (`${pose.expr}-o` as Visage) : pose.expr;
  return (
    <group position={pose.pos} rotation={[0, pose.ry, 0]}>
      <group position={[0, HANCHE + rebond, 0]} rotation={[0, mk * 0.06 * pas, balance]}>
        <P g={G.bassin} m={m.pantalon} />
        <Jambe s={-1} hanche={1.5 * a + 0.42 * mk * pas} genou={1.45 * a + genou(ph)} />
        <Jambe s={1} hanche={1.5 * a - 0.42 * mk * pas} genou={1.45 * a + genou(ph + Math.PI)} />
        <group rotation={[souffle - 0.04 * a + 0.04 * mk, -mk * 0.1 * pas, -balance * 1.6]}>
          <P g={G.ceinture} m={m.ceinture} />
          <P g={G.boucle} m={m.metal} p={[0, 0.052, 0.09]} />
          <P g={G.metre} m={m.jaune} p={[-0.15, 0.03, 0.03]} r={[0, -0.25, 0]} />
          <P g={G.metreFace} m={m.noir} p={[-0.164, 0.03, 0.026]} r={[0, 0, Math.PI / 2]} />
          <P g={G.veste} m={m.veste} />
          <P g={G.crayon} m={m.jaune} p={[0.075, 0.375, 0.084]} r={[0.12, 0, -0.12]} />
          <P g={G.gomme} m={m.rose} p={[0.08, 0.416, 0.089]} r={[0.12, 0, -0.12]} />
          <P g={G.cou} m={m.cou} p={[0, 0.55, 0.002]} />
          <Bras s={-1} b={brasD} haut={0.025 * epaules} />
          <Bras s={1} b={brasG} haut={0.025 * epaules} />
          <Tete visage={v} ry={pose.teteY ?? 0} rz={(pose.teteZ ?? 0) + balance} goutte={pose.goutte ?? 0} t={t} />
        </group>
      </group>
    </group>
  );
};
