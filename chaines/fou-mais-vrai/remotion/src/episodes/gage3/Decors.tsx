import React, { useMemo } from 'react';
import * as THREE from 'three';
import { rand } from '../../three/textures';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../boulets3/objets';
import { Ciel, Montagnes, Nuages } from '../jarre3/Ville';
import { textTex } from '../../three/Instanced';

// Décors de l'épisode 33 (Phineas Gage, 1848-1860). Unités : mètres, y en haut, caméra côté +z.
// - Chantier : tranchée du chemin de fer dans le Vermont, un matin de septembre. Falaise de roche au fond (z ≈ -3),
//   rocher de mine percé au premier plan (`TROU`, dessus à ROCHER_Y), plateforme de gravier le long de x (z ≈ 2),
//   piles de traverses et de rails, brouette, outils, arbres d'automne et collines. La barre retombe vers x = -25.
// - Auberge : façade de bois blanc à clins le long de x (z = FACADE_Z), porche couvert (plancher à PORCHE_Y,
//   de z = FACADE_Z à PORCHE_AV), marches, enseigne, chaise, rue de terre. `nuit` : non.
// - Chili : route de terre dans une vallée sèche le long de x (z ∈ ±2), Andes enneigées au fond, arbustes, rochers,
//   peupliers. La diligence roule vers +x.

const matCache = new Map<string, THREE.MeshStandardMaterial>();
export const std = (c: string, rough = 0.85, metal = 0) => {
  const k = `${c}-${rough}-${metal}`;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal }));
  return matCache.get(k)!;
};

// ---------------------------------------------------------------- textures
const solTex = (key: string, base: string, tache: string, grain: string) => canvasTex(key, 512, 512, (g) => {
  const r = rand(key.length * 7);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    const x = r() * 512, y = r() * 512, rr = 8 + r() * 34;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, tache); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (let i = 0; i < 1400; i++) { g.fillStyle = grain; g.fillRect(r() * 512, r() * 512, 3, 3); }
}, [40, 40]);
const herbeTex = () => canvasTex('gage-herbe', 512, 512, (g) => {
  const r = rand(5);
  g.fillStyle = '#6F8F44'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${70 + r() * 70},${110 + r() * 50},${40 + r() * 30},0.45)`; g.beginPath(); g.arc(r() * 512, r() * 512, 6 + r() * 26, 0, 7); g.fill(); }
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(40,70,20,${0.3 + r() * 0.4})`; g.fillRect(r() * 512, r() * 512, 2, 6); }
}, [60, 60]);
const clinsTex = () => canvasTex('gage-clins', 256, 256, (g) => {
  g.fillStyle = '#F2EEE4'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = 'rgba(120,110,90,0.35)'; g.fillRect(0, y + 26, 256, 6);
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, y, 256, 3);
  }
  const r = rand(3);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.04})`; g.fillRect(r() * 256, r() * 256, 6, 2); }
}, [4, 4]);
const planchesTex = () => canvasTex('gage-planches', 256, 256, (g) => {
  g.fillStyle = '#9A7A52'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(60,40,20,0.5)'; g.fillRect(x, 0, 3, 256); }
  const r = rand(8);
  for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(60,40,20,${r() * 0.2})`; g.fillRect(r() * 256, r() * 256, 2, 20); }
}, [3, 3]);

// ---------------------------------------------------------------- éléments communs
const Conifere: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 0.6, 0]} material={std('#4A3424')}><cylinderGeometry args={[0.12, 0.16, 1.2, 6]} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 1.6 + i * 1.1, 0]} material={std('#2E5A34')} castShadow><coneGeometry args={[1.5 - i * 0.4, 2.0, 7]} /></mesh>)}
  </group>
);
const Feuillu: React.FC<{ at: V3; s?: number; c: string }> = ({ at, s = 1, c }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 1, 0]} material={std('#4A3424')}><cylinderGeometry args={[0.12, 0.18, 2, 6]} /></mesh>
    <mesh position={[0, 2.7, 0]} material={new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true })} castShadow><icosahedronGeometry args={[1.4, 0]} /></mesh>
  </group>
);
const Peuplier: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <mesh position={[0, 1, 0]} material={std('#5A4630')}><cylinderGeometry args={[0.1, 0.15, 2, 6]} /></mesh>
    <mesh position={[0, 4.2, 0]} scale={[0.9, 3.4, 0.9]} material={std('#6A8A3A')} castShadow><icosahedronGeometry args={[1, 1]} /></mesh>
  </group>
);
const Caillou: React.FC<{ at: V3; s: number; c?: string; seed?: number }> = ({ at, s, c = '#8A8478', seed = 1 }) => (
  <mesh position={[at[0], at[1] + s * 0.35, at[2]]} rotation={[seed, seed * 2.1, seed * 0.7]} scale={[s, s * 0.7, s * 0.9]} material={new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true })} castShadow receiveShadow>
    <dodecahedronGeometry args={[0.5, 0]} />
  </mesh>
);

