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
import { BUREAU_Y, BUREAU_Z, Salle, Studio } from '../loto3/Decors';
import { Piece } from '../hasard3/objets';
import { pt } from '../danse3/objets';
import { LOOKS } from './cast';
import { AVANT, BANC_X, BANC_Y, CW, Cellule, FOND, MiniCellule, ROSE, URINOIRS, Vestiaire } from './Decors';
import { Carte, Chrono, Pot, Rapport, Rouleau, TABLE_BRAS_Y, TableBras, Tablette } from './objets';

// Épisode 32 en 3D : « La cellule rose censée calmer les prisonniers » (rose Baker-Miller, 1979 ; Genschow et al., 2014).
// Style v2 (comme tickets3). Gabarit « le nuancier » : un carton échantillon de peinture (`Nuancier` : bande de cinq
// nuances du blanc au rose, la nuance du moment cochée, code P-618) marque chaque étape : LA RECETTE, LE NOM,
// LE RÉSULTAT, LA CONTAGION, LE CHRONO (15 MIN / 20 MIN / 3 H), LE VRAI TEST.
// Lieux : la cellule (Cellule : rose, en train d'être peinte, écaillée, vue de dedans ou du couloir à travers les
// barreaux ; deux cellules côte à côte, rose et blanche, pour 2014), le labo du test du bras (Salle « labo » de loto3),
// le bureau de la prison de la Marine (Salle « bureau »), le vestiaire des visiteurs (Vestiaire), le studio (Studio).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
const Ce: React.FC<SceneP & { teinte?: number; blanc?: boolean; peint?: number; ecaille?: number; devant?: boolean }> = ({ c, f, focus, cInf, acts = [], children, ...b }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Cellule {...b}>{children}</Cellule>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
// Deux cellules côte à côte (2014) : rose à gauche, blanche à droite, sans mur avant
const GX = -CW, DX = CW;
const Deux: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Cellule at={[GX, 0, 0]} devant={false} lum={0.7} />
    <Cellule at={[DX, 0, 0]} devant={false} blanc lum={0.7} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Lab: React.FC<SceneP & { carte?: boolean }> = ({ c, f, focus, cInf, acts = [], children, carte = true }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Salle frame={f} kind="labo" tableau={[]} />
    {carte && <Chevalet />}
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Bu: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.35}>
    <Salle frame={f} kind="bureau" enseigne="U.S. NAVY — SEATTLE" dossier={null} />
    <Cast acts={acts} f={f} looks={LOOKS} />
    {children}
  </Scene3D>
);
const Ve: React.FC<SceneP> = ({ c, f, focus, cInf, acts = [], children }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Vestiaire>{children}</Vestiaire>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, cInf, acts = [], children, light }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Studio light={light ?? 1.25}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

// Onomatopée : échelle réduite selon la longueur du texte
const Bam: React.FC<{ k: number; text: string; x: number; y: number; rot?: number }> = ({ k, ...p }) => <Bam0 k={k * Math.min(1, 10 / p.text.length)} {...p} />;

// ---- repères et jeu
const H = 1.6;
const HB = 1.72; // le costaud
const IN: V3 = [0.15, 0, -0.75]; // détenu debout au milieu de la cellule
const DOOR: V3 = [0.05, 0, AVANT - 0.45]; // détenu aux barreaux
const COULOIR: V3 = [0.55, 0, AVANT + 0.9]; // le lieutenant dans le couloir
// Labo : le chercheur à gauche, le sujet à droite, la carte rose sur un chevalet entre eux, au-dessus des têtes
const CH: V3 = [-0.48, 0, -0.6];
const SU: V3 = [0.46, 0, -0.6];
const CARTE: V3 = [0, 2.02, -1.05];
const Chevalet: React.FC = () => (
  <group>
    <Carte at={CARTE} s={1.1} />
    {[-0.22, 0.22].map((x) => <mesh key={x} position={[x, 0.85, -1.12]} rotation={[0.08, 0, x > 0 ? -0.06 : 0.06]}><boxGeometry args={[0.035, 1.75, 0.035]} /><meshStandardMaterial color="#6a4a2a" /></mesh>)}
    <mesh position={[0, 1.66, -1.06]}><boxGeometry args={[0.6, 0.04, 0.08]} /><meshStandardMaterial color="#6a4a2a" /></mesh>
  </group>
);
// Test du bras : le sujet tend le bras gauche, le chercheur appuie dessus de la main droite. `down` 0 → 1 : le bras cède.
const brasTest = (down: number, chExpr: Act['expr'], suExpr: Act['expr'], f: number, extra: { chLook?: { x: number; y: number }; chFlush?: number } = {}): Act[] => {
  const y = -236 + down * 70;
  return [
    { who: 'chercheur', at: CH, h: H, expr: chExpr, seed: 1, hands: { r: { x: 52, y: y - 14 }, l: { x: -66, y: -168 } }, tilt: 6, look: extra.chLook ?? { x: 0.6, y: -0.4 }, flush: extra.chFlush },
    { who: 'sujet', at: SU, h: H, expr: suExpr, seed: 4, hands: { l: { x: -168, y }, r: { x: 62, y: -170 } }, tilt: -6 + Math.sin(f / 9) * 2, look: { x: -0.3, y: -1 } },
  ];
};

// Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 230, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '16px 40px 14px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 112, lineHeight: 1.0, color: '#E0457A', letterSpacing: 2, whiteSpace: 'nowrap', WebkitTextStroke: `4px ${C.ink}` }}>UN POT DE ROSE</div>
    <div style={{ fontWeight: 1000, fontSize: 66, lineHeight: 1.1, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>CONTRE LA VIOLENCE</div>
  </div>
);

// Carton nuancier (gabarit de l'épisode) : bande de 5 nuances, la nuance `n` cochée, texte en gros et légende
const NUANCES = ['#F4F1EA', '#F8D6E0', '#F4B4C8', ROSE, '#D8628A'];
const Nuancier: React.FC<{ k: number; n: number; titre: string; texte: string; legende?: string; rot?: number }> = ({ k, n, titre, texte, legende, rot = -2 }) => {
  if (k <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 540, top: 215, transform: `translate(-50%, 0) rotate(${rot}deg) scale(${k})`, transformOrigin: '50% 0', fontFamily: FONT }}>
      <div style={{ display: 'flex', alignItems: 'stretch', gap: 24, background: '#FBFAF6', border: `8px solid ${C.ink}`, borderRadius: 16, padding: '14px 32px 14px 14px', boxShadow: '0 12px 0 rgba(0,0,0,0.4)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, position: 'relative' }}>
          {NUANCES.map((col, i) => (
            <div key={i} style={{ width: 118, height: 50, background: col, border: `4px solid ${C.ink}`, borderRadius: 6, boxShadow: i === n ? `0 0 0 5px #F5D33A` : undefined }} />
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'left' }}>
          <div style={{ fontWeight: 900, fontSize: 42, color: '#9A3A5E', letterSpacing: 2, whiteSpace: 'nowrap' }}>{`P-618 · ${titre}`}</div>
          <div style={{ fontWeight: 1000, fontSize: Math.min(124, Math.floor(1240 / texte.length)), lineHeight: 1.0, color: C.ink, whiteSpace: 'nowrap', marginTop: 4 }}>{texte}</div>
          {legende && <div style={{ fontWeight: 900, fontSize: 46, color: '#C8262A', letterSpacing: 1, whiteSpace: 'nowrap', marginTop: 6 }}>{legende}</div>}
        </div>
      </div>
    </div>
  );
};

// ===== L0 — « Ce rose bonbon a été inventé pour les prisons. »
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.55, 1.2, 1.55], [0.1, 1.28, -0.8], 46, -4) }, { at: d, c: cam([0.45, 1.18, 1.3], [0.1, 1.3, -0.8], 46, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} acts={[{ who: 'brute', at: IN, h: HB, expr: 'colere', seed: 2, gest: 'hanches', tilt: -6, look: { x: 0, y: 0 } }]} />
      <Promesse />
    </AbsoluteFill>
  );
};
const Prisons: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.35, 1.45, AVANT + 1.9], [0.05, 1.3, 0.2], 44, 4) }, { at: d, c: cam([-0.3, 1.45, AVANT + 1.6], [0.05, 1.32, 0.2], 44, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} acts={[{ who: 'brute', at: DOOR, h: HB, expr: 'colere', seed: 2, hands: { l: { x: -70, y: -250 }, r: { x: 74, y: -250 } }, tilt: 8, look: { x: 0, y: 0 } }]} />
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Il devait calmer les pires détenus… en quinze minutes. »
const Pires: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pi = cue(1, 'pires');
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.4, 0.75, 1.0], [0.1, 1.45, -0.8], 44, 5) }, { at: d, c: cam([-0.35, 0.72, 0.9], [0.1, 1.48, -0.8], 44, 6), dur: d }], 0.003), f, [{ at: pi, amp: 2.2 }]);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} focus={[IN[0], 1.4, IN[2]]} cInf={12} acts={[{ who: 'brute', at: IN, h: HB, expr: 'colere', seed: 2, gest: 'tete', tilt: f >= pi ? 12 : -4, flush: 0.7, look: { x: 0, y: -0.2 } }]} />
      <Promesse />
      <Bam k={pop(f, pi) * 0.85} text="GRRR" x={760} y={1150} rot={8} />
    </AbsoluteFill>
  );
};
const Quinze: React.FC<ShotProps> = ({ f, d, cue }) => {
  const qu = cue(1, 'quinze');
  const calme = f >= qu + 6;
  const c = punch(keys(f, [{ at: 0, c: cam([0.4, 1.3, 1.25], [0.12, 1.38, -0.8], 42, -3) }], 0.003), f, qu, 30, 0.005);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} focus={[IN[0], 1.4, IN[2]]} cInf={13} acts={[{ who: 'brute', at: IN, h: HB, expr: calme ? 'reve' : 'colere', seed: 2, gest: calme ? 'ventre' : 'hanches', tilt: calme ? 14 : -4, flush: calme ? 0.8 : 0 }]} />
      <Promesse />
      <Bam k={pop(f, qu) * 0.85} text="15 MIN" x={540} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L2 — « Un chercheur américain montre une carte rose à des hommes, puis appuie sur leur bras tendu. »
