// Accessoires de la troupe « Le mur d'eau » (v01, chaîne ville-absurde, 16/12/2026) : pièces posées par les emplacements
// `extraTete` (repère : centre de la tête, visage vers +z, tête de rayon 0,6 et de hauteur 1,2), `extraBuste` (torse de y 0 à 2,
// z ±0,5, x ±1) et `extraBassin` (pieds à y 0) de Perso4, objets tenus (`objetD` / `objetG` : repère de la main, -y le long des
// doigts), et le homard. Tout en code, matières mates, une seule teinte par pièce (la lumière fait les ombres).
import React, {useMemo} from "react";
import * as THREE from "three";
import {mat4} from "./Perso4";
import {alea, nuance} from "./Tex4";

const rad = THREE.MathUtils.degToRad;
/** Temps commun des accessoires animés (mèches longues) : mis à jour par le décor (`EauGlobale` de LieuMurEau) ; 0 hors décor. */
export const TEMPS_VILLE = {value: 0};
const lumiM = (c: string, f: number) => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(f), toneMapped: false});
const cacheL = new Map<string, THREE.Material>();
const lumi = (c: string, f: number) => {const k = c + f; let m = cacheL.get(k); if (!m) {m = lumiM(c, f); cacheL.set(k, m);} return m;};

// ---------------------------------------------------------------- tête
/** Chèche (turban de toile enroulé) : tours de toile un peu inclinés autour du crâne, dessus bombé, pan qui tombe derrière.
 *  À porter avec `coiffure: "chauve"`. */
export const Cheche: React.FC<{c: string; bande?: string}> = ({c, bande}) => {
	const m = mat4(c, 0.92), mb = mat4(bande ?? nuance(c, 0.8), 0.9);
	return (<group position={[0, 0.02, 0]}>
		{[[0.2, 0.64, 0.15, -6], [0.36, 0.63, 0.15, 7], [0.5, 0.56, 0.14, -4]].map(([y, r, e, a], i) =>
			<mesh key={i} material={i === 1 && bande ? mb : m} position={[0, y, 0]} rotation={[rad(90 + a), 0, rad(a * 0.6)]} castShadow receiveShadow><torusGeometry args={[r, e, 10, 32]} /></mesh>)}
		<mesh material={m} position={[0, 0.5, -0.02]} scale={[0.6, 0.3, 0.6]} castShadow><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
		{/* pan de toile derrière l'oreille gauche */}
		<mesh material={m} position={[0.42, -0.25, -0.42]} rotation={[rad(10), rad(-35), rad(-6)]} castShadow><boxGeometry args={[0.36, 1.0, 0.07]} /></mesh>
	</group>);
};
/** Barbe de papi (refaite le 16/12/2026 : « un bloc blanc ») : mèches effilées à facettes (comme les cheveux de Cheveux4), blanc
 *  nuancé de gris, enracinées le long de la mâchoire et sous la bouche (jamais sur les yeux, la bouche ni le chèche), qui descendent sur
 *  la poitrine en restant devant le torse ; moustache AU-DESSUS de la bouche, en deux mèches qui contournent les coins de la bouche
 *  et rejoignent la barbe. Repère de la tête (17/12/2026, mesuré sur la texture du visage : yeux vers y +0,17, bouche vers −0,36 et
 *  ±0,2 rad de large, menton à −0,6, torse devant z 0,5 sous y −0,6). `longueur` 0,55 pour un personnage couché. `devantZ` (18/12/2026,
 *  défaut 0,56 inchangé) = profondeur minimale des mèches sous le menton : plus grand pour passer devant un gros col de fourrure. */
