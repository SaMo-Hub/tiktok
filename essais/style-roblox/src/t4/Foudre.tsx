// « La flamme blanche » partie 4 : « La foudre » (a25, 17/12/2026). Même technique que a24 (Tournoi.tsx) : un plan = {n, t, lieu, vue (repère LOCAL du lieu), jeu},
// une seule horloge (la voix : episodes/a25-flamme-blanche-p4/{lignes,mots,bouche}.json), Eclairage4 + ECL_REF, FX5, Anim4, visages animés.
// Règles de Sacha (retours sur a22-a24) : personne n'est rigide (couche vivante partout), un combat = UNE simulation continue en temps absolu
// (FoudreSim.ts : Milo, Zéphine, éclairs, marques, sauts de torche en torche ; les plans ne font que filmer), un plan par membre de phrase.
// Objets propres à l'épisode : ObjetsFoudre.tsx (éclairs, marques brûlées, ombre qui se lève, cent torches, éclair brisé, porte, menottes, couloir).
import React from "react";
import {AbsoluteFill, Audio, getInputProps, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Angles4, Perso4Props, repereMain4, usePret4} from "./Perso4";
import {PersoVif4, Vif, propsVif} from "./PersoVif4";
import {Partie, VIF, ajouter, mix, COURBES, tremble, sautille, encourager, recul, rireVif, cles, lancerFoudre, marcheFiere, prendre} from "./Anim4";
import {Cam4, V, V3, Vue4, cibleVue, Flamme} from "./Decor4";
import {COME, DIRECTRICE4, GARDE4_A, GARDE4_B, MERE4, MILO, ZEPHINE, figurant} from "./Troupe4";
import {Eclairage4, Eclairage4Props} from "./Eclairage4";
import {ECL_REF, PEAU_FONCEE} from "./EclRef";
import {LIEUX} from "./Decors4";
import {Vide} from "./Lieux4";
import {Anneau5, Eclats5, Etincelles5, Lumiere5, Poussiere5} from "./FX5";
import {FlammeCouleur} from "./FX5Extra";
import {EpeeLumiere, TraineeEpee, matriceLameDansMain} from "./EpeeLumiere";
import {pose, poser, miroir} from "./Poses4";
import {Arene} from "./LieuArene";
import {ChaumiereNuit} from "./LieuChaumiere";
import {Pluie5} from "./Pluie5";
import {Etoffe, MERE_C, Plan, choc, gros, vif} from "./FlammeBlanche";
import {SansOmbre, TorcheMain, SixYeuxSol} from "./ObjetsPrixOmbre";
import {Gong, PlaqueSable, SoleilCiel, VapeurStagne} from "./ObjetsTournoi";
import {
	CordesLumiere, Corde, Eclair, EclairBrise, EclairsCorps, ImpactFoudre, Marque, MarquesBrulees, Menottes, OmbreLevee, PlanchesPorte, SableTombant,
	TORCHES_N, hautTorche, posTorche, COULOIR, Torches, OmbreSol, FumeeGrise,
} from "./ObjetsFoudre";
import {Halo, ADDITIF} from "./Archi4";
import {Foule as FouleA} from "./Archi4";
import {
	COUPS, DUREE_FOUDRE, E_FIN, FIN_FOUDRE, GARDE, L, M, MP, PA, PR, PORTE, SAUTS, T_AIR0, T_CAST_D, SAUT0, departSaut0, T_CAST_G, T_COUP, T_DASH0, T_DASH1, T_DIVE, T_FEAR, T_GO0, T_GONG, T_HOP0,
	T_KNEE, T_PLANT, T_PR0, T_PR1, T_RUN0, T_SW1, T_SW_OFF, T_UP, T_ZBACK, T_ZOFF, T_BRISE, ZD, ZP, ZS, MAINS_Z, CIBLE_D, CIBLE_G, blanches, dispM, fenetre, k01, lis, mx, miloAng, miloEtat,
	milieuBlitz, orbite, posCoup, teteSaut, zephEtat, HOP_DT, lacetVers, SWINGS_T, ombreK, ombreTord,
} from "./FoudreSim";
import mots from "../../episodes/a25-flamme-blanche-p4/mots.json";
import bouches from "../../episodes/a25-flamme-blanche-p4/bouche.json";

const SLUG = "a25-flamme-blanche-p4";
export {DUREE_FOUDRE, FIN_FOUDRE};
const B = bouches as unknown as Record<string, string>;
const brut = (s: string, i: number) => (i >= 0 && i < s.length ? (s.charCodeAt(i) - 48) / 9 : 0);
const en = (qui: string, t: number) => {
	const s = B[qui]; if (!s || typeof s !== "string") return 0;
	const i = Math.round(t * 30), m = (j: number) => Math.max(brut(s, j - 2), brut(s, j - 1), brut(s, j), brut(s, j + 1), brut(s, j + 2));
	return (m(i - 1) + 2 * m(i) + m(i + 1)) / 4;
};
type Ex = Perso4Props["expr"];
const VG = "village" as const, CH = "chaumiere" as const, AR = "arene" as const, CO = "couloir" as const;
const S3 = Math.sin;

// ---------------------------------------------------------------- lumières
const NUIT_RUE: Partial<Eclairage4Props> = {...ECL_REF.toitNuit, hemi: ["#8a94e8", "#222a5a", 1.5]};
const SOL_PLUS: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [-26, 21, 20], ombre: 66}};
const SOL_MOINS: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [-26, 21, -20], ombre: 66}};
const SOL_G: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [-30, 21, -4], ombre: 66}};
const SOL_D: Partial<Eclairage4Props> = {soleil: {c: "#ffc884", i: 4.4, dir: [30, 21, -4], ombre: 66}};
const SOL_HAUT: Partial<Eclairage4Props> = {soleil: {c: "#ffd49a", i: 4.6, dir: [-12, 34, -8], ombre: 66}};

// ---------------------------------------------------------------- distribution
const GARDE_A = {...GARDE4_A}, GARDE_B = {...GARDE4_B};
const FOULE_F = [0, 1, 2, 3, 4, 5].map((i) => figurant(5400 + i * 13, {maison: (["feu", "eau", "terre", "foudre", "air", "feu"] as const)[i], genre: i % 3 === 2 ? "fille" : "garcon"}));
const AMI_A = figurant(5201, {maison: "feu", genre: "garcon"}), AMI_B = figurant(5207, {maison: "feu", genre: "garcon"});

// ---------------------------------------------------------------- Milo et Zéphine (simulation de FoudreSim)
const T_SW2 = T_RUN0 - 0.3;
const MILO_EXPR: Ex = [[0, "determine"], [T_GONG + 0.4, "calme"], [T_GO0 - 0.2, "surpris"], [COUPS[0].t, "douleur"], [COUPS[0].t + 0.35, "peur"], [COUPS[1].t, "douleur"], [COUPS[1].t + 0.3, "colere"], [COUPS[2].t, "douleur"], [COUPS[2].t + 0.3, "determine"],
	[COUPS[3].t, "douleur"], [COUPS[3].t + 0.15, "colere"], [COUPS[5].t, "douleur"], [COUPS[5].t + 0.15, "colere"], [COUPS[9].t, "douleur"], [M(6, "tombé"), "malheureux"], [L(7) + 1.0, "peur"], [M(8, "Toute"), "horreur"], [M(9, "Non") - 0.1, "determine"], [M(10, "compris") + 0.3, "determine"],
	[M(10, "rapide", 0, 1) - 0.4, "colere"], [T_UP, "determine"], [T_PR0, "colere"], [T_COUP + 0.6, "neutre"], [M(16, "souri"), "neutre"], [M(17, "Personne"), "sourire"], [L(18), "determine"]];
const propsMilo = (t: number): Perso4Props & Vif => {const e = miloEtat(t); return {nom: "Mi", ...MILO, pos: e.p, lacet: e.lacet, t, ampl: 0.3, a: poser(miloAng(t)), humeur: "tendu", vif: 0.5, parties: VIF.souffle};};
const repereEpee = (t: number) => repereMain4(propsVif(propsMilo(t)), -1);
const epeeMilo = (t: number): React.ReactNode => {
	const naiss = (a: number) => a < 0.4;
	if (t > T_SW1 - 0.46 && t < T_SW_OFF) {const a = t - T_SW1; return <EpeeLumiere age={a} variante="etoile" angle={naiss(a) ? 0 : 30} roule={naiss(a) ? 90 : 0} tourne={naiss(a) ? -22 : 0} lumiere={14} />;}
	if (t > T_SW2 - 0.46 && t < T_DIVE + 0.1) {const a = t - T_SW2; return <EpeeLumiere age={a} variante="etoile" angle={naiss(a) ? 0 : 30} roule={naiss(a) ? 90 : 0} tourne={naiss(a) ? -22 : 0} lumiere={14} />;}
	if (t >= T_PR0 - 0.05) return <EpeeLumiere age={Math.max(0.2, t - T_PR0 + 0.3)} variante="etoile" angle={t > T_COUP + 0.9 ? 90 : 30} lumiere={14} />;
	return undefined;
};
const MiloD: React.FC<{t: number; regard?: [number, number]; ouverts?: boolean}> = ({t, regard, ouverts}) => {
	const e = miloEtat(t); if (!e.vis) return null;
	const p = propsMilo(t);
	return <PersoVif4 {...p} expr={MILO_EXPR} regard={regard} ouverts={ouverts} objetD={epeeMilo(t)} />;
};
const ZE_EXPR: Ex = [[0, "sourire"], [M(2, "Elle"), "malice"], [T_ZOFF, "malice"], [T_ZBACK, "moqueur"], [T_HOP0, "surpris"], [T_CAST_G - 0.5, "colere"], [T_CAST_D + 0.4, "surpris"], [L(14) - 0.2, "horreur"], [T_COUP, "choque"], [T_COUP + 0.9, "surpris"],
	[M(16, "souri") - 0.15, "joie"], [M(17, "Personne"), "joie"], [M(17, "dit"), "sourire"]];
const propsZ = (t: number): Perso4Props & Vif => {
	const z = zephEtat(t);
	return {nom: "Ze", ...ZEPHINE, pos: z.p, lacet: z.lacet, t, ampl: 0.4, a: poser(z.a), humeur: "fier", vif: 0.9, parties: t > T_COUP + 0.5 ? VIF.haut : z.coup >= 0 ? VIF.souffle : VIF.corps};
};
const parleZ = (t: number) => t > M(17, "Personne") - 0.05 && t < M(17, "dit") + 0.05 ? en("narr", t) : 0;
const ZephD: React.FC<{t: number; regard?: [number, number]}> = ({t, regard}) => {
	const z = zephEtat(t); if (!z.vis) return null;
	const p = propsZ(t), o = t > T_FEAR && t < T_COUP ? 0.45 : t > T_COUP + 0.4 ? 0 : 1;
	return <>
		<PersoVif4 {...p} expr={ZE_EXPR} parle={parleZ(t)} regard={regard} />
		<EclairsCorps vrai p={[z.p[0], z.p[1] + 3.0, z.p[2]]} t={t} r={t > T_FEAR && t < T_COUP ? 2.4 : 1.9} n={z.coup >= 0 ? 4 : t > T_FEAR && t < T_COUP ? 6 : 2} seed={3} o={o * (t > T_FEAR && t < T_COUP ? 0.5 + 0.5 * Math.abs(S3(t * 17)) : 1)} />
	</>;
};
/** Point du corps de Milo touché par le coup i. */
const pointCoup = (i: number): V3 => {
	const c = COUPS[i], m = milieuBlitz(c.t), a = (c.phi * Math.PI) / 180, h = c.part === "dos" ? 3.7 : c.part === "visage" ? 5.0 : c.part === "jambes" ? 1.3 : c.part === "tete" ? 5.4 : 3.3;
	const r = c.part === "dos" ? 0.9 : c.part === "visage" ? 0.9 : 0.8;
	return [m[0] + r * Math.sin(a), h, m[2] + r * Math.cos(a)];
};
const MARQUES: Marque[] = [{p: ZP, t0: T_ZOFF + 0.05, r: 1.7}, ...COUPS.map((c, i) => ({p: posCoup(i), t0: c.t, r: 1.1 + 0.25 * (i % 3), rot: i * 1.7})), {p: CIBLE_G, t0: T_CAST_G + 0.1, r: 1.8}, {p: CIBLE_D, t0: T_CAST_D + 0.1, r: 1.8}];
const BOLT_V: V3 = [-1.2, 13.5, 11.2];
const CORDES: Corde[] = [SAUT0, ...SAUTS].map((s) => ({a: s.a, b: s.b, t0: s.t0, dur: 2.2, h: s.h, pousse: s.t1 - s.t0}));