const Labo: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mo = cue(2, 'montre');
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.5, 3.4], [0, 1.45, -0.8], 46, 0) }, { at: d, c: cam([0.15, 1.5, 3.0], [0, 1.5, -0.8], 46, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Lab c={c} f={f} acts={[
        { who: 'chercheur', at: CH, h: H, expr: f >= mo ? 'joie' : 'neutre', seed: 1, gest: f >= mo ? 'doigt' : undefined, tilt: 6, look: { x: 0.3, y: -1 } },
        { who: 'sujet', at: SU, h: H, expr: 'pense', seed: 4, gest: 'menton', tilt: -8, look: { x: -0.4, y: -1 } },
      ]} />
      <Card k={pop(f, 2)} text="LE TEST DU BRAS" sub="États-Unis, fin des années 1970" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Appuie: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ap = cue(2, 'appuie');
  const c = keys(f, [{ at: 0, c: cam([0.55, 1.3, 2.1], [-0.05, 1.15, -0.6], 44, 4) }, { at: d, c: cam([0.5, 1.28, 1.9], [-0.05, 1.15, -0.6], 44, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Lab c={c} f={f} focus={[0, 1.0, -0.6]} cInf={11} acts={brasTest(ease(f, ap, ap + 10) * 0.12, 'pense', 'neutre', f)} />
    </AbsoluteFill>
  );
};

// ===== L3 — « Devant le rose, ils résistent moins fort. »
const Resiste: React.FC<ShotProps> = ({ f, d, cue }) => {
  const mo = cue(3, 'moins');
  const down = 0.12 + ease(f, mo - 4, mo + 8) * 0.88;
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.5, 1.25, 1.9], [0.05, 1.2, -0.6], 44, -4) }, { at: d, c: cam([-0.45, 1.22, 1.75], [0.05, 1.18, -0.6], 44, -5), dur: d }], 0.003), f, [{ at: mo + 6, amp: 1.6 }]);
  return (
    <AbsoluteFill>
      <Lab c={c} f={f} acts={brasTest(down, f >= mo ? 'joie' : 'pense', f >= mo ? 'choc' : 'inquiet', f)} />
      <Bam k={pop(f, mo + 6) * 0.85} text="FLOP" x={560} y={1150} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Donc en 1979, il convainc une prison de la Marine, à Seattle, de repeindre des cellules. »
const BAKER: V3 = [-0.42, 0, BUREAU_Z - 0.75];
const MILLER: V3 = [0.42, 0, BUREAU_Z - 0.75];
const VISITE: V3 = [0.35, 0, 0.5];
const Bureau: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.55, 3.0], [-0.1, 1.3, -1.4], 48, 0) }, { at: d, c: cam([0.7, 1.55, 2.6], [-0.1, 1.32, -1.4], 48, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Bu c={c} f={f} acts={[
        { who: 'baker', at: BAKER, h: H, expr: 'pense', seed: 3, gest: 'menton', tilt: -6, look: { x: 0.5, y: 0 } },
        { who: 'miller', at: MILLER, h: H, expr: 'blase', seed: 5, tilt: 6, look: { x: 0.2, y: 0 } },
        { who: 'chercheur', at: VISITE, h: H, expr: 'joie', seed: 1, gest: 'explique', tilt: 8, look: { x: -1, y: 0 }, talk: true },
      ]}>
        <Carte at={pt(VISITE, H, { x: -70, y: -240 }, 0.15)} s={0.6} rot={[0, 0.2, 0.1]} />
      </Bu>
      <Card k={pop(f, 2)} text="SEATTLE, 1979" sub="Prison de la Marine américaine" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Marine: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ma = cue(4, 'Marine');
  const c = punch(keys(f, [{ at: 0, c: cam([0.05, 1.4, 1.3], [0, 1.35, -2.0], 48, -3) }], 0.003), f, ma, 30, 0.004);
  return (
    <AbsoluteFill>
      <Bu c={c} f={f} focus={[0, 1.35, BAKER[2]]} cInf={12} acts={[
        { who: 'baker', at: BAKER, h: H, expr: f >= ma ? 'choc' : 'pense', seed: 3, tilt: f >= ma ? 10 : -6, look: { x: 0.3, y: -0.2 } },
        { who: 'miller', at: MILLER, h: H, expr: f >= ma + 10 ? 'malin' : 'blase', seed: 5, gest: f >= ma + 10 ? 'doigt' : undefined, tilt: -8, look: { x: -0.3, y: -0.2 } },
      ]} />
    </AbsoluteFill>
  );
};
const Repeindre: React.FC<ShotProps> = ({ f, d }) => {
  const peint = interpolate(f, [0, d], [0.18, 0.72], { extrapolateRight: 'clamp' });
  const xr = -CW + 2 * CW * peint;
  const PE: V3 = [xr - 0.3, 0, FOND + 0.55];
  const yr = 1.25 + Math.sin(f / 4) * 0.35;
  const c = keys(f, [{ at: 0, c: cam([0.9, 1.35, 1.4], [-0.25, 1.25, FOND], 46, 3) }, { at: d, c: cam([0.8, 1.35, 1.2], [0.05, 1.3, FOND], 46, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} peint={peint} acts={[{ who: 'peintre', at: PE, h: H, expr: 'joie', seed: 6, hands: { r: { x: 96, y: -250 - (yr - 1.25) * 160 }, l: { x: -50, y: -170 } }, tilt: 6, face: 0 }]}>
        <Rouleau at={[xr - 0.04, yr + 0.12, FOND + 0.1]} rot={[-0.15, 0, 0]} s={1.2} />
      </Ce>
    </AbsoluteFill>
  );
};

// ===== L5 — « La recette : huit pots de blanc pour un pot de rouge. »
const potX = (i: number) => -0.66 + (i % 4) * 0.44;
const potZ = (i: number) => (i < 4 ? -0.35 : 0.2);
const Recette: React.FC<ShotProps> = ({ f, d, cue }) => {
  const c = keys(f, [{ at: 0, c: cam([0, 1.35, 3.0], [0, 0.3, -0.1], 42, 0) }, { at: d, c: cam([0.1, 1.3, 2.75], [0, 0.3, -0.1], 42, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        {Array.from({ length: 8 }, (_, i) => <group key={i} scale={[pop(f, 1 + i * 2), pop(f, 1 + i * 2), pop(f, 1 + i * 2)]} position={[potX(i), 0, potZ(i)]}><Pot at={[0, 0, 0]} color="#F6F4EE" etiquette="BLANC" s={1.3} /></group>)}
      </St>
      <Nuancier k={pop(f, 2)} n={0} titre="LA RECETTE" texte="8 POTS DE BLANC" legende="+ ?" />
    </AbsoluteFill>
  );
};
const RougeShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ro = cue(5, 'rouge');
  const mixT = ease(f, ro + 2, ro + 16);
  const melange = `rgb(${Math.round(246 - 2 * mixT)},${Math.round(244 - 101 * mixT)},${Math.round(238 - 62 * mixT)})`;
  const c = punch(keys(f, [{ at: 0, c: cam([0.0, 1.55, 3.0], [0.05, 0.3, -0.2], 42, -3) }], 0.003), f, ro, 30, 0.006);
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={[0, 0.4, 0]} cInf={12}>
        {Array.from({ length: 8 }, (_, i) => <Pot key={i} at={[potX(i) * 1.2, 0, potZ(i) - 0.9]} color="#F6F4EE" etiquette="BLANC" s={1.2} />)}
        <group scale={[pop(f, 4), pop(f, 4), pop(f, 4)]} position={[0.55, 0, 0.3]}><Pot at={[0, 0, 0]} color="#C8262A" etiquette="ROUGE" s={1.3} /></group>
        <Pot at={[-0.3, 0, 0.3]} color={melange} etiquette="P-618" s={1.8} />
      </St>
      <Nuancier k={1} n={mixT > 0.5 ? 3 : 0} titre="LA RECETTE" texte="8 BLANC + 1 ROUGE" legende={mixT > 0.5 ? '= ROSE BONBON' : undefined} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Le rose prend le nom des deux directeurs : Baker et Miller. »
const CB: V3 = [-0.5, 0, -0.9];
const CM: V3 = [0.5, 0, -0.9];
const Directeurs: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.45, 1.7], [0, 1.3, -1.0], 48, 0) }, { at: d, c: cam([0.2, 1.42, 1.45], [0, 1.32, -1.0], 48, -3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} acts={[
        { who: 'baker', at: CB, h: H, expr: 'joie', seed: 3, gest: 'hanches', tilt: 8 },
        { who: 'miller', at: CM, h: H, expr: 'joie', seed: 5, gest: 'montreG', tilt: -6 },
      ]} />
      <Nuancier k={pop(f, 2)} n={3} titre="LE NOM" texte="ROSE ?" />
    </AbsoluteFill>
  );
};
const BakerShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ba = cue(6, 'Baker'), mi = cue(6, 'Miller');
  const c = punch(punch(keys(f, [{ at: 0, c: cam([0.25, 1.4, 1.35], [0, 1.38, -1.0], 46, 3) }], 0.002), f, ba, 20, 0.005), f, mi, 25, 0.005);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} acts={[
        { who: 'baker', at: CB, h: H, expr: f >= ba ? 'grin' : 'joie', seed: 3, gest: 'hanches', tilt: f >= ba ? 12 : 4, flush: f >= ba ? 0.5 : 0 },
        { who: 'miller', at: CM, h: H, expr: f >= mi ? 'grin' : 'joie', seed: 5, gest: f >= mi ? 'hanches' : 'montreG', tilt: f >= mi ? -12 : -4, flush: f >= mi ? 0.5 : 0 },
      ]} />
      <Nuancier k={1} n={3} titre="LE NOM" texte="ROSE BAKER-MILLER" />
      <Bam k={pop(f, ba) * 0.8} text="BAKER" x={330} y={1180} rot={-8} />
      <Bam k={pop(f, mi) * 0.8} text="MILLER" x={760} y={1180} rot={7} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Résultat, d'après la Marine : aucun incident violent au début de l'essai. »
const Resultat: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.45, AVANT + 1.2], [0.1, 1.25, -0.6], 44, 0) }, { at: d, c: cam([0.28, 1.45, AVANT + 0.95], [0.1, 1.27, -0.6], 44, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} acts={[{ who: 'marin', at: IN, h: H, expr: 'reve', seed: 7, gest: 'ventre', tilt: 14, flush: 0.5 }]} />
      <Nuancier k={pop(f, 2)} n={3} titre="LE RÉSULTAT" texte="0 INCIDENT" legende="d'après la Marine" />
    </AbsoluteFill>
  );
};
const Aucun: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vi = cue(7, 'violent');
  const kt = ease(f, vi, vi + 6);
  const RP: V3 = [0, 1.0, 0];
  const c = punch(keys(f, [{ at: 0, c: cam([0.05, 0.96, 0.82], [0, 0.9, 0], 40, -4) }], 0.003), f, vi, 30, 0.005);
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={RP} cInf={13}>
        <Rapport at={RP} rot={[-0.05, 0, 0.04]} s={1.5} kt={kt} />
      </St>
    </AbsoluteFill>
  );
};

