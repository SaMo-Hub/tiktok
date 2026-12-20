// Briques partagées par les épisodes des deux séries : état des jauges dans le temps, entrée de plan,
// gros plan de téléphone (messages, annonce, alerte), étiquettes barrées, carte de liste.
import React from "react";
import {ease, pop, prog} from "../lib/anim";
import {MARQUE, PERSO, POLICE} from "../lib/theme";
import {TRAIT} from "../persos/parts";
import {Jauge} from "../habillage/Hud";

/**
 * Une jauge qui change de valeur à des instants donnés : `etapes` = [[t, valeur, part?], …] triées.
 * Renvoie la Jauge du moment, avec un flash de 0,6 s à chaque changement (sauf le premier état).
 */
export const jaugeA = (
  T: number,
  libelle: string,
  couleur: string,
  etapes: [number, string, number?][],
): Jauge => {
  let i = 0;
  for (let k = 0; k < etapes.length; k++) if (etapes[k][0] <= T) i = k;
  const [t0, valeur, part] = etapes[i];
  const flash = i > 0 ? 1 - prog(T, t0, t0 + 0.6, ease.sortie) : 0;
  return {libelle, valeur, part, couleur, flash};
};

/** Compteur qui défile de v0 à v1 entre t0 et t1 (« 0 € » → « 2 000 000 € »). */
export const compteur = (T: number, t0: number, t1: number, v0: number, v1: number, suffixe = " €") =>
  `${Math.round(v0 + (v1 - v0) * prog(T, t0, t1, ease.sortie))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ")}${suffixe}`;

/** Entrée d'un plan : léger zoom 1,06 → 1 en 0,3 s (coupe franche, mais vivante). */
export const entree = (t: number) => 1.06 - 0.06 * prog(t, 0, 0.3, ease.sortie);

/** Groupe SVG zoomé autour d'un point (cx, cy). */
export const Zoom: React.FC<{s: number; cx?: number; cy?: number; children: React.ReactNode}> = ({s, cx = 540, cy = 960, children}) => (
  <g transform={`translate(${cx},${cy}) scale(${s}) translate(${-cx},${-cy})`}>{children}</g>
);

// ------------------------------------------------------------------ GROS PLAN DE TÉLÉPHONE (HTML)
/** Téléphone plein cadre (640×1080, centré à x 540, haut à `y`). `secousse` en px pour la vibration. */
export const GrandTelephone: React.FC<{y?: number; secousse?: number; fond?: string; children: React.ReactNode}> = ({
  y = 420,
  secousse = 0,
  fond = "#1C2340",
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: 220 + secousse,
      top: y,
      width: 640,
      height: 960,
      borderRadius: 70,
      background: MARQUE.encre,
      border: `8px solid ${PERSO.contour}`,
      boxShadow: "0 24px 0 rgba(0,0,0,0.35)",
      padding: 22,
      boxSizing: "border-box",
      fontFamily: POLICE,
    }}
  >
    <div style={{width: "100%", height: "100%", borderRadius: 50, background: fond, overflow: "hidden", position: "relative"}}>
      <div style={{position: "absolute", top: 14, left: "50%", marginLeft: -60, width: 120, height: 30, borderRadius: 15, background: MARQUE.encre}} />
      {children}
    </div>
  </div>
);

