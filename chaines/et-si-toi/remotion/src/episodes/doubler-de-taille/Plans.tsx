import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Chambre } from "../../decor/Chambre";
import { Rue } from "../../decor/Rue";
import { blinkAt, breathe, exprAt, poseAt, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, mixPose, solve, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS } from "../../theme";
import { Camera, FondNuit, Onde } from "../../ui/Habillage";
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
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const R = BONES.headR;

const RIM: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM2: Rim[] = [{ dx: 10, dy: -6, color: FROID }, { dx: -11, dy: -8, color: PECHE }];

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Heros: React.FC<{ t: Place; expr: Expression; f: number; held?: React.ReactNode; rims?: Rim[]; outfit?: Outfit; seed?: number; opacity?: number }> = ({
  t, expr, f, held, rims = RIM, outfit = "sweat", seed = 1, opacity,
}) => (
  <Stickman x={t.x} y={t.y} scale={t.scale} facing={t.facing} pose={t.pose} expr={expr} blink={blinkAt(f, seed)} outfit={outfit} rims={rims}
    held={held} shadow={false} opacity={opacity} />
);

const P = {
  debout: POSES.debout,
  surpris: POSES.surpris,
  etire: { ...POSES.debout, lean: -8, head: -14, armBack: [-168, -6], armFront: [168, 6] },
  joie: { ...POSES.debout, lean: -4, head: -8, armBack: [-150, 20], armFront: [150, 20] },
  fier: { ...POSES.debout, lean: -4, head: -8, armBack: [40, 100], armFront: [70, 40] },
  accroupi: { lean: 30, head: 6, armBack: [-24, 40], armFront: [165, 55], legBack: [56, -104], legFront: [72, -112] },
  quatre: { lean: 78, head: -58, armBack: [-62, -20], armFront: [-82, 10], legBack: [8, -96], legFront: [-6, -88] },
  quatre2: { lean: 78, head: -54, armBack: [-86, 12], armFront: [-60, -18], legBack: [-4, -88], legFront: [10, -96] },
  dunk: { ...POSES.debout, lean: 8, head: 16, armBack: [-24, 12], armFront: [48, 2] },
  pas1: { lean: 6, head: 2, armBack: [30, 15], armFront: [-30, 20], legBack: [-30, 12], legFront: [52, -60] },
  pas2: { lean: 6, head: 2, armBack: [-30, 20], armFront: [30, 15], legBack: [40, -50], legFront: [-26, 8] },
  tel: { ...POSES.debout, lean: 2, head: 16, armBack: [-14, 8], armFront: [36, 112] },
  mange: { ...POSES.debout, lean: -4, head: -6, armBack: [-14, 8], armFront: [52, 118] },
  coucou: { ...POSES.debout, lean: -2, head: -4, armBack: [-14, 8], armFront: [160, -30] },
  assisSol: { lean: 22, head: 18, armBack: [62, 40], armFront: [70, 30], legBack: [150, -122], legFront: [142, -116], crouch: 0 },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const EBAHI_SUEUR: Expression = { ...E.ebahi, fx: { eclat: true, sueur: true } };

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

const Etiq: React.FC<{ x: number; y: number; text: string; k: number; color?: string; fs?: number; fond?: string }> = ({ x, y, text, k, color = JAUNE, fs = 46, fond = "#0D0D12" }) => {
  if (k <= 0.01) return null;
  const w = text.length * fs * 0.64 + 50;
  const h = fs * 1.45;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.6)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={fond} stroke={color} strokeWidth={5} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

const Impact: React.FC<{ f: number; x: number; y: number; s?: number; color?: string }> = ({ f, x, y, s = 1, color = "#FFF4C8" }) => {
  if (f < 0 || f > 14) return null;
  const k = ressort(f, 300, 9);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} opacity={lin(f, 8, 14, 1, 0)}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const l2 = 58 + (i % 2) * 22;
        return <line key={i} x1={Math.cos(a) * 26} y1={Math.sin(a) * 26} x2={Math.cos(a) * l2} y2={Math.sin(a) * l2} stroke={color} strokeWidth={8} strokeLinecap="round" />;
      })}
    </g>
  );
};

const TamponSvg: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; angle?: number }> = ({ f, x, y, text, color = ROUGE, size = 70, angle = -10 }) => {
  if (f < 0) return null;
  const s = ressort(f, 260, 11);
  const sc = interpolate(s, [0, 1], [2.4, 1]);
  const w = text.length * size * 0.66 + size * 0.7;
  const h = size * 1.35;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${sc})`} opacity={Math.min(1, f / 3)}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * 0.16} fill="rgba(255,255,255,0.18)" stroke={color} strokeWidth={size * 0.1} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Flèche fine + étiquette (cote).
const Fleche: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; color?: string }> = ({ x1, y1, x2, y2, k, color = JAUNE }) => {
  if (k <= 0.01) return null;
  const x = x1 + (x2 - x1) * k;
  const y = y1 + (y2 - y1) * k;
  const a = Math.atan2(y2 - y1, x2 - x1);
  return (
    <g>
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={NOIR} strokeWidth={16} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x} y2={y} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <path transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI})`} d="M 6 0 L -26 -18 L -26 18 Z" fill={color} stroke={NOIR} strokeWidth={4} />
    </g>
  );
};

// ——— Monde ———

const CielEtoile: React.FC<{ n?: number; seed?: string; haut?: number }> = ({ n = 110, seed = "e", haut = 1920 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => (
      <circle key={i} cx={random(`${seed}x${i}`) * 1080} cy={random(`${seed}y${i}`) * haut} r={1.2 + random(`${seed}r${i}`) * 2.8}
        fill="#FFFFFF" opacity={0.25 + random(`${seed}o${i}`) * 0.6} />
    ))}
  </g>
);

const Espace: React.FC<{ lune?: boolean }> = ({ lune }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, #1C2350 0%, #0B0E22 58%, #04050C 100%)" }}>
    <Svg>
      <CielEtoile />
      {lune && (
        <g>
          <circle cx={920} cy={590} r={150} fill="#DDE4FF" opacity={0.12} style={{ filter: "blur(24px)" }} />
          <circle cx={920} cy={590} r={66} fill="#D9DCE6" />
          <circle cx={900} cy={570} r={14} fill="#B9BDCB" />
          <circle cx={942} cy={608} r={10} fill="#B9BDCB" />
          <circle cx={914} cy={620} r={7} fill="#B9BDCB" />
        </g>
      )}
    </Svg>
  </AbsoluteFill>
);

const CONTINENTS = [
  "M -0.55 -0.55 C -0.3 -0.75 0.05 -0.6 0.0 -0.35 C -0.05 -0.15 -0.3 -0.2 -0.35 0.05 C -0.4 0.25 -0.6 0.1 -0.65 -0.15 C -0.7 -0.35 -0.65 -0.45 -0.55 -0.55 Z",
  "M 0.2 -0.2 C 0.45 -0.3 0.7 -0.15 0.65 0.1 C 0.6 0.35 0.4 0.55 0.25 0.45 C 0.1 0.35 0.15 0.1 0.05 0 C 0 -0.1 0.1 -0.15 0.2 -0.2 Z",
  "M -0.3 0.4 C -0.15 0.35 0 0.5 -0.05 0.7 C -0.1 0.85 -0.3 0.8 -0.35 0.65 C -0.4 0.5 -0.38 0.43 -0.3 0.4 Z",
  "M 0.35 -0.75 C 0.55 -0.8 0.75 -0.6 0.6 -0.5 C 0.45 -0.42 0.3 -0.55 0.35 -0.75 Z",
  "M -0.95 0.1 C -0.85 0.0 -0.75 0.2 -0.8 0.35 C -0.85 0.45 -0.98 0.4 -0.95 0.1 Z",
];

