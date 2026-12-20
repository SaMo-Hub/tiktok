// Oiseaux cubiques t4 (19/12/2026, nés de « La minute grise », ville-absurde) : pigeon des villes et coq de basse-cour.
// Aucune dépendance à un fichier de chaîne : three + react seulement. Repère commun : pattes au sol à y = 0, avant vers +z.
// Blocs à coins adoucis (comme le kit R6), une teinte par pièce, plumes peintes en aplats ; yeux ronds à reflet (lisibles de loin).
//  - `Pigeon` (~1,1 de long, ~0,95 de haut) : `marche` (tête qui va et vient, pattes), `chute` = s depuis qu'il s'endort : yeux qui
//    se ferment, tête qui pique, puis bascule sur le dos pattes en l'air avec un petit rebond (1,2 s en tout).
//  - `Coq` (~2,2 de haut avec la crête) : `gonfle` (poitrail bombé, cou tendu), `bec` (bec ouvert), `toile` (toile d'araignée entre
//    le bec et la crête), `paupiere` (paupières mi-closes, blasé ; 1 = fermées : clignement lent).
import React, {useMemo} from "react";
import * as THREE from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

type V3 = [number, number, number];
const rad = THREE.MathUtils.degToRad;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const cacheM = new Map<string, THREE.Material>();
const mat = (c: string, rough = 0.75, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => {
	const k = `${c}|${rough}|${JSON.stringify(o)}`;
	let m = cacheM.get(k);
	if (!m) {m = new THREE.MeshPhysicalMaterial({color: c, roughness: rough, ...o}); cacheM.set(k, m);}
	return m;
};
const cacheG = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r = 0.06) => {
	const k = `${w},${h},${d},${r}`;
	let g = cacheG.get(k);
	if (!g) {g = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)); cacheG.set(k, g);}
	return g;
};
const cacheT = new Map<string, THREE.CanvasTexture>();
const toile = (k: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void) => {
	let t = cacheT.get(k);
	if (!t) {const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cacheT.set(k, t);}
	return t;
};

/** Œil rond : iris coloré, pupille, reflet, paupière (gris) qui descend avec `ferme` 0…1 ; posé sur une face latérale (`k` = côté). */
const Oeil: React.FC<{p: V3; k: number; r: number; iris: string; ferme: number; peau: string}> = ({p, k, r, iris, ferme, peau}) => (
	<group position={p} rotation={[0, k * Math.PI / 2, 0]}>
		<mesh material={mat(iris, 0.3)}><circleGeometry args={[r, 20]} /></mesh>
		<mesh material={mat("#0c0a0a", 0.2)} position={[0, 0, 0.002]}><circleGeometry args={[r * 0.5, 16]} /></mesh>
		<mesh material={mat("#ffffff", 0.2)} position={[r * 0.28, r * 0.3, 0.004]}><circleGeometry args={[r * 0.2, 10]} /></mesh>
		{/* paupière : demi-disque du haut qui descend (couvre tout à 1) */}
		{ferme > 0.02 && <mesh material={mat(peau, 0.8)} position={[0, r * (1 - ferme), 0.006]}><planeGeometry args={[r * 2.3, r * 2 * ferme + 0.002]} /></mesh>}
		{ferme > 0.02 && <mesh material={mat("#1c1818", 0.6)} position={[0, r * (1 - 2 * ferme), 0.008]}><planeGeometry args={[r * 2.2 * Math.sqrt(1 - Math.min(0.99, (1 - 2 * ferme) ** 2)), 0.016]} /></mesh>}
	</group>
);

