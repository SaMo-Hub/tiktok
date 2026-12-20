// Fiche de NOTRE personnage (plat/Heros.tsx). Image 0 : planche (3 angles, 2 poses, expressions). Image 1 : dans le décor 3D.
import React from "react";
import {AbsoluteFill, useCurrentFrame} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import * as THREE from "three";
import {usePret} from "./moteur/Perso";
import {Lumieres} from "./Etalon";
import {Stade} from "./EtalonVideo";
import {Camera, Effets} from "./Fiche";
import {EXPRESSIONS, NOMS_YEUX} from "./plat/Yeux";
import {PINS, Pin} from "./plat/Pin";
import {AGENT2, CHAUFFEUR2, ENZO2, FORAIN2, LINA2, MAIRE2, MAMAN2, MONITEUR2, PAPA2, PAPY2, PICHON2, PROF2, STYLE, TOI2} from "./plat/Troupe2D";
import {reglerTrait, Bouche, Heros, TENUE_TOI, Tenue, Tete, Yeux} from "./plat/Heros";

const LINA: Tenue = {haut: "#2fb7a6", bas: "#4a3a6e", chaussures: "#ffd84a", cheveux: "#2a2238", coiffure: "couettes"};
const EXPR: [Yeux, Bouche, string][] = [["ouvert", "sourire", "normal"], ["blase", "malin", "blasé"], ["content", "parle", "content"], ["surpris", "o", "surpris"], ["colere", "dents", "colère"], ["triste", "triste", "triste"]];
const etiquette = {fontFamily: "Outfit, sans-serif", fontWeight: 900, fontSize: 26, fill: "#6b5a66", textAnchor: "middle" as const};
const Planche: React.FC = () => (<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, background: "#f4ecdf"}}>
	<rect x={0} y={700} width={1920} height={8} fill="#e2d6c4" />
	<Heros {...TENUE_TOI} x={190} y={700} s={1.12} tour={0} />
	<Heros {...TENUE_TOI} x={530} y={700} s={1.12} tour={0.5} />
	<Heros {...TENUE_TOI} x={850} y={700} s={1.12} tour={1} yeux="blase" bouche="ligne" />
	<Heros {...TENUE_TOI} x={1200} y={700} s={1.12} tour={0.5} yeux="blase" bouche="malin" pose={{brasDevant: [-42, 58], brasFond: [40, -50], tete: -4}} />
	<Heros {...TENUE_TOI} x={1540} y={700} s={1.12} tour={0.35} miroir yeux="content" bouche="parle" pose={{brasDevant: [-150, -172], brasFond: [10, 14], tete: 5, saut: 26}} />
	<Heros {...LINA} x={1800} y={700} s={0.98} tour={0.5} miroir yeux="blase" bouche="ligne" pose={{brasDevant: [-30, 70], brasFond: [34, -64]}} />
	{["face", "trois-quarts", "profil", "mains sur les hanches", "il saute, bras levé", "un autre (Lina)"].map((t, i) => <text key={i} x={[190, 530, 850, 1200, 1540, 1800][i]} y={748} {...etiquette}>{t}</text>)}
	{EXPR.map(([y, b, nom], i) => (<g key={i}>
		<g transform={`translate(${210 + i * 300} 900) scale(0.74)`}><Tete {...TENUE_TOI} tour={0.5} yeux={y} bouche={b} ouvre={0.7} /></g>
		<text x={210 + i * 300} y={1024} {...etiquette}>{nom}</text>
	</g>))}
