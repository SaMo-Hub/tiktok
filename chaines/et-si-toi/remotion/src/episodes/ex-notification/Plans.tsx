import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Chambre } from "../../decor/Chambre";
import { Restaurant } from "../../decor/Restaurant";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, Face, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { Camera, Flash } from "../../ui/Habillage";
import { Svg } from "../../ui/Outils";
import { etat } from "./temps";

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
const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

const PECHE = C.liserePeche;
const FROID = C.lisereFroid;
const JAUNE = C.jaune;
const ROUGE = C.moins;
const VERT = C.plus;
const CYAN = C.cyan;
const ROSE = "#E8728A";
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const R = BONES.headR;
const E = EXPRESSIONS;
const TEXTE_NOTIF = "Ton ex pense à toi";

const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "dents" ? "cri" : "ovale" } : e;

// ——— Personnages ———

// Mèche en banane de l'ex (repère de la tête).
const Meche: React.FC = () => (
  <path
    d={`M ${-R * 0.95} ${-R * 0.32} Q ${-R * 1.05} ${-R * 1.05} ${-R * 0.2} ${-R * 1.12} Q ${R * 0.7} ${-R * 1.28} ${R * 1.12} ${-R * 0.78} Q ${R * 0.7} ${-R * 0.86} ${R * 0.42} ${-R * 0.7} Q ${-R * 0.2} ${-R * 0.62} ${-R * 0.95} ${-R * 0.32} Z`}
    fill="#5A3622"
  />
);

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode; cheveux?: Cheveux };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_F: Rim[] = [{ dx: 11, dy: -8, color: FROID }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const TOI_NUIT: Look = { outfit: "pyjama", rims: RIM_TOI };
const EX: Look = { outfit: "pull", rims: RIM_F, tete: <Meche /> };
const POTE1: Look = { outfit: "sweatVert", rims: RIM_F };
const POTE2: Look = { outfit: "costume", rims: RIM_F, cheveux: { couleur: "#2A1E18", style: "carre" } };
const COPINE: Look = { outfit: "gilet", rims: RIM_F, cheveux: { couleur: "#C99A4A", style: "queue" } };
const PASSANT: Look = { outfit: "chemise", rims: RIM_F, cheveux: { couleur: "#8A8590", style: "chignon" } };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; opacity?: number }> = ({ p, look, expr, blink = 0, held, opacity }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    held={held} tete={look.tete} cheveux={look.cheveux} shadow={false} opacity={opacity} />
);
const assis = (x: number, hy: number, scale: number, facing: 1 | -1, pose: Pose): Place => ({ x, y: hy + 128 * scale, scale, facing, pose });

const P = {
  debout: POSES.debout,
  tel: { ...POSES.debout, lean: 4, head: 12, armBack: [-10, 8], armFront: [40, 112] },
  telHaut: { ...POSES.debout, lean: 2, head: 4, armBack: [-10, 8], armFront: [70, 70] },
  montre: { ...POSES.debout, lean: -2, head: -2, armBack: [-14, 8], armFront: [96, 14] },
  jure: { ...POSES.debout, lean: -4, head: -6, armBack: [30, 100], armFront: [168, 4] },
  chante: { ...POSES.debout, lean: -12, head: -18, armBack: [-120, 20], armFront: [130, 10] },
  caddie: { ...POSES.debout, lean: 10, head: 2, armBack: [62, 18], armFront: [70, 14] },
  tient: { ...POSES.debout, lean: 4, head: 6, armBack: [-10, 10], armFront: [60, 40] },
  renifle: { ...POSES.debout, lean: 8, head: 16, armBack: [34, 120], armFront: [44, 124] },
  pointe: { ...POSES.debout, lean: 0, head: -4, armBack: [-14, 8], armFront: [150, -14] },
  panique: { ...POSES.debout, lean: -8, head: -6, armBack: [-150, 20], armFront: [160, -6] },
  gene: { ...POSES.debout, lean: 4, head: 12, armBack: [-20, 120], armFront: [30, 130] },
  fier: { ...POSES.debout, lean: -6, head: -10, armBack: [-40, -90], armFront: [40, 90] },
  assisTel: { ...POSES.assis, lean: 4, head: 14, armBack: [20, 50], armFront: [40, 112] },
  assisTable: { ...POSES.assis, lean: 10, head: 6, armBack: [40, 50], armFront: [50, 50] },
  assisPenche: { ...POSES.assis, lean: 22, head: 12, armBack: [40, 50], armFront: [60, 40] },
  assisPanique: { ...POSES.assis, lean: -10, head: -8, armBack: [-120, 20], armFront: [140, 4] },
  lit: { ...POSES.assis, lean: 4, head: 14, armBack: [20, 50], armFront: [40, 112] },
  litDort: { ...POSES.assis, lean: -38, head: -14, armBack: [20, 50], armFront: [26, 50] },
  litLeve: { ...POSES.assis, lean: 2, head: -4, armBack: [-60, 20], armFront: [70, 20] },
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
// Texte qui reste (apparition à ressort).
const Fixe: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; rot?: number; stroke?: string }> = ({ f, x, y, text, color = JAUNE, size = 64, rot = 0, stroke = NOIR }) => {
  if (f < 0) return null;
  const k = ressort(f, 320, 11);
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={stroke} strokeWidth={size * 0.16}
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
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * 0.16} fill="rgba(13,13,18,0.55)" stroke={color} strokeWidth={size * 0.1} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Bulle de pensée ; queue (petits ronds) vers (qx, qy).
const BullePensee: React.FC<{ k: number; x: number; y: number; w: number; h: number; qx: number; qy: number; children: React.ReactNode }> = ({ k, x, y, w, h, qx, qy, children }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${qx} ${qy}) scale(${k}) translate(${-qx} ${-qy})`} opacity={Math.min(1, k * 1.5)}>
      {[0.22, 0.45, 0.68].map((t, i) => <circle key={i} cx={qx + (x - qx) * t} cy={qy + (y + h / 2 - qy) * t} r={9 + i * 9} fill={CREME} />)}
      {[[-0.32, -0.28], [0.05, -0.4], [0.34, -0.26], [0.4, 0.18], [0.02, 0.36], [-0.38, 0.2]].map(([a, b], i) => (
        <circle key={i} cx={x + a * w} cy={y + b * h} r={h * 0.42} fill={CREME} />
      ))}
      <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill={CREME} />
      {children}
    </g>
  );
};

// Tête de l'ex seule (pour les bulles, les photos, les avatars).
const TeteEx: React.FC<{ x: number; y: number; s: number; expr?: Expression; facing?: 1 | -1 }> = ({ x, y, s, expr = E.joie, facing = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
    <circle cx={10} cy={-8} r={R} fill={FROID} />
    <circle r={R} fill={C.silhouette} />
    <Face r={R} expr={expr} />
    <Meche />
  </g>
);

// Cœur.
const Coeur: React.FC<{ x: number; y: number; s: number; color?: string; o?: number }> = ({ x, y, s, color = ROSE, o = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} d="M 0 18 C -40 -6 -30 -40 0 -22 C 30 -40 40 -6 0 18 Z" fill={color} />
);

// Lueur d'un écran (dans le SVG).
const Lueur: React.FC<{ x: number; y: number; color?: string; k?: number; r?: number }> = ({ x, y, color = "#8FC8FF", k = 1, r = 360 }) => (
  <ellipse cx={x} cy={y} rx={r} ry={r * 0.85} fill={color} opacity={0.2 * k} style={{ mixBlendMode: "screen", filter: "blur(40px)" }} />
);

// ——— Téléphones et notifications ———

// Carte de notification (repère : coin haut-gauche, largeur w).
const Notif: React.FC<{ w: number; texte?: string; app?: string; heure?: string; color?: string }> = ({ w, texte = TEXTE_NOTIF, app = "PENSÉES", heure = "maintenant", color = ROSE }) => {
  const h = w * 0.27;
  return (
    <g>
      <rect width={w} height={h} rx={h * 0.28} fill="#FFFFFF" opacity={0.96} />
      <rect x={w * 0.04} y={h * 0.2} width={h * 0.6} height={h * 0.6} rx={h * 0.16} fill={color} />
      <g transform={`translate(${w * 0.04 + h * 0.3} ${h * 0.5})`}>
        <circle cx={-h * 0.08} cy={-h * 0.03} r={h * 0.15} fill="#FFFFFF" />
        <circle cx={h * 0.1} cy={-h * 0.06} r={h * 0.12} fill="#FFFFFF" />
        <circle cx={h * 0.12} cy={h * 0.15} r={h * 0.05} fill="#FFFFFF" />
      </g>
      <text x={w * 0.04 + h * 0.75} y={h * 0.38} fontFamily={FONT} fontWeight={800} fontSize={h * 0.2} fill="#8A8592" letterSpacing={1}>{app}</text>
      <text x={w * 0.96} y={h * 0.38} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={h * 0.17} fill="#A8A4B0">{heure}</text>
      <text x={w * 0.04 + h * 0.75} y={h * 0.74} fontFamily={FONT} fontWeight={900} fontSize={h * 0.27} fill={NOIR}>{texte}</text>
    </g>
  );
};

// Pile de notifications : times = frames d'arrivée. La plus récente arrive en haut et pousse les autres.
const Pile: React.FC<{ f: number; times: number[]; w: number; max?: number; texte?: string; gap?: number }> = ({ f, times, w, max = 4, texte, gap = 0.31 }) => {
  const arrivees = times.filter((t) => t <= f);
  const n = arrivees.length;
  if (!n) return null;
  const vis = arrivees.slice(-max);
  return (
    <g>
      {vis.map((t, i) => {
        const rang = vis.length - 1 - i; // 0 = la plus récente
        const k = ressort(f - t, 320, 16);
        const y = rang * w * gap;
        return (
          <g key={`${t}-${i}`} transform={`translate(0 ${y - (1 - k) * 60})`} opacity={Math.min(1, (f - t + 1) / 3) * (rang >= max - 1 ? 0.6 : 1)}>
            <Notif w={w} texte={texte} />
          </g>
        );
      }).reverse()}
    </g>
  );
};

// Pastille de compteur rouge.
const Badge: React.FC<{ x: number; y: number; n: string; k?: number; size?: number; color?: string }> = ({ x, y, n, k = 1, size = 60, color = ROUGE }) => {
  if (k <= 0.01) return null;
  const w = Math.max(size * 1.1, n.length * size * 0.52 + size * 0.5);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w / 2} y={-size * 0.62} width={w} height={size * 1.24} rx={size * 0.62} fill={color} stroke="#FFFFFF" strokeWidth={size * 0.08} />
      <text y={size * 0.33} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size * 0.9} fill="#FFFFFF">{n}</text>
    </g>
  );
};

// Téléphone : (cx, cy) = centre, w × h ; contenu dans le repère de l'écran (0..w, 0..h).
const Tel: React.FC<{ cx: number; cy: number; w: number; h: number; rot?: number; vibre?: number; f?: number; eteint?: boolean; chaud?: number; heure?: string; children?: React.ReactNode; id: string }> = ({
  cx, cy, w, h, rot = 0, vibre = 0, f = 0, eteint, chaud = 0, heure = "23:12", children, id,
}) => {
  const jx = vibre ? (random(`vx${id}${f}`) - 0.5) * 16 * vibre : 0;
  const jr = vibre ? (random(`vr${id}${f}`) - 0.5) * 4 * vibre : 0;
  const b = w * 0.05;
  return (
    <g transform={`translate(${cx + jx} ${cy}) rotate(${rot + jr})`}>
      {vibre > 0.05 && [-1, 1].map((s) => (
        <g key={s} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7 * vibre}>
          <path d={`M ${s * (w / 2 + 26)} ${-h * 0.12} Q ${s * (w / 2 + 40)} 0 ${s * (w / 2 + 26)} ${h * 0.12}`} />
          <path d={`M ${s * (w / 2 + 50)} ${-h * 0.18} Q ${s * (w / 2 + 70)} 0 ${s * (w / 2 + 50)} ${h * 0.18}`} />
        </g>
      ))}
      <rect x={-w / 2 - b} y={-h / 2 - b} width={w + 2 * b} height={h + 2 * b} rx={w * 0.16} fill={chaud > 0 ? interpolate(chaud, [0, 1], [0, 1]) > 0.5 ? "#5A1414" : "#1A1218" : "#11131C"} stroke={chaud > 0.3 ? "#E8434B" : "#4A5068"} strokeWidth={6} />
      <defs>
        <linearGradient id={`ecran${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={chaud > 0.4 ? "#7A1E28" : "#1F2A58"} />
          <stop offset="1" stopColor={chaud > 0.4 ? "#C2452E" : "#4A2E6E"} />
        </linearGradient>
        <clipPath id={`clip${id}`}><rect width={w} height={h} rx={w * 0.12} /></clipPath>
      </defs>
      <g transform={`translate(${-w / 2} ${-h / 2})`}>
        <g clipPath={`url(#clip${id})`}>
          <rect width={w} height={h} fill={eteint ? "#050508" : `url(#ecran${id})`} />
          {!eteint && (
            <>
              <text x={w / 2} y={h * 0.17} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={w * 0.22} fill="#FFFFFF" opacity={0.92}>{heure}</text>
              {children}
            </>
          )}
        </g>
        <rect x={w * 0.36} y={h * 0.02} width={w * 0.28} height={w * 0.06} rx={w * 0.03} fill="#000" />
      </g>
    </g>
  );
};

