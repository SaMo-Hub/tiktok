// Grande fiche de la troupe (16/12/2026) : tous les nouveaux personnages, Milo et Côme comme étalons.
// Images 0-39 : en pied, lumière neutre, 4 angles (face, trois quarts, profil, dos) par personnage ;
// 40-79 : têtes, mêmes angles ; 80-89 : un plan par personnage en lumière de scène (salle, chaumière pour la mère) ;
// 90-97 : figurants (générateur `figurant`), 4 groupes de 5 de face puis les mêmes de trois quarts dos.
// Rendu : ../../node_modules/.bin/remotion render src/index.ts FicheTroupe out/t4/troupe --sequence --image-format=jpeg --concurrency=1
// puis python3 outils/planche_troupe.py → out/t4/fiche-troupe.jpg
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {Perso4, Tenue4, usePret4} from "./Perso4";
import {Cam4, V, V3} from "./Decor4";
import {BASTIEN, COME, DIRECTRICE4, ELIO, GARDE4_A, GARDE4_B, MAISONS_ELEVES, MERE4, MILO_MAGE, NAIA, ZEPHINE, figurant} from "./Troupe4";
import {Eclairage4} from "./Eclairage4";
import {LIEUX} from "./Decors4";

export const TROUPE: [string, Tenue4][] = [["Milo", MILO_MAGE], ["Côme", COME], ["Naïa", NAIA], ["Bastien", BASTIEN], ["Zéphine", ZEPHINE], ["Elio", ELIO],
	["La mère", MERE4], ["La directrice", DIRECTRICE4], ["Garde A", GARDE4_A], ["Garde B", GARDE4_B]];
const LACETS = [0, 40, 90, 180];
export const FIGURANTS: Tenue4[] = Array.from({length: 20}, (_, i) => figurant(i + 1, i < 12 ? {maison: [...MAISONS_ELEVES, "village" as const][i % 6]} : {}));
const NP = TROUPE.length;
export const N_FICHE_TROUPE = NP * 9 + 8;

const Studio: React.FC = () => (<>
	<color attach="background" args={["#1d1f24"]} />
	<hemisphereLight args={["#fff6f0", "#d8b8ac", 1.5]} />
	<directionalLight position={[6, 12, 20]} intensity={0.9} />
	<directionalLight position={[-8, 6, -14]} intensity={0.35} />
</>);

const Neutre: React.FC<{f: number}> = ({f}) => {
	const pret = usePret4();
	if (f < NP * 8) {
		const pied = f < NP * 4, k = f % (NP * 4), [, tenue] = TROUPE[k >> 2], lacet = LACETS[k % 4], T = tenue.taille ?? 1;
		const v = pied ? {de: V(0, 2.95, 70), vers: V(0, 2.95, 0), fov: 5.6} : {de: V(0, 4.42 * T, 40), vers: V(0, 4.42 * T, 0), fov: 3.1 * T};
		return (<><Studio /><Cam4 v={v} k={0} t={0} />
			{pret && <Perso4 nom="T" ouverts pos={[0, 0, 0]} lacet={lacet} t={0} ampl={0} {...tenue} expr="neutre" />}</>);
	}
	// figurants : 5 par image
	const g = f - NP * 9, groupe = g % 4, dos = g >= 4;
	return (<><Studio /><Cam4 v={{de: V(0, 2.95, 80), vers: V(0, 2.95, 0), fov: 15}} k={0} t={0} />
		{pret && FIGURANTS.slice(groupe * 5, groupe * 5 + 5).map((tenue, j) => <Perso4 key={j} nom={"F" + groupe + j} ouverts pos={[(j - 2) * 4.1, 0, 0]} lacet={dos ? 150 : [0, 15, -10, 25, -20][j]} t={0} ampl={0} {...tenue} expr="neutre" />)}</>);
};

const Scene: React.FC<{i: number}> = ({i}) => {
	const pret = usePret4(), t = 1.3, [nom, tenue] = TROUPE[i];
	const chez = nom === "La mère", L = chez ? LIEUX.chaumiere : LIEUX.salle, O = L.O;
	const w = (p: V3): V3 => [p[0] + O[0], p[1] + O[1], p[2] + O[2]];
	const P: V3 = chez ? [-2.4, 0, -0.4] : [3.6, 0, -1.2], T = tenue.taille ?? 1;
	const de: V3 = chez ? [-1.0, 5.0, 7.6] : [4.6, 5.1, 11.4], vers: V3 = [P[0], 4.1 * T, P[2]], sujet: V3 = [P[0], 4.7 * T, P[2]];
	const Lieu = L.Comp;
	return (<>
		<Cam4 v={{de: V(...w(de)), vers: V(...w(vers)), fov: chez ? 42 : 30}} k={0} t={t} />
		<Eclairage4 amb="salle" {...L.ecl} cible={w(sujet)} sujets={[new THREE.Vector3(...w(sujet))]} rayon={2.6} flou={5} net={new THREE.Vector3(...w(sujet))} />
		<group position={O}><Lieu t={t} exalte={0} /></group>
		{pret && <Perso4 nom="S" ouverts pos={w(P)} lacet={chez ? 12 : 10} t={t} ampl={0} {...tenue} expr="neutre" />}
	</>);
};

export const FicheTroupe: React.FC = () => {
	const f = Math.min(useCurrentFrame(), N_FICHE_TROUPE - 1), scene = f >= NP * 8 && f < NP * 9;
	return (
		<AbsoluteFill style={{backgroundColor: "#1d1f24"}}>
			{scene ? (
				<ThreeCanvas width={1080} height={1080} shadows dpr={1} gl={{antialias: false}}><Scene i={f - NP * 8} /></ThreeCanvas>
			) : (
				<ThreeCanvas width={1080} height={1080} dpr={1} gl={{antialias: true, toneMapping: THREE.NoToneMapping}}><Neutre f={f} /></ThreeCanvas>
			)}
		</AbsoluteFill>
	);
};
