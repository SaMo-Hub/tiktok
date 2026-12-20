import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau, fmt } from "../../ui/Bandeau";
import { Etiquette } from "../../ui/Habillage";
import { Musique } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-10-27-plus-jamais-dormir/words.json";
import plan from "../../../../episodes/2026-10-27-plus-jamais-dormir/scenes.json";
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
const motT = (id: string, i: number) => mots.filter((x) => x.scene === id)[i]?.start ?? debut(id);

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
  ville: (p) => <P.Ville {...p} />,
  lit: (p) => <P.LitAssis {...p} />,
  horloge: (p) => <P.Horloge {...p} />,
  tagPlus: (p) => <P.CarteEtiquette {...p} type="plus" />,
  guitare: (p) => <P.Guitare {...p} />,
  livres: (p) => <P.Livres {...p} />,
  japonais: (p) => <P.Japonais {...p} />,
  travail: (p) => <P.Travail {...p} />,
  matin: (p) => <P.Matin {...p} />,
  annee: (p) => <P.Annee {...p} />,
  tagMoins: (p) => <P.CarteEtiquette {...p} type="moins" />,
  messages: (p) => <P.Messages {...p} />,
  ferme: (p) => <P.Ferme {...p} />,
  reve: (p) => <P.Reve {...p} />,
  moutons: (p) => <P.Moutons {...p} />,
  plafond: (p) => <P.Plafond {...p} />,
  enface: (p) => <P.EnFace {...p} />,
};

// Heures gagnées : points (instant en s, heures), linéaire entre deux points.
const HUIT = motT("s03", 2);
const SEMAINE = motT("s05", 6);
const PIANO = motT("s05", 8);
const MOIS = motT("s06b", 4);
const INFINI = motT("s15", 9);
const POINTS: [number, number][] = [
  [0, 0], [HUIT, 0], [HUIT + 0.5, 8],
  [SEMAINE, 8], [SEMAINE + 0.4, 56],
  [PIANO, 56], [PIANO + 0.4, 112],
  [debut("s06"), 112], [fin("s06"), 240],
  [MOIS, 240], [MOIS + 0.5, 720],
  [debut("s07"), 720], [fin("s07"), 1100],
  [debut("s08"), 1100], [fin("s08c"), 1300],
  [debut("s09"), 1300], [debut("s09b") - 0.2, 2920],
  [debut("s11"), 2920], [fin("s14b"), 3400],
];
const gagne = (t: number) => {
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

// Pulsations : heures gagnées (jaune), « jamais » sur le sommeil (rouge).
const PULSES_GAGNE = [HUIT + 0.5, SEMAINE + 0.4, PIANO + 0.4, MOIS + 0.5, debut("s09b") - 0.2, INFINI];
const PULSES_SOMMEIL = [motT("s02b", 6), motT("s13b", 5), INFINI];

const SECTION = (t: number): "plus" | "moins" | null => {
  if (t >= debut("s05") && t < fin("s09b")) return "plus";
  if (t >= debut("s11") && t < fin("s15")) return "moins";
  return null;
};
const SANS_ETIQUETTE = ["s11"];

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

const pulseDe = (t: number, liste: number[]) => {
  const at = liste.filter((x) => t >= x).pop();
  return at === undefined ? 0 : interpolate(t - at, [0, 0.08, 0.4], [0, 1, 0], { extrapolateRight: "clamp" });
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const courante = timings.scenes.find((s) => t >= s.start && t < s.end);
  const section = SECTION(t);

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
            { label: "GAGNÉ", value: t >= INFINI ? "∞ h" : `${fmt(gagne(t))} h`, color: C.jaune, pulse: pulseDe(t, PULSES_GAGNE) },
            { label: "SOMMEIL", value: "0 h", color: C.moins, pulse: pulseDe(t, PULSES_SOMMEIL) },
          ]}
        />
      )}
      {section && courante && !SANS_ETIQUETTE.includes(courante.id) && <Etiquette type={section} />}

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      {/* piste plus forte que Sneaky Snitch (-15,3 contre -17,5 LUFS) : volumes réduits d'autant */}
      <Musique src="music/comfortable-mystery-4.mp3" mots={mots} duree={timings.duration} sous={0.06} creux={0.105} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]> }> = ({ Plan, d, s, m }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} />;
};
