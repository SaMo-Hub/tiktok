import timings from "../../../../episodes/2026-11-10-loyer-en-sommeil/words.json";

// Ligne de temps commune au bandeau et aux plans (frames globales).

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

// Sommeil : toi 8 h, le proprio 6 h 30 au naturel. L'ouverture montre l'état après les charges.
export const T = {
  regle: debutG("s02"),
  studio: motG("s03", 3),
  charges: motG("s04b", 3),
  canape: motG("s06b", 6),
  bain: motG("s06c", 5),
  placard: motG("s06d", 5),
  leo: debutG("s07"),
};

export type Etat = { toi: string; autre: string; label: string; rouge?: boolean };

export const etat = (f: number): Etat => {
  const P = "TON PROPRIO";
  if (f < T.regle) return { toi: "2 H 30", autre: "12 H", label: P };
  if (f < T.studio) return { toi: "8 H", autre: "6 H 30", label: P };
  if (f < T.charges) return { toi: "4 H", autre: "10 H 30", label: P };
  if (f < T.canape) return { toi: "2 H 30", autre: "12 H", label: P };
  if (f < T.bain) return { toi: "8 H 30", autre: "12 H", label: P };
  if (f < T.placard) return { toi: "10 H 30", autre: "12 H", label: P };
  if (f < T.leo) return { toi: "12 H", autre: "12 H", label: P };
  return { toi: "12 H", autre: "2 H", label: "LÉO", rouge: true };
};