// La Terre, vue de l'espace. rot décale les continents (rotation lente).
const Terre: React.FC<{ cx: number; cy: number; r: number; id: string; rot?: number; nuit?: boolean }> = ({ cx, cy, r, id, rot = 0, nuit }) => (
  <g>
    <defs>
      <clipPath id={`clipT${id}`}><circle cx={cx} cy={cy} r={r} /></clipPath>
      <radialGradient id={`oc${id}`} cx="40%" cy="25%" r="80%">
        <stop offset="0" stopColor={nuit ? "#1E3E72" : "#5DB2EC"} />
        <stop offset="0.6" stopColor={nuit ? "#122A52" : "#2668B4"} />
        <stop offset="1" stopColor={nuit ? "#081530" : "#0F3168"} />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r * 1.035} fill="#7FC4FF" opacity={0.35} style={{ filter: "blur(18px)" }} />
    <circle cx={cx} cy={cy} r={r} fill={`url(#oc${id})`} />
    <g clipPath={`url(#clipT${id})`}>
      {[-2, 0, 2].map((rep) => (
        <g key={rep} transform={`translate(${cx + (rot + rep) * r} ${cy}) scale(${r})`}>
          {CONTINENTS.map((d, i) => (
            <path key={i} d={d} fill={nuit ? "#1C3A2E" : i % 2 ? "#5AA05E" : "#4E9152"} />
          ))}
          <path d="M 0.3 -0.05 C 0.4 -0.1 0.5 0 0.45 0.1 C 0.38 0.18 0.28 0.08 0.3 -0.05 Z" fill={nuit ? "#2A3A2A" : "#C9AE72"} />
        </g>
      ))}
      <ellipse cx={cx} cy={cy - r} rx={r * 0.55} ry={r * 0.12} fill="#F4F8FF" opacity={0.9} />
      {Array.from({ length: 7 }, (_, i) => (
        <ellipse key={i} cx={cx + (random(`n${id}${i}`) - 0.5) * r * 1.8} cy={cy + (random(`m${id}${i}`) - 0.6) * r * 1.4} rx={r * (0.12 + random(`q${id}${i}`) * 0.18)}
          ry={r * 0.035} fill="#FFFFFF" opacity={nuit ? 0.12 : 0.45} />
      ))}
      {nuit && Array.from({ length: 70 }, (_, i) => (
        <circle key={i} cx={cx + (random(`lx${id}${i}`) - 0.5) * r * 1.6} cy={cy - r * 0.95 + random(`ly${id}${i}`) * r * 0.5}
          r={1.5 + random(`lr${id}${i}`) * 2.5} fill="#FFD27A" opacity={0.8} />
      ))}
      <circle cx={cx + r * 0.35} cy={cy + r * 0.35} r={r * 1.1} fill="#000" opacity={0.18} style={{ filter: `blur(${r * 0.2}px)` }} />
    </g>
  </g>
);

const Nuage: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = "#EEF0F8", o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={0} rx={120} ry={46} fill={c} />
    <circle cx={-50} cy={-24} r={46} fill={c} />
    <circle cx={20} cy={-40} r={58} fill={c} />
    <circle cx={74} cy={-14} r={40} fill={c} />
  </g>
);

const Immeuble: React.FC<{ x: number; y: number; w: number; n: number; he: number; c: string; allume?: number; fen?: string; cols?: number; eteint?: string }> = ({
  x, y, w, n, he, c, allume = n, fen = "#F6D27A", cols = 4, eteint = "#2A3048",
}) => {
  const ww = (w / cols) * 0.5;
  return (
    <g>
      <rect x={x} y={y - n * he} width={w} height={n * he} fill={c} />
      <rect x={x - 6} y={y - n * he - 10} width={w + 12} height={12} fill="#00000044" />
      {Array.from({ length: n }, (_, i) =>
        Array.from({ length: cols }, (__, j) => (
          <rect key={`${i}-${j}`} x={x + (w * (j + 0.5)) / cols - ww / 2} y={y - (i + 1) * he + he * 0.25} width={ww} height={he * 0.5} fill={i < allume ? fen : eteint} />
        )),
      )}
    </g>
  );
};

