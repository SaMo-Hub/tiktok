// « Le sac » · épisode 2 — « Il savait » (suite du vote MENTIR). Script : episodes/2026-11-14-1-sac-e02/script.md
// Chaque plan commence sur un mot de la voix (words.json) ; numéros de ligne = lignes du bloc de code, sans les titres #.
import React from "react";
import {AbsoluteFill} from "remotion";
import voixJson from "../../../episodes/2026-11-14-1-sac-e02/words.json";
import {ancres, BandeSonCompose, dureeEpisode, groupesVoix, Plan, Plans, Voix} from "../lib/episode";
import {clignement, ease, entre, ondule, pop, prog, secousse, useT} from "../lib/anim";
import {MARQUE, NUIT, PERSO, POLICE} from "../lib/theme";
import {TRAIT} from "../persos/parts";
import {Chambre} from "../decors/Chambre";
import {Liasse, Sac} from "../decors/Objets";
import {BusteToi, ExpressionToi, ToiDebout} from "../persos/Toi";
import {Vendeur} from "../persos/Vendeur";
import {BadgeEpisode, CarteChiffre, EcranChoix, Jauges, SousTitres, TitreCouverture} from "../habillage/Hud";
import {BulleRecue, EnteteConversation, entree, GrandTelephone, jaugeA, Pilule, Zoom} from "./commun";

export const DOSSIER_SAC_E02 = "2026-11-14-1-sac-e02";
const voix = voixJson as Voix;
const A = ancres(voix);
/** Voix + 2,6 s sur l'écran de vote + 0,4 s de couverture (meta.json → couverture.image_s). */
export const DUREE_SAC_E02 = dureeEpisode(voix, 2.6) + 12;
const FIN = DUREE_SAC_E02 / 30;
export const T_COUVERTURE_SAC_E02 = FIN - 0.4;
const GROUPES = groupesVoix(voix);
const C = PERSO.contour;

const Scene: React.FC<{children: React.ReactNode; fond?: string}> = ({children, fond = NUIT.mur}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", background: fond}}>
    {children}
  </svg>
);

/** Rangée de pilules en haut de l'image (sous le HUD). */
const Haut: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 470}) => (
  <div style={{position: "absolute", top, left: 40, width: 1000, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 22}}>{children}</div>
);

// ------------------------------------------------------------------ DÉCORS DE L'ÉPISODE
/**
 * Ta porte d'entrée ouverte, vue de la chambre : le couloir éclairé au néon dans l'encadrement.
 * `dans` = ce qui se tient dans l'encadrement (le vendeur), dessiné entre le couloir et le chambranle.
 */
export const Seuil: React.FC<{dans?: React.ReactNode; neon?: number}> = ({dans, neon = 1}) => (
  <g>
    <rect width={1080} height={1240} fill={NUIT.mur} />
    {Array.from({length: 12}).map((_, i) => (
      <rect key={i} x={i * 96} y={0} width={44} height={1240} fill={NUIT.murClair} opacity={0.35} />
    ))}
    {/* couloir */}
    <rect x={480} y={360} width={420} height={880} fill="#4A4466" />
    <path d="M 480,360 L 900,360 L 820,470 L 560,470 Z" fill="#5A5478" />
    <rect x={600} y={372} width={180} height={18} rx={9} fill="#E9F2FF" opacity={0.9 * neon} />
    <path d="M 600,390 L 780,390 L 900,1000 L 480,1000 Z" fill="#E9F2FF" opacity={0.1 * neon} />
    <path d="M 480,1060 L 900,1060 L 900,1240 L 480,1240 Z" fill="#3B3550" />
    <rect x={548} y={520} width={60} height={540} fill="#3E3858" stroke={C} strokeWidth={4} />
    {dans}
    {/* chambranle + battant ouvert vers la chambre */}
    <rect x={470} y={350} width={440} height={890} fill="none" stroke={C} strokeWidth={TRAIT + 14} />
    <rect x={470} y={350} width={440} height={890} fill="none" stroke={NUIT.boisClair} strokeWidth={14} />
    <path d="M 910,360 L 1040,300 L 1040,1300 L 910,1240 Z" fill={NUIT.bois} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
    <circle cx={1010} cy={820} r={14} fill="#C9B26A" stroke={C} strokeWidth={4} />
    {/* sol de la chambre */}
    <rect x={0} y={1220} width={1080} height={24} fill={NUIT.plinthe} />
    <rect x={0} y={1244} width={1080} height={676} fill={NUIT.sol} />
    <path d="M 480,1244 L 900,1244 L 1000,1500 L 380,1500 Z" fill="#E9F2FF" opacity={0.06 * neon} />
  </g>
);

