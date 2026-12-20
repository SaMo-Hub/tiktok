import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Rue } from "../../decor/Rue";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, walkPose, withLean } from "../../rig/anim";
import type { Expression } from "../../rig/Face";
import type { Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { Stickman, type Cheveux, type Outfit, type StickmanProps } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { Camera, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, ease, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène (frames depuis le début du plan).
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]> };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ——— Poses et expressions propres à l'épisode ———

const P = {
  pense: { ...POSES.debout, head: 6, armFront: [140, 70] },
  rit: { ...POSES.debout, lean: -8, head: -12, armBack: [20, 70], armFront: [30, 80] },
  libre: { ...POSES.debout, lean: -6, head: -10, armBack: [-120, 10], armFront: [120, 10] },
  affale: { ...POSES.assis, lean: -16, head: -8, armBack: [-40, 20], armFront: [60, 30] },
  assisPhoto: { ...POSES.assis, lean: 4, head: 16, armBack: [30, 60], armFront: [62, 64] },
  pose: { ...POSES.debout, armFront: [58, 30] },
  crie: { ...POSES.debout, lean: -6, head: -16, armBack: [-30, -60], armFront: [40, 70] },
  force: { ...POSES.debout, lean: 4, head: 4, armBack: [-30, 40], armFront: [30, 40] },
} satisfies Record<string, Pose>;

const RAVI: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "sourire" };
const ENNUI: Expression = { eyes: "demi", lid: 0.7, eyeTilt: -6, browY: 0.04, browTilt: -6, mouth: "trait" };
const TRISTE: Expression = { eyes: "rond", browY: 0, browTilt: -20, mouth: "grimace", look: { x: 0, y: 0.5 } };
const SONGEUR: Expression = { eyes: "demi", lid: 0.35, eyeTilt: 0, browY: 0.02, browTilt: 12, mouth: "trait" };
const CRI: Expression = { eyes: "croix", browY: -0.04, browTilt: -14, mouth: "ovale" };
const PASSANT: Expression = { eyes: "demi", lid: 0.25, mouth: "trait" };
const ECRAN: Expression = { eyes: "demi", lid: 0.45, eyeTilt: 0, browY: 0, browTilt: 0, mouth: "trait" };

// Bouche qui parle : alterne ouverte / fermée.
const parle = (f: number, e: Expression): Expression => ({ ...e, mouth: Math.floor(f / 4) % 2 ? "o" : "trait" });

// ——— Personnages ———

const REMY: { outfit: Outfit } = { outfit: "sweatRouge" };
const DENISE: { outfit: Outfit; cheveux: Cheveux } = { outfit: "gilet", cheveux: { couleur: "#6B4A2E", style: "chignon" } };
const MERE: { outfit: Outfit; cheveux: Cheveux } = { outfit: "chemise", cheveux: { couleur: "#8A8A96", style: "carre" } };
const AMIE: { outfit: Outfit; cheveux: Cheveux } = { outfit: "pull", cheveux: { couleur: "#C77A3A", style: "queue" } };

// Le héros invisible : silhouette transparente au liseré cyan, que seul le spectateur voit.
// v = 0 : visible, v = 1 : invisible.
const Fantome: React.FC<StickmanProps & { v: number }> = ({ v, rims, ...p }) => {
  const glow = v > 0.02 ? `drop-shadow(0 0 ${6 * v}px ${C.cyan}) drop-shadow(0 0 ${18 * v}px ${C.cyan})` : undefined;
  return (
    <g style={{ filter: glow }}>
      <Stickman {...p} opacity={(p.opacity ?? 1) * (1 - 0.7 * v)} shadow={v < 0.5}
        rims={v > 0.35 ? [{ dx: -11, dy: -8, color: C.cyan }, { dx: 11, dy: -8, color: C.cyan }] : rims} />
    </g>
  );
};

// Fondu visible ↔ invisible : liste de [frame, état] (0 ou 1), transition de 10 frames.
const visAt = (f: number, keys: [number, number][]) => {
  let v = keys[0][1];
  for (const [at, cible] of keys.slice(1)) if (f >= at) v = interpolate(f, [at, at + 10], [v, cible], clamp);
  return v;
};

