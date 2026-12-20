// Couche « vivante » adoucie pour « La corde de lettres » p2 (v5, 20/12/2026) : comme `PersoVif4` / `propsVif`, mais les saccades de la tête de `vie4`
// (± 24° en 6 à 8 images, avec dépassement) sont réduites : c'étaient les « têtes qui sautent » relevées image par image (cou1 dans le contrôle chiffré).
// Les yeux gardent des saccades plus nettes que la tête (regard vivant). Rien d'autre ne change ; PersoVif4 / propsVif restent intacts pour les autres épisodes.
import React from "react";
import {Perso4, Perso4Props} from "./Perso4";
import {Vif} from "./PersoVif4";
import {VIF, ajouter, reposer, vie4} from "./Anim4";

export const REGARDS_TETE = 0.16;
export const REGARDS_YEUX = 0.55;
const graineNom = (nom: string) => [...nom].reduce((s, c, i) => (s * 31 + c.charCodeAt(0) * (i + 7)) % 9973, 17) / 97;
export const propsVifDoux = (p: Perso4Props & Vif): Perso4Props => {
	const {humeur = "calme", vif = 1, parties = VIF.debout, graine, ...q} = p;
	if (vif <= 0) return q;
	const g = graine ?? graineNom(q.nom);
	const v = vie4(q.t, g, humeur, {amp: vif, regards: REGARDS_TETE});
	const base = q.a ?? {brasD: [3, 3, 8, 0, 4], brasG: [3, 3, 8, 0, 4], cou: [2, 0, 0]};
	const a = reposer(base, ajouter(base, v.a, parties));
	const regard = q.regard ?? (parties.includes("cou") ? vie4(q.t, g, humeur, {amp: vif, regards: REGARDS_YEUX}).regard : undefined);
	return {...q, a, regard};
};
export const PersoVifDoux: React.FC<Perso4Props & Vif> = (p) => <Perso4 {...propsVifDoux(p)} />;
