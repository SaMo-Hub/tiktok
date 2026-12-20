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
import { Camera, Confettis, Flash, Onde } from "../../ui/Habillage";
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
const VERT = C.plus;
const ROSE = "#E8728A";
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const GRIS = "#8A8A98";
const R = BONES.headR;
const E = EXPRESSIONS;
const MANGE: Expression = { eyes: "arc", browY: -0.06, browTilt: -6, mouth: "ovale", fx: { joues: true } };
const MACHE: Expression = { ...MANGE, mouth: "sourire" };
const DECIDEE: Expression = { eyes: "demi", lid: 0.4, eyeTilt: -8, browY: 0.02, browTilt: 18, mouth: "grimace" };
const SUEUR_DOULEUR: Expression = { ...E.douleur, fx: { sueur: true } };
const BOUCHE_BLOQUEE: Expression = { ...E.panique, mouth: "trait", fx: { sueur: true, eclat: true } };
const JOIE_LARMES: Expression = { ...E.sanglots, mouth: "sourire", fx: { larmes: "coule", joues: true } };
const AMOUREUSE: Expression = { eyes: "arc", browY: -0.08, browTilt: -10, mouth: "sourire", fx: { joues: true } };

const parle = (f: number, a: number, b: number, e: Expression, vite = 3): Expression =>
  f >= a && f < b && Math.floor((f - a) / vite) % 2 === 0 ? { ...e, mouth: e.mouth === "dents" ? "cri" : "ovale" } : e;

// ——— Personnages ———

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode; cheveux?: Cheveux };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_F: Rim[] = [{ dx: 11, dy: -8, color: FROID }];
const RIM_G: Rim[] = [{ dx: 10, dy: -7, color: "#C9A26A" }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const COPINE: Look = { outfit: "pull", rims: RIM_F, cheveux: { couleur: "#6A3A22", style: "queue" } };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; opacity?: number; tete?: React.ReactNode }> = ({ p, look, expr, blink = 0, held, opacity, tete }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    held={held} tete={tete ?? look.tete} cheveux={look.cheveux} shadow={false} opacity={opacity} />
);

