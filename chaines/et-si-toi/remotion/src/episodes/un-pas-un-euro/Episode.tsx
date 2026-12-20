import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau, fmt } from "../../ui/Bandeau";
import { Etiquette } from "../../ui/Habillage";
import { Musique, Sfx } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-10-27-un-pas-un-euro/words.json";
import plan from "../../../../episodes/2026-10-27-un-pas-un-euro/scenes.json";
import * as P from "./Plans";

const SLUG = plan.slug;
const mots = timings.words as Mot[];
export const DUREE = Math.ceil(timings.duration * FPS);

type Scene = { id: string; shot: string; text: string; pause: number; voice?: object; sfx?: string };
const scenes = plan.scenes as Scene[];

const tm = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return s;
};
const debut = (id: string) => tm(id).start;
const fin = (id: string) => tm(id).end;

// Les scènes consécutives qui partagent un même « shot » forment un seul plan continu.
type Groupe = { shot: string; ids: string[] };
const GROUPES: Groupe[] = scenes.reduce<Groupe[]>((acc, sc) => {
  const last = acc[acc.length - 1];
  if (last && last.shot === sc.shot) last.ids.push(sc.id);
  else acc.push({ shot: sc.shot, ids: [sc.id] });
  return acc;
}, []);

// Bruitages portés par les scènes vides (pièce, erreur, impact), en s.
const DECALAGE = 0.07;
const VOLUMES: Record<string, number> = { piece: 0.8, erreur: 0.9, impact: 1 };
const SFX = scenes.filter((sc) => sc.sfx).map((sc) => ({ name: sc.sfx!, t: debut(sc.id) + DECALAGE }));

type Rendu = React.FC<P.PlanProps>;
const PLANS: Record<string, Rendu> = {
  pas: (p) => <P.Pas {...p} premier="s01" piece="s01b" />,
  compte: (p) => <P.Compte {...p} />,
  boulangerie: (p) => <P.Boulangerie {...p} />,
  detour: (p) => <P.Detour {...p} />,
  soir: (p) => <P.Soir {...p} />,
  tagPlus: (p) => <P.CarteEtiquette {...p} type="plus" />,
  escalier: (p) => <P.Escalier {...p} />,
  tapis: (p) => <P.TapisCourse {...p} />,
  chiens: (p) => <P.Chiens {...p} />,
  cine: (p) => <P.Cine {...p} />,
  marathon: (p) => <P.Marathon {...p} />,
  million: (p) => <P.Million {...p} />,
  tagMoins: (p) => <P.CarteEtiquette {...p} type="moins" />,
  recul: (p) => <P.Recul {...p} />,
  prevenu: (p) => <P.Prevenu {...p} />,
  recule: (p) => <P.NeRecule {...p} />,
  velo: (p) => <P.VeloPlan {...p} />,
  medecin: (p) => <P.Medecin {...p} />,
  zero: (p) => <P.Zero {...p} />,
  fenetre: (p) => <P.Fenetre {...p} />,
  platre: (p) => <P.Platre {...p} />,
  pasFin: (p) => <P.Pas {...p} premier="s22" piece="s22b" />,
};

// Solde : points (instant en s, montant), linéaire entre deux points, saut quand deux instants sont égaux.
const T1 = debut("s01b") + DECALAGE;
const RECUL = debut("s14b") + DECALAGE;
const T_FIN = debut("s22b") + DECALAGE;
const POINTS: [number, number][] = [
  [0, 0], [T1, 0], [T1, 1],
  [debut("s03"), 1], [fin("s03b"), 48],
  [debut("s04"), 48], [fin("s04") - 0.3, 648],
  [debut("s05"), 648], [fin("s05"), 1400],
  [debut("s06"), 1400], [fin("s06") - 0.3, 18000],
  [debut("s08"), 18000], [fin("s08"), 26500],
  [debut("s09"), 26500], [fin("s09c"), 120000],
  [debut("s11"), 120000], [debut("s11b"), 121400], [fin("s11b") - 0.5, 176400],
  [debut("s12"), 176400], [fin("s12") - 0.4, 1004316],
  [RECUL, 1004316], [RECUL, 1004315],
  [debut("s16"), 1004315], [debut("s17b"), 1012880],
  [T_FIN, 1012880], [T_FIN, 1012881],
];
const solde = (t: number) => {
  let v = 0;
  for (let i = 0; i < POINTS.length; i++) {
    const [ta, va] = POINTS[i];
    if (t < ta) break;
    v = va;
    const suivant = POINTS[i + 1];
    if (suivant && t < suivant[0] && suivant[0] > ta) v = interpolate(t, [ta, suivant[0]], [va, suivant[1]]);
  }
  return v;
};
// Le pas en arrière compte comme un pas mais coûte un euro : le compteur de pas prend deux d'avance.
const pas = (t: number) => solde(t) + (t >= RECUL ? 2 : 0);

// Pulsations du solde : pièces et gros gains (vert), pas en arrière (rouge).
const PULSES = [T1, fin("s04") - 0.3, fin("s06") - 0.3, fin("s11b") - 0.5, fin("s12") - 0.4, T_FIN];

const SECTION = (t: number): "plus" | "moins" | null => {
  if (t >= debut("s08") && t < fin("s12")) return "plus";
  if (t >= debut("s14") && t < fin("s20b")) return "moins";
  return null;
};
const SANS_ETIQUETTE = ["s12", "s15", "s19"];

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

const pulseDe = (t: number, at: number | undefined) =>
  at === undefined ? 0 : interpolate(t - at, [0, 0.08, 0.4], [0, 1, 0], { extrapolateRight: "clamp" });

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const courante = timings.scenes.find((s) => t >= s.start && t < s.end);
  const section = SECTION(t);
  const vert = pulseDe(t, PULSES.filter((x) => t >= x).pop());
  const rouge = pulseDe(t, t >= RECUL ? RECUL : undefined);
  const gele = t >= debut("s17b") && t < T_FIN;

  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      {GROUPES.map((g) => {
        const from = Math.round(debut(g.ids[0]) * FPS);
        const dur = Math.max(1, Math.round(fin(g.ids[g.ids.length - 1]) * FPS) - from);
        const s = Object.fromEntries(g.ids.map((id) => [id, Math.round(debut(id) * FPS) - from]));
        const m = Object.fromEntries(
          g.ids.map((id) => [id, mots.filter((x) => x.scene === id).map((x) => Math.round(x.start * FPS) - from)]),
        );
        const Plan = PLANS[g.shot];
        return (
          <Sequence key={g.ids[0]} from={from} durationInFrames={dur} name={`${g.ids.join("+")} ${g.shot}`}>
            <PlanCourant Plan={Plan} d={dur} s={s} m={m} />
          </Sequence>
        );
      })}

      {courante && (
        <Bandeau
          lignes={[
            {
              label: "SOLDE", value: `${fmt(solde(t))} €`,
              color: rouge > 0.05 ? C.moins : gele ? "#8A8F9E" : C.plus, pulse: Math.max(vert, rouge),
            },
            { label: "PAS", value: fmt(pas(t)), color: gele ? "#8A8F9E" : undefined },
          ]}
        />
      )}
      {section && courante && !SANS_ETIQUETTE.includes(courante.id) && <Etiquette type={section} />}

      {SFX.map((x, i) => <Sfx key={i} at={Math.round(x.t * FPS)} name={x.name} volume={VOLUMES[x.name] ?? 0.8} />)}

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      <Musique src="music/sneaky-snitch.mp3" mots={mots} duree={timings.duration} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]> }> = ({ Plan, d, s, m }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} />;
};
