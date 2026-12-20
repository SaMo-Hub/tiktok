import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 25 (le vol de la Joconde, 1911-1914).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnes réelles (Peruggia, Kafka, Brod, Poggi, Léonard) : silhouettes d'époque, sans chercher la ressemblance.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

const Costume: React.FC<{ c: string; tie: string; vest?: string; chaine?: boolean }> = ({ c, tie, vest, chaine }) => (
  <g>
    <Uni c={c} />
    {vest && <path d="M -30 -236 L -22 -90 L 22 -90 L 30 -236 Z" fill={vest} stroke={INK} strokeWidth={3} />}
    <polygon points="-28,-236 0,-168 28,-236" fill="#F4F1EA" stroke={INK} strokeWidth={4} />
    <polygon points="-8,-232 8,-232 6,-180 0,-166 -6,-180" fill={tie} stroke={INK} strokeWidth={4} />
    <path d="M -30 -236 L -52 -170 L -8 -100 M 30 -236 L 52 -170 L 8 -100" stroke={INK} strokeWidth={4} fill="none" />
    {chaine && <path d="M -18 -130 Q 10 -112 34 -128" stroke="#D8B040" strokeWidth={4} fill="none" />}
    {[-80, -40].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#1a1a1a" />)}
  </g>
);
// Blouse blanche d'ouvrier (boutonnée, poches)
const Blouse: React.FC = () => (
  <g>
    <Uni c="#F2F0EA" />
    <path d="M -26 -238 L 0 -200 L 26 -238" fill="none" stroke={INK} strokeWidth={4} />
    <line x1={0} y1={-200} x2={0} y2={20} stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
    {[-170, -120, -70, -20].map((y) => <circle key={y} cx={8} cy={y} r={5} fill="#C8C4BC" stroke={INK} strokeWidth={2} />)}
    <rect x={-60} y={-90} width={40} height={36} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={4} />
    <rect x={22} y={-90} width={40} height={36} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={4} />
  </g>
);
// Uniforme de gardien / d'agent : vareuse bleu nuit à boutons dorés, ceinturon
const Uniforme: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -20 -238 L 0 -214 L 20 -238" fill="#1a1a2a" stroke={INK} strokeWidth={4} />
    {[-190, -150, -110].map((y) => [-16, 16].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill="#E0C050" stroke={INK} strokeWidth={2} />))}
    <rect x={-80} y={-80} width={160} height={16} fill="#1a1a1a" />
    <rect x={-12} y={-82} width={24} height={20} fill="#E0C050" stroke={INK} strokeWidth={2} />
  </g>
);
// Robe 1910 : corsage clair, jupe longue, ceinture
const Robe: React.FC<{ c: string; haut?: string }> = ({ c, haut = '#F4EEE0' }) => (
  <g>
    <Uni c={c} />
    <path d="M -80 -240 L 80 -240 L 80 -120 L -80 -120 Z" fill={haut} stroke={INK} strokeWidth={4} />
    <rect x={-80} y={-126} width={160} height={14} fill="#2a2a34" />
    <path d="M -24 -238 Q 0 -222 24 -238" fill="none" stroke={INK} strokeWidth={3} />
  </g>
);
// Robe de juge
const RobeJuge: React.FC = () => (
  <g>
    <Uni c="#1E1E24" />
    <path d="M -18 -238 L 0 -200 L 18 -238 Z" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <rect x={-10} y={-206} width={20} height={40} fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <path d="M -80 -170 L -40 -150 L -40 20 M 80 -170 L 40 -150 L 40 20" stroke="#2E2E36" strokeWidth={8} fill="none" />
  </g>
);
// Robe de Léonard (manteau sombre à col de fourrure)
const Manteau: React.FC = () => (
  <g>
    <Uni c="#5A2A2A" />
    <path d="M -80 -240 Q 0 -200 80 -240 L 80 -200 Q 0 -168 -80 -200 Z" fill="#8A6A48" stroke={INK} strokeWidth={4} />
    <line x1={0} y1={-190} x2={0} y2={20} stroke="rgba(0,0,0,0.3)" strokeWidth={6} />
  </g>
);
// T-shirt et sweat d'aujourd'hui
const Sweat: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -36 -238 Q 0 -206 36 -238" fill="none" stroke={INK} strokeWidth={4} />
    <rect x={-50} y={-110} width={100} height={44} rx={10} fill="rgba(0,0,0,0.12)" stroke={INK} strokeWidth={3} />
  </g>
);

