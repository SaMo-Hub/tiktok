import { queryOptions, useQuery, type QueryClient } from "@tanstack/react-query";
import type {
  EtatAtelier,
  EtatAujourdhui,
  EtatComptes,
  EtatFile,
  Evenement,
  EpisodeAtelier,
  FicheVideo,
  ListeIdees,
  ResumeChaine,
  Session,
} from "@shared/types";
import { obtenir } from "./api";

/** Détail d'une session : l'en-tête + le fil d'événements (le flux SSE ajoute les suivants). */
export interface DetailSession {
  session: Session;
  evenements: Evenement[];
}

export const cles = {
  aujourdhui: ["aujourdhui"] as const,
  file: ["file"] as const,
  atelier: ["atelier"] as const,
  idees: ["idees"] as const,
  comptes: ["comptes"] as const,
  chaines: ["chaines"] as const,
  fabrication: ["fabrication"] as const,
  video: (chaine: string, dossier: string) => ["video", chaine, dossier] as const,
  session: (id: string) => ["session", id] as const,
};

const enc = encodeURIComponent;

export const optionsAujourdhui = queryOptions({
  queryKey: cles.aujourdhui,
  queryFn: ({ signal }) => obtenir<EtatAujourdhui>("/api/aujourdhui", signal),
  refetchInterval: 30_000,
});
export const optionsFile = queryOptions({
  queryKey: cles.file,
  queryFn: ({ signal }) => obtenir<EtatFile>("/api/file", signal),
});
export const optionsAtelier = queryOptions({
  queryKey: cles.atelier,
  queryFn: ({ signal }) => obtenir<EtatAtelier>("/api/atelier", signal),
  refetchInterval: 20_000,
});
export const optionsIdees = queryOptions({
  queryKey: cles.idees,
  queryFn: ({ signal }) => obtenir<ListeIdees[]>("/api/idees", signal),
});
export const optionsComptes = queryOptions({
  queryKey: cles.comptes,
  queryFn: ({ signal }) => obtenir<EtatComptes>("/api/comptes", signal),
});

export const optionsChaines = queryOptions({
  queryKey: cles.chaines,
  queryFn: ({ signal }) => obtenir<ResumeChaine[]>("/api/chaines", signal),
  refetchInterval: 30_000,
  retry: false,
});
/** Épisodes d'atelier : un tableau, ou `{ episodes: [...] }` selon la version du serveur. */
export const optionsFabrication = queryOptions({
  queryKey: cles.fabrication,
  queryFn: async ({ signal }) => {
    const brut = await obtenir<EpisodeAtelier[] | { episodes?: EpisodeAtelier[] }>("/api/fabrication", signal);
    return Array.isArray(brut) ? brut : (brut.episodes ?? []);
  },
  refetchInterval: 20_000,
  retry: false,
});

/** Les requêtes préchargées à l'ouverture : changer d'onglet n'affiche jamais de chargement. */
export function precharger(client: QueryClient): void {
  void client.prefetchQuery(optionsAujourdhui);
  void client.prefetchQuery(optionsFile);
  void client.prefetchQuery(optionsAtelier);
  void client.prefetchQuery(optionsIdees);
  void client.prefetchQuery(optionsComptes);
  void client.prefetchQuery(optionsChaines);
  void client.prefetchQuery(optionsFabrication);
}

export const useAujourdhui = () => useQuery(optionsAujourdhui);
export const useFile = () => useQuery(optionsFile);
export const useAtelier = () => useQuery(optionsAtelier);
export const useIdees = () => useQuery(optionsIdees);
export const useComptes = () => useQuery(optionsComptes);
export const useFabrication = () => useQuery(optionsFabrication);

export const useFicheVideo = (chaine: string, dossier: string) =>
  useQuery({
    queryKey: cles.video(chaine, dossier),
    queryFn: ({ signal }) => obtenir<FicheVideo>(`/api/episodes/${enc(chaine)}/${enc(dossier)}`, signal),
    enabled: Boolean(chaine && dossier),
  });

export const useSession = (id: string) =>
  useQuery({
    queryKey: cles.session(id),
    queryFn: ({ signal }) => obtenir<DetailSession>(`/api/sessions/${enc(id)}`, signal),
    enabled: Boolean(id),
  });
