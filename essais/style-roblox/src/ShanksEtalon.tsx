// Étalon Three.js (22/11/2026, demande de Sacha) : reproduire une image de la vidéo One Piece de référence
// (yougplat, 26,5 s : l'homme aux cheveux rouges sur le ponton) le plus fidèlement possible, pour juger si Three.js
// peut atteindre leur qualité avant de choisir entre Three.js et Roblox Studio. Image de travail, jamais publiée.
// Rendu : ../../node_modules/.bin/remotion still src/index.ts ShanksEtalon out/shanks-etalon.png
import React, {useEffect, useMemo} from "react";
import {AbsoluteFill} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useFrame, useThree} from "@react-three/fiber";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {EffectComposer} from "three/examples/jsm/postprocessing/EffectComposer.js";
import {RenderPass} from "three/examples/jsm/postprocessing/RenderPass.js";
import {UnrealBloomPass} from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import {BokehPass} from "three/examples/jsm/postprocessing/BokehPass.js";
import {OutputPass} from "three/examples/jsm/postprocessing/OutputPass.js";

const L = 720, H = 1280;
const rad = THREE.MathUtils.degToRad;
const rnd = (i: number, s: number) => {
	const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const toile = (l: number, h: number, dessin: (g: CanvasRenderingContext2D) => void, repete?: [number, number]) => {
	const c = document.createElement("canvas");
	c.width = l; c.height = h;
	dessin(c.getContext("2d")!);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
	if (repete) {t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repete[0], repete[1]);}
	return t;
};
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({roughness: 0.55, ...o});

// ---------------------------------------------------------------- couleurs relevées sur la référence
const PEAU = "#f6dcb6";
const BLANC = "#fbf3e4";
const SHORT = "#a8521c";
const ROUGE = "#ff1a00";

