import React, { useEffect, useMemo, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useThree } from '@react-three/fiber';
import { continueRender, delayRender } from 'remotion';
import * as THREE from 'three';
import { C } from '../lib/theme';
import type { BoardProps } from './BeanBoard';
import { Eyes, Mouth } from './Puppet';

// Marionnette bean en volume (épisode 5 et suivants) : tête sphérique, robe tournée (lathe) à section
// ovale, bras en tubes, cheveux en relief. Le visage (yeux, bouche, joues, moustache…) et la tenue sont
// des dessins SVG projetés de face sur la tête et sur le devant de la robe : les expressions restent
// celles de `Puppet`. Contour encré par coque inversée.
// Mêmes unités et mêmes props que `BeanBoard` : origine aux pieds, 385 unités des pieds au sommet du
// crâne, tête de rayon 100 centrée à 285, épaules en (±54 ; 188). Ici y monte.

// Cheveux et accessoires en relief, en unités de la tête (centre de la tête à l'origine, y vers le haut)
export type Solid3D = {
  hair?: { color: string; cover?: number; tilt?: number; s?: number; tufts?: [number, number, number, number][] };
  back?: string; // cheveux longs derrière la tête (couleur)
  dots?: string; // pastilles d'électrodes sur le bonnet (couleur)
};

const R = 100;
const HEAD_Y = 285;
const DZ = 0.8; // profondeur de la robe (section ovale)
const INK = 4.5; // épaisseur du contour, en unités

// Profil de la robe (rayon, hauteur), des pieds aux épaules
const PROFILE: [number, number][] = [[0, 0], [62, 0.5], [76, 3], [79, 8], [77, 40], [73, 100], [69, 160], [66, 186], [60, 206], [46, 222], [24, 230], [0, 233]];
const radiusAt = (y: number) => {
  for (let i = 1; i < PROFILE.length; i++) {
    const [r0, y0] = PROFILE[i - 1], [r1, y1] = PROFILE[i];
    if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / Math.max(1e-6, y1 - y0);
  }
  return 0;
};
const lathe = (grow: number, phiStart: number, phiLength: number) =>
  new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(r > 0 ? r + grow : 0, y - (y === 0 ? grow : 0))), 48, phiStart, phiLength);

// Robe : moitié avant (tenue projetée de face) et moitié arrière (couleur unie)
const OUT = { x: -100, y: -250, w: 200, h: 260 }; // cadre SVG de la tenue (y vers le bas)
const ROBE_FRONT = (() => {
  const g = lathe(0, -Math.PI / 2, Math.PI);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - OUT.x) / OUT.w, (p.getY(i) + OUT.y + OUT.h) / OUT.h);
  return g;
})();
const ROBE_BACK = lathe(0, Math.PI / 2, Math.PI);
const ROBE_INK = lathe(INK, 0, Math.PI * 2);

// Visage : hémisphère avant, dessin projeté de face
const FACE = { x: -130, y: -130, w: 260, h: 260 };
const FACE_GEO = (() => {
  const g = new THREE.SphereGeometry(R * 1.004, 48, 32, 0, Math.PI, 0, Math.PI);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - FACE.x) / FACE.w, (p.getY(i) - FACE.y) / FACE.h);
  return g;
})();

// Texture tirée d'un SVG, en cache ; la scène est redessinée à l'arrivée de la texture (voir BeanBoard)
const texCache = new Map<string, THREE.Texture>();
const useSvgTex = (svg: string) => {
  const advance = useThree((s) => s.advance);
  const [tex, setTex] = useState<THREE.Texture | null>(() => texCache.get(svg) ?? null);
  const pending = useRef<number | null>(null);
  useEffect(() => {
    const hit = texCache.get(svg);
    if (hit) {
      setTex(hit);
      return;
    }
    const handle = delayRender('Texture du personnage 3D');
    pending.current = handle;
    const img = new Image();
    img.onload = () => {
      const t = new THREE.Texture(img);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.needsUpdate = true;
      texCache.set(svg, t);
      setTex(t);
    };
    img.onerror = () => {
      pending.current = null;
      continueRender(handle);
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }, [svg]);
  useEffect(() => {
    if (!tex || pending.current === null) return;
    const handle = pending.current;
    pending.current = null;
    requestAnimationFrame(() => {
      advance(performance.now());
      continueRender(handle);
    });
  }, [tex, advance]);
  return tex;
};

const svgOf = (box: { x: number; y: number; w: number; h: number }, px: number, children: React.ReactNode) =>
  renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} width={px} height={Math.round((px * box.h) / box.w)}>{children}</svg>,
  );

