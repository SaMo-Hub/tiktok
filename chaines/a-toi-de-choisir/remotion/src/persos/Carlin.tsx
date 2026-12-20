// Biscotte, le carlin du voisin du 3ᵉ (« Zone rouge », dès l'ép. 3) : fauve, masque noir, gros yeux ronds
// dépareillés (le gauche plus grand), pull rouge à rayures. Assis, de face. Origine au centre de la tête ;
// pattes avant au sol à y ≈ 350 à l'échelle 1 (tête ≈ 260 px de large). Pas un zombie : les animaux ne sont pas touchés.
import React from "react";
import {PERSO, POLICE} from "../lib/theme";
import {TRAIT} from "./parts";

const C = PERSO.contour;
export const CARLIN = {
  poil: "#E2C08F",
  poilOmbre: "#C9A06C",
  masque: "#3A2E2E",
  masqueClair: "#55443F",
  pull: "#D9473A",
  pullRayure: "#F6F1E7",
  pullOmbre: "#A93328",
  langue: "#E2667A",
  gamelle: "#4DA8FF",
  gamelleOmbre: "#2F7BC6",
};

/**
 * `aboie` 0..1 : gueule ouverte ; `langue` 0..1 : langue qui pend ; `regard` [-1..1, -1..1] ;
 * `queue` en degrés (remue) ; `oreilles` 0..1 : oreilles dressées (alerte) ; `ouverture` 0..1 : paupières.
 */
