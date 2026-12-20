import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kick, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, lin, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { Label } from '../hasard3/objets';
import { Salle, Studio } from '../loto3/Decors';
import { Archives, BUREAU_Y, BUREAU_Z, Rue } from '../truie3/Decors';
import { Livre } from '../truie3/objets';
import { LOOKS } from './cast';
import { CLIENT, COFFRE_EGLISE, ETAL, Eglise, Foret, Marche, PIERRE, TETZEL } from './Decors';
import { Ame, Bourse, Coffre, EgliseMaquette, Lettre, Marteau, Porte, Sou } from './objets';

// Épisode 18 en 3D : le chevalier qui achète son pardon d'avance (la légende de Tetzel). Style v2 (comme tickets3).
// Lieux : la rue du marché et l'étal du moine (Decors.tsx, rue de truie3), la forêt (Decors.tsx),
// le studio des schémas (loto3), le salon d'aujourd'hui (loto3), les archives (truie3), l'église d'Annaberg (Decors.tsx).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Ma: React.FC<SceneP & { coffre?: boolean; fill?: number; open?: number }> = ({ c, f, focus, cInf, acts = [], children, coffre = true, fill = 0.6, open = 1 }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.3}>
    <Marche frame={f} coffre={coffre} fill={fill} open={open} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Fo: React.FC<SceneP & { pierre?: boolean; nuit?: boolean }> = ({ c, f, focus, cInf, acts = [], children, pierre = false, nuit = false }) => (
  <Scene3D cam={c} post={v2(nuit ? 'nuit' : 'dore', c, focus, cInf)} env={0.3}>
    <Foret frame={f} pierre={pierre} brume={nuit ? '#5a6478' : '#c8d0b0'} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Ru: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('dore', c, focus, cInf)} env={0.3}>
    <Rue frame={f} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const St: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.25}>
    <Studio>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Sa: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Salle frame={f} kind="salon" soir />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Ar: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Archives frame={f} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Eg: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Eglise frame={f} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

// ---- repères
const H = 1.6;
const K = H / 385; // mètres par unité de marionnette
const head = (at: V3, h = H): V3 => [at[0], at[1] + h * 0.857, at[2]];
const onBoard = (at: V3, c: CamSpec, x: number, y: number, fwd = 0.05): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return [at[0] + Math.cos(yaw) * x * K + Math.sin(yaw) * fwd, at[1] - y * K, at[2] - Math.sin(yaw) * x * K + Math.cos(yaw) * fwd];
};
const faceCam = (c: CamSpec, p: V3) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
type Ex = Act['expr'];

// Mains
const BRAS_D = { x: 150, y: -262 }; // bras tendu vers la droite de l'image
const LEVE_D = { x: 110, y: -350 }; // main levée (lettre brandie)
const BAS_G = { x: -60, y: -168 };
const BAS_D = { x: 60, y: -168 };

// La foule du marché, en file vers +z
const FOULE: Act[] = [
  { who: 'ville1', at: [-0.95, 0, 0.5], h: H, expr: 'neutre', seed: 21, tilt: 4 },
  { who: 'ville2', at: [0.45, 0, 1.0], h: H, expr: 'joie', seed: 22, tilt: -6 },
  { who: 'ville3', at: [-0.35, 0, 1.9], h: H, expr: 'neutre', seed: 23 },
  { who: 'ville4', at: [0.75, 0, 2.7], h: H, expr: 'joie', seed: 24, tilt: 5 },
];
const foule = (expr?: Ex): Act[] => FOULE.map((a) => (expr ? { ...a, expr } : a));

