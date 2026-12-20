import React, { useMemo } from 'react';
import * as THREE from 'three';
import { textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../boulets3/objets';
import { std } from '../gage3/Decors';

// Objets de l'épisode « La guerre déclenchée pour un seau en bois » (Zappolino, 1325). Unités : mètres, y en haut.
// - Seau : seau de puits en douelles de chêne, deux cercles de fer, anse de fer (`anse` : angle). Origine au fond.
//   Hauteur 0,32 m à s = 1 ; `s` pour le grossir (les marionnettes ont de grosses têtes).
// - Puits : margelle de pierre (rayon 0,75), deux montants, traverse et poulie, petit toit de tuiles ; `seau` : hauteur
//   du seau pendu sous la poulie (null = pas de seau, la corde finit sur un crochet vide qui se balance).
// - Ghirlandina : la tour de Modène stylisée (fût carré de pierre claire, beffroi octogonal, flèche), échelle réelle (~86 m).
// - But : but de foot (7,32 × 2,44 m), filet `filet` présent ou non.
// - VitrineSeau : socle de bois sombre, cage de verre, seau dedans, plaque.
// - Banniere : drapeau de Bologne (croix rouge sur blanc) couché au sol. Plume, Livre ouvert, Cle.

export const SEAU_H = 0.32;
const douellesTex = () => canvasTex('seau-douelles', 256, 128, (g) => {
  const r = rand(31);
  for (let i = 0; i < 16; i++) {
    const t = 0.85 + r() * 0.25;
    g.fillStyle = `rgb(${150 * t},${104 * t},${60 * t})`; g.fillRect(i * 16, 0, 16, 128);
    g.fillStyle = 'rgba(60,36,18,0.85)'; g.fillRect(i * 16 + 14, 0, 2, 128);
    for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(90,60,30,0.35)'; g.fillRect(i * 16 + 2 + r() * 10, r() * 128, 1, 20 + r() * 30); }
  }
});
let matDouelles: THREE.MeshStandardMaterial | null = null;
const douelles = () => (matDouelles ??= new THREE.MeshStandardMaterial({ map: douellesTex(), roughness: 0.85, side: THREE.DoubleSide }));

export const Seau: React.FC<{ at: V3; rot?: V3; s?: number; anse?: number; glow?: number }> = ({ at, rot = [0, 0, 0], s = 1, anse = 0, glow = 0 }) => {
  const fer = std('#3A3632', 0.5, 0.6);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh position={[0, SEAU_H / 2, 0]} material={douelles()} castShadow><cylinderGeometry args={[0.17, 0.135, SEAU_H, 16, 1, true]} /></mesh>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={std('#6A4A2A')}><circleGeometry args={[0.134, 16]} /></mesh>
      <mesh position={[0, SEAU_H - 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} material={std('#2A1C10', 1)}><circleGeometry args={[0.16, 16]} /></mesh>
      {[0.05, SEAU_H - 0.04].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={fer}><torusGeometry args={[0.137 + (y / SEAU_H) * 0.034 + 0.004, 0.011, 6, 24]} /></mesh>
      ))}
      {/* oreilles et anse de fer */}
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.172, SEAU_H - 0.03, 0]} material={fer}><boxGeometry args={[0.02, 0.06, 0.04]} /></mesh>)}
      <group position={[0, SEAU_H - 0.03, 0]} rotation={[anse, 0, 0]}>
        <mesh material={fer}><torusGeometry args={[0.172, 0.01, 6, 20, Math.PI]} /></mesh>
      </group>
      {glow > 0 && <pointLight position={[0, 0.3, 0.3]} intensity={glow} distance={1.6} decay={2} color="#ffe2a0" />}
    </group>
  );
};

