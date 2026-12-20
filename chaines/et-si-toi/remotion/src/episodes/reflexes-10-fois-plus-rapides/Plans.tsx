import React from "react";
import { AbsoluteFill, Easing, interpolate, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { EXPRESSIONS, type Expression } from "../../rig/Face";
import type { Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { Camera, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, Parole, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène (frames depuis le début du plan).
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]> };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ——— Poses et expressions propres à l'épisode ———

const P = {
  attrape: { ...POSES.debout, lean: -4, head: -6, armBack: [-20, 10], armFront: [128, -14] },
  ramasse: { lean: 48, head: -26, armBack: [-70, 20], armFront: [-22, 4], legBack: [-36, 30], legFront: [62, -70], crouch: 40 },
  regardeBas: { ...POSES.debout, head: 22, armBack: [-10, 8], armFront: [16, 10] },
  pince: { ...POSES.debout, lean: -2, head: -8, armBack: [-16, 8], armFront: [150, 14] },
  tasse: { ...POSES.tientTasse },
  esquive: { lean: -14, head: -6, armBack: [-60, 30], armFront: [24, 92], legBack: [-16, 0], legFront: [20, 0] },
  parleVite: { ...POSES.debout, lean: 4, armBack: [-20, 40], armFront: [60, 70] },
  affale: { ...POSES.assis, lean: -16, head: 14, armBack: [-10, 20], armFront: [30, 30] },
  accoude: { ...POSES.assis, lean: 10, head: 14, armBack: [10, 30], armFront: [40, 150] },
  canape: { ...POSES.assis, lean: -12, head: 4, armBack: [-20, 40], armFront: [40, 40] },
  arme: { ...POSES.debout, lean: -8, head: -4, armBack: [-20, 10], armFront: [-150, 30] },
  lance: { ...POSES.debout, lean: 10, head: 0, armBack: [-30, 10], armFront: [110, -6] },
  fier: { ...POSES.debout, lean: -6, head: -10, armBack: [-150, 10], armFront: [150, 10] },
} satisfies Record<string, Pose>;

const BAILLE: Expression = { eyes: "demi", lid: 0.92, eyeTilt: -4, browY: -0.1, browTilt: -8, mouth: "ovale" };
const ENNUI: Expression = { eyes: "demi", lid: 0.7, eyeTilt: -6, browY: 0.04, browTilt: -6, mouth: "trait" };
const ENNUI_HAUT: Expression = { eyes: "rond", browY: -0.02, browTilt: -10, mouth: "trait", look: { x: 0.3, y: -1 } };
const RAVI: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "sourire" };
const SEREIN: Expression = { eyes: "arc", browY: -0.02, browTilt: -2, mouth: "sourire" };
const VISE: Expression = { eyes: "rond", browY: 0.02, browTilt: 14, mouth: "coin", look: { x: 0.9, y: -0.5 } };
const BAS: Expression = { eyes: "rond", browY: 0, browTilt: 8, mouth: "coin", look: { x: 0.5, y: 1 } };
const VIDE: Expression = { eyes: "demi", lid: 0.8, eyeTilt: -10, browY: 0.06, browTilt: -16, mouth: "grimace" };
const PARLE_D: Expression = { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "trait" };
const VEXEE: Expression = { eyes: "demi", lid: 0.45, eyeTilt: 10, browY: 0.04, browTilt: 18, mouth: "grimace" };

// Bouche qui parle : alterne ouverte / fermée, toutes les `k` frames.
const parle = (f: number, e: Expression, k = 4): Expression => ({ ...e, mouth: Math.floor(f / k) % 2 ? "o" : "trait" });

// ——— Personnages ———

const DENISE: { outfit: Outfit; cheveux: Cheveux } = { outfit: "gilet", cheveux: { couleur: "#6B4A2E", style: "chignon" } };
const MERE: { outfit: Outfit; cheveux: Cheveux } = { outfit: "chemise", cheveux: { couleur: "#8A8A96", style: "carre" } };
const FRERE: { outfit: Outfit } = { outfit: "sweatVert" };
const SOIR = [{ dx: -11, dy: -8, color: "#F2A877" }];

// ——— Objets ———

