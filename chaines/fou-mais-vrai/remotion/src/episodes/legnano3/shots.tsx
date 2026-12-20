import React, { useMemo } from 'react';
import * as THREE from 'three';
import { AbsoluteFill, interpolate } from 'remotion';
import { pop } from '../../lib/anim';
import { CamSpec } from '../../lib/rig3d';
import { keys, kicks, punch } from '../../lib/camera2';
import type { PostSettings } from '../../lib/post3d';
import { Act, Cast, V3, cam, dist, ease } from '../../three/acting';
import { Scene3D } from '../../three/Scene3D';
import { textTex } from '../../three/Instanced';
import { Bam as Bam0, Card } from '../../ui/overlays';
import { FONT } from '../../ui/fonts';
import { C } from '../../lib/theme';
import type { ShotProps } from '../agloe/shots';
import { Studio } from '../loto3/Decors';
import { Rue } from '../truie3/Decors';
import { Salle, TABLE_Y, TABLE_Z } from '../danse3/Decors';
import { Bougie } from '../truie3/Decors';
import { Lettre } from '../tetzel3/objets';
import { Drapeau } from '../miroir3/objets';
import { std } from '../gage3/Decors';
import { LOOKS } from './cast';
import { Plaine } from './Decors';
import { CAR_Y, Carroccio, Cavalier, Escadron, Fantassin, Gonfalon, MAT_H, Mur } from './objets';

// Épisode 35 en 3D : « La charrette qui a arrêté toute une armée » (Legnano, 29 mai 1176).
// Style v2 (comme tickets3). Gabarit « la carte d'état-major » : un carton de carte de bataille (`Carte` : PHASE 1 à 4,
// pions, flèches qui se tracent) marque chaque tournant : LA CAVALERIE FUIT, LE MUR TIENT, LE RETOUR, L'EMPEREUR TOMBE.
// Repères : carroccio à l'origine, avant (bœufs) vers -x ; mur de fantassins en arc autour (rayons 8,6 / 7,75 / 6,9) ;
// l'armée impériale arrive de +x. Lieux : la plaine (Plaine), le studio (Studio de loto3), Pavie (Rue de truie3),
// la salle du traité et le scriptorium (Salle de danse3).

type P = PostSettings;
const v2 = (grade: P['grade'], c: CamSpec, focus?: V3, cInf?: number): P =>
  ({ look: 'v2', grade, ...(focus ? { focus: dist(c.pos, focus), cInf: cInf ?? 12 } : { cInf: 0 }) });

const H = 1.6;
const CAR_RY = -Math.PI / 2; // avant du char vers -x
const PLAT = (x: number, z: number): V3 => [x, CAR_Y, z]; // un point sur le plateau

type SceneP = { c: CamSpec; f: number; focus?: V3; cInf?: number; acts?: Act[]; children?: React.ReactNode };
type BatP = SceneP & { soir?: boolean; car?: boolean; mur?: boolean | { a0: number; a1: number; rangs?: number }; marche?: number; cloche?: number; terrain?: boolean };
// La plaine avec le carroccio et le mur (arc par défaut : côté +z et +x, face à la caméra et à l'ennemi)
const Pl: React.FC<BatP> = ({ c, f, focus, cInf, acts = [], children, soir = false, car = true, mur = true, marche = 0, cloche = 0, terrain = true }) => {
  const arc = mur === true ? { a0: -0.35, a1: Math.PI * 0.95, rangs: 3 } : mur || null;
  return (
    <Scene3D cam={c} post={v2(soir ? 'dore' : 'jour', c, focus, cInf)} env={0.35}>
      <Plaine ambiance={soir ? 'soir' : 'jour'} terrain={terrain}>
        {car && <Carroccio at={[0, 0, 0]} ry={CAR_RY} f={f} marche={marche} cloche={cloche} />}
        {arc && <Mur r0={8.6} rangs={arc.rangs ?? 3} a0={arc.a0} a1={arc.a1} />}
        {children}
      </Plaine>
      <Cast acts={acts} f={f} looks={LOOKS} />
    </Scene3D>
  );
};
const St: React.FC<SceneP & { light?: number }> = ({ c, f, focus, cInf, acts = [], children, light }) => (
  <Scene3D cam={c} post={v2('interieur', c, focus, cInf)} env={0.3}>
    <Studio light={light ?? 1.2}>{children}</Studio>
    <Cast acts={acts} f={f} looks={LOOKS} />
  </Scene3D>
);

// Onomatopée : échelle réduite selon la longueur du texte
const Bam: React.FC<{ k: number; text: string; x?: number; y?: number; rot?: number }> = ({ k, text, x = 540, y = 1150, rot = -6 }) => <Bam0 k={k * Math.min(1, 9 / text.length)} text={text} x={x} y={y} rot={rot} />;

