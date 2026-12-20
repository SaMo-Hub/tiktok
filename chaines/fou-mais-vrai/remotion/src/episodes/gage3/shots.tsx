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
import { Studio } from '../loto3/Decors';
import { Hall } from '../coupe3/Decors';
import { Eclat } from '../miroir3/objets';
import { ChevalCourse, MONTURES } from '../miroir3/objets';
import { pt } from '../danse3/objets';
import { LOOKS } from './cast';
import { Auberge, BARRE_SOL, Chantier, Chili, FACADE_Z, FALAISE_Z, HOLE, PORCHE_Y, std } from './Decors';
import { Barre, BarreTraverse, Calendrier, Charrette, Crane, DIL_COCHER, Diligence, Explosion, Manuel, Sacoche, Tige, VitrineGage } from './objets';

// Épisode 33 en 3D : « L'homme qui a survécu à une barre de fer dans le crâne » (Phineas Gage, 1848-1860).
// Style v2 (comme tickets3). Gabarit « la fiche de personnage » : un carton de jeu vidéo (`Fiche` : nom, étape, jauges
// SANTÉ / CALME / SÉRIEUX qui montent ou chutent, classe) marque chaque étape : AVANT, L'ACCIDENT, APRÈS,
// LES MANUELS, LE CHILI.
// Lieux : le chantier du chemin de fer (Chantier), l'auberge de Cavendish (Auberge), le studio des manuels (Studio
// de loto3), la route du Chili (Chili, diligence à six chevaux), le musée de Harvard (Hall de coupe3 + VitrineGage).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Ch: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.35}>
    <Chantier>{children}</Chantier>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Au: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('jour', c, focus, cInf)} env={0.35}>
    <Auberge>{children}</Auberge>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Cl: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('dore', c, focus, cInf)} env={0.35}>
    <Chili>{children}</Chili>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, cInf, acts = [], children, light }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Studio light={light ?? 1.25}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const Mu: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Hall banniere="WARREN ANATOMICAL MUSEUM · HARVARD" coupe={false} vitrine={false} />
    {children}
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

// Onomatopée : échelle réduite selon la longueur du texte
const Bam: React.FC<{ k: number; text: string; x: number; y: number; rot?: number }> = ({ k, ...p }) => <Bam0 k={k * Math.min(1, 9 / p.text.length)} {...p} />;

// ---- repères
const H = 1.6;
const KU = H / 385; // mètres par unité de marionnette

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 215, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '10px 40px 16px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 150, lineHeight: 1.0, color: '#E8402A', letterSpacing: 4, whiteSpace: 'nowrap', WebkitTextStroke: `5px ${C.ink}` }}>VIVANT</div>
    <div style={{ fontWeight: 1000, fontSize: 70, lineHeight: 1.05, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>LA TÊTE TRANSPERCÉE</div>
  </div>
);

// Carton « fiche de personnage » (gabarit de l'épisode) : trois jauges qui glissent de `from` à `v` (t : 0 → 1)
const BARS: [string, string][] = [['SANTÉ', '#4CC85A'], ['CALME', '#4A9AE8'], ['SÉRIEUX', '#E8B830']];
const Fiche: React.FC<{ k: number; etape: string; classe: string; v: number[]; from?: number[]; t?: number; legende?: string; rot?: number }> = ({ k, etape, classe, v, from, t = 1, legende, rot = -2 }) => {
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 540, top: 205, transform: `translate(-50%, 0) rotate(${rot}deg) scale(${k})`, transformOrigin: '50% 0', fontFamily: FONT, width: 880 }}>
      <div style={{ background: '#1E2236', border: `8px solid ${C.ink}`, borderRadius: 20, padding: '16px 30px 18px', boxShadow: '0 12px 0 rgba(0,0,0,0.4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontWeight: 1000, fontSize: 54, color: '#F4EEDC', letterSpacing: 2, whiteSpace: 'nowrap' }}>PHINEAS GAGE</div>
          <div style={{ fontWeight: 1000, fontSize: 40, color: C.ink, background: '#F5D33A', borderRadius: 12, padding: '4px 18px', whiteSpace: 'nowrap', border: `4px solid ${C.ink}` }}>{etape}</div>
        </div>
        {BARS.map(([lab, col], i) => {
          const val = from ? from[i] + (v[i] - from[i]) * t : v[i];
          const c = val < 30 ? '#E8402A' : col;
          return (
            <div key={lab} style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 12 }}>
              <div style={{ width: 230, fontWeight: 1000, fontSize: 44, color: '#C8D0E8', whiteSpace: 'nowrap' }}>{lab}</div>
              <div style={{ flex: 1, height: 44, background: '#0E1120', border: '4px solid #4A5070', borderRadius: 10, overflow: 'hidden' }}>
                <div style={{ width: `${Math.max(0, Math.min(100, val))}%`, height: '100%', background: c }} />
              </div>
              <div style={{ width: 96, textAlign: 'right', fontWeight: 1000, fontSize: 46, color: c }}>{Math.round(val)}</div>
            </div>
          );
        })}
        <div style={{ marginTop: 12, fontWeight: 1000, fontSize: 46, color: '#F4EEDC', whiteSpace: 'nowrap' }}>
          CLASSE : <span style={{ color: '#F5D33A' }}>{classe}</span>
        </div>
        {legende && <div style={{ marginTop: 4, fontWeight: 1000, fontSize: 44, color: '#FF6A4A', whiteSpace: 'nowrap' }}>{legende}</div>}
      </div>
    </div>
  );
};
const V_AVANT = [100, 90, 100];
const V_ACCIDENT = [12, 90, 100];
const V_APRES = [70, 20, 35];
const V_MANUELS = [0, 0, 0];
const V_CHILI = [85, 85, 95];