// Interrupteur « Ne pas déranger » (repère : coin haut-gauche).
const Interrupteur: React.FC<{ w: number; on: number }> = ({ w, on }) => {
  const h = w * 0.3;
  return (
    <g>
      <rect width={w} height={h} rx={h * 0.3} fill="#FFFFFF" opacity={0.95} />
      <circle cx={h * 0.5} cy={h * 0.5} r={h * 0.3} fill="#6A4FC8" />
      <path d={`M ${h * 0.56} ${h * 0.3} A ${h * 0.2} ${h * 0.2} 0 1 0 ${h * 0.68} ${h * 0.62} A ${h * 0.16} ${h * 0.16} 0 1 1 ${h * 0.56} ${h * 0.3} Z`} fill="#FFFFFF" />
      <text x={h * 0.95} y={h * 0.43} fontFamily={FONT} fontWeight={900} fontSize={h * 0.2} fill={NOIR}>NE PAS</text>
      <text x={h * 0.95} y={h * 0.7} fontFamily={FONT} fontWeight={900} fontSize={h * 0.2} fill={NOIR}>DÉRANGER</text>
      <rect x={w - h * 1.25} y={h * 0.27} width={h * 0.95} height={h * 0.46} rx={h * 0.23} fill={interpolate(on, [0, 1], [0, 1]) > 0.5 ? "#6A4FC8" : "#C9C4D2"} />
      <circle cx={w - h * 1.25 + h * 0.23 + on * h * 0.49} cy={h * 0.5} r={h * 0.19} fill="#FFFFFF" />
    </g>
  );
};

// Onde qui file d'une pensée vers un téléphone.
const Signal: React.FC<{ f: number; t0: number; dur?: number; x0: number; y0: number; x1: number; y1: number }> = ({ f, t0, dur = 16, x0, y0, x1, y1 }) => {
  const t = (f - t0) / dur;
  if (t < 0 || t > 1.3) return null;
  const pts = [0, 0.12, 0.24].map((dt) => {
    const u = Math.min(1, Math.max(0, t - dt));
    const cx = (x0 + x1) / 2 + 180;
    const cy = (y0 + y1) / 2;
    const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
    const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1;
    return { x, y, u };
  });
  return (
    <g>
      {pts.map((p, i) => p.u > 0 && p.u < 1 && <Coeur key={i} x={p.x} y={p.y} s={1.4 - i * 0.3} color={i === 0 ? ROSE : "#FFB0C0"} />)}
    </g>
  );
};

// ——— Gros plan de l'ex éclairé par son téléphone (ouverture et fin, même cadrage) ———

const TEL_GP = { ...POSES.debout, lean: 2, head: 8, armBack: [-10, 8], armFront: [72, 44] } as Pose;
const GP: Place = { x: 270, y: 2010, scale: 2.2, facing: 1, pose: TEL_GP };
const GrosPlanEx: React.FC<{ f: number; times: number[]; expr: Expression; badge?: string; kBadge?: number; zoomNotif?: number; vibre?: number; children?: React.ReactNode }> = ({ f, times, expr, badge, kBadge = 0, zoomNotif = 0, vibre = 0, children }) => {
  const pose = withLean(TEL_GP, breathe(f, 0.8));
  const pl = { ...GP, pose };
  const main = jointWorld(pl, "handFront");
  const TW = 420;
  const TH = 760;
  const tcx = 810;
  const tcy = 990;
  return (
    <AbsoluteFill>
      <Chambre blur={20} />
      <AbsoluteFill style={{ background: "rgba(5,6,16,0.5)" }} />
      <Svg>
        <Lueur x={560} y={900} r={460} k={1.2 + 0.4 * vibre} />
        <Perso p={pl} look={EX} expr={expr} blink={blinkAt(f, 4)} />
        <Tel id="gp" cx={tcx} cy={tcy} w={TW} h={TH} rot={-6} vibre={vibre} f={f} heure="23:47">
          <g transform={`translate(${TW * 0.06} ${TH * 0.25})`}>
            <Pile f={f} times={times} w={TW * 0.88} max={5} />
          </g>
        </Tel>
        {/* main par-dessus le téléphone */}
        <circle cx={tcx - TW / 2 - 10 - (main.y - tcy) * 0.105} cy={main.y} r={34} fill={C.silhouette} />
        <Badge x={tcx + TW / 2 - 10} y={tcy - TH / 2 + 10} n={badge ?? ""} k={kBadge} size={84} />
        {zoomNotif > 0.01 && (
          <g transform={`translate(540 600) scale(${0.55 + 0.5 * zoomNotif}) translate(-450 -121)`} opacity={Math.min(1, zoomNotif * 2)}>
            <rect x={-14} y={-14} width={928} height={271} rx={70} fill={JAUNE} opacity={0.9} />
            <Notif w={900} />
          </g>
        )}
        {children}
      </Svg>
    </AbsoluteFill>
  );
};