// ---- Carton de promesse : visible dès l'image 0, le plus gros texte de la vidéo
const Promesse: React.FC = () => (
  <div style={{ position: 'absolute', left: 540, top: 215, transform: 'translate(-50%, 0) rotate(-2deg)', transformOrigin: '50% 0', background: '#F4EEDC', border: `8px solid ${C.ink}`, borderRadius: 18, padding: '10px 40px 16px', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,0.4)', fontFamily: FONT }}>
    <div style={{ fontWeight: 1000, fontSize: 112, lineHeight: 1.0, color: '#C8302A', letterSpacing: 3, whiteSpace: 'nowrap', WebkitTextStroke: `4px ${C.ink}` }}>UNE CHARRETTE</div>
    <div style={{ fontWeight: 1000, fontSize: 80, lineHeight: 1.05, color: C.ink, letterSpacing: 1, whiteSpace: 'nowrap' }}>CONTRE UN EMPIRE</div>
  </div>
);

// ---- Carton « carte d'état-major » (gabarit de l'épisode)
type Phase = 1 | 2 | 3 | 4;
const TITRES: Record<Phase, string> = { 1: 'LA CAVALERIE FUIT', 2: 'LE MUR TIENT', 3: 'LE RETOUR', 4: "L'EMPEREUR TOMBE" };
const CX = 330, CY = 300; // le carroccio sur la carte
const Pion: React.FC<{ x: number; y: number; c: string; r?: number; rot?: number }> = ({ x, y, c, r = 0, rot = 0 }) => (
  <rect x={x - 13} y={y - 9} width={26} height={18} rx={3} fill={c} stroke="#241726" strokeWidth={3} transform={`rotate(${rot + r} ${x} ${y})`} />
);
const Fleche: React.FC<{ d: string; c: string; k: number; w?: number }> = ({ d, c, k, w = 12 }) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.max(0, Math.min(1, k))} markerEnd={k > 0.9 ? `url(#pointe-${c.slice(1)})` : undefined} />
);
const Carte: React.FC<{ k: number; f: number; at: number; phase: Phase }> = ({ k, f, at, phase }) => {
  if (k <= 0) return null;
  const t = (a: number, b: number) => interpolate(f - at, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const BLEU = '#2E5AA8', NOIR = '#1E1A1E';
  const ring = Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2);
  const casse = phase >= 4;
  return (
    <div style={{ position: 'absolute', left: 540, top: 190, transform: `translate(-50%, 0) rotate(-1.5deg) scale(${k})`, transformOrigin: '50% 0', fontFamily: FONT, width: 900 }}>
      <div style={{ background: '#EAD9B0', border: `8px solid ${C.ink}`, borderRadius: 18, boxShadow: '0 12px 0 rgba(0,0,0,0.4)', padding: '12px 22px 10px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, whiteSpace: 'nowrap' }}>
          <div style={{ fontWeight: 1000, fontSize: 40, color: '#8A3A22', letterSpacing: 2 }}>PHASE {phase}</div>
          <div style={{ fontWeight: 1000, fontSize: 62, color: C.ink, letterSpacing: 1 }}>{TITRES[phase]}</div>
        </div>
        <svg width={840} height={460} viewBox="0 0 840 460">
          <defs>
            {[BLEU, NOIR].map((c) => (
              <marker key={c} id={`pointe-${c.slice(1)}`} viewBox="0 0 10 10" refX={5} refY={5} markerWidth={3.2} markerHeight={3.2} orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={c} /></marker>
            ))}
          </defs>
          <rect x={0} y={0} width={840} height={460} rx={12} fill="#F2E6C4" stroke="#A8865A" strokeWidth={4} />
          {/* rivière, champs, village */}
          <path d="M 0 400 Q 220 360 420 420 Q 620 470 840 410" fill="none" stroke="#8AB8D8" strokeWidth={22} />
          {[[90, 80], [700, 90], [640, 300], [120, 300]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={34} fill="#C8D49A" opacity={0.7} />)}
          <text x={60} y={60} fontSize={26} fontWeight={900} fill="#8A6A44">LEGNANO</text>
          {/* le carroccio et l'anneau de fantassins */}
          {ring.map((a, i) => <Pion key={i} x={CX + Math.cos(a) * 70} y={CY + Math.sin(a) * 52} c={BLEU} rot={(a * 180) / Math.PI + 90} r={casse ? 0 : 0} />)}
          <rect x={CX - 20} y={CY - 14} width={40} height={28} rx={4} fill="#C8302A" stroke="#241726" strokeWidth={4} />
          <line x1={CX} y1={CY - 14} x2={CX} y2={CY - 54} stroke="#241726" strokeWidth={4} />
          <path d={`M ${CX} ${CY - 54} L ${CX + 26} ${CY - 46} L ${CX} ${CY - 38} Z`} fill="#F4F1EA" stroke="#241726" strokeWidth={3} />
          {/* phase 1 : la cavalerie milanaise charge, puis fuit vers le nord-ouest ; les chevaliers arrivent de l'est */}
          {phase === 1 && <>
            {[0, 1, 2].map((i) => <Pion key={i} x={760 - t(0, 30) * 160} y={240 + i * 40} c={NOIR} />)}
            <Fleche d="M 420 260 L 560 260" c={BLEU} k={t(0, 14)} />
            <Fleche d="M 560 220 Q 420 120 170 110" c={BLEU} k={t(16, 34)} w={10} />
            {[0, 1].map((i) => <Pion key={i} x={200 - t(16, 34) * 60} y={100 + i * 30} c={BLEU} rot={-20} />)}
          </>}
          {/* phase 2 : les chevaliers frappent l'anneau, qui tient */}
          {phase >= 2 && phase < 4 && <>
            {[0, 1, 2, 3].map((i) => <Pion key={i} x={phase === 2 ? 470 + Math.abs(Math.sin((f - at) / 6 + i)) * 40 : 520} y={240 + i * 26} c={NOIR} />)}
            {phase === 2 && <>
              <Fleche d="M 700 250 L 430 270" c={NOIR} k={t(0, 12)} />
              <Fleche d="M 700 330 L 430 320" c={NOIR} k={t(8, 20)} />
              {t(12, 16) > 0 && <text x={CX + 80} y={CY + 110} fontSize={44} fontWeight={1000} fill="#2E8A3A" opacity={t(12, 16)}>✓ TIENT</text>}
            </>}
          </>}
          {/* phase 3 : la cavalerie revenue frappe le flanc */}
          {phase === 3 && <>
            {[0, 1, 2].map((i) => <Pion key={i} x={260 + t(0, 26) * 230} y={90 + t(0, 26) * 100 + i * 28} c={BLEU} />)}
            <Fleche d="M 170 100 Q 420 60 500 220" c={BLEU} k={t(0, 26)} w={14} />
          </>}
          {/* phase 4 : l'armée impériale s'enfuit, la couronne tombe */}
          {phase === 4 && <>
            {[0, 1, 2, 3, 4].map((i) => <Pion key={i} x={540 + t(0, 30) * (120 + i * 25)} y={200 + i * 40 + Math.sin(i * 3) * 20} c={NOIR} rot={i * 37} />)}
            <Fleche d="M 560 250 L 800 200" c={NOIR} k={t(4, 22)} w={10} />
            <Fleche d="M 560 330 L 800 380" c={NOIR} k={t(8, 26)} w={10} />
            <g transform={`translate(520 ${270 + t(0, 12) * 30}) rotate(${t(0, 12) * 40})`}>
              <path d="M -24 10 L -24 -10 L -12 2 L 0 -16 L 12 2 L 24 -10 L 24 10 Z" fill="#E8B830" stroke="#241726" strokeWidth={3} />
            </g>
          </>}
        </svg>
      </div>
    </div>
  );
};

// ---- objets de mise en scène
const Couronne3D: React.FC<{ at: V3; rot?: [number, number, number]; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh material={std('#E0B040', 0.3, 0.8)} castShadow><cylinderGeometry args={[0.15, 0.14, 0.09, 20, 1, true]} /></mesh>
    {Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return <mesh key={i} position={[Math.cos(a) * 0.145, 0.09, Math.sin(a) * 0.145]} material={std('#E0B040', 0.3, 0.8)}><coneGeometry args={[0.03, 0.1, 6]} /></mesh>;
    })}
    {Array.from({ length: 3 }, (_, i) => {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      return <mesh key={`g${i}`} position={[Math.cos(a) * 0.152, 0, Math.sin(a) * 0.152]} material={std('#C0302A', 0.3)}><sphereGeometry args={[0.022, 8, 6]} /></mesh>;
    })}
  </group>
);
// Poussière soulevée (bouffées qui gonflent et pâlissent)
const Poussiere: React.FC<{ at: V3; t: number; s?: number; n?: number }> = ({ at, t, s = 1, n = 7 }) => {
  if (t <= 0 || t >= 1) return null;
  return (
    <group position={at} scale={s}>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const r = 0.3 + t * 1.2;
        return <mesh key={i} position={[Math.cos(a) * r, 0.3 + t * 0.6 + (i % 2) * 0.2, Math.sin(a) * r * 0.6]} scale={0.4 + t * 0.9}>
          <sphereGeometry args={[0.5, 10, 8]} /><meshStandardMaterial color="#C8B090" transparent opacity={0.75 * (1 - t)} depthWrite={false} roughness={1} />
        </mesh>;
      })}
    </group>
  );
};
// Panneau de rendez-vous (studio du concert)
const Panneau: React.FC<{ at: V3; texte: string; s?: number }> = ({ at, texte, s = 1 }) => {
  const tex = useMemo(() => textTex(`leg-panneau-${texte}`, 512, 256, '#F5D33A', [{ text: texte, size: Math.min(130, 900 / texte.length), color: '#241726', y: 160 }], '#241726'), [texte]);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 1.5, 0]} material={std('#3A3A44', 0.5, 0.6)}><cylinderGeometry args={[0.05, 0.05, 3, 8]} /></mesh>
      <mesh position={[0, 3.1, 0.06]} castShadow><boxGeometry args={[1.6, 0.8, 0.06]} /><meshStandardMaterial map={tex} roughness={0.6} /></mesh>
    </group>
  );
};
// Foule de concert (silhouettes simples, couleurs vives)
const Foule: React.FC<{ n?: number; seed?: number; f: number; exclude?: (x: number, z: number) => boolean }> = ({ n = 60, seed = 3, f, exclude }) => {
  const pts = useMemo(() => {
    const out: { x: number; z: number; c: string; h: number; ph: number }[] = [];
    let s = seed;
    const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const cols = ['#C05A2A', '#2E8A7A', '#5A4A8A', '#D8A030', '#2E5AA8', '#A83A5A', '#3A3A44'];
    for (let i = 0; i < n; i++) {
      const x = (r() - 0.5) * 14, z = -1 - r() * 12;
      if (exclude?.(x, z)) continue;
      out.push({ x, z, c: cols[i % cols.length], h: 1.55 + r() * 0.3, ph: r() * 6 });
    }
    return out;
  }, [n, seed, exclude]);
  return (
    <group>
      {pts.map((p, i) => {
        const j = Math.abs(Math.sin(f / 5 + p.ph)) * 0.12;
        return (
          <group key={i} position={[p.x, j, p.z]}>
            <mesh position={[0, p.h * 0.45, 0]} material={std(p.c, 0.8)}><capsuleGeometry args={[0.2, p.h * 0.45, 4, 8]} /></mesh>
            <mesh position={[0, p.h * 0.88, 0]} material={std('#E8B898', 0.8)}><sphereGeometry args={[0.15, 10, 8]} /></mesh>
            {i % 3 === 0 && <mesh position={[0.22, p.h * 0.95, 0]} rotation={[0, 0, -0.3]} material={std(p.c, 0.8)}><capsuleGeometry args={[0.05, 0.4, 4, 6]} /></mesh>}
          </group>
        );
      })}
    </group>
  );
};
// Drapeau italien (trois bandes) qui ondule
const Tricolore: React.FC<{ at: V3; f: number; w?: number; h?: number }> = ({ at, f, w = 6, h = 3.6 }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(w / 3, h, 6, 6), [w, h]);
  const geos = useMemo(() => [0, 1, 2].map(() => geo.clone()), [geo]);
  geos.forEach((g, k) => {
    const pos = g.attributes.position as THREE.BufferAttribute;
    const base = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = base.getX(i) + (k - 1) * (w / 3);
      pos.setZ(i, Math.sin(x * 1.3 - f * 0.15) * 0.18);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
  });
  return (
    <group position={at}>
      {['#2E9A4A', '#F4F1EA', '#D0302A'].map((c, k) => <mesh key={k} geometry={geos[k]} position={[(k - 1) * (w / 3), 0, 0]}><meshStandardMaterial color={c} side={THREE.DoubleSide} roughness={0.8} /></mesh>)}
    </group>
  );
};

