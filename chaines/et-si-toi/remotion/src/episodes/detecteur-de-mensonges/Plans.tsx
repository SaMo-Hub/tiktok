import React from "react";
import { AbsoluteFill, interpolate, random, spring } from "remotion";
import { Bureau } from "../../decor/Bureau";
import { Chambre } from "../../decor/Chambre";
import { Concession } from "../../decor/Concession";
import { Restaurant } from "../../decor/Restaurant";
import { SalleDeBain } from "../../decor/SalleDeBain";
import { Salon } from "../../decor/Salon";
import { blinkAt, breathe, exprAt, poseAt, walkPose, withLean } from "../../rig/anim";
import type { Expression } from "../../rig/Face";
import type { Pose } from "../../rig/kinematics";
import { POSES } from "../../rig/poses";
import { jointWorld, Stickman, type StickmanProps } from "../../rig/Stickman";
import { C, FONT, FPS, W } from "../../theme";
import { fmt } from "../../ui/Bandeau";
import { Camera, Confettis, Etiquette, FondNuit, Onde, Tampon } from "../../ui/Habillage";
import { Assombrir, ease, Parole, Sfx, Svg } from "../../ui/Outils";

// s = début de chaque scène du plan, m = début de chaque mot de chaque scène (frames depuis le début du plan).
export type PlanProps = { f: number; d: number; s: Record<string, number>; m: Record<string, number[]> };

const mot = (p: PlanProps, id: string, i: number) => p.m[id]?.[i] ?? p.s[id] ?? 0;

// ——— Poses propres à l'épisode ———

const P = {
  ecoute: { ...POSES.debout, head: -6, armFront: [95, 80] },
  telephone: { ...POSES.debout, head: 14, armFront: [20, 110] },
  jure: { ...POSES.debout, lean: -3, head: -4, armFront: [10, 130], armBack: [-170, 0] },
  mainsDos: { ...POSES.debout, armFront: [-35, -50], armBack: [-40, -50] },
  brasCroises: { ...POSES.debout, armFront: [30, 120], armBack: [35, 110] },
  coucou: { ...POSES.debout, armFront: [150, 10 ], armBack: [-14, 6] },
  tendMain: { ...POSES.debout, lean: 6, head: 4, armFront: [62, 10] },
  assisMain: { ...POSES.assis, armFront: [58, 12] },
  abattu: { ...POSES.debout, lean: 6, head: 14, armFront: [4, 4], armBack: [-4, 4] },
} satisfies Record<string, Pose>;

const SOURIRE_FORCE: Expression = { eyes: "demi", lid: 0.35, eyeTilt: -4, browY: -0.04, browTilt: -10, mouth: "sourire" };
const BLASE: Expression = { eyes: "demi", lid: 0.68, eyeTilt: 0, browY: 0.07, browTilt: -3, mouth: "trait" };
const FATIGUE: Expression = { eyes: "demi", lid: 0.78, eyeTilt: -6, browY: 0.02, browTilt: -12, mouth: "coin" };
const INNOCENT: Expression = { eyes: "arc", browY: -0.1, browTilt: -10, mouth: "sourire" };
const DOUX: Expression = { eyes: "arc", browY: -0.04, browTilt: -8, mouth: "coin" };
const ENDORMI: Expression = { eyes: "demi", lid: 0.85, eyeTilt: 0, browY: 0.04, browTilt: 0, mouth: "coin" };

// ——— Accessoires (repère de la tête, rayon 95, visage décalé vers l'avant) ———

const R = 95;
const FX = R * 0.2;
const GAP = R * 0.32;

const Lunettes: React.FC = () => (
  <g fill="none" stroke="#D8D2C4" strokeWidth={6}>
    <circle cx={FX - GAP} cy={-2} r={R * 0.22} />
    <circle cx={FX + GAP} cy={-2} r={R * 0.22} />
    <line x1={FX - GAP + R * 0.22} y1={-6} x2={FX + GAP - R * 0.22} y2={-6} />
  </g>
);

const LunettesNoires: React.FC = () => (
  <g>
    <path d={`M ${FX - GAP - 26} -18 h 52 q 0 40 -26 40 q -26 0 -26 -40 Z`} fill="#1C1C24" stroke="#8A8A96" strokeWidth={4} />
    <path d={`M ${FX + GAP - 26} -18 h 52 q 0 40 -26 40 q -26 0 -26 -40 Z`} fill="#1C1C24" stroke="#8A8A96" strokeWidth={4} />
    <line x1={FX - GAP + 26} y1={-14} x2={FX + GAP - 26} y2={-14} stroke="#8A8A96" strokeWidth={5} />
    <line x1={FX - GAP - 14} y1={-8} x2={FX - GAP - 4} y2={-12} stroke="white" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
  </g>
);

const Moustache: React.FC = () => (
  <path d={`M ${FX} ${R * 0.24} q -26 -12 -44 8 q 18 -2 44 4 q 26 -2 44 -4 q -18 -20 -44 -8 Z`} fill="#CFC8BA" />
);

const Chocolat: React.FC = () => (
  <g fill="#6B3A1E">
    <ellipse cx={FX - 24} cy={R * 0.47} rx={16} ry={11} />
    <ellipse cx={FX + 30} cy={R * 0.36} rx={12} ry={9} />
    <ellipse cx={FX + 6} cy={R * 0.56} rx={20} ry={8} />
    <circle cx={FX + 46} cy={R * 0.12} r={7} />
  </g>
);

