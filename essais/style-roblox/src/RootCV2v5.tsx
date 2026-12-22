// Entrée de rendu réduite pour « Le cadeau vide » partie 2 v5 (a35) : seulement ses compositions (un fichier cassé dans une autre session casse src/index.ts).
import React from "react";
import {Composition, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {DUREE_TOTALE_CV2, N_RELECTURE_CV2, CadeauVideP2, RelectureCV2} from "./t4/CadeauVideP2";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
export const RootCV2v5: React.FC = () => (
  <>
    <Composition id="CadeauVideP2" component={CadeauVideP2} width={1080} height={1920} fps={30} durationInFrames={DUREE_TOTALE_CV2} />
    <Composition id="RelectureCV2" component={RelectureCV2} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_CV2} defaultProps={{}} />
  </>
);
