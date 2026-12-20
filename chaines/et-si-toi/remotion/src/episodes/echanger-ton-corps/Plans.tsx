import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { type Expression } from "../../rig/Face";
import { BONES, solve, type Pose, type Vec } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { Camera, Flash, FondNuit, Tampon } from "../../ui/Habillage";
import { Assombrir, Parole, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const sat = (x: number) => Math.max(0, Math.min(1, x));

export const CYAN = C.cyan;
const PECHE = C.liserePeche;
const ROUGE = C.moins;
const JAUNE = C.jaune;
const VERT = C.plus;

// ——— Les âmes : le liseré pêche suit toujours TON âme, d'un corps à l'autre ———

const AME_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const AME_AUTRE: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];
type Corps = { outfit: Outfit; cheveux?: Cheveux; tete?: React.ReactNode };
const avec = (c: Corps, toi: boolean) => ({ ...c, rims: toi ? AME_TOI : AME_AUTRE });

const R = BONES.headR;
const FX = R * 0.2;
const GAP = R * 0.32;

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#3A3A44" strokeWidth={6}>
    <circle cx={FX - GAP} cy={-2} r={R * 0.22} />
    <circle cx={FX + GAP} cy={-2} r={R * 0.22} />
    <line x1={FX - GAP + R * 0.22} y1={-6} x2={FX + GAP - R * 0.22} y2={-6} />
  </g>
);

const Bonnet: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.95} ${-R * 0.42} Q ${-R * 0.2} ${-R * 1.15} ${R * 0.7} ${-R * 0.75} Q ${-R * 0.3} ${-R * 1.3} ${-R * 1.55} ${-R * 1.05} Z`} fill="#3E4A5E" />
    <path d={`M ${-R * 1.0} ${-R * 0.4} Q ${-R * 0.1} ${-R * 0.95} ${R * 0.78} ${-R * 0.68}`} stroke="#5E6C84" strokeWidth={R * 0.22} strokeLinecap="round" fill="none" />
  </g>
);

// Étoile scintillante dans les cheveux de la star.
const Etoile: React.FC<{ x: number; y: number; r: number; fill?: string }> = ({ x, y, r, fill = JAUNE }) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${x + Math.cos(a) * rr} ${y + Math.sin(a) * rr}`;
  });
  return <path d={`M ${pts.join(" L ")} Z`} fill={fill} />;
};

const TOI: Corps = { outfit: "sweat" };
export const PATRON: Corps = { outfit: "costume", tete: <Lunettes /> };
export const STAR: Corps = { outfit: "gilet", cheveux: { couleur: "#E2B85A", style: "queue" }, tete: <Etoile x={-R * 0.55} y={-R * 0.78} r={R * 0.24} /> };
export const INCONNU: Corps = { outfit: "pull", tete: <Bonnet /> };
const PASSANTE: Corps = { outfit: "chemise", cheveux: { couleur: "#4A2E22", style: "carre" } };
const MERE: Corps = { outfit: "gilet", cheveux: { couleur: "#B9BDC6", style: "chignon" } };
const SOEUR: Corps = { outfit: "sweatVert", cheveux: { couleur: "#2A1E18", style: "queue" } };

// ——— Poses et expressions ———

const P = {
  debout: POSES.debout,
  tend: { ...POSES.debout, lean: 6, head: 2, armBack: [-14, 8], armFront: [78, 12] },
  mains: { ...POSES.debout, lean: 8, head: 22, armBack: [50, 70], armFront: [60, 64] },
  poches: { ...POSES.debout, lean: -5, head: -6, armBack: [-20, 28], armFront: [-10, 32] },
  hausse: { ...POSES.debout, lean: -2, head: 8, armBack: [-44, -90], armFront: [44, 90] },
  chef: { ...POSES.assis, lean: -8, head: -6, armBack: [40, 60], armFront: [70, 30] },
  bravo: { ...POSES.assis, lean: -6, head: -8, armBack: [-14, 30], armFront: [150, 20] },
  copie: { ...POSES.debout, lean: 14, head: 14, armBack: [-14, 8], armFront: [70, 30] },
  micro: { ...POSES.debout, lean: 2, head: -2, armBack: [-24, 20], armFront: [34, 128] },
  chante: { ...POSES.debout, lean: -6, head: -10, armBack: [-60, -40], armFront: [34, 128] },
  explique: { ...POSES.debout, lean: 6, head: 0, armBack: [-30, 40], armFront: [64, 50] },
  calin: { ...POSES.debout, lean: 4, head: 6, armBack: [70, 40], armFront: [86, 30] },
  supplie: { ...POSES.debout, lean: 10, head: 6, armBack: [40, 60], armFront: [80, 30] },
  transe: { ...POSES.debout, lean: -4, head: -14, armBack: [-24, 10], armFront: [24, 10] },
} satisfies Record<string, Pose>;

const JOIE: Expression = { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "sourire" };
const SOURNOIS: Expression = { eyes: "demi", lid: 0.5, eyeTilt: 10, browY: 0.04, browTilt: 14, mouth: "coin" };
const CHOC: Expression = { eyes: "rond", browY: -0.14, browTilt: -8, mouth: "ovale", look: { x: 0.4, y: 0 } };
const INQUIET: Expression = { eyes: "rond", browY: -0.04, browTilt: -22, mouth: "grimace", look: { x: 0.4, y: 0.1 } };
const TRISTE: Expression = { eyes: "demi", lid: 0.6, eyeTilt: -8, browY: -0.04, browTilt: -20, mouth: "trait" };
const NEUTRE: Expression = { eyes: "demi", lid: 0.2, eyeTilt: 0, browY: 0, browTilt: 0, mouth: "trait" };
const FACHE: Expression = { eyes: "demi", lid: 0.35, eyeTilt: 14, browY: 0.08, browTilt: 26, mouth: "grimace" };
const DOUTE: Expression = { eyes: "demi", lid: 0.45, eyeTilt: -4, browY: 0.02, browTilt: 10, mouth: "trait", look: { x: 0.6, y: 0 } };
const TRANSE: Expression = { eyes: "demi", lid: 0.92, eyeTilt: 0, browY: -0.1, browTilt: -6, mouth: "o" };
const RAVI: Expression = { eyes: "arc", browY: -0.1, browTilt: -10, mouth: "ovale" };
const DOULEUR: Expression = { eyes: "croix", browY: 0, browTilt: 18, mouth: "grimace" };
const GRAND_SOURIRE: Expression = { eyes: "demi", lid: 0.42, eyeTilt: 12, browY: 0.06, browTilt: 18, mouth: "sourire" };

const parle = (f: number, e: Expression, k = 4): Expression => ({ ...e, mouth: Math.floor(f / k) % 2 ? "o" : e.mouth });

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const audessus = (p: Place, marge = 80) => {
  const h = jointWorld(p, "head");
  return { x: h.x, y: h.y - (BONES.headR + marge) * p.scale };
};

// ——— Poignée de main ———

// Écart horizontal entre deux personnages qui se serrent la main (même pose P.tend, face à face).
const HX = solve(P.tend).handFront.x;
const enFace = (xA: number, s: number) => xA + 2 * HX * s;

// Secoue le bras avant pendant la poignée de main.
const secoue = (pose: Pose, f: number, a: number, b: number): Pose =>
  f < a || f > b ? pose : { ...pose, armFront: [pose.armFront[0] + Math.sin((f - a) * 0.75) * 7, pose.armFront[1]] };