/** Le duel : une simulation continue (poses, positions, éclairs, marques, sauts de lumière) filmée par chaque plan. */
const Duel: React.FC<{t: number; sansM?: boolean; sansZ?: boolean; regardM?: [number, number]; regardZ?: [number, number]; sansMarques?: boolean; flame?: boolean}> = ({t, sansM, sansZ, regardM, regardZ, sansMarques, flame = true}) => {
	const tm = teteSaut(t);
	const ia = COUPS.findIndex((c, i) => i < COUPS.length - 1 && t >= fenetre(i)[1] && t < fenetre(i + 1)[0]);
	const sepa = ia >= 0 ? {de: posCoup(ia), vers: posCoup(ia + 1), t0: fenetre(ia)[1], dur: fenetre(ia + 1)[0] - fenetre(ia)[1]} : null;
	const retour = t >= fenetre(COUPS.length - 1)[1] && t < T_ZBACK ? {de: posCoup(COUPS.length - 1), vers: ZS, t0: fenetre(COUPS.length - 1)[1], dur: T_ZBACK - fenetre(COUPS.length - 1)[1]} : null;
	const gap = sepa ?? retour;
	const orb = t >= T_ZOFF && t < fenetre(0)[0];
	const hau = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
	return <>
		<PlaqueSable p={[0, 0, 14]} r={12.5} />
		{!sansMarques && !(getInputProps() as {sansMarques?: boolean}).sansMarques && <MarquesBrulees marques={MARQUES} t={t} />}
		{ombreK(t) > 0 && !(getInputProps() as {sansOmbre?: boolean}).sansOmbre && <OmbreLevee tenue={MILO} p={[milieuBlitz(t)[0], 0, milieuBlitz(t)[2] - 3.4]} lacet={0} k={ombreK(t)} t={t} tord={ombreTord(t)} />}
		{!sansM && <MiloD t={t} regard={regardM} />}
		{!sansM && t > COUPS[9].t + 0.3 && t < 19.5 && <FumeeGrise p={[milieuBlitz(t)[0] + 0.7, 3.3, milieuBlitz(t)[2]]} t={t} k={1 - k01(t, 18.7, 19.4)} />}
		{!sansZ && <ZephD t={t} regard={regardZ} />}
		{/* trait de foudre de Zéphine : l'orbite avant le premier coup, puis les passages d'un coup à l'autre */}
		{orb && [0, 1].map((i) => <Eclair vrai key={i} de={hau(orbite(t - 0.16 - i * 0.03), 0.4)} vers={hau(orbite(t), 0.4)} age={0.01} dur={0.5} seed={3 + i} w={0.12} branches={2} n={6} amp={0.14} halo={0.9} fige={false} />)}
		{orb && <Halo p={orbite(t)} c="#d8b8ff" s={4.5} o={0.7} />}
		{t >= T_ZOFF && t < T_ZOFF + 0.25 && <><Eclair vrai de={hau(ZP, 3)} vers={hau(orbite(T_ZOFF + 0.2), 0.6)} age={t - T_ZOFF} dur={0.25} seed={9} w={0.14} /><ImpactFoudre p={hau(ZP, 0.3)} age={t - T_ZOFF} s={1.2} seed={2} /></>}
		{gap && [0, 1].map((i) => <Eclair vrai key={i} de={hau(gap.de, 2.4)} vers={hau(gap.vers, 2.4)} age={0.01} dur={0.3} seed={21 + i * 4 + (gap.t0 * 7) % 5} w={0.1} branches={2} n={7} amp={0.12} halo={0.7} />)}
		{COUPS.map((c, i) => t >= c.t - 0.03 && t < c.t + 1.5 && <React.Fragment key={i}>
			<ImpactFoudre p={pointCoup(i)} age={t - c.t} s={i < 3 ? 0.5 : i === 9 ? 1.0 : 0.8} seed={i + 1} />
			{t < c.t + 0.1 && <Eclair vrai de={hau(posCoup(i), 2.8)} vers={pointCoup(i)} age={Math.max(0, t - c.t + 0.03)} dur={0.14} seed={40 + i} w={0.12} />}
		</React.Fragment>)}
		{/* traînée de l'épée dans le vide */}
		{t > T_COUP - 0.3 && t < T_COUP + 0.3 && <TraineeEpee histoire={(dt) => repereEpee(t - dt)} t={t} variante="etoile" angle={30} />}
		{/* l'insert « Zéphine file » */}
		{t >= T_DASH0 && t < T_DASH0 + 0.3 && <>{[0, 1, 2].map((q) => <Eclair vrai key={q} de={hau(ZS, 2.6)} vers={hau(ZD, 2.4)} age={t - T_DASH0} dur={0.34} seed={61 + q * 5} w={q === 0 ? 0.2 : 0.1} branches={q === 0 ? 7 : 3} n={14} amp={0.14} halo={q === 0 ? 1 : 0.2} />)}</>}
		{t >= T_DASH1 - 0.3 && t < T_DASH1 && <>{[0, 1, 2].map((q) => <Eclair vrai key={q} de={hau(ZD, 2.4)} vers={hau(ZS, 2.6)} age={t - (T_DASH1 - 0.3)} dur={0.34} seed={63 + q * 5} w={q === 0 ? 0.2 : 0.1} branches={q === 0 ? 7 : 3} n={14} amp={0.14} halo={q === 0 ? 1 : 0.2} />)}</>}
		{t >= T_DASH0 && t < T_DASH1 && <Halo p={[mx(ZS[0], ZD[0], lis(k01(t, T_DASH0, T_DASH0 + 0.22))) * (t < T_DASH0 + 0.4 ? 1 : 0) + (t >= T_DASH0 + 0.4 ? mx(ZD[0], ZS[0], lis(k01(t, T_DASH1 - 0.22, T_DASH1))) : 0), 2.4, mx(ZS[2], ZD[2], lis(k01(t, T_DASH0, T_DASH0 + 0.22)))]} c="#c8a0ff" s={1.8} o={0.3} />}
		{/* sauts de lumière : sillages, tête lumineuse, éclairs tirés trop tard par Zéphine */}
		<CordesLumiere cordes={CORDES} t={t} ep={1.1} />
		{tm && <><Halo p={tm} c="#fff2c8" s={5} o={0.9} /><Halo p={tm} c="#ffd070" s={12} o={0.4} /><mesh position={tm}><sphereGeometry args={[0.55, 14, 10]} /><meshBasicMaterial color={new THREE.Color(5, 4.4, 3.2)} toneMapped={false} /></mesh><Etincelles5 p={tm} age={(t * 3) % 0.4} n={10} vitesse={6} dur={0.4} c="#ffe8a0" seed={4} /></>}
		{SAUTS.map((s, k) => t >= s.t1 + 0.06 && t < s.t1 + 0.2 && k < SAUTS.length - 2 ? <Eclair vrai key={k} de={MAINS_Z} vers={s.b} age={t - (s.t1 + 0.06)} dur={0.14} seed={80 + k} w={0.14} branches={2} halo={0.7} /> : null)}
		{SAUTS.map((s, k) => t >= s.t1 - 0.02 && t < s.t1 + 0.5 && s.ib !== undefined ? <React.Fragment key={"a" + k}><Etincelles5 p={hautTorche(s.ib)} age={t - s.t1 + 0.02} n={18} vitesse={8} dur={0.5} c="#fff0c0" seed={k + 2} /><Halo p={hautTorche(s.ib)} c="#fff6e0" s={9} o={0.7 * (1 - k01(t, s.t1, s.t1 + 0.5))} /></React.Fragment> : null)}
		{/* Zéphine tire à gauche, puis à droite : trop tard */}
		{[[T_CAST_G, CIBLE_G], [T_CAST_D, CIBLE_D]].map(([tc, c], i) => t >= (tc as number) - 0.04 && t < (tc as number) + 1.4 && <React.Fragment key={"c" + i}>
			<ImpactFoudre p={[(c as V3)[0], 0.3, (c as V3)[2]]} age={t - (tc as number)} s={1.0} seed={7 + i} />
			{t < (tc as number) + 0.16 && <Eclair vrai de={MAINS_Z} vers={[(c as V3)[0], 0.4, (c as V3)[2]]} age={Math.max(0, t - (tc as number) + 0.04)} dur={0.2} seed={90 + i * 3} w={0.17} branches={3} />}
		</React.Fragment>)}
		{/* les flammes qui lâchent Milo */}
		{flame && <><Jaillissement p={[PR[0], 0, PR[2]]} t={t} t0={T_PR0 - 0.3} t1={T_PR0 + 0.5} /><Jaillissement p={[PR[0], 0, PR[2]]} t={t} t0={T_PR1 - 0.2} t1={T_PR1 + 0.5} /><Jaillissement p={PA} t={t} t0={T_AIR0 - 0.3} t1={T_AIR0 + 0.6} g={0.6} /></>}
		{/* le dernier éclair : il se fige à la lame, puis se brise comme du verre */}
		{t > T_COUP - 0.34 && t < T_COUP && <Eclair de={MAINS_Z} vers={BOLT_V} age={Math.max(0.0, t - (T_COUP - 0.34))} dur={0.5} seed={120} w={0.2} branches={4} n={12} amp={0.06} halo={1.1} />}
		<EclairBrise de={MAINS_Z} vers={BOLT_V} t={t} t0={T_COUP} tf={T_BRISE} seed={5} />
		{t > T_COUP && t < T_COUP + 0.9 && <ImpactFoudre p={BOLT_V} age={t - T_COUP} s={1.6} seed={11} fumee={false} />}
	</>;
};
/** Flamme blanche qui s'ouvre sur le sol (ou en l'air) : Milo y plonge ou en ressort. */
const Jaillissement: React.FC<{p: V3; t: number; t0: number; t1: number; g?: number}> = ({p, t, t0, t1, g = 1}) => {
	if (t < t0 || t > t1 + 0.4) return null;
	const nait = lis(k01(t, t0, t0 + 0.2)), eteint = lis(k01(t, t1 - 0.2, t1 + 0.35));
	return <group>
		{[0, 1, 2].map((i) => <FlammeCouleur key={i} p={[p[0] + Math.cos(i * 2.1) * 0.7 * g, p[1] + 1.0 * g, p[2] + Math.sin(i * 2.1) * 0.7 * g]} c="#ffe9b8" t={t} s={2.2 * g} nait={nait} eteint={eteint} graine={i + 3} emissif={[2.6, 2.3, 1.8]} />)}
		<Halo p={[p[0], p[1] + 1.5 * g, p[2]]} c="#fff6e0" s={9 * g} o={0.6 * nait * (1 - eteint)} />
		<pointLight position={[p[0], p[1] + 2.2, p[2]]} color="#fff0d0" intensity={26 * nait * (1 - eteint)} distance={18} decay={1.6} />
	</group>;
};

// ---------------------------------------------------------------- tempête sur la ville (ligne 0)
const T_B1 = M(0, "foudre") + 0.16, T_B2 = M(0, "deux") - 0.04;
const BOLTS_ZEPH: {t: number; dx: number; y: number; z: number}[] = [{t: M(0, "Zéphine") + 0.12, dx: -2.0, y: 5.2, z: 65.4}, {t: M(0, "Zéphine") + 0.34, dx: 2.1, y: 3.4, z: 65.0}, {t: M(0, "si") + 0.1, dx: -2.3, y: 5.8, z: 65.6},
	{t: M(0, "Cent") + 0.04, dx: 2.0, y: 4.0, z: 65.3}, {t: M(0, "Cent") + 0.33, dx: -1.8, y: 4.6, z: 65.8}, {t: M(0, "Cent") + 0.62, dx: 2.2, y: 5.8, z: 65.2}];
const Tempete: React.FC<{t: number}> = ({t}) => {
	const bolts = [{t: T_B1, de: [4, 70, 83] as V3, vers: [0, 24, 78] as V3}, {t: T_B2, de: [-18, 64, 60] as V3, vers: [-10, 0.5, 57] as V3}];
	const flash = [T_B1, T_B2, ...BOLTS_ZEPH.map((b) => b.t)].reduce((s, b) => s + (t >= b ? Math.exp(-(t - b) * 9) : 0), 0);
	return <>
		<Pluie5 centre={[0, 14, 50]} etendue={[50, 40, 70]} n={1600} t={t} vitesse={46} />
		{bolts.map((b, i) => <Eclair key={i} de={b.de} vers={b.vers} age={t - b.t} dur={0.3} seed={i + 1} w={0.5} branches={3} n={12} amp={0.08} />)}
		{t >= T_B1 && t < T_B1 + 1.3 && <ImpactFoudre p={[0, 24, 77]} age={t - T_B1} s={2.2} seed={3} />}
		{t >= T_B2 && t < T_B2 + 1.0 && <ImpactFoudre p={[-10, 1, 57]} age={t - T_B2} s={1.6} seed={6} />}
		<pointLight position={[0, 20, 62]} color="#b890ff" intensity={110 * Math.min(1, flash)} distance={90} decay={1.4} />
	</>;
};
const ZephPluie: React.FC<{t: number; regard?: [number, number]}> = ({t, regard}) => {
	const a = poser({brasD: [26, 48, 12, 0, 0], brasG: [26, 48, 12, 0, 0], cou: [-6, 4, 3], taille: [-4, 0, 0], jambeD: [-6, 14, 0, 12], jambeG: [-4, 12, 0, 12], racine: [0, 0, 0]});
	return <>
		<PersoVif4 nom="Ze" {...ZEPHINE} pos={[0, 0, 64]} lacet={180} t={t} ampl={0.4} expr={[[0, "sourire"], [M(0, "Zéphine"), "malice"], [M(0, "si"), "moqueur"]]} a={ajouter(a, sautille(t, 6, 0.3), ["jambeD", "jambeG"])} humeur="fier" vif={0.9} parties={VIF.corps} />
		<EclairsCorps vrai p={[0, 3.0, 64]} t={t} r={2.0} n={3} seed={5} />
		{BOLTS_ZEPH.map((b, i) => <React.Fragment key={i}>
			<Eclair vrai de={[b.dx + 3.5, 42, b.z + 3]} vers={[b.dx, 0.1, b.z]} age={t - b.t} dur={0.22} seed={30 + i} w={0.1} branches={6} n={16} amp={0.12} halo={0.8} />
			{t >= b.t - 0.01 && t < b.t + 1.2 && <ImpactFoudre p={[b.dx, 0.15, b.z]} age={t - b.t} s={0.9} seed={i + 12} fumee={false} />}
			<Halo p={[b.dx, 1.4, b.z]} c="#e8d0ff" s={5} o={t >= b.t && t < b.t + 0.25 ? 0.3 * (1 - (t - b.t) / 0.25) : 0} /></React.Fragment>)}
	</>;
};

// ---------------------------------------------------------------- la mère (a24 + corps entier translucide)
const MERE_A = (t: number): Angles4 => ({...pose("assis", t, {sol: false}), brasD: [28, -10, 56, 18, 0], brasG: [28, 10, 56, 18, 0], cou: [-6, -14, 0]});
const MereF: React.FC<{t: number; k?: number; long?: number; corps?: number; expr?: Ex; regard?: [number, number]; bras?: Angles4; grains?: boolean; sansEtoffe?: boolean}> = ({t, k = 0, long = 0.5, corps = 0, expr = "sourire", regard = [0, -0.4], bras, grains, sansEtoffe}) => {
	const a = bras ? {...MERE_A(t), ...bras} : MERE_A(t);
	const pm: Perso4Props & Vif = {nom: "Mere", ...MERE4, pos: MERE_C, lacet: 10, t, ampl: 0.5, a, expr, regard, vif: 1.0, humeur: "triste", parties: VIF.assis, fantome: k > 0 || corps > 0 ? {k, long, corps} : undefined};
	const pv = propsVif(pm);
	const main = (c: 1 | -1): V3 => {const v = new THREE.Vector3(0, -0.2, 0.2).applyMatrix4(repereMain4(pv, c)); return [v.x, v.y, v.z];};
	return <>
		<SansOmbre><PersoVif4 {...pm} /></SansOmbre>{!sansEtoffe && <Etoffe />}
		{grains && k > 0.1 && ([-1, 1] as const).flatMap((c) => [0, 1, 2].map((i) => <Etincelles5 key={`${c}${i}`} p={main(c)} age={((t * 1.1 + i * 0.4 + (c > 0 ? 0.5 : 0)) % 1.3)} n={6} vitesse={1.1} dur={1.3} c="#bfe0ff" seed={i + 4 + c} haut={1.3} />))}
	</>;
};
/** Base et pointe de la lame de Milo (monde local de l'arène) après le coup final. */
const lameMonde = (t: number): {b: V3; p: V3; ax: THREE.Vector3} => {
	const m = repereEpee(t).clone().multiply(matriceLameDansMain(t > T_COUP + 0.9 ? 90 : 30, 0, 0)), b = new THREE.Vector3(0, 0, 0).applyMatrix4(m), q = new THREE.Vector3(0, 4.0, 0).applyMatrix4(m);
	return {b: [b.x, b.y, b.z], p: [q.x, q.y, q.z], ax: q.clone().sub(b).normalize()};
};
const mainMilo = (t: number, cote: 1 | -1 = -1): V3 => {const v = new THREE.Vector3(0, -0.3, 0.25).applyMatrix4(repereMain4(propsVif(propsMilo(t)), cote)); return [v.x, v.y, v.z];};