// ================================================================ le pigeon
const PIG = {gris: "#8e97aa", fonce: "#5e6678", tete: "#727c90", bec: "#3a3436", cire: "#ece8e0", patte: "#d0605a", iris: "#f08a2a", barre: "#2c3040"};
const texCou = () => toile("pigeon-cou", 64, 128, (g) => {const d = g.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, "#727c90"); d.addColorStop(0.3, "#4e8a6c"); d.addColorStop(0.65, "#7a5a9a"); d.addColorStop(1, "#8e97aa"); g.fillStyle = d; g.fillRect(0, 0, 64, 128);});
/** Pose du pigeon qui s'endort : yeux, tête, bascule (rad), hauteur du corps. */
const poseChute = (c: number) => {
	if (c < 0) return {ferme: 0, nez: 0, bascule: 0, dy: 0, raide: 0};
	const ferme = cl(c / 0.25), nez = cl(c / 0.3) * (1 - cl((c - 0.35) / 0.2));
	const u = cl((c - 0.32) / 0.38), e = u < 1 ? 1 - (1 - u) ** 3 : 1;
	const apres = c - 0.7, rebond = apres > 0 ? 0.14 * Math.abs(Math.sin(apres * 11)) * Math.exp(-apres * 5) : 0;
	return {ferme, nez, bascule: Math.PI * e, dy: -0.2 * e + rebond, raide: cl((c - 0.45) / 0.2)};
};
/** @brique objets — pigeon cubique t4 (gris-bleu, cou irisé vert et violet, ailes à deux barres sombres, bec à cire blanche, œil orange, pattes roses) ; pattes à y 0, avant +z, ~1,1 de long ; `t` (s), `marche` 0…1 (pas et tête qui va et vient), `chute` = s depuis qu'il s'endort (< 0 : éveillé) : yeux fermés, tête qui pique, bascule sur le dos pattes en l'air et petit rebond, `s`, `graine` */
export const Pigeon: React.FC<{p?: V3; ry?: number; s?: number; t?: number; marche?: number; chute?: number; graine?: number}> = ({p = [0, 0, 0], ry = 0, s = 1, t = 0, marche = 0, chute = -1, graine = 0}) => {
	const ph = t * 9 + graine, m = cl(marche), C = poseChute(chute);
	const vif = chute < 0 ? 1 : 0;
	const hoche = vif * (m * 0.09 * Math.sin(ph) + (1 - m) * 0.02 * Math.sin(t * 2.3 + graine));
	const coup = vif * (1 - m) * 6 * Math.sin(t * 1.7 + graine);
	const jA = vif * m * 32 * Math.sin(ph / 2), jB = -jA;
	const raide = C.raide, patte = (a: number) => rad(a * (1 - raide));
	const couM = useMemo(() => new THREE.MeshPhysicalMaterial({map: texCou(), roughness: 0.4, clearcoat: 0.8, sheen: 1, sheenColor: new THREE.Color("#7affc0")}), []);
	const Patte: React.FC<{x: number; a: number}> = ({x, a}) => (
		<group position={[x, 0.3, 0.02]} rotation={[a + rad(-12 * raide), 0, 0]}>
			<mesh geometry={rbox(0.07, 0.3, 0.07, 0.025)} material={mat(PIG.patte, 0.6)} position={[0, -0.15, 0]} castShadow />
			{[-0.06, 0, 0.06].map((dx, i) => <mesh key={i} geometry={rbox(0.04, 0.03, 0.14, 0.012)} material={mat(PIG.patte, 0.6)} position={[dx * 0.9, -0.3, 0.05]} rotation={[0, dx * 4, 0]} />)}
			<mesh geometry={rbox(0.04, 0.03, 0.08, 0.012)} material={mat(PIG.patte, 0.6)} position={[0, -0.3, -0.05]} />
		</group>
	);
	return (<group position={p} rotation={[0, rad(ry), 0]} scale={s}>
		{/* pivot de la bascule : centre du corps */}
		<group position={[0, 0.52 + C.dy, 0]} rotation={[-C.bascule, 0, 0]}>
			<group position={[0, -0.52, 0]}>
				<mesh geometry={rbox(0.54, 0.48, 0.84, 0.18)} material={mat(PIG.gris, 0.8)} position={[0, 0.52, -0.02]} castShadow receiveShadow />
				<mesh geometry={rbox(0.44, 0.3, 0.5, 0.12)} material={mat("#a2aabb", 0.85)} position={[0, 0.38, 0.08]} />
				{/* ailes repliées : plumes étagées (couvertures grises, deux rangs à barre sombre, rémiges plus foncées qui se croisent sur le dos) */}
				{[-1, 1].map((k) => <group key={k} position={[k * 0.275, 0.6, 0.08]} rotation={[rad(-9), k * rad(4), 0]}>
					<mesh geometry={rbox(0.07, 0.24, 0.42, 0.06)} material={mat(PIG.gris, 0.8)} position={[k * 0.01, 0, 0]} castShadow />
					{/* deux barres alaires : bouts de plumes sombres, fins, posés à plat sur l'aile */}
					{[0, 1].map((j) => <mesh key={j} geometry={rbox(0.03, 0.045, 0.3 - j * 0.05, 0.02)} material={mat("#3c4252", 0.75)} position={[k * 0.028, -0.05 - j * 0.08, -0.1 - j * 0.04]} rotation={[rad(-8), 0, 0]} />)}
					{[0, 1, 2, 3].map((j) => <mesh key={"r" + j} geometry={rbox(0.05, 0.08, 0.5, 0.035)} material={mat(j % 2 ? PIG.fonce : "#666e82", 0.75)} position={[k * (0.02 - j * 0.012), -0.02 - j * 0.045, -0.32 - j * 0.03]} rotation={[rad(-6 - j * 3), k * rad(-6 - j * 2), 0]} castShadow />)}
				</group>)}
				{/* queue en éventail : sept rectrices, bande sombre au bout */}
				<group position={[0, 0.56, -0.4]} rotation={[rad(12), 0, 0]}>
					{[-3, -2, -1, 0, 1, 2, 3].map((j) => <group key={j} rotation={[0, rad(j * 15), 0]}>
						<mesh geometry={rbox(0.13, 0.035, 0.42, 0.03)} material={mat(PIG.gris, 0.8)} position={[0, Math.abs(j) * -0.006, -0.21]} castShadow />
						<mesh geometry={rbox(0.132, 0.037, 0.08, 0.02)} material={mat(PIG.barre, 0.8)} position={[0, Math.abs(j) * -0.006, -0.39]} />
					</group>)}
				</group>
				{/* cou irisé et tête */}
				<group position={[0, 0.66, 0.28 + hoche]} rotation={[rad(20 * C.nez + (1 - vif) * 10 + 32 * C.bascule / Math.PI), rad(coup), 0]}>
					<mesh geometry={rbox(0.4, 0.36, 0.36, 0.14)} material={couM} position={[0, 0.06, 0]} castShadow />
					<group position={[0, 0.3, 0.1]}>
						<mesh geometry={rbox(0.32, 0.3, 0.34, 0.12)} material={mat(PIG.tete, 0.8)} castShadow />
						<mesh geometry={rbox(0.08, 0.06, 0.17, 0.02)} material={mat(PIG.bec, 0.5)} position={[0, -0.04, 0.24]} />
						<mesh geometry={rbox(0.1, 0.05, 0.06, 0.02)} material={mat(PIG.cire, 0.7)} position={[0, -0.005, 0.18]} />
						{[-1, 1].map((k) => <Oeil key={k} p={[k * 0.161, 0.03, 0.05]} k={k} r={0.055} iris={PIG.iris} ferme={C.ferme} peau={PIG.tete} />)}
					</group>
				</group>
				<Patte x={-0.12} a={patte(jA)} />
				<Patte x={0.12} a={patte(jB)} />
			</group>
		</group>
	</group>);
};