// ===== L0 — « Une barre de fer lui traverse le crâne… et il parle. »
const G0: V3 = [0, 0, 0.6];
const ENTREE = pt(G0, H, { x: 26, y: -307 }, 0.07, 0);
const SORTIE = pt(G0, H, { x: -9, y: -392 }, 0.07, 0);
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.48, 3.15], [0.0, 1.42, 0.6], 40, -4) }, { at: d, c: cam([0.25, 1.48, 2.9], [0.0, 1.43, 0.6], 40, -5), dur: d }], 0.003);
  const s0 = interpolate(f, [0, d], [-0.6, -0.47], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} acts={[
        { who: 'gage', at: G0, h: H, expr: 'choc', seed: 1, face: 0, hands: { l: { x: -96, y: -250 }, r: { x: 96, y: -262 } }, tilt: -4, look: { x: 0, y: 0 } },
        { who: 'ouvrier1', at: [-1.25, 0, -0.6], h: H, expr: 'peur', seed: 3, hands: { l: { x: -40, y: -330 }, r: { x: 40, y: -330 } }, tilt: 8 },
      ]}>
        <BarreTraverse E={ENTREE} S={SORTIE} s0={s0} />
      </Ch>
      <Promesse />
    </AbsoluteFill>
  );
};
const Parle: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pa = cue(0, 'parle');
  const c = punch(keys(f, [{ at: 0, c: cam([-0.4, 1.4, 2.6], [0.0, 1.38, 0.4], 42, 4) }], 0.003), f, pa, 25, 0.006);
  const by = 3.4 + f * 0.25;
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} focus={[0, 1.4, 0.5]} cInf={12} acts={[
        { who: 'gage', at: [0, 0, 0.5], h: H, expr: 'neutre', seed: 1, gest: 'explique', talk: true, tilt: 8, look: { x: -0.5, y: 0 } },
        { who: 'ouvrier2', at: [-0.95, 0, -0.5], h: H, expr: 'choc', seed: 4, hands: { l: { x: -30, y: -300 }, r: { x: 30, y: -300 } }, tilt: -10, flush: 0.4 },
      ]}>
        <Barre a={[0.6, by, -1.5]} b={[0.9, by + 1.0, -1.7]} />
      </Ch>
      <Promesse />
      <Bam k={pop(f, pa + 2) * 0.8} text="BLA BLA" x={760} y={1160} rot={8} />
    </AbsoluteFill>
  );
};

// ===== L1 — « Puis les manuels en ont fait un monstre. Ils ont oublié la fin. »
const MANUELS: { x: number; z: number; ry: number; t: string; s: string; c: string }[] = [
  { x: -1.15, z: -0.9, ry: 0.35, t: 'PSYCHOLOGIE', s: 'GAGE', c: '#2A4A7A' },
  { x: -0.4, z: -1.25, ry: 0.12, t: 'LE CERVEAU', s: 'GAGE', c: '#7A2A2A' },
  { x: 0.42, z: -1.25, ry: -0.1, t: 'NEUROSCIENCES', s: 'GAGE', c: '#2A6A4A' },
  { x: 1.15, z: -0.9, ry: -0.35, t: 'MANUEL', s: 'GAGE', c: '#5A3A7A' },
];
const MurManuels: React.FC<{ s?: number }> = ({ s = 4.2 }) => <>{MANUELS.map((m, i) => <Manuel key={i} at={[m.x, 0, m.z]} ry={m.ry} s={s} titre={m.t} sous={m.s} fond={m.c} />)}</>;
const Manuels: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mo = cue(1, 'monstre');
  const monstre = f >= mo;
  const c = kicks(keys(f, [{ at: 0, c: cam([0.0, 1.5, 3.9], [0, 1.35, -0.3], 46, 0) }, { at: d, c: cam([0.0, 1.5, 3.55], [0, 1.37, -0.3], 46, 3), dur: d }], 0.003), f, [{ at: mo, amp: 2 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'gageApres', at: [0, 0, 0.1], h: H, expr: monstre ? 'colere' : 'neutre', seed: 2, gest: monstre ? 'hanches' : undefined, tilt: monstre ? -10 : 0, flush: monstre ? 1 : 0 }]}>
        <MurManuels />
      </St>
      <Promesse />
      <Bam k={pop(f, mo) * 0.8} text="MONSTRE" x={540} y={1160} rot={-6} />
    </AbsoluteFill>
  );
};
const Oublie: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fi = cue(1, 'fin');
  const c = punch(keys(f, [{ at: 0, c: cam([0.5, 1.45, 2.3], [0, 1.38, 0.1], 42, -4) }], 0.003), f, fi, 25, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={[0, 1.4, 0.1]} cInf={13} acts={[{ who: 'gageApres', at: [0, 0, 0.1], h: H, expr: f >= fi ? 'inquiet' : 'pense', seed: 2, gest: 'menton', tilt: 12 }]}>
        <MurManuels />
      </St>
      <Promesse />
      <Bam k={pop(f, fi) * 0.85} text="ET LA FIN ?" x={540} y={1470} rot={5} />
    </AbsoluteFill>
  );
};

// ===== L2 — « Vermont, 1848 : Phineas Gage fait sauter la roche pour un chemin de fer. »
const GT: V3 = [-0.05, 0, 0.42]; // Gage près du trou de mine
const Vermont: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([2.6, 2.4, 7.4], [-0.3, 1.1, -1.0], 48, 0) }, { at: d, c: cam([2.2, 2.3, 6.8], [-0.3, 1.1, -1.0], 48, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} acts={[
        { who: 'gage', at: GT, h: H, expr: 'joie', seed: 1, gest: 'montreG', tilt: 6 },
        { who: 'ouvrier1', at: [-1.7, 0, 0.9], h: H, expr: 'neutre', seed: 3, gest: 'bras', tilt: -4 },
        { who: 'ouvrier2', at: [1.6, 0, 1.1], h: H, expr: 'joie', seed: 4, gest: 'hanches', tilt: 6 },
      ]}>
        <Barre a={[HOLE[0], HOLE[1] - 0.05, HOLE[2]]} b={[HOLE[0] + 0.05, HOLE[1] + 1.05, HOLE[2] + 0.03]} />
      </Ch>
      <Card k={pop(f, 2)} text="VERMONT, 1848" sub="Le chantier du chemin de fer" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Sauter: React.FC<ShotProps> = ({ f, d, cue }) => {
  const sa = cue(2, 'sauter');
  const t = (f - sa) / 40;
  const c = kicks(keys(f, [{ at: 0, c: cam([1.6, 1.55, 4.6], [-1.2, 1.4, -2.0], 46, 4) }, { at: d, c: cam([1.45, 1.55, 4.2], [-1.2, 1.45, -2.0], 46, 5), dur: d }], 0.003), f, [{ at: sa + 2, amp: 3 }, { at: sa + 9, amp: 1.6 }]);
  const boum = f >= sa;
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} acts={[
        { who: 'gage', at: [0.35, 0, 0.6], h: H, expr: boum ? 'joie' : 'malin', seed: 1, gest: 'montreG', tilt: boum ? 10 : 2, look: { x: -1, y: 0 } },
        { who: 'ouvrier1', at: [-0.6, 0, 0.2], h: H, expr: boum ? 'peur' : 'neutre', seed: 3, hands: boum ? { l: { x: -62, y: -320 }, r: { x: 62, y: -320 } } : undefined, gest: boum ? undefined : 'bras', tilt: -10 },
      ]}>
        <Explosion at={[-2.6, 1.6, FALAISE_Z + 0.3]} t={t} s={2.4} />
      </Ch>
      <Bam k={pop(f, sa + 2) * 0.9} text="BOUM" x={330} y={700} rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Ses patrons le disent : c'est leur meilleur contremaître. »
const Patrons: React.FC<ShotProps> = ({ f, d, cue }) => {
  const me = cue(3, 'meilleur');
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.55, 4.7], [0, 1.6, 0.0], 44, 0) }, { at: d, c: cam([0.0, 1.55, 4.3], [0, 1.62, 0.0], 44, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} acts={[
        { who: 'patron1', at: [-0.62, 0, 0.35], h: H, expr: 'joie', seed: 5, gest: 'montreD', tilt: 8 },
        { who: 'gage', at: [0, 0, -0.05], h: H, expr: f >= me ? 'grin' : 'joie', seed: 1, gest: 'hanches', tilt: f >= me ? 10 : 2, flush: f >= me ? 0.6 : 0 },
        { who: 'patron2', at: [0.64, 0, 0.3], h: H, expr: f >= me ? 'joie' : 'neutre', seed: 6, gest: 'montreG', tilt: -8 },
      ]} />
      <Fiche k={pop(f, me - 4)} etape="AVANT" classe="CONTREMAÎTRE" v={V_AVANT} legende="★ LE MEILLEUR" />
    </AbsoluteFill>
  );
};

