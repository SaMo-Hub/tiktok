import React, { useLayoutEffect } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Post, PostSettings } from '../lib/post3d';
import { CamRig, CamSpec } from '../lib/rig3d';

// Une scène 3D plein cadre : caméra pilotée, reflets d'environnement, ombres, post-traitement.

const Env: React.FC<{ intensity: number }> = ({ intensity }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = intensity;
    return () => env.dispose();
  }, [gl, scene, intensity]);
  return null;
};

export const Scene3D: React.FC<{ cam: CamSpec; post?: PostSettings; env?: number; children: React.ReactNode }> = ({ cam, post = {}, env = 0.35, children }) => (
  <ThreeCanvas width={1080} height={1920} shadows gl={{ preserveDrawingBuffer: true, antialias: true }}>
    <CamRig c={cam} />
    <Env intensity={env} />
    {children}
    <Post width={1080} height={1920} s={post} />
  </ThreeCanvas>
);
