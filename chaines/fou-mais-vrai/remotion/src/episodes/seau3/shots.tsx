import React from 'react';
import { AbsoluteFill } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, lin, walkTo } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { Bam as Bam0, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Studio } from '../loto3/Decors';
import { Label } from '../hasard3/objets';
import { Rue, Bougie } from '../truie3/Decors';
import { Salle, TABLE_Y, TABLE_Z } from '../danse3/Decors';
import { Plaine } from '../legnano3/Decors';
import { Cavalier, Escadron, Fantassin, LanceSimple, Mur } from '../legnano3/objets';
import { LOOKS } from './cast';
import { AmbR, Camerino, MUR_H, PALIO_X, PUITS, RONDE_Z, Remparts, Stade, BUT_Z, VITRINE_AT } from './Decors';
import { Banniere, But, Cle, Etendard, FiletRoule, Ghirlandina, Livre, Plume, Seau, VitrineSeau } from './objets';

// Épisode « La guerre déclenchée pour un seau en bois » (Zappolino, 15 novembre 1325). Style v2 (comme tickets3).
// Gabarit « le cartel du musée » : l'étiquette de musée du seau (`Cartel` : MUSÉE DE MODÈNE · OBJET N° 1325, champ en
// rouge, valeur en gros, tampon en option) se remplit au fil de l'histoire : PROVENANCE, CAUSE DE LA GUERRE, RESTITUTION.
// Lieux : la plaine (Plaine de legnano3, Bolonais = miliciens à croix rouge, Modénais = tabards bleus et jaunes),
// l'enceinte de Bologne et sa porte (Remparts), la salle à fresques de Modène (Camerino), le studio (loto3), un
// terrain de foot (Stade), le cabinet du poète (Salle de danse3), la rue de Modène (Rue de truie3) et sa tour.

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });
type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };

const Pl: React.FC<SceneP & { soir?: boolean; terrain?: boolean }> = ({ c, f, focus, cInf, acts = [], children, soir = false, terrain = true }) => (
  <Scene3D cam={c} post={v2(soir ? 'dore' : 'jour', c, focus, cInf)} env={0.35}>
    <Plaine ambiance={soir ? 'soir' : 'jour'} terrain={terrain}>{children}</Plaine>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const GR: Record<AmbR, P['grade']> = { jour: 'jour', soir: 'dore', nuit: 'nuit', auj: 'jour' };
const Re: React.FC<SceneP & { amb?: AmbR; porte?: number; palio?: boolean; seau?: number | null; nom?: string }> = ({ c, f, focus, cInf, acts = [], children, amb = 'jour', porte, palio, seau, nom }) => (
  <Scene3D cam={c} post={v2(GR[amb], c, focus, cInf)} env={amb === 'nuit' ? 0.15 : 0.35}>
    <Remparts frame={f} amb={amb} porte={porte} palio={palio} seau={seau} nom={nom}>{children}</Remparts>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Ca: React.FC<SceneP & { glow?: number; cordon?: boolean }> = ({ c, f, focus, cInf, acts = [], children, glow = 0, cordon }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Camerino cordon={cordon}><VitrineSeau at={VITRINE_AT} glow={glow} />{children}</Camerino>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, cInf, acts = [], children, light }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Studio light={light ?? 1.2}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Sd: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.35}>
    <Stade>{children}</Stade>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Sa: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('nuit', c, focus, cInf)} env={0.2}>
    <Salle frame={f} nuit table />
    {children}
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Ru: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.35}>
    <Rue frame={f} />
    <Ghirlandina at={[0, 0, -66]} />
    {children}
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

// ---- repères
const H = 1.6;
const K = H / 385;
const faceCam = (c: CamSpec, p: V3) => Math.atan2(c.pos[0] - p[0], c.pos[2] - p[2]);
// Point du panneau d'un personnage (unités de marionnette : x vers la droite de l'image, y vers le bas), vu de `c`
const onBoard = (at: V3, c: CamSpec, x: number, y: number, fwd = 0.05): V3 => {
  const yaw = Math.atan2(c.pos[0] - at[0], c.pos[2] - at[2]);
  return [at[0] + Math.cos(yaw) * x * K + Math.sin(yaw) * fwd, at[1] - y * K, at[2] - Math.sin(yaw) * x * K + Math.cos(yaw) * fwd];
};
const Bam: React.FC<{ k: number; text: string; x?: number; y?: number; rot?: number }> = ({ k, text, x = 540, y = 1150, rot = -6 }) => <Bam0 k={k * Math.min(1, 9 / text.length)} text={text} x={x} y={y} rot={rot} />;
const HAUT = { l: { x: -74, y: -452 }, r: { x: 74, y: -452 } }; // bras levés qui tiennent le seau au-dessus de la tête
const DEVANT = { l: { x: -58, y: -168 }, r: { x: 58, y: -168 } }; // seau tenu devant la poitrine
const BRAS_LEVES = { l: { x: -120, y: -420 }, r: { x: 120, y: -430 } };
const COURT = { l: { x: -110, y: -330 }, r: { x: 110, y: -320 } };
const BLEU = '#2E5AA8';