// Ballon de foot (r = rayon, a = rotation).
const Ballon: React.FC<{ x: number; y: number; r: number; a?: number }> = ({ x, y, r, a = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <circle r={r} fill="#F2ECDF" stroke="#15131A" strokeWidth={r * 0.06} />
    <path
      d={Array.from({ length: 5 }, (_, i) => {
        const t = (i / 5) * Math.PI * 2 - Math.PI / 2;
        return `${i ? "L" : "M"} ${Math.cos(t) * r * 0.32} ${Math.sin(t) * r * 0.32}`;
      }).join(" ") + " Z"}
      fill="#15131A"
    />
    {Array.from({ length: 5 }, (_, i) => {
      const t = (i / 5) * Math.PI * 2 - Math.PI / 2;
      return (
        <line key={i} x1={Math.cos(t) * r * 0.32} y1={Math.sin(t) * r * 0.32} x2={Math.cos(t) * r * 0.95} y2={Math.sin(t) * r * 0.95}
          stroke="#15131A" strokeWidth={r * 0.06} />
      );
    })}
    <path d={`M ${-r * 0.55} ${-r * 0.55} A ${r * 0.8} ${r * 0.8} 0 0 1 ${r * 0.2} ${-r * 0.85}`} stroke="white" strokeWidth={r * 0.08}
      strokeLinecap="round" fill="none" opacity={0.6} />
  </g>
);

// Traînée de vitesse derrière un objet qui va de (x0, y0) vers (x, y).
const Trainee: React.FC<{ x0: number; y0: number; x: number; y: number; r: number; color?: string }> = ({ x0, y0, x, y, r, color = "#F2ECDF" }) => {
  const dx = x - x0;
  const dy = y - y0;
  const l = Math.hypot(dx, dy) || 1;
  const n = { x: -dy / l, y: dx / l };
  return (
    <g opacity={0.35}>
      {[-0.6, 0, 0.6].map((k) => (
        <line key={k} x1={x - (dx / l) * r * 1.2 + n.x * r * k} y1={y - (dy / l) * r * 1.2 + n.y * r * k}
          x2={x - (dx / l) * r * (2.4 + Math.abs(k)) + n.x * r * k} y2={y - (dy / l) * r * (2.4 + Math.abs(k)) + n.y * r * k}
          stroke={color} strokeWidth={r * 0.12} strokeLinecap="round" />
      ))}
    </g>
  );
};

// Téléphone (repère : centre de l'objet).
const Tel: React.FC<{ x?: number; y?: number; a?: number; s?: number }> = ({ x = 0, y = 0, a = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x={-20} y={-36} width={40} height={72} rx={9} fill="#1A1D28" />
    <rect x={-15} y={-30} width={30} height={58} rx={5} fill="#8FD0FF" opacity={0.9} />
  </g>
);

const Tasse: React.FC<{ goutte?: number }> = ({ goutte = 0 }) => (
  <g>
    <path d="M -24 -58 L 24 -58 L 19 0 L -19 0 Z" fill={C.visage} />
    <rect x={-25} y={-40} width={50} height={16} fill="#A0522D" />
    <ellipse cx={0} cy={-58} rx={24} ry={7} fill="#5A3418" />
    {goutte > 0 && <ellipse cx={0} cy={-62 - goutte * 70} rx={7} ry={9} fill="#5A3418" />}
  </g>
);

// Mouche : corps noir, ailes qui battent (au ralenti : battement lent).
const MoucheObj: React.FC<{ x: number; y: number; f: number; s?: number; vitesse?: number }> = ({ x, y, f, s = 1, vitesse = 0.35 }) => {
  const aile = 20 + Math.sin(f * vitesse) * 25;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={-6} cy={-14} rx={20} ry={10} fill="#DCEBFF" opacity={0.75} transform={`rotate(${-aile} -6 -4)`} />
      <ellipse cx={6} cy={-14} rx={20} ry={10} fill="#DCEBFF" opacity={0.75} transform={`rotate(${aile} 6 -4)`} />
      <ellipse rx={18} ry={13} fill="#15131A" />
      <circle cx={14} cy={-4} r={9} fill="#15131A" />
      <circle cx={18} cy={-7} r={4} fill="#B83A3A" />
    </g>
  );
};

// Horloge murale (h en heures, décimales = minutes).
const Horloge: React.FC<{ x: number; y: number; h: number; r?: number }> = ({ x, y, h, r = 110 }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 110})`}>
    <circle r={110} fill="#F2ECDF" stroke="#2A2026" strokeWidth={14} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-88} x2={0} y2={-74} stroke="#2A2026" strokeWidth={6} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-52} stroke="#15131A" strokeWidth={12} strokeLinecap="round" transform={`rotate(${(h / 12) * 360})`} />
    <line x1={0} y1={0} x2={0} y2={-80} stroke="#15131A" strokeWidth={7} strokeLinecap="round" transform={`rotate(${(h % 1) * 360})`} />
    <line x1={0} y1={14} x2={0} y2={-86} stroke={C.moins} strokeWidth={4} strokeLinecap="round" transform={`rotate(${((h * 60) % 1) * 360})`} />
    <circle r={9} fill="#15131A" />
  </g>
);

// ——— Signature du pouvoir : le monde au ralenti ———

// Teinte froide, lignes de balayage discrètes et pastille « RALENTI » sous le bandeau.
const Ralenti: React.FC<{ f: number; a?: number }> = ({ f, a = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: a }}>
    <AbsoluteFill style={{ background: "rgba(90,150,230,0.10)", mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(20,40,90,0.45) 100%)" }} />
    <div style={{
      position: "absolute", left: 60, top: 462, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT, fontWeight: 900,
      fontSize: 40, color: C.cyan, letterSpacing: 4, textShadow: `0 0 18px ${C.cyan}88`,
    }}>
      <div style={{ width: 22, height: 22, borderRadius: 11, background: C.cyan, opacity: Math.floor(f / 12) % 2 ? 0.35 : 1 }} />
      RALENTI ×0,1
    </div>
  </AbsoluteFill>
);

// Héros en gros plan (tête vers y ≈ 870).
const GrosPlan: React.FC<{ f: number; expr: Expression; facing?: 1 | -1; x?: number; pose?: Pose; rims?: { dx: number; dy: number; color: string }[] }> = ({
  f, expr, facing = 1, x = 430, pose = POSES.debout, rims = SOIR,
}) => (
  <Stickman x={x} y={2620} scale={3.4} facing={facing} shadow={false} pose={withLean(pose, breathe(f, 0.5))} expr={expr}
    blink={expr.eyes === "arc" ? 0 : blinkAt(f, 1)} rims={rims} />
);

// ——— s01 — le ballon fonce sur ton visage ———

// k = avancée du ballon (0 = loin, 1 = sur le visage).
const ballonGP = (k: number) => {
  const e = Easing.in(Easing.quad)(k);
  return { x: interpolate(e, [0, 1], [900, 660]), y: interpolate(e, [0, 1], [640, 860]), r: interpolate(e, [0, 1], [40, 230]) };
};

export const BallonPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const baille = mot(p, "s01c", 6);
  const k = interpolate(f, [0, d], [0.42, 0.72], clamp);
  const b = ballonGP(k);
  const b0 = ballonGP(Math.max(0, k - 0.05));
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="55% 45%">
        <Rue moment="soir" floorY={1900} blur={24} />
        <Svg>
          <GrosPlan f={f} expr={exprAt(f, [[0, VISE], [p.s.s01b ?? 60, "sournois"], [baille - 6, BAILLE], [baille + 34, "sournois"]])} />
          <Trainee x0={b0.x} y0={b0.y} x={b.x} y={b.y} r={b.r} />
          <Ballon x={b.x} y={b.y} r={b.r} a={f * 0.6} />
        </Svg>
      </Camera>
      <Ralenti f={f} />
      <Sfx at={0} name="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s02 — et de le rattraper, d'une seule main ———

export const Attrape: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const prise = mot(p, "s02", 3);
  const main = mot(p, "s02", 6);
  const hero = { x: 380, y: 1640, scale: 1.3, facing: 1 as const };
  const pose = poseAt(f, FPS, [[0, POSES.debout], [prise - 3, P.attrape]], 420);
  const h = jointWorld({ ...hero, pose: P.attrape }, "handFront");
  const bx = interpolate(f, [0, prise], [1180, h.x + 16], clamp);
  const by = interpolate(f, [0, prise], [700, h.y - 20], clamp);
  const tenu = f >= prise;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.08} origin="45% 50%" shake={f >= prise && f < prise + 6 ? 14 : 0}>
        <Rue moment="soir" floorY={1640} />
        <Svg>
          <Stickman {...hero} pose={withLean(pose, breathe(f))} blink={blinkAt(f)} rims={SOIR}
            expr={exprAt(f, [[0, VISE], [prise, "sournois"], [main, RAVI]])}
            held={tenu ? <Ballon x={10} y={-48} r={58} /> : undefined} />
          {!tenu && <Trainee x0={bx + 40} y0={by - 18} x={bx} y={by} r={58} />}
          {!tenu && <Ballon x={bx} y={by} r={58} a={f * 1.5} />}
          <Onde f={f - prise} x={h.x + 16} y={h.y - 30} color="#F2ECDF" max={200} />
        </Svg>
      </Camera>
      {f < prise && <Ralenti f={f} />}
      <Tampon f={f - main} text="1 MAIN." color={C.jaune} size={120} x={700} y={640} angle={-7} />
      <Sfx at={prise} name="claque" volume={0.6} />
    </AbsoluteFill>
  );
};

// ——— s03 — réflexes ×10, le monde au ralenti ———

const Globe: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <clipPath id="clipGlobe"><circle r={r} /></clipPath>
    </defs>
    <circle r={r * 1.18} fill={C.cyan} opacity={0.12} />
    <circle r={r} fill="#2E5E9E" />
    <g clipPath="url(#clipGlobe)">
      {[-1, 0, 1].map((rep) => (
        <g key={rep} transform={`translate(${((a % 1) - rep) * r * 2} 0)`} fill="#4FA36A">
          <path d={`M ${-r * 0.7} ${-r * 0.5} q ${r * 0.3} ${-r * 0.3} ${r * 0.6} ${-r * 0.05} q ${r * 0.1} ${r * 0.4} ${-r * 0.2} ${r * 0.55} q ${-r * 0.4} ${r * 0.05} ${-r * 0.4} ${-r * 0.5} Z`} />
          <path d={`M ${r * 0.2} ${r * 0.1} q ${r * 0.4} ${-r * 0.2} ${r * 0.6} ${r * 0.1} q ${-r * 0.05} ${r * 0.5} ${-r * 0.35} ${r * 0.6} q ${-r * 0.3} ${-r * 0.3} ${-r * 0.25} ${-r * 0.7} Z`} />
        </g>
      ))}
    </g>
    <circle r={r} fill="none" stroke="#CFE6FF" strokeWidth={8} opacity={0.6} />
  </g>
);

export const Jauge: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const dix = mot(p, "s03", 6);
  const monde = p.s.s03b ?? 90;
  const ralenti = mot(p, "s03b", 9);
  const k = spring({ frame: f - dix, fps: FPS, config: { damping: 9, stiffness: 120 } });
  const val = Math.min(10, 1 + 9 * k);
  const ang = interpolate(val, [1, 10], [-120, 120]);
  const haut = spring({ frame: f - monde, fps: FPS, config: { damping: 16, stiffness: 140 } });
  const gy = interpolate(haut, [0, 1], [900, 720]);
  const gs = interpolate(haut, [0, 1], [1, 0.62]);
  const globe = spring({ frame: f - monde - 4, fps: FPS, config: { damping: 13, stiffness: 160 } });
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <g transform={`translate(540 ${gy}) scale(${gs})`}>
          <path d={describeArc(0, 0, 300, -120, 120)} stroke="#2A3558" strokeWidth={46} fill="none" strokeLinecap="round" />
          <path d={describeArc(0, 0, 300, -120, ang)} stroke={C.jaune} strokeWidth={46} fill="none" strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 18px ${C.jaune}88)` }} />
          {Array.from({ length: 10 }, (_, i) => {
            const a = ((-120 + (i * 240) / 9 - 90) * Math.PI) / 180;
            return (
              <text key={i} x={Math.cos(a) * 225} y={Math.sin(a) * 225 + 14} textAnchor="middle" fontFamily={FONT} fontWeight={800}
                fontSize={40} fill={i + 1 <= val + 0.01 ? "#F2ECDF" : "#56607E"}>{i + 1}</text>
            );
          })}
          <line x1={0} y1={0} x2={0} y2={-250} stroke="#F2ECDF" strokeWidth={14} strokeLinecap="round" transform={`rotate(${ang})`} />
          <circle r={30} fill="#F2ECDF" />
          <text x={0} y={150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={130} fill={C.jaune}
            style={{ filter: `drop-shadow(0 0 20px ${C.jaune}88)` }}>×{Math.round(val)}</text>
          <text x={0} y={235} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={54} fill="#E8E8EE" letterSpacing={6}>RÉFLEXES</text>
        </g>
        {f >= monde && (
          <g opacity={Math.min(1, globe)} transform={`translate(0 ${(1 - globe) * 80})`}>
            <Globe x={540} y={1130} r={150} a={f * 0.0015} />
          </g>
        )}
      </Svg>
      {f >= ralenti && <Ralenti f={f - ralenti} a={interpolate(f - ralenti, [0, 8], [0, 1], clamp)} />}
      <Sfx at={dix} name="rembobine" volume={0.4} />
      <Sfx at={dix + 14} name="ding" volume={0.4} />
    </AbsoluteFill>
  );
};

