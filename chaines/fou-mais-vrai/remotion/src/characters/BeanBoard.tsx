import React, { useEffect, useMemo, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useThree } from '@react-three/fiber';
import { continueRender, delayRender } from 'remotion';
import * as THREE from 'three';
import type { Solid3D } from './Bean3D';
import { NOINK } from '../lib/ink';
import { blobMaterial, cardShade } from '../three/lumiere';
import { Puppet, PExpr } from './Puppet';
import { Toon, ToonPose } from './Toon';

// Marionnette bean posée DANS une scène 3D : le SVG est converti en texture et affiché sur un
// panneau tourné vers la caméra. Le décor peut la cacher, les lumières de la scène l'éclairent
// et la profondeur de champ la floute, comme le reste du décor.
// Ce qui change à chaque image (inclinaison, respiration, sautillement) s'applique au panneau ;
// la texture n'est redessinée que quand l'expression, le regard ou les mains changent.

// `rig: 'toon'` : gabarit RicksClips (Toon.tsx) au lieu de l'ancienne marionnette à robe longue.
// `solid` : personnage en volume (Bean3D), essai abandonné le 27/10/2026, gardé en réserve.
export type BeanLook = { body: string; outfit?: React.ReactNode; hairBack?: React.ReactNode; hair?: React.ReactNode; face?: React.ReactNode; rig?: 'toon' | 'toon2'; solid?: Solid3D };
// `rig: 'toon2'` : marionnette v2 (règles mesurées du dépôt claude-animated-shorts, 03/11/2026), en essai.

// Cadre de la texture, en unités locales de la marionnette (origine aux pieds)
const VB = { x: -320, y: -600, w: 640, h: 680 };
const TEX_W = 1024;
const TEX_W_TOON = 2048; // gros plans serrés : la tête toon est plus petite dans la texture
const UNITS_TALL = 385; // des pieds au sommet du crâne

export type Hands = { l?: { x: number; y: number }; r?: { x: number; y: number } };

export type BoardProps = {
  look: BeanLook;
  at: [number, number, number];
  height?: number; // taille en mètres (des pieds au sommet du crâne)
  expr?: PExpr;
  lookDir?: { x: number; y: number };
  light?: -1 | 1; // côté éclairé du personnage
  step?: number; // position des pieds pendant la marche (-1 → 1)
  lean?: number; // inclinaison du corps (degrés, positif = vers la droite), pivot aux pieds
  bob?: number; // décalage vertical (mètres)
  squash?: number; // écrasement (1 = normal)
  blink?: boolean;
  talk?: boolean;
  hands?: Hands; // en unités locales de la marionnette (origine aux pieds, y vers le bas)
  inHandR?: React.ReactNode;
  glow?: number; // part d'émission : garde le personnage lisible dans les scènes sombres
  shadow?: boolean;
  face?: number; // angle fixe du panneau (radians) ; absent = tourné vers la caméra
  tilt?: number; // toon : inclinaison de la tête (degrés)
  pose?: ToonPose; // toon : debout ou assis
  feet?: Hands; // toon : position des pieds
  flush?: number; // toon : rougeur du visage
};

const markup = (p: BoardProps) => {
  const toon = p.look.rig === 'toon' || p.look.rig === 'toon2';
  const w = toon ? TEX_W_TOON : TEX_W;
  return renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} width={w} height={Math.round((w * VB.h) / VB.w)}>
      {toon ? (
        <Toon id="p" body={p.look.body} outfit={p.look.outfit} hairBack={p.look.hairBack} hair={p.look.hair} face={p.look.face}
          expr={p.expr ?? 'neutre'} look={p.lookDir} blink={p.blink} talk={p.talk} hands={p.hands} light={p.light} step={p.step}
          tilt={p.tilt} pose={p.pose} feet={p.feet} flush={p.flush} v2={p.look.rig === 'toon2'} />
      ) : (
        <Puppet id="p" body={p.look.body} outfit={p.look.outfit} hairBack={p.look.hairBack} hair={p.look.hair} face={p.look.face}
          expr={p.expr ?? 'neutre'} look={p.lookDir} blink={p.blink} talk={p.talk} hands={p.hands} inHandR={p.inHandR} light={p.light} step={p.step} />
      )}
    </svg>,
  );
};

