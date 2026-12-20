// Essai de style « jeu indé low-poly à textures pixel » : 10 s, trois plans.
//   A  plage, plan large : « Une bûche seule, ça roule. » (la bûche roule et tombe à l'eau)
//   B  plan taille, gênée + goutte, haussement d'épaules puis quatre doigts levés : « Alors attache-en quatre. »
//   C  vue coupée à la ligne d'eau : radeau, flèches de poussée, étiquette « RADEAU »
import React from "react";
import {AbsoluteFill, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {loadFont} from "@remotion/fonts";
import * as THREE from "three";
import {Ambiance, Buche, Cam, Decor, Eclabousse, Fleches, Mer, RAYON_BUCHE, Radeau, sol} from "./Monde";
import {Perso, Pose, TETE_Y} from "./Perso";

export const FPS = 30;
export const DUREE = 10;
const PLAN_B = 3.5, PLAN_C = 6;

loadFont({family: "Departure", url: staticFile("DepartureMono-Regular.woff2")});

const {clamp, lerp} = THREE.MathUtils;
const k01 = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);
const ease = (u: number) => u * u * (3 - 2 * u);
const lerp3 = (a: number[], b: number[], u: number) => a.map((v, i) => lerp(v, b[i], u)) as [number, number, number];

// ------------------------------------------------------------------ bûche qui roule (plan A)
const BX = 0.75, BZ0 = 0.45, DEPART = 2.0;
const buche = (t: number) => {
  const d = 1.75 * ease(k01(t, DEPART, DEPART + 1.1));
  const z = BZ0 + d;
  const flotte = -0.03 + 0.025 * Math.sin(t * 3);
  return {z, y: Math.max(sol(BX, z) + RAYON_BUCHE, flotte), rot: d / RAYON_BUCHE};
};
// instant où la bûche touche l'eau : premier pas où le sol passe sous la flottaison
const PLOUF = (() => {
  for (let t = DEPART; t < PLAN_B; t += 1 / FPS) if (sol(BX, buche(t).z) + RAYON_BUCHE < 0.02) return t;
  return PLAN_B;
})();

// ------------------------------------------------------------------ caméra
const camera = (t: number): Cam => {
  if (t < PLAN_B) {
    const u = ease(k01(t, 0, PLAN_B));
    return {pos: lerp3([0.4, 1.95, 6.2], [0.35, 1.7, 5.2], u), cible: lerp3([0.1, 0.85, 0.2], [0.35, 0.7, 0.8], ease(k01(t, 1.8, 3.2))), fov: 42};
  }
  if (t < PLAN_C) {
    const u = ease(k01(t, PLAN_B, PLAN_C));
    // plan taille : tête et mains dans le cadre (perso en x −0,6, z 0,1, sol 0,08)
    const ty = TETE_Y + 0.08;
    return {pos: [-0.4, ty - 0.08, lerp(2.5, 2.2, u)], cible: [-0.6, ty - 0.3, 0.1], fov: 36};
  }
  // caméra à hauteur d'eau, devant la coupe : la ligne d'eau partage l'image en deux
  const u = ease(k01(t, PLAN_C, DUREE));
  return {pos: [0.05, 0, lerp(9.6, 9.1, u)], cible: [0, 0, 4.6], fov: 48};
};

// ------------------------------------------------------------------ personnage
/** Elle parle pendant ces intervalles (la bouche s'anime). */
const PAROLE: [number, number][] = [[0.25, 1.95], [3.7, 5.3], [6.2, 7.5], [8.4, 9.3]];
const parle = (t: number) => PAROLE.some(([a, b]) => t >= a && t < b);
const fondu = (t: number, a: number, b: number, c: number, d: number) => ease(k01(t, a, b)) * (1 - ease(k01(t, c, d)));

/** Entrée en marchant depuis la gauche, jusqu'à x −0,6. */
const X0 = -1.9, X1 = -0.6, FIN_MARCHE = 1.1;
const pose = (t: number): Pose => {
  if (t < PLAN_B) {
    const d = (X1 - X0) * k01(t, 0, FIN_MARCHE) ** 0.9 * (2 - k01(t, 0, FIN_MARCHE) ** 0.9);
    const x = X0 + d;
    const arret = k01(t, FIN_MARCHE - 0.2, FIN_MARCHE + 0.15);
    return {
      pos: [x, sol(x, 0.1), 0.1], ry: lerp(1.2, 0.25, ease(k01(t, FIN_MARCHE - 0.3, FIN_MARCHE + 0.4))),
      expr: t > DEPART + 0.1 ? "surpris" : "normal",
      marche: (2 * Math.PI * d) / 1.25, marcheK: 1 - arret,
      gestes: [["hanches", fondu(t, 1.15, 1.5, DEPART + 0.05, DEPART + 0.25)], ["surprise", fondu(t, DEPART + 0.1, DEPART + 0.35, 3.2, 3.5)]],
      teteY: 0.75 * ease(k01(t, DEPART, DEPART + 0.35)), parle: parle(t),
    };
  }
  if (t < PLAN_C) {
    const gene = t < 4.7;
    return {
      pos: [-0.6, sol(-0.6, 0.1), 0.1], ry: 0.12, expr: gene ? "gene" : "normal",
      gestes: [["haussement", fondu(t, PLAN_B + 0.1, PLAN_B + 0.4, 4.45, 4.7)], ["quatre", ease(k01(t, 4.6, 4.85))]],
      teteY: lerp(0.2, -0.05, ease(k01(t, PLAN_B, PLAN_B + 0.8))), teteZ: gene ? 0.1 * ease(k01(t, PLAN_B + 0.3, PLAN_B + 1)) : -0.06,
      goutte: gene ? Math.min(1, 1.3 * Math.sin(Math.PI / 2 * k01(t, PLAN_B + 0.2, PLAN_B + 0.45))) : 0,
      parle: parle(t),
    };
  }
  const bob = 0.03 * Math.sin(t * 2.2);
  return {
    pos: [-0.05, -0.58 + bob, 4.95], ry: 0, assis: 1, expr: t > 8.4 ? "content" : "normal",
    coucou: k01(t, 8.85, 9.1), phase: t * 14, teteZ: 0.06 * Math.sin(t * 1.4), parle: parle(t),
  };
};