// ---------------------------------------------------------------- CHANTIER (Vermont, 1848)
export const TROU: V3 = [0.42, 0, -0.55]; // centre du trou de mine (au sol)
export const ROCHER_Y = 0.5; // dessus du rocher percé
export const HOLE: V3 = [0.42, 0.5, -0.02]; // le trou de mine, près du bord avant du rocher
export const FALAISE_Z = -3.2;
export const BARRE_SOL: V3 = [-21, 0, 0.6]; // où la barre retombe
export const Chantier: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const terre = useMemo(() => new THREE.MeshStandardMaterial({ map: solTex('gage-terre', '#A88A62', 'rgba(120,90,60,0.5)', 'rgba(70,50,30,0.5)'), roughness: 1 }), []);
  const herbe = useMemo(() => new THREE.MeshStandardMaterial({ map: herbeTex(), roughness: 1 }), []);
  const roche = useMemo(() => {
    const t = solTex('gage-roche', '#9A958C', 'rgba(110,104,96,0.55)', 'rgba(70,66,60,0.35)').clone();
    t.repeat.set(1.5, 1.5); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, flatShading: true });
  }, []);
  const blocs = useMemo(() => {
    const r = rand(17);
    return Array.from({ length: 16 }, (_, i) => ({ x: -16 + i * 2.1 + r() * 0.6, h: 2.2 + r() * 2.2, d: 1.6 + r() * 1.2, w: 2.2 + r() * 1.2, ry: (r() - 0.5) * 0.5, rz: (r() - 0.5) * 0.12 }));
  }, []);
  const arbres = useMemo(() => {
    const r = rand(23);
    const cols = ['#D8742A', '#C8402A', '#E8A830', '#7A9A3A', '#B8562A'];
    return Array.from({ length: 34 }, () => ({ x: (r() - 0.5) * 80, z: FALAISE_Z - 3 - r() * 30, s: 0.8 + r() * 0.8, c: cols[Math.floor(r() * cols.length)], con: r() < 0.35 }));
  }, []);
  return (
    <group>
      <Ciel top="#3F78C8" mid="#9CC4EA" horizon="#F2EAD8" id="gage-vermont" />
      <fog attach="fog" args={['#DCE6EE', 50, 300]} />
      <hemisphereLight args={['#FFF4E0', '#7A6A4A', 0.85]} />
      <directionalLight position={[6, 12, 8]} intensity={2.7} color="#FFF0D8" castShadow shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-far={60} shadow-bias={-0.0004} />
      <Nuages y={70} z={-160} spread={400} />
      <Montagnes z={-260} spread={700} seed={4} n={10} />
      {/* sol : terre du chantier devant, herbe au-delà */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={terre} receiveShadow><planeGeometry args={[90, 14]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -40]} material={herbe} receiveShadow><planeGeometry args={[400, 70]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 40]} material={herbe} receiveShadow><planeGeometry args={[400, 66]} /></mesh>
      {/* falaise de roche tranchée */}
      {blocs.map((b, i) => (
        <mesh key={i} position={[b.x, b.h * 0.42, FALAISE_Z - b.d / 2]} rotation={[0, b.ry, b.rz]} scale={[b.w * 0.62, b.h * 0.62, b.d * 0.7]} material={roche} castShadow receiveShadow><dodecahedronGeometry args={[1, 0]} /></mesh>
      ))}
      {/* rocher percé (trou de mine) */}
      <mesh position={[TROU[0], ROCHER_Y / 2, TROU[2]]} scale={[1.5, 1, 1.2]} material={roche} castShadow receiveShadow><cylinderGeometry args={[0.55, 0.7, ROCHER_Y, 7]} /></mesh>
      <mesh position={[HOLE[0], ROCHER_Y + 0.006, HOLE[2]]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.05, 16]} /><meshBasicMaterial color="#141010" /></mesh>
      {[[-1.6, 0, -1.6, 0.7, 2], [2.3, 0, -1.9, 0.9, 3], [-3.4, 0, -0.4, 0.5, 4], [3.6, 0, 0.2, 0.4, 5], [-6, 0, -1.2, 1.0, 6]].map(([x, y, z, s, k]) => <Caillou key={k} at={[x, y, z]} s={s} seed={k} />)}
      {/* plateforme de gravier et matériaux */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 2.3]} material={std('#9A9286', 1)} receiveShadow><planeGeometry args={[90, 2.6]} /></mesh>
      <group position={[-3.2, 0, 2.5]}>
        {[0, 1, 2, 3].map((j) => [0, 1, 2, 3, 4].slice(0, 5 - j).map((i) => (
          <mesh key={`${i}-${j}`} position={[(i - (4 - j) / 2) * 0.28, 0.08 + j * 0.16, 0]} material={std('#6A4A2E')} castShadow><boxGeometry args={[0.24, 0.15, 2.4]} /></mesh>
        )))}
      </group>
      <group position={[3.6, 0, 2.6]}>
        {[0, 1, 2].map((j) => <mesh key={j} position={[0, 0.05 + j * 0.09, (j - 1) * 0.12]} material={std('#5A5A60', 0.5, 0.6)} castShadow><boxGeometry args={[4.5, 0.08, 0.08]} /></mesh>)}
      </group>
      {/* brouette */}
      <group position={[-1.9, 0, 0.9]} rotation={[0, 0.6, 0]}>
        <mesh position={[0, 0.45, 0]} rotation={[0.1, 0, 0]} material={std('#7A5A3A')} castShadow><boxGeometry args={[0.6, 0.3, 0.9]} /></mesh>
        <mesh position={[0, 0.22, 0.55]} rotation={[0, 0, Math.PI / 2]} material={std('#3A2A1A')}><cylinderGeometry args={[0.2, 0.2, 0.08, 14]} /></mesh>
        {[-0.22, 0.22].map((x) => <mesh key={x} position={[x, 0.4, -0.7]} rotation={[1.3, 0, 0]} material={std('#5A3A22')}><cylinderGeometry args={[0.025, 0.025, 0.9, 6]} /></mesh>)}
      </group>
      {/* pioche et pelle posées */}
      <mesh position={[1.9, 0.03, 0.5]} rotation={[Math.PI / 2, 0, 0.7]} material={std('#6A4A2E')}><cylinderGeometry args={[0.022, 0.022, 1.0, 6]} /></mesh>
      <mesh position={[2.15, 0.04, 0.2]} rotation={[0, 0.7, 0]} material={std('#4A4A4E', 0.5, 0.6)}><boxGeometry args={[0.5, 0.05, 0.06]} /></mesh>
      {/* tonneau de poudre */}
      <group position={[1.6, 0, -1.2]}>
        <mesh position={[0, 0.3, 0]} material={std('#7A5434')} castShadow><cylinderGeometry args={[0.24, 0.24, 0.6, 14]} /></mesh>
        {[0.1, 0.5].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={std('#3A3A3E', 0.5, 0.5)}><torusGeometry args={[0.245, 0.015, 6, 20]} /></mesh>)}
        <mesh position={[0, 0.42, 0.245]}><planeGeometry args={[0.3, 0.16]} /><meshStandardMaterial map={textTex('gage-poudre', 256, 128, '#E8DCC0', [{ text: 'POUDRE', size: 54, y: 66, color: '#3A1A10' }])} /></mesh>
      </group>
      {arbres.map((a, i) => a.con ? <Conifere key={i} at={[a.x, 0, a.z]} s={a.s * 1.2} /> : <Feuillu key={i} at={[a.x, 0, a.z]} s={a.s * 1.3} c={a.c} />)}
      {[[-14, 7], [-9, 9], [12, 8], [17, 10]].map(([x, z], i) => <Feuillu key={`av${i}`} at={[x, 0, z]} s={1.2} c={['#D8742A', '#E8A830', '#C8402A', '#7A9A3A'][i]} />)}
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- AUBERGE (Cavendish)
export const FACADE_Z = -2.6;
export const PORCHE_Y = 0.36;
export const PORCHE_AV = -0.6; // bord avant du porche
export const Auberge: React.FC<{ children?: React.ReactNode; enseigne?: string }> = ({ children, enseigne = 'TAVERNE' }) => {
  const clins = useMemo(() => new THREE.MeshStandardMaterial({ map: clinsTex(), roughness: 0.9 }), []);
  const planches = useMemo(() => new THREE.MeshStandardMaterial({ map: planchesTex(), roughness: 0.9 }), []);
  const terre = useMemo(() => new THREE.MeshStandardMaterial({ map: solTex('gage-rue', '#B09670', 'rgba(130,100,70,0.5)', 'rgba(80,60,40,0.4)'), roughness: 1 }), []);
  const ens = textTex(`gage-ens-${enseigne}`, 1024, 256, '#2A4A3A', [{ text: enseigne, size: Math.min(150, 1600 / enseigne.length), y: 134, color: '#F4E8C8' }], '#C8A048');
  const vitre = std('#2A3A52', 0.3);
  const cadre = std('#F8F6F0', 0.8);
  const volet = std('#2E5A3A', 0.8);
  const fen = (x: number, y: number) => (
    <group key={`${x}-${y}`} position={[x, y, FACADE_Z + 0.02]}>
      <mesh material={cadre}><boxGeometry args={[0.95, 1.35, 0.05]} /></mesh>
      <mesh position={[0, 0, 0.03]} material={vitre}><planeGeometry args={[0.8, 1.2]} /></mesh>
      <mesh position={[0, 0, 0.04]} material={cadre}><boxGeometry args={[0.05, 1.2, 0.02]} /></mesh>
      <mesh position={[0, 0, 0.04]} material={cadre}><boxGeometry args={[0.8, 0.05, 0.02]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.68, 0, 0.02]} material={volet}><boxGeometry args={[0.36, 1.35, 0.04]} /></mesh>)}
    </group>
  );
  return (
    <group>
      <Ciel top="#3F78C8" mid="#9CC4EA" horizon="#F2EAD8" id="gage-cavendish" />
      <hemisphereLight args={['#FFF4E0', '#7A6A4A', 0.85]} />
      <directionalLight position={[5, 10, 9]} intensity={2.6} color="#FFF0D8" castShadow shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-camera-far={50} shadow-bias={-0.0004} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]} material={terre} receiveShadow><planeGeometry args={[80, 30]} /></mesh>
      {/* façade */}
      <mesh position={[0, 3.2, FACADE_Z - 3]} material={clins} castShadow receiveShadow><boxGeometry args={[12, 6.4, 6]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[0, 7.05, FACADE_Z - 3 + k * 1.55]} rotation={[k * 0.62, 0, 0]} material={std('#5A3A2E')} castShadow><boxGeometry args={[12.4, 0.16, 3.9]} /></mesh>)}
      {[-1, 1].map((k) => <mesh key={k} position={[k * 6.0, 6.4, FACADE_Z - 3]} rotation={[0, Math.PI / 2, 0]} material={clins}><shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-3, 0), new THREE.Vector2(3, 0), new THREE.Vector2(0, 2.1)])]} /></mesh>)}
      {[-3.6, -1.4, 1.4, 3.6].map((x) => fen(x, 4.6))}
      {[-3.6, 3.6].map((x) => fen(x, 1.9))}
      {/* porte */}
      <group position={[0, 1.4, FACADE_Z + 0.02]}>
        <mesh material={cadre}><boxGeometry args={[1.25, 2.2, 0.05]} /></mesh>
        <mesh position={[0, -0.04, 0.03]} material={std('#6A2E22')}><boxGeometry args={[1.0, 2.05, 0.04]} /></mesh>
        <mesh position={[0.36, 0, 0.07]} material={std('#C8A048', 0.4, 0.7)}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
      </group>
      {/* enseigne au-dessus du porche */}
      <mesh position={[0, 3.55, PORCHE_AV + 0.02]}><planeGeometry args={[2.6, 0.65]} /><meshStandardMaterial map={ens} roughness={0.8} /></mesh>
      {/* porche : plancher, marches, poteaux, toit */}
      <mesh position={[0, PORCHE_Y / 2, (FACADE_Z + PORCHE_AV) / 2]} material={planches} castShadow receiveShadow><boxGeometry args={[9, PORCHE_Y, PORCHE_AV - FACADE_Z]} /></mesh>
      {[0, 1].map((i) => <mesh key={i} position={[0, PORCHE_Y * (1 - (i + 1) / 3) / 1 + 0.06, PORCHE_AV + 0.18 + i * 0.3]} material={planches} castShadow receiveShadow><boxGeometry args={[1.8, 0.12 + PORCHE_Y * (1 - (i + 1) / 3), 0.3]} /></mesh>)}
      {[-4.3, -1.6, 1.6, 4.3].map((x) => <mesh key={x} position={[x, 1.75, PORCHE_AV - 0.1]} material={cadre} castShadow><boxGeometry args={[0.14, 2.8, 0.14]} /></mesh>)}
      <mesh position={[0, 3.18, (FACADE_Z + PORCHE_AV) / 2 - 0.1]} rotation={[0.18, 0, 0]} material={std('#6A4A3A')} castShadow><boxGeometry args={[9.4, 0.1, PORCHE_AV - FACADE_Z + 0.5]} /></mesh>
      {/* rambarde */}
      {[-1, 1].map((k) => <mesh key={k} position={[k * 3.0, PORCHE_Y + 0.5, PORCHE_AV - 0.1]} material={cadre}><boxGeometry args={[2.7, 0.06, 0.06]} /></mesh>)}
      {[-4.0, -3.4, -2.8, -2.2, 2.2, 2.8, 3.4, 4.0].map((x) => <mesh key={x} position={[x, PORCHE_Y + 0.25, PORCHE_AV - 0.1]} material={cadre}><boxGeometry args={[0.04, 0.5, 0.04]} /></mesh>)}
      {/* arbres de la rue et maisons voisines */}
      {[[-12, -4], [12, -3.5], [-18, 2]].map(([x, z], i) => <Feuillu key={i} at={[x, 0, z]} s={1.6} c={['#D8742A', '#E8A830', '#C8402A'][i]} />)}
      {[-14, 14].map((x) => <mesh key={x} position={[x * 1.15, 2.6, FACADE_Z - 4]} material={std(x < 0 ? '#C8A07A' : '#E8E0D0')} castShadow><boxGeometry args={[7, 5.2, 6]} /></mesh>)}
      <Montagnes z={-200} spread={600} seed={8} />
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- CHILI (Valparaíso – Santiago, années 1850)
export const Chili: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const sol = useMemo(() => new THREE.MeshStandardMaterial({ map: solTex('gage-chili', '#C8A270', 'rgba(170,130,80,0.5)', 'rgba(110,80,50,0.4)'), roughness: 1 }), []);
  const route = useMemo(() => new THREE.MeshStandardMaterial({ map: solTex('gage-route', '#B08A5E', 'rgba(140,100,60,0.5)', 'rgba(90,60,40,0.5)'), roughness: 1 }), []);
  const deco = useMemo(() => {
    const r = rand(41);
    return Array.from({ length: 70 }, () => ({ x: (r() - 0.5) * 160, z: r() < 0.6 ? -9 - r() * 50 : 11 + r() * 30, s: 0.4 + r() * 0.9, k: r() }));
  }, []);
  const collines = useMemo(() => {
    const r = rand(77);
    return Array.from({ length: 12 }, (_, i) => ({ x: -150 + i * 26 + r() * 10, z: -60 - r() * 30, h: 10 + r() * 14, w: 22 + r() * 16 }));
  }, []);
  return (
    <group>
      <Ciel top="#2F6CC4" mid="#8EC0EC" horizon="#F6E6C8" id="gage-chili" />
      <fog attach="fog" args={['#EEDCC0', 80, 420]} />
      <hemisphereLight args={['#FFF0D8', '#9A7A4A', 0.9]} />
      <directionalLight position={[8, 14, 7]} intensity={2.9} color="#FFF0D0" castShadow shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-camera-far={70} shadow-bias={-0.0004} />
      <Montagnes z={-300} spread={900} seed={12} n={12} />
      {collines.map((c, i) => <mesh key={i} position={[c.x, 0, c.z]} scale={[c.w, c.h, c.w * 0.6]} material={std('#A8865A', 1)}><sphereGeometry args={[1, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} material={sol} receiveShadow><planeGeometry args={[500, 300]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} material={route} receiveShadow><planeGeometry args={[500, 4.2]} /></mesh>
      {[-0.95, 0.95].map((z) => <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, z]} material={std('#8A6A44', 1)}><planeGeometry args={[500, 0.3]} /></mesh>)}
      {deco.map((d, i) => d.k < 0.18 ? <Peuplier key={i} at={[d.x, 0, d.z < 0 ? d.z - 6 : d.z + 6]} s={0.9 + d.s * 0.5} />
        : d.k < 0.6 ? <mesh key={i} position={[d.x, d.s * 0.35, d.z]} scale={[d.s, d.s * 0.7, d.s]} material={std('#6A7A3A', 1)} castShadow><icosahedronGeometry args={[0.7, 0]} /></mesh>
          : <Caillou key={i} at={[d.x, 0, d.z]} s={d.s * 0.8} c="#9A8A70" seed={i} />)}
      {children}
    </group>
  );
};
