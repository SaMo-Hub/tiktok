import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "../theme";

// Concession automobile : grandes baies vitrées, sol brillant, voitures floues au fond.
export const Concession: React.FC<{ floorY?: number; blur?: number }> = ({ floorY = 1560, blur = 14 }) => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
      <defs>
        <linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E8B788" />
          <stop offset="1" stopColor="#B87A6A" />
        </linearGradient>
        <linearGradient id="solCo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5A5560" />
          <stop offset="1" stopColor="#2E2B33" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="#3A3640" />
      <rect x={0} y={floorY - 1150} width={W} height={900} fill="url(#ciel)" />
      {[0, 270, 540, 810].map((x) => <rect key={x} x={x} y={floorY - 1150} width={18} height={900} fill="#2A2730" />)}
      <path d={`M 0 ${floorY - 420} l 140 -120 l 120 80 l 160 -160 l 140 120 l 200 -90 l 180 130 l 140 -60 v 290 H 0 Z`} fill="#8C6A70" opacity={0.6} />
      {/* voitures du fond */}
      {[[120, "#4E7AA8"], [760, "#C8413B"]].map(([x, c]) => (
        <g key={x as number} transform={`translate(${x} ${floorY - 190})`}>
          <path d="M 0 120 L 0 70 Q 10 40 60 36 L 110 0 L 230 0 L 290 40 Q 330 46 330 80 L 330 120 Z" fill={c as string} />
          <circle cx={70} cy={125} r={34} fill="#141218" />
          <circle cx={260} cy={125} r={34} fill="#141218" />
        </g>
      ))}
      <rect y={floorY} width={W} height={H - floorY} fill="url(#solCo)" />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(10,6,10,0.6) 100%)" }} />
  </AbsoluteFill>
);
