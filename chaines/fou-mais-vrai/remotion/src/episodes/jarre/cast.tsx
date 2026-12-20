import React from 'react';
import { C } from '../../lib/theme';

// Apparence des personnages de l'épisode 3 (cour des Han, IIᵉ siècle).
// Zhang Heng est réel mais sans portrait d'époque : on le reconnaît à sa robe indigo et son bonnet de lettré.

export type Who = 'zhang' | 'empereur' | 'rival' | 'messager';

type Look = { body: string; outfit?: React.ReactNode; hairBack?: React.ReactNode; hair?: React.ReactNode; face?: React.ReactNode };

// Col croisé des robes Han : pans qui se croisent en Y, ceinture large
const Robe: React.FC<{ collar: string; belt: string }> = ({ collar, belt }) => (
  <g>
    <path d="M -50 -236 L 22 -120 M 50 -236 L -8 -150" fill="none" stroke={collar} strokeWidth={16} strokeLinecap="round" />
    <path d="M -50 -236 L 22 -120 M 50 -236 L -8 -150" fill="none" stroke={C.ink} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
    <rect x={-75} y={-104} width={150} height={26} fill={belt} stroke={C.ink} strokeWidth={4} />
    <path d="M 18 -78 L 10 -24 M 30 -78 L 36 -30" stroke={belt} strokeWidth={8} strokeLinecap="round" />
  </g>
);

export const LOOKS: Record<Who, Look> = {
  // Zhang Heng : robe indigo, bonnet noir de lettré, fine moustache tombante et barbiche
  zhang: {
    body: '#2F4A7A',
    outfit: <Robe collar="#F4F1EA" belt="#B8862E" />,
    hair: (
      <g>
        <path d="M -92 -40 Q -96 -88 -40 -100 Q 0 -108 40 -100 Q 96 -88 92 -40 Q 60 -64 0 -66 Q -60 -64 -92 -40 Z" fill="#1E1A1A" stroke={C.ink} strokeWidth={5} />
        <path d="M -34 -96 L -30 -150 Q 0 -166 34 -150 L 34 -98 Z" fill="#1E1A1A" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <line x1={-46} y1={-150} x2={46} y2={-150} stroke="#B8862E" strokeWidth={8} strokeLinecap="round" />
      </g>
    ),
    face: (
      <g fill="none" stroke={C.ink} strokeLinecap="round">
        <path d="M -6 26 Q -34 30 -44 70" strokeWidth={6} />
        <path d="M 6 26 Q 34 30 44 70" strokeWidth={6} />
        <path d="M 0 74 L 0 104" strokeWidth={9} />
      </g>
    ),
  },
  // L'empereur : robe noire bordée d'or, couronne plate à pampilles de perles (mianguan)
  empereur: {
    body: '#1E1A1A',
    outfit: <Robe collar="#C8141C" belt="#D9B45A" />,
    hair: (
      <g>
        <path d="M -60 -90 L -50 -130 L 50 -130 L 60 -90 Z" fill="#1E1A1A" stroke={C.ink} strokeWidth={5} />
        <rect x={-130} y={-150} width={260} height={22} rx={4} fill="#1E1A1A" stroke="#D9B45A" strokeWidth={5} />
        {[-110, -80, -50, -20, 10, 40, 70, 100].map((x) => (
          <g key={x}>
            <line x1={x + 10} y1={-128} x2={x + 10} y2={-62} stroke="#D9B45A" strokeWidth={3} />
            {[-110, -92, -74].map((y) => <circle key={y} cx={x + 10} cy={y} r={6} fill={x % 20 ? '#C8141C' : '#5E9C8A'} />)}
          </g>
        ))}
      </g>
    ),
    face: <path d="M -24 70 Q 0 120 24 70" fill="#1E1A1A" stroke={C.ink} strokeWidth={4} />,
  },
  // Un rival de la cour : robe rouge, haut bonnet noir, petite moustache
  rival: {
    body: '#9A2A22',
    outfit: <Robe collar="#E8D9B0" belt="#3A1A12" />,
    hair: <path d="M -60 -86 L -54 -170 Q 0 -190 54 -170 L 60 -86 Q 0 -100 -60 -86 Z" fill="#1E1A1A" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />,
    face: <path d="M -26 24 Q -12 16 0 22 Q 12 16 26 24" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />,
  },
  // Le messager : tunique de voyage brune poussiéreuse, bandeau
  messager: {
    body: '#7A5A3A',
    outfit: <Robe collar="#C9A060" belt="#3A2A1A" />,
    hair: <path d="M -98 -40 Q -90 -96 0 -102 Q 90 -96 98 -40 L 98 -54 Q 0 -70 -98 -54 Z" fill="#B5302A" stroke={C.ink} strokeWidth={5} />,
  },
};