// ===== L4 — « Mais en tassant la poudre, sa barre de fer d'un mètre dix tape la roche. Étincelle. »
const GTAS: V3 = [0.02, 0, 0.42];
const tasse = (f: number, amp = 1) => (Math.sin(f / 3.2) * 0.5 + 0.5) * 0.16 * amp; // hauteur de la barre au-dessus du fond
const barreTas = (y: number) => ({ a: [HOLE[0], HOLE[1] - 0.12 + y, HOLE[2]] as V3, b: [HOLE[0], HOLE[1] - 0.12 + y + 1.1, HOLE[2]] as V3 });
const mainsTas = (y: number) => {
  const xh = (HOLE[0] - GTAS[0]) / KU;
  const yb = HOLE[1] - 0.12 + y;
  return { r: { x: xh - 6, y: -(yb + 0.55) / KU }, l: { x: xh - 6, y: -(yb + 0.82) / KU } };
};
const Tasse: React.FC<ShotProps> = ({ f, d }) => {
  const y = tasse(f);
  const c = keys(f, [{ at: 0, c: cam([0.55, 1.35, 3.0], [0.25, 1.0, 0.0], 44, 3) }, { at: d, c: cam([0.5, 1.33, 2.7], [0.25, 1.0, 0.0], 44, 4), dur: d }], 0.003);
  const b = barreTas(y);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} acts={[{ who: 'gage', at: GTAS, h: H, expr: 'pense', seed: 1, face: 0, hands: mainsTas(y), tilt: 10, look: { x: 0.6, y: 0.8 } }]}>
        <Barre a={b.a} b={b.b} />
      </Ch>
      <Bam k={pop(f, 4) * 0.7} text="POUDRE" x={760} y={1150} rot={6} />
    </AbsoluteFill>
  );
};
const Metre: React.FC<ShotProps> = ({ f, d, cue }) => {
  const me = cue(4, 'mètre');
  const y = tasse(f, 0.7);
  const b = barreTas(y);
  const c = punch(keys(f, [{ at: 0, c: cam([1.25, 1.2, 1.9], [0.38, 1.05, 0.0], 42, -4) }], 0.003), f, me, 25, 0.005);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} focus={[HOLE[0], 1.05, HOLE[2]]} cInf={12} acts={[{ who: 'gage', at: GTAS, h: H, expr: 'pense', seed: 1, face: 0, hands: mainsTas(y), tilt: 10, look: { x: 0.6, y: 0.8 } }]}>
        <Barre a={b.a} b={b.b} />
      </Ch>
      <Bam k={pop(f, me) * 0.85} text="1,10 M" x={560} y={1160} rot={-5} />
    </AbsoluteFill>
  );
};
const Etincelle: React.FC<ShotProps> = ({ f, d, cue }) => {
  const et = cue(4, 'étincelle');
  const ta = cue(4, 'tape');
  const y = f < ta ? tasse(f, 1) : Math.max(0, tasse(ta, 1) - (f - ta) * 0.03);
  const b = barreTas(y);
  const k = f >= et ? Math.max(0, 1 - (f - et) / 12) : 0;
  const c = kicks(keys(f, [{ at: 0, c: cam([0.85, 0.95, 1.25], [HOLE[0], 0.65, HOLE[2]], 40, 5) }, { at: d, c: cam([0.8, 0.95, 1.1], [HOLE[0], 0.65, HOLE[2]], 40, 6), dur: d }], 0.003), f, [{ at: et, amp: 3 }]);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} acts={[{ who: 'gage', at: GTAS, h: H, expr: f >= et ? 'choc' : 'pense', seed: 1, face: 0, hands: mainsTas(y), tilt: 10, look: { x: 0.6, y: 0.8 } }]}>
        <Barre a={b.a} b={b.b} />
        <Eclat at={[HOLE[0], HOLE[1] + 0.05, HOLE[2] + 0.04]} s={0.5 + k * 0.5} k={k} rot={f * 0.3} color="#FFD870" />
        <Eclat at={[HOLE[0] + 0.08, HOLE[1] + 0.1, HOLE[2] + 0.04]} s={0.25} k={k * 0.9} rot={-f * 0.4} color="#FFFFFF" />
        {f >= et && <pointLight position={[HOLE[0], HOLE[1] + 0.2, HOLE[2] + 0.2]} intensity={1.5 * k} distance={1.2} color="#FFB040" />}
      </Ch>
      <Bam k={pop(f, et) * 0.9} text="TCHAC !" x={540} y={760} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L5 — « La barre entre sous sa pommette, sort par le haut du crâne, et retombe à vingt-cinq mètres. »
