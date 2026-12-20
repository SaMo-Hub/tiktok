import React from "react";
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame} from "remotion";
import {loadFont} from "@remotion/fonts";

loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});

/** Écran de fin « À suivre / Partie N / titre » posé sur une image fixe du dernier lieu.
 * Court et lisible tout de suite (19/12/2026, d'après la rétention du « Mur d'eau » p1 : la moitié des spectateurs restants
 * partaient pendant l'ancien carton de 2,7 s avec fondu au noir) : 1 s, textes visibles dès la 1re image, pas de noir. */
export type CartonFinProps = {fond: string; partie?: number | null; titre: string; haut?: number; tailleTitre?: number; /** texte du haut (« À SUIVRE… » par défaut ; « FIN… ? » pour la fin d'une série) */ suite?: string; /** taille du texte du haut quand il n'y a pas de partie (défaut 150) */ tailleSuite?: number};
const trait = {fontFamily: "Outfit", fontWeight: 900, lineHeight: 1, WebkitTextStroke: "14px #0d0d10", paintOrder: "stroke fill", textShadow: "0 7px 0 rgba(0,0,0,0.35)", textAlign: "center"} as const;
export const DUREE_CARTON_FIN = 30;

export const CartonFin: React.FC<CartonFinProps> = ({fond, partie, titre, haut = 560, tailleTitre = 86, suite = "À SUIVRE…", tailleSuite = 150}) => {
	const f = useCurrentFrame();
	// petit rebond très court, mais le texte est déjà lisible à la 1re image (départ à 0,85)
	const pop = () => 0.85 + 0.15 * spring({frame: f, fps: 30, config: {damping: 12, stiffness: 400, mass: 0.4}});
	const a = pop(), b = pop(), c = pop();
	const zoom = interpolate(f, [0, DUREE_CARTON_FIN], [1.0, 1.025]);
	return (
		<AbsoluteFill style={{backgroundColor: "#000"}}>
			<Img src={staticFile(fond)} style={{width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})`, filter: "brightness(0.78)"}} />
			<AbsoluteFill style={{background: "linear-gradient(to bottom, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 55%)"}} />
			<AbsoluteFill style={{alignItems: "center", justifyContent: "flex-start", paddingTop: haut, gap: 22}}>
				<div style={{...trait, fontSize: 78, color: "#ffffff", opacity: a, transform: `scale(${interpolate(a, [0, 1], [0.6, 1])})`, ...(partie == null ? {fontSize: tailleSuite, maxWidth: 1040} : {})}}>{suite}</div>
				{partie != null && <div style={{...trait, fontSize: 178, color: "#ffd93b", WebkitTextStroke: "18px #0d0d10", opacity: Math.min(1, b * 1.5), transform: `scale(${interpolate(b, [0, 1], [1.7, 1])})`}}>PARTIE {partie}</div>}
				<div style={{...trait, fontSize: tailleTitre, color: "#ffd93b", maxWidth: 1040, opacity: Math.min(1, c * 1.5), transform: `translateY(${interpolate(c, [0, 1], [40, 0])}px)`}}>{titre}</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
