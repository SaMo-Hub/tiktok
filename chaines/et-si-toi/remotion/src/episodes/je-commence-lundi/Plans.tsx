import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Chambre } from "../../decor/Chambre";
import { Cuisine } from "../../decor/Cuisine";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS } from "../../theme";
import { Camera, Flash, FondNuit, Rembobinage, Tampon } from "../../ui/Habillage";
import { Assombrir, Parole, Svg } from "../../ui/Outils";
import { dimanches, T } from "./temps";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène, o = frame globale du début du plan.
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const lin = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], clamp);
const sortie = (x: number) => 1 - Math.pow(1 - x, 3);
const mot = (p: PlanProps, id: string, i: number) => {
  const l = p.m[id];
  if (l && l.length) return l[Math.min(i, l.length - 1)];
  return p.s[id] ?? 0;
};

const PECHE = C.liserePeche;
const JAUNE = C.jaune;
const ROUGE = C.moins;
const VERT = C.plus;
const CYAN = C.cyan;
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const R = BONES.headR;
const SOL = 1600;
const ASSISE = SOL - 140;
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118;

type Look = { outfit: Outfit; rims: Rim[]; cheveux?: Cheveux; tete?: React.ReactNode };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];
const RIM_TEL: Rim[] = [{ dx: -10, dy: -10, color: "#8FC4F5" }];

// ——— Accessoires de tête (repère de la tête, visage vers +x) ———

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#C9CEDC" strokeWidth={R * 0.06}>
    <circle cx={-R * 0.12} cy={-R * 0.02} r={R * 0.22} />
    <circle cx={R * 0.52} cy={-R * 0.02} r={R * 0.22} />
    <path d={`M ${R * 0.1} ${-R * 0.04} L ${R * 0.3} ${-R * 0.04}`} />
  </g>
);
const Moustache: React.FC = () => (
  <path d={`M ${R * 0.0} ${R * 0.38} Q ${R * 0.3} ${R * 0.22} ${R * 0.62} ${R * 0.36} Q ${R * 0.34} ${R * 0.44} ${R * 0.0} ${R * 0.38} Z`} fill="#4A3428" />
);
const Calvitie: React.FC = () => (
  <path d={`M ${-R * 0.98} ${-R * 0.1} A ${R} ${R} 0 0 1 ${-R * 0.2} ${-R * 0.98} Q ${-R * 0.5} ${-R * 0.6} ${-R * 0.98} ${-R * 0.1} Z`} fill="#6A6A72" />
);
// Bonnet de nuit qui retombe derrière la tête.
const Bonnet: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.95} ${-R * 0.32} Q ${-R * 0.3} ${-R * 1.7} ${-R * 1.65} ${-R * 1.15} Q ${-R * 0.6} ${-R * 1.05} ${R * 0.8} ${-R * 0.6} Q ${0} ${-R * 1.05} ${-R * 0.95} ${-R * 0.32} Z`} fill="#E7A3B8" />
    <path d={`M ${-R * 0.95} ${-R * 0.32} Q ${-R * 0.1} ${-R * 0.95} ${R * 0.8} ${-R * 0.6}`} stroke="#F6E6EC" strokeWidth={R * 0.16} fill="none" strokeLinecap="round" />
    <circle cx={-R * 1.65} cy={-R * 1.15} r={R * 0.2} fill="#F6E6EC" />
  </g>
);
// Bandeau de sport rouge sur le front.
const BandeauSport: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.92} ${-R * 0.42} Q ${0} ${-R * 0.9} ${R * 0.86} ${-R * 0.52}`} stroke="#E8434B" strokeWidth={R * 0.24} fill="none" strokeLinecap="round" />
    <path d={`M ${-R * 0.92} ${-R * 0.42} l ${-R * 0.4} ${R * 0.18} M ${-R * 0.92} ${-R * 0.42} l ${-R * 0.34} ${-R * 0.14}`} stroke="#E8434B" strokeWidth={R * 0.14} strokeLinecap="round" />
  </g>
);

const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const TOI_PYJ: Look = { outfit: "pyjama", rims: RIM_TOI };
const TOI_SPORT: Look = { outfit: "sweat", rims: RIM_TOI, tete: <BandeauSport /> };
const PATRON: Look = { outfit: "costume", rims: RIM_FROID, tete: <><Calvitie /><Lunettes /></> };
const PATRON_PYJ: Look = { outfit: "pyjamaRose", rims: [{ dx: -10, dy: -8, color: "#FFE2A8" }], tete: <><Lunettes /><Bonnet /></> };
const MAMIE: Look = { outfit: "gilet", rims: RIM_FROID, cheveux: { couleur: "#CFCFD6", style: "chignon" }, tete: <Lunettes /> };
const TONTON: Look = { outfit: "chemise", rims: RIM_FROID, tete: <Moustache /> };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; rims?: Rim[]; shadow?: boolean; tete?: React.ReactNode }> = ({
  p, look, expr, blink = 0, held, rims, shadow, tete,
}) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={rims ?? look.rims}
    cheveux={look.cheveux} held={held} tete={tete ?? look.tete} shadow={shadow} />
);
const assis = (x: number, scale: number, facing: 1 | -1, pose: Pose, siege = ASSISE - 10): Place => ({ x, y: siege + H0 * scale, scale, facing, pose });
const audessus = (p: Place, marge = 60) => {
  const h = jointWorld(p, "head");
  return { x: h.x, y: h.y - (R + marge) * p.scale };
};

const P = {
  debout: POSES.debout,
  surpris: POSES.surpris,
  assis: POSES.assis,
  affale: { ...POSES.assis, lean: -22, head: -6, armBack: [40, 30], armFront: [30, 60] },
  affaleJoie: { ...POSES.assis, lean: -26, head: -10, armBack: [150, 20], armFront: [160, 10] },
  mange: { ...POSES.assis, lean: -8, head: 0, armBack: [20, 50], armFront: [40, 110] },
  serment: { ...POSES.debout, lean: -2, head: -4, armBack: [-14, 8], armFront: [95, 75] },
  serment2: { ...POSES.debout, lean: -4, head: -8, armBack: [40, 100], armFront: [100, 80] },
  brandit: { ...POSES.debout, lean: -4, head: -10, armBack: [-14, 8], armFront: [150, 20] },
  regarde: { ...POSES.debout, lean: 2, head: -14, armBack: [-14, 8], armFront: [130, 30] },
  baisse: { ...POSES.debout, lean: 0, head: 4, armBack: [-14, 8], armFront: [20, 20] },
  tel: { ...POSES.debout, head: 14, armBack: [-14, 8], armFront: [36, 98] },
  joie: { ...POSES.debout, lean: -6, head: -10, armBack: [-150, 20], armFront: [150, 20] },
  pleure: { ...POSES.debout, lean: 12, head: 16, armBack: [40, 150], armFront: [46, 150] },
  gene: { ...POSES.debout, lean: 4, head: 10, armBack: [-20, 120], armFront: [30, 130] },
  rire: { ...POSES.debout, lean: 12, head: 10, armBack: [20, 100], armFront: [30, 100] },
  fier: { ...POSES.debout, lean: -4, head: -8, armBack: [40, 100], armFront: [70, 40] },
  mainsHanches: { ...POSES.debout, lean: -2, head: -4, armBack: [30, -110], armFront: [30, -110] },
  poing: { ...POSES.debout, lean: -2, head: -6, armBack: [30, -110], armFront: [160, 20] },
  tampon: { ...POSES.debout, lean: 6, head: 6, armBack: [-14, 8], armFront: [70, 50] },
  tamponBas: { ...POSES.debout, lean: 10, head: 10, armBack: [-14, 8], armFront: [80, -10] },
  balai: { ...POSES.debout, lean: 10, head: 6, armBack: [40, 40], armFront: [50, 30] },
  stylo: { ...POSES.debout, lean: 8, head: 14, armBack: [-14, 8], armFront: [70, 40] },
  fourchette: { ...POSES.debout, lean: 2, head: 4, armBack: [30, 70], armFront: [40, 110] },
  assisTable: { ...POSES.assis, lean: 0, head: 0, armBack: [30, 70], armFront: [40, 70] },
  assisParle: { ...POSES.assis, lean: 4, head: -4, armBack: [30, 70], armFront: [80, 40] },
  assisRage: { ...POSES.assis, lean: 8, head: 4, armBack: [30, 100], armFront: [40, 110] },
  assisRespire: { ...POSES.assis, lean: -6, head: -10, armBack: [20, 50], armFront: [24, 50] },
  assisMain: { ...POSES.assis, lean: -2, head: -4, armBack: [20, 50], armFront: [95, 75] },
  plateau: { ...POSES.debout, lean: 0, head: 4, armBack: [60, 30], armFront: [60, 30] },
  tend: { ...POSES.debout, lean: 4, head: 4, armBack: [-14, 8], armFront: [80, 6] },
  avachi: { ...POSES.debout, lean: 14, head: 16, armBack: [10, 10], armFront: [14, 10] },
} satisfies Record<string, Pose>;

const E = EXPRESSIONS;
const ENNUI: Expression = { eyes: "demi", lid: 0.62, eyeTilt: 0, browY: 0.02, browTilt: 0, mouth: "trait", look: { x: 0.5, y: -0.4 } };
const ENDORMI: Expression = { eyes: "demi", lid: 0.8, eyeTilt: 0, browY: 0.04, browTilt: -4, mouth: "trait" };
const YEUX_FERMES: Expression = { eyes: "arc", browY: 0.0, browTilt: -6, mouth: "trait" };
const DETERMINE: Expression = { eyes: "demi", lid: 0.32, eyeTilt: 16, browY: 0.06, browTilt: 28, mouth: "dents" };
const EFFORT: Expression = { eyes: "demi", lid: 0.35, eyeTilt: 12, browY: 0.04, browTilt: 22, mouth: "dents", fx: { sueur: true } };
const RAVI: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "cri", fx: { joues: true } };

const parle = (f: number, a: number, b: number, e: Expression): Expression =>
  f >= a && f < b && Math.floor((f - a) / 3) % 2 === 0 ? { ...e, mouth: e.mouth === "dents" ? "cri" : "ovale" } : e;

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

