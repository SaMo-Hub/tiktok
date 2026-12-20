import timings from "../../../../episodes/2026-11-12-doubler-de-taille/words.json";

// Ligne de temps commune au bandeau et aux plans (frames globales).
// n = nombre d'heures écoulées depuis 7 h (taille = 1,75 m × 2^n).

const FPS = 30;
type M = { text: string; start: number; end: number; scene: string };
const mots = timings.words as M[];
const fr = (t: number) => Math.round(t * FPS);

export const debutG = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return fr(s.start);
};
// Début du i-ème mot d'une scène (le dernier si l'alignement a fusionné des mots).
export const motG = (id: string, i: number) => {
  const l = mots.filter((x) => x.scene === id);
  if (!l.length) throw new Error(`scène sans mots : ${id}`);
  return fr(l[Math.min(i, l.length - 1)].start);
};

export const DUREE = Math.ceil(timings.duration * FPS);

// [frame, n] : l'ouverture montre l'état de la fin (boucle).
const CLES: [number, number][] = [
  [0, 22],
  [motG("s01b", 1), 0],
  [motG("s03", 0), 1],
  [motG("s04", 0), 2],
  [motG("c1", 3), 5],
  [motG("c2", 3), 9],
  [motG("s07", 0), 13],
  [motG("c3", 3), 18],
  [motG("s09", 0), 22],
];
const PAS = 3; // frames par heure quand le compteur défile

export const niveau = (f: number): number => {
  let i = 0;
  for (let k = 0; k < CLES.length; k++) if (f >= CLES[k][0]) i = k;
  const [t, n] = CLES[i];
  if (i === 0) return n;
  const n0 = CLES[i - 1][1];
  if (n <= n0) return n;
  return Math.min(n, n0 + 1 + Math.floor((f - t) / PAS));
};

export const heure = (n: number) => {
  const h = (7 + n) % 24;
  return h === 12 ? "MIDI" : h === 0 ? "MINUIT" : `${h} H`;
};

const grp = (v: number) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
export const taille = (n: number) => {
  const m = 1.75 * 2 ** n;
  if (n === 0) return "1,75 M";
  if (n === 1) return "3,50 M";
  if (m < 1000) return `${grp(m)} M`;
  const km = m / 1000;
  if (km < 50) return `${km.toFixed(1).replace(".", ",")} KM`;
  return `${grp(km)} KM`;
};
