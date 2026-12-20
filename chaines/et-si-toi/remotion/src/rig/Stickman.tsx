import React from "react";
import { C } from "../theme";
import { BONES, solve, type Joints, type Pose, type Vec } from "./kinematics";
import { Face, type Expression } from "./Face";

export type Outfit = "sweat" | "sweatRouge" | "sweatVert" | "costume" | "pull" | "gilet" | "chemise" | "blouse" | "pyjama" | "pyjamaRose" | "aucun";

// Coiffure dessinée derrière la tête (comprise dans le liseré).
export type Cheveux = { couleur: string; style: "chignon" | "queue" | "carre" };

export type Rim = { dx: number; dy: number; color: string };

export type StickmanProps = {
  x: number;
  y: number; // position des pieds à l'écran
  scale: number;
  facing?: 1 | -1;
  pose: Pose;
  expr: Expression;
  blink?: number;
  outfit?: Outfit;
  rims?: Rim[];
  held?: React.ReactNode; // objet tenu, dessiné dans le repère de la main avant
  shadow?: boolean;
  barrette?: boolean; // accessoire turquoise sur la tête
  opacity?: number;
  cheveux?: Cheveux;
  tete?: React.ReactNode; // accessoire dans le repère de la tête (rayon BONES.headR), dessiné sur le visage
  ventre?: number; // embonpoint : 0 = silhouette normale, 1 = gros ventre, 3 = boule (frigo-pour-rien)
};

const LW = 24; // épaisseur des membres
const HAND = 15;

const OUTFITS = {
  sweat: { main: C.sweatBleu, back: C.sweatBleuOmbre },
  sweatRouge: { main: "#C8413B", back: "#A2302C" },
  sweatVert: { main: "#3E9A5A", back: "#2F7C47" },
  costume: { main: "#5E6472", back: "#4C515D" },
  pull: { main: "#D49A2E", back: "#B07E22" },
  gilet: { main: "#7A5A9E", back: "#634983" },
  chemise: { main: "#9CC0E4", back: "#82A7CC" },
  blouse: { main: "#EEF1F4", back: "#C9D0D8" },
  pyjama: { main: "#8FB3E8", back: "#7698CC" },
  pyjamaRose: { main: "#E7A3B8", back: "#C9879C" },
};

const PYJAMAS: Partial<Record<Outfit, string>> = { pyjama: "#5F86C4", pyjamaRose: "#B86A84" };

const pts = (...p: Vec[]) => p.map((v) => `${v.x} ${v.y}`).join(" L ");
const mix = (a: Vec, b: Vec, t: number): Vec => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

const torsoPath = (j: Joints) => {
  const ux = j.shoulder.x - j.hip.x;
  const uy = j.shoulder.y - j.hip.y;
  const l = Math.hypot(ux, uy);
  const u = { x: ux / l, y: uy / l };
  const n = { x: -u.y, y: u.x };
  const at = (o: Vec, a: number, b: number): Vec => ({ x: o.x + n.x * a + u.x * b, y: o.y + n.y * a + u.y * b });
  const sB = at(j.shoulder, -64, 0);
  const sF = at(j.shoulder, 64, 0);
  const hF = at(j.hip, 54, -20);
  const hB = at(j.hip, -54, -20);
  const top = at(j.shoulder, 0, 14);
  const bottom = at(j.hip, 0, -30);
  return {
    d: `M ${sB.x} ${sB.y} Q ${top.x} ${top.y} ${sF.x} ${sF.y} L ${hF.x} ${hF.y} Q ${bottom.x} ${bottom.y} ${hB.x} ${hB.y} Z`,
    u,
    n,
    at,
  };
};

