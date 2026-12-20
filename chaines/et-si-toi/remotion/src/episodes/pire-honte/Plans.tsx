import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Metro } from "../../decor/Metro";
import { Restaurant } from "../../decor/Restaurant";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, mixPose, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { Camera, Flash } from "../../ui/Habillage";
import { Svg } from "../../ui/Outils";
import { finMotT, motT } from "./temps";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
// Début (frame locale) du mot de la scène `id` qui commence par `t`.
const w = (p: PlanProps, id: string, t: string, occ = 0) => motT(id, t, occ) - p.o;
const wf = (p: PlanProps, id: string, t: string, occ = 0) => finMotT(id, t, occ) - p.o;

const PECHE = C.liserePeche;
const FROID = C.lisereFroid;
const JAUNE = C.jaune;
const ROUGE = C.moins;
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const SEPIA = "#F2CF92";
const R = BONES.headR;
const E = EXPRESSIONS;

// Expressions propres à l'épisode.
const PARLE: Expression = { eyes: "arc", browY: -0.06, browTilt: -6, mouth: "ovale" };
const ENFANT: Expression = { eyes: "rond", browY: -0.1, browTilt: -4, mouth: "sourire", look: { x: 1, y: -0.3 } };
const HONTE: Expression = { ...E.gene, eyes: "demi", lid: 0.55, mouth: "grimace", fx: { sueur: true, joues: true } };
const RIEN: Expression = { ...E.neutre, look: { x: 0, y: 0.6 } };

const parle = (f: number, a: number, b: number, e: Expression, vite = 3): Expression =>
  f >= a && f < b && Math.floor((f - a) / vite) % 2 === 0 ? { ...e, mouth: e.mouth === "o" ? "ovale" : "o" } : e;

// ——— Accessoires ———

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#C9CEDC" strokeWidth={R * 0.06}>
    <circle cx={-R * 0.12} cy={-R * 0.02} r={R * 0.22} />
    <circle cx={R * 0.52} cy={-R * 0.02} r={R * 0.22} />
    <path d={`M ${R * 0.1} ${-R * 0.04} L ${R * 0.3} ${-R * 0.04}`} />
  </g>
);
const Micro: React.FC = () => (
  <g transform="rotate(-70)">
    <rect x={-9} y={-10} width={18} height={110} rx={8} fill="#22222A" />
    <rect x={-26} y={34} width={52} height={40} rx={6} fill="#C8413B" />
    <text x={0} y={62} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#FFFFFF">20H</text>
    <circle cx={0} cy={118} r={26} fill="#3A3A44" stroke="#15131A" strokeWidth={4} />
  </g>
);
const Couteau: React.FC = () => (
  <g transform="rotate(-30)">
    <rect x={-6} y={-10} width={12} height={46} rx={4} fill="#3A2A22" />
    <path d="M -6 36 L 8 36 L 4 110 Q -2 118 -6 100 Z" fill="#D8DCE6" stroke="#8A90A0" strokeWidth={2} />
  </g>
);
const Telephone: React.FC<{ lueur?: number }> = ({ lueur = 0 }) => (
  <g transform="rotate(-10)">
    <rect x={-22} y={-40} width={44} height={80} rx={8} fill="#15151C" stroke="#5A5A6A" strokeWidth={3} />
    <rect x={-17} y={-33} width={34} height={64} rx={4} fill="#7FB8E8" opacity={0.6 + lueur} />
  </g>
);

// ——— Personnages ———

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode; cheveux?: Cheveux };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_F: Rim[] = [{ dx: 11, dy: -8, color: FROID }];
const RIM_G: Rim[] = [{ dx: 10, dy: -7, color: "#7A86A8" }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const PROF: Look = { outfit: "gilet", rims: RIM_F, cheveux: { couleur: "#CFCBD6", style: "chignon" }, tete: <Lunettes /> };
const COPINE: Look = { outfit: "pull", rims: RIM_F, cheveux: { couleur: "#4A3226", style: "queue" } };
const JOURNALISTE: Look = { outfit: "chemise", rims: RIM_F, cheveux: { couleur: "#E0B860", style: "carre" } };
const COSTUME: Look = { outfit: "costume", rims: RIM_G };
const Casquette: React.FC = () => (
  <g transform={`translate(0 ${-R * 0.62})`}>
    <path d={`M ${-R * 0.82} ${R * 0.1} Q 0 ${-R * 0.7} ${R * 0.82} ${R * 0.1} Z`} fill="#1A2A5A" stroke="#0B0B10" strokeWidth={6} />
    <path d={`M ${R * 0.5} ${R * 0.08} L ${R * 1.15} ${R * 0.18} L ${R * 0.5} ${R * 0.24} Z`} fill="#0F1A3A" />
    <rect x={-R * 0.16} y={-R * 0.2} width={R * 0.32} height={R * 0.2} rx={4} fill={JAUNE} />
  </g>
);
const CONDUCTEUR: Look = { outfit: "chemise", rims: RIM_G, tete: <Casquette /> };
const PASSAGERS: Look[] = [
  { outfit: "sweatRouge", rims: RIM_G },
  { outfit: "chemise", rims: RIM_G, cheveux: { couleur: "#2E2A30", style: "carre" } },
  { outfit: "gilet", rims: RIM_G, cheveux: { couleur: "#8A5A3A", style: "queue" } },
  { outfit: "sweatVert", rims: RIM_G },
];

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; opacity?: number; tete?: React.ReactNode }> = ({ p, look, expr, blink = 0, held, opacity, tete }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    held={held} tete={tete ?? look.tete} cheveux={look.cheveux} shadow={false} opacity={opacity} />
);
const tete = (p: Place) => jointWorld(p, "head");

const P = {
  debout: POSES.debout,
  cache: { ...POSES.debout, lean: 8, head: 14, armBack: [-24, 152], armFront: [34, 150] },
  cache2: { ...POSES.debout, lean: 4, head: 10, armBack: [-10, 30], armFront: [40, 148] },
  tempes: { ...POSES.debout, lean: 2, head: 4, armBack: [-52, 160], armFront: [52, 160] },
  leve: { ...POSES.debout, lean: -2, head: -6, armBack: [-14, 8], armFront: [168, 4] },
  pointe: { ...POSES.debout, lean: 3, head: 0, armBack: [-20, 14], armFront: [88, 4] },
  surpris: { ...POSES.debout, lean: -6, head: -6, armBack: [-30, 20], armFront: [60, 70] },
  panique: { ...POSES.debout, lean: -8, head: -6, armBack: [-150, 20], armFront: [160, -6] },
  regarde: { ...POSES.debout, lean: -4, head: -14, armBack: [-14, 8], armFront: [14, 8] },
  tient: { ...POSES.debout, lean: 2, head: 8, armBack: [-12, 8], armFront: [40, 62] },
  oreille: { ...POSES.debout, lean: 2, head: 4, armBack: [-14, 8], armFront: [24, 158] },
  rire: { ...POSES.debout, lean: -12, head: -16, armBack: [-40, 70], armFront: [36, 110] },
  rire2: { ...POSES.debout, lean: 16, head: 14, armBack: [-20, 60], armFront: [60, 90] },
  penche: { ...POSES.debout, lean: 16, head: 10, armBack: [30, 40], armFront: [76, 12] },
  micro: { ...POSES.debout, lean: 4, head: 2, armBack: [-14, 8], armFront: [74, 24] },
  pleure: { ...POSES.debout, lean: 14, head: 22, armBack: [-6, 150], armFront: [26, 150] },
  joues: { ...POSES.debout, lean: -4, head: -4, armBack: [-30, 150], armFront: [30, 150] },
} satisfies Record<string, Pose>;

// ——— Habillages communs ———

const Pop: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; dur?: number; rot?: number }> = ({ f, x, y, text, color = JAUNE, size = 64, dur = 42, rot = 0 }) => {
  if (f < 0 || f > dur) return null;
  const k = ressort(f, 320, 10);
  const yy = y - f * 1.0;
  return (
    <text x={x} y={yy} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={size * 0.16}
      paintOrder="stroke fill" opacity={lin(f, dur - 8, dur, 1, 0)} transform={`translate(${x} ${yy}) rotate(${rot}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-yy})`}>{text}</text>
  );
};
const Fixe: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; rot?: number; fin?: number }> = ({ f, x, y, text, color = JAUNE, size = 64, rot = 0, fin }) => {
  if (f < 0) return null;
  const k = ressort(f, 320, 11);
  const op = Math.min(1, f / 3) * (fin !== undefined ? lin(f, fin, fin + 5, 1, 0) : 1);
  if (op <= 0.01) return null;
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={size * 0.16}
      paintOrder="stroke fill" opacity={op} transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-y})`}>{text}</text>
  );
};
const TamponSvg: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; angle?: number }> = ({ f, x, y, text, color = ROUGE, size = 70, angle = -10 }) => {
  if (f < 0) return null;
  const s = ressort(f, 260, 11);
  const sc = interpolate(s, [0, 1], [2.4, 1]);
  const wd = text.length * size * 0.64 + size * 0.7;
  const h = size * 1.35;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${sc})`} opacity={Math.min(1, f / 3)}>
      <rect x={-wd / 2} y={-h / 2} width={wd} height={h} rx={size * 0.16} fill="rgba(13,13,18,0.88)" stroke={color} strokeWidth={size * 0.1} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

