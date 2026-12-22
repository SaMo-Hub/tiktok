// Entrée de rendu du film « La flamme blanche » (a53, 16:9, 1920×1080) : une composition par partie (copies *Film des compositions
// des courtes, qui ne sont pas touchées). Rendu : remotion render src/index-a53.ts FlammeBlancheFilm …
import React from "react";
import {Composition, staticFile} from "remotion";
import {loadFont} from "@remotion/fonts";
import {DUREE_FLAMME_FILM, FlammeBlancheFilm, N_RELECTURE_FLAMME_FILM, RelectureFlammeFilm} from "./t4/FlammeBlancheFilm";
loadFont({family: "Outfit", url: staticFile("Outfit-Black.ttf"), weight: "900"});
export const RootA53: React.FC = () => (
  <>
    <Composition id="FlammeBlancheFilm" component={FlammeBlancheFilm} width={1920} height={1080} fps={30} durationInFrames={Math.round(DUREE_FLAMME_FILM * 30)} />
    <Composition id="RelectureFlammeFilm" component={RelectureFlammeFilm} width={1920} height={1080} fps={30} durationInFrames={N_RELECTURE_FLAMME_FILM} defaultProps={{}} />
  </>
);
