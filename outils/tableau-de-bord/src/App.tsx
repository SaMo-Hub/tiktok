import { Component, useEffect, useLayoutEffect, useRef, type ComponentType, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Redirect, Route, Router, Switch, useLocation, useSearch } from "wouter";
import { useHashChemin, useHashRecherche } from "./lib/hash";
import { precharger, useAtelier, useAujourdhui } from "./lib/requetes";
import { useFluxAtelier } from "./lib/flux";
import { jourLong } from "./lib/format";
import { BarreOnglets } from "./ui/BarreOnglets";
import Demo from "./ui/Demo";
import Provisoire from "./ecrans/Provisoire";

/**
 * Écrans définitifs : un fichier `src/ecrans/<Nom>.tsx` à export par défaut remplace automatiquement l'écran provisoire.
 * Noms attendus : Aujourdhui, Videos, Idees, Sessions, Session, Stats, Compte, Video, Fabrication.
 * Chaque écran reçoit `params` (route wouter) ; il lit le filtre de compte avec useSearch / useSearchParams.
 */
const modules = import.meta.glob<{ default: ComponentType<{ params: Record<string, string | undefined> }> }>("./ecrans/*.tsx", { eager: true });
function ecran(nom: string) {
  return modules[`./ecrans/${nom}.tsx`]?.default;
}

const ANCIENNES_ETAPES: Record<string, string> = { prets: "/videos/pretes", publiees: "/videos/publiees", erreurs: "/videos/publiees", file: "/videos/programmees" };

/** Un écran qui plante affiche ce qui s'est passé et un bouton, jamais une page vide (la barre d'onglets reste). */
class LimiteErreur extends Component<{ cle: string; children: ReactNode }, { erreur: Error | null; cle: string }> {
  state: { erreur: Error | null; cle: string } = { erreur: null, cle: this.props.cle };
  static getDerivedStateFromError(erreur: Error) {
    return { erreur };
  }
  static getDerivedStateFromProps(props: { cle: string }, state: { erreur: Error | null; cle: string }) {
    return props.cle !== state.cle ? { erreur: null, cle: props.cle } : null;
  }
  componentDidCatch(erreur: Error) {
    console.error("[régie] écran planté", erreur);
  }
  render() {
    if (!this.state.erreur) return this.props.children;
    return (
      <div className="px-4 pt-[calc(env(safe-area-inset-top)+3rem)]">
        <div className="rounded-carte border border-ligne bg-surface p-5">
          <p className="text-corps font-semibold">Cet écran a planté</p>
          <p className="mt-1 text-corps-2 text-texte-2 break-words">{this.state.erreur.message}</p>
          <button
            type="button"
            className="mt-4 min-h-11 rounded-controle bg-surface-2 px-5 text-corps-2 font-semibold active:scale-[0.97] transition-transform duration-[var(--duree-appui)]"
            onClick={() => this.setState({ erreur: null })}
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }
}

type Params = { params: Record<string, string | undefined> };
function Definitif({ nom, titre, sousTitre, params }: Params & { nom: string; titre: string; sousTitre?: string }) {
  const Ecran = ecran(nom);
  const [chemin] = useLocation();
  return Ecran ? (
    <LimiteErreur cle={chemin}>
      <Ecran params={params} />
    </LimiteErreur>
  ) : (
    <Provisoire titre={titre} sousTitre={sousTitre} />
  );
}

/** Mémoire du défilement par route : le retour arrière (et un changement d'onglet) retrouve la position. */
function useMemoireDefilement() {
  const [chemin] = useLocation();
  const recherche = useSearch();
  const cle = `${chemin}?${recherche}`;
  const positions = useRef(new Map<string, number>());
  const courante = useRef(cle);
  const restaure = useRef(false);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    let attente = 0;
    const surDefilement = () => {
      if (restaure.current || attente) return;
      attente = requestAnimationFrame(() => {
        attente = 0;
        positions.current.set(courante.current, window.scrollY);
      });
    };
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => window.removeEventListener("scroll", surDefilement);
  }, []);

  useLayoutEffect(() => {
    if (courante.current === cle) return;
    courante.current = cle;
    restaure.current = true;
    const cible = positions.current.get(cle) ?? 0;
    window.scrollTo(0, cible);
    // le contenu peut arriver après le premier rendu : on retente une fois à l'image suivante
    requestAnimationFrame(() => {
      if (cible && window.scrollY !== cible) window.scrollTo(0, cible);
      requestAnimationFrame(() => (restaure.current = false));
    });
  }, [cle]);
}

