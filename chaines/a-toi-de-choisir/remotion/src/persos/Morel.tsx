// Mme Morel, la voisine du 2ᵉ (« Zone rouge ») : chignon gris, lunettes rondes, robe de chambre mauve.
// Origine au centre du visage, même échelle que « Toi » (buste ≈ 500 px de large à l'échelle 1).
import React from "react";
import {PERSO} from "../lib/theme";
import {Goutte, TRAIT} from "./parts";

const C = PERSO.contour;
const M = {peau: "#EBC2A0", peauOmbre: "#D3A47F", cheveux: "#BEBDC8", cheveuxOmbre: "#9C9BA8", robe: "#8A5BA8", robeOmbre: "#6C4489", col: "#F2D9E8"};

/**
 * `souffle` 0..1 : la poitrine qui se soulève (elle respire fort) ; `main` : « poche » (main cachée), « frappe » (levée)
 * ou « cles » (levée devant elle, le trousseau du concierge qui pend) ; `pansement` : pansement au poignet (manche remontée) ;
 * `regard` : décalage des pupilles [-1..1, -1..1] ; `bouche` : « souffle » (essoufflée) ou « gene » (petit sourire gêné).
 */
export const Morel: React.FC<{
  souffle?: number;
  main?: "poche" | "frappe" | "cles";
  sueur?: boolean;
  ouverture?: number;
  pansement?: boolean;
  regard?: [number, number];
  bouche?: "souffle" | "gene";
  balance?: number;
}> = ({souffle = 0, main = "poche", sueur = true, ouverture = 1, pansement = false, regard = [0, 0], bouche = "souffle", balance = 0}) => (
  <g>
    {/* buste en robe de chambre */}
    <g transform={`translate(0,${-6 * souffle}) scale(${1 + 0.02 * souffle},1)`}>
      <path d="M -250,560 C -256,350 -190,220 -60,196 L 60,196 C 190,220 256,350 250,560 Z" fill={M.robe} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      <path d="M -60,196 L 0,330 L 60,196 L 90,206 L 0,380 L -90,206 Z" fill={M.col} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
      <path d="M -250,560 C -250,420 -226,330 -170,270 C -196,360 -200,460 -190,560 Z" fill={M.robeOmbre} />
      {/* poche, avec la main dedans (on ne voit que le poignet) */}
      <rect x={110} y={420} width={110} height={110} rx={12} fill={M.robeOmbre} stroke={C} strokeWidth={TRAIT - 1} />
      {main === "poche" && <path d="M 200,260 C 240,330 220,400 170,430" fill="none" stroke={C} strokeWidth={60} strokeLinecap="round" />}
      {main === "poche" && <path d="M 200,260 C 240,330 220,400 170,430" fill="none" stroke={M.robe} strokeWidth={50} strokeLinecap="round" />}
    </g>
    {main === "frappe" && (
      <g>
        <path d="M 200,260 C 270,200 280,80 250,-10" fill="none" stroke={C} strokeWidth={60} strokeLinecap="round" />
        <path d="M 200,260 C 270,200 280,80 250,-10" fill="none" stroke={M.robe} strokeWidth={50} strokeLinecap="round" />
        <circle cx={250} cy={-30} r={32} fill={M.peau} stroke={C} strokeWidth={TRAIT} />
      </g>
    )}
    {main === "cles" && (
      <g>
        <path d="M 200,260 C 280,250 300,170 270,110" fill="none" stroke={C} strokeWidth={60} strokeLinecap="round" />
        <path d="M 200,260 C 280,250 300,170 270,110" fill="none" stroke={M.robe} strokeWidth={50} strokeLinecap="round" />
        {pansement && (
          <g>
            <path d="M 284,160 C 270,150 252,148 242,160 L 252,196 C 266,186 282,186 296,194 Z" fill={M.peau} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
            <rect x={243} y={160} width={50} height={26} rx={6} fill="#F4EFE6" stroke={C} strokeWidth={TRAIT - 1} transform="rotate(-8,268,173)" />
            <path d="M 252,170 l 32,-4 M 253,178 l 32,-4" stroke="#C9C1B2" strokeWidth={3} />
          </g>
        )}
        <circle cx={268} cy={92} r={32} fill={M.peau} stroke={C} strokeWidth={TRAIT} />
        <g transform={`translate(268,70) rotate(${balance})`}>
          <circle cx={0} cy={0} r={24} fill="none" stroke="#C9B26A" strokeWidth={9} />
          {Array.from({length: 9}).map((_, i) => {
            const a = -70 + i * 18;
            const r = (a * Math.PI) / 180;
            const x = Math.sin(r) * 34;
            const y = 22 + Math.cos(r) * 34;
            return (
              <g key={i} transform={`translate(${x},${y}) rotate(${-a})`}>
                <circle cx={0} cy={0} r={9} fill={i % 3 === 0 ? "#C9B26A" : "#B9BEC9"} stroke={C} strokeWidth={3} />
                <rect x={-4} y={6} width={8} height={40} rx={2} fill={i % 3 === 0 ? "#C9B26A" : "#B9BEC9"} stroke={C} strokeWidth={3} />
                <rect x={-4} y={34} width={12} height={6} fill={i % 3 === 0 ? "#C9B26A" : "#B9BEC9"} stroke={C} strokeWidth={2} />
              </g>
            );
          })}
        </g>
      </g>
    )}
    {/* cou + tête */}
    <path d="M -36,120 L -40,200 L 40,200 L 36,120 Z" fill={M.peauOmbre} stroke={C} strokeWidth={TRAIT} />
    <circle cx={0} cy={-190} r={66} fill={M.cheveux} stroke={C} strokeWidth={TRAIT} />
    <path d="M -30,-220 C -10,-240 20,-236 36,-210" fill="none" stroke={M.cheveuxOmbre} strokeWidth={6} />
    <ellipse cx={0} cy={0} rx={118} ry={132} fill={M.peau} stroke={C} strokeWidth={TRAIT} />
    <path d="M -120,-30 C -130,-120 -60,-150 0,-148 C 60,-150 130,-120 120,-30 C 100,-80 50,-96 0,-90 C -50,-96 -100,-80 -120,-30 Z" fill={M.cheveux} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
    {/* lunettes rondes, yeux inquiets */}
    {[-1, 1].map((s) => (
      <g key={s}>
        <ellipse cx={s * 46} cy={4} rx={30} ry={28 * ouverture + 2} fill="#FFFFFF" />
        <circle cx={s * 46 + 4 + regard[0] * 14} cy={8 + regard[1] * 12} r={9} fill={C} />
        <circle cx={s * 46} cy={4} r={38} fill="#CFE8F5" opacity={0.25} stroke={C} strokeWidth={6} />
        <path d={`M ${s * 20},-46 L ${s * 74},-34`} stroke={C} strokeWidth={8} strokeLinecap="round" transform={`rotate(${s * -12},${s * 46},-40)`} />
      </g>
    ))}
    <line x1={-8} x2={8} y1={4} y2={4} stroke={C} strokeWidth={6} />
    {/* joues rouges (elle a couru), bouche essoufflée */}
    <ellipse cx={-70} cy={60} rx={22} ry={12} fill="#E98A86" opacity={0.7} />
    <ellipse cx={70} cy={60} rx={22} ry={12} fill="#E98A86" opacity={0.7} />
    {bouche === "souffle" ? (
      <ellipse cx={0} cy={82} rx={24} ry={14 + 10 * souffle} fill="#7A2232" stroke={C} strokeWidth={TRAIT - 1} />
    ) : (
      <path d="M -34,84 Q -10,96 10,88 Q 24,82 34,72" fill="none" stroke={C} strokeWidth={TRAIT + 1} strokeLinecap="round" />
    )}
    {sueur && <Goutte x={112} y={-40} s={0.9} />}
  </g>
);