// ===== L8 — « Du coup, tout le monde repeint. »
const MINI_X = [-1.8, -0.9, 0, 0.9, 1.8];
const Repeint: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.2, 1.7, 3.6], [0, 0.4, 0], 44, 0) }, { at: d, c: cam([0.1, 1.6, 3.2], [0, 0.4, 0], 44, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        {MINI_X.map((x, i) => <MiniCellule key={x} at={[x, 0, -0.2 * Math.abs(i - 2)]} rose={f >= 3 + i * 4} k={1} s={0.95} />)}
      </St>
      <Bam k={pop(f, 8) * 0.8} text="TOUT EN ROSE" x={540} y={1180} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Des prisons, des cellules de dégrisement, et même le vestiaire des adversaires d'une équipe de foot américain. »
const Prisons2: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.45, 1.5, AVANT + 1.8], [0.1, 1.25, -0.4], 44, -3) }, { at: d, c: cam([-0.35, 1.5, AVANT + 1.5], [0.1, 1.27, -0.4], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} acts={[{ who: 'detenu', at: [0.2, 0, -0.4], h: H, expr: 'gene', seed: 8, gest: 'tete', tilt: -10, look: { x: 0.5, y: -0.8 } }]} />
    </AbsoluteFill>
  );
};
const COUCHE: V3 = [-1.4, BANC_Y + 0.01, FOND + 0.56];
const Degris: React.FC<ShotProps> = ({ f, d, cue }) => {
  const dg = cue(9, 'dégrisement');
  const c = keys(f, [{ at: 0, c: cam([0.05, 1.0, 1.15], [-0.15, 0.7, FOND + 0.4], 56, 4) }, { at: d, c: cam([0.02, 0.98, 1.0], [-0.15, 0.7, FOND + 0.4], 56, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} focus={[-0.45, 0.7, FOND + 0.56]} cInf={11} acts={[{ who: 'fetard', at: COUCHE, h: H, lean: 90, face: 0, shadow: false, expr: 'endormi', seed: 3, hands: { l: { x: -30, y: -190 }, r: { x: 30, y: -190 } }, tilt: Math.sin(f / 12) * 3, flush: 0.9 }]}>
        <mesh position={[-0.05, BANC_Y / 2, FOND + 0.26]} castShadow receiveShadow><boxGeometry args={[2.3, BANC_Y, 0.5]} /><meshStandardMaterial color="#F0A0BA" roughness={0.8} /></mesh>
      </Ce>
      <Bam k={pop(f, dg) * 0.75} text="ZZZ" x={420} y={1120} rot={-8} />
    </AbsoluteFill>
  );
};
const J1: V3 = [-0.42, 0, 0.9];
const J2: V3 = [0.45, 0, 0.6];
const VestiaireShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ad = cue(9, 'adversaires');
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.55, 3.5], [0, 1.3, -1.5], 52, 0) }, { at: d, c: cam([0.05, 1.55, 3.25], [0, 1.32, -1.5], 52, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ve c={c} f={f} acts={[
        { who: 'joueur1', at: J1, h: 1.75, expr: f >= ad ? 'choc' : 'neutre', seed: 2, gest: f >= ad ? 'tete' : undefined, tilt: -10, look: { x: 0.4, y: -0.6 } },
        { who: 'joueur2', at: J2, h: 1.7, expr: f >= ad + 6 ? 'gene' : 'neutre', seed: 5, tilt: 10, look: { x: -0.5, y: -0.3 } },
      ]} />
      <Card k={pop(f, 2)} text="IOWA" sub="Vestiaire de l'équipe adverse" y={250} rot={-3} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Là-bas, même les urinoirs sont roses. »
const Urinoirs: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ur = cue(10, 'urinoirs');
  const JU: V3 = [0.9, 0, -0.2];
  const c = punch(keys(f, [{ at: 0, c: cam([-0.6, 1.45, 2.9], [1.7, 1.0, -0.6], 50, 4) }], 0.003), f, ur, 30, 0.005);
  return (
    <AbsoluteFill>
      <Ve c={c} f={f} focus={[URINOIRS[1][0], 0.9, URINOIRS[1][2]]} cInf={0} acts={[{ who: 'joueur2', at: JU, h: 1.7, expr: f >= ur ? 'choc' : 'gene', seed: 5, gest: f >= ur ? 'tete' : undefined, tilt: f >= ur ? -12 : 6, look: { x: 1, y: 0 } }]} />
      <Bam k={pop(f, ur + 4) * 0.85} text="ROSES !" x={560} y={1180} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L11 — « En Suisse, une prison ou un poste de police sur cinq en a une. »
const Suisse: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ci = cue(11, 'cinq');
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.5, 3.4], [0, 0.35, 0], 44, 0) }, { at: d, c: cam([0.1, 1.45, 3.1], [0, 0.35, 0], 44, -3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f}>
        {MINI_X.map((x, i) => <MiniCellule key={x} at={[x, 0, -0.2 * Math.abs(i - 2)]} rose={i === 2 && f >= ci} k={pop(f, 2 + i * 3)} s={0.95} />)}
        {/* (drapeau retiré : sous le carton) */}
        <group visible={false} position={[0, 1.15, -0.3]} scale={[pop(f, 6), pop(f, 6), 1]}>
          <mesh><planeGeometry args={[0.6, 0.6]} /><meshStandardMaterial color="#D8262A" /></mesh>
          <mesh position={[0, 0, 0.005]}><planeGeometry args={[0.12, 0.38]} /><meshStandardMaterial color="#ffffff" /></mesh>
          <mesh position={[0, 0, 0.005]}><planeGeometry args={[0.38, 0.12]} /><meshStandardMaterial color="#ffffff" /></mesh>
        </group>
      </St>
      <Nuancier k={pop(f, 2)} n={3} titre="LA CONTAGION" texte="1 SUR 5" legende="des prisons suisses" />
    </AbsoluteFill>
  );
};