const deluge = (t: number, n: number, sur: number) => Array.from({ length: n }, (_, i) => t + Math.round((i / n) * sur));

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const t1 = mot(p, "s01", 4);
  const t2 = mot(p, "s02", 1);
  const t100 = mot(p, "s02", 3);
  const tTout = mot(p, "s03", 0);
  const times = [t1, t2, ...deluge(t100, 98, 14)];
  const n = times.filter((t) => t <= f).length;
  const expr = exprAt(f, [[0, { ...E.neutre, look: { x: 0.8, y: 0.2 } }], [t1 + 2, { ...E.choc, look: { x: 0.9, y: 0.1 } }], [t2 + 2, E.ebahi], [t100 + 4, E.panique]]);
  const vibre = f >= t1 ? (f < t100 ? 0.6 : 1) * (f >= tTout + 10 ? 0.4 : 1) : 0;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="60% 45%">
        <GrosPlanEx f={f} times={times} expr={expr} badge={n >= 3 ? fmt(n) : String(n)} kBadge={n >= 1 ? ressort(f - t1, 300, 11) : 0} vibre={vibre}
          zoomNotif={ressort(f - tTout - 6, 200, 14)} />
      </Camera>
    </AbsoluteFill>
  );
};

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tPense = mot(p, "s24", 2);
  const tLui = mot(p, "s24", 6);
  const times = [tLui];
  const expr = exprAt(f, [[0, { ...E.gene, look: { x: 0.8, y: 0.2 } }], [tLui + 2, { ...E.fier, fx: { joues: true } }], [tLui + 26, { ...E.neutre, look: { x: 0.8, y: 0.2 } }]]);
  // la caméra revient au cadrage exact de l'ouverture
  const zoom = interpolate(f, [0, Math.max(1, d - 8)], [1.14, 1.0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: "60% 45%" }}>
        <GrosPlanEx f={f} times={f < d - 10 ? times : []} expr={expr} badge="4 213" kBadge={ressort(f - tLui, 300, 11) * (f < d - 10 ? 1 : 0)} vibre={f >= tLui && f < d - 10 ? 0.8 : 0}>
          <Pop f={f - tPense} x={300} y={620} text="ENCORE…" color={ROSE} size={80} dur={Math.max(12, tLui - tPense)} rot={-8} />
          <Pop f={f - tLui - 2} x={330} y={640} text="ÉGALITÉ" color={VERT} size={96} dur={50} rot={-6} />
        </GrosPlanEx>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ——— La règle : écran coupé TOI / LUI ———

const MID = 1040;
const Etiquette: React.FC<{ x: number; y: number; text: string; color: string }> = ({ x, y, text, color }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-36} width={text.length * 30 + 44} height={56} rx={14} fill={NOIR} stroke={color} strokeWidth={4} />
    <text x={22} y={6} fontFamily={FONT} fontWeight={900} fontSize={38} fill={color} letterSpacing={3}>{text}</text>
  </g>
);

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tPense = mot(p, "s04", 5);
  const tSait = mot(p, "s04", 10);
  const toi = assis(300, MID - 90, 0.8, 1, withLean({ ...POSES.assis, head: -10, armBack: [30, 100], armFront: [40, 120] }, breathe(f)));
  const lui = assis(330, 1560, 0.8, 1, withLean(P.assisTel, breathe(f, 0.6)));
  const hT = jointWorld(toi, "head");
  const mainL = jointWorld(lui, "handFront");
  const kB = ressort(f - tPense + 4, 220, 12);
  const tcx = 760;
  const tcy = 1290;
  const arrive = tSait + 4;
  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      <Svg>
        <defs>
          <linearGradient id="hautR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2A48" /><stop offset="1" stopColor="#5A3A52" /></linearGradient>
          <linearGradient id="basR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1A2444" /><stop offset="1" stopColor="#24305A" /></linearGradient>
          <clipPath id="cHaut"><rect x={0} y={430} width={W} height={MID - 430} /></clipPath>
          <clipPath id="cBas"><rect x={0} y={MID} width={W} height={H - MID} /></clipPath>
        </defs>
        <g clipPath="url(#cHaut)">
          <rect y={430} width={W} height={MID - 430} fill="url(#hautR)" />
          <rect x={700} y={500} width={260} height={300} fill="#1E1630" />
          <circle cx={830} cy={600} r={40} fill="#F0E0C0" opacity={0.85} />
          <rect y={MID - 100} width={W} height={100} fill="#2A1E30" />
          <rect x={80} y={MID - 170} width={520} height={90} rx={24} fill="#7A4A6A" />
          <Perso p={toi} look={TOI} expr={exprAt(f, [[0, { ...E.joie, fx: { joues: true } }], [tSait + 8, E.choc]])} blink={blinkAt(f, 2)} />
          <BullePensee k={kB} x={700} y={640} w={300} h={190} qx={hT.x + 90} qy={hT.y - 60}>
            <TeteEx x={700} y={650} s={0.72} />
            <Coeur x={770} y={570} s={1.1} />
          </BullePensee>
        </g>
        <g clipPath="url(#cBas)">
          <rect y={MID} width={W} height={H - MID} fill="url(#basR)" />
          <rect y={1560} width={W} height={400} fill="#121830" />
          <rect x={60} y={1380} width={600} height={110} rx={30} fill="#3E3760" />
          <Perso p={lui} look={EX} expr={exprAt(f, [[0, { ...E.neutre, look: { x: 0.8, y: 0.2 } }], [arrive, E.ebahi]])} blink={blinkAt(f, 5)} />
          <Tel id="rg" cx={tcx} cy={tcy} w={220} h={400} rot={8} vibre={f >= arrive ? 1 : 0} f={f} heure="21:04">
            <g transform="translate(12 110)"><Pile f={f} times={[arrive]} w={196} max={1} /></g>
          </Tel>
        </g>
        <rect y={MID - 4} width={W} height={8} fill="#FFFFFF" />
        <Etiquette x={40} y={500} text="TOI" color={PECHE} />
        <Etiquette x={40} y={MID + 70} text="LUI" color={FROID} />
        <Signal f={f} t0={tSait - 12} dur={16} x0={760} y0={760} x1={tcx} y1={tcy - 60} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— La promesse : il débarque à minuit ———

