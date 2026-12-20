import timings from "../../../../episodes/2026-11-04-pensees-en-sous-titres/words.json";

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

export const T = {
  delicieux: motG("s01", 4),
  immonde: motG("s01", 4) + 8,
  ohNon: motG("s02", 7),
  encore: motG("s02b", 0),
  lisible: motG("s02b", 3),
  rien1: motG("s03", 7),
  rien2: motG("s03", 8),
  faim: motG("s03", 10) + 8,
  ex: motG("s03", 10) + 24,
  stop: debutG("s03b") + 1,
  ecrase: motG("s04", 5),
  pardon: motG("s04", 10),
  censure: motG("s04", 11) + 2,
  censures: motG("s04", 15),
  mariage: debutG("s05"),
  souris: motG("s05b", 1),
  divorce: motG("s05b", 4),
  fourchette: motG("s05c", 1),
  gateau: motG("s05c", 5),
  prive: motG("s05c", 8),
  pourquoi: debutG("s06"),
  valeurs: motG("s06b", 1),
  seuls: motG("s06b", 6),
  defaut: debutG("s06c"),
  perfection: motG("s06d", 0),
  stylos: motG("s06d", 2),
  fixe: motG("s06e", 3),
  embauche: motG("s06e", 5),
  honnete: motG("s06e", 8),
  salut: motG("s07", 8),
  tard: motG("s07", 11),
  ce2: debutG("s07b") + 1,
  lit: motG("s07c", 1),
  rougit: motG("s07c", 3),
  invite: motG("s07c", 6),
  cuisine: motG("s08", 2),
  puree: motG("s08b", 2),
  imm: motG("s08b", 2) + 12,
};

// Bandeau : ce que tu dis / ce que tu penses.
export const BANDEAU: [number, string, string][] = [
  [0, "…", "…"],
  [T.delicieux, "DÉLICIEUX", "…"],
  [T.immonde, "DÉLICIEUX", "IMMONDE"],
  [T.ohNon, "…", "OH NON"],
  [T.rien1, "…", "RIEN"],
  [T.faim, "…", "J'AI FAIM"],
  [T.ex, "…", "MON EX ?!"],
  [T.stop, "…", "STOP !"],
  [T.pardon, "PARDON", "…"],
  [T.censure, "PARDON", "#@!%&"],
  [T.souris, "HAHA", "…"],
  [T.divorce, "HAHA", "DIVORCE ?"],
  [T.valeurs, "VALEURS", "…"],
  [T.seuls, "VALEURS", "DÉSESPOIR"],
  [T.perfection, "PERFECTION", "…"],
  [T.stylos, "PERFECTION", "STYLOS"],
  [T.salut, "SALUT", "…"],
  [T.ce2, "SALUT", "JE T'AIME"],
  [T.puree, "MIAM", "…"],
  [T.imm, "MIAM", "IMM…"],
];

export const bandeauA = (f: number) => {
  let i = 0;
  while (i + 1 < BANDEAU.length && f >= BANDEAU[i + 1][0]) i++;
  return { dis: BANDEAU[i][1], pense: BANDEAU[i][2], depuis: f - BANDEAU[i][0], i };
};
