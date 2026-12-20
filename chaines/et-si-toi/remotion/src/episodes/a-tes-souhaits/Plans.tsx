import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Cuisine } from "../../decor/Cuisine";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import { BONES, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { Camera, Confettis, Flash } from "../../ui/Habillage";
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
const NOIR = "#15131A";
const CREME = "#F4ECDB";
const POIVRE_C = "#5A4636";
const R = BONES.headR;
const E = EXPRESSIONS;

// Expressions propres à l'épisode.
const AAH: Expression = { eyes: "demi", lid: 0.62, eyeTilt: -4, browY: -0.12, browTilt: -16, mouth: "o" };
const ATCH: Expression = { eyes: "rire", browY: 0.05, browTilt: 20, mouth: "cri" };
const PARLE: Expression = { eyes: "arc", browY: -0.06, browTilt: -6, mouth: "ovale" };
const MAMIE_E: Expression = { eyes: "arc", browY: -0.08, browTilt: -8, mouth: "sourire", fx: { joues: true } };

const parle = (f: number, a: number, b: number, e: Expression, vite = 3): Expression =>
  f >= a && f < b && Math.floor((f - a) / vite) % 2 === 0 ? { ...e, mouth: e.mouth === "o" ? "ovale" : "o" } : e;

// ——— Accessoires de tête ———

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#C9CEDC" strokeWidth={R * 0.06}>
    <circle cx={-R * 0.12} cy={-R * 0.02} r={R * 0.22} />
    <circle cx={R * 0.52} cy={-R * 0.02} r={R * 0.22} />
    <path d={`M ${R * 0.1} ${-R * 0.04} L ${R * 0.3} ${-R * 0.04}`} />
  </g>
);
const Couronne: React.FC<{ k?: number }> = ({ k = 1 }) =>
  k <= 0.01 ? null : (
    <g transform={`translate(0 ${-R * 0.86}) scale(${k}) rotate(-8)`}>
      <path d={`M ${-R * 0.62} 0 L ${-R * 0.7} ${-R * 0.62} L ${-R * 0.34} ${-R * 0.3} L 0 ${-R * 0.78} L ${R * 0.34} ${-R * 0.3} L ${R * 0.7} ${-R * 0.62} L ${R * 0.62} 0 Z`}
        fill={JAUNE} stroke="#A8801A" strokeWidth={R * 0.06} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${JAUNE})` }} />
      <circle cx={0} cy={-R * 0.22} r={R * 0.1} fill={ROUGE} />
      <circle cx={-R * 0.4} cy={-R * 0.16} r={R * 0.07} fill={C.turquoise} />
      <circle cx={R * 0.4} cy={-R * 0.16} r={R * 0.07} fill={C.turquoise} />
    </g>
  );
// Scotch en croix sur la bouche (k = 0 → 1 : pose des deux bandes).
const Scotch: React.FC<{ k: number }> = ({ k }) =>
  k <= 0.01 ? null : (
    <g transform={`translate(${R * 0.2} ${R * 0.4})`} opacity={Math.min(1, k * 2)}>
      {[-22, 22].map((a, i) => (
        <g key={i} transform={`rotate(${a}) scale(${lin(k, i * 0.4, i * 0.4 + 0.6)} 1)`}>
          <rect x={-R * 0.46} y={-R * 0.1} width={R * 0.92} height={R * 0.2} fill="#D9C79A" stroke="#A8925E" strokeWidth={3} />
        </g>
      ))}
    </g>
  );

// ——— Personnages ———

type Look = { outfit: Outfit; rims: Rim[]; tete?: React.ReactNode; cheveux?: Cheveux };
const RIM_TOI: Rim[] = [{ dx: -11, dy: -8, color: PECHE }];
const RIM_F: Rim[] = [{ dx: 11, dy: -8, color: FROID }];
const RIM_G: Rim[] = [{ dx: 10, dy: -7, color: "#7A86A8" }];
const TOI: Look = { outfit: "sweat", rims: RIM_TOI };
const MERE: Look = { outfit: "pull", rims: RIM_F, cheveux: { couleur: "#6A4A3A", style: "carre" } };
const FRERE: Look = { outfit: "sweatVert", rims: RIM_F };
const MAMIE: Look = { outfit: "gilet", rims: RIM_F, cheveux: { couleur: "#CFCBD6", style: "chignon" }, tete: <Lunettes /> };
const PASSANT: Look = { outfit: "costume", rims: RIM_G };

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const Perso: React.FC<{ p: Place; look: Look; expr: Expression; blink?: number; held?: React.ReactNode; opacity?: number; tete?: React.ReactNode }> = ({ p, look, expr, blink = 0, held, opacity, tete }) => (
  <Stickman x={p.x} y={p.y} scale={p.scale} facing={p.facing} pose={p.pose} expr={expr} blink={blink} outfit={look.outfit} rims={look.rims}
    held={held} tete={tete ?? look.tete} cheveux={look.cheveux} shadow={false} opacity={opacity} />
);
// Bouche en coordonnées écran.
const bouche = (p: Place) => {
  const h = jointWorld(p, "head");
  return { x: h.x + (p.facing ?? 1) * R * 0.28 * p.scale, y: h.y + R * 0.4 * p.scale };
};

const P = {
  debout: POSES.debout,
  aah: { ...POSES.debout, lean: -9, head: -20, armBack: [-24, 30], armFront: [22, 40] },
  atch: { ...POSES.debout, lean: 15, head: 24, armBack: [-6, 50], armFront: [50, 70] },
  porte: { ...POSES.debout, lean: 2, head: 6, armBack: [34, 62], armFront: [44, 58] },
  surpris: { ...POSES.debout, lean: -6, head: -6, armBack: [-30, 20], armFront: [60, 70] },
  panique: { ...POSES.debout, lean: -8, head: -6, armBack: [-150, 20], armFront: [160, -6] },
  joues: { ...POSES.debout, lean: -4, head: -4, armBack: [-30, 150], armFront: [30, 150] },
  fier: { ...POSES.debout, lean: -6, head: -10, armBack: [-40, -90], armFront: [40, 90] },
  bras: { ...POSES.debout, lean: -8, head: -12, armBack: [-150, -10], armFront: [150, 10] },
  pointe: { ...POSES.debout, lean: 4, head: 0, armBack: [-20, 14], armFront: [88, 4] },
  regarde: { ...POSES.debout, lean: -4, head: -14, armBack: [-14, 8], armFront: [14, 8] },
  tient: { ...POSES.debout, lean: 2, head: 6, armBack: [-12, 8], armFront: [40, 60] },
  sac: { ...POSES.debout, lean: -4, head: -4, armBack: [-14, 8], armFront: [30, 70] },
  sniff: { ...POSES.debout, lean: -6, head: -14, armBack: [-14, 8], armFront: [56, 100] },
  gene: { ...POSES.debout, lean: 4, head: 10, armBack: [-12, 8], armFront: [30, 140] },
  rage: { ...POSES.debout, lean: 8, head: 4, armBack: [-40, 60], armFront: [70, 80] },
  pleure: { ...POSES.debout, lean: 14, head: 22, armBack: [-6, 150], armFront: [26, 150] },
  ecarte: { ...POSES.debout, lean: -2, head: -2, armBack: [-60, 20], armFront: [60, 20] },
} satisfies Record<string, Pose>;

// Éternuement : préparation (« aah ») avant t, explosion à t, retour après.
const eternuePose = (t: number, avant: Pose, apres: Pose = avant): [number, Pose][] => [
  [0, avant], [t - 14, P.aah], [t, P.atch], [t + 14, apres],
];
const eternueExpr = (t: number, avant: Expression, apres: Expression): [number, Expression][] => [
  [0, avant], [t - 14, AAH], [t, ATCH], [t + 12, apres],
];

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
const BullePensee: React.FC<{ x: number; y: number; k: number; lignes: string[]; size?: number; tx?: number; ty?: number; couleur?: string }> = ({ x, y, k, lignes, size = 50, tx = -120, ty = 260, couleur = "#1F2A44" }) => {
  if (k <= 0.01) return null;
  const lw = Math.max(...lignes.map((l) => l.length)) * size * 0.6 + size * 1.4;
  const lh = lignes.length * size * 1.15 + size * 1.1;
  const bosses = 12;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {[0.35, 0.6, 0.82].map((t, i) => <circle key={i} cx={tx * (1 - t) + 0} cy={ty * (1 - t) + (lh / 2) * t} r={10 + i * 8} fill={CREME} stroke={NOIR} strokeWidth={5} />)}
      {Array.from({ length: bosses }).map((_, i) => {
        const a = (i / bosses) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * lw * 0.5} cy={Math.sin(a) * lh * 0.5} r={size * 0.75} fill={CREME} stroke={NOIR} strokeWidth={6} />;
      })}
      <ellipse rx={lw * 0.52} ry={lh * 0.52} fill={CREME} />
      {lignes.map((l, i) => (
        <text key={i} x={0} y={-lh / 2 + size * 0.55 + (i + 1) * size * 1.08} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={couleur}>{l}</text>
      ))}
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

// ——— Le parc au printemps (ouverture, guérison, fin : même cadrage) ———

const Parc: React.FC<{ blur?: number }> = ({ blur = 10 }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #34507C 0%, #6E7AA6 30%, #C89AA0 52%, #EAB68A 64%, #EAB68A 64.5%, #3C6248 65%, #2A4636 100%)" }} />
    <AbsoluteFill style={{ filter: `blur(${blur}px)` }}>
      <Svg>
        <circle cx={760} cy={1090} r={190} fill="#FFE0B0" opacity={0.45} />
        <path d="M 0 1180 Q 260 1060 520 1150 Q 780 1080 1080 1160 L 1080 1260 L 0 1260 Z" fill="#4E6E62" />
        {Array.from({ length: 8 }).map((_, i) => {
          const x = 40 + i * 145 + (i % 2) * 30;
          const y = 1170 + (i % 3) * 20;
          const r = 90 + (i % 3) * 26;
          return (
            <g key={i}>
              <rect x={x - 12} y={y - 40} width={24} height={150} fill="#2A2A30" />
              <circle cx={x} cy={y - 120} r={r} fill={i % 2 ? "#2F5A48" : "#386A50"} />
              <circle cx={x - r * 0.5} cy={y - 80} r={r * 0.7} fill={i % 2 ? "#386A50" : "#2F5A48"} />
              {i % 3 === 0 && Array.from({ length: 6 }).map((_, j) => <circle key={j} cx={x - r * 0.6 + j * r * 0.25} cy={y - 150 + (j % 2) * 50} r={12} fill="#F2B8CC" opacity={0.8} />)}
            </g>
          );
        })}
        <path d="M 0 1250 L 1080 1250 L 1080 1920 L 0 1920 Z" fill="#355A42" />
        <path d="M 640 1250 Q 560 1500 420 1920 L 820 1920 Q 760 1500 700 1250 Z" fill="#C8A884" opacity={0.55} />
        <g transform="translate(130 1460)">
          <rect x={-120} y={-40} width={240} height={22} rx={6} fill="#3A2A22" />
          <rect x={-120} y={-90} width={240} height={18} rx={6} fill="#3A2A22" />
          <rect x={-110} y={-20} width={14} height={70} fill="#2A2026" />
          <rect x={96} y={-20} width={14} height={70} fill="#2A2026" />
        </g>
      </Svg>
    </AbsoluteFill>
    <AbsoluteFill style={{ filter: "blur(6px)" }}>
      <Svg>
        {Array.from({ length: 26 }).map((_, i) => {
          const x = random(`fl${i}`) * W;
          const y = 1780 + random(`fy${i}`) * 140;
          const c = ["#F2A2BE", "#F5D060", "#F4F0E8", "#C8A2E8"][i % 4];
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              {Array.from({ length: 5 }).map((_, j) => <circle key={j} cx={Math.cos(j * 1.256) * 16} cy={Math.sin(j * 1.256) * 16} r={13} fill={c} />)}
              <circle r={8} fill="#E8A030" />
            </g>
          );
        })}
      </Svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

// Grains de pollen qui flottent ; vers = point d'attraction (k de 0 à 1).
const Pollen: React.FC<{ f: number; n?: number; vers?: { x: number; y: number; k: number }; op?: number; c?: string }> = ({ f, n = 40, vers, op = 1, c = "#F5DC6A" }) => (
  <g opacity={op}>
    {Array.from({ length: n }).map((_, i) => {
      const vx = 0.6 + random(`pv${i}`) * 1.4;
      let x = (((random(`px${i}`) * (W + 100) + f * vx + Math.sin(f / 18 + i) * 30) % (W + 100)) + W + 100) % (W + 100) - 50;
      let y = 470 + random(`py${i}`) * 1380 + Math.sin(f / 14 + i * 1.3) * 22 - f * 0.25 * random(`pz${i}`);
      if (vers && vers.k > 0) {
        const a = f / 9 + i * 0.7;
        const rr = 60 + (i % 7) * 26;
        x += (vers.x + Math.cos(a) * rr - x) * vers.k;
        y += (vers.y + Math.sin(a) * rr * 0.7 - y) * vers.k;
      }
      const r = 4 + random(`pr${i}`) * 7;
      return <circle key={i} cx={x} cy={y} r={r} fill={c} opacity={0.85} style={{ filter: `drop-shadow(0 0 6px ${c})` }} />;
    })}
  </g>
);

// Éternuement : gouttelettes, traits de choc et « ATCHOUM ! ».
const Atchoum: React.FC<{ f: number; x: number; y: number; dir?: 1 | -1; size?: number; texte?: string; tx?: number; ty?: number }> = ({ f, x, y, dir = 1, size = 110, texte = "ATCHOUM !", tx, ty }) => {
  if (f < 0 || f > 36) return null;
  const k = ressort(f, 340, 9);
  const op = lin(f, 26, 36, 1, 0);
  const px = tx ?? x + dir * 250;
  const py = ty ?? y - 170;
  return (
    <g opacity={op}>
      {Array.from({ length: 16 }).map((_, i) => {
        const a = ((random(`ga${i}`) - 0.5) * 70 * Math.PI) / 180;
        const v = 14 + random(`gv${i}`) * 18;
        const t = Math.min(f, 18);
        const gx = x + dir * Math.cos(a) * v * t;
        const gy = y + Math.sin(a) * v * t + 0.4 * t * t;
        return <circle key={i} cx={gx} cy={gy} r={5 + random(`gr${i}`) * 7} fill="#CFF0FA" opacity={0.9} />;
      })}
      {Array.from({ length: 7 }).map((_, i) => {
        const a = ((i - 3) * 16 * Math.PI) / 180;
        const r0 = 40 + f * 6;
        return <line key={i} x1={x + dir * Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + dir * Math.cos(a) * (r0 + 60)} y2={y + Math.sin(a) * (r0 + 60)} stroke={CREME} strokeWidth={9} strokeLinecap="round" opacity={lin(f, 0, 14, 1, 0)} />;
      })}
      <text x={px} y={py} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={JAUNE} stroke={NOIR} strokeWidth={size * 0.16} paintOrder="stroke fill"
        transform={`translate(${px} ${py}) rotate(${-8 * dir}) scale(${0.3 + 0.7 * k}) translate(${-px} ${-py})`}>{texte}</text>
    </g>
  );
};

// Nuage de poivre aspiré par le nez (k de 0 à 1 : aspiré).
const NuagePoivre: React.FC<{ f: number; x: number; y: number; k: number; dir?: 1 | -1 }> = ({ f, x, y, k, dir = 1 }) => {
  if (k <= 0 || k >= 1) return null;
  return (
    <g>
      {Array.from({ length: 26 }).map((_, i) => {
        const a = random(`na${i}`) * Math.PI * 2;
        const r = (40 + random(`nr${i}`) * 110) * (1 - k);
        const cx = x + dir * 40 * (1 - k) + Math.cos(a + f / 10) * r;
        const cy = y + 90 * (1 - k) + Math.sin(a + f / 10) * r * 0.6;
        return <circle key={i} cx={cx} cy={cy} r={4 + random(`ns${i}`) * 5} fill={i % 3 ? "#3A2E26" : "#7A6656"} opacity={0.85} />;
      })}
    </g>
  );
};

// Boîte de pizza ouverte (repère local, centre de la boîte).
const Pizza: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -130 -20 L -110 -150 L 110 -150 L 130 -20 Z" fill="#D8BE8E" stroke={NOIR} strokeWidth={6} strokeLinejoin="round" />
    <text x={0} y={-74} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#C8413B">PIZZA</text>
    <rect x={-140} y={-22} width={280} height={44} rx={6} fill="#E8D2A8" stroke={NOIR} strokeWidth={6} />
    <ellipse cx={0} cy={-22} rx={118} ry={30} fill="#E8A040" stroke="#B06A20" strokeWidth={5} />
    <ellipse cx={0} cy={-24} rx={98} ry={22} fill="#D8503A" />
    {[[-50, -26], [10, -16], [55, -30], [-10, -34], [40, -16]].map(([px, py], i) => <ellipse key={i} cx={px} cy={py} rx={13} ry={6} fill="#9A2A22" />)}
    {[[-30, -20], [26, -28]].map(([px, py], i) => <ellipse key={`f${i}`} cx={px} cy={py} rx={10} ry={5} fill="#F4E8C8" />)}
  </g>
);

// Sac de poivre (repère local).
const SacPoivre: React.FC<{ s?: number; rot?: number }> = ({ s = 1, rot = 0 }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <path d="M -80 -120 L 80 -120 L 92 110 Q 0 126 -92 110 Z" fill="#B88A58" stroke={NOIR} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -80 -120 L -70 -146 L 70 -146 L 80 -120" fill="#9A7044" stroke={NOIR} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-66} y={-70} width={132} height={120} rx={10} fill={CREME} stroke={NOIR} strokeWidth={4} />
    <text x={0} y={-24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#2A2A30">POIVRE</text>
    <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={48} fill={ROUGE}>1 KG</text>
    {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={-70 + random(`sp${i}`) * 140} cy={64 + random(`sq${i}`) * 36} r={5} fill="#3A2E26" />)}
  </g>
);

// Icônes dans un rond crème (objets que le frère te prend).
const Icone: React.FC<{ type: "lit" | "manette" | "billet"; s?: number }> = ({ type, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={78} fill={CREME} stroke={NOIR} strokeWidth={6} />
    {type === "lit" && (
      <g>
        <rect x={-52} y={-8} width={104} height={30} rx={6} fill="#306CD8" />
        <rect x={-52} y={-40} width={14} height={76} rx={4} fill="#5A3A2A" />
        <rect x={38} y={-14} width={14} height={50} rx={4} fill="#5A3A2A" />
        <ellipse cx={-22} cy={-16} rx={18} ry={10} fill="#F4F4F8" stroke="#9A9AA8" strokeWidth={3} />
      </g>
    )}
    {type === "manette" && (
      <g>
        <path d="M -54 -16 Q -50 -30 -30 -30 L 30 -30 Q 50 -30 54 -16 L 62 26 Q 64 40 50 40 Q 40 40 30 22 L -30 22 Q -40 40 -50 40 Q -64 40 -62 26 Z" fill="#2A2A34" />
        <path d="M -38 -6 L -22 -6 M -30 -14 L -30 2" stroke="#F4F4F8" strokeWidth={6} strokeLinecap="round" />
        <circle cx={28} cy={-10} r={7} fill={ROUGE} />
        <circle cx={40} cy={2} r={7} fill={VERT} />
      </g>
    )}
    {type === "billet" && (
      <g transform="rotate(-8)">
        <rect x={-60} y={-32} width={120} height={64} rx={8} fill="#7AC28E" stroke="#2F7C47" strokeWidth={4} />
        <text x={0} y={14} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#1F4A2E">1 M €</text>
      </g>
    )}
  </g>
);

// Rouleau de scotch (repère de la main).
const Rouleau: React.FC = () => (
  <g>
    <circle r={34} fill="#D9C79A" stroke="#A8925E" strokeWidth={5} />
    <circle r={16} fill="#3A3030" />
    <path d="M 30 14 L 70 40 L 62 54 L 24 26 Z" fill="#E8D8AA" opacity={0.9} />
  </g>
);

// Fleur qui pousse.
const Fleur: React.FC<{ f: number; x: number; y: number; c: string; s?: number }> = ({ f, x, y, c, s = 1 }) => {
  if (f < 0) return null;
  const k = ressort(f, 160, 12);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M 0 0 Q 8 ${-60 * k} 0 ${-120 * k}`} stroke="#3E9A5A" strokeWidth={8} fill="none" />
      <ellipse cx={14} cy={-56 * k} rx={18 * k} ry={8 * k} fill="#3E9A5A" />
      <g transform={`translate(0 ${-120 * k}) scale(${k}) rotate(${f * 0.6})`}>
        {Array.from({ length: 6 }).map((_, j) => <ellipse key={j} cx={Math.cos(j * 1.047) * 24} cy={Math.sin(j * 1.047) * 24} rx={20} ry={14} transform={`rotate(${j * 60} ${Math.cos(j * 1.047) * 24} ${Math.sin(j * 1.047) * 24})`} fill={c} />)}
        <circle r={14} fill="#E8A030" />
      </g>
    </g>
  );
};

