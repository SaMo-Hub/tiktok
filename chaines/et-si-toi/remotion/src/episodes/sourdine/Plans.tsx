import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Cuisine } from "../../decor/Cuisine";
import { Metro } from "../../decor/Metro";
import { Rue } from "../../decor/Rue";
import { SalleDeBain } from "../../decor/SalleDeBain";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { Camera, Flash, Onde } from "../../ui/Habillage";
import { Svg } from "../../ui/Outils";
import { APPELS, etat, RAFALE } from "./temps";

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
const GRIS = "#8A8A98";
const R = BONES.headR;
const E = EXPRESSIONS;
const BLASE: Expression = { ...E.neutre, lid: 0.6, browY: 0.04, browTilt: 4, mouth: "trait", look: { x: 0.9, y: -0.3 } };
const CHANTE: Expression = { eyes: "arc", browY: -0.08, browTilt: -10, mouth: "ovale" };
const JUGE: Expression = { ...E.sournois, lid: 0.5, browTilt: 22, mouth: "grimace", look: { x: 1, y: 0.4 } };
const MORALE: Expression = { eyes: "demi", lid: 0.35, eyeTilt: 6, browY: -0.06, browTilt: 10, mouth: "ovale" };

const parle = (f: number, a: number, b: number, e: Expression, vite = 3): Expression =>
  f >= a && f < b && Math.floor((f - a) / vite) % 2 === 0 ? { ...e, mouth: e.mouth === "dents" ? "cri" : e.mouth === "cri" ? "ovale" : "ovale" } : e;

// ——— Accessoires de tête ———

const Calvitie: React.FC = () => (
  <path d={`M ${-R * 0.98} ${-R * 0.1} A ${R} ${R} 0 0 1 ${-R * 0.2} ${-R * 0.98} Q ${-R * 0.5} ${-R * 0.6} ${-R * 0.98} ${-R * 0.1} Z`} fill="#6A6A72" />
);
const Casque: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.9} ${-R * 0.05} A ${R * 0.98} ${R * 1.05} 0 0 1 ${R * 0.7} ${-R * 0.72}`} stroke="#3A3A46" strokeWidth={R * 0.13} fill="none" strokeLinecap="round" />
    <ellipse cx={-R * 0.88} cy={R * 0.05} rx={R * 0.17} ry={R * 0.24} fill="#3A3A46" />
    <path d={`M ${-R * 0.8} ${R * 0.22} Q ${-R * 0.3} ${R * 0.85} ${R * 0.45} ${R * 0.58}`} stroke="#3A3A46" strokeWidth={R * 0.06} fill="none" strokeLinecap="round" />
    <circle cx={R * 0.48} cy={R * 0.57} r={R * 0.1} fill="#3A3A46" />
  </g>
);
const Lunettes: React.FC = () => (
  <g fill="none" stroke="#C9CEDC" strokeWidth={R * 0.06}>
    <circle cx={-R * 0.12} cy={-R * 0.02} r={R * 0.22} />
    <circle cx={R * 0.52} cy={-R * 0.02} r={R * 0.22} />
    <path d={`M ${R * 0.1} ${-R * 0.04} L ${R * 0.3} ${-R * 0.04}`} />
  </g>
);
const BonnetDouche: React.FC = () => (
  <g>
    <path d={`M ${-R * 1.08} ${-R * 0.12} Q ${-R * 1.1} ${-R * 1.25} ${R * 0.05} ${-R * 1.22} Q ${R * 1.1} ${-R * 1.2} ${R * 1.05} ${-R * 0.35} Q ${R * 0.0} ${-R * 0.5} ${-R * 1.08} ${-R * 0.12} Z`} fill="#F08AB4" />
    {[[-0.6, -0.8], [-0.1, -1.0], [0.45, -0.85], [-0.75, -0.4], [0.7, -0.55], [0.15, -0.65]].map(([a, b], i) => <circle key={i} cx={a * R} cy={b * R} r={R * 0.08} fill="#FFFFFF" opacity={0.85} />)}
    <path d={`M ${-R * 1.08} ${-R * 0.12} Q ${R * 0.0} ${-R * 0.5} ${R * 1.05} ${-R * 0.35}`} stroke="#FFFFFF" strokeWidth={R * 0.06} fill="none" opacity={0.7} />
  </g>
);
const Couette: React.FC = () => (
  <path d={`M ${-R * 0.7} ${-R * 0.75} Q ${-R * 0.2} ${-R * 1.25} ${R * 0.3} ${-R * 0.9}`} stroke={NOIR} strokeWidth={R * 0.12} fill="none" strokeLinecap="round" />
);

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode; cheveux?: Cheveux };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_F: Rim[] = [{ dx: 11, dy: -8, color: FROID }];
const RIM_G: Rim[] = [{ dx: 10, dy: -7, color: "#7A86A8" }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const TOI_PYJ: Look = { outfit: "pyjama", rims: RIM_TOI };
const COLLEGUE: Look = { outfit: "chemise", rims: RIM_F, tete: <><Calvitie /><Casque /></> };
const FRERE: Look = { outfit: "aucun", rims: RIM_F, tete: <BonnetDouche /> };
const BELLE: Look = { outfit: "gilet", rims: RIM_F, cheveux: { couleur: "#D8D8E2", style: "chignon" }, tete: <Lunettes /> };
const CONJOINT: Look = { outfit: "sweatVert", rims: RIM_F, cheveux: { couleur: "#5A3622", style: "queue" } };
const MERE: Look = { outfit: "pull", rims: RIM_F, cheveux: { couleur: "#9C98A4", style: "carre" } };
const GENS: Look[] = [
  { outfit: "costume", rims: RIM_G },
  { outfit: "gilet", rims: RIM_G, cheveux: { couleur: "#2A1E18", style: "carre" } },
  { outfit: "sweatRouge", rims: RIM_G },
];

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; opacity?: number; rims?: Rim[] }> = ({ p, look, expr, blink = 0, held, opacity, rims }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={rims ?? look.rims}
    held={held} tete={look.tete} cheveux={look.cheveux} shadow={false} opacity={opacity} />
);

const P = {
  debout: POSES.debout,
  vise: { ...POSES.debout, lean: 4, head: 2, armBack: [-14, 8], armFront: [92, -4] },
  tient: { ...POSES.debout, lean: 2, head: 6, armBack: [-12, 8], armFront: [50, 60] },
  fier: { ...POSES.debout, lean: -6, head: -10, armBack: [-40, -90], armFront: [40, 90] },
  rire: { ...POSES.debout, lean: 12, head: 14, armBack: [20, 80], armFront: [40, 86] },
  rire2: { ...POSES.debout, lean: 18, head: 18, armBack: [24, 84], armFront: [46, 90] },
  hurle: { ...POSES.debout, lean: 8, head: -6, armBack: [-120, 30], armFront: [130, -20] },
  hurle2: { ...POSES.debout, lean: 12, head: -12, armBack: [-150, 20], armFront: [100, 40] },
  panique: { ...POSES.debout, lean: -8, head: -6, armBack: [-150, 20], armFront: [160, -6] },
  oreille: { ...POSES.debout, lean: 2, head: 8, armBack: [-12, 8], armFront: [150, 100] },
  raccroche: { ...POSES.debout, lean: 10, head: 10, armBack: [-30, 20], armFront: [40, 20] },
  barre: { ...POSES.debout, lean: 2, head: 4, armBack: [-12, 10], armFront: [176, 0] },
  genou: { lean: 10, head: 6, armBack: [-14, 10], armFront: [40, 40], legBack: [0, -90], legFront: [80, -80] },
  genouVise: { lean: 12, head: 4, armBack: [-14, 10], armFront: [80, 0], legBack: [0, -90], legFront: [80, -80] },
  solAssis: { lean: -14, head: 8, armBack: [-30, 20], armFront: [40, 30], legBack: [86, 0], legFront: [90, -4] },
  solAgite: { lean: -10, head: -4, armBack: [-150, 20], armFront: [150, -10], legBack: [86, 0], legFront: [90, -4] },
  solAgite2: { lean: -6, head: 2, armBack: [-110, 40], armFront: [120, 30], legBack: [86, 0], legFront: [90, -4] },
  solPointe: { lean: -4, head: -2, armBack: [-30, 20], armFront: [84, -4], legBack: [86, 0], legFront: [90, -4] },
  assis: POSES.assis,
  assisVise: { ...POSES.assis, lean: 6, head: 2, armBack: [20, 50], armFront: [88, -6] },
  assisGoute: { ...POSES.assis, lean: 2, head: 4, armBack: [20, 50], armFront: [40, 120] },
  assisParle: { ...POSES.assis, lean: -2, head: -4, armBack: [20, 50], armFront: [70, 60] },
  assisMime1: { ...POSES.assis, lean: -6, head: -8, armBack: [-130, 20], armFront: [150, -20] },
  assisMime2: { ...POSES.assis, lean: 6, head: 6, armBack: [-60, 90], armFront: [100, 70] },
  assisMange: { ...POSES.assis, lean: 4, head: 6, armBack: [20, 50], armFront: [30, 128] },
  assisGene: { ...POSES.assis, lean: 2, head: 10, armBack: [30, 110], armFront: [36, 116] },
  assisFier: { ...POSES.assis, lean: -8, head: -10, armBack: [-40, -90], armFront: [40, 90] },
  affale: { ...POSES.assis, lean: -18, head: -10, armBack: [-40, -90], armFront: [40, 90] },
  assisTel: { ...POSES.assis, lean: 0, head: 6, armBack: [20, 50], armFront: [150, 100] },
} satisfies Record<string, Pose>;
const solPose = (pose: Partial<Pose>): Pose => ({ ...P.solAssis, ...pose, legBack: [86, 0], legFront: [90, -4] });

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
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={size * 0.16}
      paintOrder="stroke fill" opacity={op} transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-y})`}>{text}</text>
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

const FondSchema: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1E2A4E 0%, #121A34 60%, #0A0E1E 100%)" }}>
    <Svg>
      {Array.from({ length: 12 }).map((_, i) => <line key={`v${i}`} x1={i * 96} y1={0} x2={i * 96} y2={H} stroke="#2A3A66" strokeWidth={2} opacity={0.5} />)}
      {Array.from({ length: 21 }).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 96} x2={W} y2={i * 96} stroke="#2A3A66" strokeWidth={2} opacity={0.5} />)}
    </Svg>
  </AbsoluteFill>
);