const Fleche: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; color?: string }> = ({ x1, y1, x2, y2, k, color = JAUNE }) => {
  if (k <= 0.01) return null;
  const xe = x1 + (x2 - x1) * k;
  const ye = y1 + (y2 - y1) * k;
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <g>
      <line x1={x1} y1={y1} x2={xe} y2={ye} stroke={color} strokeWidth={16} strokeLinecap="round" strokeDasharray="2 34" />
      <path transform={`translate(${xe} ${ye}) rotate(${a})`} d="M 0 0 L -40 -26 L -40 26 Z" fill={color} />
    </g>
  );
};

// « Zzz » qui montent (f = frames depuis le début).
const Zzz: React.FC<{ f: number; x: number; y: number; s?: number; color?: string }> = ({ f, x, y, s = 1, color = "#CFDDF2" }) => {
  if (f < 0) return null;
  return (
    <g opacity={lin(f, 0, 6)}>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 12) % 36) / 36;
        return (
          <text key={i} x={x + t * 40 * s + i * 14 * s} y={y - t * 90 * s} fontFamily={FONT} fontWeight={900} fontSize={(30 + i * 10) * s} fill={color}
            opacity={Math.sin(t * Math.PI)}>z</text>
        );
      })}
    </g>
  );
};

// Bulle « JE COMMENCE LUNDI. » au-dessus du héros (coordonnées écran).
const Phrase: React.FC<{ f: number; x: number; y: number; size?: number }> = ({ f, x, y, size = 58 }) => (
  <Parole f={f} x={Math.min(700, Math.max(390, x))} y={y} text="« JE COMMENCE LUNDI. »" size={size} />
);

// ——— L'éphéméride ———

type Page = { jour: string; num?: string; sous?: string; couleur?: string; contenu?: (w: number, h: number) => React.ReactNode };

const PageEph: React.FC<{ w: number; h: number; page: Page }> = ({ w, h, page }) => {
  const hh = h * 0.24;
  const c = page.couleur ?? ROUGE;
  const rx = w * 0.05;
  const fsJ = Math.min(hh * 0.5, (w * 0.86) / (page.jour.length * 0.64));
  return (
    <g>
      <rect width={w} height={h} rx={rx} fill={CREME} />
      <path d={`M 0 ${hh} L 0 ${rx} Q 0 0 ${rx} 0 L ${w - rx} 0 Q ${w} 0 ${w} ${rx} L ${w} ${hh} Z`} fill={c} />
      <text x={w / 2} y={hh * 0.5 + fsJ * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fsJ} fill="#FFFFFF" letterSpacing={2}>{page.jour}</text>
      {page.num && (
        <text x={w / 2} y={hh + (h - hh) * 0.66} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={(h - hh) * 0.6} fill={NOIR}>{page.num}</text>
      )}
      {page.sous && (
        <text x={w / 2} y={h - (h - hh) * 0.09} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={(h - hh) * 0.12} fill="#8A7F70" letterSpacing={3}>{page.sous}</text>
      )}
      {page.contenu?.(w, h)}
    </g>
  );
};

// x, y = coin haut gauche. vole : page arrachée (k de 0 à 1 ; avant 0 elle est encore posée dessus).
const Eph: React.FC<{ x: number; y: number; w: number; h: number; page: Page; vole?: { page: Page; k: number }[]; rot?: number }> = ({ x, y, w, h, page, vole = [], rot = 0 }) => {
  const posees = vole.filter((v) => v.k <= 0);
  const top = posees.length ? posees[0].page : page;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot} ${w / 2} 0)`}>
      <rect x={14} y={22} width={w} height={h} rx={w * 0.05} fill="#000" opacity={0.35} />
      <rect x={6} y={10} width={w} height={h} rx={w * 0.05} fill="#CFC5B2" />
      <rect x={3} y={5} width={w} height={h} rx={w * 0.05} fill="#E2D9C6" />
      <PageEph w={w} h={h} page={top} />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={w * 0.1 + i * ((w * 0.8) / 6) - w * 0.018} y={-w * 0.05} width={w * 0.036} height={w * 0.1} rx={w * 0.018} fill="#9EA4B0" stroke="#5A5E68" strokeWidth={2} />
      ))}
      {vole.map((v, i) => {
        if (v.k <= 0 || v.k >= 1) return null;
        const k = sortie(v.k);
        return (
          <g key={i} transform={`translate(${k * w * 1.3} ${-k * h * 0.7 + k * k * h * 0.9}) rotate(${k * 70} ${w} 0)`} opacity={1 - k * 0.6}>
            <PageEph w={w} h={h} page={v.page} />
          </g>
        );
      })}
    </g>
  );
};

const DIM = (num?: string, sous?: string): Page => ({ jour: "DIMANCHE", num, sous });
const LUN = (num?: string, sous?: string): Page => ({ jour: "LUNDI", num, sous, couleur: "#2F8F5B" });

// Pages arrachées par terre.
const PagesSol: React.FC<{ n: number; y: number; x0?: number; x1?: number }> = ({ n, y, x0 = 40, x1 = 1040 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = x0 + random(`px${i}`) * (x1 - x0);
      const yy = y + random(`py${i}`) * 70;
      const a = (random(`pa${i}`) - 0.5) * 70;
      return (
        <g key={i} transform={`translate(${x} ${yy}) rotate(${a})`}>
          <rect x={-34} y={-40} width={68} height={80} rx={5} fill="#E8DFCC" />
          <rect x={-34} y={-40} width={68} height={20} rx={5} fill={ROUGE} />
        </g>
      );
    })}
  </g>
);

// ——— Objets ———

// Grand téléphone (infographie) ; contenu dans le repère de l'écran (w × h).
const GrandTel: React.FC<{ x: number; y: number; w: number; h: number; rot?: number; k?: number; children: React.ReactNode; id: string }> = ({ x, y, w, h, rot = 0, k = 1, children, id }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      <rect x={-w / 2 - 22 + 12} y={-h / 2 - 40 + 18} width={w + 44} height={h + 80} rx={56} fill="#000" opacity={0.35} />
      <rect x={-w / 2 - 22} y={-h / 2 - 40} width={w + 44} height={h + 80} rx={56} fill="#1E2230" stroke="#9BA3B5" strokeWidth={6} />
      <clipPath id={`gt-${id}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={20} /></clipPath>
      <g clipPath={`url(#gt-${id})`}><g transform={`translate(${-w / 2} ${-h / 2})`}>{children}</g></g>
      <rect x={-50} y={-h / 2 - 26} width={100} height={12} rx={6} fill="#0E0F14" />
    </g>
  );
};

