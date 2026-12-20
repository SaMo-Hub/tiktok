// Caméra sténopé minimale : x à droite, y en haut, z vers le fond.
// Le décor est décrit en coordonnées monde (unités ≈ cm) puis projeté,
// ce qui permettra d'animer la caméra plan par plan.
export type V3 = { x: number; y: number; z: number };
export type Pt = { x: number; y: number };
export type Cam = { x: number; y: number; z: number; pitch: number; f: number; cx?: number; cy?: number };

export type Proj = Pt & { s: number };

export const project = (c: Cam, p: V3): Proj => {
  const a = (c.pitch * Math.PI) / 180;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const dz = p.z - c.z;
  const yc = dy * Math.cos(a) + dz * Math.sin(a);
  const zc = -dy * Math.sin(a) + dz * Math.cos(a);
  const s = c.f / zc;
  return { x: (c.cx ?? 540) + dx * s, y: (c.cy ?? 960) - yc * s, s };
};

// Coordonnées caméra (avant division perspective)
const toCam = (c: Cam, p: V3) => {
  const a = (c.pitch * Math.PI) / 180;
  const dy = p.y - c.y;
  const dz = p.z - c.z;
  return { x: p.x - c.x, y: dy * Math.cos(a) + dz * Math.sin(a), z: -dy * Math.sin(a) + dz * Math.cos(a) };
};

const NEAR = 4;

const screen = (c: Cam, q: { x: number; y: number; z: number }) =>
  `${((c.cx ?? 540) + (q.x * c.f) / q.z).toFixed(1)},${((c.cy ?? 960) - (q.y * c.f) / q.z).toFixed(1)}`;

const cut = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }) => {
  const t = (NEAR - a.z) / (b.z - a.z);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: NEAR };
};

// Liste de points projetés, découpée au plan proche quand la caméra est dans le décor.
// closed = polygone (découpage de Sutherland-Hodgman), sinon polyligne.
export const pts = (c: Cam, list: V3[], closed = true): string => {
  const q = list.map((p) => toCam(c, p));
  if (q.every((p) => p.z > NEAR)) return q.map((p) => screen(c, p)).join(' ');
  const out: { x: number; y: number; z: number }[] = [];
  const n = q.length;
  if (closed) {
    for (let i = 0; i < n; i++) {
      const cur = q[i];
      const prev = q[(i - 1 + n) % n];
      if (cur.z > NEAR) {
        if (prev.z <= NEAR) out.push(cut(prev, cur));
        out.push(cur);
      } else if (prev.z > NEAR) {
        out.push(cut(prev, cur));
      }
    }
  } else {
    for (let i = 0; i < n - 1; i++) {
      const a2 = q[i];
      const b2 = q[i + 1];
      if (a2.z > NEAR && out.length === 0) out.push(a2);
      if ((a2.z > NEAR) !== (b2.z > NEAR)) out.push(cut(a2, b2));
      if (b2.z > NEAR) out.push(b2);
    }
  }
  return out.map((p) => screen(c, p)).join(' ');
};

// Surface plane (dessus de bureau, feuille…) : (u, v) dans le repère local → monde
export type Plane = { o: V3; u: V3; v: V3 };

export const onPlane = (pl: Plane, u: number, v: number): V3 => ({
  x: pl.o.x + pl.u.x * u + pl.v.x * v,
  y: pl.o.y + pl.u.y * u + pl.v.y * v,
  z: pl.o.z + pl.u.z * u + pl.v.z * v,
});

export const planePts = (c: Cam, pl: Plane, list: [number, number][], closed = true) =>
  pts(c, list.map(([u, v]) => onPlane(pl, u, v)), closed);

// Transformation affine tangente en (u, v) : pour poser du texte ou un petit motif
// sur un plan en perspective sans le découper point par point.
export const planeMatrix = (c: Cam, pl: Plane, u: number, v: number) => {
  const e = 1;
  const p0 = project(c, onPlane(pl, u, v));
  const pu = project(c, onPlane(pl, u + e, v));
  const pv = project(c, onPlane(pl, u, v + e));
  return `matrix(${(pu.x - p0.x) / e} ${(pu.y - p0.y) / e} ${(pv.x - p0.x) / e} ${(pv.y - p0.y) / e} ${p0.x} ${p0.y})`;
};

// Courbe lissée (Catmull-Rom) en coordonnées de plan, échantillonnée puis projetée
export const curvePts = (c: Cam, pl: Plane, ctrl: [number, number][], steps = 12): string => {
  const out: [number, number][] = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)];
    const p1 = ctrl[i];
    const p2 = ctrl[i + 1];
    const p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c2: number, d: number) =>
        0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t2 + (-a + 3 * b - 3 * c2 + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(ctrl[ctrl.length - 1]);
  return planePts(c, pl, out, false);
};

// Interpolation entre deux caméras (t de 0 à 1, déjà assoupli)
export const lerpCam = (a: Cam, b: Cam, t: number): Cam => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  z: a.z + (b.z - a.z) * t,
  pitch: a.pitch + (b.pitch - a.pitch) * t,
  f: a.f + (b.f - a.f) * t,
  cx: (a.cx ?? 540) + ((b.cx ?? 540) - (a.cx ?? 540)) * t,
  cy: (a.cy ?? 960) + ((b.cy ?? 960) - (a.cy ?? 960)) * t,
});