export const Barbe: React.FC<{c?: string; c2?: string; longueur?: number; devantZ?: number;
	/** (19/12/2026, Père Noël) moustache remontée de `moustacheDy` (+ = plus haut) et pointes relevées de `moustacheReleve` : la bouche
	 *  se voit dessous. 0 = moustache d'origine (papi). */
	moustacheDy?: number; moustacheReleve?: number}> = ({c = "#f4f1ea", c2 = "#b8b4ae", longueur = 1, devantZ = 0.56, moustacheDy = 0, moustacheReleve = 0}) => {
	const geo = useMemo(() => {
		const r = alea(1914), pos: number[] = [], col: number[] = [], idx: number[] = [], C1 = new THREE.Color(c), C2 = new THREE.Color(c2);
		let base = 0;
		const surface = (az: number, y: number, off = 0.02) => {
			const rr = y < -0.3 ? 0.3 + Math.sqrt(Math.max(0, 0.09 - (y + 0.3) ** 2)) : 0.6;
			return new THREE.Vector3(Math.sin(az) * (rr + off), y, Math.cos(az) * (rr + off));
		};
		const meche = (pts: THREE.Vector3[], larg: number, teinte: THREE.Color) => {
			const cv = new THREE.CatmullRomCurve3(pts), S = 12, N = 5;
			for (let j = 0; j <= S; j++) {
				const u = j / S, p = cv.getPoint(u), tg = cv.getTangent(u), a = new THREE.Vector3(0, 0, 1).cross(tg).normalize(), b = tg.clone().cross(a).normalize();
				const rr = larg * Math.pow(1 - u, 0.8) * (0.55 + 0.45 * Math.sin(Math.min(1, u * 4 + 0.2) * Math.PI / 2));
				for (let k = 0; k < N; k++) {const th = (k / N) * Math.PI * 2; pos.push(p.x + (a.x * Math.cos(th) * 1.5 + b.x * Math.sin(th) * 0.6) * rr, p.y + (a.y * Math.cos(th) * 1.5 + b.y * Math.sin(th) * 0.6) * rr, p.z + (a.z * Math.cos(th) * 1.5 + b.z * Math.sin(th) * 0.6) * rr);
					const cc = teinte.clone().lerp(C2, u * 0.35 + (k % 2) * 0.08); col.push(cc.r, cc.g, cc.b);}
				if (j < S) for (let k = 0; k < N; k++) {const a0 = base + j * N + k, a1 = base + j * N + ((k + 1) % N), b0 = a0 + N, b1 = a1 + N; idx.push(a0, b0, a1, a1, b0, b1);}
			}
			base += (S + 1) * N;
		};
		const devant = (v: THREE.Vector3) => {if (v.y < -0.62) v.z = Math.max(v.z, devantZ + Math.cos(v.x * 1.4) * 0.06); return v;};
		// barbe : racines sur la mâchoire (côtés hauts, menton bas), mèches qui descendent sur la poitrine, les centrales plus longues
		for (let i = 0; i < 34; i++) {
			const t = i / 33, az = (t - 0.5) * 2 * 1.45 + (r() - 0.5) * 0.06, cote = Math.abs(az);
			// sous la bouche (qui descend jusqu'à −0,43 grande ouverte) au milieu, favoris qui remontent sur les côtés
			const y0 = cote > 0.62 ? -0.2 - (1.45 - cote) * 0.32 : -0.47 - (0.62 - cote) * 0.06;
			const p0 = surface(az, y0, 0.01), out = new THREE.Vector3(p0.x, 0, p0.z).normalize();
			const L = (0.55 + (1 - Math.min(1, cote / 1.4)) * 0.95) * longueur * (0.85 + r() * 0.3);
			const p1 = p0.clone().addScaledVector(out, 0.1).add(new THREE.Vector3(0, -0.18, 0));
			const p2 = devant(new THREE.Vector3(p0.x * 0.82, p0.y - L * 0.55, p0.z + 0.08));
			const p3 = devant(new THREE.Vector3(p0.x * 0.55 + (r() - 0.5) * 0.1, p0.y - L, p0.z * 0.8 + 0.1));
			meche([p0, p1, p2, p3], 0.075 + r() * 0.03, C1.clone().multiplyScalar(0.92 + r() * 0.1));
		}
		// moustache : deux mèches sous le nez, qui descendent rejoindre la barbe aux coins de la bouche
		for (const k of [-1, 1]) for (let m = 0; m < 3; m++) {
			const a0 = k * (0.04 + m * 0.035), y0 = -0.255 - m * 0.012 + moustacheDy, rl = moustacheReleve;
			meche([surface(a0, y0, 0.03), surface(k * 0.26, y0 - 0.025, 0.04), surface(k * (0.4 + rl * 0.6), -0.36 + moustacheDy + rl, 0.045), surface(k * (0.5 + rl), -0.5 + moustacheDy + rl * 1.6, 0.05)], 0.04, C1);
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
		const n = g.toNonIndexed(); n.computeVertexNormals(); return n;
	}, [c, c2, longueur, devantZ, moustacheDy, moustacheReleve]);
	const m = useMemo(() => new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.85, flatShading: true}), []);
	return <mesh geometry={geo} material={m} castShadow receiveShadow />;
};
/** Moustache en deux pans effilés, pointes relevées (le maire) ou tombantes. */
export const Moustache: React.FC<{c: string; y?: number; relevee?: boolean; large?: number}> = ({c, y = -0.3, relevee, large = 1}) => {
	const m = mat4(c, 0.9);
	return (<group position={[0, y, 0.6]}>
		{[-1, 1].map((k) => <group key={k} rotation={[0, 0, k * rad(relevee ? -14 : 10)]}>
			<mesh material={m} position={[k * 0.14 * large, 0, 0.02]} rotation={[0, 0, rad(90)]} scale={[0.07, 0.17 * large, 0.06]} castShadow><coneGeometry args={[1, 2, 8]} /></mesh>
		</group>)}
	</group>);
};
/** Moustache en guidon qui épouse la tête (17/12/2026, le maire : l'ancienne faisait un bec qui ressortait) : deux moitiés
 *  symétriques de 4 mèches effilées, aplaties contre la peau (section ellipse, posée sur la surface : aucun vide, rien qui dépasse
 *  de profil), qui partent sous le nez, s'écartent vers les joues et relèvent la pointe. Posée au-dessus de la bouche (bouche vers
 *  y −0,36 dans le repère de la tête). `y` = hauteur du milieu, `large` = écart des pointes (rad), `releve` = remontée des pointes. */