// ---------------------------------------------------------------- puits
export const PUITS_H = 0.85; // dessus de la margelle
export const POULIE_Y = 2.05;
export const Puits: React.FC<{ at: V3; f: number; seau?: number | null; ry?: number; moderne?: boolean }> = ({ at, f, seau = 1.25, ry = 0, moderne = false }) => {
  const pierre = useMemo(() => {
    const t = canvasTex(moderne ? 'puits-pierre-m' : 'puits-pierre', 256, 128, (g) => {
      const r = rand(8);
      g.fillStyle = '#5a4a3a'; g.fillRect(0, 0, 256, 128);
      for (let row = 0; row < 4; row++) for (let x = -(row % 2) * 24; x < 256; x += 48) {
        const t2 = 0.82 + r() * 0.25;
        g.fillStyle = moderne ? `rgb(${170 * t2},${160 * t2},${145 * t2})` : `rgb(${196 * t2},${176 * t2},${146 * t2})`;
        g.fillRect(x + 2, row * 32 + 2, 44, 28);
      }
    });
    t.repeat.set(3, 1);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
  }, [moderne]);
  const bois = std('#6A4A2E', 0.9);
  const swing = Math.sin(f / 13) * 0.06;
  const ropeLen = seau == null ? 0.7 : POULIE_Y - 0.08 - seau - SEAU_H;
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, PUITS_H / 2, 0]} material={pierre} castShadow receiveShadow><cylinderGeometry args={[0.78, 0.82, PUITS_H, 20, 1, true]} /></mesh>
      <mesh position={[0, PUITS_H / 2, 0]} material={std('#3a2e24', 1)}><cylinderGeometry args={[0.62, 0.62, PUITS_H - 0.02, 20, 1, true]} /></mesh>
      <mesh position={[0, PUITS_H, 0]} rotation={[-Math.PI / 2, 0, 0]} material={std(moderne ? '#B8B0A0' : '#D8C8A8', 0.9)}><ringGeometry args={[0.6, 0.84, 24]} /></mesh>
      <mesh position={[0, 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} material={std('#0E1418', 0.2)}><circleGeometry args={[0.62, 20]} /></mesh>
      {/* montants, traverse, poulie */}
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.72, (PUITS_H + POULIE_Y + 0.25) / 2, 0]} material={bois} castShadow><boxGeometry args={[0.1, POULIE_Y + 0.25 - PUITS_H, 0.1]} /></mesh>)}
      <mesh position={[0, POULIE_Y + 0.12, 0]} rotation={[0, 0, Math.PI / 2]} material={bois} castShadow><cylinderGeometry args={[0.05, 0.05, 1.6, 8]} /></mesh>
      <mesh position={[0, POULIE_Y, 0]} material={std('#4A3420')}><torusGeometry args={[0.1, 0.03, 6, 14]} /></mesh>
      {/* petit toit de tuiles */}
      {[-1, 1].map((k) => (
        <mesh key={`t${k}`} position={[0, POULIE_Y + 0.42, k * 0.32]} rotation={[k * 0.9, 0, 0]} material={std('#A8502E', 0.85)} castShadow><boxGeometry args={[1.8, 0.05, 0.86]} /></mesh>
      ))}
      {/* corde et seau (ou crochet vide) */}
      <group position={[0, POULIE_Y - 0.08, 0]} rotation={[swing * (seau == null ? 2.5 : 0.3), 0, swing * (seau == null ? 1.5 : 0.2)]}>
        <mesh position={[0, -ropeLen / 2, 0]} material={std('#B89A6A', 1)}><cylinderGeometry args={[0.012, 0.012, ropeLen, 5]} /></mesh>
        {seau == null
          ? <mesh position={[0, -ropeLen - 0.05, 0]} rotation={[0, 0, 0]} material={std('#3A3632', 0.5, 0.6)}><torusGeometry args={[0.05, 0.012, 6, 12, Math.PI * 1.4]} /></mesh>
          : <Seau at={[0, -ropeLen - SEAU_H, 0]} />}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- tour Ghirlandina (stylisée)
