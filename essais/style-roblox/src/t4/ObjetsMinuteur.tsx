// Objets de « Le minuteur » (v17/v20). Héros de la série : le MINUTEUR DE POIGNET (`MinuteurPoignet` dans le repère de la main d'un Perso4,
// `extraMainG`, ou seul). Aussi : pancakes animaux + poêle, cadre photo du grand-père (portrait rendu une fois : public/minuteur/photo-grandpere.jpg),
// cabane en couvertures, targette, oreiller trempé, lit et moniteur d'hôpital, la lumière dorée du don.
import React, {useEffect, useMemo, useRef, useState} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import {continueRender, delayRender, staticFile} from "remotion";
import {Bx, Cy, Sp, V3, emi, memoG, memoM, peint, rbox, std, cyl} from "./BriquesMinuteur";
import {alea} from "./Tex4";
import {GuirlandeLumineuse} from "../../../../bibliotheque/three/objets/ObjetsSoiree";

// ================================================================ le minuteur
const AN = 365 * 86400, p2 = (n: number) => String(n).padStart(2, "0");
/** secondes restantes → texte : « 68 A 114 J » (≥ 1 an), « 2 J 21:14:06 » (≥ 1 jour), « 00:49:12 ». */
export const formatMinuteur = (sec: number) => {
	const s = Math.max(0, Math.floor(sec));
	if (s >= AN) return `${Math.floor(s / AN)} A ${Math.floor((s % AN) / 86400)} J`;
	const hms = `${p2(Math.floor((s % 86400) / 3600))}:${p2(Math.floor((s % 3600) / 60))}:${p2(s % 60)}`;
	return s >= 86400 ? `${Math.floor(s / 86400)} J ${hms}` : hms;
};
const lignes = (t: string): string[] => {
	const m3 = /^(\d+ A \d+ J) (\d\d:\d\d:\d\d)$/.exec(t); if (m3) return [m3[1], m3[2]];
	let m = /^(\d+ J) (\d\d:\d\d:\d\d)$/.exec(t); if (m) return [m[1], m[2]];
	m = /^(\d+ A) (\d+ J)$/.exec(t); if (m) return [m[1], m[2]];
	return [t];
};
// segments a b c d e f g
const SEG: Record<string, string> = {"0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", J: "bcde", A: "abcefg"};
const largeur = (c: string) => c === ":" ? 0.42 : c === " " ? 0.45 : 1.18;
const dessinerCar = (g: CanvasRenderingContext2D, c: string, x: number, y: number, w: number, h: number, couleurOn: string, couleurOff: string) => {
	const e = h * 0.13, j = e * 0.12, k = -0.07; // épaisseur, jeu, italique
	const sk = (px: number, py: number): [number, number] => [px + (py - (y + h / 2)) * k, py];
	const poly = (pts: [number, number][]) => {g.beginPath(); pts.forEach(([px, py], i) => {const [a, b] = sk(px, py); i ? g.lineTo(a, b) : g.moveTo(a, b);}); g.closePath(); g.fill();};
	if (c === ":") {for (const f of [0.3, 0.7]) {g.fillStyle = couleurOn; poly([[x + 0.05 * w, y + h * f - e / 2], [x + 0.05 * w + e, y + h * f - e / 2], [x + 0.05 * w + e, y + h * f + e / 2], [x + 0.05 * w, y + h * f + e / 2]]);} return;}
	const H = (py: number) => poly([[x + j + e / 2, py], [x + j + e, py - e / 2], [x + w - j - e, py - e / 2], [x + w - j - e / 2, py], [x + w - j - e, py + e / 2], [x + j + e, py + e / 2]]);
	const V = (px: number, y0: number, y1: number) => poly([[px, y0 + j], [px + e / 2, y0 + j + e / 2], [px + e / 2, y1 - j - e / 2], [px, y1 - j], [px - e / 2, y1 - j - e / 2], [px - e / 2, y0 + j + e / 2]]);
	const on = SEG[c] ?? "";
	for (const s of "abcdefg") {
		g.fillStyle = on.includes(s) ? couleurOn : couleurOff;
		g.shadowBlur = on.includes(s) ? h * 0.14 : 0;
		if (s === "a") H(y + e / 2); else if (s === "g") H(y + h / 2); else if (s === "d") H(y + h - e / 2);
		else if (s === "f") V(x + e / 2, y + e / 2, y + h / 2); else if (s === "b") V(x + w - e / 2, y + e / 2, y + h / 2);
		else if (s === "e") V(x + e / 2, y + h / 2, y + h - e / 2); else V(x + w - e / 2, y + h / 2, y + h - e / 2);
	}
	g.shadowBlur = 0;
};
const W = 512, H = 256;
const dessinerEcran = (cv: HTMLCanvasElement, texte: string) => {
	const g = cv.getContext("2d")!;
	g.setTransform(1, 0, 0, 1, 0, 0);
	const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, "#190406"); f.addColorStop(1, "#0b0103"); g.fillStyle = f; g.fillRect(0, 0, W, H);
	g.shadowColor = "#ff2a1a";
	const ls = lignes(texte);
	const hs = ls.length === 1 ? [128] : [88, 112];
	const tot = hs.reduce((a, b) => a + b, 0) + (ls.length - 1) * 22;
	let y = (H - tot) / 2;
	ls.forEach((l, i) => {
		let h = hs[i];
		const um = [...l].reduce((a, c) => a + largeur(c), 0);
		let cw = h * 0.52; if (um * cw > W - 34) {const k = (W - 34) / (um * cw); cw *= k; h *= k;}
		let x = (W - um * cw) / 2 + cw * 0.09;
		for (const c of l) {if (c !== " ") dessinerCar(g, c, x, y, cw * (c === ":" ? 1 : 1), h, "#ff3322", "#170305"); x += largeur(c) * cw;}
		y += hs[i] + 22;
	});
};
const texHalo = () => {
	const cv = document.createElement("canvas"); cv.width = cv.height = 128; const g = cv.getContext("2d")!;
	const d = g.createRadialGradient(64, 64, 6, 64, 64, 63); d.addColorStop(0, "rgba(255,60,40,0.8)"); d.addColorStop(0.5, "rgba(255,40,30,0.25)"); d.addColorStop(1, "rgba(255,30,20,0)");
	g.fillStyle = d; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
let HALO_T: THREE.CanvasTexture | null = null;
const matHalo = (o: number) => memoM(`mn-halo${o}`, () => new THREE.MeshBasicMaterial({map: (HALO_T ??= texHalo()), transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false}));
const matReflet = () => memoM("mn-reflet", () => new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0.018, depthWrite: false, blending: THREE.AdditiveBlending}));

