import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Hopital } from "../../decor/Hopital";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import type { Expression } from "../../rig/Face";
import { mixPose, type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type StickmanProps } from "../../rig/Stickman";
import { C, FONT, FPS, H, W } from "../../theme";
import { fmt } from "../../ui/Bandeau";
import { Camera, Confettis, Etiquette, Flash, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, ease, Parole, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène (frames depuis le début du plan).
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]> };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;

// ——— Poses propres à l'épisode ———

const P = {
  brasCroises: { ...POSES.debout, armFront: [30, 120], armBack: [35, 110] },
  telephone: { ...POSES.debout, head: 14, armFront: [20, 110] },
  mange: { ...POSES.debout, head: -2, armFront: [40, 125] },
  course1: { lean: 14, head: -4, armBack: [-45, 70], armFront: [55, 85], legBack: [-28, -55], legFront: [55, -75] },
  course2: { lean: 14, head: -4, armBack: [55, 85], armFront: [-45, 70], legBack: [55, -75], legFront: [-28, -55] },
  tendLaisse: { ...POSES.debout, lean: 8, armFront: [55, 10] },
  allonge: { lean: 0, head: -6, armBack: [-6, 4], armFront: [20, 30], legBack: [0, 0], legFront: [2, 0] },
  assisJambe: { ...POSES.assis, legFront: [88, -30] },
  assisTendue: { ...POSES.assis, lean: -8, legFront: [90, 0], armFront: [40, 40] },
} satisfies Record<string, Pose>;

const courseAt = (f: number) => mixPose(P.course1, P.course2, (Math.sin(f * 0.55) + 1) / 2);

const RAVI: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "sourire" };
const TETU: Expression = { eyes: "demi", lid: 0.45, eyeTilt: 8, browY: 0.06, browTilt: 22, mouth: "trait" };
const ESPOIR: Expression = { eyes: "rond", browY: -0.08, browTilt: -12, mouth: "coin", look: { x: 0.3, y: 0.4 } };
const ENVIEUX: Expression = { eyes: "demi", lid: 0.4, eyeTilt: -6, browY: 0, browTilt: -16, mouth: "grimace" };

// ——— Personnages ———

type Perso = Omit<StickmanProps, "x" | "y" | "scale" | "pose" | "expr">;
const FROID = [{ dx: 11, dy: -8, color: C.lisereFroid }];

const R = 95;
const FX = R * 0.2;
const GAP = R * 0.32;
const Lunettes: React.FC = () => (
  <g fill="none" stroke="#3A3A44" strokeWidth={6}>
    <circle cx={FX - GAP} cy={-2} r={R * 0.22} />
    <circle cx={FX + GAP} cy={-2} r={R * 0.22} />
    <line x1={FX - GAP + R * 0.22} y1={-6} x2={FX + GAP - R * 0.22} y2={-6} />
  </g>
);

const POTE: Perso = { outfit: "sweatVert", rims: FROID, facing: -1 };
const MEDECIN: Perso = { outfit: "blouse", rims: FROID, facing: -1, cheveux: { couleur: "#3A2A24", style: "carre" }, tete: <Lunettes /> };

const GROS_PLAN = { x: 470, y: 2620, scale: 3.4, shadow: false, rims: [{ dx: -12, dy: -9, color: C.liserePeche }] };

const Heros: React.FC<Partial<StickmanProps> & { f: number; pose: Pose; expr: Expression }> = ({ f, pose, ...p }) => (
  <Stickman x={300} y={1560} scale={1.1} blink={blinkAt(f)} {...p} pose={withLean(pose, breathe(f))} />
);

const Autre: React.FC<Perso & { f: number; x: number; y?: number; scale?: number; pose: Pose; expr: Expression; seed?: number }> = ({
  f, x, y = 1560, scale = 1.1, pose, seed = 1, ...p
}) => <Stickman x={x} y={y} scale={scale} blink={blinkAt(f, seed)} {...p} pose={withLean(pose, breathe(f + seed * 9))} />;

// ——— Habillage propre à l'épisode ———

// Notification bancaire qui descend sous le bandeau.
const Notif: React.FC<{ f: number; montant: string; texte: string; negatif?: boolean }> = ({ f, montant, texte, negatif }) => {
  if (f < 0) return null;
  const s = spring({ frame: f, fps: FPS, config: { damping: 15, stiffness: 180 } });
  return (
    <div style={{
      position: "absolute", left: 60, top: 470, width: W - 120, height: 150, borderRadius: 36, background: "rgba(242,236,223,0.96)",
      transform: `translateY(${(1 - s) * -260}px)`, opacity: s, display: "flex", alignItems: "center", gap: 28, padding: "0 36px",
      boxShadow: "0 20px 50px rgba(0,0,0,0.45)", fontFamily: FONT, boxSizing: "border-box",
    }}>
      <div style={{ width: 92, height: 92, borderRadius: 24, background: negatif ? C.moins : C.plus, color: "white", fontWeight: 900,
        fontSize: 58, display: "flex", alignItems: "center", justifyContent: "center" }}>€</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 800, fontSize: 34, color: "#5C6478" }}>MA BANQUE · maintenant</div>
        <div style={{ fontWeight: 800, fontSize: 44, color: "#1F2A44" }}>{texte}</div>
      </div>
      <div style={{ fontWeight: 900, fontSize: 60, color: negatif ? C.moins : C.plus, fontVariantNumeric: "tabular-nums" }}>{montant}</div>
    </div>
  );
};

