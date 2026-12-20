import React from "react";
import { AbsoluteFill, interpolate, random, spring, useVideoConfig } from "remotion";
import { C, FONT, H, W } from "../theme";

// Tampon posé de travers avec effet d'impact (f = frames depuis l'apparition).
export const Tampon: React.FC<{
  f: number; text: string; color?: string; x?: number; y?: number; angle?: number; size?: number;
}> = ({ f, text, color = C.moins, x = W / 2, y = H * 0.55, angle = -8, size = 110 }) => {
  const { fps } = useVideoConfig();
  if (f < 0) return null;
  const s = spring({ frame: f, fps, config: { damping: 11, stiffness: 260, mass: 0.6 } });
  const scale = interpolate(s, [0, 1], [2.4, 1]);
  return (
    <div
      style={{
        position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${angle}deg) scale(${scale})`,
        opacity: Math.min(1, f / 3), fontFamily: FONT, fontWeight: 900, fontSize: size, color,
        border: `${size * 0.09}px solid ${color}`, borderRadius: size * 0.16, padding: `${size * 0.04}px ${size * 0.22}px`,
        whiteSpace: "nowrap", letterSpacing: 2, background: "rgba(10,10,16,0.25)",
        textShadow: "0 4px 0 rgba(0,0,0,0.35)",
      }}
    >
      {text}
    </div>
  );
};

// Étiquette « + PLUS » / « – MOINS ». big = carte plein écran, sinon pastille sous le bandeau.
export const Etiquette: React.FC<{ type: "plus" | "moins"; f?: number; big?: boolean }> = ({ type, f = 30, big }) => {
  const { fps } = useVideoConfig();
  const color = type === "plus" ? C.plus : C.moins;
  const text = type === "plus" ? "+ PLUS" : "– MOINS";
  const s = spring({ frame: f, fps, config: { damping: 12, stiffness: 200 } });
  const size = big ? 150 : 44;
  return (
    <div
      style={{
        position: "absolute", left: big ? W / 2 : 70, top: big ? H * 0.5 : 460,
        transform: `${big ? "translate(-50%, -50%) " : ""}scale(${s})`, transformOrigin: big ? "center" : "left center",
        background: color, color: "white", fontFamily: FONT, fontWeight: 900, fontSize: size,
        padding: `${size * 0.12}px ${size * 0.4}px`, borderRadius: size * 0.14, letterSpacing: 2,
        boxShadow: big ? `0 0 80px ${color}66` : "0 6px 20px rgba(0,0,0,0.4)",
      }}
    >
      {text}
    </div>
  );
};

// Effet de rembobinage : lignes de balayage, aberration, icône ◀◀, léger tremblé.
export const Rembobinage: React.FC<{ f: number; dur: number; label?: string }> = ({ f, dur, label = "−10 S" }) => {
  if (f < 0 || f > dur) return null;
  const a = interpolate(f, [0, 3, dur - 4, dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const off = (random(`rw${f}`) - 0.5) * 30;
  return (
    <AbsoluteFill style={{ opacity: a, pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "rgba(40,70,140,0.28)", mixBlendMode: "screen" }} />
      <AbsoluteFill
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.07) 0 3px, transparent 3px 9px)",
          transform: `translateY(${(f * 23) % 9}px)`,
        }}
      />
      <div style={{ position: "absolute", left: 0, top: 900 + off * 8, width: W, height: 26, background: "rgba(255,255,255,0.18)" }} />
      <div style={{ position: "absolute", left: 0, top: 1300 - off * 5, width: W, height: 10, background: "rgba(255,255,255,0.12)" }} />
      <div
        style={{
          position: "absolute", left: 70, top: 540, fontFamily: FONT, fontWeight: 900, fontSize: 72, color: "white",
          textShadow: `3px 0 0 #ff3060, -3px 0 0 #30d0ff`, opacity: f % 10 < 6 ? 1 : 0.55,
        }}
      >
        ◀◀ {label}
      </div>
    </AbsoluteFill>
  );
};

// Éclair blanc bref (claquement, coupe choc).
export const Flash: React.FC<{ f: number; dur?: number; color?: string }> = ({ f, dur = 6, color = "white" }) => {
  if (f < 0 || f > dur) return null;
  return <AbsoluteFill style={{ background: color, opacity: interpolate(f, [0, dur], [0.85, 0]) }} />;
};

// Onde de choc circulaire autour d'un point (en coordonnées SVG du plan).
export const Onde: React.FC<{ f: number; x: number; y: number; color?: string; max?: number }> = ({
  f, x, y, color = C.jaune, max = 220,
}) => {
  if (f < 0 || f > 14) return null;
  const r = interpolate(f, [0, 14], [10, max]);
  return (
    <g opacity={interpolate(f, [0, 14], [1, 0])}>
      <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={10} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <line key={i} x1={x + Math.cos(a) * r * 0.5} y1={y + Math.sin(a) * r * 0.5} x2={x + Math.cos(a) * r * 0.8}
            y2={y + Math.sin(a) * r * 0.8} stroke={color} strokeWidth={8} strokeLinecap="round" />
        );
      })}
    </g>
  );
};

// Confettis qui tombent (déterministes).
export const Confettis: React.FC<{ f: number; n?: number; burst?: { x: number; y: number } }> = ({ f, n = 60, burst }) => {
  const colors = [C.jaune, C.plus, C.moins, C.turquoise, "#FFFFFF", C.sweatBleu];
  return (
    <svg width={W} height={H} style={{ position: "absolute" }}>
      {Array.from({ length: n }).map((_, i) => {
        const rx = random(`cx${i}`);
        const ry = random(`cy${i}`);
        let x: number;
        let y: number;
        if (burst) {
          const a = -Math.PI / 2 + (rx - 0.5) * 2.2;
          const v = 25 + ry * 30;
          x = burst.x + Math.cos(a) * v * f;
          y = burst.y + Math.sin(a) * v * f + 1.6 * f * f;
        } else {
          x = rx * W + Math.sin(f / 10 + i) * 30;
          y = -50 + ((ry * H + f * (7 + rx * 6)) % (H + 100));
        }
        return (
          <rect key={i} x={x} y={y} width={18} height={10} fill={colors[i % colors.length]}
            transform={`rotate(${f * 8 + i * 40} ${x + 9} ${y + 5})`} />
        );
      })}
    </svg>
  );
};

// Fond des infographies : bleu nuit, halo, quadrillage discret.
export const FondNuit: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #24345A 0%, #141C33 60%, #0B0F1C 100%)" }}>
    <AbsoluteFill
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.035) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.035) 2px, transparent 2px)",
        backgroundSize: "90px 90px",
      }}
    />
  </AbsoluteFill>
);

// Caméra : léger travelling avant sur tout le plan.
export const Camera: React.FC<{ f: number; d: number; from?: number; to?: number; origin?: string; shake?: number; children: React.ReactNode }> = ({
  f, d, from = 1, to = 1.06, origin = "50% 45%", shake = 0, children,
}) => {
  const s = interpolate(f, [0, d], [from, to], { extrapolateRight: "clamp" });
  const dx = shake ? (random(`sx${f}`) - 0.5) * shake : 0;
  const dy = shake ? (random(`sy${f}`) - 0.5) * shake : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, transformOrigin: origin }}>{children}</AbsoluteFill>
  );
};
