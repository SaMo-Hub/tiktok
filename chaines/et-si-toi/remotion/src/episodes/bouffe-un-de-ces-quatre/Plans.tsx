import React from "react";
import { AbsoluteFill, interpolate, spring } from "remotion";
import { Chambre } from "../../decor/Chambre";
import { Restaurant } from "../../decor/Restaurant";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS } from "../../theme";
import { Camera, Flash, FondNuit, Tampon } from "../../ui/Habillage";
import { Svg } from "../../ui/Outils";
import { diners, T } from "./temps";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
// Début du i-ème mot d'une scène du plan (le dernier mot si l'index dépasse).
const mot = (p: PlanProps, id: string, i: number) => {
  const l = p.m[id];
  if (l && l.length) return l[Math.min(i, l.length - 1)];
  return p.s[id] ?? 0;
};

const PECHE = C.liserePeche;
const JAUNE = C.jaune;
const ROUGE = C.moins;
const CYAN = C.cyan;
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const OR = "#C9A24A";
const BORDEAUX = "#7A2236";
const R = BONES.headR;
const SOL = 1560;
const SIEGE = 1330;
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118; // chute hanche → pied en position assise

type Look = { outfit: Outfit; rims: Rim[]; cheveux?: Cheveux; tete?: React.ReactNode };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];

// ——— Accessoires de tête ———

