import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, ease } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam as Bam0, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { BANC_Y, Salle, Studio } from '../loto3/Decors';
import { Rue } from '../reveil3/Decors';
import { Journal, Lanterne, Penny } from '../reveil3/objets';
import { Loi } from '../loco3/objets';
import { Pancarte } from '../tickets3/objets';
import { pt } from '../danse3/objets';
import { LOOKS } from './cast';
import { Brasserie, CAVE_TABLE, CAVE_TABLE_Y, CUVE, Cave, MUR_X, MurBrasserie, PASSERELLE_Y, PUPITRE, PUPITRE_Y, SOCLE, VagueBiere } from './Decors';
import { Ballon, Chope, EnseignePub, Gravats, Mot, Tasse, Vitre } from './objets';

// Épisode 31 en 3D : « La rue de Londres engloutie par une vague de bière » (London Beer Flood, 17 octobre 1814).
// Style v2 (comme tickets3). Gabarit « la chronologie à l'horloge » : un carton horloge (`Heure` : cadran et heure en
// gros, ou page de calendrier) marque chaque instant : 16 H 30, 17 H 30, 17 H 31, 19 OCTOBRE, et revient à la chute.
// Lieux : le magasin de la brasserie (Brasserie), la rue de St Giles (Rue de reveil3 au crépuscule + MurBrasserie +
// VagueBiere), la cave (Cave), la salle d'enquête (Salle de loto3 en tribunal), le studio (Studio de loto3).
// Dans la rue, la vague avance vers +x depuis le mur de la brasserie (x = MUR_X) : la caméra regarde vers -x.

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Br: React.FC<SceneP & { glisse?: number; eclate?: number; ruine?: boolean; ouverte?: boolean }> = ({ c, f, focus, cInf, acts = [], children, ...b }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Brasserie f={f} {...b}>{children}</Brasserie>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Ru: React.FC<SceneP & { chute?: number }> = ({ c, f, focus, cInf, acts = [], children, chute = 0 }) => (
  <Scene3D cam={c} post={v2('dore', c, focus, cInf)} env={0.3}>
    <Rue frame={f} amb="soir" gaz={[0, 0, 0, 0, 0]} lumGaz={[]} />
    <MurBrasserie chute={chute} f={f} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Ca: React.FC<SceneP & { niveau?: number; flot?: number; bougies?: number; the?: boolean }> = ({ c, f, focus, cInf, acts = [], children, ...b }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.25}>
    <Cave f={f} {...b}>{children}</Cave>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Tr: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Salle frame={f} kind="tribunal" dossier={null} />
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

// Onomatopée : échelle réduite selon la longueur du texte
const Bam: React.FC<{ k: number; text: string; x: number; y: number; rot?: number }> = ({ k, ...p }) => <Bam0 k={k * Math.min(1, 10 / p.text.length)} {...p} />;

// ---- repères et jeu
const H = 1.6;
const yawTo = (at: V3, c: CamSpec) => Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
const ST = 4.5; // axe de la rue
const vx = (x0: number, v: number, f: number) => x0 + (v * f) / 30;
const CRICK: V3 = [6.3, PASSERELLE_Y, 0.4];
const MAIN_MOT = { x: 70, y: -205 };

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 230, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '16px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 112, lineHeight: 1.0, color: '#C8262A', letterSpacing: 2, whiteSpace: 'nowrap' }}>8 MORTS</div>
    <div style={{ fontWeight: 1000, fontSize: 64, lineHeight: 1.1, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>PAR UNE VAGUE DE BIÈRE</div>
  </div>
);

// Carton horloge (gabarit de l'épisode) : cadran à aiguilles + heure en gros + légende ; ou page de calendrier (`jour`)
const Heure: React.FC<{ k: number; h?: number; m?: number; jour?: [string, string]; texte: string; legende: string; rot?: number }> = ({ k, h = 0, m = 0, jour, texte, legende, rot = -2 }) => {
  if (k <= 0) return null;
  const am = (m / 60) * Math.PI * 2, ah = (((h % 12) + m / 60) / 12) * Math.PI * 2;
  return (
    <div style={{ position: 'absolute', left: 540, top: 215, transform: `translate(-50%, 0) rotate(${rot}deg) scale(${k})`, transformOrigin: '50% 0', fontFamily: FONT }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 22, padding: '16px 34px 16px 22px', boxShadow: '0 12px 0 rgba(0,0,0,0.4)' }}>
        {jour ? (
          <svg width={170} height={180} viewBox="0 0 170 180">
            <rect x={8} y={14} width={154} height={158} rx={14} fill="#fff" stroke={C.ink} strokeWidth={8} />
            <rect x={8} y={14} width={154} height={46} rx={10} fill="#C8262A" stroke={C.ink} strokeWidth={8} />
            <text x={85} y={50} fontSize={30} fontWeight={900} fill="#fff" textAnchor="middle">{jour[1]}</text>
            <text x={85} y={150} fontSize={88} fontWeight={1000} fill={C.ink} textAnchor="middle">{jour[0]}</text>
          </svg>
        ) : (
          <svg width={180} height={180} viewBox="0 0 180 180">
            <circle cx={90} cy={90} r={80} fill="#fff" stroke={C.ink} strokeWidth={9} />
            {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={90 + Math.sin(a) * 62} y1={90 - Math.cos(a) * 62} x2={90 + Math.sin(a) * 72} y2={90 - Math.cos(a) * 72} stroke={C.ink} strokeWidth={i % 3 ? 4 : 8} />; })}
            <line x1={90} y1={90} x2={90 + Math.sin(ah) * 40} y2={90 - Math.cos(ah) * 40} stroke={C.ink} strokeWidth={11} strokeLinecap="round" />
            <line x1={90} y1={90} x2={90 + Math.sin(am) * 60} y2={90 - Math.cos(am) * 60} stroke="#C8262A" strokeWidth={7} strokeLinecap="round" />
            <circle cx={90} cy={90} r={9} fill={C.ink} />
          </svg>
        )}
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontWeight: 1000, fontSize: Math.min(108, Math.floor(1000 / texte.length)), lineHeight: 1.0, color: '#C8262A', whiteSpace: 'nowrap' }}>{texte}</div>
          <div style={{ fontWeight: 900, fontSize: 40, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap', marginTop: 6 }}>{legende}</div>
        </div>
      </div>
    </div>
  );
};