const FondSchema: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1E2A4E 0%, #121A34 60%, #0A0E1E 100%)" }}>
    <Svg>
      {Array.from({ length: 12 }).map((_, i) => <line key={`v${i}`} x1={i * 96} y1={0} x2={i * 96} y2={H} stroke="#2A3A66" strokeWidth={2} opacity={0.5} />)}
      {Array.from({ length: 21 }).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 96} x2={W} y2={i * 96} stroke="#2A3A66" strokeWidth={2} opacity={0.5} />)}
    </Svg>
  </AbsoluteFill>
);

// Bulle de parole (SVG), queue vers (qx, qy) relatif au centre.
const Bulle: React.FC<{ x: number; y: number; k: number; lignes: string[]; size?: number; qx?: number; qy?: number; fond?: string; couleur?: string; rot?: number }> = ({ x, y, k, lignes, size = 56, qx = -120, qy = 160, fond = CREME, couleur = "#1F2A44", rot = 0 }) => {
  if (k <= 0.01) return null;
  const lw = Math.max(...lignes.map((l) => l.length)) * size * 0.6 + size * 1.2;
  const lh = lignes.length * size * 1.15 + size * 0.9;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <path d={`M ${qx * 0.25 - 30} ${lh / 2 - 10} L ${qx} ${qy} L ${qx * 0.25 + 30} ${lh / 2 - 10} Z`} fill={fond} stroke={NOIR} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-lw / 2} y={-lh / 2} width={lw} height={lh} rx={size * 0.7} fill={fond} stroke={NOIR} strokeWidth={6} />
      <path d={`M ${qx * 0.25 - 26} ${lh / 2 - 4} L ${qx * 0.25 + 26} ${lh / 2 - 4}`} stroke={fond} strokeWidth={10} />
      {lignes.map((l, i) => (
        <text key={i} x={0} y={-lh / 2 + size * 0.45 + (i + 1) * size * 1.08} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={couleur}>{l}</text>
      ))}
    </g>
  );
};

// Bulle de pensée nuageuse ; (tx, ty) = tête du personnage, relatif au centre.
const BullePensee: React.FC<{ x: number; y: number; k: number; lw: number; lh: number; tx?: number; ty?: number; children?: React.ReactNode }> = ({ x, y, k, lw, lh, tx = -120, ty = 260, children }) => {
  if (k <= 0.01) return null;
  const bosses = 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {[0.35, 0.6, 0.82].map((t, i) => <circle key={i} cx={tx * (1 - t)} cy={ty * (1 - t) + (lh / 2) * t} r={12 + i * 9} fill={CREME} stroke={NOIR} strokeWidth={5} />)}
      {Array.from({ length: bosses }).map((_, i) => {
        const a = (i / bosses) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * lw * 0.5} cy={Math.sin(a) * lh * 0.5} r={70} fill={CREME} stroke={NOIR} strokeWidth={6} />;
      })}
      <ellipse rx={lw * 0.52} ry={lh * 0.52} fill={CREME} />
      {children}
    </g>
  );
};

// Petit portrait rond.
const Avatar: React.FC<{ id: string; look: Look; expr: Expression; r: number; fond?: string; f?: number }> = ({ id, look, expr, r, fond = "#2E3A58", f = 0 }) => {
  const sc = r / 150;
  return (
    <g>
      <defs>
        <clipPath id={`av-${id}`}>
          <circle r={r} />
        </clipPath>
      </defs>
      <circle r={r} fill={fond} />
      <g clipPath={`url(#av-${id})`}>
        <Stickman x={0} y={-r * 0.12 + 516 * sc} scale={sc} pose={{ ...P.debout, head: Math.sin(f / 12) * 3 }} expr={expr} outfit={look.outfit} rims={look.rims}
          tete={look.tete} cheveux={look.cheveux} shadow={false} />
      </g>
      <circle r={r} fill="none" stroke={NOIR} strokeWidth={6} />
    </g>
  );
};

// Téléphone (écran en coordonnées locales, centre en 0,0 ; 280 × 544).
const Tel: React.FC<{ x: number; y: number; s: number; rot?: number; children?: React.ReactNode; ecran?: string }> = ({ x, y, s, rot = 0, children, ecran = "#0F1A22" }) => {
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-162} y={-298} width={324} height={596} rx={44} fill="#000" opacity={0.4} transform="translate(14 18)" />
      <rect x={-162} y={-298} width={324} height={596} rx={44} fill="#101016" stroke="#4A4A5A" strokeWidth={6} />
      <rect x={-140} y={-272} width={280} height={544} rx={28} fill={ecran} />
      <rect x={-40} y={-262} width={80} height={16} rx={8} fill="#101016" />
      {children}
    </g>
  );
};

// ——— Le souvenir : filtre sépia, pellicule, rayon de projecteur ———

const SEPIA_ID = "sepiaHonte";
const SepiaDefs: React.FC = () => (
  <defs>
    <filter id={SEPIA_ID} colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.393 0.769 0.189 0 0  0.349 0.686 0.168 0 0  0.272 0.534 0.131 0 0  0 0 0 1 0" />
    </filter>
  </defs>
);

// Vignette de pellicule qui rejoue la scène (centre x, y ; 320 × 240 à l'échelle 1).
const MiniSouvenir: React.FC<{ f: number; x: number; y: number; s: number; k: number; rot?: number; id?: number }> = ({ f, x, y, s, k, rot = 0, id = 0 }) => {
  if (k <= 0.01) return null;
  const flick = 0.88 + 0.12 * random(`fl${id}-${Math.floor(f / 2)}`);
  const main = (Math.floor(f / 8) + id) % 2 === 0;
  const kid: Pose = main ? P.leve : { ...P.leve, armFront: [150, 20] };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * k})`} opacity={Math.min(1, k * 1.5)}>
      <rect x={-166} y={-126} width={332} height={252} rx={12} fill="#16120E" />
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i}>
          <rect x={-150 + i * 40} y={-119} width={20} height={14} rx={3} fill="#E9DCC0" />
          <rect x={-150 + i * 40} y={105} width={20} height={14} rx={3} fill="#E9DCC0" />
        </g>
      ))}
      <g filter={`url(#${SEPIA_ID})`} opacity={flick}>
        <rect x={-150} y={-96} width={300} height={192} fill="#D9C9A6" />
        <rect x={10} y={-86} width={128} height={74} fill="#2E4A3A" stroke="#6A4A2A" strokeWidth={6} />
        <text x={74} y={-40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#E8E8E0">3×4=?</text>
        <rect x={-150} y={58} width={300} height={38} fill="#8A6A4A" />
        <Stickman x={-76} y={92} scale={0.25} pose={kid} expr={ENFANT} outfit="sweat" rims={[]} shadow={false} />
        <Stickman x={96} y={92} scale={0.26} facing={-1} pose={P.surpris} expr={E.choc} outfit="gilet" rims={[]} shadow={false} cheveux={PROF.cheveux} />
      </g>
      <g transform="translate(-30 -66) rotate(-6)">
        <rect x={-74} y={-24} width={148} height={46} rx={20} fill={CREME} stroke={NOIR} strokeWidth={4} />
        <text x={0} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#7A3A22">MAMAN !</text>
      </g>
    </g>
  );
};

