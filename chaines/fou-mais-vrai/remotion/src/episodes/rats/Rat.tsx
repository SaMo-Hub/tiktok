import React from 'react';
import { C } from '../../lib/theme';

// Rat cartoon assis, de face. Repère local : origine sous les pattes, corps d'environ 100 de haut.
// `tail` : 'full' (queue entière), 'stub' (moignon avec pansement : la combine), 'none'.

export type RatMood = 'neutre' | 'sournois' | 'choc';

export const Rat: React.FC<{ x: number; y: number; scale: number; tail?: 'full' | 'stub' | 'none'; mood?: RatMood; flip?: boolean }> = ({
  x, y, scale, tail = 'full', mood = 'neutre', flip = false,
}) => {
  const fur = '#8E8A94';
  const furDark = '#6E6A75';
  const pink = '#E9A3A8';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      {/* ombre au sol */}
      <ellipse cx={0} cy={2} rx={58} ry={10} fill="#000" opacity={0.22} />
      {tail === 'full' && (
        <g fill="none" strokeLinecap="round">
          <path d="M 34 -14 Q 90 -6 92 -46 Q 94 -82 126 -78" stroke={C.ink} strokeWidth={13} />
          <path d="M 34 -14 Q 90 -6 92 -46 Q 94 -82 126 -78" stroke={pink} strokeWidth={7} />
        </g>
      )}
      {tail === 'stub' && (
        <g>
          <path d="M 34 -16 Q 54 -12 66 -22" fill="none" stroke={C.ink} strokeWidth={15} strokeLinecap="round" />
          <path d="M 34 -16 Q 54 -12 66 -22" fill="none" stroke={pink} strokeWidth={8} strokeLinecap="round" />
          {/* pansement en croix au bout du moignon */}
          <g transform="translate(70 -24) rotate(-20) scale(1.5)">
            <rect x={-11} y={-4.5} width={22} height={9} rx={3} fill="#F4EEDD" stroke={C.ink} strokeWidth={3} />
            <rect x={-4.5} y={-11} width={9} height={22} rx={3} fill="#F4EEDD" stroke={C.ink} strokeWidth={3} />
          </g>
        </g>
      )}
      {/* corps en poire */}
      <path d="M -40 0 Q -50 -60 -18 -82 Q 0 -90 18 -82 Q 50 -60 40 0 Z" fill={fur} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -20 -2 Q -26 -44 0 -52 Q 26 -44 20 -2 Z" fill="#C9C3CE" />
      {/* pattes */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <ellipse cx={s * 22} cy={-2} rx={13} ry={7} fill={pink} stroke={C.ink} strokeWidth={4} />
          <ellipse cx={s * 12} cy={-48} rx={8} ry={10} fill={pink} stroke={C.ink} strokeWidth={4} />
        </g>
      ))}
      {/* tête */}
      <g transform="translate(0 -96)">
        {[-1, 1].map((s) => (
          <g key={s}>
            <circle cx={s * 34} cy={-26} r={22} fill={fur} stroke={C.ink} strokeWidth={6} />
            <circle cx={s * 34} cy={-26} r={12} fill={pink} />
          </g>
        ))}
        <path d="M -38 -6 Q -40 -38 0 -40 Q 40 -38 38 -6 Q 30 22 0 34 Q -30 22 -38 -6 Z" fill={fur} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -18 10 Q 0 4 18 10 Q 12 30 0 34 Q -12 30 -18 10 Z" fill={furDark} opacity={0.35} />
        {/* yeux */}
        {mood === 'choc'
          ? [-1, 1].map((s) => (
              <g key={s}>
                <circle cx={s * 15} cy={-12} r={9} fill="#fff" stroke={C.ink} strokeWidth={4} />
                <circle cx={s * 15} cy={-12} r={4} fill={C.ink} />
              </g>
            ))
          : [-1, 1].map((s) => (
              <g key={s}>
                <ellipse cx={s * 15} cy={-12} rx={6} ry={7.5} fill={C.ink} />
                <circle cx={s * 15 + 2} cy={-15} r={2} fill="#fff" />
                {mood === 'sournois' && <path d={`M ${s * 15 - 10} -17 L ${s * 15 + 10} -17`} stroke={fur} strokeWidth={8} />}
                {mood === 'sournois' && <path d={`M ${s * 24} -27 L ${s * 6} -21`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />}
              </g>
            ))}
        {/* museau, moustaches, dents */}
        <ellipse cx={0} cy={22} rx={7} ry={5.5} fill={pink} stroke={C.ink} strokeWidth={3.5} />
        {[-1, 1].map((s) => (
          <g key={s} stroke={C.ink} strokeWidth={2.5} strokeLinecap="round">
            <line x1={s * 10} y1={24} x2={s * 42} y2={16} />
            <line x1={s * 10} y1={27} x2={s * 44} y2={28} />
          </g>
        ))}
        {mood === 'sournois'
          ? <path d="M -10 31 Q 2 38 12 29" fill="none" stroke={C.ink} strokeWidth={3.5} strokeLinecap="round" />
          : <rect x={-5} y={29} width={10} height={8} rx={2} fill="#fff" stroke={C.ink} strokeWidth={2.5} />}
      </g>
    </g>
  );
};
