import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 16 (les knocker-ups, Grande-Bretagne industrielle). Marionnettes v2 (`rig: 'toon2'`) :
// yeux à ±26 dans le repère de tête (rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnages d'illustration : Mary Smith (Londres, années 1930) et William Crompton (Bolton) ne sont pas
// dessinés d'après leurs photos ; le réveilleur, le policier, le dormeur et le boulanger sont génériques.

const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;
const INK = C.ink;

// Long manteau boutonné, châle croisé (Mary)
const ManteauChale: React.FC<{ c: string; chale: string }> = ({ c, chale }) => (
  <g>
    <Uni c={c} />
    <line x1={0} y1={-200} x2={0} y2={20} stroke="rgba(0,0,0,0.25)" strokeWidth={5} />
    {[-150, -100, -50, 0].map((y) => <circle key={y} cx={10} cy={y} r={6} fill="#1a141e" />)}
    <path d="M -84 -240 L 84 -240 L 70 -170 L 0 -120 L -70 -170 Z" fill={chale} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {[-60, -30, 0, 30, 60].map((x) => <line key={x} x1={x * 0.9} y1={-160 + Math.abs(x) * 0.6} x2={x * 0.9} y2={-140 + Math.abs(x) * 0.6} stroke={chale} strokeWidth={4} />)}
  </g>
);

// Veste de travail sur gilet, foulard noué (le réveilleur, William)
const VesteFoulard: React.FC<{ c: string; gilet: string; foulard: string }> = ({ c, gilet, foulard }) => (
  <g>
    <Uni c="#E8E0CC" />
    <path d="M -36 -240 L 36 -240 L 30 20 L -30 20 Z" fill={gilet} stroke={INK} strokeWidth={3} />
    {[-170, -120, -70].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#d8c08a" />)}
    <path d="M -80 -240 L -36 -240 L -20 20 L -80 20 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 80 -240 L 36 -240 L 20 20 L 80 20 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -40 -244 Q 0 -222 40 -244 L 34 -226 Q 0 -206 -34 -226 Z" fill={foulard} stroke={INK} strokeWidth={3} />
    <path d="M 8 -222 L 26 -176 L 10 -180 Z" fill={foulard} stroke={INK} strokeWidth={3} />
    <rect x={44} y={-110} width={26} height={22} rx={3} fill="rgba(0,0,0,0.2)" />
  </g>
);

// Tunique de policier : boutons argent, ceinturon, matricule au col
const Tunique: React.FC = () => (
  <g>
    <Uni c="#1E2440" />
    <rect x={-80} y={-244} width={160} height={22} fill="#141830" />
    <text x={-46} y={-228} fontSize={14} fill="#d8dce8" fontWeight={800} fontFamily="sans-serif">K 42</text>
    {[-200, -160, -120, -80].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#d8dce8" stroke={INK} strokeWidth={2} />)}
    <rect x={-80} y={-60} width={160} height={18} fill="#0e1020" />
    <rect x={-12} y={-62} width={24} height={22} rx={3} fill="#c8ccd8" stroke={INK} strokeWidth={2} />
  </g>
);

// Chemise de nuit (le dormeur)
const ChemiseNuit: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    {[-60, -20, 20, 60].map((x) => <line key={x} x1={x} y1={-240} x2={x} y2={20} stroke="rgba(120,90,140,0.25)" strokeWidth={8} />)}
    <path d="M -24 -240 L 0 -200 L 24 -240" fill="none" stroke={INK} strokeWidth={4} />
  </g>
);

// Veste blanche de boulanger
const Boulanger: React.FC = () => (
  <g>
    <Uni c="#F4F1EA" />
    {[-190, -140, -90].map((y) => [-24, 24].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill="#d8d0c0" stroke={INK} strokeWidth={2} />))}
    <path d="M -30 -240 L 0 -214 L 30 -240" fill="none" stroke={INK} strokeWidth={4} />
  </g>
);

// Ouvrier en bras de chemise, bretelles (l'ouvrier en retard)
const Bretelles: React.FC = () => (
  <g>
    <Uni c="#C8B48A" />
    <rect x={-80} y={-70} width={160} height={90} fill="#4A4A5A" />
    {[-44, 44].map((x) => <rect key={x} x={x - 7} y={-240} width={14} height={180} fill="#5A2A1E" />)}
    <path d="M -24 -240 L 0 -214 L 24 -240" fill="none" stroke={INK} strokeWidth={4} />
  </g>
);

