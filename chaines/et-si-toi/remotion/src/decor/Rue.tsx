import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "../theme";

type Moment = "jour" | "soir" | "nuit";

const CIEL: Record<Moment, [string, string]> = {
  jour: ["#F3CFA4", "#E59A78"],
  soir: ["#3A2E58", "#C8705E"],
  nuit: ["#0E1430", "#232B4E"],
};
const FACADES: Record<Moment, string[]> = {
  jour: ["#B9806A", "#8E6E78", "#C9A27A", "#7A7E96", "#A86A5E"],
  soir: ["#5A3E52", "#4A3A5E", "#6A4A4E", "#3E3E5A", "#5E4448"],
  nuit: ["#232842", "#1E2238", "#2A2A44", "#1C2236", "#262640"],
};

// Rue en vue de profil : façades, trottoir (les pieds sont à floorY), chaussée.
// decalage fait défiler les façades (travelling latéral), en pixels.
export const Rue: React.FC<{ floorY?: number; blur?: number; moment?: Moment; decalage?: number }> = ({
  floorY = 1560, blur = 14, moment = "jour", decalage = 0,
}) => {
  const [haut, bas] = CIEL[moment];
  const fen = moment === "jour" ? "#E8D9C0" : "#F6C76A";
  const off = -(((decalage % W) + W) % W);
  const immeubles = Array.from({ length: 10 }, (_, i) => ({ x: -W + i * 270, h: 760 + ((i * 137) % 260), c: FACADES[moment][i % 5] }));
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
        <defs>
          <linearGradient id={`cielRue${moment}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={haut} />
            <stop offset="1" stopColor={bas} />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#cielRue${moment})`} />
        <g transform={`translate(${off} 0)`}>
          {[0, W].map((rep) =>
            immeubles.slice(4).map((b, i) => (
              <g key={`${rep}-${i}`} transform={`translate(${b.x + rep} 0)`}>
                <rect x={0} y={floorY - 40 - b.h} width={262} height={b.h} fill={b.c} />
                <rect x={-6} y={floorY - 40 - b.h} width={274} height={22} fill="rgba(0,0,0,0.25)" />
                {Array.from({ length: 3 }).map((_, cx) =>
                  Array.from({ length: Math.floor((b.h - 300) / 150) }).map((__, cy) => (
                    <rect key={`${cx}-${cy}`} x={34 + cx * 74} y={floorY - b.h + 40 + cy * 150} width={46} height={80}
                      fill={fen} opacity={(cx + cy + i) % 3 ? 0.55 : 0.85} />
                  )),
                )}
                <rect x={30} y={floorY - 290} width={200} height={250} fill="rgba(0,0,0,0.28)" />
              </g>
            )),
          )}
          {/* lampadaires */}
          {[160, 700, 160 + W, 700 + W].map((x) => (
            <g key={x}>
              <rect x={x} y={floorY - 700} width={16} height={660} fill="#2A2630" />
              <rect x={x - 30} y={floorY - 712} width={76} height={18} rx={8} fill="#2A2630" />
              {moment !== "jour" && <circle cx={x + 8} cy={floorY - 690} r={70} fill="#FFD9A0" opacity={0.35} />}
            </g>
          ))}
        </g>
        {/* trottoir, bordure, chaussée */}
        <rect y={floorY - 40} width={W} height={150} fill={moment === "jour" ? "#9A8E8A" : "#3E3A48"} />
        <rect y={floorY + 110} width={W} height={20} fill={moment === "jour" ? "#C2B6AE" : "#56506A"} />
        <rect y={floorY + 130} width={W} height={H - floorY} fill={moment === "jour" ? "#4A4450" : "#1C1A26"} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={((((i * 320 + off * 1.3) % (W + 320)) + W + 320) % (W + 320)) - 160} y={floorY + 250} width={180} height={16} fill="#E9E6DF" opacity={0.5} />
        ))}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(8,5,10,0.6) 100%)" }} />
    </AbsoluteFill>
  );
};
