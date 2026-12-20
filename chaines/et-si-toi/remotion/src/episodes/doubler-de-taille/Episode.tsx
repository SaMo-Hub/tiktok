import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau, type LigneBandeau } from "../../ui/Bandeau";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-12-doubler-de-taille/words.json";
import plan from "../../../../episodes/2026-11-12-doubler-de-taille/scenes.json";
import { DUREE as D, heure, niveau, taille } from "./temps";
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
  chambre: (p) => <P.ChambrePlan {...p} />,
  regle: (p) => <P.Regle {...p} />,
  plafond: (p) => <P.Plafond {...p} />,
  porte: (p) => <P.Porte {...p} />,
  basket: (p) => <P.Basket {...p} />,
  bouchons: (p) => <P.Bouchons {...p} />,
  carte1: (p) => <P.CarteCarnet {...p} n={1} k={5} heureTxt="MIDI" tailleTxt="56 M" idc="c1" couleur="#E8913A" />,
  immeuble: (p) => <P.ImmeublePlan {...p} />,
  balance: (p) => <P.Balance {...p} />,
  alarmes: (p) => <P.Alarmes {...p} />,
  pizzas: (p) => <P.Pizzas {...p} />,
  carte2: (p) => <P.CarteCarnet {...p} n={2} k={9} heureTxt="16 H" tailleTxt="896 M" idc="c2" couleur="#3E9A5A" />,
  tour: (p) => <P.Tour {...p} />,
  sms: (p) => <P.Sms {...p} />,
  cheville: (p) => <P.Cheville {...p} />,
  avions: (p) => <P.Avions {...p} />,
  carte3: (p) => <P.CarteCarnet {...p} n={3} k={18} heureTxt="1 H DU MATIN" tailleTxt="459 KM" idc="c3" couleur="#7A5A9E" />,
  station: (p) => <P.StationPlan {...p} />,
  seul: (p) => <P.Seul {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const n = niveau(frame);
  const n6 = niveau(frame - 6);
  const pulse = n !== n6 ? 0.35 : 0;
  const l1: LigneBandeau = { label: "IL EST", value: heure(n), pulse };
  const l2: LigneBandeau = { label: "TU MESURES", value: taille(n), color: n >= 13 ? C.moins : undefined, pulse };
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

      <Bandeau lignes={[l1, l2]} />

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
