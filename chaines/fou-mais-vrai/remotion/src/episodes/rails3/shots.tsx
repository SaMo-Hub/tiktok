import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kick, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, ease, lin } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { textTex } from '../../three/Instanced';
import { Bam, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Label } from '../hasard3/objets';
import { Studio } from '../loto3/Decors';
import { LOOKS } from './cast';
import { Ambiance, BAL_Y, G, Paysage, RAIL_TOP, Rame, TRAV_PAS, Voie, VoieProps } from './Decors';
import { Attache, Fleche, Lit, PanneauVitesse, Rouleau, Soudure, Tendeur } from './objets';

// Épisode 21 en 3D : « Pourquoi les rails parfaits ne marchent pas ». Style v2 (comme tickets3).
// Gabarit « plan A, plan B, plan C ». Lieux : la voie ferrée sous la canicule (midi), en Floride, au petit matin
// (pose des longs rails soudés), au soir ; le studio noir (loto3) pour le rail qui s'allonge, le lit, le schéma.

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });
const GRADE: Record<Ambiance, P['grade']> = { midi: 'jour', matin: 'jour', soir: 'dore', floride: 'jour' };

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Ext: React.FC<SceneP & { amb?: Ambiance; voie?: VoieProps; soleil?: boolean }> = ({ c, f, focus, cInf, acts = [], children, amb = 'midi', voie = {}, soleil }) => (
  <Scene3D cam={c} post={v2(GRADE[amb], c, focus, cInf)} env={0.3}>
    <Paysage ambiance={amb} soleil={soleil} />
    <Voie {...voie} />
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

// ---- repères
const H = 1.6;
const head = (at: V3, h = H): V3 => [at[0], at[1] + h * 0.857, at[2]];
const faceCam = (c: CamSpec, p: V3) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
const bam = (f: number, at: number, len = 16) => pop(f, at) * (f < at + len ? 1 : 0);
const L: React.FC<{ c: CamSpec; at: V3; text: string; color?: string; sub?: string; s?: number; k?: number }> = ({ c, at, k = 1, s = 1, ...rest }) =>
  k <= 0 ? null : <Label at={at} ry={faceCam(c, at)} s={s * Math.min(1, k)} {...rest} />;
const JOINTS_B = Array.from({ length: 26 }, (_, i) => 9 - i * 18); // plan B : un joint tous les 18 m (… 9, -9, -27 …)
const JOINTS_A = JOINTS_B; // plan A : mêmes coupes, sans jeu ni éclisse
const RAIL_D = G; // rail de droite
const ING: V3 = [2.8, 0, 0.6];
const ing = (expr: Act['expr'], extra: Partial<Act> = {}): Act => ({ who: 'ingenieur', at: ING, h: H, expr, seed: 5, ...extra });

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo (test du 05/11/2026)
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 250, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '18px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 104, lineHeight: 1.0, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>CETTE VOIE</div>
    <div style={{ fontWeight: 1000, fontSize: 104, lineHeight: 1.05, color: '#B0322A', letterSpacing: 2, whiteSpace: 'nowrap' }}>VA SE TORDRE</div>
  </div>
);
// Carton de plan (A, B, C)
const Plan: React.FC<{ k: number; n: string; nom: string }> = ({ k, n, nom }) => k <= 0 ? null : (
  <div style={{ position: 'absolute', left: 540, top: 200, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', textAlign: 'center', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 130, color: '#F5D33A', WebkitTextStroke: `16px ${C.ink}`, paintOrder: 'stroke fill', letterSpacing: 4, textShadow: '0 10px 0 rgba(0,0,0,0.4)', whiteSpace: 'nowrap' }}>{n}</div>
    <div style={{ display: 'inline-block', marginTop: 4, background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '8px 30px 6px', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontWeight: 1000, fontSize: 52, color: '#B0322A', whiteSpace: 'nowrap' }}>{nom}</div>
  </div>
);

// ===== L0 — « Des rails parfaits font dérailler les trains. »
const KZ = -9;
const Accroche: React.FC<ShotProps> = ({ f, cue }) => {
  const de = cue(0, 'dérailler');
  const a = 0.12 + ease(f, de - 6, de + 3) * 0.75;
  const c = kicks(keys(f, [{ at: 0, c: cam([1.6, 3.6, 3.2], [0, 0.2, -11], 46, -4) }, { at: de, c: cam([1.3, 3.2, 2.0], [0.1, 0.2, -11], 44, -5), dur: 18 }], 0.003), f, [{ at: de + 2, amp: 4 }]);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} soleil voie={{ kink: { z: KZ, a, w: 4 }, joints: JOINTS_A, gap: 0.001, zmax: 12, eclisses: false }}>
        <Rame z={-140 + f * 0.5} n={4} dist={f * 0.5} />
      </Ext>
      <Promesse />
      <Bam k={bam(f, de + 2, 20)} text="CRAC !" x={760} y={1080} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L1 — « Alors les ingénieurs ont trouvé la parade : étirer les rails comme des élastiques. »
const PromesseShot: React.FC<ShotProps> = ({ f, cue }) => {
  const et = cue(1, 'étirer');
  const c = keys(f, [{ at: 0, c: cam([4.6, 1.7, 5.6], [1.9, 1.0, -0.6], 44, 3) }, { at: et, c: cam([4.3, 1.6, 4.7], [1.85, 0.95, -0.8], 44, 4), dur: 20 }], 0.003);
  const k = ease(f, et - 4, et + 10);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} acts={[ing(f < et ? 'malin' : 'grin', { gest: f < et ? 'menton' : 'montreG', tilt: f < et ? -6 : 8, look: { x: -25, y: 4 } })]} voie={{ joints: [], zmin: -300 }}>
        {k > 0 && <Fleche from={[RAIL_D, RAIL_TOP + 0.12, -2.0]} to={[RAIL_D, RAIL_TOP + 0.12, -2.0 - 1.3]} k={k} color="#FFD84A" r={0.05} />}
        {k > 0 && <Fleche from={[RAIL_D, RAIL_TOP + 0.12, 1.4]} to={[RAIL_D, RAIL_TOP + 0.12, 1.4 + 1.3]} k={k} color="#FFD84A" r={0.05} />}
        <L c={c} at={[0.5, 1.75, -2.4]} text="ÉTIRÉS" color="#FFD84A" sub="comme des élastiques" s={0.95} k={pop(f, et + 4)} />
      </Ext>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « Plan A : des rails d'acier collés bout à bout. »
const PlanA: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([RAIL_D + 0.55, 0.85, 10.6], [RAIL_D, 0.55, 8.2], 42, -4), f, 0, d, 0.005);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} focus={[RAIL_D, RAIL_TOP, 9]} cInf={12} voie={{ joints: JOINTS_A, gap: 0.001, eclisses: false }}>
      </Ext>
      <Plan k={pop(f, 1)} n="PLAN A" nom="COLLÉS BOUT À BOUT" />
    </AbsoluteFill>
  );
};

