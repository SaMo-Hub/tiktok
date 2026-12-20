import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau, fmt, type LigneBandeau } from "../../ui/Bandeau";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-20-a-tes-souhaits/words.json";
import plan from "../../../../episodes/2026-11-20-a-tes-souhaits/scenes.json";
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
  regle: (p) => <P.Regle {...p} />,
  pollen: (p) => <P.PollenPlan {...p} />,
  carte1: (p) => <P.CarteMouchoir {...p} n={1} sujet="L'ARGENT" mot="l'argent" couleur="#2F9A5A" idc="c1" qui="TOI" look={P.LOOKS.toi} expr={P.LOOKS.aah} tampon="EXAUCÉ" tamponC={C.plus} />,
  mere: (p) => <P.Mere {...p} />,
  frere: (p) => <P.Frere {...p} />,
  carte2: (p) => <P.CarteMouchoir {...p} n={2} sujet="LE POIVRE" mot="poivre" couleur="#6A4A2E" idc="c2" qui="TON FRÈRE" look={P.LOOKS.frere} expr={P.LOOKS.sournois} tampon="TRICHE" tamponC={C.moins} />,
  poivre: (p) => <P.Poivre {...p} />,
  interdit: (p) => <P.Interdit {...p} />,
  mamie: (p) => <P.Mamie {...p} />,
  gueri: (p) => <P.Gueri {...p} />,
  carte3: (p) => <P.CarteMouchoir {...p} n={3} sujet="TA REVANCHE" mot="revanche" couleur="#C8413B" idc="c3" qui="TOI" look={P.LOOKS.toi} expr={P.LOOKS.sournois} tampon="DERNIÈRE CHANCE" tamponC={C.jaune} />,
  revanche: (p) => <P.Revanche {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const e = etat(frame);
  const pulse = e.depuis < 8 ? 0.35 * (1 - e.depuis / 8) : 0;
  const cToi = e.toi === "FINI" ? C.moins : e.toi === "∞" ? C.plus : undefined;
  const l1: LigneBandeau = { label: "TES VŒUX", value: e.toi, color: cToi, pulse };
  const l2: LigneBandeau = { label: "TON FRÈRE", value: fmt(e.frere), color: e.frere > 0 ? C.moins : undefined, pulse };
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
