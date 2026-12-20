import { Composition, Still } from 'remotion';
import { PlanBureau } from './episodes/agloe/PlanBureau';
import { AGLOE_DURATION, AGLOE_STILLS, Agloe } from './episodes/agloe/Agloe';
import { PlanGuichet } from './episodes/rats/PlanGuichet';
import { PlanRue } from './episodes/rats/PlanRue';
import { RATS_DURATION, RATS_STILLS, Rats } from './episodes/rats/Rats';
import { PlanJarre } from './episodes/jarre/PlanJarre';
import { PlanJarre3D } from './episodes/jarre3d/PlanJarre3D';
import { JARRE3D_DURATION, JARRE3D_STILLS, Jarre3D } from './episodes/jarre3/Episode';
import { EXPULSION3D_DURATION, EXPULSION3D_STILLS, Expulsion3D } from './episodes/expulsion3/Episode';
import { SIESTE3D_DURATION, SIESTE3D_STILLS, Sieste3D } from './episodes/sieste3/Episode';
import { PACHINKO3D_DURATION, PACHINKO3D_STILLS, Pachinko3D } from './episodes/pachinko3/Episode';
import { CLOCHE3D_DURATION, CLOCHE3D_STILLS, Cloche3D } from './episodes/cloche3/Episode';
import { SIFFRE3D_DURATION, SIFFRE3D_STILLS, Siffre3D } from './episodes/siffre3/Episode';
import { LUSTIG3D_DURATION, LUSTIG3D_STILLS, Lustig3D } from './episodes/lustig3/Episode';
import { LOTO3D_DURATION, LOTO3D_STILLS, Loto3D } from './episodes/loto3/Episode';
import { HASARD3D_DURATION, HASARD3D_STILLS, Hasard3D } from './episodes/hasard3/Episode';
import { BOULETS3D_DURATION, BOULETS3D_STILLS, Boulets3D } from './episodes/boulets3/Episode';
import { TRUIE3D_DURATION, TRUIE3D_STILLS, Truie3D } from './episodes/truie3/Episode';
import { MEUBLES3D_DURATION, MEUBLES3D_STILLS, Meubles3D } from './episodes/meubles3/Episode';
import { Logo } from './marque/Logo';
import { Cube } from './debug/Cube';
import { Jarre3Test } from './debug/Jarre3Test';
import { Salle3Test } from './debug/Salle3Test';
import { Ville3Test } from './debug/Ville3Test';
import { Persos3Test } from './debug/Persos3Test';
import { Siege4Test } from './debug/Siege4Test';
import { DebugDragon } from './debug/Dragon';
import { TICKETS3D_DURATION, TICKETS3D_STILLS, Tickets3D } from './episodes/tickets3/Episode';
import { REVEIL3D_DURATION, REVEIL3D_STILLS, Reveil3D } from './episodes/reveil3/Episode';
import { DUEL3D_DURATION, DUEL3D_STILLS, Duel3D } from './episodes/duel3/Episode';
import { TETZEL3D_DURATION, TETZEL3D_STILLS, Tetzel3D } from './episodes/tetzel3/Episode';
import { MANCE3D_DURATION, MANCE3D_STILLS, Mance3D } from './episodes/mance3/Episode';
import { LANCE3D_DURATION, LANCE3D_STILLS, Lance3D } from './episodes/lance3/Episode';
import { RAILS3D_DURATION, RAILS3D_STILLS, Rails3D } from './episodes/rails3/Episode';
import { HUILE3D_DURATION, HUILE3D_STILLS, Huile3D } from './episodes/huile3/Episode';
import { MIROIR3D_DURATION, MIROIR3D_STILLS, Miroir3D } from './episodes/miroir3/Episode';
import { BOUTON3D_DURATION, BOUTON3D_STILLS, Bouton3D } from './episodes/bouton3/Episode';
import { JOCONDE3D_DURATION, JOCONDE3D_STILLS, Joconde3D } from './episodes/joconde3/Episode';
import { KOPENICK3D_DURATION, KOPENICK3D_STILLS, Kopenick3D } from './episodes/kopenick3/Episode';
import { EMEUS3D_DURATION, EMEUS3D_STILLS, Emeus3D } from './episodes/emeus3/Episode';
import { COUPE3D_DURATION, COUPE3D_STILLS, Coupe3D } from './episodes/coupe3/Episode';
import { DANSE3D_DURATION, DANSE3D_STILLS, Danse3D } from './episodes/danse3/Episode';
import { LOCO3D_DURATION, LOCO3D_STILLS, Loco3D } from './episodes/loco3/Episode';
import { BIERE3D_DURATION, BIERE3D_STILLS, Biere3D } from './episodes/biere3/Episode';
import { ROSE3D_DURATION, ROSE3D_STILLS, Rose3D } from './episodes/rose3/Episode';
import { GAGE3D_DURATION, GAGE3D_STILLS, Gage3D } from './episodes/gage3/Episode';
import { LOOPING3D_DURATION, LOOPING3D_STILLS, Looping3D } from './episodes/looping3/Episode';
import { LEGNANO3D_DURATION, LEGNANO3D_STILLS, Legnano3D } from './episodes/legnano3/Episode';
import { DIAMANTS3D_DURATION, DIAMANTS3D_STILLS, Diamants3D } from './episodes/diamants3/Episode';
import { DASHCAM3D_DURATION, DASHCAM3D_STILLS, Dashcam3D } from './episodes/dashcam3/Episode';
import { TITANIC3D_DURATION, TITANIC3D_STILLS, Titanic3D } from './episodes/titanic3/Episode';
import { SEAU3D_DURATION, SEAU3D_STILLS, Seau3D } from './episodes/seau3/Episode';
import { RENDUV2_DURATION, RENDUV2_STILLS, RenduV2 } from './debug/RenduV2';
import { FICHETOON2_DURATION, FICHETOON2_STILLS, FicheToon2 } from './debug/FicheToon2';
import { JARRE_DURATION, JARRE_STILLS, Jarre3 } from './episodes/jarre/Episode';
import { EXPULSION_DURATION, EXPULSION_STILLS, Expulsion } from './episodes/expulsion/Episode';

