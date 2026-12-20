// Rue du village de jour (décor t4, 15/12/2026), relevée sur « The Black Orb » (out/t4/ref/decors/village/) : pavés ronds,
// maisons à colombages à étage en encorbellement (enduit clair, pans de bois sombres, ardoises bleues, fenêtres à volets),
// guirlandes de fanions d'une façade à l'autre, tapis rouge bordé d'or pour le défilé, arbres, porte de ville à herse et
// bannières à clé, château de l'académie sur la colline au fond, collines et nuages. Soleil doré bas, ombres longues.
import React, {useMemo} from "react";
import * as THREE from "three";
import {V3} from "./Decor4";
import {Banniere4, Collines, Lot, Maillages, Nuages, Tour, boite, cylindre, rad} from "./Archi4";
import {alea} from "./Tex4";
import {ardoises, bois2, dalles2, enduit, matJeu, matLumi, matUni, PAL, pierre2, tuiles} from "./Mat4";
import {ChateauLoin} from "./LieuArene";
import type {Eclairage4Props} from "./Eclairage4";

export const VILLAGE = {O: [8000, 0, 0] as V3, demi: 8.5, z0: -96, z1: 74};

type Maison = {x: number; z: number; ry: number; w: number; h1: number; h2: number; d: number; enduit: string; toit: "ardoise" | "tuile"; seed: number};
/** Maison à colombages : rez de pierre ou d'enduit, étage en encorbellement, pans de bois en façade, toit à deux pentes. */
const ajouteMaison = (l: Lot, m: Maison, mats: Record<string, THREE.Material>) => {
	const r = alea(m.seed), c = Math.cos(m.ry), s = Math.sin(m.ry);
	const P = (x: number, y: number, z: number): V3 => [m.x + x * c + z * s, y, m.z - x * s + z * c];
	const R = (rx = 0, rz = 0): V3 => [rx, m.ry, rz];
	const {w, h1, h2, d} = m, mur = mats["enduit-" + m.enduit], bois = mats.poutre;
	l.add(r() < 0.5 ? mats.soubas : mur, boite(w, h1, d), P(0, h1 / 2, 0), R());
	l.add(mur, boite(w + 0.8, h2, d + 0.8), P(0, h1 + h2 / 2, 0), R());
	l.add(bois, boite(w + 1.0, 0.4, d + 1.0), P(0, h1 + 0.2, 0), R());
	// pans de bois de l'étage (façade avant, côté +z local) et du rez
	const zf = d / 2 + 0.45, n = Math.max(3, Math.round(w / 1.9));
	for (let i = 0; i <= n; i++) l.add(bois, boite(0.32, h2, 0.2), P(-w / 2 - 0.4 + (i * (w + 0.8)) / n, h1 + h2 / 2, zf), R());
	for (const y of [h1 + h2 * 0.45, h1 + h2 - 0.15]) l.add(bois, boite(w + 0.8, 0.28, 0.22), P(0, y, zf + 0.01), R());
	for (let i = 0; i < n; i++) if (i % 2 === 0) {const x0 = -w / 2 - 0.4 + ((i + 0.5) * (w + 0.8)) / n, L = Math.hypot((w + 0.8) / n, h2 * 0.45); l.add(bois, boite(L, 0.22, 0.18), P(x0, h1 + h2 * 0.23, zf + 0.02), R(0, Math.atan2(h2 * 0.45, (w + 0.8) / n) * (i % 4 ? 1 : -1)));}
	for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) l.add(bois, boite(0.36, h1, 0.24), P(x, h1 / 2, d / 2 + 0.05), R());
	// fenêtres de l'étage (vitres bleutées ou allumées), volets, appuis
	const nf = Math.max(2, Math.floor(w / 3));
	for (let i = 0; i < nf; i++) {
		const x = -w / 2 + ((i + 0.5) * w) / nf, y = h1 + h2 * 0.68;
		l.add(r() < 0.35 ? mats.vitreChaude : mats.vitre, boite(1.2, 1.5, 0.1), P(x, y, zf + 0.05), R());
		l.add(bois, boite(1.5, 0.18, 0.3), P(x, y - 0.85, zf + 0.12), R());
		l.add(bois, boite(0.12, 1.5, 0.14), P(x, y, zf + 0.1), R()); l.add(bois, boite(1.3, 0.12, 0.14), P(x, y + 0.15, zf + 0.1), R());
		for (const k of [-1, 1]) l.add(mats["volet" + (m.seed % 3)], boite(0.6, 1.6, 0.1), P(x + k * 0.95, y, zf + 0.08), R());
	}
	// porte et vitrine du rez
	l.add(mats.porte, boite(1.6, 2.9, 0.15), P(-w / 4, 1.45, d / 2 + 0.05), R());
	l.add(mats.vitre, boite(1.8, 1.4, 0.1), P(w / 4, 1.9, d / 2 + 0.05), R());
	l.add(bois, boite(2.2, 0.25, 0.5), P(w / 4, 1.1, d / 2 + 0.2), R());
	// toit à deux pentes (faîtage parallèle à la façade), pignons, cheminée
	const pente = rad(38), demi = (d + 1.6) / 2, L = demi / Math.cos(pente), ht = demi * Math.tan(pente), y0 = h1 + h2;
	for (const k of [-1, 1]) l.add(m.toit === "ardoise" ? mats.ardoise : mats.tuile, boite(w + 1.6, 0.35, L + 0.2), P(0, y0 + ht / 2, k * demi / 2), R(k * pente));
	const pig = new THREE.Shape([new THREE.Vector2(-(d + 0.8) / 2, 0), new THREE.Vector2((d + 0.8) / 2, 0), new THREE.Vector2(0, ht * 0.95)]);
	const gp = new THREE.ExtrudeGeometry(pig, {depth: 0.3, bevelEnabled: false});
	for (const k of [-1, 1]) l.add(mur, gp, P(k * (w / 2 + 0.25), y0, 0), [0, m.ry + Math.PI / 2, 0]);
	l.add(mats.soubas, boite(0.9, 2.4, 0.9), P(w * 0.25, y0 + ht * 0.7, -d * 0.15), R());
};

