import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring } from "remotion";
import { Restaurant } from "../../decor/Restaurant";
import { Rue } from "../../decor/Rue";
import { SalleDeBain } from "../../decor/SalleDeBain";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import { type Expression } from "../../rig/Face";
import { type Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type Cheveux, type Outfit, type Rim } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { Camera, Confettis, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, ease, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène (frames depuis le début du plan).
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]> };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ressort = (f: number, stiffness = 200, damping = 12) => (f < 0 ? 0 : spring({ frame: f, fps: FPS, config: { damping, stiffness } }));

// ——— Le compteur de vie ———

export const VERT = "#43D17E";
export const ROUGE = "#FF4D4D";

// Couleur selon le temps restant : des décennies, des années, des mois ou moins.
export const teinte = (ans: number) => (ans >= 30 ? VERT : ans >= 1 ? C.jaune : ROUGE);

// Zoom sur la pastille à l'ouverture et à la fin (même image : la vidéo boucle).
const ZOOM = 2.9;

export const chrono = (sec: number) => `00:00:${String(Math.max(0, Math.floor(sec))).padStart(2, "0")}`;

// Chiffres qui défilent au hasard (le compteur « cherche »), changent toutes les 2 frames.
export const brouille = (f: number, graine: string, modele = "00:00:00") =>
  modele.replace(/\d/g, (_, i: number) =>
    String(Math.floor(random(`${graine}${Math.floor(f / 2)}-${i}`) * (modele[i - 1] === ":" ? 6 : 10))));

// Compte à rebours de l'homme du passage piéton : 11 s en temps réel, puis accéléré jusqu'à 0 au passage du camion.
export const reste = (f: number, camion: number) => interpolate(f, [0, 90, camion], [11.99, 8.99, 0], clamp);

