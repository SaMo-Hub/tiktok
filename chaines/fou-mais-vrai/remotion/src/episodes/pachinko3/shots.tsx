import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import type { PostSettings } from '../../lib/post3d';
import { CamSpec } from '../../lib/rig3d';
import { C } from '../../lib/theme';
import { Act, Cast, V3, cam, dist, ease, lin, move, shaken } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { FONT } from '../../ui/fonts';
import { Bam, Card } from '../../ui/overlays';
import type { ShotProps } from '../agloe/shots';
import { Ampoule, handWorld } from '../sieste3/objets';
import { LOOKS } from './cast';
import { DOC, Maquette, MaquetteProps, SHOP_A } from './Maquette';
import { Bacs, Billets, Clous, FauteuilRoulant, Main, Plaque, PluieBilles } from './objets';
import { Rue, WINDOW } from './Rue';
import { COUNTER_Z, MZ, Salle } from './Salle';

// Épisode 6 en 3D : la fenêtre du pachinko (le système des trois boutiques).
// Grammaire : references/grammaire-ricksclips.md ; jeu : references/style-personnages-ricksclips.md.
// Trois décors : la salle (Salle.tsx), la rue de nuit avec le guichet (Rue.tsx, aussi vers 1960),
// le bureau à maquettes (Maquette.tsx : boucle des trois commerces, carte du Japon, document de 2015).

const HALL: PostSettings = { bloom: 1.1, bloomThreshold: 0.7, saturation: 0.35, contrast: 0.15, vignette: 0.75, focusRange: 1.6, bokeh: 4 };
const NIGHT: PostSettings = { bloom: 1.3, bloomThreshold: 0.65, saturation: 0.3, contrast: 0.2, vignette: 0.9, focusRange: 2.2, bokeh: 4 };
const OLD: PostSettings = { bloom: 0.9, bloomThreshold: 0.7, saturation: -0.55, contrast: 0.25, vignette: 1.1, focusRange: 2.2, bokeh: 4, grain: 0.08 };
const DESK: PostSettings = { bloom: 0.9, bloomThreshold: 0.75, saturation: 0.25, contrast: 0.2, vignette: 1, focusRange: 1.2, bokeh: 5 };

const STOOL_Y = 0.05; // marionnette assise sur un tabouret (assise à 0,51 m)
const KENJI: V3 = [0.3, STOOL_Y, 0];
const KHEAD: V3 = [0.3, STOOL_Y + 1.32, 0];
const WALK_Y = 0.12; // trottoir