export const MoustacheGuidon: React.FC<{c: string; y?: number; large?: number; releve?: number; epais?: number}> = ({c, y = -0.262, large = 0.62, releve = 0.075, epais = 1}) => {
	const geo = useMemo(() => {
		const pos: number[] = [], col: number[] = [], idx: number[] = [], C1 = new THREE.Color(c);
		let base = 0;
		const surf = (az: number, yy: number) => {const rr = yy < -0.3 ? 0.3 + Math.sqrt(Math.max(0, 0.09 - (yy + 0.3) ** 2)) : 0.6; return {p: new THREE.Vector3(Math.sin(az) * rr, yy, Math.cos(az) * rr), n: new THREE.Vector3(Math.sin(az), 0, Math.cos(az))};};
		const meche = (pts: [number, number][], larg: number, teinte: THREE.Color) => {
			const S = 16, N = 6;
			const P = pts.map(([a, yy]) => surf(a, yy).p), cv = new THREE.CatmullRomCurve3(P);
			for (let j = 0; j <= S; j++) {
				const u = j / S, q = cv.getPoint(u), tg = cv.getTangent(u), az = Math.atan2(q.x, q.z), n = new THREE.Vector3(Math.sin(az), 0, Math.cos(az));
				const lat = new THREE.Vector3().crossVectors(n, tg).normalize();
				const w = larg * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.95)), 0.7) * (1 - 0.65 * u * u), ep = w * 0.42;
				const centre = q.clone().addScaledVector(n, ep * 0.55 + 0.004);
				for (let k = 0; k < N; k++) {const th = (k / N) * Math.PI * 2, v = centre.clone().addScaledVector(lat, Math.cos(th) * w).addScaledVector(n, Math.sin(th) * ep);
					pos.push(v.x, v.y, v.z); const cc = teinte.clone().multiplyScalar(0.85 + 0.25 * Math.max(0, Math.sin(th))); col.push(cc.r, cc.g, cc.b);}
				if (j < S) for (let k = 0; k < N; k++) {const a0 = base + j * N + k, a1 = base + j * N + ((k + 1) % N); idx.push(a0, a0 + N, a1, a1, a0 + N, a1 + N);}
			}
			base += (S + 1) * N;
		};
		for (const k of [-1, 1]) for (let m = 0; m < 4; m++) {
			const dy = (m - 1.5) * 0.012 * epais, a0 = k * (0.015 + m * 0.012);
			meche([[a0, y + dy + 0.004], [k * large * 0.32, y + dy - 0.012], [k * large * 0.62, y + dy - 0.014], [k * large * 0.86, y + dy + releve * 0.35], [k * large, y + dy + releve]],
				(0.03 - m * 0.002) * epais, C1.clone().multiplyScalar(0.92 + m * 0.04));
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
		return g;
	}, [c, y, large, releve, epais]);
	const m = useMemo(() => new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.8}), []);
	return <mesh geometry={geo} material={m} castShadow receiveShadow />;
};
/** Chapeau melon : calotte bombée, ruban, bord roulé. */
export const ChapeauMelon: React.FC<{c: string; ruban?: string}> = ({c, ruban = "#7a1a1a"}) => (
	<group position={[0, 0.52, -0.02]} rotation={[rad(-5), 0, rad(-4)]}>
		<mesh material={mat4(c, 0.55)} position={[0, 0.1, 0]} scale={[0.66, 0.6, 0.66]} castShadow><sphereGeometry args={[1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
		<mesh material={mat4(c, 0.55)} position={[0, 0.06, 0]} castShadow><cylinderGeometry args={[0.66, 0.67, 0.12, 28]} /></mesh>
		<mesh material={mat4(ruban, 0.7)} position={[0, 0.13, 0]}><cylinderGeometry args={[0.675, 0.675, 0.12, 28, 1, true]} /></mesh>
		<mesh material={mat4(c, 0.55)} position={[0, 0.0, 0]} rotation={[rad(90), 0, 0]} scale={[1, 1.06, 1]} castShadow><torusGeometry args={[0.83, 0.05, 8, 32]} /></mesh>
		<mesh material={mat4(c, 0.55)} position={[0, -0.01, 0]} castShadow><cylinderGeometry args={[0.84, 0.84, 0.03, 32]} /></mesh>
	</group>
);
/** Petits coquillages piqués dans les cheveux (Nina) : coquilles Saint-Jacques nacrées. */
export const Coquillages: React.FC<{places?: [number, number, number, number][]}> = ({places = [[0.6, 0.2, 0.12, -70], [0.55, 0.42, -0.18, -95], [-0.62, 0.3, 0.02, 75]]}) => {
	const geo = useMemo(() => {
		const s = new THREE.Shape(); s.moveTo(0, -0.1);
		for (let i = 0; i <= 12; i++) {const a = rad(-60 + (120 * i) / 12), r = 0.17 + (i % 2) * 0.012; s.lineTo(Math.sin(a) * r, -0.1 + Math.cos(a) * r);}
		s.closePath();
		return new THREE.ExtrudeGeometry(s, {depth: 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.02, bevelSegments: 2});
	}, []);
	return (<>{places.map(([x, y, z, ry], i) => <mesh key={i} geometry={geo} material={mat4(i % 2 ? "#ffe0d0" : "#fff4ea", 0.35, 0.15)} position={[x, y, z]} rotation={[0, rad(ry), rad(i * 25 - 20)]} castShadow />)}</>);
};

/** Mèches longues jusqu'à la taille (Nina) : rubans qui partent du crâne (arrière et côtés), passent derrière les épaules et
 *  descendent dans le dos ; ils flottent comme des algues (même déformation que `flotte` de Perso4, temps `TEMPS_VILLE`).
 *  À ajouter à une coupe longue existante (`longsLisses`) : elle garde la frange et les mèches de devant. */
export const MechesLongues: React.FC<{c: string; c2: string; n?: number; longueur?: number; flotte?: number}> = ({c, c2, n = 22, longueur = 2.1, flotte = 1}) => {
	const {geo, mat} = useMemo(() => {
		const r = alea(2077), pos: number[] = [], col: number[] = [], idx: number[] = [], C1 = new THREE.Color(c), C2 = new THREE.Color(c2);
		let base = 0;
		for (let i = 0; i < n; i++) {
			const az = rad(105 + (150 * (i + r() * 0.6)) / n), y0 = 0.05 + r() * 0.45, L = longueur * (0.85 + r() * 0.3);
			const x0 = Math.sin(az) * 0.63, z0 = Math.cos(az) * 0.63;
			const courbe = new THREE.CatmullRomCurve3([new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x0 * 1.02, -0.25, Math.min(z0, -0.4) - 0.12), new THREE.Vector3(x0 * 0.9, -0.62, -0.7 - r() * 0.05),
				new THREE.Vector3(x0 * 0.85 + (r() - 0.5) * 0.15, -0.6 - L * 0.55, -0.72 - r() * 0.08), new THREE.Vector3(x0 * 0.8 + (r() - 0.5) * 0.25, -0.6 - L, -0.7 - r() * 0.12)]);
			const S = 18;
			for (let j = 0; j <= S; j++) {
				const u = j / S, p = courbe.getPoint(u), tg = courbe.getTangent(u), rad0 = new THREE.Vector3(p.x, 0, p.z).normalize();
				const lat = new THREE.Vector3().crossVectors(tg, rad0).normalize(), w = (0.15 + r() * 0.02) * (1 - u * 0.75) + (u > 0.92 ? -0.03 : 0);
				for (const k of [-1, 1]) {pos.push(p.x + lat.x * w * k, p.y + lat.y * w * k, p.z + lat.z * w * k); const cc = C1.clone().lerp(C2, Math.pow(u, 1.4) * 0.8); col.push(cc.r, cc.g, cc.b);}
				if (j < S) {const a = base + j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);}
			}
			base += (S + 1) * 2;
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
		const m = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.55, side: THREE.DoubleSide});
		const A = flotte.toFixed(3);
		m.onBeforeCompile = (sh) => {
			sh.uniforms.uMlT = TEMPS_VILLE;
			sh.vertexShader = "uniform float uMlT;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
			{float d = clamp(0.25 - transformed.y, 0.0, 3.0), w = (0.3 * d + 0.18 * d * d) * ${A}, tt = uMlT;
			transformed.x += w * (0.11 * sin(1.5 * tt + 2.1 * transformed.y + 1.3 * transformed.z) + 0.07 * transformed.x / (abs(transformed.x) + 0.25));
			transformed.z += w * (0.1 * sin(1.2 * tt + 2.5 * transformed.y + 1.7 * transformed.x + 1.0) - 0.05);
			transformed.y += w * 0.07 * (1.0 + 0.6 * sin(1.05 * tt + 3.0 * transformed.x + 0.7 * transformed.z));}`);
		};
		m.customProgramCacheKey = () => "mechesLongues" + A;
		return {geo: g, mat: m};
	}, [c, c2, n, longueur, flotte]);
	return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
};
/** Jet d'eau trouble sous l'eau (lance des pompiers) : gerbe de bulles et de traînées blanchâtres de `de` vers `vers`, qui s'élargit. */
export const JetEau: React.FC<{de: [number, number, number]; vers: [number, number, number]; t: number; n?: number}> = ({de, vers, t, n = 90}) => {
	const im = useMemo(() => {const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({color: "#e8f8ff", roughness: 0.2, transparent: true, opacity: 0.35, emissive: "#9adfff", emissiveIntensity: 0.2, depthWrite: false}), n); m.frustumCulled = false; return m;}, [n]);
	const cone = useMemo(() => new THREE.MeshBasicMaterial({color: "#d8f4ff", transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide}), []);
	const A = new THREE.Vector3(...de), B = new THREE.Vector3(...vers), D = B.clone().sub(A), L = D.length(), dir = D.clone().normalize();
	const o = new THREE.Object3D(), up = Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0), e1 = new THREE.Vector3().crossVectors(dir, up).normalize(), e2 = new THREE.Vector3().crossVectors(dir, e1);
	for (let i = 0; i < n; i++) {
		const g = i * 0.618, u = (t * 0.9 + i / n) % 1, a = g * 6.283, rr = (0.05 + u * 0.55) * (0.3 + (g % 1) * 0.7);
		o.position.copy(A).addScaledVector(dir, u * L).addScaledVector(e1, Math.cos(a + t * 3) * rr).addScaledVector(e2, Math.sin(a + t * 3) * rr + u * u * 0.4);
		o.scale.setScalar((0.025 + (i % 5) * 0.01) * (1 + u * 1.3)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
	}
	im.instanceMatrix.needsUpdate = true;
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
	return (<group>
		<primitive object={im} />
		<mesh material={cone} position={A.clone().addScaledVector(dir, L / 2).toArray()} quaternion={q} renderOrder={7}><cylinderGeometry args={[0.7, 0.08, L, 16, 1, true]} /></mesh>
	</group>);
};
/** Tuyau de toile posé dans le monde (points de passage, au sol entre la lance et la bouche d'incendie). */
export const Tuyau: React.FC<{pts: [number, number, number][]; c?: string}> = ({pts, c = "#c8b48a"}) => {
	const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), pts.length * 10, 0.12, 8), [JSON.stringify(pts)]);
	return <mesh geometry={geo} material={mat4(c, 0.85)} castShadow receiveShadow />;
};

/** Collier de coquillages et de perles nacrées autour du cou (Nina), dans le repère du buste. */
export const CollierCoquillages: React.FC = () => {
	// fin cordon de perles nacrées sur le haut de la poitrine, trois petits coquillages au centre
	const pts = Array.from({length: 15}, (_, i) => {const u = (i / 14) * 2 - 1; return [u * 0.42, 1.86 - (1 - u * u) * 0.2, 0.52] as [number, number, number];});
	return (<group>
		{pts.map((p, i) => <mesh key={i} material={mat4("#fff6f0", 0.25, 0.15)} position={p}><sphereGeometry args={[0.028, 8, 6]} /></mesh>)}
		<group scale={0.6}><Coquillages places={[[-0.22 / 0.6, 1.62 / 0.6, 0.53 / 0.6, 0], [0, 1.6 / 0.6, 0.54 / 0.6, 0], [0.22 / 0.6, 1.62 / 0.6, 0.53 / 0.6, 0]]} /></group>
	</group>);
};

// ---------------------------------------------------------------- buste
/** Cartable de cuir porté en bandoulière (Léo) : sacoche sur la hanche droite, rabat, boucle, sangle en travers de la poitrine. */
export const Cartable: React.FC<{c?: string}> = ({c = "#7a4a26"}) => {
	const m = mat4(c, 0.72), f = mat4(nuance(c, 0.82), 0.75), b = mat4("#d8b060", 0.35, 0.6);
	const ang = Math.atan2(2.0 - 0.75, -0.95 - 0.62), L = Math.hypot(2.0 - 0.75, -0.95 - 0.62);
	return (<group>
		{/* sangle devant et derrière */}
		{[0.53, -0.53].map((z) => <mesh key={z} material={f} position={[(-0.95 + 0.62) / 2, (2.0 + 0.75) / 2, z]} rotation={[0, 0, ang - Math.PI / 2]}><boxGeometry args={[0.16, L, 0.04]} /></mesh>)}
		<mesh material={f} position={[-0.98, 2.0, 0]}><boxGeometry args={[0.17, 0.05, 1.08]} /></mesh>
		<group position={[0.72, 0.5, 0.62]} rotation={[0, rad(-8), rad(4)]}>
			<mesh material={m} castShadow receiveShadow><boxGeometry args={[0.86, 0.66, 0.28]} /></mesh>
			<mesh material={f} position={[0, 0.12, 0.15]} castShadow><boxGeometry args={[0.88, 0.44, 0.04]} /></mesh>
			<mesh material={b} position={[0, -0.06, 0.18]}><boxGeometry args={[0.12, 0.12, 0.03]} /></mesh>
		</group>
	</group>);
};
/** Écharpe tricolore de maire (refaite le 17/12/2026 : « une planche rigide posée en travers ») : ruban de tissu fin (bleu, blanc,
 *  rouge, bleu au col) qui épouse le torse en diagonale, de l'épaule gauche par-dessus l'épaule, en travers de la poitrine et du dos,
 *  jusqu'à la hanche droite où il se noue en rosette d'or, deux pans à franges dorées. Repère du buste (torse x ±1, y 0…2, z ±0,5).
 *  Plus de ventre ajouté (un disque sombre qui ressortait). */
export const EcharpeMaire: React.FC<{c?: string; habit?: string; ventre?: boolean}> = () => {
	const {ruban, pans, tex} = useMemo(() => {
		const toileT = document.createElement("canvas"); toileT.width = 64; toileT.height = 256; const g = toileT.getContext("2d")!;
		["#1f3c94", "#f4f1ea", "#d42a2e"].forEach((c, i) => {g.fillStyle = c; g.fillRect(i * 64 / 3, 0, 64 / 3 + 1, 256);});
		g.fillStyle = "rgba(0,0,0,0.10)"; for (let y = 0; y < 256; y += 6) g.fillRect(0, y, 64, 2);
		g.fillStyle = "#e0b040"; g.fillRect(0, 0, 3, 256); g.fillRect(61, 0, 3, 256);
		const tx = new THREE.CanvasTexture(toileT); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapT = THREE.RepeatWrapping;
		// chemin collé à la surface du torse (décalé de 0,02), normale de la face portée par chaque point
		const E = 0.52, X = 1.02, pts: [number, number, number, number, number, number][] = [
			[-0.62, 2.03, -0.25, 0, 1, 0], [-0.66, 2.03, 0.25, 0, 1, 0], [-0.7, 1.96, E, 0, 0, 1], [-0.3, 1.5, E, 0, 0, 1], [0.15, 0.98, E, 0, 0, 1], [0.6, 0.48, E, 0, 0, 1],
			[0.84, 0.3, E, 0, 0, 1], [X, 0.26, 0.3, 1, 0, 0], [X, 0.26, -0.3, 1, 0, 0], [0.84, 0.3, -E, 0, 0, -1], [0.6, 0.48, -E, 0, 0, -1],
			[0.15, 0.98, -E, 0, 0, -1], [-0.3, 1.5, -E, 0, 0, -1], [-0.7, 1.96, -E, 0, 0, -1], [-0.62, 2.03, -0.25, 0, 1, 0]];
		const larg = 0.3, pos: number[] = [], uv: number[] = [], idx: number[] = [];
		let u = 0;
		pts.forEach((q, i) => {
			const p = new THREE.Vector3(q[0], q[1], q[2]), n = new THREE.Vector3(q[3], q[4], q[5]);
			const a = new THREE.Vector3(...(pts[Math.max(0, i - 1)].slice(0, 3) as [number, number, number])), b = new THREE.Vector3(...(pts[Math.min(pts.length - 1, i + 1)].slice(0, 3) as [number, number, number]));
			const tg = b.clone().sub(a).normalize(), lat = new THREE.Vector3().crossVectors(tg, n).normalize();
			if (i) u += p.distanceTo(new THREE.Vector3(pts[i - 1][0], pts[i - 1][1], pts[i - 1][2]));
			for (const s2 of [-1, 1]) {const v = p.clone().addScaledVector(lat, s2 * larg / 2).addScaledVector(n, 0.02); pos.push(v.x, v.y, v.z); uv.push(s2 < 0 ? 0 : 1, u * 2);}
			if (i < pts.length - 1) {const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);}
		});
		const r = new THREE.BufferGeometry(); r.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); r.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); r.setIndex(idx); r.computeVertexNormals();
		// deux pans qui tombent du nœud, légèrement écartés
		const pan = (dx: number, ang: number, L: number) => {const gg = new THREE.PlaneGeometry(0.22, L, 1, 4); gg.translate(0, -L / 2, 0); gg.rotateZ(ang); gg.translate(0.86 + dx, 0.3, E + 0.06); return gg;};
		return {ruban: r, pans: [pan(-0.05, 0.12, 0.62), pan(0.08, -0.08, 0.52)], tex: tx};
	}, []);
	const m = useMemo(() => new THREE.MeshStandardMaterial({map: tex, roughness: 0.75, side: THREE.DoubleSide}), [tex]);
	const or = mat4("#e0b040", 0.35, 0.55);
	return (<group>
		<mesh geometry={ruban} material={m} castShadow receiveShadow />
		{pans.map((g, i) => <mesh key={i} geometry={g} material={m} castShadow />)}
		<group position={[0.86, 0.3, E_NOEUD]}>
			<mesh material={or} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.13, 0.06, 14]} /></mesh>
			<mesh material={mat4("#d42a2e", 0.7)} position={[0, 0, 0.035]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.03, 12]} /></mesh>
		</group>
		{[[-0.05, 0.12, 0.62], [0.08, -0.08, 0.52]].map(([dx, ang, L], i) => <mesh key={`f${i}`} material={or} position={[0.86 + dx + Math.sin(ang) * L, 0.3 - Math.cos(ang) * L - 0.04, E_NOEUD]} rotation={[0, 0, ang]}><boxGeometry args={[0.22, 0.08, 0.02]} /></mesh>)}
	</group>);
};
const E_NOEUD = 0.6;

// ---------------------------------------------------------------- objets tenus (repère de la main : -y le long des doigts)
/** Canne de papi : bâton tenu à la verticale, poignée recourbée. */
export const Canne: React.FC = () => (
	<group>
		<mesh material={mat4("#6a4222", 0.8)} position={[0, -1.05, 0.2]} castShadow><cylinderGeometry args={[0.06, 0.05, 2.5, 8]} /></mesh>
		<mesh material={mat4("#6a4222", 0.8)} position={[0, 0.2, 0.06]} rotation={[0, rad(90), 0]} castShadow><torusGeometry args={[0.16, 0.06, 8, 12, Math.PI]} /></mesh>
	</group>
);
/** Jumelles du maire (tenues des deux mains : poser sur `objetD`, verres vers +z). */
export const Jumelles: React.FC<{reflet?: number; surTete?: boolean}> = ({reflet = 0, surTete}) => (
	<group position={surTete ? [0, -0.06, 0.86] : [0.3, 0.05, 0.25]} rotation={[rad(surTete ? 90 : -90), 0, 0]}>
		{[-0.16, 0.16].map((x) => <group key={x} position={[x, 0, 0]}>
			<mesh material={mat4("#2a2420", 0.5, 0.3)} castShadow><cylinderGeometry args={[0.12, 0.14, 0.55, 14]} /></mesh>
			<mesh material={mat4("#3a5a7a", 0.08, 0.6)} position={[0, 0.28, 0]}><cylinderGeometry args={[0.13, 0.13, 0.02, 14]} /></mesh>
			{reflet > 0 && x > 0 && <mesh material={lumi("#fff6dc", 1.2 + reflet * 0.8)} position={[0.05, 0.3, -0.05]}><sphereGeometry args={[0.035, 8, 6]} /></mesh>}
		</group>)}
		<mesh material={mat4("#c8a050", 0.35, 0.6)}><boxGeometry args={[0.2, 0.18, 0.1]} /></mesh>
	</group>
);
/** Lance du gardien : hampe de bois, fer d'acier, pompon rouge. Tenue debout, fer en haut. */
export const Lance: React.FC = () => (
	<group position={[0, 0, 0.15]}>
		<mesh material={mat4("#5a3a20", 0.8)} position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.06, 0.06, 6.2, 8]} /></mesh>
		<mesh material={mat4("#c8ccd4", 0.3, 0.7)} position={[0, 4.3, 0]} castShadow><coneGeometry args={[0.16, 0.8, 4]} /></mesh>
		<mesh material={mat4("#b3202a", 0.9)} position={[0, 3.8, 0]}><sphereGeometry args={[0.14, 8, 6]} /></mesh>
	</group>
);
/** Lanterne tenue à bout de bras (le gardien) : cage de laiton, verre allumé, anse. `on` 0…1 ; `lumiere` = intensité d'une vraie
 *  lumière ponctuelle (0 = aucune : la lanterne du décor s'en charge). */
export const LanterneMain: React.FC<{on?: number; lumiere?: number}> = ({on = 1, lumiere = 0}) => (
	<group position={[0, -0.75, 0.05]}>
		<mesh material={mat4("#8a6a2a", 0.4, 0.6)} position={[0, 0.62, 0]}><torusGeometry args={[0.16, 0.025, 6, 12, Math.PI]} /></mesh>
		<mesh material={mat4("#5a4420", 0.5, 0.5)} position={[0, 0.4, 0]} castShadow><coneGeometry args={[0.28, 0.22, 4]} /></mesh>
		<mesh material={on > 0.05 ? lumi("#ffc060", 1 + on * 1.6) : mat4("#6a5a40", 0.3)}><boxGeometry args={[0.34, 0.5, 0.34]} /></mesh>
		{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} material={mat4("#5a4420", 0.5, 0.5)} position={[a * 0.18, 0, b * 0.18]}><boxGeometry args={[0.05, 0.56, 0.05]} /></mesh>)}
		<mesh material={mat4("#5a4420", 0.5, 0.5)} position={[0, -0.29, 0]} castShadow><boxGeometry args={[0.4, 0.07, 0.4]} /></mesh>
		{lumiere > 0 && on > 0.05 && <pointLight color="#ffb050" intensity={lumiere * on} distance={14} decay={2} />}
	</group>
);
/** Lance à incendie (pompiers) : embout de laiton tenu dans la main (vers -y : à poser bras tendu devant), départ du tuyau de toile. */
export const LanceIncendie: React.FC<{c?: string}> = ({c = "#c8b48a"}) => {
	const tube = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(0, 0.5, -0.15), new THREE.Vector3(0.1, 0.75, -0.5), new THREE.Vector3(0.15, 0.6, -0.9)]), 40, 0.11, 8), []);
	return (<group>
		<mesh geometry={tube} material={mat4(c, 0.85)} castShadow />
		<mesh material={mat4("#d8a838", 0.3, 0.7)} position={[0, -0.25, 0]} castShadow><cylinderGeometry args={[0.07, 0.14, 0.75, 12]} /></mesh>
	</group>);
};

// ---------------------------------------------------------------- homard
/** Homard rouge foncé (« Le mur d'eau », plan 6a), refait le 16/12/2026 (« fourmi ou crevette ») : carapace bombée à sillon,
 *  rostre, abdomen en 6 plaques qui se chevauchent puis éventail de 5 palettes, deux très grosses pinces asymétriques levées
 *  devant (bras en 3 segments, pince = paume renflée + doigt fixe + doigt mobile), 4 paires de pattes articulées, longues antennes
 *  et antennules, yeux noirs sur pédoncules aux paupières mi-closes (`blase` 0…1 : l'air blasé). Regarde vers +z ; `taille` 1 ≈
 *  3 unités de long. `t` anime antennes, pinces et pattes. */
export const Homard: React.FC<{p: [number, number, number]; lacet?: number; t: number; taille?: number; blase?: number; regard?: number}> = ({p, lacet = 0, t, taille = 1, blase = 0.55}) => {
	const R = mat4("#8e1a12", 0.42, 0.05), F = mat4("#5e0e0a", 0.5), C = mat4("#c8452c", 0.5), N = mat4("#0e0a0c", 0.15);
	const ant = useMemo(() => [-1, 1].map((k) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(k * 0.1, 0.72, 1.45), new THREE.Vector3(k * 0.45, 1.4, 2.0), new THREE.Vector3(k * 1.1, 2.0, 1.7), new THREE.Vector3(k * 1.7, 2.1, 0.7), new THREE.Vector3(k * 2.1, 1.7, -0.8)]), 36, 0.03, 6)), []);
	const doigt = useMemo(() => {const g = new THREE.ConeGeometry(0.16, 0.9, 8); g.translate(0, 0.45, 0); g.scale(1, 1, 0.75); return g;}, []);
	const pince = (k: number) => {
		const ouvre = 0.2 + 0.12 * Math.sin(t * 1.1 + k * 2), lev = Math.sin(t * 0.7 + k) * 0.05;
		return (<group position={[k * 0.32, 0.55, 1.0]} rotation={[lev, k * rad(-22), 0]}>
			{/* bras : 3 segments qui avancent et s'écartent */}
			<mesh material={R} position={[k * 0.25, 0.02, 0.22]} rotation={[rad(78), 0, k * rad(-50)]} castShadow><cylinderGeometry args={[0.12, 0.14, 0.62, 8]} /></mesh>
			<mesh material={R} position={[k * 0.5, 0.12, 0.62]} rotation={[rad(70), 0, k * rad(-12)]} castShadow><cylinderGeometry args={[0.15, 0.17, 0.62, 8]} /></mesh>
			<mesh material={R} position={[k * 0.56, 0.26, 0.98]} scale={0.2} castShadow><sphereGeometry args={[1, 10, 8]} /></mesh>
			{/* pince : paume renflée (la droite plus grosse : le « broyeur ») */}
			<group position={[k * 0.6, 0.3, 1.5]} rotation={[rad(-8), k * rad(8), 0]} scale={k > 0 ? 1.15 : 1}>
				<mesh material={R} scale={[0.36, 0.26, 0.62]} castShadow receiveShadow><sphereGeometry args={[1, 18, 12]} /></mesh>
				<mesh material={C} position={[0, -0.12, 0]} scale={[0.3, 0.12, 0.5]}><sphereGeometry args={[1, 12, 8]} /></mesh>
				{[0.25, 0.4, 0.55].map((z, i) => <mesh key={i} material={F} position={[k * 0.08 * (i - 1), 0.25, z - 0.4]} scale={0.04}><sphereGeometry args={[1, 6, 4]} /></mesh>)}
				<mesh geometry={doigt} material={R} position={[k * -0.1, -0.02, 0.5]} rotation={[rad(90), 0, k * 0.05]} castShadow />
				<mesh geometry={doigt} material={F} position={[k * 0.12, 0.05, 0.48]} rotation={[rad(90), ouvre * k, 0]} scale={[0.85, 0.95, 0.85]} castShadow />
			</group>
		</group>);
	};
	const oeil = (k: number) => (<group position={[k * 0.2, 0.84, 1.36]}>
		<mesh material={F} position={[0, -0.06, 0]}><cylinderGeometry args={[0.04, 0.05, 0.2, 6]} /></mesh>
		<mesh material={N} position={[0, 0.08, 0]} scale={0.11}><sphereGeometry args={[1, 14, 10]} /></mesh>
		<mesh material={mat4("#ffffff", 0.2)} position={[k * 0.02, 0.13, 0.08]} scale={0.025}><sphereGeometry args={[1, 6, 6]} /></mesh>
		<mesh material={R} position={[0, 0.08, 0]} rotation={[rad(-90 + 80 * blase), 0, 0]} scale={0.122}><sphereGeometry args={[1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
	</group>);
	return (
		<group position={p} rotation={[0, rad(lacet), 0]} scale={taille}>
			{/* carapace : dôme allongé, sillon, rostre denté */}
			<mesh material={R} position={[0, 0.58, 0.72]} scale={[0.46, 0.4, 0.78]} castShadow receiveShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
			<mesh material={F} position={[0, 0.66, 0.62]} rotation={[0, 0, Math.PI / 2]} scale={[0.37, 0.47, 0.37]}><torusGeometry args={[1, 0.035, 6, 24, Math.PI]} /></mesh>
			<mesh material={F} position={[0, 0.74, 1.5]} rotation={[rad(78), 0, 0]} scale={[0.1, 0.42, 0.1]} castShadow><coneGeometry args={[1, 1, 4]} /></mesh>
			{/* abdomen : 6 plaques qui se recouvrent, puis l'éventail */}
			{Array.from({length: 6}, (_, i) => {const z = -0.02 - i * 0.27, s = 1 - i * 0.09; return <group key={i} position={[0, 0.52 - i * 0.06, z]} rotation={[rad(8 + i * 3), 0, 0]}>
				<mesh material={i % 2 ? R : mat4("#7a160f", 0.42)} scale={[0.38 * s, 0.26 * s, 0.2]} castShadow receiveShadow><sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} /></mesh>
				<mesh material={C} position={[0, -0.08, 0]} scale={[0.32 * s, 0.1, 0.18]}><sphereGeometry args={[1, 10, 6]} /></mesh>
			</group>;})}
			{[-0.5, -0.25, 0, 0.25, 0.5].map((a, i) => <mesh key={i} material={i === 2 ? R : C} position={[a * 0.55, 0.2, -1.78 - (0.25 - Math.abs(a)) * 0.3]} rotation={[rad(-15), a, 0]} scale={[0.13, 0.03, 0.32]} castShadow><sphereGeometry args={[1, 10, 6]} /></mesh>)}
			{oeil(-1)}{oeil(1)}
			{ant.map((g, i) => <mesh key={i} geometry={g} material={F} rotation={[Math.sin(t * 1.4 + i) * 0.05, Math.sin(t * 0.9 + i * 2) * 0.04, 0]} />)}
			{[-1, 1].map((k) => <mesh key={`a${k}`} material={F} position={[k * 0.08, 0.8, 1.62]} rotation={[rad(55), 0, k * rad(-20)]}><cylinderGeometry args={[0.015, 0.02, 0.6, 4]} /></mesh>)}
			{pince(-1)}{pince(1)}
			{/* pattes articulées */}
			{[-1, 1].map((k) => [0.95, 0.7, 0.45, 0.2].map((z, j) => {const ph = Math.sin(t * 2 + j + k) * 0.08; return <group key={`${k}${j}`} position={[k * 0.38, 0.38, z]} rotation={[0, 0, k * (rad(-30) + ph)]}>
				<mesh material={F} position={[k * 0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.035, 0.03, 0.46, 5]} /></mesh>
				<mesh material={F} position={[k * 0.48, -0.2, 0]} rotation={[0, 0, k * rad(35)]} castShadow><cylinderGeometry args={[0.03, 0.02, 0.48, 5]} /></mesh>
			</group>;}))}
		</group>
	);
};
