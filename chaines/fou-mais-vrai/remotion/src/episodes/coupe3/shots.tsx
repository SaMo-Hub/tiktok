import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, ease, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Studio } from '../loto3/Decors';
import { LOOKS } from './cast';
import { Banlieue, Banquet, Hall, HAIE_Z, INTERRO_TABLE, Interro, PAQUET, POSTE_X, SOL, TABLE_Y, TABLE_Z, VITRINE } from './Decors';
import { Assiette, CameraCine, Chien, Clap, Coupe, LettreRancon, Medaille, Paquet, PiedDeBiche, Portefeuille, PupitreTimbres, Regard, VITRINE_Y, Vitrine } from './objets';

// Épisode 28 en 3D : « Le chien qui a retrouvé la Coupe du monde volée » (Londres, 1966).
// Style v2 (comme tickets3). Gabarit « le match » : Scotland Yard contre un chien, tableau d'affichage de stade
// (`Score`) qui se met à jour : coup d'envoi, but de Pickles, prolongations au commissariat, coup de sifflet final.
// Lieux : l'exposition de timbres (Hall), la rue de banlieue à haie de Beulah Hill et le commissariat (Banlieue),
// la salle d'interrogatoire (Interro), le banquet des champions (Banquet), le siège de Rio en 1983 (Hall `rio`),
// le studio des schémas (Studio de loto3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Ba: React.FC<SceneP & { nuit?: boolean; poste?: boolean; voiture?: boolean }> = ({ c, f, focus, cInf, acts = [], children, nuit = false, poste = false, voiture = true }) => (
  <Scene3D cam={c} post={v2(nuit ? 'nuit' : 'jour', c, focus, cInf)} env={nuit ? 0.15 : 0.35}>
    <Banlieue nuit={nuit} poste={poste} voiture={voiture} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Ha: React.FC<SceneP & { coupe?: boolean; rio?: boolean; glow?: number }> = ({ c, f, focus, cInf, acts = [], children, coupe = true, rio = false, glow = 0 }) => (
  <Scene3D cam={c} post={v2(rio ? 'nuit' : 'interieur', c, focus, cInf)} env={rio ? 0.15 : 0.35}>
    <Hall coupe={coupe} rio={rio} banniere={rio ? 'CONFEDERAÇÃO BRASILEIRA · 1983' : 'SPORT WITH STAMPS · 1966'} vitrineGlow={glow} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const In: React.FC<SceneP & { heure?: [number, number] }> = ({ c, f, focus, cInf, acts = [], children, heure }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.2}>
    <Interro heure={heure} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Bq: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Banquet />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, cInf, acts = [], children, light }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.25}>
    <Studio light={light}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

// ---- repères
const H = 1.6;
const DS = 1.25; // échelle du chien
const head = (at: V3, h = 1.75): V3 => [at[0], at[1] + h, at[2]];
const dogHead = (at: V3): V3 => [at[0], at[1] + 0.95 * DS, at[2] + 0.3];
const on = (x: number, z: number): V3 => [x, SOL, z]; // sur le trottoir
const PORTE_COUPE = { l: { x: -34, y: -190 }, r: { x: 34, y: -190 } };
const BRAS_LEVES = { l: { x: -70, y: -330 }, r: { x: 70, y: -330 } };

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo (test du 05/11/2026)
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 250, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '18px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 88, lineHeight: 1.0, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>UN CHIEN A BATTU</div>
    <div style={{ fontWeight: 1000, fontSize: 84, lineHeight: 1.08, color: '#1E3A8A', letterSpacing: 2, whiteSpace: 'nowrap' }}>SCOTLAND YARD</div>
  </div>
);

// Tableau d'affichage de stade : SCOTLAND YARD [a – b] PICKLES, et une ligne d'état (COUP D'ENVOI, BUT !…)
const Score: React.FC<{ k: number; a: string; b: string; etat?: string; gauche?: string; droite?: string; flash?: boolean }> = ({ k, a, b, etat, gauche = 'SCOTLAND YARD', droite = 'PICKLES', flash = false }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: 240, transform: `translate(-50%, 0) scale(${k})`, transformOrigin: '50% 0', textAlign: 'center', fontFamily: FONT }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, background: '#14181E', border: '8px solid #3A4048', borderRadius: 16, padding: '14px 26px', boxShadow: '0 12px 0 rgba(0,0,0,0.4)' }}>
        <div style={{ fontWeight: 1000, fontSize: 46, color: '#F4EEDC', width: 250, textAlign: 'right', lineHeight: 1.0 }}>{gauche}</div>
        <div style={{ fontWeight: 1000, fontSize: 112, color: flash ? '#FFFFFF' : '#FFD23A', whiteSpace: 'nowrap', background: '#000', borderRadius: 10, padding: '0 22px', lineHeight: 1.1, textShadow: '0 0 18px rgba(255,200,40,0.6)' }}>{a}–{b}</div>
        <div style={{ fontWeight: 1000, fontSize: 46, color: '#F4EEDC', width: 250, textAlign: 'left', lineHeight: 1.0 }}>{droite}</div>
      </div>
      {etat && <div style={{ marginTop: 12, display: 'inline-block', background: '#C8282A', border: `6px solid ${C.ink}`, borderRadius: 12, padding: '4px 26px', fontWeight: 1000, fontSize: 54, color: '#F4EEDC', whiteSpace: 'nowrap', transform: 'rotate(-2deg)' }}>{etat}</div>}
    </div>
  );

