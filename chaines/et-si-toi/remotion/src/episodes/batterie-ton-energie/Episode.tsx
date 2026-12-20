import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-03-batterie-ton-energie/words.json";
import plan from "../../../../episodes/2026-11-03-batterie-ton-energie/scenes.json";
import { couleurNiveau, DUREE as D, energie, heure, hhmm } from "./energie";
import * as P from "./Plans";

const SLUG = plan.slug;
const mots = timings.words as Mot[];
export const DUREE = D;

type Scene = { id: string; shot: string; text: string; pause: number; voice?: object };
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
  matin: (p) => <P.Matin {...p} />,
  scroll: (p) => <P.Scroll {...p} />,
  carte1: (p) => <P.CarteAlerte {...p} id="c1" n={1} titre="Batterie faible" bouton="Mode économie" />,
  reunion: (p) => <P.Reunion {...p} />,
  maman: (p) => <P.Maman {...p} />,
  carte2: (p) => <P.CarteAlerte {...p} id="c2" n={2} titre="Batterie faible" bouton="Ramper à la prise" />,
  prise: (p) => <P.PrisePlan {...p} />,
  cable: (p) => <P.CablePlan {...p} />,
  carte3: (p) => <P.CarteAlerte {...p} id="c3" n={3} titre="Batterie critique" bouton="Trouver un câble" critique />,
  metro: (p) => <P.MetroPlan {...p} />,
  heros: (p) => <P.Heros {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

// Bandeau : ton énergie (= ta batterie) et l'heure. Pulsation quand le niveau change.
const pulse = (f: number) => (energie(f) !== energie(f - 3) ? 0.6 : 0);

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const n = energie(frame);
  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      {GROUPES.map((g) => {
        const from = fr(tm(g.ids[0]).start);
        // le dernier plan va jusqu'à la dernière frame (sinon une image noire au point de boucle)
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
          { label: "TON ÉNERGIE", value: `${n} %`, color: couleurNiveau(n), pulse: pulse(frame) },
          { label: "HEURE", value: hhmm(heure(frame)), color: C.jaune },
        ]}
      />

      <SousTitres mots={mots} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* Talking Cute (CC0) à -14,6 LUFS : niveaux de la chaîne (-17,5 LUFS → 0,077 / 0,136) abaissés de 2,9 dB */}
      <Musique src="musique/quirky-talking-cute.mp3" mots={mots} duree={DUREE / FPS} sous={0.055} creux={0.097} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number }> = ({ Plan, d, s, m, o }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} o={o} />;
};