const CR: V3 = [0, 1.2, 0];
const CRS = 4.5;
const cl = (p: V3): V3 => [CR[0] + p[0] * CRS, CR[1] + p[1] * CRS, CR[2] + p[2] * CRS];
const CR_E = cl([0.06, 0.03, 0.085]);
const CR_S = cl([0.012, 0.24, 0.03]);
const Schema: React.FC<ShotProps> = ({ f, d, cue }) => {
  const en = cue(5, 'entre'), so = cue(5, 'sort');
  const u = [CR_S[0] - CR_E[0], CR_S[1] - CR_E[1], CR_S[2] - CR_E[2]];
  const L = Math.hypot(u[0], u[1], u[2]);
  const n = u.map((v) => v / L);
  const LB = 2.6;
  const t0 = interpolate(f, [0, en, so + 6, d], [-LB - 0.3, -LB + 0.35, L - 0.2, L + 0.15], { extrapolateRight: 'clamp' });
  const P = (t: number): V3 => [CR_E[0] + n[0] * t, CR_E[1] + n[1] * t, CR_E[2] + n[2] * t];
  const c = keys(f, [{ at: 0, c: cam([1.3, 1.9, 4.0], [0, 1.75, 0], 46, 3) }, { at: d, c: cam([1.1, 1.9, 3.7], [0, 1.78, 0], 46, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={1.4}>
        <Crane at={CR} s={CRS} trou={f >= so} />
        <Barre a={P(t0)} b={P(t0 + LB)} r={0.07} />
      </St>
      <Bam k={pop(f, en) * (f < so ? 0.8 : 0)} text="ENTRÉE" x={720} y={1180} rot={-6} />
      <Bam k={pop(f, so) * 0.8} text="SORTIE" x={360} y={420} rot={6} />
    </AbsoluteFill>
  );
};
const Retombe: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vi = cue(5, 'vingt');
  const land = vi + 4;
  const tt = Math.min(1, Math.max(0, (f - (land - 22)) / 22));
  const from: V3 = [BARRE_SOL[0] + 6, 7, BARRE_SOL[2] - 1];
  const tipY = f >= land ? 0.25 : from[1] + (0.25 - from[1]) * tt;
  const tipX = f >= land ? BARRE_SOL[0] : from[0] + (BARRE_SOL[0] - from[0]) * tt;
  const tipZ = f >= land ? BARRE_SOL[2] : from[2] + (BARRE_SOL[2] - from[2]) * tt;
  const tip: V3 = [tipX, tipY - 0.25, tipZ];
  const tail: V3 = [tipX + 0.45, tipY - 0.25 + 1.0, tipZ - 0.2];
  const wob = f >= land ? Math.sin((f - land) * 1.6) * 0.06 * Math.max(0, 1 - (f - land) / 20) : 0;
  const c = kicks(keys(f, [{ at: 0, c: cam([BARRE_SOL[0] - 2.4, 1.0, BARRE_SOL[2] + 3.0], [BARRE_SOL[0] + 0.6, 0.95, BARRE_SOL[2] - 0.3], 46, -4) }, { at: d, c: cam([BARRE_SOL[0] - 2.2, 0.95, BARRE_SOL[2] + 2.7], [BARRE_SOL[0] + 0.6, 0.9, BARRE_SOL[2] - 0.3], 46, -5), dur: d }], 0.003), f, [{ at: land, amp: 2.4 }]);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} acts={[
        { who: 'ouvrier1', at: [BARRE_SOL[0] + 2.4, 0, BARRE_SOL[2] - 1.8], h: H, expr: 'choc', seed: 3, hands: { l: { x: -40, y: -320 }, r: { x: 40, y: -320 } }, tilt: 10 },
      ]}>
        <Barre a={[tail[0] + wob, tail[1], tail[2]]} b={tip} r={0.03} />
        {f >= land && <Explosion at={[BARRE_SOL[0], -0.2, BARRE_SOL[2]]} t={Math.min(0.99, 0.35 + (f - land) / 30)} s={0.6} />}
      </Ch>
      <Bam k={pop(f, land) * 0.9} text="25 M" x={560} y={500} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Quelques minutes après, Gage parle, et part assis bien droit dans une charrette à bœufs. »
const Apres: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pa = cue(6, 'parle');
  const c = keys(f, [{ at: 0, c: cam([-0.35, 1.5, 3.7], [0.0, 1.55, 0.1], 44, -3) }, { at: d, c: cam([-0.3, 1.5, 3.35], [0.0, 1.57, 0.1], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} acts={[
        { who: 'gage', at: [0.05, 0, 0.2], h: H, expr: f >= pa ? 'neutre' : 'endormi', seed: 1, gest: f >= pa ? 'explique' : undefined, hands: f >= pa ? undefined : { l: { x: -40, y: -330 }, r: { x: 60, y: -170 } }, talk: f >= pa, tilt: f >= pa ? 6 : 16, flush: 0.2 },
        { who: 'ouvrier1', at: [-0.85, 0, -0.35], h: H, expr: 'choc', seed: 3, hands: { l: { x: -40, y: -320 }, r: { x: 40, y: -320 } }, tilt: 10 },
        { who: 'ouvrier2', at: [0.9, 0, -0.4], h: H, expr: f >= pa ? 'choc' : 'peur', seed: 4, gest: 'tete', tilt: -10 },
      ]} />
      <Fiche k={pop(f, 3)} etape="L'ACCIDENT" classe="CONTREMAÎTRE" v={V_ACCIDENT} from={V_AVANT} t={ease(f, 6, 22)} legende="TOUJOURS DEBOUT" />
    </AbsoluteFill>
  );
};
const Charrue: React.FC<ShotProps> = ({ f, d, cue }) => {
  const dr = cue(6, 'droit');
  const x0 = -1.6 + f * 0.022;
  const off = (p: V3): V3 => [p[0] + x0, p[1], p[2]];
  const c = keys(f, [{ at: 0, c: cam(off([1.9, 1.95, 3.0]), off([-0.2, 1.6, 0]), 46, 3) }, { at: d, c: cam(off([1.75, 1.95, 2.8]), off([-0.25, 1.62, 0]), 46, 4), dur: d }], 0.0);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} acts={[
        { who: 'gage', at: off([-0.6, 0.52, 0]), h: H, expr: f >= dr ? 'blase' : 'neutre', seed: 1, shadow: false, hands: { l: { x: -52, y: -170 }, r: { x: 52, y: -170 } }, tilt: 0, look: { x: 0.4, y: 0 } },
        { who: 'ouvrier2', at: off([2.2, 0, 1.0]), h: H, expr: 'inquiet', seed: 4, walk: true, gest: 'montreD', tilt: -6 },
      ]}>
        <Charrette at={off([0, 0, 0])} ry={Math.PI / 2} f={f} roule={1} />
      </Ch>
      <Bam k={pop(f, dr) * 0.8} text="TOUT DROIT" x={560} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Au médecin, il lance : « Docteur, voilà du travail pour vous. » »
const GP: V3 = [0.35, PORCHE_Y, -1.35];
const DOC: V3 = [-0.5, 0, 0.4];
const Medecin: React.FC<ShotProps> = ({ f, d }) => {
  const dx = interpolate(f, [0, d], [-0.6, 0], { extrapolateRight: 'clamp' });
  const at: V3 = [DOC[0] + dx, 0, DOC[2]];
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.75, 4.1], [-0.05, 1.45, -0.7], 46, 0) }, { at: d, c: cam([0.0, 1.75, 3.8], [-0.05, 1.47, -0.7], 46, 2), dur: d }], 0.002);
  const sac = pt(at, H, { x: 64, y: -150 }, 0.1);
  return (
    <AbsoluteFill>
      <Au c={c} f={f} acts={[
        { who: 'gage', at: GP, h: H, expr: 'neutre', seed: 1, gest: 'tete', tilt: 8, look: { x: -0.6, y: 0 } },
        { who: 'docteur', at, h: H, expr: 'neutre', seed: 7, walk: f < d - 4, hands: { r: { x: 64, y: -150 }, l: { x: -60, y: -170 } }, tilt: -4, look: { x: 0.6, y: -0.3 } },
      ]}>
        <Sacoche at={[sac[0], sac[1] - 0.3, sac[2]]} s={1} />
      </Au>
      <Card k={pop(f, 2)} text="30 MINUTES PLUS TARD" sub="Le docteur arrive" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Travail: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tr = cue(7, 'travail');
  const c = punch(keys(f, [{ at: 0, c: cam([-0.5, 1.75, 1.2], [GP[0], PORCHE_Y + 1.38, GP[2]], 42, -4) }], 0.003), f, tr, 30, 0.006);
  return (
    <AbsoluteFill>
      <Au c={c} f={f} focus={[GP[0], PORCHE_Y + 1.4, GP[2]]} cInf={13} acts={[
        { who: 'gage', at: GP, h: H, expr: f >= tr ? 'grin' : 'joie', seed: 1, gest: f >= tr ? 'tete' : 'explique', talk: true, tilt: f >= tr ? 12 : 4, look: { x: -1, y: 0 } },
        { who: 'docteur', at: [-0.45, 0, -0.05], h: H, expr: f >= tr ? 'choc' : 'neutre', seed: 7, hands: { r: { x: 64, y: -150 }, l: { x: -60, y: -170 } }, tilt: -10 },
      ]} />
      <Bam k={pop(f, tr) * 0.8} text="DU TRAVAIL !" x={560} y={1470} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Bonne nouvelle : il survit. Mauvaise nouvelle : ses amis disent qu'il n'est plus Gage. »
const Bonne: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.75, 2.4], [GP[0], PORCHE_Y + 1.35, GP[2]], 44, 3) }, { at: d, c: cam([0.2, 1.75, 2.15], [GP[0], PORCHE_Y + 1.37, GP[2]], 44, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Au c={c} f={f} focus={[GP[0], PORCHE_Y + 1.4, GP[2]]} cInf={12} acts={[
        { who: 'gageBande', at: GP, h: H, expr: 'joie', seed: 1, gest: 'hanches', tilt: 10 },
        { who: 'docteur', at: [GP[0] - 0.95, PORCHE_Y, GP[2] - 0.2], h: H, expr: 'malin', seed: 7, gest: 'montreD', tilt: -6 },
      ]} />
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const AMIE: V3 = [-0.36, 0, 0.35];
const AMI: V3 = [0.34, 0, 0.3];
const Mauvaise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pl = cue(8, 'plus');
  const c = punch(keys(f, [{ at: 0, c: cam([0.0, 1.55, 3.6], [0, 1.45, 0.0], 44, -3) }], 0.003), f, pl, 30, 0.006);
  return (
    <AbsoluteFill>
      <Au c={c} f={f} focus={[0, 1.4, 0.32]} cInf={11} acts={[
        { who: 'gageApres', at: [0.15, PORCHE_Y, -1.5], h: H, expr: 'colere', seed: 1, gest: 'hanches', tilt: -6 },
        { who: 'amie', at: AMIE, h: H, expr: f >= pl ? 'choc' : 'inquiet', seed: 8, hands: { r: { x: 40, y: -300 }, l: { x: -60, y: -170 } }, tilt: 14, look: { x: 1, y: 0 } },
        { who: 'ami', at: AMI, h: H, expr: f >= pl ? 'gene' : 'inquiet', seed: 9, gest: 'menton', tilt: -12, look: { x: -1, y: 0 }, talk: f < pl },
      ]} />
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" y={250} rot={3} />
      <Bam k={pop(f, pl) * 0.85} text="« PLUS GAGE »" x={540} y={1470} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Il jure, il s'impatiente, il perd son poste. »
const Jure: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ju = cue(9, 'jure'), im = cue(9, "s'impatiente");
  const sh = f >= im ? Math.sin(f / 1.6) * 6 : 0;
  const c = kicks(keys(f, [{ at: 0, c: cam([0.4, 1.7, 2.5], [GP[0], PORCHE_Y + 1.32, GP[2]], 44, 4) }, { at: d, c: cam([0.4, 1.7, 2.3], [GP[0], PORCHE_Y + 1.34, GP[2]], 44, 5), dur: d }], 0.003), f, [{ at: ju, amp: 2.4 }]);
  return (
    <AbsoluteFill>
      <Au c={c} f={f} acts={[
        { who: 'gageApres', at: GP, h: H, expr: 'colere', seed: 1, hands: f >= im ? { l: { x: -90, y: -240 + sh * 3 }, r: { x: 90, y: -240 - sh * 3 } } : undefined, gest: f >= im ? undefined : 'hanches', tilt: -8 + sh, flush: 1 },
      ]} />
      <Fiche k={pop(f, 1)} etape="APRÈS" classe="???" v={V_APRES} from={V_ACCIDENT} t={ease(f, 4, 24)} />
      <Bam k={pop(f, ju) * 0.85} text="#@!%" x={560} y={1170} rot={-8} />
    </AbsoluteFill>
  );
};
const Poste: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pe = cue(9, 'perd');
  const c = punch(keys(f, [{ at: 0, c: cam([0.0, 1.55, 3.6], [0, 1.5, 0.0], 44, 3) }], 0.003), f, pe, 25, 0.005);
  return (
    <AbsoluteFill>
      <Ch c={c} f={f} acts={[
        { who: 'patron1', at: [-0.48, 0, 0.1], h: H, expr: 'blase', seed: 5, gest: 'doigt', tilt: -8, look: { x: 1, y: 0 } },
        { who: 'gageApres', at: [0.5, 0, 0.3], h: H, expr: f >= pe ? 'gene' : 'colere', seed: 1, gest: f >= pe ? 'ventre' : 'hanches', tilt: f >= pe ? 14 : -6, look: { x: -1, y: 0.3 } },
      ]} />
      <Bam k={pop(f, pe + 2) * 0.85} text="DEHORS" x={540} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Donc les manuels en rajoutent : vantard, bagarreur, menteur, vagabond. »
const Rajoutent: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.5, 4.2], [0, 1.45, -0.3], 46, -3) }, { at: d, c: cam([0.0, 1.5, 3.9], [0, 1.47, -0.3], 46, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'gageApres', at: [0, 0, 0.1], h: H, expr: 'inquiet', seed: 2, gest: 'ventre', tilt: 8 }]}>
        <MurManuels />
      </St>
      <Fiche k={pop(f, 1)} etape="LES MANUELS" classe="MONSTRE" v={V_MANUELS} from={V_APRES} t={ease(f, 6, 26)} />
    </AbsoluteFill>
  );
};
const MOTS: { w: string; e: Act['expr']; x: number; rot: number }[] = [
  { w: 'vantard', e: 'grin', x: 560, rot: -6 }, { w: 'bagarreur', e: 'colere', x: 540, rot: 5 },
  { w: 'menteur', e: 'malin', x: 560, rot: -5 }, { w: 'vagabond', e: 'blase', x: 540, rot: 6 },
];
const Vantard: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ts = MOTS.map((m) => cue(10, m.w));
  let i = 0;
  for (let k = 0; k < ts.length; k++) if (f >= ts[k]) i = k;
  const m = MOTS[i];
  const c = kicks(keys(f, [{ at: 0, c: cam([0.4, 1.5, 2.4], [0, 1.4, 0.1], 42, 4) }, { at: d, c: cam([0.35, 1.5, 2.15], [0, 1.42, 0.1], 42, 5), dur: d }], 0.003), f, ts.map((t) => ({ at: t, amp: 1.6 })));
  const hands = i === 1 ? { l: { x: -70, y: -280 }, r: { x: 80, y: -300 } } : undefined;
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={[0, 1.4, 0.1]} cInf={12} acts={[{ who: 'gageApres', at: [0, 0, 0.1], h: H, expr: m.e, seed: 2, hands, gest: hands ? undefined : i === 0 ? 'hanches' : i === 2 ? 'doigt' : 'ventre', tilt: i % 2 ? -10 : 10, flush: i === 1 ? 1 : 0 }]}>
        <MurManuels />
      </St>
      <Fiche k={1} etape="LES MANUELS" classe="MONSTRE" v={V_MANUELS} />
      <Bam k={pop(f, ts[i]) * 0.85} text={m.w.toUpperCase()} x={m.x} y={1470} rot={m.rot} />
    </AbsoluteFill>
  );
};

