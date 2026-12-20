import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 12 (pourquoi on ne sait pas choisir un nombre au hasard).
// Repère de la tenue : x ∈ ±80, y de -240 à 20 ; tête de rayon 100.
// Hugo, la foraine, les sondés, les étudiants, l'enquêteur et la juge sont des personnages d'illustration.
// Theodore Hill et le chercheur de Yale : silhouettes génériques (pull et barbe, veste de velours),
// sans chercher la ressemblance. Le fraudeur de l'Arizona : costume gris générique.

const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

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

// Veste de forain : rouge à brandebourgs dorés
const Forain: React.FC = () => (
  <g>
    <Uni c="#B0222A" />
    <polygon points="-26,-236 0,-186 26,-236" fill="#F4F1EA" stroke={C.ink} strokeWidth={4} />
    <path d="M -22 -226 L -2 -216 L -22 -204 Z M 22 -226 L 2 -216 L 22 -204 Z" fill="#1a1a1a" />
    {[-160, -120, -80, -40].map((y) => (
      <g key={y}>
        <line x1={-44} y1={y} x2={44} y2={y} stroke="#E8B83A" strokeWidth={6} />
        <circle cx={-44} cy={y} r={7} fill="#E8B83A" stroke={C.ink} strokeWidth={2} />
        <circle cx={44} cy={y} r={7} fill="#E8B83A" stroke={C.ink} strokeWidth={2} />
      </g>
    ))}
    <rect x={-80} y={-12} width={160} height={14} fill="#1a1a1a" />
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

// Veste de velours côtelé à coudières (années 1970)
const Velours: React.FC = () => (
  <g>
    <Veste c="#8A5A2E" shirt="#E8D8A8" tie="#C08A2A" />
    {[-64, -56, 56, 64].map((x) => <line key={x} x1={x} y1={-230} x2={x} y2={10} stroke="rgba(0,0,0,0.18)" strokeWidth={3} />)}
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

// T-shirt à bande
const Tee: React.FC<{ c: string; band: string }> = ({ c, band }) => (
  <g>
    <Uni c={c} />
    <rect x={-80} y={-150} width={160} height={30} fill={band} />
    <path d="M -30 -236 Q 0 -214 30 -236" stroke="rgba(0,0,0,0.3)" strokeWidth={6} fill="none" />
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

// ---- coiffures et visages
const Epis = (c: string) => (
  <path d="M -100 -10 Q -104 -90 -60 -104 L -70 -140 L -30 -112 L -20 -152 L 8 -114 L 30 -150 L 40 -110 L 84 -128 L 72 -88 Q 104 -60 100 -10 Q 86 -64 40 -66 Q 0 -74 -50 -62 Q -88 -50 -100 -10 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
);
const HautDeForme = (
  <g>
    <rect x={-62} y={-250} width={124} height={150} rx={6} fill="#1a1a1e" stroke={C.ink} strokeWidth={5} />
    <rect x={-62} y={-134} width={124} height={22} fill="#B0222A" />
    <ellipse cx={0} cy={-100} rx={110} ry={20} fill="#1a1a1e" stroke={C.ink} strokeWidth={5} />
  </g>
);
const Chignon = (c: string) => (
  <g fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round">
    <path d="M -102 30 Q -110 -100 0 -106 Q 110 -100 102 30 Q 92 -40 60 -56 Q 0 -70 -60 -56 Q -92 -40 -102 30 Z" />
  </g>
);
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={C.ink} strokeWidth={5} />;
const Raie = (c: string) => <path d="M -100 -10 Q -106 -104 -10 -110 Q 96 -108 100 -10 Q 90 -70 40 -76 L -10 -96 L -24 -72 Q -80 -62 -100 -10 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Boucles = (c: string) => (
  <g fill={c} stroke={C.ink} strokeWidth={5}>
    {[[-84, -40], [-70, -80], [-36, -104], [0, -112], [36, -104], [70, -80], [84, -40]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30} />)}
  </g>
);
const QueueCheval = (c: string) => <path d="M 70 -80 Q 140 -60 130 40 Q 120 90 96 100 Q 110 30 74 -30 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Frange = (c: string) => <path d="M -102 -10 Q -108 -108 0 -110 Q 108 -108 102 -10 Q 90 -60 50 -62 Q 0 -70 -40 -58 Q -80 -50 -102 -10 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
const Carre = (c: string) => <path d="M -106 50 Q -118 -110 0 -112 Q 118 -110 106 50 Q 94 -30 64 -56 Q 0 -72 -64 -56 Q -94 -30 -106 50 Z" fill={c} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />;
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
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 36 0 30 Q ${-w / 2} 36 ${-w} 30 Z`} fill={c} stroke={C.ink} strokeWidth={3} />;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={C.ink} strokeWidth={4} />;
const Casquette = (c: string) => (
  <g>
    <path d="M -98 -36 Q -100 -118 0 -120 Q 100 -118 98 -36 Z" fill={c} stroke={C.ink} strokeWidth={5} />
    <path d="M -104 -40 Q 0 -60 112 -42 Q 124 -22 78 -20 Q 0 -32 -76 -22 Q -112 -24 -104 -40 Z" fill={c} stroke={C.ink} strokeWidth={4} />
  </g>
);

const LOOKS2D: Record<string, BeanLook> = {
  // Hugo : sweat vert à capuche, cheveux en épis — sûr de lui
  hugo: { body: '#3A9A5A', outfit: <Sweat c="#3A9A5A" dark="#2A7A44" />, hair: Epis('#5A3418') },
  // la foraine : veste rouge à brandebourgs, haut-de-forme, chignon
  foraine: { body: '#B0222A', outfit: <Forain />, hairBack: Chignon('#2A1A12'), hair: HautDeForme, face: <g><circle cx={-98} cy={20} r={10} fill="#E8B83A" stroke={C.ink} strokeWidth={3} /><circle cx={98} cy={20} r={10} fill="#E8B83A" stroke={C.ink} strokeWidth={3} /></g> },
  // le chercheur de Yale (1976) : veste de velours, favoris, moustache, lunettes
  chercheur: { body: '#8A5A2E', outfit: <Velours />, hair: <g>{Raie('#6A4020')}{Tempes('#6A4020')}</g>, face: <g>{Lunettes}{Moustache('#6A4020', 42)}</g> },
  // les sondés et les étudiants (figurants)
  sonde1: { body: '#C86A2A', outfit: <Tee c="#C86A2A" band="#F4F1EA" />, hairBack: QueueCheval('#C9A040'), hair: Frange('#C9A040') },
  sonde2: { body: '#5A6AB0', outfit: <Pull c="#5A6AB0" />, hair: Boucles('#2A1A10') },
  sonde3: { body: '#8A3A6A', outfit: <Tee c="#8A3A6A" band="#E8B83A" />, hair: Court('#1a1a1a') },
  sonde4: { body: '#3A7A8A', outfit: <Pull c="#3A7A8A" col="#E8D8A8" />, hair: Carre('#7A4A22') },
  sonde5: { body: '#C9A040', outfit: <Tee c="#C9A040" band="#2A4A7A" />, hair: Casquette('#2A4A7A') },
  // Theodore Hill : pull bleu, barbe grise, lunettes
  hill: { body: '#2E4A7A', outfit: <Pull c="#2E4A7A" col="#D8E4F0" />, hair: Tempes('#B8B2A8'), face: <g>{Rondes}{Barbe('#B8B2A8')}</g> },
  etudiant1: { body: '#D8542A', outfit: <Sweat c="#D8542A" dark="#A83A1A" />, hair: Raie('#2A1A10') },
  etudiant2: { body: '#6A4AA8', outfit: <Tee c="#6A4AA8" band="#F4F1EA" />, hairBack: QueueCheval('#1a1a1a'), hair: Frange('#1a1a1a') },
  etudiant3: { body: '#2E8A7A', outfit: <Pull c="#2E8A7A" />, hair: Boucles('#C9A040'), face: Lunettes },
  // l'enquêteur anti-fraude
  enqueteur: { body: '#3A3A44', outfit: <Veste c="#3A3A44" tie="#2E6A5A" />, hair: Court('#8A8278'), face: <g>{Lunettes}{Moustache('#8A8278', 36)}</g> },
  // le responsable des finances (Arizona, 1992) : costume gris, cravate rouge
  nelson: { body: '#6A6E78', outfit: <Veste c="#6A6E78" tie="#9A2A22" />, hair: Raie('#3A2A1A') },
  juge: { body: '#1A1A1E', outfit: <Toge />, hair: Carre('#9A9288'), face: Rondes },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon' as const }]),
);
