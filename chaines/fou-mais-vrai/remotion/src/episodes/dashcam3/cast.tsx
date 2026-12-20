import React from 'react';
import type { BeanLook } from '../../characters/BeanBoard';
import { C } from '../../lib/theme';

// Apparences de l'épisode 36 (les caméras de tableau de bord russes). Personnages inventés, aucun portrait.
// Marionnettes v2 (`rig: 'toon2'`) : yeux à ±26 (repère de tête, rayon 100). Repère de la tenue : x ∈ ±80, y de -240 à 20.

const INK = C.ink;
const Uni: React.FC<{ c: string }> = ({ c }) => <rect x={-80} y={-240} width={160} height={260} fill={c} />;

// doudoune matelassée (le conducteur)
const Doudoune: React.FC<{ c: string; c2: string }> = ({ c, c2 }) => (
  <g>
    <Uni c={c} />
    {[-200, -160, -120, -80, -40].map((y) => <path key={y} d={`M -80 ${y} Q 0 ${y + 10} 80 ${y}`} stroke={c2} strokeWidth={5} fill="none" />)}
    <rect x={-4} y={-240} width={8} height={260} fill={c2} />
    <path d="M -46 -240 Q 0 -212 46 -240 L 40 -256 Q 0 -232 -40 -256 Z" fill={c2} stroke={INK} strokeWidth={3} />
  </g>
);
// survêtement à bandes (le faux piéton)
const Survet: React.FC = () => (
  <g>
    <Uni c="#1E2A5A" />
    {[-70, -60, -50].map((x) => <rect key={x} x={x} y={-240} width={5} height={260} fill="#F4F4F0" />)}
    {[50, 60, 70].map((x) => <rect key={x} x={x} y={-240} width={5} height={260} fill="#F4F4F0" />)}
    <rect x={-3} y={-240} width={6} height={150} fill="#C8C8D0" />
    <path d="M -30 -240 L 0 -224 L 30 -240" stroke="#F4F4F0" strokeWidth={6} fill="none" />
  </g>
);
// manteau long de babouchka
const Manteau: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <Uni c={c} />
    <path d="M -50 -240 Q 0 -200 50 -240 L 50 -222 Q 0 -186 -50 -222 Z" fill="#6A5A4A" stroke={INK} strokeWidth={3} />
    {[-190, -140, -90].map((y) => <circle key={y} cx={14} cy={y} r={7} fill="#2A2018" />)}
    <rect x={-80} y={-110} width={160} height={10} fill="rgba(0,0,0,0.15)" />
  </g>
);
// blouson de cuir noir
const Cuir: React.FC = () => (
  <g>
    <Uni c="#1E1E22" />
    <path d="M -30 -240 L -10 -120 L 10 -120 L 30 -240" stroke="#3A3A40" strokeWidth={6} fill="none" />
    <rect x={-80} y={-60} width={160} height={14} fill="#2A2A30" />
    <path d="M -60 -150 L -30 -150" stroke="#4A4A50" strokeWidth={4} />
  </g>
);
// uniforme de la police de la route : blouson bleu gris, gilet jaune fluo à bandes
const Dps: React.FC = () => (
  <g>
    <Uni c="#3A4A62" />
    <path d="M -80 -236 L -20 -236 L -14 20 L -80 20 Z M 80 -236 L 20 -236 L 14 20 L 80 20 Z" fill="#D8F020" stroke={INK} strokeWidth={4} />
    {[-150, -80].map((y) => <rect key={y} x={-80} y={y} width={160} height={12} fill="#E8E8E8" stroke={INK} strokeWidth={2} />)}
    <rect x={-70} y={-216} width={40} height={16} fill="#1E1E22" />
  </g>
);
const RobeJuge: React.FC = () => (
  <g>
    <Uni c="#1E1E24" />
    <path d="M -18 -238 L 0 -200 L 18 -238 Z" fill="#F4F1EA" stroke={INK} strokeWidth={3} />
  </g>
);
const Blouse: React.FC = () => (
  <g>
    <Uni c="#F4F4F0" />
    <polygon points="-26,-236 0,-180 26,-236" fill="#5A7AA8" stroke={INK} strokeWidth={3} />
    <path d="M -30 -236 L -50 -170 L -8 -100 M 30 -236 L 50 -170 L 8 -100" stroke={INK} strokeWidth={4} fill="none" />
    <rect x={30} y={-200} width={30} height={34} fill="none" stroke={INK} strokeWidth={3} />
    <rect x={38} y={-212} width={4} height={24} fill="#2A5AA8" />
  </g>
);
const Tablier: React.FC = () => (
  <g>
    <Uni c="#C8A8C8" />
    <path d="M -54 -210 L 54 -210 L 60 20 L -60 20 Z" fill="#3A8A6A" stroke={INK} strokeWidth={4} />
    <rect x={-18} y={-196} width={36} height={14} fill="#F4F4F0" />
  </g>
);
const Pull: React.FC<{ c: string; motif: string }> = ({ c, motif }) => (
  <g>
    <Uni c={c} />
    {[-200, -170].map((y) => <path key={y} d={`M -80 ${y} L -60 ${y - 12} L -40 ${y} L -20 ${y - 12} L 0 ${y} L 20 ${y - 12} L 40 ${y} L 60 ${y - 12} L 80 ${y}`} stroke={motif} strokeWidth={6} fill="none" />)}
  </g>
);