// Bras : tube courbé de l'épaule à la main, coude poussé vers l'extérieur et un peu vers l'avant
const Arm: React.FC<{ from: THREE.Vector3; to: THREE.Vector3; side: 1 | -1; mat: THREE.Material }> = ({ from, to, side, mat }) => {
  const geo = useMemo(() => {
    const mid = from.clone().add(to).multiplyScalar(0.5);
    const d = to.clone().sub(from);
    const len = d.length() || 1;
    const ctrl = mid.add(new THREE.Vector3((-d.y / len) * 0.2 * len * side, (d.x / len) * 0.2 * len * side, 12));
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(from, ctrl, to), 20, 4.5, 8, false);
  }, [from.x, from.y, from.z, to.x, to.y, to.z, side]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <mesh geometry={geo} material={mat} castShadow />
      <mesh position={to} material={mat} castShadow><sphereGeometry args={[10, 16, 12]} /></mesh>
    </>
  );
};

// Main en coordonnées 3D : devant la robe quand elle passe devant le corps
const handPos = (h: { x: number; y: number }) => {
  const y = -h.y;
  const r = radiusAt(Math.max(0, Math.min(233, y))) + 6;
  let z = Math.abs(h.x) < r ? DZ * r * Math.sqrt(1 - (h.x / r) ** 2) + 16 : 10;
  // main au menton ou sur la tête : devant le crâne
  const dy = y - HEAD_Y, rh = R + 14;
  if (h.x * h.x + dy * dy < rh * rh) z = Math.max(z, Math.sqrt(rh * rh - h.x * h.x - dy * dy) + 4);
  return new THREE.Vector3(h.x, y, z);
};