const Casquette: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.98} ${-R * 0.3} A ${R * 1.01} ${R * 1.01} 0 0 1 ${R * 0.86} ${-R * 0.52} Q ${-R * 0.05} ${-R * 0.5} ${-R * 0.98} ${-R * 0.3} Z`} fill="#EDE6D6" />
    <path d={`M ${-R * 0.2} ${-R * 1.0} Q ${R * 0.3} ${-R * 0.9} ${R * 0.55} ${-R * 0.62}`} stroke="#C8413B" strokeWidth={R * 0.1} fill="none" strokeLinecap="round" />
    <path d={`M ${R * 0.55} ${-R * 0.6} Q ${R * 1.25} ${-R * 0.7} ${R * 1.6} ${-R * 0.46} Q ${R * 1.1} ${-R * 0.4} ${R * 0.55} ${-R * 0.46} Z`} fill="#C8413B" />
    <circle cx={-R * 0.2} cy={-R * 1.0} r={R * 0.08} fill="#C8413B" />
  </g>
);

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#C9CEDC" strokeWidth={R * 0.06}>
    <circle cx={-R * 0.12} cy={-R * 0.02} r={R * 0.22} />
    <circle cx={R * 0.52} cy={-R * 0.02} r={R * 0.22} />
    <path d={`M ${R * 0.1} ${-R * 0.04} L ${R * 0.3} ${-R * 0.04}`} />
  </g>
);

// Mèche gominée du nouveau copain.
const Meche: React.FC = () => (
  <path d={`M ${-R * 0.95} ${-R * 0.35} Q ${-R * 0.7} ${-R * 1.25} ${R * 0.3} ${-R * 1.18} Q ${R * 1.15} ${-R * 1.05} ${R * 1.0} ${-R * 0.5} Q ${R * 0.4} ${-R * 0.95} ${-R * 0.95} ${-R * 0.35} Z`} fill="#3A2A24" />
);

// Thermomètre dans la bouche.
const Thermometre: React.FC = () => (
  <g transform={`translate(${R * 0.35} ${R * 0.5}) rotate(18)`}>
    <rect x={0} y={-R * 0.07} width={R * 0.95} height={R * 0.14} rx={R * 0.07} fill="#F4F4F8" stroke={NOIR} strokeWidth={R * 0.03} />
    <rect x={R * 0.05} y={-R * 0.03} width={R * 0.55} height={R * 0.06} rx={R * 0.03} fill={ROUGE} />
  </g>
);

const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const TOI_PYJAMA: Look = { outfit: "pyjama", rims: RIM_TOI, tete: <Thermometre /> };
const KEVIN: Look = { outfit: "chemise", rims: RIM_FROID, tete: <Lunettes /> };
const EX: Look = { outfit: "pull", rims: RIM_FROID, cheveux: { couleur: "#5A3A2A", style: "carre" } };
const COPAIN: Look = { outfit: "costume", rims: RIM_FROID, tete: <Meche /> };
const LEO: Look = { outfit: "sweatRouge", rims: RIM_FROID, tete: <Casquette /> };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };

const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; opacity?: number; shadow?: boolean }> = ({
  p, look, expr, blink = 0, held, opacity, shadow,
}) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    cheveux={look.cheveux} held={held} opacity={opacity} tete={look.tete} shadow={shadow} />
);

const assisA = (x: number, scale: number, facing: 1 | -1, pose: Pose): Place => ({ x, y: SIEGE + H0 * scale, scale, facing, pose });

const P = {
  debout: POSES.debout,
  serre: { ...POSES.debout, lean: 4, head: 2, armBack: [-14, 6], armFront: [62, 30] },
  bras: { ...POSES.debout, lean: -4, head: -8, armBack: [-60, 40], armFront: [80, 40] },
  joie: { ...POSES.debout, lean: -4, head: -10, armBack: [-150, 20], armFront: [150, -20] },
  surpris: POSES.surpris,
  pointe: { ...POSES.debout, head: -4, armFront: [92, -6] },
  gene: { ...POSES.debout, lean: 4, head: 10, armBack: [-20, 120], armFront: [30, 130] },
  rage: { ...POSES.debout, lean: 6, head: 4, armBack: [-30, 90], armFront: [30, 90] },
  pleure: { ...POSES.debout, lean: 10, head: 14, armBack: [40, 150], armFront: [46, 150] },
  tel: { ...POSES.debout, lean: 2, head: 14, armBack: [-10, 8], armFront: [40, 100] },
  baguette: { ...POSES.debout, lean: 0, head: 0, armBack: [-14, 6], armFront: [30, 60] },
  assis: POSES.assis,
  assisParle: { ...POSES.assis, head: -4, armFront: [70, 40] },
  assisLeve: { ...POSES.assis, head: -6, armFront: [150, 10] },
  assisAffale: { ...POSES.assis, lean: 26, head: 20, armBack: [60, 60], armFront: [64, 56] },
  assisPlonge: { ...POSES.assis, lean: 44, head: 30, armBack: [80, 40], armFront: [86, 30] },
  assisDroit: { ...POSES.assis, lean: -6, head: -6, armBack: [20, 50], armFront: [40, 60] },
  assisRage: { ...POSES.assis, lean: 6, head: 4, armBack: [20, 90], armFront: [40, 100] },
  carte: { ...POSES.debout, lean: 4, head: 2, armFront: [96, 4] },
  resiste: { ...POSES.debout, lean: -26, head: -14, armBack: [-150, 40], armFront: [-120, 30] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const FAUX: Expression = { eyes: "rond", browY: -0.04, browTilt: -16, mouth: "sourire", look: { x: 0.4, y: 0 }, fx: { sueur: true } };
const RAVI: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "sourire", fx: { joues: true } };
const ENNUI: Expression = { eyes: "demi", lid: 0.75, eyeTilt: -8, browY: 0.02, browTilt: -10, mouth: "trait" };
const BEAU: Expression = { eyes: "demi", lid: 0.35, eyeTilt: 6, browY: -0.04, browTilt: 4, mouth: "sourire" };
const AMOUREUSE: Expression = { eyes: "arc", browY: -0.06, browTilt: -8, mouth: "sourire", fx: { joues: true } };

const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "sourire" ? "cri" : "ovale" } : e;

// ——— Habillages ———

const Pop: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; dur?: number }> = ({ f, x, y, text, color = JAUNE, size = 64, dur = 42 }) => {
  if (f < 0 || f > dur) return null;
  const k = ressort(f, 320, 10);
  const yy = y - f * 1.2;
  return (
    <text x={x} y={yy} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={10}
      paintOrder="stroke fill" opacity={lin(f, dur - 10, dur, 1, 0)} transform={`translate(${x} ${yy}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-yy})`}>{text}</text>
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

const Impact: React.FC<{ f: number; x: number; y: number; s?: number }> = ({ f, x, y, s = 1 }) => {
  if (f < 0 || f > 14) return null;
  const k = ressort(f, 300, 9);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} opacity={lin(f, 8, 14, 1, 0)}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const l2 = 58 + (i % 2) * 22;
        return <line key={i} x1={Math.cos(a) * 26} y1={Math.sin(a) * 26} x2={Math.cos(a) * l2} y2={Math.sin(a) * l2} stroke="#FFF4C8" strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Coeur: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#E8728A" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 18 C -30 -6 -26 -30 -8 -30 C 0 -30 0 -22 0 -18 C 0 -22 0 -30 8 -30 C 26 -30 30 -6 0 18 Z" fill={color} />
);

const Etincelles: React.FC<{ f: number; x: number; y: number; r?: number }> = ({ f, x, y, r = 160 }) => (
  <g>
    {Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + f * 0.05;
      const k = 0.6 + 0.4 * Math.sin(f * 0.4 + i * 1.7);
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r * 0.8;
      return (
        <path key={i} transform={`translate(${px} ${py}) scale(${k})`} d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill="#FFF1B8" />
      );
    })}
  </g>
);

// Fourchette + couteau (icône de dîner).
const Couverts: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = BORDEAUX }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <rect x={-16} y={-20} width={6} height={44} rx={3} />
    <rect x={-24} y={-26} width={4} height={16} rx={2} />
    <rect x={-15} y={-26} width={4} height={16} rx={2} />
    <rect x={-6} y={-26} width={4} height={16} rx={2} />
    <rect x={-24} y={-14} width={22} height={6} rx={3} />
    <path d="M 10 24 L 10 -26 Q 24 -16 22 4 L 16 6 L 16 24 Z" />
  </g>
);

// ——— Invitation d'agenda ———

// (x, y) = centre. w = largeur. jour / heure en gros, puis lignes.
const Invitation: React.FC<{ x: number; y: number; w?: number; jour: string; heure: string; lignes?: string[]; rot?: number; k?: number; avec?: string }> = ({
  x, y, w = 460, jour, heure, lignes = [], rot = 0, k = 1, avec,
}) => {
  if (k <= 0.01) return null;
  const h = w * 0.62 + lignes.length * w * 0.11;
  const u = w / 460;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={28 * u} fill="#000" opacity={0.35} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={28 * u} fill="#FFFFFF" />
      <path d={`M ${-w / 2} ${-h / 2 + 28 * u} Q ${-w / 2} ${-h / 2} ${-w / 2 + 28 * u} ${-h / 2} L ${w / 2 - 28 * u} ${-h / 2} Q ${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 28 * u} L ${w / 2} ${-h / 2 + 96 * u} L ${-w / 2} ${-h / 2 + 96 * u} Z`} fill={ROUGE} />
      <text x={0} y={-h / 2 + 68 * u} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50 * u} fill="#FFFFFF" letterSpacing={6 * u}>{jour}</text>
      <text x={0} y={-h / 2 + 96 * u + 128 * u} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={124 * u} fill={NOIR}>{heure}</text>
      {lignes.map((l, i) => (
        <text key={i} x={0} y={-h / 2 + 96 * u + 128 * u + 62 * u + i * 50 * u} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38 * u} fill="#4A4E5C">{l}</text>
      ))}
      {avec && <Coeur x={w / 2 - 50 * u} y={-h / 2 + 50 * u} s={1.2 * u} color="#FFD3DC" />}
    </g>
  );
};

// Invitation qui vole d'un point à un autre (t = frames depuis le départ).
const Vole: React.FC<{ t: number; from: [number, number]; to: [number, number]; jour: string; w?: number; avec?: string }> = ({ t, from, to, jour, w = 220, avec }) => {
  if (t < 0) return null;
  const k = Math.min(1, t / 14);
  const e = 1 - Math.pow(1 - k, 3);
  const x = from[0] + (to[0] - from[0]) * e;
  const y = from[1] + (to[1] - from[1]) * e - Math.sin(k * Math.PI) * 120;
  return <Invitation x={x} y={y} w={w} jour={jour} heure="20 H" rot={(1 - e) * 40 - 8} k={ressort(t, 260, 12)} avec={avec} />;
};

// ——— Mobilier de restaurant ———

const Chaise: React.FC<{ x: number; seat?: number; facing?: 1 | -1; c?: string }> = ({ x, seat = SIEGE, facing = 1, c = "#3A2A30" }) => {
  const dos = x - facing * 64;
  return (
    <g>
      <rect x={dos - 11} y={seat - 210} width={22} height={SOL - seat + 210} rx={7} fill={c} />
      <rect x={x - 70} y={seat} width={140} height={22} rx={7} fill={c} />
      <rect x={x + facing * 52 - 9} y={seat} width={18} height={SOL - seat} fill={c} />
    </g>
  );
};

const Table: React.FC<{ x0: number; x1: number; top: number }> = ({ x0, x1, top }) => (
  <g>
    <rect x={x0 + 30} y={top + 20} width={24} height={SOL - top - 20} fill="#4A3426" />
    <rect x={x1 - 54} y={top + 20} width={24} height={SOL - top - 20} fill="#4A3426" />
    <rect x={x0} y={top} width={x1 - x0} height={26} rx={6} fill="#7A5A44" />
    <path d={`M ${x0 - 6} ${top - 2} L ${x1 + 6} ${top - 2} L ${x1 + 6} ${top + 110} Q ${(x0 + x1) / 2} ${top + 128} ${x0 - 6} ${top + 110} Z`} fill="#E9E1D0" />
    <rect x={x0 - 6} y={top + 100} width={x1 - x0 + 12} height={8} fill="rgba(0,0,0,0.12)" />
  </g>
);

const Bougie: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={0} cy={-84} r={40} fill="#FFD08A" opacity={0.25} style={{ filter: "blur(10px)" }} />
    <rect x={-14} y={-70} width={28} height={70} rx={8} fill="#B9DDF0" opacity={0.7} />
    <ellipse cx={0} cy={-84} rx={9} ry={14 + Math.sin(f / 3) * 2} fill="#FFD08A" />
  </g>
);

const Assiette: React.FC<{ x: number; y: number; s?: number; dessert?: boolean }> = ({ x, y, s = 1, dessert }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-4} rx={78} ry={13} fill="#F6F2EA" stroke="#C9C2B4" strokeWidth={3} />
    {dessert && (
      <g>
        <path d="M -36 -10 L -36 -56 L 36 -40 L 36 -10 Z" fill="#E9C9A0" />
        <path d="M -36 -56 L 36 -40 L 36 -32 L -36 -48 Z" fill="#B25A6A" />
        <circle cx={10} cy={-60} r={10} fill="#D8343A" />
      </g>
    )}
  </g>
);

const Verre: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -22 -100 L 22 -100 Q 24 -58 0 -50 Q -24 -58 -22 -100 Z" fill="#9E2A3A" opacity={0.85} />
    <path d="M -24 -112 L 24 -112 Q 26 -54 0 -46 Q -26 -54 -24 -112 Z" fill="none" stroke="#DDEAF2" strokeWidth={4} />
    <rect x={-3} y={-48} width={6} height={44} fill="#DDEAF2" />
    <rect x={-20} y={-6} width={40} height={6} rx={3} fill="#DDEAF2" />
  </g>
);

// Horloge murale, h en heures.
const Horloge: React.FC<{ x: number; y: number; h: number; r?: number }> = ({ x, y, h, r = 80 }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 110})`}>
    <circle r={150} fill={JAUNE} opacity={0.12} style={{ filter: "blur(30px)" }} />
    <circle r={110} fill="#F2ECDF" stroke="#2A2026" strokeWidth={14} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-88} x2={0} y2={-74} stroke="#2A2026" strokeWidth={6} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-52} stroke="#15131A" strokeWidth={12} strokeLinecap="round" transform={`rotate(${(h / 12) * 360})`} />
    <line x1={0} y1={0} x2={0} y2={-80} stroke={ROUGE} strokeWidth={7} strokeLinecap="round" transform={`rotate(${(h % 1) * 360})`} />
    <circle r={9} fill="#15131A" />
  </g>
);

