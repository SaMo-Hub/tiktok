import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ThreeCanvas } from '@remotion/three';

// Test minimal du rendu WebGL (à supprimer)
export const Cube: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#224' }}>
    <ThreeCanvas width={1080} height={1920} camera={{ position: [0, 0, 4], fov: 40 }}>
      <ambientLight intensity={0.6} />
      <pointLight position={[3, 3, 3]} intensity={40} />
      <mesh rotation={[0.5, 0.6, 0]}><boxGeometry args={[1, 1, 1]} /><meshStandardMaterial color="red" /></mesh>
    </ThreeCanvas>
  </AbsoluteFill>
);
