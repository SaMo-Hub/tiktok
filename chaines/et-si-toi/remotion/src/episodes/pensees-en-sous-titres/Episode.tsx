import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-04-pensees-en-sous-titres/words.json";
import plan from "../../../../episodes/2026-11-04-pensees-en-sous-titres/scenes.json";
import { BANDEAU, bandeauA, DUREE as D } from "./temps";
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

type Rendu = React.FC<P.PlanProps>;
const PLANS: Record<string, Rendu> = {
  ouverture: (p) => <P.Ouverture {...p} />,
  regle: (p) => <P.Regle {...p} />,
  rien: (p) => <P.Rien {...p} />,
  metro: (p) => <P.MetroPlan {...p} />,
  carte1: (p) => <P.CarteScene {...p} n={1} titre="LE REPAS DE FAMILLE" />,
  famille: (p) => <P.Famille {...p} />,
  carte2: (p) => <P.CarteScene {...p} n={2} titre="L'ENTRETIEN" />,
  entretien: (p) => <P.Entretien {...p} />,
  carte3: (p) => <P.CarteScene {...p} n={3} titre="TON CRUSH" />,
  crush: (p) => <P.Crush {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

const GRIS = "#5A5F70";
const couleurPensee = (v: string) => (v === "…" ? GRIS : v === "JE T'AIME" ? "#FF9CC2" : "#FF6B78");

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const b = bandeauA(frame);
  const prec = b.i > 0 ? BANDEAU[b.i - 1] : null;
  const pulseDis = prec && prec[1] !== b.dis && b.depuis < 5 ? 0.6 : 0;
  const pulsePense = prec && prec[2] !== b.pense && b.depuis < 5 ? 0.6 : 0;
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
          { label: "TU DIS", value: b.dis, color: b.dis === "…" ? GRIS : "#F4F4F8", pulse: pulseDis },
          { label: "TU PENSES", value: b.pense, color: couleurPensee(b.pense), pulse: pulsePense },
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