// ---- scènes
const Hall: React.FC<{ c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; win?: boolean; bacs?: number; crowd?: boolean; children?: React.ReactNode }> = ({ c, f, focus, post, acts = [], win = true, bacs = 6, crowd = true, children }) => (
  <Scene3D cam={c} post={{ ...HALL, focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={0.35}>
    <Salle frame={f} win={win} bacs={bacs} />
    <Cast acts={[...(crowd ? joueurs(f).filter((a) => dist(c.pos, [a.at[0], 1.2, a.at[2]]) > 1.6 && a.at[2] < c.pos[2] + 0.3) : []), ...acts]} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Street: React.FC<{ c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; ancien?: boolean; glow?: number; children?: React.ReactNode }> = ({ c, f, focus, post, acts = [], ancien, glow = 1, children }) => (
  <Scene3D cam={c} post={{ ...(ancien ? OLD : NIGHT), focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={0.2}>
    <Rue frame={f} ancien={ancien} windowGlow={glow} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Board: React.FC<{ c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; m?: Omit<MaquetteProps, 'frame'>; children?: React.ReactNode }> = ({ c, f, focus, post, acts = [], m = {}, children }) => (
  <Scene3D cam={c} post={{ ...DESK, focus: focus ? dist(c.pos, focus) : undefined, ...post }} env={0.25}>
    <Maquette frame={f} {...m} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

// Joueurs assis dans la salle (Kenji occupe la machine droite en z = 0). Ils regardent vers sa machine.
const PLAYERS = ['joueur', 'joueuse', 'salarie', 'papi'];
const joueurs = (f: number): Act[] => MZ.flatMap((z, i) => {
  const out: Act[] = [];
  if (i % 3 !== 1) out.push({ who: PLAYERS[i % 4], at: [-0.3, STOOL_Y, z], h: 1.55, pose: 'assis', expr: Math.abs(z) < 2 ? (i % 2 ? 'choc' : 'joie') : (['blase', 'pense', 'neutre'] as const)[i % 3], seed: i + 3, gest: i % 4 === 0 ? 'clavier' : undefined, tilt: ((i * 5) % 7 - 3) * 5, look: { x: z < 0 ? 10 : -10, y: 0 } });
  if (Math.abs(z) > 0.1 && i % 3 === 0) out.push({ who: PLAYERS[(i + 2) % 4], at: [0.3, STOOL_Y, z], h: 1.55, pose: 'assis', expr: Math.abs(z) < 2 ? 'choc' : 'blase', seed: i + 9, tilt: -8, look: { x: z < 0 ? 10 : -10, y: 0 } });
  return out;
});

const kenji = (expr: Act['expr'], extra: Partial<Act> = {}): Act => ({ who: 'kenji', at: KENJI, h: 1.6, pose: 'assis', expr, seed: 4, ...extra });
const KUP: V3 = [-0.12, 0, 0.02];
const VICTOIRE = { l: { x: -52, y: -420 }, r: { x: 52, y: -420 } };
const yawTo = (c: CamSpec, at: V3) => Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);

// Étiquette de nom
const NameTag: React.FC<{ k: number; name: string; role: string; y?: number }> = ({ k, name, role, y = 170 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 58, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 800, fontSize: 36, color: '#B0322A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// ===== L0 — Accroche : vue depuis l'intérieur de la machine, les billes pleuvent, Kenji triomphe
const OUV_A = cam([1.12, 1.3, 0.03], [-1, 1.24, 0], 58);
const OUV_B = cam([1.12, 1.29, -0.02], [-1, 1.26, 0], 54);
const Inside: React.FC<{ f: number; c: CamSpec; expr: Act['expr']; extra?: Partial<Act> }> = ({ f, c, expr, extra }) => (
  <Hall c={c} f={f} focus={[KUP[0], 1.3, KUP[2]]} post={{ focusRange: 0.6, bokeh: 6 }} acts={[kenji(expr, { at: KUP, pose: 'debout', hands: VICTOIRE, tilt: 8, ...extra })]}>
    <PluieBilles frame={f} box={[[0.84, 0.95, -0.075], [0.89, 1.75, 0.075]]} n={26} speed={0.9} />
    <Clous center={[0.885, 1.3, 0]} ry={-Math.PI / 2} w={0.2} h={0.5} />
  </Hall>
);
const Ouverture: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Inside f={f} c={move(OUV_A, OUV_B, ease(f, 0, d + 20))} expr={f < 8 ? 'choc' : 'grin'} extra={{ feet: f < 8 ? { l: { x: -60, y: -40 }, r: { x: 60, y: -40 } } : undefined }} />
    <NameTag k={pop(f, 8)} name="KENJI" role="joueur de pachinko" />
  </AbsoluteFill>
);

// « des milliers de billes » : grue qui monte le long des bacs empilés
const BacsShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.25, 0.5, 2.4], [0.1, 0.5, 0.5], 40), cam([-0.35, 1.55, 2.9], [0.15, 0.95, 0.2], 46), ease(f, 0, d));
  return <Hall c={c} f={f} crowd={false} focus={[0, 0.8, 0.5]} post={{ focusRange: 2 }} bacs={6 + Math.floor(ease(f, 0, d * 0.7) * 4)} acts={[kenji('rire', { laugh: true, gest: 'ventre', tilt: 12 })]} />;
};

// « mais la salle n'a pas le droit… » : l'employée fait non du doigt, Kenji au premier plan
const Non: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(0, 'seul');
  const c = move(cam([-0.05, 1.5, -2.9], [0.12, 1.25, 0], 42), cam([-0.05, 1.48, -2.6], [0.12, 1.25, 0], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Hall c={c} f={f} focus={[0.1, 1.3, -0.5]} post={{ focusRange: 2 }} acts={[
        kenji(f < 10 ? 'grin' : 'choc', { hands: f < 10 ? VICTOIRE : { l: { x: -40, y: -300 }, r: { x: 40, y: -300 } }, tilt: -6 }),
        { who: 'employee', at: [-0.12, 0, -1.0], h: 1.55, expr: f < at ? 'malin' : 'blase', seed: 6, gest: 'doigt', tilt: f < at ? -12 : 10, look: { x: 10, y: 0 } },
      ]} />
      <Bam k={pop(f, at)} text="0 ¥" x={720} y={520} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L1 — « Au Japon, les jeux d'argent sont interdits » : un agent sous les néons
const AGENT: V3 = [1.85, WALK_Y, -1.1];
const Japon: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(1, 'interdits');
  const c = move(cam([0.2, 1.1, 3.4], [1.7, 1.55, -1.6], 42), cam([0.6, 1.25, 2.4], [1.75, 1.45, -1.3], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Street c={c} f={f} focus={AGENT} acts={[{ who: 'agent', at: AGENT, h: 1.62, expr: f < at ? 'blase' : 'colere', seed: 2, gest: 'doigt', tilt: f < at ? 6 : -10 }]} />
      <Card k={pop(f, at - 2)} text="JEUX D’ARGENT" sub="interdits au Japon" y={230} />
    </AbsoluteFill>
  );
};

// « sauf quelques paris tenus par l'État » : de l'affiche des courses au kiosque de loterie
const Sauf: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c0 = cam([0.0, 1.55, 2.6], [3.18, 1.6, 0.6], 38);
  const c1 = cam([0.1, 1.6, 0.6], [2.4, 1.8, -3], 40);
  const c = move(c0, c1, ease(f, cue(1, 'loterie') - 12, cue(1, 'loterie')));
  return (
    <Street c={c} f={f} focus={[2.3, 1.7, -1]} post={{ focusRange: 4 }} acts={[{ who: 'agent', at: [1.7, WALK_Y, -2.0], h: 1.62, expr: 'malin', seed: 2, gest: 'montreD', tilt: 12, look: { x: 12, y: 0 } }]} />
  );
};

// ===== L2 — « Le pachinko, lui, n'est officiellement pas un jeu d'argent » : la salle entière
const Divertissement: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.05, 3.0, 4.9], [0, 0.9, -3], 50), cam([0.05, 2.7, 4.3], [0, 1.0, -3], 48), ease(f, 0, d));
  return <Hall c={c} f={f} focus={[0, 1, 0]} post={{ focusRange: 6 }} acts={[kenji('joie', { gest: 'bras', tilt: 10 })]} />;
};