/** L'écran (canevas propre à l'instance, redessiné seulement quand le texte change), largeur `w` (rapport 2:1), face +z. */
export const EcranMinuteur: React.FC<{texte: string; w?: number; eclat?: number; halo?: number}> = ({texte, w = 0.94, eclat = 1, halo = 0.3}) => {
	const E = useMemo(() => {
		const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
		const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
		const m = new THREE.MeshBasicMaterial({map: t, toneMapped: false});
		return {cv, t, m, dernier: {v: ""}};
	}, []);
	useEffect(() => () => {E.t.dispose(); E.m.dispose();}, [E]);
	if (E.dernier.v !== texte) {dessinerEcran(E.cv, texte); E.t.needsUpdate = true; E.dernier.v = texte;}
	E.m.color.setScalar(1.45 * eclat);
	const h = w / 2;
	return (<group>
		<mesh geometry={memoG(`mn-ecr${w}`, () => new THREE.PlaneGeometry(w, h))} material={E.m} />
		<mesh geometry={memoG(`mn-halo${w}`, () => new THREE.PlaneGeometry(w * 1.45, h * 1.8))} material={matHalo(halo)} position={[0, 0, 0.012]} renderOrder={5} />
		<mesh geometry={memoG(`mn-refl${w}`, () => {const s = new THREE.Shape(); s.moveTo(-w * 0.5, h * 0.5); s.lineTo(-w * 0.16, h * 0.5); s.lineTo(-w * 0.5, -h * 0.02); return new THREE.ShapeGeometry(s);})} material={matReflet()} position={[0, 0, 0.016]} renderOrder={6} />
	</group>);
};
/** Le minuteur au poignet gauche : origine = point de la paume d'un Perso4 (`extraMainG`). `face` "devant" = écran sur le +z du bras (visible bras
 *  pendant, et dessus quand on lève l'avant-bras) ; "dehors" = +x (côté extérieur). `tourne` = rotation de l'écran (°). */
