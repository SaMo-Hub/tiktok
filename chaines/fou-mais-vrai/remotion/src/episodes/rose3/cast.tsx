import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 32 (la cellule rose, 1979-2014).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnes réelles (Schauss, Baker, Miller, Becker) : silhouettes d'époque, sans chercher la ressemblance.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Combinaison de détenu à numéro
const Combi: React.FC<{ c: string; n: string; poche?: string }> = ({ c, n, poche = 'rgba(0,0,0,0.18)' }) => (
  <g>
    <Uni c={c} />
    <path d="M -30 -240 L 0 -200 L 30 -240" fill="none" stroke={INK} strokeWidth={4} />
    <line x1={0} y1={-200} x2={0} y2={-60} stroke={INK} strokeWidth={3} />
    <rect x={-62} y={-176} width={44} height={36} fill={poche} stroke={INK} strokeWidth={3} />
    <text x={34} y={-120} fontSize={40} fontWeight={900} fill="rgba(0,0,0,0.55)" textAnchor="middle" fontFamily="sans-serif">{n}</text>
  </g>
);
// Débardeur blanc (détenu costaud, tatouage sur le torse)
const Debardeur: React.FC<{ pant: string }> = ({ pant }) => (
  <g>
    <Uni c="#F2F0EA" />
    <path d="M -80 -240 L -44 -240 Q 0 -190 44 -240 L 80 -240 L 80 -200 L -80 -200 Z" fill="#E8B48C" />
    <path d="M -44 -240 Q 0 -190 44 -240" fill="none" stroke={INK} strokeWidth={4} />
    <path d="M -30 -150 L -12 -170 L 6 -150 L -12 -130 Z" fill="none" stroke="#3A4A7A" strokeWidth={5} />
    <rect x={-80} y={-90} width={160} height={110} fill={pant} />
  </g>
);
// Blouse de labo (années 1970)
const Blouse: React.FC<{ chemise?: string; cravate?: string }> = ({ chemise = '#9AB0C8', cravate = '#8A3A2A' }) => (
  <g>
    <Uni c="#F6F6F2" />
    <polygon points="-30,-240 0,-170 30,-240" fill={chemise} stroke={INK} strokeWidth={4} />
    <polygon points="-8,-224 8,-224 12,-150 0,-136 -12,-150" fill={cravate} stroke={INK} strokeWidth={3} />
    <path d="M -30 -240 L -58 -180 L -6 -120 M 30 -240 L 58 -180 L 6 -120" stroke={INK} strokeWidth={4} fill="none" />
    <rect x={30} y={-150} width={34} height={30} fill="none" stroke={INK} strokeWidth={3} />
    <line x1={40} y1={-158} x2={40} y2={-130} stroke="#2A4A8A" strokeWidth={5} />
  </g>
);
// T-shirt (sujet du test, gens d'aujourd'hui)
const Tee: React.FC<{ c: string; pant?: string; motif?: string }> = ({ c, pant = '#3A4A6A', motif }) => (
  <g>
    <Uni c={c} />
    <path d="M -30 -240 Q 0 -214 30 -240" stroke="rgba(0,0,0,0.3)" strokeWidth={8} fill="none" />
    {motif && <text x={0} y={-140} fontSize={44} fontWeight={900} fill="rgba(255,255,255,0.85)" textAnchor="middle" fontFamily="sans-serif">{motif}</text>}
    <rect x={-80} y={-70} width={160} height={90} fill={pant} />
  </g>
);
// Officier de marine : vareuse bleu nuit à boutons dorés
const Marine: React.FC<{ galons: number }> = ({ galons }) => (
  <g>
    <Uni c="#1E2840" />
    <polygon points="-30,-240 0,-180 30,-240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <polygon points="-8,-226 8,-226 6,-190 0,-180 -6,-190" fill="#141A2A" />
    <path d="M -30 -240 L -60 -170 L -10 -110 M 30 -240 L 60 -170 L 10 -110" stroke={INK} strokeWidth={4} fill="none" />
    {[-150, -110, -70].map((y) => <g key={y}><circle cx={-22} cy={y} r={6} fill="#D8B048" stroke={INK} strokeWidth={2} /><circle cx={22} cy={y} r={6} fill="#D8B048" stroke={INK} strokeWidth={2} /></g>)}
    {Array.from({ length: galons }, (_, i) => <rect key={i} x={-74} y={-20 + i * 10} width={148} height={5} fill="#D8B048" />)}
  </g>
);
// Ouvrier peintre : salopette blanche tachée de rose
const Salopette: React.FC = () => (
  <g>
    <Uni c="#9AB0C8" />
    <path d="M -60 -170 L -60 20 L 60 20 L 60 -170 Z" fill="#F4F2EC" stroke={INK} strokeWidth={4} />
    <path d="M -50 -170 L -40 -240 M 50 -170 L 40 -240" stroke="#F4F2EC" strokeWidth={14} />
    {[[-30, -120, 9], [20, -80, 7], [40, -140, 6], [-10, -40, 8], [-40, -60, 5]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#F48FB0" />)}
  </g>
);
// Lieutenant de la prison de San José (1979) : chemise beige, insigne étoile
const Police: React.FC = () => (
  <g>
    <Uni c="#C8B48A" />
    <path d="M -30 -240 L 0 -206 L 30 -240" fill="none" stroke={INK} strokeWidth={4} />
    <polygon points="-8,-226 8,-226 6,-150 0,-140 -6,-150" fill="#3A3226" />
    <path d="M -50 -200 l 8 -16 l 8 16 l 16 0 l -12 10 l 6 16 l -18 -10 l -18 10 l 6 -16 l -12 -10 Z" fill="#D8B048" stroke={INK} strokeWidth={2} />
    <rect x={20} y={-196} width={40} height={30} fill="none" stroke={INK} strokeWidth={3} />
    <rect x={-80} y={-70} width={160} height={14} fill="#3A3226" />
    <rect x={-10} y={-74} width={20} height={20} fill="#C8C4BC" stroke={INK} strokeWidth={2} />
    <rect x={-80} y={-56} width={160} height={76} fill="#5A4A32" />
  </g>
);
// Maillot de football américain (équipe visiteuse, épaulettes)
const Maillot: React.FC<{ c: string; n: string; bande: string }> = ({ c, n, bande }) => (
  <g>
    <path d="M -96 -250 Q 0 -280 96 -250 L 86 -190 L -86 -190 Z" fill={c} stroke={INK} strokeWidth={4} />
    <rect x={-80} y={-200} width={160} height={150} fill={c} />
    <rect x={-80} y={-56} width={160} height={76} fill="#F2F0EA" />
    <rect x={-80} y={-50} width={160} height={8} fill={bande} />
    <text x={0} y={-110} fontSize={84} fontWeight={900} fill="#F4F1EA" stroke={INK} strokeWidth={3} textAnchor="middle" fontFamily="sans-serif">{n}</text>
  </g>
);
// Maillot rayé d'arbitre
const Raye: React.FC = () => (
  <g>
    <Uni c="#F4F2EC" />
    {[-64, -32, 0, 32, 64].map((x) => <rect key={x} x={x - 8} y={-240} width={16} height={180} fill="#1A1A1E" />)}
    <path d="M -30 -240 L 0 -214 L 30 -240" fill="#1A1A1E" stroke={INK} strokeWidth={3} />
    <rect x={-80} y={-60} width={160} height={80} fill="#1A1A1E" />
  </g>
);
// Costume froissé à cravate dénouée (le fêtard de la cellule de dégrisement)
const Fetard: React.FC = () => (
  <g>
    <Uni c="#4A4A5A" />
    <polygon points="-30,-240 0,-170 30,-240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <polygon points="-6,-210 10,-206 22,-150 8,-140" fill="#C8262A" stroke={INK} strokeWidth={3} />
    <path d="M -30 -240 L -58 -180 L -6 -120 M 30 -240 L 58 -180 L 6 -120" stroke={INK} strokeWidth={4} fill="none" />
  </g>
);
// Gardien d'aujourd'hui (pull de service)
const Gardien: React.FC = () => (
  <g>
    <Uni c="#2A3A4A" />
    <rect x={-80} y={-200} width={160} height={18} fill="#1A2632" />
    <rect x={30} y={-176} width={40} height={18} fill="#D8D4CA" />
    <rect x={-80} y={-70} width={160} height={90} fill="#1E2A36" />
  </g>
);

// ---- coiffures et couvre-chefs (repère de tête, rayon 100)
const Chauve = <path d="M -60 -88 Q 0 -110 60 -88" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={10} strokeLinecap="round" />;
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Seventies = (c: string) => <path d="M -104 20 Q -120 -120 0 -118 Q 120 -120 104 20 Q 96 -40 70 -64 Q 20 -50 -20 -78 Q -60 -56 -90 -50 Q -100 -20 -104 20 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Meches = (c: string) => <path d="M -100 -10 Q -110 -118 0 -116 Q 110 -118 100 -10 Q 90 -70 40 -84 Q 20 -60 -10 -80 Q -50 -60 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Queue = (c: string) => <g><path d="M -104 0 Q -110 -120 0 -116 Q 110 -120 104 0 Q 90 -66 0 -74 Q -90 -66 -104 0 Z" fill={c} stroke={INK} strokeWidth={5} /><path d="M 80 -60 Q 150 -30 130 60 Q 110 0 84 -20 Z" fill={c} stroke={INK} strokeWidth={4} /></g>;
const Casquette = (c: string) => (
  <g>
    <path d="M -98 -40 Q -106 -130 0 -132 Q 106 -130 98 -40 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M 60 -48 Q 130 -54 150 -36 Q 110 -24 60 -34 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
const Bonnet = (c: string) => <path d="M -102 -30 Q -110 -136 0 -138 Q 110 -136 102 -30 Z" fill={c} stroke={INK} strokeWidth={5} />;
const CasquetteMarine = (
  <g>
    <path d="M -116 -80 Q 0 -150 116 -80 Q 110 -64 0 -66 Q -110 -64 -116 -80 Z" fill="#F4F2EC" stroke={INK} strokeWidth={5} />
    <rect x={-94} y={-76} width={188} height={22} fill="#1A1E2A" stroke={INK} strokeWidth={4} />
    <path d="M -90 -54 Q 0 -30 90 -54 Q 60 -36 0 -34 Q -60 -36 -90 -54 Z" fill="#141414" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-90} r={12} fill="#D8B048" stroke={INK} strokeWidth={3} />
  </g>
);
const KepiPolice = (
  <g>
    <path d="M -100 -60 Q -100 -140 0 -142 Q 100 -140 100 -60 Z" fill="#3A3226" stroke={INK} strokeWidth={5} />
    <path d="M -96 -60 Q 0 -30 96 -60 Q 70 -40 0 -38 Q -70 -40 -96 -60 Z" fill="#141414" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-104} r={14} fill="#D8B048" stroke={INK} strokeWidth={3} />
  </g>
);
const Casque = (c: string, bande: string) => (
  <g>
    <path d="M -112 30 Q -124 -150 0 -146 Q 124 -150 112 30 L 80 30 Q 80 -60 0 -64 Q -80 -60 -80 30 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -10 -146 L 10 -146 L 8 -64 L -8 -64 Z" fill={bande} />
    <path d="M -80 10 L 80 10 M -80 40 L 80 40 M 0 10 L 0 60" stroke="#C8C8C8" strokeWidth={8} />
  </g>
);

// ---- visages
const Sourcils = (c: string, colere = false) => colere
  ? <g stroke={c} strokeWidth={11} strokeLinecap="round"><line x1={-48} y1={-42} x2={-12} y2={-26} /><line x1={12} y1={-26} x2={48} y2={-42} /></g>
  : <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;
const Barbe = (c: string) => <path d="M -90 10 Q -80 96 0 100 Q 80 96 90 10 Q 60 60 0 62 Q -60 60 -90 10 Z" fill={c} opacity={0.55} />;
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Lunettes = (c = '#2a2a2a') => <g fill="rgba(255,255,255,0.15)" stroke={c} strokeWidth={5}><rect x={-48} y={-18} width={42} height={34} rx={8} /><rect x={6} y={-18} width={42} height={34} rx={8} /><line x1={-6} y1={-4} x2={6} y2={-4} /></g>;
const Cicatrice = <path d="M 58 22 L 74 52" stroke="#B05A5A" strokeWidth={5} strokeLinecap="round" />;

const LOOKS2D: Record<string, BeanLook> = {
  // le détenu costaud de l'accroche (et de la cellule de San José)
  brute: { body: '#F2F0EA', outfit: <Debardeur pant="#D86A2A" />, hair: Chauve, face: <g>{Sourcils('#3a2a1a', true)}{Barbe('#3a2a1a')}{Cicatrice}</g> },
  // détenu en combinaison orange (San José)
  detenu: { body: '#E8742A', outfit: <Combi c="#E8742A" n="2617" />, hair: Court('#2a1a10'), face: <g>{Sourcils('#2a1a10', true)}{Moustache('#2a1a10', 42)}</g> },
  // marin détenu (prison de la Marine, 1979) : chemise de toile bleue à numéro
  marin: { body: '#6A8AB0', outfit: <Combi c="#6A8AB0" n="N-14" poche="rgba(255,255,255,0.18)" />, hair: Court('#C8A060'), face: Sourcils('#8a6a3a', true) },
  // détenus suisses de 2014 (survêtements)
  suisse1: { body: '#5A6A7A', outfit: <Combi c="#5A6A7A" n="31" />, hair: Bonnet('#2A2A30'), face: <g>{Sourcils('#2a1a10')}{Barbe('#2a1a10')}</g> },
  suisse2: { body: '#7A6A5A', outfit: <Combi c="#7A6A5A" n="47" />, hair: Meches('#C8A060'), face: Sourcils('#8a6a3a') },
  // le fêtard de la cellule de dégrisement
  fetard: { body: '#4A4A5A', outfit: <Fetard />, hair: Meches('#5a3a22'), face: Sourcils('#5a3a22') },
  // le chercheur (Schauss) et le sujet du test du bras
  chercheur: { body: '#F6F6F2', outfit: <Blouse />, hair: Seventies('#6A4A2A'), face: <g>{Sourcils('#4a3020')}{Moustache('#5a3a22', 46)}{Lunettes()}</g> },
  sujet: { body: '#3A7A5A', outfit: <Tee c="#3A7A5A" pant="#3A4A6A" />, hair: Seventies('#C8A060'), face: Sourcils('#8a6a3a') },
  // les deux directeurs de la prison de la Marine (Baker et Miller)
  baker: { body: '#1E2840', outfit: <Marine galons={3} />, hair: CasquetteMarine, face: <g>{Sourcils('#4a3020')}</g> },
  miller: { body: '#1E2840', outfit: <Marine galons={2} />, hair: CasquetteMarine, face: <g>{Sourcils('#8a8478')}{Moustache('#8a8478', 40)}</g> },
  // le peintre
  peintre: { body: '#9AB0C8', outfit: <Salopette />, hair: Casquette('#F4F2EC'), face: <g>{Sourcils('#2a1a10')}{Moustache('#2a1a10', 34)}</g> },
  // le lieutenant de San José
  becker: { body: '#C8B48A', outfit: <Police />, hair: KepiPolice, face: <g>{Sourcils('#3a2a1a')}{Moustache('#3a2a1a', 48)}</g> },
  // joueurs de foot américain de l'équipe visiteuse
  joueur1: { body: '#4A2A7A', outfit: <Maillot c="#4A2A7A" n="54" bande="#D8B048" />, hair: Casque('#4A2A7A', '#D8B048'), face: Sourcils('#2a1a10') },
  joueur2: { body: '#4A2A7A', outfit: <Maillot c="#4A2A7A" n="12" bande="#D8B048" />, hair: Casque('#4A2A7A', '#D8B048'), face: <g>{Sourcils('#5a3a22')}{Moustache('#5a3a22', 30)}</g> },
  // l'analogie : les deux costauds du bras de fer et l'arbitre (casquette rouge comme le rouge)
  rouge: { body: '#C8262A', outfit: <Tee c="#C8262A" pant="#2A2A30" motif="★" />, hair: Court('#2a1a10'), face: <g>{Sourcils('#2a1a10', true)}{Barbe('#2a1a10')}</g> },
  bleu: { body: '#2A5AA8', outfit: <Tee c="#2A5AA8" pant="#2A2A30" />, hair: Chauve, face: <g>{Sourcils('#5a3a22', true)}{Moustache('#5a3a22', 40)}</g> },
  arbitre: { body: '#F4F2EC', outfit: <Raye />, hair: Casquette('#C8262A'), face: Sourcils('#4a3020') },
  // chercheurs de 2014 et gardien suisse
  chercheuse: { body: '#E8E4F0', outfit: <Blouse chemise="#5A8AC8" cravate="#5A8AC8" />, hair: Queue('#8A4A2A'), face: <g>{Sourcils('#6a3a1a')}{Lunettes('#4a2a6a')}</g> },
  chercheur2: { body: '#F6F6F2', outfit: <Blouse chemise="#E8E4D8" cravate="#E8E4D8" />, hair: Court('#1a1a1a'), face: <g>{Sourcils('#1a1a1a')}{Barbe('#1a1a1a')}</g> },
  gardien: { body: '#2A3A4A', outfit: <Gardien />, hair: Court('#8a8478'), face: <g>{Sourcils('#5a5048')}{Moustache('#8a8478', 38)}</g> },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
