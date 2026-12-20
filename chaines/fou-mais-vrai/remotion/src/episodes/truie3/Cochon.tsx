import React, { useMemo } from 'react';
import * as THREE from 'three';
import { cone, ellipsoid, sculptGeometry, smin, sphere, unite } from '../../three/sculpt';
import type { V3 } from '../../three/acting';
import { canvasTex } from '../hasard3/Decors';

// La truie de Falaise (et les porcelets), sculptée en volume comme le cheval de l'épisode 3 :
// corps et tête par champ de distance, pattes, queue en tire-bouchon, yeux et sourcils à part
// pour le jeu. Repère local : origine au sol sous le ventre, groin vers +z, 1,15 m de long,
// dos à 0,8 m. `s` met à l'échelle (porcelets : 0,5).
// Tenue de la légende (Langevin, 1826) : veste, haut-de-chausses, chausses aux pattes arrière,
// gants blancs aux pattes avant, masque humain à la place du groin. Jamais dans les plans « vrais ».

export type PigExpr = 'neutre' | 'innocent' | 'mechant' | 'peur' | 'triste' | 'content';
export type Tenue = { veste?: boolean; culotte?: boolean; gants?: boolean; masque?: boolean };

const pigSDF = (x: number, y: number, z: number) => {
  const ax = Math.abs(x);
  const body = ellipsoid(x, y, z, [0, 0.5, -0.02], [0.33, 0.31, 0.5]);
  const belly = ellipsoid(x, y, z, [0, 0.4, 0.02], [0.3, 0.24, 0.42]);
  const nape = ellipsoid(x, y, z, [0, 0.56, 0.32], [0.29, 0.28, 0.26]);
  const head = sphere(x, y, z, [0, 0.6, 0.5], 0.25);
  const jowl = ellipsoid(ax, y, z, [0.1, 0.48, 0.55], [0.13, 0.12, 0.14]);
  const snout = cone(x, y, z, [0, 0.55, 0.62], [0, 0.53, 0.78], 0.115, 0.125);
  const ears = cone(ax, y, z, [0.14, 0.8, 0.46], [0.25, 0.9, 0.6], 0.075, 0.015);
  let d = unite(0.18, body, belly, nape);
  d = unite(0.1, d, head, jowl);
  d = smin(d, snout, 0.06);
  d = smin(d, ears, 0.03);
  return d;
};
// Veste : la partie avant du corps, un peu plus grosse que lui
const vesteSDF = (x: number, y: number, z: number) => {
  const shell = ellipsoid(x, y, z, [0, 0.5, -0.02], [0.355, 0.335, 0.52]);
  return Math.max(shell, Math.abs(z - 0.13) - 0.25, 0.2 - y);
};
const culotteSDF = (x: number, y: number, z: number) => {
  const shell = ellipsoid(x, y, z, [0, 0.5, -0.02], [0.35, 0.33, 0.515]);
  return Math.max(shell, z + 0.1);
};

const PINK = new THREE.MeshStandardMaterial({ color: '#F2A7A8', roughness: 0.55 });
const PINK_D = new THREE.MeshStandardMaterial({ color: '#D9787E', roughness: 0.6 });
const HOOF = new THREE.MeshStandardMaterial({ color: '#4A3030', roughness: 0.7 });
const WHITE = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.35 });
const INK = new THREE.MeshStandardMaterial({ color: '#141018', roughness: 0.3 });
const GLOVE = new THREE.MeshStandardMaterial({ color: '#F7F4EC', roughness: 0.6 });
const VESTE = new THREE.MeshStandardMaterial({ color: '#2E4A8A', roughness: 0.75 });
const CULOTTE = new THREE.MeshStandardMaterial({ color: '#8A2A22', roughness: 0.8 });
const CHAUSSE = new THREE.MeshStandardMaterial({ color: '#E8D8A8', roughness: 0.8 });
const GOLD = new THREE.MeshStandardMaterial({ color: '#E0B040', metalness: 0.6, roughness: 0.35 });

