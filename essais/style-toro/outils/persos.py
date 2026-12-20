"""Données des visages : œil de base, sourcil de base, tête, et expressions de chaque personnage.

Coordonnées du gabarit 1024 x 1024 (centres des yeux de référence en (312, 440) et (712, 440)).
Tout est dessiné pour le côté GAUCHE de l'écran ; le côté droit est le miroir autour de x = 512.
Chemins : commandes absolues M, C, L, Z seulement (courbes de Bézier posées à la main d'après
les relevés de outils/mesure.py et outils/sourcils.py sur les références recadrées).

Paramètres d'un œil (oeil / oeil_g / oeil_d) :
  ferme   0..1   paupière haute (masse de cils + pli) qui descend sur la paupière basse
  monte   0..1   paupière basse qui remonte (sourire, plissé)
  pente   deg    rotation du groupe haut autour du centre (+ = coin intérieur vers le bas)
  courbe  px     flexion du groupe haut au centre (+ = vers le bas), pour un œil fermé en arc
  rot     deg    rotation de tout l'œil (+ = coin intérieur vers le bas)
  ech, echy      échelle de tout l'œil / échelle verticale
  dx, dy         déplacement de tout l'œil
  iris (dx, dy, échelle)   regard
  haut_dx, haut_dy, bas_dy glissements du groupe haut / de la paupière basse
  sans_pli       masque le pli de paupière
Paramètres d'un sourcil (sourcil / sourcil_g / sourcil_d) : dx, dy, rot (+ = bout intérieur vers
le bas), courbe (+ = milieu vers le haut), ech, echy.
"""

NOIR = '#0b0909'

# ---------------------------------------------------------------- Toro (le gars aux cheveux blancs)
TORO_OEIL = {
    'centre': (318, 445),
    'ouv': (305, 125, 62),           # centre x, demi-largeur, hauteur d'ouverture au centre
    'c_blanc': '#efe3dc',
    # paupière haute = bord bas de la masse de cils, du coin extérieur (gauche) au coin intérieur
    'haut': 'M 186 446 C 196 425 222 415 252 420 C 300 426 370 424 404 434 C 416 440 424 452 428 468',
    # paupière basse, du coin intérieur au coin extérieur
    'bas': 'C 420 482 405 489 380 491 C 340 493 300 492 280 490 C 245 485 205 470 186 446',
    'iris': (330, 432, 78, 70),
    # iris en trapèze : flancs presque droits qui se resserrent vers le bas, fond plat (relevés x260-410)
    'iris_calques': [{'d': 'M 250 372 L 410 372 L 409 430 C 405 455 397 474 387 491 L 285 493 '
                           'C 271 478 261 460 254 432 Z', 'c': '#0b0909'}],
    'pupille': [{'e': (330, 445, 34, 34), 'c': '#0b0909'}],
    'reflets': [{'e': (327, 428, 14, 6.5), 'c': '#ffffff', 'suit_paupiere': True}],
    'trait_bas': [{'d': 'M 222 474 C 260 487 330 494 380 492 C 400 490 412 486 420 480', 'c': '#f8ead6', 'trait': 3}],
    'cils': [{'d': 'M 182 454 C 172 447 166 433 169 421 C 174 410 190 403 210 399 C 250 395 300 398 340 403 '
                   'C 370 406 395 411 410 418 C 422 424 430 432 433 442 C 435 452 435 462 432 471 '
                   'C 428 464 424 456 420 450 C 417 444 412 440 405 437 C 380 428 330 424 290 422 '
                   'C 260 421 235 417 220 418 C 208 419 199 424 195 432 C 192 440 188 451 182 454 Z', 'c': NOIR}],
    'pli': [{'d': 'M 330 387 C 350 385 372 388 392 394 C 405 398 418 405 428 414 C 425 416 422 415 418 413 '
                  'C 405 407 392 403 378 400 C 362 396 345 391 330 387 Z', 'c': NOIR}],
}
TORO_SOURCIL = {
    'centre': (305, 220), 'demi': 100, 'c': NOIR,
    'd': 'M 206 228 C 240 215 300 207 345 207 C 370 207 392 209 402 216 C 406 222 405 232 400 236 '
         'C 380 230 350 226 320 224 C 280 223 240 225 206 228 Z',
}


