import React from 'react';
import { C } from '../../lib/theme';
import { Cam, Plane, V3, planeMatrix, project } from '../../lib/camera';
import { DESK_Y } from './world';

// Accessoires plats posés sur le bureau (dessinés en cm dans le repère du bureau)
// et objets de papier qui se déplient au-dessus de la carte.

const flat = (at: V3, rot = 0): Plane => {
  const a = (rot * Math.PI) / 180;
  return { o: { x: at.x, y: DESK_Y + 0.8, z: at.z }, u: { x: Math.cos(a), y: 0, z: -Math.sin(a) }, v: { x: -Math.sin(a), y: 0, z: -Math.cos(a) } };
};

// Groupe SVG dessiné en cm à plat sur le bureau, centré sur `at`
export const OnDesk: React.FC<{ c: Cam; at: V3; rot?: number; scale?: number; opacity?: number; children: React.ReactNode }> = ({ c, at, rot = 0, scale = 1, opacity = 1, children }) => (
  <g transform={planeMatrix(c, flat(at, rot), 0, 0)} opacity={opacity}>
    <g transform={`scale(${scale})`}>{children}</g>
  </g>
);

const T: React.FC<{ x?: number; y: number; size: number; children: string; fill?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; spacing?: number }> = ({ x = 0, y, size, children, fill = C.ink, weight = 800, anchor = 'middle', spacing = 0 }) => (
  <text x={x} y={y} fontFamily="Nunito" fontWeight={weight} fontSize={size} fill={fill} textAnchor={anchor} letterSpacing={spacing}>{children}</text>
);

const shadow = (w: number, h: number) => <rect x={-w / 2 + 1.2} y={-h / 2 + 1.2} width={w} height={h} rx={0.6} fill="#000" opacity={0.28} />;

// Carte routière pliée, couverture Esso (cartes dessinées par General Drafting)
export const EssoMap: React.FC = () => (
  <g>
    {shadow(22, 32)}
    <rect x={-11} y={-16} width={22} height={32} rx={0.6} fill="#F4EEDC" stroke={C.ink} strokeWidth={0.5} />
    <rect x={-11} y={-16} width={22} height={9} fill="#C8141C" stroke={C.ink} strokeWidth={0.5} />
    <ellipse cx={0} cy={-11.5} rx={7} ry={3.4} fill="#F4EEDC" stroke="#1E3F8A" strokeWidth={0.8} />
    <T y={-10.4} size={3.4} weight={1000} fill="#1E3F8A" spacing={0.2}>ESSO</T>
    <T y={-2} size={2.2} weight={900}>CARTE ROUTIÈRE</T>
    <T y={1} size={1.8} weight={700}>NEW YORK</T>
    <path d="M -8 12 Q -3 4 2 8 T 9 4" fill="none" stroke="#D2402F" strokeWidth={0.9} />
    <path d="M -2 14 L 0 6" fill="none" stroke="#6B4A2A" strokeWidth={0.5} strokeDasharray="1 0.8" />
    <line x1={0} y1={-16} x2={0} y2={16} stroke="#000" strokeOpacity={0.12} strokeWidth={0.4} />
  </g>
);

// Tapette à souris, appâtée avec un bout de carte « AGLOE ». snap : 0 ouverte → 1 refermée
export const Mousetrap: React.FC<{ snap: number }> = ({ snap }) => {
  const barY = -14 + 26 * snap;
  return (
    <g>
      {shadow(18, 38)}
      <rect x={-9} y={-19} width={18} height={38} rx={1.2} fill="#D9A866" stroke={C.ink} strokeWidth={0.6} />
      {[-12, -4, 4, 12].map((y) => <line key={y} x1={-8} y1={y} x2={8} y2={y + 1} stroke="#B07E44" strokeWidth={0.3} />)}
      {/* appât : bout de carte */}
      <g transform="rotate(-6)">
        <rect x={-6.5} y={2} width={13} height={9} fill="#EFE2BF" stroke={C.ink} strokeWidth={0.4} />
        <path d="M -6 9 Q -1 6 6.5 6.5" fill="none" stroke="#D2402F" strokeWidth={0.7} />
        <T y={6} size={2.6} weight={1000}>AGLOE</T>
      </g>
      {/* ressort et arceau */}
      <rect x={-8} y={-1.4} width={16} height={2.8} rx={1.4} fill="#9AA0A6" stroke={C.ink} strokeWidth={0.4} />
      <rect x={-7.5} y={Math.min(barY, 0) - 0.4} width={15} height={Math.abs(barY) + 0.8} fill="none" stroke="#C9CED3" strokeWidth={0.9} />
      <rect x={-7.5} y={Math.min(barY, 0) - 0.4} width={15} height={Math.abs(barY) + 0.8} fill="none" stroke={C.ink} strokeWidth={0.25} />
      {snap > 0.95 && (
        <g stroke={C.ink} strokeWidth={0.6} strokeLinecap="round">
          <line x1={-12} y1={10} x2={-15} y2={8} />
          <line x1={12} y1={10} x2={15} y2={8} />
          <line x1={-12} y1={14} x2={-15} y2={15} />
          <line x1={12} y1={14} x2={15} y2={15} />
        </g>
      )}
    </g>
  );
};

