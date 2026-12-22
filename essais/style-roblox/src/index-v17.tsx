// Entrée de rendu réduite de « Le minuteur » partie 1 (v17, 22/12/2026). N'édite pas src/index.ts.
// Fiches : ../../node_modules/.bin/remotion render src/index-v17.tsx FicheDecorsMN out/t4/minuteur/brut-decors --sequence --image-format=jpeg --concurrency=1
import React from "react";
import {Composition, registerRoot} from "remotion";
import {FicheDecorsMN, FicheGroupeMN, FicheMinuteurMN, FichePersosMN, N_DECORS_MN, N_GROUPE_MN, N_MINUTEUR_MN, N_PERSOS_MN, PhotoGrandPereMN, CorrPersosMN, CorrAgesMN, N_CORR_P} from "./t4/FicheMinuteur";
import {DUREE_MINUTEUR_P1, MinuteurP1, N_RELECTURE_P1, RelectureMinuteurP1} from "./t4/MinuteurP1";
import {FicheYeuxMN} from "./t4/FicheYeuxMN";
const RootV17: React.FC = () => (<>
	<Composition id="FichePersosMN" component={FichePersosMN} width={640} height={640} fps={30} durationInFrames={N_PERSOS_MN} />
	<Composition id="FicheGroupeMN" component={FicheGroupeMN} width={2400} height={700} fps={30} durationInFrames={N_GROUPE_MN} />
	<Composition id="FicheMinuteurMN" component={FicheMinuteurMN} width={1080} height={1920} fps={30} durationInFrames={N_MINUTEUR_MN} />
	<Composition id="FicheDecorsMN" component={FicheDecorsMN} width={1080} height={1920} fps={30} durationInFrames={N_DECORS_MN} />
	<Composition id="PhotoGrandPereMN" component={PhotoGrandPereMN} width={720} height={920} fps={30} durationInFrames={1} />
	<Composition id="CorrPersosMN" component={CorrPersosMN} width={640} height={640} fps={30} durationInFrames={N_CORR_P} />
	<Composition id="CorrAgesMN" component={CorrAgesMN} width={1920} height={1100} fps={30} durationInFrames={1} />
	<Composition id="FicheYeuxMN" component={FicheYeuxMN} width={1920} height={1280} fps={30} durationInFrames={1} />
	<Composition id="MinuteurP1" component={MinuteurP1} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_MINUTEUR_P1 * 30)} />
	<Composition id="RelectureMinuteurP1" component={RelectureMinuteurP1} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_P1} defaultProps={{}} />
</>);
registerRoot(RootV17);