// Écran verrouillé : heure + jour (le jour peut basculer).
const Verrou: React.FC<{ w: number; h: number; f: number; heure: string; jour: string; bascule?: { t: number; jour: string; couleur: string }; notif?: { t: number; texte: string }; sonne?: boolean }> = ({
  w, h, f, heure, jour, bascule, notif, sonne,
}) => {
  const b = bascule && f >= bascule.t;
  const tremble = b && f < (bascule?.t ?? 0) + 10 ? (random(`vb${f}`) - 0.5) * 14 : 0;
  return (
    <g>
      <defs>
        <linearGradient id="fondVerrou" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2B3A6E" />
          <stop offset="1" stopColor="#5A3E7A" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="url(#fondVerrou)" />
      <text x={w / 2} y={h * 0.27} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={w * 0.3} fill="#FFFFFF">{heure}</text>
      <g transform={`translate(${tremble} 0)`}>
        {!b && <text x={w / 2} y={h * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={w * 0.12} fill="#E8EAF6" letterSpacing={3}>{jour}</text>}
        {b && bascule && (
          <g transform={`translate(${w / 2} ${h * 0.36}) scale(${0.6 + 0.4 * ressort(f - bascule.t, 300, 10)})`}>
            <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={w * 0.14} fill={bascule.couleur} stroke={NOIR} strokeWidth={6} paintOrder="stroke fill" letterSpacing={2}>{bascule.jour}</text>
          </g>
        )}
      </g>
      {notif && f >= notif.t && (
        <g transform={`translate(0 ${(1 - ressort(f - notif.t, 260, 14)) * -60})`} opacity={lin(f, notif.t, notif.t + 6)}>
          <rect x={w * 0.06} y={h * 0.46} width={w * 0.88} height={h * 0.13} rx={24} fill="#FFFFFF" opacity={0.92} />
          <text x={w * 0.12} y={h * 0.515} fontFamily={FONT} fontWeight={900} fontSize={w * 0.06} fill={NOIR}>RÉVEIL</text>
          <text x={w * 0.12} y={h * 0.565} fontFamily={FONT} fontWeight={800} fontSize={w * 0.055} fill="#4A4E5C">{notif.texte}</text>
        </g>
      )}
      {sonne && (
        <g transform={`translate(${w / 2} ${h * 0.68})`}>
          {[0, 1, 2].map((i) => {
            const t = ((f + i * 6) % 18) / 18;
            return <circle key={i} r={60 + t * 120} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={1 - t} />;
          })}
          <circle r={64} fill={ROUGE} />
          <path d="M -26 14 Q -26 -30 0 -32 Q 26 -30 26 14 L 34 22 L -34 22 Z" fill="#FFFFFF" />
          <circle cx={0} cy={32} r={8} fill="#FFFFFF" />
        </g>
      )}
      <rect x={w * 0.35} y={h - 30} width={w * 0.3} height={8} rx={4} fill="#FFFFFF" opacity={0.7} />
    </g>
  );
};

// Objets tenus (repère de la main avant).
const Part: React.FC<{ croque?: boolean }> = ({ croque }) => (
  <g transform="rotate(-30)">
    <path d="M 0 6 L 26 -92 Q 0 -104 -26 -92 Z" fill="#F2C14E" />
    <path d="M -28 -90 Q 0 -108 28 -90" stroke="#C98A3A" strokeWidth={14} fill="none" strokeLinecap="round" />
    <circle cx={-4} cy={-60} r={8} fill="#C8413B" />
    <circle cx={8} cy={-36} r={7} fill="#C8413B" />
    {croque && <circle cx={0} cy={-100} r={16} fill="#0B0B10" />}
  </g>
);
const Basket: React.FC<{ s?: number; brille?: number }> = ({ s = 1, brille = 0 }) => (
  <g transform={`scale(${s}) translate(-10 -30)`}>
    {brille > 0 && [0, 1, 2, 3].map((i) => {
      const a = (i / 4) * Math.PI * 2 + brille * 0.1;
      return <path key={i} transform={`translate(${Math.cos(a) * 90} ${Math.sin(a) * 60 - 20})`} d="M 0 -14 L 4 -4 L 14 0 L 4 4 L 0 14 L -4 4 L -14 0 L -4 -4 Z" fill="#FFF4C8" />;
    })}
    <path d="M -62 0 L -62 -40 Q -50 -58 -20 -50 L 10 -26 Q 64 -24 70 -4 L 70 6 L -62 6 Z" fill="#F4F4F8" stroke="#9BA3B5" strokeWidth={3} />
    <rect x={-66} y={4} width={140} height={16} rx={7} fill="#E8434B" />
    <path d="M -40 -12 L 10 -30 M -30 -2 L 30 -16" stroke="#306CD8" strokeWidth={8} strokeLinecap="round" />
    <path d="M -10 -44 l 8 10 m 6 -14 l 8 10" stroke="#9BA3B5" strokeWidth={4} />
  </g>
);
const Sac: React.FC = () => (
  <g>
    <path d="M -16 0 Q 0 -30 16 0" stroke="#C9B48A" strokeWidth={6} fill="none" />
    <path d="M -40 0 L 40 0 L 34 110 L -34 110 Z" fill="#D8C49A" />
    <path d="M -40 0 L 40 0 L 34 110 L -34 110 Z" fill="none" stroke="#A8946A" strokeWidth={4} />
  </g>
);
const TamponMain: React.FC = () => (
  <g>
    <rect x={-12} y={-50} width={24} height={40} rx={10} fill="#8E6A4E" />
    <rect x={-34} y={-12} width={68} height={22} rx={5} fill="#3A3E4C" />
    <rect x={-30} y={10} width={60} height={8} fill={ROUGE} />
  </g>
);
const Fourchette: React.FC = () => (
  <g transform="rotate(-30)" stroke="#C9CEDC" strokeWidth={7} strokeLinecap="round" fill="none">
    <line x1={0} y1={10} x2={0} y2={-70} />
    <path d="M -12 -70 L -12 -96 M 0 -70 L 0 -98 M 12 -70 L 12 -96 M -12 -70 L 12 -70" />
  </g>
);
const BalaiMain: React.FC = () => (
  <g>
    <line x1={-30} y1={-80} x2={70} y2={250} stroke="#B08A5A" strokeWidth={14} strokeLinecap="round" />
    <path d="M 40 240 L 110 240 L 130 300 L 30 300 Z" fill="#E2C46A" />
  </g>
);
const Stylo: React.FC = () => <line x1={0} y1={0} x2={30} y2={-60} stroke={JAUNE} strokeWidth={10} strokeLinecap="round" />;
const Gigot: React.FC = () => (
  <g transform="translate(40 -10)">
    <ellipse cx={0} cy={0} rx={120} ry={22} fill="#E9E2D2" />
    <path d="M -70 -10 Q -60 -70 10 -64 Q 60 -60 70 -14 Z" fill="#9A5A36" />
    <rect x={56} y={-46} width={50} height={14} rx={7} fill="#F4ECDB" transform="rotate(-20 56 -46)" />
  </g>
);

// ——— Canapé (vu de face, cadré bas) ———

const Canape: React.FC<{ x0?: number; x1?: number; avant?: boolean }> = ({ x0 = 130, x1 = 700, avant }) =>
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

// Le salon de l'ouverture et de la fin (même cadrage, pour la boucle).
const SalonCanape: React.FC<{ f: number; page: Page; vole?: { page: Page; k: number }[]; expr: Expression; pose: Pose; sol?: number; children?: React.ReactNode }> = ({
  f, page, vole, expr, pose, sol = 26, children,
}) => {
  const toi = assis(400, 0.95, 1, withLean(pose, breathe(f, 0.8)));
  return (
    <>
      <Salon blur={16} />
      <Svg>
        <Eph x={700} y={560} w={290} h={340} page={page} vole={vole} />
        <Canape />
        <Perso p={toi} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 1)} shadow={false} />
        <Canape avant />
        <PagesSol n={sol} y={1590} />
        {children}
      </Svg>
    </>
  );
};

// ——— s01 — ouverture : cinquantième dimanche ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const faute = mot(p, "s01b", 3);
  const cinquante = mot(p, "s01", 3);
  const kTear = lin(f, 3, 19);
  const expr = exprAt(f, [[0, ENNUI], [cinquante, { ...ENNUI, lid: 0.5, look: { x: 0.6, y: -0.6 } }], [faute, { ...E.gene, look: { x: 0, y: 0 } }]]);
  const pose = poseAt(f, FPS, [[0, P.affale], [faute, { ...P.affale, head: 8, armFront: [60, 100] }]], 220);
  const kF = lin(f, faute - 4, faute + 6);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.07} origin="55% 50%">
        <SalonCanape f={f} page={DIM("50", "DE SUITE")} vole={[{ page: DIM("49", "DE SUITE"), k: kTear }]} expr={expr} pose={pose}>
          <Fleche x1={790} y1={950} x2={560} y2={1020} k={kF} color={ROUGE} />
        </SalonCanape>
      </Camera>
      <Tampon f={f - faute} text="TA FAUTE" color={ROUGE} x={760} y={1190} angle={-8} size={92} />
    </AbsoluteFill>
  );
};

// ——— s02 — la phrase (retour au premier dimanche) ———

export const PhrasePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const je = mot(p, "s02", 6);
  const commence = mot(p, "s02", 7);
  const lundi = mot(p, "s02", 8);
  const pose = withLean(poseAt(f, FPS, [[0, P.debout], [je - 4, P.serment], [lundi, P.serment2]], 200), breathe(f));
  const expr = exprAt(f, [[0, E.sournois], [je, { ...E.sournois, look: { x: 0, y: -0.3 } }], [lundi + 2, E.fier]]);
  const toi: Place = { x: 540, y: 1960, scale: 1.5, facing: 1, pose };
  const LIG: [string, number, number][] = [["« JE", je, 620], ["COMMENCE", commence, 770], ["LUNDI. »", lundi, 920]];
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(245,197,48,0.16) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1.04} to={1} origin="50% 55%">
        <Svg>
          {LIG.map(([t, at, y]) => {
            const k = ressort(f - at, 300, 11);
            if (k <= 0.01) return null;
            return (
              <text key={t} x={540} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={136} fill={JAUNE} stroke={NOIR} strokeWidth={16}
                paintOrder="stroke fill" transform={`translate(540 ${y}) scale(${0.5 + 0.5 * k}) translate(-540 ${-y})`} opacity={Math.min(1, k * 2)}>{t}</text>
            );
          })}
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} shadow={false} />
        </Svg>
      </Camera>
      <Rembobinage f={f} dur={20} label="DIMANCHE N°1" />
    </AbsoluteFill>
  );
};

// ——— La règle ———

const JOURS = ["L", "M", "M", "J", "V", "S", "D"];
const CW = 120;
const CG = 12;
const CX0 = 84;
const ROWS = [570, 720, 870];
const CH = 130;

