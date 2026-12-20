import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 23 (le miroir des courses : Gravesend 1891, John Payne, Mont Tennes).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Tous les personnages sont des silhouettes d'époque, pas des portraits : John Payne et Mont Tennes ont existé, mais
// on ne connaît pas leur visage ici ; le cocher (C. S. Pearsall) n'est montré que par son chapeau à lampe.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Costume trois pièces des années 1890 : revers, gilet, cravate (ou nœud), chaîne de montre
const Costume: React.FC<{ c: string; tie: string; vest?: string; raye?: boolean; noeud?: boolean; chaine?: boolean }> = ({ c, tie, vest, raye, noeud, chaine }) => (
  <g>
    <Uni c={c} />
    {raye && [-60, -36, -12, 12, 36, 60].map((x) => <line key={x} x1={x} y1={-240} x2={x} y2={20} stroke="rgba(255,255,255,0.2)" strokeWidth={3} />)}
    {vest && <path d="M -30 -236 L -22 -90 L 22 -90 L 30 -236 Z" fill={vest} stroke={INK} strokeWidth={3} />}
    <polygon points="-28,-236 0,-168 28,-236" fill="#F4F1EA" stroke={INK} strokeWidth={4} />
    {noeud
      ? <path d="M -26 -236 L 0 -224 L 26 -236 L 26 -212 L 0 -222 L -26 -212 Z" fill={tie} stroke={INK} strokeWidth={3} />
      : <polygon points="-8,-232 8,-232 6,-180 0,-166 -6,-180" fill={tie} stroke={INK} strokeWidth={4} />}
    <path d="M -30 -236 L -52 -170 L -8 -100 M 30 -236 L 52 -170 L 8 -100" stroke={INK} strokeWidth={4} fill="none" />
    {chaine && <path d="M -18 -130 Q 10 -112 34 -128" stroke="#D8B040" strokeWidth={4} fill="none" />}
    {[-80, -40].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#1a1a1a" />)}
  </g>
);
// Gilet et manches retroussées à fixe-manches (télégraphiste, employé de salle de paris)
const Gilet: React.FC<{ chemise: string; gilet: string; tie: string }> = ({ chemise, gilet, tie }) => (
  <g>
    <Uni c={chemise} />
    <path d="M -80 -240 L -34 -240 L 0 -150 L 34 -240 L 80 -240 L 80 -40 L -80 -40 Z" fill={gilet} stroke={INK} strokeWidth={4} />
    <polygon points="-8,-236 8,-236 6,-190 0,-178 -6,-190" fill={tie} stroke={INK} strokeWidth={3} />
    {[-130, -100, -70].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#D8B040" stroke={INK} strokeWidth={2} />)}
    <rect x={-80} y={-40} width={160} height={60} fill="#3A3A44" />
  </g>
);
// Salopette du fermier
const Salopette: React.FC = () => (
  <g>
    <Uni c="#C8463A" />
    {[-60, -30, 0, 30, 60].map((x) => <line key={x} x1={x} y1={-240} x2={x} y2={20} stroke="rgba(0,0,0,0.15)" strokeWidth={6} />)}
    <path d="M -56 -150 L 56 -150 L 64 20 L -64 20 Z" fill="#4A6A9A" stroke={INK} strokeWidth={4} />
    <path d="M -50 -240 L -44 -150 M 50 -240 L 44 -150" stroke="#4A6A9A" strokeWidth={16} />
    <rect x={-24} y={-130} width={48} height={34} fill="#3E5E8A" stroke={INK} strokeWidth={3} />
  </g>
);
// Robe des années 1890 : corsage ajusté, manches gigot, jupe longue
const Robe: React.FC<{ c: string; col: string }> = ({ c, col }) => (
  <g>
    <Uni c={c} />
    <path d="M -34 -236 Q 0 -206 34 -236" fill={col} stroke={INK} strokeWidth={4} />
    <rect x={-80} y={-100} width={160} height={16} fill={col} />
    <path d="M -80 -84 L -70 20 M -30 -84 L -28 20 M 30 -84 L 28 20 M 80 -84 L 70 20" stroke="rgba(0,0,0,0.15)" strokeWidth={5} />
  </g>
);
// Uniforme des détectives (Pinkerton) : costume sombre boutonné, étoile
const Pinkerton: React.FC = () => (
  <g>
    <Uni c="#23262E" />
    <polygon points="-24,-236 0,-196 24,-236" fill="#F4F1EA" stroke={INK} strokeWidth={4} />
    <polygon points="-6,-232 6,-232 4,-200 0,-192 -4,-200" fill="#1a1a1a" />
    {[-170, -130, -90].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#8A8A90" />)}
    <path d="M 44 -190 l 6 12 l 13 1 l -10 8 l 4 13 l -13 -7 l -13 7 l 4 -13 l -10 -8 l 13 -1 Z" fill="#D8B040" stroke={INK} strokeWidth={3} />
  </g>
);
// Jockey : casaque à damier
const Casaque: React.FC<{ a: string; b: string }> = ({ a, b }) => (
  <g>
    <Uni c={a} />
    {Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => ((i + j) % 2 ? <rect key={`${i}-${j}`} x={-80 + i * 40} y={-240 + j * 50} width={40} height={50} fill={b} /> : null)))}
    <rect x={-80} y={-40} width={160} height={60} fill="#F4F1EA" />
  </g>
);

// ---- coiffures et chapeaux (repère de tête, rayon 100)
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Melon = (c: string) => (
  <g>
    <path d="M -86 -44 Q -90 -150 0 -150 Q 90 -150 86 -44 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -120 -44 Q 0 -64 120 -44 Q 126 -28 92 -28 Q 0 -44 -92 -28 Q -126 -28 -120 -44 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -86 -62 Q 0 -74 86 -62 L 86 -48 Q 0 -60 -86 -48 Z" fill="#3a2a22" />
  </g>
);
// Canotier de paille
const Canotier = (ruban: string) => (
  <g>
    <path d="M -80 -60 L -80 -120 Q 0 -132 80 -120 L 80 -60 Z" fill="#E8D08A" stroke={INK} strokeWidth={5} />
    <rect x={-80} y={-88} width={160} height={22} fill={ruban} stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={-58} rx={132} ry={16} fill="#E8D08A" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={-122} rx={80} ry={8} fill="#F0DCA0" stroke={INK} strokeWidth={3} />
  </g>
);
// Haut-de-forme (avec ou sans lampe : la lampe allumée est un objet 3D posé au-dessus, voir HautDeFormeLampe)
const HautDeForme = (c: string, trou = false) => (
  <g>
    <path d="M -70 -50 L -76 -210 Q 0 -222 76 -210 L 70 -50 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-72} y={-86} width={144} height={22} fill="#5A1E22" />
    <path d="M -124 -50 Q 0 -72 124 -50 Q 128 -32 92 -34 Q 0 -50 -92 -34 Q -128 -32 -124 -50 Z" fill={c} stroke={INK} strokeWidth={5} />
    {trou && <g><rect x={-18} y={-238} width={36} height={30} fill="#C8C0B0" stroke={INK} strokeWidth={4} /><path d="M -20 -212 L 20 -212" stroke={INK} strokeWidth={4} /></g>}
  </g>
);
// Chapeau de paille du fermier
const Paille = (
  <g>
    <path d="M -84 -54 Q -90 -150 0 -152 Q 90 -150 84 -54 Z" fill="#D8B860" stroke={INK} strokeWidth={5} />
    <path d="M -84 -76 Q 0 -90 84 -76" stroke="#8A3A22" strokeWidth={14} fill="none" />
    <path d="M -150 -50 Q 0 -78 150 -50 Q 152 -30 100 -34 Q 0 -52 -100 -34 Q -152 -30 -150 -50 Z" fill="#E0C470" stroke={INK} strokeWidth={5} />
  </g>
);
// Visière verte d'employé (télégraphiste, guichetier)
const Visiere = (c: string) => (
  <g>
    {Court(c)}
    <path d="M -96 -60 Q 0 -86 96 -60 L 104 -40 Q 0 -70 -104 -40 Z" fill="#2E8A5A" stroke={INK} strokeWidth={4} opacity={0.92} />
  </g>
);
// Casquette de jockey
const Toque = (c: string) => (
  <g>
    <path d="M -96 -40 Q -100 -126 0 -128 Q 100 -126 96 -40 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M 40 -44 Q 120 -46 138 -30 Q 90 -28 40 -32 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
// Grand chapeau de dame à plume
const Capeline = (c: string, ruban: string) => (
  <g>
    <path d="M -76 -70 Q -80 -150 0 -152 Q 80 -150 76 -70 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-78} y={-92} width={156} height={20} fill={ruban} stroke={INK} strokeWidth={3} />
    <ellipse cx={0} cy={-68} rx={136} ry={20} fill={c} stroke={INK} strokeWidth={5} />
    <path d="M 40 -100 Q 90 -190 130 -170 Q 100 -140 60 -96 Z" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
  </g>
);
const Chignon = (c: string) => <g><path d="M -100 -6 Q -104 -100 0 -106 Q 104 -100 100 -6 Q 84 -60 0 -64 Q -84 -60 -100 -6 Z" fill={c} stroke={INK} strokeWidth={5} /></g>;

// ---- visages
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Guidon = (c: string) => <path d="M -64 18 Q -40 40 0 24 Q 40 40 64 18 Q 70 34 56 40 Q 30 46 0 34 Q -30 46 -56 40 Q -70 34 -64 18 Z" fill={c} stroke={INK} strokeWidth={3} />;
const Favoris = (c: string) => <g fill={c} stroke={INK} strokeWidth={4}><path d="M -100 -20 Q -112 30 -86 60 L -80 10 Z" /><path d="M 100 -20 Q 112 30 86 60 L 80 10 Z" /></g>;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={INK} strokeWidth={4} />;
const Cigare = <g><rect x={30} y={36} width={56} height={12} rx={5} fill="#6A4022" stroke={INK} strokeWidth={3} /><circle cx={88} cy={42} r={6} fill="#F06A2A" /></g>;
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // l'homme au miroir (fil rouge) : costume beige, canotier à ruban rouge, moustache
  miroir: { body: '#C8A878', outfit: <Costume c="#C8A878" tie="#B0322A" vest="#A88858" noeud />, hair: Canotier('#B0322A'), face: Moustache('#5A3A22', 34) },
  // parieurs des salles de paris
  parieur: { body: '#6A4A30', outfit: <Costume c="#6A4A30" tie="#2A4A6A" vest="#8A6A48" chaine />, hair: Melon('#2A2420'), face: Guidon('#3A2418') },
  parieur2: { body: '#3E5A7A', outfit: <Gilet chemise="#E8E0D0" gilet="#3E5A7A" tie="#8A2A22" />, hair: Court('#C8A060'), face: Moustache('#A07A40', 30) },
  parieur3: { body: '#5A6A3A', outfit: <Costume c="#5A6A3A" tie="#D8A030" raye />, hair: Canotier('#2E3E6A') },
  parieur4: { body: '#7A3A3A', outfit: <Costume c="#7A3A3A" tie="#1a1a1a" vest="#5A2A2A" />, hair: Melon('#4A3A30'), face: <g>{Favoris('#6A4A30')}{Moustache('#6A4A30', 36)}</g> },
  // le guichetier de la salle de paris
  bookmaker: { body: '#E8E0D0', outfit: <Gilet chemise="#E8E0D0" gilet="#5A2A2A" tie="#1a1a1a" />, hair: Visiere('#2A1E18'), face: Guidon('#2A1E18') },
  // les complices dans les tribunes
  complice: { body: '#3A6A5A', outfit: <Costume c="#3A6A5A" tie="#E8B830" />, hair: Canotier('#3A6A5A'), face: Moustache('#2A1E18', 28) },
  dame: { body: '#6A3A6A', outfit: <Robe c="#6A3A6A" col="#F4EEDC" />, hair: <g>{Chignon('#5A3A22')}{Capeline('#2E3A2E', '#7AB05A')}</g> },
  // les détectives de l'hippodrome
  pinkerton: { body: '#23262E', outfit: <Pinkerton />, hair: Melon('#1a1a1a'), face: <g>{Sourcils('#1a1a1a')}{Moustache('#1a1a1a', 36)}</g> },
  pinkerton2: { body: '#23262E', outfit: <Pinkerton />, hair: Melon('#2a2420'), face: <g>{Sourcils('#3a2a22')}{Favoris('#3a2a22')}</g> },
  // le patron de l'hippodrome : haut-de-forme, gros favoris
  patron: { body: '#2A2A34', outfit: <Costume c="#2A2A34" tie="#8A1E22" vest="#C8B890" chaine />, hair: HautDeForme('#1a1a1a'), face: <g>{Favoris('#8A8070')}{Guidon('#8A8070')}</g> },
  // le fermier qui loue ses arbres
  fermier: { body: '#C8463A', outfit: <Salopette />, hair: Paille, face: Barbe('#8A6A48') },
  // télégraphistes (dans l'arbre, dans l'immeuble)
  telegraphiste: { body: '#F0EAD8', outfit: <Gilet chemise="#F0EAD8" gilet="#2E4A6A" tie="#B0322A" />, hair: Visiere('#3A2418') },
  // le cocher au haut-de-forme à lampe
  cocher: { body: '#1E2A3E', outfit: <Costume c="#1E2A3E" tie="#F4F1EA" noeud />, hair: HautDeForme('#141418', true), face: Moustache('#2A1E18', 34) },
  // John Payne (silhouette d'époque) : costume gris, melon, moustache
  payne: { body: '#4A4E5A', outfit: <Costume c="#4A4E5A" tie="#2E6AB0" vest="#3A3E48" chaine />, hair: Melon('#3A3E48'), face: Moustache('#5A3A22', 40) },
  // Mont Tennes (silhouette d'époque) : costume rayé noir, melon, cigare
  tennes: { body: '#1E1A22', outfit: <Costume c="#1E1A22" tie="#C0302A" raye vest="#2E2A32" chaine />, hair: Melon('#141010'), face: <g>{Sourcils('#141010')}{Moustache('#141010', 44)}{Cigare}</g> },
  // un jockey (gros plan)
  jockey: { body: '#E8B830', outfit: <Casaque a="#E8B830" b="#B0322A" />, hair: Toque('#B0322A') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
