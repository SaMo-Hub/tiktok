// Compositions de la chaîne « À toi de choisir » : charte, maquettes, puis une composition par épisode.
import React from "react";
import {Composition} from "remotion";
import {Charte, CHARTE_TAILLE, MaquetteAccroche, MaquetteChiffre, MaquetteChoix, MaquetteCouverture, MaquetteTelephone} from "./compositions/Charte";
import {CharteZombie, CHARTE_ZOMBIE_TAILLE, ZMaquetteAccroche, ZMaquetteChiffre, ZMaquetteChoix, ZMaquetteCouverture, ZMaquettePorte} from "./compositions/CharteZombie";
import {DUREE_SAC_E01, SacE01, SacE01Couverture} from "./episodes/SacE01";
import {DUREE_SAC_E02, SacE02, SacE02Couverture} from "./episodes/SacE02";
import {DUREE_SAC_E03, SacE03, SacE03Couverture} from "./episodes/SacE03";
import {DUREE_SAC_E04, SacE04, SacE04Couverture} from "./episodes/SacE04";
import {DUREE_SAC_E05, SacE05, SacE05Couverture} from "./episodes/SacE05";
import {DUREE_ZR_E01, ZoneRougeE01, ZoneRougeE01Couverture} from "./episodes/ZoneRougeE01";
import {DUREE_ZR_E02, ZoneRougeE02, ZoneRougeE02Couverture} from "./episodes/ZoneRougeE02";
import {DUREE_ZR_E03, ZoneRougeE03, ZoneRougeE03Couverture} from "./episodes/ZoneRougeE03";
import {DUREE_ZR_E04, ZoneRougeE04, ZoneRougeE04Couverture} from "./episodes/ZoneRougeE04";
import {chargerPolices} from "./lib/fonts";

chargerPolices();

const V = {width: 1080, height: 1920, fps: 30};

export const Root: React.FC = () => (
  <>
    <Composition id="Charte" component={Charte} {...CHARTE_TAILLE} fps={30} durationInFrames={1} />
    <Composition id="MaquetteAccroche" component={MaquetteAccroche} {...V} durationInFrames={1} />
    <Composition id="MaquetteChiffre" component={MaquetteChiffre} {...V} durationInFrames={1} />
    <Composition id="MaquetteTelephone" component={MaquetteTelephone} {...V} durationInFrames={1} />
    <Composition id="MaquetteChoix" component={MaquetteChoix} {...V} durationInFrames={1} />
    <Composition id="MaquetteCouverture" component={MaquetteCouverture} {...V} durationInFrames={1} />
    {/* série B « Zone rouge » (zombie) */}
    <Composition id="CharteZombie" component={CharteZombie} {...CHARTE_ZOMBIE_TAILLE} fps={30} durationInFrames={1} />
    <Composition id="ZMaquetteAccroche" component={ZMaquetteAccroche} {...V} durationInFrames={1} />
    <Composition id="ZMaquetteChiffre" component={ZMaquetteChiffre} {...V} durationInFrames={1} />
    <Composition id="ZMaquettePorte" component={ZMaquettePorte} {...V} durationInFrames={1} />
    <Composition id="ZMaquetteChoix" component={ZMaquetteChoix} {...V} durationInFrames={1} />
    <Composition id="ZMaquetteCouverture" component={ZMaquetteCouverture} {...V} durationInFrames={1} />
    {/* épisodes */}
    <Composition id="SacE01" component={SacE01} {...V} durationInFrames={DUREE_SAC_E01} />
    <Composition id="SacE01Couverture" component={SacE01Couverture} {...V} durationInFrames={1} />
    <Composition id="SacE02" component={SacE02} {...V} durationInFrames={DUREE_SAC_E02} />
    <Composition id="SacE02Couverture" component={SacE02Couverture} {...V} durationInFrames={1} />
    <Composition id="SacE03" component={SacE03} {...V} durationInFrames={DUREE_SAC_E03} />
    <Composition id="SacE03Couverture" component={SacE03Couverture} {...V} durationInFrames={1} />
    <Composition id="SacE04" component={SacE04} {...V} durationInFrames={DUREE_SAC_E04} />
    <Composition id="SacE04Couverture" component={SacE04Couverture} {...V} durationInFrames={1} />
    <Composition id="SacE05" component={SacE05} {...V} durationInFrames={DUREE_SAC_E05} />
    <Composition id="SacE05Couverture" component={SacE05Couverture} {...V} durationInFrames={1} />
    <Composition id="ZoneRougeE01" component={ZoneRougeE01} {...V} durationInFrames={DUREE_ZR_E01} />
    <Composition id="ZoneRougeE01Couverture" component={ZoneRougeE01Couverture} {...V} durationInFrames={1} />
    <Composition id="ZoneRougeE02" component={ZoneRougeE02} {...V} durationInFrames={DUREE_ZR_E02} />
    <Composition id="ZoneRougeE02Couverture" component={ZoneRougeE02Couverture} {...V} durationInFrames={1} />
    <Composition id="ZoneRougeE03" component={ZoneRougeE03} {...V} durationInFrames={DUREE_ZR_E03} />
    <Composition id="ZoneRougeE03Couverture" component={ZoneRougeE03Couverture} {...V} durationInFrames={1} />
    <Composition id="ZoneRougeE04" component={ZoneRougeE04} {...V} durationInFrames={DUREE_ZR_E04} />
    <Composition id="ZoneRougeE04Couverture" component={ZoneRougeE04Couverture} {...V} durationInFrames={1} />
  </>
);
