import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { EXPRESSIONS } from "../../rig/Face";
import { POSES } from "../../rig/poses";
import { C, FPS } from "../../theme";
import { Bandeau, fmt } from "../../ui/Bandeau";
import { Confettis, Etiquette, Tampon } from "../../ui/Habillage";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-10-26-revenir-10-secondes/words.json";
import plan from "../../../../episodes/2026-10-26-revenir-10-secondes/scenes.json";
import * as P from "./Plans";

const SLUG = plan.slug;
const mots = timings.words as Mot[];
export const DUREE = Math.ceil(timings.duration * FPS);

const scene = (id: string) => {
  const s = timings.scenes.find((x) => x.id === id);
  if (!s) throw new Error(`scène inconnue : ${id}`);
  return s;
};
const motsDe = (id: string) => mots.filter((m) => m.scene === id);
// Instant (s) du i-ème mot d'une scène.
const mot = (id: string, i: number) => motsDe(id)[i]?.start ?? scene(id).start;

type Rendu = React.FC<P.PlanProps>;

const PLANS: Record<string, Rendu> = {
  renverse: (p) => <P.Renverse {...p} />,
  claque: (p) => <P.Claque {...p} />,
  rembobine: (p) => <P.Rembobine {...p} />,
  frise: (p) => <P.Frise {...p} />,
  sournois: (p) => <P.GrosPlan {...p} expr={EXPRESSIONS.sournois} zoom={[1, 1.09]} />,
  tagPlus: (p) => <P.CarteEtiquette {...p} type="plus" />,
  copie: (p) => <P.Copie {...p} phase={0} />,
  copieRetour: (p) => <P.Copie {...p} phase={1} />,
  copieNote: (p) => <P.Copie {...p} phase={2} />,
  chifoumi: (p) => <P.Chifoumi {...p} />,
  loto: (p) => <P.Loto {...p} />,
  blague: (p) => <P.Blague {...p} />,
  recommence: (p) => <P.Recommence {...p} />,
  rire: (p) => <P.Rire {...p} />,
  rireFin: (p) => (
    <P.GrosPlan {...p} decor="restaurant" expr={EXPRESSIONS.sournois}
      over={<Tampon f={p.f - (p.w[4] ?? 30)} text="TENTATIVE N° 214" color={C.jaune} size={84} y={1120} angle={-7} />} />
  ),
  tagMoins: (p) => <P.CarteEtiquette {...p} type="moins" />,
  inquiet: (p) => <P.GrosPlan {...p} expr={EXPRESSIONS.inquiet} sombre={0.3} zoom={[1, 1.1]} />,
  barres: (p) => <P.Barres {...p} phase={0} />,
  barresToi: (p) => <P.Barres {...p} phase={1} />,
  horloges: (p) => <P.Horloges {...p} />,
  blase: (p) => <P.GrosPlan {...p} expr={P.BLASE} over={<Confettis f={p.f} n={50} />} />,
  surprise: (p) => <P.Surprise {...p} />,
  bizarre: (p) => <P.Bizarre {...p} />,
  versions: (p) => <P.Versions {...p} />,
  claqueRien: (p) => <P.ClaqueRien {...p} />,
  panique: (p) => (
    <P.GrosPlan {...p} pose={{ ...POSES.claque, armFront: [40 + Math.abs(Math.sin(p.f / 3)) * 30, 120] }}
      expr={EXPRESSIONS.choc} shake={8} sombre={0.15} blink={false}>
      <path d="M 905 760 q 26 48 0 64 q -26 -16 0 -64 Z" fill="#9FD3F5" />
    </P.GrosPlan>
  ),
  limite: (p) => <P.Limite {...p} />,
  gaspille: (p) => <P.Gaspille {...p} />,
  pourDeVrai: (p) => (
    <P.GrosPlan {...p} pose={{ ...POSES.debout, head: 8 }} expr={EXPRESSIONS.inquiet} sombre={0.45} zoom={[1, 1.14]} blink={false} />
  ),
  titre: (p) => <P.Titre {...p} />,
  approche: (p) => <P.Approche {...p} />,
  renverseFin: (p) => <P.Renverse {...p} fin />,
};

// Compteur « RETOURS » : [instant en s, valeur], interpolé linéairement.
const RETOURS: [number, number][] = [
  [0, 0],
  [scene("s03").start + 0.7, 0],
  [scene("s03").start + 0.75, 1],
  [scene("s08").start, 1],
  [scene("s09").end, 12],
  [scene("s12").start, 12],
  [scene("s12").end, 347],
  [scene("s15").start, 347],
  [scene("s15").start + 0.4, 1204],
  [scene("s18").start, 1204],
  [scene("s18").end, 4880],
  [scene("s20").start, 4880],
  [scene("s20").end, 9999],
  [mot("s21", 5), 9999],
  [mot("s21", 5) + 0.05, 10000],
];
const LIMITE_REVELEE = mot("s23", 7);
const SANS_BANDEAU = ["s23", "s25"];

const SECTION = (t: number): "plus" | "moins" | null => {
  if (t >= scene("s07").start && t < scene("s13b").end) return "plus";
  if (t >= scene("s15").start && t < scene("s20").end) return "moins";
  return null;
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const retours = interpolate(t, RETOURS.map((k) => k[0]), RETOURS.map((k) => k[1]), {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const auMax = retours >= 10000;
  const courante = timings.scenes.find((s) => t >= s.start && t < s.end);
  const section = SECTION(t);

  return (
    <AbsoluteFill style={{ background: "#0B0B10" }}>
      {plan.scenes.map((sc) => {
        const tm = scene(sc.id);
        const from = Math.round(tm.start * FPS);
        const dur = Math.max(1, Math.round(tm.end * FPS) - from);
        const w = motsDe(sc.id).map((m) => Math.round((m.start - tm.start) * FPS));
        const Plan = PLANS[sc.shot];
        return (
          <Sequence key={sc.id} from={from} durationInFrames={dur} name={`${sc.id} ${sc.shot}`}>
            <PlanCourant Plan={Plan} from={from} d={dur} w={w} />
          </Sequence>
        );
      })}

      {courante && !SANS_BANDEAU.includes(courante.id) && (
        <Bandeau
          lignes={[
            { label: "RETOURS", value: fmt(retours), color: auMax ? C.moins : undefined },
            t >= LIMITE_REVELEE
              ? { label: "LIMITE", value: fmt(10000), color: C.moins }
              : { label: "LIMITE", value: "???" },
          ]}
        />
      )}
      {section && courante && !["s06", "s14"].includes(courante.id) && <Etiquette type={section} />}

      <SousTitres mots={mots} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      <Audio src={staticFile("sfx/nappe.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; from: number; d: number; w: number[] }> = ({ Plan, d, w }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} w={w} />;
};
