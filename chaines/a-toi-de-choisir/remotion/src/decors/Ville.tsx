// Décors de la série zombie « Zone rouge » : la ville à l'aube (ciel, fumées, immeubles, rue),
// la façade de ton immeuble avec ta fenêtre, le lampadaire-sirène, la voiture abandonnée, et le palier.
import React from "react";
import {AUBE, PERSO} from "../lib/theme";
import {TRAIT} from "../persos/parts";

const C = PERSO.contour;

/** Ciel d'aube plein cadre + soleil bas + colonnes de fumée au loin. `fumee` 0..1. */
export const CielAube: React.FC<{h?: number; fumee?: number; t?: number}> = ({h = 1920, fumee = 1, t = 0}) => (
  <g>
    <defs>
      <linearGradient id="cielAube" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={AUBE.cielHaut} />
        <stop offset="0.55" stopColor={AUBE.cielMilieu} />
        <stop offset="1" stopColor={AUBE.cielBas} />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={h} fill="url(#cielAube)" />
    <circle cx={760} cy={h * 0.8} r={90} fill={AUBE.soleil} opacity={0.9} />
    {fumee > 0 &&
      [
        [180, 0.9],
        [880, 0.7],
      ].map(([x, k], i) => (
        <g key={i} opacity={fumee * k * 0.7}>
          {Array.from({length: 6}).map((_, j) => (
            <circle
              key={j}
              cx={x + Math.sin(j * 1.7 + t * 0.6) * 30 + j * 16}
              cy={h * 0.9 - j * 60}
              r={30 + j * 12}
              fill={j % 2 ? AUBE.fumee : AUBE.fumeeClair}
            />
          ))}
        </g>
      ))}
  </g>
);

/** Rangée d'immeubles au loin (silhouettes à fenêtres), sol à `ySol`. */
export const ImmeublesFond: React.FC<{ySol: number}> = ({ySol}) => {
  const blocs = [
    [0, 180, 260],
    [170, 150, 330],
    [310, 200, 220],
    [500, 170, 300],
    [660, 190, 240],
    [840, 240, 350],
  ];
  return (
    <g>
      {blocs.map(([x, w, h], i) => (
        <g key={i}>
          <rect x={x} y={ySol - h} width={w} height={h} fill={i % 2 ? AUBE.toit : AUBE.toitOmbre} />
          {Array.from({length: Math.floor(h / 70)}).map((_, r) =>
            Array.from({length: Math.floor(w / 50)}).map((__, c) => (
              <rect
                key={`${r}-${c}`}
                x={x + 16 + c * 50}
                y={ySol - h + 24 + r * 70}
                width={22}
                height={32}
                fill={(r * 7 + c * 3 + i) % 9 === 0 ? AUBE.fenetreLueur : AUBE.fenetre}
                opacity={0.9}
              />
            )),
          )}
        </g>
      ))}
    </g>
  );
};

/** Rue vue de face : trottoir, chaussée, ligne centrale. Commence à `y` et descend jusqu'en bas. */
export const Rue: React.FC<{y: number; h?: number}> = ({y, h = 1920 - y}) => (
  <g>
    <rect x={0} y={y} width={1080} height={40} fill={AUBE.trottoir} stroke={C} strokeWidth={TRAIT - 1} />
    <rect x={0} y={y + 40} width={1080} height={h - 40} fill={AUBE.rue} />
    {Array.from({length: 6}).map((_, i) => (
      <rect key={i} x={i * 200 + 30} y={y + 40 + (h - 40) * 0.5} width={110} height={12} fill={AUBE.ligne} opacity={0.75} />
    ))}
  </g>
);