// Bulle de dialogue SVG ; (x, y) = pointe.
const Bulle: React.FC<{ x: number; y: number; w: number; h: number; k: number; dir?: 1 | -1; children: React.ReactNode; fond?: string }> = ({
  x, y, w, h, k, dir = 1, children, fond = CREME,
}) => {
  if (k <= 0.01) return null;
  const cx = dir * w * 0.25;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 2)}>
      <path d={`M ${-14 * dir} -50 L 0 0 L ${36 * dir} -54 Z`} fill={fond} />
      <rect x={cx - w / 2} y={-40 - h} width={w} height={h} rx={40} fill={fond} />
      <g transform={`translate(${cx} ${-40 - h / 2})`}>{children}</g>
    </g>
  );
};

// ——— Plan d'ouverture : la poignée de main dans la rue ———

const OUV_TOI = { x: 330, y: SOL, scale: 1.05, facing: 1 as const };
const OUV_KEV = { x: 760, y: SOL, scale: 1.05, facing: -1 as const };

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const finK = p.s.s01b ?? d;
  const oui = mot(p, "s01b", 0);
  const erreur = mot(p, "s01b", 3);
  const jeudi = mot(p, "s01b", 5);
  const serre = f < finK + 4;
  const secoue = serre ? Math.sin(f * 0.8) * 9 : 0;
  const poseToi = serre
    ? { ...P.serre, armFront: [P.serre.armFront[0] + secoue, P.serre.armFront[1]] as [number, number] }
    : poseAt(f, FPS, [[finK, P.serre], [oui + 4, { ...P.debout, head: 12 }], [jeudi, P.surpris]], 220);
  const poseKev = serre
    ? { ...P.serre, head: -4, armFront: [P.serre.armFront[0] - secoue, P.serre.armFront[1]] as [number, number] }
    : poseAt(f, FPS, [[finK, P.serre], [oui + 6, P.joie]], 220);
  const exprToi = exprAt(f, [[0, FAUX], [oui, { ...FAUX, mouth: "sourire" }], [erreur, E.choc], [jeudi, E.panique]]);
  const exprKev = exprAt(f, [[0, RAVI], [oui + 6, E.joie]]);
  const kI = ressort(f - jeudi + 2, 260, 11);
  const zoom = interpolate(f, [0, 40], [1.22, 1.0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const shake = f >= jeudi && f < jeudi + 10 ? 12 : 0;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={zoom} to={zoom} origin="50% 62%" shake={shake}>
        <Rue moment="soir" blur={12} />
        <Svg>
          <Perso p={{ ...OUV_TOI, pose: withLean(poseToi, breathe(f)) }} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} />
          <Perso p={{ ...OUV_KEV, pose: withLean(poseKev, breathe(f + 7)) }} look={KEVIN} expr={parle(f, 0, finK, exprKev)} blink={blinkAt(f, 3)} />
          {f >= oui && f < erreur + 6 && <Pop f={f - oui} x={240} y={860} text="OUI !" color={CREME} size={70} dur={30} />}
          {kI > 0.01 && (
            <g>
              <Impact f={f - jeudi} x={540} y={760} s={2.4} />
              <Invitation x={540} y={780} w={480} jour="JEUDI" heure="20 H" lignes={["DÎNER AVEC KÉVIN"]} rot={-5 + (1 - kI) * 20} k={0.4 + 0.6 * kI} />
            </g>
          )}
        </Svg>
      </Camera>
      <Flash f={f - jeudi} dur={5} />
    </AbsoluteFill>
  );
};

// ——— La règle ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const devient = mot(p, "s02", 8);
  const date = mot(p, "s02b", 0);
  const heure = mot(p, "s02b", 1);
  const resto = mot(p, "s02b", 2);
  const impossible = mot(p, "s02b", 3);
  const kB = ressort(f - 2, 240, 12) * (1 - lin(f, devient, devient + 8));
  const kC = ressort(f - devient, 220, 12);
  const champ = (t: number) => ressort(f - t, 260, 13);
  const place: Place = { x: 250, y: 1820, scale: 1.05, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [devient, P.bras], [impossible, P.surpris]]), breathe(f)) };
  const expr = exprAt(f, [[0, E.concentre], [devient + 4, E.choc], [impossible + 4, E.panique]]);
  const CX = 600;
  const CY = 860;
  const lignes: [string, string, number][] = [
    ["DATE", "JEUDI", date],
    ["HEURE", "20 H 00", heure],
    ["LIEU", "CHEZ MARCEL", resto],
  ];
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.06} origin="60% 45%">
        <Svg>
          <Bulle x={300} y={1060} w={760} h={150} k={kB} dir={1}>
            <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill={NOIR}>« ON SE FAIT UNE BOUFFE ? »</text>
          </Bulle>
          {kC > 0.01 && (
            <g transform={`translate(${CX} ${CY}) scale(${kC}) rotate(${(1 - kC) * -12})`}>
              <rect x={-330 + 12} y={-300 + 16} width={660} height={600} rx={34} fill="#000" opacity={0.35} />
              <rect x={-330} y={-300} width={660} height={600} rx={34} fill="#FFFFFF" />
              <path d="M -330 -266 Q -330 -300 -296 -300 L 296 -300 Q 330 -300 330 -266 L 330 -190 L -330 -190 Z" fill={ROUGE} />
              <text x={0} y={-226} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#FFFFFF" letterSpacing={4}>RENDEZ-VOUS</text>
              {lignes.map(([lab, val, t], i) => {
                const k = champ(t);
                return (
                  <g key={lab} opacity={Math.min(1, k * 2)} transform={`translate(${(1 - k) * 60} ${-100 + i * 110})`}>
                    <text x={-290} y={20} fontFamily={FONT} fontWeight={800} fontSize={40} fill="#7A7E8E">{lab}</text>
                    <text x={290} y={22} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={60} fill={NOIR}>{val}</text>
                    <rect x={-290} y={50} width={580} height={3} fill="#E3E5EC" />
                  </g>
                );
              })}
              {/* bouton Annuler grisé et cadenassé */}
              <g opacity={Math.min(1, champ(impossible) * 2)}>
                <rect x={-200} y={196} width={400} height={74} rx={37} fill="#E3E5EC" />
                <text x={20} y={246} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#A4A8B6">ANNULER</text>
                <g transform="translate(-120 232)">
                  <rect x={-20} y={-12} width={40} height={32} rx={6} fill="#A4A8B6" />
                  <path d="M -12 -12 L -12 -24 Q 0 -40 12 -24 L 12 -12" stroke="#A4A8B6" strokeWidth={7} fill="none" />
                </g>
              </g>
            </g>
          )}
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 2)} />
        </Svg>
      </Camera>
      <Tampon f={f - impossible} text="NON ANNULABLE" color={ROUGE} x={600} y={1150} angle={-7} size={86} />
    </AbsoluteFill>
  );
};