// ---- coiffures (repère de tête, rayon 100)
const Chignon = (c: string) => <g><circle cx={0} cy={-104} r={34} fill={c} stroke={INK} strokeWidth={5} /></g>;
const CheveuxGris = (c: string) => <path d="M -100 -6 Q -104 -100 0 -106 Q 104 -100 100 -6 Q 84 -60 0 -64 Q -84 -60 -100 -6 Z" fill={c} stroke={INK} strokeWidth={5} />;
// Chapeau de paille noir à ruban (Mary)
const Capeline = (c: string, ruban: string) => (
  <g>
    <path d="M -76 -70 Q -80 -150 0 -152 Q 80 -150 76 -70 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-78} y={-92} width={156} height={20} fill={ruban} stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={-68} rx={128} ry={18} fill={c} stroke={INK} strokeWidth={5} />
    <circle cx={60} cy={-90} r={12} fill={ruban} stroke={INK} strokeWidth={3} />
  </g>
);
// Casquette plate de travail
const Gapette = (c: string) => (
  <g>
    <path d="M -100 -40 Q -104 -116 6 -120 Q 112 -112 104 -44 Q 40 -64 -100 -40 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -100 -42 Q -130 -30 -128 -16 Q -60 -40 0 -46 Z" fill={c} stroke={INK} strokeWidth={4} />
    <line x1={-20} y1={-110} x2={20} y2={-58} stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
  </g>
);
// Casque de policier anglais
const Casque = (
  <g>
    <path d="M -84 -40 Q -92 -150 0 -196 Q 92 -150 84 -40 Z" fill="#1E2440" stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-200} r={12} fill="#c8ccd8" stroke={INK} strokeWidth={3} />
    <path d="M 0 -120 L 18 -100 L 0 -74 L -18 -100 Z" fill="#c8ccd8" stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={-40} rx={104} ry={14} fill="#141830" stroke={INK} strokeWidth={4} />
  </g>
);
// Bonnet de nuit à pompon
const BonnetNuit = (c: string) => (
  <g>
    <path d="M -100 -30 Q -96 -120 10 -118 Q 110 -110 150 -40 Q 120 -70 96 -40 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -102 -36 Q 0 -60 100 -36 L 98 -20 Q 0 -44 -100 -20 Z" fill="#F4F1EA" stroke={INK} strokeWidth={4} />
    <circle cx={152} cy={-34} r={18} fill="#F4F1EA" stroke={INK} strokeWidth={4} />
  </g>
);
// Toque de boulanger
const Toque = (
  <g>
    <path d="M -80 -60 Q -120 -150 -60 -170 Q -30 -220 20 -190 Q 90 -210 100 -150 Q 130 -110 80 -60 Z" fill="#FBF8F0" stroke={INK} strokeWidth={5} />
    <rect x={-84} y={-76} width={168} height={30} rx={6} fill="#FBF8F0" stroke={INK} strokeWidth={5} />
  </g>
);
const Moustache = (c: string, w = 32) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 38 0 31 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke="#241726" strokeWidth={3} />;
const Favoris = (c: string) => <g fill={c} stroke={INK} strokeWidth={4}><path d="M -100 -20 Q -112 30 -86 60 L -80 10 Z" /><path d="M 100 -20 Q 112 30 86 60 L 80 10 Z" /></g>;
const Rides = <g fill="none" stroke="rgba(36,23,38,0.45)" strokeWidth={3}><path d="M -50 -46 Q 0 -54 50 -46" /><path d="M -44 -36 Q 0 -42 44 -36" /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // Mary : manteau prune, châle gris-bleu, chapeau noir à ruban rouge, chignon gris
  mary: { body: '#4A3050', outfit: <ManteauChale c="#4A3050" chale="#7A8AA8" />, hairBack: Chignon('#A8A4A0'), hair: <g>{CheveuxGris('#B8B4B0')}{Capeline('#241A22', '#B0322A')}</g> },
  // le réveilleur générique : veste brune, gilet vert, foulard rouge, casquette
  toqueur: { body: '#6A4A32', outfit: <VesteFoulard c="#6A4A32" gilet="#3E6A4A" foulard="#C0302A" />, hair: Gapette('#4A4A52'), face: Moustache('#3A2418', 26) },
  // William, le doyen de Bolton (illustration) : veste gris-bleu, foulard moutarde, moustache et favoris blancs
  william: { body: '#4A5468', outfit: <VesteFoulard c="#4A5468" gilet="#6A3A2A" foulard="#D8A030" />, hair: <g>{Favoris('#E8E4DC')}{Gapette('#2E2A2A')}</g>, face: <g>{Moustache('#F0ECE4', 38)}{Rides}</g> },
  // le policier en ronde
  bobby: { body: '#1E2440', outfit: <Tunique />, hair: Casque, face: Moustache('#5A3A22', 30) },
  // le dormeur : chemise de nuit lavande, bonnet de nuit bleu
  dormeur: { body: '#C8B8E0', outfit: <ChemiseNuit c="#DCD0EE" />, hair: BonnetNuit('#3E6AB0') },
  // l'ouvrier en retard : bretelles, casquette
  ouvrier: { body: '#C8B48A', outfit: <Bretelles />, hair: Gapette('#5A4A3A') },
  // le boulanger
  boulanger: { body: '#F4F1EA', outfit: <Boulanger />, hair: Toque, face: Moustache('#2A1A12', 34) },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
