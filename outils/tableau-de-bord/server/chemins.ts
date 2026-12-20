import { join, relative, resolve, sep } from "node:path";
import { RACINE } from "./config.ts";

const RE_CHAINE = /^[a-z0-9-]+$/;
const RE_DOSSIER = /^[A-Za-z0-9._-]+$/;
const RE_PSEUDO = /^[A-Za-z0-9._]+$/;

export function chaineValide(s: string): boolean {
  return RE_CHAINE.test(s);
}
export function dossierValide(s: string): boolean {
  return RE_DOSSIER.test(s) && !s.includes("..");
}
export function pseudoValide(s: string): boolean {
  return RE_PSEUDO.test(s);
}

export function sousRacine(p: string): boolean {
  const r = resolve(p);
  return r === RACINE || r.startsWith(RACINE + sep);
}

export function dossierChaine(chaine: string): string | null {
  if (!chaineValide(chaine)) return null;
  const p = join(RACINE, "chaines", chaine);
  return sousRacine(p) ? p : null;
}

export function dossierEpisode(chaine: string, dossier: string): string | null {
  const c = dossierChaine(chaine);
  if (!c || !dossierValide(dossier)) return null;
  const p = join(c, "episodes", dossier);
  return sousRacine(p) ? p : null;
}

export function relatifRacine(p: string): string {
  const r = relative(RACINE, p);
  return r.startsWith("..") ? p : r;
}
