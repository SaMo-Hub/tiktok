import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Chambre } from "../../decor/Chambre";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { Camera, FondNuit } from "../../ui/Habillage";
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
const CRAIE = "#EEF0E8";
const R = BONES.headR;
const E = EXPRESSIONS;

const BLASE: Expression = { eyes: "demi", lid: 0.62, eyeTilt: -4, browY: 0.04, browTilt: -6, mouth: "trait" };
const BAILLE: Expression = { ...BLASE, lid: 0.75, mouth: "o" };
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
  <g fill="none" stroke="#C9A24A" strokeWidth={7}>
    <circle cx={R * 0.02} cy={-2} r={R * 0.27} />
    <circle cx={R * 0.66} cy={-2} r={R * 0.27} />
    <path d={`M ${R * 0.29} -6 L ${R * 0.39} -6`} />
  </g>
);

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode; cheveux?: Cheveux };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_F: Rim[] = [{ dx: 11, dy: -8, color: FROID }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const LEO: Look = { outfit: "sweatRouge", rims: RIM_F, tete: <Casquette /> };
const PROF: Look = { outfit: "gilet", rims: RIM_F, tete: <Lunettes />, cheveux: { couleur: "#8A8590", style: "chignon" } };
const SOEUR: Look = { outfit: "pyjamaRose", rims: [{ dx: 10, dy: -8, color: "#FFC2D6" }], cheveux: { couleur: "#5A3A26", style: "queue" } };
const POTE1: Look = { outfit: "pull", rims: RIM_F };
const POTE2: Look = { outfit: "sweatVert", rims: RIM_F, cheveux: { couleur: "#2A1E18", style: "carre" } };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; opacity?: number }> = ({ p, look, expr, blink = 0, held, opacity }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    held={held} tete={look.tete} cheveux={look.cheveux} shadow={false} opacity={opacity} />
);
// Personnage assis : hanche en (x, hy).
const assis = (x: number, hy: number, scale: number, facing: 1 | -1, pose: Pose): Place => ({ x, y: hy + 128 * scale, scale, facing, pose });

const P = {
  debout: POSES.debout,
  ecrit: { ...POSES.assis, lean: 16, head: 14, armBack: [58, 44], armFront: [62, 34] },
  stylo: { ...POSES.assis, lean: -6, head: -8, armBack: [58, 44], armFront: [150, 10] },
  assisDos: { ...POSES.assis, lean: 2, head: 4, armBack: [40, 50], armFront: [46, 46] },
  tend: { ...POSES.debout, lean: 4, head: 2, armBack: [-14, 10], armFront: [80, 10] },
  mainsHanches: { ...POSES.debout, lean: -4, head: -6, armBack: [-40, -90], armFront: [40, 90] },
  gene: { ...POSES.debout, lean: 4, head: 10, armBack: [-20, 120], armFront: [30, 130] },
  craie: { ...POSES.debout, lean: -4, head: -16, armBack: [-14, 10], armFront: [150, 10] },
  rage: { ...POSES.debout, lean: 6, head: 4, armBack: [-30, 40], armFront: [30, 40] },
  raconte: { ...POSES.debout, lean: 4, head: 0, armBack: [-30, 60], armFront: [70, 60] },
  croise: { ...POSES.debout, lean: -2, head: -4, armBack: [30, 120], armFront: [36, 118] },
  bras: { ...POSES.debout, lean: -6, head: -10, armBack: [-150, 20], armFront: [160, -6] },
  explique: { ...POSES.debout, lean: 2, head: -6, armBack: [-60, 30], armFront: [120, 20] },
  pouce: { ...POSES.debout, lean: 0, head: 6, armBack: [-14, 10], armFront: [60, 110] },
  tenir: { ...POSES.debout, lean: 6, head: 18, armBack: [40, 60], armFront: [50, 56] },
  canape: { ...POSES.assis, lean: -14, head: -4, armBack: [20, 50], armFront: [24, 50] },
  manette: { ...POSES.assis, lean: -6, head: 4, armBack: [36, 70], armFront: [42, 66] },
  lit: { ...POSES.assis, lean: 10, head: 22, armBack: [20, 40], armFront: [26, 40] },
  litLeve: { ...POSES.assis, lean: -2, head: -4, armBack: [20, 50], armFront: [26, 50] },
  rire: { ...POSES.assis, lean: -22, head: -14, armBack: [40, 110], armFront: [50, 110] },
  sautille: { ...POSES.debout, lean: -4, head: -8, armBack: [-150, 20], armFront: [160, -6] },
  question: { ...POSES.debout, lean: 2, head: -10, armBack: [-14, 8], armFront: [40, 120] },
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

const TamponSvg: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; angle?: number }> = ({ f, x, y, text, color = ROUGE, size = 70, angle = -10 }) => {
  if (f < 0) return null;
  const s = ressort(f, 260, 11);
  const sc = interpolate(s, [0, 1], [2.4, 1]);
  const w = text.length * size * 0.64 + size * 0.7;
  const h = size * 1.35;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${sc})`} opacity={Math.min(1, f / 3)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * 0.16} fill="rgba(13,13,18,0.55)" stroke={color} strokeWidth={size * 0.1} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Bulle de parole ou de pensée (SVG) ; queue vers (qx, qy).
const Bulle: React.FC<{ k: number; x: number; y: number; w: number; h: number; qx: number; qy: number; pensee?: boolean; children: React.ReactNode }> = ({ k, x, y, w, h, qx, qy, pensee, children }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${qx} ${qy}) scale(${k}) translate(${-qx} ${-qy})`} opacity={Math.min(1, k * 1.5)}>
      {pensee ? (
        [0.25, 0.5, 0.75].map((t, i) => <circle key={i} cx={qx + (x - qx) * t} cy={qy + (y + h / 2 - qy) * t} r={10 + i * 8} fill={CREME} />)
      ) : (
        <path d={`M ${x - 40} ${y + h / 2 - 10} L ${qx} ${qy} L ${x + 30} ${y + h / 2 - 10} Z`} fill={CREME} />
      )}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2.4} fill={CREME} />
      {children}
    </g>
  );
};

// Formules qui gravitent autour d'un point (le cerveau qui tourne).
const FORMULES = ["E = mc²", "π", "∫ x dx", "√2", "Σ", "a² + b²", "∞", "x = −b/2a", "Δ", "e^iπ"];
const Formules: React.FC<{ f: number; x: number; y: number; r?: number; k?: number; n?: number; size?: number; range?: number; color?: string }> = ({ f, x, y, r = 210, k = 1, n = 8, size = 40, range = 0, color = CYAN }) => {
  if (k <= 0.01) return null;
  return (
    <g opacity={k}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + f / 22 + range;
        const rr = r * (0.85 + 0.15 * Math.sin(f / 9 + i));
        return (
          <text key={i} x={x + Math.cos(a) * rr} y={y + Math.sin(a) * rr * 0.62} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size}
            fill={i % 3 === 0 ? JAUNE : color} opacity={0.55 + 0.45 * Math.sin(f / 7 + i * 2) ** 2}>{FORMULES[i % FORMULES.length]}</text>
        );
      })}
    </g>
  );
};

// Halo du cerveau (dans le repère de l'écran).
const Halo: React.FC<{ x: number; y: number; f: number; k?: number; r?: number }> = ({ x, y, f, k = 1, r = 150 }) =>
  k <= 0.01 ? null : (
    <g opacity={k}>
      <circle cx={x} cy={y} r={r * (1 + 0.06 * Math.sin(f / 5))} fill={CYAN} opacity={0.18} style={{ filter: "blur(22px)" }} />
      <circle cx={x} cy={y} r={r * 1.15} fill="none" stroke={CYAN} strokeWidth={4} strokeDasharray="10 16" strokeDashoffset={-f * 3} opacity={0.6} />
    </g>
  );

// ——— La classe ———

const SOL = 1580;

