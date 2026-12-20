import React from 'react';
import { C } from '../lib/theme';

// Marionnette des épisodes 3D, au niveau de finition de RicksClips (references/grammaire-ricksclips.md §7) :
// tête ombrée selon le côté de la lumière, robe longue jusqu'au sol, ombre portée de la tête sur la robe,
// joues roses, rire avec larmes, goutte de sueur, petits pieds pendant la marche.
// Repère local : origine aux pieds, y vers le bas ; tête de rayon 100 centrée en (0, -285).
// Les tenues (`outfit`) gardent les coordonnées de l'ancienne marionnette : haut du corps en y = -230.

export type PExpr = 'neutre' | 'blase' | 'sournois' | 'choc' | 'joie' | 'rire' | 'grimace' | 'endormi' | 'gene' | 'peur' | 'colere'
  // expressions de la marionnette « toon » (Toon.tsx) ; Puppet les dessine en neutre
  | 'reve' | 'malin' | 'clin' | 'grin' | 'inquiet' | 'pense';
type Pt = { x: number; y: number };

const R = 100;
const TOP = -230; // haut de la robe
const HEAD_Y = -285;
const W_TOP = 132;
const W_BOT = 158;

export type PuppetProps = {
  body: string;
  expr?: PExpr;
  look?: Pt;
  blink?: boolean;
  talk?: boolean;
  light?: -1 | 1; // côté éclairé : -1 = gauche, 1 = droite
  step?: number; // marche : -1 → 1 (position des pieds)
  hands?: { l?: Pt; r?: Pt };
  outfit?: React.ReactNode;
  hairBack?: React.ReactNode;
  hair?: React.ReactNode;
  face?: React.ReactNode;
  inHandR?: React.ReactNode;
  id: string;
};

const robePath = `M ${-W_TOP / 2} ${TOP + 40} Q ${-W_TOP / 2} ${TOP} 0 ${TOP} Q ${W_TOP / 2} ${TOP} ${W_TOP / 2} ${TOP + 40} L ${W_BOT / 2} -6 Q 0 6 ${-W_BOT / 2} -6 Z`;

