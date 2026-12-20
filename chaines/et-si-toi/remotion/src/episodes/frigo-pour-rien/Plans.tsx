import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Chambre } from "../../decor/Chambre";
import { Cuisine } from "../../decor/Cuisine";
import { Restaurant } from "../../decor/Restaurant";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, Face, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { Camera, Flash } from "../../ui/Habillage";
import { Svg } from "../../ui/Outils";
import { etat, motG, PORTES_ENNUI, PORTE_TELE, QUEUE_A, QUEUE_B, SAUTS_QUEUE, SAUTS_TELE, ventreA, ventreDe, type Porte } from "./temps";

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
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const R = BONES.headR;
const E = EXPRESSIONS;
const BLASE: Expression = { ...E.neutre, lid: 0.6, browY: 0.04, browTilt: 4, mouth: "trait", look: { x: 0.9, y: 0.1 } };
const ESPOIR: Expression = { ...E.joie, look: { x: 0.9, y: -0.1 } };

const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "dents" ? "cri" : "ovale" } : e;

// ——— Personnages ———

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
const Calvitie: React.FC = () => (
  <path d={`M ${-R * 0.98} ${-R * 0.1} A ${R} ${R} 0 0 1 ${-R * 0.2} ${-R * 0.98} Q ${-R * 0.5} ${-R * 0.6} ${-R * 0.98} ${-R * 0.1} Z`} fill="#6A6A72" />
);
// Voile de la mariée, qui retombe derrière la tête.
const Voile: React.FC = () => (
  <path d={`M ${-R * 0.5} ${-R * 0.95} Q ${-R * 1.7} ${-R * 0.4} ${-R * 1.5} ${R * 1.6} L ${-R * 0.9} ${R * 1.4} Q ${-R * 1.0} ${-R * 0.2} ${-R * 0.1} ${-R * 0.9} Z`} fill="#F6F2EA" opacity={0.75} />
);
const Fleur: React.FC = () => <circle cx={R * 0.0} cy={R * 0.0} r={0} />;

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode; cheveux?: Cheveux };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FRIGO: Rim[] = [{ dx: -11, dy: -8, color: PECHE }, { dx: 12, dy: -6, color: "#F2F8FF" }];
const RIM_F: Rim[] = [{ dx: 11, dy: -8, color: FROID }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const TOI_PYJ: Look = { outfit: "pyjama", rims: RIM_TOI };
const TOI_COSTUME: Look = { outfit: "costume", rims: RIM_TOI };
const TOI_CHEMISE: Look = { outfit: "chemise", rims: RIM_TOI };
const LEO: Look = { outfit: "sweatRouge", rims: RIM_F, tete: <Casquette /> };
const LEO_MARIE: Look = { outfit: "costume", rims: RIM_F, tete: <Casquette /> };
const MARIEE: Look = { outfit: "blouse", rims: RIM_F, cheveux: { couleur: "#5A3622", style: "chignon" }, tete: <Voile /> };
const CHEF: Look = { outfit: "costume", rims: RIM_F, tete: <><Calvitie /><Lunettes /></> };
const SARAH: Look = { outfit: "gilet", rims: RIM_F, cheveux: { couleur: "#C99A4A", style: "queue" } };
const KARIM: Look = { outfit: "chemise", rims: RIM_F };
const INVITES: Look[] = [
  { outfit: "costume", rims: RIM_F },
  { outfit: "gilet", rims: RIM_F, cheveux: { couleur: "#2A1E18", style: "carre" } },
  { outfit: "pull", rims: RIM_F },
  { outfit: "chemise", rims: RIM_F, cheveux: { couleur: "#8A8590", style: "chignon" } },
  { outfit: "sweatVert", rims: RIM_F },
  { outfit: "costume", rims: RIM_F, cheveux: { couleur: "#C99A4A", style: "queue" } },
  { outfit: "gilet", rims: RIM_F },
];
void Fleur;

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; opacity?: number; ventre?: number; rims?: Rim[] }> = ({ p, look, expr, blink = 0, held, opacity, ventre = 0, rims }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={rims ?? look.rims}
    held={held} tete={look.tete} cheveux={look.cheveux} shadow={false} opacity={opacity} ventre={ventre} />
);
const assis = (x: number, hy: number, scale: number, facing: 1 | -1, pose: Pose): Place => ({ x, y: hy + 128 * scale, scale, facing, pose });

const P = {
  debout: POSES.debout,
  tire: { ...POSES.debout, lean: 6, head: 4, armBack: [-16, 10], armFront: [88, 2] },
  regarde: { ...POSES.debout, lean: 12, head: 10, armBack: [-14, 12], armFront: [70, 40] },
  penche: { ...POSES.debout, lean: 18, head: 12, armBack: [-20, 14], armFront: [96, 4] },
  mains: { ...POSES.debout, lean: -4, head: -4, armBack: [30, 110], armFront: [36, 112] },
  tient: { ...POSES.debout, lean: 2, head: 6, armBack: [-12, 8], armFront: [62, 50] },
  montre: { ...POSES.debout, lean: -2, head: -2, armBack: [-14, 8], armFront: [96, 14] },
  panique: { ...POSES.debout, lean: -8, head: -6, armBack: [-150, 20], armFront: [160, -6] },
  gene: { ...POSES.debout, lean: 4, head: 12, armBack: [-20, 120], armFront: [30, 130] },
  fier: { ...POSES.debout, lean: -6, head: -10, armBack: [-40, -90], armFront: [40, 90] },
  ventreRentre: { ...POSES.debout, lean: -10, head: -8, armBack: [-30, -40], armFront: [24, 40] },
  pose: { ...POSES.debout, lean: 10, head: 14, armBack: [-14, 8], armFront: [70, 50] },
  leve: { ...POSES.debout, lean: 4, head: -4, armBack: [-14, 8], armFront: [150, -20] },
  ventreTient: { ...POSES.debout, lean: 6, head: 10, armBack: [20, 80], armFront: [40, 86] },
  micro: { ...POSES.debout, lean: 2, head: -4, armBack: [-16, 8], armFront: [60, 70] },
  assisPc: { ...POSES.assis, lean: 6, head: 6, armBack: [40, 50], armFront: [56, 44] },
  assisGene: { ...POSES.assis, lean: 2, head: 10, armBack: [30, 110], armFront: [36, 116] },
  assisParle: { ...POSES.assis, lean: 2, head: -2, armBack: [20, 50], armFront: [50, 70] },
} satisfies Record<string, Pose>;

// ——— Habillages communs ———

const Pop: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; dur?: number; rot?: number }> = ({ f, x, y, text, color = JAUNE, size = 64, dur = 42, rot = 0 }) => {
  if (f < 0 || f > dur) return null;
  const k = ressort(f, 320, 10);
  const yy = y - f * 1.0;
  return (
    <text x={x} y={yy} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={size * 0.16}
      paintOrder="stroke fill" opacity={lin(f, dur - 10, dur, 1, 0)} transform={`translate(${x} ${yy}) rotate(${rot}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-yy})`}>{text}</text>
  );
};
const Fixe: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; rot?: number }> = ({ f, x, y, text, color = JAUNE, size = 64, rot = 0 }) => {
  if (f < 0) return null;
  const k = ressort(f, 320, 11);
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={size * 0.16}
      paintOrder="stroke fill" opacity={Math.min(1, f / 3)} transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-y})`}>{text}</text>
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
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * 0.16} fill="rgba(13,13,18,0.6)" stroke={color} strokeWidth={size * 0.1} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};
const Lueur: React.FC<{ x: number; y: number; color?: string; k?: number; rx?: number; ry?: number }> = ({ x, y, color = "#FFF2CF", k = 1, rx = 420, ry = 520 }) =>
  k <= 0.01 ? null : <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={color} opacity={0.26 * k} style={{ mixBlendMode: "screen", filter: "blur(50px)" }} />;

// Horloge à chiffres (four, réveil).
const Horloge: React.FC<{ x: number; y: number; k: number; texte: string; color?: string; s?: number }> = ({ x, y, k, texte, color = VERT, s = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * s})`}>
      <rect x={-190} y={-80} width={380} height={160} rx={30} fill="#0D0D12" stroke="#3A3A48" strokeWidth={8} />
      <text y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={124} fill={color} style={{ filter: `drop-shadow(0 0 14px ${color})` }}>{texte}</text>
    </g>
  );
};

// Ouverture de porte (0..1) d'après une liste [ouverture, fermeture].
const porte = (f: number, portes: Porte[]) => {
  let k = 0;
  for (const [a, b] of portes) {
    if (f < a) break;
    k = f < b ? Math.min(1, ressort(f - a, 240, 15)) : Math.max(0, 1 - ressort(f - b, 320, 20));
  }
  return Math.max(0, Math.min(1, k));
};

// Bouton doré qui saute (trajectoire balistique depuis (x, y)).
const BoutonVole: React.FC<{ f: number; x: number; y: number; vx: number; vy: number; s?: number }> = ({ f, x, y, vx, vy, s = 1 }) => {
  if (f < 0 || f > 40) return null;
  const xx = x + vx * f;
  const yy = y + vy * f + 1.6 * f * f;
  return (
    <g transform={`translate(${xx} ${yy}) rotate(${f * 30}) scale(${s})`}>
      <circle r={20} fill="#C9A24A" stroke="#7A5A1A" strokeWidth={4} />
      {[[-6, -6], [6, -6], [-6, 6], [6, 6]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={3} fill="#7A5A1A" />)}
    </g>
  );
};

// ——— Le frigo (vue de face, porte du bas sur charnière à droite) ———
// Repère : coin bas-gauche en (x, sol), 450 × 980 à l'échelle 1.

