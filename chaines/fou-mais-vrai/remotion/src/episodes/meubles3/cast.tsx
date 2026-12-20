import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 14 (le voisin qui échangeait les meubles, Lakewood, 2014).
// Repère de la tenue : x ∈ ±80, y de -240 à 20 ; tête de rayon 100.
// Aucun nom n'a été publié : le couple, le voisin, son copain, son frère, le policier et la juge
// sont des personnages d'illustration, sans recherche de ressemblance.

const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Chemise à carreaux (flanelle), boutons
const Carreaux: React.FC<{ c: string; line: string }> = ({ c, line }) => (
  <g>
    <Uni c={c} />
    {[-60, -20, 20, 60].map((x) => <rect key={x} x={x - 6} y={-240} width={12} height={260} fill={line} opacity={0.55} />)}
    {[-200, -150, -100, -50, 0].map((y) => <rect key={y} x={-80} y={y - 6} width={160} height={12} fill={line} opacity={0.55} />)}
    <polygon points="-30,-238 0,-206 30,-238" fill={c} stroke={C.ink} strokeWidth={4} />
    {[-180, -130, -80, -30].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#F4F1EA" stroke={C.ink} strokeWidth={2} />)}
  </g>
);

// Gilet long (cardigan) sur t-shirt
const Cardigan: React.FC<{ c: string; tee: string }> = ({ c, tee }) => (
  <g>
    <Uni c={c} />
    <path d="M -24 -240 L 24 -240 L 18 20 L -18 20 Z" fill={tee} />
    <path d="M -24 -240 L -18 20 M 24 -240 L 18 20" stroke={C.ink} strokeWidth={4} />
    {[-160, -110, -60].map((y) => <circle key={y} cx={-30} cy={y} r={5} fill="#F4F1EA" stroke={C.ink} strokeWidth={2} />)}
    <rect x={-70} y={-60} width={34} height={30} rx={4} fill="rgba(0,0,0,0.15)" />
  </g>
);

// Débardeur blanc taché (le voisin)
const Debardeur: React.FC = () => (
  <g>
    <Uni c="#3A4A6A" />
    <path d="M -54 -240 Q -40 -170 -34 -240 L 34 -240 Q 40 -170 54 -240 L 62 20 L -62 20 Z" fill="#F2EFE6" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={20} cy={-110} rx={14} ry={10} fill="#E0B060" opacity={0.7} />
    <ellipse cx={-24} cy={-60} rx={9} ry={7} fill="#C0603A" opacity={0.55} />
    <rect x={-80} y={-8} width={160} height={28} fill="#5a6a8a" />
  </g>
);

// Sweat à capuche, cordons et poche kangourou
const Sweat: React.FC<{ c: string; dark: string }> = ({ c, dark }) => (
  <g>
    <Uni c={c} />
    <path d="M -64 -238 Q 0 -196 64 -238" fill="none" stroke={dark} strokeWidth={16} />
    <line x1={-16} y1={-212} x2={-20} y2={-150} stroke="#F4F1EA" strokeWidth={5} />
    <line x1={16} y1={-212} x2={20} y2={-150} stroke="#F4F1EA" strokeWidth={5} />
    <path d="M -50 -90 L 50 -90 L 62 -20 L -62 -20 Z" fill={dark} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

// Uniforme de police : chemise marine, écusson, insigne doré, ceinturon
const Police: React.FC = () => (
  <g>
    <Uni c="#1E2E52" />
    <polygon points="-26,-238 0,-200 26,-238" fill="#16223e" stroke={C.ink} strokeWidth={4} />
    <polygon points="-8,-232 8,-232 6,-176 0,-164 -6,-176" fill="#0e1424" stroke={C.ink} strokeWidth={3} />
    <path d="M 34 -170 L 40 -156 L 55 -156 L 43 -147 L 48 -132 L 34 -141 L 20 -132 L 25 -147 L 13 -156 L 28 -156 Z" fill="#E8B83A" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
    <rect x={-60} y={-176} width={30} height={22} rx={3} fill="#16223e" stroke={C.ink} strokeWidth={2} />
    <rect x={-80} y={-20} width={160} height={24} fill="#1a1a1a" />
    <rect x={-12} y={-20} width={24} height={24} fill="#C9A048" />
  </g>
);

// Toge noire, rabat blanc
const Toge: React.FC = () => (
  <g>
    <Uni c="#1A1A1E" />
    <path d="M -14 -236 L -16 -190 L 0 -196 L 16 -190 L 14 -236 Z" fill="#F4F1EA" stroke={C.ink} strokeWidth={3} />
    <path d="M -40 -236 L -60 20 M 40 -236 L 60 20" stroke="#333" strokeWidth={4} />
  </g>
);

// ---- coiffures, chapeaux, visages
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={C.ink} strokeWidth={5} />;
const Longs = (c: string) => (
  <path d="M -108 90 Q -122 -112 0 -114 Q 122 -112 108 90 Q 96 20 80 -40 Q 30 -70 -10 -64 Q -60 -60 -84 -36 Q -100 20 -108 90 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
);
const LongsDos = (c: string) => <path d="M -112 100 Q -120 -20 -100 -60 L 100 -60 Q 120 -20 112 100 Q 0 130 -112 100 Z" fill={c} stroke={C.ink} strokeWidth={5} />;
const CasquetteEnvers = (c: string) => (
  <g>
    <path d="M -98 -36 Q -100 -118 0 -120 Q 100 -118 98 -36 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <path d="M 60 -96 Q 120 -120 150 -90 Q 140 -66 84 -62 Z" fill={c} stroke={C.ink} strokeWidth={4} />
    <rect x={-60} y={-60} width={40} height={14} rx={4} fill="#F4F1EA" opacity={0.6} />
  </g>
);
const Bonnet = (c: string, pompon = false) => (
  <g>
    <path d="M -100 -30 Q -104 -136 0 -138 Q 104 -136 100 -30 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <rect x={-104} y={-50} width={208} height={30} rx={8} fill={c} stroke={C.ink} strokeWidth={5} />
    {[-80, -50, -20, 10, 40, 70].map((x) => <line key={x} x1={x} y1={-48} x2={x} y2={-24} stroke="rgba(0,0,0,0.25)" strokeWidth={5} />)}
    {pompon && <circle cx={0} cy={-142} r={24} fill={c} stroke={C.ink} strokeWidth={5} />}
  </g>
);
const CasquettePolice = (
  <g>
    <path d="M -96 -40 L -104 -112 Q 0 -140 104 -112 L 96 -40 Z" fill="#1E2E52" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-98} y={-58} width={196} height={20} fill="#0e1424" />
    <path d="M -90 -40 Q 0 -10 90 -40 L 96 -26 Q 0 4 -96 -26 Z" fill="#111" stroke={C.ink} strokeWidth={4} />
    <path d="M 0 -104 L 8 -88 L 24 -88 L 12 -78 L 16 -62 L 0 -72 L -16 -62 L -12 -78 L -24 -88 L -8 -88 Z" fill="#E8B83A" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
  </g>
);
const Carre = (c: string) => <path d="M -106 50 Q -118 -110 0 -112 Q 118 -110 106 50 Q 94 -30 64 -56 Q 0 -72 -64 -56 Q -94 -30 -106 50 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={C.ink} strokeWidth={4} />;
const Poils = (c: string) => (
  <g fill={c} opacity={0.75}>
    {[[-50, 50], [-34, 66], [-16, 74], [0, 78], [16, 74], [34, 66], [50, 50], [-60, 30], [60, 30], [-26, 56], [26, 56]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} />)}
  </g>
);
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 36 0 30 Q ${-w / 2} 36 ${-w} 30 Z`} fill={c} stroke={C.ink} strokeWidth={3} />;
const Rondes = (
  <g fill="none" stroke={C.ink} strokeWidth={5}>
    <circle cx={-32} cy={-6} r={22} /><circle cx={32} cy={-6} r={22} /><line x1={-10} y1={-8} x2={10} y2={-8} />
  </g>
);
const BouclesOreilles = <g><circle cx={-100} cy={24} r={9} fill="#E8B83A" stroke={C.ink} strokeWidth={3} /><circle cx={100} cy={24} r={9} fill="#E8B83A" stroke={C.ink} strokeWidth={3} /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // le couple
  femme: { body: '#2E8A8A', outfit: <Cardigan c="#2E8A8A" tee="#F4D35E" />, hairBack: LongsDos('#6A3A1A'), hair: Longs('#6A3A1A'), face: BouclesOreilles },
  homme: { body: '#B0322A', outfit: <Carreaux c="#B0322A" line="#1a1a1a" />, hair: Court('#3A2A1A'), face: Barbe('#3A2A1A') },
  // le voisin : débardeur taché, casquette à l'envers, barbe de trois jours
  voisin: { body: '#F2EFE6', outfit: <Debardeur />, hair: CasquetteEnvers('#C0302A'), face: Poils('#3A2A1A') },
  // son copain : sweat gris, bonnet orange
  copain: { body: '#7A7E88', outfit: <Sweat c="#7A7E88" dark="#5A5E68" />, hair: Bonnet('#E8762A') },
  // son frère : chemise de bûcheron verte, bonnet à pompon, barbe
  frere: { body: '#2E6A3A', outfit: <Carreaux c="#2E6A3A" line="#14301a" />, hair: Bonnet('#3A4A7A', true), face: Barbe('#5A3A1A') },
  // le policier de Lakewood
  policier: { body: '#1E2E52', outfit: <Police />, hair: CasquettePolice, face: Moustache('#4A3020', 38) },
  // la juge
  juge: { body: '#1A1A1E', outfit: <Toge />, hair: Carre('#9A9288'), face: Rondes },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon' as const }]),
);