// ===== L0 — « Scotland Yard s'est fait battre par un chien. »
const DOG0: V3 = on(-0.15, 0.75);
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.25, 1.15, 5.0], [0.1, 1.05, 0], 44, -4) }, { at: d, c: cam([0.2, 1.1, 4.6], [0.1, 1.05, 0], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} acts={[
        { who: 'bobby', at: on(0.6, -0.05 + 0.4), h: H, expr: 'choc', seed: 3, gest: 'tete', tilt: 8, look: { x: -1, y: 0.3 } },
      ]}>
        <Chien at={DOG0} t={f} sit={1} ry={0.25} wag={1} regard="fier" s={DS} />
        <Paquet at={[0.3, SOL, 1.1]} open={1} s={1.3} glow={1} />
      </Ba>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Il a retrouvé la Coupe du monde volée, … »
const PromesseShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(1, 'Coupe');
  const c = punch(keys(f, [{ at: 0, c: cam([0.85, 1.2, 4.0], [0.0, 1.0, 0.8], 42, 4) }], 0.003), f, co, 30, 0.006);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} focus={[0.25, 0.5, 1.0]} cInf={12}>
        <Chien at={on(-0.25, 0.65)} t={f} sit={1} ry={0.6} yaw={0.4} wag={1} tongue={f > co ? 0.6 : 0} regard={f > co ? 'fier' : 'malin'} s={DS} />
        <Paquet at={[0.3, SOL, 1.0]} open={1} s={1.3} glow={1} />
      </Ba>
      <Promesse />
    </AbsoluteFill>
  );
};
// « … et son maître a fini suspect. »
const Suspect: React.FC<ShotProps> = ({ f, d, cue }) => {
  const su = cue(1, 'suspect');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.1, 1.45, 4.3], [0, 1.35, 0], 44, 3) }, { at: d, c: cam([0.05, 1.45, 3.9], [0, 1.38, 0], 44, 4), dur: d }], 0.003), f, [{ at: su, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} acts={[
        { who: 'david', at: on(0, 0.7), h: H, expr: f >= su ? 'choc' : 'inquiet', seed: 1, gest: f >= su ? 'bras' : 'ventre', tilt: -6 },
        { who: 'bobby', at: on(-0.72, 0.4), h: H, expr: 'colere', seed: 3, hands: { r: { x: 120, y: -200 } }, tilt: 6, look: { x: 1, y: 0 } },
        { who: 'bobby2', at: on(0.72, 0.35), h: H, expr: 'sournois', seed: 5, gest: 'doigt', tilt: -6, look: { x: -1, y: 0 } },
      ]}>
        <Chien at={on(0.45, 1.3)} t={f} sit={1} ry={-0.3} regard="surpris" s={DS * 0.9} />
      </Ba>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « Londres, 1966 : la Coupe est exposée au milieu de timbres rares. »
const HallShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.6, 2.2, 5.0], [0, 1.2, -2.2], 44, 0) }, { at: d, c: cam([0.4, 1.9, 3.8], [0, 1.25, -2.2], 44, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ha c={c} f={f} glow={1} acts={[
        { who: 'garde', at: [1.2, 0, -2.6], h: H, expr: 'neutre', seed: 2, gest: 'hanches', tilt: 4 },
        { who: 'inspecteur2', at: [-1.9, 0, 0.6], h: H, expr: 'pense', seed: 4, gest: 'menton', tilt: -6, look: { x: -1, y: 0.3 } },
      ]} />
      <Card k={pop(f, 3)} text="LONDRES · MARS 1966" sub="la Coupe du monde exposée" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Timbres: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-2.0, 1.75, 1.0], [-3.2, 0.95, -0.2], 42, -4) }, { at: d, c: cam([-2.2, 1.65, 0.7], [-3.2, 0.95, -0.2], 42, -5), dur: d }], 0.003);
  return (
    <Ha c={c} f={f} focus={[-3.2, 0.95, -0.2]} cInf={13}>
      <PupitreTimbres at={[-2.2, 0, -1.4]} ry={Math.PI / 2} w={1.8} />
    </Ha>
  );
};

