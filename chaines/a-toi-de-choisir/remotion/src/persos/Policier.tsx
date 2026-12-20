// Policiers en uniforme (« Le sac », dès l'ép. 5) : figurants du contrôle à la frontière. Casquette bleu nuit à visière noire et
// écusson doré, chemise bleu clair, blouson d'intervention bleu marine à bande « POLICE ». Visage simple (yeux points, sourcils
// épais) : ce ne sont pas des personnages, ce sont des silhouettes reconnaissables en 1 s, même en tout petit derrière une vitre.
// Origine au centre du visage, même échelle que « Toi » (buste ≈ 500 px de large à l'échelle 1).
import React from "react";
import {PERSO, POLICE} from "../lib/theme";
import {TRAIT} from "./parts";

const C = PERSO.contour;
export const POLICIER = {
  casquette: "#1B2550",
  visiere: "#0E0E16",
  ecusson: "#E8C766",
  blouson: "#1F2F66",
  blousonOmbre: "#16224D",
  chemise: "#9DB8E0",
  bande: "#F6F1E7",
} as const;

/** Teintes de peau et de cheveux des deux variantes. */
const VARIANTES = {
  a: {peau: "#E6B591", ombre: "#CC9874", cheveux: "#3A2A22"},
  b: {peau: "#9C6A48", ombre: "#7E5236", cheveux: "#1C1512"},
} as const;

/**
 * `variante` « a » | « b » ; `regard` [-1..1, -1..1] ; `bouche` « plat » | « parle » | « serre » ;
 * `salut` 0..1 : la main droite (à l'écran) monte à la visière ; `lampe` : une lampe torche tenue à gauche (à l'écran).
 */