// L'échange : deux âmes lumineuses traversent d'une tête à l'autre (pêche = toi, cyan = l'autre).
export const DUR_ECH = 18;
const Echange: React.FC<{ f: number; a: Vec; b: Vec; s?: number }> = ({ f, a, b, s = 1 }) => {
  if (f < 0 || f > DUR_ECH + 12) return null;
  const pos = (from: Vec, to: Vec, u: number, haut: number): Vec => {
    const cx = (from.x + to.x) / 2;
    const cy = (from.y + to.y) / 2 + haut;
    return {
      x: (1 - u) * (1 - u) * from.x + 2 * (1 - u) * u * cx + u * u * to.x,
      y: (1 - u) * (1 - u) * from.y + 2 * (1 - u) * u * cy + u * u * to.y,
    };
  };
  const ease = (v: number) => Easing.inOut(Easing.cubic)(sat(v));
  const u = ease(f / DUR_ECH);
  const k = f <= DUR_ECH ? Math.min(1, f / 4) : lin(f, DUR_ECH, DUR_ECH + 8, 1, 0);
  const orbe = (from: Vec, to: Vec, haut: number, color: string) => (
    <g>
      {[5, 4, 3, 2, 1].map((i) => {
        const q = pos(from, to, ease((f - i * 1.4) / DUR_ECH), haut);
        return <circle key={i} cx={q.x} cy={q.y} r={(30 - i * 4) * s} fill={color} opacity={0.12 * (6 - i) * k} />;
      })}
      {(() => {
        const q = pos(from, to, u, haut);
        return (
          <g>
            <circle cx={q.x} cy={q.y} r={70 * s} fill={color} opacity={0.35 * k} style={{ filter: "blur(18px)" }} />
            <circle cx={q.x} cy={q.y} r={34 * s} fill={color} opacity={k} />
            <circle cx={q.x - 9 * s} cy={q.y - 9 * s} r={12 * s} fill="#FFFFFF" opacity={0.8 * k} />
          </g>
        );
      })()}
    </g>
  );
  const arrivee = f - DUR_ECH;
  return (
    <g>
      {orbe(a, b, -280 * s, PECHE)}
      {orbe(b, a, 200 * s, CYAN)}
      {arrivee >= 0 && arrivee < 12 && [a, b].map((q, i) => (
        <circle key={i} cx={q.x} cy={q.y} r={(R * 1.1 + arrivee * 9) * s} fill="none" stroke={i ? PECHE : CYAN} strokeWidth={8 * s} opacity={lin(arrivee, 0, 12, 0.9, 0)} />
      ))}
    </g>
  );
};

const Serre: React.FC<{ at: Vec; f: number; s: number }> = ({ at, f, s }) =>
  f < 0 || f > 40 ? null : <circle cx={at.x} cy={at.y} r={46 * s} fill="#FFFFFF" opacity={0.25 * lin(f, 0, 6) * lin(f, 28, 40, 1, 0)} style={{ filter: "blur(10px)" }} />;

const sfxEchange = (at: number) => (
  <>
    <Sfx at={at} name="rembobine" volume={0.3} />
    <Sfx at={at + DUR_ECH} name="impact" volume={0.55} />
  </>
);

// ——— Habillage ———

// Pastille lumineuse au-dessus d'une tête.
const Pastille: React.FC<{ x: number; y: number; text: string; color: string; k: number; fs?: number }> = ({ x, y, text, color, k, fs = 52 }) => {
  if (k <= 0.01) return null;
  const w = text.length * fs * 0.62 + 56;
  const h = fs * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.6)}>
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={(h + 28) / 2} fill={color} opacity={0.25} style={{ filter: "blur(16px)" }} />
      <path d={`M -18 ${h / 2 - 3} L 18 ${h / 2 - 3} L 0 ${h / 2 + 22} Z`} fill={color} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#0D0D12" stroke={color} strokeWidth={6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Fil d'étiquettes qui sortent autour d'un point.
const Etiquettes: React.FC<{ f: number; x: number; y: number; items: { at: number; text: string; dx: number; dy: number; color?: string }[] }> = ({ f, x, y, items }) => (
  <g>
    {items.map((it, i) => {
      const k = ressort(f - it.at, 260, 13);
      if (k <= 0.01) return null;
      const col = it.color ?? JAUNE;
      return (
        <g key={i} transform={`translate(${x + it.dx} ${y + it.dy}) scale(${k}) rotate(${(i % 2 ? 1 : -1) * 5})`}>
          <rect x={-it.text.length * 16 - 24} y={-40} width={it.text.length * 32 + 48} height={80} rx={18} fill="#0D0D12" stroke={col} strokeWidth={5} />
          <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill={col}>{it.text}</text>
        </g>
      );
    })}
  </g>
);

const Horloge: React.FC<{ x: number; y: number; r: number; h: number; m: number }> = ({ x, y, r, h, m }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#E8E2D4" stroke="#2A2630" strokeWidth={10} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-r + 10} x2={0} y2={-r + 24} stroke="#2A2630" strokeWidth={i % 3 ? 5 : 9} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke="#2A2630" strokeWidth={10} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke="#2A2630" strokeWidth={6} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={10} fill="#2A2630" />
  </g>
);

// Micro tenu dans la main (repère de la main).
const Micro: React.FC = () => (
  <g transform="rotate(-10)">
    <rect x={-10} y={-74} width={20} height={80} rx={8} fill="#2A2A34" />
    <circle cx={0} cy={-86} r={24} fill="#8A8A96" />
    <path d="M -20 -92 L 20 -92 M -22 -82 L 22 -82" stroke="#5A5A66" strokeWidth={4} />
  </g>
);

// Note de musique fausse (de travers, rouge).
const Note: React.FC<{ x: number; y: number; s: number; a: number; color: string }> = ({ x, y, s, a, color }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={26} ry={19} fill={color} transform="rotate(-20)" />
    <rect x={20} y={-110} width={9} height={110} fill={color} />
    <path d="M 29 -110 Q 70 -90 56 -50 Q 54 -78 29 -80 Z" fill={color} />
  </g>
);

