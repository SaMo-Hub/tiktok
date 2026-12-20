import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 10 (les vendeurs de loterie de l'Ontario, 2001-2007).
// Repère de la tenue : x ∈ ±80, y de -240 à 20 ; tête de rayon 100.
// Bob Edmonds et Jeffrey Rosenthal ont existé : silhouettes génériques (casquette et cardigan pour le
// retraité, lunettes et pull pour le statisticien), sans chercher la ressemblance.
// La caissière, les journalistes, le policier, la juge, l'avocat, le patron de la loterie, la voisine,
// le gérant, le patron de magasin et « toi » sont des personnages d'illustration.

const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Cardigan ouvert sur une chemise à carreaux
const Cardigan: React.FC<{ c: string; shirt: string }> = ({ c, shirt }) => (
  <g>
    <Uni c={shirt} />
    {[-60, -30, 0, 30, 60].map((x) => <line key={x} x1={x} y1={-240} x2={x} y2={20} stroke="rgba(0,0,0,0.18)" strokeWidth={6} />)}
    {[-200, -160, -120, -80, -40].map((y) => <line key={y} x1={-80} y1={y} x2={80} y2={y} stroke="rgba(0,0,0,0.14)" strokeWidth={6} />)}
    <path d="M -80 -240 L -22 -240 L -10 20 L -80 20 Z M 80 -240 L 22 -240 L 10 20 L 80 20 Z" fill={c} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    {[-150, -100, -50].map((y) => <circle key={y} cx={-16} cy={y} r={5} fill="#5a4030" />)}
    <rect x={-80} y={-10} width={160} height={30} fill={c} />
  </g>
);

// Polo de magasin + tablier à poche et badge
const Tablier: React.FC<{ polo: string; apron: string; badge?: boolean }> = ({ polo, apron, badge = true }) => (
  <g>
    <Uni c={polo} />
    <path d="M -30 -236 L 0 -206 L 30 -236" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={6} />
    <path d="M -52 -180 L 52 -180 L 62 20 L -62 20 Z" fill={apron} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -52 -180 L -40 -236 M 52 -180 L 40 -236" stroke={apron} strokeWidth={8} />
    <rect x={-34} y={-90} width={68} height={40} rx={6} fill="rgba(0,0,0,0.15)" stroke={C.ink} strokeWidth={3} />
    {badge && <rect x={18} y={-170} width={30} height={18} rx={3} fill="#F4F1EA" stroke={C.ink} strokeWidth={2} />}
  </g>
);

// Veste (blazer) sur chemise, cravate en option
const Veste: React.FC<{ c: string; shirt?: string; tie?: string }> = ({ c, shirt = '#F4F1EA', tie }) => (
  <g>
    <Uni c={c} />
    <polygon points="-28,-236 0,-160 28,-236" fill={shirt} stroke={C.ink} strokeWidth={4} />
    {tie && <polygon points="-8,-232 8,-232 6,-176 0,-162 -6,-176" fill={tie} stroke={C.ink} strokeWidth={4} />}
    <path d="M -30 -236 L -50 -170 L -6 -100 M 30 -236 L 50 -170 L 6 -100" stroke={C.ink} strokeWidth={4} fill="none" />
    {[-80, -40].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#1a1a1a" />)}
  </g>
);

// Pull col rond
const Pull: React.FC<{ c: string; col?: string }> = ({ c, col = '#F4F1EA' }) => (
  <g>
    <Uni c={c} />
    <path d="M -34 -236 Q 0 -204 34 -236" stroke={col} strokeWidth={12} fill="none" />
    <rect x={-80} y={-10} width={160} height={30} fill="rgba(0,0,0,0.15)" />
  </g>
);

// Uniforme de la police provinciale : chemise bleu marine, écusson, ceinturon
const Police: React.FC = () => (
  <g>
    <Uni c="#1E2A44" />
    <rect x={-80} y={-70} width={160} height={18} fill="#141414" />
    <rect x={-12} y={-74} width={24} height={26} fill="#C9A060" stroke={C.ink} strokeWidth={3} />
    <path d="M 30 -200 L 58 -200 L 58 -170 L 44 -160 L 30 -170 Z" fill="#C9A060" stroke={C.ink} strokeWidth={3} />
    <polygon points="-24,-236 0,-200 24,-236" fill="#2E3A54" stroke={C.ink} strokeWidth={3} />
  </g>
);

// Toge noire, rabat blanc
const Toge: React.FC<{ sash?: string }> = ({ sash }) => (
  <g>
    <Uni c="#1A1A1E" />
    <path d="M -14 -236 L -16 -190 L 0 -196 L 16 -190 L 14 -236 Z" fill="#F4F1EA" stroke={C.ink} strokeWidth={3} />
    {sash && <path d="M -80 -230 L 80 -60 L 80 -30 L -80 -200 Z" fill={sash} />}
    <path d="M -40 -236 L -60 20 M 40 -236 L 60 20" stroke="#333" strokeWidth={4} />
  </g>
);

// ---- coiffures et visages
const Casquette = (c: string) => (
  <g>
    <path d="M -98 -36 Q -100 -118 0 -120 Q 100 -118 98 -36 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    {[-60, -20, 20, 60].map((x) => <line key={x} x1={x} y1={-110} x2={x * 1.1} y2={-40} stroke="rgba(0,0,0,0.15)" strokeWidth={5} />)}
    <path d="M -104 -40 Q 0 -60 112 -42 Q 124 -22 78 -20 Q 0 -32 -76 -22 Q -112 -24 -104 -40 Z" fill={c} stroke={C.ink} strokeWidth={4} />
  </g>
);
const Tempes = (c: string) => <path d="M -100 -4 Q -108 -40 -88 -54 Q -78 -26 -92 2 Z M 100 -4 Q 108 -40 88 -54 Q 78 -26 92 2 Z" fill={c} stroke={C.ink} strokeWidth={4} />;
const Lunettes = (
  <g fill="#fff" fillOpacity={0.12} stroke={C.ink} strokeWidth={5}>
    <rect x={-56} y={-26} width={44} height={36} rx={10} /><rect x={12} y={-26} width={44} height={36} rx={10} /><line x1={-12} y1={-10} x2={12} y2={-10} />
  </g>
);
const Rondes = (
  <g fill="none" stroke={C.ink} strokeWidth={5}>
    <circle cx={-32} cy={-6} r={22} /><circle cx={32} cy={-6} r={22} /><line x1={-10} y1={-8} x2={10} y2={-8} />
  </g>
);
const QueueCheval = (c: string) => <path d="M 70 -80 Q 140 -60 130 40 Q 120 90 96 100 Q 110 30 74 -30 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Frange = (c: string) => <path d="M -102 -10 Q -108 -108 0 -110 Q 108 -108 102 -10 Q 90 -60 50 -62 Q 0 -70 -40 -58 Q -80 -50 -102 -10 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Carre = (c: string) => <path d="M -106 50 Q -118 -110 0 -112 Q 118 -110 106 50 Q 94 -30 64 -56 Q 0 -72 -64 -56 Q -94 -30 -106 50 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Boucles = (c: string) => (
  <g fill={c} stroke={C.ink} strokeWidth={5}>
    {[[-84, -40], [-70, -80], [-36, -104], [0, -112], [36, -104], [70, -80], [84, -40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30} />)}
  </g>
);
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={C.ink} strokeWidth={5} />;
const Gris = (c: string) => <path d="M -100 -20 Q -104 -100 -20 -108 Q 80 -110 100 -20 Q 86 -64 40 -70 L 20 -86 L 4 -68 Q -60 -66 -100 -20 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const KepiPolice = (
  <g>
    <path d="M -86 -40 L -80 -130 Q 0 -146 80 -130 L 86 -40 Z" fill="#1E2A44" stroke={C.ink} strokeWidth={5} />
    <rect x={-86} y={-64} width={172} height={18} fill="#B0322A" />
    <path d="M -100 -40 Q 0 -60 104 -40 Q 108 -20 70 -22 Q 0 -36 -70 -22 Q -108 -20 -100 -40 Z" fill="#141414" stroke={C.ink} strokeWidth={4} />
    <circle cx={0} cy={-96} r={13} fill="#C9A060" stroke={C.ink} strokeWidth={3} />
  </g>
);
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 36 0 30 Q ${-w / 2} 36 ${-w} 30 Z`} fill={c} stroke={C.ink} strokeWidth={3} />;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={C.ink} strokeWidth={4} />;

const LOOKS2D: Record<string, BeanLook> = {
  // Bob : retraité, casquette en tweed, tempes blanches, lunettes, cardigan beige sur chemise à carreaux
  bob: { body: '#B89870', outfit: <Cardigan c="#B89870" shirt="#6A8AB0" />, hair: <g>{Tempes('#E8E4DA')}{Casquette('#6A5A48')}</g>, face: <g>{Lunettes}{Moustache('#E8E4DA', 36)}</g> },
  // la caissière : polo rouge, tablier vert, queue de cheval
  caissiere: { body: '#C0392B', outfit: <Tablier polo="#C0392B" apron="#2E7A4E" />, hairBack: QueueCheval('#7A4A22'), hair: Frange('#7A4A22') },
  // le gérant et le patron du magasin (illustrations)
  gerant: { body: '#2E5A8A', outfit: <Tablier polo="#2E5A8A" apron="#2E7A4E" />, hair: Court('#2A2A2A'), face: Moustache('#2A2A2A', 34) },
  patronMag: { body: '#5A4A3A', outfit: <Veste c="#5A4A3A" shirt="#E8D8A8" />, hair: Tempes('#5A5A5A'), face: Barbe('#5A5A5A') },
  // la voisine
  voisine: { body: '#8A4A8A', outfit: <Pull c="#8A4A8A" />, hair: Carre('#C9C2B4'), face: Rondes },
  // la loterie : employé de bureau, avocat, patron
  employe: { body: '#55606E', outfit: <Veste c="#55606E" tie="#2A4A6A" />, hair: Court('#5A3A22') },
  avocat: { body: '#22242C', outfit: <Veste c="#22242C" tie="#7A2A22" />, hair: Gris('#8A8278') },
  patron: { body: '#2A3242', outfit: <Veste c="#2A3242" tie="#C9A048" />, hair: Gris('#B8B2A8'), face: Lunettes },
  policier: { body: '#1E2A44', outfit: <Police />, hair: KepiPolice, face: Moustache('#3A2416', 44) },
  juge: { body: '#1A1A1E', outfit: <Toge sash="#8A1E26" />, hair: Carre('#9A9288'), face: Rondes },
  // les journalistes de la télé
  journaliste: { body: '#3A6A8A', outfit: <Veste c="#3A6A8A" shirt="#F4F1EA" />, hair: Carre('#2A1A10') },
  journaliste2: { body: '#7A6A4A', outfit: <Veste c="#4A4A50" shirt="#D8E4F0" tie="#B0322A" />, hair: Court('#8A5A2A'), face: Barbe('#8A5A2A') },
  // Jeffrey Rosenthal : pull bleu, lunettes, cheveux bouclés
  rosenthal: { body: '#2E4A7A', outfit: <Pull c="#2E4A7A" col="#D8E4F0" />, hair: Boucles('#3A2A1E'), face: Lunettes },
  // l'ombudsman (illustration)
  ombudsman: { body: '#3A3A44', outfit: <Veste c="#3A3A44" tie="#2E6A5A" />, hair: Tempes('#9A9288'), face: <g>{Rondes}{Moustache('#9A9288', 40)}</g> },
  // « toi », aujourd'hui
  toi: { body: '#E0A030', outfit: <g><Uni c="#E0A030" /><path d="M -60 -236 Q 0 -190 60 -236" fill="none" stroke="#B07A1A" strokeWidth={14} /><line x1={-14} y1={-206} x2={-18} y2={-140} stroke="#F4F1EA" strokeWidth={5} /><line x1={14} y1={-206} x2={18} y2={-140} stroke="#F4F1EA" strokeWidth={5} /></g>, hair: Frange('#2A1A12') },
  // clients du magasin (figurants)
  client1: { body: '#4F8A5A', outfit: <Pull c="#4F8A5A" />, hair: Casquette('#B0322A') },
  client2: { body: '#7A5AA8', outfit: <Pull c="#7A5AA8" />, hairBack: QueueCheval('#C9A040'), hair: Frange('#C9A040') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon' as const }]),
);