// ---- coiffures et chapeaux (repère de tête, rayon 100)
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Plaque = (c: string) => <path d="M -100 -10 Q -104 -112 0 -112 Q 104 -112 100 -10 Q 90 -70 30 -80 L 0 -60 Q -60 -84 -100 -10 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Melon = (c: string) => (
  <g>
    <path d="M -86 -44 Q -90 -150 0 -150 Q 90 -150 86 -44 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -120 -44 Q 0 -64 120 -44 Q 126 -28 92 -28 Q 0 -44 -92 -28 Q -126 -28 -120 -44 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -86 -62 Q 0 -74 86 -62 L 86 -48 Q 0 -60 -86 -48 Z" fill="#3a2a22" />
  </g>
);
const HautDeForme = (c: string) => (
  <g>
    <path d="M -70 -50 L -76 -210 Q 0 -222 76 -210 L 70 -50 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-72} y={-86} width={144} height={22} fill="#5A1E22" />
    <path d="M -124 -50 Q 0 -72 124 -50 Q 128 -32 92 -34 Q 0 -50 -92 -34 Q -128 -32 -124 -50 Z" fill={c} stroke={INK} strokeWidth={5} />
  </g>
);
const Kepi = (c: string) => (
  <g>
    <path d="M -78 -46 L -70 -150 Q 0 -160 70 -150 L 78 -46 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-78} y={-74} width={156} height={16} fill="#E0C050" stroke={INK} strokeWidth={3} />
    <path d="M -84 -46 Q 0 -60 84 -46 Q 70 -22 0 -26 Q -70 -22 -84 -46 Z" fill="#1a1a1a" stroke={INK} strokeWidth={4} />
  </g>
);
const Capeline = (c: string, fleur: string) => (
  <g>
    <path d="M -96 -10 Q -104 -100 0 -106 Q 104 -100 96 -10 Q 80 -60 0 -62 Q -80 -60 -96 -10 Z" fill="#5A3A22" stroke={INK} strokeWidth={5} />
    <path d="M -70 -60 Q -70 -150 0 -152 Q 70 -150 70 -60 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -170 -56 Q 0 -96 170 -56 Q 176 -36 120 -40 Q 0 -60 -120 -40 Q -176 -36 -170 -56 Z" fill={c} stroke={INK} strokeWidth={5} />
    {[-40, -6, 30].map((x) => <circle key={x} cx={x} cy={-96} r={18} fill={fleur} stroke={INK} strokeWidth={3} />)}
  </g>
);
const Toque = (c: string) => <path d="M -74 -50 L -70 -140 L 70 -140 L 74 -50 Q 0 -62 -74 -50 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Beret = (c: string) => (
  <g>
    <path d="M -100 10 Q -110 -60 -60 -66 L 60 -66 Q 110 -60 100 10 Q 90 -40 60 -44 L -60 -44 Q -90 -40 -100 10 Z" fill="#B8B4AC" stroke={INK} strokeWidth={4} />
    <path d="M -110 -50 Q -100 -150 10 -150 Q 120 -146 116 -60 Q 0 -80 -110 -50 Z" fill={c} stroke={INK} strokeWidth={5} />
  </g>
);
const Queue = (c: string) => <g>{Court(c)}<circle cx={0} cy={-110} r={34} fill={c} stroke={INK} strokeWidth={5} /></g>;

