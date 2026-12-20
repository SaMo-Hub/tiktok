import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Chambre } from "../../decor/Chambre";
import { SalleDeBain } from "../../decor/SalleDeBain";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { Camera, Flash, FondNuit, Tampon } from "../../ui/Habillage";
import { Svg } from "../../ui/Outils";
import { motG, reveil, scroll, T } from "./temps";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const sat = (x: number) => Math.max(0, Math.min(1, x));
// Mot i de la scène id, en frames locales au plan (o = début du plan).
const mg = (o: number, id: string, i: number) => motG(id, i) - o;

const PECHE = C.liserePeche;
const JAUNE = C.jaune;
const ROUGE = C.moins;
const CYAN = C.cyan;
const NOIR = "#15131A";
const CREME = "#F2ECDF";
const GRIS = "#B9BDC9";
const BLANC = "#ECECF2";
const R = BONES.headR;
const FX = R * 0.2;

const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];
const RIM_ECRAN: Rim[] = [{ dx: 10, dy: -8, color: "#8FC4F5" }];

const E = EXPRESSIONS;
const BOUGON: Expression = { eyes: "demi", lid: 0.55, eyeTilt: 10, browY: 0.05, browTilt: 18, mouth: "grimace", look: { x: 0.5, y: 0.6 } };
const SCROLLE: Expression = { eyes: "demi", lid: 0.3, eyeTilt: 0, browY: 0, browTilt: 4, mouth: "trait", look: { x: 0.6, y: 0.5 } };
const SCOTCHE: Expression = { eyes: "rond", browY: -0.04, browTilt: 4, mouth: "sourire", look: { x: 0.6, y: 0.5 } };
const FATIGUE: Expression = { eyes: "demi", lid: 0.72, eyeTilt: -6, browY: -0.02, browTilt: -16, mouth: "grimace" };
const BAILLE: Expression = { ...FATIGUE, mouth: "o" };
const RAVI: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "cri", fx: { joues: true } };

// ——— Arcs dans le repère de la tête ———

const arc = (r: number, a0: number, a1: number) => {
  const p = (a: number) => `${Math.cos((a * Math.PI) / 180) * r} ${Math.sin((a * Math.PI) / 180) * r}`;
  return `M ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`;
};

// Vieillissement (k : 0 = jeune, 1 = vieillard) : tempes, calotte, rides, barbe. longue = barbe de patriarche + épis.
const Vieux: React.FC<{ k: number; couleur?: string; longue?: boolean }> = ({ k, couleur = GRIS, longue }) => {
  if (k <= 0.02) return null;
  const tempes = sat(k / 0.3);
  const plein = sat((k - 0.4) / 0.45);
  const rides = sat((k - 0.3) / 0.5);
  const barbe = sat((k - 0.5) / 0.4);
  return (
    <g>
      <path d={arc(R * 0.88, 140, 215)} stroke={couleur} strokeWidth={R * 0.26} fill="none" strokeLinecap="round" opacity={tempes} />
      <path d={arc(R * 0.88, 205, 292)} stroke={couleur} strokeWidth={R * 0.26} fill="none" strokeLinecap="round" opacity={plein} />
      {longue && (
        <g fill={couleur} opacity={plein}>
          <path d={`M ${-R * 0.95} ${-R * 0.1} L ${-R * 1.32} ${-R * 0.22} L ${-R * 0.98} ${-R * 0.36} L ${-R * 1.3} ${-R * 0.52} L ${-R * 0.86} ${-R * 0.55} Z`} />
          <path d={`M ${-R * 0.3} ${-R * 0.92} L ${-R * 0.42} ${-R * 1.3} L ${-R * 0.12} ${-R * 1.0} L ${R * 0.02} ${-R * 1.34} L ${R * 0.14} ${-R * 0.98} Z`} />
        </g>
      )}
      <g stroke={C.visage} strokeWidth={R * 0.045} strokeLinecap="round" fill="none" opacity={0.6 * rides}>
        <path d={`M ${FX - R * 0.32} ${-R * 0.58} q ${R * 0.16} ${-R * 0.06} ${R * 0.32} 0 t ${R * 0.32} 0`} />
        <path d={`M ${FX - R * 0.24} ${-R * 0.7} q ${R * 0.12} ${-R * 0.05} ${R * 0.24} 0 t ${R * 0.24} 0`} />
      </g>
      {longue ? (
        <path d={`M ${FX - R * 0.6} ${R * 0.46} Q ${FX - R * 0.4} ${R * 1.5} ${FX + R * 0.1} ${R * 1.75} Q ${FX + R * 0.5} ${R * 1.4} ${FX + R * 0.7} ${R * 0.42} Q ${FX + R * 0.3} ${R * 0.7} ${FX + R * 0.08} ${R * 0.62} Q ${FX - R * 0.2} ${R * 0.7} ${FX - R * 0.6} ${R * 0.46} Z`}
          fill={couleur} opacity={barbe} />
      ) : (
        <path d={`M ${FX - R * 0.46} ${R * 0.5} Q ${FX} ${R * 1.08} ${FX + R * 0.56} ${R * 0.46} Q ${FX + R * 0.1} ${R * 0.72} ${FX - R * 0.46} ${R * 0.5} Z`}
          fill={couleur} opacity={barbe * 0.95} />
      )}
    </g>
  );
};

// Barbe de trois jours : points qui apparaissent un à un (k : 0..1).
const PIQUANTS = Array.from({ length: 46 }, (_, i) => {
  const a = random(`pq${i}`) * Math.PI;
  const rr = 0.55 + random(`pr${i}`) * 0.38;
  return { x: FX + Math.cos(a) * rr * R * 0.95 - R * 0.05, y: R * 0.2 + Math.sin(a) * rr * R * 0.85, t: random(`pt${i}`) };
}).filter((p) => !(p.y < R * 0.52 && Math.abs(p.x - FX) < R * 0.3));
const Barbe3j: React.FC<{ k: number }> = ({ k }) => (
  <g fill="#8D93A6">
    {PIQUANTS.filter((p) => p.t < k).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={R * 0.034} />)}
  </g>
);

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#C9CEDC" strokeWidth={R * 0.06}>
    <circle cx={FX - R * 0.32} cy={-R * 0.02} r={R * 0.21} />
    <circle cx={FX + R * 0.32} cy={-R * 0.02} r={R * 0.21} />
    <path d={`M ${FX - R * 0.11} ${-R * 0.04} L ${FX + R * 0.11} ${-R * 0.04}`} />
  </g>
);

// Canne (dans le repère de la main : la poignée dans la main, le bout en bas).
const Canne: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -10 -6 Q -10 -40 22 -40 Q 50 -40 50 -14" stroke="#8A5A34" strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M -10 -6 L -10 250" stroke="#8A5A34" strokeWidth={14} strokeLinecap="round" />
    <rect x={-18} y={244} width={16} height={14} rx={4} fill={NOIR} />
  </g>
);

// Téléphone tenu en main (repère de la main) ; lueur = halo bleuté sur le visage.
const Tel: React.FC<{ s?: number; ecran?: string; lueur?: number }> = ({ s = 1, ecran = "#8FC4F5", lueur = 0.22 }) => (
  <g transform={`rotate(-12) scale(${s})`}>
    <ellipse cx={0} cy={-40} rx={90} ry={80} fill={ecran} opacity={lueur} />
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill={ecran} opacity={0.9} />
    <rect x={-12} y={-62} width={24} height={10} rx={3} fill="#FFFFFF" opacity={0.6} />
    <rect x={-12} y={-46} width={24} height={22} rx={3} fill="#FFFFFF" opacity={0.35} />
  </g>
);

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode };
const toi = (k = 0, barbe = 0, rims: Rim[] = RIM_TOI): Look => ({ outfit: "sweat", rims, tete: <><Barbe3j k={barbe} /><Vieux k={k} /></> });
const FRERE: Look = { outfit: "sweatVert", rims: RIM_FROID, tete: <><Vieux k={1} couleur={BLANC} longue /><Lunettes /></> };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; opacity?: number; rims?: Rim[] }> = ({ p, look, expr, blink = 0, held, opacity, rims }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={rims ?? look.rims}
    held={held} opacity={opacity} tete={look.tete} />
);
const audessus = (p: Place, marge = 80) => {
  const h = jointWorld(p, "head");
  return { x: h.x, y: h.y - (R + marge) * p.scale };
};

