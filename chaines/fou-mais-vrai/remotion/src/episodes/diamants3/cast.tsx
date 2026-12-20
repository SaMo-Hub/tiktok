import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 36 (les diamants semés, 1872, et aujourd'hui).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnes réelles (Gage, le Dr Williams) : silhouettes d'époque, sans chercher la ressemblance.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Ouvrier de 1848 : chemise, gilet, bretelles, pantalon de toile
const Ouvrier: React.FC<{ chemise: string; gilet?: string; pant: string }> = ({ chemise, gilet, pant }) => (
  <g>
    <Uni c={chemise} />
    <path d="M -30 -240 L 0 -214 L 30 -240" fill="none" stroke={INK} strokeWidth={4} />
    {gilet ? <path d="M -80 -240 L -26 -240 L 0 -150 L 26 -240 L 80 -240 L 80 -70 L -80 -70 Z" fill={gilet} stroke={INK} strokeWidth={3} />
      : <g stroke="#5A3A22" strokeWidth={10}><line x1={-40} y1={-240} x2={-40} y2={-70} /><line x1={40} y1={-240} x2={40} y2={-70} /></g>}
    {gilet && [-200, -170, -140].map((y) => <circle key={y} cx={6 + (y + 200) * 0.05} cy={y + 30} r={5} fill="#D8B048" />)}
    <rect x={-80} y={-70} width={160} height={90} fill={pant} />
    <rect x={-80} y={-76} width={160} height={10} fill="#3A2A1A" />
  </g>
);
// Redingote noire (patrons, médecin)
const Redingote: React.FC<{ c?: string; gilet?: string }> = ({ c = '#22222A', gilet = '#8A6A3A' }) => (
  <g>
    <Uni c={c} />
    <polygon points="-34,-240 0,-150 34,-240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <path d="M -22 -236 L 0 -222 L 22 -236 L 22 -214 L 0 -222 L -22 -214 Z" fill="#141414" />
    <polygon points="-20,-200 20,-200 10,-110 -10,-110" fill={gilet} opacity={0.9} />
    <path d="M -34 -240 L -60 -170 L -8 -100 M 34 -240 L 60 -170 L 8 -100" stroke={INK} strokeWidth={4} fill="none" />
    <path d="M -12 -150 Q 30 -140 40 -120" stroke="#D8B048" strokeWidth={3} fill="none" />
  </g>
);
// Cocher au Chili : poncho rayé sur chemise, pantalon sombre
const Poncho: React.FC = () => (
  <g>
    <Uni c="#3A2E26" />
    <path d="M -86 -244 L 86 -244 L 96 -110 Q 0 -86 -96 -110 Z" fill="#B8402A" stroke={INK} strokeWidth={4} />
    {[-220, -186, -152, -124].map((y, i) => <path key={y} d={`M -${88 + i * 2} ${y} L ${88 + i * 2} ${y}`} stroke={i % 2 ? '#E8B848' : '#2A3A6A'} strokeWidth={9} />)}
    <path d="M -24 -244 Q 0 -226 24 -244" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
  </g>
);
// Robe et tablier (villageoise)
const Robe: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -30 -240 Q 0 -222 30 -240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <path d="M -50 -170 L 50 -170 L 60 20 L -60 20 Z" fill="#F4F1EA" stroke={INK} strokeWidth={3} opacity={0.95} />
  </g>
);
// Aujourd'hui : sweat à capuche, t-shirt
const Sweat: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -50 -240 Q 0 -200 50 -240" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={10} />
    <line x1={-14} y1={-226} x2={-18} y2={-180} stroke="#F4F1EA" strokeWidth={4} /><line x1={14} y1={-226} x2={18} y2={-180} stroke="#F4F1EA" strokeWidth={4} />
    <rect x={-46} y={-130} width={92} height={36} rx={8} fill="rgba(0,0,0,0.18)" />
    <rect x={-80} y={-60} width={160} height={80} fill="#2A3A5A" />
  </g>
);
const Tee: React.FC<{ c: string; pant?: string }> = ({ c, pant = '#3A4A6A' }) => (
  <g>
    <Uni c={c} />
    <path d="M -30 -240 Q 0 -214 30 -240" stroke="rgba(0,0,0,0.3)" strokeWidth={8} fill="none" />
    <rect x={-80} y={-70} width={160} height={90} fill={pant} />
  </g>
);

