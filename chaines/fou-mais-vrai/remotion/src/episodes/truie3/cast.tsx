import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 13 (la truie de Falaise). Repère de la tenue : x ∈ ±80, y de -240 à 20 ;
// tête de rayon 100. Personnages d'illustration : l'huissier, le vicomte (Regnaut Bigaut, sans
// portrait connu), le père (Jouvet Le Maçon), le bourreau (Nicole Morier), l'avocat de la légende,
// le jeune roi Philippe (1131), l'historien d'aujourd'hui et les gens de Falaise : silhouettes
// génériques, sans chercher la ressemblance.

const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Cotte médiévale serrée à la ceinture
const Cotte: React.FC<{ c: string; belt?: string; trim?: string }> = ({ c, belt = '#3a2416', trim }) => (
  <g>
    <Uni c={c} />
    <path d="M -36 -238 Q 0 -206 36 -238" stroke={trim ?? 'rgba(0,0,0,0.25)'} strokeWidth={10} fill="none" />
    <rect x={-80} y={-118} width={160} height={16} fill={belt} />
    <rect x={-10} y={-120} width={20} height={20} fill="#C9A048" stroke={C.ink} strokeWidth={2} />
    <line x1={0} y1={-236} x2={0} y2={-200} stroke="rgba(0,0,0,0.3)" strokeWidth={4} />
  </g>
);
// Robe de magistrat rouge, col de fourrure
const Robe: React.FC = () => (
  <g>
    <Uni c="#9A1E22" />
    <path d="M -80 -240 L 80 -240 L 64 -196 Q 0 -176 -64 -196 Z" fill="#F2ECE0" stroke={C.ink} strokeWidth={4} />
    {[-50, -20, 10, 40].map((x) => <circle key={x} cx={x} cy={-212} r={4} fill="#1a1a1a" />)}
    <line x1={0} y1={-190} x2={0} y2={20} stroke="#6a1214" strokeWidth={6} />
  </g>
);
// Robe noire d'avocat
const RobeNoire: React.FC = () => (
  <g>
    <Uni c="#1E1E24" />
    <path d="M -14 -236 L -16 -190 L 0 -196 L 16 -190 L 14 -236 Z" fill="#F4F1EA" stroke={C.ink} strokeWidth={3} />
  </g>
);
// Tunique royale bleue à fleurs de lys
const Royal: React.FC = () => (
  <g>
    <Uni c="#23428A" />
    {[[-44, -190], [40, -170], [-30, -90], [46, -60], [0, -130]].map(([x, y], i) => (
      <path key={i} d={`M ${x} ${y - 14} q 6 8 0 16 q -6 -8 0 -16 M ${x - 4} ${y} q -12 -4 -10 8 M ${x + 4} ${y} q 12 -4 10 8`} stroke="#E0B040" strokeWidth={4} fill="none" />
    ))}
    <path d="M -80 -240 L 80 -240 L 60 -214 Q 0 -200 -60 -214 Z" fill="#F2ECE0" stroke={C.ink} strokeWidth={3} />
  </g>
);
// Gilet sans manches sur chemise (historien d'aujourd'hui)
const Gilet: React.FC = () => (
  <g>
    <Uni c="#E8E4DA" />
    <path d="M -80 -240 L -24 -240 L -6 -100 L -6 20 L -80 20 Z M 80 -240 L 24 -240 L 6 -100 L 6 20 L 80 20 Z" fill="#4A5A7A" stroke={C.ink} strokeWidth={4} />
    <polygon points="-22,-238 0,-200 22,-238" fill="#F4F1EA" stroke={C.ink} strokeWidth={3} />
  </g>
);

