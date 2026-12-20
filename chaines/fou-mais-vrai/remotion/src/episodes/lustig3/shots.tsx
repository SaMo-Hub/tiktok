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
import { Journal } from '../cloche3/objets';
import { Billets } from '../pachinko3/objets';
import { LOOKS } from './cast';
import { Mer, Paris, ParisProps, PLACES, Piece, PieceProps, TETE, TOP, Train, VIC_TRAIN } from './Decors';
import { Enveloppe, Lettre, LivreCouv, Tampon, TourEiffel, Valise } from './objets';

// Épisode 9 en 3D : Victor Lustig vend la tour Eiffel (Paris, 1925).
// Grammaire : references/grammaire-ricksclips.md ; jeu : references/style-personnages-ricksclips.md.
// Décors (Decors.tsx) : le salon du Crillon (et l'appartement des Poisson, la chambre de Vienne, un
// bureau), le Champ-de-Mars avec la tour à l'échelle réelle, le train de nuit, l'océan (paquebot, Alcatraz).

const SALON: PostSettings = { bloom: 0.5, bloomThreshold: 0.86, saturation: 0.18, contrast: 0.14, vignette: 0.9, focusRange: 2.2, bokeh: 4 };
const JOUR: PostSettings = { bloom: 0.4, bloomThreshold: 0.9, saturation: 0.15, contrast: 0.12, vignette: 0.7 };
const NUIT: PostSettings = { bloom: 1.0, bloomThreshold: 0.75, saturation: 0.25, contrast: 0.18, vignette: 1.0 };

