import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 37 (Violet Jessop : Olympic 1911, Titanic 1912, Britannic 1916).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnes réelles (Jessop, l'officier) : silhouettes d'époque, sans chercher la ressemblance.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Hôtesse de 1911 : robe sombre, col et manchettes blancs, long tablier blanc
const Hotesse: React.FC<{ robe?: string }> = ({ robe = '#26304A' }) => (
  <g>
    <Uni c={robe} />
    <path d="M -34 -240 Q 0 -214 34 -240 L 26 -226 Q 0 -206 -26 -226 Z" fill="#F6F4EE" stroke={INK} strokeWidth={3} />
    <path d="M -54 -176 L 54 -176 L 66 20 L -66 20 Z" fill="#F6F4EE" stroke={INK} strokeWidth={4} />
    <path d="M -54 -176 L -40 -236 M 54 -176 L 40 -236" stroke="#F6F4EE" strokeWidth={10} />
    <rect x={-58} y={-182} width={116} height={14} fill="#E8E4D8" stroke={INK} strokeWidth={3} />
  </g>
);
// Infirmière VAD de 1916 : robe bleu-gris, tablier blanc à croix rouge
const Infirmiere: React.FC = () => (
  <g>
    <Uni c="#6A86A8" />
    <path d="M -56 -236 L 56 -236 L 66 20 L -66 20 Z" fill="#F6F4EE" stroke={INK} strokeWidth={4} />
    <rect x={-14} y={-210} width={28} height={70} fill="#D8302A" />
    <rect x={-35} y={-189} width={70} height={28} fill="#D8302A" />
  </g>
);
// Uniforme d'officier de marine : veste croisée bleu nuit, boutons dorés
const Officier: React.FC = () => (
  <g>
    <Uni c="#1C2238" />
    <polygon points="-30,-240 0,-180 30,-240" fill="#F6F4EE" stroke={INK} strokeWidth={3} />
    <path d="M -8 -226 L 8 -226 L 4 -186 L -4 -186 Z" fill="#141414" />
    {[-170, -130, -90].map((y) => <g key={y}><circle cx={-26} cy={y} r={7} fill="#E8C048" stroke={INK} strokeWidth={2} /><circle cx={26} cy={y} r={7} fill="#E8C048" stroke={INK} strokeWidth={2} /></g>)}
    {[-60, -48].map((y) => <line key={y} x1={-80} y1={y} x2={-50} y2={y} stroke="#E8C048" strokeWidth={5} />)}
  </g>
);
// Manteau de fourrure (passagère de première)
const Fourrure: React.FC<{ c?: string }> = ({ c = '#6A4A3A' }) => (
  <g>
    <Uni c={c} />
    <path d="M -80 -240 Q -40 -200 -60 -150 Q -20 -170 0 -150 Q 20 -170 60 -150 Q 40 -200 80 -240 Z" fill="#E8DCC8" stroke={INK} strokeWidth={4} />
    <line x1={0} y1={-150} x2={0} y2={20} stroke={INK} strokeWidth={4} />
  </g>
);
// Gilet de sauvetage de liège (blanc, en blocs) sur un manteau
const Gilet: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <rect x={-70} y={-232} width={140} height={150} rx={10} fill="#F4F0E4" stroke={INK} strokeWidth={4} />
    {[-196, -156, -116].map((y) => <line key={y} x1={-70} y1={y} x2={70} y2={y} stroke={INK} strokeWidth={3} />)}
    <line x1={0} y1={-232} x2={0} y2={-82} stroke={INK} strokeWidth={3} />
  </g>
);
// Blouse de médecin des années 1920
const Blouse: React.FC = () => (
  <g>
    <Uni c="#F2F2EC" />
    <polygon points="-28,-240 0,-190 28,-240" fill="#3A3A4A" stroke={INK} strokeWidth={3} />
    <path d="M -28 -240 L -50 -170 L -6 -110 M 28 -240 L 50 -170 L 6 -110" stroke={INK} strokeWidth={4} fill="none" />
    <path d="M -40 -200 Q -60 -120 -20 -110 Q 10 -110 6 -140" stroke="#3A3A3A" strokeWidth={5} fill="none" />
    <circle cx={6} cy={-142} r={10} fill="#B8B8B8" stroke={INK} strokeWidth={3} />
  </g>
);
// Cambrioleur : marinière, pantalon noir
const Mariniere: React.FC = () => (
  <g>
    <Uni c="#F4F1EA" />
    {[-226, -196, -166, -136, -106].map((y) => <rect key={y} x={-80} y={y} width={160} height={14} fill="#1A1A2A" />)}
    <rect x={-80} y={-70} width={160} height={90} fill="#1A1A22" />
  </g>
);
// Ouvrier de pont, chandail
const Chandail: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -36 -240 Q 0 -214 36 -240" stroke="rgba(0,0,0,0.3)" strokeWidth={14} fill="none" />
    <rect x={-80} y={-70} width={160} height={90} fill="#2A2A3A" />
  </g>
);

