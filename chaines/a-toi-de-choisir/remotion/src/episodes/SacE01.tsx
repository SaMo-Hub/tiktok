// « Le sac » · épisode 1 — « Ne l'ouvre pas » (pilote de la série A). Script : episodes/2026-11-12-1-sac-e01/script.md
// Chaque plan commence sur un mot de la voix (words.json) ; numéros de ligne = lignes du bloc de code, sans les titres #.
import React from "react";
import {AbsoluteFill} from "remotion";
import voixJson from "../../../episodes/2026-11-12-1-sac-e01/words.json";
import {ancres, BandeSonCompose, dureeEpisode, groupesVoix, Plan, Plans, Voix} from "../lib/episode";
import {clignement, ease, entre, ondule, pop, prog, secousse, useT} from "../lib/anim";
import {MARQUE, NUIT, POLICE} from "../lib/theme";
import {Chambre} from "../decors/Chambre";
import {VoitureAbandonnee} from "../decors/Ville";
import {Billet, Liasse, Sac, Telephone} from "../decors/Objets";
import {BusteToi, ToiDebout} from "../persos/Toi";
import {BadgeEpisode, CarteChiffre, Chrono, EcranChoix, Jauges, SousTitres, TitreCouverture} from "../habillage/Hud";
import {BulleRecue, compteur, EnteteConversation, entree, GrandTelephone, jaugeA, Pilule, Tampon, Vibrations, Zoom} from "./commun";

export const DOSSIER_SAC_E01 = "2026-11-12-1-sac-e01";
const voix = voixJson as Voix;
const A = ancres(voix);
/** Voix + 2,6 s sur l'écran de vote + 0,4 s de couverture (l'image que TikTok prend comme miniature : meta.json → couverture.image_s). */
export const DUREE_SAC_E01 = dureeEpisode(voix, 2.6) + 12;
const FIN = DUREE_SAC_E01 / 30;
export const T_COUVERTURE_SAC_E01 = FIN - 0.4;
const GROUPES = groupesVoix(voix);

const Scene: React.FC<{children: React.ReactNode; fond?: string}> = ({children, fond = NUIT.mur}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", background: fond}}>
    {children}
  </svg>
);

