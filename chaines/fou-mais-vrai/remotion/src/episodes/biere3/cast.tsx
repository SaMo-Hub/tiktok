import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 31 (la vague de bière, Londres 1814).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnes réelles (George Crick, le coroner) : silhouettes d'époque, sans chercher la ressemblance.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Chemise, gilet et tablier de cuir (magasinier, ouvriers de la brasserie)
const Tablier: React.FC<{ gilet: string; chemise?: string }> = ({ gilet, chemise = '#EDE6D6' }) => (
  <g>
    <Uni c={chemise} />
    <path d="M -80 -240 L -22 -240 L 0 -130 L -80 -130 Z M 80 -240 L 22 -240 L 0 -130 L 80 -130 Z" fill={gilet} stroke={INK} strokeWidth={4} />
    <path d="M -54 -150 L 54 -150 L 62 20 L -62 20 Z" fill="#8A5A34" stroke={INK} strokeWidth={4} />
    <path d="M -54 -150 L -40 -240 M 54 -150 L 40 -240" stroke="#6A4224" strokeWidth={8} />
    <path d="M -30 -236 L 0 -210 L 30 -236" fill="none" stroke={INK} strokeWidth={3} />
  </g>
);
// Redingote à col haut et cravate blanche (1814) : contremaître, brasseur, coroner, député
const Habit: React.FC<{ c: string; gilet: string; chaine?: boolean }> = ({ c, gilet, chaine }) => (
  <g>
    <Uni c={c} />
    <polygon points="-36,-240 0,-140 36,-240" fill={gilet} stroke={INK} strokeWidth={4} />
    <path d="M -22 -240 Q 0 -196 22 -240 Z" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <path d="M -36 -240 L -64 -176 L -8 -128 M 36 -240 L 64 -176 L 8 -128" stroke={INK} strokeWidth={4} fill="none" />
    {chaine && <path d="M -14 -170 Q 14 -158 34 -172" stroke="#C8A048" strokeWidth={5} fill="none" />}
  </g>
);
// Robe noire à rabat (le coroner)
const RobeNoire: React.FC = () => (
  <g>
    <Uni c="#1A1820" />
    <path d="M -24 -240 L -10 -206 L 10 -206 L 24 -240 Z" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <path d="M -8 -206 L -12 -180 L -2 -180 Z M 8 -206 L 12 -180 L 2 -180 Z" fill="#F4F1EA" stroke={INK} strokeWidth={2} />
  </g>
);
// Grand manteau à pèlerine (gardien du quartier)
const Manteau: React.FC = () => (
  <g>
    <Uni c="#4A4232" />
    <path d="M -80 -240 L 80 -240 L 80 -170 Q 0 -150 -80 -170 Z" fill="#3A3426" stroke={INK} strokeWidth={4} />
    {[-140, -100, -60].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#C8A048" stroke={INK} strokeWidth={2} />)}
  </g>
);
// Robe et châle (femmes de St Giles)
const Chale: React.FC<{ robe: string; chale: string }> = ({ robe, chale }) => (
  <g>
    <Uni c={robe} />
    <path d="M -80 -240 L 80 -240 L 40 -150 L 0 -120 L -40 -150 Z" fill={chale} stroke={INK} strokeWidth={4} />
    <rect x={-80} y={-60} width={160} height={14} fill="rgba(0,0,0,0.15)" />
  </g>
);
// Chemise à manches retroussées, bretelles (homme du quartier)
const Bretelles: React.FC<{ c: string; pant?: string }> = ({ c, pant = '#4A3E34' }) => (
  <g>
    <Uni c={c} />
    <path d="M -46 -240 L -36 -110 M 46 -240 L 36 -110" stroke="#5A3A22" strokeWidth={10} />
    <rect x={-80} y={-110} width={160} height={130} fill={pant} />
    <path d="M -24 -240 L 0 -214 L 24 -240" fill="none" stroke={INK} strokeWidth={3} />
  </g>
);
// Aujourd'hui : t-shirt de foot, pull
const Maillot: React.FC<{ c: string; n: string }> = ({ c, n }) => (
  <g>
    <Uni c={c} />
    <text x={0} y={-130} fontSize={80} fontWeight={900} fill="#F4F1EA" textAnchor="middle" fontFamily="sans-serif">{n}</text>
    <rect x={-80} y={-50} width={160} height={70} fill="#1E2A4A" />
  </g>
);
const Pull: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -30 -240 Q 0 -216 30 -240" stroke="rgba(0,0,0,0.3)" strokeWidth={10} fill="none" />
    {[-180, -120, -60].map((y) => <path key={y} d={`M -80 ${y} L 80 ${y}`} stroke="rgba(255,255,255,0.18)" strokeWidth={10} />)}
  </g>
);