const Casque: React.FC = () => (
  <g>
    <path d={`M ${-R * 0.62} ${-R * 0.1} Q ${-R * 0.5} ${-R * 1.32} ${R * 0.62} ${-R * 0.92}`} fill="none" stroke="#2A2A34" strokeWidth={22} strokeLinecap="round" />
    <ellipse cx={-R * 0.6} cy={R * 0.06} rx={R * 0.26} ry={R * 0.36} fill="#C8413B" />
    <ellipse cx={-R * 0.6} cy={R * 0.06} rx={R * 0.12} ry={R * 0.2} fill="#9A2E2A" />
  </g>
);

const Telephone: React.FC<{ lumiere?: boolean }> = ({ lumiere = true }) => (
  <g transform="rotate(-12)">
    {lumiere && <ellipse cx={0} cy={-40} rx={70} ry={60} fill="#9FD3F5" opacity={0.18} />}
    <rect x={-24} y={-78} width={48} height={86} rx={9} fill="#1E2230" stroke="#9BA3B5" strokeWidth={4} />
    {lumiere && <rect x={-17} y={-70} width={34} height={64} rx={4} fill="#7FB8E8" opacity={0.85} />}
  </g>
);

const Cartes: React.FC = () => (
  <g>
    <rect x={-30} y={-62} width={40} height={58} rx={5} fill="#F2ECDF" stroke="#1F2A44" strokeWidth={3} transform="rotate(-14)" />
    <rect x={-8} y={-66} width={40} height={58} rx={5} fill="#F2ECDF" stroke="#1F2A44" strokeWidth={3} transform="rotate(8)" />
    <text x={4} y={-30} fontFamily={FONT} fontWeight={900} fontSize={24} fill={C.moins} transform="rotate(8)">A</text>
  </g>
);

// ——— Personnages ———

type Perso = Omit<StickmanProps, "x" | "y" | "scale" | "pose" | "expr">;
const FROID = [{ dx: 11, dy: -8, color: C.lisereFroid }];
const PECHE_G = [{ dx: 11, dy: -8, color: C.liserePeche }];

const POTE: Perso = { outfit: "sweatVert", rims: FROID, facing: -1 };
const PATRON: Perso = { outfit: "costume", rims: FROID, facing: -1 };
const VENDEUR: Perso = { outfit: "costume", rims: FROID, facing: -1, tete: <Moustache />, cheveux: { couleur: "#3A3236", style: "carre" } };
const SOEUR: Perso = { outfit: "sweatRouge", rims: PECHE_G, facing: -1, cheveux: { couleur: "#5A3A2A", style: "queue" }, tete: <Chocolat /> };
const COLLEGUE: Perso = { outfit: "chemise", rims: FROID, facing: -1, cheveux: { couleur: "#B5562E", style: "carre" } };
const AMIE: Perso = { outfit: "aucun", rims: PECHE_G, cheveux: { couleur: "#D9B25A", style: "queue" } };
const MERE: Perso = { outfit: "chemise", rims: PECHE_G, facing: -1, cheveux: { couleur: "#4A3028", style: "chignon" } };
const MAMIE: Perso = { outfit: "gilet", rims: PECHE_G, facing: -1, cheveux: { couleur: "#D6D6DC", style: "chignon" }, tete: <Lunettes /> };

const GROS_PLAN = { x: 470, y: 2620, scale: 3.4, shadow: false, rims: [{ dx: -12, dy: -9, color: C.liserePeche }] };

const Heros: React.FC<Partial<StickmanProps> & { f: number; pose: Pose; expr: Expression }> = ({ f, pose, ...p }) => (
  <Stickman x={300} y={1560} scale={1.1} blink={blinkAt(f)} {...p} pose={withLean(pose, breathe(f))} />
);

const Autre: React.FC<Perso & { f: number; x: number; y?: number; scale?: number; pose: Pose; expr: Expression; seed?: number }> = ({
  f, x, y = 1560, scale = 1.1, pose, seed = 1, ...p
}) => <Stickman x={x} y={y} scale={scale} blink={blinkAt(f, seed)} {...p} pose={withLean(pose, breathe(f + seed * 9))} />;

// ——— Bip : flash rouge des bords + tampon, géré par l'épisode à chaque mensonge ———

export const Bip: React.FC<{ f: number; x?: number; y?: number; angle?: number }> = ({ f, x = W / 2, y = 640, angle = -7 }) => {
  if (f < 0 || f > 26) return null;
  const bord = interpolate(f, [0, 2, 14], [0, 1, 0], { extrapolateRight: "clamp" });
  const out = interpolate(f, [18, 26], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ boxShadow: `inset 0 0 180px 40px rgba(216,52,58,${0.75 * bord})` }} />
      <div style={{ opacity: out }}>
        <Tampon f={f} text="BIP" color={C.moins} size={120} x={x} y={y} angle={angle} />
      </div>
    </AbsoluteFill>
  );
};

// ——— s01 / s22 — le vocal du pote ———

const Barres: React.FC<{ progres: number; f: number; joue: boolean }> = ({ progres, f, joue }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 9, height: 96 }}>
    {Array.from({ length: 20 }).map((_, i) => {
      const base = 0.25 + 0.75 * random(`b${i}`);
      const vit = joue ? 0.75 + 0.25 * Math.sin(f / 2 + i) : 1;
      return <div key={i} style={{ width: 13, height: 90 * base * vit, borderRadius: 7, background: i / 20 < progres ? "#7FE3F0" : "#5C6478" }} />;
    })}
  </div>
);

