import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "../theme";

// Salle de bain le soir : carrelage froid, néon au-dessus du miroir. Le miroir est dessiné dans le plan.
export const SalleDeBain: React.FC<{ blur?: number }> = ({ blur = 10 }) => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
      <rect width={W} height={H} fill="#24343A" />
      {Array.from({ length: 12 }).map((_, r) =>
        Array.from({ length: 7 }).map((_, c) => (
          <rect key={`${r}-${c}`} x={c * 160 + (r % 2) * 80 - 80} y={r * 160} width={152} height={152} fill="#2C4048" />
        )),
      )}
      <rect x={0} y={1500} width={W} height={420} fill="#1A2428" />
      <rect x={0} y={1490} width={W} height={24} fill="#C9D3D6" opacity={0.5} />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(200,230,240,0.18) 0%, transparent 45%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 38%, rgba(3,6,8,0.8) 100%)" }} />
  </AbsoluteFill>
);
