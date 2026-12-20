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
import { Journal } from '../cloche3/objets';
import { handWorld } from '../sieste3/objets';
import { LOOKS } from './cast';
import { BANC_Y, BUREAU_Y, BUREAU_Z, CAISSE, CLIENT, COMPTOIR_Y, DepProps, Depanneur, Salle, SalleProps, Studio, TERM, Village } from './Decors';
import { Big, Carton, ChampTickets, Cheque, De, Feuille, Pile, Ruban, Stylo, Ticket } from './objets';

// Épisode 10 en 3D : les vendeurs de loterie de l'Ontario (Bob Edmonds, 2001 ; Jeffrey Rosenthal, 2006).
// Grammaire : references/grammaire-ricksclips.md ; jeu : references/style-personnages-ricksclips.md.
// Décors (Decors.tsx) : le dépanneur (2001, le soir, aujourd'hui), le village, une salle en cinq versions
// (bureau, tribunal, rédaction, bureau du statisticien, salon), le studio des graphiques.

const MAG: PostSettings = { bloom: 0.4, bloomThreshold: 0.88, saturation: 0.2, contrast: 0.12, vignette: 0.8 };
const SOIR: PostSettings = { bloom: 0.8, bloomThreshold: 0.78, saturation: 0.22, contrast: 0.16, vignette: 1.0 };
const EXT: PostSettings = { bloom: 0.35, bloomThreshold: 0.9, saturation: 0.18, contrast: 0.1, vignette: 0.6 };
const SAL: PostSettings = { bloom: 0.4, bloomThreshold: 0.88, saturation: 0.16, contrast: 0.12, vignette: 0.85 };
const STU: PostSettings = { bloom: 0.8, bloomThreshold: 0.78, saturation: 0.25, contrast: 0.16, vignette: 0.9 };

type SceneP = { c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; children?: React.ReactNode; range?: number };
const Dp: React.FC<SceneP & { k?: Omit<DepProps, 'frame'> }> = ({ c, f, focus, post, acts = [], k = {}, children, range = 1.6 }) => (
  <Scene3D cam={c} post={{ ...(k.nuit ? SOIR : MAG), focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 4, ...post }} env={k.nuit ? 0.12 : 0.35}>
    <Depanneur frame={f} {...k} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Vi: React.FC<SceneP & { soir?: boolean }> = ({ c, f, focus, post, acts = [], children, soir, range = 6 }) => (
  <Scene3D cam={c} post={{ ...EXT, focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 3, ...post }} env={0.35}>
    <Village soir={soir} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Sa: React.FC<SceneP & { k: Omit<SalleProps, 'frame'> }> = ({ c, f, focus, post, acts = [], k, children, range = 1.8 }) => (
  <Scene3D cam={c} post={{ ...(k.soir ? SOIR : SAL), focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 4, ...post }} env={k.soir ? 0.15 : 0.35}>
    <Salle frame={f} {...k} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, post, acts = [], children, light, range = 3 }) => (
  <Scene3D cam={c} post={{ ...STU, focus: focus ? dist(c.pos, focus) : undefined, focusRange: range, bokeh: 3, ...post }} env={0.25}>
    <Studio light={light}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const head = (at: V3, h = 1.6): V3 => [at[0], at[1] + h * 0.82, at[2]];
const yawTo = (c: CamSpec, at: V3) => Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
type Ex = Act['expr'];

// Étiquette de nom
const NameTag: React.FC<{ k: number; name: string; role: string; y?: number }> = ({ k, name, role, y = 170 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 58, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 800, fontSize: 36, color: '#B0322A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// ---- distribution du dépanneur
const bob = (expr: Ex, extra: Partial<Act> = {}): Act => ({ who: 'bob', at: CLIENT, h: 1.6, expr, seed: 1, look: { x: 10, y: -2 }, tilt: 6, ...extra });
const caissiere = (expr: Ex, extra: Partial<Act> = {}): Act => ({ who: 'caissiere', at: CAISSE, h: 1.6, expr, seed: 4, look: { x: -10, y: 2 }, tilt: -6, ...extra });
// tickets dans la main droite de Bob (bras tendu vers la caisse)
const BOB_TEND = { r: { x: 168, y: -228 }, l: { x: -50, y: -150 } };

// ===== L0 — « Bob tend deux tickets de loto à la caisse. Verdict de la caissière : un ticket gratuit… »
const OUV_A = cam([0.15, 1.5, 2.3], [-0.1, 1.1, -1.0], 44);
const OUV_B = cam([0.05, 1.45, 1.75], [-0.1, 1.12, -1.0], 44);
const Ouverture: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(OUV_A, OUV_B, ease(f, 0, d + 20));
  const yaw = yawTo(c, CLIENT);
  const hand = handWorld(CLIENT, 1.6, yaw, BOB_TEND.r, 0.08);
  return (
    <Dp c={c} f={f} focus={head(CAISSE)} range={2.4} acts={[
      bob('joie', { hands: BOB_TEND, face: yaw, talk: f < 30 }),
      caissiere(f < 25 ? 'neutre' : 'pense', { gest: 'clavier' }),
    ]}>
      <Ticket at={hand} rot={[0, yaw, 0.25]} s={1.3} />
      <Ticket at={add(hand, [0.03, 0.04, 0.005])} rot={[0, yaw, -0.15]} s={1.3} color="#3AA05A" />
    </Dp>
  );
};
const VERD = cam([0.55, 1.45, 0.25], [0.3, 1.28, -1.6], 40);
const Verdict: React.FC<ShotProps> = ({ f, d }) => (
  <Dp c={move(VERD, cam([0.5, 1.43, 0.0], [0.3, 1.3, -1.6], 40), ease(f, 0, d))} f={f} focus={head(CAISSE)} post={{ bloom: 0.5 }} k={{ ecran: 'gagnant', blink: true }} acts={[
    caissiere(f < 8 ? 'choc' : 'malin', { look: { x: -14, y: 8 }, tilt: f < 8 ? 0 : -12, gest: 'clavier', talk: f > 14 }),
  ]} />
);
const Gratuit: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.85, 1.5, 2.3], [-0.1, 1.2, -0.9], 44), cam([-0.75, 1.48, 2.0], [-0.1, 1.2, -0.9], 44), ease(f, 0, d));
  const yaw = yawTo(c, CLIENT);
  const up = { r: { x: 88, y: -425 }, l: { x: -60, y: -150 } };
  return (
    <Dp c={c} f={f} focus={head(CLIENT)} range={2.2} acts={[
      bob('joie', { hands: up, face: yaw, tilt: 12, laugh: f > 10 }),
      caissiere('grin', { hands: { l: { x: -40, y: -60 }, r: { x: 30, y: -60 } }, tilt: -14, look: { x: -12, y: 6 } }),
    ]}>
      <Ticket at={handWorld(CLIENT, 1.6, yaw, up.r, 0.08)} rot={[0, yaw, 0.1]} s={1.4} color="#3AA05A" />
    </Dp>
  );
};