export const Vocal: React.FC<PlanProps & { premier: string; reponse: string }> = (p) => {
  const { f, d, premier, reponse } = p;
  const arrive = mot(p, premier, 3); // « vocal »
  const debut = p.s[reponse] ?? 30;
  const fin = debut + 50;
  const progres = interpolate(f, [debut, fin], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const s = spring({ frame: f - arrive, fps: FPS, config: { damping: 14, stiffness: 200 } });
  const tel = spring({ frame: f, fps: FPS, config: { damping: 16 } });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.04}>
        <Restaurant blur={26} />
        <Assombrir a={0.35} />
      </Camera>
      <div style={{
        position: "absolute", left: 150, top: 480 + (1 - tel) * 900, width: 780, height: 830, borderRadius: 70, background: "#0F1220",
        border: "10px solid #2A2F40", boxShadow: "0 40px 80px rgba(0,0,0,0.6)", overflow: "hidden", fontFamily: FONT,
      }}>
        <div style={{ height: 150, background: "#161A2C", display: "flex", alignItems: "center", gap: 26, padding: "0 40px" }}>
          <div style={{ width: 90, height: 90, borderRadius: 45, background: "#3E9A5A", border: "4px solid #CFDDF2" }} />
          <div>
            <div style={{ color: "white", fontWeight: 800, fontSize: 54 }}>Léo</div>
            <div style={{ color: "#7FE3F0", fontWeight: 600, fontSize: 34 }}>{f >= debut && f < fin ? "vocal en cours…" : "en ligne"}</div>
          </div>
        </div>
        <div style={{ padding: 40, display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ alignSelf: "flex-end", background: "#306CD8", color: "white", fontWeight: 700, fontSize: 50, padding: "18px 32px", borderRadius: 32 }}>
            t'es où ??
          </div>
          <div style={{ alignSelf: "flex-end", background: "#306CD8", color: "white", fontWeight: 700, fontSize: 50, padding: "18px 32px", borderRadius: 32 }}>
            ça fait 40 min 😐
          </div>
          {f >= arrive && (
            <div style={{
              alignSelf: "flex-start", background: "#262B3F", borderRadius: 36, padding: "26px 32px", display: "flex", alignItems: "center", gap: 22,
              transform: `scale(${s})`, transformOrigin: "left center",
            }}>
              <div style={{ width: 0, height: 0, borderLeft: "40px solid #7FE3F0", borderTop: "24px solid transparent", borderBottom: "24px solid transparent" }} />
              <Barres progres={progres} f={f} joue={f >= debut && f < fin} />
              <div style={{ color: "#AEB6C8", fontWeight: 700, fontSize: 38 }}>0:0{Math.max(1, Math.round(progres * 3))}</div>
            </div>
          )}
        </div>
      </div>
      <Sfx at={arrive} name="ding" volume={0.35} />
    </AbsoluteFill>
  );
};

