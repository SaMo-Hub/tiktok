import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 30 (la loi du drapeau rouge, Angleterre 1865-1896).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnes réelles (Walter Arnold, Lord Winchilsea) : silhouettes d'époque, sans chercher la ressemblance.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Bleu de chauffe à bretelles (mécanicien), traces de suie
const BleuChauffe: React.FC<{ c?: string }> = ({ c = '#3A4E6A' }) => (
  <g>
    <Uni c="#D8D0C0" />
    <rect x={-80} y={-150} width={160} height={170} fill={c} />
    <path d="M -50 -240 L -40 -150 M 50 -240 L 40 -150" stroke={c} strokeWidth={22} />
    <rect x={-30} y={-140} width={60} height={40} fill={c} stroke={INK} strokeWidth={3} />
    <circle cx={-34} cy={-200} r={14} fill="rgba(30,26,24,0.35)" /><circle cx={40} cy={-90} r={18} fill="rgba(30,26,24,0.3)" />
  </g>
);
// Gilet sans manches sur chemise, foulard rouge (homme au drapeau, chauffeur)
const Gilet: React.FC<{ c: string; foulard?: string }> = ({ c, foulard }) => (
  <g>
    <Uni c="#EDE6D6" />
    <path d="M -80 -240 L -20 -240 L 0 -110 L -80 -110 Z M 80 -240 L 20 -240 L 0 -110 L 80 -110 Z" fill={c} stroke={INK} strokeWidth={4} />
    {[-200, -170, -140].map((y) => <circle key={y} cx={-8} cy={y} r={5} fill="#C8A048" stroke={INK} strokeWidth={2} />)}
    {foulard && <path d="M -30 -240 L 0 -206 L 30 -240 Z" fill={foulard} stroke={INK} strokeWidth={3} />}
    <rect x={-80} y={-110} width={160} height={130} fill="#5A4A3A" />
  </g>
);
// Redingote noire à gilet et cravate (députés, lord, juge sans perruque)
const Redingote: React.FC<{ c?: string; gilet?: string; tie?: string }> = ({ c = '#1E1C22', gilet = '#8A6A3A', tie = '#F4F1EA' }) => (
  <g>
    <Uni c={c} />
    <polygon points="-34,-240 0,-130 34,-240" fill={gilet} stroke={INK} strokeWidth={4} />
    <polygon points="-18,-240 0,-200 18,-240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <path d="M -14 -232 L 14 -232 L 6 -212 L -6 -212 Z" fill={tie} stroke={INK} strokeWidth={2} />
    <path d="M -34 -240 L -60 -170 L -6 -120 M 34 -240 L 60 -170 L 6 -120" stroke={INK} strokeWidth={4} fill="none" />
    <path d="M -10 -160 Q 20 -150 40 -164" stroke="#C8A048" strokeWidth={4} fill="none" />
  </g>
);
// Costume de tweed à carreaux (Walter Arnold, automobilistes)
const Tweed: React.FC<{ c: string; tie: string }> = ({ c, tie }) => (
  <g>
    <Uni c={c} />
    {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={-80 + i * 20} y1={-240} x2={-80 + i * 20} y2={20} stroke="rgba(0,0,0,0.12)" strokeWidth={3} />)}
    {Array.from({ length: 13 }, (_, i) => <line key={`h${i}`} x1={-80} y1={-240 + i * 20} x2={80} y2={-240 + i * 20} stroke="rgba(0,0,0,0.1)" strokeWidth={3} />)}
    <polygon points="-26,-240 0,-188 26,-240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <polygon points="-7,-234 7,-234 5,-196 0,-186 -5,-196" fill={tie} stroke={INK} strokeWidth={3} />
    <path d="M -26 -240 L -50 -170 L -6 -100 M 26 -240 L 50 -170 L 6 -100" stroke={INK} strokeWidth={4} fill="none" />
  </g>
);
// Tunique de policier victorien : bleu nuit, boutons argent, ceinture
const Tunique: React.FC = () => (
  <g>
    <Uni c="#1E2436" />
    <rect x={-80} y={-240} width={160} height={22} fill="#161A28" />
    {[-200, -165, -130, -95].map((y) => <circle key={y} cx={0} cy={y} r={7} fill="#D8DCE4" stroke={INK} strokeWidth={2} />)}
    <rect x={-80} y={-76} width={160} height={16} fill="#121622" />
    <rect x={-64} y={-232} width={20} height={10} fill="#D8DCE4" /><rect x={44} y={-232} width={20} height={10} fill="#D8DCE4" />
  </g>
);
// Blouse de campagne (smock) du fermier
const Blouse: React.FC = () => (
  <g>
    <Uni c="#E2DAC4" />
    {Array.from({ length: 7 }, (_, i) => <line key={i} x1={-48 + i * 16} y1={-230} x2={-48 + i * 16} y2={-160} stroke="#B8AC8E" strokeWidth={4} />)}
    <rect x={-80} y={-20} width={160} height={40} fill="#5A4A36" />
  </g>
);
// Robe noire de juge
const Robe: React.FC = () => (
  <g>
    <Uni c="#1A1820" />
    <path d="M -24 -240 L -10 -206 L 10 -206 L 24 -240 Z" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <path d="M -8 -206 L -12 -180 L -2 -180 Z M 8 -206 L 12 -180 L 2 -180 Z" fill="#F4F1EA" stroke={INK} strokeWidth={2} />
  </g>
);
// Sweat à capuche d'aujourd'hui
const Sweat: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -50 -240 Q 0 -200 50 -240" stroke="rgba(0,0,0,0.3)" strokeWidth={14} fill="none" />
    <line x1={-14} y1={-226} x2={-18} y2={-180} stroke="#F4F1EA" strokeWidth={4} /><line x1={14} y1={-226} x2={18} y2={-180} stroke="#F4F1EA" strokeWidth={4} />
    <rect x={-50} y={-120} width={100} height={40} rx={8} fill="rgba(0,0,0,0.15)" />
    <rect x={-80} y={-30} width={160} height={50} fill="#2A3A5A" />
  </g>
);
// Robe et veste de dame (automobiliste)
const Dame: React.FC = () => (
  <g>
    <Uni c="#6A2A4A" />
    <path d="M -30 -240 L 0 -200 L 30 -240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <rect x={-80} y={-130} width={160} height={14} fill="#3A1A2A" />
    {[-210, -180, -150].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#C8A048" />)}
  </g>
);

// ---- chapeaux et coiffures (repère de tête, rayon 100)
const Gapette = (c: string) => (
  <path d="M -96 -46 Q -110 -130 0 -128 Q 104 -128 100 -56 Q 120 -50 132 -40 Q 80 -30 0 -40 Q -60 -40 -96 -46 Z" fill={c} stroke={INK} strokeWidth={5} />
);
const HautDeForme = (c: string) => (
  <g>
    <path d="M -116 -54 Q 0 -74 116 -54 Q 110 -36 0 -42 Q -110 -36 -116 -54 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -70 -60 L -76 -210 Q 0 -222 76 -210 L 70 -60 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-72} y={-92} width={144} height={20} fill="#3A2A2A" />
  </g>
);
const Melon = (c: string) => (
  <g>
    <path d="M -112 -52 Q 0 -72 112 -52 Q 108 -34 0 -40 Q -108 -34 -112 -52 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -78 -56 Q -84 -160 0 -162 Q 84 -160 78 -56 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-78} y={-76} width={156} height={14} fill="#1A1414" />
  </g>
);
const Casque = (
  <g>
    <path d="M -86 -52 Q -96 -150 -40 -198 Q 0 -222 40 -198 Q 96 -150 86 -52 Z" fill="#161A28" stroke={INK} strokeWidth={5} />
    <path d="M -96 -52 Q 0 -66 96 -52 Q 92 -36 0 -42 Q -92 -36 -96 -52 Z" fill="#161A28" stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-206} r={10} fill="#D8DCE4" stroke={INK} strokeWidth={2} />
    <path d="M -22 -150 L 0 -128 L 22 -150 L 22 -106 L 0 -92 L -22 -106 Z" fill="#D8DCE4" stroke={INK} strokeWidth={3} />
  </g>
);
// Casquette d'automobiliste et lunettes de route relevées
const CasquetteAuto = (c: string) => (
  <g>
    <path d="M -96 -46 Q -110 -130 0 -128 Q 104 -128 100 -56 Q 120 -50 132 -40 Q 80 -30 0 -40 Q -60 -40 -96 -46 Z" fill={c} stroke={INK} strokeWidth={5} />
    <g fill="#9AC0D8" stroke={INK} strokeWidth={4}><circle cx={-30} cy={-82} r={18} /><circle cx={30} cy={-82} r={18} /></g>
    <line x1={-12} y1={-82} x2={12} y2={-82} stroke={INK} strokeWidth={5} />
  </g>
);
const Perruque = (
  <g fill="#F2EEE4" stroke={INK} strokeWidth={4}>
    <path d="M -100 40 Q -112 -120 0 -124 Q 112 -120 100 40 Q 90 -40 60 -60 Q 0 -76 -60 -60 Q -90 -40 -100 40 Z" />
    {[-100, -80].map((x) => <circle key={x} cx={x} cy={30 + (x + 100) * 0.6} r={16} />)}
    {[100, 80].map((x) => <circle key={x} cx={x} cy={30 + (100 - x) * 0.6} r={16} />)}
  </g>
);
const ChapeauDame = (
  <g>
    <path d="M -130 -50 Q 0 -80 130 -50 Q 120 -30 0 -38 Q -120 -30 -130 -50 Z" fill="#2A1A2A" stroke={INK} strokeWidth={5} />
    <path d="M -70 -54 Q -70 -126 0 -128 Q 70 -126 70 -54 Z" fill="#2A1A2A" stroke={INK} strokeWidth={5} />
    <path d="M 40 -120 Q 110 -190 130 -110 Q 100 -130 60 -100 Z" fill="#E8B8C8" stroke={INK} strokeWidth={4} />
  </g>
);
const Casquette = (c: string) => (
  <g>
    <path d="M -98 -40 Q -106 -130 0 -132 Q 106 -130 98 -40 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M 60 -48 Q 130 -54 150 -36 Q 110 -24 60 -34 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;

// ---- visages
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Guidon = (c: string) => <path d="M -64 18 Q -40 12 0 24 Q 40 12 64 18 Q 80 4 76 -8 Q 70 22 40 26 Q 0 34 -40 26 Q -70 22 -76 -8 Q -80 4 -64 18 Z" fill={c} stroke={INK} strokeWidth={3} />;
const Favoris = (c: string) => <g fill={c} stroke={INK} strokeWidth={3}><path d="M -96 -20 Q -104 40 -70 70 L -60 20 Z" /><path d="M 96 -20 Q 104 40 70 70 L 60 20 Z" /></g>;
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;
const Monocle = <g><circle cx={26} cy={0} r={22} fill="rgba(255,255,255,0.15)" stroke="#C8A048" strokeWidth={5} /><path d="M 48 4 Q 60 60 40 110" stroke="#C8A048" strokeWidth={3} fill="none" /></g>;
const Suie = <g fill="rgba(30,26,24,0.35)"><circle cx={-50} cy={40} r={16} /><circle cx={56} cy={-46} r={10} /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // l'homme au drapeau rouge (fil rouge)
  flag: { body: '#8A5A2E', outfit: <Gilet c="#8A5A2E" foulard="#C8262A" />, hair: Gapette('#5A4632'), face: <g>{Sourcils('#4a3020')}{Favoris('#6A4A2A')}</g> },
  // mécanicien et chauffeur de la locomotive routière
  meca: { body: '#3A4E6A', outfit: <BleuChauffe />, hair: Casquette('#2A3448'), face: <g>{Sourcils('#2a1a10')}{Moustache('#2a1a10', 44)}{Suie}</g> },
  chauffe: { body: '#6A6A5A', outfit: <Gilet c="#4A4A3E" />, hair: Gapette('#3A3A36'), face: <g>{Sourcils('#8a5a2a')}{Suie}</g> },
  // fermier et cocher
  fermier: { body: '#E2DAC4', outfit: <Blouse />, hair: Gapette('#7A6A4A'), face: <g>{Sourcils('#9a8a7a')}{Favoris('#B8B0A0')}</g> },
  // députés
  depute: { body: '#1E1C22', outfit: <Redingote />, hair: HautDeForme('#1A1818'), face: <g>{Sourcils('#8a8478')}{Favoris('#A8A298')}</g> },
  depute2: { body: '#2A2A3A', outfit: <Redingote c="#2A2A3A" gilet="#6A2A2A" />, hair: HautDeForme('#2A2A3A'), face: <g>{Sourcils('#3a2a1a')}{Guidon('#3a2a1a')}</g> },
  // Walter Arnold (fil rouge de la seconde moitié) : tweed, chapeau melon, moustache en guidon
  arnold: { body: '#7A6A4A', outfit: <Tweed c="#7A6A4A" tie="#8A2420" />, hair: Melon('#2A2420'), face: <g>{Sourcils('#3a2414')}{Guidon('#3a2414')}</g> },
  // le constable de Paddock Wood
  bobby: { body: '#1E2436', outfit: <Tunique />, hair: Casque, face: <g>{Sourcils('#4a3020')}{Moustache('#4a3020', 40)}</g> },
  // le juge
  juge: { body: '#1A1820', outfit: <Robe />, hair: Perruque, face: Sourcils('#8a8478') },
  // constructeurs et automobilistes
  constructeur: { body: '#3A3A4A', outfit: <Redingote c="#3A3A4A" gilet="#C8A048" tie="#2A3A6A" />, hair: Melon('#1A1A1E'), face: <g>{Sourcils('#2a1a12')}{Moustache('#2a1a12', 46)}</g> },
  auto1: { body: '#8A6A4A', outfit: <Tweed c="#8A6A4A" tie="#2A4A2A" />, hair: CasquetteAuto('#6A5A44'), face: <g>{Sourcils('#5a3a22')}{Moustache('#5a3a22', 38)}</g> },
  auto2: { body: '#4A5A6A', outfit: <Tweed c="#4A5A6A" tie="#8A2420" />, hair: CasquetteAuto('#3A3A44'), face: <g>{Sourcils('#2a1a10')}{Guidon('#2a1a10')}</g> },
  dame: { body: '#6A2A4A', outfit: <Dame />, hair: ChapeauDame, face: Sourcils('#4a2a1a') },
  // Lord Winchilsea (le petit déjeuner du départ)
  lord: { body: '#1E1C22', outfit: <Redingote gilet="#E8E0CC" tie="#C8262A" />, hair: Court('#C8C4BC'), face: <g>{Sourcils('#8a8478')}{Favoris('#C8C4BC')}{Monocle}</g> },
  // d'aujourd'hui : l'ado à la trottinette
  ado: { body: '#E85A2A', outfit: <Sweat c="#E85A2A" />, hair: Casquette('#1E2A4A'), face: Sourcils('#3a2414') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