// ===== L0 — « Ce chevalier a acheté son pardon avant son crime. » (la bourse posée sur l'étal)
const C_DEUX = cam([1.2, 1.45, 1.3], [-0.4, 1.2, -2.0], 48);
const Accroche: React.FC<ShotProps> = ({ f, cue }) => {
  const pose = cue(0, 'acheté');
  const c = keys(f, [{ at: 0, c: cam([1.0, 1.4, 0.8], [-0.4, 1.2, -1.6], 44, -3) }, { at: pose + 6, c: C_DEUX, dur: 18 }], 0.003);
  const t = lin(f, pose - 6, pose + 4);
  const hand = onBoard(CLIENT, c, BRAS_D.x + 20, BRAS_D.y + 30, 0.12);
  const bourse = mix(hand, [-0.05, 0.875, -1.8], t);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[
        { who: 'chevalier', at: CLIENT, h: H, expr: 'malin', seed: 1, tilt: -6, hands: t < 1 ? { r: BRAS_D, l: BAS_G } : { r: BAS_D, l: BAS_G } },
        { who: 'tetzel', at: TETZEL, h: H, expr: t > 0.5 ? 'joie' : 'neutre', seed: 2, tilt: 6, gest: t > 0.5 ? 'ventre' : undefined },
        ...foule(),
      ]}>
        <Bourse at={bourse} s={1.3} />
      </Ma>
      <Card k={pop(f, 2)} text="IL ACHÈTE SON PARDON" sub={f >= cue(0, 'avant') - 4 ? 'avant son crime' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L0b — « … avant son crime. » (le sceau sur la lettre)
const LETTRE_TABLE: V3 = [-0.22, 0.9, -1.9];
const Avant: React.FC<ShotProps> = ({ f, cue }) => {
  const st = cue(0, 'crime') - 2;
  const c = kick(punch(cam([-0.22, 1.62, -1.45], LETTRE_TABLE, 40, 4), f, 0, 40, 0.005), f, st, 3);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} focus={LETTRE_TABLE} cInf={14} acts={[{ who: 'tetzel', at: TETZEL, h: H, expr: 'joie', seed: 2 }]}>
        <Lettre at={LETTRE_TABLE} rot={[-Math.PI / 2, 0, 0.1]} s={1} stamp={lin(f, st, st + 3)} futur />
      </Ma>
      <Card k={pop(f, 1)} text="AVANT SON CRIME" y={300} rot={3} />
      <Bam k={pop(f, st) * (f < st + 16 ? 1 : 0)} text="TAMPON !" x={560} y={1250} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et le vendeur de pardons va le payer très cher. »
const Vendeur: React.FC<ShotProps> = ({ f, cue }) => {
  const cher = cue(1, 'payer');
  const c = punch(cam([-0.15, 1.5, -0.55], [-0.05, 1.3, -2.6], 44, 3), f, cher, 30, 0.006);
  const peur = f >= cher + 4;
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} focus={head(TETZEL)} cInf={13} fill={0.9} acts={[
        { who: 'tetzel', at: TETZEL, h: H, expr: peur ? 'inquiet' : 'rire', laugh: !peur, seed: 2, tilt: peur ? -10 : 8, gest: 'ventre', flush: peur ? 0 : 0.4 },
      ]} />
      <Card k={pop(f, cue(1, 'vendeur') - 2)} text="LE VENDEUR" sub={f >= cue(1, 'payer') - 3 ? 'va le payer cher' : 'de pardons'} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L2 — « Allemagne, 1517. » (la rue du marché)
const Allemagne: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0.9, 3.4, 7.5], [0, 1.2, -2.0], 50) }, { at: 22, c: cam([0.7, 2.3, 6.0], [0, 1.3, -2.0], 50, -3), dur: 30 }], 0.002);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[{ who: 'tetzel', at: TETZEL, h: H, expr: 'joie', seed: 2, gest: 'doigt', talk: true }, ...foule()]} />
      <Card k={pop(f, cue(2) - 2)} text="ALLEMAGNE" sub={f >= cue(2, '1517') - 3 ? '1517' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L3a — « Le moine Johann Tetzel vend des indulgences : »
const C_PRECHE = cam([0.2, 1.55, 0.4], [-0.35, 1.5, -2.6], 48, -4);
const Tetzel: React.FC<ShotProps> = ({ f, cue }) => {
  const c = punch(C_PRECHE, f, cue(3, 'tetzel'), 35, 0.005);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[
        { who: 'tetzel', at: TETZEL, h: H, expr: 'joie', seed: 2, tilt: -6, hands: { l: { x: -110, y: -350 }, r: { x: 90, y: -250 } }, talk: true },
      ]}>
        <Lettre at={onBoard(TETZEL, c, -110, -370, 0.14)} rot={[0, faceCam(c, TETZEL), -0.15]} s={1.1} />
      </Ma>
      <Card k={pop(f, cue(3, 'johann') - 2)} text="JOHANN TETZEL" sub={f >= cue(3, 'vend') - 2 ? 'vend des indulgences' : 'moine'} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L3b — « des lettres qui effacent la punition de tes péchés. »
const Indulgence: React.FC<ShotProps> = ({ f, cue }) => {
  const at: V3 = [-0.05, 1.32, -1.95];
  const c = keys(f, [{ at: 0, c: cam([-0.05, 1.36, -0.95], at, 40) }, { at: cue(3, 'punition'), c: cam([0.05, 1.34, -1.15], at, 40, 3), dur: 18 }], 0.004);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[{ who: 'tetzel', at: TETZEL, h: H, expr: 'malin', seed: 2, hands: { r: { x: 60, y: -300 }, l: { x: -60, y: -300 } } }]}>
        <Lettre at={at} rot={[0, faceCam(c, at), 0]} s={1.2} glow={0.05} />
      </Ma>
      <Card k={pop(f, cue(3, 'effacent') - 2)} text="MOINS DE PUNITION" sub="contre de l'argent" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L4 — le slogan (studio) : la pièce tinte, l'âme s'envole
const COFFRE_ST: V3 = [0, 0, 0];
const Slogan: React.FC<ShotProps> = ({ f, cue }) => {
  const tinte = cue(4, 'tinte');
  const ame = cue(4, "l'âme");
  const c = kicks(keys(f, [{ at: 0, c: cam([0.0, 2.0, 4.6], [0, 0.9, 0], 46) }, { at: ame + 10, c: cam([0.3, 1.9, 4.8], [0, 1.8, 0], 46, -4), dur: 26 }], 0.002), f, [{ at: tinte, amp: 2 }]);
  const tc = lin(f, tinte - 9, tinte);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Coffre at={COFFRE_ST} s={1.5} open={1} fill={0.8} />
        {f < tinte + 1 && <Sou at={[0.1, 2.8 - tc * 2.1, 0.05]} s={2.4} spin={f * 0.5} />}
        <Ame at={[0, 0.75, 0.05]} t={(f - ame) / 30} s={2.4} />
      </St>
      <Card k={pop(f, 2)} text="SON SLOGAN" sub="(qu'on lui prête)" y={300} rot={-3} />
      <Bam k={pop(f, tinte) * (f < tinte + 18 ? 1 : 0)} text="DING !" x={760} y={1080} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Et le coffre se remplit. »
const Remplit: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.9, 1.9, 1.3], [0.15, 1.2, -2.2], 46, 4), f, 0, d, 0.006);
  const fill = 0.35 + lin(f, 0, d) * 0.65;
  const coins = [0, 7, 13, 19, 25].map((s) => (f - s) / 8);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} fill={fill} acts={[{ who: 'tetzel', at: TETZEL, h: H, expr: 'rire', laugh: true, seed: 2, gest: 'ventre' }, ...foule('joie')]}>
        {coins.map((t, i) => t > 0 && t < 1 && <Sou key={i} at={[0.5 + (i % 2 ? 0.1 : -0.12), 1.9 - t * 0.7, -2.0]} spin={f * 0.6 + i} />)}
      </Ma>
      <Card k={pop(f, 1)} text="LE COFFRE" sub="se remplit" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L6a — « Mais un chevalier s'avance, et demande pardon… »
