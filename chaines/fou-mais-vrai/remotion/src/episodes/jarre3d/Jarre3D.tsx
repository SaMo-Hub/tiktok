import React, { useMemo } from 'react';
import * as THREE from 'three';

// La jarre sismique en vraie 3D : fût en bronze (tour d'un profil), frises, huit dragons dorés
// tenant chacun une bille, huit crapauds au sol. Unités ≈ mètres, origine au sol sous la jarre.
// `drops[k]` (0 → 1) fait tomber la bille du dragon k dans la gueule de son crapaud.

export const BRONZE = new THREE.MeshStandardMaterial({ color: '#7a5a30', metalness: 0.85, roughness: 0.38 });
export const GOLD = new THREE.MeshStandardMaterial({ color: '#e0b04a', metalness: 1, roughness: 0.22 });
const DARK = new THREE.MeshStandardMaterial({ color: '#1a0f08', roughness: 0.9 });
const EYE = new THREE.MeshStandardMaterial({ color: '#f4eedd', roughness: 0.4 });
const AMBER = new THREE.MeshStandardMaterial({ color: '#ffcc3a', emissive: '#a05a00', emissiveIntensity: 0.6, roughness: 0.25 });
const PATINA = new THREE.MeshStandardMaterial({ color: '#4f8a78', metalness: 0.3, roughness: 0.7 });

const R_BODY = 0.78;
const H_DRAGON = 1.62; // hauteur de la mâchoire
const R_TOAD = 1.32;

// Profil du fût : socle, panse légèrement bombée, épaule, couvercle en dôme, bouton
const profile = (): THREE.Vector2[] => {
  const p: [number, number][] = [
    [0, 0], [0.7, 0], [0.72, 0.08], [0.8, 0.14], [0.86, 0.5], [0.88, 1.0], [0.86, 1.5], [0.8, 1.85], [0.74, 1.92],
    [0.72, 1.98], [0.66, 2.12], [0.52, 2.26], [0.32, 2.34], [0.16, 2.37], [0.12, 2.42], [0.15, 2.5], [0.1, 2.58], [0, 2.6],
  ];
  return p.map(([r, y]) => new THREE.Vector2(r, y));
};

const Band: React.FC<{ y: number; r: number; t?: number }> = ({ y, r, t = 0.03 }) => (
  <mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={GOLD}>
    <torusGeometry args={[r, t, 10, 96]} />
  </mesh>
);

// Dragon : corps en relief qui ondule sur la paroi au-dessus de la tête, tête qui sort vers
// l'avant et plonge vers le bas, gueule entrouverte qui tient la bille (repère : +z vers l'extérieur)
const HEAD_POS = new THREE.Vector3(0, 0, 0.05);
const HEAD_TILT = 0.55;
const HEAD_SCALE = 1.45;
const BALL_IN_HEAD = new THREE.Vector3(0, -0.075, 0.35);
// Position de la bille dans le repère du dragon (sert au calcul de sa chute)
export const BALL_LOCAL = BALL_IN_HEAD.clone().multiplyScalar(HEAD_SCALE).applyEuler(new THREE.Euler(HEAD_TILT, 0, 0)).add(HEAD_POS);

const hug = (x: number, y: number, lift = 0.03): THREE.Vector3 => new THREE.Vector3(x, y, lift - (x * x) / (2 * R_BODY));

const tube = (pts: THREE.Vector3[], r: number, seg = 48) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 12, false);