// Arc SVG (angles en degrés, 0 = en haut, sens horaire).
function describeArc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const pt = (a: number) => {
    const t = ((a - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) };
  };
  const s = pt(a0);
  const e = pt(Math.max(a0 + 0.01, a1));
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

// ——— Cartes chrono : 1 SECONDE / 1 MINUTE / 1 HEURE — pour toi, dix ———

export const CarteChrono: React.FC<PlanProps & { unite: "SECONDE" | "MINUTE" | "HEURE" }> = (p) => {
  const { f, unite } = p;
  const id = unite === "SECONDE" ? "c1" : unite === "MINUTE" ? "c2" : "c3";
  const dix = mot(p, id, 4);
  const s = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 190 } });
  const s2 = spring({ frame: f - dix, fps: FPS, config: { damping: 10, stiffness: 260 } });
  const lourd = unite !== "SECONDE";
  const coul = lourd ? C.moins : C.jaune;
  // Aiguille qui tourne au ralenti, puis saute à « 10 ».
  const aig = f < dix ? f * 1.2 : 1.2 * dix + s2 * 300;
  return (
    <AbsoluteFill>
      <FondNuit />
      {unite === "HEURE" && <Assombrir a={0.3} />}
      <Svg>
        <g transform={`translate(540 800) scale(${s}) rotate(${(1 - s) * -20})`}>
          <rect x={-34} y={-262} width={68} height={50} rx={10} fill="#C9CFE0" />
          <rect x={-60} y={-282} width={120} height={30} rx={12} fill="#E8ECF4" />
          <circle r={225} fill="#F2ECDF" stroke="#C9CFE0" strokeWidth={22} />
          {Array.from({ length: 60 }).map((_, i) => (
            <line key={i} x1={0} y1={-200} x2={0} y2={i % 5 ? -186 : -166} stroke="#2A2026" strokeWidth={i % 5 ? 4 : 9}
              transform={`rotate(${i * 6})`} />
          ))}
          <path d={describeArc(0, 0, 120, 0, Math.min(359.9, aig))} stroke={coul} strokeWidth={50} fill="none" opacity={0.35} />
          <line x1={0} y1={30} x2={0} y2={-180} stroke={coul} strokeWidth={12} strokeLinecap="round" transform={`rotate(${aig})`} />
          <circle r={18} fill="#15131A" />
        </g>
      </Svg>
      <div style={{
        position: "absolute", left: 0, width: W, top: 1075, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 120,
        color: "#F2ECDF", letterSpacing: 4, transform: `scale(${s})`, textShadow: "0 8px 0 rgba(0,0,0,0.45)",
      }}>1 {unite}</div>
      {f >= dix && (
        <div style={{
          position: "absolute", left: 0, width: W, top: 1210, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 72,
          color: coul, letterSpacing: 3, transform: `scale(${s2})`, textShadow: `0 0 24px ${coul}88`,
        }}>POUR TOI : 10</div>
      )}
      <Sfx at={0} name="whoosh" volume={0.55} />
      <Sfx at={dix} name="bip" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s05 — le téléphone qui glisse de ta poche ———

export const TelephonePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const glisse = mot(p, "s05", 2);
  const regardes = mot(p, "s05", 8);
  const prise = mot(p, "s05", 13);
  const cm = mot(p, "s05", 16);
  const hero = { x: 420, y: 1600, scale: 1.25, facing: 1 as const };
  const pose = poseAt(f, FPS, [[0, POSES.debout], [regardes - 4, P.regardeBas], [prise - 2, P.ramasse]], 400);
  const hanche = jointWorld({ ...hero, pose: POSES.debout }, "hip");
  const sol = hero.y - 30;
  const tenu = f >= prise;
  const k = interpolate(f, [glisse, prise], [0, 1], clamp);
  const ty = hanche.y + 30 + Easing.in(Easing.quad)(k) * (sol - hanche.y - 30);
  const tx = hanche.x + 60 + k * 70;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.08} origin="50% 70%">
        <Salon />
        <Svg>
          <Stickman {...hero} pose={withLean(pose, tenu ? 0 : breathe(f))} blink={blinkAt(f)}
            expr={exprAt(f, [[0, "neutre"], [glisse + 4, "choc"], [regardes, BAS], [prise, "sournois"]])}
            held={tenu ? <Tel x={6} y={-6} a={80} s={1.3} /> : undefined} />
          {f >= glisse && !tenu && <Tel x={tx} y={ty} a={k * 260} s={1.3} />}
          {/* repère « 1 cm » */}
          {f >= cm && (
            <g opacity={interpolate(f - cm, [0, 6], [0, 1], clamp)}>
              <line x1={760} y1={sol + 6} x2={760} y2={sol + 30} stroke={C.jaune} strokeWidth={8} />
              <line x1={730} y1={sol + 30} x2={980} y2={sol + 30} stroke={C.jaune} strokeWidth={6} strokeDasharray="14 10" />
            </g>
          )}
        </Svg>
      </Camera>
      {f >= glisse && !tenu && <Ralenti f={f} />}
      <Tampon f={f - cm} text="1 CM" color={C.jaune} size={110} x={850} y={960} angle={-6} />
      <Sfx at={glisse} name="whoosh" volume={0.35} />
      <Sfx at={prise} name="claque" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— s06 — une mouche, attrapée entre deux doigts ———

