// Effets d'eau génériques en style cartoon : goutte en larme (squash and stretch), éclaboussure en couronne de gouttelettes nettes.
import React, {useMemo} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";

const sm = (k: number) => k * k * (3 - 2 * Math.max(0, Math.min(1, k)));
/** Larme (pointe arrondie vers +y, rondeur vers -y), rayon 1, hauteur ~2,3 ; dégradé turquoise (haut) → bleu profond (bas) peint dans les sommets. */
const larmeGeo = (() => {let g: THREE.BufferGeometry | null = null; return () => {
	if (g) return g;
	const pts: THREE.Vector2[] = [];
	for (let i = 0; i <= 32; i++) {const f = (i / 32) * Math.PI, x = Math.sin(f) * Math.pow(Math.sin(f / 2 + 0.12), 0.85) * 1.08, y = -Math.cos(f) * 1.0 + 0.0 + (1 - Math.cos(f)) * 0.0;
		pts.push(new THREE.Vector2(Math.max(0.0, x), -y * (y < 0 ? 1.0 : 1.25)));}
	pts.reverse(); g = new THREE.LatheGeometry(pts, 36);
	const pos = g.getAttribute("position"), col: number[] = [], top = new THREE.Color("#8af6ea"), bas = new THREE.Color("#2460d0"), mid = new THREE.Color("#46bcf2"), c = new THREE.Color();
	for (let i = 0; i < pos.count; i++) {const k = Math.max(0, Math.min(1, (pos.getY(i) + 1) / 2.25)); if (k < 0.5) c.copy(bas).lerp(mid, k * 2); else c.copy(mid).lerp(top, (k - 0.5) * 2); col.push(c.r, c.g, c.b);}
	g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
	return g;
};})();

/** @brique effets — goutte d'eau cartoon en larme : dégradé turquoise → bleu profond, liseré clair, reflet blanc en haricot côté caméra ; `y` = centre, `r` = rayon, `etire` 0…1 (chute), `ecrase` 0…1 (impact : aplatie et élargie) */
export const GoutteChute: React.FC<{p: [number, number]; y: number; r?: number; etire?: number; ecrase?: number; t?: number}> = ({p, y, r = 3, etire = 0.5, ecrase = 0, t = 0}) => {
	const cam = useThree().camera;
	const mat = useMemo(() => new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.8, emissive: "#2a7ad0", emissiveIntensity: 0.22}), []);
	const rim = useMemo(() => new THREE.MeshBasicMaterial({color: "#bff6ff", side: THREE.BackSide, transparent: true, opacity: 0.8, toneMapped: false}), []);
	const blanc = useMemo(() => new THREE.MeshBasicMaterial({color: "#ffffff", toneMapped: false, transparent: true, opacity: 0.95}), []);
	const sy = (1 + 0.42 * etire) * (1 - 0.72 * ecrase), sxz = Math.sqrt(1 / (1 + 0.42 * etire)) * (1 + 0.95 * ecrase) * (1 + 0.03 * Math.sin(t * 13));
	const c = new THREE.Vector3(p[0], y, p[1]), v = cam.position.clone().sub(c).normalize(), up = new THREE.Vector3(0, 1, 0), right = new THREE.Vector3().crossVectors(up, v).normalize();
	const h = c.clone().addScaledVector(v, r * 0.86 * sxz).addScaledVector(right, -r * 0.3 * sxz).addScaledVector(up, r * 0.36 * sy);
	const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(h, cam.position, up));
	const geo = larmeGeo();
	return <group>
		<group position={[p[0], y, p[1]]} scale={[r * sxz, r * sy, r * sxz]}>
			<mesh geometry={geo} material={mat} renderOrder={11} />
			<mesh geometry={geo} material={rim} scale={1.06} renderOrder={10} />
		</group>
		{/* reflet blanc en arc, côté éclairé, tourné vers la caméra */}
		<group position={c.clone().addScaledVector(v, r * 0.9 * sxz)} quaternion={q}><mesh rotation={[0, 0, 1.75]} scale={[sxz, sy * 1.05, 1]} material={blanc} renderOrder={12}><torusGeometry args={[r * 0.62, r * 0.05, 8, 28, 1.25]} /></mesh></group>
	</group>;
};

