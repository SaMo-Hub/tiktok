import { useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { EtatComptes, FicheCompte } from "@shared/types";
import { cleJour } from "../../lib/format";
import { useComptes } from "../../lib/requetes";
import { donneesDemo } from "./demo";

const enc = encodeURIComponent;

/** Mode démo (`?demo=1`) : chiffres d'exemple fabriqués en mémoire, rien n'est lu ni écrit ailleurs. */
export function useDemo(): boolean {
  return new URLSearchParams(useSearch()).has("demo");
}

/** Données des comptes : le relevé réel, ou les données d'exemple en mode démo. */
export function useDonneesComptes() {
  const demo = useDemo();
  const reel = useComptes();
  const factice = useQuery({ queryKey: ["comptes-demo"], queryFn: async () => donneesDemo(), staleTime: Infinity, enabled: demo });
  return { demo, q: demo ? factice : reel, data: (demo ? factice.data : reel.data) as EtatComptes | undefined };
}

export const lienCompte = (pseudo: string, demo: boolean) => `/stats/${enc(pseudo)}${demo ? "?demo=1" : ""}`;

/** « Ville absurde », « Ne publie plus (…) » à partir du champ libre du suivi. */
export function libelleSerie(brut: string | null): string {
  if (!brut) return "Aucune série";
  const m = brut.match(/^([a-z0-9-]+)(.*)$/);
  if (!m) return brut;
  const [, slug, reste] = m;
  const propre = (t: string) => t.replace(/-/g, " ");
  if (slug === "rien") return `Ne publie plus${propre(reste)}`;
  const nom = propre(slug);
  return `${nom.charAt(0).toUpperCase()}${nom.slice(1)}${propre(reste)}`;
}

const fMoisAnnee = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", month: "long", year: "numeric" });
const fMois = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", month: "long" });
const fJourMois = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "long", year: "numeric" });
const midi = (iso: string) => new Date(`${iso}T12:00:00Z`);

/** « entre mars et juin 2027 », « en juin 2027 »… */
export function fourchette(a: FicheCompte["arrivee_abonnes"], atteint: boolean): string {
  if (atteint) return "objectif atteint";
  if (!a || (!a.tot && !a.tard)) return "pas assez de croissance pour estimer";
  const tot = a.tot ?? a.tard!;
  const tard = a.tard ?? a.tot!;
  const [y1, y2] = [tot.slice(0, 4), tard.slice(0, 4)];
  const [m1, m2] = [tot.slice(0, 7), tard.slice(0, 7)];
  if (m1 === m2) return `en ${fMoisAnnee.format(midi(tot))}`;
  if (y1 === y2) return `entre ${fMois.format(midi(tot))} et ${fMoisAnnee.format(midi(tard))}`;
  return `entre ${fMoisAnnee.format(midi(tot))} et ${fMoisAnnee.format(midi(tard))}`;
}

export const jourMoisAnnee = (iso: string) => fJourMois.format(midi(iso));

/** Nombre de jours entre deux « AAAA-MM-JJ ». */
export function ecartJours(a: string, b: string): number {
  return Math.round((midi(b).getTime() - midi(a).getTime()) / 86_400_000);
}
export function plusJours(iso: string, n: number): string {
  const d = midi(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export const aujourdhuiCle = () => cleJour(new Date());

const fDecimal = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });
export const decimal = (n: number) => fDecimal.format(n);

/** Variation affichée : « +327 », « −12 », « 0 ». */
export function signe(n: number): string {
  if (n === 0) return "0";
  return `${n > 0 ? "+" : "−"}${fDecimal.format(Math.abs(n))}`;
}

/** Série en cours d'un compte sans « (…) » pour le sous-titre court. */
export function serieCourte(brut: string | null): string {
  return libelleSerie(brut);
}

/** Au-delà de ce délai, une date d'arrivée n'a plus de sens. */
export const HORIZON_JOURS = 365 * 3;

/** Vrai si la fourchette d'arrivée dépasse 3 ans (ou n'existe pas alors que le rythme est positif mais minuscule). */
export function arriveeLointaine(a: FicheCompte["arrivee_abonnes"]): boolean {
  if (!a) return false;
  const dates = [a.tot, a.tard].filter((d): d is string => Boolean(d));
  if (dates.length === 0) return false;
  const limite = plusJours(aujourdhuiCle(), HORIZON_JOURS);
  return dates.some((d) => d > limite);
}

/** Rythme actuel retenu (abonnés / jour) : le meilleur des deux, ou null s'il est nul. */
export function rythmeActuel(c: FicheCompte): number | null {
  const r = Math.max(c.gain_jour_7 ?? 0, c.gain_jour_30 ?? 0);
  return r > 0 ? r : null;
}

/** Abonnés par jour pour atteindre l'objectif à une date ; null si la date est passée. */
export function rythmeNecessaire(abonnes: number, objectif: number, jours: number): number | null {
  if (jours <= 0) return null;
  return Math.ceil((Math.max(0, objectif - abonnes) / jours) * 10) / 10;
}

/** Date de dernière mesure sûre : le serveur peut renvoyer un horodatage mal formé, on garde le dernier ISO valide. */
export function dateMesure(brut: string | null): Date | null {
  if (!brut) return null;
  const m = [...brut.matchAll(/\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?)?/g)].pop();
  if (!m) return null;
  const d = new Date(m[0]);
  return Number.isNaN(d.getTime()) ? null : d;
}
