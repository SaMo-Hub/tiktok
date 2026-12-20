import React from 'react';
import { C } from '../../lib/theme';
import { LOOKS as BASE } from '../jarre/cast';

// Personnages de l'épisode 3 en 3D : ceux de la v1 (Zhang Heng, l'empereur, les rivaux, le messager)
// plus les gardes et les courtisans qui peuplent la salle.

const Robe: React.FC<{ collar: string; belt: string }> = ({ collar, belt }) => (
  <g>
    <path d="M -50 -236 L 22 -120 M 50 -236 L -8 -150" fill="none" stroke={collar} strokeWidth={16} strokeLinecap="round" />
    <rect x={-75} y={-104} width={150} height={26} fill={belt} stroke={C.ink} strokeWidth={4} />
  </g>
);

// Armure en écailles (rangées d'arcs) pour les gardes
const Armor: React.FC = () => (
  <g>
    {Array.from({ length: 7 }, (_, r) => (
      <g key={r}>
        {Array.from({ length: 6 }, (_, c) => (
          <path key={c} d={`M ${-75 + c * 26 + (r % 2) * 13} ${-215 + r * 24} a 13 12 0 0 0 26 0`} fill="#9aa3ad" stroke={C.ink} strokeWidth={3} />
        ))}
      </g>
    ))}
    <rect x={-75} y={-50} width={150} height={20} fill="#7a2a22" stroke={C.ink} strokeWidth={4} />
  </g>
);

export const LOOKS = {
  ...BASE,
  // Garde impérial : casque à crête rouge, armure d'écailles, tunique rouge
  garde: {
    body: '#8e2a22',
    outfit: <Armor />,
    hair: (
      <g>
        <path d="M -96 -20 Q -98 -100 0 -106 Q 98 -100 96 -20 L 96 -36 Q 0 -52 -96 -36 Z" fill="#7d8792" stroke={C.ink} strokeWidth={6} />
        <path d="M -8 -104 Q 0 -150 30 -160 Q 14 -130 10 -104 Z" fill="#c8281c" stroke={C.ink} strokeWidth={4} />
        <path d="M -96 -36 Q -110 10 -92 30 M 96 -36 Q 110 10 92 30" fill="none" stroke="#7d8792" strokeWidth={14} strokeLinecap="round" />
      </g>
    ),
  },
  // Courtisans : robes vert jade ou brunes, bonnet bas
  courtisan: {
    body: '#2f6b4f',
    outfit: <Robe collar="#e8dcc0" belt="#3a1a12" />,
    hair: <path d="M -60 -88 L -54 -130 Q 0 -146 54 -130 L 60 -88 Q 0 -100 -60 -88 Z" fill="#1e1a1a" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />,
  },
  courtisan2: {
    body: '#7a5230',
    outfit: <Robe collar="#e8dcc0" belt="#2a1a12" />,
    hair: <path d="M -98 -20 Q -98 -100 0 -104 Q 98 -100 98 -20 Q 60 -64 0 -66 Q -60 -64 -98 -20 Z" fill="#2a1a12" stroke={C.ink} strokeWidth={5} />,
  },
};

export type Who = keyof typeof LOOKS;