const Globe: React.FC<{ x: number; y: number; r: number; f: number; k: number; kB: number }> = ({ x, y, r, f, k, kB }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={r * 1.25} fill="#7FC4F5" opacity={0.15} style={{ filter: "blur(30px)" }} />
      <circle r={r} fill="#2E6FB8" />
      <clipPath id="globe"><circle r={r} /></clipPath>
      <g clipPath="url(#globe)" transform={`translate(${((f * 1.5) % (r * 2)) - r} 0)`}>
        {[-1, 1].map((sx) => (
          <g key={sx} transform={`translate(${sx * r * 2} 0)`} fill="#4FA35E">
            <path d={`M ${-r * 0.7} ${-r * 0.5} Q ${-r * 0.2} ${-r * 0.9} ${r * 0.1} ${-r * 0.4} Q ${-r * 0.1} ${-r * 0.05} ${-r * 0.5} ${r * 0.1} Z`} />
            <path d={`M ${r * 0.3} ${-r * 0.1} Q ${r * 0.8} ${-r * 0.3} ${r * 0.7} ${r * 0.3} Q ${r * 0.4} ${r * 0.8} ${r * 0.2} ${r * 0.4} Z`} />
          </g>
        ))}
        <path d={`M ${-r * 0.7} ${-r * 0.5} Q ${-r * 0.2} ${-r * 0.9} ${r * 0.1} ${-r * 0.4} Q ${-r * 0.1} ${-r * 0.05} ${-r * 0.5} ${r * 0.1} Z`} fill="#4FA35E" />
        <path d={`M ${r * 0.3} ${-r * 0.1} Q ${r * 0.8} ${-r * 0.3} ${r * 0.7} ${r * 0.3} Q ${r * 0.4} ${r * 0.8} ${r * 0.2} ${r * 0.4} Z`} fill="#4FA35E" />
      </g>
      <circle r={r} fill="none" stroke="#CFE6FF" strokeWidth={6} opacity={0.6} />
      {kB > 0.01 && (
        <g transform={`rotate(-8) scale(${kB})`}>
          <rect x={-r * 1.35} y={-58} width={r * 2.7} height={116} rx={18} fill={ROUGE} stroke={NOIR} strokeWidth={8} />
          <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={86} fill="#FFFFFF" letterSpacing={4}>DIMANCHE</text>
        </g>
      )}
      <Zzz f={f - 10} x={r * 0.6} y={-r * 0.9} s={1.6} />
      <Zzz f={f - 22} x={-r * 1.0} y={-r * 0.6} s={1.2} />
    </g>
  );
};

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const lundiW = mot(p, "s02b", 8);
  const recule = mot(p, "s02b", 9);
  const semaine = mot(p, "s02b", 11);
  const s2 = p.s.s02c ?? d;
  const dim = mot(p, "s02c", 3);
  const planete = mot(p, "s02c", 4);
  const kCal = 1 - lin(f, s2 - 2, s2 + 10);
  const kL = sortie(lin(f, recule, recule + 14));
  const kG = ressort(f - s2 - 2, 180, 13);
  const kB = ressort(f - dim, 260, 11);
  const toi: Place = { x: 880, y: 1300, scale: 0.75, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [planete, P.surpris]], 200), breathe(f)) };
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.04} origin="50% 45%">
        <Svg>
          {kCal > 0.01 && (
            <g opacity={kCal} transform={`translate(540 720) scale(${0.85 + 0.15 * kCal}) translate(-540 -720)`}>
              {JOURS.map((j, c) => (
                <text key={c} x={CX0 + c * (CW + CG) + CW / 2} y={540} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#9EA8C4">{j}</text>
              ))}
              {ROWS.map((y, r) =>
                JOURS.map((_, c) => {
                  const x = CX0 + c * (CW + CG);
                  const auj = r === 0 && c === 6;
                  const flip = r === 1 && f >= recule + 6 + c * 2;
                  const fill = flip ? ROUGE : auj ? "#3A4670" : "#26304E";
                  return (
                    <g key={`${r}-${c}`}>
                      <rect x={x} y={y} width={CW} height={CH} rx={14} fill={fill} stroke={auj ? JAUNE : "#3A4670"} strokeWidth={auj ? 6 : 3} />
                      {flip && <text x={x + CW / 2} y={y + CH / 2 + 14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#FFFFFF">DIM</text>}
                      {auj && <text x={x + CW / 2} y={y + CH / 2 + 12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill={JAUNE}>AUJ.</text>}
                    </g>
                  );
                }),
              )}
              {/* la case LUNDI, poussée d'une semaine */}
              {(() => {
                const y = ROWS[1] + (ROWS[2] - ROWS[1]) * kL;
                const kA = ressort(f - lundiW, 300, 12);
                return (
                  <g transform={`translate(${CX0 + CW / 2} ${y + CH / 2}) scale(${0.6 + 0.4 * kA + (f >= recule && f < recule + 6 ? 0.08 : 0)})`}>
                    <rect x={-CW / 2 - 6} y={-CH / 2 - 6} width={CW + 12} height={CH + 12} rx={16} fill={VERT} stroke="#FFFFFF" strokeWidth={5} />
                    <text x={0} y={12} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF">LUNDI</text>
                  </g>
                );
              })()}
              {f >= recule + 4 && (
                <g>
                  <Fleche x1={CX0 + CW + 50} y1={ROWS[1] + 30} x2={CX0 + CW + 50} y2={ROWS[2] + 70} k={lin(f, recule + 2, recule + 12)} color={JAUNE} />
                  <Pastille x={420} y={ROWS[2] + CH + 90} text="+7 JOURS" color={JAUNE} k={ressort(f - semaine + 4, 280, 12)} fs={58} />
                </g>
              )}
            </g>
          )}
          <Globe x={430} y={880} r={230} f={f - s2} k={kG} kB={kB} />
          {f >= s2 && <Perso p={toi} look={TOI} expr={exprAt(f, [[0, E.choc], [planete, E.ebahi]])} blink={blinkAt(f, 2)} shadow={false} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— « Et toi, tu l'as dite combien de fois cette année ? » ———

export const Toi: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const combien = mot(p, "s02d", 5);
  const annee = mot(p, "s02d", 9);
  const n = Math.floor(lin(f, combien, d - 6, 1, 87));
  const place: Place = { x: 540, y: 1990, scale: 1.6, facing: 1, pose: withLean({ ...P.gene, head: 4 }, breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.gene, look: { x: 0, y: 0 } }], [annee, { ...E.panique, look: { x: 0, y: 0 } }]]);
  const kN = ressort(f - combien, 260, 12);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1.06} to={1} origin="50% 50%">
        <Svg>
          <text x={540} y={590} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={130 * ressort(f - 2, 260, 10)} fill={JAUNE} stroke={NOIR} strokeWidth={14} paintOrder="stroke fill">ET TOI ?</text>
          <Pastille x={540} y={700} text="« JE COMMENCE LUNDI »" color={CYAN} k={ressort(f - 6, 260, 12)} fs={40} />
          {kN > 0.01 && (
            <g transform={`translate(540 945) scale(${kN}) rotate(${f >= annee ? Math.sin(f) * 3 : 0})`}>
              <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170} fill={f >= annee ? ROUGE : "#FFFFFF"} stroke={NOIR} strokeWidth={14} paintOrder="stroke fill">× {n}</text>
            </g>
          )}
          <Perso p={place} look={TOI} expr={expr} blink={blinkAt(f, 4)} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Cartes éphéméride « REPORT N° » ———

export const CarteReport: React.FC<PlanProps & { n: number; sujet: string; arrache?: number }> = ({ f, d, n, sujet, arrache = 1 }) => {
  const kM = ressort(f, 150, 11);
  const swing = Math.sin(f * 0.3) * 4 * Math.exp(-f / 16);
  const W2 = 700;
  const H2 = 780;
  const X = 540 - W2 / 2;
  const Y = 520;
  const t0 = 12;
  const pas = 7;
  const vole = Array.from({ length: arrache }, (_, i) => ({ page: LUN(String(i + 1 === arrache ? "" : ""), "C'EST PARTI ?"), k: lin(f, t0 + i * pas, t0 + i * pas + 14) }));
  const fin = t0 + (arrache - 1) * pas + 6;
  const kS = ressort(f - fin - 6, 260, 12);
  const page: Page = {
    jour: "DIMANCHE",
    contenu: (w, h) => (
      <g>
        <text x={w / 2} y={h * 0.47} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill="#8A7F70" letterSpacing={8}>REPORT</text>
        <text x={w / 2} y={h * 0.72} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={210} fill={NOIR}>N°{n}</text>
        <g transform={`translate(${w / 2} ${h * 0.875}) scale(${kS}) rotate(-2)`} opacity={Math.min(1, kS * 2)}>
          <rect x={-sujet.length * 22 - 46} y={-50} width={sujet.length * 44 + 92} height={100} rx={16} fill={JAUNE} stroke={NOIR} strokeWidth={6} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill={NOIR} letterSpacing={2}>{sujet}</text>
        </g>
      </g>
    ),
  };
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(216,52,58,0.18) 0%, transparent 55%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%">
        <Svg>
          <g transform={`translate(0 ${(1 - kM) * -1300}) rotate(${swing} 540 ${Y})`}>
            <Eph x={X} y={Y} w={W2} h={H2} page={page} vole={vole} />
          </g>
        </Svg>
      </Camera>
      <Tampon f={f - fin - 2} text="REPORTÉ" color={ROUGE} x={560} y={756} angle={-6} size={54} />
    </AbsoluteFill>
  );
};

// ——— Report n°1 : la pizza ———

export const Pizza: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const je = mot(p, "s03", 5);
  const lundi = mot(p, "s03", 7);
  const pose = poseAt(f, FPS, [[0, P.mange], [je - 2, { ...P.mange, armFront: [30, 60], head: -6 }], [lundi + 4, P.affaleJoie]], 200);
  const expr = exprAt(f, [[0, { ...E.fier, look: { x: 0.6, y: 0 } }], [je, E.sournois], [lundi + 4, RAVI]]);
  const toi = assis(400, 0.95, 1, withLean(pose, breathe(f, 0.8)));
  const tete = audessus(toi, 50);
  const croque = Math.floor(f / 10) % 3 === 0 && f < je;
  return (
    <AbsoluteFill>
      <Salon nuit blur={16} />
      <Camera f={f} d={d} from={1.02} to={1.08} origin="45% 55%">
        <Svg>
          <Eph x={720} y={560} w={250} h={290} page={DIM("1", "DE SUITE")} />
          <Canape />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 1)} held={<Part croque={croque} />} shadow={false} />
          <Canape avant />
          {/* table basse et carton de pizza */}
          <rect x={780} y={1470} width={260} height={24} rx={6} fill="#5A3E30" />
          <rect x={800} y={1494} width={18} height={106} fill="#3A2820" />
          <rect x={1000} y={1494} width={18} height={106} fill="#3A2820" />
          <path d="M 800 1470 L 1020 1470 L 1000 1440 L 820 1440 Z" fill="#D9B98A" />
          <circle cx={910} cy={1455} r={70} fill="#F2C14E" transform="scale(1 0.2) translate(0 5820)" />
          <Pop f={f - lundi - 4} x={790} y={545} text="+7 JOURS" color={ROUGE} size={70} dur={40} />
        </Svg>
      </Camera>
      <Phrase f={f - je} x={tete.x + 60} y={tete.y - 20} />
    </AbsoluteFill>
  );
};

// ——— Le lendemain : dimanche ———

export const Reveil: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const dim = mot(p, "s03b", 5);
  const tel = mot(p, "s03b", 3);
  const toi: Place = { x: 860, y: 1700, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tel], [dim, P.surpris]], 220), breathe(f)) };
  const expr = exprAt(f, [[0, { ...ENDORMI, look: { x: -0.6, y: 0 } }], [dim + 2, E.ebahi]]);
  const kT = ressort(f - tel + 8, 220, 13);
  return (
    <AbsoluteFill>
      <Chambre blur={16} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 70% 30%, rgba(255,210,150,0.25) 0%, transparent 50%)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="40% 45%">
        <Svg>
          <GrandTel id="reveil" x={390} y={860} w={380} h={680} rot={-4} k={kT}>
            <Verrou w={380} h={680} f={f} heure="8:00" jour="LUNDI" bascule={{ t: dim, jour: "DIMANCHE", couleur: ROUGE }}
              notif={{ t: dim + 8, texte: "Annulé : c'est dimanche" }} />
          </GrandTel>
          <Perso p={toi} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 3)} shadow={false} />
        </Svg>
      </Camera>
      <Flash f={f - dim} dur={4} />
    </AbsoluteFill>
  );
};

