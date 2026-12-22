// Rame de métro / train de banlieue, intérieur (kit t4, 22/12/2026, née de « La fille qui arrête la pluie ») : banquettes longitudinales,
// barres et poignées qui se balancent, plafonniers, plan de ligne lumineux au-dessus des portes (une lumière par station), écran
// « PROCHAIN ARRÊT », et dehors la ville de nuit qui défile (shader) derrière des vitres où la pluie glisse en biais. Échelle t4 :
// personnage de 5 (assis : `pose("assis")` à y 0 sur une assise à 1,42). Aucune dépendance à une chaîne.
import React, {useMemo} from "react";
import * as THREE from "three";
import {GouttesVitre} from "../effets/Pluie";

type V3 = [number, number, number];
const G = new Map<string, THREE.BufferGeometry>(), M = new Map<string, THREE.Material>(), T = new Map<string, THREE.Texture>();
const geo = (k: string, f: () => THREE.BufferGeometry) => {let g = G.get(k); if (!g) {g = f(); G.set(k, g);} return g;};
const boite = (w: number, h: number, d: number) => geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const std = (c: string, rug = 0.6, metal = 0, emi = 0) => {const k = `${c}|${rug}|${metal}|${emi}`; let m = M.get(k); if (!m) {m = new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal, emissive: emi ? c : "#000000", emissiveIntensity: emi}); M.set(k, m);} return m;};
const toile = (k: string, w: number, h: number, f: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
	let t = T.get(k); if (!t) {const cv = document.createElement("canvas"); cv.width = w; cv.height = h; f(cv.getContext("2d")!); const c = new THREE.CanvasTexture(cv); c.colorSpace = THREE.SRGBColorSpace; c.anisotropy = 8; if (rep) {c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(...rep);} t = c; T.set(k, t);} return t;
};
const texMat = (k: string, t: THREE.Texture, o: THREE.MeshStandardMaterialParameters = {}) => {let m = M.get(k); if (!m) {m = new THREE.MeshStandardMaterial({map: t, roughness: 0.8, ...o}); M.set(k, m);} return m;};
const alea = (s: number) => {let a = s >>> 0; return () => {a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296;};};

/** Repères de la rame (repère du groupe) : longueur 40 (z −20…20), largeur intérieure 9 (x −4,5…4,5), plafond 7,4. */
export const RAME = {
	/** assise des banquettes (dessus) */ assiseY: 1.42,
	/** x d'un passager assis (racine du Perso4, `pose("assis")` à y 0) : côté −x regarde +x (lacet 90), côté +x regarde −x (lacet −90) */ assisX: 3.5,
	/** tronçons de banquette [z0, z1] (chaque côté) */ banquettes: [[-19.6, -14.3], [-9.7, 9.7], [14.3, 19.6]] as [number, number][],
	/** centres des portes (z) des deux côtés, largeur 4 */ portes: [-12, 12],
	/** plans de ligne : au-dessus des portes, face vers l'intérieur (x = ±4,4, y 6,55) */ plans: [[-4.4, 6.55, -12], [-4.4, 6.55, 12], [4.4, 6.55, -12], [4.4, 6.55, 12]] as V3[],
	/** écran « PROCHAIN ARRÊT » au plafond, au milieu, deux faces ±z */ ecran: [0, 6.75, 0] as V3,
	largeur: 9, hauteur: 7.4, longueur: 40, fenetres: {bas: 2.9, haut: 6.0},
};
const STATIONS = ["Saint-Lazare", "Pont des Arts", "Les Quais", "Gare Centrale", "Mairie", "Jardin des Plantes", "Belleville", "Porte Verte", "Les Moulins", "Haut-Marais", "Clair-Fontaine", "Terminus"];

