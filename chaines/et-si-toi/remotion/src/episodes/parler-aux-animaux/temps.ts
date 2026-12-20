import timings from "../../../../episodes/2026-11-12-parler-aux-animaux/words.json";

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

// « TU ES SON … » / « SA NOTE ». L'ouverture montre l'état de la fin (boucle).
export const T = {
  regle: debutG("s02"),
  deux: debutG("s03c"),
  serveur: motG("s03c", 10),
  chaton: motG("s04d", 11),
  une: debutG("s05c"),
  radiateur: motG("s05c", 10),
  ignores: motG("s06", 12),
  cinq: motG("s06c", 4),
  bisou: motG("s07", 8) + 18,
};

export type Etat = { role: string; note: string; rouge?: boolean; vert?: boolean };

export const etat = (f: number): Etat => {
  if (f < T.regle) return { role: "RADIATEUR", note: "1/5", rouge: true };
  if (f < T.deux) return { role: "MAÎTRE ?", note: "?/5" };
  if (f < T.serveur) return { role: "MAÎTRE ?", note: "2/5", rouge: true };
  if (f < T.chaton) return { role: "SERVEUR", note: "2/5", rouge: true };
  if (f < T.une) return { role: "CHATON", note: "2/5", rouge: true };
  if (f < T.radiateur) return { role: "CHATON", note: "1/5", rouge: true };
  if (f < T.ignores) return { role: "RADIATEUR", note: "1/5", rouge: true };
  if (f < T.cinq) return { role: "INCONNU", note: "1/5", rouge: true };
  if (f < T.bisou) return { role: "INCONNU", note: "5/5", vert: true };
  return { role: "RADIATEUR", note: "1/5", rouge: true };
};