/** Ta porte fermée, vue de l'intérieur, de nuit ; la lumière du couloir passe dessous. `carte` 0..1 = la carte glisse. */
export const PorteFermee: React.FC<{carte?: number}> = ({carte = 0}) => (
  <g>
    <rect width={1080} height={1150} fill={NUIT.mur} />
    {Array.from({length: 12}).map((_, i) => (
      <rect key={i} x={i * 96} y={0} width={44} height={1150} fill={NUIT.murClair} opacity={0.35} />
    ))}
    <rect x={0} y={1150} width={1080} height={770} fill={NUIT.sol} />
    {Array.from({length: 30}).map((_, i) => (
      <circle key={i} cx={(i * 137) % 1080} cy={1190 + ((i * 61) % 600)} r={4} fill={NUIT.solClair} opacity={0.6} />
    ))}
    <path d="M 310,1150 L 770,1150 L 900,1330 L 180,1330 Z" fill="#E9F2FF" opacity={0.08} />
    {/* la carte, qui sort de sous la porte */}
    <g transform={`translate(${540 + 30 * carte},${1110 + 160 * carte}) rotate(${-14 * carte})`}>
      <rect x={-110} y={-66} width={220} height={132} rx={10} fill="#F6F1E7" stroke={C} strokeWidth={TRAIT} />
      <rect x={-110} y={-66} width={220} height={36} rx={10} fill="#22408A" />
      <rect x={-90} y={-6} width={140} height={12} rx={6} fill="#B9B4C6" />
      <rect x={-90} y={20} width={100} height={12} rx={6} fill="#B9B4C6" />
    </g>
    {/* porte */}
    <rect x={300} y={300} width={480} height={850} fill={NUIT.bois} stroke={C} strokeWidth={TRAIT + 2} />
    <rect x={350} y={360} width={380} height={320} fill="none" stroke={NUIT.boisOmbre} strokeWidth={10} />
    <rect x={350} y={740} width={380} height={350} fill="none" stroke={NUIT.boisOmbre} strokeWidth={10} />
    <circle cx={540} cy={560} r={20} fill="#C9CED6" stroke={C} strokeWidth={TRAIT} />
    <circle cx={540} cy={560} r={8} fill="#2D3550" />
    <rect x={690} y={760} width={60} height={22} rx={10} fill="#C9B26A" stroke={C} strokeWidth={4} />
    <rect x={280} y={282} width={520} height={26} fill={NUIT.boisOmbre} stroke={C} strokeWidth={TRAIT} />
    <rect x={306} y={1146} width={468} height={8} fill="#E9F2FF" opacity={0.85} />
  </g>
);

/** Berline sombre garée, vue de profil (centre au sol), le vendeur au volant : deux reflets dans le noir. */
export const Berline: React.FC<{x: number; y: number; s?: number; yeux?: number}> = ({x, y, s = 1, yeux = 0.8}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={280} ry={22} fill="#000" opacity={0.35} />
    <path
      d="M -262,-26 L -254,-86 C -244,-104 -206,-110 -176,-114 L -112,-186 C -100,-198 112,-198 126,-186 L 192,-114 C 232,-108 256,-96 262,-78 L 266,-26 Z"
      fill="#2E3448"
      stroke={C}
      strokeWidth={TRAIT}
      strokeLinejoin="round"
    />
    <path d="M -98,-176 L 112,-176 L 170,-120 L -154,-120 Z" fill="#10131F" stroke={C} strokeWidth={TRAIT - 1} strokeLinejoin="round" />
    <line x1={12} x2={12} y1={-176} y2={-120} stroke={C} strokeWidth={TRAIT} />
    {/* le conducteur : capuche dans le noir, deux reflets */}
    <path d="M -86,-120 C -90,-160 -70,-176 -44,-176 C -18,-176 2,-160 -2,-120 Z" fill="#1E1E2A" />
    <g fill="#F6F1E7" opacity={yeux}>
      <ellipse cx={-56} cy={-148} rx={5} ry={4} />
      <ellipse cx={-32} cy={-148} rx={5} ry={4} />
    </g>
    <line x1={-240} x2={240} y1={-70} y2={-70} stroke="#232838" strokeWidth={6} />
    {[-170, 170].map((k) => (
      <g key={k}>
        <circle cx={k} cy={-16} r={42} fill="#15161D" stroke={C} strokeWidth={TRAIT} />
        <circle cx={k} cy={-16} r={16} fill="#6E6A7C" />
      </g>
    ))}
    <rect x={244} y={-84} width={20} height={16} rx={4} fill="#FFE9A8" stroke={C} strokeWidth={3} />
    <rect x={-262} y={-82} width={16} height={14} rx={4} fill="#8A2230" stroke={C} strokeWidth={3} />
  </g>
);

