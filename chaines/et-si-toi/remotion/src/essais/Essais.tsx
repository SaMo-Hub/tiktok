import React from "react";
import { AbsoluteFill } from "remotion";
import { Bureau } from "../decor/Bureau";
import { EXPRESSIONS } from "../rig/Face";
import { POSES } from "../rig/poses";
import { jointWorld, Stickman } from "../rig/Stickman";
import { C, H, W } from "../theme";
import { Bandeau } from "../ui/Bandeau";
import { SousTitre } from "../ui/SousTitre";

const BANDEAU_DEBUT = [
  { label: "RETOURS", value: "0" },
  { label: "LIMITE", value: "???" },
] as [{ label: string; value: string }, { label: string; value: string }];

export const Tasse: React.FC<{ angle?: number; pleine?: boolean }> = ({ angle = 0, pleine = true }) => (
  <g transform={`rotate(${angle})`}>
    <path d="M -24 -58 L 24 -58 L 19 0 L -19 0 Z" fill={C.visage} />
    <rect x={-25} y={-40} width={50} height={16} fill="#A0522D" />
    {pleine && <ellipse cx={0} cy={-58} rx={24} ry={7} fill="#5A3418" />}
  </g>
);

const Eclaboussure: React.FC = () => (
  <g fill="#5A3418">
    <path d="M 560 1055 C 610 960 700 950 770 1050 C 735 1000 660 990 600 1075 Z" />
    {[
      [640, 955, 12], [690, 940, 9], [735, 975, 13], [775, 1010, 10], [600, 990, 8], [795, 1075, 11], [700, 990, 7],
    ].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} />
    ))}
  </g>
);

export const EssaiPlanLarge: React.FC = () => (
  <AbsoluteFill style={{ background: "#1A1A22" }}>
    <Bureau floorY={1520} blur={12} />
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
      <Stickman x={310} y={1560} scale={1.1} pose={POSES.renverse} expr={EXPRESSIONS.choc}
        held={<Tasse angle={115} pleine={false} />} />
      <Stickman x={835} y={1575} scale={1.15} facing={-1} pose={POSES.surpris} expr={EXPRESSIONS.choc}
        outfit="costume" rims={[{ dx: 11, dy: -8, color: C.lisereFroid }]} />
      <Eclaboussure />
    </svg>
    <Bandeau lignes={BANDEAU_DEBUT} />
    <SousTitre text="SUR TON PATRON." />
  </AbsoluteFill>
);

export const EssaiGrosPlan: React.FC = () => (
  <AbsoluteFill style={{ background: "#1A1A22" }}>
    <Bureau floorY={1700} blur={18} />
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute" }}>
      <Stickman x={470} y={2620} scale={3.4} pose={POSES.debout} expr={EXPRESSIONS.sournois} shadow={false}
        rims={[{ dx: -12, dy: -9, color: C.liserePeche }]} />
    </svg>
    <Bandeau lignes={BANDEAU_DEBUT} />
    <SousTitre text="AUTANT DE FOIS QUE TU VEUX." />
  </AbsoluteFill>
);

// Planche des expressions (02/11/2026) : les 4 de base et les 8 réactions exagérées.
const PLANCHE: (keyof typeof EXPRESSIONS)[] = [
  "neutre", "choc", "inquiet", "joie",
  "panique", "ebahi", "gene", "fier",
  "fouRire", "sanglots", "rage", "douleur",
];

export const EssaiExpressions: React.FC = () => {
  const cw = W / 3;
  const ch = H / 4;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #24345A 0%, #141C33 60%, #0B0F1C 100%)" }}>
      {PLANCHE.map((nom, i) => {
        const cx = (i % 3) * cw;
        const cy = Math.floor(i / 3) * ch;
        const p = { x: cw / 2, y: 0, scale: 1.25, facing: 1 as const, pose: POSES.debout };
        const tete = jointWorld(p, "head");
        const vb = `${cw / 2 - cw / 2} ${tete.y - ch * 0.5} ${cw} ${ch}`;
        return (
          <div key={nom} style={{ position: "absolute", left: cx, top: cy, width: cw, height: ch, overflow: "hidden", borderRight: "2px solid #0B0F1C", borderBottom: "2px solid #0B0F1C" }}>
            <svg width={cw} height={ch} viewBox={vb} style={{ position: "absolute" }}>
              <Stickman {...p} expr={EXPRESSIONS[nom]} shadow={false} rims={[{ dx: -12, dy: -9, color: C.liserePeche }]} />
            </svg>
            <div style={{ position: "absolute", bottom: 14, width: "100%", textAlign: "center", color: C.jaune, fontFamily: "Outfit", fontWeight: 900, fontSize: 40 }}>
              {nom.toUpperCase()}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
