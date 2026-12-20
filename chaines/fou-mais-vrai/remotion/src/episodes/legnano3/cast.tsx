import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 35 (Legnano, 1176 : la charrette qui a arrêté toute une armée).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 dans le repère de tête (rayon 100).
// Repère de la tenue : x ∈ ±80, y de -240 à 20. Personnages d'illustration : Frédéric Barberousse n'est pas
// dessiné d'après un portrait (barbe rousse et couronne seulement) ; chevaliers, fantassins milanais, prêtre du
// carroccio, chroniqueur, gens de Pavie et gens d'aujourd'hui sont génériques.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;
const Mailles: React.FC = () => (
  <g>
    {[-210, -180, -150, -120, -90, -60, -30, 0].map((y) => <path key={y} d={`M -80 ${y} Q -60 ${y + 8} -40 ${y} Q -20 ${y + 8} 0 ${y} Q 20 ${y + 8} 40 ${y} Q 60 ${y + 8} 80 ${y}`} stroke="rgba(36,23,38,0.35)" strokeWidth={3} fill="none" />)}
  </g>
);
// Chevalier impérial : cotte de mailles, tabard jaune à aigle noire (stylisée) ou noir uni
const Aigle: React.FC<{ c: string }> = ({ c }) => (
  <path d="M 0 -190 L 12 -170 L 46 -186 L 34 -150 L 50 -136 L 18 -134 L 10 -100 L 22 -84 L 0 -92 L -22 -84 L -10 -100 L -18 -134 L -50 -136 L -34 -150 L -46 -186 L -12 -170 Z" fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
);
const Imperial: React.FC<{ tabard: string; aigle?: string }> = ({ tabard, aigle }) => (
  <g>
    <Uni c="#8A8E98" />
    <Mailles />
    <path d="M -54 -240 L 54 -240 L 58 10 L -58 10 Z" fill={tabard} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {aigle && <Aigle c={aigle} />}
    <rect x={-80} y={-66} width={160} height={14} fill="#3a2418" stroke={INK} strokeWidth={3} />
  </g>
);
// Empereur : manteau rouge doublé d'hermine sur tabard à aigle
const Empereur: React.FC = () => (
  <g>
    <Uni c="#8A8E98" />
    <Mailles />
    <path d="M -54 -240 L 54 -240 L 58 10 L -58 10 Z" fill="#E8B830" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <Aigle c="#1E1A1E" />
    <path d="M -80 -240 L -44 -240 L -50 20 L -80 20 Z M 80 -240 L 44 -240 L 50 20 L 80 20 Z" fill="#B02A2A" stroke={INK} strokeWidth={4} />
    <path d="M -48 -240 L -44 -240 L -50 20 L -56 20 Z M 48 -240 L 44 -240 L 50 20 L 56 20 Z" fill="#F4F1EA" />
    <rect x={-56} y={-66} width={112} height={14} fill="#3a2418" stroke={INK} strokeWidth={3} />
  </g>
);
// Milice de Milan : gambison matelassé et tabard blanc à croix rouge (armes de Milan)
const Milanais: React.FC<{ base?: string }> = ({ base = '#B8A888' }) => (
  <g>
    <Uni c={base} />
    {[-200, -160, -120, -80, -40].map((y) => <line key={y} x1={-80} y1={y} x2={80} y2={y} stroke="rgba(36,23,38,0.25)" strokeWidth={3} />)}
    <path d="M -54 -240 L 54 -240 L 58 10 L -58 10 Z" fill="#F4F1EA" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -12 -230 L 12 -230 L 12 -160 L 54 -160 L 54 -136 L 12 -136 L 12 0 L -12 0 L -12 -136 L -54 -136 L -54 -160 L -12 -160 Z" fill="#C8302A" stroke={INK} strokeWidth={3} />
    <rect x={-80} y={-66} width={160} height={12} fill="#3a2418" />
  </g>
);
// Prêtre du carroccio : aube blanche et étole rouge
const Pretre: React.FC = () => (
  <g>
    <Uni c="#F2EEE4" />
    <path d="M -30 -240 L -18 20 M 30 -240 L 18 20" stroke="#B02A2A" strokeWidth={14} />
    <rect x={-80} y={-112} width={160} height={8} fill="#d8c8a0" />
  </g>
);
// Dominicain (le chroniqueur Galvano Fiamma, XIVe siècle)
const Dominicain: React.FC = () => (
  <g>
    <Uni c="#F2EEE4" />
    <path d="M -80 -240 L -34 -240 L -22 20 L -80 20 Z M 80 -240 L 34 -240 L 22 20 L 80 20 Z" fill="#1E1A20" stroke={INK} strokeWidth={4} />
    <rect x={-22} y={-200} width={44} height={220} fill="#E6E0D2" stroke="rgba(36,23,38,0.35)" strokeWidth={3} />
  </g>
);
const Cotte: React.FC<{ c: string; belt?: string }> = ({ c, belt = '#3a2416' }) => (
  <g>
    <Uni c={c} />
    <path d="M -36 -238 Q 0 -206 36 -238" stroke="rgba(0,0,0,0.25)" strokeWidth={10} fill="none" />
    <rect x={-80} y={-118} width={160} height={16} fill={belt} />
  </g>
);
const SweatCapuche: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -50 -244 Q 0 -200 50 -244" fill="none" stroke={INK} strokeWidth={5} />
    <line x1={-14} y1={-226} x2={-16} y2={-180} stroke="#F4F1EA" strokeWidth={4} /><line x1={14} y1={-226} x2={16} y2={-180} stroke="#F4F1EA" strokeWidth={4} />
    <path d="M -44 -100 L 44 -100 L 40 -50 L -40 -50 Z" fill="rgba(0,0,0,0.12)" stroke={INK} strokeWidth={3} />
  </g>
);
const Tshirt: React.FC<{ c: string; motif?: string }> = ({ c, motif }) => (
  <g>
    <Uni c={c} />
    <path d="M -28 -240 Q 0 -218 28 -240" fill="none" stroke={INK} strokeWidth={4} />
    {motif && <path d="M -30 -170 L 0 -130 L 30 -170 Z" fill={motif} stroke={INK} strokeWidth={3} />}
    <rect x={-80} y={-40} width={160} height={60} fill="#2E3A5A" />
  </g>
);
// Écharpe tricolore (supporters)
const Echarpe: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Tshirt c={c} />
    <rect x={-60} y={-244} width={40} height={22} fill="#2E9A4A" stroke={INK} strokeWidth={3} />
    <rect x={-20} y={-244} width={40} height={22} fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <rect x={20} y={-244} width={40} height={22} fill="#D0302A" stroke={INK} strokeWidth={3} />
  </g>
);

