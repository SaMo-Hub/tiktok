import React from "react";
import { AbsoluteFill } from "remotion";
import { POSES } from "../rig/poses";
import { Stickman } from "../rig/Stickman";
import { C, FONT } from "../theme";

export const LOGO = 1080;

// Photo de profil TikTok (affichée en rond) : buste du héros en gros plan, regard en coin, « ? » jaune.
// Tout tient dans le cercle inscrit, et se lit encore à 100 px.
export const Logo: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, #2C3F6E 0%, #16203C 55%, #0B0F1C 100%)" }}>
    <svg width={LOGO} height={LOGO} viewBox={`0 0 ${LOGO} ${LOGO}`} style={{ position: "absolute" }}>
      <circle cx={540} cy={560} r={380} fill={C.liserePeche} opacity={0.07} />
      <Stickman x={500} y={1960} scale={2.75} shadow={false} pose={{ ...POSES.debout, head: 6 }}
        expr={{ eyes: "demi", lid: 0.5, eyeTilt: 10, browY: 0.02, browTilt: 14, mouth: "coin", look: { x: 0.6, y: 0 } }}
        rims={[{ dx: -12, dy: -9, color: C.liserePeche }, { dx: 10, dy: -6, color: C.lisereFroid }]} />
      <text x={815} y={410} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={330} fill={C.jaune}
        transform="rotate(12 815 300)" style={{ filter: `drop-shadow(0 0 30px ${C.jaune}99) drop-shadow(0 10px 0 rgba(0,0,0,0.45))` }}>?</text>
    </svg>
  </AbsoluteFill>
);
