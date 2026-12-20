// « J. », le vendeur du sac (série « Le sac ») : silhouette en capuche, visage toujours dans l'ombre.
// On ne voit jamais ses traits : deux reflets pour les yeux, et son SOURIRE (dents blanches dans le noir) qui joue.
// Origine au centre du visage ; les pieds touchent y = 780, comme « Toi » (hauteur ≈ 910 px à l'échelle 1).
import React from "react";
import {PERSO} from "../lib/theme";
import {TRAIT} from "./parts";

export const VENDEUR = {
  manteau: "#232331",
  manteauOmbre: "#191924",
  capuche: "#2B2B3A",
  visage: "#0B0B12",
  pantalon: "#1C1C26",
  gant: "#121219",
  yeux: "#F6F1E7",
} as const;

const C = PERSO.contour;

/** Bras sombre : épaule → coude → main gantée. */
const BrasV: React.FC<{pts: [number, number][]}> = ({pts}) => {
  const d = pts.map((p, i) => `${i ? "L" : "M"} ${p[0]},${p[1]}`).join(" ");
  const [hx, hy] = pts[pts.length - 1];
  return (
    <g>
      <path d={d} stroke={C} strokeWidth={64} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={VENDEUR.manteau} strokeWidth={54} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={hx} cy={hy} r={28} fill={VENDEUR.gant} stroke={C} strokeWidth={TRAIT} />
    </g>
  );
};

/**
 * `sourire` 0..1 : croissant de dents qui s'ouvre. `yeux` 0..1 : intensité des reflets (0 = vu de dos).
 * `pose` : « ballants » ou « tient » (main droite à l'écran avancée, `objet` dessiné dans la main).
 */
export const Vendeur: React.FC<{sourire?: number; yeux?: number; pose?: "ballants" | "tient"; objet?: React.ReactNode; marche?: number}> = ({
  sourire = 0,
  yeux = 0.8,
  pose = "ballants",
  objet,
  marche,
}) => {
  const a = marche === undefined ? 0 : Math.sin(marche * Math.PI * 2);
  const brasD: [number, number][] = pose === "tient" ? [[140, 240], [215, 330], [150, 400]] : [[140, 240], [168 + a * 20, 380], [160 + a * 30, 490]];
  const brasG: [number, number][] = [[-140, 240], [-168 - a * 20, 380], [-160 - a * 30, 490]];
  const w = 18 + 30 * sourire;
  return (
    <g>
      {/* jambes */}
      {[-1, 1].map((s) => {
        const k = s * a * 34;
        const d = `M ${s * 46},460 L ${s * 50 + k},620 L ${s * 52 + k * 1.3},740`;
        return (
          <g key={s}>
            <path d={d} stroke={C} strokeWidth={74} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d={d} stroke={VENDEUR.pantalon} strokeWidth={64} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path
              transform={`translate(${s * 52 + k * 1.3 + s * 12},760)`}
              d="M -58,22 C -60,-6 -36,-26 -4,-26 C 26,-26 56,-8 60,14 L 60,22 Z"
              fill="#0E0E14"
              stroke={C}
              strokeWidth={TRAIT}
              strokeLinejoin="round"
            />
          </g>
        );
      })}
      <BrasV pts={brasG} />
      {pose === "ballants" && <BrasV pts={brasD} />}
      {/* manteau long */}
      <path
        d="M -150,560 L -158,250 C -160,180 -112,148 -60,138 L 60,138 C 112,148 160,180 158,250 L 150,560 Z"
        fill={VENDEUR.manteau}
        stroke={C}
        strokeWidth={TRAIT}
        strokeLinejoin="round"
      />
      <path d="M -150,560 L -158,250 C -160,200 -140,170 -112,156 C -126,260 -126,420 -110,560 Z" fill={VENDEUR.manteauOmbre} />
      <line x1={0} x2={0} y1={150} y2={560} stroke={C} strokeWidth={4} />
      {/* capuche */}
      <path d="M -112,124 C -134,4 -102,-124 0,-128 C 102,-124 134,4 112,124 C 64,156 -64,156 -112,124 Z" fill={VENDEUR.capuche} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      <ellipse cx={0} cy={14} rx={70} ry={86} fill={VENDEUR.visage} />
      {yeux > 0 && (
        <g fill={VENDEUR.yeux} opacity={yeux}>
          {/* les yeux se plissent quand il sourit */}
          <ellipse cx={-25} cy={-6} rx={9} ry={7 - 4 * sourire} />
          <ellipse cx={25} cy={-6} rx={9} ry={7 - 4 * sourire} />
        </g>
      )}
      {sourire > 0.02 && yeux > 0 && (
        <g>
          <path d={`M ${-w},40 Q 0,${44 + 34 * sourire} ${w},40 Q 0,${48 + 12 * sourire} ${-w},40 Z`} fill="#FFFFFF" />
          {[-0.5, 0, 0.5].map((k) => (
            <line key={k} x1={k * w} x2={k * w} y1={44} y2={44 + 20 * sourire} stroke={VENDEUR.visage} strokeWidth={3} />
          ))}
        </g>
      )}
      {pose === "tient" && <BrasV pts={brasD} />}
      {objet && <g transform={`translate(${brasD[2][0]},${brasD[2][1]})`}>{objet}</g>}
    </g>
  );
};
