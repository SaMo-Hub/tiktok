import timings from "../../../../episodes/2026-11-06-gros-mot-un-euro/words.json";

// Ligne de temps commune au bandeau, aux plans et à la feuille de bruitages (frames globales ; un plan les lit avec T.x - o).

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
export const motG = (id: string, i: number) => {
  const m = mots.filter((x) => x.scene === id)[i];
  if (!m) throw new Error(`mot ${i} absent de ${id}`);
  return fr(m.start);
};

export const DUREE = Math.ceil(timings.duration * FPS);

// Bips de censure (frames globales) : un bip = un gros mot = un euro.
const RAFALE = Array.from({ length: 7 }, (_, i) => debutG("s06x") + 1 + Math.round(i * 0.19 * FPS));
export const BIPS = {
  ouverture: debutG("s00") + 1,
  retro: debutG("s03x") + 1,
  camion: [0, 9, 18].map((k) => debutG("s03y") + 1 + k),
  salut: debutG("s04x") + 1,
  cava: debutG("s04y") + 1,
  orteil: debutG("s05x") + 1,
  rafale: RAFALE,
  fin: debutG("s10x") + 1,
};

export const T = {
  perdu: [motG("s03e", 2), finG("s03e") - 4] as [number, number],
  meuble: [debutG("s06x"), finG("s06x")] as [number, number],
  bocal: motG("s07b", 6),
  mamie: motG("s08", 4),
};

type Cle = { t: number; v: number; rampe?: number; coupe?: boolean };
const lire = (cles: Cle[], f: number) => {
  let cur = cles[0].v;
  for (const c of cles.slice(1)) {
    if (f < c.t) break;
    cur = c.coupe || !c.rampe ? c.v : cur + (c.v - cur) * Math.min(1, (f - c.t) / c.rampe);
  }
  return cur;
};

// Ton compte, en euros.
const COMPTE: Cle[] = [
  { t: 0, v: 300 },
  { t: BIPS.ouverture, v: 299 },
  { t: BIPS.retro, v: 298 },
  { t: BIPS.camion[0], v: 297 },
  { t: BIPS.camion[1], v: 296 },
  { t: BIPS.camion[2], v: 295 },
  { t: T.perdu[0], v: 253, rampe: T.perdu[1] - T.perdu[0] },
  { t: T.meuble[0], v: 141, rampe: T.meuble[1] - T.meuble[0] - 6 },
  { t: BIPS.fin, v: 140 },
];
export const compte = (f: number) => Math.round(lire(COMPTE, f));

// Le compte de Léo (pastille au-dessus de sa tête).
const LEO: Cle[] = [
  { t: 0, v: 80 },
  { t: BIPS.salut, v: 79 },
  { t: BIPS.cava, v: 78 },
  { t: debutG("s05"), v: 3, coupe: true },
  { t: motG("s05b", 2), v: 0, rampe: 14 },
  { t: BIPS.orteil, v: -1 },
];
export const leo = (f: number) => Math.round(lire(LEO, f));

// Nombre de gros mots du meuble (compteur ×N).
export const meubleN = (f: number) => Math.round(lire([{ t: 0, v: 0 }, { t: T.meuble[0], v: 112, rampe: T.meuble[1] - T.meuble[0] - 6 }], f));

export const encaisse = (f: number) => (f >= T.mamie ? "MAMIE" : f >= T.bocal ? "LE BOCAL" : "???");

export const euros = (n: number) => `${n < 0 ? "−" : ""}${Math.abs(n)} €`;
