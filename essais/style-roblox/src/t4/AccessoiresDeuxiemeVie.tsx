// Accessoires de « La deuxième vie » (Anime Cube, 17/12/2026), posés par `extraTete` (repère de la tête : centre de la tête,
// yeux vers y +0,17, bouche vers −0,36, menton −0,6 ; face avant à z ≈ 0,6).
import React, {useMemo} from "react";
import * as THREE from "three";
import {alea} from "./Tex4";

/** Barbiche du Gardien du cristal : courte, taillée en pointe sous le menton. Mèches effilées à facettes qui naissent sous la
 *  bouche (jamais dessus : la bouche reste libre pour parler) et sur le bas de la mâchoire, puis se rejoignent en une pointe. */
export const Barbiche: React.FC<{c?: string; c2?: string}> = ({c = "#ecebf2", c2 = "#b4b0c4"}) => {
	const geo = useMemo(() => {
		const r = alea(2177), pos: number[] = [], col: number[] = [], idx: number[] = [], C1 = new THREE.Color(c), C2 = new THREE.Color(c2);
		let base = 0;
		// surface de la tête R6 (cylindre de rayon 0,6, bas arrondi par un congé de 0,3)
		const surface = (az: number, y: number, off = 0.02) => {
			const rr = y < -0.3 ? 0.3 + Math.sqrt(Math.max(0, 0.09 - (y + 0.3) ** 2)) : 0.6;
			return new THREE.Vector3(Math.sin(az) * (rr + off), y, Math.cos(az) * (rr + off));
		};
		const meche = (pts: THREE.Vector3[], larg: number, teinte: THREE.Color) => {
			const cv = new THREE.CatmullRomCurve3(pts), S = 10, N = 5;
			for (let j = 0; j <= S; j++) {
				const u = j / S, p = cv.getPoint(u), tg = cv.getTangent(u), a = new THREE.Vector3(0, 0, 1).cross(tg).normalize(), b = tg.clone().cross(a).normalize();
				const rr = larg * Math.pow(1 - u, 0.9) * (0.6 + 0.4 * Math.sin(Math.min(1, u * 4 + 0.2) * Math.PI / 2));
				for (let k = 0; k < N; k++) {const th = (k / N) * Math.PI * 2; pos.push(p.x + (a.x * Math.cos(th) * 1.4 + b.x * Math.sin(th) * 0.55) * rr, p.y + (a.y * Math.cos(th) * 1.4 + b.y * Math.sin(th) * 0.55) * rr, p.z + (a.z * Math.cos(th) * 1.4 + b.z * Math.sin(th) * 0.55) * rr);
					const cc = teinte.clone().lerp(C2, u * 0.3 + (k % 2) * 0.08); col.push(cc.r, cc.g, cc.b);}
				if (j < S) for (let k = 0; k < N; k++) {const a0 = base + j * N + k, a1 = base + j * N + ((k + 1) % N), b0 = a0 + N, b1 = a1 + N; idx.push(a0, b0, a1, a1, b0, b1);}
			}
			base += (S + 1) * N;
		};
		// tout reste sur la face avant de la tête (pas de cou en R6 : sous le menton, une barbe tomberait sur le torse)
		const POINTE = new THREE.Vector3(0, -0.8, 0.64);
		for (let i = 0; i < 11; i++) {
			const t = i / 10, az = (t - 0.5) * 2 * 0.42 + (r() - 0.5) * 0.04, cote = Math.abs(az);
			// racines sous la bouche (bas de la lèvre ≈ −0,44 grande ouverte) : −0,49 au milieu, un peu plus bas sur les côtés
			const p0 = surface(az, -0.47 - cote * 0.1, 0.01);
			const p1 = surface(az * 0.7, -0.57 - cote * 0.04, 0.03);
			const p2 = new THREE.Vector3(Math.sin(az) * 0.2, -0.66, 0.6);
			const p3 = POINTE.clone().add(new THREE.Vector3((r() - 0.5) * 0.03, (r() - 0.5) * 0.02, 0));
			meche([p0, p1, p2, p3], 0.085 + r() * 0.02, C1.clone().multiplyScalar(0.94 + r() * 0.08));
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
		const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
	}, [c, c2]);
	const m = useMemo(() => new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.85, flatShading: true}), []);
	return <mesh geometry={geo} material={m} castShadow />;
};