// ——— « Et toi, tu l'as dit à combien de gens ? » ———

const GENS: { x: number; y: number; s: number; look: Look }[] = Array.from({ length: 14 }, (_, i) => {
  const looks: Look[] = [KEVIN, EX, LEO, COPAIN, { outfit: "gilet", rims: RIM_FROID, cheveux: { couleur: "#CFCFD6", style: "chignon" } }, { outfit: "sweatVert", rims: RIM_FROID }, { outfit: "blouse", rims: RIM_FROID }];
  const rang = i < 7 ? 0 : 1;
  const col = i % 7;
  return { x: 90 + col * 150 + rang * 75, y: 1080 + rang * 110 - (col % 2) * 30, s: 0.36 + rang * 0.04, look: looks[(i * 3) % looks.length] };
});

export const Toi: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const combien = mot(p, "s02c", 6);
  const place: Place = { x: 520, y: 1960, scale: 1.7, facing: 1, pose: withLean({ ...P.gene, head: 4 }, breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.gene, look: { x: 0, y: 0 } }], [combien, { ...E.panique, look: { x: 0, y: 0 } }]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.08} to={1} origin="50% 50%">
        <Svg>
          {GENS.map((g, i) => {
            const t = 2 + i * 2;
            const k = ressort(f - t, 260, 12);
            if (k <= 0.01) return null;
            return (
              <g key={i} opacity={0.55 + 0.45 * Math.min(1, k)}>
                <Stickman x={g.x} y={g.y + (1 - k) * 80} scale={g.s} facing={g.x < 540 ? 1 : -1} pose={P.debout} expr={i % 3 === 0 ? E.joie : RAVI} blink={blinkAt(f, i)}
                  outfit={g.look.outfit} rims={g.look.rims} cheveux={g.look.cheveux} tete={g.look.tete} shadow={false} />
                <Invitation x={g.x + 40} y={g.y - 300 * g.s - 120} w={100} jour="20 H" heure="" k={ressort(f - t - 6, 300, 12)} rot={(i % 2 ? 1 : -1) * 8} />
              </g>
            );
          })}
          <text x={540} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150 * ressort(f - 2, 260, 10)} fill={JAUNE} stroke={NOIR} strokeWidth={14} paintOrder="stroke fill">ET TOI ?</text>
          {f >= combien && (
            <text x={540} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96 * ressort(f - combien, 300, 10)} fill={CREME} stroke={NOIR} strokeWidth={10} paintOrder="stroke fill">
              ×{Math.min(99, Math.round(lin(f, combien, combien + 24, 1, 37)))}
            </text>
          )}
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 4)} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Cartes menu de restaurant ———

export const CarteMenu: React.FC<PlanProps & { n: number; sujet: string; invite: React.ReactNode }> = (p) => {
  const { f, d, n, sujet, invite } = p;
  const kM = ressort(f, 150, 11);
  const swing = Math.sin(f * 0.25) * 5 * Math.exp(-f / 18);
  const ks = ressort(f - 8, 260, 12);
  const leve = ressort(f - 16, 160, 14);
  const ke = ressort(f - 24, 300, 10);
  const X0 = 170;
  const Y0 = 470;
  const MW = 740;
  const MH = 860;
  const PY = 1180; // assiette
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(255,200,120,0.22) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%">
        <Svg>
          <g transform={`translate(0 ${(1 - kM) * -1200}) rotate(${swing} 540 ${Y0})`}>
            <rect x={X0 + 14} y={Y0 + 20} width={MW} height={MH} rx={18} fill="#000" opacity={0.4} />
            <rect x={X0} y={Y0} width={MW} height={MH} rx={18} fill={CREME} />
            <rect x={X0 + 22} y={Y0 + 22} width={MW - 44} height={MH - 44} rx={10} fill="none" stroke={OR} strokeWidth={6} />
            <rect x={X0 + 36} y={Y0 + 36} width={MW - 72} height={MH - 72} rx={6} fill="none" stroke={OR} strokeWidth={2} />
            <text x={540} y={Y0 + 96} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={OR} letterSpacing={10}>~ MENU ~</text>
            <text x={540} y={Y0 + 200} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill={NOIR}>
              DÎNER <tspan fill={BORDEAUX}>N°{n}</tspan>
            </text>
            <g transform={`translate(540 ${Y0 + 290}) scale(${ks}) rotate(-2)`} opacity={Math.min(1, ks * 2)}>
              <rect x={-sujet.length * 21 - 44} y={-46} width={sujet.length * 42 + 88} height={92} rx={18} fill={BORDEAUX} />
              <text x={0} y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill="#FFFFFF" letterSpacing={2}>{sujet}</text>
            </g>
            {/* l'invité, sous la cloche */}
            <clipPath id={`assiette${n}`}><rect x={X0} y={Y0 + 340} width={MW} height={PY - Y0 - 340 + 4} /></clipPath>
            <g clipPath={`url(#assiette${n})`}>{invite}</g>
            <ellipse cx={540} cy={PY + 6} rx={270} ry={34} fill="#D9D2C4" />
            <ellipse cx={540} cy={PY} rx={250} ry={26} fill="#FBF8F2" stroke="#C9C2B4" strokeWidth={3} />
            {/* cloche */}
            <g transform={`translate(${540 + leve * 260} ${PY - leve * 420}) rotate(${leve * 28})`} opacity={1 - lin(leve, 0.7, 1, 0, 1)}>
              <path d="M -230 0 A 230 210 0 0 1 230 0 Z" fill="#C9CED8" />
              <path d="M -230 0 A 230 210 0 0 1 0 -210 L 0 0 Z" fill="#E4E8EE" />
              <path d="M -150 -120 Q -110 -170 -50 -186" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.8} />
              <rect x={-240} y={-8} width={480} height={18} rx={9} fill="#9EA4B0" />
              <circle cx={0} cy={-222} r={22} fill="#9EA4B0" />
            </g>
            {/* envie */}
            <g transform={`translate(540 ${PY + 90}) scale(${ke})`} opacity={Math.min(1, ke * 2)}>
              <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={ROUGE} letterSpacing={3}>ENVIE : 0/10</text>
            </g>
          </g>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// Portrait d'invité sous la cloche (tête au-dessus de l'assiette).
export const Portrait: React.FC<{ f: number; look: Look; expr: Expression; facing?: 1 | -1 }> = ({ f, look, expr, facing = 1 }) => (
  <Stickman x={540} y={1010 + 431} scale={0.82} facing={facing} pose={withLean({ ...P.debout, head: -4 }, breathe(f))} expr={expr} blink={blinkAt(f, 5)}
    outfit={look.outfit} rims={look.rims} cheveux={look.cheveux} tete={look.tete} shadow={false} />
);

// ——— Le dîner avec Kévin ———

const KEV_X = 330;
const TOI_X = 760;

const Salle: React.FC<{ f: number; h?: number; children?: React.ReactNode; dessert?: boolean }> = ({ f, h, children, dessert }) => (
  <>
    <Restaurant />
    <Svg>
      {h !== undefined && <Horloge x={540} y={640} h={h} r={70} />}
      <Chaise x={KEV_X} facing={1} />
      <Chaise x={TOI_X} facing={-1} />
      {children}
      <Table x0={420} x1={670} top={1290} />
      <Bougie x={545} y={1290} f={f} />
      <Assiette x={470} y={1290} s={0.7} dessert={dessert} />
      <Assiette x={620} y={1290} s={0.7} dessert={dessert} />
      <Verre x={650} y={1290} />
    </Svg>
  </>
);