// ===== L3 — « Une voie parfaite, lisse, silencieuse. »
const Parfaite: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([6.2, 1.9, 6.4], [1.0, 1.7, -8], 46, 0) }, { at: d, c: cam([5.8, 1.8, 5.2], [1.0, 1.8, -8], 46, 3), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} acts={[{ who: 'ingenieur', at: [3.9, 0, 0.9], h: H, expr: 'joie', seed: 5, gest: 'hanches', tilt: 8, look: { x: -20, y: 0 } }]} voie={{ joints: JOINTS_A, gap: 0.001, eclisses: false }}>
        <Rame z={-30 + f * 0.45} n={4} dist={f * 0.45} />
      </Ext>
      <Card k={pop(f, 1)} text="LA VOIE PARFAITE" sub="lisse, silencieuse" y={260} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Mais au soleil, un rail chauffe jusqu'à vingt degrés de plus que l'air. »
const Soleil: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([3.6, 0.8, 4.4], [2.7, 2.0, -2], 44, -3) }, { at: d, c: cam([3.4, 0.85, 3.8], [2.7, 2.1, -2], 44, -4), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} soleil acts={[ing('inquiet', { flush: 0.7, tilt: -10, look: { x: 10, y: -20 }, gest: 'tete' })]} voie={{ joints: JOINTS_A, gap: 0.001, eclisses: false }} />
      <Card k={pop(f, 1)} text="MAIS AU SOLEIL…" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
const Thermo: React.FC<ShotProps> = ({ f, d, cue }) => {
  const v = cue(4, 'vingt');
  const c = kick(punch(cam([1.7, 0.95, 2.0], [RAIL_D, 0.65, -0.6], 42, 4), f, 0, d, 0.005), f, v + 2, 2);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} focus={[RAIL_D, RAIL_TOP, -0.4]} cInf={13} voie={{ joints: JOINTS_A, gap: 0.001, eclisses: false }}>
        <L c={c} at={[RAIL_D + 0.1, RAIL_TOP + 0.3, -0.3]} text="+20 °C" color="#FF5A3A" sub="de plus que l'air" s={0.55} k={pop(f, v)} />
      </Ext>
    </AbsoluteFill>
  );
};

