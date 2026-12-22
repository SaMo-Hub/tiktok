import React from "react";
import {AbsoluteFill, Composition, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {SousTitresAC} from "./t4/SousTitresAC";
import mots from "../episodes/a30-nuit-des-cendres/mots.json";
import lignes from "../episodes/a30-nuit-des-cendres/lignes.json";

loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
const TestSousTitresAC: React.FC = () => (
	<AbsoluteFill style={{background: "linear-gradient(#3a4a66, #1c2233)"}}>
		<SousTitresAC mots={(mots as any).mots} lignes={lignes as any} motsCles={["Bête", "deuxième vie", "seize ans", "écaille"]} />
	</AbsoluteFill>
);
export const RootSTAC: React.FC = () => <Composition id="TestSousTitresAC" component={TestSousTitresAC} durationInFrames={2425} fps={30} width={1080} height={1920} />;
