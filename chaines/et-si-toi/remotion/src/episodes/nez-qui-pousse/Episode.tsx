import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-05-nez-qui-pousse/words.json";
import plan from "../../../../episodes/2026-11-05-nez-qui-pousse/scenes.json";
import { DUREE as D, fmtNez, heureA, nezCm } from "./temps";
import * as P from "./Plans";

const SLUG = plan.slug;
const mots = timings.words as Mot[];
// Sous-titres : « ça » + va » forment un seul mot (sinon le carton coupe la citation en deux).
const motsST: Mot[] = mots.reduce<Mot[]>((acc, w) => {
  const last = acc[acc.length - 1];
  if (last && last.scene === w.scene && last.text.startsWith("«") && !last.text.includes("»") && last.text.length <= 4 && w.text.endsWith("»"))
    acc[acc.length - 1] = { ...last, text: `${last.text} ${w.text}`.replace(/ /g, "\u00A0"), end: w.end };
  else acc.push(w);
  return acc;
}, []);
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
  carte1: (p) => <P.CarteRuban {...p} id="c1" n={1} phrase="JE SUIS EN BAS" heure="8 H 02" />,
  douche: (p) => <P.Douche {...p} />,
  carte2: (p) => <P.CarteRuban {...p} id="c2" n={2} phrase="ÇA VA, ET TOI ?" heure="9 H 00" />,
  bureau: (p) => <P.BureauCava {...p} />,
  bebe: (p) => <P.BebePhoto {...p} />,
  carte3: (p) => <P.CarteRuban {...p} id="c3" n={3} phrase="J'AI PAS VU TON MAIL" heure="10 H 30" />,
  mail: (p) => <P.Mail {...p} />,
  reunion: (p) => <P.Reunion {...p} />,
  midi: (p) => <P.Midi {...p} />,
  v1: (p) => <P.V1 {...p} />,
  v2: (p) => <P.V2 {...p} />,
  v3: (p) => <P.V3 {...p} />,
  seul: (p) => <P.Seul {...p} />,
  maman: (p) => <P.Maman {...p} />,
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const cm = nezCm(frame);
  const pulse = cm !== nezCm(frame - 5) && Math.abs(cm - nezCm(frame - 1)) <= 3 ? 0.6 : 0;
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
          { label: "TON NEZ", value: fmtNez(cm), color: cm >= 100 ? C.moins : C.liserePeche, pulse },
          { label: "HEURE", value: heureA(frame), color: C.jaune },
        ]}
      />

      <SousTitres mots={motsST} couleur={couleur} />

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
