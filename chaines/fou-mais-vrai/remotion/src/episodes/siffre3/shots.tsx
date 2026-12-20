import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import type { PostSettings } from '../../lib/post3d';
import { CamSpec } from '../../lib/rig3d';
import { C } from '../../lib/theme';
import { Act, Cast, V3, cam, dist, ease, lin, move, shaken, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { FONT } from '../../ui/fonts';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { handWorld } from '../sieste3/objets';
import { LOOKS } from './cast';
import { CAL, Camp, CampProps, Coupe, Grotte, GrotteProps, MI, PHONE, TABLE, TABLEAU_C } from './Decors';
import { Cahier, Calendrier, Chrono, Combine, Duvet, Envol, Fusee, Horloge, Montre } from './objets';

// Épisode 8 en 3D : Michel Siffre, deux mois sans montre au fond du gouffre de Scarasson (1962).
// Grammaire : references/grammaire-ricksclips.md ; jeu : references/style-personnages-ricksclips.md.
// Trois décors (Decors.tsx) : la grotte (glacier, tente, téléphone), le camp de l'équipe à l'entrée
// (jour ou nuit), la montagne en coupe.

const GROTTE: PostSettings = { bloom: 0.8, bloomThreshold: 0.8, saturation: 0.2, contrast: 0.2, vignette: 1.1, focusRange: 1.8, bokeh: 4 };
const JOUR: PostSettings = { bloom: 0.45, bloomThreshold: 0.88, saturation: 0.15, contrast: 0.12, vignette: 0.7, focusRange: 2.5, bokeh: 4 };
const NUIT: PostSettings = { bloom: 1.0, bloomThreshold: 0.75, saturation: 0.25, contrast: 0.18, vignette: 1.0, focusRange: 3, bokeh: 3 };

type SceneP = { c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; children?: React.ReactNode };
const Gr: React.FC<SceneP & { k?: Omit<GrotteProps, 'frame'> }> = ({ c, f, focus, post, acts = [], k = {}, children }) => (
  <Scene3D cam={c} post={{ ...GROTTE, focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={0.12}>
    <Grotte frame={f} {...k} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Cp: React.FC<SceneP & { k?: Omit<CampProps, 'frame'> }> = ({ c, f, focus, post, acts = [], k = {}, children }) => (
  <Scene3D cam={c} post={{ ...(k.nuit ? NUIT : JOUR), focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={k.nuit ? 0.15 : 0.35}>
    <Camp frame={f} {...k} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Mt: React.FC<SceneP> = ({ c, f, focus, post, acts = [], children }) => (
  <Scene3D cam={c} post={{ ...JOUR, focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={0.3}>
    <Coupe frame={f} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

const yawTo = (c: CamSpec, at: V3) => Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// Étiquette de nom
const NameTag: React.FC<{ k: number; name: string; role: string; y?: number }> = ({ k, name, role, y = 170 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 58, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 800, fontSize: 36, color: '#B0322A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// Combiné à l'oreille (main droite près de la tête de la marionnette toon)
const EAR = { x: 80, y: -300 };
const telAct = (who: string, at: V3, c: CamSpec, expr: Act['expr'], extra: Partial<Act> = {}): Act => ({
  who, at, h: 1.6, expr, seed: 3, face: yawTo(c, at), hands: { r: EAR, l: { x: -50, y: -160 } }, ...extra,
});
const HandsetAt: React.FC<{ at: V3; c: CamSpec; h?: number; hand?: { x: number; y: number } }> = ({ at, c, h = 1.6, hand = EAR }) => (
  <Combine at={handWorld(at, h, yawTo(c, at), hand, 0.05)} rot={[0, yawTo(c, at), 0.35]} s={1.1} />
);

// ===== L0 — « Le téléphone sonne au fond d'un gouffre… »
const OUV_A = cam([0.75, 1.3, 3.6], [0.3, 0.95, 0.1], 42);
const OUV_B = cam([0.65, 1.2, 2.9], [0.3, 0.9, 0.1], 42);
const Ouverture: React.FC<ShotProps> = ({ f, d }) => {
  const c = shaken(move(OUV_A, OUV_B, ease(f, 0, d + 10)), f, 2, 0.02, 20);
  return (
    <AbsoluteFill>
      <Gr c={c} f={f} k={{ ring: 1, lamp: 0.5 }} focus={PHONE} post={{ focusRange: 1.6 }} acts={[
        { who: 'michel', at: [0.12, 0, -0.15], h: 1.6, expr: f < 18 ? 'endormi' : 'choc', seed: 2, gest: f < 18 ? undefined : 'tete', tilt: 8 },
      ]} />
      <Bam k={pop(f, 3)} text="DRIIING !" x={700} y={1050} rot={-7} />
    </AbsoluteFill>
  );
};

// « Michel, c'est fini, tu peux remonter » : en haut, l'équipe, tout sourire
const APPEL = cam([0.45, 1.3, 2.4], [0.45, 1.15, -0.4], 42);
const R_AT: V3 = [0.55, 0, -0.4];
const Appel: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(APPEL, { ...APPEL, pos: [0.4, 1.28, 2.0] }, ease(f, 0, d));
  return (
    <Cp c={c} f={f} k={{ handset: false }} focus={add(R_AT, [0, 1.3, 0])} acts={[
      telAct('radio', R_AT, c, 'joie', { talk: true, tilt: -8 }),
      { who: 'notes', at: [-0.35, 0, -0.9], h: 1.55, expr: 'grin', seed: 6, gest: 'bras', laugh: true },
    ]}>
      <HandsetAt at={R_AT} c={c} />
    </Cp>
  );
};

// ===== L1 — « Sauf que pour Michel, on est le 20 août… »
const MCLOSE = (dx = 0) => cam([0.15 + dx, 1.4, 2.25], [0.05, 1.15, 0.3], 40);
const Croit: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(1, '20');
  const c = move(MCLOSE(0.05), MCLOSE(-0.02), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Gr c={c} f={f} k={{ handset: false }} focus={[0, 1.3, 0.3]} post={{ focusRange: 0.7 }} acts={[telAct('michel', MI, c, f < at ? 'pense' : 'grin', { tilt: f < at ? 12 : -6, talk: f > at && f < at + 30 })]}>
        <HandsetAt at={MI} c={c} />
      </Gr>
      <Card k={pop(f, at)} text="20 AOÛT ?" y={260} rot={-4} />
    </AbsoluteFill>
  );
};
// « … pas le 14 septembre » : en haut, le calendrier dit autre chose
const CAL_UP: V3 = [0.05, 0.92, 0.12];
const Vrai: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.15, 1.15, 1.3], [0.12, 0.98, 0.0], 40), cam([0.12, 1.08, 0.95], [0.1, 0.95, 0.05], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Cp c={c} f={f} k={{ handset: false }} focus={CAL_UP} post={{ focusRange: 0.6, bloom: 0.3 }} acts={[telAct('radio', R_AT, c, 'malin', { tilt: 10 })]}>
        <HandsetAt at={R_AT} c={c} />
        <Calendrier at={CAL_UP} jour="14" mois="SEPTEMBRE" rot={[-0.1, 0, 0]} s={1.1} />
      </Cp>
      <Card k={pop(f, cue(1, '14') - 4)} text="14 SEPTEMBRE" y={230} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L2 — « Il vient de perdre presque un mois. »
const Perdu: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(2, 'mois');
  const c = shaken(move(cam([0.0, 1.4, 2.6], [-0.1, 1.0, -0.3], 44), cam([-0.05, 1.35, 2.2], [-0.15, 0.95, -0.4], 44), ease(f, 0, d)), f, at, 0.04);
  return (
    <AbsoluteFill>
      <Gr c={c} f={f} k={{ handset: false }} focus={MI} acts={[{ who: 'michel', at: MI, h: 1.6, expr: f < at ? 'inquiet' : 'choc', seed: 2, gest: f < at ? 'menton' : 'tete', tilt: f < at ? 10 : -4 }]}>
        <Calendrier at={CAL} jour="20" mois="AOÛT" s={1.3} rot={[-0.1, 0.2, 0]} />
        <Envol at={add(CAL, [0, 0.1, 0.1])} t={lin(f, at - 6, at + 40)} n={10} />
      </Gr>
      <Card k={pop(f, at)} text="− 25 JOURS" y={240} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Tout commence deux mois plus tôt, en juillet 1962. » (fondu)
const JUIL_M0: V3 = [1.6, 0, 1.0];
const JUIL_M1: V3 = [-0.9, 0, -2.0];
const Juillet: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.6, 1.8, 5.2], [0.0, 1.0, -1.0], 46), cam([1.0, 1.6, 4.4], [-0.4, 1.0, -1.4], 46), ease(f, 0, d));
  const p = walkTo(JUIL_M0, JUIL_M1, f, 0, d + 20);
  return (
    <AbsoluteFill>
      <Cp c={c} f={f} focus={p} acts={[
        { who: 'michelJuillet', at: p, h: 1.6, expr: 'grin', seed: 2, walk: true, gest: 'invite', tilt: -6 },
        { who: 'radio', at: [0.6, 0, -0.5], h: 1.6, expr: 'joie', seed: 4, gest: 'leve' },
        { who: 'chrono', at: [1.5, 0, -0.9], h: 1.62, expr: 'grin', seed: 5, gest: 'leve', tilt: 8 },
      ]} />
      <Card k={pop(f, 8)} text="JUILLET 1962" sub="Alpes, frontière franco-italienne" y={210} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Michel Siffre a vingt-trois ans… »
const NOM_AT: V3 = [0.0, 0, 0.6];
const Nom: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.1, 1.4, 2.4], [0.0, 1.15, 0.6], 40), cam([0.05, 1.38, 2.0], [0.0, 1.15, 0.6], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Cp c={c} f={f} focus={add(NOM_AT, [0, 1.3, 0])} post={{ focusRange: 1 }} acts={[{ who: 'michelJuillet', at: NOM_AT, h: 1.6, expr: f < 30 ? 'grin' : 'malin', seed: 2, gest: 'explique', talk: true, tilt: -8 }]} />
      <NameTag k={pop(f, 6)} name="MICHEL SIFFRE" role="géologue, 23 ans" />
    </AbsoluteFill>
  );
};

// « il descend à une centaine de mètres sous terre » : la montagne en coupe, on suit le boyau
const PATH: V3[] = [[-0.6, 1.45, 0.08], [-0.5, -1.5, 0.08], [-0.9, -3, 0.08], [-0.3, -4.6, 0.08], [-0.7, -6.2, 0.08], [0.0, -7.8, 0.08], [-0.3, -9.0, 0.08], [0.2, -9.8, 0.08], [0.5, -10.95, 0.08]];
const along = (t: number): V3 => {
  const s = Math.max(0, Math.min(0.9999, t)) * (PATH.length - 1);
  const i = Math.floor(s), k = s - i;
  const a = PATH[i], b = PATH[i + 1];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2]];
};
const Descente: React.FC<ShotProps> = ({ f, d }) => {
  const t = ease(f, 4, d - 4);
  const p = along(t);
  const c = cam([p[0] + 0.3, p[1] + 0.5, 3.4], [p[0] + 0.2, p[1] + 0.1, 0], 44);
  const depth = Math.round(t * 120);
  return (
    <AbsoluteFill>
      <Mt c={c} f={f} focus={p} post={{ focusRange: 3 }} acts={[{ who: 'michel', at: [p[0], p[1] - 0.15, 0.12], h: 0.45, expr: 'grin', seed: 2, gest: 'bras', shadow: false }]} />
      <Card k={pop(f, 4)} text={`− ${depth} m`} y={250} rot={-3} />
    </AbsoluteFill>
  );
};
// « dans le gouffre de Scarasson, dans les Alpes » : la coupe entière
const Scarasson: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.4, -9.4, 4.5], [0.4, -10.0, 0], 44), cam([0.2, -4.5, 17], [0.1, -4.6, 0], 50), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Mt c={c} f={f} focus={[0, -5, 0]} post={{ focusRange: 20 }} acts={[{ who: 'michel', at: [0.6, -10.95, 0.12], h: 0.45, expr: 'joie', seed: 2, gest: 'bras', shadow: false }]} />
      <NameTag k={pop(f, 10)} name="GOUFFRE DE SCARASSON" role="≈ 100 m sous terre" y={190} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Au fond : un glacier, une petite tente, une lampe… et pas de montre. »
const Glacier: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = f / 160 - 0.35;
  const c = cam([Math.sin(a) * 4.4, 2.0, -0.6 + Math.cos(a) * 4.4], [-0.2, 0.7, -0.5], 50);
  const lampOn = f >= cue(5, 'lampe') ? 1 : 0.15;
  return (
    <Gr c={c} f={f} k={{ lamp: lampOn }} focus={MI} post={{ focusRange: 4 }} acts={[{ who: 'michel', at: MI, h: 1.6, expr: 'joie', seed: 2, gest: 'invite', tilt: -6 }]} />
  );
};
const TENT_IN: V3 = [-0.85, -0.42, 0.5];
const Tente: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.1, 1.2, 3.2], [-0.85, 0.65, 0.3], 44), cam([-0.25, 1.1, 2.8], [-0.85, 0.65, 0.4], 44), ease(f, 0, d));
  const lampOn = f >= cue(5, 'lampe') ? 1 : 0.15;
  return (
    <AbsoluteFill>
      <Gr c={c} f={f} k={{ lamp: lampOn }} focus={add(TENT_IN, [0, 0.9, 0])} post={{ focusRange: 1.2 }} acts={[{ who: 'michel', at: TENT_IN, h: 1.6, pose: 'assis', expr: f >= cue(5, 'lampe') ? 'grin' : 'neutre', seed: 2, gest: 'lit', tilt: 6 }]}>
        <Duvet at={[TENT_IN[0], 0, TENT_IN[2]]} />
      </Gr>
      <Bam k={pop(f, cue(5, 'lampe'))} text="CLIC !" x={720} y={780} rot={8} />
    </AbsoluteFill>
  );
};
// « … et pas de montre » : le poignet nu
const WRIST = { x: -60, y: -290 };
const MontreP: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(MCLOSE(0.08), { ...MCLOSE(0.0), pos: [0.05, 1.38, 2.0] }, ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Gr c={c} f={f} focus={[0, 1.25, 0.3]} post={{ focusRange: 0.7 }} acts={[{ who: 'michel', at: MI, h: 1.6, expr: f < 14 ? 'pense' : 'inquiet', seed: 2, hands: { l: WRIST, r: { x: 30, y: -200 } }, tilt: 14, look: { x: -14, y: 6 }, face: yawTo(c, MI) }]} />
      <Bam k={pop(f, 12)} text="?" x={320} y={560} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Pas de soleil, pas d'horloge, rien. »
const Rien: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.2, 1.5, 2.6], [0, 1.0, 0.3], 44), cam([0.6, 3.6, 7.5], [0, 0.8, -0.5], 50), ease(f, 0, d + 10));
  return <Gr c={c} f={f} k={{ lamp: 0.6 }} focus={MI} post={{ focusRange: 3 }} acts={[{ who: 'michel', at: MI, h: 1.6, expr: 'blase', seed: 2, gest: 'hanches', tilt: -10 }]} />;
};
// « Il fait froid… les pieds mouillés » : il grelotte, puis on descend sur ses pieds dans la flaque
const Froid: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pied = cue(6, 'pieds');
  const PUD: V3 = [0.15, 0, 0.75];
  const c = move(cam([0.3, 1.4, 2.9], [0.15, 1.2, 0.75], 42), cam([0.45, 0.55, 2.3], [0.15, 0.25, 0.75], 42), ease(f, pied - 25, pied + 5));
  const jit: V3 = [Math.sin(f * 2.3) * 0.012, 0, 0];
  return (
    <AbsoluteFill>
      <Gr c={c} f={f} focus={PUD} post={{ focusRange: 1.2 }} acts={[{ who: 'michel', at: add(PUD, jit), h: 1.6, expr: f < pied ? 'inquiet' : 'grimace', seed: 2, hands: { l: { x: -40, y: -200 }, r: { x: 40, y: -205 } }, tilt: Math.sin(f * 1.7) * 3, flush: 0 }]} />
      <Bam k={pop(f, 6)} text="BRRR !" x={540} y={470} rot={-6} />
      <Bam k={pop(f, pied + 2)} text="PLOC" x={760} y={1150} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Son seul lien avec le monde : un téléphone… »
const Fil: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.0, 1.0, 1.7], [0.6, 0.65, 0.25], 40), cam([0.9, 1.3, 2.9], [0.5, 1.25, -0.5], 46), ease(f, 6, d));
  return <Gr c={c} f={f} k={{ lamp: 1 }} focus={PHONE} post={{ focusRange: 3 }} acts={[{ who: 'michel', at: [0.05, 0, 0.0], h: 1.6, expr: 'pense', seed: 2, gest: 'montreD', tilt: -10, look: { x: 12, y: -8 } }]}>
    <pointLight position={[1.3, 1.6, 0.9]} intensity={4} distance={6} decay={1.5} color="#ffbf70" />
  </Gr>;
};
// « … relié à une équipe postée à l'entrée »
const Equipe: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([2.2, 2.4, 4.6], [-0.6, 0.8, -1.6], 46), cam([1.8, 2.0, 3.8], [-0.4, 0.8, -1.4], 46), ease(f, 0, d));
  return (
    <Cp c={c} f={f} k={{ tableau: true }} focus={TABLE} post={{ focusRange: 5 }} acts={[
      { who: 'radio', at: R_AT, h: 1.6, expr: 'grin', seed: 4, gest: 'montreG', tilt: 6 },
      { who: 'chrono', at: [-0.2, 0, -0.5], h: 1.62, expr: 'neutre', seed: 5, gest: 'hanches' },
      { who: 'notes', at: [1.3, 0, 0.1], h: 1.55, expr: 'joie', seed: 6, gest: 'ecrit' },
    ]} />
  );
};

