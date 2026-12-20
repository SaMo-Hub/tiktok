import React from "react";
import { AbsoluteFill, Easing, interpolate, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Restaurant } from "../../decor/Restaurant";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import type { Expression } from "../../rig/Face";
import type { Pose, Vec } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type StickmanProps } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { fmt } from "../../ui/Bandeau";
import { Camera, Confettis, Etiquette, Flash, FondNuit, Onde, Rembobinage, Tampon } from "../../ui/Habillage";
import { Tasse } from "../../essais/Essais";
import { Assombrir, ease, Parole, Sfx, Svg } from "../../ui/Outils";

export type PlanProps = { f: number; d: number; w: number[] };

// ——— Personnages récurrents ———

const PATRON = { x: 835, y: 1575, scale: 1.15, facing: -1 as const };
const HEROS_LARGE = { x: 310, y: 1560, scale: 1.1 };
const GROS_PLAN = { x: 470, y: 2620, scale: 3.4, shadow: false, rims: [{ dx: -12, dy: -9, color: C.liserePeche }] };
const PLAN_TAILLE = { x: 470, y: 2010, scale: 2.1, shadow: false, rims: [{ dx: -12, dy: -9, color: C.liserePeche }] };

const Patron: React.FC<{ pose: Pose; expr: Expression; f: number }> = ({ pose, expr, f }) => (
  <Stickman {...PATRON} pose={withLean(pose, breathe(f + 20, 0.8))} expr={expr} blink={blinkAt(f, 2)} outfit="costume"
    rims={[{ dx: 11, dy: -8, color: C.lisereFroid }]} />
);

const Heros: React.FC<Partial<StickmanProps> & { pose: Pose; expr: Expression; f: number }> = ({ f, pose, ...p }) => (
  <Stickman x={HEROS_LARGE.x} y={HEROS_LARGE.y} scale={HEROS_LARGE.scale} blink={blinkAt(f)} {...p}
    pose={withLean(pose, breathe(f))} />
);

// ——— Café renversé ———

const bezier = (a: Vec, c: Vec, b: Vec, t: number): Vec => ({
  x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * c.x + t * t * b.x,
  y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * c.y + t * t * b.y,
});

const Cafe: React.FC<{ p: number; from: Vec; to: Vec }> = ({ p, from, to }) => {
  if (p <= 0) return null;
  const ctrl = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 160 };
  const drops = [0, 0.05, 0.1, 0.16, 0.23, 0.3];
  return (
    <g fill="#5A3418">
      {p < 1 &&
        drops.map((k, i) => {
          const t = p - k;
          if (t <= 0) return null;
          const pt = bezier(from, ctrl, to, Math.min(1, t));
          const r = i === 0 ? 26 : 16 - i * 1.6;
          return <ellipse key={i} cx={pt.x} cy={pt.y} rx={r * 1.3} ry={r} />;
        })}
      {p >= 1 && (
        <g>
          <path d={`M ${to.x - 40} ${to.y - 10} q 20 -30 50 -12 q 30 -10 34 22 q 10 30 -16 44 q -6 40 -22 2 q -30 10 -46 -20 q -14 -20 0 -36 Z`} />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={to.x - 20 + i * 22} cy={to.y + 40 + Math.min(1, p - 1) * 0 + i * 12} r={7} />
          ))}
        </g>
      )}
    </g>
  );
};

