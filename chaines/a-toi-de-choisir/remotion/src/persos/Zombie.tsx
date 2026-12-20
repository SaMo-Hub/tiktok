// ZOMBIES de la série « Zone rouge » : comiques, jamais gores (pas de sang, pas de plaie, pas de chair).
// Peau vert-de-gris, cernes, un œil plus grand que l'autre, bouche qui pend, vêtements effilochés.
// Origine au centre du visage ; pieds à y = 780 (mêmes proportions que « Toi », pour les mettre ensemble).
import React from "react";
import {PERSO, ZOMBIE} from "../lib/theme";
import {TRAIT} from "./parts";

export type VarianteZombie = "bureau" | "jogging";
export type HumeurZombie = "affame" | "perdu" | "renifle";

const C = PERSO.contour;

export const TeteZombie: React.FC<{variante?: VarianteZombie; humeur?: HumeurZombie; bouche?: number}> = ({
  variante = "bureau",
  humeur = "affame",
  bouche = 1,
}) => {
  const ouvert = 18 + 34 * bouche;
  return (
    <g>
      {[-1, 1].map((s) => (
        <ellipse key={s} cx={s * 124} cy={14} rx={18} ry={28} fill={ZOMBIE.peau} stroke={C} strokeWidth={TRAIT} />
      ))}
      {/* crâne un peu cabossé */}
      <path
        d="M -124,-20 C -132,-130 -70,-170 -6,-168 C 40,-176 128,-140 124,-26 C 122,90 72,150 0,150 C -74,150 -122,88 -124,-20 Z"
        fill={ZOMBIE.peau}
        stroke={C}
        strokeWidth={TRAIT}
      />
      <path d="M -112,62 C -90,120 -48,142 0,142 C 50,142 92,118 112,62 C 90,108 50,130 0,130 C -50,130 -90,108 -112,62 Z" fill={ZOMBIE.peauOmbre} />
      {/* cheveux en bataille */}
      {variante === "bureau" ? (
        <path d="M -120,-60 C -124,-150 -50,-186 10,-178 C 80,-176 128,-136 122,-60 C 104,-96 80,-110 60,-100 L 40,-140 L 20,-104 C -10,-120 -40,-112 -60,-96 L -80,-130 L -88,-90 C -100,-86 -112,-76 -120,-60 Z" fill={ZOMBIE.cheveux} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
      ) : (
        // capuche du jogging, rabattue en arrière
        <path d="M -150,40 C -170,-120 -90,-200 0,-200 C 90,-200 170,-120 150,40 L 124,30 C 130,-90 70,-160 0,-160 C -70,-160 -130,-90 -124,30 Z" fill={ZOMBIE.jogging} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      )}
      {/* cernes */}
      <ellipse cx={-50} cy={18} rx={36} ry={14} fill={ZOMBIE.cerne} opacity={0.55} />
      <ellipse cx={52} cy={18} rx={30} ry={12} fill={ZOMBIE.cerne} opacity={0.55} />
      {/* yeux dépareillés : le gauche énorme, le droit mi-clos */}
      <ellipse cx={-50} cy={-8} rx={34} ry={36} fill={ZOMBIE.oeil} stroke={C} strokeWidth={TRAIT - 1} />
      <circle cx={humeur === "perdu" ? -60 : -44} cy={humeur === "renifle" ? -18 : -4} r={7} fill={C} />
      <ellipse cx={52} cy={-4} rx={24} ry={22} fill={ZOMBIE.oeil} stroke={C} strokeWidth={TRAIT - 1} />
      <path d="M 26,-8 L 78,-14 L 78,-28 C 60,-30 40,-30 26,-22 Z" fill={ZOMBIE.peau} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
      <circle cx={humeur === "perdu" ? 62 : 48} cy={2} r={5} fill={C} />
      {/* nez qui renifle */}
      {humeur === "renifle" ? (
        <g stroke={C} strokeWidth={4} strokeLinecap="round" fill="none">
          <path d="M -8,42 Q 2,54 14,42" />
          <path d="M -30,30 l -16,-8 M -30,44 l -18,0" />
          <path d="M 34,30 l 16,-8 M 34,44 l 18,0" />
        </g>
      ) : (
        <path d="M -8,42 Q 2,54 14,42" fill="none" stroke={C} strokeWidth={TRAIT - 1} strokeLinecap="round" />
      )}
      {/* bouche qui pend, de travers, trois dents carrées */}
      <path d={`M -40,80 Q 0,${70} 44,74 Q 40,${74 + ouvert} 4,${80 + ouvert} Q -34,${78 + ouvert} -40,80 Z`} fill="#4A2A35" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      <rect x={-22} y={76} width={14} height={16} rx={3} fill="#F2EBCF" stroke={C} strokeWidth={2.5} />
      <rect x={10} y={74} width={14} height={14} rx={3} fill="#F2EBCF" stroke={C} strokeWidth={2.5} />
      {bouche > 0.5 && <ellipse cx={8} cy={70 + ouvert} rx={16} ry={8} fill="#B85C78" />}
      {/* sparadrap sur la joue : le seul « bobo », dessiné propre */}
      <g transform="translate(-92,56) rotate(-24)">
        <rect x={-26} y={-9} width={52} height={18} rx={6} fill="#E8C9A0" stroke={C} strokeWidth={2.5} />
        <rect x={-8} y={-6} width={16} height={12} rx={2} fill="#D6B48A" />
      </g>
    </g>
  );
};

