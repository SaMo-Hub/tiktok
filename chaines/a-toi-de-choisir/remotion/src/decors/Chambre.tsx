// Chambre d'hôtel bon marché, de nuit : le décor d'ouverture de la série « le sac ».
// Plan large 1080×1920 : mur violet nuit, store éclairé par la ville, lit, table de chevet et lampe chaude.
import React from "react";
import {NUIT, PERSO} from "../lib/theme";
import {TRAIT} from "../persos/parts";

/** Fond plein cadre (1080×1920). `lampe` 0..1 = intensité du halo ; `neon` 0..1 = lueur de la ville au store. */
export const Chambre: React.FC<{lampe?: number; neon?: number}> = ({lampe = 1, neon = 1}) => (
  <g>
    <defs>
      <radialGradient id="haloLampe" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={NUIT.lampeHalo} stopOpacity={0.55 * lampe} />
        <stop offset="1" stopColor={NUIT.lampeHalo} stopOpacity={0} />
      </radialGradient>
      <linearGradient id="lueurStore" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={NUIT.fenetreLueur} stopOpacity={0.45 * neon} />
        <stop offset="1" stopColor={NUIT.fenetreLueur} stopOpacity={0} />
      </linearGradient>
    </defs>
    {/* mur */}
    <rect x={0} y={0} width={1080} height={1240} fill={NUIT.mur} />
    {/* bandes de papier peint */}
    {Array.from({length: 12}).map((_, i) => (
      <rect key={i} x={i * 96} y={0} width={44} height={1240} fill={NUIT.murClair} opacity={0.35} />
    ))}
    {/* fenêtre + store à lamelles, lumière de la ville */}
    <rect x={560} y={260} width={420} height={520} fill={NUIT.fenetre} stroke={PERSO.contour} strokeWidth={TRAIT + 2} />
    {Array.from({length: 7}).map((_, i) => (
      <rect key={i} x={600 + i * 54} y={560 - (i % 3) * 60} width={40} height={220 + (i % 3) * 60} fill={NUIT.ville} />
    ))}
    {Array.from({length: 18}).map((_, i) => (
      <rect key={i} x={608 + (i * 47) % 360} y={600 + ((i * 83) % 150)} width={10} height={14} fill={NUIT.villeFenetre} opacity={0.8} />
    ))}
    {Array.from({length: 13}).map((_, i) => (
      <rect key={i} x={566} y={268 + i * 39} width={408} height={22} fill={NUIT.store} opacity={0.82} stroke={NUIT.murOmbre} strokeWidth={2} />
    ))}
    <rect x={560} y={260} width={420} height={520} fill="none" stroke={PERSO.contour} strokeWidth={TRAIT + 2} />
    <rect x={540} y={780} width={460} height={26} fill={NUIT.murClair} stroke={PERSO.contour} strokeWidth={TRAIT} />
    {/* lueur du store sur le mur et le sol */}
    <path d="M 560,806 L 980,806 L 1080,1240 L 380,1240 Z" fill="url(#lueurStore)" />
    {/* climatiseur sous la fenêtre */}
    <rect x={640} y={850} width={260} height={120} rx={8} fill="#B7B2C6" stroke={PERSO.contour} strokeWidth={TRAIT} />
    {Array.from({length: 8}).map((_, i) => (
      <line key={i} x1={656} x2={884} y1={870 + i * 12} y2={870 + i * 12} stroke="#8D88A0" strokeWidth={4} />
    ))}
    {/* plinthe + sol (moquette) */}
    <rect x={0} y={1220} width={1080} height={24} fill={NUIT.plinthe} />
    <rect x={0} y={1244} width={1080} height={676} fill={NUIT.sol} />
    {Array.from({length: 40}).map((_, i) => (
      <circle key={i} cx={(i * 137) % 1080} cy={1290 + ((i * 61) % 600)} r={4} fill={NUIT.solClair} opacity={0.6} />
    ))}
    {/* lit (à gauche) */}
    <rect x={-40} y={760} width={90} height={480} rx={10} fill={NUIT.bois} stroke={PERSO.contour} strokeWidth={TRAIT} />
    <path d="M -40,1010 L 520,1010 L 560,1180 L -40,1180 Z" fill={NUIT.drap} stroke={PERSO.contour} strokeWidth={TRAIT} strokeLinejoin="round" />
    <path d="M -40,1050 L 530,1050 L 566,1210 L -40,1210 Z" fill={NUIT.couverture} stroke={PERSO.contour} strokeWidth={TRAIT} strokeLinejoin="round" />
    <path d="M -40,1170 L 556,1170 L 566,1210 L -40,1210 Z" fill={NUIT.couvertureOmbre} />
    {Array.from({length: 6}).map((_, i) => (
      <path key={i} d={`M ${20 + i * 90},1060 l 30,40 l 30,-40`} stroke={NUIT.couvertureOmbre} strokeWidth={5} fill="none" />
    ))}
    <rect x={-40} y={1210} width={600} height={40} fill={NUIT.boisOmbre} stroke={PERSO.contour} strokeWidth={TRAIT} />
    {/* oreiller */}
    <path d="M 60,960 C 40,920 260,900 290,940 C 310,990 300,1020 280,1030 C 200,1040 80,1040 60,1020 Z" fill="#E7E2F0" stroke={PERSO.contour} strokeWidth={TRAIT} />
    {/* table de chevet + lampe */}
    <rect x={410} y={920} width={150} height={300} fill={NUIT.bois} stroke={PERSO.contour} strokeWidth={TRAIT} />
    <rect x={400} y={906} width={170} height={26} fill={NUIT.boisClair} stroke={PERSO.contour} strokeWidth={TRAIT} />
    <rect x={430} y={980} width={110} height={70} fill={NUIT.boisOmbre} stroke={PERSO.contour} strokeWidth={TRAIT - 1} />
    <circle cx={485} cy={1015} r={7} fill={NUIT.boisClair} />
    <circle cx={480} cy={760} r={330} fill="url(#haloLampe)" />
    <rect x={474} y={790} width={12} height={116} fill="#3A3240" />
    <path d="M 410,800 L 550,800 L 520,700 L 440,700 Z" fill={NUIT.lampe} stroke={PERSO.contour} strokeWidth={TRAIT} strokeLinejoin="round" />
    <ellipse cx={480} cy={906} rx={50} ry={10} fill="#3A3240" />
  </g>
);