type SceneP = { c: CamSpec; f: number; focus?: V3; post?: PostSettings; acts?: Act[]; children?: React.ReactNode };
const Pc: React.FC<SceneP & { k?: Omit<PieceProps, 'frame'> }> = ({ c, f, focus, post, acts = [], k = {}, children }) => (
  <Scene3D cam={c} post={{ ...(k.kind === 'vienne' || k.nuit ? NUIT : SALON), focus: focus ? dist(c.pos, focus) : undefined, focusRange: 2.2, bokeh: 4, ...post }} env={k.kind === 'vienne' ? 0.15 : 0.35}>
    <Piece frame={f} {...k} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Pa: React.FC<SceneP & { k?: Omit<ParisProps, 'frame'> }> = ({ c, f, focus, post, acts = [], k = {}, children }) => (
  <Scene3D cam={c} post={{ ...JOUR, focus: focus ? dist(c.pos, focus) : undefined, focusRange: 12, bokeh: 3, ...post }} env={0.35}>
    <Paris frame={f} {...k} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const head = (at: V3, h = 1.6): V3 => [at[0], at[1] + h * 0.82, at[2]];

// Étiquette de nom
const NameTag: React.FC<{ k: number; name: string; role: string; y?: number }> = ({ k, name, role, y = 170 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 58, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 800, fontSize: 36, color: '#B0322A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// ---- la réunion : Victor en bout de table, ferrailleurs assis (regard vers lui)
const P = PLACES;
const lookV = (at: V3) => ({ x: at[0] < 0 ? 12 : -12, y: -4 });
type Ex = Act['expr'];
const assis = (who: string, i: number, expr: Ex, extra: Partial<Act> = {}): Act => ({ who, at: P[i], h: 1.55, pose: 'assis', expr, seed: i * 3 + 1, look: lookV(P[i]), tilt: (i % 2 ? -1 : 1) * 6, ...extra });
const victor = (expr: Ex, extra: Partial<Act> = {}): Act => ({ who: 'victor', at: TETE, h: 1.6, expr, seed: 2, ...extra });
const reunion = (e: [Ex, Ex, Ex, Ex, Ex], extra: Partial<Act>[] = [], who = ['ferr1', 'ferr2', 'ferr3', 'andre', 'ferr4']): Act[] =>
  who.map((w, i) => assis(w, i, e[i], extra[i] ?? {}));

// ===== L0 — « Messieurs, la tour Eiffel va être démolie… »
const OUV_A = cam([0.0, 2.05, 2.6], [0, 1.25, -2.4], 44);
const OUV_B = cam([0.0, 1.85, 1.5], [0, 1.3, -2.5], 44);
const Ouverture: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(OUV_A, OUV_B, ease(f, 0, d + 20));
  return (
    <Pc c={c} f={f} focus={head(TETE)} acts={[
      victor('malin', { talk: true, gest: 'explique', tilt: -8 }),
      ...reunion(['neutre', 'pense', 'neutre', 'neutre', 'blase']),
    ]} />
  );
};
const Demolie: React.FC<ShotProps> = ({ f, d }) => {
  const c = shaken(move(cam([0.25, 1.3, 1.1], [-0.7, 1.0, -1.3], 42), cam([0.15, 1.28, 0.8], [-0.75, 1.0, -1.4], 42), ease(f, 0, d)), f, 2, 0.03);
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} focus={head(P[2], 1.2)} acts={[
        victor('malin', { talk: true, gest: 'bras' }),
        ...reunion(['choc', 'choc', 'choc', 'inquiet', 'peur'], [{ gest: 'tete', feet: undefined }, { gest: 'bras' }, { gest: 'bras', tilt: -12 }, {}, { gest: 'tete' }]),
      ]} />
      <Bam k={pop(f, 2)} text="DÉMOLIE ?!" x={540} y={520} rot={-6} />
    </AbsoluteFill>
  );
};
const VCLOSE = (dx = 0, z = -0.95): CamSpec => cam([0.05 + dx, 1.78, z], [0, 1.68, -2.85], 40);
const Vendre: React.FC<ShotProps> = ({ f, d }) => (
  <Pc c={move(VCLOSE(0.08), VCLOSE(0.02, -1.15), ease(f, 0, d))} f={f} focus={head(TETE)} post={{ focusRange: 0.8 }} acts={[victor(f < 6 ? 'malin' : 'clin', { gest: 'doigt', tilt: 14, talk: f < 8 })]} />
);

// ===== L1 — « Nous sommes à Paris, en 1925, dans un salon de l'hôtel de Crillon… »
const ParisPlan: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-10, 3, 150], [0, 70, -260], 50), cam([-4, 22, 120], [0, 120, -260], 50), ease(f, 0, d + 15));
  return (
    <AbsoluteFill>
      <Pa c={c} f={f} />
      <Card k={pop(f, cue(1, '1925') - 6)} text="PARIS, 1925" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
const Crillon: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0.9, 3.35, 1.6], [0, 0.6, -1.3], 46), cam([0.5, 3.3, 1.0], [0, 0.6, -1.4], 46, -0.05), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} acts={[victor('malin', { talk: true, gest: 'explique' }), ...reunion(['pense', 'neutre', 'neutre', 'joie', 'pense'])]} />
      <Card k={pop(f, cue(1, 'crillon') - 4)} text="HÔTEL DE CRILLON" y={1040} rot={3} />
    </AbsoluteFill>
  );
};
const Oreilles: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.2, 1.4, 1.0], [-0.6, 1.0, -1.2], 42), cam([1.0, 1.35, 0.5], [-0.65, 1.0, -1.3], 42), ease(f, 0, d));
  return (
    <Pc c={c} f={f} focus={head(P[2], 1.2)} acts={[
      victor('malin', { talk: true }),
      ...reunion(['choc', 'pense', 'choc', 'inquiet', 'choc'], [{ hands: { l: { x: -96, y: -300 }, r: { x: 96, y: -300 } } }, { gest: 'menton', tilt: 16 }, { gest: 'tete' }, {}, { hands: { l: { x: -96, y: -300 }, r: { x: 96, y: -300 } }, tilt: -14 }]).filter((a) => a.at[0] < 0 || a.at[2] < -1.5),
    ]} />
  );
};

// ===== L2 — « L'homme qui parle se présente comme un haut fonctionnaire… »
const Fonctionnaire: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.35, 0.95, -0.4], [0, 1.45, -2.85], 44), cam([0.25, 0.9, -0.9], [0, 1.45, -2.85], 44), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} focus={head(TETE)} acts={[victor(f < 20 ? 'neutre' : 'malin', { gest: 'hanches', tilt: -10 })]} />
      <NameTag k={pop(f, 10)} name="LE DIRECTEUR ADJOINT" role="Postes et Télégraphes" y={200} />
    </AbsoluteFill>
  );
};
const LET: V3 = [0.2, TOP + 0.004, -2.15];
const Ministere: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.2, TOP + 0.5, -1.72], [0.2, TOP, -2.17], 38), cam([0.2, TOP + 0.42, -1.82], [0.2, TOP, -2.18], 38), ease(f, 0, d));
  return (
    <Pc c={c} f={f} focus={LET} post={{ focusRange: 0.25, bloom: 0.3 }} acts={[victor('malin', { lean: 12, gest: 'montreG' })]}>
      <Lettre at={LET} rot={[-Math.PI / 2, 0, 0]} s={1.2} />
      <Lettre at={add(LET, [-0.3, 0, 0.05])} rot={[-Math.PI / 2, 0, 0.3]} s={1.2} />
    </Pc>
  );
};

