"""Études d'yeux : copies quasi conformes de références (planche d'yeux anime + personnages de The Black Orb).

Ce sont des ÉTUDES pour apprendre la construction (formes anguleuses, aplats, calques) : comme l'étalon, elles ne
vont jamais telles quelles dans une vidéo publiée ; on en dérive nos propres yeux.
Chaque œil est tracé à la main dans le repère du gros plan de référence (out/t4/ref/yeux-anime/m-<nom>.png, 1100 px de large).
Usage : python3 outils/yeux_copies.py  → public/visages/yeux-etude/<nom>.svg + out/t4/yeux-copies.jpg (référence au-dessus, copie dessous)
"""
import os, subprocess

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.join(ICI, "..")
SORTIE = os.path.join(RACINE, "public", "visages", "yeux-etude")
REF = os.path.join(RACINE, "out", "t4", "ref", "yeux-anime")

L = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'

YEUX = {}

# ───────────────────────── planche anime : Gabriel (bleu) ─────────────────────────
YEUX["gabriel"] = (350, "#ffffff", f'''
<defs>
<clipPath id="ga-iris"><path d="M487 250 C487 172 530 132 625 132 C720 132 763 172 763 250 C763 286 750 309 725 309 L525 310 C500 310 487 286 487 250 Z"/></clipPath>
<linearGradient id="ga-reflet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a1010"/><stop offset="0.35" stop-color="#6e5550"/><stop offset="1" stop-color="#b9a7a2"/></linearGradient>
<linearGradient id="ga-joue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0b4b0" stop-opacity="0.15"/><stop offset="0.6" stop-color="#e7a09c" stop-opacity="0.85"/><stop offset="1" stop-color="#e7a09c" stop-opacity="0.2"/></linearGradient>
</defs>
<g id="09 Plis de paupiere" {L} stroke="#1d1a1c" stroke-width="4.5">
<path d="M237 36 C290 18 360 12 430 21"/>
<path d="M496 32 L738 40 C790 62 835 95 868 131"/>
</g>
<g id="08 Rouge sous le coin externe"><path d="M266 222 C290 262 340 296 400 310 C420 316 440 320 452 318 C420 326 385 322 350 306 C310 288 280 256 266 222 Z" fill="url(#ga-joue)"/></g>
<g id="02 Blanc de l'oeil"><path d="M262 140 L570 136 L570 312 L440 310 C400 300 370 285 350 268 L305 236 Z" fill="#ffffff"/></g>
<g id="03 Ombre du blanc">
<path d="M262 140 L570 136 L570 196 L300 214 Z" fill="#a593a6"/>
<path d="M300 214 L570 196 L570 222 L306 236 Z" fill="#dcbcc4"/>
</g>
<g id="04 Regard" clip-path="url(#ga-iris)">
<g id="Pupille + iris">
<rect id="iris - fond clair" x="480" y="130" width="290" height="190" fill="#8fd3ee"/>
<path id="iris - bleu moyen" d="M480 130 H770 V250 C735 232 700 228 668 250 C650 262 610 262 592 250 C560 228 520 232 480 258 Z" fill="#4f8fd6"/>
<path id="iris - bleu sombre" d="M480 130 H770 V214 C735 196 700 190 664 214 C650 224 612 224 598 214 C562 190 522 196 480 226 Z" fill="#2c3f8c"/>
<path id="iris - reflet violet" d="M640 130 H770 V196 C740 180 700 172 660 178 Z" fill="#6b3d8f" fill-opacity="0.75"/>
<path id="iris - rayons sombres" d="M520 150 L540 200 L528 204 L506 156 Z M556 142 L572 190 L560 192 L544 146 Z M700 150 L716 196 L704 200 L690 154 Z" fill="#1d2a66"/>
<g id="iris - arcs" {L} stroke="#2f6fc0" stroke-width="6">
<path d="M522 232 C526 262 540 284 562 296"/><path d="M546 228 C552 250 562 266 578 276"/>
<path d="M708 226 C706 252 696 272 680 286"/><path d="M730 236 C730 262 720 282 704 296"/>
</g>
<path id="iris - lueur du bas" d="M560 312 C580 296 606 290 632 290 C660 290 690 296 706 312 Z" fill="#c4ecf6"/>
<path id="iris - anneau clair" d="M588 268 C610 258 660 258 684 268 C660 276 612 276 588 268 Z" fill="#b6e6f4"/>
<ellipse id="pupille" cx="628" cy="206" rx="20" ry="33" fill="#5a2a6c" stroke="#e9d8f2" stroke-width="3"/>
<circle id="lumiere blanche" cx="662" cy="192" r="12" fill="#ffffff"/>
</g>
</g>
<g id="05 Contour de l'iris"><path d="M487 250 C487 172 530 132 625 132 C720 132 763 172 763 250 C763 286 750 309 725 309 L525 310 C500 310 487 286 487 250 Z" fill="none" stroke="#1c2752" stroke-width="5"/></g>
<g id="06 Reflet sur le bord"><ellipse cx="490" cy="286" rx="17" ry="8" fill="#ffffff"/></g>
<g id="07 Contour du bas" {L} stroke="#1d1a1c" stroke-width="5"><path d="M350 268 C378 290 410 306 444 310 L752 306"/></g>
<g id="01 Masse des cils">
<path id="aile - dessous" d="M82 64 L262 140 L306 238 L298 240 L212 128 Z" fill="#7a4d55"/>
<path id="cils violets" d="M690 132 C750 140 800 160 836 200 C856 224 870 248 878 272 C850 236 818 210 780 190 C750 174 720 164 690 158 Z" fill="#5d3a6e"/>
<path id="masse noire" d="M80 62 C200 70 380 70 500 68 C600 70 690 86 760 112 C820 138 858 168 886 202 C846 176 800 152 748 136 C700 138 600 140 500 136 L262 140 L212 128 Z" fill="#0c0a0c"/>
<path id="reflet des cils" d="M392 132 C410 112 440 102 470 100 L680 108 C706 116 726 126 742 136 L500 136 Z" fill="url(#ga-reflet)"/>
<path id="stries" d="M506 100 L560 136 L544 136 L492 100 Z M546 102 L600 136 L586 136 L534 102 Z M590 104 L640 136 L628 136 L578 104 Z" fill="#0c0a0c"/>
</g>
''')