export const MinuteurPoignet: React.FC<{valeur?: number; texte?: string; s?: number; face?: "devant" | "dehors"; tourne?: number; eclat?: number; y?: number; seul?: boolean; halo?: number}> = ({valeur, texte, s = 1, face = "devant", tourne = 0, eclat = 1, y = 0.45, halo}) => {
	const txt = texte ?? formatMinuteur(valeur ?? 0);
	const bracelet = std("#101014", 0.9), boitier = std("#181a1f", 0.35, 0.3), verre = std("#050506", 0.12, 0.2), bouton = std("#2a2c34", 0.3, 0.6);
	return (<group position={[0, y, 0]} scale={[1, s, 1]} rotation={[0, face === "dehors" ? Math.PI / 2 : 0, 0]}>
		<mesh geometry={rbox(1.075, 0.3 * s, 1.075, 0.09)} material={bracelet} castShadow />
		{[-0.1, 0.1].map((dy) => <mesh key={dy} geometry={rbox(1.082, 0.018, 1.082, 0.008)} material={std("#2a2c33", 0.8)} position={[0, dy, 0]} />)}
		<mesh geometry={rbox(1.08, 0.6, 0.2, 0.09)} material={boitier} position={[0, 0, 0.55]} castShadow />
		<mesh geometry={rbox(0.985, 0.515, 0.04, 0.02)} material={verre} position={[0, 0, 0.645]} />
		<mesh geometry={rbox(0.1, 0.12, 0.08, 0.02)} material={bouton} position={[0.56, 0.08, 0.55]} />
		<group position={[0, 0, 0.668]} rotation={[0, 0, THREE.MathUtils.degToRad(tourne)]}><EcranMinuteur texte={txt} w={0.95} eclat={eclat} halo={halo} /></group>
	</group>);
};

// ================================================================ cuisine
/** Assiette et deux pancakes en forme d'animaux (lapin et ours) avec yeux en chocolat, sirop. Posée à y 0. ~2,4 de large. */
export const Pancakes: React.FC<{p?: V3; ry?: number; s?: number}> = ({p = [0, 0, 0], ry = 0, s = 1}) => {
	const pate = std("#e7a84a", 0.7), pate2 = std("#f1c46c", 0.7), choc = std("#4a2410", 0.4), sirop = std("#a85a12", 0.15), as = std("#f4f4f0", 0.25);
	const disque = (x: number, z: number, r: number, m: THREE.Material, y = 0.14, h = 0.12) => <Cy p={[x, y, z]} r={r} h={h} m={m} n={30} />;
	return (<group position={p} rotation={[0, ry, 0]} scale={s}>
		<Cy p={[0, 0.04, 0]} r={1.35} r2={1.5} h={0.09} m={as} n={48} />
		{/* lapin */}
		<group position={[-0.55, 0.05, 0.12]}>
			{disque(0, 0, 0.5, pate)}{disque(0, 0, 0.42, pate2, 0.185, 0.06)}
			{[-1, 1].map((k) => <mesh key={k} geometry={cyl(0.16, 0.16, 0.12, 20)} material={pate} position={[k * 0.22, 0.14, -0.66]} rotation={[0, -k * 0.22, 0]} scale={[1, 1, 2.3]} castShadow />)}
			{[-1, 1].map((k) => <Sp key={`y${k}`} p={[k * 0.16, 0.25, -0.06]} r={0.065} m={choc} />)}<Sp p={[0, 0.25, 0.14]} r={0.08} m={choc} s={[1.3, 0.7, 1]} />
		</group>
		{/* ours */}
		<group position={[0.62, 0.05, -0.05]}>
			{disque(0, 0, 0.5, pate)}{[-1, 1].map((k) => <React.Fragment key={k}>{disque(k * 0.4, -0.4, 0.2, pate)}{disque(k * 0.4, -0.4, 0.11, pate2, 0.2, 0.04)}</React.Fragment>)}
			{disque(0, 0.12, 0.22, pate2, 0.22, 0.06)}{[-1, 1].map((k) => <Sp key={`y${k}`} p={[k * 0.18, 0.25, -0.1]} r={0.065} m={choc} />)}<Sp p={[0, 0.27, 0.06]} r={0.07} m={choc} />
		</group>
		<Sp p={[0.05, 0.14, 0.55]} r={0.22} m={sirop} s={[2.2, 0.16, 1]} />
		<Bx p={[0.1, 0.24, 0.62]} s={[0.2, 0.1, 0.2]} c="#f7dc6a" rot={[0, 0.5, 0]} />
	</group>);
};
/** Poêle noire avec un pancake ; manche vers +z. `saut` 0…1 = le pancake saute et se retourne. */
export const Poele: React.FC<{p?: V3; ry?: number; saut?: number}> = ({p = [0, 0, 0], ry = 0, saut = 0}) => {
	const fonte = std("#1d1e22", 0.4, 0.5);
	return (<group position={p} rotation={[0, ry, 0]}>
		<Cy p={[0, 0.1, 0]} r={0.62} r2={0.78} h={0.18} m={fonte} n={36} /><Cy p={[0, 0.2, 0]} r={0.66} h={0.03} c="#34363c" n={36} />
		<Bx p={[0, 0.16, 1.35]} s={[0.18, 0.12, 1.3]} m={fonte} />
		<group position={[0, 0.27 + Math.sin(Math.PI * saut) * 1.6, 0]} rotation={[saut * Math.PI, 0, 0]}><Cy p={[0, 0, 0]} r={0.5} h={0.12} c="#e7a84a" n={30} /></group>
	</group>);
};
/** Bol de glace à deux boules. */
export const BolGlace: React.FC<{p?: V3; s?: number}> = ({p = [0, 0, 0], s = 1}) => (<group position={p} scale={s}>
	<Cy p={[0, 0.22, 0]} r={0.3} r2={0.55} h={0.44} c="#7fd0d8" n={30} />
	<Sp p={[-0.2, 0.55, 0]} r={0.3} c="#f7a8c0" /><Sp p={[0.2, 0.56, 0.05]} r={0.3} c="#fff0cc" /><Sp p={[0, 0.8, -0.02]} r={0.26} c="#8a5a3a" />
	<Bx p={[0.42, 0.82, 0.1]} s={[0.07, 0.6, 0.05]} c="#d0d4dc" rot={[0, 0, -0.6]} />
</group>);
/** Flacon de vernis rose (ouvert, pinceau à côté). */
export const Vernis: React.FC<{p?: V3; s?: number}> = ({p = [0, 0, 0], s = 1}) => (<group position={p} scale={s}>
	<Bx p={[0, 0.24, 0]} s={[0.36, 0.48, 0.36]} r={0.12} c="#ff5aa0" rug={0.15} /><Cy p={[0, 0.56, 0]} r={0.1} h={0.16} c="#e8e8ee" />
	<Cy p={[0.42, 0.07, 0.1]} r={0.09} h={0.42} c="#2a2a30" rot={[0, 0, Math.PI / 2]} /><Cy p={[0.75, 0.07, 0.1]} r={0.025} h={0.3} c="#ff5aa0" rot={[0, 0, Math.PI / 2]} />
</group>);

