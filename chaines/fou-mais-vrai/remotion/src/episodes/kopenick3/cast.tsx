import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 26 (le capitaine de Köpenick, 1906).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnes réelles (Voigt, Langerhans, Guillaume II) : silhouettes d'époque, sans chercher la ressemblance.

const INK = C.ink;
const OR = '#E0C050';
const BLEU = '#1E2A4A'; // bleu de Prusse
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Vareuse d'officier : bleu de Prusse, col et parements rouges, deux rangées de boutons dorés, épaulettes, ceinture et sabre
const Officier: React.FC<{ sabre?: boolean }> = ({ sabre = true }) => (
  <g>
    <Uni c={BLEU} />
    <rect x={-80} y={-240} width={160} height={20} fill="#B02424" />
    {[-200, -160, -120].map((y) => [-20, 20].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r={6} fill={OR} stroke={INK} strokeWidth={2} />))}
    <rect x={-84} y={-244} width={40} height={14} rx={6} fill={OR} stroke={INK} strokeWidth={3} />
    <rect x={44} y={-244} width={40} height={14} rx={6} fill={OR} stroke={INK} strokeWidth={3} />
    <rect x={-80} y={-96} width={160} height={14} fill="#C8C8C8" stroke={INK} strokeWidth={2} />
    {sabre && <path d="M 56 -88 L 74 16" stroke="#B8B8C0" strokeWidth={9} strokeLinecap="round" />}
    {sabre && <path d="M 50 -96 L 66 -82" stroke={OR} strokeWidth={8} strokeLinecap="round" />}
  </g>
);
// Tunique de soldat de la Garde : bleu, col rouge, une rangée de boutons, ceinturon blanc et cartouchières
const Soldat: React.FC = () => (
  <g>
    <Uni c={BLEU} />
    <rect x={-80} y={-240} width={160} height={18} fill="#B02424" />
    {[-200, -165, -130].map((y) => <circle key={y} cx={0} cy={y} r={6} fill={OR} stroke={INK} strokeWidth={2} />)}
    <rect x={-80} y={-100} width={160} height={14} fill="#F0ECE0" stroke={INK} strokeWidth={2} />
    <rect x={-56} y={-104} width={26} height={22} fill="#2a2a2a" />
    <rect x={30} y={-104} width={26} height={22} fill="#2a2a2a" />
  </g>
);
// Agent de police : vareuse bleu sombre à boutons argent, brassard
const Police: React.FC = () => (
  <g>
    <Uni c="#24304a" />
    {[-200, -160, -120].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#D8D8D8" stroke={INK} strokeWidth={2} />)}
    <rect x={-80} y={-96} width={160} height={14} fill="#1a1a1a" />
  </g>
);
// Veste élimée de cordonnier, gilet, rapiéçage
const Veste: React.FC = () => (
  <g>
    <Uni c="#5A4A36" />
    <path d="M -30 -236 L -22 -100 L 22 -100 L 30 -236 Z" fill="#7A6A4E" stroke={INK} strokeWidth={3} />
    <polygon points="-24,-236 0,-190 24,-236" fill="#E8E0CC" stroke={INK} strokeWidth={3} />
    <path d="M -30 -236 L -52 -170 L -8 -100 M 30 -236 L 52 -170 L 8 -100" stroke={INK} strokeWidth={4} fill="none" />
    <rect x={-66} y={-70} width={30} height={26} fill="#7A6040" stroke={INK} strokeWidth={3} />
  </g>
);
// Redingote noire et chaîne de maire
const Maire: React.FC = () => (
  <g>
    <Uni c="#1E1E26" />
    <polygon points="-26,-236 0,-180 26,-236" fill="#F4F1EA" stroke={INK} strokeWidth={4} />
    <polygon points="-8,-232 8,-232 6,-190 0,-178 -6,-190" fill="#2a2a34" stroke={INK} strokeWidth={3} />
    <path d="M -54 -236 Q 0 -150 54 -236" fill="none" stroke={OR} strokeWidth={9} strokeDasharray="12 6" />
    <circle cx={0} cy={-170} r={16} fill={OR} stroke={INK} strokeWidth={3} />
  </g>
);
const Costume: React.FC<{ c: string; tie: string; vest?: string }> = ({ c, tie, vest }) => (
  <g>
    <Uni c={c} />
    {vest && <path d="M -30 -236 L -22 -90 L 22 -90 L 30 -236 Z" fill={vest} stroke={INK} strokeWidth={3} />}
    <polygon points="-28,-236 0,-168 28,-236" fill="#F4F1EA" stroke={INK} strokeWidth={4} />
    <polygon points="-8,-232 8,-232 6,-180 0,-166 -6,-180" fill={tie} stroke={INK} strokeWidth={4} />
    <path d="M -30 -236 L -52 -170 L -8 -100 M 30 -236 L 52 -170 L 8 -100" stroke={INK} strokeWidth={4} fill="none" />
  </g>
);
// Tablier de brocanteur
const Tablier: React.FC = () => (
  <g>
    <Uni c="#6A4A3A" />
    <path d="M -54 -200 L 54 -200 L 60 20 L -60 20 Z" fill="#C8B890" stroke={INK} strokeWidth={4} />
    <rect x={-26} y={-120} width={52} height={36} fill="none" stroke={INK} strokeWidth={3} />
  </g>
);
// Uniforme gris de l'empereur, plaque et grand cordon
const Empereur: React.FC = () => (
  <g>
    <Uni c="#5A6070" />
    <rect x={-80} y={-240} width={160} height={18} fill="#B02424" />
    <path d="M -70 -236 L 60 -100" stroke="#E07A20" strokeWidth={16} />
    <circle cx={-34} cy={-140} r={18} fill="#D8D8E0" stroke={INK} strokeWidth={3} />
    {[-200, -160, -120].map((y) => <circle key={y} cx={14} cy={y} r={6} fill={OR} stroke={INK} strokeWidth={2} />)}
  </g>
);
// Robe de juge
const RobeJuge: React.FC = () => (
  <g>
    <Uni c="#1E1E24" />
    <path d="M -18 -238 L 0 -200 L 18 -238 Z" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    <rect x={-10} y={-206} width={20} height={40} fill="#F4F1EA" stroke={INK} strokeWidth={3} />
  </g>
);
// Gilet fluo d'aujourd'hui sur un t-shirt
const Fluo: React.FC = () => (
  <g>
    <Uni c="#3A4A5A" />
    <path d="M -80 -236 L -24 -236 L -14 20 L -80 20 Z M 80 -236 L 24 -236 L 14 20 L 80 20 Z" fill="#D8F020" stroke={INK} strokeWidth={4} />
    {[-140, -70].map((y) => <rect key={y} x={-80} y={y} width={160} height={14} fill="#E8E8E8" stroke={INK} strokeWidth={2} />)}
  </g>
);

// ---- coiffures et chapeaux (repère de tête, rayon 100)
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Chauve = (c: string) => <path d="M -100 10 Q -104 -40 -84 -60 Q -70 -30 -60 -10 Z M 100 10 Q 104 -40 84 -60 Q 70 -30 60 -10 Z" fill={c} stroke={INK} strokeWidth={4} />;
// Casquette d'officier : bandeau rouge, visière noire, cocarde
const Schirm = (bande = '#B02424', c = BLEU) => (
  <g>
    <path d="M -96 -56 Q -110 -150 0 -150 Q 110 -150 96 -56 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-92} y={-80} width={184} height={26} fill={bande} stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={-67} r={9} fill="#F0ECE0" stroke={INK} strokeWidth={2} />
    <path d="M -90 -54 Q 0 -66 90 -54 Q 80 -28 0 -32 Q -80 -28 -90 -54 Z" fill="#141414" stroke={INK} strokeWidth={4} />
  </g>
);
// Casque à pointe noir, plaque dorée
const Pointe = (c = '#1a1a1a', plaque = OR) => (
  <g>
    <path d="M -88 -40 Q -96 -150 0 -152 Q 96 -150 88 -40 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -16 -150 L 0 -214 L 16 -150 Z" fill={plaque} stroke={INK} strokeWidth={4} />
    <path d="M -30 -110 L 0 -130 L 30 -110 L 22 -66 L 0 -56 L -22 -66 Z" fill={plaque} stroke={INK} strokeWidth={3} />
    <path d="M -100 -40 Q 0 -54 100 -40 Q 90 -26 0 -28 Q -90 -26 -100 -40 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
const Shako = (c: string) => (
  <g>
    <path d="M -80 -44 L -74 -170 L 74 -170 L 80 -44 Z" fill={c} stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-120} r={18} fill="#D8D8D8" stroke={INK} strokeWidth={3} />
    <path d="M -86 -44 Q 0 -58 86 -44 Q 70 -22 0 -26 Q -70 -22 -86 -44 Z" fill="#141414" stroke={INK} strokeWidth={4} />
  </g>
);
const Casquette = (c: string) => (
  <g>
    <path d="M -100 -40 Q -110 -140 0 -136 Q 110 -140 100 -40 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -100 -44 Q -20 -40 70 -30 Q 120 -28 120 -40 Q 40 -64 -100 -60 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
const Melon = (c: string) => (
  <g>
    <path d="M -86 -44 Q -90 -150 0 -150 Q 90 -150 86 -44 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -120 -44 Q 0 -64 120 -44 Q 126 -28 92 -28 Q 0 -44 -92 -28 Q -126 -28 -120 -44 Z" fill={c} stroke={INK} strokeWidth={5} />
  </g>
);
const Chantier = (c: string) => (
  <g>
    <path d="M -96 -40 Q -100 -156 0 -158 Q 100 -156 96 -40 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -14 -156 L -10 -50 L 10 -50 L 14 -156 Z" fill="rgba(0,0,0,0.12)" />
    <path d="M -116 -40 Q 0 -56 116 -40 Q 110 -28 0 -30 Q -110 -28 -116 -40 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
const Toque = (c: string) => <path d="M -74 -50 L -70 -140 L 70 -140 L 74 -50 Q 0 -62 -74 -50 Z" fill={c} stroke={INK} strokeWidth={5} />;

// ---- visages
const Morse = (c: string) => <path d="M -60 14 Q -30 4 0 18 Q 30 4 60 14 Q 64 50 40 52 Q 20 40 0 40 Q -20 40 -40 52 Q -64 50 -60 14 Z" fill={c} stroke={INK} strokeWidth={3} />;
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
// Moustache en crocs relevés de l'empereur
const Crocs = (c: string) => <path d="M -4 22 Q -40 30 -66 -6 Q -72 -18 -60 -10 Q -40 14 -4 14 Z M 4 22 Q 40 30 66 -6 Q 72 -18 60 -10 Q 40 14 4 14 Z" fill={c} stroke={INK} strokeWidth={3} />;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={INK} strokeWidth={4} />;
const Lunettes = <g fill="none" stroke={INK} strokeWidth={5}><circle cx={-26} cy={-6} r={22} /><circle cx={26} cy={-6} r={22} /><line x1={-4} y1={-6} x2={4} y2={-6} /></g>;
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;

const GRIS = '#A8A49C';
const LOOKS2D: Record<string, BeanLook> = {
  // Wilhelm Voigt, cordonnier (fil rouge) : moustache grise en morse, casquette
  voigt: { body: '#5A4A36', outfit: <Veste />, hair: Casquette('#4A4034'), face: <g>{Sourcils('#7a7670')}{Morse(GRIS)}</g> },
  voigtNu: { body: '#5A4A36', outfit: <Veste />, hair: Chauve(GRIS), face: <g>{Sourcils('#7a7670')}{Morse(GRIS)}</g> },
  // Voigt en capitaine (casquette d'officier, vareuse, sabre)
  capitaine: { body: BLEU, outfit: <Officier />, hair: Schirm(), face: <g>{Sourcils('#7a7670')}{Morse(GRIS)}</g> },
  // étapes de l'habillage : casquette seule, puis vareuse sans sabre
  voigtCas: { body: '#5A4A36', outfit: <Veste />, hair: Schirm(), face: <g>{Sourcils('#7a7670')}{Morse(GRIS)}</g> },
  voigtVar: { body: BLEU, outfit: <Officier sabre={false} />, hair: Schirm(), face: <g>{Sourcils('#7a7670')}{Morse(GRIS)}</g> },
  // soldats de la Garde
  soldat: { body: BLEU, outfit: <Soldat />, hair: Pointe(), face: Moustache('#4a3424', 40) },
  soldat2: { body: BLEU, outfit: <Soldat />, hair: Pointe(), face: Sourcils('#6a4a2a') },
  soldat3: { body: BLEU, outfit: <Soldat />, hair: Pointe(), face: Moustache('#C8963A', 34) },
  sergent: { body: BLEU, outfit: <Soldat />, hair: Pointe(), face: <g>{Sourcils('#2a2018')}{Moustache('#2a2018', 50)}</g> },
  // le maire Georg Langerhans (redingote, chaîne, lunettes, barbe) et le trésorier
  maire: { body: '#1E1E26', outfit: <Maire />, hair: Court('#8A8078'), face: <g>{Lunettes}{Barbe('#8A8078')}</g> },
  tresorier: { body: '#3A3A44', outfit: <Costume c="#3A3A44" tie="#5A2A2A" vest="#6A6A72" />, hair: Chauve('#4a3a2a'), face: <g>{Lunettes}{Moustache('#4a3a2a', 36)}</g> },
  // police
  chef: { body: '#24304a', outfit: <Police />, hair: Shako('#24304a'), face: <g>{Sourcils('#3a2a1a')}{Moustache('#3a2a1a', 54)}</g> },
  agent: { body: '#24304a', outfit: <Police />, hair: Pointe('#24304a', '#D8D8D8'), face: Moustache('#2a1e18', 40) },
  inspecteur: { body: '#3A3A3A', outfit: <Costume c="#3A3A3A" tie="#1a1a1a" vest="#4A4A4A" />, hair: Melon('#1a1a1a'), face: <g>{Sourcils('#1a1a1a')}{Moustache('#2A2420', 44)}</g> },
  // l'ancien codétenu qui le dénonce
  codetenu: { body: '#4A4A40', outfit: <Veste />, hair: Casquette('#2a2a2a'), face: <g>{Sourcils('#2a2018')}</g> },
  brocanteur: { body: '#6A4A3A', outfit: <Tablier />, hair: Chauve('#5a4a3a'), face: <g>{Lunettes}{Moustache('#5a4a3a', 38)}</g> },
  juge: { body: '#1E1E24', outfit: <RobeJuge />, hair: Toque('#1E1E24'), face: <g>{Sourcils('#8a8a8a')}{Moustache('#9A9A9A', 46)}</g> },
  // Guillaume II : moustache en crocs, casque à pointe
  empereur: { body: '#5A6070', outfit: <Empereur />, hair: Pointe('#1a1a1a', '#D8D8E0'), face: <g>{Sourcils('#4a3a2a')}{Crocs('#4a3a2a')}</g> },
  // aujourd'hui : gilet fluo et casque de chantier
  fluo: { body: '#3A4A5A', outfit: <Fluo />, hair: Chantier('#F4F0E8'), face: Sourcils('#3a2a1e') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