// Toute la silhouette, en une couleur (liseré) ou détaillée.
const Body: React.FC<{
  j: Joints; outfit: Outfit; mono?: string; expr: Expression; blink: number; held?: React.ReactNode; barrette?: boolean;
  cheveux?: Cheveux; tete?: React.ReactNode; ventre?: number;
}> = ({ j, outfit, mono, expr, blink, held, barrette, cheveux, tete, ventre = 0 }) => {
  const ink = mono ?? C.silhouette;
  const cloth = outfit === "aucun" ? null : OUTFITS[outfit];
  const clothMain = mono ?? cloth?.main;
  const clothBack = mono ?? cloth?.back;
  const torso = torsoPath(j);

  const limb = (a: Vec, b: Vec, c: Vec, color: string, w = LW) => (
    <path d={`M ${pts(a, b, c)}`} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  );
  const foot = (f: Vec) => (
    <path d={`M ${f.x - 4} ${f.y} L ${f.x + BONES.foot} ${f.y}`} stroke={ink} strokeWidth={LW} strokeLinecap="round" />
  );
  const sleeve = (from: Vec, elbow: Vec, hand: Vec, color: string) => limb(from, elbow, mix(elbow, hand, 0.55), color, 50);

  return (
    <g>
      {/* jambes */}
      {limb(j.hip, j.kneeBack, j.footBack, ink)}
      {foot(j.footBack)}
      {limb(j.hip, j.kneeFront, j.footFront, ink)}
      {foot(j.footFront)}
      {outfit === "costume" && (
        <>
          {limb(j.hip, j.kneeBack, j.footBack, mono ?? "#3F434D", 40)}
          {limb(j.hip, j.kneeFront, j.footFront, mono ?? "#474C57", 40)}
        </>
      )}
      {(outfit === "pyjama" || outfit === "pyjamaRose") && (
        <>
          {limb(j.hip, j.kneeBack, j.footBack, mono ?? OUTFITS[outfit].back, 42)}
          {limb(j.hip, j.kneeFront, j.footFront, mono ?? OUTFITS[outfit].main, 42)}
        </>
      )}

      {/* bras arrière */}
      {limb(j.shoulderBack, j.elbowBack, j.handBack, ink)}
      <circle cx={j.handBack.x} cy={j.handBack.y} r={HAND} fill={ink} />
      {clothBack && sleeve(j.shoulderBack, j.elbowBack, j.handBack, clothBack)}

      {/* buste */}
      {limb(j.hip, j.shoulder, j.neckTop, ink)}
      {clothMain && <path d={torso.d} fill={clothMain} stroke={clothMain} strokeWidth={14} strokeLinejoin="round" />}
      {ventre > 0.005 && <Ventre j={j} torso={torso} v={ventre} fill={clothMain ?? ink} shade={mono ?? cloth?.back ?? ink} mono={!!mono} />}

      {!mono && cloth && ["sweat", "sweatRouge", "sweatVert"].includes(outfit) && <Hoodie j={j} torso={torso} shade={cloth.back} />}
      {!mono && outfit === "costume" && <Suit j={j} torso={torso} />}
      {!mono && outfit === "pull" && <Pull j={j} torso={torso} />}
      {!mono && outfit === "gilet" && <Gilet j={j} torso={torso} />}
      {!mono && outfit === "chemise" && <Col j={j} torso={torso} />}
      {!mono && outfit === "blouse" && <Blouse j={j} torso={torso} />}
      {!mono && PYJAMAS[outfit] && <Pyjama j={j} torso={torso} raie={PYJAMAS[outfit] as string} />}

      {/* tête */}
      {cheveux && (
        <g transform={`translate(${j.head.x} ${j.head.y}) rotate(${j.headAngle})`}>
          <Coiffure r={BONES.headR} c={cheveux} fill={mono ?? cheveux.couleur} />
        </g>
      )}
      <circle cx={j.head.x} cy={j.head.y} r={BONES.headR} fill={ink} />
      {!mono && (
        <g transform={`translate(${j.head.x} ${j.head.y}) rotate(${j.headAngle})`}>
          {cheveux && <Frange r={BONES.headR} fill={cheveux.couleur} />}
          <Face r={BONES.headR} expr={expr} blink={blink} />
          {barrette && <Barrette r={BONES.headR} />}
          {tete}
        </g>
      )}

      {/* bras avant */}
      {limb(j.shoulderFront, j.elbowFront, j.handFront, ink)}
      {clothMain && sleeve(j.shoulderFront, j.elbowFront, j.handFront, clothMain)}
      {!mono && held && <g transform={`translate(${j.handFront.x} ${j.handFront.y})`}>{held}</g>}
      <circle cx={j.handFront.x} cy={j.handFront.y} r={HAND} fill={ink} />
    </g>
  );
};