// « C'est un simple divertissement. » : clin d'œil de Kenji
const Clin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(2, 'divertissement');
  const c = move(cam([-0.25, 1.42, 1.25], [0.3, 1.32, 0], 40), cam([-0.2, 1.4, 1.0], [0.3, 1.34, 0], 38), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Hall c={c} f={f} focus={KHEAD} post={{ focusRange: 0.8 }} acts={[kenji(f < 8 ? 'malin' : 'clin', { gest: 'doigt', tilt: -12, look: { x: -8, y: 0 } })]} />
      <Card k={pop(f, at - 2)} text="DIVERTISSEMENT" sub="officiellement" y={230} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Alors Kenji apporte ses billes au comptoir… » : il traverse l'allée, bacs dans les bras
const Comptoir: React.FC<ShotProps> = ({ f, d }) => {
  const p: V3 = [0, 0, -1.6 - lin(f, 0, d) * 2.4];
  const c = move(cam([0.55, 1.5, -5.6], [0, 1.1, -2.2], 44), cam([0.5, 1.45, -5.8], [0, 1.1, -3.4], 44), ease(f, 0, d));
  const yaw = yawTo(c, p);
  const box = handWorld(p, 1.6, yaw, { x: 0, y: -175 }, 0.2);
  return (
    <Hall c={c} f={f} focus={[p[0], 1.1, p[2]]} post={{ focusRange: 2.5 }} bacs={0} acts={[{ who: 'kenji', at: p, h: 1.6, expr: 'joie', walk: true, seed: 4, hands: { l: { x: -62, y: -200 }, r: { x: 62, y: -200 } }, tilt: 6 }]}>
      <Bacs at={[box[0], box[1] - 0.32, box[2]]} n={2} ry={yaw} />
    </Hall>
  );
};

// « et on lui donne un petit lot sous plastique » : l'employée tend la plaque par-dessus le comptoir
const EMP: V3 = [0.25, 0, COUNTER_Z - 0.45];
const KC: V3 = [-0.2, 0, COUNTER_Z + 0.55];
const Lot: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.15, 1.45, -5.55], [0.25, 1.22, -7.05], 44), cam([-0.1, 1.42, -5.8], [0.25, 1.22, -7.05], 42), ease(f, 0, d));
  const hand = { x: -30, y: -300 };
  const pl = handWorld(EMP, 1.55, yawTo(c, EMP), hand, 0.28);
  return (
    <Hall c={c} f={f} focus={EMP} post={{ focusRange: 1.6 }} crowd={false} acts={[
      { who: 'employee', at: EMP, h: 1.55, expr: f < d / 2 ? 'joie' : 'clin', seed: 6, hands: { l: hand, r: { x: 50, y: -170 } }, tilt: 10, talk: f < d / 2 },
    ]}>
      <Plaque at={pl} rot={[0, yawTo(c, pl), 0.2]} s={1.6} shine={0.5} />
    </Hall>
  );
};

// « une minuscule plaque d'or » : macro sur la plaque, dans la main de Kenji
const PL: V3 = [0.05, 1.22, -5.75];
const PlaqueShot: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.3, 1.3, -5.38], PL, 34), cam([0.22, 1.27, -5.5], PL, 30), ease(f, 0, d));
  return (
    <Hall c={c} f={f} focus={PL} post={{ focusRange: 0.15, bokeh: 7, bloom: 0.35, bloomThreshold: 0.92 }} crowd={false} acts={[{ who: 'kenji', at: [-0.15, 0, -6.15], h: 1.6, expr: 'choc', seed: 4, gest: 'leve', tilt: 4 }]}>
      <Plaque at={PL} rot={[0, yawTo(c, PL) + Math.sin(f / 9) * 0.2, 0.15]} s={1.3} shine={0.15 + 0.15 * Math.sin(f / 4)} />
    </Hall>
  );
};

