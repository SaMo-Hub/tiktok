import { Page } from "../ui/Page";
import { Vide } from "../ui/Vide";

/** Écran provisoire : remplacé par les écrans définitifs des lots L5a / L5b. */
export default function Provisoire({ titre, sousTitre }: { titre: string; sousTitre?: string }) {
  return (
    <Page titre={titre} sousTitre={sousTitre}>
      <Vide titre="Écran à venir" texte="Cet écran arrive bientôt. La navigation et les feuilles, elles, sont déjà en place." />
    </Page>
  );
}
