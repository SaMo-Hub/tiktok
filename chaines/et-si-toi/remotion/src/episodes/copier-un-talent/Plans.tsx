import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Chambre } from "../../decor/Chambre";
import { Cuisine } from "../../decor/Cuisine";
import { SalleDeBain } from "../../decor/SalleDeBain";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, Face, type Expression } from "../../rig/Face";
import { BONES, mixPose, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { Camera, Confettis, FondNuit } from "../../ui/Habillage";
import { Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const mot = (p: PlanProps, id: string, i: number) => {
  const l = p.m[id];
  if (l && l.length) return l[Math.min(i, l.length - 1)];
  return p.s[id] ?? 0;
};

const PECHE = C.liserePeche;
const FROID = C.lisereFroid;
const JAUNE = C.jaune;
const ROUGE = C.moins;
const VERT = C.plus;
const CYAN = C.cyan;
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const R = BONES.headR;

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode; cheveux?: Cheveux };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; tete?: React.ReactNode; opacity?: number }> = ({ p, look, expr, blink = 0, held, tete, opacity }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    held={held} tete={tete ?? look.tete} cheveux={look.cheveux} shadow={false} opacity={opacity} />
);

const E = EXPRESSIONS;
const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "dents" ? "cri" : "ovale" } : e;

const P = {
  debout: POSES.debout,
  surpris: POSES.surpris,
  assis: POSES.assis,
  mains: { ...POSES.debout, lean: -2, head: 8, armBack: [40, 100], armFront: [52, 96] },
  croise: { ...POSES.debout, lean: -4, head: -6, armBack: [30, 120], armFront: [36, 118] },
  filme: { ...POSES.debout, lean: -2, head: -6, armBack: [-10, 8], armFront: [128, 14] },
  applaudit: { ...POSES.debout, lean: 0, head: -4, armBack: [70, 70], armFront: [74, 66] },
  jongle: { ...POSES.debout, lean: -2, head: -10, armBack: [38, 70], armFront: [44, 70] },
  present: { ...POSES.debout, lean: 4, head: 4, armBack: [-14, 10], armFront: [70, 40] },
  gene: { ...POSES.debout, lean: 4, head: 10, armBack: [-20, 120], armFront: [30, 130] },
  pleure: { ...POSES.debout, lean: 12, head: 16, armBack: [40, 150], armFront: [46, 150] },
  fier: { ...POSES.debout, lean: -4, head: -8, armBack: [40, 100], armFront: [70, 40] },
  brandit: { ...POSES.debout, lean: -6, head: -12, armBack: [-150, 20], armFront: [160, -6] },
  pointe: { ...POSES.pointe, lean: 8, head: 4, armFront: [92, 0] },
  recule: { ...POSES.debout, lean: -14, head: -10, armBack: [-40, -100], armFront: [60, 100] },
  poele: { ...POSES.debout, lean: 2, head: 6, armBack: [-14, 10], armFront: [60, 40] },
  disco1: { lean: -4, head: -8, armBack: [30, 70], armFront: [160, 8], legBack: [-16, 10], legFront: [22, -12] },
  disco2: { lean: 8, head: 8, armBack: [-40, -60], armFront: [60, 110], legBack: [-6, 0], legFront: [30, -30] },
  dessine: { ...POSES.assis, lean: 10, head: 14, armBack: [30, 60], armFront: [65, 25] },
  micro: { ...POSES.debout, lean: -8, head: -10, armBack: [-60, 20], armFront: [30, 130] },
  genou: { ...POSES.debout, lean: -2, head: 10, armBack: [-40, 20], armFront: [40, 20], legFront: [70, -70] },
} satisfies Record<string, Pose>;

// Au piano : assis, les mains qui courent sur le clavier.
const joue = (f: number, vite = 1): Pose => ({
  ...POSES.assis, lean: 8, head: 6,
  armBack: [66 + Math.sin(f * 1.1 * vite + 1) * 7, 16 + Math.cos(f * 0.9 * vite) * 8],
  armFront: [74 + Math.sin(f * 1.3 * vite) * 7, 10 + Math.cos(f * 1.2 * vite + 2) * 9],
});

// ——— Habillages ———

const Pop: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; dur?: number; rot?: number }> = ({ f, x, y, text, color = JAUNE, size = 64, dur = 42, rot = 0 }) => {
  if (f < 0 || f > dur) return null;
  const k = ressort(f, 320, 10);
  const yy = y - f * 1.2;
  return (
    <text x={x} y={yy} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={size * 0.16}
      paintOrder="stroke fill" opacity={lin(f, dur - 10, dur, 1, 0)} transform={`translate(${x} ${yy}) rotate(${rot}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-yy})`}>{text}</text>
  );
};

const Pastille: React.FC<{ x: number; y: number; text: string; color: string; k: number; fs?: number }> = ({ x, y, text, color, k, fs = 52 }) => {
  if (k <= 0.01) return null;
  const w = text.length * fs * 0.62 + 56;
  const h = fs * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.6)}>
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={(h + 28) / 2} fill={color} opacity={0.25} style={{ filter: "blur(16px)" }} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#0D0D12" stroke={color} strokeWidth={6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

const TamponSvg: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; angle?: number }> = ({ f, x, y, text, color = ROUGE, size = 70, angle = -10 }) => {
  if (f < 0) return null;
  const s = ressort(f, 260, 11);
  const sc = interpolate(s, [0, 1], [2.4, 1]);
  const w = text.length * size * 0.64 + size * 0.7;
  const h = size * 1.35;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${sc})`} opacity={Math.min(1, f / 3)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * 0.16} fill="rgba(255,255,255,0.14)" stroke={color} strokeWidth={size * 0.1} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Note de musique.
const NoteMus: React.FC<{ x: number; y: number; s?: number; a?: number; color?: string; o?: number }> = ({ x, y, s = 1, a = 0, color = CREME, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={0} rx={22} ry={16} fill={color} transform="rotate(-20)" />
    <rect x={16} y={-86} width={8} height={86} fill={color} />
    <path d="M 24 -86 Q 58 -70 48 -36 Q 46 -60 24 -62 Z" fill={color} />
  </g>
);
// Notes qui s'envolent d'un point.
const Notes: React.FC<{ f: number; x: number; y: number; n?: number; s?: number; k?: number; color?: string }> = ({ f, x, y, n = 5, s = 1, k = 1, color = CREME }) => {
  if (k <= 0.01) return null;
  return (
    <g opacity={k}>
      {Array.from({ length: n }, (_, i) => {
        const t = (((f + i * 13) % 52) + 52) % 52;
        const xx = x + (random(`nx${i}`) - 0.5) * 260 * s + Math.sin((f + i * 7) / 6) * 24;
        return <NoteMus key={i} x={xx} y={y - t * 7 * s} s={s * (0.7 + 0.5 * random(`ns${i}`))} a={Math.sin((f + i * 5) / 8) * 16}
          color={i % 3 === 0 ? CYAN : color} o={interpolate(t, [0, 6, 38, 52], [0, 1, 1, 0])} />;
      })}
    </g>
  );
};

// Yeux qui s'allument (dans le repère de la tête) : le pouvoir est actif.
const YeuxBrillants: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0.01) return null;
  return (
    <g opacity={k}>
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <circle cx={R * 0.2 + sd * R * 0.32} cy={-2} r={R * 0.36} fill={CYAN} opacity={0.4} style={{ filter: "blur(10px)" }} />
          <circle cx={R * 0.2 + sd * R * 0.32} cy={-2} r={R * 0.12} fill="#E8FDFF" />
        </g>
      ))}
    </g>
  );
};

// Position des yeux d'un personnage à l'écran.
const yeux = (pl: Place) => {
  const h = jointWorld(pl, "head");
  return { x: h.x + R * 0.2 * pl.scale * (pl.facing ?? 1), y: h.y - 2 * pl.scale };
};

// Rayon du regard : cône cyan des yeux vers la cible, pointillés qui avancent, anneau de scan.
const Rayon: React.FC<{ f: number; x1: number; y1: number; x2: number; y2: number; k: number; larg?: number }> = ({ f, x1, y1, x2, y2, k, larg = 80 }) => {
  if (k <= 0.01) return null;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy);
  const nx = -dy / L;
  const ny = dx / L;
  const xe = x1 + dx * k;
  const ye = y1 + dy * k;
  const w = larg * k;
  return (
    <g>
      <path d={`M ${x1 + nx * 8} ${y1 + ny * 8} L ${xe + nx * w} ${ye + ny * w} L ${xe - nx * w} ${ye - ny * w} L ${x1 - nx * 8} ${y1 - ny * 8} Z`} fill={CYAN} opacity={0.22} style={{ filter: "blur(6px)" }} />
      <line x1={x1} y1={y1} x2={xe} y2={ye} stroke={CYAN} strokeWidth={7} strokeDasharray="26 18" strokeDashoffset={-f * 9} strokeLinecap="round" opacity={0.95} />
      {k > 0.98 && (
        <g transform={`translate(${x2} ${y2})`}>
          <circle r={larg * (0.7 + 0.25 * Math.sin(f / 3))} fill="none" stroke={CYAN} strokeWidth={6} opacity={0.85} />
          <circle r={larg * 1.15} fill="none" stroke={CYAN} strokeWidth={3} strokeDasharray="14 12" strokeDashoffset={f * 4} opacity={0.6} />
        </g>
      )}
    </g>
  );
};

// Petite barre de copie au-dessus d'une tête. t = progression 0..1.
const BarreCopie: React.FC<{ x: number; y: number; t: number; k: number; label?: string; fini?: string; erreur?: boolean; f?: number }> = ({
  x, y, t, k, label = "COPIE…", fini = "COPIÉ ✓", erreur, f = 0,
}) => {
  if (k <= 0.01) return null;
  const w = 340;
  const fin = t >= 1;
  const coul = erreur ? ROUGE : fin ? VERT : CYAN;
  const pc = Math.round(Math.min(1, t) * 100);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w / 2 - 6} y={-58} width={w + 12} height={112} rx={22} fill="#0D0D12" stroke={coul} strokeWidth={5} />
      {fin && !erreur ? (
        <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={VERT}>{fini}</text>
      ) : (
        <>
          <text x={-w / 2 + 14} y={-14} fontFamily={FONT} fontWeight={900} fontSize={30} fill={coul} opacity={erreur && Math.floor(f / 6) % 2 ? 0.4 : 1}>{label}</text>
          <text x={w / 2 - 14} y={-14} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF">{pc} %</text>
          <rect x={-w / 2 + 14} y={6} width={w - 28} height={30} rx={15} fill="#262633" />
          <rect x={-w / 2 + 14} y={6} width={Math.max(30, (w - 28) * Math.min(1, t))} height={30} rx={15} fill={coul} opacity={t > 0 ? 1 : 0} />
        </>
      )}
    </g>
  );
};

// Icône de fichier (coin plié) avec un nom.
const Fichier: React.FC<{ x: number; y: number; s?: number; nom?: string; color?: string; icone?: React.ReactNode }> = ({ x, y, s = 1, nom, color = CYAN, icone }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -46 -60 L 22 -60 L 46 -36 L 46 60 L -46 60 Z" fill="#F7F7FA" stroke={NOIR} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 22 -60 L 22 -36 L 46 -36 Z" fill="#C9CDD8" stroke={NOIR} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-46} y={26} width={92} height={22} fill={color} />
    {icone && <g transform="translate(0 -12)">{icone}</g>}
    {nom && <text x={0} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF" stroke={NOIR} strokeWidth={6} paintOrder="stroke fill">{nom}</text>}
  </g>
);

// Toque de chef (dans le repère de la tête).
const ToqueChef: React.FC = () => (
  <g>
    <rect x={-R * 0.78} y={-R * 1.12} width={R * 1.56} height={R * 0.42} rx={10} fill="#F2F2F2" stroke="#BFC3CC" strokeWidth={5} />
    <circle cx={-R * 0.45} cy={-R * 1.35} r={R * 0.42} fill="#FFFFFF" />
    <circle cx={R * 0.05} cy={-R * 1.55} r={R * 0.5} fill="#FFFFFF" />
    <circle cx={R * 0.52} cy={-R * 1.33} r={R * 0.4} fill="#FFFFFF" />
    <rect x={-R * 0.7} y={-R * 1.3} width={R * 1.4} height={R * 0.3} fill="#FFFFFF" />
  </g>
);
// Béret du pianiste.
const Beret: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.98} ${-R * 0.48} Q ${-R * 0.3} ${-R * 1.4} ${R * 0.96} ${-R * 0.62} Q ${R * 0.1} ${-R * 0.44} ${-R * 0.98} ${-R * 0.48} Z`} fill="#8E2A3A" />
    <rect x={-6} y={-R * 1.1} width={12} height={22} rx={5} fill="#8E2A3A" transform="rotate(14)" />
  </g>
);
// Nœud papillon (repère de la tête, sous le menton).
const Noeud: React.FC = () => (
  <g transform={`translate(${R * 0.1} ${R * 1.28})`}>
    <path d="M 0 0 L -30 -18 L -30 18 Z M 0 0 L 30 -18 L 30 18 Z" fill="#C8413B" />
    <circle r={8} fill="#A2302C" />
  </g>
);

