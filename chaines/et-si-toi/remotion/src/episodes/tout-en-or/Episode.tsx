import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau, fmt } from "../../ui/Bandeau";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-10-29-tout-en-or/words.json";
import plan from "../../../../episodes/2026-10-29-tout-en-or/scenes.json";
import * as P from "./Plans";

const SLUG = plan.slug;
const mots = timings.words as Mot[];
export const DUREE = Math.ceil(timings.duration * FPS);

type Scene = { id: string; shot: string; text: string; pause: number; voice?: object };
const scenes = plan.scenes as Scene[];

const tm = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return s;
};
const debut = (id: string) => tm(id).start;
const fin = (id: string) => tm(id).end;
const motA = (id: string, i: number) => mots.filter((x) => x.scene === id)[i].start;

// Les scènes consécutives qui partagent un même « shot » forment un seul plan continu.
type Groupe = { shot: string; ids: string[] };
const GROUPES: Groupe[] = scenes.reduce<Groupe[]>((acc, sc) => {
  const last = acc[acc.length - 1];
  if (last && last.shot === sc.shot) last.ids.push(sc.id);
  else acc.push({ shot: sc.shot, ids: [sc.id] });
  return acc;
}, []);

type Rendu = React.FC<P.PlanProps>;
const PLANS: Record<string, Rendu> = {
  pomme: (p) => <P.PommePlan {...p} />,
  mains: (p) => <P.Mains {...p} />,
  touche: (p) => <P.Touche {...p} />,
  riche: (p) => <P.Riche {...p} />,
  loyer: (p) => <P.Loyer {...p} />,
  interdit1: (p) => <P.Interdit {...p} id="c1" n={1} motIdx={3} icone="manger" />,
  tartine: (p) => <P.TartinePlan {...p} />,
  soupe: (p) => <P.Soupe {...p} />,
  faim: (p) => <P.Faim {...p} />,
  interdit2: (p) => <P.Interdit {...p} id="c2" n={2} motIdx={3} icone="main" />,
  banquier: (p) => <P.Banquier {...p} />,
  dos: (p) => <P.Dos {...p} />,
  interdit3: (p) => <P.Interdit {...p} id="c3" n={3} motIdx={4} icone="calin" />,
  soeur: (p) => <P.Soeur {...p} />,
  seul: (p) => <P.Seul {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

// Bandeau : ta fortune grimpe à chaque objet touché ; les interdits s'accumulent.
const PALIERS: [number, number][] = [
  [motA("s01b", 2) + 0.4, 400_037],
  [motA("s03", 1) + 0.1, 700_000],
  [motA("s03", 3) + 0.1, 4_100_000],
  [motA("s03", 5) + 0.2, 4_300_000],
  [motA("s04", 5) + 0.1, 12_000_000],
];
const fortune = (t: number) => {
  let v = 37;
  for (const [at, cible] of PALIERS) v = interpolate(t, [at, at + 0.5], [v, cible], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return v;
};
const euros = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(1).replace(/\.0$/, "").replace(".", ",")} M€` : `${fmt(v)} €`);
const INTERDITS = [motA("c1", 3), motA("c2", 3), motA("c3", 4)];
const pulse = (t: number, instants: number[]) =>
  Math.max(0, ...instants.map((a) => interpolate(t - a, [0, 0.08, 0.4], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const n = INTERDITS.filter((a) => t >= a).length;

  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      {GROUPES.map((g) => {
        const from = Math.round(debut(g.ids[0]) * FPS);
        const dur = Math.max(1, Math.round(fin(g.ids[g.ids.length - 1]) * FPS) - from);
        const s = Object.fromEntries(g.ids.map((id) => [id, Math.round(debut(id) * FPS) - from]));
        const m = Object.fromEntries(
          g.ids.map((id) => [id, mots.filter((x) => x.scene === id).map((x) => Math.round(x.start * FPS) - from)]),
        );
        const Plan = PLANS[g.shot];
        return (
          <Sequence key={g.ids[0]} from={from} durationInFrames={dur} name={`${g.ids.join("+")} ${g.shot}`}>
            <PlanCourant Plan={Plan} d={dur} s={s} m={m} />
          </Sequence>
        );
      })}

      <Bandeau
        lignes={[
          { label: "TA FORTUNE", value: euros(fortune(t)), color: "#FFD45A", pulse: pulse(t, PALIERS.map(([a]) => a + 0.5)) },
          { label: "INTERDITS", value: String(n), color: n ? C.moins : "#8A8A96", pulse: pulse(t, INTERDITS) },
        ]}
      />

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* piste à -21,7 LUFS (Sneaky Snitch : -17,5) : volumes montés d'autant */}
      <Musique src="music/hidden-agenda.mp3" mots={mots} duree={timings.duration} sous={0.125} creux={0.22} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]> }> = ({ Plan, d, s, m }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} />;
};