const Horloge: React.FC<{ x: number; y: number; k: number; texte: string; color?: string; s?: number }> = ({ x, y, k, texte, color = ROUGE, s = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * s})`}>
      <rect x={-190} y={-80} width={380} height={160} rx={30} fill="#0D0D12" stroke="#3A3A48" strokeWidth={8} />
      <text y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={124} fill={color} style={{ filter: `drop-shadow(0 0 14px ${color})` }}>{texte}</text>
    </g>
  );
};

const PALIER = 1580;
const Palier: React.FC<{ ouvert?: number; clair?: boolean }> = ({ ouvert = 0, clair }) => (
  <g>
    <rect width={W} height={H} fill={clair ? "#2E2A3E" : "#1C1A28"} />
    <rect y={PALIER} width={W} height={H - PALIER} fill="#141220" />
    {/* porte */}
    <rect x={150} y={PALIER - 820} width={400} height={820} fill="#0A0910" />
    <path d={`M 150 ${PALIER - 820} L ${150 + 400 * ouvert} ${PALIER - 820} L ${150 + 400 * ouvert} ${PALIER} L 150 ${PALIER} Z`} fill="#F6D9A0" opacity={0.85} />
    <rect x={150 + 400 * ouvert} y={PALIER - 820} width={400 * (1 - ouvert) + 2} height={820} fill="#6A4A34" />
    {ouvert < 0.5 && (
      <g>
        <rect x={190} y={PALIER - 780} width={320} height={300} rx={8} fill="none" stroke="#54392A" strokeWidth={10} />
        <rect x={190} y={PALIER - 420} width={320} height={340} rx={8} fill="none" stroke="#54392A" strokeWidth={10} />
        <circle cx={500} cy={PALIER - 430} r={16} fill="#C9A24A" />
        <circle cx={350} cy={PALIER - 600} r={10} fill="#C9A24A" />
      </g>
    )}
    <rect x={136} y={PALIER - 834} width={428} height={834} fill="none" stroke="#2A2030" strokeWidth={22} />
    {/* sonnette et applique */}
    <rect x={610} y={PALIER - 470} width={34} height={54} rx={6} fill="#C9C4D2" />
    <circle cx={627} cy={PALIER - 443} r={9} fill={ROUGE} />
    <ellipse cx={850} cy={PALIER - 760} rx={60} ry={28} fill="#F6D9A0" opacity={0.9} />
    <ellipse cx={850} cy={PALIER - 700} rx={220} ry={260} fill="#F6D9A0" opacity={0.08} />
  </g>
);

export const Promesse: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tNuit = mot(p, "s05", 2);
  const tPreuve = mot(p, "s05", 9);
  const arrivee = Math.min(30, d * 0.4);
  const x = interpolate(f, [0, arrivee], [1180, 760], clamp);
  const pose = f < arrivee ? walkPose(f, 0.4) : poseAt(f, FPS, [[arrivee, POSES.debout], [tPreuve - 6, P.montre]]);
  const pl: Place = { x, y: PALIER, scale: 1.1, facing: -1, pose };
  const main = jointWorld(pl, "handFront");
  const kT = ressort(f - tPreuve + 6, 220, 12);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.08} origin="50% 55%">
        <Svg>
          <Palier />
          <Perso p={pl} look={EX} expr={exprAt(f, [[0, E.concentre], [tPreuve, E.sournois]])} blink={blinkAt(f, 1)} />
          {kT > 0.01 && (
            <g transform={`translate(${main.x - 40} ${main.y - 60}) scale(${kT})`}>
              <Lueur x={0} y={0} r={200} k={1.4} />
              <Tel id="pm" cx={0} cy={-120} w={170} h={300} rot={-6} f={f} vibre={0.5} heure="00:00">
                <Badge x={120} y={170} n="?!" size={70} />
              </Tel>
            </g>
          )}
          <Horloge x={540} y={560} k={ressort(f - tNuit, 260, 12)} texte="00:00" />
          <TamponSvg f={f - tPreuve - 4} x={760} y={1010} text="LA PREUVE" color={ROUGE} size={66} angle={-8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le serment ———

const SOLC = 1560;
export const Jure: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tJure = mot(p, "s06", 3);
  const tTel = mot(p, "s07", 4);
  const tDnd = mot(p, "s07", 6);
  const t3 = p.s.s08 ?? d - 50;
  const tLui = mot(p, "s08", 5);
  const pose = poseAt(f, FPS, [[0, POSES.debout], [Math.max(0, tJure - 6), P.jure], [tTel - 4, P.tel], [t3 + 6, P.tient], [tLui - 2, P.gene]]);
  const pl: Place = { x: 340, y: SOLC, scale: 1.2, facing: 1, pose };
  const hT = jointWorld(pl, "head");
  const expr = exprAt(f, [[0, E.concentre], [tJure, E.fier], [tTel, { ...E.concentre, look: { x: 0.8, y: 0.6 } }], [t3, E.fier], [tLui, E.panique]]);
  const kTel = ressort(f - tTel + 2, 200, 14) * (f < t3 + 4 ? 1 : 1 - lin(f, t3 + 4, t3 + 12));
  const on = lin(f, tDnd, tDnd + 8);
  const compte = f >= t3 && f < tLui ? 3 - Math.min(2, Math.floor(((f - t3) / Math.max(1, tLui - t3)) * 3)) : 0;
  return (
    <AbsoluteFill>
      <Chambre blur={14} />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.2)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="40% 50%">
        <Svg>
          <Perso p={pl} look={TOI} expr={expr} blink={blinkAt(f, 2)} />
          {f < t3 && <Fixe f={f - tJure} x={640} y={640} text="PLUS JAMAIS." color={JAUNE} size={88} rot={-6} />}
          {kTel > 0.01 && (
            <g transform={`translate(780 ${980 + (1 - kTel) * 900})`}>
              <Tel id="dnd" cx={0} cy={0} w={380} h={680} rot={4} f={f} heure="20:31">
                <g transform="translate(20 240)"><Interrupteur w={340} on={on} /></g>
                {on > 0.5 && <text x={190} y={460} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#D8CCF8">RIEN NE PASSERA.</text>}
              </Tel>
            </g>
          )}
          {compte > 0 && <Fixe key={compte} f={f - t3 - (3 - compte) * ((tLui - t3) / 3)} x={760} y={900} text={`${compte}…`} color={CREME} size={150} />}
          <BullePensee k={ressort(f - tLui, 240, 11)} x={760} y={720} w={330} h={210} qx={hT.x + 100} qy={hT.y - 90}>
            <TeteEx x={760} y={730} s={0.8} />
            <Coeur x={850} y={640} s={1.2} />
          </BullePensee>
          <Pop f={f - tLui - 6} x={780} y={1020} text="+1 NOTIF" color={ROSE} size={70} dur={40} rot={6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Gabarit : la cassette audio ———

type Icone = "note" | "sweat" | "photo";
const IconeEtiquette: React.FC<{ type: Icone }> = ({ type }) => {
  if (type === "note")
    return (
      <g fill="#2A3A8A">
        <ellipse cx={-14} cy={26} rx={18} ry={13} transform="rotate(-20 -14 26)" />
        <ellipse cx={34} cy={16} rx={18} ry={13} transform="rotate(-20 34 16)" />
        <rect x={0} y={-36} width={7} height={62} />
        <rect x={48} y={-46} width={7} height={62} />
        <path d="M 0 -36 L 55 -46 L 55 -32 L 0 -22 Z" />
      </g>
    );
  if (type === "sweat")
    return (
      <g>
        <path d="M -40 -30 L -14 -44 Q 8 -26 30 -44 L 56 -30 L 74 18 L 52 26 L 46 6 L 46 52 L -30 52 L -30 6 L -36 26 L -58 18 Z" fill="#C8413B" />
        <path d="M -14 -44 Q 8 -10 30 -44" fill="none" stroke="#8A2A26" strokeWidth={5} />
      </g>
    );
  return (
    <g>
      <rect x={-50} y={-44} width={110} height={96} rx={8} fill="#FFFFFF" stroke="#2A3A8A" strokeWidth={5} />
      <rect x={-40} y={-34} width={90} height={62} fill="#8FB3E8" />
      <circle cx={-10} cy={-4} r={14} fill={C.silhouette} />
      <circle cx={24} cy={-4} r={14} fill={C.silhouette} />
      <Coeur x={7} y={-26} s={0.5} />
    </g>
  );
};

const Bobine: React.FC<{ x: number; y: number; r: number; a: number; plein: number }> = ({ x, y, r, a, plein }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r * (0.55 + 0.45 * plein)} fill="#3A2418" />
    <circle r={r * 0.5} fill="#EDE6D6" />
    <g transform={`rotate(${a})`}>
      {[0, 60, 120, 180, 240, 300].map((t) => (
        <rect key={t} x={-5} y={-r * 0.42} width={10} height={r * 0.16} fill="#3A3640" transform={`rotate(${t})`} />
      ))}
    </g>
    <circle r={r * 0.22} fill="#3A3640" />
  </g>
);

export const CarteCassette: React.FC<PlanProps & { n: number; sujet: string; icone: Icone; idc: string }> = (p) => {
  const { f, d, n, sujet, icone, idc } = p;
  const kM = ressort(f + 5, 150, 11);
  const balance = Math.sin(f / 5) * 5 * Math.exp(-f / 18);
  const tSujet = Math.min(mot(p, idc, 3), d - 24);
  const X = 540;
  const Y = 880;
  const CW = 880;
  const CH = 560;
  const ecrit = lin(f, 4, 16);
  const kS = ressort(f - tSujet, 260, 11);
  const a = f * 9;
  const tremble = f >= tSujet + 6 ? Math.sin(f * 2.6) * 2 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #4A2C46 0%, #24162A 60%, #0E0A14 100%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%">
        <Svg>
          <defs>
            <clipPath id={`ecrit${n}`}><rect x={X - 330} y={Y - 250} width={660 * ecrit} height={120} /></clipPath>
          </defs>
          <g transform={`translate(${tremble} ${(1 - kM) * -1500}) rotate(${balance - 2} ${X} ${Y})`}>
            <rect x={X - CW / 2 + 18} y={Y - CH / 2 + 24} width={CW} height={CH} rx={36} fill="#000" opacity={0.45} />
            {/* boîtier */}
            <rect x={X - CW / 2} y={Y - CH / 2} width={CW} height={CH} rx={36} fill="#2B2833" stroke="#4A4656" strokeWidth={6} />
            {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
              <g key={i} transform={`translate(${X + sx * (CW / 2 - 34)} ${Y + sy * (CH / 2 - 34)})`}>
                <circle r={12} fill="#55505E" />
                <path d="M -7 0 L 7 0" stroke="#2B2833" strokeWidth={3} />
              </g>
            ))}
            {/* étiquette */}
            <rect x={X - CW / 2 + 50} y={Y - CH / 2 + 40} width={CW - 100} height={CH - 170} rx={18} fill={CREME} />
            <rect x={X - CW / 2 + 50} y={Y - CH / 2 + 196} width={CW - 100} height={26} fill={ROSE} />
            <rect x={X - CW / 2 + 50} y={Y - CH / 2 + 222} width={CW - 100} height={14} fill="#F0A85A" />
            {[0, 1].map((i) => (
              <line key={i} x1={X - 320} y1={Y - 160 + i * 0} x2={X + 330} y2={Y - 160} stroke="#C9C0B0" strokeWidth={2} opacity={i ? 0 : 1} />
            ))}
            <text x={X - CW / 2 + 74} y={Y - CH / 2 + 86} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#8A8070">A</text>
            <g clipPath={`url(#ecrit${n})`}>
              <text x={X - 300} y={Y - 158} fontFamily={FONT} fontWeight={900} fontSize={96} fill="#2A3A8A" transform={`rotate(-2 ${X} ${Y - 190})`}>{`PENSÉE N°${n}`}</text>
            </g>
            {/* fenêtre et bobines */}
            <rect x={X - 250} y={Y - 50} width={500} height={150} rx={60} fill="#151219" stroke="#5A5464" strokeWidth={5} />
            <path d={`M ${X - 140} ${Y + 92} L ${X - 90} ${Y + 100} L ${X + 90} ${Y + 100} L ${X + 140} ${Y + 92}`} stroke="#3A2418" strokeWidth={8} fill="none" />
            <Bobine x={X - 150} y={Y + 25} r={62} a={a} plein={1 - lin(f, 0, d, 0, 0.5)} />
            <Bobine x={X + 150} y={Y + 25} r={62} a={a} plein={0.3 + lin(f, 0, d, 0, 0.5)} />
            <rect x={X - 60} y={Y} width={120} height={50} rx={10} fill="#2B2833" />
            {/* bas trapézoïdal */}
            <path d={`M ${X - 300} ${Y + CH / 2} L ${X - 250} ${Y + 150} L ${X + 250} ${Y + 150} L ${X + 300} ${Y + CH / 2} Z`} fill="#3A3644" />
            {[-180, -60, 60, 180].map((dx) => <circle key={dx} cx={X + dx} cy={Y + 215} r={14} fill="#1A1820" />)}
            {/* icône du sujet, cœur au feutre */}
            <g transform={`translate(${X + 290} ${Y - 70}) scale(${ressort(f - tSujet, 300, 10)})`}><IconeEtiquette type={icone} /></g>
            <path d={`M ${X - 300} ${Y - 70} C ${X - 330} ${Y - 100} ${X - 300} ${Y - 130} ${X - 280} ${Y - 104} C ${X - 260} ${Y - 130} ${X - 230} ${Y - 100} ${X - 260} ${Y - 70} Z`}
              fill="none" stroke={ROUGE} strokeWidth={6} strokeDasharray={200} strokeDashoffset={200 * (1 - lin(f, 12, 22))} />
          </g>
          {/* pastille du sujet */}
          {kS > 0.01 && (
            <g transform={`translate(${X} ${Y + CH / 2 + 110}) scale(${kS}) rotate(-3)`}>
              <rect x={-(sujet.length * 30 + 70)} y={-62} width={(sujet.length * 30 + 70) * 2} height={124} rx={62} fill={ROSE} stroke={NOIR} strokeWidth={8} />
              <text y={28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill="#FFFFFF" stroke={NOIR} strokeWidth={10} paintOrder="stroke fill">{sujet}</text>
            </g>
          )}
          {/* voyant play */}
          <g transform={`translate(${X + 360} ${Y - 380})`} opacity={f > 18 ? 1 : 0}>
            <circle r={28} fill={ROUGE} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 6))} />
            <text x={44} y={14} fontFamily={FONT} fontWeight={900} fontSize={40} fill={CREME}>REC</text>
          </g>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Pensée 1 : la chanson au supermarché ———