// ---- plans larges réutilisés
const IMP = { at: [34, 0, 1] as V3, ry: -Math.PI / 2 }; // escadron impérial : avance vers -x
const imperiaux = (f: number, x0: number, v: number, rows = 4, cols = 6, seed = 1, t0 = 0) => (
  <Escadron at={[x0, 0, IMP.at[2]]} ry={IMP.ry} f={f} camp="empire" rows={rows} cols={cols} v={v} t0={t0} seed={seed} tabards={['#E8B830', '#2A2630', '#E8B830']} />
);

// ===== L0 — « Trois mille chevaliers n'ont jamais réussi à renverser une charrette. »
const Accroche: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-17, 2.2, 8.0], [5, 6.4, -0.5], 52, -3) }, { at: d, c: cam([-16, 2.2, 7.5], [5, 6.5, -0.5], 52, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} cloche={1}>
        {imperiaux(f, 19, 5, 4, 6, 1)}
      </Pl>
      <Promesse />
    </AbsoluteFill>
  );
};
const Renverser: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(0, 'renverser');
  const c = punch(keys(f, [{ at: 0, c: cam([-4.5, 0.9, 6.5], [0, 6.4, 0], 54, 5) }], 0.0015), f, re, 30, 0.006);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} cloche={1} mur={{ a0: 0.2, a1: Math.PI * 0.9, rangs: 2 }} acts={[
        { who: 'pretre', at: PLAT(0.6, 0.6), h: H, expr: 'malin', seed: 2, gest: 'bras', tilt: 8 },
      ]} />
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L1 — « Elle n'a pas donné un seul coup, et pourtant, elle a gagné. »
const Coup: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(1, 'coup');
  const c = keys(f, [{ at: 0, c: cam([-3.0, 2.4, 6.2], [-0.3, 2.6, 0], 44, 0) }, { at: d, c: cam([-2.8, 2.4, 5.6], [-0.3, 2.65, 0], 44, 2), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} cloche={1} mur={false} focus={[-0.3, 2.4, 0]} cInf={12} acts={[
        { who: 'pretre', at: PLAT(0.3, 0.7), h: H, expr: f >= co ? 'grin' : 'neutre', seed: 2, gest: 'hanches', tilt: f >= co ? 10 : 0 },
      ]} />
      <Promesse />
      <Bam k={pop(f, co) * 0.85} text="0 COUP" rot={-6} />
    </AbsoluteFill>
  );
};
const Gagne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ga = cue(1, 'gagné');
  const c = keys(f, [{ at: 0, c: cam([0.1, 1.5, 13.8], [0, 1.45, 9.6], 46, -4) }, { at: d, c: cam([0.1, 1.5, 13.4], [0, 1.5, 9.6], 46, -5), dur: d }], 0.003);
  const yes = f >= ga;
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} cloche={1} mur={{ a0: -0.5, a1: -0.15, rangs: 2 }} acts={[
        { who: 'mil1', at: [-0.5, 0, 9.8], h: H, expr: yes ? 'joie' : 'neutre', seed: 1, gest: yes ? 'bras' : 'hanches', tilt: -8 },
        { who: 'mil2', at: [0.55, 0, 9.7], h: H, expr: yes ? 'rire' : 'neutre', seed: 3, gest: yes ? 'leve' : undefined, laugh: yes, tilt: 8 },
      ]} />
      <Promesse />
    </AbsoluteFill>
  );
};