const P = {
  debout: POSES.debout,
  assis: POSES.assis,
  assisTel: { ...POSES.assis, lean: 6, head: 18, armBack: [24, 60], armFront: [38, 92] },
  assisTel2: { ...POSES.assis, lean: 6, head: 18, armBack: [24, 60], armFront: [42, 100] },
  assisLeve: { ...POSES.assis, lean: 0, head: -6, armBack: [24, 60], armFront: [38, 92] },
  assisRale: { ...POSES.assis, lean: -2, head: -10, armBack: [24, 70], armFront: [150, 10] },
  assisMenton: { ...POSES.assis, lean: 14, head: 4, armBack: [24, 60], armFront: [30, 140] },
  assisPenche: { ...POSES.assis, lean: 30, head: 10, armBack: [24, 60], armFront: [70, 10] },
  assisBrandit: { ...POSES.assis, lean: -6, head: -10, armBack: [-30, 40], armFront: [160, 10] },
  telDebout: { ...POSES.debout, head: 14, armBack: [-14, 8], armFront: [36, 98] },
  telPanique: { ...POSES.debout, lean: -6, head: 6, armBack: [-40, 120], armFront: [36, 104] },
  surpris: POSES.surpris,
  menton: { ...POSES.debout, lean: -4, head: -8, armBack: [-14, 8], armFront: [30, 150] },
  vouté: { ...POSES.debout, lean: 18, head: 14, armBack: [-6, 10], armFront: [40, 30] },
  voutéPleure: { ...POSES.debout, lean: 20, head: 18, armBack: [30, 140], armFront: [40, 30] },
  tend: { ...POSES.debout, lean: 6, head: 6, armBack: [-14, 8], armFront: [78, 6] },
  croise: { ...POSES.debout, lean: -4, head: -8, armBack: [40, 100], armFront: [50, 96] },
  rire: { ...POSES.debout, lean: 12, head: 10, armBack: [20, 100], armFront: [30, 100] },
  pointe: { ...POSES.debout, lean: 2, head: -2, armBack: [-14, 8], armFront: [90, -4] },
  litTel: { lean: -18, head: 14, armBack: [30, 50], armFront: [64, 92], legBack: [90, 0], legFront: [88, 0] },
  litLeve: { lean: -10, head: -4, armBack: [30, 50], armFront: [64, 92], legBack: [90, 0], legFront: [88, 0] },
  litPanique: { lean: -4, head: -6, armBack: [-30, 130], armFront: [60, 100], legBack: [90, 0], legFront: [88, 0] },
} satisfies Record<string, Pose>;

const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "dents" ? "cri" : "ovale" } : e;

// ——— Habillages ———

const Pop: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; dur?: number; monte?: number }> = ({
  f, x, y, text, color = JAUNE, size = 64, dur = 42, monte = 1.4,
}) => {
  if (f < 0 || f > dur) return null;
  const k = ressort(f, 320, 10);
  const yy = y - f * monte;
  return (
    <text x={x} y={yy} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={size * 0.15}
      paintOrder="stroke fill" opacity={lin(f, dur - 10, dur, 1, 0)} transform={`translate(${x} ${yy}) scale(${0.4 + 0.6 * k}) translate(${-x} ${-yy})`}>{text}</text>
  );
};

// Texte qui reste (grossit à l'apparition).
const Gros: React.FC<{ f: number; x: number; y: number; text: string; color?: string; size?: number; angle?: number }> = ({ f, x, y, text, color = JAUNE, size = 120, angle = 0 }) => {
  if (f < 0) return null;
  const k = ressort(f, 300, 10);
  return (
    <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={NOIR} strokeWidth={size * 0.12}
      paintOrder="stroke fill" transform={`translate(${x} ${y}) rotate(${angle}) scale(${0.3 + 0.7 * k})`} opacity={Math.min(1, k * 2)}>{text}</text>
  );
};

// Pastille lumineuse avec pointe vers le bas.
const Pastille: React.FC<{ x: number; y: number; text: string; color: string; k: number; fs?: number; pointe?: boolean }> = ({ x, y, text, color, k, fs = 52, pointe = true }) => {
  if (k <= 0.01) return null;
  const w = text.length * fs * 0.62 + 56;
  const h = fs * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.6)}>
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={(h + 28) / 2} fill={color} opacity={0.25} style={{ filter: "blur(16px)" }} />
      {pointe && <path d={`M -18 ${h / 2 - 3} L 18 ${h / 2 - 3} L 0 ${h / 2 + 22} Z`} fill={color} />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#0D0D12" stroke={color} strokeWidth={6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={2}>{text}</text>
    </g>
  );
};

// Étiquette avec flèche vers un objet.
const Legende: React.FC<{ f: number; x: number; y: number; vers: { x: number; y: number }; text: string; color?: string }> = ({ f, x, y, vers, text, color = JAUNE }) => {
  if (f < 0) return null;
  const k = ressort(f, 260, 12);
  const l = lin(f, 2, 10);
  return (
    <g opacity={Math.min(1, k * 2)}>
      <line x1={x} y1={y + 30} x2={x + (vers.x - x) * l} y2={y + 30 + (vers.y - y - 30) * l} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <circle cx={vers.x} cy={vers.y} r={12 * l} fill={color} />
      <Pastille x={x} y={y} text={text} color={color} k={k} fs={40} pointe={false} />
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

// Horloge murale ; minutes = minutes écoulées depuis base ; sec = trotteuse en secondes (optionnelle).
const Horloge: React.FC<{ x: number; y: number; r: number; minutes: number; base?: number; sec?: number; flou?: number }> = ({ x, y, r, minutes, base = 0, sec, flou = 0 }) => {
  const tot = base + minutes;
  const aM = (tot % 60) * 6;
  const aH = ((tot / 60) % 12) * 30;
  const aiguille = (a: number, l: number, w: number, c: string) => (
    <line x1={0} y1={0} x2={Math.sin((a * Math.PI) / 180) * l} y2={-Math.cos((a * Math.PI) / 180) * l} stroke={c} strokeWidth={w} strokeLinecap="round" />
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 16} fill="#2A2026" />
      <circle r={r} fill="#F4EFE4" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const l0 = i % 3 === 0 ? r * 0.76 : r * 0.84;
        return <line key={i} x1={Math.sin(a) * l0} y1={-Math.cos(a) * l0} x2={Math.sin(a) * r * 0.92} y2={-Math.cos(a) * r * 0.92} stroke="#2A2026" strokeWidth={i % 3 === 0 ? 10 : 6} strokeLinecap="round" />;
      })}
      {flou > 0 && <circle r={r * 0.8} fill="none" stroke="#2A2026" strokeOpacity={0.12 * flou} strokeWidth={r * 0.5} />}
      {aiguille(aH, r * 0.5, 14, "#2A2026")}
      {aiguille(aM, r * 0.74, 9, "#2A2026")}
      {sec !== undefined && aiguille(sec * 6, r * 0.82, 4, ROUGE)}
      <circle r={12} fill="#2A2026" />
    </g>
  );
};

