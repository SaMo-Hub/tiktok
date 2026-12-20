import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "../theme";

// Salon le soir : lumière chaude de lampe, canapé, cadres. nuit = plus sombre et plus froid (2 h du matin).
export const Salon: React.FC<{ floorY?: number; blur?: number; nuit?: boolean }> = ({ floorY = 1560, blur = 14, nuit }) => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
      <defs>
        <linearGradient id="murSa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={nuit ? "#2A2638" : "#5A4438"} />
          <stop offset="1" stopColor={nuit ? "#3A3346" : "#7A5C48"} />
        </linearGradient>
        <radialGradient id="lampeSa">
          <stop offset="0" stopColor="#FFD9A0" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFC27A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#murSa)" />
      {/* fenêtre */}
      <rect x={90} y={floorY - 1080} width={300} height={480} fill={nuit ? "#0E1226" : "#1E2848"} />
      <rect x={234} y={floorY - 1080} width={12} height={480} fill="#2A2026" />
      <rect x={78} y={floorY - 1092} width={324} height={504} fill="none" stroke="#2A2026" strokeWidth={22} />
      {/* cadres */}
      {[[560, 1010, 150, 190, "#B0805A"], [750, 1050, 210, 150, "#6E8C9A"], [600, 790, 120, 120, "#9A6E7A"]].map(([x, y, w, h, c], i) => (
        <g key={i}>
          <rect x={x as number} y={floorY - (y as number)} width={w as number} height={h as number} fill="#2A2026" />
          <rect x={(x as number) + 12} y={floorY - (y as number) + 12} width={(w as number) - 24} height={(h as number) - 24} fill={c as string} opacity={0.8} />
        </g>
      ))}
      {/* lampe sur pied */}
      <ellipse cx={960} cy={floorY - 760} rx={300} ry={300} fill="url(#lampeSa)" opacity={nuit ? 0.55 : 0.85} />
      <rect x={950} y={floorY - 740} width={14} height={740} fill="#2A2026" />
      <path d={`M 890 ${floorY - 740} L 1030 ${floorY - 740} L 1000 ${floorY - 850} L 920 ${floorY - 850} Z`} fill="#F3D6A6" />
      {/* canapé */}
      <rect x={60} y={floorY - 380} width={700} height={260} rx={40} fill={nuit ? "#3B3550" : "#7A4A3E"} />
      <rect x={30} y={floorY - 260} width={760} height={200} rx={36} fill={nuit ? "#463F5E" : "#8E5848"} />
      <rect y={floorY} width={W} height={H - floorY} fill={nuit ? "#1C1826" : "#3A2A24"} />
    </svg>
    <AbsoluteFill style={{ background: nuit ? "rgba(20,24,60,0.25)" : "rgba(60,30,10,0.12)", mixBlendMode: "multiply" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 42%, rgba(8,5,6,0.7) 100%)" }} />
  </AbsoluteFill>
);