const FondClasse: React.FC<{ blur?: number; matin?: boolean }> = ({ blur = 9, matin }) => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
      <defs>
        <linearGradient id="murCl5" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#36465A" />
          <stop offset="1" stopColor="#56606C" />
        </linearGradient>
        <linearGradient id="vitreCl5" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={matin ? "#F6D9A8" : "#BFD6E4"} />
          <stop offset="1" stopColor={matin ? "#F0B887" : "#E6D3B4"} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#murCl5)" />
      {/* tableau du fond */}
      <rect x={60} y={560} width={640} height={420} rx={10} fill="#5A4636" />
      <rect x={78} y={578} width={604} height={384} fill="#24453A" />
      <text x={130} y={680} fontFamily={FONT} fontWeight={800} fontSize={50} fill={CRAIE} opacity={0.6}>f(x) = 3x² − 2</text>
      <path d="M 130 880 Q 300 700 520 860" stroke={CRAIE} strokeWidth={6} fill="none" opacity={0.5} />
      {/* fenêtres */}
      {[760, 930].map((x) => (
        <g key={x}>
          <rect x={x} y={500} width={140} height={560} fill="url(#vitreCl5)" />
          <rect x={x - 8} y={492} width={156} height={576} fill="none" stroke="#2C2A30" strokeWidth={16} />
          <rect x={x} y={760} width={140} height={10} fill="#2C2A30" />
        </g>
      ))}
      {/* horloge */}
      <circle cx={380} cy={470} r={54} fill="#EDE6D6" stroke="#2A2A36" strokeWidth={10} />
      <line x1={380} y1={470} x2={380} y2={432} stroke="#2A2A36" strokeWidth={7} />
      <line x1={380} y1={470} x2={408} y2={480} stroke="#2A2A36" strokeWidth={7} />
      <rect y={SOL - 300} width={W} height={300} fill="#4A4A52" />
      <rect y={SOL} width={W} height={H - SOL} fill="#3A2E28" />
      <rect y={SOL} width={W} height={10} fill="#2A2020" />
    </svg>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 85% 40%, ${matin ? "rgba(255,190,120,0.22)" : "rgba(255,230,190,0.14)"} 0%, transparent 55%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, transparent 45%, rgba(6,5,12,0.62) 100%)" }} />
  </AbsoluteFill>
);

// Table d'élève vue de côté, plateau un peu incliné vers nous pour voir la copie.
const Pupitre: React.FC<{ x0: number; x1: number; y: number; s?: number; copie?: number; note?: React.ReactNode }> = ({ x0, x1, y, s = 1, copie = 0, note }) => (
  <g>
    <rect x={x0 + 20 * s} y={y} width={14 * s} height={SOL - y} fill="#2A2026" />
    <rect x={x1 - 34 * s} y={y} width={14 * s} height={SOL - y} fill="#2A2026" />
    <path d={`M ${x0} ${y} L ${x1} ${y} L ${x1 - 26 * s} ${y - 34 * s} L ${x0 + 26 * s} ${y - 34 * s} Z`} fill="#A07A56" />
    <rect x={x0} y={y} width={x1 - x0} height={16 * s} fill="#6E5038" />
    {copie > 0 && (
      <g>
        <path d={`M ${x0 + 70 * s} ${y - 6 * s} L ${x0 + 250 * s} ${y - 6 * s} L ${x0 + 236 * s} ${y - 30 * s} L ${x0 + 84 * s} ${y - 30 * s} Z`} fill="#F6F2E8" />
        {Array.from({ length: 4 }, (_, i) => (
          <rect key={i} x={x0 + (92 + i * 3) * s} y={y - (26 - i * 5) * s} width={140 * s * Math.min(1, Math.max(0, copie * 4 - i))} height={2.5 * s} fill="#3A4A8A" />
        ))}
        {note}
      </g>
    )}
  </g>
);

// Les élèves au fond, assis, qui se retournent.
const Eleves: React.FC<{ f: number; tourne: number }> = ({ f, tourne }) => {
  const L: { x: number; facing: 1 | -1; look: Look; seed: number }[] = [
    { x: 130, facing: 1, look: { outfit: "chemise", rims: RIM_F, cheveux: { couleur: "#3A2A22", style: "carre" } }, seed: 1 },
    { x: 640, facing: -1, look: { outfit: "pull", rims: RIM_F }, seed: 2 },
    { x: 900, facing: -1, look: { outfit: "sweatVert", rims: RIM_F, cheveux: { couleur: "#6B4A2A", style: "queue" } }, seed: 3 },
  ];
  const hy = SOL - 300;
  return (
    <g style={{ filter: "blur(2.5px)" }} opacity={0.92}>
      {L.map((e, i) => {
        const t = lin(tourne, 0, 1);
        const pose: Pose = { ...P.assisDos, head: interpolate(t, [0, 1], [10, -14]), lean: interpolate(t, [0, 1], [4, -6]) };
        const pl = assis(e.x, hy, 0.6, e.facing, pose);
        return (
          <g key={i}>
            <Pupitre x0={e.facing === 1 ? e.x + 20 : e.x - 230} x1={e.facing === 1 ? e.x + 230 : e.x - 20} y={hy - 60} s={0.6} />
            <Perso p={pl} look={e.look} expr={t > 0.5 ? { ...E.choc, look: { x: e.x < 540 ? 0.8 : -0.8, y: 0.4 } } : E.concentre} blink={blinkAt(f, e.seed)} />
          </g>
        );
      })}
    </g>
  );
};

// Chronomètre.
const Chrono: React.FC<{ x: number; y: number; k: number; t: number; texte: string; color?: string }> = ({ x, y, k, t, texte, color = JAUNE }) => {
  if (k <= 0.01) return null;
  const r = 120;
  const a = t * Math.PI * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={r + 40} fill={color} opacity={0.2} style={{ filter: "blur(20px)" }} />
      <rect x={-22} y={-r - 42} width={44} height={34} rx={8} fill="#DADDE6" />
      <rect x={-40} y={-r - 56} width={80} height={22} rx={10} fill="#DADDE6" />
      <circle r={r} fill="#0D0D12" stroke="#DADDE6" strokeWidth={14} />
      <path d={`M 0 0 L 0 ${-r + 16} A ${r - 16} ${r - 16} 0 ${a > Math.PI ? 1 : 0} 1 ${Math.sin(a) * (r - 16)} ${-Math.cos(a) * (r - 16)} Z`} fill={color} opacity={0.3} />
      <text x={0} y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={78} fill={color}>{texte}</text>
    </g>
  );
};

// Le héros à son pupitre : position partagée par l'ouverture et la fin (boucle).
const HX = 330;
const HY = SOL - 150;
const HS = 1.05;
const PUP = { x0: HX + 70, x1: HX + 470, y: HY - 112 };
const ecrit = (f: number): Pose => ({ ...P.ecrit, armFront: [62 + Math.sin(f * 1.4) * 6, 34 + Math.cos(f * 1.1) * 8] });

const ScClasse: React.FC<{ f: number; pose: Pose; expr: Expression; copie: number; tourne: number; matin?: boolean; children?: React.ReactNode; note?: React.ReactNode }> = ({ f, pose, expr, copie, tourne, matin, children, note }) => (
  <AbsoluteFill>
    <FondClasse matin={matin} />
    <Svg>
      <Eleves f={f} tourne={tourne} />
      <Perso p={assis(HX, HY, HS, 1, pose)} look={TOI} expr={expr} blink={blinkAt(f, 4)} held={<Stylo />} />
      <Pupitre x0={PUP.x0} x1={PUP.x1} y={PUP.y} copie={copie} note={note} />
      {children}
    </Svg>
  </AbsoluteFill>
);
const Stylo: React.FC = () => <rect x={-6} y={-46} width={12} height={58} rx={5} fill={JAUNE} transform="rotate(30)" />;

// ——— s01 — ouverture : contrôle fini en 4 secondes ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tFini = mot(p, "s01", 4);
  const tQuatre = mot(p, "s01", 6);
  const pose = f < tFini ? ecrit(f) : poseAt(f, FPS, [[tFini, ecrit(tFini)], [tFini, P.stylo]], 260);
  const expr = exprAt(f, [[0, E.concentre], [tFini, E.fier]]);
  const kC = ressort(f - tQuatre + 4, 300, 11);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.07} origin="45% 60%">
        <ScClasse f={f} pose={pose} expr={expr} copie={lin(f, 0, tFini, 0.1, 1)} tourne={lin(f, tFini, tFini + 10)}>
          <Chrono x={760} y={720} k={kC} t={lin(f, 0, tQuatre, 0, 0.1)} texte="0:04" />
          <Pop f={f - tFini} x={HX + 40} y={760} text="FINI !" color={VERT} size={84} dur={50} rot={-8} />
        </ScClasse>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s18 — fin : la classe au même cadrage (boucle) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const kCopie = ressort(f - 6, 140, 14);
  const tEcrit = Math.max(20, d - 26);
  const pose = f < tEcrit ? poseAt(f, FPS, [[0, P.assisDos], [tEcrit - 14, P.ecrit]]) : ecrit(f - tEcrit);
  const expr = exprAt(f, [[0, { ...E.sournois, look: { x: 0.6, y: 0.4 } }], [tEcrit, E.concentre]]);
  const yc = interpolate(kCopie, [0, 1], [380, PUP.y - 30]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.03} to={1.0} origin="45% 60%">
        <ScClasse f={f} pose={pose} expr={expr} copie={f < tEcrit ? 0.08 : 0.1} tourne={0} matin>
          {kCopie < 0.98 && (
            <g transform={`translate(${PUP.x0 + 160} ${yc}) rotate(${(1 - kCopie) * 40})`}>
              <rect x={-90} y={-12} width={180} height={24} fill="#F6F2E8" />
            </g>
          )}
          <text x={760} y={680} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={CREME} opacity={lin(f, 8, 18) * lin(f, d - 18, d - 8, 1, 0)}
            stroke={NOIR} strokeWidth={10} paintOrder="stroke fill">8 H 00</text>
        </ScClasse>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s02 — la courbe en cloche ———

