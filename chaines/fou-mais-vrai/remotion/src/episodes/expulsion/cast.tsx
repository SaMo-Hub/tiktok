import React from 'react';
import { C } from '../../lib/theme';

// Apparence des personnages de l'épisode 4. Tani est une personne réelle (cas rapporté par le NYT) :
// on le dessine en salarié japonais ordinaire, sans caricature, avec sympathie.

export type Who = 'tani' | 'patron' | 'collegue' | 'collegue2' | 'juge' | 'porteparole';

type Look = { body: string; outfit?: React.ReactNode; hairBack?: React.ReactNode; hair?: React.ReactNode; face?: React.ReactNode };

// Chemise blanche, cravate, badge d'entreprise
const Shirt: React.FC<{ tie: string; jacket?: string }> = ({ tie, jacket }) => (
  <g>
    {jacket && <path d="M -70 -240 L -10 -110 L -70 40 Z M 70 -240 L 10 -110 L 70 40 Z" fill={jacket} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />}
    <polygon points="-30,-232 0,-160 30,-232" fill="#FFFFFF" stroke={C.ink} strokeWidth={4} />
    <polygon points="-9,-214 9,-214 6,-150 0,-136 -6,-150" fill={tie} stroke={C.ink} strokeWidth={4} />
    <rect x={22} y={-160} width={30} height={40} rx={4} fill="#F4F1EA" stroke={C.ink} strokeWidth={3} />
    <line x1={37} y1={-200} x2={37} y2={-160} stroke="#2F6B9A" strokeWidth={3} />
  </g>
);

export const LOOKS: Record<Who, Look> = {
  // Shusaku Tani : chemise blanche, cravate grise, lunettes, cheveux grisonnants
  tani: {
    body: '#E9EEF2',
    outfit: <Shirt tie="#6B7280" />,
    hair: <path d="M -98 -26 Q -100 -96 -10 -104 Q 80 -106 98 -30 Q 74 -60 30 -64 Q -40 -70 -98 -26 Z" fill="#8A8A8A" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />,
    face: (
      <g>
        <rect x={-58} y={-24} width={46} height={32} rx={10} fill="#fff" fillOpacity={0.15} stroke={C.ink} strokeWidth={5} />
        <rect x={12} y={-24} width={46} height={32} rx={10} fill="#fff" fillOpacity={0.15} stroke={C.ink} strokeWidth={5} />
        <line x1={-12} y1={-10} x2={12} y2={-10} stroke={C.ink} strokeWidth={5} />
      </g>
    ),
  },
  // Le patron : costume sombre, crâne dégarni, grand sourire de façade
  patron: {
    body: '#2B3440',
    outfit: <Shirt tie="#B5302A" jacket="#1F2630" />,
    hairBack: <g fill="#3A3A3A" stroke={C.ink} strokeWidth={5}><ellipse cx={-92} cy={-14} rx={18} ry={30} /><ellipse cx={92} cy={-14} rx={18} ry={30} /></g>,
  },
  collegue: {
    body: '#E9EEF2',
    outfit: <Shirt tie="#2F4F7F" />,
    hair: <path d="M -98 -24 Q -100 -100 0 -104 Q 100 -100 98 -24 Q 70 -70 0 -70 Q -70 -70 -98 -24 Z" fill="#1E1A1A" stroke={C.ink} strokeWidth={5} />,
  },
  collegue2: {
    body: '#F4E3E8',
    outfit: <Shirt tie="#8A2A4A" />,
    hairBack: <path d="M -104 -10 Q -110 70 -70 110 L 70 110 Q 110 70 104 -10 Z" fill="#2A1A14" stroke={C.ink} strokeWidth={5} />,
    hair: <path d="M -100 -20 Q -96 -104 0 -106 Q 96 -104 100 -20 Q 40 -60 -20 -70 Q -60 -60 -100 -20 Z" fill="#2A1A14" stroke={C.ink} strokeWidth={5} />,
  },
  // Le juge : robe noire
  juge: {
    body: '#1E1A1A',
    outfit: <polygon points="-30,-232 0,-170 30,-232" fill="#FFFFFF" stroke={C.ink} strokeWidth={4} />,
    hair: <path d="M -98 -30 Q -96 -100 0 -104 Q 96 -100 98 -30 Q 60 -64 0 -66 Q -60 -64 -98 -30 Z" fill="#B0B0B0" stroke={C.ink} strokeWidth={5} />,
  },
  // Le porte-parole d'entreprise : costume bleu
  porteparole: {
    body: '#2F4F7F',
    outfit: <Shirt tie="#C9A060" jacket="#243F66" />,
    hair: <path d="M -98 -30 Q -96 -104 0 -106 Q 96 -104 98 -30 Q 50 -80 -40 -64 Q -70 -56 -98 -30 Z" fill="#1E1A1A" stroke={C.ink} strokeWidth={5} />,
  },
};