// ===== L4 — « Pas un seul billet. La loi est respectée. » : Kenji, perplexe, l'employée complice
const Legal: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(4, 'loi');
  const c = move(cam([0.55, 1.5, -4.45], [-0.15, 1.3, -5.95], 40), cam([0.5, 1.48, -4.7], [-0.15, 1.3, -5.95], 38), ease(f, 0, d));
  const p: V3 = [-0.15, 0, -5.95];
  const hand = { x: 60, y: -360 };
  const pl = handWorld(p, 1.6, yawTo(c, p), hand, 0.08);
  return (
    <AbsoluteFill>
      <Hall c={c} f={f} focus={[p[0], 1.3, p[2]]} post={{ focusRange: 1.2 }} crowd={false} acts={[
        { who: 'kenji', at: p, h: 1.6, expr: f < at ? 'inquiet' : 'blase', seed: 4, hands: { l: { x: -50, y: -170 }, r: hand }, tilt: f < at ? 16 : -8, look: { x: 8, y: -10 } },
        { who: 'employee', at: [0.55, 0, COUNTER_Z - 0.45], h: 1.55, expr: f < at ? 'malin' : 'clin', seed: 6, gest: 'hanches', tilt: -10 },
      ]}>
        <Plaque at={pl} rot={[0, yawTo(c, pl), 0]} s={1.4} />
      </Hall>
      <Card k={pop(f, at - 2)} text="100 % LÉGAL" y={230} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Puis Kenji sort… » : la rue de nuit, les néons
const Sortie: React.FC<ShotProps> = ({ f, d }) => {
  const p: V3 = [-2.55, WALK_Y, 0.4 - lin(f, 0, d) * 1.4];
  const c = move(cam([-0.4, 1.7, 3.6], [-2.4, 1.6, -1.2], 46), cam([-0.6, 1.6, 2.8], [-2.5, 1.5, -1.6], 44), ease(f, 0, d));
  return <Street c={c} f={f} focus={p} acts={[{ who: 'kenji', at: p, h: 1.6, expr: 'joie', walk: true, seed: 4, hands: { l: { x: -50, y: -170 }, r: { x: 60, y: -260 } } }]} />;
};

// « tourne au coin de la rue… » : la petite fenêtre éclairée au premier plan, Kenji arrive
const Coin: React.FC<ShotProps> = ({ f, d }) => {
  const p: V3 = [-2.55, WALK_Y, -4.3 - lin(f, 0, d) * 1.4];
  const c = move(cam([-1.85, 1.3, -7.7], [-2.6, 1.2, -5.0], 40), cam([-1.75, 1.28, -7.5], [-2.6, 1.2, -5.2], 40), ease(f, 0, d));
  return <Street c={c} f={f} focus={p} post={{ focusRange: 1.8 }} acts={[{ who: 'kenji', at: p, h: 1.6, expr: 'malin', walk: true, seed: 4, tilt: 10, look: { x: -10, y: 0 }, hands: { l: { x: -50, y: -170 }, r: { x: 50, y: -170 } } }]} />;
};

// « et frappe à une petite fenêtre » : TOC TOC
const KW: V3 = [-2.4, WALK_Y, -6.05];
const Toc: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(5, 'frappe');
  const knock = Math.abs(Math.sin(((f - at) / 4) * Math.PI)) * 22;
  const c = move(cam([-1.45, 1.35, -7.7], [-2.65, 1.2, -6.15], 42), cam([-1.55, 1.33, -7.5], [-2.65, 1.2, -6.15], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Street c={c} f={f} focus={KW} post={{ focusRange: 1.4, bloom: 0.5, bloomThreshold: 0.85 }} acts={[{ who: 'kenji', at: KW, h: 1.6, expr: f < at ? 'malin' : 'neutre', seed: 4, hands: { l: { x: -150 - (f >= at && f < at + 24 ? knock : 0), y: -270 }, r: { x: 50, y: -170 } }, tilt: 10, look: { x: -12, y: 0 } }]} />
      <Bam k={pop(f, at + 2)} text="TOC TOC" x={560} y={520} rot={-10} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Une main sort du guichet, prend la plaque d'or… » : macro sur la fenêtre
const SHELF: V3 = [WINDOW[0] + 0.15, 1.0, WINDOW[2] + 0.06];
const MainShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const sortie = cue(6, 'main');
  const prend = cue(6, 'prend');
  const out = f < prend + 6 ? ease(f, sortie - 4, prend) * 0.62 : 0.62 * (1 - ease(f, prend + 6, d));
  const base: V3 = [WINDOW[0] - 0.12, 1.06, SHELF[2]];
  const tip: V3 = [base[0] + (0.05 + out * 0.3) - 0.03, base[1], base[2]];
  const held = f >= prend + 6;
  const c = move(cam([-2.15, 1.3, -5.6], [WINDOW[0] + 0.08, 1.07, WINDOW[2]], 42), cam([-2.25, 1.28, -5.7], [WINDOW[0] + 0.08, 1.06, WINDOW[2]], 40), ease(f, 0, d));
  return (
    <Street c={c} f={f} focus={SHELF} post={{ focusRange: 0.4, bloom: 0.5, bloomThreshold: 0.85 }}>
      <Main at={base} dir={[1, 0, 0]} out={out} sleeve="#B89A6A" />
      <Plaque at={held ? [tip[0] + 0.02, tip[1] - 0.04, tip[2]] : [SHELF[0], SHELF[1] + 0.004, SHELF[2]]} rot={held ? [0, Math.PI / 2, 0.3] : [-Math.PI / 2, 0, 0.4]} s={1.4} shine={0.4} />
    </Street>
  );
};

// « et lui rend des billets » : la main ressort avec une liasse
const Rend: React.FC<ShotProps> = ({ f, d }) => {
  const out = ease(f, 0, 12) * 0.62;
  const base: V3 = [WINDOW[0] - 0.12, 1.08, SHELF[2]];
  const tip: V3 = [base[0] + 0.02 + out * 0.3, base[1], base[2]];
  const c = move(cam([-2.15, 1.3, -5.9], [WINDOW[0] + 0.1, 1.08, WINDOW[2]], 34), cam([-2.2, 1.28, -5.95], [WINDOW[0] + 0.1, 1.08, WINDOW[2]], 32), ease(f, 0, d));
  return (
    <Street c={c} f={f} focus={tip} post={{ focusRange: 0.4, bloom: 0.5, bloomThreshold: 0.85 }}>
      <Main at={base} dir={[1, 0, 0]} out={out} sleeve="#B89A6A" />
      <Billets at={[tip[0] + 0.04, tip[1] + 0.02, tip[2]]} rot={[0, Math.PI / 2 - 0.5, 0.2]} s={1.1} n={4} spread={0.3 + ease(f, 4, 16) * 0.7} />
    </Street>
  );
};

// ===== L7 — « Ce guichet appartient à une autre entreprise » : la grue monte, deux bâtiments séparés
const Separe: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(7, 'autre');
  const c = move(cam([1.2, 1.8, -2.4], [-3.0, 1.3, -5.2], 46), cam([2.0, 6.8, 2.2], [-3.2, 0.6, -4.6], 50), ease(f, 0, d));
  const hand = { x: 88, y: -425 };
  const b = handWorld(KW, 1.6, yawTo(c, KW), hand, 0.08);
  return (
    <AbsoluteFill>
      <Street c={c} f={f} focus={[-3, 1.2, -4]} post={{ focusRange: 8 }} acts={[{ who: 'kenji', at: KW, h: 1.6, expr: 'grin', seed: 4, hands: { l: { x: -64, y: -150 }, r: hand }, tilt: -8 }]}>
        <Billets at={b} rot={[0, yawTo(c, b), 0]} s={1.6} n={4} />
      </Street>
      <Card k={pop(f, at - 2)} text="AUTRE ENTREPRISE" y={230} rot={-3} />
    </AbsoluteFill>
  );
};

// « Officiellement, il n'a aucun lien avec la salle. » : l'employée, à la porte, regarde ailleurs en sifflotant
const Officiel: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.9, 1.5, 1.9], [-2.4, 1.25, -4.0], 42), cam([-1.0, 1.48, 1.5], [-2.4, 1.25, -4.0], 40), ease(f, 0, d));
  const empP: V3 = [-2.3, WALK_Y, -2.0];
  const hand = { x: 88, y: -425 };
  const b = handWorld(KW, 1.6, yawTo(c, KW), hand, 0.08);
  return (
    <Street c={c} f={f} focus={empP} post={{ focusRange: 1.4 }} acts={[
      { who: 'employee', at: empP, h: 1.55, expr: f < d * 0.5 ? 'blase' : 'gene', seed: 6, gest: 'hanches', tilt: 18, look: { x: 12, y: -14 }, talk: true, flush: f < d * 0.5 ? 0 : 0.5 },
      { who: 'kenji', at: KW, h: 1.6, expr: 'joie', seed: 4, hands: { l: { x: -64, y: -150 }, r: hand }, tilt: -10 },
    ]}>
      <Billets at={b} rot={[0, yawTo(c, b), 0]} s={1.6} n={4} />
    </Street>
  );
};