type FrigoP = {
  x: number; sol: number; s?: number; ouvert?: number; nuit?: boolean; jambon?: number; traits?: number; chaine?: number; chaineTombe?: number; id: string;
};
const FW = 450;
const FH = 980;
const Frigo: React.FC<FrigoP> = ({ x, sol, s = 1, ouvert = 0, nuit = true, jambon = 0, traits = 0, chaine = 0, chaineTombe = 0, id }) => {
  const o = Math.max(0, Math.min(1, ouvert));
  const corps = nuit ? "#8E96A8" : "#DCE1E8";
  const ombre = nuit ? "#6E7588" : "#B4BCC8";
  const fz = FH * 0.27;
  const y1 = -FH + fz + 8;
  const ix = 18;
  const iw = FW - 36;
  const iy = y1 + 14;
  const ih = -20 - iy;
  const th = (o * Math.PI) / 2;
  const dw = (FW - 12) * Math.cos(th);
  const dx = 6 + (FW - 12) - dw;
  const pw = (FW - 12) * Math.sin(th) * 0.42;
  const sh = (fr: number) => iy + ih * fr;
  return (
    <g transform={`translate(${x} ${sol}) scale(${s})`}>
      <defs>
        <linearGradient id={`int${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFBEA" />
          <stop offset="1" stopColor="#E8EEF2" />
        </linearGradient>
      </defs>
      {o > 0.01 && <ellipse cx={FW * 0.3} cy={6} rx={FW * 1.0} ry={50} fill="#FFF3D0" opacity={0.3 * o} />}
      <rect x={10} y={-6} width={FW} height={16} rx={8} fill="#000" opacity={0.35} />
      <rect x={0} y={-FH} width={FW} height={FH} rx={28} fill={corps} />
      <rect x={FW - 22} y={-FH + 20} width={14} height={FH - 40} rx={7} fill={ombre} opacity={0.6} />
      {/* congélateur */}
      <rect x={6} y={-FH + 6} width={FW - 12} height={fz - 4} rx={22} fill={corps} stroke={ombre} strokeWidth={5} />
      <rect x={30} y={-FH + fz - 110} width={18} height={80} rx={9} fill={ombre} />
      {Array.from({ length: traits }).map((_, i) => {
        const g = Math.floor(i / 5);
        const k = i % 5;
        const bx = 110 + g * 120;
        return k < 4 ? (
          <line key={i} x1={bx + k * 20} y1={-FH + 70} x2={bx + k * 20 + 4} y2={-FH + 170} stroke={ROUGE} strokeWidth={9} strokeLinecap="round" />
        ) : (
          <line key={i} x1={bx - 14} y1={-FH + 150} x2={bx + 78} y2={-FH + 86} stroke={ROUGE} strokeWidth={9} strokeLinecap="round" />
        );
      })}
      {/* intérieur */}
      {o > 0.01 && (
        <g>
          <rect x={ix} y={iy} width={iw} height={ih} rx={12} fill={`url(#int${id})`} />
          {[0.28, 0.52, 0.74].map((fr, i) => <rect key={i} x={ix + 4} y={sh(fr)} width={iw - 8} height={8} fill="#BFD4E0" opacity={0.9} />)}
          {/* étage 1 : lait, cornichons, yaourts */}
          <path d={`M ${ix + 50} ${sh(0.28)} L ${ix + 50} ${sh(0.28) - 120} L ${ix + 62} ${sh(0.28) - 150} L ${ix + 92} ${sh(0.28) - 150} L ${ix + 104} ${sh(0.28) - 120} L ${ix + 104} ${sh(0.28)} Z`} fill="#F4F6FA" stroke="#C8D0DA" strokeWidth={3} />
          <rect x={ix + 50} y={sh(0.28) - 90} width={54} height={36} fill="#5A8AD8" />
          <rect x={ix + 160} y={sh(0.28) - 96} width={86} height={96} rx={14} fill="#7FA858" opacity={0.85} />
          <rect x={ix + 154} y={sh(0.28) - 114} width={98} height={22} rx={6} fill="#C9A24A" />
          <rect x={ix + 290} y={sh(0.28) - 56} width={46} height={56} rx={6} fill="#F4F0F4" />
          <rect x={ix + 342} y={sh(0.28) - 56} width={46} height={56} rx={6} fill="#F4F0F4" />
          <rect x={ix + 290} y={sh(0.28) - 60} width={98} height={10} fill="#E8728A" />
          {/* étage 2 : jambon, citron */}
          <g transform={`translate(${ix + 150} ${sh(0.52) - 40}) scale(${1 + jambon * 0.25})`}>
            <rect x={-100} y={-38} width={200} height={76} rx={18} fill="#F2A7B4" stroke="#D07888" strokeWidth={4} />
            <rect x={-70} y={-20} width={140} height={40} rx={8} fill="#FFFFFF" />
            <text y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#C8413B">JAMBON</text>
          </g>
          <ellipse cx={ix + 330} cy={sh(0.52) - 34} rx={40} ry={32} fill="#F2D23A" />
          {/* étage 3 : ketchup, beurre */}
          <path d={`M ${ix + 60} ${sh(0.74)} L ${ix + 56} ${sh(0.74) - 110} Q ${ix + 80} ${sh(0.74) - 140} ${ix + 104} ${sh(0.74) - 110} L ${ix + 100} ${sh(0.74)} Z`} fill="#D8343A" />
          <rect x={ix + 200} y={sh(0.74) - 50} width={120} height={50} rx={8} fill="#F6E27A" />
          {/* bacs à légumes */}
          <rect x={ix + 14} y={sh(0.77)} width={iw / 2 - 20} height={ih * 0.21} rx={10} fill="#CFE6EE" opacity={0.7} stroke="#A8C8D4" strokeWidth={4} />
          <rect x={ix + iw / 2 + 6} y={sh(0.77)} width={iw / 2 - 20} height={ih * 0.21} rx={10} fill="#CFE6EE" opacity={0.7} stroke="#A8C8D4" strokeWidth={4} />
          <ellipse cx={ix + iw * 0.25} cy={sh(0.88)} rx={60} ry={30} fill="#7FB858" opacity={0.6} />
          {jambon > 0.01 && (
            <ellipse cx={ix + 150} cy={sh(0.52) - 40} rx={140} ry={80} fill="none" stroke={JAUNE} strokeWidth={10} opacity={jambon}
              strokeDasharray={700} strokeDashoffset={700 * (1 - jambon)} />
          )}
        </g>
      )}
      {/* porte (face avant, qui se replie vers la charnière) */}
      {dw > 2 && (
        <g>
          <rect x={dx} y={y1} width={dw} height={-6 - y1} rx={Math.min(22, dw / 2)} fill={corps} stroke={ombre} strokeWidth={5} />
          {dw > 60 && <rect x={dx + 24 * (dw / (FW - 12))} y={y1 + 60} width={18} height={180} rx={9} fill={ombre} />}
        </g>
      )}
      {/* face intérieure de la porte, au-delà de la charnière */}
      {o > 0.02 && (
        <g>
          <path d={`M ${FW - 6} ${y1} L ${FW - 6 + pw} ${y1 - 60 * Math.sin(th)} L ${FW - 6 + pw} ${-6 + 60 * Math.sin(th)} L ${FW - 6} ${-6} Z`} fill={nuit ? "#B8C0CE" : "#E4E8EE"} stroke={ombre} strokeWidth={4} />
          {[0.3, 0.6].map((fr, i) => (
            <rect key={i} x={FW} y={y1 + (-6 - y1) * fr} width={pw * 0.9} height={10} fill="#9FB2C2" />
          ))}
          <rect x={FW + pw * 0.2} y={y1 + (-6 - y1) * 0.6 - 120} width={Math.max(4, pw * 0.3)} height={120} rx={6} fill="#3E9A5A" />
        </g>
      )}
      {/* chaîne et cadenas */}
      {chaine > 0.01 && (
        <g opacity={chaine * (1 - chaineTombe)} transform={`translate(0 ${chaineTombe * 300}) rotate(${chaineTombe * 12} ${FW / 2} ${-FH * 0.45})`}>
          {[[[-10, -FH + 160], [FW + 10, -240]], [[FW + 10, -FH + 160], [-10, -240]]].map(([a, b], i) => {
            const n = 16;
            return (
              <g key={i}>
                {Array.from({ length: n }).map((_, k) => {
                  const t = (k + 0.5) / n;
                  const cx = a[0] + (b[0] - a[0]) * t;
                  const cy = a[1] + (b[1] - a[1]) * t;
                  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
                  return <ellipse key={k} cx={cx} cy={cy} rx={22} ry={11} fill="none" stroke="#5A5E68" strokeWidth={8} transform={`rotate(${ang + (k % 2) * 90} ${cx} ${cy})`} />;
                })}
              </g>
            );
          })}
          <g transform={`translate(${FW / 2} ${-FH * 0.52 + 56})`}>
            <path d="M -36 -40 L -36 -70 A 36 36 0 0 1 36 -70 L 36 -40" fill="none" stroke="#8A8E98" strokeWidth={14} />
            <rect x={-62} y={-44} width={124} height={104} rx={16} fill="#C9A24A" stroke="#7A5A1A" strokeWidth={5} />
            <circle cx={0} cy={0} r={12} fill="#3A2A10" />
            <rect x={-5} y={0} width={10} height={28} fill="#3A2A10" />
          </g>
        </g>
      )}
    </g>
  );
};

// Poignée de la porte du bas (position écran), pour y poser une main.
const poignee = (x: number, sol: number, s = 1) => ({ x: x + 33 * s, y: sol + (-FH + FH * 0.27 + 8 + 150) * s });

// ——— Cuisine (frigo à droite, plan de travail à gauche) ———

