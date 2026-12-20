import React from 'react';
import * as THREE from 'three';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kick, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, ease, lin } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Label } from '../hasard3/objets';
import { Studio } from '../loto3/Decors';
import { Navire } from '../boulets3/objets';
import { Pont } from '../boulets3/Decors';
import { Pluie } from '../mance3/Decors';
import { Fleche } from '../rails3/objets';
import { LOOKS } from './cast';
import { Canot, EAU_Y, ETANG_RZ, ETANG_Z, Etang, MER_JOUR, MER_NUIT, Mer2, Nappe, Ocean, Tempete, Vagues, Zone, surHoule, vagues } from './Decors';
import { Aiguille, Bidon, Bulles, COUPE_W, COUPE_Y, Coupe, Cuillere, Fiole, Gouttes, JetEau, SacHuile, Savon, Seau, Terrain } from './objets';

// Épisode 22 en 3D : « Pourquoi les marins emportaient de l'huile contre les tempêtes ». Style v2 (comme tickets3).
// Gabarit « la remarque, l'expérience, l'explication ». Lieux : la tempête de nuit autour d'un canot de sauvetage (mer
// vraiment ondulée, Mer2), l'Atlantique de 1757 (convoi de navires, sillages lisses), le pont d'un navire au soir,
// l'étang de Clapham, et le studio noir (loto3) pour le terrain de foot, la coupe de l'eau et la savonnette.

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

// ---- les mers
const W_TEMP = vagues({ swell: 1.1, chop: 0.6, lamSwell: [28, 55], lamChop: [3, 10], dir: 0.4, seed: 5, ecume: 1.3, vitesse: 0.9 });
const W_HOULE = vagues({ swell: 2.6, chop: 0.6, lamSwell: [34, 60], lamChop: [3, 10], dir: 0.4, seed: 5, ecume: 1.3, vitesse: 0.9 });
const W_JOUR = vagues({ swell: 0.45, chop: 0.28, lamSwell: [40, 80], lamChop: [3, 9], dir: 0.2, seed: 2, ecume: 0.55 });
const W_ETANG = vagues({ swell: 0.025, chop: 0.07, lamSwell: [3, 5], lamChop: [0.7, 2.2], dir: -1.2, seed: 8, ecume: 0.25, vitesse: 1.4 });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };

// Tempête : mer de nuit + canot + pluie
const TempeteScene: React.FC<SceneP & { W?: Vagues; zones?: Zone[]; nappe?: Zone; flash?: number; centre?: [number, number]; pluie?: boolean }> = ({ c, f, focus, cInf, acts = [], children, W = W_TEMP, zones, nappe, flash = 0, centre, pluie = true }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.25 + flash}>
    <Tempete flash={flash} />
    <Mer2 frame={f} W={W} zones={zones} center={centre ?? [c.look[0], c.look[2]]} S={70} N={240} warp={0.28} colors={MER_NUIT} rough={0.3} />
    {nappe && <Nappe frame={f} W={W} zone={nappe} zones={zones} />}
    {pluie && <Pluie frame={f} at={[c.pos[0] * 0.5, -1, c.pos[2] * 0.5]} w={16} d={16} n={700} seed={4} />}
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const OceanScene: React.FC<SceneP & { zones?: Zone[]; nappes?: Zone[] }> = ({ c, f, focus, cInf, acts = [], children, zones, nappes = [] }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.3}>
    <Ocean />
    <Mer2 frame={f} W={W_JOUR} zones={zones} center={[c.look[0], c.look[2]]} S={420} N={280} warp={0.12} colors={MER_JOUR} rough={0.25} nearFall={60} />
    {nappes.map((z, i) => <Nappe key={i} frame={f} W={W_JOUR} zone={z} zones={zones} k={0.75} />)}
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const EtangScene: React.FC<SceneP & { zones?: Zone[]; nappe?: Zone }> = ({ c, f, focus, cInf, acts = [], children, zones, nappe }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.3}>
    <Etang frame={f} W={W_ETANG} zones={zones} />
    {nappe && <Nappe frame={f} W={W_ETANG} zone={nappe} zones={zones} y={EAU_Y} k={0.95} />}
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const PontScene: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('dore', c, focus, cInf)} env={0.3}>
    <Pont frame={f} amb="soir" marchand flag="marchand" />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const St: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.3}>
    <Studio>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

// ---- repères
const H = 1.6;
const K = H / 385;
type Ex = Act['expr'];
const faceCam = (c: CamSpec, p: V3) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
const bam = (f: number, at: number, len = 16) => pop(f, at) * (f < at + len ? 1 : 0);
const LL: React.FC<{ c: CamSpec; at: V3; text: string; color?: string; sub?: string; s?: number; k?: number; rx?: number }> = ({ c, at, k = 1, s = 1, rx = 0, ...rest }) =>
  k <= 0 ? null : <Label at={at} ry={faceCam(c, at)} rx={rx} s={s * Math.min(1, k)} {...rest} />;
// Point du panneau d'un personnage (unités de marionnette : x vers la droite de l'image, y vers le bas), vu de `c`
const onBoard = (at: V3, c: CamSpec, x: number, y: number, fwd = 0.05): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return [at[0] + Math.cos(yaw) * x * K + Math.sin(yaw) * fwd, at[1] - y * K, at[2] - Math.sin(yaw) * x * K + Math.cos(yaw) * fwd];
};

