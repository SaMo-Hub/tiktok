// Chaumière du héros (décor t4, 15/12/2026), relevée sur « The Black Orb » (out/t4/ref/decors/chaumiere/) : pièce close
// à enduit ocre sur colombages sombres, solives et liens obliques, plancher, soubassement de pierre, fenêtres à croisillons
// donnant sur le village la nuit (vrais toits, fenêtres allumées, tours du château, lune), tables à bougies, étagères à
// pots, tapis rond à anneaux, lit à courtepointe, portemanteau (sa grande ombre sur le mur), tonneaux, porte cloutée.
// Lumière : les bougies sont LA lumière (lumières ponctuelles à ombres, décroissance au carré), lune bleue par les
// fenêtres ; Eclairage4 `bougies` sans soleil. Repère local : pièce x ∈ [-11, 11], z ∈ [-8, 8], plafond à 10.
import React, {useMemo} from "react";
import {getInputProps} from "remotion";
import * as THREE from "three";
import {Flamme, V3} from "./Decor4";
import {Collines, Faisceau, Halo, Lot, Lune, Maillages, CielEtoile, murPerce, Point, Tour, boite, cylindre} from "./Archi4";
import {alea} from "./Tex4";
import {bois2, courtepointe, enduit, matJeu, matLumi, matUni, PAL, pierre2, tapisRond, tuiles} from "./Mat4";
import type {Eclairage4Props} from "./Eclairage4";
import {MaillagesCuits} from "./Cuisson4";
/** Intensité des rebonds cuits (Blender) et de l'occlusion cuite. */
/** Lumière cuite de la chaumière : essai du 16/12/2026, pas nettement meilleure que les rebonds simulés → coupée par défaut
 * (`--props='{"cuisson":true}'` pour l'activer). `force` = multiplicateur des rebonds cuits. */
export const CUISSON_CHAUMIERE = {actif: false, force: 8, ao: 1};
/** Lumières de rebond « à la main » : seulement sans lumière cuite et hors export vers Blender (sinon rebonds comptés deux fois). */
const REBOND_SIMULE = () => {const p = getInputProps() as {sansCuisson?: boolean; export?: boolean}; const P = p as {cuisson?: boolean}; return !(P.cuisson ?? CUISSON_CHAUMIERE.actif) && !p.export;};

export const CHAUMIERE2 = {O: [5000, 0, 0] as V3, X: 11, Z: 8, H: 10};
const {X, Z, H} = CHAUMIERE2;
const FEN = {fond: {x: -4.5, y: 3.6, w: 3.8, h: 3.8}, gauche: {x: 2.5, y: 3.6, w: 3.4, h: 3.6}, face: {x: 5, y: 3.6, w: 3.4, h: 3.6}};
const PORTE = {z: -2.5, w: 3.2, h: 6.4};

/** Bougie de chaumière : cire, coulures, bougeoir de laiton, flamme, halo et vraie lumière à ombres. */
export const BougieC: React.FC<{p: V3; t: number; g?: number; i?: number; ombre?: boolean; h?: number}> = ({p, t, g = 0, i = 40, ombre = true, h = 0.9}) => {
	const vac = 1 + Math.sin(t * 9 + g) * 0.05 + Math.sin(t * 15.1 + g * 2) * 0.03;
	return (
		<group position={p}>
			<mesh geometry={cylindre(0.45, 0.55, 0.12, 12)} material={matUni("#c8962e", 0.35, 0.7)} position={[0, 0.06, 0]} castShadow />
			<mesh geometry={cylindre(0.2, 0.2, h, 12)} material={matUni("#f3ead0", 0.55)} position={[0, 0.12 + h / 2, 0]} castShadow />
			<mesh material={matUni("#f8f0dc", 0.5)} position={[0.12, 0.12 + h * 0.8, 0.1]} scale={[0.07, 0.25, 0.07]}><sphereGeometry args={[1, 8, 6]} /></mesh>
			<Flamme p={[0, 0.12 + h, 0]} s={1.15} t={t} g={g} />
			<Point p={[0, 0.12 + h + 0.55, 0]} c="#ffa448" i={i * vac} portee={30} ombre={ombre} taille={1024} biais={-0.003} />
		</group>
	);
};