// ---- coiffures et couvre-chefs (repère de tête, rayon 100)
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Raie = (c: string) => <path d="M -100 -10 Q -108 -112 -10 -112 Q 104 -114 100 -10 Q 92 -64 40 -80 Q 10 -66 -20 -84 Q -70 -70 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} />;
const HautDeForme = (c = '#1A1A20') => (
  <g>
    <path d="M -64 -86 L -58 -236 L 58 -236 L 64 -86 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-62} y={-112} width={124} height={16} fill="#5A3A2A" />
    <ellipse cx={0} cy={-84} rx={110} ry={16} fill={c} stroke={INK} strokeWidth={5} />
  </g>
);
const Paille = (
  <g>
    <ellipse cx={0} cy={-80} rx={128} ry={22} fill="#E8C870" stroke={INK} strokeWidth={5} />
    <path d="M -66 -80 Q -64 -150 0 -152 Q 64 -150 66 -80 Z" fill="#E8C870" stroke={INK} strokeWidth={5} />
    <rect x={-64} y={-100} width={128} height={14} fill="#8A3A2A" />
  </g>
);
const CasquetteOuvrier = (c: string) => (
  <g>
    <path d="M -100 -50 Q -110 -136 0 -138 Q 110 -136 100 -50 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -96 -52 Q 0 -30 96 -52 Q 60 -34 0 -32 Q -60 -34 -96 -52 Z" fill="#2A2018" stroke={INK} strokeWidth={4} />
  </g>
);
// Chapeau plat à large bord (cocher au Chili)
const Plat = (
  <g>
    <ellipse cx={0} cy={-84} rx={136} ry={20} fill="#2A2420" stroke={INK} strokeWidth={5} />
    <path d="M -62 -84 L -58 -140 L 58 -140 L 62 -84 Z" fill="#2A2420" stroke={INK} strokeWidth={5} />
    <rect x={-60} y={-104} width={120} height={12} fill="#B8402A" />
  </g>
);
const Bonnet = (c: string) => (
  <g>
    <path d="M -112 20 Q -124 -126 0 -128 Q 124 -126 112 20 Q 100 -60 0 -70 Q -100 -60 -112 20 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -100 10 Q -60 70 -20 40 M 100 10 Q 60 70 20 40" stroke={INK} strokeWidth={4} fill="none" />
  </g>
);
// Pansement autour de la tête (pansement épais sur le dessus, à gauche du crâne, côté sortie de la barre)
const Bandage = (
  <g>
    <path d="M -102 -36 Q 0 -64 102 -36 L 102 -6 Q 0 -34 -102 -6 Z" fill="#F6F4EE" stroke={INK} strokeWidth={4} />
    <ellipse cx={22} cy={-92} rx={46} ry={22} fill="#F6F4EE" stroke={INK} strokeWidth={4} />
    <path d="M 0 -96 L 44 -88 M 10 -84 L 36 -100" stroke="#C8C0B0" strokeWidth={3} />
  </g>
);

// ---- visages
const Sourcils = (c: string, colere = false) => colere
  ? <g stroke={c} strokeWidth={11} strokeLinecap="round"><line x1={-48} y1={-42} x2={-12} y2={-26} /><line x1={12} y1={-26} x2={48} y2={-42} /></g>
  : <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;
const Barbe = (c: string) => <path d="M -90 10 Q -80 96 0 100 Q 80 96 90 10 Q 60 60 0 62 Q -60 60 -90 10 Z" fill={c} opacity={0.55} />;
const Favoris = (c: string) => <g fill={c} opacity={0.75}><path d="M -98 -20 Q -96 40 -70 60 L -64 20 Q -80 0 -82 -20 Z" /><path d="M 98 -20 Q 96 40 70 60 L 64 20 Q 80 0 82 -20 Z" /></g>;
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Lunettes = (c = '#2a2a2a') => <g fill="rgba(255,255,255,0.15)" stroke={c} strokeWidth={5}><circle cx={-26} cy={0} r={19} /><circle cx={26} cy={0} r={19} /><line x1={-7} y1={-2} x2={7} y2={-2} /></g>;
// Gage après l'accident : cicatrice au front, paupière gauche tombante
const CicatriceFront = <path d="M 18 -64 Q 30 -74 44 -66" stroke="#B05A5A" strokeWidth={5} fill="none" strokeLinecap="round" />;
const Paupiere = <path d="M 8 -10 Q 26 -24 44 -10 L 44 -4 Q 26 -14 8 -4 Z" fill="#E8B48C" stroke={INK} strokeWidth={3} />;