// ---------------------------------------------------------------- textures
const texSiege = () => toile("rame-siege", 128, 128, (g) => {
	g.fillStyle = "#1e2a52"; g.fillRect(0, 0, 128, 128); const r = alea(7);
	for (let i = 0; i < 260; i++) {g.fillStyle = ["#2c3c72", "#16204a", "#3a4c8a", "#c8a03a"][Math.floor(r() * (r() < 0.06 ? 4 : 3))]; g.fillRect(r() * 128, r() * 128, 3, 3);}
	g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 2; for (let y = 0; y < 128; y += 32) {g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke();}
}, [3, 3]);
const texSol = () => toile("rame-sol", 256, 256, (g) => {
	g.fillStyle = "#6a6e74"; g.fillRect(0, 0, 256, 256); const r = alea(3);
	for (let i = 0; i < 1800; i++) {g.fillStyle = r() < 0.5 ? "#7a7e86" : "#585c62"; g.fillRect(r() * 256, r() * 256, 2, 2);}
}, [4, 16]);
/** plan de ligne 1024 × 398 (3,6 × 1,4) : bandeau « PROCHAIN ARRÊT » + nom, ligne verte, 12 noms en biais, logo ; la ligne passe à y 300 px */
const texPlan = (sens: number, courant: number) => toile(`rame-plan${sens}-${courant}`, 1024, 398, (g) => {
	g.fillStyle = "#12161c"; g.fillRect(0, 0, 1024, 398);
	g.fillStyle = "#1e2630"; g.fillRect(0, 0, 1024, 104);
	g.fillStyle = "#ffb43a"; g.font = "bold 30px sans-serif"; g.textAlign = "left"; g.fillText("PROCHAIN ARRÊT", 36, 44);
	const suivant = STATIONS[Math.min(STATIONS.length - 1, courant + 1)].toUpperCase();
	g.fillStyle = "#ffffff"; let fs = 52; g.font = `bold ${fs}px sans-serif`; while (g.measureText(suivant).width > 640 && fs > 30) {fs -= 2; g.font = `bold ${fs}px sans-serif`;} g.fillText(suivant, 36, 92);
	g.fillStyle = "#2a9a5a"; g.beginPath(); g.arc(930, 52, 36, 0, 7); g.fill(); g.fillStyle = "#fff"; g.font = "bold 48px sans-serif"; g.textAlign = "center"; g.fillText("7", 930, 69);
	g.fillStyle = "#2a9a5a"; g.fillRect(40, 293, 944, 14);
	g.fillStyle = "#5a6068"; g.fillRect(40, 293, (Math.max(0, courant) * 944) / 11, 14);
	STATIONS.forEach((n, i) => {const x = 40 + (i * 944) / 11; g.save(); g.translate(x + 4, 270); g.rotate(-0.62); g.textAlign = "left"; g.font = `${i === courant ? "bold " : ""}25px sans-serif`;
		g.fillStyle = i < courant ? "#7a828c" : i === courant ? "#ffd84a" : "#e8eef4"; g.fillText(n, 0, 0); g.restore();});
	g.fillStyle = "#9aa4ae"; g.font = "bold 22px sans-serif"; g.textAlign = "left"; g.fillText("LIGNE 7  ·  direction " + (sens ? STATIONS[11] : STATIONS[0]), 40, 362);
	if (sens) {g.fillStyle = "#c8d0da"; g.beginPath(); g.moveTo(950, 346); g.lineTo(984, 358); g.lineTo(950, 370); g.fill();}
});
const texEcran = (i: number) => toile(`rame-ecran${i}`, 512, 128, (g) => {
	g.fillStyle = "#0c1018"; g.fillRect(0, 0, 512, 128);
	g.fillStyle = "#ffb43a"; g.font = "bold 30px sans-serif"; g.textAlign = "center"; g.fillText("PROCHAIN ARRÊT", 256, 46);
	g.fillStyle = "#ffffff"; g.font = "bold 40px sans-serif"; g.fillText(STATIONS[Math.min(STATIONS.length - 1, i + 1)].toUpperCase(), 256, 100);
});

