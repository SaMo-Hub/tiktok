import { interpolate } from "remotion";
import timings from "../../../../episodes/2026-11-03-batterie-ton-energie/words.json";

// Ligne de temps commune au bandeau et aux plans : niveau de batterie (= ton énergie) et heure,
// en frames globales. Les plans la lisent avec o + f (o = début du plan).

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

// 0,6 s après la voix : la glissade finale qui referme la boucle.
export const DUREE = Math.ceil((timings.duration + 0.6) * FPS);

const ticks = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => Math.round(a + ((b - a) * i) / Math.max(1, n - 1)));

// Chaque vidéo regardée coûte 1 % : six vidéos, puis « comme celle-ci ».
export const SWIPES = [...ticks(motG("s03b", 2), motG("s03b", 11), 6), motG("s03c", 1)];

const REGLE = debutG("s02");
type K = [number, number];
const NIVEAU: K[] = [
  [0, 1],
  [REGLE + 7, 1],
  [REGLE + 8, 100],
  ...SWIPES.flatMap((t, i): K[] => [[t, 100 - i], [t + 2, 99 - i]]),
  [debutG("c1") + 4, 93],
  [motG("c1", 2), 20],
  [debutG("s04"), 20],
  [debutG("s04d"), 17],
  [motG("s04d", 4), 17],
  [motG("s04d", 6) + 15, 6],
  [debutG("c2") + 4, 6],
  [motG("c2", 2), 5],
  [debutG("s05"), 5],
  [debutG("c3"), 2],
  [motG("c3", 2), 1],
  [motG("s07b", 0), 1],
  [motG("s07b", 0) + 4, 2],
  [motG("s07b", 7), 2],
  [motG("s07b", 9), 10],
  [motG("s08", 8), 10],
  [DUREE - 16, 1],
  [DUREE, 1],
];

const HEURE: K[] = [
  [0, 18 * 60 + 51],
  [REGLE + 7, 18 * 60 + 51],
  [REGLE + 8, 7 * 60],
  [debutG("s03"), 7 * 60 + 30],
  [debutG("s03b"), 8 * 60],
  [debutG("c1") + 4, 8 * 60 + 10],
  [motG("c1", 2), 11 * 60 + 30],
  [debutG("s04c"), 11 * 60 + 40],
  [motG("s04c", 8), 11 * 60 + 40],
  [motG("s04c", 10), 11 * 60 + 43],
  [debutG("s04d"), 11 * 60 + 45],
  [motG("s04d", 4), 11 * 60 + 45],
  [motG("s04d", 6) + 15, 12 * 60 + 30],
  [debutG("c2") + 4, 12 * 60 + 32],
  [motG("c2", 2), 15 * 60 + 20],
  [debutG("c3") + 4, 15 * 60 + 25],
  [motG("c3", 2), 18 * 60 + 40],
  [motG("s08", 8), 18 * 60 + 45],
  [DUREE, 18 * 60 + 51],
];

const courbe = (k: K[], f: number) => {
  // les clés sont dans l'ordre du temps ; interpolate exige des abscisses strictement croissantes
  const xs: number[] = [];
  const ys: number[] = [];
  for (const [x, y] of k) {
    const x2 = xs.length && x <= xs[xs.length - 1] ? xs[xs.length - 1] + 0.001 : x;
    xs.push(x2);
    ys.push(y);
  }
  return interpolate(f, xs, ys, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
};

export const energie = (f: number) => Math.max(1, Math.round(courbe(NIVEAU, f)));
export const heure = (f: number) => Math.floor(courbe(HEURE, f));
export const hhmm = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(Math.floor(min) % 60).padStart(2, "0")}`;
export const couleurNiveau = (n: number) => (n > 50 ? "#2FB357" : n > 20 ? "#F5C530" : "#D8343A");
