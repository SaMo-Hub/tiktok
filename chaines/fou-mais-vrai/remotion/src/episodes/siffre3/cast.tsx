import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 8 (Michel Siffre, deux mois sans montre au fond du gouffre de Scarasson, 1962).
// Repère de la tenue : celui de l'ancienne robe (x ∈ ±80, y de -240 à 20) ; tête de rayon 100.
// Michel Siffre a existé : silhouette générique de spéléologue des années 1960 (combinaison, casque à
// lampe), cheveux bruns. Les membres de l'équipe de surface sont des personnages fictifs.

const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Combinaison de spéléo : fermeture, ceinture, poches
const Combi: React.FC<{ c: string; dark: string }> = ({ c, dark }) => (
  <g>
    <Uni c={c} />
    <line x1={0} y1={-236} x2={0} y2={-40} stroke={dark} strokeWidth={6} />
    <rect x={-80} y={-60} width={160} height={18} fill="#3A2A1A" />
    <rect x={-14} y={-64} width={28} height={26} fill="#B8963A" stroke={C.ink} strokeWidth={3} />
    <rect x={-60} y={-190} width={36} height={30} rx={4} fill={dark} stroke={C.ink} strokeWidth={3} />
    <rect x={24} y={-190} width={36} height={30} rx={4} fill={dark} stroke={C.ink} strokeWidth={3} />
    <path d="M -40 -236 L 0 -214 L 40 -236" stroke={dark} strokeWidth={8} fill="none" />
  </g>
);

// Gros pull de laine à motifs (jacquard)
const Pull: React.FC<{ c: string; motif: string }> = ({ c, motif }) => (
  <g>
    <Uni c={c} />
    <rect x={-80} y={-200} width={160} height={30} fill={motif} />
    {[-60, -30, 0, 30, 60].map((x) => <path key={x} d={`M ${x - 10} -185 l 10 -10 l 10 10 l -10 10 Z`} fill={c} />)}
    <rect x={-80} y={-20} width={160} height={40} fill={motif} opacity={0.6} />
    <path d="M -36 -236 Q 0 -214 36 -236" stroke={motif} strokeWidth={12} fill="none" />
  </g>
);

// Anorak à capuche rabattue
const Anorak: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -60 -244 Q 0 -212 60 -244 L 50 -226 Q 0 -200 -50 -226 Z" fill="#E8E0CC" stroke={C.ink} strokeWidth={3} />
    <line x1={0} y1={-214} x2={0} y2={20} stroke={C.ink} strokeWidth={4} />
    <rect x={-66} y={-120} width={40} height={34} rx={4} fill="none" stroke={C.ink} strokeWidth={3} />
    <rect x={26} y={-120} width={40} height={34} rx={4} fill="none" stroke={C.ink} strokeWidth={3} />
  </g>
);

const Casque = (
  <g>
    <path d="M -104 -20 Q -104 -122 0 -124 Q 104 -122 104 -20 Z" fill="#E8C83A" stroke={C.ink} strokeWidth={5} />
    <path d="M -116 -22 L 116 -22 L 112 -8 L -112 -8 Z" fill="#C9A82A" stroke={C.ink} strokeWidth={4} />
    <rect x={-26} y={-110} width={52} height={36} rx={8} fill="#5A5A5A" stroke={C.ink} strokeWidth={4} />
    <circle cx={0} cy={-92} r={13} fill="#FFF4C0" stroke={C.ink} strokeWidth={3} />
  </g>
);
const CheveuxBruns = <path d="M -100 -14 Q -108 -80 -40 -104 Q 30 -120 90 -80 Q 108 -50 100 -14 Q 84 -56 40 -60 Q 50 -76 20 -78 Q -40 -64 -100 -14 Z" fill="#3A2416" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Bonnet = (c: string, pom: string) => (
  <g>
    <path d="M -102 -14 Q -104 -118 0 -120 Q 104 -118 102 -14 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <rect x={-106} y={-34} width={212} height={26} rx={10} fill={pom} stroke={C.ink} strokeWidth={4} />
    <circle cx={0} cy={-126} r={22} fill={pom} stroke={C.ink} strokeWidth={4} />
  </g>
);
const Casquette = (c: string) => (
  <g>
    <path d="M -96 -40 Q -96 -120 0 -122 Q 96 -120 96 -40 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <path d="M -104 -40 Q 0 -56 110 -40 Q 120 -24 76 -20 Q 0 -32 -76 -20 Q -112 -24 -104 -40 Z" fill="#1a1a1a" stroke={C.ink} strokeWidth={4} />
  </g>
);
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 36 0 30 Q ${-w / 2} 36 ${-w} 30 Z`} fill={c} stroke={C.ink} strokeWidth={3} />;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={C.ink} strokeWidth={4} />;
const Lunettes = (
  <g fill="none" stroke={C.ink} strokeWidth={5}>
    <rect x={-56} y={-26} width={44} height={36} rx={8} /><rect x={12} y={-26} width={44} height={36} rx={8} /><line x1={-12} y1={-10} x2={12} y2={-10} />
  </g>
);
const Barbe3j = <path d="M -60 30 Q -50 70 0 76 Q 50 70 60 30" fill="none" stroke="#6A5A4A" strokeWidth={10} strokeDasharray="3 8" />;

const LOOKS2D: Record<string, BeanLook> = {
  // Michel Siffre au fond : combinaison orange, casque jaune à lampe
  michel: { body: '#D8742A', outfit: <Combi c="#D8742A" dark="#9A4A1A" />, hair: Casque },
  // Michel sous la tente, sans casque, barbe qui pousse (fin de séjour)
  michelTente: { body: '#2E4A6A', outfit: <Pull c="#2E4A6A" motif="#E8E0CC" />, hair: CheveuxBruns, face: Barbe3j },
  // Michel en surface, juillet 1962 : pull, cheveux bruns
  michelJuillet: { body: '#2E4A6A', outfit: <Pull c="#2E4A6A" motif="#E8E0CC" />, hair: CheveuxBruns },
  // Équipe de surface (fictive)
  radio: { body: '#3E6A3A', outfit: <Anorak c="#3E6A3A" />, hair: Bonnet('#B0322A', '#F4F1EA'), face: Moustache('#5A3A22') },
  chrono: { body: '#7A3A2A', outfit: <Pull c="#7A3A2A" motif="#E8C070" />, hair: Casquette('#2A3A5A'), face: <g>{Lunettes}{Barbe('#8A5A2A')}</g> },
  notes: { body: '#4A5A8A', outfit: <Anorak c="#4A5A8A" />, hair: Bonnet('#E8B83A', '#2A2A2A') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon' as const }]),
);