/** En-tête de conversation : « Numéro inconnu », avatar point d'interrogation. */
export const EnteteConversation: React.FC<{nom: string; sous?: string}> = ({nom, sous}) => (
  <div style={{position: "absolute", top: 60, left: 0, right: 0, display: "flex", alignItems: "center", gap: 18, padding: "0 30px"}}>
    <div
      style={{
        width: 74,
        height: 74,
        borderRadius: 37,
        background: "#3A4470",
        color: MARQUE.papier,
        fontSize: 44,
        fontWeight: 900,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      ?
    </div>
    <div>
      <div style={{fontSize: 38, fontWeight: 900, color: MARQUE.papier}}>{nom}</div>
      {sous && <div style={{fontSize: 24, fontWeight: 600, color: MARQUE.gris}}>{sous}</div>}
    </div>
  </div>
);

/** Bulle reçue, qui apparaît en pop à t0. */
export const BulleRecue: React.FC<{texte: React.ReactNode; t: number; t0: number; fort?: boolean}> = ({texte, t, t0, fort}) => {
  const k = pop(t, t0, 0.3);
  if (t < t0) return null;
  return (
    <div
      style={{
        alignSelf: "flex-start",
        maxWidth: 470,
        padding: "20px 26px",
        borderRadius: "30px 30px 30px 8px",
        background: fort ? MARQUE.alerte : "#E9E6F0",
        color: fort ? MARQUE.papier : MARQUE.encre,
        fontSize: fort ? 50 : 38,
        fontWeight: fort ? 900 : 700,
        lineHeight: 1.15,
        transform: `scale(${0.7 + 0.3 * k})`,
        transformOrigin: "left bottom",
        opacity: Math.min(1, k * 2),
      }}
    >
      {texte}
    </div>
  );
};

// ------------------------------------------------------------------ ÉTIQUETTES
/** Étiquette (pilule) qui apparaît à t0 et qu'un trait rouge barre à tBarre. */
export const Pilule: React.FC<{texte: string; t: number; t0: number; tBarre?: number; couleur?: string; taille?: number}> = ({
  texte,
  t,
  t0,
  tBarre,
  couleur = MARQUE.papier,
  taille = 64,
}) => {
  const k = pop(t, t0, 0.3);
  const b = tBarre === undefined ? 0 : prog(t, tBarre, tBarre + 0.25, ease.sortie);
  return (
    <div
      style={{
        position: "relative",
        padding: "16px 40px",
        borderRadius: 999,
        background: MARQUE.encre,
        border: `5px solid ${b > 0 ? MARQUE.alerte : MARQUE.encreClaire}`,
        color: couleur,
        fontFamily: POLICE,
        fontSize: taille,
        fontWeight: 900,
        transform: `scale(${0.5 + 0.5 * k})`,
        opacity: t < t0 ? 0 : Math.min(1, k * 2),
        letterSpacing: 1,
      }}
    >
      {texte}
      {b > 0 && (
        <div
          style={{
            position: "absolute",
            left: "-4%",
            top: "48%",
            width: `${108 * b}%`,
            height: 14,
            borderRadius: 7,
            background: MARQUE.alerte,
            transform: "rotate(-8deg)",
            transformOrigin: "left center",
          }}
        />
      )}
    </div>
  );
};

/** Gros tampon incliné (« SUPPRIMÉE », « VRAIE ALERTE ») qui s'écrase à t0. */
export const Tampon: React.FC<{texte: string; t: number; t0: number; x?: number; y?: number; couleur?: string; angle?: number; taille?: number}> = ({
  texte,
  t,
  t0,
  x = 540,
  y = 900,
  couleur = MARQUE.alerte,
  angle = -12,
  taille = 96,
}) => {
  if (t < t0) return null;
  const k = prog(t, t0, t0 + 0.18, ease.sortie);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) rotate(${angle}deg) scale(${1.8 - 0.8 * k})`,
        opacity: k,
        padding: "10px 34px",
        border: `10px solid ${couleur}`,
        borderRadius: 18,
        color: couleur,
        fontFamily: POLICE,
        fontSize: taille,
        fontWeight: 900,
        letterSpacing: 4,
        whiteSpace: "nowrap",
        background: "rgba(246,241,231,0.9)",
      }}
    >
      {texte}
    </div>
  );
};

/** Petit trait de vibration autour d'un objet (SVG). */
export const Vibrations: React.FC<{x: number; y: number; w: number; h: number; k: number}> = ({x, y, w, h, k}) =>
  k <= 0 ? null : (
    <g stroke={MARQUE.papier} strokeWidth={8} strokeLinecap="round" opacity={k}>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${x + s * (w / 2 + 30)},${y - 40} q ${s * 20},40 0,80`} fill="none" />
          <path d={`M ${x + s * (w / 2 + 60)},${y - 60} q ${s * 26},60 0,120`} fill="none" />
        </g>
      ))}
      <line x1={x - w / 2} x2={x + w / 2} y1={y - h / 2 - 30} y2={y - h / 2 - 30} strokeWidth={0} />
    </g>
  );

/** Contour noir standard (pour dessiner des objets ponctuels dans un épisode). */
export const TRAIT_OBJET = TRAIT;