/** Bras tendu vers l'avant (zombie classique) : épaule → main, avec une manche effilochée. */
const BrasTendu: React.FC<{de: [number, number]; a: [number, number]; manche: string}> = ({de, a, manche}) => (
  <g>
    <line x1={de[0]} y1={de[1]} x2={a[0]} y2={a[1]} stroke={C} strokeWidth={58} strokeLinecap="round" />
    <line x1={de[0]} y1={de[1]} x2={a[0]} y2={a[1]} stroke={manche} strokeWidth={48} strokeLinecap="round" />
    <circle cx={a[0]} cy={a[1]} r={26} fill={ZOMBIE.peau} stroke={C} strokeWidth={TRAIT} />
    {/* doigts pendants */}
    {[-12, 0, 12].map((k) => (
      <line key={k} x1={a[0] + k} y1={a[1] + 16} x2={a[0] + k} y2={a[1] + 38} stroke={C} strokeWidth={14} strokeLinecap="round" />
    ))}
    {[-12, 0, 12].map((k) => (
      <line key={`p${k}`} x1={a[0] + k} y1={a[1] + 16} x2={a[0] + k} y2={a[1] + 36} stroke={ZOMBIE.peau} strokeWidth={8} strokeLinecap="round" />
    ))}
  </g>
);

/** Zombie en pied, de face, bras tendus. `marche` 0..1 cyclique (démarche traînante), `penche` en degrés. */
export const Zombie: React.FC<{
  variante?: VarianteZombie;
  humeur?: HumeurZombie;
  marche?: number;
  penche?: number;
  bouche?: number;
}> = ({variante = "bureau", humeur = "affame", marche = 0, penche = -8, bouche = 1}) => {
  const a = Math.sin(marche * Math.PI * 2);
  const haut = variante === "bureau" ? ZOMBIE.chemise : ZOMBIE.jogging;
  const hautOmbre = variante === "bureau" ? ZOMBIE.chemiseOmbre : ZOMBIE.joggingOmbre;
  const bas = variante === "bureau" ? ZOMBIE.pantalon : ZOMBIE.jogging;
  const jambe = (s: number) => {
    const k = s * a * 26;
    const pied = s === 1 ? 10 : 0; // le pied droit traîne, un peu plus bas
    return (
      <g key={s}>
        <path d={`M ${s * 46},420 L ${s * 58 + k},610 L ${s * 62 + k * 1.2},${730 + pied}`} stroke={C} strokeWidth={74} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M ${s * 46},420 L ${s * 58 + k},610 L ${s * 62 + k * 1.2},${730 + pied}`} stroke={bas} strokeWidth={64} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path
          transform={`translate(${s * 62 + k * 1.2 + s * 12},${754 + pied}) rotate(${s * 10})`}
          d="M -58,26 C -62,-6 -36,-26 -4,-26 C 28,-26 56,-6 62,16 L 62,26 Z"
          fill={ZOMBIE.basket}
          stroke={C}
          strokeWidth={TRAIT}
          strokeLinejoin="round"
        />
      </g>
    );
  };
  return (
    <g>
      {[-1, 1].map(jambe)}
      <path d="M -86,420 L 86,420 L 90,500 C 60,520 28,520 0,500 C -28,520 -60,520 -90,500 Z" fill={bas} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      {/* torse + ourlet effiloché */}
      <path d="M -150,250 C -156,206 -104,184 -54,178 L 54,178 C 104,184 156,206 150,250 L 130,436 L -130,436 Z" fill={haut} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      <path d={`M -128,430 ${Array.from({length: 9}).map((_, i) => `L ${-128 + i * 32 + 16},${448 + (i % 2) * 14} L ${-128 + (i + 1) * 32},432`).join(" ")} Z`} fill={haut} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
      <path d="M -150,250 C -150,300 -142,380 -132,430" stroke={hautOmbre} strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M -34,130 L -38,192 L 38,192 L 34,130 Z" fill={ZOMBIE.peauOmbre} stroke={C} strokeWidth={TRAIT} />
      {variante === "bureau" ? (
        <g>
          {/* col ouvert et cravate de travers */}
          <path d="M -54,178 L 0,224 L 54,178 L 40,210 L 0,236 L -40,210 Z" fill={ZOMBIE.chemise} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
          <path d="M -4,226 L 14,226 L 30,330 L 10,356 L -6,330 Z" fill={ZOMBIE.cravate} stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" transform="rotate(12,4,226)" />
          <circle cx={-40} cy={300} r={5} fill={C} />
          <circle cx={-40} cy={360} r={5} fill={C} />
        </g>
      ) : (
        <g>
          <line x1={0} x2={0} y1={196} y2={430} stroke={C} strokeWidth={4} />
          <path d="M -70,330 L 70,330 L 74,400 L -74,400 Z" fill={ZOMBIE.joggingOmbre} stroke={C} strokeWidth={TRAIT - 1} />
          <path d="M -20,190 L -26,260 M 20,190 L 26,262" stroke={ZOMBIE.chemise} strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
      <BrasTendu de={[-136, 244]} a={[-262 + a * 10, 190]} manche={haut} />
      <BrasTendu de={[136, 244]} a={[258 - a * 10, 214]} manche={haut} />
      <g transform={`rotate(${penche}) translate(0,${6 * Math.abs(a)})`}>
        <TeteZombie variante={variante} humeur={humeur} bouche={bouche} />
      </g>
    </g>
  );
};