// Icône « sourdine » : haut-parleur barré (rouge), ou rendu (vert, avec ondes).
const Muet: React.FC<{ x: number; y: number; k: number; s?: number; on?: boolean }> = ({ x, y, k, s = 1, on = false }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * s})`}>
      <circle r={52} fill="#14121A" stroke={on ? VERT : ROUGE} strokeWidth={8} />
      <path d="M -30 -13 L -15 -13 L 4 -30 L 4 30 L -15 13 L -30 13 Z" fill={CREME} />
      {on ? (
        <g fill="none" stroke={VERT} strokeWidth={6} strokeLinecap="round">
          <path d="M 15 -12 Q 23 0 15 12" />
          <path d="M 24 -22 Q 38 0 24 22" />
        </g>
      ) : (
        <g stroke={ROUGE} strokeWidth={7} strokeLinecap="round">
          <path d="M 14 -12 L 36 12" />
          <path d="M 36 -12 L 14 12" />
        </g>
      )}
    </g>
  );
};

// Ondes sonores qui partent d'une bouche (dir = 1 vers la droite).
const Ondes: React.FC<{ f: number; x: number; y: number; dir?: 1 | -1; color?: string; s?: number; k?: number }> = ({ f, x, y, dir = 1, color = JAUNE, s = 1, k = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`} opacity={k}>
      {[0, 1, 2].map((i) => {
        const r = 30 + ((f * 4 + i * 45) % 135);
        const a = 0.7;
        return (
          <path key={i} d={`M ${r * Math.cos(-a)} ${r * Math.sin(-a)} A ${r} ${r} 0 0 1 ${r * Math.cos(a)} ${r * Math.sin(a)}`} fill="none" stroke={color}
            strokeWidth={10} strokeLinecap="round" opacity={interpolate(r, [30, 165], [1, 0])} />
        );
      })}
    </g>
  );
};

// Ondes coupées : traits gris qui tombent après la mise en sourdine.
const OndesMortes: React.FC<{ f: number; x: number; y: number; dir?: 1 | -1; s?: number }> = ({ f, x, y, dir = 1, s = 1 }) => {
  if (f < 0 || f > 24) return null;
  return (
    <g transform={`translate(${x} ${y + 3 * f + 0.6 * f * f}) scale(${dir * s} ${s})`} opacity={lin(f, 10, 24, 1, 0)}>
      {[0, 1, 2].map((i) => {
        const r = 50 + i * 40;
        return <path key={i} d={`M ${r * Math.cos(-0.7)} ${r * Math.sin(-0.7)} A ${r} ${r} 0 0 1 ${r * Math.cos(0.7)} ${r * Math.sin(0.7)}`} fill="none" stroke={GRIS}
          strokeWidth={10} strokeLinecap="round" strokeDasharray="18 16" transform={`rotate(${i * 9 + f * 3})`} />;
      })}
    </g>
  );
};

// Bulle vide et grise (la personne parle, aucun son).
const BulleVide: React.FC<{ x: number; y: number; k: number; dir?: 1 | -1; f: number }> = ({ x, y, k, dir = 1, f }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={`M ${-dir * 60} 60 L ${-dir * 110} 110 L ${-dir * 10} 66 Z`} fill="#55556A" />
      <rect x={-150} y={-70} width={300} height={140} rx={60} fill="#55556A" stroke="#2A2A36" strokeWidth={6} />
      {[0, 1, 2].map((i) => <circle key={i} cx={-60 + i * 60} cy={0} r={16} fill="#8E8EA2" opacity={0.4 + 0.6 * (Math.floor(f / 5) % 3 === i ? 1 : 0)} />)}
    </g>
  );
};

// Note de musique.
const Note: React.FC<{ x: number; y: number; s?: number; color?: string; rot?: number; double?: boolean }> = ({ x, y, s = 1, color = JAUNE, rot = 0, double }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={18} ry={13} transform="rotate(-20)" fill={color} stroke={NOIR} strokeWidth={4} />
    <rect x={13} y={-64} width={7} height={64} fill={color} stroke={NOIR} strokeWidth={2} />
    {double ? (
      <>
        <ellipse cx={56} cy={-8} rx={18} ry={13} transform="rotate(-20 56 -8)" fill={color} stroke={NOIR} strokeWidth={4} />
        <rect x={69} y={-72} width={7} height={64} fill={color} stroke={NOIR} strokeWidth={2} />
        <path d="M 16 -64 L 73 -72 L 73 -58 L 16 -50 Z" fill={color} stroke={NOIR} strokeWidth={3} />
      </>
    ) : (
      <path d="M 19 -64 Q 46 -52 38 -24" stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
    )}
  </g>
);

// Télécommande, dessinée verticale (haut = émetteur) autour de son centre.
const Telec: React.FC<{ appui?: number; s?: number }> = ({ appui = 0, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <rect x={-38} y={-118} width={76} height={236} rx={28} fill="#1C1C24" stroke="#4E4E5E" strokeWidth={5} />
    <rect x={-14} y={-112} width={28} height={8} rx={4} fill={appui > 0.3 ? "#FF6A6A" : "#4A2226"} />
    <circle cy={-66} r={24} fill={appui > 0.3 ? "#FF6060" : ROUGE} stroke="#0B0B10" strokeWidth={4} transform={`translate(0 ${appui * 3}) scale(${1 - appui * 0.08})`} />
    <g transform={`translate(0 ${-66 + appui * 3}) scale(0.32)`}>
      <path d="M -30 -13 L -15 -13 L 4 -30 L 4 30 L -15 13 L -30 13 Z" fill={CREME} />
      <path d="M 14 -12 L 36 12 M 36 -12 L 14 12" stroke={CREME} strokeWidth={8} strokeLinecap="round" />
    </g>
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={-26 + (i % 3) * 19} y={-22 + Math.floor(i / 3) * 24} width={14} height={14} rx={4} fill="#3E3E4C" />
    ))}
    <rect x={-24} y={60} width={48} height={14} rx={7} fill="#3E3E4C" />
    <rect x={-24} y={84} width={48} height={14} rx={7} fill="#3E3E4C" />
  </g>
);
// Télécommande dans la main, pointée vers l'avant.
const TelecMain: React.FC<{ appui?: number; tourne?: number }> = ({ appui = 0, tourne = 0 }) => (
  <g transform={`rotate(${78 + tourne}) translate(0 -36)`}>
    <Telec appui={appui} s={0.62} />
  </g>
);
// Petit téléphone dans la main.
const TelMain: React.FC<{ rot?: number }> = ({ rot = 0 }) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-26} y={-50} width={52} height={100} rx={10} fill="#22222C" stroke="#55556A" strokeWidth={4} />
    <rect x={-20} y={-42} width={40} height={80} rx={5} fill="#2E4870" />
  </g>
);

// Rayon de la télécommande, de la main vers la cible.
const Rayon: React.FC<{ f: number; a: { x: number; y: number }; b: { x: number; y: number } }> = ({ f, a, b }) => {
  if (f < 0 || f > 9) return null;
  const k = lin(f, 0, 3);
  const x = a.x + (b.x - a.x) * k;
  const y = a.y + (b.y - a.y) * k;
  return (
    <g opacity={lin(f, 5, 9, 1, 0)}>
      <line x1={a.x} y1={a.y} x2={x} y2={y} stroke="#FF5A5A" strokeWidth={22} strokeLinecap="round" opacity={0.3} style={{ filter: "blur(6px)" }} />
      <line x1={a.x} y1={a.y} x2={x} y2={y} stroke="#FFD0D0" strokeWidth={7} strokeLinecap="round" strokeDasharray="26 14" />
    </g>
  );
};

// Mise en sourdine visible : rayon, onde, icône qui tombe sur la tête.
const Sourdine: React.FC<{ f: number; main: { x: number; y: number }; tete: { x: number; y: number }; haut?: number; s?: number; on?: boolean; fin?: number }> = ({ f, main, tete, haut = 150, s = 1, on = false, fin }) => {
  const k = ressort(f - 3, 300, 11) * (fin !== undefined ? lin(f, fin, fin + 6, 1, 0) : 1);
  return (
    <g>
      <Rayon f={f} a={main} b={tete} />
      <Onde f={f - 3} x={tete.x} y={tete.y} color={on ? VERT : "#FF6A6A"} max={170 * s} />
      <Muet x={tete.x} y={tete.y - haut * s + Math.sin(f / 9) * 4} k={k} s={s} on={on} />
    </g>
  );
};

// Petit portrait rond (pour la console et le téléphone).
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

// Téléphone (écran en coordonnées locales, centre en 0,0 ; 268 × 524).
const Tel: React.FC<{ x: number; y: number; s: number; vibre?: number; rot?: number; children?: React.ReactNode; f: number; ecran?: string }> = ({ x, y, s, vibre = 0, rot = 0, children, f, ecran = "#17223A" }) => {
  if (s <= 0.01) return null;
  const vx = vibre > 0 ? Math.sin(f * 2.4) * 8 * vibre : 0;
  const vr = vibre > 0 ? Math.sin(f * 1.9) * 3 * vibre : 0;
  return (
    <g transform={`translate(${x + vx} ${y}) rotate(${rot + vr}) scale(${s})`}>
      <rect x={-162} y={-298} width={324} height={596} rx={44} fill="#000" opacity={0.4} transform="translate(14 18)" />
      <rect x={-162} y={-298} width={324} height={596} rx={44} fill="#101016" stroke="#4A4A5A" strokeWidth={6} />
      <rect x={-140} y={-272} width={280} height={544} rx={28} fill={ecran} />
      <rect x={-40} y={-262} width={80} height={16} rx={8} fill="#101016" />
      {children}
    </g>
  );
};

