// Objets de bord de lac et de ville du nord (kit cubique t4, 22/12/2026, nés de « Le jour et la nuit », ville-absurde).
// Aucune dépendance à un fichier de chaîne : three + react seulement. Unités du monde t4 (un personnage de taille 1 fait ~5,2 de haut).
// Rien n'est créé pendant le rendu : géométries, matières et textures sont en cache (module ou useMemo), les valeurs animées
// (temps, nombre de traits, flamme) sont changées sur l'instance.
//  - `LanterneFer` : lanterne de fer à vitres chaudes et flamme vivante (posée, suspendue ou tenue), vraie lumière optionnelle.
//  - `LingeFil` : fil tendu entre deux points (chaînette) avec draps, chemises, torchons ou fanions qui battent au vent.
//  - `Roseaux` : bosquet de grands roseaux dorés à plumes (type herbe de la pampa) qui ondulent.
//  - `Barque` : barque de bois peint, retournée sur la berge, avec traits de comptage gravés (`traits` 0…212, groupés par 5) ;
//    `siegesBarque` donne les places assises (Perso4 pose « assis »).
import React, {useMemo} from "react";
import * as THREE from "three";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";

type V3 = [number, number, number];
const rad = THREE.MathUtils.degToRad;
const cacheG = new Map<string, THREE.BufferGeometry>();
const memo = (k: string, f: () => THREE.BufferGeometry) => {let g = cacheG.get(k); if (!g) {g = f(); cacheG.set(k, g);} return g;};
const cacheM = new Map<string, THREE.Material>();
const mat = <T extends THREE.Material>(k: string, f: () => T) => {let m = cacheM.get(k); if (!m) {m = f(); cacheM.set(k, m);} return m as T;};
const std = (c: string, rug = 0.7, metal = 0) => mat(`std${c}${rug}${metal}`, () => new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: metal}));
const alea = (graine: number) => {
	let a = graine >>> 0;
	return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
};
const ADDITIF = {blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor} as const;
const cacheT = new Map<string, THREE.CanvasTexture>();
const toile = (cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void, couleur = true) => {
	let t = cacheT.get(cle);
	if (!t) {
		const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!);
		t = new THREE.CanvasTexture(c); if (couleur) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cacheT.set(cle, t);
	}
	return t;
};
const texHalo = () => toile("lac-halo", 128, 128, (g) => {const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.25, "rgba(255,255,255,0.45)"); d.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = d; g.fillRect(0, 0, 128, 128);});
const Halo: React.FC<{p: V3; c: string; s: number; o: number}> = ({p, c, s, o}) => (
	<sprite position={p} scale={[s, s, 1]} renderOrder={12}><spriteMaterial map={texHalo()} color={c} transparent opacity={o} depthWrite={false} {...ADDITIF} toneMapped={false} fog={false} /></sprite>
);

// ================================================================ lanterne de fer
const FLAMME = (() => {const g = new THREE.SphereGeometry(1, 10, 8); g.scale(0.5, 1, 0.5); g.translate(0, 0.35, 0); return g;})();
/** @brique objets — lanterne de fer à quatre vitres chaudes (cadre, socle, toit pointu, anneau), bougie et flamme qui vit, halo ; origine au socle, ~1,4 de haut × `s` ; `allume` 0…1, `t` (s), `lumiere` = vraie lumière ponctuelle chaude (0 = aucune ; 8-30 selon la distance), `anneau` (anneau de portée au sommet), `c` = teinte de la flamme */
export const LanterneFer: React.FC<{t?: number; allume?: number; s?: number; lumiere?: number; anneau?: boolean; c?: string; halo?: boolean}> = ({t = 0, allume = 1, s = 1, lumiere = 0, anneau = true, c = "#ffb458", halo = true}) => {
	const fer = std("#26252a", 0.5, 0.6), cire = std("#efe4c8", 0.8);
	const verre = mat(`lac-verre${c}`, () => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(1.7), transparent: true, opacity: 0.55, toneMapped: false, fog: false, depthWrite: false, side: THREE.DoubleSide}));
	const flam = mat(`lac-flamme${c}`, () => new THREE.MeshBasicMaterial({color: new THREE.Color("#ffe6a8").multiplyScalar(2.6), toneMapped: false, fog: false}));
	const g = useMemo(() => ({
		socle: new THREE.CylinderGeometry(0.42, 0.5, 0.16, 8), vitre: new THREE.BoxGeometry(0.62, 0.78, 0.62), montant: new THREE.BoxGeometry(0.07, 0.86, 0.07),
		toit: new THREE.ConeGeometry(0.5, 0.34, 8), chap: new THREE.CylinderGeometry(0.12, 0.2, 0.1, 8), bougie: new THREE.CylinderGeometry(0.07, 0.08, 0.3, 8), anneau: new THREE.TorusGeometry(0.2, 0.028, 6, 14),
	}), []);
	const f = allume * (1 + Math.sin(t * 11.3) * 0.08 + Math.sin(t * 17.9 + 1) * 0.05);
	return (
		<group scale={s}>
			<mesh geometry={g.socle} material={fer} position={[0, 0.08, 0]} castShadow />
			<mesh geometry={g.vitre} material={verre} position={[0, 0.55, 0]} />
			{([[-1, -1], [1, -1], [-1, 1], [1, 1]] as [number, number][]).map(([x, z], i) => <mesh key={i} geometry={g.montant} material={fer} position={[x * 0.32, 0.55, z * 0.32]} castShadow />)}
			<mesh geometry={g.toit} material={fer} position={[0, 1.1, 0]} castShadow />
			<mesh geometry={g.chap} material={fer} position={[0, 1.31, 0]} />
			{anneau && <mesh geometry={g.anneau} material={fer} position={[0, 1.45, 0]} />}
			<mesh geometry={g.bougie} material={cire} position={[0, 0.31, 0]} />
			<mesh geometry={FLAMME} material={flam} position={[0, 0.46, 0]} scale={[0.36 * f, 0.4 * f, 0.36 * f]} visible={allume > 0.02} />
			{halo && allume > 0.02 && <Halo p={[0, 0.7, 0]} c={c} s={4.6 * f} o={0.5 * allume} />}
			{lumiere > 0 && allume > 0.02 && <pointLight position={[0, 0.7, 0]} color="#ffb868" intensity={lumiere * f} distance={26} decay={2} />}
		</group>
	);
};