# ───────────────────────── planche anime : Camael (gris) ─────────────────────────
YEUX["camael"] = (380, "#ffffff", f'''
<defs>
<clipPath id="ca-iris"><path d="M424 262 C424 182 500 138 615 138 C730 138 806 190 806 262 C806 300 798 326 784 344 C700 346 600 356 512 380 C460 350 424 312 424 262 Z"/></clipPath>
<linearGradient id="ca-joue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0b4b0" stop-opacity="0.2"/><stop offset="1" stop-color="#eaa6a4" stop-opacity="0.9"/></linearGradient>
</defs>
<g id="09 Plis de paupiere" {L} stroke="#1d1a1c" stroke-width="4.5">
<path d="M218 106 C280 86 350 70 416 62"/>
<path d="M476 58 L770 66 C815 96 858 126 896 156"/>
</g>
<g id="08 Rouge sous le coin externe"><path d="M330 322 C350 352 385 372 424 378 L380 378 C356 366 340 346 330 322 Z" fill="url(#ca-joue)"/></g>
<g id="02 Blanc de l'oeil"><path d="M290 172 L520 140 L520 380 L420 376 C390 366 366 348 350 326 L262 240 Z" fill="#ffffff"/></g>
<g id="03 Ombre du blanc">
<path d="M290 172 L520 140 L520 216 L318 262 L270 222 Z" fill="#b99aa6"/>
<path d="M318 262 L520 216 L520 236 L340 286 Z" fill="#e3c3c6"/>
<path d="M205 162 L300 166 L270 222 L318 262 L340 286 L352 326 C296 286 246 228 205 162 Z" fill="#8c7482"/>
</g>
<g id="04 Regard" clip-path="url(#ca-iris)">
<g id="Pupille + iris">
<rect id="iris - fond" x="415" y="135" width="405" height="250" fill="#9aa4ba"/>
<path id="iris - gris clair" d="M470 250 C520 226 580 218 640 218 C700 218 750 228 800 250 V385 H470 Z" fill="#bfc7d6"/>
<path id="iris - ombre du haut" d="M415 135 H820 V226 C770 204 710 198 650 204 C590 198 520 206 415 246 Z" fill="#4c4c66"/>
<g id="iris - festons" fill="#5e5e7c"><circle cx="482" cy="186" r="15"/><circle cx="516" cy="180" r="15"/><circle cx="550" cy="178" r="15"/><circle cx="700" cy="186" r="15"/><circle cx="734" cy="192" r="15"/><circle cx="768" cy="200" r="15"/></g>
<path id="iris - coeur creme" d="M524 288 C522 258 560 244 590 262 C602 286 620 300 640 300 C664 300 690 282 700 258 C730 244 768 260 764 292 C756 332 700 348 640 348 C580 352 528 328 524 288 Z" fill="#f8e6da"/>
<ellipse id="iris - rose" cx="644" cy="326" rx="72" ry="18" fill="#f5b8c0" fill-opacity="0.75"/>
<g id="iris - graduations" fill="#e6ebf2">
<path d="M486 268 l14 -4 l4 18 l-14 4 Z M494 300 l14 -6 l6 18 l-14 6 Z M508 332 l13 -8 l8 16 l-13 8 Z M528 358 l12 -9 l9 14 l-12 9 Z"/>
<path d="M776 262 l14 4 l-4 16 l-14 -4 Z M770 292 l14 5 l-6 16 l-14 -5 Z"/>
</g>
<circle id="pupille" cx="632" cy="250" r="44" fill="#5b6682" stroke="#2c3148" stroke-width="7"/>
<path id="pupille - reflet" d="M596 236 C604 214 624 204 646 208 C628 214 612 226 606 246 Z" fill="#8f9ab4"/>
<g id="lumiere blanche" fill="#ffffff"><ellipse cx="628" cy="176" rx="12" ry="16"/><circle cx="640" cy="297" r="4.5"/></g>
</g>
</g>
<g id="05 Contour de l'iris"><path d="M512 380 C460 350 424 312 424 262 C424 182 500 138 615 138 C730 138 806 190 806 262 C806 300 798 326 784 344" fill="none" stroke="#23232d" stroke-width="5"/></g>
<g id="06 Reflets sur le bord" fill="#ffffff"><circle cx="468" cy="318" r="12"/><circle cx="800" cy="270" r="5"/></g>
<g id="07 Contour du bas" {L} stroke="#1d1a1c" stroke-width="5">
<path d="M416 372 C440 378 470 380 500 378"/><path d="M520 376 C600 356 700 346 792 342"/>
<path d="M176 238 C200 234 224 234 246 238" stroke-width="4"/><path d="M276 308 C302 310 328 316 350 326" stroke-width="4"/>
</g>
<g id="01 Masse des cils">
<path id="masse grise" d="M110 130 C170 126 230 118 290 108 C370 92 450 78 520 76 C600 76 690 90 760 116 C830 146 890 190 942 236 C900 214 860 196 830 190 C870 222 896 256 906 292 C880 250 846 216 800 190 C740 152 660 130 560 126 C500 128 440 136 380 150 L300 166 L214 166 Z" fill="#2a2831"/>
<path id="epi 1" d="M222 64 C232 82 250 98 276 108 L262 112 C238 102 224 84 222 64 Z" fill="#2a2831"/>
<path id="epi 2" d="M372 48 C374 66 384 80 400 90 L386 92 C374 80 370 66 372 48 Z" fill="#2a2831"/>
<path id="reflet gris" d="M468 122 C520 116 600 118 660 126 C730 138 790 166 836 200 C860 220 876 236 886 252 C856 226 820 204 780 186 C720 160 650 146 580 140 L470 140 Z" fill="#b4aaab"/>
<path id="eclats gris" d="M344 142 L414 130 L416 140 L352 150 Z M244 158 L312 148 L312 156 L262 164 Z" fill="#b4aaab"/>
</g>
''')