// ===== L3 — « Quatre mois avant le Mondial, elle disparaît de sa vitrine. »
const VitrinePleine: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.35, 1.45, -0.6], [0, 1.3, -2.2], 42, 3) }, { at: d, c: cam([0.3, 1.42, -0.85], [0, 1.3, -2.2], 42, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ha c={c} f={f} glow={0.25} focus={[0, 1.3, -2.2]} cInf={0} />
      <Card k={pop(f, 2)} text="4 MOIS AVANT LE MONDIAL" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const VitrineVide: React.FC<ShotProps> = ({ f, d, cue }) => {
  const di = cue(3, 'disparaît');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.9, 1.6, 0.7], [0, 1.25, -2.2], 44, -4) }, { at: d, c: cam([0.8, 1.55, 0.4], [0, 1.25, -2.2], 44, -5), dur: d }], 0.003), f, [{ at: di, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <Ha c={c} f={f} coupe={false} acts={[
        { who: 'garde', at: [-0.6, 0, -1.5], h: H, expr: 'choc', seed: 2, gest: 'tete', tilt: 10, look: { x: 1, y: 0 } },
      ]} />
      <Bam k={pop(f, di) * 0.85} text="VOLÉE !" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Les voleurs ignorent des timbres à trois millions, et prennent juste la Coupe. »
const Ignorent: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tr = cue(4, 'trois');
  const c = punch(keys(f, [{ at: 0, c: cam([0.0, 2.3, 2.4], [0, 0.85, -0.6], 44, 3) }], 0.003), f, tr, 30, 0.005);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <PupitreTimbres at={[0, 0, 0]} w={1.3} />
        <PupitreTimbres at={[0, 0, -1.1]} w={1.3} />
        <spotLight position={[0, 3.2, 1.5]} angle={0.7} penumbra={0.5} intensity={30} distance={7} color="#fff4dc" />
      </St>
      <Bam k={pop(f, tr) * 0.85} text="3 MILLIONS £ : IGNORÉS" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};
const Juste: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ju = cue(4, 'juste');
  const c = keys(f, [{ at: 0, c: cam([0.0, 0.9, 1.6], [0, 0.55, 0], 40, 4) }, { at: d, c: cam([0.0, 0.85, 1.35], [0, 0.55, 0], 40, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={[0, 0.55, 0]} cInf={14}>
        <Coupe at={[0, 0.25, 0]} s={1.6} ry={f * 0.05} glow={2} />
        <mesh position={[0, 0.125, 0]}><cylinderGeometry args={[0.3, 0.34, 0.25, 24]} /><meshStandardMaterial color="#2a2a3a" roughness={0.5} /></mesh>
        <spotLight position={[0, 2.6, 0.8]} angle={0.4} penumbra={0.4} intensity={40} distance={6} color="#fff0c8" />
      </St>
      <Bam k={pop(f, ju) * 0.85} text="JUSTE ELLE" x={540} y={1150} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Toute la police de Londres la cherche. » (coup d'envoi du match)
const Cherche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-1.5, 1.6, 5.4], [0.5, 1.2, 0], 44, 0) }, { at: d, c: cam([-1.2, 1.55, 4.8], [0.5, 1.2, 0], 44, 3), dur: d }], 0.003);
  const pos = [[-2.2, 0.6], [-0.9, 0.9], [0.5, 0.55], [1.8, 0.9], [3.1, 0.6]];
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} acts={pos.map(([x, z], i) => ({
        who: i % 2 ? 'bobby2' : i === 2 ? 'inspecteur' : 'bobby', at: on(x + Math.sin((f + i * 20) / 20) * 0.1, z), h: H,
        expr: i === 2 ? 'pense' : 'inquiet', seed: i * 3 + 1, gest: i === 2 ? 'menton' : i % 2 ? 'montreG' : 'tete', tilt: (i % 2 ? 1 : -1) * 6, look: { x: i % 2 ? -1 : 1, y: 0.5 },
      }))} />
      <Score k={pop(f, 2)} a="0" b="0" etat="COUP D'ENVOI" />
    </AbsoluteFill>
  );
};

// ===== L6 — « Seul indice : une demande de rançon de quinze mille livres. »
const Rancon: React.FC<ShotProps> = ({ f, d, cue }) => {
  const qu = cue(6, 'quinze');
  const c = punch(keys(f, [{ at: 0, c: cam([0.3, 1.5, 3.0], [0, 1.25, 0], 42, -4) }], 0.003), f, qu, 30, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'inspecteur', at: [0.55, 0, -0.7], h: H, expr: f >= qu ? 'choc' : 'pense', seed: 2, gest: 'lit', tilt: -8, look: { x: -1, y: 0 } }]}>
        <LettreRancon at={[-0.15, 1.25 + Math.sin(f / 12) * 0.02, 0.4]} rot={[0, 0.2, -0.05]} s={1.25} />
        <spotLight position={[0, 3, 2]} angle={0.6} penumbra={0.5} intensity={25} distance={6} color="#fff4dc" />
      </St>
      <Bam k={pop(f, qu) * 0.85} text="15 000 £" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Les policiers piègent le maître chanteur. »
