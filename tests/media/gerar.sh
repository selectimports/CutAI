#!/usr/bin/env bash
# Gera os vídeos de teste da Fase 1 (precisa de ffmpeg com libx264/libx265). Os .mp4/.mov não vão para o git.
set -euo pipefail
cd "$(dirname "$0")"
T="1 3 5 8 11 14 17 20 23"
G=""; for t in $T; do G="$G+between(t,$t,$t+0.2)"; done
# (a) bipe + flash de 0,2 s em instantes conhecidos, silêncio entre eles
ffmpeg -y -loglevel error -f lavfi -i "color=c=black:s=540x960:r=30:d=25" \
  -f lavfi -i "aevalsrc='0.8*sin(2*PI*1000*t)*gt(0$G,0)':s=48000:d=25" \
  -vf "drawbox=x=0:y=0:w=540:h=960:color=white:t=fill:enable='gt(0$G,0)'" \
  -c:v libx264 -pix_fmt yuv420p -g 15 -c:a aac -b:a 128k -shortest a_bipe_flash.mp4
# (b) pseudo-fala com pausas (rajadas moduladas a 4 Hz; segmentos em b_fala_pausas.segmentos.txt)
S="0.5-3.8 4.6-8.9 10.2-14.1 15.0-18.7 19.8-24.4"
G2=""; for r in $S; do a=${r%-*}; b=${r#*-}; G2="$G2+between(t,$a,$b)"; done
ffmpeg -y -loglevel error -f lavfi -i "testsrc2=s=540x960:r=30:d=25" \
  -f lavfi -i "aevalsrc='0.5*gt(0$G2,0)*(0.5+0.5*sin(2*PI*4*t))*(sin(2*PI*140*t)+0.5*sin(2*PI*280*t)+0.3*sin(2*PI*560*t))':s=48000:d=25" \
  -c:v libx264 -pix_fmt yuv420p -g 15 -c:a aac -b:a 128k -shortest b_fala_pausas.mp4
echo "$S" > b_fala_pausas.segmentos.txt
# (c) iPhone 4K HEVC/MOV retrato
ffmpeg -y -loglevel error -f lavfi -i "testsrc2=s=2160x3840:r=30:d=3" -f lavfi -i "sine=f=440:d=3" \
  -c:v libx265 -tag:v hvc1 -pix_fmt yuv420p -preset ultrafast -crf 30 -c:a aac -shortest c_iphone_4k_hevc.mov
# (d) 10,5 min, horizontal, sem áudio
ffmpeg -y -loglevel error -f lavfi -i "smptebars=s=1280x720:r=24:d=630" \
  -vf "drawtext=text='%{pts\:hms}':fontcolor=white:fontsize=60:x=40:y=40" -an \
  -c:v libx264 -preset ultrafast -crf 32 -pix_fmt yuv420p d_longo_horizontal_mudo.mp4