function Coque() {
  const [chemin] = useLocation();
  useMemoireDefilement();
  const aujourdhui = useAujourdhui();
  const atelier = useAtelier();
  const alerte = Boolean(aujourdhui.data?.alertes.some((a) => a.niveau === "grave"));
  const vivant = Boolean(atelier.data?.en_cours.some((s) => s.vivante));
  const pleinEcran = /^\/(video\/|fabrication\/|sessions\/[^/]+)/.test(chemin);
  return (
    <>
      <Switch>
        <Route path="/">{(p) => <Definitif nom="Aujourdhui" titre="Aujourd'hui" sousTitre={jourLong(new Date())} params={p} />}</Route>
        <Route path="/videos">{(p) => <Definitif nom="Videos" titre="Vidéos" params={p} />}</Route>
        <Route path="/videos/:etape">{(p) => <Definitif nom="Videos" titre="Vidéos" params={p} />}</Route>
        <Route path="/idees">{(p) => <Definitif nom="Idees" titre="Idées" params={p} />}</Route>
        <Route path="/sessions">{(p) => <Definitif nom="Sessions" titre="Sessions" params={p} />}</Route>
        <Route path="/sessions/:id">{(p) => <Definitif nom="Session" titre="Session" params={p} />}</Route>
        <Route path="/stats">{(p) => <Definitif nom="Stats" titre="Stats" params={p} />}</Route>
        <Route path="/stats/:pseudo">{(p) => <Definitif nom="Compte" titre="Compte" params={p} />}</Route>
        <Route path="/video/:chaine/:dossier">{(p) => <Definitif nom="Video" titre="Vidéo" params={p} />}</Route>
        <Route path="/fabrication/:code">{(p) => <Definitif nom="Fabrication" titre="Fabrication" params={p} />}</Route>
        {/* anciennes routes (v1) : alertes, liens enregistrés */}
        <Route path="/file">
          <Redirect to="/videos/programmees" replace />
        </Route>
        <Route path="/file/:sous">{(p) => <Redirect to={ANCIENNES_ETAPES[p.sous ?? ""] ?? "/videos/programmees"} replace />}</Route>
        <Route path="/atelier">
          <Redirect to="/sessions" replace />
        </Route>
        <Route path="/atelier/:id">{(p) => <Redirect to={`/sessions/${p.id}`} replace />}</Route>
        <Route path="/comptes">
          <Redirect to="/stats" replace />
        </Route>
        <Route path="/comptes/:pseudo">{(p) => <Redirect to={`/stats/${p.pseudo}`} replace />}</Route>
        <Route path="/idees/:chaine">{(p) => <Redirect to={`/idees?c=${p.chaine}`} replace />}</Route>
        <Route path="/demo-ui" component={Demo} />
        <Route>
          <Redirect to="/" replace />
        </Route>
      </Switch>
      <BarreOnglets chemin={chemin} alerte={alerte} vivant={vivant} masquee={pleinEcran} />
    </>
  );
}

export default function App() {
  const client = useQueryClient();
  // Tout ce qui est visible au démarrage est préchargé : changer d'onglet n'affiche jamais de chargement.
  useEffect(() => {
    precharger(client);
  }, [client]);
  useFluxAtelier();
  return (
    <Router hook={useHashChemin} searchHook={useHashRecherche} hrefs={useHashChemin.hrefs}>
      <Coque />
    </Router>
  );
}
