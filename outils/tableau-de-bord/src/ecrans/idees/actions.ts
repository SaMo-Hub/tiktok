import { useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ItemIdee, ListeIdees } from "@shared/types";
import { envoyer, messageErreur, obtenir } from "../../lib/api";
import { cles } from "../../lib/requetes";
import { aller } from "../../lib/hash";

const enc = encodeURIComponent;
const DELAI_ANNULATION_MS = 5000;

/** Le serveur refuse « — » dans un titre (il sépare titre et angle) : on le remplace d'avance. */
export function nettoyerTitre(t: string): string {
  return t.replace(/\s+/g, " ").replace(/\s*[—–]\s*/g, ", ").trim();
}

const tri = (items: ItemIdee[]) => [...items].sort((a, b) => a.ligne - b.ligne);

/**
 * Écritures des idées, optimistes : le cache change tout de suite, l'appel part ensuite ;
 * en cas d'erreur du Mac, la liste revient à l'état d'avant et un toast dit pourquoi.
 */
export function useActionsIdees(chaine: string) {
  const client = useQueryClient();

  const ecrire = useCallback(
    (fn: (l: ListeIdees) => ListeIdees) => client.setQueryData<ListeIdees[]>(cles.idees, (tous) => tous?.map((l) => (l.chaine === chaine ? fn(l) : l))),
    [client, chaine],
  );
  const recharger = useCallback(() => client.invalidateQueries({ queryKey: cles.idees }), [client]);
  const instantane = useCallback(() => client.getQueryData<ListeIdees[]>(cles.idees)?.find((l) => l.chaine === chaine), [client, chaine]);
  const appel = useCallback((op: string, corps: unknown) => envoyer(`/api/idees/${enc(chaine)}/${op}`, corps), [chaine]);

  /** Retrouve la ligne actuelle d'un titre « pas fait » sur le Mac (les numéros de ligne bougent entre deux écritures). */
  const ligneFraiche = useCallback(
    async (titre: string): Promise<number> => {
      const tous = await obtenir<ListeIdees[]>("/api/idees");
      const it = tous.find((l) => l.chaine === chaine)?.items.find((i) => i.etat === " " && i.titre === titre);
      if (!it) throw new Error("Ce titre n'est plus dans la liste : il a déjà bougé sur le Mac.");
      return it.ligne;
    },
    [chaine],
  );

  const supprimerSurMac = useCallback(
    async (titre: string) => {
      const ligne = await ligneFraiche(titre);
      await appel("supprimer", { ligne, titre });
    },
    [ligneFraiche, appel],
  );

  return useMemo(() => {
    /** Supprime : disparaît tout de suite, vrai appel après 5 s sauf « Annuler ». */
    const supprimer = (item: ItemIdee) => {
      void client.cancelQueries({ queryKey: cles.idees });
      ecrire((l) => ({ ...l, items: l.items.filter((i) => i.ligne !== item.ligne) }));
      let annule = false;
      const minuteur = window.setTimeout(async () => {
        if (annule) return;
        try {
          await supprimerSurMac(item.titre);
          void recharger();
        } catch (e) {
          ecrire((l) => (l.items.some((i) => i.ligne === item.ligne && i.titre === item.titre) ? l : { ...l, items: tri([...l.items, item]) }));
          void recharger();
          toast.error(messageErreur(e));
        }
      }, DELAI_ANNULATION_MS);
      toast("Titre supprimé", {
        description: item.titre,
        duration: DELAI_ANNULATION_MS,
        action: {
          label: "Annuler",
          onClick: () => {
            annule = true;
            window.clearTimeout(minuteur);
            ecrire((l) => ({ ...l, items: tri([...l.items.filter((i) => i.ligne !== item.ligne), item]) }));
          },
        },
      });
    };

    /** Réordonne les « pas fait » : `titres` = nouvel ordre. Les sections (##) restent à leur place. */
    const reordonner = async (titres: string[], precedent: string[]) => {
      await client.cancelQueries({ queryKey: cles.idees });
      const avant = instantane();
      ecrire((l) => {
        const faits = l.items.filter((i) => i.etat === " ");
        const parTitre = new Map(faits.map((i) => [i.titre, i]));
        const nouveaux = faits.map((emplacement, k) => {
          const source = parTitre.get(titres[k]) ?? emplacement;
          return { ...source, ligne: emplacement.ligne, section: emplacement.section };
        });
        let k = 0;
        return { ...l, items: l.items.map((i) => (i.etat === " " ? nouveaux[k++] : i)) };
      });
      try {
        await appel("ordre", { titres });
        void recharger();
        toast("Ordre modifié", {
          action: {
            label: "Annuler",
            onClick: async () => {
              try {
                await appel("ordre", { titres: precedent });
              } catch (e) {
                toast.error(messageErreur(e));
              }
              void recharger();
            },
          },
        });
      } catch (e) {
        if (avant) client.setQueryData<ListeIdees[]>(cles.idees, (tous) => tous?.map((l) => (l.chaine === chaine ? avant : l)));
        void recharger();
        toast.error(messageErreur(e));
      }
    };

    /** Ajoute un titre : visible tout de suite, avec « Annuler » (qui le supprime). */
    const ajouter = async (titre: string, angle: string, tete: boolean) => {
      const propre = nettoyerTitre(titre);
      await client.cancelQueries({ queryKey: cles.idees });
      const avant = instantane();
      const neuf: ItemIdee = { ligne: -1, etat: " ", titre: propre, angle: angle.trim(), dossier: null, section: null };
      ecrire((l) => {
        const premier = l.items.findIndex((i) => i.etat === " ");
        if (tete && premier >= 0) return { ...l, items: [...l.items.slice(0, premier), { ...neuf, section: l.items[premier].section }, ...l.items.slice(premier)] };
        return { ...l, items: [...l.items, neuf] };
      });
      try {
        await appel("ajouter", { titre: propre, ...(angle.trim() ? { angle: angle.trim() } : {}), tete });
        void recharger();
        toast.success(tete ? "Ajouté en tête de liste" : "Ajouté à la fin de la liste", {
          description: propre,
          action: {
            label: "Annuler",
            onClick: async () => {
              try {
                await supprimerSurMac(propre);
              } catch (e) {
                toast.error(messageErreur(e));
              }
              void recharger();
            },
          },
        });
        return true;
      } catch (e) {
        if (avant) client.setQueryData<ListeIdees[]>(cles.idees, (tous) => tous?.map((l) => (l.chaine === chaine ? avant : l)));
        void recharger();
        toast.error(messageErreur(e));
        return false;
      }
    };

    /** Retient des propositions : elles quittent « À choisir » et arrivent à la fin de « À faire ». */
    const choisir = async (ids: string[]) => {
      await client.cancelQueries({ queryKey: cles.idees });
      const avant = instantane();
      ecrire((l) => {
        const prises = l.propositions.filter((p) => ids.includes(p.id));
        return {
          ...l,
          propositions: l.propositions.filter((p) => !ids.includes(p.id)),
          items: [...l.items, ...prises.map((p): ItemIdee => ({ ligne: -1, etat: " ", titre: p.titre, angle: p.angle, dossier: null, section: null }))],
        };
      });
      try {
        await appel("choisir", { ids });
        void recharger();
        toast.success(ids.length > 1 ? `${ids.length} titres ajoutés à la liste` : "Titre ajouté à la liste");
      } catch (e) {
        if (avant) client.setQueryData<ListeIdees[]>(cles.idees, (tous) => tous?.map((l) => (l.chaine === chaine ? avant : l)));
        void recharger();
        toast.error(messageErreur(e));
      }
    };

    const ecarter = async (ids: string[]) => {
      await client.cancelQueries({ queryKey: cles.idees });
      const avant = instantane();
      ecrire((l) => ({ ...l, propositions: l.propositions.filter((p) => !ids.includes(p.id)) }));
      try {
        await appel("ecarter", { ids });
        void recharger();
        toast(ids.length > 1 ? `${ids.length} propositions écartées` : "Proposition écartée");
      } catch (e) {
        if (avant) client.setQueryData<ListeIdees[]>(cles.idees, (tous) => tous?.map((l) => (l.chaine === chaine ? avant : l)));
        void recharger();
        toast.error(messageErreur(e));
      }
    };

    const generer = async () => {
      try {
        await envoyer(`/api/idees/${enc(chaine)}/generer`);
        toast.success("Génération lancée", { description: "Les 15 propositions arrivent dans quelques minutes." });
        void client.invalidateQueries({ queryKey: cles.atelier });
        void recharger();
      } catch (e) {
        toast.error(messageErreur(e));
      }
    };

    return { supprimer, reordonner, ajouter, choisir, ecarter, generer };
  }, [client, ecrire, recharger, instantane, appel, supprimerSurMac, chaine]);
}

export function versIdees(chaine: string) {
  aller(`/idees?c=${enc(chaine)}`);
}