// ================================================================ photo du grand-père
const useTexture = (chemin: string) => {
	const [t, setT] = useState<THREE.Texture | null>(null);
	const [h] = useState(() => delayRender(`texture ${chemin}`));
	const inval = useThree((s) => s.invalidate);
	const avance = useThree((s) => s.advance);
	useEffect(() => {
		new THREE.TextureLoader().load(staticFile(chemin), (tx) => {tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; setT(tx);}, undefined, () => continueRender(h));
	}, [chemin, h]);
	useEffect(() => {if (t) {inval(); requestAnimationFrame(() => {avance(performance.now()); continueRender(h);});}}, [t, h, inval, avance]);
	return t;
};
/** Cadre en bois doré du buffet avec la photo du grand-père (public/minuteur/photo-grandpere.jpg), face +z, origine au milieu du bas, ~2,2 × 2,7. */
export const PhotoGrandPere: React.FC<{p?: V3; ry?: number; s?: number; penche?: number}> = ({p = [0, 0, 0], ry = 0, s = 1, penche = 0}) => {
	const tex = useTexture("minuteur/photo-grandpere.jpg");
	const m = useMemo(() => tex ? new THREE.MeshStandardMaterial({map: tex, roughness: 0.6, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.25}) : null, [tex]);
	const bois = std("#8a5a2a", 0.45, 0.15), or = std("#d8b054", 0.35, 0.6);
	return (<group position={p} rotation={[0, ry, penche]} scale={s}>
		<group rotation={[-0.09, 0, 0]} position={[0, 1.35, 0]}>
			<Bx p={[0, 0, -0.06]} s={[2.2, 2.7, 0.1]} c="#5a3a20" />
			{[[-1.02, 0, 0.18, 2.7], [1.02, 0, 0.18, 2.7], [0, 1.27, 2.2, 0.18], [0, -1.27, 2.2, 0.18]].map(([x, y, w, h], i) => <Bx key={i} p={[x, y, 0.04]} s={[w, h, 0.16]} m={bois} />)}
			{[[-0.9, 0, 0.05, 2.38], [0.9, 0, 0.05, 2.38], [0, 1.16, 1.84, 0.05], [0, -1.16, 1.84, 0.05]].map(([x, y, w, h], i) => <Bx key={`o${i}`} p={[x, y, 0.09]} s={[w, h, 0.05]} m={or} />)}
			{m && <mesh geometry={memoG("mn-photo", () => new THREE.PlaneGeometry(1.8, 2.3))} material={m} position={[0, 0, 0.02]} />}
		</group>
		<Bx p={[0, 0.7, -0.55]} s={[0.25, 1.4, 0.08]} c="#4a2e1a" rot={[0.4, 0, 0]} />
	</group>);
};

