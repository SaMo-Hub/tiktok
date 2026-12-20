import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 20 (la lance et le bouclier). Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête,
// rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnages d'illustration : Han Fei, l'empereur Yao et Shun ne sont pas dessinés d'après des portraits ;
// le marchand, le passant, la foule, le vendeur de téléphones et son client sont génériques.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Robe croisée de la Chine ancienne : col en V croisé, ceinture large
const Croisee: React.FC<{ c: string; col: string; ceinture: string; bas?: string }> = ({ c, col, ceinture, bas }) => (
  <g>
    <Uni c={c} />
    <path d="M -52 -240 L 26 -110 M 52 -240 L -4 -150" fill="none" stroke={col} strokeWidth={18} strokeLinecap="round" />
    <path d="M -52 -240 L 26 -110 M 52 -240 L -4 -150" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
    <rect x={-80} y={-108} width={160} height={28} fill={ceinture} stroke={INK} strokeWidth={4} />
    {bas && <rect x={-80} y={-20} width={160} height={40} fill={bas} />}
  </g>
);
// Robe impériale jaune à dragons stylisés (cercles d'or)
const Imperiale: React.FC = () => (
  <g>
    <Croisee c="#E8B82A" col="#a8261c" ceinture="#a8261c" bas="#a8261c" />
    {[[-44, -190], [44, -200], [-30, -60], [40, -56]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={16} fill="none" stroke="#a8261c" strokeWidth={6} />)}
  </g>
);
const Polo: React.FC<{ c: string; logo?: string }> = ({ c, logo }) => (
  <g>
    <Uni c={c} />
    <path d="M -30 -240 L 0 -206 L 30 -240" fill="#ffffff" stroke={INK} strokeWidth={4} />
    {logo && <rect x={22} y={-196} width={34} height={22} rx={4} fill={logo} />}
    <rect x={-80} y={-40} width={160} height={60} fill="#2A3040" />
  </g>
);
const Tshirt: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -36 -240 Q 0 -212 36 -240" fill="none" stroke={INK} strokeWidth={4} />
    <rect x={-80} y={-40} width={160} height={60} fill="#3a5a8a" />
  </g>
);

// ---- coiffures (repère de tête, rayon 100)
// chignon noué sur le dessus (homme du peuple)
const Chignon = (c: string, ruban = '#a8261c') => (
  <g>
    <path d="M -100 -10 Q -104 -106 0 -110 Q 104 -106 100 -10 Q 80 -70 0 -76 Q -80 -70 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-122} r={28} fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-30} y={-112} width={60} height={10} fill={ruban} stroke={INK} strokeWidth={2} />
  </g>
);
// bonnet de marchand (calotte brune)
const Calotte = (c: string) => (
  <g>
    <path d="M -100 -10 Q -104 -106 0 -110 Q 104 -106 100 -10 Q 80 -70 0 -76 Q -80 -70 -100 -10 Z" fill="#1e1612" stroke={INK} strokeWidth={5} />
    <path d="M -76 -66 Q -80 -140 0 -144 Q 80 -140 76 -66 Q 0 -84 -76 -66 Z" fill={c} stroke={INK} strokeWidth={5} />
  </g>
);
// coiffe de lettré (guan) : petite coiffe noire haute, épingle
const Guan = (
  <g>
    <path d="M -100 -10 Q -104 -106 0 -110 Q 104 -106 100 -10 Q 80 -70 0 -76 Q -80 -70 -100 -10 Z" fill="#141010" stroke={INK} strokeWidth={5} />
    <path d="M -34 -100 L -28 -176 Q 0 -186 28 -176 L 34 -100 Z" fill="#141010" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <line x1={-60} y1={-140} x2={60} y2={-140} stroke="#c99a3a" strokeWidth={8} strokeLinecap="round" />
  </g>
);
// couronne à pendeloques (mian) de l'empereur
const Mian = (
  <g>
    <path d="M -100 -10 Q -104 -106 0 -110 Q 104 -106 100 -10 Q 80 -70 0 -76 Q -80 -70 -100 -10 Z" fill="#141010" stroke={INK} strokeWidth={5} />
    <rect x={-40} y={-150} width={80} height={46} fill="#141010" stroke={INK} strokeWidth={5} />
    <rect x={-120} y={-162} width={240} height={18} fill="#141010" stroke="#c99a3a" strokeWidth={5} />
    {[-108, -84, 84, 108].map((x) => <line key={x} x1={x} y1={-144} x2={x} y2={-70} stroke="#e8d088" strokeWidth={5} strokeDasharray="8 6" />)}
  </g>
);
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Queue = (c: string) => <g><path d="M -100 -10 Q -104 -106 0 -110 Q 104 -106 100 -10 Q 80 -70 0 -76 Q -80 -70 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} /><circle cx={0} cy={-118} r={26} fill={c} stroke={INK} strokeWidth={5} /></g>;
const Moustache = (c: string) => <path d="M -40 30 Q -20 12 0 24 Q 20 12 40 30 Q 50 44 56 40 Q 20 40 0 30 Q -20 40 -56 40 Q -50 44 -40 30 Z" fill={c} stroke={INK} strokeWidth={3} />;
const Barbiche = (c: string) => <path d="M -14 60 Q 0 120 14 60 Z" fill={c} stroke={INK} strokeWidth={3} />;
const Barbe = (c: string) => <path d="M -60 40 Q -50 130 0 150 Q 50 130 60 40 Q 30 66 0 60 Q -30 66 -60 40 Z" fill={c} stroke={INK} strokeWidth={4} />;

