// LIEUX DU COLLÈGE ET DE LA FÊTE (15/12/2026) — six décors à l'échelle des personnages (3,1 unités de haut, 1 unité ≈ 55 cm),
// même densité que film/Monde.tsx. Chaque décor a son origine dans le monde et son propre éclairage intégré.
//   Cantine x = 2000 · SalleDeClasse x = 2100 · SalleDuDessous x = 2200 · Infirmerie x = 2300 · CourMaternelle x = 2400 · FeteForaine x = 2500
// Les intérieurs sont des boîtes ouvertes côté +z (caméra vers −z) : repère local = centre du sol, mur du fond à z = −p/2.
// Mesures : porte 4 × 1,9 · plafond 6 à 6,5 · table d'élève 1,35 de haut × 2,2 · assise 0,85 · table de cantine 1,4 × 6 · tableau 8 de large, bas à 1,8 · plateau 0,8 × 0,55.
import React from "react";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import {useCurrentFrame} from "remotion";
import {mat} from "../../moteur/Perso";
import {rbox} from "../../moteur/Ville";
import {Plaque, affiche, matT} from "../../moteur/Lieux";
import {plusClair, plusFonce, rnd, toile} from "../../moteur/Textures";
import {ENZO2, LINA2, PROF2, TOI2} from "../../plat/Troupe2D";
import {Acteur, V3} from "../Scene";
import {ImageEssai, PlanEssai} from "../Essai";
import {eleve} from "../Univers";

const rad = THREE.MathUtils.degToRad;
const PI = Math.PI;
const ECRIT = "Outfit, Arial Black, sans-serif";
// ---------------------------------------------------------------- briques (mêmes que Monde.tsx)
const B: React.FC<{p: V3; s: V3; c: string; r?: number; rot?: V3; ombre?: boolean; e?: number}> = ({p, s, c, r = 0.9, rot, ombre = true, e = 0}) =>
	<mesh position={p} rotation={rot} material={mat(c, r, e)} castShadow={ombre} receiveShadow><boxGeometry args={s} /></mesh>;
const R: React.FC<{p: V3; s: V3; c: string; a?: number; r?: number; rot?: V3}> = ({p, s, c, a = 0.08, r = 0.8, rot}) =>
	<mesh position={p} rotation={rot} geometry={rbox(s[0], s[1], s[2], a)} material={mat(c, r)} castShadow receiveShadow />;
const C: React.FC<{p: V3; r: number; h: number; c: string; rb?: number; rot?: V3; n?: number; rug?: number; e?: number}> = ({p, r, h, c, rb, rot, n = 14, rug = 0.8, e = 0}) =>
	<mesh position={p} rotation={rot} material={mat(c, rug, e)} castShadow receiveShadow><cylinderGeometry args={[r, rb ?? r, h, n]} /></mesh>;
const S: React.FC<{p: V3; r: number; c: string; s?: V3; rug?: number; e?: number}> = ({p, r, c, s, rug = 1, e = 0}) =>
	<mesh position={p} scale={s} material={mat(c, rug, e)} castShadow receiveShadow><sphereGeometry args={[r, 16, 10]} /></mesh>;
/** Plan horizontal (disque ou rectangle plat), face vers le haut (dir 1) ou vers le bas (−1). */
const Sol: React.FC<{p: V3; s: [number, number]; c: string; rot?: number}> = ({p, s, c, rot = 0}) =>
	<mesh position={p} rotation={[-PI / 2, 0, rot]} material={mat(c, 1)} receiveShadow><planeGeometry args={s} /></mesh>;
const Verre: React.FC<{p: V3; s: V3; c?: string; o?: number; rot?: V3}> = ({p, s, c = "#cfeaff", o = 0.28, rot}) =>
	<mesh position={p} rotation={rot}><boxGeometry args={s} /><meshStandardMaterial color={c} transparent opacity={o} roughness={0.1} depthWrite={false} /></mesh>;
const Lum: React.FC<{p: V3; s: V3; c?: string; rot?: V3}> = ({p, s, c = "#fffbe6", rot}) => <mesh position={p} rotation={rot}><boxGeometry args={s} /><meshBasicMaterial color={c} /></mesh>;
const Disque: React.FC<{p: V3; r: number; c: string; rot?: V3; s?: V3; e?: number}> = ({p, r, c, rot, s, e = 0}) =>
	<mesh position={p} rotation={rot} scale={s} material={mat(c, 0.9, e)} receiveShadow><circleGeometry args={[r, 24]} /></mesh>;

// ---------------------------------------------------------------- éclairage et enveloppe d'une pièce
/** Fond, lumière principale à ombres (venue du devant, en hauteur) et lampes sans ombre. Coordonnées locales (le groupe parent porte l'origine). */
const Eclairage: React.FC<{fond: string; l: number; p: number; h: number; soleil?: string; force?: number; hemi?: [string, string, number]; lampes?: V3[]; chaud?: string; pf?: number}> =
	({fond, l, p, h, soleil = "#fff2dc", force = 2.0, hemi = ["#fff4e6", "#d8c9b0", 1.0], lampes = [], chaud = "#fff0d0", pf = 70}) => {
	const {scene} = useThree();
	scene.background = new THREE.Color(fond); scene.fog = null;
	const d = React.useMemo(() => {
		const s = new THREE.DirectionalLight(soleil, force);
		s.position.set(-l * 0.12, h * 3.2, p * 0.9); s.target.position.set(0, 0, -p * 0.1);
		s.castShadow = true; s.shadow.mapSize.set(4096, 4096);
		const c = s.shadow.camera as THREE.OrthographicCamera, R2 = Math.max(l, p) * 0.85;
		c.left = -R2; c.right = R2; c.top = R2; c.bottom = -R2; c.near = 1; c.far = R2 * 4;
		s.shadow.bias = -0.0004; s.shadow.normalBias = 0.04; s.shadow.radius = 3;
		return s;
	}, [l, p, h, soleil, force]);
	return (<><primitive object={d} /><primitive object={d.target} /><hemisphereLight args={[hemi[0], hemi[1], hemi[2]]} />
		{lampes.map((q, i) => <pointLight key={i} position={q} color={chaud} intensity={pf} distance={Math.max(l, p) * 0.9} decay={1.4} />)}</>);
};
/** Murs du fond, gauche et droit (soubassement `bas` sur `hb`, liseré, plinthe) et plafond. Pas de mur côté +z. */
const Coque: React.FC<{l: number; p: number; h: number; fond: string; bas: string; hb?: number; lis?: string; plafond?: string; lat?: string; lbas?: string; sansPlafond?: boolean; sansFond?: boolean}> =
	({l, p, h, fond, bas, hb = 2.4, lis = "#ffffff", plafond = "#f4f1ea", lat, lbas, sansPlafond, sansFond}) => (<>
	{!sansFond && <><B p={[0, h / 2, -p / 2 - 0.15]} s={[l + 0.6, h, 0.3]} c={fond} r={0.95} />
	<B p={[0, hb / 2, -p / 2 + 0.04]} s={[l, hb, 0.1]} c={bas} r={0.7} /><B p={[0, hb, -p / 2 + 0.06]} s={[l, 0.16, 0.14]} c={lis} /><B p={[0, 0.2, -p / 2 + 0.1]} s={[l, 0.4, 0.14]} c={plusFonce(bas, 0.7)} /></>}
	{[-1, 1].map((k) => (<group key={k}>
		<B p={[k * (l / 2 + 0.15), h / 2, 0]} s={[0.3, h, p]} c={lat ?? fond} r={0.95} />
		<B p={[k * (l / 2 - 0.04), hb / 2, 0]} s={[0.1, hb, p]} c={lbas ?? bas} r={0.7} /><B p={[k * (l / 2 - 0.06), hb, 0]} s={[0.14, 0.16, p]} c={lis} /><B p={[k * (l / 2 - 0.1), 0.2, 0]} s={[0.14, 0.4, p]} c={plusFonce(lbas ?? bas, 0.7)} />
	</group>))}
	{!sansPlafond && <mesh position={[0, h, 0]} rotation={[PI / 2, 0, 0]} material={mat(plafond, 1)}><planeGeometry args={[l, p]} /></mesh>}
</>);
const SolPlan: React.FC<{l: number; p: number; tex: THREE.Texture; cle: string}> = ({l, p, tex, cle}) =>
	<mesh position={[0, 0, 0]} rotation={[-PI / 2, 0, 0]} material={matT(cle, tex, 0.65)} receiveShadow><planeGeometry args={[l, p]} /></mesh>;
const damier = (a: string, b: string, l: number, p: number, carre = 2) => toile(`damier-${a}-${b}`, 256, 256, (g) => {
	for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 128, j * 128, 128, 128);}
	for (let i = 0; i < 900; i++) {g.fillStyle = rnd(i, 4) > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)"; g.fillRect(rnd(i, 1) * 256, rnd(i, 2) * 256, 3, 3);}
	g.strokeStyle = "rgba(0,0,0,0.12)"; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
}, [l / (carre * 2), p / (carre * 2)]);

// ---------------------------------------------------------------- éléments communs
const vueExt = (cle = "jour") => toile(`vue-ext-${cle}`, 256, 256, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "#4f9df2"); d.addColorStop(0.55, "#a5d4ff"); d.addColorStop(1, "#e4f4ff");
	g.fillStyle = d; g.fillRect(0, 0, 256, 256);
	g.fillStyle = "#ffffff"; for (const [x, y, r] of [[50, 50, 22], [80, 44, 28], [190, 80, 18], [215, 74, 22]]) {g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.7, 0, 0, 7); g.fill();}
	g.fillStyle = "#6cc56a"; g.beginPath(); g.ellipse(70, 190, 140, 50, 0, 0, 7); g.fill(); g.fillStyle = "#59b85c"; g.beginPath(); g.ellipse(220, 200, 120, 46, 0, 0, 7); g.fill();
	for (let i = 0; i < 7; i++) {const x = 20 + i * 38, y = 170 + rnd(i, 3) * 22; g.fillStyle = "#7a4a2a"; g.fillRect(x - 3, y, 6, 30); g.fillStyle = ["#3f9f3a", "#2f8f36", "#4db045"][i % 3]; g.beginPath(); g.arc(x, y - 4, 20 + rnd(i, 5) * 8, 0, 7); g.fill();}
	g.fillStyle = "#e8d9c0"; g.fillRect(150, 150, 54, 40); g.fillStyle = "#c8553d"; g.beginPath(); g.moveTo(144, 150); g.lineTo(177, 122); g.lineTo(210, 150); g.fill();
	g.fillStyle = "#4fb646"; g.fillRect(0, 214, 256, 42);
});
/** Fenêtre à trois vasistas avec vue, cadre et appui. Face vers +z du groupe. */
const Fen: React.FC<{p: V3; l: number; h: number; rot?: V3; cadre?: string; vue?: THREE.Texture; stores?: boolean}> = ({p, l, h, rot, cadre = "#fbf7ee", vue, stores}) => (<group position={p} rotation={rot}>
	<B p={[0, 0, 0]} s={[l + 0.5, h + 0.5, 0.2]} c={cadre} ombre={false} />
	<mesh position={[0, 0, 0.11]}><planeGeometry args={[l, h]} /><meshStandardMaterial map={vue ?? vueExt()} emissiveMap={vue ?? vueExt()} emissive="#ffffff" emissiveIntensity={0.85} roughness={1} /></mesh>
	{[-l / 6, l / 6].map((x) => <B key={x} p={[x, 0, 0.16]} s={[0.14, h, 0.08]} c={cadre} ombre={false} />)}<B p={[0, h * 0.18, 0.16]} s={[l, 0.14, 0.08]} c={cadre} ombre={false} />
	<B p={[0, -h / 2 - 0.3, 0.4]} s={[l + 0.9, 0.2, 0.9]} c="#f1ead8" />
	{stores && Array.from({length: 9}, (_, i) => <B key={i} p={[0, h / 2 - 0.3 - i * (h * 0.1), 0.3]} s={[l - 0.2, 0.13, 0.06]} c="#f4f1ea" r={0.5} ombre={false} />)}
</group>);
const Radiateur: React.FC<{p: V3; l: number; rot?: V3}> = ({p, l, rot}) => (<group position={p} rotation={rot}>
	<B p={[0, 0.9, 0]} s={[l, 1.5, 0.3]} c="#f4f1ea" r={0.5} />
	{Array.from({length: Math.round(l / 0.5)}, (_, i) => <B key={i} p={[-l / 2 + 0.3 + i * 0.5, 0.9, 0.17]} s={[0.05, 1.4, 0.04]} c="#d9d4c6" ombre={false} />)}
</group>);
const Horloge: React.FC<{p: V3; r?: number; rot?: V3; h?: number; m?: number}> = ({p, r = 1.1, rot, h = 12, m = 10}) => (<group position={p} rotation={rot}>
	<C p={[0, 0, 0]} r={r + 0.13} h={0.18} c="#2a2a33" n={32} rot={[PI / 2, 0, 0]} /><C p={[0, 0, 0.07]} r={r} h={0.12} c="#fbf8ee" n={32} rot={[PI / 2, 0, 0]} />
	{Array.from({length: 12}, (_, i) => {const a = i * PI / 6; return <B key={i} p={[Math.sin(a) * r * 0.84, Math.cos(a) * r * 0.84, 0.14]} s={[0.07, r * (i % 3 ? 0.1 : 0.18), 0.03]} c="#1c1b22" rot={[0, 0, -a]} ombre={false} />;})}
	<group rotation={[0, 0, -(h % 12 + m / 60) * PI / 6]}><B p={[0, r * 0.26, 0.17]} s={[0.1, r * 0.56, 0.03]} c="#1c1b22" ombre={false} /></group>
	<group rotation={[0, 0, -m * PI / 30]}><B p={[0, r * 0.38, 0.2]} s={[0.06, r * 0.8, 0.03]} c="#e8343a" ombre={false} /></group>
</group>);
const Neons: React.FC<{y: number; xs: number[]; zs: number[]; c?: string}> = ({y, xs, zs, c}) => (<>{zs.flatMap((z) => xs.map((x) =>
	<group key={`${x}${z}`} position={[x, y, z]}><B p={[0, 0.05, 0]} s={[4.6, 0.12, 0.9]} c="#e8e8ee" ombre={false} /><Lum p={[0, -0.04, 0]} s={[4.3, 0.06, 0.6]} c={c} /></group>))}</>);
/** Affiche collée : texte sur fond. */
const Aff: React.FC<{p: V3; l: number; h: number; t: string[]; f: string; e?: string; rot?: V3; cadre?: boolean; k?: string; emis?: number; px?: [number, number]}> = ({p, l, h, t, f, e = "#1c1b22", rot, cadre = true, k, emis, px}) =>
	<Plaque pos={p} rot={rot} l={l} h={h} tex={affiche(t, f, e, px?.[0] ?? Math.round(l * 100), px?.[1] ?? Math.round(h * 100), cadre)} cle={k ?? t.join("")} ep={0.05} emis={emis} />;
const ardoise = (cle: string, fond: string, lignes: [string, number, number, number][], l = 1400, h = 600, craie = "#f6f6ee") => toile(cle, l, h, (g) => {
	g.fillStyle = fond; g.fillRect(0, 0, l, h);
	for (let i = 0; i < 90; i++) {g.fillStyle = `rgba(255,255,255,${0.02 + rnd(i, 9) * 0.05})`; g.fillRect(rnd(i, 1) * l, rnd(i, 2) * h, 60 + rnd(i, 3) * 200, 10 + rnd(i, 4) * 30);}
	g.fillStyle = craie; g.textAlign = "left"; g.textBaseline = "middle";
	for (const [t, x, y, sz] of lignes) {g.font = `700 ${sz}px ${ECRIT}`; g.fillText(t, x, y);}
});
/** Mur de fond d'un tableau : cadre, tableau, rigole à craies. */
const Tableau: React.FC<{p: V3; l?: number; h?: number; tex: THREE.Texture; cadre?: string}> = ({p, l = 8, h = 3.4, tex, cadre = "#b9783e"}) => (<group position={p}>
	<B p={[0, 0, 0]} s={[l + 0.5, h + 0.5, 0.18]} c={cadre} />
	<mesh position={[0, 0, 0.1]}><planeGeometry args={[l, h]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
	<B p={[0, -h / 2 - 0.2, 0.28]} s={[l, 0.14, 0.5]} c={cadre} />
	{[[-2.4, "#f6f6ee"], [-1.8, "#ffd23a"], [-1.3, "#ff8ab0"]].map(([x, c]) => <C key={x as number} p={[x as number, -h / 2 - 0.08, 0.34]} r={0.05} h={0.4} c={c as string} n={6} rot={[0, 0, PI / 2]} />)}
	<B p={[2.2, -h / 2 - 0.08, 0.34]} s={[0.7, 0.2, 0.3]} c="#e8b84a" />
</group>);
/** Guirlande de fanions ou d'ampoules entre deux points, avec affaissement. */
const Guirlande: React.FC<{a: V3; b: V3; sag?: number; n?: number; couleurs?: string[]; type?: "fanions" | "ampoules"; r?: number; fil?: string; t?: number}> = ({a, b, sag = 1.5, n = 14, couleurs = ["#e8343a", "#ffd23a", "#3f8fe0", "#2fb7a6"], type = "fanions", r = 0.22, fil = "#2a2a33", t = 0}) => {
	const pt = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
	const tube = React.useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 13}, (_, i) => new THREE.Vector3(...pt(i / 12)))), 24, 0.035, 4), [a.join(), b.join(), sag]);
	return (<group>
		<mesh geometry={tube} material={mat(fil, 0.8)} />
		{Array.from({length: n}, (_, i) => {const q = pt((i + 0.5) / n); return type === "ampoules"
			? <mesh key={i} position={[q[0], q[1] - r, q[2]]}><sphereGeometry args={[r, 10, 8]} /><meshBasicMaterial color={couleurs[(i + Math.floor(t * 3)) % couleurs.length]} /></mesh>
			: <mesh key={i} position={[q[0], q[1] - 0.4, q[2]]} rotation={[PI, 0, 0]} material={mat(couleurs[i % couleurs.length], 0.8)}><coneGeometry args={[0.34, 0.8, 3]} /></mesh>;})}
	</group>);
};
const Plante: React.FC<{p: V3; s?: number; pot?: string}> = ({p, s = 1, pot = "#d9735a"}) => (<group position={p} scale={s}>
	<C p={[0, 0.7, 0]} r={0.75} rb={0.55} h={1.4} c={pot} n={14} />
	{[[0, 2.3, 0, 1.0], [0.55, 1.9, 0.2, 0.7], [-0.5, 2.0, -0.1, 0.75], [0.1, 2.9, -0.2, 0.7]].map(([x, y, z, r2], i) => <S key={i} p={[x, y, z]} r={r2} c={i % 2 ? "#3fa83a" : "#4fb845"} s={[1.1, 0.9, 1.1]} />)}
</group>);
/** Éclats : gravats, plâtre, morceaux de carrelage autour de (cx, cz). */
const Gravats: React.FC<{p: V3; n: number; r: number; t?: [number, number]; cs?: string[]; k?: number}> = ({p, n, r, t = [0.15, 0.55], cs = ["#d9d4c6", "#bfb8a8", "#f1ece0", "#a39d8e", "#8a8478"], k = 1}) => (<group position={p}>
	{Array.from({length: n}, (_, i) => {const a = rnd(i, k) * PI * 2, d = Math.sqrt(rnd(i, k + 1)) * r, s = t[0] + rnd(i, k + 2) * (t[1] - t[0]);
		return <B key={i} p={[Math.cos(a) * d, s * 0.4, Math.sin(a) * d]} s={[s * (0.8 + rnd(i, 5)), s * (0.5 + rnd(i, 6) * 0.6), s * (0.7 + rnd(i, 7))]} c={cs[i % cs.length]} rot={[rnd(i, 8) * 1.2, rnd(i, 9) * 3, rnd(i, 10) * 1.2]} r={1} />;})}
</group>);
/** Contour déchiqueté autour de (cx, cz). */
const contour = (cx: number, cz: number, r: number, n = 12, k = 1): [number, number][] => Array.from({length: n}, (_, i) => {const a = i / n * PI * 2, d = r * (0.72 + rnd(i, k) * 0.55); return [cx + Math.cos(a) * d, cz + Math.sin(a) * d] as [number, number];});
const parois = (pts: [number, number][], y0: number, y1: number) => {
	const pos: number[] = [];
	pts.forEach((q, i) => {const w = pts[(i + 1) % pts.length]; pos.push(q[0], y0, q[1], w[0], y0, w[1], w[0], y1, w[1], q[0], y0, q[1], w[0], y1, w[1], q[0], y1, q[1]);});
	const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
};
/** Sol (y = 0, face en haut) ou plafond (face en bas) percé d'un trou déchiqueté. Le dessus du sol / dessous du plafond est lisse ; la paroi du trou est visible. */
const Percee: React.FC<{l: number; p: number; y: number; plafond?: boolean; trou?: [number, number][]; tex?: THREE.Texture; cle: string; c?: string; epaisseur?: number}> = ({l, p, y, plafond, trou, tex, cle, c = "#f4f1ea", epaisseur = 0.9}) => {
	const geo = React.useMemo(() => {
		const sh = new THREE.Shape([new THREE.Vector2(-l / 2, -p / 2), new THREE.Vector2(l / 2, -p / 2), new THREE.Vector2(l / 2, p / 2), new THREE.Vector2(-l / 2, p / 2)]);
		const q: [number, number][] = trou ?? [];
		if (q.length) sh.holes.push(new THREE.Path(q.map(([x, z]) => new THREE.Vector2(x, plafond ? z : -z))));
		return new THREE.ShapeGeometry(sh);
	}, [l, p, plafond, trou?.join()]);
	const paroi = React.useMemo(() => trou ? (plafond ? parois(trou, y, y + epaisseur) : parois(trou, y - epaisseur, y)) : null, [trou?.join(), y, plafond]);
	const fond = React.useMemo(() => {if (!trou) return null; const s = new THREE.Shape(trou.map(([x, z]) => new THREE.Vector2(x, z))); const g = new THREE.ShapeGeometry(s); return g;}, [trou?.join()]);
	return (<>
		<mesh position={[0, y, 0]} rotation={[plafond ? PI / 2 : -PI / 2, 0, 0]} geometry={geo} material={tex ? matT(cle, tex, 0.65) : mat(c, 1)} receiveShadow />
		{paroi && <mesh geometry={paroi} material={new THREE.MeshStandardMaterial({color: "#cfc8b6", roughness: 1, side: THREE.DoubleSide})} receiveShadow />}
		{fond && <mesh position={[0, plafond ? y + epaisseur : y - epaisseur, 0]} rotation={[PI / 2, 0, 0]} geometry={fond} material={new THREE.MeshBasicMaterial({color: "#5a4e66", side: THREE.DoubleSide})} />}
	</>);
};

