import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 7 (la cloche des tombes : cercueils de sécurité et « sauvé par le gong »).
// Repère de la tenue : celui de l'ancienne robe (x ∈ ±80, y de -240 à 20) ; tête de rayon 100.
// Gutsmuth, Taberger, Vester et le comte ont existé, mais on ne connaît pas leur visage : silhouettes
// génériques d'époque. Edgar Poe : ses signes connus (moustache, cheveux noirs ondulés, costume noir).
// Fossoyeur, badauds, gardien, défunt, médecins, boxeurs, arbitre : personnages fictifs.

const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Redingote ouverte sur gilet et cravate (XIXe siècle)
const Redingote: React.FC<{ c: string; vest: string; tie?: string; shirt?: string }> = ({ c, vest, tie = '#1E1A1A', shirt = '#F4F1EA' }) => (
  <g>
    <Uni c={c} />
    <path d="M -34 -236 L -20 20 L 20 20 L 34 -236 Z" fill={vest} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <polygon points="-24,-236 0,-200 24,-236" fill={shirt} stroke={C.ink} strokeWidth={4} />
    <path d="M -24 -226 Q 0 -206 24 -226 L 14 -196 Q 0 -190 -14 -196 Z" fill={tie} stroke={C.ink} strokeWidth={3} />
    <path d="M -34 -236 L -46 -150 L -22 -120 M 34 -236 L 46 -150 L 22 -120" stroke={C.ink} strokeWidth={4} fill="none" />
    {[-150, -100, -50].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#C9A060" stroke={C.ink} strokeWidth={2} />)}
  </g>
);

// Chemise de nuit blanche, plis
const ChemiseNuit: React.FC = () => (
  <g>
    <Uni c="#EEEAE0" />
    <path d="M -40 -200 L -46 20 M 0 -190 L 0 20 M 40 -200 L 46 20" stroke="#C8C2B4" strokeWidth={5} />
    <path d="M -24 -236 Q 0 -214 24 -236" stroke={C.ink} strokeWidth={4} fill="none" />
  </g>
);

// Gilet de travail, manches retroussées, bretelles
const Ouvrier: React.FC<{ shirt: string; vest: string }> = ({ shirt, vest }) => (
  <g>
    <Uni c={shirt} />
    <path d="M -76 -236 L -30 -236 L -30 20 L -76 20 Z M 76 -236 L 30 -236 L 30 20 L 76 20 Z" fill={vest} stroke={C.ink} strokeWidth={4} />
    <rect x={-80} y={-30} width={160} height={16} fill="#3A2A1A" />
    <rect x={-10} y={-34} width={20} height={24} fill="#B8963A" stroke={C.ink} strokeWidth={3} />
  </g>
);

// Long manteau de gardien, col relevé, boutons de cuivre
const Manteau: React.FC = () => (
  <g>
    <Uni c="#33405A" />
    <path d="M -50 -240 L -20 -196 L 20 -196 L 50 -240 Z" fill="#26304A" stroke={C.ink} strokeWidth={4} />
    <line x1={0} y1={-196} x2={0} y2={20} stroke={C.ink} strokeWidth={4} />
    {[-170, -120, -70, -20].map((y) => <circle key={y} cx={-14} cy={y} r={6} fill="#D8A84A" stroke={C.ink} strokeWidth={2} />)}
    <rect x={-80} y={-110} width={160} height={14} fill="#1E1A1A" />
  </g>
);

// Robe à col blanc (badaude, 1822)
const Robe: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -46 -236 Q 0 -196 46 -236 L 40 -222 Q 0 -186 -40 -222 Z" fill="#F4F1EA" stroke={C.ink} strokeWidth={3} />
    <rect x={-80} y={-150} width={160} height={14} fill="#F4F1EA" opacity={0.7} />
  </g>
);

