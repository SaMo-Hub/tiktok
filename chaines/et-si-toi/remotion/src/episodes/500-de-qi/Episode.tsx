import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau, type LigneBandeau } from "../../ui/Bandeau";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-10-30-500-de-qi/words.json";
import plan from "../../../../episodes/2026-10-30-500-de-qi/scenes.json";
import { DUREE as D, etat } from "./temps";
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
  courbe: (p) => <P.Courbe {...p} />,
  promesse: (p) => <P.Promesse {...p} />,
  rubik: (p) => <P.Rubik {...p} />,
  carte1: (p) => <P.CarteTableau {...p} n={1} sujet="L'ÉCOLE" icone="livre" idc="c1" />,
  prof: (p) => <P.Prof {...p} />,
  methode: (p) => <P.Methode {...p} />,
  carte2: (p) => <P.CarteTableau {...p} n={2} sujet="TES POTES" icone="potes" idc="c2" />,
  blague: (p) => <P.Blague {...p} />,
  trounoir: (p) => <P.TrouNoirPlan {...p} />,
  groupe: (p) => <P.Groupe {...p} />,
  carte3: (p) => <P.CarteTableau {...p} n={3} sujet="L'ENNUI" icone="zzz" idc="c3" />,
  film: (p) => <P.Film {...p} />,
  jeu: (p) => <P.Jeu {...p} />,
  ennui: (p) => <P.Ennui {...p} />,
  soeur: (p) => <P.Soeur {...p} />,
  calcul: (p) => <P.Calcul {...p} />,
  banane: (p) => <P.BananePlan {...p} />,
  plante: (p) => <P.Plante {...p} />,
  rire: (p) => <P.Rire {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const e = etat(frame);
  const avant = etat(frame - 6);
  const l1: LigneBandeau = { label: "TES AMIS", value: e.amis, color: e.vert ? C.plus : e.amisRouge ? C.moins : undefined, pulse: e.amis !== avant.amis ? 0.35 : 0 };
  const l2: LigneBandeau = { label: "ENNUI", value: e.ennui, color: e.vert ? C.plus : e.ennuiRouge ? C.moins : undefined, pulse: e.ennui !== avant.ennui ? 0.35 : 0 };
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
