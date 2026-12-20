import React from "react";
import { C, FONT, W } from "../theme";

export type LigneBandeau = { label: string; value: string; color?: string; pulse?: number };

// Groupe les milliers à la française (espace insécable).
export const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

// Bandeau compteur permanent. Le haut (≈ 150 px) reste vide : interface TikTok.
export const Bandeau: React.FC<{ lignes: [LigneBandeau, LigneBandeau]; height?: number }> = ({ lignes, height = 430 }) => (
  <div
    style={{
      position: "absolute", top: 0, left: 0, width: W, height,
      background: C.bandeau, display: "flex", flexDirection: "column", justifyContent: "flex-end",
      alignItems: "center", paddingBottom: 26, boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
    }}
  >
    {lignes.map((l, i) => {
      const color = l.color ?? (i === 0 ? "#F4F4F8" : C.jaune);
      return (
        <React.Fragment key={l.label}>
          {i === 1 && <div style={{ width: 520, height: 3, background: "#2A2A33", margin: "6px 0" }} />}
          <div style={{ display: "flex", alignItems: "baseline", gap: 26, fontFamily: FONT }}>
            <span style={{ fontWeight: 800, fontSize: i === 0 ? 46 : 40, color: i === 0 ? "#E8E8EE" : C.jaune, letterSpacing: 3 }}>
              {l.label}
            </span>
            <span
              style={{
                fontWeight: 900, fontSize: i === 0 ? 118 : 104, lineHeight: 1.05, color, whiteSpace: "nowrap",
                textShadow: i === 0 && !l.color ? "none" : `0 0 28px ${color}88`,
                fontVariantNumeric: "tabular-nums", display: "inline-block",
                transform: `scale(${1 + (l.pulse ?? 0) * 0.18})`,
              }}
            >
              {l.value}
            </span>
          </div>
        </React.Fragment>
      );
    })}
  </div>
);
