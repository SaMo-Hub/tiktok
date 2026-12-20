/** Dates de la file : conversions Europe/Paris sans dépendre du fuseau du téléphone. */
import { cleJour, heure, jourCourt, jourSection } from "../../lib/format";

const FUSEAU = "Europe/Paris";
const fDecalage = new Intl.DateTimeFormat("en", { timeZone: FUSEAU, timeZoneName: "longOffset" });

/** Décalage de Paris à un instant donné, au format ISO (« +01:00 »). */
function decalage(instant: Date): string {
  const nom = fDecalage.formatToParts(instant).find((p) => p.type === "timeZoneName")?.value ?? "GMT";
  const m = nom.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!m) return "+00:00";
  return `${m[1]}${m[2].padStart(2, "0")}:${m[3] ?? "00"}`;
}

/** « 2026-12-19 » + « 17:00 » (heure de Paris) → ISO avec fuseau, ou null si illisible. */
export function parisVersIso(date: string, hhmm: string): string | null {
  const d = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const h = hhmm.match(/^(\d{1,2}):(\d{2})/);
  if (!d || !h) return null;
  const naif = Date.UTC(Number(d[1]), Number(d[2]) - 1, Number(d[3]), Number(h[1]), Number(h[2]));
  const dec1 = decalage(new Date(naif));
  const signe = dec1.startsWith("-") ? -1 : 1;
  const minutes = (Number(dec1.slice(1, 3)) * 60 + Number(dec1.slice(4, 6))) * signe;
  const instant = new Date(naif - minutes * 60_000);
  const dec2 = decalage(instant);
  return `${date}T${h[1].padStart(2, "0")}:${h[2]}:00${dec2}`;
}

/** Jour civil « AAAA-MM-JJ » décalé de n jours. */
export function ajouterJours(cle: string, n: number): string {
  const [a, m, j] = cle.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, j + n)).toISOString().slice(0, 10);
}

/** « Aujourd'hui · 17:00 », « Demain · 17:00 », « dimanche 20 déc. · 17:00 ». */
export function libelleCreneau(iso: string): string {
  const { gras } = jourSection(iso);
  if (gras === "Aujourd'hui," || gras === "Demain,") return `${gras.replace(",", "")} · ${heure(iso)}`;
  return `${gras.replace(",", "")} ${jourCourt(iso)} · ${heure(iso)}`;
}

/** Fin de phrase d'un toast : « à 17:00 » aujourd'hui, sinon « le 19 déc. à 17:00 ». */
export function quand(iso: string): string {
  return cleJour(iso) === cleJour() ? `à ${heure(iso)}` : `le ${jourCourt(iso)} à ${heure(iso)}`;
}

/** Épisode ou créneau dans le futur ? */
export function dansLeFutur(iso: string): boolean {
  return Date.parse(iso) > Date.now();
}
