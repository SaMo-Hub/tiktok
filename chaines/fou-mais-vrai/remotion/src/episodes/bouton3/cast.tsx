import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 24 (Muscatine, la ville du bouton de nacre).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// John Boepple a existé, mais on ne montre pas son visage : silhouette d'époque (artisan allemand à moustache).

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Costume des années 1890 : revers, gilet, cravate, chaîne de montre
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
// Artisan : chemise, gilet, tablier de cuir (boutons de nacre au gilet)
const Artisan: React.FC<{ chemise: string; gilet: string; tablier?: string }> = ({ chemise, gilet, tablier = '#8A5A34' }) => (
  <g>
    <Uni c={chemise} />
    <path d="M -80 -240 L -34 -240 L 0 -160 L 34 -240 L 80 -240 L 80 -60 L -80 -60 Z" fill={gilet} stroke={INK} strokeWidth={4} />
    {[-200, -170, -140].map((y) => <circle key={y} cx={0} cy={y + 30} r={6} fill="#F4EEF4" stroke={INK} strokeWidth={2} />)}
    <path d="M -58 -150 L 58 -150 L 66 20 L -66 20 Z" fill={tablier} stroke={INK} strokeWidth={4} />
    <rect x={-26} y={-110} width={52} height={34} fill="rgba(0,0,0,0.15)" stroke={INK} strokeWidth={3} />
    <path d="M -50 -150 L -40 -240 M 50 -150 L 40 -240" stroke={tablier} strokeWidth={10} />
  </g>
);
// Salopette du pêcheur de moules (cuissardes sombres)
const Salopette: React.FC<{ chemise: string }> = ({ chemise }) => (
  <g>
    <Uni c={chemise} />
    {[-60, -30, 0, 30, 60].map((x) => <line key={x} x1={x} y1={-240} x2={x} y2={20} stroke="rgba(0,0,0,0.15)" strokeWidth={6} />)}
    <path d="M -56 -150 L 56 -150 L 64 20 L -64 20 Z" fill="#4A6A9A" stroke={INK} strokeWidth={4} />
    <path d="M -50 -240 L -44 -150 M 50 -240 L 44 -150" stroke="#4A6A9A" strokeWidth={16} />
    <rect x={-24} y={-130} width={48} height={34} fill="#3E5E8A" stroke={INK} strokeWidth={3} />
  </g>
);
// Robe d'ouvrière à tablier blanc
const Ouvriere: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -34 -236 Q 0 -206 34 -236" fill="#F4EEDC" stroke={INK} strokeWidth={4} />
    <path d="M -50 -170 L 50 -170 L 60 20 L -60 20 Z" fill="#F4F1EA" stroke={INK} strokeWidth={4} />
    <path d="M -80 -84 L -70 20 M 80 -84 L 70 20" stroke="rgba(0,0,0,0.15)" strokeWidth={5} />
  </g>
);

// ---- coiffures et chapeaux (repère de tête, rayon 100)
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Plate = (c: string) => (
  <g>
    <path d="M -100 -40 Q -104 -130 10 -128 Q 104 -122 100 -46 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M 20 -48 Q 110 -60 140 -38 Q 100 -26 30 -34 Z" fill={c} stroke={INK} strokeWidth={4} />
    <path d="M -96 -60 Q 0 -78 98 -62" stroke="rgba(0,0,0,0.25)" strokeWidth={5} fill="none" />
  </g>
);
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
const Paille = (
  <g>
    <path d="M -84 -54 Q -90 -150 0 -152 Q 90 -150 84 -54 Z" fill="#D8B860" stroke={INK} strokeWidth={5} />
    <path d="M -84 -76 Q 0 -90 84 -76" stroke="#8A3A22" strokeWidth={14} fill="none" />
    <path d="M -150 -50 Q 0 -78 150 -50 Q 152 -30 100 -34 Q 0 -52 -100 -34 Q -152 -30 -150 -50 Z" fill="#E0C470" stroke={INK} strokeWidth={5} />
  </g>
);
const Feutre = (c: string) => (
  <g>
    <path d="M -84 -48 Q -88 -140 0 -146 Q 88 -140 84 -48 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -40 -140 Q 0 -120 40 -140" stroke={INK} strokeWidth={4} fill="none" />
    <path d="M -136 -46 Q 0 -70 136 -46 Q 138 -30 96 -32 Q 0 -48 -96 -32 Q -138 -30 -136 -46 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-84} y={-74} width={168} height={18} fill="#2a2420" />
  </g>
);
const Chignon = (c: string) => <path d="M -100 -6 Q -104 -100 0 -106 Q 104 -100 100 -6 Q 84 -60 0 -64 Q -84 -60 -100 -6 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Fichu = (c: string) => <g>{Chignon('#6A4A30')}<path d="M -104 -20 Q -110 -118 0 -122 Q 110 -118 104 -20 Q 90 -70 0 -76 Q -90 -70 -104 -20 Z" fill={c} stroke={INK} strokeWidth={5} /></g>;

