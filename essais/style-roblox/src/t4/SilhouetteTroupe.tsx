// Le corps cubique aux proportions plus humaines (`Silhouette.tsx`) pour toute la troupe (23/12/2026) : <TroupeS> autour de personnages
// bâtis sur `Corps` (Dresseur, Brute, Fille, Garcon, Dame, Chasseur) remplace leur corps, sans toucher à leur tête, tenue ni visage.
// Pose : `a` (Angles4) converti, ou `pose` complet par `poseS(P)`.
import React, {useEffect, useMemo} from "react";
import * as THREE from "three";
import {REPOS} from "./EssaiDoux";
import {Angles4, Perso4} from "./EssaiDouxPerso4";
import {CorpsAlt, CorpsProps} from "./EssaiDouxPersos";
import {BASE, etoffe, M, Main, tete} from "./EssaiDouxTroupe";
import {rond} from "./EssaiDouxRue";
import {corps, FORME, Forme, orienter, PoseS} from "./Silhouette";

export const poseS = (P: PoseS): Angles4 => ({...REPOS, cou: P.cou ?? [0, 0, 0], poseS: P}) as unknown as Angles4;
const depuis = (a: Angles4): PoseS => {
	const q = a as unknown as {poseS?: PoseS; cou?: number[]; buste?: number[]; brasD: number[]; brasG: number[]; jambeD: number[]; jambeG: number[]}; if (q.poseS) return q.poseS;
	const b = (x: number[]) => ({av: x[0], ec: x[1] ?? 0, c: x[2] ?? 0}), j = (x: number[]) => ({av: -x[0], g: x[1] ?? 0, ec: x[3] ?? 0});
	return {bD: b(q.brasD), bG: b(q.brasG), jD: j(q.jambeD), jG: j(q.jambeG), penche: q.buste?.[0], tourne: q.buste?.[1], cou: q.cou as PoseS["cou"]};
};
const formes = new Map<string, Forme>();
/** Proportions d'un personnage : son gabarit (`corpsK`, 0,8 = enfant) et sa carrure (`kx`, `kz`). */
export const formeDe = (K: number, kx = 1, kz = 1) => {const k = `${K}-${kx}-${kz}`; let f = formes.get(k); if (!f) {const g = K / 0.8, h = Math.pow(g, 0.9); f = {jambe: FORME.jambe * h, buste: FORME.buste * h, bras: FORME.bras * h, large: FORME.large * g * kx, prof: FORME.prof * g * kz, ej: FORME.ej * g * kx, eb: FORME.eb * g * (0.5 + 0.5 * kx), main: FORME.main * g, botte: FORME.botte * g * Math.max(kx, 0.5 + 0.5 * kx)}; formes.set(k, f);} return f;};
const rad = THREE.MathUtils.degToRad;
const CorpsS: React.FC<CorpsProps> = (p) => {
	const kx = p.kx ?? 1, kz = p.kz ?? 1, F0 = formeDe(p.corpsK, kx, kz), P = useMemo(() => depuis(p.a), [p.a]), F = useMemo(() => P.brasK ? {...F0, bras: F0.bras * P.brasK} : F0, [F0, P]), c = useMemo(() => corps(F, P, false), [F, P]);
	useEffect(() => () => [c.jD.g, c.jG.g, c.bD.g, c.bG.g].forEach((g) => g.dispose()), [c]);
	const v = {...p.v, ...(p.yeux ? {yeux: p.yeux} : {}), ...p.visage}, mm = etoffe(p.main, 0.1, 0.62), man = etoffe(p.manche, 0.3), bas = etoffe(p.bas, 0, 0.92), bz = Math.min(c.jD.fin.y, c.jG.fin.y);
	const main = (b: typeof c.bD, droite: boolean) => <><M g={b.g} m={man} /><group position={b.fin} quaternion={orienter(b.f.clone().negate(), b.cF)} scale={F.eb / 0.9}><Main droite={droite} m={mm} manchette={p.poignet} lisere={p.lisere} dy={0.24}>{droite ? p.tientD : undefined}</Main></group></>;
	const pied = (j: typeof c.jD, s: number, a: {av: number; g: number}) => {const l = Math.min(1, Math.max(0, j.fin.y - bz + (P.saut ?? 0)) / 0.3); return <group position={j.fin} rotation={[rad(-(a.av - a.g) * 0.75 * l), rad(s * 4), 0]}><group scale={F.botte} position={[0, -F.botte * 0.5, 0]}>{p.pied}</group></group>;};
	return (<group position={p.pos} rotation={[0, rad(p.lacet ?? 0), 0]} scale={p.taille}><group position={[0, c.hy, 0]}>
		<M g={c.jD.g} m={bas} /><M g={c.jG.g} m={bas} />{pied(c.jD, -1, P.jD)}{pied(c.jG, 1, P.jG)}
		{/* jupes et pans : repère du bassin d'origine (hanche à 2, sol à 0) étiré à la nouvelle jambe */}
		{p.bassin && <group rotation={[rad((P.penche ?? 0) * 0.5), rad((P.tourne ?? 0) * 0.6), 0]}><group position={[0, -F.jambe, 0]} scale={[F.large / 2, F.jambe / 2, F.prof]}>{p.bassin}</group></group>}
		<group rotation={[rad(P.penche ?? 0), rad(P.tourne ?? 0), 0]}><M g={rond(F.large + 0.02, 0.42, F.prof + 0.02, 0.05, 3)} m={bas} p={[0, 0.02, 0]} /><M g={rond(F.large, c.H - 0.1, F.prof, 0.06, 4)} m={man} p={[0, c.H / 2 + 0.05, 0]} />
			<group scale={[F.large / 2, c.H / 2, F.prof]}>{p.buste}</group>{main(c.bD, true)}{main(c.bG, false)}
			<group position={[0, c.H, 0]} scale={[kx, 1, kz]}><Perso4 {...BASE} teteSeule peau={v.peau} habit={{type: "mesure", modele: p.modele, c1: p.manche, gant: p.manche}} pos={[0, 0.6, 0]} lacet={0} a={{cou: P.cou}} extraTete={tete(v, p.coiffe)} /></group>
		</group></group></group>);
};
export const TroupeS: React.FC<{children: React.ReactNode}> = ({children}) => <CorpsAlt.Provider value={CorpsS}>{children}</CorpsAlt.Provider>;
