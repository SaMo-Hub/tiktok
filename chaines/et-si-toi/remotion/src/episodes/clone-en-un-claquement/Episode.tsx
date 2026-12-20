import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-01-clone-en-un-claquement/words.json";
import plan from "../../../../episodes/2026-11-01-clone-en-un-claquement/scenes.json";
import * as P from "./Plans";

const SLUG = plan.slug;
const mots = timings.words as Mot[];
export const DUREE = Math.ceil(timings.duration * FPS);

type Scene = { id: string; shot: string; text: string; pause: number; voice?: object };
const scenes = plan.scenes as Scene[];

const tm = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return s;
};
const debut = (id: string) => tm(id).start;
const fin = (id: string) => tm(id).end;
const fr = (t: number) => Math.round(t * FPS);
const motF = (id: string, i: number) => fr(mots.filter((x) => x.scene === id)[i].start);

// Les scènes consécutives qui partagent un même « shot » forment un seul plan continu.
type Groupe = { shot: string; ids: string[] };
const GROUPES: Groupe[] = scenes.reduce<Groupe[]>((acc, sc) => {
  const last = acc[acc.length - 1];
  if (last && last.shot === sc.shot) last.ids.push(sc.id);
  else acc.push({ shot: sc.shot, ids: [sc.id] });
  return acc;
}, []);

const ENNUI = { eyes: "demi", lid: 0.75, eyeTilt: -8, browY: 0.05, browTilt: -10, mouth: "trait" } as const;
const MALIN = { eyes: "demi", lid: 0.55, eyeTilt: 10, browY: 0.04, browTilt: 14, mouth: "coin" } as const;
const JOIE = { eyes: "arc", browY: -0.06, browTilt: -4, mouth: "sourire" } as const;
const SOUCI = { eyes: "rond", browY: -0.04, browTilt: -22, mouth: "grimace", look: { x: 0.6, y: 0 } } as const;
const DUR = { eyes: "demi", lid: 0.35, eyeTilt: 6, browY: 0.05, browTilt: 22, mouth: "trait" } as const;

type Rendu = React.FC<P.PlanProps>;
const PLANS: Record<string, Rendu> = {
  claquement: (p) => <P.Claquement {...p} />,
  lundi: (p) => <P.Lundi {...p} />,
  manche1: (p) => <P.Manche {...p} id="c1" n={1} titre="LE BOULOT" eh={ENNUI} ec={JOIE} />,
  bureau: (p) => <P.BureauPlan {...p} />,
  augmente: (p) => <P.Augmente {...p} />,
  pyjama: (p) => <P.Pyjama {...p} />,
  manche2: (p) => <P.Manche {...p} id="c2" n={2} titre="LA FAMILLE" eh={DUR} ec={MALIN} />,
  flemme: (p) => <P.Flemme {...p} />,
  dejeuner: (p) => <P.Dejeuner {...p} />,
  mere: (p) => <P.Mere {...p} />,
  manche3: (p) => <P.Manche {...p} id="c3" n={3} titre="TA VIE" eh={SOUCI} ec={MALIN} />,
  porte: (p) => <P.Porte {...p} />,
  canape: (p) => <P.CanapePlan {...p} />,
  cri: (p) => <P.Cri {...p} />,
  amie: (p) => <P.Amie {...p} />,
  score: (p) => <P.Score {...p} />,
  rate: (p) => <P.Rate {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

// Bandeau : le score du duel. Le « +1 » vole jusqu'au score du clone (P.VOL frames après son saut).
const POINTS = [motF("s06b", 11) + 14 + P.VOL, motF("s09b", 0) + 14 + P.VOL, motF("s12", 0)];
const KO = motF("s12", 0);
const score = (f: number) => POINTS.filter((t) => f >= t).length;

const pulse = (f: number, instants: number[]) =>
  Math.max(0, ...instants.map((a) => interpolate(f - a, [0, 3, 12], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      {GROUPES.map((g) => {
        const from = fr(debut(g.ids[0]));
        // le dernier plan va jusqu'à la dernière frame (sinon une image noire au point de boucle)
        const dur = g === GROUPES[GROUPES.length - 1] ? DUREE - from : Math.max(1, fr(fin(g.ids[g.ids.length - 1])) - from);
        const s = Object.fromEntries(g.ids.map((id) => [id, fr(debut(id)) - from]));
        const m = Object.fromEntries(g.ids.map((id) => [id, mots.filter((x) => x.scene === id).map((x) => fr(x.start) - from)]));
        const Plan = PLANS[g.shot];
        return (
          <Sequence key={g.ids[0]} from={from} durationInFrames={dur} name={`${g.ids.join("+")} ${g.shot}`}>
            <PlanCourant Plan={Plan} d={dur} s={s} m={m} />
          </Sequence>
        );
      })}

      <Bandeau
        lignes={[
          { label: "TOI", value: "0", color: frame >= KO ? C.moins : "#F4F4F8", pulse: pulse(frame, [KO]) },
          { label: "TON CLONE", value: String(score(frame)), color: P.CYAN, pulse: pulse(frame, POINTS) },
        ]}
      />

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* Sneaky Snitch à -17,5 LUFS : volumes par défaut (voir assets/music/CREDITS.md) */}
      <Musique src="music/sneaky-snitch.mp3" mots={mots} duree={timings.duration} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]> }> = ({ Plan, d, s, m }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} />;
};
