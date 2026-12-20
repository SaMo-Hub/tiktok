// Contrôle des visages animés t4 (16/12/2026, `VisageAnime.ts`).
// `TestExpressions` : une image par expression, 9 personnages principaux en gros plan (lumière neutre) ;
//   rendu : remotion render src/index.ts TestExpressions out/t4/expr --sequence --image-format=png --concurrency=1
//   puis python3 outils/planche_expressions.py → out/t4/expressions.jpg (avec les références de la vidéo).
// `ExpressionsVideo` : Côme, Milo et la mère parlent sur des répliques de a22 (voice.mp3 + bouche.json), clignent et changent d'expression.
import React from "react";
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, graine4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {BASTIEN, COME, DIRECTRICE4, ELIO, GARDE4_A, MERE4, MILO, MILO_MAGE, NAIA, ZEPHINE} from "./Troupe4";
import {Expr, PisteExpr} from "./Visage4";
import bouches from "../../episodes/a22-flamme-blanche/bouche.json";

export const PERSOS_EXPR: [string, Tenue4][] = [["Milo", MILO], ["Come", COME], ["Naia", NAIA], ["Bastien", BASTIEN], ["Zephine", ZEPHINE], ["Elio", ELIO], ["Mere", MERE4], ["Directrice", DIRECTRICE4], ["Garde", GARDE4_A]];
type Col = {nom: string; expr?: Expr; parle?: number; cligne?: boolean; regard?: [number, number]};
export const COLONNES: Col[] = [
	...(["neutre", "sourire", "joie", "rire", "surpris", "choque", "horreur", "peur", "triste", "malheureux", "pleure", "colere", "determine", "gene", "moqueur", "mepris", "fermes", "endormi", "douleur", "vide"] as Expr[]).map((e) => ({nom: e, expr: e})),
	{nom: "clignement", cligne: true}, {nom: "parle e", parle: 0.3}, {nom: "parle a", parle: 0.6}, {nom: "parle o", parle: 0.9},
	{nom: "regard gauche", regard: [-1, 0]}, {nom: "regard droite haut", regard: [1, 0.6]},
];
// instant où le personnage a les yeux fermés par le clignement (même rythme que `clignement` de VisageAnime)
const tFerme = (nom: string) => {const g = graine4(nom), P = 2.4 + (g % 5) * 0.4; return (((0.05 - g * 0.77) % P) + P) % P;};
const PAS = 1.95;
const Grille: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4(), c = COLONNES[i];
	return (
		<>
			<color attach="background" args={["#1d1f24"]} />
			<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
			<directionalLight position={[6, 12, 20]} intensity={0.9} />
			<Cam4 v={{de: V(0, 0, 60), vers: V(0, 0, 0), fov: 5.9}} k={0} t={0} />
			{pret && PERSOS_EXPR.map(([nom, p], k) => {
				const x = ((k % 3) - 1) * PAS, y = (1 - Math.floor(k / 3)) * PAS;
				return <Perso4 key={nom} nom={nom} {...p} teteSeule pos={[x, y - 0.1, 0]} lacet={0} ampl={0} t={c.cligne ? tFerme(nom) : 0.5}
					ouverts={!c.cligne} expr={c.expr ?? "neutre"} parle={c.parle ?? 0} regard={c.regard} />;
			})}
		</>
	);
};
export const TestExpressions: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
			<ThreeCanvas width={1800} height={1800} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
				<Grille i={Math.min(f, COLONNES.length - 1)} />
			</ThreeCanvas>
			<div style={{position: "absolute", left: 0, right: 0, bottom: 10, textAlign: "center", color: "#fff", font: "600 34px sans-serif"}}>{COLONNES[Math.min(f, COLONNES.length - 1)].nom}</div>
		</AbsoluteFill>
	);
};
export const N_EXPR = COLONNES.length;

