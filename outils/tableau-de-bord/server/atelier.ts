import { configProduction, libelleDe, nomsChaines } from "./chaines.ts";
import { mesurerMachine } from "./machine.ts";
import { enCours, toutesLesSessions } from "./sessions.ts";
import { verrous } from "./pont.ts";
import { auj } from "./util.ts";
import type { EtatAtelier } from "../shared/types.ts";

export async function etatAtelier(): Promise<EtatAtelier> {
  const [sessions, machines, v, prod, noms] = await Promise.all([toutesLesSessions(), mesurerMachine(), verrous(), configProduction(), nomsChaines()]);
  const aujourdhui = auj();
  const fabricables = await Promise.all(
    Object.entries(prod.chaines).map(async ([nom, c]) => ({
      nom,
      libelle: noms.find((n) => n.nom === nom)?.libelle ?? (await libelleDe(nom)),
      en_pause: !!c.a_partir_du && c.a_partir_du > aujourdhui,
    })),
  );
  return {
    maj: new Date().toISOString(),
    en_cours: sessions.filter(enCours),
    historique: sessions.filter((s) => !enCours(s)).slice(0, 300),
    machines,
    production: { en_cours: v.production, chaines_fabricables: fabricables },
  };
}
