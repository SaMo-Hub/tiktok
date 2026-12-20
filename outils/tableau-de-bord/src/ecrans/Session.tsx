import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Evenement, Session as SessionT } from "@shared/types";
import { Bouton, Feuille, Page, Squelette, Vide } from "../ui";
import { aller } from "../lib/hash";
import { useChaineCourante } from "../lib/chaines";
import { envoyer, ErreurApi, messageErreur } from "../lib/api";
import { useFlux } from "../lib/flux";
import { cles, useAtelier, useSession, type DetailSession } from "../lib/requetes";
import { argent, cleJour, duree, nombreCourt } from "../lib/format";
import { EnTeteSession } from "./atelier/EnTeteSession";
import { FilSession } from "./atelier/FilSession";
import { ErreurChargement } from "./atelier/etats";

const enc = encodeURIComponent;
const AU_BAS_PX = 160;

function decoder(brut: string | undefined): string {
  try {
    return decodeURIComponent(brut ?? "");
  } catch {
    return brut ?? "";
  }
}

const memeEvenement = (a: Evenement, b: Evenement) => a.t === b.t && a.type === b.type && a.texte === b.texte;

export default function Session({ params }: { params: Record<string, string | undefined> }) {
  const id = decoder(params.id);
  return <SessionContenu key={id} id={id} />;
}

