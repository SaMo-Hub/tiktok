import timings from "../../../../episodes/2026-11-09-excuse-devient-vraie/words.json";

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

// Tes excuses (toutes devenues vraies) : 4 à l'ouverture (état final), puis l'histoire reprend au lundi.
export const T = {
  regle: debutG("s02"),
  gastro: motG("s03b", 7),
  chien: motG("s05b", 3),
  loto: motG("s06c", 9),
  gastro2: motG("s08", 12),
};

export const excuses = (f: number) => {
  if (f < T.regle) return 4;
  if (f < T.gastro) return 0;
  if (f < T.chien) return 1;
  if (f < T.loto) return 2;
  if (f < T.gastro2) return 3;
  return 4;
};