// ===== L1 — « Sauf que l'autre ticket valait 250 000 dollars. Et elle l'a gardé pour elle. »
const Ecran: React.FC<ShotProps> = ({ f, d }) => {
  const scr: V3 = [TERM[0], TERM[1] + 0.22, TERM[2] + 0.08];
  const c = move(cam([0.02, 1.2, -2.05], scr, 38), cam([-0.02, 1.16, -1.9], scr, 38), ease(f, 0, d));
  return (
    <Dp c={shaken(c, f, 4, 0.01)} f={f} focus={scr} range={0.5} post={{ bloom: 0.45, bloomThreshold: 0.9 }} k={{ ecran: 'gagnant', blink: true }} acts={[bob('joie', { gest: 'ventre', laugh: true })]} />
  );
};
const Garde: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([1.95, 0.8, -1.4], [0.3, 1.1, -1.6], 44, 6), cam([1.8, 0.75, -1.38], [0.3, 1.12, -1.6], 44, 8), ease(f, 0, d));
  const yaw = yawTo(c, CAISSE);
  const t = ease(f, 6, 22);
  const tk = add(handWorld(CAISSE, 1.6, yaw, { x: 40, y: -230 }, 0.1), [0, -0.35 * t, 0]);
  const chut = cue(1, 'gardé');
  return (
    <AbsoluteFill>
      <Dp c={c} f={f} focus={head(CAISSE)} range={1.2} post={{ vignette: 1.1 }} acts={[
        caissiere(f < chut ? 'malin' : 'clin', { gest: f < chut ? undefined : 'menton', hands: f < chut ? { r: { x: 40, y: -230 + 120 * t }, l: { x: -50, y: -150 } } : undefined, face: yaw, tilt: 14, look: { x: 8, y: 4 } }),
      ]}>
        {t < 0.95 && <Ticket at={tk} rot={[0, yaw, 0.3]} s={1.4} glow={0.4} />}
      </Dp>
      <Bam k={pop(f, chut)} text="CHUT…" x={560} y={860} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L2 — « On est en juillet 2001, à Coboconk, un petit village de l'Ontario, au Canada. »
const VillagePlan: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([4, 5.5, 17], [0, 2.4, -1], 45), cam([2.5, 2.4, 12.5], [0, 2.2, -1], 45), ease(f, 0, d + 10));
  return (
    <AbsoluteFill>
      <Vi c={c} f={f} acts={[{ who: 'client1', at: [-3.2, 0, 2.2], expr: 'joie', seed: 3, walk: true }]} />
      <Card k={pop(f, cue(2, 'coboconk') - 4)} text="COBOCONK" sub="juillet 2001" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Ontario: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([6, 14, 30], [8, 0, -6], 50), cam([4, 34, 52], [12, 0, -10], 50), ease(f, 0, d + 15));
  return (
    <AbsoluteFill>
      <Vi c={c} f={f} />
      <Card k={pop(f, cue(2, "l'ontario") - 4)} text="ONTARIO" sub="Canada" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Bob joue toujours les mêmes numéros, et comme beaucoup de gens, il laisse le magasin vérifier ses tickets. »
const TK: V3 = [-0.35, COMPTOIR_Y + 0.002, -0.78];
const Numeros: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.3, 1.12, -1.25], TK, 36), cam([-0.33, 1.06, -1.15], TK, 36), ease(f, 0, d));
  return (
    <Dp c={c} f={f} focus={TK} range={0.35} acts={[bob('pense', { gest: 'menton', tilt: 14, look: { x: 4, y: 10 } })]}>
      <Ticket at={TK} rot={[-Math.PI / 2, 0, Math.PI]} s={1.6} />
    </Dp>
  );
};
const Verifier: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.25, 1.95, 2.9], [-0.3, 1.0, -0.9], 48), cam([0.95, 1.85, 2.65], [-0.4, 1.0, -0.9], 48), ease(f, 0, d));
  const yaw = yawTo(c, CLIENT);
  return (
    <Dp c={c} f={f} focus={head(CLIENT)} range={3} acts={[
      bob('neutre', { hands: BOB_TEND, face: yaw, tilt: 4 }),
      caissiere('neutre', { gest: 'clavier', look: { x: -10, y: 6 } }),
      { who: 'client1', at: [-1.35, 0, 0.75], expr: 'blase', seed: 7, tilt: -8, gest: 'hanches' },
      { who: 'client2', at: [-2.6, 0, 1.9], expr: 'pense', seed: 9, tilt: 10, gest: 'menton', look: { x: -12, y: 0 } },
    ]}>
      <Ticket at={handWorld(CLIENT, 1.6, yaw, BOB_TEND.r, 0.08)} rot={[0, yaw, 0.2]} s={1.3} />
    </Dp>
  );
};