// ===== L0 — « À Londres, une vague de bière a tué huit personnes. »
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const xf = vx(-9, 3.4, f);
  const mx = vx(2.2, 1.6, f);
  const c = keys(f, [{ at: 0, c: cam([vx(9.5, 1.2, f), 1.5, ST + 0.4], [vx(-2, 1.2, f), 2.6, ST], 46, -4) }, { at: d, c: cam([vx(9.3, 1.2, f), 1.45, ST + 0.4], [vx(-2, 1.2, f), 2.7, ST], 46, -5), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[{ who: 'ouvrier', at: [mx, 0, ST + 0.2], h: H, expr: 'peur', seed: 2, walk: true, gest: 'tete', tilt: -10 }]}>
        <VagueBiere f={f} xf={xf} H={4.6} xs={MUR_X - 2} />
      </Ru>
      <Promesse />
    </AbsoluteFill>
  );
};
const Huit: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tu = cue(0, 'tué');
  const xf = vx(-6.5, 3.4, f);
  const c = kicks(keys(f, [{ at: 0, c: cam([7.4, 1.1, ST + 2.0], [-3, 2.6, ST - 0.2], 44, 5) }, { at: d, c: cam([7.8, 1.1, ST + 2.1], [-3, 2.7, ST - 0.2], 44, 6), dur: d }], 0.003), f, [{ at: tu, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} focus={[1.2, 1.4, ST]} cInf={11} acts={[{ who: 'ouvrier', at: [vx(3.4, 0.6, f), 0, ST + 1.2], h: H, expr: 'choc', seed: 2, gest: 'tete', tilt: 12, look: { x: -1, y: -0.6 } }]}>
        <VagueBiere f={f + 50} xf={xf} H={4.6} xs={MUR_X - 2} />
      </Ru>
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et pour la justice, c'était la faute de Dieu. »
const JUGE: V3 = [0, BANC_Y + 0.35, -2.15];
const Justice: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.5, 1.35, 3.0], [0, 1.65, -1.6], 46, 0) }, { at: d, c: cam([0.4, 1.3, 2.6], [0, 1.67, -1.6], 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Tr c={c} f={f} acts={[
        { who: 'coroner', at: JUGE, h: H, expr: 'pense', seed: 6, gest: 'menton', tilt: -6 },
        { who: 'jure1', at: [-1.25, 0, -0.4], h: H, expr: 'inquiet', seed: 2, tilt: 8, look: { x: 1, y: -0.3 } },
        { who: 'jure2', at: [1.25, 0, -0.4], h: H, expr: 'pense', seed: 4, tilt: -8, look: { x: -1, y: -0.3 } },
      ]} />
      <Promesse />
    </AbsoluteFill>
  );
};
const Dieu: React.FC<ShotProps> = ({ f, d, cue }) => {
  const di = cue(1, 'dieu');
  const c = punch(keys(f, [{ at: 0, c: cam([0.25, 1.15, 0.9], [0, 2.0, -2.1], 44, -4) }], 0.003), f, di - 6, 30, 0.006);
  return (
    <AbsoluteFill>
      <Tr c={c} f={f} focus={[0, 2.0, -2.15]} cInf={12} acts={[
        { who: 'coroner', at: JUGE, h: H, expr: f >= di - 4 ? 'malin' : 'neutre', seed: 6, gest: 'leve', tilt: 10, look: { x: 0, y: -1 } },
      ]} />
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « Octobre 1814, dans une brasserie : une cuve de bois haute de sept mètres, pleine de bière brune. »
const Brass: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([5.2, 2.0, 8.4], [-1.0, 3.6, -4.5], 50, 0) }, { at: d, c: cam([4.6, 2.1, 7.8], [-1.0, 3.7, -4.5], 50, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} acts={[
        { who: 'ouvrier2', at: [2.3, 0, 1.0], h: H, expr: 'neutre', seed: 3, walk: true, tilt: 4 },
        { who: 'crick', at: [vx(6.3, -0.4, f), PASSERELLE_Y, 2.4], h: H, expr: 'neutre', seed: 1, walk: true },
      ]} />
      <Card k={pop(f, 3)} text="BRASSERIE MEUX" sub="Londres, 17 octobre 1814" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const CuveShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const se = cue(2, 'sept');
  const c = punch(keys(f, [{ at: 0, c: cam([3.4, 0.45, 4.2], [0.2, 3.9, -2.0], 50, 4) }, { at: d, c: cam([3.6, 0.45, 4.6], [0.2, 4.1, -2.0], 50, 5), dur: d }], 0.002), f, se, 30, 0.004);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} acts={[{ who: 'ouvrier2', at: [1.4, 0, 0.6], h: H, expr: 'choc', seed: 3, tilt: -10, look: { x: -0.4, y: -1 } }]} />
      <Bam k={pop(f, se) * 0.8} text="7 MÈTRES" x={540} y={1080} rot={-5} />
    </AbsoluteFill>
  );
};
const Pleine: React.FC<ShotProps> = ({ f, d }) => {
  const top: V3 = [CUVE[0], SOCLE + 6.3, CUVE[2]];
  const aim: V3 = [0.1, SOCLE + 6.5, -2.7];
  const c = keys(f, [{ at: 0, c: cam([4.6, 9.6, 2.6], aim, 40, -5) }, { at: d, c: cam([4.3, 9.4, 2.2], aim, 40, -6), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} ouverte acts={[{ who: 'crick', at: [1.5, SOCLE + 6.75, -1.1], h: H, expr: 'joie', seed: 1, tilt: 8, gest: 'ventre', look: { x: -1, y: 0.6 } }]}>
        {/* échelle de l'employé posée contre la cuve */}
        <mesh position={[2.0, SOCLE + 3.4, -1.3]} rotation={[0.2, 0.5, 0]}><boxGeometry args={[0.5, 7, 0.08]} /><meshStandardMaterial color="#6a4a2a" /></mesh>
      </Br>
    </AbsoluteFill>
  );
};

// ===== L3 — « Plus d'un demi-million de litres, tenus par des cerceaux de fer. »
const Litres: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mi = cue(3, 'demi');
  const c = keys(f, [{ at: 0, c: cam([8.5, 1.6, 8.6], [-1.2, 3.6, -4.5], 48, 3) }, { at: d, c: cam([8.0, 1.7, 8.2], [-1.2, 3.7, -4.5], 48, 4), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} acts={[
        { who: 'ouvrier', at: [1.6, 0, 0.6], h: H, expr: 'joie', seed: 2, gest: 'montreG', tilt: 6 },
        { who: 'ouvrier2', at: [3.0, 0, 1.4], h: H, expr: 'choc', seed: 5, tilt: -8, look: { x: -1, y: -0.8 } },
      ]} />
      <Bam k={pop(f, mi) * 0.8} text="580 000 LITRES" x={540} y={1050} rot={-5} />
    </AbsoluteFill>
  );
};
const Cerceaux: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ce = cue(3, 'cerceaux');
  const c = punch(keys(f, [{ at: 0, c: cam([2.3, 2.4, 2.4], [0.2, 2.3, -0.9], 44, 4) }, { at: d, c: cam([2.1, 2.5, 2.2], [0.2, 2.4, -0.9], 44, 5), dur: d }], 0.003), f, ce, 30, 0.005);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} focus={[0.4, 2.3, -0.8]} cInf={13} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Mais vers seize heures trente, un employé voit qu'un cerceau a glissé. »
