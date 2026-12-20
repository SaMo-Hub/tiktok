import { RACINE, config } from "./config.ts";
import { abreger, lancer } from "./util.ts";
import type { Machine } from "../shared/types.ts";

let cache: { t: number; v: Machine[] } | null = null;

export interface Batterie {
  pourcent: number | null;
  secteur: boolean;
}

export async function batterie(): Promise<Batterie | null> {
  const s = await lancer("pmset", ["-g", "batt"], 5000);
  if (!s.includes("InternalBattery")) return null;
  const m = s.match(/(\d+)%/);
  return { pourcent: m ? Number(m[1]) : null, secteur: /AC Power/.test(s) };
}

function dureeS(etime: string): number {
  const m = etime.trim().match(/^(?:(\d+)-)?(?:(\d+):)?(\d+):(\d+)$/);
  if (!m) return 0;
  return (Number(m[1] ?? 0) * 24 + Number(m[2] ?? 0)) * 3600 + Number(m[3]) * 60 + Number(m[4]);
}

export async function mesurerMachine(): Promise<Machine[]> {
  if (cache && Date.now() - cache.t < 5000) return cache.v;
  const [vm, mem, df, bat, ps] = await Promise.all([
    lancer("vm_stat", []),
    lancer("sysctl", ["-n", "hw.memsize"]),
    lancer("df", ["-k", RACINE]),
    batterie(),
    lancer("ps", ["-eo", "pid,etime,command"]),
  ]);
  const taillePage = Number(vm.match(/page size of (\d+) bytes/)?.[1] ?? 16384);
  const pages = (nom: string) => Number(vm.match(new RegExp(`${nom}:\\s+(\\d+)`))?.[1] ?? 0);
  const utilisee = (pages("Pages active") + pages("Pages wired down") + pages("Pages occupied by compressor")) * taillePage;
  const totale = Number(mem.trim()) || 0;
  const l = df.trim().split("\n").pop()?.split(/\s+/) ?? [];
  const totalKo = Number(l[1] ?? 0);
  const libreKo = Number(l[3] ?? 0);
  const rendus: Machine["rendus"] = [];
  for (const ligne of ps.split("\n")) {
    const m = ligne.trim().match(/^(\d+)\s+(\S+)\s+(.*)$/);
    if (!m) continue;
    const cmd = m[3];
    if (!/remotion render|remotion still|Blender|pipeline\//.test(cmd)) continue;
    if (/\bps -eo\b|\bgrep\b|tableau-de-bord/.test(cmd)) continue;
    // les lanceurs (shell de session, silence.sh) répètent la commande du vrai rendu : on ne garde que le rendu
    if (/^(\/bin\/|\/usr\/bin\/)?(ba|z)?sh\b/.test(cmd)) continue;
    // « node ../../node_modules/.bin/remotion render src/index.ts Finale out/… » → « remotion render Finale »
    const lisible = cmd.replace(/^.*?(remotion (?:render|still))\s+\S+\s+(\S+).*$/, "$1 $2");
    rendus.push({ pid: Number(m[1]), commande: abreger(lisible, 80), depuis_s: dureeS(m[2]) });
  }
  const Go = 1024 ** 3;
  const machines: Machine[] = config.machines.map((x) => ({
    id: x.id,
    nom: x.nom,
    en_ligne: true,
    memoire: { utilisee_go: Math.round((utilisee / Go) * 10) / 10, totale_go: Math.round((totale / Go) * 10) / 10 },
    disque: { libre_go: Math.round(((libreKo * 1024) / Go) * 10) / 10, total_go: Math.round(((totalKo * 1024) / Go) * 10) / 10 },
    batterie: bat,
    rendus,
  }));
  cache = { t: Date.now(), v: machines };
  return machines;
}