// Scintillement pendant une transition (petites coupures de l'image).
const scintille = (f: number, v: number) => (v > 0.05 && v < 0.95 ? (random(`sc${f}`) > 0.5 ? 1 : 0.6) : 1);

const Passant: React.FC<{
  f: number; x0: number; v: number; y: number; scale: number; seed: number; outfit: Outfit; cheveux?: Cheveux; tel?: boolean;
}> = ({ f, x0, v, y, scale, seed, outfit, cheveux, tel }) => {
  const marche = walkPose(f + seed * 7);
  const pose: Pose = tel ? { ...marche, head: 16, armFront: [26, 112] } : marche;
  return (
    <Stickman x={x0 + v * f} y={y} scale={scale} facing={v < 0 ? -1 : 1} pose={pose} outfit={outfit} cheveux={cheveux}
      expr={tel ? ECRAN : PASSANT} blink={blinkAt(f, seed)}
      rims={[{ dx: -10, dy: -8, color: "#E9B98C" }]}
      held={tel ? (
        <g>
          <rect x={-18} y={-58} width={34} height={62} rx={8} fill="#1A1D28" />
          <rect x={-14} y={-54} width={26} height={50} rx={5} fill="#8FD0FF" opacity={0.85} />
        </g>
      ) : undefined} />
  );
};

// ——— La photo : quatre amis sur la plage, au coucher du soleil ———

// heros = opacité du héros sur la photo (1 = présent, 0 = effacé), q = point d'interrogation à sa place.
const Photo: React.FC<{ f: number; heros: number; q?: number }> = ({ f, heros, q = 0 }) => {
  const amis: { x: number; facing: 1 | -1; perso: { outfit: Outfit; cheveux?: Cheveux }; seed: number }[] = [
    { x: -235, facing: 1, perso: REMY, seed: 1 },
    { x: -80, facing: 1, perso: AMIE, seed: 2 },
    { x: 235, facing: -1, perso: { outfit: "costume" }, seed: 4 },
  ];
  const sol = 300;
  return (
    <g>
      <rect x={-372} y={-438} width={744} height={876} rx={10} fill="rgba(0,0,0,0.45)" transform="translate(16 22)" />
      <rect x={-360} y={-430} width={720} height={860} rx={8} fill="#F2ECDF" />
      <defs>
        <linearGradient id="cielPhoto" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A2E66" />
          <stop offset="0.55" stopColor="#D9705A" />
          <stop offset="1" stopColor="#F2B266" />
        </linearGradient>
        <clipPath id="clipPhoto"><rect x={-320} y={-390} width={640} height={710} /></clipPath>
      </defs>
      <g clipPath="url(#clipPhoto)">
        <rect x={-320} y={-390} width={640} height={710} fill="url(#cielPhoto)" />
        <circle cx={150} cy={130} r={140} fill="#FFD27A" opacity={0.35} />
        <circle cx={150} cy={130} r={70} fill="#FFE2A0" />
        <rect x={-320} y={170} width={640} height={60} fill="#6A5A9A" />
        <rect x={-320} y={190} width={640} height={8} fill="#F2B266" opacity={0.6} />
        <path d={`M -320 230 Q 0 205 320 230 L 320 330 L -320 330 Z`} fill="#E3B27E" />
        {amis.map((a) => (
          <Stickman key={a.seed} x={a.x} y={sol} scale={0.6} facing={a.facing} pose={withLean(P.pose, Math.sin(a.seed) * 3)} expr={RAVI}
            blink={0} {...a.perso} rims={[{ dx: -10, dy: -8, color: "#FFD9A0" }]} shadow={false} />
        ))}
        <Stickman x={80} y={sol} scale={0.6} facing={1} pose={P.pose} expr={RAVI} blink={0} opacity={heros}
          rims={[{ dx: -10, dy: -8, color: "#FFD9A0" }]} shadow={false} />
        {q > 0 && (
          <text x={80} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={170} fill={C.cyan}
            opacity={q * (0.55 + 0.45 * Math.sin(f / 5))} style={{ filter: `drop-shadow(0 0 16px ${C.cyan})` }}>?</text>
        )}
      </g>
      <text x={0} y={392} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill="#3A3340" letterSpacing={1}>
        Les 4 inséparables
      </text>
    </g>
  );
};