/** Couronne royale de Kael (flash-back du couronnement), d'un seul tenant : bandeau d'or continu légèrement évasé, posé au-dessus de
 *  la frange et assez large pour ne pas être percé par les mèches (rayon ≥ celui des cheveux), bord haut découpé en fleurons
 *  réguliers (8 grands en ogive, 8 petits entre eux), filet en relief en bas, pierres en cabochon serties DANS le bandeau (moitié
 *  enfoncée : rien ne flotte). Or métallique comme `fermoirOr` (métal 0,55, rugosité 0,3). Repère de la tête (`extraTete`). */
export const CouronneRoyale: React.FC<{c?: string; y?: number; r?: number; incline?: number}> = ({c = "#f2c248", y = 0.5, r = 0.84, incline = -7}) => {
	const geo = useMemo(() => {
		const N = 192, H0 = 0.13, EP = 0.045, evase = 0.05, pos: number[] = [], idx: number[] = [];
		// hauteur du bord haut : grands fleurons en ogive (u = 0,5) et petits entre eux (u = 0)
		const haut = (a: number) => {
			const u = ((a / (Math.PI * 2)) * 8) % 1, d = Math.abs(2 * u - 1);
			return H0 + 0.2 * Math.pow(Math.max(0, 1 - d * 1.25), 1.7) + 0.07 * Math.pow(Math.max(0, d * 3 - 2), 2);
		};
		const R = (yy: number, dedans: boolean) => r + evase * (yy / 0.33) - (dedans ? EP : 0);
		// 4 sommets par colonne : bas extérieur, haut extérieur, haut intérieur, bas intérieur
		for (let i = 0; i < N; i++) {
			const a = (i / N) * Math.PI * 2, s = Math.sin(a), co = Math.cos(a), h = haut(a);
			for (const [yy, d] of [[0, false], [h, false], [h, true], [0, true]] as [number, boolean][]) pos.push(s * R(yy, d), yy, co * R(yy, d));
		}
		for (let i = 0; i < N; i++) {
			const a = i * 4, b = ((i + 1) % N) * 4;
			for (let k = 0; k < 4; k++) {const k2 = (k + 1) % 4; idx.push(a + k, b + k, a + k2, a + k2, b + k, b + k2);}
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
		const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
	}, [r]);
	const or = useMemo(() => new THREE.MeshStandardMaterial({color: c, roughness: 0.3, metalness: 0.55, side: THREE.DoubleSide}), [c]);
	const filet = useMemo(() => new THREE.MeshStandardMaterial({color: c, roughness: 0.28, metalness: 0.6}), [c]);
	const pierres: [number, string][] = [[0, "#b0182a"], [Math.PI / 2, "#1e4fb8"], [-Math.PI / 2, "#1e4fb8"], [Math.PI, "#b0182a"], [Math.PI / 4, "#1f8a5a"], [-Math.PI / 4, "#1f8a5a"]];
	return (<group position={[0, y, -0.02]} rotation={[THREE.MathUtils.degToRad(incline), 0, 0]}>
		<mesh geometry={geo} material={or} castShadow />
		{/* filet en relief au bas du bandeau, et un second au-dessus des pierres */}
		<mesh material={filet} position={[0, 0.018, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[r + 0.004, 0.02, 6, 96]} /></mesh>
		{pierres.map(([a, col], i) => (
			<group key={i} rotation={[0, a, 0]}>
				{/* sertissage : disque d'or plat puis cabochon à moitié enfoncé, collés à la face extérieure */}
				<mesh position={[0, 0.075, r + 0.012]} scale={[0.07, 0.06, 0.02]} material={filet}><sphereGeometry args={[1, 16, 10]} /></mesh>
				<mesh position={[0, 0.075, r + 0.026]} scale={[0.05, 0.043, 0.022]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color={col} roughness={0.15} metalness={0.1} /></mesh>
			</group>
		))}
	</group>);
};

// ================================================================ tenues « premium » (17/12/2026, retour de Sacha : Kael roi et la garde
// royale « simplistes ») : pièces qui dépassent du corps et l'épousent, dans le repère du buste (`extraBuste` : hanches à y 0,
// épaules à y 2, avant du torse à z 0,5) ou du bassin (`extraBassin` : pieds à y 0, hanches à y 2).
const toileCanvas = (w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void) => {
	const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!);
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
/** Hermine : fond blanc cassé à poil fin, mouchetures noires (queues d'hermine) en quinconce. */
const hermine = (g: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, pas = 64) => {
	g.fillStyle = "#f3f0e8"; g.fillRect(x0, y0, w, h);
	const r = alea(77);
	for (let i = 0; i < w * h / 90; i++) {g.fillStyle = r() < 0.5 ? "rgba(220,214,200,0.5)" : "rgba(255,255,255,0.6)"; g.fillRect(x0 + r() * w, y0 + r() * h, 1.5, 4);}
	g.fillStyle = "#16141a";
	for (let j = 0, y = y0 + pas / 2; y < y0 + h; y += pas * 0.8, j++) for (let x = x0 + (j % 2) * pas / 2 + pas / 4; x < x0 + w; x += pas) {
		g.beginPath(); g.moveTo(x, y - 9); g.quadraticCurveTo(x + 6, y + 4, x, y + 12); g.quadraticCurveTo(x - 6, y + 4, x, y - 9); g.fill();
		g.fillRect(x - 5, y - 11, 2, 5); g.fillRect(x + 3, y - 11, 2, 5);
	}
};
const MANTEAU = (() => {
	const nx = 30, ny = 30, pos: number[] = [], uv: number[] = [], idx: number[] = [];
	for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
		const u = i / nx * 2 - 1, t = j / ny;
		const larg = 1.1 + 0.95 * Math.pow(t, 0.8);
		const pli = Math.sin(u * 8.5 + 0.6) * 0.07 * t;
		let z = -0.62 - 0.5 * t - (1 - u * u) * 0.1 * Math.min(1, t * 3) + pli;
		const epaule = Math.max(0, 1 - t / 0.08) * Math.max(0, Math.abs(u) - 0.55) / 0.45;
		z += epaule * 0.8;
		const y = 2.1 - t * 3.98 + (t > 0.95 ? Math.sin(u * 13) * 0.03 : 0) - epaule * 0.02;
		pos.push(u * larg, y, z); uv.push(i / nx, t);
	}
	for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
	return g;
})();
/** Manteau royal de Kael (flash-back) : longue cape de velours `c` jusqu'aux chevilles, bordée d'hermine sur les côtés et le bas,
 *  doublée d'hermine ; col d'hermine qui épouse les épaules et passe derrière la nuque ; fermoir de deux rosaces d'or reliées par
 *  une chaîne (or de `fermoirOr`). */
export const ManteauRoyal: React.FC<{c?: string; or?: string}> = ({c = "#1f2b62", or = "#f2c248"}) => {
	const m = useMemo(() => {
		const velours = toileCanvas(512, 1024, (g) => {
			const d = g.createLinearGradient(0, 0, 512, 0); d.addColorStop(0, c); d.addColorStop(0.5, new THREE.Color(c).multiplyScalar(1.15).getStyle()); d.addColorStop(1, c);
			g.fillStyle = d; g.fillRect(0, 0, 512, 1024);
			// semis discret de fleurons d'or (motif simple, pas de logo)
			g.fillStyle = "rgba(242,194,72,0.35)";
			for (let j = 0, y = 70; y < 940; y += 110, j++) for (let x = 60 + (j % 2) * 55; x < 470; x += 110) {g.beginPath(); for (let k = 0; k < 8; k++) {const a = (k / 8) * Math.PI * 2, R = k % 2 ? 4 : 11; g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R);} g.fill();}
			// hermine sur les bords (côtés et bas), filet d'or à la jonction ; le bas du canevas = le bas du manteau
			hermine(g, 0, 0, 40, 1024, 40); hermine(g, 472, 0, 40, 1024, 40); hermine(g, 0, 940, 512, 84, 44);
			g.fillStyle = or; g.fillRect(40, 0, 5, 940); g.fillRect(467, 0, 5, 940); g.fillRect(40, 935, 432, 5);
		});
		velours.flipY = false;
		const doubl = toileCanvas(512, 1024, (g) => hermine(g, 0, 0, 512, 1024, 52));
		return {
			dessus: new THREE.MeshStandardMaterial({map: velours, roughness: 0.82, side: THREE.BackSide}),
			doublure: new THREE.MeshStandardMaterial({map: doubl, roughness: 0.95, side: THREE.FrontSide}),
			col: new THREE.MeshStandardMaterial({map: toileCanvas(1024, 128, (g) => hermine(g, 0, 0, 1024, 128, 40)), roughness: 0.95}),
			or: new THREE.MeshStandardMaterial({color: or, roughness: 0.3, metalness: 0.55}),
		};
	}, [c, or]);
	const col = useMemo(() => {
		const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
		const cv = new THREE.CatmullRomCurve3([V(-0.6, 1.62, 0.6), V(-0.92, 1.86, 0.42), V(-1.0, 2.06, -0.05), V(-0.62, 2.14, -0.5), V(0, 2.16, -0.64), V(0.62, 2.14, -0.5), V(1.0, 2.06, -0.05), V(0.92, 1.86, 0.42), V(0.6, 1.62, 0.6)]);
		const g = new THREE.TubeGeometry(cv, 100, 0.17, 12, false);
		const chaine = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.58, 1.6, 0.7), V(-0.3, 1.47, 0.72), V(0, 1.43, 0.73), V(0.3, 1.47, 0.72), V(0.58, 1.6, 0.7)]), 40, 0.022, 6, false);
		return {g, chaine};
	}, []);
	return (<group>
		<mesh geometry={MANTEAU} material={m.dessus} castShadow receiveShadow />
		<mesh geometry={MANTEAU} material={m.doublure} receiveShadow />
		<mesh geometry={col.g} material={m.col} castShadow receiveShadow />
		<mesh geometry={col.chaine} material={m.or} castShadow />
		{[-1, 1].map((s) => (<group key={s} position={[s * 0.6, 1.62, 0.72]}>
			<mesh material={m.or} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.11, 0.11, 0.05, 12]} /></mesh>
			{Array.from({length: 8}, (_, k) => {const a = (k / 8) * Math.PI * 2; return <mesh key={k} material={m.or} position={[Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.01]} scale={0.035}><sphereGeometry args={[1, 8, 6]} /></mesh>;})}
			<mesh position={[0, 0, 0.04]} scale={[0.05, 0.05, 0.03]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#b0182a" roughness={0.15} /></mesh>
		</group>))}
	</group>);
};

