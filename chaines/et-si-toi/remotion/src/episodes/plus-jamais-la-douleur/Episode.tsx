import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-01-plus-jamais-la-douleur/words.json";
import plan from "../../../../episodes/2026-11-01-plus-jamais-la-douleur/scenes.json";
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

type Rendu = React.FC<P.PlanProps>;
const PLANS: Record<string, Rendu> = {
  lego: (p) => <P.LegoPlan {...p} />,
  echelle: (p) => <P.Echelle {...p} />,
  dentiste: (p) => <P.Dentiste {...p} />,
  alarme: (p) => <P.Alarme {...p} />,
  scan1: (p) => <P.Scan {...p} id="c1" n={1} zone="main" titre="LA MAIN" />,
  cuisine: (p) => <P.CuisinePlan {...p} />,
  scan2: (p) => <P.Scan {...p} id="c2" n={2} zone="cheville" titre="LA CHEVILLE" />,
  foot: (p) => <P.Foot {...p} />,
  semaine: (p) => <P.Semaine {...p} />,
  scan3: (p) => <P.Scan {...p} id="c3" n={3} zone="ventre" titre="LE VENTRE" />,
  matin: (p) => <P.Matin {...p} />,
  appendice: (p) => <P.Appendice {...p} />,
  urgences: (p) => <P.Urgences {...p} />,
  vraiment: (p) => <P.Vraiment {...p} />,
  controle: (p) => <P.Controle {...p} />,
  retour: (p) => <P.Retour {...p} />,
};

// Bandeau : la douleur reste à 0 (elle « sursaute » à chaque choc), les blessures montent.
const CHOCS = [motF("s01", 6), motF("s02b", 2) + 3, motF("s02b", 5) + 3, motF("s02b", 12) + 2, motF("s06", 9), motF("s07", 6), motF("s10", 5)];
const BLESSURES = [motF("s06", 9), motF("s08", 14), motF("s10", 5)];
const blessures = (f: number) => BLESSURES.filter((t) => f >= t).length;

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
  const n = blessures(frame);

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
          { label: "DOULEUR", value: "0", color: P.CYAN, pulse: pulse(frame, CHOCS) },
          { label: "BLESSURES", value: String(n), color: n ? C.moins : "#F4F4F8", pulse: pulse(frame, BLESSURES) },
        ]}
      />

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* Investigations à -18,8 LUFS (voir assets/music/CREDITS.md) */}
      <Musique src="music/investigations.mp3" mots={mots} duree={timings.duration} sous={0.089} creux={0.158} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]> }> = ({ Plan, d, s, m }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} />;
};