const BASE = 1230;
const cloche = (x: number) => 600 * Math.exp(-(((x - 540) / 170) ** 2) / 2);
export const Courbe: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const t140 = mot(p, "s02", 4);
  const tToi = p.s["s02b"] ?? 40;
  const pan = interpolate(ressort(f - tToi - 2, 110, 20), [0, 1], [0, 1500]);
  const xGen = 540 + 170 * (40 / 15); // 140 de QI (écart-type 15)
  const kGen = ressort(f - t140 + 4, 260, 12);
  const pts: string[] = [];
  for (let x = 40; x <= 1040; x += 10) pts.push(`${x},${BASE - cloche(x)}`);
  const hx = 540 + 1500;
  const kToi = ressort(f - tToi - 10, 240, 12);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <g transform={`translate(${-pan} 0)`}>
          {/* axe */}
          <line x1={20} y1={BASE} x2={2400} y2={BASE} stroke="#8A93AE" strokeWidth={6} />
          {[70, 100, 130].map((q) => {
            const x = 540 + ((q - 100) / 15) * 170;
            return <text key={q} x={x} y={BASE + 66} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#8A93AE">{q}</text>;
          })}
          <text x={1300} y={BASE + 66} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#59607A">…</text>
          <text x={1700} y={BASE + 66} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#59607A">…</text>
          {/* petits bonshommes sous la courbe */}
          {Array.from({ length: 34 }, (_, c) => {
            const x = 210 + c * 20;
            const h = cloche(x);
            const n = Math.floor(h / 34);
            return Array.from({ length: n }, (_, r) => (
              <g key={`${c}-${r}`} opacity={lin(f, (c % 7) * 2, (c % 7) * 2 + 8)}>
                <circle cx={x} cy={BASE - 14 - r * 34} r={8} fill={C.silhouette} stroke={FROID} strokeWidth={2} />
                <rect x={x - 3} y={BASE - 6 - r * 34} width={6} height={10} fill={C.silhouette} />
              </g>
            ));
          })}
          <polyline points={pts.join(" ")} fill="none" stroke={CYAN} strokeWidth={8} strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 10px rgba(127,227,240,0.7))" }} />
          <text x={540} y={BASE - 640} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={CREME}>TOUT LE MONDE</text>
          {/* repère génies */}
          <g opacity={Math.min(1, kGen * 1.4)}>
            <line x1={xGen} y1={BASE} x2={xGen} y2={BASE - 420} stroke={JAUNE} strokeWidth={6} strokeDasharray="14 10" />
            <g transform={`translate(${Math.min(xGen, 900)} ${BASE - 470}) scale(${kGen})`}>
              <rect x={-130} y={-52} width={260} height={96} rx={48} fill="#0D0D12" stroke={JAUNE} strokeWidth={6} />
              <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={JAUNE}>GÉNIES 140</text>
            </g>
          </g>
          {/* toi, tout seul à 500 */}
          <line x1={hx} y1={BASE} x2={hx} y2={BASE - 520} stroke={CYAN} strokeWidth={6} strokeDasharray="14 10" opacity={kToi} />
          <Perso p={{ x: hx, y: BASE - 4, scale: 0.55, facing: -1, pose: withLean(P.debout, breathe(f)) }} look={TOI}
            expr={exprAt(f, [[0, E.choc], [tToi + 40, { ...E.inquiet, look: { x: 0.8, y: 0.1 } }]])} blink={blinkAt(f, 2)} />
          <g transform={`translate(${hx} ${BASE - 600}) scale(${kToi})`}>
            <rect x={-150} y={-62} width={300} height={116} rx={58} fill="#0D0D12" stroke={CYAN} strokeWidth={7} />
            <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={CYAN}>TOI 500</text>
          </g>
        </g>
        {/* le point qui file vers la droite */}
        {f >= tToi && f < tToi + 30 && (
          <g>
            <line x1={Math.max(0, lin(f, tToi, tToi + 14, 700, 1100) - 300)} y1={BASE - 30} x2={lin(f, tToi, tToi + 14, 700, 1100)} y2={BASE - 30} stroke={CYAN} strokeWidth={10} opacity={0.6} strokeLinecap="round" />
            <circle cx={lin(f, tToi, tToi + 14, 700, 1100)} cy={BASE - 30} r={18} fill={CYAN} />
          </g>
        )}
      </Svg>
    </AbsoluteFill>
  );
};

// ——— s03 — tu comprends tout, sauf… ———

export const Promesse: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSauf = mot(p, "s03", 3);
  const pl: Place = { x: 540, y: SOL, scale: 1, facing: 1, pose: poseAt(f, FPS, [[0, P.bras], [tSauf, P.gene]]) };
  const tete = jointWorld(pl, "head");
  const expr = exprAt(f, [[0, E.fier], [tSauf, E.inquiet], [tSauf + 30, E.sanglots]]);
  const gens = [
    { x: 150, look: POTE1, seed: 1 },
    { x: 880, look: POTE2, seed: 2 },
    { x: 980, look: LEO, seed: 3 },
    { x: 60, look: PROF, seed: 4 },
  ];
  const kRange = ressort(f - mot(p, "s03", 2), 120, 14);
  return (
    <AbsoluteFill>
      <Rue moment="soir" />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 55%">
        <Svg>
          {gens.map((g, i) => {
            const part = f > tSauf + i * 5;
            const dx = part ? (f - tSauf - i * 5) * (g.x < 540 ? -5 : 5) : 0;
            return (
              <Perso key={i} p={{ x: g.x + dx, y: SOL - 120, scale: 0.6, facing: g.x < 540 ? (part ? -1 : 1) : part ? 1 : -1, pose: part ? walkPose(f + i * 7) : withLean(P.debout, breathe(f + i * 9)) }}
                look={g.look} expr={part ? E.neutre : { ...E.choc, look: { x: g.x < 540 ? 0.6 : -0.6, y: 0 } }} blink={blinkAt(f, g.seed)} opacity={0.85} />
            );
          })}
          <Halo x={tete.x} y={tete.y} f={f} r={170} />
          <Formules f={f} x={tete.x} y={tete.y - 20} r={260 - 90 * kRange} k={1 - 0.6 * kRange} n={9} />
          <Perso p={pl} look={TOI} expr={expr} blink={blinkAt(f, 5)} />
          {kRange > 0.5 && f < tSauf + 8 && <Pop f={f - mot(p, "s03", 2)} x={tete.x} y={tete.y - 260} text="✓ TOUT" color={VERT} size={80} dur={30} />}
          {f >= tSauf + 10 && (
            <g transform={`translate(${tete.x + 10} ${tete.y - 300}) scale(${ressort(f - tSauf - 10, 260, 11)})`}>
              <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170} fill={ROUGE} stroke={NOIR} strokeWidth={18} paintOrder="stroke fill">?</text>
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s04 — le Rubik's Cube ———

const COUL = ["#F2F2F2", "#E8434B", "#306CD8", "#F5C530", "#2FB357", "#F08A2E"];
const Cube: React.FC<{ x: number; y: number; s: number; resolu: number; f: number }> = ({ x, y, s, resolu, f }) => {
  const a = 120 * s;
  // trois faces : dessus, gauche, droite (projection isométrique)
  const face = (fi: number, u: [number, number], v: [number, number], o: [number, number]) =>
    Array.from({ length: 9 }, (_, i) => {
      const r = Math.floor(i / 3);
      const c = i % 3;
      const melange = Math.floor(random(`c${fi}-${i}-${Math.floor(f / 3) % 4}`) * 6);
      const col = resolu > 0.5 ? COUL[fi] : COUL[melange];
      const p0 = [o[0] + (u[0] * c + v[0] * r) / 3, o[1] + (u[1] * c + v[1] * r) / 3];
      const pu = [u[0] / 3, u[1] / 3];
      const pv = [v[0] / 3, v[1] / 3];
      return (
        <path key={`${fi}-${i}`} d={`M ${p0[0]} ${p0[1]} l ${pu[0]} ${pu[1]} l ${pv[0]} ${pv[1]} l ${-pu[0]} ${-pu[1]} Z`} fill={col} stroke="#111" strokeWidth={7 * s} strokeLinejoin="round" />
      );
    });
  const cx = Math.cos(Math.PI / 6) * a;
  const sy = Math.sin(Math.PI / 6) * a;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={a * 1.2} rx={a * 1.2} ry={a * 0.25} fill="#000" opacity={0.3} />
      {face(0, [cx, sy], [-cx, sy], [0, -a])}
      {face(1, [cx, sy], [0, a], [-cx, -a + sy])}
      {face(2, [cx, -sy], [0, a], [0, 0])}
    </g>
  );
};
export const Rubik: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSec = mot(p, "s04", 3);
  const res = f >= tSec ? 1 : 0;
  const spin = f >= tSec - 8 && f < tSec ? Math.sin((f - tSec) * 2.2) * 14 : 0;
  const pl: Place = { x: 330, y: SOL + 520, scale: 1.7, facing: 1, pose: { ...P.tenir, armFront: [62, 50], armBack: [52, 58] } };
  const expr = exprAt(f, [[0, { ...E.concentre, look: { x: 0.6, y: 0.5 } }], [tSec, BAILLE]]);
  return (
    <AbsoluteFill>
      <Chambre blur={16} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="60% 55%">
        <Svg>
          <Perso p={pl} look={TOI} expr={expr} blink={blinkAt(f, 1)} />
          <g transform={`rotate(${spin} 720 900)`}>
            <Cube x={720} y={880} s={1.25} resolu={res} f={f} />
          </g>
          <Pop f={f - tSec} x={720} y={600} text="1 SECONDE" color={JAUNE} size={92} dur={60} rot={-5} />
        </Svg>
      </Camera>
      {f >= tSec && f < tSec + 5 && <AbsoluteFill style={{ background: "white", opacity: 0.35 * (1 - (f - tSec) / 5) }} />}
    </AbsoluteFill>
  );
};

