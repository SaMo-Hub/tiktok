#!/bin/sh
# Bruitages et nappe synthétisés avec ffmpeg (aucun droit tiers).
# Usage : sh pipeline/sfx.sh  → assets/sfx/*.wav, copiés dans remotion/public/sfx/
set -e
cd "$(dirname "$0")/.."
OUT=assets/sfx
mkdir -p "$OUT" remotion/public/sfx
gen() { ffmpeg -v error -y -f lavfi -i "$2" ${3:+-af "$3"} -ar 44100 -ac 1 "$OUT/$1.wav"; }

# Claquement de doigts : salve de bruit très courte, aigüe.
gen claque "anoisesrc=d=0.09:c=white:a=0.9" "highpass=f=2200,lowpass=f=9000,afade=t=out:st=0.004:d=0.08,volume=2.2"
# Rembobinage : glissando descendant haché, façon bande magnétique.
gen rembobine "aevalsrc=exprs='0.35*sin(2*PI*(1500*t-900*t*t))*(0.55+0.45*sin(2*PI*28*t))':d=0.75" "afade=t=in:d=0.05,afade=t=out:st=0.55:d=0.2,aecho=0.6:0.4:40:0.3,volume=6"
# Impact sourd pour les tampons.
gen impact "aevalsrc=exprs='0.9*sin(2*PI*(95-55*t)*t)*exp(-7*t)+0.25*(random(0)-0.5)*exp(-40*t)':d=0.6"
# Whoosh pour les cartes.
gen whoosh "anoisesrc=d=0.45:c=pink:a=0.6" "bandpass=f=900:width_type=o:w=1.5,afade=t=in:d=0.18,afade=t=out:st=0.2:d=0.25,volume=4"
# Ding de victoire discret.
gen ding "aevalsrc=exprs='0.4*sin(2*PI*1318*t)*exp(-5*t)+0.25*sin(2*PI*1975*t)*exp(-6*t)':d=0.7"
# Bip de détecteur de mensonges : deux ondes carrées douces, sec et net.
gen bip "aevalsrc=exprs='0.5*(sin(2*PI*1760*t)+0.3*sin(2*PI*5280*t))*lt(t,0.17)*(1-exp(-400*t))*exp(-3*t)':d=0.2" "lowpass=f=7000"
# Pièce : deux notes brèves et brillantes (si puis mi aigus), façon jeton gagné.
gen piece "aevalsrc=exprs='0.45*(lt(t,0.07)*sin(2*PI*1976*t)+gte(t,0.07)*sin(2*PI*2637*t)*exp(-9*(t-0.07)))*(1-exp(-300*t))':d=0.45" "lowpass=f=8000"
# Erreur : buzz grave et descendant, carré adouci.
gen erreur "aevalsrc=exprs='0.35*(sin(2*PI*(180-60*t)*t)+0.5*sin(2*PI*3*(180-60*t)*t)+0.3*sin(2*PI*5*(180-60*t)*t))*lt(t,0.42)*(1-exp(-200*t))':d=0.5" "lowpass=f=2500,afade=t=out:st=0.32:d=0.12"
# Nappe grave et mystérieuse (la mineur) + tic-tac d'horloge, 75 s.
gen nappe "aevalsrc=exprs='0.10*sin(2*PI*55*t)+0.08*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.08*t))+0.05*sin(2*PI*164.81*t)*(0.5+0.5*sin(2*PI*0.11*t))+0.035*sin(2*PI*261.63*t)*(0.5+0.5*sin(2*PI*0.05*t+1))+0.25*exp(-90*mod(t,1))*sin(2*PI*2600*t)*(mod(floor(t),2)*0.5+0.5)':d=75" "lowpass=f=3200,afade=t=in:d=1.5,afade=t=out:st=72:d=3"

cp "$OUT"/*.wav remotion/public/sfx/
echo "bruitages : $(ls "$OUT" | tr '\n' ' ')"
