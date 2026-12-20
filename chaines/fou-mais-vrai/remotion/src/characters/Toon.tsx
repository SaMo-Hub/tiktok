import React from 'react';
import { C } from '../lib/theme';
import type { PExpr } from './Puppet';

// Marionnette « toon » au gabarit RicksClips (analyse : references/style-personnages-ricksclips.md).
// Tête ronde d'environ un tiers de la hauteur, corps en pilule, jambes en bâton, bras fins à mains
// rondes, traits du visage petits et groupés au centre. La tête penche indépendamment du corps.
// Repère : origine aux pieds, y vers le bas, sommet du crâne en y = -385 (comme `Puppet`).
// Tout ce qui est dans la tête (visage, cheveux, accessoires `look.face`/`hair`) est dessiné en
// coordonnées de tête de rayon 100, puis réduit à l'échelle HEAD_S.

type Pt = { x: number; y: number };

export const TOON = {
  HEAD_Y: -317, // centre de la tête
  HEAD_S: 0.7, // rayon réel de la tête = 70
  NECK_Y: -252, // pivot de l'inclinaison de la tête
  SH: { x: 40, y: -236 }, // épaules
  HIP: { x: 20, y: -126 }, // hanches
  SEAT_Y: -112, // bas du corps (assise)
};

const PILL_TOP = -272;
const PILL_BOT = -108;
const pill = `M -46 ${PILL_TOP + 46} A 46 46 0 0 1 46 ${PILL_TOP + 46} L 50 ${PILL_BOT - 50} A 50 50 0 0 1 -50 ${PILL_BOT - 50} Z`;

const ink = C.ink;
const stroke = (d: string, w = 7, key?: string | number, color: string = ink) => <path key={key} d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;

// ---------- visage (coordonnées de tête de rayon 100) ----------
const EX = 32; // écart des yeux
const EY = 2;
const MY = 42; // bouche
const DARK = '#3A1410';

type EyeKind = 'dot' | 'ring' | 'closed' | 'happy' | 'half' | 'wide';
const Eye: React.FC<{ s: 1 | -1; kind: EyeKind; look: Pt; small?: boolean }> = ({ s, kind, look, small }) => {
  const x = s * EX, y = EY;
  switch (kind) {
    case 'ring':
      return (
        <g>
          <circle cx={x} cy={y} r={15} fill="#fff" stroke={ink} strokeWidth={5.5} />
          <circle cx={x + look.x * 0.5} cy={y + look.y * 0.5} r={small ? 3.5 : 5} fill={ink} />
        </g>
      );
    case 'wide':
      return <ellipse cx={x + look.x * 0.6} cy={y + look.y * 0.6} rx={8.5} ry={12} fill={ink} />;
    case 'closed':
      return stroke(`M ${x - 13} ${y} Q ${x} ${y + 6} ${x + 13} ${y}`, 6.5);
    case 'happy':
      return stroke(`M ${x - 13} ${y + 5} Q ${x} ${y - 11} ${x + 13} ${y + 5}`, 6.5);
    case 'half':
      return (
        <g>
          <path d={`M ${x - 9 + look.x * 0.5} ${y - 1} A 9 9 0 0 0 ${x + 9 + look.x * 0.5} ${y - 1} Z`} fill={ink} />
          {stroke(`M ${x - 15} ${y - 2} L ${x + 15} ${y - 2}`, 6)}
        </g>
      );
    default:
      return <ellipse cx={x + look.x * 0.6} cy={y + look.y * 0.6} rx={7} ry={9.5} fill={ink} />;
  }
};

// Sourcil : (hauteur côté extérieur, hauteur côté intérieur), en y relatif
const Brow: React.FC<{ s: 1 | -1; outer: number; inner: number; w?: number }> = ({ s, outer, inner, w = 8.5 }) =>
  stroke(`M ${s * (EX + 15)} ${outer} Q ${s * EX} ${(outer + inner) / 2 - 3} ${s * (EX - 13)} ${inner}`, w);

