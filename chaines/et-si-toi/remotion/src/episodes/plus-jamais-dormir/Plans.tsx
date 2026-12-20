import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Chambre } from "../../decor/Chambre";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, walkPose, withLean } from "../../rig/anim";
import type { Expression } from "../../rig/Face";
import type { Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type StickmanProps } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { fmt } from "../../ui/Bandeau";
import { Camera, Confettis, Etiquette, FondNuit, Tampon } from "../../ui/Habillage";
import { Assombrir, ease, Parole, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène (frames depuis le début du plan).
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]> };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ——— Poses et expressions propres à l'épisode ———

const P = {
  allonge: { lean: 0, head: -6, armBack: [-6, 4], armFront: [20, 30], legBack: [0, 0], legFront: [2, 0] },
  guitare: { ...POSES.debout, head: 10, armBack: [72, 28], armFront: [28, 72] },
  lit: { ...POSES.assis, head: 12, armFront: [38, 42], armBack: [32, 40] },
  tape: { ...POSES.assis, lean: 6, head: 8, armFront: [62, 40], armBack: [58, 44] },
  cafe: { ...POSES.debout, lean: 9, head: 16, armFront: [24, 108] },
  salue: { ...POSES.debout, armFront: [150, 20] },
  etire: { ...POSES.debout, lean: -6, head: -10, armBack: [-160, 10], armFront: [160, 10] },
} satisfies Record<string, Pose>;

const RAVI: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "sourire" };
const EVEILLE: Expression = { eyes: "rond", browY: -0.08, browTilt: 0, mouth: "trait", look: { x: 0.4, y: 0 } };
const FATIGUE: Expression = { eyes: "demi", lid: 0.75, eyeTilt: -8, browY: 0.05, browTilt: -10, mouth: "trait" };
const PLAFOND: Expression = { eyes: "rond", browY: -0.02, browTilt: -10, mouth: "trait", look: { x: 0.8, y: 0 } };
const DORT: Expression = { eyes: "demi", lid: 1, browY: 0.04, browTilt: 0, mouth: "trait" };
const GLACE: Expression = { eyes: "rond", browY: -0.04, browTilt: 4, mouth: "trait", look: { x: 0.6, y: 0 } };

// ——— Personnages ———

const FROID = [{ dx: 11, dy: -8, color: C.lisereFroid }];
const LUNE = [{ dx: -11, dy: -8, color: "#9DB8F2" }];

const R = 95;
const Cernes: React.FC = () => (
  <g fill="none" stroke="#8A6AB0" strokeWidth={7} strokeLinecap="round">
    {[-1, 1].map((k) => <path key={k} d={`M ${R * 0.2 + k * R * 0.32 - 16} ${R * 0.2} q 16 10 32 0`} />)}
  </g>
);

const Heros: React.FC<Partial<StickmanProps> & { f: number; pose: Pose; expr: Expression }> = ({ f, pose, ...p }) => (
  <Stickman x={300} y={1560} scale={1.1} blink={blinkAt(f)} {...p} pose={withLean(pose, breathe(f))} />
);

// Héros couché sur le dos, la tête à gauche, le visage vers le plafond (rotation de -90°).
const Couche: React.FC<{ f: number; expr: Expression; blink?: number }> = ({ f, expr, blink }) => (
  <g transform="translate(720 1210) rotate(-90)">
    <Stickman x={0} y={0} scale={1} pose={withLean(P.allonge, breathe(f, 0.4))} expr={expr} blink={blink ?? blinkAt(f)} shadow={false}
      rims={[{ dx: 10, dy: 8, color: "#9DB8F2" }]} />
  </g>
);

// Lit vu de profil, dessiné autour du héros couché (oreiller derrière, couette devant).
const Lit: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={60} y={1060} width={36} height={500} rx={10} fill="#3A2A30" />
    <ellipse cx={200} cy={1262} rx={120} ry={40} fill="#C9CFE0" />
    {children}
    <path d="M 330 1215 Q 420 1170 560 1185 Q 700 1175 900 1215 L 910 1330 L 330 1330 Z" fill="#4F6AA8" />
    <path d="M 330 1215 Q 420 1170 560 1185 Q 700 1175 900 1215" stroke="#6E88C4" strokeWidth={10} fill="none" />
    <rect x={90} y={1300} width={840} height={110} rx={24} fill="#5A3E3A" />
    <rect x={110} y={1410} width={26} height={150} fill="#3A2A30" />
    <rect x={880} y={1410} width={26} height={150} fill="#3A2A30" />
  </g>
);