// ===== L4 — « Plus tard, il apprend que la caissière a touché un gros lot de 250 000 dollars… et il comprend. »
const VB: V3 = [-0.6, 0, 2.0];
const VV: V3 = [0.6, 0, 2.3];
const PlusTard: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.5, 1.5, 6.2], [0, 1.25, 1.6], 42), cam([0.35, 1.45, 5.5], [0, 1.25, 1.6], 42), ease(f, 0, d));
  return (
    <Vi c={c} f={f} focus={head(VV)} range={3} acts={[
      { who: 'bob', at: VB, expr: f < 30 ? 'neutre' : 'pense', seed: 1, tilt: 10, look: { x: 12, y: 0 }, gest: 'ventre' },
      { who: 'voisine', at: VV, expr: 'grin', seed: 5, tilt: -10, talk: true, gest: 'explique', look: { x: -12, y: 0 } },
    ]} />
  );
};
const GrosLot: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.35, 1.45, 1.1], [0.3, 1.22, -1.5], 42), cam([0.3, 1.42, 0.8], [0.3, 1.24, -1.5], 42), ease(f, 0, d));
  const up = ease(f, 0, 8);
  return (
    <Dp c={shaken(c, f, 6, 0.03)} f={f} focus={head(CAISSE)} acts={[caissiere('grin', { gest: 'bras', laugh: true, tilt: -10, look: { x: 0, y: 0 } })]}>
      <Cheque at={[0.3, 0.85 + up * 0.55, -1.25]} rot={[0, 0, -0.06]} s={0.9} />
    </Dp>
  );
};
const Comprend: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.5, 1.4, 4.2], head(VB), 38), cam([-0.55, 1.38, 3.7], head(VB), 38), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Vi c={shaken(c, f, 10, 0.03)} f={f} focus={head(VB)} range={1.5} acts={[
        { who: 'bob', at: VB, expr: f < 10 ? 'choc' : 'colere', seed: 1, tilt: f < 10 ? 0 : -10, flush: f < 10 ? 0 : 0.8, gest: f < 10 ? 'tete' : 'hanches' },
      ]} />
      <Bam k={pop(f, 10)} text="QUOI ?!" x={540} y={520} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Pendant trois ans et demi, il se bat contre la loterie de l'Ontario, la police, et jusqu'au tribunal. »
const DESK_P: V3 = [0.35, 0, BUREAU_Z - 0.62];
const BOB_B: V3 = [-0.3, 0, -0.3];
const Loterie: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.4, 1.55, 2.3], [0.1, 1.2, -1.3], 46), cam([0.3, 1.5, 1.95], [0.1, 1.2, -1.3], 46), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(BOB_B)} range={2.5} k={{ kind: 'bureau', enseigne: "LOTERIE DE L'ONTARIO" }} acts={[
        { who: 'bob', at: BOB_B, expr: 'colere', seed: 1, tilt: 10, gest: 'doigt', look: { x: 12, y: -2 }, talk: true },
        { who: 'employe', at: DESK_P, expr: 'blase', seed: 3, tilt: -12, gest: 'menton', look: { x: -10, y: 2 } },
      ]} />
      <Card k={pop(f, cue(5, 'trois') - 4)} text="3 ANS ET DEMI" y={330} rot={-3} />
    </AbsoluteFill>
  );
};
const Police: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.6, 1.5, 1.6], [0.2, 1.2, -1.6], 42), cam([-0.5, 1.48, 1.45], [0.2, 1.2, -1.6], 42), ease(f, 0, d));
  return (
    <Sa c={c} f={f} focus={head(DESK_P)} range={2.5} k={{ kind: 'bureau', enseigne: 'POLICE PROVINCIALE' }} acts={[
      { who: 'policier', at: DESK_P, expr: 'pense', seed: 2, tilt: 8, gest: 'ecrit', look: { x: -6, y: 8 } },
      { who: 'bob', at: [-0.45, 0, -0.4], expr: 'colere', seed: 1, tilt: 8, gest: 'explique', talk: true, look: { x: 12, y: -2 } },
    ]} />
  );
};
const JUGE: V3 = [0, BANC_Y + 0.35, -2.15];
const BOB_T: V3 = [-0.5, 0, -0.2];
const AVOCAT: V3 = [0.55, 0, -0.2];
const Tribunal: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.3, 1.05, 3.1], [0, 1.65, -2.0], 46), cam([0.2, 1.0, 2.8], [0, 1.7, -2.0], 46), ease(f, 0, d));
  return (
    <Sa c={c} f={f} focus={head(JUGE)} range={4} k={{ kind: 'tribunal' }} acts={[
      { who: 'juge', at: JUGE, expr: 'blase', seed: 6, tilt: -6, gest: 'lit' },
      { who: 'bob', at: BOB_T, expr: 'colere', seed: 1, tilt: 10, gest: 'doigt', look: { x: 8, y: -8 } },
      { who: 'avocat', at: AVOCAT, expr: 'malin', seed: 3, tilt: -8, gest: 'hanches', look: { x: -10, y: 0 } },
    ]} />
  );
};

// ===== L6 — « En 2005, la loterie accepte enfin de lui verser 200 000 dollars… à condition qu'il garde le secret. »
const ACC: V3 = [-0.55, 0.768, 0.3];
const Accord: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.1, 1.7, 3.0], [0.0, 1.05, -0.4], 44), cam([0.05, 1.62, 2.7], [0.0, 1.05, -0.4], 44), ease(f, 0, d));
  const slide = ease(f, 4, 20);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(BOB_T)} range={2.5} k={{ kind: 'tribunal' }} acts={[
        { who: 'bob', at: BOB_T, expr: f < 40 ? 'pense' : 'inquiet', seed: 1, tilt: 12, gest: 'menton', look: { x: 4, y: 8 } },
        { who: 'avocat', at: AVOCAT, expr: 'malin', seed: 3, tilt: -10, gest: 'invite', look: { x: -12, y: 4 }, talk: true },
        { who: 'juge', at: JUGE, expr: 'neutre', seed: 6, tilt: 6, gest: 'lit' },
      ]}>
        <Feuille at={add(ACC, [0.7 * (1 - slide), 0, 0])} rot={[-Math.PI / 2, 0, 0.15]} s={1.3} titre="ACCORD" sous="200 000 $" />
      </Sa>
      <Card k={pop(f, 4)} text="2005" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Secret: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.9, 1.45, 1.75], head(AVOCAT), 38), cam([0.85, 1.43, 1.55], head(AVOCAT), 38), ease(f, 0, d));
  const hit = cue(6, 'secret');
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(AVOCAT)} range={1} k={{ kind: 'tribunal' }} acts={[
        { who: 'avocat', at: AVOCAT, expr: f < hit ? 'malin' : 'clin', seed: 3, tilt: 14, hands: { r: { x: 10, y: -262 }, l: { x: -50, y: -160 } } },
      ]}>
        <Feuille at={[0.62, 0.95, 0.75]} rot={[-1.0, 0, -0.1]} s={1.4} titre="ACCORD" sous="200 000 $" tampon={f >= hit ? 'CONFIDENTIEL' : undefined} />
      </Sa>
      <Bam k={pop(f, hit)} text="CHUT !" x={560} y={500} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Ce secret intrigue des journalistes de la télé canadienne : et si Bob n'était pas le seul ? »