const Heure1: React.FC<ShotProps> = ({ f, d, cue }) => {
  const em = cue(4, 'employé');
  const c = keys(f, [{ at: 0, c: cam([10.6, 4.7, 3.0], [4.4, 4.1, -1.6], 46, 0) }, { at: em, c: cam([9.6, 4.6, 2.2], [5.2, 4.3, -0.4], 44, 3) }], 0.003);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} acts={[{ who: 'crick', at: CRICK, h: H, expr: f >= em + 8 ? 'inquiet' : 'neutre', seed: 1, gest: f >= em + 8 ? 'menton' : undefined, tilt: f >= em + 8 ? -10 : 4, look: { x: -1, y: 0.4 } }]} />
      <Heure k={pop(f, 1)} h={16} m={30} texte="16 H 30" legende="UN CERCEAU GLISSE" />
    </AbsoluteFill>
  );
};
const Glisse: React.FC<ShotProps> = ({ f, d, cue }) => {
  const gl = cue(4, 'glissé');
  const g = ease(f, gl - 14, gl + 2);
  const c = kicks(keys(f, [{ at: 0, c: cam([4.4, 2.0, 3.4], [0.6, 2.0, -0.6], 40, -5) }, { at: d, c: cam([4.2, 1.95, 3.2], [0.6, 1.95, -0.6], 40, -6), dur: d }], 0.003), f, [{ at: gl + 2, amp: 1.6 }]);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} glisse={g} focus={[0.4, 2.1, -0.8]} cInf={12} />
      <Bam k={pop(f, gl + 2) * 0.75} text="CLONK" x={600} y={1120} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Son chef répond que ça arrive tout le temps. »
const Chef: React.FC<ShotProps> = ({ f, d, cue }) => {
  const to = cue(5, 'tout');
  const c = keys(f, [{ at: 0, c: cam([11.5, 4.65, 1.0], [6.3, 4.25, 1.0], 44, 3) }, { at: d, c: cam([11.2, 4.65, 1.0], [6.3, 4.27, 1.0], 44, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} glisse={1} acts={[
        { who: 'chef', at: [6.3, PASSERELLE_Y, 1.65], h: H, expr: f >= to ? 'blase' : 'neutre', seed: 3, gest: 'explique', talk: f < to + 20, tilt: f >= to ? 12 : -4, look: { x: -1, y: 0 } },
        { who: 'crick', at: [6.3, PASSERELLE_Y, 0.35], h: H, expr: 'inquiet', seed: 1, gest: 'montreG', tilt: -8, look: { x: 1, y: 0 } },
      ]} />
      <Bam k={pop(f, to) * 0.7} text="PAS GRAVE" x={700} y={1080} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Donc l'employé écrit un petit mot, pour qu'on le répare plus tard. »
const MOT_PUPITRE: V3 = [PUPITRE[0] + 0.36, PUPITRE_Y + 0.09, PUPITRE[2]];
const Ecrit: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([9.3, 4.75, 3.3], [6.4, 4.2, 2.2], 44, -3) }, { at: d, c: cam([9.0, 4.72, 3.1], [6.4, 4.22, 2.2], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} glisse={1} acts={[{ who: 'crick', at: [PUPITRE[0] - 0.35, PASSERELLE_Y, PUPITRE[2]], h: H, expr: 'pense', seed: 1, gest: 'ecrit', tilt: 10, look: { x: 0.4, y: 1 } }]}>
        <Mot at={MOT_PUPITRE} rot={[-Math.PI / 2 + 0.18, 0, Math.PI / 2]} s={1} />
      </Br>
    </AbsoluteFill>
  );
};
const MotShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(6, 'répare');
  const hl = ease(f, re - 4, re + 14);
  const c = punch(keys(f, [{ at: 0, c: cam([MOT_PUPITRE[0] + 0.42, MOT_PUPITRE[1] + 0.32, MOT_PUPITRE[2] + 0.02], MOT_PUPITRE, 40, 4) }], 0.003), f, re, 30, 0.005);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} glisse={1} focus={MOT_PUPITRE} cInf={14}>
        <Mot at={MOT_PUPITRE} rot={[-Math.PI / 2 + 0.18, 0, Math.PI / 2]} s={1} hl={hl} />
      </Br>
    </AbsoluteFill>
  );
};

