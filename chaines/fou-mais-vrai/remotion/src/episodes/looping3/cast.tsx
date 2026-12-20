import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 34 (le looping, 1895-1976 et aujourd'hui). Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26
// (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personne réelle (Werner Stengel) : silhouette d'ingénieur des années 1970, sans chercher la ressemblance.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Veste rayée de 1895 (canotier, promenade)
const VesteRayee: React.FC<{ a: string; b: string; pant: string }> = ({ a, b, pant }) => (
  <g>
    <Uni c={a} />
    {[-64, -32, 0, 32, 64].map((x) => <rect key={x} x={x - 7} y={-240} width={14} height={180} fill={b} />)}
    <polygon points="-30,-240 0,-170 30,-240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <path d="M -14 -232 L 0 -218 L 14 -232 L 14 -212 L 0 -218 L -14 -212 Z" fill="#B8302A" />
    <rect x={-80} y={-60} width={160} height={80} fill={pant} />
  </g>
);
// Robe à manches gigot de 1895
const Robe1895: React.FC<{ c: string; ceinture?: string }> = ({ c, ceinture = '#241726' }) => (
  <g>
    <Uni c={c} />
    <path d="M -30 -240 Q 0 -222 30 -240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <rect x={-80} y={-130} width={160} height={16} fill={ceinture} />
    <path d="M -80 -114 L 80 -114 L 92 20 L -92 20 Z" fill={c} stroke={INK} strokeWidth={3} />
  </g>
);
// Uniforme d'employé du manège
const Employe: React.FC = () => (
  <g>
    <Uni c="#2A3A6A" />
    {[-200, -160, -120].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#E8B848" />)}
    <rect x={-80} y={-60} width={160} height={80} fill="#22283A" />
  </g>
);
const Redingote: React.FC<{ c?: string; gilet?: string }> = ({ c = '#22222A', gilet = '#8A6A3A' }) => (
  <g>
    <Uni c={c} />
    <polygon points="-34,-240 0,-150 34,-240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <polygon points="-20,-200 20,-200 10,-110 -10,-110" fill={gilet} opacity={0.9} />
    <path d="M -34 -240 L -60 -170 L -8 -100 M 34 -240 L 60 -170 L 8 -100" stroke={INK} strokeWidth={4} fill="none" />
    <path d="M -12 -150 Q 30 -140 40 -120" stroke="#D8B048" strokeWidth={3} fill="none" />
  </g>
);
// Ingénieur des années 1970 : chemise claire, cravate, pantalon
const Chemise: React.FC<{ c: string; cravate: string }> = ({ c, cravate }) => (
  <g>
    <Uni c={c} />
    <path d="M -30 -240 L 0 -214 L 30 -240" fill="none" stroke={INK} strokeWidth={4} />
    <polygon points="-10,-222 10,-222 16,-120 0,-100 -16,-120" fill={cravate} stroke={INK} strokeWidth={3} />
    <rect x={40} y={-210} width={26} height={30} fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={3} />
    <rect x={-80} y={-60} width={160} height={80} fill="#4A4A52" />
  </g>
);
// Années 1970 : chemise à motifs, pantalon pattes d'eph
const Seventies: React.FC<{ c: string; motif: string; pant: string }> = ({ c, motif, pant }) => (
  <g>
    <Uni c={c} />
    {[[-50, -200], [10, -190], [50, -150], [-30, -140], [20, -110], [-60, -100]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} fill={motif} />)}
    <path d="M -40 -240 L 0 -200 L 40 -240" fill="none" stroke={INK} strokeWidth={5} />
    <rect x={-80} y={-60} width={160} height={80} fill={pant} />
  </g>
);
const Sweat: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -50 -240 Q 0 -200 50 -240" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={10} />
    <line x1={-14} y1={-226} x2={-18} y2={-180} stroke="#F4F1EA" strokeWidth={4} /><line x1={14} y1={-226} x2={18} y2={-180} stroke="#F4F1EA" strokeWidth={4} />
    <rect x={-46} y={-130} width={92} height={36} rx={8} fill="rgba(0,0,0,0.18)" />
    <rect x={-80} y={-60} width={160} height={80} fill="#2A3A5A" />
  </g>
);

// ---- coiffures et couvre-chefs (repère de tête, rayon 100)
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Raie = (c: string) => <path d="M -100 -10 Q -108 -112 -10 -112 Q 104 -114 100 -10 Q 92 -64 40 -80 Q 10 -66 -20 -84 Q -70 -70 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Long70 = (c: string) => <path d="M -112 70 Q -122 -116 0 -118 Q 122 -116 112 70 L 92 70 Q 96 -40 60 -70 Q 0 -60 -60 -70 Q -96 -40 -92 70 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Canotier = (bande: string) => (
  <g>
    <ellipse cx={0} cy={-86} rx={124} ry={18} fill="#ECD48A" stroke={INK} strokeWidth={5} />
    <path d="M -70 -86 L -66 -138 L 66 -138 L 70 -86 Z" fill="#ECD48A" stroke={INK} strokeWidth={5} />
    <rect x={-68} y={-108} width={136} height={16} fill={bande} />
  </g>
);
const GrandChapeau = (c: string, fleur: string) => (
  <g>
    <path d="M -96 -10 Q -108 -112 0 -112 Q 108 -112 96 -10 Q 70 -70 0 -66 Q -70 -70 -96 -10 Z" fill="#6A3A22" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={-92} rx={148} ry={24} fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -60 -96 Q -58 -150 0 -150 Q 58 -150 60 -96 Z" fill={c} stroke={INK} strokeWidth={5} />
    <circle cx={44} cy={-118} r={18} fill={fleur} stroke={INK} strokeWidth={3} />
  </g>
);
const Casquette = (c: string) => (
  <g>
    <path d="M -100 -50 Q -110 -136 0 -138 Q 110 -136 100 -50 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -96 -52 Q 0 -30 96 -52 Q 60 -34 0 -32 Q -60 -34 -96 -52 Z" fill="#1A1A22" stroke={INK} strokeWidth={4} />
  </g>
);
const HautDeForme = (c = '#1A1A20') => (
  <g>
    <path d="M -64 -86 L -58 -236 L 58 -236 L 64 -86 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-62} y={-112} width={124} height={16} fill="#5A3A2A" />
    <ellipse cx={0} cy={-84} rx={110} ry={16} fill={c} stroke={INK} strokeWidth={5} />
  </g>
);

