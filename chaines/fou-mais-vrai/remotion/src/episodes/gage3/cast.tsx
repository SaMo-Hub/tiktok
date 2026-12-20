import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 33 (Phineas Gage, 1848-1860, et aujourd'hui).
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

const GAGE_CHEVEUX = '#3A2414';
const LOOKS2D: Record<string, BeanLook> = {
  // Phineas Gage, contremaître (1848) : chemise blanche, gilet brun, casquette
  gage: { body: '#F2EEE4', outfit: <Ouvrier chemise="#F2EEE4" gilet="#6A4A2E" pant="#3A4A6A" />, hair: Raie(GAGE_CHEVEUX), face: Sourcils(GAGE_CHEVEUX) },
  // après l'accident : pansement autour de la tête
  gageBande: { body: '#F2EEE4', outfit: <Ouvrier chemise="#F2EEE4" gilet="#6A4A2E" pant="#3A4A6A" />, hair: <g>{Raie(GAGE_CHEVEUX)}{Bandage}</g>, face: Sourcils(GAGE_CHEVEUX) },
  // guéri, mais changé (cicatrice, paupière)
  gageApres: { body: '#F2EEE4', outfit: <Ouvrier chemise="#F2EEE4" gilet="#6A4A2E" pant="#3A4A6A" />, hair: Raie(GAGE_CHEVEUX), face: <g>{Sourcils(GAGE_CHEVEUX, true)}{CicatriceFront}{Paupiere}</g> },
  // cocher au Chili (1852-1859)
  gageCocher: { body: '#3A2E26', outfit: <Poncho />, hair: <g>{Raie(GAGE_CHEVEUX)}{Plat}</g>, face: <g>{Sourcils(GAGE_CHEVEUX)}{CicatriceFront}{Paupiere}{Favoris(GAGE_CHEVEUX)}</g> },
  // portrait final (comme le daguerréotype : la barre à la main, veste du dimanche)
  gagePortrait: { body: '#2E2A2A', outfit: <Redingote c="#2E2A2A" gilet="#4A3A2A" />, hair: Raie(GAGE_CHEVEUX), face: <g>{Sourcils(GAGE_CHEVEUX)}{CicatriceFront}{Paupiere}{Favoris(GAGE_CHEVEUX)}</g> },
  // ouvriers de l'équipe
  ouvrier1: { body: '#B8402A', outfit: <Ouvrier chemise="#B8402A" pant="#4A3A2A" />, hair: Paille, face: <g>{Sourcils('#2a1a10')}{Barbe('#2a1a10')}</g> },
  ouvrier2: { body: '#5A7AA8', outfit: <Ouvrier chemise="#5A7AA8" pant="#3A3A3A" />, hair: CasquetteOuvrier('#4A4A3A'), face: <g>{Sourcils('#8a5a2a')}{Moustache('#8a5a2a', 40)}</g> },
  // les patrons du chemin de fer
  patron1: { body: '#22222A', outfit: <Redingote />, hair: HautDeForme(), face: <g>{Sourcils('#6a6a6a')}{Favoris('#8a8478')}</g> },
  patron2: { body: '#3A2A22', outfit: <Redingote c="#3A2A22" gilet="#A83A2A" />, hair: HautDeForme('#2A1E18'), face: <g>{Sourcils('#3a2a1a')}{Moustache('#3a2a1a', 46)}</g> },
  // le médecin (Dr Williams)
  docteur: { body: '#22222A', outfit: <Redingote gilet="#3A3A4A" />, hair: HautDeForme(), face: <g>{Sourcils('#5a4030')}{Barbe('#5a4030')}{Lunettes()}</g> },
  // les amis du village
  amie: { body: '#5A7A5A', outfit: <Robe c="#5A7A5A" />, hair: Bonnet('#F4F1EA'), face: Sourcils('#6a3a1a') },
  ami: { body: '#8A6A3A', outfit: <Ouvrier chemise="#E8DCC0" gilet="#8A6A3A" pant="#4A4A3A" />, hair: Court('#C8A060'), face: <g>{Sourcils('#8a6a3a')}{Barbe('#8a6a3a')}</g> },
  // aujourd'hui : l'analogie, le visiteur du musée
  moderne: { body: '#E07A3A', outfit: <Sweat c="#E07A3A" />, hair: Court('#2a1a10'), face: Sourcils('#2a1a10') },
  visiteuse: { body: '#3A8A8A', outfit: <Tee c="#3A8A8A" pant="#2A2A3A" />, hair: Raie('#8A4A2A'), face: <g>{Sourcils('#6a3a1a')}{Lunettes('#4a2a6a')}</g> },
  // passager de la diligence
  passager: { body: '#22222A', outfit: <Redingote c="#4A3A5A" />, hair: HautDeForme('#2A2A30'), face: <g>{Sourcils('#3a2a1a')}{Moustache('#3a2a1a', 36)}</g> },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