// Pastille lumineuse au-dessus d'une tête (k = apparition 0..1).
const Compteur: React.FC<{ x: number; y: number; text: string; color: string; s?: number; k?: number; o?: number }> = ({
  x, y, text, color, s = 1, k = 1, o = 1,
}) => {
  if (k <= 0.01) return null;
  const fs = 54;
  const w = text.length * fs * 0.6 + 60;
  const h = fs * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`} opacity={o * Math.min(1, k * 1.6)}>
      <rect x={-w / 2 - 14} y={-h / 2 - 14} width={w + 28} height={h + 28} rx={(h + 28) / 2} fill={color} opacity={0.28} style={{ filter: "blur(16px)" }} />
      <path d={`M -18 ${h / 2 - 3} L 18 ${h / 2 - 3} L 0 ${h / 2 + 22} Z`} fill={color} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="#0D0D12" stroke={color} strokeWidth={6} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={fs} fill={color} letterSpacing={2}
        style={{ fontVariantNumeric: "tabular-nums" }}>{text}</text>
    </g>
  );
};

// Place d'un personnage, et point juste au-dessus de sa tête.
type Place = { x: number; y: number; scale: number; facing?: 1 | -1; pose: Pose };
const audessus = (p: Place, marge = 80) => {
  const h = jointWorld(p, "head");
  return { x: h.x, y: h.y - (95 + marge) * p.scale };
};

// ——— Poses et expressions ———

const P = {
  telephone: { ...POSES.debout, head: 18, armFront: [20, 110] },
  tend: { ...POSES.debout, lean: 16, head: 4, armBack: [-40, 20], armFront: [80, 6] },
  tire: { ...POSES.debout, lean: -14, head: -6, armBack: [-30, 20], armFront: [70, 30], legBack: [-14, 4], legFront: [18, 0] },
  renverse: { ...POSES.surpris, lean: -22, head: -12 },
  mainPoitrine: { ...POSES.debout, lean: -4, head: -4, armBack: [-14, 8], armFront: [30, 110] },
  assisTable: { ...POSES.assis, lean: 4, head: 6, armBack: [40, 50], armFront: [58, 34] },
  assisRit: { ...POSES.assis, lean: -10, head: -14, armBack: [40, 50], armFront: [62, 40] },
  assisBanc: { ...POSES.assis, lean: 0, head: 4, armBack: [20, 40], armFront: [30, 50] },
  front: { ...POSES.debout, lean: 2, head: -4, armBack: [-14, 8], armFront: [160, 60] },
  brosse: { ...POSES.debout, head: -2, armFront: [80, 137] },
  regarde: { ...POSES.debout, head: -10 },
  baguette: { ...POSES.debout, armFront: [30, 70] },
} satisfies Record<string, Pose>;

const marcheAvec = (f: number, haut: Pose, speed = 0.3): Pose => {
  const w = walkPose(f, speed);
  return { ...w, lean: haut.lean, head: haut.head, armBack: haut.armBack, armFront: haut.armFront };
};

const ECRAN: Expression = { eyes: "demi", lid: 0.45, browY: 0.02, browTilt: 0, mouth: "trait", look: { x: 0.6, y: 0.9 } };
const STUPEUR: Expression = { eyes: "rond", browY: -0.14, browTilt: -10, mouth: "ovale", look: { x: 0, y: 0 } };
const LEVE: Expression = { eyes: "rond", browY: -0.1, browTilt: -6, mouth: "trait", look: { x: 0.3, y: -1 } };
const GAUCHE: Expression = { eyes: "rond", browY: -0.1, browTilt: -8, mouth: "ovale", look: { x: -1, y: -0.4 } };
const DROITE: Expression = { eyes: "rond", browY: -0.1, browTilt: -8, mouth: "ovale", look: { x: 1, y: -0.4 } };
const RIT: Expression = { eyes: "arc", browY: -0.08, browTilt: -6, mouth: "ovale" };
const RAVI: Expression = { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "sourire" };
const OUVRE: Expression = { eyes: "rond", browY: -0.06, browTilt: -20, mouth: "ovale", look: { x: 0.6, y: -0.2 } };
const RAVALE: Expression = { eyes: "demi", lid: 0.45, eyeTilt: -8, browY: 0, browTilt: -22, mouth: "grimace" };
const FIXE: Expression = { eyes: "rond", browY: -0.04, browTilt: -4, mouth: "trait", look: { x: 0.7, y: -1 } };
const DEMANDE: Expression = { eyes: "rond", browY: -0.08, browTilt: -18, mouth: "trait", look: { x: 0.8, y: -0.2 } };
const TRISTE: Expression = { eyes: "demi", lid: 0.5, eyeTilt: -10, browY: 0, browTilt: -20, mouth: "grimace" };

const parle = (f: number, e: Expression, k = 4): Expression => ({ ...e, mouth: Math.floor(f / k) % 2 ? "o" : "trait" });
const rire = (f: number): Expression => ({ ...RIT, mouth: Math.floor(f / 5) % 2 ? "ovale" : "sourire" });

// ——— Personnages ———

type Look = { outfit: Outfit; cheveux?: Cheveux; barrette?: boolean };
const HEROS: Look = { outfit: "sweat" };
const PIETON: Look = { outfit: "sweatVert" };
const BOULANGERE: Look = { outfit: "blouse", cheveux: { couleur: "#4A2E1E", style: "chignon" } };
const PETIT: Look = { outfit: "sweatRouge" };
const PERE: Look = { outfit: "pull" };
const RDV: Look = { outfit: "gilet", cheveux: { couleur: "#3A2418", style: "queue" } };
const SOIR: Rim[] = [{ dx: -11, dy: -8, color: "#F2A877" }];
const FROID: Rim[] = [{ dx: 11, dy: -8, color: C.lisereFroid }];

// ——— Objets ———

const Telephone: React.FC = () => (
  <g transform="rotate(-12)">
    <ellipse cx={0} cy={-40} rx={70} ry={60} fill="#9FD3F5" opacity={0.18} />
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    <rect x={-17} y={-70} width={34} height={64} rx={4} fill="#7FB8E8" opacity={0.85} />
  </g>
);

const Baguette: React.FC = () => (
  <g transform="rotate(-55)">
    <rect x={-20} y={-150} width={40} height={300} rx={20} fill="#D99A4E" />
    {[-90, -30, 30, 90].map((y) => <path key={y} d={`M -12 ${y} L 12 ${y - 24}`} stroke="#F2C88A" strokeWidth={7} strokeLinecap="round" />)}
  </g>
);

const BrosseADents: React.FC = () => (
  <g transform="rotate(-70)">
    <rect x={-8} y={-10} width={16} height={130} rx={8} fill="#24C0B4" />
    <rect x={-10} y={-44} width={20} height={36} rx={5} fill="#F4F4F8" />
  </g>
);

const Chaise: React.FC<{ x: number; seat: number; floor?: number; facing?: 1 | -1; c?: string }> = ({ x, seat, floor = 1560, facing = 1, c = "#5E3E30" }) => {
  const dos = x - facing * 64;
  return (
    <g>
      <rect x={dos - 11} y={seat - 210} width={22} height={floor - seat + 210} rx={7} fill={c} />
      <rect x={x - 70} y={seat} width={140} height={22} rx={7} fill={c} />
      <rect x={x + facing * 52 - 9} y={seat} width={18} height={floor - seat} fill={c} />
    </g>
  );
};

const Table: React.FC<{ x0: number; x1: number; top: number; floor?: number }> = ({ x0, x1, top, floor = 1560 }) => (
  <g>
    <rect x={x0 + 20} y={top + 20} width={20} height={floor - top - 20} fill="#4A3426" />
    <rect x={x1 - 40} y={top + 20} width={20} height={floor - top - 20} fill="#4A3426" />
    <rect x={x0} y={top} width={x1 - x0} height={26} rx={6} fill="#7A5A44" />
    <rect x={x0} y={top + 20} width={x1 - x0} height={10} fill="rgba(0,0,0,0.25)" />
  </g>
);

// Camion qui passe au ras de la caméra (premier plan, flou de bougé).
const Camion: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} 0)`} style={{ filter: "blur(6px)" }}>
    <rect x={0} y={700} width={1800} height={980} rx={26} fill="#3A3E4C" />
    <rect x={40} y={760} width={1720} height={60} fill="#4E5262" />
    <rect x={-460} y={880} width={480} height={800} rx={50} fill="#B8322E" />
    <rect x={-430} y={930} width={230} height={290} rx={20} fill="#9FD3F5" opacity={0.55} />
    <circle cx={-430} cy={1470} r={60} fill="#FFF3C0" />
    <circle cx={-430} cy={1470} r={150} fill="#FFF3C0" opacity={0.35} style={{ filter: "blur(20px)" }} />
    {[-250, 420, 1350].map((cx) => <circle key={cx} cx={cx} cy={1690} r={130} fill="#121218" />)}
    {[820, 1080, 1340, 1560].map((y) => <rect key={y} x={1900} y={y} width={900} height={14} rx={7} fill="#FFFFFF" opacity={0.35} />)}
  </g>
);

// Feu piéton (bonhomme rouge).
const FeuPieton: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 10} y={900} width={20} height={660} fill="#23232C" />
    <rect x={x - 46} y={820} width={92} height={150} rx={14} fill="#1A1A22" />
    <circle cx={x} cy={866} r={13} fill={ROUGE} />
    <rect x={x - 11} y={880} width={22} height={44} rx={8} fill={ROUGE} />
    <circle cx={x} cy={880} r={40} fill={ROUGE} opacity={0.25} style={{ filter: "blur(8px)" }} />
  </g>
);

