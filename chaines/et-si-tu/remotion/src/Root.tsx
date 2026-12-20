import React from "react";
import {Composition} from "remotion";
import {Fiche} from "./Fiche";
import {AuditTailles} from "./film/Audit";
import {CHAPITRE7} from "./film/Chapitre7";
import {CHAPITRE6} from "./film/Chapitre6";
import {CHAPITRE2} from "./film/Chapitre2";
import {apercuDe as apercuDe2, imagesDe as imagesDe2, mouvementDe as mouvementDe2} from "./film/Apercu";
import {CHAPITRE3} from "./film/Chapitre3";
import {apercuDe as apercuDe3, imagesDe as imagesDe3, mouvementDe as mouvementDe3} from "./film/Apercu";
import {CHAPITRE4} from "./film/Chapitre4";
import {apercuDe as apercuDe4, imagesDe as imagesDe4, mouvementDe as mouvementDe4} from "./film/Apercu";
import {CHAPITRE5} from "./film/Chapitre5";
import {apercuDe as apercuDe5, imagesDe as imagesDe5, mouvementDe as mouvementDe5} from "./film/Apercu";
import {Apercu2, DUREE2, Film2, PLANS2} from "./film/Film2";
import {EchelleMaison, EssaiMaison, PLANS_ECHELLE_MAISON, PLANS_MAISON} from "./film/lieux/Maison";
import {EchelleCollege, EssaiCollege, PLANS_COLLEGE, PLANS_ECHELLE} from "./film/lieux/College";
import {EssaiAilleurs, PLANS_AILLEURS} from "./film/lieux/Ailleurs";
import {DUREE_UNIVERS, PLANS as PLANS_UNIVERS, Univers, UniversAnime} from "./film/Univers";
import {ApercuFilm, DUREE, Film, PLANS as PLANS_FILM} from "./film/Film";
import {FicheTroupe, FicheCorps, FichePins, FicheExpressions, FicheFormes, FicheHeros, FicheYeux, FicheYeux7, FicheYeuxRef} from "./FicheHeros";
import {Hybride} from "./Hybride";
import {Essais} from "./Essais";
import {Essais2D} from "./plat/Essais2D";
import {Apercu2D, Minute2D} from "./plat/Minute2D";
import {DUREE_MINUTE, PLANS} from "./Minute";
import {Apercu3D, Minute3D} from "./Minute3D";
import {EtalonToi, Inspection, Modeles} from "./Etalon";
import {ApercuEtalon, DUREE_ETALON, EtalonVideo, N_ETALON} from "./EtalonVideo";

import {CHAPITRE8} from "./film/Chapitre8";
import {apercuDe as apercuDe8, imagesDe as imagesDe8, mouvementDe as mouvementDe8} from "./film/Apercu";

import {CHAPITRE9} from "./film/Chapitre9";
import {apercuDe as apercuDe9, imagesDe as imagesDe9, mouvementDe as mouvementDe9} from "./film/Apercu";

import {CHAPITRE10} from "./film/Chapitre10";
import {apercuDe as apercuDe10, imagesDe as imagesDe10, mouvementDe as mouvementDe10} from "./film/Apercu";