const SOLS = 1590;
const FondSuper: React.FC = () => (
  <AbsoluteFill>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ filter: "blur(9px)", transform: "scale(1.04)" }}>
      <rect width={W} height={H} fill="#3A4252" />
      {[0, 1, 2].map((i) => <rect key={i} x={80 + i * 340} y={470} width={240} height={26} rx={12} fill="#F4F0E0" opacity={0.85} />)}
      {[0, 1].map((side) => (
        <g key={side}>
          {[0, 1, 2, 3, 4].map((r) => (
            <g key={r}>
              <rect x={side ? 620 : -40} y={700 + r * 160} width={500} height={14} fill="#5A6070" />
              {Array.from({ length: 9 }, (_, i) => (
                <rect key={i} x={(side ? 630 : -30) + i * 54} y={700 + r * 160 - 100 + ((i * 37 + r * 13) % 30)} width={44} height={100 - ((i * 37 + r * 13) % 30)} rx={6}
                  fill={["#D8343A", "#F5C530", "#2FB357", "#306CD8", "#F08A2E", "#E8728A"][(i + r * 2 + side) % 6]} opacity={0.75} />
              ))}
            </g>
          ))}
        </g>
      ))}
      <rect y={SOLS} width={W} height={H - SOLS} fill="#5A5E66" />
      <rect y={SOLS} width={W} height={8} fill="#3A3E46" />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(6,5,12,0.6) 100%)" }} />
  </AbsoluteFill>
);

const Caddie: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#C9CED8" strokeWidth={8} fill="none" strokeLinejoin="round">
    <path d="M -10 -330 L 20 -330 L 60 -120 L 340 -120 L 380 -300 L 40 -300" />
    {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={80 + i * 50} y1={-300} x2={84 + i * 46} y2={-120} strokeWidth={4} />)}
    <line x1={48} y1={-210} x2={360} y2={-210} strokeWidth={4} />
    <path d="M 60 -120 L 80 -40 L 330 -40" />
    <circle cx={100} cy={-18} r={18} fill="#2A2A36" />
    <circle cx={310} cy={-18} r={18} fill="#2A2A36" />
    <rect x={120} y={-290} width={60} height={110} rx={6} fill="#F5C530" stroke="none" opacity={0.85} />
    <rect x={200} y={-260} width={90} height={80} rx={6} fill="#2FB357" stroke="none" opacity={0.85} />
  </g>
);

const Notes: React.FC<{ f: number; x: number; y: number; k: number; dir?: number; n?: number }> = ({ f, x, y, k, dir = 1, n = 6 }) => {
  if (k <= 0.01) return null;
  return (
    <g opacity={k}>
      {Array.from({ length: n }, (_, i) => {
        const t = ((f + i * 11) % 44) / 44;
        const xx = x + dir * t * 320 + Math.sin(f / 6 + i) * 30;
        const yy = y - t * 260 + i * 12;
        return <text key={i} x={xx} y={yy} fontSize={54 + (i % 3) * 14} fill={i % 2 ? JAUNE : ROSE} opacity={1 - t} fontWeight={900}>{i % 2 ? "♪" : "♫"}</text>;
      })}
    </g>
  );
};

export const Chanson: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tRadio = mot(p, "s09", 3);
  const tTiens = mot(p, "s10", 0);
  const tChante = mot(p, "s10", 6);
  const tFort = mot(p, "s10", 7);
  const pousse = f < tChante;
  const x = pousse ? interpolate(f, [0, tChante], [180, 300], clamp) : 300;
  const pose = pousse ? withLean(P.caddie, Math.sin(f / 4) * 1.5) : poseAt(f, FPS, [[tChante, P.caddie], [tChante + 2, P.chante]], 260);
  const pl: Place = { x, y: SOLS, scale: 1.1, facing: 1, pose };
  const chrono = f >= tTiens && f < tChante ? Math.max(0, 10 - Math.floor(((f - tTiens) / Math.max(1, tChante - tTiens)) * 10)) : -1;
  const expr = exprAt(f, [[0, E.neutre], [tRadio + 4, E.inquiet], [tTiens, { ...E.concentre, fx: { sueur: true } }],
    [tChante, { eyes: "rire", browY: -0.08, browTilt: -24, mouth: "cri", fx: { larmes: "cascade" } } as Expression]]);
  const passant: Place = { x: 900, y: SOLS - 60, scale: 0.75, facing: -1, pose: POSES.debout };
  return (
    <AbsoluteFill>
      <FondSuper />
      <Camera f={f} d={d} from={1} to={1.07} origin="40% 55%" shake={f >= tFort ? 6 : 0}>
        <Svg>
          {/* haut-parleur au plafond */}
          <g transform="translate(540 520)">
            <rect x={-70} y={-30} width={140} height={60} rx={14} fill="#2A2A36" />
            <circle r={20} fill="#55505E" />
          </g>
          <Notes f={f} x={540} y={640} k={lin(f, tRadio - 4, tRadio + 6)} dir={-1} n={4} />
          <g style={{ filter: "blur(2px)" }}>
            <Perso p={passant} look={PASSANT} expr={f >= tFort ? { ...E.choc, look: { x: 0.8, y: 0 } } : E.neutre} blink={blinkAt(f, 7)} />
          </g>
          <Caddie x={x + 120} y={SOLS} s={1} />
          <Perso p={pl} look={TOI} expr={f >= tChante ? parle(f, tChante, d, expr) : expr} blink={blinkAt(f, 3)} />
          <Notes f={f} x={pl.x + 60} y={pl.y - 760} k={lin(f, tChante, tChante + 6)} n={8} />
          {chrono >= 0 && (
            <g transform={`translate(${x + 40} 640)`}>
              <circle r={86} fill="#0D0D12" stroke={chrono <= 3 ? ROUGE : JAUNE} strokeWidth={10} />
              <text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={86} fill={chrono <= 3 ? ROUGE : JAUNE}>{chrono}</text>
            </g>
          )}
          <Pop f={f - tRadio} x={700} y={760} text="VOTRE CHANSON" color={ROSE} size={66} dur={46} rot={-5} />
          <Fixe f={f - tFort} x={620} y={700} text="FORT." color={JAUNE} size={120} rot={-8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

export const ExBus: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const t47 = mot(p, "s11", 6);
  const tVille = mot(p, "s11", 5);
  const times = deluge(Math.max(0, tVille - 6), 47, Math.max(10, t47 - tVille + 10));
  const n = times.filter((t) => t <= f).length;
  const pl: Place = { x: 330, y: 1600, scale: 1.15, facing: 1, pose: withLean(P.tel, breathe(f)) };
  const main = jointWorld(pl, "handFront");
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: 0.8, y: 0.4 } }], [t47, E.ebahi]]);
  return (
    <AbsoluteFill>
      <Rue moment="soir" />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.25)" }} />
      <Camera f={f} d={d} from={1} to={1.06} origin="60% 50%">
        <Svg>
          <Lueur x={main.x + 100} y={main.y - 200} r={320} k={1.2} />
          <Perso p={pl} look={EX} expr={expr} blink={blinkAt(f, 6)} />
          <Tel id="bus" cx={main.x + 170} cy={main.y - 290} w={330} h={600} rot={6} vibre={n > 0 ? 1 : 0} f={f} heure="18:42">
            <g transform="translate(18 170)"><Pile f={f} times={times} w={294} max={4} /></g>
          </Tel>
          <circle cx={main.x + 4} cy={main.y + 2} r={18} fill={C.silhouette} />
          <Badge x={main.x + 330} y={main.y - 590} n={String(n)} k={n ? 1 : 0} size={80} />
          <Fixe f={f - t47} x={250} y={700} text="×47" color={ROSE} size={150} rot={-6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Pensée 2 : son sweat ———

const SweatRouge: React.FC<{ s?: number; rot?: number }> = ({ s = 1, rot = 0 }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <path d="M -70 -60 L -26 -84 Q 0 -60 26 -84 L 70 -60 L 110 30 L 72 46 L 60 8 L 60 120 L -60 120 L -60 8 L -72 46 L -110 30 Z" fill="#C8413B" stroke="#8A2A26" strokeWidth={6} />
    <path d="M -26 -84 Q 0 -30 26 -84" fill="none" stroke="#8A2A26" strokeWidth={6} />
    <rect x={-36} y={50} width={72} height={40} rx={8} fill="#A2302C" />
  </g>
);

const Armoire: React.FC<{ x: number; y: number; avecSweat: boolean }> = ({ x, y, avecSweat }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-980} width={420} height={980} fill="#4A3426" />
    <rect x={20} y={-960} width={380} height={940} fill="#1E1618" />
    <rect x={30} y={-880} width={360} height={10} fill="#8A8A96" />
    {[{ c: "#4F7A8E", x: 80 }, { c: "#D49A2E", x: 170 }, { c: "#7A5A9E", x: 330 }].map((v, i) => (
      <g key={i} transform={`translate(${v.x} -870)`}>
        <path d="M 0 0 L 0 18" stroke="#8A8A96" strokeWidth={5} />
        <path d="M -50 30 L -16 18 L 16 18 L 50 30 L 54 260 L -54 260 Z" fill={v.c} />
      </g>
    ))}
    {avecSweat && (
      <g transform="translate(250 -870)">
        <path d="M 0 0 L 0 18" stroke="#8A8A96" strokeWidth={5} />
        <g transform="translate(0 130) scale(0.9)"><SweatRouge /></g>
      </g>
    )}
    <path d="M 0 -980 L -150 -940 L -150 -40 L 0 0 Z" fill="#5A4030" />
    <circle cx={-120} cy={-480} r={10} fill="#C9A24A" />
  </g>
);

