import { interpolate } from "remotion";
import timings from "../../../../episodes/2026-11-21-pire-honte/words.json";

// Ligne de temps commune au bandeau et aux plans (frames globales) : témoins et rediffusions de ta honte.

const FPS = 30;
type M = { text: string; start: number; end: number; scene: string };
const mots = timings.words as M[];
const fr = (t: number) => Math.round(t * FPS);
const sc = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return s;
};
const norm = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

export const debutG = (id: string) => fr(sc(id).start);
export const finG = (id: string) => fr(sc(id).end);
const trouve = (id: string, texte: string, occ: number) => {
  const l = mots.filter((x) => x.scene === id);
  const cible = norm(texte);
  const trouves = l.filter((x) => norm(x.text).startsWith(cible));
  const m = trouves[Math.min(occ, trouves.length - 1)];
  if (!m) throw new Error(`mot introuvable : ${texte} dans ${id}`);
  return m;
};
// Frame globale du début du mot de la scène `id` qui commence par `texte` (occ = n-ième occurrence).
export const motT = (id: string, texte: string, occ = 0) => fr(trouve(id, texte, occ).start);
export const finMotT = (id: string, texte: string, occ = 0) => fr(trouve(id, texte, occ).end);

export const DUREE = Math.ceil(timings.duration * FPS);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Rampe [frame, valeur] : la valeur monte (ease-out) entre deux clés.
type Cle = [number, number, number?]; // frame, valeur, durée de la montée (frames)
const rampe = (f: number, cles: Cle[]) => {
  let v = cles[0][1];
  for (let i = 1; i < cles.length; i++) {
    const [at, to, dur = 1] = cles[i];
    if (f < at) break;
    const t = interpolate(f, [at, at + dur], [0, 1], clamp);
    v = v + (to - v) * (1 - (1 - t) ** 3);
  }
  return v;
};

const TEMOINS: Cle[] = [
  [0, 40],
  [motT("s06", "quarante"), 40, 1],
  [motT("s10", "ca"), 312, 24],
  [motT("s11", "revit"), 313, 1],
  [motT("s14", "millions"), 8000313, 30],
];
const REDIFF: Cle[] = [
  [0, 1],
  [motT("s02", "honte"), 1, 1],
  [motT("s06", "revivent"), 2, 1],
  [motT("s10", "ca"), 48, 24],
  [motT("s11", "revit"), 49, 1],
  [motT("r3", "souvenir"), 50, 1],
  [motT("s17", "repenses"), 51, 1],
];
// Moments où le bandeau « pulse ».
const PULSES = [motT("s01", "honte"), motT("s06", "quarante"), motT("s10", "ca"), motT("s11", "revit"), motT("s14", "millions"), motT("s17", "repenses")];

export type Etat = { temoins: number; rediff: number; depuis: number };
export const etat = (f: number): Etat => {
  const passes = PULSES.filter((p) => p <= f);
  const der = passes.length ? passes[passes.length - 1] : -999;
  return { temoins: rampe(f, TEMOINS), rediff: rampe(f, REDIFF), depuis: f - der };
};
