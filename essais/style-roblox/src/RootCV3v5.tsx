// Entrée de rendu réduite pour « Le cadeau vide » partie 3 v5 (a36) : seulement ses compositions (un fichier cassé dans une autre session casse src/index.ts).
import React from "react";
import {Composition, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {DUREE_TOTALE_CV3, N_RELECTURE_CV3, CadeauVideP3, RelectureCV3} from "./t4/CadeauVideP3";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
export const RootCV3v5: React.FC = () => (
  <>
    <Composition id="CadeauVideP3" component={CadeauVideP3} width={1080} height={1920} fps={30} durationInFrames={DUREE_TOTALE_CV3} />
    <Composition id="RelectureCV3" component={RelectureCV3} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_CV3} defaultProps={{}} />
  </>
);
