import React from "react";
import { C, FONT, H, W } from "../theme";

// Carton de 2 à 4 mots, centré à 73 % de la hauteur.
export const SousTitre: React.FC<{ text: string; color?: string; scale?: number }> = ({ text, color = C.jaune, scale = 1 }) => (
  <div
    style={{
      position: "absolute", left: 0, width: W, top: H * 0.73 - 60,
      display: "flex", justifyContent: "center", pointerEvents: "none",
    }}
  >
    <div
      style={{
        maxWidth: 860, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 86,
        lineHeight: 1.05, textTransform: "uppercase", color, letterSpacing: 1,
        WebkitTextStroke: "12px #15131A", paintOrder: "stroke fill",
        textShadow: "0 6px 0 rgba(0,0,0,0.55)", transform: `scale(${scale})`,
      }}
    >
      {text}
    </div>
  </div>
);
