// Essai de styles (23/12/2026), demande de Sacha : se détacher de Moussa City. Cinq styles × trois vues, mêmes personnages, mêmes cadrages.
//   0 actuel (style doux) · 1 D : doux + contour noir · 2 A : anime peint · 3 B : nuit électrique · 4 C : maquette en papier · 5 A avec contour noir
//   vues : 0 présentation · 1 arrivée du danger · 2 gros plan. Image = style × 3 + vue. Rien ici ne modifie les fichiers EssaiDoux*.
import React, {useMemo} from "react";
import {getInputProps, useCurrentFrame} from "remotion";
import * as THREE from "three";
import {FondA, NAEL_3B, OMBRES, REPOS, Sol, Toile, LUM_A, EXPR_N} from "./EssaiDoux";
import {Angles4, usePret4} from "./EssaiDouxPerso4";
import {Corps, Dresseur} from "./EssaiDouxPersos";
import {Etalonnage, LumDoux, Plan, RenduDoux, V3} from "./EssaiDouxRendu";
import {Ciel, Paves, rond, RueDouce} from "./EssaiDouxRue";
import {CheveuxAnatole, COLROND, etoffe, GardienDeDos, Heros, M, Pied, uni, verni, Visage} from "./EssaiDouxTroupe";
import {TROIS_B, Yeux} from "./EssaiDouxYeux";
import {BOUCHES} from "./EssaiDouxBouches";
import {Contour4} from "./Contour4";

type G = CanvasRenderingContext2D;
export const alea = (g: number) => {let s = g * 9301 + 49297; return () => {s = (s * 16807 + 11) % 2147483647; return (s % 100003) / 100003;};};
const cache = new Map<string, unknown>();
export const memo = <T,>(k: string, f: () => T): T => {if (!cache.has(k)) cache.set(k, f()); return cache.get(k) as T;};
export const toile = (k: string, w: number, h: number, f: (g: G) => void) => memo("t" + k, () => {const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;});
/** Lueur ou image peinte : non éclairée ; `k` > 1 déborde en halo. */
export const lueur = (c: string, k = 1, map?: THREE.Texture, cle = "", transparent = false) => memo(`l${c}${k}${cle}${transparent}`, () => new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(k), map, transparent, fog: false, toneMapped: false, side: THREE.DoubleSide, depthWrite: !transparent}));
const B: React.FC<{d: V3; p: V3; m: THREE.Material; r?: V3; a?: number}> = ({d, p, m, r, a = 0.03}) => <mesh geometry={rond(d[0], d[1], d[2], Math.min(a, Math.min(...d) * 0.45), 2)} material={m} position={p} rotation={r} castShadow receiveShadow />;
const Cyl: React.FC<{r: number; h: number; p: V3; m: THREE.Material; rot?: V3; r2?: number}> = ({r, h, p, m, rot, r2}) => <mesh geometry={memo<THREE.BufferGeometry>(`c${r}${h}${r2}`, () => new THREE.CylinderGeometry(r2 ?? r, r, h, 20))} material={m} position={p} rotation={rot} castShadow receiveShadow />;
export const forme = (k: string, pts: [number, number][], d: number, trous: [number, number, number, number][] = []) => memo("f" + k, () => {const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); for (const [x, y, w, h] of trous) {const t = new THREE.Path(); t.moveTo(x, y); t.lineTo(x, y + h); t.lineTo(x + w, y + h); t.lineTo(x + w, y); t.closePath(); s.holes.push(t);} return new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false});});

// ---------------------------------------------------------------- personnages
const JAUNE = "#f2b21c", MARINE = "#26386b", BLANC = "#f4f1ea";
uni("esNael", JAUNE, MARINE);
/** Naël d'aujourd'hui : mêmes tête et cheveux, sweat à capuche jaune, jean, baskets. */
const NaelModerne: React.FC<{pos: V3; lacet: number; a: Angles4; visage?: Partial<Visage>}> = (p) => (<Corps pos={p.pos} lacet={p.lacet} a={p.a} corpsK={0.8} taille={0.315} modele="esNael" manche={JAUNE} main="#f0bd98" poignet={etoffe("#d9930f", 0.3)} bas={MARINE}
	v={{peau: "#f0bd98", sourcil: "#7a4c28", oeil: "rond", taches: true, ...NAEL_3B, ...p.visage} as Visage} coiffe={<CheveuxAnatole />}
	buste={<><M g={COLROND()} m={etoffe("#d9930f", 0.4)} p={[0, 2.02, 0]} /><M g={rond(2.08, 0.26, 1.1, 0.09)} m={etoffe("#d9930f", 0.4)} p={[0, 0.12, 0]} />
		<M g={rond(1.2, 0.62, 0.1, 0.05)} m={etoffe(JAUNE, 0.4)} p={[0, 0.62, 0.53]} /><M g={rond(1.0, 0.03, 0.12, 0.013, 2)} m={etoffe("#c5830a")} p={[0, 0.9, 0.535]} />
		{[-1, 1].map((s) => <group key={s}><mesh geometry={memo("cordon", () => new THREE.CapsuleGeometry(0.035, 0.5, 6, 12))} material={etoffe(BLANC)} position={[s * 0.2, 1.52, 0.6]} rotation={[0, 0, s * 0.06]} castShadow /></group>)}
		<M g={rond(1.5, 1.0, 0.3, 0.14)} m={etoffe("#d9930f", 0.4)} p={[0, 1.55, -0.62]} /></>}
	pied={<Pied c="#e8483a" pantalon={MARINE} />} />);