const Mouth: React.FC<{ kind: string }> = ({ kind }) => {
  const y = MY;
  switch (kind) {
    case 'flat': return stroke(`M -11 ${y} L 11 ${y}`, 6);
    case 'smirk': return stroke(`M -12 ${y + 2} Q 4 ${y + 6} 17 ${y - 7}`, 6);
    case 'smile': return stroke(`M -16 ${y - 4} Q 0 ${y + 10} 16 ${y - 4}`, 6);
    case 'frown': return stroke(`M -12 ${y + 5} Q 0 ${y - 5} 12 ${y + 5}`, 6);
    case 'wavy': return stroke(`M -17 ${y} q 5.7 -6 11.3 0 q 5.7 6 11.3 0 q 5.7 -6 11.3 0`, 5.5);
    case 'side': return stroke(`M -4 ${y + 1} L 14 ${y - 2}`, 6);
    case 'o':
      return <ellipse cx={0} cy={y + 2} rx={8} ry={10} fill={DARK} stroke={ink} strokeWidth={5} />;
    case 'O':
      return <ellipse cx={0} cy={y + 4} rx={12} ry={15} fill={DARK} stroke={ink} strokeWidth={5.5} />;
    case 'D':
      return (
        <g>
          <path d={`M -22 ${y - 6} Q 0 ${y - 3} 22 ${y - 6} Q 20 ${y + 20} 0 ${y + 22} Q -20 ${y + 20} -22 ${y - 6} Z`} fill={DARK} stroke={ink} strokeWidth={5.5} strokeLinejoin="round" />
          <path d={`M -10 ${y + 15} Q 0 ${y + 7} 10 ${y + 15}`} fill="#E07A7A" />
        </g>
      );
    case 'laugh':
      return (
        <g>
          <path d={`M -28 ${y - 8} Q 0 ${y - 4} 28 ${y - 8} Q 26 ${y + 28} 0 ${y + 30} Q -26 ${y + 28} -28 ${y - 8} Z`} fill={DARK} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M -24 ${y - 7} Q 0 ${y - 4} 24 ${y - 7} L 22 ${y + 1} Q 0 ${y + 3} -22 ${y + 1} Z`} fill="#fff" />
          <path d={`M -12 ${y + 22} Q 0 ${y + 12} 12 ${y + 22}`} fill="#E07A7A" />
        </g>
      );
    case 'grin':
      return (
        <g>
          <path d={`M -30 ${y - 8} Q 0 ${y - 3} 30 ${y - 8} Q 26 ${y + 16} 0 ${y + 18} Q -26 ${y + 16} -30 ${y - 8} Z`} fill={DARK} stroke={ink} strokeWidth={5.5} strokeLinejoin="round" />
          <path d={`M -26 ${y - 6} Q 0 ${y - 2} 26 ${y - 6} L 24 ${y + 4} Q 0 ${y + 7} -24 ${y + 4} Z`} fill="#fff" />
          {[-14, -5, 5, 14].map((t) => <line key={t} x1={t} y1={y - 4} x2={t} y2={y + 5} stroke={ink} strokeWidth={2.5} />)}
        </g>
      );
    case 'teeth':
      return (
        <g>
          <rect x={-24} y={y - 10} width={48} height={22} rx={8} fill="#fff" stroke={ink} strokeWidth={5} />
          <line x1={-24} y1={y + 1} x2={24} y2={y + 1} stroke={ink} strokeWidth={3} />
          {[-12, 0, 12].map((t) => <line key={t} x1={t} y1={y - 10} x2={t} y2={y + 12} stroke={ink} strokeWidth={3} />)}
        </g>
      );
    default: return stroke(`M -10 ${y} Q 0 ${y + 5} 10 ${y}`, 6);
  }
};

type FaceSpec = { l: EyeKind; r: EyeKind; brows?: [number, number, number, number] | null; mouth: string; blush?: boolean; sweat?: boolean; tears?: boolean; look?: Pt; small?: boolean };

// Expressions (cf. analyse) : les sourcils et les paupières portent l'émotion, la bouche reste petite
const FACES: Record<string, FaceSpec> = {
  neutre: { l: 'dot', r: 'dot', brows: [-26, -27, -27, -26], mouth: 'neutral' },
  blase: { l: 'half', r: 'half', brows: [-20, -20, -20, -20], mouth: 'flat' },
  endormi: { l: 'closed', r: 'closed', brows: [-22, -24, -24, -22], mouth: 'o' },
  reve: { l: 'closed', r: 'closed', brows: [-24, -26, -26, -24], mouth: 'smile', blush: true },
  sournois: { l: 'half', r: 'half', brows: [-30, -18, -20, -34], mouth: 'smirk' },
  malin: { l: 'half', r: 'dot', brows: [-22, -22, -24, -38], mouth: 'smirk' },
  clin: { l: 'happy', r: 'dot', brows: [-24, -22, -26, -34], mouth: 'smirk', blush: true },
  joie: { l: 'happy', r: 'happy', brows: [-32, -36, -36, -32], mouth: 'D', blush: true },
  rire: { l: 'happy', r: 'happy', brows: [-34, -38, -38, -34], mouth: 'laugh', blush: true, tears: true },
  grin: { l: 'wide', r: 'wide', brows: [-34, -38, -38, -34], mouth: 'grin', blush: true },
  choc: { l: 'ring', r: 'ring', brows: [-44, -50, -50, -44], mouth: 'O' },
  inquiet: { l: 'ring', r: 'ring', brows: [-34, -44, -44, -34], mouth: 'wavy', sweat: true, small: true },
  peur: { l: 'ring', r: 'ring', brows: [-36, -48, -48, -36], mouth: 'teeth', sweat: true, small: true },
  gene: { l: 'dot', r: 'dot', brows: [-26, -34, -34, -26], mouth: 'wavy', blush: true, sweat: true },
  grimace: { l: 'happy', r: 'happy', brows: [-26, -30, -30, -26], mouth: 'teeth', sweat: true },
  colere: { l: 'dot', r: 'dot', brows: [-34, -16, -16, -34], mouth: 'frown' },
  pense: { l: 'dot', r: 'dot', brows: [-24, -24, -30, -40], mouth: 'side', look: { x: 8, y: -8 } },
};

export const ToonFace: React.FC<{ expr: PExpr; look?: Pt; talk?: boolean; blink?: boolean; extra?: React.ReactNode }> = ({ expr, look = { x: 0, y: 0 }, talk, blink, extra }) => {
  const f = FACES[expr] ?? FACES.neutre;
  const lk = f.look ? { x: f.look.x + look.x, y: f.look.y + look.y } : look;
  const shut = (k: EyeKind): EyeKind => (blink && (k === 'dot' || k === 'wide' || k === 'half') ? 'closed' : k);
  // la parole ouvre la bouche en alternance, sans perdre l'expression
  const mouth = talk ? (f.mouth === 'grin' || f.mouth === 'laugh' || f.mouth === 'D' ? f.mouth : 'o') : f.mouth;
  return (
    <g>
      {f.blush && [-1, 1].map((s) => <ellipse key={s} cx={s * 56} cy={26} rx={18} ry={10} fill="#F08A8A" opacity={0.55} />)}
      <Eye s={-1} kind={shut(f.l)} look={lk} small={f.small} />
      <Eye s={1} kind={shut(f.r)} look={lk} small={f.small} />
      {f.brows && (
        <>
          <Brow s={-1} outer={f.brows[0]} inner={f.brows[1]} />
          <Brow s={1} outer={f.brows[3]} inner={f.brows[2]} />
        </>
      )}
      {extra}
      <Mouth kind={mouth} />
      {f.tears && [-1, 1].map((s) => <path key={`t${s}`} d={`M ${s * 46} 8 q ${s * 9} 16 ${s * 3} 30 q ${s * -8} -9 ${s * -3} -30 Z`} fill="#8FD0F5" stroke={ink} strokeWidth={3} />)}
      {f.sweat && <path d="M 82 -42 q 13 24 0 37 q -13 -13 0 -37 Z" fill="#8FD0F5" stroke={ink} strokeWidth={4} />}
    </g>
  );
};

// ---------- membres ----------
const Limb: React.FC<{ from: Pt; to: Pt; bend: number; w: number }> = ({ from, to, bend, w }) => {
  const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
  const dx = to.x - from.x, dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const ex = mx + (-dy / len) * bend * len, ey = my + (dx / len) * bend * len;
  return <path d={`M ${from.x} ${from.y} Q ${ex} ${ey} ${to.x} ${to.y}`} fill="none" stroke={ink} strokeWidth={w} strokeLinecap="round" />;
};

export type ToonPose = 'debout' | 'assis';

export type ToonProps = {
  id: string;
  body: string;
  expr?: PExpr;
  look?: Pt;
  blink?: boolean | number; // v2 : 0 → 1 (0,5 = paupières à moitié fermées)
  talk?: boolean;
  light?: -1 | 1;
  tilt?: number; // inclinaison de la tête (degrés, positif = vers la droite de l'image)
  pose?: ToonPose;
  step?: number; // marche : -1 → 1
  hands?: { l?: Pt; r?: Pt };
  feet?: { l?: Pt; r?: Pt };
  outfit?: React.ReactNode;
  hairBack?: React.ReactNode;
  hair?: React.ReactNode;
  face?: React.ReactNode;
  flush?: number; // rougeur (gêne, colère) 0 → 1
  v2?: boolean; // gabarit v2 (rig 'toon2')
};

export const Toon: React.FC<ToonProps> = ({ id, body, expr = 'neutre', look, blink, talk, light = -1, tilt = 0, pose = 'debout', step = 0, hands, feet, outfit, hairBack, hair, face, flush = 0, v2 }) => {
  if (v2) return <Toon2 id={id} body={body} expr={expr} look={look} blink={blink} talk={talk} light={light} tilt={tilt} pose={pose} step={step} hands={hands} feet={feet} outfit={outfit} hairBack={hairBack} hair={hair} face={face} flush={flush} />;
  const lit = light < 0 ? 0 : 1;
  const { SH, HIP } = TOON;
  const hl = hands?.l ?? { x: -66, y: -142 };
  const hr = hands?.r ?? { x: 66, y: -142 };
  // pieds : debout, assis (genoux vers l'avant, pieds écartés) ou en marche
  const sitting = pose === 'assis';
  const fl = feet?.l ?? (sitting ? { x: -40, y: -6 } : { x: -24 + step * 16, y: -6 - Math.max(0, step) * 16 });
  const fr = feet?.r ?? (sitting ? { x: 40, y: -6 } : { x: 24 + step * 16, y: -6 - Math.max(0, -step) * 16 });
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-skin`} cx={lit ? 0.66 : 0.34} cy="0.3" r="0.85">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#F2EEE8" />
          <stop offset="1" stopColor="#C9C1B6" />
        </radialGradient>
        <linearGradient id={`${id}-body`} x1={lit ? 1 : 0} y1="0" x2={lit ? 0 : 1} y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id={`${id}-flush`} cx="0.5" cy="0.62" r="0.6">
          <stop offset="0" stopColor="#FF3B30" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FF3B30" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}><path d={pill} /></clipPath>
      </defs>
      {/* jambes (derrière le corps) et petits pieds */}
      <Limb from={{ x: -HIP.x, y: HIP.y }} to={fl} bend={sitting ? 0.12 : 0.04} w={7} />
      <Limb from={{ x: HIP.x, y: HIP.y }} to={fr} bend={sitting ? -0.12 : -0.04} w={7} />
      {[fl, fr].map((p, i) => <ellipse key={i} cx={p.x + (i ? 5 : -5)} cy={p.y} rx={12} ry={6} fill={ink} />)}
      {/* corps en pilule, tenue, modelé, ombre de la tête */}
      <path d={pill} fill={body} stroke={ink} strokeWidth={6} />
      <g clipPath={`url(#${id}-clip)`}>
        {outfit && <g transform="translate(0 -126) scale(0.6)">{outfit}</g>}
        <rect x={-60} y={PILL_TOP} width={120} height={PILL_BOT - PILL_TOP} fill={`url(#${id}-body)`} />
        <ellipse cx={lit ? -8 : 8} cy={PILL_TOP + 12} rx={52} ry={22} fill="#000" opacity={0.22} />
      </g>
      <path d={pill} fill="none" stroke={ink} strokeWidth={6} />
      {/* tête */}
      <g transform={`rotate(${tilt} 0 ${TOON.NECK_Y}) translate(0 ${TOON.HEAD_Y}) scale(${TOON.HEAD_S})`}>
        {hairBack}
        <circle r={100} fill={`url(#${id}-skin)`} stroke={ink} strokeWidth={8} />
        {flush > 0 && <circle r={96} fill={`url(#${id}-flush)`} opacity={flush} />}
        <ToonFace expr={expr} look={look} talk={talk} blink={!!blink} extra={face} />
        {hair}
      </g>
      {/* bras */}
      <Limb from={{ x: -SH.x, y: SH.y }} to={hl} bend={0.16} w={6.5} />
      <Limb from={{ x: SH.x, y: SH.y }} to={hr} bend={-0.16} w={6.5} />
      <circle cx={hl.x} cy={hl.y} r={10.5} fill={ink} />
      <circle cx={hr.x} cy={hr.y} r={10.5} fill={ink} />
    </g>
  );
};