// Fond de la photo : table en bois sombre, lumière de lampe.
const Table: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #5A3E30 0%, #2E1F1A 60%, #140D0B 100%)" }}>
    <AbsoluteFill style={{
      backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 4px, transparent 4px 120px)", opacity: 0.8,
    }} />
  </AbsoluteFill>
);

// ——— s01 — regarde bien cette photo ———

export const PhotoPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const encore = mot(p, "s01b", 1);
  const trois = mot(p, "s01b", 8);
  const heros = interpolate(f, [encore + 4, trois], [1, 0], clamp);
  const q = interpolate(f, [p.s.s01c ?? 999, (p.s.s01c ?? 999) + 12], [0, 1], clamp);
  const z = 1 + ease(f, 0, d, 0, 0.08);
  return (
    <AbsoluteFill>
      <Table />
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "52% 44%" }}>
        <Svg>
          <g transform="translate(540 850) rotate(-3) scale(0.95)">
            <Photo f={f} heros={heros} q={q} />
          </g>
        </Svg>
      </AbsoluteFill>
      <Assombrir a={0.08} />
      <Sfx at={encore + 4} name="rembobine" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s02 — le quatrième, c'est toi ———

export const SalonPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const toi = mot(p, "s02", 3);
  const invisible = mot(p, "s02", 10);
  const penser = mot(p, "s02", 11);
  const reviens = mot(p, "s02b", 5);
  const v = visAt(f, [[0, 0], [invisible, 1], [reviens, 0]]);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.1} origin="50% 55%">
        <Salon />
        <Svg>
          <Fantome v={v} opacity={scintille(f, v)} x={560} y={1560} scale={1.2} blink={blinkAt(f)}
            pose={withLean(f >= penser - 6 && f < reviens ? P.pense : POSES.debout, breathe(f))}
            expr={exprAt(f, [[0, "neutre"], [toi, "sournois"], [invisible, RAVI], [penser, "concentre"], [reviens, "choc"], [reviens + 16, RAVI]])} />
        </Svg>
      </Camera>
      <Sfx at={invisible} name="whoosh" volume={0.5} />
      <Sfx at={reviens} name="whoosh" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— Cartes de jour (calendrier à feuilles) ———

export const CarteJour: React.FC<PlanProps & { n: number }> = ({ f, n }) => {
  const s = spring({ frame: f, fps: FPS, config: { damping: 12, stiffness: 190 } });
  const sombre = n >= 40;
  return (
    <AbsoluteFill>
      <FondNuit />
      {sombre && <Assombrir a={0.35} />}
      <div style={{
        position: "absolute", left: W / 2, top: 920, width: 560, transform: `translate(-50%, -50%) rotate(${-4 + (1 - s) * 18}deg) scale(${s})`,
        borderRadius: 34, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", fontFamily: FONT, textAlign: "center",
      }}>
        <div style={{ background: sombre ? "#6A2A30" : C.moins, color: "white", fontWeight: 900, fontSize: 80, letterSpacing: 10, padding: "22px 0" }}>
          JOUR
        </div>
        <div style={{ background: "#F2ECDF", color: "#15131A", fontWeight: 900, fontSize: 300, lineHeight: 1, padding: "40px 0 60px" }}>
          {n}
        </div>
      </div>
      <Sfx at={0} name="whoosh" volume={0.6} />
    </AbsoluteFill>
  );
};

// ——— s04 — réunion de deux heures : tu disparais ———

export const Reunion: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const disparais = mot(p, "s04", 5);
  const personne = mot(p, "s04", 6);
  const v = visAt(f, [[0, 0], [disparais, 1]]);
  const part = Math.max(0, f - disparais - 8);
  const xHeros = 770 + part * 7;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Bureau />
        <Svg>
          {/* tableau blanc */}
          <rect x={300} y={720} width={420} height={330} rx={10} fill="#E9ECEF" stroke="#3A3734" strokeWidth={12} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={350 + i * 90} y={1000 - [80, 140, 110, 200][i]} width={56} height={[80, 140, 110, 200][i]} fill={["#4F7AA8", "#C8413B", "#3E9A5A", "#D49A2E"][i]} />
          ))}
          <text x={510} y={790} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#3A3734">T4 — SLIDE 87/140</text>
          <Stickman x={200} y={1560} scale={1.05} pose={withLean(POSES.pointe, breathe(f))} outfit="costume" blink={blinkAt(f, 2)}
            expr={parle(f, { eyes: "demi", lid: 0.3, browTilt: 8, mouth: "trait" })} />
          <Fantome v={v} opacity={scintille(f, v)} x={xHeros} y={1560} scale={1.05} facing={part > 0 ? 1 : -1} blink={blinkAt(f, 1)}
            pose={part > 0 ? walkPose(f) : withLean(POSES.debout, breathe(f))}
            expr={exprAt(f, [[0, ENNUI], [disparais, "sournois"], [disparais + 14, RAVI]])} />
        </Svg>
      </Camera>
      <Tampon f={f - personne} text="PERSONNE." color={C.cyan} size={110} y={640} angle={-6} />
      <Sfx at={disparais} name="whoosh" volume={0.5} />
      <Sfx at={personne} name="claque" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s05 — la porte qui claque toute seule ———