// ===== L2 — « Près de Milan, en 1176, l'empereur Barberousse attaque les villes lombardes. »
const Milan: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-26, 13, 30], [2, 3, -2], 46, 0) }, { at: d, c: cam([-24, 12.5, 28], [2, 3, -2], 46, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={{ a0: -Math.PI, a1: Math.PI, rangs: 2 }}>
        {imperiaux(f, 46, 0, 3, 7, 4)}
      </Pl>
      <Card k={pop(f, 2)} text="LEGNANO, 1176" sub="près de Milan" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Barbe: React.FC<ShotProps> = ({ f, d, cue }) => {
  const em = cue(2, 'barberousse');
  const c = keys(f, [{ at: 0, c: cam([31.5, 1.75, 4.2], [33.8, 1.7, 0.8], 44, 3) }, { at: d, c: cam([31.7, 1.75, 3.8], [33.8, 1.7, 0.8], 44, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} focus={[33.8, 1.5, 0.8]} cInf={12} acts={[
        { who: 'barberousse', at: [33.6, 0, 1.0], h: H, expr: f >= em ? 'malin' : 'colere', seed: 2, gest: f >= em ? 'montreG' : 'hanches', tilt: -8, look: { x: -1, y: 0 } },
        { who: 'chev1', at: [35.0, 0, -0.4], h: H, expr: 'colere', seed: 4, tilt: 5 },
      ]}>
        {imperiaux(f, 40, 0, 3, 5, 2)}
      </Pl>
    </AbsoluteFill>
  );
};
const Attaque: React.FC<ShotProps> = ({ f, d, cue }) => {
  const at = cue(2, 'attaque');
  const x0 = 34 - 7 * (f / 30);
  const c = kicks(keys(f, [{ at: 0, c: cam([x0 - 13, 1.0, 4.5], [x0, 1.8, 0.5], 46, -5) }]), f, [{ at, amp: 2 }, { at: at + 8, amp: 1.5 }]);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={false} terrain={false}>
        {imperiaux(f, 30, 7, 4, 5, 3)}
      </Pl>
      <Bam k={pop(f, at) * 0.8} text="À L'ATTAQUE !" rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L3 — « En face, Milan a sorti son trésor : le carroccio. »
const EnFace: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([2.4, 1.8, 2.4], [5.4, 1.75, 1.3], 46, 0) }, { at: d, c: cam([2.7, 1.8, 2.3], [5.4, 1.75, 1.3], 46, 2), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={{ a0: 0.5, a1: 2.3, rangs: 2 }} acts={[
        { who: 'mil3', at: [5.2, 0, 0.75], h: H, expr: 'colere', seed: 1, gest: 'hanches', tilt: 6, look: { x: -1, y: 0 } },
        { who: 'mil4', at: [5.5, 0, 1.75], h: H, expr: 'inquiet', seed: 3, tilt: -6, look: { x: -1, y: 0 } },
      ]}>
        {imperiaux(f, 34, 0, 3, 6, 6)}
      </Pl>
    </AbsoluteFill>
  );
};
const Tresor: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ca = cue(3, 'carroccio');
  const c = keys(f, [{ at: 0, c: cam([-7.5, 1.4, 7.5], [-3.5, 1.4, 0], 46, 0) }, { at: ca, c: cam([-8.5, 3.2, 10.5], [-0.5, 4.8, 0], 50, 4) }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} cloche={1} mur={false} />
      <Bam k={pop(f, ca) * 0.85} text="LE CARROCCIO" y={1150} rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L4 — « Un énorme chariot tiré par des bœufs, avec un autel, une cloche et l'étendard de la ville. »
const Chariot: React.FC<ShotProps> = ({ f, d }) => {
  const x = -(f / 30) * 0.9;
  const c = keys(f, [{ at: 0, c: cam([-1.5 + x, 2.2, 13], [-1.5 + x, 2.4, 0], 46, 0) }, { at: d, c: cam([-1.6 + x, 2.2, 12.2], [-1.6 + x, 2.5, 0], 46, 2), dur: d }], 0.0);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={v2('jour', c)} env={0.35}>
        <Plaine terrain={false}>
          <Carroccio at={[x, 0, 0]} ry={CAR_RY} f={f} marche={1} />
        </Plaine>
        <Cast acts={[{ who: 'pretre', at: [x + 0.4, CAR_Y, 0.4], h: H, expr: 'joie', seed: 2, gest: 'invite', tilt: 6, look: { x: -1, y: 0 } }]} f={f} looks={LOOKS} />
      </Scene3D>
    </AbsoluteFill>
  );
};
const Autel: React.FC<ShotProps> = ({ f, d, cue }) => {
  const cl = cue(4, 'cloche');
  const c = keys(f, [{ at: 0, c: cam([2.3, 2.5, 4.3], [0.8, 2.1, 0.3], 42, 0) }, { at: cl, c: cam([-1.9, 2.9, 3.4], [-1.55, 2.3, 0], 42, -4) }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} cloche={f >= cl ? 1 : 0} mur={false} focus={f >= cl ? [-1.55, 2.3, 0] : [1.15, 2.0, 0]} cInf={13} acts={[
        { who: 'pretre', at: PLAT(0.9, 0.9), h: H, expr: 'pense', seed: 2, gest: 'lit', tilt: 6, look: { x: 1, y: 0 } },
      ]} />
      <Bam k={pop(f, cl) * 0.7} text="DONG !" x={560} y={1150} rot={6} />
    </AbsoluteFill>
  );
};
const Etendard: React.FC<ShotProps> = ({ f, d, cue }) => {
  const et = cue(4, "l'étendard");
  const c = punch(keys(f, [{ at: 0, c: cam([-2.5, 1.0, 6.5], [0, MAT_H - 1.2, 0], 52, 6) }], 0.0015), f, et, 30, 0.005);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} cloche={1} mur={false} />
    </AbsoluteFill>
  );
};

// ===== L5 — « Mais la cavalerie milanaise charge, se fait balayer, et s'enfuit. »
const Carte1: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([22, 3, 18], [16, 1.6, 0], 46, 0) }, { at: d, c: cam([21, 3, 17], [16, 1.6, 0], 46, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f}>
        <Escadron at={[11, 0, 2]} ry={Math.PI / 2} f={f} camp="milan" rows={2} cols={5} v={6} seed={5} />
      </Pl>
      <Carte k={pop(f, 0)} f={f} at={0} phase={1} />
    </AbsoluteFill>
  );
};
const Balayer: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ba = cue(5, 'balayer');
  const en = cue(5, "s'enfuit");
  const fuite = f >= en;
  const c = kicks(keys(f, [{ at: 0, c: cam([12, 1.6, 9], [20, 1.8, 1], 46, 4) }, { at: en, c: cam([30, 1.8, 9], [22, 1.8, 1], 46, -4) }]), f, [{ at: ba, amp: 3 }]);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={false} car={false} terrain={false}>
        {!fuite && <Escadron at={[16, 0, 2]} ry={Math.PI / 2} f={f} camp="milan" rows={2} cols={4} v={2} seed={5} />}
        {!fuite && imperiaux(f, 30, 6, 3, 4, 2)}
        {fuite && <Escadron at={[22, 0, -1]} ry={-Math.PI / 2 - 0.5} f={f} camp="milan" rows={2} cols={4} v={8} seed={6} t0={en} />}
      </Pl>
      <Bam k={pop(f, ba) * 0.8} text="BALAYÉS !" rot={-6} />
    </AbsoluteFill>
  );
};

