// Personnage t4 « vivant » (a22 v6, 16/12/2026) : `Perso4` + la couche `vie4` d'Anim4 (respiration, poids, regards, épaules,
// bras, poignets), ajoutée à la pose donnée par `a` et reposée au sol (seul le décalage introduit par la couche est corrigé).
// Règle : personne n'est jamais statique ; dans un épisode t4, tout personnage passe par `PersoVif4` (ou `propsVif` quand il
// faut aussi le repère de sa main pour poser un effet).
import React from "react";
import {Perso4, Perso4Props} from "./Perso4";
import {Humeur, Partie, VIF, ajouter, reposer, vie4} from "./Anim4";

export type Vif = {
	/** Humeur de la couche vivante (amplitude, vitesse, posture). */ humeur?: Humeur;
	/** Amplitude de la couche (0 = Perso4 brut ; 0,4 pendant un geste ; 1 par défaut). */ vif?: number;
	/** Parties touchées (VIF.debout, VIF.assis, VIF.haut, VIF.tete, VIF.souffle, VIF.marche). */ parties?: readonly Partie[];
	/** Graine propre (sinon tirée du nom). */ graine?: number;
};
const graineNom = (nom: string) => [...nom].reduce((s, c, i) => (s * 31 + c.charCodeAt(0) * (i + 7)) % 9973, 17) / 97;
/** Props de Perso4 avec la couche vivante appliquée (pour `repereMain4` et le rendu, mêmes angles). */
export const propsVif = (p: Perso4Props & Vif): Perso4Props => {
	const {humeur = "calme", vif = 1, parties = VIF.debout, graine, ...q} = p;
	if (vif <= 0) return q;
	const v = vie4(q.t, graine ?? graineNom(q.nom), humeur, {amp: vif});
	const base = q.a ?? {brasD: [3, 3, 8, 0, 4], brasG: [3, 3, 8, 0, 4], cou: [2, 0, 0]};
	const a = reposer(base, ajouter(base, v.a, parties));
	const regard = q.regard ?? (parties.includes("cou") ? v.regard : undefined);
	return {...q, a, regard};
};
export const PersoVif4: React.FC<Perso4Props & Vif> = (p) => <Perso4 {...propsVif(p)} />;
