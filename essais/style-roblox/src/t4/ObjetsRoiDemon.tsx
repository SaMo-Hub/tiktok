// Objets de « Le Roi Démon » (Anime Cube, a52, 21/12/2026) : épée sacrée (garde en soleil, s'allume comme le soleil, tourne seule et
// se pointe sur une cible), soleil doré en relief (`geoSoleil`, `matOr`), statue du Grand Prêtre Tenzo, appareil photo à soufflet,
// bulletin (« Aucun pouvoir. Aucun avenir. »), boule de riz (se casse en deux), bento, et la jauge « POUVOIR 1 % » (2D, hors scène).
// Pièges respectés : lame émissive ≤ ~1,5 (au-delà le Bloom mange les facettes), jamais d'aplat uni (lame brossée peinte, or à
// reflets), lumière de l'épée ≤ 18 près d'un visage, halos en `ADDITIF`.
import React, {useMemo, useRef} from "react";
import * as THREE from "three";
import {useFrame} from "@react-three/fiber";
import type {V3} from "./Decor4";
import {ADDITIF, Halo, boite, cylindre} from "./Archi4";
import {alea} from "./Tex4";
import {matJeu, matUni, pierre2} from "./Mat4";
import {Etincelles} from "../../../../bibliotheque/three/effets/Etincelles";

const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const cacheM = new Map<string, THREE.Material>();
const memoM = <T extends THREE.Material>(k: string, f: () => T): T => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m as T;};
const cacheG = new Map<string, THREE.BufferGeometry>();
const memoG = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
const cacheT = new Map<string, THREE.CanvasTexture>();
const toile = (k: string, W: number, H: number, dessin: (g: CanvasRenderingContext2D, r: () => number) => void, srgb = true) => {
	let t = cacheT.get(k);
	if (!t) {const c = document.createElement("canvas"); c.width = W; c.height = H; dessin(c.getContext("2d")!, alea(k.length * 97 + W)); t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cacheT.set(k, t);}
	return t;
};

// ================================================================ or et soleil
/** Or brossé : reflets en bandes, émission légère (sans carte d'environnement, un métal pur sort noir). */
export const matOr = (eclat = 0) => memoM(`rd-or-${eclat.toFixed(2)}`, () => {
	const t = toile("or-brosse", 128, 128, (g, r) => {
		g.fillStyle = "#e8b448"; g.fillRect(0, 0, 128, 128);
		for (let i = 0; i < 300; i++) {g.fillStyle = r() < 0.5 ? `rgba(255,236,170,${0.1 + r() * 0.2})` : `rgba(150,96,20,${0.08 + r() * 0.16})`; g.fillRect(0, r() * 128, 128, 1 + r() * 2);}
	});
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	return new THREE.MeshStandardMaterial({map: t, color: "#ffffff", roughness: 0.32, metalness: 0.5, emissive: new THREE.Color("#8a5a12"), emissiveIntensity: 0.42 + eclat});
});
/** Soleil en relief (disque, 16 rayons alternés longs et courts) dans le plan x-y, face +z, rayon `r`, épaisseur `ep`. */
export const geoSoleil = (r: number, ep = 0.1) => memoG(`soleil${r},${ep}`, () => {
	const s = new THREE.Shape(), N = 32;
	for (let k = 0; k <= N; k++) {
		const a = (k / N) * Math.PI * 2 + Math.PI / 2, rr = k % 2 ? r * 0.56 : (k / 2) % 2 ? r * 0.78 : r;
		const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (k === 0) s.moveTo(x, y); else s.lineTo(x, y);
	}
	const g = new THREE.ExtrudeGeometry(s, {depth: ep * 0.5, bevelEnabled: true, bevelThickness: ep * 0.25, bevelSize: r * 0.04, bevelSegments: 1});
	g.translate(0, 0, -ep * 0.25);
	const disque = new THREE.CylinderGeometry(r * 0.46, r * 0.5, ep * 0.9, 24).rotateX(Math.PI / 2).translate(0, 0, ep * 0.35);
	const tout = new THREE.BufferGeometry();
	const a = g.toNonIndexed(), b = disque.toNonIndexed();
	for (const q of [a, b]) for (const n of Object.keys(q.attributes)) if (!["position", "normal", "uv"].includes(n)) q.deleteAttribute(n);
	const pos = new Float32Array([...(a.getAttribute("position").array as Float32Array), ...(b.getAttribute("position").array as Float32Array)]);
	const nor = new Float32Array([...(a.getAttribute("normal").array as Float32Array), ...(b.getAttribute("normal").array as Float32Array)]);
	const uv = new Float32Array([...(a.getAttribute("uv").array as Float32Array), ...(b.getAttribute("uv").array as Float32Array)]);
	tout.setAttribute("position", new THREE.BufferAttribute(pos, 3)); tout.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); tout.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
	return tout;
});

