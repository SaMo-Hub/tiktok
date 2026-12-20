import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Scene3D } from '../three/Scene3D';
import { Siege, Heure } from '../episodes/expulsion3/Siege';
import { Cast } from '../three/acting';
import { LOOKS } from '../episodes/expulsion/cast';
import { CamSpec } from '../lib/rig3d';

// Banc d'essai du siège (à supprimer)
export const Siege4Test: React.FC<{ cam?: CamSpec; heure?: Heure; door?: number }> = ({ cam = { pos: [-5, 1.7, 5], look: [4, 1.2, -8], fov: 55 }, heure = 'jour', door = 0 }) => (
  <AbsoluteFill>
    <Scene3D cam={cam} post={{ bloom: 0.7, bloomThreshold: 0.85, saturation: 0.1 }}>
      <Siege frame={0} heure={heure} door={door} roomItems={['pc', 'tasse']} />
      <Cast f={0} looks={LOOKS as never} acts={[
        { who: 'tani', at: [-1.5, 0, -0.9], expr: 'neutre', gest: 'clavier' },
        { who: 'collegue', at: [3.0, 0, -4.9], expr: 'joie', gest: 'clavier' },
        { who: 'collegue2', at: [-1.5, 0, -8.9], expr: 'neutre' },
        { who: 'patron', at: [-14.4, 0, -2], expr: 'joie', gest: 'invite' },
      ]} />
    </Scene3D>
  </AbsoluteFill>
);
