import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SalleScene } from '../episodes/jarre3d/PlanJarre3D';

// Gros plan de profil d'un dragon (réglage du modèle, à supprimer)
export const DebugDragon: React.FC<{ cam?: { pos: [number, number, number]; look: [number, number, number]; fov: number } }> = ({ cam = { pos: [2.0, 1.55, 1.1], look: [1.05, 1.42, 0.05], fov: 35 } }) => (
  <AbsoluteFill>
    <SalleScene cam={cam} drops={[0, 0, 0.0]} focus={1.4} />
  </AbsoluteFill>
);
