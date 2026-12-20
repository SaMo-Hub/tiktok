// Ton immeuble en coupe (« Zone rouge ») : cinq niveaux vus comme une maison de poupée, du RDC au 4ᵉ,
// + le placard plein du voisin du 3ᵉ et l'évier de ta cuisine. Aucun gore : ce qui vit au 3ᵉ reste dans le noir.
import React from "react";
import {AUBE, KIT, MARQUE, PERSO, POLICE} from "../lib/theme";
import {TRAIT} from "../persos/parts";
import {Bouteille, Conserve} from "./Kit";

const C = PERSO.contour;

/** Géométrie de la coupe : x 110 → 970, étages de 210 px, du 4ᵉ (haut 480) au RDC (bas 1530). */
export const COUPE = {x0: 110, w: 860, h: 210, haut4: 480} as const;
/** Haut de l'étage n (0 = RDC, 4 = 4ᵉ). */
export const hautEtage = (n: number) => COUPE.haut4 + (4 - n) * COUPE.h;
const NOMS = ["RDC", "1ᵉʳ", "2ᵉ", "3ᵉ", "4ᵉ"];

/**
 * `contenu[n]` : ce qu'il y a dans l'étage n, dessiné dans le repère de l'étage (0..860 × 0..210, sol à y = 210).
 * `surligne` : étage cerclé de rouge ; `noir[n]` 0..1 : étage plongé dans le noir.
 */
export const ImmeubleCoupe: React.FC<{contenu?: Record<number, React.ReactNode>; surligne?: number; noir?: Record<number, number>; surligneK?: number}> = ({
  contenu = {},
  surligne,
  noir = {},
  surligneK = 1,
}) => {
  const {x0, w, h} = COUPE;
  return (
    <g>
      {/* toit */}
      <path d={`M ${x0 - 30},${hautEtage(4)} L ${x0 + 60},${hautEtage(4) - 90} L ${x0 + w - 60},${hautEtage(4) - 90} L ${x0 + w + 30},${hautEtage(4)} Z`} fill={AUBE.toit} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4].map((n) => {
        const y = hautEtage(n);
        return (
          <g key={n}>
            <rect x={x0} y={y} width={w} height={h} fill={n % 2 ? AUBE.murInt : "#BFAE93"} />
            {/* papier peint discret */}
            {Array.from({length: 8}).map((_, i) => (
              <rect key={i} x={x0 + 20 + i * 108} y={y} width={40} height={h - 16} fill={AUBE.murIntOmbre} opacity={0.18} />
            ))}
            <g transform={`translate(${x0},${y})`}>{contenu[n]}</g>
            {(noir[n] ?? 0) > 0 && <rect x={x0} y={y} width={w} height={h} fill="#0B0B12" opacity={0.88 * (noir[n] ?? 0)} />}
            {/* dalle */}
            <rect x={x0 - 14} y={y + h - 14} width={w + 28} height={18} fill={AUBE.carrelage} stroke={C} strokeWidth={TRAIT - 1} />
            <text x={x0 - 24} y={y + h / 2 + 12} textAnchor="end" fontFamily={POLICE} fontWeight={900} fontSize={34} fill={MARQUE.papier} stroke={MARQUE.encre} strokeWidth={8} paintOrder="stroke">
              {NOMS[n]}
            </text>
          </g>
        );
      })}
      {/* murs porteurs et cage d'escalier (à droite) */}
      <rect x={x0} y={hautEtage(4)} width={w} height={5 * h} fill="none" stroke={C} strokeWidth={TRAIT + 3} />
      <rect x={x0 + w - 150} y={hautEtage(4)} width={150} height={5 * h} fill="#8F8070" opacity={0.55} stroke={C} strokeWidth={TRAIT} />
      {[0, 1, 2, 3, 4].map((n) => (
        <path key={n} d={`M ${x0 + w - 140},${hautEtage(n) + h - 14} ${Array.from({length: 6}).map((_, i) => `L ${x0 + w - 140 + i * 22},${hautEtage(n) + h - 14 - i * 32} L ${x0 + w - 118 + i * 22},${hautEtage(n) + h - 14 - i * 32}`).join(" ")}`} fill="none" stroke={C} strokeWidth={5} />
      ))}
      {surligne !== undefined && (
        <rect
          x={x0 - 8}
          y={hautEtage(surligne) - 8}
          width={w + 16}
          height={h + 4}
          rx={14}
          fill="none"
          stroke={MARQUE.alerte}
          strokeWidth={10}
          strokeDasharray="26 14"
          opacity={surligneK}
        />
      )}
    </g>
  );
};

