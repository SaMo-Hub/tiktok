import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau, fmt, type LigneBandeau } from "../../ui/Bandeau";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import { EXPRESSIONS } from "../../rig/Face";
import timings from "../../../../episodes/2026-11-19-sourdine/words.json";
import plan from "../../../../episodes/2026-11-19-sourdine/scenes.json";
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

const E = EXPRESSIONS;
type Rendu = React.FC<P.PlanProps>;
const PLANS: Record<string, Rendu> = {
  ouverture: (p) => <P.Ouverture {...p} />,
  regle: (p) => <P.Regle {...p} />,
  regle2: (p) => <P.Regle2 {...p} />,
  promesse: (p) => <P.Promesse {...p} />,
  carte1: (p) => <P.CarteConsole {...p} n={1} sujet="LE PETIT FRÈRE" couleur="#3E9A5A" idc="c1" look={P.LOOKS.frere} expr={{ ...E.joie, eyes: "arc", mouth: "ovale" }} />,
  frere: (p) => <P.Frere {...p} />,
  carte2: (p) => <P.CarteConsole {...p} n={2} sujet="LA BELLE-MÈRE" couleur="#7A5A9E" idc="c2" look={P.LOOKS.belle} expr={{ ...E.sournois, mouth: "grimace" }} />,
  belle: (p) => <P.Belle {...p} />,
  montage: (p) => <P.Montage {...p} />,
  carte3: (p) => <P.CarteConsole {...p} n={3} sujet="TA MÈRE" couleur="#D49A2E" idc="c3" look={P.LOOKS.mere} expr={{ ...E.joie, mouth: "ovale" }} />,
  mere: (p) => <P.Mere {...p} />,
  appels: (p) => <P.Appels {...p} />,
  twist: (p) => <P.Twist {...p} />,
  twist2: (p) => <P.Twist2 {...p} />,
  course: (p) => <P.Course {...p} />,
  chez: (p) => <P.Chez {...p} />,
  reponse: (p) => <P.Reponse {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const e = etat(frame);
  const avant = etat(frame - 6);
  const l1: LigneBandeau = { label: "EN SOURDINE", value: fmt(e.n), pulse: e.n !== avant.n ? 0.3 : 0 };
  const l2: LigneBandeau = e.bascule
    ? { label: "APPELS DE MAMAN", value: fmt(e.appels), color: C.moins, pulse: e.appels !== avant.appels ? 0.35 : 0 }
    : { label: "BRUIT AUTOUR DE TOI", value: `${e.db} dB`, color: e.db <= 20 ? C.plus : undefined, pulse: e.db !== avant.db ? 0.25 : 0 };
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
