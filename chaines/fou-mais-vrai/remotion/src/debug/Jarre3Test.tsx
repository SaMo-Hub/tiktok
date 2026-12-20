import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Scene3D } from '../three/Scene3D';
import { Jarre } from '../episodes/jarre3/Jarre';
import { CamSpec } from '../lib/rig3d';

// Banc d'essai de la jarre 3D (à supprimer)
export const Jarre3Test: React.FC<{ cam?: CamSpec; drops?: number[] }> = ({ cam = { pos: [2.2, 2.3, 4.2], look: [0, 1.6, 0], fov: 40 }, drops = [0.4] }) => (
  <AbsoluteFill style={{ background: '#222' }}>
    <Scene3D cam={cam} post={{ bloom: 0.6, bloomThreshold: 0.8 }}>
      <color attach="background" args={['#3a2a24']} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 6, 5]} intensity={3} castShadow />
      <pointLight position={[-3, 3, 2]} intensity={20} color="#ffb070" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[20, 20]} /><meshStandardMaterial color="#5a3a24" /></mesh>
      <Jarre drops={drops} />
    </Scene3D>
  </AbsoluteFill>
);