// « +1 € » qui s'envole d'un point (coordonnées écran).
const Gain: React.FC<{ f: number; x: number; y: number; text?: string; color?: string; size?: number }> = ({
  f, x, y, text = "+1 €", color = C.plus, size = 64,
}) => {
  if (f < 0 || f > 26) return null;
  return (
    <div style={{
      position: "absolute", left: x, top: y - f * 5, transform: "translate(-50%, -50%)", fontFamily: FONT, fontWeight: 900, fontSize: size,
      color, opacity: interpolate(f, [0, 3, 18, 26], [0, 1, 1, 0]), textShadow: "0 4px 0 rgba(0,0,0,0.45)", WebkitTextStroke: "8px #15131A",
      paintOrder: "stroke fill", whiteSpace: "nowrap",
    }}>{text}</div>
  );
};

// ——— s01 / s22 — un pas, un euro ———

export const Pas: React.FC<PlanProps & { premier: string; piece: string }> = (p) => {
  const { f, d, premier, piece } = p;
  const pas = p.s[premier] + 4;
  const ding = p.s[piece] ?? 18;
  const lift: Pose = { ...POSES.debout, lean: 3, legFront: [45, -40], armBack: [12, 10], armFront: [-14, 10] };
  const pose = poseAt(f, FPS, [[0, "debout"], [pas, lift], [pas + 9, { ...POSES.marche1, armBack: [10, 15], armFront: [-12, 20] }]], 200);
  const x = 420 + ease(f, pas + 4, pas + 16, 0, 70);
  const pied = jointWorld({ x, y: 1640, scale: 1.6, pose }, "footFront");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.12} to={1.18} origin="45% 75%">
        <Rue moment="jour" floorY={1640} blur={18} />
        <Svg>
          <Stickman x={x} y={1640} scale={1.6} pose={pose} blink={blinkAt(f)}
            expr={exprAt(f, [[0, "neutre"], [ding, "choc"], [ding + 18, RAVI]])} />
        </Svg>
        <Gain f={f - ding} x={pied.x + 30} y={pied.y - 70} size={90} />
      </Camera>
      <Notif f={f - ding} montant="+1,00 €" texte="Pas enregistré" />
    </AbsoluteFill>
  );
};

// ——— s03 — l'appli bancaire ———