// =====================================================================================
// Marionnette v2 (`rig: 'toon2'`) : règles mesurées sur 20 shorts RicksClips
// (references/claude-animated-shorts/reports/characters.md, passe du 03/11/2026).
// Repère inchangé : pieds en y = 0, sommet du crâne en y = -385, y vers le bas.
// 3,5 têtes de haut, tête en superellipse (h/w 0,94, crâne pointu, mâchoire pleine, menton rétréci,
// léger renflement du côté regardé), trait prune plus épais côté ombre et vers le bas (3:1),
// yeux rapprochés (0,26 W), pas de joues roses, membres en un trait, mains en points d'encre.
// =====================================================================================

export const TOON2 = {
  HEAD_Y: -330, // centre de la tête (rayon horizontal 58, vertical 54,5)
  HEAD_S: 0.58, // tête de rayon 100 (coordonnées de visage) réduite à 58 : largeur 116, hauteur 109 = 3,5 têtes
  NECK_Y: -282,
  SH: { x: 38, y: -254 }, // épaules (bord du torse)
  HIP: { x: 15, y: -162 },
  TORSO: { top: -284, bot: -154 },
  HAND_REST: { x: 60, y: -166 }, // main au repos (à gauche : x négatif)
  FOOT_X: 26,
};

export const INK2 = '#241726'; // prune, plus noir
const MOUTH2 = '#54212a';

