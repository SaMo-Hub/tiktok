import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { V3 } from '../../three/acting';
import { rand } from '../../three/textures';
import { canvasTex } from '../hasard3/Decors';
import { Eclat } from '../miroir3/objets';

// Objets de l'épisode 27 (la guerre des émeus, 1932). Unités : mètres, y en haut.
// - Emeu : émeu cartoon en volume, pieds à `at`, tourné vers +z (ry pour l'orienter). ~1,75 m à la tête.
//   `t` : image (animation), `run` 0 → 1 : course (pattes, corps qui rebondit, cou penché en avant),
//   `peck` 0 → 1 : bec au sol, `flap` 0 → 1 : petites ailes qui battent, `yaw` : tête tournée (rad),
//   `regard` : 'neutre' | 'mechant' | 'surpris' | 'malin' (sourcils), `fall` 0 → 1 : bascule sur le flanc.
// - Troupeau : jusqu'à plusieurs milliers d'émeus simplifiés (instances), positions données par `pos(i)`.
// - Lewis : mitrailleuse Lewis (manchon de refroidissement, chargeur camembert sur le dessus, crosse), canon vers +z,
//   origine au milieu du manchon. `bipied` (au sol) ou `trepied` (hauteur). `flash` : flamme de bouche.
// - Camion : camion plateau des années 1930, avant vers +z, plateau de y = PLATEAU_Y, z ∈ [-2,6 ; -0,2].
// - Douilles, Lettre (demande des fermiers, tampon REFUSÉ), Bille.

const EMEU_PLUME = () => canvasTex('emeu-plume', 256, 256, (g) => {
  g.fillStyle = '#5E4A36'; g.fillRect(0, 0, 256, 256);
  const r = rand(7);
  for (let i = 0; i < 900; i++) {
    const x = r() * 256, y = r() * 256, l = 8 + r() * 18;
    g.strokeStyle = r() < 0.5 ? 'rgba(30,22,16,0.55)' : 'rgba(150,126,96,0.45)';
    g.lineWidth = 2 + r() * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y + l); g.stroke();
  }
});

const M = {
  corps: () => new THREE.MeshStandardMaterial({ map: EMEU_PLUME(), roughness: 1, flatShading: true }),
  peau: new THREE.MeshStandardMaterial({ color: '#7F93A8', roughness: 0.8 }),
  tete: new THREE.MeshStandardMaterial({ color: '#6E5E4E', roughness: 0.9, flatShading: true }),
  bec: new THREE.MeshStandardMaterial({ color: '#3A3030', roughness: 0.6 }),
  patte: new THREE.MeshStandardMaterial({ color: '#7A7468', roughness: 0.8 }),
  blanc: new THREE.MeshStandardMaterial({ color: '#FBF8F0', roughness: 0.4 }),
  noir: new THREE.MeshStandardMaterial({ color: '#141010', roughness: 0.3 }),
  sourcil: new THREE.MeshStandardMaterial({ color: '#2A1D17', roughness: 0.8 }),
};
let corpsMat: THREE.Material | null = null;
const corps = () => (corpsMat ??= M.corps());

const Patte: React.FC<{ x: number; a: number; knee: number }> = ({ x, a, knee }) => (
  <group position={[x, 0.86, 0]} rotation={[a, 0, 0]}>
    <mesh position={[0, 0.02, 0.02]} scale={[0.9, 1.3, 1]} material={corps()} castShadow><sphereGeometry args={[0.13, 8, 6]} /></mesh>
    <mesh position={[0, -0.22, 0.03]} rotation={[-0.15, 0, 0]} material={M.patte} castShadow><cylinderGeometry args={[0.035, 0.03, 0.42, 7]} /></mesh>
    <group position={[0, -0.43, 0.06]} rotation={[knee, 0, 0]}>
      <mesh position={[0, -0.2, 0]} material={M.patte} castShadow><cylinderGeometry args={[0.026, 0.024, 0.4, 7]} /></mesh>
      <group position={[0, -0.4, 0]} rotation={[-a - knee, 0, 0]}>
        {[-0.45, 0, 0.45].map((r) => (
          <mesh key={r} position={[Math.sin(r) * 0.07, -0.01, Math.cos(r) * 0.07]} rotation={[Math.PI / 2, 0, -r]} material={M.patte} castShadow><cylinderGeometry args={[0.016, 0.012, 0.15, 5]} /></mesh>
        ))}
      </group>
    </group>
  </group>
);

