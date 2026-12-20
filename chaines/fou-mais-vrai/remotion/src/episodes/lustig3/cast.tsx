import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 9 (Victor Lustig vend la tour Eiffel, Paris, 1925).
// Repère de la tenue : celui de l'ancienne robe (x ∈ ±80, y de -240 à 20) ; tête de rayon 100.
// Victor Lustig et André Poisson ont existé, mais on ne montre que des silhouettes d'époque : costume
// rayé, raie et fine moustache pour l'escroc ; melon et lunettes rondes pour le ferrailleur.
// Mme Poisson, les autres ferrailleurs, le gendarme et l'agent américain : personnages d'illustration.

const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Costume trois pièces : revers, gilet, cravate, pochette
const Costume: React.FC<{ c: string; tie: string; vest?: string; raye?: boolean; pochette?: string; noeud?: boolean }> = ({ c, tie, vest, raye, pochette, noeud }) => (
  <g>
    <Uni c={c} />
    {raye && [-60, -36, -12, 12, 36, 60].map((x) => <line key={x} x1={x} y1={-240} x2={x} y2={20} stroke="rgba(255,255,255,0.18)" strokeWidth={3} />)}
    {vest && <path d="M -30 -236 L -22 -90 L 22 -90 L 30 -236 Z" fill={vest} stroke={C.ink} strokeWidth={3} />}
    <polygon points="-28,-236 0,-168 28,-236" fill="#F4F1EA" stroke={C.ink} strokeWidth={4} />
    {noeud
      ? <path d="M -26 -236 L 0 -224 L 26 -236 L 26 -212 L 0 -222 L -26 -212 Z" fill={tie} stroke={C.ink} strokeWidth={3} />
      : <polygon points="-8,-232 8,-232 6,-180 0,-166 -6,-180" fill={tie} stroke={C.ink} strokeWidth={4} />}
    <path d="M -30 -236 L -52 -170 L -8 -100 M 30 -236 L 52 -170 L 8 -100" stroke={C.ink} strokeWidth={4} fill="none" />
    {pochette && <path d="M 40 -180 L 64 -180 L 64 -166 L 40 -166 Z M 42 -180 L 48 -192 L 54 -180 L 60 -192 L 62 -180" fill={pochette} stroke={C.ink} strokeWidth={3} />}
    {[-80, -40].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#1a1a1a" />)}
  </g>
);

// Robe des années 1920 : taille basse, col, collier de perles
const Robe20: React.FC<{ c: string; band: string }> = ({ c, band }) => (
  <g>
    <Uni c={c} />
    <rect x={-80} y={-90} width={160} height={22} fill={band} />
    <path d="M -80 -68 L -60 20 M -30 -68 L -26 20 M 30 -68 L 26 20 M 80 -68 L 60 20" stroke="rgba(0,0,0,0.18)" strokeWidth={5} />
    <path d="M -34 -236 Q 0 -196 34 -236" fill="#F4F1EA" stroke={C.ink} strokeWidth={4} />
    {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-32 + i * 8} cy={-214 + Math.sin((i / 8) * Math.PI) * 18} r={4.5} fill="#F8F4EA" stroke="#8a8070" strokeWidth={1.5} />)}
  </g>
);