// ===== L8 — La boucle, en maquette : guichet → grossiste → salle
const A_G = SHOP_A.guichet;
const A_W = SHOP_A.grossiste;
const A_S = SHOP_A.salle - Math.PI * 2;
const Grossiste: React.FC<ShotProps> = ({ f, d, cue }) => {
  const t = ease(f, 4, cue(6 + 2, 'grossiste') + 6);
  const c = move(cam([-1.2, 2.3, 3.4], [-0.45, 0.95, 0.2], 42), cam([1.2, 2.3, 3.4], [0.45, 0.95, 0.2], 42), ease(f, 0, d));
  return <Board c={c} f={f} focus={[0, 0.85, -0.3]} post={{ focusRange: 1.8 }} m={{ token: A_G + (A_W - A_G) * t, glow: 0.2 }} />;
};
const Retour: React.FC<ShotProps> = ({ f, d }) => {
  const t = ease(f, 0, d - 4);
  const c = move(cam([1.5, 2.2, 3.2], [0.45, 0.95, 0.2], 42), cam([0.0, 2.3, 3.0], [0, 1.0, -0.6], 44), ease(f, 0, d));
  return <Board c={c} f={f} focus={[0, 0.88, 0.5]} post={{ focusRange: 1.6 }} m={{ token: A_W + (A_S - A_W) * t, glow: 0.3 }} />;
};
// « Et la boucle recommence. » : vue du dessus, la plaque tourne de plus en plus vite
const Boucle: React.FC<ShotProps> = ({ f, d }) => {
  const t = (f / 30) ** 1.6;
  const c = move(cam([0, 2.8, 0.9], [0, 0.8, 0], 68, 0), cam([0, 2.85, 0.85], [0, 0.8, 0], 70, 25), ease(f, 0, d));
  return <Board c={c} f={f} post={{ focusRange: 4, bokeh: 1 }} m={{ token: SHOP_A.salle - t * 4.5, glow: 1, spin: -f / 12 }} />;
};