// ===== L8 — « Il les appelle quand il se réveille, quand il mange, et avant de dormir. »
const TCAM = (k = 0) => cam([-0.4 - k * 0.1, 1.1, 2.75 - k * 0.3], [-0.85, 0.75, 0.45], 42);
const Boite: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh><cylinderGeometry args={[0.045, 0.045, 0.09, 16]} /><meshStandardMaterial color="#c8c8cc" metalness={0.7} roughness={0.3} /></mesh>
    <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.046, 0.046, 0.05, 16]} /><meshStandardMaterial color="#c8302a" /></mesh>
  </group>
);
const TentPlan: React.FC<{ f: number; c: CamSpec; expr: Act['expr']; lamp?: number; phone?: boolean; can?: boolean; extra?: Partial<Act>; children?: React.ReactNode }> = ({ f, c, expr, lamp = 1, phone = true, can = false, extra = {}, children }) => {
  const face = yawTo(c, TENT_IN);
  const hands = phone ? { r: EAR, l: can ? { x: -70, y: -250 } : { x: -40, y: -180 } } : undefined;
  return (
    <Gr c={c} f={f} k={{ lamp, handset: !phone }} focus={add(TENT_IN, [0, 0.9, 0])} post={{ focusRange: 0.9 }} acts={[{ who: 'michelTente', at: TENT_IN, h: 1.6, pose: 'assis', expr, seed: 2, face, hands, ...extra }]}>
      <Duvet at={[TENT_IN[0], 0, TENT_IN[2]]} />
      {phone && <Combine at={handWorld(TENT_IN, 1.6, face, EAR, 0.05)} rot={[0, face, 0.35]} s={1.1} />}
      {can && <Boite at={handWorld(TENT_IN, 1.6, face, { x: -70, y: -250 }, 0.06)} />}
      {children}
    </Gr>
  );
};
const Reveil: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(8, 'réveille');
  return <TentPlan f={f} c={move(TCAM(0), TCAM(0.5), ease(f, 0, d))} expr={f < at ? 'endormi' : 'joie'} extra={{ talk: f > at, tilt: f < at ? 18 : 0 }} />;
};
const Mange: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <TentPlan f={f} c={move(TCAM(0.6), TCAM(1), ease(f, 0, d))} expr={f % 14 < 7 ? 'grin' : 'joie'} can extra={{ talk: true, tilt: -6 }} />
    <Bam k={pop(f, 4)} text="MIAM" x={360} y={640} rot={-8} />
  </AbsoluteFill>
);
const Dormir: React.FC<ShotProps> = ({ f, d }) => {
  const off = d - 8;
  return <TentPlan f={f} c={move(TCAM(0.3), TCAM(0.8), ease(f, 0, d))} expr={f < 10 ? 'neutre' : 'endormi'} lamp={f < off ? 1 : 0.05} extra={{ tilt: 14 }} />;
};