export const Compte: React.FC<PlanProps> = ({ f, d }) => {
  const solde = Math.round(interpolate(f, [0, d - 4], [1, 48], { extrapolateRight: "clamp" }));
  const tel = spring({ frame: f, fps: FPS, config: { damping: 16 } });
  const lignes = Math.min(7, Math.floor(f / 7) + 1);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.04}>
        <Rue moment="jour" blur={26} decalage={f * 6} />
        <Assombrir a={0.35} />
      </Camera>
      <div style={{
        position: "absolute", left: 150, top: 500 + (1 - tel) * 900, width: 780, height: 880, borderRadius: 70, background: "#0F1220",
        border: "10px solid #2A2F40", boxShadow: "0 40px 80px rgba(0,0,0,0.6)", overflow: "hidden", fontFamily: FONT,
      }}>
        <div style={{ padding: "50px 50px 30px", background: "#161A2C" }}>
          <div style={{ color: "#AEB6C8", fontWeight: 800, fontSize: 38 }}>Solde</div>
          <div style={{ color: "white", fontWeight: 900, fontSize: 120, fontVariantNumeric: "tabular-nums" }}>{solde},00 €</div>
        </div>
        <div style={{ padding: "20px 40px", display: "flex", flexDirection: "column", gap: 14 }}>
          {Array.from({ length: lignes }).map((_, i) => {
            const k = spring({ frame: f - (lignes - 1 - i === 0 ? (lignes - 1) * 7 : 0), fps: FPS, config: { damping: 14 } });
            return (
              <div key={lignes - i} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center", background: "#1C2133", borderRadius: 22,
                padding: "18px 28px", transform: i === 0 ? `scale(${k})` : undefined, transformOrigin: "left center",
              }}>
                <span style={{ color: "white", fontWeight: 800, fontSize: 40 }}>👟 Pas</span>
                <span style={{ color: C.plus, fontWeight: 900, fontSize: 44 }}>+1,00 €</span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ——— s04 — la boulangerie ———

const Baguette: React.FC = () => (
  <g transform="rotate(-50)">
    <rect x={-14} y={-150} width={28} height={190} rx={14} fill="#D9A25A" stroke="#8A5A2A" strokeWidth={4} />
    {[0, 1, 2].map((i) => <line key={i} x1={-8} y1={-120 + i * 50} x2={8} y2={-104 + i * 50} stroke="#8A5A2A" strokeWidth={4} />)}
  </g>
);

const Boutique: React.FC<{ x: number; enseigne: string; couleur: string }> = ({ x, enseigne, couleur }) => (
  <g>
    <rect x={x} y={760} width={560} height={800} fill="#3A2A30" />
    <rect x={x + 20} y={780} width={520} height={130} rx={10} fill={couleur} />
    <text x={x + 280} y={870} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={68} fill="#F2ECDF" letterSpacing={3}>{enseigne}</text>
    {Array.from({ length: 7 }).map((_, i) => (
      <path key={i} d={`M ${x + 20 + i * 74} 910 l 74 0 l -10 60 l -54 0 Z`} fill={i % 2 ? "#F2ECDF" : couleur} />
    ))}
    <rect x={x + 40} y={1010} width={300} height={400} fill="#FFD9A0" opacity={0.85} />
    <rect x={x + 380} y={1010} width={140} height={550} fill="#5A3A30" />
    <circle cx={x + 400} cy={1300} r={8} fill="#E9D9C0" />
  </g>
);

export const Boulangerie: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const gain = mot(p, "s04", 5); // « cents »
  const x = interpolate(f, [0, d], [520, 800]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Rue moment="jour" />
        <Svg>
          <Boutique x={60} enseigne="BOULANGERIE" couleur="#B5562E" />
          <Heros f={f} x={x} pose={walkPose(f)} expr={exprAt(f, [[0, "joie"], [gain, RAVI]])} held={<Baguette />} />
        </Svg>
      </Camera>
      <Tampon f={f - gain} text="+ 600 €" color={C.plus} size={110} y={680} angle={-6} />
      <Sfx at={gain} name="ding" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s05 — le chemin le plus long (carte) ———

const LONG: [number, number][] = [
  [300, 1350], [300, 1500], [150, 1500], [150, 760], [930, 760], [930, 1560], [600, 1560], [600, 1220], [440, 1220], [440, 1350],
];
const pointSur = (pts: [number, number][], t: number) => {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let reste = t * seg.reduce((a, b) => a + b, 0);
  const trace: [number, number][] = [pts[0]];
  for (let i = 0; i < seg.length; i++) {
    if (reste >= seg[i]) {
      reste -= seg[i];
      trace.push(pts[i + 1]);
      continue;
    }
    const k = reste / seg[i];
    trace.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]);
    break;
  }
  return trace;
};

export const Detour: React.FC<PlanProps> = ({ f, d }) => {
  const trace = pointSur(LONG, ease(f, 4, d - 4, 0, 1));
  const [px, py] = trace[trace.length - 1];
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <g transform="translate(0 -220)">
        {/* pâtés de maisons */}
        {[[190, 800, 700, 380], [190, 1260, 220, 200], [660, 1260, 230, 260], [480, 1400, 80, 120]].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx={20} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)" strokeWidth={3} />
        ))}
        <line x1={300} y1={1350} x2={440} y2={1350} stroke="rgba(255,255,255,0.35)" strokeWidth={12} strokeDasharray="4 22" strokeLinecap="round" />
        <polyline points={trace.map((q) => q.join(",")).join(" ")} fill="none" stroke={C.jaune} strokeWidth={16} strokeLinejoin="round"
          strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${C.jaune})` }} />
        <circle cx={px} cy={py} r={22} fill="white" />
        </g>
      </Svg>
      <div style={{ position: "absolute", left: 300, top: 1130, transform: "translate(-50%, -50%)", fontSize: 90 }}>🏠</div>
      <div style={{ position: "absolute", left: 440, top: 1130, transform: "translate(-50%, -50%)", fontSize: 90 }}>🥖</div>
      <Sfx at={4} name="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s06 — le soir, les pieds en feu ———

const Telephone: React.FC = () => (
  <g transform="rotate(-12)">
    <ellipse cx={0} cy={-40} rx={70} ry={60} fill="#9FD3F5" opacity={0.18} />
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill="#7FB8E8" opacity={0.85} />
  </g>
);

export const Soir: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const gain = mot(p, "s06", 7); // « euros »
  const brule = p.s.s06b ?? 70;
  const fiche = mot(p, "s06b", 4); // « fiches »
  const heros = { x: 420, y: 1440, scale: 1.1, pose: { ...POSES.assis, armFront: [20, 110] as [number, number], head: 10 } };
  const pieds = [jointWorld(heros, "footFront"), jointWorld(heros, "footBack")];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.07} origin="45% 70%">
        <Salon />
        <Svg>
          <rect x={180} y={1060} width={640} height={280} rx={44} fill="#6E4238" />
          <rect x={150} y={1300} width={700} height={150} rx={36} fill="#7E4C40" />
          <rect x={120} y={1200} width={110} height={250} rx={40} fill="#6E4238" />
          <rect x={190} y={1450} width={26} height={110} fill="#2A1A16" />
          <rect x={780} y={1450} width={26} height={110} fill="#2A1A16" />
          <Stickman {...heros} pose={withLean(heros.pose, breathe(f, 0.6))} blink={blinkAt(f)} held={<Telephone />}
            expr={exprAt(f, [[0, "neutre"], [gain, RAVI], [brule, "douleur"], [fiche, RAVI]])} />
          {f >= brule && pieds.map((q, i) => (
            <g key={i}>
              <ellipse cx={q.x + 10} cy={q.y - 6} rx={60} ry={24} fill={C.moins} opacity={0.35 + 0.15 * Math.sin(f / 2 + i)} />
              {[0, 1, 2].map((k) => {
                const ph = (f + k * 9 + i * 5) % 27;
                return (
                  <path key={k} d={`M ${q.x - 20 + k * 22} ${q.y - 30 - ph * 4} q 12 -18 0 -36 q -12 -18 0 -36`} fill="none" stroke="#E9E6DF"
                    strokeWidth={6} strokeLinecap="round" opacity={interpolate(ph, [0, 6, 20, 27], [0, 0.7, 0.7, 0])} />
                );
              })}
            </g>
          ))}
        </Svg>
      </Camera>
      <Tampon f={f - gain} text={`${fmt(18000)} €`} color={C.plus} size={110} y={680} angle={-5} />
      <Sfx at={gain} name="ding" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s07 / s13 — cartes PLUS / MOINS ———

export const CarteEtiquette: React.FC<PlanProps & { type: "plus" | "moins" }> = ({ f, type }) => (
  <AbsoluteFill>
    <FondNuit />
    <Etiquette type={type} f={f} big />
    <Sfx at={0} name="whoosh" volume={0.6} />
  </AbsoluteFill>
);

// ——— s08 — plus jamais l'ascenseur ———

export const Escalier: React.FC<PlanProps> = ({ f, d }) => {
  const x = interpolate(f, [0, d], [380, 820]);
  const pied = (xx: number) => 1560 - Math.max(0, xx - 520) * 1.25;
  const marches = Array.from({ length: 9 }, (_, i) => i);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <AbsoluteFill style={{ background: "linear-gradient(#4A4A58, #6A6676)" }} />
        <Svg>
          {/* ascenseur */}
          <rect x={40} y={900} width={300} height={660} fill="#8E95A3" />
          <rect x={52} y={912} width={136} height={648} fill="#B7BDC8" />
          <rect x={192} y={912} width={136} height={648} fill="#B7BDC8" />
          <rect x={150} y={820} width={80} height={56} rx={8} fill="#1E2230" />
          <path d="M 190 834 l 16 22 h -32 Z" fill={C.jaune} />
          {/* escalier */}
          {marches.map((i) => (
            <rect key={i} x={520 + i * 64} y={1560 - (i + 1) * 80} width={W} height={80} fill={i % 2 ? "#3A3846" : "#44424F"} />
          ))}
          <line x1={500} y1={1340} x2={1080} y2={620} stroke="#2A2630" strokeWidth={12} />
          <rect y={1560} width={W} height={H - 1560} fill="#2E2C36" />
          <Heros f={f} x={x} y={pied(x)} pose={walkPose(f, 0.4)} expr={RAVI} />
        </Svg>
      </Camera>
      {[8, 18, 28, 38, 48].map((k) => {
        const xx = interpolate(k, [0, d], [380, 820]);
        return <Gain key={k} f={f - k} x={xx + 60} y={pied(xx) - 40} size={56} />;
      })}
    </AbsoluteFill>
  );
};

// ——— s09 — le tapis de course ———

const Tapis: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <path d="M 260 1500 L 780 1500 L 800 1560 L 240 1560 Z" fill="#2A2A34" />
    <rect x={250} y={1480} width={540} height={26} rx={12} fill="#1A1A22" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={260 + ((i * 64 - f * 9) % 540 + 540) % 540} y={1484} width={18} height={18} fill="#3A3A46" />
    ))}
    <line x1={760} y1={1490} x2={720} y2={1150} stroke="#3A3A44" strokeWidth={22} strokeLinecap="round" />
    <rect x={640} y={1110} width={140} height={70} rx={12} fill="#2A2A34" />
    <rect x={656} y={1124} width={108} height={40} rx={6} fill="#5BE08A" opacity={0.75} />
  </g>
);

const Sandwich: React.FC = () => (
  <g transform="rotate(-20)">
    <path d="M -40 -30 L 40 -30 L 0 30 Z" fill="#E9C98A" />
    <path d="M -34 -22 L 34 -22" stroke="#5BA05A" strokeWidth={8} />
  </g>
);

export const TapisCourse: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const arrive = spring({ frame: f - 2, fps: FPS, config: { damping: 13 } });
  const marche = mot(p, "s09", 3);
  const mange = mot(p, "s09b", 3);
  const tel = mot(p, "s09b", 5);
  const tele = mot(p, "s09b", 6);
  const held = f >= tele ? undefined : f >= tel ? <Telephone /> : f >= mange ? <Sandwich /> : undefined;
  const base = f < marche ? POSES.debout : walkPose(f, 0.38);
  const pose: Pose = f >= tel && f < tele ? { ...base, armFront: [20, 110] } : f >= mange && f < tel ? { ...base, armFront: [40, 125] } : base;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06}>
        <Salon />
        <Svg>
          {/* télé */}
          <ellipse cx={940} cy={1100} rx={200} ry={170} fill="#9FD3F5" opacity={0.12 + 0.05 * Math.sin(f / 3)} />
          <rect x={840} y={1000} width={220} height={150} rx={10} fill="#141820" stroke="#2A2A34" strokeWidth={8} />
          <rect x={852} y={1012} width={196} height={126} fill="#4F7AA8" opacity={0.6 + 0.2 * Math.sin(f / 2)} />
          <rect x={900} y={1150} width={100} height={410} fill="#2A2026" />
          <g transform={`translate(520 1560) scale(${arrive}) translate(-520 -1560)`}>
            <Tapis f={f >= marche ? f : 0} />
          </g>
          <Heros f={f} x={480} y={1482} pose={f >= tele ? { ...pose, head: -14 } : pose} held={held}
            expr={exprAt(f, [[0, "joie"], [mange, RAVI], [tele, "neutre"]])} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s09c — les chiens de l'immeuble ———

const Chien: React.FC<{ f: number; x: number; y: number; s: number; seed: number }> = ({ f, x, y, s, seed }) => {
  const ph = f * 0.6 + seed * 2;
  const pattes = [Math.sin(ph) * 22, -Math.sin(ph) * 22];
  const hop = Math.abs(Math.sin(ph)) * 6;
  return (
    <g transform={`translate(${x} ${y - hop * s}) scale(${s})`}>
      <g transform="translate(-6 -6)" fill={C.liserePeche} stroke={C.liserePeche}>
        <ellipse cx={0} cy={-70} rx={62} ry={30} />
        <circle cx={62} cy={-100} r={28} />
      </g>
      {[[-40, 0], [-20, 1], [30, 0], [48, 1]].map(([lx, k], i) => (
        <line key={i} x1={lx} y1={-60} x2={lx + pattes[k]} y2={0} stroke={C.silhouette} strokeWidth={14} strokeLinecap="round" />
      ))}
      <ellipse cx={0} cy={-70} rx={62} ry={30} fill={C.silhouette} />
      <circle cx={62} cy={-100} r={28} fill={C.silhouette} />
      <path d="M 66 -120 l 14 -26 l 8 24 Z" fill={C.silhouette} />
      <path d={`M -58 -78 q -30 ${-20 + Math.sin(ph * 2) * 12} -40 -40`} stroke={C.silhouette} strokeWidth={10} fill="none" strokeLinecap="round" />
      <circle cx={74} cy={-104} r={5} fill={C.visage} />
      <rect x={40} y={-86} width={30} height={9} rx={4} fill={[C.moins, C.turquoise, C.jaune, C.sweatBleu][seed % 4]} />
    </g>
  );
};

export const Chiens: React.FC<PlanProps> = ({ f, d }) => {
  const heros = { x: 330, y: 1560, scale: 1.05, pose: { ...walkPose(f, 0.36), armFront: [55, 10] as [number, number], lean: 8 } };
  const main = jointWorld(heros, "handFront");
  const chiens = [[640, 1540, 1.2], [800, 1610, 0.95], [930, 1530, 1.35], [560, 1650, 0.85], [1010, 1640, 1], [740, 1470, 0.8]];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.04}>
        <Rue moment="jour" decalage={f * 14} />
        <Svg>
          {chiens.map(([x, y, s], i) => (
            <line key={`l${i}`} x1={main.x} y1={main.y} x2={x + 52 * s} y2={y - 86 * s} stroke={[C.moins, C.turquoise, C.jaune, C.sweatBleu][i % 4]}
              strokeWidth={5} />
          ))}
          <Stickman {...heros} blink={blinkAt(f)} expr={RAVI} />
          {chiens.map(([x, y, s], i) => (
            <Chien key={i} f={f} x={x + Math.sin(f / 9 + i) * 10} y={y} s={s} seed={i} />
          ))}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s10 — « On se fait un ciné ? » ———

const Cinema: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect x={430} y={640} width={650} height={920} fill="#2A1E30" />
    <rect x={470} y={680} width={570} height={150} rx={14} fill="#1A1220" stroke={C.jaune} strokeWidth={6} />
    {Array.from({ length: 16 }).map((_, i) => (
      <circle key={i} cx={490 + i * 35.5} cy={694} r={7} fill={C.jaune} opacity={(i + Math.floor(f / 4)) % 3 ? 0.9 : 0.3} />
    ))}
    <text x={755} y={790} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={C.jaune} letterSpacing={6}>CINÉMA</text>
    <rect x={500} y={900} width={200} height={300} fill="#5A3A6E" stroke="#E9E6DF" strokeWidth={6} />
    <rect x={780} y={900} width={200} height={300} fill="#8E3A3A" stroke="#E9E6DF" strokeWidth={6} />
    <rect x={620} y={1260} width={260} height={300} fill="#FFD9A0" opacity={0.6} />
  </g>
);

export const Cine: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const propose = p.s.s10b ?? 24;
  const zero = mot(p, "s10c", 3);
  const non = mot(p, "s10c", 5);
  const hx = f < non ? 280 : interpolate(f, [non, non + 40], [280, -150], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Rue moment="soir" />
        <Svg>
          <Cinema f={f} />
          <Autre f={f} x={820} {...POTE} pose={f < non ? POSES.pointe : POSES.surpris}
            expr={exprAt(f, [[0, "joie"], [non, "choc"]])} />
          <Heros f={f} x={hx} facing={f < non ? 1 : -1} pose={f < non ? P.brasCroises : walkPose(f, 0.42)}
            expr={exprAt(f, [[0, "neutre"], [propose + 10, TETU], [non, "sournois"]])} />
        </Svg>
      </Camera>
      <Parole f={f - propose} x={760} y={960} text="Un ciné ? 🍿" color="#2F7C47" size={56} />
      <Tampon f={f - zero} text="0 €" color={C.moins} size={120} x={250} y={650} angle={-7} />
    </AbsoluteFill>
  );
};

// ——— s11 — le marathon ———

const Coureur: React.FC<{ f: number; x: number; scale: number; seed: number; outfit: StickmanProps["outfit"] }> = ({ f, x, scale, seed, outfit }) => (
  <Stickman x={x} y={1560} scale={scale} pose={courseAt(f + seed * 7)} expr={exprAt(f, [[0, "douleur"]])} blink={blinkAt(f, seed)}
    outfit={outfit} rims={FROID} />
);

export const Marathon: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const medaille = mot(p, "s11", 6);
  const gain = p.s.s11b ?? 60;
  const arche = interpolate(f, [gain - 20, gain + 10], [1300, 620], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Rue moment="jour" decalage={f * 30} />
        <Svg>
          <Coureur f={f} x={140} scale={0.8} seed={2} outfit="sweatRouge" />
          <Coureur f={f} x={260} scale={0.9} seed={5} outfit="chemise" />
          {/* arche d'arrivée */}
          <g transform={`translate(${arche} 0)`}>
            <rect x={0} y={900} width={24} height={660} fill="#E9E6DF" />
            <rect x={420} y={900} width={24} height={660} fill="#E9E6DF" />
            <rect x={-20} y={860} width={484} height={110} rx={10} fill={C.moins} />
            <text x={222} y={940} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={66} fill="white" letterSpacing={4}>ARRIVÉE</text>
          </g>
          <Stickman x={540} y={1560} scale={1.15} pose={courseAt(f)} blink={blinkAt(f)}
            expr={exprAt(f, [[0, "concentre"], [gain, RAVI]])} />
          {/* dossard */}
          <g transform={`translate(${jointWorld({ x: 540, y: 1560, scale: 1.15, pose: courseAt(f) }, "shoulder").x + 20} ${jointWorld({ x: 540, y: 1560, scale: 1.15, pose: courseAt(f) }, "shoulder").y + 70}) rotate(14)`}>
            <rect x={-38} y={-26} width={76} height={56} rx={6} fill="#F2ECDF" />
            <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={38} fill="#1F2A44">€1</text>
          </g>
        </Svg>
      </Camera>
      {f >= medaille && f < gain && (
        <div style={{ position: "absolute", left: 760, top: 900, fontSize: 130, transform: `scale(${spring({ frame: f - medaille, fps: FPS, config: { damping: 10 } })})` }}>🏅</div>
      )}
      <Tampon f={f - gain} text={`+ ${fmt(55000)} €`} color={C.plus} size={104} y={680} angle={-6} />
      <Sfx at={gain} name="ding" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— s12 — un million ———

export const Million: React.FC<PlanProps> = ({ f, d }) => {
  const n = ease(f, 2, d - 14, 176400, 1004316);
  const jour = Math.round(ease(f, 2, d - 14, 1, 30));
  const fini = d - 12;
  const pulse = f >= fini ? spring({ frame: f - fini, fps: FPS, config: { damping: 8, stiffness: 220 } }) : 0;
  return (
    <AbsoluteFill>
      <FondNuit />
      <div style={{ position: "absolute", top: 560, width: W, textAlign: "center", fontFamily: FONT }}>
        <div style={{ display: "inline-block", background: "#F2ECDF", borderRadius: 24, padding: "10px 40px", fontWeight: 900, fontSize: 64, color: "#1F2A44" }}>
          JOUR {jour}
        </div>
        <div style={{
          fontWeight: 900, fontSize: 150, color: C.plus, marginTop: 50, textShadow: `0 0 60px ${C.plus}99`, fontVariantNumeric: "tabular-nums",
          transform: `scale(${1 + pulse * 0.08})`, whiteSpace: "nowrap",
        }}>{fmt(n)} €</div>
      </div>
      {f >= fini && <Confettis f={f - fini} n={70} burst={{ x: W / 2, y: 900 }} />}
      <Sfx at={fini} name="ding" volume={0.55} />
    </AbsoluteFill>
  );
};

// ——— s14 — le pas en arrière ———

export const Recul: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const recule = mot(p, "s14", 6);
  const buzz = p.s.s14b ?? 58;
  const x = 600 - ease(f, recule, recule + 12, 0, 90);
  const pose = poseAt(f, FPS, [[0, "debout"], [recule, { ...POSES.marche2, lean: -4 }], [recule + 12, "debout"], [buzz, POSES.surpris]]);
  const bord = interpolate(f - buzz, [0, 2, 16], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} shake={f >= buzz && f < buzz + 10 ? 14 : 0}>
        <Rue moment="jour" />
        <Svg>
          <Heros f={f} x={x} scale={1.2} pose={pose} expr={exprAt(f, [[0, "neutre"], [buzz, "choc"]])} />
        </Svg>
      </Camera>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 180px 40px rgba(216,52,58,${0.75 * bord})` }} />
      <Tampon f={f - buzz} text="− 1 €" color={C.moins} size={130} y={680} angle={-7} />
    </AbsoluteFill>
  );
};

