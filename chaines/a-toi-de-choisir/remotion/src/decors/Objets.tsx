// Objets récurrents de la série « le sac » : billets, liasses, sac de sport, téléphone.
// Billets en euros SIMPLIFIÉS (couleur dominante + chiffre), jamais une reproduction d'un vrai billet.
import React from "react";
import {BILLET, MARQUE, PERSO, POLICE} from "../lib/theme";
import {TRAIT} from "../persos/parts";

type Coupure = 20 | 50 | 100;
const COUL: Record<Coupure, [string, string]> = {
  20: [BILLET.b20, BILLET.b20Fonce],
  50: [BILLET.b50, BILLET.b50Fonce],
  100: [BILLET.b100, BILLET.b100Fonce],
};

/** Un billet à plat, centré, 220×116 à l'échelle 1. */
export const Billet: React.FC<{coupure?: Coupure; angle?: number; x?: number; y?: number; s?: number}> = ({coupure = 50, angle = 0, x = 0, y = 0, s = 1}) => {
  const [c, f] = COUL[coupure];
  return (
    <g transform={`translate(${x},${y}) rotate(${angle}) scale(${s})`}>
      <rect x={-110} y={-58} width={220} height={116} rx={8} fill={c} stroke={PERSO.contour} strokeWidth={TRAIT - 1} />
      <rect x={-96} y={-44} width={192} height={88} rx={4} fill="none" stroke={f} strokeWidth={4} />
      {/* fenêtre / arche stylisée, sans motif réel */}
      <path d="M -10,36 L -10,-6 Q 22,-40 54,-6 L 54,36 Z" fill={f} opacity={0.55} />
      <circle cx={-62} cy={0} r={22} fill="none" stroke={f} strokeWidth={4} />
      <text x={-86} y={-16} fontFamily={POLICE} fontWeight={900} fontSize={30} fill={f}>
        {coupure}
      </text>
      <text x={64} y={40} fontFamily={POLICE} fontWeight={900} fontSize={22} fill={f}>
        €
      </text>
    </g>
  );
};

/** Liasse vue de 3/4 : pile de billets + bande papier. `h` = épaisseur en px. */
export const Liasse: React.FC<{coupure?: Coupure; x?: number; y?: number; s?: number; angle?: number; h?: number}> = ({
  coupure = 50,
  x = 0,
  y = 0,
  s = 1,
  angle = 0,
  h = 30,
}) => {
  const [c, f] = COUL[coupure];
  return (
    <g transform={`translate(${x},${y}) rotate(${angle}) scale(${s})`}>
      {/* tranche */}
      <path d={`M -110,-30 L 110,-30 L 110,${-30 + h} L -110,${-30 + h} Z`} fill={f} stroke={PERSO.contour} strokeWidth={TRAIT - 1} />
      {Array.from({length: Math.floor(h / 7)}).map((_, i) => (
        <line key={i} x1={-108} x2={108} y1={-30 + 6 + i * 7} y2={-30 + 6 + i * 7} stroke={c} strokeWidth={2} opacity={0.8} />
      ))}
      {/* dessus (billet en perspective) */}
      <path d="M -110,-30 L 110,-30 L 90,-86 L -90,-86 Z" fill={c} stroke={PERSO.contour} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
      <path d="M -70,-40 L 70,-40 L 58,-76 L -58,-76 Z" fill="none" stroke={f} strokeWidth={3} />
      <text x={-62} y={-50} fontFamily={POLICE} fontWeight={900} fontSize={22} fill={f}>
        {coupure}
      </text>
      {/* bande papier */}
      <path d={`M -22,-86 L 22,-86 L 30,-30 L 30,${-30 + h} L -30,${-30 + h} L -30,-30 Z`} fill={BILLET.bande} stroke={PERSO.contour} strokeWidth={TRAIT - 2} strokeLinejoin="round" />
    </g>
  );
};

