// « Le jour et la nuit » (v18, ville-absurde, 22/12/2026) : décor de référence. Ville de lac à colombages coupée en deux par une rivière
// (frontière jour / nuit au milieu de l'eau), boulangerie, grand quai, phare, berge aux roseaux, barque retournée, chambre de nuit.
// Repères : `JourNuitBase.ts` (`JN`), ciel / eau / collines : `JourNuitCiel.tsx`, ville fusionnée : `JourNuitVille.tsx`.
// Une seule ville sous un seul ciel. Mode de lumière `lum` (un MOMENT, jamais une moitié d'image) : jour, nuit, crep (`soleil` 1 → 0),
// aube. Notes d'API : docs/episodes/v18-jour-nuit.md § Décor.
import React, {useMemo, useRef} from "react";
import * as THREE from "three";
import {useFrame, useThree} from "@react-three/fiber";
import {getInputProps} from "remotion";
import type {V3} from "./Decor4";
import type {Eclairage4Props} from "./Eclairage4";
import {Halo, Maillages, boite, cylindre, murPerce} from "./Archi4";
import {jeu, matJeu, matUni} from "./Mat4";
import {toile} from "./Tex4";
import {JN, WY, dirSoleil, palette, solBerge} from "./JourNuitBase";
import {CielEau, U, reglerCiel} from "./JourNuitCiel";
import {Instances, SPH, construireVille, matieres, Ville} from "./JourNuitVille";
import {Barque, Herbe, LanterneFer, LingeFil, Roseaux} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {Arbre} from "../../../../bibliotheque/three/decors/Arbre";
import {Canard} from "../../../../bibliotheque/three/objets/ObjetsLac";
import {Banc} from "../../../../bibliotheque/three/objets/Ecole";
import {EtoilePapier} from "../../../../bibliotheque/three/objets/ObjetsBoulangerie";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {FaisceauLampe} from "../../../../bibliotheque/three/effets/Faisceau";

export {JN, WY};
const rad = THREE.MathUtils.degToRad, cl = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep;
export type LumJN = "jour" | "nuit" | "crep" | "aube";
export type PropsJourNuit = {
	t: number; lum?: LumJN;
	/** 1 = soleil au-dessus du lac, 0,5 = à moitié dans l'eau, 0,1 = un filet, 0 = couché ; > 1 = plein jour (jour : 1,5 par défaut) */ soleil?: number;
	/** étoiles allumées une à une 0…1 (nuit : 1, crep : selon le soleil) */ etoiles?: number;
	/** phare 0…1 : faisceau qui tourne et son reflet */ phare?: number;
	/** marques de la barque 0…212 (groupes de 5) */ traits?: number;
	/** neige fine 0…1 */ neige?: number;
	/** affiche « BARQUES RENTRÉES POUR L'HIVER » sur le poteau du grand quai */ affiche?: boolean;
	zone?: "ville" | "chambre";
	/** souvenir noir et blanc : sans effet ici, c'est un étalonnage (`ECL_JN.nb(ecl)`) ; accepté pour que le parent le passe sans condition */ nb?: boolean;
	/** boulangerie allumée 0…1 (défaut : 1, sauf la nuit complète : 0, pour le plan 42a) */ boutique?: number;
	/** crépuscule délavé (pêche et lilas), 0…1 */ pale?: number;
	/** chambre : fenêtre 0 = nuit bleue, 1 = aube pâle (plan 6a) */ fenetre?: number;
	/** linge et fanions au-dessus de la rue : `true` (défaut), `"fanions"` (la seule ligne du pont) ou `false` */ linge?: boolean | "fanions";
	/** x local du phare (défaut −87) : sert à le placer à droite du soleil (≈ +8°) dans le cadre : xCaméra + 0,15 × (zCaméra + 410) */ phareX?: number;
	/** chambre : lanterne du chevet allumée 0…1 (défaut 0 : éteinte) */ lanterne?: number;
};

// ================================================================ ville (construite une fois)
let VILLE: Ville | null = null;
const ville = () => (VILLE ??= construireVille(matieres()));
const UNIT = new THREE.BoxGeometry(1, 1, 1);
const TRONC = new THREE.CylinderGeometry(0.5, 0.7, 1, 7);
const M_BLANC = () => matUni("#ffffff", 0.85);

const VilleStatique: React.FC = () => {
	const v = ville(), M = matieres();
	const fleurs = useMemo(() => v.deco.fleurs.map((f) => ({p: f.p, s: f.s, c: f.c})), [v]);
	const feuilles = useMemo(() => v.deco.feuilles.map((f) => ({p: f.p, s: f.s, c: f.c})), [v]);
	return (<>
		<Maillages lot={v.lot} />
		<Instances geo={UNIT} mat={M.pierreC} items={v.balustres} />
		<Instances geo={SPH} mat={M_BLANC()} items={fleurs} ombre={false} />
		<Instances geo={SPH} mat={M_BLANC()} items={feuilles} ombre={false} />
		<Instances geo={TRONC} mat={M.tronc} items={v.troncs} />
		<Instances geo={SPH} mat={M_BLANC()} items={v.couronnes} />
		<Instances geo={SPH} mat={M_BLANC()} items={v.pains.miches} ombre={false} />
		<Instances geo={SPH} mat={M_BLANC()} items={v.pains.baguettes} ombre={false} />
		<Instances geo={SPH} mat={M_BLANC()} items={v.pains.batards} ombre={false} />
	</>);
};

// ================================================================ état de lumière (fenêtres, lanternes, boutique)
const etat = (lum: LumJN, s: number) => {
	// chaud = lumière des fenêtres et lanternes de chaque rive
	if (lum === "nuit") return {jour: 1, nuit: 1};
	if (lum === "crep") {const k = cl((0.75 - s) / 0.5, 0, 1); return {jour: k, nuit: k};}
	if (lum === "aube") {const k = cl(0.45 - s * 3, 0, 0.5); return {jour: k, nuit: k};}
	return {jour: 0, nuit: 0};
};

