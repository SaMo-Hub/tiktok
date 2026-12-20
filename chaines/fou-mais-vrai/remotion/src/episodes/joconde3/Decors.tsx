import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { Instanced, place } from '../../three/Instanced';
import { floorTex, rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';
import { Joconde, Tableau } from './objets';

// Décors de l'épisode 25 (le vol de la Joconde, Louvre, 1911). Unités : mètres.
// - Galerie : le Salon Carré du Louvre. Pièce x ∈ [-7 ; 7], z ∈ [-4,5 ; 9], plafond à 6,5 m avec verrière.
//   Mur du fond (z = -4,5) tendu de rouge sombre : la Joconde au centre (JOC, plus grande que nature pour le
//   vertical), entourée de grands tableaux inventés. Quatre crochets de fer aux coins de la Joconde (CROCHETS).
//   `joconde` : 'mur' (accrochée), 'vide' (seuls les crochets), 'vitre' (aujourd'hui : vitrine et barrière).
//   `decroche` 0 → 1 : le tableau quitte ses crochets (avance et descend). `foule` : foule instanciée dans une
//   zone (z0-z1, x0-x1), de dos (tournée vers le mur) ; `moderne` : tenues d'aujourd'hui et téléphones levés.
//   Cordon de velours devant le mur en z = CORDON_Z quand `cordon`.
// - Escalier : l'escalier de service (palier x ∈ [-2 ; 2], z ∈ [-2 ; 3], marches qui montent vers -z à gauche),
//   porte sans poignée dans le mur de droite (x = 2), cadre vide posé contre le mur du fond (CADRE_AT).

export const MUR_Z = -4.5;
export const JOC: V3 = [0, 1.95, MUR_Z + 0.07]; // centre du tableau accroché
export const JOC_W = 0.86;
export const JOC_H = 1.26;
export const CROCHETS: V3[] = [[-0.5, 1.2], [0.5, 1.2], [-0.5, 2.7], [0.5, 2.7]].map(([x, y]) => [x, y, MUR_Z + 0.03] as V3);
export const CORDON_Z = -2.9;

const MUR_ROUGE = () => canvasTex('louvre-mur-rouge', 256, 256, (g) => {
  g.fillStyle = '#6E1F22'; g.fillRect(0, 0, 256, 256);
  const r = rand(11);
  for (let i = 0; i < 2200; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,8,10' : '140,50,50'},${0.12 + r() * 0.12})`; g.fillRect(r() * 256, r() * 256, 2, 3); }
  g.strokeStyle = 'rgba(30,6,8,0.25)'; g.lineWidth = 2;
  for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
}, [10, 3]);
const VERRIERE = () => canvasTex('louvre-verriere', 256, 256, (g) => {
  g.fillStyle = '#EAF0F4'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#6A6A70'; g.lineWidth = 6;
  for (let x = 0; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  for (let y = 0; y <= 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
}, [4, 2]);

// Tableaux inventés autour de la Joconde (aucun tableau réel reproduit)
const MUR_FOND: { x: number; y: number; w: number; h: number; seed: number }[] = [
  { x: -2.75, y: 2.35, w: 2.3, h: 2.9, seed: 3 },
  { x: 2.75, y: 2.35, w: 2.3, h: 2.9, seed: 5 },
  { x: -5.6, y: 1.9, w: 1.6, h: 1.4, seed: 8 },
  { x: 5.6, y: 1.9, w: 1.6, h: 1.4, seed: 9 },
  { x: 0, y: 4.3, w: 3.2, h: 1.6, seed: 12 },
  { x: -4.6, y: 4.5, w: 2.4, h: 1.5, seed: 14 },
  { x: 4.6, y: 4.5, w: 2.4, h: 1.5, seed: 15 },
];
const MUR_COTE: { z: number; y: number; w: number; h: number; seed: number }[] = [
  { z: -2.2, y: 2.2, w: 1.8, h: 2.2, seed: 21 },
  { z: 0.6, y: 2.5, w: 2.6, h: 3.0, seed: 22 },
  { z: 3.6, y: 2.2, w: 1.9, h: 2.4, seed: 23 },
  { z: 6.4, y: 2.3, w: 2.0, h: 2.2, seed: 24 },
  { z: -1.0, y: 4.6, w: 2.2, h: 1.3, seed: 25 },
  { z: 2.4, y: 4.7, w: 2.6, h: 1.4, seed: 26 },
  { z: 5.4, y: 4.6, w: 2.4, h: 1.3, seed: 27 },
];

// ---------------------------------------------------------------- foule
const ANCIEN = ['#2A2A34', '#4A3A2A', '#2E3E5A', '#5A2A2A', '#C8B8A0', '#3A4A3A', '#E8E0D0', '#6A4A6A'];
const MODERNE = ['#D8463A', '#3A7AC8', '#F0D040', '#2A2A30', '#E8E8EC', '#4AA868', '#F08AB0', '#8A6AC8'];
export type FouleZone = { z: [number, number]; x: [number, number]; seed?: number; pas?: number; moderne?: boolean; trou?: [number, number] };
const Foule: React.FC<{ zone: FouleZone }> = ({ zone }) => {
  const { z, x, seed = 7, pas = 0.62, moderne = false, trou } = zone;
  const COUL = moderne ? MODERNE : ANCIEN;
  const groups = useMemo(() => {
    const r = rand(seed);
    const out = COUL.map(() => ({ body: [] as THREE.Matrix4[], head: [] as THREE.Matrix4[], hat: [] as THREE.Matrix4[], tel: [] as THREE.Matrix4[] }));
    for (let zz = z[0]; zz <= z[1]; zz += pas * (0.8 + r() * 0.4)) {
      for (let xx = x[0] + r() * pas; xx <= x[1]; xx += pas * (0.75 + r() * 0.6)) {
        if (trou && xx > trou[0] && xx < trou[1]) continue;
        if (r() < 0.1) continue;
        const k = Math.floor(r() * COUL.length);
        const s = 0.92 + r() * 0.16;
        const px = xx + (r() - 0.5) * 0.2, pz = zz + (r() - 0.5) * 0.2;
        out[k].body.push(place(px, 0.62 * s, pz, 0, s, s * 1.05, s));
        out[(k + 3) % COUL.length].head.push(place(px, 1.42 * s, pz, 0, s));
        if (!moderne && r() < 0.75) out[r() < 0.5 ? 0 : (k + 5) % COUL.length].hat.push(place(px, 1.62 * s, pz, 0, s));
        if (moderne && r() < 0.55) out[0].tel.push(place(px + (r() - 0.5) * 0.3, 1.95 + r() * 0.25, pz - 0.1, (r() - 0.5) * 0.4, 1));
      }
    }
    return out;
  }, [z[0], z[1], x[0], x[1], seed, pas, moderne, trou?.[0], trou?.[1]]);
  const geos = useMemo(() => ({
    body: new THREE.CapsuleGeometry(0.24, 0.62, 4, 10),
    head: new THREE.SphereGeometry(0.2, 14, 10),
    hat: new THREE.CylinderGeometry(0.17, 0.24, 0.16, 14),
    tel: new THREE.BoxGeometry(0.08, 0.15, 0.012),
  }), []);
  const mats = useMemo(() => COUL.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })), [moderne]);
  const peau = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5A3A2A', roughness: 0.8 }), []); // cheveux : on les voit de dos
  const ecran = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1a1a22', emissive: '#bcd8ff', emissiveIntensity: 0.9 }), []);
  return (
    <group>
      {groups.map((g, k) => (
        <group key={k}>
          {g.body.length > 0 && <Instanced geo={geos.body} mat={mats[k]} mats={g.body} shadow />}
          {g.head.length > 0 && <Instanced geo={geos.head} mat={k % 2 ? peau : mats[(k + 2) % COUL.length]} mats={g.head} />}
          {g.hat.length > 0 && <Instanced geo={geos.hat} mat={mats[k]} mats={g.hat} />}
          {g.tel.length > 0 && <Instanced geo={geos.tel} mat={ecran} mats={g.tel} />}
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- galerie
export const Crochet: React.FC<{ at: V3 }> = ({ at }) => (
  <group position={at}>
    <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.028, 0.028, 0.12, 10]} /><meshStandardMaterial color="#1a1a1e" metalness={0.6} roughness={0.45} /></mesh>
    <mesh position={[0, 0.045, 0.115]} castShadow><cylinderGeometry args={[0.025, 0.025, 0.11, 10]} /><meshStandardMaterial color="#1a1a1e" metalness={0.6} roughness={0.45} /></mesh>
    <mesh position={[0, 0, 0.004]}><circleGeometry args={[0.06, 20]} /><meshStandardMaterial color="#141416" metalness={0.5} roughness={0.5} /></mesh>
  </group>
);

export type GalerieProps = {
  frame: number; joconde?: 'mur' | 'vide' | 'vitre'; decroche?: number; foules?: FouleZone[]; cordon?: boolean; trace?: boolean; children?: React.ReactNode;
};
export const Galerie: React.FC<GalerieProps> = ({ joconde = 'mur', decroche = 0, foules = [], cordon = false, trace = false, children }) => {
  const mats = useMemo(() => {
    const parquet = floorTex().clone(); parquet.needsUpdate = true; parquet.repeat.set(7, 7);
    return {
      mur: new THREE.MeshStandardMaterial({ map: MUR_ROUGE(), roughness: 0.95 }),
      parquet: new THREE.MeshStandardMaterial({ map: parquet, roughness: 0.45, color: '#c89a6a' }),
      or: new THREE.MeshStandardMaterial({ color: '#C8A048', metalness: 0.7, roughness: 0.35 }),
      corniche: new THREE.MeshStandardMaterial({ color: '#E8DCC0', roughness: 0.7 }),
      verriere: new THREE.MeshStandardMaterial({ map: VERRIERE(), emissive: '#ffffff', emissiveMap: VERRIERE(), emissiveIntensity: 0.55, roughness: 0.9 }),
      plinthe: new THREE.MeshStandardMaterial({ color: '#3a2418', roughness: 0.7 }),
      velours: new THREE.MeshStandardMaterial({ color: '#8A1E26', roughness: 0.9 }),
    };
  }, []);
  const d = Math.min(1, Math.max(0, decroche));
  const jocPos: V3 = [JOC[0], JOC[1] + d * 0.18 - Math.max(0, d - 0.4) * 0.5, JOC[2] + d * 0.55];
  return (
    <group>
      {/* sol, murs, plafond */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.25]} receiveShadow material={mats.parquet}><planeGeometry args={[14, 13.5]} /></mesh>
      <mesh position={[0, 3.25, MUR_Z]} receiveShadow material={mats.mur}><planeGeometry args={[14, 6.5]} /></mesh>
      <mesh position={[-7, 3.25, 2.25]} rotation={[0, Math.PI / 2, 0]} receiveShadow material={mats.mur}><planeGeometry args={[13.5, 6.5]} /></mesh>
      <mesh position={[7, 3.25, 2.25]} rotation={[0, -Math.PI / 2, 0]} receiveShadow material={mats.mur}><planeGeometry args={[13.5, 6.5]} /></mesh>
      <mesh position={[0, 3.25, 9]} rotation={[0, Math.PI, 0]} material={mats.mur}><planeGeometry args={[14, 6.5]} /></mesh>
      {/* plinthes et corniche dorée */}
      <mesh position={[0, 0.12, MUR_Z + 0.03]} material={mats.plinthe}><boxGeometry args={[14, 0.24, 0.06]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 6.97, 0.12, 2.25]} material={mats.plinthe}><boxGeometry args={[0.06, 0.24, 13.5]} /></mesh>)}
      <mesh position={[0, 6.1, MUR_Z + 0.15]} material={mats.corniche}><boxGeometry args={[14, 0.5, 0.3]} /></mesh>
      {[-1, 1].map((s) => <mesh key={`c${s}`} position={[s * 6.85, 6.1, 2.25]} material={mats.corniche}><boxGeometry args={[0.3, 0.5, 13.5]} /></mesh>)}
      <mesh position={[0, 5.78, MUR_Z + 0.06]} material={mats.or}><boxGeometry args={[14, 0.08, 0.1]} /></mesh>
      {/* plafond : caissons autour d'une grande verrière */}
      <mesh position={[0, 6.5, 2.25]} rotation={[Math.PI / 2, 0, 0]} material={mats.corniche}><planeGeometry args={[14, 13.5]} /></mesh>
      <mesh position={[0, 6.45, 2.25]} rotation={[Math.PI / 2, 0, 0]} material={mats.verriere}><planeGeometry args={[8, 8.5]} /></mesh>

      {/* tableaux inventés */}
      {MUR_FOND.map((t) => <Tableau key={t.seed} at={[t.x, t.y, MUR_Z + 0.06]} w={t.w} h={t.h} seed={t.seed} />)}
      {MUR_COTE.map((t) => <Tableau key={`g${t.seed}`} at={[-6.94, t.y, t.z]} ry={Math.PI / 2} w={t.w} h={t.h} seed={t.seed} />)}
      {MUR_COTE.map((t) => <Tableau key={`d${t.seed}`} at={[6.94, t.y, t.z + 0.5]} ry={-Math.PI / 2} w={t.w} h={t.h} seed={t.seed + 20} />)}

      {/* la Joconde et ses quatre crochets */}
      {CROCHETS.map((p, i) => <Crochet key={i} at={p} />)}
      {joconde !== 'vide' && <Joconde at={jocPos} rot={[-d * 0.12, 0, 0]} />}
      {joconde === 'vide' && trace && (
        <mesh position={[JOC[0], JOC[1], MUR_Z + 0.005]}><planeGeometry args={[JOC_W + 0.2, JOC_H + 0.2]} /><meshStandardMaterial color="#6A2A2A" roughness={0.95} /></mesh>
      )}
      {joconde === 'vitre' && (
        <mesh position={[JOC[0], JOC[1], MUR_Z + 0.3]}><boxGeometry args={[JOC_W + 0.5, JOC_H + 0.5, 0.45]} /><meshStandardMaterial color="#cfe6ff" transparent opacity={0.16} roughness={0.05} metalness={0.2} depthWrite={false} /></mesh>
      )}
      {cordon && (
        <group>
          {[-1.6, 0, 1.6].map((x) => (
            <group key={x} position={[x, 0, CORDON_Z]}>
              <mesh position={[0, 0.5, 0]} material={mats.or}><cylinderGeometry args={[0.035, 0.05, 1.0, 12]} /></mesh>
              <mesh position={[0, 0.02, 0]} material={mats.or}><cylinderGeometry args={[0.16, 0.18, 0.04, 16]} /></mesh>
              <mesh position={[0, 1.03, 0]} material={mats.or}><sphereGeometry args={[0.06, 12, 10]} /></mesh>
            </group>
          ))}
          {[-0.8, 0.8].map((x) => (
            <mesh key={x} position={[x, 0.86, CORDON_Z]} rotation={[0, 0, Math.PI / 2]} material={mats.velours}><cylinderGeometry args={[0.025, 0.025, 1.6, 8]} /></mesh>
          ))}
        </group>
      )}

      {foules.map((z, i) => <Foule key={i} zone={z} />)}

      {/* lumière : jour zénithal par la verrière, appoints chauds sur le mur du fond */}
      <hemisphereLight args={['#fff4e0', '#5a3a2a', 0.9]} />
      <directionalLight position={[2, 9, 4]} intensity={2.2} color="#fff6e8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
      <pointLight position={[0, 3.6, -1.5]} intensity={7} distance={9} decay={2} color="#ffe2b8" />
      <pointLight position={[0, 3.2, 5]} intensity={6} distance={12} decay={2} color="#ffe8c8" />
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- escalier de service
export const CADRE_AT: V3 = [-0.6, 0, -1.9];
export const PORTE_X = 1.98;
export const Escalier: React.FC<{ frame: number; cadre?: boolean; porte?: number; children?: React.ReactNode }> = ({ cadre = true, porte = 0, children }) => {
  const mats = useMemo(() => ({
    platre: new THREE.MeshStandardMaterial({ color: '#D8CCB4', roughness: 0.95 }),
    pierre: new THREE.MeshStandardMaterial({ color: '#B8AE9C', roughness: 0.9 }),
    rampe: new THREE.MeshStandardMaterial({ color: '#2a2a2e', metalness: 0.6, roughness: 0.5 }),
    bois: new THREE.MeshStandardMaterial({ color: '#6A4A30', roughness: 0.7 }),
    or: new THREE.MeshStandardMaterial({ color: '#C8A048', metalness: 0.7, roughness: 0.35 }),
  }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} receiveShadow material={mats.pierre}><planeGeometry args={[4, 5]} /></mesh>
      <mesh position={[0, 2.5, -2]} receiveShadow material={mats.platre}><planeGeometry args={[4, 5]} /></mesh>
      <mesh position={[-2, 2.5, 0.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow material={mats.platre}><planeGeometry args={[5, 5]} /></mesh>
      <mesh position={[2, 2.5, 0.5]} rotation={[0, -Math.PI / 2, 0]} receiveShadow material={mats.platre}><planeGeometry args={[5, 5]} /></mesh>
      {/* marches qui montent le long du mur de gauche, vers le fond */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} position={[-1.45, 0.09 + i * 0.18, 2.2 - i * 0.3]} castShadow receiveShadow material={mats.pierre}><boxGeometry args={[1.1, 0.18 + i * 0.36, 0.3]} /></mesh>
      ))}
      <mesh position={[-0.88, 1.75, 1.0]} rotation={[0.54, 0, 0]} material={mats.rampe}><cylinderGeometry args={[0.025, 0.025, 3.2, 8]} /></mesh>
      {/* porte de service sans poignée (mur de droite) */}
      <group position={[PORTE_X, 0, 0.9]} rotation={[0, -Math.PI / 2 + porte * 1.2, 0]}>
        <mesh position={[0.45, 1.05, 0]} material={mats.bois} castShadow><boxGeometry args={[0.9, 2.1, 0.05]} /></mesh>
        {[0.55, 1.5].map((y) => <mesh key={y} position={[0.45, y, 0.03]}><boxGeometry args={[0.7, 0.6, 0.02]} /><meshStandardMaterial color="#5a3a24" roughness={0.7} /></mesh>)}
        <mesh position={[0.8, 1.0, 0.03]}><circleGeometry args={[0.03, 12]} /><meshStandardMaterial color="#111" /></mesh>
      </group>
      {/* lucarne */}
      <mesh position={[0.6, 3.1, -1.98]}><planeGeometry args={[0.8, 0.9]} /><meshStandardMaterial color="#f4f0e0" emissive="#fff4dc" emissiveIntensity={0.8} /></mesh>
      {/* cadre doré vide posé contre le mur du fond */}
      {cadre && (
        <group position={[CADRE_AT[0], 0.72, CADRE_AT[2] + 0.12]} rotation={[-0.12, 0.15, 0]}>
          {[[0, 0.68, JOC_W + 0.3, 0.16], [0, -0.68, JOC_W + 0.3, 0.16], [-(JOC_W / 2 + 0.07), 0, 0.16, JOC_H + 0.2], [JOC_W / 2 + 0.07, 0, 0.16, JOC_H + 0.2]].map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0]} material={mats.or} castShadow><boxGeometry args={[w, h, 0.08]} /></mesh>
          ))}
        </group>
      )}
      <hemisphereLight args={['#fff4e0', '#4a3a2a', 0.8]} />
      <directionalLight position={[1, 5, 3]} intensity={1.6} color="#fff0dc" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[0.6, 2.6, -1.2]} intensity={4} distance={6} decay={2} color="#ffeccc" />
      {children}
    </group>
  );
};
