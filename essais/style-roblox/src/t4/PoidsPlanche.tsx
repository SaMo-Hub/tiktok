// « Le poids des morts » (a64) : planches de contrôle des personnages. Une image = une `Vue` (voir VUES) ; la prop `vue` choisit.
// Fond : cyclo prune et moutarde. Le style de rendu (ici Yomi : fusion + contour) ne vit que dans `Style` : le changer ici change toutes les planches.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {useThree} from "@react-three/fiber";
import * as THREE from "three";
import {usePret4} from "./EssaiDouxPerso4";
import {Arc, Bouclier, Couteau, EpeeIbuki, Fleau, Hache, Lance, MarteauNaomi, Masse, mat, SabreCourbe, SabreLarge} from "./PoidsArmes";
import {Proportions, proportionner, ActeurPoids, AKIO, FILLE, IBUKI, KUZE, NAOMI, NomMine, Perso, RIKU} from "./PoidsPersos";
import {AKIO_MONSTRE, compterArmes, GARDES, Geant, HABITANTS, HEROS, MonstreSept} from "./PoidsMonstres";
import {naomi} from "./PoidsPersos";
import {PoseS} from "./Silhouette";
import {memo, toile} from "./StylesEssai";
import {P3} from "./TissuYomi";
import {Finition} from "./YomiRendu";
import {Anime} from "./YomiTroupe";

export const Style: React.FC<{px?: number; children: React.ReactNode}> = ({px = 4, children}) => <Anime px={px}>{children}</Anime>;
type Cam = {de: P3; vers: P3; fov: number};
type Etiq = {t: string; p: P3; s?: number};
export type Vue = {w: number; h: number; cam: Cam; sc: React.ReactNode; et?: Etiq[]; ombre?: number; ombres?: boolean; px?: number; /** halo de lumière du fond : largeur, hauteur du centre */ halo?: [number, number]; /** nombre d'images et variation par image */ n?: number; i?: (i: number) => Partial<Vue>};
const fond = () => memo("pdFond", () => {const t = toile("pdFondT", 1024, 512, (g) => {g.fillStyle = "#4a2f5a"; g.fillRect(0, 0, 1024, 512); const d = g.createRadialGradient(512, 300, 20, 512, 300, 430); d.addColorStop(0, "#e0b35c"); d.addColorStop(0.45, "#c08a4e"); d.addColorStop(0.75, "#87566a"); d.addColorStop(1, "rgba(74,47,90,0)"); g.save(); g.translate(512, 300); g.scale(1.25, 0.95); g.translate(-512, -300); g.fillStyle = d; g.fillRect(-300, -300, 1700, 1200); g.restore();}); return new THREE.MeshBasicMaterial({map: t, toneMapped: false, depthWrite: false});});
const sol = () => memo("pdSol", () => new THREE.MeshStandardMaterial({color: "#8d5f78", roughness: 1}));
export const Cyclo: React.FC<{halo?: [number, number]}> = ({halo = [8.4, 2]}) => <><mesh position={[0, halo[1], -14]} scale={[halo[0] * 2.4, halo[0] * 1.2, 1]} material={fond()} geometry={memo("pdCarre", () => new THREE.PlaneGeometry(1, 1))} renderOrder={-5} /><mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={sol()} geometry={memo("pdDisque", () => new THREE.PlaneGeometry(240, 110).translate(0, -42, 0))} /></>;
/** § 5 : lumière douce devant, liseré froid derrière, ombres prune, longues et obliques. */
export const Lumieres: React.FC<{o?: number; centre?: P3}> = ({o = 6, centre = [0, 1, 0]}) => <><ambientLight color="#b49ae0" intensity={1.25} /><hemisphereLight color="#ffe6c4" groundColor="#7a5a96" intensity={0.75} />
	<Dir de={[-6, 8.2, 9.5]} c="#fff0da" i={2.75} centre={centre} o={o} /><directionalLight color="#a9c8ff" intensity={1.5} position={[centre[0] + 7, centre[1] + 7, centre[2] - 9]} /></>;
