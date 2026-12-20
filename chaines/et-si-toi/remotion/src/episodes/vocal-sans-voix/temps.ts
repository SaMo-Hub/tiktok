import timings from "../../../../episodes/2026-11-20-vocal-sans-voix/words.json";

// Ligne de temps commune au bandeau et aux plans (frames globales) : vocaux trop longs et état de la voix.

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

// Chaque changement : nombre de vocaux de plus d'une minute, et état de la voix.
export const ETATS: { f: number; n: number; voix: "OK" | "COUPÉE" }[] = [
  { f: 0, n: 0, voix: "OK" },
  { f: motT("s01", "seconde"), n: 1, voix: "COUPÉE" },
  { f: debutG("s04"), n: 1, voix: "OK" },
  { f: debutG("s07"), n: 2, voix: "COUPÉE" },
  { f: debutG("c2"), n: 2, voix: "OK" },
  { f: motT("s11", "seconde"), n: 3, voix: "COUPÉE" },
  { f: motT("s16", "revient"), n: 3, voix: "OK" },
];

export type Etat = { n: number; voix: "OK" | "COUPÉE"; depuis: number };
export const etat = (f: number): Etat => {
  const passes = ETATS.filter((p) => p.f <= f);
  const der = passes[passes.length - 1];
  return { n: der.n, voix: der.voix, depuis: der.f === 0 ? 999 : f - der.f };
};