// ===== L7 — « Une heure après, il tient encore son mot quand la cuve explose. »
const Heure2: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ti = cue(7, 'tient');
  const c = keys(f, [{ at: 0, c: cam([10.4, 4.6, 3.4], [4.6, 4.2, -1.6], 46, -3) }, { at: d, c: cam([10.0, 4.6, 3.0], [4.8, 4.25, -1.4], 46, -4), dur: d }], 0.003);
  const face = yawTo(CRICK, c);
  const p = pt(CRICK, H, MAIN_MOT, 0.12, face);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} glisse={1} acts={[{ who: 'crick', at: CRICK, h: H, face, expr: f >= ti ? 'joie' : 'neutre', seed: 1, hands: { r: MAIN_MOT, l: { x: -60, y: -170 } }, tilt: 6 }]}>
        <Mot at={p} rot={[0, face, -0.15]} s={0.8} />
      </Br>
      <Heure k={pop(f, 1)} h={17} m={30} texte="17 H 30" legende="UNE HEURE PLUS TARD" />
    </AbsoluteFill>
  );
};
const Explose: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ex = cue(7, 'explose');
  const e = ease(f, ex - 2, ex + 26);
  const c = kicks(keys(f, [{ at: 0, c: cam([5.4, 2.3, 8.6], [-1.2, 3.4, -4.5], 50, 0) }, { at: d, c: cam([5.6, 2.3, 8.7], [-1.2, 3.4, -4.5], 52, -4), dur: d }], 0.003), f, [{ at: ex, amp: 4 }, { at: ex + 6, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} glisse={1} eclate={e} acts={[{ who: 'crick', at: [6.3, PASSERELLE_Y, 2.4], h: H, expr: f >= ex ? 'peur' : 'neutre', seed: 1, gest: f >= ex ? 'tete' : undefined, tilt: f >= ex ? -14 : 0 }]} />
      <Bam k={pop(f, ex) * 0.95} text="BOUM !" x={540} y={900} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Une vague de bière de près de cinq mètres renverse le mur de la brasserie. »
// Dans la brasserie, la vague est tournée de -90° : elle avance vers +z (vers la caméra), sur toute la largeur du magasin.
const VagueBr: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ci = cue(8, 'cinq');
  const zf = vx(-1.5, 3.8, f);
  const c = punch(keys(f, [{ at: 0, c: cam([9.0, 5.0, 7.2], [1.5, 2.6, -2.0], 40, 4) }, { at: d, c: cam([9.2, 5.1, 7.6], [1.5, 2.6, -1.0], 40, 5), dur: d }], 0.002), f, ci, 30, 0.004);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} ruine acts={[{ who: 'crick', at: [6.3, PASSERELLE_Y, 2.6], h: H, expr: 'peur', seed: 1, gest: 'tete', tilt: 12, look: { x: -1, y: 0.6 } }]}>
        <group rotation={[0, -Math.PI / 2, 0]}>
          <VagueBiere f={f} xf={zf} H={4.6} xs={-11} z0={-5.4} z1={11.5} nz={40} />
        </group>
      </Br>
      <Bam k={pop(f, ci) * 0.8} text="5 MÈTRES" x={540} y={1100} rot={-5} />
    </AbsoluteFill>
  );
};
const MurShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(8, 'renverse');
  const ch = ease(f, re - 2, re + 22);
  const xf = f < re - 2 ? MUR_X - 0.6 : MUR_X - 0.6 + (f - re + 2) * 0.17;
  const c = kicks(keys(f, [{ at: 0, c: cam([-11.0, 1.9, ST + 0.6], [-26, 3.8, ST], 48, 0) }, { at: d, c: cam([-10.0, 1.9, ST + 0.6], [-26, 3.6, ST], 48, 4), dur: d }], 0.002), f, [{ at: re, amp: 3.5 }]);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} chute={ch}>
        <VagueBiere f={f} xf={xf} H={4.6} xs={MUR_X - 10} />
      </Ru>
      <Bam k={pop(f, re) * 0.9} text="CRAAAC !" x={540} y={1080} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Derrière, elle remplit les caves où vivent des familles pauvres. »