// ---------------------------------------------------------------- dehors qui défile
const DEF_V = /* glsl */ `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const DEF_F = /* glsl */ `uniform float uT; uniform float uV; uniform float uSens; uniform float uNuit; uniform float uQuai; varying vec2 vUv; varying vec3 vW;
float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
	float u = vW.z * uSens + uT * uV; float y = vUv.y;
	vec3 ciel = mix(vec3(0.05, 0.08, 0.2), vec3(0.015, 0.02, 0.06), y);
	vec3 c = ciel;
	// immeubles lointains (lents) puis proches (rapides)
	for (int L = 0; L < 2; L++){
		float sp = L == 0 ? 0.25 : 1.0, w = L == 0 ? 9.0 : 6.0; float uu = (vW.z * uSens * (L == 0 ? 0.25 : 1.0)) + uT * uV * sp;
		float id = floor(uu / w); float hb = (L == 0 ? 0.45 : 0.62) + 0.3 * h1(vec2(id, float(L)));
		if (y < hb){
			vec3 mur = L == 0 ? vec3(0.04, 0.05, 0.1) : vec3(0.025, 0.03, 0.06);
			vec2 g = vec2(fract(uu / 1.2), fract(y * (L == 0 ? 22.0 : 14.0))); vec2 gid = vec2(floor(uu / 1.2), floor(y * (L == 0 ? 22.0 : 14.0)));
			float on = step(0.55, h1(gid + float(L) * 9.0)) * step(0.2, g.x) * step(g.x, 0.75) * step(0.25, g.y) * step(g.y, 0.8);
			vec3 lum = mix(vec3(1.0, 0.75, 0.42), vec3(0.75, 0.85, 1.0), step(0.7, h1(gid + 3.0)));
			c = mur + lum * on * (L == 0 ? 0.55 : 0.9) * uNuit;
		}
	}
	// réverbères qui passent (traînées)
	float rv = fract((vW.z * uSens * 1.6 + uT * uV * 1.6) / 14.0); float ry = smoothstep(0.06, 0.0, abs(y - 0.72));
	c += vec3(1.0, 0.7, 0.35) * smoothstep(0.05, 0.0, abs(rv - 0.5)) * ry * 1.3 * uNuit;
	// quai (gare) : bande claire en bas, piliers
	if (uQuai > 0.0){ float q = step(y, 0.42) * uQuai; float pil = step(0.85, fract((vW.z * uSens + uT * uV) / 7.0)); c = mix(c, mix(vec3(0.55, 0.56, 0.6), vec3(0.2, 0.22, 0.26), pil) * (0.6 + 0.4 * uNuit), q); }
	gl_FragColor = vec4(clamp(c, 0.0, 1.5), 1.0);
}`;
const Dehors: React.FC<{x: number; t: number; vitesse: number; nuit: number; quai: number}> = ({x, t, vitesse, nuit, quai}) => {
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: DEF_V, fragmentShader: DEF_F, side: THREE.DoubleSide, fog: false,
		uniforms: {uT: {value: 0}, uV: {value: 0}, uSens: {value: 1}, uNuit: {value: 1}, uQuai: {value: 0}}}), []);
	const u = mat.uniforms; u.uT.value = t; u.uV.value = vitesse; u.uSens.value = Math.sign(x); u.uNuit.value = nuit; u.uQuai.value = quai;
	return <mesh geometry={geo("rame-dehors", () => new THREE.PlaneGeometry(120, 26).rotateY(Math.PI / 2))} material={mat} position={[x, 5, 0]} />;
};

/** @brique decors — intérieur d'une rame de métro de nuit (40 × 9 × 7,4, z −20…20) : banquettes longitudinales bleu marine, barres et poignées qui se balancent (`t`), plafonniers, plans de ligne lumineux au-dessus des portes (`station` 0…11 = station courante, passées grisées, courante qui clignote), écran « PROCHAIN ARRÊT », dehors la ville de nuit qui défile (`vitesse` unités/s, `nuit` 0…1 = fenêtres allumées) et `quai` 0…1 (une gare passe), gouttes en biais sur les vitres (`pluie` 0…1) ; repères `RAME` */
export const RameTrain: React.FC<{t: number; station?: number; vitesse?: number; nuit?: number; quai?: number; pluie?: number; balance?: number}> = ({t, station = 0, vitesse = 26, nuit = 1, quai = 0, pluie = 1, balance = 1}) => {
	const W = 9, H = 7.4, L = 40, X = W / 2, FB = RAME.fenetres.bas, FH = RAME.fenetres.haut;
	const lot = useMemo(() => {
		const paroi = std("#d9d6cf", 0.55), creme = std("#eeece6", 0.6), gris = std("#9aa0a8", 0.4, 0.3), joint = std("#3a3e46", 0.7);
		const siege = texMat("rame-siege-m", texSiege(), {roughness: 0.95}), sol = texMat("rame-sol-m", texSol(), {roughness: 0.75});
		const out: {g: THREE.BufferGeometry; m: THREE.Material; p: V3; r?: V3}[] = [];
		const B = (m: THREE.Material, p: V3, s: V3, r?: V3) => out.push({g: boite(...s), m, p, r});
		B(sol, [0, -0.1, 0], [W, 0.2, L]); B(creme, [0, H + 0.1, 0], [W, 0.2, L]);
		for (const s of [-1, 1]) {
			B(paroi, [s * (X + 0.1), FB / 2, 0], [0.2, FB, L]); B(paroi, [s * (X + 0.1), (FH + H) / 2, 0], [0.2, H - FH, L]);
			for (let z = -L / 2; z <= L / 2 + 0.01; z += 5) if (!RAME.portes.some((pz) => Math.abs(z - pz) < 2.6)) B(paroi, [s * (X + 0.1), (FB + FH) / 2, z], [0.2, FH - FB, 0.7]);
			for (const pz of RAME.portes) {
				for (const d of [-1, 1]) {B(gris, [s * (X + 0.05), 3.0, pz + d * 1.05], [0.12, 6.0, 1.9]); B(gris, [s * (X + 0.05), 4.2, pz + d * 2.05], [0.25, 8.4, 0.12]);}
				B(std("#e8c020", 0.5), [s * (X - 0.7), 0.01, pz], [1.2, 0.02, 4]);
			}
			for (const [z0, z1] of RAME.banquettes) {
				const zc = (z0 + z1) / 2, lz = z1 - z0;
				B(siege, [s * (X - 0.85), 1.22, zc], [1.7, 0.4, lz]); B(siege, [s * (X - 0.18), 2.4, zc], [0.36, 2.2, lz], [0, 0, s * -0.1]);
				B(joint, [s * (X - 0.85), 0.5, zc], [1.5, 1.0, lz - 0.2]);
				for (let i = 1; i < Math.round(lz / 2.4); i++) B(joint, [s * (X - 0.85), 1.44, z0 + (i * lz) / Math.round(lz / 2.4)], [1.7, 0.04, 0.06]);
			}
			B(creme, [s * (X - 0.6), H - 0.35, 0], [1.2, 0.7, L]);
			B(std("#fffaf0", 0.3, 0, 1.6), [s * 1.9, H - 0.02, 0], [0.5, 0.06, L - 2]);
		}
		for (const s of [-1, 1]) {B(paroi, [0, H / 2, s * (L / 2 + 0.1)], [W, H, 0.2]); B(std("#0a0e16", 0.1, 0.3), [0, 4.2, s * (L / 2 - 0.02)], [2.2, 3.2, 0.05]); B(gris, [0, 3.5, s * (L / 2 - 0.05)], [2.8, 7, 0.08]);}
		// verres des fenêtres (légère teinte)
		return out;
	}, []);
	const verre = useMemo(() => {const k = "rame-verre"; let m = M.get(k); if (!m) {m = new THREE.MeshStandardMaterial({color: "#8aa0c0", roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.12, depthWrite: false}); M.set(k, m);} return m;}, []);
	const barre = std("#c8ccd2", 0.25, 0.85), poignee = std("#e8e6e0", 0.5), sangle = std("#2a2e36", 0.8);
	const poteaux = useMemo(() => {const p: [number, number][] = []; for (const s of [-1, 1]) for (const [z0, z1] of RAME.banquettes) {p.push([s * 2.6, z0 + 0.2], [s * 2.6, z1 - 0.2]);} for (const z of RAME.portes) p.push([0, z]); return p;}, []);
	const poignees = useMemo(() => {const p: [number, number][] = []; for (const s of [-1, 1]) for (let z = -18; z <= 18; z += 1.6) if (RAME.portes.every((d) => Math.abs(z - d) > 1.6)) p.push([s * 2.6, z]); return p;}, []);
	const st = Math.max(0, Math.min(11, station)), courant = Math.round(st), clign = 0.6 + 0.4 * Math.sin(t * 9);
	const point = (i: number) => (i < courant ? std("#5a6068", 0.5) : i === courant ? std("#ff3a2a", 0.3, 0, 2.2 * clign) : std("#36d07a", 0.4, 0, 0.9));
	return (
		<group>
			{lot.map((o, i) => <mesh key={i} geometry={o.g} material={o.m} position={o.p} rotation={o.r} castShadow={false} receiveShadow />)}
			{[-1, 1].map((s) => <mesh key={"v" + s} geometry={geo("rame-vitre", () => new THREE.PlaneGeometry(L, FH - FB).rotateY(Math.PI / 2))} material={verre} position={[s * (X + 0.16), (FB + FH) / 2, 0]} />)}
			{pluie > 0 && [-1, 1].map((s) => <group key={"g" + s} position={[s * (X + 0.3), (FB + FH) / 2, 0]} rotation={[0, -s * Math.PI / 2, 0]}><GouttesVitre w={L} h={FH - FB + 0.4} t={t} densite={0.5 * pluie} biais={0.9 * s} vitesse={1.6} c="#9fb2d4" o={0.85} /></group>)}
			<Dehors x={-30} t={t} vitesse={vitesse} nuit={nuit} quai={quai} />
			<Dehors x={30} t={t} vitesse={vitesse} nuit={nuit} quai={quai} />
			{poteaux.map(([x, z], i) => <mesh key={"p" + i} geometry={geo("rame-poteau", () => new THREE.CylinderGeometry(0.07, 0.07, H, 8))} material={barre} position={[x, H / 2, z]} />)}
			{[-1, 1].map((s) => <mesh key={"r" + s} geometry={geo("rame-rail", () => new THREE.CylinderGeometry(0.06, 0.06, L - 1, 8).rotateX(Math.PI / 2))} material={barre} position={[s * 2.6, H - 1.25, 0]} />)}
			{poignees.map(([x, z], i) => <group key={"q" + i} position={[x, H - 1.25, z]} rotation={[Math.sin(t * 1.4 + z * 0.15) * 0.16 * balance, 0, Math.sin(t * 1.1 + i) * 0.04 * balance]}>
				<mesh geometry={boite(0.08, 0.9, 0.05)} material={sangle} position={[0, -0.45, 0]} />
				<mesh geometry={geo("rame-anneau", () => new THREE.TorusGeometry(0.22, 0.05, 6, 14))} material={poignee} position={[0, -1.05, 0]} />
			</group>)}
			{RAME.plans.map((p, i) => <group key={"l" + i} position={p} rotation={[0, p[0] < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
				<mesh geometry={geo("rame-plan2", () => new THREE.PlaneGeometry(3.6, 1.4))} position={[0, -0.72, 0.05]} material={texMat(`rame-plan-m${i % 2}-${courant}`, texPlan(i % 2, courant), {emissive: "#ffffff", emissiveMap: texPlan(i % 2, courant), emissiveIntensity: 0.55, roughness: 0.4})} />
				{STATIONS.map((_, k) => <mesh key={k} geometry={geo("rame-pt2", () => new THREE.CircleGeometry(0.06, 16))} material={point(k)} position={[-1.66 + (k * 3.32) / 11, -1.075, 0.06]} />)}
			</group>)}
			{[1, -1].map((s) => <group key={"e" + s} position={RAME.ecran} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
				<mesh geometry={boite(2.4, 0.66, 0.2)} material={std("#1a1c20", 0.5)} position={[0, 0, -0.11]} />
				<mesh geometry={geo("rame-ecran", () => new THREE.PlaneGeometry(2.2, 0.55))} material={texMat(`rame-ecran-m${courant}`, texEcran(courant), {emissive: "#ffffff", emissiveMap: texEcran(courant), emissiveIntensity: 0.9})} position={[0, 0, 0.0]} />
			</group>)}
		</group>
	);
};
