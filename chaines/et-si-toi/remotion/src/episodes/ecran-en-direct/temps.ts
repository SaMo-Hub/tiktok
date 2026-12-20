import timings from "../../../../episodes/2026-11-07-ecran-en-direct/words.json";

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
// Début du i-ème mot d'une scène (le dernier si l'alignement a fusionné des mots).
export const motG = (id: string, i: number) => {
  const l = mots.filter((x) => x.scene === id);
  if (!l.length) throw new Error(`scène sans mots : ${id}`);
  return fr(l[Math.min(i, l.length - 1)].start);
};

export const DUREE = Math.ceil(timings.duration * FPS);

export const T = {
  console: debutG("s03c") + 12,
  honte: motG("s04d", 5),
  telephone: motG("s05c", 5),
  papa: motG("s07", 3),
  canape: debutG("s08b"),
};

// Qui est en direct sur la télé.
export const direct = (f: number) => (f >= T.papa ? "PAPA" : "TOI");

// Punition en cours.
export const punition = (f: number): { label: string; value: string } => {
  if (f >= T.canape) return { label: "PUNITION DE PAPA", value: "CANAPÉ" };
  if (f >= T.telephone) return { label: "PUNITION", value: "TÉLÉPHONE" };
  if (f >= T.honte) return { label: "PUNITION", value: "LA HONTE" };
  if (f >= T.console) return { label: "PUNITION", value: "CONSOLE" };
  return { label: "PUNITION", value: "AUCUNE" };
};