/** Arbre à facettes (houppier en boules). */
const Arbre: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
	<group position={p} scale={s}>
		<mesh geometry={cylindre(0.35, 0.5, 3.4, 7)} material={matUni("#5a3a22", 0.9)} position={[0, 1.7, 0]} castShadow />
		{[[0, 4.4, 0, 2.2], [1.2, 3.8, 0.4, 1.6], [-1.1, 3.9, -0.3, 1.7], [0.2, 5.6, 0.2, 1.5]].map(([x, y, z, r], i) =>
			<mesh key={i} material={matUni(["#3f8a36", "#4a9a3e", "#357a2e", "#5aa846"][i], 0.9)} position={[x, y, z]} scale={r} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /></mesh>)}
	</group>
);
/** Guirlande de fanions entre deux points (tombe en chaînette, fanions qui ondulent). */
const Guirlande: React.FC<{a: V3; b: V3; t: number; n?: number; seed?: number}> = ({a, b, t, n = 14, seed = 1}) => {
	const geo = useMemo(() => {const s = new THREE.Shape(); s.moveTo(-0.42, 0); s.lineTo(0.42, 0); s.lineTo(0, -1.0); s.closePath(); return new THREE.ShapeGeometry(s);}, []);
	const cols = ["#e8281a", "#ffd23a", "#2a7ae8", "#2fb84a", "#d93aa0", "#ff8a1a", "#8a3ad8"];
	const pts = Array.from({length: 24}, (_, i) => {const u = i / 23; return new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 1.4, a[2] + (b[2] - a[2]) * u);});
	const corde = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.035, 4), [a.join(), b.join()]);
	const ry = Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.PI / 2;
	return (
		<>
			<mesh geometry={corde} material={matUni("#3a3030", 0.9)} />
			{Array.from({length: n}, (_, i) => {const u = (i + 0.5) / n, y = a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 1.4; return <mesh key={i} geometry={geo} material={matUni(cols[(i + seed) % cols.length], 0.8, 0, 0, true)} position={[a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u]} rotation={[Math.sin(t * 2.2 + i + seed) * 0.15, ry, 0]} castShadow />;})}
		</>
	);
};
/** Porte de ville : tour carrée percée d'un arc, herse de fer, bannières à clé. Regarde vers +z. */
const PorteVille: React.FC<{p: V3; ry?: number; t: number}> = ({p, ry = 0, t}) => {
	const pm = matJeu("vil-tour", pierre2("vil-tour", ["#a89a86", "#b8aa94", "#988a78", "#c4b49c"], "#4a4034", 6), 6);
	return (
		<group position={p} rotation={[0, ry, 0]}>
			{[-1, 1].map((k) => <mesh key={k} geometry={boite(6, 20, 8)} material={pm} position={[k * 7, 10, 0]} castShadow receiveShadow />)}
			<mesh geometry={boite(8, 8, 8)} material={pm} position={[0, 16, 0]} castShadow receiveShadow />
			{Array.from({length: 7}, (_, i) => <mesh key={i} geometry={boite(1.4, 1.4, 8)} material={pm} position={[-9 + i * 3, 20.7, 0]} castShadow />)}
			{Array.from({length: 7}, (_, i) => <mesh key={`h${i}`} geometry={boite(0.25, 12, 0.25)} material={matUni("#2a2428", 0.5, 0.6)} position={[-3.4 + i * 1.13, 6, 3.6]} />)}
			{[2, 5, 8, 10.5].map((y) => <mesh key={y} geometry={boite(8, 0.25, 0.25)} material={matUni("#2a2428", 0.5, 0.6)} position={[0, y, 3.6]} />)}
			<mesh geometry={boite(8, 12, 0.2)} material={matUni("#0e0a0c", 1)} position={[0, 6, 2]} />
			<Banniere4 p={[-7, 17, 4.15]} c="#b3202a" sym="cle" w={3} h={7} t={t} />
			<Banniere4 p={[7, 17, 4.15]} c="#23348c" sym="cle" w={3} h={7} t={t} />
			{[-1, 1].map((k) => <mesh key={k} material={matLumi("#ffcf70", 1.3)} position={[k * 7, 13, 4.05]}><planeGeometry args={[1, 1.8]} /></mesh>)}
		</group>
	);
};

