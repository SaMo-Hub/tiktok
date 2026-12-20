// Décor conçu dans Roblox Studio (MCP) puis exporté en JSON par outils/recepteur.py :
// chaque pièce = type (B bloc, W coin, S boule, C cylindre), taille, CFrame (12 composantes), couleur, matière.
import React, {useMemo} from "react";
import * as THREE from "three";
import rue from "../public/rue.json";

type Piece = {k: string; s: number[]; cf: number[]; c: number[]; m: string; t: number; n: string};

/** Coin Roblox : base et face arrière (+Z) pleines, pente de l'arête haute arrière vers l'arête basse avant (−Z). */
const coin = (() => {
  const v = [
    [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5],
    [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5],
  ];
  const tri = [
    [0, 2, 1], [0, 3, 2], // dessous
    [3, 5, 2], [3, 4, 5], // arrière
    [0, 1, 5], [0, 5, 4], // pente
    [0, 4, 3], // côté gauche
    [1, 2, 5], // côté droit
  ];
  const pos: number[] = [];
  for (const t of tri) for (const i of t) pos.push(...v[i]);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
})();
const bloc = new THREE.BoxGeometry(1, 1, 1);
const boule = new THREE.SphereGeometry(0.5, 32, 20);
const cylindre = new THREE.CylinderGeometry(0.5, 0.5, 1, 32).rotateZ(Math.PI / 2); // axe X comme Roblox

const GEO: Record<string, THREE.BufferGeometry> = {B: bloc, W: coin, S: boule, C: cylindre};
const RUGOSITE: Record<string, number> = {SmoothPlastic: 0.45, Plastic: 0.6, Glass: 0.1, Neon: 1, Metal: 0.35, Wood: 0.8, WoodPlanks: 0.8, Grass: 0.95, Concrete: 0.9, Brick: 0.9, Slate: 0.85, Fabric: 0.95};

const matieres = new Map<string, THREE.MeshStandardMaterial>();
const matiere = (p: Piece) => {
  const cle = `${p.c.join(",")}|${p.m}|${p.t}|${p.k}`;
  let m = matieres.get(cle);
  if (!m) {
    const couleur = new THREE.Color().setRGB(p.c[0] / 255, p.c[1] / 255, p.c[2] / 255, THREE.SRGBColorSpace);
    m = new THREE.MeshStandardMaterial({
      color: couleur,
      roughness: RUGOSITE[p.m] ?? 0.6,
      metalness: p.m === "Metal" ? 0.3 : 0,
      transparent: p.m === "Glass" || p.t > 0,
      opacity: p.m === "Glass" ? Math.min(1 - p.t, 0.55) : 1 - p.t,
      emissive: p.m === "Neon" ? couleur : new THREE.Color(0),
      side: p.k === "W" ? THREE.DoubleSide : THREE.FrontSide,
    });
    matieres.set(cle, m);
  }
  return m;
};

export const Rue: React.FC = () => {
  const pieces = useMemo(() => (rue as {parts: Piece[]}).parts.map((p, i) => {
    const [x, y, z, r00, r01, r02, r10, r11, r12, r20, r21, r22] = p.cf;
    const m = new THREE.Matrix4().set(r00, r01, r02, x, r10, r11, r12, y, r20, r21, r22, z, 0, 0, 0, 1);
    const position = new THREE.Vector3(), quaternion = new THREE.Quaternion();
    m.decompose(position, quaternion, new THREE.Vector3());
    return {i, p, position, quaternion};
  }), []);
  return (
    <group>
      {pieces.map(({i, p, position, quaternion}) => (
        <mesh key={i} geometry={GEO[p.k]} material={matiere(p)} position={position} quaternion={quaternion}
          scale={p.s as [number, number, number]} castShadow={p.t === 0} receiveShadow />
      ))}
    </group>
  );
};
