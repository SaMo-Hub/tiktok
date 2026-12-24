// Contour noir « dessin animé » (21/12/2026, essai Moussa City pour Anime Cube ; banc `TestKaelMoussa`).
// Coque inversée : chaque maillage opaque du groupe enveloppé reçoit un enfant qui partage sa géométrie, rendu en faces arrière,
// noir, gonflé le long de normales LISSÉES (moyenne par position : les blocs R6 à arêtes vives et les mèches à facettes donnent
// une coque continue, sans fente aux coins). Le gonflement est calculé dans le repère de la caméra et proportionnel à la
// profondeur : le trait garde la même épaisseur en pixels du gros plan au plan large.
// Pourquoi une coque plutôt qu'une passe de contours (profondeur + normales) : la coque est derrière la surface, donc aucun trait
// ne peut traverser un visage peint (yeux, bouche, marque : c'est de la texture, pas de la géométrie) ; elle ne touche ni au décor
// ni aux effets (rien à masquer) ; elle dessine aussi les bords intérieurs utiles (frange sur le front, bras devant le torse,
// manchette sur le bras), comme la référence, sans les arêtes des blocs vus de face.
// Additif : sans <Contour4> (ou sans la prop `contour` de Perso4), rien ne change. Ignorés : maillages transparents, à
// ShaderMaterial (effets), MeshBasicMaterial (lueurs), doublures (BackSide), plans sans épaisseur, InstancedMesh.
import React, {useLayoutEffect, useRef} from "react";
import {useFrame, useThree} from "@react-three/fiber";
import * as THREE from "three";

export type OptsContour = {/** épaisseur en pixels de l'image finale (défaut 4 à 1080 × 1920) */ px?: number; /** couleur (défaut noir) */ c?: string;
	/** (22/12/2026, a55, « quand les personnages ne sont pas zoomés les contours sont très gros ») épaisseur maximale en unités du monde :
	 *  de près le trait fait `px` pixels, de loin il rétrécit avec le personnage. Absent = même épaisseur à toute distance. */ monde?: number;
	/** plancher en pixels quand `monde` est donné (défaut 1,2) : le trait ne scintille pas au loin */ pxMin?: number;
	/** hauteur d'image pour laquelle `px` est donné (1920) : un brouillon à demi-résolution garde les proportions du rendu final. Absent = pixels réels. */ base?: number};

const VERT = /* glsl */ `
uniform float px, hEcran, monde, pxMin;
attribute vec3 nContour;
void main() {
	vec4 mv = modelViewMatrix * vec4(position, 1.0);
	vec3 n = normalize(normalMatrix * nContour);
	float k = px * 2.0 * max(0.05, -mv.z) / (hEcran * projectionMatrix[1][1]);
	if (monde > 0.0) k = max(min(k, monde), k * pxMin / px);
	mv.xyz += n * k;
	gl_Position = projectionMatrix * mv;
}`;
const FRAG = /* glsl */ `
uniform vec3 couleur;
void main() {gl_FragColor = vec4(couleur, 1.0);}`;

const MATS = new Map<string, THREE.ShaderMaterial>();
const matContour = (px: number, c: string, monde = 0, pxMin = 1.2, base = 0) => {
	const k = `${px}-${c}-${monde}-${pxMin}-${base}`;
	let m = MATS.get(k);
	if (!m) {
		m = new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, fog: false, toneMapped: false,
			uniforms: {px: {value: px}, hEcran: {value: 1920}, monde: {value: monde}, pxMin: {value: pxMin}, couleur: {value: new THREE.Color(c)}}});
		m.userData.contour4 = true;
		MATS.set(k, m);
	}
	return m;
};

/** Géométrie de la coque : mêmes positions et index que la source (attributs partagés, rien n'est modifié sur la source),
 *  plus `nContour` = normale moyenne de tous les sommets confondus à une même position. */