const SOL = 1660;
const FX = 560;
const Pot: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    {[-40, -10, 22, 46].map((a, i) => (
      <ellipse key={i} cx={Math.sin((a * Math.PI) / 180) * 40} cy={-96 - Math.cos((a * Math.PI) / 180) * 20} rx={18} ry={50} fill={i % 2 ? "#3E8A4A" : "#4FA25A"} transform={`rotate(${a} ${Math.sin((a * Math.PI) / 180) * 40} ${-96})`} />
    ))}
    <path d="M -48 -84 L 48 -84 L 36 0 L -36 0 Z" fill="#C2643A" />
    <rect x={-54} y={-92} width={108} height={18} rx={6} fill="#A8532E" />
  </g>
);
const Cle: React.FC<{ x: number; y: number; s?: number; rot?: number; brille?: number }> = ({ x, y, s = 1, rot = 0, brille = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {brille > 0.01 && <g stroke="#FFF6C8" strokeWidth={6} strokeLinecap="round" opacity={brille}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1={0} y1={-46} x2={0} y2={-70} transform={`rotate(${a})`} />)}
    </g>}
    <circle cx={-24} cy={0} r={20} fill="none" stroke="#E2B84A" strokeWidth={10} />
    <rect x={-6} y={-6} width={56} height={12} rx={4} fill="#E2B84A" />
    <rect x={34} y={4} width={8} height={16} fill="#E2B84A" />
    <rect x={46} y={4} width={6} height={12} fill="#E2B84A" />
  </g>
);

const ScCuisine: React.FC<{ nuit?: boolean; ouvert: number; frigo?: Partial<FrigoP>; horloge?: string; pot?: boolean; children?: React.ReactNode; avant?: React.ReactNode; fete?: boolean }> = ({
  nuit = true, ouvert, frigo, horloge = "00:00", pot = true, children, avant, fete,
}) => (
  <AbsoluteFill>
    <Cuisine blur={14} floorY={SOL} />
    {nuit && <AbsoluteFill style={{ background: "rgba(6,10,30,0.62)" }} />}
    <Svg>
      {/* plan de travail */}
      <rect x={-20} y={1200} width={FX - 10} height={SOL - 1200} fill={nuit ? "#2A2230" : "#6A4E3E"} />
      <rect x={-20} y={1190} width={FX - 4} height={26} rx={6} fill={nuit ? "#4A4250" : "#C9B8A0"} />
      {[60, 300].map((x) => <rect key={x} x={x} y={1260} width={180} height={340} rx={10} fill="none" stroke={nuit ? "#3A3240" : "#5A4234"} strokeWidth={6} />)}
      {/* micro-ondes */}
      <rect x={20} y={1040} width={230} height={150} rx={14} fill={nuit ? "#3A3A46" : "#9AA0AA"} />
      <rect x={36} y={1058} width={140} height={114} rx={8} fill="#141820" />
      <text x={214} y={1100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={VERT} style={{ filter: `drop-shadow(0 0 6px ${VERT})` }}>{horloge}</text>
      {pot && <Pot x={430} y={1192} />}
      {fete && (
        <g>
          {Array.from({ length: 9 }).map((_, i) => (
            <g key={i}>
              <path d={`M ${i * 130 - 40} 470 Q ${i * 130 + 25} 530 ${i * 130 + 90} 470`} stroke="#E8728A" strokeWidth={5} fill="none" opacity={0.7} />
              <path d={`M ${i * 130 + 10} 480 l 18 46 l 18 -46 Z`} fill={i % 2 ? "#F5C530" : "#7FE3F0"} opacity={0.7} />
            </g>
          ))}
          {Array.from({ length: 40 }).map((_, i) => (
            <rect key={i} x={(i * 97) % 1060} y={SOL + 10 + ((i * 53) % 220)} width={14} height={8} fill={["#F5C530", "#E8728A", "#7FE3F0", "#2FB357"][i % 4]} transform={`rotate(${i * 37} ${(i * 97) % 1060} ${SOL + 10 + ((i * 53) % 220)})`} opacity={0.8} />
          ))}
          {[[120, 1186], [200, 1186], [700, SOL + 60], [380, SOL + 120]].map(([x, y], i) => (
            <path key={i} d={`M ${x - 18} ${y - 50} L ${x + 18} ${y - 50} L ${x + 12} ${y} L ${x - 12} ${y} Z`} fill="#D8343A" opacity={0.85} transform={i > 1 ? `rotate(80 ${x} ${y})` : undefined} />
          ))}
        </g>
      )}
      <Frigo x={FX} sol={SOL} ouvert={ouvert} nuit={nuit} id="cu" {...frigo} />
      {children}
      {nuit && <Lueur x={FX + 60} y={1250} k={ouvert} />}
      {avant}
    </Svg>
  </AbsoluteFill>
);

// Héros au frigo, cadrage de l'ouverture (repris à la fin pour la boucle).
const HX = 320;
const HS = 1.2;

// ——— Ouverture ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tOuvre = mot(p, "s01", 1);
  const tRegarde = mot(p, "s01", 5);
  const tFerme = mot(p, "s01", 7);
  const tKilo = p.s.s02 ?? d - 30;
  const ouv = porte(f, [[tOuvre - 2, tFerme + 2]]);
  const pose = poseAt(f, FPS, [[0, P.tire], [tOuvre + 6, P.regarde], [tFerme - 4, P.tire], [tFerme + 8, P.debout], [tKilo + 2, P.mains]]);
  const pl: Place = { x: HX, y: SOL, scale: HS, facing: 1, pose: withLean(pose, breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, { ...BLASE }], [tRegarde, { ...E.concentre, look: { x: 1, y: 0.2 } }], [tFerme + 4, BLASE], [tKilo + 2, E.ebahi]]);
  const hip = jointWorld(pl, "hip");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="45% 60%">
        <ScCuisine ouvert={ouv} horloge="23:58" pot={false}>
          <Perso p={pl} look={TOI} expr={expr} blink={blinkAt(f, 2)} ventre={ventreA(o + f)} rims={ouv > 0.3 ? RIM_FRIGO : RIM_TOI} />
        </ScCuisine>
        <Svg>
          <Pop f={f - tKilo} x={hip.x + 260} y={hip.y - 120} text="+1 KG" color={ROUGE} size={120} dur={Math.max(24, d - tKilo)} rot={-8} />
          <Pop f={f - tKilo - 4} x={hip.x + 200} y={hip.y + 40} text="POUF" color={CREME} size={64} dur={22} rot={10} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La règle (schéma) ———

const FondSchema: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1E2A4E 0%, #121A34 60%, #0A0E1E 100%)" }}>
    <Svg>
      {Array.from({ length: 12 }).map((_, i) => <line key={`v${i}`} x1={i * 96} y1={0} x2={i * 96} y2={H} stroke="#2A3A66" strokeWidth={2} opacity={0.5} />)}
      {Array.from({ length: 21 }).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 96} x2={W} y2={i * 96} stroke="#2A3A66" strokeWidth={2} opacity={0.5} />)}
    </Svg>
  </AbsoluteFill>
);