// Bulle « crypto » : courbe qui monte et descend.
const Crypto: React.FC<{ f: number }> = ({ f }) => {
  const pts = Array.from({ length: 9 }, (_, i) => `${-150 + i * 37} ${-Math.sin(i * 1.3 + f * 0.25) * 30 - i * 6}`).join(" L ");
  return (
    <g>
      <circle cx={-110} cy={-8} r={40} fill="#F2A33A" />
      <text x={-110} y={8} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#FFFFFF">₿</text>
      <path d={`M ${pts}`} transform="translate(60 20) scale(0.7)" stroke={C.plus} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <text x={60} y={-34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.plus}>+12 %</text>
    </g>
  );
};

export const Kevin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const douze = mot(p, "s03", 0);
  const oublie = mot(p, "s03", 7);
  const crypto = mot(p, "s03b", 4);
  const trois = mot(p, "s03b", 6);
  const kev = assisA(KEV_X, 1, 1, withLean(poseAt(f, FPS, [[0, P.assisParle], [crypto, { ...P.assisParle, armFront: [110, 20] }]]), breathe(f + 9, 0.8)));
  const toi = assisA(TOI_X, 1, -1, withLean(poseAt(f, FPS, [[0, P.assisDroit], [crypto + 6, P.assisAffale], [trois + 4, P.assisPlonge]], 140), breathe(f, 0.8)));
  const tToi = jointWorld(toi, "head");
  const tKev = jointWorld(kev, "head");
  const exprToi = exprAt(f, [[0, FAUX], [douze + 6, E.ebahi], [oublie, E.gene], [crypto + 6, ENNUI], [trois + 4, { ...ENNUI, lid: 0.9, fx: { sueur: true } }]]);
  const h = 20 + lin(f, crypto, d - 4, 0, 3);
  const kQ = ressort(f - oublie, 260, 12);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 60%">
        <Salle f={f} h={h}>
          <Perso p={kev} look={KEVIN} expr={parle(f, 0, d, RAVI)} blink={blinkAt(f, 3)} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} />
        </Salle>
        <Svg>
          <Pop f={f - douze} x={540} y={820} text="12 ANS" color={CREME} size={84} dur={40} />
          <Bulle x={tToi.x - 30} y={tToi.y - 120} w={360} h={130} k={kQ * (1 - lin(f, crypto - 4, crypto + 2))} dir={-1}>
            <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={NOIR}>KÉVIN… ???</text>
          </Bulle>
          <Bulle x={tKev.x + 40} y={tKev.y - 120} w={380} h={170} k={ressort(f - crypto, 240, 12)} dir={1}>
            <Crypto f={f} />
          </Bulle>
          {f >= trois && <Pastille x={740} y={640} text="+3 H" color={JAUNE} k={ressort(f - trois, 260, 12)} fs={56} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

export const Dessert: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const rep = p.s.s03d ?? 0;
  const finRep = p.s.s03e ?? d;
  const oui = mot(p, "s03e", 2);
  const reflexe = mot(p, "s03e", 3);
  const kev = assisA(KEV_X, 1, 1, withLean(poseAt(f, FPS, [[0, P.assis], [rep, P.assisLeve]]), breathe(f + 9, 0.8)));
  const toi = assisA(TOI_X, 1, -1, withLean(poseAt(f, FPS, [[0, P.assisAffale], [rep + 4, P.assisDroit], [reflexe, { ...P.assisDroit, armFront: [120, 40] }]], 200), breathe(f, 0.8)));
  const tToi = jointWorld(toi, "head");
  const hoche = f >= oui - 4 && f < oui + 10 ? Math.sin((f - oui + 4) * 0.9) * 10 : 0;
  const toiH: Place = { ...toi, pose: { ...toi.pose, head: toi.pose.head + hoche } };
  const exprToi = exprAt(f, [[0, ENNUI], [rep + 4, E.choc], [oui - 4, { ...FAUX, eyes: "arc" }], [reflexe + 4, E.panique]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.2} to={1.28} origin="55% 66%">
        <Salle f={f} dessert>
          <Perso p={kev} look={KEVIN} expr={parle(f, rep, finRep, RAVI)} blink={blinkAt(f, 3)} />
          <Perso p={toiH} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} />
        </Salle>
        <Svg>
          <Vole t={f - oui} from={[540, 700]} to={[tToi.x - 110, tToi.y - 240]} jour="VENDREDI" w={240} />
          <Pop f={f - oui - 8} x={tToi.x - 330} y={tToi.y - 200} text="+1" color={JAUNE} size={110} dur={40} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— L'ex, croisée à la boulangerie ———

const Boulangerie: React.FC = () => (
  <g>
    <rect x={500} y={600} width={600} height={960} fill="#E8D8B8" />
    <rect x={560} y={980} width={480} height={420} fill="#F6D58C" opacity={0.85} />
    {[0, 1, 2].map((i) => (
      <path key={i} d={`M ${600 + i * 140} 1240 q 50 -40 100 0 q -50 20 -100 0 Z`} fill="#C88A3A" />
    ))}
    <rect x={560} y={1240} width={480} height={10} fill="#B07E3A" />
    <path d="M 480 900 L 1120 900 L 1080 980 L 520 980 Z" fill="#C8413B" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M ${520 + i * 80} 980 L ${560 + i * 80} 980 L ${560 + i * 80} 900 L ${520 + i * 80 + 10} 900 Z`} fill="#F4ECDB" opacity={0.85} />)}
    <rect x={560} y={640} width={480} height={80} rx={8} fill="#3A2A24" />
    <text x={800} y={696} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#F2C14E" letterSpacing={4}>BOULANGERIE</text>
  </g>
);

const Baguette: React.FC = () => (
  <g transform="rotate(-60)">
    <rect x={-20} y={-150} width={40} height={300} rx={20} fill="#D59A4A" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M -12 ${-110 + i * 70} l 24 -20`} stroke="#A8702E" strokeWidth={6} strokeLinecap="round" />)}
  </g>
);

export const Croise: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const phrase = mot(p, "s04", 6);
  const toi: Place = { x: 330, y: SOL, scale: 1.0, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.baguette], [phrase, { ...P.baguette, armBack: [-60, 40] }]]), breathe(f)) };
  const ex: Place = { x: 740, y: SOL, scale: 0.95, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [phrase + 8, P.bras]]), breathe(f + 5)) };
  const exprToi = exprAt(f, [[0, E.choc], [10, E.gene], [phrase, FAUX]]);
  const exprEx = exprAt(f, [[0, E.choc], [phrase + 8, RAVI]]);
  const tToi = jointWorld(toi, "head");
  const kB = ressort(f - phrase, 240, 12);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.04} to={1.1} origin="50% 60%">
        <Rue moment="jour" blur={10} />
        <AbsoluteFill style={{ filter: "blur(5px)" }}>
          <Svg><Boulangerie /></Svg>
        </AbsoluteFill>
        <Svg>
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} held={<Baguette />} />
          <Perso p={ex} look={EX} expr={exprEx} blink={blinkAt(f, 2)} />
          <Bulle x={tToi.x + 40} y={tToi.y - 100} w={700} h={130} k={kB} dir={1}>
            <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={NOIR}>« ON SE FAIT UNE BOUFFE ? »</text>
          </Bulle>
          <Vole t={f - phrase - 16} from={[540, 520]} to={[540, 640]} jour="SAMEDI" w={240} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