const Chevalier: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.6, 3.4], [-0.2, 1.3, -0.6], 50) }, { at: 34, c: cam([0.9, 1.5, 2.2], [-0.3, 1.3, -1.4], 48, -3), dur: 26 }], 0.002);
  const at = walkTo([0.1, 0, 1.3], CLIENT, f, 0, 30);
  const walking = f < 30;
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} acts={[
        { who: 'chevalier', at, h: H, expr: 'malin', seed: 1, walk: walking, tilt: -4 },
        { who: 'tetzel', at: TETZEL, h: H, expr: f > 30 ? 'joie' : 'neutre', seed: 2 },
        { who: 'ville2', at: [0.95, 0, -0.9], h: H, expr: 'choc', seed: 22, tilt: -8 },
        { who: 'ville4', at: [-1.15, 0, -0.7], h: H, expr: 'choc', seed: 24, tilt: 6 },
      ]} />
      <Card k={pop(f, cue(6, 'chevalier') - 2)} text="UN CHEVALIER" sub={f >= cue(6, 'demande') - 3 ? 'demande pardon…' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L6b — « pour un péché qu'il n'a pas encore commis. »
const Futur: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([-1.05, 1.5, 0.75], [-0.35, 1.38, -1.15], 42, 4), f, cue(6, 'encore'), 30, 0.007);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} focus={head(CLIENT)} cInf={14} acts={[
        { who: 'chevalier', at: CLIENT, h: H, expr: f >= cue(6, 'encore') ? 'grin' : 'malin', seed: 1, gest: 'doigt', tilt: 10 },
        { who: 'tetzel', at: TETZEL, h: H, expr: 'choc', seed: 2 },
      ]} />
      <Card k={pop(f, cue(6, 'péché') - 2)} text="UN PÉCHÉ FUTUR" sub={f >= cue(6, 'pas') - 3 ? 'pas encore commis' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L7a — « Tetzel hésite, puis il prend l'argent »
const Hesite: React.FC<ShotProps> = ({ f, cue }) => {
  const prend = cue(7, 'prend');
  const c = keys(f, [{ at: 0, c: cam([0.75, 1.6, 0.2], [-0.3, 1.35, -2.6], 44, -3) }, { at: prend, c: cam([0.6, 1.55, -0.2], [-0.3, 1.35, -2.6], 42, -3), dur: 14 }], 0.003);
  const pris = f >= prend;
  const tetzelHand = onBoard(TETZEL, c, 80, -250, 0.14);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} focus={head(TETZEL)} cInf={12} acts={[
        { who: 'tetzel', at: TETZEL, h: H, expr: pris ? 'joie' : 'pense', seed: 2, tilt: pris ? 6 : 14, ...(pris ? { hands: { r: { x: 80, y: -250 }, l: BAS_G } } : { gest: 'menton' as const }) },
        { who: 'chevalier', at: CLIENT, h: H, expr: 'malin', seed: 1 },
      ]}>
        <Bourse at={pris ? tetzelHand : [-0.05, 0.875, -1.8]} s={1.3} />
      </Ma>
      <Card k={pop(f, 1)} text="IL HÉSITE…" sub={pris ? 'puis il encaisse' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L7b — « et signe la lettre. »
const Signe: React.FC<ShotProps> = ({ f, cue }) => {
  const st = cue(7, 'lettre') - 2;
  const at: V3 = [-0.2, 0.9, -1.95];
  const c = kick(punch(cam([0.05, 1.3, -1.5], at, 40, -5), f, 0, 30, 0.006), f, st, 3);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} focus={at} cInf={13} acts={[{ who: 'tetzel', at: TETZEL, h: H, expr: 'joie', seed: 2 }]}>
        <Lettre at={at} rot={[-Math.PI / 2, 0, -0.2]} stamp={lin(f, st, st + 3)} futur />
      </Ma>
      <Bam k={pop(f, st) * (f < st + 16 ? 1 : 0)} text="SIGNÉ !" x={540} y={1100} rot={6} />
    </AbsoluteFill>
  );
};

