import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "../theme";

// Réactions exagérées, dessinées sur et autour de la tête (02/11/2026) : ce sont elles qui font
// rire ou s'attacher au héros (gouttes de sueur, larmes, joues, veine, éclats de choc).
export type Effets = {
  sueur?: boolean; // goutte qui glisse sur la tempe
  larmes?: "coule" | "cascade"; // gouttes qui tombent / deux torrents
  joues?: boolean; // rougeur sous les yeux (gêne, fierté, amour)
  veine?: boolean; // veine de colère sur le front
  eclat?: boolean; // traits de choc autour de la tête
};

export type Expression = {
  eyes: "demi" | "rond" | "arc" | "croix" | "geant" | "rire";
  lid?: number; // 0 = ouvert, 1 = presque fermé (yeux « demi »)
  eyeTilt?: number; // degrés, positif = coins intérieurs vers le bas
  browY?: number; // décalage vertical, en fraction du rayon (négatif = levés)
  browTilt?: number; // positif = froncés, négatif = inquiets
  mouth: "trait" | "ovale" | "sourire" | "coin" | "grimace" | "o" | "cri" | "dents";
  look?: { x: number; y: number }; // direction des pupilles, -1..1
  fx?: Effets;
};

export const EXPRESSIONS = {
  neutre: { eyes: "demi", lid: 0.2, eyeTilt: 0, browY: 0, browTilt: 0, mouth: "trait" },
  sournois: { eyes: "demi", lid: 0.55, eyeTilt: 10, browY: 0.04, browTilt: 14, mouth: "coin" },
  choc: { eyes: "rond", browY: -0.12, browTilt: -6, mouth: "ovale", look: { x: 0, y: 0 } },
  inquiet: { eyes: "rond", browY: -0.04, browTilt: -22, mouth: "grimace", look: { x: 0.2, y: 0.2 } },
  joie: { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "sourire" },
  douleur: { eyes: "croix", browY: 0, browTilt: 18, mouth: "grimace" },
  concentre: { eyes: "demi", lid: 0.4, eyeTilt: 6, browY: 0.05, browTilt: 20, mouth: "trait" },
  // réactions exagérées : à placer sur les temps forts (révélation, prix à payer, chute)
  panique: { eyes: "geant", browY: -0.14, browTilt: -20, mouth: "cri", fx: { sueur: true, eclat: true } },
  gene: { eyes: "demi", lid: 0.25, eyeTilt: -6, browY: -0.02, browTilt: -18, mouth: "grimace", look: { x: -0.6, y: 0 }, fx: { sueur: true, joues: true } },
  fouRire: { eyes: "rire", browY: -0.08, browTilt: -8, mouth: "cri", fx: { larmes: "coule" } },
  sanglots: { eyes: "rire", browY: -0.02, browTilt: -26, mouth: "grimace", fx: { larmes: "cascade" } },
  rage: { eyes: "demi", lid: 0.35, eyeTilt: 18, browY: 0.06, browTilt: 28, mouth: "dents", fx: { veine: true } },
  ebahi: { eyes: "geant", browY: -0.16, browTilt: -4, mouth: "o", fx: { eclat: true } },
  fier: { eyes: "arc", browY: -0.06, browTilt: 4, mouth: "coin", fx: { joues: true } },
} satisfies Record<string, Expression>;

export type ExpressionName = keyof typeof EXPRESSIONS;

