import React, { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

// Un même maillage répété à de nombreuses positions (foules, mobilier, immeubles) en un seul appel de dessin.

export const Instanced: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; shadow?: boolean }> = ({ geo, mat, mats, shadow = false }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    mats.forEach((m, i) => ref.current!.setMatrixAt(i, m));
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [mats]);
  return <instancedMesh ref={ref} args={[geo, mat, mats.length]} castShadow={shadow} receiveShadow={shadow} frustumCulled={false} />;
};

export const place = (x: number, y: number, z: number, ry = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sx, sy, sz));

// Texture de texte (panneaux, plaques, unes de journaux) : lignes centrées sur fond uni
export const textTex = (key: string, w: number, h: number, bg: string, lines: { text: string; size: number; color?: string; y: number; weight?: number; font?: string }[], border?: string) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  if (border) {
    g.strokeStyle = border;
    g.lineWidth = Math.max(4, w / 60);
    g.strokeRect(g.lineWidth, g.lineWidth, w - g.lineWidth * 2, h - g.lineWidth * 2);
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const l of lines) {
    g.fillStyle = l.color ?? '#1a1a1a';
    g.font = `${l.weight ?? 900} ${l.size}px ${l.font ?? 'Nunito, sans-serif'}`;
    g.fillText(l.text, w / 2, l.y);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cache.set(key, t);
  return t;
};
const cache = new Map<string, THREE.CanvasTexture>();
