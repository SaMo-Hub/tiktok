import timings from "../../../../episodes/2026-11-06-scroller-vieillir/words.json";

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

export const T = {
  // toilettes : l'horloge tourne pendant « Tu ressors une heure et quart plus tard »
  toilettes: [motG("s03b", 1), finG("s03b")] as [number, number],
  barbe: motG("s03c", 2),
  // lit : 22:00 → 01:00 pendant « il est une heure du matin »
  nuit: [motG("s04b", 4), motG("s04b", 9) + 6] as [number, number],
  semaine: motG("s04c", 4),
  // chute : le bandeau passe au spectateur
  video: motG("s08b", 1),
  minute: [motG("s08b", 3), motG("s08b", 6) + 8] as [number, number],
  heure: motG("s08c", 5),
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

// Minutes de scroll du héros (1 min = 1 h de vieillissement).
const SCROLL: Cle[] = [
  { t: 0, v: 0 },
  { t: T.toilettes[0], v: 75, rampe: T.toilettes[1] - T.toilettes[0] },
  { t: T.nuit[0], v: 255, rampe: T.nuit[1] - T.nuit[0] },
];
export const scroll = (f: number) => Math.round(lire(SCROLL, f));

export const chute = (f: number) => f >= T.video;

// Ligne 1 du bandeau.
export const ligneScroll = (f: number) => {
  if (chute(f)) {
    const s = Math.round(lire([{ t: 0, v: 0 }, { t: T.minute[0], v: 60, rampe: T.minute[1] - T.minute[0] }], f));
    return s >= 60 ? "1 MIN" : `${s} S`;
  }
  const m = scroll(f);
  if (m < 60) return `${m} MIN`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} H ${String(r).padStart(2, "0")}` : `${h} H`;
};

// Ligne 2 du bandeau : âge pris, en heures puis en jours.
export const ligneAge = (f: number) => {
  if (chute(f)) return f >= T.heure ? "+1 HEURE" : "…";
  const h = scroll(f);
  if (h === 0) return "0 H";
  if (h < 48) return `+${h} H`;
  return `+${Math.floor(h / 24)} JOURS`;
};

// Heure affichée par le réveil du lit (minutes depuis 22:00).
export const reveil = (f: number) => {
  const m = Math.round(lire([{ t: 0, v: 0 }, { t: T.nuit[0], v: 180, rampe: T.nuit[1] - T.nuit[0] }], f));
  const h = (22 + Math.floor(m / 60)) % 24;
  return `${String(h).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
