import React from 'react';
import { C } from '../../lib/theme';

// La jarre sismique de Zhang Heng, vue de face (panneau 2,5D comme les beans).
// Repère local : origine au sol sous le centre de la jarre, environ 1000 de haut.
// `turn` fait tourner la jarre (degrés) ; `drops[k]` (0 → 1) fait tomber la bille du dragon k
// dans la gueule de son crapaud. Le dragon 0 est face à la caméra quand turn = 0.

const BRONZE = '#8C6A3A';
const LIGHT = '#C9A060';
const DARK = '#4A3218';
const PATINA = '#5E9C8A';
const R_BODY = 340;
const R_TOAD = 430;
const JAW_Y = -548;

const Body: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <defs>
      <linearGradient id={`${id}-bronze`} x1="-360" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor={DARK} />
        <stop offset="0.22" stopColor={LIGHT} />
        <stop offset="0.45" stopColor={BRONZE} />
        <stop offset="1" stopColor="#2E1E0E" />
      </linearGradient>
    </defs>
    {/* socle */}
    <ellipse cx={0} cy={0} rx={330} ry={40} fill="#2E1E0E" />
    <path
      d="M -300 0 L -300 -40 L -340 -60 C -366 -300 -366 -560 -340 -780 L -300 -800 C -300 -900 -150 -962 0 -966 C 150 -962 300 -900 300 -800 L 340 -780 C 366 -560 366 -300 340 -60 L 300 -40 L 300 0 Z"
      fill={`url(#${id}-bronze)`}
      stroke={C.ink}
      strokeWidth={10}
      strokeLinejoin="round"
    />
    {/* frises : cercles autour du fût, motifs de nuages et de montagnes */}
    {[-110, -240, -650, -790].map((y) => (
      <path key={y} d={`M ${-352} ${y} Q 0 ${y + 34} ${352} ${y}`} fill="none" stroke={C.ink} strokeWidth={8} />
    ))}
    <path d="M -330 -140 L -280 -200 L -230 -140 L -180 -200 L -130 -140 L -80 -200 L -30 -140 L 20 -200 L 70 -140 L 120 -200 L 170 -140 L 220 -200 L 270 -140 L 320 -200" fill="none" stroke={DARK} strokeWidth={8} opacity={0.75} />
    {[-250, -130, -10, 110, 230].map((x) => (
      <path key={x} d={`M ${x} -700 q 30 -40 60 0 q -30 30 -50 0 q 10 -20 25 -5`} fill="none" stroke={DARK} strokeWidth={7} opacity={0.7} />
    ))}
    {/* patine vert-de-gris */}
    {[[-220, -320, 50], [180, -460, 40], [60, -150, 34], [-120, -860, 30]].map(([x, y, r], i) => (
      <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.6} fill={PATINA} opacity={0.35} />
    ))}
    {/* couvercle et bouton */}
    <path d="M -300 -800 C -300 -900 -150 -962 0 -966 C 150 -962 300 -900 300 -800" fill="none" stroke={LIGHT} strokeWidth={6} opacity={0.5} />
    <path d="M -40 -960 Q -50 -1010 0 -1020 Q 50 -1010 40 -960 Z" fill={BRONZE} stroke={C.ink} strokeWidth={8} />
    <circle cx={0} cy={-1030} r={22} fill={LIGHT} stroke={C.ink} strokeWidth={7} />
  </g>
);