const RueShot: React.FC<ShotProps> = ({ f, d }) => {
  const xf = vx(-16, 4.2, f);
  const c = keys(f, [{ at: 0, c: cam([9.0, 6.6, ST + 1.6], [-8, 1.4, ST], 46, 0) }, { at: d, c: cam([8.4, 6.4, ST + 1.4], [-6, 1.4, ST], 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} chute={1} acts={[
        { who: 'voisine', at: [vx(-2, 1.4, f), 0.12, 8.2], h: H, expr: 'peur', seed: 4, walk: true, gest: 'tete' },
        { who: 'pere', at: [vx(0.5, 1.6, f), 0, ST - 0.8], h: H, expr: 'peur', seed: 2, walk: true },
      ]}>
        <VagueBiere f={f + 80} xf={xf} H={3.6} xs={MUR_X - 3} />
      </Ru>
      <Heure k={pop(f, 1)} h={17} m={31} texte="17 H 31" legende="LA RUE EST NOYÉE" />
    </AbsoluteFill>
  );
};
const Caves: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ca = cue(9, 'caves');
  const niv = interpolate(f, [0, d], [0.18, 0.62], { extrapolateRight: 'clamp' });
  const c = keys(f, [{ at: 0, c: cam([-0.15, 1.5, 4.7], [-0.2, 1.15, -0.6], 30, 3) }, { at: d, c: cam([-0.15, 1.5, 4.45], [-0.2, 1.17, -0.6], 30, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} niveau={niv} flot={1} acts={[
        { who: 'pere', at: [CAVE_TABLE[0] - 0.5, CAVE_TABLE_Y, CAVE_TABLE[2] + 0.1], h: 1.45, expr: 'peur', seed: 2, gest: 'tete', tilt: -10, look: { x: -1, y: 0 } },
        { who: 'mere', at: [-0.5, 0.5, -0.1], h: 1.45, expr: f >= ca ? 'peur' : 'choc', seed: 5, gest: 'leve', tilt: 10, look: { x: 1, y: 0 } },
      ]} />
      <Bam k={pop(f, ca + 4) * 0.7} text="GLOUB" x={760} y={1150} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Huit morts : une fillette pendant son goûter, cinq personnes qui veillaient un enfant, et une servante de quatorze ans. »
const Morts: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([4.0, 1.4, ST + 2.6], [-8, 1.6, ST - 1.2], 44, -3) }, { at: d, c: cam([3.6, 1.4, ST + 2.4], [-8, 1.6, ST - 1.2], 44, -4), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} chute={1} acts={[
        { who: 'ouvrier', at: [-2.8, 0, ST - 0.5], h: H, expr: 'inquiet', seed: 2, tilt: -12, look: { x: -1, y: 0.6 } },
        { who: 'voisine', at: [-4.6, 0.12, 0.9], h: H, expr: 'inquiet', seed: 4, gest: 'ventre', tilt: 10, look: { x: -1, y: 0.3 } },
      ]}>
        <VagueBiere f={f} xf={60} H={0.3} niveau={0.28} xs={MUR_X - 3} ecume={false} />
        <Gravats at={[-11.5, 0.2, 0.6]} s={1.4} seed={7} />
      </Ru>
      <Card k={pop(f, 2)} text="8 MORTS" sub="St Giles, le quartier pauvre" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Gouter: React.FC<ShotProps> = ({ f, d }) => {
  const niv = 0.86;
  const tz = CAVE_TABLE[2];
  const c = keys(f, [{ at: 0, c: cam([CAVE_TABLE[0] + 0.5, 1.45, tz + 1.5], [CAVE_TABLE[0] - 0.1, 0.9, tz], 44, 4) }, { at: d, c: cam([CAVE_TABLE[0] + 0.45, 1.4, tz + 1.3], [CAVE_TABLE[0] - 0.1, 0.9, tz], 44, 5), dur: d }], 0.003);
  const bob = (k: number) => 0.012 * Math.sin(f / 9 + k);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} niveau={niv} focus={[CAVE_TABLE[0], niv, tz]} cInf={12}>
        <Tasse at={[CAVE_TABLE[0] - 0.2, niv - 0.015 + bob(0), tz + 0.15]} rot={[0.4, 0.3, 0.5]} s={1.4} />
        <Tasse at={[CAVE_TABLE[0] + 0.25, niv - 0.02 + bob(2), tz - 0.1]} rot={[-0.3, 1.2, -0.6]} s={1.4} />
        <mesh position={[CAVE_TABLE[0] + 0.05, niv + 0.005 + bob(4), tz + 0.4]} rotation={[-Math.PI / 2, 0, 0.4]}><circleGeometry args={[0.09, 20]} /><meshStandardMaterial color="#f4f0ea" /></mesh>
      </Ca>
      <Card k={pop(f, 2)} text="UNE FILLETTE DE 4 ANS" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Veillee: React.FC<ShotProps> = ({ f, d }) => {
  const niv = interpolate(f, [0, d], [0.5, 0.77], { extrapolateRight: 'clamp' });
  const out = f > d - 12 ? 0.4 : 1;
  const tz = CAVE_TABLE[2];
  const c = keys(f, [{ at: 0, c: cam([CAVE_TABLE[0] + 0.2, 1.25, tz + 1.6], [CAVE_TABLE[0], 0.95, tz - 0.2], 42, -4) }, { at: d, c: cam([CAVE_TABLE[0] + 0.2, 1.22, tz + 1.4], [CAVE_TABLE[0], 0.95, tz - 0.2], 42, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} niveau={niv} bougies={out} flot={0.6} focus={[CAVE_TABLE[0], 1.0, tz - 0.15]} cInf={12} />
      <Card k={pop(f, 2)} text="UNE VEILLÉE : 5 MORTS" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const PUB: V3 = [-9.1, 3.2, 0];
const Servante: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-4.6, 1.5, ST + 1.2], [-9.6, 1.9, 0.6], 44, 4) }, { at: d, c: cam([-4.9, 1.5, ST + 0.9], [-9.6, 1.95, 0.6], 44, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} chute={1}>
        <VagueBiere f={f} xf={60} H={0.25} niveau={0.22} xs={MUR_X - 3} ecume={false} />
        <EnseignePub at={PUB} ry={Math.PI / 2} f={f} />
        <Gravats at={[-10.2, 0.15, 0.9]} s={1.0} seed={11} />
        <Chope at={[-8.3, 0.24, 2.0]} rot={[1.4, 0.4, 0]} s={1.6} />
        <Chope at={[-7.7, 0.24, 1.4]} rot={[1.2, 2.0, 0]} s={1.6} />
        <Chope at={[-8.9, 0.24, 2.6]} s={1.6} />
      </Ru>
      <Card k={pop(f, 2)} text="UNE SERVANTE DE 14 ANS" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L11 — « En fait, pour le jury, c'est un acte de Dieu : personne n'est coupable. »
const Jury: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([1.5, 1.45, 3.1], [-0.2, 1.55, -1.4], 46, 3) }, { at: d, c: cam([1.3, 1.45, 2.8], [-0.2, 1.57, -1.4], 46, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Tr c={c} f={f} acts={[
        { who: 'coroner', at: JUGE, h: H, expr: 'pense', seed: 6, gest: 'lit', tilt: -6 },
        { who: 'jure1', at: [-1.6, 0, -0.5], h: H, expr: 'pense', seed: 2, gest: 'menton', tilt: 8, look: { x: 1, y: -0.3 } },
        { who: 'jure2', at: [-0.9, 0, 0.0], h: H, expr: 'inquiet', seed: 4, tilt: -6, look: { x: 1, y: -0.3 } },
        { who: 'jure3', at: [1.2, 0, -0.3], h: H, expr: 'neutre', seed: 5, gest: 'ventre', tilt: 6, look: { x: -1, y: -0.3 } },
      ]} />
      <Heure k={pop(f, 2)} jour={['19', 'OCT.']} texte="19 OCTOBRE" legende="L'ENQUÊTE" />
    </AbsoluteFill>
  );
};
const Acte: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ac = cue(11, 'acte');
  const pe = cue(11, 'personne');
  const c = punch(keys(f, [{ at: 0, c: cam([0.9, 1.4, 1.9], [0.2, 1.75, -1.8], 44, -4) }, { at: pe, c: cam([1.6, 1.4, 2.4], [0.4, 1.6, -0.8], 46, 2) }], 0.003), f, ac, 26, 0.006);
  return (
    <AbsoluteFill>
      <Tr c={c} f={f} acts={[
        { who: 'coroner', at: JUGE, h: H, expr: 'malin', seed: 6, gest: 'leve', tilt: 10, look: { x: 0, y: -1 } },
        { who: 'brasseur', at: [0.85, 0, 0.1], h: H, expr: f >= pe ? 'joie' : 'inquiet', seed: 3, gest: f >= pe ? 'hanches' : 'ventre', tilt: f >= pe ? 12 : -8, laugh: f >= pe + 4 },
      ]} />
      <Bam k={pop(f, ac) * 0.85} text="ACTE DE DIEU" x={540} y={1000} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L12 — « C'est comme casser la vitre du voisin avec ton ballon, et accuser le vent. »
const VITRE: V3 = [0.6, 0, -0.9];
const BallonShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ca = cue(12, 'casser');
  const vi = cue(12, 'vitre');
  const t = ease(f, ca, vi + 2);
  const k = f >= vi + 2 ? ease(f, vi + 2, vi + 18) : 0;
  const a: V3 = [-0.15, 0.12, 1.3], b: V3 = [VITRE[0] + 0.24, 1.74, VITRE[2] + 0.05];
  const bp: V3 = k > 0 ? [b[0] - k * 0.5, Math.max(0.12, b[1] - k * k * 1.6), b[2] + k * 0.6] : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 0.5, a[2] + (b[2] - a[2]) * t];
  const c = kicks(keys(f, [{ at: 0, c: cam([0.15, 1.35, 5.4], [0.15, 1.25, -0.3], 44, 0) }, { at: d, c: cam([0.15, 1.35, 5.0], [0.15, 1.25, -0.3], 44, 3), dur: d }], 0.003), f, [{ at: vi + 2, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'ado', at: [-0.4, 0, 1.4], h: H, expr: f >= vi + 2 ? 'peur' : 'joie', seed: 2, gest: f >= vi + 2 ? 'tete' : undefined, feet: f >= ca - 3 && f < ca + 6 ? { r: { x: 70, y: -20 } } : undefined, tilt: f >= vi + 2 ? -12 : 6 },
      ]}>
        <Vitre at={VITRE} casse={k > 0 ? Math.min(0.99, k) : 0} />
        <Ballon at={bp} spin={f / 4} />
      </St>
      <Bam k={pop(f, vi + 2) * 0.8} text="CRASH !" x={720} y={900} rot={8} />
    </AbsoluteFill>
  );
};
const Vent: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ve = cue(12, 'vent');
  const c = keys(f, [{ at: 0, c: cam([0.25, 1.45, 5.2], [0.2, 1.3, -0.3], 44, -4) }, { at: d, c: cam([0.25, 1.45, 4.9], [0.2, 1.32, -0.3], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'ado', at: [-0.45, 0, 1.1], h: H, expr: 'malin', seed: 2, gest: 'leve', tilt: 14, look: { x: 0.4, y: -1 } },
        { who: 'voisin', at: [0.85, 0, 0.3], h: H, expr: 'colere', seed: 4, gest: 'hanches', flush: 0.7, tilt: -10, look: { x: -1, y: 0 } },
      ]}>
        <Vitre at={VITRE} casse={1} />
        <Ballon at={[0.2, 0.11, 0.2]} />
      </St>
      <Bam k={pop(f, ve - 2) * 0.8} text="C'EST LE VENT !" x={540} y={1080} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Mauvaise nouvelle pour la brasserie : vingt-trois mille livres sterling de dégâts. »
const Mauvaise: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.7, 1.75, 4.8], [0.6, 1.5, 1.2], 40, 3) }, { at: d, c: cam([-0.6, 1.75, 4.5], [0.6, 1.52, 1.2], 40, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} ruine acts={[{ who: 'brasseur', at: [0.6, 0, 1.6], h: H, expr: 'inquiet', seed: 3, gest: 'ventre', tilt: -10, look: { x: 1, y: 0.2 } }]} />
      <Card k={pop(f, 2)} text="MAUVAISE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Degats: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vi = cue(13, 'vingt-trois');
  const c = kicks(punch(keys(f, [{ at: 0, c: cam([1.9, 1.6, 4.4], [0.6, 1.55, 1.6], 42, -4) }], 0.003), f, vi, 30, 0.006), f, [{ at: vi, amp: 2.2 }]);
  return (
    <AbsoluteFill>
      <Br c={c} f={f} ruine focus={[0.6, 1.5, 1.6]} cInf={12} acts={[{ who: 'brasseur', at: [0.6, 0, 1.6], h: H, expr: f >= vi ? 'peur' : 'inquiet', seed: 3, gest: f >= vi ? 'tete' : 'ventre', tilt: f >= vi ? 14 : -8, flush: 0.4 }]} />
      <Bam k={pop(f, vi) * 0.9} text="- 23 000 £" x={540} y={1060} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Bonne nouvelle : le Parlement lui rembourse les taxes sur la bière perdue. »
const Bonne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pa = cue(14, 'parlement');
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.55, 4.6], [0, 1.4, 0], 44, 3) }, { at: d, c: cam([0.1, 1.55, 4.2], [0, 1.42, 0], 44, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[
        { who: 'depute', at: [-0.75, 0, 0.3], h: H, expr: 'neutre', seed: 2, gest: 'explique', talk: true, tilt: -6, look: { x: 1, y: 0 } },
        { who: 'brasseur', at: [0.8, 0, 0.3], h: H, expr: f >= pa + 6 ? 'joie' : 'inquiet', seed: 3, gest: 'ventre', tilt: f >= pa + 6 ? 10 : -6, look: { x: -1, y: 0 } },
      ]}>
        <Loi at={[0, 1.75 + Math.sin(f / 12) * 0.02, -0.5]} rot={[0, 0, 0.04]} s={1.1} titre="REMBOURSEMENT DES TAXES" annee="BIÈRE PERDUE" tampon="ACCORDÉ" kt={ease(f, pa, pa + 8)} />
      </St>
      <Card k={pop(f, 2)} text="BONNE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Rembourse: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(14, 'rembourse');
  const c = punch(keys(f, [{ at: 0, c: cam([0.5, 1.5, 3.1], [0.6, 1.45, 0.3], 44, -4) }], 0.003), f, re, 30, 0.005);
  const coins = Array.from({ length: 16 }, (_, i) => {
    const t0 = re + (i % 8) * 2.5;
    const tt = (f - t0) / 30;
    if (tt < 0) return null;
    const y = Math.max(0.03, 3.2 - 4.9 * tt * tt);
    return <Penny key={i} at={[0.6 + Math.sin(i * 2.3) * 0.5, y, 0.6 + Math.cos(i * 1.7) * 0.35]} rot={[y > 0.03 ? tt * 9 + i : Math.PI / 2, i, 0]} r={0.05} />;
  });
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'brasseur', at: [0.6, 0, 0.3], h: H, expr: f >= re ? 'rire' : 'joie', laugh: f >= re, seed: 3, gest: 'leve', tilt: 10 }]}>
        {coins}
      </St>
      <Bam k={pop(f, re + 4) * 0.85} text="+ 7 250 £" x={540} y={1060} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Et la foule ivre qui boit dans la rue ? Une légende : les journaux de l'époque n'en parlent pas. »