// ================================================================ linge sur un fil
// Linge : plan subdivisé qui pend du fil (y = 0 en haut, vers -y) ; onde de vent dans le vertex shader, partagée (`UT`).
const UT = {value: 0}, UV = {value: 1};
const ventMat = (cle: string, o: {map?: THREE.Texture | null; alpha?: boolean} = {}) => mat(`lac-linge${cle}`, () => {
	const m = new THREE.MeshStandardMaterial({roughness: 0.92, side: THREE.DoubleSide, map: o.map ?? null, alphaTest: o.alpha ? 0.5 : 0});
	m.onBeforeCompile = (sh) => {
		sh.uniforms.uTLinge = UT; sh.uniforms.uVent = UV;
		sh.vertexShader = "uniform float uTLinge; uniform float uVent;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
			{float ph = instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 1.7; float k = clamp(-position.y / 2.4, 0.0, 1.0);
			transformed.z += (sin(uTLinge * 2.3 + ph + position.x * 1.9) * 0.2 + sin(uTLinge * 4.1 + ph * 1.7 + position.x * 3.1) * 0.07) * k * uVent;
			transformed.x += sin(uTLinge * 1.7 + ph) * 0.1 * k * uVent;}`);
	};
	m.customProgramCacheKey = () => "lac-linge";
	return m;
});
const texChemise = () => toile("lac-chemise", 128, 128, (g) => {
	g.clearRect(0, 0, 128, 128); g.fillStyle = "#fff";
	g.beginPath(); g.moveTo(40, 0); g.lineTo(88, 0); g.lineTo(124, 34); g.lineTo(106, 56); g.lineTo(92, 46); g.lineTo(92, 124); g.lineTo(36, 124); g.lineTo(36, 46); g.lineTo(22, 56); g.lineTo(4, 34); g.closePath(); g.fill();
	g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(36, 0, 4, 124); g.fillRect(88, 0, 4, 124); g.fillStyle = "rgba(255,255,255,0.0)";
});
const geoPlan = (w: number, h: number, sx: number, sy: number) => memo(`lac-plan${w},${h},${sx},${sy}`, () => {const g = new THREE.PlaneGeometry(w, h, sx, sy); g.translate(0, -h / 2, 0); return g;});
const geoFanion = (w: number, h: number) => memo(`lac-fanion${w},${h}`, () => {
	const g = new THREE.PlaneGeometry(w, h, 4, 4), p = g.getAttribute("position") as THREE.BufferAttribute;
	for (let i = 0; i < p.count; i++) {const y = p.getY(i) + h / 2, k = y / h; p.setX(i, p.getX(i) * (1 - k)); p.setY(i, -y);}
	g.computeVertexNormals(); return g;
});
export type LingeItem = {k: "drap" | "chemise" | "fanion" | "torchon"; at: number; c: string};
/** @brique objets — fil à linge entre `a` et `b` (repère du parent) : chaînette (`mou` = flèche) avec draps, chemises, torchons ou fanions (`items` : type, position 0…1 sur le fil, couleur) qui battent au vent (`t` en s, `vent` 0…1.5) ; le linge pend sous le fil, dans le plan du fil, la face vers ±z si le fil court le long de x ; `fil` couleur de la corde */
export const LingeFil: React.FC<{a: V3; b: V3; mou?: number; items?: LingeItem[]; t?: number; vent?: number; fil?: string; ech?: number}> = ({a, b, mou = 1.2, items = [], t = 0, vent = 1, fil = "#3a2c20", ech = 1}) => {
	const courbe = useMemo(() => {
		const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), pts: THREE.Vector3[] = [];
		for (let i = 0; i <= 16; i++) {const u = i / 16, p = A.clone().lerp(B, u); p.y -= mou * 4 * u * (1 - u); pts.push(p);}
		return new THREE.CatmullRomCurve3(pts);
	}, [a[0], a[1], a[2], b[0], b[1], b[2], mou]);
	const tube = useMemo(() => new THREE.TubeGeometry(courbe, 24, 0.045, 4, false), [courbe]);
	UT.value = t; UV.value = vent;
	const rangs = useMemo(() => {
		const par: Record<string, {m: THREE.Matrix4; c: string}[]> = {drap: [], chemise: [], fanion: [], torchon: []};
		const dir = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)); const ry = Math.atan2(-dir.z, dir.x);
		for (const it of items) {
			const p = courbe.getPoint(Math.min(0.999, Math.max(0.001, it.at))), M = new THREE.Matrix4();
			M.compose(new THREE.Vector3(p.x, p.y - 0.05, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(ech, ech, ech)); par[it.k].push({m: M, c: it.c});
		}
		return par;
	}, [courbe, items, ech, a[0], b[0]]);
	const geos = useMemo(() => ({drap: geoPlan(2.2, 3.0, 8, 8), chemise: geoPlan(1.8, 1.8, 6, 6), torchon: geoPlan(1.1, 1.4, 4, 5), fanion: geoFanion(1.0, 1.5)}), []);
	const mats = {drap: ventMat("drap"), chemise: ventMat("chemise", {map: texChemise(), alpha: true}), torchon: ventMat("torchon"), fanion: ventMat("fanion")};
	return (
		<group>
			<mesh geometry={tube} material={std(fil, 0.9)} />
			{(Object.keys(rangs) as (keyof typeof rangs)[]).map((k) => rangs[k].length > 0 && <Instances key={k} geo={(geos as Record<string, THREE.BufferGeometry>)[k]} mat={(mats as Record<string, THREE.Material>)[k]} items={rangs[k]} />)}
		</group>
	);
};
const Instances: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; items: {m: THREE.Matrix4; c: string}[]; ombre?: boolean}> = ({geo, mat, items, ombre = false}) => {
	const im = useMemo(() => {
		const m = new THREE.InstancedMesh(geo, mat, Math.max(1, items.length)), col = new THREE.Color();
		items.forEach((it, i) => {m.setMatrixAt(i, it.m); m.setColorAt(i, col.set(it.c));});
		m.count = items.length; m.castShadow = ombre; m.receiveShadow = true; m.frustumCulled = false; return m;
	}, [geo, mat, items, ombre]);
	return <primitive object={im} />;
};

// ================================================================ roseaux (pampa) et herbe
const UR = {value: 0};
/** ruban vertical de hauteur 1 qui s'arque (`bk` = flèche en z) ; aV = fraction de hauteur (poids du balancement) ; couleurs de sommet : base verte, pointe dorée */
const ruban = (large: number, bk: number, v0: string, v1: string, N = 7) => {
	const pos: number[] = [], col: number[] = [], aV: number[] = [], idx: number[] = [], a = new THREE.Color(v0), b = new THREE.Color(v1);
	for (let i = 0; i <= N; i++) {
		const v = i / N, w = large * (1 - v) ** 0.8 * 0.5, c = a.clone().lerp(b, Math.min(1, v * 1.4));
		for (const s of [-1, 1]) {pos.push(s * w, v, v * v * bk); col.push(c.r, c.g, c.b); aV.push(v);}
		if (i < N) {const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("aV", new THREE.Float32BufferAttribute(aV, 1)); g.setIndex(idx);
	return g;
};
/** touffe de lames (feuillage bas de la pampa) : lames larges qui s'arquent */
const geoLame = (large: number) => memo(`lac-lame2-${large}`, () => {const g = ruban(large, 0.5, "#76883a", "#e0c874"); g.computeVertexNormals(); return g;});
/** tige fine + plumet en plume (pampa) : barbes très fines semées le long du haut de la tige, montantes, longues au milieu et nulles à la pointe (crème, pointe presque blanche), le plumet couché d'un côté ; la tige finit en z à `bk` */
const geoTige = (bk: number) => memo(`lac-tige3-${bk}`, () => {
	const tige = ruban(0.055, bk, "#8a8a3c", "#d6bc70", 6), NB = 64, REF = 11, pos: number[] = [], col: number[] = [], aV: number[] = [], idx: number[] = [], r = alea(23);
	const cb = new THREE.Color("#c9a85c"), cm = new THREE.Color("#f3dc9c"), ct = new THREE.Color("#fffdf4"), V0 = 0.86, LP = 0.24, couche = (u: number) => 0.55 * u * u;
	for (let b = 0; b < NB; b++) {
		const u = (b + r()) / NB, az = r() * Math.PI * 2, env = Math.pow(Math.sin(Math.PI * (0.08 + 0.9 * u)), 0.8), len = (0.2 + 0.16 * r()) * env + 0.05;
		const y0 = V0 + LP * u, x0 = couche(u), x1 = couche(Math.min(1, u + 0.25)) + Math.cos(az) * len, y1 = y0 + (len * 2.1) / REF, z0 = y0 * y0 * bk, z1 = y1 * y1 * bk + (Math.sin(az) * len) / REF;
		const k0 = pos.length / 3, c0 = cb.clone().lerp(cm, u), c1 = cm.clone().lerp(ct, u);
		pos.push(x0, y0 - 0.0022, z0, x0, y0 + 0.0022, z0, x1, y1, z1); col.push(c0.r, c0.g, c0.b, c0.r, c0.g, c0.b, c1.r, c1.g, c1.b); aV.push(1, 1, 1); idx.push(k0, k0 + 1, k0 + 2);
	}
	const p = new THREE.BufferGeometry();
	p.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); p.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); p.setAttribute("aV", new THREE.Float32BufferAttribute(aV, 1)); p.setIndex(idx);
	const g = mergeGeometries([tige.toNonIndexed(), p.toNonIndexed()], false)!; g.computeVertexNormals(); return g;
});
const SWAY = (cle: string, amp: number) => `#include <begin_vertex>
	{float ph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23; float k = aV * aV;
	transformed.x += (sin(uTRos * 1.25 + ph) * 0.05 + sin(uTRos * 2.7 + ph * 2.0) * 0.02 + 0.015) * k * ${amp.toFixed(2)};
	transformed.z += sin(uTRos * 1.05 + ph * 1.3 + 1.0) * 0.035 * k * ${amp.toFixed(2)};}`;
const matRoseau = (plume: boolean) => mat(`lac-roseau2-${plume}`, () => {
	const m = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, emissive: new THREE.Color(plume ? "#8a6a2c" : "#4a3814"), emissiveIntensity: plume ? 0.75 : 0.45});
	m.onBeforeCompile = (sh) => {sh.uniforms.uTRos = UR; sh.vertexShader = "uniform float uTRos; attribute float aV;\n" + sh.vertexShader.replace("#include <begin_vertex>", SWAY("r", plume ? 1 : 1));};
	m.customProgramCacheKey = () => `lac-roseau2-${plume}`;
	return m;
});
/** @brique objets — bosquet de grands roseaux de type pampa, bien plus hauts qu'un personnage : tiges fines (8 à 13) qui finissent en plumet duveteux crème-doré (qui attrape la lumière rasante) et touffes de lames arquées à la base ; balancement du vent par le vertex shader (`t`) ; centré en x, z sur `larg` × `prof`, pieds à y 0 (`pente` : le pied suit une pente z → y) ; `h` = hauteur moyenne des tiges (11), `n` = nombre de pieds (≈ 60 % de tiges à plumet), `graine` */
export const Roseaux: React.FC<{larg?: number; prof?: number; h?: number; n?: number; t?: number; graine?: number; pente?: (x: number, z: number) => number}> = ({larg = 30, prof = 10, h = 11, n = 500, t = 0, graine = 3, pente}) => {
	UR.value = t;
	const lots = useMemo(() => {
		const r = alea(graine), A: THREE.Matrix4[] = [], B: THREE.Matrix4[] = [], Ca: THREE.Color[] = [], Cb: THREE.Color[] = [], teintes = ["#ffffff", "#f4e4c0", "#e8d29a", "#f0dcae", "#fff4d8"];
		for (let i = 0; i < n; i++) {
			const x = (r() - 0.5) * larg, z = (r() - 0.5) * prof, y = pente ? pente(x, z) : 0, tige = r() < 0.62, hh = tige ? h * (0.72 + r() * 0.5) : h * (0.34 + r() * 0.22);
			const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.14, r() * 6.28, (r() - 0.5) * 0.14, "YXZ")), new THREE.Vector3(1, hh, hh));
			const col = new THREE.Color(teintes[Math.floor(r() * teintes.length)]);
			(tige ? B : A).push(M); (tige ? Cb : Ca).push(col);
		}
		return {A, B, Ca, Cb};
	}, [larg, prof, h, n, graine, pente]);
	const mk = (g: THREE.BufferGeometry, m: THREE.Material, M: THREE.Matrix4[], C: THREE.Color[]) => {
		const im = new THREE.InstancedMesh(g, m, Math.max(1, M.length)); M.forEach((x, i) => {im.setMatrixAt(i, x); im.setColorAt(i, C[i]);});
		im.count = M.length; im.frustumCulled = false; im.receiveShadow = true; return im;
	};
	const ims = useMemo(() => [mk(geoLame(0.3), matRoseau(false), lots.A, lots.Ca), mk(geoTige(0.16), matRoseau(true), lots.B, lots.Cb)], [lots]);
	return <group>{ims.map((m, i) => <primitive key={i} object={m} />)}</group>;
};

// ---------------------------------------------------------------- herbe en touffes
const UG = {value: 0};
const geoTouffe = () => memo("lac-touffe2", () => {
	// 11 lames effilées à pieds dispersés (pas d'étoile) ; vert sombre à la base, vert-or à la pointe
	const pos: number[] = [], col: number[] = [], aV: number[] = [], idx: number[] = [], base = new THREE.Color("#47602a"), tip = new THREE.Color("#a6a766"), r = alea(11);
	for (let b = 0; b < 11; b++) {
		const a = r() * Math.PI * 2, hh = 0.5 + r() * 0.6, w = 0.04 + r() * 0.025, lean = 0.12 + r() * 0.26, k0 = pos.length / 3, ox = (r() - 0.5) * 0.3, oz = (r() - 0.5) * 0.3, face = r() * 3.14;
		for (let i = 0; i <= 3; i++) {
			const v = i / 3, ww = w * (1 - v * 0.92), rad0 = lean * v * v * hh, c = base.clone().lerp(tip, v);
			for (const sg of [-1, 1]) {
				const lx = sg * ww, lz = rad0; pos.push(ox + Math.cos(a) * lz - Math.sin(a) * lx * Math.cos(face), v * hh, oz + Math.sin(a) * lz + Math.cos(a) * lx * Math.cos(face)); col.push(c.r, c.g, c.b); aV.push(v);
			}
			if (i < 3) {const k = k0 + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);}
		}
	}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("aV", new THREE.Float32BufferAttribute(aV, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const matTouffe = () => mat("lac-touffe-m", () => {
	const m = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, emissive: new THREE.Color("#3c4a1c"), emissiveIntensity: 0.5});
	m.onBeforeCompile = (sh) => {sh.uniforms.uTRos = UG; sh.vertexShader = "uniform float uTRos; attribute float aV;\n" + sh.vertexShader.replace("#include <begin_vertex>", SWAY("g", 2.6));};
	m.customProgramCacheKey = () => "lac-touffe-m";
	return m;
});
/** @brique objets — herbe en touffes instanciées (7 lames effilées par touffe, vert sombre → vert-or, qui ondulent au vent par le vertex shader) sur un rectangle `larg` × `prof` centré en x, z ; `n` touffes, `h` hauteur moyenne (0,9), `pente` : le pied suit une pente z → y ; `evite(x, z)` vrai = pas de touffe ici (sous une barque, par exemple) ; `graine` */
export const Herbe: React.FC<{larg?: number; prof?: number; n?: number; h?: number; t?: number; graine?: number; pente?: (x: number, z: number) => number; evite?: (x: number, z: number) => boolean}> = ({larg = 40, prof = 30, n = 3000, h = 0.9, t = 0, graine = 5, pente, evite}) => {
	UG.value = t;
	const im = useMemo(() => {
		const r = alea(graine), M: THREE.Matrix4[] = [], C: THREE.Color[] = [], teintes = ["#ffffff", "#e8f0c8", "#f4f0b0", "#d0e0a0", "#ffe9a8"];
		for (let i = 0; i < n; i++) {
			const x = (r() - 0.5) * larg, z = (r() - 0.5) * prof; if (evite && evite(x, z)) continue;
			const y = pente ? pente(x, z) : 0, s = h * (0.6 + r() * 0.9);
			M.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y - 0.02, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6.28, 0)), new THREE.Vector3(s * (0.9 + r() * 0.5), s, s * (0.9 + r() * 0.5))));
			C.push(new THREE.Color(teintes[Math.floor(r() * teintes.length)]));
		}
		const m = new THREE.InstancedMesh(geoTouffe(), matTouffe(), Math.max(1, M.length)); M.forEach((x, i) => {m.setMatrixAt(i, x); m.setColorAt(i, C[i]);});
		m.count = M.length; m.frustumCulled = false; m.receiveShadow = true; return m;
	}, [larg, prof, n, h, graine, pente, evite]);
	return <primitive object={im} />;
};

// ================================================================ barque retournée
// Coque retournée sur la berge : proue pointue en u = 1, poupe tronquée (tableau arrière) en u = 0, bordages à clin (chaque planche chevauche la
// précédente : marche de 0,03 × le rayon), quille et plat-bord de bois clair, peinture bleu-gris lisse (aucune tache).
const NSB = 14, LAP = 0.03, PROUE = 0.42;
const hullB = (u: number, larg: number) => (larg / 2) * (u >= PROUE ? Math.max(0, 1 - ((u - PROUE) / (1 - PROUE)) ** 1.7) ** 0.8 : 1 - 0.52 * ((PROUE - u) / PROUE) ** 2);
const hullD = (u: number, haut: number) => haut * (u >= PROUE ? 0.22 + 0.78 * Math.max(0, 1 - ((u - PROUE) / (1 - PROUE)) ** 2) ** 0.5 : 1 - 0.2 * ((PROUE - u) / PROUE) ** 2);
const posCoque = (u: number, phi: number, long: number, larg: number, haut: number, eps: number): V3 => {const e = 1 + eps; return [(u - 0.5) * long, hullD(u, haut) * Math.sin(phi) ** 0.75 * e, hullB(u, larg) * Math.cos(phi) * e];};
const epsPhi = (phi: number) => {const s = (Math.min(phi, Math.PI - phi) / Math.PI) * NSB, f = s - Math.floor(s); return LAP * (1 - f);};
/** point de la coque (repère de la barque : x le long, proue vers +x, y vers le haut, z en travers) à la station u 0…1 et l'angle phi 0…π (0 = plat-bord +z, π/2 = quille), avec le chevauchement des bordages */
export const pointCoque = (u: number, phi: number, long = 12, larg = 4.4, haut = 2.8): V3 => posCoque(u, phi, long, larg, haut, epsPhi(phi));
const geoCoque = (long: number, larg: number, haut: number) => memo(`lac-coque2-${long},${larg},${haut}`, () => {
	const NU = 44, pos: number[] = [], uv: number[] = [], idx: number[] = [], rows: {phi: number; eps: number; v: number}[] = [];
	for (let k = 0; k < NSB; k++) for (let kk = 0; kk <= 4; kk++) {
		const phi = ((k + kk / 4) / NSB) * Math.PI, eps = LAP * (k < NSB / 2 ? 1 - kk / 4 : kk / 4);
		rows.push({phi, eps, v: (k + kk / 4) / NSB});
	}
	for (let i = 0; i <= NU; i++) for (const rw of rows) {const u = i / NU, p = posCoque(u, rw.phi, long, larg, haut, rw.eps); pos.push(...p); uv.push(u, rw.v);}
	const NR = rows.length;
	for (let i = 0; i < NU; i++) for (let j = 0; j < NR - 1; j++) {const a = i * NR + j, b = a + NR; idx.push(a, a + 1, b, a + 1, b + 1, b);}
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const geoTableau = (long: number, larg: number, haut: number) => memo(`lac-tableau-${long},${larg},${haut}`, () => {
	// tableau arrière (u = 0) : éventail du centre du demi-disque vers le contour
	const pos: number[] = [], idx: number[] = [], N = 24; pos.push(-long / 2, 0, 0);
	for (let j = 0; j <= N; j++) pos.push(...posCoque(0, (j / N) * Math.PI, long, larg, haut, 0));
	for (let j = 0; j < N; j++) idx.push(0, j + 1, j + 2);
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const texCoque = (couleur: string) => toile(`lac-coque2-${couleur}`, 1024, 1024, (g) => {
	// 14 rangées (une par bordage, 7 par flanc) : peinture lisse en dégradés de bleu-gris, arête de bois clair au bord qui dépasse, joint sombre fin dessous
	const r = alea(31), H = 1024 / NSB, base = new THREE.Color(couleur);
	for (let i = 0; i < NSB; i++) {
		const y = 1024 - (i + 1) * H, k = 0.93 + r() * 0.14, bas = i < NSB / 2;
		const c0 = base.clone().multiplyScalar(k * 1.08), c1 = base.clone().multiplyScalar(k * 0.9), c2 = base.clone().multiplyScalar(k * 1.0);
		const lg = g.createLinearGradient(0, y, 0, y + H); lg.addColorStop(0, `#${(bas ? c0 : c1).getHexString()}`); lg.addColorStop(1, `#${(bas ? c1 : c0).getHexString()}`);
		g.fillStyle = lg; g.fillRect(0, y, 1024, H);
		const lx = g.createLinearGradient(0, 0, 1024, 0); lx.addColorStop(0, "rgba(255,255,255,0.05)"); lx.addColorStop(0.5, "rgba(255,255,255,0)"); lx.addColorStop(1, "rgba(20,40,60,0.07)"); g.fillStyle = lx; g.fillRect(0, y, 1024, H);
		const bord = bas ? y + H - 9 : y; // arête basse du bordage (celle qui dépasse)
		g.fillStyle = "#d4b680"; g.fillRect(0, bord, 1024, 9); g.fillStyle = "rgba(30,52,70,0.55)"; g.fillRect(0, bas ? y + H - 1 : y, 1024, 1.5);
	}
});
const geoMarque = new THREE.BoxGeometry(0.075, 0.38, 0.04);
/** repère d'une marque de comptage (i 0…211) : station u, angle phi (au milieu d'un bordage), rotation dans le plan de la coque (rad) et longueur ; 9 groupes par rangée, 5 rangées sur le flanc +z */
const marque = (i: number) => {
	const g = Math.floor(i / 5), k = i % 5, perRow = 9, row = Math.floor(g / perRow), col = g % perRow;
	const u0 = 0.1 + (col + 0.1) * (0.62 / perRow), phi = ((1 + row + 0.5) * Math.PI) / NSB;
	return k < 4 ? {u: u0 + (k * 0.17) / 12, phi, rot: 0, long: 0.34} : {u: u0 + (1.5 * 0.17) / 12, phi, rot: 1.15, long: 0.78};
};
/** places assises sur la coque retournée (repère de la barque) : `pos` de Perso4 en pose « assis » (hanches sur l'épaule de la coque du côté -z, jambes dans le vide vers -z), lacet 180 = face à -z (le lac) ; `gauche` / `droite` vus de dos (x négatif / positif) */
export const siegesBarque = (long = 12, larg = 4.4, haut = 2.8) => {
	const z = -0.8, u = 0.5 + 0.06, hy = (x: number) => {const uu = x / long + 0.5, b = hullB(uu, larg), d = hullD(uu, haut); return d * Math.sqrt(Math.max(0, 1 - (z / b) ** 2)) ** 0.75 * (1 + LAP * 0.5);};
	const g = {pos: [-1.3, hy(-1.3) - 1.42 + 0.02, z] as V3, lacet: 180}, d = {pos: [1.3, hy(1.3) - 1.42 + 0.02, z] as V3, lacet: 180};
	return {gauche: g, droite: d, u};
};
/** @brique objets — barque de bois peint retournée sur la berge, vraie forme de barque : proue pointue (+x), poupe tronquée (−x), bordages à clin qui se chevauchent (7 par flanc), quille et plat-bord en bois clair, peinture bleu-gris délavé lisse (aucune tache) ; x le long (12 par défaut), z en travers (4,4), haut 2,8 (≈ 0,55 d'un enfant : deux enfants s'assoient côte à côte, `siegesBarque`), posée sur son plat-bord à y 0 ; `traits` 0…212 = marques de comptage gravées sur le flanc +z (zone u 0,1…0,72, 5 rangées), groupées par 5 (quatre barres et une oblique) ; `couleur` ; `lueur` = part de la peinture rendue sans lumière (0,3 : la coque reste bleu-gris lisible à contre-jour et ne vire pas crème sous la lumière orange) */
export const Barque: React.FC<{long?: number; larg?: number; haut?: number; traits?: number; couleur?: string; lueur?: number}> = ({long = 12, larg = 4.4, haut = 2.8, traits = 0, couleur = "#7a8fa0", lueur = 0.3}) => {
	const g = useMemo(() => ({coque: geoCoque(long, larg, haut), tableau: geoTableau(long, larg, haut)}), [long, larg, haut]);
	const m = useMemo(() => mat(`lac-coque2m-${couleur}-${lueur}`, () => new THREE.MeshStandardMaterial({map: texCoque(couleur), roughness: 0.74, side: THREE.DoubleSide, emissive: new THREE.Color("#ffffff"), emissiveMap: texCoque(couleur), emissiveIntensity: lueur})), [couleur, lueur]);
	const rail = useMemo(() => [1, -1].map((s) => {
		const pts: THREE.Vector3[] = []; for (let i = 0; i <= 24; i++) {const u = i / 24, p = posCoque(u, s > 0 ? 0 : Math.PI, long, larg, haut, 0.05); pts.push(new THREE.Vector3(p[0], 0.06, p[2]));}
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.13, 6, false);
	}), [long, larg, haut]);
	const quille = useMemo(() => {
		const pts: THREE.Vector3[] = []; for (let i = 1; i <= 24; i++) {const u = i / 24, p = pointCoque(u, Math.PI / 2, long, larg, haut); pts.push(new THREE.Vector3(p[0], p[1] + 0.03, 0));}
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.11, 6, false);
	}, [long, larg, haut]);
	const etrave = useMemo(() => {
		const p = pointCoque(1, Math.PI / 2, long, larg, haut), q = pointCoque(0.97, Math.PI / 2, long, larg, haut);
		return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(p[0], 0.02, 0), new THREE.Vector3(p[0] + 0.02, p[1] * 0.55, 0), new THREE.Vector3(q[0] + 0.05, q[1] + 0.05, 0)]), 12, 0.11, 6, false);
	}, [long, larg, haut]);
	const bTab = posCoque(0, 0, long, larg, haut, 0.05)[2];
	const im = useMemo(() => {
		const M = new THREE.InstancedMesh(geoMarque, std("#121c26", 0.85), 212), o = new THREE.Object3D();
		for (let i = 0; i < 212; i++) {
			const q = marque(i), p = pointCoque(q.u, q.phi, long, larg, haut), e = 0.002;
			const A = posCoque(q.u, q.phi, long, larg, haut, 0), pu = posCoque(q.u + e, q.phi, long, larg, haut, 0), pv = posCoque(q.u, q.phi - e * 20, long, larg, haut, 0);
			const tu = new THREE.Vector3(pu[0] - A[0], pu[1] - A[1], pu[2] - A[2]).normalize(), tv = new THREE.Vector3(pv[0] - A[0], pv[1] - A[1], pv[2] - A[2]).normalize(), n = new THREE.Vector3().crossVectors(tu, tv).normalize();
			if (n.y < 0) n.negate();
			const X = tu.clone(), Z = n.clone(), Y = new THREE.Vector3().crossVectors(Z, X).normalize();
			const base = new THREE.Matrix4().makeBasis(X, Y, Z), rot = new THREE.Matrix4().makeRotationZ(q.rot);
			o.matrix.identity().multiply(new THREE.Matrix4().makeTranslation(p[0] + n.x * 0.03, p[1] + n.y * 0.03, p[2] + n.z * 0.03)).multiply(base).multiply(rot).multiply(new THREE.Matrix4().makeScale(1, q.long / 0.38, 1));
			M.setMatrixAt(i, o.matrix);
		}
		M.frustumCulled = false; return M;
	}, [long, larg, haut]);
	im.count = Math.max(0, Math.min(212, Math.round(traits)));
	const bois = std("#c9a674", 0.8);
	return (
		<group>
			<mesh geometry={g.coque} material={m} castShadow receiveShadow />
			<mesh geometry={g.tableau} material={std("#4f7794", 0.8)} position={[0, 0, 0]} castShadow />
			{rail.map((r, i) => <mesh key={i} geometry={r} material={bois} castShadow receiveShadow />)}
			<mesh geometry={boiteU} material={bois} position={[-long / 2, 0.08, 0]} scale={[0.26, 0.2, bTab * 2]} castShadow />
			<mesh geometry={quille} material={std("#bf9c68", 0.8)} castShadow receiveShadow />
			<mesh geometry={etrave} material={std("#bf9c68", 0.8)} castShadow />
			<primitive object={im} />
		</group>
	);
};
const boiteU = new THREE.BoxGeometry(1, 1, 1);