// ===== L12 — « En fait, le test du bras avait un défaut : celui qui appuyait voyait la carte. »
const EnFait: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.2, 1.5, 3.0], [0, 1.5, -0.8], 46, -3) }, { at: d, c: cam([-0.15, 1.5, 2.7], [0, 1.52, -0.8], 46, -4), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Lab c={c} f={f} acts={brasTest(0.12, 'pense', 'neutre', f, { chLook: { x: 0.4, y: -0.6 } })} />
      <Card k={pop(f, 2)} text="EN FAIT…" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Voyait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const vo = cue(12, 'voyait');
  const ey: V3 = [CH[0] + 0.02, 1.35, CH[2]];
  const c = punch(keys(f, [{ at: 0, c: cam([-0.3, 1.62, 1.25], [-0.25, 1.6, -0.8], 44, 4) }], 0.003), f, vo, 30, 0.006);
  return (
    <AbsoluteFill>
      <Lab c={c} f={f} focus={ey} cInf={13} acts={brasTest(0.12, f >= vo ? 'malin' : 'pense', 'neutre', f, { chLook: { x: 0.5, y: -1 } })} />
      <Bam k={pop(f, vo + 2) * 0.85} text="IL SAVAIT" x={560} y={1180} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L13 — « C'est comme arbitrer un bras de fer en sachant qui tu veux voir gagner. »
const HC = 1.75;
const RG: V3 = [-0.5, 0, 0.05];
const BL: V3 = [0.5, 0, 0.05];
const ARB: V3 = [0, 0, -0.75];
const brasFer = (t: number, f: number, gagne = false): Act[] => {
  const k = HC / 385;
  const hy = -(TABLE_BRAS_Y + 0.22) / k;
  const shift = t * 0.22 + Math.sin(f / 2.5) * 0.015 * (1 - t); // monde : vers le bleu quand le rouge gagne
  const cx = shift / k;
  return [
    { who: 'rouge', at: RG, h: HC, expr: gagne ? 'grin' : 'colere', seed: 1, hands: { r: { x: 0.5 / k - 8 + cx, y: hy + t * 40 }, l: { x: -60, y: -170 } }, tilt: gagne ? 10 : -6, flush: 0.8 },
    { who: 'bleu', at: BL, h: HC, expr: gagne ? 'choc' : 'colere', seed: 3, hands: { l: { x: -0.5 / k + 8 + cx, y: hy + t * 40 }, r: { x: 60, y: -170 } }, tilt: gagne ? -14 : 6, flush: 0.8 },
  ];
};
const BrasDeFer: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.6, 3.5], [0, 1.0, -0.2], 50, 0) }, { at: d, c: cam([0.05, 1.58, 3.2], [0, 1.02, -0.2], 50, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} acts={[...brasFer(0, f), { who: 'arbitre', at: ARB, h: H, expr: 'neutre', seed: 6, gest: 'hanches', tilt: 4 }]}>
        <TableBras at={[0, 0, 0]} />
      </St>
    </AbsoluteFill>
  );
};
const Gagner: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ga = cue(13, 'gagner');
  const t = ease(f, ga - 8, ga + 4);
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.3, 1.6, 2.6], [0, 1.08, -0.3], 46, -4) }, { at: d, c: cam([-0.25, 1.58, 2.4], [0, 1.1, -0.3], 46, -5), dur: d }], 0.003), f, [{ at: ga + 4, amp: 1.8 }]);
  return (
    <AbsoluteFill>
      <St c={c} f={f} focus={[ARB[0], 1.35, ARB[2]]} cInf={11} acts={[...brasFer(t, f, t > 0.9), { who: 'arbitre', at: ARB, h: H, expr: 'clin', seed: 6, gest: 'doigt', tilt: -12, look: { x: -1, y: 0 } }]}>
        <TableBras at={[0, 0, 0]} />
      </St>
      <Bam k={pop(f, ga + 4) * 0.85} text="TRICHE" x={560} y={1180} rot={6} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Mais à San José, un chef de prison sort son chronomètre. »
const MAIN_CHRONO = { x: 66, y: -262 };
const SanJose: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.45, 1.5, AVANT + 2.55], [-0.25, 1.2, 0], 56, 0) }, { at: d, c: cam([0.42, 1.5, AVANT + 2.4], [-0.25, 1.22, 0], 56, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} acts={[
        { who: 'becker', at: COULOIR, h: H, expr: 'pense', seed: 2, gest: 'menton', tilt: -8, look: { x: -0.6, y: 0 } },
        { who: 'brute', at: [-0.2, 0, -0.3], h: HB, expr: 'colere', seed: 2, gest: 'hanches', tilt: 6 },
      ]} />
      <Card k={pop(f, 2)} text="SAN JOSÉ, 1979" sub="Prison du comté" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const ChronoShot: React.FC<ShotProps> = ({ f, d, cue }) => {
  const so = cue(14, 'sort');
  const lift = ease(f, so - 4, so + 8);
  const hand = { x: MAIN_CHRONO.x, y: -170 + (MAIN_CHRONO.y + 170) * lift };
  const p = pt(COULOIR, H, hand, 0.14);
  const c = punch(keys(f, [{ at: 0, c: cam([COULOIR[0] - 0.35, 1.3, COULOIR[2] + 1.35], [COULOIR[0] + 0.05, 1.2, COULOIR[2]], 44, 4) }], 0.003), f, so + 6, 30, 0.005);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} focus={p} cInf={12} acts={[{ who: 'becker', at: COULOIR, h: H, expr: f >= so ? 'malin' : 'pense', seed: 2, hands: { r: hand, l: { x: -60, y: -170 } }, tilt: 8, look: { x: 0.4, y: 0.6 } }]}>
        <Chrono at={[p[0], p[1] + 0.06, p[2] + 0.02]} rot={[0, -0.2, 0]} s={1.3} t={(f / 30) / 60} />
      </Ce>
    </AbsoluteFill>
  );
};

