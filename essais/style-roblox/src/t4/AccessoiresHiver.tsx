// Accessoires d'hiver de « La montagne de cadeaux » (ville-absurde, 17/12/2026), posés par `extraTete` (repère : centre de la tête,
// visage vers +z, rayon 0,6, yeux vers y +0,17, bouche vers −0,36) : bonnet de laine côtelé à revers et pompon, lampe frontale (vraie
// lumière qui part du front), casque de chantier doré du maire. Rien ne descend sous y 0,3 devant (yeux toujours libres).
import React, {useMemo} from "react";
import * as THREE from "three";
import {mat4} from "./Perso4";
import {alea, nuance, toile} from "./Tex4";
import {normale} from "./Mat4";

const rad = THREE.MathUtils.degToRad;
const cacheM = new Map<string, THREE.Material>();
/** Laine côtelée : côtes verticales (couleur + relief), petit grain ; `rep` = répétitions (u autour de la tête, v en hauteur). */
const matLaine = (c: string, rep: [number, number], motif = false) => {
	const k = `laine-${c}-${rep}-${motif}`;
	let m = cacheM.get(k) as THREE.MeshStandardMaterial | undefined;
	if (!m) {
		const S = 128, r = alea(c.length * 13 + (motif ? 7 : 0));
		const h = document.createElement("canvas"); h.width = h.height = S; const hg = h.getContext("2d")!;
		const col = toile(`laine-${c}-${motif}`, S, S, (g) => {
			g.fillStyle = c; g.fillRect(0, 0, S, S); hg.fillStyle = "#808080"; hg.fillRect(0, 0, S, S);
			for (let x = 0; x < S; x += 16) {
				for (let y = 0; y < S; y += 8) {
					// une maille = deux petits V
					for (const dx of [0, 8]) {
						g.fillStyle = nuance(c, 0.86 + r() * 0.12); g.beginPath(); g.ellipse(x + dx + 4, y + 4, 3.6, 4.6, dx ? 0.5 : -0.5, 0, 7); g.fill();
						hg.fillStyle = "#c8c8c8"; hg.beginPath(); hg.ellipse(x + dx + 4, y + 4, 3.2, 4.2, dx ? 0.5 : -0.5, 0, 7); hg.fill();
					}
				}
				g.fillStyle = nuance(c, 0.62); g.fillRect(x + 15, 0, 1, S); hg.fillStyle = "#303030"; hg.fillRect(x + 15, 0, 1.5, S);
			}
		});
		col.wrapS = col.wrapT = THREE.RepeatWrapping; col.repeat.set(...rep);
		const n = new THREE.CanvasTexture(normale(h, 2.5)); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(...rep);
		m = new THREE.MeshStandardMaterial({map: col, normalMap: n, roughness: 0.95});
		cacheM.set(k, m);
	}
	return m;
};
const POMPON = (() => {
	const g = new THREE.IcosahedronGeometry(1, 3), p = g.getAttribute("position") as THREE.BufferAttribute, r = alea(31);
	for (let i = 0; i < p.count; i++) {const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(0.86 + r() * 0.26); p.setXYZ(i, v.x, v.y, v.z);}
	g.computeVertexNormals(); return g;
})();

/** Bonnet de laine côtelé : calotte, revers retourné, pompon (`pompon` couleur ou null). `bas` = hauteur du bas du revers (0,3 par
 *  défaut : juste au-dessus des sourcils). Recouvre le haut des coiffures ordinaires. */
