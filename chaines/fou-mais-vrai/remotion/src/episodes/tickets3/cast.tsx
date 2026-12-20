import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 15 (Mohan Srivastava et le ticket « morpion », Toronto, 2003).
// Premier épisode en marionnette v2 (`rig: 'toon2'`) : yeux à ±26 dans le repère de tête (rayon 100).
// Repère de la tenue : x ∈ ±80, y de -240 à 20. Personnages d'illustration, sans recherche de ressemblance :
// l'ami (partenaire de squash), le chef de la sécurité de la loterie et le caissier ne sont pas décrits par les sources.

const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Pull sans manches sur chemise à col (le statisticien)
const PullCol: React.FC<{ c: string; shirt: string }> = ({ c, shirt }) => (
  <g>
    <Uni c={shirt} />
    <path d="M -80 -200 L -40 -240 L 0 -170 L 40 -240 L 80 -200 L 80 20 L -80 20 Z" fill={c} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <polygon points="-34,-240 -4,-206 -20,-196" fill="#F4F1EA" stroke={C.ink} strokeWidth={3} />
    <polygon points="34,-240 4,-206 20,-196" fill="#F4F1EA" stroke={C.ink} strokeWidth={3} />
    {[-110, -60, -10].map((y) => <line key={y} x1={-70} y1={y} x2={70} y2={y} stroke="rgba(0,0,0,0.12)" strokeWidth={6} />)}
    <rect x={30} y={-150} width={26} height={34} rx={3} fill="rgba(0,0,0,0.18)" />
    <line x1={36} y1={-150} x2={36} y2={-170} stroke="#2E5AA8" strokeWidth={5} strokeLinecap="round" />
  </g>
);

// Polo de sport à bande et serviette autour du cou (le partenaire de squash)
const Sport: React.FC = () => (
  <g>
    <Uni c="#F4F1EA" />
    <rect x={-80} y={-130} width={160} height={30} fill="#2E7AC0" />
    <path d="M -60 -240 Q -40 -200 -46 -150 L -30 -150 Q -28 -200 -10 -236 Z" fill="#E8762A" stroke={C.ink} strokeWidth={3} />
    <path d="M 60 -240 Q 40 -200 46 -150 L 30 -150 Q 28 -200 10 -236 Z" fill="#E8762A" stroke={C.ink} strokeWidth={3} />
    <rect x={-80} y={-10} width={160} height={30} fill="#1E2E52" />
  </g>
);

// Costume gris, chemise blanche, cravate rouge, badge (le chef de la sécurité)
const Costume: React.FC = () => (
  <g>
    <Uni c="#5A5E68" />
    <path d="M -26 -240 L 26 -240 L 0 -120 Z" fill="#F4F1EA" />
    <polygon points="-8,-232 8,-232 10,-150 0,-136 -10,-150" fill="#B0322A" stroke={C.ink} strokeWidth={3} />
    <path d="M -26 -240 L 0 -120 L 26 -240" fill="none" stroke={C.ink} strokeWidth={4} />
    <rect x={-66} y={-170} width={30} height={20} rx={3} fill="#E8B83A" stroke={C.ink} strokeWidth={2} />
    {[-90, -50].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#2a2a30" />)}
  </g>
);

// Tablier vert de caissier sur t-shirt
const Tablier: React.FC = () => (
  <g>
    <Uni c="#C0302A" />
    <path d="M -56 -200 L 56 -200 L 66 20 L -66 20 Z" fill="#2E8A4A" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-30} y={-120} width={60} height={34} rx={4} fill="#26743e" stroke={C.ink} strokeWidth={3} />
    <rect x={-40} y={-190} width={44} height={16} rx={3} fill="#F4F1EA" />
  </g>
);

// ---- coiffures et visages (repère de tête, rayon 100)
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={C.ink} strokeWidth={5} />;
const Raie = (c: string) => (
  <path d="M -100 -10 Q -104 -106 0 -110 Q 104 -106 100 -10 Q 92 -60 40 -70 Q 10 -90 -20 -66 Q -70 -70 -100 -10 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
);
const Bandeau = (c: string, hair: string) => (
  <g>
    <path d="M -98 -30 Q -100 -108 0 -112 Q 100 -108 98 -30 Q 60 -64 0 -62 Q -60 -64 -98 -30 Z" fill={hair} stroke={C.ink} strokeWidth={5} />
    <path d="M -102 -46 Q 0 -78 102 -46 L 100 -20 Q 0 -52 -100 -20 Z" fill={c} stroke={C.ink} strokeWidth={4} />
  </g>
);
const Couronne = (c: string) => (
  <path d="M -100 -10 Q -112 40 -96 70 Q -104 -40 -80 -60 M 100 -10 Q 112 40 96 70 Q 104 -40 80 -60" fill={c} stroke={C.ink} strokeWidth={5} />
);
const Casquette = (c: string) => (
  <g>
    <path d="M -98 -36 Q -100 -118 0 -120 Q 100 -118 98 -36 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <path d="M -98 -40 Q -150 -40 -160 -24 Q -120 -18 -90 -26 Z" fill={c} stroke={C.ink} strokeWidth={4} />
  </g>
);
// Lunettes recalées sur les yeux v2 (±26)
const Lunettes = (
  <g fill="rgba(255,255,255,0.12)" stroke="#241726" strokeWidth={5}>
    <circle cx={-27} cy={0} r={19} /><circle cx={27} cy={0} r={19} /><line x1={-8} y1={-2} x2={8} y2={-2} fill="none" />
  </g>
);
const Moustache = (c: string, w = 30) => <path d={`M ${-w} 30 Q ${-w / 2} 16 0 25 Q ${w / 2} 16 ${w} 30 Q ${w / 2} 36 0 31 Q ${-w / 2} 36 ${-w} 30 Z`} fill={c} stroke="#241726" strokeWidth={3} />;

const LOOKS2D: Record<string, BeanLook> = {
  // Mohan : pull moutarde sur chemise bleue, cheveux noirs, lunettes rondes, moustache
  mohan: { body: '#D8A030', outfit: <PullCol c="#D8A030" shirt="#8EB4E0" />, hair: Raie('#1E1A1E'), face: <g>{Lunettes}{Moustache('#1E1A1E')}</g> },
  // son partenaire de squash : polo blanc à bande bleue, serviette orange, bandeau
  ami: { body: '#F4F1EA', outfit: <Sport />, hair: Bandeau('#2E7AC0', '#8A5A2A') },
  // le chef de la sécurité de la loterie : costume gris, couronne de cheveux gris, moustache
  chef: { body: '#5A5E68', outfit: <Costume />, hair: Couronne('#A8A49C'), face: Moustache('#8A8680', 36) },
  // le caissier du dépanneur : tablier vert, casquette rouge
  caissier: { body: '#2E8A4A', outfit: <Tablier />, hair: Casquette('#C0302A') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);

// Cheveux courts gardés pour un figurant éventuel
export const COURT = Court;
