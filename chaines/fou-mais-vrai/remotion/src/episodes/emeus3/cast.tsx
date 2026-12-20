import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 27 (la guerre des émeus, Australie-Occidentale, 1932).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnes réelles (Meredith, Pearce) : silhouettes d'époque, sans chercher la ressemblance.

const INK = C.ink;
const KAKI = '#8A7A4A';
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Vareuse kaki de l'armée australienne : quatre poches, boutons bronze, ceinturon
const Kaki: React.FC<{ officier?: boolean }> = ({ officier }) => (
  <g>
    <Uni c={KAKI} />
    <rect x={-80} y={-240} width={160} height={16} fill="#7A6A3E" />
    {[-60, 20].map((x) => <rect key={`h${x}`} x={x} y={-206} width={40} height={30} fill="#7E6E42" stroke={INK} strokeWidth={3} />)}
    {[-62, 22].map((x) => <rect key={`b${x}`} x={x} y={-80} width={40} height={36} fill="#7E6E42" stroke={INK} strokeWidth={3} />)}
    {[-200, -160, -120].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#B08A3A" stroke={INK} strokeWidth={2} />)}
    <rect x={-80} y={-100} width={160} height={14} fill={officier ? '#6A3E1E' : '#C8B888'} stroke={INK} strokeWidth={2} />
    {officier && <path d="M 70 -240 L -70 -100" stroke="#6A3E1E" strokeWidth={12} />}
    {officier && <g>{[-50, -30].map((x) => <rect key={x} x={x} y={-222} width={14} height={8} fill="#C83A2A" stroke={INK} strokeWidth={1.5} />)}</g>}
  </g>
);
// Chemise de fermier, bretelles, médaille de la Grande Guerre
const Fermier: React.FC<{ c: string; medaille?: boolean }> = ({ c, medaille }) => (
  <g>
    <Uni c={c} />
    <polygon points="-24,-238 0,-206 24,-238" fill="#E8DCC0" stroke={INK} strokeWidth={3} />
    {[-50, 50].map((x) => <path key={x} d={`M ${x} -240 L ${x * 0.8} 20`} stroke="#5A3A22" strokeWidth={12} />)}
    {[-190, -150, -110].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#E8E0D0" stroke={INK} strokeWidth={2} />)}
    <rect x={-80} y={-60} width={160} height={80} fill="#4A4A5A" />
    {medaille && <g><rect x={-62} y={-206} width={18} height={22} fill="#C83A2A" stroke={INK} strokeWidth={2} /><circle cx={-53} cy={-172} r={12} fill="#D8B850" stroke={INK} strokeWidth={3} /></g>}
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

// ---- coiffures et chapeaux (repère de tête, rayon 100)
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Chauve = (c: string) => <path d="M -100 10 Q -104 -40 -84 -60 Q -70 -30 -60 -10 Z M 100 10 Q 104 -40 84 -60 Q 70 -30 60 -10 Z" fill={c} stroke={INK} strokeWidth={4} />;
// Chapeau de brousse (« slouch hat ») : bord gauche relevé, insigne du soleil levant, bandeau plissé
const Brousse = (c = '#7A6A44') => (
  <g>
    <path d="M -132 -46 Q 0 -70 132 -46 Q 128 -28 0 -36 Q -128 -28 -132 -46 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -82 -50 Q -86 -136 -30 -140 Q 0 -122 30 -140 Q 86 -136 82 -50 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -82 -54 L 82 -54 L 83 -76 L -83 -76 Z" fill="#B8A878" stroke={INK} strokeWidth={3} />
    <path d="M -132 -46 Q -146 -110 -112 -150 Q -96 -100 -82 -56 Z" fill={c} stroke={INK} strokeWidth={5} />
    <circle cx={-118} cy={-104} r={11} fill="#C8A048" stroke={INK} strokeWidth={2} />
  </g>
);
// Casquette d'officier kaki à visière brune
const Kepi = (
  <g>
    <path d="M -96 -56 Q -112 -150 0 -146 Q 112 -150 96 -56 Z" fill={KAKI} stroke={INK} strokeWidth={5} />
    <rect x={-92} y={-80} width={184} height={24} fill="#6A5A34" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={-100} r={11} fill="#C8A048" stroke={INK} strokeWidth={2} />
    <path d="M -90 -54 Q 0 -66 90 -54 Q 80 -28 0 -32 Q -80 -28 -90 -54 Z" fill="#4A2E18" stroke={INK} strokeWidth={4} />
  </g>
);
// Chapeau de feutre à large bord du fermier
const Feutre = (c: string) => (
  <g>
    <path d="M -128 -44 Q 0 -64 128 -44 Q 122 -28 0 -34 Q -122 -28 -128 -44 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -78 -48 Q -84 -140 -20 -134 Q 0 -120 20 -134 Q 84 -140 78 -48 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-78} y={-70} width={156} height={16} fill="#3A2A1A" />
  </g>
);

// ---- visages
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={INK} strokeWidth={4} />;
const Lunettes = <g fill="none" stroke={INK} strokeWidth={5}><circle cx={-26} cy={-6} r={22} /><circle cx={26} cy={-6} r={22} /><line x1={-4} y1={-6} x2={4} y2={-6} /></g>;
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // le major Meredith (fil rouge) : casquette, baudrier, moustache
  major: { body: KAKI, outfit: <Kaki officier />, hair: Kepi, face: <g>{Sourcils('#3a2414')}{Moustache('#3a2414', 46)}</g> },
  // les deux artilleurs
  artilleur: { body: KAKI, outfit: <Kaki />, hair: Brousse(), face: Sourcils('#5a3a1e') },
  artilleur2: { body: KAKI, outfit: <Kaki />, hair: Brousse('#6E6040'), face: <g>{Sourcils('#C8963A')}{Moustache('#C8963A', 32)}</g> },
  // fermiers, anciens soldats
  fermier: { body: '#4A6A9A', outfit: <Fermier c="#4A6A9A" medaille />, hair: Feutre('#7A5A3A'), face: <g>{Sourcils('#4a3020')}{Moustache('#4a3020', 40)}</g> },
  fermier2: { body: '#A8584A', outfit: <Fermier c="#A8584A" medaille />, hair: Feutre('#5A4A3A'), face: Sourcils('#2a2018') },
  fermier3: { body: '#6A8A5A', outfit: <Fermier c="#6A8A5A" />, hair: Feutre('#8A7050'), face: <g>{Sourcils('#8a8a8a')}{Barbe('#9A9A92')}</g> },
  // George Pearce, ministre de la Défense
  ministre: { body: '#2A2A34', outfit: <Costume c="#2A2A34" tie="#6A1E22" vest="#3A3A44" />, hair: Chauve('#8A8478'), face: <g>{Sourcils('#6a6458')}{Moustache('#8A8478', 48)}</g> },
  // le sénateur moqueur
  senateur: { body: '#4A3A30', outfit: <Costume c="#4A3A30" tie="#1E3A6A" />, hair: Court('#D8D4CC'), face: <g>{Lunettes}{Sourcils('#B8B4AC')}</g> },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