const mixHex = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

// Contour en superellipse avec exposants distincts haut/bas, taper du menton et renflement latéral.
// (rapport §1.1 / §2.2) : y > 0 = bas.
const blobPts = (cx: number, cy: number, a: number, b: number, nTop: number, nBot: number, egg: number, asym: number, n = 128): Pt[] => {
  const pts: Pt[] = [];
  const sgn = (v: number) => (v < 0 ? -1 : 1);
  for (let i = 0; i < n; i++) {
    const th = (i / n) * Math.PI * 2;
    const c = Math.cos(th), sn = Math.sin(th);
    const nn = sn > 0 ? nBot : nTop;
    let X = sgn(c) * Math.abs(c) ** (2 / nn);
    const Y = sgn(sn) * Math.abs(sn) ** (2 / nn);
    X *= (1 + egg * Y) * (1 + asym * sgn(X));
    pts.push({ x: cx + a * X, y: cy + b * Y });
  }
  return pts;
};
const polyD = (pts: Pt[]) => 'M ' + pts.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' L ') + ' Z';

// Anneau d'encre d'épaisseur variable : w(φ) = w0 (1 + 0,5 cos(φ − θépais)), φ = angle de la normale
// (canvas : 0 = droite, 90° = bas). Rapport épais/fin = 3. θépais = 64° (bas droite) quand la lumière vient
// d'en haut à gauche, 116° sinon.
const inkRing = (pts: Pt[], center: Pt, w0: number, thick: number, color: string): React.ReactNode => {
  const n = pts.length;
  const outer: Pt[] = [], inner: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n], o = pts[(i + n - 1) % n];
    const tx = q.x - o.x, ty = q.y - o.y;
    const l = Math.hypot(tx, ty) || 1;
    let nx = ty / l, ny = -tx / l;
    if (nx * (p.x - center.x) + ny * (p.y - center.y) < 0) { nx = -nx; ny = -ny; }
    const w = w0 * (1 + 0.5 * Math.cos(Math.atan2(ny, nx) - thick));
    outer.push({ x: p.x + (nx * w) / 2, y: p.y + (ny * w) / 2 });
    inner.push({ x: p.x - (nx * w) / 2, y: p.y - (ny * w) / 2 });
  }
  return <path d={polyD(outer) + ' ' + polyD(inner)} fill={color} fillRule="evenodd" />;
};