// ================================================================ le coq
const COQ = {corps: "#9a3e22", poitrail: "#2e221c", camail: "#e8a03a", camail2: "#c8741e", aile: "#6a2a18", miroir: "#1e4a52", queue: "#14302c", crete: "#d42424", bec: "#e8c050", patte: "#e0b040", iris: "#f2a020", peau: "#c83a2a"};
const texCamail = () => toile("coq-camail", 128, 128, (g) => {const d = g.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, "#e4a24a"); d.addColorStop(1, "#cf7f2c"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);
	// quelques pointes de plumes au bas du camail, sans plus
	g.fillStyle = "#b8661f"; for (let x = 0; x < 140; x += 26) {g.beginPath(); g.moveTo(x - 11, 100); g.quadraticCurveTo(x, 128, x + 11, 100); g.fill();}});
const texAileCoq = () => toile("coq-aile", 128, 128, (g) => {g.fillStyle = COQ.aile; g.fillRect(0, 0, 128, 128); g.fillStyle = COQ.miroir; g.fillRect(0, 70, 128, 22); g.fillStyle = "#3a160c"; g.fillRect(0, 100, 128, 28);
	g.strokeStyle = "rgba(255,200,140,0.18)"; g.lineWidth = 3; for (let x = 6; x < 128; x += 16) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 10, 128); g.stroke();}});