function SessionContenu({ id }: { id: string }) {
  const client = useQueryClient();
  const q = useSession(id);
  const atelier = useAtelier();
  const { href } = useChaineCourante();
  const [arret, setArret] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [nouveaux, setNouveaux] = useState(0);
  const auBas = useRef(true);
  const premier = useRef(true);
  const session = q.data?.session;
  const evenements = q.data?.evenements;
  const enDirect = Boolean(session && (session.vivante || session.attend_reponse));

  // flux en direct : événements ajoutés en bas, en-tête de session mis à jour
  useFlux(enDirect ? `/api/sessions/${enc(id)}/flux` : null, {
    evenement: (d) => {
      const e = d as Evenement;
      client.setQueryData<DetailSession>(cles.session(id), (ancien) => {
        if (!ancien) return ancien;
        if (ancien.evenements.slice(-40).some((x) => memeEvenement(x, e))) return ancien;
        return { ...ancien, evenements: [...ancien.evenements, e] };
      });
    },
    session: (d) => client.setQueryData<DetailSession>(cles.session(id), (ancien) => (ancien ? { ...ancien, session: d as SessionT } : ancien)),
  });

  // ordre des sessions voisines : en cours, t'attendent, historique
  const ids = useMemo(() => {
    const a = atelier.data;
    if (!a) return session ? [session.id] : [];
    const vivantes = a.en_cours.filter((s) => s.vivante);
    const attendent = a.en_cours.filter((s) => !s.vivante);
    const actives = [...vivantes, ...attendent].map((s) => s.id);
    if (actives.includes(id)) return actives;
    // session passée : les sessions du même jour dans l'historique
    const jour = cleJour(session?.maj ?? a.historique.find((s) => s.id === id)?.maj ?? Date.now());
    const memeJour = a.historique.filter((s) => cleJour(s.maj) === jour).map((s) => s.id);
    return memeJour.includes(id) ? memeJour : [id];
  }, [atelier.data, session, id]);
  const courant = ids.indexOf(id);

  const verslesession = useCallback((cible: string) => aller(`/sessions/${cible}`, { replace: true }), []);

  // suivi du bas de page
  useEffect(() => {
    const surDefilement = () => {
      const bas = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - AU_BAS_PX;
      auBas.current = bas;
      if (bas) setNouveaux(0);
    };
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => window.removeEventListener("scroll", surDefilement);
  }, []);

  const n = evenements?.length ?? 0;
  const dernierN = useRef(0);
  useLayoutEffect(() => {
    if (!evenements) return;
    if (premier.current) {
      premier.current = false;
      dernierN.current = n;
      // la mémoire de défilement de l'appli se pose d'abord : on se place en bas juste après
      const poser = () => window.scrollTo(0, document.documentElement.scrollHeight);
      poser();
      const t = window.setTimeout(poser, 150);
      return () => window.clearTimeout(t);
    }
    const ajoutes = n - dernierN.current;
    dernierN.current = n;
    if (ajoutes <= 0) return;
    if (auBas.current) window.scrollTo(0, document.documentElement.scrollHeight);
    else setNouveaux((x) => x + ajoutes);
  }, [n, evenements]);

  async function arreter() {
    setEnvoi(true);
    try {
      await envoyer(`/api/sessions/${enc(id)}/arreter`);
      toast.success("Session arrêtée");
      void client.invalidateQueries({ queryKey: cles.atelier });
      void client.invalidateQueries({ queryKey: cles.session(id) });
      setArret(false);
    } catch (e) {
      toast.error(messageErreur(e));
    } finally {
      setEnvoi(false);
    }
  }

  const introuvable = q.error instanceof ErreurApi && q.error.statut === 404;
  const retour = () => aller(href("/sessions"));

  if (!session) {
    return (
      <Page titre="Session" sansBarre>
        {q.isPending && (
          <div aria-busy className="flex flex-col gap-3 pt-4">
            <Squelette className="h-6 w-2/3" />
            <Squelette className="h-24" />
            <Squelette className="h-16" />
          </div>
        )}
        {introuvable && <Vide titre="Session introuvable" texte="Elle est peut-être plus ancienne que l'historique gardé par la Régie." action={<Bouton variante="secondaire" onClick={retour}>Retour aux sessions</Bouton>} />}
        {q.isError && !introuvable && <ErreurChargement erreur={q.error} onReessayer={() => q.refetch()} chargement={q.isFetching} />}
      </Page>
    );
  }

  const t = session.tokens;
  return (
    <Page
      titre={session.titre}
      sansBarre
      className="pb-0! lg:pb-0!"
      enTete={<EnTeteSession titre={session.titre} ids={ids} courant={courant} onAller={verslesession} onRetour={retour} onArreter={session.arretable ? () => setArret(true) : undefined} />}
    >
      <div className="pt-3 pb-6">
        {q.isError && <p className="mb-3 rounded-vignette bg-attention-fond px-4 py-2 text-corps-2 text-attention">Mise à jour impossible : je garde le fil déjà chargé.</p>}
        <FilSession evenements={evenements ?? []} session={session} />
      </div>

      {nouveaux > 0 && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" })}
          className="fixed left-1/2 z-30 flex min-h-11 -translate-x-1/2 items-center gap-1.5 rounded-controle bg-accent-plein px-4 text-corps-2 font-semibold text-sur-accent shadow-flottante transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]"
          style={{ bottom: "calc(env(safe-area-inset-bottom) + 76px)" }}
        >
          Nouveaux événements <ArrowDown size={16} aria-hidden />
        </button>
      )}

      <footer className="chiffres sticky bottom-0 z-20 -mx-4 flex flex-wrap items-center gap-x-3 gap-y-0.5 border-t border-ligne bg-verre px-4 pt-2.5 pb-[calc(env(safe-area-inset-bottom)+10px)] text-legende text-texte-2 backdrop-blur-xl lg:-mx-6 lg:px-6">
        <span>Entrée {nombreCourt(t.entree)}</span>
        <span>Sortie {nombreCourt(t.sortie)}</span>
        <span>Cache {nombreCourt(t.cache_lecture + t.cache_ecriture)}</span>
        <span className="ml-auto font-semibold text-texte">
          {session.cout_usd != null ? argent(session.cout_usd, session.cout_estime) : "—"} · {duree((new Date(enDirect ? Date.now() : session.maj).getTime() - new Date(session.debut).getTime()) / 1000)}
        </span>
      </footer>

      <Feuille
        ouverte={arret}
        onFermer={() => setArret(false)}
        titre="Arrêter cette session ?"
        pied={
          <div className="flex flex-col gap-2">
            <Bouton variante="danger" pleine chargement={envoi} onClick={arreter}>
              {envoi ? "Arrêt…" : "Arrêter la production"}
            </Bouton>
            <Bouton variante="secondaire" pleine onClick={() => setArret(false)}>
              Continuer
            </Bouton>
          </div>
        }
      >
        <p className="px-1 pb-2 text-corps text-texte-2">La session est stoppée net. L'épisode en cours n'est pas terminé : son titre reviendra dans la liste.</p>
      </Feuille>
    </Page>
  );
}
