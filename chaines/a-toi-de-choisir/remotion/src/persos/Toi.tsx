// « TOI » — le héros de toutes les séries : c'est le spectateur. Jamais nommé à l'oral (« tu »).
// Silhouette reconnaissable en 1 s : bonnet rouge à revers et pompon, gros yeux ovales, blouson vert sapin.
// Visage simple et lisible en petit : ce sont les YEUX et les SOURCILS qui jouent.
import React from "react";
import {PERSO} from "../lib/theme";
import {Bouche, Eclats, Goutte, Oeil, Rougeur, Sourcil, TRAIT, TypeBouche, TypeOeil} from "./parts";

export type ExpressionToi =
  | "neutre"
  | "choque"
  | "emerveille"
  | "inquiet"
  | "panique"
  | "mefiant"
  | "decide"
  | "malin"
  | "soulage"
  | "sidere";

export const EXPRESSIONS_TOI: ExpressionToi[] = [
  "neutre",
  "choque",
  "emerveille",
  "inquiet",
  "panique",
  "mefiant",
  "decide",
  "malin",
  "soulage",
  "sidere",
];

export const NOMS_EXPRESSIONS: Record<ExpressionToi, string> = {
  neutre: "Neutre",
  choque: "Choqué",
  emerveille: "Émerveillé",
  inquiet: "Inquiet",
  panique: "Panique",
  mefiant: "Méfiant",
  decide: "Décidé",
  malin: "Malin",
  soulage: "Soulagé",
  sidere: "Sidéré",
};

type Reglage = {
  oeil: TypeOeil;
  pupille?: [number, number];
  sg: [number, number]; // sourcil gauche à l'écran : [décalage y, angle]
  sd: [number, number];
  bouche: TypeBouche;
  boucheW?: number;
  extras?: ("sueur" | "rougeur" | "eclats" | "etoiles" | "gouttes")[];
};

const R: Record<ExpressionToi, Reglage> = {
  neutre: {oeil: "normal", sg: [0, 0], sd: [0, 0], bouche: "neutre", boucheW: 44},
  choque: {oeil: "grand", sg: [-26, -8], sd: [-26, 8], bouche: "O"},
  emerveille: {oeil: "grand", pupille: [0, -0.3], sg: [-22, -4], sd: [-22, 4], bouche: "rire", boucheW: 50, extras: ["etoiles", "rougeur"]},
  inquiet: {oeil: "normal", pupille: [-0.6, 0], sg: [-14, -22], sd: [-14, 22], bouche: "tremble", boucheW: 50, extras: ["sueur"]},
  panique: {oeil: "point", sg: [-30, -20], sd: [-30, 20], bouche: "cri", boucheW: 40, extras: ["sueur", "gouttes"]},
  mefiant: {oeil: "mi-clos", pupille: [0.8, 0], sg: [10, 14], sd: [-6, -4], bouche: "plat", boucheW: 40},
  decide: {oeil: "plisse", sg: [12, 18], sd: [12, -18], bouche: "neutre", boucheW: 36},
  malin: {oeil: "mi-clos", pupille: [-0.6, 0], sg: [6, 10], sd: [-20, -10], bouche: "coin", boucheW: 50, extras: ["rougeur"]},
  soulage: {oeil: "content", sg: [-10, -10], sd: [-10, 10], bouche: "rire", boucheW: 46},
  sidere: {oeil: "point", sg: [-30, -10], sd: [-30, 10], bouche: "beant", extras: ["eclats"]},
};

// tête : un œuf large, bas du visage plus rond
const TETE = "M -128,-30 C -132,-140 -66,-176 0,-176 C 66,-176 132,-140 128,-30 C 126,86 76,150 0,150 C -76,150 -126,86 -128,-30 Z";
// bonnet : calotte + revers, posé bas sur le front
const CALOTTE = "M -138,-62 C -146,-190 -70,-250 0,-250 C 70,-250 146,-190 138,-62 Z";
const REVERS = "M -146,-92 C -100,-110 100,-110 146,-92 L 150,-40 C 100,-60 -100,-60 -150,-40 Z";

