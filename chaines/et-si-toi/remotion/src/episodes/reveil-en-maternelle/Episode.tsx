import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-10-29-reveil-en-maternelle/words.json";
import plan from "../../../../episodes/2026-10-29-reveil-en-maternelle/scenes.json";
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
  classe: (p) => <P.ClassePlan {...p} />,
  mains: (p) => <P.Mains {...p} />,
  tete: (p) => <P.Tete {...p} />,
  lecon1: (p) => <P.Lecon {...p} id="c1" n={1} titre={["TU ES", "UN GÉNIE"]} />,
  tableau: (p) => <P.Tableau {...p} />,
  journal: (p) => <P.Journal {...p} />,
  classes: (p) => <P.Classes {...p} />,
  lecon2: (p) => <P.Lecon {...p} id="c2" n={2} titre={["TU CONNAIS", "LA SUITE"]} />,
  pleure: (p) => <P.Pleure {...p} />,
  pere: (p) => <P.Pere {...p} />,
  mamie: (p) => <P.Mamie {...p} />,
  lecon3: (p) => <P.Lecon {...p} id="c3" n={3} titre={["TU NE PEUX", "RIEN DIRE"]} />,
  previens: (p) => <P.Previens {...p} />,
  convoque: (p) => <P.Convoque {...p} />,
  silence: (p) => <P.Silence {...p} />,
  borde: (p) => <P.Borde {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

// Bandeau : ton corps a 5 ans ; ta tête, « ?? » puis 5 → 30 sur « dans ta tête, tu en as trente ».
const T_TETE = motA("s02b", 7);
const T_TRENTE = motA("s02b", 11);
const T_ROUGE = debut("c3");
const age = (t: number) => {
  if (t < T_TETE) return "??";
  return `${Math.round(interpolate(t, [T_TETE, T_TRENTE], [5, 30], { extrapolateRight: "clamp" }))} ANS`;
};
const pulse = (t: number) => interpolate(t - T_TRENTE, [0, 0.08, 0.4], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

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
          { label: "TON CORPS", value: "5 ANS" },
          { label: "TA TÊTE", value: age(t), color: t >= T_ROUGE ? C.moins : C.jaune, pulse: pulse(t) },
        ]}
      />

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* piste à -15,3 LUFS (Sneaky Snitch : -17,5) : volumes baissés d'autant */}
      <Musique src="music/comfortable-mystery-4.mp3" mots={mots} duree={timings.duration} sous={0.06} creux={0.105} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]> }> = ({ Plan, d, s, m }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} />;
};
