import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "../theme";

// Restaurant le soir : mur prune, guirlandes floues, fenêtre sur la ville.
export const Restaurant: React.FC<{ floorY?: number; blur?: number }> = ({ floorY = 1540, blur = 16 }) => {
  const bokeh = Array.from({ length: 14 }, (_, i) => ({
    x: 60 + ((i * 173) % 980),
    y: 520 + ((i * 97) % 260),
    r: 26 + ((i * 13) % 30),
  }));
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
        <defs>
          <linearGradient id="murR" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2A1C2E" />
            <stop offset="1" stopColor="#4A2E38" />
          </linearGradient>
          <radialGradient id="bok">
            <stop offset="0" stopColor="#FFD08A" stopOpacity="0.95" />
            <stop offset="1" stopColor="#FFB060" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#murR)" />
        <rect x={140} y={floorY - 900} width={800} height={520} fill="#1B2440" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={170 + i * 130} y={floorY - 700 + (i % 3) * 60} width={70} height={320 - (i % 3) * 60} fill="#2D3A5E" />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={`w${i}`} x={190 + i * 130} y={floorY - 640 + (i % 3) * 60} width={14} height={14} fill="#F6C76A" opacity={0.8} />
        ))}
        <rect x={130} y={floorY - 910} width={820} height={540} fill="none" stroke="#1A1216" strokeWidth={22} />
        {bokeh.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r={b.r} fill="url(#bok)" />
        ))}
        <rect y={floorY - 330} width={W} height={330} fill="#3A2229" />
        <rect y={floorY - 340} width={W} height={18} fill="#5C3A3F" />
        <rect y={floorY} width={W} height={H - floorY} fill="#21151A" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(5,3,8,0.7) 100%)" }} />
    </AbsoluteFill>
  );
};