// ===== L5 — « Et l'acier chaud s'allonge : presque un demi-mètre par kilomètre entre l'hiver et l'été. » (studio)
const Allonge: React.FC<ShotProps> = ({ f, cue }) => {
  const de = cue(5, 'demi');
  const ete = cue(5, "l'été");
  const ext = ease(f, de - 10, de + 12) * 0.46;
  const c = keys(f, [{ at: 0, c: cam([2.3, 1.5, 2.6], [0.4, 0.45, -0.2], 44, 3) }, { at: de, c: cam([2.1, 1.45, 2.3], [0.45, 0.5, 0.0], 44, 4), dur: 20 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Voie zmin={-14} zmax={0.4 + ext} joints={[]} />
        <spotLight position={[2.5, 4, 3]} angle={0.8} penumbra={0.6} intensity={70} distance={14} color="#fff0d8" />
        <ambientLight intensity={0.6} />
        <mesh position={[0, 0.012, 0.4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.2, 0.03]} /><meshBasicMaterial color="#7AD8FF" toneMapped={false} /></mesh>
        <L c={c} at={[0.15, 1.2, 0.1]} text="+46 cm" color="#FFD84A" sub={f >= ete - 3 ? "par km, de l'hiver à l'été" : 'par kilomètre'} s={0.6} k={pop(f, de)} />
      </St>
    </AbsoluteFill>
  );
};

// ===== L6 — « Coincé, il pousse sur le côté… et la voie se tord d'un coup. »
const Coince: React.FC<ShotProps> = ({ f, cue }) => {
  const co = cue(6, 'côté');
  const k = ease(f, 0, 10);
  const a = 0.03 + ease(f, co - 4, co + 10) * 0.05;
  const c = keys(f, [{ at: 0, c: cam([1.5, 2.7, 1.6], [0.95, 0.3, -3.6], 44, 4) }, { at: co, c: cam([1.45, 2.5, 0.9], [0.95, 0.3, -3.6], 42, 5), dur: 18 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} voie={{ kink: { z: -3.6, a, w: 2.2 }, joints: JOINTS_A, gap: 0.001, eclisses: false }}>
        <Fleche from={[RAIL_D, RAIL_TOP + 0.15, -8]} to={[RAIL_D, RAIL_TOP + 0.15, -5.4]} k={k} r={0.05} />
        <Fleche from={[RAIL_D, RAIL_TOP + 0.15, -0.2]} to={[RAIL_D, RAIL_TOP + 0.15, -1.9]} k={k} r={0.05} />
        {f >= co - 4 && <Fleche from={[RAIL_D + 0.2, RAIL_TOP + 0.15, -3.6]} to={[RAIL_D + 0.75, RAIL_TOP + 0.15, -3.6]} k={ease(f, co - 4, co + 6)} color="#FFD84A" r={0.06} />}
      </Ext>
      <Card k={pop(f, 1)} text="COINCÉ" sub={f >= co - 3 ? 'il pousse sur le côté' : undefined} y={260} rot={3} />
    </AbsoluteFill>
  );
};
const Tord: React.FC<ShotProps> = ({ f, cue, d }) => {
  const to = cue(6, 'tord');
  const a = 0.08 + ease(f, to - 3, to + 3) * 0.85;
  const c = kick(keys(f, [{ at: 0, c: cam([3.4, 5.2, 4.5], [0, 0.3, -10], 46, -4) }, { at: d, c: cam([3.1, 5.6, 4.0], [0, 0.3, -10], 46, -5), dur: 30 }], 0.003), f, to + 1, 5);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} voie={{ kink: { z: -10, a, w: 4 }, joints: JOINTS_A, gap: 0.001, eclisses: false }} />
      <Bam k={bam(f, to + 1, 22)} text="BANG !" x={330} y={820} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L7 — « En Floride, en 2002, un train a déraillé sur une voie tordue par la chaleur. »
const FK = -14;
const Floride: React.FC<ShotProps> = ({ f, cue }) => {
  const dr = cue(7, 'déraillé');
  const z = -52 + 0.62 * Math.min(f, dr) + 0.28 * Math.max(0, f - dr) - 0.004 * Math.max(0, f - dr) ** 2 * 0.5;
  const der = ease(f, dr, dr + 34);
  const c = kick(keys(f, [{ at: 0, c: cam([13, 7.5, 9], [0, 1.5, -22], 46, -3) }, { at: dr, c: cam([11, 6.5, 6], [0, 1.5, -18], 44, -4), dur: 30 }], 0.003), f, dr + 6, 4);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} amb="floride" voie={{ kink: { z: FK, a: 0.75, w: 4 } }}>
        <Rame z={Math.min(z, -2)} n={5} derail={der} k={{ z: FK, a: 0.75, w: 4 }} dist={z} />
      </Ext>
      <Card k={pop(f, 2)} text="FLORIDE, 2002" sub={f >= dr - 3 ? 'voie tordue par la chaleur' : undefined} y={260} rot={-3} />
    </AbsoluteFill>
  );
};
// ===== L8 — « Quatre morts. »
const Morts: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([-9, 4.2, 4], [0, 1.6, -20], 44, 3), f, 0, d, 0.004);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} amb="floride" voie={{ kink: { z: FK, a: 0.75, w: 4 } }}>
        <Rame z={-2} n={5} derail={1} k={{ z: FK, a: 0.75, w: 4 }} />
      </Ext>
      <Card k={pop(f, 1)} text="4 MORTS" y={260} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Plan B : un petit trou entre deux rails, tous les dix-huit mètres. »