export const Ghirlandina: React.FC<{ at: V3; s?: number; ry?: number }> = ({ at, s = 1, ry = 0 }) => {
  const m = useMemo(() => {
    const t = canvasTex('ghirl-pierre', 256, 256, (g) => {
      const r = rand(12);
      g.fillStyle = '#D8CFBC'; g.fillRect(0, 0, 256, 256);
      for (let row = 0; row < 16; row++) for (let x = -(row % 2) * 16; x < 256; x += 32) {
        const k = 0.9 + r() * 0.12;
        g.fillStyle = `rgb(${232 * k},${224 * k},${206 * k})`; g.fillRect(x + 1, row * 16 + 1, 30, 14);
      }
    });
    t.repeat.set(2, 8);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  }, []);
  const noir = std('#2a2420', 1);
  const lev = [0, 11, 22, 33, 44];
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      {/* fût carré, cordons et fenêtres géminées */}
      <mesh position={[0, 27, 0]} material={m} castShadow><boxGeometry args={[11, 54, 11]} /></mesh>
      {lev.map((y) => <mesh key={y} position={[0, y + 10.6, 0]} material={std('#C8BEA8')}><boxGeometry args={[11.6, 0.6, 11.6]} /></mesh>)}
      {lev.slice(1).map((y) => [0, 1, 2, 3].map((side) => (
        <group key={`${y}-${side}`} rotation={[0, (side * Math.PI) / 2, 0]}>
          {[-1.6, 1.6].map((x) => <mesh key={x} position={[x, y + 5, 5.52]} material={noir}><planeGeometry args={[1.4, 3.6]} /></mesh>)}
        </group>
      )))}
      {/* terrasse et beffroi octogonal à deux étages */}
      <mesh position={[0, 54.6, 0]} material={std('#C8BEA8')}><boxGeometry args={[12.4, 1.2, 12.4]} /></mesh>
      <mesh position={[0, 60, 0]} material={m} castShadow><cylinderGeometry args={[5, 5.2, 10, 8]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i} rotation={[0, (i * Math.PI) / 4 + Math.PI / 8, 0]}>
          <mesh position={[0, 60.5, 4.86]} material={noir}><planeGeometry args={[1.8, 5]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 65.4, 0]} material={std('#C8BEA8')}><cylinderGeometry args={[5.6, 5.6, 0.8, 8]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return <mesh key={i} position={[Math.sin(a) * 4.6, 67.6, Math.cos(a) * 4.6]} material={m}><coneGeometry args={[0.6, 3.6, 4]} /></mesh>;
      })}
      <mesh position={[0, 76, 0]} material={m} castShadow><coneGeometry args={[4.4, 20, 8]} /></mesh>
      <mesh position={[0, 87, 0]} material={std('#B89A50', 0.4, 0.7)}><sphereGeometry args={[0.5, 10, 8]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- but de foot
const filetTex = () => canvasTex('seau-filet', 128, 128, (g) => {
  g.clearRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(250,250,250,0.95)'; g.lineWidth = 4;
  for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); }
});
export const But: React.FC<{ at: V3; ry?: number; filet?: boolean }> = ({ at, ry = 0, filet = true }) => {
  const blanc = std('#F8F8F4', 0.4);
  const net = useMemo(() => {
    const t = filetTex().clone(); t.needsUpdate = true; t.repeat.set(30, 10);
    return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.8 });
  }, []);
  const W = 7.32, Hh = 2.44, D = 1.8;
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {[-1, 1].map((k) => <mesh key={k} position={[k * W / 2, Hh / 2, 0]} material={blanc} castShadow><cylinderGeometry args={[0.06, 0.06, Hh, 10]} /></mesh>)}
      <mesh position={[0, Hh, 0]} rotation={[0, 0, Math.PI / 2]} material={blanc} castShadow><cylinderGeometry args={[0.06, 0.06, W + 0.12, 10]} /></mesh>
      {[-1, 1].map((k) => <mesh key={`b${k}`} position={[k * W / 2, Hh / 2, -D / 2]} rotation={[0.6, 0, 0]} material={std('#8A8A86', 0.5, 0.5)}><cylinderGeometry args={[0.02, 0.02, 2.4, 6]} /></mesh>)}
      {filet && <>
        <mesh position={[0, Hh / 2, -D]} material={net}><planeGeometry args={[W, Hh]} /></mesh>
        <mesh position={[0, Hh, -D / 2]} rotation={[Math.PI / 2, 0, 0]} material={net}><planeGeometry args={[W, D]} /></mesh>
        {[-1, 1].map((k) => <mesh key={`s${k}`} position={[k * W / 2, Hh / 2, -D / 2]} rotation={[0, Math.PI / 2, 0]} material={net}><planeGeometry args={[D, Hh]} /></mesh>)}
      </>}
    </group>
  );
};
// Filet roulé porté sous le bras
export const FiletRoule: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, Math.PI / 2], s = 1 }) => {
  const net = useMemo(() => {
    const t = filetTex().clone(); t.needsUpdate = true; t.repeat.set(6, 3);
    return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.8 });
  }, []);
  return (
    <group position={at} rotation={rot} scale={s}>
      {[0.16, 0.12, 0.08].map((r) => <mesh key={r} material={net}><cylinderGeometry args={[r, r, 0.9, 14, 1, true]} /></mesh>)}
      <mesh material={std('#E8E8E2', 0.9)}><cylinderGeometry args={[0.05, 0.05, 0.92, 8]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- vitrine du seau
export const VITRINE_Y = 1.05;
export const VitrineSeau: React.FC<{ at: V3; ry?: number; seau?: boolean; glow?: number }> = ({ at, ry = 0, seau = true, glow = 0 }) => {
  const verre = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d8ecff', transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.2, depthWrite: false }), []);
  const plaque = useMemo(() => new THREE.MeshBasicMaterial({ map: textTex('seau-plaque', 512, 160, '#C8A048', [
    { text: 'SECCHIA RAPITA', size: 66, color: '#2A1C10', y: 62 },
    { text: 'ZAPPOLINO · 1325', size: 40, color: '#4A3420', y: 122 },
  ]), toneMapped: false }), []);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, VITRINE_Y / 2, 0]} material={std('#3A2418', 0.6)} castShadow receiveShadow><boxGeometry args={[0.7, VITRINE_Y, 0.7]} /></mesh>
      <mesh position={[0, VITRINE_Y + 0.01, 0]} material={std('#C8A048', 0.35, 0.7)}><boxGeometry args={[0.74, 0.03, 0.74]} /></mesh>
      <mesh position={[0, VITRINE_Y * 0.62, 0.352]} material={plaque}><planeGeometry args={[0.56, 0.175]} /></mesh>
      {seau && <Seau at={[0, VITRINE_Y + 0.03, 0]} s={1.15} rot={[0, 0.4, 0]} glow={glow} />}
      <mesh position={[0, VITRINE_Y + 0.3, 0]} material={verre} renderOrder={2}><boxGeometry args={[0.68, 0.58, 0.68]} /></mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x * 0.34, VITRINE_Y + 0.3, z * 0.34]} material={std('#C8A048', 0.35, 0.7)}><boxGeometry args={[0.02, 0.58, 0.02]} /></mesh>)}
      <mesh position={[0, VITRINE_Y + 0.6, 0]} material={std('#C8A048', 0.35, 0.7)}><boxGeometry args={[0.7, 0.02, 0.7]} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- drapeau de Bologne couché, plume, livre, clé