// ===== L9 — « Mais eux n'ont pas le droit de lui donner l'heure. Jamais. »
const Interdit: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(9, 'jamais');
  const c = move(cam([0.4, 1.35, 2.4], [0.3, 1.1, -0.4], 42), cam([0.35, 1.3, 2.0], [0.3, 1.1, -0.4], 42), ease(f, 0, d));
  const CH: V3 = [0.05, 0, -0.6];
  const face = yawTo(c, CH);
  const watchHand = { x: -110, y: -330 };
  return (
    <AbsoluteFill>
      <Cp c={c} f={f} k={{ handset: false }} focus={add(R_AT, [0, 1.2, 0])} post={{ focusRange: 1.4 }} acts={[
        telAct('radio', R_AT, c, f < at ? 'malin' : 'blase', { tilt: -6, talk: true }),
        { who: 'chrono', at: CH, h: 1.62, expr: 'sournois', seed: 5, face, hands: { l: watchHand, r: { x: 70, y: f >= at ? -330 : -200 } }, tilt: 10 },
      ]}>
        <HandsetAt at={R_AT} c={c} />
        <Montre at={handWorld(CH, 1.62, face, watchHand, 0.07)} rot={[0, face, 0]} s={1.6} />
      </Cp>
      <Card k={pop(f, at)} text="L'HEURE ? INTERDIT !" y={230} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L10 — « À chaque appel, un petit test : compter jusqu'à cent vingt… »
const Compte: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(10, 'compter');
  const cent = cue(10, 'cent');
  const c = move(MCLOSE(0.1), { ...MCLOSE(0.0), pos: [0.08, 1.38, 2.0] }, ease(f, 0, d));
  const n = f < at ? 0 : f >= cent ? 120 : Math.min(9, 1 + Math.floor((f - at) / 9));
  return (
    <AbsoluteFill>
      <Gr c={c} f={f} k={{ handset: false }} focus={[0, 1.3, 0.3]} post={{ focusRange: 0.7 }} acts={[telAct('michel', MI, c, n === 120 ? 'joie' : 'pense', { talk: f > at, tilt: n === 120 ? -6 : 12, hands: { r: EAR, l: { x: -110, y: -330 + (n % 2) * 20 } } })]}>
        <HandsetAt at={MI} c={c} />
      </Gr>
      {n > 0 && <Bam k={1} text={n === 120 ? '… 120 !' : `${n}…`} x={n === 120 ? 560 : 300} y={620} rot={-6} />}
    </AbsoluteFill>
  );
};