export const Mouche: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const prise = mot(p, "s06", 3);
  const hero = { x: 380, y: 2120, scale: 2.0, facing: 1 as const };
  const pose = poseAt(f, FPS, [[0, POSES.debout], [prise - 2, P.pince]], 460);
  const h = jointWorld({ ...hero, pose: P.pince }, "handFront");
  const tenu = f >= prise;
  // Vol lent en boucle autour du point de capture.
  const mx = h.x + 30 + Math.sin(f / 9) * 150 + (1 - f / Math.max(1, prise)) * 80;
  const my = h.y - 40 + Math.cos(f / 7) * 90;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.04} to={1.1} origin="50% 40%">
        <Salon blur={20} />
        <Svg>
          <Stickman {...hero} shadow={false} pose={withLean(pose, breathe(f, 0.6))} blink={blinkAt(f)}
            expr={tenu ? exprAt(f, [[prise, "sournois"], [prise + 16, RAVI]]) : { ...VISE, look: { x: (mx - 560) / 400, y: (my - 900) / 300 } }}
            held={tenu ? <g transform="translate(4 -30) rotate(-20)"><MoucheObj x={0} y={0} f={f} s={1.2} vitesse={1.4} /></g> : undefined} />
          {!tenu && (
            <g>
              {Array.from({ length: 6 }, (_, i) => {
                const ff = f - (i + 1) * 3;
                return <circle key={i} cx={h.x + 30 + Math.sin(ff / 9) * 150 + (1 - ff / Math.max(1, prise)) * 80}
                  cy={h.y - 40 + Math.cos(ff / 7) * 90} r={5} fill="#F2ECDF" opacity={0.25 - i * 0.03} />;
              })}
              <MoucheObj x={mx} y={my} f={f} s={1.4} />
            </g>
          )}
        </Svg>
      </Camera>
      {!tenu && <Ralenti f={f} />}
      <Sfx at={prise} name="claque" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s07 — le vélo esquivé, sans renverser une goutte ———