// Goutte de sueur.
const Goutte: React.FC<{ x: number; y: number; s: number; o?: number }> = ({ x, y, s, o = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 -30 C 14 -6 20 6 20 14 A 20 20 0 0 1 -20 14 C -20 6 -14 -6 0 -30 Z" fill={CYAN} opacity={o} />
);

// ——— Décors propres à l'épisode ———

// Salle de concert : écran géant, faisceaux, scène (pieds des personnages à y = 1580).
const Concert: React.FC<{ f: number; blur?: number }> = ({ f, blur = 8 }) => (
  <AbsoluteFill>
    <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`} style={{ position: "absolute", filter: `blur(${blur}px)`, transform: "scale(1.04)" }}>
      <defs>
        <linearGradient id="cielConcert" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2C1448" />
          <stop offset="1" stopColor="#0C0818" />
        </linearGradient>
      </defs>
      <rect width={W} height={1920} fill="url(#cielConcert)" />
      <rect x={120} y={560} width={840} height={520} rx={22} fill="#3A1E66" stroke="#8A5ADC" strokeWidth={12} />
      <Etoile x={540} y={820} r={150} fill="#C88AFF" />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={60 + i * 74} cy={500} r={18} fill={i % 2 ? "#FF7AC8" : "#7FE3F0"} opacity={0.6 + 0.4 * Math.sin(f / 5 + i)} />
      ))}
      <rect x={0} y={470} width={W} height={20} fill="#3A3448" />
      <rect x={0} y={1580} width={W} height={340} fill="#17121F" />
      <rect x={0} y={1574} width={W} height={12} fill="#C46BFF" opacity={0.7} />
    </svg>
    <svg width={W} height={1920} viewBox={`0 0 ${W} 1920`} style={{ position: "absolute", mixBlendMode: "screen" }}>
      {[0, 1, 2, 3].map((i) => {
        const x0 = 150 + i * 260;
        const sw = Math.sin(f / 22 + i * 1.7) * 220;
        return <path key={i} d={`M ${x0 - 20} 480 L ${x0 + 20} 480 L ${x0 + sw + 190} 1600 L ${x0 + sw - 190} 1600 Z`} fill={i % 2 ? "#FF7AC8" : "#7FE3F0"} opacity={0.13} />;
      })}
    </svg>
  </AbsoluteFill>
);

// Public au premier plan : têtes, bras levés, lumières de téléphones.
const Foule: React.FC<{ f: number; y?: number; flash?: boolean }> = ({ f, y = 1700, flash = true }) => (
  <g>
    {Array.from({ length: 16 }).map((_, i) => {
      const x = (i * 83 + (i % 2) * 30) % (W + 80) - 20;
      const yy = y + (i % 3) * 60 + Math.sin(f / 6 + i) * 6;
      const bras = i % 3 === 0;
      return (
        <g key={i}>
          {bras && <line x1={x + 30} y1={yy + 20} x2={x + 70 + Math.sin(f / 5 + i) * 14} y2={yy - 140} stroke="#08060C" strokeWidth={26} strokeLinecap="round" />}
          {bras && <rect x={x + 56 + Math.sin(f / 5 + i) * 14} y={yy - 186} width={30} height={50} rx={6} fill="#EAF2FF" opacity={0.9} />}
          <circle cx={x} cy={yy} r={62} fill="#08060C" />
          <circle cx={x - 8} cy={yy - 6} r={62} fill="none" stroke="#C46BFF" strokeWidth={5} opacity={0.35} />
        </g>
      );
    })}
    {flash && Array.from({ length: 5 }).map((_, i) => {
      const t = (f + i * 11) % 40;
      if (t > 4) return null;
      return <circle key={`fl${i}`} cx={random(`fl${i}${Math.floor((f + i * 11) / 40)}`) * W} cy={y - 40 + random(`fy${i}`) * 120} r={30} fill="#FFFFFF" opacity={0.8} style={{ filter: "blur(6px)" }} />;
    })}
  </g>
);

// Photocopieuse ; (x, y) = coin bas gauche.
const Photocopieuse: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={0} y={-380} width={320} height={380} rx={16} fill="#C9CDD6" />
    <rect x={0} y={-380} width={320} height={60} rx={14} fill="#A8AEBA" />
    <rect x={20} y={-300} width={280} height={14} rx={7} fill="#7FE3F0" opacity={0.5 + 0.5 * Math.sin(f / 3)} />
    <rect x={30} y={-220} width={260} height={70} rx={8} fill="#8A909C" />
    <rect x={30} y={-120} width={260} height={70} rx={8} fill="#8A909C" />
    <rect x={240} y={-360} width={50} height={22} rx={6} fill={VERT} />
    <rect x={-120} y={-250} width={130} height={16} rx={4} fill="#7A808C" />
  </g>
);

// ——— s01, s01b — ouverture : ton corps s'en va, sans toi dedans (même cadre que la fin) ———

const RueDepart: React.FC<{ f: number; hx: number; phase: number; expr: Expression; toiExpr: Expression; children?: React.ReactNode }> = ({ f, hx, phase, expr, toiExpr, children }) => {
  const lui: Place = { x: hx, y: 1560, scale: 0.78, pose: walkPose(phase, 0.3) };
  const toi: Place = { x: 210, y: 1950, scale: 1.55, pose: withLean(P.debout, breathe(f)) };
  return (
    <>
      <Rue moment="soir" blur={10} />
      <Assombrir a={0.15} />
      <Svg>
        <Stickman {...lui} {...avec(TOI, false)} expr={expr} blink={blinkAt(f, 3)} />
        <Stickman {...toi} {...avec(INCONNU, true)} expr={toiExpr} blink={blinkAt(f)} />
        {children}
      </Svg>
    </>
  );
};
const X_DEPART = 640;
const luiDepart = (hx: number): Place => ({ x: hx, y: 1560, scale: 0.78, pose: POSES.debout });
const toiDepart: Place = { x: 210, y: 1950, scale: 1.55, pose: P.debout };

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const toiW = mot(p, "s01", 2);
  const sauf = p.s.s01b;
  const dedans = mot(p, "s01b", 5);
  const hx = X_DEPART + f * 2.6;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.07} origin="30% 60%">
        <RueDepart f={f} hx={hx} phase={f} expr={SOURNOIS} toiExpr={exprAt(f, [[0, TRISTE], [sauf, CHOC], [dedans + 4, INQUIET]])}>
          <Pastille {...audessus(luiDepart(hx), 70)} text="TON CORPS" color={JAUNE} k={ressort(f - toiW + 4, 240, 12)} fs={44} />
          <Pastille {...audessus(toiDepart, 50)} text="TOI" color={CYAN} k={ressort(f - mot(p, "s01b", 2), 240, 12)} fs={56} />
        </RueDepart>
      </Camera>
      <Sfx at={toiW - 2} name="bip" volume={0.35} />
      <Sfx at={dedans} name="impact" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— s12 — fin : même rue, ton corps s'éloigne et revient au cadre de l'ouverture ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  // à la dernière frame, on retrouve exactement la première image de l'ouverture
  const hx = X_DEPART + (f - d) * 2.6;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.06} to={1.0} origin="30% 60%">
        <RueDepart f={f} hx={hx} phase={f - d} expr={SOURNOIS} toiExpr={TRISTE} />
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s02, s02b — une poignée de main, et vous échangez vos corps ———

export const PoigneePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const serres = mot(p, "s02", 1);
  const ech = mot(p, "s02", 9) - 6;
  const cut = p.s.s02b;
  const fait = f >= ech + DUR_ECH;
  if (f < cut) {
    const pose = secoue(poseAt(f, FPS, [[0, P.debout], [serres - 6, P.tend], [ech + DUR_ECH + 4, P.mains]], 170), f, serres + 2, ech);
    const a: Place = { x: 320, y: 1580, scale: 1.0, pose: withLean(pose, breathe(f)) };
    const b: Place = { x: enFace(320, 1.0), y: 1580, scale: 1.0, facing: -1, pose: withLean(pose, breathe(f + 9)) };
    const enTranse = f >= ech && f < ech + DUR_ECH;
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut} from={1.0} to={1.08} origin="50% 55%">
          <Rue moment="jour" blur={12} />
          <Assombrir a={0.1} />
          <Svg>
            <Stickman {...a} {...avec(TOI, !fait)} expr={enTranse ? TRANSE : fait ? CHOC : exprAt(f, [[0, NEUTRE], [serres, JOIE]])} blink={enTranse ? 0 : blinkAt(f)} />
            <Stickman {...b} {...avec(PASSANTE, fait)} expr={enTranse ? TRANSE : fait ? RAVI : exprAt(f, [[0, NEUTRE], [serres, JOIE]])} blink={enTranse ? 0 : blinkAt(f, 2)} />
            <Serre at={jointWorld(a, "handFront")} f={f - ech + 4} s={1} />
            <Echange f={f - ech} a={jointWorld(a, "head")} b={jointWorld(b, "head")} />
          </Svg>
        </Camera>
        <Flash f={f - ech - DUR_ECH} dur={5} color="#FFE2C4" />
        <Sfx at={serres} name="claque" volume={0.35} />
        {sfxEchange(ech)}
      </AbsoluteFill>
    );
  }
  // gros plan : toi, dans le corps de la passante, tu regardes tes nouvelles mains
  const g = f - cut;
  const vingt = mot(p, "s02b", 0);
  const toi: Place = { x: 430, y: 2160, scale: 1.9, pose: withLean(poseAt(g, FPS, [[0, P.mains], [vingt - cut + 16, { ...P.hausse, head: -4 }]], 160), breathe(f, 0.6)) };
  const lui: Place = { x: 1020, y: 1600, scale: 0.8, facing: -1, pose: withLean(P.mains, breathe(f)) };
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.05} origin="45% 50%">
        <Rue moment="jour" blur={22} />
        <Assombrir a={0.12} />
        <Svg>
          <g style={{ filter: "blur(5px)" }}>
            <Stickman {...lui} {...avec(TOI, false)} expr={CHOC} blink={blinkAt(f, 2)} />
          </g>
          <Stickman {...toi} {...avec(PASSANTE, true)} expr={exprAt(g, [[0, RAVI], [vingt - cut + 16, JOIE]])} blink={blinkAt(f)} />
          <Pastille {...audessus(toi, 40)} text="TOI" color={CYAN} k={ressort(g - 2, 240, 12)} fs={56} />
        </Svg>
      </Camera>
      <Tampon f={f - vingt} text="24 H" color={JAUNE} x={760} y={760} angle={-7} size={150} />
      <Sfx at={vingt} name="impact" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— s03, s03b — la règle : retour à minuit… si l'autre est d'accord ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const minuit = mot(p, "s03", 1);
  const poignee = mot(p, "s03", 4);
  const ech = mot(p, "s03", 8);
  const enfin = p.s.s03b;
  const accord = mot(p, "s03b", 4);
  const kH = ressort(f, 220, 13);
  const minutes = interpolate(f, [0, minuit], [57, 60], clamp);
  const s = 0.62;
  const keysA: [number, Pose][] = [[0, P.debout], [poignee - 6, P.tend]];
  const poseA = secoue(poseAt(f, FPS, keysA, 170), f, poignee, ech - 2);
  const poseB = secoue(poseAt(f, FPS, [...keysA, [enfin + 4, P.poches]], 170), f, poignee, ech - 2);
  const a: Place = { x: 330, y: 1560, scale: s, pose: withLean(poseA, breathe(f)) };
  const b: Place = { x: enFace(330, s), y: 1560, scale: s, facing: -1, pose: withLean(poseB, breathe(f + 9)) };
  const fait = f >= ech + DUR_ECH;
  const enTranse = f >= ech && f < ech + DUR_ECH;
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <g transform={`translate(540 760) scale(${kH}) translate(-540 -760)`}>
          <circle cx={540} cy={760} r={230} fill={JAUNE} opacity={0.1} style={{ filter: "blur(40px)" }} />
          <Horloge x={540} y={760} r={180} h={23 + minutes / 60} m={minutes % 60} />
          <text x={540} y={1010} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={f >= minuit ? JAUNE : "#C9D2E6"} letterSpacing={4}>
            {f >= minuit ? "00:00" : `23:${String(Math.min(59, Math.floor(minutes))).padStart(2, "0")}`}
          </text>
        </g>
        {/* toi (encore dans le corps de l'autre) et l'autre (dans le tien) */}
        <Stickman {...a} {...avec(PASSANTE, fait)} expr={enTranse ? TRANSE : exprAt(f, [[0, NEUTRE], [poignee, JOIE], [enfin, INQUIET]])} blink={enTranse ? 0 : blinkAt(f)} />
        <Stickman {...b} {...avec(TOI, !fait)} expr={enTranse ? TRANSE : exprAt(f, [[0, NEUTRE], [poignee, JOIE], [enfin, SOURNOIS]])} blink={enTranse ? 0 : blinkAt(f, 2)} />
        <Echange f={f - ech} a={jointWorld(a, "head")} b={jointWorld(b, "head")} s={s} />
      </Svg>
      <Flash f={f - ech - DUR_ECH} dur={4} color="#FFE2C4" />
      <Tampon f={f - accord} text="S'IL ACCEPTE…" color={ROUGE} x={540} y={1095} angle={-5} size={84} />
      <Sfx at={minuit} name="ding" volume={0.45} />
      {sfxEchange(ech)}
      <Sfx at={accord} name="erreur" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— Cartes d'échange (gabarit de l'épisode) ———

const Portrait: React.FC<{ corps: Corps; x: number; y: number; w: number; h: number; id: string; f: number }> = ({ corps, x, y, w, h, id, f }) => {
  const s = 0.82;
  const tete = jointWorld({ x: 0, y: 0, scale: s, pose: POSES.debout }, "head");
  const cx = x + w / 2 - tete.x;
  const cy = y + h * 0.42 - tete.y;
  return (
    <g>
      <defs>
        <clipPath id={`photo${id}`}><rect x={x} y={y} width={w} height={h} rx={14} /></clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={14} fill="#AFC3DE" />
      <g clipPath={`url(#photo${id})`}>
        <Stickman x={cx} y={cy} scale={s} pose={POSES.debout} expr={NEUTRE} blink={blinkAt(f, 5)} {...avec(corps, false)} shadow={false} />
      </g>
      <rect x={x} y={y} width={w} height={h} rx={14} fill="none" stroke="#5A6A88" strokeWidth={4} />
    </g>
  );
};

export const CarteEchange: React.FC<PlanProps & { id: string; n: number; titre: string; nom: string; corps: Corps; retour: string; tampon: string; couleurTampon: string }> = (p) => {
  const { f, id, n, titre, nom, corps, retour, tampon, couleurTampon } = p;
  const tf = mot(p, id, 3);
  const k = ressort(f, 220, 12);
  const kt = ressort(f - tf, 260, 12);
  const y0 = interpolate(k, [0, 1], [-700, 0]);
  const angle = interpolate(k, [0, 1], [-18, -3]);
  const champ = (label: string, valeur: string, y: number, couleur = "#1A2236", taille = 58) => (
    <g>
      <text x={470} y={y} fontFamily={FONT} fontWeight={800} fontSize={30} fill="#5A6A88" letterSpacing={3}>{label}</text>
      <text x={470} y={y + 62} fontFamily={FONT} fontWeight={900} fontSize={taille} fill={couleur}>{valeur}</text>
    </g>
  );
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1E2A4A 0%, #111830 60%, #080B16 100%)" }}>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(45deg, rgba(127,227,240,0.035) 0 2px, transparent 2px 26px), repeating-linear-gradient(-45deg, rgba(240,180,120,0.03) 0 2px, transparent 2px 26px)" }} />
      <Svg>
        <circle cx={540} cy={780} r={420} fill={CYAN} opacity={0.08 * k} style={{ filter: "blur(60px)" }} />
        <g transform={`translate(540 780) rotate(${angle}) translate(-540 ${-780 + y0})`}>
          <rect x={96} y={556} width={888} height={468} rx={34} fill="#000" opacity={0.35} transform="translate(10 18)" />
          <rect x={96} y={556} width={888} height={468} rx={34} fill="#EEF1F4" />
          <path d={`M 96 640 L 96 590 Q 96 556 130 556 L 950 556 Q 984 556 984 590 L 984 640 Z`} fill="#24C0B4" />
          <text x={140} y={616} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#0D2A30" letterSpacing={4}>CARTE D'ÉCHANGE</text>
          <text x={940} y={616} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#0D2A30">N°{n}</text>
          <Portrait corps={corps} x={140} y={680} w={290} h={300} id={id} f={f} />
          {champ("NOM", nom, 712)}
          {champ("DURÉE", "24 H", 822, "#1A2236", 52)}
          {champ("RETOUR", retour, 922, retour === "???" ? ROUGE : "#1A2236", 52)}
          {/* bande lisible par machine */}
          <text x={940} y={1004} textAnchor="end" fontFamily="monospace" fontSize={22} fill="#9AA6C0" letterSpacing={2}>{"<<ECH<<" + "0".repeat(3) + n + "<<<<<<<<"}</text>
        </g>
        <text x={540} y={1180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={124} fill="#F4F4F8" letterSpacing={4}
          opacity={Math.min(1, f / 4)} style={{ textShadow: "0 6px 0 rgba(0,0,0,0.5)" }}>ÉCHANGE N°{n}</text>
        <g transform={`translate(540 1290) scale(${kt})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={JAUNE} letterSpacing={3}>{titre}</text>
        </g>
      </Svg>
      <Tampon f={f - tf - 8} text={tampon} color={couleurTampon} x={tampon.length > 8 ? 690 : 760} y={930} angle={-12} size={tampon.length > 8 ? 70 : 84} />
      <Sfx at={2} name="whoosh" volume={0.4} />
      <Sfx at={tf} name="impact" volume={0.5} />
      <Sfx at={tf + 8} name="claque" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s04 — ton patron : c'est toi le chef ———

// Grand bureau vu de face, devant le personnage assis.
const GrandBureau: React.FC = () => (
  <g transform="translate(0 110)">
    <rect x={120} y={1330} width={840} height={36} rx={10} fill="#5A3A28" />
    <rect x={150} y={1366} width={780} height={214} fill="#4A2E20" />
    <rect x={170} y={1386} width={740} height={8} fill="#6A4632" />
    <rect x={410} y={1440} width={260} height={58} rx={8} fill="#2A2A34" />
    <text x={540} y={1482} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={JAUNE} letterSpacing={3}>DIRECTEUR</text>
    <rect x={760} y={1200} width={120} height={130} rx={10} fill="#1E2230" />
    <rect x={772} y={1212} width={96} height={86} rx={6} fill="#7FB8E8" opacity={0.8} />
  </g>
);

export const PatronPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const poignee = mot(p, "s04", 1);
  const ech = mot(p, "s04", 3) - 2;
  const toiW = mot(p, "s04", 6);
  const chef = mot(p, "s04", 8);
  const cut = mot(p, "s04", 9) - 2;
  const fait = f >= ech + DUR_ECH;
  if (f < cut) {
    const pose = secoue(poseAt(f, FPS, [[0, P.tend]], 170), f, 0, ech);
    const toi: Place = { x: 300, y: 1560, scale: 1.0, pose: withLean(fait ? poseAt(f - ech - DUR_ECH, FPS, [[0, P.tend], [2, P.mains]]) : pose, breathe(f)) };
    const patron: Place = { x: enFace(300, 1.0), y: 1560, scale: 1.0, facing: -1, pose: withLean(fait ? poseAt(f - ech - DUR_ECH, FPS, [[0, P.tend], [2, P.hausse]]) : pose, breathe(f + 9)) };
    const enTranse = f >= ech && f < ech + DUR_ECH;
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut} from={1.0} to={1.06} origin="50% 55%">
          <Bureau />
          <Assombrir a={0.12} />
          <Svg>
            <Stickman {...toi} {...avec(TOI, !fait)} expr={enTranse ? TRANSE : fait ? FACHE : JOIE} blink={enTranse ? 0 : blinkAt(f)} />
            <Stickman {...patron} {...avec(PATRON, fait)} expr={enTranse ? TRANSE : fait ? JOIE : NEUTRE} blink={enTranse ? 0 : blinkAt(f, 4)} />
            <Echange f={f - ech} a={jointWorld(toi, "head")} b={jointWorld(patron, "head")} />
            <Pastille {...audessus(patron, 60)} text="TOI" color={CYAN} k={ressort(f - toiW, 240, 12)} fs={52} />
          </Svg>
        </Camera>
        <Flash f={f - ech - DUR_ECH} dur={5} color="#FFE2C4" />
        <Tampon f={f - chef} text="LE CHEF" color={JAUNE} x={560} y={700} angle={-6} size={110} />
        <Sfx at={poignee} name="claque" volume={0.35} />
        {sfxEchange(ech)}
        <Sfx at={chef} name="ding" volume={0.4} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const trente = mot(p, "s04", 17);
  const toi: Place = { x: 540, y: 1600, scale: 1.3, pose: withLean(poseAt(f, FPS, [[cut, P.chef], [trente - 4, P.bravo]], 160), breathe(f, 0.6)) };
  const items = [
    { at: mot(p, "s04", 9) + 2, text: "GRAND BUREAU", dx: -150, dy: -170 },
    { at: mot(p, "s04", 11), text: "RÉUNIONS : ANNULÉES", dx: 80, dy: -50 },
  ];
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.06} origin="50% 60%">
        <Bureau blur={20} />
        <Assombrir a={0.15} />
        <Svg>
          {/* fauteuil de direction */}
          <rect x={370} y={860} width={340} height={600} rx={60} fill="#2A1E1A" />
          <rect x={392} y={882} width={296} height={556} rx={50} fill="#3A2A24" />
          <Stickman {...toi} {...avec(PATRON, true)} expr={exprAt(f, [[cut, SOURNOIS], [trente, RAVI]])} blink={blinkAt(f)} />
          <GrandBureau />
          <Etiquettes f={f} x={540} y={720} items={items} />
        </Svg>
      </Camera>
      <Tampon f={f - trente} text={"+30 %"} color={VERT} x={620} y={800} angle={-8} size={160} />
      {items.map((it) => <Sfx key={it.at} at={it.at} name="bip" volume={0.3} />)}
      <Sfx at={trente} name="piece" volume={0.55} />
      <Sfx at={trente} name="impact" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s05 — lui, coincé dans ton corps, à faire tes photocopies ———

export const Photocopies: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const lui = mot(p, "s05", 3);
  const coince = mot(p, "s05", 5);
  const salaire = mot(p, "s05", 13);
  const corps: Place = { x: 360, y: 1560, scale: 1.0, pose: withLean(poseAt(f, FPS, [[0, P.copie], [salaire, P.hausse]]), breathe(f)) };
  const feuilles = Array.from({ length: 14 }, (_, i) => i * 9 + 4);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.07} origin="55% 60%">
        <Bureau blur={16} />
        <Assombrir a={0.15} />
        <Svg>
          <Photocopieuse x={600} y={1560} f={f} />
          {/* feuilles qui sortent et s'empilent */}
          {feuilles.map((t0, i) => {
            const u = f - t0;
            if (u < 0) return null;
            const vol = sat(u / 14);
            const x = interpolate(vol, [0, 1], [560, 120 + (i % 3) * 30]);
            const y = interpolate(vol, [0, 1], [1316, 1550 - i * 8]) - Math.sin(vol * Math.PI) * 120;
            return <rect key={i} x={x - 70} y={y - 6} width={140} height={10} rx={2} fill="#F2ECDF" stroke="#B8B0A0" strokeWidth={2}
              transform={`rotate(${(1 - vol) * -30 + (random(`fe${i}`) - 0.5) * 6} ${x} ${y})`} />;
          })}
          <Stickman {...corps} {...avec(TOI, false)} expr={exprAt(f, [[0, FACHE], [salaire, INQUIET]])} blink={blinkAt(f)} />
          <Pastille {...audessus(corps, 60)} text="TON PATRON" color={CYAN} k={ressort(f - lui, 240, 12)} fs={42} />
        </Svg>
      </Camera>
      {f < salaire && <Tampon f={f - coince} text="COINCÉ" color={ROUGE} x={700} y={760} angle={6} size={110} />}
      <Tampon f={f - salaire} text="TON SALAIRE" color={ROUGE} x={600} y={760} angle={-5} size={90} />
      {feuilles.map((t0) => (t0 % 18 === 4 ? <Sfx key={t0} at={t0} name="whoosh" volume={0.12} /> : null))}
      <Sfx at={coince} name="impact" volume={0.5} />
      <Sfx at={salaire} name="erreur" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s06 — une star : sur scène devant cinquante mille personnes ———

export const ScenePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tend = mot(p, "s06", 3);
  const ech = mot(p, "s06", 4);
  const cut = mot(p, "s06", 7) + 2;
  const cinquante = mot(p, "s06", 13);
  const fait = f >= ech + DUR_ECH;
  if (f < cut) {
    const pose = secoue(poseAt(f, FPS, [[0, P.debout], [tend - 8, P.tend]], 180), f, tend, ech);
    const toi: Place = { x: 300, y: 1580, scale: 1.0, pose: withLean(pose, breathe(f)) };
    const star: Place = { x: enFace(300, 1.0), y: 1580, scale: 1.0, facing: -1, pose: withLean(pose, breathe(f + 9)) };
    const enTranse = f >= ech && f < ech + DUR_ECH;
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut} from={1.0} to={1.05} origin="50% 55%">
          <Concert f={f} blur={18} />
          <Assombrir a={0.2} />
          <Svg>
            <Stickman {...toi} {...avec(TOI, !fait)} expr={enTranse ? TRANSE : fait ? CHOC : RAVI} blink={enTranse ? 0 : blinkAt(f)} />
            <Stickman {...star} {...avec(STAR, fait)} expr={enTranse ? TRANSE : fait ? RAVI : SOURNOIS} blink={enTranse ? 0 : blinkAt(f, 4)} />
            <Echange f={f - ech} a={jointWorld(toi, "head")} b={jointWorld(star, "head")} />
          </Svg>
        </Camera>
        <Flash f={f - ech - DUR_ECH} dur={5} color="#FFE2C4" />
        <Sfx at={tend} name="claque" volume={0.35} />
        {sfxEchange(ech)}
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const toi: Place = { x: 540, y: 1580, scale: 1.12, pose: withLean(P.micro, breathe(f, 0.8)) };
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.08} to={1.0} origin="50% 55%">
        <Concert f={f} />
        <Svg>
          <ellipse cx={540} cy={1585} rx={260} ry={40} fill="#FFF2C8" opacity={0.35} />
          <path d="M 470 420 L 610 420 L 800 1590 L 280 1590 Z" fill="#FFF2C8" opacity={0.12} />
          <Stickman {...toi} {...avec(STAR, true)} expr={exprAt(g, [[0, CHOC], [cinquante - cut, INQUIET]])} blink={blinkAt(f)} held={<Micro />} />
          <Pastille {...audessus(toi, 40)} text="TOI" color={CYAN} k={ressort(g - 2, 240, 12) * lin(f, cinquante - 4, cinquante, 1, 0)} fs={52} />
          <Foule f={f} />
        </Svg>
      </Camera>
      <Tampon f={f - cinquante} text="50 000" color={JAUNE} x={540} y={720} angle={-6} size={150} />
      <Sfx at={cut} name="whoosh" volume={0.4} />
      <Sfx at={cinquante} name="impact" volume={0.55} />
    </AbsoluteFill>
  );
};

// ——— s07 — tu ne connais aucune parole ; le lendemain, Internet se moque d'elle ———

const Telephone: React.FC<{ f: number; p: PlanProps }> = ({ f, p }) => {
  const k = ressort(f - mot(p, "s07", 14) + 2, 200, 13);
  const vues = interpolate(f, [mot(p, "s07", 16), p.d - 10], [0.4, 12.8], clamp);
  const coms = [
    { at: mot(p, "s07", 16), text: "MDR", x: 210, y: 760, c: JAUNE },
    { at: mot(p, "s07", 17), text: "AU SECOURS", x: 820, y: 820, c: ROUGE },
    { at: mot(p, "s07", 19), text: "PLUS JAMAIS", x: 830, y: 1150, c: CYAN },
    { at: mot(p, "s07", 20), text: "ELLE CHANTE FAUX", x: 480, y: 1290, c: JAUNE },
  ];
  return (
    <g>
      <g transform={`translate(540 900) scale(${0.6 + 0.4 * k}) rotate(${(1 - k) * 10 - 3}) translate(-540 -900)`} opacity={Math.min(1, k * 2)}>
        <rect x={270} y={490} width={540} height={840} rx={56} fill="#1E2230" stroke="#9BA3B5" strokeWidth={8} />
        <rect x={296} y={530} width={488} height={770} rx={30} fill="#F2F4F8" />
        <rect x={296} y={530} width={488} height={70} rx={30} fill={ROUGE} />
        <rect x={296} y={570} width={488} height={30} fill={ROUGE} />
        <text x={540} y={580} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#FFFFFF" letterSpacing={4}>ACTU</text>
        <defs><clipPath id="vignetteTel"><rect x={320} y={620} width={440} height={330} rx={16} /></clipPath></defs>
        <rect x={320} y={620} width={440} height={330} rx={16} fill="#2C1448" />
        <g clipPath="url(#vignetteTel)">
          <Stickman x={540} y={1100} scale={0.62} pose={P.chante} {...avec(STAR, false)} expr={DOULEUR} shadow={false} held={<Micro />} />
        </g>
        <text x={330} y={1020} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#1A2236">LE PIRE CONCERT</text>
        <text x={330} y={1072} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#1A2236">DE L'HISTOIRE</text>
        <text x={330} y={1140} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#5A6A88">{`${vues.toFixed(1).replace(".", ",")} M DE VUES`}</text>
        <rect x={330} y={1180} width={420} height={16} rx={8} fill="#D8DDE6" />
        <rect x={330} y={1214} width={300} height={16} rx={8} fill="#D8DDE6" />
      </g>
      {coms.map((c, i) => {
        const kc = ressort(f - c.at, 260, 12);
        if (kc <= 0.01) return null;
        const w = c.text.length * 30 + 60;
        return (
          <g key={i} transform={`translate(${c.x} ${c.y}) scale(${kc}) rotate(${i % 2 ? 5 : -5})`}>
            <rect x={-w / 2} y={-44} width={w} height={88} rx={44} fill="#0D0D12" stroke={c.c} strokeWidth={6} />
            <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={c.c}>{c.text}</text>
          </g>
        );
      })}
    </g>
  );
};

export const Paroles: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const aucune = mot(p, "s07", 5);
  const cut1 = mot(p, "s07", 7) - 2;
  const faux = mot(p, "s07", 9);
  const cut2 = mot(p, "s07", 14) - 2;
  if (f < cut1) {
    // gros plan : toi dans le corps de la star, micro en main, plus aucune parole
    const toi: Place = { x: 450, y: 2180, scale: 2.0, pose: withLean(P.micro, breathe(f, 0.5)) };
    const tete = jointWorld(toi, "head");
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut1} from={1.0} to={1.08} origin="45% 45%">
          <Concert f={f} blur={24} />
          <Assombrir a={0.15} />
          <Svg>
            <Stickman {...toi} {...avec(STAR, true)} expr={exprAt(f, [[0, CHOC], [aucune, INQUIET]])} blink={blinkAt(f)} held={<Micro />} />
            {[0, 1].map((i) => {
              const u = ((f + i * 14) % 28) / 28;
              return <Goutte key={i} x={tete.x - 150 + i * 330} y={tete.y - 120 + u * 90} s={1.4} o={1 - u} />;
            })}
          </Svg>
        </Camera>
        <Parole f={f - aucune} x={760} y={720} text="LA LA… LA ?" color="#1F2A44" size={64} />
        <Sfx at={aucune} name="bip" volume={0.3} />
      </AbsoluteFill>
    );
  }
  if (f < cut2) {
    const g = f - cut1;
    const toi: Place = { x: 540, y: 1580, scale: 1.0, pose: withLean(P.chante, Math.sin(f / 3) * 3) };
    const bouche = jointWorld(toi, "head");
    return (
      <AbsoluteFill>
        <Camera f={g} d={cut2 - cut1} from={1.0} to={1.04} origin="50% 55%" shake={f >= faux && f < faux + 10 ? 14 : 0}>
          <Concert f={f} />
          <Svg>
            <Stickman {...toi} {...avec(STAR, true)} expr={{ ...INQUIET, mouth: Math.floor(f / 3) % 2 ? "o" : "ovale", eyes: "demi", lid: 0.7 }} blink={0} held={<Micro />} />
            {Array.from({ length: 5 }).map((_, i) => {
              const u = ((g + i * 7) % 36) / 36;
              return <Note key={i} x={bouche.x + 120 + i * 30 + Math.sin(f / 2 + i) * 30} y={bouche.y - u * 320} s={0.9} a={Math.sin(f / 2 + i * 2) * 30} color={i % 2 ? ROUGE : "#FF8A5A"} />;
            })}
            {/* le public se bouche les oreilles */}
            {[120, 330, 760, 960].map((x, i) => (
              <Stickman key={x} x={x} y={1960} scale={0.75} facing={x < 540 ? 1 : -1} pose={{ ...POSES.debout, head: -6, armBack: [-150, -150], armFront: [150, 150] }}
                {...avec((["sweatRouge", "chemise", "sweatVert", "pull"] as Outfit[]).map((o) => ({ outfit: o }))[i], false)} expr={DOULEUR} shadow={false} />
            ))}
          </Svg>
        </Camera>
        <Tampon f={f - faux} text="FAUX" color={ROUGE} x={800} y={700} angle={8} size={140} />
        <Sfx at={faux} name="erreur" volume={0.5} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <Telephone f={f} p={p} />
      </Svg>
      <Sfx at={cut2} name="whoosh" volume={0.35} />
      {[16, 17, 19, 20].map((i) => <Sfx key={i} at={mot(p, "s07", i)} name="bip" volume={0.3} />)}
    </AbsoluteFill>
  );
};

// ——— s08 — un inconnu te tend la main, il sourit un peu trop ———

export const InconnuPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tend = mot(p, "s08", 5);
  const cut1 = mot(p, "s08", 8) - 2;
  const cut2 = mot(p, "s08", 13) - 2;
  const acceptes = mot(p, "s08", 14);
  const ech = mot(p, "s08", 15);
  const xB = enFace(300, 1.0);
  if (f < cut1) {
    const arrive = interpolate(f, [0, tend - 6], [1180, xB], { ...clamp, easing: Easing.out(Easing.cubic) });
    const inconnu: Place = {
      x: arrive, y: 1560, scale: 1.0, facing: -1,
      pose: f < tend - 8 ? walkPose(f, 0.32) : withLean(poseAt(f, FPS, [[tend - 8, P.debout], [tend - 2, P.tend]]), breathe(f)),
    };
    const toi: Place = { x: 300, y: 1560, scale: 1.0, pose: withLean(P.debout, breathe(f)) };
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut1} from={1.0} to={1.05} origin="55% 55%">
          <Rue moment="nuit" blur={12} />
          <Assombrir a={0.15} />
          <Svg>
            <Stickman {...toi} {...avec(TOI, true)} expr={exprAt(f, [[0, NEUTRE], [tend, DOUTE]])} blink={blinkAt(f)} />
            <Stickman {...inconnu} {...avec(INCONNU, false)} expr={SOURNOIS} blink={blinkAt(f, 4)} />
          </Svg>
        </Camera>
        <Sfx at={tend} name="whoosh" volume={0.3} />
      </AbsoluteFill>
    );
  }
  if (f < cut2) {
    const g = f - cut1;
    const inconnu: Place = { x: 640, y: 2260, scale: 2.3, facing: -1, pose: withLean(P.tend, breathe(f, 0.4)) };
    return (
      <AbsoluteFill>
        <Camera f={g} d={cut2 - cut1} from={1.0} to={1.12} origin="50% 45%">
          <Rue moment="nuit" blur={24} />
          <Assombrir a={0.25} />
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(120,10,30,0.45) 100%)" }} />
          <Svg>
            <Stickman {...inconnu} {...avec(INCONNU, false)} expr={exprAt(g, [[0, SOURNOIS], [6, GRAND_SOURIRE]])} blink={0} />
          </Svg>
        </Camera>
        <Sfx at={cut1 + 4} name="nappe" volume={0.5} />
      </AbsoluteFill>
    );
  }
  const g = f - cut2;
  const fait = f >= ech + DUR_ECH;
  const enTranse = f >= ech && f < ech + DUR_ECH;
  const poseToi = poseAt(f, FPS, [[cut2, { ...P.debout, armFront: [40, 20] }], [acceptes - 4, P.tend]], 150);
  const toi: Place = { x: 300, y: 1560, scale: 1.0, pose: withLean(poseToi, breathe(f)) };
  const inconnu: Place = { x: xB, y: 1560, scale: 1.0, facing: -1, pose: withLean(P.tend, breathe(f + 9)) };
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut2} from={1.0} to={1.06} origin="50% 55%">
        <Rue moment="nuit" blur={12} />
        <Assombrir a={0.15} />
        <Svg>
          <Stickman {...toi} {...avec(TOI, !fait)} expr={enTranse ? TRANSE : fait ? SOURNOIS : exprAt(f, [[cut2, DOUTE], [acceptes, NEUTRE]])} blink={enTranse ? 0 : blinkAt(f)} />
          <Stickman {...inconnu} {...avec(INCONNU, fait)} expr={enTranse ? TRANSE : fait ? CHOC : SOURNOIS} blink={enTranse ? 0 : blinkAt(f, 4)} />
          <Echange f={f - ech} a={jointWorld(toi, "head")} b={jointWorld(inconnu, "head")} />
        </Svg>
      </Camera>
      <Flash f={f - ech - DUR_ECH} dur={5} color="#FFE2C4" />
      <Sfx at={acceptes} name="claque" volume={0.35} />
      {sfxEchange(ech)}
    </AbsoluteFill>
  );
};

// ——— s09, s10 — minuit : il garde les mains dans les poches. « Je la garde. » ———

export const Minuit: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sonne = mot(p, "s09", 0);
  const tends = mot(p, "s09", 4);
  const mais = mot(p, "s09", 9);
  const poches = mot(p, "s09", 16);
  const cut = p.s.s10;
  if (f < cut) {
    const toi: Place = { x: 290, y: 1560, scale: 1.0, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tends - 4, P.tend], [poches + 6, P.supplie]], 160), breathe(f)) };
    const lui: Place = { x: 760, y: 1560, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.poches], [mais, { ...P.poches, lean: -10, head: -10 }]], 140), breathe(f + 9)) };
    const anneau = (t: number) => {
      const u = f - t;
      return u >= 0 && u < 20 ? <circle cx={860} cy={640} r={110 + u * 8} fill="none" stroke={JAUNE} strokeWidth={8} opacity={lin(u, 0, 20, 0.8, 0)} /> : null;
    };
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut} from={1.0} to={1.06} origin="50% 60%">
          <Rue moment="nuit" blur={12} />
          <Assombrir a={0.2} />
          <Svg>
            <rect x={850} y={640} width={20} height={930} fill="#1E1E28" />
            <Horloge x={860} y={640} r={105} h={0} m={0} />
            {anneau(sonne)}
            {anneau(mot(p, "s09", 1))}
            <Stickman {...toi} {...avec(INCONNU, true)} expr={exprAt(f, [[0, NEUTRE], [tends, INQUIET], [poches, CHOC]])} blink={blinkAt(f)} />
            <Stickman {...lui} {...avec(TOI, false)} expr={exprAt(f, [[0, SOURNOIS], [mais, GRAND_SOURIRE]])} blink={blinkAt(f, 4)} />
          </Svg>
        </Camera>
        <Tampon f={f - poches} text="REFUSÉ" color={ROUGE} x={540} y={900} angle={-8} size={140} />
        <Sfx at={sonne} name="ding" volume={0.5} />
        <Sfx at={mot(p, "s09", 1)} name="ding" volume={0.45} />
        <Sfx at={poches} name="erreur" volume={0.5} />
      </AbsoluteFill>
    );
  }
  // gros plan sur ton corps, avec lui dedans : « Ta vie me plaît bien. Je la garde. »
  const g = f - cut;
  const garde = mot(p, "s10", 5);
  const lui: Place = { x: 620, y: 2200, scale: 2.0, facing: -1, pose: withLean({ ...P.poches, head: -8 }, breathe(f, 0.5)) };
  const parleExpr = g < (garde - cut) + 14 ? parle(f, GRAND_SOURIRE, 4) : SOURNOIS;
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.08} origin="55% 45%">
        <Rue moment="nuit" blur={24} />
        <Assombrir a={0.25} />
        <Svg>
          <Stickman {...lui} {...avec(TOI, false)} expr={parleExpr} blink={blinkAt(f, 4)} />
        </Svg>
      </Camera>
      <Sfx at={garde} name="impact" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s11 — il a ton visage, ta voix, tes amis, tes mots de passe ———

const Cadenas: React.FC<{ x: number; y: number; k: number; ouvert: number }> = ({ x, y, k, ouvert }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d={`M -44 -20 L -44 -70 A 44 44 0 0 1 44 -70 L 44 ${-20 - ouvert * 50}`} stroke="#C9D2E6" strokeWidth={18} fill="none" transform={`translate(0 ${-ouvert * 30})`} />
    <rect x={-70} y={-24} width={140} height={120} rx={18} fill={JAUNE} />
    <circle cx={0} cy={26} r={14} fill="#5A3A10" />
    <rect x={-5} y={30} width={10} height={36} fill="#5A3A10" />
  </g>
);

export const Vole: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const lui: Place = { x: 540, y: 1680, scale: 1.25, facing: -1, pose: withLean(P.poches, breathe(f)) };
  const tete = jointWorld(lui, "head");
  const passe = mot(p, "s11", 11);
  const items = [
    { at: mot(p, "s11", 3), text: "TON VISAGE", dx: -250, dy: -300 },
    { at: mot(p, "s11", 5), text: "TA VOIX", dx: 270, dy: -220 },
    { at: mot(p, "s11", 7), text: "TES AMIS", dx: -290, dy: -40 },
    { at: passe, text: "TES MOTS DE PASSE", dx: 60, dy: -440, color: ROUGE },
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="50% 55%">
        <FondNuit />
        <Svg>
          <circle cx={540} cy={1200} r={360} fill={CYAN} opacity={0.08} style={{ filter: "blur(50px)" }} />
          <Stickman {...lui} {...avec(TOI, false)} expr={exprAt(f, [[0, SOURNOIS], [passe, GRAND_SOURIRE]])} blink={blinkAt(f, 4)} />
          <Etiquettes f={f} x={tete.x} y={tete.y} items={items} />
          <Cadenas x={870} y={1060} k={ressort(f - passe + 2, 240, 12)} ouvert={lin(f, passe + 10, passe + 18)} />
        </Svg>
      </Camera>
      {items.map((it) => <Sfx key={it.at} at={it.at} name="bip" volume={0.3} />)}
      <Sfx at={passe + 12} name="ding" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s11b — ta famille ne te croit pas : pour eux, le vrai toi, c'est lui ———

export const Famille: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const previens = mot(p, "s11b", 1);
  const personne = mot(p, "s11b", 4);
  const cut = mot(p, "s11b", 8) - 2;
  const vrai = mot(p, "s11b", 11);
  if (f < cut) {
    const toi: Place = { x: 270, y: 1560, scale: 1.0, pose: withLean(poseAt(f, FPS, [[0, P.explique], [personne, P.supplie]], 160), Math.sin(f / 4) * 2) };
    const mere: Place = { x: 660, y: 1560, scale: 0.95, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [personne, { ...P.debout, lean: -8, armFront: [40, 100] }]]), breathe(f + 5)) };
    const soeur: Place = { x: 900, y: 1560, scale: 0.88, facing: -1, pose: withLean(P.debout, breathe(f + 11)) };
    return (
      <AbsoluteFill>
        <Camera f={f} d={cut} from={1.0} to={1.05} origin="50% 55%">
          <Salon nuit />
          <Assombrir a={0.1} />
          <Svg>
            <Stickman {...toi} {...avec(INCONNU, true)} expr={parle(f, f < personne ? INQUIET : TRISTE, 4)} blink={blinkAt(f)} />
            <Stickman {...mere} {...avec(MERE, false)} expr={exprAt(f, [[0, DOUTE], [personne, FACHE]])} blink={blinkAt(f, 3)} />
            <Stickman {...soeur} {...avec(SOEUR, false)} expr={exprAt(f, [[0, CHOC], [personne, DOUTE]])} blink={blinkAt(f, 6)} />
            <Pastille {...audessus(mere, 50)} text="?" color={JAUNE} k={ressort(f - previens - 4, 240, 12)} fs={56} />
            <Pastille {...audessus(soeur, 50)} text="?" color={JAUNE} k={ressort(f - previens - 8, 240, 12)} fs={56} />
          </Svg>
        </Camera>
        <Tampon f={f - personne} text="UN INCONNU" color={ROUGE} x={560} y={760} angle={-6} size={110} />
        <Sfx at={personne} name="erreur" volume={0.45} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const lui: Place = { x: 700, y: 1560, scale: 1.0, facing: -1, pose: withLean(P.calin, breathe(f)) };
  const mere: Place = { x: 470, y: 1560, scale: 0.95, facing: 1, pose: withLean(P.calin, breathe(f + 5)) };
  const soeur: Place = { x: 930, y: 1560, scale: 0.88, facing: -1, pose: withLean({ ...P.hausse }, breathe(f + 11)) };
  const toi: Place = { x: 110, y: 1640, scale: 1.1, pose: withLean(P.debout, breathe(f)) };
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.05} origin="60% 55%">
        <Salon nuit blur={16} />
        <Assombrir a={0.1} />
        <Svg>
          <Stickman {...mere} {...avec(MERE, false)} expr={JOIE} blink={blinkAt(f, 3)} />
          <Stickman {...soeur} {...avec(SOEUR, false)} expr={JOIE} blink={blinkAt(f, 6)} />
          <Stickman {...lui} {...avec(TOI, false)} expr={SOURNOIS} blink={blinkAt(f, 4)} />
          <Pastille {...audessus(lui, 60)} text="« TOI »" color={CYAN} k={ressort(f - vrai, 240, 12)} fs={50} />
          <g opacity={0.9}>
            <Stickman {...toi} {...avec(INCONNU, true)} expr={TRISTE} blink={blinkAt(f)} />
          </g>
        </Svg>
      </Camera>
      <Sfx at={cut} name="whoosh" volume={0.3} />
      <Sfx at={vrai} name="impact" volume={0.45} />
    </AbsoluteFill>
  );
};