// ================================================================ affiche
const Affiche: React.FC = () => {
	const tex = toile("jn-affiche", 512, 640, (g) => {
		g.fillStyle = "#e8dcbc"; g.fillRect(0, 0, 512, 640);
		for (let i = 0; i < 40; i++) {g.fillStyle = `rgba(120,90,50,${0.03 + (i % 5) * 0.012})`; g.beginPath(); g.ellipse((i * 97) % 512, (i * 53) % 640, 50 + (i % 7) * 12, 30, i, 0, 7); g.fill();}
		g.strokeStyle = "#5a3a22"; g.lineWidth = 8; g.strokeRect(26, 26, 460, 588);
		g.fillStyle = "#3a2214"; g.textAlign = "center";
		g.font = "bold 80px 'Arial Black', Impact, sans-serif"; g.fillText("BARQUES", 256, 170); g.fillText("RENTRÉES", 256, 275);
		g.font = "bold 60px 'Arial Black', Impact, sans-serif"; g.fillText("POUR", 256, 360);
		g.font = "bold 100px 'Arial Black', Impact, sans-serif"; g.fillStyle = "#8a2a1e"; g.fillText("L'HIVER", 256, 470);
		g.font = "italic 28px Georgia, serif"; g.fillStyle = "#4a3422"; g.fillText("Par ordre du port", 256, 560);
	});
	const mat = useMemo(() => new THREE.MeshStandardMaterial({map: tex, roughness: 0.9}), [tex]);
	return (<group position={JN.affiche.papier} rotation={[0, 0, 0.012]}>
		<mesh geometry={boite(4.4, 5.5, 0.06)} material={matUni("#d8caa4", 0.9)} castShadow />
		<mesh position={[0, 0, 0.04]} material={mat}><planeGeometry args={[4.3, 5.4]} /></mesh>
		{([[-1.9, 2.4], [1.9, 2.4], [-1.9, -2.4], [1.9, -2.4]] as [number, number][]).map(([x, y], i) => <mesh key={i} geometry={boite(0.18, 0.18, 0.2)} material={matUni("#2a2a30", 0.5, 0.6)} position={[x, y, 0.06]} />)}
	</group>);
};

// ================================================================ lanternes (postes de quai + lampes de porte) et lumières du lac
type Lant = {p: V3; side: number; haut: number};
const FLAMME_POOL = 6;
const Lanternes: React.FC<{t: number; lum: LumJN; s: number}> = ({t, lum, s}) => {
	const v = ville(), e = etat(lum, s), {camera} = useThree();
	const lants = useMemo<Lant[]>(() => [
		...v.postes.map((p) => ({p: [p[0] - Math.sign(p[0]) * 0.75, 5.7, p[2]] as V3, side: Math.sign(p[0]), haut: 5.7})),
		{p: JN.marcheLanterne, side: 1, haut: 0},
		{p: [-17.0, 5.4, 91.0] as V3, side: -1, haut: 5.4},
		...v.lampesQuai.filter((p) => p[0] > 0 && p[0] < 22 && p[2] < 240).map((p) => ({p: [p[0], p[1] - 1.5, p[2]] as V3, side: 1, haut: p[1]})),
	], [v]);
	const lum_ = (l: Lant) => (l.side > 0 ? e.nuit : e.jour);
	const lights = useRef<THREE.PointLight[]>([]);
	useFrame(() => {
		const cp = camera.position.clone().sub(new THREE.Vector3(...JN.O));
		const dist = lants.map((l, i) => ({i, d: lum_(l) > 0.05 ? Math.hypot(l.p[0] - cp.x, l.p[1] - cp.y, l.p[2] - cp.z) : 1e9})).sort((a, b) => a.d - b.d);
		for (let k = 0; k < FLAMME_POOL; k++) {
			const L = lights.current[k]; if (!L) continue; const c = dist[k];
			if (!c || c.d > 150) {L.intensity = 0; continue;}
			// la plus lointaine du lot s'éteint en douceur avant d'être remplacée (sinon la lumière saute quand la caméra avance)
			const suivante = Math.min(150, dist[FLAMME_POOL]?.d ?? 150);
			const l = lants[c.i]; L.position.set(l.p[0], l.p[1] + 0.7, l.p[2]); L.intensity = 38 * lum_(l) * THREE.MathUtils.clamp((suivante - c.d) / 8, 0, 1);
		}
	});
	return (<>
		{lants.map((l, i) => <group key={i} position={l.p}><LanterneFer t={t + i * 0.37} allume={lum_(l)} s={1.1} halo={lum_(l) > 0.02} /></group>)}
		{Array.from({length: FLAMME_POOL}, (_, k) => <pointLight key={k} ref={(r) => {if (r) lights.current[k] = r;}} color="#ffb060" intensity={0} distance={34} decay={2} />)}
	</>);
};

// ================================================================ linge et fanions en travers de la rivière
const LIGNES: {z: number; y: number; ech?: number; items: {k: "drap" | "chemise" | "fanion" | "torchon"; at: number; c: string}[]}[] = (() => {
	const cs = ["#f8f4ea", "#f2c230", "#d8405a", "#3a78c0", "#f8f4ea", "#4aa878", "#a860c0", "#f08038"];
	const out: {z: number; y: number; ech?: number; items: {k: "drap" | "chemise" | "fanion" | "torchon"; at: number; c: string}[]}[] = [];
	const zs = [30, 44, 106, 122, 138, 159, 166, 175, 184, 193, 202, 222, 246, 270, 300];
	zs.forEach((z, i) => {
		const items: {k: "drap" | "chemise" | "fanion" | "torchon"; at: number; c: string}[] = [];
		const k = i % 3 === 0 ? "fanion" : i % 3 === 1 ? "drap" : "chemise";
		const n = k === "fanion" ? 16 : 6;
		for (let j = 0; j < n; j++) items.push({k: k === "chemise" && j % 3 === 2 ? "torchon" : k, at: (j + 0.5) / n, c: cs[(j * 3 + i) % cs.length]});
		out.push({z, y: 11.5 + (i % 4) * 1.2, items});
	});
	// grand linge haut, au-dessus de la rue (plan 3c, ciel plein de draps) : loin des autres caméras
	([[170, 21], [180, 28], [192, 36]] as [number, number][]).forEach(([z, y], i) => out.push({z, y, ech: 1.7, items: Array.from({length: 7}, (_, j) => ({k: (j % 3 === 1 ? "chemise" : j % 3 === 2 ? "torchon" : "drap") as "drap" | "chemise" | "torchon", at: (j + 0.6) / 7.2, c: cs[(j * 3 + i * 2) % cs.length]}))}));
	return out;
})();
const Linges: React.FC<{t: number; fanions?: boolean}> = ({t, fanions = false}) => (<>
	{LIGNES.map((l, i) => fanions && i !== 0 ? null : <LingeFil key={i} a={[-17.0, l.y + 0.8, l.z]} b={[17.0, l.y - 0.4, l.z]} mou={2.6 + (i % 3) * 0.5} ech={l.ech ?? 1} items={l.items} t={t + i * 0.9} vent={1} />)}
</>);