// ================================================================ 1. LA CANTINE
export const CANTINE_X = 2000;
const FOOD = ["#ffe27a", "#58b84a", "#ff6a3a", "#f6f1e0", "#ff9a2a", "#e8c9a0", "#c8553d"];
const Plateau: React.FC<{p: V3; i: number; rot?: number}> = ({p, i, rot = 0}) => (<group position={p} rotation={[0, rot, 0]}>
	<R p={[0, 0.03, 0]} s={[0.8, 0.06, 0.55]} c={["#e8553a", "#3f8fe0", "#2fb7a6", "#ffb62a"][i % 4]} a={0.02} />
	<C p={[-0.2, 0.08, 0]} r={0.2} h={0.05} c="#ffffff" n={14} /><S p={[-0.2, 0.13, 0]} r={0.14} c={FOOD[i % 7]} s={[1, 0.5, 1]} />
	<C p={[0.2, 0.15, -0.14]} r={0.065} h={0.18} c="#bfe6ff" n={8} rug={0.2} /><R p={[0.22, 0.1, 0.13]} s={[0.22, 0.1, 0.14]} c="#d89a4a" a={0.04} />
	<B p={[0.0, 0.065, 0.22]} s={[0.4, 0.012, 0.03]} c="#c9ccd6" ombre={false} />
</group>);
const TableC0: React.FC<{p: V3; i: number}> = ({p, i}) => (<group position={p}>
	<B p={[0, 1.29, 0]} s={[6.2, 0.1, 1.8]} c="#2f6fb8" /><R p={[0, 1.36, 0]} s={[6.0, 0.1, 1.62]} c="#efe0bd" a={0.03} />
	{[-2.5, 2.5].map((x) => <group key={x}><B p={[x, 0.65, 0]} s={[0.14, 1.3, 1.3]} c="#8a8f9a" r={0.5} /><B p={[x, 0.08, 0]} s={[0.2, 0.16, 1.7]} c="#6a6f7a" /></group>)}
	{[-1, 1].map((k) => (<group key={k} position={[0, 0, k * 1.38]}>
		<R p={[0, 0.85, 0]} s={[6.0, 0.12, 0.7]} c={["#e86a3a", "#2fb7a6", "#ffcc33"][i % 3]} a={0.04} />
		{[-2.5, 2.5].map((x) => <B key={x} p={[x, 0.42, 0]} s={[0.12, 0.84, 0.5]} c="#8a8f9a" r={0.5} />)}
		{[-1, 1].map((j) => (i * 4 + (k + 1) * 2 + j + 5) % 7 !== 0 ? <Plateau key={j} p={[j * 1.7 + Math.sin(i + j) * 0.3, 1.41 - 1.38 * 0 , -k * 0.95]} i={i + j + k} rot={k === 1 ? PI : 0} /> : null)}
	</group>))}
	{i % 3 === 0 && <group position={[0.4, 1.41, 0]}><C p={[0, 0.3, 0]} r={0.22} h={0.6} c="#4aa3e8" n={12} rug={0.3} /><C p={[0, 0.64, 0]} r={0.1} h={0.1} c="#fff" n={8} /></group>}
	{i % 4 === 1 && <group position={[-0.9, 1.41, 0.1]}><R p={[0, 0.06, 0]} s={[0.5, 0.12, 0.4]} c="#d89a4a" a={0.05} /><R p={[0.2, 0.14, 0]} s={[0.5, 0.12, 0.3]} c="#c9863a" a={0.05} /></group>}
</group>);
const Pile: React.FC<{p: V3; n?: number; c?: string}> = ({p, n = 14, c = "#ff8a1f"}) => (<group position={p}>
	{Array.from({length: n}, (_, i) => <R key={i} p={[0, 0.04 + i * 0.065, 0]} s={[0.8, 0.06, 0.55]} c={i % 5 === 4 ? plusFonce(c, 0.8) : c} a={0.02} />)}
</group>);
const Bac: React.FC<{p: V3; l?: number; c: string; i: number}> = ({p, l = 3.2, c, i}) => (<group position={p}>
	<R p={[0, 0, 0]} s={[l, 0.28, 1.9]} c="#a4adb8" a={0.06} r={0.35} />
	<R p={[0, 0.11, 0]} s={[l - 0.3, 0.2, 1.6]} c={c} a={0.06} r={0.9} />
	{Array.from({length: 7}, (_, j) => <S key={j} p={[-l / 2 + 0.5 + j * (l - 1) / 6, 0.28 + (j % 2) * 0.04, (rnd(j, i) - 0.5) * 0.9]} r={0.26 + rnd(j, i + 3) * 0.1} c={j % 2 ? plusClair(c, 1.1) : plusFonce(c, 0.92)} s={[1, 0.6, 1]} />)}
	<B p={[l * 0.28, 0.5, 0.2]} s={[0.12, 0.12, 1.2]} c="#c9ccd6" rot={[0.3, 0, 0.4]} /><R p={[l * 0.28 + 0.2, 0.4, 0.8]} s={[0.4, 0.06, 0.5]} c="#c9ccd6" rot={[0, 0.3, 0.4]} />
</group>);
export const Cantine: React.FC<{tache?: boolean}> = ({tache}) => {
	const l = 64, p = 40, h = 7, rangees = [-6, 0.5, 7, 13.5], xs = [-24, -16, -8, 0, 8, 16, 24];
	const bacs = ["#ffe27a", "#58b84a", "#e8553a", "#f6f1e0", "#ff9a2a", "#d9a878", "#9a3a2a", "#ffcf4a", "#7cc65a"];
	return (<group position={[CANTINE_X, 0, 0]}>
		<Eclairage fond="#cfd6e4" l={l} p={p} h={h} lampes={[[-22, 4.6, -10], [0, 4.6, -10], [22, 4.6, -10], [-22, 4.6, 4], [0, 4.6, 4], [22, 4.6, 4], [-22, 4.6, 14], [0, 4.6, 14], [22, 4.6, 14]]} pf={28} />
		<Coque l={l} p={p} h={h} fond="#f7e2a4" bas="#3f8fe0" hb={2.4} lis="#ffd23a" lat="#f9e9b8" plafond="#e4dfd0" />
		<SolPlan l={l} p={p} tex={damier("#f4ecd8", "#7fb4c8", l, p)} cle="sol-cantine" />
		<Neons y={h - 0.12} xs={[-24, -12, 0, 12, 24]} zs={[-12, -2, 8, 17]} />
		{/* conduits, gaines et bandes de plafond */}
		<C p={[0, h - 0.7, -18]} r={0.55} h={l} c="#c9ced6" n={14} rot={[0, 0, PI / 2]} /><C p={[0, h - 0.5, 18.5]} r={0.35} h={l} c="#d9dce6" n={12} rot={[0, 0, PI / 2]} />
		{[-28, -14, 0, 14, 28].map((x) => <B key={x} p={[x, h - 0.4, -18]} s={[0.3, 0.9, 0.5]} c="#8a8f9a" />)}
		{/* fenêtres sur le mur de gauche, radiateurs dessous */}
		{[-16, -8, 0, 8, 16].map((z) => (<group key={z}>
			<Fen p={[-l / 2 + 0.12, 4.4, z]} rot={[0, PI / 2, 0]} l={6.4} h={3.9} />
			<Radiateur p={[-l / 2 + 0.3, 0, z]} l={5} rot={[0, PI / 2, 0]} />
			<Plante p={[-l / 2 + 1.0, 2.3 + 0.05, z + 2.4]} s={0.35} pot="#e8553a" />
		</group>))}
		{/* la rampe de self : bacs, rail à plateaux, vitre pare-haleine, lampes chauffantes */}
		<group position={[-6, 0, -16]} scale={0.82}>
			<R p={[0, 0.85, 0]} s={[44, 1.7, 2.5]} c="#c9ced6" a={0.05} r={0.4} /><B p={[0, 1.3, 1.27]} s={[44, 1.0, 0.06]} c="#3f8fe0" /><B p={[0, 0.3, 1.27]} s={[44, 0.6, 0.06]} c="#2f6fb8" />
			<B p={[0, 1.74, 0]} s={[44.4, 0.08, 2.9]} c="#e8ecf2" r={0.3} />
			{bacs.map((c, i) => <Bac key={i} p={[-17.6 + i * 4.4, 1.9, 0]} c={c} i={i} l={3.9} />)}
			<C p={[0, 1.55, 1.9]} r={0.06} h={44} c="#c9ccd6" n={8} rot={[0, 0, PI / 2]} rug={0.3} />
			{Array.from({length: 12}, (_, i) => <C key={i} p={[-20 + i * 3.8, 1.0, 1.9]} r={0.05} h={1.0} c="#c9ccd6" n={6} />)}
			{Array.from({length: 12}, (_, i) => <C key={i} p={[-21 + i * 4, 2.9, -1.0]} r={0.07} h={2.2} c="#8a8f9a" n={6} />)}
			<Verre p={[0, 3.0, 0.2]} s={[44, 0.9, 0.05]} rot={[0.5, 0, 0]} o={0.22} />
			<R p={[0, 3.6, -0.3]} s={[44, 0.16, 0.7]} c="#8a8f9a" a={0.05} /><Lum p={[0, 3.5, -0.1]} s={[43, 0.05, 0.3]} c="#ffb060" />
		</group>
		{/* derrière : étagères de cuisine, marmites, menu, enseigne */}
		<group position={[-14, 0, -19.1]}>
			{[0, 1, 2].map((e) => <B key={e} p={[0, 1.6 + e * 1.5, 0]} s={[16, 0.1, 1.5]} c="#c9ced6" r={0.4} />)}{[-8, 0, 8].map((x) => <B key={x} p={[x, 2.9, 0]} s={[0.12, 5.8, 1.3]} c="#8a8f9a" />)}
			{[-6.5, -3.4, -0.3, 3.0, 6.3].map((x, i) => <group key={x}><C p={[x, 0.55 + 1.6, 0]} r={0.7 + (i % 2) * 0.2} h={1.1} c="#b9bdc8" n={16} rug={0.35} /><C p={[x, 1.2 + 1.6, 0]} r={0.74 + (i % 2) * 0.2} h={0.1} c="#9aa3ae" n={16} /></group>)}
			{[-6, -2, 2, 6].map((x) => <Pile key={x} p={[x, 3.1, 0]} n={9} c="#f4f1ea" />)}
			{Array.from({length: 8}, (_, i) => <C key={i} p={[-7 + i * 2, 4.6 + 0.4, 0]} r={0.4} h={0.7} c={["#e8343a", "#ffd23a", "#3f8fe0"][i % 3]} n={10} />)}
		</group>
		<Aff p={[-30, 5.0, -p / 2 + 0.14]} l={9} h={3.4} t={["MENU DU JOUR", "Carottes râpées", "Hachis parmentier", "Haricots verts", "Compote de pommes"]} f="#fbf7ee" k="menu-cantine" px={[900, 340]} />
		<Aff p={[2, 5.6, -p / 2 + 0.14]} l={10} h={1.9} t={["SELF · BON APPÉTIT !"]} f="#3f8fe0" e="#ffffff" cadre={false} k="self" px={[1000, 190]} />
		<Horloge p={[16, 5.5, -p / 2 + 0.1]} r={1.2} h={12} m={22} />
		<Aff p={[24, 4.4, -p / 2 + 0.14]} l={4.2} h={3.4} t={["TRIONS", "NOS DÉCHETS"]} f="#58b84a" e="#ffffff" k="trions" px={[420, 340]} />
		{/* piles de plateaux sur desserte, couverts, pain, desserts */}
		<group position={[-29.2, 0, -11.6]}>
			<R p={[0, 1.4, 0]} s={[3.6, 0.12, 1.6]} c="#c9ced6" a={0.04} r={0.4} />{[-1.6, 1.6].flatMap((x) => [-0.6, 0.6].map((z) => <C key={`${x}${z}`} p={[x, 0.7, z]} r={0.06} h={1.4} c="#8a8f9a" n={6} />))}
			<B p={[0, 0.4, 0]} s={[3.5, 0.08, 1.5]} c="#c9ced6" r={0.4} />
			<Pile p={[-1.1, 1.46, 0]} n={18} /><Pile p={[0, 1.46, 0]} n={12} c="#3f8fe0" /><Pile p={[1.1, 1.46, 0]} n={16} c="#ff8a1f" />
			{[0.2, 1.0].map((x, i) => <Pile key={i} p={[-1.0 + x * 2, 0.46, 0]} n={10} c="#e8343a" />)}
		</group>
		<group position={[22, 0, -17.4]} scale={0.75}>
			<B p={[0, 2.8, -0.9]} s={[5.4, 5.4, 0.2]} c="#f4f6fa" r={0.3} />{[-2.6, 2.6].map((x) => <B key={x} p={[x, 2.8, 0]} s={[0.2, 5.4, 2.0]} c="#f4f6fa" r={0.3} />)}<B p={[0, 5.5, 0]} s={[5.4, 0.2, 2.0]} c="#f4f6fa" r={0.3} /><B p={[0, 0.15, 0]} s={[5.4, 0.3, 2.0]} c="#3f8fe0" />
			<Verre p={[0, 2.8, 1.02]} s={[5.0, 5.0, 0.05]} c="#bfe6ff" o={0.18} /><Lum p={[0, 5.3, 0.4]} s={[4.6, 0.1, 0.5]} c="#fbffff" />
			{[0, 1, 2, 3].map((e) => <group key={e}><B p={[0, 1.0 + e * 1.1, 0.2]} s={[4.7, 0.06, 1.4]} c="#c9ced6" ombre={false} />
				{Array.from({length: 8}, (_, i) => <R key={i} p={[-2.0 + i * 0.58, 1.3 + e * 1.1, 0.3 + (i % 2) * 0.2]} s={[0.46, 0.4, 0.4]} c={["#ffffff", "#ff8ab0", "#ffd23a", "#7cc65a", "#b06cff", "#ff8a1f", "#4aa3e8", "#e8343a"][(i + e) % 8]} a={0.08} />)}</group>)}
			<Aff p={[0, 5.62, 1.05]} l={4.2} h={0.5} t={["DESSERTS"]} f="#e8343a" e="#ffffff" cadre={false} k="desserts" px={[600, 100]} />
		</group>
		{/* distributeur d'eau */}
		<group position={[29, 0, -18.2]} scale={0.75}>
			<R p={[0, 1.1, 0]} s={[1.5, 2.2, 1.3]} c="#f4f6fa" a={0.1} r={0.4} /><R p={[0, 0.3, 0.68]} s={[1.3, 0.6, 0.06]} c="#2a2a33" a={0.02} />
			<C p={[0, 3.0, 0]} r={0.55} rb={0.5} h={1.6} c="#7fc8ff" n={18} rug={0.15} /><C p={[0, 2.35, 0]} r={0.35} rb={0.55} h={0.4} c="#7fc8ff" n={18} rug={0.15} />
			<B p={[-0.3, 1.5, 0.68]} s={[0.35, 0.3, 0.2]} c="#3f8fe0" /><B p={[0.3, 1.5, 0.68]} s={[0.35, 0.3, 0.2]} c="#e8343a" /><B p={[0, 1.0, 0.7]} s={[1.0, 0.1, 0.3]} c="#9aa3ae" />
			{[0, 1, 2].map((i) => <C key={i} p={[0.9 + i * 0.01, 0.2 + i * 0.12, 0.95]} r={0.18} rb={0.13} h={0.3} c="#ffffff" n={10} />)}
		</group>
		{/* tables, bancs, plateaux */}
		{rangees.flatMap((z, ri) => xs.map((x, ci) => <TableC key={`${ri}-${ci}`} p={[x, 0, z]} i={ri * 7 + ci} />))}
		{/* mur de droite : portes, poubelles de tri, affiches, horloge, desserte à plateaux sales */}
		<group position={[l / 2 - 0.12, 0, 0]} rotation={[0, -PI / 2, 0]}>
			{[-1, 1].map((k) => <group key={k} position={[k * 1.0 + 14, 0, 0]}>
				<B p={[0, 2.1, 0.0]} s={[2.4, 4.4, 0.2]} c="#fbf7ee" ombre={false} /><R p={[0, 2.0, 0.1]} s={[1.9, 4.0, 0.14]} c="#3f8fe0" a={0.04} r={0.6} />
				<B p={[0, 2.9, 0.19]} s={[1.0, 1.2, 0.03]} c="#bfe2f7" r={0.2} ombre={false} /><B p={[0.7, 1.9, 0.22]} s={[0.08, 0.5, 0.1]} c="#c9ccd6" /></group>)}
			<Aff p={[14, 4.9, 0.1]} l={4.2} h={0.9} t={["SORTIE"]} f="#2f9a4a" e="#ffffff" cadre={false} k="sortie" emis={0.7} px={[500, 110]} />
			<Aff p={[-9, 3.8, 0.1]} l={4.6} h={3.4} t={["ON NE COURT", "PAS !"]} f="#ffd23a" k="courir" px={[460, 340]} />
			<Aff p={[9.5, 3.6, 0.1]} l={4.4} h={3.4} t={["BIEN MANGER", "5 FRUITS ET", "LÉGUMES / JOUR"]} f="#ffffff" e="#2f9a4a" k="manger" px={[440, 340]} />
			<Horloge p={[-18, 5.3, 0.1]} r={1.1} h={12} m={22} />
			{[["#f2c230", "PAPIER"], ["#3fa84a", "VERRE"], ["#6a707c", "DÉCHETS"]].map(([c, t], i) => <group key={t} position={[-6 + 0 - i * 1.9 + 9, 0, 0.9]} scale={0.75}>
				<R p={[0, 1.2, 0]} s={[1.7, 2.4, 1.5]} c={c} a={0.1} /><R p={[0, 2.5, 0]} s={[1.8, 0.2, 1.6]} c={plusFonce(c, 0.7)} a={0.06} />
				<B p={[0, 2.1, 0.8]} s={[0.7, 0.25, 0.15]} c="#1c1b22" /><Aff p={[0, 1.4, 0.77]} l={1.3} h={0.9} t={[t]} f="#fbf7ee" cadre={false} k={`tri-${t}`} px={[300, 200]} />
			</group>)}
			<group position={[-13, 0, 1.0]} scale={0.8}>
				{[0.6, 1.9, 3.2].map((y) => <B key={y} p={[0, y, 0]} s={[3.4, 0.08, 1.4]} c="#c9ced6" r={0.4} />)}{[-1.6, 1.6].flatMap((x) => [-0.6, 0.6].map((z) => <C key={`${x}${z}`} p={[x, 1.7, z]} r={0.05} h={3.4} c="#8a8f9a" n={6} />))}
				{[0.6, 1.9, 3.2].map((y, i) => <group key={y}><Plateau p={[-0.9, y + 0.04, 0]} i={i + 5} /><Plateau p={[0.9, y + 0.04, 0.1]} i={i + 2} /></group>)}
			</group>
		</group>
		{/* plantes et décors de fond */}
		<Plante p={[30, 0, 18]} s={1.1} pot="#3f8fe0" /><Plante p={[-30, 0, 18.5]} s={1.0} pot="#e8553a" />
		{/* la tache de compote au plafond */}
		{tache && <group position={[5, h - 0.03, 2]}>
			<Disque p={[0, 0, 0]} r={4.6} s={[1.35, 1, 1]} rot={[PI / 2, 0, 0.3]} c="#a8681f" />
			<Disque p={[0.2, -0.005, 0.2]} r={3.4} s={[1.2, 1, 1]} rot={[PI / 2, 0, 0.3]} c="#c18a35" />
			<Disque p={[-0.3, -0.01, -0.1]} r={1.9} s={[1.3, 1, 1]} rot={[PI / 2, 0, 0.3]} c="#d4a54a" />
			{Array.from({length: 14}, (_, i) => {const a = i / 14 * PI * 2 + rnd(i, 3), d = 5.4 + rnd(i, 1) * 4.4;
				return <group key={i}><Disque p={[Math.cos(a) * d * 1.3, -0.005, Math.sin(a) * d]} r={0.3 + rnd(i, 2) * 1.1} rot={[PI / 2, 0, 0]} c={i % 3 ? "#c18a35" : "#a8681f"} />
					<Disque p={[Math.cos(a) * d * 0.62 * 1.3, -0.004, Math.sin(a) * d * 0.62]} r={0.25} s={[4.5 + rnd(i, 4) * 2, 1, 1]} rot={[PI / 2, 0, -a]} c="#c18a35" /></group>;})}
			{[[-2, 1.2], [1.5, -2.2], [3, 2.8], [-3.5, -1.5], [0.4, 3.4], [5.2, 0.2], [-5.5, 2]].map(([x, z], i) => <group key={i} position={[x, -0.5 - rnd(i, 6) * 0.45, z]}>
				<C p={[0, 0, 0]} r={0.08} h={0.5 + rnd(i, 6) * 0.5} c="#b87a28" n={8} rug={0.4} /><S p={[0, -0.35 - rnd(i, 6) * 0.25, 0]} r={0.17} c="#b87a28" s={[1, 1.4, 1]} rug={0.3} /></group>)}
			<group position={[1.2, -0.5, -0.8]} rotation={[0.1, 0.8, 0.3]}><C p={[0, -0.5, 0]} r={0.06} h={1.9} c="#c9ccd6" n={6} rug={0.3} /><S p={[0, -1.55, 0]} r={0.32} c="#c9ccd6" s={[1, 0.3, 1.4]} rug={0.3} /></group>
		</group>}
	</group>);
};

// @@LIEUX_SUITE