// ------------------------------------------------------------------ sous-titres : un mot à la fois
type Mot = [number, string, boolean?];
const MOTS: Mot[] = [
  [0.25, "Une"], [0.5, "bûche"], [0.95, "seule,"], [1.75, "ça"], [2.0, "roule."],
  [3.7, "Alors"], [4.05, "attache-en"], [4.75, "quatre.", true],
  [6.2, "Et"], [6.4, "là,"], [6.9, "ça"], [7.1, "flotte."],
  [8.4, "C'est"], [8.62, "un"], [8.85, "radeau.", true],
];
const FIN_MOT = [3.3, 5.9, 7.9, DUREE];
const hauteurSousTitre = (t: number) => (t < PLAN_B ? 63 : t < PLAN_C ? 82 : 88);

const contour = (r: number, col: string) =>
  Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * r).toFixed(1)}px ${(Math.sin(a) * r).toFixed(1)}px 0 ${col}`;
  }).join(",");

const SousTitre: React.FC<{t: number}> = ({t}) => {
  const i = MOTS.findLastIndex(([t0]) => t >= t0);
  if (i < 0) return null;
  const [t0, mot, cle] = MOTS[i];
  const next = MOTS[i + 1]?.[0] ?? DUREE;
  const fin = Math.min(next, FIN_MOT.find((f) => f > t0) ?? DUREE);
  if (t >= fin) return null;
  const pop = 1 + 0.22 * (1 - k01(t, t0, t0 + 0.12));
  return (
    <div style={{
      position: "absolute", top: `${hauteurSousTitre(t)}%`, width: "100%", textAlign: "center",
      fontFamily: "Departure", fontSize: 100, letterSpacing: 2, color: cle ? "#ffd21f" : "#ffffff",
      transform: `translateY(-50%) scale(${pop})`, textShadow: `${contour(7, "#000")}, 0 10px 0 #000`,
    }}>{mot}</div>
  );
};

/** Étiquette jaune du terme technique, dans l'eau, sous le radeau. */
const Etiquette: React.FC<{t: number; t0: number; texte: string}> = ({t, t0, texte}) => {
  if (t < t0) return null;
  const k = k01(t, t0, t0 + 0.3);
  const pop = k < 1 ? 1.3 * Math.sin((k * Math.PI) / 2) : 1;
  return (
    <div style={{
      position: "absolute", top: "72%", width: "100%", textAlign: "center",
      fontFamily: "Departure", fontSize: 120, letterSpacing: 6, color: "#ffd21f",
      transform: `translateY(-50%) rotate(-3deg) scale(${pop})`, textShadow: `${contour(8, "#1a1a1a")}, 0 12px 0 #1a1a1a`,
    }}>{texte}</div>
  );
};

// ------------------------------------------------------------------ composition
export const Essai: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const b = buche(t);
  const planC = t >= PLAN_C;
  const bobRadeau = 0.03 * Math.sin(t * 2.2);
  return (
    <AbsoluteFill style={{backgroundColor: "#7fc4f5"}}>
      <ThreeCanvas width={1080} height={1920} shadows="variance" flat dpr={1}
        camera={{fov: 42, near: 0.05, far: 400, position: [0, 2, 6]}}>
        <Ambiance cam={camera(t)} />
        <Decor t={t} />
        <Mer t={t} coupe={planC} />
        <Perso pose={pose(t)} t={t} />
        {!planC && <Buche pos={[BX, b.y, b.z]} rot={[b.rot, 0, Math.PI / 2]} />}
        {!planC && <Eclabousse t={t} t0={PLOUF} pos={[BX, 0, buche(PLOUF).z]} />}
        {planC && <Radeau pos={[0, bobRadeau, 4.4]} roulis={0.025 * Math.sin(t * 1.7)} />}
        {planC && <Fleches t={t} t0={6.9} pos={[0, bobRadeau, 5.3]} />}
      </ThreeCanvas>
      <SousTitre t={t} />
      {planC && <Etiquette t={t} t0={8.85} texte="RADEAU" />}
    </AbsoluteFill>
  );
};