export const Ex: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const avec = mot(p, "s04b", 2);
  const drole = mot(p, "s04c", 0);
  const beau = mot(p, "s04c", 3);
  const paie = mot(p, "s04c", 6);
  const trois = mot(p, "s04d", 3);
  const dont = mot(p, "s04d", 6);
  const lui = mot(p, "s04d", 9);
  const ARRIVE = 22;
  const exX = lin(f, 0, ARRIVE, 1200, 720);
  const copX = lin(f, avec - 6, avec + ARRIVE - 6, 1450, 930);
  const marcheEx = f < ARRIVE;
  const marcheCop = f >= avec - 6 && f < avec + ARRIVE - 6;
  const toi = assisA(300, 1, 1, withLean(poseAt(f, FPS, [[0, P.assisDroit], [paie, P.assisRage], [dont, P.assisDroit]]), breathe(f, 0.8)));
  const ex: Place = { x: exX, y: SOL, scale: 0.95, facing: -1, pose: marcheEx ? walkPose(f, 0.5) : withLean(poseAt(f, FPS, [[ARRIVE, P.debout], [drole, { ...P.gene, head: -10 }]]), breathe(f + 5)) };
  const cop: Place = {
    x: copX, y: SOL, scale: 1.12, facing: -1,
    pose: marcheCop ? walkPose(f, 0.45) : withLean(poseAt(f, FPS, [[0, P.debout], [paie, P.carte], [trois, P.debout], [lui, { ...P.debout, armFront: [150, -10] }]]), breathe(f + 11)),
  };
  const exprToi = exprAt(f, [[0, RAVI], [avec + 4, E.ebahi], [drole, E.gene], [paie, E.rage], [trois, E.panique], [lui + 6, E.sanglots]]);
  const exprEx = exprAt(f, [[0, E.joie], [drole, E.fouRire], [beau, AMOUREUSE]]);
  const exprCop = exprAt(f, [[0, BEAU], [drole, E.fouRire], [beau, BEAU], [lui, { ...BEAU, eyes: "demi", lid: 0.6 }]]);
  const tToi = jointWorld(toi, "head");
  const tCop = jointWorld(cop, "head");
  const mainCop = jointWorld(cop, "handFront");
  const kAdd = ressort(f - paie - 4, 280, 12);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 60%">
        <Restaurant />
        <Svg>
          <Chaise x={300} facing={1} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} />
          <Table x0={390} x1={640} top={1290} />
          <Bougie x={515} y={1290} f={f} />
          <Assiette x={450} y={1290} s={0.7} />
          <Perso p={ex} look={EX} expr={exprEx} blink={blinkAt(f, 2)} />
          {f >= avec - 6 && <Perso p={cop} look={COPAIN} expr={parle(f, drole, beau, exprCop)} blink={blinkAt(f, 6)} />}
          {f >= beau && f < paie && <Etincelles f={f} x={tCop.x} y={tCop.y} r={150} />}
          {kAdd > 0.01 && f < trois && (
            <g transform={`translate(${mainCop.x - 40} ${mainCop.y - 20}) rotate(-8) scale(${kAdd})`}>
              <rect x={-90} y={-60} width={180} height={120} rx={12} fill="#2A2A33" stroke={OR} strokeWidth={5} />
              <rect x={-70} y={-26} width={50} height={36} rx={6} fill={OR} />
              <text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill={CREME}>JE PAIE</text>
            </g>
          )}
          {f >= avec && f < avec + 30 && <Coeur x={ex.x - 20} y={980} s={2} color="#E8728A" />}
          {[0, 1, 2].map((i) => (
            <Vole key={i} t={f - trois - i * 5} from={[1000, 520]} to={[tToi.x - 80 + i * 80, tToi.y - 260 - (i % 2) * 40]} jour={["DIM.", "LUNDI", "MARDI"][i]} w={180}
              avec={i === 2 && f >= dont ? "lui" : undefined} />
          ))}
          {f >= dont && (
            <g transform={`translate(${tToi.x + 80} ${tToi.y - 300})`}>
              <Coeur x={0} y={0} s={1.6 * ressort(f - dont, 300, 10)} color="#E8434B" />
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Tu fais le malade ———

const Telephone: React.FC<{ x: number; y: number; w: number; h: number; titre: string; children: React.ReactNode; avatar?: React.ReactNode }> = ({ x, y, w, h, titre, children, avatar }) => (
  <g>
    <rect x={x - 16} y={y - 16} width={w + 32} height={h + 32} rx={70} fill={NOIR} stroke="#4A4A55" strokeWidth={6} />
    <rect x={x} y={y} width={w} height={h} rx={56} fill="#EEF1F6" />
    <clipPath id={`ecran${x}${y}`}><rect x={x} y={y} width={w} height={h} rx={56} /></clipPath>
    <g clipPath={`url(#ecran${x}${y})`}>
      <rect x={x} y={y} width={w} height={150} fill="#FFFFFF" />
      <rect x={x} y={y + 150} width={w} height={3} fill="#D3D8E2" />
      {avatar}
      <text x={x + w / 2 + (avatar ? 30 : 0)} y={y + 98} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={NOIR}>{titre}</text>
      {children}
    </g>
  </g>
);

// Message à droite (envoyé) ou à gauche (reçu). (x, y) = coin haut, côté du bord.
const Message: React.FC<{ x: number; y: number; lignes: string[]; k: number; envoye?: boolean; fond?: string; fs?: number; maxW: number }> = ({
  x, y, lignes, k, envoye = true, fond, fs = 40, maxW,
}) => {
  if (k <= 0.01) return null;
  const w = Math.min(maxW, Math.max(...lignes.map((l) => l.length)) * fs * 0.56 + 64);
  const h = lignes.length * fs * 1.25 + 40;
  const x0 = envoye ? x - w : x;
  return (
    <g opacity={Math.min(1, k * 2)} transform={`translate(${(1 - k) * (envoye ? 60 : -60)} ${(1 - k) * 30})`}>
      <rect x={x0} y={y} width={w} height={h} rx={34} fill={fond ?? (envoye ? "#2E7CF6" : "#FFFFFF")} stroke={envoye ? "none" : "#D3D8E2"} strokeWidth={3} />
      {lignes.map((l, i) => (
        <text key={i} x={x0 + 32} y={y + 20 + fs + i * fs * 1.25} fontFamily={FONT} fontWeight={800} fontSize={fs} fill={envoye ? "#FFFFFF" : NOIR}>{l}</text>
      ))}
    </g>
  );
};

export const Refuse: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const envoi = mot(p, "s05", 0);
  const refuse = mot(p, "s05", 4);
  const PX = 390;
  const PY = 540;
  const PW = 500;
  const PH = 860;
  const kM = ressort(f - envoi - 2, 260, 13);
  const rouge = f >= refuse;
  const place: Place = { x: 250, y: 1700, scale: 0.9, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.tel], [refuse, { ...P.surpris, lean: 0 }]]), breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.sournois, mouth: "coin" }], [refuse + 2, E.panique]]);
  const shake = rouge && f < refuse + 10 ? Math.sin(f * 3) * 12 : 0;
  return (
    <AbsoluteFill>
      <Chambre blur={16} />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.45)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="55% 50%">
        <Svg>
          <g transform={`translate(${shake} 0)`}>
            <Telephone x={PX} y={PY} w={PW} h={PH} titre="KÉVIN" avatar={<circle cx={PX + 110} cy={PY + 84} r={40} fill="#9CC0E4" />}>
              <Message x={PX + PW - 30} y={PY + 220} lignes={["Désolé, je suis", "malade…"]} k={kM} maxW={PW - 60} fond={rouge ? ROUGE : undefined} />
              {rouge && (
                <g transform={`translate(${PX + PW - 60} ${PY + 400}) scale(${ressort(f - refuse, 300, 10)})`}>
                  <circle r={30} fill={ROUGE} />
                  <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF">!</text>
                </g>
              )}
              {rouge && <text x={PX + PW - 110} y={PY + 414} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={30} fill={ROUGE}>Non distribué</text>}
            </Telephone>
          </g>
          <Perso p={place} look={TOI_PYJAMA} expr={expr} blink={blinkAt(f, 2)} />
        </Svg>
      </Camera>
      <Tampon f={f - refuse} text="MESSAGE REFUSÉ" color={ROUGE} x={640} y={1020} angle={-8} size={80} />
    </AbsoluteFill>
  );
};

