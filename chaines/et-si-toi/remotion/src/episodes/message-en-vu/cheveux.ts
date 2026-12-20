import { interpolate } from "remotion";
import timings from "../../../../episodes/2026-11-04-message-en-vu/words.json";

// Ligne de temps commune au bandeau et aux plans : cheveux restants (frames globales).
// Les plans la lisent avec o + f (o = début du plan).

const FPS = 30;
type M = { text: string; start: number; end: number; scene: string };
const mots = timings.words as M[];
const fr = (t: number) => Math.round(t * FPS);

export const debutG = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return fr(s.start);
};
export const motG = (id: string, i: number) => fr(mots.filter((x) => x.scene === id)[i].start);

export const DUREE = Math.ceil(timings.duration * FPS);
export const TOTAL = 100000;

type K = [number, number];
const NIVEAU: K[] = [
  [0, TOTAL],
  [motG("s01b", 2), TOTAL],
  [motG("s01b", 2) + 1, TOTAL - 1],
  [motG("s03", 13), TOTAL - 1],
  [motG("s03", 13) + 1, TOTAL - 2],
  [motG("s03", 17), TOTAL - 2],
  [motG("s03", 17) + 1, TOTAL - 3],
  [motG("s04b", 0), TOTAL - 3],
  [debutG("s05"), 88000],
  [debutG("s06"), 82000],
  [motG("s06", 3), 82000],
  [motG("s06", 3) + 8, 66000],
  [motG("s06", 8), 66000],
  [motG("s06", 8) + 8, 34000],
  [motG("s06", 12), 34000],
  [motG("s06", 12) + 6, 0],
  [DUREE, 0],
];

const courbe = (k: K[], f: number) => {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [x, y] of k) {
    const x2 = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 0.001 : x;
    xs.push(x2);
    ys.push(y);
  }
  return interpolate(f, xs, ys, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

export const cheveux = (f: number) => Math.max(0, Math.round(courbe(NIVEAU, f)));
// Part visible de la chevelure (0 à 1) : les 12 mèches dessinées.
export const touffe = (f: number) => cheveux(f) / TOTAL;
export const couleurCheveux = (n: number) => (n > 66000 ? "#F4F4F8" : n > 30000 ? "#F5C530" : "#D8343A");
