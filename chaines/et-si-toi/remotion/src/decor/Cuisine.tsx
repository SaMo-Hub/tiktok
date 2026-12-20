import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "../theme";

// Cuisine le soir : crédence carrelée, placards hauts, hotte, fenêtre bleu nuit. Le plan de travail est dessiné dans le plan.
export const Cuisine: React.FC<{ floorY?: number; blur?: number }> = ({ floorY = 1560, blur = 14 }) => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
      <defs>
        <linearGradient id="murCu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4E3E36" />
          <stop offset="1" stopColor="#7A6050" />
        </linearGradient>
        <radialGradient id="lumCu">
          <stop offset="0" stopColor="#FFE2B0" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFD08A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#murCu)" />
      {/* crédence */}
      {Array.from({ length: 5 }).map((_, r) =>
        Array.from({ length: 10 }).map((_, c) => (
          <rect key={`${r}-${c}`} x={c * 112 + (r % 2) * 56 - 56} y={floorY - 820 + r * 76} width={106} height={70} fill="#C9C2B4" opacity={0.55} />
        )),
      )}
      {/* placards hauts */}
      <rect x={-20} y={floorY - 1230} width={460} height={360} rx={10} fill="#3E5A66" />
      <rect x={210} y={floorY - 1230} width={8} height={360} fill="#2E444E" />
      <rect x={720} y={floorY - 1230} width={380} height={360} rx={10} fill="#3E5A66" />
      {/* hotte */}
      <path d={`M 470 ${floorY - 1240} L 690 ${floorY - 1240} L 690 ${floorY - 1000} L 760 ${floorY - 900} L 400 ${floorY - 900} L 470 ${floorY - 1000} Z`} fill="#8A929C" />
      <ellipse cx={580} cy={floorY - 880} rx={260} ry={120} fill="url(#lumCu)" />
      {/* fenêtre */}
      <rect x={60} y={floorY - 820} width={260} height={300} fill="#1A2444" />
      <rect x={184} y={floorY - 820} width={10} height={300} fill="#2E2420" />
      <rect x={48} y={floorY - 832} width={284} height={324} fill="none" stroke="#2E2420" strokeWidth={20} />
      <rect y={floorY} width={W} height={H - floorY} fill="#2E2420" />
    </svg>
    <AbsoluteFill style={{ background: "rgba(60,30,10,0.12)", mixBlendMode: "multiply" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 42%, rgba(8,5,6,0.7) 100%)" }} />
  </AbsoluteFill>
);