const P = {
  debout: POSES.debout,
  mange: { ...POSES.debout, lean: 2, head: 4, armBack: [-12, 8], armFront: [40, 128] },
  surpris: { ...POSES.debout, lean: -6, head: -6, armBack: [-30, 20], armFront: [60, 70] },
  tientHaut: { ...POSES.debout, lean: 2, head: 6, armBack: [-12, 8], armFront: [70, 40] },
  bouche: { ...POSES.debout, lean: 4, head: 8, armBack: [-14, 10], armFront: [40, 136] },
  fier: { ...POSES.debout, lean: -6, head: -10, armBack: [-40, -90], armFront: [40, 90] },
  pointe: { ...POSES.debout, lean: 6, head: 0, armBack: [-20, 14], armFront: [88, 4] },
  crie: { ...POSES.debout, lean: 10, head: -8, armBack: [-40, 30], armFront: [96, -8] },
  bras: { ...POSES.debout, lean: 4, head: 2, armBack: [-30, 40], armFront: [70, 50] },
  panique: { ...POSES.debout, lean: -8, head: -6, armBack: [-150, 20], armFront: [160, -6] },
  menton: { ...POSES.debout, lean: 2, head: 8, armBack: [-14, 10], armFront: [30, 140] },
  tendre: { ...POSES.debout, lean: 8, head: 2, armBack: [-20, 10], armFront: [80, 10] },
  valise: { ...POSES.debout, lean: -2, head: 0, armBack: [-10, 6], armFront: [8, 4] },
  valiseLache: { ...POSES.debout, lean: -4, head: -4, armBack: [-30, 30], armFront: [40, 30] },
  calin: { ...POSES.debout, lean: 6, head: 6, armBack: [60, 60], armFront: [70, 50] },
  assis: POSES.assis,
  assisTete: { ...POSES.assis, lean: 10, head: 12, armBack: [150, 105], armFront: [158, 100] },
  assisTriste: { ...POSES.assis, lean: 12, head: 14, armBack: [20, 50], armFront: [30, 70] },
  assisSournois: { ...POSES.assis, lean: -6, head: -4, armBack: [20, 50], armFront: [40, 60] },
  assisPanique: { ...POSES.assis, lean: -10, head: -6, armBack: [-150, 20], armFront: [160, -6] },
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
      <rect x={-wd / 2} y={-h / 2} width={wd} height={h} rx={size * 0.16} fill="rgba(13,13,18,0.6)" stroke={color} strokeWidth={size * 0.1} />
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

// Horloge à chiffres.
const Horloge: React.FC<{ x: number; y: number; k: number; texte: string; color?: string; s?: number }> = ({ x, y, k, texte, color = "#FF5A5A", s = 1 }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * s})`}>
      <rect x={-150} y={-66} width={300} height={132} rx={26} fill="#0D0D12" stroke="#3A3A48" strokeWidth={8} />
      <text y={38} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={100} fill={color} style={{ filter: `drop-shadow(0 0 12px ${color})` }}>{texte}</text>
    </g>
  );
};

// Nuage « pouf ».
const Pouf: React.FC<{ f: number; x: number; y: number; s?: number; color?: string }> = ({ f, x, y, s = 1, color = "#D8D4E4" }) => {
  if (f < 0 || f > 22) return null;
  const k = lin(f, 0, 22);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - k}>
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.4;
        const r = 20 + 70 * k;
        return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r - 20 * k} r={34 * (1 - k * 0.5)} fill={color} />;
      })}
    </g>
  );
};

// Kebab tenu (repère de la main).
const Kebab: React.FC<{ s?: number; rot?: number }> = ({ s = 1, rot = 0 }) => {
  if (s <= 0.01) return null;
  return (
    <g transform={`rotate(${rot}) scale(${s})`}>
      <path d="M 0 56 L -46 -52 Q 0 -74 46 -52 Z" fill="#E9C98A" stroke="#7A5A2A" strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={0} cy={-56} rx={44} ry={18} fill="#8A4A22" />
      {[-30, -12, 8, 26].map((x, i) => <circle key={i} cx={x} cy={-70 - (i % 2) * 6} r={13} fill="#5FB548" />)}
      <circle cx={-18} cy={-60} r={9} fill="#D8343A" />
      <circle cx={16} cy={-62} r={9} fill="#D8343A" />
      <path d="M 0 56 L -30 -12 L 30 -12 Z" fill="#F4F0E6" stroke="#B8B0A0" strokeWidth={4} />
      <path d="M -22 4 L 22 4 M -14 24 L 14 24" stroke={ROUGE} strokeWidth={5} />
    </g>
  );
};

// Devanture de kebab vue de face. rideau : 0 ouvert, 1 fermé ; neon : 0 éteint, 1 allumé.
const Devanture: React.FC<{ x: number; y: number; l?: number; h?: number; rideau: number; neon: number; f: number; nom?: string }> = ({ x, y, l = 520, h = 860, rideau, neon, f, nom = "KEBAB" }) => {
  const vy = y + 190;
  const vh = h - 210;
  const rh = vh * rideau;
  const neonC = neon > 0.5 ? "#FF5A78" : "#4A2A34";
  return (
    <g>
      {neon > 0.5 && rideau < 0.98 && <ellipse cx={x + l / 2} cy={y + h + 10} rx={l * 0.7} ry={60} fill="#FFB060" opacity={0.25 * (1 - rideau)} style={{ filter: "blur(18px)" }} />}
      <rect x={x - 20} y={y} width={l + 40} height={h} fill="#2A2438" stroke="#16121E" strokeWidth={8} />
      <rect x={x} y={y + 20} width={l} height={150} rx={14} fill="#1A1622" stroke="#3A3248" strokeWidth={6} />
      <text x={x + l / 2} y={y + 128} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill={neonC} letterSpacing={6}
        style={neon > 0.5 ? { filter: "drop-shadow(0 0 16px #FF3A60) drop-shadow(0 0 4px #FFD0DA)" } : undefined}>{nom}</text>
      <defs>
        <linearGradient id={`vit${Math.round(x)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6C27A" />
          <stop offset="1" stopColor="#C8703A" />
        </linearGradient>
      </defs>
      <rect x={x} y={vy} width={l} height={vh} fill={`url(#vit${Math.round(x)})`} />
      {/* broche */}
      <g transform={`translate(${x + l * 0.32} ${vy + 120})`}>
        <rect x={-4} y={-30} width={8} height={vh - 160} fill="#6A6A72" />
        <path d={`M -70 10 L 70 10 L 50 ${vh - 260} L -50 ${vh - 260} Z`} fill="#9A5228" />
        {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M ${-66 + i * 3} ${30 + i * 50} L ${66 - i * 3} ${44 + i * 50}`} stroke="#6E3618" strokeWidth={6} />)}
      </g>
      {/* comptoir */}
      <rect x={x} y={vy + vh - 150} width={l} height={150} fill="#7A4A2E" />
      <rect x={x} y={vy + vh - 160} width={l} height={18} fill="#B8B0A8" />
      <text x={x + l * 0.72} y={vy + 100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#7A3A1A">OUVERT</text>
      <text x={x + l * 0.72} y={vy + 140} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#7A3A1A">24 H / 24</text>
      {/* rideau métallique */}
      {rh > 1 && (
        <g>
          <rect x={x} y={vy} width={l} height={rh} fill="#70747F" />
          {Array.from({ length: Math.ceil(rh / 24) }).map((_, i) => <line key={i} x1={x} y1={vy + rh - i * 24 - 4} x2={x + l} y2={vy + rh - i * 24 - 4} stroke="#4E525C" strokeWidth={5} />)}
          <rect x={x} y={vy + rh - 16} width={l} height={16} fill="#3C3E46" />
          {rideau > 0.98 && <text x={x + l / 2} y={vy + vh * 0.5} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill="#3C3E46" opacity={0.9}>FERMÉ</text>}
        </g>
      )}
      <rect x={x - 20} y={y + h - 8} width={l + 40} height={16} fill="#16121E" />
    </g>
  );
};

// Fermeture d'un rideau : chute avec gravité.
const ferme = (f: number, t: number) => Math.min(1, Math.pow(Math.max(0, f - t) / 7, 2));
const neonA = (f: number, t: number) => (f < t ? 1 : f < t + 12 ? (Math.floor((f - t) / 2) % 2 === 0 ? 0 : 1) : 0);

// Pierre tombale : icônes gravées.
const Icone: React.FC<{ type: "disco" | "tele" | "coeur"; c: string }> = ({ type, c }) => {
  if (type === "disco") {
    return (
      <g>
        <line x1={0} y1={-130} x2={0} y2={-70} stroke={c} strokeWidth={8} />
        <circle r={70} fill="none" stroke={c} strokeWidth={10} />
        {[-40, 0, 40].map((y) => <line key={`h${y}`} x1={-Math.sqrt(70 * 70 - y * y)} y1={y} x2={Math.sqrt(70 * 70 - y * y)} y2={y} stroke={c} strokeWidth={6} />)}
        {[-35, 0, 35].map((x) => <ellipse key={`v${x}`} cx={0} cy={0} rx={Math.abs(x) + 2} ry={70} fill="none" stroke={c} strokeWidth={6} />)}
      </g>
    );
  }
  if (type === "tele") {
    return (
      <g fill="none" stroke={c} strokeWidth={10} strokeLinejoin="round">
        <rect x={-100} y={-66} width={200} height={132} rx={16} />
        <rect x={-80} y={-48} width={140} height={96} rx={8} />
        <path d="M -40 -110 L 0 -70 L 40 -110" />
        <path d="M -60 66 L -70 90 M 60 66 L 70 90" />
        <path d="M -24 -20 L 20 0 L -24 20 Z" fill={c} />
      </g>
    );
  }
  return <path d="M 0 60 C -96 0 -84 -72 -36 -72 C -12 -72 0 -54 0 -42 C 0 -54 12 -72 36 -72 C 84 -72 96 0 0 60 Z" fill="none" stroke={c} strokeWidth={11} strokeLinejoin="round" />;
};

// Texte gravé dans la pierre.
const Grave: React.FC<{ x: number; y: number; t: string; s: number; ls?: number }> = ({ x, y, t, s, ls = 2 }) => (
  <g>
    <text x={x} y={y + 3} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={s} fill="#C4C4CE" letterSpacing={ls} opacity={0.6}>{t}</text>
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={s} fill="#34343E" letterSpacing={ls}>{t}</text>
  </g>
);

const Fleur: React.FC<{ x: number; y: number; k: number; c: string; h: number; rot?: number }> = ({ x, y, k, c, h, rot = 0 }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <line x1={0} y1={0} x2={0} y2={-h * k} stroke="#3E7A3A" strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={-14} cy={-h * k * 0.5} rx={14} ry={7} fill="#4E9A44" transform={`rotate(-30 -14 ${-h * k * 0.5})`} />
      <g transform={`translate(0 ${-h * k}) scale(${k})`}>
        {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-16} rx={11} ry={17} fill={c} transform={`rotate(${a})`} />)}
        <circle r={9} fill={JAUNE} />
      </g>
    </g>
  );
};

// ——— Carte : la pierre tombale qui tombe ———

export const CartePierre: React.FC<PlanProps & { n: number; sujet: string; couleur: string; idc: string; icone: "disco" | "tele" | "coeur"; premiere: string; derniere: string }> = (p) => {
  const { f, d, n, sujet, couleur, idc, icone, premiere, derniere } = p;
  const X = 540;
  const T = 560;
  const L = 600;
  const BOT = 1420;
  const kM = ressort(f + 3, 170, 13);
  const tChoc = 6;
  const tSujet = Math.min(Math.max(w(p, idc, sujet.split(" ").pop() ?? "", 0) - 2, 14), d - 24);
  const kS = ressort(f - tSujet, 260, 11);
  const kEp = ressort(f - tSujet - 8, 220, 13);
  const kFl = lin(f, tSujet + 6, tSujet + 22);
  const ws = sujet.length * 34 + 80;
  const grave = "#34343E";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #121634 0%, #1E2146 45%, #0E0F1E 100%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%" shake={f >= tChoc && f < tChoc + 8 ? 18 * (1 - (f - tChoc) / 8) : 0}>
        <Svg>
          <circle cx={830} cy={600} r={170} fill="#DCE6FF" opacity={0.12} style={{ filter: "blur(20px)" }} />
          <circle cx={830} cy={600} r={64} fill="#E8EEFF" opacity={0.9} />
          {/* tombes lointaines */}
          <g opacity={0.5} style={{ filter: "blur(5px)" }}>
            {[[90, 1330, 0.5], [230, 1300, 0.42], [890, 1310, 0.5], [1010, 1340, 0.4]].map(([x, y, s], i) => (
              <path key={i} d={`M ${x - 80 * s} ${y + 200 * s} L ${x - 80 * s} ${y} A ${80 * s} ${80 * s} 0 0 1 ${x + 80 * s} ${y} L ${x + 80 * s} ${y + 200 * s} Z`} fill="#2C2E46" />
            ))}
            <path d="M 150 1250 L 150 1140 M 115 1175 L 185 1175" stroke="#2C2E46" strokeWidth={16} />
            <path d="M 960 1240 L 960 1130 M 925 1165 L 995 1165" stroke="#2C2E46" strokeWidth={16} />
          </g>
          <ellipse cx={540} cy={1700} rx={900} ry={330} fill="#1A2420" />
          {/* brume */}
          {[0, 1, 2].map((i) => <ellipse key={i} cx={((f * (1.2 + i * 0.5) + i * 400) % 1600) - 260} cy={1440 + i * 50} rx={360} ry={46} fill="#AAB4D8" opacity={0.08} />)}
          <g transform={`translate(0 ${(1 - kM) * -1500})`}>
            <path d={`M ${X - L / 2 + 20} ${BOT + 10} L ${X - L / 2 + 20} ${T + L / 2 + 10} A ${L / 2} ${L / 2} 0 0 1 ${X + L / 2 + 20} ${T + L / 2 + 10} L ${X + L / 2 + 20} ${BOT + 10} Z`} fill="#000" opacity={0.4} />
            <defs>
              <linearGradient id={`pierre${n}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#A8A8B4" />
                <stop offset="1" stopColor="#70707C" />
              </linearGradient>
            </defs>
            <path d={`M ${X - L / 2} ${BOT} L ${X - L / 2} ${T + L / 2} A ${L / 2} ${L / 2} 0 0 1 ${X + L / 2} ${T + L / 2} L ${X + L / 2} ${BOT} Z`} fill={`url(#pierre${n})`} stroke="#3E3E48" strokeWidth={10} />
            <path d={`M ${X - L / 2 + 34} ${BOT - 20} L ${X - L / 2 + 34} ${T + L / 2} A ${L / 2 - 34} ${L / 2 - 34} 0 0 1 ${X + L / 2 - 34} ${T + L / 2} L ${X + L / 2 - 34} ${BOT - 20}`} fill="none" stroke="#5E5E6A" strokeWidth={5} />
            {/* fissures, mousse */}
            <path d={`M ${X + 200} ${T + 120} L ${X + 170} ${T + 190} L ${X + 196} ${T + 240} L ${X + 160} ${T + 300}`} stroke="#4A4A56" strokeWidth={4} fill="none" />
            <path d={`M ${X - 240} ${BOT - 160} L ${X - 200} ${BOT - 120} L ${X - 222} ${BOT - 70}`} stroke="#4A4A56" strokeWidth={4} fill="none" />
            <ellipse cx={X - 230} cy={BOT - 30} rx={60} ry={20} fill="#4E6A3A" opacity={0.8} />
            <ellipse cx={X + 250} cy={BOT - 22} rx={40} ry={16} fill="#4E6A3A" opacity={0.8} />
            <Grave x={X} y={T + 190} t="R.I.P." s={124} ls={10} />
            <line x1={X - 170} y1={T + 236} x2={X + 170} y2={T + 236} stroke={grave} strokeWidth={6} />
            <Grave x={X} y={T + 306} t={`DERNIÈRE FOIS N°${n}`} s={50} />
            <g transform={`translate(${X} ${T + 440})`}>
              <g transform="translate(0 3)" opacity={0.6}><Icone type={icone} c="#C4C4CE" /></g>
              <Icone type={icone} c={grave} />
            </g>
            {kEp > 0.01 && (
              <g opacity={Math.min(1, kEp)}>
                <Grave x={X} y={T + 672} t={`PREMIÈRE : ${premiere}`} s={34} ls={1} />
                <Grave x={X} y={T + 716} t={`DERNIÈRE : ${derniere}`} s={36} ls={1} />
              </g>
            )}
          </g>
          {/* tas de terre */}
          <path d={`M ${X - 360} ${BOT + 40} Q ${X - 300} ${BOT - 30} ${X} ${BOT - 24} Q ${X + 300} ${BOT - 30} ${X + 360} ${BOT + 40} Z`} fill="#3A2A22" />
          <path d={`M ${X - 330} ${BOT + 40} Q ${X} ${BOT - 4} ${X + 330} ${BOT + 40}`} fill="none" stroke="#4E3A2E" strokeWidth={6} />
          {f >= tChoc && f < tChoc + 20 && [0, 1, 2, 3, 4, 5].map((i) => {
            const k = lin(f, tChoc, tChoc + 20);
            const sx = i < 3 ? -1 : 1;
            return <circle key={i} cx={X + sx * (200 + 140 * k + (i % 3) * 40)} cy={BOT - 10 - 60 * k - (i % 3) * 20} r={30 + 26 * k} fill="#6A5A4E" opacity={0.6 * (1 - k)} />;
          })}
          {/* fleurs */}
          <Fleur x={X - 230} y={BOT + 6} k={kFl} c={couleur} h={120} rot={-12} />
          <Fleur x={X - 190} y={BOT + 10} k={lin(f, tSujet + 10, tSujet + 26)} c={CREME} h={90} rot={8} />
          <Fleur x={X + 210} y={BOT + 8} k={lin(f, tSujet + 8, tSujet + 24)} c={couleur} h={110} rot={10} />
          <Fleur x={X + 250} y={BOT + 12} k={lin(f, tSujet + 12, tSujet + 28)} c={CREME} h={80} rot={-6} />
          {kS > 0.01 && (
            <g transform={`translate(${X} ${T + 580}) scale(${kS}) rotate(-3)`}>
              <rect x={-ws / 2} y={-50} width={ws} height={100} rx={50} fill={couleur} stroke={NOIR} strokeWidth={8} />
              <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#FFFFFF" stroke={NOIR} strokeWidth={9} paintOrder="stroke fill">{sujet}</text>
            </g>
          )}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Ouverture : le dernier kebab ———

// Le héros qui mange devant la devanture (ouverture et fin, même cadrage).
const OUV_TOI = { x: 300, y: 1720, scale: 1.15 };
const DEV = { x: 540, y: 700, l: 500, h: 860 };

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tT = w(p, "s01", "toujours") + 1;
  const t3 = w(p, "s02", "trois");
  const tDer = w(p, "s02", "dernier");
  const tPouf = Math.min(wf(p, "s02", "dernier") + 4, d - 14);
  const rideau = ferme(f, tT - 3);
  const neon = neonA(f, tT + 2);
  const kebabS = 1 - lin(f, tPouf, tPouf + 4);
  const pose = withLean(poseAt(f, FPS, [[0, P.mange], [tT, P.surpris], [tDer - 6, P.tientHaut], [tPouf + 2, P.surpris]], 220), breathe(f, 0.6));
  const toi: Place = { ...OUV_TOI, facing: 1, pose };
  const mache = f < tT && Math.floor(f / 5) % 2 === 1;
  const expr = exprAt(f, [[0, mache ? MACHE : MANGE], [tT, E.ebahi], [tDer - 4, { ...E.sournois, look: { x: 1, y: -0.3 } }], [tPouf + 2, E.choc]]);
  const main = jointWorld(toi, "handFront");
  const tete = jointWorld(toi, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="40% 55%" shake={f >= tT && f < tT + 6 ? 14 : 0}>
        <Rue moment="nuit" blur={12} />
        <AbsoluteFill style={{ background: "rgba(10,10,24,0.15)" }} />
        <Svg>
          <Devanture {...DEV} rideau={rideau} neon={neon} f={f} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} held={<Kebab s={kebabS} rot={pose === P.mange ? -24 : -10} />} />
          <Pouf f={f - tPouf} x={main.x + 20} y={main.y - 40} s={1.2} />
          <Pop f={f - tT} x={790} y={1000} text="CLAC !" color={CREME} size={110} dur={22} rot={-6} />
          <Horloge x={250} y={570} k={ressort(f - t3, 300, 12)} texte="3:00" />
          <Bulle x={tete.x + 120} y={tete.y - 300} k={ressort(f - tDer + 2, 280, 12) * lin(f, tPouf + 8, tPouf + 12, 1, 0)} lignes={["C'EST LE", "DERNIER."]} size={60} qx={-110} qy={170} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Tous les kebabs de la ville se ferment ———

export const Rideaux: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const V = 13;
  const heroX = 250;
  const shops = [720, 1330, 1940];
  const toi: Place = { x: heroX, y: 1720, scale: 0.98, facing: 1, pose: walkPose(f, 0.36) };
  const expr = exprAt(f, [[0, E.inquiet], [20, E.ebahi], [70, { ...E.panique, mouth: "o" }]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.02} origin="50% 50%">
        <Rue moment="nuit" blur={12} decalage={f * V * 0.5} />
        <AbsoluteFill style={{ background: "rgba(10,10,24,0.15)" }} />
        <Svg>
          {shops.map((wx, i) => {
            const x = wx - f * V;
            const tClose = (wx - (heroX + 330)) / V;
            if (x > W + 40 || x < -600) return null;
            return (
              <g key={i}>
                <Devanture x={x} y={720} l={440} h={840} rideau={ferme(f, tClose)} neon={neonA(f, tClose + 4)} f={f} />
                <Pop f={f - tClose - 6} x={x + 220} y={1000} text="CLAC !" color={CREME} size={90} dur={20} rot={i % 2 ? 6 : -6} />
              </g>
            );
          })}
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 4)} />
          <Fixe f={f - 4} x={540} y={600} text="TOUS LES KEBABS" size={70} rot={-3} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La règle ———

const Infini: React.FC<{ x: number; y: number; k: number; color?: string }> = ({ x, y, k, color = JAUNE }) => {
  if (k <= 0.01) return null;
  const d = "M 0 0 C -40 -70 -150 -70 -150 0 C -150 70 -40 70 0 0 C 40 -70 150 -70 150 0 C 150 70 40 70 0 0 Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d={d} fill="none" stroke={NOIR} strokeWidth={46} strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={28} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 16px ${color})` }} />
    </g>
  );
};

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tV = w(p, "s04", "vraiment");
  const tT = w(p, "s04", "toujours");
  const toi: Place = { x: 250, y: 1760, scale: 0.86, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tV, P.surpris]]), breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: 0.8, y: -0.8 } }], [tV, E.ebahi]]);
  const kB = ressort(f - 2, 240, 12);
  const kEg = ressort(f - tV, 260, 12);
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%">
        <Svg>
          <Bulle x={560} y={660} k={kB} lignes={["« C'EST LA", "DERNIÈRE FOIS »"]} size={72} qx={-260} qy={200} />
          {kEg > 0.01 && (
            <g transform={`translate(560 870) scale(${kEg})`}>
              <rect x={-70} y={-34} width={140} height={22} rx={11} fill={CREME} />
              <rect x={-70} y={12} width={140} height={22} rx={11} fill={CREME} />
            </g>
          )}
          <Infini x={560} y={1030} k={ressort(f - tV - 6, 220, 11)} />
          <TamponSvg f={f - tT} x={600} y={1185} text="POUR TOUJOURS" size={60} angle={-8} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 1)} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La promesse : la personne que tu aimes ———

