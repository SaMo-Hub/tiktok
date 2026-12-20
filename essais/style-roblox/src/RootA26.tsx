// Entrée de rendu réduite pour « La finale » (a26) : seulement ses compositions, pour ne pas dépendre des épisodes en cours d'écriture
// dans d'autres sessions (un fichier cassé ailleurs casse le bundle de src/index.ts). Rendu : remotion render src/index-a26.ts Finale …
import React from "react";
import {Composition, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {DUREE_FINALE, N_RELECTURE_FINALE, Finale, RelectureFinale} from "./t4/Finale";
import {CartonFin, DUREE_CARTON_FIN} from "./t4/CartonFin";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
export const RootA26: React.FC = () => (
  <>
    <Composition id="Finale" component={Finale} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_FINALE * 30)} />
    <Composition id="RelectureFinale" component={RelectureFinale} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_FINALE} defaultProps={{}} />
    <Composition id="CartonFin" component={CartonFin} width={1080} height={1920} fps={30} durationInFrames={DUREE_CARTON_FIN} defaultProps={{fond: "ep/a22-flamme-blanche/fin-fond.jpg", partie: 2, titre: "LE PRIX DE L'OMBRE"}} />
  </>
);