export const TeteToi: React.FC<{expression: ExpressionToi; ouverture?: number; regard?: [number, number]}> = ({
  expression,
  ouverture = 1,
  regard,
}) => {
  const r = R[expression];
  const [px, py] = regard ?? r.pupille ?? [0, 0];
  const ex = r.extras ?? [];
  return (
    <g>
      {/* oreilles */}
      {[-1, 1].map((s) => (
        <ellipse key={s} cx={s * 128} cy={8} rx={20} ry={30} fill={PERSO.peau} stroke={PERSO.contour} strokeWidth={TRAIT} />
      ))}
      <path d={TETE} fill={PERSO.peau} stroke={PERSO.contour} strokeWidth={TRAIT} />
      <path d="M -116,58 C -94,118 -50,142 0,142 C 50,142 94,118 116,58 C 92,108 50,130 0,130 C -50,130 -92,108 -116,58 Z" fill={PERSO.peauOmbre} />
      {/* mèches qui dépassent du bonnet */}
      <path d="M -120,-52 C -110,-20 -92,-30 -84,-48 C -76,-22 -56,-30 -52,-52 Z" fill={PERSO.cheveux} stroke={PERSO.contour} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
      <path d="M 120,-52 C 110,-24 96,-30 92,-50 Z" fill={PERSO.cheveux} stroke={PERSO.contour} strokeWidth={TRAIT - 1} strokeLinejoin="round" />

      {/* bonnet */}
      <circle cx={0} cy={-262} r={34} fill={PERSO.pompon} stroke={PERSO.contour} strokeWidth={TRAIT} />
      <path d="M -14,-286 l 8,12 M 10,-284 l -6,14 M -26,-262 l 12,4 M 22,-258 l -12,2" stroke={PERSO.basketSemelle} strokeWidth={4} strokeLinecap="round" />
      <path d={CALOTTE} fill={PERSO.bonnet} stroke={PERSO.contour} strokeWidth={TRAIT} strokeLinejoin="round" />
      {/* côtes du tricot */}
      {[-90, -54, -18, 18, 54, 90].map((x) => (
        <path key={x} d={`M ${x},-100 Q ${x * 0.92},-180 ${x * 0.6},-232`} stroke={PERSO.bonnetOmbre} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
      ))}
      <path d={REVERS} fill={PERSO.bonnetRevers} stroke={PERSO.contour} strokeWidth={TRAIT} strokeLinejoin="round" />
      {[-120, -80, -40, 0, 40, 80, 120].map((x) => (
        <line key={x} x1={x} x2={x} y1={-96 + Math.abs(x) * 0.02} y2={-56 + Math.abs(x) * 0.08} stroke={PERSO.bonnetOmbre} strokeWidth={4} opacity={0.7} />
      ))}

      {ex.includes("rougeur") && (
        <>
          <Rougeur x={-82} y={52} o={0.6} />
          <Rougeur x={82} y={52} o={0.6} />
        </>
      )}

      {/* yeux : grands ovales, l'arme principale */}
      <Oeil x={-50} y={-4} rx={30} ry={38} type={r.oeil} px={px} py={py} ouverture={ouverture} peau={PERSO.peau} cote={-1} />
      <Oeil x={50} y={-4} rx={30} ry={38} type={r.oeil} px={px} py={py} ouverture={ouverture} peau={PERSO.peau} cote={1} />
      {ex.includes("etoiles") && (
        <g fill="#FFE27A" stroke={PERSO.contour} strokeWidth={2.5}>
          {[-50, 50].map((x) => (
            <path key={x} transform={`translate(${x},-4) scale(0.9)`} d="M 0,-18 L 5,-5 L 18,-5 L 8,3 L 12,17 L 0,9 L -12,17 L -8,3 L -18,-5 L -5,-5 Z" />
          ))}
        </g>
      )}

      {/* sourcils (petits, très mobiles, posés juste sous le revers) */}
      <Sourcil x={-52} y={-60 + r.sg[0] * 0.6} angle={r.sg[1]} couleur={PERSO.sourcil} w={58} h={14} courbe={6} />
      <Sourcil x={52} y={-60 + r.sd[0] * 0.6} angle={r.sd[1]} couleur={PERSO.sourcil} w={58} h={14} courbe={6} />

      {/* nez : un petit bouton */}
      <path d="M -10,44 Q 0,56 12,44" fill="none" stroke={PERSO.contour} strokeWidth={TRAIT - 1} strokeLinecap="round" />

      <Bouche type={r.bouche} y={86} w={r.boucheW ?? 44} />

      {ex.includes("sueur") && <Goutte x={112} y={-30} s={0.9} />}
      {ex.includes("gouttes") && <Goutte x={-118} y={-12} s={0.7} />}
      {ex.includes("eclats") && <Eclats x={0} y={-60} r={170} n={7} angle0={-170} ouverture={160} couleur="#FFF3B0" />}
    </g>
  );
};