export const Bonnet: React.FC<{c: string; revers?: string; pompon?: string | null; bas?: number; r?: number}> = ({c, revers, pompon = "#f4f0e8", bas = 0.3, r = 0.7}) => (
	<group>
		<mesh material={matLaine(c, [10, 3])} position={[0, bas + 0.1, -0.01]} scale={[r, 0.66, r * 1.04]} castShadow receiveShadow>
			<sphereGeometry args={[1, 36, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
		</mesh>
		<mesh material={matLaine(revers ?? nuance(c, 0.88), [14, 1])} position={[0, bas + 0.13, -0.01]} scale={[1, 1, 1.04]} castShadow receiveShadow>
			<cylinderGeometry args={[r + 0.035, r + 0.045, 0.27, 36, 1, true]} />
		</mesh>
		<mesh material={matLaine(revers ?? nuance(c, 0.88), [14, 1])} position={[0, bas + 0.265, -0.01]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.04, 1]}><torusGeometry args={[r + 0.02, 0.03, 6, 36]} /></mesh>
		{pompon && <mesh geometry={POMPON} material={matLaine(pompon, [3, 3])} position={[0, bas + 0.1 + 0.66 + 0.12, -0.02]} scale={0.2} castShadow />}
	</group>
);

/** Lampe frontale sur un bonnet (bande élastique sur le revers, boîtier au milieu du front) ; `on` 0…1 = allumée ;
 *  `lumiere` = intensité du vrai projecteur (0 = aucun), qui éclaire devant le personnage (là où il regarde) et projette des ombres. */
export const LampeFrontale: React.FC<{on?: number; lumiere?: number; bas?: number; r?: number; portee?: number; angle?: number}> = ({on = 1, lumiere = 0, bas = 0.3, r = 0.7, portee = 40, angle = 34}) => {
	const L = useMemo(() => {
		const s = new THREE.SpotLight(); s.decay = 2; s.penumbra = 0.55; s.castShadow = true;
		s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; s.shadow.camera.near = 0.3;
		s.target.position.set(0, -1.6, 12); s.add(s.target); return s;
	}, []);
	L.intensity = lumiere * on; L.distance = portee; L.angle = rad(angle); L.visible = lumiere * on > 0;
	const yb = bas + 0.14, z = r + 0.09;
	return (<group>
		<mesh material={mat4("#1e1e22", 0.8)} position={[0, yb, -0.01]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.04, 1]}><torusGeometry args={[r + 0.05, 0.035, 6, 40]} /></mesh>
		<group position={[0, yb, z]}>
			<mesh material={mat4("#2a2a30", 0.5, 0.2)} castShadow><boxGeometry args={[0.36, 0.24, 0.16]} /></mesh>
			<mesh material={mat4("#c8202a", 0.6)} position={[0.15, 0.1, 0]}><boxGeometry args={[0.06, 0.05, 0.17]} /></mesh>
			<mesh material={mat4("#888890", 0.35, 0.6)} position={[0, 0, 0.085]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.095, 0.105, 0.03, 20]} /></mesh>
			<mesh position={[0, 0, 0.1]}><circleGeometry args={[0.08, 20]} /><meshBasicMaterial color={new THREE.Color(on > 0 ? "#fff4dc" : "#30302c").multiplyScalar(on > 0 ? 1 + 3 * on : 1)} toneMapped={false} /></mesh>
			<primitive object={L} position={[0, 0, 0.12]} />
		</group>
	</group>);
};

/** Casque de chantier doré du maire (bombe à nervure, visière devant, bord roulé) ; remplace le chapeau melon. */
export const CasqueDore: React.FC<{c?: string}> = ({c = "#e8b53a"}) => {
	const m = mat4(c, 0.28, 0.45, 0.06), m2 = mat4(nuance(c, 0.85), 0.32, 0.45, 0.04);
	const visiere = useMemo(() => {
		const s = new THREE.Shape(); s.absarc(0, 0, 0.84, rad(200), rad(340), false); s.absarc(0, 0, 0.7, rad(340), rad(200), true);
		const g = new THREE.ExtrudeGeometry(s, {depth: 0.04, bevelEnabled: false, curveSegments: 20}); g.rotateX(Math.PI / 2); g.rotateY(Math.PI); return g;
	}, []);
	return (<group position={[0, 0.36, -0.02]} rotation={[rad(-6), 0, 0]}>
		<mesh material={m} scale={[0.73, 0.62, 0.78]} castShadow receiveShadow><sphereGeometry args={[1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
		<mesh material={m2} position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.07, 1]}><torusGeometry args={[0.74, 0.04, 8, 36]} /></mesh>
		<mesh geometry={visiere} material={m} position={[0, 0.04, 0]} rotation={[rad(-8), 0, 0]} castShadow />
		<mesh material={m2} position={[0, 0.5, -0.02]} scale={[0.09, 0.15, 0.7]} castShadow><sphereGeometry args={[1, 16, 10]} /></mesh>
		{[-1, 1].map((k) => <mesh key={k} material={m2} position={[k * 0.3, 0.44, 0]} rotation={[0, 0, k * rad(-24)]} scale={[0.05, 0.1, 0.62]}><sphereGeometry args={[1, 12, 8]} /></mesh>)}
		{/* écusson de la ville sur le devant */}
		<mesh material={mat4("#2a3a8a", 0.5)} position={[0, 0.3, 0.68]} rotation={[rad(-30), 0, 0]}><circleGeometry args={[0.11, 20]} /></mesh>
	</group>);
};