// ——— Toute la semaine : pas d'école, pas de boulot ———

const Facade: React.FC<{ x: number; w: number; top: number; nom: string; c: string; ferme: number }> = ({ x, w, top, nom, c, ferme }) => (
  <g>
    <rect x={x} y={top} width={w} height={1560 - top} fill={c} />
    {[0, 1].map((r) => [0, 1, 2].map((k) => (
      <rect key={`${r}${k}`} x={x + 30 + k * ((w - 60) / 3)} y={top + 130 + r * 150} width={(w - 60) / 3 - 24} height={100} rx={6} fill="#2A2436" opacity={0.75} />
    )))}
    <rect x={x + 40} y={top + 30} width={w - 80} height={74} rx={10} fill="#F4ECDB" />
    <text x={x + w / 2} y={top + 84} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={NOIR} letterSpacing={3}>{nom}</text>
    {/* grille fermée */}
    <rect x={x + w / 2 - 110} y={1260} width={220} height={300} fill="#4A4E5C" />
    {Array.from({ length: 9 }, (_, i) => <line key={i} x1={x + w / 2 - 110} y1={1270 + i * 32} x2={x + w / 2 + 110} y2={1270 + i * 32} stroke="#2A2E3A" strokeWidth={6} />)}
    {ferme > 0.01 && (
      <g transform={`translate(${x + w / 2} ${top + 470}) rotate(-8) scale(${ferme})`}>
        <rect x={-130} y={-50} width={260} height={100} rx={14} fill={ROUGE} stroke="#FFFFFF" strokeWidth={6} />
        <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#FFFFFF" letterSpacing={3}>FERMÉ</text>
      </g>
    )}
  </g>
);

export const Ville: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ecole = mot(p, "s03c", 4);
  const boulot = mot(p, "s03c", 7);
  const saut = Math.abs(Math.sin(f / 5)) * 70;
  const toi: Place = { x: 540, y: 1660 - saut, scale: 0.85, facing: 1, pose: withLean(f % 20 < 10 ? P.joie : { ...P.joie, armBack: [-130, 30], armFront: [130, 30] }, 0) };
  const expr = exprAt(f, [[0, RAVI], [boulot, E.fouRire]]);
  return (
    <AbsoluteFill>
      <Rue moment="jour" blur={12} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 60%">
        <Svg>
          <Facade x={20} w={470} top={720} nom="ÉCOLE" c="#B9806A" ferme={ressort(f - ecole, 280, 11)} />
          <Facade x={590} w={470} top={680} nom="BUREAUX" c="#7A7E96" ferme={ressort(f - boulot, 280, 11)} />
          {/* la semaine qui passe : 7 cases deviennent des dimanches */}
          {JOURS.map((j, c) => {
            const t = (c / 7) * (d - 10);
            const on = f >= t;
            const x = 97 + c * 128;
            return (
              <g key={c} transform={`translate(${x + 59} 515) scale(${on ? 1 + 0.15 * (1 - ressort(f - t, 300, 10)) : 1})`}>
                <rect x={-59} y={-45} width={118} height={90} rx={12} fill={on ? ROUGE : "#26304E"} stroke={NOIR} strokeWidth={4} />
                <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={on ? 36 : 44} fill="#FFFFFF">{on ? "DIM" : j}</text>
              </g>
            );
          })}
          <ellipse cx={540} cy={1664} rx={110 * (1 - saut / 200)} ry={14} fill="#000" opacity={0.3} />
          <Perso p={toi} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 2)} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le selfie du patron en pyjama ———

export const Selfie: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const selfie = mot(p, "s03d", 4);
  const pyjama = mot(p, "s03d", 6);
  const zoom = 1 + 0.22 * sortie(lin(f, pyjama, pyjama + 10));
  const toi: Place = { x: 880, y: 1700, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tel], [pyjama + 2, P.rire]], 220), breathe(f)) };
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: -0.6, y: 0 } }], [pyjama + 2, E.fouRire]]);
  const kPh = ressort(f - selfie, 260, 13);
  const patron: Place = { x: 190, y: 560, scale: 0.42, facing: 1, pose: { ...POSES.debout, lean: -4, head: -6, armBack: [-14, 8], armFront: [150, 40] } };
  return (
    <AbsoluteFill>
      <Salon nuit blur={18} />
      <Assombrir a={0.25} />
      <Camera f={f} d={d} from={1} to={1.04} origin="40% 45%">
        <Svg>
          <g transform={`translate(420 900) scale(${zoom}) translate(-420 -900)`}>
            <GrandTel id="selfie" x={420} y={900} w={420} h={740} rot={-3}>
              <rect width={420} height={740} fill="#F6F7FB" />
              <rect width={420} height={92} fill="#FFFFFF" />
              <circle cx={56} cy={46} r={28} fill="#5E6472" />
              <text x={56} y={58} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF">P</text>
              <text x={100} y={60} fontFamily={FONT} fontWeight={900} fontSize={38} fill={NOIR}>Le patron</text>
              {kPh > 0.01 && (
                <g opacity={Math.min(1, kPh * 2)} transform={`translate(0 ${(1 - kPh) * 40})`}>
                  <clipPath id="photoSelfie"><rect x={30} y={120} width={360} height={460} rx={24} /></clipPath>
                  <g clipPath="url(#photoSelfie)">
                    <rect x={30} y={120} width={360} height={460} fill="#F3CFA4" />
                    <rect x={30} y={420} width={360} height={160} fill="#8E6A8E" />
                    <rect x={250} y={160} width={100} height={130} fill="#FFFFFF" opacity={0.5} />
                    <Perso p={patron} look={PATRON_PYJ} expr={RAVI} shadow={false} />
                  </g>
                  <rect x={60} y={600} width={300} height={70} rx={35} fill="#E6E8EF" />
                  <text x={90} y={647} fontFamily={FONT} fontWeight={800} fontSize={34} fill={NOIR}>Bon dimanche !!</text>
                </g>
              )}
            </GrandTel>
          </g>
          <Perso p={toi} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 3)} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Report n°2 : les baskets ———

export const Baskets: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const cent = mot(p, "s04", 5);
  const s2 = p.s.s04b ?? d;
  const je = mot(p, "s04b", 3);
  const lundi = mot(p, "s04b", 5);
  const pose = withLean(poseAt(f, FPS, [[0, P.brandit], [s2, P.regarde], [je, P.baisse]], 200), breathe(f));
  const expr = exprAt(f, [[0, RAVI], [s2, { ...E.concentre, look: { x: 0.6, y: -0.8 } }], [je, E.sournois], [lundi + 4, E.fier]]);
  const toi: Place = { x: 470, y: 1700, scale: 1.05, facing: 1, pose };
  const main = jointWorld(toi, "handFront");
  const tete = audessus(toi, 40);
  return (
    <AbsoluteFill>
      <Salon blur={16} />
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 50%">
        <Svg>
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} held={<Basket s={1.5} brille={f < je ? f : 0} />} shadow />
          {f >= cent - 2 && f < je && (
            <g transform={`translate(${main.x + 150} ${main.y + 40}) rotate(${10 + Math.sin(f / 4) * 6}) scale(${ressort(f - cent + 2, 280, 10)})`}>
              <line x1={-60} y1={-40} x2={-10} y2={-10} stroke="#F4ECDB" strokeWidth={4} />
              <path d="M -20 -30 L 120 -30 L 150 10 L 120 50 L -20 50 Z" fill={JAUNE} stroke={NOIR} strokeWidth={5} />
              <circle cx={0} cy={10} r={9} fill={NOIR} />
              <text x={70} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={52} fill={NOIR}>150 €</text>
            </g>
          )}
          <Pop f={f - lundi - 4} x={760} y={760} text="+7 JOURS" color={ROUGE} size={74} dur={40} />
        </Svg>
      </Camera>
      <Phrase f={f - je} x={Math.min(700, tete.x + 140)} y={tete.y - 10} />
    </AbsoluteFill>
  );
};

// ——— Le frigo vide, tout est fermé ———

export const Frigo: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const vide = mot(p, "s04c", 7);
  const s2 = p.s.s04d ?? d;
  const ferme = mot(p, "s04d", 5);
  if (f < s2) {
    const toi: Place = { x: 780, y: 1640, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.gene], [vide, P.pleure]], 200), breathe(f)) };
    const expr = exprAt(f, [[0, { ...E.inquiet, look: { x: -0.7, y: 0 } }], [vide + 2, E.sanglots]]);
    return (
      <AbsoluteFill>
        <Cuisine blur={16} />
        <Camera f={f} d={d} from={1} to={1.05} origin="40% 55%">
          <Svg>
            <ellipse cx={330} cy={1000} rx={330} ry={480} fill="#DDEBFF" opacity={0.18} style={{ filter: "blur(30px)" }} />
            <rect x={150} y={600} width={360} height={960} rx={24} fill="#C9D1DC" />
            <rect x={170} y={620} width={320} height={920} rx={14} fill="#F2F7FF" />
            {[860, 1100, 1320].map((y) => <rect key={y} x={170} y={y} width={320} height={10} fill="#C4D0E0" />)}
            {/* un cornichon solitaire */}
            <rect x={380} y={1270} width={46} height={50} rx={8} fill="#BFD8C0" opacity={0.85} />
            <ellipse cx={403} cy={1300} rx={12} ry={18} fill="#6E8E3A" />
            {/* porte ouverte */}
            <path d="M 150 600 L 40 650 L 40 1520 L 150 1560 Z" fill="#B4BDC8" />
            <rect x={60} y={900} width={14} height={160} rx={7} fill="#8A93A0" />
            <Perso p={toi} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 3)} />
            <Pop f={f - vide} x={330} y={760} text="VIDE" color={CYAN} size={80} dur={36} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const g = f - s2;
  const toi: Place = { x: 540, y: 1660, scale: 0.9, facing: 1, pose: withLean({ ...P.pleure, armFront: [10, 10] }, breathe(f)) };
  return (
    <AbsoluteFill>
      <Rue moment="soir" blur={12} />
      <Camera f={g} d={d - s2} from={1.04} to={1} origin="50% 55%">
        <Svg>
          {[["SUPERMARCHÉ", 20, "#5A3E52"], ["BOULANGERIE", 560, "#4A3A5E"]].map(([nom, x, c]) => (
            <g key={nom as string}>
              <rect x={x as number} y={760} width={500} height={800} fill={c as string} />
              <rect x={(x as number) + 30} y={800} width={440} height={90} rx={10} fill="#F4ECDB" />
              <text x={(x as number) + 250} y={862} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={NOIR}>{nom as string}</text>
              <rect x={(x as number) + 40} y={940} width={420} height={620} fill="#6A6E7A" />
              {Array.from({ length: 16 }, (_, i) => <line key={i} x1={(x as number) + 40} y1={960 + i * 38} x2={(x as number) + 460} y2={960 + i * 38} stroke="#4A4E5A" strokeWidth={7} />)}
              <g transform={`translate(${(x as number) + 250} 1080) rotate(${Math.sin((f + (x as number)) / 8) * 5})`}>
                <line x1={-50} y1={-60} x2={0} y2={-100} stroke="#C9CEDC" strokeWidth={4} />
                <line x1={50} y1={-60} x2={0} y2={-100} stroke="#C9CEDC" strokeWidth={4} />
                <rect x={-110} y={-60} width={220} height={90} rx={10} fill="#FFFFFF" stroke={ROUGE} strokeWidth={6} />
                <text x={0} y={2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={54} fill={ROUGE}>FERMÉ</text>
              </g>
            </g>
          ))}
          <Perso p={toi} look={TOI_PYJ} expr={E.sanglots} blink={0} held={<Sac />} />
        </Svg>
      </Camera>
      <Tampon f={f - ferme} text="TOUT EST FERMÉ" color={ROUGE} x={540} y={640} angle={-6} size={84} />
    </AbsoluteFill>
  );
};

