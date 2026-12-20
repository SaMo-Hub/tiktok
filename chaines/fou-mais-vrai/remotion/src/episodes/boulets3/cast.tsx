import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 11 (les niveaux de boulets de canon des pirates).
// Repère de la tenue : celui de l'ancienne robe (x ∈ ±80, y de -240 à 20) ; tête de rayon 100.
// Tous les personnages sont des illustrations : le canonnier et le capitaine pirate ne sont pas des
// personnes réelles (le capitaine n'est pas Barbe Noire), pas plus que les marins du navire marchand,
// l'artilleur du fort ou l'archéologue.

const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Marinière (rayures horizontales), ceinture de corde
const Mariniere: React.FC<{ c: string; raie: string; ceinture?: string }> = ({ c, raie, ceinture = '#7a5a32' }) => (
  <g>
    <Uni c={c} />
    {[-210, -170, -130, -90, -50, -10].map((y) => <rect key={y} x={-80} y={y} width={160} height={16} fill={raie} />)}
    <path d="M -34 -238 L 0 -206 L 34 -238" fill="none" stroke={C.ink} strokeWidth={5} />
    <rect x={-80} y={-60} width={160} height={16} fill={ceinture} />
    <path d="M 10 -52 L 26 -20 M 18 -52 L 6 -18" stroke={ceinture} strokeWidth={7} />
  </g>
);

// Chemise ouverte et gilet (pirate d'équipage)
const Gilet: React.FC<{ c: string; gilet: string }> = ({ c, gilet }) => (
  <g>
    <Uni c={c} />
    <path d="M -80 -240 L -18 -240 L -26 20 L -80 20 Z M 80 -240 L 18 -240 L 26 20 L 80 20 Z" fill={gilet} />
    <path d="M -18 -240 L 0 -190 L 18 -240" fill="#d8b890" stroke={C.ink} strokeWidth={4} />
    <rect x={-80} y={-70} width={160} height={18} fill="#3a2418" />
    <rect x={-12} y={-74} width={24} height={26} fill="#C9A060" stroke={C.ink} strokeWidth={3} />
  </g>
);

// Justaucorps de capitaine : long manteau, revers et boutons dorés, jabot blanc
const Manteau: React.FC<{ c: string; revers: string; or?: string }> = ({ c, revers, or = '#E8C060' }) => (
  <g>
    <Uni c={c} />
    <path d="M -26 -240 L -40 20 M 26 -240 L 40 20" stroke={C.ink} strokeWidth={4} />
    <path d="M -26 -240 L -60 -236 L -44 -150 L -30 -160 Z M 26 -240 L 60 -236 L 44 -150 L 30 -160 Z" fill={revers} stroke={C.ink} strokeWidth={3} />
    <path d="M -24 -240 Q 0 -200 24 -240 L 14 -180 Q 0 -168 -14 -180 Z" fill="#F4F1EA" stroke={C.ink} strokeWidth={3} />
    {[-140, -110, -80, -50].map((y) => <g key={y}><circle cx={-34} cy={y} r={6} fill={or} stroke={C.ink} strokeWidth={2} /><circle cx={34} cy={y} r={6} fill={or} stroke={C.ink} strokeWidth={2} /></g>)}
    <rect x={-80} y={-96} width={160} height={14} fill="#2a1a12" />
  </g>
);