// ——— s15 — personne ne t'avait prévenu ———

export const Prevenu: React.FC<PlanProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Camera f={f} d={d} from={1} to={1.08}>
      <Rue moment="jour" blur={22} floorY={1700} />
      <Svg>
        <Stickman {...GROS_PLAN} pose={withLean(POSES.debout, breathe(f, 0.6))} expr={exprAt(f, [[0, "choc"], [16, "inquiet"]])} blink={blinkAt(f)} />
      </Svg>
    </Camera>
    <Notif f={f - 2} montant="−1,00 €" texte="Pas en arrière" negatif />
  </AbsoluteFill>
);

// ——— s16 — tu ne recules plus jamais : la foule, puis le bus ———

const Bus: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x={0} y={1000} width={1300} height={560} rx={40} fill="#D8A030" />
    {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={60 + i * 200} y={1060} width={160} height={200} rx={14} fill="#2A3A4E" />)}
    <rect y={1330} width={1300} height={30} fill="#B07E22" />
    <circle cx={240} cy={1580} r={80} fill="#141218" />
    <circle cx={1060} cy={1580} r={80} fill="#141218" />
  </g>
);

export const NeRecule: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const bord = mot(p, "s16b", 4); // « ni » (au bord du trottoir)
  if (f < bord) {
    const gens: [number, number, StickmanProps["outfit"]][] = [[120, 0.95, "costume"], [330, 1, "chemise"], [760, 1, "sweatRouge"], [960, 0.95, "aucun"]];
    return (
      <AbsoluteFill>
        <Camera f={f} d={d} from={1} to={1.04} shake={6}>
          <Rue moment="jour" blur={20} />
          <Assombrir a={0.15} />
          <Svg>
            {gens.map(([x, s, outfit], i) => (
              <Autre key={i} f={f} x={x + Math.sin(f / 5 + i) * 18} scale={s} outfit={outfit} rims={FROID} facing={x > 540 ? -1 : 1} seed={i + 2}
                pose={POSES.marche1} expr={exprAt(f, [[0, "concentre"]])} />
            ))}
            <Heros f={f} x={540} y={1640} scale={1.2} pose={P.brasCroises} expr={TETU} />
          </Svg>
        </Camera>
      </AbsoluteFill>
    );
  }
  const g = f - bord;
  const bx = interpolate(g, [0, 26], [1100, -1500], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.04} to={1.08} shake={g < 26 ? 10 : 0}>
        <Rue moment="jour" floorY={1400} blur={18} />
        <Svg>
          <Heros f={f} x={540} y={1400} scale={1.1} pose={{ ...P.brasCroises, lean: -6 }} expr={exprAt(f, [[0, TETU], [bord + 4, "choc"]])} />
          <Bus x={bx} />
        </Svg>
      </Camera>
      <Sfx at={bord} name="whoosh" volume={0.7} />
    </AbsoluteFill>
  );
};

