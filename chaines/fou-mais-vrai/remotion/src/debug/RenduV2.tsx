import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { PostOverride } from '../lib/post3d';
import { FPS, Line, SceneRef, Word, buildShots, wordTime } from '../lib/timeline';
import type { BeanLook } from '../characters/BeanBoard';
import { Cast, cam, dist, ease, move } from '../three/acting';
import { Lumiere } from '../three/lumiere';
import { Scene3D } from '../three/Scene3D';
import { SHOTS } from '../episodes/meubles3/shots';
import { LOOKS } from '../episodes/meubles3/cast';
import { Immeuble } from '../episodes/meubles3/Decors';
import { MEUBLES3D_DURATION } from '../episodes/meubles3/Episode';
import words from '../../../episodes/2026-11-03-voisin-meubles/words.json';
import lines from '../../../episodes/2026-11-03-voisin-meubles/lines.json';
import scenes from '../../../episodes/2026-11-03-voisin-meubles/scenes-3d.json';

// Banc d'essai du rendu v2 (03/11/2026) : des plans de l'épisode 14 (meubles3) rendus tels quels, mais avec le
// post-traitement v2 (trait encré, flou d'objectif, halo des émissifs, NEUTRAL, étalonnage, ombrage bicolore).
// `mode: 'v1'` rend les mêmes images avec le rendu actuel, pour une planche avant / après :
//   node rv2.mjs RenduV2 <dossier> '*' '{"mode":"v1"}'
// Chaque image occupe une tranche de 30 images de la composition (image 10 de la tranche = 60 % du plan).
// Le dernier plan (`lumiere`) est construit ici : façade de jour éclairée par <Lumiere preset="jour" /> avec des
// personnages `rig: 'toon2'` (panneau éclairé façon cardshade, tache de contact bleu-violet).

const W = words as Word[];
const L = lines as Line[];
const S = scenes as SceneRef[];
const shots = buildShots(S, W, L, MEUBLES3D_DURATION);

type Pick = { id: string; at?: number; grade?: 'jour' | 'dore' | 'nuit' | 'interieur'; cInf?: number };
// intérieur jour, gros plan personnage, façade extérieure, nuit, salle (tribunal), lac au coucher du soleil
const PICKS: Pick[] = [
  { id: 'salon', grade: 'interieur' },
  { id: 'choc', grade: 'interieur', cInf: 18 },
  { id: 'arrivee', grade: 'jour', cInf: 8 },
  { id: 'emporte', grade: 'nuit' },
  { id: 'tribunal', grade: 'interieur', cInf: 10 },
  { id: 'weekend', grade: 'dore', cInf: 8 },
  { id: 'lumiere' },
];
const SLOT = 30;
const OFF = 10;

export const RENDUV2_STILLS: { id: string; frame: number }[] = PICKS.map((p, i) => ({ id: p.id, frame: i * SLOT + OFF }));
export const RENDUV2_DURATION = PICKS.length * SLOT;

const LOOKS_T2: Record<string, BeanLook> = Object.fromEntries(Object.entries(LOOKS).map(([k, v]) => [k, { ...v, rig: 'toon2' as const }]));

// façade de jour, éclairage <Lumiere>, personnages toon2
const LumiereDemo: React.FC<{ f: number }> = ({ f }) => {
  const c = move(cam([1.5, 1.45, 12.2], [1.0, 0.95, 4.2], 44), cam([1.4, 1.4, 11.8], [1.0, 0.95, 4.0], 44), ease(f, 0, 60));
  const fm: [number, number, number] = [0.72, 0, 7.0]; // sur l'allée (y = 0)
  const hm: [number, number, number] = [1.32, 0, 7.3];
  return (
    <Scene3D cam={c} post={{ focus: dist(c.pos, [fm[0], fm[1] + 1.3, fm[2]]), cInf: 10 }} env={0.3}>
      <Lumiere preset="jour" />
      <Immeuble frame={f} />
      <Cast f={f} looks={LOOKS_T2} acts={[
        { who: 'femme', at: fm, h: 1.6, expr: 'joie', seed: 15, tilt: 8, gest: 'leve' },
        { who: 'homme', at: hm, h: 1.6, expr: 'joie', seed: 15, tilt: -6 },
      ]} />
    </Scene3D>
  );
};

export const RenduV2: React.FC<{ stills?: { id: string; frame: number }[]; mode?: 'v1' | 'v2' }> = ({ mode = 'v2' }) => {
  const frame = useCurrentFrame();
  const i = Math.min(PICKS.length - 1, Math.floor(frame / SLOT));
  const p = PICKS[i];
  const k = frame - i * SLOT - OFF;
  const over = mode === 'v2' ? { look: 'v2' as const, ...(p.grade ? { grade: p.grade } : {}), ...(p.cInf !== undefined ? { cInf: p.cInf } : {}) } : null;
  if (p.id === 'lumiere') {
    return (
      <AbsoluteFill style={{ background: '#222' }}>
        <PostOverride.Provider value={mode === 'v2' ? { look: 'v2' } : null}><LumiereDemo f={30 + k} /></PostOverride.Provider>
      </AbsoluteFill>
    );
  }
  const s = shots.find((x) => x.id === p.id)!;
  const f = Math.max(0, Math.floor(s.dur * (p.at ?? 0.6)) + k);
  const Comp = SHOTS[p.id];
  const cue = (line: number, word?: string) => Math.round(wordTime(W, L, line, word) * FPS) - s.from;
  return (
    <AbsoluteFill style={{ background: '#222' }}>
      <PostOverride.Provider value={over}>
        <Comp f={f} d={s.dur} cue={cue} />
      </PostOverride.Provider>
    </AbsoluteFill>
  );
};
