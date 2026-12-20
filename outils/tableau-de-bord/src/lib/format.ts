/** Formats fr-FR en Europe/Paris. Aucune date n'est affichée sans passer par ici. */

const FUSEAU = "Europe/Paris";

const fHeure = new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const fJourCourt = new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU, day: "numeric", month: "short" });
const fJourSemaine = new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU, weekday: "long" });
const fJourLong = new Intl.DateTimeFormat("fr-FR", { timeZone: FUSEAU, weekday: "long", day: "numeric", month: "long" });
const fCle = new Intl.DateTimeFormat("fr-CA", { timeZone: FUSEAU });
const fNombre = new Intl.NumberFormat("fr-FR");
const fArgent = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type EntreeDate = string | number | Date;

/** « AAAA-MM-JJ » seul = un jour civil ; on le place à midi UTC pour qu'il tombe le même jour à Paris. */
function versDate(d: EntreeDate): Date {
  if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) return new Date(`${d}T12:00:00Z`);
  return d instanceof Date ? d : new Date(d);
}

/** Clé de jour « AAAA-MM-JJ » à Paris. */
export function cleJour(d: EntreeDate = new Date()): string {
  return fCle.format(versDate(d));
}

function numeroJour(cle: string): number {
  const [a, m, j] = cle.split("-").map(Number);
  return Date.UTC(a, m - 1, j) / 86_400_000;
}

/** « 17:00 », comme Buffer. */
export function heure(d: EntreeDate): string {
  return fHeure.format(versDate(d));
}

/** « 18 déc. » */
export function jourCourt(d: EntreeDate): string {
  return fJourCourt.format(versDate(d));
}

/** « vendredi 18 décembre » */
export function jourLong(d: EntreeDate): string {
  return fJourLong.format(versDate(d));
}

/** « 18 déc., 17:00 » */
export function dateHeure(d: EntreeDate): string {
  return `${jourCourt(d)}, ${heure(d)}`;
}

/** Titre de section façon Buffer : « Aujourd'hui, » en gras + « 18 déc. » en gris. */
export function jourSection(d: EntreeDate): { gras: string; gris: string } {
  const ecart = numeroJour(cleJour(d)) - numeroJour(cleJour(new Date()));
  const gris = jourCourt(d);
  if (ecart === 0) return { gras: "Aujourd'hui,", gris };
  if (ecart === 1) return { gras: "Demain,", gris };
  if (ecart === -1) return { gras: "Hier,", gris };
  return { gras: `${fJourSemaine.format(versDate(d))},`, gris };
}

/** « 45 s », « 3 min », « 1 h 12 ». */
export function duree(secondes: number): string {
  const s = Math.max(0, Math.round(secondes));
  if (s < 60) return `${s} s`;
  const minutes = Math.round(s / 60);
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
}

/** « 12 345 » (espace fine insécable). */
export function nombre(n: number): string {
  return fNombre.format(n);
}

/** « 950 », « 12,5 k », « 1,2 M ». */
export function nombreCourt(n: number): string {
  const a = Math.abs(n);
  const abrege = (v: number, suffixe: string) => `${(Math.round(v * 10) / 10).toString().replace(".", ",")} ${suffixe}`;
  if (a < 1000) return nombre(n);
  if (a < 1_000_000) return abrege(n / 1000, "k");
  return abrege(n / 1_000_000, "M");
}

/** « 1,84 $ » ; « ≈ 1,84 $ » quand le montant est estimé. */
export function argent(usd: number, estime = false): string {
  return `${estime ? "≈ " : ""}${fArgent.format(usd)} $`;
}

/** « il y a 3 min ». */
export function relatif(d: EntreeDate, maintenant: number = Date.now()): string {
  const s = Math.round((maintenant - versDate(d).getTime()) / 1000);
  if (s < 45) return "à l'instant";
  const min = Math.round(s / 60);
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const j = Math.round(h / 24);
  if (j === 1) return "hier";
  return `il y a ${j} j`;
}
