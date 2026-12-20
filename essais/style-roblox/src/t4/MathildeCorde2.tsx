// Mathilde au fauteuil, version de la partie 2 de « La corde de lettres » (v12, 20/12/2026) : mêmes fauteuil, tenue et corbeille que
// `MathildeAuFauteuil` (TroupeCorde.ts, inchangé), mais avec bouche qui parle, regard, bras modifiables (`plus`), objets tenus
// (`objD` / `objG`, aiguilles par défaut), tricot figé (`tt`) et enfants posés dans le repère du fauteuil (feuille sur les genoux, bande…).
import React from "react";
import type {Angles4, Tenue4} from "./Perso4";
import * as THREE from "three";
import {Perso4Props, repereMain4} from "./Perso4";
import {PersoVifDoux, propsVifDoux} from "./VifDoux";
import {ikBras} from "./IkBras";
import {Humeur, VIF} from "./Anim4";
import {MATHILDE, POSE_ASSISE, TAILLE_MATHILDE, poseTricot} from "./TroupeCorde";
import {Aiguille, BandeTricot, CorbeillePapiers, FauteuilBascule} from "./AccessoiresCorde";

export type MathildeProps = {t: number; tt?: number; humeur?: Humeur; expr?: string; bascule?: number; corbeille?: boolean; plus?: Angles4; parle?: number;
	regard?: [number, number]; objD?: React.ReactNode | null; objG?: React.ReactNode | null; bande?: boolean; enfant?: React.ReactNode; tenue?: Tenue4;
	/** v5 : objets dessinés dans le repère du fauteuil à partir des paumes réelles (D = main droite, G = main gauche ; MD / MG = repères complets des mains). Les paumes sont calculées avec les mêmes angles que le rendu. */
	/** v5 : mains qui vont chercher un point (repère du fauteuil) : `k` 0 → pose de base, 1 → paume sur `T` (IK par continuation, mélange continu des angles). */
	tend?: {cote: 1 | -1; T: THREE.Vector3; k: number}[];
	liens?: (m: {D: THREE.Vector3; G: THREE.Vector3; MD: THREE.Matrix4; MG: THREE.Matrix4}) => React.ReactNode};
export const MathildeFauteuil2: React.FC<MathildeProps> = ({t, tt, humeur = "calme", expr = "neutre", bascule, corbeille = true, plus, parle = 0, regard, objD, objG, bande = true, enfant, tenue, liens, tend}) => {
	const T = TAILLE_MATHILDE, assise = 1.5 * T, b = bascule ?? 4 * Math.sin(t * 1.3);
	let pose = {...poseTricot(tt ?? t), ...POSE_ASSISE, ...(plus ?? {})} as Angles4;
	for (const te of tend ?? []) {
		const cle = te.cote < 0 ? "brasD" : "brasG", b0 = ((pose[cle] as number[] | undefined) ?? [30, -22, 58, 18, 0]), base = pose;
		const mk = (q: number[]): Perso4Props => propsVifDoux({nom: "Mathilde", ...(tenue ?? MATHILDE), pos: [0, 0.07, 0.15], lacet: 0, t, a: {...base, [cle]: [q[0], q[1], q[2], b0[3] ?? 0, b0[4] ?? 0, b0[5] ?? 0]} as Angles4, humeur, parties: VIF.haut, vif: 0.5, expr: expr as never, parle, regard});
		const q = ikBras(mk, te.cote, te.T, [b0[0], b0[1], b0[2] ?? 0]);
		pose = {...pose, [cle]: [b0[0] + (q[0] - b0[0]) * te.k, b0[1] + (q[1] - b0[1]) * te.k, (b0[2] ?? 0) + (q[2] - (b0[2] ?? 0)) * te.k, b0[3] ?? 0, b0[4] ?? 0, b0[5] ?? 0]} as Angles4;
	}
	return (<>
		<FauteuilBascule bascule={b} assise={assise + 0.07} largeur={4.0 * T + 0.3}>
			<PersoVifDoux nom="Mathilde" {...(tenue ?? MATHILDE)} pos={[0, 0.07, 0.15]} lacet={0} t={t} a={pose} humeur={humeur} parties={VIF.haut} vif={0.5} expr={expr as never} parle={parle} regard={regard}
				objetD={objD === undefined ? <Aiguille rx={25} rz={55} /> : objD ?? undefined} objetG={objG === undefined ? <Aiguille rx={25} rz={-55} /> : objG ?? undefined} />
			{bande && <BandeTricot pts={[[0, 3.0 * T, 1.55 * T], [0.05, 2.15 * T, 1.35 * T], [0.1, 2.05 * T, 2.0 * T], [0.25, 1.4 * T, 2.6 * T], [0.6, 0.55, 2.9 * T]]} w={0.3} />}
			{enfant}
			{liens && (() => {const pp = propsVifDoux({nom: "Mathilde", ...(tenue ?? MATHILDE), pos: [0, 0.07, 0.15], lacet: 0, t, a: pose, humeur, parties: VIF.haut, vif: 0.5, expr: expr as never, parle, regard}), MD = repereMain4(pp, -1), MG = repereMain4(pp, 1);
				return liens({D: new THREE.Vector3().setFromMatrixPosition(MD), G: new THREE.Vector3().setFromMatrixPosition(MG), MD, MG});})()}
		</FauteuilBascule>
		{corbeille ? <CorbeillePapiers p={[1.3, 0, 2.8]} /> : null}
	</>);
};