// ——— s17 — le vélo ———

const Velo: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => {
  const roue = (cx: number) => (
    <g>
      <circle cx={cx} cy={-70} r={70} fill="none" stroke="#1A1A22" strokeWidth={12} />
      <line x1={cx} y1={-70} x2={cx + Math.cos(f) * 64} y2={-70 + Math.sin(f) * 64} stroke="#6A6A76" strokeWidth={4} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      {roue(-110)}
      {roue(110)}
      <path d="M -110 -70 L -20 -70 L 40 -170 L -60 -170 Z M 40 -170 L 110 -70 M -60 -170 L -70 -200 M 40 -170 L 50 -220" stroke={C.moins}
        strokeWidth={12} fill="none" strokeLinejoin="round" />
      <rect x={-100} y={-210} width={70} height={16} rx={8} fill="#1A1A22" />
      <line x1={30} y1={-226} x2={74} y2={-226} stroke="#1A1A22" strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

export const VeloPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const fonce = mot(p, "s17", 4);
  const choc = p.s.s17b ?? 58;
  const vx = f < choc ? interpolate(f, [0, choc], [1500, 520], { easing: (t) => t * t }) : 520 + ease(f, choc, choc + 10, 0, 60);
  // cycliste : légèrement penché, mains au guidon, jambes qui pédalent
  const ph = f * 0.7;
  const cyclPose: Pose = {
    lean: -24, head: 6, armBack: [-60, -30], armFront: [-55, -30],
    legBack: [-75 + Math.sin(ph) * 22, 80], legFront: [-75 - Math.sin(ph) * 22, 80],
  };
  const hip = jointWorld({ x: 0, y: 0, scale: 0.95, facing: -1, pose: cyclPose }, "hip");
  const tombe = spring({ frame: f - choc, fps: FPS, config: { damping: 14, stiffness: 120 } });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05} shake={f >= choc && f < choc + 12 ? 26 : 0}>
        <Rue moment="jour" />
        <Svg>
          <g transform={`rotate(${f >= choc ? -80 * tombe : 0} 330 1560)`}>
            <Heros f={f} x={330} pose={f >= choc ? POSES.renverse : P.brasCroises}
              expr={exprAt(f, [[0, TETU], [fonce, "choc"], [choc, "douleur"]])} />
          </g>
          <Velo f={f} x={vx} y={1560} />
          <Stickman x={vx - 10} y={1560 - 200 - hip.y} scale={0.95} facing={-1} pose={cyclPose} blink={blinkAt(f, 3)} rims={FROID}
            outfit="costume" expr={exprAt(f, [[0, "concentre"], [fonce, "choc"]])} shadow={false} />
          <Onde f={f - choc} x={420} y={1180} color={C.jaune} max={300} />
        </Svg>
      </Camera>
      <Flash f={f - choc} />
      <Tampon f={f - choc - 2} text="BAM !" color={C.jaune} size={130} y={700} angle={8} />
    </AbsoluteFill>
  );
};