// Feuille de calendrier qui s'envole.
const Feuille: React.FC<{ f: number; x: number; y: number; jour: string; i: number }> = ({ f, x, y, jour, i }) => {
  if (f < 0 || f > 40) return null;
  const dx = (random(`fx${i}`) - 0.3) * 18;
  const px = x + dx * f;
  const py = y - 16 * f + 0.6 * f * f;
  return (
    <g transform={`translate(${px} ${py}) rotate(${f * (8 + i * 3) * (i % 2 ? 1 : -1)})`} opacity={lin(f, 28, 40, 1, 0)}>
      <rect x={-60} y={-70} width={120} height={140} rx={10} fill={CREME} stroke={NOIR} strokeWidth={4} />
      <rect x={-60} y={-70} width={120} height={36} rx={8} fill={ROUGE} />
      <text x={0} y={-43} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={24} fill="#FFFFFF">{jour}</text>
      <text x={0} y={42} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={NOIR}>{12 + i}</text>
    </g>
  );
};
const JOURS = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];

// ——— Le canapé du salon (ouverture, frère) ———

const SOL = 1600;
const ASSISE = SOL - 140; // dessus du coussin
const Canape: React.FC<{ x0?: number; x1?: number; avant?: boolean }> = ({ x0 = 110, x1 = 970, avant }) =>
  avant ? (
    <g>
      <rect x={x0 - 30} y={ASSISE - 6} width={x1 - x0 + 60} height={110} rx={26} fill="#4E4670" />
      <rect x={x0 - 60} y={ASSISE - 120} width={90} height={240} rx={30} fill="#5A5180" />
      <rect x={x1 - 30} y={ASSISE - 120} width={90} height={240} rx={30} fill="#5A5180" />
      <rect x={x0} y={ASSISE + 100} width={18} height={SOL - ASSISE - 100} fill="#2A2232" />
      <rect x={x1 - 18} y={ASSISE + 100} width={18} height={SOL - ASSISE - 100} fill="#2A2232" />
    </g>
  ) : (
    <g>
      <ellipse cx={(x0 + x1) / 2} cy={SOL + 6} rx={(x1 - x0) / 2 + 80} ry={26} fill="#000" opacity={0.35} />
      <rect x={x0 - 20} y={ASSISE - 300} width={x1 - x0 + 40} height={320} rx={40} fill="#3E3760" />
      <rect x={x0 + 20} y={ASSISE - 270} width={(x1 - x0) / 2 - 30} height={250} rx={30} fill="#463F6A" />
      <rect x={(x0 + x1) / 2 + 10} y={ASSISE - 270} width={(x1 - x0) / 2 - 30} height={250} rx={30} fill="#463F6A" />
    </g>
  );

// Lumière bleue du téléphone sur la scène (au-dessus des personnages, en mode écran).
const LueurEcran: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
  <ellipse cx={x} cy={y} rx={300} ry={260} fill="#6FB4F5" opacity={0.12 * k} style={{ mixBlendMode: "screen", filter: "blur(30px)" }} />
);

// Le petit frère sur le canapé (ouverture, reflet final, plan du frère).
const FX0 = 540;
const FRERE_ASSIS = (pose: Pose): Place => ({ x: FX0, y: ASSISE - 10 + 128 * 0.88, scale: 0.88, facing: 1, pose });

// ——— s01 — ouverture : le petit frère aux cheveux blancs ———

export const Ouverture: React.FC<PlanProps> = ({ f, d, o }) => {
  const blancs = mg(o, "s01b", 2);
  const scrollG = Math.floor(f / 16) % 3 === 2;
  const pose = withLean(poseAt(f, FPS, [[0, P.assisTel], [blancs, P.assisLeve]], 220), breathe(f, 0.8));
  const poseV: Pose = scrollG && f < blancs ? { ...pose, armFront: [pose.armFront[0], pose.armFront[1] + 8] } : pose;
  const place = FRERE_ASSIS(poseV);
  const expr = exprAt(f, [[0, SCROLLE], [blancs, BOUGON]]);
  const tete = jointWorld(place, "head");
  const a = audessus(place, 120);
  const punch = f >= blancs ? lin(f, blancs, blancs + 6, 0, 0.1) - lin(f, blancs + 6, blancs + 22, 0, 0.06) : 0;
  return (
    <AbsoluteFill>
      <Salon nuit />
      <Camera f={f} d={Math.max(d, 80)} from={1.45 + punch} to={1.52 + punch} origin="50% 80%">
        <Svg>
          <Canape />
          {/* canne posée contre l'accoudoir */}
          <g transform="translate(880 1360) rotate(14)"><Canne s={1.0} /></g>
          <Perso p={place} look={FRERE} expr={expr} blink={blinkAt(f, 3)} held={<Tel s={1.1} lueur={0.3} />} />
          <Canape avant />
          <LueurEcran x={tete.x + 60} y={tete.y + 40} />
          <Pastille x={a.x} y={a.y} text="12 ANS" color={CYAN} k={ressort(f + 30, 240, 14)} fs={56} />
          <Pop f={f - blancs - 8} x={tete.x + 230} y={tete.y - 90} text="KOF KOF" color={CREME} size={44} dur={36} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Chronomètre / sablier / calendrier de la règle ———

const Chrono: React.FC<{ x: number; y: number; r: number; text: string; k: number; tour: number }> = ({ x, y, r, text, k, tour }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 2)}>
    <rect x={-22} y={-r - 44} width={44} height={30} rx={8} fill="#C9CEDC" />
    <circle r={r + 12} fill="#1E2230" stroke="#C9CEDC" strokeWidth={8} />
    <circle r={r} fill="#F4F6FA" />
    <path d={`M 0 0 L 0 ${-r} A ${r} ${r} 0 ${tour > 0.5 ? 1 : 0} 1 ${Math.sin(tour * Math.PI * 2) * r} ${-Math.cos(tour * Math.PI * 2) * r} Z`} fill={CYAN} opacity={0.55} />
    <line x1={0} y1={0} x2={Math.sin(tour * Math.PI * 2) * r * 0.9} y2={-Math.cos(tour * Math.PI * 2) * r * 0.9} stroke={NOIR} strokeWidth={8} strokeLinecap="round" />
    <circle r={10} fill={NOIR} />
    <text y={r + 90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={CYAN} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">{text}</text>
  </g>
);

const Sablier: React.FC<{ x: number; y: number; s: number; k: number; text: string; color?: string; f: number }> = ({ x, y, s, k, text, color = ROUGE, f }) => {
  const sable = Math.min(1, f / 40);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} opacity={Math.min(1, k * 2)}>
      <rect x={-110} y={-150} width={220} height={22} rx={8} fill="#8A5A34" />
      <rect x={-110} y={128} width={220} height={22} rx={8} fill="#8A5A34" />
      <path d="M -86 -128 L 86 -128 L 12 0 L 86 128 L -86 128 L -12 0 Z" fill="rgba(200,230,245,0.18)" stroke="#CFE6F0" strokeWidth={7} />
      <path d={`M ${-70 * (1 - sable)} ${-112 + 100 * sable} L ${70 * (1 - sable)} ${-112 + 100 * sable} L 6 -6 L -6 -6 Z`} fill="#E8C070" />
      <path d={`M -80 124 L 80 124 L ${80 - 70 * sable} ${124 - 90 * sable} L ${-80 + 70 * sable} ${124 - 90 * sable} Z`} fill="#E8C070" />
      {sable < 1 && <line x1={0} y1={0} x2={0} y2={120} stroke="#E8C070" strokeWidth={4} />}
      <text y={240} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={color} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">{text}</text>
    </g>
  );
};