</svg>);
const Decor: React.FC = () => {
	usePret();
	return (<><Lumieres cible={[0, 0, 0]} /><Camera pos={[0.4, 2.2, 15]} vise={[0, 2.9, 0]} fov={40} /><Stade /><Effets /></>);
};
const NOMS = ["1 · autocollant", "2 · paupière ombrée", "3 · manga à bandes", "4 · iris en anneau", "5 · gros yeux collés"];
const LIGNES: [Yeux, Bouche][] = [["ouvert", "sourire"], ["blase", "malin"], ["colere", "dents"], ["surpris", "o"]];
/** Essai des cinq styles d'yeux : une colonne par style, une ligne par expression. */
export const FicheYeux: React.FC = () => (<AbsoluteFill><svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, background: "#f4ecdf"}}>
	{NOMS.map((nom, c) => (<g key={c}>
		<text x={200 + c * 380} y={34} {...etiquette} fontSize={26}>{nom}</text>
		{LIGNES.map(([y, b], l) => <g key={l} transform={`translate(${200 + c * 380} ${178 + l * 262}) scale(0.98)`}><Tete {...TENUE_TOI} tour={0.5} styleYeux={(c + 1) as 1} yeux={y} bouche={b} joues={c === 2 ? undefined : ""} /></g>)}
	</g>))}
</svg></AbsoluteFill>);
const FORMES = ["1 · ovale", "2 · demi-lune", "3 · gélule", "4 · goutte", "5 · amande", "6 · trapèze", "7 · rond", "8 · carré doux", "9 · masque"];
/** Essai des FORMES d'yeux (pupille du style 5 partout) : une colonne par forme, une ligne par expression. */
export const FicheFormes: React.FC = () => (<AbsoluteFill><svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, background: "#f4ecdf"}}>
	{FORMES.map((nom, c) => (<g key={c}>
		<text x={112 + c * 212} y={40} {...etiquette} fontSize={24}>{nom}</text>
		{LIGNES.map(([y, b], l) => <g key={l} transform={`translate(${112 + c * 212} ${190 + l * 258}) scale(0.9)`}><Tete {...TENUE_TOI} tour={0.5} formeYeux={c + 1} yeux={y} bouche={b} joues="" /></g>)}
	</g>))}
</svg></AbsoluteFill>);
/** Les douze formes d'yeux relevées sur les planches d'inspiration : de trois-quarts (grand) et de face (petit). */
export const FicheYeuxRef: React.FC = () => (<AbsoluteFill><svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, background: "#f4ecdf"}}>
	{NOMS_YEUX.map((nom, i) => {const x = 165 + (i % 6) * 318, y = 250 + Math.floor(i / 6) * 520; return (<g key={i}>
		<g transform={`translate(${x - 30} ${y}) scale(1.22)`}><Tete {...TENUE_TOI} tour={0.5} yeuxRef={i + 1} bouche="sourire" joues="" /></g>
		<g transform={`translate(${x + 100} ${y + 190}) scale(0.5)`}><Tete {...TENUE_TOI} tour={0} yeuxRef={i + 1} bouche="malin" joues="" /></g>
		<text x={x - 40} y={y + 190} {...etiquette} fontSize={21}>{nom.split(" · ")[0]}</text>
		<text x={x - 40} y={y + 216} {...etiquette} fontSize={17}>{nom.split(" · ")[1]}</text>
	</g>);})}
</svg></AbsoluteFill>);
/** Les yeux n° 7 (galet large) retenus par Sacha : têtes sous trois angles et personnage entier. */
export const FicheYeux7: React.FC = () => (<AbsoluteFill><svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, background: "#f4ecdf"}}>
	{[0, 0.5, 1].map((t, i) => <g key={i} transform={`translate(${260 + i * 430} 330) scale(1.75)`}><Tete {...TENUE_TOI} tour={t} yeuxRef={7} bouche={i === 1 ? "sourire" : i === 0 ? "malin" : "ligne"} joues="" /></g>)}
	{["face", "trois-quarts", "profil"].map((t, i) => <text key={i} x={260 + i * 430} y={560} {...etiquette}>{t}</text>)}
	<Heros {...TENUE_TOI} x={1640} y={1000} s={1.7} tour={0.5} yeuxRef={7} joues="" bouche="sourire" pose={{brasDevant: [-42, 58], brasFond: [40, -50]}} />
	{[[-8, 0], [8, -4], [0, 7]].map((g, i) => <g key={i} transform={`translate(${300 + i * 330} 830) scale(1.05)`}><Tete {...TENUE_TOI} tour={0.5} yeuxRef={7} regard={g as [number, number]} bouche={(["o", "parle", "triste"] as const)[i]} joues="" /></g>)}
	{["regard à gauche", "regard en haut à droite", "regard en bas"].map((t, i) => <text key={i} x={300 + i * 330} y={980} {...etiquette}>{t}</text>)}