const Dir: React.FC<{de: P3; c: string; i: number; centre: P3; o: number}> = ({de, c, i, centre, o}) => {const cible = React.useMemo(() => new THREE.Object3D(), []); React.useLayoutEffect(() => {cible.position.set(...centre); cible.updateMatrixWorld();}); const k = Math.max(1, o / 6); return <><primitive object={cible} /><directionalLight target={cible} color={c} intensity={i} position={[centre[0] + de[0] * k, centre[1] + de[1] * k, centre[2] + de[2] * k]} castShadow shadow-mapSize={[4096, 4096]} shadow-radius={2} shadow-bias={-0.0005} shadow-normalBias={0.02 * k} shadow-camera-left={-o} shadow-camera-right={o} shadow-camera-top={o} shadow-camera-bottom={-o} shadow-camera-near={0.5} shadow-camera-far={40 * k} /></>;};
const Camera: React.FC<{c: Cam}> = ({c}) => {const {camera} = useThree(); React.useLayoutEffect(() => {const k = camera as THREE.PerspectiveCamera; k.position.set(...c.de); k.fov = c.fov; k.near = 0.1; k.far = 400; k.lookAt(...c.vers); k.updateProjectionMatrix(); k.updateMatrixWorld();}); return null;};
/** Tout en noir prune sur fond clair : contrôle des silhouettes. */
const Ombres: React.FC = () => {const {scene} = useThree(); React.useLayoutEffect(() => {scene.overrideMaterial = memo("pdNoir", () => new THREE.MeshBasicMaterial({color: "#2a1a36", side: THREE.DoubleSide, toneMapped: false})); return () => {scene.overrideMaterial = null;};}); return null;};
const Scene: React.FC<{v: Vue}> = ({v}) => {const pret = usePret4(); if (!pret) return null; const c = v.cam, net = Math.hypot(c.de[0] - c.vers[0], c.de[1] - c.vers[1], c.de[2] - c.vers[2]); return <><color attach="background" args={[v.ombres ? "#dcae55" : "#4a2f5a"]} /><Camera c={c} />{v.ombres ? <><Ombres />{v.sc}</> : <><Lumieres o={v.ombre} centre={[c.vers[0], Math.min(c.vers[1], 1.5), 0]} /><Cyclo halo={v.halo} />{v.sc}<Finition net={net} flou={0} ao={1.6} halo={0.35} /></>}</>;};
const proj = (v: Vue, p: P3) => {const k = new THREE.PerspectiveCamera(v.cam.fov, v.w / v.h, 0.1, 400); k.position.set(...v.cam.de); k.lookAt(...v.cam.vers); k.updateMatrixWorld(); const q = new THREE.Vector3(...p).project(k); return [(q.x + 1) / 2 * v.w, (1 - q.y) / 2 * v.h];};
export const Planche: React.FC = () => {const f = useCurrentFrame(), v0 = VUES[(getInputProps() as {vue?: string}).vue ?? "persos"], v = {...v0, ...v0.i?.(f)}; return <AbsoluteFill style={{background: "#4a2f5a"}}><ThreeCanvas width={v.w} height={v.h} shadows flat gl={{antialias: true, preserveDrawingBuffer: true}}><Scene v={v} /></ThreeCanvas>
	{(v.et ?? []).map((e, i) => {const [x, y] = proj(v, e.p), s = e.s ?? 40; return <div key={i} style={{position: "absolute", left: x, top: y, transform: "translate(-50%, 0)", font: `900 ${s}px Outfit, sans-serif`, color: v.ombres ? "#2a1a36" : "#fff3dc", whiteSpace: "nowrap", textShadow: v.ombres ? "none" : "0 3px 0 rgba(42,20,52,0.85)"}}>{e.t}</div>;})}</AbsoluteFill>;};

