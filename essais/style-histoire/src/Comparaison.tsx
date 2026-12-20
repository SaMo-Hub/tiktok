import React from "react";
import {AbsoluteFill, Img, staticFile} from "remotion";
import {Tete, TeteProps} from "./Tete";
import {VISAGES} from "./Visage";

// Planche de travail interne : à gauche le gros plan de référence, à droite notre copie (même pose).
const PAIRES: {nom: keyof typeof VISAGES; tete: TeteProps}[] = [
	{nom: "malin", tete: {cheveux: "boucles", regard: 0.15, inclinaison: -5}},
	{nom: "rire", tete: {cheveux: "cotes", couleurCheveux: "gris", regard: 0.05, inclinaison: -8}},
	{nom: "degout", tete: {cheveux: "meche", couleurCheveux: "chatain", regard: 0.5, lumiere: -1, inclinaison: 8}},
	{nom: "renfrogne", tete: {cheveux: "lisse", couleurCheveux: "gris", moustache: true, chapeau: true, regard: 0, forme: "large"}},
	{nom: "blase", tete: {cheveux: "lisse", couleurCheveux: "gris", moustache: true, chapeau: true, regard: 0.3, forme: "large", inclinaison: 6}},
	{nom: "hurle", tete: {cheveux: "boucles", couleurCheveux: "brun", regard: 0.6, inclinaison: -14}},
	{nom: "fache", tete: {cheveux: "boucles", couleurCheveux: "noir", regard: 0.5, inclinaison: 6}},
	{nom: "peur", tete: {cheveux: "boucles", couleurCheveux: "noir", regard: -0.2}},
	{nom: "pleure", tete: {cheveux: "lisse", couleurCheveux: "brun", inclinaison: -16, regard: 0}},
];

export const Comparaison: React.FC = () => (
	<AbsoluteFill style={{background: "#2b2421"}}>
		{PAIRES.map((p, i) => {
			const col = i % 3, lig = Math.floor(i / 3);
			return (
				<div key={p.nom} style={{position: "absolute", left: col * 640, top: lig * 360, width: 640, height: 360}}>
					<Img src={staticFile(`ref/${VISAGES[p.nom].ref}.png`)} style={{position: "absolute", left: 4, top: 4, width: 312, height: 352, objectFit: "cover"}} />
					<div style={{position: "absolute", left: 322, top: 4, width: 312, height: 352, background: "#e8dcc4"}} />
					<svg viewBox="0 0 312 352" width={312} height={352} style={{position: "absolute", left: 322, top: 4}}>
						<g transform="translate(156,196) scale(0.95)">
							<Tete expression={p.nom} {...p.tete} />
						</g>
					</svg>
				</div>
			);
		})}
	</AbsoluteFill>
);