// Rayon de projecteur, d'un point à un autre (k = 0 → 1 : le rayon s'allonge).
const Rayon: React.FC<{ f: number; x1: number; y1: number; x2: number; y2: number; k: number; w1?: number; w2?: number }> = ({ f, x1, y1, x2, y2, k, w1 = 14, w2 = 150 }) => {
  if (k <= 0.01) return null;
  const ex = x1 + (x2 - x1) * k;
  const ey = y1 + (y2 - y1) * k;
  const l = Math.hypot(ex - x1, ey - y1) || 1;
  const nx = -(ey - y1) / l;
  const ny = (ex - x1) / l;
  const ww = w1 + (w2 - w1) * k;
  const op = 0.26 + 0.07 * Math.sin(f / 2.3 + x2);
  return (
    <g style={{ filter: "blur(3px)" }}>
      <path d={`M ${x1 + nx * w1 / 2} ${y1 + ny * w1 / 2} L ${ex + nx * ww / 2} ${ey + ny * ww / 2} L ${ex - nx * ww / 2} ${ey - ny * ww / 2} L ${x1 - nx * w1 / 2} ${y1 - ny * w1 / 2} Z`}
        fill={SEPIA} opacity={op} />
      <path d={`M ${x1} ${y1} L ${ex} ${ey}`} stroke="#FFF1D0" strokeWidth={4} opacity={0.5} />
    </g>
  );
};

// ——— La rame de métro (ouverture et fin : même cadrage) ———

const SOL = 1600;
const RAME_TOI = { x: 540, y: SOL + 20, scale: 1.0 };
// Passagers : x, y, échelle, sens, look.
const RAME = [
  { x: 150, y: SOL - 40, scale: 0.8, facing: 1 as const, look: PASSAGERS[0] },
  { x: 330, y: SOL - 70, scale: 0.7, facing: 1 as const, look: PASSAGERS[1] },
  { x: 760, y: SOL - 70, scale: 0.72, facing: -1 as const, look: PASSAGERS[2] },
  { x: 945, y: SOL - 30, scale: 0.86, facing: -1 as const, look: COSTUME },
];
const BarreVerticale: React.FC = () => (
  <g>
    <rect x={690} y={430} width={26} height={SOL - 400} rx={13} fill="#C8D0DE" />
    <rect x={696} y={430} width={8} height={SOL - 400} rx={4} fill="#F4F6FF" opacity={0.6} />
  </g>
);

// h = 0 (rame calme) → 1 (toute la rame revit ta honte).
const Rame: React.FC<{ f: number; o: number; h: number; exprToi: Expression; poseToi: Pose }> = ({ f, o, h, exprToi, poseToi }) => {
  const toi: Place = { ...RAME_TOI, facing: 1, pose: withLean(poseToi, breathe(f, 0.6)) };
  const tt = tete(toi);
  const places = RAME.map((r, i) => {
  const hi = lin(h, i * 0.12, i * 0.12 + 0.55);
    const calme: Pose = i % 2 ? P.tient : P.debout;
    const honte: Pose = i % 2 ? P.cache2 : P.cache;
    return { r, hi, p: { x: r.x, y: r.y, scale: r.scale, facing: r.facing, pose: withLean(mixPose(calme, honte, hi), breathe(f + i * 20, 0.7)) } as Place };
  });
  return (
    <>
      <Metro defile={(o + f) * 16} blur={12} />
      <Svg>
        <SepiaDefs />
        {places.map(({ r, hi, p }, i) => (
          <Perso key={i} p={p} look={r.look} expr={hi > 0.4 ? (i === 2 ? { ...E.douleur, fx: { joues: true } } : HONTE) : { ...RIEN, look: { x: 0, y: 0.8 } }} blink={blinkAt(f, i + 3)}
            held={i % 2 && hi < 0.5 ? <Telephone /> : undefined} />
        ))}
        <BarreVerticale />
        {places.map(({ hi, p }, i) => {
          const ht = tete(p);
          return <Rayon key={`r${i}`} f={f} x1={tt.x} y1={tt.y - R * 0.6} x2={ht.x} y2={ht.y - R * p.scale - 120 * p.scale} k={lin(hi, 0, 0.5)} w2={110} />;
        })}
        <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 2)} />
        {places.map(({ hi, p }, i) => {
          const ht = tete(p);
          return <MiniSouvenir key={`m${i}`} id={i} f={f} x={ht.x} y={ht.y - R * p.scale - 150 * p.scale} s={0.62 * p.scale + 0.12} k={ressort(hi * 30 - 12, 260, 12)} rot={(i % 2 ? 4 : -4)} />;
        })}
        {h > 0.05 && <circle cx={tt.x} cy={tt.y - R * 0.6} r={26 + 6 * Math.sin(f / 2)} fill={SEPIA} opacity={0.55 * Math.min(1, h * 2)} style={{ filter: "blur(10px)" }} />}
      </Svg>
    </>
  );
};

// ——— Ouverture : toute la rame meurt de honte, à cause de toi ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tCause = w(p, "s01", "cause");
  const tToi = w(p, "s01", "toi");
  const tRep = w(p, "s02", "repenser");
  const tHonte = w(p, "s02", "honte");
  const pose = poseAt(f, FPS, [[0, P.cache2], [tToi, P.surpris], [tHonte, P.tempes]], 200);
  const expr = exprAt(f, [[0, HONTE], [tToi, { ...E.panique, look: { x: 0, y: 0 } }], [tRep, { ...E.gene, look: { x: 0.4, y: -1 } }], [tHonte, { ...E.panique }]]);
  const toiPlace: Place = { ...RAME_TOI, facing: 1, pose };
  const tt = tete(toiPlace);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.07} origin="50% 58%">
        <Rame f={f} o={o} h={1} exprToi={expr} poseToi={pose} />
        <Svg>
          {f >= tCause && f < tHonte + 40 && (
            <g transform={`translate(${tt.x} ${tt.y - 150}) scale(${ressort(f - tCause, 300, 12)})`}>
              <path d="M 0 -90 L 0 0" stroke={JAUNE} strokeWidth={18} strokeLinecap="round" />
              <path d="M 0 0 L -26 -30 M 0 0 L 26 -30" stroke={JAUNE} strokeWidth={18} strokeLinecap="round" />
              <text x={0} y={-112} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72} fill={JAUNE} stroke={NOIR} strokeWidth={11} paintOrder="stroke fill">TOI</text>
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Fin : le lendemain, dans le métro… tu y repenses (même cadrage que l'ouverture) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tRep = w(p, "s17", "repenses");
  const debut = Math.min(tRep, d - 26);
  const h = lin(f, debut, d - 4);
  const pose = poseAt(f, FPS, [[0, P.tient], [debut, P.cache2]], 160);
  const expr = exprAt(f, [[0, { ...RIEN, mouth: "sourire" }], [debut - 10, { ...E.inquiet, look: { x: 0.3, y: -1 } }], [debut + 4, HONTE]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.07} to={1.0} origin="50% 58%">
        <Rame f={f} o={o} h={h} exprToi={expr} poseToi={pose} />
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La règle : tu y repenses → tous ceux qui t'entourent la revivent ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tRep = w(p, "s03", "repenses");
  const tTous = w(p, "s03", "tous");
  const tEnt = w(p, "s03", "tentourent");
  const tRev = w(p, "s03", "revivent");
  const tAvec = w(p, "s03", "avec");
  const toi: Place = { x: 200, y: 1880, scale: 0.86, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.regarde], [tRep, P.tempes], [tRev, P.surpris]]), breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, { ...E.concentre }], [tRev, { ...E.ebahi, look: { x: 1, y: -0.4 } }], [tAvec + 6, HONTE]]);
  const tt = tete(toi);
  const autres = [
    { x: 500, y: 1200, look: PASSAGERS[0] },
    { x: 665, y: 1200, look: PASSAGERS[1] },
    { x: 830, y: 1200, look: COSTUME },
    { x: 990, y: 1200, look: PASSAGERS[2] },
  ];
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%">
        <Svg>
          <SepiaDefs />
          <Fixe f={f - tRep} x={300} y={560} text="TU Y REPENSES" size={62} color={CREME} rot={-3} />
          {f >= tRep && <circle cx={tt.x} cy={tt.y - 40} r={60 + 10 * Math.sin(f / 3)} fill={SEPIA} opacity={0.35} style={{ filter: "blur(18px)" }} />}
          {autres.map((a, i) => {
            const k = ressort(f - tTous - i * 3, 240, 12);
            const pl: Place = { x: a.x, y: a.y, scale: 0.58, facing: -1, pose: withLean(f >= tRev + i * 3 ? P.cache : P.debout, breathe(f + i * 10, 0.6)) };
            const ht = tete(pl);
            const kr = lin(f, tEnt + i * 3, tEnt + i * 3 + 12);
            return (
              <g key={i}>
                <Rayon f={f} x1={tt.x + 30} y1={tt.y - 50} x2={ht.x} y2={ht.y - 140 - (i % 2) * 40} k={kr} w2={90} />
                <g opacity={Math.min(1, k * 1.5)}>
                  <Perso p={{ ...pl, scale: 0.58 * k + 0.001 }} look={a.look} expr={f >= tRev + i * 3 ? HONTE : RIEN} blink={blinkAt(f, i)} />
                </g>
                <MiniSouvenir f={f} id={i} x={ht.x} y={ht.y - 140 - (i % 2) * 40} s={0.46} k={ressort(f - tRev - i * 4, 260, 12)} rot={i % 2 ? 4 : -4} />
              </g>
            );
          })}
          <Fixe f={f - tRev} x={700} y={1640} text="ILS LA REVIVENT" size={66} color={ROUGE} rot={-2} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 1)} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le souvenir : en sixième, tu appelles ta prof « Maman » (sépia) ———

