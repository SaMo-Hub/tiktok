// Personnage cubique maison (proportions façon Roblox R6, mais modèle, visage et coiffures à nous).
// Unité : le stud de Roblox (le décor exporté de Studio est dans la même unité). Pieds en y = 0, regard vers +Z.
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Expression = "neutre" | "sourire" | "rire" | "surpris" | "triste" | "colere" | "gene";

export type CuboProps = {
  pos: [number, number, number];
  lacet?: number; // rotation autour de Y, en degrés
  peau: string;
  haut: string;
  bas: string;
  cheveux?: string;
  coiffure?: "courte" | "longue" | "aucune";
  expression?: Expression;
  /** 0 = bras le long du corps, 1 = bras droit levé (salut) */
  salut?: number;
  /** balancement du salut, en radians */
  balance?: number;
};

const tete = new RoundedBoxGeometry(1.3, 1.25, 1.25, 4, 0.28);
const membre = new RoundedBoxGeometry(1, 2, 1, 2, 0.06);
const torse = new RoundedBoxGeometry(2, 2, 1, 2, 0.06);

/** Visage peint sur une toile : yeux ovales noirs, sourcils, bouche, selon l'expression. */
const visages = new Map<string, THREE.CanvasTexture>();
const visage = (e: Expression) => {
  let t = visages.get(e);
  if (t) return t;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1b1b1f";
  g.strokeStyle = "#1b1b1f";
  g.lineCap = "round";
  const oeil = (x: number, h = 40) => {
    g.beginPath();
    g.ellipse(x, 112, 15, h / 2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(x + 5, 104, 5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1b1b1f";
  };
  const sourcil = (x: number, angle: number) => {
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(x - 18, 72 + angle);
    g.lineTo(x + 18, 72 - angle);
    g.stroke();
  };
  g.lineWidth = 10;
  if (e === "surpris") {
    oeil(88, 52); oeil(168, 52);
    sourcil(88, 0); sourcil(168, 0);
    g.beginPath(); g.ellipse(128, 180, 16, 22, 0, 0, Math.PI * 2); g.fill();
  } else if (e === "triste") {
    oeil(88); oeil(168);
    sourcil(88, -8); sourcil(168, 8);
    g.beginPath(); g.arc(128, 200, 34, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    g.fillStyle = "#6fc3ff"; g.beginPath(); g.ellipse(82, 150, 8, 14, 0, 0, Math.PI * 2); g.fill();
  } else if (e === "colere") {
    oeil(88, 34); oeil(168, 34);
    sourcil(88, 10); sourcil(168, -10);
    g.beginPath(); g.moveTo(98, 186); g.lineTo(158, 186); g.stroke();
  } else if (e === "gene") {
    oeil(88, 30); oeil(168, 30);
    g.fillStyle = "rgba(255,90,90,0.55)";
    g.beginPath(); g.ellipse(70, 158, 22, 12, 0, 0, Math.PI * 2); g.ellipse(186, 158, 22, 12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#1b1b1f";
    g.beginPath(); g.moveTo(104, 182); g.quadraticCurveTo(116, 172, 128, 182); g.quadraticCurveTo(140, 192, 152, 182); g.stroke();
  } else if (e === "rire") {
    g.lineWidth = 9;
    g.beginPath(); g.arc(88, 118, 16, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.arc(168, 118, 16, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.beginPath(); g.moveTo(84, 156); g.quadraticCurveTo(128, 236, 172, 156); g.closePath(); g.fill();
  } else {
    oeil(88); oeil(168);
    g.beginPath();
    if (e === "sourire") g.arc(128, 150, 40, Math.PI * 0.18, Math.PI * 0.82);
    else { g.moveTo(108, 184); g.lineTo(148, 184); }
    g.stroke();
  }
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  visages.set(e, t);
  return t;
};

const mat = (couleur: string, rugosite = 0.55) => new THREE.MeshStandardMaterial({color: couleur, roughness: rugosite});

export const Cubo: React.FC<CuboProps> = ({pos, lacet = 0, peau, haut, bas, cheveux = "#5a3a22", coiffure = "courte", expression = "neutre", salut = 0, balance = 0}) => {
  const m = useMemo(() => ({peau: mat(peau, 0.5), haut: mat(haut), bas: mat(bas), cheveux: mat(cheveux, 0.7)}), [peau, haut, bas, cheveux]);
  const visageMat = useMemo(() => new THREE.MeshBasicMaterial({map: visage(expression), transparent: true, depthWrite: false}), [expression]);
  const levee = salut * (Math.PI * 0.85) + balance;
  return (
    <group position={pos} rotation={[0, THREE.MathUtils.degToRad(lacet), 0]}>
      {/* jambes */}
      <mesh geometry={membre} material={m.bas} position={[-0.5, 1, 0]} castShadow receiveShadow />
      <mesh geometry={membre} material={m.bas} position={[0.5, 1, 0]} castShadow receiveShadow />
      {/* torse */}
      <mesh geometry={torse} material={m.haut} position={[0, 3, 0]} castShadow receiveShadow />
      {/* bras gauche (côté +X du personnage, à sa gauche quand il regarde +Z) */}
      <mesh geometry={membre} material={m.peau} position={[1.5, 3, 0]} castShadow receiveShadow />
      {/* bras droit, pivot à l'épaule */}
      <group position={[-1.5, 3.85, 0]} rotation={[0, 0, -levee]}>
        <mesh geometry={membre} material={m.peau} position={[0, -0.85, 0]} castShadow receiveShadow />
      </group>
      {/* tête */}
      <group position={[0, 4.65, 0]}>
        <mesh geometry={tete} material={m.peau} castShadow receiveShadow />
        <mesh position={[0, -0.03, 0.632]}>
          <planeGeometry args={[1.1, 1.1]} />
          <primitive object={visageMat} attach="material" />
        </mesh>
        {coiffure !== "aucune" && (
          <group>
            <mesh material={m.cheveux} position={[0, 0.56, -0.04]}>
              <boxGeometry args={[1.38, 0.22, 1.32]} />
            </mesh>
            {[-0.48, -0.16, 0.16, 0.48].map((x, i) => (
              <mesh key={i} material={m.cheveux} position={[x, 0.42 - (i % 2) * 0.06, 0.6]} rotation={[0.35, 0, (i - 1.5) * 0.12]}>
                <boxGeometry args={[0.36, 0.34, 0.16]} />
              </mesh>
            ))}
            <mesh material={m.cheveux} position={[0, coiffure === "longue" ? -0.05 : 0.15, -0.62]} castShadow>
              <boxGeometry args={[1.42, coiffure === "longue" ? 1.5 : 0.9, 0.22]} />
            </mesh>
            {coiffure === "longue" && (
              <>
                <mesh material={m.cheveux} position={[0.7, -0.05, -0.1]} castShadow><boxGeometry args={[0.18, 1.5, 1.1]} /></mesh>
                <mesh material={m.cheveux} position={[-0.7, -0.05, -0.1]} castShadow><boxGeometry args={[0.18, 1.5, 1.1]} /></mesh>
              </>
            )}
          </group>
        )}
      </group>
    </group>
  );
};