// ---------------------------------------------------------------- foule proche, banderoles
const Foule6: React.FC<{t: number; z?: number; expr?: Ex; joie?: boolean; face?: boolean}> = ({t, z = 12, expr = "surpris", joie, face}) => <>
	{FOULE_F.map((f, i) => <PersoVif4 key={i} nom={"Fg" + i} {...f} pos={[-7.5 + i * 3.0, 0, z + (i % 2) * 1.2]} lacet={(joie && !face ? 0 : 180) + (i - 2.5) * 8} t={t + i * 0.7} ampl={0.4} expr={joie ? (i % 2 ? "joie" : "rire") : expr}
		a={poser(joie ? encourager(t, i * 1.7 + 0.3, 1) : ajouter(recul(t - 0.1 - i * 0.06, i), sautille(t, i, 0.3), ["jambeD", "jambeG"]))} humeur="nerveux" vif={0.6} parties={VIF.haut} />)}
</>;
const texBanniere = (txt: string) => {
	const c = document.createElement("canvas"); c.width = 512; c.height = 160; const g = c.getContext("2d")!;
	g.fillStyle = "#f4ead0"; g.fillRect(0, 0, 512, 160); g.fillStyle = "#d8c8a0"; for (let i = 0; i < 30; i++) g.fillRect(Math.random() * 512, Math.random() * 160, 40, 2);
	g.fillStyle = "#c8201c"; g.font = "900 120px Outfit, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 86);
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const Banderole: React.FC<{p: V3; ry?: number; w?: number; t: number; txt?: string; g?: number}> = ({p, ry = 0, w = 6, t, txt = "MILO", g = 0}) => {
	const tex = React.useMemo(() => texBanniere(txt), [txt]);
	return <mesh position={[p[0], p[1] + 0.2 * S3(t * 3 + g), p[2]]} rotation={[0, ry, 0.04 * S3(t * 2.4 + g)]}><planeGeometry args={[w, w * 0.31]} /><meshBasicMaterial map={tex} side={THREE.DoubleSide} toneMapped={false} /></mesh>;
};

// ---------------------------------------------------------------- Côme, directrice, gardes
const COME_POD: V3 = [0, 7.6, 38.7];
const Come: React.FC<{t: number; p?: V3; lacet?: number; expr?: Ex; a?: Angles4; parle?: boolean; regard?: [number, number]; parties?: readonly Partie[]; objetD?: React.ReactNode}> = ({t, p = COME_POD, lacet = 180, expr = "mepris", a, parle, regard, parties = VIF.corps, objetD}) => (
	<PersoVif4 nom="Come" {...COME} pos={p} lacet={lacet} t={t} ampl={0.3} expr={expr} parle={parle ? en("come", t) : 0} a={a ?? pose("brasCroises", t)} regard={regard} humeur="fier" vif={0.9} parties={parties} objetD={objetD} />
);
const a19 = (t: number): Angles4 => poser({brasG: [50, 6, 96, -20, 0], brasD: [8, 10, 20], taille: [6, 0, 0], cou: [-2, 0, 0]});
const mainCome19 = (t: number): V3 => [COME_POD[0] + 0.1, COME_POD[1] + 2.5, COME_POD[2] - 0.95];
const AMIS_P: V3[] = [[-3.5, 7.6, 38.5], [3.7, 7.6, 38.5]];
const Amis: React.FC<{t: number; debout?: boolean; ecartes?: number; tourne?: number}> = ({t, debout, ecartes = 0, tourne = 0}) => <>
	<PersoVif4 nom="Ami1" {...AMI_A} pos={[AMIS_P[0][0] - 2.2 * ecartes, AMIS_P[0][1], AMIS_P[0][2]]} lacet={176} t={t + 1} ampl={0.4} expr="surpris" a={poser(ajouter(ajouter(pose("repos", t, {sol: false}), sautille(t, 1, 0.3)), {cou: [0, -40 * tourne, 0]}))} humeur="joyeux" vif={0.9} parties={debout ? VIF.haut : VIF.corps} />
	<PersoVif4 nom="Ami2" {...AMI_B} pos={[AMIS_P[1][0] + 2.2 * ecartes, AMIS_P[1][1], AMIS_P[1][2]]} lacet={186} t={t + 2} ampl={0.4} expr="surpris" a={poser(ajouter(ajouter(pose("repos", t, {sol: false}), sautille(t, 4, 0.3)), {cou: [0, 40 * tourne, 0]}))} humeur="joyeux" vif={0.9} parties={debout ? VIF.haut : VIF.corps} />
</>;
const Dir: React.FC<{t: number; p?: V3; lacet?: number; expr?: Ex; a?: Angles4; parle?: boolean}> = ({t, p = LOGE_P_, lacet = 0, expr = "mepris", a, parle}) => (
	<PersoVif4 nom="Dir" {...DIRECTRICE4} pos={p} lacet={lacet} t={t} ampl={0.4} expr={expr} parle={parle ? en("directrice", t) : 0} a={a ?? poser({brasG: [24, 4, 82, 70, 10], brasD: [24, 4, 82, 70, 10]})} humeur="fier" vif={0.9} parties={VIF.debout} />
);
const LOGE_P_: V3 = [0, 11.8, -45.8];
const Garde: React.FC<{t: number; p: V3; lacet: number; b?: boolean; torche?: boolean}> = ({t, p, lacet, b, torche = true}) => (
	<PersoVif4 nom={b ? "Ga2" : "Ga1"} {...(b ? GARDE_B : GARDE_A)} pos={p} lacet={lacet} t={t} ampl={0.4} expr="determine" a={poser(torche ? {brasD: [60, 20, 70, 0, 0], brasG: [20, 12, 40], taille: [2, 0, 0]} : {brasD: [12, 10, 20], brasG: [12, 10, 20]})} humeur="tendu" vif={0.7} parties={VIF.corps} objetD={torche ? <TorcheMain t={t} g={b ? 4 : 1} lumiere={22} /> : undefined} />
);

// ---------------------------------------------------------------- plans
const DEG = Math.PI / 180;
type Pl = Plan & {suivi?: (t: number) => {de: V3; vers: V3; fov?: number; flou?: number}; sujetF?: (t: number) => V3; eclF?: (t: number) => Partial<Eclairage4Props>; sansPorte?: boolean; vague?: number; exalte?: number; sansTorches?: boolean; echTorches?: number; lieuProps?: Record<string, unknown>; sansFoule?: boolean};
const VUE0 = {de: [0, 5, 0] as V3, vers: [0, 5, -1] as V3, fov: 40, flou: 0};
/** Le soleil de la fin : descend de 42° à 4° au-dessus de l'horizon (côté −x), passe derrière les tours de la galerie, la lumière rougit. */
const kSoleil = (t: number) => k01(t, M(27, "Et"), FIN_FOUDRE - 0.2);
const dirCouchant = (t: number): V3 => {const k = kSoleil(t), el = mx(42, 3, k) * DEG; return [-Math.cos(el) * 30, Math.sin(el) * 30, -6];};
const CIEL_J: string[] = ["#2a6ad8", "#6aaef4", "#d8e4f0", "#f8dcb8"], CIEL_O: string[] = ["#d8782a", "#f0904a", "#f8b060", "#ffd090"], CIEL_R: string[] = ["#5a1030", "#b02a20", "#e05020", "#ff8030"];
const melCoul = (a: string[], b: string[], k: number) => a.map((c, i) => "#" + new THREE.Color(c).lerp(new THREE.Color(b[i]), k).getHexString());
const eclCouchant = (t: number): Partial<Eclairage4Props> => {const k = kSoleil(t), cc = k < 0.5 ? melCoul(CIEL_J, CIEL_O, k * 2) : melCoul(CIEL_O, CIEL_R, (k - 0.5) * 2); return {ciel: cc.map((c, i) => [[0, 0.5, 0.85, 1][i], c] as [number, string]), soleil: {c: k < 0.6 ? "#ffc070" : "#ff7a3a", i: 4.4 * mx(1, 0.5, k), dir: dirCouchant(t), ombre: 66}, etal: {expo: mx(1, 0.72, k)}};};
const Z_TETE = (t: number): V3 => {const z = zephEtat(t); return [z.p[0], z.p[1] + 4.8, z.p[2]];};
const HM = (t: number): V3 => {const e = miloEtat(t); return [e.p[0], e.p[1] + (t > COUPS[9].t + 0.3 && t < T_UP ? 3.0 : 4.7), e.p[2]];};
const suitM = (t: number, lag = 0.1): V3 => {const a = miloEtat(t - lag).p, b = miloEtat(t - lag * 2).p; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];};
const MO = 11;   // Milo (z) pendant le blitz
const PLANS: Pl[] = [
	// ======================================== A. ligne 0 : la foudre ne frappe jamais deux fois (rafale)
	{n: "0a", t: 0, lieu: VG, vue: {de: [-7, 13, 12], vers: [0, 17, 76], a: [-5, 13.5, 18], aVers: [0, 18, 76], fov: 50, flou: 0}, sujet: null, ecl: {...NUIT_RUE, force: 1.1}, jeu: ({t}) => <Tempete t={t} />},
	{n: "0b", t: M(0, "deux") - 0.16, lieu: VG, vue: {de: [-7, 14.5, 26], vers: [-3, 18, 76], a: [-5, 15, 31], aVers: [-2, 19, 76], fov: 50, flou: 0}, sujet: null, ecl: {...NUIT_RUE, force: 1.1}, jeu: ({t}) => <Tempete t={t} />},
	{n: "0c", t: M(0, "Zéphine") - 0.12, lieu: VG, vue: gros([0, 4.6, 64], 150, 12.5, {flou: 4, pas: 1.4, fov: 38, dy: -1.2}), sujet: [0, 4.6, 64], rayon: 3, ecl: {...NUIT_RUE, forcePerso: 1.1, etal: {...(NUIT_RUE.etal ?? {}), expo: 0.72}}, jeu: ({t}) => <><Tempete t={t} /><ZephPluie t={t} /></>},
	{n: "0d", t: M(0, "si") - 0.05, lieu: VG, vue: gros([0, 4.9, 64], 172, 8.8, {flou: 5, pas: 1.0, fov: 32, dy: 0}), sujet: [0, 4.9, 64], rayon: 2.4, ecl: {...NUIT_RUE, forcePerso: 1.1, etal: {...(NUIT_RUE.etal ?? {}), expo: 0.72}}, jeu: ({t}) => <><Tempete t={t} /><ZephPluie t={t} /></>},
	{n: "0e", t: M(0, "Cent") - 0.05, lieu: VG, vue: gros([-0.2, 4.5, 64], 130, 10.5, {flou: 4, pas: 1.0, fov: 36, dy: 0}), sujet: [0, 4.5, 64], rayon: 2.6, ecl: {...NUIT_RUE, forcePerso: 1.1, etal: {...(NUIT_RUE.etal ?? {}), expo: 0.72}}, jeu: ({t}) => <><Tempete t={t} /><ZephPluie t={t} /></>},
	{n: "0f", t: M(0, "Cent") + 0.27, lieu: VG, vue: gros([0.8, 4.4, 64], 215, 11.5, {flou: 4, pas: 1.0, fov: 36, dy: 0.2}), sujet: [0, 4.4, 64], rayon: 2.6, ecl: {...NUIT_RUE, forcePerso: 1.1, etal: {...(NUIT_RUE.etal ?? {}), expo: 0.72}}, jeu: ({t}) => <><Tempete t={t} /><ZephPluie t={t} /></>},
	{n: "0g", t: M(0, "Cent") + 0.58, lieu: VG, vue: gros([0, 4.8, 64], 185, 12, {flou: 4, pas: 1.4, fov: 38, dy: -1.6}), sujet: [0, 4.8, 64], rayon: 2.6, ecl: {...NUIT_RUE, forcePerso: 1.1, etal: {...(NUIT_RUE.etal ?? {}), expo: 0.72}}, jeu: ({t}) => <><Tempete t={t} /><ZephPluie t={t} /></>},
	// ======================================== B. ligne 1 : la mère s'efface jusqu'aux épaules
	{n: "1a", t: L(1) - 0.04, lieu: CH, vue: gros([MERE_C[0], 5.0, MERE_C[2]], 28, 10.5, {flou: 5, pas: 1.3, dy: 0.2, fov: 34}), sujet: [MERE_C[0], 5.0, MERE_C[2]], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 0.95},
		jeu: ({t}) => <MereF t={t} k={lis(k01(t, M(1, "s'effaçait") - 0.1, M(1, "épaules") + 0.1))} long={2.0} grains expr={[[0, "triste"], [M(1, "épaules"), "sourire"]]} />},
	{n: "1b", t: M(1, "jusqu'aux") - 0.1, lieu: CH, vue: gros([MERE_C[0] - 0.5, 4.2, MERE_C[2] + 0.2], 62, 8.6, {flou: 3, pas: 0.9, fov: 38, dy: 0.5}), sujet: [MERE_C[0], 4.3, MERE_C[2]], rayon: 2.8, ecl: {...ECL_REF.bougie, forcePerso: 1.0},
		jeu: ({t}) => <><MereF t={t} k={lis(k01(t, M(1, "s'effaçait") - 0.1, M(1, "épaules") + 0.1))} long={2.0} grains expr="sourire" regard={[0.3, 0]} />
			<Froid p={[MERE_C[0] - 0.4, 0, MERE_C[2] - 1.9]} i={70} /><PersoVif4 nom="Mi" {...MILO} pos={[MERE_C[0] - 0.4, 0, MERE_C[2] - 1.9]} lacet={8} t={t} ampl={0.4} expr="triste" a={poser({brasD: [78, 26, 8, 0, 0], brasG: [78, -26, 8, 0, 0], taille: [10, 0, 0], cou: [12, 0, 0]})} humeur="tendu" vif={1} parties={VIF.corps} /></>},
	{n: "1c", t: M(1, "Il") - 0.1, lieu: CH, vue: gros([-4.4, 4.7, -1.8], -30, 9.0, {flou: 3, pas: 0.8, fov: 40, dy: 0}), sujet: [-4.4, 4.7, -1.8], rayon: 3, ecl: {...ECL_REF.bougie, forcePerso: 1.6},
		jeu: ({t}) => {const k = lis(k01(t, M(1, "restait") - 0.1, M(1, "combats") + 0.2)), tir = Math.abs(S3(t * 9)) * (1 - k);
			return <><MereF t={t} k={1} long={2.0} expr="sourire" /><Froid p={[-4.4, 0, -1.8]} i={70} /><PersoVif4 nom="Mi" {...MILO} pos={[-4.4, 0, -1.8]} lacet={-20} t={t} ampl={0.4} expr={[[0, "triste"], [M(1, "restait"), "determine"]]} a={poser({brasD: [40 + 6 * tir, -6, 100, 20, 0], brasG: [40 + 6 * tir, 6, 100, 20, 0], taille: [8 * k, 0, 0], cou: [-4, 0, 0], racine: [0, 3 * k, 0]})} humeur="tendu" vif={1} parties={VIF.corps} /></>;}},
	{n: "1d", t: M(1, "deux") - 0.08, lieu: CH, vue: gros([-4.4, 4.7, -1.8], -22, 8.2, {flou: 5, pas: 1.0, fov: 34, dy: 0}), sujet: [-4.4, 4.7, -1.8], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 1.8},
		 jeu: ({t}) => <><Froid p={[-4.4, 0, -1.8]} i={70} /><PersoVif4 nom="Mi" {...MILO} pos={[-4.4, 0, -1.8]} lacet={-20} t={t} ampl={0.4} expr="determine" a={poser({brasD: [40, -6, 100, 20, 0], brasG: [40, 6, 100, 20, 0], taille: [8, 0, 0], cou: [-4, 0, 0], racine: [0, 3, 0]})} humeur="tendu" vif={1} parties={VIF.corps} /></>},
	// ======================================== C. ligne 2 : Zéphine entre en souriant
	{n: "2a", t: L(2) - 0.06, lieu: AR, vue: {de: [2.4, 4.6, 14], vers: [2.4, 4.7, 37], a: [2.4, 4.6, 17], aVers: [2.4, 4.7, 37], fov: 40, flou: 0}, sujetF: (t) => [zephEtat(t).p[0], 4.7, zephEtat(t).p[2]], rayon: 3, ecl: {...SOL_MOINS, forcePerso: 1.6}, vague: 0.4, exalte: 0.5,
		jeu: ({t}) => <><Duel t={t} sansM sansMarques /></>},
	{n: "2b", t: M(2, "souriant") - 0.1, lieu: AR, vue: {de: [-3, 3.2, 12], vers: [3, 14, 44], a: [-2, 3.6, 14], aVers: [3, 15, 44], fov: 52, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, vague: 0.9, exalte: 0.8,
		jeu: ({t}) => <Foule6 t={t} z={26} joie />},
	{n: "2c", t: M(2, "Elle") - 0.1, lieu: AR, vue: gros([ZP[0], 4.9, ZP[2]], 195, 9.5, {flou: 5, pas: 1.4, fov: 34, dy: -0.2}), sujetF: (t) => [zephEtat(t).p[0], 4.9, zephEtat(t).p[2]], rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.7}, vague: 0.6, exalte: 0.7,
		jeu: ({t}) => <Duel t={t} sansM sansMarques />},
	{n: "2d", t: M(2, "perdu") - 0.18, lieu: AR, vue: gros([0, 4.6, MP[2]], 20, 9.2, {flou: 5, pas: 1.3, fov: 34, dy: -0.2}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_PLUS, forcePerso: 1.7}, vague: 0.6, exalte: 0.7,
		jeu: ({t}) => <Duel t={t} sansZ sansMarques />},
	// ======================================== D. ligne 3 : le gong, elle a disparu
	{n: "3a", t: L(3) - 0.04, lieu: AR, vue: {de: [-5.5, 4.6, -2], vers: [-5.5, 5.2, 24], a: [-5.5, 4.8, 0], aVers: [-5.5, 5.2, 24], fov: 36, flou: 1}, sujet: [-5.5, 5, 23], rayon: 6, ecl: {...SOL_MOINS, forcePerso: 1.3}, chocs: [T_GONG],
		jeu: ({t}) => <Gong p={[-5.5, 0, 24]} ry={0} age={t - T_GONG} />},
	{n: "3b", t: M(3, "Je") - 0.14, lieu: AR, vue: {de: [11, 3.6, -8], vers: [0, 4.4, 15], a: [10, 3.8, -5], aVers: [0, 4.4, 15], fov: 36, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, vague: 0.9,
		jeu: ({t}) => <Duel t={t} sansMarques={t < T_ZOFF} />},
	{n: "3c", t: T_GO0 - 0.1, lieu: AR, vue: gros([0, 4.7, MP[2]], 10, 10.5, {flou: 5, pas: 1.4, fov: 34, dy: -0.2}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_PLUS, forcePerso: 1.7}, vague: 0.7,
		jeu: ({t}) => <Duel t={t} />},
	{n: "3d", st: 560, t: M(3, "vue") - 0.1, lieu: AR, vue: {de: [4.5, 2.4, 12.5], vers: [0, 1.0, 19.5], a: [3.6, 2.0, 13.5], aVers: [0, 1.0, 19.5], fov: 42, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, chocs: [T_ZOFF + 0.05],
		jeu: ({t}) => <Duel t={t} sansM />},
	// ======================================== E. ligne 4 : trois éclairs (dos, visage, jambes)
	{n: "4a", t: L(4) - 0.04, lieu: AR, vue: VUE0, suivi: (t) => {const m = suitM(t, 0.05); return {de: [-6.0 + m[0], 5.2, m[2] - 14.5], vers: [m[0], 4.0, m[2] + 1.0], fov: 44};}, sujetF: (t) => HM(t), rayon: 3.2, ecl: {...SOL_MOINS, forcePerso: 1.5}, chocs: [COUPS[0].t], vague: 0.8,
		jeu: ({t}) => <Duel t={t} />},
	{n: "4b", t: M(4, "Un", 0, 1) - 0.08, lieu: AR, vue: VUE0, suivi: (t) => {const m = milieuBlitz(t); return {de: [mx(11.5, 9.8, k01(t, 12.1, 12.9)), 5.0, m[2] + 7.6], vers: [m[0], 4.6, m[2] + 0.6], fov: 38};}, sujetF: (t) => HM(t), rayon: 3.2, ecl: {...SOL_PLUS, forcePerso: 1.6}, chocs: [COUPS[1].t], vague: 0.8,
		jeu: ({t}) => <Duel t={t} />},
	{n: "4c", t: M(4, "Un", 0, 2) - 0.1, lieu: AR, vue: VUE0, suivi: (t) => {const m = milieuBlitz(t); return {de: [-15.5, 2.0, m[2] - 4.0], vers: [m[0] + 0.6, 2.6, m[2] + 0.6], fov: 46};}, sujetF: (t) => [milieuBlitz(t)[0], 3.0, milieuBlitz(t)[2]], rayon: 3.4, ecl: {...SOL_G, forcePerso: 1.5}, chocs: [COUPS[2].t], vague: 0.8,
		jeu: ({t}) => <Duel t={t} />},
	// ======================================== F. ligne 5 : elle frappe de partout, je frappe du vide
	{n: "5a", t: L(5) - 0.02, lieu: AR, vue: {de: [13, 16, 1], vers: [0, 0.5, 13], a: [12, 15, 3], aVers: [0, 0.5, 13], fov: 50, flou: 0}, sujet: null, ecl: {...SOL_D, force: 1.05}, chocs: [COUPS[3].t], vague: 0.8,
		jeu: ({t}) => <Duel t={t} />},
	{n: "5b", t: M(5, "partout") - 0.1, lieu: AR, vue: VUE0, suivi: (t) => {const m = milieuBlitz(t); return {de: [mx(-9.5, -7.5, k01(t, 14.5, 15.3)), 5.4, m[2] - 11.5], vers: [m[0], 4.2, m[2] + 0.3], fov: 42};}, sujetF: (t) => HM(t), rayon: 3.4, ecl: {...SOL_MOINS, forcePerso: 1.5}, chocs: [COUPS[4].t, COUPS[5].t], vague: 0.8,
		jeu: ({t}) => <Duel t={t} />},
	{n: "5c", t: M(5, "Je") - 0.12, lieu: AR, vue: {de: [-18, 3.2, 10], vers: [0, 3.2, 11], a: [-16.5, 3.4, 11], aVers: [0, 3.2, 11], fov: 48, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, chocs: [COUPS[6].t], vague: 0.8,
		jeu: ({t}) => <Duel t={t} />},
	{n: "5d", t: M(5, "frappais") - 0.08, lieu: AR, vue: VUE0, suivi: (t) => {const m = suitM(t, 0.05); return {de: [m[0] - 14.5, 5.0, m[2] + 2.0], vers: [m[0], 3.6, m[2]], fov: 46, flou: 0};}, sujet: null, ecl: {...SOL_G, force: 1.05}, chocs: [COUPS[7].t], vague: 0.8,
		jeu: ({t}) => <Duel t={t} />},
	{n: "5e", t: M(5, "vide") - 0.1, lieu: AR, vue: {de: [-10, 8, 1], vers: [0, 1.2, 11.5], a: [-9, 7.6, 2.5], aVers: [0, 1.2, 12], fov: 52, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, chocs: [COUPS[8].t], vague: 0.8,
		jeu: ({t}) => <Duel t={t} />},
	// ======================================== G. ligne 6 : au dixième, à genoux
	{n: "6a", t: L(6) - 0.04, lieu: AR, vue: VUE0, suivi: (t) => {const m = suitM(t, 0.05); return {de: [m[0] - 13.0, 4.6, m[2] - 0.5], vers: [m[0], 3.9, m[2] + 1.6], fov: 48, flou: 0};}, sujet: null, ecl: {...SOL_G, force: 1.05}, chocs: [COUPS[9].t], vague: 0.8,
		jeu: ({t}) => <Duel t={t} />},
	{n: "6b", t: M(6, "je") - 0.08, lieu: AR, vue: {de: [-10, 3.8, 18.5], vers: [0.6, 3.3, 12.4], a: [-9.4, 3.8, 18], aVers: [0.6, 3.3, 12.4], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_PLUS, force: 1.05}, vague: 0.8,
		jeu: ({t}) => <Duel t={t} />},
	{n: "6c", t: M(6, "à") - 0.12, lieu: AR, vue: {de: [10, 3.8, 19], vers: [0.4, 3.3, 12.6], a: [9.4, 3.8, 18.6], aVers: [0.4, 3.3, 12.6], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_PLUS, force: 1.05}, vague: 0.5, exalte: 0.4,
		jeu: ({t}) => <Duel t={t} />},
	{n: "6d", t: M(6, "genoux") - 0.1, lieu: AR, vue: gros([0, 3.0, MO], -55, 9.8, {flou: 5, pas: 1.0, fov: 34, dy: 0.1}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_PLUS, forcePerso: 1.8}, vague: 0.4, exalte: 0.4,
		jeu: ({t}) => <Duel t={t} />},
	// ======================================== H. ligne 7 : l'Orbe dans l'ombre
	{n: "7a", t: L(7) - 0.04, lieu: AR, vue: {de: [4.6, 10.5, 8.8], vers: [3.7, 0, 7.2], a: [4.3, 9.6, 8.4], aVers: [3.7, 0, 7.2], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_PLUS, force: 1.05}, vague: 0.3, exalte: 0.3,
		jeu: ({t}) => <><Duel t={t} sansZ /><OmbreSol p={[0, 0, milieuBlitz(t)[2]]} dir={127.5} t={t} t0={L(7) - 0.1} ecart={0.03} dur={0.12} /></>},
	{n: "7b", t: M(7, "Laisse-moi") - 0.2, lieu: AR, vue: gros([0, 3.0, MO], -50, 9.4, {flou: 5, pas: 1.3, fov: 32, dy: 0.2}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_PLUS, forcePerso: 1.8}, vague: 0.3, exalte: 0.3,
		jeu: ({t}) => <Duel t={t} regardM={[-0.4, -0.35]} />},
	// ======================================== I. ligne 8 : mon ombre se lève
	{n: "8a", t: L(8) - 0.04, lieu: AR, vue: {de: [12, 4.8, 9.5], vers: [-0.5, 5.0, 8.6], a: [11, 5.0, 9.5], aVers: [-0.5, 5.4, 8.6], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_D, force: 1.05}, vague: 0.3, exalte: 0.3,
		jeu: ({t}) => <Duel t={t} />},
	{n: "8b", t: M(8, "commencé") + 0.4, lieu: AR, vue: gros([LOGE_P_[0], LOGE_P_[1] + 4.8, LOGE_P_[2]], 0, 11.5, {flou: 5, pas: 1.4, dy: 0, fov: 34}), sujet: [LOGE_P_[0], LOGE_P_[1] + 4.8, LOGE_P_[2]], rayon: 2.6, ecl: {...SOL_PLUS, forcePerso: 1.7}, vague: 0.3,
		jeu: ({t}) => <Dir t={t} expr={[[0, "mepris"], [M(8, "lever"), "colere"]]} a={poser({brasG: [24, 4, 82, 70, 10], brasD: [24, 4, 82, 70, 10], cou: [4 + 12 * lis(k01(t, M(8, "lever") - 0.2, M(8, "lever") + 0.4)), 0, 0], taille: [9 * lis(k01(t, M(8, "lever") - 0.2, M(8, "lever") + 0.4)), 0, 0], racine: [0, 4 * lis(k01(t, M(8, "lever") - 0.2, M(8, "lever") + 0.4)), 0]})} />},
	{n: "8c", t: M(8, "Toute") - 0.12, lieu: AR, vue: {de: [-7, 3.6, 17.5], vers: [0, 6.4, 8.5], a: [-6.4, 3.8, 16.5], aVers: [0, 7.6, 8.5], fov: 52, flou: 0}, sujet: null, ecl: {...SOL_PLUS, force: 1.05}, vague: 0.3, exalte: 0.3,
		jeu: ({t}) => <Duel t={t} />},
	{n: "8d", t: M(8, "Devant") - 0.1, lieu: AR, vue: {de: [-5, 10.5, 24.5], vers: [0, 11.2, 38.6], a: [-4, 10.8, 26], aVers: [0, 11.4, 38.6], fov: 44, flou: 0}, sujet: [0, 11, 38.6], rayon: 5, ecl: {...SOL_MOINS, forcePerso: 1.4}, vague: 0.7, exalte: 0.7,
		jeu: ({t}) => <><Come t={t} expr="surpris" a={poser({brasD: [30, 10, 40], brasG: [30, 10, 40], jambeD: [-30, 50, 0, 6], jambeG: [-20, 40, 0, 6], taille: [-4 + 10 * lis(k01(t, M(8, "personnes") - 0.3, M(8, "personnes") + 0.3)), 0, 0], racine: [0, 2 - 5 * lis(k01(t, M(8, "personnes") - 0.3, M(8, "personnes") + 0.3)), 0]})} /><Amis t={t} tourne={lis(k01(t, M(8, "personnes") - 0.3, M(8, "personnes") + 0.3))} /></>},
	// ======================================== J. ligne 9 : Non, ma main dans le sable
	{n: "9a", t: L(9) - 0.04, lieu: AR, vue: gros([0, 3.2, MO], -52, 9.4, {flou: 5, pas: 1.2, fov: 32, dy: 0.2}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_PLUS, forcePerso: 1.8}, vague: 0.3, exalte: 0.3,
		jeu: ({t}) => <Duel t={t} />},
	{n: "9b", t: M(9, "planté") - 0.1, lieu: AR, vue: VUE0, suivi: (t) => ({de: [-18, 4.0, 7.2], vers: [0, 3.2, 8.4], fov: 52}), sujetF: (t) => mainMilo(Math.min(t, T_PLANT + 0.5)), rayon: 2.6, ecl: {...SOL_PLUS, forcePerso: 1.6}, chocs: [T_PLANT + 0.4], vague: 0.3,
		jeu: ({t}) => {const h = mainMilo(T_PLANT + 0.5); return <><Duel t={t} />{t > T_PLANT + 0.35 && t < T_PLANT + 1.6 && <><Anneau5 p={[h[0], 0.2, h[2]]} age={t - T_PLANT - 0.35} rayon={14} dur={0.8} c="#fff6d0" /><Anneau5 p={[h[0], 0.2, h[2]]} age={t - T_PLANT - 0.5} rayon={9} dur={0.8} c="#ffffff" /><Etincelles5 p={[h[0], 0.4, h[2]]} age={t - T_PLANT - 0.35} n={30} vitesse={8} dur={1.0} c="#fff0b8" seed={5} /><Halo p={[h[0], 0.6, h[2]]} c="#fff6d8" s={5} o={0.55 * Math.exp(-(t - T_PLANT - 0.35) * 3)} /></>}</>;}},
	{n: "9c", t: M(9, "et") - 0.04, lieu: AR, vue: {de: [12, 4.8, 9.5], vers: [-0.5, 5.0, 8.6], a: [11, 5.0, 9.5], aVers: [-0.5, 5.4, 8.6], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_D, force: 1.05}, vague: 0.3, exalte: 0.3, chocs: [T_PLANT + 0.4],
		jeu: ({t}) => <Duel t={t} />},
	{n: "9d", t: M(9, "retenue") - 0.1, lieu: AR, vue: gros([LOGE_P_[0], LOGE_P_[1] + 4.8, LOGE_P_[2]], 0, 11.5, {flou: 5, pas: 1.4, dy: 0, fov: 34}), sujet: [LOGE_P_[0], LOGE_P_[1] + 4.8, LOGE_P_[2]], rayon: 2.6, ecl: {...SOL_PLUS, forcePerso: 1.7}, vague: 0.3,
		jeu: ({t}) => <Dir t={t} expr="mepris" a={poser({brasG: [24, 4, 82, 70, 10], brasD: [24, 4, 82, 70, 10], cou: [16 * (1 - lis(k01(t, M(9, "retenue") - 0.1, M(9, "retenue") + 0.5))), 0, 0], taille: [9 * (1 - lis(k01(t, M(9, "retenue") - 0.1, M(9, "retenue") + 0.5))), 0, 0]})} />},
	// ======================================== K. ligne 10 : la lumière est plus rapide que la foudre
	{n: "10a", t: L(10) - 0.04, lieu: AR, vue: gros([0, 3.1, MO], 42, 10.4, {flou: 5, pas: 1.4, fov: 32, dy: -0.5, vy: 0.5}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_PLUS, forcePerso: 1.8}, vague: 0.3, exalte: 0.3,
		jeu: ({t}) => <Duel t={t} regardM={[0.1, 0.6]} />},
	{n: "10b", t: T_DASH0 - 0.18, lieu: AR, vue: {de: [9, 9, 9], vers: [-4, 0.8, 19.5], a: [8, 8.4, 9.5], aVers: [-4, 0.8, 19.5], fov: 52, flou: 0}, sujet: null, ecl: {...SOL_PLUS, force: 1.05}, vague: 0.3, exalte: 0.3,
		jeu: ({t}) => <Duel t={t} />},
	{n: "10c", t: M(10, "Mais") - 0.1, lieu: AR, vue: {de: [-2, 34, -2], vers: [0, 0, 6], a: [-1, 32, -1], aVers: [0, 0, 6], fov: 54, flou: 0}, sujet: null, ecl: {...SOL_HAUT, force: 1.05},
		jeu: ({t}) => <Course t={t} t0={M(10, "Mais") - 0.05} />},
	{n: "10d", t: M(10, "c'est") - 0.2, lieu: AR, vue: gros([0, 3.4, MO], 38, 10.0, {flou: 5, pas: 1.4, fov: 32, dy: -0.4, vy: 0.5}), sujetF: (t) => HM(t), rayon: 2.4, ecl: {...SOL_PLUS, forcePerso: 1.9}, vague: 0.3, exalte: 0.3,
		jeu: ({t}) => <><Duel t={t} regardM={[0.0, 0.5]} /><Lumiere5 p={[0, 7.6, MO + 1.8]} age={t - M(10, "plus") + 0.6} forme="etoile" s={1.1} dur={2.5} lumiere={14} /></>},
	// ======================================== L. ligne 11 : cent torches
	{n: "11a", t: L(11) - 0.03, echTorches: 2.2, lieu: AR, vue: {de: [-27, 30, 9], vers: [0, 1.5, 12.8], a: [-24, 27, 9], aVers: [0, 1.5, 12.8], fov: 56, flou: 0}, sujet: null, ecl: {...SOL_HAUT, force: 1.05},
		jeu: ({t}) => <Duel t={t} />},
	{n: "11b", t: M(11, "il") - 0.1, lieu: AR, vue: VUE0, suivi: (t) => {const k = k01(t, M(11, "il") - 0.1, M(11, "Cent") + 0.1), a = mx(0.3, 2.4, k); return {de: [0, 6.5, 8], vers: [Math.sin(a) * 33, 4.6, 8 + Math.cos(a) * 33], fov: 50};}, sujet: null, ecl: {...SOL_PLUS, force: 1.05},
		jeu: ({t}) => <Duel t={t} sansM sansZ />},
	{n: "11c", t: M(11, "Cent") - 0.04, lieu: AR, vue: {de: [-3.2, 4.0, 26.5], vers: [0, 4.9, 33], a: [-2.6, 4.2, 27.5], aVers: [0, 5.0, 33], fov: 34, flou: 1}, sujet: [0, 4.9, 33], rayon: 3, ecl: {...SOL_MOINS, forcePerso: 1.2},
		jeu: ({t}) => <Duel t={t} sansM sansZ />},
	{n: "11d", t: M(11, "portes") - 0.1, lieu: AR, vue: VUE0, suivi: (t) => {const m = miloEtat(t).p; return {de: [m[0] - 2.5, 3.6 + m[1] * 0.4, m[2] - 8.4], vers: [m[0] + 0.3, 3.2 + m[1], m[2] + 5], fov: 48};}, sujetF: (t) => {const m = miloEtat(t).p; return [m[0], m[1] + 3.4, m[2]];}, rayon: 3, ecl: {...SOL_MOINS, forcePerso: 1.5},
		jeu: ({t}) => <Duel t={t} />},
	// ======================================== M. ligne 12 : dans toutes les flammes
	{n: "12a", t: T_DIVE - 0.28, lieu: AR, vue: VUE0, suivi: (t) => {const p = posTorche(0); return {de: [p[0] - 7, 10.5, p[2] - 20], vers: [p[0] + 3.2, 6.4, p[2] - 5], fov: 60};}, sujet: null, ecl: {...SOL_MOINS, force: 1.05},
		jeu: ({t}) => <Duel t={t} />},
	{n: "12b", t: M(12, "Puis") - 0.06, echTorches: 2.2, lieu: AR, vue: {de: [0, 46, -16], vers: [0, 0, 8], a: [0, 44, -12], aVers: [0, 0, 8], fov: 62, flou: 0}, sujet: null, ecl: {...SOL_HAUT, force: 1.05},
		jeu: ({t}) => <Duel t={t} />},
	{n: "12c", t: M(12, "dans", 0, 1) - 0.04, lieu: AR, vue: VUE0, suivi: (t) => {const k = Math.min(SAUTS.length - 3, Math.max(0, Math.floor((t - T_HOP0) / HOP_DT))), i = SAUTS[k].ib ?? 0, p = posTorche(i); return {de: [p[0] * 0.5 - 0.5, 4.8, p[2] * 0.5], vers: [p[0], 4.8, p[2]], fov: 34};}, sujet: null, ecl: {...SOL_PLUS, force: 1.05},
		jeu: ({t}) => <Duel t={t} />},
	{n: "12d", t: M(12, "toutes") + 0.05, lieu: AR, vue: {de: [30, 20, 6], vers: [-2, 3, 8], a: [28, 18, 8], aVers: [-2, 3, 8], fov: 54, flou: 0}, sujet: null, ecl: {...SOL_D, force: 1.05},
		jeu: ({t}) => <Duel t={t} />},
	{n: "12e", t: M(12, "autres") - 0.06, lieu: AR, vue: VUE0, suivi: (t) => {const k = Math.min(SAUTS.length - 3, Math.max(0, Math.floor((t - T_HOP0) / HOP_DT))), i = SAUTS[k].ib ?? 0, p = posTorche(i); return {de: [p[0] * 0.5 + 0.8, 3.4, p[2] * 0.5 + 0.4], vers: [p[0], 5.0, p[2]], fov: 38};}, sujet: null, ecl: {...SOL_MOINS, force: 1.05},
		jeu: ({t}) => <Duel t={t} />},
	{n: "12f", t: M(12, "Plus") - 0.06, lieu: AR, vue: VUE0, suivi: (t) => ({de: [-9, 4.6, 0.5], vers: [0, 4.4, ZS[2] - 1.5], fov: 48}), sujetF: (t) => Z_TETE(t), rayon: 4, ecl: {...SOL_MOINS, forcePerso: 1.3},
		jeu: ({t}) => <Duel t={t} />},
	// ======================================== N. ligne 13 : à gauche / à droite / au-dessus
	{n: "13a", t: L(13) - 0.04, lieu: AR, vue: {de: [-6.2, 3.3, 7.4], vers: [0, 5.0, ZS[2]], a: [-5.4, 3.4, 8.0], aVers: [0, 5.0, ZS[2]], fov: 40, flou: 1}, sujetF: (t) => Z_TETE(t), rayon: 2.8, ecl: {...SOL_MOINS, forcePerso: 1.6},
		jeu: ({t}) => <Duel t={t} />},
	{n: "13b", t: M(13, "gauche") + 0.04, lieu: AR, vue: {de: [-3.5, 2.6, 4.2], vers: [CIBLE_G[0], 1.0, CIBLE_G[2]], a: [-3.0, 2.8, 4.8], aVers: [CIBLE_G[0], 1.0, CIBLE_G[2]], fov: 44, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, chocs: [T_CAST_G],
		jeu: ({t}) => <Duel t={t} />},
	{n: "13c", t: M(13, "J'étais") - 0.14, lieu: AR, vue: {de: [5.5, 4.8, 7.6], vers: [PR[0], 4.6, PR[2]], a: [4.8, 4.8, 7.4], aVers: [PR[0], 4.6, PR[2]], fov: 38, flou: 0}, sujetF: () => [PR[0], 4.6, PR[2]], rayon: 3, ecl: {...SOL_PLUS, forcePerso: 1.6},
		jeu: ({t}) => <Duel t={t} />},
	{n: "13d", t: M(13, "Elle", 0, 1) - 0.04, lieu: AR, vue: {de: [-6.2, 6.8, 5.6], vers: [0, 4.9, ZS[2]], a: [-5.6, 6.6, 6.4], aVers: [0, 4.9, ZS[2]], fov: 38, flou: 1}, sujetF: (t) => Z_TETE(t), rayon: 2.8, ecl: {...SOL_MOINS, forcePerso: 1.6},
		jeu: ({t}) => <Duel t={t} />},
	{n: "13e", t: M(13, "droite", 0, 1) - 0.1, lieu: AR, vue: {de: [2.5, 2.6, 4.5], vers: [CIBLE_D[0], 1.0, CIBLE_D[2]], a: [3.0, 2.8, 4.9], aVers: [CIBLE_D[0], 1.0, CIBLE_D[2]], fov: 44, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, chocs: [T_CAST_D],
		jeu: ({t}) => <Duel t={t} />},
	{n: "13f", t: M(13, "J'étais", 0, 1) - 0.1, lieu: AR, vue: {de: [-2.4, 1.2, -2.0], vers: [PA[0], 7.5, PA[2]], a: [-2.0, 1.2, -1.5], aVers: [PA[0], 8.5, PA[2]], fov: 44, flou: 0}, sujet: [PA[0], 6.5, PA[2]], rayon: 4, ecl: {...SOL_PLUS, force: 1.05, forcePerso: 2.0},
		jeu: ({t}) => <Duel t={t} />},
	// ======================================== O. ligne 14 : pour la première fois, Zéphine a eu peur
	{n: "14a", t: L(14) - 0.04, lieu: AR, vue: gros([ZS[0], 4.8, ZS[2]], 180, 9.5, {flou: 3, pas: 0.8, fov: 32, dy: 0}), sujetF: (t) => Z_TETE(t), rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.7},
		jeu: ({t}) => <Duel t={t} sansM regardZ={[0.5 * S3(t * 7), 0.35 + 0.3 * S3(t * 5)]} />},
	{n: "14b", t: M(14, "Zéphine") - 0.06, lieu: AR, vue: gros([ZS[0], 4.8, ZS[2]], 168, 9.5, {flou: 3, pas: 0.8, fov: 32, dy: 0}), sujetF: (t) => Z_TETE(t), rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.8},
		jeu: ({t}) => <Duel t={t} sansM regardZ={[-0.5 * S3(t * 6), 0.4 + 0.3 * S3(t * 4)]} />},
	{n: "14c", t: M(14, "eu") - 0.08, lieu: AR, vue: {de: [-7, 2.5, 1.5], vers: [-0.6, 11, 11.5], a: [-6.4, 2.6, 2.5], aVers: [-0.6, 11.5, 11.5], fov: 48, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05},
		jeu: ({t}) => <Duel t={t} />},
	// ======================================== P. ligne 15 : un seul coup, l'éclair se brise comme du verre
	{n: "15a", t: L(15) - 0.04, lieu: AR, vue: VUE0, suivi: (t) => {const m = miloEtat(t).p; return {de: [-17.5, 6.5, m[2] - 2.5], vers: [m[0] + 0.5, m[1] * 0.7 + 4.5, m[2] + 2.0], fov: 54};}, sujet: null, ecl: {...SOL_G, force: 1.05}, chocs: [T_COUP],
		jeu: ({t}) => <Duel t={t} />},
	{n: "15b", t: T_COUP - 0.1, lieu: AR, vue: {de: [-13, 5.8, 13.6], vers: [0, 6.8, 13.8], a: [-12.4, 6.0, 13.8], aVers: [0, 6.8, 13.8], fov: 50, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, chocs: [T_COUP, T_COUP + 0.03],
		jeu: ({t}) => <Duel t={t} />},
	{n: "15c", t: M(15, "Ma") - 0.06, lieu: AR, vue: VUE0, suivi: (t) => {const l = lameMonde(t), mid = new THREE.Vector3(...l.b).addScaledVector(l.ax, 1.7), side = new THREE.Vector3().crossVectors(l.ax, new THREE.Vector3(0, 1, 0)); if (side.lengthSq() < 0.01) side.set(1, 0, 0); side.normalize(); if (side.x > 0) side.negate(); const c = mid.clone().addScaledVector(side, 6.4); return {de: [c.x, c.y, c.z], vers: [mid.x, mid.y, mid.z], fov: 44, flou: 0};}, sujetF: (t) => {const l = lameMonde(t); return [l.b[0] + l.ax.x * 1.7, l.b[1] + l.ax.y * 1.7, l.b[2] + l.ax.z * 1.7];}, rayon: 3, ecl: {...SOL_G, force: 1.05},
		jeu: ({t}) => <Duel t={t} />},
	{n: "15d", t: M(15, "Son") - 0.06, lieu: AR, vue: {de: [-17, 6.0, 13.8], vers: [0, 6.2, 13.6], a: [-16, 6.2, 13.8], aVers: [0, 6.2, 13.6], fov: 50, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05},
		jeu: ({t}) => <Duel t={t} />},
	{n: "15e", t: M(15, "brisé") - 0.2, lieu: AR, vue: {de: [-12, 5.8, 14.5], vers: [0, 7.4, 13.6], a: [-11, 6.0, 14.5], aVers: [0, 7.6, 13.6], fov: 50, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, chocs: [T_BRISE],
		jeu: ({t}) => <Duel t={t} />},
	{n: "15f", t: M(15, "comme") + 0.05, lieu: AR, vue: {de: [-9.5, 3.4, 20.5], vers: [0.6, 10.4, 12.6], a: [-8.8, 3.4, 20.2], aVers: [0.6, 9.4, 12.6], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05},
		jeu: ({t}) => <Duel t={t} />},
	// ======================================== Q. lignes 16-17 : assise dans le sable, elle sourit
	{n: "16a", t: L(16) - 0.04, lieu: AR, vue: {de: [-7.5, 3.4, 11.5], vers: [0, 2.6, 20.5], a: [-6.8, 3.4, 12.5], aVers: [0, 2.6, 20.5], fov: 38, flou: 1}, sujetF: (t) => [zephEtat(t).p[0], 2.6, zephEtat(t).p[2]], rayon: 3, ecl: {...SOL_MOINS, forcePerso: 1.7},
		jeu: ({t}) => <Duel t={t} regardZ={[0.2, -0.1]} />},
	{n: "16b", t: M(16, "dans") - 0.08, lieu: AR, vue: {de: [7.5, 4.8, 23.5], vers: [E_FIN[0], 4.3, E_FIN[2]], a: [6.8, 4.8, 22.5], aVers: [E_FIN[0], 4.3, E_FIN[2]], fov: 42, flou: 0}, sujetF: () => [E_FIN[0], 4.5, E_FIN[2]], rayon: 4, ecl: {...SOL_PLUS, forcePerso: 1.6},
		jeu: ({t}) => <Duel t={t} />},
	{n: "16c", t: M(16, "souri") - 0.5, lieu: AR, vue: gros([0, 3.0, 20.5], 214, 8.6, {flou: 5, pas: 1.2, fov: 32, dy: -1.3, vy: 0.4}), sujetF: (t) => [zephEtat(t).p[0], 2.8, zephEtat(t).p[2]], rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.8},
		jeu: ({t}) => <Duel t={t} regardZ={[0, 0.2]} />},
	{n: "17a", t: L(17) - 0.04, lieu: AR, vue: gros([0, 3.0, 20.5], 210, 8.8, {flou: 5, pas: 1.0, fov: 32, dy: -1.3, vy: 0.4, tourne: -6}), sujetF: (t) => [zephEtat(t).p[0], 2.8, zephEtat(t).p[2]], rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.8},
		jeu: ({t}) => <Duel t={t} />},
	{n: "17b", t: M(17, "touchée") - 0.1, lieu: AR, vue: {de: [1.5, 6.3, 27.5], vers: [-0.5, 4.3, 13.0], a: [1.3, 6.2, 26.5], aVers: [-0.5, 4.4, 13.0], fov: 40, flou: 1}, sujet: [E_FIN[0], 4.5, E_FIN[2]], rayon: 4, ecl: {...SOL_PLUS, forcePerso: 1.7},
		jeu: ({t}) => <Duel t={t} />},
	// ======================================== R. ligne 18 : l'arène crie mon nom
	{n: "18a", t: L(18) - 0.04, lieu: AR, vue: {de: [-3, 3.2, 12], vers: [3, 14, 44], a: [-2, 3.6, 14], aVers: [3, 15, 44], fov: 52, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, vague: 1.1, exalte: 1.0,
		jeu: ({t}) => <><Foule6 t={t} z={26} joie face /><Banderole p={[-6, 8.5, 34]} ry={Math.PI} t={t} w={5.5} g={1} /><Banderole p={[6.5, 9.5, 36]} ry={Math.PI} t={t} w={6} g={3} /></>},
	{n: "18b", t: M(18, "mon") - 0.06, lieu: AR, vue: {de: [-9, 11, 24], vers: [2, 12.5, 46], a: [-7, 11.5, 27], aVers: [2, 12.8, 46], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, vague: 1.1, exalte: 1.0,
		jeu: ({t}) => <>{[[-12, 12.6, 44.4, 0], [8, 12.4, 45.3, 1], [-2, 14.8, 47.6, 2], [15, 13.8, 43.4, 3]].map(([x, y, z, g], i) => <Banderole key={i} p={[x, y, z]} ry={Math.PI + (x * 0.012)} t={t} w={7} g={g} />)}</>},
	{n: "18c", t: M(18, "Pas") - 0.04, lieu: AR, vue: {de: [-4, 2.6, 14], vers: [0, 4.4, 28], a: [-3, 2.8, 15.5], aVers: [0, 4.4, 28], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_MOINS, force: 1.05}, vague: 1.1, exalte: 1.0,
		jeu: ({t}) => <><Foule6 t={t} z={28} joie face /><Banderole p={[0.2, 7.2, 28.5]} ry={Math.PI} t={t} w={7} g={2} /></>},
	{n: "18d", t: M(18, "Le") - 0.1, lieu: AR, vue: gros([E_FIN[0], 4.6, E_FIN[2]], 36, 9.6, {flou: 5, pas: 1.0, fov: 34, dy: 0}), sujet: [E_FIN[0], 4.6, E_FIN[2]], rayon: 2.6, ecl: {...SOL_PLUS, forcePerso: 1.7}, vague: 1.1, exalte: 1.0,
		jeu: ({t}) => <Duel t={t} />},
	// ======================================== S. ligne 19 : Côme ne riait plus
	{n: "19a", t: L(19) - 0.04, lieu: AR, vue: gros([COME_POD[0], COME_POD[1] + 4.8, COME_POD[2]], 180, 9.6, {flou: 5, pas: 1.3, fov: 34, dy: 0.0, tourne: 6}), sujet: [COME_POD[0], COME_POD[1] + 4.8, COME_POD[2]], rayon: 2.6, ecl: {...SOL_MOINS, forcePerso: 1.7}, vague: 0.9, exalte: 0.8,
		jeu: ({t}) => <><Come t={t} expr={[[0, "moqueur"], [M(19, "riait"), "mepris"]]} a={poser({brasD: [70, -10, 50, 0, 0], brasG: [70, 10, 50, 0, 0], taille: [-2, 0, 0], cou: [-4 + 4 * S3(t * 9), 0, 0]})} /><Amis t={t} ecartes={lis(k01(t, M(19, "riait"), M(19, "plus") + 0.3))} debout /></>},
	{n: "19b", t: M(19, "plus") - 0.08, lieu: AR, vue: {de: [4.8, 12.3, 29.4], vers: [-0.2, 11.8, 38.7], a: [4.2, 12.3, 30.2], aVers: [-0.2, 11.8, 38.7], fov: 38, flou: 2}, sujet: [0.1, 12.0, 38.7], rayon: 2.4, ecl: {...SOL_MOINS, forcePerso: 1.7}, vague: 0.9,
		jeu: ({t}) => <><Come t={t} expr="colere" lacet={180} a={a19(t)} /><Amis t={t} ecartes={1} tourne={-1} debout /><FlammeCouleur p={mainCome19(t)} c="#2f7dff" emissif={[1.7, 1.7, 1.8]} t={t} s={0.5} eteint={lis(k01(t, M(19, "plus"), M(19, "plus") + 0.28))} graine={4} /></>},
	// ======================================== T. lignes 20-22 : le couloir sous l'arène
	{n: "20a", t: L(20) - 0.04, lieu: CO, vue: {de: [0.2, 4.6, -5.5], vers: [-0.6, 4.5, 6], a: [0.0, 4.6, -4.8], aVers: [-0.6, 4.5, 6], fov: 40, flou: 0}, sujet: [-1.3, 4.6, 5], rayon: 3.6, ecl: {...ECL_REF.bougie, forcePerso: 2.2, force: 1.3},
		jeu: ({t}) => <><CouloirFace /><MiloCouloir t={t} x={-1.4} z={mx(12, 3.4, lis(k01(t, L(20) - 0.04, M(20, "dans") + 0.2)))} marche face /></>},
	{n: "20b", t: M(20, "m'attendait") - 0.06, lieu: CO, vue: {de: [1.4, 5.0, -3.2], vers: [0.6, 3.6, 7.6], a: [1.2, 5.0, -2.6], aVers: [0.8, 3.7, 7.6], fov: 36, flou: 2}, sujet: [0.2, 4.7, 5], rayon: 4.5, ecl: {...ECL_REF.bougie, forcePerso: 2.0, force: 1.3},
		jeu: ({t}) => <><CouloirFace /><MiloCouloir t={t} x={-3.0} z={3.4} marche={false} face /><ComeCouloir t={t} k={lis(k01(t, M(20, "m'attendait") - 0.08, M(20, "m'attendait") - 0.0))} /></>},
	{n: "21a", t: L(21) - 0.04, lieu: CO, vue: {de: [3.5, 4.9, 0.2], vers: [1.4, 4.9, 7.6], a: [3.3, 4.9, 1.0], aVers: [1.4, 4.9, 7.6], fov: 32, flou: 3}, sujet: [1.4, 4.9, 7.6], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 1.5},
		jeu: ({t}) => <><MiloCouloir t={t} x={-0.4} z={3.4} marche={false} /><ComeCouloir t={t} k={1} parle /></>},
	{n: "21b", t: M(21, "ombre") - 0.12, lieu: CO, vue: {de: [3.3, 5.0, 12.5], vers: [-5.2, 5.0, 3.4], a: [3.2, 5.0, 11.8], aVers: [-5.2, 5.0, 3.4], fov: 50, flou: 0}, sujet: null, ecl: {...ECL_REF.bougie, force: 1.0},
		jeu: ({t}) => <><MiloCouloir t={t} x={-0.4} z={3.4} marche={false} /><ComeCouloir t={t} k={1} parle /><OmbreMur t={t} /></>},
	{n: "21c", t: M(21, "sentie") - 0.2, lieu: CO, vue: {de: [3.9, 5.2, -3.2], vers: [1.4, 4.9, 7.6], a: [3.7, 5.2, -2.4], aVers: [1.4, 4.9, 7.6], fov: 34, flou: 3}, sujet: [1.4, 4.9, 7.6], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 1.6},
		jeu: ({t}) => <><MiloCouloir t={t} x={-0.4} z={3.4} marche={false} /><ComeCouloir t={t} k={1} parle /></>},
	{n: "22a", t: L(22) - 0.04, lieu: CO, vue: {de: [3.6, 4.7, -3.0], vers: [0.1, 4.2, 6.2], a: [3.4, 4.7, -2.0], aVers: [-0.1, 4.2, 5.8], fov: 40, flou: 1}, sujetF: (t) => [comeCoul(t)[0], 4.6, comeCoul(t)[2]], rayon: 2.8, ecl: {...ECL_REF.bougie, forcePerso: 1.8},
		jeu: ({t}) => <><MiloCouloir t={t} x={-3.0} z={3.4} marche={false} /><ComeCouloir t={t} k={1} parle flammeSous /></>},
	{n: "22b", t: M(22, "Sinon") - 0.08, lieu: CO, vue: {de: [3.5, 4.7, -2.2], vers: [0.0, 4.2, 6.0], a: [3.3, 4.7, -1.4], aVers: [-0.1, 4.2, 5.9], fov: 36, flou: 2}, sujetF: (t) => [comeCoul(t)[0], 4.6, comeCoul(t)[2]], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 2.0},
		jeu: ({t}) => <><MiloCouloir t={t} x={-3.0} z={3.4} marche={false} /><ComeCouloir t={t} k={1} parle flammeSous /></>},
	// ======================================== U. ligne 23-24 : ma mère, presque plus que son visage ; et j'ai dit non
	{n: "23a", t: L(23) - 0.04, lieu: CO, vue: gros([-0.4, 4.6, 3.4], 200, 8.6, {flou: 5, pas: 1.2, fov: 32, dy: -0.2}), sujet: [-0.4, 4.6, 3.4], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 1.5},
		jeu: ({t}) => <MiloCouloir t={t} x={-0.4} z={3.4} marche={false} triste />},
	{n: "23b", t: M(23, "On") - 0.1, lieu: CH, vue: gros([MERE_C[0], 5.0, MERE_C[2]], -48, 10.0, {flou: 5, pas: 1.3, dy: 0.2, fov: 34}), sujet: [MERE_C[0], 5.0, MERE_C[2]], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 1.0},
		jeu: ({t}) => <MereF t={t} k={1} long={2.0} corps={lis(k01(t, M(23, "On"), M(23, "presque") + 0.2))} grains expr={[[0, "triste"], [M(23, "visage") - 0.3, "sourire"]]} />},
	{n: "23c", t: M(23, "son") - 0.12, lieu: CH, vue: gros([MERE_C[0], 5.0, MERE_C[2]], -30, 7.4, {flou: 5, pas: 0.8, dy: 0.2, fov: 30}), sujet: [MERE_C[0], 5.1, MERE_C[2]], rayon: 2.2, ecl: {...ECL_REF.bougie, forcePerso: 1.0},
		jeu: ({t}) => <MereF t={t} k={1} long={2.0} corps={1} grains expr="sourire" regard={[0.2, 0.1]} />},
	{n: "24a", t: 60.0, lieu: CO, lieuProps: {sansMurG: true}, vue: {de: [-11.5, 4.8, 5.0], vers: [0.5, 4.5, 5.6], a: [-11, 4.8, 5.4], aVers: [0.5, 4.5, 5.8], fov: 40, flou: 0}, sujet: null, ecl: {...ECL_REF.bougie, force: 1.2, forcePerso: 2.0},
		jeu: ({t}) => <><CouloirFace /><MiloCouloir t={t} x={-2.7} z={mx(1.2, 9.0, k01(t, 60.0, 61.7))} marche vers={1} /><ComeCouloir t={t} k={1} tourne={1.7 * k01(t, L(24) + 0.1, L(24) + 0.75)} /></>},
	// ======================================== V. ligne 25 : la porte enfoncée
	{n: "25a", t: 61.5, lieu: CH, vue: {de: [6.8, 5.2, 1.0], vers: [-0.2, 3.6, -4.4], a: [6.2, 5.0, 0.6], aVers: [-0.2, 3.6, -4.4], fov: 46, flou: 0}, sujet: [0.4, 3.6, -4.4], rayon: 5, ecl: {...ECL_REF.bougie, forcePerso: 1.6},
		jeu: ({t}) => <><MereF t={t} k={1} long={2.0} corps={0.55} expr="calme" /><Froid p={[1.0, 0, -3.2]} i={38} dec={[2.6, 4.0, 2.4]} /><PersoVif4 nom="Mi" {...MILO} pos={[1.0, 0, -3.2]} lacet={60} t={t} ampl={0.4} expr="determine" a={poser({brasD: [8, 10, 20], brasG: [8, 10, 20], cou: [-2, 30, 0]})} humeur="tendu" vif={1} parties={VIF.debout} /></>},
	{n: "25b", t: M(25, "enfoncé") - 0.2, lieu: CH, vue: {de: [-7.5, 6.8, 1.2], vers: [11, 3.4, -2.5], a: [-7.0, 6.8, 1.0], aVers: [11, 3.4, -2.5], fov: 50, flou: 0}, sujet: null, ecl: {...ECL_REF.bougie, force: 1.2, forcePerso: 1.4}, sansPorte: true, chocs: [M(25, "enfoncé")],
		jeu: ({t}) => <><PlanchesPorte t={t} t0={M(25, "enfoncé")} /><MereF t={t} k={1} long={2.0} corps={0.55} expr="peur" /><Portees t={t} sansMilo /><Froid p={[-0.6, 0, -4.0]} i={38} dec={[2.6, 4.0, 2.4]} />{t < M(25, "enfoncé") && <PersoVif4 nom="Mi" {...MILO} pos={[-0.6, 0, -4.0]} lacet={75} t={t} ampl={0.4} expr="calme" a={poser(MILO_PROTEGE)} humeur="tendu" vif={1} parties={VIF.corps} />}{t >= M(25, "enfoncé") && <PersoVif4 nom="Mi" {...MILO} pos={[-0.6, 0, -4.0]} lacet={75} t={t} ampl={0.4} expr="choque" a={poser(MILO_PROTEGE)} humeur="tendu" vif={1} parties={VIF.corps} />}<pointLight position={[8.5, 6, -2.5]} color="#ffb060" intensity={40} distance={18} decay={1.6} /></>},
	{n: "25c", t: M(25, "porte") + 0.1, lieu: CH, vue: gros([-0.6, 4.7, -4.0], 72, 8.5, {flou: 5, pas: 0.9, fov: 36, dy: 0}), sujet: [-0.6, 4.7, -4.0], rayon: 2.8, ecl: {...ECL_REF.bougie, forcePerso: 2.0}, sansPorte: true,
		jeu: ({t}) => <><PlanchesPorte t={t} t0={M(25, "enfoncé")} /><MereF t={t} k={1} long={2.0} corps={0.55} expr="peur" /><Portees t={t} sansMilo /><Froid p={[-0.6, 0, -4.0]} i={38} dec={[2.6, 4.0, 2.4]} /><PersoVif4 nom="Mi" {...MILO} pos={[-0.6, 0, -4.0]} lacet={75} t={t} ampl={0.4} expr="colere" a={poser(MILO_PROTEGE)} humeur="tendu" vif={1} parties={VIF.corps} /></>},
	// ======================================== W. ligne 26 : Enchaînez-le
	{n: "26a", t: L(26) - 0.04, lieu: CH, vue: {de: [0.0, 1.4, -2.7], vers: [7.4, 4.6, -2.7], a: [0.6, 1.5, -2.7], aVers: [7.4, 4.6, -2.7], fov: 48, flou: 0}, sujetF: () => [7.4, 4.8, -2.7], rayon: 3.4, ecl: {...ECL_REF.bougie, forcePerso: 2.0}, sansPorte: true,
		jeu: ({t}) => <><Portees t={t} dir sansMilo /></>},
	{n: "26b", t: M(26, "Il") - 0.1, lieu: CH, vue: VUE0, suivi: (t) => {const a = mainChaine(t, 1), b = mainChaine(t, -1), c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; return {de: [9.2, 4.4, -1.6], vers: [c[0], c[1], c[2]], fov: 34};}, sujetF: (t) => {const a = mainChaine(t, 1), b = mainChaine(t, -1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];}, rayon: 3, ecl: {...ECL_REF.bougie, force: 1.3, forcePerso: 2.0}, sansPorte: true, chocs: [M(26, "Il") + 0.1],
		jeu: ({t}) => <><Portees t={t} dir dirZ={3.2} /><pointLight position={[7.0, 4.6, -3.4]} color="#ffb060" intensity={34} distance={14} decay={1.6} /></>},
	{n: "26c", t: M(26, "la") - 0.06, lieu: CH, vue: gros([MERE_C[0], 5.0, MERE_C[2]], -48, 9.0, {flou: 5, pas: 1.2, dy: 0.2, fov: 34}), sujet: [MERE_C[0], 5.0, MERE_C[2]], rayon: 2.4, ecl: {...ECL_REF.bougie, forcePerso: 1.0}, sansPorte: true,
		jeu: ({t}) => <MereF t={t} k={1} long={2.0} corps={0.9} grains expr="peur" bras={{brasD: [70, -6, 20, 0, 0]}} />},
	// ======================================== X. ligne 27 : Côme gagne sans combattre, le soleil se couche
	{n: "27a", t: L(27) - 0.04, lieu: AR, vue: {de: [-5, 11.6, 25], vers: [0, 12.0, 38.5], a: [-3.6, 11.8, 26.5], aVers: [0, 12.2, 38.5], fov: 36, flou: 0}, sujet: [0, 12.0, 38.5], rayon: 3.2, ecl: {...SOL_MOINS, forcePerso: 1.5}, vague: 0, exalte: 0, sansFoule: true,
		jeu: ({t}) => <Come t={t} expr={[[0, "moqueur"], [M(27, "gagner"), "sourire"]]} a={poser({brasD: [30, 10, 40], brasG: [30, 10, 40], taille: [-6, 0, 0], cou: [-17, 0, 0]})} />},
	{n: "27b", t: M(27, "Et") - 0.1, lieu: AR, vue: {de: [14, 3.4, 8], vers: [-30, 15, 8], a: [13, 3.4, 8], aVers: [-30, 13, 8], fov: 46, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, eclF: (t) => eclCouchant(t), vague: 0, exalte: 0, sansFoule: true,
		jeu: ({t}) => <SoleilCiel dir={dirCouchant(t)} o={1} />},
	{n: "27c", t: M(27, "coucher") - 0.15, lieu: AR, vue: {de: [10, 4.0, 20], vers: [-34, 11, 14], a: [10, 4.2, 20], aVers: [-34, 9.5, 14], fov: 50, flou: 0}, sujet: null, ecl: {...SOL_G, force: 1.05}, eclF: (t) => eclCouchant(t), vague: 0, exalte: 0, sansFoule: true,
		jeu: ({t}) => <SoleilCiel dir={dirCouchant(t)} o={1} />},
];

// ---------------------------------------------------------------- scènes réutilisées (Foudre.tsx, ci-dessous : couloir, porte, course de comparaison)
/** Course de la comparaison (ligne 10) : le trait violet de la foudre contre le trait doré de la lumière ; la lumière gagne. */
const Course: React.FC<{t: number; t0: number}> = ({t, t0}) => {
	const kv = lis(k01(t, t0, t0 + 1.45)) * 0.72, kl = COURBES.sortie(k01(t, t0, t0 + 0.8));
	const A = -10, Bx = 10, xv = mx(A, Bx, kv), xl = mx(A, Bx, kl);
	return <>
		<PlaqueSable p={[0, 0, 4]} r={16} />
		<Eclair de={[A, 0.9, 8.4]} vers={[xv, 0.9, 8.4]} age={0.01} dur={0.5} seed={44} w={0.7} branches={4} n={16} amp={0.03} halo={1} fige={false} />
		<Halo p={[xv, 0.9, 8.4]} c="#c8a0ff" s={6} o={0.8} />
		<mesh position={[(A + xl) / 2, 0.9, 3.2]} scale={[Math.abs(xl - A), 0.6, 0.6]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color={new THREE.Color(4.6, 4.0, 2.8)} toneMapped={false} /></mesh>
		<mesh position={[(A + xl) / 2, 0.9, 3.2]} scale={[Math.abs(xl - A), 2.4, 2.4]}><boxGeometry args={[1, 1, 1]} /><meshBasicMaterial color={new THREE.Color(1.4, 1.05, 0.45)} transparent opacity={0.3} depthWrite={false} toneMapped={false} {...ADDITIF} /></mesh>
		<Halo p={[xl, 0.9, 3.2]} c="#fff2c8" s={6} o={0.9} />
		{kl >= 1 && <Anneau5 p={[Bx, 0.5, 3.2]} age={t - (t0 + 0.8)} rayon={9} dur={0.7} c="#fff6d0" />}
	</>;
};
const comeCoul = (t: number): V3 => [1.4 - 0.8 * lis(k01(t, L(22) - 0.1, L(22) + 0.9)) , 0, 7.6 - 1.7 * lis(k01(t, L(22) - 0.1, L(22) + 0.9))];
/** Appoint froid sur Milo : l'écharpe bleue ne verdit pas sous les lumières chaudes. */
const Froid: React.FC<{p: V3; i?: number; dec?: V3}> = ({p, i = 16, dec = [0, 4.2, -2.2]}) => <pointLight position={[p[0] + dec[0], p[1] + dec[1], p[2] + dec[2]]} color="#78a4ff" intensity={i} distance={11} decay={1.6} />;
const MiloCouloir: React.FC<{t: number; x: number; z: number; marche?: boolean; triste?: boolean; vers?: number; face?: boolean}> = ({t, x, z, marche, triste, vers, face}) => {
	const a = marche ? marcheFiere(t, {vitesse: 1.0}) : ajouter(pose("repos", t, {sol: false}), {brasD: [6, 10, 20], brasG: [6, 10, 20], cou: [triste ? 10 : -2, 0, 0]});
	return <><Froid p={[x, 0, z]} i={triste ? 4 : 10} /><PersoVif4 nom="Mi" {...MILO} pos={[x, 0, z]} lacet={face ? 180 : marche || vers ? 0 : 168} t={t} ampl={0.4} expr={triste ? "triste" : marche ? "determine" : "calme"} a={poser(a)} humeur="tendu" vif={1} parties={marche ? VIF.marche : VIF.corps} /></>;
};
const CouloirFace: React.FC = () => <pointLight position={[0.6, 6.4, -1.0]} color="#ffc890" intensity={34} distance={16} decay={1.6} />;
const aComeCoul = (): Angles4 => poser({brasG: [0, -75, 80, 0, 0], brasD: [8, 10, 20], taille: [4, 0, 0], cou: [-3, 0, 0]});
const mainComeCoul = (t: number): V3 => {const p = comeCoul(t), v = new THREE.Vector3(0, -0.3, 0.25).applyMatrix4(repereMain4(propsVif({nom: "Come", ...COME, pos: [p[0], 0, p[2]], lacet: 172, t, ampl: 0.3, a: aComeCoul(), humeur: "fier", vif: 0.9, parties: VIF.corps}), 1)); return [v.x, v.y + 0.32, v.z - 0.12];};
const ComeCouloir: React.FC<{t: number; k: number; parle?: boolean; flammeSous?: boolean; tourne?: number}> = ({t, k, parle, flammeSous, tourne = 0}) => {
	if (k <= 0.01) return null;
	const p = flammeSous ? comeCoul(t) : [1.4, 0, 7.6] as V3;
	const a = flammeSous ? aComeCoul() : poser(ajouter(pose("brasCroises", t), {cou: [-4, 0, 0]}));
	return <>
		<PersoVif4 nom="Come" {...COME} pos={[p[0], 0, p[2]]} lacet={180 + 70 * tourne - (flammeSous ? 8 : 0)} t={t} ampl={0.3} expr={parle ? "mepris" : "colere"} parle={parle ? en("come", t) : 0} a={a} humeur="fier" vif={0.9} parties={VIF.corps} />
		{flammeSous && <FlammeCouleur p={mainComeCoul(t)} c="#2f7dff" emissif={[1.7, 1.7, 1.8]} t={t} s={0.7} nait={lis(k01(t, L(22) + 0.1, L(22) + 0.5))} graine={6} />}
	</>;
};
/** Son ombre sur le mur qui frissonne : Milo devant la torche, ombre portée sur le mur gauche du couloir. */
const OmbreMur: React.FC<{t: number}> = ({t}) => <>
	<pointLight position={[3.4 + 0.45 * S3(t * 41) + 0.25 * S3(t * 17), 5.8 + 0.25 * S3(t * 29), 3.4 + 0.5 * S3(t * 23)]} color="#ffb060" intensity={260} distance={26} decay={1.5} castShadow shadow-mapSize={[1024, 1024]} />
</>;
const A_CHAINES: Angles4 = {brasD: [46, 22, 70, 0, 0], brasG: [46, -22, 70, 0, 0], taille: [6, 0, 0], cou: [-4, 0, 0], jambeD: [-14, 30, 0, 8], jambeG: [6, 20, 0, 8]};
const MILO_CH_P: V3 = [3.8, 0, -4.8];
const MILO_PROTEGE: Angles4 = {brasD: [54, 40, 40], brasG: [54, -40, 40], taille: [4, 0, 0], cou: [-4, 0, 0], jambeD: [-14, 30, 0, 8], jambeG: [6, 20, 0, 8]};
const mainChaine = (t: number, cote: 1 | -1): V3 => {const v = new THREE.Vector3(0, -0.2, 0.1).applyMatrix4(repereMain4(propsVif({nom: "Mi", ...MILO, pos: MILO_CH_P, lacet: 90, t, ampl: 0.4, a: poser(A_CHAINES), humeur: "tendu", vif: 1, parties: VIF.corps}), cote)); return [v.x, v.y, v.z];};
const Portees: React.FC<{t: number; dir?: boolean; sansMilo?: boolean; dirZ?: number}> = ({t, dir, sansMilo, dirZ = -2.7}) => {
	const tp = M(25, "enfoncé"), entre = COURBES.sortie(k01(t, tp, tp + 0.5));
	const mil = (t: number) => poser({brasD: [30, 10, 40], brasG: [30, 10, 40], jambeD: [-12, 24, 0, 8], jambeG: [4, 14, 0, 8], taille: [6, 0, 0], cou: [-4, 0, 0]});
	const mt = !dir ? t : M(26, "Il") + 0.1;
	return <>
		<Garde t={t} p={[mx(12.6, 9.4, entre), 0, dir ? 1.8 : -0.9]} lacet={270} />
		<Garde t={t + 1} p={[mx(13.2, 9.8, entre), 0, dir ? -7.4 : -4.2]} lacet={266} b />
		{!sansMilo && <PersoVif4 nom="Mi" {...MILO} pos={dir ? MILO_CH_P : [2.8, 0, -3.6]} lacet={90} t={t} ampl={0.4} expr={t < tp + 0.5 ? "choque" : "colere"} a={dir ? poser(A_CHAINES) : mil(mt)} humeur="tendu" vif={1} parties={VIF.corps} />}
		{dir && <><Dir t={t} p={[mx(14.5, 7.4, COURBES.sortie(k01(t, L(26) - 0.3, L(26) + 0.5))), 0, dirZ]} lacet={270} expr="mepris" parle a={poser({brasD: [20, 14, 70, 20, 0], brasG: [20, 14, 70, 20, 0]})} />{t > M(26, "Il") - 0.02 && <Menottes a={mainChaine(t, 1)} b={mainChaine(t, -1)} t={t} t0={M(26, "Il") + 0.05} />}</>}
	</>;
};

// ---------------------------------------------------------------- scène
const Scene: React.FC<{t: number; repere?: boolean}> = ({t: tv, repere}) => {
	const pret = usePret4();
	const t = Math.min(tv, FIN_FOUDRE - 0.02);
	let i = 0; for (let j = 0; j < PLANS.length; j++) if (t >= PLANS[j].t) i = j;
	const p = PLANS[i], fin = i + 1 < PLANS.length ? PLANS[i + 1].t : FIN_FOUDRE, d = t - p.t, k = d / (fin - p.t);
	const Lx = LIEUX[p.lieu], O = Lx.O;
	const w = (q: V3) => V(q[0] + O[0], q[1] + O[1], q[2] + O[2]);
	const sv = p.suivi?.(t);
	const vue: Vue4 = sv ? {de: w(sv.de), vers: w(sv.vers), fov: sv.fov ?? p.vue.fov, flou: sv.flou ?? p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)}
		: {de: w(p.vue.de), vers: w(p.vue.vers), a: p.vue.a ? w(p.vue.a) : undefined, aVers: p.vue.aVers ? w(p.vue.aVers) : undefined, fov: p.vue.fov, flou: p.vue.flou, penche: p.vue.penche, secousse: choc(t, p.chocs)};
	const kc = (p.kf ?? vif)(k);
	const cam = cibleVue(vue, kc);
	const sujet = p.sujetF ? w(p.sujetF(t)) : p.sujet === null ? null : p.sujet ? w(p.sujet) : cam;
	const net = sujet ?? cam;
	let decor: React.ReactNode = null;
	if (p.lieu === "chaumiere") decor = <ChaumiereNuit t={t} bougie={0.9} ouvrage sansPorte={p.sansPorte} />;
	else if (p.lieu === "arene") {
		const bl = blanches(t);
		const cp = vue.a ? vue.de.clone().lerp(vue.a, kc) : vue.de, loc = [cp.x - O[0], cp.y - O[1], cp.z - O[2]], dirv = cam.clone().sub(cp).normalize();
		const feu = p.sansTorches ? [] : Array.from({length: TORCHES_N}, (_, j) => {const q = posTorche(j), v = new THREE.Vector3(q[0] - loc[0], 4 - loc[1], q[2] - loc[2]), d = v.length(); return {j, d, c: v.normalize().dot(dirv)};}).filter((x) => x.d < 46 && x.c > 0.82).sort((x, y) => x.d - y.d).slice(0, 8).map((x) => x.j);
		decor = <Arene t={t} exalte={p.exalte ?? 0.35} vague={p.vague ?? 0} foule={!p.sansFoule} torches={p.sansTorches ? 0 : TORCHES_N} torchesBlanches={bl} torchesEchelle={p.echTorches ?? 1} torchesFeu={feu} />;
	} else decor = <Lx.Comp t={t} {...(p.lieuProps ?? {})} />;
	const ef = p.eclF ? p.eclF(t) : {};
	return (<>
		<Cam4 v={vue} k={kc} t={t} />
		<Eclairage4 amb="salle" {...Lx.ecl} {...p.ecl} {...ef} etal={{...(p.ecl?.etal ?? {}), ...(ef.etal ?? {})}} cible={(sujet ?? cam).toArray() as V3} sujets={sujet ? [sujet] : []} rayon={p.rayon ?? 3} flou={vue.flou ?? 0} net={net} />
		<group position={O}>
			{decor}
			{pret && p.jeu({t, d, k, dur: fin - p.t})}
		</group>
		{repere && sujet ? <mesh position={sujet} renderOrder={999}><sphereGeometry args={[0.72, 24, 16]} /><meshBasicMaterial color="#ff00ff" depthTest={false} toneMapped={false} /></mesh> : null}
	</>);
};

// ---------------------------------------------------------------- sous-titres, voiles, compositions
type Mot = {mot: string; debut: number; fin: number; ligne: number};
const MOTS = (mots as {mots: Mot[]}).mots;
type Bloc = {m: string; debut: number; fin: number};
const BLOCS: Bloc[] = (() => {
	const out: Bloc[] = [];
	for (let i = 0; i < MOTS.length; i++) {
		const a = MOTS[i], b = MOTS[i + 1];
		if (b && b.ligne === a.ligne && a.mot.length + b.mot.length <= 10 && b.debut - a.fin < 0.25) {out.push({m: `${a.mot} ${b.mot}`, debut: a.debut, fin: b.fin}); i++;}
		else out.push({m: a.mot, debut: a.debut, fin: a.fin});
	}
	return out;
})();
const COUL: [RegExp, string][] = [[/flamme|feu|torches?/i, "#ff6a4a"], [/ombre|noir/i, "#9b8cff"], [/lumière|lame|étincelle|éclair|soleil|verre|foudre|Zéphine/i, "#fff4c8"], [/tournoi|combat|oui|non|finale|arène|gong/i, "#ffd93b"]];
const SousTitres: React.FC<{f: number}> = ({f}) => {
	const t = f / 30;
	let j = -1; for (let q = 0; q < BLOCS.length; q++) if (t >= BLOCS[q].debut - 0.03) j = q; else break;
	if (j < 0) return null;
	const b = BLOCS[j], suiv = BLOCS[j + 1];
	if (t > Math.min(b.fin + 0.55, suiv ? suiv.debut : 1e9)) return null;
	let pi = 0; for (let q = 0; q < PLANS.length; q++) if (t >= PLANS[q].t) pi = q;
	const s = interpolate(spring({frame: Math.round((t - b.debut) * 30), fps: 30, config: {damping: 12, stiffness: 260, mass: 0.5}}), [0, 1], [0.7, 1]);
	const c = COUL.find(([r]) => r.test(b.m))?.[1] ?? "#ffffff";
	return (
		<AbsoluteFill style={{justifyContent: "flex-start", alignItems: "center", paddingTop: PLANS[pi].st ?? 1250}}>
			<div style={{transform: `scale(${s})`, fontFamily: "Outfit", fontWeight: 900, fontSize: 104, lineHeight: 1, color: c, WebkitTextStroke: "16px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center", maxWidth: 1000}}>{b.m}</div>
		</AbsoluteFill>
	);
};
const Voiles: React.FC<{t: number}> = ({t}) => {
	const fl = (t0: number, f = 0.55, d = 0.3) => t >= t0 && t < t0 + d ? f * (1 - (t - t0) / d) : 0;
	const flash = fl(T_B1, 0.3, 0.1) + fl(T_B2, 0.2, 0.1) + BOLTS_ZEPH.reduce((s, b) => s + fl(b.t, 0.06, 0.1), 0) + fl(T_ZOFF, 0.0, 0.2)  + fl(T_SW1, 0.2, 0.12) + fl(COUPS[9].t, 0.3, 0.066)
		+ fl(T_PLANT + 0.35, 0.35, 0.2) + fl(T_DIVE, 0.4, 0.18) + fl(T_AIR0, 0.25, 0.14) + fl(T_COUP, 0.7, 0.2) + fl(T_BRISE, 0.25, 0.12) + fl(M(25, "enfoncé"), 0.5, 0.2);
	const noir = t >= FIN_FOUDRE - 0.02 ? 1 : t > FIN_FOUDRE - 0.5 ? (t - (FIN_FOUDRE - 0.5)) / 0.5 : 0;
	return <>{flash > 0 && <AbsoluteFill style={{backgroundColor: "#f4ecff", opacity: Math.min(0.9, flash)}} />}{noir > 0 && <AbsoluteFill style={{backgroundColor: "#000", opacity: Math.min(1, noir)}} />}</>;
};
const rendu = (t: number, repere = false) => (
	<ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={{antialias: false}}>
		<Scene t={t} repere={repere} />
	</ThreeCanvas>
);
export const Foudre: React.FC = () => {
	const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<SousTitres f={f} />
			<Audio src={staticFile(`ep/${SLUG}/voice.mp3`)} />
			{!(getInputProps() as {sansBruitages?: boolean}).sansBruitages && <Audio src={staticFile(`ep/${SLUG}/bruitages.mp3`)} />}
		</AbsoluteFill>
	);
};
export const N_RELECTURE_FOUDRE = PLANS.length * 3;
export const PLANS_FOUDRE = PLANS.map((p) => ({n: p.n, t: p.t}));
const POS3 = [0.12, 0.5, 0.92];
export const RelectureFoudre: React.FC<{pos?: number; liste?: [string, number][]; pas?: number; repere?: boolean; sansTexte?: boolean; temps?: number[]}> = ({pos, liste, pas, repere, sansTexte, temps}) => {
	const f = useCurrentFrame(), N = PLANS.length;
	let i = f % N, u = pos ?? POS3[Math.floor(f / N) % 3];
	if (liste) {const e = liste[Math.min(f, liste.length - 1)]; i = Math.max(0, PLANS.findIndex((q) => q.n === e[0])); u = e[1];}
	let t = 0;
	if (temps) {t = Math.min(temps[Math.min(f, temps.length - 1)], FIN_FOUDRE - 0.02); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_FOUDRE) - PLANS[i].t);}
	else if (pas) {t = Math.min(f * pas, FIN_FOUDRE - 0.02); i = 0; for (let j = 0; j < N; j++) if (t >= PLANS[j].t) i = j; u = (t - PLANS[i].t) / ((i + 1 < N ? PLANS[i + 1].t : FIN_FOUDRE) - PLANS[i].t);}
	else {const a = PLANS[i].t, b = i + 1 < N ? PLANS[i + 1].t : FIN_FOUDRE; t = a + (b - a) * u;}
	if (repere) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t, true)}</AbsoluteFill>;
	if (sansTexte) return <AbsoluteFill style={{backgroundColor: "#000"}}>{rendu(t)}<Voiles t={t} /></AbsoluteFill>;
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			{rendu(t)}
			<Voiles t={t} />
			<SousTitres f={Math.round(t * 30)} />
			<div style={{position: "absolute", top: 40, left: 40, fontSize: 90, fontFamily: "Outfit", fontWeight: 900, color: "#fff", WebkitTextStroke: "8px #000", paintOrder: "stroke fill"}}>{PLANS[i].n}<span style={{fontSize: 50}}> {Math.round(u * 100)}%</span></div>
		</AbsoluteFill>
	);
};
void [Eclats5, Poussiere5, Halo, FouleA, Flamme, SableTombant, COULOIR, Torches, OmbreLevee, mix, cles, lancerFoudre, prendre, rireVif, miroir, MP, ZS, ZP, PORTE, GARDE, PEAU_FONCEE, lacetVers, dispM, T_ZBACK, T_KNEE, T_UP, ZD, T_HOP0, T_PR1, SAUTS, DEG, Vide, PA, Anneau5, tremble, MERE_C];