export const Policier: React.FC<{
  variante?: "a" | "b";
  regard?: [number, number];
  bouche?: "plat" | "parle" | "serre";
  parle?: number;
  salut?: number;
  lampe?: boolean;
}> = ({variante = "a", regard = [0, 0], bouche = "plat", parle = 0.5, salut = 0, lampe = false}) => {
  const v = VARIANTES[variante];
  // bras du salut : de l'épaule à la visière
  const mx = 200 - 90 * salut;
  const my = 470 - 600 * salut;
  const coude: [number, number] = [230 + 20 * salut, 380 - 230 * salut];
  return (
    <g>
      {/* buste : blouson, col de chemise, bande POLICE */}
      <path d="M -40,120 L -44,206 L 44,206 L 40,120 Z" fill={v.ombre} stroke={C} strokeWidth={TRAIT} />
      <path d="M -250,560 C -256,350 -190,224 -70,198 L 70,198 C 190,224 256,350 250,560 Z" fill={POLICIER.blouson} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      <path d="M -250,560 C -250,420 -226,330 -170,270 C -196,360 -200,460 -190,560 Z" fill={POLICIER.blousonOmbre} />
      <path d="M -70,198 L 0,262 L 70,198 Z" fill={POLICIER.chemise} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
      <line x1={0} x2={0} y1={262} y2={560} stroke={C} strokeWidth={4} />
      <rect x={-200} y={330} width={150} height={56} rx={8} fill={POLICIER.bande} stroke={C} strokeWidth={4} />
      <text x={-125} y={372} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={38} fill={POLICIER.blouson}>
        POLICE
      </text>
      <path d="M 120,300 l 26,-14 l 26,14 l -6,40 l -20,14 l -20,-14 Z" fill={POLICIER.ecusson} stroke={C} strokeWidth={4} strokeLinejoin="round" />
      {/* lampe torche */}
      {lampe && (
        <g>
          <path d="M -230,330 C -280,420 -250,480 -170,500" fill="none" stroke={C} strokeWidth={66} strokeLinecap="round" />
          <path d="M -230,330 C -280,420 -250,480 -170,500" fill="none" stroke={POLICIER.blouson} strokeWidth={56} strokeLinecap="round" />
          <rect x={-170} y={470} width={120} height={46} rx={10} fill="#3A3D4E" stroke={C} strokeWidth={TRAIT} />
          <rect x={-56} y={460} width={30} height={66} rx={8} fill="#FFE9A8" stroke={C} strokeWidth={TRAIT} />
          <circle cx={-160} cy={494} r={30} fill={v.peau} stroke={C} strokeWidth={TRAIT} />
        </g>
      )}
      {/* tête */}
      <ellipse cx={-118} cy={10} rx={18} ry={28} fill={v.peau} stroke={C} strokeWidth={TRAIT} />
      <ellipse cx={118} cy={10} rx={18} ry={28} fill={v.peau} stroke={C} strokeWidth={TRAIT} />
      <path d="M -116,-40 C -120,-120 -60,-150 0,-150 C 60,-150 120,-120 116,-40 C 114,70 70,140 0,142 C -70,140 -114,70 -116,-40 Z" fill={v.peau} stroke={C} strokeWidth={TRAIT} />
      <path d="M -100,64 C -80,116 -40,136 0,136 C 40,136 80,116 100,64 C 76,104 40,122 0,122 C -40,122 -76,104 -100,64 Z" fill={v.ombre} />
      {/* cheveux courts, sous la casquette */}
      {[-1, 1].map((s) => (
        <path key={s} d={`M ${s * 116},-40 C ${s * 120},-10 ${s * 118},14 ${s * 112},24`} fill="none" stroke={v.cheveux} strokeWidth={22} strokeLinecap="round" />
      ))}
      {/* casquette : calot, bandeau, visière, écusson */}
      <path d="M -150,-70 C -150,-170 -80,-214 0,-214 C 80,-214 150,-170 150,-70 Z" fill={POLICIER.casquette} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      <rect x={-136} y={-96} width={272} height={40} rx={8} fill={POLICIER.visiere} stroke={C} strokeWidth={TRAIT - 1} />
      <path d="M -130,-56 C -60,-30 60,-30 130,-56 L 140,-40 C 60,-6 -60,-6 -140,-40 Z" fill={POLICIER.visiere} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
      <circle cx={0} cy={-128} r={24} fill={POLICIER.ecusson} stroke={C} strokeWidth={4} />
      {/* yeux points, sourcils épais (sous la visière) */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={s * 44} cy={12} rx={16} ry={18} fill="#FFFFFF" stroke={C} strokeWidth={4} />
          <circle cx={s * 44 + regard[0] * 7} cy={14 + regard[1] * 7} r={9} fill={C} />
          <path d={`M ${s * 44 - 24},-14 L ${s * 44 + 24},${bouche === "serre" ? -6 + s * 6 : -14}`} stroke={v.cheveux} strokeWidth={13} strokeLinecap="round" />
        </g>
      ))}
      <path d="M 2,20 L 12,56 Q 2,62 -8,58" fill="none" stroke={C} strokeWidth={TRAIT - 1} strokeLinecap="round" strokeLinejoin="round" />
      {bouche === "plat" && <path d="M -28,92 L 28,92" stroke={C} strokeWidth={8} strokeLinecap="round" />}
      {bouche === "serre" && <path d="M -26,96 Q 0,86 26,96" fill="none" stroke={C} strokeWidth={8} strokeLinecap="round" />}
      {bouche === "parle" && <ellipse cx={0} cy={92} rx={20} ry={4 + 14 * parle} fill="#5A1F2A" stroke={C} strokeWidth={5} />}
      {/* le salut : la main à la visière */}
      {salut > 0.02 && (
        <g>
          <path d={`M 200,300 L ${coude[0]},${coude[1]} L ${mx},${my}`} fill="none" stroke={C} strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M 200,300 L ${coude[0]},${coude[1]} L ${mx},${my}`} fill="none" stroke={POLICIER.blouson} strokeWidth={56} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={mx} cy={my} r={30} fill={v.peau} stroke={C} strokeWidth={TRAIT} />
        </g>
      )}
    </g>
  );
};
