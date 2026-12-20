import { Avatar, Bouton, EnTeteSection, LigneListe, ListeGroupee, Page, Squelette, Vide } from "../ui";
import { aller } from "../lib/hash";
import { useChaineCourante } from "../lib/chaines";
import { ErreurChargement } from "./atelier/etats";
import { lienCompte, libelleSerie, useDonneesComptes } from "./comptes/aide";
import { CarteCompte } from "./comptes/CarteCompte";
import Compte from "./Compte";

/** Stats : « Toutes » montre la liste des comptes ; une chaîne ouvre directement son compte TikTok. */
export default function Stats() {
  const { toutes, general, resume, href } = useChaineCourante();
  const { demo, q, data } = useDonneesComptes();

  if (!toutes && !general && resume?.compte_tiktok) return <Compte params={{ pseudo: encodeURIComponent(resume.compte_tiktok) }} embarque />;

  return (
    <Page titre="Stats" selecteur sousTitre={demo ? "Données de démonstration" : undefined} onRafraichir={() => q.refetch()}>
      {general ? (
        <Vide titre="Pas de stats ici" texte="« Tiktok général » n'a pas de compte. Choisis une chaîne, ou « Toutes les chaînes »." action={<Bouton variante="secondaire" taille="pilule" onClick={() => aller("/stats?c=toutes", { replace: true })}>Toutes les chaînes</Bouton>} />
      ) : !toutes ? (
        <Vide titre="Pas encore de compte suivi" texte={`${resume?.libelle ?? "Cette chaîne"} n'a pas de compte TikTok relié : ajoute-le dans outils/suivi/comptes.json.`} />
      ) : (
        <>
          {!data && q.isPending && (
            <div aria-busy className="flex flex-col gap-3 pt-2">
              <Squelette className="h-[236px] rounded-carte" />
              <Squelette className="h-[236px] rounded-carte" />
            </div>
          )}
          {!data && q.isError && <ErreurChargement erreur={q.error} onReessayer={() => q.refetch()} chargement={q.isFetching} />}
          {data && !data.releve_disponible && (
            <>
              <div className="rounded-carte border border-ligne bg-surface px-5 py-6 text-center">
                <h2 className="text-titre font-semibold">Pas encore de chiffres</h2>
                <p className="mx-auto mt-2 max-w-[32ch] text-corps text-texte-2">
                  Les chiffres arrivent avec le premier relevé (<code className="rounded-md bg-surface-2 px-1.5 py-0.5 font-mono text-[0.85em] break-all">outils/suivi/releve.py</code>).
                </p>
              </div>
              <EnTeteSection gras="Comptes suivis" gris={String(data.comptes.length)} petite />
              {data.comptes.length === 0 ? (
                <Vide className="py-6" texte="Aucun compte n'est suivi : ajoute-les dans outils/suivi/comptes.json." />
              ) : (
                <ListeGroupee>
                  {data.comptes.map((c) => (
                    <LigneListe
                      key={c.pseudo}
                      href={href(lienCompte(c.pseudo, demo))}
                      gauche={<Avatar src={c.avatar} pseudo={c.pseudo} taille={28} />}
                      titre={<span className="block truncate font-semibold">@{c.pseudo}</span>}
                      detail={<span className="block truncate">{libelleSerie(c.chaine_actuelle)}</span>}
                      chevron
                    />
                  ))}
                </ListeGroupee>
              )}
            </>
          )}
          {data && data.releve_disponible && (
            <div className="flex flex-col gap-3 pt-1">
              {data.comptes.map((c) => (
                <CarteCompte key={c.pseudo} c={c} href={href(lienCompte(c.pseudo, demo))} objectifAbonnes={data.objectif_abonnes} objectifVues={data.objectif_vues_30j} />
              ))}
            </div>
          )}
        </>
      )}
    </Page>
  );
}