def tete(c, x0=72, x1=952, bas=905):
    """Tête ronde en aplat (comparaison seulement) : bords x0..x1, menton à bas."""
    l, r = x0, x1; m = (l + r) / 2; w = r - l
    s = (f'<path d="M {m} -40 C {r - 0.17 * w} -40 {r} 40 {r} 330 L {r} {bas - 295} '
         f'C {r} {bas - 105} {r - 0.14 * w} {bas} {m} {bas} C {l + 0.14 * w} {bas} {l} {bas - 105} {l} {bas - 295} '
         f'L {l} 330 C {l} 40 {l + 0.17 * w} -40 {m} -40 Z" fill="{c}"/>')
    return [s]


def joue(cx, cy, rx, ry, c, o):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{c}" opacity="{o}" filter="url(#flou)"/>'


def etoile(x, y, r, c, bord):
    """Petite étincelle à quatre branches."""
    k = r * 0.22
    d = (f'M {x} {y - r} C {x + k * 0.4} {y - k} {x + k} {y - k * 0.4} {x + r} {y} '
         f'C {x + k} {y + k * 0.4} {x + k * 0.4} {y + k} {x} {y + r} '
         f'C {x - k * 0.4} {y + k} {x - k} {y + k * 0.4} {x - r} {y} '
         f'C {x - k} {y - k * 0.4} {x - k * 0.4} {y - k} {x} {y - r} Z')
    return f'<path d="{d}" fill="{c}" stroke="{bord}" stroke-width="2"/>'


def B(d, c=NOIR):
    return f'<path d="{d}" fill="{c}"/>'


TORO = {
    'tete': tete('#f3cf98'),
    'oeil': TORO_OEIL,
    'sourcil': TORO_SOURCIL,
    'expressions': {
        'neutre': {
            'sourcil_g': {'dx': 22, 'ech': 0.78, 'dy': -2},
            'sourcil_d': {'dx': 85, 'ech': 0.7, 'dy': -5},
            'bouche': [B('M 410 732 C 412 726 420 724 432 722 C 470 718 520 716 560 713 C 590 711 620 707 640 708 '
                         'C 650 710 652 722 650 735 C 648 745 642 749 632 750 C 600 752 570 755 545 758 '
                         'C 520 762 500 768 490 767 C 470 764 445 760 420 759 C 412 759 409 755 409 748 Z')],
        },
        'sourire_leger': {
            'sourcil_d': {'dx': 55, 'dy': 2},
            'bouche': [B('M 428 648 C 460 651 500 656 530 651 C 565 645 595 638 612 626 C 618 621 624 618 628 620 '
                         'C 626 630 615 640 600 645 C 570 655 530 662 500 660 C 470 658 445 654 428 648 Z')],
        },
        'sourire_coin': {
            'oeil': {'ferme': 0.2},
            'oeil_g': {'dx': 8},
            'oeil_d': {'ech': 1.15, 'echy': 0.85},
            'sourcil_g': {'dx': -3, 'dy': 107, 'ech': 0.72},
            'sourcil_d': {'dx': 75, 'dy': 106, 'ech': 1.1},
            'bouche': [B('M 407 744 C 420 752 440 758 465 762 C 500 766 540 762 565 754 C 590 744 608 725 620 705 '
                         'C 626 694 632 684 640 674 C 648 676 654 682 656 688 C 650 700 642 716 630 732 '
                         'C 612 755 588 768 560 774 C 530 780 495 780 465 775 C 440 770 420 760 407 748 Z')],
        },
        'sourire': {
            'oeil': {'ferme': 0.12, 'monte': 0.1, 'rot': -4, 'courbe': -8},
            'sourcil': {'dx': 35, 'dy': 85, 'rot': -8, 'ech': 0.9},
            'bouche': [B('M 437 692 C 445 710 462 728 485 737 C 510 744 560 738 600 729 C 630 722 660 712 676 698 '
                         'L 688 676 C 700 688 710 703 713 718 C 705 740 690 755 672 763 C 650 776 620 788 590 792 '
                         'C 570 795 555 797 542 797 C 520 790 500 778 484 768 C 465 756 440 745 425 731 Z')],
        },
        'clin': {
            'oeil_g': {'ferme': 0.22},
            'oeil_d': {'ferme': 1.0, 'courbe': -102, 'sans_pli': True, 'pente': -6, 'haut_echy': 0.42, 'dy': 30},
            'sourcil_g': {'dx': 55, 'dy': 78, 'rot': -6, 'ech': 0.9},
            'sourcil_d': {'dx': 47, 'dy': 100, 'rot': -3, 'courbe': 6},
            'extras': {'etincelle': [etoile(778, 452, 16, '#ffffff', '#e8d6b0')]},
            'bouche': [B('M 420 718 C 425 713 432 714 437 718 C 455 738 480 758 505 768 C 525 776 560 776 600 773 '
                         'C 625 770 645 758 660 745 L 676 699 C 688 701 698 706 702 714 C 695 730 680 755 665 767 '
                         'C 650 780 630 787 600 789 C 570 791 540 791 515 789 C 490 782 465 765 446 745 '
                         'C 436 735 428 728 420 718 Z')],
        },
        'cri': {
            'sourcil': {'dx': 35, 'dy': 117, 'rot': 3, 'ech': 0.9},
            'bouche': [B('M 425 700 C 445 706 465 716 485 720 C 520 726 560 716 608 699 C 640 690 665 683 684 673 '
                         'L 704 643 C 715 660 724 680 730 695 C 722 718 705 740 680 760 C 650 780 620 788 590 790 '
                         'C 560 793 530 792 505 787 C 480 781 455 774 427 768 C 424 750 424 720 425 700 Z')],
        },
        'agace': {
            'oeil': {'ferme': 0.0, 'pente': 10, 'courbe': 6, 'ech': 1.05, 'dy': 6, 'monte': 0.08},
            'oeil_d': {'pente': 7, 'dy': 12},
            'sourcil': {'dx': 30, 'dy': 100, 'rot': 14, 'ech': 0.85},
            'bouche': [B('M 402 686 C 430 662 470 646 520 644 C 560 640 600 640 630 652 C 645 660 660 668 668 680 '
                         'C 662 684 655 678 645 670 C 620 655 580 649 540 650 C 490 652 440 666 402 686 Z')],
        },
        'moue': {
            'oeil': {'ferme': 0.1},
            'sourcil_g': {'dx': 85, 'dy': 68, 'rot': 3},
            'sourcil_d': {'dx': -35, 'dy': 55, 'rot': 8},
            'bouche': [B('M 510 748 C 512 735 516 722 525 712 C 540 700 580 690 620 683 C 650 678 680 670 700 666 '
                         'C 722 662 742 668 754 678 C 762 682 768 682 774 681 C 772 690 768 696 760 697 '
                         'C 748 694 738 692 726 692 C 690 694 650 700 615 706 C 585 711 560 716 548 722 '
                         'C 536 728 528 738 522 752 C 518 756 512 754 510 748 Z')],
        },
    },
}

# ---------------------------------------------------------------- Mia (la fille blonde)
MIA_BRUN = '#140d0b'
MIA_OEIL = {
    'centre': (300, 425),
    'ouv': (296, 190, 200),
    'c_blanc': '#fbf7f2',
    'haut': 'M 172 430 C 174 390 178 360 186 345 C 196 330 215 316 240 312 C 270 308 310 312 335 321 '
            'C 360 330 380 350 395 372 C 404 388 412 404 420 430',
    'bas': 'C 418 480 380 537 300 538 C 230 538 185 500 172 430',
    'marge_iris': 14,
    'iris': (316, 438, 88, 112),
    'iris_calques': [
        {'d': 'M 228 438 C 228 360 262 326 316 326 C 370 326 404 360 404 438 C 404 495 375 528 316 529 C 257 528 228 495 228 438 Z', 'c': '#070506'},
        {'d': 'M 236 466 C 255 438 378 438 396 466 C 394 496 362 513 316 514 C 270 513 238 496 236 466 Z', 'c': '#5b4136'},
    ],
    'pupille': [{'e': (316, 410, 46, 56), 'c': '#070506'}],
    # cœur plus large que haut, gros lobes, pointe courte (relevé sur « triste »)
    'reflets': [{'d': 'M 310 474 C 304 456 280 452 280 471 C 280 488 296 500 311 512 C 326 500 342 488 341 470 '
                      'C 340 452 316 456 310 474 Z', 'c': '#fffaf6'}],
    # paupière basse collée à l'œil, petite pointe de cil côté extérieur
    'trait_bas': [{'d': 'M 192 500 C 205 515 240 534 300 538 C 350 540 385 528 402 505 C 406 503 408 507 406 512 '
                        'C 392 535 355 550 300 549 C 245 548 210 530 196 515 L 184 523 C 187 513 189 506 192 500 Z', 'c': NOIR}],
    'cils': [{'d': 'M 168 420 C 160 405 153 390 152 372 L 140 352 C 150 350 156 344 158 334 C 160 322 160 312 156 298 '
                   'C 168 302 176 298 186 292 C 205 280 232 268 262 268 C 300 268 330 278 355 289 '
                   'C 380 300 398 314 410 322 L 434 330 C 424 336 420 344 420 352 C 422 372 426 390 437 410 '
                   'C 428 410 422 414 418 424 C 412 404 404 388 395 372 C 380 350 360 330 335 321 '
                   'C 310 312 270 308 240 312 C 215 316 196 330 186 345 C 178 360 174 390 176 424 Z', 'c': NOIR}],
    'pli': [{'d': 'M 168 300 C 190 272 230 254 272 252 C 250 258 215 270 190 290 C 182 296 174 300 168 300 Z', 'c': NOIR}],
}
MIA_SOURCIL = {
    'centre': (322, 210), 'demi': 75, 'c': MIA_BRUN,
    'd': 'M 262 214 C 262 204 272 198 290 197 C 320 195 355 194 378 198 C 392 201 398 208 396 218 '
         'C 394 226 386 229 376 227 C 350 222 318 221 290 223 C 272 225 262 222 262 214 Z',
}
MIA_JOUES = [joue(290, 600, 150, 42, '#ec9443', 0.35), joue(734, 600, 150, 42, '#ec9443', 0.35)]


def decaler(el, dx, dy):
    """Déplace un calque déjà écrit (élément SVG) : enveloppe dans un groupe translaté."""
    return f'<g transform="translate({dx} {dy})">{el}</g>'


def larme(x, y0, y1, o=6):
    """Filet de larme qui coule de la paupière basse en ondulant un peu, goutte au bout."""
    a, b = y0 + (y1 - y0) / 3, y0 + 2 * (y1 - y0) / 3
    return (f'<path d="M {x - 3} {y0} C {x - 3 - o} {a} {x - 4 + o} {b} {x - 4} {y1 - 8} '
            f'C {x - 9} {y1 - 2} {x - 9} {y1 + 10} {x} {y1 + 12} C {x + 9} {y1 + 10} {x + 9} {y1 - 2} {x + 4} {y1 - 8} '
            f'C {x + 4 + o} {b} {x + 3 - o} {a} {x + 3} {y0} Z" fill="#cfe9f2" stroke="#9cc6d6" stroke-width="1.5"/>')


MIA = {
    'tete': tete('#f5cd86', 70, 954, 945),
    'joues': MIA_JOUES,
    'oeil': MIA_OEIL,
    'sourcil': MIA_SOURCIL,
    'expressions': {
        'neutre': {
            'oeil': {'ech': 0.88, 'bas_dy': 20, 'iris': (0, 10, 1.0), 'iris_echy': 1.06},
            'sourcil': {'dx': 18, 'dy': 40, 'ech': 1.1, 'echy': 0.7},
            'bouche': [B('M 390 772 C 394 758 404 748 416 747 C 436 747 456 760 474 782 C 468 785 461 778 452 769 '
                         'C 440 759 426 755 416 757 C 406 760 398 768 395 776 C 392 777 390 775 390 772 Z')],
        },
        'colere': {
            'oeil': {'ferme': 0.02, 'pente': 6, 'iris': (0, 12, 0.96)},
            'sourcil': {'dy': 45, 'rot': 10},
            'bouche': [B('M 343 730 C 358 744 378 752 400 754 C 425 756 450 754 474 748 C 480 756 477 768 466 771 '
                         'C 442 776 410 776 388 771 C 366 765 350 752 343 730 Z')],
        },
        'choc': {
            'oeil': {'ferme': -0.12, 'haut_echy': 0.85, 'iris': (0, -7, 1.0), 'iris_echy': 1.2},
            'oeil_d': {'dx': -15, 'ech': 1.05},
            'sourcil': {'dy': 5, 'rot': 12},
            'bouche': [B('M 368 748 C 372 742 380 744 388 750 C 400 758 418 762 432 765 C 438 767 440 772 438 778 '
                         'C 432 782 426 786 424 796 C 420 790 416 786 410 784 C 396 778 380 768 370 758 C 366 754 366 751 368 748 Z')],
        },
        'fermes': {
            'oeil': {'ferme': 0.93, 'sans_iris': True, 'haut_echy': 0.85, 'courbe': -38, 'sans_pli': True, 'dy': 45,
                     'monte': 0.62, 'bas_dy': -6},
            'sourcil': {'dx': 20, 'dy': 162, 'echy': 1.3},
            'bouche': [decaler(B('M 376 770 C 395 755 425 752 448 762 C 462 770 474 784 482 812 C 476 814 470 800 462 788 '
                                 'C 448 772 420 766 395 774 C 384 778 378 777 376 770 Z'), 0, 58)],
        },
        'triste': {
            'oeil_d': {'dx': -20, 'ech': 1.08},
            'bouche': [B('M 346 702 C 365 688 400 684 425 692 C 450 700 470 720 482 746 C 474 748 466 732 452 720 '
                         'C 430 704 395 700 365 708 C 354 711 348 710 346 702 Z')],
        },
        'pleurs': {
            'sourcil': {'dx': 20, 'dy': 70, 'rot': -15},
            'bouche': [B('M 300 755 C 330 748 370 742 405 742 C 430 744 450 758 462 778 C 456 780 448 770 436 762 '
                         'C 412 752 375 752 340 758 C 322 761 306 763 300 755 Z')],
            'extras': {'larmes': [larme(300, 556, 810), larme(728, 566, 790)]},
        },
        'clin': {
            'oeil_g': {'ferme': 0.85, 'monte': 0.25, 'iris': (0, 40, 1.0), 'courbe': -10, 'haut_echy': 0.65, 'dy': 30},
            'oeil_d': {'ferme': 1.0, 'haut_echy': 0.72, 'pente': 10, 'courbe': -38, 'sans_pli': True, 'dy': 15},
            'sourcil_g': {'dy': 132, 'echy': 1.2},
            'sourcil_d': {'dx': 40, 'dy': 152, 'rot': 14},
            'bouche': [decaler(B('M 398 768 C 420 758 450 758 470 766 C 486 772 496 784 502 800 C 496 802 490 792 480 784 '
                                 'C 462 772 438 770 414 776 C 404 779 399 776 398 768 Z'), 0, 34)],
        },
        'sourire': {
            'oeil': {'monte': 0.06},
            'sourcil_g': {'dx': 30, 'dy': 6},
            'sourcil_d': {'dx': 20, 'dy': 5},
            'bouche': [B('M 313 747 C 318 740 330 740 345 743 C 380 748 430 760 470 772 C 485 776 498 778 505 776 '
                         'C 510 780 505 788 496 792 C 480 805 455 825 425 838 C 405 846 385 843 368 830 '
                         'C 345 812 325 790 318 768 C 316 760 310 752 313 747 Z')],
        },
    },
}

# ---------------------------------------------------------------- Jade (la brune de « FLOOR IT »)
JADE_OEIL = {
    'centre': (318, 445),
    'ouv': (305, 120, 70),
    'c_blanc': 'url(#jade-blanc)',
    'haut': 'M 192 446 C 200 426 230 420 264 420 C 300 420 330 422 360 425 C 385 428 405 432 424 442',
    'bas': 'C 414 466 398 486 376 492 C 340 498 280 498 240 494 C 216 490 200 470 192 446',
    'marge_iris': 8,
    'iris': (324, 462, 73, 73),
    # iris : dégradé sombre en haut (ombre des cils), rose clair en bas ; anneaux discrets et stries
    'iris_calques': [
        {'e': (324, 462, 68, 68), 'c': '#3a0c20'},
        {'e': (324, 462, 62, 62), 'c': 'url(#jade-iris)'},
        {'e': (324, 462, 46, 46), 'c': 'none', 'o': 0.5},
        {'d': 'M 324 418 C 349 418 368 437 368 462 C 368 487 349 506 324 506 C 299 506 280 487 280 462 '
              'C 280 437 299 418 324 418 Z M 324 424 C 303 424 286 441 286 462 C 286 483 303 500 324 500 '
              'C 345 500 362 483 362 462 C 362 441 345 424 324 424 Z', 'c': '#c98aa4', 'o': 0.35},
        {'d': 'M 324 436 C 338 436 350 448 350 462 C 350 476 338 488 324 488 C 310 488 298 476 298 462 '
              'C 298 448 310 436 324 436 Z M 324 441 C 312 441 303 450 303 462 C 303 474 312 483 324 483 '
              'C 336 483 345 474 345 462 C 345 450 336 441 324 441 Z', 'c': '#c98aa4', 'o': 0.3},
    ],
    'pupille': [{'e': (324, 460, 10, 10), 'c': '#5c0f2e', 'o': 0.85}],
    'reflets': [
        {'e': (317, 438, 5.5, 10.5), 'c': '#ffffff'},
        {'e': (300, 482, 9, 5), 'c': '#f6bfd2'},
    ],
    # paupière basse : trait fin + 4 petits cils verticaux
    'trait_bas': [
        {'d': 'M 404 476 C 380 490 340 497 290 497 C 250 497 222 492 206 484 C 210 482 216 483 222 486 '
              'C 250 493 290 494 330 492 C 360 490 385 484 404 473 Z', 'c': NOIR},
        {'d': 'M 262 495 L 263 506 L 266 495 Z M 300 497 L 301 509 L 304 497 Z M 338 494 L 340 505 L 342 494 Z '
              'M 372 488 L 375 498 L 377 487 Z', 'c': NOIR},
    ],
    'cils': [{'d': 'M 184 412 C 210 400 260 396 300 397 C 340 398 375 402 405 410 C 420 414 430 420 438 427 '
                   'C 444 428 450 426 455 421 C 452 430 446 436 438 440 C 434 448 428 458 418 466 '
                   'C 418 456 416 448 410 442 C 398 434 380 428 360 425 '
                   'C 330 421 290 419 250 420 C 225 421 205 423 184 412 Z', 'c': NOIR}],
    # long pli courbe qui suit l'arc des cils (10-15 px au-dessus) et dépasse aux deux bouts, + pli court extérieur
    'pli': [
        {'d': 'M 172 400 C 210 384 260 378 305 380 C 350 382 395 390 440 408 C 441 412 437 413 433 411 '
              'C 392 395 350 387 305 385 C 262 383 215 389 176 404 C 172 405 170 403 172 400 Z', 'c': NOIR},
        {'d': 'M 188 414 C 200 404 216 398 236 396 C 220 401 205 408 194 418 C 191 419 187 417 188 414 Z', 'c': NOIR},
    ],
}
JADE_SOURCIL = {
    'centre': (318, 300), 'demi': 80, 'c': '#24140e',
    'd': 'M 238 306 C 270 296 320 292 360 294 C 378 295 392 299 398 305 C 396 311 390 313 382 311 '
         'C 350 304 300 302 270 305 C 255 307 244 309 238 306 Z',
}
CROC = '#f4efe9'

JADE = {
    'tete': tete('#8d674a', 70, 954, 930),
    'defs': ['<linearGradient id="jade-iris" gradientUnits="userSpaceOnUse" x1="0" y1="400" x2="0" y2="530">'
             '<stop offset="0" stop-color="#3c0d20"/><stop offset="0.5" stop-color="#7d3a55"/>'
             '<stop offset="1" stop-color="#b07890"/></linearGradient>',
             '<linearGradient id="jade-blanc" gradientUnits="userSpaceOnUse" x1="0" y1="420" x2="0" y2="500">'
             '<stop offset="0" stop-color="#8f8aa3"/><stop offset="0.5" stop-color="#b9b4c8"/>'
             '<stop offset="1" stop-color="#cdc9d8"/></linearGradient>'],
    'oeil': JADE_OEIL,
    'sourcil': JADE_SOURCIL,
    'expressions': {
        'moue': {
            'bouche': [B('M 446 680 C 465 668 490 658 510 650 C 520 646 526 642 530 642 C 545 646 560 650 575 652 '
                         'C 588 654 600 655 612 651 C 612 660 606 668 598 674 L 596 692 C 590 686 586 683 580 682 '
                         'C 565 680 548 678 535 672 C 528 669 522 668 517 670 C 505 678 492 688 478 690 '
                         'C 466 690 455 686 446 680 Z'),
                       B('M 582 681 L 596 694 L 594 677 Z', CROC)],
        },
        'suppliant': {
            'oeil': {'ferme': -0.3, 'pente': -6, 'courbe': -10},
            'oeil_d': {'dy': 25},
            'bouche': [B('M 404 722 C 425 714 450 704 475 696 C 485 692 492 689 498 689 C 515 694 535 700 555 706 '
                         'C 575 712 592 718 606 722 C 608 728 604 734 598 738 C 594 742 590 745 586 748 '
                         'C 565 748 545 747 530 744 C 518 742 508 738 498 738 C 485 745 472 752 460 754 '
                         'C 440 754 418 742 404 722 Z'),
                       B('M 568 745 L 582 772 L 586 746 Z', CROC)],
        },
        'sourire': {
            'oeil': {'ferme': 0.35, 'monte': 0.2, 'courbe': 8},
            'bouche': [B('M 360 664 C 372 662 380 668 392 678 C 415 696 445 706 475 706 C 505 706 530 696 550 680 '
                         'C 560 668 566 650 570 636 C 576 632 580 636 578 644 C 574 660 568 674 558 686 '
                         'C 536 708 505 720 475 720 C 440 720 410 708 385 690 C 372 682 364 674 360 664 Z'),
                       B('M 556 660 L 568 684 L 571 654 Z', CROC)],
        },
        'rire': {
            'oeil': {'ferme': 0.15},
            'oeil_g': {'dy': 12},
            'bouche': [B('M 430 676 C 432 664 444 660 460 660 C 490 659 530 654 560 648 C 572 646 584 643 592 640 '
                         'C 598 660 602 690 602 728 C 595 745 585 755 572 760 C 550 770 525 772 505 771 '
                         'C 480 768 460 755 448 736 C 436 716 430 696 430 676 Z'),
                       B('M 590 700 L 602 728 L 603 696 Z', CROC)],
        },
    },
}

PERSOS = {'toro': TORO, 'mia': MIA, 'jade': JADE}
