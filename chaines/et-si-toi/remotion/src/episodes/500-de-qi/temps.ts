import timings from "../../../../episodes/2026-10-30-500-de-qi/words.json";

// Ligne de temps commune au bandeau et aux plans (frames globales).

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
// Début du i-ème mot d'une scène (le dernier si l'alignement a fusionné des mots).
export const motG = (id: string, i: number) => {
  const l = mots.filter((x) => x.scene === id);
  if (!l.length) throw new Error(`scène sans mots : ${id}`);
  return fr(l[Math.min(i, l.length - 1)].start);
};

export const DUREE = Math.ceil(timings.duration * FPS);

// Départs du groupe de discussion (même calcul que le plan « groupe »).
export const departs = () => {
  const a = motG("s09", 2);
  const b = Math.max(a + 20, finG("s09") - debutG("s09") - 24 + debutG("s09"));
  return { a, b };
};

const T = {
  e20: motG("s06", 6),
  e40: motG("s07", 6),
  e75: motG("s10", 5),
  e90: motG("s11", 4),
  e100: motG("s12", 5),
  rire: motG("s16", 9),
};

export type Etat = { amis: string; ennui: string; amisRouge?: boolean; ennuiRouge?: boolean; vert?: boolean };

export const etat = (f: number): Etat => {
  const { a, b } = departs();
  if (f >= T.rire) return { amis: "1", ennui: "0 %", vert: true };
  const partis = f < a ? 0 : Math.floor(Math.min(12, ((f - a) / Math.max(1, b - a)) * 12));
  const amis = 12 - partis;
  const ennui = f < T.e20 ? 0 : f < T.e40 ? 20 : f < a ? 40 : f < T.e75 ? 60 : f < T.e90 ? 75 : f < T.e100 ? 90 : 100;
  return { amis: String(amis), ennui: `${ennui} %`, amisRouge: amis <= 3, ennuiRouge: ennui >= 60 };
};