// ——— Report n°3 : tout le reste ———

export const Liste: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const items: [string, number, number][] = [
    ["MÉNAGE", mot(p, "s05", 1), mot(p, "s05b", 0)],
    ["IMPÔTS", mot(p, "s05", 3), mot(p, "s05b", 1)],
    ["RAPPELER MAMIE", mot(p, "s05", 5), mot(p, "s05b", 2)],
  ];
  const dernier = mot(p, "s05b", 2);
  const tamp = items.map((it) => it[2]);
  const recent = tamp.filter((t) => f >= t - 3 && f < t + 4).length > 0;
  const toi: Place = { x: 900, y: 1320, scale: 0.62, facing: -1, pose: recent ? P.tamponBas : P.tampon };
  const expr = exprAt(f, [[0, E.sournois], [tamp[0], E.fier], [dernier + 10, RAVI]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 45%">
        <Svg>
          <g transform="rotate(-2 440 800)">
            <rect x={90} y={500} width={720} height={620} rx={16} fill="#000" opacity={0.35} transform="translate(12 16)" />
            <rect x={80} y={490} width={720} height={620} rx={16} fill={CREME} />
            {Array.from({ length: 8 }, (_, i) => <line key={i} x1={80} y1={640 + i * 60} x2={800} y2={640 + i * 60} stroke="#C9DCEC" strokeWidth={3} />)}
            <line x1={150} y1={490} x2={150} y2={1110} stroke="#E8A0A0" strokeWidth={4} />
            <text x={440} y={590} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72} fill={NOIR}>À FAIRE</text>
            {items.map(([t, a, st], i) => {
              const k = ressort(f - a, 280, 12);
              if (k <= 0.01) return null;
              const y = 720 + i * 140;
              const kS = ressort(f - st, 320, 10);
              return (
                <g key={t}>
                  <g opacity={Math.min(1, k * 2)} transform={`translate(${(1 - k) * -40} 0)`}>
                    <rect x={190} y={y - 46} width={56} height={56} rx={8} fill="none" stroke={NOIR} strokeWidth={6} />
                    <text x={370} y={y} fontFamily={FONT} fontWeight={900} fontSize={46} fill={NOIR}>{t}</text>
                    {kS > 0.5 && <line x1={366} y1={y - 17} x2={370 + t.length * 28.5} y2={y - 17} stroke={ROUGE} strokeWidth={6} strokeLinecap="round" opacity={Math.min(1, (kS - 0.5) * 4)} />}
                  </g>
                  {kS > 0.01 && (
                    <g transform={`translate(254 ${y - 18}) rotate(${-12 + i * 6}) scale(${2.2 - 1.2 * kS})`} opacity={Math.min(1, kS * 3)}>
                      <rect x={-96} y={-36} width={192} height={72} rx={10} fill="rgba(244,236,219,0.85)" stroke={ROUGE} strokeWidth={7} />
                      <text x={0} y={17} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={ROUGE} letterSpacing={3}>LUNDI</text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
          {/* les reports 6 et 7 : des pages de dimanches qui volent */}
          {Array.from({ length: 14 }, (_, i) => {
            const t0 = dernier + 6 + i * 2;
            const k = lin(f, t0, t0 + 22);
            if (k <= 0 || k >= 1) return null;
            const y = 520 + random(`fv${i}`) * 700;
            const x = 1180 - k * 1400;
            return (
              <g key={i} transform={`translate(${x} ${y - Math.sin(k * Math.PI) * 120}) rotate(${k * 300 + i * 30})`}>
                <rect x={-50} y={-60} width={100} height={120} rx={8} fill={CREME} />
                <rect x={-50} y={-60} width={100} height={30} rx={8} fill={ROUGE} />
              </g>
            );
          })}
          <Pop f={f - T.reports[3] + p.o} x={330} y={1250} text="+7" color={ROUGE} size={90} dur={30} />
          <Pop f={f - T.reports[4] + p.o} x={600} y={1250} text="+7" color={ROUGE} size={90} dur={30} />
          <Perso p={toi} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 2)} held={<TamponMain />} shadow={false} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Cinquante repas de famille ———

const SIEGE = 1330;
const SOL2 = 1560;
const Chaise: React.FC<{ x: number; seat: number; floor?: number; facing?: 1 | -1; c?: string }> = ({ x, seat, floor = SOL2, facing = 1, c = "#5E3E30" }) => {
  const dos = x - facing * 64;
  return (
    <g>
      <rect x={dos - 11} y={seat - 210} width={22} height={floor - seat + 210} rx={7} fill={c} />
      <rect x={x - 70} y={seat} width={140} height={22} rx={7} fill={c} />
      <rect x={x + facing * 52 - 9} y={seat} width={18} height={floor - seat} fill={c} />
    </g>
  );
};
const Table: React.FC<{ x0: number; x1: number; top: number; floor?: number; c?: string; nappe?: string }> = ({ x0, x1, top, floor = SOL2, c = "#8E6A4E", nappe }) => (
  <g>
    <rect x={x0 + 30} y={top + 20} width={24} height={floor - top - 20} fill="#4A3426" />
    <rect x={x1 - 54} y={top + 20} width={24} height={floor - top - 20} fill="#4A3426" />
    <rect x={x0} y={top} width={x1 - x0} height={26} rx={6} fill={c} />
    {nappe && <path d={`M ${x0 - 6} ${top - 2} L ${x1 + 6} ${top - 2} L ${x1 + 6} ${top + 110} Q ${(x0 + x1) / 2} ${top + 128} ${x0 - 6} ${top + 110} Z`} fill={nappe} />}
    <rect x={x0} y={top + 20} width={x1 - x0} height={10} fill="rgba(0,0,0,0.25)" />
  </g>
);

export const Famille: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const repas = mot(p, "s05c", 3);
  const s4 = p.s.s05d ?? d;
  const s5 = p.s.s05e ?? d;
  const fin5 = s5 + 40;
  const n = Math.floor(lin(f, 0, repas, 1, 50));
  const tonton = assis(250, 0.95, 1, poseAt(f, FPS, [[0, P.assisTable], [s5, P.assisParle]], 220), SIEGE);
  const toi = assis(830, 0.95, -1, poseAt(f, FPS, [[0, P.assisTable], [s5 + 14, P.assisRage]], 220), SIEGE);
  const mamie: Place = { x: 540, y: SOL2, scale: 0.9, facing: 1, pose: withLean(P.plateau, breathe(f, 0.8)) };
  const exprT = parle(f, s5, s5 + 26, exprAt(f, [[0, E.joie], [s4, E.sournois], [s5, { ...E.sournois, mouth: "sourire" }]]));
  const exprToi = exprAt(f, [[0, ENNUI], [s4, { ...ENNUI, lid: 0.7, look: { x: 0.6, y: 0 } }], [s5 + 14, E.rage]]);
  const t = audessus(tonton, 40);
  return (
    <AbsoluteFill>
      <Salon blur={18} />
      <Assombrir a={0.15} />
      <Camera f={f} d={d} from={1} to={1.06} origin="30% 55%">
        <Svg>
          <Pastille x={540} y={560} text={`REPAS N°${n}`} color={n >= 50 ? ROUGE : JAUNE} k={ressort(f - 1, 260, 12)} fs={60} />
          <Chaise x={tonton.x - 10} seat={SIEGE + 8} facing={1} c="#3A2A30" />
          <Chaise x={toi.x + 10} seat={SIEGE + 8} facing={-1} c="#3A2A30" />
          <Perso p={mamie} look={MAMIE} expr={exprAt(f, [[0, E.joie], [s5 + 10, RAVI]])} blink={blinkAt(f, 5)} held={<Gigot />} />
          <Perso p={tonton} look={TONTON} expr={exprT} blink={blinkAt(f, 3)} />
          <Perso p={toi} look={TOI} expr={exprToi} blink={blinkAt(f, 1)} />
          <Table x0={330} x1={750} top={1300} nappe="#E9E2D2" />
          {[430, 650].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={1296} rx={60} ry={12} fill="#D9D2C4" />
              <ellipse cx={x} cy={1292} rx={42} ry={7} fill="#9A5A36" />
            </g>
          ))}
          <Pop f={f - s5 - 16} x={830} y={900} text="×50" color={ROUGE} size={84} dur={34} />
        </Svg>
      </Camera>
      {f >= s5 && f < fin5 + 30 && <Parole f={f - s5} x={t.x + 80} y={t.y} text="Et les amours ?" color="#1F7A8C" size={56} />}
    </AbsoluteFill>
  );
};

// ——— Plus personne n'est payé, le journal cherche le coupable ———

const PortraitRobot: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-150} width={240} height={300} fill="#F7F2E6" stroke={NOIR} strokeWidth={5} />
    <path d="M -90 150 Q -90 30 0 30 Q 90 30 90 150" fill="#306CD8" stroke={NOIR} strokeWidth={5} />
    <circle cx={0} cy={-30} r={68} fill="#2A2A30" stroke={NOIR} strokeWidth={4} />
    <path d="M -30 -40 Q -20 -48 -10 -40 M 14 -40 Q 24 -48 34 -40" stroke="#F7F2E6" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M -20 0 Q 4 10 26 -2" stroke="#F7F2E6" strokeWidth={6} fill="none" strokeLinecap="round" />
    <text x={0} y={-90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72} fill={ROUGE}>?</text>
  </g>
);

