import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT, H, W } from "../theme";

// Classe de maternelle en journée : frise de l'alphabet, grande fenêtre, porte-manteaux à hauteur d'enfant,
// dessins punaisés. Tables et chaises minuscules sont dessinées dans les plans (nettes, devant les personnages).
export const Classe: React.FC<{ floorY?: number; blur?: number }> = ({ floorY = 1560, blur = 14 }) => {
  const frise = ["#C8574A", "#D49A2E", "#3E9A5A", "#306CD8", "#7A5A9E", "#24C0B4", "#C8574A", "#D49A2E", "#3E9A5A"];
  const manteaux = ["#C8413B", "#306CD8", "#D49A2E", "#3E9A5A", "#7A5A9E"];
  const dessins = [
    { x: 600, y: 980, c: "#E9D9C0", t: "#C8413B" },
    { x: 760, y: 1010, c: "#F2ECDF", t: "#306CD8" },
    { x: 900, y: 970, c: "#E9D9C0", t: "#3E9A5A" },
  ];
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
        <defs>
          <linearGradient id="murCl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4F5E68" />
            <stop offset="1" stopColor="#7A7E78" />
          </linearGradient>
          <linearGradient id="vitreCl" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#D8E4EA" />
            <stop offset="1" stopColor="#F0D6B0" />
          </linearGradient>
          <radialGradient id="soleilCl">
            <stop offset="0" stopColor="#FFE6B8" stopOpacity="0.75" />
            <stop offset="1" stopColor="#FFE6B8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#murCl)" />
        {/* soubassement */}
        <rect y={floorY - 330} width={W} height={330} fill="#8A6E58" />
        <rect y={floorY - 340} width={W} height={14} fill="#6E5644" />

        {/* frise de l'alphabet */}
        {frise.map((c, i) => (
          <g key={i}>
            <rect x={20 + i * 118} y={floorY - 1180} width={104} height={104} rx={12} fill={c} opacity={0.85} />
            <text x={72 + i * 118} y={floorY - 1100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#F2ECDF">
              {"ABCDEFGHI"[i]}
            </text>
          </g>
        ))}

        {/* fenêtre */}
        <rect x={70} y={floorY - 1020} width={420} height={600} fill="url(#vitreCl)" />
        <path d={`M 70 ${floorY - 520} q 90 -110 180 -40 q 90 -100 240 -20 v 140 h -420 Z`} fill="#8EAE84" opacity={0.75} />
        <rect x={274} y={floorY - 1020} width={12} height={600} fill="#5A4A40" />
        <rect x={70} y={floorY - 730} width={420} height={12} fill="#5A4A40" />
        <rect x={58} y={floorY - 1032} width={444} height={624} fill="none" stroke="#5A4A40" strokeWidth={22} />
        <ellipse cx={300} cy={floorY - 700} rx={420} ry={460} fill="url(#soleilCl)" />

        {/* dessins punaisés */}
        {dessins.map((d, i) => (
          <g key={i} transform={`rotate(${(i - 1) * 5} ${d.x + 60} ${floorY - d.y})`}>
            <rect x={d.x} y={floorY - d.y} width={120} height={150} fill={d.c} />
            <circle cx={d.x + 60} cy={floorY - d.y + 60} r={30} fill={d.t} opacity={0.75} />
            <path d={`M ${d.x + 20} ${floorY - d.y + 125} q 40 -30 80 0`} stroke={d.t} strokeWidth={8} fill="none" />
          </g>
        ))}

        {/* porte-manteaux */}
        <rect x={560} y={floorY - 640} width={480} height={18} rx={8} fill="#5A4A40" />
        {manteaux.map((c, i) => (
          <path key={i} d={`M ${590 + i * 92} ${floorY - 625} l -34 40 l 8 160 l 52 0 l 8 -160 Z`} fill={c} opacity={0.8} />
        ))}

        {/* sol */}
        <rect y={floorY} width={W} height={H - floorY} fill="#5E4A3E" />
        <rect y={floorY} width={W} height={10} fill="#4A3A30" />
      </svg>
      {/* teinte cinéma + vignettage */}
      <AbsoluteFill style={{ background: "rgba(30,26,50,0.22)", mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(6,5,12,0.62) 100%)" }} />
    </AbsoluteFill>
  );
};