const J1: V3 = [-0.55, 0, 0.35];
const J2: V3 = [0.65, 0, 0.55];
const Redaction: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.25, 1.6, 3.4], [0, 1.4, -0.8], 46), cam([0.1, 1.55, 3.0], [0, 1.4, -0.8], 46), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(J1)} range={2.5} k={{ kind: 'redaction', tvTitre: 'LOTO :\nLE SECRET' }} acts={[
        { who: 'journaliste', at: J1, expr: 'pense', seed: 2, tilt: 12, gest: 'menton', look: { x: 10, y: -2 } },
        { who: 'journaliste2', at: J2, expr: 'malin', seed: 5, tilt: -8, gest: 'explique', talk: true, look: { x: -10, y: 0 } },
      ]} />
      <Card k={pop(f, cue(7, 'télé') - 4)} text="TÉLÉ CANADIENNE" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const JB: V3 = [2.55, 0, 0.45];
const Seul: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.6, 1.5, 1.35], [2.75, 1.42, 0.35], 40), cam([0.8, 1.48, 1.2], [2.75, 1.42, 0.35], 40), ease(f, 0, d));
  return (
    <Sa c={c} f={f} focus={head(JB)} range={1.6} k={{ kind: 'redaction' }} acts={[
      { who: 'journaliste', at: JB, expr: f < 12 ? 'pense' : 'malin', seed: 2, tilt: -14, gest: 'doigt', look: { x: -6, y: -4 }, talk: true },
    ]} />
  );
};