// ------------------------------------------------------------------ PLANS
const plans: Plan[] = [
  {
    // 0 · « Tu viens de trouver deux millions d'euros. » — le sac s'ouvre, toi sidéré
    debut: 0,
    nom: "accroche",
    rendu: ({t}) => (
      <Scene>
        <Zoom s={1 + 0.06 * prog(t, 0, 4, ease.lineaire)} cy={1100}>
          <Chambre />
          <Sac x={660} y={1170} s={0.75 + 0.25 * pop(t, 0.05, 0.4)} plein={prog(t, 0.2, 1.2)} />
          {/* billets qui sautent du sac */}
          {[0, 1, 2, 3].map((i) => {
            const k = prog(t, 0.35 + i * 0.12, 1.4 + i * 0.12, ease.sortie);
            return k > 0 && k < 1 ? <Billet key={i} x={660 + (i - 1.5) * 120 * k} y={1080 - 420 * k + 300 * k * k} angle={k * 220 * (i % 2 ? 1 : -1)} s={0.6} /> : null;
          })}
          <g transform="translate(250,770) scale(0.72)">
            <ToiDebout expression="sidere" regard={[0.6, 0.5]} ouverture={clignement(t, 3.4, 1)} />
          </g>
        </Zoom>
      </Scene>
    ),
  },
  {
    // 1 · « Dans un vieux sac de sport, acheté 15 € d'occasion. » — gros plan, l'étiquette du prix
    debut: A.debut(1),
    nom: "quinze-euros",
    rendu: ({t, T}) => {
      const tPrix = A.mot(1, "15 €") - A.debut(1);
      const k = pop(t, tPrix, 0.4);
      return (
        <Scene>
          <Zoom s={1.75 * entree(t)} cx={660} cy={1100}>
            <Chambre />
            <Sac x={660} y={1170} s={1} />
          </Zoom>
          {/* étiquette de prix attachée à l'anse */}
          <g transform={`translate(${700 + ondule(T, 6, 1.6)},${620}) rotate(${-10 + ondule(T, 4, 1.6)}) scale(${k})`}>
            <path d="M -40,-150 L -10,-20" stroke={MARQUE.papier} strokeWidth={6} />
            <path d="M -130,-20 L 110,-20 L 160,60 L 110,140 L -130,140 Z" fill={MARQUE.choixA} stroke="#15131C" strokeWidth={8} strokeLinejoin="round" />
            <circle cx={118} cy={60} r={14} fill={NUIT.mur} stroke="#15131C" strokeWidth={6} />
            <text x={-12} y={98} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={110} fill="#15131C">
              15 €
            </text>
          </g>
          <text x={540} y={1300} textAnchor="middle" fontFamily={POLICE} fontWeight={800} fontSize={44} fill={MARQUE.gris} opacity={prog(t, tPrix + 0.3, tPrix + 0.6)}>
            D'OCCASION
          </text>
        </Scene>
      );
    },
  },
  {
    // 2 · « Et la suite, c'est toi qui l'écris. » — la promesse du format : deux boutons vides, ton vote
    debut: A.debut(2),
    nom: "promesse",
    rendu: ({t}) => (
      <AbsoluteFill style={{background: MARQUE.encre}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", opacity: 0.25}}>
          <Chambre lampe={0.6} />
        </svg>
        <div style={{position: "absolute", top: 560, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 34, fontFamily: POLICE}}>
          {[MARQUE.choixA, MARQUE.choixB].map((c, i) => (
            <div
              key={c}
              style={{
                width: 760,
                padding: "26px 0",
                borderRadius: 30,
                border: `6px solid ${c}`,
                textAlign: "center",
                fontSize: 110,
                fontWeight: 900,
                color: c,
                transform: `scale(${0.6 + 0.4 * pop(t, 0.1 + i * 0.2, 0.35)})`,
                opacity: Math.min(1, pop(t, 0.1 + i * 0.2, 0.35) * 2),
              }}
            >
              ?
            </div>
          ))}
          <div style={{fontSize: 52, fontWeight: 900, color: MARQUE.papier, opacity: prog(t, 0.6, 0.9)}}>
            Ton vote écrit <span style={{color: MARQUE.neon}}>la suite</span>.
          </div>
        </div>
      </AbsoluteFill>
    ),
  },
  {
    // 2 · « Tu comptes. Ça te prend toute la nuit. » — les liasses s'empilent sur le lit, l'heure file
    debut: A.debut(3),
    nom: "compter",
    rendu: ({t, d}) => {
      const n = Math.round(30 * prog(t, 0.2, d - 0.2, ease.lineaire));
      return (
        <>
          <Scene>
            <Zoom s={1.25 * entree(t)} cx={540} cy={1150}>
              <Chambre lampe={1.2} />
              {Array.from({length: n}).map((_, i) => {
                const c = i % 6;
                const r = Math.floor(i / 6);
                return <Liasse key={i} x={430 + c * 95} y={1170 - r * 22} s={0.42} h={22} angle={(i % 3) - 1} />;
              })}
              <Sac x={880} y={1260} s={0.5} plein={1 - prog(t, 0.2, d)} />
              <g transform="translate(200,840) scale(0.6)">
                <ToiDebout expression="decide" regard={[0.8, 0.6]} ouverture={clignement(t, 2.6)} />
              </g>
            </Zoom>
          </Scene>
          <div style={{position: "absolute", top: 470, width: 1080, textAlign: "center", fontFamily: POLICE}}>
            <span
              style={{
                padding: "10px 32px",
                borderRadius: 999,
                background: MARQUE.encre,
                color: MARQUE.papier,
                fontSize: 64,
                fontWeight: 900,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {["21 h 04", "22 h 37", "23 h 58", "1 h 12", "2 h 58"][Math.min(4, Math.floor(prog(t, 0, d - 0.3, ease.lineaire) * 5))]}
            </span>
          </div>
        </>
      );
    },
  },
  {
    // 3 · « 40 000 billets de 50 €. »
    debut: A.debut(4),
    nom: "carte-volume",
    rendu: ({t}) => (
      <CarteChiffre
        t={t}
        chapitre="1 · Le volume"
        grand="40 000 billets"
        fort="40 000"
        detail="de 50 €. Ça ne rentre pas dans une poche."
        source="calcul : 2 000 000 ÷ 50"
        illustration={
          <g>
            {Array.from({length: 5}).map((_, c) =>
              Array.from({length: 6}).map((__, r) =>
                c * 6 + r < 30 * prog(t, 0, 1.2, ease.lineaire) + 1 ? (
                  <Liasse key={`${c}-${r}`} x={80 + c * 110} y={340 - r * 34 - (c % 2) * 10} s={0.48} h={40} angle={r % 2 ? 2 : -2} />
                ) : null,
              ),
            )}
          </g>
        }
      />
    ),
  },
  {
    // 4 · « Tous neufs. Et leurs numéros se suivent. » — trois billets, numéros consécutifs
    debut: A.debut(5),
    nom: "numeros",
    rendu: ({t}) => {
      const tNum = A.mot(5, "numéros") - A.debut(5);
      return (
        <>
          <Scene fond={MARQUE.encre}>
            {[0, 1, 2].map((i) => (
              <Billet key={i} x={540} y={640 + i * 250} s={2.6 * (0.6 + 0.4 * pop(t, i * 0.12, 0.35))} angle={i % 2 ? 2 : -2} />
            ))}
            <g transform={`translate(540,1700) scale(0.62)`}>
              <BusteToi expression="mefiant" regard={[0, -0.8]} />
            </g>
          </Scene>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                width: 1080,
                top: 640 + i * 250 + 96,
                textAlign: "center",
                fontFamily: "monospace",
                fontSize: 48,
                fontWeight: 900,
                color: MARQUE.encre,
                opacity: prog(t, tNum + i * 0.15, tNum + i * 0.15 + 0.2),
              }}
            >
              <span style={{background: MARQUE.papier, padding: "2px 14px", borderRadius: 8}}>
                EF 4071 9830 0{i + 1}
              </span>
            </div>
          ))}
        </>
      );
    },
  },
  {
    // 5 · « Premier réflexe : tout claquer. » — toi émerveillé, les envies qui apparaissent
    debut: A.debut(6),
    nom: "claquer",
    rendu: ({t}) => <Reve t={t} barre={undefined} expression="emerveille" />,
  },
  {
    // 6 · « Sauf qu'en France, tu ne peux pas payer un commerçant plus de 1 000 € en liquide. »
    debut: A.debut(7),
    nom: "carte-1000",
    rendu: ({t}) => (
      <CarteChiffre
        t={t}
        chapitre="2 · Dépenser"
        grand="1 000 € maximum"
        fort="1 000 €"
        detail="en liquide, pour payer un commerçant en France."
        source="Code monétaire et financier, art. D112-3 · service-public.gouv.fr"
        illustration={
          <g>
            <Liasse x={300} y={260} s={1.1} h={36} />
            <Billet x={300} y={110} s={0.9} angle={-8} />
          </g>
        }
      />
    ),
  },
  {
    // 7 · « Une voiture, un appart ? Impossible en billets. » — les envies barrées
    debut: A.debut(8),
    nom: "impossible",
    rendu: ({t}) => <Reve t={t + 5} barre={A.mot(8, "Impossible") - A.debut(8) + 5} expression="choque" />,
  },
  {
    // 8 · « Alors, la banque ? » — tu pars avec le sac
    debut: A.debut(9),
    nom: "banque",
    rendu: ({t}) => (
      <>
        <Scene>
          <Zoom s={1.15} cy={1000}>
            <Chambre lampe={0.9} />
          </Zoom>
          <g transform={`translate(${entre(t, 0, 2.2, 360, 640, ease.lineaire)},860) scale(0.7)`}>
            <ToiDebout expression="decide" pose="sac" marche={t * 1.4} regard={[0.9, 0]} objet={<Sac x={40} y={140} s={0.42} ouvert={false} />} />
          </g>
        </Scene>
        <div style={{position: "absolute", top: 520, width: 1080, display: "flex", justifyContent: "center"}}>
          <Pilule texte="LA BANQUE ?" t={t} t0={0.15} couleur={MARQUE.choixB} taille={72} />
        </div>
      </>
    ),
  },
  {
    // 9-10 · « Au-delà de 10 000 € d'espèces… elle prévient Tracfin. Automatiquement. »
    debut: A.debut(10),
    nom: "carte-tracfin",
    rendu: ({t}) => (
      <>
        <CarteChiffre
          t={t}
          chapitre="3 · La banque"
          grand="Plus de 10 000 € par mois"
          fort="10 000 €"
          detail="d'espèces déposées : ta banque prévient Tracfin, le service anti-blanchiment de l'État."
          source="Code monétaire et financier, art. R561-31-2 · economie.gouv.fr"
          illustration={
            <g>
              {/* banque stylisée */}
              <path d="M 160,140 L 300,60 L 440,140 Z" fill={MARQUE.encreClaire} stroke="#15131C" strokeWidth={6} strokeLinejoin="round" />
              {[190, 250, 310, 370].map((x) => (
                <rect key={x} x={x} y={150} width={36} height={140} fill="#D9D4E6" stroke="#15131C" strokeWidth={5} />
              ))}
              <rect x={150} y={290} width={300} height={30} fill={MARQUE.encreClaire} stroke="#15131C" strokeWidth={6} />
              <text x={300} y={125} textAnchor="middle" fontFamily={POLICE} fontWeight={900} fontSize={30} fill={MARQUE.papier}>
                €
              </text>
            </g>
          }
        />
        <Tampon texte="SIGNALÉ" t={t} t0={A.debut(11) - A.debut(10)} x={790} y={660} angle={-14} taille={84} />
      </>
    ),
  },
  {
    // 11-12 · « Et garder de l'argent qui n'est pas à toi, ça peut être du vol. Jusqu'à trois ans de prison. »
    debut: A.debut(12),
    nom: "carte-vol",
    rendu: ({t}) => (
      <CarteChiffre
        t={t < A.debut(13) - A.debut(12) ? t : t - (A.debut(13) - A.debut(12))}
        chapitre="4 · La loi"
        grand={t < A.debut(13) - A.debut(12) ? "Garder = vol ?" : "Jusqu'à 3 ans de prison"}
        fort={t < A.debut(13) - A.debut(12) ? "vol" : "3 ans"}
        detail="Garder de l'argent qui n'est pas à toi peut être qualifié de vol."
        source="Code pénal, art. 311-1 et 311-3"
        illustration={
          <g>
            {/* menottes stylisées */}
            {[-1, 1].map((s) => (
              <circle key={s} cx={300 + s * 90} cy={190} r={70} fill="none" stroke="#9AA0AE" strokeWidth={26} />
            ))}
            {[-1, 1].map((s) => (
              <circle key={`c${s}`} cx={300 + s * 90} cy={190} r={70} fill="none" stroke="#15131C" strokeWidth={4} />
            ))}
            <path d="M 260,190 L 340,190" stroke="#9AA0AE" strokeWidth={14} strokeDasharray="14 8" />
          </g>
        }
      />
    ),
  },
  {
    // 14-15 · « Tu repenses au vendeur. Un type pressé, sur un parking. Il n'a même pas compté ta monnaie. »
    debut: A.debut(14),
    nom: "souvenir-parking",
    rendu: ({t, T}) => <Parking t={t} T={T} tMonnaie={A.mot(15, "monnaie.") - A.debut(14)} />,
  },
  {
    // 13-14 · « Tu retournes voir l'annonce. Supprimée. Le compte du vendeur aussi. »
    debut: A.debut(16),
    nom: "annonce",
    rendu: ({t}) => {
      const tSup = A.debut(17) - A.debut(16);
      const tCompte = A.mot(17, "compte") - A.debut(16);
      const gris = prog(t, tSup, tSup + 0.3);
      return (
        <AbsoluteFill style={{background: NUIT.murOmbre}}>
          <GrandTelephone y={400} fond="#F2EEF7">
            <div style={{position: "absolute", top: 70, left: 0, right: 0, filter: `grayscale(${gris})`, opacity: 1 - 0.45 * gris}}>
              <svg width={596} height={420} viewBox="0 0 596 420">
                <rect width={596} height={420} fill={NUIT.murClair} />
                <Sac x={298} y={230} s={0.75} ouvert={false} />
              </svg>
              <div style={{padding: "22px 30px", fontFamily: POLICE}}>
                <div style={{fontSize: 40, fontWeight: 900, color: MARQUE.encre}}>Sac de sport, bon état</div>
                <div style={{fontSize: 64, fontWeight: 900, color: MARQUE.argentFonce, marginTop: 6}}>15 €</div>
                <div style={{fontSize: 30, fontWeight: 600, color: "#6B6780", marginTop: 14}}>Vendu par : J. · il y a 2 jours</div>
              </div>
            </div>
            {t >= tCompte && (
              <div
                style={{
                  position: "absolute",
                  bottom: 60,
                  left: 30,
                  right: 30,
                  padding: "18px 0",
                  borderRadius: 20,
                  background: MARQUE.encre,
                  color: MARQUE.alerte,
                  fontFamily: POLICE,
                  fontSize: 36,
                  fontWeight: 900,
                  textAlign: "center",
                  transform: `scale(${0.7 + 0.3 * pop(t, tCompte, 0.3)})`,
                }}
              >
                Ce compte n'existe plus
              </div>
            )}
          </GrandTelephone>
          <Tampon texte="SUPPRIMÉE" t={t} t0={tSup} x={540} y={760} angle={-12} taille={100} />
        </AbsoluteFill>
      );
    },
  },
  {
    // 15 · « Et là, ton téléphone vibre. Numéro inconnu. »
    debut: A.debut(18),
    nom: "vibre",
    rendu: ({t}) => {
      const v = t < 2.2 ? secousse(t, 6, 60) : {x: 0, y: 0};
      return (
        <Scene>
          <Zoom s={1.55} cx={540} cy={900}>
            <Chambre lampe={0.7} />
          </Zoom>
          <g transform={`translate(540,960)`}>
            <ToiDebout
              expression="inquiet"
              pose="telephone"
              regard={[0.2, 0.8]}
              ouverture={clignement(t, 2.9)}
              objet={
                <g transform={`translate(${v.x},${v.y})`}>
                  <Telephone s={0.55} angle={-10} notif="Il y a eu une erreur." />
                </g>
              }
            />
          </g>
          <Vibrations x={640} y={1260} w={90} h={170} k={t < 2.2 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 14)) : 0} />
        </Scene>
      );
    },
  },
  {
    // 16-18 · les trois messages
    debut: A.debut(19),
    nom: "messages",
    rendu: ({t}) => {
      const t17 = A.debut(20) - A.debut(19);
      const t18 = A.debut(21) - A.debut(19);
      const s = t >= t18 && t < t18 + 0.5 ? secousse(t, 10, 50).x : 0;
      return (
        <AbsoluteFill style={{background: NUIT.murOmbre}}>
          <GrandTelephone y={400} secousse={s}>
            <EnteteConversation nom="Numéro inconnu" sous="+33 6 •• •• •• ••" />
            <div style={{position: "absolute", top: 190, left: 26, right: 26, display: "flex", flexDirection: "column", gap: 22}}>
              <BulleRecue t={t} t0={0.05} texte="Il y a eu une erreur. Ce sac n'était pas à vendre." />
              <BulleRecue t={t} t0={t17} texte="Je passe le récupérer à 7 h." />
              <BulleRecue t={t} t0={t18} texte="Ne l'ouvre pas." fort />
            </div>
          </GrandTelephone>
        </AbsoluteFill>
      );
    },
  },
  {
    // 19 · « Tu ne lui as jamais donné ton numéro. »
    debut: A.debut(22),
    nom: "numero",
    rendu: ({t}) => (
      <Scene>
        <Zoom s={1.4} cy={900}>
          <Chambre lampe={0.5} />
        </Zoom>
        <g transform={`translate(${540 + secousse(t, 3, 40).x},1020) scale(${1.25 * entree(t)})`}>
          <BusteToi expression="panique" regard={[0, 0]} />
        </g>
      </Scene>
    ),
  },
  {
    // 20 · « Il arrive dans quatre heures. Tu lui dis quoi ? »
    debut: A.debut(23),
    nom: "chrono",
    rendu: ({t, T}) => (
      <>
        <Scene>
          <Chambre lampe={0.6} />
          <Sac x={660} y={1170} s={1} ouvert={false} />
          <g transform="translate(250,770) scale(0.72)">
            <ToiDebout expression="mefiant" regard={[0.6, 0.4]} ouverture={clignement(t, 2.4)} />
          </g>
        </Scene>
        <Chrono heure="3 h 02" reste="4 H" legende="avant qu'il arrive" y={450} pulse={Math.abs(Math.sin(T * 4))} />
      </>
    ),
  },
  {
    // 21-22 · le vote
    debut: A.debut(24),
    nom: "vote",
    rendu: ({t}) => (
      <AbsoluteFill style={{background: MARQUE.encre}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", opacity: 0.3}}>
          <Chambre lampe={0.5} />
        </svg>
        <EcranChoix
          question={"Il arrive à 7 h. Tu lui dis quoi ?"}
          a={{mot: "Avouer", detail: "tu lui rends tout"}}
          b={{mot: "Mentir", detail: "« le sac était vide »"}}
          t={t}
          tA={A.mot(24, "Avouer,") - A.debut(24)}
          tB={A.mot(25, "Mentir…") - A.debut(24)}
          episodeSuivant={2}
        />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute"}}>
          <g transform="translate(540,1660) scale(0.62)">
            <BusteToi expression="mefiant" ouverture={clignement(t, 3)} />
          </g>
        </svg>
      </AbsoluteFill>
    ),
  },
  {
    // la couverture, sur les 0,4 dernières secondes : TikTok la prend comme miniature (couverture.image_s)
    debut: FIN - 0.4,
    nom: "couverture",
    rendu: () => <SacE01Couverture />,
  },
];

