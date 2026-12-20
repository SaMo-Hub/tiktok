import React from 'react';
import { C } from '../lib/theme';
import type { Pt } from '../lib/camera';

// Marionnette « bean » (STYLE.md §2) : grande tête ronde, corps pilule = vêtement,
// membres bâtons, mains en boules. Repère local : origine au bas du corps,
// tête de rayon 100 centrée en (0, HEAD_Y).

export type Expr = 'neutre' | 'blase' | 'sournois' | 'choc' | 'joie' | 'grimace' | 'endormi';

const R = 100;
const BODY_W = 140;

type Props = {
  x: number; // bas du corps, en pixels écran
  y: number;
  scale: number;
  rotate?: number; // inclinaison autour du bas du corps (degrés)
  bodyH?: number;
  body: string;
  expr?: Expr;
  look?: Pt; // décalage du regard, en unités locales
  talk?: boolean;
  blink?: boolean; // yeux fermés (clignement)
  bob?: number; // décalage vertical de la tête (respiration), unités locales
  // Mains en coordonnées écran : converties dans le repère local
  hands?: { l?: Pt; r?: Pt };
  layer?: 'body' | 'arms' | 'all';
  outfit?: React.ReactNode; // dessiné sur le corps
  hairBack?: React.ReactNode; // derrière la tête
  hair?: React.ReactNode; // sur la tête
  face?: React.ReactNode; // lunettes, moustache…
  inHandR?: React.ReactNode; // objet tenu, repère local centré sur la main droite
};

const toLocal = (p: Pt, x: number, y: number, scale: number, rot: number): Pt => {
  const a = (-rot * Math.PI) / 180;
  const dx = (p.x - x) / scale;
  const dy = (p.y - y) / scale;
  return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) };
};

const Arm: React.FC<{ from: Pt; to: Pt; side: 1 | -1 }> = ({ from, to, side }) => {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  // coude vers l'extérieur
  const bend = 0.22 * len * side;
  const ex = mx + (-dy / len) * bend;
  const ey = my + (dx / len) * bend;
  return (
    <>
      <path d={`M ${from.x} ${from.y} Q ${ex} ${ey} ${to.x} ${to.y}`} fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
      <circle cx={to.x} cy={to.y} r={15} fill={C.ink} />
    </>
  );
};

