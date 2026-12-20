// Pièces de visage communes aux personnages : yeux, sourcils, bouches, effets.
// Tout est dessiné en SVG, centré sur (0, 0) du visage, contour fin uniforme.
import React, {useId} from "react";
import {PERSO} from "../lib/theme";

export const TRAIT = 5; // épaisseur du contour des personnages (px à l'échelle 1)
const C = PERSO.contour;

export type TypeOeil =
  | "normal"
  | "grand" // choc : œil rond, pupille réduite
  | "mi-clos" // blasé, méfiant
  | "plisse" // concentré, colère
  | "content" // fermé en arc ∩ (rire, satisfaction)
  | "serre" // > < ébloui
  | "point" // sidéré : pupille minuscule
  | "ferme"; // fermé à plat (clignement, honte)

export const useUid = () => useId().replace(/[^a-zA-Z0-9]/g, "");

export const Oeil: React.FC<{
  x: number;
  y: number;
  rx?: number;
  ry?: number;
  type: TypeOeil;
  px?: number; // décalage de la pupille (-1..1)
  py?: number;
  ouverture?: number; // 1 ouvert, 0 fermé (clignement)
  peau: string;
  cote?: 1 | -1; // -1 = œil gauche à l'écran, 1 = œil droit
  cils?: boolean;
}> = ({x, y, rx = 22, ry = 26, type, px = 0, py = 0, ouverture = 1, peau, cote = 1, cils = false}) => {
  const id = useUid();
  if (type === "content") {
    return (
      <path
        d={`M ${x - rx},${y + 6} Q ${x},${y - ry * 1.15} ${x + rx},${y + 6}`}
        fill="none"
        stroke={C}
        strokeWidth={TRAIT + 2}
        strokeLinecap="round"
      />
    );
  }
  if (type === "serre") {
    // chevron pointé vers le nez : >  <
    const s = -cote;
    return (
      <path
        d={`M ${x - s * rx},${y - ry * 0.7} L ${x + s * rx * 0.7},${y} L ${x - s * rx},${y + ry * 0.7}`}
        fill="none"
        stroke={C}
        strokeWidth={TRAIT + 2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  if (type === "ferme" || ouverture < 0.08) {
    return (
      <path
        d={`M ${x - rx},${y + 2} Q ${x},${y + ry * 0.45} ${x + rx},${y + 2}`}
        fill="none"
        stroke={C}
        strokeWidth={TRAIT + 1}
        strokeLinecap="round"
      />
    );
  }
  const grand = type === "grand" || type === "point";
  const RX = grand ? rx * 1.18 : rx;
  const RY = (grand ? ry * 1.2 : ry) * Math.max(ouverture, 0.08);
  const pr = type === "point" ? 4.5 : grand ? rx * 0.36 : rx * 0.55;
  // paupière supérieure (part de l'œil couverte, 0..1)
  const paupiere = type === "mi-clos" ? 0.5 : type === "plisse" ? 0.38 : 0;
  // paupière inférieure (plissé = joues qui remontent)
  const basse = type === "plisse" ? 0.22 : 0;
  return (
    <g>
      <defs>
        <clipPath id={`oeil${id}`}>
          <ellipse cx={x} cy={y} rx={RX} ry={RY} />
        </clipPath>
      </defs>
      <ellipse cx={x} cy={y} rx={RX} ry={RY} fill={PERSO.oeil} />
      <g clipPath={`url(#oeil${id})`}>
        <circle cx={x + px * RX * 0.42} cy={y + py * RY * 0.42 + (paupiere > 0 ? RY * 0.2 : 0)} r={pr} fill={C} />
        <circle cx={x + px * RX * 0.42 + pr * 0.35} cy={y + py * RY * 0.42 - pr * 0.35 + (paupiere > 0 ? RY * 0.2 : 0)} r={pr * 0.3} fill="#fff" />
        {paupiere > 0 && <rect x={x - RX - 2} y={y - RY - 2} width={RX * 2 + 4} height={RY * 2 * paupiere + 2} fill={peau} />}
        {basse > 0 && <rect x={x - RX - 2} y={y + RY - RY * 2 * basse} width={RX * 2 + 4} height={RY * 2 * basse + 2} fill={peau} />}
      </g>
      <ellipse cx={x} cy={y} rx={RX} ry={RY} fill="none" stroke={C} strokeWidth={TRAIT - 1} />
      {paupiere > 0 && (
        <line x1={x - RX} x2={x + RX} y1={y - RY + RY * 2 * paupiere} y2={y - RY + RY * 2 * paupiere} stroke={C} strokeWidth={TRAIT} strokeLinecap="round" />
      )}
      {cils && (
        <path
          d={`M ${x - RX * 0.9},${y - RY * 0.55} Q ${x},${y - RY * 1.25} ${x + cote * RX * 1.05},${y - RY * 0.35} L ${x + cote * (RX + 16)},${y - RY * 0.85}`}
          fill="none"
          stroke={C}
          strokeWidth={TRAIT + 2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
};

/** Sourcil épais : angle en degrés (positif = extrémité intérieure vers le bas pour le sourcil gauche). */
export const Sourcil: React.FC<{x: number; y: number; w?: number; h?: number; angle: number; couleur: string; courbe?: number}> = ({
  x,
  y,
  w = 74,
  h = 20,
  angle,
  couleur,
  courbe = 8,
}) => (
  <path
    transform={`translate(${x},${y}) rotate(${angle})`}
    d={`M ${-w / 2},${h / 2} Q ${-w / 2},${-h / 2} ${-w / 4},${-h / 2 - courbe * 0.5} Q 0,${-h / 2 - courbe} ${w / 4},${-h / 2 - courbe * 0.5} Q ${w / 2},${-h / 2} ${w / 2},${h / 2 - 2} Q 0,${h / 2 - courbe} ${-w / 2},${h / 2} Z`}
    fill={couleur}
    stroke={C}
    strokeWidth={2}
    strokeLinejoin="round"
  />
);

export type TypeBouche =
  | "neutre"
  | "plat"
  | "dents"
  | "O"
  | "ondule"
  | "grimace"
  | "tremble"
  | "coin"
  | "rire"
  | "beant"
  | "cri"
  | "triste";

export const Bouche: React.FC<{type: TypeBouche; x?: number; y: number; w?: number; levres?: string}> = ({
  type,
  x = 0,
  y,
  w = 60,
  levres,
}) => {
  const id = useUid();
  const trait = {fill: "none", stroke: levres ?? C, strokeWidth: TRAIT + 1, strokeLinecap: "round" as const, strokeLinejoin: "round" as const};
  switch (type) {
    case "neutre":
      return <path d={`M ${x - w * 0.35},${y} Q ${x},${y + 8} ${x + w * 0.35},${y}`} {...trait} />;
    case "plat":
      return <path d={`M ${x - w * 0.15},${y + 2} L ${x + w * 0.55},${y - 4}`} {...trait} />;
    case "triste":
      return <path d={`M ${x - w * 0.4},${y + 10} Q ${x},${y - 14} ${x + w * 0.4},${y + 10}`} {...trait} />;
    case "ondule": {
      const s = w * 0.2;
      return (
        <path
          d={`M ${x - w * 0.5},${y} q ${s / 2},${-10} ${s},0 q ${s / 2},10 ${s},0 q ${s / 2},-10 ${s},0 q ${s / 2},10 ${s},0 q ${s / 2},-10 ${s},0`}
          {...trait}
        />
      );
    }
    case "tremble": {
      const s = w * 0.16;
      return (
        <path
          d={`M ${x - w * 0.45},${y + 8} q ${s / 2},-12 ${s},-6 q ${s / 2},-8 ${s},0 q ${s / 2},-8 ${s},0 q ${s / 2},-8 ${s},0 q ${s / 2},-8 ${s},0 q ${s / 2},6 ${s * 0.6},12`}
          {...trait}
        />
      );
    }
    case "coin":
      return <path d={`M ${x - w * 0.4},${y + 4} Q ${x + w * 0.05},${y + 12} ${x + w * 0.42},${y - 14}`} {...trait} />;
    case "dents":
    case "grimace": {
      const W = type === "grimace" ? w * 1.9 : w * 1.5;
      const H = type === "grimace" ? 26 : 38;
      return (
        <g>
          <rect x={x - W / 2} y={y - H / 2} width={W} height={H} rx={H / 2.4} fill={PERSO.dents} stroke={C} strokeWidth={TRAIT} />
          <line x1={x - W / 2 + 6} x2={x + W / 2 - 6} y1={y} y2={y} stroke={C} strokeWidth={3} />
          {[-0.3, -0.1, 0.1, 0.3].map((k) => (
            <line key={k} x1={x + W * k} x2={x + W * k} y1={y - H / 2 + 3} y2={y + H / 2 - 3} stroke={C} strokeWidth={3} />
          ))}
        </g>
      );
    }
    case "O":
    case "beant":
    case "cri":
    case "rire": {
      let d = "";
      if (type === "O") d = `M ${x},${y - 26} C ${x + 26},${y - 26} ${x + 26},${y + 30} ${x},${y + 30} C ${x - 26},${y + 30} ${x - 26},${y - 26} ${x},${y - 26} Z`;
      if (type === "beant") d = `M ${x - 22},${y - 14} C ${x - 24},${y + 70} ${x + 24},${y + 70} ${x + 22},${y - 14} Q ${x},${y - 22} ${x - 22},${y - 14} Z`;
      if (type === "cri") d = `M ${x - w * 0.75},${y - 12} Q ${x},${y - 30} ${x + w * 0.75},${y - 12} Q ${x + w * 0.55},${y + 58} ${x},${y + 62} Q ${x - w * 0.55},${y + 58} ${x - w * 0.75},${y - 12} Z`;
      if (type === "rire") d = `M ${x - w * 0.8},${y - 10} Q ${x},${y - 2} ${x + w * 0.8},${y - 10} Q ${x + w * 0.6},${y + 56} ${x},${y + 58} Q ${x - w * 0.6},${y + 56} ${x - w * 0.8},${y - 10} Z`;
      return (
        <g>
          <defs>
            <clipPath id={`b${id}`}>
              <path d={d} />
            </clipPath>
          </defs>
          <path d={d} fill={PERSO.bouche} />
          <g clipPath={`url(#b${id})`}>
            {(type === "rire" || type === "cri") && <rect x={x - w} y={y - 40} width={w * 2} height={type === "rire" ? 30 : 26} fill={PERSO.dents} />}
            <ellipse cx={x} cy={y + (type === "O" ? 30 : type === "beant" ? 58 : 60)} rx={w * 0.55} ry={type === "O" ? 16 : 24} fill={PERSO.langue} />
          </g>
          <path d={d} fill="none" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
        </g>
      );
    }
  }
};

export const Goutte: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <path
    transform={`translate(${x},${y}) scale(${s})`}
    d="M 0,-34 C 8,-18 22,-2 22,12 C 22,26 11,34 0,34 C -11,34 -22,26 -22,12 C -22,-2 -8,-18 0,-34 Z"
    fill={PERSO.sueur}
    stroke={C}
    strokeWidth={4}
  />
);

/** Veine de colère (croix de manga, 4 arcs). */
export const Veine: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke="#E63946" strokeWidth={8} fill="none" strokeLinecap="round">
    <path d="M -6,-26 Q -6,-6 -26,-6" />
    <path d="M 6,-26 Q 6,-6 26,-6" />
    <path d="M -6,26 Q -6,6 -26,6" />
    <path d="M 6,26 Q 6,6 26,6" />
  </g>
);

/** Traits d'éblouissement / de choc autour d'un point. */
export const Eclats: React.FC<{x: number; y: number; r?: number; n?: number; couleur?: string; angle0?: number; ouverture?: number}> = ({
  x,
  y,
  r = 60,
  n = 5,
  couleur = C,
  angle0 = -150,
  ouverture = 120,
}) => (
  <g stroke={couleur} strokeWidth={7} strokeLinecap="round">
    {Array.from({length: n}).map((_, i) => {
      const a = ((angle0 + (ouverture * i) / Math.max(1, n - 1)) * Math.PI) / 180;
      return <line key={i} x1={x + Math.cos(a) * r} y1={y + Math.sin(a) * r} x2={x + Math.cos(a) * (r + 30)} y2={y + Math.sin(a) * (r + 30)} />;
    })}
  </g>
);

export const Rougeur: React.FC<{x: number; y: number; couleur?: string; o?: number}> = ({x, y, couleur = PERSO.joue, o = 0.75}) => (
  <g opacity={o}>
    <ellipse cx={x} cy={y} rx={30} ry={17} fill={couleur} />
    <path d={`M ${x - 16},${y + 6} l 8,-12 M ${x - 2},${y + 6} l 8,-12 M ${x + 12},${y + 6} l 8,-12`} stroke="#E0705F" strokeWidth={3.5} strokeLinecap="round" />
  </g>
);