// ===== La forêt : le moine et ses porteurs
const porteurs = (f: number, base: V3, walk = true, expr: Ex = 'blase'): { acts: Act[]; coffre: V3 } => ({
  acts: [
    { who: 'porteur1', at: [base[0] - 0.62, 0, base[2]], h: H, expr, seed: 31, walk, hands: { r: { x: 120, y: -190 }, l: BAS_G } },
    { who: 'porteur2', at: [base[0] + 0.62, 0, base[2]], h: H, expr, seed: 32, walk, hands: { l: { x: -120, y: -190 }, r: BAS_D } },
  ],
  coffre: [base[0], 0.42 + (walk ? Math.abs(Math.sin(f / 4)) * 0.02 : 0), base[2] + 0.05],
});

// ===== L8 — « Quelques jours plus tard, le moine repart par la forêt, avec son coffre plein. »
const ForetP: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0.5, 2.2, 7.5], [0, 1.0, -3], 50) }, { at: cue(8, 'avec') - 2, c: cam([1.1, 1.3, 4.2], [0, 0.9, -1.0], 46, 3), dur: 30 }], 0.002);
  const z = -6 + lin(f, 0, d) * 3.6;
  const p = porteurs(f, [0.2, 0, z]);
  return (
    <AbsoluteFill>
      <Fo c={c} f={f} acts={[{ who: 'tetzel', at: [-0.75, 0, z + 1.1], h: H, expr: 'joie', seed: 2, walk: true, tilt: 4 }, ...p.acts]}>
        <Coffre at={p.coffre} s={0.95} />
      </Fo>
      <Card k={pop(f, 3)} text="QUELQUES JOURS" sub="plus tard" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// La scène du vol
const KN: V3 = [0.15, 0, -1.9];
const SD1: V3 = [-0.95, 0, -2.5];
const SD2: V3 = [1.2, 0, -2.6];
const TZ: V3 = [-0.75, 0, 0.6];
const BASE_P: V3 = [0.25, 0, 0.1];

// ===== L9a — « Le chevalier l'attend, avec ses hommes. »
const Attend: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.25, 1.6], [0.1, 1.35, -2.2], 46, 3) }, { at: cue(9, 'hommes'), c: cam([0.2, 1.4, 2.4], [0.1, 1.3, -2.3], 50, 3), dur: 16 }], 0.003);
  const hommes = f >= cue(9, 'avec') - 2;
  return (
    <AbsoluteFill>
      <Fo c={c} f={f} focus={head(KN)} cInf={hommes ? 0 : 12} acts={[
        { who: 'chevalier', at: KN, h: H, expr: 'malin', seed: 1, gest: 'hanches', tilt: -8 },
        ...(hommes ? [
          { who: 'soudard1', at: SD1, h: H, expr: 'sournois' as Ex, seed: 41, tilt: 6 },
          { who: 'soudard2', at: SD2, h: H, expr: 'sournois' as Ex, seed: 42, tilt: -6 },
        ] : []),
      ]} />
      <Card k={pop(f, 2)} text="IL L'ATTEND" sub={hommes ? 'avec ses hommes' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L9b — « Il prend toute la caisse. »
const Caisse: React.FC<ShotProps> = ({ f, cue }) => {
  const prend = cue(9, 'prend');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.6, 1.7, 4.6], [0.1, 1.0, -0.6], 50, -4) }], 0.004), f, [{ at: prend, amp: 3 }]);
  const lift = lin(f, prend, prend + 10);
  const chest: V3 = [0.25, 0.42 + lift * 0.25, 0.15 - lift * 0.9];
  return (
    <AbsoluteFill>
      <Fo c={c} f={f} acts={[
        { who: 'soudard1', at: [-0.4, 0, -0.75 - lift * 0.6], h: H, expr: 'grin', seed: 41, hands: { r: { x: 120, y: -200 }, l: BAS_G } },
        { who: 'soudard2', at: [0.9, 0, -0.75 - lift * 0.6], h: H, expr: 'grin', seed: 42, hands: { l: { x: -120, y: -200 }, r: BAS_D } },
        { who: 'porteur1', at: [-0.6, 0, 0.9], h: H, expr: 'peur', seed: 31, gest: 'tete', tilt: 10 },
        { who: 'porteur2', at: [1.2, 0, 1.0], h: H, expr: 'peur', seed: 32, gest: 'tete', tilt: -10 },
        { who: 'tetzel', at: [-1.3, 0, 0.2], h: H, expr: 'choc', seed: 2, gest: 'tete' },
        { who: 'chevalier', at: [0.4, 0, -2.3], h: H, expr: 'malin', seed: 1, gest: 'hanches' },
      ]}>
        <Coffre at={chest} s={0.95} />
      </Fo>
      <Card k={pop(f, prend - 2)} text="TOUTE LA CAISSE" y={300} rot={3} />
      <Bam k={pop(f, prend) * (f < prend + 16 ? 1 : 0)} text="HOP !" x={760} y={760} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L10a — « Tetzel le menace de l'enfer ; »
const Enfer: React.FC<ShotProps> = ({ f, cue }) => {
  const enfer = cue(10, "l'enfer");
  const c = kick(punch(cam([0.25, 1.2, 2.3], [-0.75, 1.42, 0.6], 44, 5), f, 0, 40, 0.005), f, enfer, 3);
  return (
    <AbsoluteFill>
      <Fo c={c} f={f} focus={head(TZ)} cInf={13} acts={[
        { who: 'tetzel', at: TZ, h: H, expr: 'colere', seed: 2, gest: 'doigt', tilt: -10, flush: 0.7, talk: true },
      ]} />
      <Card k={pop(f, enfer - 2)} text="L'ENFER !" sub="pour toi, voleur" y={300} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L10b — « le chevalier sort sa lettre. »
const Brandit: React.FC<ShotProps> = ({ f }) => {
  const c = punch(cam([0.65, 1.45, 0.3], [0.15, 1.45, -1.9], 44, -4), f, 0, 30, 0.007);
  const up = lin(f, 0, 6);
  const hand = { x: 40 + up * 30, y: -230 - up * 120 };
  return (
    <AbsoluteFill>
      <Fo c={c} f={f} focus={head(KN)} cInf={12} acts={[{ who: 'chevalier', at: KN, h: H, expr: 'grin', seed: 1, hands: { r: hand, l: BAS_G }, tilt: 8 }]}>
        <Lettre at={onBoard(KN, c, hand.x, hand.y - 30, 0.16)} rot={[0, faceCam(c, KN), -0.12]} s={1.3} futur glow={0.08} />
      </Fo>
      <Card k={pop(f, 3)} text="SA LETTRE" sub="de pardon" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L11 — « Le péché qu'il avait payé d'avance, c'était ça. »
const Paye: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([-0.3, 1.5, 2.9], [0.0, 1.25, -1.0], 48, 3), f, cue(11, 'ça') - 4, 30, 0.008);
  const away = lin(f, 0, d);
  return (
    <AbsoluteFill>
      <Fo c={c} f={f} acts={[
        { who: 'chevalier', at: KN, h: H, expr: 'grin', seed: 1, hands: { r: LEVE_D, l: BAS_G }, tilt: -6 },
        { who: 'tetzel', at: TZ, h: H, expr: 'choc', seed: 2, gest: 'tete', tilt: 8 },
        { who: 'soudard1', at: [-0.5, 0, -3.0 - away * 2], h: H, expr: 'rire', laugh: true, seed: 41, hands: { r: { x: 120, y: -200 }, l: BAS_G }, walk: true },
        { who: 'soudard2', at: [0.8, 0, -3.0 - away * 2], h: H, expr: 'rire', laugh: true, seed: 42, hands: { l: { x: -120, y: -200 }, r: BAS_D }, walk: true },
      ]}>
        <Lettre at={onBoard(KN, c, LEVE_D.x, LEVE_D.y - 30, 0.16)} rot={[0, faceCam(c, KN), -0.12]} s={1.0} futur />
        <Coffre at={[0.15, 0.62, -3.0 - away * 2]} s={0.95} />
      </Fo>
      <Card k={pop(f, cue(11, 'payé') - 2)} text="PAYÉ D'AVANCE" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L12 — « En fait, ce chevalier a un problème : il a trop d'adresses. » (studio)
const KN_ST: V3 = [0, 0, 0];
const EnFait: React.FC<ShotProps> = ({ f, cue }) => {
  const adr = cue(12, "d'adresses");
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 1.45, 2.6], [0, 1.35, 0], 46) }, { at: adr, c: cam([0.2, 1.8, 5.2], [0, 1.6, 0], 50, -3), dur: 16 }], 0.002), f, [{ at: adr, amp: 2.5 }]);
  const lab = (i: number) => pop(f, adr + i * 3);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'chevalier', at: KN_ST, h: H, expr: f >= cue(12, 'problème') - 3 ? 'gene' : 'malin', seed: 1, tilt: f >= cue(12, 'problème') ? 12 : 0, gest: f >= adr ? 'tete' : undefined }]}>
        {[['JÜTERBOG', -0.62, 2.55], ['ELM', 0.7, 2.25], ['BERLIN ?', 0.05, 3.0]].map(([t, x, y], i) => lab(i) > 0 && (
          <Label key={i} at={[x as number, y as number, 0.2]} text={t as string} s={0.55 * Math.min(1, lab(i))} ry={faceCam(c, [x as number, 0, 0])} />
        ))}
      </St>
      <Card k={pop(f, 1)} text="EN FAIT…" sub={f >= cue(12, 'problème') - 3 ? 'il a un problème' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L13 — « À Jüterbog, il s'appelle von Hake. »
const Hake: React.FC<ShotProps> = ({ f, cue }) => {
  const at: V3 = [-0.35, 0, -0.4];
  const c = punch(cam([0.55, 1.5, 2.3], [0.05, 1.2, -0.5], 46, -3), f, cue(13, 'von'), 30, 0.006);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} coffre={false} acts={[{ who: 'hake', at, h: H, expr: 'grin', seed: 51, gest: 'hanches', tilt: -6 }]}>
        <Coffre at={[0.55, 0, -0.35]} ry={-0.3} s={1} />
      </Ma>
      <Card k={pop(f, 1)} text="JÜTERBOG" sub={f >= cue(13, 'von') - 3 ? 'Hans von Hake' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Dans la forêt de l'Elm, von Hagen. »
const Hagen: React.FC<ShotProps> = ({ f, cue }) => {
  const at: V3 = [1.0, 0, -2.9];
  const c = punch(cam([0.15, 1.5, 0.7], [1.35, 1.1, -3.0], 44, 4), f, cue(14, 'von'), 30, 0.006);
  return (
    <AbsoluteFill>
      <Fo c={c} f={f} pierre acts={[{ who: 'hagen', at, h: H, expr: 'malin', seed: 52, gest: 'montreD', tilt: 8 }]} />
      <Card k={pop(f, 1)} text="FORÊT DE L'ELM" sub={f >= cue(14, 'von') - 3 ? 'von Hagen' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Près de Berlin, il n'a même pas de nom. »
const Anonyme: React.FC<ShotProps> = ({ f, cue }) => {
  const at: V3 = [0.1, 0, -1.8];
  const nom = cue(15, 'nom');
  const c = kick(punch(cam([0.1, 1.4, 1.0], [0.1, 1.35, -1.8], 44, -4), f, 0, 50, 0.004), f, nom, 2);
  return (
    <AbsoluteFill>
      <Fo c={c} f={f} nuit focus={head(at)} cInf={12} acts={[{ who: 'anonyme', at, h: H, expr: 'sournois', seed: 53, gest: 'hanches' }]} />
      <Card k={pop(f, 1)} text="PRÈS DE BERLIN" sub={f >= cue(15, 'même') - 3 ? 'sans nom' : undefined} y={300} rot={-3} />
      <Bam k={pop(f, nom) * (f < nom + 20 ? 1 : 0)} text="???" x={540} y={760} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Chaque ville raconte son vol, et montre son coffre. » (studio : quatre coffres)
const VILLES: { n: string; at: V3 }[] = [
  { n: 'JÜTERBOG', at: [-0.4, 0, 0] },
  { n: 'BRUNSWICK', at: [0.45, 0, -1.3] },
  { n: 'GÖRLITZ', at: [-0.45, 0, -2.6] },
  { n: 'ANNABERG', at: [0.5, 0, -3.9] },
];
const Coffres: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 2.2, 3.6], [0, 0.8, -2.2], 50, -4) }, { at: cue(16, 'montre'), c: cam([0.25, 2.0, 2.8], [0, 0.8, -2.8], 50, -4), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        {VILLES.map((v, i) => {
          const k = pop(f, 4 + i * 6);
          return k > 0 && (
            <group key={v.n}>
              <mesh position={[v.at[0], 0.2, v.at[2]]}><boxGeometry args={[1.0, 0.4, 0.7]} /><meshStandardMaterial color="#3a3a5a" roughness={0.5} /></mesh>
              <Coffre at={[v.at[0], 0.4, v.at[2]]} s={Math.min(1, k)} seed={i + 2} />
              <Label at={[v.at[0] * 0.5, 1.3, v.at[2]]} text={v.n} s={(0.45 - v.at[2] * 0.05) * Math.min(1, k)} ry={faceCam(c, v.at)} />
            </group>
          );
        })}
      </St>
      <Card k={pop(f, 1)} text="CHAQUE VILLE" sub={f >= cue(16, 'montre') - 3 ? 'montre son coffre' : 'raconte son vol'} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== Aujourd'hui : trois amis dans un salon
const AMIS: V3[] = [[-0.55, 0, 0.7], [0.1, 0, -0.1], [0.75, 0, -0.9]];
const C_SALON = cam([-1.2, 1.5, 3.4], [0.25, 1.25, -0.2], 46);
// ===== L17a — « C'est l'histoire du copain d'un copain : tout le monde la connaît, »
const Copain: React.FC<ShotProps> = ({ f, cue }) => {
  const c = keys(f, [{ at: 0, c: C_SALON }, { at: cue(17, 'tout'), c: cam([-1.0, 1.45, 3.0], [0.2, 1.25, -0.3], 46, 3), dur: 20 }], 0.002);
  const step = f < cue(17, "d'un") ? 0 : f < cue(17, 'tout') ? 1 : 2;
  const chuchote = (i: number): Act => ({
    who: `ami${i + 1}`, at: AMIS[i], h: H, seed: 60 + i, tilt: i === step ? 14 : i === step + 1 ? -6 : 0,
    expr: i === step ? 'malin' : i === step + 1 ? 'choc' : i < step ? 'joie' : 'neutre',
    talk: i === step, hands: i === step ? { r: { x: 70, y: -310 }, l: BAS_G } : undefined,
  });
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[0, 1, 2].map(chuchote)} />
      <Card k={pop(f, cue(17, 'copain') - 2)} text="LE COPAIN" sub="d'un copain" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L17b — « personne n'y était. »
const Personne: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([-0.8, 1.5, 3.25], [0.15, 1.3, -0.2], 52, -4), f, 0, d, 0.006);
  const up = lin(f, 0, 6);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[0, 1, 2].map((i) => ({ who: `ami${i + 1}`, at: AMIS[i], h: H, seed: 60 + i, expr: 'gene' as Ex, tilt: (i - 1) * 10, hands: { l: { x: -70 - up * 60, y: -190 - up * 70 }, r: { x: 70 + up * 60, y: -190 - up * 70 } } }))} />
      <Card k={pop(f, 1)} text="PERSONNE" sub="n'y était" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L18a — « Aucune preuve du vol. » (archives)
const HIST: V3 = [0, 0, BUREAU_Z - 0.7];
const Preuve: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.55, 1.45, 1.2], [0.0, 1.15, -1.5], 44, -3), f, 0, d, 0.006);
  return (
    <AbsoluteFill>
      <Ar c={c} f={f} acts={[{ who: 'historienne', at: HIST, h: H, expr: 'blase', seed: 70, gest: 'lit', tilt: Math.sin(f / 3) * 8 }]}>
        <Livre at={[-0.3, BUREAU_Y + 0.025, BUREAU_Z + 0.1]} titre="TETZEL" annee="1517" />
      </Ar>
      <Card k={pop(f, 1)} text="AUCUNE PREUVE" sub="du vol" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L18b — « Et une indulgence ne couvrait jamais un péché à venir. » (studio : la lettre barrée)
const Regle: React.FC<ShotProps> = ({ f, cue }) => {
  const at: V3 = [0, 1.5, 0];
  const barre = cue(18, 'jamais');
  const c = kick(keys(f, [{ at: 0, c: cam([0.2, 1.6, 3.6], at, 44, 3) }], 0.004), f, barre, 3);
  const k1 = lin(f, barre, barre + 4), k2 = lin(f, barre + 3, barre + 7);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Lettre at={at} rot={[0, faceCam(c, at), 0]} s={6} futur glow={0.15} />
        {k1 > 0 && <mesh position={[0, 1.5, 0.08]} rotation={[0, faceCam(c, at), 0.9]} scale={[1, k1, 1]}><boxGeometry args={[0.16, 2.2, 0.03]} /><meshBasicMaterial color="#D8222A" toneMapped={false} /></mesh>}
        {k2 > 0 && <mesh position={[0, 1.5, 0.09]} rotation={[0, faceCam(c, at), -0.9]} scale={[1, k2, 1]}><boxGeometry args={[0.16, 2.2, 0.03]} /><meshBasicMaterial color="#D8222A" toneMapped={false} /></mesh>}
      </St>
      <Card k={pop(f, 1)} text="PÉCHÉ À VENIR" sub={f >= barre - 3 ? 'jamais couvert' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Bonne nouvelle pour Tetzel : il n'a sans doute jamais été dévalisé. »
const Bonne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = punch(cam([-0.85, 1.6, -0.3], [-0.3, 1.3, -2.6], 46, -4), f, 0, d, 0.004);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} fill={1} acts={[{ who: 'tetzel', at: TETZEL, h: H, expr: 'rire', laugh: true, seed: 2, hands: { r: { x: 130, y: -200 }, l: { x: 40, y: -200 } }, tilt: 10, flush: 0.5 }]} />
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" sub={f >= cue(19, 'jamais') - 3 ? 'jamais dévalisé' : undefined} y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L20a — « Mauvaise nouvelle : ses ventes ont rendu furieux un moine nommé »
const Mauvaise: React.FC<ShotProps> = ({ f, cue }) => {
  const c = punch(cam([-0.15, 1.5, -0.6], [-0.1, 1.35, -2.6], 42, 4), f, cue(20, 'furieux'), 30, 0.007);
  return (
    <AbsoluteFill>
      <Ma c={c} f={f} fill={1} focus={head(TETZEL)} cInf={13} acts={[{ who: 'tetzel', at: TETZEL, h: H, expr: f >= cue(20, 'ventes') ? 'peur' : 'inquiet', seed: 2, gest: 'tete', tilt: -12 }]} />
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" sub={f >= cue(20, 'rendu') - 3 ? 'un moine furieux' : undefined} y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== Luther devant la porte d'église (rue, porte au fond de la rue)
const PORTE: V3 = [0, 0, -5.2];
const LUTHER: V3 = [-0.55, 0, -4.4];
// ===== L20b — « Martin Luther. »
const Luther: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.4, 1.45, -2.4], [-0.45, 1.4, -4.4], 44, -4), f, 0, d, 0.007);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} focus={head(LUTHER)} cInf={12} acts={[{ who: 'luther', at: LUTHER, h: H, expr: 'colere', seed: 80, gest: 'doigt', tilt: 8, flush: 0.6 }]}>
        <Porte at={PORTE} affiche={0} />
      </Ru>
      <Card k={pop(f, 1)} text="MARTIN LUTHER" y={300} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L21a — « Ses quatre-vingt-quinze thèses »
