import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Scene3D } from '../three/Scene3D';
import { Jarre } from '../episodes/jarre3/Jarre';
import { Salle, Mood } from '../episodes/jarre3/Salle';
import { BeanBoard } from '../characters/BeanBoard';
import { LOOKS } from '../episodes/jarre3/cast';
import { CamSpec } from '../lib/rig3d';

// Banc d'essai de la salle 3D (à supprimer)
export const Salle3Test: React.FC<{ cam?: CamSpec; mood?: Mood; focus?: number }> = ({ cam = { pos: [2.5, 2.2, 9], look: [0, 2, -4], fov: 50 }, mood = 'jour', focus = 9 }) => (
  <AbsoluteFill>
    <Scene3D cam={cam} post={{ bloom: 1.1, bloomThreshold: 0.75, focus, focusRange: 5, bokeh: 4 }}>
      <Salle mood={mood} frame={0} />
      <Jarre />
      <BeanBoard look={LOOKS.empereur} at={[0, 1.6, -16.1]} height={1.7} expr="blase" />
      {[-2.6, 2.6].map((x) => <BeanBoard key={x} look={LOOKS.garde} at={[x, 1.2, -14.2]} height={1.8} expr="blase" />)}
      <BeanBoard look={LOOKS.zhang} at={[1.8, 0, 1.4]} height={1.6} expr="joie" lookDir={{ x: -12, y: 0 }} hands={{ l: { x: -180, y: -170 } }} />
      {[[-2.6, -4], [-2.7, -6.5], [2.6, -5], [2.7, -8]].map(([x, z], i) => <BeanBoard key={i} look={i % 2 ? LOOKS.courtisan : LOOKS.courtisan2} at={[x, 0, z]} height={1.55} expr={i % 2 ? 'sournois' : 'neutre'} />)}
    </Scene3D>
  </AbsoluteFill>
);