const Voiture: React.FC<{ x: number; y: number; L: number; c: string; alarme?: boolean; f?: number; saut?: number }> = ({ x, y, L, c, alarme, f = 0, saut = 0 }) => {
  const h = L * 0.36;
  const r = L * 0.085;
  const flash = alarme && Math.floor(f / 4) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y - saut})`}>
      <ellipse cx={L / 2} cy={saut + 2} rx={L * 0.5} ry={L * 0.03} fill="#000" opacity={0.3} />
      <path d={`M 0 ${-r} L 0 ${-h * 0.55} Q 0 ${-h * 0.62} ${L * 0.06} ${-h * 0.62} L ${L * 0.24} ${-h * 0.62} L ${L * 0.36} ${-h} L ${L * 0.7} ${-h} L ${L * 0.82} ${-h * 0.62} L ${L * 0.95} ${-h * 0.6} Q ${L} ${-h * 0.58} ${L} ${-h * 0.45} L ${L} ${-r} Z`}
        fill={c} stroke={NOIR} strokeWidth={L * 0.014} strokeLinejoin="round" />
      <path d={`M ${L * 0.27} ${-h * 0.65} L ${L * 0.375} ${-h * 0.93} L ${L * 0.52} ${-h * 0.93} L ${L * 0.52} ${-h * 0.65} Z`} fill="#A9CBE6" />
      <path d={`M ${L * 0.55} ${-h * 0.65} L ${L * 0.55} ${-h * 0.93} L ${L * 0.68} ${-h * 0.93} L ${L * 0.78} ${-h * 0.65} Z`} fill="#A9CBE6" />
      {[0.2, 0.8].map((u) => (
        <g key={u}>
          <circle cx={L * u} cy={-r} r={r} fill={NOIR} />
          <circle cx={L * u} cy={-r} r={r * 0.45} fill="#9AA0AE" />
        </g>
      ))}
      <rect x={L * 0.95} y={-h * 0.52} width={L * 0.05} height={h * 0.1} fill={flash ? "#FFB020" : "#FFE9A8"} />
      <rect x={0} y={-h * 0.52} width={L * 0.04} height={h * 0.1} fill={flash ? "#FFB020" : "#C8302C"} />
      {flash && (
        <g>
          <circle cx={L * 0.98} cy={-h * 0.47} r={L * 0.12} fill="#FFB020" opacity={0.45} style={{ filter: "blur(10px)" }} />
          <circle cx={L * 0.02} cy={-h * 0.47} r={L * 0.12} fill="#FFB020" opacity={0.45} style={{ filter: "blur(10px)" }} />
        </g>
      )}
    </g>
  );
};

// Petit humain (pour l'échelle), simple stickman miniature.
const Petit: React.FC<{ x: number; y: number; s: number; f: number; outfit?: Outfit; facing?: 1 | -1; pose?: Pose; expr?: Expression; seed?: number }> = ({
  x, y, s, f, outfit = "sweatRouge", facing = 1, pose = P.debout, expr = E.choc, seed = 3,
}) => <Stickman x={x} y={y} scale={s} facing={facing} pose={pose} expr={expr} blink={blinkAt(f, seed)} outfit={outfit} rims={[{ dx: -11, dy: -8, color: FROID }]} shadow={false} />;

// Notification de message (téléphone).
const Notif: React.FC<{ x: number; y: number; w: number; k: number; nom: string; lignes: string[]; couleur: string; initiale: string; nCar?: number; envoye?: boolean }> = ({
  x, y, w, k, nom, lignes, couleur, initiale, nCar = 999, envoye,
}) => {
  if (k <= 0.01) return null;
  const h = 150 + lignes.length * 58;
  let reste = nCar;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.5)}>
      <rect x={-w / 2 + 10} y={14} width={w} height={h} rx={40} fill="#000" opacity={0.35} />
      <rect x={-w / 2} y={0} width={w} height={h} rx={40} fill={envoye ? "#2F7BF2" : "#F5F3EF"} />
      <circle cx={-w / 2 + 70} cy={66} r={40} fill={envoye ? "#FFFFFF" : couleur} />
      <text x={-w / 2 + 70} y={82} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={envoye ? "#2F7BF2" : "#FFFFFF"}>{initiale}</text>
      <text x={-w / 2 + 130} y={64} fontFamily={FONT} fontWeight={900} fontSize={42} fill={envoye ? "#FFFFFF" : NOIR}>{nom}</text>
      <text x={-w / 2 + 130} y={100} fontFamily={FONT} fontWeight={800} fontSize={26} fill={envoye ? "#D8E6FF" : "#8A8478"}>{envoye ? "ENVOYÉ" : "MESSAGES · MAINTENANT"}</text>
      {lignes.map((l, i) => {
        const t = l.slice(0, Math.max(0, reste));
        reste -= l.length;
        return (
          <text key={i} x={-w / 2 + 40} y={170 + i * 58} fontFamily={FONT} fontWeight={800} fontSize={48} fill={envoye ? "#FFFFFF" : "#26222A"}>{t}</text>
        );
      })}
    </g>
  );
};

// Téléphone tenu (dans le repère de la main).
const Tel: React.FC<{ vibre?: number; s?: number }> = ({ vibre = 0, s = 1 }) => (
  <g transform={`scale(${s}) translate(${vibre} 0) rotate(-12)`}>
    <rect x={-26} y={-92} width={52} height={96} rx={10} fill="#1A1C24" stroke="#5A5E6E" strokeWidth={4} />
    <rect x={-20} y={-84} width={40} height={78} rx={6} fill="#6FA8FF" />
  </g>
);

// ——— Ouverture et fin : debout sur la Terre, dans l'espace ———

const ESP: Place = { x: 690, y: 1336, scale: 1.12, facing: -1, pose: P.surpris };
const ScEspace: React.FC<{ f: number; pose: Pose; expr: Expression; held?: React.ReactNode; children?: React.ReactNode }> = ({ f, pose, expr, held, children }) => (
  <AbsoluteFill>
    <Espace lune />
    <Svg>
      <Terre cx={540} cy={1946} r={612} id="esp" rot={0.15} />
      <text x={540} y={1590} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#FFFFFF" opacity={0.75} letterSpacing={6}>LA TERRE</text>
      <Heros t={{ ...ESP, pose: withLean(pose, breathe(f)) }} expr={expr} f={f} rims={RIM2} held={held} />
      {children}
    </Svg>
  </AbsoluteFill>
);

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.04} origin="55% 50%">
        <ScEspace f={f} pose={P.surpris} expr={EBAHI_SUEUR}>
          <Fleche x1={250} y1={1290} x2={250} y2={680} k={lin(f, 4, 24)} />
          <Etiq x={250} y={630} text="7 340 KM" k={ressort(f - 16, 260, 12)} fs={50} />
        </ScEspace>
      </Camera>
    </AbsoluteFill>
  );
};

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tVibre = mot(p, "s09b", 3);
  const tMere = mot(p, "s09b", 6);
  const tMsg = p.s["s09c"] ?? d - 60;
  const nCar = Math.floor(lin(f, tMsg, tMsg + 40, 0, 40));
  const vibre = f >= tVibre && f < tMere + 30 ? Math.sin(f * 2.4) * 5 : 0;
  const pose = poseAt(f, FPS, [[0, P.surpris], [10, P.debout], [tVibre - 4, P.tel], [d - 14, P.surpris]], 200);
  const expr = exprAt(f, [[0, E.ebahi], [14, E.inquiet], [tVibre, { ...E.choc, look: { x: 0.6, y: 0.7 } }], [tMsg + 6, { ...E.gene, look: { x: 0.6, y: 0.6 } }],
    [tMsg + 34, { ...E.ebahi, fx: { eclat: true } }], [d - 12, EBAHI_SUEUR]]);
  const kN = 0.82 * ressort(f - tMere, 220, 13) * lin(f, d - 10, d - 2, 1, 0);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.04} to={1.0} origin="55% 50%">
        <ScEspace f={f} pose={pose} expr={expr} held={f >= tVibre - 6 && f < d - 12 ? <Tel vibre={vibre} s={1.3} /> : undefined}>
          <Fleche x1={250} y1={1290} x2={250} y2={680} k={lin(f, 4, 24) * lin(f, tMere - 6, tMere, 1, 0)} />
          <Etiq x={250} y={630} text="7 340 KM" k={ressort(f - 16, 260, 12) * lin(f, tMere - 6, tMere, 1, 0)} fs={50} />
          {f >= tVibre && f < tMere + 20 && <Pop f={f - tVibre} x={430} y={760} text="BZZZ" color="#FFFFFF" size={56} dur={40} rot={-8} />}
          <Notif x={540} y={440} w={1000} k={kN} nom="MAMAN" initiale="M" couleur="#E8728A" lignes={["Mange un peu, tu es", "tout maigre."]} nCar={nCar} />
        </ScEspace>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Hier matin : la chambre ———

export const ChambrePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tM = mot(p, "s01b", 5);
  const pose = poseAt(f, FPS, [[0, P.etire], [tM - 6, P.debout]], 160);
  const expr = exprAt(f, [[0, { ...E.joie, mouth: "o" }], [tM - 4, { ...E.fier, look: { x: 0.8, y: -0.6 } }]]);
  const pxm = 436;
  const sol = 1560;
  const kTrait = lin(f, tM, tM + 10);
  return (
    <AbsoluteFill>
      <Chambre blur={10} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="55% 55%">
        <Svg>
          {/* lit */}
          <rect x={-40} y={1330} width={330} height={230} rx={20} fill="#3A4470" />
          <rect x={-40} y={1290} width={300} height={70} rx={30} fill="#D9DCEB" />
          <rect x={-40} y={1250} width={140} height={70} rx={30} fill="#F2F2F8" />
          {/* encadrement de porte, avec les marques de taille */}
          <rect x={690} y={sol - 2 * pxm - 30} width={240} height={30} fill="#8A5A3A" />
          <rect x={690} y={sol - 2 * pxm} width={30} height={2 * pxm} fill="#9C6A44" />
          <rect x={900} y={sol - 2 * pxm} width={30} height={2 * pxm} fill="#9C6A44" />
          <rect x={720} y={sol - 2 * pxm} width={180} height={2 * pxm} fill="#121626" />
          {[[1.1, "8 ANS"], [1.45, "12 ANS"]].map(([h, t]) => (
            <g key={t as string}>
              <line x1={684} y1={sol - (h as number) * pxm} x2={726} y2={sol - (h as number) * pxm} stroke="#2A1A10" strokeWidth={5} />
              <text x={736} y={sol - (h as number) * pxm + 10} fontFamily={FONT} fontWeight={800} fontSize={28} fill="#C9B79A">{t as string}</text>
            </g>
          ))}
          <line x1={684} y1={sol - 1.75 * pxm} x2={684 + 42 * kTrait} y2={sol - 1.75 * pxm} stroke={JAUNE} strokeWidth={7} strokeLinecap="round" />
          <Etiq x={810} y={sol - 1.75 * pxm} text="1,75 M" k={ressort(f - tM - 4, 260, 12)} fs={40} />
          <Heros t={{ x: 400, y: sol, scale: 1.25, facing: 1, pose: withLean(pose, breathe(f)) }} expr={expr} f={f} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La règle : ×2 toutes les heures ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const t = [0, mot(p, "s02", 3), mot(p, "s02", 5), mot(p, "s02", 7)];
  const base = 1290;
  const H1 = 102;
  const xs = [125, 245, 430, 770];
  const lab = ["7 H", "8 H", "9 H", "10 H"];
  const tailles = ["1,75 M", "3,5 M", "7 M", "14 M"];
  const exprs: Expression[] = [E.joie, E.choc, E.inquiet, EBAHI_SUEUR];
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.0} to={1.04} origin="50% 60%">
        <Svg>
          <line x1={40} y1={base} x2={1040} y2={base} stroke="#8FA3C8" strokeWidth={6} />
          {xs.map((x, i) => {
            const k = ressort(f - t[i], 220, 12);
            if (k <= 0.01) return null;
            const sc = ((H1 * 2 ** i) / 611) * k;
            return (
              <g key={i}>
                <Heros t={{ x, y: base, scale: sc, facing: 1, pose: i === 3 ? P.surpris : P.debout }} expr={exprs[i]} f={f} seed={i} />
                <text x={x} y={base + 52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF" opacity={k}>{lab[i]}</text>
                <text x={x} y={base - H1 * 2 ** i - 18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={i < 2 ? 26 : 36} fill={JAUNE} opacity={lin(f, t[i] + 6, t[i] + 12)}>{tailles[i]}</text>
                {i > 0 && <Pop f={f - t[i]} x={(xs[i] + xs[i - 1]) / 2 + 10} y={base - H1 * 2 ** (i - 1) - 40} text="×2" size={i === 3 ? 90 : 64} dur={60} />}
              </g>
            );
          })}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— 8 h : la tête au plafond ———

const PLAFOND = 690;
const SOL_CH = 1560;
// Pose et échelle telles que le haut de la tête reste sous le plafond.
const sousPlafond = (scale: number): Pose => {
  for (let i = 0; i <= 20; i++) {
    const pose = mixPose(P.debout, P.accroupi, i / 20);
    const j = solve(pose);
    const top = SOL_CH + (j.head.y - R) * scale;
    if (top >= PLAFOND + 6) return pose;
  }
  return P.accroupi;
};

export const Plafond: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const m0 = mot(p, "s03", 1);
  const m4 = mot(p, "s03", 4);
  const tC = mot(p, "s03", 7);
  const scale = f < m4 ? lin(f, m0, m4, 1.0, 1.36) : f < tC ? lin(f, m4, tC, 1.36, 1.43) : lin(f, tC, tC + 14, 1.43, 1.8);
  const pose = sousPlafond(scale);
  const expr = exprAt(f, [[0, E.choc], [m0, EBAHI_SUEUR], [tC, E.douleur], [tC + 22, { ...E.gene, look: { x: 0.2, y: -0.6 } }]]);
  const hx = 360;
  const tete = jointWorld({ x: hx, y: SOL_CH, scale, facing: 1, pose }, "head");
  const choc = f >= tC && f < tC + 6;
  const lampe = f >= tC ? Math.sin((f - tC) / 3) * 22 * Math.exp(-(f - tC) / 25) : 0;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.03} origin="50% 50%" shake={choc ? 14 : 0}>
        <AbsoluteFill style={{ background: "linear-gradient(#2A3358, #36406A)" }} />
        <Svg>
          <rect x={620} y={820} width={300} height={360} fill="#141A33" />
          <rect x={612} y={812} width={316} height={376} fill="none" stroke="#1C2240" strokeWidth={18} />
          <circle cx={770} cy={920} r={40} fill="#E8EEFF" opacity={0.8} />
          <rect x={0} y={SOL_CH} width={1080} height={400} fill="#1B2036" />
          {/* lit */}
          <rect x={760} y={1400} width={340} height={160} rx={16} fill="#3A4470" />
          <rect x={780} y={1370} width={300} height={50} rx={22} fill="#D9DCEB" />
          <Heros t={{ x: hx, y: SOL_CH, scale, facing: 1, pose }} expr={expr} f={f} />
          {/* plafond */}
          <rect x={0} y={0} width={1080} height={PLAFOND} fill="#20263F" />
          <rect x={0} y={PLAFOND - 26} width={1080} height={26} fill="#151A2E" />
          <g transform={`rotate(${lampe} 300 ${PLAFOND})`}>
            <line x1={300} y1={PLAFOND} x2={300} y2={PLAFOND + 120} stroke="#111" strokeWidth={5} />
            <path d={`M 250 ${PLAFOND + 160} L 270 ${PLAFOND + 120} L 330 ${PLAFOND + 120} L 350 ${PLAFOND + 160} Z`} fill="#E0A84A" />
            <circle cx={300} cy={PLAFOND + 166} r={16} fill="#FFF2C0" />
          </g>
          {f >= tC && (
            <g stroke="#0B0D18" strokeWidth={6} fill="none" strokeLinecap="round" opacity={lin(f, tC, tC + 3)}>
              <path d={`M ${tete.x} ${PLAFOND} l -40 -40 l 20 -30 l -30 -40`} />
              <path d={`M ${tete.x} ${PLAFOND} l 50 -30 l -10 -40 l 40 -30`} />
              <path d={`M ${tete.x} ${PLAFOND} l 10 -60`} />
            </g>
          )}
          <Impact f={f - tC} x={tete.x} y={PLAFOND + 10} s={1.6} />
          {f >= tC && Array.from({ length: 10 }, (_, i) => {
            const t2 = f - tC;
            return <circle key={i} cx={tete.x + (random(`pp${i}`) - 0.5) * 300} cy={PLAFOND + t2 * (3 + random(`pv${i}`) * 5) + 0.12 * t2 * t2} r={4 + random(`pr${i}`) * 5}
              fill="#C9C2B4" opacity={lin(t2, 20, 40, 0.9, 0)} />;
          })}
          <Pop f={f - tC - 2} x={Math.min(tete.x + 200, 900)} y={PLAFOND + 130} text="BONG !" size={72} />
          <Etiq x={170} y={980} text="3,50 M" k={ressort(f - m4, 260, 12)} fs={52} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Sortir à quatre pattes ———

export const Porte: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sol = 1300;
  const sc = 1.55;
  const x = lin(f, 0, d, 290, 470);
  const cyc = (Math.sin(f / 4) + 1) / 2;
  const pose = mixPose(P.quatre, P.quatre2, cyc);
  const pxm = (611 * sc) / 3.5;
  const porteH = 2.1 * pxm;
  const voisin = mot(p, "s03b", 6);
  return (
    <AbsoluteFill>
      <Rue moment="jour" floorY={sol} blur={12} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 60%">
        <Svg>
          <rect x={0} y={sol} width={1080} height={60} fill="#8E8A86" />
          <Heros t={{ x, y: sol, scale: sc, facing: 1, pose }} expr={exprAt(f, [[0, { ...E.gene, look: { x: 1, y: 0 } }], [voisin, { ...E.gene, look: { x: 1, y: -0.2 }, fx: { sueur: true, joues: true } }]])} f={f} />
          {/* façade de la maison, percée de la porte (à droite) */}
          <path fillRule="evenodd" fill="#C98A6A" d={`M -20 ${sol} L -20 ${sol - porteH - 260} L 560 ${sol - porteH - 260} L 560 ${sol} Z M 420 ${sol} L 420 ${sol - porteH} L 548 ${sol - porteH} L 548 ${sol} Z`} />
          <path d={`M -40 ${sol - porteH - 250} L 270 ${sol - porteH - 470} L 580 ${sol - porteH - 250} Z`} fill="#7A3E36" />
          <rect x={60} y={sol - porteH - 170} width={150} height={150} fill="#F2D9A0" stroke="#5A3A2A" strokeWidth={12} />
          <rect x={412} y={sol - porteH - 14} width={146} height={16} fill="#5A3A2A" />
          <rect x={548} y={sol - porteH} width={12} height={porteH} fill="#5A3A2A" />
          <rect x={408} y={sol - porteH} width={12} height={porteH} fill="#5A3A2A" />
          <Etiq x={484} y={sol - porteH - 60} text="2 M" k={ressort(f - 6, 260, 12)} fs={40} color="#FFFFFF" />
          <Petit x={1000} y={sol} s={(1.75 * pxm) / 611} f={f} facing={-1} pose={{ ...P.surpris, lean: -12 }} expr={{ ...E.choc, look: { x: 0, y: 0.5 } }} />
          {f >= voisin && <Pop f={f - voisin} x={1000} y={sol - 1.75 * pxm - 40} text="?!" size={70} color="#FFFFFF" />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— 9 h : le basket ———

export const Basket: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sol = 1500;
  const sc = 1.47;
  const pxm = (611 * sc) / 7;
  const tB = p.s["s04b"] ?? 60;
  const tPanier = mot(p, "s04b", 2);
  const rimY = sol - 3.05 * pxm;
  const rimX = 800;
  const pose = poseAt(f, FPS, [[0, P.joie], [tB - 6, P.dunk]], 180);
  const expr = exprAt(f, [[0, { ...E.joie, mouth: "cri" }], [tB, { ...E.concentre, look: { x: 1, y: 0.6 } }], [tPanier + 4, E.fier]]);
  const hero: Place = { x: 520, y: sol, scale: sc, facing: 1, pose };
  const main = jointWorld(hero, "handFront");
  const lache = tPanier - 2;
  const bx = f < lache ? main.x + 8 : rimX;
  const by = f < lache ? main.y + 18 : Math.min(sol - 22, rimY - 24 + 0.9 * (f - lache) * (f - lache));
  const enfants = [[690, -1], [980, -1], [130, 1]] as const;
  return (
    <AbsoluteFill>
      <Rue moment="jour" floorY={sol} blur={14} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="60% 60%">
        <Svg>
          <rect x={0} y={sol} width={1080} height={420} fill="#C4673E" />
          <line x1={0} y1={sol + 40} x2={1080} y2={sol + 40} stroke="#F4E9D8" strokeWidth={6} />
          {/* panier */}
          <rect x={900} y={rimY - 160} width={22} height={sol - rimY + 160} fill="#6A6E7A" />
          <rect x={730} y={rimY - 190} width={200} height={140} fill="#F4F4F8" stroke="#C8302C" strokeWidth={8} />
          <rect x={790} y={rimY - 120} width={80} height={60} fill="none" stroke="#C8302C" strokeWidth={6} />
          <path d={`M ${rimX - 52} ${rimY} L ${rimX - 36} ${rimY + 70} L ${rimX + 36} ${rimY + 70} L ${rimX + 52} ${rimY}`} fill="none" stroke="#F4F4F8" strokeWidth={5} />
          <line x1={rimX - 20} y1={rimY} x2={rimX - 14} y2={rimY + 70} stroke="#F4F4F8" strokeWidth={4} />
          <line x1={rimX + 20} y1={rimY} x2={rimX + 14} y2={rimY + 70} stroke="#F4F4F8" strokeWidth={4} />
          <Heros t={hero} expr={expr} f={f} />
          <circle cx={bx} cy={by} r={30} fill="#E8762E" stroke={NOIR} strokeWidth={5} />
          <path d={`M ${bx - 30} ${by} L ${bx + 30} ${by} M ${bx} ${by - 30} L ${bx} ${by + 30}`} stroke={NOIR} strokeWidth={3} />
          <ellipse cx={rimX} cy={rimY} rx={56} ry={12} fill="none" stroke="#E0502E" strokeWidth={9} />
          {enfants.map(([x, fa], i) => (
            <Petit key={i} x={x} y={sol} s={(1.35 * pxm) / 611} f={f} facing={fa as 1 | -1} outfit={i === 1 ? "sweatVert" : "sweatRouge"} seed={i + 4}
              pose={f >= tPanier + 4 ? P.joie : P.debout} expr={f >= tPanier + 4 ? E.joie : { ...E.ebahi, look: { x: 0, y: -1 } }} />
          ))}
          <Pop f={f - tPanier - 4} x={rimX - 10} y={rimY - 230} text="+2" size={90} />
          <Etiq x={250} y={600} text="7 M" k={ressort(f - mot(p, "s04", 2), 260, 12)} fs={52} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Les embouteillages, enjambés ———

export const Bouchons: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sol = 1500;
  const sc = 1.47;
  const pose = poseAt(f, FPS, [[0, P.pas1], [Math.round(d * 0.5), P.pas2]], 140);
  const x = lin(f, 0, d, 380, 620);
  const couleurs = ["#C8413B", "#3E7AC8", "#E8B23A", "#3E9A5A", "#7A5A9E"];
  return (
    <AbsoluteFill>
      <Rue moment="jour" floorY={sol - 40} blur={14} />
      <Camera f={f} d={d} from={1.02} to={1.06} origin="50% 60%">
        <Svg>
          <rect x={0} y={sol - 40} width={1080} height={460} fill="#4A4C56" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={i * 260 - 40} y={sol + 70} width={140} height={12} fill="#E8E2D2" />
          ))}
          {couleurs.map((c, i) => (
            <Voiture key={i} x={-120 + i * 250} y={sol} L={230} c={c} />
          ))}
          <Heros t={{ x, y: sol, scale: sc, facing: 1, pose }} expr={exprAt(f, [[0, { ...E.fier, look: { x: 0.5, y: 0.6 } }]])} f={f} />
          {[0, 2, 4].map((i) => (
            <Pop key={i} f={f - 6 - i * 8} x={-10 + i * 250} y={sol - 120} text="TUT !" size={44} color="#FFFFFF" dur={40} />
          ))}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le carnet de santé (cartes de mesure) ———

export const CarteCarnet: React.FC<PlanProps & { n: number; k: number; heureTxt: string; tailleTxt: string; idc: string; couleur: string }> = (p) => {
  const { f, d, n, k, heureTxt, tailleTxt, idc, couleur } = p;
  const kM = ressort(f, 150, 11);
  const balance = Math.sin(f / 5) * 5 * Math.exp(-f / 18);
  const tH = Math.max(6, Math.min(mot(p, idc, 3), d - 30));
  const tC = tH + 2;
  const tT = Math.max(tC + 14, d - 10);
  const X = 540;
  const T = 500;
  const CW = 860;
  const CH = 820;
  const gx0 = X - CW / 2 + 70;
  const gx1 = X + CW / 2 - 60;
  const gy0 = T + 440;
  const gy1 = T + 770;
  // courbe 2^x, échelle telle que les dernières heures crèvent le haut de la page
  const pts: [number, number][] = [];
  const vmax = 2 ** (k - 1.5);
  for (let i = 0; i <= 80; i++) {
    const u = (i / 80) * k;
    const x = gx0 + (u / k) * (gx1 - gx0) * 0.72;
    const y = gy1 - 18 - ((2 ** u - 1) / vmax) * (gy1 - gy0 - 30);
    pts.push([x, y]);
    if (y < T - 140) break;
  }
  const nPts = Math.max(2, Math.floor(lin(f, tC, tC + 14, 2, pts.length)));
  const vis = pts.slice(0, nPts);
  const [lx, ly] = vis[vis.length - 1];
  const [px, py] = vis[Math.max(0, vis.length - 2)];
  const ang = (Math.atan2(ly - py, lx - px) * 180) / Math.PI;
  const tCrev = tC + Math.round((pts.findIndex(([, y]) => y < T) / pts.length) * 14);
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, ${couleur}33 0%, transparent 55%)` }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%" shake={f >= tT && f < tT + 6 ? 8 : 0}>
        <Svg>
          <g transform={`translate(0 ${(1 - kM) * -1500}) rotate(${balance - 2} ${X} ${T})`}>
            <rect x={X - CW / 2 + 16} y={T + 22} width={CW} height={CH} rx={30} fill="#000" opacity={0.4} />
            <rect x={X - CW / 2} y={T} width={CW} height={CH} rx={30} fill={CREME} />
            <path d={`M ${X - CW / 2} ${T + 110} L ${X - CW / 2} ${T + 30} Q ${X - CW / 2} ${T} ${X - CW / 2 + 30} ${T} L ${X + CW / 2 - 30} ${T} Q ${X + CW / 2} ${T} ${X + CW / 2} ${T + 30} L ${X + CW / 2} ${T + 110} Z`} fill="#3D6FB0" />
            <text x={X} y={T + 74} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#FFFFFF" letterSpacing={6}>CARNET DE SANTÉ</text>
            <text x={X} y={T + 158} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={32} fill="#8A7E70" letterSpacing={4}>COURBE DE TAILLE</text>
            <text x={X} y={T + 262} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill={NOIR}>MESURE N°{n}</text>
            <g transform={`translate(${X} ${T + 350}) scale(${ressort(f - tH, 280, 12)})`}>
              <rect x={-(heureTxt.length * 17 + 50)} y={-42} width={heureTxt.length * 34 + 100} height={84} rx={42} fill={couleur} />
              <text x={0} y={17} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill="#FFFFFF" letterSpacing={2}>{heureTxt}</text>
            </g>
            {/* quadrillage du graphique */}
            {Array.from({ length: 12 }, (_, i) => (
              <line key={`v${i}`} x1={gx0 + (i * (gx1 - gx0)) / 11} y1={gy0} x2={gx0 + (i * (gx1 - gx0)) / 11} y2={gy1} stroke="#C8D6E8" strokeWidth={2} />
            ))}
            {Array.from({ length: 6 }, (_, i) => (
              <line key={`h${i}`} x1={gx0} y1={gy0 + (i * (gy1 - gy0)) / 5} x2={gx1} y2={gy0 + (i * (gy1 - gy0)) / 5} stroke="#C8D6E8" strokeWidth={2} />
            ))}
            <rect x={gx0} y={gy1 - 34} width={gx1 - gx0} height={24} fill={VERT} opacity={0.25} />
            <text x={gx1 - 10} y={gy1 - 42} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#3E8A55">NORMAL</text>
            <line x1={gx0} y1={gy1} x2={gx1} y2={gy1} stroke="#5A5048" strokeWidth={4} />
            <line x1={gx0} y1={gy0} x2={gx0} y2={gy1} stroke="#5A5048" strokeWidth={4} />
            <text x={gx0} y={gy1 + 36} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#5A5048">7 H</text>
            <text x={gx0 + (gx1 - gx0) * 0.72} y={gy1 + 36} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#5A5048">{heureTxt}</text>
          </g>
          {/* la courbe sort de la page : dessinée hors du balancement */}
          <g transform={`translate(0 ${(1 - kM) * -1500})`}>
            {f >= tC && (
              <g>
                <polyline points={vis.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke={NOIR} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
                <polyline points={vis.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke={ROUGE} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
                <path transform={`translate(${lx} ${ly}) rotate(${ang})`} d="M 14 0 L -30 -24 L -30 24 Z" fill={ROUGE} stroke={NOIR} strokeWidth={5} />
              </g>
            )}
            <Impact f={f - tCrev} x={pts.find(([, y]) => y < T)?.[0] ?? X} y={T} s={1.3} />
            <g transform={`translate(${gx0 + 40} ${gy0 + 110}) scale(${ressort(f - tC - 8, 260, 12)})`}>
              <text x={0} y={0} fontFamily={FONT} fontWeight={900} fontSize={tailleTxt.length > 6 ? 92 : 110} fill={ROUGE} stroke={CREME} strokeWidth={10} paintOrder="stroke fill">{tailleTxt}</text>
            </g>
            <TamponSvg f={f - tT} x={X + 170} y={gy0 + 190} text="HORS COURBE" color={ROUGE} size={58} angle={-12} />
          </g>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Midi : l'immeuble de 18 étages ———

export const ImmeublePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sol = 1500;
  const sc = 1.47;
  const pxm = (611 * sc) / 56;
  const he = 3 * pxm;
  const tI = mot(p, "s05", 3);
  const tE = mot(p, "s05", 6);
  const allume = Math.floor(lin(f, tI, tE + 6, 0, 18));
  const pose = poseAt(f, FPS, [[0, P.debout], [tI, P.fier]], 160);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#7FB2E0, #F3D9B8)" }} />
      <Svg>
        <g style={{ filter: "blur(8px)" }} opacity={0.7}>
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={i * 130 - 30} y={sol - 120 - (i * 53) % 140} width={110} height={300} fill="#9AA6BE" />
          ))}
        </g>
      </Svg>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 65%">
        <Svg>
          <rect x={0} y={sol} width={1080} height={420} fill="#5C5E68" />
          <Immeuble x={610} y={sol} w={300} n={18} he={he} c="#B9806A" allume={allume} fen="#FFE08A" eteint="#5A4A52" cols={4} />
          <Heros t={{ x: 360, y: sol, scale: sc, facing: 1, pose: withLean(pose, breathe(f)) }} expr={exprAt(f, [[0, { ...E.joie, look: { x: 0.8, y: 0 } }], [tI, E.fier]])} f={f} />
          {allume > 0 && <text x={960} y={sol - allume * he + he * 0.75} fontFamily={FONT} fontWeight={900} fontSize={44} fill={JAUNE} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">{allume}</text>}
          <Etiq x={760} y={sol - 18 * he - 70} text="18 ÉTAGES" k={ressort(f - tE - 6, 260, 12)} fs={40} />
          <Etiq x={200} y={560} text="56 M" k={ressort(f - 4, 260, 12)} fs={52} />
          {[[960, "#3E7AC8"], [80, "#C8413B"]].map(([x, c], i) => (
            <Voiture key={i} x={x as number} y={sol + 2} L={4.2 * pxm} c={c as string} />
          ))}
          {[180, 520, 1010].map((x, i) => (
            <Petit key={i} x={x} y={sol} s={(1.75 * pxm) / 611} f={f} seed={i} />
          ))}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le poids ×8 ———

const Cube: React.FC<{ x: number; y: number; a: number; c: string; grille?: boolean }> = ({ x, y, a, c, grille }) => {
  const k = 0.87;
  const L = `M ${x} ${y} L ${x - k * a} ${y - 0.5 * a} L ${x - k * a} ${y - 1.5 * a} L ${x} ${y - a} Z`;
  const Rr = `M ${x} ${y} L ${x + k * a} ${y - 0.5 * a} L ${x + k * a} ${y - 1.5 * a} L ${x} ${y - a} Z`;
  const T = `M ${x} ${y - a} L ${x - k * a} ${y - 1.5 * a} L ${x} ${y - 2 * a} L ${x + k * a} ${y - 1.5 * a} Z`;
  const h = a / 2;
  return (
    <g stroke={NOIR} strokeWidth={4} strokeLinejoin="round">
      <path d={L} fill={c} filter="brightness(0.8)" opacity={1} />
      <path d={L} fill="#000" opacity={0.18} />
      <path d={Rr} fill={c} />
      <path d={T} fill="#FFFFFF" opacity={0.0} />
      <path d={T} fill={c} />
      <path d={T} fill="#FFFFFF" opacity={0.25} />
      {grille && (
        <g fill="none" strokeWidth={3}>
          <path d={`M ${x} ${y - h} L ${x - k * a} ${y - 0.5 * a - h}`} />
          <path d={`M ${x - k * h} ${y - 0.5 * h} L ${x - k * h} ${y - 0.5 * h - a}`} />
          <path d={`M ${x} ${y - h} L ${x + k * a} ${y - 0.5 * a - h}`} />
          <path d={`M ${x + k * h} ${y - 0.5 * h} L ${x + k * h} ${y - 0.5 * h - a}`} />
          <path d={`M ${x - k * h} ${y - a - 0.5 * h} L ${x + k * h} ${y - 1.5 * a - 0.5 * h}`} />
          <path d={`M ${x + k * h} ${y - a - 0.5 * h} L ${x - k * h} ${y - 1.5 * a - 0.5 * h}`} />
        </g>
      )}
    </g>
  );
};

const POIDS = ["70 KG", "560 KG", "4,5 T", "36 T", "287 T", "2 294 T"];

export const Balance: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const etapes = [0, mot(p, "s05b", 5), mot(p, "s05b", 6), mot(p, "s05b", 7), mot(p, "s05b", 9), mot(p, "s05b", 10)];
  let i = 0;
  for (let k = 0; k < etapes.length; k++) if (f >= etapes[k]) i = k;
  const tCasse = p.s["s05c"] ?? 100;
  const tSurv = p.s["s05f"] ?? 140;
  const casse = f >= tCasse;
  const affiche = casse && f >= tSurv && Math.floor(f / 6) % 2 === 0 ? "ERREUR" : POIDS[i];
  const sol = 1270;
  const sc = 0.92;
  const pose = poseAt(f, FPS, [[0, P.debout], [tCasse, P.surpris]], 200);
  const expr = exprAt(f, [[0, { ...E.inquiet, look: { x: 0, y: 1 } }], [etapes[3], { ...E.choc, look: { x: 0, y: 1 } }], [tCasse, E.panique], [tSurv + 6, { ...E.gene, look: { x: 0, y: 1 } }]]);
  const enfonce = casse ? lin(f, tCasse, tCasse + 6, 0, 26) : 0;
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="55% 55%" shake={f >= tCasse && f < tCasse + 8 ? 14 : 0}>
        <Svg>
          {/* écran du pèse-personne, en grand */}
          <g transform={`translate(560 590)`}>
            <rect x={-330} y={-110} width={660} height={220} rx={30} fill="#1A1E26" stroke="#5A6070" strokeWidth={8} />
            <rect x={-300} y={-82} width={600} height={164} rx={14} fill={affiche === "ERREUR" ? "#3A1414" : "#1F3A2A"} />
            <text x={0} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={128} fill={affiche === "ERREUR" ? "#FF5A5A" : "#9CFFB0"}
              style={{ filter: `drop-shadow(0 0 12px ${affiche === "ERREUR" ? "#FF5A5A" : "#9CFFB0"})` }}>{affiche}</text>
            <text x={-290} y={-122} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#AFC0DA" letterSpacing={4}>TON POIDS</text>
          </g>
          {etapes.slice(1).map((t, k) => (
            <Pop key={k} f={f - t} x={930} y={500} text="×8" size={84} dur={26} />
          ))}
          {/* pourquoi ×8 : taille ×2 dans les trois sens */}
          <g opacity={lin(f, 4, 12)}>
            <Cube x={120} y={1060} a={44} c="#4F86D8" />
            <text x={120} y={1110} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF">×1</text>
            <Fleche x1={170} y1={1000} x2={220} y2={1000} k={lin(f, 10, 18)} color="#FFFFFF" />
            <Cube x={300} y={1100} a={88} c="#4F86D8" grille />
            <text x={300} y={1150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={JAUNE}>×8</text>
            <text x={210} y={860} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#AFC0DA">TAILLE ×2 =</text>
            <text x={210} y={896} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#AFC0DA">POIDS ×8</text>
          </g>
          {/* pèse-personne */}
          <g transform={`translate(640 ${sol})`}>
            <path d={`M -170 0 L -150 -40 L 150 -40 L 170 0 Z`} fill="#E9EEF2" stroke={NOIR} strokeWidth={6} />
            <rect x={-170} y={0} width={340} height={30} rx={8} fill="#BFC7D0" stroke={NOIR} strokeWidth={6} />
            <rect x={-40} y={-34} width={80} height={24} rx={4} fill="#1F3A2A" />
            {casse && (
              <g stroke={NOIR} strokeWidth={5} fill="none" strokeLinecap="round">
                <path d="M -10 -40 L -40 -20 L -20 -8 L -70 6" />
                <path d="M 30 -40 L 60 -18 L 40 -6 L 100 10" />
              </g>
            )}
          </g>
          <Heros t={{ x: 640, y: sol - 40 + enfonce, scale: sc, facing: -1, pose: withLean(pose, breathe(f)) }} expr={expr} f={f} />
          <Impact f={f - tCasse} x={640} y={sol - 10} s={1.4} />
          <Pop f={f - tCasse - 2} x={860} y={sol - 200} text="CRAC !" size={76} color="#FFFFFF" />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Les alarmes : le pied géant ———

export const Alarmes: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sol = 1460;
  const sc = 7.6;
  const pas = [4, Math.round(d * 0.55)];
  let pied = 1;
  for (const t of pas) {
    if (f >= t - 10 && f < t) pied = Math.min(pied, lin(f, t - 10, t - 4, 0, 1) < 1 ? 1 - lin(f, t - 10, t - 4, 0, 1) : lin(f, t - 4, t, 0, 1));
  }
  const leve = 1 - pied;
  const pose: Pose = { lean: 2, head: 0, armBack: [-10, 6], armFront: [10, 6], legBack: [-12, 0], legFront: [9 + 14 * leve, -34 * leve] };
  const choc = pas.some((t) => f >= t && f < t + 6);
  const alarme = f >= pas[0];
  const saut = (x: number) => pas.reduce((acc, t) => acc + (f >= t && f < t + 14 ? Math.sin(((f - t) / 14) * Math.PI) * (40 + random(`s${x}`) * 30) : 0), 0);
  const cars: [number, number, string][] = [[700, 1.15, "#3E7AC8"], [-90, 1.1, "#E8B23A"]];
  return (
    <AbsoluteFill>
      <Rue moment="jour" floorY={sol} blur={16} />
      <Camera f={f} d={d} from={1.02} to={1.06} origin="50% 70%" shake={choc ? 26 : 0}>
        <Svg>
          <rect x={0} y={sol} width={1080} height={460} fill="#4A4C56" />
          {cars.map(([x, s, c], i) => (
            <Voiture key={i} x={x} y={sol + (i === 2 ? -30 : 0)} L={330 * s} c={c} alarme={alarme} f={f + i * 2} saut={saut(x)} />
          ))}
          <Heros t={{ x: 300, y: sol, scale: sc, facing: 1, pose }} expr={E.gene} f={f} />
          {pas.map((t, i) => (
            <g key={i}>
              <Onde f={f - t} x={300 + 236 * sc * Math.sin((9 * Math.PI) / 180)} y={sol} color="#FFFFFF" max={420} />
              <Pop f={f - t - 3} x={i ? 700 : 760} y={i ? 820 : 900} text="UIIIN UIIIN !" size={86} color="#FFB020" dur={40} rot={-6} />
            </g>
          ))}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le camion de pizzas ———

const Camion: React.FC<{ croque?: number }> = ({ croque = 0 }) => (
  <g>
    <rect x={-150} y={-90} width={210} height={110} rx={8} fill="#F4F2EE" stroke={NOIR} strokeWidth={6} />
    <text x={-45} y={-22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#C8302C">PIZZA</text>
    <path d="M 60 -50 L 110 -50 L 140 -10 L 140 20 L 60 20 Z" fill="#C8302C" stroke={NOIR} strokeWidth={6} />
    <rect x={76} y={-42} width={36} height={28} fill="#A9CBE6" />
    <circle cx={-100} cy={26} r={22} fill={NOIR} />
    <circle cx={100} cy={26} r={22} fill={NOIR} />
    {croque > 0 && (
      <g fill="#0B0B10">
        {Array.from({ length: croque }, (_, i) => (
          <circle key={i} cx={-150 + i * 26} cy={-90} r={22} />
        ))}
      </g>
    )}
  </g>
);

export const Pizzas: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sol = 1500;
  const sc = 1.42;
  const tC = mot(p, "s05e", 6);
  const bouchees = [tC, tC + 14, tC + 28];
  const croque = bouchees.filter((t) => f >= t).length;
  const mache = croque > 0 && f < bouchees[croque - 1] + 10;
  const pose = poseAt(f, FPS, [[0, P.debout], [6, P.mange]], 170);
  const expr = exprAt(f, [[0, { ...E.joie, look: { x: 1, y: -0.2 } }], [tC - 4, { ...E.joie, mouth: "cri" }], [tC + 2, { ...E.fier, mouth: mache ? "ovale" : "sourire" }]]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#86B8E4, #F0D2B0)" }} />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="45% 45%">
        <Svg>
          <g style={{ filter: "blur(6px)" }}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Immeuble key={i} x={i * 190 - 40} y={sol} w={150} n={5 + (i * 3) % 6} he={44} c={i % 2 ? "#8E6E78" : "#A86A5E"} cols={3} fen="#E8D9C0" />
            ))}
          </g>
          <rect x={0} y={sol} width={1080} height={420} fill="#5C5E68" />
          <Heros t={{ x: 470, y: sol, scale: sc, facing: 1, pose: withLean(pose, breathe(f)) }} expr={expr} f={f} held={<g transform="translate(20 -20) rotate(-8)"><Camion croque={croque} /></g>} />
          {bouchees.map((t, i) => (
            <Pop key={i} f={f - t} x={760 + i * 40} y={720 + i * 30} text={i === 2 ? "MIAM !" : "CROC"} size={i === 2 ? 76 : 56} color={i === 2 ? JAUNE : "#FFFFFF"} dur={30} />
          ))}
          {Array.from({ length: 6 }, (_, i) => {
            const t2 = f - tC - i * 5;
            if (t2 < 0) return null;
            return <rect key={i} x={640 + (random(`bx${i}`) - 0.5) * 120} y={820 + t2 * 6 + 0.4 * t2 * t2} width={40} height={40} fill="#E8C690" stroke={NOIR} strokeWidth={4}
              transform={`rotate(${t2 * 9} ${660} ${840 + t2 * 6})`} opacity={t2 < 60 ? 1 : 0} />;
          })}
          <Etiq x={250} y={600} text="CAMION DE PIZZAS" k={ressort(f - mot(p, "s05e", 4), 260, 12)} fs={40} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— 16 h : la plus haute tour du monde ———

const Gratteciel: React.FC<{ x: number; y: number; h: number; w: number }> = ({ x, y, h, w }) => {
  const paliers = [[1, 0.24], [0.74, 0.44], [0.54, 0.6], [0.38, 0.74], [0.24, 0.84]];
  let bas = 0;
  return (
    <g>
      {paliers.map(([lw, haut], i) => {
        const el = (
          <g key={i}>
            <rect x={x - (w * lw) / 2} y={y - h * haut} width={w * lw} height={h * (haut - bas)} fill="#8FA6C4" stroke="#56688A" strokeWidth={3} />
            <rect x={x - (w * lw) / 2} y={y - h * haut} width={(w * lw) / 3} height={h * (haut - bas)} fill="#FFFFFF" opacity={0.18} />
          </g>
        );
        bas = haut;
        return el;
      })}
      <rect x={x - 5} y={y - h} width={10} height={h * 0.16} fill="#8FA6C4" stroke="#56688A" strokeWidth={2} />
    </g>
  );
};

export const Tour: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sol = 1500;
  const sc = 1.47;
  const pxm = (611 * sc) / 896;
  const tD = mot(p, "s06", 3);
  const pose = poseAt(f, FPS, [[0, P.debout], [tD, P.fier]], 160);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#5E7FB8, #E8A878 80%, #F0C890)" }} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 60%">
        <Svg>
          <Nuage x={150} y={760} s={0.9} o={0.6} />
          <Nuage x={920} y={880} s={1.1} o={0.5} />
          <g style={{ filter: "blur(3px)" }}>
            {Array.from({ length: 30 }, (_, i) => (
              <rect key={i} x={i * 38} y={sol - 14 - random(`v${i}`) * 26} width={30} height={60} fill="#7A7486" />
            ))}
          </g>
          <rect x={0} y={sol} width={1080} height={420} fill="#5C5466" />
          <Gratteciel x={740} y={sol} h={828 * pxm} w={150} />
          <Heros t={{ x: 400, y: sol, scale: sc, facing: 1, pose: withLean(pose, breathe(f)) }} expr={exprAt(f, [[0, { ...E.ebahi, look: { x: 1, y: 0 } }], [tD, E.fier]])} f={f} />
          <line x1={680} y1={sol - 828 * pxm} x2={800} y2={sol - 828 * pxm} stroke={JAUNE} strokeWidth={5} strokeDasharray="12 8" opacity={lin(f, tD, tD + 8)} />
          <Etiq x={880} y={sol - 828 * pxm - 50} text="828 M" k={ressort(f - tD - 4, 260, 12)} fs={40} color="#FFFFFF" />
          <Etiq x={200} y={560} text="896 M" k={ressort(f - 4, 260, 12)} fs={52} />
          <Pop f={f - tD - 10} x={850} y={1150} text="RECORD !" size={70} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le patron écrit ———

export const Sms: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tMsg = mot(p, "s06b", 3);
  const nCar = Math.floor(lin(f, tMsg, tMsg + 24, 0, 30));
  const pose = poseAt(f, FPS, [[0, P.tel]], 200);
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: 0.6, y: 0.8 } }], [tMsg + 10, { ...E.gene, look: { x: 0.6, y: 0.8 } }]]);
  const vibre = f < 14 ? Math.sin(f * 2.4) * 6 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#5E7FB8, #E8A878 80%, #F0C890)" }} />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 40%">
        <Svg>
          <Nuage x={180} y={700} s={1} o={0.5} />
          <Nuage x={900} y={820} s={1.2} o={0.5} />
          <Heros t={{ x: 520, y: 1980, scale: 2.4, facing: 1, pose }} expr={expr} f={f} held={<Tel vibre={vibre} s={1.1} />} />
          <Notif x={540} y={1020} w={880} k={ressort(f - tMsg + 6, 220, 13)} nom="PATRON" initiale="P" couleur="#5E6472" lignes={["Tu viens au bureau ?"]} nCar={nCar} />
          {f < 16 && <Pop f={f} x={820} y={1000} text="BZZZ" color="#FFFFFF" size={56} dur={20} rot={-8} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le bureau à la cheville ———

export const Cheville: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sol = 1330;
  const sc = 9;
  const tRep = p.s["s06d"] ?? d - 50;
  const tMsg = mot(p, "s06d", 2);
  const nCar = Math.floor(lin(f, tMsg, tMsg + 30, 0, 26));
  const pose: Pose = { lean: 0, head: 0, armBack: [-10, 6], armFront: [10, 6], legBack: [-4, 0], legFront: [5, 0] };
  const bH = 30 * sc * 0.95;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#E8A878, #F0C890)" }} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="60% 70%">
        <Svg>
          <g style={{ filter: "blur(5px)" }}>
            {Array.from({ length: 14 }, (_, i) => (
              <rect key={i} x={i * 80} y={sol - 40 - random(`w${i}`) * 50} width={64} height={120} fill="#9A8A96" />
            ))}
          </g>
          <rect x={0} y={sol} width={1080} height={600} fill="#5C5466" />
          <Heros t={{ x: 300, y: sol, scale: sc, facing: 1, pose }} expr={E.sournois} f={f} />
          {/* le bureau */}
          <g>
            <rect x={640} y={sol - bH} width={230} height={bH} fill="#7C8CA8" stroke="#4A5670" strokeWidth={5} />
            {Array.from({ length: 5 }, (_, i) =>
              Array.from({ length: 4 }, (__, j) => (
                <rect key={`${i}${j}`} x={656 + j * 54} y={sol - bH + 50 + i * 44} width={38} height={26} fill="#CFE2F6" />
              )),
            )}
            <rect x={670} y={sol - bH - 40} width={170} height={40} fill={NOIR} />
            <text x={755} y={sol - bH - 10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill={JAUNE}>BUREAU</text>
          </g>
          <Petit x={930} y={sol} s={0.075} f={f} outfit="costume" facing={-1} pose={{ ...P.debout, armFront: [170, 0] }} expr={E.rage} />
          <Fleche x1={760} y1={sol - bH - 260} x2={760} y2={sol - bH - 60} k={lin(f, 4, 14)} />
          <Etiq x={760} y={sol - bH - 300} text="TON BUREAU" k={ressort(f - 2, 260, 12)} fs={44} />
          <Notif x={530} y={470} w={820} k={ressort(f - tRep, 220, 13)} nom="TOI" initiale="T" couleur="#306CD8" lignes={["Je suis juste à côté."]} nCar={nCar} envoye />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— 20 h : les avions sous le menton ———

const Avion: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -100 0 Q -112 -14 -86 -16 L 80 -16 L 110 -48 L 126 -48 L 114 -12 Q 122 0 100 6 L -80 6 Q -104 6 -100 0 Z" fill="#F2F2F6" stroke={NOIR} strokeWidth={4} />
    <path d="M -14 -2 L 36 -2 L 70 34 L 50 34 Z" fill="#C9CDD8" stroke={NOIR} strokeWidth={4} />
    {Array.from({ length: 10 }, (_, i) => (
      <circle key={i} cx={-66 + i * 14} cy={-7} r={3.5} fill="#3A5A88" />
    ))}
    <path d="M 110 -48 L 126 -48 L 120 -28 L 106 -28 Z" fill="#C8302C" />
    <circle cx={-90} cy={-6} r={4} fill="#FF5A5A" />
  </g>
);

export const Avions: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tA = mot(p, "s07", 4);
  const hero: Place = { x: 520, y: 1720, scale: 2.0, facing: 1, pose: { ...P.debout, head: 18 } };
  const ax = lin(f, tA - 10, d, 1250, -260);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#0E1430, #2A2E5E 60%, #5A3E6A)" }} />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 45%">
        <Svg>
          <CielEtoile n={60} haut={900} seed="av" />
          <Heros t={hero} expr={exprAt(f, [[0, { ...E.choc, look: { x: 0.3, y: 0.7 } }], [tA, { ...EBAHI_SUEUR, look: { x: 0.4, y: 0.9 } }]])} f={f} rims={RIM2} />
          <line x1={ax + 120} y1={940} x2={1200} y2={940} stroke="#FFFFFF" strokeWidth={6} opacity={f > tA - 10 ? 0.35 : 0} />
          <Avion x={ax} y={938} s={1.0} />
          <Avion x={lin(f, 0, d, -200, 400)} y={1080} s={0.5} />
          {Array.from({ length: 9 }, (_, i) => (
            <Nuage key={i} x={-60 + i * 140} y={1170 + (i % 2) * 40} s={1.3} c="#3A3E6E" />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <Nuage key={`b${i}`} x={i * 140} y={1260 + (i % 3) * 30} s={1.5} c="#2C2F58" />
          ))}
          <rect x={0} y={1290} width={1080} height={700} fill="#24264A" />
          <Etiq x={200} y={560} text="14 KM" k={ressort(f - 4, 260, 12)} fs={52} />
          <Pop f={f - tA - 6} x={300} y={880} text="FIOU !" size={60} color="#FFFFFF" />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— 1 h du matin : la Station spatiale ———

const Station: React.FC<{ x: number; y: number; s: number; coucou?: number }> = ({ x, y, s, coucou = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-230} y={-7} width={460} height={14} fill="#B4BCCB" stroke={NOIR} strokeWidth={3} />
    {[-200, -130, 130, 200].map((xp) => (
      <g key={xp}>
        {[-1, 1].map((sg) => (
          <g key={sg}>
            <rect x={xp - 28} y={sg < 0 ? -112 : 18} width={56} height={94} fill="#2B4C8C" stroke="#C9A85A" strokeWidth={3} />
            <line x1={xp} y1={sg < 0 ? -112 : 18} x2={xp} y2={sg < 0 ? -18 : 112} stroke="#C9A85A" strokeWidth={2} />
          </g>
        ))}
      </g>
    ))}
    <rect x={-80} y={-28} width={160} height={56} rx={22} fill="#E6E6EE" stroke={NOIR} strokeWidth={4} />
    <rect x={-30} y={20} width={60} height={50} rx={14} fill="#D6D6E0" stroke={NOIR} strokeWidth={4} />
    <circle cx={0} cy={0} r={20} fill="#9FC3E0" stroke={NOIR} strokeWidth={3} />
    {/* l'astronaute, dans le hublot */}
    <circle cx={0} cy={2} r={12} fill="#FFFFFF" />
    <rect x={-6} y={-3} width={12} height={8} rx={3} fill="#2A3A5A" />
    <line x1={10} y1={8} x2={20 + Math.sin(coucou) * 4} y2={-12} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
  </g>
);

export const StationPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tS = mot(p, "s08", 4);
  const tC = p.s["s08c"] ?? d - 50;
  const sx = f < tC ? lin(f, tS - 16, tC, -220, 540) : lin(f, tC, d, 540, 640);
  const pose = poseAt(f, FPS, [[0, P.debout], [tC + 8, P.coucou]], 180);
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: -0.6, y: 0 } }], [tS, { ...E.ebahi, look: { x: -0.3, y: 0 } }], [tC + 6, { ...E.joie, mouth: "cri" }]]);
  return (
    <AbsoluteFill>
      <Espace />
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 45%">
        <Svg>
          <Terre cx={540} cy={1560 + 2600} r={2600} id="st" rot={0.1} nuit />
          <Heros t={{ x: 520, y: 2060, scale: 2.3, facing: 1, pose }} expr={expr} f={f} rims={RIM2} />
          <Station x={sx} y={828} s={0.9} coucou={f / 2} />
          <Etiq x={200} y={560} text="459 KM" k={ressort(f - 4, 260, 12)} fs={52} />
          <Etiq x={sx} y={700} text="STATION SPATIALE" k={ressort(f - tS - 4, 260, 12) * lin(f, tC + 10, tC + 18, 1, 0)} fs={34} color="#FFFFFF" />
          <Pop f={f - tC - 6} x={sx + 60} y={700} text="COUCOU !" size={56} color="#FFFFFF" />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Plus de chez-toi ———

export const Seul: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tN = mot(p, "s08b", 7);
  const sol = 1320;
  const lieux: [number, string][] = [[700, "BUREAU"], [960, "MAMAN"], [210, "RESTO"]];
  return (
    <AbsoluteFill>
      <Espace />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="45% 55%">
        <Svg>
          <Terre cx={540} cy={sol + 1500} r={1500} id="seul" rot={0.4} nuit />
          <Heros t={{ x: 430, y: sol + 8, scale: 1.25, facing: 1, pose: withLean(P.assisSol, Math.sin(f / 3) * 2) }} expr={E.sanglots} f={f} rims={RIM2} />
          <g transform={`translate(840 ${sol - 4})`}>
            <rect x={-8} y={-12} width={16} height={12} fill="#F6D27A" />
            <path d="M -11 -12 L 0 -22 L 11 -12 Z" fill="#C8413B" />
            <line x1={0} y1={-26} x2={0} y2={-110} stroke="#FFFFFF" strokeWidth={4} />
            <Etiq x={0} y={-140} text="CHEZ TOI" k={ressort(f - 6, 260, 12)} fs={36} color="#FFFFFF" />
          </g>
          {lieux.map(([x, t], i) => {
            const k = ressort(f - tN - i * 4, 260, 12);
            const y = sol + 30 + Math.abs(x - 540) * 0.06;
            return (
              <g key={t} transform={`translate(${x} ${y})`} opacity={Math.min(1, k)}>
                <Etiq x={0} y={i === 2 ? 120 : 110} text={t} k={k} fs={30} color="#AFC0DA" />
                <g transform={`translate(0 ${i === 2 ? 120 : 110}) scale(${k})`} stroke={ROUGE} strokeWidth={10} strokeLinecap="round">
                  <line x1={-60} y1={-26} x2={60} y2={26} />
                  <line x1={-60} y1={26} x2={60} y2={-26} />
                </g>
              </g>
            );
          })}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