export const Root: React.FC = () => (
  <>
    {/* Image de contrôle validée : le bureau des cartographes */}
    <Still id="AgloeBureau" component={PlanBureau} width={1080} height={1920} />
    <Composition id="Agloe" component={Agloe} durationInFrames={AGLOE_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: AGLOE_STILLS }} />
    {/* Épisode 2 : image de contrôle du bureau des primes (Hanoï, 1902) */}
    <Still id="RatsGuichet" component={PlanGuichet} width={1080} height={1920} />
    <Still id="RatsRue" component={PlanRue} width={1080} height={1920} />
    <Composition id="Rats" component={Rats} durationInFrames={RATS_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: RATS_STILLS }} />
    {/* Épisode 3 : la jarre sismique de Zhang Heng */}
    <Still id="JarreMacro" component={PlanJarre} width={1080} height={1920} />
    <Still id="DebugCube" component={Cube} width={1080} height={1920} />
    <Still id="DebugJarre3" component={Jarre3Test} width={1080} height={1920} />
    <Still id="DebugSalle3" component={Salle3Test} width={1080} height={1920} />
    <Still id="DebugVille3" component={Ville3Test} width={1080} height={1920} />
    <Still id="DebugPersos3" component={Persos3Test} width={1080} height={1920} />
    <Still id="DebugSiege4" component={Siege4Test} width={1080} height={1920} />
    <Still id="DebugDragon" component={DebugDragon} width={1080} height={1920} />
    
    <Still id="Jarre3DMacro" component={PlanJarre3D} width={1080} height={1920} />
    <Composition id="Jarre" component={Jarre3} durationInFrames={JARRE_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: JARRE_STILLS }} />
    {/* Épisode 4 : la chambre d'expulsion */}
    <Composition id="Expulsion" component={Expulsion} durationInFrames={EXPULSION_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: EXPULSION_STILLS }} />
    {/* Épisode 3, version 3D (Three.js) */}
    <Composition id="Jarre3D" component={Jarre3D} durationInFrames={JARRE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: JARRE3D_STILLS }} />
    {/* Épisode 4, version 3D (Three.js) */}
    <Composition id="Expulsion3D" component={Expulsion3D} durationInFrames={EXPULSION3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: EXPULSION3D_STILLS }} />
    {/* Épisode 5 : la sieste d'Edison (3D) */}
    <Composition id="Sieste3D" component={Sieste3D} durationInFrames={SIESTE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: SIESTE3D_STILLS }} />
    {/* Épisode 6 : la fenêtre du pachinko (3D) */}
    <Composition id="Pachinko3D" component={Pachinko3D} durationInFrames={PACHINKO3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: PACHINKO3D_STILLS }} />
    <Composition id="Cloche3D" component={Cloche3D} durationInFrames={CLOCHE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: CLOCHE3D_STILLS }} />
    {/* Épisode 8 : Michel Siffre, l'expérience hors du temps (3D) */}
    <Composition id="Siffre3D" component={Siffre3D} durationInFrames={SIFFRE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: SIFFRE3D_STILLS }} />
    {/* Épisode 9 : Victor Lustig, l'escroc qui a vendu la tour Eiffel (3D) */}
    <Composition id="Lustig3D" component={Lustig3D} durationInFrames={LUSTIG3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: LUSTIG3D_STILLS }} />
    {/* Épisode 10 : pourquoi les caissiers gagnent si souvent au loto (3D) */}
    <Composition id="Loto3D" component={Loto3D} durationInFrames={LOTO3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: LOTO3D_STILLS }} />
    <Composition id="Hasard3D" component={Hasard3D} durationInFrames={HASARD3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: HASARD3D_STILLS }} />
    {/* Épisode 11 : les niveaux de boulets de canon des pirates (3D) */}
    <Composition id="Boulets3D" component={Boulets3D} durationInFrames={BOULETS3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: BOULETS3D_STILLS }} />
    {/* Épisode 13 : la truie de Falaise, jugée et pendue (3D) */}
    <Composition id="Truie3D" component={Truie3D} durationInFrames={TRUIE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: TRUIE3D_STILLS }} />
    {/* Épisode 14 : le voisin qui échangeait les meubles (3D) */}
    <Composition id="Meubles3D" component={Meubles3D} durationInFrames={MEUBLES3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: MEUBLES3D_STILLS }} />
    {/* Épisode 15 : le ticket « morpion » de Mohan Srivastava (3D, premier épisode au style v2) */}
    <Composition id="Tickets3D" component={Tickets3D} durationInFrames={TICKETS3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: TICKETS3D_STILLS }} />
    <Composition id="Reveil3D" component={Reveil3D} durationInFrames={REVEIL3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: REVEIL3D_STILLS }} />
    <Composition id="Duel3D" component={Duel3D} durationInFrames={DUEL3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: DUEL3D_STILLS }} />
    <Composition id="Tetzel3D" component={Tetzel3D} durationInFrames={TETZEL3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: TETZEL3D_STILLS }} />
    <Composition id="Mance3D" component={Mance3D} durationInFrames={MANCE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: MANCE3D_STILLS }} />
    <Composition id="Lance3D" component={Lance3D} durationInFrames={LANCE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: LANCE3D_STILLS }} />
    <Composition id="Rails3D" component={Rails3D} durationInFrames={RAILS3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: RAILS3D_STILLS }} />
    <Composition id="Huile3D" component={Huile3D} durationInFrames={HUILE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: HUILE3D_STILLS }} />
    <Composition id="Miroir3D" component={Miroir3D} durationInFrames={MIROIR3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: MIROIR3D_STILLS }} />
    <Composition id="Bouton3D" component={Bouton3D} durationInFrames={BOUTON3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: BOUTON3D_STILLS }} />
    <Composition id="Joconde3D" component={Joconde3D} durationInFrames={JOCONDE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: JOCONDE3D_STILLS }} />
    <Composition id="Kopenick3D" component={Kopenick3D} durationInFrames={KOPENICK3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: KOPENICK3D_STILLS }} />
    <Composition id="Emeus3D" component={Emeus3D} durationInFrames={EMEUS3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: EMEUS3D_STILLS }} />
    <Composition id="Coupe3D" component={Coupe3D} durationInFrames={COUPE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: COUPE3D_STILLS }} />
    <Composition id="Danse3D" component={Danse3D} durationInFrames={DANSE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: DANSE3D_STILLS }} />
    <Composition id="Loco3D" component={Loco3D} durationInFrames={LOCO3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: LOCO3D_STILLS }} />
    <Composition id="Biere3D" component={Biere3D} durationInFrames={BIERE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: BIERE3D_STILLS }} />
    <Composition id="Rose3D" component={Rose3D} durationInFrames={ROSE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: ROSE3D_STILLS }} />
    <Composition id="Gage3D" component={Gage3D} durationInFrames={GAGE3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: GAGE3D_STILLS }} />
    <Composition id="Looping3D" component={Looping3D} durationInFrames={LOOPING3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: LOOPING3D_STILLS }} />
    <Composition id="Legnano3D" component={Legnano3D} durationInFrames={LEGNANO3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: LEGNANO3D_STILLS }} />
    <Composition id="Diamants3D" component={Diamants3D} durationInFrames={DIAMANTS3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: DIAMANTS3D_STILLS }} />
    <Composition id="Dashcam3D" component={Dashcam3D} durationInFrames={DASHCAM3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: DASHCAM3D_STILLS }} />
    <Composition id="Titanic3D" component={Titanic3D} durationInFrames={TITANIC3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: TITANIC3D_STILLS }} />
    <Composition id="Seau3D" component={Seau3D} durationInFrames={SEAU3D_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: SEAU3D_STILLS }} />
    {/* Bancs d'essai du style v2 (03/11/2026) */}
    <Composition id="RenduV2" component={RenduV2} durationInFrames={RENDUV2_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: RENDUV2_STILLS }} />
    <Composition id="FicheToon2" component={FicheToon2} durationInFrames={FICHETOON2_DURATION} fps={30} width={1080} height={1920} defaultProps={{ stills: FICHETOON2_STILLS }} />
    {/* Logo de la chaîne */}
    <Still id="LogoAvatar" component={Logo} width={1080} height={1080} defaultProps={{ variante: 'avatar' as const }} />
    <Still id="LogoComplet" component={Logo} width={1080} height={1080} defaultProps={{ variante: 'complet' as const }} />
  </>
);