// ===== L8 — « Ils obtiennent les chiffres : de 1999 à 2006, l'Ontario a payé 5 700 gros lots… »
const DESK_R: V3 = [-1.5, 0, -0.6];
const LIST: V3 = [-1.5, 0.77, -0.48];
const Chiffres: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-1.42, 1.3, 0.05], LIST, 36), cam([-1.45, 1.2, -0.05], LIST, 36), ease(f, 0, d));
  const slide = ease(f, 0, 14);
  return (
    <Sa c={c} f={f} focus={LIST} range={0.5} k={{ kind: 'redaction' }} acts={[{ who: 'journaliste', at: add(DESK_R, [0, 0, -0.75]), expr: 'choc', seed: 2, gest: 'lit', tilt: 8 }]}>
      <Feuille at={add(LIST, [0.25 * (1 - slide), 0.002, 0])} rot={[-Math.PI / 2, 0, 0.1 - 0.1 * slide]} s={1.5} titre={'GROS LOTS\n1999 - 2006'} sous="50 000 $ et plus" lignes={6} />
    </Sa>
  );
};
const Annees: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = add(DESK_R, [0, 0, -0.75]);
  const c = move(cam([-1.0, 1.5, 1.5], head(at), 40), cam([-1.1, 1.48, 1.2], head(at), 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(at)} range={1.6} k={{ kind: 'redaction' }} acts={[
        { who: 'journaliste', at, expr: f < 20 ? 'pense' : 'choc', seed: 2, gest: 'lit', tilt: f < 20 ? 10 : 0 },
        { who: 'journaliste2', at: [-0.4, 0, -0.2], expr: 'inquiet', seed: 5, tilt: 12, gest: 'ventre', look: { x: -12, y: 4 } },
      ]} />
      <Card k={pop(f, cue(8, '1999') - 4)} text="1999 → 2006" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Champ: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0, 1.1, 2.2], [0, 0, -3.5], 46), cam([0.5, 4.2, 3.4], [0, 0, -4.2], 46), ease(f, 0, d + 10));
  return (
    <AbsoluteFill>
      <St c={c} f={f}><ChampTickets frame={f} /></St>
      <Card k={pop(f, cue(8, '5'))} text="5 700 GROS LOTS" sub={f >= cue(8, '50') - 3 ? 'de 50 000 $ ou plus' : undefined} y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Et environ 200 sont tombés sur des gens qui vendent des tickets : caissiers, gérants, patrons de magasin. »
const Rouges: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.5, 4.2, 3.4], [0, 0, -4.2], 46), cam([0.6, 6.5, 3.6], [0, 0, -4.4], 46), ease(f, 0, d));
  const t = ease(f, cue(9, '200') - 2, cue(9, '200') + 10);
  return (
    <AbsoluteFill>
      <St c={c} f={f}><ChampTickets frame={f} rouge={t} lift={t} /></St>
      <Card k={pop(f, cue(9, '200') - 2)} text="≈ 200" sub="aux vendeurs" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const V3P: V3[] = [[-0.65, 0, -1.6], [0.25, 0, -1.65], [1.0, 0, -1.6]];
const Vendeurs: React.FC<ShotProps> = ({ f, d, cue }) => {
  const a = cue(9, 'caissiers'), b = cue(9, 'gérants'), p = cue(9, 'patrons');
  const t = f < b ? 0 : f < p ? 0.5 : 1;
  const tt = ease(f, f < b ? 0 : f < p ? b - 4 : p - 4, f < b ? 1 : f < p ? b + 8 : p + 8);
  const prev = f < b ? 0 : f < p ? 0 : 0.5;
  const x = -0.6 + 1.6 * (prev + (t - prev) * tt);
  const c = cam([x, 1.45, 1.1], [x, 1.2, -1.6], 40);
  const label = f < b ? 'CAISSIERS' : f < p ? 'GÉRANTS' : 'PATRONS';
  const k0 = f < b ? pop(f, a) : f < p ? pop(f, b) : pop(f, p);
  return (
    <AbsoluteFill>
      <Dp c={c} f={f} focus={head(V3P[Math.round(t * 2)])} range={1.6} acts={[
        { who: 'caissiere', at: V3P[0], expr: 'grin', seed: 4, gest: 'bras', laugh: f >= a, tilt: -8 },
        { who: 'gerant', at: V3P[1], expr: f >= b ? 'grin' : 'malin', seed: 6, gest: f >= b ? 'bras' : 'hanches', laugh: f >= b, tilt: 10 },
        { who: 'patronMag', at: V3P[2], expr: f >= p ? 'grin' : 'malin', seed: 8, gest: f >= p ? 'bras' : 'ventre', laugh: f >= p, tilt: -10 },
      ]} />
      <Card k={k0} text={label} y={250} rot={f < b ? -3 : f < p ? 3 : -2} />
    </AbsoluteFill>
  );
};

// ===== L10-16 — le statisticien
const ROS: V3 = [0.45, 0, -2.3];
const tab = (lines: string[], color?: string) => ({ kind: 'labo' as const, tableau: lines, tableauColor: color });
const ros = (expr: Ex, extra: Partial<Act> = {}): Act => ({ who: 'rosenthal', at: ROS, h: 1.6, expr, seed: 3, tilt: 8, ...extra });
const FORMULES = ['λ = n × p', 'P(X ≥ k) = ?', 'loi de Poisson'];
const WIDE = (z = 2.0, x = 0.1): CamSpec => cam([x, 1.8, z], [x * 0.5, 1.8, -2.9], 44);
const MED = (z = 0.4, x = 0.45): CamSpec => cam([x, 1.75, z], [0.05, 1.72, -2.9], 40);
const Rosenthal: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(WIDE(2.4, 0.2), WIDE(1.9, 0.15), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(ROS)} range={2.6} k={tab(FORMULES)} acts={[ros(f < 30 ? 'pense' : 'joie', { gest: f < 30 ? 'montreG' : 'explique', tilt: f < 30 ? 14 : -6, look: f < 30 ? { x: -12, y: -6 } : { x: 0, y: 0 } })]} />
      <NameTag k={pop(f, cue(10, 'jeffrey') - 4)} name="JEFFREY ROSENTHAL" role="statisticien, université de Toronto" y={200} />
    </AbsoluteFill>
  );
};
const Question: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(MED(0.5), MED(0.3, 0.5), ease(f, 0, d));
  return (
    <Sa c={c} f={f} focus={head(ROS)} range={1.2} k={tab(['COMBIEN ?'], '#F5D33A')} acts={[ros(f < 25 ? 'pense' : 'inquiet', { gest: 'menton', tilt: 16, look: { x: -8, y: -8 } })]} />
  );
};
const DE_Y = BUREAU_Y + 0.05;
const Chance: React.FC<ShotProps> = ({ f, d }) => {
  const t = lin(f, 0, 22);
  const bounce = Math.abs(Math.sin(t * Math.PI * 3)) * 0.12 * (1 - t);
  const at: V3 = [-2.12 + 0.37 * ease(f, 0, 22), DE_Y + bounce, -1.55];
  const c = move(cam([-1.55, 1.05, -0.95], [-1.9, 0.82, -1.55], 38), cam([-1.6, 1.0, -1.05], [-1.85, 0.82, -1.55], 38), ease(f, 0, d));
  return (
    <Sa c={c} f={f} focus={at} range={0.4} k={tab(FORMULES)} acts={[ros('pense', { gest: 'menton' })]}>
      <De at={at} rot={[t * 9, t * 5, t * 7]} s={1.2} />
    </Sa>
  );
};
const CALCUL = ['60 000 vendeurs × 1,5', '× 5 713 gros lots', '÷ 8 900 000 adultes'];
const Compte: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(WIDE(2.2, -0.1), WIDE(1.9, 0.1), ease(f, 0, d));
  return (
    <Sa c={c} f={f} focus={head(ROS)} range={2.6} k={tab(CALCUL)} acts={[ros('pense', { gest: 'montreG', tilt: 12, look: { x: -12, y: -6 }, talk: true })]} />
  );
};
const Trouve: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, 2.05, -1.55], [0, 2.0, -2.97], 40), cam([0, 1.8, -1.75], [0, 1.76, -2.97], 40), ease(f, 0, d + 6));
  return (
    <Sa c={c} f={f} focus={[-0.1, 1.45, -2.97]} range={0.8} k={tab([...CALCUL, '≈ 57'], '#F5D33A')} acts={[ros('joie', { gest: 'leve', tilt: -10 })]} />
  );
};

// Graphique : deux piles de tickets (200 → 3,6 m)
const PILE_H = (n: number) => (n / 200) * 3.6;
const Piles: React.FC<{ f: number; g57: number; g200: number }> = ({ f, g57, g200 }) => (
  <group>
    {g57 > 0 && <Pile at={[-0.6, 0, 0]} h={PILE_H(57) * g57} color="#3AA05A" w={0.65} />}
    {g57 > 0.95 && <Big at={[-0.6, PILE_H(57) + 0.4, 0.3]} text="57" color="#7ae08a" sub="ATTENDUS" s={0.7} />}
    {g200 > 0 && <Pile at={[0.6, 0, 0]} h={PILE_H(200) * g200} color="#D8342A" w={0.65} />}
    {g200 > 0.95 && <Big at={[0.6, PILE_H(200) + 0.4, 0.3]} text="200" color="#ff6a5a" sub="GAGNÉS" s={0.75 + Math.sin(f / 5) * 0.02} />}
  </group>
);
const Attendus: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0, 1.3, 5.2], [0, 1.2, 0], 46), cam([0, 1.35, 4.8], [0, 1.3, 0], 46), ease(f, 0, d));
  return <St c={c} f={f}><Piles f={f} g57={0.12 + 0.88 * ease(f, 0, 14)} g200={0} /></St>;
};
const Gagnes: React.FC<ShotProps> = ({ f, d }) => {
  const g = ease(f, 0, 16);
  const c = move(cam([0, 1.35, 4.8], [0, 1.3, 0], 46), cam([0.2, 1.2, 5.6], [0.3, 2.6, 0], 48), ease(f, 0, d));
  return <St c={shaken(c, f, 14, 0.05)} f={f}><Piles f={f} g57={1} g200={g} /></St>;
};