/** Gorgerin d'or (garde royale) : collet qui entoure la base du cou, posé sur les épaules, avec une bavette en croissant sur le haut
 *  de la poitrine ; liseré `lis`. Reste sous la bouche (haut à y 2,12 dans le repère du buste). */
export const Gorgerin: React.FC<{or?: string; lis?: string}> = ({or = "#d6aa3e", lis = "#8fd2bf"}) => {
	const geo = useMemo(() => {
		const prof = [new THREE.Vector2(0.74, 1.98), new THREE.Vector2(0.72, 2.04), new THREE.Vector2(0.66, 2.1), new THREE.Vector2(0.63, 2.12)];
		const anneau = new THREE.LatheGeometry(prof, 32); anneau.scale(1.25, 1, 0.82);
		const f = new THREE.Shape(); f.moveTo(-0.62, 2.0); f.quadraticCurveTo(0, 1.98, 0.62, 2.0); f.quadraticCurveTo(0.5, 1.72, 0, 1.66); f.quadraticCurveTo(-0.5, 1.72, -0.62, 2.0);
		const bavette = new THREE.ExtrudeGeometry(f, {depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1}); bavette.translate(0, 0, 0.52);
		const filet = new THREE.TorusGeometry(1, 0.02, 6, 48); filet.rotateX(Math.PI / 2); filet.scale(0.74 * 1.25, 1, 0.74 * 0.82); filet.translate(0, 1.985, 0);
		return {anneau, bavette, filet};
	}, []);
	const m = useMemo(() => ({or: new THREE.MeshStandardMaterial({color: or, roughness: 0.32, metalness: 0.55, side: THREE.DoubleSide}), lis: new THREE.MeshStandardMaterial({color: lis, roughness: 0.5})}), [or, lis]);
	return (<group>
		<mesh geometry={geo.anneau} material={m.or} castShadow receiveShadow />
		<mesh geometry={geo.bavette} material={m.or} castShadow receiveShadow />
		<mesh geometry={geo.filet} material={m.lis} />
	</group>);
};