export const Face: React.FC<{ r: number; expr: Expression; blink?: number }> = ({ r, expr, blink = 0 }) => {
  const fx = r * 0.2; // le visage est décalé vers l'avant (vue de 3/4)
  const ey = -r * 0.02;
  const gap = r * 0.32;
  const sw = r * 0.075;
  const white = C.visage;

  const eye = (side: -1 | 1) => {
    const cx = fx + side * gap;
    const tilt = -side * (expr.eyeTilt ?? 0);
    const w = r * 0.19;
    const tf = `translate(${cx} ${ey}) rotate(${tilt})`;
    if (expr.eyes === "demi" || blink > 0.6) {
      const lid = Math.max(expr.lid ?? 0, blink);
      const h = r * 0.17 * (1 - lid * 0.75);
      return (
        <path transform={tf} d={`M ${-w} 0 L ${w} 0 A ${w} ${h} 0 0 1 ${-w} 0 Z`} fill={white} />
      );
    }
    if (expr.eyes === "rond") {
      const look = expr.look ?? { x: 0, y: 0 };
      return (
        <g transform={tf}>
          <circle r={r * 0.17} fill={white} />
          <circle cx={look.x * r * 0.06} cy={look.y * r * 0.06} r={r * 0.085} fill={C.silhouette} />
        </g>
      );
    }
    if (expr.eyes === "arc") {
      return (
        <path transform={tf} d={`M ${-w} ${r * 0.05} Q 0 ${-r * 0.16} ${w} ${r * 0.05}`}
          stroke={white} strokeWidth={sw} strokeLinecap="round" fill="none" />
      );
    }
    if (expr.eyes === "geant") {
      // yeux écarquillés à pupille minuscule : panique, stupeur
      const look = expr.look ?? { x: 0, y: 0 };
      return (
        <g transform={tf}>
          <ellipse rx={r * 0.24} ry={r * 0.27} fill={white} />
          <circle cx={look.x * r * 0.1} cy={look.y * r * 0.1} r={r * 0.045} fill={C.silhouette} />
        </g>
      );
    }
    if (expr.eyes === "rire") {
      // yeux plissés en ^ ^ (fou rire) ; avec des sourcils inquiets, ce sont des sanglots
      return (
        <path transform={tf} d={`M ${-w} ${r * 0.06} L 0 ${-r * 0.08} L ${w} ${r * 0.06}`}
          stroke={white} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      );
    }
    // croix : > <
    const s = -side;
    return (
      <path transform={tf} d={`M ${-s * w} ${-r * 0.12} L ${s * w * 0.8} 0 L ${-s * w} ${r * 0.12}`}
        stroke={white} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    );
  };

  const brow = (side: -1 | 1) => {
    const cx = fx + side * gap;
    const cy = -r * 0.3 + (expr.browY ?? 0) * r;
    const tilt = -side * (expr.browTilt ?? 0);
    const w = r * 0.2;
    return (
      <line transform={`translate(${cx} ${cy}) rotate(${tilt})`} x1={-w} y1={0} x2={w} y2={0}
        stroke={white} strokeWidth={sw * 1.15} strokeLinecap="round" />
    );
  };

  const mouth = () => {
    const mx = fx;
    const my = r * 0.4;
    const w = r * 0.2;
    const stroke = { stroke: white, strokeWidth: sw, strokeLinecap: "round" as const, fill: "none" };
    switch (expr.mouth) {
      case "trait":
        return <line x1={mx - w} y1={my} x2={mx + w} y2={my} {...stroke} />;
      case "sourire":
        return <path d={`M ${mx - w * 1.1} ${my - r * 0.04} Q ${mx} ${my + r * 0.2} ${mx + w * 1.1} ${my - r * 0.04}`} {...stroke} />;
      case "coin":
        return <path d={`M ${mx - w} ${my + r * 0.02} Q ${mx + w * 0.2} ${my + r * 0.08} ${mx + w * 1.05} ${my - r * 0.08}`} {...stroke} />;
      case "grimace":
        return <path d={`M ${mx - w} ${my} q ${w / 2} ${-r * 0.08} ${w} 0 t ${w} 0`} {...stroke} />;
      case "cri":
        // grande bouche ouverte en D, langue
        return (
          <g>
            <path d={`M ${mx - w * 1.25} ${my - r * 0.06} L ${mx + w * 1.25} ${my - r * 0.06} Q ${mx + w * 1.1} ${my + r * 0.34} ${mx} ${my + r * 0.34} Q ${mx - w * 1.1} ${my + r * 0.34} ${mx - w * 1.25} ${my - r * 0.06} Z`} fill={white} />
            <path d={`M ${mx - w * 0.6} ${my + r * 0.3} Q ${mx} ${my + r * 0.14} ${mx + w * 0.6} ${my + r * 0.3} Z`} fill="#E07A86" />
          </g>
        );
      case "dents":
        // dents serrées : rectangle blanc rayé
        return (
          <g>
            <rect x={mx - w * 1.15} y={my - r * 0.08} width={w * 2.3} height={r * 0.17} rx={r * 0.04} fill={white} />
            {[-0.38, 0, 0.38].map((k) => (
              <line key={k} x1={mx + k * w * 1.6} y1={my - r * 0.08} x2={mx + k * w * 1.6} y2={my + r * 0.09} stroke={C.silhouette} strokeWidth={sw * 0.55} />
            ))}
            <line x1={mx - w * 1.15} y1={my + r * 0.005} x2={mx + w * 1.15} y2={my + r * 0.005} stroke={C.silhouette} strokeWidth={sw * 0.55} />
          </g>
        );
      case "o":
        return <ellipse cx={mx} cy={my} rx={r * 0.06} ry={r * 0.08} fill={white} />;
      case "ovale":
        return (
          <g>
            <ellipse cx={mx} cy={my + r * 0.02} rx={r * 0.12} ry={r * 0.16} fill={white} />
            <ellipse cx={mx} cy={my + r * 0.04} rx={r * 0.06} ry={r * 0.09} fill={C.silhouette} />
          </g>
        );
    }
  };

  return (
    <g>
      {expr.fx?.joues && <Joues r={r} fx={fx} />}
      {eye(-1)}
      {eye(1)}
      {brow(-1)}
      {brow(1)}
      {mouth()}
      {expr.fx && <EffetsTete r={r} fx={fx} gap={gap} effets={expr.fx} />}
    </g>
  );
};

const LARME = "#8FDCF5";

const Joues: React.FC<{ r: number; fx: number }> = ({ r, fx }) => (
  <g fill="#E8728A" opacity={0.85}>
    <ellipse cx={fx - r * 0.42} cy={r * 0.2} rx={r * 0.15} ry={r * 0.07} />
    <ellipse cx={fx + r * 0.42} cy={r * 0.2} rx={r * 0.15} ry={r * 0.07} />
  </g>
);