// ===== L3 — « En vrai, il s'appelle Victor Lustig… et c'est un escroc. »
const Vrai: React.FC<ShotProps> = ({ f, d, cue }) => (
  <AbsoluteFill>
    <Pc c={move(VCLOSE(-0.1, -0.85), VCLOSE(-0.05, -1.05), ease(f, 0, d))} f={f} focus={head(TETE)} post={{ focusRange: 0.8 }} acts={[victor('malin', { tilt: -12, gest: 'menton' })]} />
    <NameTag k={pop(f, cue(3, 'victor') - 4)} name="VICTOR LUSTIG" role="né en 1890" y={210} />
  </AbsoluteFill>
);
const Escroc: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(3, 'escroc');
  return (
    <AbsoluteFill>
      <Pc c={move(VCLOSE(0, -0.95), { ...VCLOSE(0, -1.35), roll: 0.12 }, ease(f, 0, d))} f={f} focus={head(TETE)} post={{ focusRange: 0.8 }} acts={[victor(f < at ? 'malin' : 'clin', { tilt: 18, gest: 'leve' })]} />
      <Bam k={pop(f, at)} text="ESCROC !" x={540} y={460} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Quelques semaines plus tôt, il a lu dans le journal… »
const JRN: V3 = [0, TOP + 0.006, -1.95];
const JournalPlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.05, TOP + 0.8, -1.25], [0, TOP, -2.05], 40), cam([0.03, TOP + 0.62, -1.42], [0, TOP, -2.0], 40), ease(f, 0, d));
  return (
    <Pc c={c} f={f} k={{ tour: true }} focus={JRN} post={{ focusRange: 0.5, bloom: 0.3 }} acts={[victor('pense', { lean: 18, gest: 'lit', tilt: 10 })]}>
      <Journal at={JRN} rot={[-Math.PI / 2, 0, 0]} name="LA GAZETTE" titre={'LA TOUR\nEIFFEL'} sous="coûte une fortune !" s={1.3} />
    </Pc>
  );
};
const Fortune: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([10, 2, -125], [0, 105, -260], 55), cam([4, 2, -138], [0, 115, -260], 55), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Pa c={c} f={f} />
      <Card k={pop(f, 8)} text="UNE FORTUNE" sub="à entretenir" y={1080} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Alors il fait fabriquer du faux papier officiel… »
const PAP: V3 = [-0.15, TOP + 0.004, -2.1];
const Papier: React.FC<ShotProps> = ({ f, d, cue }) => {
  const hit = cue(5, 'officiel');
  const c = move(cam([-0.05, TOP + 0.75, -1.35], [-0.15, TOP + 0.05, -2.1], 40), cam([-0.1, TOP + 0.6, -1.5], [-0.15, TOP + 0.05, -2.1], 40), ease(f, 0, d));
  const ty = f < hit - 8 ? 0.35 : f < hit ? 0.35 * (1 - lin(f, hit - 8, hit)) : lin(f, hit + 4, hit + 14) * 0.3;
  return (
    <AbsoluteFill>
      <Pc c={shaken(c, f, hit, 0.015)} f={f} focus={PAP} post={{ focusRange: 0.4, bloom: 0.3 }} acts={[victor(f < hit ? 'malin' : 'grin', { lean: 14, tilt: -8, gest: 'clavier' })]}>
        <Lettre at={PAP} s={1.2} tampon={f >= hit} />
        {[0.03, 0.06].map((dx, i) => <Lettre key={i} at={add(PAP, [0.25 + dx, -0.001 + i * 0.002, 0.02])} rot={[-Math.PI / 2, 0, 0.15 * (i + 1)]} s={1.2} tampon />)}
        <Tampon at={add(PAP, [0, ty, 0.12])} s={1.4} />
      </Pc>
      <Bam k={pop(f, hit)} text="TCHAC !" x={760} y={560} rot={8} />
    </AbsoluteFill>
  );
};
const Entete: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.12, TOP + 0.3, -2.0], [-0.17, TOP, -2.2], 34), cam([-0.2, TOP + 0.26, -2.02], [-0.13, TOP, -2.2], 34), ease(f, 0, d));
  return (
    <Pc c={c} f={f} focus={add(PAP, [0, 0, -0.1])} post={{ focusRange: 0.15, bloom: 0.25 }} acts={[victor('malin')]}>
      <Lettre at={PAP} s={1.2} tampon />
    </Pc>
  );
};
const Convoque: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.2, 1.75, 3.8], [0, 1.1, -1.6], 46), cam([0.1, 1.7, 3.3], [0, 1.1, -1.7], 46), ease(f, 0, d));
  const w = (i: number, a: V3, b: V3): V3 => walkTo(a, b, f, i * 6, d + 10 + i * 6);
  return (
    <Pc c={c} f={f} k={{ table: true }} focus={head(TETE)} acts={[
      victor('grin', { gest: 'invite', tilt: -10 }),
      { who: 'ferr1', at: w(0, [-1.0, 0, 1.0], [-1.3, 0, -1.6]), h: 1.6, expr: 'joie', walk: true, seed: 3 },
      { who: 'ferr3', at: w(1, [1.0, 0, 1.2], [1.35, 0, -1.2]), h: 1.6, expr: 'pense', walk: true, seed: 5 },
      { who: 'andre', at: w(2, [0.45, 0, 1.0], [1.25, 0, -0.3]), h: 1.6, expr: 'grin', walk: true, seed: 7, gest: 'ventre' },
      { who: 'ferr2', at: w(3, [-0.4, 0, 1.3], [-1.3, 0, 0.0]), h: 1.6, expr: 'neutre', walk: true, seed: 9 },
    ]} />
  );
};

