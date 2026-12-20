import timings from "../../../../episodes/2026-11-16-frigo-pour-rien/words.json";

// Ligne de temps commune au bandeau et aux plans (frames globales) : ouvertures du frigo et poids.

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

const reparti = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => Math.round(a + ((b - a) * (i + 0.5)) / n));

// Ouvertures du frigo : [ouverture, fermeture] en frames globales.
export type Porte = [number, number];

// Ennui : 2 ouvertures lentes puis 3 rapides avant « Cinq kilos ».
const rapE = (() => {
  const a = motG("s09", 1);
  const b = motG("s09", 5) - 3;
  const pas = (b - a) / 3;
  return [0, 1, 2].map((i) => [Math.round(a + i * pas + 1), Math.round(a + i * pas + pas * 0.62)] as Porte);
})();
export const PORTES_ENNUI: Porte[] = [[motG("s07", 6), motG("s08", 1)], [motG("s08", 3), motG("s09", 0)], ...rapE];

// Télétravail : une ouverture jouée, puis 7 en montage sauté.
export const PORTE_TELE: Porte = [motG("s10", 7), Math.min(finG("s10"), motG("s10", 9) + 8)];
export const SAUTS_TELE = reparti(motG("s11", 0), motG("s11", 5) - 2, 7);

// La file d'invités : 120 ouvertures.
export const QUEUE_A = motG("s19", 7);
export const QUEUE_B = motG("s20", 5);
export const SAUTS_QUEUE = reparti(QUEUE_A, QUEUE_B, 120);

// Chaque prise de kilo (frame globale).
export const KILOS: number[] = [
  motG("s02", 0),
  motG("s03", 10),
  ...PORTES_ENNUI.map((p) => p[1]),
  PORTE_TELE[1],
  ...SAUTS_TELE,
  motG("s16", 0),
  ...SAUTS_QUEUE,
].sort((a, b) => a - b);

export const POIDS0 = 70;

export type Etat = { n: number; kg: number; dernier: number };
export const etat = (f: number): Etat => {
  let n = 0;
  let dernier = -1000;
  for (const k of KILOS) {
    if (k <= f) {
      n++;
      dernier = k;
    } else break;
  }
  return { n, kg: POIDS0 + n, dernier };
};

// Embonpoint du rig en fonction du poids : visible dès le premier kilo, boule à 200 kg.
export const ventreDe = (kg: number) => {
  const d = Math.max(0, kg - POIDS0);
  return d <= 15 ? Math.pow(d / 15, 0.6) : 1 + (d - 15) / 52;
};

// Ventre à la frame globale g, avec le « pouf » de chaque nouveau kilo.
export const ventreA = (g: number) => {
  const e = etat(g);
  const dt = g - e.dernier;
  const pouf = dt >= 0 && dt < 14 ? Math.sin((dt / 14) * Math.PI) * 0.18 * Math.exp(-dt / 10) : 0;
  return ventreDe(e.kg) * (1 + pouf) + (e.n > 0 ? pouf * 0.4 : 0);
};
