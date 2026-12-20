import React from "react";
import { AbsoluteFill } from "remotion";
import { H, W } from "../theme";

// Intérieur d'une rame de métro vue de côté : vitres sur le tunnel (traînées de lumière qui défilent
// avec `defile`, en pixels), banquettes, barre de maintien, néons. Les pieds sont à floorY.
// La barre verticale du premier plan se dessine dans le plan (nette, devant les personnages).
export const Metro: React.FC<{ floorY?: number; blur?: number; defile?: number }> = ({ floorY = 1560, blur = 12, defile = 0 }) => {
  const vitres = [40, 560];
  const lum = (i: number) => ((i * 397 + defile * 2.2) % 1400) - 200;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
        <defs>
          <linearGradient id="metroParoi" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2E3850" />
            <stop offset="1" stopColor="#465272" />
          </linearGradient>
          <linearGradient id="metroSol" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3A3E4A" />
            <stop offset="1" stopColor="#1E2028" />
          </linearGradient>
          <linearGradient id="metroTunnel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#090B14" />
            <stop offset="1" stopColor="#141A2C" />
          </linearGradient>
        </defs>

        <rect width={W} height={H} fill="url(#metroParoi)" />
        {/* plafond et néons */}
        <rect width={W} height={floorY - 1060} fill="#232A3C" />
        <rect x={0} y={floorY - 1100} width={W} height={26} fill="#F4F6FF" opacity={0.95} />
        <rect x={0} y={floorY - 1130} width={W} height={90} fill="#DDE6FF" opacity={0.18} />

        {/* vitres sur le tunnel */}
        {vitres.map((x) => (
          <g key={x}>
            <rect x={x} y={floorY - 960} width={480} height={380} rx={34} fill="url(#metroTunnel)" />
            {Array.from({ length: 4 }).map((_, i) => {
              const lx = x + lum(i + x / 40);
              return lx > x - 120 && lx < x + 480 ? (
                <rect key={i} x={Math.max(x, lx)} y={floorY - 860 + i * 60} width={Math.min(120, x + 480 - Math.max(x, lx))} height={10} rx={5}
                  fill="#FFD9A0" opacity={0.55} />
              ) : null;
            })}
            <rect x={x} y={floorY - 960} width={480} height={380} rx={34} fill="none" stroke="#9AA6C0" strokeWidth={14} />
          </g>
        ))}

        {/* plan du réseau au-dessus des vitres */}
        <rect x={180} y={floorY - 1040} width={720} height={56} rx={10} fill="#E9ECF4" opacity={0.85} />
        <line x1={220} y1={floorY - 1012} x2={860} y2={floorY - 1012} stroke="#E0A030" strokeWidth={8} />
        {Array.from({ length: 9 }).map((_, i) => (
          <circle key={i} cx={230 + i * 78} cy={floorY - 1012} r={11} fill="#FFFFFF" stroke="#E0A030" strokeWidth={6} />
        ))}

        {/* barre de maintien horizontale */}
        <rect x={0} y={floorY - 1000} width={W} height={18} rx={9} fill="#B8C2D4" />

        {/* banquettes */}
        {vitres.map((x) => (
          <g key={`b${x}`}>
            <rect x={x + 20} y={floorY - 560} width={440} height={170} rx={24} fill="#2F7C8E" />
            <rect x={x + 10} y={floorY - 400} width={460} height={70} rx={20} fill="#2A6A7A" />
            <rect x={x + 50} y={floorY - 330} width={30} height={330} fill="#252A36" />
            <rect x={x + 400} y={floorY - 330} width={30} height={330} fill="#252A36" />
          </g>
        ))}

        {/* plancher */}
        <rect x={0} y={floorY} width={W} height={H - floorY} fill="url(#metroSol)" />
        <rect x={0} y={floorY} width={W} height={10} fill="#5A6070" />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={i * 100 - 20} y={floorY + 60} width={50} height={8} rx={4} fill="#4A4E5C" opacity={0.6} />
        ))}
      </svg>
      {/* vignettage */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};