const Tampon: React.FC<{ k: number; text: string }> = ({ k, text }) => (k <= 0 ? null : (
  <div style={{ position: 'absolute', left: 540, top: 860, transform: `translate(-50%, -50%) rotate(-12deg) scale(${1 + (1 - Math.min(1, k)) * 1.6})`, opacity: Math.min(1, k * 1.5), border: '14px solid #C8262A', borderRadius: 16, padding: '10px 36px', fontFamily: FONT, fontWeight: 1000, fontSize: 120, color: '#C8262A', whiteSpace: 'nowrap', background: 'rgba(244,238,220,0.35)' }}>{text}</div>
));
const Legende: React.FC<ShotProps> = ({ f, d, cue }) => {
  const le = cue(15, 'légende');
  const c = keys(f, [{ at: 0, c: cam([1.0, 1.6, ST + 3.2], [-5, 1.3, ST - 0.6], 44, 4) }, { at: d, c: cam([0.6, 1.6, ST + 3.0], [-5, 1.32, ST - 0.6], 44, 5), dur: d }], 0.003);
  const C1: V3 = [-2.4, 0, ST - 0.6], C2: V3 = [-4.0, 0, ST + 0.6], C3: V3 = [-5.6, 0, ST - 1.2];
  const f1 = yawTo(C1, c), f2 = yawTo(C2, c);
  const m1 = { x: 50, y: -268 }, m2 = { x: 60, y: -250 };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: 'sepia(0.85) saturate(1.2) contrast(1.05)' }}>
        <Ru c={c} f={f} chute={1} acts={[
          { who: 'ouvrier', at: C1, h: H, face: f1, expr: 'rire', laugh: true, seed: 2, hands: { r: m1, l: { x: -70, y: -170 } }, tilt: 14, flush: 0.8 },
          { who: 'voisine', at: C2, h: H, face: f2, expr: 'rire', laugh: true, seed: 4, hands: { r: m2, l: { x: -70, y: -180 } }, tilt: -10, flush: 0.7 },
          { who: 'ouvrier2', at: C3, h: H, expr: 'grin', seed: 5, gest: 'leve', tilt: 8, flush: 0.8 },
        ]}>
          <VagueBiere f={f} xf={60} H={0.3} niveau={0.3} xs={MUR_X - 3} ecume={false} />
          <Chope at={pt(C1, H, m1, 0.12, f1)} rot={[0.5, 0, 0]} s={1.5} pleine />
          <Chope at={pt(C2, H, m2, 0.12, f2)} rot={[0.4, 0, 0]} s={1.5} pleine />
        </Ru>
      </AbsoluteFill>
      <Tampon k={ease(f, le, le + 6)} text="LA LÉGENDE" />
    </AbsoluteFill>
  );
};
const Journaux: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pa = cue(15, 'parlent');
  const t = ease(f, 0, 12);
  const c = punch(keys(f, [{ at: 0, c: cam([0.05, 1.45, 2.1], [0, 1.42, 0], 40, 3) }], 0.003), f, pa, 30, 0.005);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Journal at={[0, 1.42, 0]} rot={[0, 0, (1 - t) * Math.PI * 4]} s={0.3 + t * 0.95} titre="LONDRES · 1814" date="18 octobre 1814" une="ACCIDENT À LA BRASSERIE" />
      </St>
      <Bam k={pop(f, pa - 2) * 0.85} text="PAS UN MOT" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Les gardiens, eux, font payer les curieux pour visiter les ruines. »
