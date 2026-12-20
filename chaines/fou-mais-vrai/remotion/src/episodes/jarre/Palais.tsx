import React from 'react';
import { Bean, Expr } from '../../characters/Bean';
import { C } from '../../lib/theme';
import { blinking, breathe } from '../../lib/anim';
import { LOOKS, Who } from './cast';

// Salle du trône des Han, en 2D : mur laqué rouge, piliers, claustras lumineuses, estrade
// et paravent derrière l'empereur, plancher qui fuit vers le fond. `blur` simule la profondeur
// de champ d'un très gros plan ; `shake` décale le décor pendant une secousse.

export type Figure = { who: Who; x: number; y: number; scale: number; expr?: Expr; rotate?: number; look?: { x: number; y: number }; seed?: number; hands?: { l?: { x: number; y: number }; r?: { x: number; y: number } } };

export const BeanFigure: React.FC<{ f: Figure; frame: number }> = ({ f, frame }) => {
  const look = LOOKS[f.who];
  return (
    <g>
      <ellipse cx={f.x} cy={f.y + 6 * f.scale} rx={90 * f.scale} ry={16 * f.scale} fill="#000" opacity={0.25} />
      <Bean x={f.x} y={f.y} scale={f.scale} rotate={f.rotate ?? 0} body={look.body} outfit={look.outfit} hairBack={look.hairBack} hair={look.hair} face={look.face}
        expr={f.expr ?? 'neutre'} look={f.look} bob={breathe(frame, f.seed ?? 0)} blink={blinking(frame, f.seed ?? 0)} hands={f.hands} />
    </g>
  );
};

const Pillar: React.FC<{ x: number; w: number; top: number; bottom: number }> = ({ x, w, top, bottom }) => (
  <g>
    <rect x={x - w / 2} y={top} width={w} height={bottom - top} fill="#A0261E" stroke={C.ink} strokeWidth={6} />
    <rect x={x - w / 2} y={top} width={w * 0.3} height={bottom - top} fill="#C8432E" opacity={0.6} />
    <rect x={x - w / 2 - 10} y={top + 40} width={w + 20} height={30} fill="#D9B45A" stroke={C.ink} strokeWidth={5} />
    <rect x={x - w / 2 - 14} y={bottom - 30} width={w + 28} height={30} fill="#3A1A12" stroke={C.ink} strokeWidth={5} />
  </g>
);

export const Palais: React.FC<{ frame: number; figures?: Figure[]; blur?: number; horizon?: number; id?: string }> = ({ frame, figures = [], blur = 0, horizon = 1000, id = 'palais' }) => {
  const vp = { x: 540, y: horizon - 140 };
  return (
    <g>
      <defs>
        <filter id={`${id}-dof`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={blur} />
        </filter>
        <radialGradient id={`${id}-glow`} cx={540} cy={horizon - 420} r={700} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFD98A" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFB85C" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g filter={blur > 0 ? `url(#${id}-dof)` : undefined}>
        <rect width={1080} height={horizon} fill="#6E1A18" />
        {/* claustras lumineuses */}
        {[150, 930].map((x) => (
          <g key={x}>
            <rect x={x - 90} y={horizon - 640} width={180} height={300} fill="#FFE7A8" stroke="#3A1A12" strokeWidth={10} />
            {[0, 1, 2, 3, 4].map((i) => <line key={`v${i}`} x1={x - 90 + i * 45} y1={horizon - 640} x2={x - 90 + i * 45} y2={horizon - 340} stroke="#3A1A12" strokeWidth={6} />)}
            {[0, 1, 2, 3, 4, 5].map((i) => <line key={`h${i}`} x1={x - 90} y1={horizon - 640 + i * 60} x2={x + 90} y2={horizon - 640 + i * 60} stroke="#3A1A12" strokeWidth={6} />)}
          </g>
        ))}
        {/* poutre et frise */}
        <rect x={0} y={horizon - 760} width={1080} height={60} fill="#3A1A12" />
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={40 + i * 78} cy={horizon - 730} r={16} fill="#D9B45A" opacity={0.8} />)}
        {/* estrade, paravent à nuages */}
        <rect x={330} y={horizon - 560} width={420} height={330} rx={12} fill="#2A1A10" stroke="#D9B45A" strokeWidth={8} />
        {[400, 520, 640].map((x, i) => <path key={x} d={`M ${x} ${horizon - 420 - i * 30} q 40 -50 80 0 q -40 34 -64 0 q 14 -24 30 -6`} fill="none" stroke="#D9B45A" strokeWidth={6} opacity={0.8} />)}
        <polygon points={`300,${horizon - 230} 780,${horizon - 230} 820,${horizon - 170} 260,${horizon - 170}`} fill="#7A2A1E" stroke={C.ink} strokeWidth={5} />
        <polygon points={`260,${horizon - 170} 820,${horizon - 170} 860,${horizon - 110} 220,${horizon - 110}`} fill="#5A1E16" stroke={C.ink} strokeWidth={5} />
        <rect width={1080} height={horizon} fill={`url(#${id}-glow)`} style={{ mixBlendMode: 'screen' }} />
        <Pillar x={70} w={90} top={0} bottom={horizon + 40} />
        <Pillar x={1010} w={90} top={0} bottom={horizon + 40} />
        <Pillar x={300} w={60} top={horizon - 760} bottom={horizon - 110} />
        <Pillar x={780} w={60} top={horizon - 760} bottom={horizon - 110} />
        {/* plancher en perspective */}
        <rect x={0} y={horizon - 110} width={1080} height={1920 - horizon + 110} fill="#4A2A18" />
        {Array.from({ length: 13 }, (_, i) => {
          const x = -600 + i * 190;
          return <line key={i} x1={vp.x + (x - vp.x) * 0.12} y1={horizon - 110} x2={x} y2={1920} stroke="#2E1A0E" strokeWidth={5} opacity={0.6} />;
        })}
        {/* lampes de bronze sur pied */}
        {[200, 880].map((x) => (
          <g key={x}>
            <rect x={x - 8} y={horizon - 320} width={16} height={210} fill="#6B4A24" stroke={C.ink} strokeWidth={4} />
            <path d={`M ${x - 44} ${horizon - 320} Q ${x} ${horizon - 290} ${x + 44} ${horizon - 320} Z`} fill="#8C6A3A" stroke={C.ink} strokeWidth={4} />
            <ellipse cx={x} cy={horizon - 336} rx={14} ry={24} fill="#FFD98A" />
            <circle cx={x} cy={horizon - 336} r={70} fill="#FFD98A" opacity={0.25} />
          </g>
        ))}
        {[...figures].sort((a, b) => a.y - b.y).map((fig, i) => <BeanFigure key={i} f={fig} frame={frame} />)}
      </g>
    </g>
  );
};