const LOOKS2D: Record<string, BeanLook> = {
  // le marchand d'armes (fil rouge) : robe brun-rouge, calotte, moustache en crocs
  marchand: { body: '#8A3A22', outfit: <Croisee c="#8A3A22" col="#E8D8A8" ceinture="#2a1a12" />, hair: Calotte('#5a3420'), face: <g>{Moustache('#1e1612')}{Barbiche('#1e1612')}</g> },
  // le passant malin : robe bleue, chignon
  passant: { body: '#2E5A8A', outfit: <Croisee c="#2E5A8A" col="#E8D8A8" ceinture="#1a2a3a" />, hair: Chignon('#1a1410') },
  // la foule du marché
  foule1: { body: '#5A7A3A', outfit: <Croisee c="#5A7A3A" col="#E8D8A8" ceinture="#3a2a1a" />, hair: Chignon('#2a1e18', '#E8D8A8') },
  foule2: { body: '#B8763A', outfit: <Croisee c="#B8763A" col="#7a2418" ceinture="#3a2a1a" />, hair: Queue('#1a1410') },
  foule3: { body: '#7A5A8A', outfit: <Croisee c="#7A5A8A" col="#E8D8A8" ceinture="#2a1a2a" />, hair: Chignon('#1a1410', '#E8B82A') },
  foule4: { body: '#3A7A7A', outfit: <Croisee c="#3A7A7A" col="#E8D8A8" ceinture="#1a2a2a" />, hair: Queue('#2a1e18') },
  foule5: { body: '#A84A4A', outfit: <Croisee c="#A84A4A" col="#E8D8A8" ceinture="#2a1a12" />, hair: Chignon('#1a1410', '#2E5A8A') },
  // Han Fei (illustration) : robe noire de lettré, coiffe guan, barbe fine
  hanfei: { body: '#2A2A3A', outfit: <Croisee c="#2A2A3A" col="#E8E0CC" ceinture="#a8261c" />, hair: Guan, face: <g>{Moustache('#141010')}{Barbiche('#141010')}</g> },
  // l'empereur Yao (illustration, légendaire) et Shun
  yao: { body: '#E8B82A', outfit: <Imperiale />, hair: Mian, face: Barbe('#e8e4dc') },
  shun: { body: '#6A6A4A', outfit: <Croisee c="#6A6A4A" col="#E8D8A8" ceinture="#3a2a1a" />, hair: Chignon('#3a3a3a'), face: Barbe('#3a3a3a') },
  // aujourd'hui : le vendeur de téléphones et son client
  vendeur: { body: '#2A6AD8', outfit: <Polo c="#2A6AD8" logo="#F07A2A" />, hair: Court('#3a2414') },
  client: { body: '#E0507A', outfit: <Tshirt c="#E0507A" />, hair: Queue('#5A3A22') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