// Téléphone tenu (écran allumé).
const Tel: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s}) rotate(-8)`}>
    <rect x={-24} y={-80} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-72} width={34} height={66} rx={4} fill="#BFE6FF" />
    <circle cx={0} cy={-40} r={40} fill="#BFE6FF" opacity={0.25} style={{ filter: "blur(10px)" }} />
  </g>
);

// Étincelles cyan autour d'un point (mains qui « savent »).
const Etincelles: React.FC<{ f: number; x: number; y: number; k?: number; r?: number }> = ({ f, x, y, k = 1, r = 70 }) => {
  if (k <= 0.01) return null;
  return (
    <g opacity={k}>
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 + f / 9;
        const rr = r * (0.6 + 0.4 * Math.sin(f / 4 + i * 2));
        const sz = 9 + 5 * Math.sin(f / 3 + i);
        return <path key={i} transform={`translate(${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr})`} d={`M 0 ${-sz} L ${sz * 0.3} 0 L 0 ${sz} L ${-sz * 0.3} 0 Z M ${-sz} 0 L 0 ${sz * 0.3} L ${sz} 0 L 0 ${-sz * 0.3} Z`} fill="#E8FDFF" />;
      })}
    </g>
  );
};

// ——— La gare et le piano ———

const SOL = 1560;

const Gare: React.FC<{ blur?: number }> = ({ blur = 10 }) => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
      <defs>
        <linearGradient id="murGare" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1A2038" />
          <stop offset="1" stopColor="#3A3048" />
        </linearGradient>
        <linearGradient id="verriere" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B5680" />
          <stop offset="1" stopColor="#24324E" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#murGare)" />
      {[0, 1, 2].map((i) => {
        const x = 40 + i * 350;
        return (
          <g key={i}>
            <path d={`M ${x} 1250 L ${x} 640 A 150 150 0 0 1 ${x + 300} 640 L ${x + 300} 1250 Z`} fill="url(#verriere)" />
            {[1, 2, 3].map((c) => <rect key={c} x={x + c * 75 - 4} y={500} width={8} height={750} fill="#1A2034" />)}
            {[1, 2, 3, 4, 5].map((r) => <rect key={r} x={x} y={640 + r * 110} width={300} height={8} fill="#1A2034" />)}
          </g>
        );
      })}
      {/* tableau des départs */}
      <rect x={560} y={1010} width={460} height={200} rx={8} fill="#0B0C12" />
      {[0, 1, 2, 3].map((r) => <rect key={r} x={584} y={1034 + r * 42} width={300 - r * 40} height={24} fill="#E8B830" opacity={0.75} />)}
      {/* horloge */}
      <circle cx={250} cy={1000} r={86} fill="#EDE6D6" stroke="#2A2A36" strokeWidth={16} />
      <line x1={250} y1={1000} x2={250} y2={940} stroke="#2A2A36" strokeWidth={10} />
      <line x1={250} y1={1000} x2={296} y2={1018} stroke="#2A2A36" strokeWidth={10} />
      {/* lampes */}
      {[180, 540, 900].map((x) => <circle key={x} cx={x} cy={520} r={60} fill="#FFD9A0" opacity={0.55} />)}
      <rect y={1250} width={W} height={SOL - 1250} fill="#2E2838" />
      <rect y={SOL} width={W} height={H - SOL} fill="#1C1824" />
      <rect y={SOL} width={W} height={10} fill="#5A4E66" opacity={0.6} />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(255,200,140,0.12) 0%, transparent 55%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(4,4,12,0.7) 100%)" }} />
  </AbsoluteFill>
);

// Piano droit vu de profil : le clavier dépasse vers la droite (côté pianiste).
const PX = 470; // bord droit du meuble
const CLAVIER_Y = SOL - 250;
const Piano: React.FC = () => (
  <g>
    <ellipse cx={PX - 20} cy={SOL + 6} rx={240} ry={18} fill="#000" opacity={0.35} />
    {/* meuble */}
    <rect x={PX - 190} y={SOL - 560} width={190} height={560} rx={10} fill="#2A1914" />
    <rect x={PX - 14} y={SOL - 560} width={14} height={560} fill={PECHE} opacity={0.55} />
    <rect x={PX - 200} y={SOL - 576} width={210} height={26} rx={8} fill="#3A231B" />
    {/* pupitre et partition */}
    <path d={`M ${PX} ${CLAVIER_Y - 70} L ${PX + 22} ${CLAVIER_Y - 230} L ${PX + 40} ${CLAVIER_Y - 226} L ${PX + 16} ${CLAVIER_Y - 66} Z`} fill="#3A231B" />
    <path d={`M ${PX + 26} ${CLAVIER_Y - 222} L ${PX + 52} ${CLAVIER_Y - 330} L ${PX + 68} ${CLAVIER_Y - 326} L ${PX + 42} ${CLAVIER_Y - 218} Z`} fill={CREME} />
    {/* clavier */}
    <rect x={PX - 10} y={CLAVIER_Y} width={150} height={40} rx={6} fill="#2A1914" />
    <rect x={PX - 4} y={CLAVIER_Y - 12} width={140} height={16} rx={4} fill="#F4F0E6" />
    {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={PX + 4 + i * 22} y={CLAVIER_Y - 20} width={12} height={10} rx={2} fill="#111" />)}
    <rect x={PX + 110} y={CLAVIER_Y + 40} width={20} height={SOL - CLAVIER_Y - 40} fill="#2A1914" />
    <rect x={PX + 30} y={SOL - 40} width={40} height={14} rx={4} fill="#C9A24A" />
  </g>
);
const Banc: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 90} y={SOL - 130} width={180} height={28} rx={8} fill="#3A231B" />
    <rect x={x - 78} y={SOL - 102} width={16} height={102} fill="#2A1914" />
    <rect x={x + 62} y={SOL - 102} width={16} height={102} fill="#2A1914" />
  </g>
);

const SIEGE = { x: 760, y: SOL, scale: 1, facing: -1 as const };
const MAINS_PIANO = { x: 560, y: CLAVIER_Y - 14 };

// Les passants qui filment (au fond).
type Passant = { x: number; s: number; outfit: Outfit; cheveux?: Cheveux; filme: boolean; seed: number };
const PASSANTS: Passant[] = [
  { x: 610, s: 0.5, outfit: "gilet", cheveux: { couleur: "#3A2A22", style: "carre" }, filme: true, seed: 1 },
  { x: 900, s: 0.56, outfit: "pull", filme: true, seed: 2 },
  { x: 1010, s: 0.5, outfit: "sweatVert", filme: false, seed: 3 },
  { x: 120, s: 0.48, outfit: "chemise", cheveux: { couleur: "#6B4A2A", style: "queue" }, filme: true, seed: 4 },
];
const Passants: React.FC<{ f: number; k: number; applaudit?: boolean; y?: number }> = ({ f, k, applaudit, y = SOL - 70 }) => (
  <g>
    {PASSANTS.map((ps, i) => {
      const filme = ps.filme && k > 0.5;
      const clap = applaudit && !ps.filme;
      const pose: Pose = clap
        ? { ...P.applaudit, armFront: [74 + Math.sin(f * 1.2 + i) * 14, 66], armBack: [70 - Math.sin(f * 1.2 + i) * 14, 70] }
        : filme ? mixPose(P.debout, P.filme, Math.min(1, (k - 0.5) * 2)) : withLean(P.debout, breathe(f + i * 9));
      return (
        <g key={i}>
          <Stickman x={ps.x} y={y} scale={ps.s} facing={ps.x > 600 ? -1 : 1} pose={pose} expr={clap ? E.joie : { ...E.choc, look: { x: 0.4, y: 0.3 } }}
            blink={blinkAt(f, ps.seed)} outfit={ps.outfit} rims={[{ dx: 8, dy: -6, color: FROID }]} cheveux={ps.cheveux} shadow={false}
            held={filme ? <Tel s={1.6} /> : undefined} opacity={0.9} />
          {filme && Math.floor((f + i * 13) / 4) % 11 === 0 && (
            <circle cx={jointWorld({ x: ps.x, y, scale: ps.s, facing: ps.x > 600 ? -1 : 1, pose }, "handFront").x} cy={jointWorld({ x: ps.x, y, scale: ps.s, facing: ps.x > 600 ? -1 : 1, pose }, "handFront").y - 40}
              r={46} fill="#FFFFFF" opacity={0.85} style={{ filter: "blur(8px)" }} />
          )}
        </g>
      );
    })}
  </g>
);

// Scène de la gare : le héros au piano (ouverture et fin, même cadrage).
const ScPiano: React.FC<{ f: number; toi?: Place; exprToi: Expression; children?: React.ReactNode; notes?: number; held?: React.ReactNode }> = ({ f, toi, exprToi, children, notes = 1 }) => (
  <AbsoluteFill>
    <Gare />
    <Svg>
      <Passants f={f} k={1} />
      <Piano />
      <Banc x={SIEGE.x} />
      {toi && <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 3)} />}
      <Notes f={f} x={PX + 40} y={CLAVIER_Y - 260} n={6} k={notes} />
      {children}
    </Svg>
  </AbsoluteFill>
);

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tCours = mot(p, "s01b", 7);
  const toi: Place = { ...SIEGE, pose: joue(f, 1.4) };
  const expr = exprAt(f, [[0, { ...E.ebahi, look: { x: 0.7, y: 0.7 } }], [p.s["s01b"] ?? 40, { ...E.panique, look: { x: -0.4, y: 0.1 } }]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.08} origin="62% 66%">
        <ScPiano f={f} toi={toi} exprToi={expr}>
          <Etincelles f={f} x={MAINS_PIANO.x} y={MAINS_PIANO.y} r={80} />
          <Pop f={f - tCours} x={830} y={720} text="0 COURS" color={ROUGE} size={84} dur={60} rot={-6} />
        </ScPiano>
      </Camera>
    </AbsoluteFill>
  );
};

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tAssis = Math.max(30, d - 44);
  const marche = f < tAssis;
  const x = marche ? interpolate(f, [0, tAssis], [1180, SIEGE.x + 30], clamp) : interpolate(f, [tAssis, tAssis + 10], [SIEGE.x + 30, SIEGE.x], clamp);
  const pose: Pose = marche ? walkPose(f, 0.42) : poseAt(f, FPS, [[tAssis, walkPose(tAssis, 0.42)], [tAssis + 1, joue(f, 1.4)]], 260);
  const toi: Place = { x, y: SOL, scale: 1, facing: -1, pose };
  const expr = exprAt(f, [[0, { ...E.fier, look: { x: 0.2, y: -0.2 } }], [tAssis - 10, { ...E.choc, look: { x: 0.6, y: 0.4 } }], [tAssis + 8, { ...E.ebahi, look: { x: 0.7, y: 0.7 } }]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.03} to={1.0} origin="62% 66%">
        <ScPiano f={f} toi={toi} exprToi={expr} notes={lin(f, tAssis + 4, tAssis + 14)}>
          <Etincelles f={f} x={MAINS_PIANO.x} y={MAINS_PIANO.y} r={80} k={lin(f, tAssis + 4, tAssis + 12)} />
        </ScPiano>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La règle ———

const Balles: React.FC<{ f: number; x: number; y: number; k?: number; s?: number }> = ({ f, x, y, k = 1, s = 1 }) => {
  if (k <= 0.01) return null;
  const coul = ["#E8434B", JAUNE, CYAN];
  return (
    <g opacity={k}>
      {[0, 1, 2].map((i) => {
        const ph = f * 0.16 + (i * Math.PI * 2) / 3;
        const bx = x + Math.cos(ph) * 70 * s;
        const by = y - Math.abs(Math.sin(ph)) * 210 * s;
        return <circle key={i} cx={bx} cy={by} r={24 * s} fill={coul[i]} stroke={NOIR} strokeWidth={5} />;
      })}
    </g>
  );
};

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tReg = mot(p, "s02", 4);
  const tCop = mot(p, "s02", 9);
  const toi: Place = { x: 290, y: 1520, scale: 0.85, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tCop, P.jongle]], 200), breathe(f)) };
  const lui: Place = { x: 800, y: 1520, scale: 0.85, facing: -1, pose: { ...P.jongle, armFront: [44 + Math.sin(f * 0.32) * 10, 70], armBack: [38 - Math.sin(f * 0.32) * 10, 70] } };
  const o = yeux(toi);
  const hl = jointWorld(lui, "head");
  const kR = lin(f, tReg, tReg + 8) * lin(f, tCop + 6, tCop + 14, 1, 0);
  const t = lin(f, tReg + 4, tCop);
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: 1, y: 0 } }], [tReg, { ...E.concentre, look: { x: 1, y: 0 } }], [tCop, E.fier]]);
  const posF = { x: interpolate(t, [0, 1], [hl.x, o.x]), y: interpolate(t, [0, 1], [hl.y - 60, o.y - 60]) - Math.sin(t * Math.PI) * 120 };
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 55%">
        <Svg>
          <Pastille x={540} y={560} text="1 REGARD = 1 TALENT" color={JAUNE} k={ressort(f - 2, 240, 12)} fs={56} />
          <Perso p={lui} look={{ outfit: "pull", rims: [{ dx: 10, dy: -8, color: FROID }] }} expr={{ ...E.joie, look: { x: 0, y: -0.8 } }} blink={blinkAt(f, 5)} />
          <Balles f={f} x={jointWorld(lui, "handFront").x + 30} y={jointWorld(lui, "handFront").y - 20} s={0.85} />
          <Rayon f={f} x1={o.x} y1={o.y} x2={hl.x} y2={hl.y} k={kR} larg={70} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} tete={<YeuxBrillants k={kR} />} />
          <Balles f={f + 9} x={jointWorld(toi, "handFront").x - 20} y={jointWorld(toi, "handFront").y - 20} s={0.85} k={lin(f, tCop, tCop + 6)} />
          {f >= tReg + 4 && f < tCop && <Fichier x={posF.x} y={posF.y} s={0.8} nom="JONGLAGE" />}
          <BarreCopie x={o.x + 30} y={o.y - 230} t={t} k={ressort(f - tReg, 260, 13) * lin(f, d - 8, d, 1, 0)} f={f} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Les cartes : fenêtre de copie de fichier ———

type Icone = "note" | "toque" | "boule";
const IconeTalent: React.FC<{ type: Icone; s?: number }> = ({ type, s = 1 }) => (
  <g transform={`scale(${s})`}>
    {type === "note" && <NoteMus x={-10} y={20} s={0.9} color={NOIR} />}
    {type === "toque" && (
      <g transform="translate(0 30) scale(0.5)">
        <ToqueChef />
      </g>
    )}
    {type === "boule" && (
      <g>
        <circle r={30} fill="#B8C0D8" stroke={NOIR} strokeWidth={4} />
        <path d="M -30 0 L 30 0 M -26 -14 L 26 -14 M -26 14 L 26 14 M 0 -30 L 0 30 M -14 -26 L -14 26 M 14 -26 L 14 26" stroke="#5A6080" strokeWidth={3} />
        <circle cx={-10} cy={-10} r={6} fill="#FFFFFF" />
      </g>
    )}
  </g>
);

export const CarteCopie: React.FC<PlanProps & { n: number; sujet: string; fichier: string; auteur: string; icone: Icone; idc: string; couleur: string }> = (p) => {
  const { f, d, n, sujet, fichier, auteur, icone, idc, couleur } = p;
  const kM = ressort(f, 150, 11);
  const balance = Math.sin(f / 5) * 4 * Math.exp(-f / 18);
  const tSujet = Math.max(8, Math.min(mot(p, idc, 3), d - 40));
  const t0 = tSujet + 4;
  const t1 = Math.max(t0 + 12, d - 22);
  const t = lin(f, t0, t1);
  const tTampon = d - 11;
  const X = 540;
  const T = 500;
  const CW = 900;
  const CH = 820;
  const A = { x: X - 300, y: T + 450 };
  const B = { x: X + 300, y: T + 450 };
  const fx = interpolate(t, [0, 1], [A.x, B.x]);
  const fy = A.y - Math.sin(t * Math.PI) * 30;
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(127,227,240,0.14) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%" shake={f >= tTampon && f < tTampon + 6 ? 8 : 0}>
        <Svg>
          <g transform={`translate(0 ${(1 - kM) * -1500}) rotate(${balance - 2} ${X} ${T})`}>
            <rect x={X - CW / 2 + 16} y={T + 22} width={CW} height={CH} rx={34} fill="#000" opacity={0.4} />
            <rect x={X - CW / 2} y={T} width={CW} height={CH} rx={34} fill="#ECEFF4" />
            {/* barre de titre */}
            <path d={`M ${X - CW / 2} ${T + 34} A 34 34 0 0 1 ${X - CW / 2 + 34} ${T} L ${X + CW / 2 - 34} ${T} A 34 34 0 0 1 ${X + CW / 2} ${T + 34} L ${X + CW / 2} ${T + 80} L ${X - CW / 2} ${T + 80} Z`} fill="#D3D8E2" />
            {["#E8574B", "#E8B830", "#3EB85A"].map((c, i) => <circle key={c} cx={X - CW / 2 + 46 + i * 44} cy={T + 40} r={15} fill={c} />)}
            <text x={X + 40} y={T + 52} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#5A6070">Copie en cours…</text>
            <text x={X} y={T + 210} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={118} fill={NOIR}>COPIE N°{n}</text>
            <g transform={`translate(${X} ${T + 300}) scale(${ressort(f - tSujet, 280, 12)})`}>
              <rect x={-(sujet.length * 19 + 50)} y={-44} width={sujet.length * 38 + 100} height={88} rx={44} fill={couleur} />
              <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill="#FFFFFF" letterSpacing={2}>{sujet}</text>
            </g>
            {/* source → toi */}
            <circle cx={A.x} cy={A.y} r={74} fill="#2A2A36" />
            <g transform={`translate(${A.x} ${A.y})`}><IconeTalent type={icone} s={1.3} /></g>
            <circle cx={A.x} cy={A.y} r={74} fill="none" stroke={couleur} strokeWidth={8} />
            <circle cx={B.x} cy={B.y} r={74} fill={C.silhouette} />
            <g transform={`translate(${B.x - 6} ${B.y + 4}) scale(0.62)`}><Face r={R} expr={t >= 1 ? E.joie : { ...E.choc, look: { x: -0.8, y: 0 } }} /></g>
            <circle cx={B.x} cy={B.y} r={74} fill="none" stroke={C.sweatBleu} strokeWidth={8} />
            <text x={B.x} y={B.y + 116} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#5A6070">TOI</text>
            <path d={`M ${A.x + 96} ${A.y} L ${B.x - 96} ${B.y}`} stroke="#B5BCCB" strokeWidth={6} strokeDasharray="16 14" />
            {f >= t0 && t < 1 && <Fichier x={fx} y={fy} s={0.85} icone={<IconeTalent type={icone} s={0.6} />} color={couleur} />}
            <text x={X} y={T + 590} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#3A4050">{fichier}</text>
            {/* progression */}
            <rect x={X - 380} y={T + 630} width={620} height={44} rx={22} fill="#D3D8E2" />
            <rect x={X - 380} y={T + 630} width={Math.max(44, 620 * t)} height={44} rx={22} fill={t >= 1 ? VERT : CYAN} opacity={f >= t0 ? 1 : 0} />
            <text x={X + 380} y={T + 666} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={44} fill={NOIR}>{Math.round(t * 100)} %</text>
            {t >= 1 && <text x={X} y={T + 750} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#6A7080">AUTEUR : {auteur}</text>}
            <TamponSvg f={f - tTampon} x={X + 170} y={T + 470} text="PAS À TOI" color={ROUGE} size={88} angle={-12} />
          </g>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Copie n°1 : le pianiste de la gare ———

const PIANISTE: Look = { outfit: "costume", rims: [{ dx: 10, dy: -8, color: FROID }], tete: <Beret /> };

export const GarePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tReg = mot(p, "s03", 8);
  const tSec = mot(p, "s03", 10);
  const tSait = p.s["s03b"] ?? d - 30;
  const lui: Place = { ...SIEGE, pose: joue(f, 1.2) };
  const toi: Place = { x: 990, y: SOL + 20, scale: 0.92, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tSait, P.mains]], 220), breathe(f)) };
  const o = yeux(toi);
  const kR = lin(f, tReg, tReg + 8) * lin(f, tSait, tSait + 6, 1, 0);
  const t = lin(f, tReg + 2, tSait);
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: 1, y: 0.4 } }], [tReg, { ...E.concentre, look: { x: 1, y: 0.4 } }], [tSait, { ...E.ebahi, look: { x: 0.6, y: 0.8 } }], [tSait + 20, E.fier]]);
  const mf = jointWorld(toi, "handFront");
  const mb = jointWorld(toi, "handBack");
  return (
    <AbsoluteFill>
      <Gare />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="60% 60%">
        <Svg>
          <Passants f={f} k={0} />
          <Piano />
          <Banc x={SIEGE.x} />
          <Perso p={lui} look={PIANISTE} expr={{ ...E.joie, look: { x: 0.6, y: 0.6 } }} blink={blinkAt(f, 4)} />
          <Notes f={f} x={PX + 40} y={CLAVIER_Y - 260} n={5} />
          <Rayon f={f} x1={o.x} y1={o.y} x2={MAINS_PIANO.x + 40} y2={MAINS_PIANO.y} k={kR} larg={70} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} tete={<YeuxBrillants k={kR} />} />
          <Pop f={f - tSec} x={760} y={760} text="1 SECONDE" color={CYAN} size={64} dur={36} />
          <Etincelles f={f} x={mf.x} y={mf.y} k={lin(f, tSait, tSait + 6)} r={60} />
          <Etincelles f={f + 20} x={mb.x} y={mb.y} k={lin(f, tSait, tSait + 6)} r={60} />
          <BarreCopie x={860} y={o.y - 200} t={t} k={ressort(f - tReg, 260, 13)} label="PIANO…" f={f} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// Bulle de pensée « RIEN. » (un trait plat).
const PenseeVide: React.FC<{ x: number; y: number; k: number; f: number }> = ({ x, y, k, f }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle cx={110} cy={170} r={14} fill={CREME} />
      <circle cx={80} cy={124} r={22} fill={CREME} />
      <ellipse cx={0} cy={0} rx={200} ry={100} fill={CREME} />
      <path d={`M -150 10 L -50 10 L -36 ${10 - 6 * Math.sin(f / 2)} L -20 10 L 150 10`} stroke={NOIR} strokeWidth={8} fill="none" strokeLinecap="round" />
      <text x={0} y={-30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={NOIR}>RIEN.</text>
    </g>
  );
};

export const Applaudit: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tFilm = mot(p, "s03c", 2);
  const tClap = mot(p, "s03c", 4);
  const tToi = mot(p, "s03c", 5);
  const tRien = mot(p, "s03c", 10);
  const tDix = p.s["s03d"] ?? d - 50;
  const tTiens = mot(p, "s03d", 7);
  const toi: Place = { ...SIEGE, pose: joue(f, 1.4) };
  const lui: Place = { x: 230, y: SOL + 10, scale: 0.92, facing: 1, pose: withLean(P.croise, breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.fier, look: { x: 0.6, y: 0.6 } }], [tToi, { ...E.inquiet, look: { x: -0.6, y: 0 } }], [tRien, { ...E.gene, look: { x: 0, y: 0.4 } }], [tDix, { ...E.gene, look: { x: 1, y: 0 } }]]);
  const exprLui = exprAt(f, [[0, { ...E.choc, look: { x: 1, y: 0 } }], [tDix, { ...E.rage, look: { x: 1, y: 0.2 } }]]);
  return (
    <AbsoluteFill>
      <Gare />
      <Camera f={f} d={d} from={1.08} to={1.14} origin="58% 62%">
        <Svg>
          <Passants f={f} k={lin(f, tFilm - 4, tFilm + 6)} applaudit={f >= tClap} />
          <Piano />
          <Banc x={SIEGE.x} />
          {f >= tDix - 8 && <Perso p={{ ...lui, x: lin(f, tDix - 8, tDix + 4, -80, 230) }} look={PIANISTE} expr={exprLui} blink={blinkAt(f, 4)} />}
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 3)} />
          <Notes f={f} x={PX + 40} y={CLAVIER_Y - 260} n={6} />
          <Etincelles f={f} x={MAINS_PIANO.x} y={MAINS_PIANO.y} r={70} />
          {[0, 1, 2].map((i) => <Pop key={i} f={f - tClap - i * 7} x={[930, 640, 1010][i]} y={[880, 820, 1060][i]} text="CLAP" color="#FFFFFF" size={54} dur={30} rot={[-10, 8, -4][i]} />)}
          <PenseeVide x={720} y={720} k={ressort(f - tRien + 4, 240, 12) * lin(f, tDix - 4, tDix, 1, 0)} f={f} />
          <Pastille x={460} y={760} text="10 ANS DE TRAVAIL" color={JAUNE} k={ressort(f - tDix - 4, 260, 12)} fs={46} />
          <TamponSvg f={f - tTiens} x={640} y={1000} text="PAS À TOI" color={ROUGE} size={80} angle={-10} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Copie n°2 : le chef à la télé, puis le repas ———

const CHEF: Look = { outfit: "blouse", rims: [{ dx: 10, dy: -8, color: FROID }], tete: <ToqueChef /> };
const Poele: React.FC<{ f: number; flamme?: boolean }> = ({ f, flamme = true }) => (
  <g>
    <rect x={-6} y={-8} width={90} height={16} rx={8} fill="#2A2A30" transform="rotate(-8)" />
    <ellipse cx={130} cy={-18} rx={62} ry={18} fill="#3A3A44" />
    <ellipse cx={130} cy={-24} rx={52} ry={10} fill="#1E1E24" />
    {flamme && [0, 1, 2].map((i) => (
      <path key={i} transform={`translate(${100 + i * 30} ${-30}) scale(${0.8 + 0.3 * Math.sin(f / 2 + i)})`} d="M 0 0 C -14 -20 -6 -40 0 -64 C 8 -40 16 -24 0 0 Z" fill={i === 1 ? JAUNE : "#E8803A"} />
    ))}
    <ellipse cx={130 + Math.sin(f / 5) * 10} cy={-60 - Math.abs(Math.sin(f / 6)) * 70} rx={20} ry={10} fill="#E8B060" />
  </g>
);

const Tele: React.FC<{ f: number; x: number; y: number; w: number; h: number; children: React.ReactNode }> = ({ f, x, y, w, h, children }) => (
  <g>
    <rect x={x - 40} y={y + h + 20} width={w + 80} height={1560 - (y + h + 20)} fill="#3A2A24" />
    <rect x={x - 18} y={y - 18} width={w + 36} height={h + 36} rx={16} fill="#0E0E14" />
    <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <rect width={w} height={h} fill="#4A3A52" />
      {children}
      <rect width={w} height={h} fill="#7FB8E8" opacity={0.06 + 0.03 * Math.sin(f / 3)} />
    </svg>
    <rect x={x + 16} y={y + 16} width={120} height={40} rx={8} fill={ROUGE} />
    <text x={x + 76} y={y + 46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#FFFFFF">TOP CHEF</text>
  </g>
);

export const TelePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tReg = mot(p, "s04", 1);
  const tB = p.s["s04b"] ?? d / 2;
  const tEt = mot(p, "s04b", 8);
  if (f < tB) {
    const toi: Place = { x: 900, y: SOL + 40, scale: 0.95, facing: -1, pose: withLean(P.debout, breathe(f)) };
    const o = yeux(toi);
    const kR = lin(f, tReg, tReg + 8);
    const t = lin(f, tReg + 2, tB - 4);
    const chef: Place = { x: 230, y: 330, scale: 0.42, facing: 1, pose: { ...P.poele, armFront: [60 + Math.sin(f / 4) * 14, 40] } };
    return (
      <AbsoluteFill>
        <Salon blur={12} />
        <Camera f={f} d={tB} from={1.0} to={1.06} origin="45% 50%">
          <Svg>
            <Tele f={f} x={110} y={760} w={560} h={400}>
              <rect y={300} width={560} height={100} fill="#6A5A60" />
              <Perso p={chef} look={CHEF} expr={{ ...E.fier, look: { x: 0.6, y: 0.4 } }} blink={blinkAt(f, 6)} held={<Poele f={f} />} />
              {[0, 1, 2].map((i) => <path key={i} transform={`translate(${430 + i * 40} 70) scale(0.5)`} d="M 0 -40 L 12 -12 L 42 -12 L 18 6 L 26 36 L 0 18 L -26 36 L -18 6 L -42 -12 L -12 -12 Z" fill={JAUNE} />)}
            </Tele>
            <Rayon f={f} x1={o.x} y1={o.y} x2={430} y2={960} k={kR} larg={90} />
            <Perso p={toi} look={TOI} expr={exprAt(f, [[0, { ...E.choc, look: { x: 1, y: 0.2 } }], [tReg, { ...E.concentre, look: { x: 1, y: 0.2 } }]])} blink={blinkAt(f, 2)} tete={<YeuxBrillants k={kR} />} />
            <BarreCopie x={800} y={o.y - 200} t={t} k={ressort(f - tReg, 260, 13)} label="CUISINE…" f={f} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const g = f - tB;
  const toi: Place = { x: 470, y: SOL + 40, scale: 1, facing: 1, pose: { ...P.poele, armFront: [60 + Math.sin(g / 3) * 12, 40], lean: 2 + breathe(g) } };
  return (
    <AbsoluteFill>
      <Cuisine blur={12} />
      <Camera f={g} d={d - tB} from={1.06} to={1.0} origin="50% 55%">
        <Svg>
          <Perso p={toi} look={TOI} expr={exprAt(g, [[0, E.concentre], [tEt - tB, E.fier]])} blink={blinkAt(g, 2)} tete={<ToqueChef />} held={<Poele f={g} />} />
          <rect x={0} y={1330} width={W} height={40} fill="#9A8A7A" />
          <rect x={0} y={1370} width={W} height={300} fill="#5A4A40" />
          {[200, 540, 880].map((x, i) => (
            <g key={x} transform={`translate(${x} 1322) scale(${ressort(g - 6 - i * 5, 300, 12)})`}>
              <ellipse rx={110} ry={22} fill="#F7F7FA" stroke="#BFC3CC" strokeWidth={4} />
              <ellipse cy={-10} rx={40} ry={20} fill={["#8E4A2A", "#3E9A5A", "#C8413B"][i]} />
              <circle cx={-56} cy={-6} r={7} fill="#E8B830" /><circle cx={50} cy={-4} r={6} fill="#3E9A5A" /><circle cx={-30} cy={4} r={5} fill="#C8413B" />
            </g>
          ))}
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${380 + i * 160} 640) scale(${ressort(g - (tEt - tB) - i * 4, 320, 10)})`}>
              <path d="M 0 -60 L 18 -18 L 62 -18 L 26 8 L 38 52 L 0 26 L -38 52 L -26 8 L -62 -18 L -18 -18 Z" fill={JAUNE} stroke={NOIR} strokeWidth={6} strokeLinejoin="round" />
            </g>
          ))}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