/** Rangées de maisons de nuit (toits de tuiles, fenêtres allumées) le long de +z : [z, décalage x, nombre]. */
export const MaisonsNuit: React.FC<{rangees: [number, number, number][]; s?: number}> = ({rangees, s = 1}) => {
	const toit = matJeu("ch-toit", tuiles("nuit", "#3a2a3a"), 4), r = alea(5);
	return <>{rangees.flatMap(([z, dx, n], j) => Array.from({length: n}, (_, i) => {
		const w = 7 + ((i * 7 + j) % 4), h = 7 + ((i * 3 + j) % 5), d = 7, x = -n * 4.5 + i * 9 + dx, c = ["#6a5a70", "#5a5068", "#746278"][(i + j) % 3];
		const mur = matJeu(`ch-maison-${c}`, enduit(`nuit-${c}`, c), 4); void r;
		return <group key={`${j}-${i}`} position={[x * s, 0, z]} rotation={[0, Math.PI, 0]} scale={s}>
			<mesh geometry={boite(w, h, d)} material={mur} position={[0, h / 2, 0]} />
			{[-1, 1].map((k) => <mesh key={k} geometry={boite(w + 1, 0.4, d * 0.62)} material={toit} position={[0, h + d * 0.22, k * d * 0.24]} rotation={[k * 0.72, 0, 0]} />)}
			{[-0.25, 0.25].map((xx, k) => <mesh key={k} material={matLumi(k % 2 ? "#ffcf70" : "#ffb050", 1.5)} position={[xx * w, h * 0.55, d / 2 + 0.05]}><planeGeometry args={[1.2, 1.5]} /></mesh>)}
		</group>;
	}))}</>;
};
/** Village de nuit vu par les fenêtres : maisons à toits de tuiles, fenêtres allumées, tours du château, collines, lune. */
const VillageNuit: React.FC<{t: number}> = ({t}) => {
	const maisons = useMemo(() => {
		const r = alea(31), m: {p: V3; w: number; h: number; d: number; ry: number; c: string}[] = [];
		for (let i = 0; i < 26; i++) {
			const a = r() * Math.PI * 2, d = 26 + r() * 55;
			m.push({p: [Math.sin(a) * d, 0, Math.cos(a) * d], w: 7 + r() * 5, h: 6 + r() * 6, d: 6 + r() * 3, ry: a + (r() - 0.5) * 0.6, c: ["#6a5a70", "#5a5068", "#746278"][i % 3]});
		}
		return m;
	}, []);
	const toit = matJeu("ch-toit", tuiles("nuit", "#3a2a3a"), 4);
	return (
		<group>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}><circleGeometry args={[140, 32]} /><meshStandardMaterial color="#1a2a3a" roughness={1} /></mesh>
			{maisons.map((m, i) => {
				if (Math.abs(m.p[0]) < X + 6 && Math.abs(m.p[2]) < Z + 6) return null;
				const mur = matJeu(`ch-maison-${m.c}`, enduit(`nuit-${m.c}`, m.c), 4);
				return <group key={i} position={m.p} rotation={[0, m.ry, 0]}>
					<mesh geometry={boite(m.w, m.h, m.d)} material={mur} position={[0, m.h / 2, 0]} />
					{[-1, 1].map((c) => <mesh key={c} geometry={boite(m.w + 1, 0.4, m.d * 0.62)} material={toit} position={[0, m.h + m.d * 0.22, c * m.d * 0.24]} rotation={[c * 0.72, 0, 0]} />)}
					{[-0.25, 0.25].map((x, k) => <mesh key={k} material={matLumi(k % 2 ? "#ffcf70" : "#ffb050", 1.5)} position={[x * m.w, m.h * 0.55, m.d / 2 + 0.05]}><planeGeometry args={[1.2, 1.5]} /></mesh>)}
				</group>;
			})}
			{[[-40, -95, 4, 34], [-18, -110, 5, 46], [10, -100, 4, 38], [60, -90, 4.5, 30]].map(([x, z, r, h], i) => <Tour key={i} p={[x, 0, z]} r={r} h={h} t={t} ardoise={PAL.ardoiseNuit} fenetres="#ffcf70" pierreM={matJeu("ch-tour", pierre2("tour-nuit", ["#4a4a62", "#55556e", "#40405a"], "#1e1e2c", 6), 6)} />)}
			<Collines centre={[0, -1, 0]} r0={80} r1={400} haut={30} couleurs={["#16304a", "#1c3a52", "#122840"]} />
			<Lune p={[50, 70, -200]} d={34} />
			<CielEtoile centre={[0, 0, 0]} r={300} n={120} t={t} />
		</group>
	);
};

