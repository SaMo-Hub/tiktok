import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-02-echanger-ton-corps/words.json";
import plan from "../../../../episodes/2026-11-02-echanger-ton-corps/scenes.json";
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
const motG = (id: string, i: number) => fr(mots.filter((x) => x.scene === id)[i].start);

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
  poignee: (p) => <P.PoigneePlan {...p} />,
  regle: (p) => <P.Regle {...p} />,
  carte1: (p) => <P.CarteEchange {...p} id="c1" n={1} titre="TON PATRON" nom="TON PATRON" corps={P.PATRON} retour="MINUIT" tampon="VALIDÉ" couleurTampon={C.plus} />,
  patron: (p) => <P.PatronPlan {...p} />,
  photocopies: (p) => <P.Photocopies {...p} />,
  carte2: (p) => <P.CarteEchange {...p} id="c2" n={2} titre="UNE STAR" nom="UNE STAR" corps={P.STAR} retour="MINUIT" tampon="VALIDÉ" couleurTampon={C.plus} />,
  scene: (p) => <P.ScenePlan {...p} />,
  paroles: (p) => <P.Paroles {...p} />,
  carte3: (p) => <P.CarteEchange {...p} id="c3" n={3} titre="UN INCONNU" nom="UN INCONNU" corps={P.INCONNU} retour="???" tampon="SANS RETOUR" couleurTampon={C.moins} />,
  inconnu: (p) => <P.InconnuPlan {...p} />,
  minuit: (p) => <P.Minuit {...p} />,
  vole: (p) => <P.Vole {...p} />,
  famille: (p) => <P.Famille {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

// Bandeau : dans quel corps tu es, et si le retour est encore possible.
// Mêmes instants d'échange que dans Plans.tsx (début de l'échange + DUR_ECH).
const E = P.DUR_ECH;
const CORPS: [number, string][] = [
  [0, "UN INCONNU"],
  [fr(debut("s02")), "TOI"],
  [motG("s02", 9) - 6 + E, "ELLE"],
  [fr(debut("s03")), "TOI"],
  [motG("s04", 3) - 2 + E, "TON PATRON"],
  [fr(debut("c2")), "TOI"],
  [motG("s06", 4) + E, "UNE STAR"],
  [fr(debut("c3")), "TOI"],
  [motG("s08", 15) + E, "UN INCONNU"],
];
const RETOUR: [number, string][] = [
  [0, "REFUSÉ"],
  [fr(debut("s02")), "À MINUIT"],
  [motG("s09", 16), "REFUSÉ"],
];
const valeur = (l: [number, string][], f: number) => l.filter(([t]) => f >= t).pop()![1];
const pulse = (l: [number, string][], f: number) =>
  Math.max(0, ...l.slice(1).map(([t]) => interpolate(f - t, [0, 3, 12], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const corps = valeur(CORPS, frame);
  const retour = valeur(RETOUR, frame);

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
            <PlanCourant Plan={Plan} d={dur} s={s} m={m} o={from} />
          </Sequence>
        );
      })}

      <Bandeau
        lignes={[
          { label: "TU ES", value: corps, color: corps === "TOI" ? undefined : corps === "UN INCONNU" ? C.moins : C.cyan, pulse: pulse(CORPS, frame) },
          { label: "RETOUR", value: retour, color: retour === "REFUSÉ" ? C.moins : C.jaune, pulse: pulse(RETOUR, frame) },
        ]}
      />

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* Hidden Agenda à -21,7 LUFS (voir assets/music/CREDITS.md) */}
      <Musique src="music/hidden-agenda.mp3" mots={mots} duree={timings.duration} sous={0.125} creux={0.22} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number }> = ({ Plan, d, s, m, o }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} o={o} />;
};