const Eyes: React.FC<{ expr: Expr; look: Pt }> = ({ expr, look }) => {
  const ex = 34;
  const ey = -6 + look.y;
  const lx = look.x;
  const brow = (d: string) => <path d={d} fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />;
  switch (expr) {
    case 'joie':
      return (
        <>
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${s * ex - 13 + lx} ${ey + 4} Q ${s * ex + lx} ${ey - 14} ${s * ex + 13 + lx} ${ey + 4}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          ))}
          {brow(`M ${-ex - 14} ${ey - 30} Q ${-ex} ${ey - 38} ${-ex + 14} ${ey - 32}`)}
          {brow(`M ${ex - 14} ${ey - 32} Q ${ex} ${ey - 38} ${ex + 14} ${ey - 30}`)}
        </>
      );
    case 'sournois':
    case 'blase':
      // paupières mi-closes ; sourcils en V pour sournois, plats pour blasé
      return (
        <>
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M ${s * ex - 13 + lx} ${ey} A 13 10 0 0 0 ${s * ex + 13 + lx} ${ey} Z`} fill={C.ink} />
              <line x1={s * ex - 16 + lx} y1={ey} x2={s * ex + 16 + lx} y2={ey} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            </g>
          ))}
          {expr === 'sournois'
            ? <>
                {brow(`M ${-ex - 18} ${ey - 26} L ${-ex + 14} ${ey - 16}`)}
                {brow(`M ${ex + 18} ${ey - 26} L ${ex - 14} ${ey - 16}`)}
              </>
            : <>
                {brow(`M ${-ex - 16} ${ey - 22} L ${-ex + 14} ${ey - 22}`)}
                {brow(`M ${ex - 14} ${ey - 22} L ${ex + 16} ${ey - 22}`)}
              </>}
        </>
      );
    case 'choc':
      return (
        <>
          {[-1, 1].map((s) => (
            <g key={s}>
              <ellipse cx={s * ex} cy={ey - 2} rx={17} ry={20} fill="#fff" stroke={C.ink} strokeWidth={5} />
              <circle cx={s * ex + lx * 0.5} cy={ey - 2 + look.y * 0.3} r={7} fill={C.ink} />
            </g>
          ))}
          {brow(`M ${-ex - 14} ${ey - 38} Q ${-ex} ${ey - 48} ${-ex + 14} ${ey - 40}`)}
          {brow(`M ${ex - 14} ${ey - 40} Q ${ex} ${ey - 48} ${ex + 14} ${ey - 38}`)}
        </>
      );
    case 'endormi':
      return (
        <>
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${s * ex - 13} ${ey} Q ${s * ex} ${ey + 10} ${s * ex + 13} ${ey}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          ))}
        </>
      );
    default:
      return (
        <>
          {[-1, 1].map((s) => (
            <ellipse key={s} cx={s * ex + lx} cy={ey} rx={8} ry={11} fill={C.ink} />
          ))}
          {brow(`M ${-ex - 14} ${ey - 26} L ${-ex + 14} ${ey - 28}`)}
          {brow(`M ${ex - 14} ${ey - 28} L ${ex + 14} ${ey - 26}`)}
        </>
      );
  }
};

const Mouth: React.FC<{ expr: Expr; talk: boolean }> = ({ expr, talk }) => {
  const y = 42;
  if (talk || expr === 'choc') {
    return (
      <g>
        <path d={`M -24 ${y - 6} Q 0 ${y - 10} 24 ${y - 6} Q 22 ${y + 26} 0 ${y + 28} Q -22 ${y + 26} -24 ${y - 6} Z`} fill="#5A1A1A" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M -12 ${y + 18} Q 0 ${y + 10} 12 ${y + 18}`} fill="#E07A7A" />
      </g>
    );
  }
  switch (expr) {
    case 'sournois':
      return <path d={`M -30 ${y + 2} Q 2 ${y + 18} 30 ${y - 8} M 30 ${y - 8} l 6 -6`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
    case 'joie':
      return <path d={`M -28 ${y - 6} Q 0 ${y + 24} 28 ${y - 6}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
    case 'grimace':
      return (
        <g>
          <rect x={-30} y={y - 12} width={60} height={26} rx={8} fill="#fff" stroke={C.ink} strokeWidth={6} />
          <line x1={-30} y1={y + 1} x2={30} y2={y + 1} stroke={C.ink} strokeWidth={4} />
          {[-15, 0, 15].map((t) => <line key={t} x1={t} y1={y - 12} x2={t} y2={y + 14} stroke={C.ink} strokeWidth={4} />)}
        </g>
      );
    case 'blase':
      return <line x1={-22} y1={y} x2={22} y2={y} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
    default:
      return <path d={`M -22 ${y} Q 0 ${y + 8} 22 ${y}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />;
  }
};

export const Bean: React.FC<Props> = ({
  x, y, scale, rotate = 0, bodyH = 230, body, expr = 'neutre', look = { x: 0, y: 0 }, talk = false, blink = false, bob = 0,
  hands, layer = 'all', outfit, hairBack, hair, face, inHandR,
}) => {
  const headY = -bodyH - 55 + bob;
  const shoulderY = -bodyH + 45;
  const shL = { x: -BODY_W / 2 + 14, y: shoulderY };
  const shR = { x: BODY_W / 2 - 14, y: shoulderY };
  const hl = hands?.l ? toLocal(hands.l, x, y, scale, rotate) : { x: -BODY_W / 2 - 30, y: -40 };
  const hr = hands?.r ? toLocal(hands.r, x, y, scale, rotate) : { x: BODY_W / 2 + 30, y: -40 };
  const id = `bean${Math.round(x)}_${Math.round(y)}`;

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <defs>
        <linearGradient id={`${id}-skin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FAF8F4" />
          <stop offset="0.62" stopColor={C.skin} />
          <stop offset="1" stopColor={C.skinShade} />
        </linearGradient>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
        <clipPath id={`${id}-bodyclip`}>
          <rect x={-BODY_W / 2} y={-bodyH} width={BODY_W} height={bodyH + 40} rx={BODY_W / 2} />
        </clipPath>
      </defs>
      {layer !== 'arms' && (
        <>
          {/* corps */}
          <rect x={-BODY_W / 2} y={-bodyH} width={BODY_W} height={bodyH + 40} rx={BODY_W / 2} fill={body} stroke={C.ink} strokeWidth={6} />
          <g clipPath={`url(#${id}-bodyclip)`}>
            {outfit}
            <rect x={-BODY_W / 2} y={-bodyH} width={BODY_W} height={bodyH + 40} fill={`url(#${id}-body)`} />
          </g>
          {/* tête */}
          <g transform={`translate(0 ${headY})`}>
            {hairBack}
            <circle r={R} fill={`url(#${id}-skin)`} stroke={C.ink} strokeWidth={6} />
            <Eyes expr={blink && expr !== 'joie' ? 'endormi' : expr} look={look} />
            {face}
            <Mouth expr={expr} talk={talk} />
            {hair}
          </g>
        </>
      )}
      {layer !== 'body' && (
        <>
          <Arm from={shL} to={hl} side={1} />
          <Arm from={shR} to={hr} side={-1} />
          {inHandR && <g transform={`translate(${hr.x} ${hr.y})`}>{inHandR}</g>}
        </>
      )}
    </g>
  );
};