// ---- cartons
// Promesse : visible dès l'image 0, le plus gros texte de la vidéo
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 200, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '10px 40px 16px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 80, lineHeight: 1.05, color: C.ink, letterSpacing: 2, whiteSpace: 'nowrap' }}>LE BUTIN DE GUERRE :</div>
    <div style={{ fontWeight: 1000, fontSize: 112, lineHeight: 1.0, color: '#C8302A', letterSpacing: 2, whiteSpace: 'nowrap', WebkitTextStroke: `4px ${C.ink}` }}>UN SEAU EN BOIS</div>
  </div>
);
const Tampon: React.FC<{ k: number; text: string; color: string; rot: number; x: number; y: number; size?: number }> = ({ k, text, color, rot, x, y, size = 60 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${1 + (1 - Math.min(1, k)) * 1.2})`, opacity: Math.min(1, k * 1.5), border: `7px solid ${color}`, borderRadius: 12, padding: '2px 18px', color, fontWeight: 1000, fontSize: size, whiteSpace: 'nowrap', background: 'rgba(244,238,220,0.7)', letterSpacing: 2 }}>{text}</div>
  );
// Cartel de musée (gabarit de l'épisode) : un champ en rouge, la valeur en gros, un tampon en option
const Cartel: React.FC<{ k: number; champ: string; valeur: string; kv?: number; tampon?: string; kt?: number; tc?: string }> = ({ k, champ, valeur, kv = 1, tampon, kt = 0, tc = '#C8302A' }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: 195, width: 880, transform: `translate(-50%, 0) rotate(-2deg) scale(${k})`, transformOrigin: '50% 0', fontFamily: FONT }}>
      <div style={{ position: 'relative', background: '#F6F0E0', border: `8px solid ${C.ink}`, borderRadius: 14, boxShadow: '0 12px 0 rgba(0,0,0,0.4)', overflow: 'hidden' }}>
        <div style={{ background: '#2A1C14', color: '#F4EEDC', fontWeight: 1000, fontSize: 38, padding: '8px 26px', display: 'flex', justifyContent: 'space-between', letterSpacing: 2 }}>
          <span>MUSÉE DE MODÈNE</span><span style={{ color: '#E8C048' }}>OBJET N° 1325</span>
        </div>
        <div style={{ padding: '6px 26px 4px', fontWeight: 1000, fontSize: 36, color: '#5A4A3A', letterSpacing: 2 }}>SEAU EN BOIS · ZAPPOLINO</div>
        <div style={{ height: 6, margin: '0 26px', background: '#C8A048', borderRadius: 3 }} />
        <div style={{ padding: '8px 26px 18px' }}>
          <div style={{ fontWeight: 1000, fontSize: 46, color: '#C8302A', letterSpacing: 2 }}>{champ} :</div>
          <div style={{ fontWeight: 1000, fontSize: Math.min(100, 1180 / valeur.length), lineHeight: 1.05, color: C.ink, whiteSpace: 'nowrap', opacity: Math.min(1, kv * 1.5), transform: `scale(${0.6 + 0.4 * Math.min(1, kv)})`, transformOrigin: '0 50%' }}>{kv > 0 ? valeur : ' '}</div>
        </div>
        {tampon && <Tampon k={kt} text={tampon} color={tc} rot={-8} x={640} y={250} size={56} />}
      </div>
    </div>
  );
const NameTag: React.FC<{ k: number; name: string; role: string; y?: number }> = ({ k, name, role, y = 230 }) =>
  k <= 0 ? null : (
    <div style={{ position: 'absolute', left: 540, top: y, transform: `translate(-50%, 0) rotate(-3deg) scale(${k})`, transformOrigin: '50% 0', background: '#F4EEDC', border: `6px solid ${C.ink}`, borderRadius: 14, padding: '14px 30px 12px', textAlign: 'center', boxShadow: '0 10px 0 rgba(0,0,0,0.35)', fontFamily: FONT }}>
      <div style={{ fontWeight: 1000, fontSize: 70, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ fontWeight: 1000, fontSize: 44, color: '#B8402A', whiteSpace: 'nowrap' }}>{role}</div>
    </div>
  );

// Borne-frontière
const Borne: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[0.36, 0.9, 0.26]} /><meshStandardMaterial color="#C8BCA4" roughness={0.95} /></mesh>
    <mesh position={[0, 0.93, 0]}><boxGeometry args={[0.4, 0.06, 0.3]} /><meshStandardMaterial color="#B0A48C" roughness={0.95} /></mesh>
  </group>
);
// Armée de Bologne : rangs de fantassins (presque droits) face à +z, front en z ≈ zf
const Bolonais: React.FC<{ zf: number; x?: number; arc?: number; n?: number }> = ({ zf, x = 0, arc = 0.3, n = 3 }) => (
  <>{Array.from({ length: n }, (_, i) => <Mur key={i} centre={[x, 0, zf - 46 - i * 3.4]} r0={46} rangs={3} a0={-arc} a1={arc} pas={0.9} />)}</>
);

// ===== L0 — « Deux mille morts, et le trophée, c'est un seau. » (soir de bataille : le seau brandi)
const SOLDAT: V3 = [0, 0, 0];
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.25, 1.05, 4.3], [0, 1.85, 0], 46, -4) }, { at: d, c: cam([0.2, 1.05, 3.9], [0, 1.85, 0], 46, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl soir c={c} f={f} acts={[
        { who: 'mod1', at: SOLDAT, h: H, expr: 'joie', seed: 1, hands: HAUT, tilt: -6 },
        { who: 'mod2', at: [-1.3, 0, -1.8], h: H, expr: 'rire', seed: 3, hands: BRAS_LEVES, laugh: true },
        { who: 'mod3', at: [1.35, 0, -2.0], h: H, expr: 'grin', seed: 5, hands: { l: { x: -60, y: -260 }, r: { x: 130, y: -440 } }, tilt: 8 },
      ]}>
        <Seau at={onBoard(SOLDAT, c, 0, -440, 0.08)} s={1.6} rot={[0.12, 0, 0]} />
        <Banniere at={[1.0, 0, 1.0]} ry={0.4} />
        <Banniere at={[-1.6, 0, 0.4]} ry={-2.4} s={0.9} />
        <LanceSimple at={[-0.6, 0.04, 1.5]} rot={[Math.PI / 2 - 0.02, 0, 1.3]} L={3} />
        <Etendard at={[-2.4, 0, -3.2]} f={f} camp="modene" h={3.6} />
        <Etendard at={[2.6, 0, -3.6]} f={f + 20} camp="modene" h={3.4} />
      </Pl>
      <Promesse />
    </AbsoluteFill>
  );
};
const Trophee: React.FC<ShotProps> = ({ f, d, cue }) => {
  const se = cue(0, 'seau');
  const c = punch(keys(f, [{ at: 0, c: cam([0.35, 2.05, 2.6], [0, 2.22, 0], 40, 4) }, { at: d, c: cam([0.3, 2.05, 2.45], [0, 2.22, 0], 40, 5), dur: d }], 0.003), f, se);
  return (
    <AbsoluteFill>
      <Pl soir c={c} f={f} focus={[0, 2.1, 0]} cInf={12} acts={[
        { who: 'mod1', at: SOLDAT, h: H, expr: f >= se ? 'grin' : 'joie', seed: 1, hands: HAUT, tilt: f >= se ? 10 : -4 },
      ]}>
        <Seau at={onBoard(SOLDAT, c, 0, -440, 0.08)} s={1.6} rot={[0.12, 0, 0]} />
        <Etendard at={[-2.0, 0, -3.2]} f={f} camp="modene" h={3.6} />
      </Pl>
      <Promesse />
      <Bam k={pop(f, se)} text="UN SEAU ?!" y={1180} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L1 — « Et la ville qui l'a pris ne l'a jamais rendu, depuis sept cents ans. » (la vitrine, le gardien)
const GARDE: V3 = [0.78, 0, -0.75];
const Musee: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.25, 1.55, 3.3], [0.25, 1.3, -1.1], 44, 0) }, { at: d, c: cam([0.25, 1.52, 3.0], [0.25, 1.3, -1.1], 44, 2), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} glow={1.2} acts={[{ who: 'gardien', at: GARDE, h: H, expr: 'malin', seed: 2, gest: 'bras', tilt: 6, look: { x: -0.4, y: 0 } }]} />
      <Promesse />
    </AbsoluteFill>
  );
};
const Jamais: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ja = cue(1, 'jamais');
  const sa = cue(1, 'sept');
  const c = punch(keys(f, [{ at: 0, c: cam([1.05, 1.55, 1.25], [0.72, 1.4, -0.75], 40, -3) }, { at: d, c: cam([1.0, 1.55, 1.1], [0.72, 1.4, -0.75], 40, -4), dur: d }], 0.003), f, sa);
  const non = Math.sin(f / 2.6) * 11 * (f >= ja ? 1 : 0) * Math.max(0, 1 - (f - ja) / 30);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} focus={[0.72, 1.4, -0.75]} cInf={13} acts={[{ who: 'gardien', at: GARDE, h: H, expr: 'malin', seed: 2, gest: 'doigt', tilt: 5 + non, look: { x: -0.2, y: 0 } }]} />
      <Promesse />
      <Bam k={pop(f, sa)} text="700 ANS" y={1180} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L2 — « En 1325, Modène et Bologne, deux villes voisines d'Italie, se détestent. » (borne-frontière)
const Voisins: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mo = cue(2, 'modène');
  const bo = cue(2, 'bologne');
  const c = keys(f, [{ at: 0, c: cam([0, 1.45, 4.2], [0, 1.2, 0], 44, 0) }, { at: d, c: cam([0, 1.45, 3.8], [0, 1.2, 0], 44, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} terrain={false} acts={[
        { who: 'mod1', at: [-0.62, 0, 0], h: H, expr: f >= mo ? 'malin' : 'neutre', seed: 1, gest: f >= mo && f < bo ? 'montreD' : 'hanches', tilt: 6, look: { x: 1, y: 0 } },
        { who: 'mil1', at: [0.62, 0, 0], h: H, expr: f >= bo ? 'colere' : 'neutre', seed: 2, gest: 'bras', tilt: -6, look: { x: -1, y: 0 } },
      ]}>
        <Borne at={[0, 0, -0.5]} />
        <Etendard at={[-1.8, 0, -1.6]} f={f} camp="modene" />
        <Etendard at={[1.4, 0, -1.6]} f={f + 15} camp="bologne" />
      </Pl>
      <Card k={pop(f, 2)} text="ITALIE, 1325" sub="Modène · Bologne" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Deteste: React.FC<ShotProps> = ({ f, d, cue }) => {
  const de = cue(2, 'détestent');
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 1.45, 2.3], [0, 1.35, 0], 42, 4) }, { at: d, c: cam([0, 1.45, 2.1], [0, 1.35, 0], 42, 5), dur: d }], 0.003), f, [{ at: de, amp: 2.2 }]);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} terrain={false} focus={[0, 1.4, 0]} cInf={12} acts={[
        { who: 'mod1', at: [-0.4, 0, 0], h: H, expr: 'colere', seed: 1, gest: 'doigt', tilt: 10, look: { x: 1, y: 0 }, flush: f >= de ? 1 : 0.3 },
        { who: 'mil1', at: [0.4, 0, 0], h: H, expr: 'colere', seed: 2, gest: 'hanches', tilt: -10, look: { x: -1, y: 0 }, flush: f >= de ? 1 : 0.3 },
      ]}>
        <Borne at={[0, 0, -0.7]} />
      </Pl>
      <Bam k={pop(f, de)} text="GRRR !" y={1150} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Mais cet automne-là, des traîtres livrent un château bolonais à Modène. » (de nuit, la porte s'ouvre)
const TRAITRE: V3 = [0.7, 0, -5.0];
const Chateau: React.FC<ShotProps> = ({ f, d, cue }) => {
  const li = cue(3, 'livrent');
  const c = keys(f, [{ at: 0, c: cam([1.5, 1.9, 2.6], [0.1, 2.5, -6], 46, 0) }, { at: d, c: cam([1.4, 1.85, 2.0], [0.1, 2.4, -6], 46, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Re amb="nuit" porte={1 - lin(f, 4, li + 6)} seau={null} c={c} f={f} acts={[
        { who: 'traitre', at: TRAITRE, h: H, expr: 'sournois', seed: 4, gest: 'invite', tilt: 8 },
        { who: 'mod2', at: walkTo([-1.0, 0, -1.4], [-0.5, 0, -3.6], f, 0, d), h: H, expr: 'malin', seed: 1, walk: true, look: { x: 0.6, y: -0.2 } },
        { who: 'mod1', at: walkTo([-1.5, 0, -0.4], [-1.0, 0, -2.4], f, 0, d), h: H, expr: 'sournois', seed: 3, walk: true, look: { x: 0.6, y: -0.2 } },
      ]} />
      <Card k={pop(f, 3)} text="MONTEVEGLIO" sub="un château de Bologne" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Traitres: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mo = cue(3, 'modène');
  const c = keys(f, [{ at: 0, c: cam([1.1, 1.6, -2.7], [0.6, 1.4, -5.0], 42, -4) }, { at: d, c: cam([1.0, 1.6, -3.0], [0.6, 1.4, -5.0], 42, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Re amb="nuit" porte={0} seau={null} c={c} f={f} focus={[0.6, 1.4, -5]} cInf={13} acts={[
        { who: 'traitre', at: TRAITRE, h: H, expr: f >= mo ? 'clin' : 'sournois', seed: 4, gest: f >= mo ? 'invite' : 'doigt', tilt: f >= mo ? 12 : 4, look: { x: 0.4, y: 0 } },
      ]}>
        <Cle at={onBoard(TRAITRE, c, 85, -250, 0.12)} rot={[0, 0, 0.3]} s={1.4} />
      </Re>
      <Bam k={pop(f, mo)} text="PSST !" y={1150} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Donc Bologne lève une armée énorme : des dizaines de milliers d'hommes, contre sept mille. »
const Armee: React.FC<ShotProps> = ({ f, d, cue }) => {
  const en = cue(4, 'énorme');
  const c = punch(keys(f, [{ at: 0, c: cam([7, 6.5, 10], [0, 1.2, -10], 46, 0) }, { at: d, c: cam([6.5, 6.2, 9], [0, 1.2, -10], 46, 2), dur: d }], 0.002), f, en, 30, 0.004);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} terrain={false}>
        <Bolonais zf={-3} n={4} arc={0.32} />
        <Etendard at={[-3, 0, -6]} f={f} camp="bologne" h={4.4} />
        <Etendard at={[4, 0, -7]} f={f + 10} camp="bologne" h={4.4} />
        <Escadron at={[0, 0, -22]} f={f} camp="milan" rows={2} cols={8} galop={0} />
      </Pl>
      <Card k={pop(f, 2)} text="L'ARMÉE DE BOLOGNE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Contre: React.FC<ShotProps> = ({ f, d, cue }) => {
  const se = cue(4, 'sept');
  const c = keys(f, [{ at: 0, c: cam([0, 2.1, 5.0], [0, 0.75, -0.6], 44, 0) }, { at: d, c: cam([0, 2.05, 4.7], [0, 0.75, -0.6], 44, -3), dur: d }], 0.003);
  const grid: V3[] = [];
  for (let r = 0; r < 7; r++) for (let k = 0; k < 6; k++) grid.push([-1.08 + k * 0.19 + (r % 2) * 0.09, 0, 0.05 - r * 0.26]);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <group scale={0.36}>{grid.map((p, i) => <Fantassin key={i} at={[p[0] / 0.36, 0, p[2] / 0.36]} seed={i * 1.3} lance={false} />)}</group>
        {f >= se - 4 && <group position={[0.62, 0, -0.5]} scale={0.36}>
          <Cavalier at={[0, 0, 0]} ry={-Math.PI / 2} f={f} camp="empire" tabard={BLEU} galop={0} lance={false} />
          <Cavalier at={[0.6, 0, -2.2]} ry={-Math.PI / 2} f={f} camp="empire" tabard={BLEU} galop={0} lance={false} seed={2} />
        </group>}
        <Label at={[-0.6, 1.25, -0.6]} text="BOLOGNE" sub="20 000 À 32 000" color="#F4F1EA" s={0.62} />
        <Label at={[0.66, 1.25, -0.6]} text="MODÈNE" sub="7 000" color="#F5D33A" s={pop(f, se) * 0.62} />
      </St>
    </AbsoluteFill>
  );
};

// ===== L5 — « Mais Modène a des cavaliers de métier, et un chef rusé. »
const Cavaliers: React.FC<ShotProps> = ({ f, d }) => {
  const x0 = (7 * f) / 30;
  const c = keys(f, [{ at: 0, c: cam([x0 + 3.4, 1.4, 5.2], [x0 + 0.2, 1.5, -3], 46, -4) }], 0);
  return (
    <AbsoluteFill>
      <Pl c={{ ...c, pos: [x0 + 3.4, 1.4, 5.2 - f * 0.01], look: [x0 + 0.2, 1.5, -3] }} f={f} terrain={false}>
        <Escadron at={[0, 0, -3]} ry={Math.PI / 2} f={f} camp="empire" rows={3} cols={3} dx={2.3} dz={3.6} v={7} tabards={[BLEU]} />
      </Pl>
      <Card k={pop(f, 3)} text="CAVALIERS DE MÉTIER" sub="des mercenaires" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Chef: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ru = cue(5, 'rusé');
  const at: V3 = [0, 0, 0];
  const c = punch(keys(f, [{ at: 0, c: cam([0.35, 1.6, 2.6], [0, 1.4, 0], 40, 3) }, { at: d, c: cam([0.3, 1.6, 2.4], [0, 1.4, 0], 40, 4), dur: d }], 0.003), f, ru);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} terrain={false} focus={[0, 1.4, 0]} cInf={12} acts={[
        { who: 'passerino', at, h: H, expr: f >= ru ? 'clin' : 'malin', seed: 6, gest: 'menton', tilt: f >= ru ? 12 : -6, look: { x: 0.3, y: 0 } },
      ]}>
        <Etendard at={[-1.3, 0, -1.6]} f={f} camp="modene" h={3.6} />
      </Pl>
      <NameTag k={pop(f, 2)} name="PASSERINO" role="seigneur de Modène" />
    </AbsoluteFill>
  );
};

// ===== L6 — « À Zappolino, ses cavaliers contournent les Bolonais et les prennent à revers. » (vue d'en haut)
const Revers: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(6, 'contournent');
  const c = keys(f, [{ at: 0, c: cam([22, 16, 14], [0, 0, -12], 44, 0) }, { at: d, c: cam([20, 15, 12], [0, 0, -12], 44, 2), dur: d }], 0.002);
  const t = Math.max(0, f - co);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f}>
        <Bolonais zf={-3} n={3} arc={0.22} />
        <Etendard at={[0, 0, -7]} f={f} camp="bologne" h={4.4} />
        {/* les cavaliers de Modène arrivent par l'arrière (de -z vers +z) */}
        <Escadron at={[-4, 0, -34 + Math.min(t, 80) * 0.18]} f={f} camp="empire" rows={2} cols={6} dx={2.2} dz={3.4} tabards={[BLEU]} />
      </Pl>
      <Card k={pop(f, 2)} text="ZAPPOLINO" sub="15 novembre 1325" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Surprise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(6, 'revers');
  const at: V3 = [0, 0, 0];
  const c = kicks(keys(f, [{ at: 0, c: cam([0.3, 1.5, 2.6], [0, 1.4, 0], 42, -3) }, { at: d, c: cam([0.25, 1.5, 2.4], [0, 1.4, 0], 42, -5), dur: d }], 0.003), f, [{ at: re, amp: 2.5 }]);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} terrain={false} acts={[
        { who: 'mil2', at, h: H, expr: f >= re ? 'choc' : 'neutre', seed: 3, gest: f >= re ? 'leve' : 'bras', tilt: f >= re ? -10 : 0, look: { x: -0.8, y: -0.2 } },
      ]}>
        <Escadron at={[-14 + (f * 9) / 30, 0, -6]} ry={Math.PI / 2} f={f} camp="empire" rows={2} cols={2} dx={2.2} dz={3.6} tabards={[BLEU]} />
        <Fantassin at={[-1.6, 0, -1.6]} seed={3} />
        <Fantassin at={[1.7, 0, -2.0]} seed={5} />
      </Pl>
      <Bam k={pop(f, re)} text="PAR DERRIÈRE !" y={1160} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L7 — « En deux heures, c'est la débandade. » (les Bolonais s'enfuient vers la caméra)
const Debandade: React.FC<ShotProps> = ({ f, d, cue }) => {
  const db = cue(7, 'débandade');
  const he = cue(7, 'heures');
  const z = (2.2 * f) / 30;
  const c = keys(f, [{ at: 0, c: cam([0.4, 1.7, 5.5 + z], [0, 1.2, z - 1], 46, 4) }], 0);
  return (
    <AbsoluteFill>
      <Pl c={{ ...c, pos: [0.4, 1.7, 5.5 + z], look: [0, 1.2, z - 1] }} f={f} terrain={false} acts={[
        { who: 'mil1', at: [-0.7, 0, z - 0.4], h: H, expr: 'peur', seed: 1, hands: COURT, walk: true, tilt: 8 },
        { who: 'mil3', at: [0.65, 0, z - 1.4], h: H, expr: 'peur', seed: 4, hands: COURT, walk: true, tilt: -8 },
        { who: 'mil4', at: [-0.2, 0, z - 2.8], h: H, expr: 'choc', seed: 6, hands: BRAS_LEVES, walk: true },
      ]}>
        <Escadron at={[0, 0, -9 + (3.0 * f) / 30]} f={f} camp="empire" rows={1} cols={4} dx={2.4} tabards={[BLEU]} />
        <Banniere at={[1.1, 0, 2.2]} ry={0.8} s={0.8} />
        <Banniere at={[-1.0, 0, 4.4]} ry={2.2} s={0.8} />
      </Pl>
      <Card k={pop(f, he - 6)} text="EN 2 HEURES" y={250} rot={3} />
      <Bam k={pop(f, db)} text="DÉBANDADE !" y={1160} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Les Modénais poursuivent les fuyards jusqu'aux murs de Bologne. »
const Poursuite: React.FC<ShotProps> = ({ f, d }) => {
  const z = -(2.6 * f) / 30;
  const c = cam([1.2, 1.7, -2.6 + z * 0.3], [0, 1.6, 8], 46, -3);
  return (
    <AbsoluteFill>
      <Re amb="soir" seau={1.25} c={c} f={f} acts={[
        { who: 'mil1', at: [-0.45, 0, 3.4 + z], h: H, expr: 'peur', seed: 1, hands: COURT, walk: true, tilt: 8 },
        { who: 'mil3', at: [0.6, 0, 5.0 + z], h: H, expr: 'choc', seed: 4, hands: BRAS_LEVES, walk: true, tilt: -8 },
      ]}>
        <Escadron at={[0, 0, 13 + z * 1.05]} ry={Math.PI} f={f} camp="empire" rows={2} cols={3} dx={2.4} tabards={[BLEU]} />
      </Re>
      <Card k={pop(f, 3)} text="BOLOGNE" sub="le soir même" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Murs: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mu = cue(8, 'murs');
  const c = keys(f, [{ at: 0, c: cam([0.8, 2.0, 7.0], [0, 10.4, -6], 58, 0) }, { at: d, c: cam([0.7, 2.0, 6.4], [0, 10.6, -6], 58, 2), dur: d }], 0.003);
  const TOP = 15.6;
  return (
    <AbsoluteFill>
      <Re amb="soir" seau={1.25} porte={lin(f, mu - 4, mu + 22)} c={c} f={f} acts={[
        { who: 'ville1', at: [-2.6, TOP, -6.9], h: H, expr: 'peur', seed: 1, gest: 'tete' },
        { who: 'mil2', at: [-0.9, TOP, -6.9], h: H, expr: 'choc', seed: 2, hands: BRAS_LEVES },
        { who: 'ville2', at: [0.9, TOP, -6.9], h: H, expr: 'inquiet', seed: 3, gest: 'menton' },
        { who: 'mil4', at: [2.6, TOP, -6.9], h: H, expr: 'colere', seed: 4, gest: 'doigt' },
      ]} />
      <Bam k={pop(f, mu + 8)} text="BOUM !" y={1160} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Et sous les remparts, ils organisent une course, pour la honte éternelle de Bologne. »
const Course: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(9, 'course');
  const x = 6 - (5.2 * f) / 30;
  const cp: V3 = [x + 1.6, 3.0, 10.5];
  const c = { ...cam(cp, [x - 1.6, 4.6, -4], 46, 3) };
  return (
    <AbsoluteFill>
      <Re amb="soir" palio seau={1.25} c={c} f={f} acts={[
        { who: 'ville1', at: [-8, MUR_H, RONDE_Z], h: H, expr: 'colere', seed: 1, gest: 'doigt' },
        { who: 'mil2', at: [-10, MUR_H, RONDE_Z], h: H, expr: 'gene', seed: 2, gest: 'tete' },
        { who: 'ville2', at: [-12, MUR_H, RONDE_Z], h: H, expr: 'colere', seed: 3, gest: 'bras' },
      ]}>
        {[0, 1, 2].map((i) => (
          <Cavalier key={i} at={[x - 0.2 + i * 1.6 - Math.sin(f / 9 + i) * 0.4, 0, -0.4 - i * 1.4]} ry={-Math.PI / 2} f={f} camp="empire" tabard={i === 1 ? '#E8B830' : BLEU} seed={i * 2.3} speed={1.2} lance={false} />
        ))}
      </Re>
      <Card k={pop(f, co)} text="UNE COURSE" sub="sous les murs de Bologne" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Honte: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ho = cue(9, 'honte');
  const c = punch(keys(f, [{ at: 0, c: cam([-10.0, MUR_H + 0.9, -4.6], [-10.0, MUR_H + 1.25, RONDE_Z], 40, -4) }, { at: d, c: cam([-10.0, MUR_H + 0.9, -4.9], [-10.0, MUR_H + 1.25, RONDE_Z], 40, -5), dur: d }], 0.003), f, ho);
  return (
    <AbsoluteFill>
      <Re amb="soir" palio seau={1.25} c={c} f={f} focus={[-10, MUR_H + 1.2, RONDE_Z]} cInf={12} acts={[
        { who: 'ville1', at: [-10.32, MUR_H, RONDE_Z], h: H, expr: f >= ho ? 'gene' : 'colere', seed: 1, gest: 'tete', flush: f >= ho ? 1 : 0.4, tilt: -8 },
        { who: 'mil2', at: [-9.7, MUR_H, RONDE_Z - 0.35], h: H, expr: 'colere', seed: 2, gest: 'doigt', tilt: 8, flush: 0.6 },
      ]} />
      <Card k={pop(f, ho - 4)} text="« HONTE ÉTERNELLE »" sub="à Bologne — chronique de Modène" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Puis, près d'une porte de la ville, ils décrochent le seau d'un puits, et le rapportent chez eux. »
const Puits: React.FC<ShotProps> = ({ f, d, cue }) => {
  const po = cue(10, 'porte');
  const at = walkTo([6.6, 0, -1.4], [5.3, 0, -2.6], f, 0, d);
  const c = keys(f, [{ at: 0, c: cam([5.3, 1.8, 2.4], [4.3, 1.7, -3.8], 44, 0) }, { at: po, c: cam([5.4, 1.7, 1.6], [4.4, 1.6, -3.6], 44, 3) }], 0.003);
  return (
    <AbsoluteFill>
      <Re amb="soir" seau={1.25} c={c} f={f} acts={[
        { who: 'mod1', at, h: H, expr: 'malin', seed: 1, walk: f < d - 6, gest: 'menton', look: { x: -0.8, y: 0 } },
      ]} />
      <Card k={pop(f, po)} text="PORTE SAN FELICE" sub="Bologne" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const MOD_P: V3 = [5.25, 0, -2.55];
const Decroche: React.FC<ShotProps> = ({ f, d, cue }) => {
  const se = cue(10, 'seau');
  const c = keys(f, [{ at: 0, c: cam([5.0, 1.5, -0.2], [5.0, 1.25, -2.7], 42, 3) }, { at: d, c: cam([5.0, 1.5, -0.4], [5.0, 1.25, -2.7], 42, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Re amb="soir" seau={null} c={c} f={f} focus={[5.1, 1.3, -2.6]} cInf={12} acts={[
        { who: 'mod1', at: MOD_P, h: H, expr: f >= se ? 'grin' : 'malin', seed: 1, hands: DEVANT, tilt: f >= se ? 10 : 0, look: { x: -0.3, y: 0.2 } },
      ]}>
        <Seau at={onBoard(MOD_P, c, 0, -150, 0.16)} s={1.05} rot={[0.1, 0, 0]} />
      </Re>
      <Cartel k={pop(f, 2)} champ="PROVENANCE" valeur="UN PUITS DE BOLOGNE" kv={pop(f, se)} />
    </AbsoluteFill>
  );
};
const Retour: React.FC<ShotProps> = ({ f, d }) => {
  const at = walkTo([0, 0, -3.4], [0, 0, -0.8], f, 0, d);
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.5, 3.8], [0, 2.0, -2], 48, -3) }, { at: d, c: cam([0.3, 1.5, 4.8], [0, 2.0, -1], 48, -4), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[
        { who: 'mod1', at, h: H, expr: 'joie', seed: 1, hands: HAUT, walk: true },
        { who: 'ville1', at: [-1.45, 0, -1.2], h: H, expr: 'rire', seed: 2, hands: BRAS_LEVES, laugh: true },
        { who: 'ville2', at: [1.5, 0, -1.6], h: H, expr: 'joie', seed: 3, hands: BRAS_LEVES },
        { who: 'mod3', at: [1.2, 0, -4.4], h: H, expr: 'grin', seed: 4, gest: 'leve' },
      ]}>
        <Seau at={onBoard(at, c, 0, -440, 0.08)} s={1.6} rot={[0.12, 0, 0]} />
        <Etendard at={[-2.2, 0, -3.6]} f={f} camp="modene" h={3.4} />
      </Ru>
      <Card k={pop(f, 3)} text="MODÈNE" sub="retour en héros" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L11 — « En fait, le seau n'a déclenché aucune guerre : il a été volé après la bataille. » (studio)
const Socle: React.FC<{ at: V3; h?: number }> = ({ at, h = 0.8 }) => <mesh position={[at[0], h / 2, at[2]]}><cylinderGeometry args={[0.3, 0.36, h, 16]} /><meshStandardMaterial color="#2A2A3A" roughness={0.6} /></mesh>;
const EnFait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const au = cue(11, 'aucune');
  const c = punch(keys(f, [{ at: 0, c: cam([0, 1.25, 2.4], [0, 0.98, 0], 40, 0) }, { at: d, c: cam([0, 1.25, 2.2], [0, 0.98, 0], 40, 3), dur: d }], 0.003), f, au);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={1.2}>
        <Socle at={[0, 0, 0]} />
        <Seau at={[0, 0.8, 0]} s={1.5} rot={[0, f * 0.02, 0]} glow={1.2} />
      </St>
      <Cartel k={pop(f, 1)} champ="CAUSE DE LA GUERRE" valeur="AUCUNE" kv={pop(f, au)} tampon="LÉGENDE" kt={pop(f, au + 8)} />
    </AbsoluteFill>
  );
};
const Apres: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ap = cue(11, 'après');
  const c = keys(f, [{ at: 0, c: cam([0, 1.9, 4.4], [0, 0.95, 0], 44, 0) }, { at: d, c: cam([0, 1.85, 4.1], [0, 0.95, 0], 44, 2), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        <Socle at={[-0.55, 0, 0]} h={0.6} />
        <LanceSimple at={[-0.55, 0.62, 0.05]} rot={[-Math.PI / 2 + 0.5, 0.6, 0]} L={1.1} />
        <LanceSimple at={[-0.55, 0.62, 0.05]} rot={[-Math.PI / 2 + 0.5, -0.6, 0]} L={1.1} />
        <Socle at={[0.55, 0, 0]} h={0.6} />
        {f >= ap - 3 && <Seau at={[0.55, 0.6, 0]} s={1.3} rot={[0, 0.5, 0]} />}
        <Label at={[-0.48, 1.5, 0]} text="1. LA BATAILLE" color="#F4F1EA" s={0.42} />
        <Label at={[0.48, 1.5, 0]} text="2. LE SEAU" color="#F5D33A" s={pop(f, ap) * 0.42} />
      </St>
      <Bam k={pop(f, ap)} text="APRÈS !" y={1170} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L12 — « C'est comme repartir du stade adverse avec le filet du but : le match était déjà gagné. »
const Stade1: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fi = cue(12, 'filet');
  const at = walkTo([0.3, 0, BUT_Z + 2.2], [0.1, 0, BUT_Z + 4.6], f, 0, d);
  const c = keys(f, [{ at: 0, c: cam([1.0, 1.5, BUT_Z + 8.6], [0.2, 1.35, BUT_Z + 2], 44, 0) }, { at: d, c: cam([0.9, 1.5, BUT_Z + 8.9], [0.2, 1.35, BUT_Z + 3.4], 44, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Sd c={c} f={f} acts={[{ who: 'fan', at, h: H, expr: f >= fi ? 'grin' : 'malin', seed: 2, hands: { l: { x: -60, y: -150 }, r: { x: 85, y: -195 } }, walk: true, tilt: 6 }]}>
        <But at={[0, 0, BUT_Z]} filet={false} />
        <FiletRoule at={onBoard(at, c, 75, -200, 0.12)} rot={[0, faceCam(c, at), Math.PI / 2]} s={0.75} />
      </Sd>
      <Card k={pop(f, 2)} text="LE DERBY" sub="à l'extérieur" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Gagne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ga = cue(12, 'gagné');
  const at: V3 = [0, 0, BUT_Z + 4.8];
  const c = punch(keys(f, [{ at: 0, c: cam([0.4, 1.55, BUT_Z + 7.3], [0, 1.4, BUT_Z + 4.8], 42, -4) }, { at: d, c: cam([0.35, 1.55, BUT_Z + 7.1], [0, 1.4, BUT_Z + 4.8], 42, -5), dur: d }], 0.003), f, ga);
  return (
    <AbsoluteFill>
      <Sd c={c} f={f} focus={[0, 1.4, BUT_Z + 4.8]} cInf={12} acts={[{ who: 'fan', at, h: H, expr: f >= ga ? 'rire' : 'grin', seed: 2, hands: { l: { x: -60, y: -150 }, r: { x: 85, y: -195 } }, laugh: f >= ga, tilt: 8 }]}>
        <But at={[0, 0, BUT_Z]} filet={false} />
        <FiletRoule at={onBoard(at, c, 75, -200, 0.12)} rot={[0, faceCam(c, at), Math.PI / 2]} s={0.75} />
      </Sd>
      <Card k={pop(f, 2)} text="SCORE : 3 – 0" sub="match déjà gagné" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Le mythe vient d'un poème comique de 1622, où deux villes s'entretuent pour un seau. »
const POETE: V3 = [0, 0, TABLE_Z - 0.6];
const Poete: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(13, 'comique');
  const c = keys(f, [{ at: 0, c: cam([0.45, 1.7, 0.9], [0, 1.25, TABLE_Z - 0.3], 42, 0) }, { at: d, c: cam([0.4, 1.68, 0.5], [0, 1.25, TABLE_Z - 0.3], 42, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Sa c={c} f={f} acts={[{ who: 'tassoni', at: POETE, h: H, expr: f >= co ? 'rire' : 'malin', seed: 3, gest: 'ecrit', laugh: f >= co, tilt: 6 }]}>
        <Livre at={[0, TABLE_Y + 0.012, TABLE_Z + 0.05]} />
        <Plume at={[0.3, TABLE_Y + 0.02, TABLE_Z + 0.05]} rot={[0, 0, -0.4]} />
        <Bougie at={[-0.5, TABLE_Y, TABLE_Z]} f={f} />
      </Sa>
      <NameTag k={pop(f, 2)} name="ALESSANDRO TASSONI" role="poète · 1622" />
    </AbsoluteFill>
  );
};
const Epopee: React.FC<ShotProps> = ({ f, d, cue }) => {
  const en = cue(13, "s'entretuent");
  const tug = Math.sin(f / 4) * 0.08;
  const c = kicks(keys(f, [{ at: 0, c: cam([0, 1.4, 3.6], [0, 1.2, 0], 44, -3) }, { at: d, c: cam([0, 1.4, 3.3], [0, 1.2, 0], 44, -5), dur: d }], 0.003), f, [{ at: en, amp: 2 }]);
  return (
    <AbsoluteFill style={{ filter: 'sepia(0.75) saturate(0.85) contrast(1.05)' }}>
      <Pl c={c} f={f} terrain={false} acts={[
        { who: 'mod1', at: [-0.46 + tug, 0, 0], h: H, expr: 'colere', seed: 1, hands: { l: { x: 30, y: -215 }, r: { x: 90, y: -220 } }, lean: -8, look: { x: 1, y: 0 } },
        { who: 'mil1', at: [0.46 + tug, 0, 0], h: H, expr: 'colere', seed: 2, hands: { l: { x: -90, y: -220 }, r: { x: -30, y: -215 } }, lean: 8, look: { x: -1, y: 0 } },
      ]}>
        <Seau at={[tug - 0.17, 0.78, 0.12]} s={1.05} rot={[0, 0, -Math.PI / 2]} />
        <Escadron at={[-10, 0, -14]} ry={Math.PI / 2} f={f} camp="empire" rows={1} cols={3} tabards={[BLEU]} />
        <Escadron at={[10, 0, -16]} ry={-Math.PI / 2} f={f} camp="milan" rows={1} cols={3} />
      </Pl>
      <Card k={pop(f, 2)} text="DANS LE POÈME" sub="la guerre pour le seau" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L14 — « À la paix, Bologne récupère ses châteaux. »
const Paix: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(14, 'récupère');
  const c = keys(f, [{ at: 0, c: cam([0.5, 1.6, 1.4], [0, 1.6, -2.8], 44, 0) }, { at: d, c: cam([0.45, 1.6, 1.1], [0, 1.6, -2.8], 44, 3), dur: d }], 0.003);
  const give = lin(f, re - 8, re + 6);
  return (
    <AbsoluteFill>
      <Re amb="jour" seau={null} nom="MONTEVEGLIO" c={c} f={f} acts={[
        { who: 'mod2', at: [-0.5, 0, -2.6], h: H, expr: 'gene', seed: 2, gest: give > 0.5 ? 'bras' : undefined, hands: give > 0.5 ? undefined : { l: { x: -40, y: -200 }, r: { x: 95, y: -215 } }, look: { x: 1, y: 0 } },
        { who: 'mil1', at: [0.5, 0, -2.6], h: H, expr: give > 0.5 ? 'joie' : 'neutre', seed: 1, hands: give > 0.5 ? { l: { x: -95, y: -230 }, r: { x: 60, y: -200 } } : undefined, gest: give > 0.5 ? undefined : 'hanches', look: { x: -1, y: 0 } },
      ]}>
        <Cle at={give > 0.5 ? onBoard([0.5, 0, -2.6], c, -100, -230, 0.14) : onBoard([-0.5, 0, -2.6], c, 100, -215, 0.14)} rot={[0, 0, 0.3]} s={1.5} />
      </Re>
      <Card k={pop(f, 2)} text="LA PAIX, 1326" sub="les châteaux rendus" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Bonne nouvelle : le seau existe toujours. Mauvaise nouvelle : il est toujours à Modène. »
const Bonne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ex = cue(15, 'existe');
  const c = keys(f, [{ at: 0, c: cam([-0.35, 1.5, 2.3], [-0.2, 1.3, -1.1], 42, -3) }, { at: d, c: cam([-0.35, 1.5, 2.1], [-0.2, 1.3, -1.1], 42, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} glow={f >= ex ? 1.6 : 0.8} cordon={false} acts={[
        { who: 'bolo', at: [-0.72, 0, -0.5], h: H, expr: f >= ex ? 'joie' : 'reve', seed: 1, gest: 'montreD', tilt: 8, look: { x: 0.8, y: -0.1 } },
      ]} />
      <Card k={pop(f, 2)} text="BONNE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Mauvaise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mo = cue(15, 'modène');
  const c = keys(f, [{ at: 0, c: cam([-0.2, 1.5, 2.4], [-0.1, 1.3, -0.9], 42, 3) }, { at: d, c: cam([-0.2, 1.5, 2.2], [-0.1, 1.3, -0.9], 42, 4), dur: d }], 0.003);
  const slide = lin(f, 0, 10);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} glow={0.8} cordon={false} acts={[
        { who: 'bolo', at: [-0.45, 0, -0.25], h: H, expr: f >= mo ? 'gene' : 'inquiet', seed: 1, gest: 'tete', tilt: -8, look: { x: 0.6, y: 0 } },
        { who: 'gardien', at: [0.95 - slide * 0.75, 0, -0.55], h: H, expr: 'malin', seed: 2, gest: 'bras', tilt: 6, look: { x: -0.6, y: 0 } },
      ]} />
      <Cartel k={pop(f, 2)} champ="RESTITUTION" valeur="JAMAIS" kv={pop(f, mo - 6)} />
    </AbsoluteFill>
  );
};

// ===== L16 — « L'original est exposé à l'hôtel de ville, et une copie est gardée dans la grande tour. »
const Original: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([2.0, 2.3, 4.4], [0, 1.3, -1.4], 46, 0) }, { at: d, c: cam([1.7, 2.2, 4.0], [0, 1.3, -1.4], 46, 2), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ca c={c} f={f} glow={1} acts={[
        { who: 'ami1', at: [-1.25, 0, 0.6], h: H, expr: 'reve', seed: 1, gest: 'menton', look: { x: 0.5, y: -0.2 } },
        { who: 'ami2', at: [1.35, 0, 0.5], h: H, expr: 'grin', seed: 2, gest: 'montreG', look: { x: -0.6, y: -0.2 } },
      ]} />
      <Card k={pop(f, 2)} text="HÔTEL DE VILLE" sub="Modène" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Tour: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(16, 'copie');
  const c = keys(f, [{ at: 0, c: cam([0.8, 1.6, 7], [0, 26, -66], 50, 0) }, { at: d, c: cam([0.6, 1.6, 4], [0, 28, -66], 50, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ru c={c} f={f} acts={[{ who: 'ami1', at: [-0.8, 0, 1.4], h: H, expr: 'reve', seed: 1, gest: 'montreD', look: { x: 0.2, y: -1 } }]} />
      <Card k={pop(f, co - 4)} text="LA GHIRLANDINA" sub="et une copie du seau" y={250} rot={3} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Aujourd'hui, le puits est toujours là, devant la porte de Bologne… mais sans son seau. »
const BOLO_P: V3 = [5.4, 0, -2.6];
const PuitsAuj: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([6.4, 1.7, 1.2], [4.3, 1.6, -4.0], 44, 0) }, { at: d, c: cam([6.1, 1.7, 0.6], [4.3, 1.5, -3.8], 44, -3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Re amb="auj" seau={null} c={c} f={f} acts={[{ who: 'bolo', at: BOLO_P, h: H, expr: 'gene', seed: 1, gest: 'tete', tilt: -10, look: { x: -0.8, y: -0.2 } }]} />
      <Card k={pop(f, 2)} text="AUJOURD'HUI" sub="porte San Felice, Bologne" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Sans: React.FC<ShotProps> = ({ f, d, cue }) => {
  const sa = cue(17, 'sans');
  const c = punch(keys(f, [{ at: 0, c: cam([PUITS[0] + 0.45, 1.75, PUITS[2] + 1.7], [PUITS[0], 1.4, PUITS[2]], 40, 4) }], 0.003), f, sa, 30, 0.008);
  return (
    <AbsoluteFill>
      <Re amb="auj" seau={null} c={c} f={f} focus={[PUITS[0], 1.3, PUITS[2]]} cInf={10} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, trophee: Trophee, musee: Musee, jamais: Jamais, voisins: Voisins, deteste: Deteste,
  chateau: Chateau, traitres: Traitres, armee: Armee, contre: Contre, cavaliers: Cavaliers, chef: Chef,
  revers: Revers, surprise: Surprise, debandade: Debandade, poursuite: Poursuite, murs: Murs, course: Course,
  honte: Honte, puits: Puits, decroche: Decroche, retour: Retour, enfait: EnFait, apres: Apres, stade: Stade1,
  gagne: Gagne, poete: Poete, epopee: Epopee, paix: Paix, bonne: Bonne, mauvaise: Mauvaise, original: Original,
  tour: Tour, puitsauj: PuitsAuj, sans: Sans,
};