// ===== L9 — « Trois commerces séparés… » : les trois maquettes sautent l'une après l'autre
const bump = (f: number, at: number) => (f < at ? 0 : Math.max(0, Math.sin(((f - at) / 10) * Math.PI)) * (f - at < 10 ? 1 : 0));
const Trois: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = 0.35 - ease(f, 0, d) * 0.7;
  const c = cam([Math.sin(a) * 4.7, 2.1, Math.cos(a) * 4.7], [0, 1.0, 0], 44);
  const s0 = cue(9, 'Trois'), s1 = cue(9, 'commerces'), s2 = cue(9, 'séparés');
  return <Board c={c} f={f} focus={[0, 0.9, 0]} post={{ focusRange: 2 }} m={{ shops: [1 + bump(f, s0) * 0.35, 1 + bump(f, s1) * 0.35, 1 + bump(f, s2) * 0.35], glow: 0.3, spin: -f / 40 }} />;
};
const Systeme: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(9, 'système');
  const c = move(cam([0, 2.6, 3.9], [0, 0.95, 0.1], 46), cam([0, 3.0, 4.8], [0, 0.9, 0.1], 48), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Board c={c} f={f} post={{ focusRange: 3 }} m={{ token: SHOP_A.salle - f / 12, glow: 0.8, spin: -f / 20 }} />
      <Card k={pop(f, at - 2)} text="3 BOUTIQUES" sub="le système des trois boutiques" y={230} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Et le plus fou, c'est qui l'a inventé. » : Kenji, sous le lampadaire, réfléchit
const KL: V3 = [2.25, WALK_Y, -1.0];
const Fou: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.7, 1.55, 1.4], [2.25, 1.35, -1.0], 40), cam([1.1, 1.5, 0.6], [2.25, 1.4, -1.0], 38), ease(f, 0, d));
  return <Street c={c} f={f} focus={[KL[0], 1.35, KL[2]]} post={{ vignette: 1.3, focusRange: 1 }} acts={[{ who: 'kenji', at: KL, h: 1.6, expr: f < d * 0.4 ? 'pense' : 'inquiet', seed: 4, gest: 'menton', tilt: 16, look: { x: 8, y: -12 } }]} />;
};

// ===== L11 — Osaka, après-guerre : des yakuzas rachètent les lots à la sortie
const PAPI: V3 = [-2.45, WALK_Y, 0.5];
const YAK: V3 = [-2.0, WALK_Y, -0.35];
const YAK2: V3 = [-1.75, WALK_Y, 1.05];
const Yakuzas: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.6, 1.5, 3.4], [-2.1, 1.2, 0.1], 44), cam([0.3, 1.45, 2.9], [-2.1, 1.2, 0.1], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Street c={c} f={f} ancien focus={[-2.1, 1.2, 0.3]} post={{ focusRange: 2 }} acts={[
        { who: 'papi', at: PAPI, h: 1.5, expr: 'inquiet', seed: 1, gest: 'lit', tilt: -10 },
        { who: 'yakuza', at: YAK, h: 1.62, expr: 'malin', seed: 7, gest: 'invite', tilt: 14 },
        { who: 'yakuza2', at: YAK2, h: 1.66, expr: 'sournois', seed: 8, gest: 'hanches', tilt: -8 },
      ]} />
      <Card k={pop(f, 4)} text="OSAKA" sub="après la guerre" y={230} rot={2} />
    </AbsoluteFill>
  );
};
// « le rachat des lots des joueurs » : gros plan, le yakuza tend des billets et prend le lot
const Rachat: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-1.0, 1.45, 1.3], [-2.0, 1.32, -0.35], 40), cam([-1.15, 1.43, 1.0], [-2.0, 1.32, -0.35], 38), ease(f, 0, d));
  const hand = { x: -120, y: -260 };
  const b = handWorld(YAK, 1.62, yawTo(c, YAK), hand, 0.1);
  return (
    <Street c={c} f={f} ancien focus={[YAK[0], 1.3, YAK[2]]} post={{ focusRange: 1 }} acts={[
      { who: 'yakuza', at: YAK, h: 1.62, expr: f < d / 2 ? 'sournois' : 'clin', seed: 7, hands: { l: hand, r: { x: 60, y: -170 } }, tilt: -14 },
      { who: 'papi', at: PAPI, h: 1.5, expr: 'gene', seed: 1, gest: 'lit', tilt: 12, flush: 0.6 },
    ]}>
      <Billets at={b} rot={[0, yawTo(c, b), 0.3]} s={1.5} n={2} />
    </Street>
  );
};

// ===== L12 — « en 1961, à Osaka, un ancien policier imagine une parade »
const MIZ_A: V3 = [-1.4, WALK_Y, -3.2];
const MIZ_B: V3 = [-1.4, WALK_Y, -1.6];
const Mizushima: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tag = cue(12, 'ancien');
  const p: V3 = [MIZ_A[0], WALK_Y, MIZ_A[2] + (MIZ_B[2] - MIZ_A[2]) * ease(f, 0, d)];
  const c = move(cam([-0.6, 1.5, 0.9], [-1.4, 1.3, -2.6], 42), cam([-0.7, 1.48, 1.2], [-1.4, 1.32, -1.8], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Street c={c} f={f} ancien focus={[p[0], 1.3, p[2]]} post={{ focusRange: 1.5 }} acts={[
        { who: 'mizushima', at: p, h: 1.62, expr: f < tag ? 'neutre' : 'malin', walk: f < d - 6, seed: 3, hands: { l: { x: -50, y: -170 }, r: { x: 50, y: -170 } }, tilt: 6 },
        { who: 'yakuza', at: [-2.4, WALK_Y, -4.6], h: 1.62, expr: 'sournois', seed: 7, gest: 'hanches', tilt: 10 },
      ]} />
      {f < tag ? <Card k={pop(f, 4)} text="OSAKA · 1961" y={230} rot={-3} /> : <NameTag k={pop(f, tag)} name="M. MIZUSHIMA" role="ancien policier" y={210} />}
    </AbsoluteFill>
  );
};
const Parade: React.FC<ShotProps> = ({ f, d, cue }) => {
  const idee = cue(12, 'parade');
  const c = move(cam([-0.95, 1.6, 0.15], [-1.4, 1.6, -1.6], 42), cam([-0.95, 1.62, -0.1], [-1.4, 1.65, -1.6], 40), ease(f, 0, d));
  const on = f >= idee;
  return (
    <Street c={c} f={f} ancien focus={[MIZ_B[0], 1.4, MIZ_B[2]]} post={{ focusRange: 0.8 }} acts={[
      { who: 'mizushima', at: MIZ_B, h: 1.62, expr: on ? 'grin' : 'pense', seed: 3, gest: on ? 'doigt' : 'menton', tilt: on ? -6 : 14, look: { x: 6, y: -12 } },
    ]}>
      {on && <Ampoule at={[MIZ_B[0] + 0.05, MIZ_B[1] + 1.88, MIZ_B[2] + 0.05]} on={1.4} s={1.8} />}
      {on && <pointLight position={[MIZ_B[0], MIZ_B[1] + 1.95, MIZ_B[2] + 0.3]} intensity={3} distance={2.5} decay={2} color="#ffd070" />}
    </Street>
  );
};