const Piege: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pi = cue(7, 'piègent');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.4, 1.5, 4.3], [0, 1.3, 0], 44, 4) }, { at: d, c: cam([0.3, 1.5, 3.8], [0, 1.33, 0], 44, 5), dur: d }], 0.003), f, [{ at: pi + 4, amp: 2.5 }]);
  const grab = f >= pi + 4;
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} acts={[
        { who: 'chanteur', at: on(0, 0.6), h: H, expr: grab ? 'peur' : 'sournois', seed: 4, gest: grab ? 'bras' : 'ventre', tilt: grab ? 10 : -4 },
        { who: 'inspecteur', at: on(grab ? -0.75 : -1.6, 0.8), h: H, expr: grab ? 'colere' : 'malin', seed: 2, hands: grab ? { r: { x: 130, y: -210 } } : undefined, gest: grab ? undefined : 'ventre', tilt: 6, look: { x: 1, y: 0 } },
        { who: 'bobby2', at: on(grab ? 0.8 : 1.7, 0.75), h: H, expr: 'colere', seed: 6, hands: grab ? { l: { x: -130, y: -210 } } : undefined, gest: grab ? undefined : 'hanches', tilt: -6, look: { x: -1, y: 0 } },
      ]} />
      <Bam k={pop(f, pi + 4) * 0.85} text="PIÉGÉ !" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Mais il n'a pas la Coupe, et accuse un mystérieux « Polonais ». »
const Polonais: React.FC<ShotProps> = ({ f, d, cue }) => {
  const po = cue(8, 'polonais');
  const c = keys(f, [{ at: 0, c: cam([-0.1, 1.5, 1.4], [-0.35, 1.3, -2.0], 44, -3) }, { at: d, c: cam([-0.15, 1.5, 1.1], [-0.35, 1.32, -2.0], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <In c={c} f={f} heure={[4, 0]} acts={[
        { who: 'chanteur', at: [-0.35, 0, -2.0], h: H, expr: f >= po ? 'malin' : 'gene', seed: 4, gest: 'bras', tilt: -10 },
        { who: 'inspecteur', at: [0.45, 0, -0.6], h: H, expr: 'colere', seed: 2, gest: 'doigt', tilt: 8, look: { x: -1, y: 0 } },
      ]} />
      <Bam k={pop(f, po) * 0.85} text="« LE POLONAIS » ?" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Sept jours après, David Corbett promène son colley, Pickles. »
const Promenade: React.FC<ShotProps> = ({ f, d }) => {
  const x = -1.8 + f * 0.022;
  const c = keys(f, [{ at: 0, c: cam([x + 0.35, 1.3, 6.0], [x + 0.35, 1.0, 0.5], 42, 0) }], 0.002);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} acts={[{ who: 'david', at: on(x - 0.35, 0.85), h: H, expr: 'joie', seed: 1, walk: true, hands: { r: { x: 110, y: -150 } }, tilt: 4 }]}>
        <Chien at={on(x + 0.5, 1.6)} ry={Math.PI / 2} t={f} walk={1} wag={0.8} regard="neutre" s={DS} />
      </Ba>
      <Card k={pop(f, 3)} text="27 MARS 1966" sub="sud de Londres" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const PicklesShot: React.FC<ShotProps> = ({ f, d }) => {
  const at = on(0.1, 0.5 + f * 0.012);
  const c = keys(f, [{ at: 0, c: cam([0.55, 1.05, 3.6 + f * 0.012], [0.05, 0.85, at[2]], 40, 4) }], 0.002);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} focus={dogHead(at)} cInf={13}>
        <Chien at={at} ry={0.15} t={f} walk={1} wag={1} yaw={0.3} regard="fier" s={DS} />
      </Ba>
      <Bam k={pop(f, 4) * 0.8} text="PICKLES" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Pickles s'arrête sous une haie, et renifle un paquet de papier journal. »
const Haie: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ar = cue(10, "s'arrête");
  const k = ease(f, ar - 4, ar + 8);
  const at: V3 = on(-0.6 + k * 0.5, 0.75);
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.4, 4.0], [0, 0.8, 0.3], 44, 3) }, { at: d, c: cam([0.15, 1.3, 3.5], [0, 0.75, 0.3], 44, 4), dur: d }], 0.003);
  return (
    <Ba c={c} f={f} acts={[{ who: 'david', at: on(-1.4, 1.35), h: H, expr: 'pense', seed: 1, gest: 'hanches', tilt: 6, look: { x: 1, y: 0.4 } }]}>
      <Chien at={at} ry={0.9 - k * 0.9} t={f} walk={1 - k} wag={0.3} sniff={k * 0.6} regard="surpris" s={DS} />
      <Paquet at={PAQUET} />
    </Ba>
  );
};
const Renifle: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(10, 'renifle');
  const at: V3 = on(-0.5, 0.48);
  const c = punch(keys(f, [{ at: 0, c: cam([1.35, 0.85, 2.9], [-0.1, 0.45, 0.45], 40, -4) }], 0.003), f, re, 30, 0.005);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} focus={[0.1, 0.4, 0.45]} cInf={14}>
        <Chien at={at} ry={Math.PI / 2} t={f} sniff={1} wag={1} regard="malin" s={DS} />
        <Paquet at={PAQUET} />
      </Ba>
      <Bam k={pop(f, re + 4) * 0.8} text="SNIF SNIF" x={760} y={1150} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L11 — « David l'ouvre : une femme dorée tient une coupe au-dessus de sa tête. »