const Coeur: React.FC<{ x: number; y: number; k: number; fendu?: number; color?: string; s?: number }> = ({ x, y, k, fendu = 0, color = ROSE, s = 1 }) => {
  if (k <= 0.01) return null;
  const d = "M 0 60 C -96 0 -84 -72 -36 -72 C -12 -72 0 -54 0 -42 C 0 -54 12 -72 36 -72 C 84 -72 96 0 0 60 Z";
  const ec = 26 * fendu;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * s})`}>
      <defs>
        <clipPath id="cG"><path d="M -200 -200 L 0 -200 L 0 -42 L -18 -10 L 14 16 L -6 40 L 0 200 L -200 200 Z" /></clipPath>
        <clipPath id="cD"><path d="M 200 -200 L 0 -200 L 0 -42 L -18 -10 L 14 16 L -6 40 L 0 200 L 200 200 Z" /></clipPath>
      </defs>
      <circle r={110} fill={color} opacity={0.25} style={{ filter: "blur(16px)" }} />
      <g clipPath={fendu > 0 ? "url(#cG)" : undefined} transform={`translate(${-ec} ${ec * 0.3}) rotate(${-8 * fendu})`}>
        <path d={d} fill={color} stroke={NOIR} strokeWidth={7} />
      </g>
      {fendu > 0 && (
        <g clipPath="url(#cD)" transform={`translate(${ec} ${ec * 0.3}) rotate(${8 * fendu})`}>
          <path d={d} fill={color} stroke={NOIR} strokeWidth={7} />
        </g>
      )}
    </g>
  );
};

export const Promesse: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tP = w(p, "s05", "personne");
  const tA = w(p, "s05", "aimes");
  const fendu = lin(f, tA + 10, tA + 22);
  const toi: Place = { x: 290, y: 1720, scale: 1.02, facing: 1, pose: withLean(P.debout, breathe(f, 0.8)) };
  const elle: Place = { x: 790, y: 1720, scale: 0.98, facing: -1, pose: withLean(P.debout, breathe(f + 20, 0.8)) };
  const exprT = exprAt(f, [[0, { ...E.joie, fx: { joues: true } }], [tA + 12, { ...E.inquiet, fx: { sueur: true } }]]);
  const exprE = exprAt(f, [[0, AMOUREUSE], [tA + 16, { ...E.inquiet, look: { x: 0.5, y: 0.3 } }]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.07} origin="50% 55%">
        <Salon blur={16} />
        <AbsoluteFill style={{ background: "rgba(20,10,30,0.2)" }} />
        <Svg>
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 3)} />
          <Perso p={elle} look={COPINE} expr={exprE} blink={blinkAt(f, 6)} />
          <Coeur x={540} y={860 + Math.sin(f / 6) * 6} k={ressort(f - tP, 260, 10) * (1 + 0.06 * Math.sin(f / 3))} fendu={fendu} s={1.25} />
          <Fixe f={f - 2} x={540} y={600} text="UN JOUR…" size={76} rot={-3} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Dernière fois n°1 : la soirée ———

const Etoiles: React.FC<{ f: number; x: number; y: number; r?: number }> = ({ f, x, y, r = 120 }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const a = f / 7 + (i * Math.PI * 2) / 3;
      const sx = x + Math.cos(a) * r;
      const sy = y + Math.sin(a) * r * 0.32;
      return <path key={i} transform={`translate(${sx} ${sy}) scale(0.9)`} d="M 0 -26 L 7 -8 L 26 -8 L 11 4 L 17 24 L 0 12 L -17 24 L -11 4 L -26 -8 L -7 -8 Z" fill={JAUNE} stroke={NOIR} strokeWidth={4} />;
    })}
  </g>
);

const ChapeauFete: React.FC<{ c?: string }> = ({ c = "#E8728A" }) => (
  <g transform={`rotate(-14) translate(${R * 0.05} ${-R * 0.82})`}>
    <path d={`M ${-R * 0.42} 0 L ${R * 0.42} 0 L 0 ${-R * 1.05} Z`} fill={c} stroke={NOIR} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M ${-R * 0.28} ${-R * 0.35} L ${R * 0.28} ${-R * 0.35} M ${-R * 0.14} ${-R * 0.7} L ${R * 0.14} ${-R * 0.7}`} stroke={JAUNE} strokeWidth={10} />
    <circle cy={-R * 1.08} r={R * 0.14} fill={JAUNE} stroke={NOIR} strokeWidth={5} />
  </g>
);

