// Planche « Nina v3 » (16/12/2026, retours de Sacha) : Nina avant (v2 : œil 20, tunique et jambières) | après (v3 : œil 26 doux, robe
// corail et nacre à jupe évasée) en pied sous 3 angles et en 8 expressions, puis la nouvelle barbe de papi (4 angles en pied, 4 têtes).
// Images : 0-5 pied (avant face, 3/4, dos, puis après), 6-21 expressions (8 avant, 8 après), 22-25 papi en pied, 26-29 tête de papi.
// Rendu : ../../node_modules/.bin/remotion render src/index.ts FicheNina out/t4/ville/nina --sequence --image-format=jpeg --concurrency=1
// (vues dans le décor : TestMurEau `nina-*`, `papi-gp`, `sable-*`, avec `--props='{"nina":"v2"}'` pour l'avant), puis outils/planche_nina.py.
import React from "react";
import {AbsoluteFill, getInputProps, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {MAIRE, NINA, NINA_V2, PAPI_CANNE} from "./TroupeVille";
import {EXPR_FICHE} from "./FicheVille";

export const N_FICHE_NINA = 30;
const Studio: React.FC = () => (<>
	<color attach="background" args={["#1d1f24"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);
const Vue: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4(), t = 1.3;
	let tenue: Tenue4, lacet = 0, tete = false, expr = "neutre";
	if (f < 6) {tenue = f < 3 ? NINA_V2 : NINA; lacet = [0, 40, 180][f % 3];}
	else if (f < 22) {const j = f - 6; tenue = j < 8 ? NINA_V2 : NINA; expr = EXPR_FICHE[j % 8]; tete = true;}
	else {tenue = PAPI_CANNE as Tenue4; lacet = [0, 40, 90, 180][(f - 22) % 4]; tete = f >= 26;}
	const T = tenue.taille ?? 1;
	const v = tete ? {de: V(f < 22 ? 4 : 0, 4.3 * T, 40), vers: V(0, 4.3 * T, 0), fov: 3.6 * T} : {de: V(0, 2.95, 70), vers: V(0, 2.95, 0), fov: 5.6};
	return (<><Studio /><Cam4 v={v} k={0} t={0} />
		{pret && <Perso4 nom="N" ouverts pos={[0, 0, 0]} lacet={lacet} t={t} ampl={0} {...tenue} expr={expr as Tenue4["formeOeil"] as never} />}</>);
};
export const FicheNina: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_NINA - 1);
	return (<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
		<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Vue f={f} /></ThreeCanvas>
	</AbsoluteFill>);
};

/** Planche papi et maire (17/12/2026, retours de Sacha sur la v5) : papi face, 3/4, profil, tête de face ; maire face, 3/4, dos, tête de 3/4.
 *  Rendu : remotion render src/index.ts FichePapiMaire out/t4/mureau/pm-<avant|apres> --sequence --image-format=jpeg --concurrency=1 */
export const N_FICHE_PM = 8;
const VuePM: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4(), t = 1.3, papi = f < 4, tenue = (papi ? PAPI_CANNE : MAIRE) as Tenue4, T = tenue.taille ?? 1;
	const lt = (getInputProps() as {lacetTete?: number}).lacetTete;
	const lacet = papi ? [0, 40, 90, lt ?? 15][f] : [0, 40, 180, lt ?? 30][f - 4], tete = f === 3 || f === 7;
	const v = tete ? {de: V(0, 4.25 * T, 40), vers: V(0, 4.25 * T, 0), fov: 3.8 * T} : {de: V(0, 2.95, 70), vers: V(0, 2.95, 0), fov: 5.6};
	return (<><Studio /><Cam4 v={v} k={0} t={0} />
		{pret && <Perso4 nom="P" ouverts pos={[0, 0, 0]} lacet={lacet} t={t} ampl={0} {...tenue} expr="neutre" parle={tete ? 0.6 : 0} />}</>);
};
export const FichePapiMaire: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_PM - 1);
	return (<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
		<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><VuePM f={f} /></ThreeCanvas>
	</AbsoluteFill>);
};