// ——— s18 — le médecin ———

const Radio: React.FC = () => (
  <g>
    <rect x={380} y={600} width={300} height={360} rx={14} fill="#1A2630" stroke="#C9D3D6" strokeWidth={10} />
    <rect x={396} y={616} width={268} height={328} fill="#DFF2FF" opacity={0.18} />
    <path d="M 500 640 L 520 760" stroke="#EAF6FF" strokeWidth={30} strokeLinecap="round" />
    <path d="M 528 790 L 548 920" stroke="#EAF6FF" strokeWidth={30} strokeLinecap="round" />
    <path d="M 506 772 l 14 -10 l 6 18 l 12 -8" stroke={C.moins} strokeWidth={8} fill="none" />
  </g>
);

const LitHopital: React.FC<{ f: number; expr: Expression }> = ({ f, expr }) => (
  <g>
    <rect x={60} y={1080} width={30} height={480} rx={10} fill="#C9D3D6" />
    <ellipse cx={200} cy={1262} rx={120} ry={40} fill="#F2F4F6" />
    <g transform="translate(720 1210) rotate(-90)">
      <Stickman x={0} y={0} scale={1} pose={withLean(P.allonge, breathe(f, 0.4))} expr={expr} blink={blinkAt(f)} outfit="sweat" shadow={false}
        rims={[{ dx: 10, dy: 8, color: C.liserePeche }]} />
    </g>
    {/* drap */}
    <path d="M 330 1215 Q 420 1160 560 1180 Q 680 1170 780 1210 L 790 1320 L 330 1320 Z" fill="#E4ECF0" />
    {/* plâtre suspendu */}
    <line x1={820} y1={700} x2={820} y2={1040} stroke="#5E7674" strokeWidth={6} />
    <rect x={600} y={680} width={360} height={14} fill="#5E7674" />
    <path d="M 600 1180 L 830 1050" stroke="#F4F2EC" strokeWidth={64} strokeLinecap="round" />
    <circle cx={862} cy={1032} r={22} fill={C.silhouette} />
    <rect x={130} y={1300} width={720} height={110} rx={24} fill="#8E9AA3" />
    <rect x={150} y={1410} width={24} height={150} fill="#5E6A72" />
    <rect x={800} y={1410} width={24} height={150} fill="#5E6A72" />
  </g>
);