// Réveil numérique posé sur la table de nuit.
const Reveil: React.FC<{ x: number; y: number; heure?: string; s?: number }> = ({ x, y, heure = "03:00", s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-40} rx={160} ry={90} fill="#FF4A3A" opacity={0.16} />
    <rect x={-95} y={-90} width={190} height={92} rx={18} fill="#16141C" stroke="#2E2A36" strokeWidth={6} />
    <text x={0} y={-26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#FF4A3A" letterSpacing={2}
      style={{ filter: "drop-shadow(0 0 10px #FF4A3A)" }}>{heure}</text>
  </g>
);

// ——— La ville la nuit : immeubles dont les fenêtres s'éteignent une à une ———

const SOL = 1640;
const BATIMENTS = [
  { x: -30, w: 230, h: 760, c: "#1C2238" },
  { x: 190, w: 200, h: 980, c: "#232842" },
  { x: 380, w: 260, h: 700, c: "#1E2238" },
  { x: 630, w: 220, h: 1060, c: "#262640" },
  { x: 840, w: 270, h: 820, c: "#1C2236" },
];

type Fenetre = { x: number; y: number; off: number; key: string };
const FENETRES: Fenetre[] = BATIMENTS.flatMap((b, i) => {
  const cols = Math.floor((b.w - 40) / 64);
  const rows = Math.floor((b.h - 120) / 104);
  return Array.from({ length: cols * rows }, (_, k) => ({
    x: b.x + 30 + (k % cols) * 64,
    y: SOL - b.h + 60 + Math.floor(k / cols) * 104,
    off: random(`off${i}-${k}`),
    key: `${i}-${k}`,
  }));
}).filter((fe) => random(`allumee${fe.key}`) > 0.25);

// Fenêtre du héros (la seule qui reste allumée) et fenêtre d'en face (celle qui s'allume à la fin).
export const FEN_HEROS = { x: 452, y: 1180 };

const Immeubles: React.FC<{ f: number; fin: number }> = ({ f, fin }) => (
  <g>
    <rect y={SOL} width={W} height={1920 - SOL} fill="#0E1024" />
    {BATIMENTS.map((b, i) => (
      <g key={i}>
        <rect x={b.x} y={SOL - b.h} width={b.w} height={b.h} fill={b.c} />
        <rect x={b.x - 6} y={SOL - b.h} width={b.w + 12} height={18} fill="rgba(0,0,0,0.3)" />
      </g>
    ))}
    {FENETRES.map((fe) => {
      const t = fin <= 0 ? 0 : interpolate(f, [fe.off * fin - 3, fe.off * fin], [1, 0], clamp);
      return <rect key={fe.key} x={fe.x} y={fe.y} width={38} height={58} fill={t > 0 ? "#F6C76A" : "#141830"} opacity={t > 0 ? 0.35 + 0.6 * t : 1} />;
    })}
  </g>
);

const Ciel: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(#0B1028 0%, #18204A 60%, #2A2E5C 100%)" }} />
    <Svg>
      {Array.from({ length: 40 }).map((_, i) => (
        <circle key={i} cx={random(`etx${i}`) * W} cy={440 + random(`ety${i}`) * 600} r={2 + random(`etr${i}`) * 3} fill="#E8EEFF"
          opacity={0.3 + random(`eto${i}`) * 0.5} />
      ))}
      <circle cx={830} cy={640} r={150} fill="#DCE6FF" opacity={0.08} />
      <circle cx={830} cy={640} r={62} fill="#E8EEFF" />
    </Svg>
  </>
);

// Fenêtre allumée avec un personnage dedans (vu en petit, il grandit avec le zoom).
const FenetreAllumee: React.FC<{ x: number; y: number; a: number; children?: React.ReactNode }> = ({ x, y, a, children }) => (
  <g opacity={a}>
    <rect x={x - 30} y={y - 30} width={150} height={180} fill="#FFD9A0" opacity={0.25} />
    <rect x={x} y={y} width={90} height={120} fill="#FFD27A" />
    <clipPath id={`clip${x}${y}`}><rect x={x} y={y} width={90} height={120} /></clipPath>
    <g clipPath={`url(#clip${x}${y})`}>{children}</g>
    <rect x={x} y={y} width={90} height={120} fill="none" stroke="#141830" strokeWidth={6} />
    <rect x={x + 43} y={y} width={4} height={120} fill="#141830" />
  </g>
);

// ——— s01 — trois heures du matin, toute la ville dort… sauf toi ———

export const Ville: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const sauf = p.s.s01b ?? 70;
  const z = 1 + ease(f, sauf, sauf + 22, 0, 4.2);
  const cx = FEN_HEROS.x + 45;
  const cy = FEN_HEROS.y + 60;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${cx}px ${cy}px` }}>
        <Ciel />
        <Svg>
          <Immeubles f={f} fin={sauf - 4} />
          <FenetreAllumee x={FEN_HEROS.x} y={FEN_HEROS.y} a={1}>
            <Stickman x={FEN_HEROS.x + 40} y={FEN_HEROS.y + 150} scale={0.17} pose={POSES.debout} expr={EVEILLE} blink={0} shadow={false}
              rims={[{ dx: -11, dy: -8, color: "#FFF1D0" }]} />
          </FenetreAllumee>
        </Svg>
      </AbsoluteFill>
      <Sfx at={sauf} name="whoosh" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s02 — plus jamais besoin de dormir ———

export const LitAssis: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const zzz = mot(p, "s02b", 2);
  const pile = mot(p, "s02b", 5);
  const jamais = mot(p, "s02b", 6);
  const k = (at: number) => spring({ frame: f - at, fps: FPS, config: { damping: 12, stiffness: 200 } });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="45% 65%">
        <Chambre />
        <Svg>
          <rect x={60} y={1000} width={36} height={560} rx={10} fill="#3A2A30" />
          <rect x={90} y={1300} width={720} height={110} rx={24} fill="#5A3E3A" />
          <rect x={110} y={1410} width={26} height={150} fill="#3A2A30" />
          <ellipse cx={180} cy={1180} rx={70} ry={110} fill="#C9CFE0" />
          <Heros f={f} x={330} y={1440} pose={P.lit} rims={LUNE}
            expr={exprAt(f, [[0, EVEILLE], [p.m.s02?.[5] ?? 30, "choc"], [p.s.s02b ?? 80, RAVI]])} />
          <path d="M 300 1290 Q 480 1250 700 1280 L 790 1300 L 790 1400 L 300 1400 Z" fill="#4F6AA8" />
          {/* table de nuit */}
          <rect x={840} y={1330} width={190} height={230} rx={10} fill="#2A2026" />
          <Reveil x={935} y={1330} />
        </Svg>
      </Camera>
      {f >= zzz && (
        <div style={{ position: "absolute", left: 230, top: 600, transform: `translate(-50%,-50%) scale(${k(zzz)})`, fontFamily: FONT, fontWeight: 900,
          fontSize: 120, color: "#CFDDF2" }}>
          Zzz
          <div style={{ position: "absolute", left: -20, right: -20, top: "50%", height: 16, background: C.moins, transform: "rotate(-14deg)", borderRadius: 8 }} />
        </div>
      )}
      {f >= pile && (
        <div style={{ position: "absolute", left: 840, top: 600, transform: `translate(-50%,-50%) scale(${k(pile)})`, display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 170, height: 84, border: "10px solid #E8EEFF", borderRadius: 16, padding: 6, boxSizing: "border-box" }}>
            <div style={{ width: `${interpolate(f - pile, [0, 14], [20, 100], clamp)}%`, height: "100%", background: C.plus, borderRadius: 6 }} />
          </div>
          <div style={{ width: 14, height: 34, background: "#E8EEFF", borderRadius: 4 }} />
        </div>
      )}
      <Tampon f={f - jamais} text="JAMAIS." color={C.jaune} size={130} y={780} angle={-7} />
      <Sfx at={jamais} name="claque" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— s03 — huit heures de plus par jour ———

const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

export const Horloge: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const huit = mot(p, "s03", 2);
  const toi = mot(p, "s03", 8);
  const t = interpolate(f, [huit, huit + 14], [0, 1], clamp);
  const cx = W / 2;
  const cy = 1020;
  const r = 300;
  const sommeil = arc(cx, cy, r, 0, 120); // 8 h sur 24
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <path d={arc(cx, cy, r, 120, 359.9)} stroke="#3A4A78" strokeWidth={80} fill="none" />
        <path d={sommeil} stroke="#2A2248" strokeWidth={80} fill="none" />
        <path d={sommeil} stroke={C.jaune} strokeWidth={80} fill="none" opacity={t} style={{ filter: `drop-shadow(0 0 ${24 * t}px ${C.jaune})` }} />
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i * 15 * Math.PI) / 180;
          return <line key={i} x1={cx + Math.sin(a) * (r - 58)} y1={cy - Math.cos(a) * (r - 58)} x2={cx + Math.sin(a) * (r - 74)} y2={cy - Math.cos(a) * (r - 74)}
            stroke="rgba(255,255,255,0.35)" strokeWidth={i % 6 ? 4 : 8} strokeLinecap="round" />;
        })}
        <text x={cx + 250} y={cy - 250} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={t > 0.5 ? C.jaune : "#8E86C0"}>
          {t > 0.5 ? "À TOI" : "SOMMEIL"}
        </text>
      </Svg>
      <div style={{ position: "absolute", left: 0, top: cy - 90, width: W, textAlign: "center", fontFamily: FONT, fontWeight: 900 }}>
        <div style={{ fontSize: 150, lineHeight: 1, color: t > 0.5 ? C.jaune : "#E8EEFF", textShadow: t > 0.5 ? `0 0 40px ${C.jaune}88` : "none" }}>
          {t > 0.5 ? "+8 h" : "24 h"}
        </div>
        <div style={{ fontSize: 44, color: "#AEB6D8", marginTop: 6, letterSpacing: 3 }}>PAR JOUR</div>
      </div>
      {f >= toi && (
        <div style={{ position: "absolute", left: W / 2, top: 1460, transform: `translate(-50%,-50%) scale(${spring({ frame: f - toi, fps: FPS, config: { damping: 12 } })})` }}>
          <svg width={200} height={200} viewBox="-100 -200 200 200" style={{ overflow: "visible" }}>
            <Stickman x={0} y={0} scale={0.3} pose={POSES.debout} expr={RAVI} blink={0} shadow={false} />
          </svg>
        </div>
      )}
      <Sfx at={huit} name="ding" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s04 / s10 — cartes PLUS / MOINS ———

export const CarteEtiquette: React.FC<PlanProps & { type: "plus" | "moins" }> = ({ f, type }) => (
  <AbsoluteFill>
    <FondNuit />
    <Etiquette type={type} f={f} big />
    <Sfx at={0} name="whoosh" volume={0.6} />
  </AbsoluteFill>
);

// ——— s05 — la guitare en une semaine, le piano en deux ———

const Note: React.FC<{ f: number; x: number; y: number; seed: number }> = ({ f, x, y, seed }) => {
  const age = (f + seed * 13) % 40;
  return (
    <text x={x + Math.sin((f + seed * 7) / 6) * 20} y={y - age * 7} fontSize={70} fill={C.jaune} fontFamily={FONT} fontWeight={900}
      opacity={interpolate(age, [0, 6, 30, 40], [0, 1, 1, 0])}>{seed % 2 ? "♪" : "♫"}</text>
  );
};

export const Guitare: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const semaine = mot(p, "s05", 6);
  const piano = mot(p, "s05", 8);
  const gratte = Math.sin(f * 0.9) * 14;
  const heros = { x: 360, y: 1560, scale: 1.15, pose: { ...P.guitare, armFront: [28 + gratte, 72 - gratte] as [number, number] } };
  const hip = jointWorld(heros, "hip");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06}>
        <Salon nuit />
        <Svg>
          <Heros f={f} {...heros} rims={LUNE} expr={exprAt(f, [[0, "concentre"], [semaine, RAVI]])} />
          {/* guitare : caisse sur la hanche, manche vers l'avant */}
          <g transform={`translate(${hip.x + 40} ${hip.y - 60}) rotate(-28)`}>
            <rect x={60} y={-14} width={300} height={28} rx={6} fill="#5A3A22" />
            <rect x={340} y={-22} width={60} height={44} rx={8} fill="#3A2416" />
            <ellipse cx={0} cy={0} rx={110} ry={78} fill="#C9782E" />
            <ellipse cx={-50} cy={0} rx={80} ry={66} fill="#C9782E" />
            <circle cx={10} cy={0} r={26} fill="#2A1A10" />
            <line x1={-60} y1={0} x2={380} y2={0} stroke="#F2ECDF" strokeWidth={3} opacity={0.7} />
          </g>
          {[0, 1, 2].map((i) => <Note key={i} f={f} x={hip.x + 160 + i * 90} y={1000} seed={i} />)}
        </Svg>
      </Camera>
      <Tampon f={f - semaine} text="7 JOURS" color={C.jaune} size={110} x={720} y={640} angle={-6} />
      <Tampon f={f - piano} text="🎹 14 JOURS" color={C.jaune} size={90} x={540} y={790} angle={5} />
      <Sfx at={semaine} name="ding" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s06 — un livre par nuit ———

const COULEURS_LIVRES = ["#C8413B", "#306CD8", "#3E9A5A", "#D49A2E", "#7A5A9E", "#24C0B4"];

const Livre: React.FC = () => (
  <g transform="rotate(-20)">
    <path d="M 0 0 L -60 -18 L -60 -78 L 0 -60 Z" fill="#F2ECDF" stroke="#8A7A6A" strokeWidth={3} />
    <path d="M 0 0 L 60 -18 L 60 -78 L 0 -60 Z" fill="#E8E0CE" stroke="#8A7A6A" strokeWidth={3} />
  </g>
);

export const Livres: React.FC<PlanProps> = ({ f, d }) => {
  const n = Math.min(14, Math.floor(f / 3) + 1);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Chambre />
        <Svg>
          <ellipse cx={330} cy={1000} rx={360} ry={300} fill="#FFD9A0" opacity={0.18} />
          {/* fauteuil */}
          <rect x={150} y={1060} width={90} height={380} rx={30} fill="#6E4238" />
          <rect x={160} y={1300} width={420} height={140} rx={30} fill="#7E4C40" />
          <rect x={190} y={1440} width={24} height={120} fill="#2A1A16" />
          <rect x={520} y={1440} width={24} height={120} fill="#2A1A16" />
          <Heros f={f} x={340} y={1440} pose={{ ...P.lit, head: 22, armFront: [70, 70] }} rims={LUNE} held={<Livre />}
            expr={{ ...EVEILLE, look: { x: 0.6, y: 0.7 } }} />
          {/* pile de livres lus */}
          {Array.from({ length: n }).map((_, i) => {
            const k = i === n - 1 ? spring({ frame: f - (n - 1) * 3, fps: FPS, config: { damping: 12 } }) : 1;
            return (
              <rect key={i} x={760 + ((i * 37) % 3) * 6} y={1560 - (i + 1) * 46 - (1 - k) * 80} width={200} height={40} rx={6}
                fill={COULEURS_LIVRES[i % COULEURS_LIVRES.length]} stroke="#141018" strokeWidth={3} />
            );
          })}
        </Svg>
      </Camera>
      <div style={{ position: "absolute", left: 860, top: 640, transform: "translate(-50%,-50%)", fontFamily: FONT, fontWeight: 900, fontSize: 90,
        color: C.jaune, textShadow: "0 4px 0 rgba(0,0,0,0.45)" }}>📚 {n}</div>
    </AbsoluteFill>
  );
};

// ——— s06b — tu parles japonais ———

const Bureau2: React.FC = () => (
  <g>
    <rect x={380} y={1290} width={640} height={30} rx={8} fill="#5A3E3A" />
    <rect x={420} y={1320} width={24} height={240} fill="#3A2A30" />
    <rect x={960} y={1320} width={24} height={240} fill="#3A2A30" />
    <ellipse cx={720} cy={1190} rx={220} ry={150} fill="#9FD3F5" opacity={0.14} />
    <path d="M 610 1290 L 820 1290 L 840 1278 L 620 1278 Z" fill="#9BA3B5" />
    <rect x={640} y={1130} width={170} height={150} rx={8} fill="#1E2230" stroke="#9BA3B5" strokeWidth={6} transform="rotate(-8 725 1280)" />
  </g>
);

export const Japonais: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const mois = mot(p, "s06b", 4);
  const parle = mot(p, "s06b", 6);
  const kana = ["あ", "日", "本", "か", "語"];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Chambre />
        <Svg>
          <rect x={160} y={1300} width={200} height={24} fill="#2A2026" />
          <rect x={170} y={1324} width={18} height={236} fill="#2A2026" />
          <rect x={330} y={1324} width={18} height={236} fill="#2A2026" />
          <Heros f={f} x={250} y={1440} pose={f < parle ? { ...P.tape, armFront: [62 + Math.sin(f) * 6, 40] } : { ...POSES.assis, armFront: [100, 30] }}
            rims={LUNE} expr={exprAt(f, [[0, "concentre"], [parle, RAVI]])} />
          <Bureau2 />
          {kana.map((k, i) => {
            const age = f - i * 6;
            if (age < 0) return null;
            return (
              <g key={k} opacity={interpolate(age, [0, 6], [0, 1], clamp)} transform={`translate(${200 + i * 170} ${760 + Math.sin((f + i * 20) / 10) * 20})`}>
                <rect x={-60} y={-60} width={120} height={120} rx={16} fill="#F2ECDF" transform={`rotate(${(i % 2 ? 1 : -1) * 6})`} />
                <text y={30} textAnchor="middle" fontSize={80} fontWeight={700} fill="#1F2A44">{k}</text>
              </g>
            );
          })}
        </Svg>
      </Camera>
      <Tampon f={f - mois} text="3 MOIS" color={C.jaune} size={100} x={780} y={590} angle={-7} />
      <Parole f={f - parle} x={360} y={1000} text="こんにちは !" color="#1F2A44" size={60} />
    </AbsoluteFill>
  );
};

// ——— s07 — un deuxième boulot, la nuit ———

const Pendule: React.FC<{ x: number; y: number; h: number; m: number; r?: number }> = ({ x, y, h, m, r = 90 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#F2ECDF" stroke="#2A2630" strokeWidth={12} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={0} y1={-r + 14} x2={0} y2={-r + 26} stroke="#2A2630" strokeWidth={5} transform={`rotate(${i * 30})`} />
    ))}
    <line x1={0} y1={0} x2={0} y2={-r * 0.5} stroke="#1F2A44" strokeWidth={10} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.78} stroke="#1F2A44" strokeWidth={6} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={8} fill={C.moins} />
  </g>
);

export const Travail: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const nuit = mot(p, "s07", 6);
  const double = mot(p, "s07", 7);
  const nocturne = f >= nuit;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Bureau />
        <Assombrir a={nocturne ? 0.55 : 0} />
        <Svg>
          <Pendule x={880} y={640} h={nocturne ? 2 : 14} m={nocturne ? (f - nuit) * 2 : 0} />
          <rect x={160} y={1300} width={200} height={24} fill="#2A2026" />
          <rect x={170} y={1324} width={18} height={236} fill="#2A2026" />
          <rect x={330} y={1324} width={18} height={236} fill="#2A2026" />
          <Heros f={f} x={250} y={1440} pose={{ ...P.tape, armFront: [62 + Math.sin(f * 1.4) * 8, 40], armBack: [58 - Math.sin(f * 1.4) * 8, 44] }}
            rims={nocturne ? LUNE : undefined} outfit={nocturne ? "chemise" : "sweat"} expr={exprAt(f, [[0, "concentre"], [double, RAVI]])} />
          <Bureau2 />
        </Svg>
      </Camera>
      {nocturne && <div style={{ position: "absolute", left: 880, top: 790, transform: "translateX(-50%)", fontFamily: FONT, fontWeight: 900, fontSize: 48,
        color: "#9DB8F2" }}>🌙 NUIT</div>}
      <Tampon f={f - double} text="SALAIRE × 2" color={C.plus} size={100} y={1000} angle={-6} />
      <Sfx at={double} name="piece" volume={0.7} />
    </AbsoluteFill>
  );
};

// ——— s08 — le matin, tout le monde a des cernes ———

const Tasse: React.FC = () => (
  <g>
    <rect x={-22} y={-40} width={44} height={50} rx={8} fill="#E9E6DF" />
    <path d="M 22 -30 q 18 4 0 22" stroke="#E9E6DF" strokeWidth={7} fill="none" />
  </g>
);

export const Matin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const parle = p.s.s08b ?? 60;
  const sourit = mot(p, "s08c", 1);
  const collegues: { x: number; scale: number; outfit: StickmanProps["outfit"]; cheveux?: StickmanProps["cheveux"]; seed: number }[] = [
    { x: 680, scale: 1, outfit: "gilet", cheveux: { couleur: "#5A3A22", style: "queue" }, seed: 2 },
    { x: 930, scale: 1.05, outfit: "costume", seed: 4 },
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Bureau />
        <Svg>
          {collegues.map((c, i) => {
            const parleuse = i === 0 && f >= parle && f < sourit;
            return (
              <Stickman key={i} x={c.x} y={1560} scale={c.scale} facing={-1} rims={FROID} outfit={c.outfit} cheveux={c.cheveux}
                blink={blinkAt(f, c.seed)} tete={<Cernes />}
                pose={withLean(parleuse ? { ...POSES.pointe, armBack: [-10, 8] } : P.cafe, breathe(f + c.seed * 9))}
                held={parleuse ? undefined : <Tasse />} expr={parleuse ? { ...FATIGUE, eyes: "rond", mouth: "ovale", lid: 0 } : FATIGUE} />
            );
          })}
          <Heros f={f} x={280} pose={f >= sourit ? POSES.debout : P.etire} expr={exprAt(f, [[0, RAVI], [parle, "neutre"], [sourit, "sournois"]])} />
        </Svg>
      </Camera>
      {f < parle && [0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", left: [740, 990][i], top: 820 - ((f + i * 10) % 30) * 3, fontFamily: FONT, fontWeight: 900,
          fontSize: 60, color: "#CFDDF2", opacity: 0.8 }}>z</div>
      ))}
    </AbsoluteFill>
  );
};

// ——— s09 — deux mille neuf cents heures, quatre mois de vie ———

export const Annee: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const fin = p.s.s09b ?? 60;
  const jour = Math.max(1, Math.round(ease(f, 2, fin - 6, 1, 365)));
  const heures = ease(f, 2, fin - 6, 0, 2920);
  const mois = mot(p, "s09b", 1);
  const pulse = f >= fin - 6 ? spring({ frame: f - fin + 6, fps: FPS, config: { damping: 8, stiffness: 220 } }) : 0;
  return (
    <AbsoluteFill>
      <FondNuit />
      <div style={{ position: "absolute", top: 560, width: W, textAlign: "center", fontFamily: FONT }}>
        <div style={{ display: "inline-block", background: "#F2ECDF", borderRadius: 24, padding: "10px 40px", fontWeight: 900, fontSize: 64, color: "#1F2A44" }}>
          JOUR {jour}
        </div>
        <div style={{
          fontWeight: 900, fontSize: 170, color: C.jaune, marginTop: 50, textShadow: `0 0 60px ${C.jaune}99`, fontVariantNumeric: "tabular-nums",
          transform: `scale(${1 + pulse * 0.08})`, whiteSpace: "nowrap",
        }}>{fmt(heures)} h</div>
      </div>
      {f >= mois && (
        <div style={{ position: "absolute", top: 1080, width: W, display: "flex", justifyContent: "center", gap: 26 }}>
          {[0, 1, 2, 3].map((i) => {
            const k = spring({ frame: f - mois - i * 4, fps: FPS, config: { damping: 11, stiffness: 220 } });
            return (
              <div key={i} style={{ width: 170, height: 190, borderRadius: 20, background: "#F2ECDF", overflow: "hidden", transform: `scale(${k})`,
                fontFamily: FONT, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>
                <div style={{ height: 52, background: C.plus }} />
                <div style={{ fontWeight: 900, fontSize: 96, color: "#1F2A44", lineHeight: "130px" }}>{i + 1}</div>
              </div>
            );
          })}
        </div>
      )}
      <Tampon f={f - mois - 18} text="+ 4 MOIS DE VIE" color={C.plus} size={86} y={1380} angle={-5} />
      {f >= mois + 18 && <Confettis f={f - mois - 18} n={50} burst={{ x: W / 2, y: 1200 }} />}
      <Sfx at={mois + 18} name="ding" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— s11 — personne ne répond ———

const MESSAGES = ["T'es réveillé ?", "Quelqu'un ?? 🙃", "Allô…"];

export const Messages: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tel = spring({ frame: f, fps: FPS, config: { damping: 16 } });
  const envois = [6, mot(p, "s11", 5), mot(p, "s11", 9)];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.04}>
        <Chambre blur={26} />
        <Assombrir a={0.4} />
      </Camera>
      <div style={{
        position: "absolute", left: 150, top: 470 + (1 - tel) * 900, width: 780, height: 820, borderRadius: 70, background: "#0F1220",
        border: "10px solid #2A2F40", boxShadow: "0 0 120px rgba(127,184,232,0.25)", overflow: "hidden", fontFamily: FONT,
      }}>
        <div style={{ padding: "30px 50px 22px", background: "#161A2C", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: "white", fontWeight: 900, fontSize: 46 }}>03:00</span>
          <span style={{ color: "#AEB6C8", fontWeight: 800, fontSize: 36 }}>Les potes 🌙</span>
        </div>
        <div style={{ padding: "30px 36px", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 22 }}>
          {MESSAGES.map((t, i) => {
            if (f < envois[i]) return null;
            const k = spring({ frame: f - envois[i], fps: FPS, config: { damping: 14, stiffness: 220 } });
            return (
              <div key={t} style={{ transform: `scale(${k})`, transformOrigin: "right bottom", textAlign: "right" }}>
                <div style={{ background: "#306CD8", color: "white", fontWeight: 800, fontSize: 50, padding: "18px 30px", borderRadius: "34px 34px 8px 34px" }}>{t}</div>
                <div style={{ color: "#6A7290", fontWeight: 800, fontSize: 28, marginTop: 6 }}>Envoyé ✓</div>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", bottom: 40, width: "100%", textAlign: "center", color: "#6A7290", fontWeight: 800, fontSize: 34 }}>
          Personne n'est en ligne
        </div>
      </div>
      {envois.map((at, i) => <Sfx key={i} at={at} name="bip" volume={0.35} />)}
    </AbsoluteFill>
  );
};

// ——— s12 — tout est fermé, même les chats dorment ———

const Rideau: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={0} y={900} width={520} height={660} fill="#2A2632" />
    <rect x={20} y={1010} width={480} height={550} fill="#4A4856" />
    {Array.from({ length: 18 }).map((_, i) => <rect key={i} x={20} y={1020 + i * 30} width={480} height={5} fill="#3A3846" />)}
    <rect x={30} y={920} width={460} height={80} rx={8} fill="#1A1820" />
    <rect x={150} y={1180} width={220} height={90} rx={10} fill="#E9E6DF" transform="rotate(-4 260 1225)" />
    <text x={260} y={1245} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={C.moins} transform="rotate(-4 260 1225)">FERMÉ</text>
  </g>
);

const Chat: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={-40} rx={90} ry={44 + Math.sin(f / 8) * 3} fill={C.silhouette} />
    <circle cx={70} cy={-44} r={36} fill={C.silhouette} />
    <path d="M 52 -72 l 8 -30 l 16 24 Z M 82 -74 l 12 -28 l 10 28 Z" fill={C.silhouette} />
    <path d="M -86 -30 q -40 30 10 30" stroke={C.silhouette} strokeWidth={18} fill="none" strokeLinecap="round" />
    <path d="M 62 -46 q 8 6 16 0" stroke={C.visage} strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d="M -80 -40 q 70 -70 150 -30" stroke={C.liserePeche} strokeWidth={6} fill="none" opacity={0.6} />
  </g>
);

export const Ferme: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const chats = mot(p, "s12", 7);
  const rx = interpolate(f, [0, d], [760, 160]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.04}>
        <Rue moment="nuit" decalage={f * 9} />
        <Svg>
          <Rideau x={rx} />
          <Heros f={f} x={200} pose={walkPose(f, 0.28)} rims={LUNE} expr={exprAt(f, [[0, "neutre"], [chats, "inquiet"]])} />
          {f >= chats && <Chat f={f} x={interpolate(f, [chats, chats + 18], [1180, 780], clamp)} y={1560} />}
        </Svg>
      </Camera>
      {f >= chats && (
        <div style={{ position: "absolute", left: interpolate(f, [chats, chats + 18], [1180, 800], clamp), top: 1300 - ((f - chats) % 30) * 3,
          fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#CFDDF2" }}>z z</div>
      )}
    </AbsoluteFill>
  );
};

// ——— s13 — tout le monde rêve, sauf toi ———

const REVES = ["🏝️", "🦄", "✈️", "🍕", "🐉", "🎢"];

export const Reve: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sauf = mot(p, "s13", 4);
  const jamais = mot(p, "s13b", 5);
  if (f < sauf) {
    const fen = FENETRES.filter((_, i) => i % 7 === 0).slice(0, REVES.length);
    return (
      <AbsoluteFill>
        <Ciel />
        <Svg>
          <Immeubles f={0} fin={0} />
        </Svg>
        {fen.map((fe, i) => {
          const k = spring({ frame: f - i * 4, fps: FPS, config: { damping: 12 } });
          return (
            <div key={fe.key} style={{ position: "absolute", left: fe.x + 20, top: fe.y - 60 - f * 1.5, transform: `translate(-50%,-50%) scale(${k})`,
              width: 140, height: 110, borderRadius: 60, background: "rgba(242,236,223,0.92)", display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: 64 }}>{REVES[i]}</div>
          );
        })}
      </AbsoluteFill>
    );
  }
  const g = f - sauf;
  const bulle = spring({ frame: g - 8, fps: FPS, config: { damping: 12 } });
  const eclate = f >= jamais;
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - sauf} from={1.02} to={1.1} origin="40% 60%">
        <Chambre />
        <Svg>
          <Lit>
            <Couche f={f} expr={PLAFOND} />
          </Lit>
        </Svg>
      </Camera>
      {!eclate && g >= 8 && (
        <div style={{ position: "absolute", left: 420, top: 760, transform: `translate(-50%,-50%) scale(${bulle})`, width: 300, height: 210, borderRadius: 110,
          border: "8px dashed rgba(242,236,223,0.7)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 900,
          fontSize: 90, color: "rgba(242,236,223,0.7)" }}>…</div>
      )}
      {eclate && f < jamais + 10 && Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const r = 120 + (f - jamais) * 18;
        return <div key={i} style={{ position: "absolute", left: 420 + Math.cos(a) * r, top: 760 + Math.sin(a) * r, width: 18, height: 18, borderRadius: 9,
          background: "rgba(242,236,223,0.7)", opacity: 1 - (f - jamais) / 10 }} />;
      })}
      <Sfx at={jamais} name="claque" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s14 — compter les moutons ———

const Mouton: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-40, 30], [40, 30], [-20, 20], [20, 20]].map(([lx, l], i) => (
      <line key={i} x1={lx} y1={10} x2={lx} y2={10 + l + 20} stroke={C.silhouette} strokeWidth={12} strokeLinecap="round" />
    ))}
    {[[-40, 0], [0, -20], [40, 0], [-20, 15], [20, 15], [0, 5]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={36} fill="#F2ECDF" />)}
    <ellipse cx={70} cy={-14} rx={26} ry={20} fill={C.silhouette} />
    <circle cx={78} cy={-18} r={4} fill={C.visage} />
  </g>
);

export const Moutons: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ferme = mot(p, "s14", 7);
  const compte = mot(p, "s14", 11);
  const total = mot(p, "s14b", 3);
  const reveil = mot(p, "s14b", 8);
  const n = f < compte ? 0 : f < (p.s.s14b ?? d) ? Math.floor((f - compte) / 9) + 1 : Math.round(ease(f, p.s.s14b ?? 0, total, 7, 1200));
  const periode = f < (p.s.s14b ?? d) ? 9 : 3;
  const ph = ((f - compte) % periode) / periode;
  const reve = interpolate(f, [compte, compte + 6, reveil, reveil + 6], [0, 1, 1, 0], clamp);
  const yeux = f >= ferme && f < reveil;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="45% 60%">
        <Chambre />
        <Svg>
          <Lit>
            <Couche f={f} expr={f >= reveil ? GLACE : f >= ferme ? DORT : PLAFOND} blink={yeux ? 1 : undefined} />
          </Lit>
          <g opacity={reve}>
            <ellipse cx={540} cy={800} rx={430} ry={210} fill="rgba(160,180,240,0.12)" />
            <rect x={520} y={860} width={14} height={110} fill="#8A6A4A" />
            <rect x={460} y={880} width={140} height={12} fill="#8A6A4A" />
            <rect x={460} y={920} width={140} height={12} fill="#8A6A4A" />
            <rect x={110} y={968} width={860} height={6} fill="rgba(242,236,223,0.25)" />
            {f >= compte && <Mouton x={200 + ph * 680} y={900 - Math.sin(ph * Math.PI) * 170} s={0.9} />}
          </g>
        </Svg>
      </Camera>
      {f >= compte && (
        <div style={{ position: "absolute", left: W / 2, top: 560, transform: "translateX(-50%)", fontFamily: FONT, fontWeight: 900, fontSize: 96,
          color: f >= reveil ? C.moins : "#F2ECDF", opacity: f >= reveil ? 1 : reve, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>🐑 {fmt(n)}</div>
      )}
      <Sfx at={reveil} name="erreur" volume={0.6} />
    </AbsoluteFill>
  );
};

// ——— s15 — huit heures à fixer le plafond ———

export const Plafond: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const chaque = mot(p, "s15", 6);
  const toujours = mot(p, "s15", 9);
  const vite = f < chaque ? f * 4 : chaque * 4 + (f - chaque) * 24; // minutes écoulées depuis 23 h
  const minutes = 23 * 60 + vite;
  const jour = f >= chaque ? (Math.sin((f - chaque) / 3) + 1) / 2 : 0;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.08} origin="45% 60%">
        <Chambre />
        <AbsoluteFill style={{ background: `rgba(255,190,120,${0.22 * jour})` }} />
        <Svg>
          <Pendule x={540} y={720} h={Math.floor(minutes / 60)} m={minutes % 60} r={130} />
          <Lit>
            <Couche f={f} expr={PLAFOND} blink={0} />
          </Lit>
        </Svg>
      </Camera>
      <Tampon f={f - toujours} text="∞" color={C.moins} size={200} x={830} y={600} angle={-8} />
    </AbsoluteFill>
  );
};

// ——— s16 — en face, une fenêtre s'allume ———

export const FEN_FACE = { x: 690, y: 960 };

export const EnFace: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const allume = mot(p, "s16", 8);
  const regarde = p.s.s16b ?? 80;
  const lui = p.s.s16c ?? 120;
  const salue = mot(p, "s16c", 4);
  const a = interpolate(f, [allume, allume + 3], [0, 1], clamp);
  const zoom = f >= regarde ? 1 + ease(f, regarde, regarde + 24, 0, 4.4) : 1;
  const grosPlan = f >= lui && f < salue;
  const cx = FEN_FACE.x + 45;
  const cy = FEN_FACE.y + 60;
  if (grosPlan) {
    return (
      <AbsoluteFill>
        <Camera f={f - lui} d={salue - lui} from={1} to={1.08}>
          <Chambre blur={22} />
          <Assombrir a={0.3} />
          <Svg>
            <Stickman x={470} y={2620} scale={3.4} shadow={false} rims={LUNE} pose={withLean(POSES.debout, breathe(f, 0.6))}
              expr={exprAt(f, [[lui, "choc"], [lui + 18, "inquiet"]])} blink={0} />
          </Svg>
        </Camera>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(255,210,122,0.18) 100%)" }} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${cx}px ${cy}px` }}>
        <Ciel />
        <Svg>
          <Immeubles f={0} fin={0} />
          <FenetreAllumee x={FEN_FACE.x} y={FEN_FACE.y} a={a}>
            <Stickman x={FEN_FACE.x + 50} y={FEN_FACE.y + 150} scale={0.17} facing={-1} rims={FROID} outfit="aucun" shadow={false} blink={0}
              pose={f >= salue ? withLean(P.salue, Math.sin(f / 4) * 3) : POSES.debout}
              expr={f >= salue ? { ...GLACE, mouth: "coin", look: { x: 0.6, y: 0 } } : GLACE} />
          </FenetreAllumee>
        </Svg>
      </AbsoluteFill>
      {/* encadrement de la fenêtre du héros, en premier plan */}
      {zoom < 1.05 && (
        <Svg>
          <rect x={-20} y={420} width={W + 40} height={1380} fill="none" stroke="#0A0C18" strokeWidth={90} />
          <rect x={W / 2 - 14} y={420} width={28} height={1380} fill="#0A0C18" />
        </Svg>
      )}
      <AbsoluteFill style={{ background: `rgba(255,220,150,${0.35 * interpolate(f - allume, [0, 2, 10], [0, 1, 0], clamp)})` }} />
      <Sfx at={allume} name="claque" volume={0.35} />
      <Sfx at={regarde} name="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
};