export type Regard = 'neutre' | 'mechant' | 'surpris' | 'malin';
export const Emeu: React.FC<{ at: V3; ry?: number; t?: number; run?: number; peck?: number; flap?: number; yaw?: number; regard?: Regard; fall?: number; s?: number; seed?: number }> = ({ at, ry = 0, t = 0, run = 0, peck = 0, flap = 0, yaw = 0, regard = 'neutre', fall = 0, s = 1, seed = 0 }) => {
  const ph = (t + seed * 7) / 3.2;
  const leg = Math.sin(ph) * 0.75 * run;
  const bob = Math.abs(Math.cos(ph)) * 0.06 * run + Math.sin((t + seed * 11) / 14) * 0.008;
  const lean = 0.25 * run;
  const neckA = -0.15 + lean * 0.6 + peck * 1.25 - Math.sin((t + seed * 5) / 10) * 0.04 * (1 - run);
  const wing = flap > 0 ? Math.sin((t + seed) * 1.6) * 0.8 * flap : 0;
  const brow = regard === 'mechant' ? 0.45 : regard === 'surpris' ? -0.3 : regard === 'malin' ? 0.2 : 0;
  const browY = regard === 'surpris' ? 0.065 : 0.05;
  const eyeR = regard === 'surpris' ? 0.05 : 0.042;
  return (
    <group position={at} rotation={[0, ry, 0]} scale={s}>
      <group rotation={[0, 0, fall * 1.45]} position={[fall * 0.45, 0, 0]}>
        <group position={[0, bob, 0]}>
          <Patte x={-0.11} a={leg} knee={-0.25 - Math.max(0, -Math.sin(ph)) * 0.5 * run} />
          <Patte x={0.11} a={-leg} knee={-0.25 - Math.max(0, Math.sin(ph)) * 0.5 * run} />
          <group position={[0, 1.02, -0.02]} rotation={[lean * 0.5, 0, 0]}>
            {/* corps : boule de plumes ébouriffées */}
            <mesh scale={[0.82, 0.78, 1.12]} material={corps()} castShadow><icosahedronGeometry args={[0.36, 1]} /></mesh>
            {[[-0.16, -0.1, -0.3], [0.14, -0.14, -0.32], [0, -0.18, -0.36], [-0.2, -0.2, -0.05], [0.2, -0.2, -0.05]].map((p, i) => (
              <mesh key={i} position={p as V3} rotation={[2.6, 0, (i - 2) * 0.3]} material={corps()} castShadow><coneGeometry args={[0.1, 0.32, 5]} /></mesh>
            ))}
            {[-1, 1].map((k) => (
              <group key={k} position={[0.27 * k, 0.04, 0.05]} rotation={[0, 0, k * (0.3 + wing)]}>
                <mesh position={[0.06 * k, -0.04, 0]} scale={[0.5, 0.35, 1]} material={corps()} castShadow><sphereGeometry args={[0.13, 7, 5]} /></mesh>
              </group>
            ))}
            {/* cou et tête */}
            <group position={[0, 0.16, 0.3]} rotation={[neckA, yaw * 0.3, 0]}>
              <mesh position={[0, 0.12, 0.02]} rotation={[0.25, 0, 0]} material={corps()} castShadow><cylinderGeometry args={[0.075, 0.12, 0.3, 7]} /></mesh>
              <mesh position={[0, 0.38, 0.07]} rotation={[0.12, 0, 0]} material={M.peau} castShadow><cylinderGeometry args={[0.052, 0.07, 0.36, 8]} /></mesh>
              <group position={[0, 0.6, 0.1]} rotation={[-neckA * 0.85, yaw * 0.7, 0]}>
                <mesh scale={[1, 0.92, 1.1]} material={M.tete} castShadow><icosahedronGeometry args={[0.11, 1]} /></mesh>
                <mesh position={[0, -0.02, 0.15]} rotation={[Math.PI / 2, 0, 0]} scale={[1.25, 1, 0.6]} material={M.bec} castShadow><coneGeometry args={[0.04, 0.12, 6]} /></mesh>
                {[-1, 1].map((k) => (
                  <group key={k} position={[0.062 * k, 0.025, 0.065]}>
                    <mesh material={M.blanc}><sphereGeometry args={[eyeR, 12, 10]} /></mesh>
                    <mesh position={[0.004 * k, 0, eyeR * 0.72]} material={M.noir}><sphereGeometry args={[eyeR * 0.5, 10, 8]} /></mesh>
                    <mesh position={[0, browY, 0.03]} rotation={[0, 0, -k * brow]} material={M.sourcil}><boxGeometry args={[0.075, 0.016, 0.02]} /></mesh>
                  </group>
                ))}
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

// ---- Troupeau instancié (émeus simplifiés, vus de loin)
export type EmeuPos = { p: V3; ry: number; run?: number; peck?: number; hide?: boolean };
export const Troupeau: React.FC<{ n: number; pos: (i: number) => EmeuPos; t: number; s?: number }> = ({ n, pos, t, s = 1 }) => {
  const parts = useMemo(() => {
    const mk = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
      const m = new THREE.InstancedMesh(geo, mat, n);
      m.castShadow = true; m.frustumCulled = false;
      return m;
    };
    return {
      corps: mk(new THREE.IcosahedronGeometry(0.36, 1).scale(0.82, 0.78, 1.12), corps()),
      cou: mk(new THREE.CylinderGeometry(0.055, 0.1, 0.62, 6).translate(0, 0.31, 0), M.peau),
      tete: mk(new THREE.IcosahedronGeometry(0.1, 0), M.tete),
      patte: mk(new THREE.CylinderGeometry(0.03, 0.025, 0.86, 5).translate(0, -0.43, 0), M.patte),
      patte2: mk(new THREE.CylinderGeometry(0.03, 0.025, 0.86, 5).translate(0, -0.43, 0), M.patte),
    };
  }, [n]);
  const o = new THREE.Object3D();
  const base = new THREE.Matrix4();
  const tmp = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const e = pos(i);
    const run = e.run ?? 0, peck = e.peck ?? 0;
    const ph = (t + i * 7.3) / 3.2;
    const bob = Math.abs(Math.cos(ph)) * 0.06 * run;
    o.position.set(e.p[0], e.p[1] + bob * s, e.p[2]);
    o.rotation.set(0, e.ry, 0);
    o.scale.setScalar(e.hide ? 0.0001 : s);
    o.updateMatrix();
    base.copy(o.matrix);
    const put = (m: THREE.InstancedMesh, x: number, y: number, z: number, rx = 0) => {
      o.position.set(x, y, z); o.rotation.set(rx, 0, 0); o.scale.setScalar(1); o.updateMatrix();
      tmp.multiplyMatrices(base, o.matrix);
      m.setMatrixAt(i, tmp);
    };
    put(parts.corps, 0, 1.02, -0.02);
    const na = -0.15 + 0.3 * run + peck * 1.3;
    put(parts.cou, 0, 1.12, 0.26, na);
    put(parts.tete, 0, 1.12 + Math.cos(na) * 0.66, 0.26 + Math.sin(na) * 0.66);
    const leg = Math.sin(ph) * 0.7 * run;
    put(parts.patte, -0.1, 0.86, 0, leg);
    put(parts.patte2, 0.1, 0.86, 0, -leg);
  }
  Object.values(parts).forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  return <group>{Object.values(parts).map((m, k) => <primitive key={k} object={m} />)}</group>;
};

