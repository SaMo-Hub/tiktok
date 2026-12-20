import timings from "../../../../episodes/2026-11-05-encore-cinq-minutes/words.json";

// Instants clés de l'épisode, en frames globales (communs au bandeau et aux plans ; un plan les lit avec T.x - o).

const FPS = 30;
type M = { text: string; start: number; end: number; scene: string };
const mots = timings.words as M[];
const fr = (t: number) => Math.round(t * FPS);

export const debutG = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return fr(s.start);
};
export const motG = (id: string, i: number) => {
  const m = mots.filter((x) => x.scene === id)[i];
  if (!m) throw new Error(`mot ${i} absent de ${id}`);
  return fr(m.start);
};

export const DUREE = Math.ceil(timings.duration * FPS);

// Appuis sur « ENCORE 5 MIN » (la main frappe le bouton à ces instants).
export const T = {
  ouv: [motG("s01", 0) + 2, motG("s01", 2), motG("s01", 4)],
  ouvDefile: motG("s01b", 1),
  mardi: motG("s01b", 4),
  regleAppui: motG("s02", 3),
  regleHeure: motG("s02", 8),
  toi: motG("s02b", 0),
  monde: motG("s02b", 4),
  reunionAppui: motG("s03", 11),
  reunionFin: debutG("s03b"),
  main: motG("s04", 10),
  carte1: debutG("c1"),
  date: motG("s05", 2),
  carte2: debutG("c2"),
  permis: [motG("s06", 0), motG("s06", 0) + 6, motG("s06", 1)],
  carte3: debutG("c3"),
  lundi: [motG("s07", 7), motG("s07", 8), motG("s07", 9)],
  enfin: motG("s07", 10),
  vingtSept: motG("s07b", 5),
  boucle: [motG("s09b", 0), motG("s09b", 4), motG("s09b", 6)],
};

// Nombre d'appuis en vigueur, pour le bandeau : paliers [frame, n] et rampe vers 27 après « Enfin… ».
const PALIERS: [number, number][] = [
  [0, 0], [T.ouv[0], 1], [T.ouv[1], 2], [T.ouv[2], 3],
  [debutG("s02"), 0], [T.regleAppui, 1],
  [debutG("s03"), 0], [T.reunionAppui, 1],
  [T.carte1, 0], [T.date, 1],
  [T.carte2, 0], [T.permis[0], 1], [T.permis[1], 2], [T.permis[2], 3],
  [T.carte3, 0], [T.lundi[0], 1], [T.lundi[1], 2], [T.lundi[2], 3],
];

export const appuisA = (f: number): number => {
  if (f >= T.vingtSept) return 27;
  if (f >= T.enfin) return Math.min(27, 3 + Math.floor(((f - T.enfin) / (T.vingtSept - T.enfin)) * 24));
  let n = 0;
  for (const [t, v] of PALIERS) if (f >= t) n = v;
  return n;
};

// Le bandeau affiche « ??? » pendant le défilement de l'ouverture.
export const mystereA = (f: number) => f >= T.ouvDefile && f < debutG("s02");

export const dormi = (n: number) => {
  const min = n * 5;
  if (min < 60) return `${min} MIN`;
  const h = Math.floor(min / 60);
  const r = min % 60;
  return r ? `${h} H ${String(r).padStart(2, "0")}` : `${h} H`;
};
export const monde = (n: number) => `${n} H`;
