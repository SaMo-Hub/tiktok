// Capitaine A. Ferrand (« Le sac », dès l'ép. 4) : police judiciaire, brigade financière. Une femme d'une cinquantaine
// d'années, carré brun avec une mèche grise, trench beige au col relevé, col roulé sombre, regard en amande qui ne cligne
// presque pas. Elle se distingue de Mme Morel (« Zone rouge ») : pas de lunettes, pas de chignon, des sourcils droits.
// Origine au centre du visage, même échelle que « Toi » (buste ≈ 500 px de large à l'échelle 1).
import React from "react";
import {PERSO} from "../lib/theme";
import {TRAIT} from "./parts";

const C = PERSO.contour;
export const FERRAND = {
  peau: "#E2B08C",
  peauOmbre: "#C99272",
  cheveux: "#4A2E2A",
  cheveuxOmbre: "#36201D",
  meche: "#C9C3CF",
  trench: "#C9A66B",
  trenchOmbre: "#A88852",
  trenchClair: "#DCBD85",
  col: "#2B2B3A",
  levres: "#9A4A52",
} as const;

/**
 * `regard` : pupilles [-1..1, -1..1] ; `ouverture` 0..1 ; `sourcil` 0..1 (le gauche à l'écran se lève : doute, ironie) ;
 * `bouche` : « plat », « parle » (`parle` 0..1 = ouverture) ou « coin » (demi-sourire) ;
 * `main` : « aucune » ou « carte » (la main tend sa carte de police vers l'avant, en bas à gauche à l'écran).
 */
