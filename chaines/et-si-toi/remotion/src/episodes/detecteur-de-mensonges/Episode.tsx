import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, FPS } from "../../theme";
import { Bandeau, fmt } from "../../ui/Bandeau";
import { Etiquette } from "../../ui/Habillage";
import { Sfx } from "../../ui/Outils";
import { SousTitres, type Mot } from "../../ui/SousTitres";
import timings from "../../../../episodes/2026-10-26-detecteur-de-mensonges/words.json";
import plan from "../../../../episodes/2026-10-26-detecteur-de-mensonges/scenes.json";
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

// Bips : un par mensonge, trois au poker (instants en s).
const BIP_DECALAGE = 0.07;
const BIPS: number[] = scenes.flatMap((sc) => {
  const t = debut(sc.id) + BIP_DECALAGE;
  if (sc.sfx === "bip") return [t];
  if (sc.sfx === "bip3") return [t, t + 0.28, t + 0.56];
  return [];
});
const BIP3 = scenes.find((sc) => sc.sfx === "bip3")!;

type Rendu = React.FC<P.PlanProps>;
const PLANS: Record<string, Rendu> = {
  vocal: (p) => <P.Vocal {...p} premier="s01" reponse="s01b" />,
  lit: (p) => <P.Lit {...p} />,
  oreille: (p) => <P.Oreille {...p} />,
  personne: (p) => <P.Personne {...p} />,
  tagPlus: (p) => <P.CarteEtiquette {...p} type="plus" />,
  vendeur: (p) => <P.Vendeur {...p} />,
  poker: (p) => <P.Poker {...p} />,
  patron: (p) => <P.Patron {...p} />,
  postule: (p) => <P.Postule {...p} />,
  soeur: (p) => <P.Soeur {...p} />,
  tagMoins: (p) => <P.CarteEtiquette {...p} type="moins" />,
  foule: (p) => <P.Foule {...p} />,
  pull: (p) => <P.Pull {...p} />,
  soiree: (p) => <P.Soiree {...p} />,
  ecoute: (p) => <P.Ecoute {...p} />,
  mere: (p) => <P.Mere {...p} />,
  compteur: (p) => <P.Compteur {...p} />,
  questions: (p) => <P.Questions {...p} />,
  seul: (p) => <P.Seul {...p} />,
  miroir: (p) => <P.Miroir {...p} />,
  titre: (p) => <P.Titre {...p} />,
  mamie: (p) => <P.Mamie {...p} />,
  attente: (p) => <P.Attente {...p} />,
  silence: (p) => <P.Silence {...p} />,
  vocalFin: (p) => <P.Vocal {...p} premier="s22" reponse="s22b" />,
};

// Compteur MENSONGES : +1 à chaque bip, plus des montées continues (jours qui passent).
const MONTEES: [string, string, number][] = [["s12", "s12", 33], ["s14", "s14", 169], ["s15", "s15b", 1291]];
const mensonges = (t: number) => {
  let n = BIPS.filter((b) => t >= b).length;
  for (const [a, b, plus] of MONTEES) n += plus * interpolate(t, [debut(a), fin(b) - 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return n;
};
const VERITE = debut("s20b");
const SANS_BANDEAU = ["s18"];
const SANS_ETIQUETTE = ["s06", "s11"];

const SECTION = (t: number): "plus" | "moins" | null => {
  if (t >= debut("s07") && t < fin("s10c")) return "plus";
  if (t >= debut("s12") && t < fin("s15b")) return "moins";
  return null;
};

// Les répliques des personnages (scènes avec une autre voix) passent en cyan.
const REPLIQUES = new Set(scenes.filter((sc) => sc.voice).map((sc) => sc.id));
const couleur = (c: { start: number }) => {
  const m = mots.find((x) => Math.abs(x.start - c.start) < 0.001);
  return m && REPLIQUES.has(m.scene) ? C.cyan : undefined;
};

export const Episode: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const courante = timings.scenes.find((s) => t >= s.start && t < s.end);
  const section = SECTION(t);
  const dernierBip = BIPS.filter((b) => t >= b).pop();
  const pulse = dernierBip === undefined ? 0 : interpolate(t - dernierBip, [0, 0.08, 0.35], [0, 1, 0], { extrapolateRight: "clamp" });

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

      {courante && !SANS_BANDEAU.includes(courante.id) && (
        <Bandeau
          lignes={[
            { label: "MENSONGES", value: fmt(mensonges(t)), color: pulse > 0.05 ? C.moins : undefined, pulse },
            t >= VERITE
              ? { label: "VÉRITÉS", value: "1", color: C.plus, pulse: interpolate(t - VERITE, [0, 0.1, 0.5], [0, 1, 0], { extrapolateRight: "clamp" }) }
              : { label: "VÉRITÉS", value: "???" },
          ]}
        />
      )}
      {section && courante && !SANS_ETIQUETTE.includes(courante.id) && <Etiquette type={section} />}

      {BIPS.map((b, i) => {
        const at = Math.round(b * FPS);
        const k = BIP3 && Math.abs(b - debut(BIP3.id) - BIP_DECALAGE) < 0.7 ? Math.round((b - debut(BIP3.id) - BIP_DECALAGE) / 0.28) : -1;
        return (
          <React.Fragment key={i}>
            <Sequence from={at} durationInFrames={30} layout="none">
              <BipCourant x={k >= 0 ? 300 + k * 240 : undefined} angle={k >= 0 ? [-8, 5, -3][k] : undefined} />
            </Sequence>
            <Sfx at={at} name="bip" volume={1} />
          </React.Fragment>
        );
      })}

      <SousTitres mots={mots} couleur={couleur} />

      <Audio src={staticFile(`episodes/${SLUG}/voice.mp3`)} />
      <Audio src={staticFile("sfx/nappe.wav")} volume={0.22} />
    </AbsoluteFill>
  );
};

const PlanCourant: React.FC<{ Plan: Rendu; d: number; s: Record<string, number>; m: Record<string, number[]> }> = ({ Plan, d, s, m }) => {
  const f = useCurrentFrame();
  return <Plan f={f} d={d} s={s} m={m} />;
};

const BipCourant: React.FC<{ x?: number; angle?: number }> = (p) => {
  const f = useCurrentFrame();
  return <P.Bip f={f} {...p} />;
};
