import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "../theme";

// Chambre d'hôpital : murs vert d'eau, fenêtre à stores, moniteur, rail de rideau. Le lit est dessiné dans le plan.
export const Hopital: React.FC<{ floorY?: number; blur?: number }> = ({ floorY = 1560, blur = 14 }) => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
      <defs>
        <linearGradient id="murHo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7E9C9A" />
          <stop offset="1" stopColor="#A7C2BE" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#murHo)" />
      <rect y={floorY - 330} width={W} height={330} fill="#8AA8A6" />
      <rect y={floorY - 340} width={W} height={14} fill="#6E8A88" />
      {/* fenêtre à stores */}
      <rect x={640} y={floorY - 1100} width={340} height={480} fill="#CFE2F0" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={640} y={floorY - 1100 + i * 40} width={340} height={22} fill="#E9EEF0" opacity={0.85} />
      ))}
      <rect x={628} y={floorY - 1112} width={364} height={504} fill="none" stroke="#5E7674" strokeWidth={22} />
      {/* rail et rideau */}
      <rect x={0} y={floorY - 1260} width={W} height={12} fill="#5E7674" />
      <path d={`M 0 ${floorY - 1248} q 40 30 80 0 q 40 30 80 0 q 40 30 80 0 L 240 ${floorY - 380} L 0 ${floorY - 380} Z`} fill="#B6CFE0" />
      {/* moniteur */}
      <rect x={140} y={floorY - 1000} width={240} height={170} rx={16} fill="#1E2A30" />
      <path d={`M 160 ${floorY - 900} h 50 l 15 -40 l 20 70 l 15 -30 h 120`} stroke="#5BE08A" strokeWidth={6} fill="none" />
      <rect x={250} y={floorY - 830} width={18} height={500} fill="#4A5A60" />
      <rect y={floorY} width={W} height={H - floorY} fill="#6A7C80" />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(6,10,12,0.6) 100%)" }} />
  </AbsoluteFill>
);
