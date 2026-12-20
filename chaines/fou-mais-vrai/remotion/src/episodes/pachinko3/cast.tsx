import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 6 (le pachinko et le système des trois boutiques).
// Repère de la tenue : celui de l'ancienne robe (x ∈ ±80, y de -240 à 20) ; tête de rayon 100.
// Kenji, l'employée, l'agent, les yakuzas et les joueurs sont fictifs ; M. Mizushima a existé, mais on ne
// connaît pas son visage : silhouette générique d'ancien policier des années 1960 (costume, chapeau).

const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Blouson ouvert sur un tee-shirt
const Blouson: React.FC<{ c: string; tee: string }> = ({ c, tee }) => (
  <g>
    <Uni c={c} />
    <rect x={-22} y={-236} width={44} height={256} fill={tee} />
    <path d="M -22 -236 L -22 20 M 22 -236 L 22 20" stroke={C.ink} strokeWidth={4} />
    <rect x={-80} y={-6} width={160} height={26} fill="#2a2a2a" opacity={0.35} />
    <rect x={-66} y={-120} width={30} height={34} rx={4} fill="none" stroke={C.ink} strokeWidth={3} />
  </g>
);

// Costume avec chemise et cravate
const Costume: React.FC<{ c: string; tie: string; shirt?: string }> = ({ c, tie, shirt = '#F4F1EA' }) => (
  <g>
    <Uni c={c} />
    <polygon points="-30,-236 0,-150 30,-236" fill={shirt} stroke={C.ink} strokeWidth={4} />
    <polygon points="-8,-226 8,-226 6,-168 0,-152 -6,-168" fill={tie} stroke={C.ink} strokeWidth={4} />
    <path d="M -30 -236 L -6 -110 M 30 -236 L 6 -110" stroke={C.ink} strokeWidth={4} fill="none" />
    {[-90, -50].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#1a1a1a" />)}
  </g>
);

// Gilet d'employée de salle, chemise blanche et nœud
const Uniforme: React.FC = () => (
  <g>
    <rect x={-80} y={-240} width={160} height={260} fill="#F4F1EA" />
    <path d="M -80 -236 L -18 -150 L -18 20 L -80 20 Z M 80 -236 L 18 -150 L 18 20 L 80 20 Z" fill="#C3202A" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -24 -226 L -2 -214 L -24 -202 Z M 24 -226 L 2 -214 L 24 -202 Z" fill="#1E1A1A" stroke={C.ink} strokeWidth={3} />
    <rect x={30} y={-150} width={40} height={20} rx={3} fill="#F5D33A" stroke={C.ink} strokeWidth={3} />
  </g>
);

// Uniforme de police japonais (bleu marine, insigne)
const Police: React.FC = () => (
  <g>
    <Uni c="#1F2E4E" />
    <polygon points="-26,-236 0,-180 26,-236" fill="#BFD0E6" stroke={C.ink} strokeWidth={4} />
    <polygon points="-6,-226 6,-226 5,-186 0,-178 -5,-186" fill="#1a1a1a" />
    <path d="M -46 -150 l 10 -8 l 10 8 l -4 12 l -12 0 Z" fill="#E7C04A" stroke={C.ink} strokeWidth={3} />
    <rect x={-80} y={-20} width={160} height={14} fill="#111" />
    {[-120, -70].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#E7C04A" />)}
  </g>
);

// Chemise hawaïenne criarde (yakuza)
const Hawai: React.FC = () => (
  <g>
    <Uni c="#C8402A" />
    {[[-50, -200], [30, -190], [-20, -130], [50, -110], [-56, -70], [10, -50], [-30, -10], [56, -20]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-9} rx={6} ry={10} fill="#F5D33A" transform={`rotate(${a})`} />)}
        <circle r={4} fill="#fff" />
      </g>
    ))}
    <polygon points="-34,-236 0,-196 34,-236" fill="#E8C9A0" stroke={C.ink} strokeWidth={4} />
    <path d="M -10 -210 Q 0 -196 10 -210" stroke="#E7C04A" strokeWidth={5} fill="none" />
  </g>
);

// Kimono noir de deuil, ceinture claire
const Kimono: React.FC = () => (
  <g>
    <Uni c="#26222A" />
    <path d="M -40 -236 L 20 -120 M 40 -236 L -10 -170" stroke="#EDE6D6" strokeWidth={10} fill="none" />
    <rect x={-80} y={-110} width={160} height={36} fill="#9C8A6A" stroke={C.ink} strokeWidth={3} />
  </g>
);