</svg></AbsoluteFill>);
/** Les expressions des gros yeux qui se chevauchent (planche « 35 expressions » de Sacha). */
export const FicheExpressions: React.FC = () => (<AbsoluteFill><svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, background: "#f4ecdf"}}>
	{Object.keys(EXPRESSIONS).map((e, i) => {const x = 165 + (i % 6) * 318, y = 185 + Math.floor(i / 6) * 352; return (<g key={e}>
		<g transform={`translate(${x} ${y}) scale(1.2)`}><Tete {...TENUE_TOI} tour={0.5} expr={e} joues="" ouvre={0.8} /></g>
		<text x={x} y={y + 148} {...etiquette}>{e}</text>
	</g>);})}
</svg></AbsoluteFill>);
/** Essai de direction artistique « autocollant » : dix têtes de notre personnage. */
export const FichePins: React.FC = () => {const f = useCurrentFrame(); return (<AbsoluteFill><svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, background: "#e4e5ee"}}>
	{PINS.map((e, i) => {const x = 200 + (i % 5) * 380, y = 290 + Math.floor(i / 5) * 500; return (<g key={e}>
		<g transform={`translate(${x} ${y}) scale(1.32)`}><Pin e={e} yeuxK={f === 0 ? 1.45 : f === 1 ? 1.8 : 1.25} /></g>
		<text x={x} y={y + 196} {...etiquette} fill="#4a4a5e">{e}</text>
	</g>);})}
