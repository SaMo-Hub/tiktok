// Essai « lumière douce » (22/12/2026) : rendu par ACCUMULATION, à la place d'Eclairage4. Chaque image est la moyenne de N rendus ; à chaque
// passe, le soleil bouge un peu (pénombre des ombres), une direction de ciel est tirée au sort avec sa propre ombre portée (le ciel éclaire
// et s'occulte vraiment : coins, dessous de toits, plis), l'objectif bouge (flou de profondeur) et le pixel aussi (lissage). Deux scènes
// superposées : `fond` (en mètres) et `avant` (en studs), chacune avec ses ombres. Puis halo et étalonnage pellicule (AgX).
import React, {useMemo} from "react";
import {createPortal, useFrame, useThree} from "@react-three/fiber";
import * as THREE from "three";
import {FullScreenQuad} from "three/examples/jsm/postprocessing/Pass.js";

export type V3 = [number, number, number];
export type Plan = {de: V3; vers: V3; fov: number; roulis?: number};
export type LumDoux = {
	/** soleil : couleur, éclairement, direction vers lui, demi-angle du disque en degrés (pénombre) */ soleil: {c: string; i: number; dir: V3; angle: number};
	/** ciel : luminance au zénith et à l'horizon, force */ ciel: {zenith: string; horizon: string; i: number};
	/** rebond du sol et des murs, sans ombre : couleur du bas, du haut, force */ rebond: [string, string, number];
};
export type Etalonnage = {expo: number; contraste: number; sat: number; balance?: string; ombres?: string; halo?: number; vignette?: number; grain?: number};
/** Matières à qui donner le reflet de la rue (laiton, verre, vernis) : enregistrées à leur création, force dans `userData.reflet`. */
export const A_REFLETS = new Set<THREE.MeshStandardMaterial>();
export const aReflet = <T extends THREE.MeshStandardMaterial>(m: T, k = 1) => {m.envMapIntensity = k; A_REFLETS.add(m); return m;};

const lineaire = (c: string) => new THREE.Color(c);
const halton = (i: number, b: number) => {let f = 1, r = 0; while (i > 0) {f /= b; r += f * (i % b); i = Math.floor(i / b);} return r;};
type Jeu = {scene: THREE.Scene; soleil: THREE.DirectionalLight; ciel: THREE.DirectionalLight; hemi: THREE.HemisphereLight; cam: THREE.PerspectiveCamera};
const creerJeu = (demi: number, prof: number, carte: number): Jeu => {
	const scene = new THREE.Scene(), l = (n: number) => {
		const d = new THREE.DirectionalLight("#fff", 1); d.castShadow = true; d.shadow.mapSize.set(n, n);
		Object.assign(d.shadow.camera, {left: -demi, right: demi, top: demi, bottom: -demi, near: 0.1, far: prof * 2}); d.shadow.camera.updateProjectionMatrix();
		d.shadow.bias = -0.00012; d.shadow.normalBias = (demi * 2 / n) * 1.6; d.shadow.radius = 1.5; scene.add(d, d.target); return d;
	};
	const soleil = l(carte), ciel = l(carte / 2), hemi = new THREE.HemisphereLight(); scene.add(hemi);
	return {scene, soleil, ciel, hemi, cam: new THREE.PerspectiveCamera()};
};
const AGX = /* glsl */ `
vec3 contraste6(vec3 x) {vec3 x2 = x * x, x4 = x2 * x2; return 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;}
vec3 agx(vec3 c, float puissance, float sat) {
	const mat3 A = mat3(vec3(0.6274, 0.0691, 0.0164), vec3(0.3293, 0.9195, 0.0880), vec3(0.0433, 0.0113, 0.8956));
	const mat3 B = mat3(vec3(1.6605, -0.1246, -0.0182), vec3(-0.5876, 1.1329, -0.1006), vec3(-0.0728, -0.0083, 1.1187));
	const mat3 I = mat3(vec3(0.856627153315983, 0.137318972929847, 0.11189821299995), vec3(0.0951212405381588, 0.761241990602591, 0.0767994186031903), vec3(0.0482516061458583, 0.101439036467562, 0.811302368396859));
	const mat3 O = mat3(vec3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826), vec3(-0.11060664309660323, 1.157823702216272, -0.11060664309660294), vec3(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405));
	c = I * (A * c); c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0.0, 1.0); c = contraste6(c);
	float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = pow(max(c, 0.0), vec3(puissance)); l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = max(vec3(l) + sat * (c - l), 0.0);
	c = O * c; c = pow(max(c, 0.0), vec3(2.2)); return clamp(B * c, 0.0, 1.0);
}`;
const VS = "varying vec2 vUv; void main() {vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0);}";
const quad = (fs: string, u: Record<string, THREE.IUniform>, plus: Partial<THREE.ShaderMaterialParameters> = {}) => new FullScreenQuad(new THREE.ShaderMaterial({vertexShader: VS, fragmentShader: "varying vec2 vUv;\n" + fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, ...plus}));
const cible = (w: number, h: number, type: THREE.TextureDataType, depth = false) => new THREE.WebGLRenderTarget(w, h, {type, depthBuffer: depth, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter});

