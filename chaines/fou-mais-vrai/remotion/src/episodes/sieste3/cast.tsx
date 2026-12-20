import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparence des personnages de l'épisode 5. Edison et Dalí sont des personnes réelles : on garde
// leurs signes connus (cheveux blancs et nœud papillon ; moustache en crocs), sans caricature méchante.

// Chemise, gilet, nœud papillon (années 1880)
const Gilet: React.FC<{ vest: string; tie?: 'noeud' | 'cravate'; sleeves?: boolean }> = ({ vest, tie = 'noeud', sleeves }) => (
  <g>
    {sleeves && <rect x={-80} y={-240} width={160} height={260} fill="#EDE6D6" />}
    <path d="M -70 -236 L -14 -150 L -14 20 L -70 20 Z M 70 -236 L 14 -150 L 14 20 L 70 20 Z" fill={vest} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    <polygon points="-26,-232 0,-176 26,-232" fill="#FFFFFF" stroke={C.ink} strokeWidth={4} />
    {tie === 'noeud'
      ? <path d="M -26 -222 L -2 -212 L -26 -200 Z M 26 -222 L 2 -212 L 26 -200 Z" fill="#1E1A1A" stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />
      : <polygon points="-8,-218 8,-218 6,-160 0,-148 -6,-160" fill="#7A2A22" stroke={C.ink} strokeWidth={4} />}
    {[-120, -80, -40].map((y) => <circle key={y} cx={-20} cy={y} r={5} fill="#C9A060" stroke={C.ink} strokeWidth={2} />)}
  </g>
);

// Blouse blanche de chercheuse
const Blouse: React.FC = () => (
  <g>
    <rect x={-80} y={-240} width={160} height={260} fill="#F6F7F8" />
    <path d="M -30 -232 L 0 -170 L 30 -232" fill="#7FA8C9" stroke={C.ink} strokeWidth={4} />
    <line x1={0} y1={-170} x2={0} y2={20} stroke={C.ink} strokeWidth={4} />
    <rect x={20} y={-150} width={34} height={26} rx={4} fill="none" stroke={C.ink} strokeWidth={3} />
    <line x1={30} y1={-160} x2={30} y2={-136} stroke="#2F6B9A" strokeWidth={4} />
  </g>
);

// Bonnet d'électrodes (EEG) : tissu bleu, pastilles et fils
const Bonnet = (
  <g>
    <path d="M -100 -6 Q -102 -104 0 -106 Q 102 -104 100 -6 Q 60 -26 0 -28 Q -60 -26 -100 -6 Z" fill="#3E6FA8" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    {[[-62, -40], [-20, -52], [24, -52], [64, -40], [-44, -78], [0, -86], [44, -78]].map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={8} fill="#E8E2D2" stroke={C.ink} strokeWidth={3} />
    ))}
    <path d="M 64 -40 Q 110 -20 120 40 M 44 -78 Q 120 -60 128 30" fill="none" stroke={C.ink} strokeWidth={3} />
  </g>
);