// ===== L14 — « La probabilité que ce soit de la chance ? Moins d'une sur un nombre à 48 zéros. »
const Proba: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(MED(0.6, 0.45), MED(0.35, 0.5), ease(f, 0, d));
  return <Sa c={c} f={f} focus={head(ROS)} range={1.6} k={tab(['P(X ≥ 200) = ?'], '#F5D33A')} acts={[ros('malin', { gest: 'explique', talk: true, tilt: -12 })]} />;
};
const Zeros: React.FC<ShotProps> = ({ f, d, cue }) => {
  const len = 0.6 + 8.6 * ease(f, 0, d - 4);
  const tx = -3.2 + Math.max(0, len - 1.2);
  const c = cam([tx - 0.4, 0.95, 1.25], [tx + 0.5, 0, -0.15], 44);
  return (
    <AbsoluteFill>
      <St c={c} f={f}><Ruban at={[-3.6, 0, 0]} len={len} /></St>
      <Card k={pop(f, cue(14, '48') - 3)} text="48 ZÉROS" sub="1 chance sur…" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Et même avec les chiffres de la loterie elle-même : moins d'une chance sur sept milliards. »
const PATRON_D: V3 = [0.35, 0, BUREAU_Z - 0.62];
const Olg: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.4, 1.55, 2.0], [0, 1.15, -1.4], 44), cam([-0.3, 1.5, 1.6], [0, 1.15, -1.4], 44), ease(f, 0, d));
  const slide = ease(f, 4, 22);
  return (
    <Sa c={c} f={f} focus={head(PATRON_D)} range={2.4} k={{ kind: 'bureau', enseigne: "LOTERIE DE L'ONTARIO" }} acts={[
      { who: 'patron', at: PATRON_D, expr: 'malin', seed: 4, tilt: -10, gest: 'invite', talk: true, look: { x: -10, y: 2 } },
      { who: 'rosenthal', at: [-0.55, 0, -0.3], expr: 'pense', seed: 3, tilt: 12, gest: 'lit', look: { x: 12, y: 4 } },
    ]}>
      <Feuille at={[0.3 - 0.55 * slide, BUREAU_Y + 0.006, BUREAU_Z + 0.25]} rot={[-Math.PI / 2, 0, -0.1]} s={1.3} titre="NOS CHIFFRES" sous="101 000 vendeurs" />
    </Sa>
  );
};
const Milliards: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(WIDE(2.2, 0.0), WIDE(1.9, 0.15), ease(f, 0, d));
  const done = f >= cue(15, 'moins') - 3;
  return (
    <Sa c={c} f={f} focus={head(ROS)} range={2.6} k={tab(done ? ['101 000 vendeurs × 1,9', '→ 123 attendus, 200 gagnés', '1 sur 7 MILLIARDS'] : ['101 000 vendeurs × 1,9', '→ 123 attendus, 200 gagnés'], done ? '#F5D33A' : '#F4F1EA')} acts={[
      ros(done ? 'grin' : 'pense', { gest: done ? 'hanches' : 'ecrit', tilt: done ? -14 : 10 }),
    ]} />
  );
};

// ===== L16 — « Autrement dit, ce n'était pas de la chance : des vendeurs gardaient les tickets gagnants de leurs clients. »
const Autrement: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(MED(0.5, 0.45), MED(0.25, 0.45), ease(f, 0, d));
  const hit = cue(16, 'chance');
  return (
    <AbsoluteFill>
      <Sa c={shaken(c, f, hit, 0.03)} f={f} focus={head(ROS)} range={1.2} k={tab(['PAS DE LA CHANCE'], '#ff7a6a')} acts={[ros(f < hit ? 'malin' : 'colere', { gest: 'doigt', tilt: f < hit ? -10 : 8, talk: f < hit })]} />
      <Bam k={pop(f, hit)} text="FRAUDE !" x={540} y={520} rot={-6} />
    </AbsoluteFill>
  );
};
const Gardaient: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.7, 1.25, 0.8], [0.25, 1.05, -1.5], 42), cam([1.5, 1.22, 0.55], [0.25, 1.05, -1.5], 42), ease(f, 0, d));
  const yaw = yawTo(c, CAISSE);
  const t = ease(f, 8, 26);
  const tk = add(handWorld(CAISSE, 1.6, yaw, { x: 40, y: -215 }, 0.1), [0, -0.32 * t, 0]);
  return (
    <Dp c={c} f={f} focus={head(CAISSE)} range={1.6} k={{ nuit: true, ecran: 'gagnant', blink: true }} acts={[
      caissiere(t < 0.5 ? 'malin' : 'grin', { face: yaw, hands: { r: { x: 40, y: -215 + 110 * t }, l: { x: -50, y: -150 } }, tilt: 14, look: { x: -14, y: 0 }, glow: 0.1 }),
      { who: 'client1', at: walkTo([-0.5, 0, -0.1], [-1.4, 0, 1.0], f, 0, d), expr: 'joie', seed: 7, walk: true, tilt: 6, look: { x: -12, y: 0 } },
    ]}>
      {t < 0.95 && <Ticket at={tk} rot={[0, yaw, 0.3]} s={1.4} glow={0.6} />}
    </Dp>
  );
};

