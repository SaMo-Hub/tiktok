import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-02-figer-le-temps/words.json";
import plan from "../../../../episodes/2026-11-02-figer-le-temps/scenes.json";
import { AGES, ageAt } from "./age";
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
const fr = (t: number) => Math.round(t * FPS);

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
  fige: (p) => <P.Fige {...p} />,
  poing: (p) => <P.PoingPlan {...p} />,
  bus: (p) => <P.BusPlan {...p} />,
  piege: (p) => <P.Piege {...p} />,
  pause1: (p) => <P.PauseCarte {...p} id="c1" n={1} titre="LES EXAMENS" />,
  revise: (p) => <P.Revise {...p} />,
  diplome: (p) => <P.Diplome {...p} />,
  pause2: (p) => <P.PauseCarte {...p} id="c2" n={2} titre="LE TRAVAIL" />,
  bureau: (p) => <P.BureauPlan {...p} />,
  vole: (p) => <P.Vole {...p} />,
  pause3: (p) => <P.PauseCarte {...p} id="c3" n={3} titre="LE PLUS BEAU MOMENT" />,
  soir: (p) => <P.Soir {...p} />,
  relache: (p) => <P.Relache {...p} />,
  jure: (p) => <P.Jure {...p} />,
  bouscule: (p) => <P.Bouscule {...p} />,
};

// Bandeau : leur âge reste à 20 ans, le tien grimpe à chaque pause.
const SAUTS = AGES.filter((_, i) => i % 2 === 1).map((a) => a[0]);
const pulse = (f: number) => {
  const a = ageAt(f);
  const b = ageAt(f - 2);
  const enCours = a !== b ? 0.6 : 0;
  return Math.max(enCours, ...SAUTS.map((t) => interpolate(f - t, [0, 3, 12], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
};

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const age = Math.floor(ageAt(frame) + 0.001);

  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      {GROUPES.map((g) => {
        const from = fr(debut(g.ids[0]));
        // le dernier plan va jusqu'à la dernière frame (sinon une image noire au point de boucle)
        const dur = g === GROUPES[GROUPES.length - 1] ? DUREE - from : Math.max(1, fr(fin(g.ids[g.ids.length - 1])) - from);
        const s = Object.fromEntries(g.ids.map((id) => [id, fr(debut(id)) - from]));
        const m = Object.fromEntries(g.ids.map((id) => [id, mots.filter((x) => x.scene === id).map((x) => fr(x.start) - from)]));
        const Plan = PLANS[g.shot];
        return (
          <Sequence key={g.ids[0]} from={from} durationInFrames={dur} name={`${g.ids.join("+")} ${g.shot}`}>
            <PlanCourant Plan={Plan} d={dur} s={s} m={m} o={from} />
          </Sequence>
        );
      })}

      <Bandeau
        lignes={[
          { label: "LEUR ÂGE", value: "20 ANS" },
          { label: "TON ÂGE", value: `${age} ANS`, color: age >= 30 ? C.moins : C.jaune, pulse: pulse(frame) },
        ]}
      />

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* Floating Cities à -20,4 LUFS (voir assets/music/CREDITS.md) */}
      <Musique src="music/floating-cities.mp3" mots={mots} duree={timings.duration} sous={0.105} creux={0.185} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number }> = ({ Plan, d, s, m, o }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} o={o} />;
};