/** Souvenir (teinte sépia) : le parking de nuit, la voiture, le vendeur en capuche qui tend le sac. */
const Parking: React.FC<{t: number; T: number; tMonnaie: number}> = ({t, T, tMonnaie}) => (
  <>
    <Scene fond="#1A1830">
      <g style={{filter: "sepia(0.55) saturate(0.8)"}}>
        <rect width={1080} height={1920} fill="#1A1830" />
        {/* lampadaire et son cône de lumière */}
        <path d="M 760,520 L 560,1500 L 1060,1500 Z" fill="#FFD27A" opacity={0.16} />
        <rect x={830} y={500} width={18} height={1000} fill="#2A2840" stroke="#15131C" strokeWidth={5} />
        <rect x={720} y={490} width={130} height={30} rx={12} fill="#2A2840" stroke="#15131C" strokeWidth={5} />
        <rect x={0} y={1420} width={1080} height={500} fill="#2B2A3A" />
        {[120, 420, 720].map((x) => (
          <rect key={x} x={x} y={1500} width={16} height={260} fill="#F6F1E7" opacity={0.5} transform={`skewX(-20)`} />
        ))}
        <VoitureAbandonnee x={330} y={1360} s={1.1} couleur="#4B5568" />
        {/* le vendeur : silhouette en capuche, visage dans l'ombre */}
        <g transform={`translate(720,${1000 + ondule(T, 3, 1.2)})`}>
          <path d="M -110,420 L -120,170 C -120,40 -70,-80 0,-80 C 70,-80 120,40 120,170 L 110,420 Z" fill="#232331" stroke="#15131C" strokeWidth={6} />
          <ellipse cx={0} cy={20} rx={62} ry={74} fill="#0E0E16" />
          <circle cx={-20} cy={20} r={5} fill="#F6F1E7" opacity={0.6} />
          <circle cx={20} cy={20} r={5} fill="#F6F1E7" opacity={0.6} />
          <Sac x={-170} y={300} s={0.45} ouvert={false} />
        </g>
        <g transform="translate(240,880) scale(0.62)">
          <ToiDebout expression="neutre" regard={[0.8, 0]} objet={t >= tMonnaie ? <Billet s={0.5} angle={-20} coupure={20} /> : undefined} />
        </g>
      </g>
    </Scene>
    <div style={{position: "absolute", top: 470, width: 1080, display: "flex", justifyContent: "center", gap: 24}}>
      <Pilule texte="PRESSÉ" t={t} t0={A.mot(15, "pressé,") - A.debut(14)} couleur={MARQUE.alerte} taille={56} />
      <Pilule texte="PAS COMPTÉ" t={t} t0={tMonnaie} couleur={MARQUE.alerte} taille={56} />
    </div>
  </>
);