/** Toile d'araignée (alpha) : rayons depuis un moyeu décentré, spirale, quelques gouttes. */
const texToile = () => toile("coq-toile", 256, 256, (g) => {
	g.clearRect(0, 0, 256, 256); g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineWidth = 2.2; g.lineCap = "round";
	const cx = 120, cy = 132, ray: [number, number][] = [];
	for (let i = 0; i < 11; i++) {const a = (i / 11) * Math.PI * 2 + 0.2, L = 118 + 10 * Math.sin(i * 2.3); ray.push([Math.cos(a), Math.sin(a)]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); g.stroke();}
	g.lineWidth = 1.5;
	for (let r = 14; r < 112; r += 11) {g.beginPath(); ray.forEach(([x, y], i) => {const rr = r + i * 0.9; const px = cx + x * rr, py = cy + y * rr; if (i === 0) g.moveTo(px, py); else g.quadraticCurveTo(cx + (x + ray[i - 1][0]) * rr * 0.47, cy + (y + ray[i - 1][1]) * rr * 0.47, px, py);}); g.closePath(); g.stroke();}
	// un fil cassé qui pend, gouttes de rosée
	g.beginPath(); g.moveTo(cx + 60, cy + 70); g.quadraticCurveTo(cx + 80, cy + 110, cx + 70, cy + 124); g.stroke();
	g.fillStyle = "rgba(255,255,255,1)"; for (let i = 0; i < 9; i++) {const [x, y] = ray[(i * 4) % 11], rr = 30 + i * 9; g.beginPath(); g.arc(cx + x * rr, cy + y * rr, 3.2, 0, 7); g.fill();}
});
/** @brique objets — coq cubique t4 (plumage roux, camail doré en écailles, poitrail sombre, ailes à miroir bleu-vert, faucilles vert bouteille, grande crête rouge, barbillons, bec jaune, pattes jaunes) ; pattes à y 0, avant +z, ~2,2 de haut avec la crête ; `t` (s), `gonfle` 0…1 (poitrail bombé, cou tendu, ailes écartées : il va chanter), `bec` 0…1 (bec ouvert), `toile` 0…1 (toile d'araignée entre le bec et la crête, `lueur` = gouttes qui brillent), `paupiere` 0…1 (0 ouvert, 0,5 blasé, 1 fermé : clignement lent), `regard` [lacet, tangage]° de la tête, `s` */
export const Coq: React.FC<{p?: V3; ry?: number; s?: number; t?: number; gonfle?: number; bec?: number; toile?: number; lueur?: number; paupiere?: number; regard?: [number, number]}> = ({p = [0, 0, 0], ry = 0, s = 1, t = 0, gonfle = 0, bec = 0, toile: tl = 0, lueur = 0.4, paupiere = 0, regard = [0, 0]}) => {
	const G = cl(gonfle), souffle = 0.012 * Math.sin(t * 2.6);
	const camail = useMemo(() => new THREE.MeshPhysicalMaterial({map: texCamail(), roughness: 0.6, sheen: 0.6, sheenColor: new THREE.Color("#ffd080")}), []);
	const aile = useMemo(() => new THREE.MeshPhysicalMaterial({map: texAileCoq(), roughness: 0.7}), []);
	const toileM = useMemo(() => new THREE.MeshStandardMaterial({map: texToile(), transparent: true, depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color("#ffffff"), emissiveMap: texToile(), roughness: 0.4}), []);
	toileM.opacity = cl(tl); toileM.emissiveIntensity = 0.25 + lueur * (0.6 + 0.4 * Math.sin(t * 2.1));
	const queue = mat(COQ.queue, 0.35, {clearcoat: 0.8, sheen: 1, sheenColor: new THREE.Color("#3affd0")});
	const faucilles = useMemo(() => [[0, 1.0, 0.16], [0.1, 0.88, 0.14], [-0.1, 0.86, 0.14], [0.18, 0.7, 0.12], [-0.18, 0.68, 0.12], [0.05, 0.55, 0.1]].map(([x, k, r]) => {
		const pts: THREE.Vector3[] = []; for (let i = 0; i <= 16; i++) {const u = i / 16, a = u * Math.PI * 1.05; pts.push(new THREE.Vector3(x * (1 + u), Math.sin(a) * 0.75 * k, -Math.sin(a * 0.5) * 0.9 * k - u * 0.15));}
		const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, 24, r, 6), pos = g.getAttribute("position") as THREE.BufferAttribute;
		// aplatir le tube en plume (largeur sur x, fine en épaisseur) et l'effiler
		for (let i = 0; i < pos.count; i++) {const j = Math.floor(i / 7) / 24, cc = c.getPointAt(Math.min(1, j)); const v = new THREE.Vector3().fromBufferAttribute(pos, i).sub(cc); v.multiplyScalar(1 - 0.75 * j); v.x *= 1.2; v.z *= 0.45; v.y *= 0.45; pos.setXYZ(i, cc.x + v.x, cc.y + v.y, cc.z + v.z);}
		g.computeVertexNormals(); return g;
	}), []);
	const Patte: React.FC<{x: number}> = ({x}) => (<group position={[x, 0.56, 0]}>
		<mesh geometry={rbox(0.24, 0.26, 0.3, 0.09)} material={mat(COQ.corps, 0.8)} position={[0, 0.04, 0]} />
		<mesh geometry={rbox(0.09, 0.5, 0.09, 0.03)} material={mat(COQ.patte, 0.55)} position={[0, -0.3, 0]} castShadow />
		{[-0.1, 0, 0.1].map((dx, i) => <mesh key={i} geometry={rbox(0.05, 0.04, 0.24, 0.015)} material={mat(COQ.patte, 0.55)} position={[dx, -0.54, 0.1]} rotation={[0, dx * 3, 0]} />)}
		<mesh geometry={rbox(0.05, 0.04, 0.12, 0.015)} material={mat(COQ.patte, 0.55)} position={[0, -0.54, -0.08]} />
	</group>);
	const ouv = rad(28 * cl(bec)), pf = cl(paupiere);
	return (<group position={p} rotation={[0, rad(ry), 0]} scale={s}>
		<group position={[0, souffle, 0]} rotation={[rad(-8 * G), 0, 0]}>
			{/* corps, poitrail (qui se bombe), ailes, queue */}
			<mesh geometry={rbox(0.78, 0.72, 1.0, 0.26)} material={mat(COQ.corps, 0.75)} position={[0, 1.0, -0.05]} castShadow receiveShadow />
			<mesh geometry={rbox(0.66, 0.62, 0.5, 0.24)} material={mat(COQ.poitrail, 0.7)} position={[0, 0.98, 0.3 + 0.06 * G]} scale={[1 + 0.18 * G, 1 + 0.12 * G, 1 + 0.3 * G]} castShadow />
			{[-1, 1].map((k) => <group key={k} position={[k * (0.4 + 0.02 * G), 1.06, -0.05]} rotation={[rad(-6), 0, k * rad(10 * G)]}>
				<mesh geometry={rbox(0.08, 0.5, 0.8, 0.06)} material={mat(COQ.aile, 0.75)} castShadow />
				<mesh material={aile} position={[k * 0.045, 0, 0]} rotation={[0, k * Math.PI / 2, 0]}><planeGeometry args={[0.78, 0.48]} /></mesh>
			</group>)}
			<group position={[0, 1.18, -0.5]}>{faucilles.map((g, i) => <mesh key={i} geometry={g} material={queue} castShadow />)}</group>
			{/* cou (camail) et tête */}
			<group position={[0, 1.32, 0.34]} rotation={[rad(-10 - 14 * G), 0, 0]}>
				<mesh geometry={rbox(0.5, 0.62 + 0.12 * G, 0.48, 0.18)} material={camail} position={[0, 0.22 + 0.06 * G, 0]} castShadow />
				<group position={[0, 0.6 + 0.12 * G, 0.06]} rotation={[rad(14 + 14 * G + regard[1]), rad(regard[0]), 0]}>
					<mesh geometry={rbox(0.38, 0.38, 0.44, 0.14)} material={mat(COQ.peau, 0.7)} castShadow />
					{/* crête : cinq lobes, le plus haut au milieu */}
					{[[-0.16, 0.1, 0.11], [-0.06, 0.15, 0.13], [0.05, 0.17, 0.14], [0.15, 0.14, 0.12], [0.24, 0.09, 0.1]].map(([z, h, r], i) => <mesh key={i} material={mat(COQ.crete, 0.5)} position={[0, 0.2 + h * 0.6, z]} scale={[0.45, 1, 0.8]} castShadow><sphereGeometry args={[r, 12, 10]} /></mesh>)}
					<mesh geometry={rbox(0.1, 0.12, 0.46, 0.04)} material={mat(COQ.crete, 0.5)} position={[0, 0.2, 0.04]} />
					{/* bec : mâchoire du haut fixe, du bas qui s'ouvre ; barbillons */}
					<group position={[0, -0.02, 0.22]}>
						<mesh geometry={rbox(0.14, 0.09, 0.2, 0.03)} material={mat(COQ.bec, 0.45)} position={[0, 0.02, 0.09]} />
						<mesh material={mat(COQ.bec, 0.45)} position={[0, 0.0, 0.2]} rotation={[rad(90), 0, 0]} scale={[0.9, 1, 0.6]}><coneGeometry args={[0.06, 0.1, 6]} /></mesh>
						<group rotation={[ouv, 0, 0]}><mesh geometry={rbox(0.12, 0.05, 0.17, 0.02)} material={mat("#d8a838", 0.5)} position={[0, -0.05, 0.08]} /></group>
						{bec > 0.05 && <mesh material={mat("#5a1414", 0.8)} position={[0, -0.025, 0.08]} rotation={[-Math.PI / 2 + ouv / 2, 0, 0]}><planeGeometry args={[0.1, 0.14]} /></mesh>}
					</group>
					{[-1, 1].map((k) => <mesh key={k} material={mat(COQ.crete, 0.5)} position={[k * 0.05, -0.26 - 0.02 * Math.sin(t * 3 + k), 0.24]} scale={[0.55, 1.3, 0.7]}><sphereGeometry args={[0.08, 10, 8]} /></mesh>)}
					{[-1, 1].map((k) => <Oeil key={"o" + k} p={[k * 0.191, 0.06, 0.08]} k={k} r={0.085} iris={COQ.iris} ferme={pf} peau={COQ.peau} />)}
					{/* toile d'araignée tendue entre le dessus du bec et l'avant de la crête (plan médian, vue de profil) */}
					{tl > 0.01 && <mesh material={toileM} position={[0, 0.2, 0.36]} rotation={[0, Math.PI / 2, rad(-14)]} renderOrder={8}><planeGeometry args={[0.36, 0.36]} /></mesh>}
				</group>
			</group>
			<Patte x={-0.18} />
			<Patte x={0.18} />
		</group>
	</group>);
};