export const Journal: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const paye = mot(p, "s06", 3);
  const journaux = mot(p, "s06", 5);
  const coupable = mot(p, "s06", 8);
  const kJ = lin(f, journaux - 2, journaux + 12);
  const kJe = sortie(kJ);
  const toi: Place = { x: 900, y: 1640, scale: 0.85, facing: -1, pose: withLean(P.gene, breathe(f)) };
  const expr = exprAt(f, [[0, E.inquiet], [coupable + 2, E.panique]]);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 45%" shake={f >= journaux + 10 && f < journaux + 16 ? 12 : 0}>
        <Svg>
          {/* fiche de paie */}
          {kJ < 1 && (
            <g transform={`translate(540 860) rotate(${-4 - kJ * 30}) scale(${ressort(f, 220, 13) * (1 - kJ * 0.6)})`} opacity={1 - kJ}>
              <rect x={-300} y={-360} width={600} height={720} rx={14} fill="#FFFFFF" />
              <text x={0} y={-270} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill={NOIR}>FICHE DE PAIE</text>
              {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-240} y={-200 + i * 56} width={300 + ((i * 73) % 160)} height={22} rx={8} fill="#D8DBE4" />)}
              <text x={0} y={190} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill="#4A4E5C">NET À PAYER</text>
              <text x={0} y={290} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill={ROUGE}>0,00 €</text>
              {f >= paye && <ellipse cx={0} cy={255} rx={250 * ressort(f - paye, 260, 12)} ry={80 * ressort(f - paye, 260, 12)} fill="none" stroke={ROUGE} strokeWidth={8} />}
            </g>
          )}
          {/* le journal */}
          {kJ > 0 && (
            <g transform={`translate(540 890) rotate(${(1 - kJe) * 720 - 3}) scale(${kJe * 0.92})`}>
              <rect x={-392} y={-412} width={800} height={840} fill="#000" opacity={0.35} transform="translate(14 18)" />
              <rect x={-400} y={-420} width={800} height={840} fill="#EFE8D6" />
              <text x={0} y={-330} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={86} fill={NOIR}>LE MATIN</text>
              <rect x={-360} y={-300} width={720} height={6} fill={NOIR} />
              <text x={0} y={-262} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#5A5448" letterSpacing={3}>DIMANCHE N°50 · ÉDITION SPÉCIALE</text>
              <text x={0} y={-160} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill={NOIR}>QUI A VOLÉ</text>
              <text x={0} y={-50} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill={ROUGE}>LUNDI ?</text>
              <PortraitRobot x={-190} y={190} s={1} />
              <text x={-190} y={385} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={ROUGE} letterSpacing={4}>RECHERCHÉ</text>
              {Array.from({ length: 9 }, (_, i) => <rect key={i} x={-20} y={40 + i * 40} width={360 - ((i * 37) % 120)} height={18} rx={6} fill="#B8B0A0" />)}
            </g>
          )}
          {f >= journaux && <Perso p={toi} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 2)} shadow={false} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Tu commences. Un dimanche. ———

const Case: React.FC<{ x: number; y: number; w: number; h: number; k: number; label: string; ok: number; children: React.ReactNode; id: string }> = ({ x, y, w, h, k, label, ok, children, id }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${k}) translate(${-x - w / 2} ${-y - h / 2})`}>
      <rect x={x} y={y} width={w} height={h} rx={26} fill="#1E2844" stroke="#3A4670" strokeWidth={5} />
      <clipPath id={`case-${id}`}><rect x={x} y={y} width={w} height={h} rx={26} /></clipPath>
      <g clipPath={`url(#case-${id})`}>{children}</g>
      <text x={x + 30} y={y + 66} fontFamily={FONT} fontWeight={900} fontSize={52} fill={JAUNE}>{label}</text>
      {ok > 0.01 && (
        <g transform={`translate(${x + w - 70} ${y + 60}) scale(${ok})`}>
          <circle r={40} fill={VERT} stroke="#FFFFFF" strokeWidth={5} />
          <path d="M -18 0 L -4 14 L 20 -14" stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

export const Commence: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const commences = mot(p, "s07", 5);
  const dim = mot(p, "s07", 7);
  const s2 = p.s.s07b ?? d;
  if (f < s2) {
    const toi: Place = { x: 540, y: 1650, scale: 1.15, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.avachi], [commences, P.poing]], 180), breathe(f)) };
    const expr = exprAt(f, [[0, ENNUI], [commences - 6, E.concentre], [commences, DETERMINE]]);
    const band = f >= commences;
    return (
      <AbsoluteFill>
        <Salon blur={18} />
        <Assombrir a={0.2} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(245,197,48,${0.25 * lin(f, commences, commences + 10)}) 0%, transparent 55%)` }} />
        <Camera f={f} d={s2} from={1} to={1.08} origin="50% 50%" shake={f >= commences && f < commences + 6 ? 10 : 0}>
          <Svg>
            <Perso p={toi} look={band ? TOI_SPORT : TOI} expr={expr} blink={blinkAt(f, 2)} />
            <Impact f={f - commences} x={540} y={760} s={1.6} />
          </Svg>
        </Camera>
        <Tampon f={f - dim} text="UN DIMANCHE !" color={JAUNE} x={540} y={620} angle={-6} size={92} />
      </AbsoluteFill>
    );
  }
  const g = f - s2;
  const w = [mot(p, "s07b", 0), mot(p, "s07b", 1), mot(p, "s07b", 2), mot(p, "s07b", 3)].map((x) => x - s2);
  const tout = mot(p, "s07b", 4) - s2;
  const kC = ressort(g - tout, 240, 13);
  const CW2 = 470;
  const CH2 = 400;
  const cases: [number, number][] = [[65, 470], [545, 470], [65, 890], [545, 890]];
  const mini = (i: number, pose: Pose, held?: React.ReactNode, dx = 0): React.ReactNode => {
    const [x, y] = cases[i];
    return <Perso p={{ x: x + CW2 / 2 - 40 + dx, y: y + CH2 - 30, scale: 0.42, facing: 1, pose }} look={TOI_SPORT} expr={EFFORT} blink={blinkAt(f, i)} held={held} shadow={false} />;
  };
  const balai = Math.sin(g / 3) * 20;
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <Case id="salade" x={cases[0][0]} y={cases[0][1]} w={CW2} h={CH2} k={ressort(g - w[0], 280, 12)} label="SALADE" ok={ressort(g - w[0] - 10, 300, 10)}>
          <ellipse cx={cases[0][0] + 360} cy={cases[0][1] + 300} rx={70} ry={26} fill="#E9E2D2" />
          <path d={`M ${cases[0][0] + 296} ${cases[0][1] + 296} Q ${cases[0][0] + 360} ${cases[0][1] + 230} ${cases[0][0] + 424} ${cases[0][1] + 296} Z`} fill="#5FB35A" />
          {mini(0, P.fourchette, <Fourchette />, -40)}
        </Case>
        <Case id="footing" x={cases[1][0]} y={cases[1][1]} w={CW2} h={CH2} k={ressort(g - w[1], 280, 12)} label="FOOTING" ok={ressort(g - w[1] - 10, 300, 10)}>
          {[0, 1, 2].map((i) => <line key={i} x1={cases[1][0] + 60 + ((g * 14 + i * 140) % 420)} y1={cases[1][1] + 200 + i * 50} x2={cases[1][0] + 130 + ((g * 14 + i * 140) % 420)} y2={cases[1][1] + 200 + i * 50} stroke="#5A6A94" strokeWidth={8} strokeLinecap="round" />)}
          {mini(1, walkPose(g, 0.9))}
        </Case>
        <Case id="menage" x={cases[2][0]} y={cases[2][1]} w={CW2} h={CH2} k={ressort(g - w[2], 280, 12)} label="MÉNAGE" ok={ressort(g - w[2] - 10, 300, 10)}>
          {mini(2, { ...P.balai, armFront: [50 + balai, 30] }, <BalaiMain />)}
        </Case>
        <Case id="impots" x={cases[3][0]} y={cases[3][1]} w={CW2} h={CH2} k={ressort(g - w[3], 280, 12)} label="IMPÔTS" ok={ressort(g - w[3] - 10, 300, 10)}>
          <rect x={cases[3][0] + 290} y={cases[3][1] + 230} width={130} height={140} fill="#F4ECDB" stroke="#B8B0A0" strokeWidth={3} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={cases[3][0] + 305} y={cases[3][1] + 250 + i * 26} width={90} height={10} fill="#B8B0A0" />)}
          {mini(3, P.stylo, <Stylo />, -40)}
        </Case>
        {kC > 0.01 && (
          <g>
            <rect x={0} y={430} width={1080} height={1500} fill="#0B0F1C" opacity={0.55 * kC} />
            <g transform={`translate(540 880) scale(${kC})`}>
              <circle r={190} fill={CREME} stroke={NOIR} strokeWidth={14} />
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return <line key={i} x1={Math.sin(a) * 160} y1={-Math.cos(a) * 160} x2={Math.sin(a) * 176} y2={-Math.cos(a) * 176} stroke={NOIR} strokeWidth={8} />;
              })}
              <line x1={0} y1={0} x2={Math.sin(((g - tout) * 0.3) % (Math.PI * 2)) * 100} y2={-Math.cos(((g - tout) * 0.3) % (Math.PI * 2)) * 100} stroke={NOIR} strokeWidth={14} strokeLinecap="round" />
              <line x1={0} y1={0} x2={Math.sin((g - tout) * 2.4) * 150} y2={-Math.cos((g - tout) * 2.4) * 150} stroke={ROUGE} strokeWidth={8} strokeLinecap="round" />
              <circle r={14} fill={NOIR} />
              <g transform="translate(0 260)">
                <rect x={-150} y={-56} width={300} height={100} rx={20} fill={JAUNE} stroke={NOIR} strokeWidth={6} />
                <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={64} fill={NOIR}>24 H</text>
              </g>
            </g>
          </g>
        )}
      </Svg>
    </AbsoluteFill>
  );
};

// ——— Lundi revient ———

const Immeuble: React.FC<{ f: number; allume: (i: number) => number; eteint?: (i: number) => number; cri?: number; ciel: [string, string] }> = ({ f, allume, eteint, cri, ciel }) => {
  const cols = 4;
  const rows = 5;
  const W3 = 150;
  const H3 = 150;
  const x0 = 170;
  const y0 = 600;
  return (
    <>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${ciel[0]} 0%, ${ciel[1]} 100%)` }} />
      <Svg>
        <rect x={120} y={500} width={840} height={1200} fill="#4A3E5A" />
        <rect x={100} y={480} width={880} height={40} fill="#3A3048" />
        {Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const x = x0 + c * (W3 + 40);
          const y = y0 + r * (H3 + 40);
          const on = f >= allume(i) && !(eteint && f >= eteint(i));
          const crie = cri !== undefined && f >= cri + (i % 5) * 2 && on;
          const sy = crie ? (random(`cs${i}${Math.floor(f / 2)}`) - 0.5) * 8 : 0;
          return (
            <g key={i}>
              <rect x={x} y={y} width={W3} height={H3} rx={8} fill={on ? "#F6C76A" : "#22203A"} />
              {on && (
                <g transform={`translate(${x + W3 / 2} ${y + H3 - 10 + sy})`}>
                  <circle cx={0} cy={-80} r={26} fill="#1A1420" />
                  <path d={`M 0 -54 L 0 0 M 0 -40 L ${crie ? -36 : -26} ${crie ? -84 : -10} M 0 -40 L ${crie ? 36 : 26} ${crie ? -84 : -10}`} stroke="#1A1420" strokeWidth={10} strokeLinecap="round" />
                </g>
              )}
              {!on && eteint && f >= eteint(i) && <Zzz f={f - eteint(i)} x={x + W3 / 2 - 10} y={y + 60} s={0.9} />}
              <rect x={x} y={y} width={W3} height={H3} rx={8} fill="none" stroke="#2A2436" strokeWidth={8} />
              <line x1={x + W3 / 2} y1={y} x2={x + W3 / 2} y2={y + H3} stroke="#2A2436" strokeWidth={6} />
            </g>
          );
        })}
      </Svg>
    </>
  );
};