// ---------------------------------------------------------------- textures
// chemise : col ouvert en V qui montre la peau, plis bruns
const CHEMISE_DEVANT = () => toile(256, 256, (g) => {
	g.fillStyle = BLANC; g.fillRect(0, 0, 256, 256);
	g.fillStyle = PEAU;
	g.beginPath(); g.moveTo(96, 0); g.lineTo(160, 0); g.lineTo(138, 120); g.lineTo(122, 128); g.closePath(); g.fill();
	g.strokeStyle = "#7c5a3c"; g.lineWidth = 7; g.lineJoin = "round";
	g.beginPath(); g.moveTo(80, 0); g.lineTo(100, 30); g.lineTo(122, 130); g.lineTo(140, 118); g.lineTo(166, 4); g.stroke();
	g.strokeStyle = "rgba(124,90,60,0.55)"; g.lineWidth = 5;
	g.beginPath(); g.moveTo(122, 130); g.lineTo(118, 175); g.stroke();
	g.fillStyle = "rgba(180,150,120,0.18)"; g.fillRect(0, 226, 256, 30);
});
// jambes : short marron (assombri à la ceinture), jambes nues dessous
const JAMBE = (cote: boolean) => toile(128, 256, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 128);
	d.addColorStop(0, "#7a3812"); d.addColorStop(0.25, SHORT); d.addColorStop(1, "#b65e22");
	g.fillStyle = d; g.fillRect(0, 0, 128, 132);
	g.fillStyle = "#6a3010"; g.fillRect(0, 124, 128, 8);
	g.fillStyle = PEAU; g.fillRect(0, 132, 128, 124);
	if (cote) {g.fillStyle = "rgba(90,40,10,0.25)"; g.fillRect(0, 0, 10, 132);}
});
// paille tressée serrée
const PAILLE = () => toile(256, 256, (g) => {
	g.fillStyle = "#f0b22a"; g.fillRect(0, 0, 256, 256);
	for (let y = 0; y < 256; y += 6) for (let x = 0; x < 256; x += 6) {
		const v = rnd(x, y);
		g.fillStyle = (x / 6 + y / 6) % 2 ? `rgba(255,215,120,${0.35 + v * 0.3})` : `rgba(140,90,20,${0.25 + v * 0.3})`;
		g.fillRect(x, y, 6, 3); g.fillRect(x + ((y / 6) % 2 ? 3 : 0), y + 3, 3, 3);
	}
}, [6, 6]);
// visage : yeux fermés en arcs avec cils, grand sourire blanc cerclé de noir (trait fin, comme le décalque d'origine)
const VISAGE = () => toile(1024, 512, (g) => {
	g.clearRect(0, 0, 1024, 512);
	g.strokeStyle = "#16120f"; g.lineCap = "round"; g.lineJoin = "round";
	// yeux fermés « ∩ » (centre de la face = x 512)
	for (const x of [432, 592]) {
		g.lineWidth = 6;
		g.beginPath(); g.arc(x, 212, 34, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
		g.lineWidth = 4;
		for (const a of [1.2, 1.5, 1.8]) {const ax = x + Math.cos(Math.PI * a) * 34, ay = 212 + Math.sin(Math.PI * a) * 34; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + Math.cos(Math.PI * a) * 12, ay + Math.sin(Math.PI * a) * 12); g.stroke();}
	}
	// sourire : forme en D blanche, bord noir
	g.fillStyle = "#ffffff"; g.lineWidth = 6;
	g.beginPath(); g.moveTo(436, 290); g.quadraticCurveTo(512, 302, 590, 286); g.quadraticCurveTo(570, 372, 512, 376); g.quadraticCurveTo(452, 372, 436, 290); g.closePath();
	g.fill(); g.stroke();
	g.lineWidth = 3; g.beginPath(); g.moveTo(446, 318); g.quadraticCurveTo(512, 330, 578, 314); g.stroke();
});
const PLANCHES = () => toile(512, 512, (g) => {
	for (let i = 0; i < 8; i++) {
		const v = rnd(i, 7);
		g.fillStyle = `rgb(${205 + v * 30},${105 + v * 25},${35 + v * 12})`; g.fillRect(0, i * 64, 512, 58);
		g.fillStyle = "rgba(255,200,140,0.25)"; g.fillRect(0, i * 64 + 4, 512, 6);
		g.fillStyle = "#4a2410"; g.fillRect(0, i * 64 + 58, 512, 6);
		g.fillStyle = "rgba(80,40,10,0.35)"; g.fillRect(rnd(i, 3) * 400, i * 64 + 20, 30, 4); g.fillRect(rnd(i, 5) * 400, i * 64 + 38, 50, 3);
		g.fillStyle = "#4a2410"; g.fillRect(rnd(i, 9) * 512, i * 64, 5, 58);
	}
}, [1.4, 3.2]);
const CIEL = () => toile(512, 1024, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 1024);
	d.addColorStop(0, "#3b86d8"); d.addColorStop(0.55, "#86b9e6"); d.addColorStop(1, "#f3dcc0");
	g.fillStyle = d; g.fillRect(0, 0, 512, 1024);
	for (let i = 0; i < 26; i++) {
		const x = rnd(i, 1) * 512, y = 120 + rnd(i, 2) * 520, r = 40 + rnd(i, 3) * 90;
		const n = g.createRadialGradient(x, y, 0, x, y, r);
		n.addColorStop(0, "rgba(255,246,232,0.95)"); n.addColorStop(0.6, "rgba(250,232,210,0.6)"); n.addColorStop(1, "rgba(250,232,210,0)");
		g.fillStyle = n; g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.7, 0, 0, Math.PI * 2); g.fill();
	}
});

