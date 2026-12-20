import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau, fmt } from "../../ui/Bandeau";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-04-message-en-vu/words.json";
import plan from "../../../../episodes/2026-11-04-message-en-vu/scenes.json";
import { cheveux, couleurCheveux, DUREE as D, motG, TOTAL } from "./cheveux";
import * as P from "./Plans";

const SLUG = plan.slug;
const mots = timings.words as Mot[];
export const DUREE = D;

type Scene = { id: string; shot: string; text: string; pause: number };
const scenes = plan.scenes as Scene[];

const tm = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return s;
};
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
  ouverture: (p) => <P.Ouverture {...p} />,
  regle: (p) => <P.Regle {...p} />,
  fier: (p) => <P.Fier {...p} />,
  groupe: (p) => <P.Groupe {...p} />,
  quitte: (p) => <P.Quitte {...p} />,
  miroir: (p) => <P.Miroir {...p} />,
  bureau: (p) => <P.BureauPlan {...p} />,
  carte1: (p) => <P.CarteSuspect {...p} id="c1" n={1} />,
  crush: (p) => <P.Crush {...p} />,
  carte2: (p) => <P.CarteSuspect {...p} id="c2" n={2} />,
  leo: (p) => <P.LeoPlan {...p} />,
  carte3: (p) => <P.CarteSuspect {...p} id="c3" n={3} />,
  maman: (p) => <P.MamanPlan {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

// Bandeau : tes cheveux et les messages laissés en vu, puis l'enquête (qui t'ignore ?).
const ENQUETE = motG("s07b", 9);
const LEO = motG("s09", 8);
const pulse = (f: number) => (cheveux(f) !== cheveux(f - 3) ? 0.6 : 0);

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const n = cheveux(frame);
  const ligne2 =
    frame < ENQUETE
      ? { label: "LAISSÉS EN VU", value: fmt(TOTAL - n), color: C.cyan, pulse: pulse(frame) }
      : { label: "QUI T'IGNORE ?", value: frame < LEO ? "???" : "LÉO", color: frame < LEO ? C.jaune : C.moins, pulse: frame >= LEO && frame < LEO + 4 ? 0.6 : 0 };
  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      {GROUPES.map((g) => {
        const from = fr(tm(g.ids[0]).start);
        const dur = g === GROUPES[GROUPES.length - 1] ? DUREE - from : Math.max(1, fr(tm(g.ids[g.ids.length - 1]).end) - from);
        const s = Object.fromEntries(g.ids.map((id) => [id, fr(tm(id).start) - from]));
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
          { label: "TES CHEVEUX", value: fmt(n), color: couleurCheveux(n), pulse: pulse(frame) },
          ligne2,
        ]}
      />

      <SousTitres mots={mots} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      <Audio src={staticFile(`episodes/${SLUG}/musique.mp3`)} />
      <Audio src={staticFile(`episodes/${SLUG}/bruitages.mp3`)} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number }> = ({ Plan, d, s, m, o }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} o={o} />;
};
