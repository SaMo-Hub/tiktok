import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "../theme";

// Terrain de foot le soir, vu de profil : projecteurs, tribunes pleines, pelouse rayée (les pieds sont à floorY).
// decalage fait défiler tribunes et bandes de pelouse (travelling latéral), en pixels.
export const Stade: React.FC<{ floorY?: number; blur?: number; decalage?: number }> = ({ floorY = 1560, blur = 14, decalage = 0 }) => {
  const off = -(((decalage % 240) + 240) % 240);
  const offT = -(((decalage * 0.5) % 120 + 120) % 120);
  const COUL = ["#C8413B", "#E9E6DF", "#306CD8", "#F5C530", "#3E9A5A", "#B07E22"];
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
        <defs>
          <linearGradient id="cielSt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0A1230" />
            <stop offset="1" stopColor="#24305A" />
          </linearGradient>
          <radialGradient id="projSt">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="1" stopColor="#CFE4FF" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#cielSt)" />
        {/* projecteurs */}
        {[150, 930].map((x) => (
          <g key={x}>
            <rect x={x - 8} y={floorY - 1330} width={16} height={700} fill="#1A1E2E" />
            <rect x={x - 70} y={floorY - 1360} width={140} height={60} rx={6} fill="#EAF2FF" />
            <circle cx={x} cy={floorY - 1330} r={260} fill="url(#projSt)" opacity={0.7} />
          </g>
        ))}
        {/* tribunes */}
        <rect y={floorY - 820} width={W} height={560} fill="#1C2236" />
        <g transform={`translate(${offT} 0)`}>
          {Array.from({ length: 7 }).map((_, r) =>
            Array.from({ length: 20 }).map((_, c) => (
              <circle key={`${r}-${c}`} cx={c * 60 + (r % 2) * 30} cy={floorY - 790 + r * 74} r={17} fill={COUL[(r * 7 + c * 3) % 6]} opacity={0.6} />
            )),
          )}
        </g>
        <rect y={floorY - 270} width={W} height={20} fill="#E9E6DF" opacity={0.6} />
        {/* pelouse */}
        <rect y={floorY - 250} width={W} height={H - floorY + 250} fill="#2F7A3E" />
        <g transform={`translate(${off} 0)`}>
          {Array.from({ length: 7 }).map((_, i) => (
            <rect key={i} x={i * 240} y={floorY - 250} width={120} height={H - floorY + 250} fill="#378746" />
          ))}
        </g>
        <rect y={floorY + 60} width={W} height={12} fill="#E9F2E6" opacity={0.7} />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(3,6,12,0.65) 100%)" }} />
    </AbsoluteFill>
  );
};