export const Ferrand: React.FC<{
  regard?: [number, number];
  ouverture?: number;
  sourcil?: number;
  bouche?: "plat" | "parle" | "coin";
  parle?: number;
  main?: "aucune" | "carte";
}> = ({regard = [0, 0], ouverture = 1, sourcil = 0, bouche = "plat", parle = 0.5, main = "aucune"}) => (
  <g>
    {/* cheveux de derrière (le carré tombe jusqu'au menton) */}
    <path d="M -150,-40 C -160,-170 -80,-200 0,-200 C 80,-200 160,-170 150,-40 L 158,96 C 120,120 90,110 80,80 L -80,80 C -90,110 -120,120 -158,96 Z" fill={FERRAND.cheveuxOmbre} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    {/* buste : col roulé + trench au col relevé */}
    <path d="M -40,120 L -44,206 L 44,206 L 40,120 Z" fill={FERRAND.col} stroke={C} strokeWidth={TRAIT} />
    <path d="M -250,560 C -256,350 -190,224 -70,198 L 70,198 C 190,224 256,350 250,560 Z" fill={FERRAND.trench} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <path d="M -250,560 C -250,420 -226,330 -170,270 C -196,360 -200,460 -190,560 Z" fill={FERRAND.trenchOmbre} />
    <path d="M -70,198 L 0,300 L 70,198 Z" fill={FERRAND.col} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
    {/* revers du col, relevés */}
    {[-1, 1].map((s) => (
      <path
        key={s}
        d={`M ${s * 64},150 L ${s * 150},220 L ${s * 104},300 L ${s * 30},420 L ${s * 8},310 Z`}
        fill={FERRAND.trenchClair}
        stroke={C}
        strokeWidth={TRAIT}
        strokeLinejoin="round"
      />
    ))}
    {[-1, 1].map((s) => (
      <circle key={s} cx={s * 110} cy={470} r={13} fill={FERRAND.trenchOmbre} stroke={C} strokeWidth={4} />
    ))}
    <path d="M -190,500 L 190,500" stroke={FERRAND.trenchOmbre} strokeWidth={10} />
    {/* tête */}
    <ellipse cx={-118} cy={10} rx={18} ry={28} fill={FERRAND.peau} stroke={C} strokeWidth={TRAIT} />
    <ellipse cx={118} cy={10} rx={18} ry={28} fill={FERRAND.peau} stroke={C} strokeWidth={TRAIT} />
    <circle cx={-120} cy={44} r={8} fill="#E8C766" stroke={C} strokeWidth={3} />
    <path d="M -116,-40 C -120,-130 -60,-160 0,-160 C 60,-160 120,-130 116,-40 C 114,70 70,140 0,142 C -70,140 -114,70 -116,-40 Z" fill={FERRAND.peau} stroke={C} strokeWidth={TRAIT} />
    <path d="M -100,64 C -80,116 -40,136 0,136 C 40,136 80,116 100,64 C 76,104 40,122 0,122 C -40,122 -76,104 -100,64 Z" fill={FERRAND.peauOmbre} />
    {/* frange du carré, raie sur le côté, mèche grise */}
    <path d="M -132,-20 C -150,-150 -60,-196 10,-190 C 90,-186 150,-140 134,-20 C 120,-80 90,-110 40,-118 C 0,-90 -60,-70 -132,-20 Z" fill={FERRAND.cheveux} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <path d="M 30,-186 C 10,-150 -20,-116 -60,-92" fill="none" stroke={FERRAND.meche} strokeWidth={16} strokeLinecap="round" />
    {[-1, 1].map((s) => (
      <path key={s} d={`M ${s * 132},-20 C ${s * 140},40 ${s * 150},80 ${s * 156},96`} fill="none" stroke={FERRAND.cheveux} strokeWidth={30} strokeLinecap="round" />
    ))}
    {/* yeux en amande : paupière lourde, regard fixe */}
    {[-1, 1].map((s) => {
      const ry = Math.max(2, 17 * ouverture);
      return (
        <g key={s}>
          <ellipse cx={s * 46} cy={0} rx={28} ry={ry} fill="#FFFFFF" stroke={C} strokeWidth={4} />
          {ouverture > 0.2 && <circle cx={s * 46 + regard[0] * 13} cy={2 + regard[1] * 7} r={11} fill={C} />}
          {ouverture > 0.2 && <circle cx={s * 46 + regard[0] * 13 + 4} cy={-2 + regard[1] * 7} r={3.5} fill="#FFFFFF" />}
          {/* paupière supérieure */}
          <path d={`M ${s * 46 - 32},${-ry * 0.4} Q ${s * 46},${-ry - 6} ${s * 46 + 32},${-ry * 0.4}`} fill="none" stroke={C} strokeWidth={7} strokeLinecap="round" />
        </g>
      );
    })}
    {/* sourcils droits ; celui de gauche à l'écran se lève avec `sourcil` */}
    <path d={`M -80,${-40 - 18 * sourcil} L -18,${-44 - 6 * sourcil}`} stroke={FERRAND.cheveuxOmbre} strokeWidth={13} strokeLinecap="round" />
    <path d="M 18,-44 L 80,-40" stroke={FERRAND.cheveuxOmbre} strokeWidth={13} strokeLinecap="round" />
    {/* nez long */}
    <path d="M 4,-4 L 14,46 Q 4,54 -8,48" fill="none" stroke={C} strokeWidth={TRAIT - 1} strokeLinecap="round" strokeLinejoin="round" />
    {/* bouche */}
    {bouche === "plat" && <path d="M -30,86 L 30,86" stroke={FERRAND.levres} strokeWidth={9} strokeLinecap="round" />}
    {bouche === "coin" && <path d="M -30,88 Q 6,92 34,74" fill="none" stroke={FERRAND.levres} strokeWidth={9} strokeLinecap="round" />}
    {bouche === "parle" && <ellipse cx={0} cy={88} rx={22} ry={4 + 14 * parle} fill="#5A1F2A" stroke={FERRAND.levres} strokeWidth={6} />}
    {/* la main qui tend la carte */}
    {main === "carte" && (
      <g>
        <path d="M -200,330 C -250,420 -230,500 -150,520" fill="none" stroke={C} strokeWidth={66} strokeLinecap="round" />
        <path d="M -200,330 C -250,420 -230,500 -150,520" fill="none" stroke={FERRAND.trench} strokeWidth={56} strokeLinecap="round" />
        <g transform="translate(-120,500) rotate(-8)">
          <rect x={-10} y={-70} width={190} height={120} rx={12} fill="#F6F1E7" stroke={C} strokeWidth={TRAIT} />
          <rect x={-10} y={-70} width={190} height={36} rx={10} fill="#22408A" stroke={C} strokeWidth={TRAIT - 1} />
          <rect x={10} y={-10} width={110} height={12} rx={6} fill="#B9B4C6" />
          <rect x={10} y={14} width={80} height={12} rx={6} fill="#B9B4C6" />
        </g>
        <circle cx={-130} cy={510} r={30} fill={FERRAND.peau} stroke={C} strokeWidth={TRAIT} />
      </g>
    )}
  </g>
);

