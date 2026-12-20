import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring } from "remotion";
import { Chambre } from "../../decor/Chambre";
import { Cuisine } from "../../decor/Cuisine";
import { Hopital } from "../../decor/Hopital";
import { Rue } from "../../decor/Rue";
import { SalleDeBain } from "../../decor/SalleDeBain";
import { Salon } from "../../decor/Salon";
import { Stade } from "../../decor/Stade";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { type Expression } from "../../rig/Face";
import { BONES, solve, type Pose, type Vec } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { Camera, Flash, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène (frames depuis le début du plan).
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]> };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));
const bosse = (f: number, a = 3, b = 12) => interpolate(f, [0, a, b], [0, 1, 0], clamp);

export const CYAN = C.cyan;
const PECHE = C.liserePeche;
const ROUGE = C.moins;

// ——— Personnages ———

const FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];
type Look = { outfit: Outfit; cheveux?: Cheveux; rims?: Rim[]; tete?: React.ReactNode };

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

// Masque chirurgical du dentiste, sur le bas du visage.
const Masque: React.FC = () => (
  <g>
    <rect x={FX - R * 0.55} y={R * 0.12} width={R * 1.1} height={R * 0.52} rx={R * 0.14} fill="#BFE3E8" />
    <line x1={FX - R * 0.5} y1={R * 0.3} x2={FX + R * 0.5} y2={R * 0.3} stroke="#9CC8CF" strokeWidth={4} />
    <line x1={FX - R * 0.5} y1={R * 0.45} x2={FX + R * 0.5} y2={R * 0.45} stroke="#9CC8CF" strokeWidth={4} />
  </g>
);

const HEROS: Look = { outfit: "sweat", rims: [{ dx: -11, dy: -8, color: PECHE }] };
const PYJAMA: Look = { outfit: "chemise", rims: [{ dx: -11, dy: -8, color: PECHE }] };
const DENTISTE: Look = { outfit: "blouse", cheveux: { couleur: "#2A1E18", style: "chignon" }, rims: FROID, tete: <Masque /> };
const MEDECIN: Look = { outfit: "blouse", cheveux: { couleur: "#3A2A24", style: "carre" }, rims: FROID, tete: <Lunettes /> };
const ADVERSAIRE: Look = { outfit: "sweatVert", rims: FROID };

// ——— Poses et expressions ———

const P = {
  debout: POSES.debout,
  hausse: { ...POSES.debout, lean: -2, head: 8, armBack: [-44, -90], armFront: [44, 90] },
  ok: { ...POSES.debout, lean: -2, head: -4, armBack: [-14, 8], armFront: [120, 70] },
  coup: { ...POSES.debout, lean: -12, head: -24, armBack: [-30, 20], armFront: [10, 24] },
  kick: { ...POSES.debout, lean: -8, head: 2, armBack: [-30, 16], armFront: [30, 20], legBack: [-8, 0], legFront: [46, -6] },
  telephone: { ...POSES.debout, lean: 3, head: -2, armBack: [40, 20], armFront: [100, 120] },
  telephoneBas: { ...POSES.debout, lean: 6, head: 24, armBack: [40, 20], armFront: [100, 120] },
  retire: { ...POSES.debout, lean: -8, head: 18, armBack: [95, 60], armFront: [100, 120] },
  fauteuil: { ...POSES.assis, lean: -26, head: -4, armBack: [10, 40], armFront: [34, 44] },
  fauteuilStop: { ...POSES.assis, lean: -22, head: -8, armBack: [10, 40], armFront: [150, -10] },
  fauteuilOk: { ...POSES.assis, lean: -26, head: -6, armBack: [10, 40], armFront: [120, 70] },
  tend: { ...POSES.debout, lean: 8, head: 6, armBack: [-14, 8], armFront: [80, 8] },
  facepalm: { ...POSES.debout, lean: 6, head: 14, armBack: [-14, 8], armFront: [150, 120] },
  tacle: { lean: -34, head: -10, armBack: [-70, 30], armFront: [-24, 40], legBack: [34, 60], legFront: [84, 0] },
  trebuche: { lean: 26, head: 14, armBack: [-80, 20], armFront: [70, -20], legBack: [-24, 30], legFront: [-30, 84] },
  penche: { ...POSES.debout, lean: 40, head: 24, armBack: [16, 8], armFront: [26, 6] },
  regardeMain: { ...POSES.debout, lean: 2, head: 16, armBack: [72, 74], armFront: [30, 64] },
  regardePied: { ...POSES.debout, lean: 30, head: 26, armBack: [10, 10], armFront: [44, 46], legFront: [34, -50] },
  regardeBras: { ...POSES.debout, lean: -2, head: 12, armBack: [84, 6], armFront: [40, 70] },
  evente: { ...POSES.debout, lean: -2, head: -6, armBack: [-14, 8], armFront: [140, 60] },
  evente2: { ...POSES.debout, lean: -2, head: -6, armBack: [-14, 8], armFront: [140, 95] },
  telBas: { ...POSES.debout, lean: 4, head: 24, armBack: [-12, 8], armFront: [52, 78] },
  alarme: { ...POSES.debout, head: -4, armBack: [-14, 8], armFront: [44, 34] },
  allonge: { lean: 0, head: -6, armBack: [-6, 4], armFront: [20, 30], legBack: [0, 0], legFront: [2, 0] },
  loupe: { ...POSES.debout, lean: 4, head: 6, armBack: [-14, 8], armFront: [70, 60] },
} satisfies Record<string, Pose>;

const JOIE: Expression = { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "sourire" };
const RIT: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "ovale" };
const FIER: Expression = { eyes: "demi", lid: 0.45, eyeTilt: 6, browY: 0.02, browTilt: 8, mouth: "coin" };
const BAS: Expression = { eyes: "rond", browY: -0.02, browTilt: 0, mouth: "trait", look: { x: 0.4, y: 0.9 } };
const BAS_SOURIT: Expression = { eyes: "rond", browY: -0.04, browTilt: -2, mouth: "sourire", look: { x: 0.4, y: 0.9 } };
const STUPEUR: Expression = { eyes: "rond", browY: -0.14, browTilt: -10, mouth: "ovale", look: { x: 0.3, y: 0.9 } };
const RENIFLE: Expression = { eyes: "demi", lid: 0.55, eyeTilt: 0, browY: -0.08, browTilt: -6, mouth: "o" };
const cherche = (x: number): Expression => ({ eyes: "rond", browY: -0.06, browTilt: -8, mouth: "trait", look: { x, y: -0.2 } });
const CONCENTRE: Expression = { eyes: "demi", lid: 0.4, eyeTilt: 6, browY: 0.05, browTilt: 20, mouth: "trait" };
const DOUTE: Expression = { eyes: "rond", browY: -0.1, browTilt: -16, mouth: "ovale", look: { x: 0.8, y: 0.3 } };
const DESOLE: Expression = { eyes: "demi", lid: 0.7, eyeTilt: -6, browY: -0.04, browTilt: -20, mouth: "grimace" };
const INSPECTE: Expression = { eyes: "rond", browY: 0.02, browTilt: 14, mouth: "trait", look: { x: 0.6, y: 0.6 } };
const FERME: Expression = { eyes: "demi", lid: 1, browY: 0.04, browTilt: 10, mouth: "grimace" };
const CALME: Expression = { eyes: "demi", lid: 0.3, eyeTilt: 0, browY: -0.02, browTilt: -2, mouth: "sourire" };

const parle = (f: number, e: Expression, k = 4): Expression => ({ ...e, mouth: Math.floor(f / k) % 2 ? "o" : e.mouth === "sourire" ? "sourire" : "trait" });

type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const audessus = (p: Place, marge = 80) => {
  const h = jointWorld(p, "head");
  return { x: h.x, y: h.y - (BONES.headR + marge) * p.scale };
};
const mixV = (a: Vec, b: Vec, t: number): Vec => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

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

// Fumée grise qui monte d'un point (intensité 0..1).
const Fumee: React.FC<{ f: number; x: number; y: number; k: number; graine: string; n?: number }> = ({ f, x, y, k, graine, n = 7 }) => {
  if (k <= 0) return null;
  return (
    <g style={{ filter: "blur(6px)" }}>
      {Array.from({ length: n }).map((_, i) => {
        const t = ((f + i * (40 / n)) % 40) / 40;
        const dx = Math.sin(f / 9 + i * 1.7) * 26 * t + (random(`${graine}${i}`) - 0.5) * 30;
        return <circle key={i} cx={x + dx} cy={y - t * 300} r={18 + t * 46} fill="#B8B4B0" opacity={(1 - t) * 0.55 * k} />;
      })}
    </g>
  );
};

// Étoile d'impact (g = frames depuis le choc).
const Choc: React.FC<{ g: number; x: number; y: number; color?: string; s?: number }> = ({ g, x, y, color = C.jaune, s = 1 }) => {
  if (g < 0 || g > 10) return null;
  const k = bosse(g, 2, 10) * s;
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const r = (i % 2 ? 40 : 95) * k;
    return `${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`;
  }).join(" L ");
  return <path d={`M ${pts} Z`} fill={color} stroke="#15131A" strokeWidth={6} />;
};

// ——— Le pied nu et le Lego (ouverture et fin en boucle) ———