// ——— Cartes : le tableau noir à la craie ———

type Icone = "livre" | "potes" | "zzz";
const IconeCraie: React.FC<{ type: Icone; k: number }> = ({ type, k }) => (
  <g opacity={k} stroke={CRAIE} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {type === "livre" && (
      <g>
        <path d="M -70 -40 Q -35 -56 0 -40 Q 35 -56 70 -40 L 70 40 Q 35 24 0 40 Q -35 24 -70 40 Z" />
        <path d="M 0 -40 L 0 40" />
      </g>
    )}
    {type === "potes" && (
      <g>
        <circle cx={-40} cy={-24} r={22} />
        <circle cx={40} cy={-24} r={22} />
        <path d="M -80 46 Q -40 -6 0 46 M 0 46 Q 40 -6 80 46" />
      </g>
    )}
    {type === "zzz" && (
      <g>
        <path d="M -70 -40 L -30 -40 L -70 0 L -30 0" />
        <path d="M -10 -10 L 26 -10 L -10 26 L 26 26" />
        <path d="M 40 20 L 66 20 L 40 46 L 66 46" />
      </g>
    )}
  </g>
);

const Ecrit: React.FC<{ id: string; x: number; y: number; text: string; size: number; t: number; color?: string }> = ({ id, x, y, text, size, t, color = CRAIE }) => {
  const w = text.length * size * 0.62 + 20;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={x - w / 2 - 10} y={y - size} width={(w + 20) * t} height={size * 1.4} />
        </clipPath>
      </defs>
      <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} opacity={0.94} clipPath={`url(#${id})`} filter="url(#craie)" letterSpacing={2}>{text}</text>
      {t > 0 && t < 1 && <circle cx={x - w / 2 + w * t} cy={y - size * 0.3} r={16} fill={CRAIE} opacity={0.35} style={{ filter: "blur(8px)" }} />}
    </g>
  );
};

export const CarteTableau: React.FC<PlanProps & { n: number; sujet: string; icone: Icone; idc: string }> = (p) => {
  const { f, d, n, sujet, icone, idc } = p;
  const kM = ressort(f + 5, 150, 11);
  const balance = Math.sin(f / 5) * 4 * Math.exp(-f / 18);
  const tToi = Math.min(mot(p, idc, 3), d - 34);
  const tPlus = Math.min(mot(p, idc, 4), d - 28);
  const tSujet = Math.min(mot(p, idc, 5), d - 22);
  const tEgal = Math.min(tSujet + 10, d - 14);
  const tRond = Math.min(tEgal + 6, d - 8);
  const X = 540;
  const T = 520;
  const BW = 940;
  const BH = 760;
  const per = 2 * Math.PI * 120;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #3A3448 0%, #1C1826 60%, #0E0C14 100%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%">
        <Svg>
          <defs>
            <filter id="craie">
              <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={n} result="b" />
              <feDisplacementMap in="SourceGraphic" in2="b" scale={5} />
            </filter>
          </defs>
          <g transform={`translate(0 ${(1 - kM) * -1500}) rotate(${balance - 1.5} ${X} ${T})`}>
            <rect x={X - BW / 2 + 16} y={T + 22} width={BW} height={BH} rx={18} fill="#000" opacity={0.45} />
            <rect x={X - BW / 2} y={T} width={BW} height={BH} rx={18} fill="#7A5634" />
            <rect x={X - BW / 2 + 28} y={T + 28} width={BW - 56} height={BH - 56} rx={6} fill="#24453A" />
            {/* traces d'effaçage */}
            {[0, 1, 2].map((i) => (
              <ellipse key={i} cx={X - 200 + i * 230} cy={T + 200 + i * 140} rx={190} ry={60} fill={CRAIE} opacity={0.035} />
            ))}
            {/* rebord et craies */}
            <rect x={X - BW / 2 + 40} y={T + BH - 30} width={BW - 80} height={22} rx={6} fill="#5E4228" />
            <rect x={X + 220} y={T + BH - 46} width={70} height={16} rx={6} fill={CRAIE} />
            <rect x={X + 310} y={T + BH - 46} width={50} height={16} rx={6} fill="#F2B8C6" />
            <Ecrit id={`t${n}`} x={X} y={T + 150} text={`ÉQUATION N°${n}`} size={96} t={lin(f, 4, 18)} />
            <line x1={X - 330} y1={T + 180} x2={X - 330 + 660 * lin(f, 16, 24)} y2={T + 180} stroke={CRAIE} strokeWidth={6} opacity={0.8} filter="url(#craie)" />
            <g transform={`translate(${X - 300} ${T + 300})`}><IconeCraie type={icone} k={lin(f, 10, 18)} /></g>
            <Ecrit id={`a${n}`} x={X} y={T + 330} text="TOI" size={110} t={lin(f, tToi - 2, tToi + 6)} color={JAUNE} />
            <Ecrit id={`b${n}`} x={X} y={T + 450} text={`+ ${sujet}`} size={92} t={lin(f, tPlus, tSujet + 10)} />
            <Ecrit id={`c${n}`} x={X} y={T + 610} text="= ?" size={130} t={lin(f, tEgal, tEgal + 6)} color={JAUNE} />
            {/* le « ? » entouré deux fois */}
            <ellipse cx={X + 56} cy={T + 568} rx={110} ry={90} fill="none" stroke={CRAIE} strokeWidth={7} filter="url(#craie)"
              strokeDasharray={per} strokeDashoffset={per * (1 - lin(f, tRond, tRond + 8))} transform={`rotate(-8 ${X + 56} ${T + 568})`} />
          </g>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Équation 1 : l'école ———

// Copie notée, tenue ou posée.
const Copie: React.FC<{ s?: number; note: string; color?: string; rot?: number }> = ({ s = 1, note, color = ROUGE, rot = 0 }) => (
  <g transform={`scale(${s}) rotate(${rot})`}>
    <rect x={-90} y={-120} width={180} height={240} fill="#F6F2E8" stroke="#BDB6A6" strokeWidth={3} />
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={-70} y={-60 + i * 22} width={120 - (i % 3) * 22} height={5} fill="#3A4A8A" opacity={0.75} />)}
    <text x={30} y={-78} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={color} transform="rotate(-8 30 -78)">{note}</text>
  </g>
);