const MAMAN: Look = { outfit: "gilet", rims: [{ dx: 10, dy: -8, color: FROID }], cheveux: { couleur: "#5A3A2A", style: "chignon" } };

export const Repas: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tQ = p.s["s04c"] ?? 0;
  const tQfin = p.s["s04d"] ?? d - 40;
  const tReg = mot(p, "s04d", 5);
  const mere: Place = { x: 330, y: SOL, scale: 0.95, facing: 1, pose: withLean(f < tQfin ? { ...P.assis, armBack: [60, 90], armFront: [70, 92], lean: -6, head: -6 } : { ...P.assis, armBack: [40, 60], armFront: [50, 60] }, breathe(f)) };
  const toi: Place = { x: 830, y: SOL + 30, scale: 0.98, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.present], [tQfin, P.gene]], 200), breathe(f)) };
  const exprM: Expression = parle(f, tQ, tQfin - 6, { ...E.ebahi, fx: { joues: true, larmes: "coule" } });
  const exprT = exprAt(f, [[0, E.fier], [tQfin - 2, { ...E.gene, look: { x: 0.6, y: 0.2 } }]]);
  return (
    <AbsoluteFill>
      <Salon blur={14} />
      <Camera f={f} d={d} from={1.02} to={1.08} origin="50% 60%">
        <Svg>
          <Perso p={mere} look={MAMAN} expr={exprM} blink={blinkAt(f, 7)} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} tete={<ToqueChef />} />
          {/* table */}
          <rect x={60} y={1340} width={700} height={30} rx={8} fill="#8E6A4E" />
          <rect x={80} y={1370} width={660} height={200} fill="#6E4E3A" />
          <g transform="translate(420 1332)">
            <ellipse rx={130} ry={24} fill="#F7F7FA" stroke="#BFC3CC" strokeWidth={4} />
            <ellipse cy={-12} rx={50} ry={24} fill="#8E4A2A" />
            <path d="M -30 -30 Q 0 -60 30 -30" stroke="#3E9A5A" strokeWidth={8} fill="none" />
            <circle cx={-70} cy={-4} r={8} fill="#E8B830" /><circle cx={66} cy={-6} r={7} fill="#C8413B" />
          </g>
          <Pastille x={420} y={1230} text="RECETTE DU CHEF" color={ROUGE} k={ressort(f - tReg, 260, 12)} fs={40} />
          <Pop f={f - tQ - 4} x={300} y={820} text="!!!" color={JAUNE} size={80} dur={30} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Copie n°3 : la danse au mariage ———