# ───────────────────────── planche anime : Azrael (ambre) ─────────────────────────
YEUX["azrael"] = (375, "#ffffff", f'''
<defs>
<clipPath id="az-iris"><path d="M490 250 C490 200 540 165 641 165 C742 165 792 200 792 250 C792 290 775 318 752 329 L528 340 C505 322 490 290 490 250 Z"/></clipPath>
<linearGradient id="az-reflet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1c0f0c"/><stop offset="0.5" stop-color="#5d3a2e"/><stop offset="1" stop-color="#6f4838"/></linearGradient>
<linearGradient id="az-joue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0b4b0" stop-opacity="0.15"/><stop offset="0.6" stop-color="#e8a49c" stop-opacity="0.85"/><stop offset="1" stop-color="#e8a49c" stop-opacity="0.25"/></linearGradient>
</defs>
<g id="09 Plis de paupiere" {L} stroke="#1d1a1c" stroke-width="4.5">
<path d="M196 72 L412 72"/><path d="M456 75 L800 88 C845 104 885 118 920 132"/>
<path d="M230 84 C262 90 296 98 328 106"/><path d="M116 146 C150 156 184 170 214 186"/>
</g>
<g id="08 Rouge sous le coin externe"><path d="M226 236 C262 290 310 336 360 350 C430 366 500 366 570 362 C500 374 420 372 350 356 C296 336 252 292 226 236 Z" fill="url(#az-joue)"/></g>
<g id="02 Blanc de l'oeil"><path d="M246 164 L570 182 L570 340 L420 345 C404 344 392 340 386 334 Z" fill="#ffffff"/></g>
<g id="03 Ombre du blanc">
<path d="M246 164 L570 182 L570 220 L322 254 Z" fill="#b2a2bd"/>
<path d="M322 254 L570 220 L570 248 L340 276 Z" fill="#e2c8cb"/>
</g>
<g id="04 Regard" clip-path="url(#az-iris)">
<g id="Pupille + iris">
<rect id="iris - fond brun" x="480" y="165" width="320" height="185" fill="#6d3f1f"/>
<path id="iris - pourtour" d="M500 230 C505 300 525 330 545 338 L745 332 C770 320 782 290 784 240 L772 246 C768 290 758 312 740 320 L552 326 C532 316 518 290 514 232 Z" fill="#c58b45"/>
<g id="iris - lobes creme" fill="#f1d089">
<path d="M522 232 C548 204 606 192 640 202 C642 216 640 230 634 242 C600 234 556 240 518 256 Z"/>
<path d="M660 202 C700 190 752 204 776 232 L778 254 C740 240 700 236 666 242 C660 230 658 216 660 202 Z"/>
</g>
<g id="iris - lobes clairs" fill="#f8e4ae">
<path d="M520 276 C560 268 600 270 632 278 L628 330 L548 334 C530 316 520 296 520 276 Z"/>
<path d="M668 278 C700 270 742 272 776 282 C776 304 766 322 750 330 L672 330 Z"/>
</g>
<path id="iris - ombre du haut" d="M480 165 H800 V204 C750 192 700 190 650 196 C600 190 540 194 480 212 Z" fill="#4a2814"/>
<path id="pupille en losange" d="M650 250 L663 278 L652 332 L648 332 L637 278 Z" fill="#fbeed2"/>
<g id="lumiere blanche" fill="#ffffff"><ellipse cx="648" cy="184" rx="22" ry="6"/><circle cx="524" cy="240" r="11"/><circle cx="740" cy="318" r="5"/></g>
</g>
</g>
<g id="05 Contour de l'iris"><path d="M528 340 C505 322 490 290 490 250 C490 200 540 165 641 165 C742 165 792 200 792 250 C792 290 775 318 752 329" fill="none" stroke="#4a2a14" stroke-width="5"/></g>
<g id="07 Contour du bas" {L} stroke="#1d1a1c" stroke-width="5"><path d="M205 232 L300 320 C330 342 370 346 420 345 L818 325"/></g>
<g id="01 Masse des cils">
<path id="masse noire" d="M72 86 L300 102 L745 122 L838 150 L900 242 C860 220 826 206 790 200 L700 190 L246 164 L405 338 L384 340 L190 150 Z" fill="#0c0a0c"/>
<path id="reflet des cils" d="M262 110 L742 127 L700 189 L262 163 Z" fill="url(#az-reflet)"/>
<path id="stries" d="M300 108 L344 164 L328 163 L286 108 Z M380 112 L424 168 L408 167 L366 112 Z" fill="#0c0a0c"/>
<g id="eclats" fill="#b98a6a"><ellipse cx="656" cy="134" rx="9" ry="5"/><ellipse cx="676" cy="130" rx="6" ry="4"/></g>
</g>
''')

