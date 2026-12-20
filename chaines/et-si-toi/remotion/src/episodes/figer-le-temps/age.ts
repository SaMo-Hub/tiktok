import { interpolate } from "remotion";
import { FPS } from "../../theme";
import timings from "../../../../episodes/2026-11-02-figer-le-temps/words.json";

// Âge du héros en fonction de la frame globale (le monde, lui, reste à 20 ans).
const mots = timings.words as { text: string; start: number; end: number; scene: string }[];
const scene = (id: string) => timings.scenes.find((x) => x.id === id)!;
export const motG = (id: string, i: number) => Math.round(mots.filter((x) => x.scene === id)[i].start * FPS);
export const finG = (id: string) => Math.round(scene(id).end * FPS);

// [frame, âge] : +1 au diplôme, +6 pendant « Six ans », +14 pendant « des années ».
export const AGES: [number, number][] = [
  [motG("s06", 12), 20],
  [motG("s06", 13), 21],
  [motG("s08b", 0), 21],
  [finG("s08b") - 8, 27],
  [motG("s09b", 6), 27],
  [finG("s09b") - 4, 41],
];

export const ageAt = (g: number) =>
  interpolate(g, AGES.map((a) => a[0]), AGES.map((a) => a[1]), { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// 0 = 20 ans, 1 = 41 ans.
export const vieuxAt = (g: number) => (ageAt(g) - 20) / 21;