// ================================================================ 2. LES SALLES DE CLASSE (allemand au-dessus, espagnol en dessous)
export const CLASSE_X = 2100, DESSOUS_X = 2200;
const CL = {l: 48, p: 32, h: 6.5};
const RANGS = [-6, -0.5, 5, 10.5], COLS = [-16, -8, 0, 8, 16];
const TROU_C: [number, number] = [0, 0.9];
const trouPts = contour(TROU_C[0], TROU_C[1], 1.8, 12, 3);
const drapeau = (cle: string, bandes: [string, number][]) => toile(`drap-${cle}`, 300, 200, (g) => {
	let y = 0; const tot = bandes.reduce((a, b) => a + b[1], 0);
	for (const [c, k] of bandes) {g.fillStyle = c; g.fillRect(0, y, 300, k / tot * 200 + 1); y += k / tot * 200;}
	for (let i = 0; i < 6; i++) {g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(i * 50, 0, 25, 200);}
});
const carte = (cle: string, titre: string, mer: string, terre: string, pts: [number, number][], villes: [string, number, number][]) => toile(`carte-${cle}`, 420, 520, (g) => {
	g.fillStyle = "#f6f0dc"; g.fillRect(0, 0, 420, 520); g.fillStyle = mer; g.fillRect(14, 14, 392, 492);
	g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(14 + x * 392, 60 + y * 400) : g.moveTo(14 + x * 392, 60 + y * 400)); g.closePath();
	g.fillStyle = terre; g.fill(); g.lineWidth = 5; g.strokeStyle = "#6a5a3a"; g.stroke();
	for (let i = 0; i < 9; i++) {g.fillStyle = ["#7cc65a", "#e8c25a", "#d9955a"][i % 3] + "88"; g.beginPath(); g.ellipse(80 + rnd(i, 1) * 260, 150 + rnd(i, 2) * 280, 30 + rnd(i, 3) * 40, 24 + rnd(i, 4) * 30, rnd(i, 5) * 3, 0, 7); g.fill();}
	g.font = `900 56px ${ECRIT}`; g.fillStyle = "#1c1b22"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(titre, 210, 46, 380);
	for (const [n, x, y] of villes) {g.fillStyle = "#c8332a"; g.beginPath(); g.arc(14 + x * 392, 60 + y * 400, 9, 0, 7); g.fill(); g.fillStyle = "#1c1b22"; g.font = `800 30px ${ECRIT}`; g.fillText(n, 14 + x * 392 + 6, 60 + y * 400 + 30, 150);}
});
const CARTE_DE = carte("de", "DEUTSCHLAND", "#7fc8ff", "#f1d87a", [[0.42, 0.02], [0.58, 0.05], [0.62, 0.12], [0.74, 0.14], [0.8, 0.28], [0.78, 0.45], [0.84, 0.62], [0.78, 0.78], [0.66, 0.9], [0.55, 0.98], [0.4, 0.94], [0.26, 0.98], [0.18, 0.84], [0.22, 0.66], [0.12, 0.52], [0.18, 0.38], [0.14, 0.28], [0.26, 0.22], [0.34, 0.1]], [["Berlin", 0.72, 0.3], ["Hamburg", 0.46, 0.14], ["München", 0.6, 0.86], ["Köln", 0.18, 0.46]]);
const CARTE_ES = carte("es", "ESPAÑA", "#7fc8ff", "#f4c08a", [[0.1, 0.18], [0.3, 0.1], [0.55, 0.12], [0.8, 0.2], [0.95, 0.3], [0.9, 0.5], [0.82, 0.68], [0.65, 0.84], [0.5, 0.92], [0.3, 0.9], [0.14, 0.78], [0.08, 0.5], [0.04, 0.3]], [["Madrid", 0.48, 0.42], ["Barcelona", 0.86, 0.3], ["Sevilla", 0.3, 0.8], ["Bilbao", 0.42, 0.14]]);
const TabEleve0: React.FC<{p: V3; i: number; c?: string}> = ({p, i, c = "#e4bd7e"}) => (<group position={p}>
	<B p={[0, 1.29, 0]} s={[2.24, 0.08, 1.34]} c="#4a5a78" /><R p={[0, 1.31, 0]} s={[2.2, 0.08, 1.3]} c={c} a={0.02} />
	{[-1, 1].flatMap((x) => [-1, 1].map((z) => <C key={`${x}${z}`} p={[x * 0.98, 0.65, z * 0.5]} r={0.045} h={1.3} c="#8a8f9a" n={6} rug={0.4} />))}
	<B p={[0, 0.95, 0.05]} s={[1.9, 0.28, 1.0]} c="#c9ccd6" r={0.5} /><B p={[0, 0.3, 0.5]} s={[1.9, 0.05, 0.05]} c="#8a8f9a" />
	{rnd(i, 21) > 0.3 && <R p={[-0.5, 1.38, 0.05]} s={[0.62, 0.05, 0.46]} c={["#e8343a", "#3f8fe0", "#2fb7a6", "#ffcc33", "#b06cff"][i % 5]} a={0.02} rot={[0, (rnd(i, 22) - 0.5) * 0.5, 0]} />}
	{rnd(i, 23) > 0.5 && <group position={[0.55, 1.4, -0.2]}><R p={[0, 0.07, 0]} s={[0.7, 0.14, 0.25]} c={["#2fb7a6", "#ff8ab0", "#ffd23a"][i % 3]} a={0.06} /><C p={[-0.2, 0.17, 0.5]} r={0.025} h={0.5} c="#3f6fd0" n={6} rot={[0, 0, PI / 2]} /></group>}
</group>);
const ChaiseE0: React.FC<{p: V3; c: string; rot?: V3}> = ({p, c, rot}) => (<group position={p} rotation={rot}>
	<R p={[0, 0.8, 0]} s={[1.0, 0.1, 1.0]} c={c} a={0.04} r={0.5} /><R p={[0, 1.35, 0.5]} s={[1.0, 0.8, 0.08]} c={c} a={0.04} r={0.5} />
	{[-1, 1].flatMap((x) => [-1, 1].map((z) => <C key={`${x}${z}`} p={[x * 0.42, 0.4, z * 0.42]} r={0.04} h={0.8} c="#8a8f9a" n={6} rug={0.4} />))}
</group>);
const Cartable0: React.FC<{p: V3; c: string; rot?: number; couche?: boolean}> = ({p, c, rot = 0, couche}) => (<group position={p} rotation={[couche ? 1.45 : 0, rot, 0]}>
	<R p={[0, 0.6, 0]} s={[0.95, 1.2, 0.5]} c={c} a={0.12} /><R p={[0, 0.35, 0.3]} s={[0.7, 0.5, 0.18]} c={plusFonce(c, 0.8)} a={0.06} /><B p={[0, 1.05, 0.26]} s={[0.12, 0.2, 0.04]} c="#ffd23a" ombre={false} />
</group>);
const Livres: React.FC<{p: V3; n: number; l: number; h?: number; k?: number}> = ({p, n, l, h = 1.1, k = 0}) => (<group position={p}>
	{Array.from({length: n}, (_, i) => {const w = l / n; const hh = h * (0.75 + rnd(i, k) * 0.25); return <B key={i} p={[-l / 2 + w * (i + 0.5), hh / 2, 0]} s={[w * 0.9, hh, 0.7]} c={["#e8343a", "#3f8fe0", "#ffcc33", "#2fb7a6", "#b06cff", "#ff8a1f", "#58b84a"][(i + k) % 7]} />;})}
</group>);
const FauteuilProf0: React.FC<{p: V3; rot?: number}> = ({p, rot = 0}) => (<group position={p} rotation={[0, rot, 0]}>
	<R p={[0, 1.0, 0]} s={[1.5, 0.22, 1.4]} c="#2a2a33" a={0.08} /><R p={[0, 1.9, 0.6]} s={[1.4, 1.5, 0.2]} c="#2a2a33" a={0.1} /><C p={[0, 0.5, 0]} r={0.08} h={1.0} c="#8a8f9a" n={6} />
	{[0, 1, 2, 3, 4].map((i) => <B key={i} p={[Math.sin(i * 1.2566) * 0.55, 0.1, Math.cos(i * 1.2566) * 0.55]} s={[0.12, 0.12, 0.7]} rot={[0, i * 1.2566, 0]} c="#3a3d48" />)}
</group>);
const Bureau0: React.FC<{p: V3; es?: boolean}> = ({p, es}) => (<group position={p}>
	<R p={[0, 1.5, 0]} s={[5.2, 0.14, 2.4]} c="#b9783e" a={0.03} />{[-2.4, 2.4].map((x) => <B key={x} p={[x, 0.72, 0]} s={[0.14, 1.44, 2.2]} c="#a06a36" />)}<B p={[1.4, 0.8, 0]} s={[1.9, 1.4, 2.1]} c="#a06a36" />
	{[0.4, 0.95, 1.4].map((y) => <B key={y} p={[1.4, y - 0.1, 1.07]} s={[1.7, 0.4, 0.04]} c="#c8844a" ombre={false} />)}
	<R p={[-1.0, 1.6, -0.2]} s={[1.3, 0.06, 0.9]} c="#c9ccd6" a={0.02} /><R p={[-1.0, 2.1, -0.65]} s={[1.3, 0.9, 0.06]} c="#2a2a33" a={0.02} rot={[-0.2, 0, 0]} /><B p={[-1.0, 2.1, -0.6]} s={[1.15, 0.75, 0.03]} c="#7fc8ff" e={0.5} ombre={false} rot={[-0.2, 0, 0]} />
	<R p={[0.4, 1.7, 0.5]} s={[0.9, 0.26, 0.65]} c="#fbf7ee" a={0.03} /><R p={[0.5, 1.9, 0.5]} s={[0.8, 0.2, 0.6]} c="#ffd23a" a={0.03} /><C p={[-2.0, 1.75, 0.3]} r={0.18} h={0.35} c={es ? "#e8343a" : "#3f8fe0"} n={10} />
	<R p={[2.0, 1.7, -0.5]} s={[1.0, 0.24, 0.7]} c="#2fb7a6" a={0.03} /><R p={[2.0, 1.9, -0.5]} s={[0.9, 0.2, 0.62]} c="#e8553a" a={0.03} rot={[0, 0.2, 0]} />
</group>);
const Armoire0: React.FC<{p: V3; l?: number}> = ({p, l = 5}) => (<group position={p}>
	<B p={[0, 2.7, -0.7]} s={[l, 5.4, 0.2]} c="#a06a36" />{[-1, 1].map((k) => <B key={k} p={[k * (l / 2 - 0.1), 2.7, 0]} s={[0.2, 5.4, 1.8]} c="#a06a36" />)}<B p={[0, 5.45, 0]} s={[l + 0.3, 0.2, 1.9]} c="#b9783e" /><B p={[0, 0.1, 0]} s={[l, 0.2, 1.8]} c="#a06a36" />
	{[1.5, 2.9, 4.3].map((y, i) => <group key={y}><B p={[0, y, 0]} s={[l - 0.4, 0.08, 1.5]} c="#b9783e" /><Livres p={[0, y + 0.05, -0.1]} n={9} l={l - 0.8} h={1.0} k={i * 3} /></group>)}
	{[-1, 1].map((k) => <group key={k}><B p={[k * l / 4, 0.9, 0.9]} s={[l / 2 - 0.1, 1.6, 0.08]} c="#b9783e" /><B p={[k * l / 4, 0.9, 0.95]} s={[l / 2 - 0.9, 1.0, 0.03]} c="#a06a36" ombre={false} /><Verre p={[k * l / 4, 3.7, 0.9]} s={[l / 2 - 0.1, 3.3, 0.05]} o={0.2} /><B p={[k * (l / 4 + 0.7), 2.4, 1.0]} s={[0.1, 0.5, 0.08]} c="#ffd23a" /></group>)}
</group>);
const Cork: React.FC<{p: V3; l: number; h: number; rot?: V3; k?: number}> = ({p, l, h, rot, k = 0}) => (<group position={p} rotation={rot}>
	<B p={[0, 0, 0]} s={[l + 0.4, h + 0.4, 0.14]} c="#8a5a2a" /><mesh position={[0, 0, 0.08]}><planeGeometry args={[l, h]} /><meshStandardMaterial map={toile("liege", 128, 128, (g) => {g.fillStyle = "#c9955a"; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 500; i++) {g.fillStyle = rnd(i, 3) > 0.5 ? "#b8814a" : "#dca96e"; g.fillRect(rnd(i, 1) * 128, rnd(i, 2) * 128, 3, 3);}})} roughness={1} /></mesh>
	{Array.from({length: 9}, (_, i) => <group key={i} position={[-l / 2 + 0.7 + (i % 5) * (l - 1.2) / 4, (i < 5 ? 0.45 : -0.55) * h / 2, 0.12]} rotation={[0, 0, (rnd(i, k) - 0.5) * 0.25]}>
		<B p={[0, 0, 0]} s={[1.1, 0.9, 0.02]} c={["#ffffff", "#ffe27a", "#bfe6ff", "#ffc0d8", "#d9f2c0"][(i + k) % 5]} ombre={false} /><B p={[0, 0.2, 0.02]} s={[0.8, 0.06, 0.01]} c="#8a8f9a" ombre={false} /><B p={[0, 0, 0.02]} s={[0.8, 0.06, 0.01]} c="#8a8f9a" ombre={false} /><S p={[0, 0.4, 0.05]} r={0.07} c={["#e8343a", "#3f8fe0", "#2fb7a6"][i % 3]} /></group>)}
</group>);
const Porte: React.FC<{p: V3; c: string; rot?: V3}> = ({p, c, rot}) => (<group position={p} rotation={rot}>
	<B p={[0, 2.1, 0.0]} s={[2.5, 4.4, 0.2]} c="#fbf7ee" ombre={false} /><R p={[0, 2.0, 0.1]} s={[1.9, 4.0, 0.14]} c={c} a={0.04} r={0.6} />
	<B p={[0, 2.9, 0.19]} s={[0.9, 1.0, 0.03]} c="#bfe2f7" r={0.2} ombre={false} /><S p={[0.7, 1.95, 0.25]} r={0.12} c="#ffd23a" rug={0.3} />
</group>);
const Cintres: React.FC<{p: V3; n?: number; rot?: V3}> = ({p, n = 5, rot}) => (<group position={p} rotation={rot}>
	<B p={[0, 0, 0]} s={[n * 1.0 + 0.4, 0.3, 0.12]} c="#8a5a2a" />
	{Array.from({length: n}, (_, i) => <group key={i} position={[-n / 2 + 0.5 + i, 0, 0.12]}><S p={[0, 0, 0]} r={0.1} c="#ffd23a" />
		{i % 2 === 0 && <group position={[0, -0.2, 0.1]}><R p={[0, -0.8, 0.06]} s={[0.9, 1.7, 0.3]} c={["#e8343a", "#3f8fe0", "#2fb7a6", "#ff8a1f", "#b06cff"][i % 5]} a={0.15} /></group>}</group>)}
</group>);
const Lanterne: React.FC<{p: V3; c: string; r?: number}> = ({p, c, r = 0.55}) => (<group position={p}><C p={[0, r + 0.6, 0]} r={0.02} h={1.2} c="#2a2a33" n={4} /><S p={[0, 0, 0]} r={r} c={c} s={[1, 1.15, 1]} e={0.5} /><C p={[0, r * 1.1, 0]} r={r * 0.4} h={0.12} c="#ffd23a" n={10} /></group>);
const Guitare: React.FC<{p: V3; rot?: V3}> = ({p, rot}) => (<group position={p} rotation={rot}>
	<S p={[0, -0.7, 0]} r={0.75} c="#c8742a" s={[1, 1.15, 0.28]} rug={0.4} /><S p={[0, 0.2, 0]} r={0.55} c="#c8742a" s={[1, 0.95, 0.28]} rug={0.4} /><C p={[0, -0.4, 0.2]} r={0.2} h={0.05} c="#2a1a10" n={16} rot={[PI / 2, 0, 0]} />
	<B p={[0, 1.7, 0]} s={[0.24, 2.4, 0.1]} c="#4a2a14" /><B p={[0, 3.0, 0]} s={[0.36, 0.5, 0.1]} c="#4a2a14" />{[-0.07, 0, 0.07].map((x) => <B key={x} p={[x, 0.8, 0.07]} s={[0.012, 4.2, 0.01]} c="#e8e2d2" ombre={false} />)}
</group>);
const Eventail: React.FC<{p: V3; rot?: V3}> = ({p, rot}) => (<group position={p} rotation={rot}>
	{Array.from({length: 8}, (_, i) => <mesh key={i} position={[0, -0.8, 0.01]} material={mat(["#e8343a", "#ffd23a", "#ffffff", "#2f6fb8"][i % 4], 0.8)}><circleGeometry args={[1.8, 4, PI * 0.15 + i * PI * 0.0875, PI * 0.0875]} /></mesh>)}
</group>);
const Cactus: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (<group position={p} scale={s}>
	<C p={[0, 0.5, 0]} r={0.6} rb={0.45} h={1.0} c="#d9735a" n={12} /><C p={[0, 1.9, 0]} r={0.4} h={2.0} c="#4aa84a" n={10} /><S p={[0, 2.9, 0]} r={0.4} c="#4aa84a" />
	<C p={[0.8, 2.0, 0]} r={0.25} h={1.0} c="#4aa84a" n={8} rot={[0, 0, PI / 2]} /><C p={[1.2, 2.5, 0]} r={0.25} h={1.0} c="#4aa84a" n={8} /><S p={[1.2, 3.0, 0]} r={0.25} c="#4aa84a" />
	<C p={[-0.7, 1.7, 0]} r={0.25} h={0.8} c="#4aa84a" n={8} rot={[0, 0, PI / 2]} /><C p={[-1.0, 2.1, 0]} r={0.25} h={0.8} c="#4aa84a" n={8} /><S p={[-1.0, 2.5, 0]} r={0.25} c="#4aa84a" />
	<S p={[0, 3.05, 0.2]} r={0.12} c="#ff5c8a" />
</group>);
const SalleBase: React.FC<{es?: boolean; trou?: boolean}> = ({es, trou}) => {
	const {l, p, h} = CL, X = es ? DESSOUS_X : CLASSE_X;
	const pal = es
		? {fond: "#f6b35a", bas: "#d8402f", lis: "#ffd23a", lat: "#f9c46e", ch: ["#e8343a", "#ffcc33", "#3f8fe0", "#2fb7a6"], sol: ["#ecd2a0", "#d8a86a"], dir: "#ffd9a0", hemi: ["#ffe6c0", "#d9a878", 1.0] as [string, string, number], lampe: "#ffe0b0"}
		: {fond: "#f2e9c8", bas: "#2f8f5a", lis: "#ffffff", lat: "#f6eed2", ch: ["#3f8fe0", "#2f6fb8", "#4fb3ff", "#7a5ad0"], sol: ["#cfd8cc", "#aebcb4"], dir: "#fff2dc", hemi: ["#fff4e6", "#cdd6c4", 1.0] as [string, string, number], lampe: "#fff0d0"};
	const sol = toile(`lino-${es ? "es" : "de"}`, 256, 256, (g) => {
		for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {g.fillStyle = (i + j) % 2 ? pal.sol[0] : pal.sol[1]; g.fillRect(i * 128, j * 128, 128, 128);}
		for (let i = 0; i < 700; i++) {g.fillStyle = rnd(i, 4) > 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)"; g.fillRect(rnd(i, 1) * 256, rnd(i, 2) * 256, 3, 3);}
		g.strokeStyle = "rgba(0,0,0,0.14)"; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256);
	}, [1 / 4, 1 / 4]);
	const tab = ardoise(es ? "ard-es" : "ard-de", es ? "#25483a" : "#2d5a48", es
		? [["¡Hola! ¿Qué tal?", 70, 120, 140], ["Me llamo Ana. ¿Y tú?", 70, 270, 84], ["Buenos días · Buenas tardes", 70, 380, 70], ["uno · dos · tres · cuatro · cinco", 70, 490, 66]]
		: [["Guten Tag !", 90, 120, 160], ["Heute: die Familie", 90, 280, 84], ["der Vater  ·  die Mutter", 90, 385, 70], ["der Bruder  ·  die Schwester", 90, 485, 70]]);
	const rotCh = (i: number): V3 => [0, (rnd(i, 31) - 0.5) * 0.3, 0];
	return (<group position={[X, 0, 0]}>
		<Eclairage fond="#cfd6e4" l={l} p={p} h={h} soleil={pal.dir} hemi={pal.hemi} chaud={pal.lampe} lampes={[[-16, 4.2, -8], [0, 4.2, -8], [16, 4.2, -8], [-16, 4.2, 6], [0, 4.2, 6], [16, 4.2, 6]]} pf={22} />
		<Coque l={l} p={p} h={h} fond={pal.fond} bas={pal.bas} hb={2.2} lis={pal.lis} lat={pal.lat} sansPlafond={es} />
		<Percee l={l} p={p} y={0} tex={sol} cle={`sol-${es ? "es" : "de"}`} trou={!es && trou ? trouPts : undefined} />
		{es && <Percee l={l} p={p} y={h} plafond c="#f4f1ea" trou={trou ? trouPts : undefined} cle="plaf-es" epaisseur={1.0} />}
		<Neons y={h - 0.12} xs={[-20, -10, 10, 20]} zs={[-10, 0, 10]} c={pal.lampe} /><Neons y={h - 0.12} xs={[0]} zs={[-10, 10]} c={pal.lampe} />
		{/* mur de gauche : fenêtres, radiateurs, plantes */}
		{[-11, -4, 3, 10].map((z) => (<group key={z}>
			<Fen p={[-l / 2 + 0.12, 4.3, z]} rot={[0, PI / 2, 0]} l={5.2} h={3.4} stores={z === 3} />
			<Radiateur p={[-l / 2 + 0.3, 0, z]} l={4} rot={[0, PI / 2, 0]} />
		</group>))}
		{es ? <Cactus p={[-l / 2 + 1.4, 2.35, 3 + 1.2]} s={0.3} /> : <Plante p={[-l / 2 + 1.3, 2.35, 3 + 1.4]} s={0.35} pot="#3f8fe0" />}
		{/* mur du fond */}
		<Tableau p={[0, 2.95, -p / 2 + 0.1]} l={5.8} h={2.5} tex={tab} cadre={es ? "#8a3a1a" : "#b9783e"} />
		<Plaque pos={[-11.5, 3.8, -p / 2 + 0.2]} l={4.2} h={5.2} tex={es ? CARTE_ES : CARTE_DE} cle={es ? "carte-es" : "carte-de"} ep={0.12} />
		<C p={[-11.5, 6.5, -p / 2 + 0.2]} r={0.1} h={4.8} c="#6a5a3a" n={8} rot={[0, 0, PI / 2]} /><C p={[-11.5, 1.2, -p / 2 + 0.28]} r={0.1} h={4.8} c="#6a5a3a" n={8} rot={[0, 0, PI / 2]} />
		<Horloge p={[6.4, 5.7, -p / 2 + 0.1]} r={0.62} h={es ? 10 : 8} m={es ? 40 : 25} />
		<Plaque pos={[10.4, 3.6, -p / 2 + 0.16]} l={3.8} h={2.5} tex={drapeau(es ? "es" : "de", es ? [["#c8201f", 1], ["#ffc400", 2], ["#c8201f", 1]] : [["#1c1b22", 1], ["#dd1c1c", 1], ["#ffce00", 1]])} cle={es ? "drap-es" : "drap-de"} ep={0.1} />
		<C p={[10.4, 5.0, -p / 2 + 0.2]} r={0.07} h={4.2} c="#8a8f9a" n={6} rot={[0, 0, PI / 2]} />
		{es ? <Aff p={[10.4, 1.7, -p / 2 + 0.16]} l={3.8} h={1.7} t={["LOS COLORES", "rojo · azul · verde"]} f="#ffffff" e="#c8201f" k="colores" px={[380, 170]} />
			: <Aff p={[10.4, 1.7, -p / 2 + 0.16]} l={3.8} h={1.7} t={["DIE ZAHLEN", "eins · zwei · drei"]} f="#ffffff" e="#1c1b22" k="zahlen" px={[380, 170]} />}
		{/* bandeau d'alphabet / de fanions le long du haut du mur du fond */}
		<Guirlande a={[-23, 6.0, -p / 2 + 0.5]} b={[-5, 6.0, -p / 2 + 0.5]} sag={0.5} n={13} couleurs={es ? ["#e8343a", "#ffd23a", "#ff8a1f", "#ffffff"] : ["#1c1b22", "#e8343a", "#ffd23a"]} />
		<Guirlande a={[5, 6.0, -p / 2 + 0.5]} b={[23, 6.0, -p / 2 + 0.5]} sag={0.5} n={13} couleurs={es ? ["#e8343a", "#ffd23a", "#ff8a1f", "#ffffff"] : ["#1c1b22", "#e8343a", "#ffd23a"]} />
		<Armoire p={[19, 0, -p / 2 + 1.0]} /><Livres p={[19, 4.15, -p / 2 + 1]} n={5} l={3.2} h={0.8} k={4} />
		<Bureau p={[-14, 0, -11.2]} es={es} /><FauteuilProf p={[-14, 0, -13.7]} rot={0} /><Plante p={[-18.6, 0, -13.8]} s={0.9} pot="#e8553a" />
		<Cactus p={[-16.2, 1.58, -11.7]} s={0.22} />
		{/* mur de droite : porte, crochets, panneau de liège, affiches */}
		<group position={[l / 2 - 0.12, 0, 0]} rotation={[0, -PI / 2, 0]}>
			<Porte p={[-11, 0, 0]} c={es ? "#2f6fb8" : "#d9623a"} /><Cintres p={[-7.2, 2.4, 0.1]} n={5} /><Horloge p={[-11, 5.6, 0.1]} r={0.5} h={9} m={5} />
			<Cork p={[3.5, 3.6, 0.1]} l={6} h={3.2} k={es ? 3 : 0} />
			<Aff p={[11, 3.8, 0.1]} l={3.6} h={4.4} t={es ? ["LA FAMILIA", "el padre", "la madre", "el hermano"] : ["DIE FAMILIE", "der Vater", "die Mutter", "der Bruder"]} f={es ? "#ffe27a" : "#bfe6ff"} k={es ? "famil-es" : "famil-de"} px={[360, 440]} />
			<Aff p={[-1.2, 3.6, 0.1]} l={3.4} h={4.0} t={es ? ["FLAMENCO", "¡Olé!"] : ["WILLKOMMEN", "in der Klasse"]} f={es ? "#d8402f" : "#2f8f5a"} e="#ffffff" k={es ? "flam" : "will"} px={[340, 400]} />
		</group>
		{es && <>
			<Eventail p={[-5.2, 5.4, -p / 2 + 0.2]} /><Guitare p={[-22.6, 2.0, -p / 2 + 0.5]} rot={[0, 0, 0.12]} />
			<group position={[0, 5.2, 0]}>{[[-14, 6], [-5, 11], [7, 4], [15, 12], [-19, 0]].map(([x, z], i) => <Lanterne key={i} p={[x, -(i % 3) * 0.3, z]} r={0.38} c={["#e8343a", "#ffd23a", "#ff8a1f"][i % 3]} />)}</group>
			<group position={[18.5, 0, 4]}><C p={[0, 0.9, 0]} r={0.12} h={1.8} c="#8a5a2a" n={6} /><S p={[0, 2.1, 0]} r={0.5} c="#e8343a" s={[1, 0.3, 1]} /><C p={[0, 2.2, 0]} r={1.1} rb={0.2} h={0.4} c="#ffd23a" n={20} /></group>
		</>}
		{/* tables, chaises, cartables */}
		{RANGS.flatMap((z, ri) => COLS.map((x, ci) => {
			const i = ri * 5 + ci, plein = !(trou && !es && x === 0 && ri === 1), c = pal.ch[(i * 3) % 4];
			return (<group key={i}>
				<TabEleve p={[x, 0, z]} i={i} c={es ? "#f0c890" : "#e4bd7e"} />
				{plein ? <ChaiseE p={[x, 0, z + 1.5]} c={c} rot={rotCh(i)} /> : <ChaiseE p={[x + 0.4, -0.55, z + 1.7]} c={c} rot={[0.55, 0.5, 0.35]} />}
				{rnd(i, 41) > 0.35 && <Cartable p={[x + 1.5, 0, z + 1.5]} c={["#e8343a", "#3f8fe0", "#2fb7a6", "#ffcc33", "#b06cff", "#ff8a1f"][i % 6]} rot={(rnd(i, 42) - 0.5) * 1.2} couche={rnd(i, 43) > 0.8} />}
			</group>);
		}))}
		{/* le trou et ses gravats */}
		{trou && !es && <Gravats p={[0, 0.02, TROU_C[1]]} n={34} r={3.4} t={[0.12, 0.5]} k={2} />}
		{trou && es && <>
			<Gravats p={[0, 1.42, -0.5]} n={26} r={0.9} t={[0.12, 0.42]} k={5} /><Gravats p={[0.2, 0.02, 0.9]} n={40} r={3.2} t={[0.12, 0.55]} k={3} />
			<R p={[0.2, 1.46, -0.7]} s={[1.5, 0.14, 1.0]} c="#e9e4d6" a={0.04} rot={[0.12, 0.5, 0.08]} /><R p={[-0.5, 0.12, 1.6]} s={[1.8, 0.16, 1.2]} c="#dcd6c6" a={0.04} rot={[0.1, 0.3, 0.2]} />
			{[[-1.4, 0.4], [1.3, 0.3], [0.0, 2.0]].map(([x, z], i) => <R key={i} p={[x, h - 0.45, z + 0.4]} s={[1.7, 0.1, 1.2]} c="#e9e4d6" a={0.03} rot={[0.5 * (i - 1), i, 0.4 - i * 0.3]} />)}
			<ChaiseE p={[0.2, h + 0.25, 1.0]} c="#3f8fe0" rot={[2.5, 0.5, 0.35]} />
			{[[-1.2, 0.5], [1.0, 1.9], [-0.2, 2.3]].map(([x, z], i) => <C key={i} p={[x, h - 0.25, z]} r={0.025} h={0.9} c="#9a5a2a" n={5} rot={[0.3 * i, 0, 0.5 - i * 0.3]} />)}
		</>}
	</group>);
};
export const SalleDeClasse: React.FC<{trou?: boolean}> = ({trou}) => <SalleBase trou={trou} />;
export const SalleDuDessous: React.FC<{trou?: boolean}> = ({trou}) => <SalleBase es trou={trou} />;


