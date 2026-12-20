import { useState } from "react";
import { Bouton, Feuille, Puce } from "../../ui";

/** Feuille « Ajouter un titre » : titre, angle facultatif, en tête ou à la fin (défaut : en tête). */
export function FeuilleAjout({ ouverte, onFermer, libelle, onAjouter }: { ouverte: boolean; onFermer: () => void; libelle: string; onAjouter: (titre: string, angle: string, tete: boolean) => Promise<boolean> }) {
  const [titre, setTitre] = useState("");
  const [angle, setAngle] = useState("");
  const [tete, setTete] = useState(true);
  const [envoi, setEnvoi] = useState(false);
  const vide = titre.trim().length === 0;

  async function valider() {
    if (vide || envoi) return;
    setEnvoi(true);
    onFermer(); // ajout optimiste : la feuille se ferme, la ligne apparaît déjà
    const ok = await onAjouter(titre, angle, tete);
    setEnvoi(false);
    if (ok) {
      setTitre("");
      setAngle("");
    }
  }

  return (
    <Feuille
      ouverte={ouverte}
      onFermer={onFermer}
      titre="Ajouter un titre"
      description={`Nouveau titre pour ${libelle}`}
      pied={
        <Bouton pleine disabled={vide} chargement={envoi} onClick={valider}>
          Ajouter
        </Bouton>
      }
    >
      <form
        className="flex flex-col gap-4 pb-2"
        onSubmit={(e) => {
          e.preventDefault();
          void valider();
        }}
      >
        <p className="px-1 text-corps-2 text-texte-2">Pour {libelle}.</p>
        <div>
          <label htmlFor="idee-titre" className="block px-1 pb-2 text-corps-2 text-texte-2">
            Titre
          </label>
          <input id="idee-titre" value={titre} onChange={(e) => setTitre(e.target.value)} maxLength={300} autoComplete="off" enterKeyHint="done" placeholder="Voici Lola, la meuf qui…" className="min-h-12 w-full rounded-vignette bg-surface-2 px-4 text-corps text-texte placeholder:text-texte-3" />
          {/[—–]/.test(titre) && <p className="px-1 pt-1.5 text-legende text-texte-2">Le tiret long sépare le titre de l'angle : il sera remplacé par une virgule.</p>}
        </div>
        <div>
          <label htmlFor="idee-angle" className="block px-1 pb-2 text-corps-2 text-texte-2">
            Angle (facultatif)
          </label>
          <textarea id="idee-angle" value={angle} onChange={(e) => setAngle(e.target.value)} maxLength={500} rows={3} placeholder="Ce qui rend l'histoire drôle ou surprenante" className="w-full resize-none rounded-vignette bg-surface-2 px-4 py-3 text-corps text-texte placeholder:text-texte-3" />
        </div>
        <div className="flex gap-2" role="group" aria-label="Position">
          <Puce actif={tete} onClick={() => setTete(true)}>
            En tête
          </Puce>
          <Puce actif={!tete} onClick={() => setTete(false)}>
            À la fin
          </Puce>
        </div>
      </form>
    </Feuille>
  );
}