export const Village: React.FC<{t: number; nuit?: number}> = ({t, nuit = 0}) => {
	const {demi, z0, z1} = VILLAGE;
	const lots = useMemo(() => {
		const mats: Record<string, THREE.Material> = {
			poutre: matJeu("vil-poutre", bois2("vil-poutre", "#3a2416", 3), 2, {rug: 0.85}),
			soubas: matJeu("vil-soubas", pierre2("vil-soubas", ["#9a8c78", "#a89a84", "#8a7c6a"], "#3a3028", 4), 3),
			porte: matJeu("vil-porte", bois2("vil-porte", "#6a3a1c", 5), [1.6, 2.9]),
			vitre: matUni("#2a4a7a", 0.15, 0.3), vitreChaude: nuit ? matUni("#1a2040", 0.2, 0.3) : matLumi("#ffcf70", 1.2),
			volet0: matUni("#2a5a8a", 0.8), volet1: matUni("#8a2a2a", 0.8), volet2: matUni("#2a6a3a", 0.8),
			ardoise: matJeu("vil-ardoise", ardoises("vil", PAL.ardoise), [3, 3], {rug: 0.6}),
			tuile: matJeu("vil-tuile", tuiles("vil", "#a0442a"), 3),
		};
		for (const e of ["#ece2d0", "#e8d8b8", "#f0e8dc", "#e2cfae"]) mats["enduit-" + e] = matJeu(`vil-enduit-${e}`, enduit(`vil-${e}`, e), 4, {rug: 0.95});
		const l = new Lot(), r = alea(23), ends = ["#ece2d0", "#e8d8b8", "#f0e8dc", "#e2cfae"];
		for (const cote of [-1, 1]) {
			let z = z1 - 2;
			while (z > z0 + 14) {
				const w = 8 + Math.floor(r() * 4), d = 8, h1 = 4.2 + r() * 1.2, h2 = 4.6 + r() * 2.4;
				ajouteMaison(l, {x: cote * (demi + d / 2 + 0.6), z: z - w / 2, ry: cote < 0 ? Math.PI / 2 : -Math.PI / 2, w, h1, h2, d, enduit: ends[Math.floor(r() * 4)], toit: r() < 0.7 ? "ardoise" : "tuile", seed: Math.floor(r() * 1000)}, mats);
				z -= w + 0.4;
			}
		}
		return l.fusion();
	}, [nuit]);
	const pave = matJeu("vil-pave", dalles2("vil-pave", ["#8a8478", "#9a9488", "#7a7468", "#a8a092", "#6e6a62"], "#3a342c", 9, 1024, 0.15, 0.05), 6, {rug: 0.9, relief: 1.4});
	const tapis = matUni(nuit ? "#58090f" : "#b3141e", 0.9), or = matUni("#d6a437", 0.32, 0.75);
	const guirlandes = useMemo(() => {const r = alea(5); return Array.from({length: 11}, (_, i) => {const z = z1 - 8 - i * 13; return {a: [-demi - 0.4, 10.5 + r() * 1.5, z] as V3, b: [demi + 0.4, 10.5 + r() * 1.5, z - 5 - r() * 4] as V3};});}, []);
	return (
		<group>
			<Maillages lot={lots} />
			<mesh geometry={boite(2 * demi + 40, 0.2, z1 - z0 + 40)} material={pave} position={[0, -0.1, (z0 + z1) / 2]} receiveShadow />
			<mesh geometry={boite(5.6, 0.05, 70)} material={tapis} position={[0, 0.03, -5]} receiveShadow />
			{[-1, 1].map((k) => <mesh key={k} geometry={boite(0.35, 0.06, 70)} material={or} position={[k * 2.95, 0.035, -5]} receiveShadow />)}
			{guirlandes.filter((_, i) => nuit !== 2 && (!nuit || i % 2 === 0)).map((g, i) => <Guirlande key={i} a={g.a} b={g.b} t={t} seed={i} />)}
			<PorteVille p={[0, 0, z1 + 4]} ry={Math.PI} t={t} />
			{[[-14, -44], [15, -20], [-15, 8], [15, 40], [-15, 56], [12, -90], [-12, -100]].map(([x, z], i) => <Arbre key={i} p={[x * 1.6, 0, z]} s={1.3} />)}
			{/* fond : colline et château de l'académie, collines, nuages */}
			<mesh position={[0, -26, -170]} scale={[130, 52, 58]} receiveShadow><sphereGeometry args={[1, 18, 10]} /><meshStandardMaterial color="#4f9a3e" roughness={1} flatShading /></mesh>
			{/* enceinte du château au pied de la colline : courtine crénelée, tours, rangée d'arbres */}
			<mesh geometry={boite(150, 20, 4)} material={matJeu("vil-tour", pierre2("vil-tour", ["#a89a86", "#b8aa94", "#988a78", "#c4b49c"], "#4a4034", 6), 6)} position={[0, 10, -128]} castShadow receiveShadow />
			{Array.from({length: 38}, (_, i) => <mesh key={`cr${i}`} geometry={boite(2, 2, 4)} material={matJeu("vil-tour", pierre2("vil-tour", ["#a89a86", "#b8aa94", "#988a78", "#c4b49c"], "#4a4034", 6), 6)} position={[-74 + i * 4, 21, -128]} castShadow />)}
			{[-45, -15, 15, 45].map((x, i) => <Tour key={`ct${i}`} p={[x, 0, -126]} r={4.5} h={28} t={t} drapeau={["#e8c020", "#c8202a", "#2a8fd8", "#e8c020"][i]} pierreM={matJeu("vil-tour", pierre2("vil-tour", ["#a89a86", "#b8aa94", "#988a78", "#c4b49c"], "#4a4034", 6), 6)} />)}
			{Array.from({length: 14}, (_, i) => <Arbre key={`ra${i}`} p={[-65 + i * 10 + Math.sin(i * 3.1) * 2, 0, -118 + Math.cos(i * 2.3) * 2]} s={2.2 + (i % 3) * 0.4} />)}
			<ChateauLoin p={[0, 24, -178]} t={t} s={1.3} />
			{[[-40, -110], [42, -120], [-60, 120], [55, 130]].map(([x, z], i) => <Arbre key={`l${i}`} p={[x, 0, z]} s={3} />)}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.25, 0]} receiveShadow><circleGeometry args={[140, 48]} /><meshStandardMaterial color="#5a9a46" roughness={1} /></mesh>
			<Collines centre={[0, -1, 0]} r0={130} r1={600} haut={50} seed={3} couleurs={["#4a8a3a", "#5a9a42", "#3f7a34", "#6aaa4a"]} />
			<Tour p={[-48, 0, 110]} r={5} h={34} t={t} drapeau="#e8c020" />
			<Nuages centre={[0, 95, -160]} n={10} etendue={[420, 160]} seed={21} taille={1.6} />
			<Nuages centre={[0, 95, 200]} n={9} etendue={[420, 160]} seed={22} taille={1.6} />
		</group>
	);
};
export const ECL_VILLAGE: Partial<Eclairage4Props> = {
	amb: "jour", ciel: [[0, "#2a6ad8"], [0.55, "#6aaef4"], [0.9, "#dce6f2"], [1, "#f8dcb8"]], brume: ["#e8dcd0", 150, 650], hemi: ["#9ab8ff", "#b89068", 1.6],
	soleil: {c: "#ffc882", i: 4.2, dir: [-24, 19, 16], ombre: 45},
};