// ================================================================ cabane en couvertures
const tissu = (cle: string, c1: string, c2: string) => peint(`tissu-${cle}`, 256, 256, (g) => {
	g.fillStyle = c1; g.fillRect(0, 0, 256, 256); g.fillStyle = c2;
	for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 24, 256); for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 12);
}, [1, 1], {side: THREE.DoubleSide, roughness: 0.95});
/** Pan de couverture tendu entre quatre coins avec creux et plis. */
const Drap: React.FC<{a: V3; b: V3; c: V3; d: V3; mou?: number; m: THREE.Material; cle: string}> = ({a, b, c, d, mou = 0.35, m, cle}) => {
	const geo = memoG(`mn-drap-${cle}`, () => {
		const N = 18, pos: number[] = [], uv: number[] = [], idx: number[] = [];
		const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), C = new THREE.Vector3(...c), D = new THREE.Vector3(...d);
		for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
			const u = i / N, v = j / N, p = A.clone().lerp(B, u).lerp(D.clone().lerp(C, u), v);
			p.y -= mou * Math.sin(Math.PI * u) * Math.sin(Math.PI * v) + 0.07 * Math.sin(u * 17) * Math.sin(Math.PI * v); p.x += 0.05 * Math.sin(v * 13);
			pos.push(p.x, p.y, p.z); uv.push(u, v);
		}
		for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {const k = j * (N + 1) + i; idx.push(k, k + 1, k + N + 2, k, k + N + 2, k + N + 1);}
		const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
	});
	return <mesh geometry={geo} material={m} castShadow receiveShadow />;
};
/** Chaise simple (assise 1,42). */
export const ChaiseBois: React.FC<{p: V3; ry?: number; c?: string}> = ({p, ry = 0, c = "#a86a3a"}) => (<group position={p} rotation={[0, ry, 0]}>
	<Bx p={[0, 1.33, 0]} s={[1.6, 0.18, 1.6]} c={c} />{[-0.68, 0.68].flatMap((x) => [-0.68, 0.68].map((z) => <Bx key={`${x}${z}`} p={[x, 0.65, z]} s={[0.18, 1.3, 0.18]} c={c} />))}
	{[-0.68, 0.68].map((x) => <Bx key={x} p={[x, 2.35, -0.68]} s={[0.18, 1.9, 0.18]} c={c} />)}<Bx p={[0, 3.0, -0.68]} s={[1.55, 0.6, 0.14]} c={c} />
</group>);
/** La cabane : draps tendus sur deux chaises, ouverture vers +z, guirlande, coussins. ~9 × 5,6 × 6. Origine au sol au centre. */
export const Cabane: React.FC<{p?: V3; ry?: number; t?: number; guirlande?: number}> = ({p = [0, 0, 0], ry = 0, t = 0, guirlande = 1}) => (<group position={p} rotation={[0, ry, 0]}>
	<ChaiseBois p={[-3.6, 0, -1.4]} ry={Math.PI / 2} /><ChaiseBois p={[3.6, 0, -1.4]} ry={-Math.PI / 2} />
	<Drap cle="toitG" m={tissu("bleu", "#5a86c8", "#83aade")} a={[-4.8, 0.3, -3]} b={[0, 6.0, -3]} c={[0, 6.0, 2.6]} d={[-4.6, 0.3, 2.8]} mou={-0.1} />
	<Drap cle="toitD" m={tissu("rose", "#e88a8a", "#f4b0a8")} a={[0, 6.0, -3]} b={[4.8, 0.3, -3]} c={[4.6, 0.3, 2.8]} d={[0, 6.0, 2.6]} mou={-0.1} />
	<Drap cle="fond" m={tissu("jaune", "#f2c75a", "#f8dc92")} a={[-4.4, 0.2, -3.05]} b={[0, 5.8, -3.05]} c={[0, 5.8, -3.06]} d={[4.4, 0.2, -3.05]} mou={0.2} />
	{guirlande > 0 && <><GuirlandeLumineuse a={[-4.5, 0.9, 2.95]} b={[0, 6.0, 2.75]} mou={0.35} n={18} t={t} eclat={2.2 * guirlande} r={0.11} />
		<GuirlandeLumineuse a={[0, 6.0, 2.75]} b={[4.5, 0.9, 2.95]} mou={0.35} n={18} t={t} eclat={2.2 * guirlande} r={0.11} couleurs={["#ffd9a0", "#ffb0c8", "#b0e0ff"]} /></>}
	<Bx p={[0, 0.14, 0]} s={[7.2, 0.26, 5]} c="#8a5ab0" r={0.12} />
	{([[-2.3, 0.75, -1.8, "#f7e28a", 0.3], [0, 0.8, -2.2, "#7fd0c0", -0.1], [2.3, 0.72, -1.7, "#f28a5a", -0.35]] as [number, number, number, string, number][]).map(([x, y, z, c, r], i) => <Bx key={i} p={[x, y, z]} s={[2, 1.1, 0.7]} r={0.32} c={c} rot={[-0.3, 0, r]} rug={0.95} />)}
</group>);