export const Soiree: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tC = w(p, "s06", "cest");
  const tFin = wf(p, "s06", "soiree");
  const toi: Place = { x: 400, y: 1700, scale: 1.08, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.assisTete], [tFin + 2, P.assisTriste]]), Math.sin(f / 7) * 2) };
  const expr = exprAt(f, [[0, SUEUR_DOULEUR], [tC, parle(f, tC, tFin, { ...SUEUR_DOULEUR, eyes: "demi", lid: 0.6 }, 4)], [tFin + 2, { ...E.inquiet, fx: { sueur: true } }]]);
  const tete = jointWorld(toi, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="40% 60%">
        <Chambre blur={14} />
        <Svg>
          {/* lit */}
          <rect x={300} y={1520} width={780} height={60} rx={22} fill="#E8E2F0" />
          <rect x={300} y={1570} width={780} height={160} fill="#5A6A9E" />
          <rect x={300} y={1730} width={40} height={60} fill="#2A2238" />
          <rect x={1000} y={1450} width={70} height={340} rx={14} fill="#3A2E48" />
          {/* restes de fête */}
          <g transform="translate(860 1810) rotate(18)"><path d="M -40 0 L 40 0 L 0 -90 Z" fill="#E8728A" stroke={NOIR} strokeWidth={5} /></g>
          {Array.from({ length: 16 }).map((_, i) => (
            <rect key={i} x={120 + random(`cf${i}`) * 860} y={1800 + random(`cg${i}`) * 90} width={16} height={8} fill={[JAUNE, ROSE, C.cyan, VERT][i % 4]} transform={`rotate(${random(`ch${i}`) * 180} ${120 + random(`cf${i}`) * 860} ${1800 + random(`cg${i}`) * 90})`} />
          ))}
          <Perso p={toi} look={TOI} expr={expr} blink={0} />
          {f < tFin && <Etoiles f={f} x={tete.x + 10} y={tete.y - 130} />}
          <Horloge x={270} y={600} k={ressort(f - 1, 300, 12)} texte="5:00" />
          <Fixe f={f - 4} x={760} y={620} text="DIMANCHE" size={70} color={CREME} rot={4} />
          <Bulle x={700} y={860} k={ressort(f - tC + 2, 280, 12)} lignes={["« C'EST MA DERNIÈRE", "SOIRÉE. »"]} size={56} qx={-230} qy={190} />
          <TamponSvg f={f - tFin} x={770} y={1240} text="DERNIÈRE FOIS" size={56} angle={-9} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// Invitation (enveloppe) qui brûle : k = 0 intacte, 1 en cendres.
const Invitation: React.FC<{ f: number; k: number; id: string }> = ({ f, k, id }) => {
  if (k >= 1) return null;
  const by = -80 + 160 * k;
  return (
    <g>
      <defs>
        <clipPath id={`brule-${id}`}><rect x={-160} y={by} width={320} height={200} /></clipPath>
      </defs>
      <g clipPath={`url(#brule-${id})`}>
        <rect x={-130} y={-80} width={260} height={160} rx={10} fill={CREME} stroke={NOIR} strokeWidth={6} />
        <path d="M -130 -80 L 0 10 L 130 -80" fill="none" stroke="#C9BFA6" strokeWidth={6} />
        <text y={52} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#B04AA8">INVITATION</text>
        {[[-90, 20], [90, 22], [-60, -40], [70, -44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={[JAUNE, ROSE, C.cyan, VERT][i]} />)}
      </g>
      {k > 0 && (
        <g transform={`translate(0 ${by})`}>
          <rect x={-130} y={-6} width={260} height={12} fill="#2A1A10" />
          {Array.from({ length: 6 }).map((_, i) => {
            const x = -110 + i * 44;
            const hh = 50 + 30 * Math.abs(Math.sin(f / 2 + i * 1.7));
            return (
              <g key={i}>
                <path d={`M ${x - 22} 0 Q ${x - 18} ${-hh * 0.6} ${x} ${-hh} Q ${x + 18} ${-hh * 0.6} ${x + 22} 0 Z`} fill="#FF8A2A" />
                <path d={`M ${x - 11} 0 Q ${x - 8} ${-hh * 0.35} ${x} ${-hh * 0.6} Q ${x + 8} ${-hh * 0.35} ${x + 11} 0 Z`} fill="#FFE07A" />
              </g>
            );
          })}
        </g>
      )}
      {k > 0.05 && Array.from({ length: 5 }).map((_, i) => (
        <rect key={i} x={-100 + i * 50 + Math.sin(f / 5 + i) * 10} y={by + 20 + ((f * 4 + i * 37) % 200)} width={14} height={8} fill="#3A3238" />
      ))}
    </g>
  );
};

const Gateau: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={10} rx={120} ry={20} fill="#E8E2F0" />
    <rect x={-90} y={-90} width={180} height={100} rx={14} fill="#B86A4A" />
    <path d="M -90 -70 Q -60 -40 -30 -70 Q 0 -40 30 -70 Q 60 -40 90 -70 L 90 -90 L -90 -90 Z" fill={CREME} />
    <rect x={-6} y={-150} width={12} height={60} fill="#7FE3F0" />
    <path d={`M 0 ${-176 + Math.sin(f / 2) * 3} Q 12 -160 0 -150 Q -12 -160 0 ${-176 + Math.sin(f / 2) * 3} Z`} fill="#FFC23A" />
    <circle cx={0} cy={-160} r={26} fill="#FFC23A" opacity={0.25} style={{ filter: "blur(6px)" }} />
  </g>
);

export const Invit: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tM = w(p, "s07", "meme");
  if (f < tM) {
    const toi: Place = { x: 360, y: 1980, scale: 1.45, facing: 1, pose: withLean(P.tientHaut, breathe(f, 0.6)) };
    const cycle = tM / 2;
    const i = f < cycle ? 0 : 1;
    const g = f - i * cycle;
    const k = lin(g, 6, cycle - 4);
    const expr = exprAt(f, [[0, E.joie], [8, E.ebahi], [cycle, E.joie], [cycle + 6, { ...E.panique, mouth: "o" }]]);
    const main = jointWorld(toi, "handFront");
    return (
      <AbsoluteFill>
        <Camera f={f} d={tM} from={1} to={1.05} origin="50% 55%">
          <Salon nuit blur={20} />
          <AbsoluteFill style={{ background: "rgba(20,10,30,0.25)" }} />
          <Svg>
            <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 3)} />
            <g transform={`translate(${main.x + 140} ${main.y - 70}) rotate(-8) scale(1.25)`}>
              <circle r={190} fill="#FF8A2A" opacity={0.18 * Math.min(1, k * 4)} style={{ filter: "blur(30px)" }} />
              <Invitation f={f} k={k} id={`i${i}`} />
            </g>
            <Pop f={g - 10} x={main.x + 150} y={main.y - 300} text="FSHHH" color="#FF9A3A" size={80} dur={24} rot={-6} />
            <Fixe f={f - 2} x={540} y={600} text={`INVITATION N°${i + 1}`} size={64} color={CREME} rot={-3} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const g = f - tM;
  const toi: Place = { x: 290, y: 1720, scale: 1.0, facing: 1, pose: withLean(P.assisTriste, Math.sin(f / 9) * 2) };
  const expr = exprAt(g, [[0, E.inquiet], [12, E.sanglots]]);
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - tM} from={1.02} to={1.08} origin="40% 60%">
        <Salon nuit blur={16} />
        <AbsoluteFill style={{ background: "rgba(10,10,30,0.25)" }} />
        <Svg>
          {/* la fête, dans l'appartement d'en face */}
          <g>
            <rect x={600} y={560} width={420} height={420} rx={10} fill="#2A2026" />
            <rect x={620} y={580} width={380} height={380} fill="#FFC27A" />
            <rect x={620} y={580} width={380} height={380} fill="#FF7AB0" opacity={0.25 + 0.15 * Math.sin(f / 3)} />
            <defs><clipPath id="fenFete"><rect x={620} y={580} width={380} height={380} /></clipPath></defs>
            <g clipPath="url(#fenFete)">
              {[0, 1, 2].map((i) => (
                <Stickman key={i} x={690 + i * 120} y={1010 + Math.abs(Math.sin(f / 4 + i)) * -26} scale={0.42} facing={i === 1 ? -1 : 1}
                  pose={{ ...P.panique, lean: Math.sin(f / 4 + i) * 10 }} expr={E.joie} outfit={(["sweatRouge", "gilet", "sweatVert"] as Outfit[])[i]} rims={RIM_G} tete={<ChapeauFete c={[JAUNE, C.cyan, ROSE][i]} />} shadow={false} />
              ))}
              <Confettis f={f % 60} n={30} />
              <rect x={640} y={600} width={340} height={60} rx={8} fill="#B04AA8" />
              <text x={810} y={644} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill={CREME}>JOYEUX ANNIV !</text>
            </g>
            <rect x={804} y={580} width={12} height={380} fill="#2A2026" />
          </g>
          {/* toi, seul */}
          <rect x={430} y={1500} width={300} height={24} rx={10} fill="#5A3A2E" />
          <rect x={560} y={1524} width={40} height={220} fill="#4A2E24" />
          <Gateau f={f} x={580} y={1500} />
          {/* chaise vue de côté */}
          <rect x={150} y={1360} width={22} height={360} rx={8} fill="#4A2E24" />
          <rect x={150} y={1592} width={240} height={24} rx={8} fill="#5A3A2E" />
          <rect x={360} y={1612} width={20} height={110} fill="#4A2E24" />
          <Perso p={toi} look={TOI} expr={expr} blink={0} tete={<ChapeauFete />} />
          <Fixe f={g - 6} x={330} y={1100} text="SANS TOI" size={76} color={ROSE} rot={-6} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Dernière fois n°2 : la série ———