// Le chat (assis, de face), pieds en (0, 0).
const Chat: React.FC<{ f: number }> = ({ f }) => {
  const queue = Math.sin(f / 9) * 18;
  const forme = (c: string, yeux: boolean) => (
    <g>
      <path d={`M 80 -20 C 200 -10 ${210 + queue} -120 ${150 + queue} -220`} stroke={c} strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M -115 0 C -135 -150 -75 -255 0 -255 C 75 -255 135 -150 115 0 Z" fill={c} />
      <circle cx={0} cy={-305} r={100} fill={c} />
      <path d="M -92 -350 L -78 -452 L -20 -392 Z" fill={c} />
      <path d="M 92 -350 L 78 -452 L 20 -392 Z" fill={c} />
      {yeux && (
        <g>
          {[-40, 40].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={-310} rx={26} ry={13} fill={C.visage} />
              <ellipse cx={x + 3} cy={-310} rx={5} ry={12} fill={C.silhouette} />
            </g>
          ))}
          <path d="M -10 -278 L 10 -278 L 0 -266 Z" fill="#E89AA0" />
          {[-1, 1].map((s) => (
            <g key={s} stroke={C.visage} strokeWidth={4} strokeLinecap="round" opacity={0.8}>
              <line x1={s * 30} y1={-268} x2={s * 120} y2={-280} />
              <line x1={s * 30} y1={-260} x2={s * 118} y2={-252} />
            </g>
          ))}
        </g>
      )}
    </g>
  );
  return (
    <g>
      <ellipse cx={0} cy={4} rx={140} ry={18} fill="#000" opacity={0.3} />
      <g transform="translate(-11 -8)">{forme(C.liserePeche, false)}</g>
      {forme(C.silhouette, true)}
    </g>
  );
};

const Coeur: React.FC<{ x: number; y: number; s: number; o: number }> = ({ x, y, s, o }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o}
    d="M 0 30 C -24 12 -38 -2 -30 -19 C -22 -34 -6 -30 0 -17 C 6 -30 22 -34 30 -19 C 38 -2 24 12 0 30 Z" fill="#FF6B8A" />
);

// ——— s01 → s02c — le passage piéton ———

