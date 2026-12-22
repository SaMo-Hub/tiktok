import React from "react";
import {Composition} from "remotion";
import {Essai, FPS, DUREE} from "./Essai";
import {Episode, FPS_EP, DUREE_EP} from "./Episode";
import {Etalon, FPS_ET, IMAGES_ET} from "./Etalon";
import {EpisodeRoblox, ProprietesEpisode} from "./EpisodeRoblox";
import {PrenomThree, FPS_P3, DUREE_P3} from "./PrenomThree";
import {ShanksEtalon} from "./ShanksEtalon";
import {FicheT3} from "./t3/FicheT3";
import {ApercuC1, CouleurP1, DUREE_C1, N_APERCUS} from "./t3/CouleurP1";
import {ApercuC2, CouleurP2, DUREE_C2, N_APERCUS_C2} from "./t3/CouleurP2";
import {ApercuK1, CauchemarP1, DUREE_K1, N_APERCUS_K1} from "./t3/CauchemarP1";
import {ApercuK2, CauchemarP2, DUREE_K2, N_APERCUS_K2} from "./t3/CauchemarP2";
import {ApercuO1, OmbreP1, DUREE_O1, N_APERCUS_O1} from "./t3/OmbreP1";
import {ApercuO2, OmbreP2, DUREE_O2, N_APERCUS_O2} from "./t3/OmbreP2";
import {MensongeApercu, N_VUES_MENSONGE} from "./t3/MensongeApercu";
import {DUREE_MENSONGE, Mensonge, N_RELECTURE_MENSONGE, RelectureMensonge} from "./t3/Mensonge";
import {DUREE_KEN, Ken, N_RELECTURE_KEN, RelectureKen} from "./t3/Ken";
import {Aura, DUREE_AURA, N_RELECTURE_AURA, RelectureAura} from "./t3/Aura";
import {Fiche4, N_FICHE4} from "./t4/Fiche4";
import {TestYeux} from "./t4/TestYeux";
import {TestCorps} from "./t4/TestCorps";
import {TestTete} from "./t4/TestTete";
import {DUREE_EXPR_VIDEO, ExpressionsVideo, N_EXPR, TestExpressions, TestExpressionsPlat, TestYeuxFermes} from "./t4/TestExpressions";
import {N_TEST_RIG, N_TEST_RIG_GROS, TestRig, TestRigGros} from "./t4/TestRig";
import {FicheTroupe, N_FICHE_TROUPE} from "./t4/FicheTroupe";
import {FicheMiniaFlamme} from "./t4/FicheMiniaFlamme";
import {FicheVille, N_FICHE_VILLE} from "./t4/FicheVille";
import {FicheDeuxiemeVie, N_FICHE_DV} from "./t4/FicheDeuxiemeVie";
import {N_TEST_DV, TestDeuxiemeVie} from "./t4/TestDeuxiemeVie";
import {N_TEST_DV2, TestDV2} from "./t4/TestDV2";
import {N_TEST_FXDV, TestFXDV, TestFXDVAnim} from "./t4/TestFXDV";
import {N_TEST_MUR, TestMurEau} from "./t4/TestMurEau";
import {FicheHiver, N_FICHE_HIVER, N_TEST_MONT, TestMontagne} from "./t4/TestMontagne";
import {FicheLutins, N_FICHE_LUTINS} from "./t4/FicheLutins";
import {N_TEST_LUTINS, TestLutins} from "./t4/TestLutins";
import {N_TEST_BOULE, TestBoule} from "./t4/TestBoule";
import {FicheBouleV3, N_FICHE_BOULE_V3} from "./t4/FicheBouleV3";
import {BouleP1, DUREE_BOULE, N_RELECTURE_BOULE, RelectureBoule} from "./t4/BouleP1";
import {FicheCadeauVide, N_FICHE_CV} from "./t4/FicheCadeauVide";
import {N_TEST_CV, TestCadeauVide} from "./t4/TestCadeauVide";
import {DUREE_MUREAU, MurEau, N_RELECTURE_MUREAU, RelectureMurEau} from "./t4/MurEau";
import {DUREE_MUREAU_P2, MurEauP2, N_RELECTURE_MUREAU_P2, RelectureMurEauP2} from "./t4/MurEauP2";
import {FicheGouttes} from "./t4/FicheGouttes";
import {FicheObjetsCorde, N_FICHE_OBJETS_CORDE} from "./t4/FicheObjetsCorde";
import {DUREE_MUREAU_P3, MurEauP3, N_RELECTURE_MUREAU_P3, RelectureMurEauP3} from "./t4/MurEauP3";
import {DUREE_LUTINS, Lutins, N_RELECTURE_LUTINS, RelectureLutins} from "./t4/Lutins";
import {DUREE_LUTINS_P2, LutinsP2, N_RELECTURE_LUTINS_P2, RelectureLutinsP2} from "./t4/LutinsP2";
import {DUREE_MONTAGNE, Montagne, N_RELECTURE_MONTAGNE, RelectureMontagne} from "./t4/Montagne";
import {DUREE_MONTAGNE_P2, MontagneP2, N_RELECTURE_MONTAGNE_P2, RelectureMontagneP2} from "./t4/MontagneP2";
import {FicheNina, FichePapiMaire, N_FICHE_NINA, N_FICHE_PM} from "./t4/FicheNina";
import {TestRetouches, N_TEST_RETOUCHES} from "./t4/TestRetouches";
import {TestCoupes, N_TEST_COUPES} from "./t4/TestCoupes";
import {N_TEST_MEMBRES, TestMembres} from "./t4/TestMembres";
import {N_TEST_LUMIERE, TestLumiere} from "./t4/TestLumiere";
import {N_TEST_DECORS, TestDecors} from "./t4/TestDecors";
import {N_IMAGES_FX, TestFX} from "./t4/TestFX";
import {ExportLieu4} from "./t4/ExportLieu4";
import {DUREE_LANTERNE, Lanterne, N_RELECTURE_LANTERNE, RelectureLanterne} from "./t4/Lanterne";
import {CartonFin, DUREE_CARTON_FIN} from "./t4/CartonFin";
import {DUREE_FLAMME, FlammeBlanche, N_RELECTURE_FLAMME, RelectureFlamme} from "./t4/FlammeBlanche";
import {DUREE_PRIX, N_RELECTURE_PRIX, PrixOmbre, RelecturePrixOmbre} from "./t4/PrixOmbre";
import {DUREE_TOURNOI, N_RELECTURE_TOURNOI, Tournoi, RelectureTournoi} from "./t4/Tournoi";
import {DUREE_FOUDRE, N_RELECTURE_FOUDRE, Foudre, RelectureFoudre} from "./t4/Foudre";
import {DUREE_FINALE, N_RELECTURE_FINALE, Finale, RelectureFinale} from "./t4/Finale";
import {DUREE_DV1, N_RELECTURE_DV1, DeuxiemeVieP1, RelectureDV1} from "./t4/DeuxiemeVieP1";
import {DUREE_TOTALE_DV2, N_RELECTURE_DV2, DeuxiemeVieP2, RelectureDV2} from "./t4/DeuxiemeVieP2";
import {DUREE_TOTALE_CV1, N_RELECTURE_CV1, CadeauVideP1, RelectureCV1} from "./t4/CadeauVideP1";
import {DUREE_TOTALE_CV2, N_RELECTURE_CV2, CadeauVideP2, RelectureCV2} from "./t4/CadeauVideP2";
import {DUREE_TOTALE_CV3, N_RELECTURE_CV3, CadeauVideP3, RelectureCV3} from "./t4/CadeauVideP3";
import {H_ANIM, N_IMAGES_ANIM, TestAnim, W_ANIM} from "./t4/TestAnim";
import {N_TEST_EPEE, TestEpee} from "./t4/TestEpee";