/** La rue, de nuit, vue de ta fenêtre (store en haut, cadre sombre) : immeuble d'en face, lampadaire, la berline. */
const RueNuit: React.FC<{zoom?: number; yeux?: number; T: number}> = ({zoom = 1, yeux = 0.8, T}) => (
  <g>
    <Zoom s={zoom} cx={420} cy={1010}>
      <rect width={1080} height={1920} fill={NUIT.ville} />
      {/* immeuble d'en face */}
      <rect x={-20} y={300} width={1120} height={620} fill="#1A1E38" stroke={C} strokeWidth={TRAIT} />
      {Array.from({length: 4}).map((_, r) =>
        Array.from({length: 6}).map((__, c) => (
          <rect
            key={`${r}-${c}`}
            x={40 + c * 175}
            y={360 + r * 135}
            width={90}
            height={80}
            fill={(r * 7 + c * 3) % 5 === 0 ? NUIT.villeFenetre : "#0F1226"}
            opacity={(r * 7 + c * 3) % 5 === 0 ? 0.85 : 1}
            stroke={C}
            strokeWidth={4}
          />
        )),
      )}
      {/* trottoir et chaussée */}
      <rect x={0} y={920} width={1080} height={70} fill="#4B4A5C" stroke={C} strokeWidth={TRAIT} />
      <rect x={0} y={990} width={1080} height={930} fill="#25242F" />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={i} x={i * 200 + 20} y={1300} width={110} height={14} fill="#F6F1E7" opacity={0.35} />
      ))}
      {/* lampadaire */}
      <path d="M 820,520 L 600,1220 L 1080,1220 L 1080,980 Z" fill="#FFD27A" opacity={0.13} />
      <rect x={880} y={500} width={18} height={500} fill="#2A2840" stroke={C} strokeWidth={4} />
      <rect x={780} y={490} width={120} height={28} rx={12} fill="#2A2840" stroke={C} strokeWidth={4} />
      <ellipse cx={820} cy={522} rx={40} ry={8} fill="#FFE9A8" />
      <Berline x={420} y={1110} s={1.05} yeux={yeux * (0.75 + 0.25 * Math.abs(Math.sin(T * 2)))} />
    </Zoom>
    {/* cadre de ta fenêtre + store remonté */}
    <path d="M 0,0 L 1080,0 L 1080,1920 L 0,1920 Z M 60,440 L 1020,440 L 1020,1360 L 60,1360 Z" fill={NUIT.murOmbre} fillRule="evenodd" />
    <rect x={60} y={440} width={960} height={920} fill="none" stroke={C} strokeWidth={TRAIT + 6} />
    {Array.from({length: 3}).map((_, i) => (
      <rect key={i} x={66} y={446 + i * 30} width={948} height={22} fill={NUIT.store} opacity={0.85} stroke={NUIT.murOmbre} strokeWidth={2} />
    ))}
  </g>
);

/** Le vendeur dans l'encadrement de ta porte (Seuil), toi au premier plan à gauche. */
const ScenePorte: React.FC<{t: number; sourire: number; expression: ExpressionToi; zoom?: number; cx?: number; cy?: number; vendeurObjet?: React.ReactNode}> = ({
  t,
  sourire,
  expression,
  zoom = 1,
  cx = 540,
  cy = 960,
  vendeurObjet,
}) => (
  <Scene>
    <Zoom s={zoom} cx={cx} cy={cy}>
      <Seuil
        dans={
          <g transform={`translate(700,${600 + ondule(t, 3, 2.4)}) scale(0.75)`}>
            <Vendeur sourire={sourire} pose={vendeurObjet ? "tient" : "ballants"} objet={vendeurObjet} />
          </g>
        }
      />
      <g transform="translate(230,800) scale(0.74)">
        <ToiDebout expression={expression} regard={[0.9, -0.2]} ouverture={clignement(t, 3.1)} />
      </g>
    </Zoom>
  </Scene>
);

