// Entrée de la version « contour » (style Anime Cube) de « La fille qui arrête la pluie ». L'ancienne reste src/index-v16.tsx.
// Brouillon : remotion render src/index-v16-ac.tsx FillePluieAC30 out/t4/fille-pluie-ac/brouillon.mp4
// Final : outils/rendu60_flou.sh src/index-v16-ac.tsx FillePluieAC out/…mp4 '{"sansSousTitres":true,"muet":true}'
import "./t4/AllumerAC";
import React from "react";
import {Composition, registerRoot} from "remotion";
import {DUREE_AC, FillePluieAC, ImagesFPAC, SousTitresFPAC} from "./t4/FillePluieAC";
import {ExprFPAC, PersoFPAC} from "./t4/FicheFillePluieAC";

const N30 = Math.round(DUREE_AC * 30);
const RootV16AC: React.FC = () => (<>
	<Composition id="FillePluieAC" component={FillePluieAC} width={1080} height={1920} fps={120} durationInFrames={Math.round(DUREE_AC * 60) * 2} />
	<Composition id="FillePluieAC30" component={FillePluieAC} width={1080} height={1920} fps={30} durationInFrames={N30} />
	<Composition id="SousTitresFPAC" component={SousTitresFPAC} width={1080} height={1920} fps={60} durationInFrames={Math.round(DUREE_AC * 60)} />
	<Composition id="ImagesFPAC" component={ImagesFPAC} width={1080} height={1920} fps={30} durationInFrames={200} defaultProps={{}} />
	<Composition id="PersoFPAC" component={PersoFPAC} width={540} height={720} fps={30} durationInFrames={1} defaultProps={{}} />
	<Composition id="ExprFPAC" component={ExprFPAC} width={540} height={540} fps={30} durationInFrames={1} defaultProps={{}} />
</>);
registerRoot(RootV16AC);
