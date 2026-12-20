import timings from "../../../../episodes/2026-11-20-a-tes-souhaits/words.json";

// Ligne de temps commune au bandeau et aux plans (frames globales) : tes vœux et ceux de ton frère.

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

// Chaque changement : tes vœux (texte) et ceux de ton frère.
type Pas = { f: number; toi: string; frere: number };
export const ETATS: Pas[] = [
  { f: 0, toi: "0", frere: 0 },
  { f: motT("s01", "pizza"), toi: "1", frere: 0 },
  { f: motT("s05", "puissante"), toi: "41", frere: 0 },
  { f: motT("s07", "million"), toi: "42", frere: 0 },
  { f: motT("s10", "chambre"), toi: "42", frere: 1 },
  { f: motT("s10", "console"), toi: "42", frere: 2 },
  { f: motT("s10", "million"), toi: "42", frere: 3 },
  { f: motT("r3", "souhaits"), toi: "42", frere: 4 },
  { f: motT("s14", "disparait"), toi: "FINI", frere: 4 },
  { f: motT("s18", "foins"), toi: "∞", frere: 4 },
];

export type Etat = { toi: string; frere: number; depuis: number };
export const etat = (f: number): Etat => {
  const passes = ETATS.filter((p) => p.f <= f);
  const der = passes[passes.length - 1];
  return { toi: der.toi, frere: der.frere, depuis: der.f === 0 ? 999 : f - der.f };
};