const SalleFete: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", filter: "blur(8px)", transform: "scale(1.04)" }}>
      <defs>
        <linearGradient id="murFete" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24143A" />
          <stop offset="1" stopColor="#3A2048" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#murFete)" />
      {[0, 1].map((r) => (
        <path key={r} d={`M -20 ${560 + r * 120} Q 540 ${720 + r * 120} 1100 ${560 + r * 120}`} stroke="#2A1A30" strokeWidth={4} fill="none" />
      ))}
      {Array.from({ length: 24 }, (_, i) => {
        const r = i % 2;
        const t = (Math.floor(i / 2) + 0.5) / 12;
        const x = -20 + t * 1120;
        const y = 560 + r * 120 + 4 * t * (1 - t) * 160;
        return <circle key={i} cx={x} cy={y} r={14} fill={["#FFD27A", "#FF7AC8", "#7FE3F0"][i % 3]} opacity={0.6 + 0.4 * Math.sin(f / 5 + i)} />;
      })}
      <rect x={100} y={1000} width={240} height={330} fill="#F4ECDB" opacity={0.25} />
      <rect x={760} y={1000} width={240} height={330} fill="#F4ECDB" opacity={0.25} />
      <rect y={1330} width={W} height={H - 1330} fill="#1A1222" />
    </svg>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", mixBlendMode: "screen" }}>
      {[0, 1, 2].map((i) => {
        const x0 = 200 + i * 340;
        const sw = Math.sin(f / 18 + i * 1.9) * 200;
        return <path key={i} d={`M ${x0 - 16} 470 L ${x0 + 16} 470 L ${x0 + sw + 170} 1600 L ${x0 + sw - 170} 1600 Z`} fill={["#FF7AC8", "#7FE3F0", "#FFD27A"][i]} opacity={0.12} />;
      })}
    </svg>
  </AbsoluteFill>
);