// ===== L6 — « La tour va disparaître… sept mille tonnes de fer… Mais chut, c'est secret. »
const MAQ: V3 = [0, TOP, -1.8];
const Disparaitre: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(6, 'disparaître');
  const fall = Math.min(Math.PI / 2, Math.max(0, (f - at) / 8) ** 2 * (Math.PI / 2));
  const c = move(cam([0.35, TOP + 0.35, -0.6], [0, TOP + 0.45, -2.2], 42), cam([0.25, TOP + 0.3, -0.85], [0, TOP + 0.45, -2.2], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} focus={add(MAQ, [0, 0.3, 0])} post={{ focusRange: 0.8 }} acts={[victor(f < at ? 'malin' : 'grin', { gest: 'montreD', tilt: 8, talk: true })]}>
        <group position={MAQ} rotation={[0, 0, -fall]}>
          <TourEiffel at={[0, 0, 0]} s={0.0024} shadow />
        </group>
      </Pc>
      <Bam k={pop(f, at + 6)} text="CRAC !" x={300} y={620} rot={-10} />
    </AbsoluteFill>
  );
};
const Tonnes: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([3, 1.8, -262], [1, 200, -238], 70, 0), cam([2, 1.8, -261], [1, 200, -238], 70, 0.5), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Pa c={c} f={f} />
      <Card k={pop(f, cue(6, 'tonnes') - cue(6, 'sept') + 2)} text="7 000 TONNES" sub="de fer" y={260} rot={-3} />
    </AbsoluteFill>
  );
};
const Chut: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(6, 'chut');
  return (
    <AbsoluteFill>
      <Pc c={move(VCLOSE(-0.05, -0.95), VCLOSE(0.0, -1.2), ease(f, 0, d))} f={f} focus={head(TETE)} post={{ focusRange: 0.8 }}
        acts={[victor(f < at ? 'malin' : 'clin', { tilt: 12, hands: f < at - 2 ? undefined : { r: { x: 4, y: -282 }, l: { x: -60, y: -160 } }, gest: f < at - 2 ? 'explique' : undefined })]} />
      <Bam k={pop(f, at)} text="CHUT !" x={760} y={600} rot={10} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Et il a déjà choisi sa cible : André Poisson… »
const Cible: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([0, 1.72, -2.6], [0.4, 1.05, -0.4], 46), cam([0.15, 1.6, -2.15], [0.75, 1.05, -0.85], 38), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} focus={head(P[3], 1.2)} post={{ vignette: 1.6 }} acts={reunion(['pense', 'neutre', 'neutre', 'joie', 'blase'])} />
      <Card k={pop(f, cue(7, 'cible') - cue(7) + 2)} text="LA CIBLE" y={240} rot={-3} />
    </AbsoluteFill>
  );
};
const ACL = (dz = 0): CamSpec => cam([0.55, 1.42, -0.9 + 1.25 + dz], [0.85, 1.22, -0.9], 40);
const Andre: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Pc c={move(ACL(0.1), ACL(-0.1), ease(f, 0, d))} f={f} focus={head(P[3], 1.2)} post={{ focusRange: 0.6 }} acts={[assis('andre', 3, f < 10 ? 'neutre' : 'joie', { tilt: 10, gest: 'ventre' }), assis('ferr2', 1, 'blase')]} />
    <NameTag k={pop(f, 4)} name="ANDRÉ POISSON" role="ferrailleur" y={210} />
  </AbsoluteFill>
);
const Nom: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Pc c={move(ACL(-0.15), { ...ACL(-0.35), roll: -0.08 }, ease(f, 0, d))} f={f} focus={head(P[3], 1.2)} post={{ focusRange: 0.5, bloom: 0.9, bloomThreshold: 0.7 }} acts={[assis('andre', 3, 'reve', { tilt: -14, flush: 0.7, glow: 0.4, gest: 'leve' })]} />
    <Card k={pop(f, 6)} text="SE FAIRE UN NOM" y={240} rot={-3} />
  </AbsoluteFill>
);