// Canot posé sur la houle : position, rotation et passage repère du canot → monde
const poseCanot = (W: Vagues, f: number, x: number, z: number, ry: number, zones?: Zone[]) => {
  const s = surHoule(W, x, z, f / 30, ry, zones);
  const e = new THREE.Euler(-s.roll, ry, s.pitch, 'YZX');
  const p = new THREE.Vector3(x, s.y + 0.18, z);
  const w = (l: V3): V3 => { const v = new THREE.Vector3(...l).applyEuler(e).add(p); return [v.x, v.y, v.z]; };
  return { e, p: [p.x, p.y, p.z] as V3, w, roll: s.roll };
};
const CanotPose: React.FC<{ pose: ReturnType<typeof poseCanot>; orange?: boolean; avirons?: number }> = ({ pose, orange, avirons }) => (
  <group position={pose.p} rotation={pose.e}><Canot orange={orange} avirons={avirons} /></group>
);
// équipage : trois sauveteurs debout dans le canot (le plat-bord cache le bas du corps)
const FL = -0.18;
const equipage = (pose: ReturnType<typeof poseCanot>, ex: [Ex, Ex, Ex], extra: Partial<Act>[] = [{}, {}, {}]): Act[] => [
  { who: 'sauveteur1', at: pose.w([1.7, FL, 0.1]), h: H, expr: ex[0], seed: 1, lean: pose.roll * 30, ...extra[0] },
  { who: 'sauveteur2', at: pose.w([0.1, FL, -0.2]), h: H, expr: ex[1], seed: 2, lean: pose.roll * 30, ...extra[1] },
  { who: 'sauveteur3', at: pose.w([-1.7, FL, 0.15]), h: H, expr: ex[2], seed: 3, lean: pose.roll * 30, ...extra[2] },
];
const R_BOAT = -0.85; // cap du canot (avant vers la caméra, de trois quarts)

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo (test du 05/11/2026)
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 250, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '18px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 104, lineHeight: 1.0, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>L'HUILE QUI</div>
    <div style={{ fontWeight: 1000, fontSize: 104, lineHeight: 1.05, color: '#B0322A', letterSpacing: 2, whiteSpace: 'nowrap' }}>CALME LA MER</div>
  </div>
);

// ===== L0 — « Une cuillère d'huile suffit à aplatir des vagues. » (tempête, la tache s'étend autour du canot)
const Accroche: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ap = cue(0, 'aplatir');
  const r = 2.5 + ease(f, ap - 14, ap + 18) * 7;
  const zones: Zone[] = [{ x: 0, z: 0, r }];
  const pose = poseCanot(W_TEMP, f, 0, 0, R_BOAT, zones);
  const c = keys(f, [{ at: 0, c: cam([7.5, 5.2, 10.5], [0, 0.6, 0], 46, -5) }, { at: ap, c: cam([6.6, 6.4, 9.0], [0, 0.4, 0], 46, -4), dur: 26 }], 0.003);
  const hand = onBoard(equipage(pose, ['neutre', 'neutre', 'neutre'])[0].at, c, 60, -250, 0.15);
  return (
    <AbsoluteFill>
      <TempeteScene c={c} f={f} zones={zones} nappe={zones[0]} flash={f > 8 && f < 12 ? 0.6 : 0} acts={equipage(pose, ['inquiet', 'peur', 'inquiet'], [{ gest: 'montreD', tilt: -6, look: { x: 20, y: 20 } }, { gest: 'tete' }, { tilt: 8 }])}>
        <CanotPose pose={pose} avirons={f / 8} />
        <Bidon at={hand} ry={0.3} s={0.8} />
        <Gouttes from={[hand[0] + 0.1, hand[1], hand[2]]} t={f % 40} n={5} gap={5} to={pose.p[1] - 0.6} r={0.03} />
      </TempeteScene>
      <Promesse />
      {d > 0 && null}
    </AbsoluteFill>
  );
};