// ===== L11 — « En fait, sur vingt et un manuels, quatre seulement racontent la suite. »
const QUATRE = [2, 8, 10, 18];
const COUL = ['#2A4A7A', '#7A2A2A', '#2A6A4A', '#5A3A7A', '#7A5A2A', '#3A5A6A'];
// Étagère de 21 manuels (3 colonnes × 7 rangées) ; les quatre qui racontent la suite avancent et s'allument
const bookPos = (i: number): V3 => [((i % 3) - 1) * 0.5, 0.12 + Math.floor(i / 3) * 0.62, -0.6];
const Rangee: React.FC<{ lift: number; glow: number }> = ({ lift, glow }) => (
  <>
    <mesh position={[0, 2.25, -0.85]} material={std('#3A2618', 0.8)}><boxGeometry args={[1.7, 4.6, 0.06]} /></mesh>
    {Array.from({ length: 7 }, (_, r) => <mesh key={r} position={[0, 0.1 + r * 0.62, -0.68]} material={std('#6A4428', 0.8)} castShadow><boxGeometry args={[1.7, 0.04, 0.34]} /></mesh>)}
    {Array.from({ length: 21 }, (_, i) => {
      const q = QUATRE.includes(i);
      const p = bookPos(i);
      return <Manuel key={i} at={[p[0], p[1], p[2] + (q ? lift * 0.3 : 0)]} s={1.6} titre={q ? 'LA SUITE' : 'PSYCHOLOGIE'} sous={q ? 'CHILI' : 'GAGE'} fond={COUL[i % 6]} glow={q ? glow : 0} ry={q ? 0 : ((i * 7) % 5 - 2) * 0.05} />;
    })}
  </>
);
const EnFait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vi = cue(11, 'vingt'), qu = cue(11, 'quatre');
  const lift = ease(f, qu, qu + 12);
  const c = keys(f, [{ at: 0, c: cam([0.0, 2.3, 6.4], [0, 2.05, -0.6], 46, 0) }, { at: d, c: cam([0.0, 2.3, 6.0], [0, 2.07, -0.6], 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={1.3}>
        <Rangee lift={lift} glow={lift} />
      </St>
      <Bam k={pop(f, vi) * 0.85 * (f < qu ? 1 : 0)} text="21 MANUELS" x={540} y={1170} rot={-5} />
      <Bam k={pop(f, qu) * 0.85} text="4 SEULEMENT" x={540} y={1170} rot={5} />
    </AbsoluteFill>
  );
};
const Suite: React.FC<ShotProps> = ({ f, d, cue }) => {
  const su = cue(11, 'suite');
  const p = bookPos(QUATRE[1]);
  const t: V3 = [p[0], p[1] + 0.27, p[2] + 0.3];
  const c = punch(keys(f, [{ at: 0, c: cam([t[0] - 0.35, t[1] + 0.15, t[2] + 1.5], t, 40, -4) }], 0.003), f, su, 20, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={1.3} focus={t} cInf={12}>
        <Rangee lift={1} glow={1} />
      </St>
    </AbsoluteFill>
  );
};

// ===== L12 — « C'est comme résumer ta vie à ta pire semaine. »
const Semaine: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pi = cue(12, 'pire');
  const c = punch(keys(f, [{ at: 0, c: cam([0.05, 1.55, 4.3], [0.05, 1.5, -0.3], 44, 3) }], 0.003), f, pi, 25, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[{ who: 'moderne', at: [-0.3, 0, 0.2], h: H, expr: f >= pi ? 'choc' : 'pense', seed: 4, gest: 'montreD', tilt: f >= pi ? 12 : 4, flush: f >= pi ? 0.6 : 0 }]}>
        <Calendrier at={[0.46, 1.75, -0.5]} s={0.95} rouge={f >= pi ? 1 : 0} />
      </St>
      <Bam k={pop(f, pi) * 0.85} text="1 SEMAINE" x={560} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L13 — « Parce qu'en 1852, Gage part au Chili. »
const DIL_P: V3 = [0.4, 0, -1.6];
const Arrivee: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([1.6, 1.7, 5.2], [0.3, 1.4, -0.8], 48, 0) }, { at: d, c: cam([1.4, 1.7, 4.8], [0.3, 1.42, -0.8], 48, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Cl c={c} f={f} acts={[{ who: 'gageCocher', at: [0.0, 0, 0.9], h: H, expr: 'joie', seed: 1, gest: 'hanches', tilt: 10 }]}>
        <Diligence at={DIL_P} ry={Math.PI / 2} f={f} galop={0} />
      </Cl>
      <Card k={pop(f, 2)} text="CHILI, 1852" sub="Une nouvelle vie" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Pendant sept ans, il y conduit une diligence à six chevaux, entre Valparaiso et Santiago. »
// La diligence roule vers +x ; le cocher est posé dans le repère de la diligence (ry = π/2 : z local → x monde).
const cocher = (x: number): V3 => [x + DIL_COCHER[2] + 0.05, DIL_COCHER[1] - 0.62, 0];
const Route: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(14, 'conduit');
  const x = -3 + f * 0.17;
  const c = keys(f, [{ at: 0, c: cam([x + 7.5, 2.2, 8.5], [x + 3.2, 1.6, 0], 46, 0) }, { at: d, c: cam([x + 7.2, 2.2, 8.0], [x + 3.2, 1.6, 0], 46, 3), dur: d }], 0.0);
  return (
    <AbsoluteFill>
      <Cl c={c} f={f} acts={[{ who: 'gageCocher', at: cocher(x), h: H, expr: 'joie', seed: 1, shadow: false, hands: { l: { x: 30, y: -200 }, r: { x: 70, y: -200 } }, tilt: 6 }]}>
        <Diligence at={[x, 0, 0]} ry={Math.PI / 2} f={f} roule={1} />
      </Cl>
      <Fiche k={pop(f, co - 4)} etape="LE CHILI" classe="COCHER" v={V_CHILI} from={V_MANUELS} t={ease(f, co, co + 22)} />
    </AbsoluteFill>
  );
};
const Six: React.FC<ShotProps> = ({ f, d, cue }) => {
  const si = cue(14, 'six'), en = cue(14, 'entre');
  const x = 2 + f * 0.17;
  const c = keys(f, [{ at: 0, c: cam([x + 13.5, 1.3, 2.8], [x + 6, 1.4, 0], 44, 4) }, { at: d, c: cam([x + 13, 1.3, 2.6], [x + 6, 1.45, 0], 44, 5), dur: d }], 0.0);
  return (
    <AbsoluteFill>
      <Cl c={c} f={f} acts={[{ who: 'gageCocher', at: cocher(x), h: H, expr: 'grin', seed: 1, shadow: false, hands: { l: { x: 30, y: -210 }, r: { x: 70, y: -210 } }, tilt: 8 }]}>
        <Diligence at={[x, 0, 0]} ry={Math.PI / 2} f={f} roule={1} />
      </Cl>
      <Bam k={pop(f, si) * 0.85} text="6 CHEVAUX" x={540} y={1170} rot={-5} />
      <Card k={pop(f, en)} text="VALPARAÍSO → SANTIAGO" sub="Sept ans de route" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Soigner les chevaux, tenir les rênes, mener les passagers : pas le métier d'un cerveau détruit. »
const CHEVAL: V3 = [0.75, 0, -0.6];
const Soigner: React.FC<ShotProps> = ({ f, d }) => {
  const b = Math.sin(f / 3) * 22;
  const c = keys(f, [{ at: 0, c: cam([-0.2, 1.5, 3.4], [0.2, 1.3, -0.4], 44, -4) }, { at: d, c: cam([-0.2, 1.5, 3.1], [0.2, 1.32, -0.4], 44, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Cl c={c} f={f} acts={[{ who: 'gageCocher', at: [-0.15, 0, 0.35], h: H, expr: 'joie', seed: 1, hands: { r: { x: 120 + b, y: -230 }, l: { x: -60, y: -170 } }, tilt: 10, look: { x: 1, y: 0 } }]}>
        <ChevalCourse at={CHEVAL} ry={-Math.PI / 2 + 0.25} f={f} m={MONTURES[0]} nu s={0.62} galop={0} />
      </Cl>
    </AbsoluteFill>
  );
};
const Renes: React.FC<ShotProps> = ({ f, d, cue }) => {
  const me = cue(15, 'mener');
  const x = 8 + f * 0.17;
  const g = cocher(x);
  const hL = pt(g, H, { x: 30, y: -205 }, 0.12), hR = pt(g, H, { x: 70, y: -205 }, 0.12);
  const c = keys(f, [{ at: 0, c: cam([x + 4.8, 3.0, 2.9], [x + 1.6, 2.6, 0], 42, 5) }, { at: d, c: cam([x + 4.6, 3.0, 2.7], [x + 1.6, 2.6, 0], 42, 6), dur: d }], 0.0);
  return (
    <AbsoluteFill>
      <Cl c={c} f={f} focus={[g[0], g[1] + 1.4, 0]} cInf={11} acts={[
        { who: 'gageCocher', at: g, h: H, expr: f >= me ? 'grin' : 'joie', seed: 1, shadow: false, hands: { l: { x: 30, y: -205 }, r: { x: 70, y: -205 } }, tilt: 8, look: { x: 1, y: 0 } },
        { who: 'passager', at: [x - 0.3, 1.86, 0.25], h: 1.3, expr: 'joie', seed: 6, shadow: false, tilt: -6 },
      ]}>
        <Diligence at={[x, 0, 0]} ry={Math.PI / 2} f={f} roule={1} />
        {[-0.48, 0.48].map((z, i) => <Tige key={z} a={i ? hR : hL} b={[x + 2.6 + 2 * 1.85 + 0.95, 1.3, z * 0.9]} r={0.008} color="#2A1A10" />)}
      </Cl>
      <Bam k={pop(f, me) * 0.75} text="PASSAGERS" x={540} y={1170} rot={-5} />
    </AbsoluteFill>
  );
};
const Detruit: React.FC<ShotProps> = ({ f, d, cue }) => {
  const de = cue(15, 'détruit');
  const x = 14 + f * 0.17;
  const g = cocher(x);
  const c = punch(keys(f, [{ at: 0, c: cam([x + 2.2, 3.0, 1.9], [g[0], g[1] + 1.35, 0], 42, -4) }], 0.0), f, de, 20, 0.006);
  return (
    <AbsoluteFill>
      <Cl c={c} f={f} focus={[g[0], g[1] + 1.35, 0]} cInf={12} acts={[
        { who: 'gageCocher', at: g, h: H, expr: f >= de ? 'clin' : 'grin', seed: 1, shadow: false, hands: { l: { x: 30, y: -205 }, r: { x: 70, y: -205 } }, tilt: 12, look: { x: -0.4, y: 0 } },
      ]}>
        <Diligence at={[x, 0, 0]} ry={Math.PI / 2} f={f} roule={1} />
      </Cl>
      <Fiche k={1} etape="LE CHILI" classe="COCHER" v={V_CHILI} legende={f >= de ? 'CERVEAU : OK' : undefined} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Et sa barre de fer ? Il l'a gardée toute sa vie. »
// Portrait d'époque (comme le daguerréotype) : fond de toile, la barre tenue en travers
const Toile: React.FC = () => (
  <group>
    <mesh position={[0, 1.8, -1.2]}><planeGeometry args={[6, 4.2]} /><meshStandardMaterial color="#6A5A4A" roughness={1} /></mesh>
    {[-1.6, -0.8, 0, 0.8, 1.6].map((x) => <mesh key={x} position={[x, 1.8, -1.18]}><planeGeometry args={[0.06, 4.2]} /><meshStandardMaterial color="#5A4A3A" roughness={1} /></mesh>)}
  </group>
);
const GPO: V3 = [0, 0, 0];
const Portrait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ga = cue(16, 'gardée');
  const hL = pt(GPO, H, { x: -40, y: -170 }, 0.12, 0), hR = pt(GPO, H, { x: 46, y: -262 }, 0.12, 0);
  const u = [hR[0] - hL[0], hR[1] - hL[1]];
  const n = Math.hypot(u[0], u[1]);
  const a: V3 = [hL[0] - (u[0] / n) * 0.25, hL[1] - (u[1] / n) * 0.25, hL[2]];
  const b: V3 = [a[0] + (u[0] / n) * 1.1, a[1] + (u[1] / n) * 1.1, a[2]];
  const c = punch(keys(f, [{ at: 0, c: cam([0.15, 1.35, 2.9], [0, 1.25, 0], 42, 3) }], 0.003), f, ga, 30, 0.006);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={v2('dore', c)} env={0.3}>
        <Studio light={1.1}><Toile /></Studio>
        <Cast acts={[{ who: 'gagePortrait', at: GPO, h: H, expr: f >= ga ? 'joie' : 'neutre', seed: 1, face: 0, hands: { l: { x: -40, y: -170 }, r: { x: 46, y: -262 } }, tilt: 4 }]} f={f} looks={LOOKS} />
        <Barre a={a} b={b} />
      </Scene3D>
      <Bam k={pop(f, ga) * 0.8} text="TOUTE SA VIE" x={540} y={1470} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Aujourd'hui, elle est à Harvard… à côté de son crâne. »
const VIT: V3 = [0, 0, -2.0];
const Harvard: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.45, 0.1], [0.0, 1.12, -2.0], 50, 0) }, { at: d, c: cam([0.28, 1.43, -0.1], [0.0, 1.12, -2.0], 50, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Mu c={c} f={f} acts={[{ who: 'visiteuse', at: [0.35, 0, -2.75], h: H, expr: 'choc', seed: 3, hands: { l: { x: -30, y: -300 }, r: { x: 30, y: -300 } }, tilt: -10, look: { x: -0.6, y: 0.8 } }]}>
        <VitrineGage at={VIT} />
      </Mu>
      <Card k={pop(f, 2)} text="HARVARD, AUJOURD'HUI" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Fin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const cr = cue(17, 'crâne');
  const c = punch(keys(f, [{ at: 0, c: cam([-0.12, 1.14, -1.12], [-0.26, 1.08, -2.08], 40, -3) }], 0.003), f, cr, 30, 0.007);
  return (
    <AbsoluteFill>
      <Mu c={c} f={f} focus={[-0.28, 1.05, -2.08]} cInf={12}>
        <VitrineGage at={VIT} />
      </Mu>
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, parle: Parle, manuels: Manuels, oublie: Oublie, vermont: Vermont, sauter: Sauter, patrons: Patrons,
  tasse: Tasse, metre: Metre, etincelle: Etincelle, schema: Schema, retombe: Retombe, apres: Apres, charrette: Charrue,
  medecin: Medecin, travail: Travail, bonne: Bonne, mauvaise: Mauvaise, jure: Jure, poste: Poste, rajoutent: Rajoutent,
  vantard: Vantard, enfait: EnFait, suite: Suite, semaine: Semaine, chili: Arrivee, route: Route, six: Six,
  soigner: Soigner, renes: Renes, detruit: Detruit, portrait: Portrait, harvard: Harvard, fin: Fin,
};

// (repères gardés pour la lecture)
export const _REPERES = { FACADE_Z, std };
