import React from 'react';
import { Bean, Expr } from '../../characters/Bean';
import { C } from '../../lib/theme';
import { blinking, breathe } from '../../lib/anim';
import { FONT } from '../../ui/fonts';
import { LOOKS, Who } from './cast';

// Décors de l'épisode 4, en 2D plein cadre : la porte à hublot, la petite pièce,
// l'open space, le tribunal, la une du journal, la conférence de presse.

export type Fig = { who: Who; x: number; y: number; scale: number; expr?: Expr; rotate?: number; look?: { x: number; y: number }; seed?: number; hands?: { l?: { x: number; y: number }; r?: { x: number; y: number } }; inHandR?: React.ReactNode; opacity?: number };

export const Figure: React.FC<{ f: Fig; frame: number }> = ({ f, frame }) => {
  const look = LOOKS[f.who];
  return (
    <g opacity={f.opacity ?? 1}>
      <Bean x={f.x} y={f.y} scale={f.scale} rotate={f.rotate ?? 0} body={look.body} outfit={look.outfit} hairBack={look.hairBack} hair={look.hair} face={look.face}
        expr={f.expr ?? 'neutre'} look={f.look} bob={breathe(frame, f.seed ?? 0)} blink={blinking(frame, f.seed ?? 0)} hands={f.hands} inHandR={f.inHandR} />
    </g>
  );
};

export const T: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; fill?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; rot?: number; opacity?: number; spacing?: number }> = ({ x, y, size, children, fill = C.ink, weight = 900, anchor = 'middle', rot = 0, opacity = 1, spacing = 0 }) => (
  <text x={x} y={y} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={fill} textAnchor={anchor} opacity={opacity} letterSpacing={spacing}>{children}</text>
);

export const Frame: React.FC<{ children: React.ReactNode; zoom?: { cx: number; cy: number; k: number }; bg?: string }> = ({ children, zoom = { cx: 540, cy: 960, k: 1 }, bg = '#1B1410' }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, backgroundColor: bg }}>
    <defs>
      <radialGradient id="vig4" cx={540} cy={860} r={1250} gradientUnits="userSpaceOnUse">
        <stop offset="0.55" stopColor="#0A0C12" stopOpacity="0" />
        <stop offset="1" stopColor="#0A0C12" stopOpacity="0.6" />
      </radialGradient>
    </defs>
    <g transform={`translate(540 960) scale(${zoom.k}) translate(${-zoom.cx} ${-zoom.cy})`}>{children}</g>
    <rect width={1080} height={1920} fill="url(#vig4)" />
  </svg>
);

// --- Objets
export const Clock: React.FC<{ x: number; y: number; r: number; frame: number; speed?: number }> = ({ x, y, r, frame, speed = 1 }) => {
  const a = (frame * 6 * speed * Math.PI) / 180;
  const b = (frame * 0.5 * speed * Math.PI) / 180;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#F4F1EA" stroke={C.ink} strokeWidth={8} />
      {Array.from({ length: 12 }, (_, i) => {
        const t = (i * 30 * Math.PI) / 180;
        return <line key={i} x1={x + Math.sin(t) * r * 0.78} y1={y - Math.cos(t) * r * 0.78} x2={x + Math.sin(t) * r * 0.9} y2={y - Math.cos(t) * r * 0.9} stroke={C.ink} strokeWidth={4} />;
      })}
      <line x1={x} y1={y} x2={x + Math.sin(b) * r * 0.5} y2={y - Math.cos(b) * r * 0.5} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin(a) * r * 0.75} y2={y - Math.cos(a) * r * 0.75} stroke="#B5302A" strokeWidth={4} strokeLinecap="round" />
      <circle cx={x} cy={y} r={6} fill={C.ink} />
    </g>
  );
};

export const Newspaper: React.FC = () => (
  <g>
    <rect x={-70} y={-50} width={140} height={100} fill="#F4F1EA" stroke={C.ink} strokeWidth={6} />
    <line x1={0} y1={-50} x2={0} y2={50} stroke={C.ink} strokeWidth={3} />
    {[-30, -14, 2, 18, 34].map((y) => <line key={y} x1={-60} y1={y} x2={-10} y2={y} stroke="#9A9A9A" strokeWidth={5} />)}
    {[-30, -14, 2, 18, 34].map((y) => <line key={`r${y}`} x1={10} y1={y} x2={60} y2={y} stroke="#9A9A9A" strokeWidth={5} />)}
  </g>
);

// Bureau vu de face (plateau + façade), avec ce qui est posé dessus
export const Desk: React.FC<{ x: number; y: number; w: number; items?: ('pc' | 'phone' | 'papers' | 'photo' | 'book' | 'report')[]; frame?: number }> = ({ x, y, w, items = [] }) => (
  <g>
    {items.includes('pc') && (
      <g>
        <rect x={x - 70} y={y - 150} width={140} height={100} rx={8} fill="#3A4450" stroke={C.ink} strokeWidth={6} />
        <rect x={x - 58} y={y - 138} width={116} height={76} fill="#9FD3E8" />
        <rect x={x - 12} y={y - 50} width={24} height={30} fill="#3A4450" />
      </g>
    )}
    {items.includes('book') && <rect x={x - 60} y={y - 54} width={120} height={34} rx={4} fill="#2F6B4A" stroke={C.ink} strokeWidth={5} />}
    {items.includes('papers') && <g><rect x={x + 70} y={y - 40} width={70} height={20} fill="#F4F1EA" stroke={C.ink} strokeWidth={4} /><rect x={x + 74} y={y - 58} width={64} height={18} fill="#F4F1EA" stroke={C.ink} strokeWidth={4} /></g>}
    {items.includes('phone') && <rect x={x - 150} y={y - 44} width={60} height={24} rx={6} fill="#2A2A2A" stroke={C.ink} strokeWidth={4} />}
    {items.includes('photo') && <g><rect x={x + 90} y={y - 100} width={50} height={60} fill="#C9A060" stroke={C.ink} strokeWidth={4} /><rect x={x + 96} y={y - 94} width={38} height={44} fill="#BFE3EC" /></g>}
    {items.includes('report') && <g><rect x={x - 50} y={y - 34} width={100} height={20} fill="#F4F1EA" stroke={C.ink} strokeWidth={4} /></g>}
    <rect x={x - w / 2} y={y - 20} width={w} height={22} fill="#B9A58A" stroke={C.ink} strokeWidth={6} />
    <rect x={x - w / 2 + 10} y={y + 2} width={w - 20} height={160} fill="#8A7A66" stroke={C.ink} strokeWidth={6} />
  </g>
);

