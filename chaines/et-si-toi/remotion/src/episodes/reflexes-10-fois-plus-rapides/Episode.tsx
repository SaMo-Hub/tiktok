import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-10-28-reflexes-10-fois-plus-rapides/words.json";
import plan from "../../../../episodes/2026-10-28-reflexes-10-fois-plus-rapides/scenes.json";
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
  ballon: (p) => <P.BallonPlan {...p} />,
  attrape: (p) => <P.Attrape {...p} />,
  jauge: (p) => <P.Jauge {...p} />,
  seconde: (p) => <P.CarteChrono {...p} unite="SECONDE" />,
  telephone: (p) => <P.TelephonePlan {...p} />,
  mouche: (p) => <P.Mouche {...p} />,
  velo: (p) => <P.VeloPlan {...p} />,
  intouchable: (p) => <P.Intouchable {...p} />,
  minute: (p) => <P.CarteChrono {...p} unite="MINUTE" />,
  collegue: (p) => <P.Collegue {...p} />,
  dalles: (p) => <P.Dalles {...p} />,
  phrases: (p) => <P.Phrases {...p} />,
  heure: (p) => <P.CarteChrono {...p} unite="HEURE" />,
  film: (p) => <P.Film {...p} />,
  repas: (p) => <P.Repas {...p} />,
  lent: (p) => <P.Lent {...p} />,
  arret: (p) => <P.Arret {...p} />,
  frere: (p) => <P.Frere {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

// Échelle de temps affichée : ce que vivent les autres / ce que tu vis.
const ECHELLES: [number, string, string][] = [
  [0, "0,3 s", "3 s"],
  [debut("c1"), "1 s", "10 s"],
  [debut("c2"), "1 min", "10 min"],
  [debut("c3"), "1 h", "10 h"],
  [debut("s15"), "0,3 s", "3 s"],
];
const echelle = (t: number) => ECHELLES.filter(([at]) => t >= at).pop()!;
const PULSES = ECHELLES.slice(1).map(([at]) => at);
const pulseDe = (t: number) => {
  const at = PULSES.filter((x) => t >= x).pop();
  return at === undefined ? 0 : interpolate(t - at, [0, 0.08, 0.4], [0, 1, 0], { extrapolateRight: "clamp" });
};
// Le chiffre « pour toi » passe au rouge quand le pouvoir devient un fardeau (à partir de la minute).
const couleurToi = (t: number) => (t >= debut("c2") && t < debut("s15") ? C.moins : C.jaune);

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [, autres, toi] = echelle(t);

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
          { label: "LES AUTRES", value: autres, pulse: pulseDe(t) },
          { label: "POUR TOI", value: toi, color: couleurToi(t), pulse: pulseDe(t) },
        ]}
      />

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* piste à -18,8 LUFS (Sneaky Snitch : -17,5) : volumes relevés d'autant */}
      <Musique src="music/investigations.mp3" mots={mots} duree={timings.duration} sous={0.089} creux={0.158} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]> }> = ({ Plan, d, s, m }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} />;
};