// Coup de tampon rouge (k : ressort 0 → 1)
export const Stamp: React.FC<{ k: number; text: string; w?: number }> = ({ k, text, w = 34 }) => {
  if (k <= 0) return null;
  const s = 1 + (1 - Math.min(k, 1)) * 0.9;
  return (
    <g transform={`rotate(-12) scale(${s})`} opacity={Math.min(1, k * 1.4)}>
      <rect x={-w / 2} y={-6} width={w} height={12} rx={1.6} fill="none" stroke="#D0201C" strokeWidth={1.3} />
      <rect x={-w / 2 + 1.2} y={-4.8} width={w - 2.4} height={9.6} rx={1} fill="none" stroke="#D0201C" strokeWidth={0.5} />
      <T y={2.8} size={7.2} weight={1000} fill="#D0201C" spacing={0.4}>{text}</T>
    </g>
  );
};

// Le roman inspiré par Agloe
export const Book: React.FC = () => (
  <g>
    {shadow(18, 26)}
    <rect x={-9} y={-13} width={18} height={26} rx={0.8} fill="#2E5E8C" stroke={C.ink} strokeWidth={0.6} />
    <rect x={-9} y={-13} width={2} height={26} fill="#24496D" />
    <T x={1} y={-5} size={2.2} weight={900} fill="#FFFFFF">LA FACE CACHÉE</T>
    <T x={1} y={-2} size={2.2} weight={900} fill="#FFFFFF">DE MARGO</T>
    <path d="M -3 5 Q 1 2 5 6 T 7 9" fill="none" stroke="#F5D33A" strokeWidth={0.6} strokeDasharray="1 0.8" />
    <circle cx={5} cy={6} r={1.1} fill="#D0201C" />
    <T x={1} y={11} size={1.8} weight={800} fill="#F5D33A" spacing={0.3}>JOHN GREEN</T>
  </g>
);

// Fiche du registre officiel des noms de lieux (GNIS, USGS)
export const GnisCard: React.FC = () => (
  <g>
    {shadow(30, 40)}
    <rect x={-15} y={-20} width={30} height={40} rx={0.5} fill="#FBFAF6" stroke={C.ink} strokeWidth={0.5} />
    <rect x={-15} y={-20} width={30} height={7} fill="#2E6B3A" />
    <T y={-16.4} size={2} weight={900} fill="#FFFFFF" spacing={0.2}>U.S. GEOLOGICAL SURVEY</T>
    <T y={-14} size={1.25} weight={700} fill="#FFFFFF">REGISTRE OFFICIEL DES NOMS DE LIEUX</T>
    {([['Nom', 'Agloe (Not Official)'], ['État', 'New York'], ['Comté', 'Delaware'], ['Ajouté le', '25/02/2014']] as const).map(([k, v], i) => (
      <g key={k}>
        <T x={-13} y={-7 + i * 5.5} size={1.6} weight={700} anchor="start" fill="#6A6A6A">{k}</T>
        <T x={-4} y={-7 + i * 5.5} size={2.1} weight={i === 0 ? 1000 : 800} anchor="start">{v}</T>
        <line x1={-13} y1={-5.6 + i * 5.5} x2={13} y2={-5.6 + i * 5.5} stroke="#D8D4C8" strokeWidth={0.25} />
      </g>
    ))}
  </g>
);

// Maison de papier qui se déplie à la verticale au-dessus de la carte (k : 0 → 1)
export const PaperHouse: React.FC<{ c: Cam; at: V3; h: number; k: number; tint?: string }> = ({ c, at, h, k, tint = '#F4EEDC' }) => {
  if (k <= 0) return null;
  const base = project(c, at);
  if (base.s <= 0) return null;
  const s = (h * base.s) / 10;
  return (
    <g transform={`translate(${base.x} ${base.y}) scale(${s} ${s * Math.max(0.02, k)})`}>
      <ellipse cx={0} cy={0} rx={5} ry={0.8} fill="#000" opacity={0.18} />
      <path d="M -4 0 L -4 -6 L 0 -10 L 4 -6 L 4 0 Z" fill={tint} stroke={C.ink} strokeWidth={0.45} strokeLinejoin="round" />
      <rect x={-1} y={-3} width={2} height={3} fill="#A9693A" stroke={C.ink} strokeWidth={0.3} />
      <rect x={-3.2} y={-5} width={1.6} height={1.6} fill="#8FB8DE" stroke={C.ink} strokeWidth={0.3} />
      <rect x={1.6} y={-5} width={1.6} height={1.6} fill="#8FB8DE" stroke={C.ink} strokeWidth={0.3} />
      <line x1={-4} y1={0} x2={4} y2={0} stroke={C.ink} strokeWidth={0.5} />
    </g>
  );
};