// Cache des textures par contenu SVG (une même pose réutilisée ne se redessine pas)
const texCache = new Map<string, THREE.Texture>();

export const BeanBoard: React.FC<BoardProps> = (p) => {
  const camera = useThree((s) => s.camera);
  const svg = useMemo(() => markup(p), [p.look, p.expr, p.lookDir?.x, p.lookDir?.y, p.blink, p.talk, JSON.stringify(p.hands), p.inHandR, p.light, Math.round((p.step ?? 0) * 4), Math.round(p.tilt ?? 0), p.pose, JSON.stringify(p.feet), Math.round((p.flush ?? 0) * 10)]); // eslint-disable-line react-hooks/exhaustive-deps
  const [tex, setTex] = useState<THREE.Texture | null>(() => texCache.get(svg) ?? null);
  const advance = useThree((s) => s.advance);
  const pending = useRef<number | null>(null);
  useEffect(() => {
    const hit = texCache.get(svg);
    if (hit) {
      setTex(hit);
      return;
    }
    const handle = delayRender('Texture du personnage');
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
  // la scène 3D ne se redessine qu'au changement d'image : on la redessine quand la texture arrive
  useEffect(() => {
    if (!tex || pending.current === null) return;
    const handle = pending.current;
    pending.current = null;
    requestAnimationFrame(() => {
      advance(performance.now());
      continueRender(handle);
    });
  }, [tex, advance]);
  const h = p.height ?? 1.55;
  const k = h / UNITS_TALL;
  const w = VB.w * k;
  const planeH = VB.h * k;
  // les pieds sont l'origine locale : le centre du cadre est à -(VB.y + VB.h / 2) unités au-dessus
  const centerUp = -(VB.y + VB.h / 2) * k;
  const centerX = (VB.x + VB.w / 2) * k;
  const v2 = p.look.rig === 'toon2';
  // toon2 : panneau éclairé façon cardshade.ts (pas d'émissif, teinte de la lumière de la scène, plancher clair)
  const cardMat = useMemo(() => {
    if (!v2 || !tex) return null;
    return cardShade(new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide }));
  }, [v2, tex]);
  useEffect(() => () => cardMat?.dispose(), [cardMat]);
  const blob = useMemo(() => (v2 ? blobMaterial() : null), [v2]);
  useEffect(() => () => blob?.dispose(), [blob]);
  // panneaux et ombre ronde sur le calque NOINK : jamais encrés par le rendu v2 (la caméra voit ce calque)
  const noInk = (o: THREE.Object3D | null) => {
    if (!o) return;
    o.layers.set(NOINK);
    camera.layers.enable(NOINK);
  };
  const yaw = p.face ?? Math.atan2(camera.position.x - p.at[0], camera.position.z - p.at[2]);
  const sq = p.squash ?? 1;
  return (
    <group position={[p.at[0], p.at[1] + (p.bob ?? 0), p.at[2]]} rotation={[0, yaw, 0]}>
      {p.shadow !== false && blob && (
        // toon2 : tache de contact bleu-violet (multiplie le sol) au lieu du disque noir
        <mesh ref={noInk} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03 - (p.bob ?? 0), 0]} scale={[h / 1.6, h / 1.6, 1]} renderOrder={0.5} material={blob}>
          <planeGeometry args={[0.52, 0.4]} />
        </mesh>
      )}
      {p.shadow !== false && !blob && (
        <mesh ref={noInk} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008 - (p.bob ?? 0), 0]}>
          <circleGeometry args={[w * 0.2, 32]} />
          <meshBasicMaterial color="#000" transparent opacity={0.4} depthWrite={false} />
        </mesh>
      )}
      <group rotation={[0, 0, -((p.lean ?? 0) * Math.PI) / 180]} scale={[1 / Math.sqrt(sq), sq, 1]}>
        {tex && cardMat && (
          <mesh ref={noInk} position={[centerX, centerUp, 0]} material={cardMat} receiveShadow renderOrder={1}>
            <planeGeometry args={[w, planeH]} />
          </mesh>
        )}
        {tex && !cardMat && (
          <mesh ref={noInk} position={[centerX, centerUp, 0]}>
            <planeGeometry args={[w, planeH]} />
            <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={p.glow ?? 0.12} transparent alphaTest={0.35} roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    </group>
  );
};