// ---- coiffures et chapeaux (repère de tête, rayon 100)
const Court = (c: string) => <path d="M -98 -26 Q -100 -104 0 -108 Q 100 -104 98 -26 Q 70 -74 0 -72 Q -70 -74 -98 -26 Z" fill={c} stroke={INK} strokeWidth={5} />;
const Chauve = (c: string) => <path d="M -100 10 Q -104 -40 -84 -60 Q -70 -30 -60 -10 Z M 100 10 Q 104 -40 84 -60 Q 70 -30 60 -10 Z" fill={c} stroke={INK} strokeWidth={4} />;
// chapka à oreillettes
const Chapka = (c: string, c2: string) => (
  <g>
    <path d="M -112 -24 Q -118 -150 0 -154 Q 118 -150 112 -24 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -112 -24 L -122 50 Q -112 64 -96 50 L -92 -20 Z M 112 -24 L 122 50 Q 112 64 96 50 L 92 -20 Z" fill={c2} stroke={INK} strokeWidth={4} />
    <path d="M -104 -64 Q 0 -96 104 -64 L 108 -30 Q 0 -60 -108 -30 Z" fill={c2} stroke={INK} strokeWidth={4} />
  </g>
);
// casquette plate
const Kepka = (c: string) => (
  <g>
    <path d="M -100 -44 Q -110 -138 0 -132 Q 110 -138 100 -44 Z" fill={c} stroke={INK} strokeWidth={5} />
    <path d="M -100 -48 Q -20 -44 70 -34 Q 122 -30 122 -44 Q 40 -70 -100 -64 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
// foulard noué sous le menton (babouchka)
const Foulard = (c: string, fleur: string) => (
  <g>
    <path d="M -108 30 Q -122 -128 0 -132 Q 122 -128 108 30 L 92 60 Q 96 -50 0 -64 Q -96 -50 -92 60 Z" fill={c} stroke={INK} strokeWidth={5} />
    {[[-60, -90], [10, -110], [70, -80], [-96, -10], [98, 0]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill={fleur} stroke={INK} strokeWidth={2} />)}
    <path d="M -20 100 L 0 118 L 20 100 L 10 140 L -10 140 Z" fill={c} stroke={INK} strokeWidth={4} />
  </g>
);
// casquette d'officier russe : grand plateau, bandeau rouge, visière noire
const Furajka = (c = '#2A3A5A') => (
  <g>
    <path d="M -128 -78 Q -136 -156 0 -164 Q 136 -156 128 -78 Q 0 -70 -128 -78 Z" fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-92} y={-84} width={184} height={28} fill="#C02424" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={-104} r={13} fill="#E0C050" stroke={INK} strokeWidth={3} />
    <path d="M -90 -56 Q 0 -68 90 -56 Q 80 -30 0 -34 Q -80 -30 -90 -56 Z" fill="#141414" stroke={INK} strokeWidth={4} />
  </g>
);
const Bouclettes = (c: string) => (
  <g fill={c} stroke={INK} strokeWidth={4}>
    {[[-86, -50], [-60, -92], [-20, -110], [24, -110], [62, -92], [88, -50], [-100, -6], [100, -6]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={30} />)}
  </g>
);

