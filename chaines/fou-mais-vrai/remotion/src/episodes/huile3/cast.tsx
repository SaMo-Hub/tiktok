import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 22 (l'huile contre les tempêtes). Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de
// tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20. Franklin est reconnaissable à ses attributs d'époque
// (cheveux gris longs, petites lunettes rondes, habit brun) ; le capitaine, le cuisinier et les sauveteurs sont génériques.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// Habit du XVIIIe siècle : veste longue ouverte, gilet, jabot blanc, boutons
const Habit: React.FC<{ c: string; gilet: string; boutons?: string; revers?: string }> = ({ c, gilet, boutons = '#c8a040', revers }) => (
  <g>
    <Uni c={gilet} />
    <path d="M -80 -240 L -18 -240 L -26 20 L -80 20 Z M 80 -240 L 18 -240 L 26 20 L 80 20 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {revers && <path d="M -18 -240 L -40 -240 L -30 -150 L -22 -150 Z M 18 -240 L 40 -240 L 30 -150 L 22 -150 Z" fill={revers} stroke={INK} strokeWidth={3} />}
    <path d="M -16 -240 Q 0 -200 16 -240 L 10 -196 Q 0 -186 -10 -196 Z" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    {[-170, -130, -90, -50].map((y) => <circle key={y} cx={0} cy={y} r={5} fill={boutons} stroke={INK} strokeWidth={2} />)}
    {[-180, -120, -60].map((y) => <circle key={y} cx={-34} cy={y} r={5} fill={boutons} stroke={INK} strokeWidth={2} />)}
  </g>
);
// Cuisinier : chemise, tablier taché, foulard rouge
const Tablier: React.FC = () => (
  <g>
    <Uni c="#E8E2D4" />
    <path d="M -58 -196 L 58 -196 L 70 20 L -70 20 Z" fill="#F6F2EA" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <circle cx={-20} cy={-110} r={14} fill="rgba(120,90,40,0.35)" /><circle cx={24} cy={-60} r={10} fill="rgba(120,90,40,0.3)" />
    <path d="M -30 -240 L 30 -240 L 0 -206 Z" fill="#B0322A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);
// Sauveteur du XIXe siècle : tricot bleu marine et gilet de liège (blocs beiges)
const Liege: React.FC<{ tricot?: string }> = ({ tricot = '#1E2E52' }) => (
  <g>
    <Uni c={tricot} />
    {[-224, -184, -144, -104].map((y) => (
      <g key={y}>
        <rect x={-78} y={y} width={70} height={34} rx={6} fill="#D8B878" stroke={INK} strokeWidth={3} />
        <rect x={8} y={y} width={70} height={34} rx={6} fill="#D8B878" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    <path d="M -4 -240 L -4 -70 M 4 -240 L 4 -70" stroke="#6a4a2a" strokeWidth={5} />
  </g>
);
// Vieux marin : vareuse
const Vareuse: React.FC = () => (
  <g>
    <Uni c="#2A3A5A" />
    <path d="M -30 -240 L 0 -200 L 30 -240" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
    {[-160, -110, -60].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#c8a040" stroke={INK} strokeWidth={2} />)}
  </g>
);

// ---- coiffures et visages (repère de tête, rayon 100)
// Franklin : front dégarni, cheveux gris longs sur les côtés jusqu'aux épaules
const CheveuxLongs = (c: string) => (
  <g>
    <path d="M -96 -40 Q -112 40 -100 112 Q -76 124 -64 96 Q -76 30 -70 -30 Z M 96 -40 Q 112 40 100 112 Q 76 124 64 96 Q 76 30 70 -30 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -96 -40 Q -94 -92 -50 -98 Q -70 -70 -70 -30 Z M 96 -40 Q 94 -92 50 -98 Q 70 -70 70 -30 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
const Lunettes = (
  <g fill="rgba(255,255,255,0.12)" stroke="#241726" strokeWidth={5}>
    <circle cx={-26} cy={0} r={19} /><circle cx={26} cy={0} r={19} /><line x1={-7} y1={0} x2={7} y2={0} />
  </g>
);
// Tricorne noir sur cheveux blancs noués
const Tricorne = (c: string) => (
  <g>
    <path d="M -98 -20 Q -104 -80 -60 -88 L 60 -88 Q 104 -80 98 -20 Q 70 -56 0 -56 Q -70 -56 -98 -20 Z" fill="#E8E4DC" stroke={INK} strokeWidth={5} />
    <path d="M -76 -84 Q -70 -150 0 -152 Q 70 -150 76 -84 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -150 -64 Q -110 -120 0 -96 Q 110 -120 150 -64 Q 100 -84 0 -72 Q -100 -84 -150 -64 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -120 -84 Q 0 -110 120 -84" fill="none" stroke="#c8a040" strokeWidth={5} />
  </g>
);
const Toque = (
  <g>
    <path d="M -96 -30 Q -98 -96 0 -100 Q 98 -96 96 -30 Q 60 -60 0 -58 Q -60 -60 -96 -30 Z" fill="#3a2414" stroke={INK} strokeWidth={5} />
    <path d="M -80 -70 Q -112 -150 -50 -160 Q -10 -196 40 -166 Q 110 -160 80 -70 Z" fill="#F6F2EA" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
// Suroît jaune (chapeau ciré de marin)
const Suroit = (
  <g>
    <path d="M -90 -40 Q -94 -128 0 -132 Q 94 -128 90 -40 Z" fill="#F2C230" stroke={INK} strokeWidth={5} />
    <path d="M -130 -36 Q -40 -64 0 -60 Q 40 -64 130 -36 Q 120 6 100 30 Q 90 -14 0 -20 Q -90 -14 -100 30 Q -120 6 -130 -36 Z" fill="#F2C230" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
const Bonnet = (c: string) => (
  <g>
    <path d="M -96 -36 Q -98 -126 0 -130 Q 98 -126 96 -36 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-100} y={-50} width={200} height={26} rx={8} fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
const Barbe = (c: string) => <path d="M -78 28 Q -80 110 0 120 Q 80 110 78 28 Q 50 70 0 64 Q -50 70 -78 28 Z" fill={c} stroke={INK} strokeWidth={4} />;
const Moustache = (c: string) => <path d="M -40 30 Q -20 14 0 24 Q 20 14 40 30 Q 20 38 0 32 Q -20 38 -40 30 Z" fill={c} stroke={INK} strokeWidth={3} />;

const LOOKS2D: Record<string, BeanLook> = {
  franklin: { body: '#7A4E2E', outfit: <Habit c="#7A4E2E" gilet="#9A6A3E" />, hair: CheveuxLongs('#C8C4BC'), face: Lunettes },
  capitaine: { body: '#1E2E5A', outfit: <Habit c="#1E2E5A" gilet="#F0E6CC" revers="#B0322A" />, hair: Tricorne('#1a1a22'), face: Moustache('#E8E4DC') },
  cuisinier: { body: '#E8E2D4', outfit: <Tablier />, hair: Toque, face: Moustache('#3a2414') },
  sauveteur1: { body: '#1E2E52', outfit: <Liege />, hair: Suroit, face: Barbe('#5a3a20') },
  sauveteur2: { body: '#2A3A5A', outfit: <Liege tricot="#2A3A5A" />, hair: Suroit, face: Moustache('#2a1a10') },
  sauveteur3: { body: '#1E2E52', outfit: <Liege />, hair: Suroit, face: Barbe('#c8c4bc') },
  vieux: { body: '#2A3A5A', outfit: <Vareuse />, hair: Bonnet('#8a2a2a'), face: Barbe('#E8E4DC') },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