const COQUES = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry | null>();
const geoCoque = (g: THREE.BufferGeometry): THREE.BufferGeometry | null => {
	if (COQUES.has(g)) return COQUES.get(g)!;
	const pos = g.getAttribute("position") as THREE.BufferAttribute | undefined;
	let res: THREE.BufferGeometry | null = null;
	if (pos && pos.count >= 4) {
		if (!g.boundingBox) g.computeBoundingBox();
		const bb = g.boundingBox!, d = new THREE.Vector3(); bb.getSize(d);
		if (Math.min(d.x, d.y, d.z) > 1e-3) {
			let nor = g.getAttribute("normal") as THREE.BufferAttribute | undefined;
			if (!nor) {const c = g.clone(); c.computeVertexNormals(); nor = c.getAttribute("normal") as THREE.BufferAttribute;}
			const somme = new Map<string, THREE.Vector3>(), cle = (i: number) => `${Math.round(pos.getX(i) * 2000)},${Math.round(pos.getY(i) * 2000)},${Math.round(pos.getZ(i) * 2000)}`;
			const cles: string[] = new Array(pos.count);
			for (let i = 0; i < pos.count; i++) cles[i] = cle(i);
			// (22/12/2026) géométrie indexée issue d'un maillage sans index (plis de Membres4, `parCoin`) : on somme par coin de
			// triangle, dans l'ordre de l'index, exactement comme sur l'ancien maillage sans index (même contour au bit près)
			const parCoin = g.userData.parCoin && g.index ? g.index : null, nc = parCoin ? parCoin.count : pos.count;
			for (let j = 0; j < nc; j++) {
				const i = parCoin ? parCoin.getX(j) : j, k = cles[i];
				let s = somme.get(k); if (!s) {s = new THREE.Vector3(); somme.set(k, s);}
				s.x += nor.getX(i); s.y += nor.getY(i); s.z += nor.getZ(i);
			}
			const out = new Float32Array(pos.count * 3);
			for (let i = 0; i < pos.count; i++) {
				const s = somme.get(cles[i])!, l = s.length();
				if (l > 1e-6) {out[i * 3] = s.x / l; out[i * 3 + 1] = s.y / l; out[i * 3 + 2] = s.z / l;}
				else {out[i * 3] = nor.getX(i); out[i * 3 + 1] = nor.getY(i); out[i * 3 + 2] = nor.getZ(i);}
			}
			res = new THREE.BufferGeometry();
			if (g.index) res.setIndex(g.index);
			res.setAttribute("position", pos);
			res.setAttribute("nContour", new THREE.BufferAttribute(out, 3));
			res.setDrawRange(g.drawRange.start, g.drawRange.count);
			// (21/12/2026) fuite mémoire : quand la source est libérée (cache LRU de Membres4 : un pli différent à chaque image), sa coque doit l'être aussi, sinon ses tampons restent dans le moteur de rendu
			const coque = res; g.addEventListener("dispose", () => coque.dispose());
		}
	}
	COQUES.set(g, res);
	return res;
};

export const eligible = (m: THREE.Mesh) => {
	if (!(m as any).isMesh || (m as any).isInstancedMesh || m.userData.coqueContour4) return false;
	const L = (Array.isArray(m.material) ? m.material : [m.material]) as THREE.Material[];
	if (!L.length) return false;
	for (const x of L) {
		if (!x || (x as any).isShaderMaterial || (x as any).isMeshBasicMaterial || x.side === THREE.BackSide) return false;
		if (x.transparent && (x.opacity < 0.999 || (x as any).map || (x as any).alphaMap || !x.depthWrite)) return false;
	}
	return true;
};
const _rien = () => {};
/** Pose ou met à jour la coque de chaque maillage éligible sous `racine`. */
export const synchroniserContour = (racine: THREE.Object3D, o: OptsContour, hEcran: number) => {
	const mat = matContour(o.px ?? 4, o.c ?? "#000000", o.monde, o.pxMin, o.base);
	mat.uniforms.hEcran.value = o.base ?? hEcran;
	const cibles: THREE.Mesh[] = [];
	racine.traverse((x) => {if (eligible(x as THREE.Mesh)) cibles.push(x as THREE.Mesh);});
	for (const m of cibles) {
		const gc = geoCoque(m.geometry);
		let c = m.userData.contour4 as THREE.Mesh | undefined;
		if (!gc) {if (c) c.visible = false; continue;}
		if (!c || c.parent !== m) {
			c = new THREE.Mesh(gc, mat);
			c.userData.coqueContour4 = true; c.raycast = _rien; c.frustumCulled = false; c.castShadow = false; c.receiveShadow = false;
			c.matrixAutoUpdate = false; c.matrix.identity();
			m.add(c); m.userData.contour4 = c;
		}
		c.geometry = gc; c.material = mat; c.visible = true;
	}
};

/** Enveloppe un groupe (personnage, objet) : tout ce qu'il contient reçoit le contour. */
export const Contour4: React.FC<OptsContour & {children: React.ReactNode}> = ({children, ...o}) => {
	const ref = useRef<THREE.Group>(null);
	const {size, viewport} = useThree();
	const h = size.height * (viewport.dpr || 1);
	useLayoutEffect(() => {if (ref.current) synchroniserContour(ref.current, o, h);});
	useFrame(() => {if (ref.current) synchroniserContour(ref.current, o, h);});
	return <group ref={ref}>{children}</group>;
};