// ===== L8 — « Problème : la femme d'André trouve ce fonctionnaire un peu louche. »
const FEMME: V3 = [-0.45, 0, -2.1];
const ANDRE_P: V3 = [0.45, 0.02, -1.95];
const Femme: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.1, 1.55, 1.2], [0, 1.2, -2.0], 44), cam([0.0, 1.5, 0.7], [0, 1.2, -2.0], 44), ease(f, 0, d));
  return (
    <Pc c={c} f={f} k={{ kind: 'poisson' }} focus={head(FEMME)} acts={[
      { who: 'femme', at: FEMME, h: 1.55, expr: 'pense', gest: 'hanches', tilt: 12, seed: 4 },
      { who: 'andre', at: ANDRE_P, h: 1.55, pose: 'assis', expr: 'joie', gest: 'explique', talk: true, seed: 6 },
    ]} />
  );
};
const Louche: React.FC<ShotProps> = ({ f, d }) => {
  const C1 = cam([-0.4, 1.5, -0.2], [-0.45, 1.35, -2.1], 40);
  return (
    <AbsoluteFill>
      <Pc c={move(C1, { ...C1, pos: [-0.38, 1.48, -0.45], roll: 0.1 }, ease(f, 0, d))} f={f} k={{ kind: 'poisson' }} focus={head(FEMME)} post={{ focusRange: 0.8 }}
        acts={[{ who: 'femme', at: FEMME, h: 1.55, expr: 'blase', gest: 'menton', tilt: 18, seed: 4, look: { x: 14, y: 0 } }]} />
      <Card k={pop(f, 14)} text="LOUCHE…" y={240} rot={4} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Alors Victor lui fait une confidence… un petit pot-de-vin. »
const VW: V3 = [-1.62, 0, -2.9];
const AW: V3 = [-1.12, 0, -2.8];
const WIN = (dz = 0): CamSpec => cam([-1.37, 1.5, -0.35 + dz], [-1.37, 1.35, -3.2], 42);
const confid = (ve: Ex, ae: Ex, f: number, extra: Partial<Act> = {}, aextra: Partial<Act> = {}): Act[] => [
  { who: 'victor', at: VW, h: 1.6, expr: ve, lean: -14, seed: 2, hands: { r: { x: 70, y: -290 }, l: { x: -50, y: -160 } }, tilt: -16, ...extra },
  { who: 'andre', at: AW, h: 1.6, expr: ae, seed: 7, tilt: 8, ...aextra },
];
const Confidence: React.FC<ShotProps> = ({ f, d }) => (
  <Pc c={move(WIN(0.2), WIN(-0.2), ease(f, 0, d))} f={f} focus={[-1.4, 1.35, -2.85]} acts={confid('malin', 'pense', f, { talk: true })} />
);
const Malpaye: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Pc c={move(cam([-1.55, 1.62, -1.1], [-1.62, 1.5, -2.9], 40), cam([-1.57, 1.62, -1.3], [-1.62, 1.5, -2.9], 40), ease(f, 0, d))} f={f} focus={head(VW)} post={{ focusRange: 0.8 }}
      acts={[{ who: 'victor', at: VW, h: 1.6, expr: 'inquiet', seed: 2, gest: 'invite', tilt: 16, talk: true }]} />
    <Card k={pop(f, 6)} text="TRÈS MAL PAYÉ…" y={240} rot={-3} />
  </AbsoluteFill>
);
const Potdevin: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Pc c={move(WIN(-0.3), { ...WIN(-0.55), roll: 0.08 }, ease(f, 0, d))} f={f} focus={[-1.4, 1.35, -2.85]} acts={confid('clin', 'choc', f, { hands: { r: { x: 96, y: -350 }, l: { x: -50, y: -160 } }, tilt: 14, lean: -6 })} />
    <Card k={pop(f, 8)} text="UN POT-DE-VIN ?" y={240} rot={3} />
  </AbsoluteFill>
);