// Trait effilé (sourcils) : de p0 (épais, w0) à p1 (fin, w1), courbe quadratique de contrôle pc
const taper = (p0: Pt, pc: Pt, p1: Pt, w0: number, w1: number, color: string): React.ReactNode => {
  const N = 12;
  const L: Pt[] = [], R: Pt[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t;
    const x = u * u * p0.x + 2 * u * t * pc.x + t * t * p1.x, y = u * u * p0.y + 2 * u * t * pc.y + t * t * p1.y;
    const dx = 2 * u * (pc.x - p0.x) + 2 * t * (p1.x - pc.x), dy = 2 * u * (pc.y - p0.y) + 2 * t * (p1.y - pc.y);
    const l = Math.hypot(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * t) / 2;
    L.push({ x: x + (dy / l) * w, y: y - (dx / l) * w });
    R.push({ x: x - (dy / l) * w, y: y + (dx / l) * w });
  }
  return (
    <g fill={color}>
      <path d={polyD([...L, ...R.reverse()])} />
      <circle cx={p0.x} cy={p0.y} r={w0 / 2} />
      <circle cx={p1.x} cy={p1.y} r={w1 / 2} />
    </g>
  );
};

const mouth2 = (kind: string, c: string, dark: string): React.ReactElement => {
  const st = (d: string, w = 7) => stroke(d, w, undefined, c);
  const y = MY;
  switch (kind) {
    case 'flat': return st(`M -11 ${y} L 11 ${y}`, 6);
    case 'smirk': return st(`M -12 ${y + 2} Q 4 ${y + 6} 17 ${y - 7}`, 6);
    case 'smile': return st(`M -16 ${y - 4} Q 0 ${y + 10} 16 ${y - 4}`, 6);
    case 'frown': return st(`M -12 ${y + 5} Q 0 ${y - 5} 12 ${y + 5}`, 6);
    case 'wavy': return st(`M -17 ${y} q 5.7 -6 11.3 0 q 5.7 6 11.3 0 q 5.7 -6 11.3 0`, 5.5);
    case 'side': return st(`M -4 ${y + 1} L 14 ${y - 2}`, 6);
    case 'o':
      return <ellipse cx={0} cy={y + 2} rx={8} ry={10} fill={dark} stroke={c} strokeWidth={5} />;
    case 'O':
      return <ellipse cx={0} cy={y + 4} rx={12} ry={15} fill={dark} stroke={c} strokeWidth={5.5} />;
    case 'D':
      return (
        <g>
          <path d={`M -22 ${y - 6} Q 0 ${y - 3} 22 ${y - 6} Q 20 ${y + 20} 0 ${y + 22} Q -20 ${y + 20} -22 ${y - 6} Z`} fill={dark} stroke={c} strokeWidth={5.5} strokeLinejoin="round" />
          <path d={`M -10 ${y + 15} Q 0 ${y + 7} 10 ${y + 15}`} fill="#E07A7A" />
        </g>
      );
    case 'laugh':
      return (
        <g>
          <path d={`M -28 ${y - 8} Q 0 ${y - 4} 28 ${y - 8} Q 26 ${y + 28} 0 ${y + 30} Q -26 ${y + 28} -28 ${y - 8} Z`} fill={dark} stroke={c} strokeWidth={6} strokeLinejoin="round" />
          <path d={`M -24 ${y - 7} Q 0 ${y - 4} 24 ${y - 7} L 22 ${y + 1} Q 0 ${y + 3} -22 ${y + 1} Z`} fill="#fff" />
          <path d={`M -12 ${y + 22} Q 0 ${y + 12} 12 ${y + 22}`} fill="#E07A7A" />
        </g>
      );
    case 'grin':
      return (
        <g>
          <path d={`M -30 ${y - 8} Q 0 ${y - 3} 30 ${y - 8} Q 26 ${y + 16} 0 ${y + 18} Q -26 ${y + 16} -30 ${y - 8} Z`} fill={dark} stroke={c} strokeWidth={5.5} strokeLinejoin="round" />
          <path d={`M -26 ${y - 6} Q 0 ${y - 2} 26 ${y - 6} L 24 ${y + 4} Q 0 ${y + 7} -24 ${y + 4} Z`} fill="#fff" />
          {[-14, -5, 5, 14].map((t) => <line key={t} x1={t} y1={y - 4} x2={t} y2={y + 5} stroke={c} strokeWidth={2.5} />)}
        </g>
      );
    case 'teeth':
      return (
        <g>
          <rect x={-24} y={y - 10} width={48} height={22} rx={8} fill="#fff" stroke={c} strokeWidth={5} />
          <line x1={-24} y1={y + 1} x2={24} y2={y + 1} stroke={c} strokeWidth={3} />
          {[-12, 0, 12].map((t) => <line key={t} x1={t} y1={y - 10} x2={t} y2={y + 12} stroke={c} strokeWidth={3} />)}
        </g>
      );
    default: return st(`M -10 ${y} Q 0 ${y + 5} 10 ${y}`, 6);
  }
};

