import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 18 (le chevalier qui achète son pardon d'avance : la légende de Tetzel).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 dans le repère de tête (rayon 100).
// Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnages d'illustration : Johann Tetzel et Martin Luther ne sont pas dessinés d'après leurs portraits ;
// les chevaliers de la légende (von Hake, von Hagen, l'anonyme de Berlin), leurs hommes, les porteurs,
// les gens de la ville, les amis d'aujourd'hui, l'historienne et le visiteur sont génériques.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Habit de dominicain : tunique et scapulaire blancs, chape noire ouverte devant, capuchon noir au col
const Dominicain: React.FC = () => (
  <g>
    <Uni c="#F2EEE4" />
    <path d="M -80 -240 L -34 -240 L -22 20 L -80 20 Z M 80 -240 L 34 -240 L 22 20 L 80 20 Z" fill="#1E1A20" stroke={INK} strokeWidth={4} />
    <path d="M -50 -246 Q 0 -206 50 -246 L 40 -226 Q 0 -196 -40 -226 Z" fill="#1E1A20" stroke={INK} strokeWidth={3} />
    <rect x={-22} y={-200} width={44} height={220} fill="#E6E0D2" stroke="rgba(36,23,38,0.35)" strokeWidth={3} />
    <rect x={-80} y={-112} width={160} height={10} fill="#3a2a22" />
    <line x1={-6} y1={-102} x2={-10} y2={-40} stroke="#3a2a22" strokeWidth={5} />
    <circle cx={-10} cy={-34} r={8} fill="#6a4a2a" stroke={INK} strokeWidth={2} />
  </g>
);
// Habit d'augustin : tout noir, ceinture de cuir (Luther)
const Augustin: React.FC = () => (
  <g>
    <Uni c="#24222A" />
    <path d="M -46 -246 Q 0 -210 46 -246 L 36 -228 Q 0 -200 -36 -228 Z" fill="#17151B" stroke={INK} strokeWidth={3} />
    <rect x={-80} y={-110} width={160} height={12} fill="#4a3424" />
    <line x1={0} y1={-200} x2={0} y2={20} stroke="#141218" strokeWidth={5} />
  </g>
);
// Bure brune à cordelière (porteurs)
const Bure: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -40 -244 Q 0 -212 40 -244" stroke="rgba(0,0,0,0.3)" strokeWidth={10} fill="none" />
    <rect x={-80} y={-112} width={160} height={8} fill="#d8c8a0" />
    <line x1={20} y1={-104} x2={24} y2={-30} stroke="#d8c8a0" strokeWidth={5} />
  </g>
);
// Chevalier : cotte de mailles grise, tabard aux couleurs du blason, ceinturon, garde d'épée
const Chevalier: React.FC<{ tabard: string; charge: string; motif: 'chevron' | 'bande' | 'aucun' }> = ({ tabard, charge, motif }) => (
  <g>
    <Uni c="#8A8E98" />
    {[-210, -180, -150, -120, -90, -60, -30, 0].map((y) => <path key={y} d={`M -80 ${y} Q -60 ${y + 8} -40 ${y} Q -20 ${y + 8} 0 ${y} Q 20 ${y + 8} 40 ${y} Q 60 ${y + 8} 80 ${y}`} stroke="rgba(36,23,38,0.35)" strokeWidth={3} fill="none" />)}
    <path d="M -54 -240 L 54 -240 L 58 10 L -58 10 Z" fill={tabard} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {motif === 'chevron' && <path d="M -46 -110 L 0 -170 L 46 -110 L 46 -88 L 0 -148 L -46 -88 Z" fill={charge} stroke={INK} strokeWidth={3} />}
    {motif === 'bande' && <path d="M -54 -200 L -30 -200 L 54 -90 L 54 -64 Z" fill={charge} stroke={INK} strokeWidth={3} />}
    <rect x={-80} y={-70} width={160} height={16} fill="#3a2418" stroke={INK} strokeWidth={3} />
    <rect x={-10} y={-72} width={20} height={20} fill="#C9A048" stroke={INK} strokeWidth={2} />
    <path d="M 58 -84 L 92 -84 M 75 -100 L 75 -40" stroke="#7a7e88" strokeWidth={10} strokeLinecap="round" />
    <circle cx={75} cy={-104} r={8} fill="#C9A048" stroke={INK} strokeWidth={2} />
  </g>
);
// Homme d'armes : pourpoint de cuir sur chemise, ceinture
const Soudard: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c="#7a6a5a" />
    <path d="M -70 -240 L 70 -240 L 74 0 L -74 0 Z" fill={c} stroke={INK} strokeWidth={4} />
    {[-200, -160, -120].map((y) => <line key={y} x1={-6} y1={y} x2={6} y2={y + 14} stroke={INK} strokeWidth={4} />)}
    <rect x={-80} y={-60} width={160} height={14} fill="#2a1a12" />
  </g>
);
// Cotte des gens de la ville
const Cotte: React.FC<{ c: string; belt?: string }> = ({ c, belt = '#3a2416' }) => (
  <g>
    <Uni c={c} />
    <path d="M -36 -238 Q 0 -206 36 -238" stroke="rgba(0,0,0,0.25)" strokeWidth={10} fill="none" />
    <rect x={-80} y={-118} width={160} height={16} fill={belt} />
  </g>
);
// Tenues d'aujourd'hui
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
const Veste: React.FC<{ c: string; dessous: string }> = ({ c, dessous }) => (
  <g>
    <Uni c={dessous} />
    <path d="M -80 -240 L -18 -240 L -10 20 L -80 20 Z M 80 -240 L 18 -240 L 10 20 L 80 20 Z" fill={c} stroke={INK} strokeWidth={4} />
    <path d="M -18 -240 L -40 -190 L -26 -186 Z M 18 -240 L 40 -190 L 26 -186 Z" fill={c} stroke={INK} strokeWidth={3} />
  </g>
);
const Cardigan: React.FC = () => (
  <g>
    <Uni c="#E8E2D4" />
    <path d="M -80 -240 L -20 -240 L -8 20 L -80 20 Z M 80 -240 L 20 -240 L 8 20 L 80 20 Z" fill="#8A4A5A" stroke={INK} strokeWidth={4} />
    {[-180, -130, -80].map((y) => <circle key={y} cx={-14} cy={y} r={5} fill="#2a1a22" />)}
  </g>
);
const Anorak: React.FC = () => (
  <g>
    <Uni c="#2E7AB0" />
    <line x1={0} y1={-236} x2={0} y2={20} stroke="#1a3a5a" strokeWidth={5} />
    <path d="M -60 -240 L -50 20 M 60 -240 L 50 20" stroke="#E0A030" strokeWidth={12} />
    <path d="M -40 -244 Q 0 -222 40 -244" fill="none" stroke={INK} strokeWidth={5} />
  </g>
);