// Lit vu de côté, héros couché dessous (tête à gauche).
const Lit: React.FC<{ f: number; expr: Expression }> = ({ f, expr }) => (
  <g>
    <rect x={120} y={1330} width={860} height={60} rx={16} fill="#4A3A5A" />
    <rect x={120} y={1390} width={40} height={170} fill="#3A2A44" />
    <rect x={940} y={1390} width={40} height={170} fill="#3A2A44" />
    <rect x={100} y={1080} width={60} height={310} rx={20} fill="#3A2A44" />
    <rect x={170} y={1220} width={220} height={110} rx={50} fill="#EDE6F2" />
    <g transform="translate(750 1272) rotate(-90)">
      <Stickman x={0} y={0} scale={0.9} facing={1} pose={{ ...P.debout, head: -6 }} expr={expr} blink={blinkAt(f, 3)} outfit="pyjama" rims={RIM_TOI} tete={<Thermometre />} shadow={false} />
    </g>
    <path d="M 420 1340 Q 420 1170 560 1170 L 960 1180 Q 990 1260 980 1340 Z" fill="#7FA8D8" />
    <path d="M 420 1340 Q 420 1170 560 1170 L 600 1172 Q 470 1200 470 1340 Z" fill="#9CC0E8" />
  </g>
);

export const Jambes: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const mais = mot(p, "s05b", 4);
  const resto = mot(p, "s05b", 11);
  const pyjama = p.s.s05c ?? d;
  if (f < mais) {
    return (
      <AbsoluteFill>
        <Chambre blur={12} />
        <AbsoluteFill style={{ background: "rgba(8,8,22,0.35)" }} />
        <Camera f={f} d={mais} from={1.05} to={1.1} origin="35% 65%">
          <Svg>
            <Lit f={f} expr={exprAt(f, [[0, { ...E.sournois, mouth: "coin" }]])} />
            <text x={760} y={1000} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={CREME} opacity={0.8}>Z z z</text>
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const g = f - mais;
  const marche = walkPose(g, 0.9);
  const pose: Pose = { ...P.resiste, legBack: marche.legBack, legFront: marche.legFront, lean: P.resiste.lean + Math.sin(g * 0.45) * 4, armBack: [-150 + Math.sin(g * 0.7) * 20, 40], armFront: [-120 + Math.cos(g * 0.8) * 25, 30] };
  const place: Place = { x: 470, y: SOL, scale: 1.05, facing: 1, pose };
  const kS = ressort(f - resto + 6, 200, 13);
  const kP = ressort(f - pyjama, 300, 10);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.04} origin="50% 60%" shake={3}>
        <Rue moment="nuit" blur={10} decalage={g * 26} />
        <Svg>
          {/* traits de vitesse */}
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={((-g * 60 + i * 260) % 1400 + 1400) % 1400 - 200} y={1000 + i * 70} width={180} height={8} rx={4} fill="#FFFFFF" opacity={0.25} />
          ))}
          <Perso p={place} look={TOI_PYJAMA} expr={E.panique} blink={0} />
          {/* enseigne du restaurant qui arrive */}
          {kS > 0.01 && (
            <g transform={`translate(${1300 - kS * 480} 900)`}>
              <rect x={-170} y={-60} width={340} height={120} rx={20} fill="#2A1C2E" stroke="#FF8FA8" strokeWidth={8} />
              <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill="#FFD3DC">CHEZ MARCEL</text>
            </g>
          )}
          {g < 26 && <Pop f={g} x={330} y={1040} text="NON !" color={CREME} size={80} dur={26} />}
        </Svg>
      </Camera>
      {kP > 0.01 && (
        <Svg>
          <g transform={`translate(540 640) rotate(-6) scale(${kP})`}>
            <rect x={-300} y={-80} width={600} height={160} rx={30} fill="#8FB3E8" stroke={NOIR} strokeWidth={8} />
            {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-300 + i * 100 + 30} y={-80} width={30} height={160} fill="#5F86C4" opacity={0.5} />)}
            <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={88} fill="#FFFFFF" stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">EN PYJAMA</text>
          </g>
        </Svg>
      )}
    </AbsoluteFill>
  );
};

// ——— L'agenda : 47 dîners ———

const MOIS = ["NOVEMBRE", "DÉCEMBRE", "JANVIER", "FÉVRIER", "MARS"];

