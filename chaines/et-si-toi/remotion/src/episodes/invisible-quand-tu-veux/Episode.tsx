import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-10-28-invisible-quand-tu-veux/words.json";
import plan from "../../../../episodes/2026-10-28-invisible-quand-tu-veux/scenes.json";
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
const motT = (id: string, i: number) => mots.filter((x) => x.scene === id)[i]?.start ?? debut(id);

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
  photo: (p) => <P.PhotoPlan {...p} />,
  salon: (p) => <P.SalonPlan {...p} />,
  jour1: (p) => <P.CarteJour {...p} n={1} />,
  reunion: (p) => <P.Reunion {...p} />,
  porte: (p) => <P.PortePlan {...p} />,
  rue: (p) => <P.RuePlan {...p} />,
  jour12: (p) => <P.CarteJour {...p} n={12} />,
  canape: (p) => <P.CanapePlan {...p} />,
  stagiaire: (p) => <P.Stagiaire {...p} />,
  table: (p) => <P.TablePlan {...p} />,
  telephone: (p) => <P.Telephone {...p} />,
  cerveau: (p) => <P.Cerveau {...p} />,
  jour40: (p) => <P.CarteJour {...p} n={40} />,
  cri: (p) => <P.Cri {...p} />,
  photoFin: (p) => <P.PhotoFin {...p} />,
};

// Jour affiché : « ? » avant la carte JOUR 1.
const JOURS: [number, string][] = [[0, "?"], [debut("s03"), "1"], [debut("s07"), "12"], [debut("s12"), "40"]];
const jour = (t: number) => JOURS.filter(([at]) => t >= at).pop()![1];

// « On pense à toi » : chute par paliers à partir du stagiaire (0,5 s par palier).
const PALIERS: [number, number][] = [
  [motT("s08b", 5), 61],
  [motT("s09", 7), 34],
  [motT("s10", 3), 12],
  [motT("s11", 13), 3],
  [motT("s13c", 0), 1],
  [motT("s14b", 8), 0],
];
const pense = (t: number) => {
  let v = 100;
  for (const [at, cible] of PALIERS) if (t >= at) v = interpolate(t, [at, at + 0.5], [v, cible], { extrapolateRight: "clamp" });
  return v;
};

const PULSES_JOUR = JOURS.slice(1).map(([at]) => at);
const PULSES_PENSE = PALIERS.map(([at]) => at);

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

const pulseDe = (t: number, liste: number[]) => {
  const at = liste.filter((x) => t >= x).pop();
  return at === undefined ? 0 : interpolate(t - at, [0, 0.08, 0.4], [0, 1, 0], { extrapolateRight: "clamp" });
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const courante = timings.scenes.find((s) => t >= s.start && t < s.end);
  const pct = pense(t);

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

      {courante && (
        <Bandeau
          lignes={[
            { label: "JOUR", value: jour(t), pulse: pulseDe(t, PULSES_JOUR) },
            { label: "ON PENSE À TOI", value: `${Math.round(pct)} %`, color: pct >= 50 ? C.cyan : C.moins, pulse: pulseDe(t, PULSES_PENSE) },
          ]}
        />
      )}

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* piste plus douce que Sneaky Snitch (-20,4 contre -17,5 LUFS) : volumes relevés d'autant */}
      <Musique src="music/floating-cities.mp3" mots={mots} duree={timings.duration} sous={0.105} creux={0.185} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]> }> = ({ Plan, d, s, m }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} />;
};