// ---- Mitrailleuse Lewis
const ACIER = new THREE.MeshStandardMaterial({ color: '#2A2C2E', metalness: 0.6, roughness: 0.45 });
const ACIER2 = new THREE.MeshStandardMaterial({ color: '#45484A', metalness: 0.6, roughness: 0.4 });
const BOIS = new THREE.MeshStandardMaterial({ color: '#7A4A26', roughness: 0.6 });
const camembertTex = () => canvasTex('lewis-camembert', 256, 256, (g) => {
  g.fillStyle = '#34363a'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#1a1a1c'; g.lineWidth = 6;
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 40, 128 + Math.sin(a) * 40); g.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124); g.stroke(); }
  g.fillStyle = '#5a5c60'; g.beginPath(); g.arc(128, 128, 34, 0, 7); g.fill();
});
export const Lewis: React.FC<{ at: V3; ry?: number; rx?: number; s?: number; flash?: number; bipied?: boolean; trepied?: number; recul?: number }> = ({ at, ry = 0, rx = 0, s = 1, flash = 0, bipied = false, trepied = 0, recul = 0 }) => {
  const cam = useMemo(() => new THREE.MeshStandardMaterial({ map: camembertTex(), metalness: 0.5, roughness: 0.5 }), []);
  return (
    <group position={at} scale={s}>
      {trepied > 0 && [0, 2.1, 4.2].map((a) => (
        <mesh key={a} position={[Math.sin(a) * 0.22, -trepied / 2, Math.cos(a) * 0.22]} rotation={[Math.cos(a) * 0.45, 0, -Math.sin(a) * 0.45]} material={ACIER} castShadow><cylinderGeometry args={[0.02, 0.025, trepied * 1.08, 6]} /></mesh>
      ))}
      <group rotation={[rx, ry, 0]}>
        <group position={[0, 0, -recul]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.12]} material={ACIER} castShadow><cylinderGeometry args={[0.058, 0.062, 0.7, 14]} /></mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.5]} material={ACIER2} castShadow><cylinderGeometry args={[0.03, 0.05, 0.08, 10]} /></mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.58]} material={ACIER} castShadow><cylinderGeometry args={[0.012, 0.012, 0.12, 6]} /></mesh>
          <mesh position={[0, 0.0, -0.36]} material={ACIER2} castShadow><boxGeometry args={[0.08, 0.11, 0.32]} /></mesh>
          <mesh position={[0, 0.075, -0.32]} material={cam} castShadow><cylinderGeometry args={[0.15, 0.15, 0.05, 24]} /></mesh>
          <mesh position={[0, -0.1, -0.44]} rotation={[0.3, 0, 0]} material={BOIS} castShadow><boxGeometry args={[0.04, 0.12, 0.05]} /></mesh>
          <mesh position={[0, -0.05, -0.68]} rotation={[0.12, 0, 0]} material={BOIS} castShadow><boxGeometry args={[0.055, 0.1, 0.36]} /></mesh>
          {bipied && [-1, 1].map((k) => (
            <mesh key={k} position={[0.08 * k, -0.2, 0.36]} rotation={[0.2, 0, k * 0.35]} material={ACIER} castShadow><cylinderGeometry args={[0.012, 0.012, 0.42, 5]} /></mesh>
          ))}
          {flash > 0.02 && <Eclat at={[0, 0, 0.78]} s={0.7 * flash} k={flash} color="#ffcf6a" />}
          {flash > 0.02 && <pointLight position={[0, 0.1, 0.8]} intensity={4 * flash} distance={4} color="#ffb860" />}
        </group>
      </group>
    </group>
  );
};

