// Étincelles dorées (kit t4, 18/12/2026, nées de « La boule à neige » v3 : le Père Noël claque des doigts et rapetisse).
// Aucune dépendance à un fichier de chaîne : three + react seulement. Tout est calculé depuis `age` (s) : rendu image par image sûr.
// Mélange additif qui ne touche pas l'alpha (sinon la profondeur de champ floute toute l'image, piège du kit t4) ; couleurs HDR
// (> 1) pour que le halo (Bloom) les fasse baver.
import React, {useMemo} from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";

type V3 = [number, number, number];
const alea = (s: number) => {let x = s * 9301 + 49297; return () => {x = (x * 9301 + 49297) % 233280; return x / 233280;};};
export const texEtoile = (() => {
	let t: THREE.CanvasTexture | null = null;
	return () => {
		if (t) return t;
		const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
		const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.18, "rgba(255,255,255,0.85)"); d.addColorStop(0.45, "rgba(255,255,255,0.18)"); d.addColorStop(1, "rgba(255,255,255,0)");
		g.fillStyle = d; g.fillRect(0, 0, 128, 128);
		// branches de l'étoile (4 grandes, 4 petites)
		g.globalCompositeOperation = "lighter";
		for (const [a, l, w] of [[0, 62, 5], [Math.PI / 2, 62, 5], [Math.PI / 4, 34, 3], [-Math.PI / 4, 34, 3]] as [number, number, number][]) {
			g.save(); g.translate(64, 64); g.rotate(a);
			const e = g.createLinearGradient(-l, 0, l, 0); e.addColorStop(0, "rgba(255,255,255,0)"); e.addColorStop(0.5, "rgba(255,255,255,0.95)"); e.addColorStop(1, "rgba(255,255,255,0)");
			g.fillStyle = e; g.beginPath(); g.moveTo(-l, 0); g.lineTo(0, -w); g.lineTo(l, 0); g.lineTo(0, w); g.closePath(); g.fill(); g.restore();
		}
		t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
	};
})();
const VERT = `attribute float aTaille; attribute vec3 aCouleur; varying vec3 vC; uniform float uEch;
void main(){ vC = aCouleur; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aTaille * uEch / max(0.001, -mv.z); gl_Position = projectionMatrix * mv; }`;
const FRAG = `uniform sampler2D uTex; varying vec3 vC;
void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vC * t.r, t.r); }`;