// Uniforme d'artilleur du XVIIIe : habit bleu, baudriers blancs croisés
const Artilleur: React.FC = () => (
  <g>
    <Uni c="#24386a" />
    <path d="M -80 -240 L 80 0 M 80 -240 L -80 0" stroke="#F4F1EA" strokeWidth={16} />
    <path d="M -26 -240 L -40 20 M 26 -240 L 40 20" stroke={C.ink} strokeWidth={3} />
    {[-200, -160, -120].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#E8C060" stroke={C.ink} strokeWidth={2} />)}
    <rect x={-80} y={-40} width={160} height={60} fill="#c83a2a" opacity={0.9} />
  </g>
);

// Blouse de laboratoire (archéologue)
const Blouse: React.FC = () => (
  <g>
    <Uni c="#F2F2EE" />
    <rect x={-80} y={-240} width={160} height={260} fill="#2E6A8A" opacity={0.0} />
    <path d="M -22 -240 L 0 -196 L 22 -240" fill="#2E6A8A" stroke={C.ink} strokeWidth={4} />
    <path d="M -22 -240 L -40 -170 L -6 -150 M 22 -240 L 40 -170 L 6 -150" fill="none" stroke="#b8b8b4" strokeWidth={5} />
    <line x1={0} y1={-196} x2={0} y2={20} stroke="#b8b8b4" strokeWidth={4} />
    <rect x={30} y={-140} width={34} height={30} fill="none" stroke="#b8b8b4" strokeWidth={4} />
    <rect x={36} y={-150} width={6} height={22} fill="#2a6ad0" />
  </g>
);

// ---- coiffures et visages
const Bandana = (c: string) => (
  <g>
    <path d="M -100 -10 Q -110 -120 0 -120 Q 110 -120 100 -10 Q 60 -50 0 -52 Q -60 -50 -100 -10 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    {[[-50, -88], [10, -96], [60, -70], [-20, -70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#F4F1EA" opacity={0.8} />)}
    <path d="M 96 -36 L 140 -6 L 128 -54 Z M 96 -36 L 132 22 L 142 -16 Z" fill={c} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
  </g>
);
const Tricorne = (c: string, galon = '#E8C060', crane = true) => (
  <g>
    <path d="M -140 -50 Q -60 -40 0 -66 Q 60 -40 140 -50 Q 120 -150 0 -168 Q -120 -150 -140 -50 Z" fill={c} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -140 -50 Q -60 -40 0 -66 Q 60 -40 140 -50" fill="none" stroke={galon} strokeWidth={8} />
    {crane && (
      <g transform="translate(0 -108)">
        <path d="M -30 18 L 30 -18 M -30 -18 L 30 18" stroke="#F4F1EA" strokeWidth={8} strokeLinecap="round" />
        <circle cx={0} cy={-4} r={18} fill="#F4F1EA" />
        <circle cx={-7} cy={-6} r={4.5} fill={c} /><circle cx={7} cy={-6} r={4.5} fill={c} />
      </g>
    )}
  </g>
);
const Bonnet = (c: string) => (
  <g>
    <path d="M -98 -30 Q -100 -130 0 -128 Q 90 -126 110 -60 Q 120 -30 96 -24 Q 60 -54 0 -56 Q -60 -54 -98 -30 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <path d="M -100 -36 Q 0 -66 100 -36 L 98 -16 Q 0 -46 -98 -16 Z" fill="#F4F1EA" stroke={C.ink} strokeWidth={3} />
  </g>
);
const Foulard = (c: string) => <path d="M -100 -14 Q -108 -116 0 -118 Q 108 -116 100 -14 Q 60 -46 0 -46 Q -60 -46 -100 -14 Z" fill={c} stroke={C.ink} strokeWidth={5} />;
const Perruque = (c: string) => (
  <g>
    <path d="M -100 30 Q -118 -116 0 -118 Q 118 -116 100 30 Q 96 -30 70 -60 Q 0 -80 -70 -60 Q -96 -30 -100 30 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    {[-108, 108].map((x) => <g key={x}><circle cx={x} cy={10} r={16} fill={c} stroke={C.ink} strokeWidth={4} /><circle cx={x} cy={44} r={16} fill={c} stroke={C.ink} strokeWidth={4} /></g>)}
  </g>
);
const Courts = (c: string) => <path d="M -98 -14 Q -110 -110 -20 -116 Q 80 -122 100 -40 Q 104 -20 98 -10 Q 86 -64 30 -74 Q -40 -84 -70 -56 Q -92 -36 -98 -14 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Chauve = (c: string) => <path d="M -100 -10 Q -106 -50 -84 -60 Q -76 -30 -92 -6 Z M 100 -10 Q 106 -50 84 -60 Q 76 -30 92 -6 Z" fill={c} stroke={C.ink} strokeWidth={4} />;
const Barbe = (c: string, long = 1) => <path d={`M -84 10 Q -80 ${100 * long} 0 ${118 * long} Q 80 ${100 * long} 84 10 Q 60 52 30 48 Q 0 32 -30 48 Q -60 52 -84 10 Z`} fill={c} stroke={C.ink} strokeWidth={4} />;
const Barbe3j = <g fill="#5a4a3a" opacity={0.45}>{Array.from({ length: 22 }, (_, i) => <circle key={i} cx={-60 + (i % 11) * 12} cy={46 + Math.floor(i / 11) * 16 + ((i * 7) % 5)} r={3} />)}</g>;
const Moustache = (c: string, w = 44) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={C.ink} strokeWidth={3} />;
const Bandeau = <g><path d="M -100 -40 L 100 -60" stroke={C.ink} strokeWidth={6} /><ellipse cx={32} cy={-6} rx={26} ry={22} fill="#1a1a1a" /></g>;
const Boucle = <circle cx={-98} cy={30} r={10} fill="none" stroke="#E8C060" strokeWidth={5} />;
const Lunettes = (
  <g fill="none" stroke={C.ink} strokeWidth={5}>
    <rect x={-56} y={-26} width={44} height={36} rx={8} /><rect x={12} y={-26} width={44} height={36} rx={8} /><line x1={-12} y1={-10} x2={12} y2={-10} />
  </g>
);

