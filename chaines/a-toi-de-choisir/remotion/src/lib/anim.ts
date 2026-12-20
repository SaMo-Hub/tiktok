// Bibliothèque d'animation en SECONDES : les scènes s'écrivent avec des temps lisibles
// (« entre 2,4 s et 3,1 s ») et jamais avec des numéros d'image.
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from "remotion";

export const FPS = 30;

/** Temps courant de la séquence, en secondes. */
export const useT = (): number => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps;
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const ease = {
  lineaire: (x: number) => x,
  sortie: Easing.out(Easing.cubic),
  entree: Easing.in(Easing.cubic),
  douce: Easing.inOut(Easing.cubic),
  rebond: Easing.out(Easing.back(1.8)),
  ressort: Easing.elastic(1.1),
};

/** 0 → 1 entre t0 et t1 (secondes), avec une courbe. */
export const prog = (t: number, t0: number, t1: number, courbe: (x: number) => number = ease.douce) =>
  courbe(clamp((t - t0) / Math.max(1e-6, t1 - t0)));

/** Interpolation d'une valeur entre deux instants. */
export const entre = (
  t: number,
  t0: number,
  t1: number,
  v0: number,
  v1: number,
  courbe: (x: number) => number = ease.douce,
) => v0 + (v1 - v0) * prog(t, t0, t1, courbe);

/** Interpolation multi-clés : cles = [[t, v], ...] en secondes. */
export const cles = (t: number, k: [number, number][], courbe: (x: number) => number = ease.douce) =>
  interpolate(
    t,
    k.map((c) => c[0]),
    k.map((c) => c[1]),
    {easing: courbe, extrapolateLeft: "clamp", extrapolateRight: "clamp"},
  );

/** Apparition « pop » (échelle 0 → 1 avec dépassement) à partir de t0. */
export const pop = (t: number, t0: number, duree = 0.35) => prog(t, t0, t0 + duree, ease.rebond);

/** Tremblement pseudo-aléatoire déterministe (caméra, colère, freinage). */
export const secousse = (t: number, force: number, vitesse = 38, graine = 1) => ({
  x: force * Math.sin(t * vitesse + graine) * Math.cos(t * vitesse * 0.63 + graine * 2.1),
  y: force * Math.sin(t * vitesse * 0.81 + graine * 3.7),
});

/** Oscillation lente (respiration, roulis de la voiture). */
export const ondule = (t: number, amplitude: number, periode = 2, phase = 0) =>
  amplitude * Math.sin(((t / periode) * Math.PI * 2) + phase);

/** Clignement d'yeux : 1 = ouvert, 0 = fermé (toutes les ~3,2 s, 0,12 s). */
export const clignement = (t: number, periode = 3.2, decalage = 0) => {
  const p = ((t + decalage) % periode) / periode;
  const d = 0.12 / periode;
  if (p > 1 - d) return Math.abs((p - (1 - d / 2)) / (d / 2));
  return 1;
};

/** Défilement en boucle (lignes de route, lampadaires) : renvoie la phase 0..1. */
export const boucle = (t: number, periode: number) => ((t % periode) + periode) % periode / periode;
