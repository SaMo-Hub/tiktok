import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau, fmt } from "../../ui/Bandeau";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-11-03-minute-de-retard/words.json";
import plan from "../../../../episodes/2026-11-03-minute-de-retard/scenes.json";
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
  regle: (p) => <P.Regle {...p} />,
  leo: (p) => <P.LeoPlan {...p} />,
  carte1: (p) => <P.CarteRetard {...p} id="c1" n={1} titre="LE CINÉ" rdv="20:00" payeur="PAYÉ PAR : LÉO" payeurColor={C.plus} />,
  cine: (p) => <P.Cine {...p} />,
  resto: (p) => <P.Resto {...p} />,
  carte2: (p) => <P.CarteRetard {...p} id="c2" n={2} titre="6 H DU MATIN" rdv="06:00" payeur="PAYÉ PAR : LÉO" payeurColor={C.plus} />,
  reveil: (p) => <P.Reveil {...p} />,
  gain: (p) => <P.GainPlan {...p} />,
  ruine: (p) => <P.Ruine {...p} />,
  avance: (p) => <P.Avance {...p} />,
  carte3: (p) => <P.CarteRetard {...p} id="c3" n={3} titre="TON MARIAGE" rdv="15:00" payeur="PAYÉ PAR : TOI" payeurColor={C.moins} />,
  train: (p) => <P.Train {...p} />,
  facture: (p) => <P.Facture {...p} />,
  temoin: (p) => <P.Temoin {...p} />,
  fin: (p) => <P.Fin {...p} />,
};

// Bandeau : les deux soldes. Chaque mouvement [début, fin, Δtoi, Δléo] se compte entre deux frames
// (mêmes instants que les plans). TOI : 0 → 500 → 498 → −23 502 ; LÉO : 500 → 0 → 2 → 122.
type Mvt = [number, number, number, number];
const finDebut = fr(debut("s12"));
const MVTS: Mvt[] = [
  ...P.CHUTES_OUVERTURE.map((t): Mvt => [t + P.PIECE_CHUTE, t + P.PIECE_CHUTE + 1, 1, -1]),
  [motG("s04", 3), motG("s04", 9), 25, -25],
  [motG("s05", 4), motG("s05", 7) + 10, 40, -40],
  [motG("s06c", 4), motG("s06c", 4) + 20, 360, -360],
  [motG("s07", 4), motG("s07", 4) + 10, 66, -66],
  [motG("s08b", 5), motG("s08b", 5) + 6, -2, 2],
  [motG("s10", 6), motG("s10", 6) + 24, -24000, 0],
  [motG("s11", 6), motG("s11", 6) + 30, 0, 120],
  ...P.chutesFin(DUREE - finDebut).map((t): Mvt => [finDebut + t + P.PIECE_CHUTE, finDebut + t + P.PIECE_CHUTE + 1, -1, 1]),
];
const solde = (f: number, k: 2 | 3, depart: number) =>
  Math.round(MVTS.reduce((v, m) => v + m[k] * interpolate(f, [m[0], m[1]], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), depart));
const pulse = (f: number, k: 2 | 3) =>
  Math.max(0, ...MVTS.filter((m) => m[k] !== 0).map((m) => interpolate(f - m[0], [0, 3, 12], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
const euros = (n: number) => `${n < 0 ? "−" : ""}${fmt(Math.abs(n))} €`;

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const toi = solde(frame, 2, 0);
  const leo = solde(frame, 3, 500);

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
          { label: "TOI", value: euros(toi), color: toi < 0 ? C.moins : toi > 0 ? C.plus : undefined, pulse: pulse(frame, 2) },
          { label: "LÉO", value: euros(leo), color: leo <= 0 ? C.moins : C.jaune, pulse: pulse(frame, 3) },
        ]}
      />

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* Raspberry Jam (CC0) à -13,3 LUFS : niveaux de la chaîne (-17,5 LUFS → 0,077 / 0,136) abaissés de 4,2 dB */}
      <Musique src="musique/funky-raspberry-jam.mp3" mots={mots} duree={timings.duration} sous={0.0475} creux={0.084} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]>; o: number }> = ({ Plan, d, s, m, o }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} o={o} />;
};