/** Fermoir de cape d'or : deux rosaces aux attaches de la cape, sur le devant des épaules, reliées par une chaînette. */
export const FermoirCape: React.FC<{or?: string; pierre?: string}> = ({or = "#f2c248", pierre = "#2a8f7e"}) => {
	const chaine = useMemo(() => {
		const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.86, 1.9, 0.42), V(-0.4, 1.62, 0.6), V(0, 1.56, 0.62), V(0.4, 1.62, 0.6), V(0.86, 1.9, 0.42)]), 40, 0.02, 6, false);
	}, []);
	const m = useMemo(() => new THREE.MeshStandardMaterial({color: or, roughness: 0.3, metalness: 0.55}), [or]);
	return (<group>
		<mesh geometry={chaine} material={m} castShadow />
		{[-1, 1].map((s) => (<group key={s} position={[s * 0.88, 1.92, 0.44]} rotation={[-0.5, s * 0.5, 0]}>
			<mesh material={m} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.1, 0.1, 0.05, 12]} /></mesh>
			<mesh position={[0, 0, 0.035]} scale={[0.05, 0.05, 0.03]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color={pierre} roughness={0.15} /></mesh>
		</group>))}
	</group>);
};

/** Épée au fourreau à la hanche gauche (repère du bassin) : fourreau de cuir sombre à chape et bouterolle d'or, incliné vers l'arrière,
 *  garde en croix et pommeau d'or qui dépassent devant la hanche. */