export const Agenda: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const quarante = T.agenda - o;
  const soirs = mot(p, "s06b", 0);
  const mars = mot(p, "s06b", 4);
  const euros = mot(p, "s06c", 0);
  const kilos = mot(p, "s06c", 5);
  const n = diners(f + o);
  const iMois = Math.min(4, Math.floor(lin(f, soirs, mars + 2, 0, 4.999)));
  const pleins = f < soirs ? Math.min(35, n) : 35;
  const CX = 220;
  const CY = 470;
  const CW = 700;
  const CH = 690;
  const cell = CW / 7;
  const kC = ressort(f, 200, 13);
  const kB = ressort(f - kilos, 240, 12);
  const toi: Place = { x: 150, y: 1700, scale: 0.86, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [quarante, P.surpris], [kilos, P.gene]]), breathe(f)) };
  const exprToi = exprAt(f, [[0, E.choc], [quarante + 4, E.ebahi], [euros, E.panique], [kilos + 4, E.sanglots]]);
  const ventre = jointWorld(toi, "hip");
  const epaule = jointWorld(toi, "shoulder");
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 45%">
        <Svg>
          <g transform={`translate(0 ${(1 - kC) * 600})`} opacity={Math.min(1, kC * 2)}>
            <rect x={CX + 12} y={CY + 16} width={CW} height={CH} rx={30} fill="#000" opacity={0.35} />
            <rect x={CX} y={CY} width={CW} height={CH} rx={30} fill="#FFFFFF" />
            <path d={`M ${CX} ${CY + 30} Q ${CX} ${CY} ${CX + 30} ${CY} L ${CX + CW - 30} ${CY} Q ${CX + CW} ${CY} ${CX + CW} ${CY + 30} L ${CX + CW} ${CY + 120} L ${CX} ${CY + 120} Z`} fill={ROUGE} />
            <text x={CX + CW / 2} y={CY + 84} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#FFFFFF" letterSpacing={6}>{MOIS[iMois]}</text>
            {["L", "M", "M", "J", "V", "S", "D"].map((j, i) => (
              <text key={i} x={CX + cell * (i + 0.5)} y={CY + 166} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#9A9EAC">{j}</text>
            ))}
            {Array.from({ length: 35 }, (_, i) => {
              const cx = CX + cell * ((i % 7) + 0.5);
              const cy = CY + 236 + Math.floor(i / 7) * 96;
              const plein = i < pleins;
              const kk = plein ? ressort(f - (f < soirs ? quarante + i : soirs + ((i * 7) % 11)), 320, 12) : 0;
              return (
                <g key={i}>
                  <rect x={cx - cell / 2 + 5} y={cy - 42} width={cell - 10} height={84} rx={12} fill={plein ? "#FCE3E3" : "#F2F3F7"} />
                  <text x={cx - cell / 2 + 16} y={cy - 18} fontFamily={FONT} fontWeight={800} fontSize={22} fill="#9A9EAC">{i + 1}</text>
                  {plein && <Couverts x={cx + 6} y={cy + 8} s={0.95 * kk} />}
                </g>
              );
            })}
          </g>
          <Pastille x={640} y={1250} text="−1 200 €" color={ROUGE} k={ressort(f - euros, 260, 12)} fs={64} />
          <Pop f={f - kilos} x={420} y={1190} text="+4 KG" color={JAUNE} size={100} dur={70} />
        </Svg>
        <Svg>
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 2)} shadow={false} />
          {kB > 0.01 && (
            <ellipse cx={(ventre.x + epaule.x) / 2 + 26 * kB} cy={ventre.y * 0.62 + epaule.y * 0.38} rx={34 + 30 * kB} ry={70 + 8 * kB} fill={C.sweatBleu} stroke={C.sweatBleuOmbre} strokeWidth={4} />
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Léo ———

export const Leo: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const leo = mot(p, "s07", 5);
  const jamais = mot(p, "s07b", 5);
  const ecris = mot(p, "s07c", 3);
  const phrase = mot(p, "s07c", 4);
  const toi: Place = { x: 330, y: SOL, scale: 1.05, facing: 1, pose: withLean(poseAt(f, FPS, [[0, { ...P.debout, head: -8 }], [ecris - 4, P.tel]]), breathe(f)) };
  const exprToi = exprAt(f, [[0, { ...E.inquiet, look: { x: 0.4, y: -0.6 } }], [leo, { ...RAVI, look: { x: 0.4, y: -0.6 } }], [jamais, E.gene], [ecris, { ...E.fier, look: { x: 0.5, y: 0.5 } }]]);
  const tToi = jointWorld(toi, "head");
  const kP = ressort(f - leo + 4, 220, 12);
  const main = jointWorld(toi, "handFront");
  const kM = ressort(f - phrase, 260, 12);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="40% 55%">
        <Salon nuit blur={14} />
        <AbsoluteFill style={{ background: "rgba(8,8,22,0.3)" }} />
        <Svg>
          {/* pensée : Léo */}
          {kP > 0.01 && (
            <g opacity={Math.min(1, kP * 2) * (1 - lin(f, ecris, ecris + 8, 0, 0.7))}>
              <circle cx={tToi.x + 90} cy={tToi.y - 130} r={16 * kP} fill={CREME} />
              <circle cx={tToi.x + 140} cy={tToi.y - 190} r={24 * kP} fill={CREME} />
              <g transform={`translate(720 700) scale(${kP})`}>
                <ellipse rx={260} ry={200} fill={CREME} />
                <clipPath id="penseeLeo"><ellipse rx={250} ry={190} /></clipPath>
                <g clipPath="url(#penseeLeo)">
                  <rect x={-260} y={-200} width={520} height={400} fill="#3A4A6A" />
                  <Stickman x={0} y={430} scale={0.8} facing={-1} pose={withLean({ ...P.debout, head: -4, armFront: [150, -10] }, breathe(f))} expr={E.joie} blink={blinkAt(f, 7)}
                    outfit="sweatRouge" rims={RIM_FROID} tete={<Casquette />} shadow={false} />
                </g>
                <text x={0} y={-150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={CREME} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">LÉO</text>
                {f >= jamais && (
                  <g transform={`translate(150 120) rotate(-10) scale(${ressort(f - jamais, 300, 10)})`}>
                    <rect x={-120} y={-40} width={240} height={80} rx={14} fill={ROUGE} />
                    <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#FFFFFF">0 DÎNER</text>
                  </g>
                )}
              </g>
            </g>
          )}
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)}
            held={<g transform="rotate(-12)"><rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} /><rect x={-17} y={-70} width={34} height={64} rx={4} fill="#7FB8E8" /></g>} />
          {kM > 0.01 && (
            <g transform={`translate(${main.x - 60} ${main.y - 170 - kM * 40}) scale(${kM})`}>
              <rect x={-20} y={-60} width={480} height={100} rx={40} fill="#2E7CF6" />
              <text x={220} y={6} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#FFFFFF">On se fait une bouffe ?</text>
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

export const Reponse: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const rep = p.s.s08 ?? 0;
  const juillet = mot(p, "s08", 7);
  const aussi = p.s.s08b ?? d;
  const tout = mot(p, "s08b", 5);
  const PX = 110;
  const PY = 500;
  const PW = 500;
  const PH = 800;
  const kR = ressort(f - rep - 2, 240, 13);
  const tape = f < rep + 2;
  const split = f >= aussi;
  if (split) {
    const g = f - aussi;
    const kG = ressort(g, 200, 13);
    const toi: Place = { x: 270, y: SOL, scale: 0.92, facing: 1, pose: withLean(P.pleure, breathe(f)) };
    const leo: Place = { x: 810, y: SOL, scale: 0.92, facing: -1, pose: withLean(poseAt(g, FPS, [[0, P.gene], [tout - aussi, P.pleure]]), breathe(f + 5)) };
    const pile = (x: number, nb: number, t0: number) =>
      Array.from({ length: nb }, (_, i) => (
        <Invitation key={i} x={x + ((i * 37) % 60) - 30} y={1180 - i * 34} w={170} jour={["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"][i % 7]} heure="20 H"
          rot={((i * 53) % 24) - 12} k={ressort(g - t0 - i, 320, 12)} />
      ));
    return (
      <AbsoluteFill>
        <FondNuit />
        <Svg>
          <rect x={538} y={430} width={4} height={1200} fill="#2A2A33" />
          {pile(270, 10, 0)}
          {pile(810, 16, 4)}
          <Perso p={toi} look={TOI} expr={E.sanglots} blink={0} />
          <Perso p={leo} look={LEO} expr={exprAt(g, [[0, E.gene], [tout - aussi, E.sanglots]])} blink={blinkAt(f, 4)} />
          <Pastille x={270} y={540} text="TOI : MARS" color={PECHE} k={kG} fs={46} />
          <Pastille x={810} y={540} text="LÉO : JUILLET" color={CYAN} k={ressort(g - 4, 200, 13)} fs={46} />
        </Svg>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={aussi} from={1} to={1.05} origin="50% 50%">
        <Svg>
          <Telephone x={PX} y={PY} w={PW} h={PH} titre="LÉO"
            avatar={<g><circle cx={PX + 110} cy={PY + 84} r={40} fill="#C8413B" /><circle cx={PX + 110} cy={PY + 84} r={22} fill={C.silhouette} /></g>}>
            <Message x={PX + PW - 30} y={PY + 200} lignes={["On se fait une", "bouffe ?"]} k={1} maxW={PW - 60} />
            {tape && (
              <g>
                <rect x={PX + 30} y={PY + 360} width={140} height={70} rx={35} fill="#FFFFFF" stroke="#D3D8E2" strokeWidth={3} />
                {[0, 1, 2].map((i) => <circle key={i} cx={PX + 70 + i * 30} cy={PY + 395} r={9} fill="#9A9EAC" opacity={0.4 + 0.6 * ((Math.floor(f / 4) + i) % 3 === 0 ? 1 : 0)} />)}
              </g>
            )}
            <Message x={PX + 30} y={PY + 360} lignes={["Carrément !!", "Mon premier soir", "libre : juillet"]} k={kR} envoye={false} maxW={PW - 60} fs={40} />
            {f >= juillet && (
              <g transform={`translate(${PX + 300} ${PY + 600}) scale(${ressort(f - juillet, 300, 10)})`}>
                <rect x={-110} y={-36} width={220} height={72} rx={36} fill={JAUNE} />
                <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={NOIR}>JUILLET ?!</text>
              </g>
            )}
          </Telephone>
          <Perso p={{ x: 820, y: 1560, scale: 0.9, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tel], [juillet, P.surpris]]), breathe(f)) }}
            look={TOI} expr={exprAt(f, [[0, RAVI], [juillet + 2, E.panique]])} blink={blinkAt(f, 2)} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};