// Masque de « figure humaine » peint (la légende)
const masqueTex = () => canvasTex('truie-masque', 256, 256, (g) => {
  g.fillStyle = '#EED2B0'; g.beginPath(); g.ellipse(128, 128, 112, 124, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#2a1a12'; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#2a1a12';
  g.beginPath(); g.ellipse(84, 104, 16, 10, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(172, 104, 16, 10, 0, 0, Math.PI * 2); g.fill();
  g.lineWidth = 6; g.beginPath(); g.moveTo(60, 76); g.lineTo(108, 82); g.moveTo(196, 76); g.lineTo(148, 82); g.stroke();
  g.beginPath(); g.moveTo(128, 112); g.lineTo(118, 152); g.lineTo(136, 152); g.stroke();
  // moustache et bouche raide
  g.fillStyle = '#4a2a18';
  g.beginPath(); g.moveTo(80, 182); g.quadraticCurveTo(128, 160, 176, 182); g.quadraticCurveTo(128, 176, 80, 182); g.fill();
  g.lineWidth = 7; g.beginPath(); g.moveTo(96, 202); g.lineTo(160, 202); g.stroke();
  g.fillStyle = 'rgba(220,120,110,0.45)';
  g.beginPath(); g.arc(64, 150, 18, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(192, 150, 18, 0, Math.PI * 2); g.fill();
});

// Patte : cuisse et canon d'un bloc, `swing` en radians (marche)
const Patte: React.FC<{ x: number; z: number; swing: number; front: boolean; t: Tenue }> = ({ x, z, swing, front, t }) => {
  const glove = front && t.gants;
  const chausse = !front && t.culotte;
  return (
    <group position={[x, 0.3, z]} rotation={[swing, 0, 0]}>
      <mesh position={[0, -0.12, 0]} material={chausse ? CHAUSSE : PINK} castShadow><capsuleGeometry args={[0.075, 0.2, 4, 10]} /></mesh>
      {glove ? (
        <group>
          <mesh position={[0, -0.25, 0.015]} material={GLOVE} castShadow><sphereGeometry args={[0.1, 14, 10]} /></mesh>
          <mesh position={[0, -0.16, 0.0]} material={GLOVE}><cylinderGeometry args={[0.1, 0.085, 0.08, 14]} /></mesh>
        </group>
      ) : (
        <mesh position={[0, -0.27, 0.01]} material={HOOF} castShadow><cylinderGeometry args={[0.062, 0.078, 0.07, 10]} /></mesh>
      )}
    </group>
  );
};

// Queue en tire-bouchon
const Queue: React.FC<{ wag: number }> = ({ wag }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const a = t * Math.PI * 4.2;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.045 * (1 - t * 0.4), 0.06 * t + Math.sin(a) * 0.045, -0.1 * t));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.014, 6, false);
  }, []);
  return <mesh geometry={geo} material={PINK} position={[0, 0.58, -0.5]} rotation={[0.3, wag, 0]} />;
};

// Sourcils (angle en radians : positif = froncé vers le centre) et paupières
const BROWS: Record<PigExpr, { a: number; y: number; lid: number; pupil: number; mouth: number }> = {
  neutre: { a: 0, y: 0, lid: 0.15, pupil: 1, mouth: 0.3 },
  innocent: { a: -0.45, y: 0.02, lid: 0, pupil: 1.35, mouth: 0.5 },
  mechant: { a: 0.55, y: -0.015, lid: 0.45, pupil: 0.8, mouth: 0.6 },
  peur: { a: -0.35, y: 0.035, lid: 0, pupil: 0.55, mouth: -0.6 },
  triste: { a: -0.55, y: 0.01, lid: 0.35, pupil: 1, mouth: -0.5 },
  content: { a: -0.1, y: 0.02, lid: 0.25, pupil: 1.1, mouth: 0.9 },
};