const Bicyclette: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => {
  const roue = (cx: number) => (
    <g transform={`translate(${cx} -70)`}>
      <circle r={70} fill="none" stroke="#15131A" strokeWidth={12} />
      {[0, 60, 120].map((a) => <line key={a} x1={-66} y1={0} x2={66} y2={0} stroke="#15131A" strokeWidth={4} transform={`rotate(${a + f * 3})`} />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      {roue(-120)}
      {roue(120)}
      <path d="M -120 -70 L -20 -70 L 40 -180 L -60 -180 Z M -20 -70 L -60 -200 M 40 -180 L 120 -70 M 40 -180 L 30 -230"
        stroke="#C8413B" strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <rect x={-90} y={-212} width={60} height={16} rx={8} fill="#15131A" />
      <line x1={10} y1={-232} x2={56} y2={-236} stroke="#15131A" strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};

export const VeloPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const esquive = mot(p, "s07", 6);
  const goutte = mot(p, "s07", 10);
  const avant = f < esquive;
  // Au ralenti avant l'esquive, puis le vélo file.
  const vx = avant ? 1250 - f * 6 : 1250 - esquive * 6 - (f - esquive) * 30;
  const hk = spring({ frame: f - esquive, fps: FPS, config: { damping: 14, stiffness: 380 } });
  const hy = interpolate(hk, [0, 1], [1590, 1720]);
  const hs = interpolate(hk, [0, 1], [1.1, 1.25]);
  const hx = interpolate(hk, [0, 1], [430, 400]);
  const g = interpolate(f, [goutte, goutte + 12, goutte + 24], [0, 1, 0], clamp);
  const pose = poseAt(f, FPS, [[0, P.tasse], [esquive - 2, P.esquive], [esquive + 16, P.tasse]], 420);
  const heros = (
    <Stickman x={hx} y={hy} scale={hs} pose={withLean(pose, breathe(f))} blink={blinkAt(f)} held={<Tasse goutte={g} />}
      expr={exprAt(f, [[0, "neutre"], [8, "choc"], [esquive, "sournois"], [goutte + 20, RAVI]])} />
  );
  const cycliste = (
    <g>
      <Bicyclette x={vx} y={1590} f={f} />
      <Stickman x={vx + 20} y={1460} scale={0.95} facing={-1} pose={{ ...POSES.assis, lean: 20, armFront: [70, -30], armBack: [60, -20] }}
        outfit="costume" blink={blinkAt(f, 3)} expr={avant ? EXPRESSIONS.choc : { eyes: "croix", mouth: "ovale" }} shadow={false}
        rims={[{ dx: 11, dy: -8, color: "#F2A877" }]} />
    </g>
  );
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Rue moment="jour" floorY={1600} decalage={avant ? 0 : (f - esquive) * 4} />
        <Svg>
          {avant ? <>{heros}{cycliste}</> : <>{cycliste}{heros}</>}
          {!avant && [0, 1, 2].map((i) => (
            <line key={i} x1={vx + 260 + i * 40} y1={1400 + i * 50} x2={vx + 480 + i * 60} y2={1400 + i * 50} stroke="#F2ECDF"
              strokeWidth={8} strokeLinecap="round" opacity={0.5} />
          ))}
        </Svg>
      </Camera>
      {avant && <Ralenti f={f} />}
      <Sfx at={esquive} name="whoosh" volume={0.55} />
      <Sfx at={goutte + 20} name="ding" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s07b — tu es intouchable ———

export const Intouchable: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const mot2 = mot(p, "s07b", 2);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.06} to={1.0} origin="50% 45%">
        <Rue moment="jour" floorY={1900} blur={24} />
        <Svg>
          <GrosPlan f={f} x={650} facing={-1} expr={exprAt(f, [[0, "sournois"], [mot2, RAVI]])}
            rims={[{ dx: 12, dy: -8, color: "#F2C08A" }]} />
        </Svg>
      </Camera>
      <Tampon f={f - mot2} text="INTOUCHABLE." color={C.jaune} size={100} y={560} angle={-7} />
      <Sfx at={mot2} name="impact" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s09 — ta collègue te raconte son week-end… au ralenti ———

export const Collegue: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const lent = p.s.s09b ?? 60;
  const c = p.s.s09c ?? 120;
  const dd = p.s.s09d ?? 160;
  // Denise parle seulement pendant ses mots, bouche très lente.
  const sesMots = ["s09b", "s09c", "s09d"].flatMap((id) => p.m[id] ?? []);
  const parleD = sesMots.some((at) => f >= at && f < at + 22);
  const h = 9 + interpolate(f, [0, d], [0.1, 0.13]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.1} origin="50% 55%">
        <Bureau />
        <Svg>
          <Horloge x={540} y={700} h={h} r={90} />
          <Stickman x={300} y={1560} scale={1.12} pose={withLean({ ...POSES.tientTasse, head: f >= dd ? 14 : 0 }, breathe(f))} held={<Tasse />}
            blink={blinkAt(f)} expr={exprAt(f, [[0, "neutre"], [lent + 10, ENNUI], [c, ENNUI_HAUT], [dd + 10, VIDE]])} />
          <Stickman x={790} y={1560} scale={1.08} facing={-1} {...DENISE} blink={f >= lent ? 0 : blinkAt(f, 2)}
            pose={withLean({ ...POSES.debout, armFront: [40, 70] }, breathe(f, 0.8))}
            expr={parleD ? parle(f, PARLE_D, 9) : f < lent ? parle(f, PARLE_D, 4) : PARLE_D} />
        </Svg>
      </Camera>
      {f >= lent && <Ralenti f={f - lent} />}
    </AbsoluteFill>
  );
};