const croixTex = () => canvasTex('seau-croix', 256, 192, (g) => {
  g.fillStyle = '#F4F1EA'; g.fillRect(0, 0, 256, 192);
  g.fillStyle = '#C8302A'; g.fillRect(104, 0, 48, 192); g.fillRect(0, 72, 256, 48);
  g.fillStyle = 'rgba(80,60,40,0.25)'; g.fillRect(0, 150, 256, 42);
});
export const Banniere: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: croixTex(), side: THREE.DoubleSide, roughness: 0.9 }), []);
  return (
    <group position={[at[0], at[1] + 0.02, at[2]]} rotation={[0, ry, 0]} scale={s}>
      <mesh rotation={[-Math.PI / 2, 0, 0.1]} material={mat} receiveShadow><planeGeometry args={[1.6, 1.2, 1, 1]} /></mesh>
      <mesh position={[-1.4, 0.03, 0.1]} rotation={[0, 0, Math.PI / 2]} material={std('#6A4A2A')}><cylinderGeometry args={[0.03, 0.03, 2.6, 6]} /></mesh>
    </group>
  );
};
// Drapeau dressé (sur une hampe) : Bologne (croix rouge) ou Modène (croix bleue sur jaune)
const modTex = () => canvasTex('seau-modene', 256, 192, (g) => {
  g.fillStyle = '#E8B830'; g.fillRect(0, 0, 256, 192);
  g.fillStyle = '#2E5AA8'; g.fillRect(104, 0, 48, 192); g.fillRect(0, 72, 256, 48);
});
export const Etendard: React.FC<{ at: V3; f: number; camp: 'bologne' | 'modene'; h?: number; ry?: number }> = ({ at, f, camp, h = 3.2, ry = 0 }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1.3, 0.95, 12, 6), []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const base = useMemo(() => Float32Array.from(pos.array as Float32Array), [pos]);
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3];
    const k = (x + 0.65) / 1.3;
    pos.setZ(i, Math.sin(x * 3 - f * 0.25) * 0.12 * k);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: camp === 'bologne' ? croixTex() : modTex(), side: THREE.DoubleSide, roughness: 0.85 }), [camp]);
  return (
    <group position={at} rotation={[0, ry, 0]}>
      <mesh position={[0, h / 2, 0]} material={std('#5A3A22')} castShadow><cylinderGeometry args={[0.03, 0.035, h, 6]} /></mesh>
      <mesh geometry={geo} material={mat} position={[0.67, h - 0.55, 0]} castShadow />
    </group>
  );
};
export const Plume: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => (
  <group position={at} rotation={rot} scale={s}>
    <mesh position={[0, 0.12, 0]} material={std('#3a2a1a')}><cylinderGeometry args={[0.004, 0.003, 0.3, 5]} /></mesh>
    <mesh position={[0.025, 0.18, 0]} rotation={[0, 0, -0.15]} scale={[0.35, 1, 0.1]} material={std('#F4F1EA', 0.9)}><sphereGeometry args={[0.1, 10, 8]} /></mesh>
  </group>
);
export const Livre: React.FC<{ at: V3; ry?: number; s?: number }> = ({ at, ry = 0, s = 1 }) => {
  const page = useMemo(() => new THREE.MeshStandardMaterial({ map: textTex('seau-livre', 512, 360, '#F2E6C8', [
    { text: 'LA SECCHIA', size: 56, color: '#2A1C10', y: 70, font: 'Georgia, serif' },
    { text: 'RAPITA', size: 56, color: '#2A1C10', y: 132, font: 'Georgia, serif' },
    { text: '~~~~~~~~~~~~', size: 34, color: '#7A6A50', y: 200 },
    { text: '~~~~~~~~~~', size: 34, color: '#7A6A50', y: 250 },
    { text: '~~~~~~~~~~~', size: 34, color: '#7A6A50', y: 300 },
  ]), roughness: 0.9 }), []);
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[0, 0.012, 0]} material={std('#6A2A22', 0.7)}><boxGeometry args={[0.5, 0.024, 0.36]} /></mesh>
      <mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]} material={page}><planeGeometry args={[0.48, 0.34]} /></mesh>
    </group>
  );
};
export const Cle: React.FC<{ at: V3; rot?: V3; s?: number }> = ({ at, rot = [0, 0, 0], s = 1 }) => {
  const fer = std('#B89A50', 0.35, 0.7);
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh material={fer}><torusGeometry args={[0.06, 0.016, 6, 14]} /></mesh>
      <mesh position={[0, -0.16, 0]} material={fer}><cylinderGeometry args={[0.014, 0.014, 0.22, 6]} /></mesh>
      <mesh position={[0.03, -0.24, 0]} material={fer}><boxGeometry args={[0.05, 0.04, 0.016]} /></mesh>
    </group>
  );
};