// ================================================================ porte : targette
/** Targette (verrou à glissière) sur la face +z d'une porte ; `ferme` 0…1 = pêne poussé vers +x. */
export const Targette: React.FC<{p: V3; ry?: number; ferme?: number; s?: number}> = ({p, ry = 0, ferme = 0, s = 1}) => {
	const metal = std("#c9ccd4", 0.3, 0.85), sombre = std("#6a6e78", 0.4, 0.8);
	return (<group position={p} rotation={[0, ry, 0]} scale={s}>
		<Bx p={[0, 0, 0.03]} s={[1.3, 0.5, 0.07]} m={sombre} />
		<Bx p={[-0.4, 0, 0.12]} s={[0.22, 0.42, 0.14]} m={metal} /><Bx p={[0.3, 0, 0.12]} s={[0.22, 0.42, 0.14]} m={metal} /><Bx p={[1.02, 0, 0.1]} s={[0.3, 0.42, 0.14]} m={metal} />
		<group position={[-0.25 + 0.55 * ferme, 0, 0.14]}><Cy p={[0, 0, 0]} r={0.09} h={1.25} m={metal} rot={[0, 0, Math.PI / 2]} /><Cy p={[-0.2, 0, 0.18]} r={0.06} h={0.28} m={metal} rot={[Math.PI / 2, 0, 0]} /><Sp p={[-0.2, 0, 0.34]} r={0.1} m={metal} /></group>
		{[-0.55, 0.55].map((x) => <Sp key={x} p={[x, 0.17, 0.08]} r={0.045} m={metal} />)}
	</group>);
};

// ================================================================ l'oreiller trempé
const texOreiller = () => peint("oreiller-trempe", 512, 512, (g, r) => {
	g.fillStyle = "#f2f0ea"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "rgba(120,150,200,0.25)"; g.lineWidth = 6; for (let x = 24; x < 512; x += 64) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();}
	const tache = (x: number, y: number, R: number) => {
		g.fillStyle = "rgba(96,128,170,0.55)"; g.beginPath(); for (let i = 0; i <= 26; i++) {const a = i / 26 * 6.283, k = R * (0.75 + r() * 0.45); const px = x + Math.cos(a) * k, py = y + Math.sin(a) * k * 0.8; i ? g.lineTo(px, py) : g.moveTo(px, py);} g.fill();
		g.strokeStyle = "rgba(70,100,140,0.55)"; g.lineWidth = 3; g.stroke();
		g.fillStyle = "rgba(255,255,255,0.85)"; g.beginPath(); g.ellipse(x - R * 0.25, y - R * 0.25, R * 0.12, R * 0.07, -0.5, 0, 7); g.fill();
	};
	tache(200, 280, 100); tache(318, 320, 72); tache(150, 190, 42); tache(330, 200, 26); tache(380, 260, 16); tache(120, 350, 18);
}, [1, 1], {roughness: 0.55});
/** Oreiller gonflé, face du dessus +y ; `trempe` = taches de larmes brillantes. `w` × `d`. */
export const Oreiller: React.FC<{p?: V3; ry?: number; w?: number; d?: number; trempe?: boolean; c?: string}> = ({p = [0, 0, 0], ry = 0, w = 3.2, d = 2, trempe = false, c = "#fbfaf6"}) => {
	const geo = memoG("mn-oreiller", () => {
		const g = new THREE.BoxGeometry(1, 1, 1, 24, 8, 24), P = g.getAttribute("position");
		for (let i = 0; i < P.count; i++) {
			const x = P.getX(i) * 2, y = P.getY(i) * 2, z = P.getZ(i) * 2;
			const ex = Math.max(0, 1 - Math.abs(x) ** 4), ez = Math.max(0, 1 - Math.abs(z) ** 4), k = 0.18 + 0.82 * Math.sqrt(ex * ez);
			P.setXYZ(i, x * 0.5 * (1 - 0.05 * (1 - Math.abs(z)) ), y * 0.5 * k, z * 0.5 * (1 - 0.07 * (1 - Math.abs(x))));
		}
		g.computeVertexNormals(); return g;
	});
	return <group position={p} rotation={[0, ry, 0]}><mesh geometry={geo} material={trempe ? texOreiller() : std(c, 0.9)} scale={[w, 0.7, d]} castShadow receiveShadow /></group>;
};