// Petites étoiles de vœu exaucé.
const Etincelles: React.FC<{ f: number; x: number; y: number; n?: number; r?: number }> = ({ f, x, y, n = 10, r = 160 }) => {
  if (f < 0 || f > 30) return null;
  const k = lin(f, 0, 30);
  return (
    <g opacity={1 - k}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + 0.3;
        const d = r * (0.3 + k);
        const sx = x + Math.cos(a) * d;
        const sy = y + Math.sin(a) * d;
        const t = 18 * (1 - k * 0.5);
        return <path key={i} d={`M ${sx} ${sy - t} L ${sx + t * 0.3} ${sy - t * 0.3} L ${sx + t} ${sy} L ${sx + t * 0.3} ${sy + t * 0.3} L ${sx} ${sy + t} L ${sx - t * 0.3} ${sy + t * 0.3} L ${sx - t} ${sy} L ${sx - t * 0.3} ${sy - t * 0.3} Z`} fill={JAUNE} style={{ filter: `drop-shadow(0 0 8px ${JAUNE})` }} />;
      })}
    </g>
  );
};

// ——— Le parc : héros au même cadrage (ouverture et fin) ———

const PARC_TOI = { x: 380, y: 1740, scale: 1.08 };
const POLLEN_N = 46;

// ——— Ouverture : tu éternues, une pizza tombe du ciel ———