const BouleDisco: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <line x1={0} y1={-200} x2={0} y2={-60} stroke="#2A2A36" strokeWidth={6} />
    <circle r={62} fill="#9AA2BC" />
    {Array.from({ length: 6 }, (_, i) => <line key={`h${i}`} x1={-62} y1={-50 + i * 20} x2={62} y2={-50 + i * 20} stroke="#5A6080" strokeWidth={3} />)}
    {Array.from({ length: 7 }, (_, i) => {
      const xx = (((i * 20 + f * 3) % 140) + 140) % 140 - 70;
      return <line key={`v${i}`} x1={xx} y1={-58} x2={xx} y2={58} stroke="#5A6080" strokeWidth={3} opacity={Math.abs(xx) < 60 ? 1 : 0} />;
    })}
    {[0, 1, 2].map((i) => <circle key={i} cx={-30 + i * 26} cy={-24 + ((i * 17) % 30)} r={7} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.sin(f / 3 + i * 2)} />)}
  </g>
);

const SOLF = 1620;
const Dalles: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <g>
    {Array.from({ length: 6 }, (_, c) =>
      Array.from({ length: 3 }, (_, r) => {
        const on = k > 0 && (c + r + Math.floor(f / 6)) % 3 === 0;
        return <rect key={`${c}-${r}`} x={c * 180} y={SOLF - 10 + r * 100} width={176} height={96} fill={on ? ["#FF7AC8", "#7FE3F0", "#FFD27A"][(c + r) % 3] : "#2A1E36"} opacity={on ? 0.55 * k + 0.2 : 0.8} />;
      }),
    )}
  </g>
);

