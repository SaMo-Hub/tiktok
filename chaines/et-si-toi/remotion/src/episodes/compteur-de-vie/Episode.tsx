import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau } from "../../ui/Bandeau";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-10-30-compteur-de-vie/words.json";
import plan from "../../../../episodes/2026-10-30-compteur-de-vie/scenes.json";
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
  passage: (p) => <P.Passage {...p} />,
  pouvoir: (p) => <P.Pouvoir {...p} />,
  foule: (p) => <P.Foule {...p} />,
  chat: (p) => <P.ChatPlan {...p} />,
  question1: (p) => <P.Question {...p} id="c1" n={1} motIdx={2} lignes={["TU LE DIS ?"]} />,
  pere: (p) => <P.Pere {...p} />,
  bouche: (p) => <P.Bouche {...p} />,
  banc: (p) => <P.BancPlan {...p} />,
  question2: (p) => <P.Question {...p} id="c2" n={2} motIdx={2} lignes={["TU PEUX", "NE PAS REGARDER ?"]} />,
  resto: (p) => <P.Resto {...p} />,
  chiffres: (p) => <P.Chiffres {...p} />,
  question3: (p) => <P.Question {...p} id="c3" n={3} motIdx={2} lignes={["ET LE TIEN ?"]} rouge />,
  miroir: (p) => <P.Miroir {...p} />,
};

// Bandeau : le compteur de la personne à l'écran ; le tien reste inconnu jusqu'au miroir.
const CAMION = motF("s02b", 6);
const SAUTE = motF("s02c", 6);
const dimF = motF("s06", 8);
const BANC = P.bancInstants(dimF, motF("s06", 13));
const BAISSENT = motF("s08", 17);
const LUI: [number, string, string][] = [
  [SAUTE + 9, "41 ANS", P.VERT],
  [motF("s04", 2), "32 ANS", C.jaune],
  [motF("s04", 8), "87 ANS", P.VERT],
  [motF("s04b", 7), "9 VIES", P.VERT],
  [motF("s05", 13), "4 MOIS", P.ROUGE],
  ...BANC.slice(1).map((a, i): [number, string, string] => [a, P.BANC_VALEURS[i + 1], P.ROUGE]),
  [fr(debut("s07")), "60 ANS", P.VERT],
  [fr(debut("s08")), "", ""],
  [fr(debut("c3")), "—", "#8A8A96"],
];
const lui = (f: number): { value: string; color: string } => {
  if (f < SAUTE) {
    const zero = f >= CAMION && Math.floor((f - CAMION) / 5) % 2 === 1;
    return { value: P.chrono(P.reste(f, CAMION)), color: zero ? "#7A2A2A" : P.ROUGE };
  }
  if (f < SAUTE + 9) return { value: P.brouille(f, "saut", "00:00:00"), color: P.ROUGE };
  let cur = LUI[0];
  for (const l of LUI) if (f >= l[0]) cur = l;
  if (cur[1] === "") {
    const ans = Math.max(1, P.fete0 - Math.max(0, Math.floor((f - BAISSENT) / 3)));
    return { value: `${ans} ANS`, color: P.teinte(ans) };
  }
  return { value: cur[1], color: cur[2] };
};
const S10B = fr(debut("s10b"));
const FIGE = DUREE - P.FIGE;
const toi = (f: number) =>
  f >= FIGE ? "00:00:11" : f >= S10B ? P.brouille(f, "toi", "00:00:00") : "???";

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
  const l = lui(frame);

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
          { label: "IL LUI RESTE", value: l.value, color: l.color, pulse: pulse(frame, [SAUTE + 9, ...LUI.map(([a]) => a)]) },
          { label: "ET TOI", value: toi(frame), color: P.ROUGE, pulse: pulse(frame, [FIGE]) },
        ]}
      />

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* Floating Cities à -20,4 LUFS : volumes montés d'autant (voir assets/music/CREDITS.md) */}
      <Musique src="music/floating-cities.mp3" mots={mots} duree={timings.duration} sous={0.105} creux={0.185} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]> }> = ({ Plan, d, s, m }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} />;
};
