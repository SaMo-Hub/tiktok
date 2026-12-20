import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 19 (le mancenillier). Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100).
// Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnages d'illustration : Nicola Strickland et Ponce de León ne sont pas dessinés d'après des portraits ;
// le touriste, son amie, l'amie de la radiologue, l'archer des Caraïbes, le soldat, l'ami au piment et le garde
// forestier sont génériques.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Chemise hawaïenne à fleurs, short
const Hawai: React.FC<{ c: string; fleur: string }> = ({ c, fleur }) => (
  <g>
    <Uni c={c} />
    {[[-50, -200], [20, -210], [-20, -150], [50, -140], [-55, -90], [15, -80]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`} fill={fleur}>
        {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 9} cy={Math.sin((a * Math.PI) / 180) * 9} r={7} />)}
        <circle r={5} fill="#F5D33A" />
      </g>
    ))}
    <path d="M -26 -240 L 0 -200 L 26 -240" fill="none" stroke={INK} strokeWidth={4} />
    <line x1={0} y1={-200} x2={0} y2={-40} stroke="rgba(36,23,38,0.4)" strokeWidth={3} />
    <rect x={-80} y={-40} width={160} height={60} fill="#3A6A9A" />
  </g>
);
// Robe d'été à bretelles
const Robe: React.FC<{ c: string; motif?: string }> = ({ c, motif }) => (
  <g>
    <Uni c={c} />
    {motif && [-200, -150, -100, -50, 0].map((y, i) => <line key={y} x1={-80} y1={y + (i % 2) * 8} x2={80} y2={y + (i % 2) * 8} stroke={motif} strokeWidth={8} />)}
    <path d="M -40 -240 Q 0 -212 40 -240" fill="none" stroke={INK} strokeWidth={4} />
  </g>
);
// Torse nu teint au roucou, collier de perles, pagne de coton (archer des Caraïbes)
const Archer: React.FC = () => (
  <g>
    <Uni c="#B0623A" />
    <path d="M -56 -236 Q 0 -190 56 -236" fill="none" stroke="#F2EEE4" strokeWidth={9} strokeDasharray="10 6" />
    <path d="M -80 -60 L 80 -60 L 70 20 L -70 20 Z" fill="#E8DCC0" stroke={INK} strokeWidth={4} />
    <rect x={-80} y={-70} width={160} height={12} fill="#8A3A20" />
    <line x1={-60} y1={-130} x2={60} y2={-130} stroke="rgba(36,23,38,0.25)" strokeWidth={6} />
  </g>
);
// Conquistador : cuirasse d'acier sur pourpoint rouge
const Cuirasse: React.FC<{ manche: string }> = ({ manche }) => (
  <g>
    <Uni c={manche} />
    <path d="M -62 -240 L 62 -240 L 66 -70 Q 0 -40 -66 -70 Z" fill="#A8AEB8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <line x1={0} y1={-236} x2={0} y2={-56} stroke="#7a808a" strokeWidth={5} />
    <path d="M -50 -170 Q 0 -150 50 -170" fill="none" stroke="#d8dce4" strokeWidth={5} />
    <rect x={-80} y={-64} width={160} height={14} fill="#3a2418" />
    <path d="M -80 -50 L 80 -50 L 80 20 L -80 20 Z" fill="#6A2A2A" />
  </g>
);
// Chemise kaki de garde forestier, écusson
const Garde: React.FC = () => (
  <g>
    <Uni c="#8A8A5A" />
    <path d="M -26 -240 L 0 -206 L 26 -240" fill="none" stroke={INK} strokeWidth={4} />
    {[-50, 50].map((x) => <rect key={x} x={x - 22} y={-200} width={44} height={36} fill="#7a7a4a" stroke={INK} strokeWidth={3} />)}
    <circle cx={-50} cy={-140} r={16} fill="#2E6A3A" stroke="#F5D33A" strokeWidth={4} />
    <rect x={-80} y={-40} width={160} height={60} fill="#5a5a3a" />
  </g>
);
const SweatCapuche: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -50 -244 Q 0 -200 50 -244" fill="none" stroke={INK} strokeWidth={5} />
    <line x1={-14} y1={-226} x2={-16} y2={-180} stroke="#F4F1EA" strokeWidth={4} /><line x1={14} y1={-226} x2={16} y2={-180} stroke="#F4F1EA" strokeWidth={4} />
  </g>
);

// ---- coiffures (repère de tête, rayon 100)
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Paille = (
  <g>
    <path d="M -84 -60 Q -86 -150 0 -152 Q 86 -150 84 -60 Z" fill="#E8C878" stroke={INK} strokeWidth={5} />
    <rect x={-84} y={-80} width={168} height={18} fill="#C8302A" />
    <path d="M -160 -58 Q 0 -96 160 -58 Q 140 -36 0 -50 Q -140 -36 -160 -58 Z" fill="#F0D488" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
const Carre = (c: string) => <path d="M -108 50 Q -120 -112 0 -116 Q 120 -112 108 50 L 82 50 Q 88 -40 60 -64 Q 0 -86 -60 -64 Q -88 -40 -82 50 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
const Queue = (c: string) => <g><path d="M -100 -10 Q -104 -106 0 -110 Q 104 -106 100 -10 Q 80 -70 0 -76 Q -80 -70 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-118} r={26} fill={c} stroke={INK} strokeWidth={5} /></g>;
const Boucles = (c: string) => (
  <g fill={c} stroke={INK} strokeWidth={5}>
    {[-80, -46, -10, 26, 62].map((x, i) => <circle key={i} cx={x + 8} cy={-86 + (i % 2) * 10} r={34} />)}
    <circle cx={-92} cy={-30} r={22} /><circle cx={92} cy={-30} r={22} />
  </g>
);
// Cheveux noirs à frange droite et bandeau de coton (archer)
const Frange = (
  <g>
    <path d="M -108 40 Q -118 -116 0 -118 Q 118 -116 108 40 L 88 40 Q 92 -30 84 -46 L -84 -46 Q -92 -30 -88 40 Z" fill="#151010" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-100} y={-62} width={200} height={16} fill="#E8DCC0" stroke={INK} strokeWidth={3} />
  </g>
);
// Morion (casque de conquistador)
const Morion = (
  <g>
    <path d="M -70 -70 Q -70 -150 0 -158 Q 70 -150 70 -70 Z" fill="#B8BEC8" stroke={INK} strokeWidth={5} />
    <path d="M -10 -158 Q 0 -190 10 -158" fill="#B8BEC8" stroke={INK} strokeWidth={4} />
    <path d="M -150 -40 Q -110 -90 0 -76 Q 110 -90 150 -40 Q 110 -66 0 -60 Q -110 -66 -150 -40 Z" fill="#A8AEB8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
const Barbe = (c: string) => <path d="M -78 24 Q -74 116 0 124 Q 74 116 78 24 Q 60 62 30 58 Q 0 46 -30 58 Q -60 62 -78 24 Z" fill={c} stroke={INK} strokeWidth={4} />;
const Moustache = (c: string) => <path d="M -36 30 Q -18 14 0 24 Q 18 14 36 30 Q 18 36 0 30 Q -18 36 -36 30 Z" fill={c} stroke={INK} strokeWidth={3} />;
const Casquette = (c: string) => (
  <g>
    <path d="M -96 -40 Q -100 -122 0 -124 Q 100 -122 96 -40 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M 40 -46 Q 120 -50 150 -30 Q 110 -20 40 -30 Z" fill={c} stroke={INK} strokeWidth={5} />
  </g>
);
// Lunettes de soleil remontées sur le front
const LunettesFront = (
  <g fill="#1a1a2a" stroke="#241726" strokeWidth={4}>
    <ellipse cx={-27} cy={-70} rx={20} ry={13} /><ellipse cx={27} cy={-70} rx={20} ry={13} /><line x1={-7} y1={-72} x2={7} y2={-72} />
  </g>
);

const LOOKS2D: Record<string, BeanLook> = {
  // le touriste d'aujourd'hui (fil rouge) : chemise hawaïenne, chapeau de paille
  touriste: { body: '#E8662A', outfit: <Hawai c="#E8662A" fleur="#F4F1EA" />, hair: Paille },
  // son amie : robe rayée, queue de cheval
  touriste2: { body: '#2EA8A8', outfit: <Robe c="#2EA8A8" motif="#F4F1EA" />, hair: Queue('#5A3A22') },
  // Nicola Strickland (illustration) : robe d'été, carré auburn, lunettes de soleil sur le front
  strickland: { body: '#E0507A', outfit: <Robe c="#E0507A" />, hair: <g>{Carre('#A0482A')}{LunettesFront}</g> },
  // son amie
  amie: { body: '#F5C842', outfit: <Robe c="#F5C842" motif="#E89A2A" />, hair: Boucles('#2A1A12') },
  // archers des Caraïbes (XVIᵉ siècle)
  archer: { body: '#B0623A', outfit: <Archer />, hair: Frange },
  // Ponce de León (illustration) et un soldat
  ponce: { body: '#8A1E22', outfit: <Cuirasse manche="#8A1E22" />, hair: Morion, face: Barbe('#C8C0B0') },
  soldat: { body: '#5A3A6A', outfit: <Cuirasse manche="#5A3A6A" />, hair: Morion, face: Moustache('#3a2414') },
  // l'ami au piment (aujourd'hui)
  ami: { body: '#5A4A8A', outfit: <SweatCapuche c="#5A4A8A" />, hair: Court('#2A1E18') },
  // le garde forestier qui peint la croix
  garde: { body: '#8A8A5A', outfit: <Garde />, hair: Casquette('#5a5a3a'), face: Moustache('#4a3020') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
