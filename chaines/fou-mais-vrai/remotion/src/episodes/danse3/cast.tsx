import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 29 (l'épidémie de danse de Strasbourg, 1518).
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.
// Personnages d'illustration : Frau Troffea, son mari, les médecins, les conseillers et les musiciens sont génériques
// (aucun portrait d'époque).

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Robe de femme à tablier et lacets (Troffea, danseuses)
const RobeFemme: React.FC<{ c: string; tablier?: string }> = ({ c, tablier = '#EFE6D2' }) => (
  <g>
    <Uni c={c} />
    <path d="M -44 -240 Q 0 -206 44 -240" fill="#F4EEDC" stroke={INK} strokeWidth={4} />
    <path d="M -22 -212 L 22 -178 M 22 -212 L -22 -178 M -22 -190 L 22 -156 M 22 -190 L -22 -156" stroke="#2a1a12" strokeWidth={4} />
    <rect x={-80} y={-128} width={160} height={12} fill="#3a2416" />
    <path d="M -52 -116 L 52 -116 L 60 20 L -60 20 Z" fill={tablier} stroke={INK} strokeWidth={4} />
  </g>
);
// Cotte d'homme à ceinture
const Cotte: React.FC<{ c: string; belt?: string }> = ({ c, belt = '#3a2416' }) => (
  <g>
    <Uni c={c} />
    <path d="M -36 -238 Q 0 -206 36 -238" stroke="rgba(0,0,0,0.25)" strokeWidth={10} fill="none" />
    <rect x={-80} y={-118} width={160} height={16} fill={belt} />
    <rect x={-10} y={-120} width={20} height={20} fill="#C9A048" stroke={INK} strokeWidth={2} />
  </g>
);
// Robe longue de médecin (docteur en médecine) : col de fourrure, boutons
const RobeMedecin: React.FC<{ c: string; col?: string }> = ({ c, col = '#E8DCC0' }) => (
  <g>
    <Uni c={c} />
    <path d="M -80 -240 L 80 -240 L 66 -194 Q 0 -172 -66 -194 Z" fill={col} stroke={INK} strokeWidth={4} />
    {[-50, -20, 10, 40].map((x) => <circle key={x} cx={x} cy={-212} r={4} fill="#5a4a3a" />)}
    <line x1={0} y1={-186} x2={0} y2={20} stroke="rgba(0,0,0,0.3)" strokeWidth={6} />
    {[-160, -130, -100].map((y) => <circle key={y} cx={10} cy={y} r={6} fill="#C9A048" stroke={INK} strokeWidth={2} />)}
  </g>
);
// Pourpoint mi-parti de musicien (deux couleurs, manches à crevés)
const MiParti: React.FC<{ a: string; b: string }> = ({ a, b }) => (
  <g>
    <rect x={-80} y={-240} width={80} height={260} fill={a} />
    <rect x={0} y={-240} width={80} height={260} fill={b} />
    {[-200, -150, -100].map((y) => <path key={y} d={`M -70 ${y} L -10 ${y + 18} M 10 ${y} L 70 ${y + 18}`} stroke="rgba(255,255,255,0.45)" strokeWidth={6} />)}
    <rect x={-80} y={-70} width={160} height={14} fill="#2a1a12" />
  </g>
);
// Costaud : gilet de cuir sans manches sur chemise, ceinture large
const Costaud: React.FC = () => (
  <g>
    <Uni c="#E8DCC0" />
    <path d="M -80 -240 L -22 -240 L -10 -60 L -80 -60 Z M 80 -240 L 22 -240 L 10 -60 L 80 -60 Z" fill="#6A4424" stroke={INK} strokeWidth={4} />
    <rect x={-80} y={-80} width={160} height={26} fill="#3a2416" stroke={INK} strokeWidth={3} />
    <rect x={-80} y={-54} width={160} height={74} fill="#4A4A5A" />
  </g>
);
// Prêtre : aube blanche, étole rouge
const Pretre: React.FC = () => (
  <g>
    <Uni c="#F2EEE4" />
    <path d="M -34 -240 L -24 20 L -6 20 L -14 -240 Z M 34 -240 L 24 20 L 6 20 L 14 -240 Z" fill="#B0242A" stroke={INK} strokeWidth={3} />
    <path d="M -22 -60 L -6 -60 M -14 -68 L -14 -52 M 6 -60 L 22 -60 M 14 -68 L 14 -52" stroke="#E8B830" strokeWidth={4} />
  </g>
);

// ---- coiffures (repère de tête, rayon 100)
const Coiffe = (c: string) => <path d="M -114 70 Q -126 -128 0 -130 Q 126 -128 114 70 Q 104 -30 70 -62 Q 0 -84 -70 -62 Q -104 -30 -114 70 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
const Bol = (c: string) => <path d="M -104 0 Q -110 -112 0 -114 Q 110 -112 104 0 L 84 -30 Q 0 -50 -84 -30 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Tresses = (c: string) => (
  <g fill={c} stroke={INK} strokeWidth={5}>
    <path d="M -100 -10 Q -104 -116 0 -118 Q 104 -116 100 -10 Q 80 -76 0 -80 Q -80 -76 -100 -10 Z" />
    <path d="M -96 -10 Q -122 60 -100 130 L -82 126 Q -100 60 -78 -6 Z" /><path d="M 96 -10 Q 122 60 100 130 L 82 126 Q 100 60 78 -6 Z" />
  </g>
);
// Bonnet rond de docteur (noir ou rouge)
const Bonnet = (c: string) => (
  <g>
    <path d="M -100 -46 Q -108 -150 0 -152 Q 108 -150 100 -46 Q 0 -66 -100 -46 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -102 -46 Q 0 -64 102 -46 L 100 -30 Q 0 -48 -100 -30 Z" fill="#1a1416" stroke={INK} strokeWidth={4} />
  </g>
);
// Béret plat à plume (musiciens)
const Beret = (c: string, plume: string) => (
  <g>
    <path d="M 70 -96 Q 150 -190 170 -150 Q 140 -140 96 -84 Z" fill={plume} stroke={INK} strokeWidth={4} />
    <path d="M -124 -60 Q -120 -128 0 -128 Q 120 -128 124 -60 Q 0 -86 -124 -60 Z" fill={c} stroke={INK} strokeWidth={5} />
  </g>
);
const Chaperon = (c: string) => (
  <g>
    <path d="M -112 60 Q -128 -130 0 -132 Q 128 -130 112 60 Q 100 -40 60 -66 Q 0 -84 -60 -66 Q -100 -40 -112 60 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 60 -120 Q 140 -150 150 -60 Q 128 -100 96 -96 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
const Tonsure = (c: string) => <path d="M -102 0 Q -110 -60 -86 -86 Q -40 -64 0 -66 Q 40 -64 86 -86 Q 110 -60 102 0 Q 90 -40 60 -50 Q 0 -40 -60 -50 Q -90 -40 -102 0 Z" fill={c} stroke={INK} strokeWidth={4} />;

// ---- visages
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 14 0 24 Q ${w / 2} 14 ${w} 30 Q ${w / 2} 36 0 30 Q ${-w / 2} 36 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Barbe = (c: string) => <path d="M -84 10 Q -80 100 0 112 Q 80 100 84 10 Q 60 52 30 48 Q 0 30 -30 48 Q -60 52 -84 10 Z" fill={c} stroke={INK} strokeWidth={4} />;
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;
const Lunettes = (
  <g fill="rgba(255,255,255,0.12)" stroke={INK} strokeWidth={5}>
    <circle cx={-26} cy={0} r={20} /><circle cx={26} cy={0} r={20} /><line x1={-6} y1={-2} x2={6} y2={-2} fill="none" />
  </g>
);

const LOOKS2D: Record<string, BeanLook> = {
  // Frau Troffea (fil rouge) : robe rouge brique, tablier, coiffe blanche
  troffea: { body: '#B0482E', outfit: <RobeFemme c="#B0482E" />, hair: Coiffe('#F4EEDC'), face: Sourcils('#5a3a22') },
  // son mari : cotte brune, coupe au bol, moustache
  mari: { body: '#7A5A3A', outfit: <Cotte c="#7A5A3A" />, hair: Bol('#4A2A14'), face: <g>{Sourcils('#4a2a14')}{Moustache('#4A2A14', 36)}</g> },
  // les médecins
  medecin: { body: '#8A1E26', outfit: <RobeMedecin c="#8A1E26" />, hair: Bonnet('#2A1E22'), face: <g>{Lunettes}{Barbe('#8A8478')}</g> },
  medecin2: { body: '#24222A', outfit: <RobeMedecin c="#24222A" col="#C8B898" />, hair: Bonnet('#7A1A22'), face: <g>{Sourcils('#3a2a1a')}{Moustache('#3a2a1a', 44)}</g> },
  // conseillers de la ville (robe rouge et blanche, couleurs de Strasbourg)
  conseil: { body: '#C0242A', outfit: <RobeMedecin c="#C0242A" col="#F2ECE0" />, hair: Chaperon('#1E1A22'), face: <g>{Sourcils('#6a6458')}{Barbe('#A8A298')}</g> },
  conseil2: { body: '#F2ECE0', outfit: <RobeMedecin c="#E8E0D0" col="#C0242A" />, hair: Bonnet('#C0242A'), face: <g>{Sourcils('#2a1a12')}{Moustache('#2a1a12', 40)}</g> },
  // musiciens (pourpoints mi-partis, bérets à plume)
  musicien: { body: '#2E4E9A', outfit: <MiParti a="#2E4E9A" b="#E8B830" />, hair: Beret('#1E1A22', '#E83A30'), face: Moustache('#3a2414', 38) },
  musicien2: { body: '#2E6A3A', outfit: <MiParti a="#C0242A" b="#2E6A3A" />, hair: Beret('#6A1A2A', '#F2ECE0'), face: Sourcils('#2a1a10') },
  musicien3: { body: '#6A3A8A', outfit: <MiParti a="#6A3A8A" b="#F2ECE0" />, hair: Beret('#2A4A2A', '#E8B830'), face: <g>{Sourcils('#8a5a2a')}{Barbe('#8a5a2a')}</g> },
  // costauds qui tiennent les danseurs
  costaud: { body: '#E8DCC0', outfit: <Costaud />, hair: Court('#2A1A10'), face: <g>{Sourcils('#2a1a10')}{Moustache('#2a1a10', 48)}</g> },
  costaud2: { body: '#E8DCC0', outfit: <Costaud />, hair: Tonsure('#8A5A2A'), face: Barbe('#8A5A2A') },
  // danseurs et gens de la ville
  danse1: { body: '#2E5A8A', outfit: <RobeFemme c="#2E5A8A" />, hair: Tresses('#C8903A'), face: Sourcils('#8a5a2a') },
  danse2: { body: '#6A7A3A', outfit: <Cotte c="#6A7A3A" />, hair: Chaperon('#8A6A2A'), face: Sourcils('#3a2a1a') },
  danse3: { body: '#8A4A6A', outfit: <RobeFemme c="#8A4A6A" tablier="#E0D4BC" />, hair: Coiffe('#E8DCC0'), face: Sourcils('#3a2414') },
  danse4: { body: '#A87A3A', outfit: <Cotte c="#A87A3A" belt="#2a1a12" />, hair: Bol('#C89040'), face: Sourcils('#a87a3a') },
  danse5: { body: '#4A4E6A', outfit: <Cotte c="#4A4E6A" />, hair: Court('#5A3A22'), face: <g>{Sourcils('#5a3a22')}{Barbe('#5A3A22')}</g> },
  danse6: { body: '#C07A2A', outfit: <RobeFemme c="#C07A2A" tablier="#F4EEDC" />, hair: Tresses('#3A2214'), face: Sourcils('#3a2214') },
  // le prêtre du sanctuaire de saint Guy
  pretre: { body: '#F2EEE4', outfit: <Pretre />, hair: Tonsure('#6A6458'), face: Sourcils('#6a6458') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);

export const DANSEURS = ['danse1', 'danse2', 'danse3', 'danse4', 'danse5', 'danse6'] as const;