const Ouvre: React.FC<ShotProps> = ({ f, d }) => {
  const k = ease(f, 6, 26);
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.5, 3.6], [0.1, 0.75, 0.5], 44, 3) }, { at: d, c: cam([0.25, 1.4, 3.2], [0.1, 0.7, 0.5], 44, 4), dur: d }], 0.003);
  return (
    <Ba c={c} f={f} acts={[{ who: 'david', at: on(-0.3, 0.95), h: H, expr: k > 0.6 ? 'choc' : 'pense', seed: 1, lean: 14, hands: { l: { x: 20, y: -100 }, r: { x: 90, y: -90 } }, tilt: 8 }]}>
      <Chien at={on(0.62, 0.6)} ry={-1.6} t={f} sit={1} wag={1} regard="fier" s={DS} />
      <Paquet at={PAQUET} open={k} glow={k} />
    </Ba>
  );
};
const Doree: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fe = cue(11, 'femme');
  const c = punch(keys(f, [{ at: 0, c: cam([0.25, 0.42, 1.25], [0.25, 0.4, 0.42], 38, 3) }], 0.003), f, fe, 40, 0.005);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} focus={[0.25, 0.4, 0.42]} cInf={16}>
        <Paquet at={PAQUET} open={1} glow={2} />
      </Ba>
      <Score k={pop(f, cue(11, 'tête') - 6)} a="0" b="1" etat="BUT DE PICKLES !" flash={f % 8 < 4} />
    </AbsoluteFill>
  );
};

// ===== L12 — « Il fonce au commissariat. »
const Fonce: React.FC<ShotProps> = ({ f, d }) => {
  const at = walkTo([POSTE_X - 3.2, SOL, 1.6], [POSTE_X - 0.4, SOL, 0.4], f, 0, d + 6);
  const c = keys(f, [{ at: 0, c: cam([POSTE_X - 4.2, 1.5, 5.6], [POSTE_X - 0.6, 1.6, -0.5], 44, -5) }, { at: d, c: cam([POSTE_X - 3.6, 1.5, 5.0], [POSTE_X - 0.4, 1.6, -0.5], 44, -6), dur: d }], 0.003);
  return (
    <Ba c={c} f={f} poste acts={[{ who: 'david', at, h: H, expr: 'grin', seed: 1, walk: true, hands: PORTE_COUPE, tilt: 6 }]}>
      <Coupe at={[at[0] + 0.02, at[1] + 0.7, at[2] + 0.18]} s={1.1} glow={0.6} />
      <Chien at={[at[0] - 0.8, SOL, at[2] - 0.45]} ry={1.1} t={f} walk={1} wag={1} s={DS} />
    </Ba>
  );
};