export const Fourreau: React.FC<{cuir?: string; or?: string}> = ({cuir = "#2a1e1c", or = "#d6aa3e"}) => {
	const m = useMemo(() => ({cuir: new THREE.MeshStandardMaterial({color: cuir, roughness: 0.6}), or: new THREE.MeshStandardMaterial({color: or, roughness: 0.32, metalness: 0.55}), poignee: new THREE.MeshStandardMaterial({color: "#3a2a22", roughness: 0.7})}), [cuir, or]);
	return (<group position={[1.12, 1.88, 0.05]} rotation={[0.55, 0, 0.06]}>
		{/* fourreau : de la hanche vers le bas et l'arrière */}
		<mesh material={m.cuir} position={[0, -0.85, 0]} castShadow><boxGeometry args={[0.09, 1.7, 0.2]} /></mesh>
		<mesh material={m.or} position={[0, -0.05, 0]} castShadow><boxGeometry args={[0.11, 0.18, 0.23]} /></mesh>
		<mesh material={m.or} position={[0, -1.66, 0]} castShadow><boxGeometry args={[0.11, 0.16, 0.22]} /></mesh>
		{/* garde, poignée, pommeau */}
		<mesh material={m.or} position={[0, 0.06, 0]} castShadow><boxGeometry args={[0.1, 0.07, 0.5]} /></mesh>
		<mesh material={m.poignee} position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.045, 0.05, 0.4, 8]} /></mesh>
		<mesh material={m.or} position={[0, 0.53, 0]} castShadow><sphereGeometry args={[0.075, 10, 8]} /></mesh>
	</group>);
};
