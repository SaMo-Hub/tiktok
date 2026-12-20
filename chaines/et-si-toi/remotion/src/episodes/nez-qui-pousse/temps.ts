import { spring } from "remotion";
import timings from "../../../../episodes/2026-11-05-nez-qui-pousse/words.json";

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
export const motG = (id: string, i: number) => {
  const m = mots.filter((x) => x.scene === id)[i];
  if (!m) throw new Error(`mot ${i} absent de ${id}`);
  return fr(m.start);
};

export const DUREE = Math.ceil(timings.duration * FPS);

// Instants clés.
export const T = {
  pousse0: motG("s02b", 7) + 11, // « jamais. » → +1 cm
  enBas: motG("s03", 0) + 4, // message « JE SUIS EN BAS » envoyé
  arrive: motG("s03b", 3) + 6, // « J'ARRIVE DANS 2 MIN ! »
  cava: [motG("s04", 2), motG("s04", 6), motG("s04", 9) + 4, motG("s04", 13)],
  cavaRafale: [motG("s04b", 2), motG("s04b", 5) + 10] as [number, number],
  mignon: motG("s04c", 10) + 3,
  pasVu: motG("s05b", 8) + 3,
  reunion: [motG("s05c", 2), finG("s05c") - 6] as [number, number],
  v1: motG("s07", 5) + 5,
  v2: motG("s07b", 8) + 5,
  v3: motG("s07c", 5) + 7,
  retrecit: [motG("s07d", 0), motG("s07d", 9)] as [number, number],
  cavaFin: motG("s08b", 1) + 5,
};

// Longueur du nez en cm : [frame, valeur, rampe en frames (0 = saut avec ressort), coupe (saut sec)].
type Cle = { t: number; v: number; rampe?: number; coupe?: boolean };
const CLES: Cle[] = [
  { t: 0, v: 120 },
  { t: debutG("s02"), v: 0, coupe: true },
  { t: T.pousse0, v: 1 },
  { t: T.enBas, v: 2 },
  { t: T.arrive, v: 3 },
  { t: T.cava[0], v: 4 },
  { t: T.cava[1], v: 5 },
  { t: T.cava[2], v: 6 },
  { t: T.cava[3], v: 7 },
  { t: T.cavaRafale[0], v: 26, rampe: T.cavaRafale[1] - T.cavaRafale[0] },
  { t: T.mignon, v: 27 },
  { t: T.pasVu, v: 28 },
  { t: T.reunion[0], v: 120, rampe: T.reunion[1] - T.reunion[0] },
  { t: T.v1, v: 119 },
  { t: T.v2, v: 118 },
  { t: T.v3, v: 117 },
  { t: T.retrecit[0], v: 0, rampe: T.retrecit[1] - T.retrecit[0] },
  { t: T.cavaFin, v: 1 },
];

const easeIn = (x: number) => x * x * (3 - 2 * x);

// Valeur exacte (bandeau) ; liss = true : avec le rebond des sauts (dessin du nez).
const valeur = (f: number, liss: boolean) => {
  let cur = CLES[0].v;
  for (const c of CLES.slice(1)) {
    if (f < c.t) break;
    const prev = cur;
    if (c.coupe) cur = c.v;
    else if (c.rampe) cur = prev + (c.v - prev) * easeIn(Math.min(1, (f - c.t) / c.rampe));
    else cur = liss ? prev + (c.v - prev) * spring({ frame: f - c.t, fps: FPS, config: { damping: 7, stiffness: 300, mass: 0.6 } }) : c.v;
  }
  return cur;
};
export const nezA = (f: number) => Math.max(0, valeur(f, true));
export const nezCm = (f: number) => Math.round(valeur(f, false));

// Longueur dessinée (repère de la tête, rayon 95) : 9 unités par cm + un bout de 10.
export const nezL = (cm: number) => (cm <= 0.02 ? 0 : Math.min(1, cm * 4) * 10 + cm * 9);

export const fmtNez = (cm: number) => {
  if (cm < 100) return `${cm} CM`;
  const m = Math.floor(cm / 100);
  const r = cm % 100;
  return r ? `${m} M ${String(r).padStart(2, "0")}` : `${m} M`;
};

// Heure affichée : [frame, minutes depuis minuit, rampe].
const HEURES: Cle[] = [
  { t: 0, v: 12 * 60 },
  { t: debutG("s02"), v: 7 * 60, coupe: true },
  { t: debutG("c1"), v: 8 * 60 + 2, coupe: true },
  { t: debutG("c2"), v: 9 * 60, coupe: true },
  { t: debutG("s04"), v: 9 * 60 + 40, rampe: finG("s04b") - debutG("s04") },
  { t: debutG("s04c"), v: 9 * 60 + 45, coupe: true },
  { t: debutG("c3"), v: 10 * 60 + 30, coupe: true },
  { t: debutG("s05c"), v: 11 * 60 + 30, rampe: finG("s05c") - debutG("s05c") },
  { t: debutG("s06"), v: 12 * 60, coupe: true },
  { t: debutG("s07"), v: 12 * 60 + 1, coupe: true },
  { t: debutG("s07b"), v: 12 * 60 + 2, coupe: true },
  { t: debutG("s07c"), v: 12 * 60 + 3, coupe: true },
  { t: T.retrecit[0], v: 16 * 60 + 30, rampe: T.retrecit[1] - T.retrecit[0] },
  { t: debutG("s08"), v: 20 * 60 + 15, coupe: true },
];
export const heureA = (f: number) => {
  let cur = HEURES[0].v;
  for (const c of HEURES.slice(1)) {
    if (f < c.t) break;
    cur = c.coupe || !c.rampe ? c.v : cur + (c.v - cur) * Math.min(1, (f - c.t) / c.rampe);
  }
  const m = Math.floor(cur);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