const Theses: React.FC<ShotProps> = ({ f, cue }) => {
  const coups = [2, 9, 16];
  const c = kicks(keys(f, [{ at: 0, c: cam([0.6, 1.65, -0.5], [-0.25, 1.55, -5.0], 50, 3) }], 0.004), f, coups.map((at) => ({ at, amp: 2 })));
  const hit = coups.some((at) => f >= at && f < at + 3);
  const hand = { x: 120, y: hit ? -300 : -350 };
  const ham = onBoard(LUTHER, c, hand.x, hand.y, 0.15);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[{ who: 'luther', at: LUTHER, h: H, expr: 'colere', seed: 80, hands: { r: hand, l: { x: 90, y: -250 } }, tilt: -6 }]}>
        <Porte at={PORTE} affiche={lin(f, 0, 3)} />
        <Marteau at={ham} rz={hit ? -0.4 : 0.6} ry={faceCam(c, LUTHER)} />
      </Ru>
      <Card k={pop(f, cue(21, 'thèses') - 4)} text="95 THÈSES" sub="31 octobre 1517" y={300} rot={3} />
      <Bam k={pop(f, coups[0]) * (f < coups[2] + 10 ? 1 : 0)} text="BANG !" x={330} y={1180} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L21b — « ont coupé l'Église en deux. » (studio : la maquette se fend)