// ---------------------------------------------------------------- vidéo : répliques de a22
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, j: number) => (j >= 0 && j < s.length ? Number(s[j]) / 9 : 0);
/** Énergie lissée de la voix d'un locuteur à l'instant `ta` de la bande (maximum sur ±2 images puis moyenne, comme Lanterne). */
const en = (qui: string, ta: number) => {
	const s = B[qui]; if (!s) return 0;
	const i = Math.round(ta * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
// segments : [début dans voice.mp3, fin, qui parle (clé de bouche.json), personnage à l'image qui parle]
const SEGS: [number, number, string, string][] = [[26.95, 29.55, "come", "Come"], [29.7, 34.05, "narr", "Milo"], [36.9, 38.75, "come", "Come"], [15.1, 18.2, "mere", "Mere"]];
const DEB = SEGS.reduce<number[]>((a, s, i) => [...a, (a[i] ?? 0) + (s[1] - s[0])], [0]);
export const DUREE_EXPR_VIDEO = Math.ceil(DEB[SEGS.length] * 30) + 15;
// suites d'expressions (secondes de la vidéo)
const PISTES: Record<string, PisteExpr> = {
	Come: [[0, "moqueur"], [1.6, "mepris"], [2.7, "mepris"], [5.5, "malice"], [7.0, "rire"], [8.85, "surpris"], [10.6, "colere"]],
	Milo: [[0, "neutre"], [0.9, "gene"], [2.7, "determine"], [3.4, "fermes"], [5.1, "surpris"], [5.9, "triste"], [7.4, "malheureux"], [8.9, "pleure"], [10.9, "sourire"], [11.5, "joie"]],
	Mere: [[0, "neutre"], [2.7, "calme"], [5.2, "triste"], [7.2, "peur"], [8.85, "sourire"], [11.3, "joie"]],
};
const Scene: React.FC<{t: number}> = ({t}) => {
	const pret = usePret4();
	let k = 0; while (k < SEGS.length - 1 && t >= DEB[k + 1]) k++;
	const [d0, , qui, perso] = SEGS[k], ta = d0 + (t - DEB[k]);
	const parle = (nom: string) => (nom === perso ? en(qui, ta) : 0);
	const regards: Record<string, [number, number]> = {Come: [0.5, 0], Milo: t < 2.7 || (t > 7 && t < 8.9) ? [-0.6, 0] : t > 8.9 ? [0.5, 0] : [0, -0.1], Mere: [-0.5, 0]};
	const L: [string, Tenue4, number][] = [["Come", COME, -2.75], ["Milo", MILO_MAGE, 0], ["Mere", MERE4, 2.75]];
	return (
		<>
			<color attach="background" args={["#20232a"]} />
			<hemisphereLight args={["#fff6f0", "#c8a89c", 1.4]} />
			<directionalLight position={[6, 12, 20]} intensity={1.0} />
			<Cam4 v={{de: V(0, 4.45, 60), vers: V(0, 4.45, 0), fov: 4.1}} k={0} t={0} />
			{pret && L.map(([nom, p, x]) => <Perso4 key={nom} nom={nom} {...p} pos={[x, 0, 0]} lacet={x < 0 ? 12 : x > 0 ? -12 : 0} t={t} ampl={0.6}
				expr={PISTES[nom]} parle={parle(nom)} regard={regards[nom]} a={{brasD: [0, -1.5], brasG: [0, -1.5]}} />)}
		</>
	);
};
export const ExpressionsVideo: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: "#20232a"}}>
			{SEGS.map(([a, b], i) => <Sequence key={i} from={Math.round(DEB[i] * 30)} durationInFrames={Math.round((b - a) * 30)}><Audio src={staticFile("ep/a22-flamme-blanche/voice.mp3")} startFrom={Math.round(a * 30)} /></Sequence>)}
			<ThreeCanvas width={1620} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}>
				<Scene t={f / 30} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};