// Pèse-personne à affichage numérique (centre du plateau en x, y = sol).
const PeseP: React.FC<{ x: number; y: number; kg: number; flash?: number; s?: number }> = ({ x, y, kg, flash = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-50} width={340} height={56} rx={22} fill="#E4E8EE" stroke="#9AA2B4" strokeWidth={5} />
    <rect x={-90} y={-44} width={180} height={44} rx={8} fill="#141820" />
    <text y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill={flash > 0.5 ? ROUGE : "#7FE3F0"}>{`${kg} KG`}</text>
  </g>
);

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tCe = mot(p, "s03", 4);
  const tOuvre = mot(p, "s03", 6);
  const tRien = mot(p, "s03", 8);
  const tPrends = mot(p, "s03", 10);
  const tDirect = p.s.s04 ?? d - 50;
  const tVentre = mot(p, "s04", 3);
  const ouv = porte(f, [[tOuvre - 2, tRien + 6]]);
  const fx = 70;
  const fs = 0.56;
  const fsol = 1450;
  const kg = etat(o + f).kg;
  const pose = poseAt(f, FPS, [[0, P.debout], [tPrends + 2, P.mains], [tVentre, P.panique]]);
  const pl: Place = { x: 770, y: 1410, scale: 0.95, facing: -1, pose: withLean(pose, breathe(f, 0.5)) };
  const expr = exprAt(f, [[0, { ...E.neutre, look: { x: 1, y: 0.1 } }], [tOuvre + 4, { ...E.inquiet, look: { x: 1, y: 0 } }], [tPrends + 2, E.choc], [tVentre, E.panique]]);
  const hip = jointWorld(pl, "hip");
  const kFl = ressort(f - tCe, 260, 12);
  const kAr = lin(f, tRien, tRien + 10);
  const ax0 = fx + FW * fs + 20;
  const ax1 = 600;
  const kC = lin(f, tVentre, tVentre + 10);
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.04} origin="50% 55%">
        <Svg>
          <g transform="translate(0 -150)">
          <Frigo x={fx} sol={fsol} s={fs} ouvert={ouv} nuit={false} id="rg" />
          <ellipse cx={fx + 110} cy={fsol - 260} rx={240 * ouv} ry={300 * ouv} fill="#FFF2CF" opacity={0.22} style={{ filter: "blur(40px)" }} />
          {kFl > 0.01 && (
            <g transform={`translate(${fx + FW * fs / 2} ${fsol - FH * fs - 80}) scale(${kFl})`}>
              <rect x={-170} y={-60} width={340} height={96} rx={18} fill={JAUNE} stroke={NOIR} strokeWidth={6} />
              <text y={6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={NOIR}>CE FRIGO</text>
              <path d="M 0 40 L 0 80 M -20 62 L 0 84 L 20 62" stroke={JAUNE} strokeWidth={10} fill="none" strokeLinecap="round" />
            </g>
          )}
          {kAr > 0.01 && (
            <g opacity={Math.min(1, kAr * 2)}>
              <path d={`M ${ax0} 1180 L ${ax0 + (ax1 - ax0) * kAr} 1180`} stroke={JAUNE} strokeWidth={14} strokeLinecap="round" strokeDasharray="30 22" />
              {kAr > 0.95 && <path d={`M ${ax1 - 30} 1150 L ${ax1 + 6} 1180 L ${ax1 - 30} 1210`} stroke={JAUNE} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              <text x={(ax0 + ax1) / 2} y={1140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={CREME} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">POUR RIEN</text>
            </g>
          )}
          <PeseP x={770} y={1450} kg={kg} flash={f >= tPrends && f < tPrends + 20 ? 1 : 0} />
          <Perso p={pl} look={TOI} expr={expr} blink={blinkAt(f, 3)} ventre={ventreA(o + f)} />
          {kC > 0.01 && (
            <ellipse cx={hip.x - 70} cy={hip.y - 70} rx={150} ry={120} fill="none" stroke={ROUGE} strokeWidth={10} strokeDasharray={900} strokeDashoffset={900 * (1 - kC)} />
          )}
          <Pop f={f - tPrends} x={hip.x - 40} y={hip.y - 330} text="+1 KG" color={ROUGE} size={110} dur={Math.max(14, tDirect - tPrends - 1)} rot={6} />
          </g>
          <Fixe f={f - tDirect} x={640} y={580} text="DIRECT." color={JAUNE} size={110} rot={-4} />
        </Svg>
      </Camera>
      <Flash f={f - tDirect} dur={6} />
    </AbsoluteFill>
  );
};

// ——— La promesse : le mariage, le costume ———

const Cintre: React.FC<{ tag?: number }> = ({ tag = 0 }) => (
  <g>
    <path d="M 0 0 Q 0 -26 14 -26 Q 26 -26 24 -12" stroke="#B8BCC8" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M -120 60 L 0 6 L 120 60" stroke="#8A6A4A" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M -110 60 L 110 60 L 120 330 L -120 330 Z" fill="#5E6472" />
    <path d="M -40 60 L 0 170 L 40 60 Z" fill="#E9E6DF" />
    <path d="M -10 64 L 10 64 L 6 150 L 0 160 L -6 150 Z" fill="#B8333A" />
    <path d="M -40 60 L -6 230 M 40 60 L 6 230" stroke="#4C515D" strokeWidth={6} />
    <circle cx={10} cy={250} r={9} fill="#C9A24A" />
    <circle cx={10} cy={290} r={9} fill="#C9A24A" />
    <g transform={`translate(96 90) rotate(${-10 + tag * 6}) scale(${1 + tag * 0.4})`}>
      <line x1={0} y1={0} x2={30} y2={30} stroke="#E9E6DF" strokeWidth={3} />
      <rect x={20} y={26} width={110} height={60} rx={8} fill="#F4ECDB" stroke="#8A8070" strokeWidth={3} />
      <text x={75} y={68} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={NOIR}>70 KG</text>
    </g>
  </g>
);

const Invitation: React.FC<{ k: number; x: number; y: number }> = ({ k, x, y }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(-4) scale(${k})`}>
      <rect x={-330} y={-150} width={660} height={300} rx={20} fill="#000" opacity={0.4} transform="translate(12 14)" />
      <rect x={-330} y={-150} width={660} height={300} rx={20} fill={CREME} stroke="#C9A24A" strokeWidth={8} />
      <rect x={-312} y={-132} width={624} height={264} rx={14} fill="none" stroke="#C9A24A" strokeWidth={3} />
      <text y={-70} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} fill="#8A6A3A" letterSpacing={6}>SAMEDI</text>
      <text y={6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={NOIR}>MARIAGE DE LÉO</text>
      <text y={84} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={ROUGE}>TÉMOIN : TOI</text>
      <circle cx={-250} cy={-84} r={26} fill="none" stroke="#C9A24A" strokeWidth={8} />
      <circle cx={-218} cy={-84} r={26} fill="none" stroke="#C9A24A" strokeWidth={8} />
    </g>
  );
};

export const Promesse: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tSamedi = mot(p, "s05", 1);
  const tTemoin = mot(p, "s05", 4);
  const tCostume = p.s.s06 ?? d - 60;
  const t70 = mot(p, "s06", 7);
  const tKilos = mot(p, "s06", 8);
  const toi = poseAt(f, FPS, [[0, P.debout], [tCostume - 4, P.tient], [tKilos + 2, { ...P.tient, head: 20, lean: 8 }]]);
  const pl: Place = { x: 300, y: 1620, scale: 1.05, facing: 1, pose: withLean(toi, breathe(f, 0.6)) };
  const leo: Place = { x: 830, y: 1620, scale: 1.0, facing: -1, pose: poseAt(f, FPS, [[0, P.debout], [tSamedi - 4, P.montre], [tCostume + 10, P.fier]]) };
  const exprT = exprAt(f, [[0, { ...E.joie, look: { x: 1, y: 0 } }], [tTemoin + 4, E.fier], [tCostume + 4, { ...E.neutre, look: { x: 0.6, y: 0.5 } }], [tKilos + 2, E.gene]]);
  const exprL = parle(f, tSamedi - 8, tCostume, exprAt(f, [[0, E.joie]]));
  const hip = jointWorld(pl, "hip");
  const kTag = ressort(f - t70 + 2, 220, 12);
  const kg = etat(o + f).kg;
  return (
    <AbsoluteFill>
      <Salon blur={16} />
      <AbsoluteFill style={{ background: "rgba(20,10,30,0.25)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="40% 60%">
        <Svg>
          <Perso p={leo} look={LEO} expr={exprL} blink={blinkAt(f, 5)} />
          <Perso p={pl} look={TOI} expr={exprT} blink={blinkAt(f, 2)} ventre={ventreA(o + f)}
            held={f >= tCostume - 4 ? <g transform={`scale(${ressort(f - tCostume + 4, 260, 14)})`}><Cintre tag={kTag} /></g> : undefined} />
          <Invitation k={ressort(f - tSamedi, 220, 13) * (f < tCostume + 6 ? 1 : Math.max(0, 1 - (f - tCostume - 6) / 6))} x={540} y={640} />
          {kTag > 0.01 && (
            <g transform={`translate(540 640) rotate(-6) scale(${kTag})`}>
              <rect x={-250} y={-90} width={500} height={180} rx={20} fill={CREME} stroke={NOIR} strokeWidth={8} />
              <text y={-30} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} fill="#8A8070" letterSpacing={4}>TAILLÉ POUR</text>
              <text y={58} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={96} fill={NOIR}>70 KG</text>
            </g>
          )}
          <Pop f={f - tKilos - 4} x={hip.x + 40} y={hip.y - 330} text={`${kg} KG ?!`} color={ROUGE} size={84} dur={Math.max(20, d - tKilos - 4)} rot={-6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Les étiquettes « Valeurs nutritionnelles » ———

type Ligne = [string, string, string?];
export const CarteEtiquette: React.FC<PlanProps & { n: number; sujet: string; couleur: string; lignes: Ligne[]; score: number; idc: string }> = (p) => {
  const { f, d, n, sujet, couleur, lignes, score, idc } = p;
  const kM = ressort(f + 5, 150, 11);
  const balance = Math.sin(f / 5) * 5 * Math.exp(-f / 18);
  const tSujet = Math.min(mot(p, idc, 3), d - 24);
  const X = 540;
  const T = 480;
  const LW = 780;
  const L0 = X - LW / 2;
  const kS = ressort(f - tSujet, 260, 11);
  const cur = interpolate(lin(f, 26, 50), [0, 1], [2, score]);
  const lettres = ["A", "B", "C", "D", "E"];
  const cols = ["#2FB357", "#8CC63E", "#F5C530", "#F08A30", "#D8343A"];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #3E3A2A 0%, #1E1C16 60%, #0C0B08 100%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%">
        <Svg>
          <g transform={`translate(0 ${(1 - kM) * -1500}) rotate(${balance - 2} ${X} ${T})`}>
            <rect x={L0 + 18} y={T + 22} width={LW} height={800} rx={18} fill="#000" opacity={0.45} />
            <rect x={L0} y={T} width={LW} height={800} rx={18} fill="#FFFFFF" stroke={NOIR} strokeWidth={8} />
            <rect x={L0} y={T} width={LW} height={80} rx={14} fill={NOIR} />
            <text x={X} y={T + 54} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#FFFFFF" letterSpacing={3}>VALEURS NUTRITIONNELLES</text>
            <text x={X} y={T + 180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={NOIR}>{`OUVERTURE N°${n}`}</text>
            <rect x={L0 + 30} y={T + 212} width={LW - 60} height={16} fill={NOIR} />
            {lignes.map(([a, b, c], i) => {
              const t = 10 + i * 6;
              if (f < t) return null;
              const y = T + 410 + i * 88;
              const k = ressort(f - t, 300, 14);
              return (
                <g key={i} opacity={Math.min(1, (f - t) / 3)}>
                  <text x={L0 + 40} y={y} fontFamily={FONT} fontWeight={800} fontSize={50} fill={NOIR}>{a}</text>
                  <text x={L0 + LW - 40} y={y} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={i === lignes.length - 1 ? 64 : 54} fill={c ?? NOIR}
                    transform={`translate(${L0 + LW - 40} ${y}) scale(${0.5 + 0.5 * k}) translate(${-(L0 + LW - 40)} ${-y})`}>{b}</text>
                  <rect x={L0 + 30} y={y + 30} width={LW - 60} height={4} fill={NOIR} opacity={0.5} />
                </g>
              );
            })}
            <rect x={L0 + 30} y={T + 640} width={LW - 60} height={16} fill={NOIR} />
            {f >= 22 && (
              <g opacity={Math.min(1, (f - 22) / 4)}>
                <text x={L0 + 40} y={T + 728} fontFamily={FONT} fontWeight={900} fontSize={38} fill={NOIR} letterSpacing={1}>FRIGO-SCORE</text>
                {lettres.map((l, i) => {
                  const actif = Math.abs(cur - i) < 0.5;
                  const bx = L0 + 380 + i * 82;
                  return (
                    <g key={l} transform={`translate(${bx} ${T + 716}) scale(${actif ? 1.25 : 1})`}>
                      <rect x={-38} y={-40} width={76} height={80} rx={14} fill={cols[i]} stroke={actif ? NOIR : "none"} strokeWidth={6} opacity={actif ? 1 : 0.55} />
                      <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#FFFFFF">{l}</text>
                    </g>
                  );
                })}
              </g>
            )}
          </g>
          {kS > 0.01 && (
            <g transform={`translate(${X} ${T + 290}) scale(${kS}) rotate(-3)`}>
              <rect x={-(sujet.length * 25 + 60)} y={-52} width={(sujet.length * 25 + 60) * 2} height={104} rx={52} fill={couleur} stroke={NOIR} strokeWidth={8} />
              <text y={24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill="#FFFFFF" stroke={NOIR} strokeWidth={10} paintOrder="stroke fill">{sujet}</text>
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Ouverture n°1 : l'ennui ———

export const Ennui: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tMinuit = mot(p, "s07", 0);
  const tJambon = mot(p, "s07", 8);
  const tGateau = mot(p, "s08", 4);
  const tCinq = mot(p, "s09", 0);
  const tKilos = mot(p, "s09", 5);
  const portes = PORTES_ENNUI.map(([a, b]) => [a - o, b - o] as Porte);
  const ouv = porte(f, portes);
  const fermes = portes.filter(([, b]) => b <= f).length;
  const heures = ["00:00", "00:04", "00:12", "00:25", "00:38", "00:51"];
  const horloge = heures[Math.min(heures.length - 1, fermes)];
  const rapide = f >= portes[2][0] - 2;
  const pose = poseAt(f, FPS, [[0, P.debout], [portes[0][0] - 6, P.tire], [portes[0][0] + 6, P.regarde], [tJambon, P.penche], [portes[0][1] - 4, P.tire], [portes[1][0] + 6, P.regarde], [tKilos + 1, P.panique]]);
  const pl: Place = { x: HX, y: SOL, scale: HS, facing: 1, pose: withLean(pose, breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, BLASE], [tJambon, { ...E.concentre, look: { x: 1, y: 0.3 } }], [portes[0][1], BLASE], [tGateau - 2, ESPOIR], [portes[1][1], BLASE], [tKilos + 1, E.panique]]);
  const kJ = lin(f, tJambon, tJambon + 10) * (f < portes[0][1] ? 1 : 0);
  const kG = ressort(f - tGateau, 240, 13) * (f < portes[1][1] ? 1 : Math.max(0, 1 - (f - portes[1][1]) / 5));
  const hT = jointWorld(pl, "head");
  const hip = jointWorld(pl, "hip");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.07} origin="50% 55%" shake={f >= tKilos ? 8 * Math.max(0, 1 - (f - tKilos) / 20) : 0}>
        <ScCuisine ouvert={ouv} horloge={horloge} frigo={{ jambon: kJ, traits: fermes }} pot={false}>
          <Perso p={pl} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 4)} ventre={ventreA(o + f)} rims={ouv > 0.3 ? RIM_FRIGO : RIM_TOI} />
        </ScCuisine>
        <Svg>
          <Horloge x={540} y={570} k={ressort(f - tMinuit, 260, 12)} texte={horloge} s={rapide ? 1.06 : 1} />
          {kG > 0.01 && (
            <g transform={`translate(${hT.x + 120} ${hT.y - 190}) scale(${kG})`}>
              {[[-0.36, -0.2], [0, -0.42], [0.36, -0.2], [0.38, 0.22], [0, 0.4], [-0.38, 0.2]].map(([a, b], i) => <circle key={i} cx={a * 300} cy={b * 180} r={78} fill={CREME} />)}
              <ellipse rx={150} ry={90} fill={CREME} />
              <circle cx={-110} cy={150} r={20} fill={CREME} />
              <circle cx={-140} cy={196} r={12} fill={CREME} />
              <rect x={-90} y={-10} width={180} height={70} rx={10} fill="#8A4A2A" />
              <rect x={-90} y={-40} width={180} height={34} rx={10} fill="#F4D8E0" />
              <path d="M -90 -10 Q -70 14 -50 -10 Q -30 14 -10 -10 Q 10 14 30 -10 Q 50 14 70 -10 Q 85 6 90 -10" fill="#F4D8E0" />
              <rect x={-6} y={-90} width={12} height={50} fill="#7FE3F0" />
              <ellipse cx={0} cy={-100} rx={9} ry={15} fill={JAUNE} />
              <text x={130} y={-70} fontFamily={FONT} fontWeight={900} fontSize={60} fill={JAUNE} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">?</text>
            </g>
          )}
          <Pop f={f - tCinq} x={790} y={760} text="×5" color={JAUNE} size={110} dur={Math.max(16, tKilos - tCinq)} rot={-6} />
          <Pop f={f - tKilos} x={hip.x + 240} y={hip.y - 140} text="+5 KG" color={ROUGE} size={130} dur={Math.max(20, d - tKilos)} rot={-8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Ouverture n°2 : le télétravail ———

const FT = 0.62; // échelle du frigo au fond
const FTX = 760;
const SOLT = 1640;
const Portable: React.FC<{ texte: string; heure: string; x: number; y: number }> = ({ texte, heure, x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -170 0 L 170 0 L 190 18 L -190 18 Z" fill="#9AA0AA" />
    <rect x={-160} y={-220} width={320} height={214} rx={12} fill="#22252E" />
    <rect x={-148} y={-208} width={296} height={190} rx={6} fill="#1E3460" />
    {[[-140, -200], [2, -200], [-140, -110], [2, -110]].map(([a, b], i) => (
      <g key={i}>
        <rect x={a} y={b} width={138} height={84} rx={4} fill={["#3A4A6E", "#4A3A5E", "#3A5A5A", "#5A4A3A"][i]} />
        <circle cx={a + 69} cy={b + 34} r={18} fill={C.silhouette} />
        <path d={`M ${a + 40} ${b + 84} Q ${a + 69} ${b + 50} ${a + 98} ${b + 84} Z`} fill={C.silhouette} />
      </g>
    ))}
    <rect x={-148} y={-50} width={296} height={32} fill="rgba(10,10,20,0.75)" />
    <text x={-136} y={-26} fontFamily={FONT} fontWeight={900} fontSize={24} fill="#FFFFFF">{texte}</text>
    <text x={136} y={-26} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={22} fill={JAUNE}>{heure}</text>
  </g>
);

export const Teletravail: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tVas = mot(p, "s10", 3);
  const [a0, b0] = [PORTE_TELE[0] - o, PORTE_TELE[1] - o];
  const sauts = SAUTS_TELE.map((t) => t - o);
  const tHuit = mot(p, "s11", 0);
  const tKilos = mot(p, "s11", 5);
  // montage sauté : après chaque prise, le héros est au bureau, puis au frigo (porte ouverte) juste avant la suivante
  const slot = sauts.filter((t) => t <= f).length; // nombre de sauts passés
  let auFrigo = false;
  let ouv = 0;
  let marche = 0;
  if (f < tVas) auFrigo = false;
  else if (f < a0) {
    marche = lin(f, tVas, a0 - 4);
    auFrigo = marche >= 1;
  } else if (f < tHuit) {
    auFrigo = f < b0 + 10;
    ouv = porte(f, [[a0, b0]]);
  } else if (slot < sauts.length) {
    const prev = slot === 0 ? tHuit : sauts[slot - 1];
    const next = sauts[slot];
    auFrigo = f >= (prev + next) / 2;
    ouv = auFrigo ? 1 : 0;
  }
  const reunion = f < tHuit ? 1 : Math.min(8, 1 + slot + 1);
  const heure = ["9:00", "10:00", "11:00", "12:30", "14:00", "15:00", "16:00", "17:00", "18:00"][Math.min(8, f < tHuit ? 0 : slot + 1)];
  const assisPl = assis(560, SOLT - 128 * 1.0 - 10, 1.0, -1, withLean(P.assisPc, breathe(f, 0.5)));
  const deboutX = interpolate(marche, [0, 1], [560, 640]);
  const debout: Place = { x: deboutX, y: SOLT, scale: 1.0, facing: 1, pose: marche > 0 && marche < 1 ? walkPose(f, 0.5) : f < b0 ? P.regarde : P.debout };
  const enMontage = f >= tHuit;
  const fin = f >= tKilos;
  const plFin: Place = { x: 560, y: SOLT, scale: 1.0, facing: -1, pose: P.panique };
  const ombreSoir = lin(f, tHuit, tKilos, 0, 0.35);
  const v = ventreA(o + f);
  return (
    <AbsoluteFill>
      <Salon blur={16} />
      <AbsoluteFill style={{ background: `rgba(120,60,20,${ombreSoir})`, mixBlendMode: "multiply" }} />
      <Camera f={f} d={d} from={1} to={1.04} origin="50% 60%">
        <Svg>
          <Frigo x={FTX} sol={SOLT} s={FT} ouvert={ouv} nuit={false} id="tt" />
          {/* bureau */}
          <rect x={30} y={1300} width={470} height={24} rx={6} fill="#6A4A34" />
          <rect x={60} y={1324} width={20} height={316} fill="#4A3424" />
          <rect x={450} y={1324} width={20} height={316} fill="#4A3424" />
          <Portable texte={fin ? "RÉUNION 8/8" : `RÉUNION ${reunion}/8`} heure={heure} x={270} y={1300} />
          {/* chaise */}
          <rect x={500} y={1500} width={150} height={20} rx={6} fill="#2A2A34" />
          <rect x={630} y={1330} width={20} height={190} rx={6} fill="#2A2A34" />
          <rect x={570} y={1520} width={12} height={120} fill="#2A2A34" />
          {fin ? (
            <Perso p={plFin} look={TOI} expr={E.panique} ventre={v} />
          ) : auFrigo || (marche > 0 && !enMontage) ? (
            <Perso p={enMontage ? { ...debout, x: 640, pose: P.regarde } : debout} look={TOI} expr={exprAt(f, [[0, ESPOIR], [b0, BLASE]])} blink={blinkAt(f, 1)} ventre={v} />
          ) : (
            <Perso p={assisPl} look={TOI} expr={enMontage ? { ...E.neutre, look: { x: 1, y: 0.3 } } : { ...E.concentre, look: { x: 1, y: 0.4 } }} blink={blinkAt(f, 3)} ventre={v} />
          )}
          <Pop f={f - tKilos} x={540} y={900} text="+8 KG" color={ROUGE} size={130} dur={Math.max(16, d - tKilos)} rot={-6} />
          {enMontage && !fin && <Fixe f={f - tHuit} x={540} y={640} text={`×${Math.min(8, slot + 1)}`} color={JAUNE} size={120} />}
        </Svg>
      </Camera>
      {enMontage && sauts.some((t) => f >= t && f < t + 2) && <AbsoluteFill style={{ background: "rgba(255,255,255,0.18)" }} />}
    </AbsoluteFill>
  );
};

// ——— La visio : « Recule un peu » ———

const Case: React.FC<{ x: number; y: number; w: number; h: number; nom: string; actif?: boolean; fond: string; children: React.ReactNode; id: string }> = ({ x, y, w, h, nom, actif, fond, children, id }) => (
  <g>
    <defs><clipPath id={`case${id}`}><rect x={x} y={y} width={w} height={h} rx={18} /></clipPath></defs>
    <g clipPath={`url(#case${id})`}>
      <rect x={x} y={y} width={w} height={h} fill={fond} />
      {children}
    </g>
    <rect x={x} y={y} width={w} height={h} rx={18} fill="none" stroke={actif ? VERT : "#2A2E3A"} strokeWidth={actif ? 10 : 4} />
    <rect x={x + 14} y={y + h - 56} width={nom.length * 26 + 30} height={42} rx={10} fill="rgba(10,10,20,0.75)" />
    <text x={x + 29} y={y + h - 25} fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF">{nom}</text>
  </g>
);

export const Visio: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tDebut = mot(p, "r1", 0);
  const tToi = mot(p, "r1", 7);
  const fin = p.s.r1 !== undefined ? (p.m.r1?.[p.m.r1.length - 1] ?? d) + 10 : d;
  const v = ventreA(o + f);
  const CW = 500;
  const CH = 440;
  const x0 = 30;
  const x1 = 550;
  const y0 = 470;
  const y1 = 930;
  const zoomToi = lin(f, tToi - 4, tToi + 8, 1, 1.08);
  const chef = assis(x0 + 240, y0 + 400, 0.9, 1, withLean(P.assisParle, breathe(f, 0.5)));
  const sarah = assis(x1 + 260, y0 + 390, 0.85, -1, P.assisPc);
  const karim = assis(x0 + 240, y1 + 390, 0.85, 1, P.assisPc);
  const toi = assis(x1 + 250, y1 + 530, 1.45, -1, withLean(P.assisGene, breathe(f, 0.8)));
  return (
    <AbsoluteFill style={{ background: "#0E1018" }}>
      <Camera f={f} d={d} from={1} to={1.03} origin="50% 50%">
        <Svg>
          <Case x={x0} y={y0} w={CW} h={CH} nom="CHEF" actif fond="#3A3048" id="c">
            <rect x={x0} y={y0 + 250} width={CW} height={200} fill="#2A2238" />
            <rect x={x0 + 300} y={y0 + 40} width={160} height={190} fill="#4A3E5A" />
            <Perso p={chef} look={CHEF} expr={parle(f, tDebut, fin - 10, exprAt(f, [[0, { ...E.concentre, look: { x: 0.4, y: 0.2 } }], [tToi, { ...E.sournois }]]))} blink={blinkAt(f, 4)} />
          </Case>
          <Case x={x1} y={y0} w={CW} h={CH} nom="SARAH" fond="#2E4048" id="s">
            <rect x={x1} y={y0 + 270} width={CW} height={170} fill="#22323A" />
            <Perso p={sarah} look={SARAH} expr={exprAt(f, [[0, { ...E.neutre, look: { x: -0.4, y: 0.2 } }], [tToi + 2, { ...E.fouRire, fx: {} }]])} blink={blinkAt(f, 1)} />
          </Case>
          <Case x={x0} y={y1} w={CW} h={CH} nom="KARIM" fond="#40382E" id="k">
            <rect x={x0} y={y1 + 270} width={CW} height={170} fill="#302A22" />
            <Perso p={karim} look={KARIM} expr={exprAt(f, [[0, { ...E.neutre, look: { x: 0.4, y: 0.2 } }], [tToi + 4, E.choc]])} blink={blinkAt(f, 6)} />
          </Case>
          <Case x={x1} y={y1} w={CW} h={CH} nom="TOI" fond="#2E3450" id="t">
            <g transform={`translate(${x1 + 250} ${y1 + 220}) scale(${zoomToi}) translate(${-(x1 + 250)} ${-(y1 + 220)})`}>
              <Perso p={toi} look={TOI} expr={exprAt(f, [[0, { ...E.gene, fx: { joues: true, sueur: true } }], [tToi + 2, { ...E.gene, fx: { joues: true, sueur: true }, look: { x: -0.8, y: 0.3 } }]])} blink={blinkAt(f, 2)} ventre={v} />
            </g>
          </Case>
          {/* barre d'outils */}
          <g transform="translate(540 1440)">
            <rect x={-260} y={-50} width={520} height={100} rx={50} fill="#1C1F2A" />
            <circle cx={-150} r={34} fill="#3A3E4A" />
            <rect x={-158} y={-18} width={16} height={28} rx={8} fill="#FFFFFF" />
            <circle cx={-50} r={34} fill="#3A3E4A" />
            <rect x={-66} y={-12} width={26} height={22} rx={4} fill="#FFFFFF" />
            <path d="M -40 -6 L -30 -12 L -30 12 L -40 6 Z" fill="#FFFFFF" />
            <rect x={60} y={-34} width={170} height={68} rx={34} fill={ROUGE} />
            <path d="M 112 4 Q 145 -16 178 4" stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" />
          </g>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Ouverture n°3 : le cadenas ———

const Calendrier: React.FC<{ x: number; y: number; barres: number[]; f: number }> = ({ x, y, barres, f }) => {
  const jours = ["JEU", "VEN", "SAM"];
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={420} height={210} rx={14} fill={CREME} stroke={NOIR} strokeWidth={6} />
      <rect x={0} y={0} width={420} height={50} rx={12} fill={ROUGE} />
      <text x={210} y={36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF" letterSpacing={3}>SANS OUVRIR</text>
      {jours.map((j, i) => {
        const bx = 20 + i * 132;
        const kb = barres[i] !== undefined && f >= barres[i] ? lin(f, barres[i], barres[i] + 6) : 0;
        return (
          <g key={j}>
            <rect x={bx} y={66} width={116} height={126} rx={8} fill="#FFFFFF" stroke="#C9C0B0" strokeWidth={3} />
            <text x={bx + 58} y={146} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill={j === "SAM" ? ROUGE : NOIR}>{j}</text>
            {kb > 0 && (
              <g stroke={VERT} strokeWidth={12} strokeLinecap="round">
                <path d={`M ${bx + 22} ${130} L ${bx + 22 + 22 * Math.min(1, kb * 2)} ${130 + 26 * Math.min(1, kb * 2)}`} />
                {kb > 0.5 && <path d={`M ${bx + 44} 156 L ${bx + 44 + 50 * (kb - 0.5) * 2} ${156 - 70 * (kb - 0.5) * 2}`} />}
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

export const Cadenas: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tCad = mot(p, "s12", 1);
  const tCache = mot(p, "s12", 5);
  const tCle = mot(p, "s12", 7);
  const tTrois = mot(p, "s12", 8);
  const kCh = ressort(f - tCad, 260, 14);
  const pose = poseAt(f, FPS, [[0, P.tire], [tCad + 6, P.tient], [tCache - 4, { ...P.pose, armFront: [120, 10] }], [tCle + 6, P.debout], [tTrois + 2, P.fier]]);
  const pl: Place = { x: 250, y: SOL, scale: 1.1, facing: 1, pose: withLean(pose, breathe(f, 0.6)) };
  const main = jointWorld(pl, "handFront");
  const expr = exprAt(f, [[0, E.concentre], [tCad + 4, E.sournois], [tCache, { ...E.sournois, look: { x: 1, y: 0.4 } }], [tTrois + 2, E.fier]]);
  const posee = f >= tCle;
  const barres = [mot(p, "s12", 8), mot(p, "s12", 9), mot(p, "s12", 10)];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 60%">
        <ScCuisine nuit={false} ouvert={0} frigo={{ chaine: kCh }} pot={false}>
          <Pot x={430} y={1192} />
          {posee && <Cle x={472} y={1180} s={0.5} rot={-8} />}
          <Perso p={pl} look={TOI} expr={expr} blink={blinkAt(f, 2)} ventre={ventreA(o + f)}
            held={!posee && f >= tCad + 6 ? <Cle x={10} y={0} s={0.9} rot={-20} /> : undefined} />
        </ScCuisine>
        <Svg>
          <Pop f={f - tCad - 2} x={FX + 225} y={1000} text="CLAC !" color={JAUNE} size={90} dur={26} rot={-8} />
          <Calendrier x={330} y={500} barres={barres} f={f} />
          {!posee && f >= tCache && <circle cx={main.x} cy={main.y} r={1} fill="none" />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Samedi matin : rentrer le ventre ———

export const Costume: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tRentre = mot(p, "s13", 3);
  const tFerme = mot(p, "s13", 7);
  const tJust = mot(p, "s13", 8);
  const base = ventreA(o + f);
  const rentre = lin(f, tRentre, tFerme - 2, 1, 0.47);
  const v = base * rentre;
  const effort = f >= tRentre && f < tFerme + 4;
  const tremble = effort ? Math.sin(f * 2.4) * 4 : f >= tJust ? Math.sin(f * 3) * 1.5 : 0;
  const pose = poseAt(f, FPS, [[0, P.debout], [tRentre - 2, P.ventreRentre], [tJust + 4, P.fier]]);
  const pl: Place = { x: 470 + tremble, y: 1700, scale: 1.4, facing: 1, pose };
  const expr = exprAt(f, [[0, { ...E.inquiet, look: { x: 0.4, y: 0.6 } }], [tRentre, { ...E.rage, fx: { veine: true, joues: true } }], [tJust + 4, { ...E.fier, fx: { joues: true, sueur: true } }]]);
  const hip = jointWorld(pl, "hip");
  const bx = hip.x + (14 + 26 * v + 62 + 50 * v) * 1.4 * 0.92;
  const by = hip.y - (70 + 6 * v) * 1.4;
  const kB = ressort(f - tFerme, 320, 10);
  return (
    <AbsoluteFill>
      <Chambre blur={16} />
      <AbsoluteFill style={{ background: "rgba(255,220,170,0.08)" }} />
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 55%">
        <Svg>
          {/* miroir en pied */}
          <rect x={790} y={560} width={250} height={1000} rx={20} fill="#2A2838" stroke="#C9A24A" strokeWidth={10} />
          <rect x={810} y={580} width={210} height={960} rx={12} fill="#4A5068" opacity={0.6} />
          <path d="M 840 640 L 900 600 M 840 720 L 960 640" stroke="#FFFFFF" strokeWidth={8} opacity={0.25} strokeLinecap="round" />
          <Perso p={pl} look={TOI_COSTUME} expr={expr} blink={blinkAt(f, 2)} ventre={v} />
          {f >= tFerme - 2 && (
            <g transform={`translate(${bx} ${by}) scale(${0.6 + 0.4 * kB})`}>
              <circle r={18} fill="#C9A24A" stroke="#7A5A1A" strokeWidth={4} />
              {f >= tJust && [-1, 1].map((s) => <path key={s} d={`M ${s * 26} -20 L ${s * 46} -34 M ${s * 28} 0 L ${s * 52} 0 M ${s * 26} 20 L ${s * 46} 34`} stroke={CREME} strokeWidth={5} strokeLinecap="round" />)}
            </g>
          )}
          {effort && <Fixe f={f - tRentre} x={540} y={620} text="INSPIRE…" color={JAUNE} size={84} rot={-4} />}
          <Pop f={f - tFerme} x={bx + 120} y={by - 60} text="CLIC" color={JAUNE} size={80} dur={24} rot={8} />
          <TamponSvg f={f - tJust} x={420} y={640} text="DE JUSTESSE" color={VERT} size={74} angle={-8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Léo ouvre ———

export const Twist: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tFaim = mot(p, "s14", 4);
  const tTrouve = mot(p, "s14", 7);
  const tOuvre = mot(p, "s15", 1);
  const tRegarde = mot(p, "s15", 3);
  const tFerme = mot(p, "s15", 5);
  const tKilo = mot(p, "s16", 0);
  const tToi = mot(p, "s16", 3);
  const entree = Math.min(26, (p.s.s14 ?? 0) + 26);
  const lx = interpolate(f, [0, entree], [-160, 470], clamp);
  const leoPose = f < entree ? walkPose(f, 0.5)
    : poseAt(f, FPS, [[entree, P.debout], [tFaim, P.ventreTient], [tTrouve - 8, P.leve], [tTrouve + 8, P.tient], [tOuvre - 4, P.tire], [tOuvre + 6, P.regarde], [tFerme - 4, P.tire], [tFerme + 8, { ...P.debout, head: -6 }]]);
  const leo: Place = { x: lx, y: SOL, scale: 1.0, facing: 1, pose: leoPose };
  const mainL = jointWorld(leo, "handFront");
  const potLeve = f >= tTrouve - 6 && f < tTrouve + 10;
  const ouv = porte(f, [[tOuvre - 2, tFerme + 2]]);
  const chaine = f < tOuvre - 6 ? 1 : 1;
  const tombe = lin(f, tOuvre - 8, tOuvre + 6);
  const rentre = f < tKilo ? 0.47 : 1;
  const v = ventreA(o + f) * rentre;
  const toi: Place = { x: 150, y: 1760, scale: 1.25, facing: 1, pose: poseAt(f, FPS, [[0, P.debout], [tOuvre, { ...P.debout, head: 6, lean: 4 }], [tKilo + 2, P.panique]]) };
  const exprT = exprAt(f, [[0, { ...E.fier, look: { x: 1, y: 0 } }], [tTrouve, { ...E.inquiet, look: { x: 1, y: 0.1 } }], [tOuvre + 2, { ...E.choc, look: { x: 1, y: 0 } }], [tKilo + 2, E.panique]]);
  const exprL = exprAt(f, [[0, E.joie], [tFaim, { ...E.inquiet, mouth: "o" }], [tTrouve, E.joie], [tRegarde, { ...BLASE }], [tFerme + 6, E.joie]]);
  const hipT = jointWorld(toi, "hip");
  const bx = hipT.x + (14 + 26 * 0.5 + 62 + 50 * 0.5) * 1.25 * 0.92;
  const by = hipT.y - (70 + 3) * 1.25;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="40% 60%" shake={f >= tKilo && f < tKilo + 14 ? 10 : 0}>
        <ScCuisine nuit={false} ouvert={ouv} frigo={{ chaine, chaineTombe: tombe }} pot={false}>
          {!potLeve && <Pot x={430} y={1192} />}
          {!potLeve && f < tTrouve - 6 && <Cle x={472} y={1180} s={0.5} rot={-8} />}
          <Perso p={leo} look={LEO_MARIE} expr={exprL} blink={blinkAt(f, 5)} rims={RIM_F}
            held={potLeve ? <g transform="translate(0 40)"><Pot x={0} y={40} /></g> : f >= tTrouve + 2 && f < tOuvre ? <Cle x={10} y={0} s={0.8} rot={-20} brille={lin(f, tTrouve + 2, tTrouve + 8) * (1 - lin(f, tTrouve + 14, tTrouve + 20))} /> : undefined} />
          {f >= tFaim && f < tTrouve - 6 && (
            <text x={lx + 70} y={1300} fontFamily={FONT} fontWeight={900} fontSize={54} fill={CREME} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill" transform={`rotate(-8 ${lx + 70} 1300)`}>GRRR</text>
          )}
          {potLeve && <Cle x={472} y={1180} s={0.5} rot={-8} brille={1} />}
        </ScCuisine>
        <Svg>
          <Perso p={toi} look={TOI_COSTUME} expr={exprT} blink={blinkAt(f, 2)} ventre={v} />
          {f < tKilo && <circle cx={bx} cy={by} r={16} fill="#C9A24A" stroke="#7A5A1A" strokeWidth={4} />}
          <BoutonVole f={f - tKilo} x={bx} y={by} vx={14} vy={-22} />
          <Pop f={f - tKilo} x={hipT.x + 330} y={hipT.y - 420} text="+1 KG" color={ROUGE} size={120} dur={Math.max(20, d - tKilo)} rot={-8} />
          <Fixe f={f - tToi} x={hipT.x + 330} y={hipT.y - 300} text="POUR TOI" color={JAUNE} size={80} rot={-4} />
          <Pop f={f - tRegarde} x={mainL.x + 140} y={900} text="RIEN." color={CREME} size={70} dur={Math.max(14, tFerme - tRegarde + 6)} rot={6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La règle relue ———

export const Regle2: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tQui = mot(p, "s17", 6);
  const tCe = mot(p, "s17", 10);
  const kP = ressort(f + 4, 160, 13);
  const kQ = ressort(f - tQui, 260, 11);
  const kC = lin(f, tCe, tCe + 12);
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 50%">
        <Svg>
          <g transform={`translate(540 860) rotate(-2) scale(${kP})`}>
            <rect x={-420} y={-300} width={840} height={600} rx={20} fill="#000" opacity={0.4} transform="translate(14 16)" />
            <rect x={-420} y={-300} width={840} height={600} rx={20} fill={CREME} stroke="#8A6A3A" strokeWidth={8} />
            <text y={-210} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill="#8A6A3A" letterSpacing={8}>LA RÈGLE</text>
            <rect x={-360} y={-180} width={720} height={6} fill="#8A6A3A" opacity={0.5} />
            <text x={-360} y={-90} fontFamily={FONT} fontWeight={800} fontSize={52} fill={NOIR}>Chaque fois que</text>
            <text x={-360} y={0} fontFamily={FONT} fontWeight={900} fontSize={84} fill={NOIR}>CE FRIGO</text>
            <text x={-360} y={84} fontFamily={FONT} fontWeight={800} fontSize={52} fill={NOIR}>s'ouvre pour rien :</text>
            <text x={-360} y={190} fontFamily={FONT} fontWeight={900} fontSize={72} fill={ROUGE}>+1 KG POUR TOI</text>
            {kC > 0.01 && (
              <ellipse cx={-180} cy={-28} rx={230} ry={74} fill="none" stroke={ROUGE} strokeWidth={10} strokeDasharray={1100} strokeDashoffset={1100 * (1 - kC)} transform="rotate(-4 -180 -28)" />
            )}
          </g>
          {kQ > 0.01 && (
            <g transform={`translate(820 1170) rotate(8) scale(${kQ})`}>
              <rect x={-170} y={-70} width={340} height={140} rx={24} fill={JAUNE} stroke={NOIR} strokeWidth={8} />
              <text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={NOIR}>QUI ?</text>
            </g>
          )}
          <TamponSvg f={f - tCe - 8} x={360} y={1290} text="N'IMPORTE QUI" color={ROUGE} size={70} angle={-6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Au mariage : Léo au micro ———

const Guirlande: React.FC<{ y: number; f: number }> = ({ y, f }) => (
  <g>
    <path d={`M -20 ${y} Q 270 ${y + 90} 540 ${y + 10} Q 810 ${y + 90} 1100 ${y}`} stroke="#3A2E30" strokeWidth={4} fill="none" />
    {Array.from({ length: 14 }).map((_, i) => {
      const t = (i + 0.5) / 14;
      const x = -20 + 1120 * t;
      const yy = y + Math.sin(t * Math.PI * 2) * -6 + 60 * Math.sin((t * 2 % 1) * Math.PI);
      return <circle key={i} cx={x} cy={yy} r={12} fill="#FFD98A" opacity={0.6 + 0.4 * Math.abs(Math.sin(f / 9 + i))} style={{ filter: "drop-shadow(0 0 10px #FFD98A)" }} />;
    })}
  </g>
);

export const Micro: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tRaconte = mot(p, "s18", 4);
  const tMicro = mot(p, "s18", 6);
  const leo: Place = { x: 420, y: 1560, scale: 0.95, facing: 1, pose: withLean(P.micro, breathe(f, 0.5)) };
  const mariee: Place = { x: 200, y: 1560, scale: 0.9, facing: 1, pose: { ...POSES.debout, armFront: [30, 60] } };
  const toi: Place = { x: 860, y: 1640, scale: 1.05, facing: -1, pose: poseAt(f, FPS, [[0, P.debout], [tRaconte, P.gene]]) };
  const main = jointWorld(leo, "handFront");
  const kB = ressort(f - tRaconte + 4, 220, 12);
  const v = ventreA(o + f);
  return (
    <AbsoluteFill>
      <Restaurant blur={16} />
      <AbsoluteFill style={{ background: "rgba(30,10,30,0.3)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 55%">
        <Svg>
          <Guirlande y={480} f={f} />
          <Perso p={mariee} look={MARIEE} expr={exprAt(f, [[0, E.joie], [tMicro, { ...E.fouRire, fx: {} }]])} blink={blinkAt(f, 3)} />
          <Perso p={leo} look={LEO_MARIE} expr={parle(f, 0, d - 6, E.joie)} blink={blinkAt(f, 5)} />
          {/* pied de micro */}
          <line x1={main.x + 40} y1={main.y - 10} x2={main.x + 40} y2={1560} stroke="#2A2A30" strokeWidth={10} />
          <rect x={main.x + 28} y={main.y - 60} width={26} height={50} rx={12} fill="#3A3A44" />
          {kB > 0.01 && (
            <g transform={`translate(${main.x + 130} ${main.y - 360}) scale(${kB})`}>
              <rect x={-200} y={-130} width={400} height={240} rx={40} fill={CREME} stroke={NOIR} strokeWidth={6} />
              <path d="M -80 100 L -120 170 L -20 106 Z" fill={CREME} stroke={NOIR} strokeWidth={6} />
              <rect x={-150} y={-100} width={110} height={190} rx={14} fill="#C9D0DA" stroke={NOIR} strokeWidth={4} />
              <line x1={-150} y1={-40} x2={-40} y2={-40} stroke={NOIR} strokeWidth={4} />
              <text x={70} y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill={ROUGE}>+1 KG</text>
              <text x={70} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={NOIR}>POUR LUI !</text>
            </g>
          )}
          <Perso p={toi} look={TOI_COSTUME} expr={exprAt(f, [[0, { ...E.neutre, look: { x: 1, y: 0 } }], [tRaconte, E.gene]])} blink={blinkAt(f, 2)} ventre={v} />
          {/* têtes d'invités au premier plan */}
          {[60, 300, 640, 960].map((x, i) => (
            <g key={i} transform={`translate(${x} ${1830 - (i % 2) * 30})`} style={{ filter: "blur(4px)" }}>
              <circle r={120} fill={C.silhouette} />
              <circle cx={-8} cy={-8} r={120} fill="none" stroke={FROID} strokeWidth={6} opacity={0.5} />
            </g>
          ))}
          {[60, 300, 640, 960].map((x, i) => (
            <Pop key={i} f={f - tMicro - i * 3} x={x} y={1640} text="!" color={JAUNE} size={90} dur={30} />
          ))}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La file d'invités dans ta cuisine ———

const QFX = 400;
const QS = 0.72;
const QSOL = 1520;
export const Queue: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const qa = QUEUE_A - o;
  const qb = QUEUE_B - o;
  const tJuste = mot(p, "s20", 0);
  const tKilos = mot(p, "s20", 5);
  const tBoum = mot(p, "s21", 2);
  const sauts = SAUTS_QUEUE.map((t) => t - o);
  const passes = sauts.filter((t) => t <= f).length;
  // la porte bat à chaque invité
  let ouv = 0;
  if (f >= qa && f < qb + 4) {
    const i = Math.min(sauts.length - 1, passes);
    const next = sauts[i];
    const prev = i === 0 ? qa - 6 : sauts[i - 1];
    const u = (f - prev) / Math.max(1, next - prev);
    ouv = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI);
  }
  const explose = f >= tBoum;
  const v = explose ? 0 : ventreA(o + f);
  const vApres = ventreDe(etat(o + f).kg);
  const pl: Place = { x: 830, y: 1820, scale: 1.1, facing: -1, pose: poseAt(f, FPS, [[0, { ...P.debout, head: 4 }], [qa, P.mains], [tKilos, P.panique], [tBoum + 2, POSES.surpris]]) };
  const exprT = exprAt(f, [[0, { ...E.inquiet, look: { x: -1, y: 0 } }], [qa + 10, E.panique], [tBoum, { ...E.ebahi }], [tBoum + 14, E.sanglots]]);
  const decal = (passes % 7);
  const hip = jointWorld(pl, "hip");
  return (
    <AbsoluteFill>
      <Cuisine blur={16} floorY={QSOL} />
      <AbsoluteFill style={{ background: "rgba(6,10,30,0.55)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%" shake={explose && f < tBoum + 16 ? 18 : 0}>
        <Svg>
          <Frigo x={QFX} sol={QSOL} s={QS} ouvert={ouv} nuit id="qu" />
          <Lueur x={QFX + 40} y={1200} k={ouv} rx={300} ry={380} />
          {/* la file */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const look = INVITES[(i + decal) % INVITES.length];
            const x = 300 - i * 130 + (f >= qa ? Math.sin(f / 4 + i) * 3 : 0);
            const tete = i === 0;
            const pose = tete ? (ouv > 0.3 ? P.regarde : P.tire) : walkPose(f + i * 7, f >= qa ? 0.25 : 0);
            return (
              <Perso key={i} p={{ x, y: QSOL - i * 8, scale: 0.72 - i * 0.02, facing: 1, pose: withLean(pose, 0) }} look={look}
                expr={tete && ouv > 0.3 ? { ...E.concentre, look: { x: 1, y: 0.2 } } : { ...E.joie, look: { x: 1, y: 0 } }} blink={blinkAt(f, i)} rims={RIM_F} />
            );
          })}
          <Perso p={pl} look={explose ? TOI_CHEMISE : TOI_COSTUME} expr={exprT} blink={blinkAt(f, 2)} ventre={explose ? vApres : v} />
          {f >= qa && !explose && <Fixe f={f - qa} x={QFX + 160} y={690} text={`×${Math.min(120, passes)}`} color={JAUNE} size={120} />}
          <Pop f={f - tJuste} x={260} y={900} text="JUSTE POUR VOIR" color={CREME} size={64} dur={30} rot={-5} />
          <Pop f={f - tKilos} x={hip.x - 200} y={hip.y - 560} text="+120 KG" color={ROUGE} size={130} dur={Math.max(16, tBoum - tKilos + 6)} rot={-8} />
          {explose && (
            <g>
              {Array.from({ length: 14 }).map((_, i) => {
                const t = f - tBoum;
                const a = (i / 14) * Math.PI * 2 + 0.3;
                const sp = 18 + (i % 4) * 6;
                const x = hip.x - 60 + Math.cos(a) * sp * t;
                const y = hip.y - 160 + Math.sin(a) * sp * t + 1.2 * t * t;
                return t < 40 ? <rect key={i} x={x - 30} y={y - 18} width={60 + (i % 3) * 20} height={36} rx={6} fill={i % 3 ? "#5E6472" : "#4C515D"} transform={`rotate(${t * (12 + i * 3)} ${x} ${y})`} /> : null;
              })}
              {[[-16, -26], [14, -30], [-24, -10], [20, -14]].map(([vx, vy], i) => <BoutonVole key={i} f={f - tBoum} x={hip.x - 80} y={hip.y - 160} vx={vx} vy={vy} />)}
              <Fixe f={f - tBoum} x={540} y={640} text="CRAC !" color={JAUNE} size={140} rot={-6} />
            </g>
          )}
        </Svg>
      </Camera>
      <Flash f={f - tBoum} dur={7} />
    </AbsoluteFill>
  );
};

// ——— Fin : 3 h du matin, par réflexe (même cadrage que l'ouverture) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tVide = mot(p, "s22", 4);
  const tReflexe = mot(p, "s22", 9);
  const v = ventreDe(etat(o + f).kg);
  const arrivee = Math.max(20, tReflexe - 6);
  const x = interpolate(f, [tVide, arrivee], [-200, 180], clamp);
  const pose = f < tVide ? P.debout : f < arrivee ? walkPose(f, 0.4) : poseAt(f, FPS, [[arrivee, P.debout], [tReflexe, P.penche]]);
  const pl: Place = { x, y: SOL, scale: HS, facing: 1, pose };
  const expr = exprAt(f, [[0, BLASE], [tReflexe, { ...BLASE, lid: 0.5, look: { x: 1, y: 0.2 } }]]);
  const zoom = interpolate(f, [0, Math.max(1, d - 8)], [1.12, 1.0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "45% 60%" }}>
        <ScCuisine ouvert={0} horloge="03:00" fete pot={false}>
          {f >= tVide && <Perso p={pl} look={TOI_CHEMISE} expr={expr} blink={blinkAt(f, 2)} ventre={v} />}
        </ScCuisine>
        <Svg>
          <Horloge x={540} y={570} k={ressort(f, 260, 12) * (f < tVide + 10 ? 1 : Math.max(0, 1 - (f - tVide - 10) / 6))} texte="03:00" />
        </Svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

void random;
void motG;
void Face;
void poignee;