const LOOKS2D: Record<string, BeanLook> = {
  // le canonnier : marinière, bandana rouge à pois, barbe de trois jours, anneau à l'oreille
  canonnier: { body: '#F4F1EA', outfit: <Mariniere c="#F4F1EA" raie="#2a4a8a" />, hair: Bandana('#C8281E'), face: <g>{Barbe3j}{Boucle}</g> },
  // le capitaine pirate : justaucorps rouge, tricorne noir à tête de mort, grande barbe noire
  capitaine: { body: '#9a1e22', outfit: <Manteau c="#9a1e22" revers="#1a1a1a" />, hair: Tricorne('#1c1c20'), face: <g>{Barbe('#1a1410', 1.15)}{Moustache('#1a1410', 52)}</g> },
  // équipage pirate (figurants)
  pirate1: { body: '#e8dcc0', outfit: <Gilet c="#e8dcc0" gilet="#3a5a3a" />, hair: Foulard('#2a6a4a'), face: <g>{Bandeau}{Moustache('#3a2414', 40)}</g> },
  pirate2: { body: '#d8c8a8', outfit: <Gilet c="#d8c8a8" gilet="#6a3a2a" />, hair: Chauve('#2a1a10'), face: <g>{Barbe('#7a3a1a', 0.8)}{Boucle}</g> },
  // navire marchand : capitaine en habit bleu et perruque, matelots en bonnet
  marchand: { body: '#2a3e6a', outfit: <Manteau c="#2a3e6a" revers="#c8b890" or="#d8d0c0" />, hair: <g>{Perruque('#e8e4dc')}{Tricorne('#3a2a1e', '#d8d0c0', false)}</g>, face: Moustache('#8a8070', 30) },
  marin1: { body: '#F4F1EA', outfit: <Mariniere c="#F4F1EA" raie="#B0322A" ceinture="#3a2a1e" />, hair: Bonnet('#B0322A') },
  marin2: { body: '#d8d4c8', outfit: <Mariniere c="#d8d4c8" raie="#2a5a5a" ceinture="#5a3a1e" />, hair: Bonnet('#2a4a7a'), face: Moustache('#5a3a1a', 36) },
  // l'artilleur du fort
  artilleur: { body: '#24386a', outfit: <Artilleur />, hair: Tricorne('#1c1c22', '#F4F1EA', false), face: Moustache('#3a2a1a', 40) },
  // l'archéologue d'aujourd'hui
  archeo: { body: '#F2F2EE', outfit: <Blouse />, hair: Courts('#6a3a1e'), face: Lunettes },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon' as const }]),
);