const ANK_X = 600;
const ANK_Y0 = 560; // pied levé
const ANK_Y1 = 930; // pied posé sur les tenons

// Pied nu en gros plan : cheville en (0, 0), orteils vers la gauche, plante en y ≈ 118.
const PiedForme: React.FC<{ c: string }> = ({ c }) => (
  <g>
    <line x1={170} y1={-1000} x2={30} y2={-20} stroke={c} strokeWidth={140} strokeLinecap="round" />
    <ellipse cx={-110} cy={42} rx={200} ry={76} fill={c} />
    <circle cx={40} cy={30} r={86} fill={c} />
    <circle cx={-282} cy={34} r={46} fill={c} />
    {[[-236, -4, 30], [-202, -16, 27], [-170, -24, 25], [-140, -30, 22]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill={c} />
    ))}
  </g>
);

const Pied: React.FC<{ k: number; squash?: number }> = ({ k, squash = 0 }) => {
  const y = ANK_Y0 + (ANK_Y1 - ANK_Y0) * k;
  return (
    <g transform={`translate(${ANK_X} ${y}) scale(${1 + squash * 0.04} ${1 - squash * 0.06})`}>
      <g transform="translate(-16 -12)"><PiedForme c={PECHE} /></g>
      <g transform="translate(14 -6)"><PiedForme c={C.lisereFroid} /></g>
      <PiedForme c={C.silhouette} />
    </g>
  );
};

