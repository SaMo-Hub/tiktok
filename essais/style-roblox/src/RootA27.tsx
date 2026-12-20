// Entrée de rendu réduite pour « La flamme blanche » partie 6 (a27) : seulement ses compositions, pour ne pas dépendre des épisodes en cours d'écriture
// dans d'autres sessions. Rendu : remotion render src/index-a27.ts FlammeP6 …
import React from "react";
import {Composition, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {DUREE_P6, N_RELECTURE_P6, FlammeP6, RelectureFlammeP6, FicheVisageOmbreP6, FICHE_VISAGE_P6} from "./t4/FlammeP6";
import {CartonFin, DUREE_CARTON_FIN} from "./t4/CartonFin";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
export const RootA27: React.FC = () => (
  <>
    <Composition id="FlammeP6" component={FlammeP6} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_P6 * 30)} />
    <Composition id="RelectureFlammeP6" component={RelectureFlammeP6} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_P6} defaultProps={{}} />
    <Composition id="FicheVisageOmbreP6" component={FicheVisageOmbreP6} width={720} height={1280} fps={30} durationInFrames={FICHE_VISAGE_P6.length + 1} />
    <Composition id="CartonFin" component={CartonFin} width={1080} height={1920} fps={30} durationInFrames={DUREE_CARTON_FIN} defaultProps={{fond: "ep/a27-flamme-blanche-p6/fin-fond.jpg", partie: null, titre: "SAISON 2 : LA DEUXIÈME OMBRE", suite: "FIN DE LA SAISON 1"}} />
  </>
);