// ================================================================ phare
const MAT_PH = () => ({
	tour: new THREE.MeshStandardMaterial({color: "#f4f0e8", roughness: 0.7, emissive: "#8a7468", emissiveIntensity: 0.45}), bande: matUni("#3a3a48", 0.8), roc: matUni("#7a7478", 0.95), cuivre: matUni("#4a7a68", 0.5, 0.4),
	verre: new THREE.MeshBasicMaterial({color: new THREE.Color("#fff0c8").multiplyScalar(2.4), toneMapped: false, fog: false}),
});
let PH: ReturnType<typeof MAT_PH> | null = null;
const Phare: React.FC<{t: number; k: number; x: number}> = ({t, k, x}) => {
	const M = (PH ??= MAT_PH()), g = useRef<THREE.Group>(null);
	const {camera} = useThree();
	const ang = t * 1.1, lamp: V3 = [x, JN.phare.lampe[1], JN.phare.lampe[2]], pied: V3 = [x, JN.phare.pied[1], JN.phare.pied[2]];
	const lampW = new THREE.Vector3(lamp[0] + JN.O[0], lamp[1] + JN.O[1], lamp[2] + JN.O[2]);
	const ali = useMemo(() => ({o: 0}), []);
	useFrame(() => {
		const d = lampW.clone().sub(camera.position).normalize(), dir = new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang));
		ali.o = Math.pow(Math.max(0, dir.dot(d)), 12);
	});
	const flash = 0.18 + 0.82 * ali.o;
	return (<group position={pied} scale={[1.3, 1.04, 1.3]}>
		<mesh geometry={SPH} material={M.roc} position={[0, 2, 0]} scale={[14, 7, 14]} castShadow />
		<mesh geometry={SPH} material={M.roc} position={[8, 1.5, 4]} scale={[7, 4, 6]} />
		<mesh geometry={cylindre(4.2, 3.0, 58, 20)} material={M.tour} position={[0, 32, 0]} castShadow />
		{[14, 26, 38, 49].map((y, i) => <mesh key={i} geometry={boite(1.1, 2.6, 0.4)} material={M.bande} position={[0, y + 3, 4.0 - i * 0.24]} />)}
		<mesh geometry={boite(2.6, 5, 0.5)} material={M.bande} position={[0, 6, 4.1]} />
		<mesh geometry={cylindre(5.0, 5.0, 0.3, 20)} material={M.bande} position={[0, 63.6, 0]} scale={[1, 0.6, 1]} visible={false} />
		{Array.from({length: 14}, (_, i) => <mesh key={i} geometry={boite(0.3, 2.2, 0.3)} material={M.cuivre} position={[Math.sin((i / 14) * 6.283) * 4.6, 62.8, Math.cos((i / 14) * 6.283) * 4.6]} />)}
		<mesh geometry={cylindre(4.8, 4.8, 0.8, 20)} material={M.cuivre} position={[0, 61.4, 0]} />
		<mesh geometry={cylindre(2.4, 2.4, 4.4, 16)} material={M.verre} position={[0, 64, 0]} />
		<mesh geometry={cylindre(0.2, 3.4, 3.2, 16)} material={M.cuivre} position={[0, 67.8, 0]} />
		<group ref={g} position={[0, 64, 0]} rotation={[0, ang, 0]}>
			<group rotation={[-0.03, 0, 0]}><FaisceauLampe long={700} r0={1.2} r1={46} c="#fff0d0" o={0.5 * k} proche={40} t={t} /></group>
			<group rotation={[-0.03, Math.PI, 0]}><FaisceauLampe long={700} r0={1.2} r1={46} c="#fff0d0" o={0.5 * k} proche={40} t={t} /></group>
		</group>
		<Halo p={[0, 64, 0]} c="#ffe8b0" s={26 + 40 * ali.o} o={k * flash} />
	</group>);
};

// ================================================================ neige fine
const NEIGE_V = /* glsl */ `uniform float uT, uK; attribute vec4 aN; varying float vA;
void main() {
	vec3 sz = vec3(36.0, 24.0, 36.0);
	vec3 p = aN.xyz * sz + vec3(sin(uT * 0.6 + aN.w * 40.0) * 1.2, -uT * (1.1 + aN.w * 0.9), cos(uT * 0.5 + aN.w * 30.0) * 1.0);
	p = mod(p - cameraPosition + sz * 0.5, sz) - sz * 0.5 + cameraPosition;
	vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z;
	gl_Position = projectionMatrix * mv; gl_PointSize = clamp(300.0 / max(d, 1.0), 3.0, 12.0);
	vA = step(aN.w, uK) * smoothstep(1.5, 5.0, d) * (1.0 - smoothstep(20.0, 34.0, d));
}`;
const NEIGE_F = /* glsl */ `varying float vA; void main() {vec2 c = gl_PointCoord - 0.5; float r = length(c); float a = 1.0 - smoothstep(0.3, 0.5, r); gl_FragColor = vec4(mix(vec3(0.66, 0.76, 0.95), vec3(1.0, 1.0, 1.05), 1.0 - smoothstep(0.12, 0.36, r)), a * vA);}`;
const NEIGE_G = (() => {
	const n = 2600, g = new THREE.BufferGeometry(), a = new Float32Array(n * 4), p = new Float32Array(n * 3); let s = 7;
	const r = () => {s = (s * 16807) % 2147483647; return s / 2147483647;};
	for (let i = 0; i < n; i++) {a[i * 4] = r(); a[i * 4 + 1] = r(); a[i * 4 + 2] = r(); a[i * 4 + 3] = r();}
	g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("aN", new THREE.BufferAttribute(a, 4));
	return g;
})();
const Neige: React.FC<{t: number; k: number}> = ({t, k}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: NEIGE_V, fragmentShader: NEIGE_F, transparent: true, depthWrite: false, fog: false, toneMapped: false, uniforms: {uT: {value: 0}, uK: {value: 0}}}), []);
	m.uniforms.uT.value = t; m.uniforms.uK.value = k;
	return <points geometry={NEIGE_G} material={m} frustumCulled={false} renderOrder={20} />;
};