export const Passage: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const b = p.s.s02;
  const c = p.s.s02b;
  const dd = p.s.s02c;
  const camion = mot(p, "s02b", 6);
  const cm = mot(p, "s02b", 10);
  const saute = mot(p, "s02c", 6);
  const r = reste(f, camion);
  const zero = f >= camion;
  const texte = chrono(r);
  const bips: number[] = [];
  for (let i = 1; i < camion; i++) if (Math.floor(reste(i, camion)) !== Math.floor(reste(i - 1, camion))) bips.push(i);
  const sons = (
    <>
      {bips.map((a) => <Sfx key={a} at={a} name="bip" volume={0.22} />)}
    </>
  );

  if (f < b) {
    // très gros plan sur le compteur, puis recul : il flotte au-dessus d'un inconnu
    const man: Place = { x: 505, y: 1560, scale: 1.1, pose: withLean(P.telephone, breathe(f, 0.6)) };
    const cpt = audessus({ ...man, pose: P.telephone });
    const z = interpolate(f, [0, 24, 78], [ZOOM, ZOOM, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${cpt.x}px ${cpt.y}px` }}>
          <Rue moment="jour" />
          <Svg>
            <FeuPieton x={930} />
            <Stickman {...man} {...PIETON} held={<Telephone />} expr={ECRAN} blink={blinkAt(f, 2)} />
            <Compteur x={cpt.x} y={cpt.y} text={texte} color={ROUGE} />
          </Svg>
        </AbsoluteFill>
        {sons}
      </AbsoluteFill>
    );
  }
  if (f < c) {
    // il avance vers la chaussée sans lever les yeux ; toi, tu le vois
    const g = f - b;
    const mx = interpolate(g, [0, c - b], [505, 700], clamp);
    const man: Place = { x: mx, y: 1560, scale: 1, pose: marcheAvec(g, P.telephone) };
    const heros: Place = { x: 170, y: 1560, scale: 1, pose: withLean(poseAt(g, FPS, [[0, POSES.debout], [14, POSES.surpris]]), breathe(f)) };
    const cpt = audessus(man);
    return (
      <AbsoluteFill>
        <Camera f={g} d={c - b} from={1} to={1.05} origin="60% 60%">
          <Rue moment="jour" />
          <Svg>
            <FeuPieton x={930} />
            <Stickman {...heros} {...HEROS} expr={exprAt(g, [[0, "neutre"], [14, "choc"]])} blink={blinkAt(f, 1)} />
            <Stickman {...man} {...PIETON} held={<Telephone />} expr={ECRAN} blink={blinkAt(f, 2)} />
            <Compteur x={cpt.x} y={cpt.y} text={texte} color={ROUGE} s={0.85} />
          </Svg>
        </Camera>
        {sons}
      </AbsoluteFill>
    );
  }
  if (f < dd) {
    // tu l'attrapes par la capuche ; le camion passe au ras
    const g = f - c;
    const grab = mot(p, "s02b", 1) - c + 3;
    const mx = interpolate(g, [0, grab, grab + 10], [700, 725, 610], clamp);
    const hx = interpolate(g, [0, grab - 2, grab + 10], [170, 725 - 250, 610 - 250], { ...clamp, easing: Easing.out(Easing.quad) });
    const man: Place = {
      x: mx, y: 1560, scale: 1,
      pose: g < grab ? marcheAvec(f, P.telephone) : poseAt(g, FPS, [[0, P.telephone], [grab, P.renverse]], 220),
    };
    const heros: Place = { x: hx, y: 1560, scale: 1, pose: poseAt(g, FPS, [[0, POSES.debout], [0, P.tend], [grab + 2, P.tire]], 260) };
    const cpt = audessus(man);
    const tc = f - camion;
    const passe = tc >= 0 && tc <= 16;
    return (
      <AbsoluteFill>
        <Camera f={g} d={dd - c} from={1.04} to={1.1} origin="55% 60%" shake={passe ? 26 : 0}>
          <Rue moment="jour" />
          <Svg>
            <FeuPieton x={930} />
            <Stickman {...heros} {...HEROS} expr={exprAt(g, [[0, "choc"], [grab, "concentre"], [camion - c + 10, STUPEUR]])} blink={0} />
            <Stickman {...man} {...PIETON} held={g < grab + 4 ? <Telephone /> : undefined}
              expr={exprAt(g, [[0, ECRAN], [grab, "choc"], [camion - c + 6, STUPEUR]])} blink={0} />
            <Compteur x={cpt.x} y={cpt.y} text={texte} color={ROUGE} s={0.85} o={zero ? (Math.floor(tc / 5) % 2 ? 0.35 : 1) : 1} />
            {passe && <Camion x={interpolate(tc, [0, 16], [1500, -2600])} />}
          </Svg>
        </Camera>
        <Tampon f={f - cm} text="À 1 CM !" color={C.jaune} size={96} y={620} angle={-6} />
        {sons}
        <Sfx at={camion - 6} name="whoosh" volume={0.8} />
        <Sfx at={camion + 2} name="impact" volume={0.25} />
        <Sfx at={cm} name="claque" volume={0.3} />
      </AbsoluteFill>
    );
  }
  // gros plan : le compteur, bloqué à zéro, cherche… puis saute à 41 ans
  const g = f - dd;
  const man: Place = { x: 560, y: 2120, scale: 2, pose: withLean(P.mainPoitrine, breathe(f, 0.8)) };
  const cpt = audessus({ ...man, pose: P.mainPoitrine }, 70);
  const fin = saute + 9;
  const k = f < fin ? 1 : 0.6 + 0.4 * ressort(f - fin, 260, 10);
  const texte2 = f < saute ? "00:00:00" : f < fin ? brouille(f, "saut", "00:00:00") : "41 ANS";
  const couleur = f < fin ? ROUGE : VERT;
  const clign = f < saute && Math.floor(g / 6) % 2 === 1;
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - dd} from={1} to={1.06} origin="50% 45%">
        <Rue moment="jour" blur={22} />
        <Svg>
          <Stickman {...man} {...PIETON} shadow={false} expr={exprAt(f, [[0, STUPEUR], [fin + 10, { ...RAVI, mouth: "ovale" }]])} blink={blinkAt(f, 3)} />
          <Compteur x={cpt.x} y={cpt.y} text={texte2} color={couleur} s={1.35} k={k} o={clign ? 0.35 : 1} />
          <Onde f={f - fin} x={cpt.x} y={cpt.y} color={VERT} max={320} />
        </Svg>
      </Camera>
      <Sfx at={saute} name="rembobine" volume={0.35} />
      <Sfx at={fin} name="ding" volume={0.55} />
    </AbsoluteFill>
  );
};

// ——— s03 — tu vois combien de temps il reste à chacun ———

const LOIN: { x: number; y: number; s: number; look: Look; txt: string; c: string }[] = [
  { x: 120, y: 1240, s: 0.5, look: { outfit: "costume" }, txt: "52 ANS", c: VERT },
  { x: 300, y: 1160, s: 0.42, look: { outfit: "gilet", cheveux: { couleur: "#2E2018", style: "carre" } }, txt: "9 ANS", c: C.jaune },
  { x: 960, y: 1250, s: 0.52, look: { outfit: "sweatRouge" }, txt: "3 MOIS", c: ROUGE },
  { x: 800, y: 1150, s: 0.4, look: { outfit: "chemise" }, txt: "71 ANS", c: VERT },
];

export const Pouvoir: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const vois = mot(p, "s03", 4);
  const chacun = mot(p, "s03", 13);
  const heros: Place = { x: 600, y: 2330, scale: 2.5, pose: withLean({ ...POSES.debout, head: -6 }, breathe(f, 0.5)) };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.07} origin="50% 50%">
        <Rue moment="jour" blur={18} />
        <AbsoluteFill style={{ filter: "blur(3px)" }}>
          <Svg>
            {LOIN.map((l, i) => (
              <Stickman key={i} x={l.x} y={l.y} scale={l.s} facing={i % 2 ? -1 : 1} {...l.look} pose={withLean(POSES.debout, breathe(f + i * 9))}
                expr={exprAt(f, [[0, "neutre"]])} blink={blinkAt(f, i)} />
            ))}
          </Svg>
        </AbsoluteFill>
        <Svg>
          <Stickman {...heros} {...HEROS} shadow={false} blink={blinkAt(f, 4)}
            expr={exprAt(f, [[0, "choc"], [vois + 4, GAUCHE], [vois + 22, DROITE], [chacun, STUPEUR]])} />
          {LOIN.map((l, i) => {
            const pl: Place = { x: l.x, y: l.y, scale: l.s, pose: POSES.debout };
            const a = audessus(pl, 90);
            return <Compteur key={i} x={a.x} y={a.y} text={l.txt} color={l.c} s={0.62} k={ressort(f - vois - i * 7, 240, 11)} />;
          })}
        </Svg>
      </Camera>
      {LOIN.map((_, i) => <Sfx key={i} at={vois + i * 7} name="bip" volume={0.3} />)}
    </AbsoluteFill>
  );
};

// ——— s04 — la boulangère, le petit au ballon ———

export const Foule: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const b1 = mot(p, "s04", 2);
  const petit = mot(p, "s04", 4);
  const b2 = mot(p, "s04", 8);
  const pan = ease(f, petit - 10, petit + 10, 100, -100);
  const boul: Place = { x: 380, y: 1560, scale: 1, pose: withLean(P.baguette, breathe(f)) };
  const kid: Place = { x: 790, y: 1560, scale: 0.62, facing: -1, pose: withLean(POSES.debout, breathe(f + 7)) };
  const rebond = Math.abs(Math.sin(f / 7));
  const c1 = audessus(boul);
  const c2 = audessus(kid, 110);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translateX(${pan}px) scale(1.22)`, transformOrigin: "50% 62%" }}>
        <Rue moment="jour" decalage={-pan * 0.3} />
        <Svg>
          <Stickman {...boul} {...BOULANGERE} held={<Baguette />} expr={exprAt(f, [[0, RAVI]])} blink={blinkAt(f, 1)} />
          <Stickman {...kid} {...PETIT} expr={exprAt(f, [[0, RAVI]])} blink={blinkAt(f, 3)} />
          <circle cx={680} cy={1560 - 38 - rebond * 150} r={38} fill="#F2ECDF" />
          <path d={`M 642 ${1560 - 38 - rebond * 150} Q 680 ${1560 - 60 - rebond * 150} 718 ${1560 - 38 - rebond * 150}`} stroke={C.moins} strokeWidth={8} fill="none" />
          <Compteur x={c1.x} y={c1.y} text="32 ANS" color={C.jaune} s={0.9} k={ressort(f - b1, 240, 11)} />
          <Compteur x={c2.x} y={c2.y} text="87 ANS" color={VERT} s={0.9} k={ressort(f - b2, 240, 11)} />
        </Svg>
      </AbsoluteFill>
      <Sfx at={b1} name="bip" volume={0.35} />
      <Sfx at={petit - 10} name="whoosh" volume={0.25} />
      <Sfx at={b2} name="bip" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s04b — ton chat : neuf vies ———

export const ChatPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const cpt = mot(p, "s04b", 3);
  const neuf = mot(p, "s04b", 7);
  const base = { x: 540, y: 1500, s: 1.55 };
  const k = ressort(f - cpt, 240, 11);
  const fin = neuf;
  const texte = f < fin ? brouille(f, "chat", "00 ANS") : "9 VIES";
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.08} origin="50% 55%">
        <Salon blur={22} />
        <Svg>
          <g transform={`translate(${base.x} ${base.y}) scale(${base.s})`}>
            <Chat f={f} />
          </g>
          <Compteur x={base.x} y={base.y - 470 * base.s - 40} text={texte} color={f < fin ? C.jaune : VERT} s={1.15}
            k={f < fin ? k : 0.7 + 0.3 * ressort(f - fin, 260, 9)} />
          {f >= fin && [0, 1, 2].map((i) => {
            const t = f - fin - i * 6;
            if (t < 0) return null;
            return <Coeur key={i} x={base.x + (i - 1) * 190} y={base.y - 820 - t * 3} s={1.6} o={interpolate(t, [0, 30, 45], [1, 1, 0], clamp)} />;
          })}
        </Svg>
      </Camera>
      {[0, 6, 12, 18].map((a) => <Sfx key={a} at={mot(p, "s04b", 4) + a} name="bip" volume={0.18} />)}
      <Sfx at={fin} name="ding" volume={0.5} />
    </AbsoluteFill>
  );
};