const Fleche: React.FC<{ x: number; y: number; k: number; color?: string }> = ({ x, y, k, color = JAUNE }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 2)}>
    <path d="M -70 -20 L 20 -20 L 20 -52 L 80 0 L 20 52 L 20 20 L -70 20 Z" fill={color} stroke={NOIR} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

// ——— s02 — la règle ———

export const Regle: React.FC<PlanProps> = ({ f, d, o }) => {
  const minute = mg(o, "s02", 3);
  const vieillir = mg(o, "s02", 9);
  const heure = mg(o, "s02a", 0);
  const deux = mg(o, "s02a", 4);
  const toiT = mg(o, "s02b", 1);
  const combien = mg(o, "s02b", 4);
  const k1 = ressort(f - 1, 240, 13);
  const kf = ressort(f - minute, 240, 13);
  const k2 = ressort(f - vieillir, 240, 13);
  const phase2 = f >= heure;
  const kHero = ressort(f - toiT + 8, 200, 14);
  const pose = poseAt(f, FPS, [[0, P.telDebout], [combien, P.telPanique]], 220);
  const place: Place = { x: 300, y: 1780 + (1 - kHero) * 700, scale: 1.0, facing: 1, pose: withLean(pose, breathe(f)) };
  const expr = exprAt(f, [[0, SCROLLE], [toiT + 4, E.choc], [combien, E.panique]]);
  const tete = jointWorld(place, "head");
  const out = phase2 ? lin(f, heure - 4, heure + 2, 1, 0) : 1;
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%">
        <Svg>
          {/* phase 1 : 1 MIN → 1 H */}
          <g opacity={out}>
            <Chrono x={270} y={720} r={130} text="1 MIN" k={k1} tour={lin(f, 2, minute + 30)} />
            <Fleche x={540} y={720} k={kf} />
            <Sablier x={810} y={720} s={0.9} k={k2} text="1 HEURE" f={f - vieillir} />
          </g>
          {/* phase 2 : 1 H → 2,5 JOURS */}
          {phase2 && (
            <g>
              <Chrono x={270} y={720} r={130} text="1 H" k={ressort(f - heure, 260, 12)} tour={lin(f, heure, heure + 20) * 3} />
              <Fleche x={540} y={720} k={ressort(f - heure - 6, 240, 13)} />
              {f >= deux && (
                <g transform={`translate(810 700) scale(${ressort(f - deux, 260, 11)})`}>
                  {[0, 1, 2].map((i) => (
                    <g key={i} transform={`translate(${(i - 1) * 46} ${(i - 1) * -14}) rotate(${(i - 1) * 8})`}>
                      <rect x={-90} y={-110} width={180} height={210} rx={14} fill={CREME} stroke={NOIR} strokeWidth={6} />
                      <rect x={-90} y={-110} width={180} height={52} rx={12} fill={ROUGE} />
                    </g>
                  ))}
                  <text y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={NOIR}>2,5</text>
                  <text y={190} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={ROUGE} stroke={NOIR} strokeWidth={8} paintOrder="stroke fill">JOURS</text>
                </g>
              )}
            </g>
          )}
          {kHero > 0.01 && <Perso p={place} look={toi()} expr={expr} blink={blinkAt(f, 2)} held={<Tel s={1.15} lueur={0.3} />} />}
          {f >= combien && <Gros f={f - combien} x={760} y={1180} text="?" size={300} angle={-8 + Math.sin(f / 6) * 3} />}
          {f >= combien && <Impact f={f - combien} x={tete.x} y={tete.y - 40} s={1.2} />}
        </Svg>
      </Camera>
      {f < toiT && <Tampon f={f - vieillir - 4} text="1 MIN = 1 H" color={ROUGE} x={540} y={1060} angle={-4} size={96} />}
    </AbsoluteFill>
  );
};

// ——— Cartes « Temps d'écran » ———

const BARRES: Record<number, number[]> = {
  1: [2.2, 3.1, 2.6, 3.4, 2.8, 4.2, 1.25],
  2: [3.4, 4.1, 3.2, 4.4, 3.8, 5.0, 4.25],
  3: [8.6, 9.2, 8.8, 9.6, 9.1, 10, 9],
};

export const CarteEcran: React.FC<PlanProps & { n: number; sujet: string }> = ({ f, d, n, sujet }) => {
  const titre = ressort(f - 1, 220, 13);
  const kp = ressort(f - 3, 170, 13);
  const ks = ressort(f - 9, 260, 12);
  const PX = 170;
  const PY = 750;
  const PW = 740;
  const PH = 560;
  const base = PY + 350;
  const max = n === 3 ? 10 : 5.2;
  const barres = BARRES[n];
  const auj = barres.length - 1;
  const kq = ressort(f - 30, 300, 10);
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 58%, rgba(127,227,240,0.20) 0%, transparent 50%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 58%">
        <div style={{ position: "absolute", top: 470, width: W, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 112, color: CREME,
          transform: `translateY(${(1 - titre) * -260}px)`, opacity: Math.min(1, titre * 2), letterSpacing: 2, textShadow: "0 8px 0 rgba(0,0,0,0.45)" }}>
          SCROLL <span style={{ color: JAUNE }}>N°{n}</span>
        </div>
        <Svg>
          <g transform={`translate(540 676) scale(${ks}) rotate(-2)`} opacity={Math.min(1, ks * 2)}>
            <rect x={-sujet.length * 25 - 50} y={-54} width={sujet.length * 50 + 100} height={108} rx={20} fill={ROUGE} />
            <text x={0} y={24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={68} fill="#FFFFFF" letterSpacing={2}>{sujet}</text>
          </g>
          {/* l'écran « Temps d'écran » qui tombe */}
          <g transform={`translate(0 ${(1 - kp) * -900})`}>
            <rect x={PX - 14} y={PY - 14} width={PW + 28} height={PH + 28} rx={48} fill={NOIR} stroke="#4A4A55" strokeWidth={6} />
            <rect x={PX} y={PY} width={PW} height={PH} rx={36} fill="#161B28" />
            <text x={PX + 44} y={PY + 70} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#E8ECF4" letterSpacing={2}>TEMPS D'ÉCRAN</text>
            <text x={PX + PW - 44} y={PY + 70} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#8A93A8">CETTE SEMAINE</text>
            <line x1={PX + 44} y1={base} x2={PX + PW - 44} y2={base} stroke="#3A4256" strokeWidth={4} />
            {barres.map((v, i) => {
              const kb = ressort(f - 8 - i * 2, 220, 14);
              const hb = (v / max) * 270 * kb;
              const x = PX + 70 + i * 92;
              const today = i === auj;
              return (
                <g key={i}>
                  <rect x={x} y={base - hb} width={60} height={hb} rx={12} fill={today ? JAUNE : "#4F8FE0"} />
                  <text x={x + 30} y={base + 50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={today ? JAUNE : "#8A93A8"}>{"LMMJVSD"[i]}</text>
                </g>
              );
            })}
            {/* aujourd'hui : « ? » */}
            <g transform={`translate(${PX + 70 + auj * 92 + 30} ${base - (barres[auj] / max) * 270 - 60}) scale(${kq})`}>
              <circle r={44} fill={JAUNE} />
              <text y={24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill={NOIR}>?</text>
            </g>
          </g>
        </Svg>
      </Camera>
      <div style={{ position: "absolute", top: 1208, left: 0, width: W, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 52, color: NOIR, background: JAUNE, padding: "8px 30px", borderRadius: 18,
          transform: `scale(${ressort(f - 16, 260, 12)}) rotate(-2deg)`, letterSpacing: 2 }}>1 MIN = 1 H</div>
      </div>
    </AbsoluteFill>
  );
};

// ——— s03 — les toilettes ———

const WC: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 250} y={1150} width={170} height={300} rx={18} fill="#E6EBEE" stroke="#8E9AA2" strokeWidth={6} />
    <rect x={x - 262} y={1134} width={194} height={30} rx={10} fill="#F2F5F6" stroke="#8E9AA2" strokeWidth={6} />
    <circle cx={x - 165} cy={1180} r={14} fill="#B8C2C8" />
    <path d={`M ${x - 150} ${1490} Q ${x - 140} ${1620} ${x - 50} ${1640} L ${x + 60} ${1640} Q ${x + 150} ${1610} ${x + 160} ${1490} Z`} fill="#E6EBEE" stroke="#8E9AA2" strokeWidth={6} />
    <rect x={x - 70} y={1630} width={130} height={60} rx={10} fill="#DCE2E6" stroke="#8E9AA2" strokeWidth={6} />
    <ellipse cx={x + 5} cy={1482} rx={170} ry={26} fill="#F4F6F7" stroke="#8E9AA2" strokeWidth={6} />
  </g>
);