// Uniforme de gendarme : vareuse bleue, ceinturon, boutons dorés
const Uniforme: React.FC = () => (
  <g>
    <Uni c="#1E2E5A" />
    <rect x={-80} y={-70} width={160} height={18} fill="#2A1A10" />
    <rect x={-12} y={-74} width={24} height={26} fill="#C9A060" stroke={C.ink} strokeWidth={3} />
    {[-200, -160, -120].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#C9A060" stroke={C.ink} strokeWidth={2} />)}
    <path d="M -30 -236 L 0 -214 L 30 -236" stroke="#C83A2A" strokeWidth={8} fill="none" />
  </g>
);

// ---- coiffures et visages
const Raie = (c: string) => <path d="M -100 -16 Q -104 -96 -30 -106 Q 50 -114 96 -70 Q 106 -44 100 -16 Q 90 -60 30 -70 L 22 -96 L 6 -70 Q -60 -66 -100 -16 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Melon = (c: string) => (
  <g>
    <path d="M -86 -44 Q -90 -150 0 -150 Q 90 -150 86 -44 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <path d="M -120 -44 Q 0 -64 120 -44 Q 126 -28 92 -28 Q 0 -44 -92 -28 Q -126 -28 -120 -44 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <path d="M -86 -62 Q 0 -74 86 -62 L 86 -48 Q 0 -60 -86 -48 Z" fill="#3a2a22" />
  </g>
);
const Feutre = (c: string, band = '#1a1a1a') => (
  <g>
    <path d="M -84 -44 Q -88 -140 -20 -140 L 0 -126 L 20 -140 Q 88 -140 84 -44 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -130 -44 Q 0 -70 130 -44 Q 134 -26 96 -28 Q 0 -46 -96 -28 Q -134 -26 -130 -44 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <path d="M -84 -66 Q 0 -78 84 -66 L 84 -48 Q 0 -60 -84 -48 Z" fill={band} />
  </g>
);
const Kepi = (
  <g>
    <path d="M -80 -40 L -70 -150 Q 0 -160 70 -150 L 80 -40 Z" fill="#1E2E5A" stroke={C.ink} strokeWidth={5} />
    <path d="M -70 -150 Q 0 -160 70 -150 L 72 -130 Q 0 -140 -72 -130 Z" fill="#C83A2A" />
    <path d="M -96 -40 Q 0 -60 100 -40 Q 104 -20 70 -22 Q 0 -36 -70 -22 Q -104 -20 -96 -40 Z" fill="#1a1a1a" stroke={C.ink} strokeWidth={4} />
    <circle cx={0} cy={-96} r={12} fill="#C9A060" stroke={C.ink} strokeWidth={3} />
  </g>
);
const Carre = (c: string) => <path d="M -104 40 Q -116 -110 0 -112 Q 116 -110 104 40 Q 92 -40 60 -60 Q 0 -74 -60 -60 Q -92 -40 -104 40 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Cloche = (c: string, ruban: string) => (
  <g>
    <path d="M -100 -10 Q -110 -136 0 -138 Q 110 -136 100 -10 Q 60 -34 0 -34 Q -60 -34 -100 -10 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <path d="M -102 -40 Q 0 -60 102 -40 L 100 -24 Q 0 -44 -100 -24 Z" fill={ruban} />
    <circle cx={64} cy={-40} r={12} fill={ruban} stroke={C.ink} strokeWidth={3} />
  </g>
);
const Chauve = (c: string) => <path d="M -100 -10 Q -106 -50 -84 -60 Q -76 -30 -92 -6 Z M 100 -10 Q 106 -50 84 -60 Q 76 -30 92 -6 Z" fill={c} stroke={C.ink} strokeWidth={4} />;
const Fine = (c: string) => <path d="M -34 28 Q -16 20 0 26 Q 16 20 34 28 Q 16 30 0 30 Q -16 30 -34 28 Z" fill={c} stroke={C.ink} strokeWidth={3} />;
const Moustache = (c: string, w = 44) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={C.ink} strokeWidth={3} />;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={C.ink} strokeWidth={4} />;
const Rondes = (
  <g fill="none" stroke={C.ink} strokeWidth={5}>
    <circle cx={-32} cy={-6} r={22} /><circle cx={32} cy={-6} r={22} /><line x1={-10} y1={-8} x2={10} y2={-8} />
  </g>
);
const Monocle = <g fill="none" stroke="#C9A060" strokeWidth={5}><circle cx={32} cy={-6} r={24} /><path d="M 52 8 Q 70 60 60 110" strokeWidth={2} /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // Victor Lustig : costume rayé gris anthracite, gilet, cravate rouge, pochette, raie et fine moustache
  victor: { body: '#2E3038', outfit: <Costume c="#2E3038" tie="#B0322A" vest="#45474F" raye pochette="#F4F1EA" />, hair: Raie('#1A1410'), face: Fine('#1A1410') },
  // en voyage : même costume, chapeau de feutre
  victorFeutre: { body: '#2E3038', outfit: <Costume c="#2E3038" tie="#B0322A" vest="#45474F" raye pochette="#F4F1EA" />, hair: Feutre('#3A3A44'), face: Fine('#1A1410') },
  // André Poisson : costume brun, melon, lunettes rondes, moustache
  andre: { body: '#6A4A30', outfit: <Costume c="#6A4A30" tie="#2A4A6A" vest="#8A6A48" />, hair: Melon('#2A2420'), face: <g>{Rondes}{Moustache('#5A3A22', 38)}</g> },
  andreTete: { body: '#6A4A30', outfit: <Costume c="#6A4A30" tie="#2A4A6A" vest="#8A6A48" />, hair: Chauve('#5A3A22'), face: <g>{Rondes}{Moustache('#5A3A22', 38)}</g> },
  // Mme Poisson : robe verte des années 1920, chapeau cloche
  femme: { body: '#2E6A5A', outfit: <Robe20 c="#2E6A5A" band="#1E4A3E" />, hair: <g>{Carre('#3A2416')}{Cloche('#7A2A3A', '#E8C070')}</g> },
  // autres ferrailleurs (fictifs)
  ferr1: { body: '#55585E', outfit: <Costume c="#55585E" tie="#7A2A22" vest="#6A6E74" />, hair: Melon('#1E1E22'), face: Moustache('#E8E4DA', 54) },
  ferr2: { body: '#3E4A3A', outfit: <Costume c="#3E4A3A" tie="#C8A24A" noeud />, hair: Chauve('#8A8278'), face: Barbe('#8A8278') },
  ferr3: { body: '#5A3A3A', outfit: <Costume c="#5A3A3A" tie="#1E1E22" vest="#7A5A4A" />, hair: Raie('#8A5A2A'), face: <g>{Monocle}{Moustache('#8A5A2A', 34)}</g> },
  ferr4: { body: '#2A3A5A', outfit: <Costume c="#2A3A5A" tie="#E8E0CC" noeud />, hair: Feutre('#5A4A3A'), face: Moustache('#2A1A10', 30) },
  // le second acheteur (fictif)
  acheteur: { body: '#4A2E3A', outfit: <Costume c="#4A2E3A" tie="#E8C070" vest="#6A4A5A" />, hair: Melon('#4A3A2A'), face: Barbe('#3A2A1A') },
  gendarme: { body: '#1E2E5A', outfit: <Uniforme />, hair: Kepi, face: Moustache('#2A1A10', 50) },
  // l'agent des services secrets américains (années 1930)
  agent: { body: '#4A4E56', outfit: <Costume c="#4A4E56" tie="#2A2A3A" />, hair: Feutre('#6A6458', '#2a2a2a') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon' as const }]),
);