</svg></AbsoluteFill>);};
/** Corps entier, trait noir épais et ombre dure, avec la tête à yeux « formes » retenue par Sacha (14/12/2026). */
export const FicheCorps: React.FC = () => {
	const ep = [5, 6.5, 9][useCurrentFrame()] ?? 5; // image 0 : trait 5 (retenu) ; image 1 : 6,5 ; image 2 : 9 (premier essai)
	reglerTrait("#141018", ep);
	const T2 = {...TENUE_TOI, cheveux: "#8a4f2a", peau: "#ffe0c2", joues: "", formeYeux: 1}, c = {s: 1.2, y: 800, ombreDure: true};
	return (<AbsoluteFill><svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, background: "#e4e5ee"}}>
		<Heros {...T2} {...c} x={170} tour={0} yeux="ouvert" bouche="sourire" />
		<Heros {...T2} {...c} x={490} tour={0.5} yeux="blase" bouche="malin" pose={{brasDevant: [-42, 58], brasFond: [40, -50]}} />
		<Heros {...T2} {...c} x={810} tour={0.4} yeux="content" bouche="parle" ouvre={0.8} pose={{brasDevant: [-150, -172], brasFond: [10, 14], saut: 24}} />
		<Heros {...T2} {...c} x={1130} tour={0.5} miroir yeux="colere" bouche="dents" pose={{brasDevant: [-18, 20], brasFond: [14, -6]}} />
		<Heros {...T2} {...c} x={1450} tour={0.5} yeux="surpris" bouche="o" pose={{brasDevant: [-60, -120], brasFond: [50, 130]}} />
		<Heros {...T2} {...c} x={1760} tour={1} miroir yeux="triste" bouche="triste" pose={{tete: 6, buste: 4}} />
		{["face", "blasé, mains sur les hanches", "content, bras levé", "colère", "surpris", "triste, de profil"].map((t, i) => <text key={i} x={[170, 490, 810, 1130, 1450, 1760][i]} y={880} {...etiquette} fill="#4a4a5e">{t}</text>)}
	</svg></AbsoluteFill>);
};
/** La troupe dans le style retenu : image 0 la famille et Enzo, image 1 les seconds rôles. */
export const FicheTroupe: React.FC = () => {
	reglerTrait("#141018", 5);
	const f = useCurrentFrame(), y = 860, k = f === 0 ? 1.2 : 1.0;
	const rang: [string, typeof TOI2, Partial<React.ComponentProps<typeof Heros>>][] = f === 0 ? [
		["Papa", PAPA2, {tour: 0.4, yeux: "ouvert", bouche: "sourire", pose: {brasDevant: [-42, 58], brasFond: [40, -50]}}],
		["Maman", MAMAN2, {tour: 0.5, yeux: "content", bouche: "sourire", pose: {brasDevant: [-150, -172], mainDevant: "ouverte"}}],
		["Toi", TOI2, {tour: 0.5, yeux: "blase", bouche: "malin", pose: {brasDevant: [50, 96], mainDevant: "index"}}],
		["Lina", LINA2, {tour: 0.5, miroir: true, yeux: "ouvert", bouche: "parle", ouvre: 0.6, pose: {brasDevant: [60, 100], mainDevant: "index"}}],
		["Enzo", ENZO2, {tour: 0.5, miroir: true, yeux: "colere", bouche: "dents", pose: {brasDevant: [-22, 84], brasFond: [22, -84], mainDevant: "poing"}}],
		["Papy René", PAPY2, {tour: 0.5, miroir: true, yeux: "content", bouche: "sourire", pose: {brasDevant: [-30, 70], mainDevant: "ouverte"}}],
	] : [
		["Le chauffeur", CHAUFFEUR2, {tour: 0.4, yeux: "triste", bouche: "triste", pose: {brasDevant: [-150, -170], brasFond: [150, 170], mainDevant: "ouverte"}}],
		["L'agent immobilier", AGENT2, {tour: 0.5, yeux: "content", bouche: "dents", pose: {brasDevant: [-70, -120], mainDevant: "ouverte"}}],
		["Madame Pichon", PICHON2, {tour: 0.5, yeux: "ouvert", bouche: "sourire"}],
		["Le forain", FORAIN2, {tour: 0.5, miroir: true, yeux: "blase", bouche: "malin", pose: {brasDevant: [-22, 84], brasFond: [22, -84]}}],
		["Le maire", MAIRE2, {tour: 0.5, miroir: true, yeux: "ouvert", bouche: "sourire", pose: {brasDevant: [-60, -110], mainDevant: "ouverte"}}],
		["La prof", PROF2, {tour: 0.5, miroir: true, yeux: "blase", bouche: "ligne", pose: {brasDevant: [64, 98], mainDevant: "index"}}],
		["Le moniteur", MONITEUR2, {tour: 0.4, miroir: true, yeux: "ouvert", bouche: "parle", ouvre: 0.5}],
	];
	const pas = 1920 / rang.length;
	return (<AbsoluteFill><svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, background: "#e4e5ee"}}>
		{rang.map(([nom, t, props], i) => (<g key={nom}><Heros {...STYLE} {...t} s={t.s * k} x={pas * (i + 0.5)} y={y} {...props} />
			<text x={pas * (i + 0.5)} y={950} {...etiquette} fontSize={30} fill="#4a4a5e">{nom}</text></g>))}
	</svg></AbsoluteFill>);
};
export const FicheHeros: React.FC = () => {
	const f = useCurrentFrame();
	if (f === 0) return <AbsoluteFill><Planche /></AbsoluteFill>;
	return (<AbsoluteFill style={{background: "#000"}}>
		<AbsoluteFill style={{filter: "blur(2.5px)", transform: "scale(1.02)"}}>
			<ThreeCanvas width={1920} height={1080} shadows dpr={1} camera={{fov: 36}} gl={{antialias: false, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0}}><Decor /></ThreeCanvas>
		</AbsoluteFill>
		<svg viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}}>
			<Heros {...LINA} x={1330} y={930} s={1.2} tour={0.5} miroir ombre yeux="blase" bouche="malin" pose={{brasDevant: [-30, 70], brasFond: [34, -64]}} />
			<Heros {...TENUE_TOI} x={760} y={960} s={1.42} tour={0.5} ombre yeux="ouvert" bouche="parle" ouvre={0.6} pose={{brasDevant: [-24, 100], brasFond: [14, 20], tete: -3}} />
		</svg>
	</AbsoluteFill>);
};