// ——— Cartes de question ———

export const Question: React.FC<PlanProps & { id: string; n: number; motIdx: number; lignes: string[]; rouge?: boolean }> = (p) => {
  const { f, id, n, motIdx, lignes, rouge } = p;
  const q = mot(p, id, motIdx);
  const s = ressort(f, 150, 10);
  const couleur = rouge ? ROUGE : C.jaune;
  const y = interpolate(s, [0, 1], [-260, 860]);
  const rot = (1 - s) * -50 + Math.sin(f / 10) * 4;
  const t = ressort(f - q, 220, 13);
  return (
    <AbsoluteFill>
      <FondNuit />
      <div style={{
        position: "absolute", left: 0, width: W, top: 480, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 58,
        color: "#E8E8EE", letterSpacing: 6, opacity: Math.min(1, f / 5),
      }}>QUESTION N°{n}</div>
      <Svg>
        <g transform={`translate(540 ${y}) rotate(${rot})`}>
          <circle r={230} fill={couleur} opacity={0.22} style={{ filter: "blur(30px)" }} />
          <circle r={180} fill={couleur} />
          <circle r={180} fill="none" stroke="#0B0B10" strokeWidth={10} opacity={0.25} />
          <text x={0} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={290} fill="#15131A">?</text>
        </g>
      </Svg>
      <div style={{
        position: "absolute", left: 60, width: W - 120, top: 1110, textAlign: "center", fontFamily: FONT, fontWeight: 900,
        fontSize: lignes.length > 1 ? 84 : 100, lineHeight: 1.08, color: "white", opacity: t,
        transform: `translateY(${(1 - t) * 30}px)`, textShadow: `0 0 30px ${couleur}66`,
      }}>
        {lignes.map((l) => <div key={l}>{l}</div>)}
      </div>
      <Sfx at={0} name="whoosh" volume={0.5} />
      <Sfx at={8} name="claque" volume={0.25} />
      <Sfx at={q} name="ding" volume={0.35} />
    </AbsoluteFill>
  );
};

// ——— s05 — ton père rit à table : quatre mois ———

const SIEGE = 1330;
const H0 = 118 * Math.cos((85 * Math.PI) / 180) + 118;

export const Pere: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const dessus = mot(p, "s05", 9);
  const quatre = mot(p, "s05", 13);
  const heros: Place = { x: 250, y: SIEGE + H0 * 1.05, scale: 1.05, pose: withLean(P.assisTable, breathe(f)) };
  const pere: Place = { x: 830, y: SIEGE + H0 * 1.05, scale: 1.05, facing: -1, pose: withLean(P.assisRit, f < dessus + 10 ? Math.sin(f / 2.5) * 3 : breathe(f)) };
  const cpt = audessus({ ...pere, pose: P.assisRit });
  const k = ressort(f - dessus, 220, 11);
  const texte = f < quatre ? brouille(f, "pere", "00 MOIS") : "4 MOIS";
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.07} origin="60% 55%">
        <Salon blur={16} nuit />
        <Svg>
          <Chaise x={heros.x - 10} seat={SIEGE + 8} facing={1} />
          <Chaise x={pere.x + 10} seat={SIEGE + 8} facing={-1} />
          <Stickman {...heros} {...HEROS} rims={SOIR} blink={blinkAt(f, 2)} expr={exprAt(f, [[0, RAVI], [dessus + 6, "choc"]])} />
          <Stickman {...pere} {...PERE} rims={SOIR} blink={blinkAt(f, 5)} expr={f < dessus + 10 ? rire(f) : RAVI} />
          <Table x0={350} x1={730} top={1330} />
          <ellipse cx={440} cy={1324} rx={70} ry={12} fill="#EDE6D6" />
          <ellipse cx={640} cy={1324} rx={70} ry={12} fill="#EDE6D6" />
          <Compteur x={cpt.x} y={cpt.y} text={texte} color={f < quatre ? C.jaune : ROUGE} s={1}
            k={f < quatre ? k : 0.75 + 0.25 * ressort(f - quatre, 260, 9)} />
        </Svg>
      </Camera>
      {[0, 6, 12].map((a) => <Sfx key={a} at={dessus + a} name="bip" volume={0.2} />)}
      <Sfx at={quatre} name="erreur" volume={0.4} />
    </AbsoluteFill>
  );
};

// ——— s05b — tu ouvres la bouche… et tu la refermes ———

