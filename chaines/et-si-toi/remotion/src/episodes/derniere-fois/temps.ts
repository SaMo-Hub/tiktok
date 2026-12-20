import timings from "../../../../episodes/2026-11-19-derniere-fois/words.json";

// Ligne de temps commune au bandeau et aux plans (frames globales) : dernières fois et ce qui est perdu.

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
// Frame globale du début du mot de la scène `id` qui commence par `texte` (occ = n-ième occurrence).
export const motT = (id: string, texte: string, occ = 0) => {
  const l = mots.filter((x) => x.scene === id);
  const cible = norm(texte);
  const trouves = l.filter((x) => norm(x.text).startsWith(cible));
  const m = trouves[Math.min(occ, trouves.length - 1)];
  if (!m) throw new Error(`mot introuvable : ${texte} dans ${id}`);
  return fr(m.start);
};
export const finMotT = (id: string, texte: string, occ = 0) => {
  const l = mots.filter((x) => x.scene === id);
  const cible = norm(texte);
  const trouves = l.filter((x) => norm(x.text).startsWith(cible));
  const m = trouves[Math.min(occ, trouves.length - 1)];
  if (!m) throw new Error(`mot introuvable : ${texte} dans ${id}`);
  return fr(m.end);
};

export const DUREE = Math.ceil(timings.duration * FPS);

// Chaque « dernière fois » (frame globale) et ce qu'elle fait perdre.
export const PERTES: { f: number; quoi: string; couleur?: "rouge" | "vert" }[] = [
  { f: motT("s01", "toujours") + 1, quoi: "KEBAB" },
  { f: finMotT("s06", "soiree"), quoi: "SOIRÉES" },
  { f: finMotT("s08", "dors"), quoi: "TA SÉRIE" },
  { f: finMotT("s10", "cigarette"), quoi: "CLOPE" },
  { f: finMotT("s12", "rester"), quoi: "« RESTE »", couleur: "rouge" },
  { f: finMotT("s15", "pars"), quoi: "PARTIR", couleur: "vert" },
];

export type Etat = { n: number; quoi: string; couleur?: "rouge" | "vert"; depuis: number };
export const etat = (f: number): Etat => {
  const passes = PERTES.filter((p) => p.f <= f);
  const der = passes[passes.length - 1];
  return { n: passes.length, quoi: der ? der.quoi : "—", couleur: der?.couleur, depuis: der ? f - der.f : 999 };
};
