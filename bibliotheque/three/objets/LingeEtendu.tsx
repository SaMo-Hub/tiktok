import React from "react";
import * as THREE from "three";

const boite = new THREE.BoxGeometry(1, 1, 1);
const forme = (pts: [number, number][]) => {const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.ShapeGeometry(s);};
const chemise = forme([[-0.75, 0], [-0.3, 0], [0, -0.35], [0.3, 0], [0.75, 0], [1.5, -0.8], [1.12, -1.25], [0.75, -0.95], [0.75, -2.35], [-0.75, -2.35], [-0.75, -0.95], [-1.12, -1.25], [-1.5, -0.8]]);
const pantalon = forme([[-0.7, 0], [0.7, 0], [0.82, -2.6], [0.18, -2.6], [0, -0.9], [-0.18, -2.6], [-0.82, -2.6]]);
const mats = new Map<string, THREE.MeshStandardMaterial>();
const mat = (c: string, lueur = 0) => {const k = c + lueur; let m = mats.get(k); if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: 0.92, side: THREE.DoubleSide, emissive: new THREE.Color(c), emissiveIntensity: lueur}); mats.set(k, m);} return m;};
export type Piece = {k: "drap" | "chemise" | "pantalon"; x: number; c: string; raye?: string; l?: number; h?: number};
/** @brique objets — corde à linge droite le long de x (y = 0 sur la corde) avec de vraies pièces (draps à plis et rayures, chemises à manches, pantalons) tenues par des pinces en bois et soulevées par le vent ; `t` en s, `lueur` = soleil à travers le tissu (0…0,5), `long` = longueur de la corde */
export const LingeEtendu: React.FC<{pieces: Piece[]; t: number; long?: number; lueur?: number}> = ({pieces, t, long = 14, lueur = 0.12}) => (<>
	<mesh geometry={boite} material={mat("#4a3826")} scale={[long, 0.06, 0.06]} />
	{pieces.map((p, i) => {
		const vent = 0.16 + 0.17 * Math.sin(t * 2.2 + i * 1.7) + 0.06 * Math.sin(t * 4.3 + i), l = p.l ?? 2.6, h = p.h ?? 2.8;
		const demi = p.k === "drap" ? l / 2 - 0.2 : p.k === "chemise" ? 0.55 : 0.5;
		return (<group key={i} position={[p.x, 0, 0]}>
			<group rotation={[vent, 0, 0.02 * Math.sin(t * 1.6 + i)]}>
				{p.k === "drap" ? Array.from({length: 6}, (_, j) => (
					<group key={j} position={[-l / 2 + (j + 0.5) * (l / 6), 0, 0]} rotation={[0.09 * Math.sin(t * 3 + j * 1.3 + i), (j % 2 ? 0.28 : -0.28), 0]}>
						<mesh geometry={boite} material={mat(p.c, lueur)} position={[0, -h / 2, 0]} scale={[l / 6 + 0.02, h, 0.04]} castShadow />
						{p.raye && [0.72, 0.84].map((u) => <mesh key={u} geometry={boite} material={mat(p.raye!, lueur)} position={[0, -h * u, 0.03]} scale={[l / 6 + 0.02, 0.14, 0.02]} />)}
					</group>)) : <mesh geometry={p.k === "chemise" ? chemise : pantalon} material={mat(p.c, lueur)} castShadow />}
			</group>
			{[-demi, demi].map((x) => (<group key={x} position={[x, 0.04, 0]}>
				<mesh geometry={boite} material={mat("#c99a5c")} scale={[0.13, 0.46, 0.2]} />
				<mesh geometry={boite} material={mat("#6b6b70")} scale={[0.15, 0.06, 0.22]} />
			</group>))}
		</group>);
	})}
</>);