export const Sweat: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSweat = mot(p, "s12", 6);
  const tPrend = tSweat + 8;
  const tRenifle = mot(p, "s13", 2);
  const tFois = mot(p, "s13", 5);
  const pose = poseAt(f, FPS, [[0, P.debout], [tPrend - 6, P.tient], [tRenifle - 4, P.renifle]]);
  const pl: Place = { x: 380, y: SOLC, scale: 1.2, facing: 1, pose };
  const expr = exprAt(f, [[0, { ...E.neutre, look: { x: 0.8, y: 0 } }], [tSweat, { ...E.choc, look: { x: 0.8, y: -0.2 } }], [tPrend, { ...E.inquiet, look: { x: 0.6, y: 0.4 } }],
    [tRenifle, { eyes: "arc", browY: -0.04, browTilt: -12, mouth: "o", fx: { joues: true } } as Expression], [tFois + 4, E.gene]]);
  const tenu = f >= tPrend;
  const tH = jointWorld(pl, "head");
  return (
    <AbsoluteFill>
      <Chambre blur={14} />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.15)" }} />
      <Camera f={f} d={d} from={1} to={1.07} origin="45% 50%">
        <Svg>
          <Armoire x={650} y={SOLC} avecSweat={!tenu} />
          <Perso p={pl} look={TOI} expr={expr} blink={blinkAt(f, 2)} held={tenu ? <SweatRouge s={0.8} rot={f >= tRenifle - 4 ? -30 : 10} /> : undefined} />
          <Pop f={f - tSweat} x={850} y={600} text="SON SWEAT" color={ROUGE} size={70} dur={40} rot={6} />
          {f >= tRenifle && f < tFois + 30 && [0, 1, 2].map((i) => {
            const t = ((f - tRenifle + i * 9) % 27) / 27;
            return <Coeur key={i} x={tH.x + 140 + i * 40} y={tH.y - 120 - t * 160} s={1 + t} o={1 - t} />;
          })}
          <Fixe f={f - tRenifle} x={760} y={720} text="SNIIIF" color={CREME} size={92} rot={-6} />
          <Fixe f={f - tFois} x={300} y={600} text="1 FOIS…" color={JAUNE} size={80} rot={4} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le dîner de l'ex ———