// ---- visages
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Guidon = (c: string) => <path d="M -64 18 Q -40 40 0 24 Q 40 40 64 18 Q 70 34 56 40 Q 30 46 0 34 Q -30 46 -56 40 Q -70 34 -64 18 Z" fill={c} stroke={INK} strokeWidth={3} />;
const Favoris = (c: string) => <g fill={c} stroke={INK} strokeWidth={4}><path d="M -100 -20 Q -112 30 -86 60 L -80 10 Z" /><path d="M 100 -20 Q 112 30 86 60 L 80 10 Z" /></g>;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={INK} strokeWidth={4} />;
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // John Boepple (fil rouge), artisan : chemise blanche, gilet vert sombre, tablier de cuir, casquette plate, grosse moustache
  boepple: { body: '#3E5A4A', outfit: <Artisan chemise="#F0EAD8" gilet="#3E5A4A" />, hair: Plate('#5A4632'), face: <g>{Favoris('#7A5236')}{Guidon('#7A5236')}</g> },
  // Boepple en voyage (costume brun, melon)
  boepple2: { body: '#6A4A30', outfit: <Costume c="#6A4A30" tie="#2A4A3A" vest="#8A6A48" chaine />, hair: Melon('#2A2420'), face: <g>{Favoris('#7A5236')}{Guidon('#7A5236')}</g> },
  // Boepple en 1911 (expert de la station) : moustache grise, feutre, chemise et gilet
  boepple3: { body: '#4A5A6A', outfit: <Artisan chemise="#E8E4D8" gilet="#4A5A6A" tablier="#5A5A44" />, hair: Feutre('#5A5048'), face: <g>{Favoris('#B8B0A8')}{Guidon('#C8C0B8')}</g> },
  // Boepple malade (au lit, tête nue)
  boepple4: { body: '#E8E4D8', outfit: <Uni c="#E8E4D8" />, hair: Court('#B8B0A8'), face: <g>{Favoris('#B8B0A8')}{Guidon('#C8C0B8')}</g> },
  // pêcheurs de moules
  pecheur: { body: '#C8463A', outfit: <Salopette chemise="#C8463A" />, hair: Paille, face: Barbe('#8A6A48') },
  pecheur2: { body: '#5A7AA8', outfit: <Salopette chemise="#D8C8A0" />, hair: Plate('#3A3A44'), face: Moustache('#3A2418', 34) },
  // ouvriers de l'usine
  ouvriere: { body: '#6A4A7A', outfit: <Ouvriere c="#6A4A7A" />, hair: Fichu('#C8463A') },
  ouvriere2: { body: '#3E6A8A', outfit: <Ouvriere c="#3E6A8A" />, hair: Chignon('#2A1E18') },
  ouvrier: { body: '#8A6A48', outfit: <Artisan chemise="#D8CFC0" gilet="#5A3A2A" tablier="#6A5A48" />, hair: Plate('#4A4A50'), face: Moustache('#2A1E18', 32) },
  // les associés
  associe: { body: '#2A2A34', outfit: <Costume c="#2A2A34" tie="#8A1E22" vest="#C8B890" chaine />, hair: HautDeForme('#1a1a1a'), face: <g>{Sourcils('#3a2a22')}{Favoris('#8A8070')}{Guidon('#8A8070')}</g> },
  associe2: { body: '#3A3A2A', outfit: <Costume c="#3A3A2A" tie="#1E3A6A" vest="#5A5A48" />, hair: HautDeForme('#2a2420'), face: <g>{Sourcils('#1a1a1a')}{Moustache('#1a1a1a', 38)}</g> },
  // le percepteur des taxes (Hambourg)
  douanier: { body: '#2E3E5A', outfit: <Costume c="#2E3E5A" tie="#B0322A" vest="#2A2A34" />, hair: Court('#1a1a1a'), face: <g>{Sourcils('#1a1a1a')}{Moustache('#1a1a1a', 46)}</g> },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
