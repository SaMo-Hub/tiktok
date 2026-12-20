import React from 'react';
import { Bean3D } from '../characters/Bean3D';
import { BeanBoard, BeanLook, Hands } from '../characters/BeanBoard';
import type { PExpr } from '../characters/Puppet';
import { prog } from '../lib/anim';
import { CamSpec, lerpCam3 } from '../lib/rig3d';

// Outils communs aux épisodes 3D : caméra (raccourcis, secousse) et jeu des personnages
// (respiration, rire, marche, gestes). Chaque épisode fournit ses apparences (`looks`).

export type V3 = [number, number, number];
export const ease = (f: number, a: number, b: number) => prog(f, a, b);
export const lin = (f: number, a: number, b: number) => prog(f, a, b, (t) => t);
export const cam = (pos: V3, look: V3, fov = 45, roll = 0): CamSpec => ({ pos, look, fov, roll });
export const move = (a: CamSpec, b: CamSpec, t: number) => lerpCam3(a, b, t);
export const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Secousse de caméra (impact, surprise)
export const shaken = (c: CamSpec, f: number, at: number, amp = 0.06, len = 12): CamSpec => {
  const t = f - at;
  if (t < 0 || t > len) return c;
  const k = amp * (1 - t / len);
  return { ...c, pos: [c.pos[0] + Math.sin(t * 2.9) * k, c.pos[1] + Math.cos(t * 3.7) * k, c.pos[2]], look: [c.look[0] + Math.sin(t * 2.3) * k, c.look[1], c.look[2]] };
};

export type Gest = 'ventre' | 'montreG' | 'montreD' | 'explique' | 'leve' | 'bras' | 'tete' | 'invite' | 'lit' | 'ecrit' | 'clavier' | 'menton' | 'hanches' | 'doigt';

// Gestes (unités locales : origine aux pieds, y vers le bas ; épaules vers ±54, -188).
// Phase arrondie à quelques positions : peu de textures à redessiner.
export const gesture = (g: Gest, f: number, s: number): Hands => {
  const ph = Math.round(Math.sin((f + s * 11) / 3.5) * 2) / 2;
  const slow = Math.round(Math.sin((f + s * 7) / 9) * 2) / 2;
  switch (g) {
    case 'ventre': return { l: { x: -38, y: -112 + ph * 10 }, r: { x: 42, y: -118 - ph * 10 } };
    case 'montreG': return { l: { x: -215, y: -250 + ph * 6 }, r: { x: 40, y: -115 + ph * 8 } };
    case 'montreD': return { r: { x: 215, y: -250 + ph * 6 }, l: { x: -40, y: -115 + ph * 8 } };
    case 'explique': return { l: { x: -150, y: -215 + ph * 35 }, r: { x: 140, y: -250 - ph * 35 } };
    case 'leve': return { r: { x: 110, y: -430 }, l: { x: -78, y: -80 } };
    case 'bras': return { l: { x: -160, y: -400 + ph * 15 }, r: { x: 160, y: -400 - ph * 15 } };
    case 'tete': return { l: { x: -95, y: -330 }, r: { x: 95, y: -330 } };
    case 'invite': return { r: { x: 230, y: -170 + slow * 10 }, l: { x: -60, y: -90 } };
    case 'lit': return { l: { x: -75, y: -175 }, r: { x: 75, y: -175 } };
    case 'ecrit': return { l: { x: -60, y: -150 }, r: { x: 50 + ph * 18, y: -150 + Math.abs(ph) * 6 } };
    case 'clavier': return { l: { x: -55 + ph * 6, y: -150 }, r: { x: 55 - ph * 6, y: -150 } };
    case 'menton': return { r: { x: 30, y: -250 }, l: { x: -40, y: -140 } };
    case 'hanches': return { l: { x: -95, y: -150 }, r: { x: 95, y: -150 } };
    case 'doigt': return { r: { x: 110, y: -420 }, l: { x: -78, y: -80 } };
  }
};