// « confier le rachat à une association de veuves et de personnes handicapées » : au guichet
const VEUVE: V3 = [-2.45, WALK_Y, -6.95];
const ASSO: V3 = [-2.35, WALK_Y + 0.02, -5.55];
const Veuves: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(12, 'association');
  const c = move(cam([0.0, 1.55, -3.2], [-2.3, 1.0, -6.2], 42), cam([-0.15, 1.52, -3.5], [-2.3, 1.0, -6.2], 40), ease(f, 0, d));
  const yawA = yawTo(c, ASSO);
  return (
    <AbsoluteFill>
      <Street c={c} f={f} ancien focus={[-2.4, 1.1, -6.2]} post={{ focusRange: 1.6 }} acts={[
        { who: 'veuve', at: VEUVE, h: 1.48, expr: f < at ? 'neutre' : 'joie', seed: 5, gest: 'invite', tilt: 8 },
        { who: 'associe', at: ASSO, h: 1.6, expr: f < at ? 'malin' : 'joie', seed: 2, pose: 'assis', face: yawA, hands: { l: { x: -64, y: -150 }, r: { x: 92, y: -350 } }, tilt: -8 },
      ]}>
        <FauteuilRoulant at={[ASSO[0], WALK_Y, ASSO[2]]} ry={yawA} />
      </Street>
      <Card k={pop(f, at - 2)} text="L’ASSOCIATION" sub="veuves et personnes handicapées" y={230} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Les yakuzas perdent leur commerce… » : furieux devant le guichet
const Rates: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.3, 0.85, -2.9], [-1.9, 1.3, -6.0], 44), cam([0.15, 0.9, -3.2], [-1.9, 1.3, -6.0], 42), ease(f, 0, d));
  return (
    <Street c={c} f={f} ancien focus={[-1.9, 1.2, -5.4]} post={{ focusRange: 1.8 }} acts={[
      { who: 'yakuza', at: [-1.7, WALK_Y, -5.3], h: 1.62, expr: 'colere', seed: 7, gest: 'tete', tilt: -14, flush: 1 },
      { who: 'yakuza2', at: [-1.15, WALK_Y, -5.9], h: 1.66, expr: 'colere', seed: 8, gest: 'hanches', tilt: 12, flush: 0.8 },
      { who: 'veuve', at: VEUVE, h: 1.48, expr: 'malin', seed: 5, gest: 'hanches', tilt: -10 },
    ]} />
  );
};

// « et la méthode d'Osaka s'étend à tout le Japon » : la carte, les guichets s'allument depuis Osaka
const Carte: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.3, 2.3, -2.3], [0.05, 0.8, -4.05], 44), cam([0.2, 2.6, -2.0], [0.0, 0.8, -4.1], 46), ease(f, 0, d));
  return <Board c={c} f={f} post={{ focusRange: 3, bokeh: 2 }} m={{ spread: lin(f, 6, d - 6) }} />;
};