/** Le rêve : toi au milieu de tes envies (plans 5 et 7). `barre` : instant où elles se font barrer. */
const Reve: React.FC<{t: number; barre?: number; expression: "emerveille" | "choque"}> = ({t, barre, expression}) => (
  <>
    <Scene>
      <Zoom s={1.3} cy={1000}>
        <Chambre lampe={1.1} />
      </Zoom>
      <g transform="translate(540,900) scale(0.8)">
        <ToiDebout expression={expression} objet={<Liasse s={0.55} h={26} />} pose="ballants" />
      </g>
    </Scene>
    <div style={{position: "absolute", top: 470, left: 60, width: 960, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 26}}>
      {["VOITURE", "APPART", "VOYAGES", "MONTRE"].map((m, i) => (
        <Pilule key={m} texte={m} t={t} t0={0.3 + i * 0.22} tBarre={barre === undefined ? undefined : barre + i * 0.12} couleur={MARQUE.argent} />
      ))}
    </div>
  </>
);

// ------------------------------------------------------------------ HUD
const Hud: React.FC<{T: number}> = ({T}) => {
  if (T >= FIN - 0.4) return null;
  if (T >= A.debut(24)) return <BadgeEpisode serie="Le sac" episode={1} />;
  const enPoche = jaugeA(T, "En poche", MARQUE.argent, [[0, compteur(T, 0.3, A.fin(0), 0, 2_000_000)]]);
  const soupcon = jaugeA(T, "Soupçon", MARQUE.alerte, [
    [0, "0 %", 0],
    [A.mot(10, "Tracfin."), "20 %", 0.2],
    [A.mot(12, "vol."), "35 %", 0.35],
    [A.mot(18, "inconnu."), "60 %", 0.6],
    [A.debut(22), "80 %", 0.8],
  ]);
  return (
    <>
      <BadgeEpisode serie="Le sac" episode={1} />
      <Jauges jauges={[enPoche, soupcon]} />
    </>
  );
};

export const SacE01: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill style={{background: NUIT.mur, fontFamily: POLICE}}>
      <Plans plans={plans} T={T} fin={FIN} />
      <Hud T={T} />
      <SousTitres groupes={GROUPES} t={T} />
      <BandeSonCompose dossier={DOSSIER_SAC_E01} />
    </AbsoluteFill>
  );
};

/** Couverture (image fixe) : la chambre, le sac ouvert, toi choqué. */
export const SacE01Couverture: React.FC = () => (
  <AbsoluteFill style={{background: NUIT.mur}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Chambre />
      <Sac x={640} y={1180} s={1.05} />
      <g transform="translate(250,780) scale(0.72)">
        <ToiDebout expression="choque" regard={[0.6, 0.5]} />
      </g>
    </svg>
    <TitreCouverture serie="À toi de choisir" episode={1} titre="Le sac" y={330} />
  </AbsoluteFill>
);