const Tele: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode; glow?: string }> = ({ x, y, s = 1, children, glow = "#6AA8FF" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={300} ry={220} fill={glow} opacity={0.18} style={{ filter: "blur(30px)" }} />
    <rect x={-230} y={-150} width={460} height={300} rx={18} fill="#14141C" stroke="#3A3A48" strokeWidth={8} />
    <defs><clipPath id="ecranTele"><rect x={-210} y={-130} width={420} height={260} rx={8} /></clipPath></defs>
    <g clipPath="url(#ecranTele)">
      <rect x={-210} y={-130} width={420} height={260} fill="#1A2440" />
      {children}
    </g>
    <rect x={-120} y={150} width={240} height={14} fill="#2A2A36" />
    <rect x={-300} y={164} width={600} height={200} rx={10} fill="#3A2E3E" />
    <rect x={-280} y={190} width={260} height={150} rx={6} fill="#2E2434" />
    <rect x={20} y={190} width={260} height={150} rx={6} fill="#2E2434" />
  </g>
);

const Globe: React.FC<{ f: number; k: number; marques: number }> = ({ f, k, marques }) => (
  <g transform={`scale(${k})`}>
    <circle r={92} fill="#2A6AB8" stroke="#0E1A30" strokeWidth={6} />
    <path d="M -60 -50 Q -30 -70 -10 -40 Q -20 -10 -50 -10 Q -70 -20 -60 -50 Z M 10 -60 Q 50 -70 60 -30 Q 40 0 20 -10 Q 0 -30 10 -60 Z M -40 20 Q -10 10 0 40 Q -20 80 -40 60 Z M 30 20 Q 70 20 70 50 Q 40 70 30 50 Z" fill="#4EA05A" />
    <ellipse rx={92} ry={30} fill="none" stroke="#9AC8FF" strokeWidth={2} opacity={0.5} />
    <line x1={0} y1={-92} x2={0} y2={92} stroke="#9AC8FF" strokeWidth={2} opacity={0.5} />
    {[[-40, -40], [36, -36], [-24, 40], [50, 40], [0, -10], [-64, 4]].slice(0, marques).map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${0.8 + 0.2 * Math.sin(f / 3 + i)})`}>
        <path d="M -12 -12 L 12 12 M 12 -12 L -12 12" stroke={ROUGE} strokeWidth={8} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

const Notif: React.FC<{ x: number; y: number; k: number; t: string; rot?: number }> = ({ x, y, k, t, rot = 0 }) => {
  if (k <= 0.01) return null;
  const lw = t.length * 25 + 110;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <rect x={-lw / 2} y={-44} width={lw} height={88} rx={22} fill="#F4F4F8" stroke={NOIR} strokeWidth={5} />
      <circle cx={-lw / 2 + 44} cy={0} r={24} fill={ROUGE} />
      <text x={-lw / 2 + 44} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill="#FFF">!</text>
      <text x={-lw / 2 + 82} y={13} fontFamily={FONT} fontWeight={900} fontSize={38} fill="#1F2A44">{t}</text>
    </g>
  );
};

export const Serie: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tDer = w(p, "s08", "dernier");
  const tDors = wf(p, "s08", "dors");
  const t9 = p.s.s09 ?? d;
  const tAnn = w(p, "s09", "annulee");
  const tMonde = w(p, "s09", "monde");
  const jour = f >= t9;
  const toi: Place = {
    x: 290, y: 1640, scale: 0.92, facing: 1,
    pose: withLean(poseAt(f, FPS, [[0, P.assis], [tDer - 4, P.assisSournois], [t9, P.assis], [tAnn, P.assisPanique]]), breathe(f, 0.6)),
  };
  const expr = exprAt(f, [
    [0, { ...E.neutre, lid: 0.55, look: { x: 1, y: 0 } }],
    [tDer - 2, parle(f, tDer, tDors, { ...E.sournois, lid: 0.6 }, 4)],
    [tDors + 4, { ...E.joie, eyes: "demi", lid: 0.85 }],
    [t9, { ...E.choc, look: { x: 1, y: 0 } }],
    [tAnn, E.panique],
  ]);
  const ecran = !jour ? (
    <g>
      <rect x={-210} y={-130} width={420} height={260} fill="#2A1A44" />
      <circle cx={-60} cy={-10} r={60} fill="#6A3A8E" />
      <circle cx={70} cy={20} r={80} fill="#4A2A6E" />
      <text y={-70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={CREME}>{f < tDors ? "ÉPISODE 9" : "ÉPISODE 10 ?"}</text>
      <rect x={-170} y={86} width={340} height={12} rx={6} fill="#55556A" />
      <rect x={-170} y={86} width={340 * Math.min(1, 0.6 + f / 200)} height={12} rx={6} fill={ROUGE} />
    </g>
  ) : (
    <g>
      <rect x={-210} y={-130} width={420} height={260} fill="#1A2440" />
      <rect x={-210} y={-130} width={420} height={56} fill={ROUGE} />
      <text x={-190} y={-90} fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFF">FLASH INFO</text>
      <g transform="translate(-100 30)"><Globe f={f} k={ressort(f - t9, 220, 12)} marques={Math.floor(lin(f, tMonde, tMonde + 24, 0, 6))} /></g>
      <text x={95} y={10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={CREME}>SÉRIE</text>
      <text x={95} y={58} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={f >= tAnn ? ROUGE : CREME}>ANNULÉE</text>
    </g>
  );
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="55% 55%" shake={f >= tAnn && f < tAnn + 8 ? 10 : 0}>
        <Salon nuit={!jour} blur={16} />
        <AbsoluteFill style={{ background: jour ? "rgba(255,220,180,0.06)" : "rgba(10,14,40,0.35)" }} />
        <Svg>
          <Tele x={780} y={1100} s={0.95} glow={jour ? "#FF5A5A" : "#8A6AFF"}>{ecran}</Tele>
          {/* canapé vu de côté */}
          <rect x={150} y={1240} width={90} height={380} rx={34} fill="#463F5E" stroke="#2A2438" strokeWidth={6} />
          <rect x={150} y={1528} width={300} height={90} rx={26} fill="#5A5078" stroke="#2A2438" strokeWidth={6} />
          <rect x={170} y={1614} width={22} height={40} fill="#2A2438" />
          <rect x={410} y={1614} width={22} height={40} fill="#2A2438" />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} />
          {!jour && <Horloge x={250} y={600} k={ressort(f - 1, 300, 12)} texte="1:00" />}
          {!jour && <Bulle x={520} y={820} k={ressort(f - tDer + 2, 280, 12)} lignes={["« DERNIER ÉPISODE", "ET JE DORS. »"]} size={54} qx={-170} qy={200} />}
          {!jour && <TamponSvg f={f - tDors} x={780} y={940} text="DERNIÈRE FOIS" size={56} angle={-8} />}
          {jour && <Fixe f={f - t9} x={300} y={600} text="LE LENDEMAIN" size={66} color={CREME} rot={-3} />}
          {jour && <Notif x={600} y={740} k={ressort(f - tMonde - 4, 260, 12)} t="8 M DE FANS EN COLÈRE" rot={3} />}
          {jour && <Notif x={520} y={860} k={ressort(f - tMonde - 12, 260, 12)} t="#RENDEZNOUSLASÉRIE" rot={-2} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le montage : tu pèses chaque mot, sauf la cigarette ———

const Cigarette: React.FC<{ f: number; s?: number }> = ({ f, s = 1 }) => (
  <g transform={`scale(${s}) rotate(-20)`}>
    <rect x={-10} y={-8} width={150} height={20} rx={4} fill="#F4F0E6" stroke={NOIR} strokeWidth={4} />
    <rect x={-10} y={-8} width={44} height={20} rx={4} fill="#D89A4A" stroke={NOIR} strokeWidth={4} />
    <rect x={132} y={-8} width={12} height={20} fill="#FF5A2A" />
    {[0, 1, 2].map((i) => {
      const t = (f + i * 14) % 42;
      return <circle key={i} cx={150 + Math.sin(t / 5) * 12} cy={-10 - t * 3} r={10 + t * 0.6} fill="#C8C8D4" opacity={0.5 * (1 - t / 42)} />;
    })}
  </g>
);

const BulleBarree: React.FC<{ x: number; y: number; k: number; t: string; rot?: number; barre: number }> = ({ x, y, k, t, rot = 0, barre }) => {
  if (k <= 0.01) return null;
  const lw = t.length * 30 + 70;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <rect x={-lw / 2} y={-50} width={lw} height={100} rx={40} fill={CREME} stroke={NOIR} strokeWidth={6} />
      <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#1F2A44">{t}</text>
      {barre > 0 && <path d={`M ${-lw / 2 + 10} 34 L ${-lw / 2 + 10 + (lw - 20) * barre} ${34 - 68 * barre}`} stroke={ROUGE} strokeWidth={14} strokeLinecap="round" />}
    </g>
  );
};

export const Montage: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSauf = w(p, "s10", "sauf");
  const tCig = wf(p, "s10", "cigarette");
  const tCelle = w(p, "s10", "celle");
  const tCad = w(p, "s10", "cadeau");
  const pose = poseAt(f, FPS, [[0, P.bouche], [tSauf, P.tientHaut], [tCelle, P.fier]]);
  const toi: Place = { x: 380, y: 1760, scale: 1.05, facing: 1, pose: withLean(pose, breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, E.gene], [tSauf, { ...E.sournois, look: { x: 1, y: -0.4 } }], [tCig + 2, E.choc], [tCelle, E.fier]]);
  const main = jointWorld(toi, "handFront");
  const cigS = f < tSauf + 2 ? 0 : 1 - lin(f, tCig, tCig + 3);
  const mots = [
    { t: "DERNIER VERRE", x: 300, y: 640, r: -6 },
    { t: "DERNIÈRE PART", x: 760, y: 760, r: 5 },
    { t: "DERNIER MOT", x: 360, y: 880, r: -3 },
  ];
  const per = Math.max(10, tSauf / 3.4);
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 55%">
        <Svg>
          {f < tSauf + 8 && mots.map((m, i) => {
            const t0 = 2 + i * per;
            return <BulleBarree key={i} x={m.x} y={m.y} rot={m.r} k={ressort(f - t0, 280, 12) * lin(f, tSauf + 2, tSauf + 8, 1, 0)} t={m.t} barre={lin(f, t0 + 6, t0 + 12)} />;
          })}
          {f >= tSauf && (
            <g>
              <Fixe f={f - tSauf} x={540} y={620} text="EXPRÈS" size={88} color={VERT} rot={-4} />
              {/* paquet de tabac qui s'efface */}
              <g transform={`translate(790 980) rotate(8) scale(${1 - lin(f, tCig, tCig + 6)})`}>
                <rect x={-80} y={-110} width={160} height={220} rx={12} fill="#E8E2D6" stroke={NOIR} strokeWidth={6} />
                <rect x={-80} y={-40} width={160} height={90} fill="#1A1A1A" />
                <text y={-4} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#FFF">FUMER</text>
                <text y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={26} fill="#FFF">TUE</text>
                <text y={-62} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={32} fill={ROUGE}>TABAC</text>
              </g>
              <Pouf f={f - tCig} x={790} y={980} s={1.8} color="#B8B8C8" />
            </g>
          )}
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 5)} held={cigS > 0 ? <g transform="translate(8 -10)"><Cigarette f={f} s={cigS * 1.1} /></g> : undefined} />
          <Pouf f={f - tCig} x={main.x + 80} y={main.y - 40} s={1.1} color="#B8B8C8" />
          <TamponSvg f={f - tCad} x={640} y={1000} text="CADEAU" color={VERT} size={96} angle={-10} />
          {f >= tCad && <Confettis f={f - tCad} n={50} burst={{ x: 640, y: 1000 }} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Dernière fois n°3 : ta copine ———

const Valise: React.FC<{ rot?: number; s?: number }> = ({ rot = 0, s = 1 }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <path d="M -22 0 L -22 -18 Q -22 -26 -14 -26 L 14 -26 Q 22 -26 22 -18 L 22 0" fill="none" stroke="#2A2A30" strokeWidth={8} />
    <rect x={-80} y={0} width={160} height={190} rx={18} fill="#C8413B" stroke={NOIR} strokeWidth={6} />
    <line x1={-40} y1={6} x2={-40} y2={184} stroke="#A2302C" strokeWidth={8} />
    <line x1={40} y1={6} x2={40} y2={184} stroke="#A2302C" strokeWidth={8} />
    <rect x={-60} y={70} width={60} height={40} rx={6} fill={CREME} transform="rotate(-10 -30 90)" />
    <circle cx={34} cy={130} r={18} fill={JAUNE} />
  </g>
);

// Porte de l'appartement (à droite). ouvre : 0 fermée, 1 ouverte (lumière du palier).
const Porte: React.FC<{ x: number; y: number; ouvre: number }> = ({ x, y, ouvre }) => {
  const lw = 220;
  const lh = 640;
  return (
    <g>
      <rect x={x - 18} y={y - 18} width={lw + 36} height={lh + 18} fill="#2A2026" />
      <rect x={x} y={y} width={lw} height={lh} fill="#FFE2A8" />
      {ouvre > 0 && <rect x={x - 60} y={y + lh - 10} width={lw + 120} height={60} fill="#FFE2A8" opacity={0.25} style={{ filter: "blur(16px)" }} />}
      <g transform={`translate(${x + lw} ${y}) scale(${1 - 0.86 * ouvre} 1)`}>
        <rect x={-lw} y={0} width={lw} height={lh} fill="#6A4A3A" stroke="#3A2A22" strokeWidth={6} />
        <rect x={-lw + 30} y={40} width={lw - 60} height={240} rx={6} fill="none" stroke="#4E362A" strokeWidth={6} />
        <rect x={-lw + 30} y={330} width={lw - 60} height={270} rx={6} fill="none" stroke="#4E362A" strokeWidth={6} />
        <circle cx={-lw + 30} cy={330} r={12} fill={JAUNE} />
      </g>
    </g>
  );
};

const Gribouillis: React.FC<{ f: number; x: number; y: number; k: number }> = ({ f, x, y, k }) => {
  if (k <= 0.01) return null;
  const t = ["#@!", "%&!", "@#?!"][Math.floor(f / 6) % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${Math.sin(f / 3) * 6})`}>
      <path d="M -100 -50 L -60 -80 L -20 -56 L 20 -90 L 50 -60 L 100 -76 L 90 -30 L 110 10 L 70 30 L 80 70 L 30 56 L -10 90 L -40 50 L -100 66 L -80 20 L -116 -10 Z" fill={CREME} stroke={NOIR} strokeWidth={6} strokeLinejoin="round" />
      <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={ROUGE}>{t}</text>
    </g>
  );
};