// ================================================================ 4. L'INFIRMERIE
export const INFIRMERIE_X = 2300;
const jauge = () => toile("jauge-dyna", 256, 256, (g) => {
	g.fillStyle = "#fbf8ee"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = "#2a2a33"; g.stroke();
	for (let i = 0; i <= 18; i++) {const a = PI * 0.8 + i / 18 * PI * 1.4; g.strokeStyle = i > 14 ? "#d4382a" : "#1c1b22"; g.lineWidth = i % 3 ? 3 : 6; g.beginPath(); g.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116); g.stroke();
		if (i % 3 === 0) {g.fillStyle = "#1c1b22"; g.font = `800 22px ${ECRIT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(i * 5), 128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80);}}
	g.fillStyle = "#1c1b22"; g.font = `900 30px ${ECRIT}`; g.textAlign = "center"; g.fillText("KG", 128, 178);
	g.strokeStyle = "#d4382a"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(PI * 1.35) * 92, 128 + Math.sin(PI * 1.35) * 92); g.stroke();
	g.fillStyle = "#2a2a33"; g.beginPath(); g.arc(128, 128, 12, 0, 7); g.fill();
});
const Dynamometre: React.FC<{p: V3; s?: number; rot?: V3}> = ({p, s = 1, rot}) => (<group position={p} scale={s} rotation={rot}>
	<mesh scale={[1.25, 1, 0.9]} position={[0, 0.5, 0]} material={mat("#d4382a", 0.35)} castShadow><torusGeometry args={[0.42, 0.075, 10, 30]} /></mesh>
	<mesh position={[0, 0.5, 0.04]} material={matT("jauge-mat", jauge(), 0.5)}><circleGeometry args={[0.36, 28]} /></mesh>
	<C p={[0, 0.5, -0.02]} r={0.38} h={0.05} c="#2a2a33" n={24} rot={[PI / 2, 0, 0]} />
	<R p={[0.66, 0.5, 0]} s={[0.15, 0.78, 0.2]} c="#1c1b22" a={0.06} /><R p={[0, 0.06, 0]} s={[0.9, 0.1, 0.5]} c="#2a2a33" a={0.03} /><B p={[-0.57, 0.18, 0]} s={[0.12, 0.16, 0.12]} c="#c9ccd6" />
</group>);
const Gradue: React.FC<{p: V3; l: number; h: number; de: number; a: number; c?: string; k: string}> = ({p, l, h, de, a, c = "#f4f1e6", k}) => (<group position={p}>
	<mesh position={[0, 0, 0]}><planeGeometry args={[l, h]} /><meshStandardMaterial map={toile(`grad-${k}`, 128, 512, (g) => {g.fillStyle = c; g.fillRect(0, 0, 128, 512); for (let i = 0; i <= a - de; i++) {const y = 512 - 12 - i / (a - de) * 488; g.fillStyle = "#1c1b22"; g.fillRect(i % 10 === 0 ? 0 : i % 5 === 0 ? 30 : 56, y, 128, i % 10 === 0 ? 4 : 2); if (i % 10 === 0) {g.font = `800 26px ${ECRIT}`; g.fillText(String(de + i), 70, y - 8);}}})} roughness={0.8} /></mesh>
</group>);
const Squelette0: React.FC<{p: V3}> = ({p}) => {const os = "#f2ecd8"; return (<group position={p}>
	<C p={[0, 0.08, 0]} r={0.7} h={0.16} c="#6a6f7a" n={14} /><C p={[0, 1.8, -0.3]} r={0.05} h={3.6} c="#8a8f9a" n={6} />
	<S p={[0, 3.3, 0]} r={0.3} c={os} s={[1, 1.1, 1]} /><R p={[0, 3.0, 0.14]} s={[0.3, 0.16, 0.2]} c={os} a={0.04} />{[-0.1, 0.1].map((x) => <S key={x} p={[x, 3.34, 0.26]} r={0.07} c="#2a2a33" />)}
	<C p={[0, 2.3, 0]} r={0.06} h={1.5} c={os} n={6} />{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0, 2.95 - i * 0.2, 0.02]} scale={[1, 0.7, 0.7 - i * 0.04]} material={mat(os, 0.7)}><torusGeometry args={[0.36 - i * 0.025, 0.035, 6, 16]} /></mesh>)}
	<R p={[0, 1.55, 0]} s={[0.8, 0.28, 0.4]} c={os} a={0.1} />{[-1, 1].map((k) => <group key={k}><C p={[k * 0.5, 2.5, 0.05]} r={0.045} h={1.2} c={os} n={6} rot={[0, 0, k * 0.15]} /><C p={[k * 0.2, 0.75, 0]} r={0.06} h={1.5} c={os} n={6} /><R p={[k * 0.2, 0.06, 0.12]} s={[0.22, 0.12, 0.5]} c={os} a={0.03} /><S p={[k * 0.58, 1.85, 0.05]} r={0.09} c={os} /></group>)}
</group>);};
const Etagere0: React.FC<{p: V3; l?: number}> = ({p, l = 3.2}) => (<group position={p}>
	<B p={[0, 2.5, -0.4]} s={[l, 5.0, 0.08]} c="#c8ced6" />{[-1, 1].map((k) => <B key={k} p={[k * l / 2, 2.5, 0]} s={[0.12, 5.0, 0.9]} c="#8a8f9a" />)}
	{[0.1, 1.3, 2.5, 3.7, 4.9].map((y, i) => <group key={y}><B p={[0, y, 0]} s={[l, 0.1, 0.9]} c="#8a8f9a" />
		{i < 4 && Array.from({length: 8}, (_, j) => i % 2 === 0 ? <B key={j} p={[-l / 2 + 0.35 + j * 0.37, y + 0.55, -0.05]} s={[0.3, 1.0 - (j % 3) * 0.1, 0.6]} c={COUL_F[(j + i) % 8]} /> : j % 2 ? <R key={j} p={[-l / 2 + 0.4 + j * 0.37, y + 0.3, 0]} s={[0.5, 0.5, 0.5]} c={COUL_F[(j + i) % 8]} a={0.06} /> : <C key={j} p={[-l / 2 + 0.4 + j * 0.37, y + 0.4, 0]} r={0.16} h={0.7} c={COUL_F[(j + i + 3) % 8]} n={8} />)}</group>)}
</group>);
export const Infirmerie: React.FC = () => {
	const l = 22, p = 14, h = 6, X = INFIRMERIE_X;
	return (<group position={[X, 0, 0]}>
		<Eclairage fond="#cfd6e4" l={l} p={p} h={h} soleil="#f4f8ff" force={1.5} hemi={["#e8f4ff", "#a9bcb8", 0.72]} chaud="#f4faff" lampes={[[-5, 4.4, -2], [5, 4.4, -2], [-5, 4.4, 4], [5, 4.4, 4]]} pf={20} />
		<Coque l={l} p={p} h={h} fond="#b4ead4" bas="#1f9a8a" hb={2.0} lis="#ffffff" lat="#c4f0de" />
		<SolPlan l={l} p={p} tex={damier("#e8f4f8", "#c4dde8", l, p)} cle="sol-infirm" />
		<Neons y={h - 0.12} xs={[-5, 5]} zs={[-2, 3]} c="#f4fbff" />
		<Fen p={[-l / 2 + 0.12, 3.9, -2]} rot={[0, PI / 2, 0]} l={4.4} h={3.2} stores /><Radiateur p={[-l / 2 + 0.3, 0, -2]} l={3.6} rot={[0, PI / 2, 0]} /><Plante p={[-l / 2 + 1.2, 2.05, 3.4]} s={0.3} pot="#3f8fe0" />
		<Horloge p={[-2.6, 5.0, -p / 2 + 0.1]} r={0.75} h={10} m={50} />
		{/* le lit d'examen, rouleau de papier, oreiller, couverture, marchepied */}
		<group position={[-4.6, 0, -3.8]} scale={0.67}>
			<B p={[0, 0.55, 0]} s={[5.6, 1.1, 1.9]} c="#f4f6fa" r={0.4} />{[0.5, 1.1].map((y) => <B key={y} p={[0.9, y - 0.2, 0.97]} s={[2.0, 0.34, 0.04]} c="#c9ced6" ombre={false} />)}
			<R p={[0, 1.55, 0]} s={[6.5, 0.42, 2.4]} c="#3f8fe0" a={0.12} r={0.45} /><R p={[-1.5, 1.82, 0]} s={[3.8, 0.04, 2.1]} c="#ffffff" a={0.01} />
			<R p={[-3.1, 1.92, 0]} s={[1.3, 0.34, 2.3]} c="#3f8fe0" a={0.1} rot={[0, 0, 0.45]} /><R p={[-2.7, 2.25, 0]} s={[1.0, 0.3, 1.5]} c="#fbf7ee" a={0.12} rot={[0, 0, 0.2]} />
			<R p={[2.1, 1.95, 0]} s={[1.5, 0.3, 2.0]} c="#ffd23a" a={0.1} /><C p={[-3.4, 2.3, 0]} r={0.24} h={2.5} c="#ffffff" n={12} rot={[PI / 2, 0, 0]} />
			{[-2.4, 2.4].map((x) => <C key={x} p={[x, 0.12, 0]} r={0.14} h={0.24} c="#2a2a33" n={8} />)}
			<B p={[0.3, 0.3, 1.9]} s={[1.0, 0.6, 1.0]} c="#ffd23a" />
		</group>
		{/* toise, balance */}
		<group position={[-9.9, 0, -p / 2 + 0.12]} scale={0.93}>
			<B p={[0, 2.1, 0]} s={[1.0, 4.3, 0.12]} c="#ffd23a" /><B p={[0, 4.45, 0.02]} s={[1.0, 0.3, 0.14]} c="#e8343a" /><Gradue p={[0, 2.1, 0.07]} l={0.8} h={4.0} de={60} a={200} c="#fffbe0" k="toise2" />
			<R p={[0, 3.15, 0.55]} s={[1.8, 0.12, 1.1]} c="#e8343a" a={0.03} /><B p={[0, 3.15, 0.1]} s={[1.0, 0.34, 0.2]} c="#e8343a" />
		</group>
		<group position={[-8.6, 0, -5.4]}>
			<R p={[0, 0.1, 0]} s={[1.5, 0.2, 1.3]} c="#c9ced6" a={0.05} r={0.4} /><R p={[0, 0.215, 0]} s={[1.3, 0.03, 1.1]} c="#2a2a33" a={0.01} /><R p={[0.1, 0.28, -0.7]} s={[1.0, 0.3, 0.2]} c="#e8ecf2" a={0.05} rot={[-0.5, 0, 0]} /><B p={[0.1, 0.3, -0.62]} s={[0.5, 0.12, 0.03]} c="#7cf0a0" e={0.8} ombre={false} rot={[-0.5, 0, 0]} />
		</group>
		{/* bureau de l'infirmière, ordinateur, dynamomètre */}
		<group position={[4.8, 0, -4.4]} scale={0.8}>
			<R p={[0, 1.5, 0]} s={[5.2, 0.14, 2.4]} c="#f1ead8" a={0.03} />{[-2.4, 2.4].map((x) => <B key={x} p={[x, 0.72, 0]} s={[0.14, 1.44, 2.2]} c="#c9ced6" />)}<B p={[1.5, 0.8, 0]} s={[1.9, 1.4, 2.1]} c="#e8ecf2" />
			{[0.4, 0.95, 1.4].map((y) => <B key={y} p={[1.5, y - 0.1, 1.07]} s={[1.7, 0.42, 0.04]} c="#2fa99a" ombre={false} />)}
			<R p={[-1.6, 1.58, -0.4]} s={[1.0, 0.04, 0.4]} c="#2a2a33" a={0.02} /><R p={[-1.6, 2.15, -0.75]} s={[1.5, 1.0, 0.07]} c="#2a2a33" a={0.03} rot={[-0.12, 0, 0]} /><B p={[-1.6, 2.15, -0.7]} s={[1.34, 0.86, 0.03]} c="#9fe0ff" e={0.6} ombre={false} rot={[-0.12, 0, 0]} />
			<R p={[2.1, 1.7, -0.5]} s={[0.9, 0.26, 0.65]} c="#ffffff" a={0.03} /><R p={[2.15, 1.9, -0.5]} s={[0.8, 0.2, 0.6]} c="#ffd23a" a={0.03} rot={[0, 0.2, 0]} /><C p={[-2.1, 1.75, 0.5]} r={0.18} h={0.35} c="#e8343a" n={10} />
			<C p={[1.1, 1.8, -0.6]} r={0.3} h={0.04} c="#3a3d48" n={14} /><C p={[1.1, 2.4, -0.6]} r={0.04} h={1.2} c="#3a3d48" n={6} /><R p={[1.4, 3.0, -0.4]} s={[0.9, 0.3, 0.5]} c="#3f8fe0" a={0.12} rot={[0, 0, -0.3]} />
			<R p={[0.3, 1.6, 0.6]} s={[1.4, 0.04, 1.0]} c="#fff6c8" a={0.01} rot={[0, 0.15, 0]} />
			<Dynamometre p={[-0.2, 1.57, 0.55]} s={0.75} rot={[0, 0.2, 0]} />
			<R p={[0.9, 1.6, 0.9]} s={[0.5, 0.1, 0.3]} c="#ffffff" a={0.03} /><C p={[1.6, 1.62, 0.8]} r={0.04} h={0.5} c="#9aa3ae" n={6} rot={[0, 0, PI / 2]} />
			<FauteuilProf p={[0.2, 0, -2.0]} rot={0.2} />
		</group>
		{/* armoire à pharmacie murale et grande armoire métallique */}
		<group position={[-0.6, 4.6, -p / 2 + 0.55]}>
			<B p={[0, 0, -0.4]} s={[3.6, 3.4, 0.1]} c="#f4f6fa" r={0.4} />{[-1.75, 1.75].map((x) => <B key={x} p={[x, 0, 0]} s={[0.1, 3.4, 0.9]} c="#f4f6fa" r={0.4} />)}<B p={[0, 1.65, 0]} s={[3.6, 0.1, 0.9]} c="#f4f6fa" r={0.4} /><B p={[0, -1.65, 0]} s={[3.6, 0.1, 0.9]} c="#f4f6fa" r={0.4} />{[-1.7, 0, 1.7].map((x) => <B key={x} p={[x, 0, 0.5]} s={[0.1, 3.4, 0.1]} c="#c9ced6" />)}
			{[-0.7, 0.2, 1.0].map((y, k) => <group key={y}><B p={[0, y, 0.2]} s={[3.3, 0.06, 0.6]} c="#c9ced6" ombre={false} />{Array.from({length: 7}, (_, i) => <C key={i} p={[-1.4 + i * 0.45, y + 0.25, 0.2]} r={0.14} h={0.4 + (i % 3) * 0.1} c={["#d9732a", "#3f8fe0", "#ffffff", "#58b84a", "#e8343a"][(i + k) % 5]} n={8} />)}</group>)}
			<Verre p={[0, 0, 0.5]} s={[3.2, 3.2, 0.04]} o={0.2} />
			<Plaque pos={[0, 2.0, 0.1]} l={1.0} h={1.0} tex={affiche(["+"], "#2f9a4a", "#ffffff", 200, 200, false)} cle="croix-v" ep={0.06} emis={0.5} />
		</group>
		<group position={[9.6, 0, -5.7]}>
			<B p={[0, 1.9, 0]} s={[3.0, 3.8, 1.5]} c="#dfe4ea" r={0.4} />{[-0.75, 0.75].map((x) => <B key={x} p={[x, 1.8, 0.77]} s={[1.4, 3.4, 0.05]} c="#cfd6de" ombre={false} />)}<B p={[0, 3.85, 0]} s={[3.2, 0.12, 1.6]} c="#c9ced6" />
			<Plaque pos={[0.75, 2.6, 0.82]} l={0.8} h={0.8} tex={affiche(["+"], "#e8343a", "#ffffff", 200, 200, false)} cle="croix-r" ep={0.04} />
			{[0.5, 1.1].map((y) => <B key={y} p={[-0.75, y + 1.4, 0.8]} s={[0.15, 0.25, 0.1]} c="#9aa3ae" />)}
		</group>
		{/* mur de droite : lavabo, affiches, optotypes, trousse de secours */}
		<group position={[l / 2 - 0.12, 0, 0]} rotation={[0, -PI / 2, 0]}>
			<group position={[-2, 0, 0.6]} scale={0.65}>
				<B p={[0, 1.2, 0]} s={[2.6, 2.4, 1.2]} c="#e8ecf2" r={0.4} /><R p={[0, 2.5, 0]} s={[2.6, 0.2, 1.3]} c="#ffffff" a={0.06} r={0.2} /><R p={[0, 2.62, 0.05]} s={[1.7, 0.1, 0.8]} c="#cfe8f0" a={0.04} r={0.1} />
				<C p={[0, 3.0, -0.4]} r={0.06} h={0.7} c="#c9ccd6" n={8} /><C p={[0, 3.35, -0.1]} r={0.06} h={0.7} c="#c9ccd6" n={8} rot={[PI / 2, 0, 0]} />
				<R p={[1.0, 3.3, -0.55]} s={[0.35, 0.8, 0.3]} c="#58b84a" a={0.1} /><R p={[-1.0, 3.3, -0.55]} s={[0.7, 0.9, 0.2]} c="#ffffff" a={0.04} />
				<Plaque pos={[0, 4.3, -0.55]} l={1.8} h={1.6} tex={affiche(["MIROIR"], "#cfe8f4", "#ffffff", 200, 180, true)} cle="miroir" ep={0.05} emis={0.3} />
			</group>
			<Aff p={[-4.9, 3.8, 0.1]} l={3.4} h={4.2} t={["LAVE-TOI", "LES MAINS", "20 SECONDES"]} f="#bfe6ff" e="#1d5ea8" k="mains" px={[340, 420]} />
			<Aff p={[2.4, 3.8, 0.1]} l={3.4} h={4.4} t={["LE CORPS", "HUMAIN"]} f="#fff3d6" e="#c8332a" k="corps" px={[360, 440]} />
			<group position={[2.4, 2.7, 0.15]}><S p={[0, 1.0, 0]} r={0.4} c="#ffd0a0" s={[1, 1.1, 0.2]} /><R p={[0, 0, 0]} s={[1.0, 1.4, 0.06]} c="#ffd0a0" a={0.2} /><S p={[0.15, 0.2, 0.05]} r={0.2} c="#e8343a" s={[1, 1.2, 0.3]} /><S p={[-0.15, 0.25, 0.05]} r={0.16} c="#7a5ad0" s={[1, 1.4, 0.3]} /></group>
			<Plaque pos={[5.6, 4.5, 0.1]} l={2.2} h={3.2} tex={affiche(["E", "F P", "T O Z", "L P E D", "P E C F D"], "#ffffff", "#1c1b22", 260, 400, true)} cle="optotypes" ep={0.05} />
			<group position={[5.6, 1.8, 0.4]}><R p={[0, 0, 0]} s={[1.8, 1.2, 0.5]} c="#e8343a" a={0.1} /><Plaque pos={[0, 0, 0.27]} l={0.8} h={0.8} tex={affiche(["+"], "#ffffff", "#e8343a", 160, 160, false)} cle="croix-w" ep={0.03} /></group>
		</group>
		{/* mur de gauche : étagères, squelette, affiche, porte-manteau avec blouse */}
		<group position={[-l / 2 + 0.12, 0, 0]} rotation={[0, PI / 2, 0]}>
			<Etagere p={[-2.3, 0, 0.5]} />
			<Aff p={[-2.3, 5.5, 0.1]} l={3.0} h={1.0} t={["VACCINS : À JOUR ?"]} f="#ffe4a8" e="#b8442a" k="vaccins2" px={[600, 200]} />
			<Squelette p={[-5.6, 0, 0.9]} />
			<Aff p={[-5.6, 5.2, 0.1]} l={2.4} h={1.2} t={["LES OS"]} f="#e8e0f8" e="#4a2a9a" k="os" px={[360, 180]} />
			<group position={[5.7, 0, 0.1]}><B p={[0, 3.9, 0.1]} s={[2.6, 0.2, 0.3]} c="#8a5a2a" />{[-0.9, 0, 0.9].map((x) => <S key={x} p={[x, 3.7, 0.3]} r={0.1} c="#ffd23a" rug={0.4} />)}
				<R p={[0, 2.5, 0.4]} s={[1.5, 2.9, 0.4]} c="#ffffff" a={0.15} /><R p={[0.95, 2.6, 0.4]} s={[0.42, 2.4, 0.4]} c="#f4f6fa" a={0.12} /><R p={[-0.95, 2.6, 0.4]} s={[0.42, 2.4, 0.4]} c="#f4f6fa" a={0.12} /><B p={[0, 3.6, 0.45]} s={[0.7, 0.3, 0.2]} c="#dfe4ea" /><B p={[0.4, 1.9, 0.62]} s={[0.5, 0.5, 0.05]} c="#e8f0f8" /><B p={[-0.2, 3.0, 0.62]} s={[0.12, 0.5, 0.04]} c="#2f6fb8" ombre={false} />
				<R p={[-0.6, 3.55, 0.5]} s={[0.35, 0.08, 0.08]} c="#e8343a" a={0.02} /></group>
		</group>
		{[-1, 0, 1].map((i) => <R key={i} p={[7.6 + i * 1.3, 2.1, 3.4 + (i === 0 ? 0.5 : 0)]} s={[1.4, 4.2, 0.12]} c="#9fe0c0" a={0.04} rot={[0, i * 0.45, 0]} />)}
		{/* paravent, chaises, poubelle, plantes */}
		<group position={[-1.8, 0, -1.0]}><R p={[0, 1.2, 0]} s={[2.2, 0.14, 1.2]} c="#c9ced6" a={0.03} /><R p={[0, 0.7, 0]} s={[2.0, 1.2, 1.0]} c="#e8ecf2" a={0.05} />{[0.4, 0.8, 1.15].map((y) => <B key={y} p={[0, y, 0.52]} s={[1.8, 0.3, 0.04]} c="#2fa99a" ombre={false} />)}{[-0.8, 0.8].map((x) => <C key={x} p={[x, 0.1, 0.4]} r={0.12} h={0.2} c="#2a2a33" n={8} />)}
			<R p={[-0.5, 1.4, 0]} s={[0.6, 0.22, 0.5]} c="#ffffff" a={0.04} /><C p={[0.5, 1.5, 0.0]} r={0.14} h={0.3} c="#e8343a" n={8} /><R p={[0.1, 1.33, 0.3]} s={[0.5, 0.06, 0.3]} c="#58b84a" a={0.02} /></group>
		<Aff p={[-6.0, 5.0, -p / 2 + 0.14]} l={2.6} h={2.4} t={["DORS BIEN", "9 H PAR NUIT"]} f="#d6c8ff" e="#4a2a9a" k="dors" px={[260, 240]} />
		<Aff p={[3.2, 4.6, -p / 2 + 0.14]} l={2.6} h={3.0} t={["BOIS DE", "L'EAU !"]} f="#8ad0ff" e="#0b4a8a" k="eau" px={[260, 300]} />
		<ChaiseE p={[2.4, 0, -1.8]} c="#3f8fe0" rot={[0, 0.5, 0]} /><ChaiseE p={[7.2, 0, -1.6]} c="#ffcc33" rot={[0, -0.4, 0]} />
		<C p={[9.6, 0.6, -1.4]} r={0.5} rb={0.42} h={1.2} c="#8a8f9a" n={12} /><C p={[9.6, 1.25, -1.4]} r={0.54} h={0.1} c="#6a6f7a" n={12} />
		<Plante p={[10, 0, 6]} s={1.0} pot="#e8553a" /><Plante p={[-9.8, 0, 5.4]} s={0.9} pot="#2fb7a6" />
		<R p={[-3.8, 0.5, 2.0]} s={[1.2, 1.0, 1.2]} c="#ffcc33" a={0.1} />
		<group position={[-8.4, 0, 4.2]}><C p={[0, 0.5, 0]} r={0.45} h={1.0} c="#c9ced6" n={12} /><S p={[0, 1.3, 0]} r={0.5} c="#d4382a" s={[1, 0.3, 1]} /></group>
	</group>);
};

// ================================================================ 5. LA COUR DES PETITS : une porte de classe de maternelle
export const MATERNELLE_X = 2400;
const gribouillage = (n: number) => toile(`gribouillage-${n}`, 256, 320, (g) => {
	g.fillStyle = ["#fff2a8", "#ffd0e0", "#c8ecff", "#d8f4c0", "#ffe0b8", "#ffffff"][n % 6]; g.fillRect(0, 0, 256, 320);
	g.lineCap = "round"; g.lineJoin = "round"; const k = (a: number) => rnd(n, a);
	g.strokeStyle = "#ff8a1f"; g.lineWidth = 10; g.beginPath(); g.arc(60 + k(1) * 40, 60 + k(2) * 20, 28, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) {const a = i * PI / 4; g.beginPath(); g.moveTo(60 + k(1) * 40 + Math.cos(a) * 38, 60 + k(2) * 20 + Math.sin(a) * 38); g.lineTo(60 + k(1) * 40 + Math.cos(a) * 56, 60 + k(2) * 20 + Math.sin(a) * 56); g.stroke();}
	g.strokeStyle = n % 2 ? "#e8343a" : "#3f8fe0"; g.lineWidth = 9; g.strokeRect(70 + k(3) * 60, 170, 100, 80); g.beginPath(); g.moveTo(62 + k(3) * 60, 170); g.lineTo(120 + k(3) * 60, 120); g.lineTo(178 + k(3) * 60, 170); g.stroke();
	g.strokeStyle = "#2fb7a6"; g.lineWidth = 12; g.beginPath(); g.moveTo(10, 290); for (let i = 0; i < 6; i++) g.lineTo(10 + i * 44, 290 - (i % 2) * 18 - k(i) * 10); g.stroke();
	g.strokeStyle = "#7a5ad0"; g.lineWidth = 8; g.beginPath(); g.arc(200, 230, 18 + k(7) * 12, 0, 7); g.stroke(); g.beginPath(); g.moveTo(200, 250); g.lineTo(200, 290); g.moveTo(180, 265); g.lineTo(220, 265); g.stroke();
	g.fillStyle = "#1c1b22"; g.font = `800 30px ${ECRIT}`; g.fillText(["LÉO", "MIA", "ZOÉ", "NINO", "ANA", "LOU"][n % 6], 14, 304);
});
const Manteau: React.FC<{p: V3; c: string; i: number}> = ({p, c, i}) => (<group position={p}>
	<R p={[0, -0.85, 0.1]} s={[1.1, 1.7, 0.55]} c={c} a={0.2} /><S p={[0, 0.0, -0.1]} r={0.4} c={plusFonce(c, 0.85)} s={[1.2, 0.8, 0.9]} />
	{[-1, 1].map((k) => <R key={k} p={[k * 0.7, -0.9, 0.12]} s={[0.35, 1.3, 0.35]} c={c} a={0.12} rot={[0, 0, k * 0.08]} />)}
	<B p={[0, -0.9, 0.4]} s={[0.05, 1.5, 0.03]} c="#ffffff" ombre={false} /><B p={[0, -0.4, 0.42]} s={[0.5, 0.2, 0.03]} c={["#ffd23a", "#ffffff", "#ff8ab0"][i % 3]} ombre={false} />
	{i % 3 === 0 && <R p={[0.55, -1.2, 0.5]} s={[0.1, 0.5, 0.06]} c="#2a2a33" a={0.02} />}
</group>);
const Sac: React.FC<{p: V3; c: string}> = ({p, c}) => (<group position={p}>
	<R p={[0, -0.6, 0.1]} s={[0.9, 1.1, 0.4]} c={c} a={0.14} /><R p={[0, -0.95, 0.35]} s={[0.6, 0.45, 0.14]} c={plusFonce(c, 0.8)} a={0.05} /><C p={[0, 0.1, 0.1]} r={0.2} h={0.06} c={plusFonce(c, 0.7)} n={10} rot={[PI / 2, 0, 0]} />
</group>);
export const CourMaternelle: React.FC<{porte?: "en-place" | "arrachee"}> = ({porte = "en-place"}) => {
	const l = 44, p = 18, h = 7, X = MATERNELLE_X, zf = -p / 2, arr = porte === "arrachee";
	const COUL = ["#e8343a", "#3f8fe0", "#ffcc33", "#2fb7a6", "#b06cff", "#ff8a1f", "#ff5c8a"];
	const rack = (cote: -1 | 1) => Array.from({length: 7}, (_, i) => {const x = cote * (4.6 + i * 2.2);
		return (<group key={`${cote}${i}`} position={[x, 0, zf + 0.3]} scale={0.6}>
			<S p={[0, 2.35, 0.2]} r={0.11} c="#ffd23a" rug={0.4} /><B p={[0, 2.35, 0.1]} s={[0.1, 0.1, 0.2]} c="#8a8f9a" />
			<Plaque pos={[0, 3.15, 0.0]} l={1.5} h={0.7} tex={affiche([["LÉO", "MIA", "ZOÉ", "NINO", "ANA", "LOU", "TOM", "EMMA", "JULES", "INÈS", "LUCAS", "ROSE", "MAX", "LISA"][(cote > 0 ? 7 : 0) + i]], COUL[(i + (cote > 0 ? 3 : 0)) % 7], "#ffffff", 300, 140, false)} cle={`nom-${cote}-${i}`} ep={0.04} />
			<Disque p={[0, 3.8, 0.04]} r={0.38} c={COUL[(i * 2 + 1) % 7]} /><Disque p={[-0.2, 4.05, 0.05]} r={0.14} c={COUL[(i * 2 + 1) % 7]} /><Disque p={[0.2, 4.05, 0.05]} r={0.14} c={COUL[(i * 2 + 1) % 7]} />
			{(i * 3 + (cote > 0 ? 1 : 0)) % 5 !== 4 && <Manteau p={[0, 2.25, 0.35]} c={COUL[(i * 3 + 2 + (cote > 0 ? 1 : 0)) % 7]} i={i} />}
			{i % 3 === 1 && <Sac p={[0.05, 2.0, 0.6]} c={COUL[(i + 4) % 7]} />}
		</group>);});
	return (<group position={[X, 0, 0]}>
		<Eclairage fond="#cfd6e4" l={l} p={p} h={h} hemi={["#fff4e6", "#e8d9b8", 1.05]} lampes={[[-14, 5.2, 0], [0, 5.2, 0], [14, 5.2, 0], [-8, 5.2, -6], [8, 5.2, -6]]} pf={28} />
		<Coque l={l} p={p} h={h} fond="#3fb8e8" bas="#ffd23a" hb={3.2} lis="#58b84a" lat="#ffd9a0" lbas="#ff8a5a" sansFond />
		<SolPlan l={l} p={p} tex={damier("#fff0c0", "#a8dcf0", l, p, 2.5)} cle="sol-mat" />
		<Neons y={h - 0.12} xs={[-14, 0, 14]} zs={[-2, 5]} />
		{/* mur du fond coupé par la porte : à gauche, à droite, linteau */}
		{[-1, 1].map((k) => <group key={k}>
			<B p={[k * (1.35 + 10.325), h / 2, zf - 0.15]} s={[20.65, h, 0.3]} c="#3fb8e8" r={0.95} /><B p={[k * (1.35 + 10.325), 1.6, zf + 0.04]} s={[20.65, 3.2, 0.1]} c="#ffd23a" r={0.7} /><B p={[k * (1.35 + 10.325), 3.2, zf + 0.06]} s={[20.65, 0.16, 0.14]} c="#58b84a" />
			<B p={[k * (1.35 + 10.325), 0.2, zf + 0.1]} s={[20.65, 0.4, 0.14]} c="#c9a020" /></group>)}
		<B p={[0, 4.4 + (h - 4.4) / 2 + 0.1, zf - 0.15]} s={[2.7, h - 4.5, 0.3]} c="#3fb8e8" r={0.95} />
		{/* la porte : cadre, battant ou vide */}
		<B p={[-1.28, 2.2, zf + 0.0]} s={[0.22, 4.5, 0.4]} c="#fbf7ee" ombre={false} /><B p={[1.28, 2.2, zf + 0.0]} s={[0.22, 4.5, 0.4]} c="#fbf7ee" ombre={false} /><B p={[0, 4.4, zf + 0.0]} s={[2.78, 0.22, 0.4]} c="#fbf7ee" ombre={false} />
		{!arr && <group position={[0, 0, zf + 0.12]}>
			<R p={[0, 2.0, 0]} s={[1.92, 4.0, 0.16]} c="#ff7a3a" a={0.05} r={0.6} /><C p={[0, 3.0, 0.1]} r={0.5} h={0.06} c="#bfe2f7" n={20} rot={[PI / 2, 0, 0]} rug={0.2} /><C p={[0, 3.0, 0.09]} r={0.6} h={0.05} c="#fbf7ee" n={20} rot={[PI / 2, 0, 0]} />
			<S p={[0.7, 1.95, 0.22]} r={0.14} c="#ffd23a" rug={0.3} /><B p={[0, 0.3, 0.1]} s={[1.7, 0.6, 0.03]} c="#c8553d" ombre={false} />
			<Disque p={[-0.4, 1.3, 0.1]} r={0.4} c="#ffd23a" /><Disque p={[-0.55, 1.35, 0.11]} r={0.07} c="#1c1b22" /><Disque p={[-0.25, 1.35, 0.11]} r={0.07} c="#1c1b22" /><B p={[-0.4, 1.15, 0.11]} s={[0.3, 0.05, 0.01]} c="#e8343a" ombre={false} />
			{[[0.3, 1.1], [0.6, 0.8], [0.3, 0.6], [-0.5, 0.7]].map(([x, y], i) => <Disque key={i} p={[x, y, 0.1]} r={0.2} c={COUL[(i * 2) % 7]} />)}
		</group>}
		{arr && <>
			{/* l'intérieur de la classe, entrevu dans l'embrasure */}
			<group position={[0, 0, zf - 8]}>
				<Sol p={[0, 0.01, 0]} s={[30, 16]} c="#d9a060" /><B p={[0, 3.5, -8.1]} s={[30, 7, 0.3]} c="#e8c870" /><B p={[-15.1, 3.5, 0]} s={[0.3, 7, 16]} c="#9fd488" /><B p={[15.1, 3.5, 0]} s={[0.3, 7, 16]} c="#f0a0b8" /><mesh position={[0, 7, 0]} rotation={[PI / 2, 0, 0]} material={mat("#cfc8b8", 1)}><planeGeometry args={[30, 16]} /></mesh>
				<Fen p={[-4, 4.2, -7.9]} l={5} h={3.2} /><pointLight position={[0, 5, 0]} color="#ffe6b0" intensity={25} distance={26} decay={1.4} />
				{[-4, 0, 4].flatMap((x) => [-2, 2].map((z) => <group key={`${x}${z}`} position={[x, 0, z]}><R p={[0, 1.0, 0]} s={[2.2, 0.12, 1.4]} c={COUL[(x + z + 12) % 7]} a={0.03} />{[-1, 1].map((q) => <B key={q} p={[q * 0.9, 0.5, 0]} s={[0.08, 1.0, 1.1]} c="#8a8f9a" />)}</group>))}
				<R p={[-12, 2.0, -7.4]} s={[4, 4.0, 1.0]} c="#e4bd7e" a={0.05} /><Livres p={[-12, 2.6, -7.1]} n={7} l={3.4} h={1.0} k={5} /><Livres p={[-12, 1.4, -7.1]} n={6} l={3.4} h={1.0} k={2} />
				<Disque p={[6, 0.03, -3]} r={3.0} c="#ff5c8a" rot={[-PI / 2, 0, 0]} /><Disque p={[6, 0.04, -3]} r={2.0} c="#ffd23a" rot={[-PI / 2, 0, 0]} />
			</group>
			{/* le battant arraché : à plat devant, charnières tordues, éclats */}
			<group position={[2.6, 0.22, 0.8]} rotation={[-PI / 2 + 0.06, 0.45, 0.06]}>
				<R p={[0, 0, 0]} s={[1.92, 4.0, 0.16]} c="#ff7a3a" a={0.05} r={0.6} /><C p={[0, 1.0, 0.1]} r={0.5} h={0.06} c="#bfe2f7" n={20} rot={[PI / 2, 0, 0]} rug={0.2} /><C p={[0, 1.0, 0.09]} r={0.6} h={0.05} c="#fbf7ee" n={20} rot={[PI / 2, 0, 0]} />
				<S p={[0.7, 0.0, 0.22]} r={0.14} c="#ffd23a" rug={0.3} /><Disque p={[-0.4, -0.7, 0.1]} r={0.4} c="#ffd23a" /><Disque p={[-0.55, -0.65, 0.11]} r={0.07} c="#1c1b22" /><Disque p={[-0.25, -0.65, 0.11]} r={0.07} c="#1c1b22" />
				{[1.5, 0, -1.5].map((y, i) => <group key={i} position={[-0.98, y, 0.0]} rotation={[0, 0.3 * (i + 1), 0.2]}><B p={[-0.15, 0, 0]} s={[0.3, 0.5, 0.06]} c="#9aa3ae" /><C p={[-0.3, 0, 0]} r={0.06} h={0.5} c="#6a6f7a" n={6} /></group>)}
				{[[-0.95, 1.9], [-1.0, 0.6], [-0.9, -1.0], [-1.0, -1.9]].map(([x, y], i) => <B key={i} p={[x, y, -0.04]} s={[0.35, 0.3 + (i % 2) * 0.2, 0.1]} c="#c8844a" rot={[0, 0, 0.4 * (i - 1.5)]} />)}
			</group>
			<Gravats p={[-1.4, 0.03, zf + 1.6]} n={16} r={1.5} t={[0.1, 0.4]} cs={["#c8844a", "#b9783e", "#e4bd7e", "#ff7a3a", "#d9d4c6"]} k={7} />
			<Gravats p={[2.0, 0.03, -0.6]} n={16} r={2.4} t={[0.08, 0.35]} cs={["#c8844a", "#b9783e", "#e4bd7e", "#ff7a3a", "#d9d4c6"]} k={9} />
			{[[-1.28, 3.4], [-1.2, 1.6], [1.3, 3.0]].map(([x, y], i) => <B key={i} p={[x + (i < 2 ? 0.35 : -0.3), y, zf + 0.35]} s={[0.12, 0.7 + i * 0.2, 0.1]} c="#e4bd7e" rot={[0, 0.5 * i, 0.7 - i * 0.5]} />)}
		</>}
		<Aff p={[0, 5.5, zf + 0.2]} l={6.4} h={1.3} t={["CLASSE DES PETITS"]} f="#ff5c8a" e="#ffffff" k="petits" px={[800, 160]} />
		<Disque p={[-4.4, 5.5, zf + 0.22]} r={0.6} c="#58b84a" /><Disque p={[4.4, 5.5, zf + 0.22]} r={0.6} c="#58b84a" />
		{/* porte-manteaux bas, bancs et chaussons de chaque côté */}
		{rack(-1)}{rack(1)}
		{[-1, 1].map((k) => <group key={k} position={[k * 11.6, 0, zf + 1.1]} scale={0.5}>
			<R p={[0, 0.9, 0]} s={[17, 0.14, 1.0]} c="#b9783e" a={0.04} />{[-7.5, -2.5, 2.5, 7.5].map((x) => <B key={x} p={[x, 0.45, 0]} s={[0.2, 0.9, 0.8]} c="#8a5a2a" />)}
			<B p={[0, 0.3, 0.1]} s={[16.6, 0.1, 0.9]} c="#c9a070" />
			{Array.from({length: 14}, (_, i) => <group key={i} position={[-7.8 + i * 1.2, 0, 0.1]}><R p={[0, 0.43, 0]} s={[0.4, 0.26, 0.8]} c={COUL[(i + 2) % 7]} a={0.1} /><R p={[0.45, 0.43, 0]} s={[0.4, 0.26, 0.8]} c={COUL[(i + 2) % 7]} a={0.1} />
				{i % 2 === 0 && <R p={[0.22, 1.2, 0]} s={[0.45, 0.6, 0.4]} c={COUL[(i + 5) % 7]} a={0.1} />}</group>)}
		</group>)}
		{/* dessins d'enfants sur une ficelle, guirlandes, mobiles */}
		{[-1, 1].map((k) => <group key={k}>{Array.from({length: 8}, (_, i) => <group key={i} position={[k * (3.8 + i * 2.35), 5.9 - Math.sin(i / 7 * PI) * 0.2, zf + 0.25]} rotation={[0, 0, (rnd(i, k + 3) - 0.5) * 0.2]}>
			<Plaque pos={[0, 0, 0]} l={1.7} h={2.1} tex={gribouillage(i + (k > 0 ? 3 : 0))} cle={`grib-${i}-${k}`} ep={0.03} /><B p={[0, 1.1, 0.04]} s={[0.12, 0.26, 0.04]} c="#e8343a" ombre={false} /></group>)}
		</group>)}
		<Guirlande a={[-21, 6.6, zf + 0.3]} b={[-3.4, 6.6, zf + 0.3]} sag={0.7} n={12} couleurs={COUL} /><Guirlande a={[3.4, 6.6, zf + 0.3]} b={[21, 6.6, zf + 0.3]} sag={0.7} n={12} couleurs={COUL} />
		{[[-12, 6.2, -3], [-3, 6.1, -2], [9, 6.2, -3], [16, 6.0, -4], [-17, 6.2, -1]].map(([x, y, z], i) => <group key={i} position={[x, y, z]}><C p={[0, 0.5, 0]} r={0.015} h={1.0} c="#2a2a33" n={4} /><S p={[0, -0.2, 0]} r={0.4} c={COUL[i % 7]} s={[1, 1, 1]} /><S p={[0.4, -0.9, 0]} r={0.3} c={COUL[(i + 3) % 7]} /></group>)}
		{/* murs latéraux : affiches, calendrier, lettres, issue de secours */}
		<group position={[-l / 2 + 0.12, 0, 0]} rotation={[0, PI / 2, 0]}>
			<Aff p={[-6, 4.2, 0.1]} l={4.4} h={3.2} t={["LES SAISONS", "été · automne", "hiver · printemps"]} f="#fff3d6" e="#c8553d" k="saisons" px={[440, 320]} />
			<Aff p={[-1, 4.2, 0.1]} l={3.2} h={3.2} t={["BIENVENUE !"]} f="#58b84a" e="#ffffff" k="bienv" px={[320, 320]} />
			<Aff p={[4.5, 4.4, 0.1]} l={3.6} h={3.0} t={["LA MÉTÉO", "du jour"]} f="#bfe6ff" e="#1d5ea8" k="meteo" px={[360, 300]} />
			<Aff p={[-7.8, 1.9, 0.1]} l={1.6} h={0.9} t={["SORTIE"]} f="#2f9a4a" e="#ffffff" cadre={false} k="sortie-m" emis={0.7} px={[300, 110]} />
			{[0, 1, 2, 3, 4].map((i) => <R key={i} p={[-5.5 + i * 2.2, 1.2, 0.5]} s={[1.6, 2.2, 0.8]} c={COUL[i % 7]} a={0.1} />)}
		</group>
		<group position={[l / 2 - 0.12, 0, 0]} rotation={[0, -PI / 2, 0]}>
			{Array.from({length: 10}, (_, i) => <Plaque key={i} pos={[-6 + i * 1.4, 4.4 + (i % 2) * 0.2, 0.1]} l={1.3} h={1.5} tex={affiche(["PETITE SECTION"[i] === " " ? "·" : "PETITE SECTION"[i]], COUL[i % 7], "#ffffff", 200, 220, false)} cle={`lettre-${i}`} ep={0.05} />)}
			<Aff p={[-9, 3.6, 0.1]} l={3.6} h={3.0} t={["LES ANIMAUX", "de la ferme"]} f="#ffe27a" e="#7a4a2a" k="ferme" px={[360, 300]} />
			<Aff p={[7, 3.4, 0.1]} l={4.0} h={3.0} t={["CALENDRIER", "décembre"]} f="#ffffff" e="#e8343a" k="calend" px={[400, 300]} />
			<R p={[-2, 0.9, 0.7]} s={[3.2, 1.8, 1.4]} c="#58b84a" a={0.15} /><C p={[-2, 1.85, 0.7]} r={0.9} h={0.12} c="#2f8f36" n={4} />
			{[[-2.6, 2.0, "#e8343a"], [-1.8, 2.1, "#ffd23a"], [-2.1, 2.0, "#3f8fe0"], [-1.3, 2.0, "#ff8a1f"], [-3.0, 1.9, "#b06cff"]].map(([x, y, c], i) => <S key={i} p={[x as number, (y as number) + 0.1, 0.4 + (i % 2) * 0.5]} r={0.38} c={c as string} />)}
		</group>
		{/* tapis rond devant la porte, chaises de petits */}
		<Disque p={[0, 0.03, -1.5]} r={5.2} c="#e8343a" rot={[-PI / 2, 0, 0]} s={[1.5, 1, 1]} /><Disque p={[0, 0.035, -1.5]} r={4.2} c="#ffd23a" rot={[-PI / 2, 0, 0]} s={[1.5, 1, 1]} /><Disque p={[0, 0.04, -1.5]} r={3.2} c="#3f8fe0" rot={[-PI / 2, 0, 0]} s={[1.5, 1, 1]} /><Disque p={[0, 0.045, -1.5]} r={2.2} c="#58b84a" rot={[-PI / 2, 0, 0]} s={[1.5, 1, 1]} />
		{[[-15, 3], [-12.8, 4.2], [14, 3.4], [16.4, 2.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]} rotation={[0, i * 0.7, 0]} scale={0.6}><ChaiseE p={[0, 0, 0]} c={COUL[(i * 2) % 7]} /></group>)}
		<group position={[18, 0, 4]}><R p={[0, 0.7, 0]} s={[3.0, 1.4, 2.0]} c="#2fb7a6" a={0.1} />{[[-0.8, 0], [0, 0.4], [0.9, -0.2], [-0.3, -0.5], [0.4, 0.5]].map(([x, z], i) => <S key={i} p={[x, 1.65, z]} r={0.35} c={COUL[(i * 3) % 7]} />)}<B p={[0.6, 1.6, 0.6]} s={[0.6, 0.6, 0.6]} c="#ffd23a" rot={[0.3, 0.4, 0]} /></group>
		<Plante p={[-20.2, 0, 6]} s={0.9} pot="#e8553a" />
	</group>);
};


// ================================================================ 6. LA FÊTE FORAINE (crépuscule)
export const FETE_X = 2500;
const COUL_F = ["#e8343a", "#ffd23a", "#3f8fe0", "#2fb7a6", "#ff8a1f", "#b06cff", "#ff5c8a", "#58b84a"];
const ciel_fete = () => toile("ciel-fete", 8, 256, (g) => {
	const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "#120e3c"); d.addColorStop(0.4, "#3c2478"); d.addColorStop(0.72, "#c4527a"); d.addColorStop(1, "#ffa868");
	g.fillStyle = d; g.fillRect(0, 0, 8, 256);
});
const q = new THREE.Quaternion(), vA = new THREE.Vector3(), vB = new THREE.Vector3(), vUp = new THREE.Vector3(0, 1, 0);
/** Barre cylindrique entre deux points. */
const Barre: React.FC<{a: V3; b: V3; r?: number; c: string; e?: number; n?: number}> = ({a, b, r = 0.12, c, e = 0, n = 8}) => {
	vA.set(...a); vB.set(...b); const d = vB.clone().sub(vA), len = d.length();
	q.setFromUnitVectors(vUp, d.normalize());
	return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q.clone()} material={mat(c, 0.6, e)} castShadow><cylinderGeometry args={[r, r, len, n]} /></mesh>;
};
const Ampoule: React.FC<{p: V3; c: string; r?: number}> = ({p, c, r = 0.2}) => <mesh position={p}><sphereGeometry args={[r, 8, 6]} /><meshBasicMaterial color={c} /></mesh>;
const Peluche: React.FC<{p: V3; t: "ours" | "licorne" | "chat" | "grenouille" | "canard" | "lapin"; c?: string; s?: number; rot?: number}> = ({p, t, c, s = 1, rot = 0}) => {
	const col = c ?? {ours: "#b9783e", licorne: "#ffffff", chat: "#ff8a1f", grenouille: "#58b84a", canard: "#ffd23a", lapin: "#ff9ac8"}[t];
	const clair = plusClair(col, 1.25);
	return (<group position={p} scale={s * 0.55} rotation={[0, rot, 0]}>
		<S p={[0, 0.5, 0]} r={0.5} c={col} s={[1, 1.1, 0.9]} /><S p={[0, 1.2, 0.05]} r={0.48} c={col} />
		{(t === "ours" || t === "chat" || t === "licorne") && [-1, 1].map((k) => <S key={k} p={[k * 0.34, t === "chat" ? 1.65 : 1.58, 0]} r={t === "chat" ? 0.17 : 0.2} c={t === "licorne" ? "#ffc0e0" : col} s={t === "chat" ? [1, 1.6, 0.6] : [1, 1, 0.7]} />)}
		{t === "lapin" && [-1, 1].map((k) => <S key={k} p={[k * 0.2, 1.95, 0]} r={0.16} c={col} s={[0.7, 3, 0.6]} />)}
		{t === "grenouille" && [-1, 1].map((k) => <S key={k} p={[k * 0.28, 1.6, 0.1]} r={0.22} c={col} />)}
		<S p={[0, 1.08, 0.38]} r={0.2} c={t === "canard" ? "#ff8a1f" : clair} s={[1.1, 0.8, 0.8]} />
		{[-1, 1].map((k) => <group key={k}><S p={[k * 0.18, 1.32, 0.4]} r={0.085} c="#ffffff" /><S p={[k * 0.18, 1.32, 0.46]} r={0.05} c="#1c1b22" /></group>)}
		<S p={[0, 1.15, 0.55]} r={0.05} c="#2a1a1a" />
		{t === "licorne" && <><mesh position={[0, 1.85, 0.12]} material={mat("#ffd23a", 0.3, 0.3)} castShadow><coneGeometry args={[0.1, 0.55, 8]} /></mesh>
			{[0, 1, 2, 3].map((i) => <S key={i} p={[0, 1.55 - i * 0.28, -0.35 - i * 0.04]} r={0.2} c={["#ff5c8a", "#b06cff", "#3f8fe0", "#2fb7a6"][i]} />)}<S p={[0, 0.35, -0.5]} r={0.25} c="#ff5c8a" /></>}
		{(t === "ours" || t === "canard" || t === "lapin" || t === "chat") && <><S p={[0, 0.3, -0.45]} r={t === "lapin" ? 0.2 : 0.12} c={clair} /></>}
		{[-1, 1].map((k) => <S key={k} p={[k * 0.55, 0.65, 0.12]} r={0.2} c={col} s={[0.8, 1.4, 0.8]} />)}
		{[-1, 1].map((k) => <S key={k} p={[k * 0.28, 0.08, 0.2]} r={0.2} c={col} s={[1, 0.8, 1.3]} />)}
	</group>);
};
const TYPES = ["licorne", "ours", "chat", "licorne", "grenouille", "canard", "lapin", "licorne"] as const;
const PCOL: Record<string, string[]> = {licorne: ["#ffffff", "#ffc0e0", "#d9c0ff", "#bfeaff"], ours: ["#b9783e", "#e8a860", "#8a5a2a"], chat: ["#ff8a1f", "#9aa3ae", "#2a2a33", "#ffffff"], grenouille: ["#58b84a"], canard: ["#ffd23a"], lapin: ["#ff9ac8", "#ffffff", "#bfeaff"]};
const Auvent: React.FC<{p: V3; l: number; pr: number; h: number; c1: string; c2?: string}> = ({p, l, pr, h, c1, c2 = "#ffffff"}) => {
	const n = Math.round(l / 1.1), w = l / n;
	return (<group position={p}>
		{Array.from({length: n}, (_, i) => <group key={i}><B p={[-l / 2 + w * (i + 0.5), h, 0]} s={[w, 0.18, pr]} c={i % 2 ? c2 : c1} rot={[0.3, 0, 0]} r={0.9} />
			<mesh position={[-l / 2 + w * (i + 0.5), h - 0.95, pr / 2 - 0.1]} rotation={[0, 0, PI]} material={mat(i % 2 ? c2 : c1, 0.9)} castShadow><coneGeometry args={[w * 0.58, 0.9, 3]} /></mesh></group>)}
	</group>);
};
const Cloche: React.FC<{p: V3}> = ({p}) => {
	const geo = React.useMemo(() => new THREE.LatheGeometry([[1.5, 0], [1.42, 0.3], [1.1, 1.1], [0.85, 1.8], [0.5, 2.3], [0.15, 2.55], [0.0, 2.6]].map(([x, y]) => new THREE.Vector2(x, y)), 28), []);
	return (<group position={p}><mesh geometry={geo} material={new THREE.MeshStandardMaterial({color: "#ffcf3a", roughness: 0.25, metalness: 0.4, emissive: "#a06a00", emissiveIntensity: 0.4, side: THREE.DoubleSide})} castShadow />
		<S p={[0, 0.0, 0]} r={0.45} c="#c8921a" rug={0.3} /><B p={[0, 2.85, 0]} s={[0.3, 0.5, 0.3]} c="#8a8f9a" /><S p={[0, 3.15, 0]} r={0.25} c="#c8921a" /></group>);
};
const mat_force = () => toile("mat-force2", 320, 1100, (g) => {
	g.fillStyle = "#1c1b22"; g.fillRect(0, 0, 320, 1100);
	const d = g.createLinearGradient(0, 1100, 0, 0); d.addColorStop(0, "#58b84a"); d.addColorStop(0.35, "#ffd23a"); d.addColorStop(0.7, "#ff8a1f"); d.addColorStop(1, "#e8343a");
	g.fillStyle = d; g.fillRect(110, 20, 100, 1060); g.textBaseline = "middle"; g.textAlign = "center";
	for (let i = 0; i <= 10; i++) {const y = 1060 - i * 100; g.fillStyle = "#ffffff"; g.fillRect(100, y, 120, 6); g.font = `900 52px ${ECRIT}`; g.fillText(String(i * 10), 50, y - 30); for (let j = 1; j < 5; j++) g.fillRect(120, y - j * 20, 80, 3);}
	g.font = `900 30px ${ECRIT}`; g.fillStyle = "#ffd23a";
	([["NUL", 0.12], ["FAIBLE", 0.34], ["COSTAUD", 0.6], ["CHAMPION", 0.9]] as [string, number][]).forEach(([t, k]) => g.fillText(t, 268, 1060 - k * 1060, 96));
});
const Marteau: React.FC<{cloche: boolean; t: number}> = ({cloche, t}) => (<group position={[0, 0, -4]}>
	{/* estrade rayée, marche, tapis */}
	<R p={[0, 0.3, 0]} s={[11, 0.6, 7.4]} c="#c8333a" a={0.06} />{Array.from({length: 11}, (_, i) => <B key={i} p={[-5 + i, 0.62, 3.65]} s={[0.5, 0.05, 0.12]} c="#ffffff" ombre={false} />)}
	<R p={[0, 0.15, 4.4]} s={[7, 0.3, 1.4]} c="#a82a30" a={0.05} /><Sol p={[0, 0.62, 0.3]} s={[10.4, 6.8]} c="#6a2a4a" />
	{[-5.2, 5.2].map((x) => <group key={x}><Barre a={[x, 0.6, 3.4]} b={[x, 2.4, 3.4]} c="#ffd23a" r={0.12} />{[0.8, 1.6].map((y) => <Barre key={y} a={[x, y + 0.6, 3.4]} b={[x, y + 0.6, -3]} c="#ffd23a" r={0.08} />)}</group>)}
	<Barre a={[-5.2, 2.4, 3.4]} b={[5.2, 2.4, 3.4]} c="#ffd23a" r={0.1} />
	<R p={[0, 1.25, -1.6]} s={[3.2, 1.2, 2.6]} c="#2a4aa8" a={0.1} /><C p={[0, 1.9, -1.6]} r={1.05} h={0.3} c="#d4382a" n={24} /><C p={[0, 2.05, -1.6]} r={0.7} h={0.1} c="#ffffff" n={24} />
	<Plaque pos={[0, 1.15, -0.28]} l={3.0} h={0.9} tex={affiche(["TAPE FORT !"], "#ffd23a", "#c8333a", 400, 130, false)} cle="tapefort" ep={0.05} emis={0.5} />
	<group position={[3.6, 0.95, 1.6]} rotation={[0, -0.3, 0.55]} scale={0.42}>
		<C p={[0, 0, 0]} r={0.75} h={2.4} c="#d4382a" n={16} rot={[0, 0, PI / 2]} /><C p={[-1.2, 0, 0]} r={0.8} h={0.2} c="#ffd23a" n={16} rot={[0, 0, PI / 2]} /><C p={[1.2, 0, 0]} r={0.8} h={0.2} c="#ffd23a" n={16} rot={[0, 0, PI / 2]} />
		<C p={[0, 0, 0]} r={0.77} h={0.4} c="#ffffff" n={16} rot={[0, 0, PI / 2]} /><C p={[0, 2.6, 0]} r={0.2} h={5.2} c="#b9783e" n={10} /><S p={[0, 5.3, 0]} r={0.3} c="#8a5a2a" />
	</group>
	{cloche ? (<group position={[0, 0.6, -6.5]}>
		{/* le mât : large panneau gradué lisible, montants à ampoules, portique, cloche dorée, grande enseigne */}
		<B p={[0, 9.5, -0.5]} s={[6.2, 19, 0.5]} c="#2a2a55" />
		<Plaque pos={[0, 9.2, -0.12]} l={3.4} h={12.1} tex={mat_force()} cle="matforce2" ep={0.06} emis={0.45} />
		{[-3.0, 3.0].map((x) => <group key={x}><C p={[x, 9.0, 0.2]} r={0.3} h={18} c="#ffd23a" n={10} />{Array.from({length: 19}, (_, i) => <Ampoule key={i} p={[x * 1.12, 0.5 + i * 0.95, 0.6]} c={COUL_F[(i + Math.floor(t * 3) + (x > 0 ? 3 : 0)) % 8]} r={0.21} />)}</group>)}
		<R p={[0, 3.1, 0.35]} s={[1.2, 0.8, 0.5]} c="#ffd23a" a={0.12} />
		<B p={[0, 18.3, 0.3]} s={[6.8, 0.6, 0.8]} c="#2a2a55" />
		<group position={[0, 15.3, 0.4]} scale={1.45}><Cloche p={[0, 0, 0]} /></group>
		<Plaque pos={[0, 21.2, 0.3]} l={9.4} h={2.8} tex={affiche(["TAPE FORT !"], "#e8343a", "#ffd23a", 1000, 300, false)} cle="tapefort-big" ep={0.2} emis={1.0} />
		{Array.from({length: 17}, (_, i) => <Ampoule key={i} p={[-4.6 + i * 0.575, 23.0 + Math.sin(i / 16 * PI) * 1.0, 0.7]} c={COUL_F[(i + Math.floor(t * 3)) % 8]} r={0.24} />)}
		<S p={[0, 24.6, 0.3]} r={0.6} c="#ffd23a" e={0.8} />{Array.from({length: 6}, (_, i) => <mesh key={i} position={[Math.sin(i * 1.047) * 0.95, 24.6 + Math.cos(i * 1.047) * 0.95, 0.3]} rotation={[0, 0, -i * 1.047]} material={mat("#ffd23a", 0.4, 0.8)}><coneGeometry args={[0.3, 0.9, 4]} /></mesh>)}
	</group>) : (<group position={[0, 0.6, -6.5]}>
		{/* le mât est arraché : souche éclatée, panneau déchiré, enseigne tordue, fils pendants, ampoules et éclats au sol */}
		<Disque p={[0, 0.03, 0.4]} r={5.5} c="#2a1e1e" rot={[-PI / 2, 0, 0]} s={[1.2, 1, 1]} />
		<B p={[0, 2.6, -0.5]} s={[6.2, 5.2, 0.5]} c="#2a2a55" /><Plaque pos={[0, 3.0, -0.2]} l={3.4} h={4.2} tex={mat_force()} cle="matforce2" ep={0.06} emis={0.45} />
		<C p={[-3.0, 2.8, 0.2]} r={0.3} h={5.6} c="#ffd23a" n={10} /><C p={[3.0, 2.0, 0.2]} r={0.3} h={4.0} c="#ffd23a" n={10} rot={[0, 0, -0.18]} />
		{[[-2.6, 5.6, 0.3, 0.5], [-1.4, 6.2, 0.3, -0.5], [-0.2, 5.5, 0.3, 0.8], [1.1, 6.0, 0.3, -0.7], [2.4, 5.4, 0.3, 0.4], [-2.0, 7.0, 0.3, 0.2], [0.6, 7.2, 0.3, -0.3]].map(([x, y, z, rz], i) => <B key={i} p={[x, y, z]} s={[0.55, 1.4 + (i % 3) * 0.7, 0.55]} c={i % 2 ? "#e8343a" : "#ffd23a"} rot={[0.15, 0.4 * i, rz]} />)}
		{[[-3.0, 5.8], [1.0, 7.4], [3.0, 4.2]].map(([x, y], i) => <Guirlande key={i} a={[x, y, 0.6]} b={[x + (i - 1) * 3.2, 0.5, 4.0 + i]} sag={0.4} n={7} type="ampoules" couleurs={COUL_F} r={0.2} />)}
		<group position={[3.8, 0.4, 3.8]} rotation={[-PI / 2 + 0.1, 0.5, 0.15]}><Plaque pos={[0, 0, 0]} l={6.4} h={1.9} tex={affiche(["TAPE FORT !"], "#e8343a", "#ffd23a", 1000, 300, false)} cle="tapefort-big" ep={0.2} emis={0.4} /></group>
		<Gravats p={[0, 0.05, 2.5]} n={60} r={6.5} t={[0.2, 0.9]} cs={["#2a2a55", "#ffd23a", "#e8343a", "#b9783e", "#ffffff", "#c8921a"]} k={11} />
		{[[-2.4, 3.4], [2.8, 2.4], [-0.5, 4.8], [4.0, 5.2], [-3.8, 1.2], [1.4, 6.2]].map(([x, z], i) => <Ampoule key={i} p={[x, 0.22, z]} c={COUL_F[i % 8]} r={0.22} />)}
		{[0, 1, 2].map((i) => <mesh key={i} position={[-0.6 + i * 0.9, 3.0 + i * 1.4, 1.0]}><sphereGeometry args={[1.3 + i * 0.4, 12, 8]} /><meshBasicMaterial color="#c8c0d8" transparent opacity={0.09} depthWrite={false} /></mesh>)}
	</group>)}
</group>);
const StandPeluches: React.FC<{p: V3}> = ({p}) => (<group position={p} scale={0.78}>
	<B p={[0, 3.2, -2.9]} s={[10.4, 6.4, 0.3]} c="#3f8fe0" />{[-5.1, 5.1].map((x) => <B key={x} p={[x, 3.2, -0.5]} s={[0.3, 6.4, 5.0]} c="#2f6fb8" />)}
	<R p={[0, 0.9, 1.5]} s={[10.4, 1.8, 1.4]} c="#ffd23a" a={0.08} /><B p={[0, 1.85, 1.5]} s={[10.8, 0.14, 1.8]} c="#e8343a" />
	<Auvent p={[0, 0, -0.5]} l={11} pr={6.4} h={6.4} c1="#e8343a" />
	{[-5.2, 5.2].map((x) => <C key={x} p={[x, 3.2, 2.0]} r={0.2} h={6.4} c="#ffd23a" n={8} />)}
	<Plaque pos={[0, 8.0, 0.6]} l={9.4} h={1.7} tex={affiche(["PELUCHES ★ GAGNE !"], "#b06cff", "#ffffff", 1000, 180, false)} cle="peluches-sign" ep={0.12} emis={0.8} />
	{Array.from({length: 22}, (_, i) => <Ampoule key={i} p={[-4.7 + i * 0.45, 7.0 + (i % 2) * 0.05, 0.9]} c={COUL_F[i % 8]} r={0.17} />)}
	{[2.6, 3.9, 5.2].map((y, ti) => (<group key={y}><B p={[0, y - 0.1, -1.2]} s={[10, 0.14, 3.2]} c="#e4bd7e" />{Array.from({length: 7 - (ti === 2 ? 1 : 0)}, (_, i) => {const t = TYPES[(i + ti * 3) % 8], cs = PCOL[t];
		return <Peluche key={i} p={[-4.3 + i * (8.6 / (6 - (ti === 2 ? 1 : 0))) + (ti % 2) * 0.3, y - 0.03, -1.1 + (i % 2) * 0.5]} t={t} c={cs[(i + ti) % cs.length]} s={0.95 + ((i * 7 + ti) % 4) * 0.17} rot={(i % 3 - 1) * 0.25} />;})}</group>))}
	{Array.from({length: 7}, (_, i) => <Peluche key={i} p={[-4.2 + i * 1.4, 1.95, 1.4 + (i % 2) * 0.1]} t={TYPES[(i * 3) % 8]} c={PCOL[TYPES[(i * 3) % 8]][i % PCOL[TYPES[(i * 3) % 8]].length]} s={0.9 + (i % 3) * 0.2} rot={(i % 3 - 1) * 0.4} />)}
	{[[-2.5, 0], [3.1, 0.2], [-0.5, 0.5]].map(([x, z], i) => <Peluche key={i} p={[x, 4.9, z + 1.6]} t="licorne" c={["#ffffff", "#ffc0e0", "#d9c0ff"][i]} s={2.1} rot={(i - 1) * 0.3} />)}
	{Array.from({length: 13}, (_, i) => <Peluche key={i} p={[-6.2 + (i % 5) * 1.2 - Math.floor(i / 5) * 0.2 + (i > 9 ? 12 : 0), 0.35 * Math.floor(i / 5) * 0 + 0.15, 3.3 + Math.floor(i / 5) * 0.9 + (i % 2) * 0.3]} t={TYPES[(i * 5 + 1) % 8]} c={PCOL[TYPES[(i * 5 + 1) % 8]][i % PCOL[TYPES[(i * 5 + 1) % 8]].length]} s={1.0 + (i % 3) * 0.25} rot={i * 0.7} />)}
	{[-4.4, -2.2, 0, 2.2, 4.4].map((x, i) => <group key={x} position={[x, 5.6, 2.1]}><C p={[0, 0.3, 0]} r={0.01} h={1.0} c="#2a2a33" n={3} /><Peluche p={[0, -1.2, 0]} t={(["licorne", "ours", "licorne", "chat", "grenouille"] as const)[i]} c={PCOL[(["licorne", "ours", "licorne", "chat", "grenouille"] as const)[i]][0]} s={1.2} /></group>)}
	{Array.from({length: 8}, (_, i) => <group key={i} position={[-5.8 + i * 1.65, 7.4 + (i % 3) * 0.5, 2.4]}><S p={[0, 0, 0]} r={0.55} c={COUL_F[i % 8]} s={[1, 1.15, 1]} rug={0.3} /><C p={[0, -1.2, 0]} r={0.01} h={1.4} c="#ffffff" n={3} /></group>)}
</group>);
type TS = "tir" | "peche" | "chamboule" | "crepes" | "confiseries" | "loterie" | "barbe";
const SDEF: Record<TS, {c: string; titre: string; mur: string}> = {
	tir: {c: "#e8343a", titre: "TIR AUX BALLONS", mur: "#ffe27a"}, peche: {c: "#2fb7a6", titre: "PÊCHE AUX CANARDS", mur: "#bfe6ff"}, chamboule: {c: "#ff8a1f", titre: "CHAMBOULE-TOUT", mur: "#ffd0e0"},
	crepes: {c: "#b06cff", titre: "CRÊPES & GAUFRES", mur: "#fff0c0"}, confiseries: {c: "#ff3a6a", titre: "POMMES D'AMOUR", mur: "#d9f2c0"}, loterie: {c: "#3f8fe0", titre: "GRANDE LOTERIE", mur: "#ffe27a"}, barbe: {c: "#ff5c8a", titre: "BARBE À PAPA", mur: "#fbf7ee"}};
/** Un stand de fête : fond, côtés, comptoir garni, auvent rayé, enseigne lumineuse, lots suspendus. Face vers +z. */
const StandF: React.FC<{p: V3; rot?: number; type: TS; w?: number; t: number}> = ({p, rot = 0, type, w = 8, t}) => {
	const d = SDEF[type], Y = 1.93;
	const lots = Array.from({length: 7}, (_, i) => {const x = -w / 2 + 1 + i * (w - 2) / 6; return (<group key={i} position={[x, 5.2, 2.3]}><C p={[0, 0.5, 0]} r={0.012} h={1.0} c="#2a2a33" n={3} />
		{i % 3 === 0 ? <Peluche p={[0, -0.9, 0]} t={i % 2 ? "licorne" : "ours"} c={i % 2 ? "#ffc0e0" : "#b9783e"} s={0.8} /> : i % 3 === 1 ? <S p={[0, -0.2, 0]} r={0.42} c={COUL_F[(i * 3) % 8]} s={[1, 1.15, 1]} rug={0.25} /> : <Peluche p={[0, -0.9, 0]} t={i % 2 ? "canard" : "chat"} s={0.8} />}</group>);});
	return (<group position={p} rotation={[0, rot, 0]} scale={0.78}>
		<B p={[0, 2.8, -2.4]} s={[w, 5.6, 0.3]} c={d.mur} />{[-1, 1].map((k) => <B key={k} p={[k * (w / 2), 2.8, -0.4]} s={[0.3, 5.6, 4.2]} c={plusFonce(d.mur, 0.9)} />)}
		<R p={[0, 0.9, 1.7]} s={[w, 1.8, 1.2]} c={d.c} a={0.08} /><B p={[0, 1.86, 1.7]} s={[w + 0.5, 0.14, 1.7]} c="#ffffff" />
		{[-1, 1].map((k) => <C key={k} p={[k * (w / 2 + 0.1), 3.4, 2.3]} r={0.18} h={6.8} c="#ffd23a" n={8} />)}
		<Auvent p={[0, 0, -0.2]} l={w + 1.2} pr={5.6} h={6.8} c1={d.c} />
		<Plaque pos={[0, 8.3, 0.9]} l={w - 0.4} h={1.8} tex={affiche([d.titre], d.c, "#ffffff", 1100, 230, false)} cle={`sf-${type}`} ep={0.12} emis={1.0} />
		{Array.from({length: Math.round(w * 2.4)}, (_, i) => <Ampoule key={i} p={[-w / 2 + 0.3 + i * (w - 0.6) / (Math.round(w * 2.4) - 1), 9.4, 1.0]} c={COUL_F[(i + Math.floor(t * 3)) % 8]} r={0.16} />)}
		{lots}
		{type === "tir" && <>{Array.from({length: 15}, (_, i) => <S key={i} p={[-w / 2 + 1.2 + (i % 5) * (w - 2.4) / 4, 2.6 + Math.floor(i / 5) * 1.05, -2.1]} r={0.4} c={COUL_F[(i * 3) % 8]} s={[1, 1.12, 0.6]} rug={0.25} />)}
			{[-2, 0, 2].map((x) => <group key={x} position={[x, Y + 0.1, 2.0]} rotation={[0, (x) * 0.05, 0]}><B p={[0, 0, 0]} s={[0.14, 0.14, 1.6]} c="#2a2a33" /><R p={[0, -0.12, 0.8]} s={[0.16, 0.4, 0.5]} c="#8a5a2a" a={0.04} /></group>)}
			{[-3, 3].map((x) => <R key={x} p={[x, Y + 0.12, 1.3]} s={[0.9, 0.2, 0.6]} c="#ffd23a" a={0.05} />)}</>}
		{type === "peche" && <><C p={[0, Y + 0.3, 1.5]} r={2.3} h={0.6} c="#3a8fe0" n={28} /><mesh position={[0, Y + 0.62, 1.5]} rotation={[-PI / 2, 0, 0]}><circleGeometry args={[2.1, 28]} /><meshStandardMaterial color="#5fd0ff" roughness={0.1} emissive="#2a7ac0" emissiveIntensity={0.5} /></mesh>
			{Array.from({length: 9}, (_, i) => {const a = i * 0.7 + t * 0.4, rr = 0.7 + (i % 3) * 0.45; return <group key={i} position={[Math.cos(a) * rr, Y + 0.85, 1.5 + Math.sin(a) * rr]}><S p={[0, 0, 0]} r={0.26} c="#ffd23a" s={[1.2, 0.9, 1]} /><S p={[0.15, 0.25, 0.05]} r={0.17} c="#ffd23a" /><mesh position={[0.32, 0.25, 0.05]} rotation={[0, 0, -PI / 2]} material={mat("#ff8a1f", 0.7)}><coneGeometry args={[0.07, 0.18, 6]} /></mesh></group>;})}
			{[1.6, 3.2].map((y, k) => <group key={y}><B p={[0, y, -2.0]} s={[w - 1, 0.12, 0.8]} c="#e4bd7e" />{Array.from({length: 6}, (_, i) => <R key={i} p={[-w / 2 + 1.2 + i * (w - 2.4) / 5, y + 0.4, -2.0]} s={[0.8, 0.7, 0.6]} c={COUL_F[(i + k * 3) % 8]} a={0.1} />)}</group>)}</>}
		{type === "chamboule" && <>{[0, 1, 2, 3].map((r) => Array.from({length: 4 - r}, (_, j) => <C key={`${r}${j}`} p={[(j - (3 - r) / 2) * 0.64, Y + 0.3 + r * 0.6, 1.0]} r={0.29} h={0.58} c={COUL_F[(r * 2 + j) % 8]} n={12} />))}
			{Array.from({length: 7}, (_, i) => <S key={i} p={[2.2 + (i % 3) * 0.55, Y + 0.3 + Math.floor(i / 3) * 0.5, 2.0 - (i % 2) * 0.3]} r={0.3} c={["#e8343a", "#ffd23a", "#3f8fe0"][i % 3]} />)}
			<Peluche p={[-w / 2 + 1.4, 1.6, -1.4]} t="licorne" c="#ffc0e0" s={1.7} /><Peluche p={[w / 2 - 1.4, 1.6, -1.4]} t="ours" s={1.7} /><Peluche p={[0, 3.6, -1.7]} t="licorne" c="#d9c0ff" s={1.9} /></>}
		{type === "crepes" && <><C p={[-1.8, Y + 0.12, 1.5]} r={1.3} h={0.2} c="#2a2a33" n={24} rug={0.3} /><C p={[-1.8, Y + 0.26, 1.5]} r={1.05} h={0.04} c="#e8c27a" n={24} /><C p={[1.4, Y + 0.25, 1.6]} r={0.55} h={0.5} c="#e8c27a" n={20} /><C p={[1.4, Y + 0.52, 1.6]} r={0.5} h={0.06} c="#5a3a1e" n={20} />
			{[2.6, 3.1, 3.4].map((x, i) => <C key={x} p={[x, Y + 0.3, 1.4 + (i % 2) * 0.3]} r={0.26} h={0.6} c={["#6a3a1e", "#c8102e", "#ffd23a"][i]} n={10} />)}<Plaque pos={[0, 4.2, -2.2]} l={5.0} h={3.0} tex={affiche(["MENU", "Sucre · 2 €", "Nutella · 3 €", "Confiture · 3 €", "Gaufre · 4 €"], "#fff7d6", "#5a2a8a", 500, 300, true)} cle="menu-crepes" ep={0.06} />
			<R p={[-3.0, Y + 0.3, 1.8]} s={[0.8, 0.5, 0.6]} c="#c9ced6" a={0.05} /></>}
		{type === "confiseries" && <><B p={[0, Y + 0.2, 1.7]} s={[5.4, 0.3, 1.1]} c="#8a5a2a" />{Array.from({length: 14}, (_, i) => <group key={i} position={[-2.4 + (i % 7) * 0.8, Y + 0.35, 1.45 + Math.floor(i / 7) * 0.5]}><C p={[0, 0.5, 0]} r={0.035} h={1.0} c="#e4bd7e" n={4} /><S p={[0, 1.1, 0]} r={0.36} c={i % 4 === 3 ? "#ffd0a0" : "#c8102e"} rug={0.15} /></group>)}
			{[-3.2, 3.2].map((x, k) => <group key={x}>{[0, 1].map((r) => <C key={r} p={[x, Y + 0.45 + r * 0.95, 1.6]} r={0.38} h={0.8} c={COUL_F[(k * 2 + r * 3 + 1) % 8]} n={12} rug={0.2} />)}</group>)}
			{[1.8, 3.2].map((y) => <B key={y} p={[0, y, -2.0]} s={[w - 1, 0.12, 0.8]} c="#e4bd7e" />)}{Array.from({length: 10}, (_, i) => <C key={i} p={[-3.4 + i * 0.75, 2.3 + (i % 2) * 1.4, -2.0]} r={0.3} h={0.8} c={COUL_F[(i + 2) % 8]} n={10} />)}
			{Array.from({length: 5}, (_, i) => <group key={i} position={[-2.8 + i * 1.4, 4.6, 0.2]}><C p={[0, -0.5, 0]} r={0.015} h={1.0} c="#ffffff" n={3} /><S p={[0, -1.1, 0]} r={0.5} c={COUL_F[(i * 3 + 1) % 8]} s={[1, 1, 0.25]} /></group>)}</>}
		{type === "loterie" && <><C p={[0, Y + 0.8, 1.6]} r={0.12} h={1.2} c="#8a8f9a" n={6} /><C p={[0, Y + 1.5, 1.6]} r={1.0} h={1.8} c="#ffd23a" n={16} rot={[0, 0, PI / 2]} rug={0.3} /><C p={[1.3, Y + 1.5, 1.6]} r={0.08} h={0.9} c="#3a3d48" n={6} rot={[0, 0, PI / 2]} /><S p={[1.8, Y + 1.5, 1.6]} r={0.2} c="#e8343a" />
			{Array.from({length: 12}, (_, i) => <B key={i} p={[-3.4 + (i % 6) * 0.45 - (i > 5 ? 0 : 0), Y + 0.1, 1.2 + Math.floor(i / 6) * 0.5]} s={[0.35, 0.05, 0.22]} c={["#ffffff", "#ffd23a", "#ff8ab0"][i % 3]} rot={[0, i * 0.5, 0]} />)}
			{[1.6, 3.0, 4.4].map((y, k) => <group key={y}><B p={[0, y, -2.0]} s={[w - 1, 0.12, 0.9]} c="#e4bd7e" />{Array.from({length: 5}, (_, i) => i % 2 ? <R key={i} p={[-3.2 + i * 1.6, y + 0.5, -2.0]} s={[0.9, 0.9, 0.7]} c={COUL_F[(i + k * 2) % 8]} a={0.1} /> : <Peluche key={i} p={[-3.2 + i * 1.6, y + 0.06, -2.0]} t={TYPES[(i + k) % 8]} c={PCOL[TYPES[(i + k) % 8]][0]} s={0.9} />)}</group>)}</>}
		{type === "barbe" && <><C p={[-1.5, Y + 0.3, 1.6]} r={0.95} h={0.5} c="#c9ced6" n={20} rug={0.3} />{[[0, 0, 1.0], [0.6, 0.3, 0.7], [-0.6, 0.35, 0.8], [0.1, 0.9, 0.5]].map(([x, y, r], i) => <S key={i} p={[-1.5 + x, Y + 0.9 + y, 1.6 + (i % 2) * 0.2]} r={r * 0.85} c={["#ff9ac8", "#ffc0e0", "#ff8ab8", "#ffd0e8"][i]} />)}
			{Array.from({length: 6}, (_, i) => <group key={i} position={[0.8 + i * 0.75, Y + 0.05, 1.8]}><mesh position={[0, 0.4, 0]} material={mat("#fbf7ee", 0.8)}><coneGeometry args={[0.16, 0.8, 8]} /></mesh><C p={[0, 0.55, 0]} r={0.025} h={1.3} c="#fbf7ee" n={4} /><S p={[0, 1.2, 0]} r={0.45} c={i % 2 ? "#ff9ac8" : "#8ad0ff"} /></group>)}
			{[1.8, 3.2].map((y) => <B key={y} p={[0, y, -2.0]} s={[w - 1, 0.12, 0.8]} c="#e4bd7e" />)}{Array.from({length: 8}, (_, i) => <S key={i} p={[-3.2 + i * 0.9, 2.6 + (i % 2) * 1.4, -2.0]} r={0.5} c={i % 2 ? "#ff9ac8" : "#8ad0ff"} />)}</>}
	</group>);
};
const GrandeRoue: React.FC<{p: V3; r?: number; t: number}> = ({p, r = 24, t}) => {
	const cy = r + 3, ang = t * 0.12;
	const pt = (a: number, rr: number, z = 0): V3 => [Math.sin(a + ang) * rr, cy + Math.cos(a + ang) * rr, z];
	return (<group position={p}>
		{[-1, 1].map((k) => <group key={k}><Barre a={[0, cy, k * 3.2]} b={[-12, 0, k * 4.6]} r={0.7} c="#e8e8f0" /><Barre a={[0, cy, k * 3.2]} b={[12, 0, k * 4.6]} r={0.7} c="#e8e8f0" /><Barre a={[-9, 6, k * 4.2]} b={[9, 6, k * 4.2]} r={0.3} c="#c9ccd6" /></group>)}
		<Barre a={[-12, 0.3, -4.6]} b={[-12, 0.3, 4.6]} r={0.5} c="#6a6f7a" /><Barre a={[12, 0.3, -4.6]} b={[12, 0.3, 4.6]} r={0.5} c="#6a6f7a" />
		<C p={[0, cy, 0]} r={1.6} h={7} c="#c9ced6" n={16} rot={[PI / 2, 0, 0]} />
		{[-1, 1].map((k) => <group key={k}>
			<mesh position={[0, cy, k * 1.6]} rotation={[0, 0, -ang]} material={mat("#e8343a", 0.5)} castShadow><torusGeometry args={[r, 0.32, 8, 72]} /></mesh>
			<mesh position={[0, cy, k * 1.6]} material={mat("#ffffff", 0.5)}><torusGeometry args={[r * 0.62, 0.18, 6, 56]} /></mesh>
			{Array.from({length: 16}, (_, i) => <Barre key={i} a={[0, cy, k * 1.6]} b={pt(i / 16 * PI * 2, r, k * 1.6)} r={0.14} c={i % 2 ? "#ffffff" : "#ffd23a"} n={5} />)}
		</group>)}
		{Array.from({length: 16}, (_, i) => <Barre key={i} a={pt(i / 16 * PI * 2, r, -1.6)} b={pt(i / 16 * PI * 2, r, 1.6)} r={0.12} c="#ffffff" n={5} />)}
		{Array.from({length: 64}, (_, i) => <Ampoule key={i} p={pt(i / 64 * PI * 2, r + 0.5, 1.9)} c={COUL_F[(i + Math.floor(t * 4)) % 8]} r={0.3} />)}
		{Array.from({length: 32}, (_, i) => <Ampoule key={i} p={pt(i / 32 * PI * 2 + 0.05, r * 0.62, 1.9)} c={COUL_F[(i + 3 + Math.floor(t * 4)) % 8]} r={0.22} />)}
		{Array.from({length: 16}, (_, i) => {const [x, y] = pt(i / 16 * PI * 2, r), col = COUL_F[i % 8];
			return (<group key={i} position={[x, y, 0]}><C p={[0, -0.7, 0]} r={0.06} h={1.4} c="#6a6f7a" n={4} />
				<R p={[0, -2.6, 0]} s={[2.8, 2.3, 2.4]} c={col} a={0.3} /><B p={[0, -2.3, 1.22]} s={[2.1, 1.0, 0.05]} c="#ffe9a8" e={0.8} ombre={false} /><R p={[0, -1.35, 0]} s={[3.1, 0.2, 2.7]} c={plusFonce(col, 0.7)} a={0.06} /></group>);})}
		<Plaque pos={[0, cy, 1.9]} l={2.4} h={1.0} tex={affiche(["GRANDE ROUE"], "#2a2a55", "#ffd23a", 480, 200, false)} cle="roue-sign" ep={0.1} emis={0.8} />
	</group>);
};
const Autos: React.FC<{p: V3; t: number}> = ({p, t}) => (<group position={p}>
	<R p={[0, 0.15, 0]} s={[30, 0.3, 20]} c="#6a6f7a" a={0.05} r={0.4} />
	{[-1, 1].map((k) => <R key={k} p={[0, 0.9, k * 10.2]} s={[30.6, 1.6, 0.5]} c="#e8343a" a={0.1} />)}{[-1, 1].map((k) => <R key={k} p={[k * 15.2, 0.9, 0]} s={[0.5, 1.6, 20.4]} c="#e8343a" a={0.1} />)}
	{[-14, -7, 0, 7, 14].map((x) => <C key={x} p={[x, 5.2, -10]} r={0.18} h={10.4} c="#c9ced6" n={6} />)}{[-14, 14].map((x) => <C key={x} p={[x, 5.2, 10]} r={0.18} h={10.4} c="#c9ced6" n={6} />)}
	<B p={[0, 10.4, 0]} s={[31, 0.4, 21]} c="#2a2a55" /><B p={[0, 10.15, 0]} s={[30, 0.1, 20]} c="#c9ced6" />
	{Array.from({length: 12}, (_, i) => <Lum key={i} p={[-13.2 + i * 2.4, 10.0, 8]} s={[0.6, 0.2, 0.6]} c={COUL_F[(i + Math.floor(t * 3)) % 8]} />)}
	<Plaque pos={[0, 12.2, 10.4]} l={16} h={2.6} tex={affiche(["AUTOS TAMPONNEUSES"], "#ffd23a", "#c8333a", 1400, 230, false)} cle="autos-sign" ep={0.2} emis={0.9} />
	{[[-9, -4, 0.4, "#e8343a"], [-2, 3, 2.5, "#3f8fe0"], [6, -2, 4.0, "#ffd23a"], [10, 5, 1.2, "#58b84a"], [-8, 6, 3.4, "#b06cff"]].map(([x, z, a, c], i) => {const xx = (x as number) + Math.sin(t * 0.8 + i) * 1.5, zz = (z as number) + Math.cos(t * 0.7 + i) * 1.2; return (<group key={i} position={[xx, 0.3, zz]} rotation={[0, (a as number) + t * 0.3, 0]}>
		<R p={[0, 0.6, 0]} s={[2.4, 0.9, 3.4]} c={c as string} a={0.3} /><R p={[0, 1.2, -0.3]} s={[1.7, 0.7, 1.6]} c={plusClair(c as string, 1.15)} a={0.25} /><mesh position={[0, 0.6, 0]} material={mat("#1c1b22", 0.9)}><torusGeometry args={[1.5, 0.22, 8, 20]} /></mesh>
		<C p={[0.5, 4.8, -0.5]} r={0.05} h={8.8} c="#9aa3ae" n={4} /><S p={[0, 1.1, 0.8]} r={0.2} c="#fff6c8" e={0.8} /></group>);})}
</group>);
const Cheval: React.FC<{p: V3; c: string; rot: number}> = ({p, c, rot}) => (<group position={p} rotation={[0, rot, 0]}>
	<C p={[0, 2.2, 0]} r={0.07} h={5.2} c="#ffd23a" n={6} rug={0.3} />
	<R p={[0, 1.6, 0]} s={[0.7, 0.8, 2.0]} c={c} a={0.25} /><R p={[0, 2.2, 0.85]} s={[0.5, 1.1, 0.6]} c={c} a={0.2} rot={[0.3, 0, 0]} /><R p={[0, 2.7, 1.2]} s={[0.45, 0.5, 0.85]} c={c} a={0.18} rot={[-0.2, 0, 0]} />
	<R p={[0, 2.6, 0.6]} s={[0.18, 0.9, 0.3]} c="#ffd23a" a={0.08} rot={[0.3, 0, 0]} /><R p={[0, 1.7, -1.1]} s={[0.15, 0.9, 0.3]} c="#ffd23a" a={0.08} rot={[-0.5, 0, 0]} />
	{[[-0.2, 0.7], [0.2, 0.7], [-0.2, -0.7], [0.2, -0.7]].map(([x, z], i) => <R key={i} p={[x, 0.95, z]} s={[0.18, 1.0, 0.2]} c={plusFonce(c, 0.85)} a={0.05} rot={[i < 2 ? 0.3 : -0.2, 0, 0]} />)}
	<R p={[0, 1.95, 0.0]} s={[0.8, 0.12, 0.8]} c="#e8343a" a={0.03} />
</group>);
const Manege: React.FC<{p: V3; t: number}> = ({p, t}) => {
	const R0 = 11;
	return (<group position={p}>
		<C p={[0, 0.25, 0]} r={R0 + 0.8} h={0.5} c="#c8333a" n={40} /><C p={[0, 0.6, 0]} r={R0} h={0.2} c="#f1e6c8" n={40} />
		{Array.from({length: 40}, (_, i) => {const a = i / 40 * PI * 2; return <Ampoule key={i} p={[Math.sin(a) * (R0 + 0.8), 0.7, Math.cos(a) * (R0 + 0.8)]} c={COUL_F[(i + Math.floor(t * 4)) % 8]} r={0.2} />;})}
		<group rotation={[0, t * 0.6, 0]}>
			<C p={[0, 5.3, 0]} r={2.0} h={10.6} c="#d9a830" n={16} rug={0.3} />{Array.from({length: 8}, (_, i) => {const a = i / 8 * PI * 2; return <B key={i} p={[Math.sin(a) * 2.02, 5.3, Math.cos(a) * 2.02]} s={[1.2, 6.5, 0.1]} c="#e8f0f8" r={0.1} rot={[0, a, 0]} e={0.25} />;})}
			{Array.from({length: 12}, (_, i) => <mesh key={i} position={[0, 12.3, 0]} material={new THREE.MeshStandardMaterial({color: i % 2 ? "#fbf7ee" : "#e8343a", roughness: 0.8, side: THREE.DoubleSide})} castShadow><cylinderGeometry args={[0.2, R0 + 1.5, 4.2, 1, 1, true, i * PI / 6, PI / 6]} /></mesh>)}
			<S p={[0, 14.7, 0]} r={0.6} c="#ffd23a" e={0.8} /><C p={[0, 10.3, 0]} r={R0 + 1.2} h={1.3} c="#ffd23a" n={40} />
			{Array.from({length: 40}, (_, i) => {const a = i / 40 * PI * 2; return <Ampoule key={i} p={[Math.sin(a) * (R0 + 1.3), 10.3, Math.cos(a) * (R0 + 1.3)]} c={COUL_F[(i + 2 + Math.floor(t * 4)) % 8]} r={0.22} />;})}
			{Array.from({length: 8}, (_, i) => {const a = i / 8 * PI * 2; return <Cheval key={i} p={[Math.sin(a) * 7, 0.7 + (Math.sin(t * 2.5 + i * 1.7) * 0.5 + 0.5) * 0.9, Math.cos(a) * 7]} c={COUL_F[i % 8]} rot={a + PI / 2} />;})}
		</group>
		<Plaque pos={[0, 11.1, R0 + 1.6]} l={7} h={1.2} tex={affiche(["MANÈGE ENCHANTÉ"], "#3f8fe0", "#ffffff", 900, 150, false)} cle="manege-sign" ep={0.1} emis={0.8} />
	</group>);
};
const FeteFond: React.FC = () => (<>
	{Array.from({length: 70}, (_, i) => <mesh key={i} position={[(rnd(i, 1) - 0.5) * 700, 60 + rnd(i, 2) * 180, -330]}><sphereGeometry args={[0.7 + rnd(i, 3) * 0.7, 6, 4]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
	{Array.from({length: 6}, (_, i) => <mesh key={i} position={[-300 + i * 110, -50, -260 - (i % 2) * 40]} scale={[1.8, 1, 1]} material={mat(i % 2 ? "#1c3a4a" : "#243a5a", 1)}><sphereGeometry args={[110 + (i % 3) * 25, 24, 12]} /></mesh>)}
	{Array.from({length: 46}, (_, i) => <group key={i} position={[-240 + i * 11 + rnd(i, 4) * 6, 0, -150 - rnd(i, 5) * 40]}><C p={[0, 4, 0]} r={0.6} h={8} c="#2a2236" n={6} /><S p={[0, 11, 0]} r={5 + rnd(i, 6) * 2.5} c={i % 2 ? "#1d3a3a" : "#24305a"} s={[1, 1.3, 1]} /></group>)}
	{Array.from({length: 16}, (_, i) => <group key={i} position={[-220 + i * 30 + rnd(i, 7) * 10, 0, -125 - rnd(i, 8) * 18]}><B p={[0, 5, 0]} s={[16, 10, 10]} c="#2a2a46" ombre={false} />{[-5, 0, 5].flatMap((x) => [3, 7].map((y) => rnd(i * 7 + x + y, 9) > 0.4 ? <B key={`${x}${y}`} p={[x, y, 5.1]} s={[2, 2, 0.1]} c="#ffd27a" e={1} ombre={false} /> : null))}</group>)}
	{Array.from({length: 25}, (_, i) => <Ampoule key={i} p={[-160 + i * 14, 20 + rnd(i, 3) * 25, -190]} c={COUL_F[i % 8]} r={0.9} />)}
</>);
export const FeteForaine: React.FC<{cloche?: "en-place" | "partie"; t?: number}> = ({cloche = "en-place", t = 0}) => {
	const {scene} = useThree();
	scene.background = ciel_fete(); scene.fog = new THREE.Fog("#5a3c7a", 160, 460);
	const lune = React.useMemo(() => {
		const d = new THREE.DirectionalLight("#b4c0ff", 1.2); d.position.set(-30, 80, 60); d.target.position.set(0, 0, -10);
		d.castShadow = true; d.shadow.mapSize.set(4096, 4096); const c = d.shadow.camera as THREE.OrthographicCamera; c.left = -60; c.right = 60; c.top = 70; c.bottom = -70; c.near = 1; c.far = 280;
		d.shadow.bias = -0.0004; d.shadow.normalBias = 0.05; d.shadow.radius = 4; return d;
	}, []);
	const ptsLum: V3[] = [[0, 12, 16], [-9, 7, 6], [9, 7, 6], [0, 14, -2], [-12, 7, -10], [12, 7, -10], [-10, 7, -22], [10, 7, -22], [0, 8, -30], [-26, 9, -32], [30, 9, -34], [0, 10, 26]];
	const COMM: [number, number][] = [[-12.6, -4.4], [11.8, -5.2]];
	return (<group position={[FETE_X, 0, 0]}>
		<primitive object={lune} /><primitive object={lune.target} /><hemisphereLight args={["#7a84e8", "#5a4850", 0.8]} />
		{ptsLum.map((q2, i) => <pointLight key={i} position={q2} color="#ffc98a" intensity={i === 3 ? 170 : 110} distance={46} decay={1.5} />)}
		{/* sol : terre battue, allée dallée, copeaux, flaques, câbles */}
		<Sol p={[0, 0, -40]} s={[900, 600]} c="#6e5238" />
		<mesh position={[0, 0.015, -12]} rotation={[-PI / 2, 0, 0]} material={matT("dalle-fete", damier("#a8916c", "#957d5a", 34, 64, 2), 0.9)} receiveShadow><planeGeometry args={[34, 64]} /></mesh>
		{Array.from({length: 90}, (_, i) => <Disque key={i} p={[(rnd(i, 1) - 0.5) * 110, 0.02 + (i % 3) * 0.002, (rnd(i, 2) - 0.45) * 70]} r={0.6 + rnd(i, 3) * 2.2} rot={[-PI / 2, 0, 0]} s={[1.5, 1, 1]} c={["#a98a58", "#957a50", "#b89a68", "#86694a"][i % 4]} />)}
		{[[-6, 14, 2.2], [14, 8, 1.6], [-22, 2, 2.4]].map(([x, z, r], i) => <Disque key={i} p={[x, 0.03, z]} r={r} rot={[-PI / 2, 0, 0]} s={[1.6, 1, 1]} c="#5a4a68" />)}
		{[[-16, 14, 14, 2], [-12, -8, 12, -18]].map(([x0, z0, x1, z1], i) => <Barre key={i} a={[x0, 0.12, z0]} b={[x1, 0.12, z1]} r={0.12} c="#1c1b22" />)}
		{/* au centre : le marteau, avec les peluches d'un côté et la barbe à papa de l'autre */}
		<Marteau cloche={cloche === "en-place"} t={t} />
		<StandPeluches p={[COMM[0][0], 0, COMM[0][1]]} /><StandF p={[COMM[1][0], 0, COMM[1][1]]} type="barbe" w={7} t={t} />
		{/* l'allée : stands des deux côtés, face à l'allée */}
		<StandF p={[-19, 0, 9]} rot={PI / 2} type="tir" t={t} /><StandF p={[19, 0, 9]} rot={-PI / 2} type="chamboule" t={t} />
		<StandF p={[-19, 0, -14]} rot={PI / 2} type="peche" t={t} /><StandF p={[19, 0, -14]} rot={-PI / 2} type="confiseries" t={t} />
		<StandF p={[-19, 0, -26]} rot={PI / 2} type="crepes" t={t} /><StandF p={[19, 0, -26]} rot={-PI / 2} type="loterie" t={t} />
		{/* derrière : autos tamponneuses, manège, grande roue */}
		<Autos p={[-40, 0, -40]} t={t} /><Manege p={[40, 0, -44]} t={t} /><GrandeRoue p={[0, 0, -82]} t={t} />
		{/* mâts et guirlandes d'ampoules au-dessus de l'allée */}
		{[12, -2, -16, -30].flatMap((z) => [-1, 1].map((k) => <group key={`${z}${k}`}><C p={[k * 16.5, 6, z]} r={0.2} h={12} c="#3a3d48" n={8} /><S p={[k * 16.5, 12.2, z]} r={0.45} c="#ffd23a" e={0.9} /></group>))}
		{[12, -2, -16, -30].map((z, i) => <group key={z}>{i > 1 && <Guirlande a={[-16.5, 11.4, z]} b={[16.5, 11.4, z]} sag={2.6} n={30} couleurs={COUL_F} fil="#3a3d48" />}<Guirlande a={[-16.5, 12, z]} b={[0, 14, z]} sag={1.6} n={16} type="ampoules" couleurs={COUL_F} r={0.24} t={t} /><Guirlande a={[0, 14, z]} b={[16.5, 12, z]} sag={1.6} n={16} type="ampoules" couleurs={COUL_F} r={0.24} t={t + 1} />
		</group>)}
		{[-16.5, 16.5].map((x) => [12, -2, -16].map((z, i) => <Guirlande key={`${x}${z}`} a={[x, 12, z]} b={[x, 12, z - 14]} sag={1.2} n={14} type="ampoules" couleurs={["#ffd23a", "#ff8a1f", "#fff2a8"]} r={0.2} t={t} />))}
		<Guirlande a={[-16.5, 12, 12]} b={[0, 24, -10.5]} sag={2.0} n={22} type="ampoules" couleurs={["#ffd23a", "#ff8a1f", "#fff2a8"]} r={0.2} t={t} /><Guirlande a={[16.5, 12, 12]} b={[0, 24, -10.5]} sag={2.0} n={22} type="ampoules" couleurs={["#ffd23a", "#ff8a1f", "#fff2a8"]} r={0.2} t={t} />
		{/* mobilier : poubelles, bancs, caisses, ballons, drapeaux, camion à frites, billetterie */}
		{[[-15, 14], [15, 14], [-15, -6], [15, -20], [-15, -20]].map(([x, z], i) => <group key={i} position={[x, 0, z]} scale={0.7}><C p={[0, 1.0, 0]} r={0.7} rb={0.6} h={2.0} c={["#2f8f5a", "#3f8fe0", "#e8343a"][i % 3]} n={12} /><C p={[0, 2.05, 0]} r={0.76} h={0.14} c="#2a2a33" n={12} /></group>)}
		{[[-14, 18, 0.3], [14, 18, -0.3], [-14, -2, PI / 2], [14, -2, -PI / 2], [-14, -32, PI / 2], [14, -32, -PI / 2]].map(([x, z, r], i) => <group key={i} position={[x, 0, z]} rotation={[0, r, 0]} scale={0.65}><R p={[0, 1.1, 0]} s={[3.4, 0.14, 0.9]} c="#b9783e" a={0.03} /><R p={[0, 1.7, -0.4]} s={[3.4, 0.7, 0.12]} c="#b9783e" a={0.03} />{[-1.4, 1.4].map((x2) => <B key={x2} p={[x2, 0.55, 0]} s={[0.14, 1.1, 0.8]} c="#2a2a33" />)}</group>)}
		{[[-15, 10], [15, 6], [-15, -12], [15, -28], [-15, -24]].map(([x, z], i) => <group key={i}>{[0, 1, 2].map((j) => <group key={j}><S p={[x + j * 0.9 - 0.9, 8.6 + (j % 2) * 0.8, z]} r={0.8} c={COUL_F[(i * 3 + j * 2) % 8]} s={[1, 1.15, 1]} rug={0.25} /><C p={[x + j * 0.45 - 0.45, 4.0, z]} r={0.012} h={8.2} c="#ffffff" n={3} /></group>)}</group>)}
		{[[-6, 20], [6, 20]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><C p={[0, 7, 0]} r={0.1} h={14} c="#c9ccd6" n={6} /><B p={[1.6, 12.4, 0]} s={[3.2, 2.2, 0.06]} c={["#e8343a", "#3f8fe0"][i]} /><B p={[1.6, 12.4, 0.04]} s={[3.2, 0.7, 0.06]} c="#ffffff" /></group>)}
		<group position={[40, 0, 8]} rotation={[0, -0.5, 0]}>
			<R p={[0, 2.8, 0]} s={[9, 5.2, 4.2]} c="#ffcc33" a={0.3} /><B p={[0, 3.2, 2.12]} s={[5.4, 2.0, 0.08]} c="#1c1b22" /><Lum p={[0, 3.2, 2.1]} s={[5.0, 1.6, 0.04]} c="#ffe9a8" />
			<Auvent p={[0, 0.3, 2.2]} l={6} pr={1.8} h={4.6} c1="#e8343a" /><Plaque pos={[0, 5.9, 2.15]} l={5.8} h={1.0} tex={affiche(["FRITES ★ GAUFRES"], "#2a2a55", "#ffd23a", 900, 150, false)} cle="frites-sign" ep={0.08} emis={0.9} />
		</group>
		<group position={[-34, 0, 14]}><B p={[0, 2.4, -0.8]} s={[3.6, 4.8, 0.2]} c="#e8343a" />{[-1.7, 1.7].map((x) => <B key={x} p={[x, 2.4, 0.2]} s={[0.2, 4.8, 2.0]} c="#c8333a" />)}<B p={[0, 4.9, 0.2]} s={[4.2, 0.3, 2.6]} c="#ffd23a" /><B p={[0, 2.0, 1.0]} s={[3.6, 0.2, 0.9]} c="#c9ced6" />
			<Plaque pos={[0, 4.0, 1.2]} l={3.0} h={0.8} tex={affiche(["BILLETS"], "#ffffff", "#c8333a", 400, 120, false)} cle="billets" ep={0.05} emis={0.7} /></group>
		<FeteFond />
	</group>);
};

// Échelle (15/12/2026) : le mobilier se règle sur le corps (hanches 0,9, épaules 1,75), pas sur la hauteur totale 3,1 ; chaque pièce rétrécit autour de son point d'appui au sol.
const ech = (Comp: React.FC<any>, k: number) => (props: any) => {const {p, ...r} = props; return <group position={p} scale={k}><Comp {...r} p={[0, 0, 0]} /></group>;};
const TableC = ech(TableC0, 0.88), TabEleve = ech(TabEleve0, 0.89), ChaiseE = ech(ChaiseE0, 0.82), Cartable = ech(Cartable0, 0.75), Bureau = ech(Bureau0, 0.8), Armoire = ech(Armoire0, 0.74), FauteuilProf = ech(FauteuilProf0, 0.75), Etagere = ech(Etagere0, 0.8), Squelette = ech(Squelette0, 0.85);

// ================================================================ PLANS
const PEAU = "#ffe0c2";
const A = (nom: string, base: object, pos: V3, o: Partial<Acteur> = {}): Acteur => ({nom, s: 1, ...base, peau: PEAU, pos, ...o} as Acteur);
const FIG = (i: number, pos: V3, o: Partial<Acteur> = {}): Acteur => ({nom: `f${i}-${pos.join()}`, ...eleve(i), pos, ...o} as Acteur);
type CamC = {pos: V3; vise: V3; fov: number; avance?: number};
/** Un point du sol à `d` unités devant la caméra et `dx` à sa droite : place les personnages dans le cadre. */
const devant = (c: CamC, d: number, dx = 0): V3 => {const fx = c.vise[0] - c.pos[0], fz = c.vise[2] - c.pos[2], n = Math.hypot(fx, fz), ux = fx / n, uz = fz / n; return [c.pos[0] + ux * d - uz * dx, 0, c.pos[2] + uz * d + ux * dx];};
const CAM = {
	cantine: {pos: [CANTINE_X + 6, 4.8, 19.4], vise: [CANTINE_X - 2, 0.8, -6], fov: 44, avance: 0.03} as CamC,
	cantine2: {pos: [CANTINE_X - 6, 2.4, 16.8], vise: [CANTINE_X + 4, 4.2, 1.5], fov: 40, avance: 0.03} as CamC,
	classe: {pos: [CLASSE_X + 9, 5.2, 16], vise: [CLASSE_X - 3, 1.0, -4], fov: 50, avance: 0.03} as CamC,
	classe2: {pos: [CLASSE_X + 6, 2.7, 14.2], vise: [CLASSE_X - 0.5, 0.9, 1.0], fov: 40, avance: 0.03} as CamC,
	dessous: {pos: [DESSOUS_X + 9, 5.2, 16], vise: [DESSOUS_X - 3, 1.0, -4], fov: 50, avance: 0.03} as CamC,
	dessous2: {pos: [DESSOUS_X + 5, 2.2, 10.5], vise: [DESSOUS_X, 3.2, 0.4], fov: 42, avance: 0.03} as CamC,
	infirmerie: {pos: [INFIRMERIE_X + 3, 4.2, 6.6], vise: [INFIRMERIE_X - 2.5, 1.8, -4], fov: 52, avance: 0.03} as CamC,
	infirmerie2: {pos: [INFIRMERIE_X + 8.4, 2.6, 2.6], vise: [INFIRMERIE_X + 4.8, 2.0, -5.0], fov: 34, avance: 0.03} as CamC,
	maternelle: {pos: [MATERNELLE_X + 1, 3.4, 8.2], vise: [MATERNELLE_X, 2.4, -9], fov: 46, avance: 0.03} as CamC,
	maternelle2: {pos: [MATERNELLE_X + 0.5, 3.0, 11.4], vise: [MATERNELLE_X, 2.2, -4], fov: 42, avance: 0.03} as CamC,
	fete: {pos: [FETE_X, 1.5, 9.8], vise: [FETE_X, 7.6, -10.5], fov: 66, avance: 0.02} as CamC,
	fete2: {pos: [FETE_X + 2.5, 2.4, 9], vise: [FETE_X, 4.0, -10.5], fov: 52, avance: 0.02} as CamC,
};
const plan = (cam: CamC, decor: (t: number) => React.ReactNode, acteurs: () => Acteur[]): PlanEssai => ({cam, decor, acteurs});
export const PLANS_COLLEGE: PlanEssai[] = [
	plan(CAM.cantine, () => <Cantine />, () => [A("toi", TOI2, [CANTINE_X - 6, 0, 10.4], {tour: 0.3, yeux: "surpris", bouche: "o"}), A("enzo", ENZO2, [CANTINE_X - 2.4, 0, 10.0], {tour: 0.2, gauche: true, yeux: "blase", bouche: "ligne"}), A("lina", LINA2, [CANTINE_X - 9.4, 0, 10.8], {tour: 0.2, yeux: "content", bouche: "sourire"}),
		FIG(3, [CANTINE_X - 14, 0, -11.5], {tour: 0.5}), FIG(5, [CANTINE_X - 10, 0, -11.5], {tour: 0.5}), FIG(8, [CANTINE_X + 2, 0, -11.5], {tour: 0.6, gauche: true}), FIG(1, [CANTINE_X + 9, 0, 3.8], {tour: 0.6, gauche: true}), FIG(7, [CANTINE_X + 4, 0, 10.4], {tour: 0.4, gauche: true})]),
	plan(CAM.cantine2, () => <Cantine tache />, () => [A("toi", TOI2, [CANTINE_X - 0.5, 0, 4.0], {tour: 0.15, yeux: "surpris", bouche: "o", regard: [0.5, -0.9], pose: {tete: -8}}), A("enzo", ENZO2, [CANTINE_X + 4.4, 0, 3.6], {tour: 0.25, gauche: true, yeux: "colere", bouche: "dents"}), FIG(7, [CANTINE_X - 4.4, 0, 3.7], {tour: 0.2, yeux: "surpris", bouche: "o"})]),
	plan(CAM.classe, () => <SalleDeClasse />, () => [A("toi", TOI2, [CLASSE_X + 1.2, 0, 8.5], {tour: 0.3, yeux: "ouvert", bouche: "sourire"}), A("lina", LINA2, [CLASSE_X + 4.2, 0, 8.7], {tour: 0.25, gauche: true, yeux: "content", bouche: "sourire"}), FIG(2, [CLASSE_X - 4.0, 0, 8.4], {tour: 0.6}), FIG(6, [CLASSE_X - 12, 0, 2.8], {tour: 0.5}), FIG(9, [CLASSE_X - 4, 0, -9], {tour: 0.5})]),
	plan(CAM.classe2, () => <SalleDeClasse trou />, () => [A("toi", TOI2, [CLASSE_X - 5.0, 0, 2.7], {tour: 0.4, yeux: "surpris", bouche: "o"}), A("lina", LINA2, [CLASSE_X + 3.2, 0, 3.4], {tour: 0.3, gauche: true, yeux: "surpris", bouche: "o"}), FIG(4, [CLASSE_X + 8.5, 0, 3.0], {tour: 0.7, gauche: true})]),
	plan(CAM.dessous, () => <SalleDuDessous />, () => [A("toi", TOI2, [DESSOUS_X + 1.2, 0, 8.5], {tour: 0.3, yeux: "ouvert", bouche: "sourire"}), A("enzo", ENZO2, [DESSOUS_X + 4.4, 0, 8.7], {tour: 0.25, gauche: true, yeux: "blase", bouche: "ligne"}), FIG(4, [DESSOUS_X - 4, 0, 8.4], {tour: 0.6}), FIG(2, [DESSOUS_X - 12, 0, 2.8], {tour: 0.5})]),
	plan(CAM.dessous2, () => <SalleDuDessous trou />, () => [A("toi", TOI2, [DESSOUS_X - 3.4, 0, 3.2], {tour: 0.4, yeux: "surpris", bouche: "o", regard: [0, -1], pose: {tete: -6}}), A("lina", LINA2, [DESSOUS_X + 3.6, 0, 3.4], {tour: 0.3, gauche: true, yeux: "surpris", bouche: "o"}), FIG(5, [DESSOUS_X + 8.5, 0, 3.0], {tour: 0.5, gauche: true})]),
	plan(CAM.infirmerie, () => <Infirmerie />, () => [A("lina", LINA2, [INFIRMERIE_X + 0.8, 0, 0.8], {tour: 0.25, yeux: "ouvert", bouche: "sourire"}), A("toi", TOI2, [INFIRMERIE_X - 1.4, 0, 1.2], {tour: 0.3, yeux: "blase", bouche: "ligne"}), FIG(6, [INFIRMERIE_X + 4.0, 0, 0.2], {tour: 0.5, gauche: true, yeux: "triste", bouche: "triste"})]),
	plan(CAM.infirmerie2, () => <Infirmerie />, () => [A("lina", LINA2, [INFIRMERIE_X + 7.3, 0, -5.9], {tour: 0.15, gauche: true, yeux: "content", bouche: "malin"}), A("enzo", ENZO2, [INFIRMERIE_X + 0.8, 0, -2.0], {tour: 0.3, yeux: "colere", bouche: "dents"})]),
	plan(CAM.maternelle, () => <CourMaternelle />, () => [A("toi", TOI2, [MATERNELLE_X - 3.2, 0, -0.5], {tour: 0.3, yeux: "ouvert", bouche: "sourire"}), A("lina", LINA2, [MATERNELLE_X + 0.4, 0, 0.3], {tour: 0.2, yeux: "content", bouche: "sourire"}), A("enzo", ENZO2, [MATERNELLE_X + 3.8, 0, -0.6], {tour: 0.3, gauche: true, yeux: "blase", bouche: "ligne"})]),
	plan(CAM.maternelle2, () => <CourMaternelle porte="arrachee" />, () => [A("enzo", ENZO2, [MATERNELLE_X - 5.0, 0, -2.4], {tour: 0.25, yeux: "surpris", bouche: "o"}), A("toi", TOI2, [MATERNELLE_X + 3.6, 0, -2.8], {tour: 0.2, gauche: true, yeux: "surpris", bouche: "o"}), A("lina", LINA2, [MATERNELLE_X - 1.4, 0, 2.6], {tour: 0.4, gauche: true, yeux: "ouvert", bouche: "malin"})]),
	plan(CAM.fete, (t) => <FeteForaine t={t} />, () => [A("lina", LINA2, [FETE_X - 3.6, 0, 3.6], {tour: 0.2, yeux: "content", bouche: "sourire"}), A("toi", TOI2, [FETE_X - 0.8, 0, 3.9], {tour: 0.3, yeux: "ouvert", bouche: "sourire"}), A("enzo", ENZO2, [FETE_X + 2.4, 0, 3.5], {tour: 0.3, gauche: true, yeux: "content", bouche: "malin"})]),
	plan(CAM.fete2, (t) => <FeteForaine cloche="partie" t={t} />, () => [A("enzo", ENZO2, [FETE_X + 5.6, 0, 3.0], {tour: 0.3, gauche: true, yeux: "surpris", bouche: "o"}), A("toi", TOI2, [FETE_X - 5.0, 0, 3.2], {tour: 0.2, yeux: "surpris", bouche: "o", regard: [0, -1], pose: {tete: -8}})]),
];
export const EssaiCollege: React.FC = () => <ImageEssai plan={PLANS_COLLEGE[useCurrentFrame()]} t={1.3} />;

// ---------------------------------------------------------------- banc d'essai d'échelle : PROF2 et TOI2 debout à côté des meubles, à la même profondeur, caméra à 1,6
const ech2 = (cam: CamC, prof: V3, toi: V3, decor: (t: number) => React.ReactNode): PlanEssai =>
	plan(cam, decor, () => [A("prof", PROF2, prof, {tour: 0.15, yeux: "ouvert", bouche: "ligne"}), A("toi", TOI2, toi, {tour: 0.15, yeux: "ouvert", bouche: "ligne"})]);
const C16 = (pos: V3, vise: V3, fov = 44): CamC => ({pos, vise, fov, avance: 0});
export const PLANS_ECHELLE: PlanEssai[] = [
	ech2(C16([CANTINE_X, 1.6, 20], [CANTINE_X, 1.6, 7]), [CANTINE_X - 4.0, 0, 7], [CANTINE_X + 4.0, 0, 7], () => <Cantine />),
	ech2(C16([CANTINE_X - 6, 1.6, -1], [CANTINE_X - 6, 1.6, -13.2]), [CANTINE_X - 8.5, 0, -13.2], [CANTINE_X - 3.5, 0, -13.2], () => <Cantine />),
	ech2(C16([CLASSE_X - 1, 1.6, 17], [CLASSE_X - 1, 1.6, 5]), [CLASSE_X - 4.6, 0, 5.4], [CLASSE_X - 3.0, 0, 5.4], () => <SalleDeClasse />),
	ech2(C16([CLASSE_X - 9, 1.6, 0], [CLASSE_X - 9, 1.6, -11.2]), [CLASSE_X - 10.8, 0, -11.2], [CLASSE_X - 9.0, 0, -11.2], () => <SalleDeClasse />),
	ech2(C16([CLASSE_X + 9, 1.6, -2], [CLASSE_X + 9, 1.6, -14.8], 55), [CLASSE_X + 15.0, 0, -14.6], [CLASSE_X + 4.5, 0, -14.6], () => <SalleDeClasse />),
	ech2(C16([DESSOUS_X - 1, 1.6, 17], [DESSOUS_X - 1, 1.6, 5]), [DESSOUS_X - 4.6, 0, 5.4], [DESSOUS_X - 3.0, 0, 5.4], () => <SalleDuDessous />),
	ech2(C16([INFIRMERIE_X - 4.5, 1.6, 5], [INFIRMERIE_X - 4.5, 1.6, -3.8], 46), [INFIRMERIE_X - 0.6, 0, -3.8], [INFIRMERIE_X - 8.4, 0, -3.8], () => <Infirmerie />),
	ech2(C16([INFIRMERIE_X + 4.8, 1.6, 5], [INFIRMERIE_X + 4.8, 1.6, -4.4], 46), [INFIRMERIE_X + 1.0, 0, -4.4], [INFIRMERIE_X + 8.4, 0, -4.4], () => <Infirmerie />),
	ech2(C16([INFIRMERIE_X - 8.4, 1.6, 1], [INFIRMERIE_X - 8.8, 1.6, -6.4], 40), [INFIRMERIE_X - 7.4, 0, -6.3], [INFIRMERIE_X - 9.9, 0, -6.3], () => <Infirmerie />),
	ech2(C16([MATERNELLE_X - 4, 1.6, 6], [MATERNELLE_X - 7, 1.6, -7.8]), [MATERNELLE_X - 5.7, 0, -7.6], [MATERNELLE_X - 7.9, 0, -7.6], () => <CourMaternelle />),
	ech2(C16([FETE_X - 5, 1.6, 9.6], [FETE_X - 19, 1.6, 9]), [FETE_X - 15.0, 0, 8.1], [FETE_X - 15.0, 0, 10.2], (t) => <FeteForaine t={t} />),
	ech2(C16([FETE_X, 1.6, 11], [FETE_X + 1, 1.8, -3], 46), [FETE_X + 4.6, 0.62, 1.6], [FETE_X + 1.4, 0.62, 1.0], (t) => <FeteForaine t={t} />),
	ech2(C16([FETE_X - 12.6, 1.6, 8], [FETE_X - 12.6, 1.6, -3.5]), [FETE_X - 14.5, 0, -1.9], [FETE_X - 10.7, 0, -1.9], (t) => <FeteForaine t={t} />),
];
export const EchelleCollege: React.FC = () => <ImageEssai plan={PLANS_ECHELLE[useCurrentFrame()]} t={1.3} />;