/** Sac de sport noir, ouvert ou fermé, plein de liasses. Centre = milieu du sac ; ≈ 560×300 à l'échelle 1. */
export const Sac: React.FC<{ouvert?: boolean; x?: number; y?: number; s?: number; plein?: number}> = ({ouvert = true, x = 0, y = 0, s = 1, plein = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {/* ombre au sol */}
    <ellipse cx={0} cy={160} rx={300} ry={30} fill="#000" opacity={0.3} />
    {/* anses */}
    <path d="M -150,-70 C -150,-200 150,-200 150,-70" fill="none" stroke={PERSO.contour} strokeWidth={34} strokeLinecap="round" />
    <path d="M -150,-70 C -150,-200 150,-200 150,-70" fill="none" stroke={BILLET.sacClair} strokeWidth={22} strokeLinecap="round" />
    {/* corps */}
    <path d="M -280,-40 C -300,60 -280,150 -240,160 L 240,160 C 280,150 300,60 280,-40 C 200,-80 -200,-80 -280,-40 Z" fill={BILLET.sac} stroke={PERSO.contour} strokeWidth={TRAIT} strokeLinejoin="round" />
    <path d="M -280,-40 C -300,60 -280,150 -240,160 L -200,160 C -240,120 -250,40 -236,-50 Z" fill={BILLET.sacOmbre} />
    {/* bouts ronds */}
    {[-1, 1].map((k) => (
      <ellipse key={k} cx={k * 262} cy={60} rx={34} ry={92} fill={BILLET.sacClair} stroke={PERSO.contour} strokeWidth={TRAIT} />
    ))}
    {ouvert ? (
      <g>
        {/* ouverture : liasses qui débordent */}
        <path d="M -230,-52 C -150,-110 150,-110 230,-52 C 150,-20 -150,-20 -230,-52 Z" fill={BILLET.sacOmbre} stroke={PERSO.contour} strokeWidth={TRAIT} />
        {plein > 0 &&
          [
            [-150, -40, -6],
            [-60, -52, 4],
            [30, -54, -3],
            [120, -44, 7],
            [-100, -76, 2],
            [0, -84, -5],
            [90, -74, 3],
          ]
            .slice(0, Math.max(1, Math.round(7 * plein)))
            .map(([lx, ly, la], i) => <Liasse key={i} x={lx} y={ly + 30} angle={la} s={0.62} h={24} />)}
        {/* fermeture ouverte */}
        <path d="M -230,-52 C -150,-20 150,-20 230,-52" fill="none" stroke={BILLET.zip} strokeWidth={6} strokeDasharray="10 8" />
      </g>
    ) : (
      <path d="M -240,-56 C -150,-90 150,-90 240,-56" fill="none" stroke={BILLET.zip} strokeWidth={7} strokeDasharray="10 8" />
    )}
  </g>
);

/** Téléphone tenu (écran vers nous) avec une notification. Centre = centre du téléphone, 150×300. */
export const Telephone: React.FC<{x?: number; y?: number; s?: number; angle?: number; notif?: string; expediteur?: string; allume?: number}> = ({
  x = 0,
  y = 0,
  s = 1,
  angle = 0,
  notif,
  expediteur = "Numéro inconnu",
  allume = 1,
}) => (
  <g transform={`translate(${x},${y}) rotate(${angle}) scale(${s})`}>
    <rect x={-75} y={-150} width={150} height={300} rx={22} fill={MARQUE.encre} stroke={PERSO.contour} strokeWidth={TRAIT} />
    <rect x={-64} y={-136} width={128} height={272} rx={14} fill={allume > 0 ? "#2B3A66" : "#0D0D14"} />
    {allume > 0 && notif && (
      <g opacity={allume}>
        <rect x={-58} y={-110} width={116} height={78} rx={12} fill={MARQUE.papier} />
        <text x={-48} y={-90} fontFamily={POLICE} fontWeight={800} fontSize={13} fill={MARQUE.alerteFonce}>
          {expediteur}
        </text>
        <text x={-48} y={-70} fontFamily={POLICE} fontWeight={600} fontSize={13} fill={MARQUE.encre}>
          {notif.slice(0, 18)}
        </text>
        <text x={-48} y={-52} fontFamily={POLICE} fontWeight={600} fontSize={13} fill={MARQUE.encre}>
          {notif.slice(18, 36)}
        </text>
      </g>
    )}
  </g>
);
