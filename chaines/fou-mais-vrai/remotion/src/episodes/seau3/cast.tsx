import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';
import { LOOKS as LEG } from '../legnano3/cast';

// Apparences de l'épisode « seau » (Zappolino, 1325). Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de
// tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Bolonais = miliciens de legnano3 (`mil1` à `mil4` : blanc à croix rouge, les armes de Bologne) et gens de la ville
// (`ville1`, `ville2`). Modénais : tabard jaune à croix bleue (armes de Modène). Passerino Bonacolsi et Alessandro
// Tassoni sont des silhouettes d'époque, sans chercher la ressemblance.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;
const Mailles: React.FC = () => (
  <g>
    {[-210, -180, -150, -120, -90, -60, -30, 0].map((y) => <path key={y} d={`M -80 ${y} Q -60 ${y + 8} -40 ${y} Q -20 ${y + 8} 0 ${y} Q 20 ${y + 8} 40 ${y} Q 60 ${y + 8} 80 ${y}`} stroke="rgba(36,23,38,0.35)" strokeWidth={3} fill="none" />)}
  </g>
);
// Soldat de Modène : maille, tabard jaune à croix bleue
const Modenais: React.FC<{ base?: string; manteau?: string }> = ({ base = '#8A8E98', manteau }) => (
  <g>
    <Uni c={base} />
    <Mailles />
    {manteau && <path d="M -80 -240 L -46 -240 L -52 20 L -80 20 Z M 80 -240 L 46 -240 L 52 20 L 80 20 Z" fill={manteau} stroke={INK} strokeWidth={4} />}
    <path d="M -54 -240 L 54 -240 L 58 10 L -58 10 Z" fill="#E8B830" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -12 -236 L 12 -236 L 12 -160 L 54 -160 L 54 -136 L 12 -136 L 12 6 L -12 6 L -12 -136 L -54 -136 L -54 -160 L -12 -160 Z" fill="#2E5AA8" stroke={INK} strokeWidth={3} />
    <rect x={-80} y={-66} width={160} height={12} fill="#3a2418" />
  </g>
);
// Traître bolonais : grande cape sombre à capuche
const Cape: React.FC = () => (
  <g>
    <Uni c="#3A3440" />
    <path d="M -40 -240 L 0 -120 L 40 -240" fill="#2A2430" stroke={INK} strokeWidth={4} />
    <rect x={-80} y={-100} width={160} height={10} fill="#5A4A3A" />
  </g>
);
// Poète de 1622 : pourpoint noir boutonné, fraise blanche
const Pourpoint: React.FC = () => (
  <g>
    <Uni c="#1E1A22" />
    {[-200, -170, -140, -110, -80, -50].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#C8A048" stroke={INK} strokeWidth={2} />)}
    <path d="M -70 -246 Q -50 -220 -30 -246 Q -10 -220 10 -246 Q 30 -220 50 -246 Q 70 -220 76 -240 Q 40 -200 0 -206 Q -40 -200 -76 -240 Z" fill="#F6F4EE" stroke={INK} strokeWidth={4} />
  </g>
);
// Gardien de musée : veste bleu nuit, badge
const Gardien: React.FC = () => (
  <g>
    <Uni c="#1E2A44" />
    <polygon points="-26,-240 0,-196 26,-240" fill="#F2F0EA" stroke={INK} strokeWidth={3} />
    <path d="M -6 -228 L 6 -228 L 3 -196 L -3 -196 Z" fill="#8A1E26" />
    <rect x={30} y={-196} width={34} height={22} rx={4} fill="#E8C048" stroke={INK} strokeWidth={3} />
    <line x1={0} y1={-196} x2={0} y2={20} stroke={INK} strokeWidth={4} />
  </g>
);
// Supporter / visiteur de Bologne : maillot rouge et bleu, écharpe rouge et blanche
const Maillot: React.FC<{ a: string; b: string; echarpe?: boolean }> = ({ a, b, echarpe = true }) => (
  <g>
    <Uni c={a} />
    <rect x={-80} y={-240} width={80} height={200} fill={b} />
    <rect x={-80} y={-40} width={160} height={60} fill="#2E3A5A" />
    {echarpe && [-60, -20, 20].map((x, i) => <rect key={x} x={x} y={-246} width={40} height={24} fill={i % 2 ? '#F4F1EA' : '#C8302A'} stroke={INK} strokeWidth={3} />)}
  </g>
);

// ---- coiffures et visages (repère de tête, rayon 100)
const Nasal = (c = '#9A9EA8') => (
  <g>
    <path d="M -96 -20 Q -100 -150 0 -158 Q 100 -150 96 -20 Q 50 -40 0 -42 Q -50 -40 -96 -20 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -96 -20 Q 0 -50 96 -20" fill="none" stroke="#6A6E78" strokeWidth={10} />
    <rect x={-7} y={-40} width={14} height={62} rx={5} fill={c} stroke={INK} strokeWidth={3} />
  </g>
);
const Camail = <path d="M -112 90 Q -124 -60 0 -70 Q 124 -60 112 90 Q 90 40 80 0 Q 0 -10 -80 0 Q -90 40 -112 90 Z" fill="#8A8E98" stroke={INK} strokeWidth={4} />;
const ChapeauFer = (
  <g>
    <path d="M -76 -64 Q -80 -146 0 -150 Q 80 -146 76 -64 Z" fill="#8a8e96" stroke={INK} strokeWidth={5} />
    <path d="M -140 -60 Q 0 -96 140 -60 Q 120 -40 0 -56 Q -120 -40 -140 -60 Z" fill="#7a7e86" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
// Bonnet de seigneur à plume
const Toque = (
  <g>
    <path d="M -100 -40 Q -110 -130 0 -136 Q 110 -130 100 -40 Q 60 -64 0 -62 Q -60 -64 -100 -40 Z" fill="#2E5AA8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-104} y={-56} width={208} height={26} rx={10} fill="#E8B830" stroke={INK} strokeWidth={4} />
    <path d="M 60 -120 Q 140 -200 110 -260 Q 100 -190 50 -130 Z" fill="#F4F1EA" stroke={INK} strokeWidth={4} />
  </g>
);
const Capuche = <path d="M -118 100 Q -128 -150 0 -150 Q 128 -150 118 100 Q 100 -10 70 -50 Q 0 -74 -70 -50 Q -100 -10 -118 100 Z" fill="#2A2430" stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Mi = (c: string) => <path d="M -104 20 Q -112 -110 0 -116 Q 112 -110 104 20 Q 96 -40 70 -64 Q 0 -80 -70 -64 Q -96 -40 -104 20 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
const Casquette = (c: string) => (
  <g>
    <path d="M -96 -40 Q -100 -128 0 -132 Q 100 -128 96 -40 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -100 -40 L 100 -40 L 140 -20 L -100 -26 Z" fill={c} stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-90} r={12} fill="#E8C048" stroke={INK} strokeWidth={3} />
  </g>
);
const BarbeCourte = (c: string) => <path d="M -82 20 Q -78 96 0 104 Q 78 96 82 20 Q 64 60 34 56 Q 0 44 -34 56 Q -64 60 -82 20 Z" fill={c} stroke={INK} strokeWidth={4} />;
const Bouc = (c: string) => <g><path d="M -20 60 Q 0 130 20 60 Z" fill={c} stroke={INK} strokeWidth={4} /><path d="M -40 34 Q -20 20 0 30 Q 20 20 40 34 Q 20 40 0 34 Q -20 40 -40 34 Z" fill={c} stroke={INK} strokeWidth={3} /></g>;
const Moustache = (c: string, w = 34) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 36 0 30 Q ${-w / 2} 36 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;

const LOOKS2D: Record<string, BeanLook> = {
  // soldats de Modène
  mod1: { body: '#E8B830', outfit: <Modenais />, hair: ChapeauFer, face: Moustache('#3a2414', 38) },
  mod2: { body: '#E8B830', outfit: <Modenais />, hairBack: Camail, hair: Nasal(), face: BarbeCourte('#6a4a2a') },
  mod3: { body: '#E8B830', outfit: <Modenais base="#9A8A70" />, hair: ChapeauFer },
  // Passerino Bonacolsi, seigneur de Modène (silhouette)
  passerino: { body: '#E8B830', outfit: <Modenais manteau="#2E5AA8" />, hair: Toque, face: Moustache('#2A1E18', 44) },
  // traître bolonais
  traitre: { body: '#3A3440', outfit: <Cape />, hairBack: Capuche, face: Moustache('#2a1a10', 30) },
  // Alessandro Tassoni, poète (silhouette)
  tassoni: { body: '#1E1A22', outfit: <Pourpoint />, hair: Court('#3A2A20'), face: Bouc('#3A2A20') },
  // aujourd'hui
  gardien: { body: '#1E2A44', outfit: <Gardien />, hair: Casquette('#1E2A44'), face: Moustache('#5A3A22', 36) },
  bolo: { body: '#C8302A', outfit: <Maillot a="#C8302A" b="#1E3A8A" />, hair: Mi('#2A1E18') },
  fan: { body: '#1E3A8A', outfit: <Maillot a="#1E3A8A" b="#C8302A" echarpe={false} />, hair: Court('#5A3A22') },
};

export const LOOKS: Record<string, BeanLook> = {
  ...LEG,
  ...Object.fromEntries(Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }])),
};
