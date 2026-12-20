// Kit d'urgence de la série zombie : eau, conserves, radio, lampe, trousse, sac à dos.
// Objets génériques, aucune marque. Chacun est centré, à l'échelle 1 ≈ 120-200 px.
import React from "react";
import {KIT, PERSO, POLICE} from "../lib/theme";
import {TRAIT} from "../persos/parts";

const C = PERSO.contour;
type P = {x?: number; y?: number; s?: number; angle?: number};
const pos = ({x = 0, y = 0, s = 1, angle = 0}: P) => `translate(${x},${y}) rotate(${angle}) scale(${s})`;

export const Bouteille: React.FC<P> = (p) => (
  <g transform={pos(p)}>
    <rect x={-14} y={-110} width={28} height={22} rx={4} fill={KIT.bouchon} stroke={C} strokeWidth={TRAIT - 1} />
    <path d="M -14,-88 C -14,-70 -40,-66 -40,-40 L -40,96 C -40,108 40,108 40,96 L 40,-40 C 40,-66 14,-70 14,-88 Z" fill={KIT.eau} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <rect x={-40} y={-10} width={80} height={46} fill="#F2EEE6" stroke={C} strokeWidth={TRAIT - 2} />
    <path d="M -24,8 q 8,-10 16,0 q 8,10 16,0 q 8,-10 16,0" fill="none" stroke={KIT.eauFonce} strokeWidth={4} />
    <path d="M -28,-30 L -28,90" stroke="#fff" strokeWidth={6} opacity={0.5} strokeLinecap="round" />
  </g>
);

export const Conserve: React.FC<P> = (p) => (
  <g transform={pos(p)}>
    <rect x={-50} y={-60} width={100} height={120} fill={KIT.conserve} stroke={C} strokeWidth={TRAIT} />
    <ellipse cx={0} cy={-60} rx={50} ry={14} fill="#E1E5EB" stroke={C} strokeWidth={TRAIT} />
    <rect x={-50} y={-30} width={100} height={60} fill={KIT.conserveEtiquette} stroke={C} strokeWidth={TRAIT - 2} />
    <text x={0} y={10} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={19} fill="#F6F1E7">
      HARICOTS
    </text>
  </g>
);

export const Radio: React.FC<P> = (p) => (
  <g transform={pos(p)}>
    <line x1={50} y1={-60} x2={90} y2={-150} stroke={C} strokeWidth={6} strokeLinecap="round" />
    <rect x={-100} y={-64} width={200} height={128} rx={18} fill={KIT.radio} stroke={C} strokeWidth={TRAIT} />
    <circle cx={-46} cy={4} r={40} fill={KIT.radioFonce} stroke={C} strokeWidth={TRAIT - 1} />
    {Array.from({length: 4}).map((_, i) => (
      <line key={i} x1={-74} x2={-18} y1={-16 + i * 13} y2={-16 + i * 13} stroke={C} strokeWidth={3} />
    ))}
    <rect x={14} y={-40} width={70} height={30} rx={4} fill="#F2EEE6" stroke={C} strokeWidth={3} />
    <line x1={40} x2={40} y1={-38} y2={-12} stroke="#E5533D" strokeWidth={4} />
    {/* manivelle */}
    <path d="M 100,10 l 30,0 l 0,40" fill="none" stroke={C} strokeWidth={8} strokeLinecap="round" />
    <circle cx={50} cy={30} r={14} fill={KIT.radioFonce} stroke={C} strokeWidth={3} />
  </g>
);

export const Lampe: React.FC<P & {allumee?: boolean}> = ({allumee = true, ...p}) => (
  <g transform={pos(p)}>
    {allumee && <path d="M 70,-30 L 300,-110 L 300,110 L 70,30 Z" fill="#FFE9A8" opacity={0.45} />}
    <rect x={-90} y={-22} width={130} height={44} rx={10} fill={KIT.lampe} stroke={C} strokeWidth={TRAIT} />
    <path d="M 40,-22 L 76,-36 L 76,36 L 40,22 Z" fill={KIT.lampe} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <rect x={70} y={-34} width={12} height={68} fill={allumee ? "#FFF3C4" : "#9AA0AE"} stroke={C} strokeWidth={3} />
    <rect x={-40} y={-30} width={24} height={10} rx={3} fill="#E5533D" stroke={C} strokeWidth={2} />
  </g>
);

export const Trousse: React.FC<P> = (p) => (
  <g transform={pos(p)}>
    <rect x={-80} y={-56} width={160} height={112} rx={16} fill={KIT.trousse} stroke={C} strokeWidth={TRAIT} />
    <rect x={-80} y={-56} width={160} height={30} rx={14} fill="#E1DDD3" stroke={C} strokeWidth={TRAIT - 1} />
    {/* croix verte (pharmacie) : la croix rouge est un emblème protégé */}
    <path d="M -12,-16 h 24 v 22 h 22 v 24 h -22 v 22 h -24 v -22 h -22 v -24 h 22 Z" fill={KIT.croix} stroke={C} strokeWidth={3} transform="translate(0,6) scale(0.9)" />
  </g>
);

export const SacDos: React.FC<P> = (p) => (
  <g transform={pos(p)}>
    <path d="M -60,-130 C -60,-170 60,-170 60,-130" fill="none" stroke={C} strokeWidth={22} />
    <path d="M -60,-130 C -60,-170 60,-170 60,-130" fill="none" stroke={KIT.sacDosOmbre} strokeWidth={12} />
    <path d="M -110,-110 C -120,-150 120,-150 110,-110 L 120,130 C 120,150 -120,150 -120,130 Z" fill={KIT.sacDos} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <path d="M -84,10 L 84,10 L 90,110 L -90,110 Z" fill={KIT.sacDosOmbre} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
    <path d="M -84,10 C -40,30 40,30 84,10" fill="none" stroke={C} strokeWidth={4} />
    <rect x={-16} y={-60} width={32} height={40} rx={6} fill={KIT.sacDosOmbre} stroke={C} strokeWidth={3} />
  </g>
);