// ===== L14 — 2015 : la réponse écrite du gouvernement, et le tampon
const Doc: React.FC<ShotProps> = ({ f, d, cue }) => {
  const noir = cue(14, 'noir');
  const c = move(cam([DOC[0] + 0.05, 1.6, DOC[2] + 0.55], [DOC[0], DOC[1], DOC[2] + 0.04], 42), cam([DOC[0] + 0.03, 1.4, DOC[2] + 0.42], [DOC[0], DOC[1], DOC[2] + 0.06], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Board c={shaken(c, f, noir, 0.02, 10)} f={f} focus={DOC} post={{ focusRange: 0.6, bloom: 0.35, bloomThreshold: 0.92 }} m={{ stamp: ease(f, noir - 10, noir) }} />
      <Card k={pop(f, 4)} text="2015" sub="réponse écrite du gouvernement" y={230} rot={-3} />
    </AbsoluteFill>
  );
};
const FONC: V3 = [DOC[0] - 0.15, 0, DOC[2] - 0.8];
const Fonctionnaire: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(14, "n'est");
  const c = move(cam([DOC[0] + 0.5, 1.45, DOC[2] + 1.7], [FONC[0], 1.25, FONC[2]], 42), cam([DOC[0] + 0.4, 1.45, DOC[2] + 1.45], [FONC[0], 1.28, FONC[2]], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Board c={c} f={f} focus={[FONC[0], 1.3, FONC[2]]} post={{ focusRange: 1.2, bloom: 0.35, bloomThreshold: 0.92 }} m={{ stamp: 1 }} acts={[
        { who: 'fonctionnaire', at: FONC, h: 1.62, expr: f < at ? 'neutre' : 'malin', seed: 2, gest: 'explique', talk: f < at, tilt: f < at ? 4 : -12 },
      ]} />
      <Card k={pop(f, at - 2)} text="PAS ILLÉGAL" sub="« en soi »" y={230} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L15 — 2014 : la police « ne savait pas »
const AG2: V3 = [-1.2, WALK_Y, -5.4];
const KW2: V3 = [-2.45, WALK_Y, -6.1];
const Presse: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.6, 1.9, -0.8], [-1.9, 1.2, -5.6], 44), cam([0.2, 1.7, -1.8], [-1.9, 1.2, -5.6], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Street c={c} f={f} focus={AG2} post={{ focusRange: 2.5 }} acts={[
        { who: 'agent', at: AG2, h: 1.62, expr: 'blase', seed: 2, gest: 'hanches', tilt: 12, look: { x: 12, y: -12 } },
        { who: 'kenji', at: KW2, h: 1.6, expr: 'joie', seed: 4, gest: 'leve', tilt: -8 },
      ]} />
      <Card k={pop(f, 4)} text="2014" sub="selon la presse japonaise" y={230} rot={3} />
    </AbsoluteFill>
  );
};
const Siffle: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.2, 1.45, -3.3], [-1.6, 1.35, -5.6], 40), cam([-0.3, 1.45, -3.55], [-1.6, 1.37, -5.6], 38), ease(f, 0, d));
  const hand = { x: 88, y: -425 };
  const b = handWorld(KW2, 1.6, yawTo(c, KW2), hand, 0.08);
  return (
    <Street c={c} f={f} focus={[AG2[0], 1.35, AG2[2]]} post={{ focusRange: 0.9 }} acts={[
      { who: 'agent', at: AG2, h: 1.62, expr: 'blase', seed: 2, gest: 'hanches', tilt: 18, look: { x: 14, y: -16 }, talk: true },
      { who: 'kenji', at: KW2, h: 1.6, expr: 'grin', seed: 4, hands: { l: { x: -64, y: -150 }, r: hand }, tilt: -8 },
    ]}>
      <Billets at={b} rot={[0, yawTo(c, b), 0]} s={1.6} n={4} />
    </Street>
  );
};
// « ne rien savoir de ces échanges » : l'agent hausse les épaules, rouge
const Rien: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([AG2[0] + 0.65, 1.42, AG2[2] + 1.1], [AG2[0], 1.36, AG2[2]], 38), cam([AG2[0] + 0.55, 1.42, AG2[2] + 0.85], [AG2[0], 1.38, AG2[2]], 36), ease(f, 0, d));
  return (
    <Street c={c} f={f} focus={[AG2[0], 1.35, AG2[2]]} post={{ focusRange: 0.6 }} acts={[
      { who: 'agent', at: AG2, h: 1.62, expr: f < 8 ? 'choc' : 'grimace', seed: 2, hands: { l: { x: -118, y: -255 }, r: { x: 118, y: -255 } }, tilt: -14, flush: 0.8 },
    ]} />
  );
};

// ===== L16 — « Alors si un jour… une petite fenêtre » : la rue vide, la caméra s'approche de la fenêtre
const Fenetre: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pachi = cue(16, 'pachinko');
  const c0 = cam([0.6, 2.4, 1.0], [-2.8, 1.4, -6.2], 44);
  const c1 = cam([-1.7, 1.25, -5.5], [WINDOW[0], WINDOW[1], WINDOW[2]], 40);
  const c2 = cam([0.8, 2.6, 0.5], [-3.0, 2.6, -5.2], 48);
  const t1 = ease(f, 0, pachi - 6);
  const c = f < pachi - 6 ? move(c0, c1, t1) : move(c1, c2, ease(f, pachi - 6, d));
  return <Street c={c} f={f} focus={WINDOW} post={{ focusRange: 3, bloom: 0.7 }} glow={1 + 0.3 * Math.sin(f / 7)} />;
};

// « …tu sais où va Kenji. » : retour au cadrage de l'accroche (boucle)
const Fin: React.FC<ShotProps> = ({ f, d }) => <Inside f={f} c={move(cam([1.12, 1.31, 0.05], [-1, 1.22, 0], 60), OUV_A, ease(f, 0, d))} expr="clin" />;

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  ouverture: Ouverture, bacs: BacsShot, non: Non, japon: Japon, sauf: Sauf, divertissement: Divertissement, clin: Clin,
  comptoir: Comptoir, lot: Lot, plaque: PlaqueShot, legal: Legal, sortie: Sortie, coin: Coin, toc: Toc, main: MainShot, rend: Rend,
  separe: Separe, officiel: Officiel, grossiste: Grossiste, retour: Retour, boucle: Boucle, trois: Trois, systeme: Systeme,
  fou: Fou, yakuzas: Yakuzas, rachat: Rachat, mizushima: Mizushima, parade: Parade, veuves: Veuves, rates: Rates, carte: Carte,
  doc: Doc, fonctionnaire: Fonctionnaire, presse: Presse, siffle: Siffle, rien: Rien, fenetre: Fenetre, fin: Fin,
};