export const Bouche: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ouvre = mot(p, "s05b", 1);
  const ferme = mot(p, "s05b", 7);
  const heros: Place = { x: 380, y: 2330, scale: 2.5, pose: withLean({ ...POSES.debout, head: 6 }, breathe(f, 0.5)) };
  const pere: Place = { x: 900, y: 1300, scale: 0.6, facing: -1, pose: withLean(POSES.debout, Math.sin(f / 2.5) * 3) };
  const cpt = audessus(pere);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.08} origin="40% 50%">
        <Salon blur={28} nuit />
        <AbsoluteFill style={{ filter: "blur(5px)" }}>
          <Svg>
            <Stickman {...pere} {...PERE} rims={SOIR} expr={rire(f)} blink={0} />
          </Svg>
        </AbsoluteFill>
        <Svg>
          <Compteur x={cpt.x} y={cpt.y} text="4 MOIS" color={ROUGE} s={0.6} o={0.85} />
          <Stickman {...heros} {...HEROS} rims={SOIR} shadow={false} blink={blinkAt(f, 1)}
            expr={exprAt(f, [[0, { ...RAVALE, mouth: "trait" }], [ouvre, OUVRE], [ferme + 2, RAVALE]])} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s06 — tous les dimanches, tu viens le voir ———

const Banc: React.FC<{ x0: number; x1: number; seat: number; dossier?: boolean }> = ({ x0, x1, seat, dossier }) =>
  dossier ? (
    <g fill="#6E4A34">
      <rect x={x0} y={seat - 170} width={x1 - x0} height={26} rx={8} />
      <rect x={x0} y={seat - 110} width={x1 - x0} height={26} rx={8} />
      <rect x={x0 + 40} y={seat - 170} width={18} height={170} fill="#4A3426" />
      <rect x={x1 - 58} y={seat - 170} width={18} height={170} fill="#4A3426" />
    </g>
  ) : (
    <g>
      <rect x={x0} y={seat} width={x1 - x0} height={28} rx={8} fill="#7E5640" />
      <rect x={x0 + 40} y={seat + 20} width={22} height={1560 - seat - 20} fill="#2A2630" />
      <rect x={x1 - 62} y={seat + 20} width={22} height={1560 - seat - 20} fill="#2A2630" />
    </g>
  );

export const BANC_VALEURS = ["4 MOIS", "3 MOIS", "2 MOIS", "50 JOURS", "38 JOURS"];
export const bancInstants = (dim: number, juste: number) => [0, dim, dim + 12, dim + 24, juste];

export const BancPlan: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const dim = mot(p, "s06", 8);
  const juste = mot(p, "s06", 13);
  const rireA = mot(p, "s06", 16);
  const inst = bancInstants(dim, juste);
  const i = inst.filter((a) => f >= a).length - 1;
  const jours = [2, 9, 16, 23, 30][i];
  const flip = ressort(f - inst[i], 300, 14);
  const heros: Place = { x: 390, y: SIEGE + H0, scale: 1, pose: withLean(P.assisBanc, breathe(f)) };
  const pere: Place = { x: 700, y: SIEGE + H0, scale: 1, facing: -1, pose: withLean({ ...P.assisBanc, head: -8 }, f >= rireA - 4 ? Math.sin(f / 2.5) * 3 : breathe(f + 5)) };
  const cpt = audessus({ ...pere, pose: P.assisBanc });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 60%">
        <Rue moment="soir" />
        <Svg>
          <Banc x0={220} x1={870} seat={SIEGE + 8} dossier />
          <Stickman {...heros} {...HEROS} rims={SOIR} blink={blinkAt(f, 2)} expr={exprAt(f, [[0, TRISTE], [dim, { ...RAVI, look: { x: 0.8, y: -0.2 } }]])} />
          <Stickman {...pere} {...PERE} rims={SOIR} blink={blinkAt(f, 4)} expr={f >= rireA - 4 ? rire(f) : parle(f, RAVI, 5)} />
          <Banc x0={220} x1={870} seat={SIEGE + 8} />
          <Compteur x={cpt.x} y={cpt.y} text={BANC_VALEURS[i]} color={ROUGE} s={0.9} k={i === 0 ? 1 : 0.8 + 0.2 * flip} />
        </Svg>
      </Camera>
      {/* calendrier : les dimanches défilent */}
      <div style={{
        position: "absolute", left: 70, top: 500, width: 210, borderRadius: 18, overflow: "hidden", fontFamily: FONT, textAlign: "center",
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)", transform: `rotate(-5deg) scaleY(${i === 0 ? 1 : 0.6 + 0.4 * flip})`,
      }}>
        <div style={{ background: C.moins, color: "white", fontWeight: 900, fontSize: 30, padding: "8px 0", letterSpacing: 2 }}>DIMANCHE</div>
        <div style={{ background: "#F2ECDF", color: "#15131A", fontWeight: 900, fontSize: 110, lineHeight: 1.1 }}>{jours}</div>
      </div>
      {inst.slice(1).map((a) => <Sfx key={a} at={a} name="bip" volume={0.25} />)}
    </AbsoluteFill>
  );
};

// ——— s07 + s07b — premier rendez-vous ———