// Écran d'appel « MAMAN ».
const EcranAppel: React.FC<{ f: number; etat: "entrant" | "encours" | "muet"; duree?: string; id: string; parle?: boolean }> = ({ f, etat: et, duree = "00:00", id, parle: p = false }) => {
  const pulse = 1 + 0.08 * Math.sin(f / 3);
  const exprM = p && Math.floor(f / 3) % 2 === 0 ? { ...MORALE, mouth: "ovale" as const } : MORALE;
  return (
    <g>
      <text y={-196} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#AAB4CC" letterSpacing={2}>
        {et === "entrant" ? "APPEL ENTRANT" : "EN COMMUNICATION"}
      </text>
      <g transform={`translate(0 -60) scale(${et === "entrant" ? pulse : 1})`}>
        {et === "entrant" && <circle r={112} fill="none" stroke={VERT} strokeWidth={6} opacity={0.5} />}
        <Avatar id={id} look={MERE} expr={et === "muet" ? { ...MORALE, mouth: "ovale" } : exprM} r={96} fond="#3A4A70" f={f} />
      </g>
      <text y={90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill="#FFFFFF">MAMAN</text>
      {et !== "entrant" && <text y={134} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#AAB4CC">{duree}</text>}
      {et === "entrant" ? (
        <g>
          <circle cx={-70} cy={200} r={40} fill={ROUGE} />
          <circle cx={70} cy={200} r={40} fill={VERT} transform={`translate(70 200) scale(${pulse}) translate(-70 -200)`} />
          <path d="M 52 196 Q 70 178 88 196" stroke="#FFF" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M -88 204 Q -70 222 -52 204" stroke="#FFF" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx={0} cy={214} r={40} fill={ROUGE} />
          <path d="M -18 218 Q 0 200 18 218" stroke="#FFF" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

const Horloge: React.FC<{ x: number; y: number; k: number; texte: string; color?: string; s?: number }> = ({ x, y, k, texte, color = VERT, s = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * s})`}>
      <rect x={-170} y={-72} width={340} height={144} rx={28} fill="#0D0D12" stroke="#3A3A48" strokeWidth={8} />
      <text y={42} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={112} fill={color} style={{ filter: `drop-shadow(0 0 14px ${color})` }}>{texte}</text>
    </g>
  );
};

// Gros plan sur la télécommande et le pouce (ouverture et fin, même cadrage).
// approche : 0 = pouce juste au-dessus du bouton, 1 = loin ; appui : 0..1.
export const GrosPlanTelec: React.FC<{ f: number; approche: number; appui: number }> = ({ f, approche, appui }) => {
  const base = { x: 92, y: 150 };
  const tip = { x: 12 + (2 - 12) * appui + 64 * approche, y: -18 + (-60 + 18) * appui + 96 * approche };
  const pouce = (c: string) => <line x1={base.x} y1={base.y} x2={tip.x} y2={tip.y} stroke={c} strokeWidth={40} strokeLinecap="round" />;
  const main = (fill: string) => (
    <g>
      <ellipse cx={58} cy={176} rx={84} ry={104} fill={fill} />
      {[0, 1, 2].map((i) => <rect key={i} x={-70} y={10 + i * 46} width={74} height={40} rx={20} fill={fill} />)}
    </g>
  );
  return (
    <AbsoluteFill>
      <Bureau blur={26} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(10,10,20,0.15) 0%, rgba(6,6,12,0.75) 75%)" }} />
      <Svg>
        <g transform="translate(540 960) rotate(-20) scale(3.1)">
          <ellipse cx={0} cy={-66} rx={60} ry={60} fill="#FF4A4A" opacity={0.18 + 0.2 * appui} style={{ filter: "blur(18px)" }} />
          <Telec appui={appui} />
          <g transform="translate(-6 -5)">{main(PECHE)}</g>
          {main(C.silhouette)}
          <ellipse cx={tip.x + 6} cy={tip.y + 10} rx={22} ry={12} fill="#000" opacity={0.3} style={{ filter: "blur(4px)" }} />
          <g transform="translate(-6 -5)">{pouce(PECHE)}</g>
          {pouce(C.silhouette)}
        </g>
      </Svg>
      <Svg>
        <Onde f={f} x={540 - 66 * Math.sin((20 * Math.PI) / 180) * 3.1} y={960 - 66 * Math.cos((20 * Math.PI) / 180) * 3.1} color="#FF6A6A" max={260} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— Ouverture : le collègue ———

const CUT = 12;
export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  if (f < CUT) {
    const appui = f < 1 ? 0 : f < 8 ? Math.min(1, (f - 1) / 2) : Math.max(0, 1 - (f - 8) / 3);
    return (
      <AbsoluteFill>
        <GrosPlanTelec f={f - 3} approche={0} appui={appui} />
        <Svg>
          <Pop f={f - 3} x={760} y={760} text="CLIC" color={CREME} size={110} dur={14} rot={-8} />
        </Svg>
      </AbsoluteFill>
    );
  }
  const g = f - CUT;
  const tPlus = mot(p, "s02", 4);
  const tHurle = mot(p, "s02", 1);
  const col: Place = {
    x: 790, y: 1660, scale: 1.12, facing: -1,
    pose: withLean(poseAt(g, FPS, [[0, P.hurle], [14, P.hurle2], [28, P.hurle], [tHurle - CUT, P.hurle2], [tHurle - CUT + 12, P.hurle], [tPlus - CUT, P.hurle2], [tPlus - CUT + 14, P.hurle]], 220), Math.sin(f / 4) * 3),
  };
  const toi: Place = { x: 210, y: 1720, scale: 1.25, facing: 1, pose: withLean(poseAt(g, FPS, [[0, P.vise], [tPlus - CUT + 2, P.fier]]), breathe(f, 0.6)) };
  const exprC = parle(f, CUT, d, { ...E.rage, mouth: "cri" }, 3);
  const exprT = exprAt(f, [[0, E.sournois], [tPlus + 2, E.fier]]);
  const hc = jointWorld(col, "head");
  const main = jointWorld(toi, "handFront");
  const kM = ressort(g - 5, 300, 11);
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - CUT} from={1.0} to={1.06} origin="60% 55%">
        <Bureau blur={14} />
        <AbsoluteFill style={{ background: "rgba(10,10,24,0.18)" }} />
        <Svg>
          <Perso p={col} look={COLLEGUE} expr={exprC} blink={0} />
          {g < 6 && <Ondes f={f} x={hc.x - 110} y={hc.y + 30} dir={-1} color={JAUNE} s={1.3} />}
          <OndesMortes f={g - 5} x={hc.x - 110} y={hc.y + 30} dir={-1} s={1.3} />
          <Muet x={hc.x - 10} y={hc.y - 200 + Math.sin(f / 9) * 5} k={kM} s={1.2} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} held={<TelecMain appui={0} />} />
          {g < 4 && <Rayon f={g + 4} a={{ x: main.x + 60, y: main.y - 20 }} b={hc} />}
          <TamponSvg f={f - tPlus} x={hc.x - 30} y={hc.y + 190} text="MUET" size={84} angle={-10} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La règle : tu vises, tu appuies ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tVise = mot(p, "s03", 8);
  const tAppuie = mot(p, "s03", 10);
  const tClic = tAppuie + 4;
  const gens = [
    { x: 600, y: 1300 },
    { x: 790, y: 1240 },
    { x: 960, y: 1300 },
  ];
  const sc = 0.62;
  const heads = gens.map((g, i) => jointWorld({ x: g.x, y: g.y, scale: sc, facing: -1, pose: P.debout }, "head"));
  const toi: Place = { x: 210, y: 1660, scale: 0.98, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.tient], [tVise - 4, P.vise], [tClic + 8, P.fier]]), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, E.ebahi], [tVise - 2, { ...E.concentre, look: { x: 1, y: -0.2 } }], [tClic + 6, E.fier]]);
  const main = jointWorld(toi, "handFront");
  // viseur : passe sur les trois, se fixe sur celui du milieu
  const kV = lin(f, tVise - 6, tVise + 10);
  const cible = kV < 0.5 ? { x: interpolate(kV, [0, 0.5], [heads[0].x, heads[2].x]), y: interpolate(kV, [0, 0.5], [heads[0].y, heads[2].y]) }
    : { x: interpolate(kV, [0.5, 1], [heads[2].x, heads[1].x]), y: interpolate(kV, [0.5, 1], [heads[2].y, heads[1].y]) };
  const kT = ressort(f - 2, 240, 12);
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.04} origin="50% 55%">
        <Svg>
          {kT > 0.01 && (
            <g transform={`translate(540 640) scale(${kT})`}>
              <g transform="rotate(-90)"><Telec s={1.25} appui={f >= tClic && f < tClic + 6 ? 1 : 0} /></g>
              <path d="M -60 -90 L -50 -40" stroke={JAUNE} strokeWidth={8} strokeLinecap="round" />
              <text x={-60} y={-104} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={JAUNE} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">SOURDINE</text>
            </g>
          )}
          {gens.map((g, i) => {
            const muet = i === 1 && f >= tClic;
            const ex = muet ? parle(f, tClic, d, { ...E.choc, mouth: "ovale" }, 4) : parle(f, 0, d, { ...E.joie, mouth: "ovale" }, 4 + i);
            return (
              <g key={i}>
                <Perso p={{ x: g.x, y: g.y, scale: sc, facing: -1, pose: withLean(P.debout, Math.sin(f / 8 + i) * 3) }} look={GENS[i]} expr={ex} blink={blinkAt(f, i + 3)} />
                {!muet && <Ondes f={f + i * 13} x={heads[i].x - 80} y={heads[i].y + 20} dir={-1} color={JAUNE} s={0.7} />}
              </g>
            );
          })}
          {kV > 0.01 && f < tClic + 10 && (
            <g transform={`translate(${cible.x} ${cible.y}) rotate(${f * 3})`} opacity={Math.min(1, kV * 3)}>
              <circle r={78} fill="none" stroke={ROUGE} strokeWidth={8} />
              <circle r={10} fill={ROUGE} />
              {[0, 90, 180, 270].map((a) => <line key={a} x1={0} y1={-60} x2={0} y2={-100} stroke={ROUGE} strokeWidth={8} transform={`rotate(${a})`} strokeLinecap="round" />)}
            </g>
          )}
          <Fixe f={f - tVise} x={cible.x} y={heads[1].y - 230} text="VISE" color={ROUGE} size={70} rot={-4} fin={tClic - tVise - 2} />
          <Sourdine f={f - tClic + 3} main={{ x: main.x + 50, y: main.y - 20 }} tete={heads[1]} haut={130} s={0.8} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} held={<TelecMain appui={f >= tClic - 2 && f < tClic + 4 ? 1 : 0} />} />
          <Fixe f={f - tClic} x={330} y={890} text="= SOURDINE" color={JAUNE} size={80} rot={-4} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La règle n°2 : rendre le son, dans les yeux ———

export const Regle2: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tRegle = mot(p, "s04", 6);
  const tAppuyer = mot(p, "s04", 7);
  const tRegarde = mot(p, "s04", 11);
  const tYeux = mot(p, "s04", 14);
  const tClic = tYeux + 6;
  const sc = 1.75;
  const toi: Place = { x: 250, y: 2060, scale: sc, facing: 1, pose: withLean({ ...P.debout, head: 4 }, breathe(f, 0.5)) };
  const col: Place = { x: 830, y: 2060, scale: sc, facing: -1, pose: withLean({ ...P.hurle, armBack: [-14, 8], armFront: [14, 8] }, f >= tClic ? -6 : 0) };
  const ht = jointWorld(toi, "head");
  const hc = jointWorld(col, "head");
  const exprT = exprAt(f, [[0, { ...E.concentre, look: { x: 1, y: 0 } }], [tRegarde, { ...E.choc, look: { x: 1, y: 0 } }], [tClic + 3, E.douleur]]);
  const exprC = f >= tClic ? parle(f, tClic, d, { ...E.rage, mouth: "cri" }, 3) : parle(f, 0, tClic, { ...E.rage, mouth: "cri" }, 3);
  const kH = ressort(f - 1, 240, 13);
  const kY = lin(f, tRegarde, tRegarde + 12);
  const kTel = ressort(f - tAppuyer, 260, 12);
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%" shake={f >= tClic && f < tClic + 16 ? 10 : 0}>
        <Svg>
          {kH > 0.01 && (
            <g transform={`translate(540 560) scale(${kH})`}>
              <rect x={-330} y={-58} width={660} height={104} rx={20} fill={CREME} stroke={NOIR} strokeWidth={7} />
              <text y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={NOIR}>POUR RENDRE LE SON</text>
            </g>
          )}
          <Perso p={col} look={COLLEGUE} expr={exprC} blink={0} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 4)} />
          {kY > 0.01 && [-1, 1].map((k) => (
            <line key={k} x1={ht.x + 70} y1={ht.y - 6 + k * 4} x2={ht.x + 70 + (hc.x - ht.x - 140) * kY} y2={hc.y - 6 + k * 4} stroke={CYAN} strokeWidth={8}
              strokeDasharray="20 16" strokeDashoffset={-f * 3} opacity={0.9} />
          ))}
          <Fixe f={f - tYeux} x={400} y={860} text="DANS LES YEUX" color={CYAN} size={70} rot={-3} />
          <Muet x={hc.x + 20} y={hc.y - 190 + Math.sin(f / 9) * 4} k={ressort(f, 300, 12) * (f < tClic ? 1 : 0)} s={0.9} />
          <Sourdine f={f - tClic + 3} main={{ x: 540, y: 1180 }} tete={{ x: hc.x + 20, y: hc.y + 40 }} haut={256} s={0.9} on />
          {f >= tClic && <Ondes f={f} x={hc.x - 150} y={hc.y + 60} dir={-1} color={VERT} s={1.4} />}
          {kTel > 0.01 && (
            <g transform={`translate(540 1180) scale(${kTel}) rotate(-90)`}>
              <Telec s={1.0} appui={f >= tClic - 2 && f < tClic + 5 ? 1 : 0} />
            </g>
          )}
          <TamponSvg f={f - tRegle} x={540} y={720} text="1 SEULE RÈGLE" color={JAUNE} size={58} angle={-5} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La promesse : un jour… ———

export const Promesse: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSauf = mot(p, "s05", 1);
  const tJour = mot(p, "s05", 3);
  const tEntendu = mot(p, "s05", 9);
  const toi: Place = { x: 330, y: 1700, scale: 1.18, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.tient], [tSauf, { ...P.tient, lean: -4, head: -6 }], [tEntendu, { ...P.debout, armFront: [40, 60] }]]), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, E.fier], [tSauf + 2, { ...E.neutre, look: { x: 1, y: -0.2 } }], [tJour + 4, { ...E.inquiet, look: { x: 1, y: -0.3 } }], [tEntendu, { ...E.inquiet, look: { x: 1, y: -0.3 }, fx: { sueur: true } }]]);
  const tourne = f < 18 ? f * 22 : 0;
  const kNoir = lin(f, tSauf, tJour + 6, 0, 0.5);
  const kTel = ressort(f - tJour, 200, 12);
  return (
    <AbsoluteFill>
      <Salon blur={16} nuit />
      <AbsoluteFill style={{ background: `rgba(6,6,18,${kNoir})` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 72% 40%, rgba(216,52,58,${0.3 * kTel}) 0%, transparent 45%)` }} />
      <Camera f={f} d={d} from={1} to={1.07} origin="45% 55%">
        <Svg>
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 3)} held={<TelecMain tourne={tourne} />} />
          <Tel x={760} y={800} s={0.95 * kTel} vibre={1} f={f} rot={6} ecran="#1A1420">
            <text y={-196} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#C9A0A8" letterSpacing={2}>APPEL ENTRANT</text>
            <circle cy={-60} r={96} fill="#3A2A36" />
            <text y={-28} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill="#C9A0A8">?</text>
            <text y={90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill="#FFFFFF">INCONNU</text>
            <Muet x={0} y={200} k={1} s={0.9} />
          </Tel>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Les consoles de mixage ———

export const CarteConsole: React.FC<PlanProps & { n: number; sujet: string; couleur: string; idc: string; look: Look; expr: Expression }> = (p) => {
  const { f, d, n, sujet, couleur, idc, look, expr } = p;
  const kM = ressort(f + 5, 150, 11);
  const balance = Math.sin(f / 5) * 5 * Math.exp(-f / 18);
  const tSujet = Math.min(mot(p, idc, 3), d - 30);
  const tF = tSujet + 4;
  const kF = interpolate(f, [tF, tF + 14], [0, 1], { ...clamp, easing: (t) => t * t * (3 - 2 * t) });
  const tMute = tF + 15;
  const X = 540;
  const T = 470;
  const PW = 620;
  const PH = 830;
  const L0 = X - PW / 2;
  const kS = ressort(f - tSujet, 260, 11);
  const nLed = 12;
  const niveau = kF >= 1 ? 0 : (8 + 3 * Math.sin(f / 2.3) + 1.5 * Math.sin(f / 1.3)) * (1 - kF);
  const vuX = X - 170;
  const vu0 = T + 450;
  const vu1 = T + 760;
  const fx = X + 40;
  const knobY = vu0 + (vu1 - vu0) * kF;
  const mute = f >= tMute;
  const ws = sujet.length * 32 + 70;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #2E2A36 0%, #17141C 60%, #08070A 100%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%">
        <Svg>
          <g transform={`translate(0 ${(1 - kM) * -1500}) rotate(${balance - 2} ${X} ${T})`}>
            <rect x={L0 + 18} y={T + 22} width={PW} height={PH} rx={26} fill="#000" opacity={0.45} />
            <rect x={L0} y={T} width={PW} height={PH} rx={26} fill="#2B2B33" stroke={NOIR} strokeWidth={8} />
            <rect x={L0 + 16} y={T + 16} width={PW - 32} height={PH - 32} rx={18} fill="none" stroke="#3E3E4A" strokeWidth={4} />
            {[[L0 + 34, T + 34], [L0 + PW - 34, T + 34], [L0 + 34, T + PH - 34], [L0 + PW - 34, T + PH - 34]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={9} fill="#55555F" />)}
            {/* bande de masking tape */}
            <g transform={`rotate(-2 ${X} ${T + 82})`}>
              <rect x={X - 240} y={T + 38} width={480} height={92} fill="#EADFB8" opacity={0.96} />
              <path d={`M ${X - 240} ${T + 38} l -10 12 l 10 12 l -10 12 l 10 12 l -10 12 l 10 12 l -10 12 l 10 8`} fill="#EADFB8" />
              <text x={X} y={T + 106} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#1F2A60" letterSpacing={1}>{`SOURDINE N°${n}`}</text>
            </g>
            <g transform={`translate(${X} ${T + 240})`}>
              <Avatar id={`c${n}`} look={look} expr={mute ? { ...expr, mouth: "ovale" } : parle(f, 0, tMute, expr, 4)} r={82} fond={couleur} f={f} />
              {mute && <Muet x={74} y={-58} k={ressort(f - tMute, 300, 11)} s={0.62} />}
            </g>
            {/* vu-mètre */}
            {Array.from({ length: nLed }).map((_, i) => {
              const y = vu1 - (i + 0.5) * ((vu1 - vu0) / nLed);
              const col = i >= 10 ? ROUGE : i >= 7 ? JAUNE : VERT;
              const allume = i < niveau;
              return <rect key={i} x={vuX - 34} y={y - 10} width={68} height={20} rx={5} fill={col} opacity={allume ? 1 : 0.16} style={allume ? { filter: `drop-shadow(0 0 6px ${col})` } : undefined} />;
            })}
            {/* fader */}
            {["+10", "0", "-10", "-20", "-40", "-∞"].map((t, i) => (
              <g key={t}>
                <text x={fx - 46} y={vu0 + (i * (vu1 - vu0)) / 5 + 10} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#9A9AAA">{t}</text>
                <line x1={fx - 36} y1={vu0 + (i * (vu1 - vu0)) / 5} x2={fx - 20} y2={vu0 + (i * (vu1 - vu0)) / 5} stroke="#6A6A78" strokeWidth={3} />
              </g>
            ))}
            <rect x={fx - 8} y={vu0 - 10} width={16} height={vu1 - vu0 + 20} rx={8} fill="#0D0D12" />
            <g transform={`translate(${fx} ${knobY})`}>
              <rect x={-44} y={-30} width={88} height={60} rx={10} fill="#CFCFD8" stroke={NOIR} strokeWidth={5} />
              <rect x={-44} y={-5} width={88} height={10} fill={NOIR} />
            </g>
            {/* bouton MUTE */}
            <g transform={`translate(${X + 200} ${T + 520})`}>
              {mute && <circle r={70} fill={ROUGE} opacity={0.35} style={{ filter: "blur(14px)" }} />}
              <rect x={-60} y={-46} width={120} height={92} rx={16} fill={mute ? "#FF4848" : "#4A2226"} stroke={NOIR} strokeWidth={6} />
              <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={mute ? "#FFFFFF" : "#8A5A5E"}>MUTE</text>
            </g>
            <g transform={`translate(${X + 200} ${T + 680})`}>
              <circle r={44} fill="#3A3A46" stroke={NOIR} strokeWidth={5} />
              <line x1={0} y1={0} x2={0} y2={-34} stroke={CREME} strokeWidth={6} strokeLinecap="round" transform={`rotate(${-120 + 120 * (1 - kF)})`} />
            </g>
          </g>
          {kS > 0.01 && (
            <g transform={`translate(${X} ${T + 372}) scale(${kS}) rotate(-3)`}>
              <rect x={-ws / 2} y={-48} width={ws} height={96} rx={48} fill={couleur} stroke={NOIR} strokeWidth={8} />
              <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill="#FFFFFF" stroke={NOIR} strokeWidth={9} paintOrder="stroke fill">{sujet}</text>
            </g>
          )}
          <TamponSvg f={f - tMute - 4} x={X - 20} y={T + 600} text="COUPÉ" size={96} angle={-12} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Sourdine n°1 : le petit frère sous la douche ———

export const Frere: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSix = mot(p, "s06", 0);
  const tClic = mot(p, "s06", 7) + 2;
  const tEncore = p.s.s07 ?? d - 60;
  const tPersonne = mot(p, "s07", 5);
  const fr: Place = { x: 790, y: 1720, scale: 1.15, facing: -1, pose: withLean({ ...P.debout, head: Math.sin(f / 6) * 10, armFront: [130 + Math.sin(f / 5) * 20, 40], armBack: [-20, 20] }, Math.sin(f / 7) * 4) };
  const hf = jointWorld(fr, "head");
  const exprF = { ...CHANTE, mouth: (Math.floor(f / 5) % 3 === 0 ? "o" : "ovale") as Expression["mouth"] };
  const toi: Place = { x: 220, y: 1720, scale: 1.15, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tClic - 10, P.vise], [tEncore + 4, P.rire], [tPersonne, P.rire2]]), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, { ...BLASE, look: { x: 1, y: 0 } }], [tClic - 8, E.sournois], [tEncore + 4, E.fouRire]]);
  const main = jointWorld(toi, "handFront");
  // notes : avant le clic, colorées et qui montent ; après, grises et qui tombent
  const notes = Array.from({ length: 10 }).map((_, i) => {
    const t0 = i * 9;
    const age = (((f - t0) % 90) + 90) % 90;
    return { i, age, x: hf.x - 60 - age * 2.6 + Math.sin((f + i * 20) / 8) * 20, y: hf.y - 40 - age * 3.2 };
  });
  const kH = ressort(f - tSix, 260, 12) * lin(f, tClic + 10, tClic + 20, 1, 0);
  return (
    <AbsoluteFill>
      <SalleDeBain blur={10} />
      <Camera f={f} d={d} from={1} to={1.06} origin="55% 55%">
        <Svg>
          {/* douche : pomme, eau */}
          <path d="M 960 430 L 960 640 Q 960 690 910 700" stroke="#9AA8B0" strokeWidth={18} fill="none" strokeLinecap="round" />
          <ellipse cx={880} cy={712} rx={70} ry={22} fill="#B8C4CA" transform="rotate(-18 880 712)" />
          {Array.from({ length: 14 }).map((_, i) => {
            const x0 = 830 + i * 8;
            const ph = (f * 26 + i * 53) % 420;
            return <line key={i} x1={x0 - 20} y1={730 + ph} x2={x0 - 26} y2={770 + ph} stroke="#BFE6F5" strokeWidth={5} strokeLinecap="round" opacity={0.6} />;
          })}
          <Perso p={fr} look={FRERE} expr={exprF} blink={0} />
          {/* paroi vitrée */}
          <rect x={540} y={1215} width={500} height={600} rx={10} fill="#CFE6F0" opacity={0.62} />
          <rect x={540} y={1215} width={500} height={600} rx={10} fill="none" stroke="#E9F4F8" strokeWidth={10} />
          {[0, 1, 2].map((i) => <line key={i} x1={600 + i * 130} y1={1700} x2={760 + i * 130} y2={1260} stroke="#FFFFFF" strokeWidth={14} opacity={0.35} />)}
          {notes.map(({ i, age, x, y }) => {
            if (f < tClic) {
              if (age > 80) return null;
              return <Note key={i} x={x} y={y} s={0.9} color={i % 2 ? JAUNE : CYAN} rot={Math.sin(age / 6) * 14} double={i % 3 === 0} />;
            }
            // après le clic : les notes déjà en l'air tombent, les nouvelles sortent grises et tombent
            const dt = f - tClic;
            const yy = y + dt * 6 + dt * dt * 0.8;
            if (yy > 1900) return null;
            return <Note key={i} x={x} y={yy} s={0.85} color={GRIS} rot={dt * 8 + i * 20} double={i % 3 === 0} />;
          })}
          <Horloge x={330} y={600} k={kH} texte="06:00" color={ROUGE} />
          <Sourdine f={f - tClic + 3} main={{ x: main.x + 50, y: main.y - 20 }} tete={hf} haut={190} s={1} />
          <Perso p={toi} look={TOI_PYJ} expr={exprT} blink={blinkAt(f, 2)} held={f >= tClic - 12 ? <TelecMain appui={f >= tClic - 2 && f < tClic + 4 ? 1 : 0} /> : undefined} />
          <Pop f={f - tPersonne} x={330} y={760} text="0 dB" color={CREME} size={100} dur={Math.max(20, d - tPersonne)} rot={-6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Sourdine n°2 : la belle-mère au repas du dimanche ———

const TABLE = 1310;
const assisY = (s: number) => TABLE + 30 + 128 * s;
const Table: React.FC<{ f: number; etoiles?: number }> = ({ f, etoiles = 0 }) => (
  <g>
    <rect x={-20} y={TABLE} width={W + 40} height={H - TABLE} fill="#D9CDB6" />
    <rect x={-20} y={TABLE} width={W + 40} height={18} fill="#FFFFFF" opacity={0.6} />
    {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={i * 200 + 60} y1={TABLE + 40} x2={i * 200 + 40} y2={H} stroke="#D4CDBE" strokeWidth={6} />)}
    {/* assiettes */}
    {[210, 870].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={TABLE + 40} rx={110} ry={30} fill="#FFFFFF" stroke="#C8C0B0" strokeWidth={4} />
        <ellipse cx={x} cy={TABLE + 38} rx={50} ry={13} fill="#E2A640" />
      </g>
    ))}
    {/* le gratin */}
    <g transform={`translate(540 ${TABLE + 20})`}>
      <rect x={-150} y={-40} width={300} height={90} rx={26} fill="#C8C4D0" stroke="#8C8898" strokeWidth={6} />
      <ellipse cx={0} cy={-36} rx={140} ry={30} fill="#E0A23A" />
      {[[-80, -40], [-20, -30], [50, -42], [100, -32], [-50, -26], [20, -48]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={20} ry={8} fill="#A8621E" />)}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${-60 + i * 60} -80 q 18 -30 0 -60 q -18 -30 0 -60`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round"
          opacity={0.25 + 0.15 * Math.sin(f / 6 + i)} transform={`translate(0 ${-((f * 1.5 + i * 20) % 40)})`} />
      ))}
      {etoiles > 0.01 && [-2, -1, 0, 1, 2].map((i) => {
        const k = ressort(etoiles * 30 - (i + 2) * 3, 300, 10);
        return k > 0.01 ? (
          <path key={i} transform={`translate(${i * 82} -120) scale(${k})`} d="M 0 -34 L 10 -11 L 34 -10 L 15 6 L 21 30 L 0 17 L -21 30 L -15 6 L -34 -10 L -10 -11 Z" fill={JAUNE} stroke={NOIR} strokeWidth={5} />
        ) : null;
      })}
    </g>
  </g>
);

export const Belle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tGoute = mot(p, "s08", 4);
  const tR = p.s.r1 ?? 60;
  const tClic = (p.s.s09 ?? d - 70) + 2;
  const tMime = mot(p, "s09", 1);
  const tDelice = mot(p, "s09", 9);
  const sb = 1.12;
  const mime = Math.floor((f - tMime) / 7) % 2 === 0 ? P.assisMime1 : P.assisMime2;
  const belle: Place = {
    x: 860, y: assisY(sb), scale: sb, facing: -1,
    pose: f >= tMime ? mime : poseAt(f, FPS, [[0, P.assis], [tGoute - 4, P.assisGoute], [tR, P.assisParle]]),
  };
  const exprB = f >= tClic ? parle(f, tClic, d, { ...E.rage, mouth: "cri" }, 3) : f >= tR ? parle(f, tR, tClic - 4, JUGE, 3) : f >= tGoute ? { ...E.concentre, lid: 0.6 } : E.neutre;
  const toi: Place = { x: 210, y: assisY(1.14), scale: 1.14, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.assis], [tR + 4, P.assisGene], [tClic - 10, P.assisVise], [tMime + 6, P.assisFier], [tDelice - 2, P.assisMange]]), breathe(f, 0.5)) };
  const exprT = exprAt(f, [[0, { ...E.joie, look: { x: 1, y: 0.2 } }], [tGoute + 4, { ...E.inquiet, look: { x: 1, y: 0 } }], [tR + 6, E.rage], [tClic - 8, E.sournois], [tMime + 6, E.fier], [tDelice, { ...E.joie, fx: { joues: true } }]]);
  const conj: Place = { x: 545, y: assisY(0.96) - 30, scale: 0.96, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.assis], [tR + 4, P.assisGene], [tDelice - 2, P.assisMange]]), breathe(f + 20, 0.5)) };
  const exprC = exprAt(f, [[0, { ...E.joie, look: { x: 1, y: 0 } }], [tR + 4, E.gene], [tMime + 10, E.joie]]);
  const hb = jointWorld(belle, "head");
  const main = jointWorld(toi, "handFront");
  const fourchette = <g><line x1={0} y1={0} x2={0} y2={-80} stroke="#C9CEDC" strokeWidth={7} strokeLinecap="round" />{[-8, 0, 8].map((x) => <line key={x} x1={x} y1={-80} x2={x} y2={-104} stroke="#C9CEDC" strokeWidth={4} />)}</g>;
  return (
    <AbsoluteFill>
      <Salon blur={16} />
      <AbsoluteFill style={{ background: "rgba(40,24,10,0.15)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="55% 60%">
        <Svg>
          <Perso p={conj} look={CONJOINT} expr={exprC} blink={blinkAt(f, 6)} held={f >= tDelice - 2 ? fourchette : undefined} />
          <Perso p={belle} look={BELLE} expr={exprB} blink={blinkAt(f, 4)} held={f < tR + 10 ? fourchette : undefined} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} held={f >= tClic - 12 && f < tDelice - 4 ? <TelecMain appui={f >= tClic - 2 && f < tClic + 4 ? 1 : 0} /> : f >= tDelice - 4 ? fourchette : undefined} />
          <Table f={f} etoiles={lin(f, tDelice, tDelice + 20)} />
          <Sourdine f={f - tClic + 3} main={{ x: main.x + 50, y: main.y - 20 }} tete={hb} haut={190} s={1} />
          <BulleVide x={hb.x - 210} y={hb.y - 230} k={ressort(f - tMime, 260, 12) * (f < tDelice ? 1 : lin(f, tDelice, tDelice + 6, 1, 0))} dir={-1} f={f} />
          <Fixe f={f - tMime - 6} x={hb.x - 150} y={hb.y - 340} text="EN MIME" color={CREME} size={56} rot={-6} fin={tDelice - tMime - 8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le montage : 47 personnes ———

const Panneau: React.FC<{ f: number; y: number; titre: string; bruit: string; fond: string; muet: number; children: React.ReactNode }> = ({ f, y, titre, bruit, fond, muet, children }) => {
  if (f < 0) return null;
  const k = ressort(f, 220, 14);
  const tx = (1 - k) * 1100;
  const km = ressort(f - muet, 300, 11);
  return (
    <g transform={`translate(${tx} ${y})`}>
      <rect x={58} y={6} width={970} height={200} rx={24} fill="#000" opacity={0.4} />
      <rect x={50} y={0} width={970} height={200} rx={24} fill={fond} stroke={NOIR} strokeWidth={7} />
      <g>{children}</g>
      <text x={84} y={58} fontFamily={FONT} fontWeight={900} fontSize={40} fill={CREME} stroke={NOIR} strokeWidth={7} paintOrder="stroke fill">{titre}</text>
      <g transform={`translate(720 128) rotate(-6)`}>
        <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={f >= muet ? "#6A6A78" : JAUNE} stroke={NOIR} strokeWidth={10} paintOrder="stroke fill"
          transform={`translate(${f < muet ? Math.sin(f * 2) * 4 : 0} 0)`}>{bruit}</text>
        {km > 0.01 && <line x1={-200 * km} y1={-28} x2={200 * km} y2={-28} stroke={ROUGE} strokeWidth={12} strokeLinecap="round" />}
      </g>
      <Muet x={940} y={104} k={km} s={0.9} />
    </g>
  );
};

export const Montage: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const t1 = mot(p, "s10", 4) - 4;
  const t2 = mot(p, "s10", 8) - 4;
  const t3 = mot(p, "s10", 12) - 4;
  const t47 = mot(p, "s10", 13);
  const kSort = lin(f, t47 - 6, t47 + 4);
  const bebe: Expression = { ...E.sanglots, mouth: "cri" };
  const xH = interpolate(f, [t47 - 6, t47 + 8], [190, 540], clamp);
  const hero: Place = { x: xH, y: 1700, scale: 0.92, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.vise], [t47 + 2, P.fier]]), breathe(f, 0.5)) };
  const kHero = ressort(f + 4, 220, 13);
  const cols = 8;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #2A2440 0%, #15122A 60%, #0A0816 100%)" }} />
      <Camera f={f} d={d} from={1} to={1.04} origin="50% 50%">
        <Svg>
          <g opacity={1 - kSort} transform={`translate(540 900) scale(${1 - 0.25 * kSort}) translate(-540 -900)`}>
            <Panneau f={f - t1} y={460} titre="LA PERCEUSE DU VOISIN" bruit="BRRRR" fond="#6A3A34" muet={10}>
              {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 5 }).map((_, c) => (
                <rect key={`${r}-${c}`} x={60 + c * 110 + (r % 2) * 55} y={70 + r * 22} width={104} height={18} fill="#7E4A40" opacity={0.6} />
              )))}
              <g transform={`translate(${430 + Math.sin(f * 3) * 3} 120)`}>
                <rect x={-150} y={-20} width={130} height={60} rx={14} fill="#F2B632" stroke={NOIR} strokeWidth={5} />
                <rect x={-110} y={30} width={44} height={70} rx={10} fill="#2A2A33" />
                <rect x={-20} y={0} width={70} height={18} fill="#B8BCC8" />
              </g>
              {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={500 + ((f * 5 + i * 17) % 60)} cy={120 + Math.sin(i * 3 + f / 3) * 30} r={6} fill="#D8C8B0" opacity={0.7} />)}
            </Panneau>
            <Panneau f={f - t2} y={680} titre="LE BÉBÉ DU TRAIN" bruit="OUIIIN" fond="#35506A" muet={10}>
              <rect x={90} y={70} width={260} height={110} rx={40} fill="#9CC4DA" opacity={0.5} />
              <rect x={380} y={60} width={120} height={130} rx={24} fill="#22344A" />
              <Stickman x={440} y={196} scale={0.22} pose={{ ...P.debout, head: Math.sin(f / 3) * 8 }} expr={f - t2 >= 10 ? parle(f, 0, d, bebe, 3) : bebe} outfit="pyjamaRose" rims={RIM_F} tete={<Couette />} shadow={false} />
            </Panneau>
            <Panneau f={f - t3} y={900} titre="LE KLAXONNEUR" bruit="TÛÛÛT" fond="#3A4A3A" muet={10}>
              <rect x={50} y={164} width={970} height={36} fill="#2A2A30" />
              <g transform={`translate(${300 + Math.sin(f) * 2} 168) scale(0.85)`}>
                <path d="M -200 0 L -200 -60 Q -190 -80 -150 -84 L -90 -130 Q -60 -146 20 -144 Q 80 -142 110 -90 L 180 -80 Q 210 -76 210 -40 L 210 0 Z" fill="#C8413B" stroke={NOIR} strokeWidth={6} />
                <path d="M -80 -90 L -50 -126 L 70 -126 L 92 -90 Z" fill="#9CC4DA" />
                <circle cx={-120} cy={0} r={34} fill="#1A1A20" />
                <circle cx={130} cy={0} r={34} fill="#1A1A20" />
                <circle cx={10} cy={-100} r={22} fill={C.silhouette} />
              </g>
            </Panneau>
          </g>
          {/* les 47 icônes */}
          {RAFALE.map((t, i) => {
            const g = t - o;
            if (f < g) return null;
            const k = ressort(f - g, 320, 12);
            const c = i % cols;
            const r = Math.floor(i / cols);
            return <Muet key={i} x={140 + c * 115 + (r % 2) * 20} y={540 + r * 92} k={k} s={0.72} />;
          })}
          {kHero > 0.01 && (
            <g transform={`translate(0 ${(1 - kHero) * 400})`}>
              <Perso p={hero} look={TOI} expr={f >= t47 + 2 ? E.fier : E.sournois} blink={blinkAt(f, 2)} held={<TelecMain appui={[t1, t2, t3].some((t) => f >= t + 8 && f < t + 12) || (f >= t47 - 4 && Math.floor(f / 2) % 2 === 0) ? 1 : 0} />} />
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Sourdine n°3 : ta mère au téléphone ———

const Canape: React.FC = () => (
  <g transform="translate(0 -180)">
    <rect x={20} y={1230} width={640} height={250} rx={40} fill="#2E4A5A" />
    <rect x={20} y={1230} width={640} height={40} rx={20} fill="#3A5A6C" />
    <rect x={0} y={1400} width={110} height={260} rx={30} fill="#264050" />
    <rect x={590} y={1400} width={110} height={260} rx={30} fill="#264050" />
  </g>
);
const CanapeAvant: React.FC = () => (
  <g transform="translate(0 -180)">
    <rect x={60} y={1520} width={580} height={150} rx={30} fill="#2A4454" />
    <rect x={0} y={1440} width={110} height={240} rx={30} fill="#264050" />
    <rect x={590} y={1440} width={110} height={240} rx={30} fill="#264050" />
  </g>
);

export const Mere: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tTroisieme = mot(p, "s11", 4);
  const tR = p.s.r2 ?? 60;
  const tClic = (p.s.s12 ?? d - 40) + 2;
  const tOublie = mot(p, "s12", 1);
  const toi: Place = { x: 330, y: 1350 + 128 * 1.1, scale: 1.1, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.assis], [tR + 4, P.assisGene], [tClic - 10, P.assisVise], [tOublie + 2, P.affale]]), breathe(f, 0.5)) };
  const exprT = exprAt(f, [[0, { ...BLASE, look: { x: 1, y: -0.2 } }], [tR + 4, { ...BLASE, lid: 0.75, look: { x: 0.2, y: -1 } }], [tClic - 8, E.sournois], [tOublie + 2, { ...E.joie, eyes: "arc" }]]);
  const main = jointWorld(toi, "handFront");
  const kTel = ressort(f, 220, 13) * lin(f, tOublie + 10, tOublie + 22, 1, 0.5);
  const telX = 780;
  const telY = 860;
  const ecran = f >= tR ? (f >= tClic ? "muet" : "encours") : "entrant";
  const kB = ressort(f - tTroisieme, 300, 11);
  const tele = <TelecMain appui={f >= tClic - 2 && f < tClic + 4 ? 1 : 0} />;
  // la télécommande lancée sur le canapé
  const kLance = lin(f, tOublie + 2, tOublie + 16);
  return (
    <AbsoluteFill>
      <Salon blur={14} />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 60%">
        <Svg>
          <Canape />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} held={f >= tClic - 12 && kLance <= 0 ? tele : undefined} />
          <CanapeAvant />
          {kLance > 0 && kLance < 1 && (
            <g transform={`translate(${main.x + 200 * kLance} ${main.y - 260 * Math.sin(kLance * Math.PI) + 120 * kLance}) rotate(${kLance * 540})`}><Telec s={0.62} /></g>
          )}
          {kLance >= 1 && <g transform="translate(560 1272) rotate(80)"><Telec s={0.62} /></g>}
          <Tel x={telX} y={telY} s={kTel} vibre={ecran === "entrant" ? 1 : 0} f={f} rot={4} ecran={ecran === "muet" ? "#141820" : "#17223A"}>
            <EcranAppel f={f} etat={ecran} duree={`00:${String(Math.max(0, Math.floor((f - tR) / 30))).padStart(2, "0")}`} id="m1" parle={ecran === "encours"} />
            {ecran === "muet" && <Muet x={0} y={-60} k={ressort(f - tClic - 2, 300, 11)} s={1.5} />}
          </Tel>
          {kB > 0.01 && (
            <g transform={`translate(${telX + 130} ${telY - 300}) scale(${kB})`}>
              <circle r={56} fill={ROUGE} stroke={NOIR} strokeWidth={6} />
              <text y={24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill="#FFFFFF">3</text>
            </g>
          )}
          {ecran === "encours" && <Ondes f={f} x={telX - 190} y={telY - 60} dir={-1} color={CYAN} s={1.1} />}
          <Sourdine f={f - tClic + 3} main={{ x: main.x + 50, y: main.y - 20 }} tete={{ x: telX - 20, y: telY - 60 }} haut={0} s={0} />
          <OndesMortes f={f - tClic} x={telX - 190} y={telY - 60} dir={-1} s={1.1} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Trois jours plus tard : les appels muets ———

export const Appels: React.FC<PlanProps> = (p) => {
  const { f, d, o } = p;
  const tRappelle = mot(p, "s13", 5);
  const tDecroche = mot(p, "s13", 7);
  const tSilence = mot(p, "s13", 8);
  const tEncore = p.s.s14 ?? d - 60;
  const tOnze = mot(p, "s14", 2);
  const tRaccroche = mot(p, "s14", 5);
  const appels = APPELS.map((a) => a - o);
  const nb = appels.filter((a) => f >= a).length;
  const ecran: "entrant" | "encours" | "log" = f < tDecroche ? "entrant" : f < tEncore ? "encours" : "log";
  const toi: Place = { x: 230, y: 1740, scale: 1.05, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tDecroche - 4, P.oreille], [tEncore + 10, P.oreille], [tRaccroche, P.raccroche]]), breathe(f, 0.5)) };
  const exprT = exprAt(f, [[0, { ...E.neutre, look: { x: 1, y: -0.2 } }], [tDecroche, { ...E.joie, look: { x: 1, y: 0 } }], [tSilence, { ...E.inquiet, look: { x: 1, y: 0 } }], [tEncore + 8, BLASE], [tOnze, { ...E.rage, fx: { veine: true } }]]);
  const kTel = ressort(f - 4, 220, 13);
  const kTitre = ressort(f, 260, 12);
  return (
    <AbsoluteFill>
      <Salon blur={16} nuit />
      <AbsoluteFill style={{ background: "rgba(8,8,20,0.35)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="55% 50%" shake={f >= tRaccroche && f < tRaccroche + 12 ? 10 : 0}>
        <Svg>
          <Tel x={690} y={960} s={1.08 * kTel} vibre={ecran === "entrant" && f >= tRappelle - 6 ? 1 : 0} f={f} rot={3}>
            {ecran !== "log" ? (
              <g>
                <EcranAppel f={f} etat={ecran === "entrant" ? "entrant" : "muet"} duree={`00:0${Math.min(9, Math.max(0, Math.floor((f - tDecroche) / 30)))}`} id="m2" />
                {ecran === "encours" && (
                  <g>
                    <line x1={-110} y1={-190} x2={110} y2={-190} stroke={GRIS} strokeWidth={6} />
                    <Muet x={92} y={-130} k={ressort(f - tSilence, 300, 11)} s={0.7} />
                  </g>
                )}
              </g>
            ) : (
              <g>
                <text y={-210} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF">RÉCENTS</text>
                {appels.slice(0, 11).map((a, i) => {
                  if (f < a) return null;
                  const k = ressort(f - a, 320, 13);
                  const y = -158 + i * 40;
                  return (
                    <g key={i} opacity={k} transform={`translate(${(1 - k) * 60} 0)`}>
                      <text x={-120} y={y} fontFamily={FONT} fontWeight={900} fontSize={30} fill={ROUGE}>MAMAN</text>
                      <text x={120} y={y} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#8A92A8">0 s</text>
                      <line x1={-120} y1={y + 12} x2={120} y2={y + 12} stroke="#2A3450" strokeWidth={2} />
                    </g>
                  );
                })}
              </g>
            )}
          </Tel>
          {kTitre > 0.01 && f < tRappelle + 6 && (
            <g transform={`translate(540 560) scale(${kTitre}) rotate(-3)`} opacity={lin(f, tRappelle, tRappelle + 6, 1, 0)}>
              <rect x={-330} y={-60} width={660} height={110} rx={18} fill={JAUNE} stroke={NOIR} strokeWidth={7} />
              <text y={20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={NOIR}>3 JOURS PLUS TARD</text>
            </g>
          )}
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} held={f >= tDecroche - 4 ? <TelMain rot={-20} /> : undefined} />
          {f >= tDecroche + 2 && f < tEncore && (
            <g transform={`translate(330 990) scale(${ressort(f - tDecroche - 2, 300, 12)})`}>
              <path d="M -40 60 L -70 100 L 0 64 Z" fill={CREME} />
              <rect x={-120} y={-56} width={240} height={120} rx={50} fill={CREME} stroke={NOIR} strokeWidth={5} />
              <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={NOIR}>ALLÔ ?</text>
            </g>
          )}
          <Pop f={f - tOnze} x={830} y={590} text={`×${Math.max(2, nb)}`} color={ROUGE} size={140} dur={Math.max(24, d - tOnze)} rot={-8} />
          <Onde f={f - tRaccroche} x={690} y={1190} color={ROUGE} max={200} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le retournement : elle n'appelle jamais onze fois ———

export const Twist: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tComprends = mot(p, "s15", 2);
  const tMere = mot(p, "s15", 3);
  const tJamais = mot(p, "s15", 6);
  const toi: Place = { x: 440, y: 1120 + 516 * 2.3, scale: 2.3, facing: 1, pose: withLean({ ...P.debout, head: f >= tJamais ? -6 : 4 }, breathe(f, 0.4)) };
  const exprT = exprAt(f, [[0, { ...E.rage, fx: { veine: true } }], [tComprends, { ...E.choc, look: { x: 0.6, y: -0.3 } }], [tJamais, E.panique]]);
  const kSouv = ressort(f - tMere, 220, 13);
  return (
    <AbsoluteFill>
      <Salon blur={22} nuit />
      <AbsoluteFill style={{ background: `rgba(60,6,12,${lin(f, tComprends, tJamais + 10, 0.1, 0.45)})` }} />
      <Camera f={f} d={d} from={1} to={1.14} origin="45% 55%" shake={f >= tJamais && f < tJamais + 20 ? 9 : 0}>
        <Svg>
          <Perso p={toi} look={TOI} expr={exprT} blink={f >= tComprends ? 0 : blinkAt(f, 2)} />
          {kSouv > 0.01 && (
            <g transform={`translate(800 800) scale(${0.8 * kSouv})`}>
              {[[-150, 250, 20], [-110, 190, 30]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#E8DCC0" />)}
              <circle r={170} fill="#E8DCC0" stroke={NOIR} strokeWidth={6} />
              <g opacity={0.9} style={{ filter: "sepia(0.8)" }}>
                <Tel x={0} y={0} s={0.42} f={f} ecran="#141820">
                  <Avatar id="tw" look={MERE} expr={{ ...MORALE, mouth: "ovale" }} r={100} fond="#3A4A70" />
                </Tel>
              </g>
              <Muet x={60} y={-40} k={1} s={1.1} />
              <text x={0} y={140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={ROUGE} stroke={NOIR} strokeWidth={7} paintOrder="stroke fill">CLIC</text>
            </g>
          )}
          <Fixe f={f - tJamais} x={480} y={612} text="JAMAIS 11 FOIS" color={ROUGE} size={84} rot={-4} />
        </Svg>
      </Camera>
      <Flash f={f - tJamais} dur={6} color="#FF8080" />
    </AbsoluteFill>
  );
};

// ——— La carte : il faut la regarder dans les yeux ———

export const Twist2: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSon = mot(p, "s16", 5);
  const tRegarder = mot(p, "s16", 9);
  const A = { x: 230, y: 1250 };
  const B = { x: 830, y: 790 };
  const kR = lin(f, 4, tSon + 6);
  const pts = [A, { x: 300, y: 1000 }, { x: 560, y: 960 }, { x: 640, y: 800 }, B];
  // tracé progressif
  const seg = pts.slice(1).map((b, i) => Math.hypot(b.x - pts[i].x, b.y - pts[i].y));
  const tot = seg.reduce((a, b) => a + b, 0);
  const dPath = `M ${pts.map((q) => `${q.x} ${q.y}`).join(" L ")}`;
  const toi: Place = { x: A.x, y: A.y + 250, scale: 0.42, facing: 1, pose: walkPose(f, 0.8) };
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%">
        <Svg>
          {/* la ville */}
          {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 5 }).map((_, c) => (
            <rect key={`${r}-${c}`} x={70 + c * 190} y={560 + r * 150} width={150} height={110} rx={10} fill="#22305A" stroke="#3A4C80" strokeWidth={3} />
          )))}
          <path d="M -20 1100 Q 300 1020 520 1100 T 1100 1070" stroke="#2F6A9A" strokeWidth={60} fill="none" opacity={0.85} />
          <path d={dPath} stroke={JAUNE} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${tot * kR} ${tot}`} />
          {kR > 0.95 && (
            <g transform={`translate(560 880) rotate(-6)`}>
              <rect x={-120} y={-50} width={240} height={96} rx={20} fill={JAUNE} stroke={NOIR} strokeWidth={6} />
              <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={NOIR}>14 KM</text>
            </g>
          )}
          {/* épingles */}
          <g transform={`translate(${A.x} ${A.y})`}>
            <path d="M 0 0 Q -46 -60 -46 -96 A 46 46 0 1 1 46 -96 Q 46 -60 0 0 Z" fill={C.sweatBleu} stroke={NOIR} strokeWidth={5} />
            <text y={-82} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill="#FFFFFF">TOI</text>
          </g>
          <g transform={`translate(${B.x} ${B.y - 120})`}>
            <Avatar id="carte" look={MERE} expr={{ ...E.panique, mouth: "cri" }} r={84} fond="#C8413B" f={f} />
            <Muet x={70} y={-70} k={1} s={0.62} />
            <text y={136} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={CREME} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">MAMAN</text>
          </g>
          <Perso p={toi} look={TOI} expr={E.panique} blink={0} />
          {f >= tRegarder && (
            <g transform={`translate(540 1545) scale(${ressort(f - tRegarder, 260, 12)}) rotate(-3)`}>
              <rect x={-330} y={-70} width={660} height={130} rx={22} fill={CYAN} stroke={NOIR} strokeWidth={7} />
              {[-250, -160].map((x) => (
                <g key={x} transform={`translate(${x} -6)`}>
                  <ellipse rx={36} ry={24} fill="#FFFFFF" stroke={NOIR} strokeWidth={5} />
                  <circle r={12} fill={NOIR} />
                </g>
              ))}
              <text x={95} y={19} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={NOIR}>DANS LES YEUX</text>
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La course ———

const Escaliers: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "linear-gradient(#2A2630, #18151C)" }}>
    <Svg>
      <rect x={0} y={0} width={W} height={H} fill="#2C2832" />
      {Array.from({ length: 16 }).map((_, i) => {
        const x = -200 + i * 90 - ((f * 6) % 90);
        const y = 1900 - i * 70 + ((f * 6) % 90) * (70 / 90);
        return <g key={i}><rect x={x} y={y} width={92} height={400} fill="#4A4250" /><rect x={x} y={y} width={92} height={14} fill="#6A6070" /></g>;
      })}
      <line x1={-100} y1={1500 + ((f * 6) % 90) * (70 / 90)} x2={1300} y2={400 + ((f * 6) % 90) * (70 / 90)} stroke="#8A7A6A" strokeWidth={12} />
      {[0, 1].map((i) => (
        <text key={i} x={220 + i * 560} y={700 + i * 0} fontFamily={FONT} fontWeight={900} fontSize={110} fill="#5A5062" opacity={0.8}>{`${4 + i + Math.floor(f / 20)}ᵉ`}</text>
      ))}
    </Svg>
  </AbsoluteFill>
);