# ───────────────────────── The Black Orb : héros (œil doré) ─────────────────────────
YEUX["heros"] = (864, "#e9a37c", f'''
<defs><clipPath id="he-ouv"><path d="M150 488 L410 500 L780 520 C860 580 925 650 945 735 L900 770 C820 800 700 815 560 812 L430 802 C340 780 250 720 140 592 Z"/></clipPath></defs>
<g id="10 Sourcil"><path d="M52 122 C150 72 330 62 520 128 C710 196 900 292 1066 468 C1020 470 986 432 948 398 C800 284 640 212 480 168 C330 128 180 122 58 136 Z" fill="#120a06"/></g>
<g id="09 Plis de paupiere" {L}>
<path d="M68 268 C250 246 450 282 620 332 C780 382 900 442 962 512" stroke="#7c4a1c" stroke-width="14"/>
<path d="M182 356 C400 350 620 402 800 472 C872 502 922 542 942 584" stroke="#b06a1e" stroke-width="14"/>
</g>
<g id="02 Blanc de l'oeil"><path d="M150 488 L410 500 L780 520 C860 580 925 650 945 735 L900 770 C820 800 700 815 560 812 L430 802 C340 780 250 720 140 592 Z" fill="#dcdce2"/></g>
<g id="03 Regard" clip-path="url(#he-ouv)">
<path id="ombre du blanc" d="M140 480 H420 V590 L140 596 Z" fill="#7272b8"/>
<path id="ombre cote nez" d="M800 640 L960 640 L960 760 L840 700 Z" fill="#7272b8"/>
<g id="Pupille + iris">
<path id="iris" d="M398 500 L764 518 C812 560 828 650 802 732 C792 772 770 798 740 804 L440 798 C400 772 370 700 374 620 C376 570 384 530 398 500 Z" fill="#7b4a0c"/>
<path id="iris - bord sombre" d="M398 500 C384 530 376 570 374 620 C370 700 400 772 440 798 L462 798 C424 770 398 700 400 622 C402 572 410 530 424 502 Z" fill="#5a3406"/>
<circle id="pupille lumineuse" cx="602" cy="640" r="90" fill="#f3ba4c"/>
</g>
</g>
<g id="04 Contour du bas" {L}>
<path d="M130 600 C170 660 220 715 270 750 C320 780 380 800 430 806" stroke="#3a2208" stroke-width="16"/>
<path d="M440 815 C560 835 720 838 900 822" stroke="#e58a22" stroke-width="22"/>
</g>
<g id="01 Masse des cils"><path d="M66 378 C200 374 420 398 560 438 C720 480 862 540 932 640 C948 682 952 712 950 736 C930 700 900 660 860 622 C780 562 650 524 540 514 L400 502 L160 490 L142 596 C100 520 76 440 66 378 Z" fill="#0d0a12"/></g>
''')