// Porte vue de face ; o = ouverture (1 = grande ouverte, 0 = fermée).
const Porte: React.FC<{ x: number; o: number }> = ({ x, o }) => {
  const w = 220;
  const pw = w * (1 - 0.8 * o);
  return (
    <g>
      <rect x={x - 16} y={880} width={w + 32} height={696} fill="#2A2026" />
      <rect x={x} y={896} width={w} height={664} fill={o > 0.05 ? "#0F0C14" : "#6E4A36"} />
      <path d={`M ${x} 896 L ${x + pw} ${896 - 30 * o} L ${x + pw} ${1560 + 30 * o} L ${x} 1560 Z`} fill="#7E5640" />
      <circle cx={x + pw - 26} cy={1250} r={13} fill="#E0B860" />
    </g>
  );
};

export const PortePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const claque = mot(p, "s05", 6);
  const ah = p.s.s05b ?? claque + 30;
  const ris = p.s.s05c ?? ah + 40;
  const o = f < claque ? 1 : interpolate(f, [claque, claque + 4], [1, 0], clamp);
  const xRemy = interpolate(f, [0, 34], [180, 470], clamp);
  const marche = f < 34;
  const saut = interpolate(f - ah, [0, 5, 12], [0, 1, 0], clamp);
  const rire = f >= ris ? Math.abs(Math.sin((f - ris) / 3)) * 14 : 0;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.04} shake={f >= claque && f < claque + 10 ? 22 : 0}>
        <Salon />
        <Svg>
          <Porte x={40} o={o} />
          <Stickman x={xRemy} y={1560 - saut * 70} scale={1.1} {...REMY}
            facing={f >= ah ? -1 : 1} blink={blinkAt(f, 3)}
            pose={marche ? walkPose(f) : f >= ah ? POSES.surpris : withLean(POSES.debout, breathe(f))}
            expr={exprAt(f, [[0, ECRAN], [ah, "choc"], [ris, "inquiet"]])} />
          <Fantome v={1} x={850} y={1560 - rire} scale={1.1} facing={-1} blink={blinkAt(f, 1)}
            pose={f >= ris ? P.rit : withLean(POSES.debout, breathe(f))}
            expr={exprAt(f, [[0, "sournois"], [ris, "joie"]])} />
          <Onde f={f - claque} x={150} y={1200} color="#F2ECDF" max={260} />
        </Svg>
      </Camera>
      {f >= ris && (
        <div style={{ position: "absolute", left: 830, top: 560, transform: "translate(-50%, 0) rotate(8deg)", fontFamily: FONT, fontWeight: 900,
          fontSize: 92, color: C.cyan, textShadow: `0 0 24px ${C.cyan}`, opacity: interpolate(f - ris, [0, 6], [0, 1], clamp) }}>
          HA HA HA
        </div>
      )}
      <Sfx at={claque} name="impact" volume={0.7} />
    </AbsoluteFill>
  );
};

// ——— s06 — dans la rue, plus de regards ———