export const Prof: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tR = p.s["r1"] ?? 40;
  const tFin = d;
  const prof: Place = { x: 330, y: SOL, scale: 1, facing: 1, pose: poseAt(f, FPS, [[0, P.tend], [tR, P.mainsHanches]]) };
  const toi: Place = { x: 870, y: SOL, scale: 1, facing: -1, pose: poseAt(f, FPS, [[0, P.debout], [tR + 4, P.gene]]) };
  const mainP = jointWorld(prof, "handFront");
  const exprP = parle(f, tR, tFin - 6, exprAt(f, [[0, { ...E.sournois, look: { x: 0.6, y: 0.3 } }], [tR, E.rage]]));
  const exprT = exprAt(f, [[0, E.fier], [tR + 6, E.gene]]);
  const tTriche = mot(p, "s05", 6);
  return (
    <AbsoluteFill>
      <FondClasse />
      <Camera f={f} d={d} from={1.0} to={1.07} origin="50% 55%" shake={f >= tR && f < tR + 6 ? 6 : 0}>
        <Svg>
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
          <Perso p={prof} look={PROF} expr={exprP} blink={blinkAt(f, 3)} />
          {f < tR + 2 && (
            <g transform={`translate(${mainP.x + 10} ${mainP.y - 150})`}><Copie s={1.0} note="20/20" color={VERT} rot={8} /></g>
          )}
          <Pop f={f - tTriche} x={560} y={700} text="TRICHEUR ?" color={ROUGE} size={86} dur={Math.max(20, tR - tTriche + 10)} rot={-6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// Tableau net du premier plan (plan « méthode »).
const FORM_TABLEAU = [
  "∂ψ/∂t = −iĤψ", "∑ 1/n² = π²/6", "∇·E = ρ/ε₀", "lim (1+1/n)ⁿ = e", "∫₀^∞ e^−x² dx = √π/2", "x = (−b ± √Δ)/2a",
  "P(A|B) = P(B|A)P(A)/P(B)", "eⁱᵖ + 1 = 0", "ζ(s) = ∑ n⁻ˢ", "f'(x) = 6x",
];
export const Methode: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tZero = p.s["s06b"] ?? d - 30;
  const tMot = mot(p, "s06", 6);
  const toi: Place = { x: 380, y: SOL, scale: 0.95, facing: 1, pose: f < tZero ? { ...P.craie, armFront: [140 + Math.sin(f * 0.9) * 14, 14 + Math.cos(f * 1.2) * 10] } : poseAt(f, FPS, [[tZero, P.craie], [tZero + 2, P.rage]]) };
  const prof: Place = { x: 860, y: SOL, scale: 0.95, facing: -1, pose: withLean(P.croise, breathe(f)) };
  const nLignes = lin(f, 0, tZero, 1, FORM_TABLEAU.length);
  const exprT = exprAt(f, [[0, { ...E.fier, look: { x: 0.8, y: -0.8 } }], [tZero + 4, E.rage]]);
  const exprP = exprAt(f, [[0, { ...E.choc, look: { x: -0.7, y: -0.6 } }], [tMot, { ...E.inquiet, eyes: "croix" }], [tZero, E.sournois]]);
  const profT = jointWorld(prof, "head");
  return (
    <AbsoluteFill>
      <FondClasse blur={14} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 50%" shake={f >= tZero + 4 && f < tZero + 10 ? 9 : 0}>
        <Svg>
          <rect x={30} y={470} width={1020} height={720} rx={10} fill="#5A4636" />
          <rect x={48} y={488} width={984} height={684} fill="#24453A" />
          {FORM_TABLEAU.map((t, i) => {
            const k = lin(nLignes, i, i + 1);
            if (k <= 0) return null;
            const x = 80 + (i % 2) * 470;
            const y = 560 + Math.floor(i / 2) * 120 + (i % 2) * 40;
            const vu = [...t].slice(0, Math.ceil(k * [...t].length)).join("");
            return <text key={i} x={x} y={y} fontFamily={FONT} fontWeight={800} fontSize={40} fill={CRAIE} opacity={0.9}>{vu}</text>;
          })}
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} held={<rect x={-8} y={-30} width={16} height={34} rx={5} fill={CRAIE} />} />
          <Perso p={prof} look={PROF} expr={exprP} blink={blinkAt(f, 5)} />
          {f >= tMot - 6 && f < tZero && (
            <text x={profT.x} y={profT.y - 150 - Math.sin(f / 4) * 6} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={JAUNE}
              stroke={NOIR} strokeWidth={14} paintOrder="stroke fill" transform={`rotate(${Math.sin(f / 5) * 6} ${profT.x} ${profT.y - 150})`}>???</text>
          )}
          {f >= tZero && (
            <g transform={`translate(600 740) rotate(-6) scale(${interpolate(ressort(f - tZero - 2, 260, 11), [0, 1], [2.2, 1])})`} opacity={Math.min(1, (f - tZero) / 4)}>
              <Copie s={1.45} note="0/20" color={ROUGE} />
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Équation 2 : les potes ———

export const Blague: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tChute = mot(p, "s07", 6);
  const leo: Place = { x: 330, y: SOL, scale: 1, facing: 1, pose: f < tChute + 8 ? { ...P.raconte, armFront: [70 + Math.sin(f / 3) * 18, 60 + Math.cos(f / 3) * 14] } : poseAt(f, FPS, [[tChute + 8, P.raconte], [tChute + 9, P.gene]]) };
  const toi: Place = { x: 780, y: SOL, scale: 1, facing: -1, pose: withLean(P.croise, breathe(f)) };
  const exprL = exprAt(f, [[0, parle(f, 0, tChute + 8, E.joie)], [tChute + 10, { ...E.choc, mouth: "grimace" }]]);
  const exprT = exprAt(f, [[0, BLASE], [tChute, { ...E.sournois, mouth: "trait" }]]);
  const tL = jointWorld(leo, "head");
  const tT = jointWorld(toi, "head");
  const kB1 = ressort(f - 2, 240, 13);
  const kB2 = ressort(f - tChute, 260, 12);
  return (
    <AbsoluteFill>
      <Rue moment="jour" />
      <Camera f={f} d={d} from={1.02} to={1.08} origin="50% 55%">
        <Svg>
          <Perso p={leo} look={LEO} expr={exprL} blink={blinkAt(f, 1)} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 4)} />
          <Bulle k={kB1} x={330} y={640} w={600} h={150} qx={tL.x + 20} qy={tL.y - 110}>
            <text x={330} y={658} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={NOIR}>
              {"C'EST L'HISTOIRE D'UN…".slice(0, Math.floor(lin(f, 2, Math.max(4, tChute - 2), 0, 22)))}
            </text>
          </Bulle>
          <Bulle k={kB2} x={730} y={860} w={460} h={150} qx={tT.x - 20} qy={tT.y - 110}>
            <text x={730} y={878} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={NOIR}>…ET IL MEURT.</text>
          </Bulle>
          <Pop f={f - tChute - 6} x={760} y={560} text="CHUTE DEVINÉE ✓" color={VERT} size={66} dur={60} rot={-4} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// Trou noir dessiné.
const TrouNoir: React.FC<{ x: number; y: number; f: number; k: number; s?: number }> = ({ x, y, f, k, s = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * s})`}>
      <circle r={190} fill="#7A3FB0" opacity={0.25} style={{ filter: "blur(30px)" }} />
      {Array.from({ length: 5 }, (_, i) => (
        <ellipse key={i} rx={180 - i * 26} ry={64 - i * 9} fill="none" stroke={i % 2 ? "#F0B478" : "#E87A3A"} strokeWidth={10 - i}
          strokeDasharray="80 30" strokeDashoffset={-f * (6 + i * 2)} transform={`rotate(-14)`} opacity={0.9} />
      ))}
      <circle r={62} fill="#000" stroke="#F6D29A" strokeWidth={5} />
      <text x={0} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={CREME}>RS = 2GM/c²</text>
    </g>
  );
};

export const TrouNoirPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tPoli = mot(p, "s08", 9);
  const tR = p.s["r2"] ?? d - 40;
  const toi: Place = { x: 240, y: SOL, scale: 0.95, facing: 1, pose: f < tR ? { ...P.explique, armFront: [120 + Math.sin(f / 4) * 25, 20], armBack: [-60 - Math.cos(f / 4) * 20, 30] } : poseAt(f, FPS, [[tR, P.explique], [tR + 2, P.gene]]) };
  const potes = [
    { x: 590, look: POTE1, seed: 2 },
    { x: 1010, look: POTE2, seed: 3 },
  ];
  const hoche = f >= tPoli - 10 && f < tR ? Math.sin(f / 3.2) * 10 : 0;
  const leo: Place = { x: 800, y: SOL, scale: 0.95, facing: -1, pose: f >= tR ? poseAt(f, FPS, [[tR, P.debout], [tR + 2, P.pouce]]) : { ...P.croise, head: -4 + hoche } };
  const exprT = exprAt(f, [[0, { ...E.joie, look: { x: 0.4, y: -0.6 } }], [tR + 6, E.gene]]);
  const ennui = (seed: number): Expression => (f < tPoli - 10 ? { ...E.neutre, lid: 0.45 } : BLASE);
  const tLeo = jointWorld(leo, "head");
  return (
    <AbsoluteFill>
      <Rue moment="jour" decalage={260} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 55%">
        <Svg>
          {potes.map((pt, i) => (
            <Perso key={i} p={{ x: pt.x, y: SOL - 60, scale: 0.82, facing: -1, pose: { ...P.croise, head: -4 + (f >= tPoli - 10 && f < tR ? Math.sin(f / 3.2 + i) * 10 : 0) } }}
              look={pt.look} expr={ennui(pt.seed)} blink={blinkAt(f, pt.seed)} />
          ))}
          <Perso p={leo} look={LEO} expr={f >= tR ? parle(f, tR, d - 4, { ...E.gene, mouth: "sourire", fx: {} }) : ennui(1)} blink={blinkAt(f, 1)} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 4)} />
          <TrouNoir x={520} y={720} f={f} k={ressort(f - 4, 160, 12) * (f < tR ? 1 : lin(f, tR, tR + 10, 1, 0))} s={0.95} />
          {f >= tPoli - 6 && f < tR && [0, 1, 2].map((i) => (
            <text key={i} x={1000 - i * 30} y={880 - ((f + i * 14) % 42) * 4} fontFamily={FONT} fontWeight={900} fontSize={40 + i * 10} fill={CREME} opacity={0.8}>z</text>
          ))}
          {f >= tR && (
            <Bulle k={ressort(f - tR, 240, 12)} x={700} y={660} w={480} h={140} qx={tLeo.x - 30} qy={tLeo.y - 110}>
              <text x={700} y={678} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={NOIR}>🍔 ON VA MANGER ?</text>
            </Bulle>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// Groupe de discussion qui se vide.
const MEMBRES = ["Léo", "Sam", "Inès", "Hugo", "Jade", "Nico", "Lina", "Tom", "Maé", "Yanis", "Chloé", "Adam"];
export const Groupe: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const t0 = mot(p, "s09", 2);
  const t1 = Math.max(t0 + 20, d - 24);
  const partis = Math.floor(lin(f, t0, t1, 0, 12));
  const restants = 12 - partis;
  const X0 = 210;
  const Y0 = 470;
  const PW = 660;
  const PH = 860;
  const msgs = MEMBRES.slice(0, partis).slice(-5);
  const kTel = ressort(f, 160, 13);
  const tete: Place = { x: 160, y: SOL + 820, scale: 2.0, facing: 1, pose: { ...P.tenir, head: 10, lean: 2 } };
  return (
    <AbsoluteFill>
      <Chambre blur={18} />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.35)" }} />
      <Svg>
        <g transform={`translate(0 ${(1 - kTel) * 900})`}>
          <rect x={X0 - 20} y={Y0 - 20} width={PW + 40} height={PH + 40} rx={70} fill="#11131C" stroke="#4A5068" strokeWidth={6} />
          <rect x={X0} y={Y0} width={PW} height={PH} rx={54} fill="#ECE5DA" />
          <rect x={X0} y={Y0} width={PW} height={130} rx={54} fill="#2A6E5E" />
          <rect x={X0} y={Y0 + 80} width={PW} height={50} fill="#2A6E5E" />
          <circle cx={X0 + 80} cy={Y0 + 66} r={40} fill="#F5C530" />
          <text x={X0 + 80} y={Y0 + 82} textAnchor="middle" fontSize={44}>🍕</text>
          <text x={X0 + 140} y={Y0 + 60} fontFamily={FONT} fontWeight={900} fontSize={42} fill="#FFFFFF">LES POTES</text>
          <text x={X0 + 140} y={Y0 + 104} fontFamily={FONT} fontWeight={800} fontSize={30} fill={restants <= 1 ? "#FFB0B0" : "#CFE8E0"}>
            {restants <= 1 ? "1 membre : toi" : `${restants} membres`}
          </text>
          {msgs.map((nom, i) => {
            const y = Y0 + 230 + i * 118;
            const k = ressort(f - (t0 + ((MEMBRES.indexOf(nom)) / 12) * (t1 - t0)), 300, 14);
            return (
              <g key={nom} transform={`translate(${X0 + PW / 2} ${y}) scale(${k})`}>
                <rect x={-280} y={-42} width={560} height={84} rx={42} fill="#D6CEC0" />
                <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#5A5248">{nom} a quitté le groupe</text>
              </g>
            );
          })}
          <rect x={X0 + 30} y={Y0 + PH - 100} width={PW - 60} height={70} rx={35} fill="#FFFFFF" />
          <text x={X0 + 70} y={Y0 + PH - 52} fontFamily={FONT} fontWeight={800} fontSize={32} fill="#9A948A">Quelqu'un est là ?</text>
        </g>
      </Svg>
      <Svg>
        <Perso p={tete} look={TOI} expr={exprAt(f, [[0, { ...E.inquiet, look: { x: 0.8, y: -0.6 } }], [t0 + 30, E.sanglots]])} blink={blinkAt(f, 3)} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— Équation 3 : l'ennui ———

const Tele: React.FC<{ x: number; y: number; children?: React.ReactNode }> = ({ x, y, children }) => (
  <g transform={`translate(${x} ${y}) scale(0.78)`}>
    <rect x={-20} y={330} width={40} height={140} fill="#1A1620" />
    <rect x={-150} y={460} width={300} height={24} rx={10} fill="#1A1620" />
    <rect x={-300} y={-10} width={600} height={360} rx={18} fill="#0D0D12" stroke="#3A3A48" strokeWidth={8} />
    <rect x={-280} y={10} width={560} height={320} rx={8} fill="#1E2A44" />
    {children}
  </g>
);
const Lueur: React.FC<{ x: number; y: number; color?: string; k?: number }> = ({ x, y, color = "#6FB4F5", k = 1 }) => (
  <ellipse cx={x} cy={y} rx={420} ry={340} fill={color} opacity={0.14 * k} style={{ mixBlendMode: "screen", filter: "blur(40px)" }} />
);
const Canape: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => (
  <g>
    <ellipse cx={(x0 + x1) / 2} cy={SOL + 6} rx={(x1 - x0) / 2 + 60} ry={22} fill="#000" opacity={0.35} />
    <rect x={x0 - 30} y={y - 6} width={x1 - x0 + 60} height={SOL - y - 20} rx={26} fill="#4E4670" />
    <rect x={x0 - 60} y={y - 120} width={90} height={SOL - y + 80} rx={30} fill="#5A5180" />
  </g>
);
const DosCanape: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => (
  <rect x={x0 - 20} y={y - 300} width={x1 - x0 + 40} height={320} rx={40} fill="#3E3760" />
);

const ASS = SOL - 200;
export const Film: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tFin = mot(p, "s10", 5);
  const toi = assis(330, ASS - 10, 0.95, 1, withLean(P.canape, breathe(f)));
  const expr = exprAt(f, [[0, { ...E.neutre, look: { x: 0.8, y: 0 } }], [tFin, { ...E.sournois, look: { x: 0.8, y: 0 } }], [tFin + 30, BAILLE]]);
  const tT = jointWorld(toi, "head");
  return (
    <AbsoluteFill>
      <Salon nuit />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.25)" }} />
      <Svg>
        <DosCanape x0={60} x1={560} y={ASS} />
        <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} />
        <Canape x0={60} x1={560} y={ASS} />
        <Tele x={800} y={800}>
          <rect x={-280} y={10} width={560} height={320} fill="#0B0B10" />
          <text x={0} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={JAUNE}>GÉNÉRIQUE</text>
          <text x={0} y={170} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#EDE6D6" opacity={0.85}>UN FILM DE</text>
          <text x={0} y={230} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#EDE6D6" opacity={0.85}>J. DUPONT</text>
          <rect x={-220} y={276} width={440 * lin(f, 0, 90, 0.02, 0.06)} height={14} rx={7} fill={ROUGE} />
        </Tele>
        <Lueur x={700} y={1000} />
        <Bulle k={ressort(f - tFin, 220, 12)} x={420} y={600} w={560} h={190} qx={tT.x + 30} qy={tT.y - 120} pensee>
          <text x={420} y={590} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={NOIR}>LE MÉCHANT,</text>
          <text x={420} y={642} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={ROUGE}>C'EST SON PÈRE.</text>
        </Bulle>
        <TamponSvg f={f - tFin - 14} x={800} y={660} text="SPOILÉ" color={ROUGE} size={70} angle={8} />
      </Svg>
    </AbsoluteFill>
  );
};

const Manette: React.FC = () => (
  <g transform="rotate(-10)">
    <path d="M -60 -20 Q -60 -40 -30 -40 L 30 -40 Q 60 -40 60 -20 L 70 20 Q 74 40 54 40 Q 40 40 30 20 L -30 20 Q -40 40 -54 40 Q -74 40 -70 20 Z" fill="#2A2A36" stroke="#5A5A6E" strokeWidth={4} />
    <circle cx={34} cy={-14} r={7} fill={ROUGE} />
    <circle cx={48} cy={-2} r={7} fill={VERT} />
    <rect x={-46} y={-18} width={24} height={8} fill="#8A8AA0" />
    <rect x={-38} y={-26} width={8} height={24} fill="#8A8AA0" />
  </g>
);
export const Jeu: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tFini = mot(p, "s11", 4);
  const pose = f < tFini ? { ...P.manette, armFront: [42 + Math.sin(f * 1.6) * 5, 66] as [number, number] } : poseAt(f, FPS, [[tFini, P.manette], [tFini + 4, P.canape]]);
  const toi = assis(330, ASS - 10, 0.95, 1, pose);
  const expr = exprAt(f, [[0, { ...E.concentre, look: { x: 0.8, y: 0 } }], [tFini, BLASE]]);
  const pc = Math.round(lin(f, 0, tFini, 12, 100));
  const heure = `${String(20 + Math.floor(lin(f, 0, tFini, 0, 3.9))).padStart(2, "0")}:${String(Math.floor((f * 7) % 60)).padStart(2, "0")}`;
  return (
    <AbsoluteFill>
      <Salon nuit />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.25)" }} />
      <Svg>
        <DosCanape x0={60} x1={560} y={ASS} />
        <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 5)} held={f < tFini + 4 ? <Manette /> : undefined} />
        <Canape x0={60} x1={560} y={ASS} />
        <Tele x={800} y={800}>
          <text x={0} y={120} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={pc >= 100 ? JAUNE : CREME}>{pc >= 100 ? "🏆 100 % ✓" : `${pc} %`}</text>
          <rect x={-220} y={170} width={440} height={36} rx={18} fill="#0D0D12" />
          <rect x={-220} y={170} width={440 * (pc / 100)} height={36} rx={18} fill={pc >= 100 ? VERT : CYAN} />
          <text x={0} y={280} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#9AA6C8">{pc >= 100 ? "JEU TERMINÉ" : "CHARGEMENT…"}</text>
        </Tele>
        <Lueur x={700} y={1000} color={pc >= 100 ? "#F5C530" : "#6FB4F5"} />
        <g transform="translate(800 650)">
          <rect x={-120} y={-50} width={240} height={86} rx={20} fill="#0D0D12" stroke={CREME} strokeWidth={4} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={CREME}>{heure}</text>
        </g>
        <Pop f={f - tFini - 4} x={360} y={720} text="1 SOIRÉE" color={JAUNE} size={84} dur={50} rot={-6} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— La chambre : ennui, la petite sœur, le fou rire ———

const LIT_Y = SOL - 230; // dessus du matelas
const Lit: React.FC = () => (
  <g>
    <ellipse cx={720} cy={SOL + 8} rx={420} ry={24} fill="#000" opacity={0.35} />
    <rect x={1000} y={LIT_Y - 260} width={60} height={SOL - LIT_Y + 260} rx={14} fill="#3A2A30" />
    <rect x={330} y={LIT_Y} width={700} height={130} rx={24} fill="#2E3A6A" />
    <rect x={330} y={LIT_Y} width={700} height={36} rx={18} fill="#3E4C82" />
    <rect x={330} y={LIT_Y + 120} width={700} height={SOL - LIT_Y - 120} fill="#3A2A30" />
    <rect x={880} y={LIT_Y - 60} width={140} height={70} rx={30} fill="#E6E0D4" />
  </g>
);
// Porte de la chambre (à gauche) : t = ouverture 0..1.
const Porte: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={20} y={SOL - 700} width={250} height={700} fill="#0E0C14" />
    <path d={`M 20 ${SOL - 700} L ${20 + 250 * t} ${SOL - 700} L ${20 + 250 * t} ${SOL} L 20 ${SOL} Z`} fill="#F6D9A0" opacity={0.85} />
    <path d={`M 20 ${SOL} L ${20 + 250 * t} ${SOL} L ${120 + 520 * t} ${H} L 0 ${H} Z`} fill="#F6D9A0" opacity={0.18} />
    <rect x={20 + 250 * t} y={SOL - 700} width={250 * (1 - t) + 4} height={700} fill="#5A4636" />
    <rect x={8} y={SOL - 712} width={274} height={712} fill="none" stroke="#3A2A30" strokeWidth={16} />
  </g>
);

const Diable: React.FC<{ f: number; x: number; y: number; k: number }> = ({ f, x, y, k }) => {
  const h = 30 + 170 * k;
  const ox = Math.sin(f / 3) * 10 * k;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M 0 0 ${Array.from({ length: 8 }, (_, i) => `L ${(i % 2 ? 18 : -18) + (ox * i) / 8} ${-((i + 1) * h) / 8}`).join(" ")}`} stroke="#B8BCC8" strokeWidth={6} fill="none" />
      {k > 0.05 && (
        <g transform={`translate(${ox} ${-h - 46})`}>
          <circle r={50} fill="#F4ECDB" />
          <circle cx={0} cy={6} r={12} fill={ROUGE} />
          <path d="M -26 22 Q 0 40 26 22" stroke={NOIR} strokeWidth={5} fill="none" />
          <circle cx={-18} cy={-10} r={6} fill={NOIR} />
          <circle cx={18} cy={-10} r={6} fill={NOIR} />
          <path d="M -50 -26 L -30 -86 L 0 -40 L 30 -86 L 50 -26 Z" fill={ROUGE} />
          <circle cx={-30} cy={-86} r={9} fill={JAUNE} />
          <circle cx={30} cy={-86} r={9} fill={JAUNE} />
        </g>
      )}
      <rect x={-60} y={-10} width={120} height={110} rx={8} fill="#306CD8" />
      <rect x={-60} y={-10} width={120} height={24} fill="#2457B4" />
      <text x={0} y={76} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={JAUNE}>?</text>
    </g>
  );
};