// Tête de dragon de face, gueule vers le bas, bille entre les mâchoires (origine = la bille)
const Dragon: React.FC<{ open: number; ball: boolean }> = ({ open, ball }) => (
  <g>
    {/* crinière en flammes derrière la tête */}
    <path d="M -110 -60 L -150 -110 L -112 -118 L -140 -170 L -92 -160 L -96 -214 L -50 -180 L -30 -230 L 0 -190 L 30 -230 L 50 -180 L 96 -214 L 92 -160 L 140 -170 L 112 -118 L 150 -110 L 110 -60 Z" fill="#6B4A24" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    {/* bois ramifiés */}
    {[-1, 1].map((s) => (
      <path key={s} d={`M ${s * 34} -150 Q ${s * 50} -220 ${s * 96} -262 M ${s * 62} -214 L ${s * 100} -214 M ${s * 50} -186 L ${s * 34} -230`} fill="none" stroke={C.ink} strokeWidth={18} strokeLinecap="round" />
    ))}
    {[-1, 1].map((s) => (
      <path key={`b${s}`} d={`M ${s * 34} -150 Q ${s * 50} -220 ${s * 96} -262 M ${s * 62} -214 L ${s * 100} -214 M ${s * 50} -186 L ${s * 34} -230`} fill="none" stroke="#C9A060" strokeWidth={9} strokeLinecap="round" />
    ))}
    {/* mâchoire inférieure (s'ouvre quand la bille tombe) */}
    <path d={`M -50 ${-6 + open * 26} Q 0 ${54 + open * 36} 50 ${-6 + open * 26} Q 36 ${22 + open * 30} 0 ${26 + open * 32} Q -36 ${22 + open * 30} -50 ${-6 + open * 26} Z`} fill="#6B4A24" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    {ball && (
      <g>
        <circle cx={0} cy={4} r={34} fill="#C9A060" stroke={C.ink} strokeWidth={7} />
        <circle cx={-11} cy={-7} r={9} fill="#FFF1C4" opacity={0.8} />
      </g>
    )}
    {/* crâne et front */}
    <path d="M -86 -70 Q -96 -150 -36 -164 Q 0 -172 36 -164 Q 96 -150 86 -70 Q 80 -46 60 -44 L -60 -44 Q -80 -46 -86 -70 Z" fill="#8C6A3A" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    {/* museau allongé vers le bas, mâchoire supérieure */}
    <path d="M -60 -50 Q -70 -14 -54 -2 Q -28 12 0 10 Q 28 12 54 -2 Q 70 -14 60 -50 Z" fill="#A07A44" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    {[-1, 1].map((s) => (
      <g key={`f${s}`}>
        {/* naseaux en volute */}
        <path d={`M ${s * 14} -30 q ${s * 18} -12 ${s * 26} 4 q ${s * -6} 10 ${s * -16} 2`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {/* yeux globuleux sous des arcades */}
        <circle cx={s * 40} cy={-112} r={22} fill="#F4EEDD" stroke={C.ink} strokeWidth={6} />
        <circle cx={s * 36} cy={-108} r={10} fill={C.ink} />
        <path d={`M ${s * 12} -136 Q ${s * 40} -150 ${s * 68} -126`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
        {/* moustaches fines qui ondulent */}
        <path d={`M ${s * 56} -20 Q ${s * 100} -26 ${s * 108} 10 Q ${s * 114} 40 ${s * 140} 36`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      </g>
    ))}
    {/* crocs de la mâchoire supérieure */}
    {[-34, -14, 14, 34].map((x) => <path key={x} d={`M ${x - 6} 2 L ${x} 18 L ${x + 6} 2 Z`} fill="#F4EEDD" stroke={C.ink} strokeWidth={3} />)}
  </g>
);

// Crapaud de bronze accroupi, gueule ouverte vers le haut (origine au sol)
const Toad: React.FC<{ ball: boolean }> = ({ ball }) => (
  <g>
    <ellipse cx={0} cy={0} rx={130} ry={22} fill="#000" opacity={0.3} />
    {[-1, 1].map((s) => (
      <path key={s} d={`M ${s * 60} -20 Q ${s * 120} -30 ${s * 128} 0 L ${s * 70} 0 Z`} fill="#6B4A24" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    ))}
    <path d="M -110 -10 Q -120 -120 -60 -150 Q 0 -170 60 -150 Q 120 -120 110 -10 Q 0 6 -110 -10 Z" fill="#8C6A3A" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    {/* gueule grande ouverte vers le ciel */}
    <ellipse cx={0} cy={-150} rx={66} ry={34} fill="#2A1A10" stroke={C.ink} strokeWidth={8} />
    <ellipse cx={0} cy={-142} rx={40} ry={16} fill="#B5302A" opacity={0.7} />
    {ball && <circle cx={0} cy={-158} r={34} fill="#C9A060" stroke={C.ink} strokeWidth={7} />}
    {[-1, 1].map((s) => (
      <g key={s}>
        <circle cx={s * 70} cy={-178} r={26} fill="#8C6A3A" stroke={C.ink} strokeWidth={7} />
        <circle cx={s * 72} cy={-182} r={11} fill={C.ink} />
      </g>
    ))}
    {[[-50, -70], [40, -90], [-10, -40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} fill={PATINA} opacity={0.6} />)}
  </g>
);

export const Jarre: React.FC<{ x: number; y: number; scale: number; turn?: number; drops?: number[]; id?: string }> = ({ x, y, scale, turn = 0, drops = [], id = 'jarre' }) => {
  const items = Array.from({ length: 8 }, (_, k) => {
    const a = ((k * 45 + turn) * Math.PI) / 180;
    return { k, sin: Math.sin(a), cos: Math.cos(a), drop: drops[k] ?? 0 };
  });
  const toad = (it: (typeof items)[number]) => {
    const tx = R_TOAD * it.sin;
    const ty = 40 * it.cos;
    const s = 0.62 + 0.3 * it.cos;
    return (
      <g key={`t${it.k}`} transform={`translate(${tx} ${ty}) scale(${s})`} style={{ filter: `brightness(${0.55 + 0.45 * Math.max(0, it.cos)})` }}>
        <Toad ball={it.drop >= 1} />
      </g>
    );
  };
  const dragon = (it: (typeof items)[number]) => {
    const dx = R_BODY * it.sin;
    const squash = 0.4 + 0.6 * Math.max(0, it.cos);
    const fall = it.drop;
    // trajectoire de la bille : de la gueule au crapaud (en accélérant)
    const toadX = R_TOAD * it.sin;
    const toadY = 40 * it.cos - 158 * (0.62 + 0.3 * it.cos);
    const bx = dx + (toadX - dx) * fall;
    const by = JAW_Y + (toadY - JAW_Y) * fall * fall;
    return (
      <g key={`d${it.k}`}>
        <g transform={`translate(${dx} ${JAW_Y}) scale(${squash * 0.9} 0.9)`} style={{ filter: `brightness(${0.5 + 0.5 * it.cos})` }}>
          <Dragon open={fall > 0 ? 1 : 0} ball={fall <= 0} />
        </g>
        {fall > 0 && fall < 1 && (
          <g>
            {[1, 2, 3].map((i) => <line key={i} x1={bx - 30 + i * 15} y1={by - 60 - i * 20} x2={bx - 30 + i * 15} y2={by - 120 - i * 20} stroke="#FFF1C4" strokeWidth={8} strokeLinecap="round" opacity={0.7} />)}
            <circle cx={bx} cy={by} r={38 * 0.9} fill="#C9A060" stroke={C.ink} strokeWidth={8} />
            <circle cx={bx - 11} cy={by - 11} r={9} fill="#FFF1C4" opacity={0.8} />
          </g>
        )}
      </g>
    );
  };
  const back = items.filter((it) => it.cos < 0);
  const front = items.filter((it) => it.cos >= 0).sort((a, b) => a.cos - b.cos);
  // de face, seuls les dragons à moins de 60° sont lisibles ; les autres sont sur la tranche
  const facing = front.filter((it) => it.cos > 0.5);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {back.map(toad)}
      <Body id={id} />
      {facing.map(dragon)}
      {front.map(toad)}
    </g>
  );
};
