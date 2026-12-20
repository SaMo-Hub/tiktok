import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Scene3D } from '../three/Scene3D';
import { Salle } from '../episodes/jarre3/Salle';
import { BeanBoard } from '../characters/BeanBoard';
import { LOOKS } from '../episodes/jarre3/cast';

// Galerie des personnages dans la lumière de la salle (à supprimer)
export const Persos3Test: React.FC = () => (
  <AbsoluteFill>
    <Scene3D cam={{ pos: [0, 1.5, 6.2], look: [0, 1.15, 0], fov: 32 }} post={{ bloom: 0.8, bloomThreshold: 0.8, focus: 6.2, focusRange: 3, bokeh: 3 }}>
      <Salle mood="jour" frame={0} />
      <BeanBoard look={LOOKS.zhang} at={[-0.95, 0, 0.6]} height={1.6} expr="sournois" hands={{ r: { x: 120, y: -330 } }} />
      <BeanBoard look={LOOKS.empereur} at={[0.0, 0, 0.3]} height={1.6} expr="rire" />
      <BeanBoard look={LOOKS.garde} at={[0.95, 0, 0.6]} height={1.65} expr="choc" />
      <BeanBoard look={LOOKS.rival} at={[-0.5, 0, -0.9]} height={1.6} expr="joie" />
      <BeanBoard look={LOOKS.courtisan} at={[0.55, 0, -0.9]} height={1.6} expr="gene" />
    </Scene3D>
  </AbsoluteFill>
);
