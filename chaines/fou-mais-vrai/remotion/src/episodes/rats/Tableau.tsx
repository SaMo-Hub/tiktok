import React from 'react';
import { C } from '../../lib/theme';
import { FONT } from '../../ui/fonts';
import { Rat } from './Rat';

// Le tableau noir des économistes : « l'effet cobra », puis l'historien le corrige en « effet rat ».
// Plan frontal en 2D ; `zoom` rapproche doucement la caméra. Les textes s'écrivent à la craie.

const chalk = (text: string, t: number) => text.slice(0, Math.round(text.length * Math.min(1, Math.max(0, t))));

const Chalk: React.FC<{ x: number; y: number; size: number; t: number; children: string; color?: string; rot?: number }> = ({ x, y, size, t, children, color = '#F4F1EA', rot = 0 }) => (
  <text x={x} y={y} transform={`rotate(${rot} ${x} ${y})`} fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} opacity={0.92} textAnchor="middle" letterSpacing={2}>
    {chalk(children, t)}
  </text>
);

// Trait de craie qui se dessine (pathLength normalisé)
const Stroke: React.FC<{ d: string; t: number; color?: string; w?: number }> = ({ d, t, color = '#F4F1EA', w = 10 }) =>
  t <= 0 ? null : <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, t)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />;

export const Tableau: React.FC<{
  zoom: number; // 1 = plan d'ensemble
  title: number; // écriture de « L'EFFET COBRA »
  cobra: number; // dessin du cobra
  loop: number; // récompense → problème
  strike: number; // COBRA barré
  rat: number; // « RAT » écrit au-dessus
  ratPop: number; // le rat sans queue surgit sur l'auget
}> = ({ zoom, title, cobra, loop, strike, rat, ratPop }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <rect width={1080} height={1920} fill="#D9C7A0" />
    <g transform={`translate(540 860) scale(${zoom}) translate(-540 -860)`}>
      {/* lambris sous le tableau */}
      <rect x={-200} y={1380} width={1480} height={800} fill="#8A5A34" />
      {[-120, 40, 200, 360, 520, 680, 840, 1000, 1160].map((x) => <rect key={x} x={x} y={1420} width={120} height={600} rx={8} fill="none" stroke="#6B4224" strokeWidth={6} />)}
      {/* cadre et ardoise */}
      <rect x={40} y={260} width={1000} height={1060} rx={18} fill="#8A5A34" stroke={C.ink} strokeWidth={10} />
      <rect x={76} y={296} width={928} height={988} rx={8} fill="#2F4A3A" />
      <rect x={76} y={296} width={928} height={988} rx={8} fill="#FFFFFF" opacity={0.04} />
      {/* traces d'effaçage */}
      {[[260, 520, 300], [700, 980, 260], [420, 1160, 380]].map(([x, y, w], i) => <ellipse key={i} cx={x} cy={y} rx={w} ry={50} fill="#FFFFFF" opacity={0.035} />)}
      <Chalk x={540} y={430} size={92} t={title}>L’EFFET</Chalk>
      <Chalk x={540} y={560} size={130} t={title * 1.2 - 0.2}>COBRA</Chalk>
      <Stroke d="M 330 520 L 760 540" t={strike} color="#E8607A" w={16} />
      <Chalk x={560} y={680} size={104} t={rat} color="#F5D33A" rot={-6}>RAT !</Chalk>
      {/* le cobra dessiné à la craie */}
      <Stroke d="M 210 980 C 160 940 230 880 290 900 C 360 925 330 1000 260 1010 C 200 1020 210 1080 290 1080 L 380 1080" t={cobra} />
      <Stroke d="M 240 760 C 180 790 180 880 230 905 M 240 760 C 300 790 300 880 250 905 M 225 800 L 222 812 M 258 800 L 261 812" t={cobra * 1.4 - 0.4} />
      <Stroke d="M 160 720 L 340 1120 M 340 720 L 160 1120" t={strike * 1.3 - 0.3} color="#E8607A" w={14} />
      {/* récompense → problème → récompense */}
      <Chalk x={700} y={760} size={56} t={loop * 2}>RÉCOMPENSE</Chalk>
      <Stroke d="M 820 800 C 940 860 940 960 830 1010" t={loop * 2 - 0.6} />
      <Stroke d="M 830 1010 L 860 990 M 830 1010 L 862 1030" t={loop * 2 - 0.9} />
      <Chalk x={700} y={1080} size={56} t={loop * 2 - 0.8} color="#F5D33A">PROBLÈME</Chalk>
      <Stroke d="M 580 1030 C 460 970 460 860 570 800" t={loop * 2 - 1.2} />
      <Stroke d="M 570 800 L 540 815 M 570 800 L 545 778" t={loop * 2 - 1.5} />
      {/* auget à craie */}
      <rect x={60} y={1300} width={960} height={36} rx={6} fill="#6B4224" stroke={C.ink} strokeWidth={8} />
      <rect x={300} y={1286} width={70} height={16} rx={6} fill="#F4F1EA" stroke={C.ink} strokeWidth={4} />
      {ratPop > 0 && <Rat x={900} y={1300 + (1 - Math.min(1, ratPop)) * 120} scale={2.1} tail="stub" mood="sournois" />}
    </g>
  </svg>
);