// Gilet de laine sur chemise
const Cardigan: React.FC = () => (
  <g>
    <Uni c="#6E7A4A" />
    <polygon points="-24,-236 0,-170 24,-236" fill="#E8E2D2" stroke={C.ink} strokeWidth={4} />
    <line x1={0} y1={-170} x2={0} y2={20} stroke={C.ink} strokeWidth={4} />
    {[-140, -100, -60, -20].map((y) => <circle key={y} cx={-10} cy={y} r={5} fill="#3a2a1a" />)}
  </g>
);

// Lunettes noires
const Noires = (
  <g>
    <path d="M -64 -24 L -10 -24 Q -12 8 -38 8 Q -62 8 -64 -24 Z M 10 -24 L 64 -24 Q 62 8 38 8 Q 12 8 10 -24 Z" fill="#111" stroke={C.ink} strokeWidth={4} />
    <line x1={-10} y1={-20} x2={10} y2={-20} stroke="#111" strokeWidth={5} />
    <path d="M -54 -16 L -40 -16" stroke="#6a7a8a" strokeWidth={4} />
  </g>
);
const Rondes = (
  <g fill="none" stroke={C.ink} strokeWidth={5}>
    <circle cx={-32} cy={-6} r={22} /><circle cx={32} cy={-6} r={22} /><line x1={-10} y1={-8} x2={10} y2={-8} />
  </g>
);