// ---------------------------------------------------------------- contrôle à plat (sans 3D) : visage recomposé de chaque personnage
import {IMAGES_VISAGE, VISAGES_A_CHARGER} from "./Visage4";
import {continueRender, delayRender} from "remotion";
let charges: Promise<void> | null = null;
const usePretPlat = () => {
	const [ok, setOk] = React.useState(false);
	React.useEffect(() => {
		const h = delayRender("visages");
		charges ??= Promise.all(VISAGES_A_CHARGER.map((n) => new Promise<void>((r) => {const im = new Image(); im.onload = () => {IMAGES_VISAGE[n] = im; r();}; im.onerror = () => r(); im.src = staticFile(`visages/${n}.png`);}))).then(() => undefined);
		charges.then(() => {setOk(true); continueRender(h);});
	}, []);
	return ok;
};
import {composerVisage, etatVisage, oeilDeTete} from "./VisageAnime";
/** Une image par personnage (ordre de PERSOS_EXPR) : toutes les colonnes de `COLONNES` en visages plats (yeux et bouche). */
export const TestExpressionsPlat: React.FC = () => {
	const f = useCurrentFrame(), pret = usePretPlat(), ref = React.useRef<HTMLCanvasElement>(null);
	const [nom, p] = PERSOS_EXPR[Math.min(f, PERSOS_EXPR.length - 1)];
	React.useLayoutEffect(() => {
		const c = ref.current; if (!c || !pret || !p.visageImage) return;
		const g = c.getContext("2d")!; g.fillStyle = "#1d1f24"; g.fillRect(0, 0, c.width, c.height);
		const n = oeilDeTete(p.visageImage)!;
		COLONNES.forEach((col, i) => {
			const oa = {image: IMAGES_VISAGE[p.visageImage!], nom: n, yeuxY: p.visageYeuxY ?? 0, boucheY: p.visageBoucheY ?? 0, expr: col.expr ?? "neutre",
				t: col.cligne ? tFerme(nom) : 0.5, graine: graine4(nom), ouverts: !col.cligne, parle: col.parle ?? 0, regard: col.regard ?? [0, 0] as [number, number], force: true};
			const s = etatVisage(oa);
			const F = composerVisage(oa, s), x = (i % 6) * 600, y = Math.floor(i / 6) * 400;
			g.fillStyle = p.peau; g.fillRect(x, y, 600, 400);
			g.drawImage(F, 0, 560, 1800, 1200, x, y, 600, 400);
			g.fillStyle = "#fff"; g.font = "600 22px sans-serif"; g.fillText(col.nom, x + 8, y + 390);
		});
	}, [pret, f]);
	return <AbsoluteFill style={{backgroundColor: "#1d1f24"}}><canvas ref={ref} width={3600} height={2000} style={{width: "100%"}} /></AbsoluteFill>;
};

// ---------------------------------------------------------------- planche des yeux fermés (16/12/2026) : un personnage par ligne,
// ouvert | fermé ∪ | endormi | heureux ∩ | douleur | clignement à moitié | clignement fermé, l'œil droit en grand.
// rendu : remotion still src/index.ts TestYeuxFermes out/t4/yeux-fermes.jpg --frame=0 --image-format=jpeg
const FERMES_PERSOS = ["Milo", "Come", "Mere", "Directrice", "Naia"];
const FERMES_COLS: {nom: string; expr: Expr; bl: number}[] = [{nom: "ouvert", expr: "neutre", bl: 0}, {nom: "fermé ∪", expr: "fermes", bl: 0},
	{nom: "endormi", expr: "endormi", bl: 0}, {nom: "heureux ∩", expr: "joie", bl: 0}, {nom: "douleur", expr: "douleur", bl: 0},
	{nom: "clignement ½", expr: "neutre", bl: 0.55}, {nom: "clignement", expr: "neutre", bl: 1}];
export const TestYeuxFermes: React.FC = () => {
	const pret = usePretPlat(), ref = React.useRef<HTMLCanvasElement>(null);
	React.useLayoutEffect(() => {
		const c = ref.current; if (!c || !pret) return;
		const g = c.getContext("2d")!; g.fillStyle = "#1d1f24"; g.fillRect(0, 0, c.width, c.height);
		const W = 560, H = 300;
		FERMES_PERSOS.forEach((nom, j) => {
			const p = PERSOS_EXPR.find(([n]) => n === nom)![1]; if (!p.visageImage) return;
			const n = oeilDeTete(p.visageImage)!;
			FERMES_COLS.forEach((col, i) => {
				const oa = {image: IMAGES_VISAGE[p.visageImage!], nom: n, yeuxY: p.visageYeuxY ?? 0, boucheY: p.visageBoucheY ?? 0, expr: col.expr,
					graine: graine4(nom), ouverts: true, parle: 0, regard: [0, 0] as [number, number], force: true};
				const s = {...etatVisage(oa), bl: col.bl};
				const F = composerVisage(oa, s), x = i * W, y = 40 + j * H;
				g.fillStyle = p.peau; g.fillRect(x, y, W - 4, H - 4);
				// œil droit de l'image (x 900 → 1800, bande des yeux)
				const ey = 771 + Math.round((p.visageYeuxY ?? 0) * 1800);
				g.drawImage(F, 900, ey + 60, 900, 480, x, y, W - 4, H - 4);
				if (j === 0) {g.fillStyle = "#fff"; g.font = "600 26px sans-serif"; g.fillText(col.nom, x + 10, 30);}
			});
			g.fillStyle = "#5a3030"; g.font = "600 22px sans-serif"; g.fillText(nom, 10, 40 + j * H + H - 14);
		});
	}, [pret]);
	return <AbsoluteFill style={{backgroundColor: "#1d1f24"}}><canvas ref={ref} width={3920} height={1540} style={{width: "100%"}} /></AbsoluteFill>;
};