// s03 — il est encore dans son lit
export const Lit: React.FC<PlanProps> = ({ f, d }) => {
  const pose: Pose = { lean: 0, head: -10, armBack: [-6, 4], armFront: [120, 70], legBack: [0, 0], legFront: [2, 0] };
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.08}>
        <Chambre />
        <Svg>
          {/* tête de lit et oreiller */}
          <rect x={120} y={1020} width={40} height={420} rx={14} fill="#2A2234" />
          <ellipse cx={300} cy={1262} rx={130} ry={44} fill="#D9D6E6" />
          <g transform="translate(870 1196) rotate(-90)">
            <Stickman x={0} y={0} scale={1} pose={pose} expr={ENDORMI} blink={0} outfit="sweatVert" shadow={false}
              rims={[{ dx: 10, dy: 8, color: C.lisereFroid }]} held={<Telephone />} />
          </g>
          {/* matelas et couette */}
          <rect x={140} y={1300} width={860} height={120} rx={26} fill="#3A3150" />
          <path d={`M 470 1210 Q 520 1150 640 1170 Q 820 1150 980 1200 L 1000 1330 L 470 1330 Z`} fill="#5B6FA8" />
          <path d={`M 470 1210 Q 520 1150 640 1170 Q 820 1150 980 1200`} fill="none" stroke="#8FA2D8" strokeWidth={10} />
          <rect x={140} y={1420} width={30} height={140} fill="#2A2234" />
          <rect x={970} y={1420} width={30} height={140} fill="#2A2234" />
        </Svg>
      </Camera>
      {["z", "z", "Z"].map((t, i) => {
        const k = (f + i * 12) % 36;
        return (
          <div key={i} style={{
            position: "absolute", left: 200 + i * 40 + k * 1.5, top: 1050 - i * 50 - k * 3, fontFamily: FONT, fontWeight: 900,
            fontSize: 50 + i * 16, color: "#CFDDF2", opacity: interpolate(k, [0, 8, 28, 36], [0, 0.9, 0.9, 0]),
          }}>{t}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// s04 — chaque fois qu'on te ment, tu entends un bip
export const Oreille: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const bip = mot(p, "s04", 9); // « bip »
  const pose = poseAt(f, FPS, [[0, "debout"], [mot(p, "s04", 7), P.ecoute]]);
  const props = { ...GROS_PLAN, pose };
  const tete = jointWorld(props, "head");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.08}>
        <Bureau floorY={1700} blur={18} />
        <Svg>
          <Stickman {...props} pose={withLean(pose, breathe(f, 0.6))} expr={exprAt(f, [[0, "neutre"], [bip, "choc"]])} blink={blinkAt(f)} />
          <Onde f={f - bip} x={tete.x + 330} y={tete.y - 40} color={C.moins} max={260} />
          <Onde f={f - bip - 6} x={tete.x + 330} y={tete.y - 40} color={C.moins} max={200} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// s05 — personne d'autre ne l'entend
export const Personne: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const ping = mot(p, "s05", 1);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Bureau />
        <Svg>
          <Autre f={f} x={150} scale={0.95} pose={POSES.debout} expr={exprAt(f, [[0, "neutre"]])} outfit="aucun" rims={FROID} seed={2} />
          <Autre f={f} x={930} scale={0.95} pose={P.telephone} expr={BLASE} outfit="chemise" facing={-1} rims={FROID} seed={3}
            held={<Telephone />} />
          <Heros f={f} x={540} y={1600} scale={1.2} pose={POSES.debout} expr={exprAt(f, [[0, "inquiet"]])}
            facing={Math.floor(f / 18) % 2 ? -1 : 1} />
          {[0, 14, 28].map((k) => (
            <Onde key={k} f={f - ping - k} x={540} y={960} color={C.moins} max={240} />
          ))}
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// s06 / s11 — cartes PLUS / MOINS
export const CarteEtiquette: React.FC<PlanProps & { type: "plus" | "moins" }> = ({ f, type }) => (
  <AbsoluteFill>
    <FondNuit />
    <Etiquette type={type} f={f} big />
    <Sfx at={0} name="whoosh" volume={0.6} />
  </AbsoluteFill>
);

// s07 — le vendeur de voitures
const Voiture: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -230 0 L -230 -70 Q -220 -110 -150 -116 L -90 -186 L 90 -186 L 160 -120 Q 230 -112 236 -70 L 236 0 Z" fill="#D8343A" />
    <path d="M -76 -172 L 0 -172 L 0 -122 L -126 -122 Z" fill="#B9DDF0" opacity={0.85} />
    <path d="M 14 -172 L 82 -172 L 134 -122 L 14 -122 Z" fill="#B9DDF0" opacity={0.85} />
    <path d="M -200 -96 L 200 -96" stroke="#FF8A8A" strokeWidth={6} opacity={0.6} />
    <circle cx={-140} cy={4} r={46} fill="#141218" />
    <circle cx={150} cy={4} r={46} fill="#141218" />
    <circle cx={-140} cy={4} r={18} fill="#8A8A96" />
    <circle cx={150} cy={4} r={18} fill="#8A8A96" />
  </g>
);

export const Vendeur: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const bip = p.s.s07b ?? 60;
  const part = p.s.s07c ?? 80;
  const walk = walkPose(f);
  const hx = f < part ? 230 : interpolate(f, [part, part + 30], [230, -120], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Concession />
        <Svg>
          <Voiture x={560} y={1520} />
          <g>
            <rect x={520} y={1180} width={170} height={70} rx={10} fill="#F5C530" transform="rotate(-8 600 1215)" />
            <text x={604} y={1232} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#1F2A44" transform="rotate(-8 600 1215)">
              9 990 €
            </text>
          </g>
          <Autre f={f} x={850} {...VENDEUR} pose={poseAt(f, FPS, [[0, P.jure], [part, "surpris"]])}
            expr={exprAt(f, [[0, SOURIRE_FORCE], [bip, "inquiet"], [part, "choc"]])} />
          <Heros f={f} x={hx} pose={f < part ? POSES.debout : walk} facing={f < part ? 1 : -1}
            expr={exprAt(f, [[0, "neutre"], [bip, "sournois"]])} />
        </Svg>
      </Camera>
      {f >= bip && (
        <svg width={W} height={1920} style={{ position: "absolute" }}>
          <path d="M 920 880 q 22 40 0 54 q -22 -14 0 -54 Z" fill="#9FD3F5" transform={`translate(0 ${Math.min(30, (f - bip) * 2)})`} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

// s08 — poker : tout le monde bluffe
const Jetons: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <g key={i}>
        <ellipse cx={x + (i % 3) * 56} cy={y - Math.floor(i / 3) * 14} rx={26} ry={10} fill={[C.moins, "#F2ECDF", C.sweatBleu][i % 3]} stroke="#0B0B10" strokeWidth={3} />
      </g>
    ))}
  </g>
);

export const Poker: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const b0 = (p.s.s08b ?? 50) + 2;
  const gagne = p.s.s08c ?? 90;
  const joueurs = [600, 790, 975];
  const glisse = ease(f, gagne, gagne + 18, 0, 1);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Restaurant blur={22} />
        <Assombrir a={0.3} />
        <Svg>
          <ellipse cx={540} cy={1180} rx={620} ry={160} fill="#FFE2B0" opacity={0.08} />
          {joueurs.map((x, i) => (
            <Autre key={x} f={f} x={x} y={1540} scale={0.85} facing={-1} outfit={i === 1 ? "costume" : "aucun"} rims={FROID} seed={i + 2}
              tete={<LunettesNoires />} pose={{ ...POSES.debout, armFront: [30, 95] }}
              expr={exprAt(f, [[0, "sournois"], [b0 + i * 8, "inquiet"], [gagne, "douleur"]])} />
          ))}
          <Heros f={f} x={240} y={1560} pose={{ ...POSES.debout, armFront: [30, 95] }} held={<Cartes />}
            expr={exprAt(f, [[0, "concentre"], [b0, "sournois"]])} />
          {/* table */}
          <ellipse cx={560} cy={1500} rx={640} ry={170} fill="#1E5A3A" />
          <ellipse cx={560} cy={1500} rx={640} ry={170} fill="none" stroke="#5A3A24" strokeWidth={34} />
          <Jetons x={interpolate(glisse, [0, 1], [640, 260])} y={1470} n={9} />
        </Svg>
      </Camera>
      <Tampon f={f - gagne - 6} text={`+ ${fmt(4800)} €`} color={C.plus} size={100} y={640} angle={-6} />
      <Sfx at={gagne + 6} name="ding" volume={0.5} />
    </AbsoluteFill>
  );
};