// ===== L11 — « En haut, le chronomètre dit cinq minutes. Pour lui, il s'en est passé deux. »
const ChronoP: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(11, 'cinq');
  const CH: V3 = [0.3, 0, 0.4];
  const c = move(cam([0.4, 1.35, 2.6], [0.3, 1.1, 0.4], 40), cam([0.36, 1.32, 2.25], [0.3, 1.1, 0.4], 40), ease(f, 0, d));
  const face = yawTo(c, CH);
  const hand = { x: 30, y: -290 };
  const sec = Math.min(300, (f / Math.max(1, at)) * 300);
  return (
    <AbsoluteFill>
      <Cp c={c} f={f} focus={add(CH, [0, 1.15, 0])} post={{ focusRange: 0.8 }} acts={[{ who: 'chrono', at: CH, h: 1.62, expr: f < at ? 'pense' : 'choc', seed: 5, face, hands: { r: hand, l: { x: -40, y: -170 } }, tilt: 8, look: { x: 10, y: 4 } }]}>
        <Chrono at={handWorld(CH, 1.62, face, hand, 0.08)} rot={[0, face, 0]} s={1.8} sec={sec} />
      </Cp>
      <Card k={pop(f, at)} text="5 MINUTES" y={240} rot={-3} />
    </AbsoluteFill>
  );
};
const Deux: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(11, 'deux');
  const c = move(MCLOSE(-0.05), { ...MCLOSE(0.02), pos: [0.1, 1.38, 2.0] }, ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Gr c={c} f={f} k={{ handset: false }} focus={[0, 1.3, 0.3]} post={{ focusRange: 0.7 }} acts={[telAct('michel', MI, c, 'grin', { tilt: -10, talk: true, hands: { r: EAR, l: { x: -120, y: -340 } } })]}>
        <HandsetAt at={MI} c={c} />
      </Gr>
      <Card k={pop(f, at)} text="2 MINUTES ?" y={240} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Parfois il dort deux heures, parfois dix-huit… »
const Dort: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cue(12, 'deux'), b = cue(12, 'dix-huit');
  const h = f < a ? 0 : f < b ? 2 * lin(f, a, a + 12) : 2 + 16 * lin(f, b, b + 20);
  const c = move(TCAM(0.2), TCAM(0.6), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <TentPlan f={f} c={c} expr="endormi" lamp={0.1} phone={false} extra={{ tilt: 20, hands: { l: { x: -40, y: -190 }, r: { x: 40, y: -190 } } }}>
        <Horloge at={[-1.45, 1.15, -0.2]} r={0.22} h={h + 10} rot={[0, 0.5, 0]} glow />
      </TentPlan>
      <Bam k={pop(f, 4)} text="ZZZ…" x={330} y={560} rot={-8} />
      <Card k={pop(f, a)} text={f < b ? '2 HEURES' : '18 HEURES'} y={240} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Alors de vraies nuits, il les prend pour des siestes… et les jours disparaissent. »
const Sieste: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <TentPlan f={f} c={move(TCAM(0.8), TCAM(0.4), ease(f, 0, d))} expr={f < 12 ? 'endormi' : 'joie'} lamp={1} phone={false} extra={{ gest: f < 12 ? undefined : 'bras', tilt: -8 }} />
    <Card k={pop(f, 14)} text="PETITE SIESTE !" y={240} rot={3} />
  </AbsoluteFill>
);
const Jours: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.25, 0.75, -0.3], CAL, 40), cam([-0.3, 0.8, -0.6], CAL, 40), ease(f, 0, d));
  const jour = String(Math.min(31, 1 + Math.floor(f / 3)));
  return (
    <Gr c={c} f={f} k={{ lamp: 1 }} focus={CAL} post={{ focusRange: 0.5 }}>
      <Calendrier at={CAL} jour={jour} mois="AOÛT" s={1.3} rot={[-0.1, 0.2, 0]} />
      <Envol at={add(CAL, [0, 0.05, 0.1])} t={lin(f, 0, d)} n={14} seed={3} />
    </Gr>
  );
};