export const Resto: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const drole = mot(p, "s07", 4);
  const belle = mot(p, "s07", 7);
  const toi = mot(p, "s07", 9);
  const coupe = p.s.s07b;
  if (f < coupe) {
    const heros: Place = { x: 290, y: SIEGE + H0 * 1.05, scale: 1.05, pose: withLean(P.assisTable, breathe(f)) };
    const rdv: Place = { x: 790, y: SIEGE + H0 * 1.05, scale: 1.05, facing: -1, pose: withLean(P.assisTable, f >= drole && f < drole + 20 ? Math.sin(f / 2.5) * 3 : breathe(f + 4)) };
    const cpt = audessus({ ...rdv, pose: P.assisTable });
    const tete = jointWorld(heros, "head");
    return (
      <AbsoluteFill>
        <Camera f={f} d={coupe} from={1} to={1.08} origin="50% 55%">
          <Restaurant blur={20} />
          <Svg>
            <Chaise x={heros.x - 10} seat={SIEGE + 8} facing={1} c="#3A2420" />
            <Chaise x={rdv.x + 10} seat={SIEGE + 8} facing={-1} c="#3A2420" />
            <Stickman {...heros} {...HEROS} rims={SOIR} blink={f >= toi ? 0 : blinkAt(f, 1)}
              expr={exprAt(f, [[0, RAVI], [toi, FIXE]])} />
            <Stickman {...rdv} {...RDV} rims={SOIR} blink={blinkAt(f, 3)} expr={f >= drole && f < drole + 20 ? rire(f) : parle(f, RAVI, 6)} />
            <rect x={530} y={1350} width={24} height={210} fill="#2A1A1C" />
            <ellipse cx={542} cy={1340} rx={200} ry={26} fill="#E8DCC8" />
            <rect x={530} y={1268} width={24} height={64} rx={4} fill="#F2ECDF" />
            <ellipse cx={542} cy={1254} rx={11} ry={20} fill="#FFC86A" />
            <circle cx={542} cy={1254} r={60} fill="#FFC86A" opacity={0.3} style={{ filter: "blur(12px)" }} />
            <Compteur x={cpt.x} y={cpt.y} text="60 ANS" color={VERT} s={0.9} k={f < toi ? 1 : 0.85 + 0.15 * ressort(f - toi, 260, 9)} />
            {f >= belle && f < toi + 6 && [0, 1].map((i) => {
              const t = f - belle - i * 8;
              return t < 0 ? null : <Coeur key={i} x={tete.x + 60 + i * 50} y={tete.y - 130 - t * 3} s={1.3} o={interpolate(t, [0, 16, 24], [1, 1, 0], clamp)} />;
            })}
          </Svg>
        </Camera>
        <Sfx at={toi} name="bip" volume={0.3} />
      </AbsoluteFill>
    );
  }
  // gros plan : « J'ai un truc sur le front ? »
  const g = f - coupe;
  const rdv: Place = { x: 600, y: 2300, scale: 2.3, facing: -1, pose: poseAt(g, FPS, [[0, POSES.debout], [4, P.front]]) };
  const cpt = audessus({ ...rdv, pose: P.front }, 70);
  return (
    <AbsoluteFill>
      <Camera f={g} d={d - coupe} from={1} to={1.05} origin="50% 45%">
        <Restaurant blur={30} />
        <Svg>
          <Stickman {...rdv} {...RDV} rims={SOIR} shadow={false} blink={blinkAt(f, 3)} expr={parle(g, DEMANDE)} />
          <Compteur x={cpt.x} y={cpt.y} text="60 ANS" color={VERT} s={1.25} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// ——— s08 — tu ne vois plus les gens, tu vois des chiffres ———

const FETE: { x: number; s: number; look: Look; ans: number }[] = [
  { x: 140, s: 0.74, look: { outfit: "costume" }, ans: 48 },
  { x: 350, s: 0.74, look: { outfit: "blouse", cheveux: { couleur: "#4A2E1E", style: "chignon" } }, ans: 22 },
  { x: 560, s: 0.72, look: { outfit: "gilet", cheveux: { couleur: "#C9C2B4", style: "carre" } }, ans: 3 },
  { x: 770, s: 0.5, look: { outfit: "sweatRouge" }, ans: 71 },
  { x: 960, s: 0.76, look: { outfit: "chemise" }, ans: 35 },
];

export const fete0 = FETE[0].ans;

export const Chiffres: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const gens = mot(p, "s08", 4);
  const gensFin = mot(p, "s08", 9);
  const chiffres = mot(p, "s08", 13);
  const baissent = mot(p, "s08", 17);
  const fondu = interpolate(f, [gens, gensFin + 6], [1, 0.06], clamp);
  const zoom = ressort(f - chiffres, 200, 12);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06} origin="50% 50%">
        <Salon blur={20} nuit />
        <Assombrir a={interpolate(f, [gens, gensFin + 6], [0.1, 0.55], clamp)} />
        <Svg>
          {Array.from({ length: 11 }).map((_, i) => (
            <circle key={i} cx={60 + i * 96} cy={560 + Math.sin(i * 0.9) * 26 + (i % 2) * 18} r={14}
              fill={[C.jaune, "#FF8AA8", C.cyan][i % 3]} opacity={0.85 * fondu + 0.1} style={{ filter: "drop-shadow(0 0 10px #FFD48A)" }} />
          ))}
          {FETE.map((l, i) => (
            <Stickman key={i} x={l.x} y={1500} scale={l.s} facing={i < 2 ? 1 : -1} {...l.look} rims={SOIR} opacity={fondu}
              pose={withLean({ ...POSES.debout, armBack: [-30, 20], armFront: [40, 60] }, Math.sin((f + i * 11) / 6) * 3)}
              expr={exprAt(f, [[0, RAVI]])} blink={blinkAt(f, i)} />
          ))}
          {FETE.map((l, i) => {
            const pl: Place = { x: l.x, y: 1500, scale: l.s, pose: POSES.debout };
            const a = audessus(pl, 110);
            const ans = Math.max(0, l.ans - Math.max(0, Math.floor((f - baissent) / 3)));
            const txt = ans >= 1 ? `${ans} ANS` : `${Math.max(1, 11 - Math.floor((f - baissent) / 2))} MOIS`;
            return <Compteur key={i} x={a.x} y={a.y - (i % 2) * 30 - zoom * 40} text={txt} color={teinte(ans < 1 ? 0 : ans)} s={0.66 + 0.1 * zoom} />;
          })}
        </Svg>
      </Camera>
      {f < gensFin && <Confettis f={f} n={40} />}
      <Sfx at={chiffres} name="claque" volume={0.3} />
      {[0, 6, 12, 18, 24].map((a) => <Sfx key={a} at={baissent + a} name="bip" volume={0.2} />)}
    </AbsoluteFill>
  );
};

// ——— s09 → s10b — le tien ———