// ---- coiffures et visages (repère de tête, rayon 100)
// Tonsure : couronne de cheveux autour d'un crâne rasé
const Tonsure = (c: string) => (
  <g fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <path d="M -100 10 Q -110 -70 -64 -96 Q -40 -76 -10 -80 Q 40 -78 64 -96 Q 110 -70 100 10 Q 92 -30 80 -46 Q 40 -60 0 -58 Q -40 -60 -80 -46 Q -92 -30 -100 10 Z" />
  </g>
);
const Joues = <g fill="none" stroke="rgba(36,23,38,0.4)" strokeWidth={3}><path d="M -72 30 Q -68 58 -44 68" /><path d="M 72 30 Q 68 58 44 68" /></g>;
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-44} y1={-34} x2={-12} y2={-40} /><line x1={12} y1={-40} x2={44} y2={-34} /></g>;
// Cheveux mi-longs (chevalier)
const MiLong = (c: string) => (
  <path d="M -104 60 Q -118 -100 0 -114 Q 118 -100 104 60 Q 96 -10 84 -40 Q 40 -76 0 -72 Q -40 -76 -84 -40 Q -96 -10 -104 60 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
);
const BarbeCourte = (c: string) => <path d="M -82 20 Q -78 96 0 104 Q 78 96 82 20 Q 64 60 34 56 Q 0 44 -34 56 Q -64 60 -82 20 Z" fill={c} stroke={INK} strokeWidth={4} />;
const Moustache = (c: string, w = 34) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 36 0 30 Q ${-w / 2} 36 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
// Chapeau de fer (homme d'armes)
const ChapeauFer = (
  <g>
    <path d="M -76 -64 Q -80 -146 0 -150 Q 80 -146 76 -64 Z" fill="#8a8e96" stroke={INK} strokeWidth={5} />
    <path d="M -140 -60 Q 0 -96 140 -60 Q 120 -40 0 -56 Q -120 -40 -140 -60 Z" fill="#7a7e86" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
// Capuche noire et loup (l'anonyme de Berlin)
const Capuche = (
  <path d="M -118 100 Q -132 -136 0 -140 Q 132 -136 118 100 Q 108 -20 76 -54 Q 0 -80 -76 -54 Q -108 -20 -118 100 Z" fill="#1E1A22" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
);
const Loup = <path d="M -64 -22 Q 0 -36 64 -22 Q 70 10 40 16 Q 20 10 0 2 Q -20 10 -40 16 Q -70 10 -64 -22 Z" fill="#141218" fillOpacity={0.85} stroke={INK} strokeWidth={3} />;
const Bol = (c: string) => <path d="M -104 0 Q -110 -112 0 -114 Q 110 -112 104 0 L 84 -30 Q 0 -50 -84 -30 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
const Voile = (c: string) => <path d="M -114 90 Q -126 -128 0 -128 Q 126 -128 114 90 Q 104 -30 70 -60 Q 0 -80 -70 -60 Q -104 -30 -114 90 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
const Chaperon = (c: string) => (
  <g>
    <path d="M -112 60 Q -128 -130 0 -132 Q 128 -130 112 60 Q 100 -40 60 -66 Q 0 -84 -60 -66 Q -100 -40 -112 60 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 60 -120 Q 140 -150 150 -60 Q 128 -100 96 -96 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Queue = (c: string) => <g><path d="M -100 -10 Q -104 -106 0 -110 Q 104 -106 100 -10 Q 80 -70 0 -76 Q -80 -70 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-118} r={26} fill={c} stroke={INK} strokeWidth={5} /></g>;
const Boucles = (c: string) => (
  <g fill={c} stroke={INK} strokeWidth={5}>
    {[-80, -46, -10, 26, 62].map((x, i) => <circle key={i} cx={x + 8} cy={-86 + (i % 2) * 10} r={34} />)}
    <circle cx={-92} cy={-30} r={22} /><circle cx={92} cy={-30} r={22} />
  </g>
);
const Casquette = (c: string) => (
  <g>
    <path d="M -96 -40 Q -100 -122 0 -124 Q 100 -122 96 -40 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M 40 -46 Q 120 -50 150 -30 Q 110 -20 40 -30 Z" fill={c} stroke={INK} strokeWidth={5} />
  </g>
);
const Lunettes = (
  <g fill="rgba(255,255,255,0.12)" stroke="#241726" strokeWidth={5}>
    <circle cx={-27} cy={0} r={19} /><circle cx={27} cy={0} r={19} /><line x1={-8} y1={-2} x2={8} y2={-2} fill="none" />
  </g>
);

const LOOKS2D: Record<string, BeanLook> = {
  // Johann Tetzel (illustration) : dominicain, tonsure grisonnante, joues pleines
  tetzel: { body: '#F2EEE4', outfit: <Dominicain />, hair: Tonsure('#8A7A6A'), face: <g>{Sourcils('#6a5a4a')}{Joues}</g> },
  // le chevalier de la légende : tabard rouge à chevron d'or, cheveux châtains, barbe courte
  chevalier: { body: '#B02A2A', outfit: <Chevalier tabard="#B02A2A" charge="#E8B830" motif="chevron" />, hair: MiLong('#5A3A22'), face: BarbeCourte('#5A3A22') },
  // les trois versions : von Hake (Jüterbog, bleu), von Hagen (Elm, vert), l'anonyme de Berlin (capuche)
  hake: { body: '#2E4E9A', outfit: <Chevalier tabard="#2E4E9A" charge="#F2EEE4" motif="chevron" />, hair: MiLong('#C8A060'), face: Moustache('#B08A50', 40) },
  hagen: { body: '#2E6A3A', outfit: <Chevalier tabard="#2E6A3A" charge="#E8B830" motif="bande" />, hair: MiLong('#2A1E18'), face: BarbeCourte('#2A1E18') },
  anonyme: { body: '#1E1A22', outfit: <Chevalier tabard="#2A2630" charge="#2A2630" motif="aucun" />, hair: Capuche, face: Loup },
  // ses hommes
  soudard1: { body: '#6A4A2A', outfit: <Soudard c="#6A4A2A" />, hair: ChapeauFer, face: Moustache('#3a2414') },
  soudard2: { body: '#5A3A2A', outfit: <Soudard c="#5A3A2A" />, hair: ChapeauFer, face: BarbeCourte('#8a5a2a') },
  // les porteurs du coffre
  porteur1: { body: '#7A5A3A', outfit: <Bure c="#7A5A3A" />, hair: Tonsure('#3a2a1a') },
  porteur2: { body: '#6A4E34', outfit: <Bure c="#6A4E34" />, hair: Tonsure('#B08A50') },
  // gens de la ville
  ville1: { body: '#7A5A3A', outfit: <Cotte c="#7A5A3A" />, hair: Bol('#2A1A10') },
  ville2: { body: '#6A3A4A', outfit: <Cotte c="#6A3A4A" belt="#2a1a12" />, hair: Voile('#F0E8D8') },
  ville3: { body: '#4A5A6A', outfit: <Cotte c="#4A5A6A" />, hair: Chaperon('#8A6A2A') },
  ville4: { body: '#8A7A3A', outfit: <Cotte c="#8A7A3A" />, hair: Voile('#B8A888') },
  // Martin Luther (illustration) : augustin en noir, tonsure brune
  luther: { body: '#24222A', outfit: <Augustin />, hair: Tonsure('#4A3020'), face: Sourcils('#3a2418') },
  // aujourd'hui : trois amis, l'historienne, le visiteur de l'église
  ami1: { body: '#C05A2A', outfit: <SweatCapuche c="#C05A2A" />, hair: Court('#2A1E18') },
  ami2: { body: '#2E8A7A', outfit: <Tshirt c="#2E8A7A" motif="#F5D33A" />, hair: Boucles('#1E1A1E') },
  ami3: { body: '#5A4A8A', outfit: <Veste c="#3A3A4A" dessous="#E8E4DA" />, hair: Queue('#C88A40') },
  historienne: { body: '#8A4A5A', outfit: <Cardigan />, hair: Queue('#6A3A22'), face: Lunettes },
  visiteur: { body: '#2E7AB0', outfit: <Anorak />, hair: Casquette('#C0302A') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
