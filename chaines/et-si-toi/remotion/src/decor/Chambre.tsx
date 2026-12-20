import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "../theme";

// Chambre de nuit : mur bleu nuit, fenêtre et lune, posters. Le lit est dessiné dans le plan (devant les personnages).
export const Chambre: React.FC<{ floorY?: number; blur?: number }> = ({ floorY = 1560, blur = 14 }) => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
      <defs>
        <linearGradient id="murCh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B2340" />
          <stop offset="1" stopColor="#2C3558" />
        </linearGradient>
        <radialGradient id="luneCh">
          <stop offset="0" stopColor="#DCE6FF" stopOpacity="0.9" />
          <stop offset="1" stopColor="#DCE6FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#murCh)" />
      <rect x={560} y={floorY - 1060} width={400} height={520} fill="#0E1430" />
      <circle cx={830} cy={floorY - 900} r={170} fill="url(#luneCh)" />
      <circle cx={830} cy={floorY - 900} r={56} fill="#E8EEFF" />
      <rect x={756} y={floorY - 1060} width={12} height={520} fill="#141A33" />
      <rect x={548} y={floorY - 1072} width={424} height={544} fill="none" stroke="#141A33" strokeWidth={24} />
      <rect x={110} y={floorY - 1000} width={230} height={310} fill="#8E4A52" opacity={0.7} />
      <rect x={140} y={floorY - 640} width={170} height={120} fill="#4F7A8E" opacity={0.6} />
      <rect y={floorY} width={W} height={H - floorY} fill="#141A2E" />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 40%, rgba(3,4,12,0.75) 100%)" }} />
  </AbsoluteFill>
);