// ---- chapeaux et coiffures (repère de tête, rayon 100)
const Gapette = (c: string) => (
  <path d="M -96 -46 Q -110 -130 0 -128 Q 104 -128 100 -56 Q 120 -50 132 -40 Q 80 -30 0 -40 Q -60 -40 -96 -46 Z" fill={c} stroke={INK} strokeWidth={5} />
);
const HautDeForme = (c: string) => (
  <g>
    <path d="M -116 -54 Q 0 -74 116 -54 Q 110 -36 0 -42 Q -110 -36 -116 -54 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -70 -60 L -80 -200 Q 0 -212 80 -200 L 70 -60 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-72} y={-92} width={144} height={20} fill="#3A2A2A" />
  </g>
);
const Bicorne = (
  <path d="M -130 -56 Q -80 -150 0 -130 Q 80 -150 130 -56 Q 60 -80 0 -70 Q -60 -80 -130 -56 Z" fill="#1E1C22" stroke={INK} strokeWidth={5} />
);
const ChapeauRond = (c: string) => (
  <g>
    <path d="M -124 -50 Q 0 -70 124 -50 Q 116 -32 0 -38 Q -116 -32 -124 -50 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -70 -56 Q -74 -146 0 -148 Q 74 -146 70 -56 Z" fill={c} stroke={INK} strokeWidth={5} />
  </g>
);
const Coiffe = (c: string) => (
  <g>
    <path d="M -110 10 Q -120 -136 0 -138 Q 120 -136 110 10 Q 100 -60 0 -70 Q -100 -60 -110 10 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -110 -20 Q -136 -30 -126 -60 M 110 -20 Q 136 -30 126 -60" stroke={INK} strokeWidth={4} fill="none" />
  </g>
);
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Meches = (c: string) => <path d="M -100 -10 Q -110 -118 0 -116 Q 110 -118 100 -10 Q 90 -70 40 -84 Q 20 -60 -10 -80 Q -50 -60 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Casquette = (c: string) => (
  <g>
    <path d="M -98 -40 Q -106 -130 0 -132 Q 106 -130 98 -40 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M 60 -48 Q 130 -54 150 -36 Q 110 -24 60 -34 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);

