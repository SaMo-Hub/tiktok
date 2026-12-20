import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";
import { SousTitre } from "./SousTitre";

export type Mot = { text: string; start: number; end: number; scene: string };
type Carton = { text: string; start: number; end: number };

// Mots qui ne doivent pas terminer un carton : ils passent au carton suivant.
const OUTILS = new Set(["le", "la", "les", "un", "une", "des", "du", "de", "d'", "à", "au", "aux", "ton", "ta", "tes", "mon", "ma",
  "son", "sa", "ce", "cette", "et", "ou", "que", "qu'", "sur", "en", "pour", "par", "ne", "n'"]);

// Regroupe les mots en cartons de 1 à 3 mots, coupés à la ponctuation.
export const cartons = (mots: Mot[]): Carton[] => {
  const out: Carton[] = [];
  let cur: Mot[] = [];
  const flush = () => {
    if (!cur.length) return;
    let report: Mot[] = [];
    while (cur.length > 1 && OUTILS.has(cur[cur.length - 1].text.toLowerCase())) report = [cur.pop()!, ...report];
    out.push({ text: cur.map((m) => m.text).join(" "), start: cur[0].start, end: cur[cur.length - 1].end });
    cur = report;
  };
  mots.forEach((m, i) => {
    cur.push(m);
    const chars = cur.map((x) => x.text).join(" ").length;
    const next = mots[i + 1];
    const ponct = /[.,;:?!…]$/.test(m.text);
    const sceneEnd = !next || next.scene !== m.scene;
    if (ponct || sceneEnd || cur.length >= 3 || chars >= 13) flush();
  });
  flush();
  flush();
  // Le carton reste affiché jusqu'au suivant (au plus 0,4 s après le dernier mot).
  return out.map((c, i) => ({ ...c, end: Math.min(out[i + 1]?.start ?? Infinity, c.end + 0.4) }));
};

export const SousTitres: React.FC<{ mots: Mot[]; couleur?: (c: Carton) => string | undefined }> = ({ mots, couleur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const liste = React.useMemo(() => cartons(mots), [mots]);
  const c = liste.find((x) => t >= x.start && t < x.end);
  if (!c) return null;
  const s = spring({ frame: frame - Math.round(c.start * fps), fps, config: { damping: 14, stiffness: 320, mass: 0.5 } });
  return <SousTitre text={c.text} color={couleur?.(c) ?? C.jaune} scale={0.82 + 0.18 * s} />;
};