const GARDIEN: V3 = [-9.6, 0.12, 1.25];
const Gardiens: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pa = cue(16, 'payer');
  const c = keys(f, [{ at: 0, c: cam([-6.6, 1.6, ST + 1.0], [-10.2, 1.45, 1.0], 44, -3) }, { at: d, c: cam([-6.9, 1.6, ST + 0.8], [-10.2, 1.47, 1.0], 44, -4), dur: d }], 0.003);
  const face = yawTo(GARDIEN, c);
  const main = { x: 70, y: -180 };
  const palm = pt(GARDIEN, H, main, 0.12, face);
  const n = Math.max(0, Math.min(3, Math.floor((f - pa) / 6) + 1));
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} chute={1} acts={[
        { who: 'gardien', at: GARDIEN, h: H, face, expr: f >= pa ? 'malin' : 'neutre', seed: 3, hands: { r: main, l: { x: -60, y: -220 } }, tilt: 8 },
        { who: 'curieux1', at: [-8.5, 0.12, 2.6], h: H, expr: 'gene', seed: 2, gest: 'ventre', tilt: -8, look: { x: -1, y: 0 } },
      ]}>
        <Gravats at={[-11.5, 0.2, 0.4]} s={1.4} seed={7} />
        <Lanterne at={pt(GARDIEN, H, { x: -60, y: -220 }, 0.12, face)} />
        {Array.from({ length: n }, (_, k) => <Penny key={k} at={[palm[0], palm[1] + 0.02 + k * 0.008, palm[2]]} rot={[Math.PI / 2, 0, 0]} r={0.035} />)}
      </Ru>
      <Bam k={pop(f, pa) * 0.75} text="1 PIÈCE !" x={700} y={1100} rot={6} />
    </AbsoluteFill>
  );
};
const Curieux: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ru = cue(16, 'ruines');
  const c = keys(f, [{ at: 0, c: cam([-5.0, 2.3, ST + 2.6], [-11.0, 1.2, 0.8], 46, 4) }, { at: d, c: cam([-5.4, 2.3, ST + 2.3], [-11.0, 1.22, 0.8], 46, 5), dur: d }], 0.003);
  const q: V3[] = [[-8.4, 0, 2.6], [-7.6, 0, 3.4], [-6.8, 0, 4.2], [-6.0, 0, 5.0]];
  const who = ['curieux1', 'curieux2', 'ouvrier', 'voisine'];
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} chute={1} acts={[
        { who: 'gardien', at: GARDIEN, h: H, expr: 'grin', seed: 3, gest: 'invite', tilt: 10 },
        ...q.map((p, i) => ({ who: who[i], at: p, h: H, expr: (i % 2 ? 'choc' : 'pense') as Act['expr'], seed: i, tilt: i % 2 ? 8 : -8, look: { x: -1, y: 0 } })),
      ]}>
        <Gravats at={[-11.5, 0.2, 0.4]} s={1.4} seed={7} />
        <Pancarte at={[-10.6, 1.1, 1.9]} ry={0.6} text="VISITE DES RUINES" sub="payer le gardien" s={1.2} />
      </Ru>
      <Bam k={pop(f, ru - 4) * 0.7} text="VISITE PAYANTE" x={540} y={1090} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Un acte de Dieu, donc… signalé une heure plus tôt, sur un petit mot. »
