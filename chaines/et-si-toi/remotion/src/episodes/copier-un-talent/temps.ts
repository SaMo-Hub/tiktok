import timings from "../../../../episodes/2026-11-14-copier-un-talent/words.json";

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

// « TALENTS COPIÉS » / « TA FIERTÉ ». L'ouverture montre l'état d'après la frénésie de copies (boucle).
export const T = {
  regle: debutG("s02"),
  t1: debutG("s03b"),
  f60: motG("s03c", 10),
  t2: debutG("s04b"),
  f30: motG("s04d", 5),
  t3: motG("s05b", 2),
  f10: motG("s05d", 10),
  t4: motG("s06", 5),
  t5: motG("s06", 7),
  t6: motG("s06", 9),
  t47: debutG("s06b"),
  f0: motG("s06b", 3),
  fier: motG("s08d", 6),
};

export type Etat = { talents: string; fierte: string; rouge?: boolean; vert?: boolean };

export const etat = (f: number): Etat => {
  if (f < T.regle) return { talents: "47", fierte: "0 %", rouge: true };
  const talents =
    f < T.t1 ? 0 : f < T.t2 ? 1 : f < T.t3 ? 2 : f < T.t4 ? 3 : f < T.t5 ? 4 : f < T.t6 ? 5 : f < T.t47 ? 6
      : Math.round(Math.min(47, 6 + ((f - T.t47) / 18) * 41));
  const fierte = f < T.f60 ? 100 : f < T.f30 ? 60 : f < T.f10 ? 30 : f < T.f0 ? 10 : f < T.fier ? 0 : 100;
  return { talents: String(talents), fierte: `${fierte} %`, rouge: fierte <= 30, vert: f >= T.fier };
};