export const Ouverture: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const tEt = Math.max(10, w(p, "s01", "eternues") + 4);
  const tPiz = w(p, "s01", "pizza");
  const tCiel = w(p, "s01", "ciel");
  const tInc = w(p, "s02", "inconnu");
  const tR = p.s.r1 ?? 80;
  const atterrit = tCiel + 4;
  const pose = withLean(poseAt(f, FPS, [[0, P.aah], [tEt, P.atch], [tEt + 12, P.debout], [atterrit - 8, P.porte], [tR + 14, P.porte]], 220), breathe(f, 0.6));
  const expr = exprAt(f, [[0, AAH], [tEt, ATCH], [tEt + 12, { ...E.choc, look: { x: 0.2, y: -1 } }], [atterrit, E.ebahi], [atterrit + 18, { ...E.joie, fx: { joues: true } }], [tR + 14, E.fier]]);
  const toi: Place = { ...PARC_TOI, facing: 1, pose };
  const b = bouche(toi);
  const main = jointWorld(toi, "handFront");
  const mainB = jointWorld(toi, "handBack");
  const cible = { x: (main.x + mainB.x) / 2 + 10, y: Math.min(main.y, mainB.y) - 4 };
  const kChute = lin(f, tPiz - 2, atterrit, 0, 1);
  const pzY = f < atterrit ? interpolate(kChute * kChute, [0, 1], [180, cible.y]) : cible.y + Math.sin((f - atterrit) / 2) * 6 * Math.max(0, 1 - (f - atterrit) / 14);
  const pzX = f < atterrit ? cible.x + 60 * (1 - kChute) : cible.x;
  const kP = ressort(f - tInc + 10, 160, 14);
  const passant: Place = { x: 1220 - 340 * kP, y: 1720, scale: 0.96, facing: -1, pose: kP < 0.95 ? walkPose(f) : withLean(poseAt(f, FPS, [[0, P.debout], [tR, P.pointe]]), breathe(f + 30, 0.6)) };
  const exprP = exprAt(f, [[0, { ...E.neutre, look: { x: -1, y: 0 } }], [tR, parle(f, tR, tR + 26, PARLE)], [tR + 26, E.joie]]);
  const tp = jointWorld(passant, "head");
  return (
    <AbsoluteFill>
      <Parc />
      <Svg>
        <Pollen f={f} n={POLLEN_N} />
        {f >= tPiz - 2 && <g transform={`translate(${pzX} ${pzY}) rotate(${f < atterrit ? (1 - kChute) * 30 : 0})`}><Pizza s={0.9} /></g>}
        {f >= tPiz - 2 && f < atterrit && <path d={`M ${pzX} ${pzY - 160} L ${pzX} ${pzY - 420}`} stroke={CREME} strokeWidth={6} strokeDasharray="20 22" opacity={0.5} />}
        <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 2)} />
        {f >= atterrit && <g transform={`translate(${pzX} ${pzY})`}><Pizza s={0.9} /></g>}
        <Atchoum f={f - tEt} x={b.x + 20} y={b.y} dir={1} tx={720} ty={760} size={120} />
        <Perso p={passant} look={PASSANT} expr={exprP} blink={blinkAt(f, 5)} />
        <Bulle x={tp.x - 150} y={tp.y - 300} k={ressort(f - tR, 280, 12)} lignes={["À TES", "SOUHAITS !"]} size={58} qx={110} qy={170} />
        <Etincelles f={f - tR - 4} x={cible.x} y={cible.y - 60} />
      </Svg>
    </AbsoluteFill>
  );
};