// ---- Camion plateau des années 1930
export const PLATEAU_Y = 0.92;
const OLIVE = new THREE.MeshStandardMaterial({ color: '#4E5A3A', roughness: 0.7 });
const OLIVE2 = new THREE.MeshStandardMaterial({ color: '#3E4A2E', roughness: 0.7 });
const NOIR = new THREE.MeshStandardMaterial({ color: '#1E1E1E', roughness: 0.8 });
const VITRE = new THREE.MeshStandardMaterial({ color: '#2A3A4A', roughness: 0.15, metalness: 0.3 });
const PNEU = new THREE.MeshStandardMaterial({ color: '#1A1A1A', roughness: 0.9 });
const JANTE = new THREE.MeshStandardMaterial({ color: '#8A2A1E', roughness: 0.6 });
const Roue: React.FC<{ at: V3; rot: number }> = ({ at, rot }) => (
  <group position={at} rotation={[rot, 0, 0]}>
    <mesh rotation={[0, 0, Math.PI / 2]} material={PNEU} castShadow><cylinderGeometry args={[0.4, 0.4, 0.2, 18]} /></mesh>
    <mesh rotation={[0, 0, Math.PI / 2]} material={JANTE}><cylinderGeometry args={[0.2, 0.2, 0.22, 10]} /></mesh>
    <mesh material={JANTE}><boxGeometry args={[0.23, 0.36, 0.05]} /></mesh>
  </group>
);
export const Camion: React.FC<{ at: V3; ry?: number; dist?: number; secousse?: number; t?: number }> = ({ at, ry = 0, dist = 0, secousse = 0, t = 0 }) => {
  const rot = -dist / 0.4;
  const b = secousse * (Math.sin(t * 1.7) * 0.05 + Math.sin(t * 2.9 + 1) * 0.04);
  const roll = secousse * Math.sin(t * 1.3 + 2) * 0.05;
  const pitch = secousse * Math.sin(t * 2.2) * 0.035;
  return (
    <group position={at} rotation={[0, ry, 0]}>
      {[-0.82, 0.82].flatMap((x) => [1.55, -1.75].map((z) => <Roue key={`${x}${z}`} at={[x, 0.4, z]} rot={rot} />))}
      <group position={[0, b, 0]} rotation={[pitch, 0, roll]}>
        <mesh position={[0, 0.62, -0.1]} material={NOIR} castShadow><boxGeometry args={[0.9, 0.14, 4.6]} /></mesh>
        {/* capot et calandre */}
        <mesh position={[0, 1.0, 1.55]} material={OLIVE} castShadow><boxGeometry args={[0.92, 0.6, 1.1]} /></mesh>
        <mesh position={[0, 1.0, 2.11]} material={NOIR}><boxGeometry args={[0.8, 0.56, 0.04]} /></mesh>
        {[-0.3, 0.3].map((x) => <mesh key={x} position={[x * 1.6, 1.08, 2.12]} rotation={[Math.PI / 2, 0, 0]} material={ACIER2}><cylinderGeometry args={[0.09, 0.09, 0.08, 12]} /></mesh>)}
        {/* ailes */}
        {[-0.78, 0.78].flatMap((x) => [1.55, -1.75].map((z) => (
          <mesh key={`a${x}${z}`} position={[x, 0.62, z]} rotation={[0, 0, Math.PI / 2]} material={OLIVE2} castShadow><cylinderGeometry args={[0.5, 0.5, 0.3, 16, 1, false, 0, Math.PI]} /></mesh>
        )))}
        {/* cabine */}
        <mesh position={[0, 1.35, 0.4]} material={OLIVE} castShadow><boxGeometry args={[1.5, 1.3, 1.0]} /></mesh>
        <mesh position={[0, 2.03, 0.4]} material={OLIVE2} castShadow><boxGeometry args={[1.56, 0.07, 1.1]} /></mesh>
        <mesh position={[0, 1.68, 0.905]} material={VITRE}><planeGeometry args={[1.3, 0.45]} /></mesh>
        {[-1, 1].map((k) => <mesh key={k} position={[0.752 * k, 1.68, 0.45]} rotation={[0, (k * Math.PI) / 2, 0]} material={VITRE}><planeGeometry args={[0.6, 0.42]} /></mesh>)}
        {/* plateau à ridelles */}
        <mesh position={[0, PLATEAU_Y - 0.04, -1.4]} material={BOIS} castShadow receiveShadow><boxGeometry args={[1.9, 0.08, 2.4]} /></mesh>
        {[-0.93, 0.93].map((x) => <mesh key={x} position={[x, PLATEAU_Y + 0.17, -1.4]} material={OLIVE2} castShadow><boxGeometry args={[0.05, 0.34, 2.4]} /></mesh>)}
        <mesh position={[0, PLATEAU_Y + 0.17, -2.58]} material={OLIVE2} castShadow><boxGeometry args={[1.9, 0.34, 0.05]} /></mesh>
      </group>
    </group>
  );
};

