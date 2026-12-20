import React, { useMemo } from 'react';
import * as THREE from 'three';
import { textTex } from '../../three/Instanced';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../boulets3/objets';
import { std } from '../gage3/Decors';
import { Ciel, Montagnes, Nuages } from '../jarre3/Ville';
import { Puits } from './objets';

// Décors de l'épisode « seau » (Zappolino, 1325). Unités : mètres, y en haut, caméra côté +z.
// - Remparts : l'enceinte de briques de Bologne le long de x, face avant en z = MUR_Z, chemin de ronde à MUR_H
//   (personnage posé à [x, MUR_H, RONDE_Z] : visible à mi-corps derrière les merlons). Porte fortifiée au centre
//   (x = 0, « porte San Felice ») dont les vantaux se ferment avec `porte` 0 → 1, route de terre vers +z,
//   puits en PUITS. `amb` : 'jour' | 'soir' | 'nuit' | 'auj' (aujourd'hui : route goudronnée, réverbère, panneau).
//   `palio` : poteaux et banderole d'arrivée de la course en x = PALIO_X ; piste le long du mur (z ≈ 0).
//   `nom` : texte du panneau de la porte (MONTEVEGLIO pour le château de l'épisode).
// - Camerino : salle peinte à fresques de l'hôtel de ville de Modène, vitrine au centre (posée par le plan).
// - Stade : terrain de foot (lignes, but en z = BUT_Z, panneaux) dans une plaine.

export const MUR_Z = -8;
export const MUR_H = 8;
export const RONDE_Z = -9.0;
export const PUITS: V3 = [4.2, 0, -3.6];
export const PALIO_X = -12;
export type AmbR = 'jour' | 'soir' | 'nuit' | 'auj';

