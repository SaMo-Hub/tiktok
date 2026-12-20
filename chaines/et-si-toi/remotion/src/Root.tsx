import React from "react";
import { Composition, Still } from "remotion";
import { DUREE as DUREE_MENSONGES, Episode as DetecteurMensonges } from "./episodes/detecteur-de-mensonges/Episode";
import { DUREE as DUREE_DORMIR, Episode as PlusJamaisDormir } from "./episodes/plus-jamais-dormir/Episode";
import { DUREE as DUREE_INVISIBLE, Episode as InvisibleQuandTuVeux } from "./episodes/invisible-quand-tu-veux/Episode";
import { DUREE as DUREE_UN_PAS, Episode as UnPasUnEuro } from "./episodes/un-pas-un-euro/Episode";
import { DUREE as DUREE_REFLEXES, Episode as Reflexes10 } from "./episodes/reflexes-10-fois-plus-rapides/Episode";
import { DUREE as DUREE_MATERNELLE, Episode as ReveilEnMaternelle } from "./episodes/reveil-en-maternelle/Episode";
import { DUREE as DUREE_OR, Episode as ToutEnOr } from "./episodes/tout-en-or/Episode";
import { DUREE as DUREE_COMPTEUR, Episode as CompteurDeVie } from "./episodes/compteur-de-vie/Episode";
import { DUREE as DUREE_CLONE, Episode as CloneEnUnClaquement } from "./episodes/clone-en-un-claquement/Episode";
import { DUREE as DUREE_DOULEUR, Episode as PlusJamaisLaDouleur } from "./episodes/plus-jamais-la-douleur/Episode";
import { DUREE as DUREE_FIGER, Episode as FigerLeTemps } from "./episodes/figer-le-temps/Episode";
import { DUREE as DUREE_ECHANGE, Episode as EchangerTonCorps } from "./episodes/echanger-ton-corps/Episode";
import { DUREE as DUREE_RETARD, Episode as MinuteDeRetard } from "./episodes/minute-de-retard/Episode";
import { DUREE as DUREE_BATTERIE, Episode as BatterieTonEnergie } from "./episodes/batterie-ton-energie/Episode";
import { DUREE as DUREE_VU, Episode as MessageEnVu } from "./episodes/message-en-vu/Episode";
import { DUREE as DUREE_PENSEES, Episode as PenseesEnSousTitres } from "./episodes/pensees-en-sous-titres/Episode";
import { DUREE as DUREE_ENCORE, Episode as EncoreCinqMinutes } from "./episodes/encore-cinq-minutes/Episode";
import { DUREE as DUREE_NEZ, Episode as NezQuiPousse } from "./episodes/nez-qui-pousse/Episode";
import { DUREE as DUREE_GROS_MOT, Episode as GrosMotUnEuro } from "./episodes/gros-mot-un-euro/Episode";
import { DUREE as DUREE_SCROLL, Episode as ScrollerVieillir } from "./episodes/scroller-vieillir/Episode";
import { DUREE as DUREE_BOUFFE, Episode as BouffeUnDeCesQuatre } from "./episodes/bouffe-un-de-ces-quatre/Episode";
import { DUREE as DUREE_ECRAN, Episode as EcranEnDirect } from "./episodes/ecran-en-direct/Episode";
import { DUREE as DUREE_LUNDI, Episode as JeCommenceLundi } from "./episodes/je-commence-lundi/Episode";
import { DUREE as DUREE_NOTIF, Episode as NotificationIgnoree } from "./episodes/notification-ignoree/Episode";
import { DUREE as DUREE_EXCUSE, Episode as ExcuseDevientVraie } from "./episodes/excuse-devient-vraie/Episode";
import { DUREE as DUREE_LOYER, Episode as LoyerEnSommeil } from "./episodes/loyer-en-sommeil/Episode";
import { DUREE as DUREE_ANIMAUX, Episode as ParlerAuxAnimaux } from "./episodes/parler-aux-animaux/Episode";
import { DUREE as DUREE_DOUBLER, Episode as DoublerDeTaille } from "./episodes/doubler-de-taille/Episode";
import { DUREE as DUREE_COPIER, Episode as CopierUnTalent } from "./episodes/copier-un-talent/Episode";
import { DUREE as DUREE_QI, Episode as QI500 } from "./episodes/500-de-qi/Episode";
import { DUREE as DUREE_EXN, Episode as ExNotification } from "./episodes/ex-notification/Episode";
import { DUREE as DUREE_FRIGO, Episode as FrigoPourRien } from "./episodes/frigo-pour-rien/Episode";
import { DUREE as DUREE_SOURDINE, Episode as Sourdine } from "./episodes/sourdine/Episode";
import { DUREE as DUREE_DERNIERE_FOIS, Episode as DerniereFois } from "./episodes/derniere-fois/Episode";
import { DUREE as DUREE_VOCAL, Episode as VocalSansVoix } from "./episodes/vocal-sans-voix/Episode";
import { DUREE as DUREE_SOUHAITS, Episode as ATesSouhaits } from "./episodes/a-tes-souhaits/Episode";
import { DUREE as DUREE_HONTE, Episode as PireHonte } from "./episodes/pire-honte/Episode";
import { DUREE, Episode as Revenir10 } from "./episodes/revenir-10-secondes/Episode";
import { EssaiExpressions, EssaiGrosPlan, EssaiPlanLarge } from "./essais/Essais";
import { Logo, LOGO } from "./marque/Logo";
import { FPS, H, W } from "./theme";