const LOOKS2D: Record<string, BeanLook> = {
  // Kenji : cheveux en épis, blouson vert sur tee-shirt blanc
  kenji: {
    body: '#3E7A52',
    outfit: <Blouson c="#3E7A52" tee="#F4F1EA" />,
    hair: <path d="M -100 -18 Q -110 -60 -86 -84 L -96 -112 L -60 -98 L -50 -128 L -20 -104 L 0 -134 L 22 -104 L 52 -126 L 60 -96 L 96 -110 L 88 -80 Q 112 -56 100 -18 Q 70 -66 0 -66 Q -70 -66 -100 -18 Z" fill="#1E1A1A" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />,
  },
  // Employée de la salle : carré court, gilet rouge
  employee: {
    body: '#C3202A',
    outfit: <Uniforme />,
    hairBack: <path d="M -106 -10 Q -112 50 -96 70 L 96 70 Q 112 50 106 -10 Z" fill="#3A2216" stroke={C.ink} strokeWidth={5} />,
    hair: <path d="M -102 -14 Q -100 -108 0 -108 Q 100 -108 102 -14 Q 60 -54 30 -60 L 0 -40 L -40 -62 Q -80 -50 -102 -14 Z" fill="#3A2216" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />,
  },
  // Agent de police : casquette
  agent: {
    body: '#1F2E4E',
    outfit: <Police />,
    hair: (
      <g>
        <path d="M -96 -40 Q -96 -124 0 -126 Q 96 -124 96 -40 Z" fill="#1F2E4E" stroke={C.ink} strokeWidth={5} />
        <path d="M -104 -40 Q 0 -54 104 -40 Q 110 -24 70 -18 Q 0 -30 -70 -18 Q -110 -24 -104 -40 Z" fill="#111" stroke={C.ink} strokeWidth={4} />
        <path d="M -12 -96 l 12 -10 l 12 10 l -4 14 l -16 0 Z" fill="#E7C04A" stroke={C.ink} strokeWidth={3} />
      </g>
    ),
  },
  // Yakuzas : permanente frisée ou crâne ras, lunettes noires
  yakuza: {
    body: '#C8402A',
    outfit: <Hawai />,
    hair: (
      <g fill="#1a1a1a" stroke={C.ink} strokeWidth={3}>
        <path d="M -98 -20 Q -104 -110 0 -112 Q 104 -110 98 -20 Q 60 -60 0 -62 Q -60 -60 -98 -20 Z" />
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-84 + i * 13} cy={-70 - Math.sin(i * 1.3) * 22 - (i % 2) * 14} r={13} />)}
      </g>
    ),
    face: Noires,
  },
  yakuza2: {
    body: '#1E1E24',
    outfit: <Costume c="#1E1E24" tie="#C8A24A" shirt="#8A2A3A" />,
    hair: <path d="M -98 -30 Q -98 -106 0 -108 Q 98 -106 98 -30 Q 50 -80 0 -80 Q -50 -80 -98 -30 Z" fill="#5a5048" stroke={C.ink} strokeWidth={4} />,
    face: <g>{Noires}<path d="M -40 34 L -20 50" stroke="#8a2a2a" strokeWidth={5} /></g>,
  },
  // M. Mizushima, ancien policier d'Osaka (1961) : costume gris, chapeau mou, lunettes rondes
  mizushima: {
    body: '#5A5E66',
    outfit: <Costume c="#5A5E66" tie="#7A2A22" />,
    hair: (
      <g>
        <path d="M -98 -24 Q -98 -70 -60 -80 L 60 -80 Q 98 -70 98 -24 Z" fill="#2a2a2a" stroke={C.ink} strokeWidth={4} />
        <path d="M -128 -50 Q 0 -78 128 -50 Q 132 -36 100 -34 Q 0 -54 -100 -34 Q -132 -36 -128 -50 Z" fill="#4A3A2C" stroke={C.ink} strokeWidth={5} />
        <path d="M -78 -60 Q -82 -140 0 -142 Q 82 -140 78 -60 Z" fill="#4A3A2C" stroke={C.ink} strokeWidth={5} />
        <path d="M -78 -76 Q 0 -90 78 -76 L 78 -62 Q 0 -76 -78 -62 Z" fill="#1E1A1A" />
      </g>
    ),
    face: Rondes,
  },
  // Veuve des années 1960 : chignon gris, kimono de deuil
  veuve: {
    body: '#26222A',
    outfit: <Kimono />,
    hairBack: <circle cx={0} cy={-104} r={40} fill="#9A948C" stroke={C.ink} strokeWidth={5} />,
    hair: <path d="M -100 -14 Q -100 -108 0 -110 Q 100 -108 100 -14 Q 70 -76 0 -74 Q -70 -76 -100 -14 Z" fill="#9A948C" stroke={C.ink} strokeWidth={5} />,
  },
  // Employé de l'association, en fauteuil roulant
  associe: {
    body: '#6E7A4A',
    outfit: <Cardigan />,
    hair: <path d="M -98 -26 Q -100 -104 0 -106 Q 100 -104 98 -26 Q 40 -78 -30 -66 Q -70 -58 -98 -26 Z" fill="#3A3028" stroke={C.ink} strokeWidth={5} />,
    face: Rondes,
  },
  // Fonctionnaire (2015) : costume bleu, raie sur le côté
  fonctionnaire: {
    body: '#22304A',
    outfit: <Costume c="#22304A" tie="#3A6AA8" />,
    hair: <path d="M -98 -22 Q -104 -110 -10 -110 Q 96 -108 98 -22 Q 80 -78 -20 -74 L -36 -90 Q -70 -70 -98 -22 Z" fill="#1E1A1A" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />,
    face: Rondes,
  },
  // Joueurs de la salle
  joueur: { body: '#5A6FB0', outfit: <Blouson c="#5A6FB0" tee="#E8C14A" />, hair: <path d="M -98 -24 Q -100 -104 0 -106 Q 100 -104 98 -24 Q 60 -70 0 -70 Q -60 -70 -98 -24 Z" fill="#4A2E1E" stroke={C.ink} strokeWidth={5} /> },
  joueuse: { body: '#B0508A', outfit: <Uni c="#B0508A" />, hairBack: <path d="M -104 -10 Q -112 70 -84 100 L 84 100 Q 112 70 104 -10 Z" fill="#7A4A2A" stroke={C.ink} strokeWidth={5} />, hair: <path d="M -100 -20 Q -96 -106 0 -108 Q 96 -106 100 -20 Q 60 -70 -10 -72 Q -60 -64 -100 -20 Z" fill="#7A4A2A" stroke={C.ink} strokeWidth={5} /> },
  salarie: { body: '#2E3440', outfit: <Costume c="#2E3440" tie="#B03A2E" />, hair: <path d="M -98 -26 Q -100 -104 0 -106 Q 100 -104 98 -26 Q 50 -60 -20 -66 Q -70 -56 -98 -26 Z" fill="#2a2a2a" stroke={C.ink} strokeWidth={5} />, face: Rondes },
  papi: { body: '#8A6A4A', outfit: <Cardigan />, hair: <path d="M -100 -10 Q -104 -50 -80 -60 Q -60 -40 -96 -6 Z M 100 -10 Q 104 -50 80 -60 Q 60 -40 96 -6 Z" fill="#D8D2C8" stroke={C.ink} strokeWidth={4} /> },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon' as const }]),
);