# ───────────────────────── The Black Orb : rival blond (œil vert mi-clos) ─────────────────────────
YEUX["blond"] = (786, "#fbe6cc", f'''
<defs>
<clipPath id="bl-iris"><path d="M464 340 L882 348 C892 400 882 460 852 506 C700 542 560 536 470 522 C454 470 454 400 464 340 Z"/></clipPath>
<linearGradient id="bl-deg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b1a1c"/><stop offset="0.55" stop-color="#33282a"/><stop offset="1" stop-color="#2f3d2c"/></linearGradient>
</defs>
<g id="09 Pli de paupiere" {L}><path d="M100 70 C300 96 600 116 860 136 C940 146 990 162 1006 192" stroke="#9c6c56" stroke-width="14"/></g>
<g id="02 Blanc de l'oeil"><path d="M160 344 L466 342 L468 522 L300 512 C262 490 232 460 200 420 Z" fill="#f4e0ea"/></g>
<g id="03 Ombre du blanc"><path d="M160 344 L466 342 L464 420 L200 420 Z" fill="#c8a0d8"/></g>
<g id="04 Regard" clip-path="url(#bl-iris)">
<g id="Pupille + iris">
<rect id="iris" x="445" y="330" width="460" height="220" fill="url(#bl-deg)"/>
<ellipse id="pupille" cx="662" cy="420" rx="92" ry="84" fill="#2a1418" fill-opacity="0.7"/>
<path id="iris - vert du bas" d="M470 470 C560 500 760 506 860 470 L852 510 C700 542 560 536 470 522 Z" fill="#3d4a34" fill-opacity="0.8"/>
<g id="lumiere blanche" fill="#ffffff"><ellipse cx="596" cy="368" rx="36" ry="17" transform="rotate(-4 596 368)"/><circle cx="730" cy="486" r="18"/></g>
</g>
</g>
<g id="05 Cils cote nez" {L} stroke="#7c5c9c" stroke-width="10"><path d="M898 384 C925 410 946 440 960 472"/><path d="M884 410 C906 432 926 458 940 486"/><path d="M905 362 C940 380 972 410 992 446" stroke="#a889c0"/></g>
<g id="06 Contour du bas" {L}>
<path d="M124 396 C170 440 220 494 268 546" stroke="#5a2a1e" stroke-width="13"/>
<path d="M296 560 C400 592 550 612 664 604 C560 624 420 618 296 572 Z" fill="#7c1e14" stroke="#7c1e14" stroke-width="6"/>
<path d="M746 582 L936 590" stroke="#9c7c62" stroke-width="10"/>
<path d="M430 712 L680 712" stroke="#f1b2a2" stroke-width="8"/>
<path d="M240 660 L400 686" stroke="#f1c8b4" stroke-width="7"/>
</g>
<g id="01 Masse des cils"><path d="M80 198 C250 214 400 244 520 244 L850 244 C922 260 976 310 1002 400 C1002 420 994 440 986 452 C962 402 924 356 884 346 L464 340 L160 344 L106 330 C90 290 80 240 80 198 Z" fill="#3a1614"/></g>
''')