const briqueTex = () => canvasTex('seau-brique', 512, 512, (g) => {
  const r = rand(21);
  g.fillStyle = '#8a5a44'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 32; row++) for (let x = -(row % 2) * 16; x < 512; x += 32) {
    const t = 0.82 + r() * 0.28;
    g.fillStyle = `rgb(${168 * t},${104 * t},${82 * t})`; g.fillRect(x + 1, row * 16 + 1, 30, 14);
  }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(60,40,30,0.12)'; const x = r() * 512, y = r() * 512; g.fillRect(x, y, 40 + r() * 80, 20 + r() * 40); }
});
const herbeTex = () => canvasTex('seau-herbe', 512, 512, (g) => {
  const r = rand(6);
  g.fillStyle = '#7A9A4A'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 240; i++) {
    const x = r() * 512, y = r() * 512, rr = 10 + r() * 40;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, `rgba(${90 + r() * 60},${120 + r() * 40},${50 + r() * 20},0.45)`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(50,80,25,${0.3 + r() * 0.4})`; g.fillRect(r() * 512, r() * 512, 2, 6); }
}, [40, 40]);
const routeTex = (auj: boolean) => canvasTex(auj ? 'seau-route-a' : 'seau-route', 256, 256, (g) => {
  const r = rand(9);
  g.fillStyle = auj ? '#5A5A5E' : '#A8885E'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { g.fillStyle = auj ? `rgba(30,30,34,${r() * 0.4})` : `rgba(90,64,36,${r() * 0.4})`; g.fillRect(r() * 256, r() * 256, 3, 3); }
  if (auj) { g.fillStyle = '#EDEDE4'; g.fillRect(124, 0, 8, 100); g.fillRect(124, 156, 8, 100); }
});

const Merlons: React.FC<{ x0: number; x1: number; y: number; z: number; mat: THREE.Material; step?: number }> = ({ x0, x1, y, z, mat, step = 2 }) => {
  const list: number[] = [];
  for (let x = x0; x <= x1; x += step) list.push(x);
  return <>{list.map((x) => <mesh key={x} position={[x, y + 0.55, z]} material={mat} castShadow><boxGeometry args={[1.0, 1.1, 0.5]} /></mesh>)}</>;
};

const Cypres: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.8, 0]} material={std('#5A4630')}><cylinderGeometry args={[0.12, 0.16, 1.6, 6]} /></mesh>
    <mesh position={[0, 4.2, 0]} scale={[0.9, 3.6, 0.9]} material={std('#3E6A34')} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>
  </group>
);

export const Remparts: React.FC<{ frame: number; amb?: AmbR; porte?: number; palio?: boolean; puits?: boolean; seau?: number | null; nom?: string; children?: React.ReactNode }> = ({ frame, amb = 'jour', porte = 0, palio = false, puits = true, seau = 1.25, nom, children }) => {
  const m = useMemo(() => {
    const b = briqueTex().clone(); b.needsUpdate = true; b.repeat.set(12, 1.6);
    const bt = briqueTex().clone(); bt.needsUpdate = true; bt.repeat.set(2.2, 3);
    const h = herbeTex();
    const rt = routeTex(amb === 'auj').clone(); rt.needsUpdate = true; rt.repeat.set(1, 12);
    return {
      mur: new THREE.MeshStandardMaterial({ map: b, roughness: 0.92 }),
      tour: new THREE.MeshStandardMaterial({ map: bt, roughness: 0.92 }),
      merlon: new THREE.MeshStandardMaterial({ map: bt, roughness: 0.92, color: '#e8d8d0' }),
      herbe: new THREE.MeshStandardMaterial({ map: h, roughness: 1, color: amb === 'auj' ? '#d8e0c8' : '#ffffff' }),
      route: new THREE.MeshStandardMaterial({ map: rt, roughness: 1 }),
      noir: new THREE.MeshStandardMaterial({ color: '#140e0a', roughness: 1 }),
      bois: std('#5A3A22', 0.85),
      fer: std('#2A2622', 0.6, 0.5),
    };
  }, [amb]);
  const arche = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2, 6); s.lineTo(2, 6); s.lineTo(2, 3.6); s.absarc(0, 3.6, 2, 0, Math.PI, false); s.lineTo(-2, 6);
    return new THREE.ShapeGeometry(s, 16);
  }, []);
  const panneau = useMemo(() => nom ? new THREE.MeshBasicMaterial({ map: textTex(`seau-pan-${nom}`, 640, 140, '#F2E6C8', [{ text: nom, size: Math.min(84, 1100 / nom.length), color: '#3A2418', y: 74 }], '#5A3A22'), toneMapped: false }) : null, [nom]);
  const p = Math.min(1, Math.max(0, porte));
  const ang = (1 - p) * 1.35; // ouverts vers l'intérieur
  const soir = amb === 'soir', nuit = amb === 'nuit', auj = amb === 'auj';
  const sky = nuit ? ['#0E1A3A', '#26386A', '#4A5A8A'] : soir ? ['#3E5A9A', '#E8A870', '#FFD49A'] : ['#3A78C8', '#96C4EC', '#EEF2E0'];
  const TW = 10, TH = 15, TD = 6, TZ = MUR_Z - 1 + 0.01; // la tour avance de 2 m devant le mur
  return (
    <group>
      <Ciel top={sky[0]} mid={sky[1]} horizon={sky[2]} id={`seau-${amb}`} />
      <fog attach="fog" args={[nuit ? '#1A2440' : soir ? '#E8C49A' : '#DDE6E0', 60, 380]} />
      <hemisphereLight args={[nuit ? '#6A7AB8' : soir ? '#FFE0B8' : '#F4F8FF', nuit ? '#1A1A2A' : '#5A6A3A', nuit ? 0.55 : 0.85]} />
      <directionalLight position={nuit ? [-8, 14, 10] : soir ? [-12, 7, 10] : [9, 15, 10]} intensity={nuit ? 0.9 : soir ? 2.5 : 2.9} color={nuit ? '#9AB0FF' : soir ? '#FFC890' : '#FFF4E0'} castShadow shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-26} shadow-camera-right={26} shadow-camera-top={26} shadow-camera-bottom={-26} shadow-camera-far={90} shadow-bias={-0.0004} />
      {!nuit && <Nuages y={60} z={-200} spread={400} seed={9} color={soir ? '#FFE2C0' : '#FFFFFF'} />}
      <Montagnes z={-360} spread={900} seed={11} n={10} />
      {/* sol, route vers la porte, piste le long du mur */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 30]} material={m.herbe} receiveShadow><planeGeometry args={[400, 120]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 20]} material={m.route} receiveShadow><planeGeometry args={[4.4, 56]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.004, -1]} material={m.route} receiveShadow><planeGeometry args={[5, 120]} /></mesh>
      {/* courtine et merlons */}
      <mesh position={[0, MUR_H / 2, MUR_Z - 1]} material={m.mur} castShadow receiveShadow><boxGeometry args={[120, MUR_H, 2]} /></mesh>
      <Merlons x0={-59} x1={-6} y={MUR_H} z={MUR_Z - 0.25} mat={m.merlon} />
      <Merlons x0={6} x1={59} y={MUR_H} z={MUR_Z - 0.25} mat={m.merlon} />
      <Merlons x0={-59} x1={-6} y={MUR_H} z={MUR_Z - 1.75} mat={m.merlon} />
      <Merlons x0={6} x1={59} y={MUR_H} z={MUR_Z - 1.75} mat={m.merlon} />
      {/* toits de la ville derrière */}
      {[-30, -18, -8, 9, 20, 32].map((x, i) => (
        <group key={i} position={[x, 0, MUR_Z - 9 - (i % 2) * 5]}>
          <mesh position={[0, 5.5, 0]} material={std('#D8B890')}><boxGeometry args={[7, 11, 6]} /></mesh>
          <mesh position={[0, 11.8, 0]} rotation={[0, 0, Math.PI / 4]} material={std('#A8502E')}><boxGeometry args={[4.6, 4.6, 6.2]} /></mesh>
        </group>
      ))}
      <mesh position={[-22, 20, MUR_Z - 20]} material={std('#B8704A')}><boxGeometry args={[3.5, 40, 3.5]} /></mesh>
      <mesh position={[-18, 16, MUR_Z - 24]} material={std('#A8603E')}><boxGeometry args={[3, 32, 3]} /></mesh>
      {/* la porte fortifiée */}
      <group position={[0, 0, TZ]}>
        {[-1, 1].map((k) => <mesh key={k} position={[k * (TW / 2 - 1.5), TH / 2, 0]} material={m.tour} castShadow receiveShadow><boxGeometry args={[3, TH, TD]} /></mesh>)}
        <mesh position={[0, (TH + 6) / 2, 0]} material={m.tour} castShadow><boxGeometry args={[4.02, TH - 6, TD]} /></mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.route}><planeGeometry args={[4, TD]} /></mesh>
        <mesh position={[0, 3, -TD / 2 + 0.3]} material={m.noir}><boxGeometry args={[4, 6, 0.2]} /></mesh>
        {[-1, 1].map((k) => <mesh key={`p${k}`} position={[k * 2.0 - k * 0.001, 3, 0]} material={m.tour}><boxGeometry args={[0.02, 6, TD]} /></mesh>)}
        <mesh position={[0, 0, TD / 2 + 0.01]} geometry={arche} material={m.tour} />
        <mesh position={[0, 3.6, TD / 2 + 0.06]} material={std('#D8B890', 0.9)}><torusGeometry args={[2.08, 0.16, 6, 20, Math.PI]} /></mesh>
        {[-1, 1].map((k) => <mesh key={`j${k}`} position={[k * 2.08, 1.8, TD / 2 + 0.06]} material={std('#D8B890', 0.9)}><boxGeometry args={[0.32, 3.6, 0.12]} /></mesh>)}
        {/* vantaux : charnières sur les côtés de l'arche, à 0,6 m en retrait */}
        {[-1, 1].map((k) => (
          <group key={`v${k}`} position={[k * 2, 0, TD / 2 - 0.6]} rotation={[0, k * ang, 0]}>
            <mesh position={[-k * 1.0, 2.6, 0]} material={m.bois} castShadow><boxGeometry args={[2, 5.2, 0.14]} /></mesh>
            {[1.2, 2.6, 4.0].map((y) => <mesh key={y} position={[-k * 1.0, y, 0.08]} material={m.fer}><boxGeometry args={[1.9, 0.1, 0.02]} /></mesh>)}
          </group>
        ))}
        {/* couronnement */}
        <mesh position={[0, TH + 0.3, 0]} material={m.tour}><boxGeometry args={[TW + 0.8, 0.6, TD + 0.8]} /></mesh>
        {[-4.6, -2.3, 0, 2.3, 4.6].map((x) => <mesh key={x} position={[x, TH + 1.15, TD / 2 + 0.15]} material={m.merlon} castShadow><boxGeometry args={[1.2, 1.2, 0.5]} /></mesh>)}
        {[-1, 1].map((k) => <mesh key={`f${k}`} position={[k * 3.2, 10, TD / 2 + 0.01]} material={m.noir}><planeGeometry args={[0.5, 1.6]} /></mesh>)}
        {panneau && <mesh position={[0, 7.3, TD / 2 + 0.05]} material={panneau}><planeGeometry args={[4.6, 1.0]} /></mesh>}
      </group>
      {/* cyprès */}
      {[[-26, 6], [-34, 3], [22, 8], [30, 4], [-16, 14], [40, 10]].map(([x, z], i) => <Cypres key={i} at={[x, 0, z]} s={1.1 + (i % 3) * 0.15} />)}
      {puits && <Puits at={PUITS} f={frame} seau={seau} moderne={auj} />}
      {/* course : poteaux et banderole d'arrivée */}
      {palio && <group position={[PALIO_X, 0, -1]}>
        {[-1, 1].map((k) => <mesh key={k} position={[0, 2.2, k * 3.2]} material={std('#6A4A2A')} castShadow><cylinderGeometry args={[0.08, 0.1, 4.4, 8]} /></mesh>)}
        <mesh position={[0, 3.9, 0]} rotation={[0, Math.PI / 2, 0]} material={new THREE.MeshStandardMaterial({ map: textTex('seau-palio', 1024, 160, '#C8302A', [{ text: 'PALIO', size: 110, color: '#F4F1EA', y: 84 }]), side: THREE.DoubleSide })}><planeGeometry args={[6.4, 1.0]} /></mesh>
      </group>}
      {/* aujourd'hui : réverbère et panneau de rue */}
      {auj && <group>
        <mesh position={[-3.4, 2.6, 2]} material={std('#2A2A2E', 0.5, 0.5)}><cylinderGeometry args={[0.07, 0.09, 5.2, 8]} /></mesh>
        <mesh position={[-3.0, 5.2, 2]} rotation={[0, 0, Math.PI / 2]} material={std('#2A2A2E', 0.5, 0.5)}><cylinderGeometry args={[0.05, 0.05, 0.9, 6]} /></mesh>
        <mesh position={[-2.6, 5.1, 2]} material={new THREE.MeshStandardMaterial({ color: '#fff4d8', emissive: '#fff4d8', emissiveIntensity: 0.6 })}><boxGeometry args={[0.4, 0.12, 0.25]} /></mesh>
        <mesh position={[3.2, 1.3, 1]} material={std('#8A8A8E', 0.5, 0.5)}><cylinderGeometry args={[0.04, 0.04, 2.6, 6]} /></mesh>
        <mesh position={[3.2, 2.5, 1.03]} material={new THREE.MeshBasicMaterial({ map: textTex('seau-porta', 640, 200, '#F4F1EA', [{ text: 'PORTA', size: 60, color: '#2A2A2E', y: 64 }, { text: 'SAN FELICE', size: 72, color: '#2A2A2E', y: 140 }], '#2A2A2E'), toneMapped: false })}><planeGeometry args={[1.3, 0.4]} /></mesh>
      </group>}
      {nuit && <pointLight position={[0, 6.4, TZ + TD / 2 + 1.2]} intensity={10} distance={14} decay={2} color="#ffb060" />}
      {nuit && <mesh position={[1.6, 5.6, TZ + TD / 2 + 0.3]} material={new THREE.MeshStandardMaterial({ color: '#ffb050', emissive: '#ff9a30', emissiveIntensity: 2 })}><sphereGeometry args={[0.14, 8, 6]} /></mesh>}
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- salle à fresques de l'hôtel de ville de Modène
export const SALLE_Z = -3.6; // mur du fond
export const VITRINE_AT: V3 = [0, 0, -1.3];
const frescoTex = () => canvasTex('seau-fresque', 1024, 512, (g) => {
  const r = rand(14);
  g.fillStyle = '#D8B47A'; g.fillRect(0, 0, 1024, 512);
  // trois panneaux encadrés, paysages et figures stylisées, guirlandes
  for (let i = 0; i < 3; i++) {
    const x = 40 + i * 330;
    g.fillStyle = '#8A3A2A'; g.fillRect(x - 10, 90, 300, 300);
    const gr = g.createLinearGradient(0, 100, 0, 380); gr.addColorStop(0, '#9ABCD0'); gr.addColorStop(0.6, '#E8D8B0'); gr.addColorStop(1, '#7A9A5A');
    g.fillStyle = gr; g.fillRect(x, 100, 280, 280);
    g.fillStyle = '#6A8A4A'; g.beginPath(); g.moveTo(x, 330); for (let k = 0; k <= 8; k++) g.lineTo(x + k * 35, 300 - r() * 50); g.lineTo(x + 280, 380); g.lineTo(x, 380); g.fill();
    for (let k = 0; k < 3; k++) {
      const fx = x + 60 + k * 80, c = ['#B83A2A', '#2E5AA8', '#E8B830'][(k + i) % 3];
      g.fillStyle = c; g.fillRect(fx - 14, 260, 28, 70);
      g.fillStyle = '#E8C8A0'; g.beginPath(); g.arc(fx, 246, 14, 0, Math.PI * 2); g.fill();
    }
  }
  g.strokeStyle = '#4A6A3A'; g.lineWidth = 10;
  for (let x = 0; x < 1024; x += 120) { g.beginPath(); g.moveTo(x, 40); g.quadraticCurveTo(x + 60, 80, x + 120, 40); g.stroke(); }
  g.fillStyle = '#7A3A2A'; g.fillRect(0, 440, 1024, 72);
  for (let x = 0; x < 1024; x += 64) { g.fillStyle = '#A85A3A'; g.fillRect(x + 6, 452, 52, 48); }
});
const tomettesTex = () => canvasTex('seau-tomettes', 256, 256, (g) => {
  const r = rand(3);
  g.fillStyle = '#6a3a24'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const t = 0.85 + r() * 0.25; g.fillStyle = `rgb(${176 * t},${92 * t},${60 * t})`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); }
}, [10, 10]);
export const Camerino: React.FC<{ children?: React.ReactNode; cordon?: boolean }> = ({ children, cordon = true }) => {
  const m = useMemo(() => {
    const f = frescoTex().clone(); f.needsUpdate = true; f.repeat.set(1, 1);
    const fs = frescoTex().clone(); fs.needsUpdate = true; fs.repeat.set(1.2, 1);
    return {
      fond: new THREE.MeshStandardMaterial({ map: f, roughness: 0.95 }),
      cote: new THREE.MeshStandardMaterial({ map: fs, roughness: 0.95 }),
      sol: new THREE.MeshStandardMaterial({ map: tomettesTex(), roughness: 0.6 }),
      bois: std('#5A3A22', 0.7),
      or: std('#C8A048', 0.35, 0.7),
      velours: std('#8A1E26', 0.9),
    };
  }, []);
  const W = 8, HH = 4.6, D = 9;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, SALLE_Z + D / 2]} material={m.sol} receiveShadow><planeGeometry args={[W, D]} /></mesh>
      <mesh position={[0, HH / 2, SALLE_Z]} material={m.fond} receiveShadow><planeGeometry args={[W, HH]} /></mesh>
      <mesh position={[-W / 2, HH / 2, SALLE_Z + D / 2]} rotation={[0, Math.PI / 2, 0]} material={m.cote}><planeGeometry args={[D, HH]} /></mesh>
      <mesh position={[W / 2, HH / 2, SALLE_Z + D / 2]} rotation={[0, -Math.PI / 2, 0]} material={m.cote}><planeGeometry args={[D, HH]} /></mesh>
      <mesh position={[0, HH / 2, SALLE_Z + D]} rotation={[0, Math.PI, 0]} material={m.cote}><planeGeometry args={[W, HH]} /></mesh>
      {/* plafond à caissons */}
      <mesh position={[0, HH, SALLE_Z + D / 2]} rotation={[Math.PI / 2, 0, 0]} material={std('#6A4428', 0.8)}><planeGeometry args={[W, D]} /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[0, HH - 0.12, SALLE_Z + 0.6 + i * 1.3]} material={m.bois}><boxGeometry args={[W, 0.24, 0.2]} /></mesh>)}
      {cordon && [-1.2, 1.2].map((x) => (
        <group key={x} position={[x, 0, VITRINE_AT[2] + 1.3]}>
          <mesh position={[0, 0.5, 0]} material={m.or}><cylinderGeometry args={[0.035, 0.05, 1.0, 12]} /></mesh>
          <mesh position={[0, 0.02, 0]} material={m.or}><cylinderGeometry args={[0.16, 0.18, 0.04, 16]} /></mesh>
        </group>
      ))}
      {cordon && <mesh position={[0, 0.86, VITRINE_AT[2] + 1.3]} rotation={[0, 0, Math.PI / 2]} material={m.velours}><cylinderGeometry args={[0.025, 0.025, 2.4, 8]} /></mesh>}
      <hemisphereLight args={['#fff0d8', '#5a3a2a', 0.85]} />
      <directionalLight position={[2, 6, 5]} intensity={1.6} color="#fff0dc" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <pointLight position={[0, 3.2, VITRINE_AT[2] + 0.4]} intensity={6} distance={6} decay={2} color="#ffe2b8" />
      <pointLight position={[0, 3, 3]} intensity={5} distance={9} decay={2} color="#ffe8c8" />
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- terrain de foot
export const BUT_Z = -6;
const lignesTex = () => canvasTex('seau-terrain', 1024, 1024, (g) => {
  const r = rand(2);
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#5E9A3E' : '#6AA846'; g.fillRect(0, i * 64, 1024, 64); }
  for (let i = 0; i < 2000; i++) { g.fillStyle = `rgba(40,80,25,${r() * 0.3})`; g.fillRect(r() * 1024, r() * 1024, 2, 5); }
  g.strokeStyle = '#F4F4EC'; g.lineWidth = 8;
  // surface de réparation vue d'en haut (but en haut de la texture)
  g.strokeRect(160, 24, 704, 330); g.strokeRect(352, 24, 320, 110);
  g.beginPath(); g.moveTo(0, 24); g.lineTo(1024, 24); g.stroke();
  g.beginPath(); g.arc(512, 354, 140, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
  g.fillStyle = '#F4F4EC'; g.beginPath(); g.arc(512, 250, 8, 0, Math.PI * 2); g.fill();
});
export const Stade: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const sol = useMemo(() => new THREE.MeshStandardMaterial({ map: lignesTex(), roughness: 1 }), []);
  const pub = useMemo(() => new THREE.MeshBasicMaterial({ map: textTex('seau-pub', 1024, 128, '#1E3A8A', [{ text: 'DERBY  ·  DERBY  ·  DERBY  ·  DERBY', size: 72, color: '#F5D33A', y: 68 }]), toneMapped: false }), []);
  return (
    <group>
      <Ciel top="#3A78C8" mid="#96C4EC" horizon="#EEF2E0" id="seau-stade" />
      <hemisphereLight args={['#F4F8FF', '#5A6A3A', 0.9]} />
      <directionalLight position={[8, 15, 10]} intensity={2.8} color="#FFF4E0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} material={std('#5E9A3E', 1)} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, BUT_Z + 16]} material={sol} receiveShadow><planeGeometry args={[34, 34]} /></mesh>
      {/* panneaux publicitaires et tribune derrière le but */}
      <mesh position={[0, 0.5, BUT_Z - 4]} material={pub}><planeGeometry args={[30, 1]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[0, 1.4 + i * 0.75, BUT_Z - 5.5 - i * 0.9]} material={std(i % 2 ? '#B8302A' : '#D8D4CC', 0.8)} receiveShadow><boxGeometry args={[34, 0.75, 0.9]} /></mesh>
      ))}
      <Montagnes z={-300} spread={800} seed={4} n={8} />
      {children}
    </group>
  );
};
