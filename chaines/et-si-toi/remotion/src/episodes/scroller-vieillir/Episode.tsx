import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-06-scroller-vieillir/words.json";
import plan from "../../../../episodes/2026-11-06-scroller-vieillir/scenes.json";
import { DUREE as D, chute, ligneAge, ligneScroll } from "./temps";
import * as P from "./Plans";

const SLUG = plan.slug;
const mots = timings.words as Mot[];
export const DUREE = D;

type Scene = { id: string; shot: string; text: string; pause: number; voice?: unknown };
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

// Répliques (autre voix que le narrateur) : sous-titres cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => x.start === c.start);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

type Rendu = React.FC<P.PlanProps>;
const PLANS: Record<string, Rendu> = {
  ouverture: (p) => <P.Ouverture {...p} />,
  regle: (p) => <P.Regle {...p} />,
  carte1: (p) => <P.CarteEcran {...p} n={1} sujet="AUX TOILETTES" />,
  toilettes: (p) => <P.Toilettes {...p} />,
  carte2: (p) => <P.CarteEcran {...p} n={2} sujet="AU LIT" />,
  lit: (p) => <P.Lit {...p} />,
  chien: (p) => <P.ChienPlan {...p} />,
  carte3: (p) => <P.CarteEcran {...p} n={3} sujet="TON PETIT FRÈRE" />,
  frere: (p) => <P.Frere {...p} />,
  pose: (p) => <P.Poser {...p} />,
  ennui: (p) => <P.Ennui {...p} />,
  video: (p) => <P.Video {...p} />,
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const l1 = ligneScroll(frame);
  const l2 = ligneAge(frame);
  const pulse1 = l1 !== ligneScroll(frame - 4) ? 0.4 : 0;
  const pulse2 = l2 !== ligneAge(frame - 4) ? 0.5 : 0;
  const fin = chute(frame);
  const groupes = GROUPES.map((g, i) => ({ ...g, last: i === GROUPES.length - 1 }));
  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      {groupes.map((g) => {
        const from = fr(tm(g.ids[0]).start);
        const dur = g.last ? DUREE - from : Math.max(1, fr(tm(g.ids[g.ids.length - 1]).end) - from);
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
          { label: fin ? "CETTE VIDÉO" : "TU AS SCROLLÉ", value: l1, color: fin ? C.cyan : undefined, pulse: pulse1 },
          { label: fin ? "TU AS PRIS" : "TU AS VIEILLI DE", value: l2, color: l2 === "0 H" ? C.jaune : C.moins, pulse: pulse2 },
        ]}
      />

      <SousTitres mots={mots} couleur={couleur} />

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