/** Voiture abandonnée, portière ouverte, feux de détresse (`clignote` 0/1). Centre au sol. */
export const VoitureAbandonnee: React.FC<{x: number; y: number; s?: number; clignote?: number; couleur?: string}> = ({
  x,
  y,
  s = 1,
  clignote = 1,
  couleur = "#5B7F86",
}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={230} ry={20} fill="#000" opacity={0.25} />
    <path d="M -220,-20 L -210,-80 C -200,-96 -170,-100 -150,-102 L -100,-160 C -90,-170 80,-170 100,-160 L 160,-102 C 190,-98 214,-90 220,-70 L 224,-20 Z" fill={couleur} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <path d="M -86,-150 L 84,-150 L 130,-104 L -128,-104 Z" fill="#2D3550" stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
    <line x1={0} x2={0} y1={-150} y2={-104} stroke={C} strokeWidth={TRAIT - 1} />
    {/* portière ouverte vers nous */}
    <path d="M 20,-104 L 120,-104 L 170,-20 L 60,10 Z" fill={couleur} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" opacity={0.95} />
    {[-150, 150].map((k) => (
      <g key={k}>
        <circle cx={k} cy={-14} r={40} fill="#1F2028" stroke={C} strokeWidth={TRAIT} />
        <circle cx={k} cy={-14} r={16} fill="#8D8799" />
      </g>
    ))}
    {[-212, 214].map((k) => (
      <rect key={k} x={k - 10} y={-72} width={20} height={18} rx={4} fill={clignote ? "#FFB347" : "#7A5A2A"} stroke={C} strokeWidth={3} />
    ))}
  </g>
);

/** Lampadaire avec haut-parleur d'alerte ; `onde` 0..1 = ondes de la sirène qui s'élargissent. */
export const LampadaireSirene: React.FC<{x: number; ySol: number; h?: number; onde?: number}> = ({x, ySol, h = 620, onde = 0}) => (
  <g>
    <rect x={x - 10} y={ySol - h} width={20} height={h} fill="#3A3F52" stroke={C} strokeWidth={TRAIT - 1} />
    <path d={`M ${x},${ySol - h} q 70,-30 110,10`} fill="none" stroke="#3A3F52" strokeWidth={16} strokeLinecap="round" />
    <path d={`M ${x + 90},${ySol - h + 10} l 50,0 l -10,26 l -30,0 Z`} fill="#FFE2A0" stroke={C} strokeWidth={4} />
    {/* haut-parleur */}
    <path d={`M ${x - 10},${ySol - h + 80} l -70,-34 l 0,90 l 70,-34 Z`} fill="#C9CED6" stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
    {onde > 0 &&
      [0, 0.33, 0.66].map((k) => {
        const p = (onde + k) % 1;
        return (
          <path
            key={k}
            d={`M ${x - 90 - p * 120},${ySol - h + 30 - p * 40} q ${-40 - p * 30},${50 + p * 40} 0,${100 + p * 80}`}
            fill="none"
            stroke={AUBE.sirene}
            strokeWidth={10}
            strokeLinecap="round"
            opacity={1 - p}
          />
        );
      })}
  </g>
);

/**
 * Façade de ton immeuble, vue de face, de `y` à `y + h`, avec TA fenêtre ouverte au centre.
 * `dedans` : ce qu'on voit par la fenêtre (Toi en buste, dessiné dans le repère de la fenêtre : origine au centre de l'ouverture).
 */
export const FacadeFenetre: React.FC<{y: number; h: number; dedans?: React.ReactNode; lueur?: boolean}> = ({y, h, dedans, lueur = true}) => {
  const fx = 340;
  const fw = 400;
  const fy = y + 90;
  const fh = 470;
  return (
    <g>
      <rect x={0} y={y} width={1080} height={h} fill={AUBE.facade} stroke={C} strokeWidth={TRAIT} />
      {/* joints de pierre */}
      {Array.from({length: Math.floor(h / 60)}).map((_, i) => (
        <line key={i} x1={0} x2={1080} y1={y + 60 * (i + 1)} y2={y + 60 * (i + 1)} stroke={AUBE.facadeOmbre} strokeWidth={3} opacity={0.6} />
      ))}
      {/* fenêtres voisines, volets fermés */}
      {[60, 820].map((x) => (
        <g key={x}>
          <rect x={x} y={fy + 40} width={200} height={360} fill={AUBE.volet} stroke={C} strokeWidth={TRAIT} />
          {Array.from({length: 10}).map((_, i) => (
            <line key={i} x1={x + 8} x2={x + 192} y1={fy + 70 + i * 32} y2={fy + 70 + i * 32} stroke={C} strokeWidth={3} opacity={0.5} />
          ))}
          <line x1={x + 100} x2={x + 100} y1={fy + 40} y2={fy + 400} stroke={C} strokeWidth={4} />
        </g>
      ))}
      {/* ta fenêtre : intérieur sombre éclairé */}
      <defs>
        <clipPath id="ouverture">
          <rect x={fx} y={fy} width={fw} height={fh} />
        </clipPath>
      </defs>
      <rect x={fx} y={fy} width={fw} height={fh} fill={lueur ? "#4A3A4E" : AUBE.fenetre} />
      {lueur && <rect x={fx} y={fy} width={fw} height={fh} fill={AUBE.fenetreLueur} opacity={0.18} />}
      <g clipPath="url(#ouverture)">
        <g transform={`translate(${fx + fw / 2},${fy + fh / 2})`}>{dedans}</g>
      </g>
      <rect x={fx} y={fy} width={fw} height={fh} fill="none" stroke={C} strokeWidth={TRAIT + 3} />
      {/* volets ouverts de part et d'autre */}
      <rect x={fx - 110} y={fy} width={100} height={fh} fill={AUBE.volet} stroke={C} strokeWidth={TRAIT} />
      <rect x={fx + fw + 10} y={fy} width={100} height={fh} fill={AUBE.volet} stroke={C} strokeWidth={TRAIT} />
      {/* garde-corps en fer forgé */}
      <rect x={fx - 20} y={fy + fh - 110} width={fw + 40} height={14} fill={AUBE.balcon} />
      {Array.from({length: 11}).map((_, i) => (
        <line key={i} x1={fx - 10 + i * 42} x2={fx - 10 + i * 42} y1={fy + fh - 96} y2={fy + fh} stroke={AUBE.balcon} strokeWidth={8} />
      ))}
      <rect x={fx - 40} y={fy + fh} width={fw + 80} height={26} fill={AUBE.facadeOmbre} stroke={C} strokeWidth={TRAIT} />
    </g>
  );
};