// ---- visages
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Guidon = (c: string) => <path d="M -64 18 Q -40 40 0 24 Q 40 40 64 18 Q 70 34 56 40 Q 30 46 0 34 Q -30 46 -56 40 Q -70 34 -64 18 Z" fill={c} stroke={INK} strokeWidth={3} />;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={INK} strokeWidth={4} />;
const GrandeBarbe = (c: string) => <path d="M -86 30 Q -90 160 0 196 Q 90 160 86 30 Q 64 70 34 66 Q 0 54 -34 66 Q -64 70 -86 30 Z" fill={c} stroke={INK} strokeWidth={4} />;
const Lunettes = <g fill="none" stroke={INK} strokeWidth={5}><circle cx={-26} cy={-6} r={22} /><circle cx={26} cy={-6} r={22} /><line x1={-4} y1={-6} x2={4} y2={-6} /></g>;
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;
const Oreilles = <g fill="#F2C8A0" stroke={INK} strokeWidth={4}><ellipse cx={-104} cy={4} rx={20} ry={30} /><ellipse cx={104} cy={4} rx={20} ry={30} /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // Vincenzo Peruggia (fil rouge) : blouse blanche de vitrier, cheveux noirs, moustache
  peruggia: { body: '#F2F0EA', outfit: <Blouse />, hair: Court('#1E1610'), face: <g>{Sourcils('#1E1610')}{Guidon('#1E1610')}</g> },
  // Peruggia en costume (Florence 1913, tribunal)
  peruggia2: { body: '#4A3A2A', outfit: <Costume c="#4A3A2A" tie="#2A3A5A" vest="#6A5A44" />, hair: Melon('#2A2420'), face: <g>{Sourcils('#1E1610')}{Guidon('#1E1610')}</g> },
  // gardiens du Louvre
  gardien: { body: '#1E2A44', outfit: <Uniforme c="#1E2A44" />, hair: Kepi('#1E2A44'), face: <g>{Sourcils('#4a3a2a')}{Moustache('#5A4030', 44)}</g> },
  gardien2: { body: '#1E2A44', outfit: <Uniforme c="#1E2A44" />, hair: Kepi('#1E2A44'), face: <g>{Barbe('#8A7A6A')}</g> },
  // amateurs d'art de 1911
  amateur: { body: '#2A2A34', outfit: <Costume c="#2A2A34" tie="#8A1E22" vest="#C8B890" chaine />, hair: HautDeForme('#1a1a1a'), face: <g>{Barbe('#B8B0A8')}</g> },
  amateur2: { body: '#6A4A6A', outfit: <Robe c="#6A4A6A" />, hair: Capeline('#E8DCC8', '#C8463A') },
  // visiteurs
  visiteuse: { body: '#2E4A6A', outfit: <Robe c="#2E4A6A" haut="#E8E0D0" />, hair: Capeline('#2A2A34', '#F0D040') },
  visiteur: { body: '#5A4632', outfit: <Costume c="#5A4632" tie="#2A4A3A" />, hair: Melon('#2A2420'), face: Moustache('#3A2418', 36) },
  // Franz Kafka (costume sombre, melon, grandes oreilles) et Max Brod (lunettes rondes)
  kafka: { body: '#22222A', outfit: <Costume c="#22222A" tie="#3A3A44" />, hair: Plaque('#141414'), face: <g>{Oreilles}</g> },
  brod: { body: '#4A4A54', outfit: <Costume c="#4A4A54" tie="#6A2A2A" vest="#5A5A64" />, hair: Court('#2A2020'), face: <g>{Lunettes}</g> },
  // police
  inspecteur: { body: '#3A3A3A', outfit: <Costume c="#3A3A3A" tie="#1a1a1a" vest="#4A4A4A" />, hair: Melon('#1a1a1a'), face: <g>{Sourcils('#1a1a1a')}{Guidon('#2A2420')}</g> },
  agent: { body: '#1E2A44', outfit: <Uniforme c="#1E2A44" />, hair: Kepi('#1E2A44'), face: Moustache('#2A1E18', 40) },
  // Florence : le marchand et le directeur des Offices
  marchand: { body: '#6A5A3A', outfit: <Costume c="#6A5A3A" tie="#8A1E22" vest="#E8DCC0" chaine />, hair: Court('#4A3A2A'), face: <g>{Moustache('#4A3A2A', 44)}</g> },
  directeur: { body: '#2A3A3A', outfit: <Costume c="#2A3A3A" tie="#1a1a1a" vest="#3A4A4A" />, hair: Court('#5A5048'), face: <g>{Lunettes}{Barbe('#5A5048')}</g> },
  // le juge
  juge: { body: '#1E1E24', outfit: <RobeJuge />, hair: Toque('#1E1E24'), face: <g>{Sourcils('#8a8a8a')}{Moustache('#9A9A9A', 46)}</g> },
  // Léonard de Vinci : grande barbe blanche, béret sombre
  leonard: { body: '#5A2A2A', outfit: <Manteau />, hair: Beret('#2A2020'), face: <g>{GrandeBarbe('#9A968E')}{Moustache('#7A766E', 44)}</g> },
  // aujourd'hui
  moderne: { body: '#3A7AC8', outfit: <Sweat c="#3A7AC8" />, hair: Court('#3A2A1E') },
  moderne2: { body: '#F08AB0', outfit: <Sweat c="#F08AB0" />, hair: Queue('#C8963A') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