export const RuePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const libre = mot(p, "s06", 9);
  const passants = [
    { x0: 980, v: -9, outfit: "costume" as Outfit, seed: 1, tel: true, y: 1620, s: 1.0 },
    { x0: 1500, v: -10, outfit: "sweatVert" as Outfit, seed: 2, tel: true, y: 1640, s: 1.05 },
    { x0: 2050, v: -9.5, outfit: "pull" as Outfit, seed: 3, tel: false, y: 1620, s: 1.0, cheveux: AMIE.cheveux },
    { x0: 2700, v: -11, outfit: "chemise" as Outfit, seed: 4, tel: true, y: 1640, s: 1.0 },
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Rue moment="jour" floorY={1620} decalage={f * 7} />
        <Svg>
          {passants.slice(0, 2).map((x) => (
            <Passant key={x.seed} f={f} x0={x.x0} v={x.v} y={x.y} scale={x.s} seed={x.seed} outfit={x.outfit} tel={x.tel} />
          ))}
          <Fantome v={1} x={470} y={1630} scale={1.15} blink={blinkAt(f)}
            pose={f >= libre - 4 ? P.libre : walkPose(f)} expr={exprAt(f, [[0, "joie"], [libre, RAVI]])} />
          {passants.slice(2).map((x) => (
            <Passant key={x.seed} f={f} x0={x.x0} v={x.v} y={x.y} scale={x.s} seed={x.seed} outfit={x.outfit} tel={x.tel} cheveux={x.cheveux} />
          ))}
        </Svg>
      </Camera>
      <Tampon f={f - libre} text="LIBRE." color={C.cyan} size={130} y={700} angle={-7} />
      <Sfx at={libre} name="claque" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— Canapé net au premier plan (s07b, s14) ———

const Canape: React.FC<{ couleur?: string; dossier?: boolean; assise?: boolean }> = ({ couleur = "#7A4A3E", dossier = true, assise = true }) => (
  <g>
    {dossier && <rect x={110} y={1080} width={860} height={280} rx={46} fill={couleur} />}
    {assise && (
      <>
        <rect x={80} y={1330} width={920} height={150} rx={30} fill={couleur} style={{ filter: "brightness(1.15)" }} />
        <rect x={50} y={1200} width={130} height={290} rx={44} fill={couleur} style={{ filter: "brightness(0.9)" }} />
        <rect x={900} y={1200} width={130} height={290} rx={44} fill={couleur} style={{ filter: "brightness(0.9)" }} />
        <rect x={120} y={1480} width={30} height={80} fill="#2A2026" />
        <rect x={930} y={1480} width={30} height={80} fill="#2A2026" />
      </>
    )}
  </g>
);

// Horloge murale aux aiguilles qui tournent vite.
const Horloge: React.FC<{ x: number; y: number; h: number }> = ({ x, y, h }) => {
  const am = (h % 1) * 360;
  const ah = (h / 12) * 360;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={110} fill="#F2ECDF" stroke="#2A2026" strokeWidth={14} />
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={i} x1={0} y1={-88} x2={0} y2={-74} stroke="#2A2026" strokeWidth={6} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-52} stroke="#15131A" strokeWidth={12} strokeLinecap="round" transform={`rotate(${ah})`} />
      <line x1={0} y1={0} x2={0} y2={-80} stroke="#15131A" strokeWidth={7} strokeLinecap="round" transform={`rotate(${am})`} />
      <circle r={9} fill="#15131A" />
    </g>
  );
};

// ——— s07b — invisible des journées entières ———

export const CanapePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const h = interpolate(f, [0, d], [8, 23], clamp);
  const nuit = h > 19;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.06} to={1.0} origin="50% 60%">
        <Salon nuit={nuit} />
        <Svg>
          <Horloge x={780} y={700} h={h} />
          <Canape couleur={nuit ? "#4A4260" : "#7A4A3E"} />
          <Fantome v={1} x={470} y={1470} scale={1.1} blink={0} pose={withLean(P.affale, breathe(f, 0.6))}
            expr={{ eyes: "arc", browY: -0.04, mouth: "sourire" }} />
        </Svg>
      </Camera>
      <Assombrir a={nuit ? 0.15 : 0} />
    </AbsoluteFill>
  );
};

// ——— s08 — « Vous êtes le nouveau stagiaire ? » ———

const Tasse: React.FC = () => (
  <g>
    <rect x={-22} y={-58} width={46} height={56} rx={8} fill="#F2ECDF" />
    <path d="M 24 -46 q 20 4 0 28" stroke="#F2ECDF" strokeWidth={7} fill="none" />
  </g>
);