const ClasseSepia: React.FC = () => (
  <AbsoluteFill>
    <Svg>
      <rect width={W} height={H} fill="#C9B48E" />
      <rect y={1560} width={W} height={H - 1560} fill="#8A6A4A" />
      <rect x={0} y={1550} width={W} height={14} fill="#6A4A30" />
      {/* tableau */}
      <rect x={470} y={560} width={580} height={380} fill="#2E4A3A" stroke="#6A4A2A" strokeWidth={18} />
      <text x={760} y={680} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={64} fill="#E8E8E0" opacity={0.9}>3 × 4 = ?</text>
      <text x={530} y={620} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#E8E8E0" opacity={0.7}>6ᵉ B</text>
      <path d="M 560 820 Q 700 780 860 830" stroke="#E8E8E0" strokeWidth={6} fill="none" opacity={0.5} />
      {/* fenêtre */}
      <rect x={40} y={560} width={300} height={420} fill="#E8DCC0" stroke="#6A4A2A" strokeWidth={14} />
      <line x1={190} y1={560} x2={190} y2={980} stroke="#6A4A2A" strokeWidth={10} />
      <line x1={40} y1={770} x2={340} y2={770} stroke="#6A4A2A" strokeWidth={10} />
      {/* frise et horloge */}
      <circle cx={400} cy={500} r={0} fill="none" />
      {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={30 + i * 116} y={470} width={90} height={56} rx={6} fill={i % 2 ? "#B8986A" : "#A8885A"} />)}
    </Svg>
  </AbsoluteFill>
);
const Pupitre: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={0} width={340} height={26} rx={6} fill="#7A5232" stroke="#4A3020" strokeWidth={5} />
    <rect x={-150} y={26} width={300} height={150} fill="#6A4A2C" />
    <rect x={-160} y={176} width={20} height={150} fill="#3A2A1A" />
    <rect x={140} y={176} width={20} height={150} fill="#3A2A1A" />
    <rect x={-60} y={-12} width={110} height={14} rx={3} fill="#F4F0E4" transform="rotate(-4)" />
  </g>
);

export const Souvenir: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSix = w(p, "s04", "sixieme");
  const tLeve = w(p, "s04", "leve");
  const tProf = w(p, "s04", "prof");
  const tR = p.s.r1 ?? 60;
  const tDev = w(p, "s05", "devant");
  const tRires = w(p, "s05", "fous");
  const tSur = w(p, "s05", "surnom");
  const tAns = w(p, "s05", "ans");
  const kid: Place = { x: 300, y: 1560, scale: 0.72, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tLeve, P.leve], [tDev, P.surpris], [tRires + 6, P.cache]], 200), breathe(f, 0.6)) };
  const exprK = exprAt(f, [[0, { ...E.concentre, look: { x: 1, y: -0.4 } }], [tLeve, ENFANT], [tR, parle(f, tR, tR + 14, { ...ENFANT, mouth: "cri" })], [tR + 14, ENFANT], [tDev, { ...E.panique }], [tRires + 6, { ...E.gene, fx: { sueur: true, joues: true } }]]);
  const prof: Place = { x: 840, y: 1660, scale: 0.92, facing: -1, pose: withLean(poseAt(f, FPS, [[0, { ...P.pointe, armFront: [150, 10] }], [tProf, P.regarde], [tR + 6, P.surpris]]), breathe(f + 20, 0.6)) };
  const exprP = exprAt(f, [[0, { ...E.neutre, look: { x: 1, y: -0.5 } }], [tProf, { ...E.neutre, look: { x: -1, y: 0.2 } }], [tR + 6, E.ebahi], [tRires, { ...E.fouRire }]]);
  const eleves = [
    { x: 110, y: 1820, s: 0.6 },
    { x: 560, y: 1820, s: 0.6 },
  ];
  const kt = tete(kid);
  const kB = ressort(f - tR, 300, 10);
  const shake = f >= tR && f < tR + 10 ? 14 * (1 - (f - tR) / 10) : 0;
  const flick = 0.92 + 0.08 * random(`sv${Math.floor(f / 2)}`);
  // post-it « LE FILS DE LA PROF » collé dans le dos
  const kPost = ressort(f - tSur, 320, 11);
  const dos = jointWorld(kid, "shoulder");
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `sepia(0.85) contrast(1.05) brightness(${flick})` }}>
        <Camera f={f} d={d} from={1.0} to={1.08} origin="40% 60%" shake={shake}>
          <ClasseSepia />
          <Svg>
            <Perso p={prof} look={PROF} expr={exprP} blink={blinkAt(f, 4)} />
            <Perso p={kid} look={TOI} expr={exprK} blink={blinkAt(f, 1)} />
            <Pupitre x={300} y={1310} s={0.9} />
            {kPost > 0.01 && (
              <g transform={`translate(${dos.x - 62} ${dos.y + 70}) rotate(-8) scale(${1.6 - 0.6 * kPost})`} opacity={Math.min(1, kPost * 2)}>
                <rect x={-80} y={-70} width={160} height={150} fill="#F5E27A" stroke="#B8A040" strokeWidth={4} />
                {["LE FILS", "DE LA", "PROF"].map((t, i) => <text key={i} x={0} y={-24 + i * 44} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#3A2A1A">{t}</text>)}
              </g>
            )}
            {eleves.map((e, i) => {
              const pl: Place = { x: e.x, y: e.y, scale: e.s, facing: i ? -1 : 1, pose: withLean(f >= tRires + i * 3 ? (i ? P.rire2 : P.rire) : P.debout, breathe(f + i * 30, 0.6) + (f >= tRires ? Math.sin(f / 2.2 + i) * 4 : 0)) };
              return (
                <g key={i}>
                  <Perso p={pl} look={PASSAGERS[i + 1]} expr={f >= tRires + i * 3 ? E.fouRire : { ...E.neutre, look: { x: i ? -1 : 1, y: -0.5 } }} blink={blinkAt(f, i + 6)} />
                  <Pupitre x={e.x} y={e.y - 200} s={0.62} />
                </g>
              );
            })}
            <Bulle x={kt.x + 140} y={kt.y - 330} k={kB * lin(f, tRires - 4, tRires + 4, 1, 0)} lignes={["MAMAN !"]} size={96} qx={-90} qy={190} couleur="#7A3A22" rot={-4} />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Pop key={i} f={f - tRires - i * 4} x={120 + ((i * 337) % 860)} y={1020 + ((i * 211) % 380)} text={i % 2 ? "HA HA !" : "MDR"} size={60} color={CREME} dur={36} rot={i % 2 ? 8 : -8} />
            ))}
            <Fixe f={f - tAns} x={720} y={1060} text="3 ANS" size={110} color={CREME} rot={-6} />
          </Svg>
        </Camera>
      </AbsoluteFill>
      {/* grain et vignettage de film */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(40,20,0,0.6) 100%)" }} />
      <Svg>
        {Array.from({ length: 30 }).map((_, i) => (
          <circle key={i} cx={random(`g${i}-${Math.floor(f / 2)}`) * W} cy={430 + random(`h${i}-${Math.floor(f / 2)}`) * (H - 430)} r={1.5 + random(`r${i}`) * 2.5} fill="#2A1A0A" opacity={0.35} />
        ))}
        {random(`ray${Math.floor(f / 5)}`) > 0.5 && <line x1={200 + random(`rx${Math.floor(f / 5)}`) * 700} y1={430} x2={200 + random(`rx${Math.floor(f / 5)}`) * 700} y2={H} stroke="#3A2A1A" strokeWidth={2} opacity={0.25} />}
        <g transform="translate(70 500)">
          <rect x={0} y={-38} width={330} height={60} rx={10} fill="rgba(30,20,10,0.75)" />
          <circle cx={30} cy={-8} r={11} fill={ROUGE} opacity={Math.floor(f / 12) % 2 ? 1 : 0.3} />
          <text x={54} y={6} fontFamily={FONT} fontWeight={900} fontSize={38} fill={CREME}>SOUVENIR · 12 ANS</text>
        </g>
        <Fixe f={f - tSix} x={880} y={500} text="6ᵉ" size={80} color={CREME} rot={6} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— Carte : affiche de cinéma lumineuse (SÉANCE N°1, 2, 3) ———

