import React from 'react';
import { C } from '../../lib/theme';

// Apparence des personnages de l'épisode (accessoires = identité, STYLE.md §2).
// Aucun n'est une personne réelle : ce sont des figures génériques.

export type Who = 'fonctionnaire' | 'chasseur';

type Look = {
  body: string;
  outfit?: React.ReactNode;
  hairBack?: React.ReactNode;
  hair?: React.ReactNode;
  face?: React.ReactNode;
};

const TAIL = '#C99393';

// Botte de queues de rat tenue à la main (repère local de la main)
export const TailBunch: React.FC = () => (
  <g fill="none" strokeLinecap="round">
    {[-26, -12, 2, 16, 28].map((dx, i) => {
      const d = `M 0 0 Q ${dx * 0.6} 30 ${dx} 52 T ${dx * 1.2 + (i % 2 ? 10 : -10)} ${96 + i * 6}`;
      return (
        <g key={dx}>
          <path d={d} stroke={C.ink} strokeWidth={13} />
          <path d={d} stroke={TAIL} strokeWidth={7} />
        </g>
      );
    })}
    <rect x={-20} y={-12} width={40} height={18} rx={6} fill="#B5462E" stroke={C.ink} strokeWidth={5} />
  </g>
);

export const LOOKS: Record<Who, Look> = {
  // Le fonctionnaire du service d'hygiène : costume blanc, nœud papillon, lunettes rondes, moustache en guidon
  fonctionnaire: {
    body: '#ECE6D8',
    outfit: (
      <g>
        <path d="M -40 -236 L -6 -150 L -18 -236 Z M 40 -236 L 6 -150 L 18 -236 Z" fill="#D9D1C0" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 0 -214 L -24 -228 L -24 -200 Z M 0 -214 L 24 -228 L 24 -200 Z" fill="#2A1D17" />
        {[-128, -96].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#C9BFA9" stroke={C.ink} strokeWidth={3} />)}
        <rect x={20} y={-178} width={28} height={10} rx={3} fill="#C8141C" stroke={C.ink} strokeWidth={3} />
      </g>
    ),
    face: (
      <g>
        <circle cx={-34} cy={-6} r={23} fill="#fff" fillOpacity={0.18} stroke={C.ink} strokeWidth={5} />
        <circle cx={34} cy={-6} r={23} fill="#fff" fillOpacity={0.18} stroke={C.ink} strokeWidth={5} />
        <path d="M -11 -8 Q 0 -14 11 -8" fill="none" stroke={C.ink} strokeWidth={5} />
        <path d="M -4 22 Q -30 10 -50 22 Q -62 28 -60 14 Q -58 30 -38 32 Q -16 32 -4 26 Z M 4 22 Q 30 10 50 22 Q 62 28 60 14 Q 58 30 38 32 Q 16 32 4 26 Z" fill="#3B2416" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      </g>
    ),
    hair: (
      <path d="M -98 -22 Q -100 -94 -20 -102 Q 70 -108 98 -28 Q 80 -60 40 -70 L 30 -54 L 20 -72 Q -40 -78 -98 -22 Z" fill="#2B1E16" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    ),
  },
  // Le chasseur de rats : tunique brune à brandebourgs, chapeau conique de paille (nón lá)
  chasseur: {
    body: '#7A5230',
    outfit: (
      <g>
        <path d="M -20 -232 Q 0 -214 20 -232" fill="none" stroke={C.ink} strokeWidth={5} />
        {[-180, -140, -100, -60].map((y) => (
          <g key={y}>
            <line x1={-14} y1={y} x2={14} y2={y} stroke="#E8D9B0" strokeWidth={5} strokeLinecap="round" />
            <circle cx={0} cy={y} r={5} fill="#E8D9B0" stroke={C.ink} strokeWidth={2} />
          </g>
        ))}
        <rect x={-70} y={-40} width={140} height={14} fill="#4A3220" />
      </g>
    ),
    hair: (
      <g>
        <path d="M -162 -40 L 0 -182 L 162 -40 Q 0 -18 -162 -40 Z" fill="#E2C07A" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        {[-110, -56, 0, 56, 110].map((x) => (
          <line key={x} x1={0} y1={-178} x2={x * 1.3} y2={-32 + Math.abs(x) * -0.05} stroke="#B8924C" strokeWidth={4} />
        ))}
        <path d="M -118 -62 Q 0 -44 118 -62" fill="none" stroke="#B8924C" strokeWidth={4} />
        <path d="M -150 -42 Q 0 -20 150 -42" fill="none" stroke="#FFF1C4" strokeOpacity={0.6} strokeWidth={4} />
      </g>
    ),
  },
};