export const Stagiaire: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const reapparais = mot(p, "s08", 3);
  const sourit = mot(p, "s08", 9);
  const stagiaire = mot(p, "s08b", 5);
  const v = visAt(f, [[0, 1], [reapparais, 0]]);
  const parleD = f >= (p.s.s08b ?? 999) && f < stagiaire + 18;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.08} origin="50% 55%">
        <Bureau />
        <Svg>
          <Fantome v={v} opacity={scintille(f, v)} x={320} y={1560} scale={1.1} blink={blinkAt(f)} held={<Tasse />}
            pose={withLean(POSES.tientTasse, breathe(f))}
            expr={exprAt(f, [[0, "neutre"], [reapparais + 10, RAVI], [stagiaire, "choc"]])} />
          <Stickman x={790} y={1560} scale={1.08} facing={-1} {...DENISE} blink={blinkAt(f, 2)}
            pose={withLean(POSES.debout, breathe(f, 0.8))}
            expr={parleD ? parle(f, RAVI) : f >= sourit ? RAVI : PASSANT} />
        </Svg>
      </Camera>
      <Tampon f={f - stagiaire} text="STAGIAIRE ?" color={C.jaune} size={110} y={660} angle={-6} />
      <Sfx at={reapparais} name="whoosh" volume={0.45} />
      <Sfx at={stagiaire} name="erreur" volume={0.45} />
    </AbsoluteFill>
  );
};

// ——— s09 — trois assiettes ———

const Assiette: React.FC<{ x: number; y: number; k: number; vide?: boolean; f?: number }> = ({ x, y, k, vide, f = 0 }) =>
  vide ? (
    <ellipse cx={x} cy={y} rx={64} ry={20} fill="none" stroke={C.cyan} strokeWidth={6} strokeDasharray="14 10"
      opacity={k * (0.6 + 0.4 * Math.sin(f / 4))} style={{ filter: `drop-shadow(0 0 10px ${C.cyan})` }} />
  ) : (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <ellipse rx={64} ry={20} fill="#F2ECDF" />
      <ellipse rx={40} ry={11} fill="#DCD3C2" />
    </g>
  );

export const TablePlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const trois = mot(p, "s09", 7);
  const tienne = p.s.s09b ?? trois + 30;
  const pop = (i: number) => spring({ frame: f - (trois + i * 4), fps: FPS, config: { damping: 11, stiffness: 240 } });
  const assiettes = [380, 540, 700];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.07} origin="60% 62%">
        <Salon />
        <Svg>
          <Stickman x={190} y={1560} scale={1.05} {...MERE} blink={blinkAt(f, 4)} pose={withLean(POSES.debout, breathe(f))}
            expr={RAVI} />
          <Stickman x={900} y={1560} scale={1.08} facing={-1} blink={blinkAt(f)} pose={withLean(POSES.debout, breathe(f, 0.6))}
            expr={exprAt(f, [[0, "neutre"], [trois, "inquiet"], [tienne, TRISTE]])} />
          {/* table */}
          <path d="M 300 1250 L 980 1250 L 1010 1300 L 270 1300 Z" fill="#8E6A4E" />
          <rect x={270} y={1300} width={740} height={26} fill="#6E4E38" />
          <rect x={300} y={1326} width={24} height={234} fill="#5A3E2C" />
          <rect x={956} y={1326} width={24} height={234} fill="#5A3E2C" />
          {assiettes.map((x) => <Assiette key={x} x={x} y={1272} k={1} />)}
          {assiettes.map((x, i) => {
            const k = pop(i);
            return f >= trois + i * 4 ? (
              <text key={`n${x}`} x={x} y={1200 - 30 * k} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={80} fill={C.jaune}
                opacity={Math.min(1, k)} style={{ filter: "drop-shadow(0 4px 0 rgba(0,0,0,0.5))" }}>{i + 1}</text>
            ) : null;
          })}
          <Assiette x={862} y={1272} k={interpolate(f, [tienne, tienne + 8], [0, 1], clamp)} vide f={f} />
        </Svg>
      </Camera>
      {[0, 1, 2].map((i) => <Sfx key={i} at={trois + i * 4} name="ding" volume={0.3} />)}
    </AbsoluteFill>
  );
};

// ——— s10 — ton anniversaire, zéro message ———