// ---------------------------------------------------------------- les vues
type Rang = {f: Perso; x: number; z?: number; lac?: number; mine?: NomMine; pose?: PoseS; parle?: number; regard?: [number, number]; id?: string; q?: Proportions; /** même taille de tête d'une version à l'autre (essai de proportions) */ tete?: boolean};
const Troupe: React.FC<{L: Rang[]; px?: number}> = ({L, px}) => <>{L.map((r, i) => <Style key={i} px={px}><ActeurPoids f={r.f} proportions={r.q} taille={r.tete ? r.f.taille ** 2 / proportionner(r.f, r.q).taille : undefined} id={r.id ?? r.f.nom + i} pos={[r.x, 0, r.z ?? 0]} lacet={r.lac ?? 0} mine={r.mine} pose={r.pose} parle={r.parle} regard={r.regard} /></Style>)}</>;
const PIED: Rang[] = [{f: KUZE, x: -4.95, lac: 12}, {f: IBUKI, x: -2.75, lac: 8}, {f: AKIO, x: -0.75, lac: -4}, {f: RIKU, x: 1.6, lac: 0}, {f: NAOMI, x: 3.4, lac: -6}, {f: FILLE, x: 5.6, z: 0.15, lac: -10}];
const ECART: Rang[] = PIED.map((r, i) => ({...r, x: [-6.0, -3.6, -1.1, 1.8, 4.3, 7.1][i]}));
const DOS: Rang[] = ECART.map((r, i) => ({...r, lac: 172, x: [-5.6, -3.2, -0.8, 1.6, 4.0, 6.1][i]}));
/** Contrôle des yeux : un visage par image, expression de repos de chacun. */
const REGARDS: Perso[] = [RIKU, AKIO, NAOMI, IBUKI, KUZE, FILLE, HEROS, GARDES[0], GARDES[1], HABITANTS[0], HABITANTS[1], HABITANTS[2]];
const gros = (n: number, lac = 5): Partial<Vue> => {const f = proportionner(REGARDS[n]), k = 1 / (f.taille * 2.35); return {sc: <group position={[0, 1.6 - TETE(f) * k, 0]} scale={k}><Style px={6}><ActeurPoids f={REGARDS[n]} id={"yeux" + n} pos={[0, 0, 0]} lacet={lac} pose={{...f.pose, penche: 0, tourne: 0, cou: [0, 0, 0], bD: {av: 0, ec: 6, c: 8}, bG: {av: 0, ec: 6, c: 8}}} mine={f === REGARDS[n] ? undefined : f.mine} /></Style></group>};};
const VERSIONS: Proportions[] = ["actuelles", "classiques", "humaines"], NOMV = ["Actuel", "Roblox classique", "Plus humain"];
const RIKU3: Rang[] = VERSIONS.map((q, i) => ({f: RIKU, q, tete: true, x: [-2.8, 0.2, 3.4][i], id: "riku3" + i}));
const troupe = (q: Proportions, lac?: number): Vue => ({w: 4300, h: 1160, cam: {de: [0.2, 1.8, 22], vers: [0.2, 1.4, 0], fov: 10.9}, ombre: 9, sc: <Troupe L={ECART.map((r) => ({...r, q, tete: true, ...(lac === undefined ? {} : {lac, x: lac > 90 && r.f === FILLE ? 6.3 : r.x})}))} />, et: noms(ECART, -0.12, 46)});
const noms = (L: Rang[], y = -0.12, s = 40): Etiq[] => L.map((r) => ({t: r.f.titre, p: [r.x, y, 0.6], s}));
/** Hauteur du milieu du visage, pour aligner les gros plans. */
const TETE = (f: Perso) => f.taille * (f.F.jambe + f.F.buste + 0.6);
const MINESV: [NomMine, number][][] = [[["bon", 0], ["severe", 0], ["rieur", 0], ["fier", 0], ["calme", 0], ["tetu", 0]], [["rire", 0.5], ["tendre", 0], ["triste", 0], ["choc", 0.75], ["effort", 0], ["joie", 0.7]]];
const visage = (pr: Proportions) => (q: number): Partial<Vue> => {const j = Math.floor(q / 6), r0 = PIED[q % 6], r = {...r0, f: proportionner(r0.f, pr)}, k = 1 / (r.f.taille * 2.35), [m, e] = MINESV[j][q % 6]; return {sc: <group position={[0, 1.6 - TETE(r.f) * k, 0]} scale={k}><Style px={6}><ActeurPoids f={r0.f} proportions={pr} id={r.f.nom + "v"} pos={[0, 0, 0]} lacet={j ? -16 : 10} mine={m} parle={e} pose={{...r.f.pose, penche: 0, tourne: 0, bD: {av: 0, ec: 6, c: 8}, bG: {av: 0, ec: 6, c: 8}}} /></Style></group>, };};
type Arme = [string, React.ReactNode, number, number, number?];
const ARMES: Arme[][] = [[["Akio, la hache", <Hache veine={0.5} />, -7.0, 3.0], ["Le marteau de Naomi", <MarteauNaomi />, -2.9, 3.2], ["L'épée d'Ibuki", <EpeeIbuki />, 0.6, 2.2], ["Le petit couteau", <Couteau />, 3.2, 2.7], ["Le bouclier HARU", <Bouclier nom="HARU" />, 6.7, 3.2]],
	[["Lance", <Lance />, -8.0, 2.75], ["Sabre courbe", <SabreCourbe />, -5.5, 2.2], ["Sabre large", <SabreLarge />, -3.2, 2.2], ["Arc", <Arc />, -0.7, 3.2], ["Fléau", <Fleau />, 1.7, 2.7], ["Marteau de guerre", <Masse />, 4.6, 3.1], ["Pavois", <Bouclier m={mat.ardoise} croix={mat.moutS} />, 7.8, 3.2]]];