// ================================================================ chambre de nuit (zone « chambre »)
const papierJeu = () => jeu("jn-papier", 512, 512, (c, h, r) => {
	// papier peint discret : crème, rayures verdâtres tendres et petit motif en losange
	c.fillStyle = "#dccfae"; c.fillRect(0, 0, 512, 512); h.fillStyle = "rgb(128,128,128)"; h.fillRect(0, 0, 512, 512);
	for (let x = 0; x < 512; x += 64) {c.fillStyle = "rgba(120,146,112,0.16)"; c.fillRect(x + 8, 0, 20, 512); c.fillStyle = "rgba(255,248,230,0.18)"; c.fillRect(x + 34, 0, 3, 512);}
	for (let y = 16; y < 512; y += 64) for (let x = 18; x < 512; x += 64) {c.fillStyle = "rgba(130,96,70,0.28)"; c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x + 5, y); c.lineTo(x, y + 7); c.lineTo(x - 5, y); c.fill();}
	void r;
}, 1);
const RB = new Map<string, THREE.BufferGeometry>();
const rond = (x: number, y: number, z: number, r: number) => {const k = `${x},${y},${z},${r}`; let g = RB.get(k); if (!g) {g = new RoundedBoxGeometry(x, y, z, 4, r); RB.set(k, g);} return g;};
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10);
/** tache de lune au sol : quatre colonnes de deux carreaux, bords doux */
let LUNE_SOL: THREE.CanvasTexture | null = null;
const texLuneSol = () => {
	if (LUNE_SOL) return LUNE_SOL;
	const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!;
	g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256); g.filter = "blur(7px)"; g.fillStyle = "#fff";
	for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) g.fillRect(40 + i * 92, 24 + j * 54, 82, 44);
	LUNE_SOL = new THREE.CanvasTexture(c); return LUNE_SOL;
};
const Chambre: React.FC<{t: number; fenetre: number; lanterne: number}> = ({t, fenetre, lanterne}) => {
	const C = JN.chambre, M = matieres(), fx = C.fenetre[0], zm = -C.D / 2 + 0.26, xm = -C.W / 2 + 0.26;
	const mats = useMemo(() => ({
		couv: matUni("#8a4a48", 0.97),
		oreiller: matUni("#f0e8dc", 0.95), mur: matJeu("jn-papier", papierJeu(), 8, {rug: 0.95}), ciel: new THREE.MeshBasicMaterial({color: "#142046", toneMapped: false, fog: false}),
		rideau: matUni("#8a5a50", 0.95), laine: matUni("#a86a5a", 0.97), laineC: matUni("#a8645a", 0.95), tapisA: matUni("#7a5c48", 0.97), tapisB: matUni("#9c7c58", 0.97), tapisC: matUni("#6a4c3c", 0.97),
		fer: matUni("#2a2a30", 0.5, 0.6), drap: matUni("#eee6d6", 0.95), duvet: matUni("#9a4e48", 0.95), plaid: matUni("#c9964e", 0.97), bleu: matUni("#4f6a8a", 0.9), vert: matUni("#5f7a58", 0.9), terre: matUni("#b06a48", 0.8), cire: matUni("#f2e8cc", 0.8),
		flamme: new THREE.MeshBasicMaterial({color: new THREE.Color("#ffd488").multiplyScalar(2.4), toneMapped: false, fog: false}),
		lune: new THREE.MeshBasicMaterial({color: new THREE.Color("#e8eeff").multiplyScalar(1.6), toneMapped: false, fog: false}),
		luneSol: new THREE.MeshBasicMaterial({color: "#6a86d8", map: texLuneSol(), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false}),
		verre: new THREE.MeshBasicMaterial({color: "#142046", toneMapped: false, fog: false}),
	}), []);
	mats.ciel.color.set("#142046").lerp(new THREE.Color("#f0c8c0").multiplyScalar(1.4), fenetre);
	const f = 0.9 + 0.1 * Math.sin(t * 9);
	return (<group position={C.O}>
		<mesh geometry={boite(C.W, 0.4, C.D)} material={M.plancher} position={[0, -0.2, 0]} receiveShadow />
		<mesh geometry={boite(C.W, 0.4, C.D)} material={M.boisF} position={[0, C.H + 0.2, 0]} />
		{[-1.2, 5.6, -8.0].map((x, i) => <mesh key={i} geometry={boite(0.5, 0.6, C.D)} material={M.boisF} position={[x, C.H - 0.3, 0]} />)}
		<mesh geometry={murPerce(C.W, C.H, 0.5, [{x: fx, y: 3.8, w: 3.4, h: 4.6, carre: true}])} material={mats.mur} position={[0, 0, -C.D / 2]} castShadow />
		<mesh geometry={boite(0.5, C.H, C.D)} material={mats.mur} position={[-C.W / 2, C.H / 2, 0]} />
		<mesh geometry={boite(0.5, C.H, C.D)} material={mats.mur} position={[C.W / 2, C.H / 2, 0]} />
		<mesh geometry={boite(C.W, C.H, 0.5)} material={mats.mur} position={[0, C.H / 2, C.D / 2]} />
		{/* boiserie basse et colombages : lambris sous la lisse, poteaux et sablière sur le papier peint (mur du fond et mur de gauche) */}
		<mesh geometry={boite(C.W - 0.5, 3.4, 0.16)} material={M.bois} position={[0, 1.7, zm]} receiveShadow />
		<mesh geometry={boite(C.W - 0.5, 0.24, 0.26)} material={M.boisF} position={[0, 3.5, zm + 0.04]} />
		<mesh geometry={boite(C.W - 0.5, 0.42, 0.24)} material={M.boisF} position={[0, C.H - 0.5, zm + 0.04]} />
		{[-9.8, -3.3, 3.8].map((x, i) => <mesh key={i} geometry={boite(0.42, C.H - 4.2, 0.22)} material={M.boisF} position={[x, 3.6 + (C.H - 4.2) / 2, zm + 0.03]} />)}
		<mesh geometry={boite(0.16, 3.4, C.D - 0.5)} material={M.bois} position={[xm, 1.7, 0]} receiveShadow />
		<mesh geometry={boite(0.26, 0.24, C.D - 0.5)} material={M.boisF} position={[xm + 0.04, 3.5, 0]} />
		<mesh geometry={boite(0.24, 0.42, C.D - 0.5)} material={M.boisF} position={[xm + 0.04, C.H - 0.5, 0]} />
		{[-4.2, 2.6].map((z, i) => <mesh key={i} geometry={boite(0.22, C.H - 4.2, 0.42)} material={M.boisF} position={[xm + 0.03, 3.6 + (C.H - 4.2) / 2, z]} />)}
		{/* fenêtre : ciel peint derrière, petits carreaux (2 × 4), appui, volets ouverts, rideaux et tringle */}
		<mesh position={[fx, C.fenetre[1], -C.D / 2 - 0.9]} material={mats.ciel}><planeGeometry args={[4.4, 5.4]} /></mesh>
		{[-1.8, 1.8].map((dx, i) => <mesh key={i} geometry={boite(0.25, 4.6, 0.3)} material={M.boisF} position={[fx + dx, 6.1, -C.D / 2 + 0.2]} />)}
		<mesh geometry={boite(3.4, 0.25, 0.3)} material={M.boisF} position={[fx, 8.5, -C.D / 2 + 0.2]} />
		<mesh geometry={boite(0.14, 4.6, 0.18)} material={M.boisF} position={[fx, 6.1, -C.D / 2 + 0.2]} />
		{[4.95, 6.1, 7.25].map((y, i) => <mesh key={i} geometry={boite(3.4, 0.12, 0.18)} material={M.boisF} position={[fx, y, -C.D / 2 + 0.2]} />)}
		<mesh geometry={boite(3.8, 0.35, 0.8)} material={M.pierreC} position={[fx, 3.6, -C.D / 2 + 0.3]} />
		{[-1, 1].map((s) => <mesh key={s} geometry={boite(1.7, 4.5, 0.15)} material={M.bois} position={[fx + s * 3.0, 6.1, -C.D / 2 + 0.9]} rotation={[0, s * 0.9, 0]} />)}
		<mesh geometry={boite(5.6, 0.14, 0.14)} material={M.boisF} position={[fx, 9.2, -C.D / 2 + 0.75]} />
		{[-1, 1].map((s) => <group key={s}>
			<mesh geometry={boite(0.9, 5.4, 0.34)} material={mats.rideau} position={[fx + s * 2.0, 6.2, -C.D / 2 + 0.8]} castShadow />
			<mesh geometry={boite(0.3, 5.3, 0.4)} material={mats.rideau} position={[fx + s * 1.5, 6.2, -C.D / 2 + 0.86]} />
			<mesh geometry={boite(0.96, 0.14, 0.4)} material={M.boisF} position={[fx + s * 2.0, 5.0, -C.D / 2 + 0.8]} />
		</group>)}
		{/* lune et tache de lune au sol, devant la fenêtre */}
		<mesh position={[fx + 0.7, 7.5, -C.D / 2 - 0.85]} material={mats.lune} visible={fenetre < 0.75}><circleGeometry args={[0.5, 24]} /></mesh>
		<mesh position={[fx - 0.6, 0.16, -4.6]} rotation={[-Math.PI / 2, 0, 0.22]} material={mats.luneSol}><planeGeometry args={[3.6, 6.4]} /></mesh>
		{/* lit de bois : quatre montants à boule, tête et pied à traverses, matelas, drap rabattu, couette, plaid plié au pied, deux oreillers */}
		<group position={[C.lit[0], 0, C.lit[2]]}>
			{([[-2.35, -4.2, 4.6], [2.35, -4.2, 4.6], [-2.35, 4.2, 2.9], [2.35, 4.2, 2.9]] as V3[]).map(([x, z, h], i) => <group key={i} position={[x, 0, z]}>
				<mesh geometry={CYL} material={M.boisF} position={[0, h / 2, 0]} scale={[0.24, h, 0.24]} castShadow />
				<mesh geometry={SPH} material={M.boisF} position={[0, h + 0.24, 0]} scale={0.32} castShadow />
			</group>)}
			{[-2.2, 2.2].map((x) => <mesh key={x} geometry={boite(0.3, 0.7, 8.2)} material={M.bois} position={[x, 1.25, 0]} castShadow />)}
			<mesh geometry={boite(4.5, 1.6, 0.22)} material={M.bois} position={[0, 2.7, -4.2]} castShadow />
			<mesh geometry={rond(4.7, 0.45, 0.4, 0.18)} material={M.boisF} position={[0, 3.75, -4.2]} castShadow />
			<mesh geometry={boite(4.5, 0.9, 0.22)} material={M.bois} position={[0, 1.6, 4.2]} castShadow />
			<mesh geometry={rond(4.7, 0.34, 0.4, 0.14)} material={M.boisF} position={[0, 2.2, 4.2]} castShadow />
			<mesh geometry={rond(4.25, 0.9, 8.0, 0.3)} material={mats.drap} position={[0, 1.85, 0]} receiveShadow />
			<mesh geometry={rond(4.5, 0.75, 5.9, 0.34)} material={mats.duvet} position={[0, 2.38, 0.95]} castShadow receiveShadow />
			<mesh geometry={rond(4.56, 0.34, 0.95, 0.16)} material={mats.drap} position={[0, 2.72, -1.75]} castShadow />
			<mesh geometry={rond(4.6, 0.34, 1.7, 0.15)} material={mats.plaid} position={[0, 2.84, 2.55]} castShadow />
			<mesh geometry={rond(4.62, 0.12, 0.28, 0.05)} material={mats.drap} position={[0, 3.02, 2.2]} />
			<mesh geometry={rond(3.2, 0.75, 1.5, 0.36)} material={mats.oreiller} position={[0, 2.62, -3.15]} rotation={[0.22, 0.05, 0]} castShadow />
		</group>
		{/* table de chevet : plateau, pieds, tiroir ; la lanterne (flamme à `lanterne`) et une bougie allumée */}
		<group position={[C.chevet[0], 0, C.chevet[2]]}>
			<mesh geometry={rond(2.3, 0.25, 1.6, 0.08)} material={M.boisF} position={[0, 2.28, 0]} castShadow />
			<mesh geometry={boite(2.0, 0.8, 1.35)} material={M.bois} position={[0, 1.75, 0]} castShadow />
			<mesh geometry={boite(1.5, 0.5, 0.08)} material={M.boisF} position={[0, 1.75, 0.7]} />
			<mesh geometry={SPH} material={mats.fer} position={[0, 1.75, 0.8]} scale={0.1} />
			{([[-0.9, -0.55], [0.9, -0.55], [-0.9, 0.55], [0.9, 0.55]] as [number, number][]).map(([x, z], i) => <mesh key={i} geometry={boite(0.18, 1.4, 0.18)} material={M.boisF} position={[x, 0.7, z]} castShadow />)}
			<group position={[-0.45, 2.4, 0]}><LanterneFer t={t} allume={lanterne} s={0.75} halo={lanterne > 0.02} /></group>
			<mesh geometry={CYL} material={mats.terre} position={[0.62, 2.46, 0.2]} scale={[0.36, 0.1, 0.36]} />
			<mesh geometry={CYL} material={mats.cire} position={[0.62, 2.85, 0.2]} scale={[0.14, 0.7, 0.14]} />
			<mesh geometry={SPH} material={mats.flamme} position={[0.62, 3.36, 0.2]} scale={[0.09, 0.19 * f, 0.09]} />
			<pointLight color="#ffa858" intensity={9 * f} distance={14} decay={2} position={[0.8, 3.7, 0.9]} />
		</group>
		{/* étagère au-dessus de la tête du lit : livres, cruche, petite barque de bois */}
		<group position={[C.lit[0] - 0.4, 6.5, zm + 0.5]}>
			<mesh geometry={boite(4.2, 0.22, 0.9)} material={M.boisF} castShadow />
			{[-1.7, 1.7].map((x) => <mesh key={x} geometry={boite(0.2, 0.7, 0.6)} material={M.boisF} position={[x, -0.45, -0.1]} />)}
			<mesh geometry={boite(0.3, 1.1, 0.7)} material={mats.bleu} position={[-1.6, 0.66, 0]} castShadow />
			<mesh geometry={boite(0.34, 0.95, 0.7)} material={mats.vert} position={[-1.22, 0.58, 0]} castShadow />
			<mesh geometry={boite(0.28, 1.0, 0.7)} material={mats.duvet} position={[-0.8, 0.56, 0]} rotation={[0, 0, 0.22]} castShadow />
			<mesh geometry={CYL} material={mats.terre} position={[0.35, 0.55, 0]} scale={[0.34, 0.85, 0.34]} castShadow />
			<mesh geometry={CYL} material={mats.terre} position={[0.35, 1.12, 0]} scale={[0.19, 0.3, 0.19]} />
			<mesh geometry={rond(1.2, 0.36, 0.5, 0.16)} material={M.bois} position={[1.45, 0.3, 0]} castShadow />
			<mesh geometry={boite(0.06, 0.8, 0.06)} material={M.boisF} position={[1.45, 0.85, 0]} />
			<mesh geometry={boite(0.55, 0.5, 0.05)} material={mats.drap} position={[1.74, 0.95, 0]} />
		</group>
		{/* l'étoile en papier de Lila, punaisée au mur */}
		<group position={[-4.6, 5.0, zm + 0.34]} rotation={[0, 0, 0.12]}>
			<EtoilePapier s={2.6} />
			<mesh geometry={SPH} material={mats.duvet} position={[0, 0.72, 0.22]} scale={0.13} />
		</group>
		<pointLight color="#ffb060" intensity={34 * f * lanterne} distance={26} decay={2} position={[C.chevet[0], 4.0, C.chevet[2] + 0.6]} />
		<pointLight color={new THREE.Color("#7a96ff").lerp(new THREE.Color("#ffd8c8"), THREE.MathUtils.smoothstep(fenetre, 0.3, 0.8))} intensity={36 + 24 * THREE.MathUtils.smoothstep(fenetre, 0.3, 0.8)} distance={34} decay={2} position={[fx - 1, 6.5, -C.D / 2 + 2]} />
		<mesh geometry={boite(3.4, 7.6, 1.8)} material={M.boisF} position={[-9.6, 3.8, 5.8]} castShadow />
		{/* tapis rond tissé, à anneaux */}
		{([[3.5, "tapisC"], [3.0, "plaid"], [2.45, "tapisA"], [1.6, "duvet"], [0.9, "tapisB"]] as [number, "tapisA" | "tapisB" | "tapisC" | "plaid" | "duvet"][]).map(([r, m], i) => <mesh key={i} geometry={CYL} material={mats[m]} position={[-0.3, 0.03 + i * 0.012, 0.2]} scale={[r, 0.06, r]} receiveShadow />)}
		<mesh geometry={boite(2.0, 1.2, 1.2)} material={M.bois} position={[7.8, 0.6, 4.6]} castShadow />
	</group>);
};

