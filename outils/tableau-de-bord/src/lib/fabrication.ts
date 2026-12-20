import type { EpisodeAtelier, Session } from "@shared/types";

/** Ids des sessions qui tournent en ce moment. */
export function idsVivants(sessions: Session[]): Set<string> {
  return new Set(sessions.filter((s) => s.vivante).map((s) => s.id));
}

/** Plus récemment modifié d'abord. La liste « en fabrication » elle-même vient du serveur telle quelle. */
export function parRecence(a: EpisodeAtelier, b: EpisodeAtelier): number {
  return Date.parse(b.modifie_le) - Date.parse(a.modifie_le);
}