// ===== L17 — « L'émission passe en octobre 2006, et c'est le scandale : l'ombudsman enquête, et le patron de la loterie est renvoyé. »
const CT: V3 = [-1.6, 0, -1.9];
const Emission: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-0.2, 1.5, 0.75], [-1.6, 1.6, -2.2], 44), cam([-0.3, 1.52, 0.5], [-1.7, 1.65, -2.3], 44), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Dp c={c} f={f} focus={head(CT)} range={2} k={{ nuit: true, teleTitre: 'SCANDALE\nDU LOTO' }} acts={[
        caissiere(f < 25 ? 'choc' : 'peur', { at: CT, gest: 'tete', look: { x: -12, y: -10 }, tilt: 10, flush: 0.4, glow: 0.12 }),
      ]} />
      <Card k={pop(f, cue(17, 'octobre') - 4)} text="OCTOBRE 2006" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const JOURNAUX = [
  { x: -0.6, z: 0.2, y0: 2.0, r: 0.3, n: 'LE JOURNAL', t: 'LOTO :\nLE SCANDALE' },
  { x: 0.5, z: -0.2, y0: 2.6, r: -0.4, n: 'LA GAZETTE', t: 'TICKETS\nVOLÉS ?' },
  { x: 0.0, z: 0.6, y0: 3.2, r: 0.1, n: 'LE QUOTIDIEN', t: 'LOTO :\nLE SCANDALE' },
  { x: -0.3, z: -0.6, y0: 3.8, r: -0.2, n: 'LE MATIN', t: '200\nGAGNANTS' },
];
const Scandale: React.FC<ShotProps> = ({ f }) => {
  const c = shaken(cam([0, 1.9, 2.6], [0, 1.1, 0], 46), f, 3, 0.05);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        {JOURNAUX.map((j, i) => {
          const y = Math.max(0.05 + i * 0.01, j.y0 - f * 0.16);
          const flat = y <= 0.06 + i * 0.01;
          return <Journal key={i} at={[j.x, y, j.z]} rot={flat ? [-Math.PI / 2, 0, j.r] : [-0.4 + Math.sin(f / 4 + i) * 0.3, j.r, Math.sin(f / 5 + i) * 0.2]} name={j.n} titre={j.t} s={2.4} />;
        })}
      </St>
      <Bam k={pop(f, 2)} text="SCANDALE !" x={540} y={520} rot={-6} />
    </AbsoluteFill>
  );
};
const Ombudsman: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.5, 1.6, 1.8], [0.3, 1.5, -2.0], 44), cam([0.4, 1.55, 1.4], [0.3, 1.45, -2.0], 44), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(DESK_P)} range={1.8} k={{ kind: 'bureau', enseigne: "OMBUDSMAN DE L'ONTARIO" }} acts={[
        { who: 'ombudsman', at: DESK_P, expr: f < 15 ? 'pense' : 'colere', seed: 5, tilt: 10, gest: 'lit', look: { x: 0, y: 8 } },
      ]} />
      <Card k={pop(f, 3)} text="L'OMBUDSMAN ENQUÊTE" y={330} rot={3} />
    </AbsoluteFill>
  );
};
const Renvoye: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = walkTo([1.3, 0, -0.9], [0.45, 0, 0.2], f, 0, d);
  const c = move(cam([-0.2, 1.5, 2.4], [0.3, 1.15, -1.2], 44), cam([-0.1, 1.46, 2.2], [0.3, 1.15, -1.0], 44), ease(f, 0, d));
  const yaw = yawTo(c, at);
  const hit = cue(17, 'renvoyé');
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(at)} range={2} k={{ kind: 'bureau', enseigne: "LOTERIE DE L'ONTARIO" }} acts={[
        { who: 'patron', at, expr: f < hit ? 'inquiet' : 'gene', seed: 4, walk: true, face: yaw, tilt: -12, hands: { l: { x: -70, y: -150 }, r: { x: 70, y: -150 } }, flush: 0.5 },
      ]}>
        <Carton at={add(handWorld(at, 1.6, yaw, { x: 0, y: -150 }, 0.2), [0, -0.2, 0])} ry={yaw} s={0.95} />
      </Sa>
      <Bam k={pop(f, hit)} text="RENVOYÉ !" x={540} y={500} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Depuis, en Ontario, l'écran est tourné vers le client, la machine sonne quand on gagne, et on signe son ticket… »
const Depuis: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.2, 1.5, 2.0], [-0.1, 1.05, -1.0], 44), cam([-0.15, 1.42, 1.5], [-0.1, 1.05, -1.0], 44), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Dp c={c} f={f} focus={TERM} range={2.4} k={{ moderne: true, ecran: 'veille' }} acts={[
        { who: 'client2', at: CLIENT, expr: f < 30 ? 'pense' : 'joie', seed: 9, tilt: 10, gest: 'ventre', look: { x: 10, y: 8 } },
        caissiere('neutre', { gest: 'invite', tilt: -8, look: { x: -12, y: 4 } }),
      ]} />
      <Card k={pop(f, 4)} text="DEPUIS" sub="en Ontario" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const SCR_C: V3 = [TERM[0], TERM[1] + 0.22, TERM[2] - 0.08];
const Sonne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const hit = cue(18, 'sonne');
  const c = move(cam([0.0, 1.18, 0.05], SCR_C, 30), cam([-0.03, 1.14, -0.12], SCR_C, 30), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Dp c={shaken(c, f, hit, 0.012)} f={f} focus={SCR_C} range={0.5} post={{ bloom: 0.45, bloomThreshold: 0.9 }} k={{ moderne: true, ecran: f >= hit - 2 ? 'gagnant' : 'veille', blink: f >= hit - 2 }} acts={[caissiere(f >= hit ? 'joie' : 'neutre', { gest: 'bras', tilt: 6 })]} />
      <Bam k={pop(f, hit)} text="DING DING !" x={540} y={520} rot={-6} />
    </AbsoluteFill>
  );
};
const TS: V3 = [-0.4, COMPTOIR_Y + 0.002, -0.75];
const Signe: React.FC<ShotProps> = ({ f, d, cue }) => {
  const s0 = cue(18, 'signe') - 2;
  const sg = lin(f, s0, s0 + 26);
  const c = move(cam([-0.38, 1.36, -0.22], TS, 36), cam([-0.38, 1.3, -0.3], TS, 36), ease(f, 0, d));
  const px = TS[0] + 0.03 * 1.6 + sg * 0.075 * 1.6, pz = TS[2] + 0.026 * 1.6 - Math.sin(sg * 22) * 0.008;
  return (
    <Dp c={c} f={f} focus={TS} range={0.3} k={{ moderne: true }}>
      <Ticket at={TS} rot={[-Math.PI / 2, 0, 0]} s={1.6} sign={sg} />
      <Stylo at={[px, COMPTOIR_Y + 0.004, pz]} rot={[0.5, 0, -0.35]} />
    </Dp>
  );
};