// ===== L6 — « Donc il ne reste que des fantassins, serrés autour du chariot. »
const Fantassins: React.FC<ShotProps> = ({ f, d, cue }) => {
  const se = cue(6, 'serrés');
  const c = keys(f, [{ at: 0, c: cam([3.5, 2.0, 15.0], [1.2, 2.4, 6], 46, 0) }, { at: se, c: cam([5.5, 6.5, 17.5], [0.5, 2.5, 2], 46, 3) }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} cloche={1} mur={{ a0: -0.6, a1: Math.PI, rangs: 3 }} acts={[
        { who: 'mil2', at: [1.4, 0, 9.8], h: H, expr: 'peur', seed: 2, gest: 'ventre', tilt: 8, look: { x: 1, y: 0.3 } },
      ]} />
    </AbsoluteFill>
  );
};

// ===== L7 — « Boucliers collés, lances entre les boucliers, premier rang à genoux. »
const Boucliers: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([12.5, 1.0, 5.0], [8.2, 1.1, 3.0], 46, 0) }, { at: d, c: cam([12.5, 1.0, 1.0], [8.4, 1.1, -0.6], 46, 3), dur: d }], 0.0);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={{ a0: 0.2, a1: 2.8, rangs: 3 }} />
    </AbsoluteFill>
  );
};
const Genou: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ge = cue(7, 'genoux');
  const c = punch(keys(f, [{ at: 0, c: cam([11.3, 0.75, 1.0], [8.6, 0.8, 0.2], 40, -4) }], 0.0015), f, ge, 30, 0.006);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={{ a0: 1.2, a1: 2.0, rangs: 3 }} focus={[8.6, 0.8, 0.2]} cInf={12} />
      <Bam k={pop(f, ge) * 0.75} text="À GENOUX" rot={5} />
    </AbsoluteFill>
  );
};