// ================================================================ hôpital
/** Lit d'hôpital : tête vers −z, matelas à y 2,0 (dessus), barrières, roulettes. 4 × 8,4. */
export const LitHopital: React.FC<{p?: V3; ry?: number; children?: React.ReactNode}> = ({p = [0, 0, 0], ry = 0}) => {
	const metal = std("#b8bfca", 0.3, 0.7), blanc = std("#f4f6fa", 0.85);
	return (<group position={p} rotation={[0, ry, 0]}>
		<Bx p={[0, 1.35, 0]} s={[4.1, 0.3, 8.4]} c="#dfe4ec" />
		<Bx p={[0, 1.75, 0]} s={[3.8, 0.55, 8.1]} m={blanc} r={0.2} />
		{[-1.85, 1.85].flatMap((x) => [-3.9, 3.9].map((z) => <React.Fragment key={`${x}${z}`}><Cy p={[x, 0.8, z]} r={0.12} h={1.2} m={metal} /><Cy p={[x, 0.2, z]} r={0.22} h={0.16} c="#22242a" rot={[0, 0, Math.PI / 2]} /></React.Fragment>))}
		<Bx p={[0, 2.5, -4.25]} s={[4.3, 2.2, 0.28]} c="#8fc6c0" r={0.25} /><Bx p={[0, 1.8, 4.3]} s={[4.3, 1.3, 0.24]} c="#8fc6c0" r={0.2} />
		{[-2.05, 2.05].map((x) => <group key={x}><Cy p={[x, 2.45, -1.6]} r={0.08} h={3.6} m={metal} rot={[Math.PI / 2, 0, 0]} />{[-3.3, -1.6, 0.1].map((z) => <Cy key={z} p={[x, 2.1, z]} r={0.06} h={0.8} m={metal} />)}</group>)}
	</group>);
};
/** Draps du lit d'hôpital / d'enfant : couverture qui couvre du pied jusqu'à z = `haut` (repère du lit). */
export const Couverture: React.FC<{p: V3; w: number; l: number; h?: number; m?: THREE.Material; c?: string; cle: string}> = ({p, w, l, h = 0.55, m, c = "#cfe6f4", cle}) => {
	const geo = memoG(`mn-couv-${cle}-${w},${l},${h}`, () => {
		const g = new THREE.BoxGeometry(w, h, l, 30, 4, 40), P = g.getAttribute("position");
		for (let i = 0; i < P.count; i++) {
			const x = P.getX(i), y = P.getY(i), z = P.getZ(i), u = x / (w / 2);
			const dome = y > 0 ? (0.35 * h * Math.max(0, 1 - u * u * u * u) - h * 0.55 * u ** 8) + 0.06 * Math.sin(x * 3.1 + z * 1.7) * Math.sin(z * 2.3) : 0;
			P.setY(i, y + dome);
		}
		g.computeVertexNormals(); return g;
	});
	return <mesh geometry={geo} material={m ?? std(c, 0.95)} position={p} castShadow receiveShadow />;
};
const texTrace = () => peint("moniteur", 512, 128, (g) => {
	g.fillStyle = "#03120a"; g.fillRect(0, 0, 512, 128); g.strokeStyle = "rgba(60,200,110,0.18)"; g.lineWidth = 1; for (let x = 0; x < 512; x += 32) {g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke();} for (let y = 0; y < 128; y += 32) {g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();}
	g.strokeStyle = "#48ff8a"; g.lineWidth = 6; g.lineJoin = "round"; g.shadowColor = "#48ff8a"; g.shadowBlur = 10; g.beginPath(); g.moveTo(0, 70);
	for (let k = 0; k < 2; k++) {const o = k * 256; [[60, 70], [78, 56], [92, 70], [108, 70], [118, 86], [132, 14], [146, 112], [158, 70], [190, 70], [210, 48], [232, 70], [256, 70]].forEach(([x, y]) => g.lineTo(o + x, y));}
	g.stroke();
});
/** Moniteur cardiaque sur son pied : courbe verte qui défile (`t`), rythme (`bpm`) ; face +z. */
export const Moniteur: React.FC<{p?: V3; ry?: number; t: number; bpm?: number}> = ({p = [0, 0, 0], ry = 0, t, bpm = 92}) => {
	const src = texTrace() as THREE.MeshStandardMaterial;
	const E = useMemo(() => {const tx = src.map!.clone(); tx.needsUpdate = true; tx.wrapS = THREE.RepeatWrapping; return {tx, m: new THREE.MeshBasicMaterial({map: tx, toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3)})};}, [src]);
	useEffect(() => () => {E.tx.dispose(); E.m.dispose();}, [E]);
	E.tx.offset.x = (t * bpm / 120) % 1;
	const metal = std("#aeb4be", 0.3, 0.7);
	return (<group position={p} rotation={[0, ry, 0]}>
		<Cy p={[0, 0.15, 0]} r={0.9} h={0.2} m={metal} /><Cy p={[0, 2.2, 0]} r={0.12} h={4} m={metal} />
		<Bx p={[0, 4.7, 0]} s={[2.9, 2.0, 0.5]} r={0.18} c="#e6e9ee" rug={0.4} />
		<mesh geometry={memoG("mn-mon", () => new THREE.PlaneGeometry(2.5, 1.0))} material={E.m} position={[0, 4.95, 0.26]} />
		{[["#48ff8a", -0.8], ["#5ac8ff", 0], ["#ffd84a", 0.8]].map(([c, x]) => <Bx key={x} p={[x as number, 4.1, 0.27]} s={[0.55, 0.26, 0.02]} m={emi(c as string, 1.1)} ombre={false} />)}
	</group>);
};
/** Potence et poche de perfusion, tuyau jusqu'à `vers` (repère de la potence). */
export const Perfusion: React.FC<{p: V3; vers?: V3}> = ({p, vers = [1.8, 2.6, 0]}) => {
	const metal = std("#b4bbc6", 0.3, 0.8);
	const tube = memoG(`mn-perf-${vers.join()}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.45, 5.4, 0), new THREE.Vector3(0.5, 3.6, 0.2), new THREE.Vector3((vers[0] + 0.5) / 2, 1.9, vers[2] / 2 + 0.3), new THREE.Vector3(...vers)]), 40, 0.035, 6, false));
	return (<group position={p}>
		<Cy p={[0, 0.12, 0]} r={0.75} h={0.16} m={metal} /><Cy p={[0, 3.4, 0]} r={0.08} h={6.6} m={metal} /><Bx p={[0.25, 6.65, 0]} s={[0.7, 0.08, 0.08]} m={metal} />
		<Bx p={[0.45, 5.9, 0]} s={[0.66, 1.0, 0.24]} r={0.12} m={memoM("mn-poche", () => new THREE.MeshPhysicalMaterial({color: "#dff0ff", roughness: 0.1, transparent: true, opacity: 0.65}))} />
		<mesh geometry={tube} material={std("#e8f0f8", 0.2)} />
	</group>);
};

// ================================================================ la lumière dorée du don
/** Ruban de lumière chaude de `de` (paume d'Hugo) vers `vers` (paume de Lila) : halo doux le long d'une courbe et grains dorés qui glissent.
 *  `k` 0…1 = progression du ruban ; `t` en s. Aucune lumière forte : une lampe faible par en dessous (`lumiere`). */
export const DonDore: React.FC<{de: V3; vers: V3; t: number; k?: number; lumiere?: number}> = ({de, vers, t, k = 1, lumiere = 6}) => {
	const cle = `${de.map((x) => x.toFixed(2))}|${vers.map((x) => x.toFixed(2))}`;
	const courbe = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(...de), new THREE.Vector3((de[0] * 2 + vers[0]) / 3, Math.max(de[1], vers[1]) + 0.55, (de[2] * 2 + vers[2]) / 3 + 0.25), new THREE.Vector3((de[0] + vers[0] * 2) / 3, Math.max(de[1], vers[1]) + 0.35, (de[2] + vers[2] * 2) / 3 + 0.2), new THREE.Vector3(...vers)]), [cle]);
	const tube = useMemo(() => [new THREE.TubeGeometry(courbe, 60, 0.04, 8, false), new THREE.TubeGeometry(courbe, 60, 0.13, 10, false)], [courbe]);
	useEffect(() => () => {tube.forEach((g) => g.dispose());}, [tube]);
	const m1 = memoM("mn-or1", () => new THREE.MeshBasicMaterial({color: new THREE.Color("#ffd060").multiplyScalar(2.0), toneMapped: false}));
	const m2 = memoM("mn-or2", () => new THREE.MeshBasicMaterial({color: "#ffc040", transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}));
	tube[0].setDrawRange(0, Math.floor(60 * k) * 48); tube[1].setDrawRange(0, Math.floor(60 * k) * 60);
	const grain = memoG("mn-grain", () => new THREE.SphereGeometry(1, 8, 6));
	const r = alea(77);
	const mid = courbe.getPoint(0.5);
	return (<group>
		<mesh geometry={tube[0]} material={m1} /><mesh geometry={tube[1]} material={m2} />
		{Array.from({length: 60}, (_, i) => {
			const u = (r() + t * (0.16 + r() * 0.14)) % 1, a = r() * 6.28 + t * (1 + r() * 2), d = 0.08 + r() * 0.28;
			if (u > k) return null;
			const p = courbe.getPoint(u);
			return <mesh key={i} geometry={grain} material={m1} position={[p.x + Math.cos(a) * d * Math.sin(Math.PI * u), p.y + Math.sin(a) * d * Math.sin(Math.PI * u), p.z + Math.cos(a * 1.3) * d * 0.5]} scale={0.02 + r() * 0.035} />;
		})}
		<pointLight position={[mid.x, mid.y - 0.5, mid.z + 0.6]} color="#ffb850" intensity={lumiere * k} distance={8} decay={2} />
	</group>);
};