// ——— s09e — compter les dalles du plafond, deux fois ———

export const Dalles: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const compter = mot(p, "s09e", 12);
  const deux = mot(p, "s09e", 17);
  const cols = 6;
  const rangs = [
    { y: 450, h: 90, w: 220 },
    { y: 548, h: 76, w: 196 },
    { y: 632, h: 64, w: 176 },
  ];
  const total = cols * rangs.length;
  const n = Math.floor(interpolate(f, [compter, deux - 2], [0, total], clamp));
  const tour = f >= deux ? 2 : 1;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} origin="50% 40%">
        <Bureau floorY={1900} blur={22} />
        <Svg>
          <rect x={0} y={420} width={W} height={300} fill="#5C5650" />
          {rangs.map((r, ri) =>
            Array.from({ length: cols }, (_, ci) => {
              const x0 = 540 - (cols * r.w) / 2 + ci * r.w;
              const i = ri * cols + ci;
              const vu = f >= compter && (i < n || tour === 2);
              return (
                <g key={i}>
                  <rect x={x0 + 5} y={r.y} width={r.w - 10} height={r.h - 8} fill="#CFC8BC" stroke="#8E877C" strokeWidth={4} />
                  {vu && (
                    <text x={x0 + r.w / 2} y={r.y + r.h * 0.62} textAnchor="middle" fontFamily={FONT} fontWeight={900}
                      fontSize={r.h * 0.55} fill={tour === 2 ? C.moins : "#B07E22"}>{tour === 2 ? i + 1 + total : i + 1}</text>
                  )}
                </g>
              );
            }),
          )}
          <GrosPlan f={f} x={460} pose={{ ...POSES.debout, head: -24 }} rims={[{ dx: -11, dy: -8, color: C.liserePeche }]}
            expr={exprAt(f, [[0, ENNUI], [compter - 4, ENNUI_HAUT], [deux, VIDE]])} />
        </Svg>
      </Camera>
      <Tampon f={f - deux} text="×2" color={C.moins} size={130} x={820} y={1160} angle={-8} />
      <Sfx at={deux} name="erreur" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s10 — tu finis ses phrases, elle ne te parle plus ———

export const Phrases: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const finis = mot(p, "s10", 2);
  const depuis = mot(p, "s10", 8);
  const part = Math.max(0, f - depuis - 6);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.1} to={1.16} origin="50% 60%">
        <Bureau />
        <Svg>
          <Stickman x={320} y={1560} scale={1.12} pose={withLean(f < depuis ? P.parleVite : POSES.debout, f < depuis ? Math.sin(f * 1.3) * 2 : breathe(f))}
            blink={blinkAt(f)} expr={f < depuis ? parle(f, { ...RAVI, eyes: "rond" }, 2) : exprAt(f, [[depuis, "inquiet"]])} />
          <Stickman x={780 + part * 9} y={1560} scale={1.08} facing={part > 0 ? 1 : -1} {...DENISE} blink={blinkAt(f, 2)}
            pose={part > 0 ? walkPose(f) : withLean(POSES.debout, breathe(f, 0.8))}
            expr={exprAt(f, [[0, "choc"], [depuis - 6, VEXEE]])} />
        </Svg>
      </Camera>
      {f < depuis && (
        <Parole f={f - finis + 4} x={540} y={760} size={42} text="…BELLE-MÈRE, PLUIE, NUL. SUIVANT !" />
      )}
      <Sfx at={depuis} name="erreur" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s12 — un film de deux heures en dure vingt ———