const Flammes: React.FC<{ f: number; k: number; y: number }> = ({ f, k, y }) => {
  if (k <= 0.01) return null;
  return (
    <g opacity={k}>
      {Array.from({ length: 9 }, (_, i) => {
        const h = (90 + 50 * Math.sin(f / 3 + i * 1.7)) * k;
        const x = 60 + i * 120;
        return <path key={i} d={`M ${x - 40} ${y} C ${x - 50} ${y - h * 0.5} ${x - 10} ${y - h * 0.7} ${x} ${y - h} C ${x + 14} ${y - h * 0.6} ${x + 50} ${y - h * 0.5} ${x + 40} ${y} Z`} fill={i % 2 ? "#E8803A" : JAUNE} opacity={0.85} />;
      })}
    </g>
  );
};

const INVITE: Look = { outfit: "costume", rims: [{ dx: 10, dy: -8, color: FROID }], tete: <Noeud /> };
const danse = (f: number, v = 0.32): Pose => mixPose(P.disco1, P.disco2, (Math.sin(f * v) + 1) / 2);

export const Piste: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tReg = mot(p, "s05b", 0);
  const tDanse = mot(p, "s05b", 2);
  const tFeu = mot(p, "s05b", 6);
  const lui: Place = { x: 330, y: SOLF, scale: 0.95, facing: 1, pose: f < tDanse ? danse(f) : withLean(P.debout, breathe(f)) };
  const xToi = interpolate(f, [tDanse, tDanse + 14], [880, 690], clamp);
  const toi: Place = { x: xToi, y: SOLF, scale: 0.95, facing: -1, pose: f < tDanse ? withLean(P.debout, breathe(f)) : danse(f + 5, 0.4) };
  const o = yeux(toi);
  const hl = jointWorld(lui, "head");
  const kR = lin(f, tReg, tReg + 6) * lin(f, tDanse, tDanse + 4, 1, 0);
  const t = lin(f, tReg + 2, tDanse);
  return (
    <AbsoluteFill>
      <SalleFete f={f} />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="55% 60%">
        <Svg>
          <BouleDisco f={f} x={540} y={640} />
          <Dalles f={f} k={lin(f, tFeu - 6, tFeu + 6)} />
          <Perso p={lui} look={INVITE} expr={exprAt(f, [[0, { ...E.fier, look: { x: 0.5, y: -0.3 } }], [tDanse, { ...E.ebahi, look: { x: 1, y: 0 } }]])} blink={blinkAt(f, 4)} />
          <Rayon f={f} x1={o.x} y1={o.y} x2={hl.x} y2={hl.y + 120} k={kR} larg={80} />
          <Perso p={toi} look={TOI} expr={exprAt(f, [[0, { ...E.choc, look: { x: 1, y: 0 } }], [tReg, { ...E.concentre, look: { x: 1, y: 0 } }], [tDanse, E.fier], [tFeu, { ...E.fouRire, fx: { joues: true } }]])}
            blink={blinkAt(f, 2)} tete={<YeuxBrillants k={kR} />} />
          <BarreCopie x={o.x + 20} y={o.y - 200} t={t} k={ressort(f - tReg, 260, 13) * lin(f, tDanse + 16, tDanse + 22, 1, 0)} label="DANSE…" f={f} />
          <Flammes f={f} k={lin(f, tFeu, tFeu + 8)} y={SOLF + 40} />
          <Pop f={f - tFeu - 2} x={600} y={820} text="WOOOH !" color="#FF7AC8" size={78} dur={40} rot={-6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// Traces de pas lumineuses avec étiquette.
const Pas: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  if (k <= 0.01) return null;
  const pied = (dx: number, dy: number, a: number) => (
    <g transform={`translate(${x + dx} ${y + dy}) rotate(${a})`}>
      <ellipse rx={34} ry={16} fill={JAUNE} opacity={0.85} />
      <ellipse cx={42} cy={0} rx={14} ry={13} fill={JAUNE} opacity={0.85} />
    </g>
  );
  return (
    <g opacity={k}>
      {pied(-180, 0, 10)}
      {pied(-60, 30, -8)}
      {pied(60, 0, 12)}
      {pied(180, 30, -6)}
    </g>
  );
};

export const Reproche: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tR = p.s["s05d"] ?? d - 50;
  const tToi = mot(p, "s05d", 10);
  const lui: Place = { x: 300, y: SOLF, scale: 1.05, facing: 1, pose: withLean(P.pointe, breathe(f)) };
  const toi: Place = { x: 790, y: SOLF, scale: 1.05, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.recule], [tR, P.gene], [tToi, P.pleure]], 200), breathe(f)) };
  const exprL = parle(f, 2, tR - 6, { ...E.rage, look: { x: 1, y: 0 } });
  const exprT = exprAt(f, [[0, E.panique], [tR, { ...E.gene, look: { x: 0, y: 0.8 } }], [tToi, E.sanglots]]);
  return (
    <AbsoluteFill>
      <SalleFete f={f} />
      <Camera f={f} d={d} from={1.04} to={1.1} origin="50% 60%" shake={f < 8 ? 6 : 0}>
        <Svg>
          <Dalles f={f} k={0} />
          <Pas x={540} y={SOLF + 90} k={lin(f, tR, tR + 8)} />
          <Pastille x={540} y={SOLF + 190} text="SES PAS" color={JAUNE} k={ressort(f - tR - 6, 260, 12)} fs={40} />
          <Perso p={lui} look={INVITE} expr={exprL} blink={blinkAt(f, 4)} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
          <Pop f={f - 2} x={420} y={700} text="HÉ !" color={ROUGE} size={90} dur={34} rot={-8} />
          <TamponSvg f={f - tToi} x={650} y={820} text="PAS À TOI" color={ROUGE} size={80} angle={-10} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Il copie tout ———

const Ballon: React.FC<{ x: number; y: number; a: number; s?: number }> = ({ x, y, a, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <circle r={34} fill="#F4F4F8" stroke={NOIR} strokeWidth={4} />
    <path d="M 0 -12 L 11 -4 L 7 10 L -7 10 L -11 -4 Z" fill={NOIR} />
    <path d="M 0 -34 L 0 -12 M 11 -4 L 32 -10 M 7 10 L 20 28 M -7 10 L -20 28 M -11 -4 L -32 -10" stroke={NOIR} strokeWidth={4} />
  </g>
);
const Micro: React.FC = () => (
  <g transform="rotate(-20)">
    <rect x={-10} y={-74} width={20} height={80} rx={8} fill="#2A2A34" />
    <circle cx={0} cy={-86} r={24} fill="#8A8A96" />
    <path d="M -20 -92 L 20 -92 M -22 -82 L 22 -82" stroke="#5A5A66" strokeWidth={4} />
  </g>
);

const Panneau: React.FC<{ x: number; y: number; w: number; h: number; k: number; titre: string; fond: string; id: string; children: React.ReactNode }> = ({ x, y, w, h, k, titre, fond, id, children }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${k}) translate(${-x - w / 2} ${-y - h / 2})`}>
      <defs><clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={26} /></clipPath></defs>
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx={30} fill="#0D0D12" />
      <g clipPath={`url(#${id})`}>
        <rect x={x} y={y} width={w} height={h} fill={fond} />
        {children}
      </g>
      <rect x={x} y={y} width={w} height={h} rx={26} fill="none" stroke={VERT} strokeWidth={6} />
      <rect x={x + w / 2 - 120} y={y - 30} width={240} height={60} rx={30} fill={VERT} />
      <text x={x + w / 2} y={y + 12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF">{titre} ✓</text>
    </g>
  );
};

export const Montage: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const t1 = mot(p, "s06", 5);
  const t2 = mot(p, "s06", 7);
  const t3 = mot(p, "s06", 9);
  const t47 = p.s["s06b"] ?? d - 60;
  const tZero = mot(p, "s06b", 3);
  if (f < t1) {
    // Le héros regarde partout : des rayons dans toutes les directions.
    const toi: Place = { x: 540, y: 1500, scale: 1, facing: 1, pose: withLean(P.surpris, breathe(f)) };
    const o = yeux(toi);
    return (
      <AbsoluteFill>
        <FondNuit />
        <Camera f={f} d={t1} from={1.0} to={1.08} origin="50% 50%">
          <Svg>
            {Array.from({ length: 8 }, (_, i) => {
              const a = -Math.PI / 2 + (i - 3.5) * 0.42 + Math.sin(f / 7 + i) * 0.08;
              return <Rayon key={i} f={f + i * 3} x1={o.x} y1={o.y} x2={o.x + Math.cos(a) * 600} y2={o.y + Math.sin(a) * 600} k={lin(f, i * 2, i * 2 + 8)} larg={46} />;
            })}
            <Perso p={toi} look={TOI} expr={{ ...E.ebahi, fx: { eclat: true } }} blink={0} tete={<YeuxBrillants k={1} />} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  if (f < t47) {
    const w = 320;
    const h = 740;
    const y = 545;
    const g = f - t1;
    const foot: Place = { x: 40 + w / 2, y: y + h - 40, scale: 0.55, facing: 1, pose: { ...P.genou, legFront: [60 + Math.sin(g / 2.5) * 20, -60] } };
    const kneeF = jointWorld(foot, "kneeFront");
    const chant: Place = { x: 380 + w / 2, y: y + h - 40, scale: 0.55, facing: 1, pose: withLean(P.micro, Math.sin(g / 4) * 4) };
    const maths: Place = { x: 720 + w / 2 + 50, y: y + h - 40, scale: 0.55, facing: -1, pose: { ...P.pointe, armFront: [140, 0] } };
    return (
      <AbsoluteFill>
        <FondNuit />
        <Svg>
          <Panneau x={40} y={y} w={w} h={h} k={ressort(f - t1, 260, 13)} titre="FOOT" fond="#1E4A30" id="pn1">
            <Perso p={foot} look={TOI} expr={E.fier} blink={blinkAt(f, 2)} />
            <Ballon x={kneeF.x + 10} y={kneeF.y - 60 - Math.abs(Math.sin(g / 5)) * 120} a={g * 12} s={0.8} />
          </Panneau>
          <Panneau x={380} y={y} w={w} h={h} k={ressort(f - t2, 260, 13)} titre="CHANT" fond="#3A1E50" id="pn2">
            <Perso p={chant} look={TOI} expr={{ ...E.joie, mouth: "ovale" }} blink={0} held={<Micro />} />
            <Notes f={f} x={380 + w / 2} y={y + 300} n={4} s={0.7} />
          </Panneau>
          <Panneau x={720} y={y} w={w} h={h} k={ressort(f - t3, 260, 13)} titre="MATHS" fond="#1E3048" id="pn3">
            <rect x={740} y={y + 90} width={280} height={260} fill="#1E3A2E" stroke="#8E6A4E" strokeWidth={10} />
            <text x={880} y={y + 170} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#F4F4F8">∫ x² dx</text>
            <text x={880} y={y + 240} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#F4F4F8">= x³/3</text>
            <text x={880} y={y + 310} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={JAUNE}>✓ 20/20</text>
            <Perso p={maths} look={TOI} expr={E.fier} blink={blinkAt(f, 2)} />
          </Panneau>
        </Svg>
      </AbsoluteFill>
    );
  }
  // 47 fichiers, puis zéro fierté.
  const g = f - t47;
  const toi: Place = { x: 540, y: 1560, scale: 0.9, facing: 1, pose: withLean(poseAt(g, FPS, [[0, P.fier], [tZero - t47, P.pleure]], 200), breathe(g)) };
  const kZ = lin(f, tZero - 2, tZero + 6);
  const noms = ["PIANO", "CUISINE", "DANSE", "FOOT", "CHANT", "MATHS", "GUITARE", "SKI", "ÉCHECS", "CHINOIS", "SURF", "DESSIN"];
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={g} d={d - t47} from={1.0} to={1.05} origin="50% 50%">
        <Svg>
          <g opacity={1 - 0.65 * kZ}>
            {Array.from({ length: 47 }, (_, i) => {
              const c = i % 8;
              const r = Math.floor(i / 8);
              const k = ressort(g - i * 0.4, 320, 13);
              return <Fichier key={i} x={95 + c * 127} y={530 + r * 150} s={0.62 * k} color={[CYAN, JAUNE, "#FF7AC8", VERT][i % 4]} />;
            })}
            {noms.map((n, i) => <text key={n} x={95 + (i % 8) * 127} y={530 + Math.floor(i / 8) * 150 + 12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={13} fill={NOIR}
              opacity={lin(g, i * 0.4 + 4, i * 0.4 + 8)}>{n}</text>)}
          </g>
          {kZ > 0.01 && (
            <g opacity={kZ}>
              <rect x={190} y={880} width={700} height={80} rx={40} fill="#0D0D12" stroke={ROUGE} strokeWidth={6} />
              <rect x={202} y={892} width={40} height={56} rx={28} fill={ROUGE} />
              <text x={540} y={850} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={ROUGE} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">FIERTÉ : 0 %</text>
            </g>
          )}
          <Perso p={{ ...toi, y: 1560 + 200 * (1 - kZ) + 0 }} look={TOI} expr={exprAt(g, [[0, E.fier], [tZero - t47, E.sanglots]])} blink={blinkAt(f, 2)} opacity={kZ} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le miroir ———

const MIR = { x: 90, y: 560, w: 470, h: 760 };

export const Miroir: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tReg = mot(p, "s07", 4);
  const tCop = mot(p, "s07", 9);
  const tRien = p.s["s07b"] ?? d - 80;
  const tAuc = p.s["s07c"] ?? d - 40;
  const tAuc2 = mot(p, "s07c", 3);
  const pose = withLean(poseAt(f, FPS, [[0, P.debout], [tAuc, P.recule], [tAuc2 + 4, P.pleure]], 200), breathe(f));
  const toi: Place = { x: 780, y: 1660, scale: 1.02, facing: -1, pose };
  const reflet: Place = { x: 360, y: 1560, scale: 0.8, facing: 1, pose };
  const expr = exprAt(f, [[0, { ...E.neutre, look: { x: 1, y: 0 } }], [tReg, { ...E.concentre, look: { x: 1, y: 0 } }], [tRien, { ...E.inquiet, look: { x: 1, y: 0 } }], [tAuc, E.panique], [tAuc2 + 4, E.sanglots]]);
  const o = yeux(toi);
  const ro = yeux(reflet);
  const kR = lin(f, tReg, tReg + 8) * lin(f, tAuc, tAuc + 6, 1, 0);
  const tt = lin(f, tCop, tCop + 14, 0, 0.04);
  const kErr = ressort(f - tAuc2, 220, 12);
  return (
    <AbsoluteFill>
      <SalleDeBain blur={10} />
      <Camera f={f} d={d} from={1.0} to={1.08} origin="45% 50%" shake={f >= tAuc2 && f < tAuc2 + 8 ? 10 : 0}>
        <Svg>
          <defs><clipPath id="glace"><rect x={MIR.x} y={MIR.y} width={MIR.w} height={MIR.h} rx={20} /></clipPath></defs>
          <rect x={MIR.x - 22} y={MIR.y - 22} width={MIR.w + 44} height={MIR.h + 44} rx={34} fill="#C9D3D6" />
          <rect x={MIR.x} y={MIR.y} width={MIR.w} height={MIR.h} rx={20} fill="#3A5058" />
          <g clipPath="url(#glace)">
            <Perso p={reflet} look={{ outfit: "sweat", rims: [{ dx: 11, dy: -8, color: PECHE }] }} expr={expr} blink={blinkAt(f, 2)} tete={<YeuxBrillants k={kR} />} opacity={0.8} />
            <rect x={MIR.x} y={MIR.y} width={MIR.w} height={MIR.h} fill="#9FD4E6" opacity={0.12} />
            <path d={`M ${MIR.x + 40} ${MIR.y + 60} L ${MIR.x + 140} ${MIR.y - 20} M ${MIR.x + 60} ${MIR.y + 140} L ${MIR.x + 220} ${MIR.y - 20}`} stroke="#FFFFFF" strokeWidth={14} opacity={0.18} />
          </g>
          <rect x={MIR.x + 30} y={MIR.y + MIR.h + 40} width={MIR.w - 60} height={60} rx={20} fill="#E6ECEE" />
          <Rayon f={f} x1={o.x} y1={o.y} x2={ro.x} y2={ro.y} k={kR} larg={60} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} tete={<YeuxBrillants k={kR} />} />
          <BarreCopie x={750} y={o.y - 210} t={tt} k={ressort(f - tCop, 260, 13) * lin(f, tAuc2, tAuc2 + 4, 1, 0)} label={f >= tRien ? "…" : "TON TALENT…"} f={f} erreur={f >= tRien} />
          {kErr > 0.01 && (
            <g transform={`translate(540 760) scale(${kErr}) rotate(-3)`}>
              <rect x={-400} y={-150} width={800} height={300} rx={30} fill="#ECEFF4" stroke={ROUGE} strokeWidth={8} />
              <circle cx={-300} cy={0} r={60} fill={ROUGE} />
              <text x={-300} y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill="#FFFFFF">!</text>
              <text x={60} y={-20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill={NOIR}>0 TALENT</text>
              <text x={60} y={50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill={ROUGE}>À TOI</text>
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le dessin ———

// Bonhomme dessiné à la main, tout tordu. k = part du tracé faite (0..1).
const TRAITS = [
  "M 0 -250 C 90 -272 124 -190 98 -140 C 72 -82 4 -102 -40 -88 C -112 -100 -102 -192 -72 -222 C -50 -250 -22 -240 0 -250", // tête bosselée
  "M -46 -196 C -36 -200 -30 -186 -40 -178 C -50 -172 -56 -190 -46 -196", // œil gauche rond
  "M 26 -168 L 46 -162", // œil droit plus bas
  "M -52 -132 Q -32 -100 -10 -128 Q 16 -152 52 -116", // sourire en vague
  "M 10 -92 C 44 -40 -44 10 20 90", // corps en S
  "M 4 -40 C -60 -62 -120 2 -190 -30 L -204 -62 M -190 -30 L -218 -18", // bras gauche trop long
  "M 12 -22 C 40 -12 58 -42 78 -30", // bras droit trop court
  "M 20 90 C 0 142 -40 200 -50 262 L -92 264", // jambe gauche longue
  "M 20 90 C 42 120 60 140 90 150 L 112 134", // jambe droite courte
];
const Dessin: React.FC<{ k: number; x: number; y: number; s?: number; rot?: number; sw?: number }> = ({ k, x, y, s = 1, rot = 0, sw = 10 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {TRAITS.map((d, i) => {
      const part = Math.max(0, Math.min(1, k * TRAITS.length - i));
      if (part <= 0) return null;
      return <path key={i} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - part} stroke="#2A2A4A" strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    })}
  </g>
);
const Feuille: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; children?: React.ReactNode }> = ({ x, y, w, h, rot = 0, children }) => (
  <g transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
    <rect x={x + 10} y={y + 14} width={w} height={h} fill="#000" opacity={0.35} />
    <rect x={x} y={y} width={w} height={h} fill="#F7F2E6" />
    {Array.from({ length: Math.floor(h / 60) }, (_, i) => <line key={i} x1={x} y1={y + 60 + i * 60} x2={x + w} y2={y + 60 + i * 60} stroke="#A9C4E0" strokeWidth={2} opacity={0.5} />)}
    {children}
  </g>
);

// Œil barré : on ne regarde personne.
const OeilBarre: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={90} fill="#0D0D12" stroke={ROUGE} strokeWidth={8} />
      <path d="M -60 0 Q 0 -50 60 0 Q 0 50 -60 0 Z" fill={CREME} />
      <circle r={20} fill={NOIR} />
      <line x1={-62} y1={-62} x2={62} y2={62} stroke={ROUGE} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
};

const Bureau: React.FC = () => (
  <g>
    <rect x={120} y={1330} width={840} height={30} rx={8} fill="#8E6A4E" />
    <rect x={150} y={1360} width={780} height={260} fill="#6E4E3A" />
    <circle cx={220} cy={1080} r={260} fill="#FFD9A0" opacity={0.18} style={{ filter: "blur(30px)" }} />
    <path d="M 180 1330 L 200 1180 L 260 1100" stroke="#2A2A36" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M 220 1070 L 320 1090 L 300 1150 Z" fill="#E8B830" />
  </g>
);

export const Dessine: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tFerme = mot(p, "s08", 3);
  const tPers = mot(p, "s08", 7);
  const tDes = p.s["s08b"] ?? d / 2;
  const tSeul = mot(p, "s08b", 4);
  const g = Math.max(0, f - tDes);
  const gribouille = f >= tDes;
  const pose: Pose = gribouille
    ? { ...P.dessine, armFront: [65 + Math.sin(g * 0.9) * 6, 25 + Math.cos(g * 0.7) * 10] }
    : poseAt(f, FPS, [[0, { ...P.assis, armBack: [30, 60], armFront: [40, 60] }], [tFerme, P.dessine]], 200);
  const toi: Place = { x: 700, y: 1560, scale: 1, facing: -1, pose: withLean(pose, breathe(f)) };
  const yeuxFermes = f >= tFerme;
  const expr = exprAt(f, [[0, { ...E.inquiet, look: { x: 0.6, y: 0.6 } }], [tFerme, { ...E.concentre, mouth: "coin" }]]);
  const kD = lin(f, tDes + 4, d - 4);
  return (
    <AbsoluteFill>
      <Chambre blur={12} />
      <Camera f={f} d={d} from={1.0} to={1.12} origin="45% 68%">
        <Svg>
          <Perso p={toi} look={TOI} expr={expr} blink={yeuxFermes ? 1 : blinkAt(f, 2)} held={<rect x={-6} y={-6} width={12} height={70} rx={4} fill={JAUNE} transform="rotate(150)" />} />
          <Bureau />
          <Feuille x={300} y={1290} w={300} h={44} rot={0} />
          <g transform="translate(450 1300) scale(1 0.16)">
            <Dessin k={kD} x={0} y={0} s={0.5} sw={12} />
          </g>
          <OeilBarre x={540} y={780} k={ressort(f - tFerme, 260, 12) * lin(f, tDes - 4, tDes + 2, 1, 0)} />
          <Pop f={f - tPers} x={540} y={940} text="PERSONNE" color={CYAN} size={60} dur={30} />
          <Pop f={f - tSeul} x={430} y={880} text="TOUT SEUL" color={JAUNE} size={64} dur={36} rot={-6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

export const DessinPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tMoche = mot(p, "s08c", 5);
  const tFierS = p.s["s08d"] ?? d - 50;
  const tFier = mot(p, "s08d", 6);
  if (f < tFierS) {
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ background: "#2A2420" }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 40% 40%, rgba(255,217,160,0.35) 0%, transparent 60%)" }} />
        <Camera f={f} d={tFierS} from={1.0} to={1.06} origin="50% 50%">
          <Svg>
            <Feuille x={150} y={500} w={780} h={820} rot={-3}>
              <Dessin k={lin(f, 0, 10, 0.85, 1)} x={540} y={960} s={1.25} />
              <circle cx={820} cy={600} r={50} fill="none" stroke="#E8B830" strokeWidth={8} />
            </Feuille>
            <TamponSvg f={f - tMoche} x={700} y={1150} text="TRÈS MOCHE" color={ROUGE} size={70} angle={-14} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const g = f - tFierS;
  const toi: Place = { x: 520, y: 1600, scale: 1.05, facing: 1, pose: withLean(poseAt(g, FPS, [[0, P.fier], [6, P.brandit]], 200), breathe(g)) };
  const expr: Expression = g < 8 ? E.fier : { ...E.fier, mouth: "sourire", fx: { joues: true, larmes: "coule" } };
  return (
    <AbsoluteFill>
      <Chambre blur={12} />
      <Camera f={g} d={d - tFierS} from={1.0} to={1.06} origin="50% 50%">
        <Svg>
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(g, 2)} held={
            <g transform="translate(-40 -260)">
              <rect x={-120} y={-150} width={240} height={250} fill="#F7F2E6" stroke="#C9C0AE" strokeWidth={4} />
              <Dessin k={1} x={0} y={-10} s={0.38} sw={16} />
            </g>
          } />
          <TamponSvg f={f - tFier} x={740} y={760} text="À TOI ✓" color={VERT} size={84} angle={-10} />
          <Confettis f={f - tFier} n={50} burst={{ x: 540, y: 700 }} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};