const CALME: Angles4 = {...REPOS, cou: [-2, -4, 6], brasD: [6, 9, 12], brasG: [8, 26, 74], jambeD: [-3, 0, 0, 4], jambeG: [3, 0, 0, 5]};
const ALERTE: Angles4 = {...REPOS, cou: [-4, 10, -5], buste: [-5, 6], brasD: [38, 16, 62], brasG: [30, 22, 70], jambeD: [-9, 6, 0, 6], jambeG: [8, 5, 0, 7]};
const MENACE: Angles4 = {...REPOS, cou: [7, -4, 5], brasD: [16, 14, 40], brasG: [70, 12, 26], jambeD: [4, 0, 0, 5], jambeG: [-6, 0, 0, 5]};
export const SOURIRE: Partial<Visage> = {bouche: BOUCHES.joie.entr, regard: [0.2, 0.08]};
const {y: yChoc, ...CHOC0} = EXPR_N[1]; export const CHOC: Partial<Visage> = {...CHOC0, yeux: {...TROIS_B, ...yChoc} as Yeux, regard: [0.35, 0.1]};

// ---------------------------------------------------------------- cadrages communs
const PLANS: Plan[] = [{de: [0.1, 0.8, 5], vers: [0, 1.42, -2], fov: 50}, {de: [-0.25, 0.5, 4.5], vers: [0.12, 1.3, -1], fov: 52, roulis: -3}, {de: [0.2, 1.3, 3.15], vers: [0.03, 1.33, 1.2], fov: 37}];
const FOCALE = [3.7, 3.3, 1.75];
const Troupe: React.FC<{vue: number; moderne: boolean}> = ({vue, moderne}) => {
	const pos: V3 = [vue === 1 ? -0.5 : -0.05, 0.026, 1.2], lacet = [6, 22, 6][vue], a = vue === 1 ? ALERTE : CALME, visage = vue === 1 ? CHOC : SOURIRE;
	return (<>{moderne ? <NaelModerne pos={pos} lacet={lacet} a={a} visage={visage} /> : <Heros pos={pos} lacet={lacet} taille={0.315} a={a} visage={{...NAEL_3B, ...visage}} />}
		{vue === 1 && <Dresseur pos={[0.62, 0.026, -0.7]} lacet={-16} a={MENACE} canne={false} />}</>);
};
type Style = {fond: React.ReactNode; avant?: React.ReactNode; lum: LumDoux; etal: Etalonnage; brume: [string, number, number]; demi?: number; objectif?: number};
const Scene: React.FC<{vue: number; n: number; s: Style}> = ({vue, n, s}) => <RenduDoux n={n} planFond={PLANS[vue]} planAvant={PLANS[vue]} lumFond={s.lum} brume={s.brume} ombreFond={{demi: s.demi ?? 42, centre: s.demi ? [0, 3, -5] : [0, 4, -36]}} ombreAvant={{demi: 11, centre: [0, 3.5, -6]}} objectif={{r: s.objectif ?? 0.007, f: FOCALE[vue]}} objectifSurFond etal={s.etal} fond={s.fond} avant={s.avant} />;

// ---------------------------------------------------------------- 0 et 1 : style doux, sans puis avec contour
const doux = (vue: number, trait: boolean): Style => {
	const k = vue === 1 ? 0.85 : 0, persos = <><Troupe vue={vue} moderne={false} />{vue === 0 && <GardienDeDos pos={[1.32, 0, -12.4]} lacet={-4} taille={1.46} />}</>;
	return {lum: vue === 1 ? {...LUM_A, soleil: {...LUM_A.soleil, c: "#dfe8f0", i: 2.6}, rebond: ["#8d9696", "#a8b4ba", 0.8]} : LUM_A, brume: [k ? "#9aa5a4" : "#e6d8cc", 22, 300],
		etal: {expo: 1.26, contraste: 1.24, sat: 1.2, balance: k ? "#ffffff" : "#fff4e6", ombres: OMBRES, halo: 0.22, vignette: 0.35},
		fond: k ? <RueDouce gris={k} paves={[-14.4, -52]} ciel={{haut: "#56636a", milieu: "#87928f", bas: "#b9c0ba"}} nuage="#a9b1af" /> : <FondA vide />,
		avant: <>{k ? <Paves gris={k} de={5} a={-14.5} /> : <Sol />}{trait ? <Contour4 px={7} monde={0.02} pxMin={2} base={1920} c="#0b0608">{persos}</Contour4> : persos}</>};
};