export const Dispute: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tVal = w(p, "s11", "valise");
  const tR1 = p.s.r1 ?? d;
  const tR1f = p.s.s12 ?? d;
  const t12 = p.s.s12 ?? d;
  const tDer = w(p, "s12", "cest");
  const tRest = wf(p, "s12", "rester");
  const kV = ressort(f - tVal, 280, 12);
  const toi: Place = {
    x: 290, y: 1720, scale: 1.04, facing: 1,
    pose: withLean(poseAt(f, FPS, [[0, P.bras], [t12, P.crie], [tRest + 2, P.surpris]], 220), f >= tDer && f < tRest ? Math.sin(f / 2) * 3 : breathe(f, 0.8)),
  };
  const elle: Place = { x: 740, y: 1720, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.bras], [tVal, P.valise]]), breathe(f + 10, 0.8)) };
  const exprT = exprAt(f, [[0, parle(f, 0, tVal, E.rage, 4)], [tVal, E.rage], [t12, parle(f, tDer, tRest, E.rage, 3)], [tRest + 4, { ...E.choc, fx: { sueur: true } }]]);
  const exprE = exprAt(f, [[0, parle(f, 0, tVal, E.rage, 5)], [tVal, DECIDEE], [tR1, parle(f, tR1, tR1f - 4, DECIDEE, 4)], [t12, { ...DECIDEE, eyes: "rond", look: { x: 0.6, y: 0 } }], [tRest + 6, E.choc]]);
  const tT = jointWorld(toi, "head");
  const tE = jointWorld(elle, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.07} origin="45% 55%" shake={f >= tDer && f < tRest ? 7 : 0}>
        <Salon blur={14} />
        <AbsoluteFill style={{ background: "rgba(40,10,20,0.15)" }} />
        <Svg>
          <Porte x={830} y={920} ouvre={0} />
          <Perso p={elle} look={COPINE} expr={exprE} blink={blinkAt(f, 7)} held={kV > 0.01 ? <g transform={`scale(${kV})`}><Valise /></g> : undefined} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
          {f < tVal && <Gribouillis f={f} x={tT.x + 40} y={tT.y - 220} k={ressort(f - 2, 300, 12)} />}
          {f < tVal && <Gribouillis f={f + 3} x={tE.x - 30} y={tE.y - 240} k={ressort(f - 8, 300, 12)} />}
          {f >= t12 && <Bulle x={560} y={720} k={ressort(f - tDer + 2, 300, 12)} lignes={["« C'EST LA DERNIÈRE FOIS", "QUE JE TE DEMANDE", "DE RESTER ! »"]} size={50} qx={-220} qy={240} rot={-2} />}
          <TamponSvg f={f - tRest} x={560} y={1040} text="DERNIÈRE FOIS" size={70} angle={-10} />
        </Svg>
      </Camera>
      <Flash f={f - tRest} dur={5} color="#FF4A4A" />
    </AbsoluteFill>
  );
};