// ——— La règle ———

export const Regle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tSou = w(p, "s03", "souhaits");
  const tEx = w(p, "s03", "exauce");
  const tVoeu = w(p, "s03", "vœu");
  const tEt = w(p, "s03", "eternue");
  const toi: Place = { x: 200, y: 1790, scale: 0.78, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.regarde], [tEt, P.fier]]), breathe(f, 0.6)) };
  const expr = exprAt(f, [[0, { ...E.choc, look: { x: 0.8, y: -0.8 } }], [tVoeu, { ...E.ebahi, look: { x: 0.8, y: -0.8 } }], [tEt + 8, E.fier]]);
  const k1 = ressort(f - 2, 260, 11);
  const kPlus = ressort(f - tSou + 6, 300, 12);
  const k2 = ressort(f - tSou, 260, 11);
  const kEg = ressort(f - tEx, 300, 12);
  const k3 = ressort(f - tVoeu, 220, 11);
  return (
    <AbsoluteFill>
      <FondSchema />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 50%">
        <Svg>
          {k1 > 0.01 && (
            <g transform={`translate(540 560) scale(${k1}) rotate(-4)`}>
              <text textAnchor="middle" y={40} fontFamily={FONT} fontWeight={900} fontSize={120} fill={CREME} stroke={NOIR} strokeWidth={16} paintOrder="stroke fill">ATCHOUM</text>
            </g>
          )}
          {kPlus > 0.01 && <text x={540} y={720} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110 * kPlus} fill={JAUNE}>+</text>}
          <Bulle x={540} y={830} k={k2} lignes={["« À TES SOUHAITS »"]} size={60} qx={-160} qy={110} />
          {kEg > 0.01 && (
            <g transform={`translate(540 990) scale(${kEg})`}>
              <rect x={-70} y={-34} width={140} height={22} rx={11} fill={CREME} />
              <rect x={-70} y={12} width={140} height={22} rx={11} fill={CREME} />
            </g>
          )}
          {k3 > 0.01 && (
            <g transform={`translate(560 1170) scale(${k3})`}>
              <rect x={-330} y={-90} width={660} height={180} rx={40} fill="#1F3A2A" stroke={VERT} strokeWidth={10} />
              <text y={34} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={92} fill="#9BF0B8">VŒU EXAUCÉ</text>
            </g>
          )}
          <Etincelles f={f - tVoeu - 2} x={560} y={1170} n={12} r={300} />
          <Pop f={f - tEt} x={820} y={1300} text="POUR CELUI QUI ÉTERNUE" size={42} color={CREME} dur={60} rot={-3} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 1)} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Rhume des foins : quarante éternuements par jour, le plus puissant du monde ———