# ───────────────────────── The Black Orb : héros en uniforme (œil sombre, regard baissé) ─────────────────────────
YEUX["uniforme"] = (853, "#f1d6f6", f'''
<g id="10 Sourcil"><path d="M70 8 C300 -8 560 18 770 86 C910 136 1040 226 1100 300 L1100 340 C1010 252 860 180 700 140 C500 86 300 52 76 32 Z" fill="#1a1238"/></g>
<g id="09 Plis de paupiere" {L}>
<path d="M86 186 C250 242 450 312 650 346 C800 366 930 382 996 422" stroke="#4c3c7c" stroke-width="12"/>
<path d="M510 404 C650 400 820 416 900 442 C930 456 946 476 950 496" stroke="#6c5c9c" stroke-width="9"/>
<path d="M560 426 C700 426 820 442 882 472" stroke="#8c7cb4" stroke-width="7"/>
</g>
<g id="02 Blanc de l'oeil"><path d="M170 450 L432 502 L442 652 L330 622 C290 600 250 570 214 520 Z" fill="#aac8ff"/></g>
<g id="03 Ombre du blanc"><path d="M170 450 L432 502 L432 592 L262 556 Z" fill="#3a5cf0"/></g>
<g id="04 Regard"><g id="Pupille + iris"><path id="iris" d="M430 498 L890 498 C906 560 902 620 872 666 C780 702 600 706 470 682 L436 642 C426 592 426 540 430 498 Z" fill="#141a42"/><path id="iris - reflet bas" d="M470 640 C600 676 780 672 880 630 L872 666 C780 702 600 706 470 682 Z" fill="#1f2a66"/></g></g>
<g id="05 Cils cote nez" {L} stroke="#3a4ad2" stroke-width="12"><path d="M906 590 C936 600 964 612 986 628"/><path d="M914 612 C928 640 940 666 946 692"/></g>
<g id="06 Contour du bas" {L}>
<path d="M136 480 C176 530 214 578 250 622" stroke="#2a1a4a" stroke-width="10"/>
<path d="M268 652 C400 700 520 746 662 766 C540 770 390 730 268 664 Z" fill="#221442" stroke="#221442" stroke-width="6"/>
<path d="M736 750 L926 766" stroke="#6c5282" stroke-width="12"/>
</g>
<g id="01 Masse des cils"><path d="M74 288 C200 340 380 400 520 430 C650 440 780 440 860 470 C920 492 960 532 976 572 C986 602 986 622 990 636 C960 612 930 602 900 592 L890 498 L430 498 L170 450 L132 482 C100 420 84 350 74 288 Z" fill="#0f1030"/></g>
''')


def ecrire():
    os.makedirs(SORTIE, exist_ok=True)
    tmp = os.path.join(RACINE, "out", "t4", "yeux-copies")
    os.makedirs(tmp, exist_ok=True)
    paires = []
    for nom, (h, fond, corps) in YEUX.items():
        svg = f'<svg width="1100" height="{h}" viewBox="0 0 1100 {h}" fill="none" xmlns="http://www.w3.org/2000/svg">{corps}</svg>\n'
        chemin = os.path.join(SORTIE, f"{nom}.svg")
        open(chemin, "w").write(svg)
        png = os.path.join(tmp, f"{nom}.png")
        subprocess.run(["rsvg-convert", "-w", "1100", "-b", fond, chemin, "-o", png], check=True)
        paire = os.path.join(tmp, f"paire-{nom}.jpg")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(REF, f"m-{nom}.png"), "-i", png,
                        "-filter_complex", "[0][1]hstack,scale=1650:-1", paire], check=True)
        paires.append(paire)
    return paires


if __name__ == "__main__":
    for p in ecrire():
        print(p)