export type RenduProps = {
	n: number; planFond: Plan; planAvant?: Plan; lumFond: LumDoux; lumAvant?: LumDoux; etal: Etalonnage;
	brume: [string, number, number];
	/** demi-côté et centre de la zone d'ombre, dans chaque scène */ ombreFond: {demi: number; centre: V3}; ombreAvant?: {demi: number; centre: V3};
	/** flou du fond : rayon en pixels d'une image de 1920 de haut (sans profondeur) */ flouFond?: number;
	/** objectif de la scène nette : ouverture (rayon, unités de la scène) et distance de mise au point */ objectif: {r: number; f: number}; objectifSurFond?: boolean;
	fond: React.ReactNode; avant?: React.ReactNode; reflet?: V3;
	/** flou de mouvement dans les mêmes passes : `mobile` rendu à l'ouverture (t) et `mobileFin` à la fermeture de l'obturateur ; chaque passe prend un instant entre les deux */ mobile?: React.ReactNode; mobileFin?: React.ReactNode; mesure?: boolean;
	/** (extrait animé) même plan à la fermeture de l'obturateur : la caméra aussi est floutée */ planFin?: Plan;
	/** (extrait animé) la rue se vide de ses couleurs (formule de `vider`) dans un disque : force, centre (uv, y vers le haut), rayon et bord (hauteurs d'image) */ videFond?: {k: number; c: [number, number]; r: number; bord: number};
};
type Paire = {a: THREE.Object3D; m0: THREE.Matrix4; m1: THREE.Matrix4};
export const RenduDoux: React.FC<RenduProps> = (p) => {
	const {gl} = useThree();
	const gA = React.useRef<THREE.Group>(null), gB = React.useRef<THREE.Group>(null);
	const J = useMemo(() => ({fond: creerJeu(p.ombreFond.demi, p.ombreFond.demi * 2, 4096), avant: creerJeu(p.ombreAvant?.demi ?? 10, (p.ombreAvant?.demi ?? 10) * 2, 4096)}), []);
	const R = useMemo(() => {
		gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = false;
		const s = gl.getDrawingBufferSize(new THREE.Vector2()), w = s.x, h = s.y, q4 = [Math.ceil(w / 4), Math.ceil(h / 4)] as const, q16 = [Math.ceil(w / 14), Math.ceil(h / 14)] as const;
		return {
			w, h, passe: cible(w, h, THREE.HalfFloatType, true), somme: cible(w, h, THREE.FloatType),
			a: cible(q4[0], q4[1], THREE.HalfFloatType), b: cible(q4[0], q4[1], THREE.HalfFloatType), c: cible(q16[0], q16[1], THREE.HalfFloatType), d: cible(q16[0], q16[1], THREE.HalfFloatType),
			ajoute: quad("uniform sampler2D t; uniform float k; void main() {gl_FragColor = vec4(min(max(texture2D(t, vUv).rgb, 0.0), vec3(9.0)) * k, 1.0);}", {t: {value: null}, k: {value: 1}}, {blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true}),
			flou: quad(`uniform sampler2D t; uniform vec2 d; uniform float seuil; void main() {vec3 s = vec3(0.0); float w = 0.0; for (int i = -7; i <= 7; i++) {float g = exp(-float(i * i) / 18.0); vec3 c = texture2D(t, vUv + d * float(i)).rgb; if (seuil > 0.0) {float m = max(max(c.r, c.g), c.b); c *= smoothstep(seuil, seuil * 2.2, m);} s += c * g; w += g;} gl_FragColor = vec4(s / w, 1.0);}`, {t: {value: null}, d: {value: new THREE.Vector2()}, seuil: {value: 0}}),
			fin: quad(AGX + `uniform sampler2D t, b1, b2; uniform float expo, puis, sat, halo, vign, grain, ratio; uniform vec3 bal, omb;
			float al(vec2 p) {return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);}
			void main() {
				vec3 c = texture2D(t, vUv).rgb + halo * (texture2D(b1, vUv).rgb * 0.5 + texture2D(b2, vUv).rgb * 0.5);
				vec2 q = (vUv - 0.5) * vec2(ratio, 1.0); c *= 1.0 - vign * smoothstep(0.25, 0.75, length(q));
				c = agx(c * expo * bal, puis, sat);
				vec3 g = mix(c * 12.92, 1.055 * pow(max(c, 1e-6), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
				float l = dot(g, vec3(0.2126, 0.7152, 0.0722)); g += omb * (1.0 - smoothstep(0.0, 0.45, l));
				g += (al(gl_FragCoord.xy) - 0.5) * grain;
				gl_FragColor = vec4(clamp(g, 0.0, 1.0), 1.0);
			}`, {t: {value: null}, b1: {value: null}, b2: {value: null}, expo: {value: 1}, puis: {value: 1}, sat: {value: 1}, halo: {value: 0}, vign: {value: 0}, grain: {value: 0}, ratio: {value: w / h}, bal: {value: new THREE.Vector3(1, 1, 1)}, omb: {value: new THREE.Vector3()}}),
			vide: quad(`uniform sampler2D t; uniform float k, r, bord, ratio; uniform vec2 c; void main() {vec3 q = texture2D(t, vUv).rgb; float d = length((vUv - c) * vec2(ratio, 1.0)), m = k * (1.0 - smoothstep(r - bord, r, d)), l = dot(q, vec3(0.2126, 0.7152, 0.0722)); gl_FragColor = vec4(mix(q, vec3(0.86, 1.0, 0.95) * (0.03 + l * 0.62), m), 1.0);}`, {t: {value: null}, k: {value: 0}, r: {value: 0}, bord: {value: 0.1}, ratio: {value: w / h}, c: {value: new THREE.Vector2()}}), copie: null as THREE.WebGLRenderTarget | null,
			env: null as THREE.WebGLRenderTarget | null, envDe: 0,
		};
	}, [gl]);

	// plan suivant : rend au GPU les cibles et les cartes d'ombre de celui-ci
	React.useEffect(() => () => {[R.passe, R.somme, R.a, R.b, R.c, R.d, R.copie, R.env].forEach((c) => c?.dispose()); [J.fond, J.avant].forEach((j) => [j.soleil, j.ciel].forEach((l) => l.shadow.map?.dispose()));}, [R, J]);
	useFrame(() => {
		const regler = (j: Jeu, pl: Plan, near: number, far: number) => {
			j.cam.fov = pl.fov; j.cam.aspect = R.w / R.h; j.cam.near = near; j.cam.far = far; j.cam.position.set(...pl.de); j.cam.up.set(0, 1, 0); j.cam.lookAt(...pl.vers); if (pl.roulis) j.cam.rotateZ(THREE.MathUtils.degToRad(pl.roulis)); j.cam.updateMatrixWorld();
		};
		regler(J.fond, p.planFond, 0.3, 900); if (p.planAvant) regler(J.avant, p.planAvant, 0.5, 400);
		J.fond.scene.fog = new THREE.Fog(p.brume[0], p.brume[1], p.brume[2]);
		const la = p.lumAvant ?? p.lumFond, jeux: [Jeu, LumDoux, {demi: number; centre: V3}][] = [[J.fond, p.lumFond, p.ombreFond]];
		if (p.avant && p.ombreAvant) jeux.push([J.avant, la, p.ombreAvant]);
		for (const [j, l] of jeux) {j.soleil.color.set(l.soleil.c); j.soleil.intensity = l.soleil.i; j.hemi.groundColor.set(l.rebond[0]); j.hemi.color.set(l.rebond[1]); j.hemi.intensity = l.rebond[2];}
		const placer = (d: THREE.DirectionalLight, dir: THREE.Vector3, z: {demi: number; centre: V3}) => {d.target.position.set(...z.centre); d.position.copy(d.target.position).addScaledVector(dir, z.demi * 2); d.target.updateMatrixWorld(); d.updateMatrixWorld();};
		// reflet de la rue pour les métaux et les vernis (rendu une fois : la rue ne bouge pas)
		const nMat = A_REFLETS.size;
		if (!R.env || R.envDe !== nMat) {
			const j = J.fond, l = p.lumFond; placer(j.soleil, new THREE.Vector3(...l.soleil.dir).normalize(), p.ombreFond); j.ciel.intensity = 0; j.hemi.intensity = l.rebond[2] + l.ciel.i * 2.6;
			const pm = new THREE.PMREMGenerator(gl); R.env?.dispose();
			R.env = pm.fromScene(j.scene, 0.01, 0.3, 900, {position: new THREE.Vector3(...(p.reflet ?? p.planFond.de))}); pm.dispose();
			j.hemi.intensity = l.rebond[2]; R.envDe = nMat;
		}
		A_REFLETS.forEach((m) => {if (m.envMap !== R.env!.texture) {m.envMap = R.env!.texture; m.needsUpdate = true;}});
		gl.setRenderTarget(R.somme); gl.setClearColor("#000", 1); gl.clear();
		const zen = lineaire(p.lumFond.ciel.zenith), hor = lineaire(p.lumFond.ciel.horizon), fpx = (fov: number) => R.h / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
		const dir = new THREE.Vector3(), ax = new THREE.Vector3(), ay = new THREE.Vector3();
		// matrices des pièces mobiles aux deux bouts de l'obturateur (les deux arbres ont la même structure)
		const paires: Paire[] = [];
		if (p.mobile && p.mobileFin && gA.current && gB.current) {
			gA.current.traverse((o) => {o.matrixWorldAutoUpdate = true;}); gA.current.updateMatrixWorld(true); gB.current.visible = true; gB.current.updateMatrixWorld(true); gB.current.visible = false;
			const A: THREE.Object3D[] = [], B: THREE.Object3D[] = []; gA.current.traverse((o) => {A.push(o);}); gB.current.traverse((o) => {B.push(o);});
			if (A.length === B.length) A.forEach((a, k) => {a.matrixWorldAutoUpdate = false; if ((a as THREE.Mesh).isMesh) paires.push({a, m0: a.matrixWorld.clone(), m1: B[k].matrixWorld.clone()});}); else console.log("ESSAIDOUX arbres differents", A.length, B.length);
		}
		const t0 = performance.now(), F = p.planFin, mel = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
		for (let i = 0; i < p.n; i++) {
			if (paires.length) {const k = (i * 0.61803399 + 0.5) % 1; for (const q of paires) for (let c = 0; c < 16; c++) q.a.matrixWorld.elements[c] = q.m0.elements[c] + (q.m1.elements[c] - q.m0.elements[c]) * k;}
			const e = i + 1, u1 = (i + 0.5) / p.n, u2 = halton(e, 2), u3 = halton(e, 3), u4 = halton(e, 5), u5 = halton(e, 7), u6 = halton(e, 11);
			const jx = (u5 - 0.5) * 1.3, jy = (u6 - 0.5) * 1.3, lr = Math.sqrt(u3), la1 = u4 * Math.PI * 2, lx = lr * Math.cos(la1), ly = lr * Math.sin(la1);
			// ciel : hémisphère uniforme, spirale stratifiée
			const y = 0.12 + 0.88 * u1, rr = Math.sqrt(1 - y * y), phi = i * 2.39996323 + 0.7;
			const cc = hor.clone().lerp(zen, Math.pow(y, 0.6));
			for (const [j, l, z] of jeux) {
				const s = new THREE.Vector3(...l.soleil.dir).normalize(); ax.set(0, 1, 0).cross(s).normalize(); ay.copy(s).cross(ax);
				const sr = Math.sqrt(u2) * Math.tan(THREE.MathUtils.degToRad(l.soleil.angle)), sa = u6 * Math.PI * 2 + i * 2.4;
				dir.copy(s).addScaledVector(ax, sr * Math.cos(sa)).addScaledVector(ay, sr * Math.sin(sa)).normalize(); placer(j.soleil, dir, z);
				dir.set(rr * Math.cos(phi), y, rr * Math.sin(phi)); placer(j.ciel, dir, z); j.ciel.color.copy(cc); j.ciel.intensity = l.ciel.i * Math.PI * 2;
			}
			gl.setRenderTarget(R.passe); gl.clear();
			let pf = p.planFond, pa = p.planAvant;
			if (F) {const k = (i * 0.61803399 + 0.5) % 1, m = (a: Plan): Plan => ({de: mel(a.de, F.de, k), vers: mel(a.vers, F.vers, k), fov: a.fov + (F.fov - a.fov) * k, roulis: (a.roulis ?? 0) + ((F.roulis ?? 0) - (a.roulis ?? 0)) * k}); pf = m(pf); pa = pa && m(pa); regler(J.fond, pf, 0.3, 900); if (pa) regler(J.avant, pa, 0.5, 400);}
			const viser = (j: Jeu, pl: Plan, ob: {r: number; f: number} | null, px: number) => {
				const F = fpx(pl.fov); let dx = 0, dy = 0;
				j.cam.position.set(...pl.de);
				if (ob) {ax.setFromMatrixColumn(j.cam.matrixWorld, 0); ay.setFromMatrixColumn(j.cam.matrixWorld, 1); j.cam.position.addScaledVector(ax, lx * ob.r).addScaledVector(ay, ly * ob.r); dx = -(lx * ob.r * F) / ob.f; dy = (ly * ob.r * F) / ob.f;}
				else {dx = lx * px * (R.h / 1920); dy = ly * px * (R.h / 1920);}
				j.cam.setViewOffset(R.w, R.h, dx + jx, dy + jy, R.w, R.h); j.cam.updateProjectionMatrix(); j.cam.updateMatrixWorld();
			};
			viser(J.fond, pf, p.objectifSurFond ? p.objectif : null, p.flouFond ?? 0); gl.render(J.fond.scene, J.fond.cam);
			if (p.videFond && p.videFond.k > 0) {
				const z = p.videFond, c = (R.copie ??= cible(R.w, R.h, THREE.HalfFloatType)), uv = (R.vide.material as THREE.ShaderMaterial).uniforms, mc = R.ajoute.material as THREE.ShaderMaterial;
				gl.setRenderTarget(c); gl.clear(); mc.uniforms.t.value = R.passe.texture; mc.uniforms.k.value = 1; R.ajoute.render(gl);
				uv.t.value = c.texture; uv.k.value = z.k; uv.r.value = z.r; uv.bord.value = z.bord; uv.c.value.set(...z.c); gl.setRenderTarget(R.passe); R.vide.render(gl);
			}
			if (p.avant && pa) {gl.clearDepth(); viser(J.avant, pa, p.objectif, 0); gl.setRenderTarget(R.passe); gl.render(J.avant.scene, J.avant.cam);}
			gl.setRenderTarget(R.somme); const ma = R.ajoute.material as THREE.ShaderMaterial; ma.uniforms.t.value = R.passe.texture; ma.uniforms.k.value = 1 / p.n; R.ajoute.render(gl);
		}
		const mf = R.flou.material as THREE.ShaderMaterial, flou = (src: THREE.Texture, dst: THREE.WebGLRenderTarget, dx: number, dy: number, seuil = 0) => {mf.uniforms.t.value = src; mf.uniforms.d.value.set(dx, dy); mf.uniforms.seuil.value = seuil; gl.setRenderTarget(dst); R.flou.render(gl);};
		flou(R.somme.texture, R.a, 0.9 / R.a.width, 0, 1.1); flou(R.a.texture, R.b, 0, 0.9 / R.b.height); flou(R.b.texture, R.c, 1.2 / R.c.width, 0); flou(R.c.texture, R.d, 0, 1.2 / R.d.height);
		const u = (R.fin.material as THREE.ShaderMaterial).uniforms, E = p.etal, b = lineaire(E.balance ?? "#ffffff"), lb = 0.2126 * b.r + 0.7152 * b.g + 0.0722 * b.b, o = new THREE.Color(E.ombres ?? "#000000");
		u.t.value = R.somme.texture; u.b1.value = R.b.texture; u.b2.value = R.d.texture; u.expo.value = E.expo; u.puis.value = E.contraste; u.sat.value = E.sat; u.halo.value = E.halo ?? 0.25; u.vign.value = E.vignette ?? 0.3; u.grain.value = E.grain ?? 0.02;
		u.bal.value.set(b.r / lb, b.g / lb, b.b / lb); u.omb.value.set(o.r, o.g, o.b);
		gl.setRenderTarget(null); R.fin.render(gl);
		if (p.mesure) {gl.readRenderTargetPixels(R.d, 0, 0, 1, 1, new Uint16Array(4)); console.log(`ESSAIDOUX passes=${p.n} gpu_ms=${Math.round(performance.now() - t0)} triangles=${gl.info.render.triangles} pieces=${paires.length}`);}
	}, 1);
	return <>{createPortal(<>{p.fond}</>, J.fond.scene)}{p.avant ? createPortal(<>{p.avant}<group ref={gA}>{p.mobile}</group>{p.mobileFin && <group ref={gB} visible={false}>{p.mobileFin}</group>}</>, J.avant.scene) : null}</>;
};