export const Root: React.FC = () => (
  <>
    <Composition id="revenir-10-secondes" component={Revenir10} durationInFrames={DUREE} fps={FPS} width={W} height={H} />
    <Composition id="detecteur-de-mensonges" component={DetecteurMensonges} durationInFrames={DUREE_MENSONGES} fps={FPS} width={W} height={H} />
    <Composition id="un-pas-un-euro" component={UnPasUnEuro} durationInFrames={DUREE_UN_PAS} fps={FPS} width={W} height={H} />
    <Composition id="plus-jamais-dormir" component={PlusJamaisDormir} durationInFrames={DUREE_DORMIR} fps={FPS} width={W} height={H} />
    <Composition id="invisible-quand-tu-veux" component={InvisibleQuandTuVeux} durationInFrames={DUREE_INVISIBLE} fps={FPS} width={W} height={H} />
    <Composition id="reflexes-10-fois-plus-rapides" component={Reflexes10} durationInFrames={DUREE_REFLEXES} fps={FPS} width={W} height={H} />
    <Composition id="reveil-en-maternelle" component={ReveilEnMaternelle} durationInFrames={DUREE_MATERNELLE} fps={FPS} width={W} height={H} />
    <Composition id="tout-en-or" component={ToutEnOr} durationInFrames={DUREE_OR} fps={FPS} width={W} height={H} />
    <Composition id="compteur-de-vie" component={CompteurDeVie} durationInFrames={DUREE_COMPTEUR} fps={FPS} width={W} height={H} />
    <Composition id="clone-en-un-claquement" component={CloneEnUnClaquement} durationInFrames={DUREE_CLONE} fps={FPS} width={W} height={H} />
    <Composition id="plus-jamais-la-douleur" component={PlusJamaisLaDouleur} durationInFrames={DUREE_DOULEUR} fps={FPS} width={W} height={H} />
    <Composition id="figer-le-temps" component={FigerLeTemps} durationInFrames={DUREE_FIGER} fps={FPS} width={W} height={H} />
    <Composition id="echanger-ton-corps" component={EchangerTonCorps} durationInFrames={DUREE_ECHANGE} fps={FPS} width={W} height={H} />
    <Composition id="minute-de-retard" component={MinuteDeRetard} durationInFrames={DUREE_RETARD} fps={FPS} width={W} height={H} />
    <Composition id="batterie-ton-energie" component={BatterieTonEnergie} durationInFrames={DUREE_BATTERIE} fps={FPS} width={W} height={H} />
    <Composition id="message-en-vu" component={MessageEnVu} durationInFrames={DUREE_VU} fps={FPS} width={W} height={H} />
    <Composition id="pensees-en-sous-titres" component={PenseesEnSousTitres} durationInFrames={DUREE_PENSEES} fps={FPS} width={W} height={H} />
    <Composition id="encore-cinq-minutes" component={EncoreCinqMinutes} durationInFrames={DUREE_ENCORE} fps={FPS} width={W} height={H} />
    <Composition id="nez-qui-pousse" component={NezQuiPousse} durationInFrames={DUREE_NEZ} fps={FPS} width={W} height={H} />
    <Composition id="gros-mot-un-euro" component={GrosMotUnEuro} durationInFrames={DUREE_GROS_MOT} fps={FPS} width={W} height={H} />
    <Composition id="scroller-vieillir" component={ScrollerVieillir} durationInFrames={DUREE_SCROLL} fps={FPS} width={W} height={H} />
    <Composition id="bouffe-un-de-ces-quatre" component={BouffeUnDeCesQuatre} durationInFrames={DUREE_BOUFFE} fps={FPS} width={W} height={H} />
    <Composition id="ecran-en-direct" component={EcranEnDirect} durationInFrames={DUREE_ECRAN} fps={FPS} width={W} height={H} />
    <Composition id="je-commence-lundi" component={JeCommenceLundi} durationInFrames={DUREE_LUNDI} fps={FPS} width={W} height={H} />
    <Composition id="notification-ignoree" component={NotificationIgnoree} durationInFrames={DUREE_NOTIF} fps={FPS} width={W} height={H} />
    <Composition id="excuse-devient-vraie" component={ExcuseDevientVraie} durationInFrames={DUREE_EXCUSE} fps={FPS} width={W} height={H} />
    <Composition id="loyer-en-sommeil" component={LoyerEnSommeil} durationInFrames={DUREE_LOYER} fps={FPS} width={W} height={H} />
    <Composition id="parler-aux-animaux" component={ParlerAuxAnimaux} durationInFrames={DUREE_ANIMAUX} fps={FPS} width={W} height={H} />
    <Composition id="doubler-de-taille" component={DoublerDeTaille} durationInFrames={DUREE_DOUBLER} fps={FPS} width={W} height={H} />
    <Composition id="copier-un-talent" component={CopierUnTalent} durationInFrames={DUREE_COPIER} fps={FPS} width={W} height={H} />
    <Composition id="500-de-qi" component={QI500} durationInFrames={DUREE_QI} fps={FPS} width={W} height={H} />
    <Composition id="ex-notification" component={ExNotification} durationInFrames={DUREE_EXN} fps={FPS} width={W} height={H} />
    <Composition id="frigo-pour-rien" component={FrigoPourRien} durationInFrames={DUREE_FRIGO} fps={FPS} width={W} height={H} />
    <Composition id="sourdine" component={Sourdine} durationInFrames={DUREE_SOURDINE} fps={FPS} width={W} height={H} />
    <Composition id="derniere-fois" component={DerniereFois} durationInFrames={DUREE_DERNIERE_FOIS} fps={FPS} width={W} height={H} />
    <Composition id="vocal-sans-voix" component={VocalSansVoix} durationInFrames={DUREE_VOCAL} fps={FPS} width={W} height={H} />
    <Composition id="a-tes-souhaits" component={ATesSouhaits} durationInFrames={DUREE_SOUHAITS} fps={FPS} width={W} height={H} />
    <Composition id="pire-honte" component={PireHonte} durationInFrames={DUREE_HONTE} fps={FPS} width={W} height={H} />
    <Still id="Logo" component={Logo} width={LOGO} height={LOGO} />
    <Still id="EssaiPlanLarge" component={EssaiPlanLarge} width={W} height={H} />
    <Still id="EssaiGrosPlan" component={EssaiGrosPlan} width={W} height={H} />
    <Still id="EssaiExpressions" component={EssaiExpressions} width={W} height={H} />
  </>
);