export const Root: React.FC = () => (
  <>
    <Composition id="Essai" component={Essai} width={1080} height={1920} fps={FPS} durationInFrames={Math.round(DUREE * FPS)} />
    <Composition id="Episode" component={Episode} width={1080} height={1920} fps={FPS_EP} durationInFrames={Math.round(DUREE_EP * FPS_EP)} />
    <Composition id="Etalon" component={Etalon} width={1080} height={1920} fps={FPS_ET} durationInFrames={IMAGES_ET} />
    <Composition id="EpisodeRoblox" component={EpisodeRoblox} width={1080} height={1920} fps={30} durationInFrames={300}
      defaultProps={{slug: "01-gta6", duree: 10, images: 300, mots: [], jaunes: []} as ProprietesEpisode}
      calculateMetadata={({props}) => ({durationInFrames: Math.ceil(props.duree * 30)})} />
    <Composition id="PrenomThree" component={PrenomThree} width={1080} height={1920} fps={FPS_P3} durationInFrames={DUREE_P3 * FPS_P3} />
    <Composition id="FicheT3" component={FicheT3} width={1080} height={1920} fps={30} durationInFrames={7} />
    <Composition id="CouleurP1" component={CouleurP1} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_C1 * 30)} />
    <Composition id="ApercuC1" component={ApercuC1} width={1080} height={1920} fps={30} durationInFrames={N_APERCUS} />
    <Composition id="CouleurP2" component={CouleurP2} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_C2 * 30)} />
    <Composition id="ApercuC2" component={ApercuC2} width={1080} height={1920} fps={30} durationInFrames={N_APERCUS_C2} />
    <Composition id="CauchemarP1" component={CauchemarP1} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_K1 * 30)} />
    <Composition id="ApercuK1" component={ApercuK1} width={1080} height={1920} fps={30} durationInFrames={N_APERCUS_K1} />
    <Composition id="CauchemarP2" component={CauchemarP2} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_K2 * 30)} />
    <Composition id="ApercuK2" component={ApercuK2} width={1080} height={1920} fps={30} durationInFrames={N_APERCUS_K2} />
    <Composition id="OmbreP1" component={OmbreP1} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_O1 * 30)} />
    <Composition id="OmbreP2" component={OmbreP2} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_O2 * 30)} />
    <Composition id="ApercuO2" component={ApercuO2} width={1080} height={1920} fps={30} durationInFrames={N_APERCUS_O2} />
    <Composition id="ApercuO1" component={ApercuO1} width={1080} height={1920} fps={30} durationInFrames={N_APERCUS_O1} />
    <Composition id="MensongeApercu" component={MensongeApercu} width={1080} height={1920} fps={30} durationInFrames={N_VUES_MENSONGE} />
    <Composition id="Mensonge" component={Mensonge} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_MENSONGE * 30)} />
    <Composition id="RelectureMensonge" component={RelectureMensonge} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_MENSONGE} />
    <Composition id="Ken" component={Ken} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_KEN * 30)} />
    <Composition id="RelectureKen" component={RelectureKen} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_KEN} />
    <Composition id="Aura" component={Aura} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_AURA * 30)} />
    <Composition id="RelectureAura" component={RelectureAura} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_AURA} />
    <Composition id="Lanterne" component={Lanterne} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_LANTERNE * 30)} />
    <Composition id="RelectureLanterne" component={RelectureLanterne} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_LANTERNE} />
    <Composition id="CartonFin" component={CartonFin} width={1080} height={1920} fps={30} durationInFrames={DUREE_CARTON_FIN} defaultProps={{fond: "ep/a22-flamme-blanche/fin-fond.jpg", partie: 2, titre: "LE PRIX DE L'OMBRE"}} />
    <Composition id="FlammeBlanche" component={FlammeBlanche} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_FLAMME * 30)} />
    <Composition id="PrixOmbre" component={PrixOmbre} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_PRIX * 30)} />
    <Composition id="RelecturePrixOmbre" component={RelecturePrixOmbre} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_PRIX} defaultProps={{}} />
    <Composition id="Tournoi" component={Tournoi} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_TOURNOI * 30)} />
    <Composition id="Foudre" component={Foudre} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_FOUDRE * 30)} />
    <Composition id="RelectureFoudre" component={RelectureFoudre} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_FOUDRE} defaultProps={{}} />
    <Composition id="Finale" component={Finale} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_FINALE * 30)} />
    <Composition id="RelectureFinale" component={RelectureFinale} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_FINALE} defaultProps={{}} />
    <Composition id="RelectureTournoi" component={RelectureTournoi} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_TOURNOI} defaultProps={{}} />
    <Composition id="DeuxiemeVieP1" component={DeuxiemeVieP1} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_DV1 * 30)} />
    <Composition id="RelectureDV1" component={RelectureDV1} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_DV1} defaultProps={{}} />
    <Composition id="DeuxiemeVieP2" component={DeuxiemeVieP2} width={1080} height={1920} fps={30} durationInFrames={DUREE_TOTALE_DV2} />
    <Composition id="RelectureDV2" component={RelectureDV2} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_DV2} defaultProps={{}} />
    <Composition id="CadeauVideP1" component={CadeauVideP1} width={1080} height={1920} fps={30} durationInFrames={DUREE_TOTALE_CV1} />
    <Composition id="RelectureCV1" component={RelectureCV1} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_CV1} defaultProps={{}} />
    <Composition id="CadeauVideP2" component={CadeauVideP2} width={1080} height={1920} fps={30} durationInFrames={DUREE_TOTALE_CV2} />
    <Composition id="RelectureCV2" component={RelectureCV2} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_CV2} defaultProps={{}} />
    <Composition id="CadeauVideP3" component={CadeauVideP3} width={1080} height={1920} fps={30} durationInFrames={DUREE_TOTALE_CV3} />
    <Composition id="RelectureCV3" component={RelectureCV3} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_CV3} defaultProps={{}} />
    <Composition id="RelectureFlamme" component={RelectureFlamme} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_FLAMME} defaultProps={{}} />
    <Composition id="TestYeux" component={TestYeux} width={1080} height={1920} fps={30} durationInFrames={8} />
    <Composition id="TestCorps" component={TestCorps} width={1080} height={1920} fps={30} durationInFrames={5} />
    <Composition id="TestAnim" component={TestAnim} width={W_ANIM} height={H_ANIM} fps={30} durationInFrames={N_IMAGES_ANIM} defaultProps={{}} />
    <Composition id="TestEpee" component={TestEpee} width={1080} height={1920} fps={30} durationInFrames={N_TEST_EPEE} defaultProps={{}} />
    <Composition id="TestFX" component={TestFX} width={1080} height={1920} fps={30} durationInFrames={N_IMAGES_FX} />
    <Composition id="TestDecors" component={TestDecors} width={1080} height={1920} fps={30} durationInFrames={N_TEST_DECORS} />
    <Composition id="ExportLieu4" component={ExportLieu4} width={540} height={960} fps={30} durationInFrames={1} />
    <Composition id="TestLumiere" component={TestLumiere} width={1080} height={1920} fps={30} durationInFrames={N_TEST_LUMIERE} />
    <Composition id="TestMembres" component={TestMembres} width={1620} height={1080} fps={30} durationInFrames={N_TEST_MEMBRES} />
    <Composition id="TestTete" component={TestTete} width={1080} height={1080} fps={30} durationInFrames={20} />
    <Composition id="TestExpressions" component={TestExpressions} width={1800} height={1800} fps={30} durationInFrames={N_EXPR} />
    <Composition id="TestExpressionsPlat" component={TestExpressionsPlat} width={3600} height={2000} fps={30} durationInFrames={9} />
    <Composition id="TestYeuxFermes" component={TestYeuxFermes} width={3920} height={1540} fps={30} durationInFrames={1} />
    <Composition id="ExpressionsVideo" component={ExpressionsVideo} width={1620} height={1080} fps={30} durationInFrames={DUREE_EXPR_VIDEO} />
    <Composition id="TestRig" component={TestRig} width={1920} height={1080} fps={30} durationInFrames={N_TEST_RIG} />
    <Composition id="TestRigGros" component={TestRigGros} width={1920} height={1080} fps={30} durationInFrames={N_TEST_RIG_GROS} />
    <Composition id="TestCoupes" component={TestCoupes} width={1080} height={1080} fps={30} durationInFrames={N_TEST_COUPES} />
    <Composition id="FicheMiniaFlamme" component={FicheMiniaFlamme} width={1920} height={1080} fps={30} durationInFrames={1} />
    <Composition id="FicheTroupe" component={FicheTroupe} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_TROUPE} />
    <Composition id="FicheVille" component={FicheVille} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_VILLE} />
    <Composition id="TestDeuxiemeVie" component={TestDeuxiemeVie} width={1080} height={1920} fps={30} durationInFrames={N_TEST_DV} />
    <Composition id="TestDV2" component={TestDV2} width={1080} height={1920} fps={30} durationInFrames={N_TEST_DV2} />
    <Composition id="TestFXDV" component={TestFXDV} width={1080} height={1920} fps={30} durationInFrames={N_TEST_FXDV} />
    <Composition id="TestFXDVAnim" component={TestFXDVAnim} width={1080} height={1920} fps={30} durationInFrames={135} defaultProps={{}} />
    <Composition id="FicheDeuxiemeVie" component={FicheDeuxiemeVie} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_DV} />
    <Composition id="FichePapiMaire" component={FichePapiMaire} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_PM} />
    <Composition id="FicheNina" component={FicheNina} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_NINA} />
    <Composition id="MurEau" component={MurEau} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_MUREAU * 30)} />
    <Composition id="RelectureMurEau" component={RelectureMurEau} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_MUREAU} defaultProps={{}} />
    <Composition id="Lutins" component={Lutins} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_LUTINS * 30)} />
    <Composition id="RelectureLutins" component={RelectureLutins} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_LUTINS} defaultProps={{}} />
    <Composition id="LutinsP2" component={LutinsP2} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_LUTINS_P2 * 30)} />
    <Composition id="RelectureLutinsP2" component={RelectureLutinsP2} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_LUTINS_P2} defaultProps={{}} />
    <Composition id="Montagne" component={Montagne} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_MONTAGNE * 30)} />
    <Composition id="RelectureMontagne" component={RelectureMontagne} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_MONTAGNE} defaultProps={{}} />
    <Composition id="MontagneP2" component={MontagneP2} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_MONTAGNE_P2 * 30)} />
    <Composition id="RelectureMontagneP2" component={RelectureMontagneP2} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_MONTAGNE_P2} defaultProps={{}} />
    <Composition id="TestMontagne" component={TestMontagne} width={1080} height={1920} fps={30} durationInFrames={N_TEST_MONT} />
    <Composition id="FicheHiver" component={FicheHiver} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_HIVER} />
    <Composition id="FicheLutins" component={FicheLutins} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_LUTINS} />
    <Composition id="TestLutins" component={TestLutins} width={1080} height={1920} fps={30} durationInFrames={N_TEST_LUTINS} />
    <Composition id="BouleP1" component={BouleP1} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_BOULE * 30)} />
    <Composition id="RelectureBoule" component={RelectureBoule} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_BOULE} defaultProps={{}} />
    <Composition id="TestBoule" component={TestBoule} width={1080} height={1920} fps={30} durationInFrames={N_TEST_BOULE} />
    <Composition id="FicheBouleV3" component={FicheBouleV3} width={1080} height={1920} fps={30} durationInFrames={N_FICHE_BOULE_V3} />
    <Composition id="FicheCadeauVide" component={FicheCadeauVide} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_CV} />
    <Composition id="TestCadeauVide" component={TestCadeauVide} width={1080} height={1920} fps={30} durationInFrames={N_TEST_CV} />
    <Composition id="MurEauP2" component={MurEauP2} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_MUREAU_P2 * 30)} />
    <Composition id="RelectureMurEauP2" component={RelectureMurEauP2} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_MUREAU_P2} defaultProps={{}} />
    <Composition id="FicheGouttes" component={FicheGouttes} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="FicheObjetsCorde" component={FicheObjetsCorde} width={1080} height={1080} fps={30} durationInFrames={N_FICHE_OBJETS_CORDE} />
    <Composition id="MurEauP3" component={MurEauP3} width={1080} height={1920} fps={30} durationInFrames={Math.round(DUREE_MUREAU_P3 * 30)} />
    <Composition id="RelectureMurEauP3" component={RelectureMurEauP3} width={1080} height={1920} fps={30} durationInFrames={N_RELECTURE_MUREAU_P3} defaultProps={{}} />
    <Composition id="TestMurEau" component={TestMurEau} width={1080} height={1920} fps={30} durationInFrames={N_TEST_MUR} />
    <Composition id="TestRetouches" component={TestRetouches} width={1080} height={1080} fps={30} durationInFrames={N_TEST_RETOUCHES} />
    <Composition id="Fiche4" component={Fiche4} width={1080} height={1920} fps={30} durationInFrames={N_FICHE4} />
    <Composition id="ShanksEtalon" component={ShanksEtalon} width={720} height={1280} fps={30} durationInFrames={1} />
  </>
);
