import type { Action, Tache } from "@shared/types";

/** Erreur lisible en français, avec le statut HTTP quand il y en a un (0 = serveur injoignable). */
export class ErreurApi extends Error {
  statut: number;
  constructor(message: string, statut = 0) {
    super(message);
    this.name = "ErreurApi";
    this.statut = statut;
  }
}

const MESSAGES_STATUT: Record<number, string> = {
  400: "La demande est incorrecte.",
  403: "Accès refusé : ouvre la Régie depuis le réseau Tailscale.",
  404: "Introuvable : la Régie n'a pas cette donnée.",
  409: "Le Mac vient de changer cette donnée : recharge puis recommence.",
  423: "La production tourne : la liste est verrouillée pour l'instant.",
  500: "Erreur sur le Mac. Regarde le journal de la Régie.",
  502: "Le serveur de la Régie ne répond pas. Vérifie qu'il tourne sur le Mac.",
  503: "La Régie est occupée. Réessaie dans un instant.",
};

const MESSAGE_RESEAU = "Impossible de joindre la Régie. Vérifie que le Mac est allumé et que Tailscale est actif.";

async function lire<T>(reponse: Response): Promise<T> {
  if (!reponse.ok) {
    let message: string | undefined;
    try {
      const corps = (await reponse.json()) as { erreur?: string };
      message = corps.erreur;
    } catch {
      /* corps vide ou pas du JSON */
    }
    throw new ErreurApi(message ?? MESSAGES_STATUT[reponse.status] ?? `Erreur ${reponse.status}.`, reponse.status);
  }
  if (reponse.status === 204) return undefined as T;
  try {
    return (await reponse.json()) as T;
  } catch {
    throw new ErreurApi("Réponse illisible du serveur.", reponse.status);
  }
}

async function appeler<T>(chemin: string, init?: RequestInit): Promise<T> {
  let reponse: Response;
  try {
    reponse = await fetch(chemin, init);
  } catch {
    throw new ErreurApi(MESSAGE_RESEAU);
  }
  return lire<T>(reponse);
}

export function obtenir<T>(chemin: string, signal?: AbortSignal): Promise<T> {
  return appeler<T>(chemin, { headers: { Accept: "application/json" }, signal });
}

/** POST JSON. L'en-tête X-Regie est exigé par le serveur sur toute requête qui écrit. */
export function envoyer<T>(chemin: string, corps?: unknown, methode: "POST" | "PUT" | "DELETE" = "POST"): Promise<T> {
  return appeler<T>(chemin, {
    method: methode,
    headers: { "Content-Type": "application/json", Accept: "application/json", "X-Regie": "1" },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
}

const attendre = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));
const DELAI_MAX_TACHE_MS = 4 * 60 * 1000;

/**
 * Lance une action (Buffer, pause…) puis interroge la tâche chaque seconde.
 * Résout avec la tâche terminée ; rejette avec le message du Mac si elle échoue.
 */
export async function lancerAction(action: Action): Promise<Tache> {
  const reponse = await envoyer<{ tache: string | Tache }>("/api/actions", action);
  const id = typeof reponse.tache === "string" ? reponse.tache : reponse.tache.id;
  let derniere: Tache | null = typeof reponse.tache === "string" ? null : reponse.tache;
  const limite = Date.now() + DELAI_MAX_TACHE_MS;
  for (;;) {
    if (derniere && derniere.etat !== "en_cours") break;
    if (Date.now() > limite) throw new ErreurApi("Buffer met trop de temps à répondre. Regarde la file avant de recommencer.");
    await attendre(1000);
    derniere = await obtenir<Tache>(`/api/taches/${encodeURIComponent(id)}`);
  }
  if (derniere.etat === "erreur") throw new ErreurApi(derniere.message ?? "L'action a échoué sur le Mac.");
  return derniere;
}

/** Texte d'erreur affichable dans un toast, quelle que soit la forme de l'erreur. */
export function messageErreur(e: unknown): string {
  if (e instanceof Error && e.message) return e.message;
  return "Une erreur est survenue.";
}