// ===== L19 — « Bob, lui, reçoit enfin le reste de son argent et une lettre d'excuses… quelques jours avant de mourir, en 2007. »
const SEAT: V3 = [0, 0.01, -1.54];
const bobAssis = (expr: Ex, extra: Partial<Act> = {}): Act => ({ who: 'bob', at: SEAT, h: 1.6, expr, seed: 1, pose: 'assis', face: 0, tilt: 8, ...extra });
const LETTRE_T = 'LOTERIE DE\nL\'ONTARIO';
const Salon: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.6, 1.45, 1.6], [0, 1.0, -1.6], 42), cam([0.45, 1.4, 1.2], [0, 1.0, -1.6], 42), ease(f, 0, d));
  return (
    <Sa c={c} f={f} focus={head(SEAT, 1.4)} range={1.8} k={{ kind: 'salon', soir: true }} acts={[bobAssis(f < 30 ? 'pense' : 'joie', { gest: 'lit', glow: 0.06 })]}>
      <Feuille at={[0, 0.98, -1.18]} rot={[-0.9, 0, 0]} s={1.1} titre={LETTRE_T} sous="Nos excuses" lignes={5} />
    </Sa>
  );
};
const Lettre: React.FC<ShotProps> = ({ f, d }) => {
  const L: V3 = [0, 0.98, -1.18];
  const c = move(cam([0.02, 1.32, -0.72], L, 34), cam([0.0, 1.28, -0.8], L, 34), ease(f, 0, d));
  return (
    <Sa c={c} f={f} focus={L} range={0.3} k={{ kind: 'salon', soir: true }} acts={[bobAssis('reve', { gest: 'lit' })]}>
      <Feuille at={L} rot={[-0.9, 0, 0]} s={1.1} titre={LETTRE_T} sous="Nos excuses" lignes={5} />
    </Sa>
  );
};
const Adieu: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.3, 1.4, 1.0], [0, 1.0, -1.6], 42), cam([0.6, 1.7, 2.6], [0, 1.0, -1.6], 44), ease(f, 0, d + 20));
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} focus={head(SEAT, 1.4)} range={2.4} k={{ kind: 'salon', soir: true }} acts={[bobAssis('reve', { gest: 'ventre', tilt: 14, glow: 0.06 })]}>
        <Feuille at={[0.55, 0.62, -1.55]} rot={[-Math.PI / 2, 0, 0.4]} s={1.1} titre={LETTRE_T} sous="Nos excuses" lignes={5} />
      </Sa>
      <Card k={pop(f, cue(19, '2007') - 4)} text="2007" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L20 — « Alors la prochaine fois que tu fais vérifier un ticket, regarde l'écran toi-même… parce qu'un jour, au Canada, »
const Toi: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.75, 1.42, 1.4], [-0.15, 1.12, -0.9], 42), cam([-0.65, 1.4, 1.15], [-0.15, 1.12, -0.9], 42), ease(f, 0, d));
  const yaw = yawTo(c, CLIENT);
  return (
    <Dp c={c} f={f} focus={head(CLIENT)} range={2.2} k={{ moderne: true }} acts={[
      { who: 'toi', at: CLIENT, expr: f < 30 ? 'pense' : 'malin', seed: 2, tilt: 12, hands: BOB_TEND, face: yaw, look: { x: 12, y: 6 } },
      caissiere('neutre', { gest: 'clavier' }),
    ]}>
      <Ticket at={handWorld(CLIENT, 1.6, yaw, BOB_TEND.r, 0.08)} rot={[0, yaw, 0.2]} s={1.3} />
    </Dp>
  );
};
const Regarde: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.35, 1.42, -0.05], SCR_C, 34), cam([-0.25, 1.32, -0.3], SCR_C, 34), ease(f, 0, d));
  return (
    <Dp c={c} f={f} focus={SCR_C} range={0.6} post={{ bloom: 0.45, bloomThreshold: 0.9 }} k={{ moderne: true, ecran: 'gratuit' }} />
  );
};
const Boucle: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(OUV_A, cam([0.12, 1.49, 2.15], [-0.1, 1.1, -1.0], 44), ease(f, 0, d));
  const at = walkTo([-1.5, 0, 0.4], CLIENT, f, 0, Math.max(10, d - 12));
  const there = f >= d - 12;
  return (
    <Dp c={c} f={f} focus={head(CAISSE)} range={2.4} acts={[
      bob(there ? 'joie' : 'neutre', { at, walk: !there, gest: there ? 'invite' : undefined }),
      caissiere('neutre', { gest: 'clavier' }),
    ]} />
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  ouverture: Ouverture, verdict: Verdict, gratuit: Gratuit, ecran: Ecran, garde: Garde,
  village: VillagePlan, ontario: Ontario, numeros: Numeros, verifier: Verifier,
  plustard: PlusTard, groslot: GrosLot, comprend: Comprend,
  loterie: Loterie, police: Police, tribunal: Tribunal, accord: Accord, secret: Secret,
  redaction: Redaction, seul: Seul, chiffres: Chiffres, annees: Annees, champ: Champ,
  rouges: Rouges, vendeurs: Vendeurs, rosenthal: Rosenthal, question: Question, chance: Chance,
  compte: Compte, trouve: Trouve, attendus: Attendus, gagnes: Gagnes, proba: Proba, zeros: Zeros,
  olg: Olg, milliards: Milliards, autrement: Autrement, gardaient: Gardaient,
  emission: Emission, scandale: Scandale, ombudsman: Ombudsman, renvoye: Renvoye,
  depuis: Depuis, sonne: Sonne, signe: Signe, salon: Salon, lettre: Lettre, adieu: Adieu,
  toi: Toi, regarde: Regarde, boucle: Boucle,
};