// s01 / s27 — le café part sur le patron. fin = le claquement ne marche plus.
export const Renverse: React.FC<PlanProps & { fin?: boolean }> = ({ f, d, fin }) => {
  const walk = walkPose(f);
  const tient: Pose = { ...walk, armFront: POSES.tientTasse.armFront, armBack: walk.armBack };
  const heroPose = poseAt(f, FPS, [
    [0, tient],
    [9, "renverse"],
    ...(fin ? ([[d - 40, "claque"]] as [number, Pose | "claque"][]) : []),
  ]);
  const hx = interpolate(f, [0, 9], [230, HEROS_LARGE.x], { extrapolateRight: "clamp" });
  const heroProps = { ...HEROS_LARGE, x: hx, pose: heroPose };
  const hand = jointWorld(heroProps, "handFront");
  const chest = jointWorld({ ...PATRON, pose: POSES.surpris }, "shoulder");
  const p = interpolate(f, [12, 26], [0, 1], { extrapolateLeft: "clamp" }) + (f >= 26 ? 1 : 0) * 0;
  const hit = f >= 26;
  const tilt = interpolate(f, [9, 15], [0, 115], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} shake={hit && f < 34 ? 14 : 0}>
        <Bureau />
        <Svg>
          <Patron f={f} pose={poseAt(f, FPS, [[0, "debout"], [26, "surpris"]])} expr={exprAt(f, [[0, "neutre"], [26, "choc"]])} />
          <Heros f={f} {...heroProps} expr={exprAt(f, [[0, "neutre"], [10, "choc"], ...(fin ? ([[d - 40, "concentre"], [d - 22, "inquiet"]] as [number, "concentre" | "inquiet"][]) : [])])}
            held={<Tasse angle={tilt} pleine={tilt < 60} />} />
          <Cafe p={hit ? 1 : p} from={{ x: hand.x + 30, y: hand.y - 30 }} to={{ x: chest.x - 10, y: chest.y + 40 }} />
        </Svg>
      </Camera>
      <Sfx at={8} name="whoosh" volume={0.5} />
      <Sfx at={26} name="impact" volume={0.8} />
      {fin && <Sfx at={d - 28} name="claque" volume={0.7} />}
    </AbsoluteFill>
  );
};

// s02 — claquement de doigts
export const Claque: React.FC<PlanProps & { rate?: boolean }> = ({ f, d, w, rate }) => {
  const snap = w[3] ?? 16;
  const pose = poseAt(f, FPS, [[0, "debout"], [2, "claque"]]);
  const props = { ...PLAN_TAILLE, pose };
  const hand = jointWorld(props, "handFront");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.08}>
        <Bureau blur={18} />
        <Svg>
          <Stickman {...props} expr={exprAt(f, [[0, "concentre"], [snap, rate ? "choc" : "sournois"]])} blink={0} />
          {!rate && <Onde f={f - snap} x={hand.x} y={hand.y} />}
        </Svg>
      </Camera>
      {!rate && <Flash f={f - snap} dur={5} />}
      <Sfx at={snap} name="claque" volume={0.9} />
    </AbsoluteFill>
  );
};

// s03 — rembobinage : tout repart en arrière, puis rien n'est arrivé.
export const Rembobine: React.FC<PlanProps> = ({ f, d }) => {
  const R = 22;
  const back = interpolate(f, [0, R], [1, 0], { extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const heroPose = f < R ? poseAt(f, FPS, [[0, "renverse"], [8, "tientTasse"]], 60) : POSES.tientTasse;
  const heroProps = { ...HEROS_LARGE, pose: heroPose };
  const hand = jointWorld(heroProps, "handFront");
  const chest = jointWorld({ ...PATRON, pose: POSES.surpris }, "shoulder");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.05} to={1.08}>
        <Bureau />
        <Svg>
          <Patron f={f} pose={f < R ? poseAt(f, FPS, [[0, "surpris"], [10, "debout"]], 60) : POSES.debout}
            expr={exprAt(f, [[0, "choc"], [12, "neutre"]])} />
          <Heros f={f} {...heroProps} expr={exprAt(f, [[0, "choc"], [R, "sournois"]])}
            held={<Tasse angle={f < R ? 115 * back : 0} pleine={f >= R - 6} />} />
          {f < R && <Cafe p={back} from={{ x: hand.x + 30, y: hand.y - 30 }} to={{ x: chest.x - 10, y: chest.y + 40 }} />}
        </Svg>
      </Camera>
      <Rembobinage f={f} dur={R} />
      <Sfx at={0} name="rembobine" volume={0.7} />
    </AbsoluteFill>
  );
};

