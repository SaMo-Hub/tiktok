import timings from "../../../../episodes/2026-11-08-notification-ignoree/words.json";
import { fmt } from "../../ui/Bandeau";

// Ligne de temps commune au bandeau et aux plans (frames globales ; un plan les lit avec T.x - o).

const FPS = 30;
type M = { text: string; start: number; end: number; scene: string };
const mots = timings.words as M[];
const fr = (t: number) => Math.round(t * FPS);

export const debutG = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return fr(s.start);
};
export const finG = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return fr(s.end);
};
// Début du i-ème mot d'une scène (le dernier si l'alignement a fusionné des mots).
export const motG = (id: string, i: number) => {
  const l = mots.filter((x) => x.scene === id);
  if (!l.length) throw new Error(`scène sans mots : ${id}`);
  return fr(l[Math.min(i, l.length - 1)].start);
};

export const DUREE = Math.ceil(timings.duration * FPS);

const lin = (f: number, a: number, b: number, x: number, y: number) => (f <= a ? x : f >= b ? y : x + ((y - x) * (f - a)) / (b - a));

// Notifications ignorées d'affilée : 37 à l'ouverture (trois heures du matin), puis retour au début.
export const T = {
  flash: debutG("s02"),
  ign1A: motG("s03c", 1),
  ign1B: finG("s03c") - 4,
  ign2A: motG("s05", 0),
  ign2B: finG("s05b"),
  ign3A: debutG("s06b"),
  ign3B: motG("s06b", 6),
  litA: motG("s08", 4),
  litB: finG("s08b") - 6,
};

export const ignorees = (f: number) => {
  if (f < T.flash) return 37;
  if (f < T.ign1A) return 0;
  if (f < T.ign2A) return Math.floor(lin(f, T.ign1A, T.ign1B, 0, 10));
  if (f < T.ign3A) return Math.floor(lin(f, T.ign2A, T.ign2B, 10, 20));
  if (f < T.litA) return Math.floor(lin(f, T.ign3A, T.ign3B, 20, 37));
  return Math.ceil(lin(f, T.litA, T.litB, 37, 0));
};

// Volume de la prochaine sonnerie : ×2^N.
export const volume = (n: number) => {
  const v = Math.pow(2, n);
  if (v >= 1e9) {
    const m = Math.round(v / 1e9);
    return `×${m} MILLIARD${m > 1 ? "S" : ""}`;
  }
  return `×${fmt(v)}`;
};