// s09 — l'augmentation promise
export const Patron: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const bip = (p.s.s09b ?? 70) + 2;
  const promet = mot(p, "s09", 4); // « augmentation »
  const dos = jointWorld({ x: 820, y: 1560, scale: 1.1, facing: -1, pose: { ...POSES.debout, armBack: [-40, -40] } }, "handBack");
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Bureau />
        <Svg>
          <Autre f={f} x={820} {...PATRON} pose={{ ...POSES.pointe, armBack: [-40, -40] }}
            expr={exprAt(f, [[0, SOURIRE_FORCE], [bip, "inquiet"]])} />
          <Heros f={f} pose={POSES.debout} expr={exprAt(f, [[0, "neutre"], [promet, "joie"], [bip, BLASE]])} />
        </Svg>
      </Camera>
      <Parole f={f - promet} x={820} y={860} text="+ 10 % !" color={C.plus} size={70} />
      {f >= bip && (
        <div style={{
          position: "absolute", left: dos.x - 40, top: dos.y - 70, fontSize: 90,
          transform: `scale(${spring({ frame: f - bip - 6, fps: FPS, config: { damping: 10 } })})`,
        }}>🤞</div>
      )}
    </AbsoluteFill>
  );
};

// s09c — tu postules ailleurs
export const Postule: React.FC<PlanProps> = (p) => {
  const { f } = p;
  const clic = mot(p, "s09c", 1) + 4;
  const ok = f >= clic;
  const cx = interpolate(f, [0, clic - 2], [820, 560], { extrapolateRight: "clamp" });
  const cy = interpolate(f, [0, clic - 2], [1260, 1090], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <FondNuit />
      <div style={{ position: "absolute", left: 140, top: 560, width: 800, height: 620, background: "#F2ECDF", borderRadius: 24, fontFamily: FONT,
        boxShadow: "0 30px 60px rgba(0,0,0,0.5)", padding: 50, color: "#1F2A44" }}>
        <div style={{ fontWeight: 600, fontSize: 30, opacity: 0.6 }}>OFFRE D'EMPLOI</div>
        <div style={{ fontWeight: 900, fontSize: 62, marginTop: 10 }}>Même poste,</div>
        <div style={{ fontWeight: 900, fontSize: 62, color: C.plus }}>+ 20 % de salaire</div>
        <div style={{ fontWeight: 600, fontSize: 32, opacity: 0.7, marginTop: 14 }}>Prise de poste : lundi</div>
        <div style={{
          marginTop: 60, height: 110, borderRadius: 20, background: ok ? C.plus : C.sweatBleu, color: "white", fontWeight: 900, fontSize: 48,
          display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${f >= clic && f < clic + 4 ? 0.96 : 1})`,
        }}>{ok ? "CANDIDATURE ENVOYÉE ✓" : "POSTULER"}</div>
      </div>
      <svg width={W} height={1920} style={{ position: "absolute" }}>
        <path d={`M ${cx} ${cy} l 0 70 l 18 -16 l 14 30 l 12 -6 l -14 -30 l 24 -2 Z`} fill="white" stroke="#0B0B10" strokeWidth={4} />
      </svg>
      <Sfx at={clic} name="ding" volume={0.5} />
    </AbsoluteFill>
  );
};

// s10 — la petite sœur couverte de chocolat
const Gateau: React.FC = () => (
  <g>
    <rect x={560} y={1400} width={300} height={22} fill="#5A3A2A" />
    <rect x={590} y={1422} width={18} height={140} fill="#4A3024" />
    <rect x={812} y={1422} width={18} height={140} fill="#4A3024" />
    <ellipse cx={710} cy={1396} rx={110} ry={20} fill="#E9E6DF" />
    <path d="M 630 1390 L 630 1320 Q 710 1300 790 1320 L 790 1390 Z" fill="#6B3A1E" />
    <path d="M 710 1318 L 790 1320 L 790 1390 L 710 1392 Z" fill="#E9E6DF" opacity={0.0} />
    <path d="M 712 1316 L 792 1322 L 792 1392 L 712 1386 Z" fill="#3A2214" />
    <ellipse cx={670} cy={1318} rx={46} ry={12} fill="#8A4E2A" />
  </g>
);

export const Soeur: React.FC<PlanProps> = (p) => {
  const { f, d } = p;
  const parle = p.s.s10b ?? 50;
  const bip = (p.s.s10c ?? 75) + 2;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06}>
        <Salon />
        <Svg>
          <Gateau />
          <Autre f={f} x={900} y={1580} scale={0.72} {...SOEUR} pose={P.mainsDos}
            expr={exprAt(f, [[0, "neutre"], [parle, INNOCENT], [bip, "inquiet"]])} />
          <Heros f={f} x={260} pose={f < bip ? P.brasCroises : POSES.pointe}
            expr={exprAt(f, [[0, "concentre"], [bip, "sournois"]])} />
        </Svg>
      </Camera>
      <Parole f={f - parle} x={760} y={1080} text="C'EST PAS MOI !" color="#2C4BA0" size={52} />
    </AbsoluteFill>
  );
};

// s12 — les gens mentent tout le temps
export const Foule: React.FC<PlanProps> = ({ f, d }) => {
  const gens: [number, number, number, React.ComponentProps<typeof Stickman>["outfit"]][] = [
    [120, 1480, 0.75, "aucun"], [330, 1450, 0.7, "chemise"], [760, 1450, 0.7, "costume"], [960, 1480, 0.75, "sweatRouge"],
    [230, 1620, 0.95, "sweatVert"], [860, 1620, 0.95, "aucun"],
  ];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.07}>
        <Bureau blur={20} />
        <Assombrir a={0.25} />
        <Svg>
          {gens.map(([x, y, s, outfit], i) => (
            <Autre key={i} f={f} x={x} y={y} scale={s} outfit={outfit} rims={FROID} facing={x > 540 ? -1 : 1} seed={i + 2}
              pose={i % 2 ? POSES.pointe : POSES.debout} expr={exprAt(f, [[0, i % 3 ? SOURIRE_FORCE : "joie"]])} />
          ))}
          <Heros f={f} x={540} y={1700} scale={1.2} pose={POSES.debout} expr={exprAt(f, [[0, "inquiet"]])} />
        </Svg>
      </Camera>
      {gens.map(([x, y, s], i) => {
        const at = 4 + i * 6;
        const k = spring({ frame: f - at, fps: FPS, config: { damping: 11, stiffness: 260 } });
        if (f < at) return null;
        return (
          <div key={i} style={{
            position: "absolute", left: x, top: y - 700 * s, transform: `translate(-50%, -50%) scale(${k})`, background: C.moins, color: "white",
            fontFamily: FONT, fontWeight: 900, fontSize: 40, padding: "6px 18px", borderRadius: 14,
          }}>BIP</div>
        );
      })}
    </AbsoluteFill>
  );
};

// s13 — « Joli pull ! »
export const Pull: React.FC<PlanProps> = ({ f, d, s }) => {
  const bip = (s.s13b ?? 30) + 2;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1.02} to={1.06}>
        <Bureau />
        <Svg>
          <Autre f={f} x={800} {...COLLEGUE} pose={POSES.pointe} expr={exprAt(f, [[0, SOURIRE_FORCE]])} />
          <Heros f={f} outfit="pull" pose={poseAt(f, FPS, [[0, "debout"], [bip, { ...POSES.debout, head: 16 }]])}
            expr={exprAt(f, [[0, "joie"], [bip, BLASE]])} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// s13c — « Trop bien, ta soirée ! »
export const Soiree: React.FC<PlanProps> = ({ f, d, s }) => {
  const bip = (s.s13d ?? 40) + 2;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Salon />
        <Confettis f={0} n={40} />
        <Svg>
          <ellipse cx={180} cy={760} rx={60} ry={74} fill={C.jaune} opacity={0.85} />
          <line x1={180} y1={834} x2={200} y2={1100} stroke="#CFC8BA" strokeWidth={3} />
          <Autre f={f} x={300} {...AMIE} pose={{ ...POSES.debout, armFront: [150 + Math.sin(f / 3) * 15, 10] }}
            expr={exprAt(f, [[0, SOURIRE_FORCE]])} />
          <Heros f={f} x={800} facing={-1} pose={POSES.debout} expr={exprAt(f, [[0, "joie"], [bip, BLASE]])}
            tete={<path d={`M ${-30} ${-82} L 10 -190 L 50 -78 Z`} fill={C.turquoise} />} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// s13e — « Je t'écoute, vas-y. »
export const Ecoute: React.FC<PlanProps> = ({ f, d, s }) => {
  const bip = (s.s13f ?? 40) + 2;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.05}>
        <Restaurant />
        <Svg>
          <Autre f={f} x={800} {...POTE} pose={P.telephone} expr={BLASE} held={<Telephone />} />
          <Heros f={f} pose={f < bip ? { ...POSES.pointe, armFront: [70 + Math.sin(f / 3) * 15, 40] } : POSES.debout}
            expr={exprAt(f, [[0, "joie"], [bip, BLASE]])} />
          <rect x={470} y={1290} width={22} height={270} fill="#1A1014" />
          <ellipse cx={481} cy={1290} rx={150} ry={26} fill="#6E4A3A" />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// s13g — ta mère, à deux heures du matin
export const Mere: React.FC<PlanProps> = ({ f, d, s }) => {
  const bip = (s.s13i ?? 80) + 2;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.06}>
        <Salon nuit />
        <Svg>
          {/* horloge */}
          <g transform="translate(540 760)">
            <circle r={70} fill="#E9E6DF" stroke="#2A2026" strokeWidth={10} />
            <line x1={0} y1={0} x2={34} y2={-22} stroke="#1F2A44" strokeWidth={9} strokeLinecap="round" />
            <line x1={0} y1={0} x2={0} y2={-54} stroke="#1F2A44" strokeWidth={6} strokeLinecap="round" />
          </g>
          {/* chaise, table, ordinateur */}
          <rect x={900} y={1250} width={24} height={310} fill="#2A2026" />
          <rect x={760} y={1380} width={170} height={20} fill="#2A2026" />
          <Autre f={f} x={830} y={1500} {...MERE} pose={{ ...POSES.assis, armFront: [70, 30], head: 6 }} expr={FATIGUE} />
          <rect x={430} y={1340} width={360} height={24} fill="#4A3A34" />
          <rect x={460} y={1364} width={18} height={196} fill="#3A2A24" />
          <rect x={740} y={1364} width={18} height={196} fill="#3A2A24" />
          <path d="M 560 1340 L 600 1230 L 720 1230 L 690 1340 Z" fill="#9BA3B5" />
          <ellipse cx={660} cy={1260} rx={160} ry={110} fill="#9FD3F5" opacity={0.15} />
          <rect x={480} y={1300} width={40} height={40} rx={6} fill="#E9E6DF" />
          <Heros f={f} x={200} pose={POSES.debout} expr={exprAt(f, [[0, "neutre"], [bip, "inquiet"]])} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// s14 — plus de deux cents bips par jour
export const Compteur: React.FC<PlanProps> = ({ f, d }) => {
  const n = Math.round(ease(f, 4, d - 6, 0, 213));
  const cols = 18;
  return (
    <AbsoluteFill>
      <FondNuit />
      <div style={{ position: "absolute", top: 520, width: W, textAlign: "center", fontFamily: FONT }}>
        <div style={{ fontWeight: 900, fontSize: 210, color: C.moins, textShadow: `0 0 60px ${C.moins}88`, fontVariantNumeric: "tabular-nums" }}>{n}</div>
        <div style={{ fontWeight: 800, fontSize: 56, color: "white", letterSpacing: 3, marginTop: -10 }}>BIPS PAR JOUR</div>
      </div>
      <Svg>
        {Array.from({ length: 216 }).map((_, i) => (
          <circle key={i} cx={130 + (i % cols) * 48.5} cy={950 + Math.floor(i / cols) * 34} r={12}
            fill={i < n ? C.moins : "rgba(255,255,255,0.08)"} />
        ))}
      </Svg>
      <Sfx at={4} name="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
};

// s15 — tu arrêtes de poser des questions
export const Questions: React.FC<PlanProps> = ({ f, d }) => {
  const pos = [[250, 820], [780, 760], [870, 1100], [180, 1130]];
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.08}>
        <Salon blur={18} nuit />
        <Assombrir a={0.2} />
        <Svg>
          <Stickman {...GROS_PLAN} pose={withLean(POSES.debout, breathe(f, 0.6))} expr={exprAt(f, [[0, "inquiet"], [24, BLASE]])} blink={blinkAt(f)} />
        </Svg>
      </Camera>
      {pos.map(([x, y], i) => {
        const pop = 6 + i * 7;
        const a = interpolate(f, [0, 4, pop, pop + 5], [0, 1, 1, 0], { extrapolateRight: "clamp" });
        const sc = interpolate(f, [pop, pop + 5], [1, 1.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, fontFamily: FONT, fontWeight: 900, fontSize: 130, color: C.jaune,
            opacity: a, transform: `translate(-50%, -50%) scale(${sc}) rotate(${i % 2 ? 10 : -10}deg)` }}>?</div>
        );
      })}
    </AbsoluteFill>
  );
};

// s15b — tu n'as plus envie d'entendre les réponses
export const Seul: React.FC<PlanProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Camera f={f} d={d} from={1.06} to={1}>
      <Salon nuit />
      <Assombrir a={0.25} />
      <Svg>
        <rect x={180} y={1060} width={640} height={280} rx={44} fill="#3B3550" />
        <rect x={150} y={1300} width={700} height={150} rx={36} fill="#463F5E" />
        <rect x={120} y={1200} width={110} height={250} rx={40} fill="#3B3550" />
        <rect x={190} y={1450} width={26} height={70} fill="#1C1826" />
        <rect x={780} y={1450} width={26} height={70} fill="#1C1826" />
        <Stickman x={420} y={1440} scale={1.1} pose={withLean({ ...POSES.assis, head: 12, armFront: [30, 40] }, breathe(f, 0.6))} expr={BLASE}
          blink={blinkAt(f)} tete={<Casque />} rims={[{ dx: -11, dy: -8, color: "#8FB3E8" }]} />
      </Svg>
    </Camera>
    {[0, 1].map((i) => (
      <div key={i} style={{ position: "absolute", left: 610 + i * 60, top: 870 - ((f + i * 15) % 30) * 3, fontSize: 60, color: "#8FB3E8",
        opacity: interpolate((f + i * 15) % 30, [0, 6, 24, 30], [0, 0.8, 0.8, 0]) }}>♪</div>
    ))}
  </AbsoluteFill>
);

// s16 / s17 — devant le miroir
export const Miroir: React.FC<PlanProps> = ({ f, d, s }) => {
  const parle = s.s16b ?? 50;
  const bip = (s.s17 ?? 80) + 2;
  const vacille = f >= bip && f < bip + 14 && (f - bip) % 4 < 2;
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.1} origin="50% 40%">
        <SalleDeBain />
        <Svg>
          <defs>
            <clipPath id="glace"><rect x={200} y={560} width={680} height={780} rx={30} /></clipPath>
            <linearGradient id="reflet" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#BFD6DE" />
              <stop offset="1" stopColor="#7E98A2" />
            </linearGradient>
          </defs>
          <rect x={300} y={480} width={480} height={26} rx={13} fill={vacille ? "#5A6A70" : "#F2FAFF"} />
          <rect x={186} y={546} width={708} height={808} rx={40} fill="#C9D3D6" />
          <rect x={200} y={560} width={680} height={780} rx={30} fill="url(#reflet)" />
          <g clipPath="url(#glace)">
            <rect x={200} y={560} width={680} height={780} fill="#3A4E56" opacity={vacille ? 0.75 : 0.45} />
            <Stickman x={560} y={2050} scale={2.1} facing={-1} shadow={false} pose={withLean(POSES.debout, breathe(f, 0.5))}
              expr={exprAt(f, [[0, "neutre"], [parle, SOURIRE_FORCE], [bip, "inquiet"]])} blink={blinkAt(f)}
              rims={[{ dx: 12, dy: -9, color: C.liserePeche }]} />
            <path d="M 260 600 L 420 600 L 260 820 Z" fill="white" opacity={0.12} />
          </g>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// s18 — carte titre
export const Titre: React.FC<PlanProps> = ({ f }) => {
  const s = spring({ frame: f - 4, fps: FPS, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      <div style={{ position: "absolute", top: 640, width: W, textAlign: "center", fontFamily: FONT }}>
        <div style={{ fontWeight: 800, fontSize: 64, color: "white", letterSpacing: 2, opacity: Math.min(1, f / 6) }}>ET SI TU SAVAIS TOUJOURS</div>
        <div style={{
          fontWeight: 900, fontSize: 118, lineHeight: 1.02, color: C.jaune, marginTop: 20, padding: "0 70px",
          textShadow: `0 0 40px ${C.jaune}77`, transform: `scale(${s})`,
        }}>
          QUAND ON TE&nbsp;MENT&nbsp;?
        </div>
      </div>
      <Sfx at={0} name="whoosh" volume={0.6} />
    </AbsoluteFill>
  );
};

// s19 — la grand-mère prend ta main
const Fauteuil: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 70} y={1020} width={230} height={420} rx={50} fill="#6E3A3E" />
    <rect x={x - 120} y={1330} width={320} height={130} rx={36} fill="#7E4448" />
    <rect x={x - 130} y={1240} width={70} height={220} rx={30} fill="#5E3034" />
    <rect x={x - 100} y={1460} width={24} height={100} fill="#2A1A1C" />
    <rect x={x + 150} y={1460} width={24} height={100} fill="#2A1A1C" />
  </g>
);

const SceneMamie: React.FC<{ f: number; d: number; mamieExpr: Expression; herosExpr: Expression; zoom?: [number, number]; chaud?: number }> = ({
  f, d, mamieExpr, herosExpr, zoom = [1, 1.06], chaud = 0,
}) => {
  const heros = { x: 330, y: 1560, scale: 1.1, pose: { ...P.tendMain, crouch: 70, legFront: [40, -60] as [number, number] } };
  const main = jointWorld(heros, "handFront");
  const mamiePose: Pose = P.assisMain;
  const ref = jointWorld({ x: 0, y: 1440, scale: 1.05, facing: -1, pose: mamiePose }, "handFront");
  const mx = main.x - ref.x;
  return (
    <Camera f={f} d={d} from={zoom[0]} to={zoom[1]}>
      <Salon />
      <AbsoluteFill style={{ background: `rgba(255,170,90,${chaud})`, mixBlendMode: "soft-light" }} />
      <Svg>
        <Fauteuil x={mx + 30} />
        <Stickman x={mx} y={1440 + (main.y - (ref.y))} scale={1.05} facing={-1} {...MAMIE} pose={withLean(mamiePose, breathe(f, 0.5))}
          expr={mamieExpr} blink={blinkAt(f, 2)} />
        <Stickman {...heros} pose={withLean(heros.pose, breathe(f, 0.6))} expr={herosExpr} blink={blinkAt(f)} />
      </Svg>
    </Camera>
  );
};

export const Mamie: React.FC<PlanProps> = ({ f, d, s }) => {
  const parle = s.s19b ?? 60;
  return (
    <AbsoluteFill>
      <SceneMamie f={f} d={d} mamieExpr={exprAt(f, [[0, DOUX], [parle, "joie"]])} herosExpr={exprAt(f, [[0, "neutre"], [parle + 20, "inquiet"]])} />
    </AbsoluteFill>
  );
};

const EXPRESSIONS_JOIE: Expression = { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "sourire" };

// s20 — tu attends le bip… rien.
export const Attente: React.FC<PlanProps> = ({ f, d, s }) => {
  const rien = s.s20b ?? 50;
  const chaud = ease(f, rien, rien + 20, 0, 0.35);
  return (
    <AbsoluteFill>
      <Camera f={f} d={d} from={1} to={1.12}>
        <Salon blur={20} />
        <Assombrir a={0.3 - chaud * 0.6} />
        <AbsoluteFill style={{ background: `rgba(255,170,90,${chaud})`, mixBlendMode: "soft-light" }} />
        <Svg>
          <Stickman {...GROS_PLAN} pose={withLean(POSES.debout, breathe(f, 0.4))} blink={f < rien ? 0 : blinkAt(f)}
            expr={exprAt(f, [[0, "inquiet"], [rien + 4, DOUX], [rien + 18, "joie"]])} />
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// s21 — le plus beau silence de ta vie
export const Silence: React.FC<PlanProps> = ({ f, d }) => (
  <AbsoluteFill>
    <SceneMamie f={f} d={d} mamieExpr={EXPRESSIONS_JOIE} herosExpr={EXPRESSIONS_JOIE} zoom={[1.1, 1]} chaud={0.3} />
  </AbsoluteFill>
);