// ------------------------------------------------------------------ PLANS
const plans: Plan[] = [
  {
    // 0 · « Tu as menti. Et il a souri. »
    debut: 0,
    nom: "accroche",
    rendu: ({t}) => {
      const tSouri = A.mot(0, "souri.");
      return (
        <>
          <ScenePorte
            t={t}
            sourire={prog(t, tSouri - 0.1, tSouri + 0.4, ease.sortie)}
            expression={t < tSouri ? "malin" : "inquiet"}
            zoom={1.08 - 0.08 * prog(t, 0, 2, ease.sortie)}
          />
          <Haut>
            <Pilule texte="VOUS AVEZ CHOISI : MENTIR" t={t} t0={0.05} couleur={MARQUE.choixB} taille={50} />
          </Haut>
        </>
      );
    },
  },
  {
    // 1 · « Sept heures pile, sur ton palier : le vendeur du sac aux deux millions. »
    debut: A.debut(1),
    nom: "sept-heures",
    rendu: ({t}) => (
      <>
        <Scene>
          <Zoom s={2.0 * entree(t) + 0.1 * prog(t, 0, 4, ease.lineaire)} cx={700} cy={760}>
            <Seuil
              dans={
                <g transform="translate(700,600) scale(0.75)">
                  <Vendeur sourire={0.6} />
                </g>
              }
            />
          </Zoom>
        </Scene>
        <Haut>
          <Pilule texte="7 H 00" t={t} t0={0.1} couleur={MARQUE.alerte} taille={60} />
          <Pilule texte="2 000 000 €" t={t} t0={A.mot(1, "deux") - A.debut(1)} couleur={MARQUE.argent} taille={60} />
        </Haut>
      </>
    ),
  },
  {
    // 2 · « Tu lui tends le sac. Vide. »
    debut: A.debut(2),
    nom: "sac-vide",
    rendu: ({t}) => {
      const tVide = A.mot(2, "Vide.") - A.debut(2);
      return (
        <>
          <Scene>
            <Zoom s={1.5} cx={700} cy={760}>
              <Seuil
                dans={
                  <g transform="translate(700,600) scale(0.75)">
                    <Vendeur sourire={0.3} />
                  </g>
                }
              />
            </Zoom>
            <Sac x={entre(t, 0, 0.6, 300, 540, ease.sortie)} y={entre(t, 0, 0.6, 1400, 1080, ease.sortie)} s={1.25} plein={0} />
          </Scene>
          <Haut>
            <Pilule texte="VIDE" t={t} t0={tVide} couleur={MARQUE.papier} taille={72} />
          </Haut>
        </>
      );
    },
  },
  {
    // 3 · « Les billets, tu les as glissés sous ton matelas. Tous. » — retour en arrière, une heure plus tôt
    debut: A.debut(3),
    nom: "matelas",
    rendu: ({t}) => {
      const tTous = A.mot(3, "Tous.") - A.debut(3);
      const leve = 1 - prog(t, tTous - 0.1, tTous + 0.3, ease.rebond);
      return (
        <>
          <Scene>
            <g style={{filter: "sepia(0.35)"}}>
              <Zoom s={1.55 * entree(t)} cx={300} cy={1080}>
                <Chambre lampe={1.1} />
                {/* les liasses étalées sur le sommier */}
                {Array.from({length: 12}).map((_, i) => (
                  <Liasse key={i} x={30 + (i % 6) * 88} y={1012 - Math.floor(i / 6) * 18} s={0.36} h={16} angle={(i % 3) - 1} />
                ))}
                {/* le matelas qu'on soulève puis qu'on rabat */}
                <g transform={`rotate(${-11 * leve}, 566, 1210)`}>
                  <path d="M -40,1010 L 520,1010 L 560,1180 L -40,1180 Z" fill={NUIT.drap} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
                  <path d="M -40,1050 L 530,1050 L 566,1210 L -40,1210 Z" fill={NUIT.couverture} stroke={C} strokeWidth={TRAIT} strokeLinejoin="round" />
                  <path d="M -40,1170 L 556,1170 L 566,1210 L -40,1210 Z" fill={NUIT.couvertureOmbre} />
                </g>
              </Zoom>
              <g transform="translate(860,820) scale(0.62)">
                <ToiDebout expression="malin" regard={[-0.9, 0.5]} ouverture={clignement(t, 2.8)} />
              </g>
            </g>
          </Scene>
          <Haut>
            <Pilule texte="6 H 00 · UNE HEURE AVANT" t={t} t0={0.1} couleur={MARQUE.gris} taille={46} />
          </Haut>
        </>
      );
    },
  },
  {
    // 4 · « Il soupèse le sac. »
    debut: A.debut(4),
    nom: "soupese",
    rendu: ({t}) => (
      <ScenePorte
        t={t}
        sourire={0.15}
        expression="inquiet"
        zoom={1.3}
        cx={420}
        cy={900}
        vendeurObjet={
          <g transform={`translate(0,${-40 - 26 * Math.abs(Math.sin(t * 5))})`}>
            <Sac x={0} y={170} s={0.42} ouvert={false} />
          </g>
        }
      />
    ),
  },
  {
    // 4 · « Il passe la main dans la doublure. » — gros plan : le gant qui fouille le sac vide
    debut: A.mot(4, "passe"),
    nom: "doublure",
    rendu: ({t}) => {
      const fouille = ondule(t, 60, 0.9);
      return (
        <Scene fond="#4A4466">
          <Zoom s={entree(t)} cx={540} cy={980}>
            <rect width={1080} height={1920} fill="#4A4466" />
            <path d="M 300,0 L 780,0 L 1080,1920 L 0,1920 Z" fill="#E9F2FF" opacity={0.06} />
            <Sac x={540} y={1060} s={1.45} plein={0} />
            {/* bras ganté qui plonge dans l'ouverture */}
            <path d={`M 1000,560 Q 820,700 ${560 + fouille},${930 + ondule(t, 12, 0.6)}`} stroke={C} strokeWidth={96} strokeLinecap="round" fill="none" />
            <path d={`M 1000,560 Q 820,700 ${560 + fouille},${930 + ondule(t, 12, 0.6)}`} stroke="#232331" strokeWidth={84} strokeLinecap="round" fill="none" />
            <circle cx={560 + fouille} cy={930 + ondule(t, 12, 0.6)} r={46} fill="#121219" stroke={C} strokeWidth={TRAIT} />
          </Zoom>
        </Scene>
      );
    },
  },
  {
    // 5 · « Rien. » — toi, en sueur
    debut: A.debut(5),
    nom: "rien",
    rendu: ({t}) => (
      <Scene>
        <Zoom s={1.5} cy={900}>
          <Chambre lampe={0.6} />
        </Zoom>
        <g transform={`translate(${540 + secousse(t, 2, 40).x},1020) scale(${1.3 * entree(t)})`}>
          <BusteToi expression="inquiet" regard={[0.8, 0]} />
        </g>
      </Scene>
    ),
  },
  {
    // 6 · « Vide ? Alors tu n'as rien à craindre. » — son sourire, en gros plan
    debut: A.debut(6),
    nom: "rien-a-craindre",
    rendu: ({t, d}) => {
      const t2 = A.mot(6, "Alors") - A.debut(6);
      return (
        <>
          <Scene>
            <Zoom s={2.4 + 0.25 * prog(t, 0, d, ease.lineaire)} cx={700} cy={640}>
              <Seuil
                dans={
                  <g transform="translate(700,600) scale(0.75)">
                    <Vendeur sourire={prog(t, t2, t2 + 0.6, ease.sortie)} />
                  </g>
                }
              />
            </Zoom>
          </Scene>
          <div style={{position: "absolute", top: 1080, left: 0, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, fontFamily: POLICE}}>
            {[
              {txt: "« Vide ? »", t0: 0.05},
              {txt: "« Alors tu n'as rien à craindre. »", t0: t2},
            ].map((b) => {
              const k = pop(t, b.t0, 0.3);
              return t < b.t0 ? null : (
                <div
                  key={b.txt}
                  style={{
                    padding: "16px 30px",
                    borderRadius: 26,
                    background: MARQUE.papier,
                    color: MARQUE.encre,
                    fontSize: 46,
                    fontWeight: 900,
                    border: `5px solid ${MARQUE.encre}`,
                    transform: `scale(${0.7 + 0.3 * k})`,
                  }}
                >
                  {b.txt}
                </div>
              );
            })}
          </div>
        </>
      );
    },
  },
  {
    // 7 · « Il repart. Tu respires. »
    debut: A.debut(7),
    nom: "repart",
    rendu: ({t}) => {
      const tResp = A.mot(7, "respires.") - A.debut(7);
      const k = prog(t, 0, 1.6, ease.douce);
      return (
        <Scene>
          <Seuil
            dans={
              <g transform={`translate(${700 - 40 * k},${600 - 90 * k}) scale(${0.75 - 0.35 * k})`} opacity={1 - 0.5 * prog(t, 1.2, 1.9)}>
                <Vendeur yeux={0} marche={t * 1.3} />
              </g>
            }
          />
          <g transform="translate(230,800) scale(0.74)">
            <ToiDebout expression={t < tResp ? "inquiet" : "soulage"} regard={[0.9, -0.2]} ouverture={clignement(t, 3.1)} />
          </g>
        </Scene>
      );
    },
  },
  {
    // 8 · « Sauf que maintenant, tu sais : cet argent est sale. »
    debut: A.debut(8),
    nom: "sale",
    rendu: ({t}) => {
      const tSale = A.mot(8, "sale.") - A.debut(8);
      const k = prog(t, tSale - 0.1, tSale + 0.4, ease.sortie);
      return (
        <>
          <Scene fond={MARQUE.encre}>
            <g transform={`translate(540,820) scale(${2.4 * entree(t)})`}>
              <Liasse s={1} h={40} angle={-4} />
              <g fill="#3B2A1A" opacity={0.75 * k}>
                <ellipse cx={-60} cy={-10} rx={34} ry={18} />
                <ellipse cx={40} cy={10} rx={26} ry={14} />
                <ellipse cx={80} cy={-24} rx={14} ry={9} />
                <ellipse cx={-10} cy={22} rx={12} ry={7} />
              </g>
            </g>
            <g transform="translate(540,1260) scale(0.62)">
              <BusteToi expression="mefiant" regard={[0, -0.8]} ouverture={clignement(t, 2.7)} />
            </g>
          </Scene>
          <Haut>
            <Pilule texte="ARGENT SALE" t={t} t0={tSale} couleur={MARQUE.alerte} taille={64} />
          </Haut>
        </>
      );
    },
  },
  {
    // 9-12 · la carte « recel »
    debut: A.debut(9),
    nom: "carte-recel",
    rendu: ({T}) => {
      const etapes = [
        {t0: A.debut(9), grand: "Garder en le sachant = recel", fort: "recel", detail: "Détenir une chose qui vient d'un crime ou d'un délit, en le sachant.", source: "Code pénal, art. 321-1"},
        {t0: A.debut(10), grand: "5 ans de prison", fort: "5 ans", detail: "et 375 000 € d'amende, au maximum.", source: "Code pénal, art. 321-1"},
        {t0: A.debut(11), grand: "L'amende : jusqu'à la moitié", fort: "la moitié", detail: "de la valeur de ce que tu as gardé.", source: "Code pénal, art. 321-3"},
        {t0: A.debut(12), grand: "1 000 000 €", fort: "1 000 000 €", detail: "d'amende possible pour toi, au maximum.", source: "calcul : 2 000 000 € ÷ 2"},
      ];
      let i = 0;
      etapes.forEach((e, k) => {
        if (T >= e.t0) i = k;
      });
      const e = etapes[i];
      const t = T - e.t0;
      return (
        <CarteChiffre
          t={t}
          chapitre="1 · Le recel"
          grand={e.grand}
          fort={e.fort}
          detail={e.detail}
          source={e.source}
          illustration={
            i < 2 ? (
              <g>
                {/* balance de la justice, penchée du côté des liasses */}
                <rect x={292} y={60} width={16} height={260} fill="#6B6780" stroke={C} strokeWidth={4} />
                <rect x={220} y={316} width={160} height={24} rx={8} fill="#6B6780" stroke={C} strokeWidth={4} />
                <g transform="rotate(-10, 300, 80)">
                  <rect x={120} y={72} width={360} height={14} rx={7} fill="#6B6780" stroke={C} strokeWidth={4} />
                  <path d="M 140,86 L 110,190 M 140,86 L 170,190 M 460,86 L 430,190 M 460,86 L 490,190" stroke="#6B6780" strokeWidth={4} />
                  <path d="M 90,190 L 190,190 C 180,222 100,222 90,190 Z" fill="#9AA0AE" stroke={C} strokeWidth={4} />
                  <path d="M 410,190 L 510,190 C 500,222 420,222 410,190 Z" fill="#9AA0AE" stroke={C} strokeWidth={4} />
                  <Liasse x={460} y={170} s={0.36} h={20} />
                </g>
                <circle cx={300} cy={80} r={14} fill={MARQUE.choixA} stroke={C} strokeWidth={4} />
              </g>
            ) : (
              <g>
                {/* deux piles : la moitié part en amende */}
                {[0, 1].map((p) =>
                  Array.from({length: 6}).map((_, r) => <Liasse key={`${p}-${r}`} x={180 + p * 240} y={300 - r * 34} s={0.6} h={30} angle={r % 2 ? 2 : -2} />),
                )}
                {i === 3 && <path d="M 330,110 L 510,330 M 510,110 L 330,330" stroke={MARQUE.alerte} strokeWidth={22} strokeLinecap="round" opacity={prog(t, 0.2, 0.5)} />}
                <line x1={300} x2={300} y1={40} y2={340} stroke={MARQUE.gris} strokeWidth={6} strokeDasharray="16 12" />
              </g>
            )
          }
        />
      );
    },
  },
  {
    // 13 · « Tu regardes par la fenêtre. »
    debut: A.debut(13),
    nom: "fenetre",
    rendu: ({t}) => (
      <Scene>
        <Zoom s={1.25 * entree(t)} cx={640} cy={760}>
          <Chambre lampe={0.5} />
        </Zoom>
        <g transform="translate(330,820) scale(0.74)">
          <ToiDebout expression="mefiant" regard={[1, -0.4]} ouverture={clignement(t, 2.9)} />
        </g>
      </Scene>
    ),
  },
  {
    // 14-15 · « Il n'est pas parti. Il est assis dans une voiture, juste en bas. Et il fixe ta fenêtre. »
    debut: A.debut(14),
    nom: "voiture",
    rendu: ({t, T}) => {
      const tFixe = A.debut(15) - A.debut(14);
      const z = 1 + 1.3 * prog(t, tFixe - 0.2, tFixe + 0.8, ease.douce);
      return (
        <>
          <Scene fond={NUIT.ville}>
            <RueNuit T={T} zoom={z} yeux={t < tFixe ? 0.7 : 1} />
          </Scene>
          {t < tFixe && (
            <Haut top={1200}>
              <Pilule texte="PAS PARTI" t={t} t0={0.2} couleur={MARQUE.alerte} taille={56} />
            </Haut>
          )}
        </>
      );
    },
  },
  {
    // 16-18 · « Ton téléphone vibre. C'est lui. » + les deux messages
    debut: A.debut(16),
    nom: "messages",
    rendu: ({t}) => {
      const t17 = A.debut(17) - A.debut(16);
      const t18 = A.debut(18) - A.debut(16);
      const s = t < 0.8 ? secousse(t, 10, 50).x : 0;
      return (
        <AbsoluteFill style={{background: NUIT.murOmbre}}>
          <GrandTelephone y={420} secousse={s}>
            <EnteteConversation nom="Numéro inconnu" sous="hier, 3 h 02 · aujourd'hui, 7 h 06" />
            <div style={{position: "absolute", top: 190, left: 26, right: 26, display: "flex", flexDirection: "column", gap: 22}}>
              <div style={{opacity: 0.4, display: "flex", flexDirection: "column", gap: 22}}>
                <BulleRecue t={1} t0={0} texte="Je passe le récupérer à 7 h." />
                <BulleRecue t={1} t0={0} texte="Ne l'ouvre pas." />
              </div>
              <BulleRecue t={t} t0={t17} texte="Les numéros se suivent." />
              <BulleRecue t={t} t0={t18} texte="Dépense UN SEUL billet, et je saurai où tu es." fort />
            </div>
          </GrandTelephone>
        </AbsoluteFill>
      );
    },
  },
  {
    // 19 · « Il savait. »
    debut: A.debut(19),
    nom: "il-savait",
    rendu: ({t}) => (
      <Scene fond={MARQUE.alerteFonce}>
        <defs>
          <radialGradient id="vignetteSavait" cx="0.5" cy="0.5" r="0.6">
            <stop offset="0.3" stopColor={MARQUE.alerteFonce} stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.7} />
          </radialGradient>
        </defs>
        <rect width={1080} height={1920} fill={MARQUE.alerteFonce} />
        <g transform={`translate(${540 + secousse(t, 4, 40).x},960) scale(${1.45 + 0.25 * prog(t, 0, 0.8, ease.sortie)})`}>
          <BusteToi expression="panique" regard={[0, 0]} />
        </g>
        <rect width={1080} height={1920} fill="url(#vignetteSavait)" />
      </Scene>
    ),
  },
  {
    // 20 · « Et là, quelque chose glisse sous ta porte. »
    debut: A.debut(20),
    nom: "sous-la-porte",
    rendu: ({t}) => {
      const tGlisse = A.mot(20, "glisse") - A.debut(20);
      return (
        <Scene>
          <Zoom s={1 + 0.35 * prog(t, tGlisse, tGlisse + 1.4, ease.douce)} cx={560} cy={1200}>
            <PorteFermee carte={prog(t, tGlisse, tGlisse + 1.1, ease.sortie)} />
          </Zoom>
        </Scene>
      );
    },
  },
  {
    // 21-22 · « Une carte. Police judiciaire. » puis « Au dos, à la main : Appelez-moi. Avant lui. »
    debut: A.debut(21),
    nom: "carte-police",
    rendu: ({t}) => {
      const tDos = A.debut(22) - A.debut(21);
      const tAvant = A.mot(22, "Avant") - A.debut(21);
      const tAppel = A.mot(22, "Appelez-moi.") - A.debut(21);
      // retournement : la carte s'écrase sur sa largeur puis réapparaît côté dos
      const f = prog(t, tDos, tDos + 0.35, ease.lineaire);
      const sx = Math.abs(Math.cos(f * Math.PI));
      const dos = f >= 0.5;
      const k = pop(t, 0, 0.4);
      return (
        <AbsoluteFill style={{background: NUIT.murOmbre, fontFamily: POLICE}}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", opacity: 0.35}}>
            <PorteFermee carte={1} />
          </svg>
          <div
            style={{
              position: "absolute",
              left: 140,
              top: 600,
              width: 800,
              height: 480,
              borderRadius: 28,
              background: dos ? "#FBF8F0" : "#F6F1E7",
              border: `8px solid ${MARQUE.encre}`,
              boxShadow: "0 24px 0 rgba(0,0,0,0.35)",
              transform: `rotate(${-4 + 4 * k}deg) scale(${(0.7 + 0.3 * k) * 1}) scaleX(${sx})`,
              overflow: "hidden",
            }}
          >
            {!dos ? (
              <>
                <div style={{height: 130, background: "#22408A", color: MARQUE.papier, fontSize: 64, fontWeight: 900, letterSpacing: 4, display: "flex", alignItems: "center", justifyContent: "center"}}>
                  POLICE JUDICIAIRE
                </div>
                <div style={{padding: "40px 50px", color: MARQUE.encre}}>
                  <div style={{fontSize: 52, fontWeight: 900}}>Capitaine A. Ferrand</div>
                  <div style={{fontSize: 36, fontWeight: 700, color: "#6B6780", marginTop: 14}}>Brigade financière</div>
                  <div style={{fontSize: 36, fontWeight: 700, color: "#6B6780", marginTop: 8}}>Tél. 06 •• •• •• ••</div>
                </div>
              </>
            ) : (
              <div style={{padding: "90px 60px", color: "#1F3FA6", fontStyle: "italic", fontWeight: 700, transform: "rotate(-3deg)"}}>
                <div style={{fontSize: 92, opacity: prog(t, Math.min(tAppel, tDos + 0.6), Math.min(tAppel, tDos + 0.6) + 0.3)}}>Appelez-moi.</div>
                <div style={{fontSize: 92, marginTop: 20, position: "relative", display: "inline-block", opacity: prog(t, tAvant, tAvant + 0.3)}}>
                  Avant lui.
                  <div style={{position: "absolute", left: 0, bottom: -6, height: 10, borderRadius: 5, background: MARQUE.alerte, width: `${100 * prog(t, tAvant + 0.3, tAvant + 0.7, ease.sortie)}%`}} />
                </div>
              </div>
            )}
          </div>
        </AbsoluteFill>
      );
    },
  },
  {
    // 23 · « Lui en bas, la police à ta porte. Tu fais quoi ? » — deux menaces, deux cadres
    debut: A.debut(23),
    nom: "deux-menaces",
    rendu: ({t, T}) => {
      const tPolice = A.mot(23, "police") - A.debut(23);
      const tQuoi = A.mot(23, "quoi") - A.debut(23);
      const cadre = (y: number, t0: number, contenu: React.ReactNode, id: string) => {
        const k = pop(t, t0, 0.35);
        return (
          <g transform={`translate(540,${y + 210}) scale(${t < t0 ? 0 : 0.7 + 0.3 * k}) translate(-540,${-(y + 210)})`}>
            <clipPath id={id}>
              <rect x={90} y={y} width={900} height={420} rx={30} />
            </clipPath>
            <g clipPath={`url(#${id})`}>{contenu}</g>
            <rect x={90} y={y} width={900} height={420} rx={30} fill="none" stroke={MARQUE.encre} strokeWidth={10} />
          </g>
        );
      };
      return (
        <>
          <Scene fond={MARQUE.encre}>
            {cadre(
              470,
              0,
              <g transform="translate(540,690) scale(0.85) translate(-540,-1050)">
                <rect x={-200} y={600} width={1480} height={900} fill={NUIT.ville} />
                <rect x={-200} y={990} width={1480} height={500} fill="#25242F" />
                <path d="M 820,520 L 600,1220 L 1080,1220 L 1080,980 Z" fill="#FFD27A" opacity={0.13} />
                <Berline x={540} y={1110} s={1.1} yeux={0.75 + 0.25 * Math.abs(Math.sin(T * 2))} />
              </g>,
              "cadreLui",
            )}
            {cadre(
              930,
              tPolice,
              <g>
                <rect x={90} y={930} width={900} height={420} fill={NUIT.mur} />
                <g transform="translate(540,1150) scale(0.62) translate(-540,-850)">
                  <PorteFermee carte={1} />
                </g>
              </g>,
              "cadrePolice",
            )}
            <g transform={`translate(860,1150) scale(${0.4 * pop(t, tQuoi, 0.35)})`}>
              <BusteToi expression="panique" ouverture={clignement(t, 2.5)} />
            </g>
          </Scene>
          <div style={{position: "absolute", top: 490, left: 120, fontFamily: POLICE}}>
            <Pilule texte="LUI" t={t} t0={0.1} couleur={MARQUE.alerte} taille={44} />
          </div>
          <div style={{position: "absolute", top: 950, left: 120, fontFamily: POLICE}}>
            <Pilule texte="LA POLICE" t={t} t0={tPolice} couleur={MARQUE.choixB} taille={44} />
          </div>
        </>
      );
    },
  },
  {
    // 24-26 · le vote
    debut: A.debut(24),
    nom: "vote",
    rendu: ({t}) => (
      <AbsoluteFill style={{background: MARQUE.encre}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute", opacity: 0.3}}>
          <PorteFermee carte={0} />
        </svg>
        <EcranChoix
          question={"Lui en bas, la police à ta porte. Tu fais quoi ?"}
          a={{mot: "Appeler", detail: "tu rappelles la police"}}
          b={{mot: "Fuir", detail: "tu pars avec le sac"}}
          t={t}
          tA={0}
          tB={A.mot(25, "Fuir,") - A.debut(24)}
          episodeSuivant={3}
        />
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: "absolute"}}>
          <g transform="translate(540,1660) scale(0.62)">
            <BusteToi expression="inquiet" ouverture={clignement(t, 3)} />
          </g>
        </svg>
      </AbsoluteFill>
    ),
  },
  {
    // la couverture, sur les 0,4 dernières secondes : TikTok la prend comme miniature (couverture.image_s)
    debut: FIN - 0.4,
    nom: "couverture",
    rendu: () => <SacE02Couverture />,
  },
];