export const Truie: React.FC<{
  at: V3; ry?: number; s?: number; f?: number; walk?: boolean; expr?: PigExpr; tenue?: Tenue; look?: { x: number; y: number };
  talk?: boolean; seed?: number; lean?: number; color?: 'rose' | 'tache';
}> = ({ at, ry = 0, s = 1, f = 0, walk = false, expr = 'neutre', tenue = {}, look = { x: 0, y: 0 }, talk = false, seed = 0, lean = 0 }) => {
  const body = useMemo(() => sculptGeometry('truie', pigSDF, 0.8, [0, 0.5, 0.12], 96), []);
  const veste = useMemo(() => sculptGeometry('truie-veste', vesteSDF, 0.62, [0, 0.5, 0.05], 72), []);
  const culotte = useMemo(() => sculptGeometry('truie-culotte', culotteSDF, 0.62, [0, 0.5, -0.1], 72), []);
  const ph = ((f + seed * 9) / 30) * Math.PI * 2 * 2.2;
  const sw = walk ? 0.45 : 0;
  const breath = Math.sin((f + seed * 13) / 14) * 0.006;
  const bob = walk ? Math.abs(Math.sin(ph)) * 0.025 : 0;
  const e = BROWS[expr];
  const blink = (f + seed * 41) % 103 < 3;
  const lid = blink ? 1 : e.lid;
  const wag = Math.sin(f / 4 + seed) * 0.4;
  const mouthOpen = talk && Math.floor((f + seed) / 4) % 2 === 0;
  const lx = Math.max(-1, Math.min(1, look.x / 10)) * 0.022;
  const ly = Math.max(-1, Math.min(1, look.y / 10)) * 0.02;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <group position={[0, bob + breath, 0]} rotation={[0, 0, (lean * Math.PI) / 180]}>
        <mesh geometry={body} material={PINK} castShadow receiveShadow />
        {tenue.veste && (
          <group>
            <mesh geometry={veste} material={VESTE} castShadow />
            {[0.66, 0.52, 0.38].map((y) => <mesh key={y} position={[0, y, 0.37 - (0.66 - y) * 0.25]} material={GOLD}><sphereGeometry args={[0.025, 10, 8]} /></mesh>)}
          </group>
        )}
        {tenue.culotte && <mesh geometry={culotte} material={CULOTTE} castShadow />}
        {/* groin : disque et narines */}
        {!tenue.masque && (
          <group position={[0, 0.53, 0.905]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={PINK_D}><cylinderGeometry args={[0.118, 0.118, 0.02, 24]} /></mesh>
            {[-1, 1].map((k) => <mesh key={k} position={[k * 0.043, 0, 0.011]} scale={[0.7, 1, 0.3]} material={INK}><sphereGeometry args={[0.027, 10, 8]} /></mesh>)}
          </group>
        )}
        {tenue.masque && (
          <mesh position={[0, 0.6, 0.93]}>
            <circleGeometry args={[0.24, 32]} />
            <meshStandardMaterial map={masqueTex()} roughness={0.7} transparent alphaTest={0.5} />
          </mesh>
        )}
        {/* bouche : arc sous le groin (sourire > 0, moue < 0) */}
        {!tenue.masque && (
          <mesh position={[0, 0.42 + (e.mouth < 0 ? -0.01 : 0.02), 0.8]} rotation={[0.35, 0, e.mouth >= 0 ? Math.PI : 0]} material={INK}>
            <torusGeometry args={[0.07, mouthOpen ? 0.02 : 0.011, 6, 18, Math.PI * Math.min(1, 0.4 + Math.abs(e.mouth) * 0.5)]} />
          </mesh>
        )}
        {/* yeux */}
        {!tenue.masque && [-1, 1].map((k) => (
          <group key={k} position={[k * 0.105, 0.69, 0.69]} rotation={[0, k * 0.32, 0]}>
            <mesh material={WHITE} scale={[1, 1.15, 0.7]}><sphereGeometry args={[0.062, 16, 12]} /></mesh>
            <mesh position={[lx, ly, 0.043]} material={INK} scale={e.pupil}><sphereGeometry args={[0.028, 12, 10]} /></mesh>
            <mesh position={[lx + 0.009, ly + 0.012, 0.062]} material={WHITE} scale={e.pupil}><sphereGeometry args={[0.008, 8, 6]} /></mesh>
            {/* paupière qui descend */}
            {lid > 0.02 && (
              <mesh position={[0, 0.072 - lid * 0.07, 0.01]} scale={[1.05, Math.max(0.05, lid) * 0.55, 0.78]} material={PINK}><sphereGeometry args={[0.066, 16, 10]} /></mesh>
            )}
            {/* sourcil */}
            <mesh position={[0, 0.1 + e.y, 0.02]} rotation={[0, 0, k * e.a]} material={INK}><boxGeometry args={[0.1, 0.022, 0.02]} /></mesh>
          </group>
        ))}
        <Queue wag={wag} />
        <Patte x={0.17} z={0.26} swing={Math.sin(ph) * sw} front t={tenue} />
        <Patte x={-0.17} z={0.26} swing={Math.sin(ph + Math.PI) * sw} front t={tenue} />
        <Patte x={0.17} z={-0.3} swing={Math.sin(ph + Math.PI) * sw} front={false} t={tenue} />
        <Patte x={-0.17} z={-0.3} swing={Math.sin(ph) * sw} front={false} t={tenue} />
      </group>
      {/* ombre ronde */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <circleGeometry args={[0.45, 24]} />
        <meshBasicMaterial color="#000" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  );
};