export const Lundi: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sonne = mot(p, "s08", 6);
  const s2 = p.s.s08b ?? d;
  const cri = mot(p, "s08b", 10);
  if (f < s2) {
    const toi: Place = { x: 860, y: 1700, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, { ...P.debout, lean: 10, head: 14 }], [sonne, P.surpris]], 240), breathe(f)) };
    const expr = exprAt(f, [[0, ENDORMI], [sonne + 2, E.panique]]);
    const shake = f >= sonne ? Math.sin(f * 2.2) * 5 : 0;
    return (
      <AbsoluteFill>
        <Chambre blur={16} />
        <Camera f={f} d={s2} from={1} to={1.05} origin="40% 45%" shake={f >= sonne && f < sonne + 10 ? 12 : 0}>
          <Svg>
            <GrandTel id="lundi" x={390} y={860} w={380} h={680} rot={-4 + shake}>
              <Verrou w={380} h={680} f={f} heure="6:00" jour="LUNDI" sonne={f >= sonne - 4} />
            </GrandTel>
            <Perso p={toi} look={TOI_PYJ} expr={expr} blink={blinkAt(f, 3)} shadow={false} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const g = f - s2;
  const criG = cri - s2;
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - s2} from={1} to={1.06} origin="50% 50%" shake={g >= criG && g < criG + 18 ? 14 : 0}>
        <Immeuble f={g} allume={(i) => 2 + random(`al${i}`) * 26} cri={criG} ciel={["#F3B37A", "#5A4A7A"]} />
        <Svg>
          {Array.from({ length: 7 }, (_, i) => (
            <Pop key={i} f={g - criG - i * 2} x={[260, 800, 540, 330, 760, 520, 250][i]} y={[660, 720, 860, 1010, 1060, 1200, 1250][i]} text="NON !" color={i % 2 ? ROUGE : JAUNE} size={66 + (i % 3) * 14} dur={40} />
          ))}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le dossier énorme, et la phrase ———

export const BureauPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const pose = mot(p, "s09", 2);
  const enorme = mot(p, "s09", 5);
  const s2 = p.s.s09b ?? d;
  const dis = mot(p, "s09b", 3);
  const s3 = p.s.s09c ?? d;
  const lundi = mot(p, "s09c", 2);
  const kD = lin(f, pose, enorme, 0, 1);
  const pile = kD < 1 ? -900 * (1 - kD * kD) : 0;
  const choc = f >= enorme && f < enorme + 8 ? 14 : 0;
  const respire = f >= s2 && f < dis ? Math.sin((f - s2) / 6) * 6 : 0;
  const toi = assis(330, 0.95, 1, withLean(poseAt(f, FPS, [[0, P.assisTable], [enorme, { ...P.assisTable, lean: -14, head: -10 }], [s2, P.assisRespire], [s3, P.assisMain]], 200), respire), SIEGE);
  const exprToi = exprAt(f, [[0, { ...E.concentre, look: { x: 0.7, y: -0.2 } }], [enorme, E.ebahi], [s2 + 4, YEUX_FERMES], [s3, E.sournois], [lundi + 6, E.fier]]);
  const patron: Place = { x: 910, y: SOL2, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tend], [enorme + 6, P.mainsHanches], [lundi + 4, P.surpris]], 200), breathe(f, 0.8)) };
  const exprP = exprAt(f, [[0, E.sournois], [lundi + 4, E.choc]]);
  const tete = audessus(toi, 40);
  return (
    <AbsoluteFill>
      <Bureau floorY={1560} blur={14} />
      <Camera f={f} d={d} from={1} to={1.06} origin="40% 55%" shake={choc}>
        <Svg>
          <Chaise x={toi.x - 10} seat={SIEGE + 8} facing={1} c="#2A2E3A" />
          <Perso p={toi} look={TOI} expr={exprToi} blink={f >= s2 + 4 && f < s3 ? 0 : blinkAt(f, 1)} />
          <Perso p={patron} look={PATRON} expr={exprP} blink={blinkAt(f, 4)} />
          {/* le bureau */}
          <rect x={420} y={1380} width={400} height={26} rx={6} fill="#6A5040" />
          <rect x={440} y={1406} width={22} height={154} fill="#4A3426" />
          <rect x={778} y={1406} width={22} height={154} fill="#4A3426" />
          <rect x={460} y={1300} width={100} height={70} rx={6} fill="#2A2E3A" />
          {/* la pile de dossiers */}
          <g transform={`translate(0 ${pile})`}>
            {Array.from({ length: 13 }, (_, i) => (
              <rect key={i} x={600 + ((i * 37) % 30) - 15} y={1380 - (i + 1) * 40} width={190} height={38} rx={4} fill={i % 3 === 0 ? "#E8C46A" : i % 3 === 1 ? "#F4ECDB" : "#D8DBE4"} stroke="#8A7F70" strokeWidth={2} />
            ))}
            <g transform="translate(695 1100) rotate(-12)">
              <rect x={-100} y={-34} width={200} height={68} rx={8} fill="none" stroke={ROUGE} strokeWidth={7} />
              <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={ROUGE}>URGENT</text>
            </g>
          </g>
          <Impact f={f - enorme} x={695} y={1370} s={1.4} />
          <Pop f={f - lundi - 4} x={700} y={780} text="+7 JOURS" color={ROUGE} size={74} dur={40} />
        </Svg>
      </Camera>
      <Phrase f={f - s3} x={Math.max(330, tete.x + 90)} y={tete.y - 10} />
    </AbsoluteFill>
  );
};

// ——— Fin : la ville se recouche ; demain, encore dimanche (même cadre que l'ouverture) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const s2 = p.s.s10b ?? d;
  const ville = mot(p, "s10", 1);
  const dim = mot(p, "s10b", 2);
  if (f < s2) {
    const kE = lin(f, 0, 14);
    return (
      <AbsoluteFill>
        <Camera f={f} d={s2} from={1.06} to={1} origin="50% 50%">
          <Immeuble f={f} allume={() => -100} eteint={(i) => ville + random(`et${i}`) * Math.max(10, s2 - ville - 14)} ciel={["#F3B37A", "#5A4A7A"]} />
        </Camera>
        <Svg>
          <Eph x={770} y={470} w={220} h={260} rot={6} page={DIM("1", "DE SUITE")} vole={[{ page: LUN(" ", "BONNE SEMAINE"), k: kE }]} />
        </Svg>
      </AbsoluteFill>
    );
  }
  const g = f - s2;
  const expr = exprAt(g, [[0, { ...E.joie, look: { x: 0.6, y: -0.6 } }], [dim - s2, E.fier]]);
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - s2} from={1.0} to={1.0} origin="55% 50%">
        <SalonCanape f={f} page={DIM("1", "DE SUITE")} expr={expr} pose={P.affale} sol={6} />
      </Camera>
    </AbsoluteFill>
  );
};