// ===== L14 — « Mais en haut, les notes de l'équipe révèlent autre chose : son corps, lui, garde le rythme. »
const NO_AT: V3 = [0.95, 0, -0.4];
const Notes: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.7, 1.45, 2.0], [0.8, 0.95, -0.2], 42), cam([0.65, 1.4, 1.7], [0.8, 0.95, -0.2], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Cp c={c} f={f} k={{ tableau: true }} focus={add(NO_AT, [0, 1.0, 0])} post={{ focusRange: 1.2 }} acts={[
        { who: 'notes', at: NO_AT, h: 1.55, expr: f < 20 ? 'pense' : 'choc', seed: 6, gest: 'lit', tilt: 10 },
        { who: 'chrono', at: [0.1, 0, -0.7], h: 1.62, expr: 'inquiet', seed: 5, gest: 'menton', tilt: -8 },
      ]}>
        <Cahier at={[0.9, 0.74, 0.05]} ry={-0.1} />
      </Cp>
      <Bam k={pop(f, 22)} text="!" x={760} y={520} rot={8} />
    </AbsoluteFill>
  );
};
// « son corps, lui, garde le rythme » / « une demi-heure plus tard chaque jour » : le tableau des relevés
const Tableau: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([TABLEAU_C[0] + 0.7, 1.3, 2.6], add(TABLEAU_C, [0.25, -0.15, 0]), 40), cam([TABLEAU_C[0] + 0.55, 1.3, 2.3], add(TABLEAU_C, [0.2, -0.15, 0]), 40), ease(f, 0, d));
  const P: V3 = [-0.3, 0, 0.0];
  return (
    <AbsoluteFill>
      <Cp c={c} f={f} k={{ tableau: true }} focus={TABLEAU_C} post={{ focusRange: 0.8, bloom: 0.3, bloomThreshold: 0.92 }} acts={[{ who: 'notes', at: P, h: 1.55, expr: 'malin', seed: 6, gest: 'montreG', tilt: 8, talk: true }]} />
    </AbsoluteFill>
  );
};
const Decalage: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cue(15, 'demi-heure');
  const b = cue(15, 'journées');
  const c = move(cam([TABLEAU_C[0] + 0.32, 1.28, 1.7], add(TABLEAU_C, [0, -0.02, 0]), 40), cam([TABLEAU_C[0] + 0.28, 1.25, 1.5], add(TABLEAU_C, [0, -0.05, 0]), 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Cp c={c} f={f} k={{ tableau: true }} focus={TABLEAU_C} post={{ focusRange: 0.6, bloom: 0.3, bloomThreshold: 0.92 }} />
      <Card k={pop(f, a)} text="+ 30 MIN PAR JOUR" y={230} rot={-3} />
      <Card k={pop(f, b)} text="1 JOURNÉE = 24 H 30" y={370} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Notre corps a sa propre horloge… et Michel vient de la mesurer sur lui-même. »
const HorlogeP: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(16, 'mesurer');
  const c = move(cam([0.1, 1.25, 2.9], [0.0, 1.0, 0.3], 42), cam([0.05, 1.22, 2.5], [0.0, 1.0, 0.3], 42), ease(f, 0, d));
  const chest = add(MI, [0, 0.82, 0.12]);
  return (
    <Gr c={c} f={f} k={{ lamp: 0.6 }} focus={chest} post={{ focusRange: 1, bloom: 0.9, bloomThreshold: 0.7 }} acts={[{ who: 'michel', at: MI, h: 1.6, expr: f < at ? 'reve' : 'clin', seed: 2, face: yawTo(c, MI), gest: f < at ? 'ventre' : 'leve', tilt: f < at ? 8 : -8 }]}>
      <Horloge at={chest} r={0.16} h={f / 40} glow />
    </Gr>
  );
};

// ===== L17 — « La NASA s'y intéresse, en pleine course à l'espace. Et dix ans plus tard… six mois. »
const Nasa: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.2, 1.2, 4.6], [2.0, 6.0, -30], 50), cam([0.2, 1.2, 4.3], [2.0, 8.0, -30], 50), ease(f, 0, d));
  const y = lin(f, 0, d) * 16;
  return (
    <AbsoluteFill>
      <Cp c={c} f={f} k={{ nuit: true }} post={{ focusRange: 30 }} acts={[
        { who: 'radio', at: [-0.3, 0, 1.0], h: 1.6, expr: 'choc', seed: 4, gest: 'montreD', look: { x: 10, y: -14 }, tilt: 10 },
        { who: 'notes', at: [0.35, 0, 0.4], h: 1.55, expr: 'reve', seed: 6, gest: 'tete', look: { x: 10, y: -14 } },
      ]}>
        <Fusee at={[6, y, -55]} s={4.5} frame={f} />
      </Cp>
      <Card k={pop(f, 6)} text="LA NASA S'Y INTÉRESSE" y={230} rot={-3} />
    </AbsoluteFill>
  );
};
const SixMois: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(17, 'six');
  const c = move(cam([0.4, 1.5, 3.4], [-1.1, 1.0, -1.6], 44), cam([0.1, 1.4, 2.8], [-1.2, 1.0, -1.8], 44), ease(f, 0, d));
  const p = walkTo([-0.3, 0, 0.3], [-1.3, 0, -1.8], f, 0, d);
  return (
    <AbsoluteFill>
      <Cp c={c} f={f} focus={p} post={{ focusRange: 2 }} acts={[{ who: 'michel', at: p, h: 1.6, expr: f < at ? 'grin' : 'malin', seed: 2, walk: true, gest: 'invite', tilt: -8 }]} />
      <Card k={pop(f, 4)} text="1972" y={230} rot={-3} />
      <Card k={pop(f, at)} text="6 MOIS SOUS TERRE" y={370} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Alors si un jour tu perds la notion du temps… pense à ce téléphone qui sonne au fond d'un gouffre. »
const Fin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(18, 'téléphone');
  const ring = f >= at ? 1 : 0;
  const c = shaken(move(cam([0.2, 1.4, 3.0], [0.2, 0.9, 0.0], 44), OUV_A, ease(f, at - 10, d)), f, at, 0.02, 20);
  return (
    <AbsoluteFill>
      <Gr c={c} f={f} k={{ ring, lamp: f < at ? 0.9 : 0.5 }} focus={PHONE} post={{ focusRange: 1.6 }} acts={[
        { who: 'michel', at: [0.12, 0, -0.15], h: 1.6, expr: f < at ? 'endormi' : 'choc', seed: 2, tilt: 8, gest: f < at ? undefined : 'tete' },
      ]} />
      <Bam k={pop(f, at + 4)} text="DRIIING !" x={700} y={1050} rot={-7} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  ouverture: Ouverture, appel: Appel, croit: Croit, vrai: Vrai, perdu: Perdu, juillet: Juillet, nom: Nom, descente: Descente,
  scarasson: Scarasson, glacier: Glacier, tente: Tente, montre: MontreP, rien: Rien, froid: Froid, fil: Fil, equipe: Equipe,
  reveil: Reveil, mange: Mange, dormir: Dormir, interdit: Interdit, compte: Compte, chrono: ChronoP, deux: Deux, dort: Dort,
  sieste: Sieste, jours: Jours, notes: Notes, tableau: Tableau, decalage: Decalage, horloge: HorlogeP, nasa: Nasa, sixmois: SixMois, fin: Fin,
};