// Brique 2×4 vue de face avec le dessus en légère perspective ; (x, y) = milieu du bas.
const Lego: React.FC<{ x: number; y: number; s: number; brille?: number }> = ({ x, y, s, brille = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={250} ry={24} fill="#000" opacity={0.4} />
    <path d="M -210 -150 L 210 -150 L 170 -190 L -250 -190 Z" fill="#F0544C" />
    <rect x={-210} y={-150} width={420} height={150} rx={6} fill="#D8343A" />
    <rect x={-210} y={-150} width={420} height={14} fill="#F26A60" opacity={0.7} />
    <rect x={150} y={-150} width={60} height={150} fill="#B42A30" opacity={0.6} />
    {[-185, -80, 25, 130].map((sx) => (
      <g key={sx}>
        <rect x={sx} y={-206} width={70} height={36} fill="#C42E34" />
        <ellipse cx={sx + 35} cy={-170} rx={35} ry={10} fill="#C42E34" />
        <ellipse cx={sx + 35} cy={-206} rx={35} ry={10} fill="#FF6E62" />
      </g>
    ))}
    {brille > 0 && (
      <g transform="translate(-150 -200)" opacity={brille}>
        <path d="M 0 -50 L 10 -10 L 50 0 L 10 10 L 0 50 L -10 10 L -50 0 L -10 -10 Z" fill="#FFFFFF" />
      </g>
    )}
  </g>
);

const Parquet: React.FC<{ y0: number }> = ({ y0 }) => (
  <g>
    <rect x={0} y={y0} width={W} height={1920 - y0} fill="#2A1C18" />
    {Array.from({ length: 9 }).map((_, i) => {
      const y = y0 + Math.pow(i / 8, 1.5) * (1920 - y0);
      return <line key={i} x1={0} y1={y} x2={W} y2={y} stroke="#3C2A24" strokeWidth={4 + i} />;
    })}
    {Array.from({ length: 8 }).map((_, i) => (
      <line key={`v${i}`} x1={(i * 173) % W} y1={y0 + (i % 3) * 60} x2={(i * 173) % W} y2={y0 + (i % 3) * 60 + 80} stroke="#3C2A24" strokeWidth={4} />
    ))}
    <rect x={0} y={y0} width={W} height={10} fill="#4A3630" />
  </g>
);

// Gros plan du pied au-dessus du Lego. k = 0 : pied levé, 1 : posé.
const PlanPied: React.FC<{ f: number; k: number; squash?: number; impact?: number; zoom?: number; shake?: number }> = ({
  f, k, squash = 0, impact, zoom = 1, shake = 0,
}) => {
  const dx = shake ? (random(`px${f}`) - 0.5) * shake : 0;
  const dy = shake ? (random(`py${f}`) - 0.5) * shake : 0;
  return (
    <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${zoom})`, transformOrigin: "540px 1030px" }}>
      <Salon nuit blur={26} />
      <Assombrir a={0.4} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 520px 1040px, rgba(255,90,80,0.18) 0%, transparent 35%)" }} />
      <Svg>
        <Parquet y0={1230} />
        <Lego x={540} y={1230} s={1} brille={impact === undefined ? 0.5 + 0.5 * Math.sin(f / 4) : 0} />
        <Pied k={k} squash={squash} />
        {impact !== undefined && <Onde f={f - impact} x={470} y={1040} color={C.jaune} max={330} />}
      </Svg>
    </AbsoluteFill>
  );
};

// ——— s01, s01b — le Lego ———

export const LegoPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const pose = mot(p, "s01", 6);
  const cut = p.s.s01b;
  if (f < cut) {
    const k = interpolate(f, [0, pose], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
    return (
      <AbsoluteFill>
        <PlanPied f={f} k={k} squash={bosse(f - pose, 3, 10)} impact={pose} zoom={interpolate(f, [pose, cut], [1, 1.08], clamp)}
          shake={f >= pose && f < pose + 8 ? 14 : 0} />
        <Sfx at={pose} name="impact" volume={0.8} />
      </AbsoluteFill>
    );
  }
  const g = f - cut;
  const rien = mot(p, "s01b", 4);
  const hero: Place = { x: 500, y: 1985, scale: 2.2, pose: withLean(poseAt(f, FPS, [[0, P.debout], [rien - 2, P.hausse]], 160), breathe(f, 0.6)) };
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - cut} from={1.0} to={1.05} origin="50% 45%">
        <Salon nuit blur={22} />
        <Assombrir a={0.15} />
        <Svg>
          <Stickman {...hero} {...HEROS} expr={exprAt(f, [[0, BAS], [rien - 2, JOIE]])} blink={f >= rien ? 0 : blinkAt(f)} />
          <Pastille {...audessus(hero, 30)} text="DOULEUR : 0" color={CYAN} k={ressort(f - rien, 240, 12)} fs={46} />
        </Svg>
      </Camera>
      <Sfx at={rien} name="ding" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s02, s02b — l'échelle de douleur bloquée sur 0 ———

const NIVEAUX = ["#2FB357", "#55BC4A", "#7FC53F", "#A8CC37", "#D0CE31", "#F5C530", "#F4A82E", "#EE882E", "#E6662F", "#DE4834", "#D8343A"];
const EX0 = 70;
const CW = 78;
const CG = 6;
const celX = (i: number) => EX0 + i * (CW + CG) + CW / 2;

const Gant: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <rect x={40} y={-46} width={90} height={92} rx={18} fill="#F2ECDF" />
    <ellipse cx={0} cy={0} rx={78} ry={64} fill="#D8343A" />
    <ellipse cx={-10} cy={-44} rx={44} ry={24} fill="#E9514A" />
    <ellipse cx={14} cy={46} rx={34} ry={22} fill="#B42A30" />
  </g>
);

// Seringue : la pointe de l'aiguille en (0, 0), le corps vers -x.
const Seringue: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <line x1={0} y1={0} x2={-60} y2={0} stroke="#D9DEE6" strokeWidth={6} strokeLinecap="round" />
    <rect x={-190} y={-20} width={130} height={40} rx={8} fill="#E8F4FA" stroke="#8FA6B6" strokeWidth={5} />
    <rect x={-150} y={-14} width={86} height={28} rx={4} fill="#7FD0E8" opacity={0.7} />
    <rect x={-206} y={-34} width={16} height={68} rx={4} fill="#8FA6B6" />
    <line x1={-206} y1={0} x2={-260} y2={0} stroke="#8FA6B6" strokeWidth={10} />
    <rect x={-272} y={-26} width={14} height={52} rx={4} fill="#8FA6B6" />
  </g>
);

export const Echelle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const jamais = mot(p, "s02", 3);
  const coup = mot(p, "s02b", 2) + 3;
  const pique = mot(p, "s02b", 5) + 3;
  const orteil = mot(p, "s02b", 9);
  const kick = mot(p, "s02b", 12) + 2;
  const fin = mot(p, "s02b", 14) + 6;
  const hits = [coup, pique, kick];
  const base: Place = { x: 470, y: 1560, scale: 1.0, pose: P.debout };
  const heroPose = poseAt(f, FPS, [[0, P.debout], [coup, P.coup], [coup + 8, P.debout], [kick - 7, P.kick], [kick + 14, P.debout], [fin, P.hausse]], 230);
  const hero: Place = { ...base, pose: withLean(heroPose, breathe(f)) };
  const expr = exprAt(f, [[0, CALME], [coup, FERME], [coup + 8, JOIE], [pique, FERME], [pique + 6, FIER], [kick, FERME], [kick + 8, JOIE]]);
  const wig = hits.reduce((acc, h) => acc + interpolate(f - h, [0, 2, 5, 9, 14], [0, 1, -0.6, 0.3, 0], clamp), 0);

  // gant de boxe qui arrive de la droite
  const tete = jointWorld(base, "head");
  const gx = f < coup ? interpolate(f, [coup - 9, coup], [1300, tete.x + 160], { ...clamp, easing: Easing.in(Easing.quad) }) : tete.x + 160 + (f - coup) * 28;
  const gy = tete.y + 10 + (f > coup ? (f - coup) * -6 : 0);
  // seringue plantée dans le haut du bras arrière
  const cible = mixV(jointWorld(hero, "shoulderBack"), jointWorld(hero, "elbowBack"), 0.55);
  const sx = f < pique ? interpolate(f, [pique - 9, pique], [-300, cible.x], { ...clamp, easing: Easing.in(Easing.quad) }) : cible.x;
  const sy = f < pique ? cible.y - interpolate(f, [pique - 9, pique], [60, 0], clamp) : cible.y;
  // pied de lit qui glisse depuis la droite
  const piedKick = jointWorld({ ...base, pose: P.kick }, "footFront");
  const bx = interpolate(f, [orteil - 8, orteil + 2], [1200, piedKick.x + 34], { ...clamp, easing: Easing.out(Easing.cubic) });

  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        <text x={540} y={505} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill="#C9D2E6" letterSpacing={4}>ÉCHELLE DE DOULEUR</text>
        {NIVEAUX.map((c, i) => {
          const k = ressort(f - i * 2, 260, 13);
          const actif = i === 0 && f >= jamais;
          return (
            <g key={i} transform={`translate(${celX(i)} 580) scale(${k}) translate(${-celX(i)} -580)`}>
              <rect x={celX(i) - CW / 2} y={540} width={CW} height={80} rx={12} fill={c} opacity={i === 0 ? 1 : 0.55}
                stroke={actif ? "#FFFFFF" : "none"} strokeWidth={6} />
              <text x={celX(i)} y={670} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={i === 0 ? "#FFFFFF" : "#8E98B0"}>{i}</text>
            </g>
          );
        })}
        {/* curseur bloqué sur 0 : il tremble à chaque choc mais ne bouge pas */}
        <g transform={`translate(${celX(0) + wig * 26 + 30} 0)`} opacity={ressort(f - 8, 220, 13)}>
          <path d={`M -30 0 m 0 700 l 26 -34 l 26 34 Z`} fill={CYAN} transform="translate(4 0)" />
          <rect x={-62} y={712} width={128} height={86} rx={20} fill="#0D0D12" stroke={CYAN} strokeWidth={6} />
          <text x={2} y={782} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72} fill={CYAN}>0</text>
        </g>

        {/* pied de lit */}
        {f >= orteil - 8 && (
          <g>
            <rect x={bx} y={1290} width={600} height={110} rx={18} fill="#5A3E3A" />
            <rect x={bx} y={1260} width={600} height={50} rx={16} fill="#4F6AA8" />
            <rect x={bx} y={1390} width={70} height={170} rx={8} fill="#3A2A30" />
          </g>
        )}
        <Stickman {...hero} {...HEROS} expr={expr} blink={blinkAt(f)} />
        {f >= pique - 9 && (
          <g transform={`translate(${sx} ${sy}) rotate(-18)`}><Seringue s={0.8} /></g>
        )}
        {f >= coup - 9 && f < coup + 14 && <Gant x={gx} y={gy} a={f < coup ? 0 : (f - coup) * 9} />}
        <Choc g={f - coup} x={tete.x + 90} y={tete.y} />
        <Choc g={f - pique} x={cible.x} y={cible.y} color="#FFFFFF" s={0.6} />
        <Choc g={f - kick} x={piedKick.x + 30} y={1530} />
      </Svg>
      {f < p.s.s02b && <Tampon f={f - jamais} text="JAMAIS." color={CYAN} x={770} y={900} angle={-8} size={96} />}
      <Sfx at={jamais} name="impact" volume={0.5} />
      <Sfx at={coup} name="impact" volume={0.7} />
      <Sfx at={pique} name="bip" volume={0.4} />
      <Sfx at={kick} name="impact" volume={0.7} />
      {hits.map((h) => <Sfx key={h} at={h + 6} name="ding" volume={0.25} />)}
      <Sfx at={coup - 9} name="whoosh" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s03 — le dentiste ———

const Fraise: React.FC<{ f: number; on: boolean }> = ({ f, on }) => {
  const t = on ? (f % 2 ? 2 : -2) : 0;
  return (
    <g transform={`translate(${t} ${-t}) rotate(-8)`}>
      <rect x={-20} y={-18} width={130} height={36} rx={16} fill="#E2E8EE" stroke="#8FA6B6" strokeWidth={5} />
      <rect x={-50} y={-8} width={34} height={16} rx={6} fill="#8FA6B6" />
      <line x1={110} y1={0} x2={150} y2={0} stroke="#C9D0D8" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

export const Dentiste: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const refuse = mot(p, "s03", 4);
  const anesth = mot(p, "s03", 5);
  const souris = mot(p, "s03", 8);
  const roulette = mot(p, "s03", 11);
  const heroPose = poseAt(f, FPS, [[0, P.fauteuil], [refuse - 2, P.fauteuilStop], [souris - 8, P.fauteuilOk]]);
  const hero: Place = { x: 380, y: 1560, scale: 1.0, pose: withLean(heroPose, breathe(f, 0.6)) };
  const dent: Place = { x: 650, y: 1560, scale: 1.02, facing: -1, pose: withLean(poseAt(f, FPS, [[0, P.debout], [4, P.tend], [refuse + 2, P.debout], [souris - 10, P.tend]]), breathe(f + 7)) };
  const hip = jointWorld(hero, "hip");
  const tete = jointWorld(hero, "head");
  const genou = jointWorld(hero, "kneeFront");
  const seringue = f < souris - 10;
  const vrr = f >= souris - 4;
  const mainDent = jointWorld(dent, "handFront");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="40% 60%">
        <Hopital />
        <Svg>
          {/* lampe articulée */}
          <path d={`M 940 430 L 760 650 L 560 820`} stroke="#5E6A72" strokeWidth={16} fill="none" strokeLinejoin="round" />
          <path d={`M 470 860 L 640 860 L 360 1240 L 120 1200 Z`} fill="#FFF6DA" opacity={0.12} />
          <ellipse cx={555} cy={845} rx={86} ry={40} fill="#E6ECEF" />
          <ellipse cx={555} cy={860} rx={64} ry={20} fill="#FFF6C8" />
          {/* fauteuil */}
          <line x1={hip.x - 30} y1={hip.y + 34} x2={tete.x - 40} y2={tete.y + 40} stroke="#2F8C8A" strokeWidth={96} strokeLinecap="round" />
          <circle cx={tete.x - 50} cy={tete.y + 18} r={62} fill="#2A7C7A" />
          <line x1={hip.x - 50} y1={hip.y + 44} x2={genou.x + 30} y2={genou.y + 44} stroke="#2F8C8A" strokeWidth={64} strokeLinecap="round" />
          <rect x={hip.x + 10} y={hip.y + 70} width={56} height={1560 - hip.y - 70} fill="#4A5A60" />
          <ellipse cx={hip.x + 38} cy={1560} rx={130} ry={18} fill="#3A464C" />
          <Stickman {...hero} {...HEROS} expr={exprAt(f, [[0, FIER], [refuse - 2, { ...FIER, mouth: "trait", browTilt: 18 }], [souris - 8, JOIE]])} blink={blinkAt(f)} shadow={false} />
          <Stickman {...dent} {...DENTISTE} expr={exprAt(f, [[0, CONCENTRE], [refuse + 2, DOUTE], [souris - 10, CONCENTRE]])} blink={blinkAt(f, 2)}
            held={seringue ? <g transform="rotate(10)"><g transform="translate(150 0)"><Seringue s={0.7} /></g></g> : <Fraise f={f} on={vrr} />} />
          {vrr && (
            <text x={mainDent.x - 140 + (f % 2) * 4} y={mainDent.y - 90} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72}
              fill={C.jaune} stroke="#15131A" strokeWidth={10} paintOrder="stroke" transform={`rotate(-10 ${mainDent.x - 140} ${mainDent.y - 90})`}
              opacity={interpolate(f - souris + 4, [0, 4], [0, 1], clamp)}>VRRRR</text>
          )}
        </Svg>
      </Camera>
      <Tampon f={f - anesth - 4} text="SANS ANESTHÉSIE" color={C.jaune} x={560} y={640} angle={-6} size={80} />
      <Sfx at={anesth + 4} name="impact" volume={0.5} />
      <Sfx at={souris - 4} name="whoosh" volume={0.3} />
      <Sfx at={roulette} name="ding" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s04, s04b — la douleur est une alarme, la tienne est coupée ———

const Cloche: React.FC<{ x: number; y: number; s: number; gris: number; angle: number }> = ({ x, y, s, gris, angle }) => {
  const rouge = interpolate(gris, [0, 1], [0, 1]);
  const col = `rgb(${Math.round(216 + (90 - 216) * rouge)}, ${Math.round(52 + (95 - 52) * rouge)}, ${Math.round(58 + (110 - 58) * rouge)})`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${angle} 0 -170)`}>
      {gris < 0.5 && <circle cx={0} cy={-20} r={230} fill={ROUGE} opacity={0.22} style={{ filter: "blur(30px)" }} />}
      <circle cx={0} cy={-176} r={24} fill={col} />
      <path d="M -150 60 Q -150 -150 0 -160 Q 150 -150 150 60 L 182 104 L -182 104 Z" fill={col} stroke="#15131A" strokeWidth={8} />
      <path d="M -96 -40 Q -90 -112 -20 -126" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.35} />
      <circle cx={0} cy={128} r={34} fill={col} stroke="#15131A" strokeWidth={8} />
    </g>
  );
};