// Chapeau de prospecteur, bord mou cabossé
const Feutre = (c: string, bande = '#3A2A1A') => (
  <g>
    <path d="M -132 -78 Q -60 -98 0 -96 Q 60 -98 132 -78 Q 70 -62 0 -64 Q -70 -62 -132 -78 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -66 -82 Q -70 -150 -20 -152 Q 0 -138 20 -152 Q 70 -150 66 -82 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -64 -100 Q 0 -110 64 -100 L 64 -86 Q 0 -96 -64 -86 Z" fill={bande} />
  </g>
);
const Chignon = (c: string) => <g><path d="M -100 -10 Q -108 -112 0 -114 Q 108 -112 100 -10 Q 96 -70 0 -78 Q -96 -70 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-118} r={34} fill={c} stroke={INK} strokeWidth={5} /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // Philip Arnold : chemise rouge, gilet, feutre brun, barbe
  arnold: { body: '#B8402A', outfit: <Ouvrier chemise="#B8402A" gilet="#4A3A2A" pant="#3A3A4A" />, hair: Feutre('#7A5A3A'), face: <g>{Sourcils('#3a2414')}{Barbe('#3a2414')}</g> },
  // John Slack : chemise bleue, bretelles, feutre gris, moustache
  slack: { body: '#5A7AA8', outfit: <Ouvrier chemise="#5A7AA8" pant="#4A3A2A" />, hair: Feutre('#6A6A62', '#2A2A2A'), face: <g>{Sourcils('#5a4a3a')}{Moustache('#5a4a3a', 44)}</g> },
  // banquiers de San Francisco
  banquier: { body: '#22222A', outfit: <Redingote gilet="#A8843A" />, hair: HautDeForme(), face: <g>{Sourcils('#6a6a6a')}{Favoris('#8a8478')}</g> },
  banquier2: { body: '#3A2A22', outfit: <Redingote c="#3A2A22" gilet="#A83A2A" />, hair: Court('#2a1a10'), face: <g>{Sourcils('#3a2a1a')}{Moustache('#3a2a1a', 46)}</g> },
  // le bijoutier de New York (barbe blanche, lunettes)
  bijoutier: { body: '#22222A', outfit: <Redingote gilet="#3A3A4A" />, hair: Court('#D8D4CC'), face: <g>{Sourcils('#C8C4BC')}{Barbe('#E8E4DC')}{Lunettes()}</g> },
  // l'ingénieur des mines : veste claire, casquette
  ingenieur: { body: '#C8B48A', outfit: <Redingote c="#B8A47A" gilet="#6A5A3A" />, hair: CasquetteOuvrier('#5A5A4A'), face: <g>{Sourcils('#4a3a2a')}{Moustache('#4a3a2a', 36)}</g> },
  // le géologue Clarence King : chemise verte, gilet, feutre clair, barbe courte
  king: { body: '#4A6A4A', outfit: <Ouvrier chemise="#4A6A4A" gilet="#8A6A3A" pant="#3A3A2A" />, hair: Feutre('#C8B48A', '#5A3A1A'), face: <g>{Sourcils('#6a4a2a')}{Barbe('#6a4a2a')}</g> },
  // aujourd'hui : l'enfant qui cherche les œufs, le parent qui les a cachés
  enfant: { body: '#E07A3A', outfit: <Sweat c="#E07A3A" />, hair: Court('#2a1a10'), face: Sourcils('#2a1a10') },
  parent: { body: '#3A8A8A', outfit: <Tee c="#3A8A8A" pant="#2A2A3A" />, hair: Chignon('#8A4A2A'), face: <g>{Sourcils('#6a3a1a')}{Lunettes('#4a2a6a')}</g> },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
export const _RESERVE = { Poncho, Robe, Paille, Plat, Bonnet, Bandage, CicatriceFront, Paupiere, Raie };