const Canape: React.FC<{ couleur?: string }> = ({ couleur = "#4A4260" }) => (
  <g>
    <rect x={40} y={1100} width={640} height={260} rx={46} fill={couleur} />
    <rect x={20} y={1330} width={700} height={150} rx={30} fill={couleur} style={{ filter: "brightness(1.15)" }} />
    <rect x={0} y={1210} width={110} height={280} rx={44} fill={couleur} style={{ filter: "brightness(0.9)" }} />
    <rect x={60} y={1480} width={30} height={80} fill="#2A2026" />
    <rect x={640} y={1480} width={30} height={80} fill="#2A2026" />
  </g>
);

export const Film: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const vingt = mot(p, "s12", 10);
  const prog = 0.006 + f * 0.00001;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.08} origin="45% 60%">
        <Salon nuit />
        <Svg>
          {/* télé */}
          <ellipse cx={850} cy={1050} rx={260} ry={300} fill="#8FD0FF" opacity={0.14} />
          <rect x={700} y={880} width={330} height={250} rx={14} fill="#10131E" stroke="#2A2F40" strokeWidth={10} />
          <rect x={716} y={896} width={298} height={218} fill="#3C6AA8" />
          <rect x={730} y={1080} width={270} height={10} rx={5} fill="#1E2A44" />
          <rect x={730} y={1080} width={270 * prog} height={10} rx={5} fill={C.moins} />
          <rect x={830} y={1130} width={70} height={430} fill="#2A2026" />
          <Canape />
          <Stickman x={380} y={1470} scale={1.1} pose={withLean(P.canape, breathe(f, 0.5))} blink={blinkAt(f)}
            rims={[{ dx: 11, dy: -8, color: "#8FD0FF" }]} expr={exprAt(f, [[0, ENNUI], [vingt, VIDE]])} />
        </Svg>
      </Camera>
      <div style={{
        position: "absolute", left: 720, top: 980, width: 290, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 40,
        color: "#E8ECF4",
      }}>0:00:01 / 2:00:00</div>
      <Assombrir a={0.1} />
      <Tampon f={f - vingt} text="20 H" color={C.moins} size={140} x={560} y={700} angle={-7} />
      <Sfx at={vingt} name="erreur" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s12b — un repas de famille, une journée entière ———

export const Repas: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const journee = mot(p, "s12b", 4);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 60%">
        <Salon />
        <Svg>
          <Horloge x={540} y={640} h={13 + f * 0.0004} r={80} />
          <Stickman x={190} y={1560} scale={1.05} {...MERE} blink={blinkAt(f, 4)} pose={withLean({ ...POSES.debout, armFront: [50, 60] }, breathe(f))}
            expr={parle(f, RAVI, 10)} />
          <Stickman x={880} y={1560} scale={1.08} facing={-1} blink={blinkAt(f)} pose={withLean(P.accoude, breathe(f, 0.4))}
            expr={exprAt(f, [[0, ENNUI], [journee, VIDE]])} />
          <path d="M 300 1250 L 980 1250 L 1010 1300 L 270 1300 Z" fill="#8E6A4E" />
          <rect x={270} y={1300} width={740} height={26} fill="#6E4E38" />
          <rect x={300} y={1326} width={24} height={234} fill="#5A3E2C" />
          <rect x={956} y={1326} width={24} height={234} fill="#5A3E2C" />
          {[420, 600, 780].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={1272} rx={64} ry={20} fill="#F2ECDF" />
              <ellipse cx={x} cy={1272} rx={40} ry={11} fill="#DCD3C2" />
            </g>
          ))}
        </Svg>
      </Camera>
      <Tampon f={f - journee} text="1 JOURNÉE" color={C.moins} size={110} y={860} angle={-6} />
      <Sfx at={journee} name="claque" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s13 — feux rouges, files d'attente, vidéos qui chargent ———

const Feu: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-70} y={-190} width={140} height={380} rx={30} fill="#15131A" stroke="#3A3F55" strokeWidth={8} />
    {[-110, 0, 110].map((y, i) => (
      <circle key={y} cy={y} r={46} fill={i === 0 ? C.moins : "#2A2D3A"} style={i === 0 ? { filter: `drop-shadow(0 0 20px ${C.moins})` } : undefined} />
    ))}
    <text y={260} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={C.moins}>{Math.max(0, 99 - Math.floor(f / 40))}</text>
  </g>
);

const File: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {[0, 1, 2, 3, 4].map((i) => (
      <Stickman key={i} x={-120 + i * 60} y={170} scale={0.3} facing={-1} shadow={false} blink={blinkAt(f, i)}
        pose={withLean(POSES.debout, breathe(f + i * 9))} expr={i === 4 ? ENNUI : { eyes: "demi", lid: 0.3, mouth: "trait" }}
        outfit={(["costume", "pull", "chemise", "sweatRouge", "sweat"] as Outfit[])[i]} rims={[{ dx: -6, dy: -4, color: C.liserePeche }]} />
    ))}
  </g>
);

const Chargement: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={-95} y={-180} width={190} height={360} rx={30} fill="#0F1220" stroke="#3A3F55" strokeWidth={8} />
    <circle r={50} fill="none" stroke="#2A3558" strokeWidth={14} />
    <path d={describeArc(0, 0, 50, 0, 90)} stroke={C.cyan} strokeWidth={14} fill="none" strokeLinecap="round" transform={`rotate(${f * 1.5})`} />
    <text y={110} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#AEB6C8">1 %</text>
  </g>
);