const JZ = -9; // joint de référence
const PlanB: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([RAIL_D + 0.5, 0.82, JZ + 1.4], [RAIL_D, 0.55, JZ - 0.2], 42, 4), f, 0, d, 0.005);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} focus={[RAIL_D, RAIL_TOP, JZ]} cInf={12} voie={{ joints: JOINTS_B, gap: 0.03 }}>
        <Fleche from={[RAIL_D, RAIL_TOP + 0.35, JZ]} to={[RAIL_D, RAIL_TOP + 0.04, JZ]} k={ease(f, 14, 24)} color="#FFD84A" r={0.018} />
      </Ext>
      <Plan k={pop(f, 1)} n="PLAN B" nom="UN PETIT TROU" />
    </AbsoluteFill>
  );
};
const DixHuit: React.FC<ShotProps> = ({ f, cue, d }) => {
  const dh = cue(9, 'dix');
  const c = keys(f, [{ at: 0, c: cam([2.4, 3.4, -1], [0, 0.3, -24], 46, -3) }, { at: d, c: cam([2.2, 3.7, -1.8], [0, 0.3, -24], 46, -4), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} voie={{ joints: JOINTS_B, gap: 0.03 }}>
        {[-9, -27, -45].map((z, i) => <Fleche key={z} from={[0, 2.2, z]} to={[0, 0.8, z]} k={ease(f, i * 4, i * 4 + 10)} color="#FFD84A" r={0.12} />)}
        <L c={c} at={[0, 1.4, -13]} text="18 m" color="#FFD84A" s={2.2} k={pop(f, dh)} />
      </Ext>
    </AbsoluteFill>
  );
};

// ===== L10 — « L'été, le rail s'allonge dans le vide. »
const Vide: React.FC<ShotProps> = ({ f, d }) => {
  const g = 0.035 - ease(f, 8, d - 6) * 0.03;
  const c = keys(f, [{ at: 0, c: cam([RAIL_D - 0.45, 0.8, JZ + 1.2], [RAIL_D, 0.56, JZ - 0.1], 40, -4) }, { at: d, c: cam([RAIL_D - 0.4, 0.75, JZ + 0.9], [RAIL_D, 0.56, JZ - 0.1], 40, -5), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} focus={[RAIL_D, RAIL_TOP, JZ]} cInf={13} voie={{ joints: JOINTS_B, gap: g }}>
        <L c={c} at={[RAIL_D, RAIL_TOP + 0.3, JZ - 0.15]} text="ÇA PASSE" color="#7CFF6A" s={0.32} k={pop(f, d - 12)} />
      </Ext>
      <Card k={pop(f, 1)} text="L'ÉTÉ" sub="le trou se referme" y={260} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L11 — « Mais chaque roue cogne dans chaque trou : tac-tac, tac-tac. »
const TacTac: React.FC<ShotProps> = ({ f, cue }) => {
  const t1 = cue(11, 'tac');
  const t2 = t1 + 16;
  const v = 0.26;
  const z = JZ + 1.95 + v * (f - t1); // le 1er essieu passe sur le joint au 1er « tac »
  const taps = [t1, t1 + 7, t2, t2 + 7];
  const c = kicks(cam([RAIL_D + 2.3, 0.85, JZ + 1.3], [RAIL_D, 0.75, JZ - 0.3], 44, 4), f, taps.map((at) => ({ at, amp: 3 })));
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} voie={{ joints: JOINTS_B, gap: 0.03 }}>
        <Rame z={z} n={2} dist={z} />
      </Ext>
      <Card k={pop(f, 1)} text="CHAQUE ROUE" sub="cogne dans chaque trou" y={260} rot={-3} />
      <Bam k={bam(f, t1, 12)} text="TAC !" x={300} y={900} rot={-8} />
      <Bam k={bam(f, t1 + 7, 9)} text="TAC !" x={760} y={1000} rot={8} />
      <Bam k={bam(f, t2, 12)} text="TAC !" x={330} y={1060} rot={-6} />
      <Bam k={bam(f, t2 + 7, 14)} text="TAC !" x={740} y={860} rot={10} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Bonne nouvelle : la voie ne se tord plus. »
const Bonne: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([4.6, 1.6, 4.6], [1.6, 1.15, -3], 44, 3) }, { at: d, c: cam([4.3, 1.6, 3.9], [1.7, 1.2, -3], 44, 4), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} acts={[ing('joie', { gest: 'leve', tilt: 10 })]} voie={{ joints: JOINTS_B, gap: 0.03 }} />
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" sub="la voie ne se tord plus" y={260} rot={3} />
    </AbsoluteFill>
  );
};
// ===== L13 — « Mauvaise nouvelle : chaque choc abîme les rails et les roues. »
const Mauvaise: React.FC<ShotProps> = ({ f, cue }) => {
  const ch = cue(13, 'choc');
  const c = kick(keys(f, [{ at: 0, c: cam([RAIL_D + 0.5, 0.95, JZ + 1.1], [RAIL_D, 0.58, JZ], 40, -4) }, { at: ch, c: cam([RAIL_D + 0.4, 0.85, JZ + 0.75], [RAIL_D, 0.58, JZ], 40, -5), dur: 16 }], 0.003), f, ch, 3);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} focus={[RAIL_D, RAIL_TOP, JZ]} cInf={12} voie={{ joints: JOINTS_B, gap: 0.03, usure: true }}>
      </Ext>
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" sub={f >= ch - 3 ? 'chaque choc abîme tout' : undefined} y={260} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Plan C : souder tous les rails en un seul, long de plusieurs kilomètres. »
const SZ = -1.0;
const PlanC: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([RAIL_D + 2.2, 1.05, SZ + 2.6], [RAIL_D + 0.1, 0.75, SZ - 0.4], 42, 3) }, { at: d, c: cam([RAIL_D + 2.0, 1.0, SZ + 2.2], [RAIL_D + 0.1, 0.75, SZ - 0.4], 42, 4), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} acts={[{ who: 'ouvrier1', at: [RAIL_D + 0.75, BAL_Y * 0.6, SZ - 1.4], h: H, expr: 'pense', seed: 8, gest: 'bras', look: { x: 0, y: 12 } }]} voie={{ joints: [SZ], gap: 0.025, eclisses: false, beton: true }}>
        <Soudure x={RAIL_D} z={SZ} t={lin(f, 6, d + 10)} frame={f} />
      </Ext>
      <Plan k={pop(f, 1)} n="PLAN C" nom="TOUT SOUDER" />
    </AbsoluteFill>
  );
};
const Kilometres: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([2.2, 3.0, 4], [0, 0.4, -30], 46, 3) }, { at: d, c: cam([2.6, 6.5, 6], [0, 0.4, -40], 46, 4), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} voie={{ beton: true }}>
        <L c={c} at={[0, 2.4, -30]} text="1 SEUL RAIL" color="#FFD84A" sub="de plusieurs km" s={1.4} k={pop(f, cue(14, 'plusieurs') - 4)} />
      </Ext>
    </AbsoluteFill>
  );
};