// s04 — frise : on recule de 10 secondes.
export const Frise: React.FC<PlanProps> = ({ f, d, w }) => {
  const go = w[5] ?? 30; // « revenir »
  const x0 = 140;
  const x1 = 940;
  const px = ease(f, go, go + 28, x1, x0);
  const y = 1150;
  const s = spring({ frame: f - (w[6] ?? go), fps: FPS, config: { damping: 12 } });
  const arc = ease(f, go, go + 28, 0, 1);
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke="#C9D6F0" strokeWidth={8} strokeLinecap="round" />
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={i} x1={x0 + (i * (x1 - x0)) / 10} y1={y - (i % 5 === 0 ? 40 : 22)} x2={x0 + (i * (x1 - x0)) / 10} y2={y}
            stroke="#C9D6F0" strokeWidth={6} />
        ))}
        <path d={`M ${x1} ${y - 90} Q ${(x0 + x1) / 2} ${y - 330} ${x0} ${y - 90}`} fill="none" stroke={C.jaune} strokeWidth={12}
          strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - arc)} />
        <Stickman x={px} y={y - 6} scale={0.42} pose={POSES.debout} expr={exprAt(f, [[0, "neutre"], [go + 28, "sournois"]])}
          blink={blinkAt(f)} shadow={false} rims={[{ dx: -10, dy: -8, color: C.liserePeche }]} />
        <path d={`M ${px - 22} ${y + 60} L ${px + 22} ${y + 60} L ${px} ${y + 24} Z`} fill={C.jaune} />
      </Svg>
      <div style={{ position: "absolute", top: y + 90, left: x0 - 60, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#C9D6F0" }}>−10 S</div>
      <div style={{ position: "absolute", top: y + 90, left: x1 - 150, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#C9D6F0" }}>MAINTENANT</div>
      <div
        style={{
          position: "absolute", top: 560, width: W, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 230,
          color: C.jaune, textShadow: `0 0 50px ${C.jaune}77`, transform: `scale(${s})`,
        }}
      >
        −10 S
      </div>
      <Sfx at={go} name="rembobine" volume={0.5} />
    </AbsoluteFill>
  );
};

// Gros plan générique sur le héros.
export const GrosPlan: React.FC<PlanProps & {
  expr: Expression | ((f: number) => Expression); decor?: "bureau" | "restaurant"; sombre?: number; zoom?: [number, number];
  pose?: Pose; shake?: number; blink?: boolean; children?: React.ReactNode; over?: React.ReactNode;
}> = ({ f, d, expr, decor = "bureau", sombre = 0, zoom = [1, 1.07], pose = POSES.debout, shake = 0, blink = true, children, over }) => (
  <AbsoluteFill>
    <Camera f={f} d={d} from={zoom[0]} to={zoom[1]} shake={shake}>
      {decor === "bureau" ? <Bureau floorY={1700} blur={18} /> : <Restaurant blur={20} />}
      {sombre > 0 && <Assombrir a={sombre} />}
      <Svg>
        <Stickman {...GROS_PLAN} pose={withLean(pose, breathe(f, 0.6))} expr={typeof expr === "function" ? expr(f) : expr}
          blink={blink ? blinkAt(f) : 0} />
        {children}
      </Svg>
    </Camera>
    {over}
  </AbsoluteFill>
);

// s06 / s14 — cartes PLUS / MOINS
export const CarteEtiquette: React.FC<PlanProps & { type: "plus" | "moins" }> = ({ f, type }) => (
  <AbsoluteFill>
    <FondNuit />
    <Etiquette type={type} f={f} big />
    <Sfx at={0} name="whoosh" volume={0.6} />
  </AbsoluteFill>
);

// s07 → s09 — la copie du contrôle surprise
const QUESTIONS = [
  ["1. Date de la bataille de Marignan ?", "1515"],
  ["2. Résoudre x² − 5x + 6 = 0", "x = 2 ou 3"],
  ["3. Capitale du Kazakhstan ?", "Astana"],
];

export const Copie: React.FC<PlanProps & { phase: 0 | 1 | 2 }> = ({ f, w, phase }) => {
  const slide = phase === 0 ? spring({ frame: f, fps: FPS, config: { damping: 16 } }) : 1;
  const answersAt = phase === 1 ? (w[7] ?? 50) : -999;
  const rewindAt = phase === 1 ? (w[5] ?? 30) : -999;
  return (
    <AbsoluteFill>
      <FondNuit />
      <div
        style={{
          position: "absolute", left: 150, top: 600 + (1 - slide) * 1400, width: 780, height: 900, background: "#F2ECDF",
          transform: "rotate(-3deg)", borderRadius: 10, boxShadow: "0 30px 60px rgba(0,0,0,0.5)", padding: "56px 56px",
          fontFamily: FONT, color: "#1F2A44",
        }}
      >
        <div style={{ fontWeight: 900, fontSize: 60, letterSpacing: 1 }}>CONTRÔLE SURPRISE</div>
        <div style={{ fontWeight: 600, fontSize: 30, opacity: 0.6, marginTop: 6 }}>Nom : ____________ Note : ____ / 20</div>
        {QUESTIONS.map(([q, a], i) => {
          const show = phase === 2 || (phase === 1 && f >= answersAt + i * 7);
          return (
            <div key={q} style={{ marginTop: 64 }}>
              <div style={{ fontWeight: 700, fontSize: 36 }}>{q}</div>
              <div style={{ height: 70, borderBottom: "3px dashed #B9B2A3", position: "relative" }}>
                {show && (
                  <span style={{ position: "absolute", left: 20, bottom: 6, fontWeight: 800, fontSize: 46, color: "#2C4BA0", transform: "rotate(-2deg)" }}>
                    {a} <span style={{ color: C.plus }}>✓</span>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {phase === 1 && <Rembobinage f={f - rewindAt} dur={14} />}
      {phase === 1 && <Sfx at={rewindAt} name="rembobine" volume={0.55} />}
      {phase === 2 && <Tampon f={f - 2} text="20/20" size={170} x={700} y={1120} angle={-12} />}
      {phase === 0 && <Sfx at={0} name="whoosh" volume={0.5} />}
      {phase === 2 && <Sfx at={2} name="impact" volume={0.8} />}
      {phase === 2 && <Sfx at={6} name="ding" volume={0.5} />}
    </AbsoluteFill>
  );
};

// s10 — pierre, feuille, ciseaux
const Bulle: React.FC<{ x: number; y: number; emoji: string; f: number }> = ({ x, y, emoji, f }) => {
  const s = spring({ frame: f, fps: FPS, config: { damping: 11, stiffness: 220 } });
  if (f < 0) return null;
  return (
    <div style={{
      position: "absolute", left: x - 85, top: y - 85, width: 170, height: 170, borderRadius: 85, background: "#F2ECDF",
      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 100, transform: `scale(${s})`,
      boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
    }}>{emoji}</div>
  );
};

export const Chifoumi: React.FC<PlanProps> = ({ f, d, w }) => {
  const reveal = w[3] ?? 60;
  const pump = f < reveal ? Math.abs(Math.sin(f / 4.5)) * 70 : 0;
  const bras = (base: Pose): Pose => ({ ...base, armFront: [70, 15 + pump * 0.8] });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Bureau />
        <Svg>
          <Stickman x={300} y={1560} scale={1.1} pose={withLean(bras(POSES.debout), breathe(f))} blink={blinkAt(f)}
            expr={exprAt(f, [[0, "concentre"], [reveal, "joie"]])} />
          <Stickman x={790} y={1560} scale={1.1} facing={-1} pose={withLean(bras(POSES.debout), breathe(f + 9))} blink={blinkAt(f, 1)}
            outfit="aucun" rims={[{ dx: 11, dy: -8, color: C.lisereFroid }]}
            expr={exprAt(f, [[0, "concentre"], [reveal, "douleur"]])} />
        </Svg>
      </Camera>
      <Bulle x={330} y={790} emoji="✋" f={f - reveal} />
      <Bulle x={760} y={790} emoji="✊" f={f - reveal} />
      <Tampon f={f - (w[6] ?? reveal + 20)} text={`${fmt(1247)} – 0`} color={C.jaune} size={110} y={575} angle={-6} />
      <Sfx at={reveal} name="ding" volume={0.5} />
      <Sfx at={w[6] ?? reveal + 20} name="impact" volume={0.7} />
    </AbsoluteFill>
  );
};

// s11 → s13 — premier rendez-vous
const Table: React.FC = () => (
  <g>
    <rect x={530} y={1290} width={22} height={270} fill="#1A1014" />
    <ellipse cx={541} cy={1560} rx={80} ry={14} fill="#1A1014" />
    <ellipse cx={541} cy={1290} rx={150} ry={26} fill="#6E4A3A" />
    <path d="M 470 1210 L 500 1210 L 495 1285 L 475 1285 Z" fill="#E9D9C0" opacity={0.85} />
    <path d="M 585 1210 L 615 1210 L 610 1285 L 590 1285 Z" fill="#E9D9C0" opacity={0.85} />
  </g>
);

const RendezVous: React.FC<{ f: number; d: number; heroPose: Pose; heroExpr: Expression; elleExpr: Expression; ellePose?: Pose; children?: React.ReactNode }> = ({
  f, d, heroPose, heroExpr, elleExpr, ellePose = POSES.debout, children,
}) => (
  <Camera f={f} d={d} from={1} to={1.05}>
    <Restaurant />
    <Svg>
      <Stickman x={300} y={1560} scale={1.1} pose={withLean(heroPose, breathe(f))} expr={heroExpr} blink={blinkAt(f)} />
      <Stickman x={790} y={1560} scale={1.1} facing={-1} pose={withLean(ellePose, breathe(f + 11))} expr={elleExpr} blink={blinkAt(f, 1)}
        outfit="sweatRouge" barrette rims={[{ dx: 11, dy: -8, color: C.liserePeche }]} />
      <Table />
      {children}
    </Svg>
  </Camera>
);

const BOF: Expression = { eyes: "demi", lid: 0.6, eyeTilt: 0, browY: 0.02, browTilt: -6, mouth: "trait" };
const BLASE: Expression = { eyes: "demi", lid: 0.68, eyeTilt: 0, browY: 0.07, browTilt: -3, mouth: "trait" };

export const Blague: React.FC<PlanProps> = ({ f, d, w }) => {
  const plat = w[6] ?? 50;
  const geste: Pose = { ...POSES.pointe, armFront: [70 + Math.sin(f / 3) * 15, 40] };
  return (
    <AbsoluteFill>
      <RendezVous f={f} d={d} heroPose={f < plat ? geste : POSES.debout} heroExpr={exprAt(f, [[0, "joie"], [plat + 4, "inquiet"]])}
        elleExpr={BOF}>
        {f >= plat && (
          <text x={790} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="white">…</text>
        )}
      </RendezVous>
      {f >= plat + 8 && (
        <div style={{ position: "absolute", left: 480, top: 1500, fontFamily: FONT, fontWeight: 700, fontStyle: "italic", fontSize: 40, color: "#9A8F98" }}>
          cri-cri…
        </div>
      )}
    </AbsoluteFill>
  );
};

export const Recommence: React.FC<PlanProps> = ({ f, d, w }) => {
  const beats = [w[0] ?? 0, w[2] ?? 30, w[3] ?? 55];
  const i = beats.filter((b) => f >= b).length - 1;
  const poses: Pose[] = [POSES.pointe, POSES.surpris, POSES.claque];
  const exprs: Expression[] = [
    { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "sourire" },
    { eyes: "rond", browY: -0.12, browTilt: -10, mouth: "ovale", look: { x: 0.5, y: 0 } },
    { eyes: "demi", lid: 0.3, eyeTilt: 4, browY: -0.02, browTilt: 8, mouth: "coin" },
  ];
  const elle: Expression[] = [BOF, { ...BOF, browTilt: 8 }, { ...BOF, mouth: "coin" }];
  return (
    <AbsoluteFill>
      <RendezVous f={f} d={d} heroPose={poses[Math.max(0, i)]} heroExpr={exprs[Math.max(0, i)]} elleExpr={elle[Math.max(0, i)]} />
      {beats.map((b, k) => (
        <React.Fragment key={k}>
          <Rembobinage f={f - b} dur={9} />
          <Sfx at={b} name="rembobine" volume={0.4} />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

export const Rire: React.FC<PlanProps> = ({ f, d }) => {
  const bounce: Pose = { ...POSES.debout, lean: -6 + Math.sin(f / 2.2) * 5, head: -8, armFront: [30, 100], armBack: [-20, 90] };
  return (
    <AbsoluteFill>
      <RendezVous f={f} d={d} heroPose={POSES.debout} heroExpr={exprAt(f, [[0, "choc"], [8, "joie"]])}
        elleExpr={{ eyes: "arc", browY: -0.08, browTilt: -6, mouth: "ovale" }} ellePose={bounce} />
      {["HA", "HA !"].map((t, k) => {
        const s = spring({ frame: f - 3 - k * 7, fps: FPS, config: { damping: 10 } });
        return (
          <div key={k} style={{
            position: "absolute", left: 700 + k * 110, top: 650 - k * 80, fontFamily: FONT, fontWeight: 900, fontSize: 90, color: "white",
            transform: `rotate(${k ? 10 : -8}deg) scale(${s})`, textShadow: "0 5px 0 rgba(0,0,0,0.4)",
          }}>{t}</div>
        );
      })}
      <Sfx at={4} name="ding" volume={0.45} />
    </AbsoluteFill>
  );
};

// s16 / s17 — durée de la journée
export const Barres: React.FC<PlanProps & { phase: 0 | 1 }> = ({ f, phase }) => {
  const max = 31;
  const L = 700;
  const eux = phase === 0 ? ease(f, 15, 60, 0, 24) : 24;
  const toi = phase === 0 ? ease(f, 15, 60, 0, 24) : ease(f, 4, 30, 24, 30);
  const row = (label: string, h: number, y: number, color: string) => (
    <div style={{ position: "absolute", left: 100, top: y, fontFamily: FONT }}>
      <div style={{ fontWeight: 800, fontSize: 46, color: "#C9D6F0", marginBottom: 14 }}>{label}</div>
      <div style={{ width: L, height: 90, background: "rgba(255,255,255,0.08)", borderRadius: 14, position: "relative" }}>
        <div style={{ width: (h / max) * L, height: 90, background: color, borderRadius: 14 }} />
        <div style={{ position: "absolute", left: (h / max) * L + 20, top: 8, fontWeight: 900, fontSize: 64, color, whiteSpace: "nowrap" }}>
          {Math.round(h)} H
        </div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <FondNuit />
      <div style={{ position: "absolute", top: 640, width: W, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 56, color: "white" }}>
        DURÉE D'UNE JOURNÉE
      </div>
      {row("LES AUTRES", eux, 820, "#8FB3E8")}
      {row("TOI", toi, 1080, phase === 1 && toi > 24.2 ? C.moins : "#8FB3E8")}
      <div style={{ position: "absolute", left: 100 + (24 / max) * L, top: 800, height: 420, borderLeft: "4px dashed rgba(255,255,255,0.35)" }} />
      {phase === 1 && <Sfx at={4} name="whoosh" volume={0.4} />}
    </AbsoluteFill>
  );
};

// s18 — la même minute, deux cents fois
const Horloge: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="none" stroke="#C9D6F0" strokeWidth={4} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.55} stroke="#C9D6F0" strokeWidth={4} strokeLinecap="round" transform="rotate(-60)" />
    <line x1={0} y1={0} x2={0} y2={-r * 0.8} stroke={C.jaune} strokeWidth={3} strokeLinecap="round" transform={`rotate(${a})`} />
  </g>
);

export const Horloges: React.FC<PlanProps> = ({ f, w }) => {
  const cols = 8;
  const rows = 11;
  const big = w[6] ?? 40;
  const s = spring({ frame: f - big, fps: FPS, config: { damping: 11 } });
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        {Array.from({ length: cols * rows }).map((_, i) => {
          if (f < i * 0.5) return null;
          const cx = 105 + (i % cols) * 124;
          const cy = 520 + Math.floor(i / cols) * 124;
          return <Horloge key={i} x={cx} y={cy} r={46} a={(f * 6) % 360} />;
        })}
      </Svg>
      <AbsoluteFill style={{ background: `rgba(11,15,28,${0.55 * Math.min(1, Math.max(0, s))})` }} />
      <div style={{
        position: "absolute", top: 760, width: W, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 260,
        color: C.jaune, textShadow: `0 0 60px ${C.jaune}88`, transform: `scale(${Math.max(0, s)})`,
      }}>×200</div>
      <Sfx at={big} name="impact" volume={0.6} />
    </AbsoluteFill>
  );
};

// s19b — fête surprise, le héros s'en fiche
export const Surprise: React.FC<PlanProps> = ({ f, d }) => {
  const saut = (k: number) => Math.max(0, Math.sin((f + k) / 4)) * 60;
  const ami = (x: number, facing: 1 | -1, k: number) => (
    <Stickman x={x} y={1560 - saut(k)} scale={1.0} facing={facing} pose={POSES.surpris} expr={exprAt(f, [[0, "joie"]])}
      outfit="aucun" blink={0} rims={[{ dx: 11 * -facing, dy: -8, color: C.lisereFroid }]} />
  );
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.04}>
        <Bureau />
        <Svg>
          {ami(170, 1, 0)}
          {ami(910, -1, 6)}
          <Stickman x={540} y={1570} scale={1.15} pose={withLean(POSES.debout, breathe(f))} expr={BLASE} blink={blinkAt(f)} />
        </Svg>
        <Confettis f={f} burst={{ x: 540, y: 900 }} n={70} />
      </Camera>
      <Tampon f={f - 1} text="SURPRISE !" color="white" size={120} y={620} angle={-5} />
      <Sfx at={1} name="impact" volume={0.5} />
    </AbsoluteFill>
  );
};

// s20 — quelle version était la vraie ?
export const Versions: React.FC<PlanProps> = ({ f, d, w }) => {
  const flick = w[6] ?? 70; // « était »
  const fantomes: [number, Pose, Expression | "joie" | "choc" | "sournois" | "douleur"][] = [
    [-330, POSES.pointe, "joie"],
    [-170, POSES.surpris, "choc"],
    [170, POSES.claque, "sournois"],
    [330, POSES.debout, "douleur"],
  ];
  const spread = ease(f, 0, 40, 0.3, 1);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06}>
        <Bureau blur={20} />
        <Assombrir a={0.35} />
        <Svg>
          {fantomes.map(([dx, pose, e], i) => {
            const on = f < flick || (f + i * 3) % 8 < 5;
            return (
              <Stickman key={i} x={540 + dx * spread} y={1620} scale={1.25} facing={dx < 0 ? 1 : -1} pose={withLean(pose, breathe(f + i * 7))}
                expr={exprAt(f, [[0, e]])} blink={0} opacity={on ? 0.45 : 0.1} rims={[{ dx: -10, dy: -8, color: "#8FB3E8" }]} />
            );
          })}
          <Stickman x={540} y={1620} scale={1.3} pose={withLean(POSES.debout, breathe(f))} expr={exprAt(f, [[0, "neutre"], [flick, "inquiet"]])} blink={blinkAt(f)} />
          <text x={540} y={760} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={150} fill={C.jaune}
            opacity={f >= flick ? 1 : 0}>?</text>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// s21 — le claquement qui ne marche plus
export const ClaqueRien: React.FC<PlanProps> = ({ f, d, w }) => {
  const leve = w[3] ?? 20;
  const snap = w[5] ?? 35;
  const rien = w[6] ?? 50;
  const pose = poseAt(f, FPS, [[0, "debout"], [leve, "claque"]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.08} shake={f >= rien && f < rien + 8 ? 10 : 0}>
        <Bureau blur={18} />
        <AbsoluteFill style={{ background: "rgba(255,190,120,0.10)" }} />
        <Svg>
          <Stickman {...PLAN_TAILLE} pose={pose} expr={exprAt(f, [[0, "sournois"], [snap + 6, "neutre"], [rien, "choc"]])} blink={blinkAt(f)} />
        </Svg>
      </Camera>
      <Sfx at={snap} name="claque" volume={0.9} />
    </AbsoluteFill>
  );
};

// s23 — le compteur et sa limite
export const Limite: React.FC<PlanProps> = ({ f, w }) => {
  const rev = w[7] ?? 70; // « limite »
  const s = spring({ frame: f - rev, fps: FPS, config: { damping: 10, stiffness: 240 } });
  const ligne = (label: string, value: string, color: string, top: number, scale = 1) => (
    <div style={{
      position: "absolute", top, width: W, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 30,
      fontFamily: FONT, transform: `scale(${scale})`,
    }}>
      <span style={{ fontWeight: 800, fontSize: 64, color: "#E8E8EE", letterSpacing: 3 }}>{label}</span>
      <span style={{ fontWeight: 900, fontSize: 190, color, textShadow: `0 0 50px ${color}88`, whiteSpace: "nowrap" }}>{value}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: C.bandeau }}>
      {ligne("RETOURS", fmt(10000), "#F4F4F8", 600)}
      <div style={{ position: "absolute", top: 880, left: 190, width: 700, height: 4, background: "#2A2A33" }} />
      {f < rev ? ligne("LIMITE", "???", C.jaune, 930) : ligne("LIMITE", fmt(10000), C.moins, 930, 0.6 + 0.4 * s)}
      <Flash f={f - rev} dur={8} color={C.moins} />
      <Sfx at={rev} name="impact" volume={0.9} />
    </AbsoluteFill>
  );
};

// s25 — carte titre
export const Titre: React.FC<PlanProps> = ({ f }) => {
  const s = spring({ frame: f - 4, fps: FPS, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      <Svg>
        <g opacity={0.18} style={{ filter: "blur(6px)" }}>
          <Stickman {...GROS_PLAN} y={2900} pose={POSES.debout} expr={{ eyes: "demi", lid: 0.5, mouth: "trait" }} rims={[]} />
        </g>
      </Svg>
      <div style={{ position: "absolute", top: 700, width: W, textAlign: "center", fontFamily: FONT }}>
        <div style={{ fontWeight: 800, fontSize: 64, color: "white", letterSpacing: 2, opacity: Math.min(1, f / 6) }}>ET SI TU POUVAIS</div>
        <div style={{
          fontWeight: 900, fontSize: 112, lineHeight: 1.02, color: C.jaune, marginTop: 20, padding: "0 70px",
          textShadow: `0 0 40px ${C.jaune}77`, transform: `scale(${s})`,
        }}>
          REVENIR 10&nbsp;SECONDES EN&nbsp;ARRIÈRE&nbsp;?
        </div>
      </div>
      <Sfx at={0} name="whoosh" volume={0.6} />
    </AbsoluteFill>
  );
};

// s26 — et justement…
export const Approche: React.FC<PlanProps> = ({ f, d }) => {
  const walk = walkPose(f);
  const pose: Pose = { ...walk, armFront: POSES.tientTasse.armFront };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.02}>
        <Bureau />
        <Svg>
          <Patron f={f} pose={POSES.debout} expr={exprAt(f, [[0, "neutre"]])} />
          <Heros f={f} x={interpolate(f, [0, d], [120, 230])} pose={pose} expr={exprAt(f, [[0, "neutre"]])} held={<Tasse />} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// s10b — le loto : dix secondes, c'est trop court
const BOULES: [number, string][] = [[7, "#E2B93B"], [13, "#D8343A"], [21, "#2FB357"], [32, "#306CD8"], [38, "#24C0B4"], [44, "#C8413B"]];

export const Loto: React.FC<PlanProps> = ({ f, w }) => {
  const rate = w[5] ?? 45; // « trop »
  const essai = w[7] ?? 65; // « Tu as essayé »
  return (
    <AbsoluteFill>
      <FondNuit />
      <div style={{ position: "absolute", top: 600, width: W, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "white" }}>
        TIRAGE DU LOTO
      </div>
      {BOULES.map(([n, color], i) => {
        const s = spring({ frame: f - 4 - i * 5, fps: FPS, config: { damping: 9, stiffness: 180 } });
        const x = 140 + (i % 3) * 300;
        const y = 820 + Math.floor(i / 3) * 290;
        return (
          <div key={n} style={{
            position: "absolute", left: x, top: y - (1 - s) * 500, width: 200, height: 200, borderRadius: 100, background: color,
            display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(1, Math.max(0, s * 2)),
            boxShadow: "inset -18px -22px 0 rgba(0,0,0,0.18), 0 14px 30px rgba(0,0,0,0.45)",
          }}>
            <div style={{ width: 110, height: 110, borderRadius: 55, background: "#F2ECDF", display: "flex", alignItems: "center",
              justifyContent: "center", fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#1F2A44" }}>{n}</div>
          </div>
        );
      })}
      <Tampon f={f - rate} text="TROP COURT" size={120} y={1000} angle={-9} />
      <Rembobinage f={f - essai} dur={10} />
      <Sfx at={rate} name="impact" volume={0.7} />
      <Sfx at={essai} name="rembobine" volume={0.5} />
    </AbsoluteFill>
  );
};

// s19c — tu réponds avant qu'on te pose la question
export const Bizarre: React.FC<PlanProps> = ({ f, d, w }) => {
  const rep = w[6] ?? 40; // « réponds »
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Bureau />
        <Svg>
          <Stickman x={300} y={1560} scale={1.1} pose={withLean(POSES.debout, breathe(f))} blink={blinkAt(f)}
            expr={exprAt(f, [[0, "neutre"], [rep, "sournois"]])} />
          <Stickman x={790} y={1560} scale={1.1} facing={-1} outfit="aucun" rims={[{ dx: 11, dy: -8, color: C.lisereFroid }]}
            pose={poseAt(f, FPS, [[0, POSES.pointe], [rep + 4, "surpris"]])} blink={blinkAt(f, 1)}
            expr={exprAt(f, [[0, "neutre"], [rep + 4, "choc"]])} />
        </Svg>
      </Camera>
      <Parole f={f - rep} x={330} y={830} text="OUI, À 19 H !" />
      <Parole f={f - rep - 12} x={790} y={830} text="… ?" />
    </AbsoluteFill>
  );
};

// s23b — les derniers retours, gaspillés sur une blague (souvenir en noir et blanc)
export const Gaspille: React.FC<PlanProps> = (p) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: "grayscale(0.9) contrast(1.1) brightness(0.85)" }}>
      <Rire {...p} />
    </AbsoluteFill>
    <Rembobinage f={p.f} dur={10} label="SOUVENIR" />
    <Sfx at={0} name="rembobine" volume={0.4} />
  </AbsoluteFill>
);

export { BLASE };