// ===== L8 — « Les chevaliers chargent. Encore. Et encore. Pendant des heures. »
const charge = (f: number, f0: number, x0 = 28) => Math.max(10.6, x0 - Math.max(0, f - f0) * 0.5);
const Charge1: React.FC<ShotProps> = ({ f, d, cue }) => {
  const imp = Math.round((28 - 10.6) / 0.5);
  const c = kicks(keys(f, [{ at: 0, c: cam([4.4, 2.7, 1.3], [16, 1.6, 1.0], 46, 0) }]), f, [{ at: imp, amp: 3 }]);
  const x = charge(f, 0);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={{ a0: 1.0, a1: 2.2, rangs: 3 }} car={false}>
        <Escadron at={[x, 0, 1]} ry={-Math.PI / 2} f={f} camp="empire" rows={2} cols={4} seed={8} galop={x > 10.7 ? 1 : 0.3} tabards={['#E8B830', '#2A2630']} />
      </Pl>
      <Bam k={pop(f, imp) * 0.8} text="BAM !" rot={-8} />
    </AbsoluteFill>
  );
};
const Encore: React.FC<ShotProps> = ({ f, d, cue }) => {
  const e1 = cue(8, 'encore');
  const recul = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - 6) / 14)) * Math.PI)) * 2.5;
  const c = kicks(keys(f, [{ at: 0, c: cam([14, 2.4, 10.5], [10, 1.4, 1.5], 46, 5) }]), f, [{ at: 6, amp: 3 }, { at: d - 4, amp: 2 }]);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={{ a0: 0.6, a1: 2.4, rangs: 3 }} car={false}>
        <Escadron at={[10.8 + recul, 0, 1.5]} ry={-Math.PI / 2} f={f} camp="empire" rows={1} cols={5} seed={9} galop={0.6} tabards={['#2A2630', '#E8B830']} />
      </Pl>
      <Bam k={pop(f, e1) * 0.8} text="ENCORE !" rot={6} />
    </AbsoluteFill>
  );
};
const Heures: React.FC<ShotProps> = ({ f, d, cue }) => {
  const he = cue(8, 'heures');
  const x = 10.8 + Math.abs(Math.sin(f / 9)) * 1.6;
  const c = keys(f, [{ at: 0, c: cam([20, 7, 16], [8, 1.5, 0], 46, 0) }, { at: d, c: cam([19, 6.6, 15], [8, 1.5, 0], 46, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={{ a0: 0.0, a1: Math.PI, rangs: 3 }}>
        <Escadron at={[x, 0, 1.5]} ry={-Math.PI / 2} f={f} camp="empire" rows={2} cols={5} seed={10} galop={0.7} tabards={['#E8B830', '#2A2630']} />
      </Pl>
      <Carte k={pop(f, 0)} f={f} at={0} phase={2} />
      <Bam k={pop(f, he) * 0.75} text="DES HEURES" y={1210} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L9 — « Mais le mur ne casse pas. »
const MurTient: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ca = cue(9, 'casse');
  const c = punch(keys(f, [{ at: 0, c: cam([7.6, 1.7, 4.3], [10.5, 1.6, 0.8], 44, 4) }], 0.002), f, ca, 25, 0.005);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={{ a0: 1.4, a1: 1.9, rangs: 1 }} focus={[8.9, 1.6, 1.3]} cInf={12} acts={[
        { who: 'mil1', at: [8.7, 0, 0.6], h: H, expr: 'colere', seed: 1, gest: 'bras', tilt: -10, look: { x: 1, y: 0 } },
        { who: 'mil4', at: [9.1, 0, 2.0], h: H, expr: f >= ca ? 'grin' : 'colere', seed: 3, gest: f >= ca ? 'doigt' : 'hanches', tilt: 10, look: { x: 1, y: 0 } },
      ]}>
        <Escadron at={[12.6 + Math.abs(Math.sin(f / 7)) * 0.6, 0, 1.4]} ry={-Math.PI / 2} f={f} camp="empire" rows={1} cols={3} seed={11} galop={0.4} />
      </Pl>
      <Bam k={pop(f, ca) * 0.8} text="IL TIENT !" rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L10 — « Parce que fuir, c'est abandonner le carroccio : la honte pour toute la ville. »
const Fuir: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ab = cue(10, 'abandonner');
  const ho = cue(10, 'honte');
  const c = keys(f, [{ at: 0, c: cam([2.3, 1.75, 9.4], [2.6, 1.9, 5.6], 44, 0) }, { at: ab, c: cam([2.6, 2.2, 10.6], [1.9, 3.0, 2.0], 46, -4) }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} cloche={1} mur={{ a0: 0.75, a1: 1.6, rangs: 2 }} acts={[
        { who: 'mil3', at: [2.6, 0, 5.6], h: H, expr: f >= ho ? 'gene' : 'inquiet', seed: 2, gest: f >= ho ? 'tete' : 'menton', tilt: f >= ho ? 12 : -6, look: { x: -0.5, y: -0.2 }, flush: f >= ho ? 1 : 0 },
      ]} />
      <Bam k={pop(f, ho) * 0.8} text="LA HONTE" rot={5} />
    </AbsoluteFill>
  );
};

// ===== L11 — « En fait, la charrette ne se battait pas : c'était un point de ralliement. »
const EnFait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ra = cue(11, 'ralliement');
  const k = ease(f, ra - 6, ra + 6);
  const c = keys(f, [{ at: 0, c: cam([0.5, 30, 22], [0, 0, 0], 46, 0) }, { at: d, c: cam([0.5, 28, 20.5], [0, 0, 0], 46, 3), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={{ a0: -Math.PI, a1: Math.PI, rangs: 2 }}>
        {k > 0 && <mesh position={[0, 15, 0]}><cylinderGeometry args={[1.1, 1.6, 30, 24, 1, true]} /><meshBasicMaterial color="#FFE27A" transparent opacity={0.45 * k} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} /></mesh>}
        {k > 0 && <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[9.6 - k, 10, 64]} /><meshBasicMaterial color="#FFE27A" transparent opacity={0.8 * k} toneMapped={false} /></mesh>}
      </Pl>
      <Bam k={pop(f, ra) * 0.8} text="RALLIEMENT" y={1160} rot={-4} />
    </AbsoluteFill>
  );
};

// ===== L12 — « C'est comme le point de rendez-vous d'un concert : quand on se perd, on sait où revenir. »
const exConcert = (x: number, z: number) => Math.abs(x) < 2.2 && z > -4.5;
const Concert: React.FC<ShotProps> = ({ f, d, cue }) => {
  const pe = cue(12, 'perd');
  const c = keys(f, [{ at: 0, c: cam([0.2, 2.0, 4.2], [0.1, 1.9, -1.6], 46, 0) }, { at: d, c: cam([0.2, 2.0, 3.7], [0.1, 1.95, -1.6], 46, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={1.1} acts={[
        { who: 'ami1', at: [-0.6, 0, -1.0], h: H, expr: f >= pe ? 'peur' : 'inquiet', seed: 1, gest: f >= pe ? 'tete' : 'menton', tilt: -10, look: { x: -1, y: 0 } },
      ]}>
        <Foule f={f} exclude={exConcert} />
        <Panneau at={[0.75, 0, -3.4]} texte="RDV ICI" />
      </St>
      <Card k={pop(f, 2)} text="AUJOURD'HUI" sub="un concert" y={250} rot={3} />
    </AbsoluteFill>
  );
};
const Revenir: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(12, 'revenir');
  const c = keys(f, [{ at: 0, c: cam([1.0, 2.0, 3.8], [1.1, 2.1, -2.6], 44, -3) }, { at: d, c: cam([1.0, 2.0, 3.3], [1.1, 2.15, -2.6], 44, -4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={1.1} acts={[
        { who: 'ami2', at: [1.7, 0, -2.6], h: H, expr: 'joie', seed: 3, gest: 'bras', tilt: 8 },
        { who: 'ami1', at: [0.35, 0, -2.2], h: H, expr: f >= re ? 'rire' : 'joie', seed: 1, walk: f < re, laugh: f >= re, tilt: -6, look: { x: 1, y: 0 } },
      ]}>
        <Foule f={f} exclude={exConcert} seed={8} />
        <Panneau at={[1.3, 0, -3.0]} texte="RDV ICI" />
      </St>
    </AbsoluteFill>
  );
};

// ===== L13 — « Justement, les cavaliers en fuite reviennent… et frappent l'empereur sur le flanc. »
const Retour: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-12, 9, 26], [8, 1.5, 0], 46, 0) }, { at: d, c: cam([-11, 8.6, 24.5], [8, 1.5, 0], 46, 2), dur: d }], 0.002);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={{ a0: 0.0, a1: Math.PI, rangs: 2 }}>
        <Escadron at={[-4, 0, 13]} ry={Math.PI / 2} f={f} camp="milan" rows={2} cols={4} v={7} seed={12} />
        <Escadron at={[11.5 + Math.abs(Math.sin(f / 8)) * 1.2, 0, 0.5]} ry={-Math.PI / 2} f={f} camp="empire" rows={3} cols={5} seed={13} galop={0.5} tabards={['#E8B830', '#2A2630']} />
      </Pl>
      <Carte k={pop(f, 0)} f={f} at={0} phase={3} />
    </AbsoluteFill>
  );
};
const Flanc: React.FC<ShotProps> = ({ f, d, cue }) => {
  const fr = cue(13, 'frappent');
  const c = kicks(keys(f, [{ at: 0, c: cam([14, 1.8, 13.5], [14.5, 1.7, 3], 46, -5) }]), f, [{ at: fr, amp: 4 }, { at: fr + 9, amp: 2 }]);
  const x = Math.min(13.2, 5 + (f / 30) * 9);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={false} car={false} terrain={false}>
        <Escadron at={[x - 1.5, 0, 3.4]} ry={Math.PI / 2 + 0.3} f={f} camp="milan" rows={2} cols={2} seed={14} />
        <Cavalier at={[15.5, 0, 2.0]} ry={-Math.PI / 2} f={f} camp="empire" chute={ease(f, fr, fr + 12)} seed={3} galop={0.5} />
        <Cavalier at={[13.2, 0, 1.0]} ry={-Math.PI / 2 + 0.3} f={f} camp="empire" tabard="#2A2630" chute={ease(f, fr + 6, fr + 18)} seed={4} galop={0.5} />
        <Poussiere at={[15.0, 0, 2.4]} t={(f - fr) / 24} s={1.6} />
      </Pl>
      <Bam k={pop(f, fr) * 0.85} text="CRAC !" rot={-8} />
    </AbsoluteFill>
  );
};