const LOOKS2D: Record<string, BeanLook> = {
  // Thomas Edison : cheveux blancs en bataille, costume sombre, nœud papillon
  edison: {
    body: '#2E2A2A',
    outfit: <Gilet vest="#4A3A30" />,
    hair: (
      <g>
        <path d="M -100 -18 Q -112 -70 -70 -96 Q -40 -118 0 -108 Q 50 -122 84 -92 Q 112 -66 100 -18 Q 92 -56 60 -66 Q 70 -48 52 -50 Q 20 -76 -16 -64 Q -10 -50 -30 -54 Q -70 -62 -100 -18 Z"
          fill="#B8B1A6" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 8 -108 Q 2 -88 10 -70" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        <path d="M -60 -88 Q -40 -100 -20 -96 M 40 -100 Q 60 -96 74 -82" fill="none" stroke="#8E877C" strokeWidth={5} strokeLinecap="round" />
      </g>
    ),
  },
  // Assistants du labo (les « muckers ») : manches retroussées, gilet
  assistant: {
    body: '#3A4A5A',
    outfit: <Gilet vest="#5A4A3A" tie="cravate" sleeves />,
    hair: <path d="M -98 -24 Q -100 -100 0 -104 Q 100 -100 98 -24 Q 70 -70 0 -70 Q -70 -70 -98 -24 Z" fill="#5A3A22" stroke={C.ink} strokeWidth={5} />,
    face: <path d="M -34 24 Q -16 14 0 22 Q 16 14 34 24 Q 16 32 0 26 Q -16 32 -34 24 Z" fill="#5A3A22" stroke={C.ink} strokeWidth={3} />,
  },
  assistant2: {
    body: '#4A3A30',
    outfit: <Gilet vest="#2F3F4F" tie="cravate" sleeves />,
    hair: <path d="M -100 -20 Q -96 -104 0 -106 Q 96 -104 100 -20 Q 40 -60 -20 -70 Q -60 -60 -100 -20 Z" fill="#B8742E" stroke={C.ink} strokeWidth={5} />,
  },
  // Salvador Dalí : cheveux noirs plaqués, moustache en crocs, veste sombre
  dali: {
    body: '#1F2A44',
    outfit: <g><rect x={-80} y={-240} width={160} height={260} fill="#1F2A44" />{[-60, -36, -12, 12, 36, 60].map((x) => <line key={x} x1={x} y1={-232} x2={x} y2={20} stroke="#2E3D60" strokeWidth={8} />)}<polygon points="-26,-232 0,-180 26,-232" fill="#F4F1EA" stroke={C.ink} strokeWidth={4} /></g>,
    hair: <path d="M -100 -24 Q -100 -108 0 -108 Q 100 -108 100 -24 Q 86 -78 30 -84 Q -40 -86 -100 -24 Z" fill="#141414" stroke={C.ink} strokeWidth={5} />,
    face: (
      <g fill="none" stroke="#0a0a0a" strokeLinecap="round">
        <path d="M -3 28 Q -24 20 -38 18 Q -50 16 -52 -6" strokeWidth={11} />
        <path d="M 3 28 Q 24 20 38 18 Q 50 16 52 -6" strokeWidth={11} />
      </g>
    ),
  },
  // Chercheuse de l'Institut du cerveau (personnage générique)
  chercheuse: {
    body: '#F6F7F8',
    outfit: <Blouse />,
    hairBack: <path d="M -104 -10 Q -112 60 -84 96 L 84 96 Q 112 60 104 -10 Z" fill="#6A3A22" stroke={C.ink} strokeWidth={5} />,
    hair: <path d="M -100 -20 Q -96 -106 0 -108 Q 96 -106 100 -20 Q 60 -70 -10 -72 Q -60 -64 -100 -20 Z" fill="#6A3A22" stroke={C.ink} strokeWidth={5} />,
  },
  chercheur: {
    body: '#F6F7F8',
    outfit: <Blouse />,
    hair: <path d="M -98 -28 Q -96 -104 0 -106 Q 96 -104 98 -28 Q 50 -80 -40 -64 Q -70 -56 -98 -28 Z" fill="#2A2A2A" stroke={C.ink} strokeWidth={5} />,
    face: <g><rect x={-58} y={-24} width={46} height={32} rx={10} fill="#fff" fillOpacity={0.15} stroke={C.ink} strokeWidth={5} /><rect x={12} y={-24} width={46} height={32} rx={10} fill="#fff" fillOpacity={0.15} stroke={C.ink} strokeWidth={5} /><line x1={-12} y1={-10} x2={12} y2={-10} stroke={C.ink} strokeWidth={5} /></g>,
  },
  // Volontaire de l'étude, bonnet d'électrodes sur la tête
  volontaire: { body: '#C0504A', outfit: <rect x={-80} y={-240} width={160} height={260} fill="#C0504A" />, hair: Bonnet },
  volontaire2: { body: '#4F8A5A', outfit: <rect x={-80} y={-240} width={160} height={260} fill="#4F8A5A" />, hair: Bonnet },
  volontaire3: { body: '#D9A23A', outfit: <rect x={-80} y={-240} width={160} height={260} fill="#D9A23A" />, hair: Bonnet },
  // « Toi » : sweat à capuche, coincé sur un problème
  toi: {
    body: '#5A6FB0',
    outfit: <g><path d="M -60 -236 Q 0 -190 60 -236" fill="none" stroke="#3E508A" strokeWidth={14} /><line x1={-14} y1={-206} x2={-18} y2={-140} stroke="#F4F1EA" strokeWidth={5} /><line x1={14} y1={-206} x2={18} y2={-140} stroke="#F4F1EA" strokeWidth={5} /></g>,
    hair: <path d="M -100 -22 Q -104 -104 -10 -110 Q 70 -112 100 -40 Q 90 -60 60 -70 Q 70 -50 40 -56 Q 0 -80 -40 -66 Q -30 -54 -56 -56 Q -84 -50 -100 -22 Z" fill="#3A2A1E" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />,
  },
};


// Gabarit « toon » (RicksClips) pour tout le casting ; la version en volume (Bean3D) a été écartée.
export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon' as const }]),
);