export const Root: React.FC = () => (
	<>
		<Composition id="Fiche" component={Fiche} width={1920} height={1080} fps={30} durationInFrames={2} />
		<Composition id="Essais" component={Essais} width={1920} height={1080} fps={30} durationInFrames={2} />
		<Composition id="Essais2D" component={Essais2D} width={1920} height={1080} fps={30} durationInFrames={3} />
		<Composition id="Minute2D" component={Minute2D} width={1920} height={1080} fps={30} durationInFrames={Math.round(DUREE_MINUTE * 30)} />
		<Composition id="Apercu2D" component={Apercu2D} width={1920} height={1080} fps={30} durationInFrames={PLANS.length} />
		<Composition id="Minute3D" component={Minute3D} width={1920} height={1080} fps={30} durationInFrames={Math.round(DUREE_MINUTE * 30)} />
		<Composition id="Apercu3D" component={Apercu3D} width={1920} height={1080} fps={30} durationInFrames={PLANS.length} />
		<Composition id="EtalonToi" component={EtalonToi} width={1920} height={1080} fps={30} durationInFrames={3} />
		<Composition id="Inspection" component={Inspection} width={1920} height={1080} fps={30} durationInFrames={12} />
		<Composition id="Modeles" component={Modeles} width={1920} height={1080} fps={30} durationInFrames={5} />
		<Composition id="EtalonVideo" component={EtalonVideo} width={1920} height={1080} fps={30} durationInFrames={DUREE_ETALON * 30} />
		<Composition id="ApercuEtalon" component={ApercuEtalon} width={1920} height={1080} fps={30} durationInFrames={N_ETALON} />
		<Composition id="Hybride" component={Hybride} width={1920} height={1080} fps={30} durationInFrames={2} />
		<Composition id="FicheHeros" component={FicheHeros} width={1920} height={1080} fps={30} durationInFrames={2} />
		<Composition id="FicheYeux" component={FicheYeux} width={1920} height={1080} fps={30} durationInFrames={1} />
		<Composition id="FicheFormes" component={FicheFormes} width={1920} height={1080} fps={30} durationInFrames={1} />
		<Composition id="FicheYeuxRef" component={FicheYeuxRef} width={1920} height={1080} fps={30} durationInFrames={1} />
		<Composition id="FicheYeux7" component={FicheYeux7} width={1920} height={1080} fps={30} durationInFrames={1} />
		<Composition id="FicheExpressions" component={FicheExpressions} width={1920} height={1080} fps={30} durationInFrames={1} />
		<Composition id="FichePins" component={FichePins} width={1920} height={1080} fps={30} durationInFrames={3} />
		<Composition id="FicheCorps" component={FicheCorps} width={1920} height={1080} fps={30} durationInFrames={3} />
		<Composition id="FicheTroupe" component={FicheTroupe} width={1920} height={1080} fps={30} durationInFrames={2} />
		<Composition id="Film" component={Film} width={1920} height={1080} fps={30} durationInFrames={Math.round(DUREE * 30)} />
		<Composition id="ApercuFilm" component={ApercuFilm} width={1920} height={1080} fps={30} durationInFrames={PLANS_FILM.length} />
		<Composition id="Univers" component={Univers} width={1920} height={1080} fps={30} durationInFrames={PLANS_UNIVERS.length} />
		<Composition id="EchelleCollege" component={EchelleCollege} width={1920} height={1080} fps={30} durationInFrames={PLANS_ECHELLE.length} />
		<Composition id="EssaiCollege" component={EssaiCollege} width={1920} height={1080} fps={30} durationInFrames={PLANS_COLLEGE.length} />
		<Composition id="UniversAnime" component={UniversAnime} width={1920} height={1080} fps={30} durationInFrames={DUREE_UNIVERS * 30} />
		<Composition id="Film2" component={Film2} width={1920} height={1080} fps={30} durationInFrames={Math.round(DUREE2 * 30)} />
		<Composition id="Apercu2" component={Apercu2} width={1920} height={1080} fps={30} durationInFrames={PLANS2.length} />
		<Composition id="EssaiAilleurs" component={EssaiAilleurs} width={1920} height={1080} fps={30} durationInFrames={PLANS_AILLEURS.length} />
		<Composition id="EchelleMaison" component={EchelleMaison} width={1920} height={1080} fps={30} durationInFrames={PLANS_ECHELLE_MAISON.length} />
		<Composition id="EssaiMaison" component={EssaiMaison} width={1920} height={1080} fps={30} durationInFrames={PLANS_MAISON.length} />
		<Composition id="ApercuCh2" component={apercuDe2(CHAPITRE2)} width={1920} height={1080} fps={30} durationInFrames={CHAPITRE2.length} />
		<Composition id="MouvCh2" component={mouvementDe2(CHAPITRE2)} width={1920} height={1080} fps={30} durationInFrames={imagesDe2(CHAPITRE2)} />
		<Composition id="ApercuCh3" component={apercuDe3(CHAPITRE3)} width={1920} height={1080} fps={30} durationInFrames={CHAPITRE3.length} />
		<Composition id="MouvCh3" component={mouvementDe3(CHAPITRE3)} width={1920} height={1080} fps={30} durationInFrames={imagesDe3(CHAPITRE3)} />
		<Composition id="ApercuCh4" component={apercuDe4(CHAPITRE4)} width={1920} height={1080} fps={30} durationInFrames={CHAPITRE4.length} />
		<Composition id="MouvCh4" component={mouvementDe4(CHAPITRE4)} width={1920} height={1080} fps={30} durationInFrames={imagesDe4(CHAPITRE4)} />
		<Composition id="ApercuCh5" component={apercuDe5(CHAPITRE5)} width={1920} height={1080} fps={30} durationInFrames={CHAPITRE5.length} />
		<Composition id="MouvCh5" component={mouvementDe5(CHAPITRE5)} width={1920} height={1080} fps={30} durationInFrames={imagesDe5(CHAPITRE5)} />
		<Composition id="ApercuCh8" component={apercuDe8(CHAPITRE8)} width={1920} height={1080} fps={30} durationInFrames={CHAPITRE8.length} />
		<Composition id="MouvCh8" component={mouvementDe8(CHAPITRE8)} width={1920} height={1080} fps={30} durationInFrames={imagesDe8(CHAPITRE8)} />
		<Composition id="ApercuCh9" component={apercuDe9(CHAPITRE9)} width={1920} height={1080} fps={30} durationInFrames={CHAPITRE9.length} />
		<Composition id="MouvCh9" component={mouvementDe9(CHAPITRE9)} width={1920} height={1080} fps={30} durationInFrames={imagesDe9(CHAPITRE9)} />
		<Composition id="ApercuCh10" component={apercuDe10(CHAPITRE10)} width={1920} height={1080} fps={30} durationInFrames={CHAPITRE10.length} />
		<Composition id="MouvCh10" component={mouvementDe10(CHAPITRE10)} width={1920} height={1080} fps={30} durationInFrames={imagesDe10(CHAPITRE10)} />
		<Composition id="ApercuCh6" component={apercuDe5(CHAPITRE6)} width={1920} height={1080} fps={30} durationInFrames={CHAPITRE6.length} />
		<Composition id="MouvCh6" component={mouvementDe5(CHAPITRE6)} width={1920} height={1080} fps={30} durationInFrames={imagesDe5(CHAPITRE6)} />
		<Composition id="ApercuCh7" component={apercuDe5(CHAPITRE7)} width={1920} height={1080} fps={30} durationInFrames={CHAPITRE7.length} />
		<Composition id="MouvCh7" component={mouvementDe5(CHAPITRE7)} width={1920} height={1080} fps={30} durationInFrames={imagesDe5(CHAPITRE7)} />
		<Composition id="AuditTailles" component={AuditTailles} width={1920} height={1080} fps={30} durationInFrames={1} />
	</>
);