export const Bean3D: React.FC<BoardProps> = (p) => {
  const camera = useThree((s) => s.camera);
  const look = p.look;
  const solid = look.solid ?? {};
  const expr = p.expr ?? 'neutre';
  const glow = p.glow ?? 0.05;

  const faceSvg = useMemo(() => {
    const e = p.blink && expr !== 'joie' && expr !== 'rire' ? 'endormi' : expr;
    const blush = expr === 'joie' || expr === 'rire' || expr === 'gene' || expr === 'choc';
    return svgOf(FACE, 512, (
      <g>
        {blush && [-1, 1].map((s) => <ellipse key={s} cx={s * 58} cy={28} rx={20} ry={12} fill="#f08a8a" opacity={0.55} />)}
        <Eyes expr={e} look={p.lookDir ?? { x: 0, y: 0 }} />
        {look.face}
        <Mouth expr={expr} talk={!!p.talk} />
        {(expr === 'gene' || expr === 'peur') && <path d="M 92 -30 q 12 22 0 34 q -12 -12 0 -34 Z" fill="#8fd0f5" stroke={C.ink} strokeWidth={4} />}
      </g>
    ));
  }, [look, expr, p.blink, p.talk, p.lookDir?.x, p.lookDir?.y]); // eslint-disable-line react-hooks/exhaustive-deps
  const outfitSvg = useMemo(() => svgOf(OUT, 256, (
    <g>
      <rect x={OUT.x} y={OUT.y} width={OUT.w} height={OUT.h} fill={look.body} />
      {look.outfit}
    </g>
  )), [look]);
  const faceTex = useSvgTex(faceSvg);
  const outfitTex = useSvgTex(outfitSvg);

  const mats = useMemo(() => {
    const std = (color: string, rough = 0.6) => new THREE.MeshStandardMaterial({ color, roughness: rough, emissive: color, emissiveIntensity: glow });
    return {
      skin: std('#E9E2D7', 0.7),
      body: std(look.body, 0.75),
      hair: std(solid.hair?.color ?? '#000', 0.7),
      back: std(solid.back ?? '#000', 0.7),
      dots: std(solid.dots ?? '#fff', 0.5),
      ink: new THREE.MeshBasicMaterial({ color: C.ink }),
      inkHull: new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide }),
    };
  }, [look, glow]); // eslint-disable-line react-hooks/exhaustive-deps

  const h = p.height ?? 1.55;
  const k = h / 385;
  const yaw = p.face ?? Math.atan2(camera.position.x - p.at[0], camera.position.z - p.at[2]);
  const sq = p.squash ?? 1;
  const hl = handPos(p.hands?.l ?? { x: -92, y: -60 });
  const hr = handPos(p.hands?.r ?? { x: 92, y: -60 });
  const step = p.step ?? 0;
  const tilt = -((p.lean ?? 0) * Math.PI) / 180;
  const shoulder = (x: number) => {
    const sx = x / Math.sqrt(sq), sy = 188 * sq;
    return new THREE.Vector3(sx * Math.cos(tilt) - sy * Math.sin(tilt), sx * Math.sin(tilt) + sy * Math.cos(tilt), 0);
  };
  const hair = solid.hair;
  const hs = hair?.s ?? 1.05;
  const cover = hair?.cover ?? 1.1;

  return (
    <group position={[p.at[0], p.at[1] + (p.bob ?? 0), p.at[2]]} rotation={[0, yaw, 0]}>
      {p.shadow !== false && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008 - (p.bob ?? 0), 0]}>
          <circleGeometry args={[h * 0.24, 32]} />
          <meshBasicMaterial color="#000" transparent opacity={0.35} depthWrite={false} />
        </mesh>
      )}
      {/* bras : hors du groupe incliné, les mains restent où la scène les attend (billes, clé) */}
      <group scale={k}>
        <Arm from={shoulder(-54)} to={hl} side={-1} mat={mats.ink} />
        <Arm from={shoulder(54)} to={hr} side={1} mat={mats.ink} />
      </group>
      <group rotation={[0, 0, tilt]} scale={[k / Math.sqrt(sq), k * sq, k]}>
        {/* pieds */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 26 + step * s * 10, 6 + (s * step > 0 ? 8 : 0), 22]} scale={[22, 10, 30]} material={mats.ink}><sphereGeometry args={[1, 16, 10]} /></mesh>
        ))}
        {/* robe */}
        <group scale={[1, 1, DZ]}>
          {outfitTex && <mesh geometry={ROBE_FRONT} castShadow receiveShadow><meshStandardMaterial map={outfitTex} roughness={0.75} emissiveMap={outfitTex} emissive="#ffffff" emissiveIntensity={glow} side={THREE.DoubleSide} /></mesh>}
          <mesh geometry={ROBE_BACK} material={mats.body} castShadow receiveShadow />
          <mesh geometry={ROBE_INK} material={mats.inkHull} />
        </group>
        {/* tête */}
        <group position={[0, HEAD_Y, 0]}>
          <mesh material={mats.skin} castShadow receiveShadow><sphereGeometry args={[R, 48, 32]} /></mesh>
          <mesh material={mats.inkHull}><sphereGeometry args={[R + INK, 32, 24]} /></mesh>
          {faceTex && (
            <mesh geometry={FACE_GEO}>
              <meshStandardMaterial map={faceTex} transparent depthWrite={false} roughness={0.5} emissiveMap={faceTex} emissive="#ffffff" emissiveIntensity={glow} polygonOffset polygonOffsetFactor={-2} />
            </mesh>
          )}
          {hair && (
            <group rotation={[-(hair.tilt ?? 0.4), 0, 0]}>
              <mesh material={mats.hair} castShadow><sphereGeometry args={[R * hs, 40, 20, 0, Math.PI * 2, 0, cover]} /></mesh>
              <mesh material={mats.inkHull}><sphereGeometry args={[R * hs + INK, 40, 20, 0, Math.PI * 2, 0, cover]} /></mesh>
              {solid.dots && [0.45, 0.95].flatMap((th, j) => Array.from({ length: j ? 8 : 5 }, (_, i) => {
                const ph = (i / (j ? 8 : 5)) * Math.PI * 2 + j * 0.3;
                const rr = R * hs + 3;
                return <mesh key={`${j}-${i}`} material={mats.dots} position={[Math.sin(th) * Math.cos(ph) * rr, Math.cos(th) * rr, Math.sin(th) * Math.sin(ph) * rr]}><sphereGeometry args={[9, 12, 8]} /></mesh>;
              }))}
            </group>
          )}
          {hair?.tufts?.map(([x, y, z, r], i) => (
            <group key={i} position={[x, y, z]}>
              <mesh material={mats.hair} castShadow><sphereGeometry args={[r, 20, 14]} /></mesh>
              <mesh material={mats.inkHull}><sphereGeometry args={[r + INK, 16, 12]} /></mesh>
            </group>
          ))}
          {solid.back && (
            <group position={[0, -40, -42]} scale={[1.08, 1.3, 0.62]}>
              <mesh material={mats.back} castShadow><sphereGeometry args={[R, 32, 24]} /></mesh>
              <mesh material={mats.inkHull}><sphereGeometry args={[R + INK, 24, 16]} /></mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