export const Medecin: React.FC<PlanProps> = ({ f, d, s }) => {
  const parle = s.s18b ?? 24;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Hopital />
        <Svg>
          <Radio />
          <LitHopital f={f} expr={exprAt(f, [[0, "douleur"], [parle + 30, "inquiet"]])} />
          <Autre f={f} x={960} scale={1.05} {...MEDECIN} pose={f < parle ? POSES.debout : { ...POSES.pointe, armFront: [140, 10] }}
            expr={exprAt(f, [[0, "neutre"], [parle, "concentre"]])} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s19 — zéro pas, zéro euro ———

export const Zero: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const deux = mot(p, "s19", 2);
  const k = (at: number) => spring({ frame: f - at, fps: FPS, config: { damping: 12, stiffness: 200 } });
  return (
    <AbsoluteFill>
      <FondNuit />
      <AbsoluteFill style={{ background: "rgba(20,20,30,0.45)" }} />
      <div style={{ position: "absolute", top: 640, width: W, textAlign: "center", fontFamily: FONT, fontVariantNumeric: "tabular-nums" }}>
        <div style={{ fontWeight: 900, fontSize: 190, color: "#8A8F9E", transform: `scale(${k(0)})` }}>0 PAS</div>
        {f >= deux && <div style={{ fontWeight: 900, fontSize: 190, color: C.moins, transform: `scale(${k(deux)})`, textShadow: `0 0 50px ${C.moins}88` }}>0 €</div>}
      </div>
    </AbsoluteFill>
  );
};