// ---- visages
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;
const Favoris = (c: string) => <g fill={c} stroke={INK} strokeWidth={3}><path d="M -96 -20 Q -104 40 -70 70 L -60 20 Z" /><path d="M 96 -20 Q 104 40 70 70 L 60 20 Z" /></g>;
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Lunettes = <g fill="rgba(255,255,255,0.15)" stroke="#2a2a2a" strokeWidth={5}><circle cx={-26} cy={0} r={20} /><circle cx={26} cy={0} r={20} /><line x1={-6} y1={0} x2={6} y2={0} /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // George Crick, le magasinier (fil rouge : son petit mot)
  crick: { body: '#EDE6D6', outfit: <Tablier gilet="#3A4A6A" />, hair: Gapette('#4A3A2A'), face: <g>{Sourcils('#4a3020')}{Favoris('#6A4A2A')}</g> },
  // son chef (contremaître)
  chef: { body: '#2A2A34', outfit: <Habit c="#2A2A34" gilet="#8A6A3A" chaine />, hair: HautDeForme('#1E1C22'), face: <g>{Sourcils('#3a2a1a')}{Moustache('#3a2a1a', 44)}</g> },
  // le brasseur (propriétaire)
  brasseur: { body: '#3A2A22', outfit: <Habit c="#3A2A22" gilet="#C8A048" chaine />, hair: HautDeForme('#2A2020'), face: <g>{Sourcils('#8a8478')}{Favoris('#A8A298')}</g> },
  // ouvriers de la brasserie et du quartier
  ouvrier: { body: '#D8D0C0', outfit: <Bretelles c="#D8D0C0" />, hair: Gapette('#5A4632'), face: <g>{Sourcils('#4a3020')}{Moustache('#4a3020', 36)}</g> },
  ouvrier2: { body: '#C8B8A0', outfit: <Tablier gilet="#5A3A2A" chemise="#D8CCB8" />, hair: Meches('#2a1a10'), face: Sourcils('#2a1a10') },
  // famille de la cave
  pere: { body: '#B8A890', outfit: <Bretelles c="#B8A890" pant="#3A3430" />, hair: Court('#3a2a1a'), face: <g>{Sourcils('#3a2a1a')}{Favoris('#3a2a1a')}</g> },
  mere: { body: '#6A4A5A', outfit: <Chale robe="#6A4A5A" chale="#A8783A" />, hair: Coiffe('#EDE6D6'), face: Sourcils('#5a3a22') },
  voisine: { body: '#3A5A4A', outfit: <Chale robe="#3A5A4A" chale="#8A3A2A" />, hair: Coiffe('#E0D8C8'), face: Sourcils('#2a1a10') },
  // le coroner et les jurés
  coroner: { body: '#1A1820', outfit: <RobeNoire />, hair: Court('#C8C4BC'), face: <g>{Sourcils('#8a8478')}{Lunettes}</g> },
  jure1: { body: '#4A3A2A', outfit: <Habit c="#4A3A2A" gilet="#8A2A2A" />, hair: Court('#5a3a22'), face: <g>{Sourcils('#5a3a22')}{Favoris('#5a3a22')}</g> },
  jure2: { body: '#2A3A4A', outfit: <Habit c="#2A3A4A" gilet="#D8D0B8" />, hair: Meches('#8a8478'), face: Sourcils('#8a8478') },
  jure3: { body: '#3A3A2A', outfit: <Habit c="#3A3A2A" gilet="#6A6A3A" />, hair: Court('#2a1a10'), face: <g>{Sourcils('#2a1a10')}{Moustache('#2a1a10', 38)}</g> },
  // un député (le remboursement des taxes)
  depute: { body: '#1E1C22', outfit: <Habit c="#1E1C22" gilet="#6A2A2A" />, hair: Bicorne, face: <g>{Sourcils('#8a8478')}{Favoris('#A8A298')}</g> },
  // le gardien du quartier et les curieux
  gardien: { body: '#4A4232', outfit: <Manteau />, hair: ChapeauRond('#2A2622'), face: <g>{Sourcils('#4a3020')}{Moustache('#6a5a4a', 46)}</g> },
  curieux1: { body: '#5A3A5A', outfit: <Habit c="#5A3A5A" gilet="#D8C8A0" />, hair: HautDeForme('#3A2A3A'), face: <g>{Sourcils('#2a1a10')}{Lunettes}</g> },
  curieux2: { body: '#2E4A6A', outfit: <Chale robe="#2E4A6A" chale="#D8C8A0" />, hair: Coiffe('#F0E8D8'), face: Sourcils('#4a2a1a') },
  // d'aujourd'hui : l'ado au ballon et le voisin
  ado: { body: '#C8262A', outfit: <Maillot c="#C8262A" n="10" />, hair: Casquette('#1E2A4A'), face: Sourcils('#3a2414') },
  voisin: { body: '#5A7A4A', outfit: <Pull c="#5A7A4A" />, hair: Meches('#8a8478'), face: <g>{Sourcils('#5a5048')}{Moustache('#8a8478', 40)}</g> },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