// ---------------------------------------------------------------- 2 : A, anime peint
/** Lavis : taches de pinceau très légères, multipliées par la couleur de la matière. */
const lavis = () => toile("lavis", 512, 512, (g) => {const r = alea(5); g.fillStyle = "#f2f2f2"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) {g.save(); g.translate(r() * 512, r() * 512); g.rotate((r() - 0.5) * 0.7); g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.16)" : "rgba(150,165,205,0.12)"; g.beginPath(); g.ellipse(0, 0, 25 + r() * 80, 6 + r() * 18, 0, 0, 7); g.fill(); g.restore();}});
export const peint = (c: string) => memo("p" + c, () => new THREE.MeshStandardMaterial({color: c, map: lavis(), roughness: 0.96}));
/** Cumulus peint : trois tons à bord net, base plate. */
const cumulus = (k: string, gr: number, tons: string[]) => toile("cum" + k, 2048, 1536, (g) => {
	const r = alea(gr), P: [number, number, number][] = [];
	for (let i = 0; i < 150; i++) {const u = r(), h = Math.pow(r(), 0.8), x = 1024 + (u - 0.5) * 1800 * (1 - h * 0.68) + Math.sin(h * 5 + gr) * 90, R = 60 + r() * 130 * (1 - h * 0.35); P.push([x, 1330 - h * 1050, R]);}
	P.sort((a, b) => a[1] - b[1]);
	const couche = (c: string, dx: number, dy: number, q: number) => {g.fillStyle = c; for (const [x, y, R] of P) {g.beginPath(); g.arc(x + dx * R, y + dy * R, R * q, 0, 7); g.fill();}};
	couche(tons[0], 0, 0, 1); g.globalCompositeOperation = "source-atop";
	for (const [x, y, R] of P) {for (const [c, dx, dy, q] of [[tons[1], -0.1, -0.12, 0.92], [tons[2], -0.22, -0.26, 0.72]] as const) {g.fillStyle = c; g.beginPath(); g.arc(x + dx * R, y + dy * R, R * q, 0, 7); g.fill();}}
	const d = g.createLinearGradient(0, 900, 0, 1420); d.addColorStop(0, tons[0] + "00"); d.addColorStop(1, tons[0]); g.fillStyle = d; g.fillRect(0, 900, 2048, 640);
	g.globalCompositeOperation = "destination-out"; g.fillRect(0, 1400, 2048, 200);
});
export const Nuage: React.FC<{k: string; g: number; tons: string[]; p: V3; l: number; force: number; miroir?: boolean}> = ({k, g, tons, p, l, force, miroir}) => <mesh material={lueur("#ffffff", force, cumulus(k + g, g, tons), "cum" + k + g, true)} position={p} scale={[miroir ? -l : l, l * 0.75, 1]} renderOrder={-5}><planeGeometry /></mesh>;
const Maison: React.FC<{p: V3; w: number; h: number; d: number; mur: string; toit: string; ry?: number}> = ({p, w, h, d, mur, toit, ry = 0}) => (<group position={p} rotation={[0, ry, 0]}>
	<B d={[w, h, d]} p={[0, h / 2, 0]} m={peint(mur)} a={0.02} />
	<mesh geometry={forme(`toit${w}`, [[-w / 2 - 0.45, 0], [w / 2 + 0.45, 0], [0, w * 0.3]], d + 0.8)} material={peint(toit)} position={[0, h, -d / 2 - 0.4]} castShadow receiveShadow />
	{Array.from({length: Math.floor(h / 2.6)}, (_, e) => [-1, 1].map((s) => <group key={`${e}${s}`} position={[s * w * 0.24, 1.6 + e * 2.6, d / 2]}><B d={[w * 0.32, 1.3, 0.1]} p={[0, 0, 0]} m={peint("#fbfaf5")} /><B d={[w * 0.27, 1.1, 0.12]} p={[0, 0, 0.02]} m={peint("#6fa9d0")} /><B d={[0.05, 1.12, 0.16]} p={[0, 0, 0.02]} m={peint("#fbfaf5")} /></group>))}
	{/* côté rue */}
	{Array.from({length: Math.floor(h / 2.6)}, (_, e) => [-0.27, 0.2].map((z) => <group key={`${e}${z}`} position={[w / 2, 1.6 + e * 2.6, z * d]} rotation={[0, Math.PI / 2, 0]}><B d={[1.7, 1.3, 0.1]} p={[0, 0, 0]} m={peint("#fbfaf5")} /><B d={[1.5, 1.1, 0.12]} p={[0, 0, 0.02]} m={peint("#6fa9d0")} /><B d={[0.05, 1.1, 0.16]} p={[0, 0, 0.02]} m={peint("#fbfaf5")} />{e === 1 && <B d={[2.1, 0.8, 0.5]} p={[0, -0.85, 0.3]} m={peint(toit)} />}{e === 0 && z > 0 && <B d={[0.9, 0.65, 0.35]} p={[1.6, -0.9, 0.2]} m={peint("#e9ebee")} />}</group>))}
</group>);
const Fil: React.FC<{a: V3; b: V3; m: THREE.Material}> = ({a, b, m}) => <mesh geometry={memo("fil" + a + b, () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.8, (a[2] + b[2]) / 2), new THREE.Vector3(...b)), 30, 0.025, 6))} material={m} />;
const Poteau: React.FC<{p: V3; m: THREE.Material}> = ({p, m}) => <group position={p}><Cyl r={0.15} r2={0.11} h={8} p={[0, 4, 0]} m={m} /><B d={[1.8, 0.12, 0.12]} p={[0, 7.4, 0]} m={m} /><B d={[1.3, 0.12, 0.12]} p={[0, 6.7, 0]} m={m} /><Cyl r={0.26} h={0.8} p={[0.4, 5.8, 0]} m={m} /></group>;
const Buisson: React.FC<{p: V3; s: number; c: string; g: number}> = ({p, s, c, g}) => <mesh geometry={memo("buis" + g, () => {const q = new THREE.IcosahedronGeometry(1, 5), P = q.getAttribute("position"), v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) {v.fromBufferAttribute(P, i); v.multiplyScalar(1 + 0.16 * Math.sin(v.x * 7 + g) * Math.cos(v.y * 6) + 0.12 * Math.sin(v.z * 9 + g * 2)); P.setXYZ(i, v.x, v.y, v.z);} q.computeVertexNormals(); return q;})} material={peint(c)} position={p} scale={[s, s * 0.8, s]} castShadow receiveShadow />;
const distributeur = () => toile("distrib", 512, 900, (g) => {g.fillStyle = "#e8483a"; g.fillRect(0, 0, 512, 900); g.fillStyle = "#f7fbff"; g.fillRect(40, 60, 432, 470); const C = ["#2f8fd0", "#f2b21c", "#4fae62", "#e8483a", "#8a5fc0", "#ffffff"]; for (let l = 0; l < 3; l++) for (let i = 0; i < 6; i++) {g.fillStyle = C[(i * 5 + l * 2) % 6]; g.fillRect(60 + i * 68, 85 + l * 150, 46, 95); g.fillStyle = "#3a4a66"; g.fillRect(60 + i * 68, 188 + l * 150, 46, 10);} g.fillStyle = "#ffffff"; g.fillRect(40, 560, 432, 60); g.fillStyle = "#26386b"; g.fillRect(90, 700, 330, 110);});
/** Coup de pinceau 2D : pouvoirs dessinés à la main, posés dans la scène. */
const pouvoir = (k: string, c: string, cl: string) => toile("pouv" + k, 1400, 1400, (g) => {
	const r = alea(11); g.translate(700, 760); g.lineJoin = "round";
	const flamme = (R: number, amp: number, co: string, ph: number) => {g.fillStyle = co; g.beginPath(); const n = 26; for (let i = 0; i <= n * 2; i++) {const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, pointe = i % 2 === 0, haut = 0.55 + 0.45 * Math.max(0, -Math.sin(a)), q = R * (pointe ? 1 + amp * haut * (0.5 + r()) : 0.88), b = a + (pointe ? 0.12 * Math.sin(i + ph) : 0); g.lineTo(Math.cos(b) * q * 0.72, Math.sin(b) * q);} g.closePath(); g.fill();};
	flamme(500, 0.36, c, 0); flamme(440, 0.26, cl, 1); g.globalCompositeOperation = "destination-out"; flamme(390, 0.2, "#000", 2);
});
const animePeint = (vue: number, trait = false): Style => {
	const d = vue === 1, tons = d ? ["#4a1140", "#a81f4a", "#ff7a4a"] : ["#5f8fd0", "#a9cbf2", "#ffffff"], fer = peint(d ? "#34305a" : "#6d7690"), route = peint("#8d97b0");
	return {demi: 20, objectif: vue === 2 ? 0.012 : 0.004, brume: [d ? "#c23a5c" : "#bfe0f7", 30, 260],
		lum: d ? {soleil: {c: "#ffb48a", i: 5, dir: [-0.5, 0.5, 0.8], angle: 0.35}, ciel: {zenith: "#8a6ad0", horizon: "#ff9a9a", i: 0.8}, rebond: ["#c0607a", "#a888e0", 1.5]}
			: {soleil: {c: "#fff3da", i: 5.2, dir: [-0.6, 0.72, 0.5], angle: 0.35}, ciel: {zenith: "#7aa6f0", horizon: "#e6ecff", i: 0.7}, rebond: ["#ecd0c8", "#b9c8f4", 1.15]},
		etal: {expo: d ? 1.12 : 1.3, contraste: 1.16, sat: 1.38, ombres: d ? "#1a0630" : "#0a1034", halo: 0.18, vignette: d ? 0.35 : 0.1, grain: 0.012},
		fond: <><Ciel {...(d ? {haut: "#2a0f4a", milieu: "#a3265c", bas: "#ff8a4a"} : {haut: "#1560e0", milieu: "#3fa0ff", bas: "#c4ecff"})} />
			<Nuage k={d ? "r" : "j"} g={3} tons={tons} p={[-26, 47, -230]} l={150} force={d ? 1 : 1.9} /><Nuage k={d ? "r" : "j"} g={8} tons={tons} p={[78, 32, -215]} l={104} force={d ? 1 : 1.9} miroir />
			{d && <mesh material={lueur("#07020c", 1)} position={[20, 104, -205]}><circleGeometry args={[17, 64]} /></mesh>}{d && <mesh material={lueur("#ffb070", 2.4)} position={[20, 104, -206]}><circleGeometry args={[18.6, 64]} /></mesh>}
			{/* mer, îles */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -7, -170]} material={lueur(d ? "#6a1c58" : "#2f8fe0", 0.9)}><planeGeometry args={[700, 290]} /></mesh>
			{[[-60, 26, 9], [52, 34, 12], [95, 26, 17]].map(([x, w, h], i) => <mesh key={i} position={[x, -7, -190]} scale={[w, h, 6]} material={lueur(d ? "#3a1450" : "#5c93c8", 0.8)}><sphereGeometry args={[1, 24, 16]} /></mesh>)}
			{Array.from({length: 26}, (_, i) => {const r = alea(i + 40); return <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[(r() - 0.5) * 110, -6.9, -50 - r() * 90]} material={lueur(d ? "#ff9a5a" : "#f4fcff", 1.1)}><planeGeometry args={[2 + r() * 7, 0.35 + r() * 0.5]} /></mesh>;})}
			{/* route, trottoirs, muret */}
			<B d={[7.4, 1, 24]} p={[0.4, -0.474, -5]} m={route} a={0.01} /><B d={[30, 1, 24]} p={[-18.1, -0.36, -5]} m={peint("#d5d9e6")} a={0.03} />
			{Array.from({length: 6}, (_, i) => <B key={i} d={[0.16, 0.02, 1.7]} p={[1.5, 0.028, 2 - i * 3.2]} m={peint("#ffffff")} a={0.004} />)}<B d={[0.14, 0.02, 23]} p={[-2.7, 0.028, -5]} m={peint("#ffffff")} a={0.004} />
			<B d={[9, 0.95, 0.3]} p={[1.6, 0.47, -16.5]} m={peint("#eceef5")} /><B d={[9.2, 0.12, 0.42]} p={[1.6, 1.0, -16.5]} m={peint("#ffffff")} /><B d={[0.3, 0.95, 19]} p={[4.3, 0.47, -7]} m={peint("#eceef5")} /><B d={[0.42, 0.12, 19]} p={[4.3, 1.0, -7]} m={peint("#ffffff")} />
			<Maison p={[-6.0, 0.1, -5.6]} w={5.4} h={5.4} d={5.2} mur="#fdf3df" toit="#3f63a8" /><Maison p={[-5.9, 0.1, -12]} w={5.2} h={7.9} d={5.6} mur="#f7c9b4" toit="#d3604a" /><Maison p={[-7.2, 0.1, 1.6]} w={5.6} h={5.4} d={5} mur="#cfe6e2" toit="#5a7a8c" />
			{[[-3.6, 0.6, -8.3, 0.75], [-3.5, 0.55, -9.6, 0.6], [-3.7, 0.6, -15, 0.95], [5.3, 1.1, -9, 1.2], [5.6, 1.2, -12.4, 1.6], [5.2, 1.0, -5.2, 1.1], [5.4, 1.2, -16, 1.4]].map(([x, y, z, s], i) => <Buisson key={i} p={[x, y, z]} s={s} c={i % 2 ? "#4faa5e" : "#2f8f62"} g={i % 3} />)}
			<group position={[-2.55, 0.14, -3.2]} rotation={[0, 0.75, 0]}><B d={[1.0, 1.85, 0.75]} p={[0, 0.93, 0]} m={peint("#e8483a")} /><mesh position={[0, 0.95, 0.382]} material={memo("dis", () => new THREE.MeshStandardMaterial({map: distributeur(), roughness: 0.6, emissive: "#ffffff", emissiveMap: distributeur(), emissiveIntensity: 0.25}))}><planeGeometry args={[0.94, 1.75]} /></mesh></group>
			{[[3.8, -3.4], [3.8, -10], [3.8, -16]].map(([x, z], i) => <Poteau key={i} p={[x, 0, z]} m={fer} />)}
			{[[-0.85, 7.45], [0, 7.45], [0.85, 7.45], [-0.6, 6.75], [0.6, 6.75]].map(([x, y], i) => <React.Fragment key={i}><Fil a={[3.8 + x, y, 7]} b={[3.8 + x, y, -3.4]} m={fer} /><Fil a={[3.8 + x, y, -3.4]} b={[3.8 + x, y, -10]} m={fer} /><Fil a={[3.8 + x, y, -10]} b={[3.8 + x, y, -16]} m={fer} /></React.Fragment>)}<Fil a={[3.2, 6.75, -3.4]} b={[-4, 5.2, -4]} m={fer} /><Fil a={[3.2, 6.75, -10]} b={[-4.2, 7.4, -11]} m={fer} />
			{d && <mesh position={[0.62, 1.35, -1.35]} material={lueur("#ffffff", 1.6, pouvoir("a", "#ff2f6a", "#ffd27a"), "pa", true)}><planeGeometry args={[4.3, 4.3]} /></mesh>}
			{trait ? <Contour4 px={7} monde={0.02} pxMin={2} base={1920} c="#0b0608"><Troupe vue={vue} moderne /></Contour4> : <Troupe vue={vue} moderne />}</>};
};