// Fermeture éclair et cadenas sur la bouche (repère de la tête).
const Fermeture: React.FC<{ k: number }> = ({ k }) => {
  if (k <= 0.01) return null;
  const x0 = -R * 0.12;
  const x1 = R * 0.56;
  const y = R * 0.42;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <line x1={x0} y1={y} x2={x0 + (x1 - x0) * k} y2={y} stroke="#C9CEDC" strokeWidth={R * 0.07} strokeLinecap="round" />
      {Array.from({ length: 8 }).map((_, i) => {
        const x = x0 + ((x1 - x0) * i) / 7;
        return x <= x0 + (x1 - x0) * k ? <line key={i} x1={x} y1={y - R * 0.07} x2={x} y2={y + R * 0.07} stroke="#C9CEDC" strokeWidth={R * 0.04} /> : null;
      })}
      {k > 0.95 && (
        <g transform={`translate(${x1 + R * 0.05} ${y + R * 0.12})`}>
          <path d={`M ${-R * 0.08} 0 L ${-R * 0.08} ${-R * 0.1} A ${R * 0.08} ${R * 0.08} 0 0 1 ${R * 0.08} ${-R * 0.1} L ${R * 0.08} 0`} fill="none" stroke={JAUNE} strokeWidth={R * 0.04} />
          <rect x={-R * 0.13} y={0} width={R * 0.26} height={R * 0.2} rx={R * 0.03} fill={JAUNE} stroke={NOIR} strokeWidth={R * 0.02} />
        </g>
      )}
    </g>
  );
};

export const Twist: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tTu = w(p, "s13", "tu");
  const tReste = w(p, "s13", "reste");
  const tBouche = w(p, "s13", "bouche");
  const tRef = w(p, "s13", "refuse");
  if (f < tTu) {
    const ouvre = lin(f, 2, 14);
    const elle: Place = { x: interpolate(f, [0, tTu], [740, 860], clamp), y: 1720, scale: 1.0, facing: 1, pose: walkPose(f, 0.3) };
    const toi: Place = { x: 290, y: 1720, scale: 1.04, facing: 1, pose: withLean(P.surpris, breathe(f, 0.8)) };
    return (
      <AbsoluteFill>
        <Camera f={f} d={tTu} from={1.07} to={1.1} origin="45% 55%">
          <Salon blur={14} />
          <AbsoluteFill style={{ background: "rgba(10,10,30,0.25)" }} />
          <Svg>
            <Porte x={830} y={920} ouvre={ouvre} />
            <Perso p={elle} look={COPINE} expr={DECIDEE} blink={0} held={<Valise />} />
            <Perso p={toi} look={TOI} expr={{ ...E.inquiet, fx: { sueur: true } }} blink={blinkAt(f, 2)} />
            <Pop f={f - 4} x={900} y={860} text="CLIC" color={CREME} size={70} dur={20} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const g = f - tTu;
  const toi: Place = { x: 470, y: 1080 + 526 * 2.3, scale: 2.3, facing: 1, pose: { ...P.debout, head: Math.sin(f / 2) * (f >= tRef ? 3 : 0) } };
  const kZ = lin(f, tRef - 2, tRef + 8);
  const expr = exprAt(f, [[tTu, { ...E.panique, mouth: "ovale" }], [tReste, parle(f, tReste, tBouche, { ...E.panique, mouth: "ovale" }, 3)], [tBouche, BOUCHE_BLOQUEE]]);
  const h = jointWorld(toi, "head");
  // les lettres de « RESTE » s'effritent
  const lettres = ["R", "E", "S", "T", "E"];
  const kR = ressort(f - tReste + 2, 300, 12);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: "scale(1.3)", transformOrigin: "45% 52%" }}>
        <Salon blur={26} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(10,10,24,0.35)" }} />
      <Camera f={g} d={d - tTu} from={1} to={1.08} origin="45% 45%" shake={f >= tRef ? 6 : 0}>
        <Svg>
          <Perso p={toi} look={TOI} expr={expr} blink={0} tete={<Fermeture k={kZ} />} />
          {kR > 0.01 && (
            <g transform={`translate(${h.x + 150} ${h.y - 330}) scale(${kR})`}>
              <rect x={-250} y={-80} width={500} height={160} rx={60} fill={CREME} stroke={NOIR} strokeWidth={7} opacity={1 - lin(f, tBouche, tBouche + 10)} />
              {lettres.map((l, i) => {
                const chute = Math.max(0, f - tBouche - i * 2);
                const vis = f < tBouche + 2 ? (i < 3 ? 1 : lin(f, tReste + 6 + i * 2, tReste + 8 + i * 2)) : 1;
                return (
                  <text key={i} x={-170 + i * 85} y={36 + chute * chute * 0.8} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#1F2A44"
                    opacity={vis * lin(chute, 10, 22, 1, 0)} transform={`rotate(${chute * (i % 2 ? 4 : -4)} ${-170 + i * 85} ${36 + chute * chute * 0.8})`}>{l}</text>
                );
              })}
            </g>
          )}
          <TamponSvg f={f - tRef - 4} x={540} y={760} text="BLOQUÉ" size={86} angle={8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— L'idée : la cigarette ———

const Ampoule: React.FC<{ x: number; y: number; k: number; f: number }> = ({ x, y, k, f }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={120} fill={JAUNE} opacity={0.25 + 0.1 * Math.sin(f / 3)} style={{ filter: "blur(20px)" }} />
      <circle cy={-10} r={58} fill="#FFE27A" stroke={NOIR} strokeWidth={7} />
      <rect x={-28} y={40} width={56} height={40} rx={8} fill="#9A9AA8" stroke={NOIR} strokeWidth={6} />
      <path d="M -18 -10 Q 0 20 18 -10" fill="none" stroke="#C88A1A" strokeWidth={6} />
      {[0, 1, 2, 3, 4].map((i) => {
        const a = -Math.PI / 2 + (i - 2) * 0.55;
        return <line key={i} x1={Math.cos(a) * 80} y1={Math.sin(a) * 80 - 10} x2={Math.cos(a) * 110} y2={Math.sin(a) * 110 - 10} stroke={JAUNE} strokeWidth={9} strokeLinecap="round" />;
      })}
    </g>
  );
};