// ---- visages
const Moustache = (c: string, w = 40) => <path d={`M ${-w} 30 Q ${-w / 2} 12 0 24 Q ${w / 2} 12 ${w} 30 Q ${w / 2} 38 0 30 Q ${-w / 2} 38 ${-w} 30 Z`} fill={c} stroke={INK} strokeWidth={3} />;
const Fine = (c: string) => <path d="M -34 26 Q 0 16 34 26" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" />;
const Lunettes = <g fill="none" stroke={INK} strokeWidth={5}><circle cx={-26} cy={-6} r={22} /><circle cx={26} cy={-6} r={22} /><line x1={-4} y1={-6} x2={4} y2={-6} /></g>;
const Sourcils = (c: string) => <g stroke={c} strokeWidth={9} strokeLinecap="round"><line x1={-46} y1={-36} x2={-12} y2={-30} /><line x1={12} y1={-30} x2={46} y2={-36} /></g>;
const Bandage = <g><rect x={-104} y={-60} width={208} height={26} fill="#F4F4F0" stroke={INK} strokeWidth={3} transform="rotate(-8)" /><rect x={40} y={20} width={34} height={16} fill="#F4F4F0" stroke={INK} strokeWidth={2} /></g>;

const LOOKS2D: Record<string, BeanLook> = {
  // « toi », le conducteur (fil rouge) : doudoune bleue, chapka
  toi: { body: '#3A5A9A', outfit: <Doudoune c="#3A5A9A" c2="#2A4478" />, hair: Chapka('#6A4A30', '#8A6A4A'), face: Sourcils('#4a3424') },
  toiTete: { body: '#3A5A9A', outfit: <Doudoune c="#3A5A9A" c2="#2A4478" />, hair: Court('#5a3a24'), face: Sourcils('#4a3424') },
  // le faux piéton : survêtement, casquette plate, fine moustache
  pieton: { body: '#1E2A5A', outfit: <Survet />, hair: Kepka('#5A5A60'), face: <g>{Sourcils('#2a2018')}{Fine('#2a2018')}</g> },
  pietonB: { body: '#1E2A5A', outfit: <Survet />, hair: Kepka('#5A5A60'), face: <g>{Sourcils('#2a2018')}{Fine('#2a2018')}{Bandage}</g> },
  // faux témoins
  babouchka: { body: '#7A4A3A', outfit: <Manteau c="#7A4A3A" />, hair: Foulard('#C02A3A', '#F4D040'), face: Sourcils('#8a8a8a') },
  cuir: { body: '#1E1E22', outfit: <Cuir />, hair: Chauve('#3a3028'), face: <g>{Sourcils('#2a2018')}</g> },
  temoin3: { body: '#5A5A62', outfit: <Manteau c="#5A5A62" />, hair: Chapka('#3A3A3A', '#5A5A5A'), face: <g>{Sourcils('#2a2018')}{Moustache('#3a2a1a', 44)}</g> },
  // agent de la police de la route
  agent: { body: '#3A4A62', outfit: <Dps />, hair: Furajka(), face: <g>{Sourcils('#2a1e18')}{Moustache('#2a1e18', 46)}</g> },
  juge: { body: '#1E1E24', outfit: <RobeJuge />, hair: Court('#9A9A9A'), face: <g>{Lunettes}{Sourcils('#8a8a8a')}</g> },
  caissiere: { body: '#C8A8C8', outfit: <Tablier />, hair: Bouclettes('#C86A3A'), face: Sourcils('#8a4a2a') },
  savant: { body: '#F4F4F0', outfit: <Blouse />, hair: Chauve('#8A8078'), face: <g>{Lunettes}{Moustache('#8A8078', 40)}</g> },
  savante: { body: '#F4F4F0', outfit: <Blouse />, hair: Court('#2a1e18'), face: <g>{Lunettes}</g> },
  // habitants de Tcheliabinsk (fenêtre, trottoir)
  habitant: { body: '#8A3A3A', outfit: <Pull c="#8A3A3A" motif="#F4F1EA" />, hair: Court('#4a3424'), face: Sourcils('#4a3424') },
  habitante: { body: '#3A7A8A', outfit: <Manteau c="#3A7A8A" />, hair: Chapka('#E8E4DC', '#F4F1EA'), face: Sourcils('#6a4a2a') },
  blesse: { body: '#8A3A3A', outfit: <Pull c="#8A3A3A" motif="#F4F1EA" />, hair: Court('#4a3424'), face: <g>{Sourcils('#4a3424')}{Bandage}</g> },
};

export const LOOKS: Record<string, BeanLook> = Object.fromEntries(
  Object.entries(LOOKS2D).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]),
);