export const Telephone: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const passe = mot(p, "s10", 2);
  const zero = mot(p, "s10", 3);
  const tel = spring({ frame: f, fps: FPS, config: { damping: 16 } });
  const heure = f >= passe + 6 ? "00:00" : "23:59";
  return (
    <AbsoluteFill>
      <FondNuit />
      <div style={{
        position: "absolute", left: 190, top: 500 + (1 - tel) * 900, width: 700, height: 860, borderRadius: 70, background: "#0F1220",
        border: "10px solid #2A2F40", boxShadow: "0 40px 80px rgba(0,0,0,0.6)", overflow: "hidden", fontFamily: FONT, textAlign: "center",
      }}>
        <div style={{ color: "#AEB6C8", fontWeight: 800, fontSize: 40, marginTop: 70 }}>Aujourd’hui : ton anniversaire</div>
        <div style={{ color: "white", fontWeight: 900, fontSize: 190, lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>{heure}</div>
        <div style={{
          margin: "60px 50px 0", background: "#1C2133", borderRadius: 28, padding: "34px 30px", display: "flex", justifyContent: "space-between",
          alignItems: "center",
        }}>
          <span style={{ color: "#AEB6C8", fontWeight: 800, fontSize: 44 }}>Messages</span>
          <span style={{ color: f >= zero ? C.moins : "white", fontWeight: 900, fontSize: 70 }}>0</span>
        </div>
      </div>
      <Tampon f={f - zero} text="0 MESSAGE" color={C.moins} size={110} y={1180} angle={-7} />
      <Sfx at={zero} name="erreur" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— s11 — il t'efface de la tête des autres ———

const Bulle: React.FC<{ x: number; y: number; a: number; f: number; seed: number }> = ({ x, y, a, f, seed }) => (
  <g>
    <ellipse cx={x} cy={y} rx={130} ry={110} fill="#F2ECDF" opacity={0.95} />
    <circle cx={x - 40} cy={y + 150} r={20} fill="#F2ECDF" opacity={0.95} />
    <circle cx={x - 60} cy={y + 190} r={11} fill="#F2ECDF" opacity={0.95} />
    <g opacity={a}>
      <Stickman x={x} y={y + 95} scale={0.26} pose={POSES.debout} expr={RAVI} blink={0} shadow={false}
        rims={[{ dx: -10, dy: -8, color: C.liserePeche }]} />
    </g>
    {a < 1 && a > 0 && Array.from({ length: 10 }).map((_, i) => {
      const t = 1 - a;
      return <circle key={i} cx={x + (random(`px${seed}${i}`) - 0.5) * 160 * (0.5 + t)} cy={y - t * 120 * random(`py${seed}${i}`)} r={6}
        fill={C.cyan} opacity={a} />;
    })}
  </g>
);

export const Cerveau: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const efface = mot(p, "s11", 2);
  const il = mot(p, "s11", 7);
  const autres = mot(p, "s11", 13);
  const v = visAt(f, [[0, 0], [efface, 1]]);
  const amis = [
    { x: 210, perso: REMY, seed: 1, t: mot(p, "s11", 8) },
    { x: 540, perso: AMIE, seed: 2, t: mot(p, "s11", 11) },
    { x: 870, perso: MERE, seed: 3, t: autres },
  ];
  return (
    <AbsoluteFill>
      <FondNuit />
      <Svg>
        {f < il ? (
          <Fantome v={v} opacity={scintille(f, v)} x={540} y={1330} scale={1.0} blink={blinkAt(f)} pose={withLean(POSES.debout, breathe(f))}
            expr={exprAt(f, [[0, "neutre"], [efface, "inquiet"]])} />
        ) : (
          <g>
            {amis.map((a) => (
              <g key={a.seed}>
                <Bulle x={a.x} y={700} a={interpolate(f, [a.t, a.t + 14], [1, 0], clamp)} f={f} seed={a.seed} />
                <Stickman x={a.x} y={1330} scale={0.62} {...a.perso} pose={withLean(POSES.debout, breathe(f + a.seed * 20))} blink={blinkAt(f, a.seed)}
                  expr={f >= a.t + 10 ? ECRAN : RAVI} facing={a.x > 540 ? -1 : 1} />
              </g>
            ))}
          </g>
        )}
      </Svg>
      <Sfx at={efface} name="whoosh" volume={0.45} />
      {amis.map((a) => <Sfx key={a.seed} at={a.t} name="rembobine" volume={0.18} />)}
    </AbsoluteFill>
  );
};

// ——— s13 — tu cries ton prénom, personne ne se retourne ———

export const Cri: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const cries = mot(p, "s13b", 1);
  const personne = p.s.s13c ?? cries + 50;
  const effort = f < (p.s.s13b ?? 60);
  const v = effort ? 0.25 + 0.25 * Math.abs(Math.sin(f / 2.5)) * (random(`fl${Math.floor(f / 3)}`) > 0.4 ? 1 : 0) : 0;
  const passants = [
    { x0: -80, v: 7, outfit: "costume" as Outfit, seed: 5, tel: true, y: 1560, s: 0.78 },
    { x0: 1180, v: -8, outfit: "sweatVert" as Outfit, seed: 6, tel: true, y: 1565, s: 0.78 },
    { x0: -600, v: 8.5, outfit: "chemise" as Outfit, seed: 7, tel: false, y: 1560, s: 0.78 },
    { x0: 1800, v: -9, outfit: "pull" as Outfit, seed: 8, tel: true, y: 1565, s: 0.78, cheveux: AMIE.cheveux },
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.12} to={1.0} origin="50% 60%" shake={f >= cries && f < cries + 24 ? 10 : 0}>
        <Rue moment="soir" floorY={1560} />
        <Svg>
          {passants.map((x) => (
            <Passant key={x.seed} f={f} x0={x.x0} v={x.v} y={x.y} scale={x.s} seed={x.seed} outfit={x.outfit} tel={x.tel} cheveux={x.cheveux} />
          ))}
          <Fantome v={v} x={540} y={1700} scale={1.25} blink={blinkAt(f)} rims={[{ dx: -11, dy: -8, color: "#F0A07A" }]}
            pose={withLean(f >= cries ? P.crie : P.force, f >= cries ? 0 : Math.sin(f * 1.7) * 2)}
            expr={exprAt(f, [[0, "concentre"], [cries, CRI], [personne + 6, TRISTE]])} />
          {[0, 8, 16].map((k) => <Onde key={k} f={f - cries - k} x={600} y={900} color="#F2ECDF" max={320} />)}
        </Svg>
      </Camera>
      <Sfx at={cries} name="impact" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s14 — ton meilleur ami et la vieille photo ———

const PetitePhoto: React.FC = () => (
  <g transform="rotate(-8)">
    <rect x={-10} y={-120} width={110} height={130} rx={4} fill="#F2ECDF" />
    <rect x={0} y={-112} width={90} height={96} fill="#D9705A" />
    <rect x={0} y={-50} width={90} height={34} fill="#E3B27E" />
  </g>
);

export const PhotoFin: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const longtemps = mot(p, "s14", 11);
  const sur = p.s.s14b ?? d - 80;
  const trois = mot(p, "s14b", 8);
  if (f >= sur) {
    const z = 1.08 - ease(f, sur, d, 0, 0.08);
    return (
      <AbsoluteFill>
        <Table />
        <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "52% 44%" }}>
          <Svg>
            <g transform="translate(540 850) rotate(-3) scale(0.95)">
              <Photo f={f} heros={0} />
            </g>
          </Svg>
        </AbsoluteFill>
        <Assombrir a={0.08} />
        <Tampon f={f - trois} text="3 ?" color={C.cyan} size={140} x={760} y={640} angle={-8} />
        <Sfx at={trois} name="claque" volume={0.35} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <Camera f={f} d={sur} from={1} to={1.12} origin="40% 55%">
        <Salon nuit />
        <Svg>
          <Canape couleur="#4A4260" assise={false} />
          <Fantome v={1} x={800} y={1560} scale={1.1} facing={-1} blink={blinkAt(f, 1)} pose={withLean({ ...POSES.debout, head: 14 }, breathe(f))}
            expr={TRISTE} />
          <Canape couleur="#4A4260" dossier={false} />
          <Stickman x={360} y={1470} scale={1.1} {...REMY} blink={blinkAt(f, 3)} pose={withLean(P.assisPhoto, breathe(f, 0.5))} held={<PetitePhoto />}
            expr={exprAt(f, [[0, ECRAN], [longtemps, SONGEUR]])} />
        </Svg>
      </Camera>
      <Assombrir a={0.1} />
    </AbsoluteFill>
  );
};