// ===== L14 — « Le porte-étendard tombe, le cheval de Barberousse est tué, l'empereur disparaît. »
const Porteur: React.FC<ShotProps> = ({ f, d, cue }) => {
  const to = cue(14, 'tombe');
  const k = ease(f, to, to + 10);
  const c = keys(f, [{ at: 0, c: cam([16.3, 2.0, 5.2], [16.0, 2.1, 0.5], 44, 4) }, { at: d, c: cam([16.3, 1.9, 4.8], [16.0, 2.0, 0.5], 44, 6), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={false} car={false} terrain={false} focus={[16, 1.5, 0.6]} cInf={12} acts={[
        { who: 'porteur', at: [16.0, 0, 0.6], h: H, expr: f >= to ? 'choc' : 'colere', seed: 2, lean: k * 75, face: 0, hands: { l: { x: -60, y: -200 }, r: { x: 75, y: -260 } }, tilt: f >= to ? -14 : 0 },
      ]}>
        <group position={[16.0, 0, 0.55]} rotation={[0, 0, -k * 1.25]}>
          <Drapeau at={[0.42, 0.6, 0]} s={3.2} color="#E8B830" f={f} />
        </group>
        <Poussiere at={[15.0, 0, 0.9]} t={(f - to - 6) / 22} s={1.2} />
      </Pl>
    </AbsoluteFill>
  );
};
const ChevalTue: React.FC<ShotProps> = ({ f, d, cue }) => {
  const tu = cue(14, 'tué');
  const c = kicks(keys(f, [{ at: 0, c: cam([16.5, 1.5, 7.5], [16.2, 1.4, 1.0], 44, -4) }]), f, [{ at: tu, amp: 3 }]);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={false} car={false} terrain={false}>
        <Cavalier at={[16.6, 0, 1.0]} ry={Math.PI / 2} f={f} camp="empire" tabard="#B02A2A" chute={ease(f, tu - 4, tu + 10)} seed={6} galop={0.6} lance={false} />
        <Poussiere at={[17.4, 0, 1.2]} t={(f - tu) / 24} s={1.4} />
      </Pl>
      <Bam k={pop(f, tu) * 0.8} text="L'EMPEREUR !" rot={5} />
    </AbsoluteFill>
  );
};
const Disparait: React.FC<ShotProps> = ({ f, d, cue }) => {
  const di = cue(14, 'disparaît');
  const c = keys(f, [{ at: 0, c: cam([16.9, 0.55, 2.4], [16.4, 0.15, 0.6], 40, 5) }, { at: d, c: cam([16.85, 0.55, 2.1], [16.4, 0.15, 0.6], 40, 6), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={false} car={false} terrain={false} focus={[16.4, 0.1, 0.6]} cInf={13}>
        <Couronne3D at={[16.4, 0.12, 0.6]} rot={[0.0, 0.4, 1.15]} s={1.3} />
        <Poussiere at={[16.0, 0, -0.6]} t={0.4 + (f / d) * 0.5} s={1.6} />
      </Pl>
      <Carte k={pop(f, di)} f={f} at={di} phase={4} />
    </AbsoluteFill>
  );
};

// ===== L15 — « Son armée le croit mort, et s'enfuit. »
const Fuite: React.FC<ShotProps> = ({ f, d, cue }) => {
  const en = cue(15, "s'enfuit");
  const c = keys(f, [{ at: 0, c: cam([6.0, 1.5, 10.8], [9.5, 1.5, 4.0], 46, 0) }, { at: d, c: cam([5.8, 1.5, 10.3], [9.5, 1.55, 4.0], 46, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} mur={{ a0: 0.7, a1: 1.4, rangs: 1 }} acts={[
        { who: 'mil2', at: [8.2, 0, 6.6], h: H, expr: f >= en ? 'rire' : 'choc', seed: 2, gest: f >= en ? 'bras' : 'tete', laugh: f >= en, tilt: 8 },
        { who: 'mil1', at: [9.6, 0, 5.6], h: H, expr: f >= en ? 'joie' : 'choc', seed: 4, gest: f >= en ? 'leve' : undefined, tilt: -8 },
      ]}>
        <Escadron at={[12, 0, -4]} ry={Math.PI / 2} f={f} camp="empire" rows={3} cols={4} v={5} seed={15} tabards={['#E8B830', '#2A2630']} />
      </Pl>
      <Bam k={pop(f, en) * 0.8} text="SAUVE QUI PEUT !" rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L16 — « Bonne nouvelle pour lui : il réapparaît trois jours plus tard. Mauvaise nouvelle : il doit signer la paix. »
const Pavie: React.FC<ShotProps> = ({ f, d, cue }) => {
  const re = cue(16, 'réapparaît');
  const z = -6 + Math.min(1, f / 40) * 3.5;
  const c = keys(f, [{ at: 0, c: cam([0.5, 1.6, 2.4], [0, 1.4, -4], 46, 0) }, { at: d, c: cam([0.45, 1.6, 2.0], [0, 1.45, -4], 46, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={v2('jour', c)} env={0.3}>
        <Rue frame={f} paris />
        <Cast f={f} looks={LOOKS} acts={[
          { who: 'barberousse', at: [0, 0, z], h: H, expr: f >= re ? 'grin' : 'grimace', seed: 2, walk: f < 40, gest: f >= re ? 'bras' : undefined, tilt: 8 },
          { who: 'ville1', at: [-1.3, 0, -1.6], h: H, expr: f >= re ? 'choc' : 'neutre', seed: 3, gest: f >= re ? 'tete' : undefined, tilt: -8, look: { x: 1, y: 0 } },
          { who: 'ville2', at: [1.35, 0, -1.9], h: H, expr: f >= re ? 'choc' : 'neutre', seed: 5, tilt: 10, look: { x: -1, y: 0 } },
        ]} />
      </Scene3D>
      <Card k={pop(f, 2)} text="PAVIE" sub="trois jours plus tard" y={250} rot={-3} />
      <Bam k={pop(f, re) * 0.8} text="VIVANT !" rot={6} />
    </AbsoluteFill>
  );
};
const Paix: React.FC<ShotProps> = ({ f, d, cue }) => {
  const si = cue(16, 'signer');
  const c = keys(f, [{ at: 0, c: cam([0.25, 1.55, 1.7], [0, 1.35, TABLE_Z - 0.4], 42, 0) }, { at: d, c: cam([0.2, 1.55, 1.3], [0, 1.37, TABLE_Z - 0.4], 42, 4), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={v2('interieur', c, [0, 1.3, TABLE_Z - 0.4], 12)} env={0.3}>
        <Salle frame={f} table />
        <Lettre at={[0, TABLE_Y + 0.02, TABLE_Z + 0.25]} rot={[-Math.PI / 2, 0, 0.05]} s={1.2} stamp={ease(f, si, si + 4)} />
        <Cast f={f} looks={LOOKS} acts={[
          { who: 'barberousse', at: [0, 0, TABLE_Z - 0.6], h: H, expr: f >= si ? 'grimace' : 'blase', seed: 2, gest: 'ecrit', tilt: f >= si ? -12 : -4 },
        ]} />
      </Scene3D>
      <Bam k={pop(f, si) * 0.8} text="LA PAIX" rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L17 — « Et la fameuse Compagnie de la Mort, jurée de mourir pour le chariot ? Une légende écrite cent cinquante ans plus tard. »
const Compagnie: React.FC<ShotProps> = ({ f, d }) => {
  const c = keys(f, [{ at: 0, c: cam([-0.1, 1.4, 7.6], [-0.1, 1.65, 3.0], 50, -4) }, { at: d, c: cam([-0.1, 1.4, 7.2], [-0.1, 1.7, 3.0], 50, -5), dur: d }], 0.003);
  return (
    <AbsoluteFill style={{ filter: 'sepia(0.55) saturate(1.1)' }}>
      <Pl c={c} f={f} soir mur={false} cloche={1} acts={[
        { who: 'milcav', at: [-0.62, 0, 3.5], h: H, expr: 'colere', seed: 1, gest: 'leve', tilt: -8 },
        { who: 'mil1', at: [0.0, 0, 3.7], h: H, expr: 'colere', seed: 3, gest: 'bras', tilt: 6 },
        { who: 'mil4', at: [0.62, 0, 3.4], h: H, expr: 'colere', seed: 5, gest: 'leve', tilt: 10 },
      ]} />
      <Card k={pop(f, 2)} text="LA COMPAGNIE DE LA MORT" sub="selon la légende" y={250} rot={-3} />
    </AbsoluteFill>
  );
};
const Legende: React.FC<ShotProps> = ({ f, d, cue }) => {
  const ce = cue(17, 'cent');
  const c = keys(f, [{ at: 0, c: cam([0.3, 1.5, 0.4], [0, 1.25, TABLE_Z - 0.5], 42, 3) }, { at: d, c: cam([0.25, 1.5, 0.0], [0, 1.27, TABLE_Z - 0.5], 42, 5), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <Scene3D cam={c} post={v2('nuit', c, [0, 1.2, TABLE_Z - 0.5], 12)} env={0.15}>
        <Salle frame={f} nuit table />
        <Lettre at={[0, TABLE_Y + 0.02, TABLE_Z + 0.2]} rot={[-Math.PI / 2, 0, -0.08]} s={1.1} stamp={0} />
        <Bougie at={[-0.55, TABLE_Y, TABLE_Z + 0.05]} f={f} light={0.8} />
        <Cast f={f} looks={LOOKS} acts={[
          { who: 'moine', at: [0, 0, TABLE_Z - 0.6], h: H, expr: 'malin', seed: 2, gest: 'ecrit', tilt: 8 },
        ]} />
      </Scene3D>
      <Card k={pop(f, 2)} text="MILAN, VERS 1330" sub="un chroniqueur" y={250} rot={3} />
      <Bam k={pop(f, ce) * 0.8} text="150 ANS APRÈS" rot={-5} />
    </AbsoluteFill>
  );
};

// ===== L18 — « Aujourd'hui, Legnano est la seule ville, avec Rome, citée dans l'hymne italien. »
const Hymne: React.FC<ShotProps> = ({ f, d, cue }) => {
  const hy = cue(18, "l'hymne");
  const c = keys(f, [{ at: 0, c: cam([0.05, 1.6, 5.6], [0, 1.6, -1.5], 46, 0) }, { at: d, c: cam([0.05, 1.6, 5.1], [0, 1.65, -1.5], 46, 3), dur: d }], 0.003);
  return (
    <AbsoluteFill>
      <St c={c} f={f} light={1.2} acts={[
        { who: 'fan1', at: [-0.78, 0, -1.2], h: H, expr: 'joie', seed: 1, gest: 'ventre', talk: true, tilt: -8 },
        { who: 'fan2', at: [0.05, 0, -1.4], h: H, expr: 'rire', seed: 3, gest: f >= hy ? 'bras' : 'ventre', talk: true, tilt: 6 },
        { who: 'fan3', at: [0.8, 0, -1.2], h: H, expr: 'joie', seed: 5, gest: 'ventre', talk: true, tilt: 10 },
      ]}>
        <Tricolore at={[0, 2.6, -4]} f={f} w={7} h={4} />
      </St>
      <Bam k={pop(f, hy) * 0.8} text="LEGNANO ♪" rot={5} />
    </AbsoluteFill>
  );
};

// ===== L19 — « Grâce à une charrette qui n'a jamais donné un seul coup. »
const Fin: React.FC<ShotProps> = ({ f, d, cue }) => {
  const co = cue(19, 'coup');
  const c = punch(keys(f, [{ at: 0, c: cam([-9.5, 2.2, 9.5], [-0.5, 4.4, 0], 48, 3) }], 0.0025), f, co - 10, 30, 0.004);
  return (
    <AbsoluteFill>
      <Pl c={c} f={f} soir cloche={1} mur={{ a0: -0.6, a1: 0.9, rangs: 2 }} />
      <Bam k={pop(f, co) * 0.85} text="0 COUP" rot={-6} />
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  accroche: Accroche, renverser: Renverser, coup: Coup, gagne: Gagne, milan: Milan, barbe: Barbe, attaque: Attaque,
  enface: EnFace, tresor: Tresor, chariot: Chariot, autel: Autel, etendard: Etendard, carte1: Carte1, balayer: Balayer,
  fantassins: Fantassins, boucliers: Boucliers, genou: Genou, charge1: Charge1, encore: Encore, heures: Heures, mur: MurTient,
  fuir: Fuir, enfait: EnFait, concert: Concert, revenir: Revenir, retour: Retour, flanc: Flanc, porteur: Porteur,
  cheval: ChevalTue, disparait: Disparait, fuite: Fuite, pavie: Pavie, paix: Paix, compagnie: Compagnie, legende: Legende,
  hymne: Hymne, fin: Fin,
};

export const _REPERES = { Fantassin, Gonfalon, interpolate };
