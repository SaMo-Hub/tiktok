// Lumière cuite dans Blender (16/12/2026, essai sur la chaumière) : les rebonds de lumière (indirect) et l'occlusion sont
// calculés par Cycles et appliqués en lightMap / aoMap sur les lots du décor ; la lumière directe reste en temps réel (ombres nettes).
// Chaîne : 1) composition `ExportLieu4` (--props='{"lieu":"chaumiere"}') : exporte le lieu en GLB (maillages, matières, lumières)
//    vers `outils/cuisson/serveur.py` (POST sur 127.0.0.1:8765) ; 2) `blender -b -P outils/cuisson/cuire.py -- <lieu>` : 2e jeu d'UV,
//    cuisson indirecte + occlusion, export `public/cuisson/<lieu>.glb`, `<lieu>-lm.png`, `<lieu>-ao.png` ; 3) `<MaillagesCuits>` remplace
//    la géométrie des lots par celle du GLB cuit (UV1 = lightmap) et garde les matières d'origine.
import React, {useEffect, useMemo, useState} from "react";
import {continueRender, delayRender, getInputProps, staticFile} from "remotion";
import * as THREE from "three";
import {useThree} from "@react-three/fiber";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {Maillages} from "./Archi4";

type LotM = {m: THREE.Material; g: THREE.BufferGeometry}[];
const cache = new Map<string, Promise<{geos: Map<string, THREE.BufferGeometry>; lm: THREE.Texture; ao: THREE.Texture; k: number}>>();
const charger = (lieu: string) => {
	let p = cache.get(lieu);
	if (!p) {
		p = (async () => {
			const gltf = await new GLTFLoader().loadAsync(staticFile(`cuisson/${lieu}.glb`));
			const geos = new Map<string, THREE.BufferGeometry>();
			gltf.scene.updateMatrixWorld(true);
			gltf.scene.traverse((o) => {const m = o as THREE.Mesh; if (m.isMesh) {const g = m.geometry.clone(); g.applyMatrix4(m.matrixWorld); geos.set(m.name.replace(/\.\d+$/, ""), g);}});
			const tl = new THREE.TextureLoader();
			const [lm, ao] = await Promise.all([tl.loadAsync(staticFile(`cuisson/${lieu}-lm.png`)), tl.loadAsync(staticFile(`cuisson/${lieu}-ao.png`))]);
			for (const t of [lm, ao]) {t.flipY = false; t.channel = 1;}
			lm.colorSpace = THREE.SRGBColorSpace;
			// la lightmap est normalisée (8 bits) : facteur de Blender ; unités Blender = unités three / 683 (candela → W), × π (lambert)
			const j = await (await fetch(staticFile(`cuisson/${lieu}-lm.json`))).json() as {facteur: number};
			return {geos, lm, ao, k: j.facteur * 683 * Math.PI};
		})();
		cache.set(lieu, p);
	}
	return p;
};
/** Lots du décor avec lumière cuite si elle existe (sinon rendu temps réel ordinaire). `force` = intensité des rebonds cuits. */
export const MaillagesCuits: React.FC<{lot: LotM; nom: string; lieu: string; force?: number; ao?: number; defaut?: boolean}> = ({lot, nom, lieu, force = 1, ao = 1, defaut = true}) => {
	const P = getInputProps() as {sansCuisson?: boolean; cuisson?: boolean};
	const actif = (P.cuisson ?? defaut) && !P.sansCuisson;
	const [d, setD] = useState<Awaited<ReturnType<typeof charger>> | null>(null);
	// delayRender pendant le rendu (et non dans l'effet) : sinon la première image part sans la lumière cuite
	const [h] = useState(() => actif ? delayRender(`cuisson ${lieu}`) : null);
	const {advance} = useThree();
	useEffect(() => {
		if (h === null) return;
		charger(lieu).then((r) => setD(r)).catch((e) => {console.warn("lumière cuite absente", e); continueRender(h);});
	}, [h, lieu]);
	// Remotion ne redessine le canevas qu'au changement d'image : une fois les lots cuits montés, on redessine puis on libère l'image
	useEffect(() => {if (d && h !== null) {advance(performance.now()); continueRender(h);}}, [d, h, advance]);
	const mats = useMemo(() => d ? lot.map(({m}) => {
		const c = (m as THREE.MeshStandardMaterial).clone(); c.lightMap = d.lm; c.lightMapIntensity = force * d.k * ((getInputProps() as {forceCuisson?: number}).forceCuisson ?? 1); c.aoMap = d.ao; c.aoMapIntensity = ao; return c;
	}) : null, [d, lot, force, ao]);
	if (!d || !mats) return <Maillages lot={lot} nom={nom} />;
	return <>{lot.map(({m, g}, i) => {const geo = d.geos.get(`${nom}_${i}`); return <mesh key={i} name={`${nom}_${i}`} geometry={geo ?? g} material={geo ? mats[i] : m} castShadow receiveShadow />;})}</>;
};