const Rouleau: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect x={x - 6} y={y - 60} width={12} height={60} fill="#8E9AA2" />
    <rect x={x - 50} y={y - 30} width={100} height={60} rx={28} fill="#F4F2EC" />
    <rect x={x + 24} y={y} width={26} height={70} fill="#F4F2EC" />
  </g>
);

export const Toilettes: React.FC<PlanProps> = ({ f, d, o }) => {
  const cinq = mg(o, "s03", 2);
  const juste = mg(o, "s03", 4);
  const [t0, t1] = [T.toilettes[0] - o, T.toilettes[1] - o];
  const avec = mg(o, "s03c", 0);
  const barbe = T.barbe - o;
  const trois = mg(o, "s03c", 4);
  const leve = avec - 6;
  const X = 470;
  const debout = f >= leve;
  const pose = poseAt(f, FPS, [[0, P.assisTel], [t0, P.assisTel2], [leve, P.debout], [barbe, P.menton]], 200);
  const place: Place = { x: X, y: 1482 - 10 + 128, scale: 1.0, facing: 1, pose: withLean(pose, breathe(f, 0.8)) };
  const placeV: Place = debout ? { ...place, y: 1660 } : place;
  const vitesse = f >= t0 && f < t1;
  const minutes = lin(f, 0, juste, 0, 5) + lin(f, t0, t1, 0, 70);
  const pousse = sat((f - t0) / (t1 - t0));
  const expr = exprAt(f, [[0, SCROLLE], [juste, SCOTCHE], [leve, E.choc], [barbe, E.ebahi]]);
  const tete = jointWorld(placeV, "head");
  return (
    <AbsoluteFill>
      <SalleDeBain />
      <Camera f={f} d={d} from={1.0} to={1.07} origin="50% 60%">
        <Svg>
          <Horloge x={820} y={760} r={130} minutes={minutes} base={7 * 60 + 50} flou={vitesse ? 1 : 0} />
          <Rouleau x={170} y={1300} />
          <WC x={X} />
          <Perso p={placeV} look={toi(0, pousse)} expr={expr} blink={blinkAt(f, 4)} held={debout ? undefined : <Tel s={1.1} lueur={0.3} />} />
          {!debout && <LueurEcran x={tete.x + 60} y={tete.y + 40} />}
          <Pastille x={820} y={520} text={f >= t1 ? "1 H 15" : "5 MIN"} color={f >= t1 ? ROUGE : CYAN} k={ressort(f - cinq, 240, 14)} fs={46} pointe={false} />
          {vitesse && <Pop f={(f - t0) % 20} x={820} y={980} text="TIC TAC" color={CREME} size={44} dur={20} monte={0.6} />}
          <Pop f={f - trois} x={tete.x + 150} y={tete.y - 150} text="+3 JOURS" color={ROUGE} size={86} dur={46} monte={0.8} />
        </Svg>
      </Camera>
      <Flash f={f - leve} dur={3} />
    </AbsoluteFill>
  );
};

// ——— s04 — au lit ———