// ---- coiffures et couvre-chefs (repère de tête, rayon 100)
const Chignon = (c: string) => <g><path d="M -100 -6 Q -108 -112 0 -114 Q 108 -112 100 -6 Q 96 -66 40 -74 Q 0 -60 -40 -74 Q -96 -66 -100 -6 Z" fill={c} stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-116} rx={40} ry={30} fill={c} stroke={INK} strokeWidth={5} /></g>;
// petite coiffe blanche d'hôtesse posée sur le chignon
const Coiffe = (c: string) => (
  <g>
    {Chignon(c)}
    <path d="M -64 -96 Q 0 -132 64 -96 L 58 -78 Q 0 -108 -58 -78 Z" fill="#F6F4EE" stroke={INK} strokeWidth={4} />
    <path d="M -56 -92 Q 0 -120 56 -92" stroke="#C8C4B8" strokeWidth={3} fill="none" strokeDasharray="6 6" />
  </g>
);
// voile d'infirmière blanc qui tombe sur la nuque, croix rouge sur le front
const Voile = (c: string) => (
  <g>
    <path d="M -104 30 Q -118 -118 0 -122 Q 118 -118 104 30 L 92 40 Q 96 -60 0 -70 Q -96 -60 -92 40 Z" fill="#F6F4EE" stroke={INK} strokeWidth={5} />
    <path d="M -92 -40 Q -86 -66 -60 -68 Q -40 -50 -30 -68" fill={c} />
    <path d="M -96 -78 Q 0 -98 96 -78" stroke={INK} strokeWidth={4} fill="none" />
    <rect x={-8} y={-114} width={16} height={34} fill="#D8302A" /><rect x={-17} y={-105} width={34} height={16} fill="#D8302A" />
  </g>
);
const CasquetteMarine = (
  <g>
    <path d="M -96 -70 Q -100 -128 0 -132 Q 100 -128 96 -70 Z" fill="#1C2238" stroke={INK} strokeWidth={5} />
    <rect x={-92} y={-88} width={184} height={20} fill="#141420" />
    <path d="M -80 -70 Q 0 -44 80 -70 Q 40 -56 0 -54 Q -40 -56 -80 -70 Z" fill="#101010" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-104} r={12} fill="#E8C048" stroke={INK} strokeWidth={3} />
  </g>
);
const Chapeau = (c: string, plume = '#E8E0D0') => (
  <g>
    <ellipse cx={0} cy={-82} rx={150} ry={26} fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -70 -86 Q -70 -148 0 -150 Q 70 -148 70 -86 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M 40 -130 Q 120 -190 150 -120 Q 110 -150 60 -116 Z" fill={plume} stroke={INK} strokeWidth={4} />
  </g>
);
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const BonnetNoir = <path d="M -104 -30 Q -108 -138 0 -140 Q 108 -138 104 -30 Q 60 -50 0 -50 Q -60 -50 -104 -30 Z" fill="#1A1A22" stroke={INK} strokeWidth={5} />;
const Masque = <g><rect x={-74} y={-22} width={148} height={40} rx={18} fill="#1A1A22" /><ellipse cx={-26} cy={-2} rx={16} ry={12} fill="#F4F1EA" /><ellipse cx={26} cy={-2} rx={16} ry={12} fill="#F4F1EA" /></g>;
// bandage autour du front (après le Britannic)
const Bandage = <path d="M -102 -50 Q 0 -78 102 -50 L 102 -22 Q 0 -50 -102 -22 Z" fill="#F6F4EE" stroke={INK} strokeWidth={4} />;
// miroir frontal du médecin
const Miroir = <g><path d="M -96 -60 Q 0 -84 96 -60" stroke="#3A3A3A" strokeWidth={8} fill="none" /><circle cx={0} cy={-84} r={26} fill="#D8E0E8" stroke={INK} strokeWidth={5} /><circle cx={0} cy={-84} r={8} fill="#2A2A2A" /></g>;

