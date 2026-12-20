import timings from "../../../../episodes/2026-11-08-je-commence-lundi/words.json";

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

// Les « je commence lundi » : chaque report repousse lundi d'une semaine (7 dimanches de plus).
export const T = {
  flashback: debutG("s02"),
  report1: motG("s03", 7),
  sem1A: debutG("s03b"),
  sem1B: finG("s03c"),
  report2: motG("s04b", 5),
  sem2A: debutG("s04c"),
  sem2B: finG("s04d"),
  // reports 3, 4, 5 : ménage, impôts, Mamie tamponnés « LUNDI » ; 6 et 7 : les pages qui volent.
  reports: [motG("s05b", 0), motG("s05b", 1), motG("s05b", 2), motG("s05b", 2) + 10, motG("s05b", 2) + 18],
  lundi: debutG("s08"),
  report8: motG("s09c", 2),
};

// Nombre de « je commence lundi » dits.
export const reports = (f: number) => {
  if (f < T.flashback) return 7;
  if (f >= T.report8) return 8;
  if (f >= T.lundi) return 7;
  let n = 0;
  if (f >= T.report1) n = 1;
  if (f >= T.report2) n = 2;
  T.reports.forEach((t) => {
    if (f >= t) n += 1;
  });
  return n;
};

// Dimanches de suite (1 = le dimanche de la pizza).
export const dimanches = (f: number) => {
  if (f < T.flashback) return 50;
  if (f >= T.lundi) return 0;
  if (f < T.sem1A) return 1;
  if (f < T.sem1B) return Math.floor(lin(f, T.sem1A, T.sem1B - 6, 2, 8));
  if (f < T.sem2A) return 8;
  if (f < T.sem2B) return Math.floor(lin(f, T.sem2A, T.sem2B - 6, 9, 15));
  if (f < T.reports[0]) return 15;
  return Math.floor(lin(f, T.reports[0], T.reports[4] + 8, 16, 50));
};
