import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "../theme";

// Open space vectoriel, flouté pour la profondeur de champ.
export const Bureau: React.FC<{ floorY?: number; blur?: number }> = ({ floorY = 1520, blur = 14 }) => {
  const books = ["#8C5A4A", "#4F6A86", "#A68A5B", "#5B7A63", "#7A5C7E", "#B07A4F", "#4E5A6E"];
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
        <defs>
          <linearGradient id="mur" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4D4A47" />
            <stop offset="1" stopColor="#6E675E" />
          </linearGradient>
          <linearGradient id="sol" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4A4540" />
            <stop offset="1" stopColor="#2B2826" />
          </linearGradient>
          <linearGradient id="vitre" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#C9D3D6" />
            <stop offset="1" stopColor="#A9B6BC" />
          </linearGradient>
          <radialGradient id="lampe">
            <stop offset="0" stopColor="#FFE2B0" stopOpacity="0.9" />
            <stop offset="1" stopColor="#FFE2B0" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width={W} height={H} fill="url(#mur)" />
        <rect width={W} height={300} fill="#34312F" />

        {/* fenêtres */}
        {[90, 470].map((x) => (
          <g key={x}>
            <rect x={x} y={floorY - 1080} width={330} height={760} fill="url(#vitre)" />
            <path d={`M ${x} ${floorY - 520} l 60 -90 l 50 40 l 70 -140 l 60 80 l 90 -60 v 210 Z`} fill="#93A2AA" opacity={0.7} />
            <rect x={x + 160} y={floorY - 1080} width={10} height={760} fill="#3A3734" />
            <rect x={x} y={floorY - 700} width={330} height={10} fill="#3A3734" />
            <rect x={x - 12} y={floorY - 1092} width={354} height={784} fill="none" stroke="#3A3734" strokeWidth={18} />
          </g>
        ))}

        {/* étagère */}
        <rect x={870} y={floorY - 1000} width={230} height={900} fill="#3F3A35" />
        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            {books.map((c, i) => (
              <rect key={i} x={884 + i * 28} y={floorY - 960 + row * 210 + (i % 3) * 12} width={22}
                height={170 - (i % 3) * 12} fill={c} />
            ))}
            <rect x={870} y={floorY - 790 + row * 210} width={230} height={14} fill="#2E2A27" />
          </g>
        ))}

        {/* bureaux et écrans */}
        {[60, 520].map((x) => (
          <g key={x}>
            <rect x={x + 90} y={floorY - 330} width={170} height={110} rx={8} fill="#22252C" />
            <rect x={x + 100} y={floorY - 320} width={150} height={88} fill="#6E93A8" opacity={0.85} />
            <rect x={x} y={floorY - 210} width={380} height={24} fill="#8A7B68" />
            <rect x={x + 20} y={floorY - 186} width={18} height={186} fill="#5A5048" />
            <rect x={x + 342} y={floorY - 186} width={18} height={186} fill="#5A5048" />
          </g>
        ))}

        {/* plante */}
        <g transform={`translate(1000 ${floorY - 60})`}>
          <rect x={-40} y={-10} width={80} height={70} fill="#6B4E3A" />
          {[-60, -20, 25, 60].map((dx, i) => (
            <ellipse key={i} cx={dx * 0.7} cy={-80 - (i % 2) * 50} rx={36} ry={80} fill="#4E6B4A"
              transform={`rotate(${dx / 2} ${dx * 0.7} ${-80 - (i % 2) * 50})`} />
          ))}
        </g>

        <rect y={floorY} width={W} height={H - floorY} fill="url(#sol)" />

        {/* plafonniers */}
        {[260, 820].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy={300} rx={260} ry={120} fill="url(#lampe)" opacity={0.6} />
            <rect x={x - 120} y={290} width={240} height={16} rx={8} fill="#F4E6CC" />
          </g>
        ))}
      </svg>
      {/* teinte cinéma + vignettage */}
      <AbsoluteFill style={{ background: "rgba(20,22,40,0.28)", mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(5,5,12,0.65) 100%)" }} />
    </AbsoluteFill>
  );
};