// ---------------------------------------------------------------- 3 : B, nuit électrique
const fenetres = (gr: number, rouge: boolean) => toile(`fen${gr}${rouge}`, 512, 1024, (g) => {const r = alea(gr); g.fillStyle = "#070914"; g.fillRect(0, 0, 512, 1024); for (let y = 0; y < 22; y++) for (let x = 0; x < 9; x++) {const q = r(); g.fillStyle = rouge ? (q > 0.72 ? "#a3122c" : "#1a0610") : q > 0.86 ? "#ffcf87" : q > 0.72 ? "#5fb8e8" : q > 0.6 ? "#4a5590" : "#10152c"; g.fillRect(18 + x * 54, 16 + y * 46, 38, 26);}});
const enseigne = (t: string, c: string, vertical: boolean) => toile(`ens${t}${c}${vertical}`, vertical ? 256 : 1024, vertical ? 1024 : 256, (g) => {
	const W = vertical ? 256 : 1024, H = vertical ? 1024 : 256; g.fillStyle = "#0a0a18"; g.fillRect(0, 0, W, H); g.strokeStyle = c; g.lineWidth = 14; g.strokeRect(20, 20, W - 40, H - 40); g.fillStyle = c; g.textAlign = "center"; g.textBaseline = "middle";
	if (vertical) {const s = Math.min(170, 880 / t.length); g.font = `900 ${s}px Outfit, Helvetica`; [...t].forEach((l, i) => g.fillText(l, W / 2, 512 + (i - (t.length - 1) / 2) * s * 1.02));} else {g.font = "900 150px Outfit, Helvetica"; g.fillText(t, W / 2, H / 2 + 8, W - 100);}
});
export const eclair = () => toile("eclair", 1024, 1400, (g) => {const r = alea(23); const trace = (x: number, y: number, a: number, l: number, w: number) => {let q = a; for (let i = 0; i < l; i++) {q = a + (r() - 0.5) * 1.7; const nx = x + Math.cos(q) * 85, ny = y + Math.sin(q) * 85; for (const [c, k] of [["#1f6bff", 2.6], ["#ffffff", 1]] as const) {g.strokeStyle = c; g.lineWidth = w * k; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();} x = nx; y = ny; w *= 0.88; if (r() > 0.72 && l > 4) trace(x, y, a + (r() - 0.5) * 2, 4, w * 0.6);}}; for (let i = 0; i < 9; i++) trace(512, 820, -Math.PI / 2 + (i - 4) * 0.4, 7, 13);});
const NUIT_SOL = () => memo("solnuit", () => new THREE.MeshStandardMaterial({color: "#0b0e1c", roughness: 0.42, metalness: 0.1, transparent: true, opacity: 0.7}));
const Ville: React.FC<{d: boolean}> = ({d}) => {
	const bati = (g: number) => memo(`bati${g}${d}`, () => new THREE.MeshStandardMaterial({color: "#1b2140", roughness: 0.8, emissive: "#ffffff", emissiveMap: fenetres(g, d), emissiveIntensity: d ? 0.9 : 0.85})), sombre = memo("batis", () => new THREE.MeshStandardMaterial({color: "#1a2038", roughness: 0.7}));
	const N = d ? ["#ff2038", "#ff2038", "#ff4030", "#ff2038"] : ["#ff2f9a", "#22d8ff", "#ffb42a", "#8a5cff"];
	const E: [string, number, boolean, V3, number, number, number][] = [["NUIT", 0, true, [-3.4, 9.6, -9], 1.2, 4.4, 0.3], ["RAMEN", 2, true, [3.35, 4.4, -6.5], 0.95, 3.9, -0.35], ["24 H", 1, false, [-3.7, 3.0, -9.5], 2.4, 0.8, 0.5], ["KARAOKÉ", 3, false, [-3.2, 7.3, -12], 3.2, 1.0, 0.3], ["ARCADE", 1, true, [-3.1, 5.6, -7.6], 1.0, 4.2, 0.3], ["HÔTEL", 0, true, [3.5, 9.6, -15], 1.4, 6, -0.3], ["TAXI", 2, false, [-3.8, 1.9, -3.6], 1.4, 0.5, 0.7]];
	return (<>{[[-6.6, 0, 11], [-6.4, -7.5, 15], [-6.8, -15, 21], [6.6, -2, 13], [6.4, -9, 17], [6.9, -16.5, 24], [-3.5, -34, 27], [4.5, -36, 33], [0, -48, 42]].map(([x, z, h], i) => <mesh key={i} geometry={memo(`tour${h}`, () => new THREE.BoxGeometry(i > 5 ? 8 : 5.6, h, 7))} material={bati(i + 2)} position={[x, h / 2 + 2.6, z]} castShadow={i < 6} />)}
		{[-1, 1].map((s) => [2, -4, -10, -16].map((z, i) => <group key={`${s}${z}`} position={[s * 4.4, 0, z]}><B d={[1.6, 2.7, 5.6]} p={[0, 1.35, 0]} m={sombre} /><mesh position={[-s * 0.82, 1.3, 0]} rotation={[0, -s * Math.PI / 2, 0]} material={lueur(d ? "#7a0f1c" : ["#ffd59a", "#7fd8ff", "#ff9ac8", "#ffe2b0"][(i + (s > 0 ? 2 : 0)) % 4], d ? 0.8 : 1.3)}><planeGeometry args={[4.4, 1.7]} /></mesh>{[-1.4, 0, 1.4].map((q) => <B key={q} d={[0.1, 1.8, 0.08]} p={[-s * 0.84, 1.3, q]} m={sombre} />)}<B d={[1.3, 0.14, 5.2]} p={[-s * 0.9, 2.45, 0]} m={sombre} /></group>))}
		{E.map(([t, c, v, p, w, h, ry], i) => <group key={i} position={p} rotation={[0, ry, 0]}><B d={[w + 0.12, h + 0.12, 0.22]} p={[0, 0, -0.13]} m={sombre} /><mesh material={lueur("#ffffff", 2.6, enseigne(t, N[c], v), `ens${t}${d}`)}><planeGeometry args={[w, h]} /></mesh></group>)}</>);
};
const nuitElectrique = (vue: number): Style => {
	const d = vue === 1, tout = <><Ville d={d} /><Troupe vue={vue} moderne />{d && <mesh position={[0.62, 1.55, -1.3]} material={lueur("#ffffff", 3, eclair(), "ecl", true)}><planeGeometry args={[4.4, 6]} /></mesh>}</>;
	return {demi: 16, objectif: vue === 2 ? 0.022 : 0.012, brume: [d ? "#3a0714" : "#1a1f4c", 10, 75],
		lum: {soleil: {c: d ? "#ffb0a8" : "#ffe1c8", i: d ? 2.7 : 3, dir: [-0.3, 0.5, 0.85], angle: 4}, ciel: {zenith: d ? "#4a1830" : "#38429a", horizon: d ? "#8a1f3a" : "#7a4fc0", i: 0.3}, rebond: [d ? "#6a1024" : "#5a2a8a", d ? "#40102a" : "#3a4ab0", 0.7]},
		etal: {expo: 1.3, contraste: 1.22, sat: 1.35, ombres: d ? "#12020a" : "#060a26", halo: 0.5, vignette: 0.4, grain: 0.02},
		fond: <><Ciel {...(d ? {haut: "#0c0208", milieu: "#2a0612", bas: "#6a1020"} : {haut: "#05071c", milieu: "#161a4c", bas: "#4a2f86"})} />
			<pointLight position={[-2.6, 2.3, -0.6]} color={d ? "#ff2038" : "#ff2f9a"} intensity={34} decay={2} /><pointLight position={[2.5, 2.2, d ? 0.9 : 0.2]} color={d ? "#3f7bff" : "#22c8ff"} intensity={30} decay={2} /><pointLight position={[0, 3.5, -6]} color={d ? "#ff2038" : "#8a5cff"} intensity={40} decay={2} />
			{tout}<group scale={[1, -1, 1]} position={[0, 0.052, 0]}>{tout}</group>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.026, -40]} material={NUIT_SOL()} receiveShadow renderOrder={3}><planeGeometry args={[60, 100]} /></mesh>
			{Array.from({length: 7}, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-2.4 + i * 0.8, 0.031, -2.6]} material={memo("passage", () => new THREE.MeshStandardMaterial({color: "#aab4d8", roughness: 0.6, transparent: true, opacity: 0.55}))} receiveShadow renderOrder={4}><planeGeometry args={[0.45, 2.6]} /></mesh>)}</>};
};