// ===== L15 à L17 — « Quinze minutes… Vingt minutes… Trois heures… »
const M15: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.4, 1.35, 1.4], [0.1, 1.3, -0.75], 44, 0) }, { at: d, c: cam([0.35, 1.33, 1.2], [0.1, 1.32, -0.75], 44, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} acts={[{ who: 'brute', at: IN, h: HB, expr: 'reve', seed: 2, gest: 'ventre', tilt: 14, flush: 0.7 }]} />
      <Nuancier k={pop(f, 1)} n={3} titre="LE CHRONO" texte="15 MIN" legende="calmes" />
    </AbsoluteFill>
  );
};
const M20: React.FC<ShotProps> = ({ f, d, cue }) => {
  const en = cue(16, "s'énervent");
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.3, 1.45, AVANT + 1.7], [0.05, 1.35, 0.4], 44, -5) }, { at: d, c: cam([-0.25, 1.45, AVANT + 1.5], [0.05, 1.37, 0.4], 44, -6), dur: d }], 0.003), f, [{ at: en, amp: 2.4 }, { at: en + 9, amp: 1.6 }]);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} acts={[{ who: 'brute', at: DOOR, h: HB, expr: 'colere', seed: 2, hands: { l: { x: -70, y: -250 + (f >= en ? Math.sin(f / 1.5) * 10 : 0) }, r: { x: 74, y: -250 - (f >= en ? Math.sin(f / 1.5) * 10 : 0) } }, tilt: f >= en ? 12 * Math.sin(f / 3) : 4, flush: 1 }]} />
      <Nuancier k={pop(f, 1)} n={2} titre="LE CHRONO" texte="20 MIN" legende="énervés" />
    </AbsoluteFill>
  );
};
const GRATTE: V3 = [0.25, 0, FOND + 0.5];
const H3: React.FC<ShotProps> = ({ f, d }) => {
  const g = Math.sin(f / 2.2);
  const c = keys(f, [{ at: 0, c: cam([0.85, 1.3, 0.7], [0.0, 1.25, FOND], 44, 4) }, { at: d, c: cam([0.8, 1.3, 0.55], [0.0, 1.27, FOND], 44, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} ecaille={0.25 + (f / d) * 0.2} acts={[{ who: 'brute', at: GRATTE, h: HB, expr: 'grimace', seed: 2, hands: { l: { x: -90, y: -300 + g * 30 }, r: { x: 90, y: -280 - g * 30 } }, tilt: -10 + g * 4, flush: 1 }]} />
      <Nuancier k={pop(f, 1)} n={0} titre="LE CHRONO" texte="3 H" legende="la peinture saute" />
    </AbsoluteFill>
  );
};
const Arrache: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pe = cue(17, 'peinture');
  const g = Math.sin(f / 2.2);
  const c = kicks(keys(f, [{ at: 0, c: cam([-0.6, 1.5, 1.2], [0.1, 1.3, FOND], 46, -4) }, { at: d, c: cam([-0.55, 1.5, 1.0], [0.1, 1.32, FOND], 46, -5), dur: d }], 0.003), f, [{ at: pe + 4, amp: 1.4 }]);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} ecaille={0.5 + ease(f, 0, d) * 0.5} acts={[{ who: 'brute', at: [GRATTE[0] + 0.35, 0, GRATTE[2]], h: HB, expr: 'colere', seed: 2, hands: { l: { x: -90, y: -310 + g * 30 }, r: { x: 90, y: -290 - g * 30 } }, tilt: 8, flush: 1 }]} />
      <Bam k={pop(f, pe + 2) * 0.85} text="SCRITCH" x={560} y={1180} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Bonne nouvelle : le rose calme. Mauvaise nouvelle : quinze minutes. »
const Bonne: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.38, 1.2], [0.12, 1.36, -0.75], 42, 3) }, { at: d, c: cam([0.25, 1.36, 1.05], [0.12, 1.38, -0.75], 42, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} focus={[IN[0], 1.4, IN[2]]} cInf={13} acts={[{ who: 'brute', at: IN, h: HB, expr: 'joie', seed: 2, gest: 'ventre', tilt: 12, flush: 0.6 }]} />
      <Card k={pop(f, 1)} text="BONNE NOUVELLE" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Mauvaise: React.FC<ShotProps> = ({ f, d, cue }) => {
  const qu = cue(18, 'quinze');
  const hand = MAIN_CHRONO;
  const p = pt(COULOIR, H, hand, 0.14);
  const c = punch(keys(f, [{ at: 0, c: cam([COULOIR[0] - 0.3, 1.35, COULOIR[2] + 1.5], [COULOIR[0] + 0.02, 1.3, COULOIR[2]], 44, -4) }], 0.003), f, qu, 30, 0.006);
  return (
    <AbsoluteFill>
      <Ce c={c} f={f} focus={p} cInf={12} acts={[{ who: 'becker', at: COULOIR, h: H, expr: f >= qu ? 'inquiet' : 'pense', seed: 2, hands: { r: hand, l: { x: -60, y: -170 } }, tilt: -10, look: { x: 0.4, y: 0.6 } }]}>
        <Chrono at={[p[0], p[1] + 0.06, p[2] + 0.02]} rot={[0, -0.2, 0]} s={1.3} t={0.25} />
      </Ce>
      <Card k={pop(f, 1)} text="MAUVAISE NOUVELLE" y={250} rot={3} />
      <Bam k={pop(f, qu) * 0.85} text="15 MIN" x={560} y={1180} rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L19 — « En 2014, des chercheurs tirent enfin au sort : cinquante-neuf détenus suisses, cellule rose ou blanche. »
const CHE: V3 = [0.15, 0, 2.3];
const DG: V3 = [-0.62, 0, -0.5];
const DD: V3 = [0.62, 0, -0.5];
const Essai: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.7, 5.6], [0, 1.15, -0.6], 50, 0) }, { at: d, c: cam([0.0, 1.68, 5.2], [0, 1.17, -0.6], 50, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Deux c={c} f={f} acts={[
        { who: 'chercheuse', at: CHE, h: H, expr: 'pense', seed: 3, gest: 'lit', tilt: 6, look: { x: 0, y: 0.6 } },
        { who: 'chercheur2', at: [CHE[0] - 0.75, 0, CHE[2] + 0.2], h: H, expr: 'neutre', seed: 8, gest: 'menton', tilt: -6 },
      ]}>
        <Tablette at={pt(CHE, H, { x: 0, y: -224 }, 0.16)} rot={[-0.3, 0, 0]} s={1.1} />
      </Deux>
      <Card k={pop(f, 2)} text="SUISSE, 2014" sub="Un vrai test, tiré au sort" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Sort: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ti = cue(19, 'tirent');
  const t = Math.max(0, f - ti) / 30;
  const hw = pt(CHE, H, { x: 70, y: -240 }, 0.15);
  const y = hw[1] + Math.max(0, 2.4 * t - 4.9 * t * t);
  const c = keys(f, [{ at: 0, c: cam([CHE[0] - 0.2, 1.45, CHE[2] + 1.9], [CHE[0] + 0.1, 1.55, CHE[2]], 44, 4) }, { at: d, c: cam([CHE[0] - 0.2, 1.45, CHE[2] + 1.7], [CHE[0] + 0.1, 1.58, CHE[2]], 44, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Deux c={c} f={f} focus={[CHE[0], 1.5, CHE[2]]} cInf={12} acts={[{ who: 'chercheuse', at: CHE, h: H, expr: 'malin', seed: 3, hands: { r: { x: 70, y: -240 }, l: { x: -56, y: -224 } }, tilt: -8, look: { x: 0.4, y: -1 } }]}>
        <Piece at={[hw[0], y, hw[2]]} t={Math.floor(f / 4) % 2 ? 'P' : 'F'} r={0.06} spin={f * 0.7} gold />
      </Deux>
      <Bam k={pop(f, ti + 4) * 0.8} text="PILE OU FACE" x={560} y={1180} rot={-6} />
    </AbsoluteFill>
  );
};
const Cinquante: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ro = cue(19, 'rose'), bl = cue(19, 'blanche');
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.5, 3.7], [0, 1.15, -0.6], 50, -3) }, { at: d, c: cam([0.0, 1.5, 3.45], [0, 1.17, -0.6], 50, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Deux c={c} f={f} acts={[
        { who: 'suisse1', at: DG, h: H, expr: 'colere', seed: 4, gest: 'hanches', tilt: f >= ro ? -10 : 4, look: { x: 0.4, y: 0 } },
        { who: 'suisse2', at: DD, h: H, expr: 'colere', seed: 9, gest: 'hanches', tilt: f >= bl ? 10 : -4, look: { x: -0.4, y: 0 } },
      ]} />
      <Nuancier k={pop(f, 2)} n={f >= bl ? 0 : 3} titre="LE VRAI TEST" texte="59 DÉTENUS" legende={f >= bl ? 'ROSE OU BLANC' : 'tirés au sort'} />
    </AbsoluteFill>
  );
};

// ===== L20 — « Trois jours plus tard, tous sont plus calmes. Aucune différence. »
const TroisJours: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ca = cue(20, 'calmes');
  const k = f >= ca - 6;
  const c = keys(f, [{ at: 0, c: cam([0.0, 1.5, 3.7], [0, 1.15, -0.6], 50, 3) }, { at: d, c: cam([0.0, 1.5, 3.45], [0, 1.17, -0.6], 50, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Deux c={c} f={f} acts={[
        { who: 'suisse1', at: DG, h: H, expr: k ? 'reve' : 'blase', seed: 4, gest: 'ventre', tilt: 12, flush: k ? 0.4 : 0 },
        { who: 'suisse2', at: DD, h: H, expr: k ? 'reve' : 'blase', seed: 9, gest: 'ventre', tilt: -12, flush: k ? 0.4 : 0 },
      ]} />
      <Nuancier k={pop(f, 1)} n={1} titre="APRÈS 3 JOURS" texte="TOUS PLUS CALMES" />
    </AbsoluteFill>
  );
};
const Aucune: React.FC<ShotProps> = ({ f, d, cue }) => {
  const di = cue(20, 'différence');
  const tab = pt(CHE, H, { x: 0, y: -224 }, 0.16);
  const c = punch(keys(f, [{ at: 0, c: cam([CHE[0] + 0.2, 1.3, CHE[2] + 1.45], [CHE[0], 1.12, CHE[2]], 44, -4) }], 0.003), f, di, 30, 0.006);
  return (
    <AbsoluteFill>
      <Deux c={c} f={f} focus={tab} cInf={12} acts={[{ who: 'chercheuse', at: CHE, h: H, expr: f >= di ? 'blase' : 'pense', seed: 3, gest: 'lit', tilt: f >= di ? 12 : 4, look: { x: 0, y: 0.8 } }]}>
        <Tablette at={tab} rot={[-0.15, 0, 0]} s={1.1} />
      </Deux>
      <Bam k={pop(f, di) * 0.85} text="ROSE = BLANC" x={540} y={330} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L21 — « Le rose a peut-être bien adouci quelqu'un… celui qui appuyait sur le bras. »
const Chute1: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.5, 2.8], [-0.05, 1.45, -0.8], 46, 0) }, { at: d, c: cam([0.05, 1.5, 2.5], [-0.05, 1.47, -0.8], 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Lab c={c} f={f} acts={brasTest(0.12, 'pense', 'neutre', f, { chLook: { x: 0.4, y: -1 } })} />
    </AbsoluteFill>
  );
};
const Chute2: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ap = cue(21, 'appuyait');
  const doux = f >= ap;
  const ey: V3 = [CH[0], 1.35, CH[2]];
  const c = punch(keys(f, [{ at: 0, c: cam([-0.3, 1.5, 1.35], [-0.32, 1.42, -0.6], 42, 3) }], 0.002), f, ap, 40, 0.004);
  return (
    <AbsoluteFill>
      <Lab c={c} f={f} focus={ey} cInf={14} acts={brasTest(0.12 + (doux ? ease(f, ap, ap + 10) * 0.3 : 0), doux ? 'reve' : 'pense', 'neutre', f, { chLook: { x: 0.5, y: -1 }, chFlush: doux ? 0.9 : 0 })} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, prisons: Prisons, pires: Pires, quinze: Quinze, labo: Labo, appuie: Appuie, resiste: Resiste,
  bureau: Bureau, marine: Marine, repeindre: Repeindre, recette: Recette, rouge: RougeShot, directeurs: Directeurs,
  baker: BakerShot, resultat: Resultat, aucun: Aucun, repeint: Repeint, prisons2: Prisons2, degris: Degris,
  vestiaire: VestiaireShot, urinoirs: Urinoirs, suisse: Suisse, enfait: EnFait, voyait: Voyait, brasdefer: BrasDeFer,
  gagner: Gagner, sanjose: SanJose, chrono: ChronoShot, m15: M15, m20: M20, h3: H3, arrache: Arrache, bonne: Bonne,
  mauvaise: Mauvaise, essai: Essai, sort: Sort, cinquante: Cinquante, troisjours: TroisJours, aucune: Aucune,
  chute1: Chute1, chute2: Chute2,
};

// (repères gardés pour la lecture : bureau du labo et banc)
export const _REPERES = { BUREAU_Y, BANC_X };
