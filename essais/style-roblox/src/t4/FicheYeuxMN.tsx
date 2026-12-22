// Petite fiche des yeux d'Hugo (neutre, triste, inquiet, sourire) et de Lila qui rit (corrections-b, point 1).
import React from "react";
import {AbsoluteFill} from "remotion";
import {ThreeCanvas} from "@remotion/three";
import {Perso4, Perso4Props, Tenue4, usePret4} from "./Perso4";
import {Cam4, V} from "./Decor4";
import {HUGO, LILA} from "./TroupeMinuteur";

const CASES: [string, Tenue4, Perso4Props["expr"]][] = [["neutre", HUGO, "neutre"], ["triste", HUGO, "triste"], ["inquiet", HUGO, "peur"], ["sourire", HUGO, "sourire"], ["Lila rit", LILA, "rire"], ["Lila neutre", LILA, "neutre"]];
const P1: React.FC<{tn: Tenue4; expr: Perso4Props["expr"]; i: number}> = ({tn, expr, i}) => {const pret = usePret4(); return pret ? <Perso4 ouverts pos={[0, 0, 0]} lacet={0} t={1.3} ampl={0} {...tn} expr={expr} nom={`y${i}`} /> : null;};
const Un: React.FC<{tn: Tenue4; expr: Perso4Props["expr"]; i: number}> = ({tn, expr, i}) => {
	const T = tn.taille ?? 1, H = 4.55 * T;
	return <ThreeCanvas width={640} height={640} dpr={1}>
		<color attach="background" args={["#2a2c33"]} />
		<hemisphereLight args={["#fff6f0", "#d8c8c0", 1.5]} /><directionalLight position={[6, 12, 20]} intensity={0.9} />
		<Cam4 v={{de: V(0, H, 40), vers: V(0, H, 0), fov: 2.7 * T}} k={0} t={0} />
		<P1 tn={tn} expr={expr} i={i} />
	</ThreeCanvas>;
};
export const FicheYeuxMN: React.FC = () => <AbsoluteFill style={{display: "flex", flexDirection: "row", flexWrap: "wrap", background: "#000"}}>
	{CASES.map(([nom, tn, expr], i) => <div key={nom} style={{position: "relative", width: 640, height: 640}}><Un tn={tn} expr={expr} i={i} />
		<div style={{position: "absolute", top: 10, left: 16, color: "#fff", fontSize: 44, fontFamily: "Outfit", fontWeight: 900}}>{nom}</div></div>)}
</AbsoluteFill>;