export const Lent: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const at = [mot(p, "s13", 1), mot(p, "s13", 4), mot(p, "s13", 7)];
  const lent = mot(p, "s13", 12);
  const pop = (a: number) => spring({ frame: f - a, fps: FPS, config: { damping: 12, stiffness: 220 } });
  const items = [
    { x: 200, el: <Feu f={f} /> },
    { x: 540, el: <File f={f} /> },
    { x: 880, el: <Chargement f={f} /> },
  ];
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        {items.map((it, i) => (
          f >= at[i] ? (
            <g key={i} transform={`translate(${it.x} 860) scale(${pop(at[i])})`} opacity={f >= lent ? 0.55 : 1}>{it.el}</g>
          ) : null
        ))}
      </Svg>
      <Tampon f={f - lent} text="LENT." color={C.moins} size={170} y={870} angle={-8} />
      {at.map((a, i) => <Sfx key={i} at={a} name="bip" volume={0.3} />)}
      <Sfx at={lent} name="impact" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s14 — épuisé d'avoir attendu (arrêt de bus, la nuit) ———

const Batterie: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-80} y={-40} width={160} height={80} rx={14} fill="none" stroke="#F2ECDF" strokeWidth={10} />
    <rect x={80} y={-16} width={14} height={32} rx={4} fill="#F2ECDF" />
    <rect x={-68} y={-28} width={136 * k} height={56} rx={6} fill={k < 0.25 ? C.moins : C.plus} />
  </g>
);

export const Arret: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const epuise = mot(p, "s14", 4);
  const attendu = mot(p, "s14", 9);
  const k = interpolate(f, [epuise - 10, attendu], [0.6, 0.06], clamp);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.08} origin="40% 60%">
        <Rue moment="nuit" floorY={1600} />
        <Svg>
          {/* abribus */}
          <rect x={60} y={900} width={16} height={700} fill="#3A3F55" />
          <rect x={20} y={880} width={720} height={26} rx={6} fill="#3A3F55" />
          <rect x={90} y={910} width={600} height={500} fill="#8FB8D8" opacity={0.12} />
          <rect x={860} y={760} width={14} height={840} fill="#3A3F55" />
          <rect x={800} y={700} width={140} height={110} rx={12} fill="#15131A" stroke="#3A3F55" strokeWidth={6} />
          <text x={870} y={752} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#E8ECF4">BUS</text>
          <text x={870} y={795} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFB347">3 MIN</text>
          {/* banc */}
          <rect x={150} y={1400} width={500} height={34} rx={10} fill="#5A4A44" />
          <rect x={180} y={1434} width={20} height={166} fill="#2A2026" />
          <rect x={600} y={1434} width={20} height={166} fill="#2A2026" />
          <Stickman x={400} y={1530} scale={1.1} pose={withLean(P.affale, breathe(f, 0.4))} blink={0} rims={[{ dx: -11, dy: -8, color: "#9DB8F2" }]}
            expr={exprAt(f, [[0, ENNUI], [epuise, VIDE]])} />
          {f >= epuise - 10 && <Batterie x={420} y={760} k={k} />}
        </Svg>
      </Camera>
      <Assombrir a={0.1} />
      <Sfx at={attendu} name="erreur" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s15 — ton petit frère te lance son ballon ———

export const Frere: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const lance = mot(p, "s15", 6);
  const fier = mot(p, "s15", 9);
  const fermes = mot(p, "s15b", 4);
  const frere = { x: 860, y: 1640, scale: 0.72, facing: -1 as const };
  const pose = poseAt(f, FPS, [[0, POSES.debout], [lance - 14, P.arme], [lance, P.lance], [fier, P.fier]], 300);
  const main = jointWorld({ ...frere, pose: P.lance }, "handFront");
  const vol = f >= lance;
  const k = Math.max(0, f - lance) / 300;
  const bx = main.x - k * 520;
  const by = main.y - 120 * Math.sin(Math.min(1, k * 2.2) * Math.PI * 0.5) + k * 40;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 55%">
        <Rue moment="soir" floorY={1640} />
        <Svg>
          <Stickman x={300} y={1640} scale={1.25} pose={withLean(POSES.debout, breathe(f))} rims={SOIR}
            blink={f >= fermes ? 0 : blinkAt(f)} expr={exprAt(f, [[0, "neutre"], [lance, RAVI], [fermes, SEREIN]])} />
          <Stickman {...frere} {...FRERE} pose={withLean(pose, breathe(f))} blink={blinkAt(f, 2)} rims={SOIR}
            expr={exprAt(f, [[0, "concentre"], [lance, "joie"]])}
            held={vol ? undefined : <Ballon x={8} y={-40} r={52} />} />
          {vol && <Ballon x={bx} y={by} r={52 * frere.scale} a={-f * 0.8} />}
        </Svg>
      </Camera>
      {vol && <Ralenti f={f - lance} a={interpolate(f - lance, [0, 8], [0, 1], clamp)} />}
      <Sfx at={lance} name="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s15c — pour une fois, tu le laisses venir (boucle vers s01) ———

export const Fin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const venir = mot(p, "s15c", 6);
  // Le ballon finit là où il commence au premier plan (boucle).
  const k = interpolate(f, [0, d], [0.22, 0.42], clamp);
  const b = ballonGP(k);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.05} to={1} origin="55% 45%">
        <Rue moment="soir" floorY={1900} blur={24} />
        <Svg>
          <GrosPlan f={f} expr={exprAt(f, [[0, "neutre"], [venir - 10, SEREIN]])} />
          <Ballon x={b.x} y={b.y} r={b.r} a={f * 0.6} />
        </Svg>
      </Camera>
      <Ralenti f={f} />
    </AbsoluteFill>
  );
};