// ================================================================ berge : herbe et roseaux (fonctions stables : rien n'est recréé par image)
const HERBE_C: V3 = [-124, 0, 14];
const PENTE_HERBE = (_x: number, z: number) => solBerge(z + HERBE_C[2]);
/** pas de touffe sous la barque ni dans l'eau (z du lieu < 1,5) */
const EVITE_HERBE = (x: number, z: number) => {const X = x + HERBE_C[0] - JN.barque.pos[0], Z = z + HERBE_C[2] - JN.barque.pos[2]; return z + HERBE_C[2] < 1.5 || (Math.abs(X) < JN.barque.long / 2 + 0.2 && Math.abs(Z) < JN.barque.larg / 2 + 0.2);};
const PENTES_ROS = JN.roseaux.groupes.map((g) => (_x: number, z: number) => solBerge(z + g.c[2]));

// ================================================================ arbres feuillus, banc et pots des quais, canards de la rivière
/** [x, z, taille, graine] : belvédère de la carte postale, grand quai, quais de la rivière (jamais devant une caméra de la planche) */
const ARBRES: [number, number, number, number][] = [
	[-62.7, 15.5, 0.95, 3], [-59.6, 4, 0.36, 9],
	[-19, 13, 0.6, 5], [-12.6, 9, 0.45, 14], [-72, 13, 0.7, 21], [30, 11, 0.7, 7], [52, 9, 0.6, 17],
	[-11.4, 34, 0.42, 4], [-11.4, 52, 0.46, 8], [-12.2, 104, 0.6, 11], [-12.4, 134, 0.66, 2], [-12.2, 176, 0.6, 6],
	[11, 46, 0.45, 13], [11, 92, 0.42, 15], [11, 190, 0.45, 1],
];
const Verdure: React.FC = () => (<>
	{ARBRES.map(([x, z, s, g], i) => <Arbre key={i} p={[x, 0, z]} s={s} graine={g} ry={g} feuillage="feuilles" />)}
	<Banc p={[-22, 0, 4]} long={4} dossier />
</>);
const Canards: React.FC<{t: number}> = ({t}) => (<>
	<group position={[-2.2 + Math.sin(t * 0.3) * 0.3, WY, 78 - t * 0.35]}><Canard s={1.25} t={t} /></group>
	{[0, 1, 2].map((i) => <group key={i} position={[-3.4 - i * 0.7, WY, 79.6 + i * 1.5 - t * 0.35]}><Canard s={0.62} t={t + i} petit /></group>)}
</>);