// ------------------------------------------------------------------ HUD
const Hud: React.FC<{T: number}> = ({T}) => {
  if (T >= FIN - 0.4) return null;
  if (T >= A.debut(24)) return <BadgeEpisode serie="Le sac" episode={2} />;
  const enPoche = jaugeA(T, "En poche", MARQUE.argent, [[0, "2 000 000 €"]]);
  const soupcon = jaugeA(T, "Soupçon", MARQUE.alerte, [
    [0, "80 %", 0.8],
    [A.mot(7, "respires."), "45 %", 0.45],
    [A.debut(14), "65 %", 0.65],
    [A.debut(18), "85 %", 0.85],
    [A.mot(21, "Police"), "99 %", 0.99],
  ]);
  return (
    <>
      <BadgeEpisode serie="Le sac" episode={2} />
      <Jauges jauges={[enPoche, soupcon]} />
    </>
  );
};

export const SacE02: React.FC = () => {
  const T = useT();
  return (
    <AbsoluteFill style={{background: NUIT.mur, fontFamily: POLICE}}>
      <Plans plans={plans} T={T} fin={FIN} />
      <Hud T={T} />
      <SousTitres groupes={GROUPES} t={T} />
      <BandeSonCompose dossier={DOSSIER_SAC_E02} />
    </AbsoluteFill>
  );
};

/** Couverture (image fixe) : le vendeur qui sourit dans l'encadrement de ta porte, toi choqué. */
export const SacE02Couverture: React.FC = () => (
  <AbsoluteFill style={{background: NUIT.mur}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <Zoom s={1.12} cx={600} cy={300}>
        <Seuil
          dans={
            <g transform="translate(700,600) scale(0.75)">
              <Vendeur sourire={1} />
            </g>
          }
        />
        <g transform="translate(230,800) scale(0.74)">
          <ToiDebout expression="choque" regard={[0.9, -0.2]} />
        </g>
      </Zoom>
    </svg>
    <TitreCouverture serie="Le sac" episode={2} titre="Il savait" y={240} />
  </AbsoluteFill>
);