// Goutte (pointe en haut), centrée sur son ventre ; s = échelle relative au rayon de tête.
const goutte = (x: number, y: number, s: number) =>
  `M ${x} ${y - s * 1.5} C ${x + s * 0.7} ${y - s * 0.3} ${x + s} ${y + s * 0.3} ${x + s} ${y + s * 0.7} A ${s} ${s} 0 0 1 ${x - s} ${y + s * 0.7} C ${x - s} ${y + s * 0.3} ${x - s * 0.7} ${y - s * 0.3} ${x} ${y - s * 1.5} Z`;

// Effets animés par la frame globale (déterministe) : ils bougent même sur un plan fixe.
const EffetsTete: React.FC<{ r: number; fx: number; gap: number; effets: Effets }> = ({ r, fx, gap, effets }) => {
  const f = useCurrentFrame();
  const out: React.ReactNode[] = [];
  if (effets.eclat) {
    const k = 1 + 0.06 * Math.sin(f * 0.9);
    out.push(
      <g key="eclat" stroke={C.visage} strokeWidth={r * 0.06} strokeLinecap="round">
        {[-150, -120, -90, -60, -30, 0, 30].map((a) => {
          const t = (a * Math.PI) / 180;
          return <line key={a} x1={Math.cos(t) * r * 1.22 * k} y1={Math.sin(t) * r * 1.22 * k} x2={Math.cos(t) * r * 1.5 * k} y2={Math.sin(t) * r * 1.5 * k} />;
        })}
      </g>,
    );
  }
  if (effets.sueur) {
    // la goutte naît sur la tempe arrière, glisse, puis repart (cycle de 40 frames)
    const t = (f % 40) / 40;
    const y = -r * 0.55 + t * r * 0.45;
    out.push(
      <g key="sueur" opacity={t < 0.85 ? 1 : (1 - t) / 0.15}>
        <path d={goutte(-r * 0.62, y, r * 0.13)} fill={LARME} stroke={C.silhouette} strokeWidth={r * 0.025} />
        <ellipse cx={-r * 0.65} cy={y + r * 0.04} rx={r * 0.03} ry={r * 0.05} fill="#FFFFFF" opacity={0.8} />
      </g>,
    );
  }
  if (effets.larmes === "coule") {
    [-1, 1].forEach((side) => {
      [0, 1].forEach((i) => {
        const t = ((f + i * 13 + (side > 0 ? 7 : 0)) % 26) / 26;
        out.push(
          <path key={`l${side}${i}`} d={goutte(fx + side * (gap + r * 0.2), r * 0.08 + t * r * 0.7, r * 0.07)}
            fill={LARME} opacity={t < 0.75 ? 0.95 : (1 - t) / 0.25 * 0.95} />,
        );
      });
    });
  }
  if (effets.larmes === "cascade") {
    // deux torrents qui ondulent du coin des yeux jusque sous le menton
    [-1, 1].forEach((side) => {
      const x0 = fx + side * gap;
      const ond = Math.sin(f * 0.5 + side) * r * 0.04;
      out.push(
        <path key={`c${side}`} d={`M ${x0 - r * 0.07} ${r * 0.02} Q ${x0 + side * r * 0.12 + ond} ${r * 0.6} ${x0 + side * r * 0.05} ${r * 1.25} L ${x0 + side * r * 0.25} ${r * 1.25} Q ${x0 + side * r * 0.28 - ond} ${r * 0.6} ${x0 + r * 0.07} ${r * 0.02} Z`}
          fill={LARME} opacity={0.9} />,
      );
      const t = (f % 18) / 18;
      out.push(<circle key={`p${side}`} cx={x0 + side * r * (0.2 + t * 0.25)} cy={r * (1.2 + t * 0.15)} r={r * 0.05 * (1 - t)} fill={LARME} />);
    });
  }
  if (effets.veine) {
    // veine en croix (quatre arcs) sur le front, qui palpite
    const k = 1 + 0.12 * Math.max(0, Math.sin(f * 0.6));
    const cx = fx + r * 0.42;
    const cy = -r * 0.62;
    const e = r * 0.09;
    out.push(
      <g key="veine" transform={`translate(${cx} ${cy}) scale(${k})`} stroke="#E8434B" strokeWidth={r * 0.055} strokeLinecap="round" fill="none">
        <path d={`M ${-e * 2} ${-e * 0.6} Q ${-e * 0.6} ${-e * 0.6} ${-e * 0.6} ${-e * 2}`} />
        <path d={`M ${e * 0.6} ${-e * 2} Q ${e * 0.6} ${-e * 0.6} ${e * 2} ${-e * 0.6}`} />
        <path d={`M ${e * 2} ${e * 0.6} Q ${e * 0.6} ${e * 0.6} ${e * 0.6} ${e * 2}`} />
        <path d={`M ${-e * 0.6} ${e * 2} Q ${-e * 0.6} ${e * 0.6} ${-e * 2} ${e * 0.6}`} />
      </g>,
    );
  }
  return <g>{out}</g>;
};