// ================================================================ épée sacrée
/** Lame d'argent brossée : arête centrale claire, bords plus sombres, gorge gravée d'une ligne d'or et d'un petit soleil au talon. */
const texLame = () => toile("lame-sacree", 64, 512, (g, r) => {
	const d = g.createLinearGradient(0, 0, 64, 0); d.addColorStop(0, "#9aa4b4"); d.addColorStop(0.42, "#eef2f8"); d.addColorStop(0.5, "#ffffff"); d.addColorStop(0.58, "#eef2f8"); d.addColorStop(1, "#9aa4b4");
	g.fillStyle = d; g.fillRect(0, 0, 64, 512);
	for (let i = 0; i < 160; i++) {g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.1 + r() * 0.2})` : `rgba(80,90,110,${0.06 + r() * 0.12})`; g.fillRect(r() * 64, r() * 512, 1, 20 + r() * 120);}
	g.fillStyle = "#d4a440"; g.fillRect(30, 40, 4, 380);
	g.save(); g.translate(32, 470); g.fillStyle = "#e8b448"; for (let k = 0; k < 8; k++) {g.rotate(Math.PI / 4); g.fillRect(-1.5, 6, 3, 9);} g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.restore();
}, true);
const geoLameSacree = () => memoG("lame-sacree", () => {
	const L = 1.5, w = 0.2, sh = new THREE.Shape();
	sh.moveTo(-w / 2, 0); sh.lineTo(-w * 0.44, L * 0.82); sh.quadraticCurveTo(-w * 0.32, L * 0.94, 0, L); sh.quadraticCurveTo(w * 0.32, L * 0.94, w * 0.44, L * 0.82); sh.lineTo(w / 2, 0); sh.lineTo(-w / 2, 0);
	const g = new THREE.ExtrudeGeometry(sh, {depth: 0.012, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.045, bevelSegments: 1, curveSegments: 6});
	g.translate(0, 0, -0.006);
	const uv = g.getAttribute("uv") as THREE.BufferAttribute, p = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / (w + 0.09) + 0.5, p.getY(i) / L);
	g.computeVertexNormals(); return g;
});
const texRayons = () => toile("rayons-epee", 256, 256, (g, r) => {
	g.clearRect(0, 0, 256, 256); g.translate(128, 128);
	for (let k = 0; k < 18; k++) {g.save(); g.rotate((k / 18) * Math.PI * 2 + r() * 0.1); const L = 70 + r() * 58, d = g.createLinearGradient(0, 0, 0, -L); d.addColorStop(0, "rgba(255,240,200,0.9)"); d.addColorStop(1, "rgba(255,200,90,0)"); g.fillStyle = d; g.beginPath(); g.moveTo(-3 - r() * 3, 0); g.lineTo(0, -L); g.lineTo(3 + r() * 3, 0); g.closePath(); g.fill(); g.restore();}
	const h = g.createRadialGradient(0, 0, 0, 0, 0, 60); h.addColorStop(0, "rgba(255,255,240,1)"); h.addColorStop(1, "rgba(255,220,140,0)"); g.fillStyle = h; g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fill();
});
export type EpeeSacreeProps = {
	/** repère : `main` (objetD d'un Perso4 : la poignée traverse le poing, garde à 0,55 de la paume) ou `lame` (origine = garde, lame vers +y) */ cadre?: "main" | "lame";
	/** cadre main : 0 = lame perpendiculaire à l'avant-bras (prise d'épée), 90 = dans le prolongement du bras ; `roule` autour de la lame */ angle?: number; roule?: number;
	/** rotation libre de l'épée autour de la main (degrés, autour de l'avant-bras) : l'épée « tourne toute seule » */ tourne?: number;
	/** 0…1 : l'épée se tourne vers `cible` (point du MONDE), en pivotant autour de la paume (cadre main) ou de la garde (cadre lame) */ pointe?: number; cible?: V3;
	/** échelle (2 dans une main R6 : lame de 3, épée de ~4,4) */ s?: number;
	/** 0…1 : la lame s'allume comme le soleil (émission dorée, halo, rayons qui tournent, étincelles, vraie lumière) */ allume?: number;
	/** intensité de la vraie lumière à allume 1 (≤ 18 près d'un visage ; 0 = aucune) */ lumiere?: number;
	/** teinte or de la lame allumée (0,55 par défaut ; plus haut = lame franchement dorée) */ dore?: number;
	/** cadre main : décalage de l'épée le long de son axe (la garde s'éloigne d'autant du poing ; 0 par défaut) */ decale?: number;
	t?: number;
};
/** Épée sacrée : lame d'argent longue (1,5 × s) à arête claire et gorge d'or, garde dorée en soleil à quillons boulés, poignée de cuir
 *  bordeaux à bagues d'or, pommeau doré à gemme d'ambre. */
export const EpeeSacree: React.FC<EpeeSacreeProps> = ({cadre = "main", angle = 25, roule = 0, tourne = 0, pointe = 0, cible, s = 2, allume = 0, lumiere = 14, dore = 0.55, t = 0, decale = 0}) => {
	const k = cl(allume);
	const lame = useMemo(() => new THREE.MeshStandardMaterial({map: texLame(), roughness: 0.22, metalness: 0.35, emissive: new THREE.Color("#ffffff"), emissiveMap: texLame(), emissiveIntensity: 0.12}), []);
	lame.emissive.set(k > 0 ? new THREE.Color("#ffffff").lerp(new THREE.Color("#ffd27a"), dore * k) : "#ffffff");
	lame.emissiveIntensity = 0.12 + 1.35 * k;
	if (dore > 0.55) lame.color.set(new THREE.Color("#ffffff").lerp(new THREE.Color("#e8b838"), (dore - 0.55) * 1.5 * k));
	const or = matOr(0.5 * k), cuir = memoM("cuir-bordeaux", () => {
		const tx = toile("cuir-bordeaux", 32, 128, (g) => {g.fillStyle = "#6a1424"; g.fillRect(0, 0, 32, 128); g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 3; for (let y = -32; y < 160; y += 10) {g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 12); g.stroke();} g.strokeStyle = "rgba(255,180,180,0.15)"; g.lineWidth = 1.5; for (let y = -30; y < 160; y += 10) {g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 12); g.stroke();}});
		return new THREE.MeshStandardMaterial({map: tx, roughness: 0.75});
	});
	const gemme = memoM("gemme-ambre", () => new THREE.MeshStandardMaterial({color: "#ffa21a", roughness: 0.12, metalness: 0.1, emissive: "#ff7a00", emissiveIntensity: 0.55, flatShading: true}));
	const rayons = useMemo(() => new THREE.SpriteMaterial({map: texRayons(), transparent: true, depthWrite: false, toneMapped: false, fog: false, ...ADDITIF}), []);
	rayons.opacity = 0.8 * k; rayons.rotation = t * 0.6;
	rayons.color.setRGB(1.6, 1.4, 1.0);
	const corps = (
		<group scale={s}>
			<mesh geometry={geoLameSacree()} material={lame} castShadow />
			{/* garde : soleil d'or dans le plan de la lame, quillons boulés, gemme au centre */}
			<mesh geometry={geoSoleil(0.3, 0.07)} material={or} position={[0, 0.0, 0]} castShadow />
			<mesh geometry={boite(0.86, 0.07, 0.09)} material={or} position={[0, -0.02, 0]} castShadow />
			{[-1, 1].map((c) => <mesh key={c} material={or} position={[c * 0.45, -0.02, 0]}><sphereGeometry args={[0.055, 10, 8]} /></mesh>)}
			{[-1, 1].map((c) => <mesh key={c} material={gemme} position={[0, 0, c * 0.055]} scale={[0.08, 0.08, 0.04]}><octahedronGeometry args={[1, 0]} /></mesh>)}
			{/* poignée gainée, bagues, pommeau à gemme */}
			<mesh geometry={cylindre(0.05, 0.055, 0.48, 10)} material={cuir} position={[0, -0.3, 0]} castShadow />
			{[-0.07, -0.53].map((y) => <mesh key={y} geometry={cylindre(0.065, 0.065, 0.04, 10)} material={or} position={[0, y, 0]} />)}
			<mesh material={or} position={[0, -0.62, 0]} castShadow><sphereGeometry args={[0.085, 12, 10]} /></mesh>
			<mesh material={gemme} position={[0, -0.62, 0.075]} scale={[0.05, 0.05, 0.03]}><octahedronGeometry args={[1, 0]} /></mesh>
			{/* allumage : halo le long de la lame, rayons qui tournent à la garde, étincelles en spirale, lumière dorée */}
			{k > 0.01 && <>
				<Halo p={[0, 0.75, 0]} c="#ffd27a" s={1.5} o={0.22 * k} />
				<Halo p={[0, 0.2, 0]} c="#fff0c0" s={0.8} o={0.3 * k} />
				<sprite material={rayons} position={[0, 0.05, 0.02]} scale={[1.7 * (0.7 + 0.3 * k), 1.7 * (0.7 + 0.3 * k), 1]} />
				<sprite material={rayons} position={[0, 0.95, 0.02]} scale={[1.2 * k, 1.2 * k, 1]} />
				<Etincelles p={[0, 0.1, 0]} age={(t % 3) + 0.4} mode="spirale" n={70} rayon={0.32} haut={1.5} taille={0.05} force={1.8 * k} duree={3} graine={3} />
				{lumiere > 0 && <pointLight position={[0, 0.8, 0.1]} color="#ffd88a" intensity={lumiere * k} distance={12} decay={2} />}
			</>}
		</group>
	);
	const ref = useRef<THREE.Group>(null);
	const base = useMemo(() => cadre === "main" ? new THREE.Matrix4().makeRotationY(rad(tourne)).multiply(new THREE.Matrix4().makeRotationX(rad(90 + angle))).multiply(new THREE.Matrix4().makeRotationY(rad(roule))) : new THREE.Matrix4().makeRotationY(rad(roule)), [cadre, tourne, angle, roule]);
	useFrame(() => {
		const g = ref.current; if (!g) return;
		if (!cible || pointe <= 0) {g.quaternion.identity(); return;}
		const par = g.parent!; par.updateWorldMatrix(true, false);
		const ici = g.position.clone().applyMatrix4(par.matrixWorld), versC = new THREE.Vector3(...cible).sub(ici);
		const inv = new THREE.Quaternion().setFromRotationMatrix(par.matrixWorld).invert();
		const d = versC.applyQuaternion(inv).normalize(), bd = new THREE.Vector3(0, 1, 0).applyMatrix4(new THREE.Matrix4().extractRotation(base)).normalize();
		g.quaternion.copy(new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(bd, d), cl(pointe)));
	});
	if (cadre === "lame") return <group ref={ref}><group rotation={[0, rad(roule), 0]}>{corps}</group></group>;
	return <group ref={ref}><group matrixAutoUpdate={false} matrix={base}><group position={[0, 0.55 + decale, 0]}>{corps}</group></group></group>;
};

// ================================================================ statue du Grand Prêtre Tenzo
const matMarbre = () => matJeu("rd-marbre", pierre2("rd-marbre", ["#ddd4c2", "#e4dccc", "#d4cab6", "#e8e0d2"], "#a89c86", 3), 6, {rug: 0.75});
/** Statue de pierre du Grand Prêtre (×3, ~15 de haut) : longue robe à plis, étole, mitre au soleil, bras droit levé tenant l'épée
 *  dorée pointe en l'air, livre sous le bras gauche ; piédestal (marche 8 × 8, fût 5,4 × 6 : dessus y 6,6) à plaque et soleil d'or.
 *  Origine au sol au centre ; la statue regarde +z. */
export const StatueTenzo: React.FC<{p?: V3; ry?: number; s?: number; piedestal?: boolean}> = ({p = [0, 0, 0], ry = 0, s = 3, piedestal = true}) => {
	const m = matMarbre(), or = matOr(0.2), ped = matJeu("rd-ped", pierre2("rd-ped", ["#e2cc9c", "#e8d6aa", "#d8c08e", "#eedcb6"], "#9a8258", 4), 4, {rug: 0.85});
	const robe = useMemo(() => {const g = new THREE.CylinderGeometry(0.62, 1.05, 2.6, 12, 1); return g;}, []);
	const y0 = piedestal ? 6.6 : 0;
	return (
		<group position={p} rotation={[0, ry, 0]}>
			{piedestal && <>
				<mesh geometry={boite(8, 0.6, 8)} material={ped} position={[0, 0.3, 0]} castShadow receiveShadow />
				<mesh geometry={boite(5.4, 6, 5.4)} material={ped} position={[0, 3.6, 0]} castShadow receiveShadow />
				<mesh geometry={boite(6, 0.5, 6)} material={ped} position={[0, 0.85, 0]} castShadow />
				<mesh geometry={boite(6, 0.5, 6)} material={ped} position={[0, 6.35, 0]} castShadow />
				<mesh geometry={boite(2.6, 1.1, 0.1)} material={or} position={[0, 3.2, 2.72]} />
				<mesh geometry={geoSoleil(0.8, 0.14)} material={or} position={[0, 4.9, 2.74]} />
			</>}
			<group position={[0, y0, 0]} scale={s}>
				{/* robe, ceinture, étole */}
				<mesh geometry={robe} material={m} position={[0, 1.3, 0]} castShadow receiveShadow />
				<mesh geometry={boite(1.7, 1.4, 1.0)} material={m} position={[0, 3.2, 0]} castShadow />
				<mesh geometry={boite(1.75, 0.16, 1.05)} material={m} position={[0, 2.55, 0]} />
				{[-1, 1].map((c) => <mesh key={c} geometry={boite(0.32, 2.6, 0.08)} material={m} position={[c * 0.3, 2.3, 0.53]} castShadow />)}
				<mesh geometry={boite(2.1, 0.5, 1.2)} material={m} position={[0, 3.8, 0]} castShadow />
				{/* tête, barbe, mitre au soleil */}
				<mesh geometry={boite(0.95, 0.95, 0.95)} material={m} position={[0, 4.6, 0]} castShadow />
				<mesh geometry={boite(0.7, 0.4, 0.3)} material={m} position={[0, 4.18, 0.38]} castShadow />
				<mesh geometry={boite(0.12, 0.22, 0.1)} material={m} position={[0, 4.6, 0.5]} />
				<mesh material={m} position={[0, 5.85, 0]} scale={[0.62, 1, 0.5]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[1, 1.9, 4]} /></mesh>
				{[-1, 1].map((c) => <mesh key={c} geometry={boite(0.2, 0.07, 0.06)} material={matUni("#8a8070", 0.9)} position={[c * 0.22, 4.72, 0.48]} />)}
				{[-1, 1].map((c) => <mesh key={"s" + c} geometry={boite(0.26, 0.08, 0.08)} material={m} position={[c * 0.22, 4.86, 0.49]} rotation={[0, 0, c * -0.15]} />)}
				<mesh geometry={boite(1.9, 3.3, 0.22)} material={m} position={[0, 2.35, -0.6]} rotation={[0.08, 0, 0]} castShadow />
				<mesh geometry={boite(1.0, 0.24, 0.85)} material={m} position={[0, 5.12, 0]} />
				<mesh geometry={geoSoleil(0.2, 0.05)} material={or} position={[0, 5.55, 0.25]} rotation={[-0.25, 0, 0]} />
				{/* bras droit levé (épée dorée pointe en l'air), bras gauche le long du corps avec un livre */}
				<group position={[-0.95, 3.85, 0]} rotation={[0, 0, -2.75]}>
					<mesh geometry={boite(0.5, 1.6, 0.5)} material={m} position={[0, -0.7, 0]} castShadow />
					<mesh geometry={boite(0.72, 0.6, 0.72)} material={m} position={[0, -1.25, 0]} castShadow />
					<group position={[0, -1.55, 0]} rotation={[0, 0, 2.75 - Math.PI]}>
						<mesh geometry={boite(0.12, 2.2, 0.06)} material={or} position={[0, -1.3, 0]} castShadow />
						<mesh geometry={geoSoleil(0.16, 0.05)} material={or} position={[0, -0.18, 0]} />
						<mesh geometry={boite(0.5, 0.06, 0.08)} material={or} position={[0, -0.18, 0]} />
					</group>
				</group>
				<group position={[0.95, 3.85, 0]} rotation={[0, 0, 0.12]}>
					<mesh geometry={boite(0.5, 1.6, 0.5)} material={m} position={[0, -0.75, 0]} castShadow />
					<mesh geometry={boite(0.25, 0.75, 0.6)} material={m} position={[-0.05, -1.4, 0.25]} castShadow />
				</group>
			</group>
		</group>
	);
};

// ================================================================ appareil photo à soufflet
/** Appareil photo ancien sur trépied : chambre de bois, soufflet plissé, objectif de laiton, voile noir ; objectif vers +z. Origine au sol ; objectif à y ≈ 4,4. */
export const AppareilSoufflet: React.FC<{p?: V3; ry?: number; voile?: boolean}> = ({p = [0, 0, 0], ry = 0, voile = true}) => {
	const bois = matJeu("rd-app-bois", pierre2("rd-app-bois", ["#7a4a28", "#6a4024", "#84522e"], "#3a2010", 8), 1, {rug: 0.5});
	const laiton = matOr(0.1), noir = matUni("#1a1618", 0.85), verre = memoM("app-verre", () => new THREE.MeshStandardMaterial({color: "#1a2a3a", roughness: 0.05, metalness: 0.6, emissive: "#2a4a6a", emissiveIntensity: 0.4}));
	return (
		<group position={p} rotation={[0, ry, 0]}>
			{[0, 1, 2].map((i) => {const a = (i / 3) * Math.PI * 2 + Math.PI / 6; return <mesh key={i} geometry={boite(0.14, 4.0, 0.14)} material={bois} position={[Math.cos(a) * 0.55, 1.9, Math.sin(a) * 0.55]} rotation={[Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16]} castShadow />;})}
			<mesh geometry={boite(1.0, 0.16, 1.0)} material={bois} position={[0, 3.85, 0]} castShadow />
			<mesh geometry={boite(1.1, 1.1, 0.5)} material={bois} position={[0, 4.45, -0.55]} castShadow />
			{[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={boite(1.0 - i * 0.08, 1.0 - i * 0.08, 0.14)} material={i % 2 ? noir : matUni("#3a2a2a", 0.8)} position={[0, 4.45, -0.25 + i * 0.13]} castShadow />)}
			<mesh geometry={boite(0.8, 0.8, 0.12)} material={bois} position={[0, 4.45, 0.42]} castShadow />
			<mesh geometry={cylindre(0.22, 0.24, 0.45, 16)} material={laiton} position={[0, 4.45, 0.7]} rotation={[Math.PI / 2, 0, 0]} castShadow />
			<mesh material={verre} position={[0, 4.45, 0.93]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.17, 0.17, 0.02, 16]} /></mesh>
			<mesh geometry={boite(0.06, 0.06, 1.2)} material={laiton} position={[0, 3.98, 0.2]} />
			{voile && <mesh geometry={boite(1.3, 1.5, 0.9)} material={noir} position={[0, 4.4, -1.15]} rotation={[0.08, 0, 0]} castShadow />}
		</group>
	);
};

// ================================================================ bulletin
const texBulletin = () => toile("bulletin-haru", 640, 900, (g, r) => {
	g.fillStyle = "#f6efdc"; g.fillRect(0, 0, 640, 900);
	for (let i = 0; i < 2500; i++) {g.fillStyle = `rgba(140,110,60,${r() * 0.05})`; g.fillRect(r() * 640, r() * 900, 2, 2);}
	const d = g.createRadialGradient(320, 450, 300, 320, 450, 620); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(1, "rgba(150,110,50,0.18)"); g.fillStyle = d; g.fillRect(0, 0, 640, 900);
	g.strokeStyle = "#7a1a2c"; g.lineWidth = 6; g.strokeRect(22, 22, 596, 856); g.lineWidth = 2; g.strokeRect(34, 34, 572, 832);
	// en-tête : soleil, nom de l'école
	g.save(); g.translate(320, 100); g.fillStyle = "#c8962a"; for (let k = 0; k < 16; k++) {g.save(); g.rotate((k / 16) * Math.PI * 2); g.beginPath(); g.moveTo(-5, -26); g.lineTo(0, k % 2 ? -40 : -48); g.lineTo(5, -26); g.fill(); g.restore();} g.beginPath(); g.arc(0, 0, 24, 0, 7); g.fill(); g.restore();
	g.fillStyle = "#3a2010"; g.textAlign = "center"; g.font = 'bold 34px "Georgia", serif'; g.fillText("ACADÉMIE DU SOLEIL", 320, 190);
	g.font = 'bold 30px "Georgia", serif'; g.fillStyle = "#7a1a2c"; g.fillText("BULLETIN", 320, 232);
	g.textAlign = "left"; g.fillStyle = "#3a2010"; g.font = '26px "Georgia", serif'; g.fillText("Élève : Haru", 70, 290); g.fillText("Classe : 6ᵉ", 420, 290);
	g.strokeStyle = "#8a6a40"; g.lineWidth = 2;
	const lignes: [string, string][] = [["Mathématiques", "3/20"], ["Histoire du royaume", "6/20"], ["Épée", "0/20"], ["Pouvoir", "0/20"], ["Prière", "5/20"]];
	lignes.forEach(([m, n], i) => {const y = 350 + i * 58; g.beginPath(); g.moveTo(60, y + 18); g.lineTo(580, y + 18); g.stroke(); g.fillStyle = "#3a2010"; g.font = '25px "Georgia", serif'; g.fillText(m, 70, y); g.font = 'bold 26px "Georgia", serif'; g.fillStyle = "#7a1a2c"; g.fillText(n, 470, y);});
	g.fillStyle = "#3a2010"; g.font = 'italic 24px "Georgia", serif'; g.fillText("Appréciation du professeur :", 70, 660);
	// à la plume rouge, en grand
	g.fillStyle = "#c8141e"; g.font = '58px "Bradley Hand", "Snell Roundhand", "Noteworthy", cursive'; g.fillText("Aucun pouvoir.", 70, 740); g.fillText("Aucun avenir.", 110, 810);
	g.strokeStyle = "#c8141e"; g.lineWidth = 4; g.beginPath(); g.moveTo(100, 826); g.quadraticCurveTo(320, 840, 520, 822); g.stroke();
});
/** Bulletin scolaire (0,7 × 1,0 × `s`, légèrement cintré) : en-tête au soleil, notes, et à la plume rouge « Aucun pouvoir. Aucun avenir. ». Origine au centre, face +z. */
export const Bulletin: React.FC<{p?: V3; r?: V3; s?: number; pli?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, pli = 0.06}) => {
	const geo = useMemo(() => {const g = new THREE.PlaneGeometry(0.7, 1.0, 8, 1), q = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) {const x = q.getX(i) / 0.35; q.setZ(i, -pli * x * x);} g.computeVertexNormals(); return g;}, [pli]);
	const mat = useMemo(() => new THREE.MeshStandardMaterial({map: texBulletin(), roughness: 0.95, side: THREE.FrontSide}), []);
	const dos = matUni("#efe6d0", 0.95);
	return <group position={p} rotation={r} scale={s}>
		<mesh geometry={geo} material={mat} castShadow />
		<mesh geometry={geo} material={dos} rotation={[0, Math.PI, 0]} position={[0, 0, -0.002]} />
	</group>;
};

// ================================================================ boule de riz et bento
/** Riz : grains ovales en relief sur blanc cassé. */
const matRiz = () => memoM("riz", () => {
	const t = toile("riz2", 256, 256, (g, r) => {g.fillStyle = "#fbf9f3"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) {const x = r() * 256, y = r() * 256, a = r() * 3; g.fillStyle = r() < 0.6 ? "rgba(255,255,255,0.9)" : "rgba(226,220,206,0.55)"; g.beginPath(); g.ellipse(x, y, 6, 3, a, 0, 7); g.fill(); g.strokeStyle = "rgba(205,198,182,0.35)"; g.lineWidth = 0.8; g.stroke();}});
	t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9);
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.7, emissive: "#fffaf0", emissiveIntensity: 0.12});
});
const matCoeurRiz = () => memoM("riz-coeur", () => {
	const t = toile("riz-coeur", 256, 256, (g, r) => {g.fillStyle = "#f4f0e6"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "200,190,170"},0.7)`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 7, 3.5, r() * 3, 0, 7); g.fill();} g.fillStyle = "#c8283a"; g.beginPath(); g.ellipse(128, 120, 34, 30, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,180,180,0.5)"; g.beginPath(); g.ellipse(118, 110, 10, 7, 0, 0, 7); g.fill();});
	return new THREE.MeshStandardMaterial({map: t, roughness: 0.75});
});
/** Demi-onigiri : demi-triangle arrondi extrudé, côté coupé à x = 0 (`cote` −1 gauche, +1 droite). */
const geoDemiRiz = (cote: 1 | -1) => memoG(`demi-riz${cote}`, () => {
	const sh = new THREE.Shape(), w = 0.3, h = 0.52;
	sh.moveTo(0, 0); sh.lineTo(cote * w * 0.82, 0); sh.quadraticCurveTo(cote * w, 0, cote * w * 0.94, 0.08); sh.lineTo(cote * 0.06, h - 0.05); sh.quadraticCurveTo(0, h + 0.01, 0, h); sh.lineTo(0, 0);
	const g = new THREE.ExtrudeGeometry(sh, {depth: 0.14, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.05, bevelSegments: 5, curveSegments: 8});
	g.translate(0, 0, -0.07); g.computeVertexNormals(); return g;
});
/** Boule de riz (onigiri, ~0,6 × 0,55 × 0,32 × `s`) à bande d'algue ; `casse` 0…1 = cassée en deux (les moitiés s'écartent et
 *  montrent le cœur de prune rouge) ; origine au milieu du bas, face +z. */