// ===== L10 — « Et là, André est rassuré… c'est forcément un vrai ! »
const Rassure: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(10, 'rassuré');
  const c = move(cam([-0.85, 1.5, -1.2], [-1.05, 1.35, -2.75], 40), cam([-0.9, 1.48, -1.45], [-1.05, 1.35, -2.75], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} focus={head(AW)} post={{ focusRange: 0.9 }} acts={[{ who: 'andre', at: AW, h: 1.6, expr: f < at ? 'pense' : 'joie', seed: 7, tilt: f < at ? 14 : -8, gest: f < at ? 'menton' : 'ventre', flush: f < at ? 0 : 0.5 }]} />
      <Bam k={pop(f, at)} text="OUF !" x={760} y={560} rot={10} />
    </AbsoluteFill>
  );
};
const Forcement: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Pc c={move(WIN(0.1), WIN(-0.25), ease(f, 0, d))} f={f} focus={[-1.4, 1.35, -2.85]} acts={confid('clin', 'grin', f, { hands: undefined, gest: 'hanches', lean: 0, tilt: -12 }, { gest: 'leve', tilt: -10 })} />
    <Card k={pop(f, 4)} text="FORCÉMENT UN VRAI !" y={240} rot={-3} />
  </AbsoluteFill>
);

// ===== L11 — « Il paie la tour, plus le pot-de-vin. Victor prend l'argent et file à Vienne. »
const PAIE: V3 = [0.0, TOP, -1.5];
const Paie: React.FC<ShotProps> = ({ f, d, cue }) => {
  const env = cue(11, 'plus');
  const c = move(cam([0.35, TOP + 0.55, -0.9], [0, TOP, -1.6], 40), cam([0.25, TOP + 0.48, -1.0], [0, TOP, -1.6], 40), ease(f, 0, d));
  const sx = 0.5 - lin(f, 0, 14) * 0.45;
  const ex = 0.6 - lin(f, env, env + 12) * 0.45;
  return (
    <Pc c={c} f={f} focus={PAIE} post={{ focusRange: 0.4, bloom: 0.3 }} acts={[victor('grin', { lean: 16, gest: 'clavier', tilt: -10 }), assis('andre', 3, 'joie')]}>
      <Billets at={[sx, TOP + 0.01, -1.55]} rot={[-Math.PI / 2, 0, 0.2]} s={2.2} n={7} spread={0.6} />
      <Billets at={[sx - 0.05, TOP + 0.018, -1.45]} rot={[-Math.PI / 2, 0, -0.3]} s={2.2} n={5} spread={0.8} />
      {f >= env - 4 && <Enveloppe at={[ex, TOP + 0.014, -1.72]} rot={[0, 0.25, 0]} s={1.3} />}
    </Pc>
  );
};
const File: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([1.6, 1.3, 5.2], [0, 1.15, -0.2], 40), cam([0.6, 1.35, 4.4], [0, 1.25, -0.2], 40), ease(f, 0, d));
  return (
    <Scene3D cam={c} post={{ ...NUIT, focus: dist(c.pos, [0, 1.8, -0.6]), focusRange: 2, bokeh: 3 }} env={0.15}>
      <Train frame={f} />
      <Cast acts={[{ who: 'victorFeutre', at: VIC_TRAIN, h: 1.6, expr: 'grin', seed: 2, gest: 'leve', tilt: -12 }]} f={f} looks={LOOKS} />
    </Scene3D>
  );
};

// ===== L12 — « Les semaines passent. Victor épluche les journaux… et rien. »
const VSEAT: V3 = [0.2, 0.03, -1.6];
const Semaines: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.1, 1.5, 1.4], [0.1, 1.0, -1.6], 44), cam([0.1, 1.4, 0.6], [0.1, 1.0, -1.6], 44), ease(f, 0, d));
  const jr = handWorld(VSEAT, 1.55, 0, { x: 0, y: -215 }, 0.12);
  return (
    <Pc c={c} f={f} k={{ kind: 'vienne', journaux: lin(f, 0, d) }} focus={head(VSEAT, 1.2)} acts={[{ who: 'victor', at: VSEAT, h: 1.55, pose: 'assis', expr: 'pense', seed: 2, gest: 'lit', tilt: 10 + Math.sin(f / 8) * 6 }]}>
      <Journal at={jr} rot={[0.15, Math.sin(f / 9) * 0.2, 0]} name="NEUE ZEITUNG" titre={'PARIS'} sous="—" s={0.9} />
    </Pc>
  );
};
const Rien: React.FC<ShotProps> = ({ f, d }) => (
  <AbsoluteFill>
    <Pc c={move(cam([0.2, 1.3, -0.5], [0.2, 1.15, -1.6], 40), cam([0.2, 1.28, -0.62], [0.2, 1.15, -1.6], 40), ease(f, 0, d))} f={f} k={{ kind: 'vienne', journaux: 1 }} focus={head(VSEAT, 1.2)} post={{ focusRange: 0.7 }}
      acts={[{ who: 'victor', at: VSEAT, h: 1.55, pose: 'assis', expr: 'blase', seed: 2, tilt: 16, gest: 'hanches' }]} />
    <Card k={pop(f, 3)} text="RIEN." y={240} rot={-4} />
  </AbsoluteFill>
);