export const PollenPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tFoins = w(p, "s04", "foins");
  const tQua = w(p, "s04", "quarante");
  const tJour = w(p, "s04", "jour");
  const tPers = w(p, "s05", "personne");
  const tPuis = w(p, "s05", "puissante");
  // Rafale d'éternuements entre « quarante » et « jour ».
  const rafale = [tQua, tQua + 9, tQua + 18, Math.max(tQua + 27, tJour)];
  const dernier = rafale.filter((t) => f >= t - 6).pop();
  let pose: Pose;
  let expr: Expression;
  if (f < tFoins) {
    pose = P.debout;
    expr = { ...E.joie };
  } else if (f < tQua - 6) {
    pose = P.aah;
    expr = AAH;
  } else if (f < tPers) {
    const t = dernier ?? tQua;
    const loc = f - t;
    pose = loc < 0 ? P.aah : loc < 5 ? P.atch : P.aah;
    expr = loc < 0 ? AAH : loc < 6 ? ATCH : AAH;
  } else {
    pose = poseAt(f, FPS, [[tPers - 1, P.aah], [tPers, P.fier]], 200);
    expr = f < tPuis ? { ...E.fier } : { ...E.fier, fx: { joues: true, eclat: true } };
  }
  const toi: Place = { x: 470, y: 1760, scale: 1.12, facing: 1, pose: withLean(pose, breathe(f, 0.6)) };
  const b = bouche(toi);
  const kN = lin(f, tFoins - 6, tFoins + 10);
  const kC = ressort(f - tPuis, 220, 10);
  const nb = Math.min(40, Math.floor(lin(f, tQua, tJour + 10, 0, 40)));
  const kCompteur = ressort(f - tQua, 260, 12);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.06} to={1.12} origin="45% 60%">
        <Parc blur={12} />
        <Svg>
          <Pollen f={f + 200} n={POLLEN_N + 30} vers={{ x: b.x + 40, y: b.y - 40, k: kN * 0.55 }} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 3)} tete={<Couronne k={kC} />} />
          {f >= tQua - 6 && f < tPers && rafale.map((t, i) => <Atchoum key={i} f={f - t} x={b.x + 20} y={b.y} dir={1} size={70} tx={760 + (i % 2) * 120 - 60} ty={640 + i * 110} />)}
          {kCompteur > 0.01 && (
            <g transform={`translate(250 ${640}) scale(${kCompteur}) rotate(-4)`}>
              <rect x={-190} y={-80} width={380} height={160} rx={30} fill="#18202C" stroke={JAUNE} strokeWidth={8} />
              <text x={0} y={-22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={JAUNE}>ATCHOUMS / JOUR</text>
              <text x={0} y={58} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill="#F4F4F8">×{nb}</text>
            </g>
          )}
          <Fixe f={f - tPuis} x={540} y={1110} text="40 VŒUX PAR JOUR" size={74} rot={-4} />
          <Etincelles f={f - tPuis} x={b.x} y={b.y - 260} n={10} r={180} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Carte : la boîte de mouchoirs ———

const FondMouchoir: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, #1B2238 0%, #22283F 50%, #171C2E 100%)" }}>
    <Svg>
      {Array.from({ length: 36 }).map((_, i) => {
        const x = (i % 6) * 190 + ((Math.floor(i / 6) % 2) * 95) + 40;
        const y = Math.floor(i / 6) * 300 + 140;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(i * 37) % 60 - 30})`} opacity={0.1} fill="#F2B8CC">
            {i % 2 === 0 ? (
              <g>{Array.from({ length: 5 }).map((_, j) => <circle key={j} cx={Math.cos(j * 1.256) * 16} cy={Math.sin(j * 1.256) * 16} r={13} />)}</g>
            ) : (
              <path d="M -26 -10 Q 0 -30 26 -10 L 20 24 Q 0 34 -20 24 Z" fill="#CFF0FA" />
            )}
          </g>
        );
      })}
    </Svg>
  </AbsoluteFill>
);

export const CarteMouchoir: React.FC<PlanProps & { n: number; sujet: string; mot: string; couleur: string; idc: string; qui: string; look: Look; expr: Expression; tampon: string; tamponC: string }> = (p) => {
  const { f, d, n, sujet, mot, couleur, idc, qui, look, expr, tampon, tamponC } = p;
  const kB = ressort(f + 2, 170, 11);
  const kT = ressort(f - 6, 110, 14);
    const tSujet = Math.min(Math.max(w(p, idc, mot, 0) - 2, 10), d - 26);
  const kS = ressort(f - tSujet, 260, 11);
  const tQui = Math.min(tSujet + 8, d - 20);
  const kQ = ressort(f - tQui, 260, 12);
  const tFin = Math.min(tSujet + 16, d - 12);
  const X = 540;
  const BOX_Y = 1090;
  const haut = 590;
  const balance = Math.sin(f / 8) * 2.5 * (1 - lin(f, 0, 40));
  const sway = Math.sin(f / 11) * 2;
  const ws = sujet.length * 38 + 90;
  return (
    <AbsoluteFill>
      <FondMouchoir />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%" shake={f >= 4 && f < 10 ? 10 * (1 - (f - 4) / 6) : 0}>
        <Svg>
          <g transform={`translate(${X} ${BOX_Y - (1 - kB) * 1500}) rotate(${-2 + balance})`}>
            {/* mouchoir qui sort de la boîte */}
            <g transform={`translate(0 ${(1 - kT) * haut}) rotate(${sway})`}>
              <path d={`M -250 0 L -262 ${-haut + 80} Q -200 ${-haut + 30} -130 ${-haut + 60} Q -60 ${-haut + 10} 0 ${-haut + 50} Q 70 ${-haut} 130 ${-haut + 50} Q 200 ${-haut + 20} 262 ${-haut + 70} L 250 0 Z`}
                fill="#000" opacity={0.25} transform="translate(14 14)" />
              <path d={`M -250 0 L -262 ${-haut + 80} Q -200 ${-haut + 30} -130 ${-haut + 60} Q -60 ${-haut + 10} 0 ${-haut + 50} Q 70 ${-haut} 130 ${-haut + 50} Q 200 ${-haut + 20} 262 ${-haut + 70} L 250 0 Z`}
                fill="#FBF8F2" stroke="#C8C2B4" strokeWidth={5} />
              <path d={`M -120 -40 L -126 ${-haut + 90} M 120 -40 L 126 ${-haut + 90}`} stroke="#E8E2D4" strokeWidth={4} />
              <text x={0} y={-haut + 180} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={104} fill="#2E4870" transform={`rotate(-4 0 ${-haut + 150})`}>VŒU N°{n}</text>
              {kS > 0.01 && (
                <g transform={`translate(0 ${-haut + 300}) scale(${kS}) rotate(-3)`}>
                  <rect x={-ws / 2} y={-50} width={ws} height={100} rx={50} fill={couleur} stroke={NOIR} strokeWidth={8} />
                  <text y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill="#FFFFFF" stroke={NOIR} strokeWidth={9} paintOrder="stroke fill">{sujet}</text>
                </g>
              )}
              {kQ > 0.01 && (
                <g transform={`translate(0 ${-haut + 450}) scale(${kQ})`} opacity={Math.min(1, kQ * 1.5)}>
                  <text x={-215} y={-8} fontFamily={FONT} fontWeight={800} fontSize={34} fill="#6A6A78">QUI ÉTERNUE :</text>
                  <text x={-215} y={44} fontFamily={FONT} fontWeight={900} fontSize={50} fill="#1F2A44">{qui}</text>
                  <g transform="translate(168 8)">
                    <Avatar id={`m${n}`} look={look} expr={expr} r={66} f={f} fond="#2E3A58" />
                  </g>
                </g>
              )}
            </g>
            {/* boîte */}
            <rect x={-320} y={-10} width={640} height={300} rx={26} fill="#000" opacity={0.35} transform="translate(16 20)" />
            <rect x={-320} y={-10} width={640} height={300} rx={26} fill="#8FB3E8" stroke={NOIR} strokeWidth={9} />
            <rect x={-320} y={170} width={640} height={60} fill="#5F86C4" />
            {Array.from({ length: 7 }).map((_, i) => (
              <g key={i} transform={`translate(${-270 + i * 90} ${110 + (i % 2) * 20})`}>
                {Array.from({ length: 5 }).map((_, j) => <circle key={j} cx={Math.cos(j * 1.256) * 12} cy={Math.sin(j * 1.256) * 12} r={10} fill={i % 2 ? "#F2B8CC" : "#FBF8F2"} />)}
                <circle r={6} fill="#E8A030" />
              </g>
            ))}
            <ellipse cx={0} cy={-10} rx={250} ry={28} fill="#2A3450" stroke={NOIR} strokeWidth={6} />
            <path d="M -250 -10 Q 0 -30 250 -10" stroke="#FBF8F2" strokeWidth={22} fill="none" opacity={kT > 0.1 ? 1 : 0} />
            <text x={0} y={262} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#1F2A44" letterSpacing={6}>MOUCHOIRS</text>
          </g>
          <TamponSvg f={f - tFin} x={X + 10} y={BOX_Y + 130} text={tampon} size={tampon.length > 10 ? 62 : 84} angle={-10} color={tamponC} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Vœu 1 : ta mère dit « à tes souhaits », un million sur ton compte ———

export const Mere: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tAt = Math.max(12, w(p, "s06", "atchoum") + 3);
  const tMere = w(p, "s06", "mere");
  const tR = p.s.r2 ?? 60;
  const tMil = w(p, "s07", "million");
  const tCpt = w(p, "s07", "compte");
  const poseT = poseAt(f, FPS, [...eternuePose(tAt, P.debout, P.debout), [tR + 4, P.regarde], [tMil, P.bras]], 220);
  const exprT = exprAt(f, [...eternueExpr(tAt, E.neutre, { ...E.neutre, look: { x: 1, y: 0 } }), [tMil - 6, { ...E.ebahi, look: { x: 1, y: -1 } }], [tCpt + 4, { ...E.fier, fx: { joues: true, eclat: true } }]]);
  const toi: Place = { x: 280, y: 1760, scale: 1.0, facing: 1, pose: withLean(poseT, breathe(f, 0.6)) };
  const mere: Place = { x: 830, y: 1760, scale: 0.98, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tient], [tR, P.pointe], [tMil, P.surpris]]), breathe(f + 20, 0.6)) };
  const exprM = exprAt(f, [[0, { ...E.neutre, look: { x: -1, y: 0 } }], [tR, parle(f, tR, tR + 22, PARLE)], [tR + 22, E.joie], [tMil + 4, E.choc]]);
  const b = bouche(toi);
  const tm = jointWorld(mere, "head");
  const kTel = ressort(f - tMil + 8, 220, 13);
  const solde = f < tMil ? 12.4 : Math.min(1000000, 12.4 + 1000000 * lin(f, tMil, tCpt + 10) ** 2);
  const txt = f < tMil ? "12,40 €" : `${String(Math.floor(solde)).replace(/\B(?=(\d{3})+(?!\d))/g, " ")} €`;
  return (
    <AbsoluteFill>
      <Cuisine blur={14} />
      <AbsoluteFill style={{ background: "rgba(10,10,24,0.22)" }} />
      <Camera f={f} d={d} from={1} to={1.06} origin="45% 60%">
        <Svg>
          <Perso p={mere} look={MERE} expr={exprM} blink={blinkAt(f, 6)} held={f < tR ? <g transform="rotate(-20)"><rect x={-26} y={-34} width={52} height={60} rx={8} fill="#E8E2D4" stroke={NOIR} strokeWidth={4} /><path d="M 26 -20 Q 46 -4 26 12" stroke="#E8E2D4" strokeWidth={7} fill="none" /></g> : undefined} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
          <Atchoum f={f - tAt} x={b.x + 20} y={b.y} dir={1} tx={560} ty={720} size={110} />
          <Fixe f={f - tMere} x={tm.x - 30} y={tm.y - 190} text="PAR RÉFLEXE" size={44} color={CREME} fin={tR - tMere + 4} />
          <Bulle x={tm.x - 170} y={tm.y - 300} k={ressort(f - tR, 280, 12) * lin(f, tMil - 6, tMil, 1, 0)} lignes={["À TES", "SOUHAITS."]} size={56} qx={130} qy={170} />
          <Tel x={560} y={860} s={kTel * 0.95} rot={-4} ecran="#0E2A1C">
            <rect x={-140} y={-272} width={280} height={90} fill="#1F6A3E" />
            <text x={0} y={-212} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#F4F4F8">MA BANQUE</text>
            <text x={0} y={-90} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#9BC8AA">SOLDE</text>
            <text x={0} y={-20} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={txt.length > 9 ? 40 : 50} fill={f >= tMil ? "#9BF0B8" : "#F4F4F8"}>{txt}</text>
            {f >= tCpt && <text x={0} y={80} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill={JAUNE}>+ 1 000 000 €</text>}
            {f >= tCpt && <text x={0} y={130} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#9BC8AA">« À TES SOUHAITS »</text>}
          </Tel>
          {f >= tCpt && <Confettis f={f - tCpt} n={50} burst={{ x: 560, y: 860 }} />}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Le petit frère a tout vu ; le lendemain, un kilo de poivre ———

const Porte: React.FC<{ x: number; ouvre: number }> = ({ x, ouvre }) => (
  <g>
    <rect x={x - 130} y={1120} width={260} height={660} fill="#0E0C14" />
    <rect x={x - 146} y={1104} width={292} height={680} fill="none" stroke="#5A4636" strokeWidth={20} />
  </g>
);
const Battant: React.FC<{ x: number; ouvre: number }> = ({ x, ouvre }) => {
  const larg = 260 * (1 - 0.72 * ouvre);
  return (
    <g>
      <path d={`M ${x + 130 - larg} ${1120 + 30 * ouvre} L ${x + 130} 1120 L ${x + 130} 1780 L ${x + 130 - larg} ${1780 - 30 * ouvre} Z`} fill="#8A6A4E" stroke={NOIR} strokeWidth={6} />
      <circle cx={x + 130 - larg + 26} cy={1470} r={12} fill="#D8B860" />
    </g>
  );
};

export const Frere: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tPorte = w(p, "s08", "porte");
  const tFrere = w(p, "s08", "frere");
  const tVu = w(p, "s08", "vu");
  const tLend = p.s.s09 ?? 80;
  const tKilo = w(p, "s09", "kilo");
  const tPoiv = w(p, "s09", "poivre");
  const PX = 830;
  const ouvre = lin(f, tPorte - 6, tPorte + 8, 0.3, 0.7);
  const entre = lin(f, tLend + 2, tKilo - 2);
  const scF = 0.78;
  const frere: Place = f < tLend
    ? { x: PX - 50, y: 1700, scale: scF, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.regarde], [tVu, P.tient]]), breathe(f, 0.5)) }
    : { x: PX - 50 - 180 * entre, y: 1700, scale: scF, facing: -1, pose: entre < 1 ? walkPose(f) : withLean(poseAt(f, FPS, [[0, P.sac], [tPoiv, P.sac]]), breathe(f, 0.5)) };
  const exprF = exprAt(f, [[0, { ...E.sournois, look: { x: -1, y: 0 } }], [tVu, { ...E.sournois, fx: { eclat: true } }], [tLend, E.sournois], [tPoiv, { ...E.fier }]]);
  const toi: Place = { x: 250, y: 1760, scale: 1.0, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.tient], [tVu, P.surpris], [tLend, P.debout], [tPoiv, P.panique]]), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, { ...E.fier, look: { x: 0.4, y: 0.6 } }], [tVu, { ...E.choc, look: { x: 1, y: 0 } }], [tVu + 10, { ...E.panique, look: { x: 1, y: 0 } }], [tLend, { ...E.inquiet, look: { x: 1, y: 0 } }], [tPoiv, { ...E.panique, look: { x: 1, y: 0.2 } }]]);
  const tf = jointWorld(frere, "head");
  const billets = (
    <g transform="rotate(-30)">
      {[0, 1, 2].map((i) => <rect key={i} x={-46 + i * 8} y={-26 - i * 8} width={92} height={50} rx={6} fill="#7AC28E" stroke="#2F7C47" strokeWidth={3} />)}
    </g>
  );
  return (
    <AbsoluteFill>
      <Salon blur={14} />
      <AbsoluteFill style={{ background: "rgba(10,10,24,0.25)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="60% 60%">
        <Svg>
          <Porte x={PX} ouvre={ouvre} />
          {f < tLend && <Perso p={frere} look={FRERE} expr={exprF} blink={blinkAt(f, 4)} />}
          {f < tLend && <Battant x={PX} ouvre={ouvre} />}
          {f >= tLend && <Battant x={PX} ouvre={0.7} />}
          {f >= tLend && <Perso p={frere} look={FRERE} expr={exprF} blink={blinkAt(f, 4)} held={<g transform="translate(20 90)"><SacPoivre s={0.85} rot={8} /></g>} />}
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} held={f < tLend ? billets : undefined} />
          {f < tLend && <Pop f={f - tVu} x={tf.x - 40} y={tf.y - 160} text="IL A TOUT VU" size={56} dur={50} rot={-5} />}
          <Fixe f={f - tLend} x={540} y={620} text="LE LENDEMAIN" size={60} color={CREME} fin={tKilo - tLend} />
          <TamponSvg f={f - tPoiv} x={600} y={800} text="1 KG DE POIVRE" size={64} angle={-8} color={JAUNE} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Vœu 2 : le frère éternue au poivre et te prend tout ———

export const Poivre: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ts = [0, 1, 2].map((i) => w(p, "s10", "atchoum", i) + 3);
  ts[0] = Math.max(ts[0], 14);
  const objets: ("lit" | "manette" | "billet")[] = ["lit", "manette", "billet"];
  const tVols = [w(p, "s10", "chambre"), w(p, "s10", "console"), w(p, "s10", "million")];
  const tRef = w(p, "s11", "reflexe");
  const tChaque = w(p, "s11", "chaque");
  const scF = 0.78;
  const dernier = ts.filter((t) => f >= t - 14).pop();
  const loc = dernier === undefined ? -99 : f - dernier;
  const poseF = dernier === undefined ? P.sniff : loc < 0 ? P.sniff : loc < 12 ? P.atch : P.fier;
  const exprF: Expression = dernier === undefined ? AAH : loc < 0 ? AAH : loc < 10 ? ATCH : { ...E.sournois, fx: { joues: true } };
  const frere: Place = { x: 200, y: 1690, scale: scF, facing: 1, pose: withLean(poseAt(f, FPS, [[0, poseF], [Math.max(0, (dernier ?? 0) + (loc >= 0 && loc < 12 ? 0 : 12)), poseF]], 260), breathe(f, 0.5)) };
  const mere: Place = { x: 560, y: 1640, scale: 0.72, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tient], [ts[0], P.pointe]]), breathe(f + 20, 0.5)) };
  const toi: Place = { x: 860, y: 1770, scale: 1.0, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.surpris], [tVols[1], P.rage], [tRef, P.pointe]]), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, { ...E.choc, look: { x: -1, y: 0 } }], [tVols[0] + 6, { ...E.panique, look: { x: -1, y: 0 } }], [tVols[1] + 6, { ...E.rage, look: { x: -1, y: 0 } }], [tVols[2] + 6, { ...E.rage, fx: { veine: true, sueur: true } }]]);
  const bulleOn = ts.find((t) => f >= t + 4 && f < t + 30);
  const exprM = bulleOn !== undefined ? parle(f, bulleOn + 4, bulleOn + 20, PARLE) : f >= tRef ? { ...E.joie } : { ...E.neutre, look: { x: -1, y: 0 } };
  const bf = bouche(frere);
  const tm = jointWorld(mere, "head");
  const tt = jointWorld(toi, "head");
  const tfh = jointWorld(frere, "head");
  return (
    <AbsoluteFill>
      <Salon blur={14} />
      <AbsoluteFill style={{ background: "rgba(10,10,24,0.25)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 60%">
        <Svg>
          <Perso p={mere} look={MERE} expr={exprM} blink={blinkAt(f, 6)} />
          <Perso p={frere} look={FRERE} expr={exprF} blink={blinkAt(f, 4)} held={<g transform="translate(10 60)"><SacPoivre s={0.5} rot={10} /></g>} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
          {ts.map((t, i) => <NuagePoivre key={`n${i}`} f={f} x={bf.x + 10} y={bf.y} k={lin(f, t - 22, t - 2)} />)}
          {ts.map((t, i) => <Atchoum key={`a${i}`} f={f - t} x={bf.x + 10} y={bf.y} dir={1} size={78} tx={300 + i * 30} ty={720 + i * 60} />)}
          {ts.map((t, i) => (
            <Bulle key={`b${i}`} x={tm.x + 60} y={tm.y - 230} k={ressort(f - t - 4, 300, 12) * lin(f, t + 26, t + 30, 1, 0)} lignes={["À TES SOUHAITS"]} size={46} qx={-40} qy={120} rot={(i - 1) * 4} />
          ))}
          {/* objets qui volent de toi à ton frère */}
          {objets.map((o, i) => {
            const t0 = tVols[i];
            if (f < t0 - 4) return null;
            const k = lin(f, t0 + 4, t0 + 20);
            const x0 = tt.x - 20;
            const y0 = tt.y - 220;
            const x1 = tfh.x + 40 + i * 30;
            const y1 = tfh.y - 230 - i * 150;
            const x = x0 + (x1 - x0) * k;
            const y = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 220;
            return <g key={o} transform={`translate(${x} ${y}) scale(${ressort(f - t0 + 4, 300, 12) * 0.9}) rotate(${k * 360 * (k < 1 ? 1 : 0)})`}><Icone type={o} /></g>;
          })}
          <Pop f={f - tVols[2] - 18} x={tt.x - 20} y={tt.y - 230} text="0 €" size={80} color={ROUGE} dur={40} />
          {f >= tRef && [0, 1, 2].map((i) => (
            <Bulle key={`r${i}`} x={tm.x - 120 + i * 130} y={tm.y - 230 - i * 110} k={ressort(f - tChaque + 12 - i * 6, 300, 12)} lignes={["À TES SOUHAITS"]} size={30} qx={-30 + i * -30} qy={110 + i * 60} rot={(i - 1) * 6} />
          ))}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Interdiction : du scotch sur toutes les bouches ———

export const Interdit: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tInt = w(p, "s12", "interdis");
  const tMai = w(p, "s12", "maison");
  const tSco = w(p, "s12", "scotch");
  const tBou = w(p, "s12", "bouches");
  const kS = ressort(f - tInt + 4, 220, 11);
  const mere: Place = { x: 610, y: 1770, scale: 0.95, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tSco, P.gene]]), breathe(f + 20, 0.5)) };
  const frere: Place = { x: 880, y: 1690, scale: 0.78, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.sac], [tBou, P.surpris]]), breathe(f, 0.5)) };
  const toi: Place = { x: 250, y: 1770, scale: 1.0, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.pointe], [tSco - 6, P.tient], [tBou + 10, P.fier]]), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, { ...E.rage, look: { x: 1, y: 0 } }], [tSco, { ...E.sournois }], [tBou + 10, { ...E.fier }]]);
  const exprM = exprAt(f, [[0, { ...E.choc, look: { x: -1, y: 0 } }], [tSco + 6, { ...E.gene, mouth: "trait" }]]);
  const exprF = exprAt(f, [[0, { ...E.sournois, look: { x: -1, y: 0 } }], [tBou + 4, { ...E.choc, mouth: "trait", look: { x: -1, y: 0 } }]]);
  return (
    <AbsoluteFill>
      <Salon blur={14} />
      <AbsoluteFill style={{ background: "rgba(10,10,24,0.28)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 55%">
        <Svg>
          {kS > 0.01 && (
            <g transform={`translate(540 ${700}) scale(${kS}) rotate(${-4 + Math.sin(f / 10) * 1.5})`}>
              <circle r={250} fill="#F4F4F8" stroke={ROUGE} strokeWidth={46} />
              <line x1={-176} y1={-176} x2={176} y2={176} stroke={ROUGE} strokeWidth={46} />
              <text x={0} y={-22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#1F2A44" stroke="#F4F4F8" strokeWidth={14} paintOrder="stroke fill">À TES</text>
              <text x={0} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill="#1F2A44" stroke="#F4F4F8" strokeWidth={14} paintOrder="stroke fill">SOUHAITS</text>
            </g>
          )}
          <Fixe f={f - tMai} x={540} y={1050} text="INTERDIT À LA MAISON" size={52} color={CREME} rot={-3} />
          <Perso p={mere} look={MERE} expr={exprM} blink={blinkAt(f, 6)} tete={<Scotch k={lin(f, tSco + 2, tSco + 12)} />} />
          <Perso p={frere} look={FRERE} expr={exprF} blink={blinkAt(f, 4)} tete={<Scotch k={lin(f, tBou, tBou + 10)} />} held={<g transform="translate(10 60)"><SacPoivre s={0.5} rot={10} /></g>} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} held={<Rouleau />} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Dimanche, Mamie arrive ; ton frère éternue ; ton rhume des foins disparaît ———

export const Mamie: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tDim = w(p, "s13", "dimanche");
  const tMamie = w(p, "s13", "mamie");
  const tEt = Math.max(w(p, "s13", "eternue") + 3, 30);
  const tR = p.s.r3 ?? 80;
  const tVoeu = w(p, "s14", "vœu");
  const tConc = w(p, "s14", "concurrence");
  const tRhume = w(p, "s14", "rhume");
  const tDisp = w(p, "s14", "disparait");
  const kM = lin(f, tMamie - 4, tMamie + 22);
  const mamie: Place = { x: 1160 - 330 * kM, y: 1770, scale: 0.94, facing: -1, pose: kM < 1 ? walkPose(f, 0.28) : withLean(poseAt(f, FPS, [[0, P.ecarte], [tR, P.ecarte], [tVoeu, P.debout]]), breathe(f + 40, 0.5)) };
  const exprMa = exprAt(f, [[0, MAMIE_E], [tR, parle(f, tR, tR + 34, MAMIE_E)], [tR + 34, MAMIE_E]]);
  const scF = 0.78;
  const poseF = poseAt(f, FPS, [[0, P.sac], [tEt - 14, P.sniff], [tEt, P.atch], [tEt + 14, P.sac], [tVoeu, P.fier]], 240);
  const frere: Place = { x: 540, y: 1690, scale: scF, facing: 1, pose: withLean(poseF, breathe(f, 0.5)) };
  const exprF = exprAt(f, [[0, { ...E.sournois, look: { x: 1, y: 0 } }], [tEt - 14, AAH], [tEt, ATCH], [tEt + 12, { ...E.sournois, look: { x: 1, y: 0 } }], [tVoeu, { ...E.sournois, fx: { joues: true } }]]);
  const toi: Place = { x: 230, y: 1770, scale: 1.0, facing: 1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [tEt, P.panique], [tVoeu, P.regarde], [tDisp, P.joues]]), breathe(f, 0.6)) };
  const exprT = exprAt(f, [[0, { ...E.neutre, look: { x: 1, y: 0 } }], [tMamie + 10, { ...E.inquiet, fx: { sueur: true }, look: { x: 1, y: 0 } }], [tEt, { ...E.panique, look: { x: 1, y: 0 } }], [tVoeu, { ...E.inquiet, fx: { sueur: true }, look: { x: 1, y: -0.5 } }], [tDisp, { ...E.panique, fx: { sueur: true, eclat: true } }]]);
  const bf = bouche(frere);
  const tma = jointWorld(mamie, "head");
  const tfh = jointWorld(frere, "head");
  const tt = jointWorld(toi, "head");
  const kFuite = lin(f, tDisp - 2, tDisp + 28);
  return (
    <AbsoluteFill>
      <Salon blur={14} />
      <AbsoluteFill style={{ background: "rgba(10,10,24,0.22)" }} />
      <Camera f={f} d={d} from={1} to={1.05} origin="45% 60%">
        <Svg>
          <Fixe f={f - tDim} x={540} y={600} text="DIMANCHE" size={70} color={CREME} fin={tEt - tDim} />
          <Perso p={mamie} look={MAMIE} expr={exprMa} blink={blinkAt(f, 7)} />
          <Perso p={frere} look={FRERE} expr={exprF} blink={blinkAt(f, 4)} held={<g transform="translate(10 60)"><SacPoivre s={0.5} rot={10} /></g>} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} />
          <NuagePoivre f={f} x={bf.x + 10} y={bf.y} k={lin(f, tEt - 22, tEt - 2)} />
          <Atchoum f={f - tEt} x={bf.x + 10} y={bf.y} dir={1} size={84} tx={680} ty={980} />
          <Bulle x={tma.x - 150} y={tma.y - 320} k={ressort(f - tR, 280, 12) * lin(f, tVoeu - 4, tVoeu, 1, 0)} lignes={["À TES SOUHAITS,", "MON POUSSIN !"]} size={46} qx={130} qy={190} />
          <BullePensee x={tfh.x + 60} y={tfh.y - 420} k={ressort(f - tVoeu, 240, 12)} lignes={f >= tConc - 4 ? ["PLUS DE", "CONCURRENCE"] : ["MON VŒU :"]} size={48} tx={-60} ty={300} />
          {f >= tRhume - 6 && kFuite < 1 && (
            <g transform={`translate(${tt.x + 40 + 800 * kFuite} ${tt.y - 30 - 180 * kFuite + Math.sin(kFuite * 9) * 30}) scale(${1 - 0.4 * kFuite})`} opacity={1 - lin(kFuite, 0.8, 1)}>
              <circle r={90} fill="#F5DC6A" opacity={0.35} />
              {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={Math.cos(i + f / 6) * 60} cy={Math.sin(i * 1.7 + f / 6) * 50} r={10} fill="#F5DC6A" style={{ filter: "drop-shadow(0 0 6px #F5DC6A)" }} />)}
              <text y={-120} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={JAUNE} stroke={NOIR} strokeWidth={7} paintOrder="stroke fill">TON RHUME DES FOINS</text>
            </g>
          )}
          <TamponSvg f={f - tDisp - 8} x={tt.x + 90} y={tt.y - 190} text="SUPPRIMÉ" size={60} angle={-8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Guéri : le pollen ne fait plus rien, tu pleures ———

export const Gueri: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tFl = w(p, "s15", "fleurs");
  const tPol = w(p, "s15", "pollen");
  const tRien = w(p, "s15", "rien");
  const tPlus = w(p, "s15", "plus");
  const tGu = w(p, "s16", "gueri");
  const tPl = w(p, "s16", "pleures");
  const pose = poseAt(f, FPS, [[0, P.ecarte], [tPol, P.aah], [tRien + 6, P.debout], [tGu - 6, P.debout], [tPl, P.pleure]], 200);
  const expr = exprAt(f, [[0, { ...E.joie }], [tPol, AAH], [tRien + 6, { ...E.neutre, lid: 0.5, browTilt: -10 }], [tPlus + 4, { ...E.inquiet, mouth: "trait" }], [tGu, { ...E.choc }], [tPl - 2, E.sanglots]]);
  const toi: Place = { ...PARC_TOI, x: 500, facing: 1, pose: withLean(pose, breathe(f, 0.6)) };
  const b = bouche(toi);
  const kV = lin(f, tPol - 10, tPol + 12);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.08} origin="45% 60%">
        <Parc blur={10} />
        <Svg>
          {[[120, 1880, "#F2A2BE"], [300, 1900, "#F5D060"], [760, 1890, "#C8A2E8"], [940, 1870, "#F2A2BE"], [660, 1910, "#F4F0E8"]].map(([x, y, c], i) => (
            <Fleur key={i} f={f - tFl + 6 - i * 4} x={x as number} y={y as number} c={c as string} s={1.3} />
          ))}
          <Pollen f={f + 400} n={POLLEN_N + 40} vers={{ x: b.x + 30, y: b.y - 30, k: kV * 0.75 }} />
          <Perso p={toi} look={TOI} expr={expr} blink={blinkAt(f, 3)} />
          {f >= tRien + 6 && f < tGu && <Bulle x={b.x + 210} y={b.y - 280} k={ressort(f - tRien - 6, 280, 12)} lignes={["…"]} size={80} qx={-130} qy={150} />}
          <Fixe f={f - tPlus} x={800} y={620} text="0 ATCHOUM" size={70} color={ROUGE} rot={4} fin={tGu - tPlus} />
          <TamponSvg f={f - tGu} x={540} y={700} text="GUÉRI" size={110} color={VERT} angle={-8} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— Vœu 3 : tu voles le poivre, Mamie dit « à tes souhaits » ———

export const Revanche: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tVol = w(p, "s17", "voles");
  const tMamie = w(p, "s17", "mamie");
  const tResp = w(p, "s17", "respires");
  const tAt = w(p, "s17", "atchoum") + 2;
  const tR = p.s.r4 ?? d - 30;
  const poseT = poseAt(f, FPS, [[0, P.debout], [tVol, P.tient], [tResp, P.sniff], [tAt - 14, P.aah], [tAt, P.atch], [tAt + 14, P.fier]], 220);
  const exprT = exprAt(f, [[0, { ...E.concentre, look: { x: 1, y: 0.4 } }], [tVol, { ...E.sournois }], [tResp, { ...AAH }], [tAt, ATCH], [tAt + 12, { ...E.fier }]]);
  const toi: Place = { x: 330, y: 1770, scale: 1.04, facing: 1, pose: withLean(poseT, breathe(f, 0.6)) };
  const mamie: Place = { x: 850, y: 1770, scale: 0.94, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.tient], [tAt, P.surpris], [tR, P.ecarte]]), breathe(f + 40, 0.5)) };
  const exprMa = exprAt(f, [[0, { ...MAMIE_E, look: { x: -1, y: 0 } }], [tAt + 2, E.choc], [tR, parle(f, tR, tR + 24, MAMIE_E)], [tR + 24, MAMIE_E]]);
  const b = bouche(toi);
  const tma = jointWorld(mamie, "head");
  const tt = jointWorld(toi, "head");
  const sacX = 640;
  const kPris = lin(f, tVol - 2, tVol + 6);
  return (
    <AbsoluteFill>
      <Salon blur={14} />
      <AbsoluteFill style={{ background: "rgba(10,10,24,0.25)" }} />
      <Camera f={f} d={d} from={1} to={1.06} origin="40% 60%" shake={f >= tAt && f < tAt + 8 ? 18 : 0}>
        <Svg>
          <rect x={sacX - 120} y={1560} width={240} height={30} rx={8} fill="#4A3628" />
          <rect x={sacX - 100} y={1590} width={20} height={170} fill="#3A2A20" />
          <rect x={sacX + 80} y={1590} width={20} height={170} fill="#3A2A20" />
          {kPris < 1 && <g transform={`translate(${sacX} ${1480 - 40 * kPris})`} opacity={1 - kPris}><SacPoivre s={0.5} /></g>}
          <Perso p={mamie} look={MAMIE} expr={exprMa} blink={blinkAt(f, 7)} held={<g transform="rotate(-20)"><rect x={-24} y={-30} width={48} height={54} rx={8} fill="#E8E2D4" stroke={NOIR} strokeWidth={4} /><path d="M 24 -18 Q 42 -4 24 10" stroke="#E8E2D4" strokeWidth={7} fill="none" /></g>} />
          <Perso p={toi} look={TOI} expr={exprT} blink={blinkAt(f, 2)} held={f >= tVol && f < tAt ? <g transform="translate(10 60)"><SacPoivre s={0.5} rot={10} /></g> : undefined} />
          <Pop f={f - tVol - 4} x={tt.x + 30} y={tt.y - 200} text="CHUT…" size={58} color={CREME} dur={36} rot={-6} />
          <NuagePoivre f={f} x={b.x + 10} y={b.y} k={lin(f, tResp, tAt - 2)} />
          <Atchoum f={f - tAt} x={b.x + 20} y={b.y} dir={1} size={150} tx={560} ty={820} />
          <Bulle x={tma.x - 150} y={tma.y - 300} k={ressort(f - tR, 280, 12)} lignes={["À TES", "SOUHAITS !"]} size={58} qx={130} qy={170} />
        </Svg>
      </Camera>
      {f >= tAt && f < tAt + 5 && <Flash f={f - tAt} dur={5} />}
    </AbsoluteFill>
  );
};

// ——— Fin : ton vœu le plus malin, retrouver ton rhume des foins (boucle sur l'ouverture) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tVoeu = w(p, "s18", "vœu");
  const tRet = w(p, "s18", "retrouver");
  const tFoins = w(p, "s18", "foins");
  const tAah = d - 20;
  const pose = withLean(poseAt(f, FPS, [[0, P.fier], [tRet, P.regarde], [tFoins + 4, P.bras], [tAah, P.aah]], 200), breathe(f, 0.6));
  const expr = exprAt(f, [[0, { ...E.fier }], [tVoeu, { ...E.sournois }], [tFoins + 4, { ...E.joie, fx: { joues: true } }], [tAah, AAH]]);
  const toi: Place = { ...PARC_TOI, facing: 1, pose };
  const t = jointWorld(toi, "head");
  const kB = ressort(f - tVoeu + 4, 240, 12) * lin(f, tAah - 8, tAah, 1, 0);
  const kP = lin(f, tFoins - 6, tFoins + 10);
  return (
    <AbsoluteFill>
      <Parc />
      <Svg>
        <Pollen f={f - d} n={POLLEN_N} op={kP} />
        <Perso p={toi} look={TOI} expr={expr} blink={f >= tAah ? 0 : blinkAt(f, 2)} />
        <BullePensee x={700} y={700} k={kB} lignes={f >= tRet - 2 ? ["RETROUVER MON", "RHUME DES FOINS"] : ["MON VŒU :"]} size={50} tx={t.x - 700 + 60} ty={t.y - 700 - 120} />
        <Etincelles f={f - tFoins} x={700} y={700} n={14} r={330} />
        {f >= tFoins && f < tAah - 6 && <Fixe f={f - tFoins} x={540} y={1060} text="VŒUX : ∞" size={90} color={VERT} rot={-4} fin={tAah - 12 - tFoins} />}
      </Svg>
    </AbsoluteFill>
  );
};

// Portraits des cartes.
export const LOOKS = { toi: TOI, frere: FRERE, aah: { ...E.fier } as Expression, sournois: { ...E.sournois } as Expression };
