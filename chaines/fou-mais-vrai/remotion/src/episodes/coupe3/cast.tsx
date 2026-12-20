import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 28 (le chien qui a retrouvé la Coupe du monde volée, Londres, 1966).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnes réelles (David Corbett, le maître chanteur) : silhouettes d'époque, sans chercher la ressemblance.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Gilet de laine sur chemise (David)
const Cardigan: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c="#E8E4DA" />
    <path d="M -80 -240 L -18 -240 L 6 -40 L -80 -40 Z M 80 -240 L 18 -240 L -6 -40 L 80 -40 Z" fill={c} stroke={INK} strokeWidth={4} />
    <polygon points="-22,-240 0,-206 22,-240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    {[-200, -160, -120, -80].map((y) => <circle key={y} cx={10} cy={y} r={6} fill="#5A3A22" stroke={INK} strokeWidth={2} />)}
    <rect x={-80} y={-40} width={160} height={60} fill="#3A3E4A" />
  </g>
);
// Tunique de policier londonien : bleu nuit, boutons argent, matricule au col
const Tunique: React.FC = () => (
  <g>
    <Uni c="#1E2436" />
    <rect x={-80} y={-240} width={160} height={22} fill="#161A28" />
    <text x={-50} y={-224} fontSize={16} fontWeight={900} fill="#D8DCE4">PC</text>
    {[-200, -160, -120, -80].map((y) => <circle key={y} cx={0} cy={y} r={7} fill="#D8DCE4" stroke={INK} strokeWidth={2} />)}
    {[-60, 20].map((x) => <rect key={x} x={x} y={-196} width={40} height={28} fill="#1A2030" stroke={INK} strokeWidth={3} />)}
    <rect x={-80} y={-70} width={160} height={14} fill="#121622" />
  </g>
);
// Imperméable mastic ceinturé (inspecteur)
const Impermeable: React.FC<{ c?: string }> = ({ c = '#C8B488' }) => (
  <g>
    <Uni c={c} />
    <polygon points="-30,-240 0,-170 30,-240" fill="#F4F1EA" stroke={INK} strokeWidth={4} />
    <polygon points="-8,-236 8,-236 6,-186 0,-172 -6,-186" fill="#6A1E22" stroke={INK} strokeWidth={3} />
    <path d="M -30 -240 L -64 -150 L -10 -60 M 30 -240 L 64 -150 L 10 -60" stroke={INK} strokeWidth={4} fill="none" />
    <rect x={-80} y={-100} width={160} height={16} fill="#A8946A" stroke={INK} strokeWidth={2} />
  </g>
);
const Costume: React.FC<{ c: string; tie: string }> = ({ c, tie }) => (
  <g>
    <Uni c={c} />
    <polygon points="-28,-236 0,-168 28,-236" fill="#F4F1EA" stroke={INK} strokeWidth={4} />
    <polygon points="-8,-232 8,-232 6,-180 0,-166 -6,-180" fill={tie} stroke={INK} strokeWidth={4} />
    <path d="M -30 -236 L -52 -170 L -8 -100 M 30 -236 L 52 -170 L 8 -100" stroke={INK} strokeWidth={4} fill="none" />
  </g>
);
// Uniforme de gardien d'exposition
const Gardien: React.FC = () => (
  <g>
    <Uni c="#2A3A5A" />
    {[-200, -160, -120].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#C8A048" stroke={INK} strokeWidth={2} />)}
    <rect x={-62} y={-210} width={34} height={14} fill="#C8A048" stroke={INK} strokeWidth={2} />
  </g>
);
// Veste de tweed (le maître chanteur, ancien soldat)
const Tweed: React.FC = () => (
  <g>
    <Uni c="#6A5A44" />
    {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-80 + i * 20} y1={-240} x2={-80 + i * 20} y2={20} stroke="#5A4A36" strokeWidth={3} />)}
    <polygon points="-26,-240 0,-190 26,-240" fill="#D8D0C0" stroke={INK} strokeWidth={3} />
    <path d="M -26 -240 L -50 -170 L -6 -90 M 26 -240 L 50 -170 L 6 -90" stroke={INK} strokeWidth={4} fill="none" />
  </g>
);
// Maillot de l'Angleterre de la finale (rouge, col blanc), short blanc
const Maillot: React.FC<{ n: number }> = ({ n }) => (
  <g>
    <Uni c="#C8282A" />
    <path d="M -30 -240 Q 0 -214 30 -240" fill="none" stroke="#F4F1EA" strokeWidth={12} />
    <circle cx={-44} cy={-196} r={13} fill="#F4F1EA" stroke={INK} strokeWidth={2} />
    <text x={22} y={-150} fontSize={56} fontWeight={1000} fill="#F4F1EA" textAnchor="middle">{n}</text>
    <rect x={-80} y={-50} width={160} height={70} fill="#F4F1EA" />
  </g>
);
// Survêtement sombre (voleurs de 1983)
const Sombre: React.FC = () => (
  <g>
    <Uni c="#26262E" />
    <path d="M 0 -240 L 0 20" stroke="#3A3A44" strokeWidth={6} />
  </g>
);