const TOI_LIT = (pose: Pose) => assis(640, LIT_Y - 6, 0.95, -1, pose);

export const Ennui: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSurp = mot(p, "s12", 2);
  const tRire = mot(p, "s12", 5);
  const kD = ressort(f - tSurp + 6, 260, 7);
  const pl = TOI_LIT(withLean(P.lit, breathe(f, 0.8)));
  const expr = exprAt(f, [[0, BLASE], [tRire + 16, E.sanglots]]);
  return (
    <AbsoluteFill>
      <Chambre />
      <Svg>
        <Lit />
        <Perso p={pl} look={TOI} expr={expr} blink={blinkAt(f, 2)} />
        <Diable f={f} x={280} y={SOL - 100} k={kD} />
        {f >= tSurp && <Pop f={f - tSurp} x={300} y={760} text="BOUH !" color={ROUGE} size={74} dur={34} rot={-10} />}
        <TamponSvg f={f - tSurp - 12} x={760} y={760} text="BOF." color={CREME} size={84} angle={6} />
        {f >= tRire && (
          <g opacity={lin(f, tRire, tRire + 6)}>
            <TamponSvg f={f - tRire - 10} x={330} y={640} text="0 RIRE" color={ROUGE} size={64} angle={-8} />
          </g>
        )}
      </Svg>
    </AbsoluteFill>
  );
};