// ---------- visage v2 (coordonnées de tête de rayon 100, largeur 200) ----------
const EX2 = 26; // 0,26 W d'écart entre les yeux
const EY2 = 0;
const SW2 = 5; // trait des détails internes
const BROW_K = 1.25; // les hauteurs de sourcils de FACES (yeux à +2) deviennent celles de v2 (yeux à 0, sourcils à ~ -0,2 W)

const Eye2: React.FC<{ s: 1 | -1; kind: EyeKind; look: Pt; small?: boolean; c: string; amt: number; sx: number }> = ({ s, kind, look, small, c, amt, sx }) => {
  const x = s * EX2, y = EY2;
  const squash = (child: React.ReactNode) => (amt > 0 && amt < 1 ? <g transform={`translate(${x} ${y}) scale(1 0.4) translate(${-x} ${-y})`}>{child}</g> : child);
  const lidded = amt >= 1 && (kind === 'dot' || kind === 'wide' || kind === 'half' || kind === 'ring');
  if (lidded) return stroke(`M ${x - 16} ${y} Q ${x} ${y + 5} ${x + 16} ${y}`, SW2, undefined, c);
  switch (kind) {
    case 'ring':
      return squash(
        <g>
          <circle cx={x} cy={y} r={21} fill="#fff" stroke={c} strokeWidth={4.5} />
          <circle cx={x + look.x * 0.5} cy={y + look.y * 0.5} r={small ? 3.5 : 5.5} fill={c} />
        </g>,
      );
    case 'wide':
      return squash(<ellipse cx={x + look.x * 0.6} cy={y + look.y * 0.6} rx={9.5} ry={13.5} fill={c} />);
    case 'closed':
      return stroke(`M ${x - 16} ${y} Q ${x} ${y + 6} ${x + 16} ${y}`, SW2, undefined, c);
    case 'happy':
      return stroke(`M ${x - 16} ${y + 5} Q ${x} ${y - 12} ${x + 16} ${y + 5}`, SW2, undefined, c);
    case 'half':
      // oeil à paupière : trait de paupière de 0,18 W et demi-disque dessous
      return squash(
        <g>
          <path d={`M ${x - 15 + look.x * 0.5} ${y - 2} A 15 10 0 0 0 ${x + 15 + look.x * 0.5} ${y - 2} Z`} fill={c} />
          {stroke(`M ${x - 18} ${y - 3} L ${x + 18} ${y - 3}`, SW2, undefined, c)}
        </g>,
      );
    default:
      return squash(<ellipse cx={x + look.x * 0.6} cy={y + look.y * 0.6} rx={8} ry={11.5} fill={c} />);
  }
  void sx;
};