// ---------------------------------------------------------------- géométries
// tête Roblox classique : cylindre aux bords arrondis (profil tourné)
const teteClassique = () => {
	const pts: THREE.Vector2[] = [];
	const R = 0.62, h = 0.6, r = 0.24;
	pts.push(new THREE.Vector2(0, -h));
	for (let i = 0; i <= 8; i++) {const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(R - r + Math.cos(a) * r, -h + r + Math.sin(a) * r));}
	for (let i = 0; i <= 8; i++) {const a = (i / 8) * (Math.PI / 2); pts.push(new THREE.Vector2(R - r + Math.cos(a) * r, h - r + Math.sin(a) * r));}
	pts.push(new THREE.Vector2(0, h));
	return new THREE.LatheGeometry(pts, 48);
};
// bord du chapeau : disque légèrement tombant
const bordChapeau = () => {
	const pts: THREE.Vector2[] = [];
	for (let i = 0; i <= 12; i++) {const x = 0.55 + (i / 12) * 0.95; pts.push(new THREE.Vector2(x, -0.12 * Math.pow(i / 12, 2)));}
	for (let i = 12; i >= 0; i--) {const x = 0.55 + (i / 12) * 0.95; pts.push(new THREE.Vector2(x, -0.12 * Math.pow(i / 12, 2) + 0.06));}
	return new THREE.LatheGeometry(pts, 64);
};
const calotte = () => {
	const pts: THREE.Vector2[] = [new THREE.Vector2(0.66, 0)];
	for (let i = 0; i <= 10; i++) {const a = (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(0.6 * Math.cos(a) + 0.02, 0.5 + 0.18 * Math.sin(a)));}
	pts.push(new THREE.Vector2(0, 0.68));
	return new THREE.LatheGeometry(pts, 48);
};
// une mèche : lame fine et pointue (pyramide aplatie)
const lame = new THREE.ConeGeometry(1, 1, 4, 1);
lame.translate(0, -0.5, 0); // pointe en bas, base à l'origine