export const Idee: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tCig = w(p, "s14", "cigarette");
  const tSeule = w(p, "s14", "seule");
  const toi: Place = { x: 330, y: 1760, scale: 1.05, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.menton], [tSeule, P.fier]]), breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, { ...E.concentre, look: { x: 0.8, y: -0.8 } }], [tSeule, { ...E.sournois, fx: { joues: true } }]]);
  const kP = ressort(f - 2, 240, 12);
  const h = jointWorld(toi, "head");
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 55%">
        <Svg>
          {kP > 0.01 && (
            <g transform={`translate(700 820) scale(${kP})`}>
              <circle cx={-250} cy={250} r={18} fill={CREME} />
              <circle cx={-210} cy={200} r={28} fill={CREME} />
              <path d="M -230 -40 Q -260 -150 -150 -170 Q -100 -250 0 -210 Q 100 -260 170 -180 Q 270 -170 250 -60 Q 300 30 220 90 Q 200 180 90 160 Q 0 220 -90 160 Q -200 180 -220 90 Q -300 20 -230 -40 Z" fill={CREME} stroke={NOIR} strokeWidth={7} />
              <g transform="translate(-40 -20) scale(1.5)"><Cigarette f={f} /></g>
              <TamponSvg f={f - tCig} x={0} y={80} text="CADEAU" color={VERT} size={60} angle={-8} />
            </g>
          )}
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 3)} />
          <Ampoule x={h.x - 20} y={h.y - 260} k={ressort(f - tSeule, 260, 10)} f={f} />
          <Fixe f={f - tSeule - 4} x={760} y={1260} text="RETOURNE-LA" size={66} color={JAUNE} rot={-5} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— La phrase ———

export const Phrase: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tDer = w(p, "s15", "derniere");
  const tPars = wf(p, "s15", "pars");
  const toi: Place = { x: 300, y: 1720, scale: 1.04, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tDer - 6, P.tendre]]), breathe(f, 0.6)) };
  const seRetourne = f >= tPars + 4;
  const elle: Place = { x: 880, y: 1720, scale: 1.0, facing: seRetourne ? -1 : 1, pose: withLean(P.valise, breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, { ...E.concentre, fx: { sueur: true } }], [tDer, parle(f, tDer, tPars, { ...E.concentre, browTilt: 8 }, 4)], [tPars + 2, { ...E.inquiet, mouth: "trait" }]]);
  const exprE = exprAt(f, [[0, DECIDEE], [tPars + 4, E.ebahi]]);
  const bouche = jointWorld(toi, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.06} to={1.12} origin="55% 55%">
        <Salon blur={14} />
        <AbsoluteFill style={{ background: "rgba(10,10,30,0.25)" }} />
        <Svg>
          <Porte x={830} y={920} ouvre={1} />
          <Perso p={elle} look={COPINE} expr={exprE} blink={0} held={<Valise />} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
          {f >= tDer && f < tPars + 20 && [0, 1, 2].map((i) => {
            const t = (f - tDer + i * 9) % 27;
            const x = bouche.x + 90 + t * 18;
            return <path key={i} d={`M ${x} ${bouche.y - 40 - t} A 70 70 0 0 1 ${x} ${bouche.y + 60 + t}`} fill="none" stroke={JAUNE} strokeWidth={9} strokeLinecap="round" opacity={lin(t, 18, 27, 1, 0)} />;
          })}
          <TamponSvg f={f - tPars} x={560} y={900} text="POUR TOUJOURS" color={VERT} size={66} angle={-8} />
        </Svg>
      </Camera>
      <Flash f={f - tPars} dur={6} color="#FFF4C8" />
    </AbsoluteFill>
  );
};

// ——— Elle lâche sa valise, et elle sourit ———

export const Sourit: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tL = w(p, "s16", "lache");
  const tS = w(p, "s16", "sourit");
  const chute = Math.max(0, f - tL - 2);
  const elle: Place = { x: 660, y: 1880, scale: 1.4, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.valise], [tL, P.valiseLache], [tS + 4, P.calin]]), breathe(f, 0.6)) };
  const toi: Place = { x: 170, y: 1880, scale: 1.4, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.tendre], [tS + 4, P.calin]]), breathe(f + 10, 0.6)) };
  const exprE = exprAt(f, [[0, { ...E.ebahi, fx: {} }], [tS - 2, AMOUREUSE]]);
  const exprT = exprAt(f, [[0, { ...E.inquiet, fx: { sueur: true } }], [tS + 2, JOIE_LARMES]]);
  const main = jointWorld(elle, "handFront");
  const sol = 1880;
  const vy = Math.min(sol - 200, main.y + chute * chute * 2.2);
  const posee = vy >= sol - 200;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 50%" shake={f >= tL + 8 && f < tL + 14 ? 8 : 0}>
        <AbsoluteFill style={{ transform: "scale(1.15)", transformOrigin: "60% 60%" }}>
          <Salon blur={20} />
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "rgba(40,20,30,0.15)" }} />
        <Svg>
          <Perso p={toi} look={TOI} expr={exprT} blink={0} />
          <Perso p={elle} look={COPINE} expr={exprE} blink={blinkAt(f, 4)} held={f < tL + 2 ? <Valise /> : undefined} />
          {f >= tL + 2 && <g transform={`translate(${main.x} ${vy}) rotate(${posee ? 6 : chute * 0.6})`}><Valise s={1.4} /></g>}
          <Pop f={f - tL - 10} x={main.x + 40} y={1500} text="BOUM" color={CREME} size={80} dur={20} rot={-6} />
          {f >= tS && Array.from({ length: 7 }).map((_, i) => {
            const t = f - tS - i * 4;
            if (t < 0) return null;
            return <Coeur key={i} x={420 + Math.sin(t / 8 + i) * 60 + (i - 3) * 40} y={1100 - t * 6} k={ressort(t, 260, 10) * lin(t, 40, 60, 1, 0)} s={0.4 + (i % 3) * 0.1} />;
          })}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Fin : pour fêter ça… (même cadrage que l'ouverture) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tArr = Math.max(20, Math.round(d * 0.45));
  const xT = interpolate(f, [0, tArr], [-120, OUV_TOI.x], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 2) });
  const marche = f < tArr;
  const pose = marche ? walkPose(f, 0.36) : poseAt(f - tArr, FPS, [[0, P.debout], [6, P.mange]], 200);
  const toi: Place = { ...OUV_TOI, x: xT, facing: 1, pose };
  const xE = interpolate(f, [0, d], [80, 1300], clamp);
  const elle: Place = { x: xE, y: 1720, scale: 1.1, facing: 1, pose: walkPose(f + 7, 0.36) };
  const kK = ressort(f - tArr + 4, 260, 12);
  const expr = marche ? AMOUREUSE : exprAt(f - tArr, [[0, E.joie], [6, MANGE]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.06} to={1} origin="40% 55%">
        <Rue moment="nuit" blur={12} />
        <AbsoluteFill style={{ background: "rgba(10,10,24,0.15)" }} />
        <Svg>
          <Devanture {...DEV} rideau={0} neon={1} f={f} />
          <Perso p={elle} look={COPINE} expr={AMOUREUSE} blink={blinkAt(f, 5)} />
          <Perso p={toi} look={TOI} expr={expr} blink={0} held={kK > 0.01 ? <Kebab s={kK} rot={-24} /> : undefined} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};