// ===== L15 — « Retour au plan A ? »
const Retour: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([2.4, 1.55, 2.6], [2.8, 1.35, 0.6], 42, 4), f, 0, d, 0.008);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} focus={head(ING)} cInf={13} soleil acts={[ing('inquiet', { flush: 0.5, tilt: -12, look: { x: -20, y: -6 } })]} voie={{ beton: true }} />
      <Card k={pop(f, 1)} text="RETOUR AU PLAN A ?" y={260} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L16 — « En fait, avant de le fixer, on le tire. » (petit matin)
const TZ = -1.2;
const EnFait: React.FC<ShotProps> = ({ f, cue }) => {
  const ti = cue(16, 'tire');
  const g = 0.09 - ease(f, ti - 4, ti + 26) * 0.03;
  const c = keys(f, [{ at: 0, c: cam([4.4, 1.9, 3.4], [1.7, 0.85, -1.4], 44, -3) }, { at: ti, c: cam([4.1, 1.8, 2.8], [1.7, 0.85, -1.3], 44, -4), dur: 22 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} amb="matin" acts={[
        ing(f < ti ? 'malin' : 'grin', { at: [2.6, 0, -0.4], gest: 'doigt', tilt: 8, look: { x: -20, y: 6 } }),
        { who: 'ouvrier1', at: [2.0, 0.1, TZ - 1.8], h: H, expr: 'pense', seed: 8, gest: 'bras', look: { x: -20, y: 10 } },
      ]} voie={{ joints: [TZ], gap: g, eclisses: false, beton: true, zmin: -300 }}>
        <Tendeur z={TZ} gap={g} />
      </Ext>
      <Card k={pop(f, 1)} text="EN FAIT…" sub={f >= ti - 3 ? 'avant de le fixer, on le tire' : undefined} y={260} rot={-3} />
    </AbsoluteFill>
  );
};
// ===== L17 — « Par temps frais, des vérins étirent le rail de plusieurs centimètres. »
const Verins: React.FC<ShotProps> = ({ f, cue, d }) => {
  const et = cue(17, 'étirent');
  const g = 0.09 - ease(f, et - 6, d - 4) * 0.065;
  const c = keys(f, [{ at: 0, c: cam([RAIL_D + 1.2, 0.95, TZ + 1.6], [RAIL_D, 0.55, TZ], 42, 4) }, { at: d, c: cam([RAIL_D + 1.0, 0.9, TZ + 1.2], [RAIL_D, 0.55, TZ], 42, 5), dur: 40 }], 0.003);
  const k = ease(f, et - 4, et + 8);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} amb="matin" focus={[RAIL_D, RAIL_TOP, TZ]} cInf={11} voie={{ joints: [TZ], gap: g, eclisses: false, beton: true, zmin: -300 }}>
        <Tendeur z={TZ} gap={g} />
        <Fleche from={[RAIL_D, RAIL_TOP + 0.35, TZ - 0.9]} to={[RAIL_D, RAIL_TOP + 0.35, TZ - 0.15]} k={k} color="#FFD84A" r={0.035} />
        <Fleche from={[RAIL_D, RAIL_TOP + 0.35, TZ + 0.9]} to={[RAIL_D, RAIL_TOP + 0.35, TZ + 0.15]} k={k} color="#FFD84A" r={0.035} />
        <L c={c} at={[RAIL_D - 0.2, RAIL_TOP + 0.75, TZ - 0.3]} text="ÉTIRÉ" color="#FFD84A" sub="de plusieurs cm" s={0.4} k={pop(f, cue(17, 'plusieurs'))} />
      </Ext>
      <Card k={pop(f, 1)} text="PAR TEMPS FRAIS" sub="des vérins tirent" y={260} rot={3} />
    </AbsoluteFill>
  );
};
// ===== L18 — « Puis on le bloque sur les traverses. »
const BZ = -0.3; // traverse (centre) à z = -0.3
const Bloque: React.FC<ShotProps> = ({ f, cue }) => {
  const bl = cue(18, 'bloque');
  const drop = (1 - ease(f, bl - 8, bl + 1)) * 0.5;
  const c = kick(keys(f, [{ at: 0, c: cam([RAIL_D + 0.55, 0.9, BZ + 0.9], [RAIL_D + 0.05, 0.45, BZ], 40, -4) }, { at: bl, c: cam([RAIL_D + 0.48, 0.85, BZ + 0.75], [RAIL_D + 0.05, 0.45, BZ], 40, -5), dur: 16 }], 0.003), f, bl + 1, 3);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} amb="matin" focus={[RAIL_D, 0.46, BZ]} cInf={12} voie={{ beton: true, clips: true, clipManque: BZ, zmin: -300 }}>
        <Attache at={[RAIL_D + 0.1, 0.45, BZ]} drop={drop} />
        <Attache at={[RAIL_D - 0.1, 0.45, BZ]} drop={drop} />
        <L c={c} at={[RAIL_D + 0.05, RAIL_TOP + 0.3, BZ - 0.1]} text="BLOQUÉ" color="#FFD84A" s={0.3} k={pop(f, bl + 2)} />
      </Ext>
      <Bam k={bam(f, bl + 1, 14)} text="CLAC !" x={760} y={900} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L19 — « C'est comme un drap bien tendu sur un lit : il ne fait aucun pli. » (studio)
