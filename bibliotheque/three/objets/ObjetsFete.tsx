// Objets génériques de fête et de boulangerie-couture (kit cubique t4) : grappe de ballons, mètre ruban de couturière, baguette.
// Aucune dépendance à un fichier de chaîne : three + react seulement. Unités du monde t4 (un personnage fait ~5 de haut).
import React, {useLayoutEffect, useMemo, useRef} from "react";
import * as THREE from "three";

const rad = THREE.MathUtils.degToRad;
const alea = (graine: number) => {
	let a = graine >>> 0;
	return () => {a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};
};
const cacheTex = new Map<string, THREE.CanvasTexture>();
const toile = (cle: string, w: number, h: number, dessin: (g: CanvasRenderingContext2D) => void) => {
	let t = cacheTex.get(cle);
	if (!t) {const c = document.createElement("canvas"); c.width = w; c.height = h; dessin(c.getContext("2d")!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cacheTex.set(cle, t);}
	return t;
};

// ---------------------------------------------------------------- grappe de ballons
const COULEURS_BALLONS = ["#ec2f3a", "#ffd21f", "#2d7be8", "#2fb860", "#ff6fa8", "#ff8a1f", "#8a4de0", "#27c6d6"];
/** Positions des ballons (relaxées pour ne pas se traverser) dans un ellipsoïde de rayons `R`, centré à `centre`. */
const placerBallons = (n: number, rb: number, R: [number, number, number], centre: [number, number, number], graine: number) => {
	const r = alea(graine), P: THREE.Vector3[] = [];
	while (P.length < n) {const x = (r() * 2 - 1), y = (r() * 2 - 1), z = (r() * 2 - 1); if (x * x + y * y + z * z <= 1) P.push(new THREE.Vector3(x * R[0], y * R[1], z * R[2]));}
	const dmin = rb * 2 * 0.93;
	for (let it = 0; it < 60; it++) {
		for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
			const d = P[i].distanceTo(P[j]);
			if (d < dmin && d > 1e-6) {const push = P[j].clone().sub(P[i]).multiplyScalar((dmin - d) / (2 * d)); P[j].add(push); P[i].sub(push);}
		}
		for (const p of P) {const q = (p.x / R[0]) ** 2 + (p.y / R[1]) ** 2 + (p.z / R[2]) ** 2; if (q > 1) p.multiplyScalar(1 / Math.sqrt(q));}
	}
	return P.map((p) => p.add(new THREE.Vector3(...centre)));
};
/** @brique objets — grappe de `n` ballons de baudruche vifs (rouge, jaune, bleu, vert, rose, orange, violet, turquoise) liés par des ficelles qui convergent au nœud (origine) ; la grappe flotte au-dessus (y > 0), chaque ballon a son balancement ; `t` (s), `ficelle` = hauteur du bas de la grappe, `rb` = rayon d'un ballon (0,55), `graine` ; `eclat` (0 par défaut) = les ballons s'éclairent d'eux-mêmes de leur propre couleur (reste vif dans le brouillard ou la pénombre) */
export const Ballons: React.FC<{n?: number; t?: number; ficelle?: number; rb?: number; graine?: number; taille?: number; eclat?: number}> = ({n = 100, t = 0, ficelle = 3.2, rb = 0.55, graine = 7, taille = 1, eclat = 0}) => {
	const R: [number, number, number] = [rb * Math.cbrt(n) * 0.72, rb * Math.cbrt(n) * 0.85, rb * Math.cbrt(n) * 0.72];
	const base = useMemo(() => placerBallons(n, rb, R, [0, ficelle + R[1] + rb * 0.9, 0], graine), [n, rb, ficelle, graine]);
	const couleurs = useMemo(() => {const r = alea(graine + 3); return base.map(() => new THREE.Color(COULEURS_BALLONS[Math.floor(r() * COULEURS_BALLONS.length)]));}, [base, graine]);
	const corps = useRef<THREE.InstancedMesh>(null!), noeuds = useRef<THREE.InstancedMesh>(null!), fils = useRef<THREE.InstancedMesh>(null!), reflets = useRef<THREE.InstancedMesh>(null!);
	const geoCorps = useMemo(() => {const g = new THREE.SphereGeometry(1, 14, 10); g.scale(1, 1.16, 1); return g;}, []);
	const geoNoeud = useMemo(() => new THREE.ConeGeometry(0.16, 0.26, 6), []);
	const geoFil = useMemo(() => {const g = new THREE.CylinderGeometry(1, 1, 1, 4, 1, true); g.translate(0, 0.5, 0); return g;}, []);
	const geoReflet = useMemo(() => new THREE.SphereGeometry(1, 8, 6), []);
	const mats = useMemo(() => ({corps: (() => {const m = new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 0.22, metalness: 0.05});
		if (eclat > 0) {m.onBeforeCompile = (sh) => {sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * ${eclat.toFixed(3)};`);}; m.customProgramCacheKey = () => `ballons-eclat-${eclat.toFixed(3)}`;}
		return m;})(), noeud: new THREE.MeshStandardMaterial({color: "#ffffff", roughness: 0.4}),
		fil: new THREE.MeshStandardMaterial({color: "#f4efe4", roughness: 0.8}), reflet: new THREE.MeshBasicMaterial({color: "#ffffff", transparent: true, opacity: 0.6, toneMapped: false})}), [eclat]);
	useLayoutEffect(() => {
		const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), e = new THREE.Euler(), up = new THREE.Vector3(0, 1, 0);
		const noeudP = new THREE.Vector3(0, 0, 0);
		base.forEach((p0, i) => {
			const ph = i * 1.7, b = new THREE.Vector3(Math.sin(t * 1.1 + ph) * 0.10, Math.sin(t * 0.9 + ph * 1.3) * 0.12, Math.cos(t * 1.0 + ph * 0.8) * 0.10);
			const p = p0.clone().add(b);
			e.set(Math.sin(t * 1.3 + ph) * 0.08, ph, Math.cos(t * 1.1 + ph) * 0.08); q.setFromEuler(e);
			m.compose(p, q, s.set(rb, rb, rb)); corps.current.setMatrixAt(i, m); corps.current.setColorAt(i, couleurs[i]);
			const bas = p.clone().add(new THREE.Vector3(0, -rb * 1.16 - 0.1, 0));
			m.compose(bas, q, s.set(1, 1, 1).multiplyScalar(rb / 0.55)); noeuds.current.setMatrixAt(i, m); noeuds.current.setColorAt(i, couleurs[i]);
			// ficelle : du nœud commun au bas du ballon
			const d = bas.clone().sub(noeudP), L = d.length(); q.setFromUnitVectors(up, d.clone().normalize());
			m.compose(noeudP, q, s.set(0.012, L, 0.012)); fils.current.setMatrixAt(i, m);
			m.compose(p.clone().add(new THREE.Vector3(-0.3 * rb, 0.45 * rb, 0.78 * rb)), new THREE.Quaternion(), s.set(0.13 * rb, 0.22 * rb, 0.06 * rb)); reflets.current.setMatrixAt(i, m);
		});
		for (const r of [corps, noeuds, fils, reflets]) r.current.instanceMatrix.needsUpdate = true;
		for (const r of [corps, noeuds]) if (r.current.instanceColor) r.current.instanceColor.needsUpdate = true;
	}, [base, couleurs, t, rb]);
	return (<group scale={taille}>
		<instancedMesh ref={corps} args={[geoCorps, mats.corps, n]} castShadow />
		<instancedMesh ref={noeuds} args={[geoNoeud, mats.noeud, n]} />
		<instancedMesh ref={fils} args={[geoFil, mats.fil, n]} />
		<instancedMesh ref={reflets} args={[geoReflet, mats.reflet, n]} />
	</group>);
};

// ---------------------------------------------------------------- mètre ruban de couturière
const texRuban = () => toile("ruban-couturiere", 2048, 128, (g) => {
	g.fillStyle = "#ffd21f"; g.fillRect(0, 0, 2048, 128);
	const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "rgba(255,255,255,0.18)"); gr.addColorStop(0.5, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = gr; g.fillRect(0, 0, 2048, 128);
	g.strokeStyle = "#2a2118"; g.fillStyle = "#2a2118"; g.textAlign = "center"; g.font = "bold 52px 'Helvetica Neue', Arial, sans-serif";
	for (let i = 0; i <= 100; i++) {const x = 10 + i * 20, d = i % 10 === 0, m = i % 5 === 0; g.lineWidth = d ? 8 : m ? 6 : 4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, d ? 52 : m ? 40 : 26); g.stroke(); if (d && i > 0 && i < 100) g.fillText(String(i / 10), x, 100);}
	g.fillStyle = "rgba(120,80,0,0.5)"; g.fillRect(0, 0, 10, 128);
});
/** @brique objets — mètre ruban de couturière : boîtier rond (rayon 0,5, bouton) en y = 0, ruban jaune souple gradué (1 graduation = 0,1 unité) qui part vers `dir` (angle en ° au-dessus de l'horizontale, vers +x) et s'incline de plus en plus (`mou` 0 = raide … 1 = tout flasque, le bout pend) ; `long` = longueur déroulée (0 = rentré) */
export const MetreRuban: React.FC<{long?: number; dir?: number; mou?: number; taille?: number; largeur?: number}> = ({long = 4, dir = 80, mou = 0.5, taille = 1, largeur = 1.0}) => {
	const geo = useMemo(() => {
		const N = 80, pos: number[] = [], uv: number[] = [], idx: number[] = [];
		let x = 0.5, y = 0, a = rad(dir);
		const L = Math.max(0.01, long), ds = L / N, k = (mou * 6.0) / Math.max(1, L * L) * 1.0;
		for (let i = 0; i <= N; i++) {
			const s = i * ds;
			pos.push(x, y, -largeur / 2, x, y, largeur / 2); uv.push(s / 10.24 + 0.0, 0, s / 10.24, 1);
			a -= (k * 2 * s + mou * 0.02) * ds * 1.0 * (0.4 + 0.6 * Math.min(1, s / (L * 0.5)));
			x += Math.cos(a) * ds; y += Math.sin(a) * ds;
			if (i < N) {const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);}
		}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
		return g;
	}, [long, dir, mou, largeur]);
	const m = useMemo(() => ({ruban: new THREE.MeshStandardMaterial({map: texRuban(), roughness: 0.7, side: THREE.DoubleSide}), boitier: new THREE.MeshStandardMaterial({color: "#6a3a22", roughness: 0.55, metalness: 0.15}),
		bouton: new THREE.MeshStandardMaterial({color: "#d8b24a", roughness: 0.35, metalness: 0.7}), tranche: new THREE.MeshStandardMaterial({color: "#e8b82a", roughness: 0.7})}), []);
	return (<group scale={taille}>
		{long > 0.02 && <mesh geometry={geo} material={m.ruban} castShadow />}
		<mesh material={m.boitier} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.52, 0.52, 0.3, 20]} /></mesh>
		<mesh material={m.tranche} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.45, 0.45, 0.34, 20]} /></mesh>
		<mesh material={m.bouton} position={[0, 0, 0.19]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.16, 0.16, 0.08, 14]} /></mesh>
		<mesh material={m.bouton} position={[0, 0, -0.19]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.16, 0.16, 0.08, 14]} /></mesh>
	</group>);
};

// ---------------------------------------------------------------- baguette
const texBaguettePale = () => toile("baguette-pale", 256, 1024, (g) => {
	g.fillStyle = "#dccb9c"; g.fillRect(0, 0, 256, 1024);
	for (let i = 0; i < 6; i++) {g.fillStyle = "rgba(170,140,86,0.55)"; g.beginPath(); g.ellipse(128, 130 + i * 150, 70, 16, 0.5, 0, 7); g.fill(); g.fillStyle = "rgba(240,228,196,0.5)"; g.beginPath(); g.ellipse(128, 124 + i * 150, 54, 9, 0.5, 0, 7); g.fill();}
	g.fillStyle = "rgba(120,100,70,0.12)"; for (let i = 0; i < 80; i++) g.fillRect((i * 97) % 256, (i * 211) % 1024, 6, 3);
});
const texBaguette = () => toile("baguette", 512, 1024, (g) => {
	// u (x) = tour, v (y) = longueur ; la face « dessus » (grignes) est centrée sur u = 0,5
	const r = alea(12);
	const d = g.createLinearGradient(0, 0, 512, 0); d.addColorStop(0, "#9a5a22"); d.addColorStop(0.25, "#c98838"); d.addColorStop(0.5, "#e2a850"); d.addColorStop(0.75, "#c98838"); d.addColorStop(1, "#9a5a22");
	g.fillStyle = d; g.fillRect(0, 0, 512, 1024);
	for (let i = 0; i < 1200; i++) {g.fillStyle = `rgba(${r() < 0.5 ? "90,45,10" : "250,225,160"},${0.04 + r() * 0.08})`; g.fillRect(r() * 512, r() * 1024, 2 + r() * 5, 2 + r() * 5);}
	for (let k = 0; k < 5; k++) {   // grignes : fentes en biais, bords relevés crème, fond clair
		const y = 150 + k * 170; g.save(); g.translate(256, y); g.rotate(-0.55);
		g.fillStyle = "#f2d596"; g.beginPath(); g.ellipse(0, 0, 120, 26, 0, 0, 7); g.fill();
		g.strokeStyle = "#a8661e"; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 120, 26, 0, 0.1, Math.PI - 0.1); g.stroke();
		g.strokeStyle = "#fbe8b4"; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 120, 26, 0, Math.PI + 0.2, Math.PI * 2 - 0.2); g.stroke();
		g.restore();
	}
	g.fillStyle = "rgba(255,255,255,0.7)"; for (let i = 0; i < 120; i++) g.fillRect(r() * 512, r() * 1024, 2, 2);
});
/** @brique objets — baguette dorée à 5 grignes (corps à 10 pans, bouts effilés) couchée le long de x (longueur `long` = 3,6, rayon 0,26), grignes vers +y ; centre à l'origine ; `dore` 0…1 = cuisson */
export const Baguette: React.FC<{long?: number; dore?: number; taille?: number}> = ({long = 3.6, dore = 0.7, taille = 1}) => {
	const geo = useMemo(() => {
		const N = 24, M = 10, pos: number[] = [], uv: number[] = [], idx: number[] = [];
		for (let i = 0; i <= N; i++) {
			const u = i / N, prof = Math.pow(Math.sin(Math.PI * (0.03 + 0.94 * u)), 0.5), r = 0.26 * prof * (1 + 0.04 * Math.sin(u * 40));
			for (let j = 0; j <= M; j++) {const th = (j / M - 0.5) * Math.PI * 2; pos.push((u - 0.5) * long, Math.cos(th) * r * 0.92, Math.sin(th) * r); uv.push(j / M, u);}
		}
		for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
	}, [long]);
	const mat = useMemo(() => new THREE.MeshStandardMaterial({map: texBaguette(), roughness: 0.75, color: new THREE.Color().setHSL(0.09, 0.2 * dore, 1 - 0.18 * (1 - dore))}), [dore]);
	return <mesh geometry={geo} material={mat} scale={taille} castShadow receiveShadow />;
};

/** @brique objets — baguette détrempée, pliée en deux et molle : tenue par son milieu (origine, haut du pli), les deux moitiés pendent en arc ; pâle, gonflée, sans grignes nettes ; `plie` 0…1 = de droite à pendante ; `pale` = pâte détrempée sans croûte (beige uni) ; `long` = longueur totale (3,6) ; les gouttes sont à ajouter par l'appelant (`GoutteChute`) */
export const BaguetteMolle: React.FC<{long?: number; plie?: number; taille?: number; pale?: boolean}> = ({long = 3.6, plie = 1, taille = 1, pale = false}) => {
	const geo = useMemo(() => {
		const N = 40, M = 12, pos: number[] = [], uv: number[] = [], idx: number[] = [];
		const demi = long / 2;
		// ligne moyenne : x = ±s·cos(a), y = -s·sin(a) avec a qui grandit avec s (la baguette s'incurve et pend), s = distance au pli
		const P = (u: number): [number, number] => {
			const s = Math.abs(u - 0.5) * 2 * demi, sg = u < 0.5 ? -1 : 1, a = plie * (0.35 + 1.0 * Math.pow(s / demi, 1.4));
			let x = 0, y = 0; const n = 20;
			for (let i = 0; i < n; i++) {const q = (i + 0.5) / n * s, aa = plie * (0.35 + 1.0 * Math.pow(q / demi, 1.4)); x += Math.cos(aa) * s / n; y -= Math.sin(aa) * s / n;}
			void a; return [sg * x, y];
		};
		for (let i = 0; i <= N; i++) {
			const u = i / N, prof = Math.pow(Math.sin(Math.PI * (0.03 + 0.94 * u)), 0.45), r = 0.2 * (0.6 + 0.4 * prof) * (1 + 0.05 * Math.sin(u * 23));
			const [x, y] = P(u), [x2, y2] = P(Math.min(1, u + 0.02)), [x1, y1] = P(Math.max(0, u - 0.02));
			const tx = x2 - x1, ty = y2 - y1, l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l;
			for (let j = 0; j <= M; j++) {const th = (j / M - 0.5) * Math.PI * 2, c = Math.cos(th) * r * 0.92, z = Math.sin(th) * r; pos.push(x + nx * c, y + ny * c, z); uv.push(j / M, u);}
		}
		for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1);}
		const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.bouts = [P(0), P(1)]; return g;
	}, [long, plie]);
	const mat = useMemo(() => pale ? new THREE.MeshStandardMaterial({map: texBaguettePale(), roughness: 0.4, metalness: 0.03, side: THREE.DoubleSide}) : new THREE.MeshStandardMaterial({map: texBaguette(), roughness: 0.35, metalness: 0.05, color: new THREE.Color("#e0c898"), side: THREE.DoubleSide}), [pale]);
	const bouts = geo.userData.bouts as [number, number][];
	return <group scale={taille}><mesh geometry={geo} material={mat} castShadow receiveShadow />
		{bouts.map(([x, y], q) => <mesh key={q} material={mat} position={[x, y, 0]} scale={[0.9, 0.9, 1]} castShadow><sphereGeometry args={[0.16, 12, 10]} /></mesh>)}</group>;
};