export const Alarme: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const douleur = mot(p, "s04", 3);
  const alarme = mot(p, "s04", 6);
  const coupe = mot(p, "s04b", 4);
  const hero: Place = { x: 540, y: 1600, scale: 0.62, pose: withLean(P.alarme, breathe(f, 0.8)) };
  const main = jointWorld(hero, "handFront");
  const haut = { x: 540, y: 905 };
  const bas = { x: 540, y: 1175 };
  const coupeY = 1040;
  const sonne = f >= alarme && f < coupe;
  const angle = sonne ? Math.sin((f - alarme) * 1.3) * 12 * interpolate(f - alarme, [0, 4], [0.4, 1], clamp) : 0;
  const gris = interpolate(f, [coupe + 2, coupe + 10], [0, 1], clamp);
  // impulsion n°1 : de la main à la cloche ; n°2 : s'arrête à la coupure
  const imp1 = interpolate(f, [douleur, alarme], [0, 1], clamp);
  const imp2 = interpolate(f, [coupe + 6, coupe + 16], [0, 1], clamp);
  const ptFil = (t: number): Vec => {
    // fil : main → bas du cou → cloche, en zigzag
    if (t < 0.25) return mixV(main, bas, t / 0.25);
    const u = (t - 0.25) / 0.75;
    return { x: 540 + Math.sin(u * Math.PI * 3) * 40, y: bas.y + (haut.y - bas.y) * u };
  };
  const filPts = (a: number, b: number) =>
    Array.from({ length: 31 }, (_, i) => ptFil(a + ((b - a) * i) / 30)).map((v) => `${v.x} ${v.y}`).join(" L ");
  const tCoupe = 0.25 + ((coupeY - bas.y) / (haut.y - bas.y)) * 0.75;
  const tombe = interpolate(f, [coupe, coupe + 12], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const ciseaux = interpolate(f, [coupe - 10, coupe - 2], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ferme = f >= coupe ? 0 : 1;
  const pulse = (t: number, k: number) => {
    const v = ptFil(t);
    return <circle cx={v.x} cy={v.y} r={18} fill={k ? "#FFF0A0" : ROUGE} style={{ filter: "drop-shadow(0 0 12px #FFD24A)" }} />;
  };
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        {/* le nerf : un fil qui relie le corps à l'alarme */}
        {f < coupe ? (
          <path d={`M ${filPts(0, 1)}`} stroke="#F2C14E" strokeWidth={12} fill="none" strokeLinecap="round" />
        ) : (
          <>
            <path d={`M ${filPts(tCoupe + 0.03, 1)}`} stroke="#8A8F9E" strokeWidth={12} fill="none" strokeLinecap="round"
              transform={`translate(0 ${-tombe * 30})`} />
            <path d={`M ${filPts(0, tCoupe - 0.03)}`} stroke="#F2C14E" strokeWidth={12} fill="none" strokeLinecap="round"
              transform={`rotate(${tombe * 14} ${bas.x} ${bas.y})`} />
          </>
        )}
        <Stickman {...hero} {...HEROS} expr={JOIE} blink={blinkAt(f)} />
        {f >= douleur && f <= alarme && pulse(imp1, 0)}
        {f >= coupe + 6 && imp2 < 1 && pulse((tCoupe - 0.03) * imp2, 0)}
        <Choc g={f - douleur} x={main.x} y={main.y} color={ROUGE} s={0.5} />
        <Cloche x={540} y={760} s={0.9} gris={gris} angle={angle} />
        {sonne && [1, 2].map((i) => {
          const o = 1 - (((f - alarme) * 0.08 + i * 0.5) % 1);
          const r = 200 + (1 - o) * 120;
          return (
            <g key={i} opacity={o} stroke={ROUGE} strokeWidth={12} fill="none" strokeLinecap="round">
              <path d={`M ${540 - r} 640 Q ${540 - r - 40} 740 ${540 - r} 840`} />
              <path d={`M ${540 + r} 640 Q ${540 + r + 40} 740 ${540 + r} 840`} />
            </g>
          );
        })}
        {/* ciseaux */}
        {ciseaux > 0 && f < coupe + 20 && (
          <g transform={`translate(${interpolate(ciseaux, [0, 1], [1150, 600])} ${coupeY})`} opacity={interpolate(f, [coupe + 12, coupe + 20], [1, 0], clamp)}>
            {[-1, 1].map((sg) => (
              <g key={sg} transform={`rotate(${sg * 16 * ferme})`}>
                <path d={`M 0 0 L -150 ${sg * 10}`} stroke="#D9DEE6" strokeWidth={18} strokeLinecap="round" />
                <circle cx={44} cy={sg * 30} r={30} fill="none" stroke={ROUGE} strokeWidth={14} />
              </g>
            ))}
          </g>
        )}
        {f >= coupe && <Onde f={f - coupe} x={540} y={coupeY} color="#FFFFFF" max={160} />}
        {gris > 0.5 && (
          <g transform="translate(540 700)" opacity={gris}>
            <line x1={-190} y1={-150} x2={190} y2={150} stroke={ROUGE} strokeWidth={22} strokeLinecap="round" />
          </g>
        )}
      </Svg>
      <Tampon f={f - coupe - 3} text="ALARME COUPÉE" color={ROUGE} x={540} y={1120} angle={-6} size={74} />
      <Flash f={f - alarme} dur={5} color="rgba(216,52,58,0.6)" />
      <Sfx at={douleur} name="bip" volume={0.35} />
      <Sfx at={alarme} name="erreur" volume={0.45} />
      <Sfx at={alarme + 10} name="erreur" volume={0.3} />
      <Sfx at={coupe} name="claque" volume={0.7} />
      <Sfx at={coupe + 10} name="impact" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— Cartes de scanner : SCAN N°1, 2, 3 ———

type Zone = "main" | "cheville" | "ventre";
const SQ_POSE: Pose = { ...POSES.debout, armBack: [-24, 10], armFront: [36, 14] };
const SQ: Place = { x: 500, y: 1270, scale: 1.0, pose: SQ_POSE };
const PX0 = 120;
const PX1 = 960;
const PY0 = 500;
const PY1 = 1325;

// Squelette lumineux façon radio, construit sur le même squelette que le stickman.
const Squelette: React.FC<{ zone: Zone; alerte: number; f: number }> = ({ zone, alerte, f }) => {
  const j = solve(SQ.pose);
  const os = { stroke: "#E2F4FF", strokeWidth: 15, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const chair = { stroke: "#3E7FB0", strokeWidth: 72, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none", opacity: 0.35 };
  const L = (...v: Vec[]) => `M ${v.map((a) => `${a.x} ${a.y}`).join(" L ")}`;
  const cotes = [0.14, 0.26, 0.38, 0.5].map((t) => mixV(j.shoulder, j.hip, t));
  const rouge = 0.55 + 0.45 * Math.sin(f / 3);
  return (
    <g transform={`translate(${SQ.x} ${SQ.y}) scale(${SQ.scale})`}>
      {/* chair */}
      <path d={L(j.hip, j.kneeBack, j.footBack)} {...chair} />
      <path d={L(j.hip, j.kneeFront, j.footFront)} {...chair} />
      <path d={L(j.shoulderBack, j.elbowBack, j.handBack)} {...chair} />
      <path d={L(j.shoulderFront, j.elbowFront, j.handFront)} {...chair} />
      <path d={L(j.hip, j.shoulder, j.neckTop)} {...chair} strokeWidth={150} />
      <circle cx={j.head.x} cy={j.head.y} r={BONES.headR} fill="#3E7FB0" opacity={0.35} />
      {/* os */}
      <g style={{ filter: "drop-shadow(0 0 8px #7FD0FF)" }}>
        <circle cx={j.head.x} cy={j.head.y - 6} r={BONES.headR * 0.78} {...os} />
        <circle cx={j.head.x + 22} cy={j.head.y - 4} r={14} fill="#E2F4FF" />
        <path d={`M ${j.head.x - 20} ${j.head.y + 60} Q ${j.head.x + 30} ${j.head.y + 92} ${j.head.x + 62} ${j.head.y + 44}`} {...os} />
        <path d={L(j.neckTop, j.shoulder, j.hip)} {...os} strokeDasharray="14 8" />
        <path d={L(j.shoulderBack, j.shoulderFront)} {...os} />
        {cotes.map((c, i) => (
          <path key={i} d={`M ${c.x - 66} ${c.y + 8} Q ${c.x} ${c.y - 22} ${c.x + 66} ${c.y + 8}`} {...os} strokeWidth={11} />
        ))}
        <ellipse cx={j.hip.x} cy={j.hip.y - 10} rx={62} ry={30} {...os} />
        <path d={L(j.shoulderBack, j.elbowBack, j.handBack)} {...os} />
        <path d={L(j.shoulderFront, j.elbowFront, j.handFront)} {...os} />
        <path d={L(j.hip, j.kneeBack, j.footBack)} {...os} />
        <path d={L(j.hip, j.kneeFront, j.footFront)} {...os} />
        <path d={L(j.footBack, { x: j.footBack.x + 40, y: j.footBack.y })} {...os} />
        <path d={L(j.footFront, { x: j.footFront.x + 40, y: j.footFront.y })} {...os} />
        {[j.handBack, j.handFront].map((h, i) => <circle key={i} cx={h.x} cy={h.y} r={14} fill="#E2F4FF" />)}
        {[j.kneeBack, j.kneeFront, j.elbowBack, j.elbowFront].map((h, i) => <circle key={i} cx={h.x} cy={h.y} r={11} fill="#E2F4FF" />)}
      </g>
      {/* la blessure */}
      {alerte > 0 && zone === "main" && (
        <g opacity={alerte}>
          <circle cx={j.handFront.x} cy={j.handFront.y} r={54} fill="#FF5A2A" opacity={0.55 * rouge} style={{ filter: "blur(10px)" }} />
          <circle cx={j.handFront.x} cy={j.handFront.y} r={26} fill="#FF7A3A" opacity={rouge} />
        </g>
      )}
      {alerte > 0 && zone === "cheville" && (() => {
        const a = mixV(j.kneeFront, j.footFront, 0.72);
        return (
          <g opacity={alerte}>
            <circle cx={a.x} cy={a.y} r={46} fill={ROUGE} opacity={0.5 * rouge} style={{ filter: "blur(10px)" }} />
            <path d={`M ${a.x - 34} ${a.y - 20} L ${a.x - 8} ${a.y - 4} L ${a.x - 18} ${a.y + 6} L ${a.x + 12} ${a.y + 20} L ${a.x + 34} ${a.y + 10}`}
              stroke={ROUGE} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        );
      })()}
      {alerte > 0 && zone === "ventre" && (() => {
        const v = mixV(j.hip, j.shoulder, 0.22);
        return (
          <g opacity={alerte}>
            <circle cx={v.x + 26} cy={v.y} r={60} fill={ROUGE} opacity={0.55 * rouge} style={{ filter: "blur(12px)" }} />
            <path d={`M ${v.x + 6} ${v.y + 20} q 14 -46 40 -30 q 10 30 -16 46`} fill={ROUGE} opacity={rouge} />
          </g>
        );
      })()}
    </g>
  );
};

const pointZone = (zone: Zone): Vec => {
  if (zone === "main") return jointWorld(SQ, "handFront");
  if (zone === "cheville") return mixV(jointWorld(SQ, "kneeFront"), jointWorld(SQ, "footFront"), 0.72);
  const v = mixV(jointWorld(SQ, "hip"), jointWorld(SQ, "shoulder"), 0.22);
  return { x: v.x + 26 * SQ.scale, y: v.y };
};

export const Scan: React.FC<PlanProps & { id: string; n: number; zone: Zone; titre: string }> = (p) => {
  const { f, id, n, zone, titre } = p;
  const entree = ressort(f, 220, 14);
  const ligne = interpolate(f, [3, 24], [PY0, PY1], clamp);
  const cible = Math.max(26, mot(p, id, 3));
  const label = Math.max(30, mot(p, id, 4));
  const alerte = interpolate(f, [cible, cible + 4], [0, 1], clamp);
  const z = pointZone(zone);
  const rot = f * 3;
  const lx = Math.min(Math.max(z.x, 330), 750);
  const ly = z.y - 150;
  const kl = ressort(f - label, 260, 12);
  const clip = `scan${n}`;
  return (
    <AbsoluteFill style={{ background: "#050B14" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #12324F 0%, #07111E 60%, #03070D 100%)" }} />
      <AbsoluteFill style={{ transform: `scale(${0.9 + 0.1 * entree})`, opacity: Math.min(1, entree * 1.5) }}>
        <Svg>
          <defs>
            <clipPath id={clip}><rect x={PX0} y={PY0} width={PX1 - PX0} height={ligne - PY0} /></clipPath>
            <linearGradient id={`${clip}g`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0E2A44" />
              <stop offset="1" stopColor="#081A2C" />
            </linearGradient>
          </defs>
          <rect x={PX0} y={PY0} width={PX1 - PX0} height={PY1 - PY0} rx={26} fill={`url(#${clip}g)`} stroke="#4FA3D9" strokeWidth={6} />
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1={PX0 + 20} y1={PY0 + 120 + i * 80} x2={PX1 - 20} y2={PY0 + 120 + i * 80} stroke="#4FA3D9" strokeWidth={2} opacity={0.12} />
          ))}
          <g clipPath={`url(#${clip})`}>
            <Squelette zone={zone} alerte={alerte} f={f} />
          </g>
          {f < 27 && (
            <g>
              <rect x={PX0} y={ligne - 40} width={PX1 - PX0} height={40} fill={CYAN} opacity={0.18} />
              <line x1={PX0} y1={ligne} x2={PX1} y2={ligne} stroke={CYAN} strokeWidth={8} style={{ filter: `drop-shadow(0 0 14px ${CYAN})` }} />
            </g>
          )}
          <text x={PX0 + 40} y={PY0 + 84} fontFamily={FONT} fontWeight={900} fontSize={70} fill={CYAN} letterSpacing={3}>SCAN N°{n}</text>
          <text x={PX1 - 40} y={PY0 + 74} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#9FC6E2" letterSpacing={2}>DOULEUR : 0</text>
          {/* viseur sur la blessure */}
          {alerte > 0 && (
            <g transform={`translate(${z.x} ${z.y}) scale(${ressort(f - cible, 260, 11)})`}>
              <circle r={78} fill="none" stroke={ROUGE} strokeWidth={8} />
              <g transform={`rotate(${rot})`}>
                <circle r={100} fill="none" stroke={ROUGE} strokeWidth={6} strokeDasharray="30 22" />
              </g>
              {[0, 90, 180, 270].map((a) => (
                <line key={a} x1={0} y1={-62} x2={0} y2={-118} stroke={ROUGE} strokeWidth={8} strokeLinecap="round" transform={`rotate(${a})`} />
              ))}
            </g>
          )}
          {kl > 0.01 && (
            <g transform={`translate(${lx} ${ly}) scale(${kl})`}>
              <line x1={0} y1={44} x2={z.x - lx} y2={z.y - ly - 100} stroke={ROUGE} strokeWidth={6} />
              <rect x={-titre.length * 22 - 30} y={-44} width={titre.length * 44 + 60} height={88} rx={18} fill="#1A0A0E" stroke={ROUGE} strokeWidth={6} />
              <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#FFFFFF" letterSpacing={2}>{titre}</text>
            </g>
          )}
        </Svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(127,227,240,0.04) 0 2px, transparent 2px 7px)" }} />
      <Sfx at={0} name="whoosh" volume={0.4} />
      <Sfx at={4} name="rembobine" volume={0.18} />
      <Sfx at={cible} name="bip" volume={0.45} />
      <Sfx at={cible + 6} name="bip" volume={0.45} />
      <Sfx at={label} name="erreur" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s05, s06 — la main sur la plaque ———

const Telephone: React.FC = () => (
  <g transform="rotate(-12)">
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill="#7FB8E8" opacity={0.85} />
  </g>
);

export const CuisinePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const sans = mot(p, "s05", 6);
  const plaque = mot(p, "s05", 16);
  const sent = p.s.s06;
  const cherche1 = mot(p, "s06", 4);
  const vient = mot(p, "s06", 8);
  const cest = mot(p, "s06", 9);
  const base: Place = { x: 360, y: 1560, scale: 1.05, pose: P.telephone };
  const repos = jointWorld(base, "handBack");
  const top = repos.y - 18;
  const heroPose = poseAt(f, FPS, [[0, P.telephone], [cest - 3, P.telephoneBas], [cest + 8, P.retire]], 200);
  const hero: Place = { ...base, pose: withLean(heroPose, breathe(f, 0.3)) };
  const main = jointWorld(hero, "handBack");
  const parlant = f < plaque + 10;
  const expr = parlant
    ? parle(f, Math.floor(f / 40) % 2 ? JOIE : RIT, 5)
    : exprAt(f, [[0, CALME], [sent, RENIFLE], [cherche1, cherche(-0.9)], [cherche1 + 12, cherche(0.9)], [vient, cherche(-0.4)], [cest - 3, STUPEUR]]);
  const zoom = interpolate(f, [sans, sans + 50], [1, 1.22], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const chaleur = interpolate(f, [0, plaque, sent], [0.5, 0.85, 1], clamp);
  const fumee = interpolate(f, [sent - 20, sent + 20], [0, 1], clamp);
  const ox = repos.x;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${repos.x}px ${repos.y - 120}px` }}>
        <Cuisine />
        <Svg>
          {/* plan de travail et plaques */}
          <rect x={ox - 130} y={top} width={W} height={78} fill="#CFC6B8" />
          <rect x={ox - 130} y={top + 70} width={W} height={1560 - top - 70} fill="#5C4A3E" />
          {[0, 1, 2].map((i) => <rect key={i} x={ox - 110 + i * 240} y={top + 100} width={220} height={1560 - top - 130} rx={8} fill="#4E3E34" />)}
          {[0, 1, 2].map((i) => <rect key={`h${i}`} x={ox - 20 + i * 240} y={top + 130} width={60} height={12} rx={6} fill="#B8A890" />)}
          <rect x={ox - 110} y={top + 6} width={470} height={56} rx={12} fill="#15151C" />
          <ellipse cx={ox + 10} cy={top + 32} rx={92} ry={20} fill="none" stroke="#FF3A20" strokeWidth={8} opacity={chaleur} style={{ filter: "drop-shadow(0 0 14px #FF4A20)" }} />
          <ellipse cx={ox + 240} cy={top + 32} rx={92} ry={20} fill="none" stroke="#FF3A20" strokeWidth={8} opacity={0.8} style={{ filter: "drop-shadow(0 0 10px #FF4A20)" }} />
          {/* casserole */}
          <rect x={ox + 160} y={top - 70} width={160} height={92} rx={14} fill="#8A929C" />
          <rect x={ox + 316} y={top - 60} width={110} height={16} rx={8} fill="#2A2630" />
          <Fumee f={f} x={ox + 240} y={top - 80} k={0.5} graine="cas" n={5} />
          <Stickman {...hero} {...HEROS} expr={expr} blink={blinkAt(f)} held={<Telephone />} />
          <ellipse cx={main.x} cy={main.y} rx={40} ry={26} fill="#FF4A20" opacity={0.45 * fumee} style={{ filter: "blur(8px)" }} />
          <Fumee f={f} x={main.x} y={main.y - 10} k={fumee} graine="main" />
        </Svg>
      </AbsoluteFill>
      <Tampon f={f - cest - 4} text="BRÛLÉE" color={ROUGE} x={720} y={760} angle={-8} size={110} />
      <Sfx at={sent} name="whoosh" volume={0.25} />
      <Sfx at={cest} name="erreur" volume={0.45} />
      <Sfx at={cest + 4} name="impact" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— s07 — le match de foot ———

const Ballon: React.FC<{ x: number; y: number; a: number }> = ({ x, y, a }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <circle r={34} fill="#F4F4F8" stroke="#15131A" strokeWidth={4} />
    <path d="M 0 -12 L 11 -4 L 7 10 L -7 10 L -11 -4 Z" fill="#15131A" />
    <path d="M 0 -34 L 0 -12 M 11 -4 L 32 -10 M 7 10 L 20 28 M -7 10 L -20 28 M -11 -4 L -32 -10" stroke="#15131A" strokeWidth={4} />
  </g>
);

export const Foot: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const tord = mot(p, "s07", 6);
  const crac = mot(p, "s07", 8);
  const finis = mot(p, "s07", 9);
  const vitesse = f < tord ? 16 : f < finis ? 4 : 13;
  const defile = f < tord ? f * 16 : f < finis ? tord * 16 + (f - tord) * 4 : tord * 16 + (finis - tord) * 4 + (f - finis) * 13;
  const court = (g: number): Pose => withLean(walkPose(g, 0.55), 10);
  const heroPose = f < tord ? court(f) : f < finis ? poseAt(f, FPS, [[tord - 1, court(tord - 1)], [tord, P.trebuche]], 220) : poseAt(f, FPS, [[finis, P.trebuche], [finis + 1, court(f)]], 260);
  const hero: Place = { x: 380, y: 1560, scale: 1.0, pose: heroPose };
  const cheville = jointWorld(hero, "footFront");
  const adv = f < tord - 14 ? 1300 : f < tord ? interpolate(f, [tord - 14, tord], [1300, 650], { ...clamp, easing: Easing.out(Easing.quad) }) : 650 - (defile - tord * 16);
  const advPose = f < tord - 14 ? walkPose(f, 0.5) : P.tacle;
  const enfle = interpolate(f, [tord, crac + 10], [0, 1], clamp);
  const bx = f < tord ? hero.x + 120 + Math.sin(f * 0.55) * 14 : f < finis ? hero.x + 120 + (f - tord) * 18 : hero.x + 130 + Math.sin(f * 0.5) * 12;
  const by = 1526 - Math.abs(Math.sin(f * 0.3)) * (f < tord || f >= finis ? 14 : 30);
  const shake = f >= tord && f < tord + 10 ? 16 : 0;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.04} origin="40% 70%" shake={shake}>
        <Stade decalage={defile} />
        <Svg>
          {f >= tord - 14 && <Stickman x={adv} y={1560} scale={0.98} facing={-1} pose={advPose} {...ADVERSAIRE} expr={f < tord + 6 ? CONCENTRE : STUPEUR} blink={blinkAt(f, 3)} />}
          <Stickman {...hero} {...HEROS} expr={exprAt(f, [[0, CONCENTRE], [tord, STUPEUR], [crac + 4, BAS_SOURIT], [finis, JOIE]])} blink={blinkAt(f)} />
          {enfle > 0 && <ellipse cx={cheville.x + 6} cy={cheville.y - 18} rx={30 * enfle} ry={24 * enfle} fill="#B04A6A" stroke="#15131A" strokeWidth={4} />}
          <Ballon x={bx} y={by} a={f * vitesse} />
          <Onde f={f - tord} x={cheville.x} y={cheville.y - 20} color={C.jaune} max={180} />
          {f >= crac && f < crac + 14 && (
            <path d={`M ${cheville.x - 70} ${cheville.y - 90} L ${cheville.x - 30} ${cheville.y - 60} L ${cheville.x - 50} ${cheville.y - 40} L ${cheville.x - 10} ${cheville.y - 20}`}
              stroke="#FFFFFF" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </Svg>
      </Camera>
      <Tampon f={f - crac} text="CRAC" color={C.jaune} x={800} y={960} angle={10} size={110} />
      <Sfx at={tord - 2} name="whoosh" volume={0.35} />
      <Sfx at={tord} name="impact" volume={0.6} />
      <Sfx at={crac} name="claque" volume={0.6} />
      <Sfx at={finis + 6} name="ding" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s08 — une semaine sur une cheville cassée ———

const JOURS = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];

export const Semaine: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const j0 = mot(p, "s08", 3);
  const j1 = mot(p, "s08", 11) + 6;
  const elle = mot(p, "s08", 12);
  const cassee = mot(p, "s08", 14);
  const jour = Math.min(6, Math.floor(interpolate(f, [j0, j1], [0, 7], clamp)));
  const marche = f < elle;
  const ph = Math.sin(f * 0.36);
  const boite: Pose = { ...walkPose(f, 0.36), lean: 6 + ph * 4, crouch: Math.max(0, ph) * 16 };
  const heroPose = marche ? boite : poseAt(f, FPS, [[elle, boite], [elle + 1, P.regardePied]], 180);
  const hero: Place = { x: 330, y: 1560, scale: 1.0, pose: heroPose };
  const cheville = jointWorld(hero, "footFront");
  const k = 0.5 + jour * 0.1;
  const inset = ressort(f - elle, 200, 14);
  const moment = jour === 6 || jour === 2 ? "soir" : "jour";
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="35% 65%">
        <Rue moment={moment} decalage={Math.min(f, elle) * 7} />
        <Svg>
          <Stickman {...hero} {...HEROS} expr={exprAt(f, [[0, JOIE], [mot(p, "s08", 7), { ...CALME, mouth: "o" }], [elle, BAS], [cassee, STUPEUR]])} blink={blinkAt(f)} />
          <ellipse cx={cheville.x + 6} cy={cheville.y - 18} rx={30 * k} ry={24 * k} fill="#9A3A5A" stroke="#15131A" strokeWidth={4} />
          {marche && f >= j0 - 4 && <Pastille {...audessus({ ...hero, pose: P.debout }, 60)} text={JOURS[jour]} color={C.jaune} k={ressort(f - j0 + 4, 240, 12)} />}
        </Svg>
      </Camera>
      {/* la radio */}
      {inset > 0.01 && (
        <div style={{ position: "absolute", left: 600, top: 500, width: 360, height: 420, transform: `translateX(${(1 - inset) * 500}px) rotate(4deg)` }}>
          <svg width={360} height={420}>
            <rect x={6} y={6} width={348} height={408} rx={18} fill="#0E2A44" stroke="#C9D3D6" strokeWidth={10} />
            <rect x={20} y={20} width={320} height={380} fill="#DFF2FF" opacity={0.08} />
            <path d="M 150 40 L 170 230" stroke="#EAF6FF" strokeWidth={36} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 8px #7FD0FF)" }} />
            <path d="M 176 262 L 196 330 L 280 350" stroke="#EAF6FF" strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 8px #7FD0FF)" }} />
            <path d="M 214 50 L 226 236" stroke="#EAF6FF" strokeWidth={16} strokeLinecap="round" opacity={0.85} />
            <path d="M 140 236 l 22 -12 l 8 22 l 22 -12 l 10 20" stroke={ROUGE} strokeWidth={9} fill="none" strokeLinejoin="round" />
            <circle cx={175} cy={240} r={60} fill="none" stroke={ROUGE} strokeWidth={6} strokeDasharray="20 12" />
          </svg>
        </div>
      )}
      <Tampon f={f - cassee} text="CASSÉE" color={ROUGE} x={780} y={960} angle={-8} size={104} />
      <Sfx at={elle} name="whoosh" volume={0.35} />
      <Sfx at={cassee} name="impact" volume={0.6} />
      {JOURS.map((_, i) => {
        const t = j0 + ((j1 - j0) * i) / 7;
        return <Sfx key={i} at={t} name="bip" volume={0.2} />;
      })}
    </AbsoluteFill>
  );
};

// ——— s09 — un matin, juste un peu chaud ———

const Reveil: React.FC<{ x: number; y: number; heure: string; s?: number }> = ({ x, y, heure, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-40} rx={160} ry={90} fill="#FF4A3A" opacity={0.16} />
    <rect x={-95} y={-90} width={190} height={92} rx={18} fill="#16141C" stroke="#2E2A36" strokeWidth={6} />
    <text x={0} y={-26} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={62} fill="#FF4A3A" letterSpacing={2}
      style={{ filter: "drop-shadow(0 0 10px #FF4A3A)" }}>{heure}</text>
  </g>
);

export const Matin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const chaud = mot(p, "s09", 7);
  const rien = mot(p, "s09", 8);
  const evente = f < rien - 2 && f >= mot(p, "s09", 4) - 4;
  const heroPose = evente ? (Math.floor(f / 4) % 2 ? P.evente : P.evente2) : f >= rien - 2 ? P.hausse : P.debout;
  const hero: Place = { x: 520, y: 1560, scale: 1.08, pose: withLean(heroPose, breathe(f)) };
  const tete = jointWorld(hero, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.06} origin="50% 55%">
        <Chambre />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 75% 30%, rgba(255,190,120,0.35) 0%, transparent 60%)" }} />
        <Svg>
          <rect x={800} y={1300} width={180} height={260} rx={8} fill="#2E2430" />
          <Reveil x={890} y={1300} heure="07:30" s={0.62} />
          <Stickman {...hero} {...PYJAMA} expr={exprAt(f, [[0, CALME], [mot(p, "s09", 4) - 4, { ...CALME, mouth: "o", browTilt: -10 }], [rien - 2, JOIE]])} blink={blinkAt(f)} />
          {[0, 1, 2].map((i) => {
            const t = ((f + i * 12) % 36) / 36;
            if (f < chaud - 10) return null;
            return (
              <path key={i} transform={`translate(${tete.x + (i - 1) * 70 + 20} ${tete.y - 60 + t * 120})`} opacity={1 - t}
                d="M 0 -18 Q 12 0 0 10 Q -12 0 0 -18 Z" fill="#9FD3F5" />
            );
          })}
          <Pastille {...audessus(hero, 70)} text="38,4 °C" color="#FF9A3C" k={ressort(f - chaud, 240, 12)} />
        </Svg>
      </Camera>
      <Sfx at={chaud} name="bip" volume={0.4} />
      <Sfx at={rien} name="ding" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s10 — l'appendice a éclaté ———

export const Appendice: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const app = mot(p, "s10", 3);
  const eclate = mot(p, "s10", 5);
  const il = mot(p, "s10", 6);
  const hero: Place = { x: 520, y: 1700, scale: 2.1, pose: withLean({ ...POSES.debout, armBack: [-24, 10], armFront: [24, 10] }, breathe(f, 0.5)) };
  const hip = jointWorld(hero, "hip");
  const sh = jointWorld(hero, "shoulder");
  const c = mixV(hip, sh, 0.28);
  const fen = ressort(f - 2, 200, 14);
  const ax = c.x - 70;
  const ay = c.y + 92;
  const surb = interpolate(f, [app, app + 6], [0, 1], clamp);
  const boum = f >= eclate;
  const pulse = 0.6 + 0.4 * Math.sin(f / 3);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.08} origin={`${c.x}px ${c.y}px`} shake={f >= eclate && f < eclate + 8 ? 14 : 0}>
        <FondNuit />
        <Svg>
          <Stickman {...hero} {...HEROS} expr={JOIE} blink={blinkAt(f)} />
          <defs>
            <clipPath id="fenApp"><circle cx={c.x} cy={c.y} r={170 * fen} /></clipPath>
          </defs>
          <circle cx={c.x} cy={c.y} r={178 * fen} fill="none" stroke={CYAN} strokeWidth={8} />
          <g clipPath="url(#fenApp)">
            <rect x={c.x - 200} y={c.y - 200} width={400} height={400} fill="#3A1820" />
            <path d={`M ${c.x - 110} ${c.y - 90} q 70 -40 140 0 t 80 50 q -40 60 -120 40 t -110 40 q 40 60 130 30 t 90 20`}
              stroke="#E58A9A" strokeWidth={30} fill="none" strokeLinecap="round" />
            <path d={`M ${c.x - 110} ${c.y - 90} q 70 -40 140 0 t 80 50 q -40 60 -120 40 t -110 40 q 40 60 130 30 t 90 20`}
              stroke="#F4B0BC" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />
            <path d={`M ${ax + 20} ${ay - 30} q -30 20 -14 54`} stroke={boum ? ROUGE : "#F2A0AE"} strokeWidth={26} fill="none" strokeLinecap="round" />
            {surb > 0 && !boum && <circle cx={ax + 8} cy={ay} r={46} fill="none" stroke={C.jaune} strokeWidth={7} opacity={surb * pulse} />}
            {boum && (
              <g opacity={pulse}>
                <circle cx={ax + 8} cy={ay} r={90} fill={ROUGE} opacity={0.45} style={{ filter: "blur(14px)" }} />
                <Choc g={Math.min(f - eclate, 4)} x={ax + 8} y={ay} color={ROUGE} s={0.9} />
              </g>
            )}
          </g>
          {boum && <Onde f={f - eclate} x={ax + 8} y={ay} color={ROUGE} max={260} />}
        </Svg>
      </Camera>
      <Flash f={f - eclate} dur={6} color="rgba(216,52,58,0.7)" />
      <Tampon f={f - il} text="IL Y A 2 JOURS" color={C.jaune} x={540} y={1272} angle={-4} size={64} />
      <Sfx at={app} name="bip" volume={0.4} />
      <Sfx at={eclate} name="impact" volume={0.8} />
      <Sfx at={il} name="rembobine" volume={0.3} />
    </AbsoluteFill>
  );
};

// ——— s11, s12 — aux urgences ———

const Planchette: React.FC = () => (
  <g transform="rotate(-14) translate(-30 -70)">
    <rect x={0} y={0} width={80} height={104} rx={8} fill="#8A6A4A" />
    <rect x={8} y={14} width={64} height={84} fill="#F2ECDF" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={14} y={26 + i * 16} width={50 - (i % 2) * 14} height={6} fill="#9AA3B5" />)}
  </g>
);

export const Urgences: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const non = p.s.s12 ?? d;
  const probleme = mot(p, "s12", 1);
  const medPose = poseAt(f, FPS, [[0, P.tend], [non + 4, P.debout], [probleme, P.facepalm]]);
  const med: Place = { x: 900, y: 1560, scale: 1.02, facing: -1, pose: withLean(medPose, breathe(f + 4)) };
  const herosExpr = exprAt(f, [[0, CALME], [non, JOIE]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="45% 60%">
        <Hopital />
        <Svg>
          {/* lit */}
          <rect x={60} y={1080} width={30} height={480} rx={10} fill="#C9D3D6" />
          <ellipse cx={200} cy={1262} rx={120} ry={40} fill="#F2F4F6" />
          <g transform="translate(720 1210) rotate(-90)">
            <Stickman x={0} y={0} scale={1} pose={withLean(P.allonge, breathe(f, 0.4))} expr={herosExpr} blink={blinkAt(f)} shadow={false} {...HEROS}
              rims={[{ dx: 10, dy: 8, color: PECHE }]} />
          </g>
          <path d="M 330 1215 Q 420 1160 560 1180 Q 680 1170 780 1210 L 790 1320 L 330 1320 Z" fill="#E4ECF0" />
          <rect x={130} y={1300} width={720} height={110} rx={24} fill="#8E9AA3" />
          <rect x={150} y={1410} width={24} height={150} fill="#5E6A72" />
          <rect x={800} y={1410} width={24} height={150} fill="#5E6A72" />
          {/* perfusion */}
          <rect x={430} y={720} width={10} height={440} fill="#9AA6AE" />
          <rect x={400} y={720} width={70} height={110} rx={18} fill="#DFF2FF" opacity={0.8} />
          <Stickman {...med} {...MEDECIN} expr={f < non ? parle(f, DOUTE) : f < probleme ? DOUTE : DESOLE} blink={blinkAt(f, 2)} held={<Planchette />} />
          <Pastille x={235} y={1010} text="DOULEUR : 0" color={CYAN} k={ressort(f - non, 240, 12)} fs={44} />
        </Svg>
      </Camera>
      <Sfx at={non} name="ding" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s12b — ça existe vraiment ———

const GENS: { x: number; s: number; look: Look }[] = [
  { x: 170, s: 0.5, look: { outfit: "sweatRouge", rims: FROID } },
  { x: 355, s: 0.42, look: { outfit: "pull", cheveux: { couleur: "#3A2418", style: "queue" }, rims: FROID } },
  { x: 540, s: 0.54, look: { outfit: "chemise", rims: FROID } },
  { x: 725, s: 0.36, look: { outfit: "sweatVert", rims: FROID } },
  { x: 900, s: 0.5, look: { outfit: "gilet", cheveux: { couleur: "#B9B2A8", style: "chignon" }, rims: FROID } },
];

export const Vraiment: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const certaines = mot(p, "s12b", 3);
  const naissent = mot(p, "s12b", 5);
  const douleur = mot(p, "s12b", 10);
  const titre = ressort(f, 220, 13);
  const carte = ressort(f - naissent, 220, 13);
  return (
    <AbsoluteFill>
      <FondNuit />
      <div style={{
        position: "absolute", top: 500, width: W, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 84,
        color: "#F4F4F8", transform: `scale(${titre})`, letterSpacing: 2, textShadow: "0 6px 0 rgba(0,0,0,0.4)",
      }}>ÇA EXISTE <span style={{ color: C.jaune }}>VRAIMENT</span></div>
      {carte > 0.01 && (
        <div style={{
          position: "absolute", left: W / 2, top: 650, transform: `translate(-50%, 0) scale(${carte})`, fontFamily: FONT, fontWeight: 800,
          fontSize: 46, color: CYAN, textAlign: "center", border: `5px solid ${CYAN}`, borderRadius: 24, padding: "14px 34px",
          background: "rgba(13,13,18,0.75)", whiteSpace: "nowrap", letterSpacing: 1,
        }}>INSENSIBILITÉ CONGÉNITALE<br />À LA DOULEUR</div>
      )}
      <Svg>
        {GENS.map((g, i) => {
          const k = ressort(f - certaines - i * 4, 240, 12);
          if (k <= 0.01) return null;
          const pl: Place = { x: g.x, y: 1290, scale: g.s, facing: i % 2 ? -1 : 1, pose: withLean(P.debout, breathe(f + i * 13)) };
          return (
            <g key={i}>
              <g transform={`translate(${g.x} 1290) scale(1 ${k}) translate(${-g.x} -1290)`}>
                <Stickman {...pl} {...g.look} expr={i === 2 ? JOIE : CALME} blink={blinkAt(f, i)} />
              </g>
              <Pastille {...audessus(pl, 60)} text="0" color={CYAN} k={ressort(f - douleur - i * 3, 260, 12)} fs={44} />
            </g>
          );
        })}
      </Svg>
      <Sfx at={0} name="whoosh" volume={0.3} />
      <Sfx at={naissent} name="ding" volume={0.3} />
      {GENS.map((_, i) => <Sfx key={i} at={douleur + i * 3} name="bip" volume={0.18} />)}
    </AbsoluteFill>
  );
};

// ——— s13 — le contrôle technique du soir ———

const Loupe: React.FC = () => (
  <g transform="rotate(-30)">
    <line x1={0} y1={0} x2={0} y2={-70} stroke="#3A2A24" strokeWidth={16} strokeLinecap="round" />
    <circle cx={0} cy={-118} r={50} fill="#BFE3F0" opacity={0.35} stroke="#C9D0D8" strokeWidth={12} />
    <path d="M -22 -140 Q -10 -152 6 -150" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.7} />
  </g>
);

const ITEMS = ["MAINS", "PIEDS", "PEAU"];

export const Controle: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const coches = [mot(p, "s13", 10), mot(p, "s13", 12), mot(p, "s13", 14)];
  const technique = mot(p, "s13", 17);
  const heroPose = poseAt(f, FPS, [[0, P.loupe], [coches[0] - 6, P.regardeMain], [coches[1] - 6, P.regardePied], [coches[2] - 6, P.regardeBras], [technique - 4, P.ok]]);
  const hero: Place = { x: 520, y: 1560, scale: 1.05, pose: withLean(heroPose, breathe(f)) };
  const panneau = ressort(f - 4, 220, 14);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.05} origin="55% 60%">
        <SalleDeBain />
        <Svg>
          {/* miroir et lavabo */}
          <rect x={700} y={620} width={300} height={440} rx={18} fill="#9FB8C2" opacity={0.35} stroke="#C9D3D6" strokeWidth={14} />
          {[0, 1, 2].map((i) => <circle key={i} cx={760 + i * 90} cy={600} r={18} fill="#FFF3C8" style={{ filter: "drop-shadow(0 0 12px #FFE2A0)" }} />)}
          <rect x={680} y={1160} width={340} height={40} rx={12} fill="#E6ECEF" />
          <rect x={800} y={1200} width={90} height={360} fill="#C9D3D6" />
          <Stickman {...hero} {...HEROS} expr={exprAt(f, [[0, INSPECTE], [technique - 4, JOIE]])} blink={blinkAt(f)} held={f < technique - 4 ? <Loupe /> : undefined} />
        </Svg>
      </Camera>
      {/* liste du soir */}
      {panneau > 0.01 && (
        <div style={{
          position: "absolute", left: 60, top: 480, width: 400, transform: `scale(${panneau})`, transformOrigin: "left top",
          background: "rgba(13,13,18,0.85)", border: "5px solid #F4F4F8", borderRadius: 26, padding: "22px 30px", fontFamily: FONT,
        }}>
          <div style={{ fontWeight: 800, fontSize: 36, color: C.jaune, letterSpacing: 2, marginBottom: 10 }}>CHAQUE SOIR</div>
          {ITEMS.map((t, i) => {
            const k = ressort(f - coches[i], 260, 11);
            return (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 20, fontWeight: 900, fontSize: 58, color: "#F4F4F8", margin: "6px 0" }}>
                <div style={{ width: 58, height: 58, borderRadius: 12, border: "5px solid #F4F4F8", position: "relative", flexShrink: 0 }}>
                  <div style={{ position: "absolute", left: -2, top: -16, fontSize: 64, color: C.plus, transform: `scale(${k})` }}>✓</div>
                </div>
                {t}
              </div>
            );
          })}
        </div>
      )}
      <Tampon f={f - technique} text="CONTRÔLE OK" color={C.plus} x={620} y={860} angle={-8} size={92} />
      {coches.map((c) => <Sfx key={c} at={c} name="bip" volume={0.35} />)}
      <Sfx at={technique} name="ding" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s14, s14b — retour à la maison, et le Lego ———

const Chaussure: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <rect x={x - 16 * s} y={y - 24 * s} width={58 * s} height={34 * s} rx={12 * s} fill="#7A4A2E" stroke="#15131A" strokeWidth={4} />
);

export const Retour: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const enleve = mot(p, "s14", 5);
  const chauss = mot(p, "s14", 7) + 8;
  const s14b = p.s.s14b;
  const vois = mot(p, "s14b", 3);
  const lego = mot(p, "s14b", 6);
  if (f >= lego) {
    const g = f - lego;
    const k = interpolate(g, [0, d - lego - 1], [-0.3, 0], { ...clamp, easing: Easing.out(Easing.quad) });
    return (
      <AbsoluteFill>
        <PlanPied f={f} k={k} />
        <Sfx at={lego} name="whoosh" volume={0.35} />
      </AbsoluteFill>
    );
  }
  const x = f < enleve - 4 ? interpolate(f, [0, enleve - 4], [-40, 330], clamp) : f < s14b ? 330 : interpolate(f, [s14b, lego], [330, 560], clamp);
  const marche = f < enleve - 4 || f >= s14b + 2;
  const tel = f >= s14b;
  const heroPose = marche
    ? tel ? { ...walkPose(f, 0.3), head: 24, armFront: P.telBas.armFront } : walkPose(f, 0.34)
    : poseAt(f, FPS, [[enleve - 4, P.debout], [enleve, P.penche], [chauss, P.debout]], 170);
  const hero: Place = { x, y: 1560, scale: 1.0, pose: withLean(heroPose, breathe(f)) };
  const pieds = [jointWorld(hero, "footBack"), jointWorld(hero, "footFront")];
  const auSol = f >= chauss;
  const posee = [{ x: 250, y: 1560 }, { x: 300, y: 1560 }];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.0} to={1.08} origin="62% 75%">
        <Salon nuit />
        <Svg>
          {/* porte d'entrée entrouverte */}
          <rect x={0} y={760} width={150} height={800} fill="#F6D9A6" opacity={0.25} />
          <rect x={150} y={750} width={20} height={810} fill="#2A2026" />
          <Lego x={760} y={1560} s={0.2} brille={0.5 + 0.5 * Math.sin(f / 4)} />
          {auSol && posee.map((q, i) => <Chaussure key={i} x={q.x} y={q.y} s={1} />)}
          <Stickman {...hero} {...HEROS} expr={exprAt(f, [[0, CALME], [enleve - 4, BAS], [chauss, CALME], [s14b, BAS_SOURIT]])} blink={blinkAt(f)}
            held={tel ? <Telephone /> : undefined} />
          {!auSol && pieds.map((q, i) => <Chaussure key={i} x={q.x} y={q.y} s={1} />)}
        </Svg>
      </Camera>
      {f >= vois && f < lego && (
        <AbsoluteFill style={{ background: `radial-gradient(circle at 760px 1530px, rgba(255,80,70,${0.18 * Math.min(1, (f - vois) / 6)}) 0%, transparent 25%)` }} />
      )}
      <Sfx at={chauss} name="impact" volume={0.2} />
    </AbsoluteFill>
  );
};