type TorsoGeom = ReturnType<typeof torsoPath>;

// Ventre qui gonfle (ellipse dans le repère du buste, surtout vers l'avant), avec un pli d'ombre et le nombril.
const Ventre: React.FC<{ j: Joints; torso: TorsoGeom; v: number; fill: string; shade: string; mono: boolean }> = ({ j, torso, v, fill, shade, mono }) => {
  const { at, u } = torso;
  const c = at(j.hip, 14 + 26 * v, 70 + 6 * v);
  const rx = 62 + 50 * v; // le long de la normale (avant / arrière)
  const ry = 78 + 22 * v; // le long du buste
  const ang = (Math.atan2(u.y, u.x) * 180) / Math.PI + 90;
  return (
    <g transform={`translate(${c.x} ${c.y}) rotate(${ang})`}>
      <ellipse rx={rx} ry={ry} fill={fill} stroke={fill} strokeWidth={10} />
      {!mono && (
        <>
          <path d={`M ${rx * 0.2} ${ry * 0.62} Q ${rx * 0.7} ${ry * 0.5} ${rx * 0.88} ${ry * 0.12}`} stroke={shade} strokeWidth={8 + 3 * v} fill="none" strokeLinecap="round" opacity={0.8} />
          <ellipse cx={rx * 0.55} cy={ry * 0.18} rx={5 + 2 * v} ry={8 + 3 * v} fill={shade} opacity={0.9} />
        </>
      )}
    </g>
  );
};

const Hoodie: React.FC<{ j: Joints; torso: TorsoGeom; shade: string }> = ({ j, torso, shade }) => {
  const { at } = torso;
  const hoodC = at(j.neckTop, -6, -6);
  const cords = [-16, 16].map((o) => ({ a: at(j.shoulder, o, -2), b: at(j.shoulder, o + o * 0.15, -70) }));
  const pocketL = at(j.hip, -34, 34);
  const pocketR = at(j.hip, 34, 34);
  const pocketB = at(j.hip, 30, 4);
  const pocketBL = at(j.hip, -30, 4);
  return (
    <g>
      <path d={`M ${pocketL.x} ${pocketL.y} L ${pocketR.x} ${pocketR.y} L ${pocketB.x} ${pocketB.y} L ${pocketBL.x} ${pocketBL.y} Z`}
        fill={shade} opacity={0.55} />
      <ellipse cx={hoodC.x} cy={hoodC.y} rx={84} ry={38} fill={shade}
        transform={`rotate(${j.headAngle * 0.5} ${hoodC.x} ${hoodC.y})`} />
      {cords.map((c, i) => (
        <g key={i}>
          <line x1={c.a.x} y1={c.a.y} x2={c.b.x} y2={c.b.y} stroke={C.visage} strokeWidth={6} strokeLinecap="round" />
          <circle cx={c.b.x} cy={c.b.y} r={6} fill={C.visage} />
        </g>
      ))}
    </g>
  );
};

const Barrette: React.FC<{ r: number }> = ({ r }) => (
  <g transform={`translate(${-r * 0.45} ${-r * 0.82}) rotate(-25)`} fill={C.turquoise}>
    <path d={`M 0 0 L ${-r * 0.3} ${-r * 0.17} L ${-r * 0.3} ${r * 0.17} Z`} />
    <path d={`M 0 0 L ${r * 0.3} ${-r * 0.17} L ${r * 0.3} ${r * 0.17} Z`} />
    <circle r={r * 0.09} />
  </g>
);

const Suit: React.FC<{ j: Joints; torso: TorsoGeom }> = ({ j, torso }) => {
  const { at } = torso;
  const l = at(j.shoulder, -38, 6);
  const r = at(j.shoulder, 38, 6);
  const v = at(j.shoulder, 0, -100);
  const t1 = at(j.shoulder, 0, -2);
  const t2 = at(j.shoulder, -13, -28);
  const t3 = at(j.shoulder, 0, -125);
  const t4 = at(j.shoulder, 13, -28);
  return (
    <g>
      <path d={`M ${l.x} ${l.y} L ${r.x} ${r.y} L ${v.x} ${v.y} Z`} fill="#E9E6DF" />
      <path d={`M ${t1.x} ${t1.y} L ${t4.x} ${t4.y} L ${t3.x} ${t3.y} L ${t2.x} ${t2.y} Z`} fill="#B8333A" />
    </g>
  );
};