// ================================================================ le lieu
const OFF = ((getInputProps() as {off?: string[]}).off ?? []) as string[]; // débogage : `--props='{"off":["ciel","lant"]}'`
export const LieuJourNuit: React.FC<PropsJourNuit> = ({t, lum = "jour", soleil, etoiles, phare = 0, traits = 0, neige = 0, affiche = false, zone = "ville", boutique, fenetre = 0, lanterne = 0, linge = true, pale = 0, phareX = JN.phare.pied[0]}) => {
	const s = soleil ?? (lum === "jour" ? 1.5 : lum === "crep" ? 1 : lum === "aube" ? 0.08 : 0);
	const et = etoiles ?? (lum === "nuit" ? 1 : lum === "crep" ? cl(1 - s * 3, 0, 1) * 0.9 : lum === "aube" ? 0.25 : 0);
	const bout = boutique ?? (lum === "nuit" ? 0 : 1);
	const {camera} = useThree(), M = matieres(), e = etat(lum, s);
	const lights = useRef<THREE.PointLight[]>([]);
	const lampes = useMemo(() => Array.from({length: 12}, () => ({p: [0, 0] as [number, number], i: 0, c: "#ffb060", w: 2.2})), []);
	const regler = () => {
		const cp = camera.position.clone().sub(new THREE.Vector3(...JN.O));
		const l: typeof lampes = [];
		const v = ville(), cand = v.postes.filter((p) => (p[0] > 0 ? e.nuit : e.jour) > 0.05).map((p) => ({p, d: Math.hypot(p[0] - cp.x, p[2] - cp.z)})).sort((a, b) => a.d - b.d).slice(0, 11);
		for (const c of cand) l.push({p: [c.p[0] * 0.55, c.p[2]], i: 1.05 * (c.p[0] > 0 ? e.nuit : e.jour), c: "#ffb060", w: 1.4});
		if (phare > 0.02) l.push({p: [phareX, JN.phare.pied[2] + 12], i: 3 * phare, c: "#fff0c8", w: 7});
		reglerCiel({t, lum, soleil: s, etoiles: et, phare, lumieres: l, pale});
		(M.fenChaud as THREE.MeshBasicMaterial).color.setRGB(2.0, 1.45, 0.8).multiplyScalar(0.1 + 0.9 * e.nuit);
		(M.vitreJ as THREE.MeshStandardMaterial).emissive.setRGB(0.9, 0.5, 0.2).multiplyScalar(e.jour * 1.1);
		(M.vitrineVerre as THREE.MeshStandardMaterial).opacity = 0.2;
		const ba = [[-26.0, 7.0, 80.0], [-22.0, 6.0, 87.0]];
		ba.forEach((p, k) => {const L = lights.current[k]; if (L) {L.position.set(p[0], p[1], p[2]); L.intensity = 260 * bout * (0.95 + 0.05 * Math.sin(t * 3 + k));}});
	};
	regler();
	useFrame(regler);
	if (zone === "chambre") return (<>
		<Chambre t={t} fenetre={fenetre} lanterne={lanterne} />
		{neige > 0 && <group position={JN.chambre.O} />}
	</>);
	return (<>
		{!OFF.includes("ciel") && <CielEau />}
		{!OFF.includes("ville") && <VilleStatique />}
		{!OFF.includes("lant") && <Lanternes t={t} lum={lum} s={s} />}
		{!OFF.includes("linge") && linge !== false && <Linges t={t} fanions={linge === "fanions"} />}
		{!OFF.includes("arbres") && <Verdure />}
		<Canards t={t} />
		{!OFF.includes("herbe") && <group position={HERBE_C}><Herbe larg={58} prof={40} n={9000} h={0.9} t={t} graine={5} pente={PENTE_HERBE} evite={EVITE_HERBE} /></group>}
		{!OFF.includes("roseaux") && JN.roseaux.groupes.map((g, i) => <group key={i} position={g.c}><Roseaux larg={g.larg} prof={g.prof} h={JN.roseaux.h} n={g.n} t={t} graine={g.graine} pente={PENTES_ROS[i]} /></group>)}
		<group position={JN.barque.pos}><Barque long={JN.barque.long} larg={JN.barque.larg} haut={JN.barque.haut} traits={traits} /></group>
		{!OFF.includes("phare") && <Phare t={t} k={phare} x={phareX} />}
		{affiche && <Affiche />}
		{neige > 0 && <Neige t={t} k={neige} />}
		{[0, 1].map((k) => <pointLight key={k} ref={(r) => {if (r) lights.current[k] = r;}} color="#ffb868" intensity={0} distance={34} decay={2} />)}
	</>);
};

