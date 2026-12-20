import React from 'react';
import { C } from '../../lib/theme';

// Apparence des personnages de l'épisode (accessoires = identité, STYLE.md §2)

export type Who = 'otto' | 'ernest' | 'copieur' | 'archiviste';

type Look = {
  body: string;
  outfit?: React.ReactNode;
  hairBack?: React.ReactNode;
  hair?: React.ReactNode;
  face?: React.ReactNode;
};

export const LOOKS: Record<Who, Look> = {
  // Otto G. Lindberg : visière verte de dessinateur, lunettes rondes, moustache grise
  otto: {
    body: '#6B4226',
    outfit: (
      <g>
        <polygon points="-34,-232 0,-150 34,-232" fill="#F2EEE4" stroke={C.ink} strokeWidth={5} />
        <polygon points="-9,-214 9,-214 6,-160 0,-148 -6,-160" fill="#2F6B4A" stroke={C.ink} strokeWidth={4} />
        {[-120, -88, -56].map((y) => <circle key={y} cx={22} cy={y} r={6} fill="#E8C35A" stroke={C.ink} strokeWidth={3} />)}
      </g>
    ),
    hairBack: (
      <g fill="#9A9288" stroke={C.ink} strokeWidth={5}>
        <ellipse cx={-92} cy={-10} rx={22} ry={34} />
        <ellipse cx={92} cy={-10} rx={22} ry={34} />
      </g>
    ),
    face: (
      <g>
        <circle cx={-34} cy={-6} r={24} fill="#fff" fillOpacity={0.18} stroke={C.ink} strokeWidth={5} />
        <circle cx={34} cy={-6} r={24} fill="#fff" fillOpacity={0.18} stroke={C.ink} strokeWidth={5} />
        <path d="M -10 -8 Q 0 -14 10 -8" fill="none" stroke={C.ink} strokeWidth={5} />
        <path d="M -34 30 Q -20 12 0 22 Q 20 12 34 30 Q 18 28 0 30 Q -18 28 -34 30 Z" fill="#8C857C" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      </g>
    ),
    hair: (
      <g>
        <path d="M -97 -40 Q 0 -86 97 -40 L 92 -58 Q 0 -104 -92 -58 Z" fill="#2E8B57" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -76 -52 Q 0 -40 76 -52 Q 44 -26 0 -28 Q -44 -26 -76 -52 Z" fill="#3FA86C" fillOpacity={0.75} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      </g>
    ),
  },
  // Ernest Alpers : chemise bleue, bretelles, nœud papillon rouge, cheveux gominés
  ernest: {
    body: '#3F6FB5',
    outfit: (
      <g>
        <line x1={-38} y1={-240} x2={-30} y2={0} stroke={C.ink} strokeWidth={9} />
        <line x1={38} y1={-240} x2={30} y2={0} stroke={C.ink} strokeWidth={9} />
        <path d="M 0 -214 L -26 -228 L -26 -200 Z M 0 -214 L 26 -228 L 26 -200 Z" fill="#C8141C" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={0} cy={-214} r={7} fill="#C8141C" stroke={C.ink} strokeWidth={4} />
      </g>
    ),
    hair: (
      <g>
        <path d="M -98 -18 Q -104 -92 -10 -104 Q 70 -110 98 -30 Q 70 -66 30 -70 Q -30 -74 -60 -52 Q -84 -40 -98 -18 Z" fill="#3B2416" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -40 -96 Q -30 -78 -44 -60" fill="none" stroke="#6B4A34" strokeWidth={5} strokeLinecap="round" />
      </g>
    ),
  },
  // Le copieur anonyme : chapeau melon, fine moustache, costume gris
  copieur: {
    body: '#5B5F66',
    outfit: (
      <g>
        <polygon points="-30,-232 0,-160 30,-232" fill="#E9E4D8" stroke={C.ink} strokeWidth={5} />
        <polygon points="-8,-214 8,-214 5,-150 0,-140 -5,-150" fill="#2A1D17" />
      </g>
    ),
    face: <path d="M -30 24 Q -14 16 0 22 Q 14 16 30 24" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />,
    hair: (
      <g>
        <ellipse cx={0} cy={-62} rx={128} ry={18} fill="#1E1A1A" stroke={C.ink} strokeWidth={5} />
        <path d="M -72 -66 Q -76 -150 0 -152 Q 76 -150 72 -66 Z" fill="#2A2424" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -70 -80 Q 0 -70 70 -80" fill="none" stroke="#7A2E2E" strokeWidth={10} />
      </g>
    ),
  },
  // L'archiviste de Rand McNally : costume marine, lunettes carrées, cheveux gris
  archiviste: {
    body: '#2F4F7F',
    outfit: (
      <g>
        <polygon points="-30,-232 0,-164 30,-232" fill="#F2EEE4" stroke={C.ink} strokeWidth={5} />
        <polygon points="-9,-216 9,-216 6,-160 0,-150 -6,-160" fill="#B5302A" stroke={C.ink} strokeWidth={4} />
        <rect x={26} y={-150} width={26} height={8} fill="#F2EEE4" stroke={C.ink} strokeWidth={3} />
      </g>
    ),
    face: (
      <g>
        <rect x={-58} y={-26} width={46} height={36} rx={8} fill="#fff" fillOpacity={0.18} stroke={C.ink} strokeWidth={5} />
        <rect x={12} y={-26} width={46} height={36} rx={8} fill="#fff" fillOpacity={0.18} stroke={C.ink} strokeWidth={5} />
        <line x1={-12} y1={-12} x2={12} y2={-12} stroke={C.ink} strokeWidth={5} />
      </g>
    ),
    hair: (
      <path d="M -96 -30 Q -98 -96 -6 -102 Q 84 -104 98 -30 Q 74 -62 20 -66 L 6 -48 L -4 -66 Q -60 -66 -96 -30 Z" fill="#A8A29A" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    ),
  },
};