// ===== L13 — « André n'a jamais porté plainte : il avait trop honte… »
const Plainte: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-0.1, 1.5, 0.9], [0.0, 1.1, -2.0], 44), cam([0.0, 1.45, 0.5], [0.02, 1.1, -2.0], 44), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} k={{ kind: 'poisson' }} focus={head(ANDRE_P, 1.2)} acts={[
        { who: 'andre', at: ANDRE_P, h: 1.55, pose: 'assis', expr: 'gene', gest: 'tete', tilt: -14, flush: 0.8, seed: 6 },
        { who: 'femme', at: FEMME, h: 1.55, expr: 'colere', gest: 'hanches', tilt: 10, seed: 4, look: { x: 14, y: 4 } },
      ]} />
      <Card k={pop(f, 10)} text="PAS DE PLAINTE" y={240} rot={3} />
    </AbsoluteFill>
  );
};
const Honte: React.FC<ShotProps> = ({ f, d }) => {
  const C1 = cam([0.4, 1.32, -0.75], [0.45, 1.2, -1.95], 40);
  return (
    <AbsoluteFill>
      <Pc c={move(C1, { ...C1, pos: [0.42, 1.3, -0.9] }, ease(f, 0, d))} f={f} k={{ kind: 'poisson' }} focus={head(ANDRE_P, 1.2)} post={{ focusRange: 0.6 }}
        acts={[{ who: 'andre', at: ANDRE_P, h: 1.55, pose: 'assis', expr: 'gene', gest: 'menton', tilt: 18, flush: 1, seed: 6 }]} />
      <Card k={pop(f, 4)} text="TROP HONTE…" y={240} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Alors Victor revient à Paris… et recommence avec d'autres ferrailleurs. »
const Revient: React.FC<ShotProps> = ({ f, d }) => {
  const at = walkTo([1.5, 0, 92], [0.9, 0, 104], f, 0, d + 20);
  const c = move(cam([0.6, 1.35, 110], [0.5, 9, -260], 50), cam([0.5, 1.35, 109], [0.4, 11, -260], 50), ease(f, 0, d));
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return (
    <AbsoluteFill>
      <Pa c={c} f={f} k={{ soir: true }} focus={head(at)} acts={[{ who: 'victorFeutre', at, h: 1.6, expr: 'grin', walk: true, seed: 2, tilt: -8, face: yaw, hands: { r: { x: 92, y: -150 }, l: { x: -60, y: -160 } } }]}>
        <Valise at={add(handWorld(at, 1.6, yaw, { x: 92, y: -150 }, 0.05), [0, -0.46, 0])} ry={yaw} s={0.9} />
      </Pa>
      <Card k={pop(f, 8)} text="LE RETOUR" y={240} rot={-3} />
    </AbsoluteFill>
  );
};
const Recommence: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(OUV_A, OUV_B, ease(f, 0, d + 20));
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} focus={head(TETE)} acts={[
        victor('malin', { talk: true, gest: 'explique', tilt: 8 }),
        ...reunion(['choc', 'joie', 'pense', 'choc', 'neutre'], [], ['acheteur', 'ferr4', 'ferr1', 'ferr2', 'ferr3']),
      ]} />
      <Bam k={pop(f, 6)} text="BIS !" x={780} y={540} rot={10} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Mais cette fois, l'acheteur va voir la police. Victor s'enfuit en Amérique… »
const Police: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.3, 1.6, 1.9], [0, 1.45, -2.2], 46), cam([0.15, 1.55, 1.3], [0, 1.4, -2.2], 46), ease(f, 0, d));
  return (
    <Pc c={c} f={f} k={{ kind: 'bureau', enseigne: 'COMMISSARIAT DE POLICE' }} focus={[0, 1.3, -2.0]} acts={[
      { who: 'gendarme', at: [0.1, 0.02, -2.4], h: 1.55, pose: 'assis', expr: f < 20 ? 'neutre' : 'choc', seed: 3, gest: 'ecrit', tilt: -8 },
      { who: 'acheteur', at: [-0.4, 0, -1.3], h: 1.6, expr: 'colere', flush: 0.6, seed: 5, gest: 'doigt', talk: true, tilt: 10 },
    ]} />
  );
};
const Fuite: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([-60, 8, 30], [0, 10, -60], 42), cam([-40, 10, 20], [0, 11, -60], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={{ ...NUIT }} env={0.15}><Mer frame={f} navire /></Scene3D>
      <Card k={pop(f, 8)} text="CAP SUR L'AMÉRIQUE" sub="juste à temps" y={240} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Là-bas, il finit par fabriquer de faux billets… Alcatraz. »
const BillPlan: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.55, 1.45, 0.4], [0.15, 1.05, -1.6], 42), cam([0.45, 1.4, 0.0], [0.15, 1.05, -1.6], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} k={{ kind: 'vienne', billets: true }} post={{ bloom: 0.5, bloomThreshold: 0.88 }} focus={head(VSEAT, 1.2)} acts={[{ who: 'victor', at: VSEAT, h: 1.55, pose: 'assis', expr: f < 20 ? 'malin' : 'grin', seed: 2, gest: 'clavier', tilt: -12 }]}>
        {Array.from({ length: 8 }, (_, i) => {
          const t = ((f / 40 + i / 8) % 1);
          return <Billets key={i} at={[[-0.75, -0.45, 0.75, 1.0][i % 4], 2.2 - t * 2.0, -1.9 - (i % 3) * 0.25]} rot={[t * 4 + i, i, t * 3]} s={1.6} n={1} />;
        })}
      </Pc>
      <Card k={pop(f, 8)} text="FAUX BILLETS" y={240} rot={3} />
    </AbsoluteFill>
  );
};
const Prison: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = move(cam([-50, 6, 20], [0, 16, -120], 40), cam([-30, 9, 0], [0, 17, -120], 40), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={{ ...NUIT, bloom: 0.8 }} env={0.15}><Mer frame={f} ile /></Scene3D>
      <Card k={pop(f, cue(16, 'alcatraz') - cue(16, 'termine'))} text="ALCATRAZ" sub="1935" y={240} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Cette histoire, on la connaît surtout par l'agent… qui l'a traqué. »
const BOOK: V3 = [0.55, TOP + 0.016, -1.7];
const Livre: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.55, TOP + 0.5, -1.35], [0.55, TOP, -1.72], 40), cam([0.55, TOP + 0.4, -1.45], [0.55, TOP, -1.72], 40), ease(f, 0, d));
  return <Pc c={c} f={f} k={{ kind: 'bureau', enseigne: 'U.S. SECRET SERVICE' }} focus={BOOK} post={{ focusRange: 0.3, bloom: 0.3 }} />;
};
const AGENT: V3 = [-0.2, 0.02, -2.35];
const Agent: React.FC<ShotProps> = ({ f, d }) => {
  const c = move(cam([0.3, 1.5, 0.4], [0, 1.25, -2.3], 42), cam([0.15, 1.45, -0.1], [-0.05, 1.25, -2.3], 42), ease(f, 0, d));
  return (
    <AbsoluteFill>
      <Pc c={c} f={f} k={{ kind: 'bureau', enseigne: 'U.S. SECRET SERVICE' }} focus={head(AGENT, 1.2)} acts={[{ who: 'agent', at: AGENT, h: 1.55, pose: 'assis', expr: f < 30 ? 'pense' : 'malin', seed: 8, gest: 'ecrit', tilt: -10 }]} />
      <NameTag k={pop(f, 6)} name="JAMES F. JOHNSON" role="services secrets américains" y={200} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Alors si un jour, un monsieur très bien habillé te glisse à l'oreille : » → boucle
const Fin: React.FC<ShotProps> = ({ f, d }) => {
  const t = ease(f, 0, d);
  const c = move(cam([0.05, 1.8, -1.0], [0, 1.65, -2.85], 40), OUV_A, t);
  return (
    <Pc c={c} f={f} focus={head(TETE)} acts={[
      victor(t < 0.5 ? 'clin' : 'malin', { tilt: t < 0.5 ? 14 : -8, gest: t < 0.5 ? 'doigt' : 'explique', talk: t > 0.6 }),
      ...reunion(['neutre', 'pense', 'neutre', 'neutre', 'blase']),
    ]} />
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  ouverture: Ouverture, demolie: Demolie, vendre: Vendre, paris: ParisPlan, crillon: Crillon, oreilles: Oreilles,
  fonctionnaire: Fonctionnaire, ministere: Ministere, vrai: Vrai, escroc: Escroc, journal: JournalPlan, fortune: Fortune,
  papier: Papier, entete: Entete, convoque: Convoque, disparaitre: Disparaitre, tonnes: Tonnes, chut: Chut,
  cible: Cible, andre: Andre, nom: Nom, femme: Femme, louche: Louche, confidence: Confidence, malpaye: Malpaye,
  potdevin: Potdevin, rassure: Rassure, forcement: Forcement, paie: Paie, file: File, semaines: Semaines, rien: Rien,
  plainte: Plainte, honte: Honte, revient: Revient, recommence: Recommence, police: Police, fuite: Fuite,
  billets: BillPlan, prison: Prison, livre: Livre, agent: Agent, fin: Fin,
};