const FondCinema: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #3A1A24 0%, #1E0C14 60%, #0C0508 100%)" }} />
    <Svg>
      {[0, 1].map((c) => (
        <g key={c} transform={c ? `translate(${W} 0) scale(-1 1)` : undefined}>
          <rect x={0} y={0} width={150} height={H} fill="#6A1420" />
          {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={i * 25} y={0} width={12} height={H} fill="#4A0C16" opacity={0.7} />)}
          <path d={`M 150 0 Q 190 ${H * 0.4} 150 ${H}`} fill="#7A1A28" />
        </g>
      ))}
      <rect x={0} y={1760} width={W} height={160} fill="#14080C" />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${20 + i * 120} 1920 Q ${80 + i * 120} 1800 ${140 + i * 120} 1920`} fill="#22101A" />)}
    </Svg>
  </AbsoluteFill>
);

export const CarteAffiche: React.FC<PlanProps & { n: number; sujet: string; mot: string; couleur: string; idc: string; spect: string; tampon: string; tamponC: string }> = (p) => {
  const { f, d, n, sujet, mot, couleur, idc, spect, tampon, tamponC } = p;
  const kB = ressort(f + 2, 170, 11);
  const tSujet = Math.min(Math.max(w(p, idc, mot, 0) - 2, 8), d - 26);
  const kS = ressort(f - tSujet, 260, 11);
  const tSp = Math.min(tSujet + 7, d - 20);
  const kQ = ressort(f - tSp, 260, 12);
  const tFin = Math.min(tSujet + 14, d - 12);
  const X = 540;
  const TOP = 470;
  const LW = 640;
  const LH = 880;
  const balance = Math.sin(f / 7) * 3 * (1 - lin(f, 0, 40));
  const ws = sujet.length * 40 + 100;
  const bulbes: { x: number; y: number }[] = [];
  for (let i = 0; i <= 10; i++) bulbes.push({ x: -LW / 2 + (i * LW) / 10, y: 0 }, { x: -LW / 2 + (i * LW) / 10, y: LH });
  for (let i = 1; i < 14; i++) bulbes.push({ x: -LW / 2, y: (i * LH) / 14 }, { x: LW / 2, y: (i * LH) / 14 });
  return (
    <AbsoluteFill>
      <FondCinema />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%" shake={f >= 4 && f < 10 ? 10 * (1 - (f - 4) / 6) : 0}>
        <Svg>
          <SepiaDefs />
          <g transform={`translate(${X} ${TOP - (1 - kB) * 1500}) rotate(${balance})`}>
            {/* suspentes */}
            <line x1={-LW / 2 + 60} y1={-400} x2={-LW / 2 + 60} y2={0} stroke="#888" strokeWidth={4} />
            <line x1={LW / 2 - 60} y1={-400} x2={LW / 2 - 60} y2={0} stroke="#888" strokeWidth={4} />
            <rect x={-LW / 2 - 30} y={-30} width={LW + 60} height={LH + 60} rx={18} fill="#000" opacity={0.4} transform="translate(16 20)" />
            <rect x={-LW / 2 - 30} y={-30} width={LW + 60} height={LH + 60} rx={18} fill="#2A2228" stroke="#C8A040" strokeWidth={8} />
            <defs>
              <linearGradient id={`aff${n}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1C2448" />
                <stop offset="1" stopColor="#3A1A40" />
              </linearGradient>
            </defs>
            <rect x={-LW / 2} y={0} width={LW} height={LH} fill={`url(#aff${n})`} />
            {/* projecteur de fond */}
            <path d={`M 0 140 L -260 ${LH} L 260 ${LH} Z`} fill={SEPIA} opacity={0.08} />
            <text x={0} y={92} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={CREME} letterSpacing={4}>SÉANCE N°{n}</text>
            <line x1={-200} y1={120} x2={200} y2={120} stroke="#C8A040" strokeWidth={4} />
            {/* image du film : toi à 12 ans, main levée */}
            <g transform="translate(0 330)">
              <circle r={170} fill="#D9C9A6" filter={`url(#${SEPIA_ID})`} />
              <g filter={`url(#${SEPIA_ID})`}>
                <defs>
                  <clipPath id={`affc${n}`}><circle r={170} /></clipPath>
                </defs>
                <g clipPath={`url(#affc${n})`}>
                  <rect x={-170} y={-170} width={340} height={340} fill="#D9C9A6" />
                  <rect x={10} y={-120} width={150} height={100} fill="#2E4A3A" />
                  <Stickman x={-10} y={230} scale={0.5} pose={{ ...P.leve, armFront: [168 - 10 * Math.max(0, Math.sin(f / 5)), 4] }} expr={ENFANT} outfit="sweat" rims={[]} shadow={false} />
                </g>
              </g>
              <circle r={170} fill="none" stroke="#C8A040" strokeWidth={8} />
            </g>
            <text x={0} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill={JAUNE} stroke={NOIR} strokeWidth={13} paintOrder="stroke fill"
              style={{ filter: `drop-shadow(0 0 14px ${JAUNE}88)` }}>« MAMAN ! »</text>
            {kS > 0.01 && (
              <g transform={`translate(0 718) scale(${kS}) rotate(-3)`}>
                <rect x={-ws / 2} y={-48} width={ws} height={96} rx={48} fill={couleur} stroke={NOIR} strokeWidth={8} />
                <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#FFFFFF" stroke={NOIR} strokeWidth={9} paintOrder="stroke fill">{sujet}</text>
              </g>
            )}
            {kQ > 0.01 && (
              <g transform={`translate(0 830) scale(${kQ})`} opacity={Math.min(1, kQ * 1.5)}>
                <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill="#C8C8D8">SPECTATEURS : <tspan fill={JAUNE} fontWeight={900}>{spect}</tspan></text>
              </g>
            )}
            {/* ampoules qui défilent */}
            {bulbes.map((b, i) => {
              const on = (i + Math.floor(f / 3)) % 3 === 0;
              return <circle key={i} cx={b.x} cy={b.y} r={11} fill={on ? "#FFF1B8" : "#C8A040"} style={on ? { filter: "drop-shadow(0 0 8px #FFE080)" } : undefined} />;
            })}
          </g>
          <TamponSvg f={f - tFin} x={X + 30} y={TOP + 420} text={tampon} size={96} angle={-12} color={tamponC} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Séance 1 : le métro revit la scène, la rame se vide ———