export const Carlin: React.FC<{
  aboie?: number;
  langue?: number;
  regard?: [number, number];
  queue?: number;
  oreilles?: number;
  ouverture?: number;
  pull?: boolean;
}> = ({aboie = 0, langue = 0, regard = [0, 0], queue = 0, oreilles = 0, ouverture = 1, pull = true}) => (
  <g>
    {/* queue en tire-bouchon, derrière */}
    <g transform={`translate(110,250) rotate(${queue})`}>
      <path d="M 0,0 C 60,-20 90,-80 50,-110 C 20,-130 -10,-100 20,-80" fill="none" stroke={C} strokeWidth={34} strokeLinecap="round" />
      <path d="M 0,0 C 60,-20 90,-80 50,-110 C 20,-130 -10,-100 20,-80" fill="none" stroke={CARLIN.poil} strokeWidth={24} strokeLinecap="round" />
    </g>
    {/* corps assis */}
    <path d="M -130,330 C -150,230 -120,120 -60,90 L 60,90 C 120,120 150,230 130,330 Z" fill={pull ? CARLIN.pull : CARLIN.poil} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    {pull && (
      <g>
        {[150, 200, 250, 300].map((y) => (
          <path key={y} d={`M ${-128 + (y > 200 ? 0 : (200 - y) * 0.2)},${y} L ${128 - (y > 200 ? 0 : (200 - y) * 0.2)},${y}`} stroke={CARLIN.pullRayure} strokeWidth={14} opacity={0.9} />
        ))}
        <path d="M -70,92 C -40,124 40,124 70,92 L 76,112 C 40,146 -40,146 -76,112 Z" fill={CARLIN.pullOmbre} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
      </g>
    )}
    {/* pattes avant */}
    {[-1, 1].map((s) => (
      <g key={s}>
        <rect x={s * 50 - 24} y={250} width={48} height={96} rx={20} fill={CARLIN.poil} stroke={C} strokeWidth={TRAIT} />
        <ellipse cx={s * 50} cy={346} rx={34} ry={16} fill={CARLIN.poil} stroke={C} strokeWidth={TRAIT} />
        <path d={`M ${s * 50 - 10},${340} l 0,12 M ${s * 50 + 10},${340} l 0,12`} stroke={C} strokeWidth={3} />
      </g>
    ))}
    {/* oreilles (noires, rabattues ; dressées quand il s'alerte) */}
    {[-1, 1].map((s) => (
      <path
        key={s}
        transform={`rotate(${s * -30 * oreilles},${s * 100},${-80})`}
        d={`M ${s * 70},-96 C ${s * 120},-120 ${s * 160},-100 ${s * 150},-50 C ${s * 140},-40 ${s * 120},-60 ${s * 106},-70 Z`}
        fill={CARLIN.masque}
        stroke={C}
        strokeWidth={TRAIT - 1}
        strokeLinejoin="round"
      />
    ))}
    {/* tête large */}
    <ellipse cx={0} cy={0} rx={135} ry={112} fill={CARLIN.poil} stroke={C} strokeWidth={TRAIT} />
    <path d="M -128,30 C -110,90 -60,112 0,112 C 60,112 110,90 128,30 C 100,80 60,98 0,98 C -60,98 -100,80 -128,30 Z" fill={CARLIN.poilOmbre} />
    {/* plis du front */}
    <path d="M -40,-70 Q 0,-84 40,-70" fill="none" stroke={CARLIN.poilOmbre} strokeWidth={8} strokeLinecap="round" />
    <path d="M -30,-50 Q 0,-60 30,-50" fill="none" stroke={CARLIN.poilOmbre} strokeWidth={7} strokeLinecap="round" />
    {/* masque noir du museau */}
    <ellipse cx={0} cy={44} rx={72} ry={54} fill={CARLIN.masque} stroke={C} strokeWidth={TRAIT - 1} />
    <path d="M -50,20 Q 0,4 50,20" fill="none" stroke={CARLIN.masqueClair} strokeWidth={6} strokeLinecap="round" />
    <ellipse cx={0} cy={22} rx={28} ry={18} fill="#1A1414" />
    <ellipse cx={-8} cy={16} rx={8} ry={5} fill="#FFFFFF" opacity={0.5} />
    {/* gueule */}
    {aboie > 0.05 ? (
      <g>
        <path d={`M -38,58 Q 0,${58 + 70 * aboie} 38,58 Z`} fill="#5A1E2A" stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
        <ellipse cx={0} cy={58 + 40 * aboie} rx={20} ry={10 * aboie} fill={CARLIN.langue} />
      </g>
    ) : (
      <path d="M -34,62 Q -16,74 0,62 Q 16,74 34,62" fill="none" stroke="#1A1414" strokeWidth={6} strokeLinecap="round" />
    )}
    {langue > 0.05 && aboie <= 0.05 && (
      <path d={`M -14,66 L -14,${66 + 40 * langue} Q 0,${82 + 40 * langue} 14,${66 + 40 * langue} L 14,66 Z`} fill={CARLIN.langue} stroke={C} strokeWidth={4} strokeLinejoin="round" />
    )}
    {/* yeux ronds, dépareillés */}
    {[
      [-62, -16, 34],
      [62, -12, 28],
    ].map(([x, y, r], i) => (
      <g key={i}>
        <ellipse cx={x} cy={y} rx={r} ry={r * Math.max(0.08, ouverture)} fill="#1A1414" stroke={C} strokeWidth={TRAIT - 1} />
        {ouverture > 0.3 && (
          <>
            <circle cx={x + regard[0] * r * 0.35 - r * 0.3} cy={y + regard[1] * r * 0.3 - r * 0.3} r={r * 0.32} fill="#FFFFFF" />
            <circle cx={x + regard[0] * r * 0.35 + r * 0.25} cy={y + regard[1] * r * 0.3 + r * 0.2} r={r * 0.13} fill="#FFFFFF" />
          </>
        )}
      </g>
    ))}
  </g>
);

/** Gamelle bleue au nom du chien. Centrée, ≈ 260 × 90. */
export const Gamelle: React.FC<{nom?: string; vide?: boolean}> = ({nom = "BISCOTTE", vide = true}) => (
  <g>
    <ellipse cx={0} cy={-34} rx={120} ry={22} fill={vide ? "#B7C3CF" : "#8A5A3A"} stroke={C} strokeWidth={TRAIT} />
    <path d="M -120,-34 L -140,40 C -140,62 140,62 140,40 L 120,-34 C 120,-12 -120,-12 -120,-34 Z" fill={CARLIN.gamelle} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <path d="M -132,20 C -60,34 60,34 132,20 L 140,40 C 140,62 -140,62 -140,40 Z" fill={CARLIN.gamelleOmbre} />
    <text x={0} y={22} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={32} fill="#FFFFFF" letterSpacing={2}>
      {nom}
    </text>
  </g>
);