export type ModeEtincelles = "eclat" | "spirale" | "pluie" | "claque";
/** @brique effets — étincelles dorées en étoiles scintillantes (points additifs HDR) ; `mode` : `eclat` (gerbe qui part du centre puis retombe), `claque` (petit éclat sec au bout des doigts, ~0,4 s), `spirale` (tourbillon qui descend autour de l'axe y, `rayon`, `haut`), `pluie` (paillettes qui tombent) ; `age` en s depuis le début, `p`, `n`, `rayon`, `taille` (diamètre d'une étoile en unités du monde), `force` (éclat), `c` (teinte), `graine`, `duree` (s) ; dans un groupe agrandi, multiplier `rayon`, `haut` et `taille` par l'échelle */
export const Etincelles: React.FC<{p?: V3; age: number; mode?: ModeEtincelles; n?: number; rayon?: number; haut?: number; taille?: number; force?: number; c?: string; graine?: number; duree?: number}> = ({p = [0, 0, 0], age, mode = "eclat", n = 160, rayon = 2, haut = 4, taille = 0.25, force = 2.2, c = "#ffcf5a", graine = 1, duree}) => {
	const D = duree ?? (mode === "claque" ? 0.45 : mode === "eclat" ? 1.6 : 3);
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
		g.setAttribute("aTaille", new THREE.Float32BufferAttribute(new Float32Array(n), 1));
		g.setAttribute("aCouleur", new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
		return g;
	}, [n]);
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, uniforms: {uTex: {value: texEtoile()}, uEch: {value: 900}},
		transparent: true, depthWrite: false, toneMapped: false,
		blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor}), []);
	// taille en unités du monde → pixels : hauteur de l'image / (2 tan(fov/2)) (caméra perspective)
	const {camera, size} = useThree(), fov = (camera as THREE.PerspectiveCamera).fov ?? 40;
	m.uniforms.uEch.value = size.height / (2 * Math.tan(THREE.MathUtils.degToRad(fov) / 2));
	const base = new THREE.Color(c), blanc = new THREE.Color("#fff6d8");
	const pos = geo.getAttribute("position") as THREE.BufferAttribute, ta = geo.getAttribute("aTaille") as THREE.BufferAttribute, co = geo.getAttribute("aCouleur") as THREE.BufferAttribute;
	const r = alea(graine * 131 + 7);
	for (let i = 0; i < n; i++) {
		const a = r() * Math.PI * 2, b = Math.acos(2 * r() - 1), v = 0.4 + r() * 0.6, d0 = r() * 0.35, tw = r() * 20, vie = 0.55 + r() * 0.45, rx = r(), ry = r(), rz = r();
		const u = (age - d0 * (mode === "eclat" ? 0.25 : mode === "claque" ? 0.05 : D * 0.6)) / (D * vie);
		let x = 0, y = 0, z = 0, k = 0;
		if (u > 0 && u < 1 && age >= 0) {
			if (mode === "eclat" || mode === "claque") {
				const dist = rayon * v * (1 - Math.exp(-u * 4)) / (1 - Math.exp(-4));
				x = Math.sin(b) * Math.cos(a) * dist; y = Math.cos(b) * dist * 0.8 - (mode === "eclat" ? rayon * 0.5 * u * u : 0); z = Math.sin(b) * Math.sin(a) * dist;
				k = (1 - u) ** (mode === "claque" ? 1.5 : 0.8) * Math.min(1, u * 12);
			} else if (mode === "spirale") {
				const ang = a + u * 7 * (i % 2 ? 1 : -1), rr = rayon * (0.35 + 0.65 * v) * (1 - 0.3 * u);
				x = Math.cos(ang) * rr; z = Math.sin(ang) * rr; y = haut * (1 - u) - haut * 0.1 + (ry - 0.5) * 0.2;
				k = Math.sin(Math.PI * u) ** 0.6;
			} else {
				x = (rx - 0.5) * 2 * rayon; z = (rz - 0.5) * 2 * rayon; y = haut * (1 - u) + Math.sin(u * 9 + tw) * 0.05 * rayon;
				x += Math.sin(u * 6 + tw) * 0.1 * rayon;
				k = Math.sin(Math.PI * u) ** 0.5;
			}
			k *= 0.65 + 0.35 * Math.sin(age * 28 + tw);
		}
		pos.setXYZ(i, x, y, z);
		ta.setX(i, k > 0 ? taille * (0.6 + 0.8 * v) * (0.7 + 0.3 * k) : 0);
		const cc = base.clone().lerp(blanc, (i % 3 === 0 ? 0.6 : 0.15)).multiplyScalar(force * k);
		co.setXYZ(i, cc.r, cc.g, cc.b);
	}
	pos.needsUpdate = true; ta.needsUpdate = true; co.needsUpdate = true;
	return <points geometry={geo} material={m} position={p} frustumCulled={false} renderOrder={20} />;
};

/** @brique effets — éclair de claquement de doigts : étoile blanche à 4 branches qui jaillit puis s'éteint en ~0,25 s (quad face caméra) ; `age` en s, `taille` en unités */
export const EclairClaque: React.FC<{p?: V3; age: number; taille?: number; c?: string}> = ({p = [0, 0, 0], age, taille = 1, c = "#fff2c4"}) => {
	const k = age < 0 || age > 0.3 ? 0 : age < 0.05 ? age / 0.05 : 1 - (age - 0.05) / 0.25;
	const m = useMemo(() => new THREE.SpriteMaterial({map: texEtoile(), color: new THREE.Color(c).multiplyScalar(3), transparent: true, depthWrite: false, toneMapped: false,
		blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor}), [c]);
	m.opacity = k; m.rotation = age * 3;
	return k > 0 ? <sprite material={m} position={p} scale={[taille * (0.6 + 0.6 * k), taille * (0.6 + 0.6 * k), 1]} renderOrder={21} /> : null;
};