// Vache à chaussettes (dessin de la pensée).
const Vache: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-60, -30, 30, 60].map((lx, i) => (
      <g key={i}>
        <rect x={lx - 8} y={20} width={16} height={60} fill="#F4F4F4" stroke={NOIR} strokeWidth={4} />
        <rect x={lx - 11} y={50} width={22} height={34} rx={6} fill={i % 2 ? "#E8434B" : "#306CD8"} />
        <rect x={lx - 11} y={56} width={22} height={6} fill="#FFFFFF" />
      </g>
    ))}
    <ellipse cx={0} cy={0} rx={95} ry={50} fill="#F4F4F4" stroke={NOIR} strokeWidth={5} />
    <ellipse cx={-30} cy={-10} rx={24} ry={16} fill={NOIR} />
    <ellipse cx={40} cy={14} rx={18} ry={12} fill={NOIR} />
    <ellipse cx={110} cy={-30} rx={38} ry={32} fill="#F4F4F4" stroke={NOIR} strokeWidth={5} />
    <ellipse cx={130} cy={-14} rx={22} ry={14} fill="#F2B8C6" />
    <circle cx={104} cy={-40} r={5} fill={NOIR} />
    <path d="M 92 -62 L 84 -78 M 122 -62 L 130 -78" stroke={NOIR} strokeWidth={5} />
  </g>
);

const SOEUR_X = 300;
export const Soeur: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tR = p.s["r3"] ?? 40;
  const tOuvre = 2;
  const tEntre = 8;
  const x = interpolate(f, [tEntre, tEntre + 26], [150, SOEUR_X], clamp);
  const marche = f >= tEntre && f < tEntre + 26;
  const soeur: Place = { x, y: SOL, scale: 0.58, facing: 1, pose: marche ? walkPose(f, 0.5) : poseAt(f, FPS, [[0, P.debout], [tR, P.question]]) };
  const pl = TOI_LIT(poseAt(f, FPS, [[0, P.lit], [tEntre + 4, P.litLeve]]));
  const exprS = parle(f, tR, d - 6, exprAt(f, [[0, E.joie], [tR, { ...E.choc, mouth: "sourire", look: { x: 0.6, y: -0.5 } }]]));
  const exprT = exprAt(f, [[0, BLASE], [tEntre + 6, { ...E.neutre, look: { x: 0.8, y: 0.4 } }], [tR + 10, { ...E.choc, look: { x: 0.8, y: 0.4 } }]]);
  const tS = jointWorld(soeur, "head");
  return (
    <AbsoluteFill>
      <Chambre />
      <Svg>
        <Porte t={lin(f, tOuvre, tOuvre + 10)} />
        <Lit />
        <Perso p={pl} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
        <Perso p={soeur} look={SOEUR} expr={exprS} blink={blinkAt(f, 6)} />
        <Pop f={f - tEntre - 2} x={tS.x} y={tS.y - 120} text="5 ANS" color="#FFC2D6" size={56} dur={Math.max(20, tR - tEntre)} />
        <Bulle k={ressort(f - tR - 4, 220, 12)} x={560} y={640} w={560} h={270} qx={tS.x + 30} qy={tS.y - 80} pensee>
          <Vache x={530} y={640} s={1.1} />
        </Bulle>
      </Svg>
    </AbsoluteFill>
  );
};

// Gros plan du héros (calcul, plantage).
const GROS = (pose: Pose): Place => ({ x: 470, y: 2120, scale: 2.2, facing: 1, pose });
const PISTES = ["IL A FROID ?", "C'EST LA MODE ?", "POUR LE LAIT ?", "UN PARI ?", "ELLE PATINE ?", "SES SABOTS ?"];

