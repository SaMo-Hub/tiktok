import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau, type LigneBandeau } from "../../ui/Bandeau";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-08-je-commence-lundi/words.json";
import plan from "../../../../episodes/2026-11-08-je-commence-lundi/scenes.json";
import { DUREE as D, dimanches, reports, T } from "./temps";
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
  phrase: (p) => <P.PhrasePlan {...p} />,
  regle: (p) => <P.Regle {...p} />,
  toi: (p) => <P.Toi {...p} />,
  carte1: (p) => <P.CarteReport {...p} n={1} sujet="LE RÉGIME" />,
  pizza: (p) => <P.Pizza {...p} />,
  reveil: (p) => <P.Reveil {...p} />,
  ville: (p) => <P.Ville {...p} />,
  selfie: (p) => <P.Selfie {...p} />,
  carte2: (p) => <P.CarteReport {...p} n={2} sujet="LE SPORT" />,
  baskets: (p) => <P.Baskets {...p} />,
  frigo: (p) => <P.Frigo {...p} />,
  carte3: (p) => <P.CarteReport {...p} n={3} sujet="TOUT LE RESTE" arrache={3} />,
  liste: (p) => <P.Liste {...p} />,
  famille: (p) => <P.Famille {...p} />,
  journal: (p) => <P.Journal {...p} />,
  commence: (p) => <P.Commence {...p} />,
  lundi: (p) => <P.Lundi {...p} />,
  bureau: (p) => <P.BureauPlan {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

const ligne1 = (f: number): LigneBandeau => {
  if (f >= T.report8) return { label: "DEMAIN", value: "DIMANCHE", color: C.moins };
  if (f >= T.lundi) return { label: "AUJOURD'HUI", value: "LUNDI", color: C.plus };
  const n = dimanches(f);
  return { label: "DIMANCHES DE SUITE", value: String(n), color: n >= 50 ? C.moins : undefined };
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const l1 = ligne1(frame);
  const p1 = l1.value !== ligne1(frame - 8).value ? (l1.value.length > 4 ? 0.25 : 0.5) : 0;
  const n = reports(frame);
  const p2 = n !== reports(frame - 10) ? 0.4 : 0;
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
          { ...l1, pulse: p1 },
          { label: "LUNDI REPOUSSÉ", value: `${n} FOIS`, color: n >= 7 ? C.liserePeche : undefined, pulse: p2 },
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