// ================================================================ lumières (Eclairage4) de chaque mode
type P = Partial<Eclairage4Props>;
const face = (c: string, i: number) => ({c, i, az: 0, el: 8});
const col = (c: THREE.Color) => "#" + c.getHexString();
const jourBase = (dir: V3): P => ({amb: "jour", ciel: "#9ec8f0", brume: ["#c8dcf0", 500, 1800], hemi: ["#a8c4ff", "#d8c8a0", 1.3], soleil: {c: "#fff0d8", i: 4.6, dir, ombre: 60},
	face: face("#dcdcff", 3.6), ombreSoleil: true, etal: {expo: 1.12, sat: 0.3, pastel: 0.04, lumieres: ["#fff4e0", 0.02], halo: 1.0}});
/** crépuscule, `s` = soleil (1 → 0) : lumière orange rasante qui s'éteint, puis clair de lune bleu ; même lumière partout dans la ville */
const crep = (s = 1, etoiles = 0): P => {
	const pal = palette(s, false, etoiles), dir = dirSoleil(Math.max(s, 0.45)), k = ss(s, 0.04, 0.5);
	const H = pal.H.clone();
	return {amb: "crepuscule", ciel: col(pal.M), brume: [col(H.clone().multiplyScalar(0.9)), 90, 900], hemi: [col(pal.M.clone().lerp(new THREE.Color("#6a78c8"), 0.35)), col(pal.H.clone().multiplyScalar(0.55)), 1.3 + 0.9 * (1 - k * 0.5)],
		soleil: k > 0.02 ? {c: col(pal.glow.clone().lerp(new THREE.Color("#ff9a50"), 0.3)), i: 1.2 + 3.6 * k, dir: [dir[0], Math.max(dir[1], 0.12), dir[2]], ombre: 120} : {c: "#8aa4ff", i: 2.2, dir: [-0.6, 0.55, 0.5], ombre: 120},
		face: face(s > 0.3 ? "#ffe0c8" : "#a8b4ff", 3.8), ombreSoleil: true, etal: {expo: 0.96, sat: 0.18, contraste: 0.11, pastel: 0.02, noirs: 0.006, lumieres: ["#ffb870", 0.03], halo: 1.25}};
};
/** aube pâle (rose froid), `s` = soleil (0 : juste avant, 1 : levé) */
const aube = (s = 0.08): P => {
	const pal = palette(s, true, 0);
	return {amb: "crepuscule", ciel: col(pal.M), brume: [col(pal.H), 240, 1400], hemi: [col(pal.M), col(pal.H.clone().multiplyScalar(0.5)), 1.2],
		soleil: {c: col(pal.glow), i: 0.8 + 2.6 * ss(s, 0, 0.6), dir: [-0.1, 0.35 + s * 0.4, -0.9], ombre: 120}, face: face("#ffe0d0", 3.4), ombreSoleil: true, etal: {expo: 1.2, sat: 0.2, lumieres: ["#ffe8d8", 0.02]}};
};
export const ECL_JN = {
	/** plein jour : soleil blanc chaud, ombres nettes, visages éclairés de face */
	jour: jourBase([0.65, 0.85, 0.3]),
	/** nuit : clair de lune bleu, hémisphère bleu nuit (jamais noir) ; fenêtres et lanternes chaudes */
	nuit: {amb: "nuit", ciel: "#17305e", brume: ["#1c2e5e", 160, 1300], hemi: ["#6a84d8", "#282446", 1.35], soleil: {c: "#98b0ff", i: 2.4, dir: [-0.55, 0.65, 0.5], ombre: 60},
		face: face("#b4c0ff", 2.6), etal: {expo: 1.2, sat: 0.14, halo: 1.2, vignette: 0.22}} as P,
	/** `crep(soleil, étoiles)` : crépuscule orange → rose → violet → bleu nuit */
	crep, /** `aube(soleil)` */ aube,
	/** chambre de nuit (zone chambre) : bougie du chevet et lune par la fenêtre */
	chambre: {amb: "salle", ciel: "#0a1030", brume: ["#0a1030", 60, 220], hemi: ["#8090ff", "#2a2040", 0.45], soleil: {c: "#9ab4ff", i: 1.4, dir: [0.2, 0.6, 0.9], ombre: 20}, face: face("#ffd8b8", 2.4), etal: {expo: 1.3, vignette: 0.3}} as P,
	/** intérieur de la boulangerie (9a) : lumière chaude des deux lampes, jour doux par la vitrine */
	boulangerie: {amb: "salle", ciel: "#b4d6f4", brume: ["#d8c8a8", 80, 300], hemi: ["#f0eee8", "#a8a4a0", 0.7], soleil: {c: "#fff0dc", i: 2.4, dir: [0.9, 0.5, 0.1], ombre: 30}, face: face("#fff8f2", 2.6), etal: {expo: 0.9, sat: 0.02, balance: "#e6eeff"}} as P,
	/** souvenir en noir et blanc : étalonnage à appliquer à n'importe quel préréglage, `ECL_JN.nb(ECL_JN.jour)` */
	nb: (e: P): P => ({...e, etal: {...(e.etal ?? {}), sat: -1, contraste: 0.18, vignette: 0.45}}),
} satisfies Record<string, unknown>;
/** Registre (à étaler dans `LIEUX` de Decors4 si besoin) */
const LieuJN: React.FC<{t: number}> = ({t}) => <LieuJourNuit t={t} />;
export const LIEUX_JN = {jourNuit: {O: JN.O, Comp: LieuJN as React.FC<{t: number}>, ecl: ECL_JN.jour}};