export const Course: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const b1 = mot(p, "s17", 4) - 2;
  const b2 = mot(p, "s17", 6) - 2;
  const b3 = mot(p, "s17", 8) - 2;
  const sueur: Expression = { ...E.panique, fx: { sueur: true } };
  if (f < b1) {
    const pl: Place = { x: 520, y: 1720, scale: 1.12, facing: 1, pose: withLean(walkPose(f, 0.75), 18) };
    return (
      <AbsoluteFill>
        <Rue moment="soir" decalage={f * 45} blur={10} />
        <Camera f={f} d={b1} from={1.02} to={1.06} shake={5}>
          <Svg>
            {Array.from({ length: 7 }).map((_, i) => <line key={i} x1={40 + ((i * 160 - f * 50) % 1100 + 1100) % 1100} y1={900 + i * 90} x2={240 + ((i * 160 - f * 50) % 1100 + 1100) % 1100} y2={900 + i * 90} stroke={CREME} strokeWidth={6} opacity={0.3} strokeLinecap="round" />)}
            <Perso p={pl} look={TOI} expr={sueur} blink={0} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  if (f < b2) {
    const g = f - b1;
    const pl: Place = { x: 520, y: 1700, scale: 1.12, facing: 1, pose: withLean({ ...P.barre, legFront: [6 + Math.abs(Math.sin(g / 2)) * 14, 0] }, Math.sin(g / 3) * 3) };
    return (
      <AbsoluteFill>
        <Metro defile={g * 60} />
        <Svg>
          <rect x={pl.x + 42} y={0} width={16} height={1750} fill="#B8BCC8" />
          <Perso p={pl} look={TOI} expr={{ ...E.inquiet, fx: { sueur: true }, look: { x: 1, y: -0.3 } }} blink={0} />
        </Svg>
      </AbsoluteFill>
    );
  }
  if (f < b3) {
    const g = f - b2;
    const pl: Place = { x: 360 + g * 6, y: 1500 - g * 4.7, scale: 1.0, facing: 1, pose: withLean(walkPose(g, 0.8), 14) };
    return (
      <AbsoluteFill>
        <Escaliers f={g} />
        <Camera f={g} d={b3 - b2} from={1.0} to={1.04} shake={4}>
          <Svg>
            <Perso p={pl} look={TOI} expr={sueur} blink={0} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const g = f - b3;
  const tBam = 10;
  const kP = lin(g, tBam, tBam + 6);
  const pl: Place = { x: 180 + lin(g, 0, tBam, 0, 260) + kP * 120, y: 1720, scale: 1.1, facing: 1, pose: g < tBam ? withLean(walkPose(g, 0.8), 22) : { ...P.raccroche, lean: 26, armFront: [70, 0], armBack: [-40, 10] } };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(#3A3036, #221C22)" }} />
      <Camera f={g} d={d - b3} from={1.0} to={1.05} shake={g >= tBam && g < tBam + 12 ? 16 : 0}>
        <Svg>
          <rect x={0} y={1680} width={W} height={240} fill="#1A1418" />
          <rect x={560} y={760} width={420} height={940} fill="#120E12" />
          <rect x={560} y={1660} width={420} height={40} fill="#FFE2B0" opacity={0.5 * kP} />
          <g transform={`translate(560 760) scale(${1 - 0.82 * kP} 1) skewY(${-8 * kP})`}>
            <rect x={0} y={0} width={420} height={940} fill="#7A4A2E" stroke={NOIR} strokeWidth={8} />
            <rect x={50} y={60} width={320} height={360} fill="none" stroke="#5A341E" strokeWidth={10} />
            <rect x={50} y={500} width={320} height={360} fill="none" stroke="#5A341E" strokeWidth={10} />
            <circle cx={360} cy={480} r={20} fill="#D8B060" />
          </g>
          <Perso p={pl} look={TOI} expr={sueur} blink={0} />
          <Pop f={g - tBam} x={800} y={700} text="BAM" color={JAUNE} size={150} dur={30} rot={-10} />
          <Onde f={g - tBam} x={620} y={1200} color={JAUNE} max={300} />
        </Svg>
      </Camera>
      <Flash f={g - tBam} dur={5} />
    </AbsoluteFill>
  );
};

// ——— Chez elle : par terre, rien de cassé ; dans les yeux ———

const SOLC = 1420;
const SC = 1.3;
const Escabeau: React.FC = () => (
  <g transform={`translate(600 ${SOLC + 10}) rotate(72) scale(1.2)`}>
    <rect x={-8} y={-560} width={22} height={560} fill="#B8BCC8" stroke={NOIR} strokeWidth={4} />
    <rect x={110} y={-540} width={22} height={540} fill="#9AA0AE" stroke={NOIR} strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={6} y={-120 - i * 120} width={112} height={18} fill="#C9CEDC" stroke={NOIR} strokeWidth={3} />)}
  </g>
);
const SolCuisine: React.FC = () => (
  <g>
    <rect x={0} y={SOLC - 30} width={W} height={H - SOLC + 30} fill="#3A2E28" />
    {Array.from({ length: 7 }).map((_, i) => <line key={i} x1={i * 180 - 40} y1={SOLC - 30} x2={i * 240 - 300} y2={H} stroke="#2A201C" strokeWidth={6} />)}
    <rect x={0} y={SOLC - 34} width={W} height={10} fill="#5A4A40" />
  </g>
);
const seiza = (p: Partial<Pose> = {}): Pose => ({ lean: 8, head: 4, armBack: [-14, 10], armFront: [40, 40], ...p, legBack: [88, -172], legFront: [92, -168] });

export const Chez: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tRien = mot(p, "s18", 8);
  const tRegarde = p.s.s19 ?? d - 70;
  const tYeux = mot(p, "s19", 3);
  const tClic = mot(p, "s19", 6) + 2;
  const agite = f < tRegarde - 4;
  const mere: Place = {
    x: 690, y: SOLC, scale: SC, facing: -1,
    pose: agite ? solPose(Math.floor(f / 7) % 2 === 0 ? P.solAgite : P.solAgite2) : solPose({ lean: -6, head: -2, armBack: [-30, 20], armFront: [30, 40] }),
  };
  const exprM = f >= tClic ? { ...E.joie, mouth: "ovale" as const } : parle(f, 0, tRegarde - 4, { ...E.panique, mouth: "cri", fx: {} }, 3);
  const xT = interpolate(f, [0, 16, tRegarde, tRegarde + 14], [-160, 230, 230, 300], clamp);
  const kneel = f >= tRien - 4;
  const toi: Place = {
    x: xT, y: SOLC, scale: SC, facing: 1,
    pose: f < 16 ? withLean(walkPose(f, 0.8), 16) : !kneel ? P.panique : poseAt(f, FPS, [[tRien - 4, seiza()], [tClic - 10, seiza({ armFront: [80, 0], lean: 12 })], [tClic + 8, seiza()]]),
  };
  const exprT = exprAt(f, [[0, { ...E.panique, fx: { sueur: true } }], [tRien + 4, E.sanglots], [tYeux, { ...E.concentre, look: { x: 1, y: 0.1 } }], [tClic + 4, E.sanglots]]);
  const hm = jointWorld(mere, "head");
  const ht = jointWorld(toi, "head");
  const main = jointWorld(toi, "handFront");
  const kY = lin(f, tYeux, tYeux + 10) * (f < tClic + 12 ? 1 : 0);
  const zoom = lin(f, tRegarde, tRegarde + 20);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.3 * zoom})`, transformOrigin: "45% 52%" }}>
        <Cuisine blur={14} />
        <AbsoluteFill style={{ background: "rgba(10,10,24,0.2)" }} />
        <Camera f={f} d={d} from={1} to={1.04} origin="55% 55%" shake={f < 10 ? 8 : 0}>
          <Svg>
            <SolCuisine />
            <Escabeau />
            <Perso p={mere} look={MERE} expr={exprM} blink={blinkAt(f, 5)} />
            {f < tRegarde && <BulleVide x={hm.x + 10} y={hm.y - 270} k={ressort(f - 6, 260, 12)} dir={-1} f={f} />}
            {f < tClic && <Muet x={hm.x + 110} y={hm.y - 150 + Math.sin(f / 9) * 4} k={ressort(f - 2, 300, 12)} s={0.8} />}
            <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} held={f >= tClic - 12 && f < tClic + 14 ? <TelecMain appui={f >= tClic - 2 && f < tClic + 4 ? 1 : 0} /> : undefined} />
            {kY > 0.01 && [-1, 1].map((k) => (
              <line key={k} x1={ht.x + 60} y1={ht.y - 6 + k * 4} x2={ht.x + 60 + (hm.x - ht.x - 120) * kY} y2={hm.y - 6 + k * 4} stroke={CYAN} strokeWidth={7}
                strokeDasharray="16 12" strokeDashoffset={-f * 3} />
            ))}
            <Sourdine f={f - tClic + 3} main={{ x: main.x + 40, y: main.y - 16 }} tete={{ x: hm.x + 30, y: hm.y }} haut={180} s={0.8} on />
            {f >= tClic && <Ondes f={f} x={hm.x - 100} y={hm.y + 30} dir={-1} color={VERT} s={0.9} />}
            {f >= tRien && f < tRegarde && <TamponSvg f={f - tRien} x={540} y={700} text="RIEN DE CASSÉ" color={VERT} size={66} angle={-6} />}
          </Svg>
        </Camera>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ——— La réponse : « Tu devrais appeler plus souvent » ———

export const Reponse: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tAppeler = mot(p, "r3", 4);
  const mere: Place = { x: 690, y: SOLC, scale: SC, facing: -1, pose: poseAt(f, FPS, [[0, solPose({ lean: -6, head: -2, armBack: [-30, 20], armFront: [30, 40] })], [3, P.solPointe]]) };
  const toi: Place = { x: 300, y: SOLC, scale: SC, facing: 1, pose: seiza({ lean: f >= tAppeler ? 2 : 8, head: f >= tAppeler ? 10 : 4 }) };
  const exprM = parle(f, 0, d - 8, MORALE, 3);
  const exprT = exprAt(f, [[0, E.sanglots], [tAppeler - 4, { ...E.gene, look: { x: 1, y: 0.2 } }]]);
  const hm = jointWorld(mere, "head");
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: "scale(1.3)", transformOrigin: "45% 52%" }}>
        <Cuisine blur={14} />
        <AbsoluteFill style={{ background: "rgba(10,10,24,0.2)" }} />
        <Camera f={f} d={d} from={1} to={1.05} origin="55% 52%">
          <Svg>
            <SolCuisine />
            <Escabeau />
            <Perso p={mere} look={MERE} expr={exprM} blink={blinkAt(f, 5)} />
            <Ondes f={f} x={hm.x - 100} y={hm.y + 30} dir={-1} color={VERT} s={0.9} />
            <Muet x={hm.x + 30} y={hm.y - 150 + Math.sin(f / 9) * 4} k={1} s={0.7} on />
            <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ——— Fin : et ton pouce, par réflexe… (retour au cadrage de l'ouverture) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tPouce = mot(p, "s20", 2) - 2;
  if (f < tPouce) {
    const toi: Place = { x: 470, y: 1060 + 516 * 2.3, scale: 2.3, facing: 1, pose: { ...P.debout, head: lin(f, 0, tPouce, 0, 14) } };
    const expr = exprAt(f, [[0, { ...E.gene, look: { x: 1, y: 0.2 } }], [Math.round(tPouce * 0.45), { ...E.sournois, look: { x: 0.6, y: 0.9 } }]]);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ transform: "scale(1.3)", transformOrigin: "45% 52%" }}>
          <Cuisine blur={24} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "rgba(10,10,24,0.3)" }} />
        <Camera f={f} d={tPouce} from={1} to={1.06} origin="45% 50%">
          <Svg>
            <Perso p={toi} look={TOI} expr={expr} blink={0} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  // le pouce approche jusqu'à la position exacte de la première image
  const k = interpolate(f, [tPouce, d - 1], [1, 0], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  return <GrosPlanTelec f={-10} approche={k} appui={0} />;
};

export const LOOKS = { frere: { ...FRERE, outfit: "sweatVert" as Outfit }, belle: BELLE, mere: MERE };