// ---- coiffures et chapeaux (repère de tête, rayon 100)
const Banane = (c: string) => <path d="M -98 -20 Q -104 -110 -10 -122 Q 70 -128 98 -60 Q 100 -40 98 -20 Q 70 -70 10 -76 Q -60 -76 -98 -20 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Meche = (c: string) => <path d="M -98 -26 Q -100 -110 0 -112 Q 100 -110 98 -26 Q 60 -64 -10 -50 Q -60 -60 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Chauve = (c: string) => <path d="M -100 10 Q -104 -40 -84 -60 Q -70 -30 -60 -10 Z M 100 10 Q 104 -40 84 -60 Q 70 -30 60 -10 Z" fill={c} stroke={INK} strokeWidth={4} />;
// Casque de bobby (custodian helmet) à plaque argent
const Casque = (
  <g>
    <path d="M -86 -52 Q -96 -150 -40 -198 Q 0 -222 40 -198 Q 96 -150 86 -52 Z" fill="#161A28" stroke={INK} strokeWidth={5} />
    <path d="M -96 -52 Q 0 -66 96 -52 Q 92 -36 0 -42 Q -92 -36 -96 -52 Z" fill="#161A28" stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-206} r={10} fill="#D8DCE4" stroke={INK} strokeWidth={2} />
    <path d="M -22 -150 L 0 -128 L 22 -150 L 22 -106 L 0 -92 L -22 -106 Z" fill="#D8DCE4" stroke={INK} strokeWidth={3} />
  </g>
);
// Feutre (trilby) de l'inspecteur
const Trilby = (c: string) => (
  <g>
    <path d="M -118 -50 Q 0 -70 118 -50 Q 112 -32 0 -38 Q -112 -32 -118 -50 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -76 -52 Q -82 -140 -20 -132 Q 0 -114 20 -132 Q 82 -140 76 -52 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-76} y={-74} width={152} height={18} fill="#2A2018" />
  </g>
);
// Casquette plate (flat cap)
const Gapette = (c: string) => (
  <g>
    <path d="M -96 -46 Q -110 -130 0 -128 Q 104 -128 100 -56 Q 120 -50 132 -40 Q 80 -30 0 -40 Q -60 -40 -96 -46 Z" fill={c} stroke={INK} strokeWidth={5} />
  </g>
);
// Casquette à visière de gardien
const Visiere = (c: string) => (
  <g>
    <path d="M -96 -56 Q -112 -140 0 -136 Q 112 -140 96 -56 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-92} y={-80} width={184} height={22} fill="#141824" stroke={INK} strokeWidth={3} />
    <path d="M -90 -54 Q 0 -66 90 -54 Q 80 -28 0 -32 Q -80 -28 -90 -54 Z" fill="#141414" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-100} r={11} fill="#C8A048" stroke={INK} strokeWidth={2} />
  </g>
);
// Bonnet noir (voleur)
const Bonnet = <path d="M -100 -10 Q -108 -128 0 -132 Q 108 -128 100 -10 L 100 -40 Q 0 -60 -100 -40 Z" fill="#141418" stroke={INK} strokeWidth={5} />;

// ---- visages
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Lunettes = <g fill="none" stroke={INK} strokeWidth={5}><circle cx={-26} cy={-6} r={22} /><circle cx={26} cy={-6} r={22} /><line x1={-4} y1={-6} x2={4} y2={-6} /></g>;
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;
const Foulard = <path d="M -86 24 Q 0 40 86 24 L 80 90 Q 0 110 -80 90 Z" fill="#2A2A34" stroke={INK} strokeWidth={4} />;

const LOOKS2D: Record<string, BeanLook> = {
  // David Corbett, batelier de la Tamise, 26 ans (fil rouge)
  david: { body: '#B8864A', outfit: <Cardigan c="#B8864A" />, hair: Banane('#3A2414'), face: Sourcils('#3A2414') },
  // policiers en uniforme
  bobby: { body: '#1E2436', outfit: <Tunique />, hair: Casque, face: Sourcils('#4a3020') },
  bobby2: { body: '#1E2436', outfit: <Tunique />, hair: Casque, face: <g>{Sourcils('#8a5a2a')}{Moustache('#8a5a2a', 36)}</g> },
  // inspecteurs de Scotland Yard
  inspecteur: { body: '#C8B488', outfit: <Impermeable />, hair: Trilby('#4A4038'), face: <g>{Sourcils('#2a2018')}{Moustache('#2a2018', 46)}</g> },
  inspecteur2: { body: '#4A4E5A', outfit: <Costume c="#4A4E5A" tie="#1E3A6A" />, hair: Chauve('#8A8478'), face: <g>{Lunettes}{Sourcils('#6a6458')}</g> },
  // gardien de l'exposition
  garde: { body: '#2A3A5A', outfit: <Gardien />, hair: Visiere('#2A3A5A'), face: <g>{Sourcils('#9a9a9a')}{Moustache('#B8B4AC', 40)}</g> },
  // le maître chanteur (ancien soldat)
  chanteur: { body: '#6A5A44', outfit: <Tweed />, hair: Gapette('#5A4A3A'), face: <g>{Sourcils('#3a2a1a')}{Moustache('#3a2a1a', 44)}</g> },
  // joueurs de l'Angleterre championne
  joueur: { body: '#C8282A', outfit: <Maillot n={9} />, hair: Meche('#C8A050'), face: Sourcils('#A8803a') },
  joueur2: { body: '#C8282A', outfit: <Maillot n={6} />, hair: Court('#2A1A10'), face: Sourcils('#2a1a10') },
  joueur3: { body: '#C8282A', outfit: <Maillot n={4} />, hair: Chauve('#6A4A2A'), face: Sourcils('#4a3020') },
  // les voleurs de Rio (1983)
  voleur: { body: '#26262E', outfit: <Sombre />, hair: Bonnet, face: Foulard },
  voleur2: { body: '#26262E', outfit: <Sombre />, hair: Bonnet, face: <g>{Sourcils('#141414')}{Foulard}</g> },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
