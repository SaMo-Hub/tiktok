import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import { NOINK } from '../../lib/ink';
import { canvasTex } from '../hasard3/Decors';
import { Ciel } from '../jarre3/Ville';

// Décors de l'épisode 31 (la vague de bière de Londres, 17 octobre 1814). Unités : mètres.
// - Brasserie : magasin de la brasserie Meux (sol de dalles, murs de briques, fermes de charpente, hautes fenêtres
//   au soleil couchant). Grande cuve en CUVE (rayon CUVE_R, hauteur CUVE_H, sur un socle de pierre), deux cuves
//   plus petites au fond, passerelle de bois le long du mur droit (plancher à PASSERELLE_Y) avec le pupitre de
//   l'employé (PUPITRE, dessus à PUPITRE_Y). La caméra se place côté +z (mur de devant en z = 9).
// - Cuve : cuve de douelles cerclée de fer. `glisse` 0 → 1 : le 3ᵉ cerceau glisse et penche ; `eclate` 0 → 1 :
//   les douelles partent vers l'extérieur, les cerceaux s'ouvrent, une gerbe de bière jaillit.
// - VagueBiere : vague de bière qui avance vers +x (front en `xf`, crête `H`, nappe `niveau` derrière), largeur
//   z ∈ [z0 ; z1], écume en bouffées sur la crête et gouttes devant. Sur le calque NOINK (pas de trait encré).
// - MurBrasserie : mur arrière de la brasserie qui ferme la rue (en x = MUR_X, de z = -1 à 10), enseigne peinte ;
//   `chute` 0 → 1 : les blocs de briques partent vers +x. Bâtiments de la brasserie derrière.
// - Cave : cave habitée de St Giles (x ∈ [-2,6 ; 2,6], z ∈ [-2,2 ; 2,8], plafond à 2,4 m), soupirail sur le mur du
//   fond par où la bière entre (`flot`), table (dessus à CAVE_TABLE_Y), lit, bougies (`bougies`), niveau de bière
//   `niveau` (m).

export const CUVE: V3 = [-1.2, 0, -4.5];
export const CUVE_R = 4.0;
export const CUVE_H = 6.7;
export const SOCLE = 0.4;
export const PASSERELLE_Y = 3.2;
export const PASSERELLE_X = 6.4; // milieu du plancher de la passerelle (largeur 1,6 m)
export const PUPITRE: V3 = [6.4, PASSERELLE_Y, 2.2];
export const PUPITRE_Y = PASSERELLE_Y + 1.05;
export const HOOPS = [0.5, 1.4, 2.3, 3.2, 4.1, 5.0, 5.9, 6.5]; // hauteurs des cerceaux (au-dessus du socle)
export const HOOP_GLISSE = 2; // index du cerceau qui glisse

