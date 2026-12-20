import { useState } from "react";
import { useSearch } from "wouter";
import { Bell, Pencil, Plus, Trash2 } from "lucide-react";
import { Avatar } from "./Avatar";
import { Balayable } from "./Balayable";
import { BoutonFlottant } from "./BarreOnglets";
import { Bouton, BoutonIcone, Pilule } from "./Bouton";
import { Carte, LigneListe, ListeGroupee } from "./Carte";
import { EnTeteSection } from "./EnTeteSection";
import { Feuille, FeuilleActions } from "./Feuille";
import { AnneauProgression, ArcVivant, BarreProgression, PastilleStatut } from "./Indicateurs";
import { Page } from "./Page";
import { Puce } from "./Puce";
import { SousOnglets } from "./SousOnglets";
import { Squelette, Vide } from "./Vide";
import { Vignette } from "./Vignette";
import { argent, duree, heure, jourSection, nombre, nombreCourt, relatif } from "../lib/format";
import type { StatutCarte } from "@shared/types";

const STATUTS: StatutCarte[] = ["programmee", "rappel", "envoi", "publiee", "erreur", "rappel_passe"];

/** Route cachée #/demo-ui : montre chaque composant de src/ui. ?feuille=1 ouvre la feuille d'actions, ?flottant=1 ajoute le bouton flottant. */
export default function Demo() {
  const recherche = new URLSearchParams(useSearch());
  const [feuille, setFeuille] = useState(recherche.has("feuille"));
  const [formulaire, setFormulaire] = useState(recherche.has("formulaire"));
  const [filtre, setFiltre] = useState("tous");
  const [sous, setSous] = useState("file");
  const [charge, setCharge] = useState(false);
  const section = jourSection(new Date());

  return (
    <Page titre="Composants" sousTitre="Route cachée de contrôle" onRafraichir={() => new Promise((ok) => setTimeout(ok, 800))} actions={<Pilule icone={<Bell size={18} />}>Pause</Pilule>}>
      <EnTeteSection gras={section.gras} gris={section.gris} />
      <div className="flex flex-col gap-3">
        <Balayable
          actions={[
            { id: "heure", libelle: "Heure", icone: <Pencil size={20} />, onClick: () => setFeuille(true) },
            { id: "retirer", libelle: "Retirer", icone: <Trash2 size={20} />, ton: "danger", onClick: () => undefined },
          ]}
        >
          <Carte onClick={() => setFeuille(true)}>
            <div className="flex gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Avatar pseudo="flagrantdelire" tiktok />
                  <span className="chiffres text-corps font-bold">{heure("2026-12-18T17:00:00+01:00")}</span>
                  <PastilleStatut statut="rappel" />
                </div>
                <p className="mt-3 line-clamp-2 text-corps font-bold">Partie 2 : le prix de l'ombre, avec un titre assez long pour passer à la ligne</p>
                <p className="text-legende text-texte-2">La flamme blanche</p>
              </div>
              <Vignette lecture className="w-[84px]" />
            </div>
            <p className="mt-2 text-legende text-texte-3">Balayer vers la gauche, ou toucher pour la feuille</p>
          </Carte>
        </Balayable>
        <Carte pointillee className="flex min-h-16 items-center justify-between py-0">
          <span className="text-corps-2 text-texte-2">Créneau libre · 19:00</span>
          <span className="text-corps-2 font-semibold text-accent">Programmer</span>
        </Carte>
      </div>

      <EnTeteSection gras="En cours" gris="2" petite droite={<span className="text-corps-2 text-accent">Tout voir</span>} />
      <ListeGroupee>
        <LigneListe gauche={<ArcVivant />} titre="Nouvel épisode Ville absurde" detail="« Les lutins » partie 1 est programmée pour dimanche" pied="ville-absurde · Session" droite={<span className="chiffres text-corps-2 text-texte-2">10 min</span>} href="/atelier" />
        <LigneListe gauche={<Bell size={18} className="text-attention" />} titre="Idées de séries" detail="Je t'attends pour le titre" pied="anime-cube" onClick={() => setFormulaire(true)} chevron />
        <LigneListe titre="Ligne sans icône" detail="Le filet reprend la marge de gauche" />
      </ListeGroupee>

      <EnTeteSection gras="Statuts" petite />
      <Carte className="flex flex-col gap-2">
        {STATUTS.map((s) => (
          <PastilleStatut key={s} statut={s} libelle />
        ))}
      </Carte>

      <EnTeteSection gras="Boutons" petite />
      <div className="flex flex-wrap items-center gap-2">
        <Bouton>Principal</Bouton>
        <Bouton variante="secondaire">Secondaire</Bouton>
        <Bouton variante="danger">Danger</Bouton>
        <Bouton variante="fantome">Fantôme</Bouton>
        <Bouton disabled>Désactivé</Bouton>
        <Bouton
          chargement={charge}
          onClick={() => {
            setCharge(true);
            setTimeout(() => setCharge(false), 1600);
          }}
        >
          {charge ? "Programmation…" : "Programmer"}
        </Bouton>
        <BoutonIcone libelle="Plus d'actions" icone={<Plus size={22} />} variante="secondaire" />
      </div>

      <EnTeteSection gras="Puces" petite />
      <div className="flex gap-2 overflow-x-auto pb-1">
        {["tous", "flagrantdelire", "foumaisvrai1"].map((p) => (
          <Puce key={p} actif={filtre === p} compteur={p === "tous" ? 7 : undefined} onClick={() => setFiltre(p)}>
            {p === "tous" ? "Tous" : p}
          </Puce>
        ))}
      </div>

      <EnTeteSection gras="Avatars, progression" petite />
      <Carte className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <Avatar pseudo="flagrantdelire" tiktok taille={44} />
          <Avatar pseudo="foumaisvrai1" taille={44} />
          <Avatar pseudo="etsitoi" src="/inexistant.png" taille={32} />
          <AnneauProgression valeur={8} max={10} libelle="8 places sur 10">8/10</AnneauProgression>
          <ArcVivant taille={24} />
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-corps-2">
            <span>flagrantdelire</span>
            <span className="chiffres text-texte-2">{nombre(455)} / {nombre(10000)}</span>
          </div>
          <BarreProgression valeur={455} max={10000} libelle="Abonnés" />
        </div>
        <p className="chiffres text-corps-2 text-texte-2">
          {nombreCourt(12500)} · {duree(72 * 60)} · {duree(180)} · {argent(1.84)} · {argent(1.84, true)} · {relatif(new Date(Date.now() - 3 * 60_000))}
        </p>
      </Carte>

      <EnTeteSection gras="Squelette et vide" petite />
      <div className="flex gap-3">
        <Squelette className="h-[150px] w-[84px]" />
        <div className="flex flex-1 flex-col gap-2">
          <Squelette className="h-5 w-2/3" />
          <Squelette className="h-4 w-full" />
        </div>
      </div>
      <Carte className="mt-3">
        <Vide titre="Rien à publier" texte="Aucun épisode n'est prêt. Lance une fabrication depuis l'Atelier." action={<Bouton variante="secondaire" taille="pilule">Fabriquer une vidéo</Bouton>} />
      </Carte>

      <SousOnglets
        actif={sous}
        onChange={setSous}
        onglets={[
          { id: "file", libelle: "File" },
          { id: "prets", libelle: "Prêts", compteur: 4 },
          { id: "publiees", libelle: "Publiées" },
          { id: "erreurs", libelle: "Erreurs", compteur: 2, ton: "erreur" },
        ]}
      />
      {recherche.has("flottant") && <BoutonFlottant libelle="Fabriquer une vidéo" icone={<Plus size={28} />} onClick={() => setFormulaire(true)} />}

      <FeuilleActions
        ouverte={feuille}
        onFermer={() => setFeuille(false)}
        titre="Partie 2 : le prix de l'ombre"
        actions={[
          { id: "voir", libelle: "Voir la vidéo", icone: <Pencil size={20} />, onClick: () => undefined },
          { id: "heure", libelle: "Changer l'heure", description: "Choisis un autre créneau ou une autre heure.", icone: <Bell size={20} />, onClick: () => undefined },
          { id: "rappel", libelle: "Passer en automatique", desactive: "Programmé à la main : Buffer ne peut pas le modifier.", icone: <Bell size={20} />, onClick: () => undefined },
          { id: "retirer", libelle: "Retirer de la file", description: "L'épisode est mis de côté, il ne repartira pas tout seul.", icone: <Trash2 size={20} />, danger: true, onClick: () => undefined },
        ]}
      />
      <Feuille
        ouverte={formulaire}
        onFermer={() => setFormulaire(false)}
        titre="Fabriquer une vidéo"
        pied={<Bouton pleine>Lancer la fabrication</Bouton>}
      >
        <p className="pb-4 text-corps text-texte-2">Contenu défilant, pied collé au bas avec la zone de sécurité.</p>
        <label className="block text-corps-2 text-texte-2">
          Titre (optionnel)
          <input className="mt-1 min-h-cible w-full rounded-vignette bg-surface-2 px-3 text-texte" placeholder="Sinon : premier titre de la liste" />
        </label>
      </Feuille>
    </Page>
  );
}