const geoCassure = (cote: 1 | -1) => memoG(`cassure-riz${cote}`, () => {
	const sh = new THREE.Shape(), n = 14, J = [0.9, 1.1, 0.8, 1.2, 1.0, 0.85, 1.15, 0.95, 1.1, 0.8, 1.2, 0.9, 1.05, 0.85];
	sh.moveTo(-0.15, 0.0);
	for (let i = 0; i <= n; i++) {const u = i / n, x = -0.15 + 0.3 * u, y = 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.05)) * 0.9 * (1 - 0.35 * Math.abs(u - 0.5)) * J[i % J.length] + 0.02; sh.lineTo(x, i === 0 || i === n ? 0.0 : y);}
	sh.lineTo(-0.15, 0);
	return new THREE.ShapeGeometry(sh);
});
/** `glisse` (≥ 0) : la moitié gauche (x local −) glisse de `glisse` vers −x après la cassure. Cassées, les moitiés sont moins hautes
 *  (écrasées à 60 %), couchées vers l'extérieur, et montrent une cassure blanche irrégulière (pas de prune). */
export const BouleRiz: React.FC<{p?: V3; r?: V3; s?: number; casse?: number; glisse?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, casse = 0, glisse = 0}) => {
	const k = cl(casse), nori = matUni("#1e2a22", 0.6), riz = matRiz();
	const moitie = (c: 1 | -1) => (
		<group position={[c * 0.3 * k - (c < 0 ? glisse : 0), 0, c < 0 ? 0.08 * glisse : 0]} rotation={[0, -c * 0.62 * k + (c < 0 ? 0.3 * glisse : 0), -c * 0.1 * k]} scale={[1, 1 - 0.1 * k, 1]}>
			<mesh geometry={geoDemiRiz(c)} material={riz} castShadow />
			<mesh geometry={geoCassure(c)} material={riz} position={[-c * 0.006, 0.0, 0]} rotation={[0, -c * Math.PI / 2, 0]} scale={k > 0.02 ? [1.2, 1, 1] : [0.0001, 0.0001, 0.0001]} />
			<mesh geometry={memoG("prune-riz", () => new THREE.SphereGeometry(0.1, 12, 10))} material={matUni("#c8283a", 0.5)} position={[-c * 0.03, 0.22, 0]} scale={k > 0.02 ? [0.3, 1, 1] : [0.0001, 0.0001, 0.0001]} />
			<mesh geometry={boite(0.3, 0.2, 0.33)} material={nori} position={[c * 0.15, 0.1, 0]} />
		</group>
	);
	return <group position={p} rotation={r} scale={s}>{moitie(-1)}{moitie(1)}</group>;
};
/** Bento laqué (1,2 × 0,36 × 0,8 × `s`) : riz à la prune, omelette roulée, saucisses en pieuvre, brocoli, salade ; `couvercle` 0…1 = ouvert. */
export const Bento: React.FC<{p?: V3; r?: V3; s?: number; couvercle?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, couvercle = 1}) => {
	const laque = matUni("#7a1424", 0.25, 0.1), noir = matUni("#1a1214", 0.3), riz = matRiz();
	return <group position={p} rotation={r} scale={s}>
		<mesh geometry={boite(1.2, 0.3, 0.8)} material={laque} position={[0, 0.15, 0]} castShadow />
		<mesh geometry={boite(1.12, 0.05, 0.72)} material={noir} position={[0, 0.27, 0]} />
		<mesh geometry={boite(0.04, 0.12, 0.72)} material={laque} position={[0.05, 0.32, 0]} />
		<mesh geometry={boite(0.5, 0.1, 0.68)} material={riz} position={[-0.29, 0.32, 0]} />
		<mesh material={matUni("#c8283a", 0.5)} position={[-0.29, 0.38, 0]}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
		{[0, 1, 2].map((i) => <mesh key={i} geometry={boite(0.16, 0.12, 0.2)} material={matUni("#f2c83a", 0.6)} position={[0.22 + i * 0.17, 0.34, -0.18]} castShadow />)}
		{[0, 1].map((i) => <mesh key={i} material={matUni("#d84a3a", 0.5)} position={[0.25 + i * 0.22, 0.35, 0.16]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.09, 0.2, 8]} /></mesh>)}
		{[0, 1, 2].map((i) => <mesh key={i} material={matUni(i % 2 ? "#3a8a3a" : "#4aa040", 0.8)} position={[0.42 + (i % 2) * 0.08, 0.4, 0.1 + i * 0.06]}><icosahedronGeometry args={[0.07, 0]} /></mesh>)}
		<mesh geometry={boite(0.02, 0.1, 0.6)} material={matUni("#5aa83a", 0.7, 0, 0, true)} position={[0.12, 0.34, 0]} rotation={[0, 0, 0.3]} />
		<group position={[0, 0.3, -0.4]} rotation={[-cl(couvercle) * 1.9, 0, 0]}><mesh geometry={boite(1.22, 0.08, 0.82)} material={laque} position={[0, 0.04, 0.41]} castShadow /></group>
	</group>;
};

