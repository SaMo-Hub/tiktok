import timings from "../../../../episodes/2026-11-19-sourdine/words.json";

// Ligne de temps commune au bandeau et aux plans (frames globales) : personnes en sourdine, bruit, appels.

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

// Le clic de l'ouverture tombe 3 frames après le début (le pouce appuie).
export const CLIC0 = 3;

// Chaque mise en sourdine (frame globale) : collègue, frère, belle-mère, voisin, bébé, klaxonneur,
// puis la rafale jusqu'à 47, puis maman (48).
const rafaleA = motG("s10", 12) + 8;
const rafaleB = motG("s10", 14) + 4;
export const RAFALE = Array.from({ length: 41 }, (_, i) => Math.round(rafaleA + ((rafaleB - rafaleA) * i) / 40));
export const MUETS: number[] = [
  CLIC0,
  motG("s06", 7) + 2,
  motG("s09", 0) + 2,
  motG("s10", 4) + 6,
  motG("s10", 8) + 6,
  motG("s10", 12) + 4,
  ...RAFALE,
  motG("s12", 0) + 2,
].sort((a, b) => a - b);
// Le son rendu à maman.
export const RENDU = motG("s19", 6) + 2;

// Appels muets de maman : le premier sur « rappelle », le 2e sur « Encore », puis jusqu'à 11.
const a3 = motG("s14", 2);
const a11 = motG("s14", 4) - 2;
export const APPELS: number[] = [motG("s13", 5), motG("s14", 0), ...Array.from({ length: 9 }, (_, i) => Math.round(a3 + ((a11 - a3) * i) / 8))];
export const BASCULE = debutG("s13");

export type Etat = { n: number; db: number; appels: number; bascule: boolean };
export const etat = (f: number): Etat => {
  let n = MUETS.filter((k) => k <= f).length;
  if (f >= RENDU) n -= 1;
  const db = Math.round(12 + 73 * Math.exp(-n / 6));
  const appels = APPELS.filter((k) => k <= f).length;
  return { n, db, appels, bascule: f >= BASCULE };
};
