import timings from "../../../../episodes/2026-11-07-bouffe-un-de-ces-quatre/words.json";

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

export const T = {
  jeudi: motG("s01b", 5),
  oui2: motG("s03e", 2),
  ex: debutG("c2"),
  trois: motG("s04d", 3),
  agenda: motG("s06", 6),
  mars: motG("s06b", 4),
  juillet: motG("s08", 7),
};

type Cle = { t: number; v: number; rampe?: number };
const lire = (cles: Cle[], f: number) => {
  let cur = cles[0].v;
  for (const c of cles.slice(1)) {
    if (f < c.t) break;
    cur = !c.rampe ? c.v : cur + (c.v - cur) * Math.min(1, (f - c.t) / c.rampe);
  }
  return cur;
};

// Nombre de dîners prévus.
const DINERS: Cle[] = [
  { t: 0, v: 0 },
  { t: T.jeudi, v: 1 },
  { t: T.oui2, v: 2 },
  { t: T.ex, v: 3 },
  { t: T.trois, v: 6, rampe: 12 },
  { t: T.agenda, v: 47, rampe: 40 },
];
export const diners = (f: number) => Math.round(lire(DINERS, f));

// Prochain soir libre.
export const soirLibre = (f: number): { label: string; value: string } => {
  if (f >= T.juillet) return { label: "SOIR LIBRE DE LÉO", value: "JUILLET" };
  if (f >= T.mars) return { label: "SOIR LIBRE", value: "18 MARS" };
  if (f >= T.agenda) return { label: "SOIR LIBRE", value: "JANVIER ?" };
  if (f >= T.trois) return { label: "SOIR LIBRE", value: "LE 28" };
  if (f >= T.ex) return { label: "SOIR LIBRE", value: "DIMANCHE" };
  if (f >= T.oui2) return { label: "SOIR LIBRE", value: "SAMEDI" };
  if (f >= T.jeudi) return { label: "SOIR LIBRE", value: "DEMAIN" };
  return { label: "SOIR LIBRE", value: "CE SOIR" };
};