/** `bougie` (a22) : hauteur de cire de la bougie de la grande table (0,9 par défaut ; petite = presque consumée) ;
 * `ouvrage` (a22) : la grande table est dégagée pour la couture (sans pain ni livres devant la bougie). */
/** a25 : `sansPorte` retire le vantail (la porte vole en éclats : `PlanchesPorte` d'ObjetsFoudre). */
export const ChaumiereNuit: React.FC<{t: number; bougie?: number; ouvrage?: boolean; sansPorte?: boolean}> = ({t, bougie = 0.9, ouvrage, sansPorte}) => {
	const lots = useMemo(() => {
		const enduitM = matJeu("ch-enduit", enduit("ocre", "#d29a58"), 5, {rug: 0.95, relief: 1.2});
		const pierreM = matJeu("ch-pierre", pierre2("soubas", ["#7a6a5a", "#8a7a68", "#6a5c4e"], "#2a2018", 4), 3);
		const poutre = matJeu("ch-poutre", bois2("poutre", "#3a2212", 3), 2, {rug: 0.85});
		const sol = matJeu("ch-sol", bois2("plancher", "#7a4a26", 7, 512, false), 4, {rug: 0.75});
		const plafond = matJeu("ch-plafond", bois2("plafond2", "#4a2c18", 6, 512, false), 4, {rug: 0.9});
		const fer = matUni("#1e1b22", 0.5, 0.75);
		const l = new Lot();
		// murs percés (fenêtres, porte), épaisseur 0,6 ; murs d'enduit, soubassement de pierre
		const F = FEN;
		l.add(enduitM, murPerce(2 * X, H, 0.6, [{...F.fond, carre: true}]), [0, 0, -Z - 0.3]);
		l.add(enduitM, murPerce(2 * X, H, 0.6, [{...F.face, carre: true}]), [0, 0, Z + 0.3]);
		l.add(enduitM, murPerce(2 * Z, H, 0.6, [{...F.gauche, x: -F.gauche.x, carre: true}]), [-X - 0.3, 0, 0], [0, Math.PI / 2, 0]);
		l.add(enduitM, murPerce(2 * Z, H, 0.6, [{x: -PORTE.z, y: 0, w: PORTE.w, h: PORTE.h, carre: true}]), [X + 0.3, 0, 0], [0, Math.PI / 2, 0]);
		for (const [x, z, w, d] of [[0, -Z + 0.15, 2 * X, 0.3], [0, Z - 0.15, 2 * X, 0.3], [-X + 0.15, 0, 0.3, 2 * Z]] as number[][]) l.box(pierreM, [x, 0.6, z], [w, 1.2, d]);
		{const a = PORTE.z - PORTE.w / 2, b = PORTE.z + PORTE.w / 2; l.box(pierreM, [X - 0.15, 0.6, (-Z + a) / 2], [0.3, 1.2, a + Z]); l.box(pierreM, [X - 0.15, 0.6, (Z + b) / 2], [0.3, 1.2, Z - b]);}
		// colombages : poteaux, sablières, liens obliques (sur chaque mur, côté intérieur)
		const murs: {o: V3; ry: number; L: number; trous: {x: number; w: number}[]}[] = [
			{o: [0, 0, -Z + 0.05], ry: 0, L: 2 * X, trous: [{x: F.fond.x, w: F.fond.w}]},
			{o: [0, 0, Z - 0.05], ry: Math.PI, L: 2 * X, trous: [{x: -F.face.x, w: F.face.w}]},
			{o: [-X + 0.05, 0, 0], ry: Math.PI / 2, L: 2 * Z, trous: [{x: -F.gauche.x, w: F.gauche.w}]},
			{o: [X - 0.05, 0, 0], ry: -Math.PI / 2, L: 2 * Z, trous: [{x: PORTE.z, w: PORTE.w}]},
		];
		for (const m of murs) {
			const loc = (x: number, y: number, z = 0.18): V3 => {const c = Math.cos(m.ry), s = Math.sin(m.ry); return [m.o[0] + x * c + z * s, y, m.o[2] - x * s + z * c];};
			for (let x = -m.L / 2 + 0.25; x <= m.L / 2; x += m.L / 4 - 0.12) {
				if (m.trous.some((t) => Math.abs(x - t.x) < t.w / 2 + 0.3)) continue;
				l.add(poutre, boite(0.45, H, 0.36), loc(x, H / 2), [0, m.ry, 0]);
			}
			for (const y of [1.3, H - 0.6]) l.add(poutre, boite(m.L, 0.42, 0.38), loc(0, y), [0, m.ry, 0]);
			for (const t of m.trous) {
				for (const y of [F.fond.y - 0.2, F.fond.y + F.fond.h + 0.2]) if (t.w < 3.5 || y < 9) l.add(poutre, boite(t.w + 0.9, 0.36, 0.42), loc(t.x, y, 0.2), [0, m.ry, 0]);
				for (const dx of [-1, 1]) l.add(poutre, boite(0.36, t === m.trous[0] && m.ry === -Math.PI / 2 ? PORTE.h + 0.4 : F.fond.h + 0.8, 0.42), loc(t.x + dx * (t.w / 2 + 0.25), m.ry === -Math.PI / 2 ? (PORTE.h + 0.4) / 2 : F.fond.y + F.fond.h / 2, 0.2), [0, m.ry, 0]);
			}
			// liens obliques en croix de Saint-André dans les travées pleines
			for (let k = 0; k < 4; k++) {
				const x0 = -m.L / 2 + 0.25 + (k + 0.5) * (m.L / 4 - 0.12);
				if (m.trous.some((t) => Math.abs(x0 - t.x) < t.w / 2 + 1.8)) continue;
				const a = Math.atan2(H - 3, m.L / 4);
				l.add(poutre, boite(Math.hypot(m.L / 4, H - 3) - 0.6, 0.32, 0.3), loc(x0, H / 2 + 0.1, 0.16), [0, m.ry, a]);
			}
		}
		// plancher, plafond, solives, grosses poutres
		l.add(sol, boite(2 * X, 0.2, 2 * Z), [0, -0.1, 0]);
		l.add(plafond, boite(2 * X, 0.3, 2 * Z), [0, H + 0.15, 0]);
		for (let x = -X + 1.5; x < X; x += 2.6) l.box(poutre, [x, H - 0.3, 0], [0.45, 0.6, 2 * Z]);
		for (const z of [-3.2, 3.2]) l.box(poutre, [0, H - 0.75, z], [2 * X, 0.7, 0.6]);
		// croisillons des fenêtres + appuis
		const croisillons = (o: V3, ry: number, w: number, hh: number, y: number) => {
			const c = Math.cos(ry), s = Math.sin(ry), P = (x: number, yy: number, z = 0): V3 => [o[0] + x * c + z * s, yy, o[2] - x * s + z * c];
			l.add(poutre, boite(0.22, hh, 0.22), P(0, y + hh / 2), [0, ry, 0]); l.add(poutre, boite(w, 0.22, 0.22), P(0, y + hh * 0.55), [0, ry, 0]);
			l.add(poutre, boite(w + 0.8, 0.25, 0.9), P(0, y - 0.1, 0.2), [0, ry, 0]);
		};
		croisillons([F.fond.x, 0, -Z - 0.3], 0, F.fond.w, F.fond.h, F.fond.y);
		croisillons([F.face.x, 0, Z + 0.3], Math.PI, F.face.w, F.face.h, F.face.y);
		croisillons([-X - 0.3, 0, F.gauche.x], Math.PI / 2, F.gauche.w, F.gauche.h, F.gauche.y);
		// porte cloutée (vantail entrouvert)
		const porte = matJeu("ch-porte", bois2("porte-ch", "#5a3218", 5), [1.6, 3.2], {rug: 0.8});
		if (!sansPorte) {
		l.add(porte, boite(PORTE.w - 0.1, PORTE.h - 0.1, 0.25), [X + 0.05, PORTE.h / 2, PORTE.z], [0, Math.PI / 2, 0]);
		for (const y of [1.2, 3.2, 5.2]) l.add(fer, boite(PORTE.w - 0.4, 0.18, 0.08), [X - 0.12, y, PORTE.z], [0, Math.PI / 2, 0]);
		}
		// ---------- mobilier
		const meuble = matJeu("ch-meuble", bois2("meuble2", "#7a4a26", 4), 2, {rug: 0.75});
		const table = (x: number, z: number, w: number, d: number) => {l.box(meuble, [x, 3.1, z], [w, 0.28, d]); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) l.box(meuble, [x + a * (w / 2 - 0.35), 1.48, z + b * (d / 2 - 0.35)], [0.32, 2.96, 0.32]); l.box(meuble, [x, 0.7, z], [w - 0.8, 0.2, 0.2]);};
		table(-3.2, -3.2, 6, 3); table(5.2, 2.2, 4, 3);
		const tabouret = (x: number, z: number) => {l.add(meuble, cylindre(0.75, 0.75, 0.25, 10), [x, 2.0, z]); for (let k = 0; k < 3; k++) {const a = k * 2.1; l.box(meuble, [x + Math.cos(a) * 0.45, 0.95, z + Math.sin(a) * 0.45], [0.18, 1.9, 0.18], [Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12]);}};
		for (const [x, z] of [[-5.4, -0.9], [-1.1, -0.9], [3.4, 4.6], [7.1, 0.2], [2.6, -0.4]]) tabouret(x, z);
		// chaise à dossier
		l.box(meuble, [-6.9, 2.2, -3.2], [1.6, 0.22, 1.6]); l.box(meuble, [-7.6, 3.9, -3.2], [0.22, 3.4, 1.6]);
		for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) l.box(meuble, [-6.9 + a * 0.65, 1.1, -3.2 + b * 0.65], [0.2, 2.2, 0.2]);
		// étagères du mur du fond (à droite de la fenêtre) + étagère haute du mur gauche
		for (const y of [5.0, 6.9]) l.box(meuble, [3.6, y, -Z + 0.55], [6.4, 0.22, 0.9]);
		for (const x of [0.8, 6.4]) l.box(poutre, [x, 5.6, -Z + 0.45], [0.2, 0.9, 0.9]);
		l.box(meuble, [-X + 0.55, 6.6, -3.5], [0.9, 0.22, 5]);
		// lit à courtepointe (coin du fond à droite)
		l.box(meuble, [8.3, 1.0, -5.3], [4.2, 1.2, 5]); l.box(meuble, [8.3, 2.6, -7.6], [4.4, 3.6, 0.35]); l.box(meuble, [8.3, 1.8, -2.9], [4.4, 1.8, 0.3]);
		// tonneaux et caisses près de la porte
		const tonneau = matJeu("ch-tonneau", bois2("tonneau", "#6a3a1c", 10), [1.5, 2], {rug: 0.8});
		for (const [x, z] of [[9.6, 5.8], [8.0, 6.6]]) {l.add(tonneau, cylindre(0.85, 0.85, 2.2, 14), [x, 1.1, z]); for (const y of [0.4, 1.8]) l.add(fer, cylindre(0.88, 0.88, 0.14, 14, true), [x, y, z]);}
		l.box(meuble, [9.4, 0.7, 3.9], [1.6, 1.4, 1.6]); l.box(meuble, [9.4, 1.9, 3.9], [1.2, 1.0, 1.2], [0, 0.4, 0]);
		// buffet (mur de face) avec assiettes
		l.box(meuble, [-5.5, 1.8, Z - 0.9], [5, 3.6, 1.6]); l.box(meuble, [-5.5, 6.4, Z - 0.45], [5, 0.22, 0.8]);
		// portemanteau près du mur du fond (sa grande ombre sur le mur)
		l.add(poutre, cylindre(0.14, 0.18, 6.2, 8), [-0.8, 3.1, -6.6]); l.add(poutre, cylindre(0.7, 0.8, 0.2, 8), [-0.8, 0.1, -6.6]);
		for (let k = 0; k < 4; k++) {const a = k * Math.PI / 2 + 0.4; l.box(poutre, [-0.8 + Math.cos(a) * 0.5, 5.6 + (k % 2) * 0.4, -6.6 + Math.sin(a) * 0.5], [0.9, 0.12, 0.12], [0, -a, 0.6]);}
		for (const s of [-1, 1]) l.box(poutre, [-0.8 + s * 0.7, 6.4, -6.6], [0.12, 1.4, 0.12], [0, 0, s * 0.5]);
		return l.fusion();
	}, [sansPorte]);
	const pots = useMemo(() => {const r = alea(77); return Array.from({length: 11}, (_, i) => ({x: 0.9 + (i % 6) * 1.05 + (r() - 0.5) * 0.2, y: i < 6 ? 5.1 : 7.0, h: 0.6 + r() * 0.7, r: 0.25 + r() * 0.18, c: ["#8a5a3a", "#b07a4a", "#d8cdb0", "#5a6a7a", "#7a8a52", "#a0503a"][Math.floor(r() * 6)]}));}, []);
	const tapis = matJeu("ch-tapis", tapisRond(), [1, 1], {rug: 1});
	const lit = matJeu("ch-lit", courtepointe(), 4.4, {rug: 1});
	return (
		<group>
			<MaillagesCuits lot={lots} nom="ch" lieu="chaumiere" force={CUISSON_CHAUMIERE.force} ao={CUISSON_CHAUMIERE.ao} defaut={CUISSON_CHAUMIERE.actif} />
			<mesh material={tapis} position={[0.4, 0.04, 1.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[4.4, 64]} /></mesh>
			{/* UV du tapis : 0…1 sur le disque */}
			<mesh geometry={boite(4.2, 0.5, 4.6)} material={lit} position={[8.3, 1.85, -5.2]} castShadow receiveShadow />
			<mesh material={matUni("#efe6d2", 0.95)} position={[8.3, 2.3, -7.0]} scale={[1.5, 0.35, 0.6]} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
			{pots.map((p, i) => <mesh key={i} geometry={cylindre(p.r, p.r * 1.25, p.h, 10)} material={matUni(p.c, 0.6)} position={[p.x, p.y + 0.11 + p.h / 2, -Z + 0.55]} castShadow receiveShadow />)}
			{[0, 1, 2, 3].map((k) => <mesh key={k} geometry={cylindre(0.9, 0.9, 0.1, 16)} material={matUni(["#c8b48a", "#8a9aaa", "#d8cdb0", "#a07a4a"][k], 0.5)} position={[-7.1 + k * 1.1, 7.05, Z - 0.45]} rotation={[Math.PI / 2 - 0.25, 0, 0]} castShadow />)}
			{/* objets sur les tables : bols, pain, livres, chope */}
			<mesh geometry={cylindre(0.55, 0.35, 0.35, 12)} material={matUni("#8a5a3a", 0.6)} position={[-4.6, 3.42, -3.4]} castShadow />
			{!ouvrage && <>
				<mesh material={matUni("#c8883a", 0.8)} position={[-2.6, 3.5, -3.9]} scale={[0.8, 0.35, 0.5]} castShadow><sphereGeometry args={[1, 12, 8]} /></mesh>
				<mesh geometry={boite(1.3, 0.3, 1.0)} material={matUni("#6a2a2a", 0.7)} position={[-1.2, 3.39, -2.8]} rotation={[0, 0.3, 0]} castShadow />
				<mesh geometry={boite(1.2, 0.22, 0.9)} material={matUni("#2a3a6a", 0.7)} position={[-1.15, 3.62, -2.75]} rotation={[0, 0.1, 0]} castShadow />
			</>}
			<mesh geometry={cylindre(0.3, 0.3, 0.6, 10)} material={matUni("#9a9a9a", 0.4, 0.5)} position={[5.8, 3.55, 1.6]} castShadow />
			{/* chapeau sur le portemanteau */}
			<mesh material={matUni("#3a2a1a", 0.9)} position={[-0.3, 5.9, -6.3]} rotation={[0, 0, -0.5]} castShadow><coneGeometry args={[0.7, 1.1, 10]} /></mesh>
			<mesh geometry={boite(0.9, 2.6, 0.3)} material={matUni("#5a3a2a", 0.9)} position={[-1.35, 4.6, -6.6]} rotation={[0, 0, 0.12]} castShadow />
			{/* bougies : LA lumière de la pièce */}
			<BougieC p={[-2.0, 3.24, -2.7]} t={t} g={1} i={50 * (0.55 + 0.45 * bougie / 0.9)} h={bougie} />
			<BougieC p={[4.6, 3.24, 2.4]} t={t} g={3} i={42} />
			<BougieC p={[5.6, 5.11, -Z + 0.55]} t={t} g={5} i={8} ombre={false} h={0.6} />
			<BougieC p={[-X + 0.55, 6.71, -2.6]} t={t} g={7} i={7} ombre={false} h={0.5} />
			{/* rebond des bougies sur le plafond et les murs (lumière indirecte simulée, sans ombre) : les coins ne tombent plus au noir */}
			{REBOND_SIMULE() && <><Point p={[0.5, 8.6, -1]} c="#ff9a50" i={30} portee={22} />
			<Point p={[-6, 4, 4]} c="#c86a30" i={10} portee={14} /></>}
			{/* lune bleue par les fenêtres */}
			<Faisceau de={[FEN.fond.x + 4, 14, -Z - 14]} vers={[FEN.fond.x - 1, 0, 0]} c="#6a86ff" i={300} angle={14} portee={50} ombre />
			<Faisceau de={[-X - 14, 12, FEN.gauche.x + 4]} vers={[0, 0, FEN.gauche.x]} c="#6a86ff" i={180} angle={14} portee={50} />
			<group position={[0, 0, 0]}><VillageNuit t={t} /></group>
			<Halo p={[-2.0, 4.0 + bougie, -2.7]} c="#ffb060" s={5} o={0.25} />
		</group>
	);
};

export const ECL_CHAUMIERE: Partial<Eclairage4Props> = {
	amb: "bougies", ciel: [[0, "#0a1c9a"], [0.55, "#1a3ae0"], [1, "#3a66ff"]], brume: ["#1a2ab0", 90, 420], hemi: ["#ffb060", "#1a0c04", 0.02],
	soleil: {c: "#7a90ff", i: 1.3, dir: [-8, 14, -22], ombre: 34},
};
