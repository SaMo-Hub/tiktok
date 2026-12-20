import React, { useLayoutEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Caméra des scènes 3D : position, point visé et focale, pilotés image par image depuis Remotion.
// `screenOf` projette un point 3D à l'écran avec exactement la même caméra : c'est ce qui permet
// de poser les personnages 2D (SVG) au bon endroit du décor 3D.

export const NEAR = 0.1;
export const FAR = 1500;

export type CamSpec = { pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number };

export const lerpCam3 = (a: CamSpec, b: CamSpec, t: number): CamSpec => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * t) as [number, number, number],
  look: a.look.map((v, i) => v + (b.look[i] - v) * t) as [number, number, number],
  fov: a.fov + (b.fov - a.fov) * t,
  roll: (a.roll ?? 0) + ((b.roll ?? 0) - (a.roll ?? 0)) * t,
});

const apply = (cam: THREE.PerspectiveCamera, c: CamSpec, w: number, h: number) => {
  cam.position.set(...c.pos);
  cam.fov = c.fov;
  cam.aspect = w / h;
  cam.near = NEAR;
  cam.far = FAR;
  cam.lookAt(...c.look);
  if (c.roll) cam.rotateZ((c.roll * Math.PI) / 180);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
};

export const CamRig: React.FC<{ c: CamSpec; width?: number; height?: number }> = ({ c, width = 1080, height = 1920 }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  // appliquée aussi pendant le rendu : les panneaux des personnages (rendus après CamRig) lisent
  // la position de la caméra pour s'orienter ; sans cela, la 1re image d'un plan les voit de profil
  apply(camera, c, width, height);
  useLayoutEffect(() => {
    apply(camera, c, width, height);
  }, [camera, c, width, height]);
  return null;
};

// Point 3D → pixels écran (et distance à la caméra, pour la taille et le flou)
export const screenOf = (c: CamSpec, p: [number, number, number], w = 1080, h = 1920) => {
  const cam = new THREE.PerspectiveCamera();
  apply(cam, c, w, h);
  const v = new THREE.Vector3(...p);
  const dist = v.distanceTo(cam.position);
  v.project(cam);
  // pixels par mètre à cette distance (pour dimensionner un personnage)
  const ppm = h / (2 * Math.tan((c.fov * Math.PI) / 360) * dist);
  return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, dist, ppm, visible: v.z < 1 };
};