// ---- coiffures et visages (repère de tête, rayon 100)
// Casque à nasal : calotte conique et barre sur le nez
const Nasal = (c = '#9A9EA8') => (
  <g>
    <path d="M -96 -20 Q -100 -150 0 -158 Q 100 -150 96 -20 Q 50 -40 0 -42 Q -50 -40 -96 -20 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -96 -20 Q 0 -50 96 -20" fill="none" stroke="#6A6E78" strokeWidth={10} />
    <rect x={-7} y={-40} width={14} height={62} rx={5} fill={c} stroke={INK} strokeWidth={3} />
  </g>
);
// Coiffe de mailles sous le casque (camail)
const Camail = <path d="M -112 90 Q -124 -60 0 -70 Q 124 -60 112 90 Q 90 40 80 0 Q 0 -10 -80 0 Q -90 40 -112 90 Z" fill="#8A8E98" stroke={INK} strokeWidth={4} />;
// Chapeau de fer (fantassins)
const ChapeauFer = (
  <g>
    <path d="M -76 -64 Q -80 -146 0 -150 Q 80 -146 76 -64 Z" fill="#8a8e96" stroke={INK} strokeWidth={5} />
    <path d="M -140 -60 Q 0 -96 140 -60 Q 120 -40 0 -56 Q -120 -40 -140 -60 Z" fill="#7a7e86" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
// Cervelière (calotte ronde)
const Cerveliere = <path d="M -94 -30 Q -100 -140 0 -144 Q 100 -140 94 -30 Q 50 -56 0 -58 Q -50 -56 -94 -30 Z" fill="#A0A4AC" stroke={INK} strokeWidth={5} />;
const Couronne = (
  <g>
    <path d="M -104 -20 Q -112 -110 0 -116 Q 112 -110 104 -20 Q 92 -60 70 -70 Q 0 -86 -70 -70 Q -92 -60 -104 -20 Z" fill="#C8642A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -70 -96 L -70 -150 L -40 -116 L -14 -164 L 14 -116 L 40 -164 L 70 -116 L 70 -96 Q 0 -112 -70 -96 Z" fill="#E8B830" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[-42, 0, 42].map((x) => <circle key={x} cx={x} cy={-108} r={8} fill="#C0302A" stroke={INK} strokeWidth={2} />)}
  </g>
);
const BarbeRousse = <path d="M -86 10 Q -86 118 0 128 Q 86 118 86 10 Q 66 56 34 52 Q 0 40 -34 52 Q -66 56 -86 10 Z" fill="#C8642A" stroke={INK} strokeWidth={4} />;
const BarbeCourte = (c: string) => <path d="M -82 20 Q -78 96 0 104 Q 78 96 82 20 Q 64 60 34 56 Q 0 44 -34 56 Q -64 60 -82 20 Z" fill={c} stroke={INK} strokeWidth={4} />;
const Moustache = (c: string, w = 34) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 36 0 30 Q ${-w / 2} 36 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Tonsure = (c: string) => (
  <g fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <path d="M -100 10 Q -110 -70 -64 -96 Q -40 -76 -10 -80 Q 40 -78 64 -96 Q 110 -70 100 10 Q 92 -30 80 -46 Q 40 -60 0 -58 Q -40 -60 -80 -46 Q -92 -30 -100 10 Z" />
  </g>
);
const Bol = (c: string) => <path d="M -104 0 Q -110 -112 0 -114 Q 110 -112 104 0 L 84 -30 Q 0 -50 -84 -30 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
const Voile = (c: string) => <path d="M -114 90 Q -126 -128 0 -128 Q 126 -128 114 90 Q 104 -30 70 -60 Q 0 -80 -70 -60 Q -104 -30 -114 90 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Queue = (c: string) => <g><path d="M -100 -10 Q -104 -106 0 -110 Q 104 -106 100 -10 Q 80 -70 0 -76 Q -80 -70 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-118} r={26} fill={c} stroke={INK} strokeWidth={5} /></g>;
const Boucles = (c: string) => (
  <g fill={c} stroke={INK} strokeWidth={5}>
    {[-80, -46, -10, 26, 62].map((x, i) => <circle key={i} cx={x + 8} cy={-86 + (i % 2) * 10} r={34} />)}
    <circle cx={-92} cy={-30} r={22} /><circle cx={92} cy={-30} r={22} />
  </g>
);