export const MetroPlan: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tQua = w(p, "s06", "quarante");
  const tRev = w(p, "s06", "revivent");
  const tRoug = w(p, "s07", "rougissent");
  const tGri = w(p, "s07", "grimacent");
  const tCost = w(p, "s07", "costume");
  const tR = p.s.r2 ?? 100;
  const tRfin = p.s.s08 ?? tR + 40;
  const tStation = w(p, "s08", "station");
  const tVide = w(p, "s08", "vide");
  const tCond = w(p, "s08", "conducteur");
  // le train freine à « station », les passagers sortent à « vide »
  const defile = f < tStation ? (o + f) * 16 : (o + tStation) * 16 + (f - tStation) * 8 * Math.max(0, 1 - (f - tStation) / 40);
  const toi: Place = { x: 230, y: SOL + 20, scale: 0.92, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tRev, P.cache2], [tVide + 6, P.pleure]]), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, { ...E.inquiet, look: { x: 1, y: 0 } }], [tRev, HONTE], [tR, { ...E.gene, look: { x: 1, y: 0 } }], [tVide + 6, E.sanglots]]);
  const tt = tete(toi);
  const pass = [
    { x: 470, y: SOL - 60, scale: 0.72, look: PASSAGERS[0] },
    { x: 620, y: SOL - 30, scale: 0.8, look: PASSAGERS[1] },
    { x: 780, y: SOL - 50, scale: 0.76, look: PASSAGERS[2] },
    { x: 930, y: SOL - 10, scale: 0.9, look: COSTUME },
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="40% 60%">
        <Metro defile={defile} blur={12} />
        <Svg>
          <SepiaDefs />
          {pass.map((q, i) => {
            const sort = tVide - 10 + i * 5;
            const marche = f >= sort;
            const dx = marche ? (f - sort) * 22 : 0;
            const rev = f >= tRev + i * 4;
            const pose = marche ? walkPose(f + i * 7) : rev ? (i === 3 && f >= tCost - 4 && f < tRfin ? { ...P.cache2, lean: -6, head: -10 } : i % 2 ? P.cache2 : P.cache) : P.tient;
            const exprQ = marche ? HONTE : i === 3 && f >= tR && f < tRfin
              ? parle(f, tR, tRfin - 4, { ...E.douleur, mouth: "ovale", fx: { joues: true } })
              : f >= tGri && i % 2 === 1 ? { ...E.douleur, fx: { joues: true } } : f >= tRoug ? HONTE : rev ? { ...E.choc, look: { x: -1, y: 0 } } : { ...RIEN, look: { x: -0.4, y: 0.7 } };
            return (
              <Perso key={i} p={{ x: q.x + dx, y: q.y, scale: q.scale, facing: marche ? 1 : -1, pose: withLean(pose, breathe(f + i * 20, 0.7)) }} look={q.look} expr={exprQ} blink={blinkAt(f, i + 2)}
                held={!rev ? <Telephone /> : undefined} />
            );
          })}
          <BarreVerticale />
          {pass.map((q, i) => {
            const sort = tVide - 10 + i * 5;
            const dx = f >= sort ? (f - sort) * 22 : 0;
            const pl: Place = { x: q.x + dx, y: q.y, scale: q.scale, facing: -1, pose: P.cache };
            const ht = tete(pl);
            const k = f < sort ? lin(f, tRev + i * 4, tRev + i * 4 + 10) : lin(f, sort, sort + 8, 1, 0);
            return (
              <g key={`m${i}`}>
                <Rayon f={f} x1={tt.x + 20} y1={tt.y - 60} x2={ht.x} y2={ht.y - 150 * q.scale} k={k} w2={100} />
                <MiniSouvenir f={f} id={i} x={ht.x} y={ht.y - 170 * q.scale - (i % 2 ? 60 : 0)} s={0.56 * q.scale + 0.1} k={k > 0 ? ressort(f - tRev - i * 4, 260, 12) * Math.min(1, k * 3) : 0} rot={i % 2 ? 4 : -4} />
              </g>
            );
          })}
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
          <Bulle x={760} y={700} k={f < tRfin ? ressort(f - tR, 280, 12) : lin(f, tRfin, tRfin + 6, 1, 0)} lignes={["OH NON…", "PAS « MAMAN »…"]} size={54} qx={140} qy={190} />
          {f >= tStation && f < tVide + 30 && (
            <g transform={`translate(540 640) scale(${ressort(f - tStation, 260, 12)})`}>
              <rect x={-300} y={-60} width={600} height={110} rx={20} fill="#1A3A6A" stroke={CREME} strokeWidth={6} />
              <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={CREME}>STATION SUIVANTE</text>
            </g>
          )}
          {f >= tCond - 8 && (
            <Perso p={{ x: 180 + (f - tCond + 8) * 13, y: SOL - 20, scale: 0.84, facing: 1, pose: walkPose(f, 0.4) }} look={CONDUCTEUR} expr={HONTE} blink={blinkAt(f, 9)} />
          )}
          <Pop f={f - tCond} x={560} y={900} text="MÊME LE CONDUCTEUR" size={62} color={JAUNE} dur={50} rot={-3} />
        </Svg>
      </Camera>
      <Svg>
        <Fixe f={f - tQua} x={540} y={560} text="40 INCONNUS" size={76} color={JAUNE} rot={-3} fin={tRoug - tQua} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— Interdiction d'y penser… et tu ne penses plus qu'à ça ———

export const Interdit: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tInt = w(p, "s09", "tinterdis");
  const tSurt = w(p, "s09", "surtout");
  const tProf = w(p, "s09", "prof");
  const tEvid = p.s.s10 ?? d - 50;
  const tCa = w(p, "s10", "ca");
  const kSign = ressort(f - tInt + 4, 220, 12);
  const kOut = lin(f, tEvid, tEvid + 8);
  const kB = ressort(f - tEvid - 4, 220, 12);
  const toi: Place = { x: 250, y: 1950, scale: 0.78, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tSurt, P.tempes], [tCa, P.panique]]), breathe(f, 0.6) + (f >= tSurt && f < tEvid ? Math.sin(f / 1.6) * 1.5 : 0)) };
  const expr = exprAt(f, [[0, { ...E.concentre }], [tSurt, { ...E.concentre, eyes: "croix", mouth: "grimace" }], [tEvid, { ...E.inquiet, look: { x: 1, y: -1 } }], [tCa, E.panique]]);
  // portraits de la prof qui envahissent la pensée
  const vignettes = Array.from({ length: 7 }, (_, i) => ({ x: i < 4 ? -255 + i * 170 : -170 + (i - 4) * 170, y: i < 4 ? -150 : 20, t: tEvid + 8 + i * 3 }));
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 50%" shake={f >= tCa && f < tCa + 12 ? 12 : 0}>
        <Svg>
          {kSign > 0.01 && kOut < 1 && (
            <g transform={`translate(540 900) scale(${kSign * (1 - kOut)}) rotate(${-4 + kOut * 40})`}>
              <Avatar id="prof-int" look={PROF} expr={E.neutre} r={230} fond="#4A5878" f={f} />
              <circle r={250} fill="none" stroke={ROUGE} strokeWidth={46} />
              <path d="M -176 -176 L 176 176" stroke={ROUGE} strokeWidth={46} />
              <g transform="translate(0 330)">
                <rect x={-330} y={-56} width={660} height={100} rx={18} fill={ROUGE} stroke={NOIR} strokeWidth={6} />
                <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill="#FFFFFF">PENSER À LA PROF</text>
              </g>
            </g>
          )}
          <Pop f={f - tProf} x={820} y={560} text="INTERDIT !" size={72} color={ROUGE} dur={40} rot={6} />
          <BullePensee x={560} y={930} k={kB} lw={660} lh={540} tx={-300} ty={500}>
            {vignettes.map((v, i) => {
              const k = ressort(f - v.t, 300, 11);
              return k > 0.01 ? (
                <g key={i} transform={`translate(${v.x} ${v.y}) scale(${k}) rotate(${(i % 3 - 1) * 8})`}>
                  <Avatar id={`pv${i}`} look={PROF} expr={i % 2 ? E.joie : PARLE} r={64} fond="#C9B48E" f={f + i * 5} />
                </g>
              ) : null;
            })}
            {["MAMAN", "MAMAN !", "MAMAN ?"].map((t, i) => (
              <Fixe key={i} f={f - tCa - i * 5} x={-215 + i * 215} y={175 + (i % 2) * 50} text={t} size={46} color="#7A3A22" rot={(i - 1) * 8} />
            ))}
          </BullePensee>
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 3)} />
        </Svg>
      </Camera>
      <Flash f={f - tCa} dur={5} />
    </AbsoluteFill>
  );
};

// ——— Séance 2 : ton premier rendez-vous ———