const TABLE_Y = 1270;
export const Diner: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const t200 = mot(p, "s14", 5);
  const tDine = mot(p, "s14", 1);
  const tR = p.s.r1 ?? d - 40;
  const tRf = d - 6;
  const times = deluge(tDine, 40, Math.max(12, t200 - tDine + 10));
  const ex = assis(250, TABLE_Y + 60, 0.95, 1, withLean(f > tR - 10 ? { ...P.assisTable, head: 14, lean: 0 } : P.assisTable, breathe(f)));
  const lean = lin(f, t200, t200 + 10, 0, 1);
  const p1 = assis(860, TABLE_Y + 60, 0.95, -1, { ...P.assisTable, lean: 10 + lean * 18, head: 6 + lean * 14 });
  const p2: Place = { x: 600, y: TABLE_Y - 40, scale: 0.7, facing: -1, pose: { ...POSES.debout, lean: lean * 22, head: lean * 18 } };
  const n = times.filter((t) => t <= f).length;
  const exExpr = exprAt(f, [[0, E.joie], [tDine + 6, { ...E.choc, look: { x: 0.6, y: 0.8 } }], [t200, { ...E.gene, look: { x: 0.6, y: 0.6 } }]]);
  const p1Expr = parle(f, tR, tRf, exprAt(f, [[0, E.joie], [t200, { ...E.sournois, look: { x: 0.6, y: 0.8 } }]]));
  return (
    <AbsoluteFill>
      <Restaurant />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.18)" }} />
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 55%">
        <Svg>
          <g style={{ filter: "blur(1.5px)" }}>
            <Perso p={p2} look={POTE2} expr={exprAt(f, [[0, E.joie], [t200, { ...E.choc, look: { x: 0, y: 0.8 } }]])} blink={blinkAt(f, 9)} />
          </g>
          <Perso p={ex} look={EX} expr={exExpr} blink={blinkAt(f, 4)} />
          <Perso p={p1} look={POTE1} expr={p1Expr} blink={blinkAt(f, 8)} />
          {/* table */}
          <rect x={300} y={TABLE_Y} width={480} height={24} rx={8} fill="#EEE8DC" />
          <path d={`M 300 ${TABLE_Y + 20} L 780 ${TABLE_Y + 20} L 760 ${TABLE_Y + 150} L 320 ${TABLE_Y + 150} Z`} fill="#E4DCCC" />
          <rect x={530} y={TABLE_Y + 150} width={20} height={200} fill="#2A2026" />
          <ellipse cx={400} cy={TABLE_Y - 6} rx={60} ry={14} fill="#F8F4EC" />
          <ellipse cx={690} cy={TABLE_Y - 6} rx={60} ry={14} fill="#F8F4EC" />
          {/* téléphone posé, qui crache des notifications */}
          <g transform={`translate(${540 + (n ? (random(`d${f}`) - 0.5) * 10 : 0)} ${TABLE_Y - 8})`}>
            <rect x={-60} y={-12} width={120} height={16} rx={6} fill="#11131C" />
            <rect x={-54} y={-14} width={108} height={6} fill={n ? "#8FC8FF" : "#2A3050"} />
          </g>
          <g transform="translate(340 470)">
            <Pile f={f} times={times} w={400} max={3} gap={0.3} />
          </g>
          <Badge x={740} y={470} n={String(Math.min(200, n * 5))} k={n ? 1 : 0} size={64} />
          <Fixe f={f - t200} x={190} y={880} text="×200" color={ROSE} size={110} rot={-6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Pensée 3 : ses photos ———

const LIT_Y = 1360;
const LitDevant: React.FC<{ y?: number; x0?: number; x1?: number }> = ({ y = LIT_Y, x0 = -40, x1 = 760 }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={140} rx={26} fill="#2E3A6A" />
    <path d={`M ${x0} ${y + 10} Q ${(x0 + x1) / 2} ${y - 40} ${x1} ${y + 10} L ${x1} ${y + 70} L ${x0} ${y + 70} Z`} fill="#3E4C82" />
    <rect x={x0} y={y + 140} width={x1 - x0} height={H - y} fill="#241C26" />
  </g>
);

const Profil: React.FC<{ f: number; w: number; h: number; zoom: number; cible: number; analyse: number; compare: number }> = ({ f, w, h, zoom, cible, analyse, compare }) => {
  const py = h * 0.36;
  const ph = h * 0.5;
  return (
    <g>
      <rect width={w} height={h} fill="#F4F2F8" />
      <rect width={w} height={h * 0.07} fill="#E8E4EE" />
      <g transform={`translate(${w * 0.16} ${h * 0.17})`}>
        <circle r={w * 0.1} fill="#C9C4D2" />
        <TeteEx x={0} y={6} s={w * 0.00085} />
      </g>
      <text x={w * 0.32} y={h * 0.16} fontFamily={FONT} fontWeight={900} fontSize={w * 0.075} fill={NOIR}>@ton.ex</text>
      <text x={w * 0.32} y={h * 0.215} fontFamily={FONT} fontWeight={800} fontSize={w * 0.05} fill="#8A8592">en couple ♡</text>
      <defs>
        <clipPath id="photoP"><rect x={w * 0.05} y={py} width={w * 0.9} height={ph} rx={16} /></clipPath>
      </defs>
      <g clipPath="url(#photoP)">
        <g transform={`translate(${w * 0.68} ${py + ph * 0.42}) scale(${zoom}) translate(${-w * 0.68} ${-(py + ph * 0.42)})`}>
          <rect x={w * 0.05} y={py} width={w * 0.9} height={ph} fill="#8FB3E8" />
          <circle cx={w * 0.8} cy={py + ph * 0.18} r={w * 0.08} fill="#FFE8A8" />
          <rect x={w * 0.05} y={py + ph * 0.7} width={w * 0.9} height={ph * 0.3} fill="#E8D8A8" />
          <Stickman x={w * 0.34} y={py + ph * 1.02} scale={w * 0.00118} facing={1} pose={{ ...POSES.debout, armFront: [60, 10] }} expr={E.joie} outfit="pull" rims={RIM_F} tete={<Meche />} shadow={false} />
          <Stickman x={w * 0.68} y={py + ph * 1.02} scale={w * 0.00112} facing={-1} pose={{ ...POSES.debout, armFront: [60, 10] }} expr={E.joie} outfit={COPINE.outfit} rims={RIM_F} cheveux={COPINE.cheveux} shadow={false} />
          <Coeur x={w * 0.51} y={py + ph * 0.3} s={w * 0.0028} />
        </g>
      </g>
      {analyse > 0.01 && (
        <g opacity={analyse}>
          <circle cx={w * 0.66} cy={py + ph * 0.36} r={w * 0.2} fill="none" stroke={ROUGE} strokeWidth={8} strokeDasharray="20 10" strokeDashoffset={-f * 3} />
          <text x={w * 0.2} y={py + ph * 0.2} fontFamily={FONT} fontWeight={900} fontSize={w * 0.11} fill={ROUGE} stroke="#FFF" strokeWidth={6} paintOrder="stroke fill">?!</text>
        </g>
      )}
      {compare > 0.01 && (
        <g transform={`translate(${w * 0.06} ${py + ph + h * 0.02})`} opacity={compare}>
          {["ELLE", "TOI"].map((t, i) => (
            <g key={t} transform={`translate(0 ${i * h * 0.055})`}>
              <text y={h * 0.035} fontFamily={FONT} fontWeight={900} fontSize={w * 0.06} fill={NOIR}>{t}</text>
              <rect x={w * 0.22} y={0} width={w * 0.62} height={h * 0.04} rx={10} fill="#E0DCE6" />
              <rect x={w * 0.22} y={0} width={w * 0.62 * (i ? 0.5 + 0.1 * Math.sin(f / 4) : 0.5 + 0.1 * Math.cos(f / 5))} height={h * 0.04} rx={10} fill={i ? PECHE : ROSE} />
            </g>
          ))}
        </g>
      )}
    </g>
  );
};

export const Photos: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tAutre = mot(p, "s15", 8);
  const tZoom = mot(p, "s16", 1);
  const tCompare = mot(p, "s16", 3);
  const tAnalyse = mot(p, "s16", 5);
  const toi = assis(220, LIT_Y - 20, 0.95, 1, withLean(P.lit, breathe(f)));
  const expr = exprAt(f, [[0, { ...E.concentre, look: { x: 0.9, y: 0 } }], [tAutre, { ...E.choc, look: { x: 0.9, y: 0 } }], [tAutre + 14, E.rage], [tAnalyse, { ...E.rage, eyes: "geant" as const }]]);
  const zoom = 1 + 1.4 * ressort(f - tZoom, 120, 16) - 0.6 * ressort(f - tCompare, 120, 16);
  return (
    <AbsoluteFill>
      <Chambre blur={18} />
      <AbsoluteFill style={{ background: "rgba(3,4,12,0.55)" }} />
      <Camera f={f} d={d} from={1} to={1.06} origin="55% 50%">
        <Svg>
          <Lueur x={420} y={900} r={420} k={1.4} />
          <Perso p={toi} look={TOI_NUIT} expr={expr} blink={blinkAt(f, 3)} />
          <LitDevant x0={-40} x1={560} />
          <Tel id="ph" cx={740} cy={930} w={480} h={860} rot={3} f={f} heure="23:00">
            <g transform="translate(0 60)"><Profil f={f} w={480} h={800} zoom={zoom} cible={0} analyse={lin(f, tAnalyse, tAnalyse + 6)} compare={lin(f, tCompare, tCompare + 6)} /></g>
          </Tel>
          <Horloge x={260} y={560} k={ressort(f, 260, 12) * (1 - lin(f, tAutre + 10, tAutre + 18))} texte="23:00" color={CYAN} s={0.8} />
          <Pop f={f - tAutre} x={420} y={700} text="AVEC UNE AUTRE" color={ROUGE} size={60} dur={Math.max(10, tZoom - tAutre - 2)} rot={-6} />
          <Pop f={f - tZoom} x={300} y={760} text="ZOOM ×10" color={JAUNE} size={66} dur={22} rot={-4} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Son téléphone chauffe, la montre, la télé ———

const ASS = 1360;
const Canape: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => (
  <g>
    <rect x={x0 - 30} y={y - 6} width={x1 - x0 + 60} height={1580 - y} rx={26} fill="#4E4670" />
    <rect x={x0 - 60} y={y - 120} width={90} height={1580 - y + 80} rx={30} fill="#5A5180" />
  </g>
);
const DosCanape: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => (
  <rect x={x0 - 20} y={y - 300} width={x1 - x0 + 40} height={320} rx={40} fill="#3E3760" />
);
const Tele: React.FC<{ x: number; y: number; on: number; f: number }> = ({ x, y, on, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-20} y={330} width={40} height={130} fill="#1A1620" />
    <rect x={-150} y={450} width={300} height={24} rx={10} fill="#1A1620" />
    <rect x={-300} y={-10} width={600} height={360} rx={18} fill="#0D0D12" stroke="#3A3A48" strokeWidth={8} />
    <rect x={-280} y={10} width={560} height={320} rx={8} fill={on > 0.5 ? "#2A1E4A" : "#0B0B12"} />
    {on > 0.01 && (
      <g opacity={on}>
        <g transform={`translate(-250 ${110 + Math.sin(f / 3) * 4})`}><Notif w={500} /></g>
        <text x={0} y={290} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={JAUNE}>EN PLEIN ÉCRAN</text>
      </g>
    )}
  </g>
);

export const Surchauffe: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tChauffe = mot(p, "s17", 2);
  const tMille = mot(p, "s17", 3);
  const tEteint = mot(p, "s17", 6);
  const tMontre = mot(p, "s18", 1);
  const tTele = mot(p, "s18", 4);
  const eteint = f >= tEteint + 4;
  const chaud = lin(f, tChauffe - 6, tMille);
  const n = etat(p.o + f).v1;
  const pose = poseAt(f, FPS, [[0, P.assisTel], [tMontre - 4, { ...P.assisTel, armFront: [80, 70], head: 18 }], [tTele, P.assisPanique]]);
  const ex = assis(260, ASS, 0.95, 1, withLean(pose, breathe(f)));
  const main = jointWorld(ex, "handFront");
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: 0.8, y: 0.3 } }], [tChauffe, { ...E.panique, look: { x: 0.8, y: 0.3 } }], [tEteint, { ...E.sournois, look: { x: 0.8, y: 0.3 } }], [tMontre, { ...E.ebahi, look: { x: 0.8, y: 0.6 } }], [tTele, E.panique]]);
  const kM = ressort(f - tMontre, 260, 12) * (1 - lin(f, tTele + 6, tTele + 14));
  return (
    <AbsoluteFill>
      <Salon nuit />
      <AbsoluteFill style={{ background: "rgba(8,8,22,0.3)" }} />
      <Camera f={f} d={d} from={1} to={1.06} origin="45% 55%" shake={f >= tTele ? 5 : 0}>
        <Svg>
          <Tele x={790} y={760} on={lin(f, tTele, tTele + 4)} f={f} />
          {f >= tTele && <Lueur x={760} y={900} r={420} color="#B48CFF" k={1.4} />}
          <DosCanape x0={40} x1={520} y={ASS} />
          <Perso p={ex} look={EX} expr={expr} blink={blinkAt(f, 4)} />
          <Canape x0={40} x1={520} y={ASS} />
          {!eteint || f < tMontre - 4 ? (
            <g>
              <Tel id="ch" cx={main.x + 120} cy={main.y - 190} w={220} h={400} rot={10} vibre={eteint ? 0 : 1} f={f} chaud={chaud} eteint={eteint} heure="23:31">
                <text x={110} y={240} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill="#FFFFFF">{fmt(n)}</text>
                <text x={110} y={290} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#FFD0C0">NOTIFICATIONS</text>
              </Tel>
              {!eteint && chaud > 0.3 && [0, 1, 2, 3].map((i) => {
                const t = ((f + i * 8) % 32) / 32;
                return <circle key={i} cx={main.x + 120 + Math.sin(f / 5 + i) * 30} cy={main.y - 400 - t * 220} r={26 + t * 40} fill="#B8B4C0" opacity={(1 - t) * 0.5 * chaud} />;
              })}
            </g>
          ) : null}
          <Pop f={f - tChauffe} x={620} y={560} text="82 °C" color={ROUGE} size={90} dur={36} rot={-6} />
          <Pop f={f - tEteint - 4} x={600} y={560} text="OFF" color={CREME} size={90} dur={26} rot={4} />
          {/* la montre en gros plan */}
          {kM > 0.01 && (
            <g transform={`translate(560 830) scale(${kM}) rotate(${Math.sin(f * 2.4) * 3})`}>
              <rect x={-90} y={-330} width={180} height={660} rx={40} fill="#2A2A36" />
              <rect x={-190} y={-190} width={380} height={380} rx={90} fill="#11131C" stroke="#8A8A96" strokeWidth={14} />
              <rect x={-160} y={-160} width={320} height={320} rx={70} fill="#2A1E4A" />
              <circle cx={0} cy={-80} r={50} fill={ROSE} />
              <text x={0} y={-62} textAnchor="middle" fontSize={50}>💭</text>
              <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF">TON EX</text>
              <text x={0} y={80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF">PENSE</text>
              <text x={0} y={130} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF">À TOI</text>
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Minuit : on sonne ———

export const Sonnette: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSonne = mot(p, "s19", 2);
  const pose = poseAt(f, FPS, [[0, P.litDort], [tSonne + 2, P.litLeve]], 300);
  const toi = assis(320, LIT_Y - 20, 0.95, 1, pose);
  const expr = exprAt(f, [[0, { eyes: "demi", lid: 1, mouth: "trait" } as Expression], [tSonne + 2, E.panique]]);
  return (
    <AbsoluteFill>
      <Chambre blur={16} />
      <AbsoluteFill style={{ background: "rgba(3,4,12,0.6)" }} />
      <Camera f={f} d={d} from={1} to={1.08} origin="50% 55%" shake={f >= tSonne && f < tSonne + 20 ? 10 : 0}>
        <Svg>
          <Perso p={toi} look={TOI_NUIT} expr={expr} blink={0} />
          <LitDevant x0={60} x1={1100} />
          {/* table de nuit et réveil */}
          <rect x={780} y={1180} width={260} height={180} rx={10} fill="#3A2A30" />
          <Horloge x={910} y={1100} k={1} texte="00:00" s={0.6} />
          {f < tSonne && <Pop f={f} x={600} y={900} text="Z z z" color={CREME} size={70} dur={Math.max(10, tSonne)} rot={-8} />}
          <Fixe f={f - tSonne} x={560} y={700} text="DRIIING !" color={JAUNE} size={130} rot={-6} />
        </Svg>
      </Camera>
      <Flash f={f - tSonne} dur={5} />
    </AbsoluteFill>
  );
};

// ——— À la porte : la preuve, puis le retournement ———

const SceneP: React.FC<{ f: number; toiPose: Pose; toiExpr: Expression; exPose: Pose; exExpr: Expression; exHeld?: React.ReactNode; toiHeld?: React.ReactNode; children?: React.ReactNode }> = ({ f, toiPose, toiExpr, exPose, exExpr, exHeld, toiHeld, children }) => {
  const toi: Place = { x: 890, y: PALIER, scale: 1.1, facing: -1, pose: toiPose };
  const ex: Place = { x: 290, y: PALIER, scale: 1.1, facing: 1, pose: exPose };
  return (
    <Svg>
      <Palier ouvert={1} clair />
      <Lueur x={350} y={1100} color="#F6D9A0" r={360} k={1.2} />
      <Perso p={ex} look={EX} expr={exExpr} blink={blinkAt(f, 4)} held={exHeld} />
      <Perso p={toi} look={TOI_NUIT} expr={toiExpr} blink={blinkAt(f, 2)} held={toiHeld} />
      {children}
    </Svg>
  );
};

const PetitTel: React.FC<{ n?: string; vibre?: boolean; f: number; on?: number; dnd?: boolean }> = ({ n, vibre, f, on = 1, dnd }) => (
  <g transform={`translate(${vibre ? (random(`pt${f}`) - 0.5) * 10 : 0} -40)`}>
    <rect x={-50} y={-90} width={100} height={180} rx={18} fill="#11131C" stroke="#4A5068" strokeWidth={5} />
    <rect x={-42} y={-80} width={84} height={160} rx={12} fill="#2A2A5E" />
    {dnd && <path transform={`translate(0 -10) scale(1.4)`} d="M 4 -20 A 20 20 0 1 0 18 10 A 15 15 0 1 1 4 -20 Z" fill={on > 0.5 ? "#B8A4F8" : "#5A5480"} />}
    {n && <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF">{n}</text>}
  </g>
);

export const Porte: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tEcran = mot(p, "s20", 4);
  const tN = mot(p, "s20", 9);
  const tR = p.s.r2 ?? d - 40;
  const kTel = ressort(f - tEcran + 4, 200, 13);
  const exPose = poseAt(f, FPS, [[0, POSES.debout], [tEcran - 6, P.montre]]);
  const exExpr = parle(f, tR, d - 4, exprAt(f, [[0, E.neutre], [tEcran, E.sournois], [tR, { ...E.sournois, fx: { joues: true } }]]));
  const toiExpr = exprAt(f, [[0, E.choc], [tN, E.panique], [tR + 20, { ...E.gene, look: { x: 0.6, y: 0.2 } }]]);
  const toiPose = poseAt(f, FPS, [[0, POSES.debout], [tN, P.panique], [tR + 20, P.gene]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 50%">
        <SceneP f={f} toiPose={toiPose} toiExpr={toiExpr} exPose={exPose} exExpr={exExpr}>
          {kTel > 0.01 && (
            <g transform={`translate(590 ${740 + (1 - kTel) * 600}) scale(${kTel})`}>
              <Tel id="pr" cx={0} cy={0} w={290} h={500} rot={-4} f={f} heure="00:01" vibre={0.3}>
                <text x={145} y={230} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill={JAUNE}>{fmt(etat(p.o + f).v1)}</text>
                <text x={145} y={272} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={25} fill="#FFFFFF">NOTIFICATIONS</text>
                <g transform="translate(14 310)"><Notif w={262} /></g>
                <g transform="translate(14 390)" opacity={0.6}><Notif w={262} /></g>
              </Tel>
            </g>
          )}
          <TamponSvg f={f - tN - 6} x={590} y={820} text="LA PREUVE" color={ROUGE} size={56} angle={-10} />
        </SceneP>
      </Camera>
    </AbsoluteFill>
  );
};

export const Twist: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tNier = mot(p, "s21", 2);
  const tCoupe = mot(p, "s21", 5);
  const tExplose = mot(p, "s22", 2);
  const tN = mot(p, "s22", 7);
  const tLui = p.s.s23 ?? d - 50;
  const tFois = mot(p, "s23", 7);
  const toiPose = poseAt(f, FPS, [[0, P.gene], [tNier - 4, P.pointe], [tCoupe - 4, P.tel], [tExplose + 2, P.panique], [tLui + 6, P.fier]]);
  const toiExpr = exprAt(f, [[0, E.gene], [tNier, { ...E.sournois, look: { x: 0.8, y: 0 } }], [tCoupe, { ...E.concentre, look: { x: 0.8, y: 0.7 } }], [tExplose, E.ebahi], [tLui + 6, E.fier]]);
  const exExpr = exprAt(f, [[0, E.sournois], [tExplose + 4, E.choc], [tLui, { ...E.gene, fx: { joues: true, sueur: true } }]]);
  const exPose = poseAt(f, FPS, [[0, P.montre], [tExplose + 4, POSES.debout], [tLui, P.gene]]);
  const on = 1 - lin(f, tCoupe + 4, tCoupe + 10);
  const explose = f >= tExplose;
  const nb = Math.round(lin(f, tExplose, tN + 8, 0, 4213));
  const kInsert = ressort(f - tCoupe + 6, 220, 13) * (1 - lin(f, tExplose - 2, tExplose + 4));
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="60% 50%" shake={explose && f < tExplose + 24 ? 12 : 0}>
        <SceneP f={f} toiPose={toiPose} toiExpr={toiExpr} exPose={exPose} exExpr={exExpr}
          toiHeld={f >= tCoupe - 4 ? <PetitTel f={f} dnd on={on} vibre={explose} /> : undefined}>
          {/* insert : l'interrupteur qu'on coupe */}
          {kInsert > 0.01 && (
            <g transform={`translate(590 700) scale(${kInsert})`}>
              <Tel id="tw" cx={0} cy={0} w={330} h={470} rot={4} f={f} heure="00:02">
                <g transform="translate(15 190)"><Interrupteur w={300} on={on} /></g>
              </Tel>
            </g>
          )}
          {/* avalanche de notifications */}
          {explose && Array.from({ length: 34 }, (_, i) => {
            const t0 = tExplose + (i % 17) * 1.2;
            const u = (f - t0) / 40;
            if (u < 0) return null;
            const ang = (random(`a${i}`) - 0.5) * Math.PI * 1.4 - Math.PI / 2;
            const v = 700 + random(`v${i}`) * 700;
            const x = 820 + Math.cos(ang) * v * Math.min(u, 1.2);
            const y = 1000 + Math.sin(ang) * v * Math.min(u, 1.2) + 500 * u * u;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${(random(`r${i}`) - 0.5) * 60 + u * 40}) scale(${0.5 + random(`s${i}`) * 0.3})`} opacity={1 - lin(u, 1.0, 1.4)}>
                <g transform="translate(-170 -46)"><Notif w={340} /></g>
              </g>
            );
          })}
          {explose && (
            <g>
              <Fixe f={f - tExplose - 2} x={560} y={700} text={fmt(nb)} color={VERT} size={170} rot={-4} />
              <Fixe f={f - tExplose - 6} x={560} y={790} text="NOTIFS DE LUI" color={CREME} size={56} rot={-4} />
            </g>
          )}
          <Fixe f={f - tFois} x={170} y={830} text="+1" color={ROSE} size={140} rot={-8} />
        </SceneP>
      </Camera>
      <Flash f={f - tExplose} dur={6} />
    </AbsoluteFill>
  );
};
