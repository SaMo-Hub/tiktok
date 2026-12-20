import timings from "../../../../episodes/2026-11-16-ex-notification/words.json";

// Ligne de temps commune au bandeau (frames globales).

const FPS = 30;
type M = { text: string; start: number; end: number; scene: string };
const mots = timings.words as M[];
const fr = (t: number) => Math.round(t * FPS);
const sc = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return s;
};

export const debutG = (id: string) => fr(sc(id).start);
export const finG = (id: string) => fr(sc(id).end);
export const motG = (id: string, i: number) => {
  const l = mots.filter((x) => x.scene === id);
  if (!l.length) throw new Error(`scène sans mots : ${id}`);
  return fr(l[Math.min(i, l.length - 1)].start);
};

export const DUREE = Math.ceil(timings.duration * FPS);

// Rampe entière entre deux instants.
const rampe = (f: number, a: number, b: number, va: number, vb: number) =>
  f <= a ? va : f >= b ? vb : Math.round(va + ((vb - va) * (f - a)) / Math.max(1, b - a));

export type Etat = { l1: string; v1: number; l2: string; v2: string; rouge2?: boolean; vert1?: boolean; vert2?: boolean };

export const etat = (f: number): Etat => {
  // SES NOTIFS (les pensées reçues par l'ex)
  let n = 0;
  if (f >= motG("s01", 3)) n = 1;
  if (f >= motG("s02", 1)) n = 2;
  if (f >= motG("s02", 3)) n = rampe(f, motG("s02", 3), motG("s02", 3) + 14, 2, 100);
  if (f >= motG("s08", 5)) n = 101;
  if (f >= motG("s10", 6)) n = rampe(f, motG("s10", 6), motG("s11", 7), 101, 148);
  if (f >= motG("s13", 2)) n = rampe(f, motG("s13", 2), motG("s14", 5), 148, 348);
  if (f >= motG("s15", 3)) n = rampe(f, motG("s15", 3), motG("s17", 3), 348, 1348);
  if (f >= motG("s17", 3)) n = rampe(f, motG("s17", 3), motG("s20", 9), 1348, 4212);
  if (f >= motG("s24", 6)) n = 4213;

  // TA DIGNITÉ, puis TES NOTIFS (ses pensées à lui, cachées par « Ne pas déranger »)
  if (f >= motG("s22", 2)) {
    const v = rampe(f, motG("s22", 2), motG("s22", 7) + 8, 0, 4213);
    return { l1: "SES NOTIFS", v1: n, l2: "TES NOTIFS", v2: String(v).replace(/\B(?=(\d{3})+(?!\d))/g, " "), vert2: true, vert1: n >= 4213 };
  }
  let dg = 100;
  if (f >= motG("s08", 5)) dg = 90;
  if (f >= motG("s10", 7)) dg = 70;
  if (f >= motG("s13", 5)) dg = 40;
  if (f >= motG("s16", 5)) dg = 10;
  if (f >= motG("s20", 9)) dg = 0;
  return { l1: "SES NOTIFS", v1: n, l2: "TA DIGNITÉ", v2: `${dg} %`, rouge2: dg <= 40 };
};
