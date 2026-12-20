import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 21 (rails). Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100).
// Repère de la tenue : x ∈ ±80, y de -240 à 20. Personnages d'illustration : l'ingénieur (fil rouge) et deux
// cheminots, génériques.

const INK = C.ink;

// Chemise + gilet haute visibilité orange à bandes réfléchissantes
const Gilet: React.FC<{ chemise: string; gilet?: string; pantalon?: string }> = ({ chemise, gilet = '#F27A1A', pantalon = '#2A3040' }) => (
  <g>
    <rect x={-80} y={-240} width={160} height={260} fill={chemise} />
    <path d="M -80 -240 L -16 -240 L -10 -40 L -80 -40 Z M 80 -240 L 16 -240 L 10 -40 L 80 -40 Z" fill={gilet} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {[-160, -100].map((y) => (
      <g key={y}>
        <rect x={-80} y={y} width={66} height={16} fill="#E8EAEC" stroke={INK} strokeWidth={2} />
        <rect x={14} y={y} width={66} height={16} fill="#E8EAEC" stroke={INK} strokeWidth={2} />
      </g>
    ))}
    <rect x={-80} y={-40} width={160} height={60} fill={pantalon} />
  </g>
);

// Casque de chantier (repère de tête)
const Casque = (c: string, cheveux: string) => (
  <g>
    <path d="M -98 -20 Q -100 -90 -60 -96 L 60 -96 Q 100 -90 98 -20 Q 70 -60 0 -60 Q -70 -60 -98 -20 Z" fill={cheveux} stroke={INK} strokeWidth={5} />
    <path d="M -100 -62 Q -100 -150 0 -154 Q 100 -150 100 -62 Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -128 -62 L 128 -62 L 122 -44 L -122 -44 Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -12 -150 L -12 -66 M 12 -150 L 12 -66" stroke="rgba(0,0,0,0.18)" strokeWidth={8} />
  </g>
);
const Moustache = (c: string) => <path d="M -40 30 Q -20 14 0 24 Q 20 14 40 30 Q 20 38 0 32 Q -20 38 -40 30 Z" fill={c} stroke={INK} strokeWidth={3} />;
const Lunettes = (
  <g fill="none" stroke={INK} strokeWidth={6}>
    <circle cx={-26} cy={0} r={22} /><circle cx={26} cy={0} r={22} /><line x1={-4} y1={0} x2={4} y2={0} />
  </g>
);

const LOOKS2D: Record<string, BeanLook> = {
  // l'ingénieur : casque blanc, lunettes, chemise bleue
  ingenieur: { body: '#3A6AB0', outfit: <Gilet chemise="#3A6AB0" />, hair: Casque('#F4F4F0', '#3a2414'), face: Lunettes },
  // cheminots : casques jaunes
  ouvrier1: { body: '#4A5A6A', outfit: <Gilet chemise="#4A5A6A" />, hair: Casque('#F5D33A', '#1a1410'), face: Moustache('#1a1410') },
  ouvrier2: { body: '#6A4A3A', outfit: <Gilet chemise="#6A4A3A" gilet="#E8E030" />, hair: Casque('#F5D33A', '#8a5a2a') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