const MOT_JUGE: V3 = [0, BANC_Y + 1.06, -1.72];
const Chute1: React.FC<ShotProps> = ({ f, d, cue }) => {
  const di = cue(17, 'dieu');
  const c = kicks(keys(f, [{ at: 0, c: cam([0.05, BANC_Y + 1.75, -1.05], MOT_JUGE, 44, 3) }, { at: d, c: cam([0.05, BANC_Y + 1.7, -1.15], MOT_JUGE, 44, 4), dur: d }], 0.003), f, [{ at: di + 4, amp: 1.5 }]);
  const k = ease(f, di - 1, di + 5);
  return (
    <AbsoluteFill>
      <Tr c={c} f={f} focus={MOT_JUGE} cInf={13}>
        <Mot at={MOT_JUGE} rot={[-Math.PI / 2, 0, 0]} s={1} tampon={k} />
      </Tr>
    </AbsoluteFill>
  );
};
const Chute2: React.FC<ShotProps> = ({ f, d, cue }) => {
  const si = cue(17, 'signalé');
  const hl = ease(f, si + 4, si + 22);
  const c = punch(keys(f, [{ at: 0, c: cam([0.04, BANC_Y + 1.7, -1.24], [0, MOT_JUGE[1], -1.7], 44, -3) }], 0.002), f, si, 40, 0.0025);
  return (
    <AbsoluteFill>
      <Tr c={c} f={f} focus={MOT_JUGE} cInf={14}>
        <Mot at={MOT_JUGE} rot={[-Math.PI / 2, 0, 0]} s={1} hl={hl} tampon={1} />
      </Tr>
      <Heure k={pop(f, si)} h={16} m={30} texte="16 H 30" legende="SIGNALÉ PAR ÉCRIT" />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, huit: Huit, justice: Justice, dieu: Dieu, brasserie: Brass, cuve: CuveShot, pleine: Pleine,
  litres: Litres, cerceaux: Cerceaux, heure1: Heure1, glisse: Glisse, chef: Chef, ecrit: Ecrit, mot: MotShot,
  heure2: Heure2, explose: Explose, vague: VagueBr, mur: MurShot, rue: RueShot, caves: Caves, morts: Morts,
  gouter: Gouter, veillee: Veillee, servante: Servante, jury: Jury, acte: Acte, ballon: BallonShot, vent: Vent,
  mauvaise: Mauvaise, degats: Degats, bonne: Bonne, rembourse: Rembourse, legende: Legende, journaux: Journaux,
  gardiens: Gardiens, curieux: Curieux, chute1: Chute1, chute2: Chute2,
};