const casque = (c?: string) => <g>{Camail}{Nasal(c)}</g>;

const LOOKS2D: Record<string, BeanLook> = {
  // Frédéric Barberousse (illustration) : couronne, cheveux et barbe roux, manteau rouge
  barberousse: { body: '#E8B830', outfit: <Empereur />, hair: Couronne, face: BarbeRousse },
  // chevaliers impériaux
  chev1: { body: '#E8B830', outfit: <Imperial tabard="#E8B830" aigle="#1E1A1E" />, hairBack: Camail, hair: Nasal(), face: Moustache('#5A3A22', 40) },
  chev2: { body: '#2A2630', outfit: <Imperial tabard="#2A2630" />, hairBack: Camail, hair: Nasal('#8A8E98'), face: BarbeCourte('#C8A060') },
  chev3: { body: '#E8B830', outfit: <Imperial tabard="#E8B830" aigle="#1E1A1E" />, hairBack: Camail, hair: Nasal('#A8ACB4'), face: BarbeCourte('#2A1E18') },
  // le porte-étendard impérial
  porteur: { body: '#2A2630', outfit: <Imperial tabard="#2A2630" aigle="#E8B830" />, hairBack: Camail, hair: Nasal(), face: Moustache('#8A5A2A', 36) },
  // fantassins et cavaliers de Milan
  mil1: { body: '#F4F1EA', outfit: <Milanais />, hair: ChapeauFer, face: Moustache('#3a2414') },
  mil2: { body: '#F4F1EA', outfit: <Milanais base="#A89878" />, hair: Cerveliere, face: BarbeCourte('#6a4a2a') },
  mil3: { body: '#F4F1EA', outfit: <Milanais base="#9A8A70" />, hair: ChapeauFer },
  mil4: { body: '#F4F1EA', outfit: <Milanais />, hair: Cerveliere, face: Moustache('#B08A50', 40) },
  milcav: { body: '#F4F1EA', outfit: <Milanais base="#8A8E98" />, hairBack: Camail, hair: Nasal(), face: BarbeCourte('#3a2414') },
  pretre: { body: '#F2EEE4', outfit: <Pretre />, hair: Tonsure('#6A5A4A') },
  // le chroniqueur (XIVe siècle)
  moine: { body: '#F2EEE4', outfit: <Dominicain />, hair: Tonsure('#4A3020') },
  // gens de Pavie
  ville1: { body: '#7A5A3A', outfit: <Cotte c="#7A5A3A" />, hair: Bol('#2A1A10') },
  ville2: { body: '#6A3A4A', outfit: <Cotte c="#6A3A4A" belt="#2a1a12" />, hair: Voile('#F0E8D8') },
  // aujourd'hui
  ami1: { body: '#C05A2A', outfit: <SweatCapuche c="#C05A2A" />, hair: Court('#2A1E18') },
  ami2: { body: '#2E8A7A', outfit: <Tshirt c="#2E8A7A" motif="#F5D33A" />, hair: Boucles('#1E1A1E') },
  fan1: { body: '#2E5AA8', outfit: <Echarpe c="#2E5AA8" />, hair: Court('#3A2418') },
  fan2: { body: '#2E5AA8', outfit: <Echarpe c="#2E5AA8" />, hair: Queue('#1E1410') },
  fan3: { body: '#2E5AA8', outfit: <Echarpe c="#2E5AA8" />, hair: Boucles('#5A3A22') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
export const _unused = { casque };
