import { Easing, interpolate, spring } from 'remotion';

// Courbe par défaut des mouvements de caméra : départ et arrivée doux
export const camEase = Easing.bezier(0.45, 0, 0.25, 1);

// Progression 0→1 entre deux images, assouplie
export const prog = (frame: number, from: number, to: number, ease = camEase) =>
  interpolate(frame, [from, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

// Respiration : petit va-et-vient de la tête (unités locales de la marionnette)
export const breathe = (frame: number, seed = 0) => Math.sin((frame + seed * 17) / 14) * 3;

// Clignement : yeux fermés 3 images toutes les ~3 s, décalé par personnage
export const blinking = (frame: number, seed = 0) => (frame + seed * 41) % 97 < 3;

// Apparition avec léger dépassement (ressort), 0 avant `start`
export const pop = (frame: number, start: number) =>
  frame < start ? 0 : spring({ frame: frame - start, fps: 30, config: { damping: 11, stiffness: 180, mass: 0.6 } });