export const Calcul: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tMille = mot(p, "s14", 1);
  const pl = GROS({ ...P.debout, head: -6, lean: -2 });
  const tete = jointWorld(pl, "head");
  const n = Math.round(lin(f, tMille - 4, d - 4, 0, 1000));
  return (
    <AbsoluteFill>
      <Chambre blur={20} />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.4)" }} />
      <Svg>
        <Halo x={tete.x} y={tete.y} f={f} r={260} />
        <Formules f={f * 3} x={tete.x} y={tete.y - 40} r={360} n={10} size={46} />
        <Perso p={pl} look={TOI} expr={{ ...E.concentre, look: { x: 0.3, y: -0.6 } }} blink={0} />
        {PISTES.map((t, i) => {
          const k = ressort(f - 3 - i * 4, 320, 13);
          const a = (i / PISTES.length) * Math.PI * 2 - Math.PI / 2;
          const xx = 540 + Math.cos(a) * 360;
          const yy = 860 + Math.sin(a) * 300;
          return (
            <g key={i} transform={`translate(${xx} ${yy}) scale(${k})`} opacity={0.95}>
              <rect x={-t.length * 14 - 24} y={-36} width={t.length * 28 + 48} height={72} rx={36} fill="#0D0D12" stroke={CYAN} strokeWidth={4} />
              <text x={0} y={13} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={CYAN}>{t}</text>
            </g>
          );
        })}
        <g transform="translate(540 1240)">
          <rect x={-300} y={-70} width={600} height={120} rx={26} fill="#0D0D12" stroke={JAUNE} strokeWidth={6} />
          <text x={0} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill={JAUNE}>{n.toLocaleString("fr-FR")} RÉPONSES</text>
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

const Banane: React.FC<{ x: number; y: number; s: number; a?: number }> = ({ x, y, s, a = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <path d="M -120 -40 Q -60 90 120 30 Q 140 20 130 0 Q -20 50 -90 -60 Z" fill="#F5D33A" stroke="#6A4E10" strokeWidth={8} strokeLinejoin="round" />
    <path d="M -90 -60 L -110 -80 L -96 -84 L -84 -64" fill="#6A4E10" />
    <path d="M -80 -20 Q -20 50 100 22" stroke="#D9A820" strokeWidth={6} fill="none" />
  </g>
);

export const BananePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tB = mot(p, "r4", 2);
  const soeur: Place = { x: 520, y: 2060, scale: 1.7, facing: 1, pose: poseAt(f, FPS, [[0, P.debout], [Math.max(2, tB - 8), P.sautille]], 260) };
  const kB = ressort(f - tB + 2, 220, 9);
  return (
    <AbsoluteFill>
      <Chambre blur={22} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(245,211,58,0.32) 0%, transparent 60%)", opacity: kB }} />
      <Camera f={f} d={d} from={1.0} to={1.08} origin="50% 45%" shake={f >= tB && f < tB + 8 ? 10 : 0}>
        <Svg>
          <Banane x={540} y={860} s={1.5 * kB} a={Math.sin(f / 4) * 8} />
          <Perso p={soeur} look={SOEUR} expr={parle(f, 0, d - 4, exprAt(f, [[0, { ...E.sournois, mouth: "sourire" }], [tB, { ...E.fouRire, fx: {} }]]))} blink={blinkAt(f, 3)} />
          {f >= tB && (
            <text x={540} y={680} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={140} fill={JAUNE} stroke={NOIR} strokeWidth={18} paintOrder="stroke fill"
              transform={`translate(540 640) scale(${kB}) rotate(-6) translate(-540 -640)`}>BANANE !</text>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

export const Plante: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tPlante = mot(p, "s15", 4);
  const pl = GROS({ ...P.debout, head: 8, lean: 2 });
  const tete = jointWorld(pl, "head");
  const expr = exprAt(f, [[0, E.panique], [tPlante, { ...E.ebahi, eyes: "croix" }]]);
  const glitch = f >= tPlante ? (random(`g${f}`) - 0.5) * 30 : 0;
  const kF = ressort(f - 2, 300, 12);
  return (
    <AbsoluteFill>
      <Chambre blur={20} />
      <AbsoluteFill style={{ background: "rgba(40,6,10,0.35)" }} />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 50%" shake={f >= tPlante ? 12 : 0}>
        <Svg>
          {f >= tPlante && (
            <g opacity={0.5}>
              <g transform={`translate(${glitch} 0)`} style={{ mixBlendMode: "screen" }}><circle cx={tete.x} cy={tete.y} r={R * 2.3} fill="#FF2A4A" opacity={0.35} /></g>
              <g transform={`translate(${-glitch} 0)`} style={{ mixBlendMode: "screen" }}><circle cx={tete.x} cy={tete.y} r={R * 2.3} fill="#2AE8FF" opacity={0.35} /></g>
            </g>
          )}
          <Perso p={pl} look={TOI} expr={expr} blink={0} />
          {f >= tPlante && [0, 1, 2].map((i) => (
            <circle key={i} cx={tete.x - 120 + i * 120 + Math.sin(f / 5 + i) * 20} cy={tete.y - 260 - ((f * 3 + i * 40) % 140)} r={40 + ((f + i * 20) % 30)} fill="#8A8A9A" opacity={0.45} style={{ filter: "blur(10px)" }} />
          ))}
          <g transform={`translate(540 640) scale(${kF}) translate(${glitch * 0.4} 0)`}>
            <rect x={-410} y={-150} width={820} height={300} rx={22} fill="#ECEFF4" stroke="#0D0D12" strokeWidth={6} />
            <path d="M -410 -128 A 22 22 0 0 1 -388 -150 L 388 -150 A 22 22 0 0 1 410 -128 L 410 -80 L -410 -80 Z" fill={ROUGE} />
            <text x={-380} y={-100} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF">⚠ ERREUR</text>
            <text x={0} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={NOIR}>LOGIQUE INTROUVABLE</text>
            <rect x={-110} y={50} width={220} height={70} rx={14} fill="#D3D8E2" />
            <text x={0} y={98} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={NOIR}>OK ?</text>
          </g>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

export const Rire: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tEclate = mot(p, "s16", 9);
  const tScore = p.s["s17"] ?? d - 70;
  const tBattu = mot(p, "s17", 5);
  const rire = f >= tEclate - 4;
  const sec = (n: number) => Math.sin(f * 0.9 + n) * 8;
  const pl = TOI_LIT(rire ? { ...P.rire, lean: P.rire.lean + sec(0), head: P.rire.head + sec(1) } : poseAt(f, FPS, [[0, P.litLeve]]));
  const soeur: Place = { x: SOEUR_X + 60, y: SOL, scale: 0.58, facing: 1, pose: rire ? { ...P.sautille, lean: -8 + sec(2) } : P.debout };
  const exprT = exprAt(f, [[0, { ...E.choc, look: { x: -0.8, y: 0.4 } }], [tEclate - 4, E.fouRire]]);
  const exprS = rire ? { ...E.fouRire, fx: {} } : E.joie;
  const kS = ressort(f - tScore, 220, 12);
  const tete = jointWorld(pl, "head");
  return (
    <AbsoluteFill>
      <Chambre />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 55% 60%, rgba(255,200,120,0.18) 0%, transparent 60%)", opacity: lin(f, tEclate - 4, tEclate + 10) }} />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 60%">
        <Svg>
          <Porte t={1} />
          <Lit />
          <Perso p={pl} look={TOI} expr={exprT} blink={rire ? 0 : blinkAt(f, 2)} />
          <Perso p={soeur} look={SOEUR} expr={exprS} blink={0} held={<Banane x={0} y={0} s={0.35} a={-30} />} />
          {rire && f < tScore && ["HA", "HA !", "HA"].map((t, i) => {
            const k = ressort(f - tEclate - i * 6, 300, 10);
            return (
              <text key={i} x={tete.x - 150 + i * 120} y={tete.y - 190 - i * 60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80 + i * 14} fill={JAUNE}
                stroke={NOIR} strokeWidth={12} paintOrder="stroke fill" transform={`rotate(${-10 + i * 8} ${tete.x - 150 + i * 120} ${tete.y - 190 - i * 60})`} opacity={k}>{t}</text>
            );
          })}
          {/* tableau des scores */}
          {kS > 0.01 && (
            <g transform={`translate(540 640) scale(${kS})`}>
              <rect x={-470} y={-120} width={940} height={240} rx={26} fill="#0D0D12" stroke={CREME} strokeWidth={6} />
              <text x={-300} y={-40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={CYAN}>TOI</text>
              <text x={-300} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={CYAN}>500 QI</text>
              <text x={0} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={CREME}>0 – 1</text>
              <text x={300} y={-40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#FFC2D6">ELLE</text>
              <text x={300} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#FFC2D6">5 ANS</text>
            </g>
          )}
          <TamponSvg f={f - tBattu} x={560} y={860} text="BATTU" color={ROUGE} size={96} angle={-10} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};
