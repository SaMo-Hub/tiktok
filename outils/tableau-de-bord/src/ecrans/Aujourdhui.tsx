import { useState } from "react";
import { Bell, ChevronDown, CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { Link } from "wouter";
import type { Alerte, Creneau, EtatAujourdhui, EtatFile, Session } from "@shared/types";
import { Avatar } from "../ui/Avatar";
import { Carte, ListeGroupee } from "../ui/Carte";
import { EnTeteSection } from "../ui/EnTeteSection";
import { BarreProgression, PastilleStatut } from "../ui/Indicateurs";
import { Page } from "../ui/Page";
import { Squelette, Vide } from "../ui/Vide";
import { Vignette } from "../ui/Vignette";
import { cx } from "../lib/cx";
import { heure, jourLong, nombre } from "../lib/format";
import { chaineDeAlerte, useChaineCourante, type ChaineCourante } from "../lib/chaines";
import { idsVivants, parRecence } from "../lib/fabrication";
import { useAujourdhui, useFabrication, useFile } from "../lib/requetes";
import { EtatErreur } from "./file/commun";
import { LigneSessionMini } from "./file/LigneSessionMini";
import { CarteFabrication } from "./videos/CarteFabrication";

export default function Aujourdhui() {
  const requete = useAujourdhui();
  const fileRequete = useFile();
  const file = fileRequete.data;
  const data = requete.data;
  return (
    <Page titre="Aujourd'hui" sousTitre={jourLong(new Date())} selecteur onRafraichir={() => Promise.all([requete.refetch(), fileRequete.refetch()])}>
      {requete.isPending ? (
        <Chargement />
      ) : !data ? (
        <EtatErreur erreur={requete.error} onReessayer={() => void requete.refetch()} titre="Impossible de charger la journée" />
      ) : (
        <Contenu data={data} file={file} />
      )}
    </Page>
  );
}

function Chargement() {
  return (
    <div aria-busy className="flex flex-col gap-3 pt-2">
      <Squelette className="h-[68px] w-full rounded-carte" />
      <Squelette className="mt-5 h-5 w-40" />
      <Squelette className="h-[88px] w-full rounded-carte" />
      <Squelette className="mt-5 h-5 w-48" />
      <Squelette className="h-[71px] w-full" />
      <Squelette className="h-[71px] w-full" />
    </div>
  );
}

function Contenu({ data, file }: { data: EtatAujourdhui; file: EtatFile | undefined }) {
  const cc = useChaineCourante();
  const noms = [...cc.chaines.chaines.map((c) => c.nom), ...(file?.chaines.map((c) => c.nom) ?? [])];
  const pseudo = cc.resume?.compte_tiktok ?? null;
  // alertes de la chaîne + alertes globales (Mac, Buffer) ; sessions de la chaîne ; jauge de son compte
  const alertes = cc.toutes ? data.alertes : data.alertes.filter((a) => {
    const c = chaineDeAlerte(a, noms);
    return c === null || c === cc.chaine;
  });
  const enCours = cc.toutes ? data.en_cours : data.en_cours.filter((s) => (cc.general ? !s.chaine : s.chaine === cc.chaine));
  const publications = cc.toutes ? data.publications : cc.general ? [] : data.publications.filter((p) => p.chaine === cc.chaine);
  const jauges = cc.toutes ? data.jauges : cc.general ? [] : data.jauges.filter((j) => j.pseudo === pseudo);
  return (
    <>
      <Alertes alertes={alertes} />
      {!cc.general && <Publications publications={publications} file={file} cc={cc} />}
      {!cc.general && <EnFabrication cc={cc} enCours={data.en_cours} />}
      <Sessions enCours={enCours} cc={cc} />
      {!cc.general && <Comptes jauges={jauges} cc={cc} />}
    </>
  );
}

// ---------- en fabrication ----------

function EnFabrication({ cc, enCours }: { cc: ChaineCourante; enCours: Session[] }) {
  const q = useFabrication();
  const vivants = idsVivants(enCours);
  const episodes = (q.data ?? []).filter((e) => (cc.toutes || e.chaine === cc.chaine)).sort(parRecence);
  if (episodes.length === 0) return null;
  return (
    <section>
      <EnTeteSection
        gras="En fabrication"
        gris={String(episodes.length)}
        petite
        droite={
          <Link href={cc.href("/videos/fabrication")} className="inline-flex min-h-cible items-center text-corps-2 font-medium text-accent">
            Tout voir
          </Link>
        }
      />
      <div className="flex flex-col gap-3">
        {episodes.slice(0, 3).map((e) => (
          <CarteFabrication key={e.code} episode={e} vivant={e.sessions.some((id) => vivants.has(id))} pseudo={cc.toutes ? (cc.chaines.chaines.find((c) => c.nom === e.chaine)?.libelle ?? e.chaine) : null} />
        ))}
      </div>
    </section>
  );
}

// ---------- alertes ----------

const NIVEAUX: Record<Alerte["niveau"], { fond: string; icone: React.ReactNode }> = {
  grave: { fond: "bg-erreur-fond", icone: <CircleAlert size={22} className="text-erreur" aria-hidden /> },
  attention: { fond: "bg-attention-fond", icone: <TriangleAlert size={22} className="text-attention" aria-hidden /> },
  info: { fond: "bg-surface-2", icone: <Info size={22} className="text-texte-2" aria-hidden /> },
  bonne: { fond: "bg-succes-fond", icone: <CircleCheck size={22} className="text-succes" aria-hidden /> },
};

function CarteAlerte({ alerte: a }: { alerte: Alerte }) {
  const n = NIVEAUX[a.niveau];
  const classes = cx("flex min-h-cible items-start gap-3 rounded-carte px-4 py-3 text-left", n.fond);
  const contenu = (
    <>
      <span className="mt-0.5 shrink-0">{n.icone}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-corps-2 font-bold break-words">{a.titre}</span>
        {a.detail && <span className="block text-legende text-texte-2 break-words">{a.detail}</span>}
      </span>
    </>
  );
  if (!a.lien) return <div className={classes}>{contenu}</div>;
  return (
    <Link href={a.lien} className={cx(classes, "transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]")}>
      {contenu}
    </Link>
  );
}

function Alertes({ alertes }: { alertes: Alerte[] }) {
  const [tout, setTout] = useState(false);
  if (alertes.length === 0) return null;
  const visibles = tout ? alertes : alertes.slice(0, 3);
  const reste = alertes.length - 3;
  return (
    <section aria-label="Alertes" className="flex flex-col gap-2 pt-2">
      {visibles.map((a) => (
        <CarteAlerte key={a.id} alerte={a} />
      ))}
      {reste > 0 && (
        <button
          type="button"
          onClick={() => setTout((t) => !t)}
          aria-expanded={tout}
          className="flex min-h-cible items-center justify-center gap-1 rounded-controle text-corps-2 font-medium text-texte-2 active:opacity-70"
        >
          {tout ? "Voir moins" : `+ ${reste} autre${reste > 1 ? "s" : ""}`}
          <ChevronDown size={16} className={cx("transition-transform duration-(--duree-courte) ease-sortie", tout && "rotate-180")} aria-hidden />
        </button>
      )}
    </section>
  );
}

// ---------- Claude travaille ----------

function Sessions({ enCours, cc }: { enCours: Session[]; cc: ChaineCourante }) {
  const vivantes = enCours.filter((s) => s.vivante);
  const attendent = enCours.filter((s) => !s.vivante && s.attend_reponse).length;
  const lienSessions = cc.href("/sessions");
  const visibles = vivantes.slice(0, 3);
  return (
    <section>
      <EnTeteSection
        gras="Claude travaille"
        gris={vivantes.length > 0 ? String(vivantes.length) : undefined}
        petite
        droite={
          vivantes.length > 3 ? (
            <Link href={lienSessions} className="inline-flex min-h-cible items-center text-corps-2 font-medium text-accent">
              Tout voir
            </Link>
          ) : undefined
        }
      />
      {vivantes.length === 0 ? (
        <Carte className="flex flex-col items-start gap-2">
          <p className="text-corps text-texte-2">Aucune session en cours.</p>
          <Link href={lienSessions} className="inline-flex min-h-cible items-center text-corps-2 font-semibold text-accent">
            Fabriquer une vidéo
          </Link>
        </Carte>
      ) : (
        <ListeGroupee>
          {visibles.map((s) => (
            <LigneSessionMini key={s.id} session={s} />
          ))}
        </ListeGroupee>
      )}
      {attendent > 0 && (
        <Link href={lienSessions} className="mt-2 flex min-h-cible items-center gap-2 rounded-carte px-4 text-corps-2 font-medium text-attention transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]">
          <Bell size={18} aria-hidden />
          {attendent === 1 ? "1 session t'attend" : `${attendent} sessions t'attendent`}
        </Link>
      )}
    </section>
  );
}

// ---------- publications du jour ----------

function Publications({ publications, file, cc }: { publications: Creneau[]; file: EtatFile | undefined; cc: ChaineCourante }) {
  const pseudoDe = (chaine: string) => file?.chaines.find((c) => c.nom === chaine)?.compte_tiktok ?? null;
  const prochain = publications.find((c) => c.type === "occupe" && c.statut !== "publiee" && Date.parse(c.heure) > Date.now());
  return (
    <section>
      <EnTeteSection gras="Sort aujourd'hui" petite />
      {publications.length === 0 ? (
        <Carte>
          <Vide
            className="py-6"
            texte="Rien n'est prévu aujourd'hui."
            action={
              <Link href={cc.href("/videos/programmees")} className="inline-flex min-h-cible items-center text-corps-2 font-semibold text-accent">
                Voir les programmées
              </Link>
            }
          />
        </Carte>
      ) : (
        <ol className="flex flex-col">
          {publications.map((c, i) => (
            <LignePublication key={`${c.chaine}-${c.heure}-${c.post_id ?? i}`} creneau={c} pseudo={pseudoDe(c.chaine)} dernier={i === publications.length - 1} prochain={c === prochain} />
          ))}
        </ol>
      )}
    </section>
  );
}

function LignePublication({ creneau: c, pseudo, dernier, prochain }: { creneau: Creneau; pseudo: string | null; dernier: boolean; prochain: boolean }) {
  const e = c.episode;
  const passee = c.statut === "publiee";
  const titre = e?.titre ?? (c.type === "libre" ? "Créneau libre" : (c.texte_post ?? "Post Buffer"));
  const corps = (
    <div
      className={cx(
        "flex items-center gap-3 rounded-carte border bg-surface p-2 pr-3",
        prochain ? "border-accent" : "border-ligne",
        passee && "opacity-70",
      )}
    >
      <Vignette src={e?.a_video ? e.vignette : null} className="w-10" />
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-corps-2 leading-snug font-semibold break-words">{titre}</p>
        <p className="truncate text-legende text-texte-2">{pseudo ? `@${pseudo}` : c.chaine}</p>
      </div>
      {c.statut ? <PastilleStatut statut={c.statut} /> : <span className="text-legende text-texte-2">Libre</span>}
    </div>
  );
  return (
    <li className="flex gap-3">
      <div className="chiffres w-11 shrink-0 pt-6 text-right text-corps-2 font-bold">{heure(c.heure)}</div>
      <div aria-hidden className="relative flex w-3 shrink-0 justify-center">
        {!dernier && <span className="absolute top-8 -bottom-0 w-px bg-ligne-forte" />}
        <span className={cx("mt-7 size-3 rounded-full border-2", prochain ? "border-accent bg-accent" : passee ? "border-succes bg-succes" : "border-ligne-forte bg-fond")} />
      </div>
      <div className="min-w-0 flex-1 pb-3">
        {e ? (
          <Link href={`/video/${e.chaine}/${e.dossier}`} className="block transition-transform duration-(--duree-appui) ease-sortie active:scale-[0.97]">
            {corps}
          </Link>
        ) : (
          corps
        )}
      </div>
    </li>
  );
}

// ---------- comptes ----------

function Comptes({ jauges, cc }: { jauges: EtatAujourdhui["jauges"]; cc: ChaineCourante }) {
  if (jauges.length === 0) return null;
  return (
    <section>
      <EnTeteSection gras={cc.toutes ? "Comptes" : "Compte"} petite />
      <ListeGroupee>
        {jauges.map((j) => (
          <Link key={j.pseudo} href={cc.href(`/stats/${encodeURIComponent(j.pseudo)}`)} className="group/ligne relative flex min-h-cible items-center gap-3 px-4 py-3 active:bg-surface-3">
            <Avatar src={j.avatar} pseudo={j.pseudo} taille={32} />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-corps-2 font-semibold">{j.pseudo}</span>
                <span className="chiffres shrink-0 text-legende text-texte-2">
                  {j.abonnes === null ? "Pas encore de relevé" : `${nombre(j.abonnes)} / ${nombre(j.objectif)}`}
                </span>
              </span>
              <BarreProgression className="mt-2" valeur={j.abonnes ?? 0} max={j.objectif} libelle={`Abonnés de ${j.pseudo}`} />
            </span>
            <span aria-hidden className="absolute right-0 bottom-0 left-[60px] h-px bg-ligne group-last/ligne:hidden" />
          </Link>
        ))}
      </ListeGroupee>
    </section>
  );
}