// ===== L13 — « En fait, pour la police, celui qui rapporte un objet volé devient le premier suspect. »
const EnFait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const su = cue(13, 'premier');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.1, 1.55, 2.9], [0, 1.25, -1.2], 44, 4) }, { at: su, c: cam([0.05, 1.5, 2.3], [0, 1.3, -1.6], 42, 5) }]), f, [{ at: su, amp: 2 }]);
  return (
    <AbsoluteFill>
      <In c={c} f={f} heure={[22, 10]} acts={[
        { who: 'david', at: [0, 0, -2.0], h: H, expr: f >= su ? 'choc' : 'inquiet', seed: 1, gest: f >= su ? 'bras' : 'ventre', tilt: -8 },
        { who: 'inspecteur', at: [-1.0, 0, -0.4], h: H, expr: 'sournois', seed: 2, gest: 'doigt', tilt: 8, look: { x: 1, y: 0 } },
        { who: 'inspecteur2', at: [1.05, 0, -0.5], h: H, expr: 'colere', seed: 4, gest: 'hanches', tilt: -8, look: { x: -1, y: 0 } },
      ]}>
        <Coupe at={[0.35, TABLE_Y + 0.002, INTERRO_TABLE[2]]} s={1.1} ry={0.4} />
      </In>
      <Bam k={pop(f, su) * 0.85} text="SUSPECT N° 1" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L14 — « C'est comme rendre un portefeuille trouvé, et qu'on te demande où est passé l'argent. »
const Portef: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ar = cue(14, "l'argent");
  const de = cue(14, 'demande');
  const c = punch(keys(f, [{ at: 0, c: cam([0.0, 1.5, 3.9], [0, 1.2, 0], 44, -3) }, { at: de, c: cam([0.1, 1.45, 3.3], [0.05, 1.25, 0], 42, -4) }]), f, ar, 25, 0.005);
  const open = ease(f, de - 4, de + 6);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'david', at: [-0.45, 0, 0], h: H, expr: f >= ar ? 'choc' : 'joie', seed: 1, hands: { r: { x: 80, y: -200 } }, tilt: 6 },
        { who: 'inspecteur2', at: [0.45, 0, -0.1], h: H, expr: f >= de ? 'colere' : 'neutre', seed: 4, hands: { l: { x: -70, y: -200 } }, gest: f >= de ? undefined : 'ventre', tilt: -8 },
      ]}>
        <Portefeuille at={[0.0, 0.84, 0.2]} rot={[0, 0, 0]} s={2.6} open={open} />
      </St>
      <Bam k={pop(f, ar) * 0.85} text="ET L'ARGENT ?" x={540} y={1150} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L15 — « David est interrogé jusqu'à deux heures et demie du matin. »
const Interrogatoire: React.FC<ShotProps> = ({ f, d, cue }) => {
  const he = cue(15, 'deux');
  const c = keys(f, [{ at: 0, c: cam([1.2, 1.5, 1.8], [-0.3, 1.5, -2.2], 42, 5) }, { at: he, c: cam([-0.5, 2.0, 0.6], [-1.3, 2.3, -2.95], 40, 4) }]);
  return (
    <AbsoluteFill>
      <In c={c} f={f} heure={[2, 30]} acts={[
        { who: 'david', at: [0, 0, -2.0], h: H, expr: 'blase', seed: 1, gest: 'menton', tilt: -14 },
        { who: 'inspecteur', at: [0.9, 0, -0.9], h: H, expr: 'colere', seed: 2, gest: 'explique', talk: true, tilt: 8, look: { x: -1, y: 0 } },
      ]}>
        <Coupe at={[0.35, TABLE_Y + 0.002, INTERRO_TABLE[2]]} s={1.1} ry={0.4} />
      </In>
      <Score k={pop(f, 3)} a="0" b="1" etat="PROLONGATIONS" />
    </AbsoluteFill>
  );
};

// ===== L16 — « Mais il a un alibi, et la police le relâche. »
const Relache: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(16, 'relâche');
  const at = walkTo([POSTE_X, 0.3, -1.0], [POSTE_X + 0.2, SOL, 1.2], f, re - 10, d);
  const c = keys(f, [{ at: 0, c: cam([POSTE_X + 0.6, 1.5, 5.0], [POSTE_X, 1.5, 0], 44, 3) }, { at: d, c: cam([POSTE_X + 0.5, 1.5, 4.5], [POSTE_X, 1.5, 0.3], 44, 4), dur: d }], 0.003);
  return (
    <Ba c={c} f={f} nuit poste acts={[
      { who: 'david', at, h: H, expr: f >= re ? 'joie' : 'blase', seed: 1, walk: f >= re - 10, ...(f >= re ? { hands: BRAS_LEVES } : { gest: 'ventre' as const }), tilt: 6 },
      { who: 'bobby', at: [POSTE_X - 1.0, 0.3, -0.9], h: H, expr: 'gene', seed: 3, gest: 'invite', tilt: -6, look: { x: 1, y: 0 } },
    ]}>
      <Chien at={[POSTE_X + 0.75, SOL, 1.1]} ry={-1.2} t={f} sit={f >= re ? 0 : 1} wag={1} regard="fier" s={DS} />
    </Ba>
  );
};