// ===== L1 — « Et pendant plus d'un siècle, les canots de sauvetage en ont emporté contre les tempêtes. »
const PromesseShot: React.FC<ShotProps> = ({ f, cue }) => {
  const si = cue(1, 'siècle');
  const zones: Zone[] = [{ x: 0, z: 0, r: 9.5 }];
  const pose = poseCanot(W_TEMP, f + 80, 0, 0, R_BOAT, zones);
  const yb = pose.p[1];
  const c = keys(f, [{ at: 0, c: cam([3.6, 2.5 + yb, 5.6], [0, 1.3 + yb, 0], 44, 4) }, { at: si, c: cam([3.3, 2.4 + yb, 5.0], [0, 1.4 + yb, 0], 44, 5), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <TempeteScene c={c} f={f + 80} zones={zones} nappe={zones[0]} focus={pose.p} cInf={0} acts={equipage(pose, ['grin', 'joie', 'malin'], [{ gest: 'bras', tilt: 8 }, { gest: 'hanches' }, { gest: 'montreG', tilt: -6 }])}>
        <CanotPose pose={pose} avirons={(f + 80) / 8} />
        <Bidon at={pose.w([0.9, FL + 0.25, 0.5])} ry={0.4} s={1.1} />
      </TempeteScene>
      <Promesse />
      {pop(f, si) > 0 && (
        <div style={{ position: 'absolute', left: 540, top: 600, transform: `translate(-50%, 0) rotate(3deg) scale(${pop(f, si)})`, textAlign: 'center', fontFamily: FONT, whiteSpace: 'nowrap' }}>
          <div style={{ fontWeight: 1000, fontSize: 96, color: '#F5D33A', WebkitTextStroke: `12px ${C.ink}`, paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.4)' }}>+ DE 100 ANS</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---- l'Atlantique de 1757 : convoi vers +x
const SHIPS: { x: number; z: number; s: number }[] = [
  { x: 0, z: 0, s: 1 }, { x: -46, z: -30, s: 1 }, { x: 40, z: -55, s: 1 }, { x: -20, z: -85, s: 1 }, { x: 70, z: -12, s: 1 }, { x: -80, z: -60, s: 1 }, { x: 20, z: -120, s: 1 },
];
const shipX = (x0: number, f: number) => x0 + f * 0.09;
const Convoi: React.FC<{ f: number; only?: number[] }> = ({ f, only }) => (
  <>
    {SHIPS.map((s, i) => (only && !only.includes(i) ? null : <Navire key={i} frame={f + i * 13} at={[shipX(s.x, f), 0, s.z]} ry={0} kind="marchand" flag="marchand" s={s.s} />))}
  </>
);
// ===== L2 — « En 1757, Benjamin Franklin traverse l'Atlantique en convoi. »
const ConvoiShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([50, 22, 70], [5, 4, -30], 46, 0) }, { at: d, c: cam([46, 19, 62], [8, 4, -30], 46, 3), dur: 60 }], 0.003);
  return (
    <AbsoluteFill>
      <OceanScene c={c} f={f}><Convoi f={f} /></OceanScene>
      <Card k={pop(f, 1)} text="1757" sub="l'Atlantique, en convoi" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
// ===== L3 — « Derrière deux navires, la mer est étrangement lisse. »
const sillage = (i: number, f: number, r = 9): Zone => ({ x: shipX(SHIPS[i].x, f) - 15, z: SHIPS[i].z, x2: shipX(SHIPS[i].x, f) - 150, z2: SHIPS[i].z, r });
const Sillage: React.FC<ShotProps> = ({ f, cue }) => {
  const li = cue(3, 'lisse');
  const zones = [sillage(0, f), sillage(1, f)];
  const c = keys(f, [{ at: 0, c: cam([-140, 12, 10], [-42, 2, -12.5], 46, 4) }, { at: li, c: cam([-132, 10, 9], [-40, 2, -12.5], 46, 5), dur: 26 }], 0.003);
  return (
    <AbsoluteFill>
      <OceanScene c={c} f={f} zones={zones} nappes={zones}><Convoi f={f} only={[0, 1, 3, 5]} /></OceanScene>
      <Card k={pop(f, li)} text="ÉTRANGEMENT LISSE" sub="derrière deux navires" y={260} rot={3} />
    </AbsoluteFill>
  );
};

// ---- le navire de Franklin vu de près (bordé tribord vers +z, pont à y ≈ 2,5)
const DECK = 2.52;
const CAP: V3 = [-3.4, DECK, 2.6];
const FRK: V3 = [-1.2, DECK, 2.7];
const CUI: V3 = [1.6, DECK, 2.9];
const NavireProche: React.FC<SceneP & { zones?: Zone[]; nappes?: Zone[] }> = ({ c, f, focus, cInf, acts = [], children, zones, nappes = [] }) => (
  <OceanScene c={c} f={f} focus={focus} cInf={cInf} acts={acts} zones={zones} nappes={nappes}>
    <Navire frame={f} at={[0, 0, 0]} ry={0} kind="marchand" flag="marchand" />
    {children}
  </OceanScene>
);
// ===== L4 — « Le capitaine hausse les épaules : « Les cuisiniers ont vidé leur eau grasse. » »
const HAUSSE = { l: { x: -118, y: -262 }, r: { x: 118, y: -262 } };
const Capitaine: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ha = cue(4, 'hausse');
  const c = keys(f, [{ at: 0, c: cam([-2.3, 4.4, 11.0], [-2.3, 3.6, 2.6], 44, -3) }, { at: d, c: cam([-2.3, 4.3, 10.2], [-2.3, 3.65, 2.6], 44, -4), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <NavireProche c={c} f={f} focus={[-2.3, 3.6, 2.6]} cInf={12} acts={[
        { who: 'capitaine', at: CAP, h: H, expr: f < ha ? 'neutre' : 'blase', seed: 4, hands: f >= ha ? HAUSSE : undefined, gest: f < ha ? 'hanches' : undefined, tilt: f >= ha ? 10 : 0, talk: f >= ha + 8, look: { x: 20, y: 0 } },
        { who: 'franklin', at: FRK, h: H, expr: 'pense', seed: 1, gest: 'montreD', tilt: -6, look: { x: -20, y: 6 } },
      ]} />
      <Card k={pop(f, 1)} text="LE CAPITAINE" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
const CuistotShot: React.FC<ShotProps> = ({ f, cue }) => {
  const vi = cue(4, 'vidé');
  const tilt = ease(f, vi - 10, vi + 2) * 1.4;
  const zones: Zone[] = [{ x: CUI[0] - 2, z: 6, x2: CUI[0] - 40, z2: 8, r: 3 * ease(f, vi, vi + 40) + 0.01 }];
  const c = keys(f, [{ at: 0, c: cam([4.6, 3.3, 8.4], [1.4, 3.2, 3.0], 42, 4) }, { at: vi, c: cam([4.2, 3.0, 7.6], [1.5, 3.0, 3.3], 42, 5), dur: 20 }], 0.003);
  const hand = onBoard(CUI, c, 70, -250, 0.25);
  return (
    <AbsoluteFill>
      <NavireProche c={c} f={f} zones={zones} nappes={f > vi ? zones : []} acts={[{ who: 'cuisinier', at: CUI, h: H, expr: 'joie', seed: 6, gest: 'montreD', tilt: 6, look: { x: 25, y: 20 } }]}>
        <Seau at={hand} ry={-0.3} pente={tilt} s={1.1} plein={f < vi + 6} />
        {f > vi - 2 && <JetEau from={[hand[0] + 0.15, hand[1] + 0.3, hand[2] + 0.1]} t={f - (vi - 2)} v={[1.4, 0.6]} dir={-1.3} />}
        <LL c={c} at={[CUI[0] + 1.6, 4.9, 4.2]} text="EAU GRASSE" color="#FFD84A" s={0.75} k={pop(f, vi + 6)} />
      </NavireProche>
    </AbsoluteFill>
  );
};
// ===== L5 — « Franklin n'y croit pas. »
const Sceptique: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([-1.0, 4.0, 5.2], [-1.2, 3.85, 2.7], 40, 4), f, 0, d, 0.008);
  return (
    <AbsoluteFill>
      <NavireProche c={c} f={f} focus={[-1.2, 3.8, 2.7]} cInf={14} acts={[{ who: 'franklin', at: FRK, h: H, expr: 'blase', seed: 1, gest: 'menton', tilt: -12, look: { x: -30, y: 0 } }]} />
      <Bam k={bam(f, 4, 26)} text="BOF…" x={760} y={760} rot={8} />
    </AbsoluteFill>
  );
};

// ---- l'étang de Clapham. Franklin sur la berge sud (z ≈ 0,4), face à l'étang (vers -z).
const BERGE: V3 = [0.6, 0, ETANG_Z + ETANG_RZ + 0.35];
const GOUTTE: V3 = [0.75, EAU_Y, ETANG_Z + ETANG_RZ - 0.8];
const franklinE = (expr: Ex, x: Partial<Act> = {}): Act => ({ who: 'franklin', at: BERGE, h: H, expr, seed: 1, ...x });
// ===== L6 — « Des années plus tard, près de Londres, il verse une cuillère d'huile sur un étang agité par le vent. »
const EtangShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([3.6, 2.6, 6.8], [-0.4, 0.9, -4], 46, 3) }, { at: d, c: cam([3.2, 2.4, 6.0], [-0.3, 0.9, -4], 46, 4), dur: 50 }], 0.003);
  return (
    <AbsoluteFill>
      <EtangScene c={c} f={f} acts={[franklinE('pense', { gest: 'lit', tilt: -6, look: { x: -20, y: 10 } })]}>
        <Fiole at={onBoard(BERGE, c, 0, -230, 0.12)} s={1.4} />
      </EtangScene>
      <Card k={pop(f, 1)} text="CLAPHAM" sub="près de Londres" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
const CuillereShot: React.FC<ShotProps> = ({ f, cue }) => {
  const cu = cue(6, 'cuillère');
  const et = cue(6, 'étang');
  const c = keys(f, [{ at: 0, c: cam([3.3, 1.35, 0.55], [0.6, 1.0, 0.15], 42, -4) }, { at: et, c: cam([3.0, 1.2, 0.45], [0.6, 0.85, 0.05], 42, -5), dur: 24 }], 0.003);
  const hand = onBoard(BERGE, c, 112, -300, 0.2);
  const pour = f > cu + 4;
  return (
    <AbsoluteFill>
      <EtangScene c={c} f={f + 60} focus={hand} cInf={13} acts={[franklinE('malin', { hands: { r: { x: 112, y: -300 }, l: { x: -40, y: -200 } }, tilt: 8, look: { x: 30, y: 30 } })]}>
        <Cuillere at={hand} rot={[0, faceCam(c, hand) - Math.PI / 2, pour ? -0.6 : 0]} s={2.2} plein={pour ? 0.3 : 1} />
        {pour && <Gouttes from={[hand[0] + 0.12, hand[1] - 0.02, hand[2]]} t={f - cu - 4} n={3} gap={7} to={EAU_Y} r={0.016} />}
        <LL c={c} at={[hand[0] + 0.05, hand[1] + 0.3, hand[2] + 0.12]} text="1 CUILLÈRE" color="#FFD84A" sub="à café" s={0.3} k={pop(f, cu + 2)} />
      </EtangScene>
    </AbsoluteFill>
  );
};
// ===== L7 — « L'huile s'étale, s'étale… »
const etaleR = (f: number, a: number, b: number) => 0.4 + ease(f, a, b) * 10.5;
const Etale: React.FC<ShotProps> = ({ f, d }) => {
  const r = etaleR(f, 0, d + 20);
  const z: Zone = { x: GOUTTE[0], z: GOUTTE[2] - r * 0.55, r };
  const c = keys(f, [{ at: 0, c: cam([3.5, 12, 8], [0, 0, -6], 48, 0) }, { at: d, c: cam([3.0, 14, 7.2], [0, 0, -6.5], 48, 2), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <EtangScene c={c} f={f + 90} zones={[z]} nappe={z} acts={[franklinE('choc', { gest: 'tete', look: { x: -10, y: 30 } })]} />
    </AbsoluteFill>
  );
};
// … « jusqu'à couvrir un quart de terrain de foot. » (studio)
const TerrainShot: React.FC<ShotProps> = ({ f, cue }) => {
  const qu = cue(7, 'quart');
  const c = keys(f, [{ at: 0, c: cam([0, 12.5, 5.5], [0, 0, -0.3], 50, 0) }, { at: qu, c: cam([-0.6, 11.0, 4.6], [-0.9, 0, -1.0], 50, -3), dur: 22 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <group rotation={[0, Math.PI / 2, 0]}><Terrain at={[0, 0, 0]} quart={ease(f, qu - 8, qu + 10)} /></group>
      </St>
      <Card k={pop(f, qu + 4)} text="≈ 2 000 m²" sub="¼ de terrain de foot" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
// ===== L8 — « Et les vagues disparaissent : l'eau devient lisse comme un miroir. »
const Miroir: React.FC<ShotProps> = ({ f, cue, d }) => {
  const mi = cue(8, 'miroir');
  const z: Zone = { x: 0, z: ETANG_Z + 1, r: 15 };
  const c = keys(f, [{ at: 0, c: cam([1.0, 1.9, 3.4], [0.2, 0.7, -4], 44, -4) }, { at: d, c: cam([1.0, 1.8, 3.0], [0.2, 0.75, -4], 44, -5), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <EtangScene c={c} f={f + 120} zones={[z]} nappe={z} acts={[franklinE(f < mi ? 'choc' : 'joie', { gest: f < mi ? 'tete' : 'bras', tilt: 8, look: { x: 20, y: 20 } })]} />
      <Card k={pop(f, mi - 2)} text="LISSE" sub="comme un miroir" y={260} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Mais les marins, eux, le savaient depuis des siècles. » (pont au soir)
const Marins: React.FC<ShotProps> = ({ f, cue, d }) => {
  const sa = cue(9, 'savaient');
  const c = keys(f, [{ at: 0, c: cam([0.4, 1.7, -1.4], [-0.2, 1.3, 3.6], 46, 3) }, { at: d, c: cam([0.4, 1.65, -0.9], [-0.2, 1.35, 3.6], 46, 4), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <PontScene c={c} f={f} acts={[
        { who: 'vieux', at: [-0.3, 0, 3.6], h: H, expr: f < sa ? 'malin' : 'grin', seed: 7, gest: 'hanches', tilt: f < sa ? -6 : 10, look: { x: 0, y: 0 } },
        { who: 'sauveteur2', at: [-1.5, 0, 4.3], h: H, expr: 'rire', seed: 2, laugh: true, gest: 'ventre' },
        { who: 'sauveteur1', at: [1.0, 0, 4.3], h: H, expr: 'grin', seed: 1, gest: 'doigt', tilt: 6 },
      ]}>
        <Bidon at={[0.6, 0, 2.7]} ry={Math.PI + 0.2} s={1.1} />
      </PontScene>
      <Card k={pop(f, sa - 4)} text="LES MARINS" sub="le savaient déjà" y={260} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L10 — « En pleine tempête, ils laissaient traîner un sac d'huile de poisson, percé d'une aiguille. »
const SAC_L: V3 = [-3.6, 0, 1.6]; // dans l'eau, derrière le canot (repère monde, approx.)
const Sac: React.FC<ShotProps> = ({ f, cue, d }) => {
  const tr = cue(10, 'traîner');
  const zones: Zone[] = [{ x: -4.2, z: 2.6, r: 0.6 + ease(f, tr, d + 30) * 3 }];
  const pose = poseCanot(W_TEMP, f + 160, 0, 0, R_BOAT, zones);
  const sacT = ease(f, tr - 12, tr + 4);
  const hand = pose.w([-1.9, 1.2, 0.5]);
  const sacAt: V3 = [hand[0] + (SAC_L[0] - hand[0]) * sacT, hand[1] + (pose.p[1] - 0.1 - hand[1]) * sacT + Math.sin(sacT * Math.PI) * 0.8, hand[2] + (SAC_L[2] + 1 - hand[2]) * sacT];
  const c = kicks(keys(f, [{ at: 0, c: cam([-6.5, 3.4, 8.2], [-2.0, 0.8, 0.6], 44, -5) }, { at: tr, c: cam([-6.0, 3.1, 7.4], [-2.4, 0.6, 0.8], 44, -6), dur: 22 }], 0.003), f, [{ at: tr + 4, amp: 2 }]);
  return (
    <AbsoluteFill>
      <TempeteScene c={c} f={f + 160} zones={zones} nappe={zones[0]} acts={equipage(pose, ['peur', 'inquiet', 'colere'], [{ gest: 'tete' }, { tilt: -8 }, { gest: f < tr ? 'leve' : 'montreG', tilt: 6 }])}>
        <CanotPose pose={pose} avirons={(f + 160) / 8} />
        <SacHuile at={sacAt} s={1.6} fuite={sacT} t={f} trous={4} corde={hand} />
      </TempeteScene>
      <Card k={pop(f, 1)} text="EN PLEINE TEMPÊTE" y={260} rot={3} />
    </AbsoluteFill>
  );
};
const AiguilleShot: React.FC<ShotProps> = ({ f, cue }) => {
  const po = cue(10, 'poisson');
  const pe = cue(10, 'percé');
  const c = keys(f, [{ at: 0, c: cam([0.8, 1.45, 2.7], [0, 1.2, 0], 40, 4) }, { at: pe, c: cam([0.6, 1.35, 2.2], [0.05, 1.12, 0], 40, 5), dur: 18 }], 0.003);
  const ni = ease(f, pe - 6, pe + 4);
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={[0, 1.1, 0]} cInf={14}>
        <SacHuile at={[0, 1.1, 0]} s={1.5} fuite={ease(f, pe + 2, pe + 12)} t={f} trous={f > pe + 2 ? 4 : 0} />
        <spotLight position={[1.2, 2.6, 2]} angle={0.6} penumbra={0.5} intensity={30} distance={8} color="#fff0d8" />
        <Aiguille at={[0.42 - ni * 0.17, 1.02, 0.22 - ni * 0.04]} rot={[0, 0, 1.25]} s={2} />
        <LL c={c} at={[-0.05, 1.72, -0.1]} text="HUILE DE POISSON" color="#FFD84A" sub="dans de l'étoupe" s={0.5} k={pop(f, po)} />
      </St>
    </AbsoluteFill>
  );
};
// ===== L11 — « Autour du canot, les vagues arrêtaient de se briser. » (vue de haut)
const Autour: React.FC<ShotProps> = ({ f, d }) => {
  const zones: Zone[] = [{ x: -1.5, z: 1.5, r: 9 }];
  const pose = poseCanot(W_TEMP, f + 230, 0, 0, R_BOAT, zones);
  const c = keys(f, [{ at: 0, c: cam([4, 15, 11], [0, 0, 0], 50, 0) }, { at: d, c: cam([3.6, 17, 10], [0, 0, 0], 50, 3), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <TempeteScene c={c} f={f + 230} zones={zones} nappe={zones[0]} pluie={false} acts={equipage(pose, ['joie', 'choc', 'grin'], [{ gest: 'bras' }, {}, {}])}>
        <CanotPose pose={pose} avirons={(f + 230) / 8} />
      </TempeteScene>
      <Card k={pop(f, 2)} text="PLUS DE DÉFERLANTES" sub="autour du canot" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
// ===== L12 — « Comment quelques gouttes peuvent-elles faire ça ? » (l'étang devenu lisse)
const Comment: React.FC<ShotProps> = ({ f, d }) => {
  const z: Zone = { x: 0, z: ETANG_Z + 1, r: 15 };
  const c = punch(cam([1.8, 1.6, 3.6], [0.5, 1.3, 0.2], 42, -4), f, 0, d, 0.007);
  return (
    <AbsoluteFill>
      <EtangScene c={c} f={f + 200} zones={[z]} nappe={z} focus={[0.6, 1.3, 0.6]} cInf={12} acts={[franklinE('pense', { gest: 'menton', tilt: -10, look: { x: -20, y: -10 } })]} />
      <Bam k={pop(f, 3)} text="COMMENT ?" x={540} y={560} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L13 — « En fait, l'huile s'étale jusqu'à ne faire qu'une seule molécule d'épaisseur. » (studio, coupe)
const EnFait: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([1.2, 2.4, 4.6], [0, 0.8, 0], 44, 3) }, { at: d, c: cam([1.0, 2.0, 3.8], [0.2, 0.9, 0], 44, 4), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Coupe frame={f} huile={ease(f, 6, d)} />
      </St>
      <Card k={pop(f, 1)} text="EN FAIT…" sub={f >= 14 ? "l'eau, vue en coupe" : undefined} y={260} rot={-3} />
    </AbsoluteFill>
  );
};
const Molecule: React.FC<ShotProps> = ({ f, cue, d }) => {
  const mo = cue(13, 'molécule');
  const c = punch(cam([1.5, COUPE_Y + 0.55, 1.9], [0.7, COUPE_Y + 0.08, 0.2], 38, -4), f, 0, d, 0.008);
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={[0.6, COUPE_Y, 0.4]} cInf={12}>
        <Coupe frame={f} huile={1} />
      </St>
      <Card k={pop(f, mo)} text="1 MOLÉCULE" sub="d'épaisseur" y={260} rot={3} />
    </AbsoluteFill>
  );
};
// vent : flèches qui avancent vers +x au-dessus de la surface ; `glisse` : elles restent à plat
const Vent: React.FC<{ f: number; glisse?: boolean; y?: number }> = ({ f, glisse = false, y = COUPE_Y + 0.28 }) => (
  <>
    {[0, 1, 2].map((i) => {
      const x = -COUPE_W / 2 - 0.6 + (((f * 0.045 + i * 1.6) % 4.8));
      const dip = glisse ? 0 : -0.12 * Math.max(0, Math.sin((x + 2) * 1.2));
      return <Fleche key={i} from={[x - 0.7, y + i * 0.12 + dip * 0.4, -0.2 + i * 0.25]} to={[x, y + i * 0.12 + dip, -0.2 + i * 0.25]} color="#E8F4FF" r={0.025} />;
    })}
  </>
);
// ===== L14 — « Or le vent fabrique les vagues en s'accrochant à de minuscules rides. »
const Rides: React.FC<ShotProps> = ({ f, cue }) => {
  const ve = cue(14, 'vent');
  const ri = cue(14, 'rides');
  const c = keys(f, [{ at: 0, c: cam([0.8, 1.9, 3.2], [0, 1.0, 0], 42, 4) }, { at: ri, c: cam([0.6, 1.5, 2.4], [0.1, 1.0, 0], 42, 5), dur: 20 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Coupe frame={f} rides={ease(f, ve, ri + 6)} />
        <Vent f={f} />
        <LL c={c} at={[-0.1, 1.6, 0]} text="LE VENT" color="#E8F4FF" s={0.55} k={pop(f, ve)} />
        <LL c={c} at={[0.5, 1.3, 0.3]} text="RIDES" color="#FFD84A" s={0.5} k={pop(f, ri)} />
      </St>
    </AbsoluteFill>
  );
};
// ===== L15 — « Sur l'huile, les rides ne se forment plus : le vent glisse. »
const Glisse: React.FC<ShotProps> = ({ f, cue }) => {
  const gl = cue(15, 'glisse');
  const c = keys(f, [{ at: 0, c: cam([-0.6, 1.7, 3.0], [0, 1.0, 0], 42, -4) }, { at: gl, c: cam([-0.4, 1.4, 2.4], [0.1, 1.0, 0], 42, -5), dur: 20 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Coupe frame={f} huile={1} />
        <Vent f={f * 1.6} glisse y={COUPE_Y + 0.2} />
        <LL c={c} at={[0, 1.5, 0]} text="LE VENT GLISSE" color="#FFD84A" s={0.7} k={pop(f, gl)} />
      </St>
      <Card k={pop(f, 1)} text="AVEC L'HUILE" y={260} rot={3} />
    </AbsoluteFill>
  );
};
// ===== L16 — « C'est comme essayer d'attraper une savonnette mouillée. »
const SV: V3 = [0, 0, 0];
const SavonShot: React.FC<ShotProps> = ({ f, cue, d }) => {
  const mo = cue(16, 'mouillée');
  const c = punch(cam([0.4, 1.4, 3.0], [0, 1.1, 0], 42, 4), f, 0, d, 0.006);
  const ph = f / 5;
  const flying = f > mo;
  const fx = flying ? (f - mo) * 0.06 : Math.sin(ph) * 0.18;
  const fy = flying ? 1.5 + (f - mo) * 0.05 - 0.004 * (f - mo) ** 2 : 1.45 + Math.abs(Math.cos(ph)) * 0.22;
  const hands = flying ? { l: { x: -60, y: -300 }, r: { x: 60, y: -300 } } : { l: { x: -40 + Math.sin(ph) * 60, y: -300 + Math.cos(ph) * 20 }, r: { x: 40 + Math.sin(ph) * 60, y: -300 - Math.cos(ph) * 20 } };
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'franklin', at: SV, h: H, expr: flying ? 'choc' : 'inquiet', seed: 1, hands, tilt: Math.sin(ph) * 10, look: { x: fx * 100, y: -30 }, flush: 0.5 }]}>
        <Savon at={[fx, fy, 0.25]} rot={[f * 0.3, f * 0.2, f * 0.25]} s={1.6} />
        <Bulles at={[0, 1.3, 0.2]} t={f} n={12} />
      </St>
      <Card k={pop(f, 1)} text="LA SAVONNETTE" sub="mouillée" y={260} rot={-3} />
      <Bam k={bam(f, mo + 2, 20)} text="ZIP !" x={780} y={700} rot={10} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Sans prise, pas de déferlante. » (tempête : hors de la tache, les crêtes se brisent ; dans la tache, rien)
const Deferlante: React.FC<ShotProps> = ({ f, cue, d }) => {
  const de = cue(17, 'déferlante');
  const zones: Zone[] = [{ x: 0, z: 0, r: 9 }];
  const pose = poseCanot(W_TEMP, f + 300, 0, 0, R_BOAT, zones);
  const c = kick(keys(f, [{ at: 0, c: cam([-12, 1.8, 6], [0, 0.4, -1], 42, -6) }, { at: d, c: cam([-11, 1.6, 5.4], [0, 0.4, -1], 42, -6), dur: 30 }], 0.003), f, de, 4);
  return (
    <AbsoluteFill>
      <TempeteScene c={c} f={f + 300} zones={zones} nappe={zones[0]} flash={f >= de - 1 && f < de + 3 ? 0.7 : 0} acts={equipage(pose, ['joie', 'grin', 'joie'])}>
        <CanotPose pose={pose} avirons={(f + 300) / 8} />
      </TempeteScene>
      <Card k={pop(f, 1)} text="SANS PRISE" sub="pas de déferlante" y={260} rot={3} />
    </AbsoluteFill>
  );
};
// ===== L18 — « Bonne nouvelle : plus de vague qui retourne le canot. »
const Bonne: React.FC<ShotProps> = ({ f, d }) => {
  const zones: Zone[] = [{ x: 0, z: 0, r: 9.5 }];
  const pose = poseCanot(W_TEMP, f + 360, 0, 0, R_BOAT, zones);
  const c = keys(f, [{ at: 0, c: cam([4.2, 2.4, 5.6], [0, 1.2, 0], 44, 3) }, { at: d, c: cam([3.8, 2.2, 5.0], [0, 1.25, 0], 44, 4), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <TempeteScene c={c} f={f + 360} zones={zones} nappe={zones[0]} acts={equipage(pose, ['joie', 'rire', 'grin'], [{ gest: 'bras' }, { laugh: true, gest: 'ventre' }, { gest: 'hanches' }])}>
        <CanotPose pose={pose} avirons={(f + 360) / 8} />
      </TempeteScene>
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" sub="le canot ne chavire plus" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
// ===== L19 — « Mauvaise nouvelle : la grosse houle, elle, passe quand même. »
const Mauvaise: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ho = cue(19, 'houle');
  const zones: Zone[] = [{ x: 0, z: 0, r: 9.5 }];
  const ff = f + 40;
  const pose = poseCanot(W_HOULE, ff, 0, 0, R_BOAT, zones);
  const yb = pose.p[1];
  const c = cam([7.0 - lin(f, 0, d) * 0.6, 2.2 + yb * 0.6, 9.6 - lin(f, 0, d) * 0.8], [0, yb + 0.9, 0], 46, -5);
  return (
    <AbsoluteFill>
      <TempeteScene c={c} f={ff} W={W_HOULE} zones={zones} nappe={zones[0]} centre={[0, 0]} acts={equipage(pose, ['peur', 'peur', 'choc'], [{ gest: 'tete' }, { gest: 'bras' }, { gest: 'tete' }])}>
        <CanotPose pose={pose} avirons={ff / 8} />
      </TempeteScene>
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" sub={f >= ho - 3 ? 'la houle passe quand même' : undefined} y={260} rot={3} />
    </AbsoluteFill>
  );
};
// ===== L20 — « Pourtant, au Royaume-Uni, les canots de sauvetage ont dû en emporter jusqu'en 1998. » (studio)
const Regle: React.FC<ShotProps> = ({ f, cue, d }) => {
  const an = cue(20, '1998');
  const ca = cue(20, 'canots');
  const c = keys(f, [{ at: 0, c: cam([6.2, 2.8, 7.8], [0, 1.0, 0], 44, 3) }, { at: an, c: cam([5.0, 2.3, 6.4], [0.3, 1.1, 0.6], 44, 4), dur: 24 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <group position={[0, 0.55, -0.4]} rotation={[0, -0.5, 0]}><Canot orange /></group>
        <mesh position={[0, 0.12, -0.4]} rotation={[0, -0.5, 0]}><boxGeometry args={[5, 0.24, 0.8]} /><meshStandardMaterial color="#2a2a4a" roughness={0.5} /></mesh>
        <Bidon at={[1.3, 0, 1.6]} ry={0.62} s={2.0} label="HUILE" />
        <LL c={c} at={[-0.4, 2.15, 0.2]} text="OBLIGATOIRE" color="#FFD84A" sub="à bord" s={1.1} k={pop(f, ca)} />
        <LL c={c} at={[1.2, 1.45, 1.6]} text="JUSQU'EN 1998" color="#FF7A5A" s={0.95} k={pop(f, an)} />
      </St>
      <Card k={pop(f, 1)} text="ROYAUME-UNI" y={260} rot={-3} />
      {d > 0 && null}
    </AbsoluteFill>
  );
};
// ===== L21 — « Et le capitaine de Franklin avait raison depuis le début : c'était juste l'eau grasse des cuisiniers. »
const Raison: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ra = cue(21, 'raison');
  const c = keys(f, [{ at: 0, c: cam([-2.3, 4.2, 10.4], [-2.3, 3.7, 2.6], 44, 4) }, { at: ra, c: cam([-2.3, 4.1, 9.4], [-2.3, 3.75, 2.6], 44, 5), dur: 22 }], 0.003);
  return (
    <AbsoluteFill>
      <NavireProche c={c} f={f + 300} acts={[
        { who: 'capitaine', at: CAP, h: H, expr: f < ra ? 'malin' : 'grin', seed: 4, gest: 'hanches', tilt: 10, look: { x: 20, y: 0 } },
        { who: 'franklin', at: FRK, h: H, expr: f < ra ? 'inquiet' : 'gene', seed: 1, gest: 'tete', tilt: -8, flush: f >= ra ? 0.8 : 0, look: { x: -20, y: 6 } },
      ]} />
      <Card k={pop(f, ra - 2)} text="IL AVAIT RAISON" y={260} rot={3} />
      {d > 0 && null}
    </AbsoluteFill>
  );
};
const Cuisiniers: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ea = cue(21, "l'eau");
  const t0 = ea - 14;
  const tilt = ease(f, t0, t0 + 10) * 1.4;
  const zones: Zone[] = [{ x: CUI[0] - 2, z: 6.5, x2: CUI[0] - 60, z2: 9, r: 1 + ease(f, t0 + 8, d) * 4 }];
  const c = keys(f, [{ at: 0, c: cam([8.5, 4.6, 13], [0, 2.2, 3.5], 44, -3) }, { at: d, c: cam([7.8, 4.4, 12], [0, 2.3, 3.6], 44, -4), dur: 40 }], 0.003);
  const hand = onBoard(CUI, c, 70, -250, 0.25);
  return (
    <AbsoluteFill>
      <NavireProche c={c} f={f + 330} zones={zones} nappes={zones} acts={[
        { who: 'cuisinier', at: CUI, h: H, expr: 'joie', seed: 6, gest: 'montreD', tilt: 6 },
        { who: 'capitaine', at: CAP, h: H, expr: 'grin', seed: 4, gest: 'hanches', tilt: 10 },
        { who: 'franklin', at: FRK, h: H, expr: 'gene', seed: 1, gest: 'menton', flush: 0.8, tilt: -8 },
      ]}>
        <Seau at={hand} ry={-0.3} pente={tilt} s={1.1} plein={f < t0 + 8} />
        {f > t0 && <JetEau from={[hand[0] + 0.15, hand[1] + 0.3, hand[2] + 0.1]} t={f - t0} v={[1.4, 0.6]} dir={-1.3} />}
      </NavireProche>
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, promesse: PromesseShot, convoi: ConvoiShot, sillage: Sillage, capitaine: Capitaine, cuistot: CuistotShot,
  sceptique: Sceptique, etang: EtangShot, cuillere: CuillereShot, etale: Etale, terrain: TerrainShot, miroir: Miroir,
  marins: Marins, sac: Sac, aiguille: AiguilleShot, autour: Autour, comment: Comment, enfait: EnFait, molecule: Molecule,
  rides: Rides, glisse: Glisse, savon: SavonShot, deferlante: Deferlante, bonne: Bonne, mauvaise: Mauvaise, regle: Regle,
  raison: Raison, cuisiniers: Cuisiniers,
};