// ================================================================ jauge « POUVOIR » (2D, au-dessus du rendu)
/** Jauge 2D façon interface de jeu : cadre doré, « POUVOIR », valeur en %, barre rouge-or ; `valeur` 0…100, `saut` 0…1 = la jauge
 *  tressaute et flashe (au passage 1 % → 10 %), position en px du coin haut gauche (`x`, `y`), `echelle`. */
export const JaugePouvoir: React.FC<{valeur: number; x?: number; y?: number; echelle?: number; saut?: number}> = ({valeur, x = 48, y = 230, echelle = 1, saut = 0}) => {
	const v = Math.max(0, Math.min(100, valeur)), sh = saut > 0 ? Math.sin(saut * 40) * 6 * (1 - saut) : 0;
	return (
		<div style={{position: "absolute", left: x + sh, top: y, transform: `scale(${echelle * (1 + 0.12 * Math.sin(Math.PI * Math.min(1, saut)))})`, transformOrigin: "left top", fontFamily: "Outfit, sans-serif", fontWeight: 900}}>
			<div style={{width: 330, whiteSpace: "nowrap", padding: "10px 14px 12px", borderRadius: 10, background: "linear-gradient(#2a1a14ee, #140c0aee)", border: "4px solid #e8b448", boxShadow: "0 0 0 2px #6a4410, 0 6px 14px rgba(0,0,0,0.45)"}}>
				<div style={{display: "flex", alignItems: "baseline", gap: 10, color: "#fff4e0", fontSize: 34, letterSpacing: 1, lineHeight: 1}}>
					<span style={{color: "#ffd25a"}}>☀</span><span>POUVOIR</span><span style={{marginLeft: "auto", color: saut > 0 ? "#ffd25a" : "#ff4a3a", fontSize: 38}}>{Math.round(v)} %</span>
				</div>
				<div style={{marginTop: 10, height: 16, borderRadius: 8, background: "#3a1a14", border: "2px solid #8a5a1a", overflow: "hidden"}}>
					<div style={{width: `${Math.max(2.5, v)}%`, height: "100%", background: "linear-gradient(90deg, #ff3a2a, #ffb02a)", boxShadow: saut > 0 ? "0 0 12px #ffd25a" : undefined}} />
				</div>
			</div>
		</div>
	);
};