// Mêmes gestes pour la marionnette « toon » (épaules en ±40, -236 ; tête de rayon 70 centrée en -317)
export const gestureToon = (g: Gest, f: number, s: number): Hands => {
  const ph = Math.round(Math.sin((f + s * 11) / 3.5) * 2) / 2;
  const slow = Math.round(Math.sin((f + s * 7) / 9) * 2) / 2;
  switch (g) {
    case 'ventre': return { l: { x: -30, y: -182 + ph * 8 }, r: { x: 34, y: -190 - ph * 8 } };
    case 'montreG': return { l: { x: -175, y: -285 + ph * 5 }, r: { x: 40, y: -165 + ph * 6 } };
    case 'montreD': return { r: { x: 175, y: -285 + ph * 5 }, l: { x: -40, y: -165 + ph * 6 } };
    case 'explique': return { l: { x: -112, y: -228 + ph * 24 }, r: { x: 108, y: -262 - ph * 24 } };
    case 'leve': return { r: { x: 88, y: -425 }, l: { x: -64, y: -150 } };
    case 'bras': return { l: { x: -125, y: -405 + ph * 12 }, r: { x: 125, y: -405 - ph * 12 } };
    case 'tete': return { l: { x: -76, y: -345 }, r: { x: 76, y: -345 } };
    case 'invite': return { r: { x: 175, y: -222 + slow * 8 }, l: { x: -50, y: -150 } };
    case 'lit': return { l: { x: -62, y: -215 }, r: { x: 62, y: -215 } };
    case 'ecrit': return { l: { x: -50, y: -195 }, r: { x: 40 + ph * 14, y: -195 + Math.abs(ph) * 5 } };
    case 'clavier': return { l: { x: -45 + ph * 5, y: -195 }, r: { x: 45 - ph * 5, y: -195 } };
    case 'menton': return { r: { x: 16, y: -258 }, l: { x: -34, y: -186 } };
    case 'hanches': return { l: { x: -62, y: -165 }, r: { x: 62, y: -165 } };
    case 'doigt': return { r: { x: 92, y: -350 + ph * 6 }, l: { x: -62, y: -150 } };
  }
};

// Marionnette v2 ('toon2') : épaules en ±38, -254 ; tête de 116 de large centrée en -330 ; main au repos en ±60, -166.
// Les gestes de `gestureToon` sont recalés (vecteur épaule → main, épaules plus hautes de 20) ;
// `tete`, `menton`, `doigt` et `lit` sont réécrits pour la tête plus petite et le torse plus court.
const SHOLD = { x: 40, y: -236 };
const SHNEW = { x: 38, y: -254 };
export const gestureToon2 = (g: Gest, f: number, s: number): Hands => {
  const ph = Math.round(Math.sin((f + s * 11) / 3.5) * 2) / 2;
  switch (g) {
    case 'tete': return { l: { x: -70, y: -334 }, r: { x: 70, y: -334 } }; // mains de part et d'autre de la tête
    case 'menton': return { r: { x: 18, y: -284 }, l: { x: -56, y: -168 } }; // main sur le menton
    case 'doigt': return { r: { x: 88, y: -366 + ph * 6 }, l: { x: -60, y: -166 } }; // index levé à hauteur de tête
    case 'lit': return { l: { x: -52, y: -224 }, r: { x: 52, y: -224 } }; // feuille tenue devant le torse
    case 'ventre': return { l: { x: -34, y: -200 + ph * 8 }, r: { x: 36, y: -208 - ph * 8 } };
    case 'hanches': return { l: { x: -64, y: -176 }, r: { x: 64, y: -176 } };
    default: {
      const h = gestureToon(g, f, s);
      const m = (p: { x: number; y: number } | undefined, side: 1 | -1) =>
        p && { x: side * SHNEW.x + (p.x - side * SHOLD.x) * 0.97, y: SHNEW.y + (p.y - SHOLD.y) * 0.97 };
      return { l: m(h.l, -1), r: m(h.r, 1) };
    }
  }
};