/** @brique effets — éclaboussure cartoon d'un impact au sol : couronne de gouttelettes rondes et nettes sur sa nappe, grosses gouttes qui retombent en arc, gerbe centrale, anneau qui s'étale ; `age` en s depuis l'impact (< 0 : rien), `r` = rayon final, `haut` = hauteur de la gerbe */
export const Eclaboussure: React.FC<{p: [number, number, number]; age: number; r?: number; haut?: number}> = ({p, age, r = 5, haut = 7}) => {
	const mat = useMemo(() => new THREE.MeshStandardMaterial({color: "#54c8ee", roughness: 0.1, emissive: "#1e88d0", emissiveIntensity: 0.45, transparent: true, opacity: 0.95}), []);
	const clair = useMemo(() => new THREE.MeshStandardMaterial({color: "#b8f2ff", roughness: 0.1, emissive: "#6ad0f0", emissiveIntensity: 0.5, transparent: true, opacity: 0.9}), []);
	const nappe = useMemo(() => new THREE.MeshBasicMaterial({color: "#8ee6f8", transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, toneMapped: false}), []);
	const ring = useMemo(() => new THREE.MeshBasicMaterial({color: "#e8fcff", transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false}), []);
	if (age < 0 || age > 2.6) return null;
	const g = 24, k = sm(age / 0.35), vie = 1 - sm((age - 1.6) / 0.9), a = age;
	const gouttes: React.ReactNode[] = [];
	// couronne : 16 gouttelettes sur le bord qui monte puis retombent
	for (let i = 0; i < 16; i++) {
		const an = (i / 16) * Math.PI * 2 + 0.2, vr = r * (0.9 + 0.25 * ((i * 7) % 3) / 3), vy = haut * (0.85 + 0.3 * ((i * 5) % 4) / 4);
		const rr = Math.min(a, 1.6) * vr * 0.62 + r * 0.12, yy = vy * a - 0.5 * g * a * a;
		if (yy < -0.05) continue;
		const vx = Math.cos(an) * vr * 0.62, vz = Math.sin(an) * vr * 0.62, dir = new THREE.Vector3(vx, vy - g * a, vz).normalize();
		const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), s = 0.34 * (1 - 0.3 * a / 2) * (1 + (i % 3) * 0.12);
		gouttes.push(<mesh key={"c" + i} position={[p[0] + Math.cos(an) * rr, p[1] + yy, p[2] + Math.sin(an) * rr]} quaternion={q} scale={[s, s * 1.45, s]} material={i % 3 ? mat : clair} renderOrder={12}><sphereGeometry args={[1, 14, 10]} /></mesh>);
	}
	// grosses gouttes en arc
	for (let i = 0; i < 6; i++) {
		const an = i * 1.047 + 0.5, vr = r * (0.55 + 0.12 * i % 3), vy = haut * (1.15 + 0.15 * (i % 2)), yy = vy * a - 0.5 * g * a * a, rr = Math.min(a, 2) * vr * 0.5;
		if (yy < -0.05) continue;
		const dir = new THREE.Vector3(Math.cos(an) * vr * 0.5, vy - g * a, Math.sin(an) * vr * 0.5).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
		gouttes.push(<mesh key={"b" + i} position={[p[0] + Math.cos(an) * rr, p[1] + yy, p[2] + Math.sin(an) * rr]} quaternion={q} scale={[0.7, 1.0, 0.7]} material={mat} renderOrder={12}><sphereGeometry args={[1, 16, 12]} /></mesh>);
	}
	// gerbe centrale : trois gouttes empilées qui montent
	const gh = haut * 0.9 * Math.min(1, a * 3.2) * Math.max(0, 1 - a / 1.5);
	return <group>
		{gouttes}
		{gh > 0.05 && [0, 1, 2].map((i) => <mesh key={"g" + i} position={[p[0], p[1] + gh * (0.28 + 0.36 * i), p[2]]} scale={[r * 0.04 * (1.3 - 0.3 * i), gh * (0.16 + 0.03 * i), r * 0.04 * (1.3 - 0.3 * i)]} material={i === 2 ? clair : mat} renderOrder={12}><sphereGeometry args={[1, 14, 10]} /></mesh>)}
		{/* nappe en couronne (bol évasé translucide) et anneau d'eau au sol */}
		{a < 0.75 && <mesh position={[p[0], p[1] + haut * 0.16 * k, p[2]]} material={nappe} renderOrder={9}><cylinderGeometry args={[r * 0.52 * k + 0.2, r * 0.3 * k + 0.1, haut * 0.32 * k * (1 - a / 0.8), 28, 1, true]} /></mesh>}
		<mesh position={[p[0], p[1] + 0.07, p[2]]} rotation={[-Math.PI / 2, 0, 0]} material={ring} renderOrder={5} scale={[1, 1, 1]}><ringGeometry args={[Math.max(0.01, r * 0.9 * k * 0.8), r * 0.9 * k + 0.05, 48]} /></mesh>
		<mesh position={[p[0], p[1] + 0.06, p[2]]} rotation={[-Math.PI / 2, 0, 0]} material={nappe} renderOrder={4}><circleGeometry args={[r * 0.9 * k * vie + 0.01, 40]} /></mesh>
	</group>;
};