const armes = (i: 0 | 1): Vue => ({w: 2400, h: 980, cam: {de: [0, 3.4, 40], vers: [0, 2.95, 0], fov: 10.9}, ombre: 9, halo: [15, 3.4], sc: <>{ARMES[i].map(([t, a, x, y]) => <Style key={t} px={5}><group position={[x, y, 0]} rotation={[0, -0.35, -0.06]}>{a}</group></Style>)}</>, et: ARMES[i].map(([t, , x]) => ({t, p: [x, -0.05, 0.6], s: 42}))});
export const VUES: Record<string, Vue> = {
	persos: {w: 3900, h: 1160, cam: {de: [0.15, 1.8, 22], vers: [0.15, 1.27, 0], fov: 10.5}, ombre: 8, sc: <Troupe L={PIED} />, et: noms(PIED)},
	riku3: {w: 3900, h: 1420, cam: {de: [0.2, 1.7, 22], vers: [0.2, 1.31, 0], fov: 8.9}, ombre: 7, sc: <Troupe L={RIKU3} px={5} />, et: RIKU3.map((r, i) => ({t: NOMV[i], p: [r.x, -0.1, 0.6], s: 62}))},
	riku3dos: {w: 3900, h: 1420, cam: {de: [0.2, 1.7, 22], vers: [0.2, 1.31, 0], fov: 8.9}, ombre: 7, sc: <Troupe L={RIKU3.map((r) => ({...r, lac: 155}))} px={5} />},
	riku3v: {w: 1000, h: 1000, n: 3, cam: {de: [0, 1.62, 20], vers: [0, 1.5, 0], fov: 4.7}, halo: [2.7, 1.6], ombre: 3, sc: null, i: (i) => {const f = proportionner(RIKU, VERSIONS[i]), k = 1 / (f.taille * 2.35); return {sc: <group position={[0, 1.6 - TETE(f) * k, 0]} scale={k}><Style px={6}><ActeurPoids f={RIKU} proportions={VERSIONS[i]} id="rikuv3" pos={[0, 0, 0]} lacet={4} /></Style></group>};}},
	troupeA: troupe("actuelles"), troupeC: troupe("classiques"), troupeH: troupe("humaines"), dosC: troupe("classiques", 172), dosH: troupe("humaines", 172), tqC: troupe("classiques", 48), tqH: troupe("humaines", 48),
	yeux: {w: 640, h: 640, n: 12, cam: {de: [0, 1.62, 20], vers: [0, 1.62, 0], fov: 3.15}, halo: [2.7, 1.6], ombre: 3, sc: null, i: (i) => gros(i)},
	ibuki: {w: 640, h: 640, n: 4, cam: {de: [0, 3.4, 20], vers: [0, 1.68, 0], fov: 3.15}, halo: [2.7, 1.6], ombre: 3, sc: null, i: (i) => gros(1, [0, -40, 40, -120][i])},
	silhouettes: {w: 4300, h: 1160, cam: {de: [0.2, 1.4, 26], vers: [0.2, 1.2, 0], fov: 9.2}, ombres: true, sc: <Troupe L={ECART} />, et: noms(ECART)},
	dos34: {w: 4300, h: 1160, cam: {de: [0.2, 1.8, 22], vers: [0.2, 1.27, 0], fov: 10.9}, ombre: 9, sc: <Troupe L={ECART.map((r) => ({...r, lac: 48, pose: undefined}))} />, et: noms(ECART, -0.12, 46)},
	dos: {w: 4300, h: 1160, cam: {de: [0.2, 1.8, 22], vers: [0.2, 1.27, 0], fov: 10.9}, ombre: 9, sc: <Troupe L={DOS} />, et: noms(DOS, -0.12, 46)},
	visages: {w: 640, h: 760, n: 12, cam: {de: [0, 1.62, 20], vers: [0, 1.58, 0], fov: 3.75}, halo: [2.7, 1.6], ombre: 3, sc: null, i: visage("humaines")},
	sept: {w: 2300, h: 1500, cam: {de: [0, 2.2, 40], vers: [-0.25, 4.4, 0], fov: 14.6}, ombre: 9, halo: [17, 4], sc: <><Troupe L={[{f: HEROS, x: -5.7, lac: 10}, {f: RIKU, x: 5.3, lac: -16, mine: "choc"}]} /><Style><MonstreSept pos={[0, 0, 0]} /></Style></>, et: [{t: "Le héros d'avant", p: [-5.7, -0.15, 0.6], s: 42}, {t: "Le monstre aux sept bras", p: [0, -0.15, 0.6], s: 42}, {t: "Riku", p: [5.3, -0.15, 0.6], s: 42}]},
	akiom: {w: 1450, h: 1500, cam: {de: [0, 1.9, 26], vers: [-0.55, 1.75, 0], fov: 9.6}, ombre: 5, halo: [8, 2], sc: <Troupe L={[{f: AKIO_MONSTRE, x: 0, lac: 6}]} />, et: [{t: "Akio monstre", p: [0, -0.12, 0.6], s: 42}]},
	metal: {w: 2300, h: 1100, cam: {de: [0, 1.75, 26], vers: [-0.25, 1.2, 0], fov: 6.9}, ombre: 5, halo: [8, 2], sc: <Troupe L={[1, 3, 5].map((k, i) => ({f: naomi(k), x: (i - 1) * 2.15, lac: 10 - 6 * i}))} />, et: [1, 3, 5].map((k, i) => ({t: `Naomi, stade ${k}`, p: [(i - 1) * 2.15, -0.12, 0.6], s: 42}))},
	geant: {w: 1900, h: 1700, cam: {de: [4, 1.7, 66], vers: [0, 17.2, 0], fov: 37}, ombre: 26, halo: [84, 16], sc: <><Geant /><Troupe px={3} L={[{f: RIKU, x: 12.4, z: 11, lac: 200}]} /></>, et: [{t: `Le monstre aux dix mille bras${(getInputProps() as {compte?: 1}).compte ? " " + compterArmes() : ""}`, p: [0, -0.9, 13], s: 52}, {t: "Riku", p: [15.9, 1.6, 11], s: 42}]},
	figurants: {w: 2400, h: 1000, cam: {de: [0, 1.75, 26], vers: [0, 1.15, 0], fov: 6.6}, ombre: 6, halo: [8, 2], sc: <Troupe L={[...GARDES, ...HABITANTS].map((f, i) => ({f, x: (i - 2) * 1.36, lac: 8 - 4 * i}))} />, et: [...GARDES, ...HABITANTS].map((f, i) => ({t: f.titre, p: [(i - 2) * 1.36, -0.12, 0.6], s: 36}))},
	armes1: armes(0), armes2: armes(1),
	hache: {w: 1000, h: 1300, cam: {de: [0, 0.2, 22], vers: [0.4, 0.2, 0], fov: 17}, sc: <Style px={5}><Hache /></Style>},
};