// --- La petite pièce : murs gris, néon, horloge, une fenêtre aveugle
export const Piece: React.FC<{ frame: number; figs?: Fig[]; desk?: React.ComponentProps<typeof Desk>['items']; clockSpeed?: number; dusk?: number }> = ({ frame, figs = [], desk = [], clockSpeed = 1, dusk = 0 }) => (
  <g>
    <rect x={-400} y={0} width={1880} height={1320} fill="#BFC5C9" />
    <rect x={-400} y={1100} width={1880} height={40} fill="#9AA2A8" />
    <rect x={-400} y={1320} width={1880} height={800} fill="#7E868C" />
    {Array.from({ length: 16 }, (_, i) => <line key={i} x1={-400 + i * 120} y1={1320} x2={-400 + i * 120 + (i - 8) * 60} y2={2120} stroke="#6E767C" strokeWidth={4} />)}
    {/* néon */}
    <rect x={380} y={110} width={320} height={26} rx={10} fill="#F4FBFF" stroke={C.ink} strokeWidth={5} />
    <path d="M 380 136 L 200 700 L 880 700 L 700 136 Z" fill="#F4FBFF" opacity={0.12} />
    <Clock x={540} y={400} r={90} frame={frame} speed={clockSpeed} />
    {/* plinthe et prise */}
    <rect x={880} y={1000} width={40} height={60} rx={6} fill="#E8EEF2" stroke={C.ink} strokeWidth={4} />
    {[...figs].sort((a, b) => a.y - b.y).map((f, i) => <Figure key={i} f={f} frame={frame} />)}
    <Desk x={540} y={1240} w={520} items={desk} />
    {dusk > 0 && <rect x={-400} y={0} width={1880} height={2120} fill="#2A2050" opacity={0.45 * dusk} style={{ mixBlendMode: 'multiply' }} />}
  </g>
);

// --- La porte à hublot (cadre dans le cadre) : la pièce se voit à travers la vitre
export const Porte: React.FC<{ frame: number; inside: React.ReactNode; plate?: string; plateK?: number }> = ({ inside, plate = 'SALLE 4B', plateK = 1 }) => (
  <g>
    <defs>
      <clipPath id="hublot"><rect x={300} y={360} width={480} height={640} rx={40} /></clipPath>
    </defs>
    {/* couloir et porte métallique */}
    <rect x={0} y={0} width={1080} height={1920} fill="#5E6870" />
    <rect x={120} y={120} width={840} height={1800} fill="#8C979F" stroke={C.ink} strokeWidth={10} />
    <rect x={150} y={150} width={780} height={1770} fill="#A3AEB6" />
    <g clipPath="url(#hublot)">
      <g transform="translate(540 680) scale(0.44) translate(-540 -760)">{inside}</g>
      <path d="M 300 360 L 520 360 L 340 1000 L 300 1000 Z" fill="#FFFFFF" opacity={0.12} />
    </g>
    <rect x={300} y={360} width={480} height={640} rx={40} fill="none" stroke={C.ink} strokeWidth={14} />
    <rect x={290} y={350} width={500} height={660} rx={48} fill="none" stroke="#6E7880" strokeWidth={8} />
    {/* plaque */}
    <g transform={`translate(540 1100) scale(${plateK})`}>
      <rect x={-260} y={-50} width={520} height={100} rx={10} fill="#F4F1EA" stroke={C.ink} strokeWidth={7} />
      <T x={0} y={14} size={plate.length > 14 ? 30 : 46}>{plate}</T>
    </g>
    {/* poignée */}
    <rect x={780} y={1250} width={110} height={36} rx={18} fill="#D9DDE3" stroke={C.ink} strokeWidth={7} />
    <circle cx={800} cy={1268} r={26} fill="#C2C8CE" stroke={C.ink} strokeWidth={7} />
  </g>
);

// --- L'open space : rangées de bureaux, collègues affairés
export const OpenSpace: React.FC<{ frame: number; figs: Fig[]; front?: React.ReactNode }> = ({ frame, figs, front }) => (
  <g>
    <rect x={-400} y={0} width={1880} height={1100} fill="#DCE6EA" />
    {[100, 380, 660, 940].map((x) => (
      <g key={x}>
        <rect x={x - 100} y={200} width={200} height={420} fill="#BFE3F0" stroke={C.ink} strokeWidth={8} />
        <line x1={x} y1={200} x2={x} y2={620} stroke={C.ink} strokeWidth={6} />
      </g>
    ))}
    <rect x={-400} y={1100} width={1880} height={1000} fill="#B9A58A" />
    {[...figs].sort((a, b) => a.y - b.y).map((f, i) => <Figure key={i} f={f} frame={frame} />)}
    {front}
  </g>
);