// ---- coiffes
const Chaperon = (c: string) => (
  <g>
    <path d="M -112 60 Q -128 -130 0 -132 Q 128 -130 112 60 Q 100 -40 60 -66 Q 0 -84 -60 -66 Q -100 -40 -112 60 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 60 -120 Q 140 -150 150 -60 Q 128 -100 96 -96 Z" fill={c} stroke={C.ink} strokeWidth={4} />
  </g>
);
const Bonnet = (c: string) => <path d="M -100 -40 Q -104 -128 0 -130 Q 104 -128 100 -40 Q 0 -70 -100 -40 Z" fill={c} stroke={C.ink} strokeWidth={5} />;
const Couronne = (
  <g>
    <path d="M -80 -96 L -80 -150 L -48 -118 L -16 -164 L 16 -118 L 48 -164 L 80 -118 L 80 -96 Z" fill="#E8B830" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={0} cy={-112} r={9} fill="#C0202A" stroke={C.ink} strokeWidth={3} />
  </g>
);
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={C.ink} strokeWidth={5} />;
const Bol = (c: string) => <path d="M -104 0 Q -110 -112 0 -114 Q 110 -112 104 0 L 84 -30 Q 0 -50 -84 -30 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Voile = (c: string) => <path d="M -114 90 Q -126 -128 0 -128 Q 126 -128 114 90 Q 104 -30 70 -60 Q 0 -80 -70 -60 Q -104 -30 -114 90 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Tempes = (c: string) => <path d="M -100 -4 Q -108 -40 -88 -54 Q -78 -26 -92 2 Z M 100 -4 Q 108 -40 88 -54 Q 78 -26 92 2 Z" fill={c} stroke={C.ink} strokeWidth={4} />;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={C.ink} strokeWidth={4} />;
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 36 0 30 Q ${-w / 2} 36 ${-w} 30 Z`} fill={c} stroke={C.ink} strokeWidth={3} />;
const Lunettes = (
  <g fill="#fff" fillOpacity={0.12} stroke={C.ink} strokeWidth={5}>
    <rect x={-56} y={-26} width={44} height={36} rx={10} /><rect x={12} y={-26} width={44} height={36} rx={10} /><line x1={-12} y1={-10} x2={12} y2={-10} />
  </g>
);

const LOOKS2D: Record<string, BeanLook> = {
  // l'huissier : cotte verte, chaperon vert foncé
  huissier: { body: '#3A6A3A', outfit: <Cotte c="#3A6A3A" />, hair: Chaperon('#2A4A2A') },
  // le vicomte de Falaise : robe rouge à col de fourrure, bonnet noir, barbe grise
  vicomte: { body: '#9A1E22', outfit: <Robe />, hair: <g>{Tempes('#A8A298')}{Bonnet('#1a1a1e')}</g>, face: Barbe('#A8A298') },
  // le père (Jouvet Le Maçon) : cotte brune, coupe au bol
  pere: { body: '#8A6A44', outfit: <Cotte c="#8A6A44" belt="#4a2e1a" />, hair: Bol('#4A2A14'), face: Moustache('#4A2A14', 34) },
  // le bourreau (Nicole Morier) : cotte noire, chaperon rouge
  bourreau: { body: '#2A2228', outfit: <Cotte c="#2A2228" belt="#8A1A1A" />, hair: Chaperon('#A81E22') },
  // l'avocat de la légende
  avocat: { body: '#1E1E24', outfit: <RobeNoire />, hair: <g>{Court('#6A4A2A')}<path d="M -60 -100 Q 0 -150 60 -100 L 60 -86 L -60 -86 Z" fill="#1a1a1e" stroke={C.ink} strokeWidth={4} /></g> },
  // le jeune roi Philippe (1131)
  prince: { body: '#23428A', outfit: <Royal />, hair: <g>{Court('#C9A040')}{Couronne}</g> },
  // l'historien d'aujourd'hui
  historien: { body: '#4A5A7A', outfit: <Gilet />, hair: Court('#3A2A1A'), face: Lunettes },
  // gens de Falaise
  paysan1: { body: '#7A5A3A', outfit: <Cotte c="#7A5A3A" />, hair: Bol('#2A1A10') },
  paysan2: { body: '#6A3A4A', outfit: <Cotte c="#6A3A4A" belt="#2a1a12" />, hair: Voile('#F0E8D8') },
  paysan3: { body: '#4A5A6A', outfit: <Cotte c="#4A5A6A" />, hair: Chaperon('#8A6A2A') },
  paysan4: { body: '#8A7A3A', outfit: <Cotte c="#8A7A3A" />, hair: Voile('#B8A888') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon' as const }]),
);