// Clignement v2 : 4 images (0,5 / 1 / 1 / 0,5), intervalle pseudo-aléatoire de 0,5 à 2,3 s (15 à 69 images à 30 i/s),
// propre à chaque personnage et déterministe (ne dépend que de f et seed).
const rnd = (i: number, seed: number) => {
  const x = Math.sin(i * 127.1 + seed * 311.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};
export const blinkAmount = (f: number, seed: number): number => {
  const AMT = [0.5, 1, 1, 0.5];
  let t = Math.floor(rnd(-1, seed) * 40); // décalage de départ propre au personnage
  for (let i = 0; t <= f; i++) {
    if (f - t < 4) return AMT[f - t];
    t += 15 + Math.floor(rnd(i, seed) * 55);
  }
  return 0;
};

export type Act = {
  who: string; at: V3; h?: number; expr?: PExpr; look?: { x: number; y: number }; lean?: number; hands?: Hands; gest?: Gest;
  laugh?: boolean; walk?: boolean; seed?: number; glow?: number; face?: number; light?: -1 | 1; inHandR?: React.ReactNode; talk?: boolean;
  // marionnette « toon » : tête penchée (degrés), assis ou debout, pieds, rougeur
  tilt?: number; pose?: 'debout' | 'assis'; feet?: Hands; flush?: number;
  shadow?: boolean; // false : pas d'ombre ronde aux pieds (personnage couché, en coupe)
};

export const Perso: React.FC<{ a: Act; f: number; looks: Record<string, BeanLook> }> = ({ a, f, looks }) => {
  const s = a.seed ?? 0;
  const breath = Math.sin((f + s * 13) / 14) * 0.012;
  const laugh = a.laugh ? Math.abs(Math.sin((f + s * 5) / 3.2)) : 0;
  const walk = a.walk ? Math.abs(Math.sin((f + s * 7) / 4)) : 0;
  const noBlink = a.expr === 'joie' || a.expr === 'rire' || a.expr === 'endormi';
  const blink = (f + s * 41) % 97 < 3 && !noBlink;
  const blinkAmt = looks[a.who].rig === 'toon2' && !noBlink ? blinkAmount(f, s) : 0;
  const talk = a.talk ? Math.floor((f + s) / 4) % 2 === 0 : false;
  const look = looks[a.who];
  const Body = look.solid ? Bean3D : BeanBoard;
  const v2 = look.rig === 'toon2';
  const toon = look.rig === 'toon' || v2;
  // toon : la tête vit (petit balancement, hochement en parlant, bascule dans le rire)
  const tilt = toon ? (a.tilt ?? 0) + Math.sin((f + s * 17) / 22) * 1.5 + (a.talk ? Math.sin((f + s) / 5) * 3 : 0) + (a.laugh ? Math.sin((f + s * 5) / 3.2) * 7 : 0) : undefined;
  return (
    <Body look={look} at={a.at} height={a.h ?? 1.6} expr={a.expr} lookDir={a.look} tilt={tilt} pose={a.pose} feet={a.feet} flush={a.flush}
      shadow={a.shadow} hands={a.hands ?? (a.gest ? (v2 ? gestureToon2 : toon ? gestureToon : gesture)(a.gest, f, s) : undefined)} glow={a.glow} inHandR={a.inHandR} talk={talk}
      lean={(a.lean ?? 0) + (a.laugh ? Math.sin((f + s * 5) / 3.2) * 6 : 0) + (a.walk ? (v2 ? 4 + 3 * Math.cos((f + s * 7) / 4) : Math.sin((f + s * 7) / 4) * 3) : 0)}
      bob={breath + laugh * 0.08 + walk * (v2 ? 0.05 * (a.h ?? 1.6) : 0.07)} squash={1 + laugh * 0.06 - walk * 0.03} blink={v2 ? ((blinkAmt || false) as unknown as boolean) : blink} face={a.face} light={a.light}
      step={a.walk ? Math.sin((f + s * 7) / 4) : 0} />
  );
};

export const Cast: React.FC<{ acts: Act[]; f: number; looks: Record<string, BeanLook> }> = ({ acts, f, looks }) => (
  <>{acts.map((a, i) => <Perso key={i} a={a} f={f} looks={looks} />)}</>
);

// Position d'un personnage qui marche de a vers b entre deux images
export const walkTo = (a: V3, b: V3, f: number, f0: number, f1: number): V3 => {
  const t = lin(f, f0, f1);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
};