export const ToonFace2: React.FC<{ expr: PExpr; look?: Pt; talk?: boolean; blink?: boolean | number; extra?: React.ReactNode; facing?: number; c?: string }> = ({ expr, look = { x: 0, y: 0 }, talk, blink, extra, facing = 0, c = INK2 }) => {
  const f = FACES[expr] ?? FACES.neutre;
  const lk = f.look ? { x: f.look.x + look.x, y: f.look.y + look.y } : look;
  const amt = blink === true ? 1 : blink ? Math.min(1, Number(blink)) : 0;
  const mouth = talk ? (f.mouth === 'grin' || f.mouth === 'laugh' || f.mouth === 'D' ? f.mouth : 'o') : f.mouth;
  const sx = 16 * facing; // traits décalés de 0,08 W vers le côté regardé
  const bx = (side: 1 | -1, outer: number, inner: number, o: number) => {
    // sourcil effilé : épais côté nez, fin côté oreille
    const yo = outer * BROW_K, yi = inner * BROW_K;
    return <g key={o}>{taper({ x: side * (EX2 - 17), y: yi }, { x: side * EX2, y: (yo + yi) / 2 - 3 }, { x: side * (EX2 + 18), y: yo }, 9.5, 4, c)}</g>;
  };
  return (
    <g>
      <g transform={`translate(${sx} 0)`}>
        <Eye2 s={-1} kind={f.l} look={lk} small={f.small} c={c} amt={amt} sx={sx} />
        <Eye2 s={1} kind={f.r} look={lk} small={f.small} c={c} amt={amt} sx={sx} />
        {f.brows && (
          <>
            {bx(-1, f.brows[0], f.brows[1], 0)}
            {bx(1, f.brows[3], f.brows[2], 1)}
          </>
        )}
        {extra}
        <g transform="translate(0 -4)">{mouth2(mouth, c, MOUTH2)}</g>
        {f.tears && [-1, 1].map((s) => <path key={`t${s}`} d={`M ${s * 44} 10 q ${s * 9} 16 ${s * 3} 30 q ${s * -8} -9 ${s * -3} -30 Z`} fill="#8FD0F5" stroke={c} strokeWidth={3} />)}
      </g>
      {f.sweat && <path d="M 78 -46 q 13 24 0 37 q -13 -13 0 -37 Z" fill="#8FD0F5" stroke={c} strokeWidth={4} />}
    </g>
  );
};

export type Toon2Props = Omit<ToonProps, 'v2'>;