const Arm: React.FC<{ from: Pt; to: Pt; side: 1 | -1 }> = ({ from, to, side }) => {
  const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
  const dx = to.x - from.x, dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = 0.2 * len * side;
  const ex = mx + (-dy / len) * bend, ey = my + (dx / len) * bend;
  return (
    <>
      <path d={`M ${from.x} ${from.y} Q ${ex} ${ey} ${to.x} ${to.y}`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <circle cx={to.x} cy={to.y} r={12} fill={C.ink} />
    </>
  );
};

const brow = (d: string, w = 9) => <path d={d} fill="none" stroke={C.ink} strokeWidth={w} strokeLinecap="round" />;

export const Eyes: React.FC<{ expr: PExpr; look: Pt }> = ({ expr, look }) => {
  const ex = 32, ey = -4 + look.y, lx = look.x;
  const dots = (rx = 8, ry = 11) => [-1, 1].map((s) => <ellipse key={s} cx={s * ex + lx} cy={ey} rx={rx} ry={ry} fill={C.ink} />);
  switch (expr) {
    case 'joie':
    case 'rire':
      return (
        <>
          {[-1, 1].map((s) => <path key={s} d={`M ${s * ex - 14} ${ey + 5} Q ${s * ex} ${ey - 13} ${s * ex + 14} ${ey + 5}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />)}
          {brow(`M ${-ex - 16} ${ey - 30} Q ${-ex} ${ey - 40} ${-ex + 14} ${ey - 33}`)}
          {brow(`M ${ex - 14} ${ey - 33} Q ${ex} ${ey - 40} ${ex + 16} ${ey - 30}`)}
          {expr === 'rire' && [-1, 1].map((s) => <path key={`l${s}`} d={`M ${s * (ex + 14)} ${ey + 6} q ${s * 10} 18 ${s * 4} 34 q ${s * -8} -10 ${s * -4} -34 Z`} fill="#8fd0f5" stroke={C.ink} strokeWidth={3} />)}
        </>
      );
    case 'sournois':
    case 'blase':
      return (
        <>
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M ${s * ex - 12 + lx} ${ey} A 12 9 0 0 0 ${s * ex + 12 + lx} ${ey} Z`} fill={C.ink} />
              <line x1={s * ex - 15 + lx} y1={ey} x2={s * ex + 15 + lx} y2={ey} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            </g>
          ))}
          {expr === 'sournois'
            ? <>{brow(`M ${-ex - 18} ${ey - 26} L ${-ex + 14} ${ey - 15}`)}{brow(`M ${ex + 18} ${ey - 26} L ${ex - 14} ${ey - 15}`)}</>
            : <>{brow(`M ${-ex - 16} ${ey - 20} L ${-ex + 14} ${ey - 20}`)}{brow(`M ${ex - 14} ${ey - 20} L ${ex + 16} ${ey - 20}`)}</>}
        </>
      );
    case 'choc':
    case 'peur':
      return (
        <>
          {[-1, 1].map((s) => (
            <g key={s}>
              <ellipse cx={s * ex} cy={ey - 2} rx={18} ry={21} fill="#fff" stroke={C.ink} strokeWidth={5} />
              <circle cx={s * ex + lx * 0.5} cy={ey - 2 + look.y * 0.3} r={expr === 'peur' ? 5 : 8} fill={C.ink} />
            </g>
          ))}
          {expr === 'peur'
            ? <>{brow(`M ${-ex - 16} ${ey - 32} L ${-ex + 12} ${ey - 42}`)}{brow(`M ${ex - 12} ${ey - 42} L ${ex + 16} ${ey - 32}`)}</>
            : <>{brow(`M ${-ex - 14} ${ey - 40} Q ${-ex} ${ey - 50} ${-ex + 14} ${ey - 42}`)}{brow(`M ${ex - 14} ${ey - 42} Q ${ex} ${ey - 50} ${ex + 14} ${ey - 40}`)}</>}
        </>
      );
    case 'colere':
      return <>{dots(8, 9)}{brow(`M ${-ex - 18} ${ey - 30} L ${-ex + 14} ${ey - 16}`, 11)}{brow(`M ${ex + 18} ${ey - 30} L ${ex - 14} ${ey - 16}`, 11)}</>;
    case 'gene':
      return <>{dots(7, 10)}{brow(`M ${-ex - 14} ${ey - 24} L ${-ex + 14} ${ey - 30}`)}{brow(`M ${ex - 14} ${ey - 30} L ${ex + 14} ${ey - 24}`)}</>;
    case 'endormi':
      return <>{[-1, 1].map((s) => <path key={s} d={`M ${s * ex - 13} ${ey} Q ${s * ex} ${ey + 10} ${s * ex + 13} ${ey}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />)}</>;
    case 'grimace':
      return <>{dots(8, 8)}{brow(`M ${-ex - 14} ${ey - 22} L ${-ex + 14} ${ey - 28}`)}{brow(`M ${ex - 14} ${ey - 28} L ${ex + 14} ${ey - 22}`)}</>;
    default:
      return <>{dots()}{brow(`M ${-ex - 14} ${ey - 26} L ${-ex + 14} ${ey - 28}`)}{brow(`M ${ex - 14} ${ey - 28} L ${ex + 14} ${ey - 26}`)}</>;
  }
};

export const Mouth: React.FC<{ expr: PExpr; talk: boolean }> = ({ expr, talk }) => {
  const y = 44;
  const open = (h: number, teeth = false) => (
    <g>
      <path d={`M -26 ${y - 6} Q 0 ${y - 10} 26 ${y - 6} Q 24 ${y + h} 0 ${y + h + 2} Q -24 ${y + h} -26 ${y - 6} Z`} fill="#5A1A1A" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {teeth && <path d={`M -22 ${y - 5} Q 0 ${y - 8} 22 ${y - 5} L 20 ${y + 3} Q 0 ${y + 1} -20 ${y + 3} Z`} fill="#fff" />}
      <path d={`M -12 ${y + h - 8} Q 0 ${y + h - 16} 12 ${y + h - 8}`} fill="#E07A7A" />
    </g>
  );
  if (expr === 'rire') return open(34, true);
  if (expr === 'choc' || expr === 'peur') return open(expr === 'peur' ? 18 : 28);
  if (talk) return open(18);
  switch (expr) {
    case 'joie': return <path d={`M -30 ${y - 8} Q 0 ${y + 26} 30 ${y - 8} Z`} fill="#5A1A1A" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />;
    case 'sournois': return <path d={`M -30 ${y + 2} Q 2 ${y + 18} 30 ${y - 8}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
    case 'colere': return <path d={`M -24 ${y + 8} Q 0 ${y - 8} 24 ${y + 8}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
    case 'gene': return <path d={`M -22 ${y} q 11 -8 22 0 q 11 8 22 0`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />;
    case 'grimace':
      return (
        <g>
          <rect x={-30} y={y - 12} width={60} height={26} rx={8} fill="#fff" stroke={C.ink} strokeWidth={6} />
          <line x1={-30} y1={y + 1} x2={30} y2={y + 1} stroke={C.ink} strokeWidth={4} />
          {[-15, 0, 15].map((t) => <line key={t} x1={t} y1={y - 12} x2={t} y2={y + 14} stroke={C.ink} strokeWidth={4} />)}
        </g>
      );
    case 'blase': case 'endormi': return <line x1={-20} y1={y} x2={20} y2={y} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
    default: return <path d={`M -22 ${y} Q 0 ${y + 9} 22 ${y}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
  }
};

export const Puppet: React.FC<PuppetProps> = ({ body, expr = 'neutre', look = { x: 0, y: 0 }, blink = false, talk = false, light = -1, step = 0, hands, outfit, hairBack, hair, face, inHandR, id }) => {
  const shY = TOP + 42;
  const shL = { x: -W_TOP / 2 + 12, y: shY };
  const shR = { x: W_TOP / 2 - 12, y: shY };
  const hl = hands?.l ?? { x: -W_TOP / 2 - 26, y: -60 };
  const hr = hands?.r ?? { x: W_TOP / 2 + 26, y: -60 };
  const lit = light < 0 ? 0 : 1;
  const blush = expr === 'joie' || expr === 'rire' || expr === 'gene' || expr === 'choc';
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-skin`} cx={lit ? 0.68 : 0.32} cy="0.3" r="0.85">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f1ede6" />
          <stop offset="1" stopColor="#c9c1b6" />
        </radialGradient>
        <linearGradient id={`${id}-robe`} x1={lit ? 1 : 0} y1="0" x2={lit ? 0 : 1} y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.38" />
        </linearGradient>
        <clipPath id={`${id}-clip`}><path d={robePath} /></clipPath>
      </defs>
      {/* pieds (visibles quand il marche) */}
      {[-1, 1].map((s) => (
        <ellipse key={s} cx={s * 26 + step * s * 10} cy={-2 + (s * step > 0 ? -8 : 0)} rx={22} ry={11} fill={C.ink} />
      ))}
      {/* robe, tenue, modelé, ombre de la tête */}
      <path d={robePath} fill={body} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <g clipPath={`url(#${id}-clip)`}>
        {outfit}
        <rect x={-90} y={TOP} width={180} height={-TOP + 10} fill={`url(#${id}-robe)`} />
        <ellipse cx={lit ? -12 : 12} cy={TOP + 6} rx={70} ry={26} fill="#000" opacity={0.22} />
        {/* ourlet plus sombre */}
        <rect x={-90} y={-22} width={180} height={30} fill="#000" opacity={0.18} />
      </g>
      <path d={robePath} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {/* tête */}
      <g transform={`translate(0 ${HEAD_Y})`}>
        {hairBack}
        <circle r={R} fill={`url(#${id}-skin)`} stroke={C.ink} strokeWidth={6} />
        {blush && [-1, 1].map((s) => <ellipse key={s} cx={s * 58} cy={28} rx={20} ry={12} fill="#f08a8a" opacity={0.55} />)}
        <Eyes expr={blink && expr !== 'joie' && expr !== 'rire' ? 'endormi' : expr} look={look} />
        {face}
        <Mouth expr={expr} talk={talk} />
        {hair}
        {(expr === 'gene' || expr === 'peur') && <path d="M 92 -30 q 12 22 0 34 q -12 -12 0 -34 Z" fill="#8fd0f5" stroke={C.ink} strokeWidth={4} />}
      </g>
      {/* bras */}
      <Arm from={shL} to={hl} side={1} />
      <Arm from={shR} to={hr} side={-1} />
      {inHandR && <g transform={`translate(${hr.x} ${hr.y})`}>{inHandR}</g>}
    </g>
  );
};