// Pull moche : bande de zigzags et flocons.
const Pull: React.FC<{ j: Joints; torso: TorsoGeom }> = ({ j, torso }) => {
  const { at } = torso;
  const zz = Array.from({ length: 9 }, (_, i) => at(j.shoulder, -56 + i * 14, -70 - (i % 2) * 22));
  const flocons = [at(j.shoulder, -30, -125), at(j.shoulder, 26, -128)];
  return (
    <g>
      <path d={`M ${zz.map((p) => `${p.x} ${p.y}`).join(" L ")}`} stroke="#C8413B" strokeWidth={12} fill="none" strokeLinejoin="round" />
      <path d={`M ${zz.map((p) => `${p.x} ${p.y + 22}`).join(" L ")}`} stroke="#F2ECDF" strokeWidth={7} fill="none" strokeLinejoin="round" />
      {flocons.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y})`} stroke="#F2ECDF" strokeWidth={5} strokeLinecap="round">
          {[0, 60, 120].map((a) => <line key={a} x1={-13} y1={0} x2={13} y2={0} transform={`rotate(${a})`} />)}
        </g>
      ))}
    </g>
  );
};

// Gilet : ouverture en V sur un dessous clair, boutons.
const Gilet: React.FC<{ j: Joints; torso: TorsoGeom }> = ({ j, torso }) => {
  const { at } = torso;
  const l = at(j.shoulder, -30, 8);
  const r = at(j.shoulder, 30, 8);
  const v = at(j.shoulder, 0, -95);
  const b = [-110, -135, -160].map((k) => at(j.shoulder, 8, k));
  return (
    <g>
      <path d={`M ${l.x} ${l.y} L ${r.x} ${r.y} L ${v.x} ${v.y} Z`} fill="#E9E6DF" />
      {b.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={6} fill="#E9D9C0" />)}
    </g>
  );
};

// Chemise : petit col blanc.
const Col: React.FC<{ j: Joints; torso: TorsoGeom }> = ({ j, torso }) => {
  const { at } = torso;
  const pts2 = (a: Vec, b: Vec, c: Vec) => `M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y} Z`;
  return (
    <g fill="#F2F2F4">
      <path d={pts2(at(j.shoulder, -34, 8), at(j.shoulder, 0, -16), at(j.shoulder, -22, -34))} />
      <path d={pts2(at(j.shoulder, 34, 8), at(j.shoulder, 0, -16), at(j.shoulder, 22, -34))} />
    </g>
  );
};

// Blouse de médecin : tenue turquoise dans l'encolure, poche et stylo.
const Blouse: React.FC<{ j: Joints; torso: TorsoGeom }> = ({ j, torso }) => {
  const { at } = torso;
  const l = at(j.shoulder, -30, 8);
  const r = at(j.shoulder, 30, 8);
  const v = at(j.shoulder, 0, -80);
  const poche = at(j.shoulder, 22, -60);
  return (
    <g>
      <path d={`M ${l.x} ${l.y} L ${r.x} ${r.y} L ${v.x} ${v.y} Z`} fill="#3FA6A0" />
      <path d={`M ${l.x} ${l.y} L ${v.x} ${v.y}`} stroke="#C9D0D8" strokeWidth={6} />
      <path d={`M ${r.x} ${r.y} L ${v.x} ${v.y}`} stroke="#C9D0D8" strokeWidth={6} />
      <rect x={poche.x - 4} y={poche.y - 6} width={36} height={30} rx={4} fill="#DCE2E8" />
      <rect x={poche.x + 6} y={poche.y - 22} width={7} height={26} rx={3} fill="#306CD8" />
    </g>
  );
};

// Pyjama : rayures verticales (dans le repère du buste), col et boutons.
const Pyjama: React.FC<{ j: Joints; torso: TorsoGeom; raie: string }> = ({ j, torso, raie }) => {
  const { at } = torso;
  const raies = [-40, -14, 12, 38].map((o) => ({ a: at(j.shoulder, o, -12), b: at(j.hip, o * 0.85, 22) }));
  const b = [-60, -100, -140].map((k) => at(j.shoulder, 4, k));
  const pts2 = (a: Vec, c: Vec, d: Vec) => `M ${a.x} ${a.y} L ${c.x} ${c.y} L ${d.x} ${d.y} Z`;
  return (
    <g>
      {raies.map((r, i) => <line key={i} x1={r.a.x} y1={r.a.y} x2={r.b.x} y2={r.b.y} stroke={raie} strokeWidth={9} strokeLinecap="round" opacity={0.75} />)}
      <g fill="#F4F0E6">
        <path d={pts2(at(j.shoulder, -36, 8), at(j.shoulder, 0, -18), at(j.shoulder, -24, -38))} />
        <path d={pts2(at(j.shoulder, 36, 8), at(j.shoulder, 0, -18), at(j.shoulder, 24, -38))} />
      </g>
      {b.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={6} fill="#F4F0E6" />)}
    </g>
  );
};

const Coiffure: React.FC<{ r: number; c: Cheveux; fill: string }> = ({ r, c, fill }) => {
  if (c.style === "chignon") return <circle cx={-r * 0.55} cy={-r * 0.85} r={r * 0.42} fill={fill} />;
  if (c.style === "queue")
    return <path d={`M ${-r * 0.7} ${-r * 0.5} q ${-r * 0.75} ${r * 0.2} ${-r * 0.55} ${r * 1.15} q ${r * 0.3} ${-r * 0.5} ${r * 0.45} ${-r * 0.75} Z`} fill={fill} />;
  return <path d={`M ${-r * 1.1} ${r * 0.55} L ${-r * 1.12} ${-r * 0.2} A ${r * 1.12} ${r * 1.12} 0 0 1 ${r * 0.9} ${-r * 0.7} L ${r * 0.6} ${r * 0.1} Z`} fill={fill} />;
};

// Mèche sur le haut du crâne, par-dessus la silhouette.
const Frange: React.FC<{ r: number; fill: string }> = ({ r, fill }) => (
  <path d={`M ${-r * 0.92} ${-r * 0.4} A ${r} ${r} 0 0 1 ${r * 0.75} ${-r * 0.66} Q ${r * 0.1} ${-r * 0.62} ${-r * 0.92} ${-r * 0.4} Z`} fill={fill} />
);

export const Stickman: React.FC<StickmanProps> = ({
  x, y, scale, facing = 1, pose, expr, blink = 0, outfit = "sweat",
  rims = [{ dx: -11, dy: -8, color: C.liserePeche }], held, shadow = true, barrette, opacity = 1, cheveux, tete, ventre = 0,
}) => {
  const j = solve(pose);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      {shadow && <ellipse cx={0} cy={4} rx={120} ry={16} fill="#000" opacity={0.28} />}
      {rims.map((r, i) => (
        <g key={i} transform={`translate(${r.dx} ${r.dy})`}>
          <g transform={`scale(${facing} 1)`}>
            <Body j={j} outfit={outfit} mono={r.color} expr={expr} blink={blink} cheveux={cheveux} ventre={ventre} />
          </g>
        </g>
      ))}
      <g transform={`scale(${facing} 1)`}>
        <Body j={j} outfit={outfit} expr={expr} blink={blink} held={held} barrette={barrette} cheveux={cheveux} tete={tete} ventre={ventre} />
      </g>
    </g>
  );
};

// Position écran d'une articulation, pour accrocher un objet ou un effet.
export const jointWorld = (
  p: Pick<StickmanProps, "x" | "y" | "scale" | "facing" | "pose">,
  joint: Exclude<keyof Joints, "headAngle">,
): Vec => {
  const v = solve(p.pose)[joint];
  return { x: p.x + v.x * p.scale * (p.facing ?? 1), y: p.y + v.y * p.scale };
};