const Deux: React.FC<ShotProps> = ({ f, cue }) => {
  const k = cue(21, 'deux') - 4;
  const c = kick(keys(f, [{ at: 0, c: cam([0.6, 3.4, 9.0], [0, 1.9, 0], 46, -3) }], 0.003), f, k, 3.5);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <EgliseMaquette at={[0, 0, 0]} split={lin(f, k, k + 10)} ry={0.5} />
      </St>
      <Card k={pop(f, 1)} text="L'ÉGLISE" sub={f >= k - 2 ? 'coupée en deux' : undefined} y={300} rot={-3} />
      <Bam k={pop(f, k) * (f < k + 18 ? 1 : 0)} text="CRAC !" x={540} y={760} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L22 — « Et à Annaberg, un coffre de Tetzel trône encore dans l'église. »
const Annaberg: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([1.2, 4.0, 5.4], [0, 2.3, -6], 52) }, { at: cue(22, 'coffre') + 4, c: cam([1.3, 1.5, 3.0], [0, 0.75, 0], 48, -3), dur: 34 }], 0.002);
  const at = walkTo([-2.0, 0, 3.4], [-1.3, 0, 1.6], f, 0, d);
  return (
    <AbsoluteFill>
      <Eg c={c} f={f} acts={[{ who: 'visiteur', at, h: H, expr: 'reve', seed: 90, walk: true }]} />
      <Card k={pop(f, cue(22, 'annaberg') - 2)} text="ANNABERG" sub="aujourd'hui" y={300} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L23 — « Il sert toujours… à récolter des dons. »
const Dons: React.FC<ShotProps> = ({ f, cue }) => {
  const drop = cue(23, 'dons') - 2;
  const top: V3 = [COFFRE_EGLISE[0] - 0.15, COFFRE_EGLISE[1] + 0.48, COFFRE_EGLISE[2] + 0.05];
  const c = kick(keys(f, [{ at: 0, c: cam([0.6, 1.45, 1.75], [0, 0.7, 0], 42, 4) }], 0.005), f, drop, 2);
  const tc = lin(f, drop - 10, drop);
  return (
    <AbsoluteFill>
      <Eg c={c} f={f} focus={COFFRE_EGLISE} cInf={11} acts={[{ who: 'visiteur', at: [-0.75, 0, 0.75], h: H, expr: 'joie', seed: 90, hands: { r: { x: 150, y: -240 }, l: BAS_G } }]}>
        {f < drop + 6 && <Sou at={[top[0], top[1] + (1 - tc) * 0.45, top[2]]} s={1.4} spin={f * 0.5} flat={tc >= 1} />}
      </Eg>
      <Card k={pop(f, 1)} text="IL SERT TOUJOURS…" sub={f >= cue(23, 'récolter') - 3 ? 'à récolter des dons' : undefined} y={300} rot={-3} />
      <Bam k={pop(f, drop) * (f < drop + 18 ? 1 : 0)} text="DING !" x={760} y={980} rot={8} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, avant: Avant, vendeur: Vendeur, allemagne: Allemagne, tetzel: Tetzel, indulgence: Indulgence,
  slogan: Slogan, remplit: Remplit, chevalier: Chevalier, futur: Futur, hesite: Hesite, signe: Signe,
  foret: ForetP, attend: Attend, caisse: Caisse, enfer: Enfer, brandit: Brandit, paye: Paye,
  enfait: EnFait, hake: Hake, hagen: Hagen, anonyme: Anonyme, coffres: Coffres, copain: Copain, personne: Personne,
  preuve: Preuve, regle: Regle, bonne: Bonne, mauvaise: Mauvaise, luther: Luther, theses: Theses, deux: Deux,
  annaberg: Annaberg, dons: Dons,
};

// repères exportés (planche, réglages)
export { ETAL, PIERRE };
