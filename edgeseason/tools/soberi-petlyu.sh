#!/bin/sh
# Собирает петлю из кадров snimi-petlyu.js: sh tools/soberi-petlyu.sh <папка с кадрами> ru|en
# Кусок: с 1,0 с до 7,8 с матча (розыгрыш, пас, бросок с лёта, гол, праздник), 25 кадров в секунду, без звука.
# Обрезан пульт управления внизу, остаются табло и каток: 390x608.
set -e
SRC="$1"; L="$2"; OUT="$(dirname "$0")/../media"; mkdir -p "$OUT"
IN="-start_number 25 -framerate 25 -i $SRC/f%05d.png -frames:v 170"
VF="crop=390:608:0:0"
ffmpeg -v error -y $IN -vf "$VF" -an -c:v libx264 -preset veryslow -crf 23 -pix_fmt yuv420p -profile:v high -movflags +faststart "$OUT/igra-$L.mp4"
ffmpeg -v error -y $IN -vf "$VF" -an -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 -pix_fmt yuv420p "$OUT/igra-$L.webm"
# постер: кадр с «ГОЛ!» (6,6 с матча)
ffmpeg -v error -y -i "$SRC/f00165.png" -vf "$VF" -frames:v 1 -quality 82 "$OUT/igra-$L.webp"
ls -la "$OUT"