const Dragon: React.FC<{ drop: number }> = ({ drop }) => {
  const body = useMemo(() => tube([hug(0, 0.02), hug(0.09, 0.12), hug(0.03, 0.22), hug(-0.07, 0.3), hug(-0.03, 0.38, 0.02)], 0.042, 60), []);
  const spikes = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([hug(0, 0.02), hug(0.09, 0.12), hug(0.03, 0.22), hug(-0.07, 0.3), hug(-0.03, 0.38, 0.02)]);
    return Array.from({ length: 6 }, (_, i) => curve.getPoint(0.12 + i * 0.15));
  }, []);
  const open = drop > 0 ? 0.62 : 0.3;
  return (
    <group>
      {/* corps et crête dorsale */}
      <mesh geometry={body} material={GOLD} />
      {spikes.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z + 0.05]} rotation={[Math.PI / 2, 0, 0]} material={GOLD}>
          <coneGeometry args={[0.016, 0.05, 6]} />
        </mesh>
      ))}
      {/* patte griffue posée sur la paroi */}
      <group position={[0.12, 0.16, 0.0]} rotation={[0, 0, -0.6]}>
        <mesh material={GOLD}><capsuleGeometry args={[0.025, 0.12, 4, 10]} /></mesh>
        {[-0.03, 0, 0.03].map((x) => <mesh key={x} position={[x, -0.1, 0.02]} rotation={[0.3, 0, 0]} material={GOLD}><coneGeometry args={[0.012, 0.05, 6]} /></mesh>)}
      </group>
      <group position={HEAD_POS} rotation={[HEAD_TILT, 0, 0]} scale={HEAD_SCALE}>
        {/* crâne et arcades */}
        <mesh position={[0, 0.02, 0.06]} scale={[1, 0.85, 1.15]} material={GOLD}><sphereGeometry args={[0.11, 28, 20]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={`b${s}`}>
            {/* œil féroce sous une arcade fine en V */}
            <mesh position={[s * 0.058, 0.06, 0.15]} scale={[1.1, 0.9, 0.8]} material={AMBER}><sphereGeometry args={[0.032, 16, 12]} /></mesh>
            <mesh position={[s * 0.06, 0.06, 0.177]} scale={[0.3, 1, 0.4]} material={DARK}><sphereGeometry args={[0.02, 10, 8]} /></mesh>
            <mesh position={[s * 0.05, 0.1, 0.16]} rotation={[0, 0, s * 0.45]} material={GOLD}><capsuleGeometry args={[0.012, 0.07, 4, 8]} /></mesh>
            {/* cornes ramifiées vers l'arrière, bien visibles */}
            <group position={[s * 0.05, 0.11, 0.03]} rotation={[-2.0, 0, s * 0.45]}>
              <mesh position={[0, 0.14, 0]} material={GOLD}><cylinderGeometry args={[0.01, 0.026, 0.28, 8]} /></mesh>
              <mesh position={[s * 0.03, 0.18, 0]} rotation={[0, 0, s * -0.9]} material={GOLD}><cylinderGeometry args={[0.007, 0.014, 0.12, 6]} /></mesh>
              <mesh position={[s * -0.025, 0.1, 0]} rotation={[0, 0, s * 0.8]} material={GOLD}><cylinderGeometry args={[0.006, 0.012, 0.08, 6]} /></mesh>
            </group>
          </group>
        ))}
        {/* crinière en flammes derrière la tête */}
        {Array.from({ length: 9 }, (_, i) => {
          const a = -Math.PI * 0.85 + (i / 8) * Math.PI * 1.7;
          return (
            <mesh key={`m${i}`} position={[Math.sin(a) * 0.1, Math.cos(a) * 0.09 + 0.01, -0.02]} rotation={[-0.6, 0, -a]} material={GOLD}>
              <coneGeometry args={[0.03, 0.12, 6]} />
            </mesh>
          );
        })}
        {/* mâchoire supérieure, museau, naseaux, crocs */}
        <mesh position={[0, -0.01, 0.26]} scale={[0.95, 0.55, 1.9]} material={GOLD}><sphereGeometry args={[0.075, 22, 14]} /></mesh>
        <mesh position={[0, 0.018, 0.39]} scale={[1.35, 0.85, 1]} material={GOLD}><sphereGeometry args={[0.045, 16, 12]} /></mesh>
        {[-1, 1].map((s) => <mesh key={`n${s}`} position={[s * 0.026, 0.03, 0.428]} material={DARK}><sphereGeometry args={[0.012, 8, 6]} /></mesh>)}
        {[-0.045, -0.02, 0.02, 0.045].map((x) => <mesh key={x} position={[x, -0.045, 0.33 + Math.abs(x) * 0.4]} rotation={[Math.PI, 0, 0]} material={EYE}><coneGeometry args={[0.008, 0.035, 6]} /></mesh>)}
        {/* mâchoire inférieure articulée */}
        <group position={[0, -0.05, 0.1]} rotation={[open, 0, 0]}>
          <mesh position={[0, -0.02, 0.15]} scale={[0.85, 0.38, 1.8]} material={GOLD}><sphereGeometry args={[0.062, 18, 12]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.03, 0.005, 0.23]} material={EYE}><coneGeometry args={[0.007, 0.03, 6]} /></mesh>)}
          <mesh position={[0, -0.05, 0.1]} rotation={[0.5, 0, 0]} material={GOLD}><coneGeometry args={[0.025, 0.1, 6]} /></mesh>
        </group>
      </group>
    </group>
  );
};

