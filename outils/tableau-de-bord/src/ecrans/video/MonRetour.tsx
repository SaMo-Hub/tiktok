import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Retour } from "@shared/types";
import { Bouton } from "../../ui/Bouton";
import { envoyer, messageErreur } from "../../lib/api";
import { dateHeure } from "../../lib/format";
import { cles } from "../../lib/requetes";

/** « Mon retour » : une note libre sur la vidéo, enregistrée sur le Mac (retours.jsonl), avec la liste des précédentes. */
export function MonRetour({ chaine, dossier, retours }: { chaine: string; dossier: string; retours: Retour[] }) {
  const client = useQueryClient();
  const [texte, setTexte] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  const envoyerRetour = async () => {
    const propre = texte.trim();
    if (!propre) {
      setMessage("Écris quelques mots avant d'envoyer.");
      return;
    }
    setMessage(null);
    setEnvoi(true);
    try {
      await envoyer(`/api/episodes/${encodeURIComponent(chaine)}/${encodeURIComponent(dossier)}/retour`, { texte: propre });
      setTexte("");
      toast.success("Retour enregistré");
      await client.invalidateQueries({ queryKey: cles.video(chaine, dossier) });
    } catch (e) {
      toast.error(messageErreur(e), { duration: 7000 });
    } finally {
      setEnvoi(false);
    }
  };

  const recents = [...retours].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  return (
    <div className="flex flex-col gap-3">
      <label className="block">
        <span className="sr-only">Mon retour sur cette vidéo</span>
        <textarea
          value={texte}
          onChange={(e) => {
            setTexte(e.target.value);
            if (message) setMessage(null);
          }}
          rows={3}
          placeholder="Ce qui a marché, ce qui a coincé, ce que je referais…"
          className="block min-h-24 w-full resize-y rounded-carte border border-ligne bg-surface p-4 text-texte placeholder:text-texte-3"
        />
      </label>
      {message && (
        <p role="alert" className="text-corps-2 text-erreur">
          {message}
        </p>
      )}
      <Bouton variante="secondaire" pleine chargement={envoi} onClick={() => void envoyerRetour()}>
        {envoi ? "Envoi…" : "Envoyer"}
      </Bouton>
      {recents.length > 0 && (
        <ul className="mt-1 flex flex-col gap-2">
          {recents.map((r, i) => (
            <li key={`${r.date}-${i}`} className="rounded-vignette bg-surface-2 px-4 py-3">
              <p className="chiffres text-legende text-texte-2">{dateHeure(r.date)}</p>
              <p className="text-corps-2 break-words whitespace-pre-line">{r.texte}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
