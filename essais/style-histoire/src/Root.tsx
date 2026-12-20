import React from "react";
import {Composition} from "remotion";
import "./style";


import {Comparaison} from "./Comparaison";
import {Base} from "./Base";

export const Root: React.FC = () => (
	<>


		<Composition id="Comparaison" component={Comparaison} durationInFrames={1} fps={30} width={1920} height={1080} />
		<Composition id="Base" component={Base} durationInFrames={1} fps={30} width={1920} height={1920} />
	</>
);
