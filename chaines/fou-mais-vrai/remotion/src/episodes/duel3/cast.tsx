import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 17 (Bohr et les duels de western). Marionnettes v2 (`rig: 'toon2'`) :
// yeux à ±26 dans le repère de tête (rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnages d'illustration : Niels Bohr et George Gamow ne sont pas dessinés d'après leurs photos ;
// les cow-boys, les élèves, les volontaires de Birmingham et la chercheuse sont génériques.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Costume trois pièces, chemise blanche, cravate (Bohr, les élèves)
const Costume: React.FC<{ c: string; cravate: string; gilet?: string }> = ({ c, cravate, gilet }) => (
  <g>
    <Uni c={c} />
    {gilet && <path d="M -30 -230 L 30 -230 L 34 -40 L -34 -40 Z" fill={gilet} stroke={INK} strokeWidth={3} />}
    <path d="M -26 -240 L 26 -240 L 0 -140 Z" fill="#F4F1EA" />
    <polygon points="-8,-232 8,-232 10,-160 0,-146 -10,-160" fill={cravate} stroke={INK} strokeWidth={3} />
    <path d="M -40 -240 L 0 -130 L 40 -240" fill="none" stroke={INK} strokeWidth={4} />
    {[-100, -60].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#1a141e" />)}
    <rect x={40} y={-190} width={24} height={6} fill="#F4F1EA" />
  </g>
);
// Pull jacquard sur chemise (Gamow, jeune)
const Pull: React.FC<{ c: string; motif: string }> = ({ c, motif }) => (
  <g>
    <Uni c={c} />
    <path d="M -30 -240 L 0 -204 L 30 -240" fill="#F4F1EA" stroke={INK} strokeWidth={4} />
    {[-160, -110].map((y) => [-60, -20, 20, 60].map((x) => <path key={`${x}${y}`} d={`M ${x - 14} ${y} L ${x} ${y - 14} L ${x + 14} ${y} L ${x} ${y + 14} Z`} fill={motif} />))}
  </g>
);
// Chemise de cow-boy, gilet, foulard, ceinturon à étui
const Cowboy: React.FC<{ chemise: string; gilet: string; foulard: string; etoile?: boolean }> = ({ chemise, gilet, foulard, etoile }) => (
  <g>
    <Uni c={chemise} />
    <path d="M -80 -240 L -26 -240 L -18 -40 L -80 -40 Z" fill={gilet} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 80 -240 L 26 -240 L 18 -40 L 80 -40 Z" fill={gilet} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -44 -244 Q 0 -220 44 -244 L 0 -186 Z" fill={foulard} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    {etoile && <path d="M -50 -170 L -45 -158 L -32 -158 L -42 -150 L -38 -137 L -50 -145 L -62 -137 L -58 -150 L -68 -158 L -55 -158 Z" fill="#E8C040" stroke={INK} strokeWidth={2} />}
    <rect x={-80} y={-44} width={160} height={20} fill="#5A3A22" stroke={INK} strokeWidth={3} />
    <rect x={-10} y={-46} width={20} height={24} fill="#C8A048" stroke={INK} strokeWidth={2} />
    <path d="M 52 -30 L 78 -30 L 74 20 L 56 20 Z" fill="#6A4026" stroke={INK} strokeWidth={3} />
  </g>
);
// T-shirt (les volontaires de 2010)
const Tshirt: React.FC<{ c: string; logo?: string }> = ({ c, logo }) => (
  <g>
    <Uni c={c} />
    <path d="M -28 -240 Q 0 -218 28 -240" fill="none" stroke={INK} strokeWidth={4} />
    {logo && <circle cx={0} cy={-150} r={24} fill={logo} stroke={INK} strokeWidth={3} />}
    <rect x={-80} y={-40} width={160} height={60} fill="#2E3A5A" />
  </g>
);
// Blouse blanche (la chercheuse)
const Blouse: React.FC = () => (
  <g>
    <Uni c="#6A8AC0" />
    <path d="M -80 -240 L -10 -240 L -6 20 L -80 20 Z" fill="#F6F4F0" stroke={INK} strokeWidth={4} />
    <path d="M 80 -240 L 10 -240 L 6 20 L 80 20 Z" fill="#F6F4F0" stroke={INK} strokeWidth={4} />
    <rect x={30} y={-170} width={34} height={30} rx={3} fill="none" stroke={INK} strokeWidth={3} />
    <line x1={40} y1={-170} x2={40} y2={-190} stroke="#2E5AA8" strokeWidth={5} strokeLinecap="round" />
  </g>
);

// ---- coiffures et visages (repère de tête, rayon 100)
// Bohr : grand front dégarni, cheveux plaqués sur les côtés
const Degarni = (c: string) => (
  <g fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <path d="M -100 6 Q -106 -70 -60 -96 Q -70 -60 -84 -30 Q -90 -10 -88 10 Z" />
    <path d="M 100 6 Q 106 -70 60 -96 Q 70 -60 84 -30 Q 90 -10 88 10 Z" />
    <path d="M -50 -100 Q 0 -114 50 -100 Q 20 -96 0 -98 Q -20 -96 -50 -100 Z" />
  </g>
);
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-44} y1={-34} x2={-12} y2={-38} /><line x1={12} y1={-38} x2={44} y2={-34} /></g>;
const Bajoues = <g fill="none" stroke="rgba(36,23,38,0.4)" strokeWidth={3}><path d="M -70 30 Q -66 56 -44 66" /><path d="M 70 30 Q 66 56 44 66" /></g>;
// Gamow : grande mèche blonde en bataille
const Bataille = (c: string) => (
  <path d="M -100 -10 Q -112 -90 -40 -116 L -20 -134 L 0 -112 L 26 -138 L 40 -112 Q 112 -96 100 -10 Q 86 -60 40 -66 Q 0 -90 -30 -64 Q -80 -66 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
);
const Lunettes = (
  <g fill="rgba(255,255,255,0.12)" stroke="#241726" strokeWidth={5}>
    <circle cx={-27} cy={0} r={19} /><circle cx={27} cy={0} r={19} /><line x1={-8} y1={-2} x2={8} y2={-2} fill="none" />
  </g>
);
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Raie = (c: string) => (
  <path d="M -100 -10 Q -104 -106 0 -110 Q 104 -106 100 -10 Q 92 -60 40 -70 Q 10 -90 -20 -66 Q -70 -70 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
);
const Queue = (c: string) => <g><path d="M -100 -10 Q -104 -106 0 -110 Q 104 -106 100 -10 Q 80 -70 0 -76 Q -80 -70 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-118} r={26} fill={c} stroke={INK} strokeWidth={5} /></g>;
const Moustache = (c: string, w = 32) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 38 0 31 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke="#241726" strokeWidth={3} />;
const Barbe3j = <path d="M -80 30 Q -70 90 0 98 Q 70 90 80 30 Q 60 70 0 74 Q -60 70 -80 30 Z" fill="rgba(36,23,38,0.25)" />;
// Chapeau de cow-boy (bord relevé)
const Stetson = (c: string, ruban: string) => (
  <g>
    <path d="M -70 -60 Q -78 -150 -30 -156 Q 0 -140 30 -156 Q 78 -150 70 -60 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-72} y={-84} width={144} height={20} fill={ruban} stroke={INK} strokeWidth={3} />
    <path d="M -150 -76 Q -130 -50 -70 -58 Q 0 -66 70 -58 Q 130 -50 150 -76 Q 140 -40 70 -40 Q 0 -46 -70 -40 Q -140 -40 -150 -76 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

const LOOKS2D: Record<string, BeanLook> = {
  // Niels Bohr (illustration) : costume gris anthracite, gilet, cravate bordeaux, grand front, sourcils épais
  bohr: { body: '#4A4E5A', outfit: <Costume c="#4A4E5A" cravate="#7A2232" gilet="#3A3E48" />, hair: Degarni('#4A3A30'), face: <g>{Sourcils('#3A2A22')}{Bajoues}</g> },
  // Bohr en cow-boy pour la chute : même costume, chapeau de western clair
  bohrcow: { body: '#4A4E5A', outfit: <Costume c="#4A4E5A" cravate="#7A2232" gilet="#3A3E48" />, hair: <g>{Degarni('#4A3A30')}{Stetson('#D8B47A', '#5A3A22')}</g>, face: <g>{Sourcils('#3A2A22')}{Bajoues}</g> },
  // George Gamow jeune (illustration) : grand, pull vert à losanges, mèche blonde, lunettes rondes
  gamow: { body: '#3E7A5A', outfit: <Pull c="#3E7A5A" motif="#D8B040" />, hair: Bataille('#E0C070'), face: Lunettes },
  // les élèves de l'institut
  eleve: { body: '#6A5040', outfit: <Costume c="#6A5040" cravate="#2E5A8A" />, hair: Raie('#2A1E18') },
  eleve2: { body: '#3A4A6A', outfit: <Costume c="#3A4A6A" cravate="#C08A2A" />, hair: Court('#8A5A2A'), face: Lunettes },
  // le méchant : chapeau noir, gilet noir, foulard rouge, moustache, barbe de trois jours
  mechant: { body: '#3A3236', outfit: <Cowboy chemise="#8A3A2E" gilet="#1E1A1E" foulard="#C0302A" />, hair: Stetson('#1E1A1E', '#6A2A22'), face: <g>{Barbe3j}{Moustache('#1E1A1E', 36)}</g> },
  // le héros : chapeau clair, chemise sable, gilet brun, foulard bleu, étoile de shérif
  heros: { body: '#D8C090', outfit: <Cowboy chemise="#E0C890" gilet="#7A5232" foulard="#2E6AB0" etoile />, hair: Stetson('#E8D4A8', '#7A5232') },
  // les volontaires de Birmingham (2010)
  vol1: { body: '#C0302A', outfit: <Tshirt c="#C0302A" logo="#F5D33A" />, hair: Queue('#6A3A1E') },
  vol2: { body: '#2E8A6A', outfit: <Tshirt c="#2E8A6A" />, hair: Court('#1E1A1E') },
  // la chercheuse
  cherch: { body: '#F6F4F0', outfit: <Blouse />, hair: Queue('#3A2A22'), face: Lunettes },
  // spectateurs du cinéma
  spect1: { body: '#7A3A4A', outfit: <Costume c="#7A3A4A" cravate="#1E1A1E" />, hair: Court('#C8A060') },
  spect2: { body: '#4A6A4A', outfit: <Pull c="#4A6A4A" motif="#B0322A" />, hair: Queue('#2A1E18') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