// ---- visages
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Barbe = (c: string) => <path d="M -90 10 Q -80 96 0 100 Q 80 96 90 10 Q 60 60 0 62 Q -60 60 -90 10 Z" fill={c} opacity={0.6} />;
const Rides = <g stroke="#B08A70" strokeWidth={3} fill="none"><path d="M -60 10 Q -50 20 -40 12" /><path d="M 40 12 Q 50 20 60 10" /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // Violet Jessop, hôtesse (cheveux châtains, coiffe blanche)
  violet: { body: '#26304A', outfit: <Hotesse />, hair: Coiffe('#6A3A22'), face: Sourcils('#4a2a18') },
  // Violet en infirmière (1916)
  violetInf: { body: '#6A86A8', outfit: <Infirmiere />, hair: Voile('#6A3A22'), face: Sourcils('#4a2a18') },
  // Violet blessée après le Britannic
  violetB: { body: '#6A86A8', outfit: <Infirmiere />, hair: <g>{Chignon('#6A3A22')}{Bandage}</g>, face: Sourcils('#4a2a18') },
  // Violet des années 1920-1930, en manteau, chez le médecin
  violetV: { body: '#5A3A4A', outfit: <Fourrure c="#5A3A4A" />, hair: <g>{Chignon('#5A3A2A')}{Chapeau('#3A2A3A', '#C8B8D8')}</g>, face: <g>{Sourcils('#4a2a18')}{Rides}</g> },
  // l'officier (Titanic) et l'officier de pont
  officier: { body: '#1C2238', outfit: <Officier />, hair: CasquetteMarine, face: <g>{Sourcils('#2a1a10')}{Moustache('#2a1a10', 34)}</g> },
  // la mère sur le Carpathia
  mere: { body: '#6A4A3A', outfit: <Fourrure />, hair: <g>{Chignon('#2A1A12')}{Chapeau('#2A2A3A')}</g>, face: Sourcils('#2a1a12') },
  // passagers
  passager: { body: '#3A3A4A', outfit: <Gilet c="#3A3A4A" />, hair: Court('#8A6A3A'), face: <g>{Sourcils('#6a4a2a')}{Moustache('#6a4a2a', 38)}</g> },
  passagere: { body: '#8A3A4A', outfit: <Gilet c="#8A3A4A" />, hair: Chapeau('#5A2A3A', '#F0D8C8'), face: Sourcils('#3a2a1a') },
  dame: { body: '#5A6A8A', outfit: <Fourrure c="#5A6A8A" />, hair: <g>{Chignon('#C8A060')}{Chapeau('#E8D8C0', '#B84A5A')}</g>, face: Sourcils('#8a6a3a') },
  // infirmières et blessés du Britannic
  inf2: { body: '#6A86A8', outfit: <Infirmiere />, hair: Voile('#C8A060'), face: Sourcils('#8a6a3a') },
  inf3: { body: '#6A86A8', outfit: <Infirmiere />, hair: Voile('#2A1A12'), face: Sourcils('#2a1a12') },
  matelot: { body: '#2A3A5A', outfit: <Chandail c="#2A3A5A" />, hair: Court('#3a2a1a'), face: <g>{Sourcils('#3a2a1a')}{Barbe('#3a2a1a')}</g> },
  // le médecin
  medecin: { body: '#F2F2EC', outfit: <Blouse />, hair: <g>{Court('#B8B4AC')}{Miroir}</g>, face: <g>{Sourcils('#8a8478')}{Moustache('#B8B4AC', 44)}</g> },
  // aujourd'hui : le cambrioleur de l'analogie
  voleur: { body: '#1A1A22', outfit: <Mariniere />, hair: BonnetNoir, face: Masque },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