let CAN: {brun: THREE.Material; vert: THREE.Material; bec: THREE.Material; jaune: THREE.Material; oeil: THREE.Material} | null = null;
const CAN_G = {boule: new THREE.IcosahedronGeometry(1, 1), cone: new THREE.ConeGeometry(1, 1, 6)};
/** @brique objets — canard flottant à facettes (brun à tête verte, ou `petit` = caneton jaune) ; origine à la ligne d'eau, nez vers −z, ~1,8 de long × `s` ; `t` (s) = léger dandinement */
export const Canard: React.FC<{s?: number; t?: number; petit?: boolean}> = ({s = 1, t = 0, petit = false}) => {
	const M = (CAN ??= {brun: new THREE.MeshStandardMaterial({color: "#8a6a48", roughness: 0.85, flatShading: true}), vert: new THREE.MeshStandardMaterial({color: "#2a6a4a", roughness: 0.7, flatShading: true}),
		bec: new THREE.MeshStandardMaterial({color: "#f09028", roughness: 0.7}), jaune: new THREE.MeshStandardMaterial({color: "#f8d848", roughness: 0.85, flatShading: true}), oeil: new THREE.MeshStandardMaterial({color: "#14100c", roughness: 0.4})});
	const corps = petit ? M.jaune : M.brun, tete = petit ? M.jaune : M.vert;
	return (<group scale={s} position={[0, Math.sin(t * 2.3) * 0.04 * s, 0]} rotation={[0, 0, Math.sin(t * 1.7) * 0.05]}>
		<mesh geometry={CAN_G.boule} material={corps} position={[0, 0.2, 0.1]} scale={[0.52, 0.38, 0.82]} castShadow />
		<mesh geometry={CAN_G.cone} material={corps} position={[0, 0.38, 0.86]} rotation={[1.0, 0, 0]} scale={[0.26, 0.45, 0.16]} />
		<mesh geometry={CAN_G.boule} material={tete} position={[0, 0.52, -0.46]} scale={[0.17, 0.34, 0.2]} />
		<mesh geometry={CAN_G.boule} material={tete} position={[0, 0.76, -0.55]} scale={0.29} castShadow />
		<mesh geometry={CAN_G.cone} material={M.bec} position={[0, 0.74, -0.93]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.13, 0.28, 0.08]} />
		{[-1, 1].map((k) => <mesh key={k} geometry={CAN_G.boule} material={M.oeil} position={[k * 0.22, 0.86, -0.72]} scale={0.05} />)}
	</group>);
};