const Drap: React.FC<ShotProps> = ({ f, cue }) => {
  const te = cue(19, 'tendu');
  const plis = 1 - ease(f, te - 10, te + 8);
  const c = keys(f, [{ at: 0, c: cam([2.3, 2.2, 3.3], [0.55, 0.75, 0], 44, 3) }, { at: te, c: cam([2.1, 2.1, 2.9], [0.55, 0.75, 0], 44, 4), dur: 18 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'ingenieur', at: [1.15, 0, 0.6], h: H, expr: f < te ? 'pense' : 'grin', seed: 5, gest: 'bras', tilt: f < te ? -8 : 8, look: { x: -25, y: 12 } }]}>
        <Lit plis={plis} />
        <spotLight position={[1, 4, 3]} angle={0.6} penumbra={0.6} intensity={22} distance={10} color="#fff0d8" />
        <L c={c} at={[-0.1, 1.5, -0.4]} text="TENDU" color="#FFD84A" s={0.5} k={pop(f, te)} />
      </St>
      <Card k={pop(f, 1)} text="COMME UN DRAP" sub="bien tendu" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
const Pli: React.FC<ShotProps> = ({ f, d }) => {
  const c = punch(cam([0.4, 2.0, 1.4], [0, 0.6, -0.1], 42, -4), f, 0, d, 0.007);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Lit plis={0} />
        <spotLight position={[1, 4, 3]} angle={0.6} penumbra={0.6} intensity={22} distance={10} color="#fff0d8" />
        <L c={c} at={[0, 1.05, 0.1]} text="AUCUN PLI" color="#7CFF6A" s={0.34} k={pop(f, 2)} />
      </St>
    </AbsoluteFill>
  );
};