/**
 * Ferrand en pied, vue de dos (ép. 5 : elle remonte le couloir du train). Origine au centre de la tête ; les pieds touchent
 * y = 780, comme « Toi » et J. `marche` 0..1 (cyclique) balance les jambes et le pan du trench.
 */
export const FerrandDos: React.FC<{marche?: number}> = ({marche}) => {
  const a = marche === undefined ? 0 : Math.sin(marche * Math.PI * 2);
  return (
    <g>
      {/* jambes (pantalon sombre) et bottines */}
      {[-1, 1].map((s) => {
        const k = s * a * 30;
        const d = `M ${s * 44},470 L ${s * 48 + k},640 L ${s * 50 + k * 1.3},740`;
        return (
          <g key={s}>
            <path d={d} stroke={C} strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d={d} stroke={FERRAND.col} strokeWidth={56} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path transform={`translate(${s * 50 + k * 1.3},760)`} d="M -40,20 C -42,-10 -20,-24 0,-24 C 20,-24 42,-10 40,20 Z" fill="#2A1C1A" stroke={C} strokeWidth={TRAIT} />
          </g>
        );
      })}
      {/* bras le long du corps */}
      {[-1, 1].map((s) => {
        const d = `M ${s * 130},230 L ${s * 158 - s * a * 16},380 L ${s * 150 - s * a * 24},480`;
        return (
          <g key={s}>
            <path d={d} stroke={C} strokeWidth={62} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d={d} stroke={FERRAND.trench} strokeWidth={52} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx={s * 150 - s * a * 24} cy={490} r={26} fill={FERRAND.peau} stroke={C} strokeWidth={TRAIT} />
          </g>
        );
      })}
      {/* trench long, ceinture nouée dans le dos, fente */}
      <path d={`M -150,600 L -146,250 C -146,190 -104,160 -56,150 L 56,150 C 104,160 146,190 146,250 L 150,600 Q ${a * 20},620 -150,600 Z`} fill={FERRAND.trench} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      <path d="M -150,600 L -146,250 C -146,210 -130,180 -104,166 C -118,280 -120,440 -110,600 Z" fill={FERRAND.trenchOmbre} />
      <rect x={-146} y={380} width={292} height={30} rx={8} fill={FERRAND.trenchOmbre} stroke={C} strokeWidth={4} />
      <line x1={0} x2={a * 10} y1={420} y2={610} stroke={C} strokeWidth={4} />
      <path d="M -110,180 L 110,180 L 96,240 L -96,240 Z" fill={FERRAND.trenchClair} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
      {/* col relevé, nuque */}
      <path d="M -70,170 L -60,110 L 60,110 L 70,170 Z" fill={FERRAND.trenchClair} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      {/* tête de dos : le carré brun, la mèche grise */}
      <ellipse cx={-112} cy={10} rx={16} ry={26} fill={FERRAND.peau} stroke={C} strokeWidth={TRAIT} />
      <ellipse cx={112} cy={10} rx={16} ry={26} fill={FERRAND.peau} stroke={C} strokeWidth={TRAIT} />
      <path d="M -132,-30 C -150,-160 -70,-196 0,-196 C 70,-196 150,-160 132,-30 L 140,100 C 90,124 -90,124 -140,100 Z" fill={FERRAND.cheveux} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      <path d="M 30,-190 C 60,-120 80,-40 70,60" fill="none" stroke={FERRAND.meche} strokeWidth={16} strokeLinecap="round" />
      <path d="M -60,-150 C -80,-60 -84,20 -70,96" fill="none" stroke={FERRAND.cheveuxOmbre} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};
