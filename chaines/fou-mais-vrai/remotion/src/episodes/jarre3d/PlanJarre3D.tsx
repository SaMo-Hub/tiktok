import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { Post } from '../../lib/post3d';
import { CamRig, CamSpec } from '../../lib/rig3d';
import { Subtitle } from '../../ui/Subtitle';
import '../../ui/fonts';
import { BeanBoard } from '../../characters/BeanBoard';
import { LOOKS } from '../jarre/cast';
import { Foreground, Placed, WARM } from './Figures';
import { Jarre3D } from './Jarre3D';
import { Salle3D } from './Salle3D';

// Image de contrôle de l'épisode 3 en 3D : la jarre entière, un dragon lâche sa bille,
// la cour floue au fond de la salle éclairée par ses lanternes, Zhang Heng au premier plan.

export const OPEN_CAM: CamSpec = { pos: [1.1, 1.35, 7.2], look: [0.0, 1.35, 0], fov: 40 };

// La salle avec sa lumière, sa caméra et son post-traitement
export const SalleScene: React.FC<{ cam: CamSpec; drops?: number[]; turn?: number; night?: number; focus?: number; jar?: boolean; children?: React.ReactNode }> = ({ cam, drops = [], turn = 0, night = 0, focus, jar = true, children }) => (
  <ThreeCanvas width={1080} height={1920} shadows gl={{ preserveDrawingBuffer: true }}>
    <CamRig c={cam} />
    <Salle3D night={night} />
    {jar && <Jarre3D drops={drops} turn={turn} />}
    {children}
    <Post width={1080} height={1920} s={{ bloom: 1.25, bloomThreshold: 0.55, focus, focusRange: 1.6, bokeh: 6, saturation: 0.12, contrast: 0.1 }} />
  </ThreeCanvas>
);

export const COURT3D: Placed[] = [
  { who: 'empereur', at: [0, 1.65, -10.2], expr: 'blase', seed: 3, height: 1.25 },
  { who: 'rival', at: [-2.3, 0, -6.2], expr: 'sournois', seed: 4 },
  { who: 'rival', at: [2.6, 0, -7.4], expr: 'blase', seed: 5 },
];

export const PlanJarre3D: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#120806' }}>
    <SalleScene cam={OPEN_CAM} drops={[0.45]}>
      {COURT3D.map((f, i) => <BeanBoard key={i} look={LOOKS[f.who]} at={f.at} height={f.height} expr={f.expr} lookDir={f.look} />)}
    </SalleScene>
    <Foreground who="zhang" x={950} y={2020} scale={1.55} frame={0} light={WARM} expr="choc" look={{ x: -16, y: 6 }} rotate={-7} id="zhang-fg" />
    <Subtitle text="et une bille qui tombe." />
  </AbsoluteFill>
);