/** Placard plein du voisin du 3ᵉ : packs d'eau et conserves, porte ouverte. Centré, ≈ 520 × 620 à l'échelle 1. */
export const PlacardPlein: React.FC<{k?: number; lueur?: number}> = ({k = 1, lueur = 1}) => (
  <g>
    {lueur > 0 && <ellipse cx={0} cy={0} rx={420} ry={460} fill="#FFE9A8" opacity={0.25 * lueur} />}
    <rect x={-260} y={-310} width={520} height={620} fill="#E9DFCC" stroke={C} strokeWidth={TRAIT + 2} />
    {[-110, 90].map((y) => (
      <rect key={y} x={-250} y={y} width={500} height={16} fill="#B9A98E" stroke={C} strokeWidth={4} />
    ))}
    {/* étage du haut : packs d'eau */}
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={`b${i}`} opacity={k} transform={`translate(${-200 + i * 100},${-170 + (1 - k) * 30})`}>
        <Bouteille s={0.55} />
      </g>
    ))}
    <rect x={-250} y={-150} width={500} height={34} fill={KIT.eau} opacity={0.35} />
    {/* milieu : conserves */}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <g key={`c${i}`} opacity={k} transform={`translate(${-210 + i * 84},${40 + (1 - k) * 30})`}>
        <Conserve s={0.62} />
      </g>
    ))}
    {/* bas : packs sous film */}
    {[0, 1].map((i) => (
      <g key={`p${i}`} opacity={k} transform={`translate(${-120 + i * 240},${230})`}>
        <rect x={-100} y={-60} width={200} height={120} rx={10} fill={KIT.eau} stroke={C} strokeWidth={TRAIT} />
        {[0, 1, 2, 3].map((j) => (
          <rect key={j} x={-90 + j * 48} y={-70} width={36} height={20} rx={4} fill={KIT.bouchon} stroke={C} strokeWidth={3} />
        ))}
        <rect x={-100} y={-12} width={200} height={34} fill="#F2EEE6" stroke={C} strokeWidth={3} />
        <text x={0} y={14} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={24} fill={KIT.eauFonce}>
          6 × 1,5 L
        </text>
      </g>
    ))}
    {/* porte ouverte */}
    <path d="M 260,-310 L 360,-280 L 360,290 L 260,310 Z" fill="#CDBE9F" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
  </g>
);

/** Évier et robinet de ta cuisine. `ouvert` 0..1 tourne la poignée ; `tousse` 0..1 secoue le bec. Centré sur le bec. */
export const Evier: React.FC<{ouvert?: number; tousse?: number}> = ({ouvert = 0, tousse = 0}) => (
  <g>
    {/* crédence carrelée */}
    <rect x={-540} y={-520} width={1080} height={640} fill="#DCE3E6" />
    {Array.from({length: 9}).map((_, i) => (
      <line key={`v${i}`} x1={-540 + i * 135} x2={-540 + i * 135} y1={-520} y2={120} stroke="#B8C3C8" strokeWidth={4} />
    ))}
    {Array.from({length: 5}).map((_, i) => (
      <line key={`h${i}`} x1={-540} x2={540} y1={-520 + i * 135} y2={-520 + i * 135} stroke="#B8C3C8" strokeWidth={4} />
    ))}
    {/* plan de travail + cuve */}
    <rect x={-540} y={120} width={1080} height={70} fill="#8A6A4A" stroke={C} strokeWidth={TRAIT} />
    <path d="M -300,150 L 300,150 L 270,420 L -270,420 Z" fill="#B9C0C8" stroke={C} strokeWidth={TRAIT + 1} strokeLinejoin="round" />
    <path d="M -270,170 L 270,170 L 248,400 L -248,400 Z" fill="#9EA6AF" />
    <ellipse cx={0} cy={380} rx={30} ry={10} fill="#5D6470" stroke={C} strokeWidth={3} />
    <rect x={-540} y={190} width={1080} height={500} fill="#6B4E36" />
    {/* robinet col de cygne */}
    <g transform={`translate(${tousse * 6 * Math.sin(tousse * 40)},0)`}>
      <rect x={-30} y={70} width={60} height={60} rx={8} fill="#C9CED6" stroke={C} strokeWidth={TRAIT} />
      <path d="M 0,70 L 0,-200 C 0,-300 -160,-300 -160,-200 L -160,-150" fill="none" stroke={C} strokeWidth={46} strokeLinecap="round" />
      <path d="M 0,70 L 0,-200 C 0,-300 -160,-300 -160,-200 L -160,-150" fill="none" stroke="#C9CED6" strokeWidth={34} strokeLinecap="round" />
      <path d="M 0,70 L 0,-200" stroke="#FFFFFF" strokeWidth={8} opacity={0.5} />
      {/* poignée */}
      <g transform={`translate(70,60) rotate(${-50 * ouvert})`}>
        <rect x={-10} y={-90} width={20} height={90} rx={10} fill="#C9CED6" stroke={C} strokeWidth={TRAIT} />
      </g>
    </g>
  </g>
);