/** Le palier vu de l'intérieur de ton appartement : ta porte d'entrée, le judas, le paillasson. Plein cadre. */
export const Entree: React.FC<{coup?: number; lumiereSousPorte?: number}> = ({coup = 0, lumiereSousPorte = 1}) => {
  const dx = coup * 6;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill={AUBE.murInt} />
      {Array.from({length: 10}).map((_, i) => (
        <rect key={i} x={i * 112} y={0} width={56} height={1400} fill={AUBE.murIntOmbre} opacity={0.25} />
      ))}
      <rect x={0} y={1400} width={1080} height={520} fill={AUBE.carrelage} />
      {Array.from({length: 7}).map((_, i) => (
        <line key={i} x1={0} x2={1080} y1={1400 + i * 80} y2={1400 + i * 80} stroke={AUBE.carrelageClair} strokeWidth={4} />
      ))}
      <rect x={0} y={1386} width={1080} height={20} fill={AUBE.porteOmbre} />
      {/* porte (elle tremble quand on frappe) */}
      <g transform={`translate(${dx},0)`}>
        <rect x={280} y={380} width={520} height={1020} fill={AUBE.porte} stroke={C} strokeWidth={TRAIT + 2} />
        <rect x={330} y={440} width={420} height={400} fill="none" stroke={AUBE.porteOmbre} strokeWidth={10} />
        <rect x={330} y={900} width={420} height={440} fill="none" stroke={AUBE.porteOmbre} strokeWidth={10} />
        {/* judas */}
        <circle cx={540} cy={640} r={22} fill="#C9CED6" stroke={C} strokeWidth={TRAIT} />
        <circle cx={540} cy={640} r={9} fill="#2D3550" />
        {/* poignée + verrou */}
        <rect x={700} y={880} width={60} height={22} rx={10} fill="#C9B26A" stroke={C} strokeWidth={4} />
        <circle cx={730} cy={960} r={16} fill="#C9B26A" stroke={C} strokeWidth={4} />
        {/* chaîne de sécurité */}
        <path d="M 790,820 q -40,30 -80,10" fill="none" stroke="#9AA0AE" strokeWidth={8} strokeDasharray="10 6" />
      </g>
      <rect x={260} y={360} width={560} height={30} fill={AUBE.porteOmbre} stroke={C} strokeWidth={TRAIT} />
      {/* lumière du palier sous la porte */}
      {lumiereSousPorte > 0 && <rect x={290} y={1392} width={500} height={10} fill={AUBE.fenetreLueur} opacity={0.8 * lumiereSousPorte} />}
      {/* paillasson */}
      <path d="M 330,1480 L 750,1480 L 790,1560 L 290,1560 Z" fill="#8A6A3C" stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    </g>
  );
};