// ——— s20 — de ta fenêtre ———

export const Fenetre: React.FC<PlanProps> = ({ f, d, s }) => {
  const pieces = s.s20b ?? 66;
  const heros = { x: 260, y: 1560, scale: 1.05, pose: P.assisTendue };
  const genou = jointWorld(heros, "kneeFront");
  const pied = jointWorld(heros, "footFront");
  const passants = [0, 1, 2].map((i) => ({ x: ((f * (4 + i) + i * 260) % 720) + 470, s: 0.42 + i * 0.05, seed: i }));
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="70% 45%">
        <Salon blur={16} />
        <Svg>
          <defs>
            <clipPath id="vitreFe"><rect x={480} y={620} width={560} height={700} /></clipPath>
          </defs>
          <g clipPath="url(#vitreFe)">
            <rect x={480} y={620} width={560} height={700} fill="#E8B788" />
            <rect x={480} y={620} width={560} height={300} fill="#F3CFA4" />
            {[500, 680, 860].map((x, i) => <rect key={x} x={x} y={760 - i * 30} width={150} height={400} fill={["#B9806A", "#8E6E78", "#C9A27A"][i]} />)}
            <rect x={480} y={1150} width={560} height={170} fill="#9A8E8A" />
            {passants.map((q) => (
              <g key={q.seed}>
                <Stickman x={q.x} y={1250} scale={q.s} pose={walkPose(f + q.seed * 11)} expr={exprAt(f, [[0, "neutre"]])} blink={0}
                  outfit={(["sweatRouge", "chemise", "aucun"] as const)[q.seed]} rims={FROID} shadow={false} />
                {f >= pieces && [0, 1, 2].map((k) => {
                  const age = (f - pieces + k * 9 + q.seed * 5) % 27;
                  return (
                    <circle key={k} cx={q.x - age * 3 - 20} cy={1250 - 6} r={12} fill={C.jaune} stroke="#B08A1E" strokeWidth={3}
                      opacity={interpolate(age, [0, 4, 20, 27], [0, 1, 1, 0])} />
                  );
                })}
              </g>
            ))}
          </g>
          <rect x={470} y={610} width={580} height={720} fill="none" stroke="#2A2026" strokeWidth={24} />
          <rect x={754} y={610} width={12} height={720} fill="#2A2026" />
          {/* béquilles */}
          <line x1={90} y1={1560} x2={150} y2={1020} stroke="#9BA3B5" strokeWidth={14} strokeLinecap="round" />
          <line x1={130} y1={1560} x2={170} y2={1030} stroke="#9BA3B5" strokeWidth={14} strokeLinecap="round" />
          {/* chaise et tabouret */}
          <rect x={180} y={1420} width={200} height={24} fill="#2A2026" />
          <rect x={190} y={1444} width={18} height={116} fill="#2A2026" />
          <rect x={350} y={1444} width={18} height={116} fill="#2A2026" />
          <rect x={pied.x - 70} y={pied.y + 20} width={120} height={20} fill="#2A2026" />
          <rect x={pied.x - 50} y={pied.y + 40} width={16} height={1560 - pied.y - 40} fill="#2A2026" />
          <Stickman {...heros} pose={withLean(heros.pose, breathe(f, 0.5))} blink={blinkAt(f)}
            expr={exprAt(f, [[0, "neutre"], [pieces, ENVIEUX]])} />
          <line x1={genou.x} y1={genou.y} x2={pied.x + 10} y2={pied.y} stroke="#F4F2EC" strokeWidth={58} strokeLinecap="round" />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s21 — on t'enlève le plâtre ———

export const Platre: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const enleve = mot(p, "s21", 6); // « plâtre »
  const pose = mot(p, "s21", 8); // « poses »
  const heros = { x: 440, y: 1560, scale: 1.1, pose: poseAt(f, FPS, [[0, P.assisJambe], [pose, POSES.assis]], 90) };
  const genou = jointWorld(heros, "kneeFront");
  const pied = jointWorld(heros, "footFront");
  const chute = f - enleve;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.1} origin="45% 70%">
        <Hopital />
        <Svg>
          <rect x={60} y={1290} width={460} height={130} rx={24} fill="#8E9AA3" />
          <rect x={80} y={1260} width={420} height={44} rx={18} fill="#E4ECF0" />
          <rect x={90} y={1420} width={24} height={140} fill="#5E6A72" />
          <rect x={470} y={1420} width={24} height={140} fill="#5E6A72" />
          <Stickman {...heros} pose={withLean(heros.pose, breathe(f, 0.5))} blink={blinkAt(f)}
            expr={exprAt(f, [[0, "neutre"], [enleve, ESPOIR], [pose + 10, "concentre"]])} />
          {chute < 0 ? (
            <line x1={genou.x} y1={genou.y} x2={pied.x + 10} y2={pied.y} stroke="#F4F2EC" strokeWidth={58} strokeLinecap="round" />
          ) : (
            [-1, 1].map((k) => {
              const dy = Math.min(1560 - pied.y - 10, 0.9 * chute * chute);
              return (
                <g key={k} transform={`translate(${k * chute * 3} ${dy}) rotate(${k * Math.min(70, chute * 6)} ${(genou.x + pied.x) / 2} ${(genou.y + pied.y) / 2})`}>
                  <line x1={genou.x + k * 14} y1={genou.y} x2={pied.x + 10 + k * 14} y2={pied.y} stroke="#F4F2EC" strokeWidth={28} strokeLinecap="round" />
                </g>
              );
            })
          )}
        </Svg>
      </Camera>
      {chute >= 0 && chute < 4 && <AbsoluteFill style={{ background: "rgba(255,255,255,0.25)" }} />}
      <Sfx at={enleve} name="claque" volume={0.5} />
    </AbsoluteFill>
  );
};