const brique = (key: string, base: [number, number, number], seed: number, rep: [number, number]) => canvasTex(key, 256, 256, (g) => {
  const r = rand(seed);
  g.fillStyle = '#4a3a32'; g.fillRect(0, 0, 256, 256);
  const rows = 12, cols = 4, bh = 256 / rows, bw = 256 / cols;
  for (let y = 0; y < rows; y++) for (let x = -1; x < cols; x++) {
    const ox = (y % 2) * bw / 2;
    const k = 0.8 + r() * 0.32;
    g.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`;
    g.fillRect(x * bw + ox + 2, y * bh + 2, bw - 4, bh - 4);
  }
}, rep);
const douellesTex = () => canvasTex('biere-douelles', 512, 256, (g) => {
  const r = rand(9);
  for (let i = 0; i < 16; i++) {
    const k = 0.85 + r() * 0.25;
    g.fillStyle = `rgb(${128 * k | 0},${82 * k | 0},${44 * k | 0})`;
    g.fillRect(i * 32, 0, 32, 256);
    g.fillStyle = 'rgba(40,24,12,0.8)'; g.fillRect(i * 32, 0, 3, 256);
    g.strokeStyle = 'rgba(70,40,20,0.35)'; g.lineWidth = 2;
    for (let k2 = 0; k2 < 4; k2++) { g.beginPath(); const x = i * 32 + 6 + r() * 20; g.moveTo(x, 0); g.bezierCurveTo(x + 6, 80, x - 6, 170, x + 3, 256); g.stroke(); }
  }
}, [3, 1]);
const dallesTex = () => canvasTex('biere-dalles', 256, 256, (g) => {
  const r = rand(4);
  g.fillStyle = '#3a3836'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const k = 0.8 + r() * 0.3;
    g.fillStyle = `rgb(${130 * k | 0},${124 * k | 0},${114 * k | 0})`;
    g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
  }
}, [12, 12]);
const plancheTex = () => canvasTex('biere-planches', 256, 256, (g) => {
  const r = rand(6);
  for (let i = 0; i < 8; i++) {
    const k = 0.85 + r() * 0.25;
    g.fillStyle = `rgb(${120 * k | 0},${84 * k | 0},${52 * k | 0})`; g.fillRect(0, i * 32, 256, 32);
    g.fillStyle = 'rgba(30,20,10,0.6)'; g.fillRect(0, i * 32, 256, 2);
  }
}, [2, 2]);

// ---------------------------------------------------------------- la cuve
type CuveP = { gerbe?: boolean; at?: V3; r?: number; h?: number; glisse?: number; eclate?: number; f?: number; ouverte?: boolean; niveau?: number };
export const Cuve: React.FC<CuveP> = ({ at = CUVE, r = CUVE_R, h = CUVE_H, glisse = 0, eclate = 0, f = 0, ouverte = false, niveau = 0.94, gerbe = true }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: douellesTex(), roughness: 0.75 }), []);
  const fer = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2a2e', metalness: 0.6, roughness: 0.45 }), []);
  // le cerceau qui glisse rougit (repère visuel), sans toucher aux autres
  const ferG = useMemo(() => new THREE.MeshStandardMaterial({ metalness: 0.3, roughness: 0.45 }), []);
  ferG.color.set('#2a2a2e').lerp(new THREE.Color('#E0302A'), Math.min(1, glisse * 1.2));
  ferG.emissive.set('#E0302A').multiplyScalar(0.35 * Math.min(1, glisse));
  const N = 30;
  const w = (2 * Math.PI * r) / N + 0.02;
  const rnd = useMemo(() => { const g = rand(31); return Array.from({ length: N }, () => [g(), g(), g()]); }, []);
  const e = Math.max(0, eclate);
  return (
    <group position={at}>
      {/* socle de pierre */}
      <mesh position={[0, SOCLE / 2, 0]} receiveShadow castShadow><cylinderGeometry args={[r + 0.35, r + 0.45, SOCLE, 40]} /><meshStandardMaterial color="#8a847a" roughness={0.95} /></mesh>
      <group position={[0, SOCLE, 0]}>
        {e < 0.02 ? (
          <>
            <mesh position={[0, h / 2, 0]} material={mat} castShadow receiveShadow><cylinderGeometry args={[r, r * 1.03, h, 48, 1, true]} /></mesh>
            {ouverte ? (
              <>
                {/* bière à l'intérieur, vue du dessus */}
                <mesh position={[0, h * niveau, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r - 0.05, 48]} /><meshStandardMaterial color="#3a2010" roughness={0.15} metalness={0.1} /></mesh>
                <mesh position={[0, h * niveau + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r - 0.7, r - 0.05, 48]} /><meshStandardMaterial color="#d8c49a" roughness={0.9} /></mesh>
                <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[r - 0.12, r - 0.1, h, 48, 1, true]} /><meshStandardMaterial color="#4a2c16" side={THREE.BackSide} roughness={0.8} /></mesh>
              </>
            ) : (
              <mesh position={[0, h + 0.05, 0]} castShadow><cylinderGeometry args={[r + 0.05, r + 0.05, 0.1, 48]} /><meshStandardMaterial map={mat.map} color="#a08060" roughness={0.8} /></mesh>
            )}
            {HOOPS.map((y, i) => {
              const g = i === HOOP_GLISSE ? glisse : 0;
              const yy = y - g * 1.05;
              return (
                <mesh key={i} position={[0, yy, 0]} rotation={[Math.PI / 2 + g * 0.06, g * 0.05, 0]} material={i === HOOP_GLISSE && glisse > 0 ? ferG : fer} castShadow>
                  <torusGeometry args={[r * (1 + 0.03 * (1 - y / h)) + 0.03 + g * 0.05, 0.075, 8, 64]} />
                </mesh>
              );
            })}
          </>
        ) : (
          <>
            {/* douelles qui partent */}
            {Array.from({ length: N }, (_, i) => {
              const a = (i / N) * Math.PI * 2;
              const [r1, r2, r3] = rnd[i];
              const out = e * (3 + r1 * 5);
              const fall = e * e * (2 + r2 * 3);
              const tip = e * (0.6 + r3 * 0.9);
              return (
                <group key={i} position={[Math.sin(a) * (r + out), h / 2 + e * 1.5 - fall, Math.cos(a) * (r + out)]} rotation={[0, a, 0]}>
                  <mesh rotation={[tip, 0, (r2 - 0.5) * e]} material={mat} castShadow><boxGeometry args={[w, h, 0.12]} /></mesh>
                </group>
              );
            })}
            {HOOPS.map((y, i) => (
              <mesh key={i} position={[0, y - e * e * 2 * (i % 3), 0]} rotation={[Math.PI / 2 + (i % 2 ? 0.3 : -0.25) * e, 0, 0]} material={fer} scale={1 + e * (0.6 + (i % 4) * 0.2)}>
                <torusGeometry args={[r + 0.03, 0.075, 8, 64]} />
              </mesh>
            ))}
            {gerbe && <Gerbe r={r} h={h} e={e} f={f} />}
          </>
        )}
      </group>
    </group>
  );
};

// Gerbe de bière qui jaillit de la cuve éclatée : grosses bouffées brunes et écume
const Gerbe: React.FC<{ r: number; h: number; e: number; f: number }> = ({ r, h, e, f }) => {
  const pts = useMemo(() => { const g = rand(77); return Array.from({ length: 46 }, () => ({ a: g() * Math.PI * 2, y: g() * h, v: 0.6 + g(), s: 0.8 + g() * 1.4, foam: g() < 0.3 })); }, [h]);
  return (
    <group>
      {pts.map((p, i) => {
        const d = r * 0.6 + e * p.v * 7;
        const y = Math.max(0.3, p.y * (1 - e * 0.7) + Math.sin(f / 4 + i) * 0.1);
        return (
          <mesh key={i} position={[Math.sin(p.a) * d, y, Math.cos(p.a) * d]} scale={p.s * (0.6 + e)} onUpdate={(o) => o.layers.set(NOINK)}>
            <icosahedronGeometry args={[0.7, 1]} />
            <meshStandardMaterial color={p.foam ? '#e6d8b4' : i % 2 ? '#5a3214' : '#7a4a1c'} roughness={p.foam ? 0.9 : 0.2} flatShading />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- la brasserie (magasin)
export const Brasserie: React.FC<{ f: number; glisse?: number; eclate?: number; ruine?: boolean; ouverte?: boolean; children?: React.ReactNode }> = ({ f, glisse = 0, eclate = 0, ruine = false, ouverte = false, children }) => {
  const mats = useMemo(() => {
    const dal = dallesTex();
    return {
      mur: new THREE.MeshStandardMaterial({ map: brique('biere-brique-mag', [126, 64, 46], 5, [8, 4]), roughness: 0.9 }),
      sol: new THREE.MeshStandardMaterial({ map: dal, roughness: 0.8 }),
      bois: new THREE.MeshStandardMaterial({ color: '#5a3a22', roughness: 0.7 }),
      planche: new THREE.MeshStandardMaterial({ map: plancheTex(), roughness: 0.8 }),
      fen: new THREE.MeshBasicMaterial({ color: '#ffc890' }),
    };
  }, []);
  const ens = textTex('biere-ens-meux', 1600, 220, '#2a1a12', [{ text: 'MEUX & CO · HORSE SHOE BREWERY', size: 96, y: 140, color: '#E8C878', weight: 900 }], '#C8A048');
  return (
    <group>
      <hemisphereLight args={['#ffd8b0', '#2a1a14', 0.55]} />
      <directionalLight position={[-14, 10, 8]} intensity={1.5} color="#ffb070" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-bias={-0.0005} />
      <pointLight position={[5, 6, 3]} intensity={18} distance={16} decay={2} color="#ffb860" />
      <pointLight position={[-6, 5, 2]} intensity={10} distance={14} decay={2} color="#ffd0a0" />
      {/* sol, murs, plafond */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mats.sol}><planeGeometry args={[30, 30]} /></mesh>
      <mesh position={[0, 7, -12]} material={mats.mur} receiveShadow><planeGeometry args={[30, 14]} /></mesh>
      <mesh position={[-12, 7, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.mur} receiveShadow><planeGeometry args={[30, 14]} /></mesh>
      <mesh position={[12, 7, 0]} rotation={[0, -Math.PI / 2, 0]} material={mats.mur} receiveShadow><planeGeometry args={[30, 14]} /></mesh>
      <mesh position={[0, 7, 9]} rotation={[0, Math.PI, 0]} material={mats.mur}><planeGeometry args={[30, 14]} /></mesh>
      <mesh position={[0, 12.5, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><meshStandardMaterial color="#3a2a20" roughness={1} /></mesh>
      {/* hautes fenêtres du mur de gauche (soleil couchant) */}
      {[-8, -3, 2].map((z) => (
        <group key={z}>
          <mesh position={[-11.95, 7.5, z]} rotation={[0, Math.PI / 2, 0]} material={mats.fen}><planeGeometry args={[1.8, 3.2]} /></mesh>
          <mesh position={[-11.9, 7.5, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.1, 3.2]} /><meshStandardMaterial color="#2a1a12" /></mesh>
          <mesh position={[-11.9, 7.5, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.8, 0.1]} /><meshStandardMaterial color="#2a1a12" /></mesh>
        </group>
      ))}
      {/* fermes de charpente */}
      {[-9, -4, 1, 6].map((z) => (
        <group key={z}>
          <mesh position={[0, 10.6, z]} material={mats.bois} castShadow><boxGeometry args={[24, 0.35, 0.35]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 6, 11.5, z]} rotation={[0, 0, s * -0.3]} material={mats.bois}><boxGeometry args={[12.5, 0.25, 0.25]} /></mesh>)}
        </group>
      ))}
      <mesh position={[0, 9.3, -11.9]}><planeGeometry args={[10, 1.4]} /><meshStandardMaterial map={ens} roughness={0.7} /></mesh>
      {/* cuves du fond */}
      <Cuve at={[-8.2, 0, -9.0]} r={2.2} h={5.2} />
      <Cuve at={[7.8, 0, -9.0]} r={2.4} h={5.6} />
      {/* la grande cuve */}
      <Cuve glisse={glisse} eclate={ruine ? 1 : eclate} f={f} ouverte={ouverte} gerbe={!ruine} />
      {/* passerelle le long du mur droit */}
      <group>
        <mesh position={[PASSERELLE_X, PASSERELLE_Y - 0.06, -2]} material={mats.planche} castShadow receiveShadow><boxGeometry args={[1.6, 0.12, 14]} /></mesh>
        {[-8, -4, 0, 4].map((z) => <mesh key={z} position={[PASSERELLE_X - 0.7, PASSERELLE_Y / 2, z]} material={mats.bois} castShadow><boxGeometry args={[0.18, PASSERELLE_Y, 0.18]} /></mesh>)}
        {/* garde-corps côté cuve */}
        {[-8, -6, -4, -2, 0, 2, 4].map((z) => <mesh key={z} position={[PASSERELLE_X - 0.75, PASSERELLE_Y + 0.5, z]} material={mats.bois}><boxGeometry args={[0.07, 1.0, 0.07]} /></mesh>)}
        <mesh position={[PASSERELLE_X - 0.75, PASSERELLE_Y + 1.0, -2]} material={mats.bois}><boxGeometry args={[0.09, 0.09, 13]} /></mesh>
        {/* pupitre de l'employé */}
        <mesh position={[PUPITRE[0] + 0.45, PASSERELLE_Y + 0.5, PUPITRE[2]]} material={mats.bois} castShadow><boxGeometry args={[0.5, 1.0, 0.8]} /></mesh>
        <mesh position={[PUPITRE[0] + 0.38, PUPITRE_Y, PUPITRE[2]]} rotation={[0, 0, 0.18]} material={mats.bois} castShadow><boxGeometry args={[0.7, 0.05, 0.9]} /></mesh>
        {/* lanterne accrochée */}
        <mesh position={[PASSERELLE_X + 0.75, PASSERELLE_Y + 1.6, 0.6]}><boxGeometry args={[0.18, 0.28, 0.18]} /><meshStandardMaterial color="#ffe0a0" emissive="#ffb050" emissiveIntensity={2} /></mesh>
        <pointLight position={[PASSERELLE_X, PASSERELLE_Y + 1.5, 1.2]} intensity={4} distance={6} decay={2} color="#ffb860" />
      </group>
      {/* tonneaux le long du mur droit, au sol */}
      {[[9.5, -1.5], [10.4, -0.4], [9.6, 0.8], [10.5, 3.5]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.55, z]} castShadow><cylinderGeometry args={[0.42, 0.42, 1.1, 20]} /><meshStandardMaterial map={douellesTex()} roughness={0.8} /></mesh>
      ))}
      {ruine && <Flaque />}
      {children}
    </group>
  );
};

// Sol inondé après l'éclatement (nappe brune luisante, débris)
const Flaque: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} onUpdate={(o) => o.layers.set(NOINK)}><planeGeometry args={[24, 22]} /><meshStandardMaterial color="#3e2412" roughness={0.12} metalness={0.15} /></mesh>
  </group>
);

// ---------------------------------------------------------------- la vague
export type VagueP = { f: number; xf: number; H: number; niveau?: number; xs?: number; z0?: number; z1?: number; y0?: number; ecume?: boolean; nx?: number; nz?: number };
const SS = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const VagueBiere: React.FC<VagueP> = ({ f, xf, H, niveau = 0.9, xs = -40, z0 = -0.6, z1 = 9.6, y0 = 0, ecume = true, nx = 110, nz = 34 }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = (nx + 1) * (nz + 1);
    const idx: number[] = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setIndex(idx);
    return g;
  }, [nx, nz]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.08, side: THREE.DoubleSide }), []);
  const t = f / 30;
  const deep = new THREE.Color('#2e1808'), light = new THREE.Color('#9a5a1e'), foam = new THREE.Color('#efe2c0');
  const front = (z: number) => xf + 0.6 * Math.sin(z * 0.7 + t * 1.8) + 0.3 * Math.sin(z * 1.9 - t * 2.6);
  const pos = geo.attributes.position as THREE.BufferAttribute, col = geo.attributes.color as THREE.BufferAttribute;
  const len = Math.max(0.5, xf - xs);
  for (let j = 0; j <= nz; j++) {
    const z = z0 + ((z1 - z0) * j) / nz;
    const xfz = front(z);
    for (let i = 0; i <= nx; i++) {
      const u = i / nx;
      // points resserrés près du front (u = 1)
      const dd = len * Math.pow(1 - u, 2.2);
      const x = xfz - dd;
      const rise = SS(0, 1.1, dd);
      const crest = H * Math.exp(-Math.max(0, dd - 1.1) / 5.5);
      const rip = 0.06 * Math.sin(x * 2.1 + t * 5 + z) + 0.05 * Math.sin(z * 2.7 - t * 4) + 0.35 * Math.exp(-dd / 2.5) * Math.sin(z * 1.3 + t * 7) * (H > 1 ? 1 : 0.3);
      const h = Math.max(0, Math.max(niveau, crest) * rise + rip * rise);
      const k = (j * (nx + 1) + i);
      pos.setXYZ(k, x, y0 + h, z);
      const up = Math.min(1, h / Math.max(1, H));
      const fo = Math.min(1, SS(0.55, 0.9, up) * SS(4, 0.6, dd) * 1.4 + (rip > 0.09 ? 0.45 : 0));
      const r = deep.r + (light.r - deep.r) * up, gg = deep.g + (light.g - deep.g) * up, b = deep.b + (light.b - deep.b) * up;
      col.setXYZ(k, r + (foam.r - r) * fo, gg + (foam.g - gg) * fo, b + (foam.b - b) * fo);
    }
  }
  pos.needsUpdate = true; col.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  // bouffées d'écume sur la crête et gouttes projetées devant
  const puffs = useMemo(() => { const g = rand(13); return Array.from({ length: 30 }, () => ({ z: g(), s: 0.6 + g() * 0.7, ph: g() * 6 })); }, []);
  const drops = useMemo(() => { const g = rand(19); return Array.from({ length: 40 }, () => ({ z: g(), v: 1 + g() * 2.5, ph: g(), s: 0.08 + g() * 0.14 })); }, []);
  return (
    <group>
      <mesh geometry={geo} material={mat} receiveShadow castShadow frustumCulled={false} onUpdate={(o) => o.layers.set(NOINK)} />
      {ecume && H > 1 && puffs.map((p, i) => {
        const z = z0 + 0.3 + p.z * (z1 - z0 - 0.6);
        const sc = (H / 4.6) * p.s * (0.9 + 0.15 * Math.sin(t * 6 + p.ph));
        return (
          <mesh key={i} position={[front(z) - 0.9 * (H / 4.6), y0 + H * 0.97 + 0.15 * Math.sin(t * 5 + p.ph), z]} scale={[sc * 1.3, sc, sc]} onUpdate={(o) => o.layers.set(NOINK)}>
            <icosahedronGeometry args={[0.55, 1]} />
            <meshStandardMaterial color={i % 4 ? '#f2e6c8' : '#d8c8a0'} roughness={0.9} flatShading />
          </mesh>
        );
      })}
      {ecume && H > 1 && drops.map((p, i) => {
        const z = z0 + p.z * (z1 - z0);
        const tt = (t * 0.9 + p.ph) % 1;
        const x = front(z) + tt * p.v * 1.6 - 0.6;
        const y = y0 + H * 0.9 + tt * p.v * 1.2 - tt * tt * 4.5;
        if (y < y0) return null;
        return (
          <mesh key={i} position={[x, y, z]} scale={p.s * (H / 4.6)} onUpdate={(o) => o.layers.set(NOINK)}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={i % 3 ? '#8a5018' : '#efe2c0'} roughness={0.3} flatShading />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- le mur de la brasserie au bout de la rue
export const MUR_X = -26.2;
export const MurBrasserie: React.FC<{ chute?: number; f?: number }> = ({ chute = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: brique('biere-brique-mur', [140, 78, 56], 12, [1.2, 1]), roughness: 0.9 }), []);
  const ens = textTex('biere-mur-ens', 1600, 300, 'rgba(0,0,0,0)', [{ text: 'MEUX & CO', size: 170, y: 170, color: '#EDE0C0', weight: 900 }, { text: 'HORSE SHOE BREWERY', size: 80, y: 270, color: '#EDE0C0', weight: 800 }]);
  const COLS = 6, ROWS = 4, Z0 = -1, Z1 = 10, HH = 7.6;
  const bw = (Z1 - Z0) / COLS, bh = HH / ROWS;
  const rnd = useMemo(() => { const g = rand(41); return Array.from({ length: COLS * ROWS }, () => [g(), g(), g()]); }, []);
  return (
    <group>
      {Array.from({ length: COLS * ROWS }, (_, k) => {
        const cI = k % COLS, rI = Math.floor(k / COLS);
        const [a, b, c] = rnd[k];
        const e = Math.max(0, Math.min(1, chute * 1.3 - a * 0.3));
        const x = MUR_X + e * (4 + b * 9) * (0.6 + rI * 0.25);
        const y = (rI + 0.5) * bh + e * (1.5 + c * 2) - e * e * (rI + 1) * bh * 1.2;
        return (
          <mesh key={k} position={[x, Math.max(0.3, y), Z0 + (cI + 0.5) * bw]} rotation={[e * (b - 0.5) * 3, e * (c - 0.5) * 2, -e * (1 + a) * 1.4]} material={mat} castShadow receiveShadow>
            <boxGeometry args={[0.55, bh * 0.995, bw * 0.995]} />
          </mesh>
        );
      })}
      {chute < 0.02 && <mesh position={[MUR_X + 0.29, 5.6, 4.5]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[9, 1.7]} /><meshBasicMaterial map={ens} transparent /></mesh>}
      {/* bâtiments de la brasserie derrière le mur */}
      <mesh position={[MUR_X - 14, 8, 4.5]} castShadow><boxGeometry args={[24, 16, 30]} /><meshStandardMaterial map={brique('biere-brique-bat', [110, 60, 44], 15, [5, 3])} roughness={0.9} /></mesh>
      <mesh position={[MUR_X - 6, 13, -3]}><cylinderGeometry args={[0.9, 1.3, 26, 12]} /><meshStandardMaterial color="#5a3424" roughness={0.9} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- la cave
export const CAVE_TABLE: V3 = [0.7, 0, -0.9];
export const CAVE_TABLE_Y = 0.78;
export const SOUPIRAIL: V3 = [-0.6, 2.05, -2.18];
export const Cave: React.FC<{ f: number; niveau?: number; flot?: number; bougies?: number; the?: boolean; children?: React.ReactNode }> = ({ f, niveau = 0, flot = 0, bougies = 0, the = false, children }) => {
  const mats = useMemo(() => ({
    mur: new THREE.MeshStandardMaterial({ map: brique('biere-brique-cave', [118, 76, 60], 22, [3, 1.4]), roughness: 0.95, side: THREE.DoubleSide }),
    bois: new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: 0.75 }),
    sol: new THREE.MeshStandardMaterial({ color: '#4a4038', roughness: 1 }),
  }), []);
  const t = f / 30;
  return (
    <group>
      <hemisphereLight args={['#c8a080', '#1a1210', 0.45]} />
      <pointLight position={[0.6, 1.9, 0.4]} intensity={5} distance={7} decay={2} color="#ffb060" castShadow />
      <pointLight position={[-1.8, 1.6, 2.0]} intensity={2.5} distance={6} decay={2} color="#a0b0ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={mats.sol} receiveShadow><planeGeometry args={[6, 6]} /></mesh>
      <mesh position={[0, 1.2, -2.2]} material={mats.mur} receiveShadow><planeGeometry args={[5.4, 2.4]} /></mesh>
      <mesh position={[-2.6, 1.2, 0.3]} rotation={[0, Math.PI / 2, 0]} material={mats.mur}><planeGeometry args={[5.2, 2.4]} /></mesh>
      <mesh position={[2.6, 1.2, 0.3]} rotation={[0, -Math.PI / 2, 0]} material={mats.mur}><planeGeometry args={[5.2, 2.4]} /></mesh>
      <mesh position={[0, 2.4, 0.3]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[5.4, 5.2]} /><meshStandardMaterial color="#3a2e26" roughness={1} side={THREE.DoubleSide} /></mesh>
      {[-1.4, 0, 1.4].map((z) => <mesh key={z} position={[0, 2.3, z]} material={mats.bois}><boxGeometry args={[5.2, 0.16, 0.16]} /></mesh>)}
      {/* soupirail (lumière du soir) */}
      <mesh position={[SOUPIRAIL[0], SOUPIRAIL[1], -2.19]}><planeGeometry args={[0.9, 0.42]} /><meshBasicMaterial color="#ffb878" /></mesh>
      {[-0.2, 0, 0.2].map((dx) => <mesh key={dx} position={[SOUPIRAIL[0] + dx, SOUPIRAIL[1], -2.17]}><boxGeometry args={[0.03, 0.42, 0.03]} /><meshStandardMaterial color="#1a1a1e" /></mesh>)}
      {/* table et tabourets */}
      <mesh position={[CAVE_TABLE[0], CAVE_TABLE_Y - 0.03, CAVE_TABLE[2]]} material={mats.bois} castShadow receiveShadow><boxGeometry args={[1.5, 0.06, 0.85]} /></mesh>
      {[[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]].map(([dx, dz], i) => <mesh key={i} position={[CAVE_TABLE[0] + dx, CAVE_TABLE_Y / 2, CAVE_TABLE[2] + dz]} material={mats.bois}><boxGeometry args={[0.07, CAVE_TABLE_Y, 0.07]} /></mesh>)}
      <mesh position={[-0.5, 0.25, -0.1]} material={mats.bois} castShadow><boxGeometry args={[0.4, 0.5, 0.4]} /></mesh>
      {/* lit de paille contre le mur gauche */}
      <mesh position={[-2.0, 0.22, -1.0]} castShadow><boxGeometry args={[1.0, 0.44, 1.9]} /><meshStandardMaterial color="#b8a070" roughness={1} /></mesh>
      <mesh position={[-2.0, 0.46, -1.0]}><boxGeometry args={[0.95, 0.06, 1.85]} /><meshStandardMaterial color="#7a6a8a" roughness={1} /></mesh>
      {/* bougies de la veillée */}
      {bougies > 0 && [-0.4, 0, 0.4].map((dx, i) => (
        <group key={i} position={[CAVE_TABLE[0] + dx, CAVE_TABLE_Y, CAVE_TABLE[2] - 0.15]}>
          <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.025, 0.025, 0.2, 10]} /><meshStandardMaterial color="#efe8d8" /></mesh>
          {bougies > 0.5 && <mesh position={[0, 0.235, 0]} scale={[1, 1.4 + 0.2 * Math.sin(t * 9 + i), 1]}><sphereGeometry args={[0.025, 10, 8]} /><meshStandardMaterial color="#ffe0a0" emissive="#ffa040" emissiveIntensity={3} /></mesh>}
        </group>
      ))}
      {bougies > 0.5 && <pointLight position={[CAVE_TABLE[0], CAVE_TABLE_Y + 0.5, CAVE_TABLE[2]]} intensity={2.5} distance={4} decay={2} color="#ffb050" />}
      {/* goûter : théière, tasses */}
      {the && (
        <group position={[CAVE_TABLE[0], CAVE_TABLE_Y, CAVE_TABLE[2]]}>
          <mesh position={[-0.3, 0.1, 0]}><sphereGeometry args={[0.11, 16, 12]} /><meshStandardMaterial color="#e8e4f0" roughness={0.3} /></mesh>
          <mesh position={[-0.17, 0.12, 0]} rotation={[0, 0, -0.9]}><cylinderGeometry args={[0.015, 0.02, 0.12, 8]} /><meshStandardMaterial color="#e8e4f0" /></mesh>
          {[0.1, 0.35].map((x) => <mesh key={x} position={[x, 0.04, 0.1]}><cylinderGeometry args={[0.045, 0.035, 0.07, 14]} /><meshStandardMaterial color="#f4f0ea" roughness={0.3} /></mesh>)}
        </group>
      )}
      {/* filet de bière qui entre par le soupirail */}
      {flot > 0 && (
        <group onUpdate={(o) => o.traverse((c) => c.layers.set(NOINK))}>
          <mesh position={[SOUPIRAIL[0], (SOUPIRAIL[1] + niveau) / 2, -2.0]} scale={[1, 1, 1]}>
            <boxGeometry args={[0.75 * flot, Math.max(0.05, SOUPIRAIL[1] - niveau), 0.16]} />
            <meshStandardMaterial color="#6a3a14" roughness={0.2} transparent opacity={0.92} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[SOUPIRAIL[0] + (i - 3.5) * 0.11, niveau + 0.06 + 0.04 * Math.sin(t * 10 + i), -1.85 + 0.08 * Math.sin(i)]}><icosahedronGeometry args={[0.1 + 0.03 * Math.sin(t * 8 + i * 2), 1]} /><meshStandardMaterial color="#efe2c0" roughness={0.9} flatShading /></mesh>)}
        </group>
      )}
      {niveau > 0.01 && <Nappe f={f} y={niveau} />}
      {children}
    </group>
  );
};

// Nappe de bière qui monte dans la cave (petites rides)
const Nappe: React.FC<{ f: number; y: number }> = ({ f, y }) => {
  const N = 40;
  const geo = useMemo(() => new THREE.PlaneGeometry(5.2, 5.0, N, N), []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const t = f / 30;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), yy = pos.getY(i);
    pos.setZ(i, 0.025 * Math.sin(x * 4 + t * 3) + 0.02 * Math.sin(yy * 5 - t * 2.4));
  }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0.3]} onUpdate={(o) => o.layers.set(NOINK)}><meshStandardMaterial color="#4a2a10" roughness={0.15} metalness={0.1} transparent opacity={0.94} /></mesh>;
};