// Crapaud en bronze accroupi, face à la jarre, gueule béante tournée vers le ciel
const Toad: React.FC<{ ball: boolean }> = ({ ball }) => (
  <group scale={1.25}>
    {/* corps trapu */}
    <mesh position={[0, 0.13, -0.02]} scale={[1.25, 0.72, 1.1]} material={BRONZE}><sphereGeometry args={[0.2, 28, 20]} /></mesh>
    {/* cuisses arrière */}
    {[-1, 1].map((s) => <mesh key={`c${s}`} position={[s * 0.2, 0.08, -0.09]} scale={[0.7, 0.6, 1.1]} material={BRONZE}><sphereGeometry args={[0.12, 16, 12]} /></mesh>)}
    {/* pattes avant */}
    {[-1, 1].map((s) => (
      <group key={`p${s}`} position={[s * 0.12, 0.08, 0.13]} rotation={[0.35, 0, s * -0.25]}>
        <mesh material={BRONZE}><capsuleGeometry args={[0.03, 0.1, 4, 10]} /></mesh>
        <mesh position={[0, -0.075, 0.03]} scale={[1.4, 0.4, 1.2]} material={BRONZE}><sphereGeometry args={[0.04, 12, 8]} /></mesh>
      </group>
    ))}
    {/* tête relevée vers le ciel */}
    <mesh position={[0, 0.27, 0.08]} rotation={[-0.75, 0, 0]} scale={[1.2, 0.75, 1]} material={BRONZE}><sphereGeometry args={[0.15, 24, 18]} /></mesh>
    {/* gueule grande ouverte (cavité sombre cerclée d'une lèvre épaisse) */}
    <group position={[0, 0.355, 0.135]} rotation={[-0.75, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 1, 1]} material={DARK}><circleGeometry args={[0.095, 32]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.25, 1, 1]} material={BRONZE}><torusGeometry args={[0.095, 0.022, 10, 40]} /></mesh>
      {ball && <mesh position={[0, 0.03, 0]} material={GOLD}><sphereGeometry args={[0.055, 20, 16]} /></mesh>}
    </group>
    {/* gros yeux globuleux sur le dessus */}
    {[-1, 1].map((s) => (
      <group key={`y${s}`} position={[s * 0.115, 0.39, -0.01]}>
        <mesh material={BRONZE}><sphereGeometry args={[0.055, 16, 12]} /></mesh>
        <mesh position={[s * 0.005, 0.012, 0.042]} material={EYE}><sphereGeometry args={[0.03, 12, 10]} /></mesh>
        <mesh position={[s * 0.006, 0.014, 0.068]} material={DARK}><sphereGeometry args={[0.015, 10, 8]} /></mesh>
      </group>
    ))}
    {/* pustules et patine vert-de-gris */}
    {[[-0.12, 0.2, 0.1], [0.14, 0.17, 0.06], [0.03, 0.22, -0.12], [-0.06, 0.12, 0.18], [0.18, 0.1, -0.05]].map(([x, y, z], i) => (
      <mesh key={i} position={[x, y, z]} material={i % 2 ? PATINA : BRONZE}><sphereGeometry args={[0.022, 8, 6]} /></mesh>
    ))}
  </group>
);

export const Jarre3D: React.FC<{ drops?: number[]; turn?: number }> = ({ drops = [], turn = 0 }) => {
  const lathe = useMemo(() => new THREE.LatheGeometry(profile(), 96), []);
  return (
    <group rotation={[0, turn, 0]}>
      <mesh geometry={lathe} material={BRONZE} castShadow receiveShadow />
      <Band y={0.14} r={0.8} t={0.035} />
      <Band y={0.5} r={0.86} />
      <Band y={1.3} r={0.875} />
      <Band y={1.86} r={0.8} t={0.035} />
      <Band y={2.1} r={0.67} />
      {/* rivets en relief entre les frises */}
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * 0.872, 1.0, Math.cos(a) * 0.872]} rotation={[0, a, 0]} scale={[1, 1, 0.45]} material={GOLD}>
            <sphereGeometry args={[0.022, 10, 8]} />
          </mesh>
        );
      })}
      {Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2;
        const drop = drops[k] ?? 0;
        // la bille : de la gueule du dragon jusqu'au crapaud
        const out = R_BODY + BALL_LOCAL.z;
        const jaw = new THREE.Vector3(Math.sin(a) * out, H_DRAGON - 0.06 + BALL_LOCAL.y, Math.cos(a) * out);
        // gueule du crapaud (crapaud mis à l'échelle 1,25, gueule en (0 ; 0,355 ; 0,135))
        const toad = new THREE.Vector3(Math.sin(a) * (R_TOAD + 0.17), 0.48, Math.cos(a) * (R_TOAD + 0.17));
        const ball = jaw.clone().lerp(toad, drop).setY(jaw.y + (toad.y - jaw.y) * drop * drop);
        return (
          <group key={k}>
            <group position={[Math.sin(a) * R_BODY, H_DRAGON - 0.06, Math.cos(a) * R_BODY]} rotation={[0, a, 0]}>
              <Dragon drop={drop} />
            </group>
            <group position={[Math.sin(a) * R_TOAD, 0, Math.cos(a) * R_TOAD]} rotation={[0, a, 0]}>
              <Toad ball={drop >= 1} />
            </group>
            {drop < 1 && (
              <mesh position={ball} material={GOLD}>
                <sphereGeometry args={[0.055, 24, 18]} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};
