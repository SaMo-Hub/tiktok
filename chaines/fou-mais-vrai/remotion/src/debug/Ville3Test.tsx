import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Scene3D } from '../three/Scene3D';
import { Ville } from '../episodes/jarre3/Ville';
import { BeanBoard } from '../characters/BeanBoard';
import { LOOKS } from '../episodes/jarre3/cast';
import { CamSpec } from '../lib/rig3d';

// Banc d'essai de la capitale (à supprimer)
export const Ville3Test: React.FC<{ cam?: CamSpec }> = ({ cam = { pos: [1.2, 3.2, 6], look: [0, -4, -60], fov: 50 } }) => (
  <AbsoluteFill>
    <Scene3D cam={cam} env={0.5} post={{ bloom: 0.5, bloomThreshold: 0.9, focus: 60, focusRange: 50, bokeh: 3 }}>
      <Ville frame={0} />
      <BeanBoard look={LOOKS.empereur} at={[0.4, 0, 2.2]} height={1.75} expr="blase" />
    </Scene3D>
  </AbsoluteFill>
);