// Uniforme de cour : tunique blanche, écharpe bleue en travers, épaulettes dorées (le comte)
const Cour: React.FC = () => (
  <g>
    <Uni c="#ECE8DE" />
    <path d="M -80 -236 L 80 -20 L 80 20 L 50 20 L -80 -170 Z" fill="#3A6AB8" stroke={C.ink} strokeWidth={4} />
    <rect x={-84} y={-244} width={40} height={18} rx={6} fill="#E7C04A" stroke={C.ink} strokeWidth={3} />
    <rect x={44} y={-244} width={40} height={18} rx={6} fill="#E7C04A" stroke={C.ink} strokeWidth={3} />
    <path d="M -46 -150 l 10 -12 l 10 12 l -10 12 Z" fill="#E7C04A" stroke={C.ink} strokeWidth={3} />
  </g>
);

// Boxeur des années 1890 : torse nu, collant long, ceinture
const Boxe: React.FC<{ tights: string; belt: string }> = ({ tights, belt }) => (
  <g>
    <rect x={-80} y={-240} width={160} height={150} fill="#F2D2B8" />
    <path d="M -30 -200 Q -16 -190 -4 -200 M 4 -200 Q 16 -190 30 -200" stroke="#C49A82" strokeWidth={4} fill="none" />
    <rect x={-80} y={-90} width={160} height={110} fill={tights} />
    <rect x={-80} y={-100} width={160} height={22} fill={belt} stroke={C.ink} strokeWidth={3} />
  </g>
);

// Chemise blanche et nœud papillon (arbitre)
const Arbitre: React.FC = () => (
  <g>
    <Uni c="#F4F1EA" />
    <path d="M -26 -222 L -2 -212 L -26 -200 Z M 26 -222 L 2 -212 L 26 -200 Z" fill="#1E1A1A" stroke={C.ink} strokeWidth={3} />
    <path d="M -50 -236 L -50 20 M 50 -236 L 50 20" stroke="#3A2A1A" strokeWidth={8} />
    {[-160, -110, -60].map((y) => <circle key={y} cx={0} cy={y} r={4} fill="#1a1a1a" />)}
  </g>
);