const Reveil: React.FC<{ x: number; y: number; heure: string; pulse?: number }> = ({ x, y, heure, pulse = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + pulse * 0.15})`}>
    <rect x={-110} y={-62} width={220} height={124} rx={22} fill="#1A1A22" stroke="#3A3A48" strokeWidth={6} />
    <rect x={-92} y={-46} width={184} height={92} rx={12} fill="#2A0C10" />
    <text y={26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#FF4A4A" letterSpacing={2}
      style={{ filter: "drop-shadow(0 0 10px #FF4A4A)" }}>{heure}</text>
  </g>
);

export const Lit: React.FC<PlanProps> = ({ f, d, o }) => {
  const vingt = mg(o, "s04", 0);
  const derniere = mg(o, "s04", 2);
  const releve = mg(o, "s04b", 1);
  const [n0, n1] = [T.nuit[0] - o, T.nuit[1] - o];
  const trois = mg(o, "s04c", 0);
  const semaine = T.semaine - o;
  const pose = poseAt(f, FPS, [[0, P.litTel], [releve, P.litLeve], [semaine, P.litPanique]], 220);
  const place: Place = { x: 270, y: 1330, scale: 1.0, facing: 1, pose: withLean(pose, breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, SCROLLE], [derniere, { ...SCOTCHE, eyes: "demi", lid: 0.3 }], [releve, E.choc], [n1, E.inquiet], [semaine, E.panique]]);
  const tete = jointWorld(place, "head");
  const h = reveil(o + f);
  const pulse = f >= vingt && f < vingt + 10 ? 1 - (f - vingt) / 10 : f >= n1 && f < n1 + 10 ? 1 - (f - n1) / 10 : 0;
  const tel = f < semaine;
  return (
    <AbsoluteFill>
      <Chambre />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="40% 60%" shake={f >= semaine && f < semaine + 10 ? 14 : 0}>
        <Svg>
          {/* tête de lit, oreiller */}
          <rect x={40} y={1000} width={80} height={560} rx={16} fill="#3A2A30" />
          <ellipse cx={175} cy={1230} rx={80} ry={110} fill="#C9CFE0" />
          {/* table de nuit + réveil */}
          <rect x={800} y={1250} width={240} height={310} rx={10} fill="#2A2026" />
          <rect x={800} y={1250} width={240} height={18} fill="#3A2E34" />
          <Reveil x={900} y={1180} heure={h} pulse={pulse} />
          <Perso p={place} look={toi()} expr={expr} blink={blinkAt(f, 5)} held={tel ? <Tel s={1.1} lueur={0.35} /> : undefined} />
          {/* matelas, couette sur les jambes */}
          <path d="M 300 1300 Q 450 1270 640 1282 Q 760 1286 840 1320 L 850 1420 L 300 1420 Z" fill="#4F6AA8" />
          <path d="M 300 1300 Q 450 1270 640 1282 Q 760 1286 840 1320" stroke="#6E88C4" strokeWidth={10} fill="none" />
          <rect x={60} y={1400} width={800} height={110} rx={24} fill="#5A3E3A" />
          <rect x={120} y={1510} width={26} height={60} fill="#3A2A30" />
          <rect x={780} y={1510} width={26} height={60} fill="#3A2A30" />
          {tel && <LueurEcran x={tete.x + 60} y={tete.y + 40} k={1.3} />}
          {/* téléphone lâché sur la couette */}
          {!tel && <g transform="translate(560 1290) rotate(-70)"><rect x={-24} y={-44} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} /></g>}
          <Pop f={f - derniere} x={600} y={900} text="JUSTE UNE…" color={CREME} size={58} dur={34} monte={0.8} />
          {f < semaine && <Gros f={f - trois} x={560} y={860} text="3 H" color={CYAN} size={130} />}
          {Array.from({ length: 7 }, (_, i) => <Feuille key={i} f={f - semaine - i * 3} x={640} y={1150} jour={JOURS[i]} i={i} />)}
          {f >= semaine && <Gros f={f - semaine} x={540} y={880} text="+1 SEMAINE" color={ROUGE} size={110} angle={-4} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s05 — sept ans par an, comme un chien ———

// Chien de profil tourné vers la gauche ; (x, y) = sol ; vieux = museau gris.
const Chien: React.FC<{ x: number; y: number; s?: number; f: number; vieux?: number }> = ({ x, y, s = 1, f, vieux = 0 }) => {
  const queue = Math.sin(f / 3) * 14;
  const corps = (fill: string) => (
    <g fill={fill} stroke={fill}>
      <ellipse cx={0} cy={-170} rx={130} ry={62} />
      {[-90, -50, 60, 100].map((lx, i) => <line key={i} x1={lx} y1={-150} x2={lx + (i % 2 ? 6 : -6)} y2={-6} strokeWidth={26} strokeLinecap="round" />)}
      <path d={`M 120 -190 Q ${190 + queue} -260 ${170 + queue} -320`} strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M -100 -190 L -150 -260" strokeWidth={60} strokeLinecap="round" />
      <circle cx={-170} cy={-280} r={66} />
      <ellipse cx={-238} cy={-262} rx={52} ry={34} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={160} ry={16} fill="#000" opacity={0.28} />
      <g transform="translate(10 -8)">{corps(C.lisereFroid)}</g>
      {corps(C.silhouette)}
      {/* oreille */}
      <path d="M -150 -330 Q -100 -330 -110 -250 Q -130 -260 -150 -330 Z" fill="#2A2A34" />
      {/* museau gris */}
      <ellipse cx={-238} cy={-262} rx={48} ry={30} fill={GRIS} opacity={vieux} />
      <ellipse cx={-282} cy={-272} rx={14} ry={11} fill="#0B0B10" />
      {/* œil */}
      <ellipse cx={-190} cy={-300} rx={13} ry={16} fill={C.visage} />
      <circle cx={-194} cy={-298} r={6} fill="#0B0B10" />
      <path d="M -206 -322 L -176 -316" stroke={C.visage} strokeWidth={6} strokeLinecap="round" opacity={vieux} />
      {/* langue */}
      <path d="M -250 -236 Q -252 -206 -236 -204 Q -226 -206 -228 -236 Z" fill="#E8728A" />
    </g>
  );
};

export const ChienPlan: React.FC<PlanProps> = ({ f, d, o }) => {
  const soirs = mg(o, "s05", 0);
  const sept = mg(o, "s05", 5);
  const trente = mg(o, "s05a", 1);
  const corps = mg(o, "s05a", 4);
  const cent = mg(o, "s05a", 9);
  const chienT = mg(o, "s05b", 0);
  const chienMot = mg(o, "s05b", 4);
  const age = lin(f, corps, cent + 10);
  const pose = poseAt(f, FPS, [[0, P.debout], [sept, P.surpris], [corps, P.vouté], [chienT, P.voutéPleure]], 200);
  const place: Place = { x: 330, y: 1720, scale: 0.95, facing: 1, pose: withLean(pose, breathe(f)) };
  const expr = exprAt(f, [[0, E.inquiet], [sept, E.choc], [corps, E.panique], [chienT, E.sanglots]]);
  const a = audessus(place, 110);
  const kRangee = 1 - lin(f, trente - 6, trente + 4);
  const xChien = interpolate(f, [chienT - 10, chienT + 14], [1300, 800], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 55%">
        <Svg>
          {/* 7 soirs → +1 semaine chacun, puis 1 AN = +7 ANS */}
          <g opacity={kRangee}>
            {JOURS.map((j, i) => {
              const k = ressort(f - soirs - i * 3, 280, 12);
              return (
                <g key={j} transform={`translate(${150 + i * 130} 640) scale(${k})`} opacity={Math.min(1, k * 2)}>
                  <rect x={-56} y={-66} width={112} height={132} rx={14} fill="#1E2640" stroke="#4F8FE0" strokeWidth={5} />
                  <path d="M 10 -30 A 32 32 0 1 0 22 18 A 26 26 0 1 1 10 -30 Z" fill={JAUNE} />
                  <text y={-80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={28} fill="#8A93A8">{j}</text>
                  <text y={104} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={ROUGE} stroke={NOIR} strokeWidth={5} paintOrder="stroke fill">+1 SEM</text>
                </g>
              );
            })}
            {f >= sept && (
              <g transform={`translate(540 880) scale(${ressort(f - sept, 260, 11)})`}>
                <text x={-200} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={CREME} stroke={NOIR} strokeWidth={12} paintOrder="stroke fill">1 AN</text>
                <path d="M -60 0 L 30 0 L 30 -30 L 80 10 L 30 50 L 30 20 L -60 20 Z" fill={JAUNE} transform="translate(0 -6)" />
                <text x={240} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={ROUGE} stroke={NOIR} strokeWidth={12} paintOrder="stroke fill">+7 ANS</text>
              </g>
            )}
          </g>
          {f >= chienT - 10 && <Chien x={xChien} y={1720} s={0.8} f={f} vieux={1} />}
          <Perso p={place} look={toi(age, 0)} expr={expr} blink={blinkAt(f, 6)} held={f >= corps ? <Canne s={0.9} /> : undefined} />
          <Pastille x={a.x} y={a.y - 110} text="TOI : 30 ANS" color={CYAN} k={ressort(f - trente, 240, 14)} fs={44} pointe={false} />
          <Pastille x={a.x + 40} y={a.y} text={`TON CORPS : ${Math.round(30 + age * 77)} ANS`} color={ROUGE} k={ressort(f - corps, 240, 14)} fs={44} />
          {f >= chienMot - 4 && <Pastille x={xChien + 90} y={1240} text="7 ANS / AN" color={JAUNE} k={ressort(f - chienMot + 4, 240, 14)} fs={40} />}
        </Svg>
      </Camera>
      <Tampon f={f - chienMot} text="ÂGE DE CHIEN" color={ROUGE} x={540} y={760} angle={-6} size={104} />
    </AbsoluteFill>
  );
};

// ——— s06 — le petit frère ———

const Dentier: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-50} y={-130} width={100} height={130} rx={12} fill="rgba(200,230,245,0.22)" stroke="#CFE6F0" strokeWidth={6} />
    <rect x={-44} y={-90} width={88} height={84} rx={8} fill="rgba(140,200,235,0.25)" />
    <path d="M -34 -62 Q 0 -86 34 -62 L 34 -50 Q 0 -70 -34 -50 Z" fill="#E8728A" />
    {[-24, -12, 0, 12, 24].map((tx) => <rect key={tx} x={tx - 5} y={-54} width={10} height={14} rx={3} fill="#FFFFFF" />)}
    <path d="M -34 -20 Q 0 4 34 -20 L 34 -32 Q 0 -12 -34 -32 Z" fill="#E8728A" />
    {[-24, -12, 0, 12, 24].map((tx) => <rect key={`b${tx}`} x={tx - 5} y={-42} width={10} height={12} rx={3} fill="#FFFFFF" />)}
  </g>
);

export const Frere: React.FC<PlanProps> = ({ f, d, o }) => {
  const neuf = mg(o, "s06", 2);
  const trois = mg(o, "s06b", 0);
  const chaque = mg(o, "s06b", 4);
  const douze = mg(o, "s06c", 0);
  const canne = mg(o, "s06c", 3);
  const dentier = mg(o, "s06c", 5);
  const rale = mg(o, "s06c", 8);
  const ligne = mg(o, "s06d", 0);
  const finL = mg(o, "s06d", 7) + 12;
  const quinze = mg(o, "s06d", 6);
  const brandit = f >= rale;
  const pose = poseAt(f, FPS, [[0, P.assisTel], [rale, P.assisRale]], 240);
  const shake = f >= ligne && f < finL ? Math.sin(f * 1.4) * 10 : 0;
  const poseV: Pose = brandit ? { ...pose, armFront: [pose.armFront[0] + shake, pose.armFront[1]] } : withLean(pose, breathe(f, 0.8));
  const fp: Place = { ...FRERE_ASSIS(poseV), x: 470 };
  const fExpr = parle(f, ligne, finL, exprAt(f, [[0, SCROLLE], [rale, BOUGON], [ligne, E.rage]]));
  const tp: Place = { x: 870, y: 1660, scale: 0.95, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [neuf, P.surpris], [trois, P.debout], [ligne + 8, P.rire]], 200), breathe(f)) };
  const tExpr = exprAt(f, [[0, E.neutre], [neuf, E.ebahi], [trois, E.inquiet], [ligne + 8, E.fouRire], [finL + 4, E.gene]]);
  const tete = jointWorld(fp, "head");
  const a = audessus(fp, 120);
  return (
    <AbsoluteFill>
      <Salon nuit />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="45% 60%" shake={f >= ligne && f < ligne + 6 ? 10 : 0}>
        <Svg>
          <Canape x0={250} x1={980} />
          {/* guéridon + dentier */}
          <rect x={40} y={1330} width={160} height={20} rx={6} fill="#5A3E3A" />
          <rect x={111} y={1350} width={18} height={250} fill="#3A2A30" />
          <Dentier x={120} y={1330} />
          {!brandit && <g transform="translate(700 1360) rotate(12)"><Canne s={1.0} /></g>}
          <Perso p={fp} look={FRERE} expr={fExpr} blink={blinkAt(f, 3)} held={brandit ? <Canne s={0.95} /> : <Tel s={1.1} lueur={0.3} />} />
          <Canape x0={250} x1={980} avant />
          {!brandit && <LueurEcran x={tete.x + 60} y={tete.y + 40} />}
          <Pastille x={a.x} y={a.y} text={f >= douze ? "12 ANS" : "9 H / JOUR"} color={f >= douze ? CYAN : JAUNE} k={ressort(f - neuf, 240, 14)} fs={50} />
          {f >= trois && f < douze && <Gros f={f - trois} x={540} y={760} text="+3 SEMAINES" color={ROUGE} size={96} angle={-3} />}
          {f >= chaque && f < douze && <Gros f={f - chaque} x={540} y={880} text="CHAQUE JOUR" color={CREME} size={72} angle={-3} />}
          {!brandit && <Legende f={f - canne} x={760} y={760} vers={{ x: 740, y: 1330 }} text="CANNE" />}
          {!brandit && <Legende f={f - dentier} x={250} y={900} vers={{ x: 120, y: 1250 }} text="DENTIER" />}
          <Pop f={f - quinze - 4} x={tete.x + 250} y={tete.y - 140} text="15 S !" color={JAUNE} size={80} dur={30} monte={0.6} />
          <Perso p={tp} look={toi()} expr={tExpr} blink={blinkAt(f, 1)} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s07 — tu poses ton téléphone ———

const Boite: React.FC<{ x: number; y: number; couvercle: number; s?: number }> = ({ x, y, couvercle, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-120} width={220} height={120} rx={10} fill="#C79A62" stroke="#7A5A3E" strokeWidth={6} />
    <text y={-46} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#5A3E2A" letterSpacing={2}>DÉTOX</text>
    <g transform={`translate(-116 -120) rotate(${-110 * (1 - couvercle)})`}>
      <rect x={0} y={-26} width={232} height={30} rx={8} fill="#D4A86E" stroke="#7A5A3E" strokeWidth={6} />
    </g>
  </g>
);

export const Poser: React.FC<PlanProps> = ({ f, d, o }) => {
  const poses = mg(o, "s07", 3);
  const tel = mg(o, "s07", 5);
  const bon = mg(o, "s07", 6);
  const lacher = poses + 4;
  const ferme = lin(f, lacher + 12, lacher + 18);
  const pose = poseAt(f, FPS, [[0, P.telDebout], [poses - 6, P.tend], [lacher + 14, P.croise]], 200);
  const place: Place = { x: 360, y: 1660, scale: 1.0, facing: 1, pose: withLean(pose, breathe(f)) };
  const expr = exprAt(f, [[0, SCROLLE], [poses - 6, E.concentre], [lacher + 14, E.fier]]);
  const main = jointWorld(place, "handFront");
  const vol = f >= lacher && f < lacher + 12;
  const t = (f - lacher) / 12;
  const BX = 790;
  const BY = 1380;
  return (
    <AbsoluteFill>
      <Salon />
      <Camera f={f} d={d} from={1.0} to={1.06} origin="55% 62%">
        <Svg>
          <rect x={640} y={1380} width={300} height={22} rx={6} fill="#5A3E3A" />
          <rect x={660} y={1402} width={20} height={258} fill="#3A2A30" />
          <rect x={900} y={1402} width={20} height={258} fill="#3A2A30" />
          <Boite x={BX} y={BY} couvercle={ferme} />
          <Perso p={place} look={toi()} expr={expr} blink={blinkAt(f, 2)} held={f < lacher ? <Tel s={1.1} lueur={0.25} /> : undefined} />
          {vol && (
            <g transform={`translate(${main.x + (BX - main.x) * t} ${main.y + (BY - 80 - main.y) * t - Math.sin(t * Math.PI) * 120}) rotate(${t * 200})`}>
              <rect x={-24} y={-44} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
            </g>
          )}
          <Impact f={f - lacher - 18} x={BX} y={BY - 130} s={0.9} />
          <Gros f={f - tel - 4} x={790} y={1000} text="0 MIN" color={C.plus} size={110} angle={-4} />
        </Svg>
      </Camera>
      <Tampon f={f - bon} text="POUR DE BON" color={C.plus} x={540} y={760} angle={-5} size={96} />
    </AbsoluteFill>
  );
};

// ——— s07b-s08 — l'ennui ———

export const Ennui: React.FC<PlanProps> = ({ f, d, o }) => {
  const ennuie = mg(o, "s07b", 5);
  const chaque = mg(o, "s07c", 1);
  const heure = mg(o, "s07c", 7);
  const comptes = mg(o, "s07d", 0);
  const une = mg(o, "s07d", 4);
  const reprend = mg(o, "s08", 3);
  const alors = mg(o, "s08", 0);
  const TIC = 22;
  const tics = Math.floor(f / TIC);
  const pose = poseAt(f, FPS, [[0, P.assisMenton], [une, P.assis], [alors, P.assisPenche], [reprend, P.assisBrandit]], 220);
  const place: Place = { x: 330, y: 1498 + 128, scale: 1.0, facing: 1, pose: withLean(pose, breathe(f, 0.6)) };
  const baille = f >= ennuie && f < ennuie + 24;
  const tremble = f >= une && f < alors;
  const expr = exprAt(f, [[0, FATIGUE], [ennuie, BAILLE], [ennuie + 24, FATIGUE], [comptes, { ...E.concentre, look: { x: 0.6, y: -0.5 } }], [une, E.rage], [alors, E.choc], [reprend, RAVI]]);
  const tient = f >= reprend;
  const comptesN = f >= comptes ? Math.floor((f - comptes) / TIC) : -1;
  return (
    <AbsoluteFill>
      <Salon />
      <Camera f={f} d={d} from={1.0} to={1.08} origin="50% 55%" shake={tremble ? 6 : 0}>
        <Svg>
          <Horloge x={730} y={800} r={210} minutes={0} base={15 * 60} sec={tics} />
          {/* chaise */}
          <rect x={210} y={1488} width={250} height={26} rx={8} fill="#7A5A3E" />
          <rect x={210} y={1180} width={26} height={460} rx={8} fill="#7A5A3E" />
          <rect x={430} y={1514} width={22} height={126} fill="#5E4430" />
          <rect x={222} y={1514} width={22} height={126} fill="#5E4430" />
          <Boite x={680} y={1640} couvercle={f >= reprend - 6 ? 0 : 1} s={0.9} />
          <Perso p={place} look={toi()} expr={expr} blink={baille ? 0 : blinkAt(f, 7)} held={tient ? <Tel s={1.15} lueur={0.4} /> : undefined} />
          {baille && <Pop f={f - ennuie} x={500} y={1080} text="AAAH…" color={CREME} size={56} dur={24} monte={0.6} />}
          {f >= heure - 4 && f < comptes && <Gros f={f - heure + 4} x={730} y={1150} text="1 MIN = 1 H" color={JAUNE} size={92} angle={-3} />}
          {comptesN >= 0 && f < alors && <Gros key={comptesN} f={(f - comptes) % TIC} x={730} y={1170} text={`${comptesN + 1}`} color={CREME} size={160} />}
          {f >= chaque && f < heure - 4 && <Pop f={f - chaque} x={730} y={1150} text="… TIC …" color={CREME} size={60} dur={40} monte={0.3} />}
          {tient && <Impact f={f - reprend} x={jointWorld(place, "handFront").x} y={jointWorld(place, "handFront").y - 60} s={1.2} color={CYAN} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s08b-s08c — cette vidéo, et la boucle ———

const SX = 250;
const SY = 470;
const SW = 580;
const SH = (SW * H) / W;
const ZF = W / SW;

export const Video: React.FC<PlanProps> = ({ f, d, o }) => {
  const dure = mg(o, "s08b", 4);
  const [m0, m1] = [T.minute[0] - o, T.minute[1] - o];
  const fini = mg(o, "s08c", 0) - 2;
  const heure = T.heure - o;
  const zoom0 = d - 22;
  const z = interpolate(f, [zoom0, d - 1], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const Z = 1 + (ZF - 1) * z;
  const reflet = f >= fini && f < zoom0;
  const relance = f >= zoom0;
  const prog = lin(f, m0, m1);
  const secs = Math.round(prog * 60);
  const kE = ressort(f, 200, 14);
  const ui = (1 - z) * (reflet ? 0 : 1);
  const placeR: Place = { x: 470, y: 820 + 516 * 3.2, scale: 3.2, facing: 1, pose: { ...POSES.debout, head: 2 } };
  const exprR = exprAt(f, [[0, SCROLLE], [fini, E.choc], [heure, E.ebahi]]);
  const kV = lin(f, heure, heure + 8);
  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      <FondNuit />
      <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${-SX * ZF * z}px, ${-SY * ZF * z}px) scale(${Z})` }}>
        <AbsoluteFill style={{ transform: `translateY(${(1 - kE) * 400}px)` }}>
          {/* coque du téléphone */}
          <div style={{ position: "absolute", left: SX - 22, top: SY - 22, width: SW + 44, height: SH + 44, borderRadius: 70 * (1 - z), background: "#15151C",
            border: "6px solid #4A4A55", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }} />
          {/* écran : la vidéo (son ouverture), puis le reflet noir */}
          <div style={{ position: "absolute", left: SX, top: SY, width: W, height: H, transform: `scale(${SW / W})`, transformOrigin: "0 0", overflow: "hidden",
            borderRadius: (50 * (1 - z)) / (SW / W) }}>
            {!reflet && <Ouverture f={relance ? 0 : Math.min(f, 70)} d={80} s={{}} m={{}} o={0} />}
            {reflet && (
              <AbsoluteFill style={{ background: "#07080D" }}>
                <Svg>
                  <g opacity={0.55}>
                    <Perso p={placeR} look={toi(0.3 * kV)} expr={exprR} blink={0} rims={RIM_ECRAN} />
                  </g>
                  <rect x={0} y={0} width={W} height={H} fill="url(#refletV)" />
                  <defs>
                    <linearGradient id="refletV" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.10" />
                      <stop offset="0.4" stopColor="#FFFFFF" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </Svg>
              </AbsoluteFill>
            )}
            {/* interface de lecture */}
            <AbsoluteFill style={{ opacity: ui }}>
              <Svg>
                {[0, 1, 2].map((i) => (
                  <g key={i} transform={`translate(985 ${1050 + i * 170})`}>
                    <circle r={56} fill="rgba(0,0,0,0.35)" />
                    {i === 0 && <path d="M 0 22 C -40 -6 -34 -36 -12 -36 C -2 -36 0 -26 0 -22 C 0 -26 2 -36 12 -36 C 34 -36 40 -6 0 22 Z" fill="#FFFFFF" transform="scale(1.1)" />}
                    {i === 1 && <path d="M -30 -24 L 30 -24 Q 38 -24 38 -16 L 38 12 Q 38 20 30 20 L -6 20 L -22 34 L -20 20 L -30 20 Q -38 20 -38 12 L -38 -16 Q -38 -24 -30 -24 Z" fill="#FFFFFF" />}
                    {i === 2 && <path d="M 6 -30 L 36 0 L 6 30 L 6 12 Q -24 12 -36 30 Q -32 -6 6 -12 Z" fill="#FFFFFF" />}
                  </g>
                ))}
                <rect x={60} y={1790} width={960} height={14} rx={7} fill="rgba(255,255,255,0.3)" />
                <rect x={60} y={1790} width={960 * prog} height={14} rx={7} fill="#FFFFFF" />
                <circle cx={60 + 960 * prog} cy={1797} r={18} fill="#FFFFFF" />
                <text x={60} y={1760} fontFamily={FONT} fontWeight={900} fontSize={56} fill="#FFFFFF" stroke={NOIR} strokeWidth={6} paintOrder="stroke fill">
                  {secs >= 60 ? "1:00" : `0:${String(secs).padStart(2, "0")}`} / 1:00
                </text>
              </Svg>
            </AbsoluteFill>
          </div>
          {/* mains qui tiennent le téléphone */}
          <div style={{ opacity: 1 - z }}>
            <Svg>
              {[-1, 1].map((sg) => (
                <g key={sg} transform={`translate(${sg < 0 ? SX - 10 : SX + SW + 10} ${SY + SH * 0.72})`}>
                  <ellipse cx={sg * -8 - 10} cy={-8} rx={70} ry={90} fill={PECHE} />
                  <ellipse cx={0} cy={0} rx={70} ry={90} fill={C.silhouette} />
                  <rect x={sg < 0 ? -60 : -20} y={60} width={80} height={400} rx={36} fill={C.sweatBleu} />
                </g>
              ))}
            </Svg>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* au-dessus du téléphone */}
      {!relance && (
        <Svg>
          {f >= dure && f < fini && <Pastille x={540} y={SY - 10} text="1 MIN" color={CYAN} k={ressort(f - dure, 240, 14)} fs={50} pointe={false} />}
          {reflet && <Pop f={f - heure} x={720} y={760} text="+1 H" color={ROUGE} size={120} dur={40} monte={0.5} />}
        </Svg>
      )}
      <Flash f={f - fini} dur={3} color="#000" />
    </AbsoluteFill>
  );
};