/** Buste (tête + blouson), origine au centre du visage. Pour les gros plans et les cartes. */
export const BusteToi: React.FC<{expression: ExpressionToi; ouverture?: number; regard?: [number, number]; inclinaison?: number}> = ({
  expression,
  ouverture,
  regard,
  inclinaison = 0,
}) => (
  <g>
    <path d="M -40,132 L -44,200 L 44,200 L 40,132 Z" fill={PERSO.peauOmbre} stroke={PERSO.contour} strokeWidth={TRAIT} />
    <path d="M -240,520 C -246,330 -186,220 -60,190 L 60,190 C 186,220 246,330 240,520 Z" fill={PERSO.blouson} stroke={PERSO.contour} strokeWidth={TRAIT} strokeLinejoin="round" />
    <path d="M -240,520 C -242,400 -220,320 -170,262 C -190,340 -196,430 -186,520 Z" fill={PERSO.blousonOmbre} />
    <path d="M 240,520 C 242,400 220,320 170,262 C 190,340 196,430 186,520 Z" fill={PERSO.blousonOmbre} />
    {/* t-shirt dans l'ouverture + fermeture éclair */}
    <path d="M -60,190 L 0,250 L 60,190 Z" fill={PERSO.tshirt} stroke={PERSO.contour} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
    <path d="M -64,186 C -40,214 40,214 64,186 L 76,204 C 40,236 -40,236 -76,204 Z" fill={PERSO.blousonClair} stroke={PERSO.contour} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
    <line x1={0} x2={0} y1={250} y2={520} stroke={PERSO.contour} strokeWidth={4} />
    <rect x={-7} y={262} width={14} height={30} rx={4} fill={PERSO.basketSemelle} stroke={PERSO.contour} strokeWidth={3} />
    <g transform={`rotate(${inclinaison})`}>
      <TeteToi expression={expression} ouverture={ouverture} regard={regard} />
    </g>
  </g>
);

export type PoseToi = "ballants" | "telephone" | "sac" | "mains-tete";

/** Bras : épaule → coude → main (coordonnées du corps, origine au centre du visage). */
const Bras: React.FC<{pts: [number, number][]; main?: boolean}> = ({pts, main = true}) => {
  const d = pts.map((p, i) => `${i ? "L" : "M"} ${p[0]},${p[1]}`).join(" ");
  const [hx, hy] = pts[pts.length - 1];
  return (
    <g>
      <path d={d} stroke={PERSO.contour} strokeWidth={62} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={PERSO.blouson} strokeWidth={52} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {main && <circle cx={hx} cy={hy} r={28} fill={PERSO.peau} stroke={PERSO.contour} strokeWidth={TRAIT} />}
    </g>
  );
};

/**
 * « Toi » en pied, origine au centre du visage ; les pieds touchent y = 780 (hauteur totale ≈ 1 070 px à l'échelle 1).
 * `marche` (0..1, cyclique) balance les jambes ; `objet` est dessiné dans la main droite (à l'écran).
 */