// ===== L17 — « Bonne nouvelle : la Coupe est retrouvée. »
const Bonne: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.6, 1.7], [0, 1.35, -2.2], 44, -3) }, { at: d, c: cam([0.25, 1.55, 1.3], [0, 1.35, -2.2], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ha c={c} f={f} glow={1.5} acts={[
        { who: 'garde', at: [-0.65, 0, -1.9], h: H, expr: 'joie', seed: 2, hands: BRAS_LEVES, tilt: -6 },
        { who: 'inspecteur2', at: [0.68, 0, -1.8], h: H, expr: 'grin', seed: 4, gest: 'montreG', tilt: 6 },
      ]} />
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Mauvaise nouvelle : on n'a jamais su qui l'avait volée. »
const Mauvaise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ja = cue(18, 'jamais');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.2, 1.45, 3.4], [0, 1.0, 0], 44, 4) }, { at: d, c: cam([0.15, 1.45, 3.0], [0, 1.0, 0], 44, 5), dur: d }], 0.003), f, [{ at: ja, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'inspecteur', at: [-0.55, 0, -0.4], h: H, expr: 'gene', seed: 2, gest: 'bras', tilt: -10 },
        { who: 'inspecteur2', at: [0.55, 0, -0.5], h: H, expr: 'inquiet', seed: 4, gest: 'tete', tilt: 10 },
      ]}>
        <Paquet at={[0, 0, 0.3]} open={1} vide s={1.4} />
      </St>
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" y={250} rot={3} />
      <Bam k={pop(f, ja) * 0.85} text="VOLEUR : ???" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Pickles, lui, reçoit une médaille, joue dans un film, et va au banquet des champions du monde. »
const MedailleShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const me = cue(19, 'médaille');
  const at: V3 = [0, 0, 0];
  const c = punch(keys(f, [{ at: 0, c: cam([0.3, 1.0, 2.3], [0, 0.85, 0.2], 40, -4) }], 0.003), f, me, 25, 0.005);
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={dogHead(at)} cInf={13}>
        <Chien at={at} t={f} sit={1} wag={1} regard="fier" s={DS} yaw={Math.sin(f / 10) * 0.2} />
        {f >= me - 3 && <Medaille at={[0, 0.7, 0.62]} s={1.3} />}
        <spotLight position={[0, 3, 1.5]} angle={0.5} penumbra={0.5} intensity={30} distance={6} color="#fff4dc" />
      </St>
      <Bam k={pop(f, me) * 0.8} text="MÉDAILLE" x={540} y={1150} rot={-5} />
    </AbsoluteFill>
  );
};
const Film: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fi = cue(19, 'film');
  const at: V3 = on(0.4, 0.8);
  const c = keys(f, [{ at: 0, c: cam([-1.6, 1.3, 3.4], [0.2, 0.9, 0.6], 42, 4) }, { at: d, c: cam([-1.4, 1.3, 3.0], [0.2, 0.9, 0.6], 42, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} acts={[{ who: 'inspecteur2', at: on(-0.6, 0.2), h: H, expr: 'joie', seed: 4, gest: 'explique', tilt: 6, look: { x: 1, y: 0 } }]}>
        <Chien at={at} ry={-0.6} t={f} sit={1} wag={1} regard="malin" s={DS} />
        <CameraCine at={on(1.25, 1.7)} ry={-2.36} t={f} />
        <Clap at={[-0.95, 0.75, 2.1]} ry={-0.5} open={f < fi + 6 ? 1 : 0} s={1.1} />
      </Ba>
      <Bam k={pop(f, fi) * 0.8} text="ACTION !" x={700} y={1150} rot={6} />
    </AbsoluteFill>
  );
};
const BanquetShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.6, 3.8], [0, 1.45, -1.6], 44, 0) }, { at: d, c: cam([0.0, 1.55, 3.3], [0, 1.45, -1.6], 44, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Bq c={c} f={f} acts={[
        { who: 'joueur', at: [-0.85, 0, TABLE_Z - 0.75], h: H, expr: 'rire', laugh: true, seed: 1, hands: BRAS_LEVES, tilt: -6 },
        { who: 'joueur2', at: [0, 0, TABLE_Z - 0.75], h: H, expr: 'joie', seed: 3, gest: 'leve', tilt: 4 },
        { who: 'joueur3', at: [0.85, 0, TABLE_Z - 0.75], h: H, expr: 'grin', seed: 5, hands: BRAS_LEVES, tilt: 6 },
      ]}>
        <Coupe at={[0, TABLE_Y + 0.002, TABLE_Z - 0.1]} s={1.4} glow={1} />
        <Chien at={[0.6, 0, -0.35]} ry={-0.3} t={f} sit={1} wag={1} regard="fier" s={DS} />
      </Bq>
          </AbsoluteFill>
  );
};

