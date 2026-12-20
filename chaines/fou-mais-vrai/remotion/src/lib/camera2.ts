import { CamSpec, lerpCam3 } from './rig3d';

// Caméra « v2 » (03/11/2026), d'après les mesures de 20 shorts RicksClips du dépôt claude-animated-shorts
// (references/claude-animated-shorts/reports/motion.md) :
// - les grands déplacements sont des GLISSÉS courts (18-40 images, ~23) en smootherstep, dont le pic de vitesse
//   tombe sur le mot (le glissé commence dur/2 avant) ; au-delà d'un demi-cadre ou de 40 % de zoom : couper ;
// - entre deux glissés, la caméra n'est jamais figée : POUSSÉE lente de 0,15 à 0,35 % de la distance par image,
//   0,6 % pendant ~35 images sur un mot fort (bords adoucis sur 8 images) ;
// - les impacts sont des SECOUSSES sèches : signe alterné à chaque image, 7 images, décroissance (1 - n/7)^1,5,
//   jamais d'oscillation « à la main » ;
// - roulis de 4 à 8° glissés sur au moins 18 images aux accents (~1 plan sur 4).

export const smoother = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

// Progression 0 → 1 d'un glissé dont le pic de vitesse tombe sur l'image `at`
export const glide = (f: number, at: number, dur = 23) => smoother((f - (at - dur / 2)) / dur);

// Avance la caméra vers son point visé : la distance est multipliée par (1 - rate) à chaque image
export const creep = (c: CamSpec, f: number, rate = 0.0025): CamSpec => {
  const k = Math.pow(1 - rate, Math.max(0, f));
  return { ...c, pos: c.pos.map((p, i) => c.look[i] + (p - c.look[i]) * k) as CamSpec['pos'] };
};

// Poussée forte sur un mot fort : `rate` par image pendant `len` images à partir de `at`, bords adoucis
export const punch = (c: CamSpec, f: number, at: number, len = 35, rate = 0.006): CamSpec => {
  // nombre d'« images efficaces » écoulées (intégrale d'un créneau aux bords adoucis sur 8 images)
  const edge = 8;
  const w = (t: number) => (t <= 0 ? 0 : t >= len ? 1 : Math.min(1, t / edge, (len - t) / edge));
  let n = 0;
  for (let t = 0; t < Math.min(f - at, len); t++) n += w(t + 0.5);
  return creep(c, n, rate);
};

// Secousse sèche d'impact (amp ≈ 1 à 4) : décalage perpendiculaire au regard, signe alterné à chaque image
export const kick = (c: CamSpec, f: number, at: number, amp = 2): CamSpec => {
  const n = Math.round(f - at);
  if (n < 0 || n >= 7) return c;
  const s = (n % 2 ? -1 : 1) * amp * Math.pow(1 - n / 7, 1.5);
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  // ~4,5 px par unité à 1080 × 1920 : 4,5 px = 4,5 / 960 de la demi-hauteur du champ
  const m = (4.5 / 960) * Math.tan((c.fov * Math.PI) / 360) * d * s;
  // direction horizontale perpendiculaire au regard
  const vx = c.look[0] - c.pos[0], vz = c.look[2] - c.pos[2];
  const l = Math.hypot(vx, vz) || 1;
  const px = -vz / l, pz = vx / l;
  return {
    ...c,
    look: [c.look[0] + px * m, c.look[1] + m * 0.6 * (n % 2 ? 1 : -1), c.look[2] + pz * m],
    roll: (c.roll ?? 0) + 0.23 * s,
  };
};

// Plusieurs secousses
export const kicks = (c: CamSpec, f: number, list: { at: number; amp?: number }[]) => list.reduce((acc, k) => kick(acc, f, k.at, k.amp), c);

// Plan à clés : tenue (avec poussée) sur chaque clé, glissé entre deux clés centré sur `at`
export type Key = { at: number; c: CamSpec; dur?: number };
export const keys = (f: number, ks: Key[], rate = 0.0025): CamSpec => {
  let cur = ks[0].c;
  let hold0 = 0; // image où la caméra s'est posée sur `cur` (la poussée part de là)
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i];
    const dur = k.dur ?? 23;
    const start = k.at - dur / 2;
    if (f < start) return creep(cur, f - hold0, rate);
    // le glissé part de la position déjà poussée : pas de saut
    const from = creep(cur, start - hold0, rate);
    if (f < start + dur) return lerpCam3(from, k.c, smoother((f - start) / dur));
    cur = k.c;
    hold0 = start + dur;
  }
  return creep(cur, f - hold0, rate);
};