export const Toon2: React.FC<Toon2Props> = ({ id, body, expr = 'neutre', look, blink, talk, light = -1, tilt = 0, pose = 'debout', step = 0, hands, feet, outfit, hairBack, hair, face, flush = 0 }) => {
  const lit = light < 0 ? 0 : 1;
  const { SH, HIP, TORSO, HAND_REST, FOOT_X } = TOON2;
  const sitting = pose === 'assis';
  // côté regardé : suit le regard, sinon léger quart de profil vers le côté de l'ombre
  const facing = look && look.x !== 0 ? Math.max(-1, Math.min(1, look.x / 6)) : -light * 0.35;
  const thick = ((light < 0 ? 64 : 116) * Math.PI) / 180;
  const hl = hands?.l ?? { x: -HAND_REST.x, y: HAND_REST.y };
  const hr = hands?.r ?? { x: HAND_REST.x, y: HAND_REST.y };
  const fl = feet?.l ?? (sitting ? { x: -42, y: -5 } : { x: -FOOT_X + step * 20, y: -5 - Math.max(0, step) * 18 });
  const fr = feet?.r ?? (sitting ? { x: 42, y: -5 } : { x: FOOT_X + step * 20, y: -5 - Math.max(0, -step) * 18 });
  const headPts = blobPts(0, 0, 100, 94, 1.75, 2.3, -0.12, 0.08 * facing);
  const headD = polyD(headPts);
  const torsoPts = blobPts(0, (TORSO.top + TORSO.bot) / 2, 47, (TORSO.bot - TORSO.top) / 2, 2.2, 2.6, 0.12, 0.04 * facing);
  const torsoD = polyD(torsoPts);
  const armC = mixHex(body, INK2, 0.68);
  const limb = (from: Pt, to: Pt, bend: number, w: number, color: string, key?: string) => {
    const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
    const dx = to.x - from.x, dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    return <path key={key} d={`M ${from.x} ${from.y} Q ${mx + (-dy / len) * bend * len} ${my + (dx / len) * bend * len} ${to.x} ${to.y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />;
  };
  const LIMB_W = 6.4; // 0,055 W
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-skin`} cx={lit ? 0.66 : 0.34} cy="0.3" r="0.85">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#FCF9F5" />
          <stop offset="1" stopColor="#E4DCE6" />
        </radialGradient>
        <linearGradient id={`${id}-body`} x1={lit ? 1 : 0} y1="0" x2={lit ? 0 : 1} y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
        <radialGradient id={`${id}-flush`} cx="0.5" cy="0.62" r="0.6">
          <stop offset="0" stopColor="#FF3B30" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FF3B30" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}><path d={torsoD} /></clipPath>
        <clipPath id={`${id}-hclip`}><path d={headD} /></clipPath>
      </defs>
      {/* jambes : un trait chacune, petits pieds en trait tourné vers l'extérieur */}
      {limb({ x: -HIP.x, y: HIP.y }, fl, sitting ? 0.16 : 0.04, LIMB_W, INK2, 'll')}
      {limb({ x: HIP.x, y: HIP.y }, fr, sitting ? -0.16 : -0.04, LIMB_W, INK2, 'lr')}
      {[fl, fr].map((p, i) => {
        const d = i ? 1 : -1;
        return <path key={i} d={`M ${p.x - d * 2} ${p.y} L ${p.x + d * 15} ${p.y}`} stroke={INK2} strokeWidth={8} strokeLinecap="round" fill="none" />;
      })}
      {/* torse en haricot : tenue, modelé, ombre de la tête, anneau d'encre */}
      <path d={torsoD} fill={body} />
      <g clipPath={`url(#${id}-clip)`}>
        {outfit && <g transform="translate(0 -164) scale(0.58 0.5)">{outfit}</g>}
        <rect x={-60} y={TORSO.top} width={120} height={TORSO.bot - TORSO.top} fill={`url(#${id}-body)`} />
        <ellipse cx={lit ? -6 : 6} cy={TORSO.top + 8} rx={44} ry={17} fill="#000" opacity={0.22} />
      </g>
      {inkRing(torsoPts, { x: 0, y: (TORSO.top + TORSO.bot) / 2 }, 6, thick, INK2)}
      {/* tête */}
      <g transform={`rotate(${tilt} 0 ${TOON2.NECK_Y}) translate(0 ${TOON2.HEAD_Y}) scale(${TOON2.HEAD_S})`}>
        {hairBack && <g transform="scale(1 0.95)">{hairBack}</g>}
        <path d={headD} fill={`url(#${id}-skin)`} />
        {flush > 0 && <g clipPath={`url(#${id}-hclip)`}><circle r={96} fill={`url(#${id}-flush)`} opacity={flush} /></g>}
        {inkRing(headPts, { x: 0, y: 0 }, 10.5, thick, INK2)}
        <ToonFace2 expr={expr} look={look} talk={talk} blink={blink} extra={face} facing={facing} />
        {hair && <g transform="scale(1 0.95)">{hair}</g>}
      </g>
      {/* bras : un trait, mains en points d'encre */}
      {limb({ x: -SH.x, y: SH.y }, hl, 0.14, LIMB_W, armC, 'al')}
      {limb({ x: SH.x, y: SH.y }, hr, -0.14, LIMB_W, armC, 'ar')}
      <circle cx={hl.x} cy={hl.y} r={6.4} fill={INK2} />
      <circle cx={hr.x} cy={hr.y} r={6.4} fill={INK2} />
    </g>
  );
};