// ---- Douilles de cartouches (tas)
export const Douilles: React.FC<{ at: V3; n?: number; r?: number; seed?: number; h?: number }> = ({ at, n = 120, r = 0.6, seed = 3, h = 0.35 }) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.014, 0.075, 7), new THREE.MeshStandardMaterial({ color: '#C89A3A', metalness: 0.8, roughness: 0.3 }), n);
    const rr = rand(seed);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * r;
      o.position.set(Math.cos(a) * d, Math.max(0.01, h * (1 - d / r) * rr()), Math.sin(a) * d);
      o.rotation.set(rr() * 3, rr() * 3, rr() * 3);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.castShadow = true;
    return m;
  }, [n, r, seed, h]);
  return <primitive object={mesh} position={at} />;
};

// ---- Lettre des fermiers : en-tête, année, tampon REFUSÉ qui tombe (`refuse` 0 → 1)
export const Lettre: React.FC<{ at: V3; rot?: V3; s?: number; annee: string; refuse?: number }> = ({ at, rot = [0, 0, 0], s = 1, annee, refuse = 0 }) => {
  const tex = useMemo(() => canvasTex(`lettre-emeus-${annee}`, 512, 680, (g) => {
    g.fillStyle = '#F2EBD8'; g.fillRect(0, 0, 512, 680);
    g.fillStyle = '#2A1D17'; g.textAlign = 'center';
    g.font = '900 52px sans-serif'; g.fillText('AU MINISTRE', 256, 90);
    g.font = '900 120px sans-serif'; g.fillText(annee, 256, 230);
    g.font = '700 40px sans-serif'; g.fillText('ENVOYEZ', 256, 320); g.fillText("L'ARMÉE !", 256, 370);
    const r = rand(Number(annee));
    g.fillStyle = 'rgba(42,29,23,0.5)';
    for (let y = 420; y < 640; y += 30) g.fillRect(50, y, 412 * (0.6 + r() * 0.4), 9);
  }), [annee]);
  const stamp = useMemo(() => canvasTex('tampon-refuse', 512, 200, (g) => {
    g.clearRect(0, 0, 512, 200);
    g.strokeStyle = '#B0322A'; g.lineWidth = 16; g.strokeRect(12, 12, 488, 176);
    g.fillStyle = '#B0322A'; g.textAlign = 'center'; g.font = '900 120px sans-serif'; g.fillText('REFUSÉ', 256, 146);
  }), []);
  const k = Math.max(0, Math.min(1, refuse));
  return (
    <group position={at} rotation={rot} scale={s}>
      <mesh castShadow><planeGeometry args={[0.6, 0.8]} /><meshStandardMaterial map={tex} roughness={0.85} side={THREE.DoubleSide} /></mesh>
      {k > 0 && (
        <mesh position={[0, -0.05, 0.005 + (1 - k) * 0.3]} rotation={[0, 0, 0.25]} scale={1 + (1 - k) * 0.6}>
          <planeGeometry args={[0.56, 0.22]} /><meshBasicMaterial map={stamp} transparent opacity={k} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

// ---- Bille de verre
const BILLES = ['#D8402E', '#2E7AD8', '#2EB85A', '#E8C02E', '#9A4AD8', '#E87A2E'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.08, metalness: 0.1, emissive: c, emissiveIntensity: 0.12 }));
export const Bille: React.FC<{ at: V3; i: number; r?: number }> = ({ at, i, r = 0.06 }) => (
  <mesh position={at} material={BILLES[i % BILLES.length]} castShadow><sphereGeometry args={[r, 16, 12]} /></mesh>
);