export const ToiDebout: React.FC<{
  expression: ExpressionToi;
  pose?: PoseToi;
  marche?: number;
  ouverture?: number;
  regard?: [number, number];
  inclinaison?: number;
  objet?: React.ReactNode;
}> = ({expression, pose = "ballants", marche, ouverture, regard, inclinaison = 0, objet}) => {
  const a = marche === undefined ? 0 : Math.sin(marche * Math.PI * 2);
  const jambe = (s: number) => {
    const k = s * a * 38;
    return (
      <g key={s}>
        <path
          d={`M ${s * 48},420 L ${s * 54 + k},610 L ${s * 56 + k * 1.3},730`}
          stroke={PERSO.contour}
          strokeWidth={76}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path d={`M ${s * 48},420 L ${s * 54 + k},610 L ${s * 56 + k * 1.3},730`} stroke={PERSO.jean} strokeWidth={66} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {/* basket */}
        <path
          transform={`translate(${s * 56 + k * 1.3 + s * 14},752)`}
          d="M -62,28 C -66,-6 -40,-30 -6,-30 C 28,-30 60,-8 66,16 L 66,28 Z"
          fill={PERSO.basket}
          stroke={PERSO.contour}
          strokeWidth={TRAIT}
          strokeLinejoin="round"
        />
        <rect x={s * 56 + k * 1.3 + s * 14 - 64} y={772} width={130} height={10} rx={5} fill={PERSO.basketSemelle} stroke={PERSO.contour} strokeWidth={3} />
      </g>
    );
  };
  // bras : [gauche à l'écran, droite à l'écran]
  const bras: Record<PoseToi, [[number, number][], [number, number][]]> = {
    ballants: [
      [[-150, 250], [-176 - a * 20, 380], [-170 - a * 30, 480]],
      [[150, 250], [176 + a * 20, 380], [170 + a * 30, 480]],
    ],
    telephone: [
      [[-150, 250], [-176, 380], [-166, 480]],
      [[150, 250], [196, 340], [96, 300]],
    ],
    sac: [
      [[-150, 250], [-176, 380], [-170, 480]],
      [[150, 250], [190, 380], [206, 500]],
    ],
    "mains-tete": [
      [[-150, 250], [-250, 120], [-140, -40]],
      [[150, 250], [250, 120], [140, -40]],
    ],
  };
  const [bg, bd] = bras[pose];
  const devant = pose === "telephone" || pose === "mains-tete";
  return (
    <g>
      {[-1, 1].map(jambe)}
      {/* bassin : relie les deux jambes sous le blouson */}
      <path d="M -88,420 L 88,420 L 92,500 C 60,520 28,520 0,500 C -28,520 -60,520 -92,500 Z" fill={PERSO.jean} stroke={PERSO.contour} strokeWidth={TRAIT} strokeLinejoin="round" />
      <line x1={0} x2={0} y1={440} y2={500} stroke={PERSO.jeanOmbre} strokeWidth={5} />
      {!devant && <Bras pts={bg} />}
      {!devant && <Bras pts={bd} />}
      {/* corps : blouson court, ceinture du jean visible */}
      <path d="M -70,400 L 70,400 L 80,450 L -80,450 Z" fill={PERSO.jean} stroke={PERSO.contour} strokeWidth={TRAIT} />
      <path d="M -36,130 L -40,196 L 40,196 L 36,130 Z" fill={PERSO.peauOmbre} stroke={PERSO.contour} strokeWidth={TRAIT} />
      <path d="M -160,250 C -166,210 -110,186 -56,180 L 56,180 C 110,186 166,210 160,250 L 130,430 L -130,430 Z" fill={PERSO.blouson} stroke={PERSO.contour} strokeWidth={TRAIT} strokeLinejoin="round" />
      <path d="M -130,430 L 130,430 L 134,410 L -134,410 Z" fill={PERSO.blousonClair} stroke={PERSO.contour} strokeWidth={TRAIT - 1} />
      <path d="M -56,180 L 0,236 L 56,180 Z" fill={PERSO.tshirt} stroke={PERSO.contour} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
      <line x1={0} x2={0} y1={236} y2={410} stroke={PERSO.contour} strokeWidth={4} />
      <path d="M -150,250 C -150,300 -140,380 -130,420" stroke={PERSO.blousonOmbre} strokeWidth={14} fill="none" strokeLinecap="round" />
      {devant && <Bras pts={bg} main={pose !== "mains-tete"} />}
      {devant && <Bras pts={bd} main={pose !== "mains-tete"} />}
      <g transform={`rotate(${inclinaison})`}>
        <TeteToi expression={expression} ouverture={ouverture} regard={regard} />
      </g>
      {pose === "mains-tete" &&
        [-1, 1].map((s) => <circle key={s} cx={s * 140} cy={-40} r={28} fill={PERSO.peau} stroke={PERSO.contour} strokeWidth={TRAIT} />)}
      {objet && <g transform={`translate(${bd[2][0]},${bd[2][1]})`}>{objet}</g>}
    </g>
  );
};