// ---- visages
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Favoris = (c: string) => <g fill={c} opacity={0.75}><path d="M -98 -20 Q -96 40 -70 60 L -64 20 Q -80 0 -82 -20 Z" /><path d="M 98 -20 Q 96 40 70 60 L 64 20 Q 80 0 82 -20 Z" /></g>;
const Lunettes = (c = '#2a2a2a') => <g fill="rgba(255,255,255,0.15)" stroke={c} strokeWidth={5}><rect x={-46} y={-18} width={40} height={34} rx={8} /><rect x={6} y={-18} width={40} height={34} rx={8} /><line x1={-6} y1={-4} x2={6} y2={-4} /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // passagers de 1895
  rider1: { body: '#C8302A', outfit: <VesteRayee a="#C8302A" b="#F4F1EA" pant="#2A2A3A" />, hair: <g>{Raie('#3A2414')}{Canotier('#2A3A6A')}</g>, face: <g>{Sourcils('#3A2414')}{Moustache('#3A2414', 46)}</g> },
  rider2: { body: '#5A7AA8', outfit: <Robe1895 c="#5A7AA8" />, hair: GrandChapeau('#F4E8C8', '#E85A7A'), face: Sourcils('#6a3a1a') },
  // promeneurs de 1895-1901
  prom1: { body: '#2A5A8A', outfit: <VesteRayee a="#2A5A8A" b="#F4F1EA" pant="#3A3A3A" />, hair: <g>{Court('#8A5A2A')}{Canotier('#B8302A')}</g>, face: <g>{Sourcils('#8A5A2A')}{Favoris('#8A5A2A')}</g> },
  prom2: { body: '#E8D4B0', outfit: <Robe1895 c="#E8D4B0" ceinture="#B8302A" />, hair: GrandChapeau('#C8302A', '#F4F1EA'), face: Sourcils('#3a2a1a') },
  prom3: { body: '#3A6A4A', outfit: <Robe1895 c="#3A6A4A" />, hair: GrandChapeau('#E8C870', '#5A7AA8'), face: Sourcils('#5a3a1a') },
  // employé du manège, propriétaire du Loop the Loop
  employe: { body: '#2A3A6A', outfit: <Employe />, hair: Casquette('#2A3A6A'), face: <g>{Sourcils('#2a1a10')}{Moustache('#2a1a10', 40)}</g> },
  patron: { body: '#22222A', outfit: <Redingote gilet="#A83A2A" />, hair: HautDeForme(), face: <g>{Sourcils('#5a5a5a')}{Moustache('#7a7a7a', 52)}</g> },
  // passagers de 1901
  rider3: { body: '#E8C870', outfit: <Robe1895 c="#E8C870" ceinture="#2A5A8A" />, hair: GrandChapeau('#2A5A8A', '#F4F1EA'), face: Sourcils('#6a3a1a') },
  rider4: { body: '#3A3A44', outfit: <VesteRayee a="#3A3A44" b="#8A8A94" pant="#22222A" />, hair: <g>{Court('#2a1a10')}{Canotier('#2A2A2A')}</g>, face: <g>{Sourcils('#2a1a10')}{Moustache('#2a1a10', 34)}</g> },
  // l'ingénieur (1976)
  stengel: { body: '#E8ECF0', outfit: <Chemise c="#E8ECF0" cravate="#2A4A8A" />, hair: Raie('#6A5A4A'), face: <g>{Sourcils('#4a3a2a')}{Lunettes()}</g> },
  // passagers de 1976
  r70a: { body: '#E8902A', outfit: <Seventies c="#E8902A" motif="#F4E0A0" pant="#3A5A9A" />, hair: Long70('#5A3A1A'), face: Sourcils('#5a3a1a') },
  r70b: { body: '#2A8A8A', outfit: <Seventies c="#2A8A8A" motif="#E8C840" pant="#5A3A2A" />, hair: Court('#2a1a10'), face: <g>{Sourcils('#2a1a10')}{Moustache('#2a1a10', 44)}</g> },
  r70c: { body: '#B83A6A', outfit: <Seventies c="#B83A6A" motif="#F4C0D0" pant="#2A2A3A" />, hair: Long70('#D8A848'), face: Sourcils('#8a6a2a') },
  // aujourd'hui (l'analogie, la fin)
  moderne: { body: '#E07A3A', outfit: <Sweat c="#E07A3A" />, hair: Court('#2a1a10'), face: Sourcils('#2a1a10') },
  visiteuse: { body: '#3A8A8A', outfit: <Sweat c="#3A8A8A" />, hair: Raie('#8A4A2A'), face: Sourcils('#6a3a1a') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
