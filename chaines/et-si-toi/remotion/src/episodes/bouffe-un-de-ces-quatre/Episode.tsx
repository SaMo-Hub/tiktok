import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import { EXPRESSIONS as E } from "../../rig/Face";
import timings from "../../../../episodes/2026-11-07-bouffe-un-de-ces-quatre/words.json";
import plan from "../../../../episodes/2026-11-07-bouffe-un-de-ces-quatre/scenes.json";
import { DUREE as D, diners, soirLibre } from "./temps";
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

const KEVIN = { outfit: "chemise" as const, rims: [{ dx: 11, dy: -8, color: C.lisereFroid }] };
const EX = { outfit: "pull" as const, rims: [{ dx: 11, dy: -8, color: C.lisereFroid }], cheveux: { couleur: "#5A3A2A", style: "carre" as const } };
const TOI_P = { outfit: "pyjama" as const, rims: [{ dx: -11, dy: -8, color: C.liserePeche }] };

type Rendu = React.FC<P.PlanProps>;
const PLANS: Record<string, Rendu> = {
  ouverture: (p) => <P.Ouverture {...p} />,
  regle: (p) => <P.Regle {...p} />,
  toi: (p) => <P.Toi {...p} />,
  carte1: (p) => <P.CarteMenu {...p} n={1} sujet="KÉVIN DU LYCÉE" invite={<P.Portrait f={p.f} look={KEVIN} expr={E.joie} />} />,
  kevin: (p) => <P.Kevin {...p} />,
  dessert: (p) => <P.Dessert {...p} />,
  carte2: (p) => <P.CarteMenu {...p} n={2} sujet="TON EX" invite={<P.Portrait f={p.f} look={EX} expr={E.sournois} facing={-1} />} />,
  croise: (p) => <P.Croise {...p} />,
  ex: (p) => <P.Ex {...p} />,
  carte3: (p) => <P.CarteMenu {...p} n={3} sujet="TU FAIS LE MALADE" invite={<P.Portrait f={p.f} look={TOI_P} expr={E.inquiet} />} />,
  refuse: (p) => <P.Refuse {...p} />,
  jambes: (p) => <P.Jambes {...p} />,
  agenda: (p) => <P.Agenda {...p} />,
  leo: (p) => <P.Leo {...p} />,
  reponse: (p) => <P.Reponse {...p} />,
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const n = diners(frame);
  const pulse = n !== diners(frame - 4) ? 0.5 : 0;
  const soir = soirLibre(frame);
  const pulse2 = soir.value !== soirLibre(frame - 10).value ? 0.6 : 0;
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
          { label: "DÎNERS PRÉVUS", value: String(n), color: n >= 40 ? C.moins : n >= 3 ? C.liserePeche : undefined, pulse },
          { label: soir.label, value: soir.value, color: soir.value === "JUILLET" ? C.cyan : C.jaune, pulse: pulse2 },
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