// ===== L20 — « Les joueurs le laissent lécher leurs assiettes. »
const Assiettes: React.FC<ShotProps> = ({ f, d, cue }) => {
  const le = cue(20, 'lécher');
  const at: V3 = [0.3, 0, -0.3];
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.1, 2.2], [-0.25, 0.7, -0.4], 42, -4) }, { at: d, c: cam([0.05, 1.05, 1.9], [-0.25, 0.68, -0.4], 42, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Bq c={c} f={f} focus={[-0.3, 0.55, -0.3]} cInf={12} acts={[
        { who: 'joueur2', at: [-0.85, 0, -0.95], h: H, expr: 'rire', laugh: true, seed: 3, hands: { r: { x: 90, y: -150 } }, tilt: 8, look: { x: 1, y: 0.4 } },
      ]}>
        <Chien at={at} ry={-Math.PI / 2} t={f} sit={0.4} sniff={0.5} tongue={f >= le - 3 ? 1 : 0} wag={1} regard="fier" s={DS} />
        <Assiette at={[-0.42, 0.42, -0.32]} s={1.3} rx={0.2} restes={f >= le + 12 ? 0 : 0.8} />
      </Bq>
      <Bam k={pop(f, le) * 0.8} text="SLURP !" x={760} y={1150} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L21 — « En 1983, au Brésil, la Coupe est volée une deuxième fois. »
const Rio: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vo = cue(21, 'volée');
  const c = keys(f, [{ at: 0, c: cam([0.8, 1.7, 2.6], [0, 1.25, -2.2], 44, 4) }, { at: d, c: cam([0.7, 1.65, 2.2], [0, 1.25, -2.2], 44, 5), dur: d }], 0.003);
  const pris = f >= vo;
  return (
    <AbsoluteFill>
      <Ha c={c} f={f} rio coupe={!pris} acts={[
        { who: 'voleur', at: [-0.7, 0, -2.9], h: H, expr: 'sournois', seed: 4, hands: pris ? PORTE_COUPE : { r: { x: 120, y: -240 } }, tilt: -6 },
        { who: 'voleur2', at: [0.85, 0, -2.6], h: H, expr: 'malin', seed: 6, gest: 'montreG', tilt: 8, look: { x: -1, y: 0 } },
      ]}>
        {pris && <Coupe at={[-0.68, 0.72, -2.7]} s={1.2} glow={0.6} />}
        <PiedDeBiche at={[0.55, 0.9, -2.35]} rot={[0, 0, 0.6]} s={1.2} />
      </Ha>
      <Card k={pop(f, 3)} text="RIO DE JANEIRO · 1983" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Rio2: React.FC<ShotProps> = ({ f, d, cue }) => {
  const de = cue(21, 'deuxième');
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.7, 1.55, -0.9], [0, 1.25, -2.2], 42, -5) }, { at: d, c: cam([-0.6, 1.5, -1.1], [0, 1.25, -2.2], 42, -6), dur: d }], 0.003), f, [{ at: de, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <Ha c={c} f={f} rio coupe={false} focus={[0, 1.3, -2.2]} cInf={0} />
      <Bam k={pop(f, de) * 0.85} text="VOLÉE × 2" x={540} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L22 — « Cette fois, pas de chien : la police ne l'a jamais retrouvée. »
const Fin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ja = cue(22, 'jamais');
  const c = punch(keys(f, [{ at: 0, c: cam([0.5, 0.95, 2.0], [0.25, 0.3, 0.42], 40, 4) }, { at: d, c: cam([0.45, 0.85, 1.7], [0.25, 0.28, 0.42], 40, 5), dur: d }], 0.003), f, ja, 25, 0.005);
  return (
    <AbsoluteFill>
      <Ba c={c} f={f} nuit voiture={false}>
        <Paquet at={PAQUET} open={1} vide s={1.3} />
        <pointLight position={[0.25, 1.6, 1.4]} intensity={4} distance={4} color="#ffe0a8" />
      </Ba>
      <Score k={pop(f, ja)} a="0" b="0" gauche="POLICE" droite="SANS CHIEN" etat="JAMAIS RETROUVÉE" />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, promesse: PromesseShot, suspect: Suspect, hall: HallShot, timbres: Timbres, vitrine: VitrinePleine, vide: VitrineVide,
  ignorent: Ignorent, juste: Juste, cherche: Cherche, rancon: Rancon, piege: Piege, polonais: Polonais, promenade: Promenade, pickles: PicklesShot,
  haie: Haie, renifle: Renifle, ouvre: Ouvre, doree: Doree, fonce: Fonce, enfait: EnFait, portefeuille: Portef, interro: Interrogatoire,
  relache: Relache, bonne: Bonne, mauvaise: Mauvaise, medaille: MedailleShot, film: Film, banquet: BanquetShot, assiettes: Assiettes,
  rio: Rio, rio2: Rio2, fin: Fin,
};

// garder les imports utiles aux réglages de plan
export const _REPERES = { HAIE_Z, VITRINE, VITRINE_Y, head, Vitrine } as const;
export type _A = Regard;