// Photo sur l'écran du téléphone : ton ami a un compteur, toi non.
const Ecran: React.FC<{ f: number; video: boolean }> = ({ f, video }) => {
  const ami: Place = { x: 440, y: 1290, scale: 0.55, pose: { ...POSES.debout, armFront: [100, 20] } };
  const toi: Place = { x: 640, y: 1290, scale: 0.55, facing: -1, pose: { ...POSES.debout, armFront: [100, 20] } };
  const a = audessus(ami);
  const t = audessus(toi);
  return (
    <g>
      <defs>
        <linearGradient id="photoCiel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A2E58" />
          <stop offset="1" stopColor="#E59A78" />
        </linearGradient>
        <clipPath id="ecranTel"><rect x={312} y={548} width={456} height={764} rx={38} /></clipPath>
      </defs>
      <g clipPath="url(#ecranTel)">
        <rect x={312} y={548} width={456} height={764} fill="url(#photoCiel)" />
        <circle cx={540} cy={1080} r={90} fill="#FFD48A" opacity={0.85} />
        <rect x={312} y={1180} width={456} height={140} fill="#2A2436" />
        <Stickman {...ami} outfit="sweatRouge" rims={SOIR} expr={RAVI} blink={0} shadow={false} />
        <Stickman {...toi} {...HEROS} rims={SOIR} expr={RAVI} blink={0} shadow={false} />
        <Compteur x={a.x} y={a.y} text="52 ANS" color={VERT} s={0.55} />
        <g transform={`translate(${t.x} ${t.y})`}>
          <rect x={-70} y={-30} width={140} height={60} rx={30} fill="none" stroke="#F4F4F8" strokeWidth={4} strokeDasharray="12 9" opacity={0.85} />
          <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={42} fill="#F4F4F8">?</text>
        </g>
        {video && (
          <g>
            <circle cx={360} cy={604} r={14} fill={ROUGE} opacity={Math.floor(f / 10) % 2 ? 0.4 : 1} />
            <text x={384} y={618} fontFamily={FONT} fontWeight={800} fontSize={36} fill="white">REC</text>
            <rect x={340} y={1270} width={400} height={8} rx={4} fill="rgba(255,255,255,0.35)" />
            <rect x={340} y={1270} width={60 + (f % 120) * 2.5} height={8} rx={4} fill={ROUGE} />
          </g>
        )}
      </g>
    </g>
  );
};

export const Miroir: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const s10 = p.s.s10;
  const video = mot(p, "s09", 14) - 3;
  if (f < s10) {
    return (
      <AbsoluteFill>
        <Camera f={f} d={s10} from={1} to={1.07} origin="50% 50%">
          <SalleDeBain blur={22} />
          <Assombrir a={0.25} />
          <Svg>
            <rect x={286} y={522} width={508} height={816} rx={60} fill="#101016" stroke="#3A3E4C" strokeWidth={6} />
            <Ecran f={f} video={f >= video} />
            <rect x={490} y={556} width={100} height={22} rx={11} fill="#101016" />
          </Svg>
        </Camera>
        <Sfx at={video} name="bip" volume={0.3} />
      </AbsoluteFill>
    );
  }
  // devant le miroir : le reflet, puis le compteur au-dessus de ta tête
  const g = f - s10;
  const leve = mot(p, "s10", 8);
  const dessus = mot(p, "s10b", 0);
  const cptMot = mot(p, "s10b", 8);
  const affiche = mot(p, "s10b", 9);
  const fige = d - FIGE;
  const brosse: Pose = { ...P.brosse, armFront: [80, 137 + (f < leve ? Math.sin(f / 1.6) * 9 : 0)] };
  const reflet: Place = { x: 505, y: 2180, scale: 2.1, facing: -1, pose: poseAt(f, FPS, [[0, brosse], [leve, { ...P.regarde, armFront: [20, 120] }]]) };
  const pose = f < leve ? brosse : reflet.pose;
  const cpt = audessus({ ...reflet, pose: { ...P.regarde, armFront: [20, 120] } }, 75);
  const z = interpolate(f, [affiche, d - 10], [1, ZOOM], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const k = interpolate(f, [dessus, dessus + 18], [0, 1], clamp);
  const texte = f < fige ? brouille(f, "toi", "00:00:00") : "00:00:11";
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${cpt.x}px ${cpt.y}px` }}>
        <Camera f={g} d={d - s10} from={1} to={1.06} origin={`${(cpt.x / W) * 100}% 40%`}>
          <SalleDeBain />
          <Svg>
            <defs>
              <clipPath id="glace"><rect x={200} y={560} width={680} height={780} rx={30} /></clipPath>
              <linearGradient id="reflet" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#BFD6DE" />
                <stop offset="1" stopColor="#7E98A2" />
              </linearGradient>
            </defs>
            <rect x={300} y={480} width={480} height={26} rx={13} fill="#F2FAFF" />
            <rect x={186} y={546} width={708} height={808} rx={40} fill="#C9D3D6" />
            <rect x={200} y={560} width={680} height={780} rx={30} fill="url(#reflet)" />
            <g clipPath="url(#glace)">
              <rect x={200} y={560} width={680} height={780} fill="#3A4E56" opacity={0.5} />
              <Stickman {...reflet} pose={withLean(pose, breathe(f, 0.5))} {...HEROS} shadow={false}
                held={f < leve + 6 ? <BrosseADents /> : undefined}
                expr={exprAt(f, [[0, { eyes: "demi", lid: 0.5, browY: 0, browTilt: 0, mouth: "o" }], [leve, LEVE], [cptMot, STUPEUR]])}
                blink={f >= leve ? 0 : blinkAt(f, 2)} rims={[{ dx: 12, dy: -9, color: C.liserePeche }]} />
              <Compteur x={cpt.x} y={cpt.y} text={texte} color={ROUGE} k={k} o={k} />
              <path d="M 260 600 L 420 600 L 260 820 Z" fill="white" opacity={0.12} />
            </g>
          </Svg>
        </Camera>
      </AbsoluteFill>
      {f >= dessus && Array.from({ length: Math.floor((fige - dessus) / 8) }).map((_, i) => <Sfx key={i} at={dessus + i * 8} name="bip" volume={0.16} />)}
      <Sfx at={affiche} name="whoosh" volume={0.35} />
    </AbsoluteFill>
  );
};

// Le reflet se fige sur 00:00:11 pendant les FIGE dernières frames (bandeau de l'Episode).
export const FIGE = 14;