// ---------------------------------------------------------------- 4 : C, maquette en papier
const grainPapier = () => toile("grain", 512, 512, (g) => {const r = alea(3), im = g.createImageData(512, 512); for (let i = 0; i < im.data.length; i += 4) {const v = 205 + r() * 50; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;} g.putImageData(im, 0, 0); g.strokeStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < 240; i++) {const x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r() * 30 - 15, y + r() * 30 - 15, x + r() * 50 - 25, y + r() * 50 - 25); g.stroke();}});
const papier = (c: string) => memo("pap" + c, () => {const t = grainPapier(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({color: c, map: t, bumpMap: t, bumpScale: 1.6, roughness: 1, side: THREE.DoubleSide});});
const grandPapier = (w: number, h: number) => memo(`gp${w}${h}`, () => {const g = new THREE.PlaneGeometry(w, h), u = g.getAttribute("uv"); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w * 0.5, u.getY(i) * h * 0.5); return g;});
/** Carton découpé : face colorée, tranche couleur kraft. */
const decoupe = (c: string, tranche = "#e9d9bb") => memo("dec" + c + tranche, () => [papier(c), papier(tranche)]);
const Carton: React.FC<{g: THREE.BufferGeometry; c: string; p: V3; r?: V3; s?: number}> = ({g, c, p, r, s = 1}) => <mesh geometry={g} material={decoupe(c)} position={p} rotation={r} scale={s} castShadow receiveShadow />;
const colline = (k: string, l: number, h: number, gr: number) => {const pts: [number, number][] = [[-l, -1]]; for (let i = 0; i <= 60; i++) {const x = -l + (i / 60) * 2 * l; pts.push([x, h * (0.6 + 0.3 * Math.sin(x * 0.42 + gr) + 0.14 * Math.sin(x * 1.05 + gr * 2))]);} pts.push([l, -1]); return forme("col" + k, pts, 0.1);};
const nuageP = (gr: number) => memo("nuP" + gr, () => {const s = new THREE.Shape(); s.moveTo(-1.5, 0); s.absarc(-1.05, 0.12, 0.45, Math.PI, Math.PI * 0.42, true); s.absarc(-0.25 + 0.05 * gr, 0.5, 0.62, Math.PI * 0.85, Math.PI * 0.15, true); s.absarc(0.75, 0.3, 0.52, Math.PI * 0.7, 0, true); s.lineTo(1.27, -0.12); s.lineTo(-1.5, -0.12); return new THREE.ExtrudeGeometry(s, {depth: 0.07, bevelEnabled: false, curveSegments: 24});});
const MaisonP: React.FC<{p: V3; w: number; h: number; c: string; t: string; ry?: number; d?: boolean}> = ({p, w, h, c, t, ry = 0, d}) => {
	const T: [number, number, number, number][] = []; for (let y = 1.7; y < h - 0.7; y += 1.35) for (const x of [-w * 0.3, w * 0.08]) T.push([x, y, w * 0.22, 0.75]); T.push([-w * 0.1, 0.02, w * 0.22, 1.15]);
	return (<group position={p} rotation={[0, ry, 0]}><Carton g={forme(`mp${w}${h}`, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], 0.1, T)} c={c} p={[0, 0, 0]} /><mesh position={[0, h / 2, -0.35]} material={lueur(d ? "#7a1a1a" : "#ffc873", d ? 0.7 : 1.15)}><planeGeometry args={[w * 0.94, h * 0.96]} /></mesh>
		<Carton g={forme(`tp${w}`, [[-w / 2 - 0.25, 0], [w / 2 + 0.25, 0], [0, w * 0.55]], 0.14)} c={t} p={[0, h - 0.05, 0.03]} /><Carton g={forme(`cote${h}`, [[0, 0], [1.6, 0], [1.6, h], [0, h]], 0.08)} c={c} p={[w / 2 - 0.05, 0, 0]} r={[0, Math.PI / 2, 0]} /><Carton g={forme(`cote${h}`, [[0, 0], [1.6, 0], [1.6, h], [0, h]], 0.08)} c={c} p={[-w / 2, 0, 0]} r={[0, Math.PI / 2, 0]} /></group>);
};
const Fic: React.FC<{p: V3; h: number}> = ({p, h}) => <Cyl r={0.012} h={h} p={[p[0], p[1] + h / 2, p[2]]} m={papier("#f6efe0")} />;
const SapinP: React.FC<{p: V3; s: number; c: string}> = ({p, s, c}) => <group position={p} scale={s}>{[0, Math.PI / 2].map((r) => <Carton key={r} g={forme("sapin", [[-0.12, 0], [0.12, 0], [0.12, 0.4], [0.75, 0.4], [0.32, 1.1], [0.58, 1.1], [0.22, 1.75], [0.42, 1.75], [0, 2.6], [-0.42, 1.75], [-0.22, 1.75], [-0.58, 1.1], [-0.32, 1.1], [-0.75, 0.4], [-0.12, 0.4]], 0.06)} c={c} p={[0, 0, 0]} r={[0, r + 0.5, 0]} />)}</group>;
const dechirure = (k: number) => {const r = alea(17), p: [number, number][] = []; for (let i = 0; i < 44; i++) {const a = (i / 44) * Math.PI * 2, q = (i % 2 ? 0.82 : 1.08) + r() * 0.16; p.push([Math.cos(a) * 3.6 * q * k, Math.sin(a) * 2.1 * q * k]);} return forme("dech" + k, p, 0.05);};
const maquette = (vue: number): Style => {
	const d = vue === 1, fond = d ? "#5a4a86" : "#79c4d8";
	return {demi: 13, objectif: vue === 2 ? 0.03 : 0.02, brume: ["#e8d8c0", 60, 400],
		lum: d ? {soleil: {c: "#ffb48a", i: 4.4, dir: [0.5, 0.5, 0.8], angle: 3}, ciel: {zenith: "#8a7ad0", horizon: "#d08aa6", i: 0.75}, rebond: ["#a06a80", "#8a7ac0", 1.1]} : {soleil: {c: "#ffe2b8", i: 4.4, dir: [-0.62, 0.72, 0.62], angle: 3}, ciel: {zenith: "#cfe0f0", horizon: "#fff0dc", i: 0.7}, rebond: ["#e0b48a", "#c8d4dc", 0.8]},
		etal: {expo: 1.18, contraste: 1.16, sat: 1.18, balance: "#fff6ea", ombres: d ? "#140620" : "#100808", halo: 0.14, vignette: 0.42, grain: 0.015},
		fond: <>
			<mesh position={[0, 6, -10.5]} material={papier(fond)} geometry={grandPapier(30, 22)} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, -2]} material={papier(d ? "#8a6a9a" : "#e8c98a")} geometry={grandPapier(30, 18)} receiveShadow />
			<mesh geometry={forme("chemin", [[-1.7, -7], [1.7, -7], [1.25, -3], [1.5, 1], [0.8, 5.4], [-0.5, 5.4], [-0.6, 1], [-1.35, -3]], 0.03)} material={decoupe(d ? "#b59ac0" : "#f7e6c4")} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.004, -1.6]} receiveShadow castShadow />
			<Carton g={colline("a", 14, 5.2, 1)} c={d ? "#43407c" : "#8fd0a8"} p={[0, 0, -9.6]} /><Carton g={colline("b", 14, 3.6, 3.2)} c={d ? "#393468" : "#58b08a"} p={[0, 0, -8.4]} /><Carton g={colline("c", 14, 1.7, 5)} c={d ? "#2c2852" : "#35906e"} p={[0, 0, -7.2]} />
			{!d && <group position={[1.9, 7.6, -9.1]}><mesh rotation={[Math.PI / 2, 0, 0]} material={papier("#ffb92e")} castShadow><cylinderGeometry args={[1.15, 1.15, 0.1, 48]} /></mesh>{Array.from({length: 14}, (_, i) => {const a = (i / 14) * Math.PI * 2; return <Carton key={i} g={forme("rayon", [[-0.17, 0], [0.17, 0], [0, 0.55]], 0.06)} c="#ff8f2e" p={[Math.sin(a) * 1.25, Math.cos(a) * 1.25, 0]} r={[0, 0, -a]} />;})}<Fic p={[0, 1.1, 0]} h={6} /></group>}
			{d && <><mesh geometry={dechirure(1.16)} material={decoupe("#efe4d2", "#ffffff")} position={[0.6, 6.9, -8.6]} castShadow receiveShadow /><mesh geometry={dechirure(1)} material={lueur("#0a0410", 1)} position={[0.6, 6.9, -8.5]} />{[-1, 1].map((s) => <group key={s} position={[0.6 + s * 1.35, 6.9, -8.35]} rotation={[0, 0, s * 0.28]}><Carton g={forme("oeil", Array.from({length: 40}, (_, i) => {const a = (i / 40) * Math.PI * 2; return [Math.cos(a) * 0.95, Math.sin(a) * 0.5 * Math.pow(Math.abs(Math.sin(a)), 0.3)] as [number, number];}), 0.06)} c="#ffd24a" p={[0, 0, 0]} /><Carton g={forme("pupille", [[0, -0.42], [0.14, 0], [0, 0.42], [-0.14, 0]], 0.06)} c="#1a0a18" p={[-0.12, 0, 0.06]} /></group>)}</>}
			{[[-2.6, 6.7, -7.4, 1.15, 1], [2.7, 5.6, -6.2, 0.85, 2], [-1.4, 8.6, -8.4, 0.9, 3]].map(([x, y, z, s, g], i) => <group key={i}><Carton g={nuageP(g)} c={d ? "#8d7fb8" : "#fffaf0"} p={[x, y, z]} s={s} /><Fic p={[x, y + 0.6 * s, z]} h={7} /></group>)}
			<MaisonP p={[-3.3, 0.02, -4.6]} w={2.3} h={4.0} c="#ee7f5e" t="#8a3b4a" ry={0.32} d={d} /><MaisonP p={[-2.6, 0.02, -6.6]} w={1.9} h={5.2} c="#f6c14b" t="#c8603a" ry={0.15} d={d} /><MaisonP p={[3.3, 0.02, -4.9]} w={2.2} h={4.6} c="#5b9fc4" t="#2f4f7a" ry={-0.34} d={d} /><MaisonP p={[2.7, 0.02, -6.7]} w={1.8} h={3.6} c="#f0a6a0" t="#a84a5a" ry={-0.12} d={d} />
			<SapinP p={[-2.3, 0.02, -2.4]} s={0.72} c={d ? "#2f5a5a" : "#2f8f6a"} /><SapinP p={[2.45, 0.02, -2.0]} s={0.85} c={d ? "#2f5a5a" : "#3fa070"} /><SapinP p={[2.0, 0.02, -3.4]} s={0.6} c={d ? "#284e52" : "#257a5a"} />
			{d && Array.from({length: 13}, (_, i) => {const a = -Math.PI * 0.12 + (i / 12) * Math.PI * 1.24; return <Carton key={i} g={forme("eclat", [[-0.2, 0], [0.2, 0], [0.06, 1.3], [-0.03, 0.75]], 0.05)} c={i % 2 ? "#ff5a3c" : "#ffc23d"} p={[0.62 + Math.cos(a) * 0.95, 1.2 + Math.sin(a) * 1.15, -1.45 - 0.08 * (i % 2)]} r={[0, 0, a - Math.PI / 2]} />;})}
			<Troupe vue={vue} moderne /></>};
};

const STYLES = [(v: number) => doux(v, false), (v: number) => doux(v, true), (v: number) => animePeint(v), nuitElectrique, maquette, (v: number) => animePeint(v, true)];
export const N_STYLES = STYLES.length * 3;
const Planche: React.FC = () => {
	const pret = usePret4(), ip = getInputProps() as {n?: number; liste?: number[]}, f = useCurrentFrame(), i = ip.liste?.[f] ?? f, s = useMemo(() => STYLES[Math.floor(i / 3) % STYLES.length](i % 3), [i]); if (!pret) return null;
	return <Scene key={i} vue={i % 3} n={ip.n ?? 24} s={s} />;
};
export const StylesEssai: React.FC = () => <Toile><Planche /></Toile>;