export const Resto: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tFace = w(p, "s11", "face");
  const tRev = w(p, "s11", "revit");
  const tEtouf = w(p, "s12", "setouffe");
  const tPuis = w(p, "s12", "puis");
  const tCoupe = w(p, "s12", "coupe");
  const tViande = w(p, "s12", "viande");
  const tMorc = w(p, "s12", "morceaux");
  const Y = 1740;
  const toi: Place = { x: 250, y: Y, scale: 0.95, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tRev, P.cache2], [tCoupe, P.joues]]), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, { ...E.joie, look: { x: 1, y: 0 } }], [tRev - 4, { ...E.inquiet, look: { x: 1, y: 0 } }], [tRev + 6, HONTE], [tCoupe, { ...E.gene, look: { x: 0.6, y: 1 }, fx: { sueur: true, joues: true } }]]);
  const elle: Place = {
    x: 800, y: Y, scale: 0.93, facing: -1,
    pose: withLean(poseAt(f, FPS, [[0, P.debout], [tRev + 4, P.surpris], [tEtouf, P.rire], [tEtouf + 10, P.rire2], [tPuis, P.rire], [tCoupe, P.penche]]),
      breathe(f + 20, 0.6) + (f >= tEtouf && f < tPuis ? Math.sin(f / 2) * 5 : 0)),
  };
  const exprE = exprAt(f, [[0, { ...E.joie, look: { x: -1, y: 0 } }], [tRev + 4, E.ebahi], [tEtouf, E.fouRire], [tCoupe, { ...E.joie, eyes: "arc", mouth: "sourire", look: { x: -1, y: 1 } }]]);
  const tt = tete(toi);
  const te = tete(elle);
  const kR = lin(f, tRev - 2, tRev + 10);
  const pieces = Math.floor(lin(f, tViande, tMorc + 20, 1, 12));
  const kBav = ressort(f - tMorc, 300, 11);
  const sh = jointWorld(toi, "shoulder");
  const neck = jointWorld(toi, "neckTop");
  return (
    <AbsoluteFill>
      <Restaurant blur={16} />
      <Camera f={f} d={d} from={1.0} to={1.07} origin="50% 62%">
        <Svg>
          <SepiaDefs />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
          <Perso p={elle} look={COPINE} expr={exprE} blink={blinkAt(f, 5)} held={f >= tCoupe ? <Couteau /> : undefined} />
          {/* bavoir */}
          {kBav > 0.01 && (
            <g transform={`translate(${(sh.x + neck.x) / 2 + 10} ${neck.y + 30}) scale(${kBav}) rotate(-6)`}>
              <path d="M -70 0 Q 0 20 70 0 L 60 130 Q 0 160 -60 130 Z" fill="#F4F4F8" stroke="#9A9AA8" strokeWidth={5} />
              <path d="M -70 0 Q 0 20 70 0" stroke="#E87A9A" strokeWidth={10} fill="none" />
              <text x={0} y={90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#E87A9A">BÉBÉ</text>
            </g>
          )}
          {/* table nappée */}
          <path d="M 90 1500 L 990 1500 L 1040 1920 L 40 1920 Z" fill="#7A2A3A" />
          <rect x={80} y={1490} width={920} height={30} rx={8} fill="#9A3A4A" />
          {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M ${140 + i * 160} 1520 L ${120 + i * 168} 1920`} stroke="#6A2230" strokeWidth={10} />)}
          <ellipse cx={420} cy={1500} rx={130} ry={28} fill="#FFFFFF" stroke="#C8C8D0" strokeWidth={4} />
          {pieces <= 1 ? (
            <ellipse cx={420} cy={1488} rx={70} ry={20} fill="#7A3A22" />
          ) : (
            Array.from({ length: pieces }).map((_, i) => (
              <rect key={i} x={360 + (i % 6) * 22} y={1476 + Math.floor(i / 6) * 16} width={16} height={12} rx={3} fill="#7A3A22" />
            ))
          )}
          <ellipse cx={700} cy={1500} rx={110} ry={24} fill="#FFFFFF" stroke="#C8C8D0" strokeWidth={4} />
          <rect x={540} y={1400} width={20} height={90} fill="#F4F0E4" />
          <ellipse cx={550} cy={1388} rx={10 + Math.sin(f / 3) * 2} ry={20} fill="#FFC860" style={{ filter: "drop-shadow(0 0 16px #FFB040)" }} />
          <path d="M 830 1400 L 880 1400 L 868 1470 L 842 1470 Z" fill="#9A2A3A" opacity={0.8} />
          {/* rire : la boisson part en postillons */}
          {f >= tEtouf && f < tEtouf + 24 && Array.from({ length: 14 }).map((_, i) => {
            const t = f - tEtouf;
            return <circle key={i} cx={te.x - 60 - t * (8 + random(`d${i}`) * 10)} cy={te.y + 40 - t * (random(`e${i}`) * 6 - 2) + 0.5 * t * t * 0.4} r={5 + random(`s${i}`) * 6} fill="#C83A4A" opacity={lin(t, 16, 24, 0.9, 0)} />;
          })}
          <Rayon f={f} x1={tt.x + 30} y1={tt.y - 60} x2={te.x} y2={te.y - 170} k={kR} w2={120} />
          <MiniSouvenir f={f} id={7} x={te.x - 20} y={te.y - 250} s={0.9} k={ressort(f - tRev, 260, 12)} rot={4} />
          <Pop f={f - tEtouf} x={840} y={1000} text="PFFFRT !" size={70} color={CREME} dur={36} rot={8} />
          <Fixe f={f - tFace} x={540} y={560} text="1ᵉʳ RENDEZ-VOUS" size={66} color="#F2A2BE" rot={-3} fin={tEtouf - tFace} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Séance 3 : en direct au journal de 20 h ———

const HabillageTele: React.FC<{ f: number; texte?: string; k?: number }> = ({ f, texte, k = 0 }) => (
  <Svg>
    <g transform="translate(60 470)">
      <rect x={0} y={0} width={240} height={70} rx={10} fill={ROUGE} />
      <circle cx={36} cy={35} r={13} fill="#FFFFFF" opacity={Math.floor(f / 12) % 2 ? 1 : 0.35} />
      <text x={62} y={50} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#FFFFFF">DIRECT</text>
    </g>
    <g transform="translate(900 470)">
      <rect x={0} y={0} width={120} height={84} rx={10} fill="#1A3A8A" stroke="#FFFFFF" strokeWidth={4} />
      <text x={60} y={58} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#FFFFFF">20H</text>
    </g>
    {k > 0.01 && texte && (
      <g transform={`translate(${-900 * (1 - k)} 0)`}>
        <rect x={0} y={1570} width={980} height={64} fill="#1A3A8A" />
        <text x={40} y={1616} fontFamily={FONT} fontWeight={900} fontSize={40} fill={JAUNE}>MICRO-TROTTOIR</text>
        <rect x={0} y={1634} width={1040} height={86} fill="#F4F4F8" />
        <text x={40} y={1694} fontFamily={FONT} fontWeight={900} fontSize={54} fill="#1A2A4A">{texte}</text>
      </g>
    )}
  </Svg>
);

export const Direct: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tJour = w(p, "s13", "journaliste");
  const tMic = w(p, "s13", "micro");
  const tR = p.s.r3 ?? 60;
  const tSouv = w(p, "r3", "souvenir");
  const fin = wf(p, "r3", "souvenir");
  const toi: Place = { x: 320, y: 1640, scale: 0.96, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tMic, P.regarde], [fin + 2, P.panique]]), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, { ...E.joie, look: { x: 1, y: 0 } }], [tMic, { ...E.choc, look: { x: 1, y: 0.4 } }], [tSouv, { ...E.inquiet, look: { x: 1, y: -0.6 } }], [fin + 2, E.panique]]);
  const kJ = ressort(f - tJour + 8, 160, 14);
  const elle: Place = { x: 1180 - 380 * kJ, y: 1640, scale: 0.94, facing: -1, pose: kJ < 0.95 ? walkPose(f) : withLean(poseAt(f, FPS, [[0, P.debout], [tMic, P.micro]]), breathe(f + 30, 0.6)) };
  const exprE = exprAt(f, [[0, { ...E.joie, look: { x: -1, y: 0 } }], [tR, parle(f, tR, fin, PARLE)], [fin, { ...E.joie, look: { x: -1, y: 0 } }], [fin + 6, E.choc]]);
  const te = tete(elle);
  const tt = tete(toi);
  return (
    <AbsoluteFill>
      <Rue moment="jour" blur={14} />
      <Camera f={f} d={d} from={1.0} to={1.1} origin="35% 55%">
        <Svg>
          <SepiaDefs />
          {/* cameraman flou au premier plan */}
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 1)} />
          <Perso p={elle} look={JOURNALISTE} expr={exprE} blink={blinkAt(f, 4)} held={f >= tMic ? <Micro /> : undefined} />
          <Bulle x={te.x - 80} y={te.y - 300} k={ressort(f - tR, 280, 12)} lignes={["VOTRE PIRE", "SOUVENIR ?"]} size={56} qx={60} qy={180} />
          {f >= fin && <circle cx={tt.x} cy={tt.y - 60} r={70 + 12 * Math.sin(f / 2)} fill={SEPIA} opacity={0.5 * lin(f, fin, fin + 8)} style={{ filter: "blur(16px)" }} />}
          <MiniSouvenir f={f} id={9} x={tt.x + 40} y={tt.y - 300} s={0.9} k={ressort(f - fin - 2, 260, 12)} rot={-4} />
        </Svg>
      </Camera>
      <HabillageTele f={f} texte="VOTRE PIRE SOUVENIR ?" k={ressort(f - tR, 200, 14)} />
    </AbsoluteFill>
  );
};

// ——— Huit millions de Français revivent ta honte ; #MAMAN numéro un ———

// Contour simplifié de la France (unités normalisées).
const FRANCE: [number, number][] = [
  [0.05, -1.0], [0.45, -0.82], [0.88, -0.58], [0.78, -0.18], [0.92, 0.22], [0.96, 0.58], [0.42, 0.72], [0.08, 0.96], [-0.42, 0.86],
  [-0.6, 0.76], [-0.52, 0.22], [-0.74, -0.04], [-1.0, -0.3], [-0.62, -0.46], [-0.32, -0.48], [-0.46, -0.76], [-0.16, -0.62], [-0.04, -0.86],
];
const dedans = (x: number, y: number) => {
  let c = false;
  for (let i = 0, j = FRANCE.length - 1; i < FRANCE.length; j = i++) {
    const [xi, yi] = FRANCE[i];
    const [xj, yj] = FRANCE[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const POINTS: { x: number; y: number; r: number }[] = [];
for (let gy = -0.95; gy <= 0.95; gy += 0.13) {
  for (let gx = -0.95; gx <= 0.95; gx += 0.13) {
    const jx = gx + (random(`fx${gx}${gy}`) - 0.5) * 0.08;
    const jy = gy + (random(`fy${gx}${gy}`) - 0.5) * 0.08;
    if (dedans(jx, jy)) POINTS.push({ x: jx, y: jy, r: random(`fr${gx}${gy}`) });
  }
}

export const France: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tHuit = w(p, "s14", "huit");
  const tMil = w(p, "s14", "millions");
  const tMeme = w(p, "s14", "meme");
  const tHash = p.s.s15 ?? d - 60;
  const tNum = w(p, "s15", "numero");
  const SX = 330;
  const SY = 340;
  const CX = 540;
  const CY = 900;
  const kMap = ressort(f + 2, 180, 14);
  const kT = ressort(f - tHash, 220, 13);
  const toi: Place = { x: 900, y: 1900, scale: 0.7, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.surpris], [tMeme, P.panique], [tHash, P.cache]]), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, { ...E.ebahi, look: { x: -1, y: -1 } }], [tMeme, E.panique], [tHash, { ...E.sanglots }]]);
  const pts = `${FRANCE.map(([x, y]) => `${CX + x * SX} ${CY + y * SY}`).join(" L ")}`;
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 45%">
        <Svg>
          <SepiaDefs />
          <g opacity={kT > 0 ? 1 - 0.55 * kT : 1}>
            <g transform={`translate(${CX} ${CY}) scale(${kMap}) translate(${-CX} ${-CY})`}>
              <path d={`M ${pts} Z`} fill="#22345E" stroke="#7FA0E0" strokeWidth={8} strokeLinejoin="round" />
              <ellipse cx={CX + 0.98 * SX} cy={CY + 0.98 * SY} rx={22} ry={40} fill="#22345E" stroke="#7FA0E0" strokeWidth={6} />
              {POINTS.map((q, i) => {
                const t0 = tHuit + q.r * Math.max(10, tMil - tHuit + 16);
                const on = f >= t0;
                const ensemble = f >= tMeme && Math.floor((f - tMeme) / 4) % 2 === 0;
                return on ? (
                  <circle key={i} cx={CX + q.x * SX} cy={CY + q.y * SY} r={ensemble ? 13 : 9 + 3 * ressort(f - t0, 300, 10)} fill={ensemble ? "#F28AA0" : SEPIA}
                    style={{ filter: `drop-shadow(0 0 8px ${ensemble ? "#F28AA0" : SEPIA})` }} />
                ) : null;
              })}
              {[[-0.3, -0.5], [0.4, -0.2], [-0.2, 0.4], [0.5, 0.45]].map(([x, y], i) => (
                <MiniSouvenir key={i} f={f} id={20 + i} x={CX + x * SX} y={CY + y * SY - 40} s={0.5} k={ressort(f - tMil - i * 5, 260, 12)} rot={(i % 2 ? 1 : -1) * 6} />
              ))}
            </g>
            <Fixe f={f - tMeme} x={540} y={560} text="EN MÊME TEMPS" size={70} color="#F28AA0" rot={-3} fin={tHash - tMeme} />
          </g>
          {kT > 0.01 && (
            <g transform={`translate(540 ${1000 + (1 - kT) * 900}) rotate(-3)`}>
              <rect x={-380} y={-330} width={760} height={600} rx={36} fill="#101422" stroke="#4A5470" strokeWidth={6} />
              <text x={0} y={-250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={CREME} letterSpacing={4}>TENDANCES</text>
              {[
                { n: "1", t: "#MAMAN", c: JAUNE, v: "2,4 M" },
                { n: "2", t: "#Météo", c: "#9AA4C0", v: "48 k" },
                { n: "3", t: "#Bouchons", c: "#9AA4C0", v: "31 k" },
              ].map((r, i) => {
                const k = ressort(f - tHash - 4 - i * 3, 260, 12);
                const big = i === 0 && f >= tNum;
                return (
                  <g key={i} transform={`translate(0 ${-130 + i * 140}) scale(${k * (big ? 1 + 0.08 * ressort(f - tNum, 300, 8) : 1)})`}>
                    <rect x={-340} y={-58} width={680} height={116} rx={20} fill={i === 0 ? "#3A2A10" : "#1A2034"} stroke={i === 0 ? JAUNE : "#2A3048"} strokeWidth={5} />
                    <text x={-300} y={22} fontFamily={FONT} fontWeight={900} fontSize={64} fill={r.c}>{r.n}</text>
                    <text x={-220} y={22} fontFamily={FONT} fontWeight={900} fontSize={i === 0 ? 70 : 54} fill={i === 0 ? JAUNE : "#C8CCDA"}>{r.t}</text>
                    <text x={310} y={20} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#9AA4C0">{r.v}</text>
                    {i === 0 && <path d="M 150 -30 Q 170 -10 160 20 Q 190 0 180 -40 Q 200 -10 195 20 Q 200 50 170 52 Q 140 50 150 -30 Z" fill="#FF7A30" />}
                  </g>
                );
              })}
            </g>
          )}
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
        </Svg>
      </Camera>
      <Svg>
        <Fixe f={f - tMil} x={540} y={1280} text="8 MILLIONS" size={110} color={JAUNE} rot={-4} fin={tHash - 2 - tMil} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— Le soir, ta prof de sixième t'appelle : « Coucou, c'est Maman ! » ———

export const Appel: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSonne = w(p, "s16", "sonne");
  const tProf = w(p, "s16", "prof");
  const tR = p.s.r4 ?? d - 40;
  const tMaman = w(p, "r4", "maman");
  const decroche = tR - 6;
  const sonne = f >= tSonne - 4 && f < decroche;
  const vib = sonne ? Math.sin(f * 2.2) * 5 : 0;
  const toi: Place = { x: 300, y: 1680, scale: 0.98, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tSonne, P.tient], [tProf, P.panique], [decroche, P.oreille], [tMaman, P.surpris]], 200), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, { ...E.joie, look: { x: 1, y: 0 } }], [tSonne, { ...E.choc, look: { x: 1, y: 0 } }], [tProf, E.panique], [decroche, { ...E.inquiet, look: { x: 1, y: 0 } }], [tMaman, { ...E.ebahi }]]);
  const kTel = ressort(f - tSonne + 6, 220, 13);
  return (
    <AbsoluteFill>
      <Salon nuit blur={14} />
      <AbsoluteFill style={{ background: "rgba(8,8,24,0.25)" }} />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 55%">
        <Svg>
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} held={f >= tSonne - 4 ? <Telephone lueur={sonne ? 0.4 : 0.2} /> : undefined} />
          <Tel x={760 + vib} y={920} s={kTel * 0.92} rot={4} ecran={f < decroche ? "#13243A" : "#1A3A2A"}>
            <g transform="translate(0 -120)">
              <Avatar id="prof-tel" look={PROF} expr={f >= tR ? parle(f, tR, tMaman + 10, { ...E.joie, fx: { joues: true } }) : E.joie} r={96} fond="#C9B48E" f={f} />
            </g>
            <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF">MME LEROY</text>
            <text x={0} y={76} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#9AB4D8">PROF DE 6ᵉ</text>
            {f < decroche ? (
              <g transform="translate(0 190)">
                <circle cx={-80} r={40} fill={ROUGE} />
                <circle cx={80} r={40 + (sonne ? 4 * Math.sin(f / 2) : 0)} fill={C.plus} />
                <text x={0} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#C8D0E0">APPEL ENTRANT…</text>
              </g>
            ) : (
              <text x={0} y={170} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#9BF0B8">EN APPEL · 0:0{Math.min(9, Math.floor((f - decroche) / 30))}</text>
            )}
          </Tel>
          {sonne && [0, 1, 2].map((i) => {
            const t = ((f - tSonne + i * 8) % 24) / 24;
            return <circle key={i} cx={760} cy={920} r={300 + t * 120} fill="none" stroke={CREME} strokeWidth={6} opacity={(1 - t) * 0.4} />;
          })}
          <Bulle x={620} y={560} k={ressort(f - tR, 280, 11)} lignes={["COUCOU,", "C'EST MAMAN ! ♥"]} size={62} qx={100} qy={180} couleur="#B0405A" rot={-3} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};