// ---------------------------------------------------------------- le personnage
const Shanks: React.FC = () => {
	const m = useMemo(() => {
		const blanc = std({color: BLANC, roughness: 0.5});
		const peau = std({color: PEAU, roughness: 0.45});
		const devant = std({map: CHEMISE_DEVANT(), roughness: 0.5});
		const jambeF = std({map: JAMBE(false), roughness: 0.55});
		const jambeC = std({map: JAMBE(true), roughness: 0.55});
		const shortHaut = std({color: "#7a3812"});
		const paille = std({map: PAILLE(), roughness: 0.85, color: "#ffffff"});
		const rouge = std({color: ROUGE, roughness: 0.5, emissive: "#ff2200", emissiveIntensity: 0.32});
		const visage = new THREE.MeshBasicMaterial({map: VISAGE(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2});
		return {blanc, peau, devant, jambeF, jambeC, shortHaut, paille, rouge, visage,
			torse: [blanc, blanc, blanc, blanc, devant, blanc],
			bras: [blanc, blanc, blanc, peau, blanc, blanc],
			jambe: [jambeC, jambeC, shortHaut, peau, jambeF, jambeF]};
	}, []);
	const geo = useMemo(() => ({
		torse: new RoundedBoxGeometry(2, 2, 1, 2, 0.03),
		membre: new RoundedBoxGeometry(1, 2, 1, 2, 0.03),
		tete: teteClassique(),
		faceCyl: new THREE.CylinderGeometry(0.626, 0.626, 1.0, 48, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
		bord: bordChapeau(), calotte: calotte(),
	}), []);
	// mèches : lames rouges qui tombent (frange sur le front, longues mèches sur les côtés jusqu'à la mâchoire, masse derrière)
	const meches = useMemo(() => {
		const out: {p: [number, number, number]; r: [number, number, number]; s: [number, number, number]}[] = [];
		const ajoute = (x: number, y: number, z: number, ry: number, rx: number, rz: number, w: number, l: number) =>
			out.push({p: [x, y, z], r: [rx, ry, rz], s: [w, l, 0.05]});
		// frange : de gauche à droite sur le front, pointes vers le bas, un peu écartées
		for (let i = 0; i < 16; i++) {
			const u = i / 15 - 0.5; // -0.5 .. 0.5
			const a = u * 2.2;
			ajoute(Math.sin(a) * 0.62, 0.6 + rnd(i, 1) * 0.05, Math.cos(a) * 0.62 + 0.02, a, -0.22 - rnd(i, 2) * 0.2, u * 0.9 + (rnd(i, 3) - 0.5) * 0.5,
				0.14 + rnd(i, 4) * 0.08, 0.2 + rnd(i, 5) * 0.16 + (Math.abs(u) > 0.3 ? 0.35 : 0));
		}
		// côtés : longues mèches jusqu'à la mâchoire
		for (const cote of [-1, 1]) for (let i = 0; i < 11; i++) {
			const a = cote * (1.0 + i * 0.12) + (rnd(i, 6) - 0.5) * 0.1;
			ajoute(Math.sin(a) * 0.64, 0.5 + rnd(i, 7) * 0.08, Math.cos(a) * 0.64, a, -0.08 - rnd(i, 8) * 0.15, cote * (0.3 + rnd(i, 9) * 0.55),
				0.11 + rnd(i, 10) * 0.07, 0.75 + rnd(i, 11) * 0.45);
		}
		// derrière : masse
		for (let i = 0; i < 14; i++) {
			const a = Math.PI + (i / 13 - 0.5) * 2.2;
			ajoute(Math.sin(a) * 0.6, 0.5, Math.cos(a) * 0.6, a, 0.15 + rnd(i, 12) * 0.2, (rnd(i, 13) - 0.5) * 0.6, 0.2, 0.8 + rnd(i, 14) * 0.4);
		}
		// dessus : couche plaquée qui sort de sous le chapeau
		for (let i = 0; i < 12; i++) {
			const a = (i / 12) * Math.PI * 2;
			ajoute(Math.sin(a) * 0.35, 0.68, Math.cos(a) * 0.35, a, -1.1 - rnd(i, 15) * 0.3, (rnd(i, 16) - 0.5) * 0.4, 0.22, 0.55);
		}
		return out;
	}, []);
	return (
		// pieds en y = 0 ; il regarde +Z, légèrement tourné vers la gauche de l'image
		<group rotation={[0, rad(-14), 0]}>
			<mesh geometry={geo.membre} material={m.jambe} position={[-0.5, 1, 0]} castShadow receiveShadow />
			<mesh geometry={geo.membre} material={m.jambe} position={[0.5, 1, 0]} castShadow receiveShadow />
			<mesh geometry={geo.torse} material={m.torse} position={[0, 3, 0]} castShadow receiveShadow />
			{/* bras droit (à gauche de l'image) tendu vers l'avant */}
			<group position={[-1.5, 3.85, 0]} rotation={[rad(-48), rad(0), rad(-14)]}>
				<mesh geometry={geo.membre} material={m.bras} position={[0, -0.85, 0]} castShadow receiveShadow />
			</group>
			<group position={[1.5, 3.85, 0]} rotation={[rad(6), 0, rad(4)]}>
				<mesh geometry={geo.membre} material={m.bras} position={[0, -0.85, 0]} castShadow receiveShadow />
			</group>
			{/* tête, un peu levée et penchée (il rit) */}
			<group position={[0, 4.0, 0]} rotation={[rad(-10), rad(8), rad(-6)]}>
				<group position={[0, 0.62, 0]}>
					<mesh geometry={geo.tete} material={m.peau} castShadow receiveShadow />
					<mesh geometry={geo.faceCyl} material={m.visage} position={[0, -0.02, 0]} />
					{/* calotte de cheveux sous le chapeau */}
					<mesh material={m.rouge} position={[0, 0.36, -0.04]} scale={[1.08, 0.5, 1.08]} castShadow><sphereGeometry args={[0.64, 24, 16]} /></mesh>
					{meches.map((h, i) => <mesh key={i} geometry={lame} material={m.rouge} position={h.p} rotation={h.r} scale={h.s} castShadow />)}
					{/* chapeau de paille basculé vers l'arrière */}
					<group position={[0.05, 0.58, -0.22]} rotation={[rad(-28), 0, rad(-10)]} scale={0.92}>
						<mesh geometry={geo.bord} material={m.paille} castShadow receiveShadow />
						<mesh geometry={geo.calotte} material={m.paille} castShadow />
					</group>
				</group>
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- décor : le ponton
const Decor: React.FC = () => {
	const m = useMemo(() => ({
		planches: std({map: PLANCHES(), roughness: 0.7}),
		bois: std({color: "#8a4e24", roughness: 0.8}),
		noir: std({color: "#151517", roughness: 0.6}),
		mur: std({color: "#efe6d2", roughness: 0.9}),
		montagne: std({color: "#b9ada0", roughness: 1, flatShading: true}),
		mer: std({color: "#2fc0cf", roughness: 0.15, metalness: 0.1, emissive: "#1aa0b5", emissiveIntensity: 0.25}),
		toit: std({color: "#c8563a", roughness: 0.8}),
	}), []);
	return (
		<group>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={m.planches} receiveShadow><planeGeometry args={[14, 30]} /></mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, -60]} material={m.mer}><planeGeometry args={[600, 120]} /></mesh>
			<mesh position={[-3.4, 0.75, 1.6]} material={m.noir} castShadow><cylinderGeometry args={[0.42, 0.42, 1.5, 24]} /></mesh>
			{/* mur et caisse à droite */}
			<mesh position={[5.6, 2.5, -1]} material={m.mur} castShadow receiveShadow><boxGeometry args={[3, 5, 10]} /></mesh>
			<mesh position={[4.6, 0.6, 1.5]} material={m.bois} castShadow receiveShadow><boxGeometry args={[1.6, 1.2, 3]} /></mesh>
			<mesh position={[4.0, 1.3, -3]} material={m.bois} castShadow><boxGeometry args={[0.35, 2.6, 0.35]} /></mesh>
			{/* montagnes, maisons au loin */}
			{[[-30, -70, 30], [-14, -85, 36], [-44, -60, 22], [6, -95, 28]].map(([x, z, h], i) =>
				<mesh key={i} position={[x, h / 2 - 1.2, z]} rotation={[0, 0.6 + i, 0]} material={m.montagne}><coneGeometry args={[h * 0.62, h, 4]} /></mesh>)}
			{[[-16, -34], [-12, -40], [-20, -44]].map(([x, z], i) => (
				<group key={i} position={[x, -1.2, z]}>
					<mesh material={m.mur} position={[0, 2, 0]}><boxGeometry args={[4, 4, 4]} /></mesh>
					<mesh material={m.toit} position={[0, 4.4, 0]}><boxGeometry args={[4.6, 0.8, 4.6]} /></mesh>
				</group>
			))}
		</group>
	);
};

// ---------------------------------------------------------------- lumière, caméra, post-traitement
const Plateau: React.FC = () => {
	const {gl, scene, camera, size} = useThree();
	const fond = useMemo(() => CIEL(), []);
	scene.background = fond;
	const soleil = useMemo(() => {
		const d = new THREE.DirectionalLight("#ffc98a", 4.2);
		d.position.set(-9, 11, -8); d.castShadow = true; d.shadow.mapSize.set(2048, 2048);
		const s = d.shadow.camera as THREE.OrthographicCamera;
		s.left = -10; s.right = 10; s.top = 10; s.bottom = -10; s.near = 1; s.far = 60;
		d.shadow.bias = -0.0005; d.shadow.normalBias = 0.03;
		return d;
	}, []);
	const face = useMemo(() => {const d = new THREE.DirectionalLight("#ffd9a8", 2.1); d.position.set(-3, 8, 12); return d;}, []);
	useEffect(() => {
		gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.18;
		const c = camera as THREE.PerspectiveCamera;
		c.position.set(1.4, 3.3, 10.4); c.lookAt(0.2, 3.25, 0); c.fov = 42; c.near = 0.1; c.far = 900; c.updateProjectionMatrix();
	}, [gl, camera]);
	const composer = useMemo(() => {
		const comp = new EffectComposer(gl);
		comp.setSize(size.width, size.height);
		comp.addPass(new RenderPass(scene, camera));
		comp.addPass(new BokehPass(scene, camera, {focus: 10.2, aperture: 0.006, maxblur: 0.016}));
		comp.addPass(new UnrealBloomPass(new THREE.Vector2(size.width, size.height), 0.45, 0.6, 0.86));
		comp.addPass(new OutputPass());
		return comp;
	}, [gl, scene, camera, size]);
	useFrame(() => {
		const c = camera as THREE.PerspectiveCamera;
		c.position.set(1.4, 3.3, 10.4); c.lookAt(0.2, 3.25, 0); c.fov = 42; c.updateProjectionMatrix();
		composer.render();
	}, 1);
	return (<><primitive object={soleil} /><primitive object={face} /><hemisphereLight args={["#fff0dc", "#e8954a", 1.35]} /><ambientLight intensity={0.35} /></>);
};

export const ShanksEtalon: React.FC = () => (
	<AbsoluteFill style={{backgroundColor: "#86b9e6"}}>
		<ThreeCanvas width={L} height={H} shadows dpr={1} gl={{antialias: true}}>
			<Plateau /><Decor /><Shanks />
		</ThreeCanvas>
	</AbsoluteFill>
);
export const TAILLE_SE = {L, H};