// ===== L20 — « En France, il ne commence à pousser qu'au-delà de vingt-cinq degrés environ. » (studio)
const VingtCinq: React.FC<ShotProps> = ({ f, cue }) => {
  const vc = cue(20, 'vingt');
  const po = cue(20, 'pousser');
  const k = ease(f, vc + 6, vc + 18);
  const c = keys(f, [{ at: 0, c: cam([2.2, 1.6, 3.2], [0, 0.6, -0.8], 44, -3) }, { at: vc, c: cam([1.9, 1.5, 2.6], [0, 0.65, -0.8], 44, -4), dur: 22 }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Voie zmin={-4} zmax={2} beton clips joints={[]} />
        <Fleche from={[RAIL_D, RAIL_TOP + 0.25, -3.6]} to={[RAIL_D, RAIL_TOP + 0.25, -2.2]} k={k} r={0.05} />
        <Fleche from={[RAIL_D, RAIL_TOP + 0.25, 1.6]} to={[RAIL_D, RAIL_TOP + 0.25, 0.4]} k={k} r={0.05} />
        <L c={c} at={[0.3, 1.15, -0.9]} text="25 °C" color="#FFD84A" sub={f >= po ? 'au-delà : il pousse' : undefined} s={0.75} k={pop(f, f >= po ? Math.min(vc, po) : vc)} />
      </St>
      <Card k={pop(f, 1)} text="EN FRANCE" y={260} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L21 — « Et là, des traverses en béton et des tonnes de cailloux le tiennent comme un étau. »
const Etau: React.FC<ShotProps> = ({ f, cue, d }) => {
  const be = cue(21, 'béton');
  const ca = cue(21, 'cailloux');
  const c = keys(f, [{ at: 0, c: cam([2.3, 0.9, 1.8], [0.4, 0.3, -2.5], 42, -4) }, { at: d, c: cam([2.1, 1.0, -0.2], [0.3, 0.3, -4.2], 42, -3), dur: 60 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} voie={{ beton: true, clips: true }}>
        {f >= be && <L c={c} at={[0.3, 0.95, -2.6]} text="BÉTON" color="#FFD84A" s={0.42} k={pop(f, be)} />}
      </Ext>
      <Card k={pop(f, 1)} text="COMME UN ÉTAU" sub={f >= ca - 3 ? "béton + tonnes de cailloux" : undefined} y={260} rot={-3} />
    </AbsoluteFill>
  );
};
// ===== L22 — « Il veut s'allonger. Il ne peut pas. »
const Veut: React.FC<ShotProps> = ({ f }) => {
  const k = ease(f, 0, 12);
  const c = keys(f, [{ at: 0, c: cam([1.6, 1.3, 1.2], [RAIL_D, 0.55, -1.2], 42, 4) }, { at: 30, c: cam([1.5, 1.25, 0.9], [RAIL_D, 0.55, -1.2], 42, 5), dur: 30 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} voie={{ beton: true, clips: true }}>
        <Fleche from={[RAIL_D, RAIL_TOP + 0.2, -1.4]} to={[RAIL_D, RAIL_TOP + 0.2, -2.6]} k={k} r={0.04} />
        <Fleche from={[RAIL_D, RAIL_TOP + 0.2, -0.8]} to={[RAIL_D, RAIL_TOP + 0.2, 0.4]} k={k} r={0.04} />
      </Ext>
    </AbsoluteFill>
  );
};
const Peut: React.FC<ShotProps> = ({ f, cue, d }) => {
  const pe = cue(22, 'peut');
  const c = kick(punch(cam([1.35, 1.1, 0.4], [RAIL_D, 0.5, -1.2], 40, -4), f, 0, d, 0.008), f, pe, 3);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} focus={[RAIL_D, RAIL_TOP, -1.2]} cInf={12} voie={{ beton: true, clips: true }}>
        <Fleche from={[RAIL_D, RAIL_TOP + 0.2, -1.4]} to={[RAIL_D, RAIL_TOP + 0.2, -2.6]} k={0.35} r={0.04} color="#8a8a8a" />
        <Fleche from={[RAIL_D, RAIL_TOP + 0.2, -0.8]} to={[RAIL_D, RAIL_TOP + 0.2, 0.4]} k={0.35} r={0.04} color="#8a8a8a" />
      </Ext>
      <Bam k={bam(f, pe, 24)} text="NON !" x={540} y={760} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L23 — « Par grosse chaleur, les trains ralentissent quand même, et au Royaume-Uni, on peint certains rails en blanc. »
const panneauTex = () => textTex('rails-ralentir', 512, 512, '#F5D33A', [
  { text: 'CHALEUR', size: 84, color: '#1a1a1a', y: 150, weight: 900 },
  { text: 'RALENTIR', size: 92, color: '#B0322A', y: 300, weight: 900 },
], '#1a1a1a');
const Ralentit: React.FC<ShotProps> = ({ f, cue, d }) => {
  const ra = cue(23, 'ralentissent');
  const z = -40 + 0.3 * f - 0.0012 * f * f;
  const c = keys(f, [{ at: 0, c: cam([5.4, 1.4, 6.5], [1.6, 1.8, -4], 44, -3) }, { at: d, c: cam([5.0, 1.4, 5.6], [1.6, 1.9, -4], 44, -4), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} soleil voie={{ beton: true }}>
        <Rame z={z} n={3} dist={z} />
        <PanneauVitesse at={[2.9, 0, 0.5]} tex={panneauTex()} ry={0.6} />
      </Ext>
      <Card k={pop(f, 1)} text="GROSSE CHALEUR" sub={f >= ra - 3 ? 'les trains ralentissent' : undefined} y={260} rot={3} />
    </AbsoluteFill>
  );
};
const PZ = -0.6;
const Blanc: React.FC<ShotProps> = ({ f, d }) => {
  const zr = PZ - lin(f, 4, d + 20) * 1.6; // position du rouleau (avance vers -z)
  const c = keys(f, [{ at: 0, c: cam([RAIL_D + 2.6, 1.5, PZ + 2.0], [RAIL_D + 0.7, 1.0, PZ - 1.2], 44, 4), dur: 1 }, { at: d, c: cam([RAIL_D + 2.4, 1.45, PZ + 1.5], [RAIL_D + 0.7, 1.0, PZ - 1.5], 44, 5), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} acts={[{ who: 'ouvrier2', at: [RAIL_D + 1.0, BAL_Y * 0.5, zr - 0.25], h: H, expr: 'joie', seed: 9, gest: 'bras', tilt: 6, look: { x: -20, y: 12 } }]} voie={{ beton: true, blanc: [zr, PZ + 3] }}>
        <Rouleau at={[RAIL_D + 0.08, RAIL_TOP - 0.02, zr]} />
      </Ext>
      <Card k={pop(f, 1)} text="ROYAUME-UNI" sub="rails peints en blanc" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
// ===== L24 — « Jusqu'à dix degrés de moins. »
const Dix: React.FC<ShotProps> = ({ f, cue, d }) => {
  const di = cue(24, 'dix');
  const c = punch(cam([0, 1.2, 1.6], [0, 0.55, -1.2], 42, 3), f, 0, d, 0.006);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} voie={{ beton: true, blanc: [-60, 30], zmin: -300 }}>
        <L c={c} at={[0, 0.98, -1.5]} text="-10 °C" color="#7AD8FF" s={0.55} k={pop(f, di)} />
      </Ext>
    </AbsoluteFill>
  );
};

// ===== L25 — « Les rails parfaits existent enfin. » (soir)
const Existent: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([6.5, 2.4, 8], [0.8, 1.6, -10], 46, 3) }, { at: d, c: cam([6.0, 2.2, 6.8], [0.8, 1.7, -10], 46, 4), dur: 40 }], 0.003);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} amb="soir" voie={{ beton: true }}>
        <Rame z={-36 + f * 0.5} n={5} dist={f * 0.5} />
      </Ext>
      <Card k={pop(f, 1)} text="LES RAILS PARFAITS" sub="existent enfin" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
// ===== L26 — « Il a juste fallu les mettre sous tension. »
const Tension: React.FC<ShotProps> = ({ f, cue, d }) => {
  const te = cue(26, 'tension');
  const k = ease(f, 2, 14);
  const c = punch(cam([4.4, 1.6, 4.2], [2.0, 1.05, -0.6], 44, -4), f, 0, d, 0.006);
  return (
    <AbsoluteFill>
      <Ext c={c} f={f} amb="soir" acts={[ing('grin', { at: [2.5, 0.02, 0.2], gest: 'hanches', tilt: 10, look: { x: -20, y: 4 } })]} voie={{ beton: true, clips: true }}>
        <Fleche from={[RAIL_D, RAIL_TOP + 0.15, -2.0]} to={[RAIL_D, RAIL_TOP + 0.15, -3.3]} k={k} color="#FFD84A" r={0.05} />
        <Fleche from={[RAIL_D, RAIL_TOP + 0.15, 1.0]} to={[RAIL_D, RAIL_TOP + 0.15, 2.3]} k={k} color="#FFD84A" r={0.05} />
        <L c={c} at={[1.9, 2.45, -0.8]} text="SOUS TENSION" color="#FFD84A" s={0.8} k={pop(f, 3)} />
      </Ext>
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, promesse: PromesseShot, planA: PlanA, parfaite: Parfaite, soleil: Soleil, thermo: Thermo,
  allonge: Allonge, coince: Coince, tord: Tord, floride: Floride, morts: Morts, planB: PlanB, dixhuit: DixHuit,
  vide: Vide, tactac: TacTac, bonne: Bonne, mauvaise: Mauvaise, planC: PlanC, kilometres: Kilometres, retour: Retour,
  enfait: EnFait, verins: Verins, bloque: Bloque, drap: Drap, pli: Pli, vingtcinq: VingtCinq, etau: Etau, veut: Veut,
  peut: Peut, ralentit: Ralentit, blanc: Blanc, dix: Dix, existent: Existent, tension: Tension,
};
void TRAV_PAS;