// ---- coiffures et visages
const Haut = (c = '#1E1A1A', band = '#3A2A1A') => (
  <g>
    <path d="M -98 -26 Q -98 -76 -50 -84 L 50 -84 Q 98 -76 98 -26 Z" fill="#2a2a2a" stroke={C.ink} strokeWidth={4} />
    <path d="M -122 -52 Q 0 -80 122 -52 Q 126 -38 96 -36 Q 0 -56 -96 -36 Q -126 -38 -122 -52 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <path d="M -70 -62 L -78 -190 Q 0 -200 78 -190 L 70 -62 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -72 -84 L 72 -84 L 72 -66 L -72 -66 Z" fill={band} />
  </g>
);
const Favoris = (c: string) => <path d="M -100 -10 Q -104 40 -80 70 Q -70 30 -78 -10 Z M 100 -10 Q 104 40 80 70 Q 70 30 78 -10 Z" fill={c} stroke={C.ink} strokeWidth={4} />;
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 36 0 30 Q ${-w / 2} 36 ${-w} 30 Z`} fill={c} stroke={C.ink} strokeWidth={3} />;
const Guidon = (c: string) => <path d="M -60 18 Q -50 34 -30 28 Q -10 18 0 26 Q 10 18 30 28 Q 50 34 60 18 Q 56 40 30 38 Q 10 34 0 32 Q -10 34 -30 38 Q -56 40 -60 18 Z" fill={c} stroke={C.ink} strokeWidth={3} />;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={C.ink} strokeWidth={4} />;
const Rondes = (
  <g fill="none" stroke={C.ink} strokeWidth={5}>
    <circle cx={-32} cy={-6} r={22} /><circle cx={32} cy={-6} r={22} /><line x1={-10} y1={-8} x2={10} y2={-8} />
  </g>
);
const Monocle = <g><circle cx={32} cy={-6} r={24} fill="none" stroke="#C99A3A" strokeWidth={5} /><path d="M 54 4 Q 70 40 60 90" stroke="#C99A3A" strokeWidth={3} fill="none" /></g>;
const Bonnet = (c: string) => (
  <g>
    <path d="M -100 -20 Q -96 -110 10 -108 Q 90 -104 120 -40 Q 140 10 150 40 Q 120 30 100 -10 Q 60 -60 -100 -20 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={150} cy={44} r={16} fill={c} stroke={C.ink} strokeWidth={4} />
  </g>
);
const Casquette = (c: string) => (
  <g>
    <path d="M -96 -40 Q -96 -120 0 -122 Q 96 -120 96 -40 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <path d="M -104 -40 Q 0 -56 110 -40 Q 120 -24 76 -20 Q 0 -32 -76 -20 Q -112 -24 -104 -40 Z" fill="#1a1a1a" stroke={C.ink} strokeWidth={4} />
  </g>
);
const Calot = (c: string) => <path d="M -94 -40 Q -96 -100 0 -104 Q 96 -100 94 -40 Q 50 -60 0 -60 Q -50 -60 -94 -40 Z" fill={c} stroke={C.ink} strokeWidth={5} />;
const Raie = (c: string) => <path d="M -98 -22 Q -104 -110 -10 -110 Q 96 -108 98 -22 Q 80 -78 -20 -74 L -36 -90 Q -70 -70 -98 -22 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;

const LOOKS2D: Record<string, BeanLook> = {
  // Dr Gutsmuth (1822) : redingote verte, favoris, cheveux châtains en coup de vent
  gutsmuth: {
    body: '#3E5A44',
    outfit: <Redingote c="#3E5A44" vest="#C9A060" tie="#F4F1EA" />,
    hair: <g>{Favoris('#6A4428')}<path d="M -100 -18 Q -110 -96 -20 -110 Q 60 -122 100 -60 Q 104 -40 100 -18 Q 70 -70 20 -66 Q 30 -84 0 -80 Q -40 -64 -100 -18 Z" fill="#6A4428" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" /></g>,
  },
  // Fossoyeur : gilet, bretelles, casquette, barbe de trois jours
  fossoyeur: {
    body: '#8A6A44',
    outfit: <Ouvrier shirt="#D8CDB4" vest="#5A4630" />,
    hair: Casquette('#5A4A3A'),
    face: <path d="M -60 30 Q -50 70 0 76 Q 50 70 60 30" fill="none" stroke="#9A8A7A" strokeWidth={10} strokeDasharray="3 8" />,
  },
  // Badauds de 1822 : dame au bonnet, monsieur au haut-de-forme
  badaude: {
    body: '#7A4A7A',
    outfit: <Robe c="#7A4A7A" />,
    hair: <g><path d="M -108 0 Q -116 -116 0 -120 Q 116 -116 108 0 Q 100 -60 0 -70 Q -100 -60 -108 0 Z" fill="#F0E6CC" stroke={C.ink} strokeWidth={5} /><path d="M -100 10 Q -90 40 -60 50" stroke="#B0322A" strokeWidth={8} fill="none" /></g>,
  },
  badaud: {
    body: '#4A5470',
    outfit: <Redingote c="#4A5470" vest="#B8B0A0" />,
    hair: Haut('#2A2420'),
    face: Moustache('#5A3A22'),
  },
  // Le défunt (plutôt : le pas-tout-à-fait-défunt) : chemise et bonnet de nuit
  dormeur: {
    body: '#EEEAE0',
    outfit: <ChemiseNuit />,
    hair: Bonnet('#E8E2D2'),
  },
  // Gardien de nuit du cimetière : long manteau, casquette, grosse moustache
  gardien: {
    body: '#33405A',
    outfit: <Manteau />,
    hair: Casquette('#26304A'),
    face: Moustache('#8A8278', 50),
  },
  // Edgar Poe : cheveux noirs ondulés, moustache, costume noir et lavallière
  poe: {
    body: '#1E1C1E',
    outfit: <Redingote c="#1E1C1E" vest="#2E2A2E" tie="#1a1a1a" />,
    hair: <path d="M -100 -14 Q -116 -60 -84 -96 Q -50 -122 0 -112 Q 60 -122 90 -90 Q 116 -60 100 -14 Q 96 -50 70 -62 Q 50 -76 20 -70 Q -10 -86 -40 -70 Q -80 -60 -100 -14 Z" fill="#1a1614" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />,
    face: Moustache('#1a1614', 44),
  },
  // Dr Taberger (1829) : cheveux gris en couronne, lunettes rondes, redingote brune
  taberger: {
    body: '#6A4A30',
    outfit: <Redingote c="#6A4A30" vest="#E8DCC0" />,
    hair: <path d="M -100 -10 Q -110 -60 -80 -76 Q -66 -50 -60 -40 Q -60 -70 -30 -80 L -24 -56 Q 0 -90 30 -80 Q 34 -66 30 -56 Q 60 -70 80 -76 Q 110 -60 100 -10 Q 80 -40 60 -36 Q 0 -50 -60 -36 Q -80 -40 -100 -10 Z" fill="#CFC8BC" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />,
    face: Rondes,
  },
  // Franz Vester (1868) : haut-de-forme, grande barbe
  vester: {
    body: '#2E3A4E',
    outfit: <Redingote c="#2E3A4E" vest="#8A2A2A" />,
    hair: Haut('#1E1A1A', '#7A2A22'),
    face: Barbe('#4A3020'),
  },
  // Le comte au service du tsar (1897) : tunique de cour, écharpe, moustache en guidon, monocle
  comte: {
    body: '#ECE8DE',
    outfit: <Cour />,
    hair: Raie('#3A2A20'),
    face: <g>{Guidon('#3A2A20')}{Monocle}</g>,
  },
  // Médecins de 1897 : redingote noire, barbe, chapeau
  medecin: { body: '#22222A', outfit: <Redingote c="#22222A" vest="#3A3A44" />, hair: Haut('#1a1a1a'), face: Barbe('#8A8278') },
  medecin2: { body: '#3A3028', outfit: <Redingote c="#3A3028" vest="#6A5A44" />, hair: Raie('#B8B0A0'), face: <g>{Rondes}{Moustache('#B8B0A0', 46)}</g> },
  medecin3: { body: '#2A3A3A', outfit: <Redingote c="#2A3A3A" vest="#A89A7A" />, hair: Calot('#5A3A22'), face: Barbe('#5A3A22') },
  // Boxeurs de 1893 (fictifs) : moustache en guidon, collant long
  boxeur: { body: '#F2D2B8', outfit: <Boxe tights="#1E1A1A" belt="#C3202A" />, hair: Raie('#3A2416'), face: Guidon('#3A2416') },
  rival: { body: '#F2D2B8', outfit: <Boxe tights="#F4F1EA" belt="#2E5AA8" />, hair: <path d="M -98 -30 Q -98 -96 0 -98 Q 98 -96 98 -30 Q 50 -70 0 -70 Q -50 -70 -98 -30 Z" fill="#8A5A2A" stroke={C.ink} strokeWidth={4} />, face: Moustache('#8A5A2A', 46) },
  arbitre: { body: '#F4F1EA', outfit: <Arbitre />, hair: Raie('#2A2420'), face: Moustache('#2A2420') },
  chrono: { body: '#4A3A30', outfit: <Redingote c="#4A3A30" vest="#C9A060" />, hair: Calot('#2A2A2A'), face: Rondes },
  spectateur: { body: '#3A3440', outfit: <Redingote c="#3A3440" vest="#7A6A5A" />, hair: Haut('#2a2a2a'), face: Moustache('#3A2A1A') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon' as const }]),
);
